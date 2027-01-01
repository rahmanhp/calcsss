import { describe, expect, it } from "vitest";
import config from "../../commitlint.config.mjs";

const check = (raw: string) => config.plugins[0].rules["no-claude-attribution"]({ raw })[0];

describe("no-claude-attribution", () => {
  it("refuses attribution lines", () => {
    expect(check("fix: x\n\nCo-Authored-By: Claude <noreply@anthropic.com>")).toBe(false);
    expect(check("fix: x\n\nClaude-Session: https://claude.ai/code/x")).toBe(false);
    expect(check("fix: x\n\nGenerated with [Claude Code](https://claude.com)")).toBe(false);
  });

  it("allows a message that only mentions Claude", () => {
    expect(check("docs: shorten the Claude guide")).toBe(true);
  });
});
