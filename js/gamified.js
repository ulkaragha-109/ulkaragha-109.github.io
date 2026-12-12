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

  const board = document.querySelector("#number-match-board");
  const scoreOutput = document.querySelector("#number-match-score");
  const bestOutput = document.querySelector("#number-match-best");
  const timeOutput = document.querySelector("#number-match-time");
  const hintsOutput = document.querySelector("#number-match-hints-left");
  const addsOutput = document.querySelector("#number-match-adds-left");
  const status = document.querySelector("#number-match-status");
  const hintButton = document.querySelector("#number-match-hint");
  const addButton = document.querySelector("#number-match-add");
  const newGameButton = document.querySelector("#number-match-new-game");
  const summary = document.querySelector("#number-match-summary");
  const summaryTitle = document.querySelector("#number-match-summary-title");
  const summaryCopy = document.querySelector("#number-match-summary-copy");
  const finalScoreOutput = document.querySelector("#number-match-final-score");
  const finalBestOutput = document.querySelector("#number-match-final-best");
  const finalTimeOutput = document.querySelector("#number-match-final-time");
  const playAgainButton = document.querySelector("#number-match-play-again");
  const badge = document.querySelector("#number-match-badge");

  if (
    !board
    || !scoreOutput
    || !bestOutput
    || !timeOutput
    || !hintsOutput
    || !addsOutput
    || !status
    || !hintButton
    || !addButton
    || !newGameButton
    || !summary
    || !summaryTitle
    || !summaryCopy
    || !finalScoreOutput
    || !finalBestOutput
    || !finalTimeOutput
    || !playAgainButton
    || !badge
  ) {
    return;
  }

  const COLUMN_COUNT = 9;
  const INITIAL_ROW_COUNT = 5;
  const STARTING_HINTS = 3;
  const STARTING_ADDS = 3;
  const MATCH_SCORE = 10;
  const ROW_CLEAR_BONUS = 25;
  const BEST_SCORE_KEY = "ulkar-starlight-number-match-best-score";
  const DIRECTIONS = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  let score = 0;
  let bestScore = 0;
  let hintsRemaining = STARTING_HINTS;
  let addsRemaining = STARTING_ADDS;
  let rows = [];
  let selectedCell = null;
  let hintedPair = [];
  let matchedCells = new Set();
  let invalidCells = new Set();
  let resolving = false;
  let gameEnded = false;
  let gameOutcome = "running";
  let storageAvailable = true;
  let startedAt = Date.now();
  let timerInterval = null;
  let matchTimeout = null;
  let hintTimeout = null;
  let invalidTimeout = null;

  try {
    const storedBest = Number(window.localStorage.getItem(BEST_SCORE_KEY));
    if (Number.isFinite(storedBest) && storedBest >= 0) {
      bestScore = Math.floor(storedBest);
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
    if (!gameEnded) {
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

    timeOutput.textContent = formatTime(elapsedTime());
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

  function addPair(pairs, seenPairs, first, second) {
    const firstKey = `${first.row}:${first.column}`;
    const secondKey = `${second.row}:${second.column}`;
    const key = [firstKey, secondKey].sort().join("|");

    if (!seenPairs.has(key)) {
      seenPairs.add(key);
      pairs.push({ first, second });
    }
  }

  function findValidPairs(source = rows) {
    const pairs = [];
    const seenPairs = new Set();
    const rowCount = source.length;

    for (let row = 0; row < rowCount; row += 1) {
      for (let column = 0; column < COLUMN_COUNT; column += 1) {
        const value = source[row][column];
        if (value === null) {
          continue;
        }

        for (const [rowStep, columnStep] of DIRECTIONS) {
          let nextRow = row + rowStep;
          let nextColumn = column + columnStep;

          while (
            nextRow >= 0
            && nextRow < rowCount
            && nextColumn >= 0
            && nextColumn < COLUMN_COUNT
          ) {
            const nextValue = source[nextRow][nextColumn];

            if (nextValue !== null) {
              if (canMatch(value, nextValue)) {
                addPair(
                  pairs,
                  seenPairs,
                  { row, column },
                  { row: nextRow, column: nextColumn },
                );
              }
              break;
            }

            nextRow += rowStep;
            nextColumn += columnStep;
          }
        }
      }
    }

    const totalCellCount = rowCount * COLUMN_COUNT;
    for (let index = 0; index < totalCellCount; index += 1) {
      const row = Math.floor(index / COLUMN_COUNT);
      const column = index % COLUMN_COUNT;
      const value = source[row][column];

      if (value === null) {
        continue;
      }

      for (let nextIndex = index + 1; nextIndex < totalCellCount; nextIndex += 1) {
        const nextRow = Math.floor(nextIndex / COLUMN_COUNT);
        const nextColumn = nextIndex % COLUMN_COUNT;
        const nextValue = source[nextRow][nextColumn];

        if (nextValue !== null) {
          if (nextRow !== row && canMatch(value, nextValue)) {
            addPair(
              pairs,
              seenPairs,
              { row, column },
              { row: nextRow, column: nextColumn },
            );
          }
          break;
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

      if (pairCount >= 8) {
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

  function updateStats() {
    scoreOutput.textContent = String(score);
    bestOutput.textContent = String(bestScore);
    hintsOutput.textContent = String(hintsRemaining);
    addsOutput.textContent = String(addsRemaining);

    hintButton.disabled = gameEnded || resolving || hintsRemaining === 0;
    addButton.disabled = gameEnded || resolving || addsRemaining === 0;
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

    const pairCount = findValidPairs().length;
    board.dataset.rows = String(rows.length);
    board.dataset.activeCount = String(activeNumberCount());
    board.dataset.validPairCount = String(pairCount);
    board.dataset.state = gameEnded ? gameOutcome : resolving ? "resolving" : "running";
    updateStats();
  }

  function finishGame(won) {
    if (gameEnded) {
      return;
    }

    gameEnded = true;
    gameOutcome = won ? "won" : "game-over";
    resolving = false;

    if (matchTimeout !== null) {
      window.clearTimeout(matchTimeout);
      matchTimeout = null;
    }

    clearFeedbackTimers();
    persistBestScore();
    stopTimer();

    summaryTitle.textContent = won ? "Board cleared — you win!" : "No more possible matches — Game Over!";
    summaryCopy.textContent = won
      ? "Every number is gone. Your Starlight Number Match badge is yours."
      : "There are no valid pairs left, and no Add Numbers uses remain.";
    finalScoreOutput.textContent = String(score);
    finalBestOutput.textContent = String(bestScore);
    finalTimeOutput.textContent = timeOutput.textContent;
    summary.hidden = false;
    badge.hidden = !won;
    badge.classList.toggle("is-unlocked", won);
    setStatus(won ? "The board is clear. Number Match Master unlocked!" : "No more possible matches — Game Over!");

    if (won) {
      const bounds = board.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("starlight:celebration", {
        detail: {
          x: bounds.left + bounds.width / 2,
          y: bounds.top + bounds.height / 2,
        },
      }));
    }

    renderBoard();
  }

  function evaluateMoves() {
    const remaining = activeNumberCount();

    if (remaining === 0) {
      finishGame(true);
      return;
    }

    const pairCount = findValidPairs().length;
    board.dataset.validPairCount = String(pairCount);

    if (pairCount === 0) {
      if (addsRemaining === 0) {
        finishGame(false);
      } else {
        setStatus("No valid pairs remain. Use + Add Numbers to continue.");
      }
    }
  }

  function resolveMatch(first, second) {
    clearFeedbackTimers();
    selectedCell = null;
    resolving = true;
    matchedCells = new Set([cellKey(first), cellKey(second)]);
    score += MATCH_SCORE;
    persistBestScore();
    renderBoard();
    setStatus(`Pair matched: +${MATCH_SCORE} points. The numbers will clear in a moment.`);

    matchTimeout = window.setTimeout(() => {
      rows[first.row][first.column] = null;
      rows[second.row][second.column] = null;
      const clearedRows = rows.filter((row) => row.every((value) => value === null)).length;
      rows = rows.filter((row) => row.some((value) => value !== null));
      score += clearedRows * ROW_CLEAR_BONUS;
      matchedCells = new Set();
      resolving = false;
      matchTimeout = null;

      if (clearedRows > 0) {
        persistBestScore();
      }

      renderBoard();
      if (clearedRows > 0) {
        setStatus(`Pair matched: +${MATCH_SCORE} points and +${clearedRows * ROW_CLEAR_BONUS} row-clear bonus.`);
      } else {
        setStatus(`Pair matched: +${MATCH_SCORE} points.`);
      }
      evaluateMoves();
    }, 340);
  }

  function selectCell(cell) {
    if (gameEnded || resolving || rows[cell.row][cell.column] === null) {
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
      resolveMatch(pair.first, pair.second);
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
    if (gameEnded || resolving || hintsRemaining === 0) {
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

  function addRemainingNumbers() {
    if (gameEnded || resolving || addsRemaining === 0) {
      return;
    }

    const remainingNumbers = rows.flat().filter((value) => value !== null);
    if (remainingNumbers.length === 0) {
      finishGame(true);
      return;
    }

    addsRemaining -= 1;
    for (let index = 0; index < remainingNumbers.length; index += COLUMN_COUNT) {
      const newRow = Array(COLUMN_COUNT).fill(null);
      remainingNumbers.slice(index, index + COLUMN_COUNT).forEach((value, column) => {
        newRow[column] = value;
      });
      rows.push(newRow);
    }

    selectedCell = null;
    clearFeedbackTimers();
    renderBoard();
    setStatus(`Added a copy of the ${remainingNumbers.length} remaining numbers.`);
    evaluateMoves();
  }

  function newGame() {
    if (matchTimeout !== null) {
      window.clearTimeout(matchTimeout);
      matchTimeout = null;
    }
    clearFeedbackTimers();

    rows = makeStartingBoard();
    score = 0;
    hintsRemaining = STARTING_HINTS;
    addsRemaining = STARTING_ADDS;
    selectedCell = null;
    matchedCells = new Set();
    invalidCells = new Set();
    resolving = false;
    gameEnded = false;
    gameOutcome = "running";
    summary.hidden = true;
    badge.hidden = true;
    badge.classList.remove("is-unlocked");
    renderBoard();
    setStatus("Find a pair to begin. Each match is worth 10 points; a cleared row adds 25.");
    startTimer();
  }

  hintButton.addEventListener("click", giveHint);
  addButton.addEventListener("click", addRemainingNumbers);
  newGameButton.addEventListener("click", newGame);
  playAgainButton.addEventListener("click", newGame);

  newGame();
})();
