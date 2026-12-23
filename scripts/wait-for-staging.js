const { execFileSync } = require("child_process");

/**
 * Staging gate: waits for the CI run (full e2e suite) of the commit on `staging` and exits with an error unless it
 * passed. `npm run checkpoint` ends with it, so Rahman reviews a green staging; `npm run deploy` starts with it, so a
 * failing build never reaches `main`.
 * SKIP_STAGING_CI=1 skips the wait; only for when Actions can't run and every check passed in the cloud session.
 */
const POLL_MS = 20_000;
const START_TIMEOUT_MS = 3 * 60_000;
const FINISH_TIMEOUT_MS = 40 * 60_000;

/** @returns {"missing" | "pending" | "passed" | "failed"} */
function getGateState(run) {
  if (!run) return "missing";
  if (run.status !== "completed") return "pending";
  return run.conclusion === "success" ? "passed" : "failed";
}

function findRun(sha) {
  const query = `branch=staging&head_sha=${sha}&per_page=1`;
  const output = execFileSync("gh", ["api", `repos/{owner}/{repo}/actions/workflows/ci.yml/runs?${query}`]);
  return JSON.parse(output.toString()).workflow_runs[0];
}

async function waitForStaging() {
  if (process.env.SKIP_STAGING_CI === "1") {
    console.log("SKIP_STAGING_CI=1: not waiting for CI on staging.");
    return;
  }

  const sha = execFileSync("git", ["rev-parse", "origin/staging"]).toString().trim();
  const startedAt = Date.now();
  console.log(`Waiting for CI on staging (${sha.slice(0, 7)})...`);

  while (true) {
    let run;
    let state = "pending";
    try {
      run = findRun(sha);
      state = getGateState(run);
    } catch (error) {
      console.log(`Could not read the CI status, trying again: ${error.message}`);
    }

    if (state === "passed") {
      console.log(`CI on staging passed: ${run.html_url}`);
      return;
    }
    if (state === "failed") {
      throw new Error(`CI on staging ended as "${run.conclusion}": ${run.html_url}`);
    }

    const waited = Date.now() - startedAt;
    if (state === "missing" && waited > START_TIMEOUT_MS) {
      throw new Error("No CI run started for this commit on staging. Is the push trigger in ci.yml on?");
    }
    if (waited > FINISH_TIMEOUT_MS) throw new Error("CI on staging took too long.");
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}

if (require.main === module) {
  waitForStaging().catch((error) => {
    console.error(`${error.message}\nStopped: main was not changed.`);
    process.exit(1);
  });
}

module.exports = { getGateState };
