import { describe, expect, it } from "vitest";
import { getModeContent } from "@/app/_content/modeContent";
import { absoluteUrl, buildModeMetadata, languageAlternates } from "@/app/_content/seo";
import {
  LOCALES,
  format,
  getLocaleFromPathname,
  localizePath,
  plural,
  resolveLocale,
  stripLocale,
} from "@/app/_i18n/config";
import { MESSAGES } from "@/app/_i18n/messages";
import { MODES } from "@/app/_utils/modes";
import { SITE_URL } from "@/app/_utils/site";

type Tree = { [key: string]: string | Tree };

/** Flattens messages to `path → string`; plural objects keep their forms as leaves. */
function flatten(tree: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(path, value);
    else for (const [child, text] of flatten(value, path)) out.set(child, text);
  }
  return out;
}

const PLURAL_FORMS = new Set(["zero", "one", "two", "few", "many", "other"]);
const withoutPluralForm = (path: string) => {
  const parts = path.split(".");
  return PLURAL_FORMS.has(parts[parts.length - 1]) ? parts.slice(0, -1).join(".") : path;
};
const placeholders = (text: string) => new Set([...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]));

describe("locale paths", () => {
  it("adds and removes the language prefix; English stays unprefixed", () => {
    expect(localizePath("/", "en")).toBe("/");
    expect(localizePath("/", "id")).toBe("/id");
    expect(localizePath("/unit-converter", "ja")).toBe("/ja/unit-converter");
    expect(stripLocale("/ja/unit-converter")).toBe("/unit-converter");
    expect(stripLocale("/id")).toBe("/");
    expect(stripLocale("/unit-converter")).toBe("/unit-converter");
  });

  it("reads the language from a path and falls back to English", () => {
    expect(getLocaleFromPathname("/ru/date-calculator")).toBe("ru");
    expect(getLocaleFromPathname("/date-calculator")).toBe("en");
    expect(getLocaleFromPathname(null)).toBe("en");
    expect(resolveLocale("xx")).toBe("en");
  });
});

describe("format and plural", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(format("{a} and {b}", { a: 1 })).toBe("1 and {b}");
  });

  it("uses each language's plural rules", () => {
    const day = MESSAGES.ru.date.day;
    expect(plural(day, 1, "ru")).toBe("1 день");
    expect(plural(day, 3, "ru")).toBe("3 дня");
    expect(plural(day, 5, "ru")).toBe("5 дней");
    expect(plural(MESSAGES.en.date.day, 1, "en")).toBe("1 day");
    expect(plural(MESSAGES.en.date.day, 2, "en")).toBe("2 days");
    expect(plural(MESSAGES.ja.date.day, 2, "ja")).toBe("2 日");
  });
});

describe("messages", () => {
  const english = flatten(MESSAGES.en as unknown as Tree);
  const englishKeys = new Set([...english.keys()].map(withoutPluralForm));

  for (const locale of LOCALES.filter((code) => code !== "en")) {
    it(`${locale} has every English key, no extras, and no empty text`, () => {
      const translated = flatten(MESSAGES[locale] as unknown as Tree);
      const keys = new Set([...translated.keys()].map(withoutPluralForm));
      expect([...englishKeys].filter((key) => !keys.has(key))).toEqual([]);
      expect([...keys].filter((key) => !englishKeys.has(key))).toEqual([]);
      // A space is a real value (the CJK list separator); only truly empty text is a miss.
      for (const [key, text] of translated) expect(text, key).not.toBe("");
    });

    it(`${locale} only uses placeholders the code fills`, () => {
      for (const [key, text] of flatten(MESSAGES[locale] as unknown as Tree)) {
        const source = [...english].find(([englishKey]) => withoutPluralForm(englishKey) === withoutPluralForm(key))?.[1] ?? "";
        const allowed = placeholders(source);
        // `{labelLower}` / `{unitLower}` come with their capitalised twin for languages that keep the case.
        for (const name of [...allowed]) if (name.endsWith("Lower")) allowed.add(name.slice(0, -"Lower".length));
        for (const name of placeholders(text)) expect(allowed.has(name), `${locale}.${key} uses {${name}}`).toBe(true);
      }
    });
  }
});

describe("guide content", () => {
  const english = getModeContent("en");

  for (const locale of LOCALES) {
    it(`${locale} covers every mode with the same tables as English`, () => {
      const content = getModeContent(locale);
      for (const { id } of MODES) {
        const mode = content[id];
        expect(mode.mode).toBe(id);
        expect(mode.title).toMatch(/\| Calcsss$/);
        expect(mode.faqs.length).toBe(english[id].faqs.length);
        expect(mode.features.items.length).toBe(english[id].features.items.length);
        expect(mode.tables.map((table) => table.rows.length)).toEqual(english[id].tables.map((table) => table.rows.length));
      }
    });
  }
});

describe("SEO alternates", () => {
  it("lists every language plus x-default", () => {
    const languages = languageAlternates("/unit-converter");
    expect(Object.keys(languages)).toHaveLength(LOCALES.length + 1);
    expect(languages.id).toBe(`${SITE_URL}/id/unit-converter`);
    expect(languages["x-default"]).toBe(`${SITE_URL}/unit-converter`);
    expect(absoluteUrl("/", "en")).toBe(SITE_URL);
  });

  it("gives each language page its own canonical and title", () => {
    const metadata = buildModeMetadata("currency", "de");
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/de/currency-converter`);
    expect(metadata.title).toEqual({ absolute: getModeContent("de").currency.title });
  });
});
