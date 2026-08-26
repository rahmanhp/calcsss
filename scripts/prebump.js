#!/usr/bin/env node
"use strict";

const { execSync } = require("child_process");

function getLastTag() {
  try {
    return execSync("git describe --tags --abbrev=0", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function getCommitMessages(lastTag) {
  const range = lastTag ? `${lastTag}..HEAD` : "HEAD";
  const delimiter = "===COMMIT-END===";
  const output = execSync(`git log ${range} --pretty=%B${delimiter}`).toString();
  return output
    .split(delimiter)
    .map((message) => message.trim())
    .filter(Boolean);
}

const HEADER_PATTERN = /^(\w+)(\([^)]*\))?(!)?:\s/;

function determineBump(messages) {
  let hasBreaking = false;
  let hasFeature = false;
  let hasFix = false;

  messages.forEach((message) => {
    const header = message.split("\n")[0];
    const match = header.match(HEADER_PATTERN);
    if (!match) return;

    const [, type, , bang] = match;
    if (bang === "!" || /BREAKING CHANGE:/.test(message)) hasBreaking = true;
    if (type === "feat") hasFeature = true;
    if (type === "fix") hasFix = true;
  });

  if (hasBreaking) return "major";
  if (hasFeature) return "minor";
  if (hasFix) return "patch";
  return "patch";
}

const lastTag = getLastTag();
const messages = getCommitMessages(lastTag);
process.stdout.write(determineBump(messages));
