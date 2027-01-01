"use strict";

const { getReleaseNotes } = require("./github-releases");

const TARGET_PATTERN = /^(\d+\.\d+\.\d+|major|minor|patch)$/;

/**
 * The target of `node deploy.js release [x.y.z | major | minor | patch]`, or undefined to let the commits decide.
 * Anything else is an error, so a mistyped version never turns into a different release.
 */
function parseReleaseArgs(args) {
  if (args.length === 0) return undefined;
  if (args.length === 1 && TARGET_PATTERN.test(args[0])) return args[0];
  throw new Error("Use: node deploy.js release [x.y.z | major | minor | patch]. Commit open changes first.");
}

/** Everything that has to be fixed before `version` can be released; empty when it is ready. */
function getReleaseProblems({ version, branch, isClean, changelog }) {
  const problems = [];
  if (branch !== "dev") problems.push(`Switch to dev first (now on ${branch || "no branch"}).`);
  if (!isClean) problems.push("Commit or undo the open changes first.");
  // The notes hold the release date, the entry and a compare link; without an entry only the other two are left.
  const notes = getReleaseNotes(changelog).get(version);
  const hasText = notes?.split("\n\n").some((part) => !/^(_Released|\*\*Full changelog)/.test(part) && part.trim() !== "");
  if (!hasText) {
    problems.push(`Write the notes first: CHANGELOG.md needs "## [${version}](…) (YYYY-MM-DD)" with text below it.`);
  }
  return problems;
}

module.exports = { getReleaseProblems, parseReleaseArgs };
