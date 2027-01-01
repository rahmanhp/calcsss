#!/usr/bin/env node
"use strict";

const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

/**
 * Checks that every relative link in a Markdown file opens something in the repo. Runs with `npm run lint`.
 * Links to other sites and to headings are not checked.
 */
function findLinks(text) {
  const prose = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  return [...prose.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]).filter((link) => !/^([a-z]+:|#)/i.test(link));
}

/** @param {(target: string) => boolean} exists */
function findBrokenLinks(file, text, exists = fs.existsSync) {
  return findLinks(text).filter((link) => !exists(path.join(path.dirname(file), decodeURI(link.split("#")[0]))));
}

if (require.main === module) {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z", "*.md"])
    .toString()
    .split("\0")
    .filter((file) => file && fs.existsSync(file));
  const broken = files.flatMap((file) =>
    findBrokenLinks(file, fs.readFileSync(file, "utf8")).map((link) => `${file}: ${link} does not exist`)
  );
  if (broken.length > 0) {
    console.error(broken.join("\n"));
    process.exit(1);
  }
}

module.exports = { findBrokenLinks };
