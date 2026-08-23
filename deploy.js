const { execSync } = require("child_process");
const readline = require("readline");

const action = process.argv[2];
const messageArg = process.argv.slice(3).join(" ");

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
    run(`git commit -m "${message}"`);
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
  const proceed = (message) => {
    commitAndRun(message, () => {
      run("npm run checkpoint");
    });
  };

  if (!messageArg) {
    askMessage(proceed);
  } else {
    proceed(messageArg);
  }
} else if (action === "deploy" || action === "release") {
  const proceed = (message) => {
    commitAndRun(message, () => {
      if (action === "deploy") {
        run("npm run deploy");
      } else {
        run("npm run release");
        run("git push --follow-tags origin main");
      }
    });
  };

  if (!messageArg) {
    askMessage(proceed);
  } else {
    proceed(messageArg);
  }
} else {
  console.log('Unknown command. Use: build | push "message" | checkpoint "message" | deploy "message" | release "message"');
  process.exit(1);
}
