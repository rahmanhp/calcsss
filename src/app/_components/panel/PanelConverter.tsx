"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowsChangeHorizontalStrokeIcon, ArrowsChangeHorizontalSolidIcon, ArrowsChangeVerticalStrokeIcon, ArrowsChangeVerticalSolidIcon, BackspaceStrokeIcon, BackspaceSolidIcon, ChevronDownStrokeIcon, ChevronDownSolidIcon } from "@liteds/icons-react";
import {
  CRYPTO_NAMES,
  fetchCryptoRates,
  getCryptoFractionDigits,
  getCryptoOptionCodes,
  isCryptoCode,
  isCryptoRatesFresh,
  loadCachedCryptoRates,
} from "@/app/_utils/crypto";
import {
  convertCurrency,
  CURRENCY_NAMES,
  fetchLatestRates,
  getCurrencyCodes,
  getCurrencyFractionDigits,
  getCurrencyName,
  isRatesFresh,
  loadCachedRates,
  type CurrencyRates,
} from "@/app/_utils/currency";
import { formatShortDate } from "@/app/_utils/changelog";
import { applyNumberInput, formatComputedNumber, formatNumberInput, parseNumberInput } from "@/app/_utils/numberInput";
import {
  convertUnit,
  getUnit,
  getUnitCategory,
  roundForDisplay,
  UNIT_CATEGORIES,
  type UnitCategoryId,
} from "@/app/_utils/unitConversion";
import { ButtonIcon, KeyCalculator } from "@/app/_components/button";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./PanelConverter.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

type Side = "from" | "to";

const CONVERTER_STORAGE_KEY = "calcsss-converter";
const CURRENCY_PAIR_STORAGE_KEY = "calcsss-currency-pair";

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked: the choice just isn't remembered.
  }
}

interface ValueFieldProps {
  side: Side;
  isActive: boolean;
  value: string;
  options: { value: string; label: string }[];
  selected: string;
  selectLabel: string;
  onActivate: () => void;
  onSelect: (value: string) => void;
}

function ValueField({ side, isActive, value, options, selected, selectLabel, onActivate, onSelect }: ValueFieldProps) {
  const { m, format } = useI18n();
  const label = side === "from" ? m.converter.from : m.converter.to;
  return (
    <div className={styles.field} data-active={isActive}>
      <div className={styles.fieldTop}>
        <span className={styles.fieldLabel}>{label}</span>
        <label className={styles.select}>
          <span className="visually-hidden">{selectLabel}</span>
          <select value={selected} onChange={(event) => onSelect(event.target.value)}>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <StateIcon stroke={ChevronDownStrokeIcon} solid={ChevronDownSolidIcon} className={styles.selectIcon} />
        </label>
      </div>
      <button
        type="button"
        className={styles.fieldValue}
        aria-label={format(m.converter.fieldValue, { side: label, value }) + (isActive ? m.converter.typingHere : m.converter.typeHere)}
        aria-pressed={isActive}
        onClick={onActivate}
      >
        <span className={styles.fieldValueText}>{value}</span>
        {isActive && <span className={styles.caret} aria-hidden="true" />}
      </button>
    </div>
  );
}

interface ConverterKeypadProps {
  allowsNegative: boolean;
  onKey: (key: string) => void;
  onSwitchField: () => void;
}

function ConverterKeypad({ allowsNegative, onKey, onSwitchField }: ConverterKeypadProps) {
  const { m } = useI18n();
  return (
    <div className={styles.keypad}>
      <KeyCalculator keyBinding="7" onClick={() => onKey("7")}>7</KeyCalculator>
      <KeyCalculator keyBinding="8" onClick={() => onKey("8")}>8</KeyCalculator>
      <KeyCalculator keyBinding="9" onClick={() => onKey("9")}>9</KeyCalculator>
      <KeyCalculator variant="function" aria-label={m.calculator.backspace} keyBinding="Backspace" onClick={() => onKey("Backspace")}>
        <StateIcon stroke={BackspaceStrokeIcon} solid={BackspaceSolidIcon} />
      </KeyCalculator>
      <KeyCalculator keyBinding="4" onClick={() => onKey("4")}>4</KeyCalculator>
      <KeyCalculator keyBinding="5" onClick={() => onKey("5")}>5</KeyCalculator>
      <KeyCalculator keyBinding="6" onClick={() => onKey("6")}>6</KeyCalculator>
      <KeyCalculator variant="function" aria-label="C" title={m.calculator.clear} keyBinding={["Escape", "Delete"]} onClick={() => onKey("C")}>C</KeyCalculator>
      <KeyCalculator keyBinding="1" onClick={() => onKey("1")}>1</KeyCalculator>
      <KeyCalculator keyBinding="2" onClick={() => onKey("2")}>2</KeyCalculator>
      <KeyCalculator keyBinding="3" onClick={() => onKey("3")}>3</KeyCalculator>
      <KeyCalculator variant="function" aria-label="±" title={m.calculator.changeSign} disabled={!allowsNegative} keyBinding="-" onClick={() => onKey("±")}>±</KeyCalculator>
      <KeyCalculator aria-label={m.converter.doubleZero} onClick={() => onKey("00")}>00</KeyCalculator>
      <KeyCalculator keyBinding="0" onClick={() => onKey("0")}>0</KeyCalculator>
      <KeyCalculator aria-label="." keyBinding={[".", ","]} onClick={() => onKey(".")}>.</KeyCalculator>
      <KeyCalculator
        variant="function"
        aria-label={m.converter.switchField}
        title={m.converter.switchFieldHint}
        keyBinding={["ArrowUp", "ArrowDown"]}
        onClick={onSwitchField}
      >
        <StateIcon stroke={ArrowsChangeVerticalStrokeIcon} solid={ArrowsChangeVerticalSolidIcon} />
      </KeyCalculator>
    </div>
  );
}

interface ConverterLayoutProps {
  header?: ReactNode;
  fromField: ReactNode;
  toField: ReactNode;
  onSwapUnits: () => void;
  swapLabel: string;
  hint: ReactNode;
  meta?: ReactNode;
  keypad: ReactNode;
}

function ConverterLayout({ header, fromField, toField, onSwapUnits, swapLabel, hint, meta, keypad }: ConverterLayoutProps) {
  return (
    <div className={styles.panelConverter}>
      {header}
      {fromField}
      <div className={styles.swapDivider}>
        <TooltipTrigger label={swapLabel}>
          <ButtonIcon icon={<StateIcon stroke={ArrowsChangeHorizontalStrokeIcon} solid={ArrowsChangeHorizontalSolidIcon} />} label={swapLabel} size="small" variant="outline" onClick={onSwapUnits} />
        </TooltipTrigger>
      </div>
      {toField}
      <div className={styles.hintRow}>
        <p className={styles.hint} aria-live="polite">{hint}</p>
        {meta}
      </div>
      {keypad}
    </div>
  );
}

/* ------------------------------------------------------------------ Convert */

interface StoredConverter {
  category: UnitCategoryId;
  units: Partial<Record<UnitCategoryId, { from: string; to: string }>>;
}

export function PanelUnitConverter({ initialValue }: { initialValue?: string | null }) {
  const { m } = useI18n();
  const [stored, setStored] = useState<StoredConverter>(
    () => readJson<StoredConverter>(CONVERTER_STORAGE_KEY) ?? { category: "length", units: {} }
  );
  const [activeSide, setActiveSide] = useState<Side>("from");
  const [input, setInput] = useState(initialValue ?? "1");

  const category = getUnitCategory(stored.category);
  const pair = stored.units[category.id] ?? { from: category.defaultFrom, to: category.defaultTo };
  const fromUnit = getUnit(category, pair.from);
  const toUnit = getUnit(category, pair.to);
  const sourceUnit = activeSide === "from" ? fromUnit : toUnit;
  const targetUnit = activeSide === "from" ? toUnit : fromUnit;
  const converted = convertUnit(parseNumberInput(input), sourceUnit, targetUnit);
  const convertedText = roundForDisplay(converted);
  const formattedConverted = /e/.test(convertedText) ? convertedText : formatNumberInput(convertedText);

  const update = (next: StoredConverter) => {
    setStored(next);
    writeJson(CONVERTER_STORAGE_KEY, next);
  };

  const setPair = (nextPair: { from: string; to: string }) =>
    update({ ...stored, units: { ...stored.units, [category.id]: nextPair } });

  const handleCategory = (id: UnitCategoryId) => {
    update({ ...stored, category: id });
    setActiveSide("from");
    setInput("1");
  };

  const handleSwitchField = () => {
    setInput(convertedText.includes("e") ? "0" : convertedText);
    setActiveSide((side) => (side === "from" ? "to" : "from"));
  };

  const unitNames: Record<string, string> = m.units.names[category.id];
  const options = category.units.map((unit) => ({ value: unit.id, label: `${unitNames[unit.id] ?? unit.name} · ${unit.symbol}` }));
  const oneUnit = roundForDisplay(convertUnit(1, fromUnit, toUnit), 6);
  const typedText = formatNumberInput(input);

  return (
    <ConverterLayout
      header={
        <div className={styles.categories} role="radiogroup" aria-label={m.converter.unitCategory}>
          {UNIT_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={item.id === category.id}
              className={`${styles.chip} pressable`}
              onClick={() => handleCategory(item.id)}
            >
              {m.units.categories[item.id]}
            </button>
          ))}
        </div>
      }
      fromField={
        <ValueField
          side="from"
          isActive={activeSide === "from"}
          value={activeSide === "from" ? typedText : formattedConverted}
          options={options}
          selected={fromUnit.id}
          selectLabel={m.converter.fromUnit}
          onActivate={() => activeSide !== "from" && handleSwitchField()}
          onSelect={(id) => setPair({ from: id, to: toUnit.id })}
        />
      }
      toField={
        <ValueField
          side="to"
          isActive={activeSide === "to"}
          value={activeSide === "to" ? typedText : formattedConverted}
          options={options}
          selected={toUnit.id}
          selectLabel={m.converter.toUnit}
          onActivate={() => activeSide !== "to" && handleSwitchField()}
          onSelect={(id) => setPair({ from: fromUnit.id, to: id })}
        />
      }
      swapLabel={m.converter.swapUnits}
      onSwapUnits={() => setPair({ from: toUnit.id, to: fromUnit.id })}
      hint={`1 ${fromUnit.symbol} = ${oneUnit} ${toUnit.symbol}`}
      keypad={
        <ConverterKeypad
          allowsNegative={category.allowsNegative}
          onKey={(key) => setInput((value) => applyNumberInput(value, key, category.allowsNegative))}
          onSwitchField={handleSwitchField}
        />
      }
    />
  );
}

/* ----------------------------------------------------------------- Currency */

type RatesStatus = "loading" | "ready" | "stale" | "error";
type CurrencyKind = "fiat" | "crypto";
type Pair = { from: string; to: string };

const CURRENCY_KIND_STORAGE_KEY = "calcsss-currency-kind";
const CRYPTO_PAIR_STORAGE_KEY = "calcsss-crypto-pair";
const FIAT_CODES = Object.keys(CURRENCY_NAMES);

const CURRENCY_KINDS: CurrencyKind[] = ["fiat", "crypto"];
const DEFAULT_PAIRS: Record<CurrencyKind, Pair> = { fiat: { from: "USD", to: "IDR" }, crypto: { from: "BTC", to: "USD" } };

/** A saved pair is used only while both codes are offered (a coin Coinbase stopped pricing falls back). */
function resolvePair(saved: Pair, codes: string[], fallback: Pair): Pair {
  return codes.includes(saved.from) && codes.includes(saved.to) ? saved : fallback;
}

/** Where each kind gets its rates: Frankfurter's daily rates for fiat, Coinbase prices for crypto. */
const RATE_SOURCES = {
  fiat: { load: loadCachedRates, isFresh: isRatesFresh, fetch: () => fetchLatestRates() },
  crypto: { load: loadCachedCryptoRates, isFresh: isCryptoRatesFresh, fetch: () => fetchCryptoRates(FIAT_CODES) },
} as const;

/** Cached rates right away, refetched when stale; offline the last copy still converts. */
function useRates(kind: CurrencyKind) {
  const source = RATE_SOURCES[kind];
  const [state, setState] = useState<{ kind: CurrencyKind; rates: CurrencyRates | null; status: RatesStatus }>(() => {
    const cached = source.load();
    return { kind, rates: cached, status: source.isFresh(cached) ? "ready" : "loading" };
  });
  const [retryTick, setRetryTick] = useState(0);

  // Switching kind shows that kind's cached rates straight away (state adjusted during render).
  if (state.kind !== kind) {
    const cached = source.load();
    setState({ kind, rates: cached, status: source.isFresh(cached) ? "ready" : "loading" });
  }

  useEffect(() => {
    const { load, isFresh, fetch } = RATE_SOURCES[kind];
    if (isFresh(load())) return;
    let isCancelled = false;
    fetch()
      .then((rates) => {
        if (!isCancelled) setState({ kind, rates, status: "ready" });
      })
      .catch(() => {
        if (!isCancelled) setState((current) => ({ ...current, status: load() ? "stale" : "error" }));
      });
    return () => {
      isCancelled = true;
    };
  }, [kind, retryTick]);

  const retry = () => {
    setState((current) => ({ ...current, status: "loading" }));
    setRetryTick((tick) => tick + 1);
  };

  return { rates: state.kind === kind ? state.rates : null, status: state.status, retry };
}

function fractionDigits(code: string): number {
  return isCryptoCode(code) ? getCryptoFractionDigits(code) : getCurrencyFractionDigits(code);
}

/** Fiat names in the page's language (Intl), coin names as they are. */
function currencyName(code: string, intl: string): string {
  if (CRYPTO_NAMES[code]) return CRYPTO_NAMES[code];
  if (intl.startsWith("en")) return getCurrencyName(code);
  try {
    return new Intl.DisplayNames([intl], { type: "currency" }).of(code) ?? getCurrencyName(code);
  } catch {
    return getCurrencyName(code);
  }
}

function formatClockTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function PanelCurrencyConverter({ initialValue }: { initialValue?: string | null }) {
  const { m, intl, format } = useI18n();
  const [kind, setKindState] = useState<CurrencyKind>(() =>
    readJson<CurrencyKind>(CURRENCY_KIND_STORAGE_KEY) === "crypto" ? "crypto" : "fiat"
  );
  const [pairs, setPairs] = useState<Record<CurrencyKind, Pair>>(() => ({
    fiat: readJson<Pair>(CURRENCY_PAIR_STORAGE_KEY) ?? DEFAULT_PAIRS.fiat,
    crypto: readJson<Pair>(CRYPTO_PAIR_STORAGE_KEY) ?? DEFAULT_PAIRS.crypto,
  }));
  const { rates, status, retry } = useRates(kind);
  const [activeSide, setActiveSide] = useState<Side>("from");
  const [input, setInput] = useState(initialValue ?? "1");

  const codes = useMemo(
    () => (kind === "crypto" ? getCryptoOptionCodes(rates, FIAT_CODES) : getCurrencyCodes(rates)),
    [kind, rates]
  );
  const pair = resolvePair(pairs[kind], codes, DEFAULT_PAIRS[kind]);
  const options = codes.map((code) => ({ value: code, label: `${code} · ${currencyName(code, intl)}` }));

  const setPair = (next: Pair) => {
    setPairs((current) => ({ ...current, [kind]: next }));
    writeJson(kind === "crypto" ? CRYPTO_PAIR_STORAGE_KEY : CURRENCY_PAIR_STORAGE_KEY, next);
  };

  const handleKind = (next: CurrencyKind) => {
    setKindState(next);
    writeJson(CURRENCY_KIND_STORAGE_KEY, next);
    setActiveSide("from");
    setInput("1");
  };

  const sourceCode = activeSide === "from" ? pair.from : pair.to;
  const targetCode = activeSide === "from" ? pair.to : pair.from;
  const converted = rates ? convertCurrency(parseNumberInput(input), sourceCode, targetCode, rates) : null;
  const targetDigits = fractionDigits(targetCode);
  const convertedText = converted === null ? "—" : formatComputedNumber(converted, targetDigits);
  const typedText = formatNumberInput(input);

  const handleSwitchField = () => {
    if (converted !== null) setInput(converted.toFixed(targetDigits).replace(/\.?0+$/, "") || "0");
    setActiveSide((side) => (side === "from" ? "to" : "from"));
  };

  let hint: string;
  if (!rates) {
    hint =
      status === "error"
        ? kind === "crypto"
          ? m.converter.pricesUnavailable
          : m.converter.ratesUnavailable
        : kind === "crypto"
          ? m.converter.loadingPrices
          : m.converter.loadingRates;
  } else {
    const rate = convertCurrency(1, pair.from, pair.to, rates);
    if (rate === null) {
      hint = m.converter.noRate;
    } else if (rate < 1) {
      hint = `1 ${pair.to} = ${formatComputedNumber(1 / rate, fractionDigits(pair.from) || 2)} ${pair.from}`;
    } else {
      hint = `1 ${pair.from} = ${formatComputedNumber(rate, 4)} ${pair.to}`;
    }
  }

  const meta = (
    <p className={styles.meta} data-status={status}>
      {rates &&
        (kind === "crypto" ? (
          <time dateTime={new Date(rates.fetchedAt).toISOString()}>
            {format(m.converter.pricesAsOf, { time: formatClockTime(rates.fetchedAt) })}
          </time>
        ) : (
          <time dateTime={rates.date}>{format(m.converter.ratesAsOf, { date: formatShortDate(rates.date, intl) })}</time>
        ))}
      {status === "stale" && <span> · {m.common.offline}</span>}
      {(status === "error" || status === "stale") && (
        <button type="button" className={styles.retry} onClick={retry}>
          {m.common.retry}
        </button>
      )}
    </p>
  );

  return (
    <ConverterLayout
      header={
        <div className={styles.categories} role="radiogroup" aria-label={m.converter.currencyType}>
          {CURRENCY_KINDS.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={item === kind}
              className={`${styles.chip} pressable`}
              onClick={() => handleKind(item)}
            >
              {m.converter[item]}
            </button>
          ))}
        </div>
      }
      fromField={
        <ValueField
          side="from"
          isActive={activeSide === "from"}
          value={activeSide === "from" ? typedText : convertedText}
          options={options}
          selected={pair.from}
          selectLabel={m.converter.fromCurrency}
          onActivate={() => activeSide !== "from" && handleSwitchField()}
          onSelect={(code) => setPair({ from: code, to: pair.to })}
        />
      }
      toField={
        <ValueField
          side="to"
          isActive={activeSide === "to"}
          value={activeSide === "to" ? typedText : convertedText}
          options={options}
          selected={pair.to}
          selectLabel={m.converter.toCurrency}
          onActivate={() => activeSide !== "to" && handleSwitchField()}
          onSelect={(code) => setPair({ from: pair.from, to: code })}
        />
      }
      swapLabel={m.converter.swapCurrencies}
      onSwapUnits={() => setPair({ from: pair.to, to: pair.from })}
      hint={hint}
      meta={meta}
      keypad={
        <ConverterKeypad
          allowsNegative={false}
          onKey={(key) => setInput((value) => applyNumberInput(value, key, false))}
          onSwitchField={handleSwitchField}
        />
      }
    />
  );
}
