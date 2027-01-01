const ATTRIBUTION = /^(co-authored-by:.*(claude|anthropic)|claude-session:|.*generated with \[?claude)/im;

const commitlintConfig = {
  extends: ["@commitlint/config-conventional"],
  plugins: [
    {
      rules: {
        // Every commit is Rahman's own (CLAUDE.md, "Commit authorship"), whatever a session's defaults add.
        "no-claude-attribution": ({ raw }) => [!ATTRIBUTION.test(raw ?? ""), "leave out Claude attribution lines"],
      },
    },
  ],
  rules: { "no-claude-attribution": [2, "always"] },
};

export default commitlintConfig;
