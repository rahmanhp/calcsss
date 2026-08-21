module.exports = {
  whatBump: (commits) => {
    let level = 2;
    let breaking = false;
    let features = false;

    commits.forEach((commit) => {
      if (commit.notes && commit.notes.length > 0) {
        breaking = true;
      }
      if (commit.type === "feat") {
        features = true;
      }
    });

    if (breaking) {
      level = 0;
    } else if (features) {
      level = 1;
    }

    return { level };
  },
};
