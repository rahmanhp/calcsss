module.exports = {
  skip: {
    changelog: true,
  },
  whatBump: (commits) => {
    let level;
    let breaking = false;
    let features = false;
    let fixes = false;

    commits.forEach((commit) => {
      if (commit.notes && commit.notes.length > 0) {
        breaking = true;
      }
      if (commit.type === "feat") {
        features = true;
      }
      if (commit.type === "fix") {
        fixes = true;
      }
    });

    if (breaking) {
      level = 0;
    } else if (features) {
      level = 1;
    } else if (fixes) {
      level = 2;
    }

    return { level };
  },
};
