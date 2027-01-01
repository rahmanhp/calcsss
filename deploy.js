const { execFileSync, execSync } = require("child_process");
const fs = require("fs");
const readline = require("readline");
const { getReleaseProblems, parseReleaseArgs } = require("./scripts/release-guard");

const action = process.argv[2];
const messageArg = process.argv.slice(3).join(" ");

function stop(problems) {
  console.error(problems.join("\n"));
  process.exit(1);
}

function run(cmd) {
  execSync(cmd, { stdio: "inherit" });
}

function hasChanges() {
  const status = execSync("git status --porcelain").toString().trim();
  return status.length > 0;
}

function askMessage(callback) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  rl.question("Commit message: ", (answer) => {
    rl.close();
    callback(answer);
  });
}

function commitAndRun(message, afterCommit) {
  if (!hasChanges()) {
    console.log("No changes to commit, proceeding to push...");
  } else {
    run("git add .");
    execFileSync("git", ["commit", "-m", message], { stdio: "inherit" });
  }
  afterCommit();
}

if (action === "build") {
  run("npm run build");
} else if (action === "push") {
  const proceed = (message) => {
    commitAndRun(message, () => {
      run("git push origin dev");
    });
  };

  if (!messageArg) {
    askMessage(proceed);
  } else {
    proceed(messageArg);
  }
} else if (action === "checkpoint") {
  if (hasChanges()) stop(["Uncommitted changes found. Commit them on dev first."]);
  run("npm run checkpoint");
} else if (action === "preview") {
  // Resolve through prebump.js so the preview shows exactly what release will produce.
  const env = { ...process.env, ...(process.argv[3] ? { RELEASE_AS: process.argv[3] } : {}) };
  const releaseAs = execSync("node scripts/prebump.js", { env }).toString().trim();
  run(`npx commit-and-tag-version --dry-run --release-as ${releaseAs}`);
} else if (action === "release") {
  let target;
  try {
    target = parseReleaseArgs(process.argv.slice(3));
  } catch (error) {
    stop([error.message]);
  }
  // prebump.js output always wins over --release-as, so the target is passed to it.
  if (target) process.env.RELEASE_AS = target;
  const version = execSync("node scripts/prebump.js").toString().trim();
  const problems = getReleaseProblems({
    version,
    branch: execSync("git branch --show-current").toString().trim(),
    isClean: !hasChanges(),
    changelog: fs.readFileSync("CHANGELOG.md", "utf8"),
  });
  if (problems.length > 0) stop([`${version} was not released:`, ...problems.map((problem) => `- ${problem}`)]);
  run("npx commit-and-tag-version");
  // Cloud sessions can't push tags: the "Tag releases" workflow tags the release commit once `main` is pushed.
  run("git push origin dev");
} else if (action === "deploy") {
  // Ships the reviewed commit on `staging`; work left on `dev` has not been through staging, so it is never committed here.
  if (hasChanges()) {
    console.error("Uncommitted changes found. Commit them on dev and run checkpoint again before deploying.");
    process.exit(1);
  }
  run("npm run deploy");
  // The push to `main` already deploys through Vercel's Git integration; the CLI deploy is a bonus.
  // Cloud sessions have no Vercel login, so a failed login skips it instead of failing the deploy.
  let loggedIn = true;
  try {
    execSync("npx vercel whoami", { stdio: "ignore" });
  } catch {
    console.log("Not logged in to Vercel CLI — opening login...");
    try {
      run("npx vercel login");
    } catch {
      loggedIn = false;
      console.log("Vercel login unavailable — skipping the CLI deploy; the push to `main` deploys through Vercel's Git integration.");
    }
  }
  if (loggedIn) {
    try {
      run("npx vercel --yes");
    } catch {
      console.log("Warning: `vercel --yes` failed. The push to `main` should already trigger Vercel's auto-deploy — re-run `npx vercel --yes` manually only if you need to force it.");
    }
  }
} else {
  console.log('Unknown command. Use: build | push "message" | checkpoint | preview [x.y.z] | release [x.y.z] | deploy');
  process.exit(1);
}
