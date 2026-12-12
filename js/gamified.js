(() => {
  const milestones = [
    {
      title: "2023 · Binagadi Youth House",
      description: "In 2023, I visited Binagadi Youth House for youth activities, met new people, and connected with peers in a friendly community space.",
      skills: "communication, teamwork, and showing up for a group",
    },
    {
      title: "2025 · ADA Mathematics & Volunteer Movement",
      description: "I began my Mathematics studies at ADA University and became an active volunteer with the ADA University Volunteer Movement.",
      skills: "mathematical reasoning, consistency, and community service",
    },
    {
      title: "Summer/Fall 2026 · EcoHub & Formula 1",
      description: "Volunteering with EcoHub and the Formula 1 Azerbaijan Grand Prix brought me into two very different community settings.",
      skills: "teamwork, adaptability, and event support",
    },
    {
      title: "December 2026 · NEXUS AI & SITE 1101",
      description: "At NEXUS AI Launch Edition, I volunteered at an Azerbaijan–Israel AI and Innovation Dialogue while continuing my SITE 1101 studies.",
      skills: "collaboration, clear communication, and an information-systems perspective",
    },
    {
      title: "Next · Data Analyst Goal",
      description: "I plan to pursue Data Analytics in Summer 2027, building on my Mathematics studies, Excel practice, and interest in analytical problem-solving.",
      skills: "Excel, careful analysis, and interpreting data",
    },
  ];

  const nodes = [...document.querySelectorAll(".constellation-node")];
  const path = document.querySelector("#constellation-path");
  const xpProgress = document.querySelector("#xp-progress");
  const xpFill = document.querySelector("#xp-fill");
  const xpValue = document.querySelector("#xp-value");
  const milestoneTitle = document.querySelector("#milestone-title");
  const milestoneDescription = document.querySelector("#milestone-description");
  const milestoneSkills = document.querySelector("#milestone-skills");

  if (nodes.length === milestones.length && path && xpProgress && xpFill && xpValue) {
    let highestMilestone = -1;

    nodes.forEach((node, index) => {
      node.addEventListener("click", () => {
        highestMilestone = Math.max(highestMilestone, index);
        const xp = (highestMilestone + 1) * 20;

        nodes.forEach((journeyNode, journeyIndex) => {
          journeyNode.classList.toggle("is-lit", journeyIndex <= highestMilestone);
          journeyNode.classList.toggle("is-selected", journeyIndex === index);
          journeyNode.setAttribute("aria-pressed", String(journeyIndex === index));
        });

        xpFill.style.width = `${xp}%`;
        xpProgress.setAttribute("aria-valuenow", String(xp));
        xpValue.textContent = `${xp} / 100 XP`;
        path.style.setProperty("--journey-progress", `${highestMilestone * 20}%`);
        milestoneTitle.textContent = milestones[index].title;
        milestoneDescription.textContent = milestones[index].description;
        milestoneSkills.textContent = milestones[index].skills;
      });
    });
  }

  const teaser = document.querySelector("#number-match-teaser");
  const playButton = document.querySelector("#number-match-play");
  const instructionsPanel = document.querySelector("#number-match-instructions-panel");
  const startButton = document.querySelector("#number-match-start");
  const livePanel = document.querySelector("#number-match-live");
  const board = document.querySelector("#number-match-board");
  const scoreOutput = document.querySelector("#number-match-score");
  const bestOutput = document.querySelector("#number-match-best");
  const timeOutput = document.querySelector("#number-match-time");
  const hintButton = document.querySelector("#number-match-hint");
  const addButton = document.querySelector("#number-match-add");
  const restartButton = document.querySelector("#number-match-restart");
  const status = document.querySelector("#number-match-status");
  const summary = document.querySelector("#number-match-summary");
  const summaryTitle = document.querySelector("#number-match-summary-title");
  const summaryCopy = document.querySelector("#number-match-summary-copy");
  const finalScoreOutput = document.querySelector("#number-match-final-score");
  const finalBestOutput = document.querySelector("#number-match-final-best");
  const finalTimeOutput = document.querySelector("#number-match-final-time");
  const tryAgainButton = document.querySelector("#number-match-try-again");
  const chestDialog = document.querySelector("#number-match-chest-dialog");
  const chestDialogLabel = document.querySelector("#number-match-chest-label");
  const chestDialogTitle = document.querySelector("#number-match-chest-title");
  const chestDialogCopy = document.querySelector("#number-match-chest-copy");
  const chestDialogClose = document.querySelector("#number-match-chest-close");
  const chestNodes = [...document.querySelectorAll(".treasure-milestone")];

  if (
    !teaser
    || !playButton
    || !instructionsPanel
    || !startButton
    || !livePanel
    || !board
    || !scoreOutput
    || !bestOutput
    || !timeOutput
    || !hintButton
    || !addButton
    || !restartButton
    || !status
    || !summary
    || !summaryTitle
    || !summaryCopy
    || !finalScoreOutput
    || !finalBestOutput
    || !finalTimeOutput
    || !tryAgainButton
    || !chestDialog
    || !chestDialogLabel
    || !chestDialogTitle
    || !chestDialogCopy
    || !chestDialogClose
    || chestNodes.length !== 5
  ) {
    return;
  }

  const COLUMN_COUNT = 9;
  const INITIAL_ROW_COUNT = 6;
  const ADD_ROW_COUNT = 3;
  const STARTING_HINTS = 3;
  const STARTING_ADDS = 3;
  const TARGET_SCORE = 500;
  const STANDARD_MATCH_SCORE = 10;
  const SPECIAL_MATCH_SCORE = 15;
  const ROW_CLEAR_BONUS = 25;
  const BEST_SCORE_KEY = "ulkar-starlight-number-match-best-score";
  const DIRECTIONS = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];
  const chestFacts = [
    {
      score: 100,
      label: "Chest 1 — School Roots",
      title: "School Roots",
      copy: "From 2014 to 2023 I studied at School-Lyceum No. 83 named after Habibulla Huseynov, and from 2023 to 2025 at Secondary School No. 244 named after Asad Alasgarov.",
    },
    {
      score: 200,
      label: "Chest 2 — Before ADA",
      title: "Before ADA",
      copy: "Before entering ADA University in 2025, I was actually admitted to Chemical Engineering at UFAZ (Azerbaijani-French University)—before choosing Mathematics at ADA.",
    },
    {
      score: 300,
      label: "Chest 3 — Why Starlight?",
      title: "Why Starlight?",
      copy: "My name, Ulkar (Ülkər), means the Pleiades star cluster—which is the exact reason this entire website is designed around a dark cosmic sky and glowing starlight.",
    },
    {
      score: 400,
      label: "Chest 4 — Favorite Recharge",
      title: "Favorite Recharge",
      copy: "Outside of classes, my favorite way to recharge is listening to music, getting good sleep, and playing this exact Number Match puzzle!",
    },
    {
      score: TARGET_SCORE,
      label: "Grand Chest — Game Complete",
      title: "Game Complete",
      copy: "You are a genius! You completed the game successfully and learned plenty about me—congratulations!",
    },
  ];
  const chestNodeByScore = new Map(
    chestNodes.map((chestNode) => [Number(chestNode.dataset.chestScore), chestNode]),
  );

  let score = 0;
  let bestScore = 0;
  let hintsRemaining = STARTING_HINTS;
  let addsRemaining = STARTING_ADDS;
  let rows = [];
  let selectedCell = null;
  let hintedPair = [];
  let matchedCells = new Set();
  let invalidCells = new Set();
  let unlockedChests = new Set();
  let chestQueue = [];
  let gameStarted = false;
  let gameEnded = false;
  let gameOutcome = "waiting";
  let resolving = false;
  let storageAvailable = true;
  let startedAt = 0;
  let timerInterval = null;
  let matchTimeout = null;
  let hintTimeout = null;
  let invalidTimeout = null;

  try {
    const storedBest = Number(window.localStorage.getItem(BEST_SCORE_KEY));
    if (Number.isFinite(storedBest) && storedBest >= 0) {
      bestScore = Math.min(TARGET_SCORE, Math.floor(storedBest));
    }
  } catch (error) {
    storageAvailable = false;
    console.error("Could not read the Number Match best score from localStorage.", error);
  }

  function setStatus(message) {
    const storageNote = storageAvailable
      ? ""
      : " Best score persistence is unavailable in this browser.";
    status.textContent = `${message}${storageNote}`;
  }

  function formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function elapsedTime() {
    return Math.max(0, Date.now() - startedAt);
  }

  function updateTimer() {
    if (gameStarted && !gameEnded) {
      timeOutput.textContent = formatTime(elapsedTime());
    }
  }

  function startTimer() {
    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
    }

    startedAt = Date.now();
    timeOutput.textContent = "00:00";
    timerInterval = window.setInterval(updateTimer, 1000);
  }

  function stopTimer() {
    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }

    if (gameStarted) {
      timeOutput.textContent = formatTime(elapsedTime());
    }
  }

  function activeNumberCount(source = rows) {
    return source.reduce(
      (count, row) => count + row.filter((value) => value !== null).length,
      0,
    );
  }

  function canMatch(first, second) {
    return first === second || first + second === 10;
  }

  function addPair(pairs, seenPairs, first, second, special) {
    const firstKey = `${first.row}:${first.column}`;
    const secondKey = `${second.row}:${second.column}`;
    const key = [firstKey, secondKey].sort().join("|");

    if (!seenPairs.has(key)) {
      seenPairs.add(key);
      pairs.push({ first, second, special });
    }
  }

  function findValidPairs(source = rows) {
    const pairs = [];
    const seenPairs = new Set();
    const rowCount = source.length;

    for (let row = 0; row < rowCount; row += 1) {
      for (let column = 0; column < COLUMN_COUNT; column += 1) {
        const startingValue = source[row][column];
        if (startingValue === null) {
          continue;
        }

        const queue = [{ row, column, distance: 0, specialPath: false }];
        const visited = new Set([`${row}:${column}`]);

        for (let queueIndex = 0; queueIndex < queue.length; queueIndex += 1) {
          const current = queue[queueIndex];
          const neighbors = DIRECTIONS.map(([rowStep, columnStep]) => ({
            row: current.row + rowStep,
            column: current.column + columnStep,
            wrapped: false,
          }));

          if (current.column === 0 && current.row > 0) {
            neighbors.push({ row: current.row - 1, column: COLUMN_COUNT - 1, wrapped: true });
          }
          if (current.column === COLUMN_COUNT - 1 && current.row < rowCount - 1) {
            neighbors.push({ row: current.row + 1, column: 0, wrapped: true });
          }

          neighbors.forEach((neighbor) => {
            if (
              neighbor.row < 0
              || neighbor.row >= rowCount
              || neighbor.column < 0
              || neighbor.column >= COLUMN_COUNT
            ) {
              return;
            }

            const key = `${neighbor.row}:${neighbor.column}`;
            if (visited.has(key)) {
              return;
            }

            const nextValue = source[neighbor.row][neighbor.column];
            const diagonal = !neighbor.wrapped
              && neighbor.row !== current.row
              && neighbor.column !== current.column;
            const specialPath = current.specialPath
              || current.distance > 0
              || diagonal
              || neighbor.wrapped;

            if (nextValue === null) {
              visited.add(key);
              queue.push({
                row: neighbor.row,
                column: neighbor.column,
                distance: current.distance + 1,
                specialPath,
              });
            } else if (canMatch(startingValue, nextValue)) {
              addPair(
                pairs,
                seenPairs,
                { row, column },
                { row: neighbor.row, column: neighbor.column },
                specialPath,
              );
            }
          });
        }
      }
    }

    return pairs;
  }

  function makeStartingBoard() {
    let bestCandidate = [];
    let bestPairCount = -1;

    for (let attempt = 0; attempt < 100; attempt += 1) {
      const candidate = Array.from({ length: INITIAL_ROW_COUNT }, () => (
        Array.from({ length: COLUMN_COUNT }, () => Math.floor(Math.random() * 9) + 1)
      ));
      const pairCount = findValidPairs(candidate).length;

      if (pairCount > bestPairCount) {
        bestCandidate = candidate;
        bestPairCount = pairCount;
      }

      if (pairCount >= 12) {
        return candidate;
      }
    }

    return bestCandidate;
  }

  function cellKey(cell) {
    return `${cell.row}:${cell.column}`;
  }

  function pairContains(pair, cell) {
    return cellKey(pair.first) === cellKey(cell) || cellKey(pair.second) === cellKey(cell);
  }

  function pairIsHinted(cell) {
    return hintedPair.some((cellInPair) => cellKey(cellInPair) === cellKey(cell));
  }

  function clearFeedbackTimers() {
    if (hintTimeout !== null) {
      window.clearTimeout(hintTimeout);
      hintTimeout = null;
    }
    if (invalidTimeout !== null) {
      window.clearTimeout(invalidTimeout);
      invalidTimeout = null;
    }

    hintedPair = [];
    invalidCells = new Set();
  }

  function persistBestScore() {
    if (score <= bestScore) {
      return;
    }

    bestScore = score;

    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    } catch (error) {
      storageAvailable = false;
      console.error("Could not save the Number Match best score to localStorage.", error);
    }
  }

  function updateHud() {
    scoreOutput.textContent = String(score);
    bestOutput.textContent = String(bestScore);
    hintButton.textContent = `Hint (${hintsRemaining}/${STARTING_HINTS})`;
    addButton.textContent = `+ Add 3 Rows (${addsRemaining}/${STARTING_ADDS})`;
    hintButton.disabled = !gameStarted || gameEnded || resolving || hintsRemaining === 0;
    addButton.disabled = !gameStarted || gameEnded || resolving || addsRemaining === 0;
    restartButton.disabled = !gameStarted;
  }

  function renderBoard() {
    board.replaceChildren();

    rows.forEach((row, rowIndex) => {
      const rowElement = document.createElement("div");
      rowElement.className = "number-match-row";
      rowElement.setAttribute("role", "row");
      rowElement.setAttribute("aria-label", `Row ${rowIndex + 1}`);

      row.forEach((value, columnIndex) => {
        const cell = { row: rowIndex, column: columnIndex };
        const cellElement = document.createElement("div");
        cellElement.className = "number-match-cell-slot";
        cellElement.setAttribute("role", "gridcell");

        if (value === null) {
          cellElement.classList.add("is-cleared");
          cellElement.setAttribute("aria-label", `Row ${rowIndex + 1}, column ${columnIndex + 1}: cleared`);
        } else {
          const button = document.createElement("button");
          button.className = "number-match-cell";
          button.type = "button";
          button.textContent = String(value);
          button.disabled = gameEnded || resolving;
          button.setAttribute(
            "aria-label",
            `Row ${rowIndex + 1}, column ${columnIndex + 1}: ${value}${selectedCell && cellKey(selectedCell) === cellKey(cell) ? ", selected" : ""}`,
          );
          button.setAttribute(
            "aria-pressed",
            String(Boolean(selectedCell && cellKey(selectedCell) === cellKey(cell))),
          );

          if (selectedCell && cellKey(selectedCell) === cellKey(cell)) {
            button.classList.add("is-selected");
          }
          if (matchedCells.has(cellKey(cell))) {
            button.classList.add("is-matched");
          }
          if (pairIsHinted(cell)) {
            button.classList.add("is-hinted");
          }
          if (invalidCells.has(cellKey(cell))) {
            button.classList.add("is-invalid");
          }

          button.addEventListener("click", () => selectCell(cell));
          cellElement.appendChild(button);
        }

        rowElement.appendChild(cellElement);
      });

      board.appendChild(rowElement);
    });

    board.dataset.rows = String(rows.length);
    board.dataset.activeCount = String(activeNumberCount());
    board.dataset.validPairCount = String(findValidPairs().length);
    board.dataset.state = gameEnded ? gameOutcome : resolving ? "resolving" : gameStarted ? "running" : "waiting";
    updateHud();
  }

  function fireCelebration(element) {
    const bounds = element.getBoundingClientRect();
    window.dispatchEvent(new CustomEvent("starlight:celebration", {
      detail: {
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
      },
    }));
  }

  function openNextChest() {
    if (chestDialog.open || chestQueue.length === 0) {
      return;
    }

    const chest = chestQueue.shift();
    chestDialogLabel.textContent = chest.score === TARGET_SCORE
      ? "Final Victory Chest"
      : `Chest ${chest.score / 100} · ${chest.label.split("—")[1].trim()}`;
    chestDialogTitle.textContent = chest.title;
    chestDialogCopy.textContent = chest.copy;
    chestDialog.showModal();
    chestDialogClose.focus();
  }

  function unlockReachedChests(previousScore, currentScore) {
    chestFacts.forEach((chest) => {
      if (previousScore >= chest.score || currentScore < chest.score || unlockedChests.has(chest.score)) {
        return;
      }

      unlockedChests.add(chest.score);
      const chestNode = chestNodeByScore.get(chest.score);

      if (chestNode) {
        chestNode.classList.add("is-unlocked", "is-open", "is-opening");
        chestNode.setAttribute(
          "aria-label",
          chest.score === TARGET_SCORE
            ? "500 point Grand Chest unlocked"
            : `${chest.score} point treasure chest unlocked`,
        );
        window.setTimeout(() => chestNode.classList.remove("is-opening"), 900);
        fireCelebration(chestNode);
      }

      chestQueue.push(chest);
    });

    openNextChest();
  }

  function finishGame(outcome) {
    if (gameEnded) {
      return;
    }

    gameEnded = true;
    gameOutcome = outcome;
    resolving = false;

    if (matchTimeout !== null) {
      window.clearTimeout(matchTimeout);
      matchTimeout = null;
    }

    clearFeedbackTimers();
    persistBestScore();
    stopTimer();
    summaryTitle.textContent = outcome === "victory"
      ? "Victory — 500 points reached!"
      : "No more possible matches — Game Over!";
    summaryCopy.textContent = outcome === "victory"
      ? "You are a genius! You completed the game successfully and learned plenty about me—congratulations!"
      : "There are no valid pairs left, and no Add 3 Rows uses remain.";
    finalScoreOutput.textContent = String(score);
    finalBestOutput.textContent = String(bestScore);
    finalTimeOutput.textContent = timeOutput.textContent;
    summary.hidden = false;
    setStatus(outcome === "victory" ? "The Grand Chest is open. Congratulations!" : "No more possible matches — Game Over!");
    renderBoard();
  }

  function awardPoints(points) {
    const previousScore = score;
    score = Math.min(TARGET_SCORE, score + points);
    persistBestScore();
    updateHud();
    unlockReachedChests(previousScore, score);

    if (score >= TARGET_SCORE) {
      finishGame("victory");
    }
  }

  function evaluateMoves() {
    if (!gameStarted || gameEnded) {
      return;
    }

    const remaining = activeNumberCount();
    if (remaining === 0) {
      if (addsRemaining === 0) {
        finishGame("game-over");
      } else {
        setStatus("The board is clear, but 500 points are still needed. Use + Add 3 Rows to continue.");
      }
      return;
    }

    const pairCount = findValidPairs().length;
    board.dataset.validPairCount = String(pairCount);

    if (pairCount === 0) {
      if (addsRemaining === 0) {
        finishGame("game-over");
      } else {
        setStatus("No valid pairs remain. Use + Add 3 Rows to continue.");
      }
    }
  }

  function resolveMatch(pair) {
    clearFeedbackTimers();
    selectedCell = null;
    resolving = true;
    matchedCells = new Set([cellKey(pair.first), cellKey(pair.second)]);
    renderBoard();
    const matchPoints = pair.special ? SPECIAL_MATCH_SCORE : STANDARD_MATCH_SCORE;
    setStatus(`Pair matched: +${matchPoints} points. The numbers will clear in a moment.`);

    matchTimeout = window.setTimeout(() => {
      rows[pair.first.row][pair.first.column] = null;
      rows[pair.second.row][pair.second.column] = null;
      const clearedRows = rows.filter((row) => row.every((value) => value === null)).length;
      rows = rows.filter((row) => row.some((value) => value !== null));
      matchedCells = new Set();
      resolving = false;
      matchTimeout = null;

      const rowBonus = clearedRows * ROW_CLEAR_BONUS;
      awardPoints(matchPoints + rowBonus);

      if (!gameEnded) {
        renderBoard();
        if (rowBonus > 0) {
          setStatus(`Match +${matchPoints} · ${clearedRows} row-clear bonus +${rowBonus}.`);
        } else {
          setStatus(`Match complete: +${matchPoints} points.`);
        }
        evaluateMoves();
      }
    }, 340);
  }

  function selectCell(cell) {
    if (
      !gameStarted
      || gameEnded
      || resolving
      || chestDialog.open
      || rows[cell.row][cell.column] === null
    ) {
      return;
    }

    if (!selectedCell) {
      selectedCell = cell;
      renderBoard();
      setStatus(`Selected ${rows[cell.row][cell.column]}. Choose a second number.`);
      return;
    }

    if (cellKey(selectedCell) === cellKey(cell)) {
      selectedCell = null;
      renderBoard();
      setStatus("Selection cleared. Choose two matching numbers.");
      return;
    }

    const first = selectedCell;
    const pair = findValidPairs().find(
      (validPair) => pairContains(validPair, first) && pairContains(validPair, cell),
    );

    if (pair) {
      resolveMatch(pair);
      return;
    }

    selectedCell = cell;
    invalidCells = new Set([cellKey(first), cellKey(cell)]);
    renderBoard();
    setStatus("Those numbers do not make a valid connected pair.");
    invalidTimeout = window.setTimeout(() => {
      invalidCells = new Set();
      invalidTimeout = null;
      renderBoard();
    }, 360);
  }

  function giveHint() {
    if (!gameStarted || gameEnded || resolving || chestDialog.open || hintsRemaining === 0) {
      return;
    }

    const [pair] = findValidPairs();
    if (!pair) {
      evaluateMoves();
      return;
    }

    clearFeedbackTimers();
    selectedCell = null;
    hintsRemaining -= 1;
    hintedPair = [pair.first, pair.second];
    renderBoard();
    setStatus(`Hint: ${rows[pair.first.row][pair.first.column]} and ${rows[pair.second.row][pair.second.column]} are a valid pair.`);

    hintTimeout = window.setTimeout(() => {
      hintedPair = [];
      hintTimeout = null;
      renderBoard();
    }, 1300);
  }

  function addThreeRows() {
    if (!gameStarted || gameEnded || resolving || chestDialog.open || addsRemaining === 0) {
      return;
    }

    let remainingNumbers = rows.flat().filter((value) => value !== null);
    const refillingEmptyBoard = remainingNumbers.length === 0;
    if (refillingEmptyBoard) {
      remainingNumbers = Array.from(
        { length: COLUMN_COUNT * ADD_ROW_COUNT },
        () => Math.floor(Math.random() * 9) + 1,
      );
    }

    for (let rowIndex = 0; rowIndex < ADD_ROW_COUNT; rowIndex += 1) {
      const addedRow = Array.from({ length: COLUMN_COUNT }, (_, columnIndex) => (
        remainingNumbers[(rowIndex * COLUMN_COUNT + columnIndex) % remainingNumbers.length]
      ));
      rows.push(addedRow);
    }

    addsRemaining -= 1;
    selectedCell = null;
    clearFeedbackTimers();
    renderBoard();
    setStatus(
      refillingEmptyBoard
        ? "The board was clear, so 3 fresh rows were added to continue the game."
        : "Added 3 rows using the numbers still on the board.",
    );
    evaluateMoves();
  }

  function resetChestBar() {
    unlockedChests = new Set();
    chestQueue = [];

    chestNodes.forEach((chestNode) => {
      const chestScore = Number(chestNode.dataset.chestScore);
      chestNode.classList.remove("is-unlocked", "is-open", "is-opening");
      chestNode.setAttribute(
        "aria-label",
        chestScore === TARGET_SCORE
          ? "500 point Grand Chest locked"
          : `${chestScore} point treasure chest locked`,
      );
    });
  }

  function startGame() {
    if (chestDialog.open) {
      chestDialog.close();
    }

    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
    if (matchTimeout !== null) {
      window.clearTimeout(matchTimeout);
      matchTimeout = null;
    }
    clearFeedbackTimers();
    resetChestBar();

    rows = makeStartingBoard();
    score = 0;
    hintsRemaining = STARTING_HINTS;
    addsRemaining = STARTING_ADDS;
    selectedCell = null;
    matchedCells = new Set();
    invalidCells = new Set();
    gameStarted = true;
    gameEnded = false;
    gameOutcome = "running";
    resolving = false;

    teaser.hidden = true;
    instructionsPanel.hidden = true;
    livePanel.hidden = false;
    summary.hidden = true;
    renderBoard();
    setStatus("Find a pair to begin. Standard matches earn 10, special matches 15, and full rows add 25.");
    startTimer();
  }

  playButton.addEventListener("click", () => {
    teaser.hidden = true;
    instructionsPanel.hidden = false;
    startButton.focus();
  });
  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  hintButton.addEventListener("click", giveHint);
  addButton.addEventListener("click", addThreeRows);
  tryAgainButton.addEventListener("click", startGame);
  chestDialogClose.addEventListener("click", () => chestDialog.close());
  chestDialog.addEventListener("close", () => window.setTimeout(openNextChest, 0));

  updateHud();
})();
