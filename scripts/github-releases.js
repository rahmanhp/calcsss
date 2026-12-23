#!/usr/bin/env node
"use strict";

const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

/**
 * Creates a GitHub Release for every `vX.Y.Z` tag that has none, with that version's entry in `CHANGELOG.md` as the
 * notes. Existing releases and the tags themselves are never changed, so it is safe to run again. Runs in the
 * "Tag releases" workflow, because cloud sessions can't create releases. `--dry-run` only prints the notes.
 */
const ENTRY_START = /^(?=## \[\d+\.\d+\.\d+\])/m;
const HEADING_PATTERN = /^## \[(\d+\.\d+\.\d+)\]\(([^)]+)\) \((\d{4}-\d{2}-\d{2})\)/;

function formatDate(isoDate) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

/** @returns {Map<string, string>} release notes by version */
function getReleaseNotes(changelog) {
  const notes = new Map();
  for (const entry of changelog.split(ENTRY_START)) {
    const match = entry.match(HEADING_PATTERN);
    if (!match) continue;
    const [heading, version, url, isoDate] = match;
    const parts = [`_Released ${formatDate(isoDate)}_`, entry.slice(heading.length).trim()];
    if (url.includes("/compare/")) parts.push(`**Full changelog**: ${url}`);
    notes.set(version, parts.join("\n\n"));
  }
  return notes;
}

function compareVersions(a, b) {
  return a.localeCompare(b, "en", { numeric: true });
}

/** Versions that have a tag but no release, oldest first. */
function getMissingVersions(tags, releasedTags) {
  return tags
    .filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag) && !releasedTags.includes(tag))
    .map((tag) => tag.slice(1))
    .sort(compareVersions);
}

function listAll(endpoint, field) {
  const output = execFileSync("gh", ["api", "--paginate", `${endpoint}?per_page=100`, "--jq", `.[].${field}`]);
  return output.toString().split("\n").filter(Boolean);
}

function createReleases(dryRun) {
  const notes = getReleaseNotes(fs.readFileSync(path.join(__dirname, "..", "CHANGELOG.md"), "utf8"));
  const tags = listAll("repos/{owner}/{repo}/tags", "name");
  const missing = getMissingVersions(tags, listAll("repos/{owner}/{repo}/releases", "tag_name"));
  const latest = getMissingVersions(tags, []).at(-1);
  const withoutNotes = missing.filter((version) => !notes.has(version));

  for (const version of missing) {
    if (!notes.has(version)) continue;
    const tag = `v${version}`;
    const body = notes.get(version);
    if (dryRun) {
      console.log(`--- ${tag}\n${body}\n`);
      continue;
    }
    const input = JSON.stringify({
      tag_name: tag,
      name: tag,
      body,
      make_latest: version === latest ? "true" : "false",
    });
    execFileSync("gh", ["api", "-X", "POST", "repos/{owner}/{repo}/releases", "--input", "-"], {
      input,
      stdio: ["pipe", "ignore", "inherit"],
    });
    console.log(`Released ${tag}`);
  }

  if (withoutNotes.length > 0) throw new Error(`No CHANGELOG.md entry for: ${withoutNotes.join(", ")}`);
}

if (require.main === module) {
  try {
    createReleases(process.argv.includes("--dry-run"));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { getReleaseNotes, getMissingVersions };
