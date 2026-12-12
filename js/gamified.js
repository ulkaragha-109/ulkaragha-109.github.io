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
  const difficultyButtons = [...document.querySelectorAll("[data-game-difficulty]")];
  const difficultyBadge = document.querySelector("#number-match-difficulty-badge");
  const difficultyDescription = document.querySelector("#number-match-difficulty-description");
  const difficultyScoring = document.querySelector("#number-match-scoring");
  const livePanel = document.querySelector("#number-match-live");
  const board = document.querySelector("#number-match-board");
  const scoreOutput = document.querySelector("#number-match-score");
  const bestOutput = document.querySelector("#number-match-best");
  const timeOutput = document.querySelector("#number-match-time");
  const hintButton = document.querySelector("#number-match-hint");
  const addButton = document.querySelector("#number-match-add");
  const restartButton = document.querySelector("#number-match-restart");
  const soundButton = document.querySelector("#number-match-sound");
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
  const chestDialogFinish = document.querySelector("#number-match-chest-finish");
  const chestNodes = [...document.querySelectorAll(".treasure-milestone")];

  if (
    !teaser
    || !playButton
    || !instructionsPanel
    || !startButton
    || difficultyButtons.length !== 3
    || !difficultyBadge
    || !difficultyDescription
    || !difficultyScoring
    || !livePanel
    || !board
    || !scoreOutput
    || !bestOutput
    || !timeOutput
    || !hintButton
    || !addButton
    || !restartButton
    || !soundButton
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
    || !chestDialogFinish
    || chestNodes.length !== 5
  ) {
    return;
  }

  const COLUMN_COUNT = 9;
  const ADD_ROW_COUNT = 3;
  const STARTING_HINTS = 3;
  const STARTING_ADDS = 3;
  const TARGET_SCORE = 500;
  const BEST_SCORE_KEY = "ulkar-starlight-number-match-best-score";
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  const MATCH_GROUPS = [[1, 9], [2, 8], [3, 7], [4, 6], [5]];
  const DIFFICULTIES = {
    easy: {
      label: "Easy",
      rows: 5,
      startingPairs: 8,
      adjacentScore: 20,
      longScore: 30,
      rowClearBonus: 40,
      description: "Easy: 45 numbers, friendly opening pairs, +20 adjacent, +30 long, +40 per cleared row.",
    },
    medium: {
      label: "Medium",
      rows: 6,
      startingPairs: 5,
      adjacentScore: 15,
      longScore: 25,
      rowClearBonus: 30,
      description: "Medium: 54 numbers, balanced pair spacing, +15 adjacent, +25 long, +30 per cleared row.",
    },
    hard: {
      label: "Hard",
      rows: 8,
      startingPairs: 3,
      adjacentScore: 10,
      longScore: 15,
      rowClearBonus: 25,
      description: "Hard: 72 numbers, fewer opening pairs, +10 adjacent, +15 long, +25 per cleared row.",
    },
  };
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
      copy: "My name, Ulkar (Ülkər), means the Pleiades star cluster—which is why this entire website is built around a dark night sky and glowing starlight.",
    },
    {
      score: 400,
      label: "Chest 4 — University Entrance Exam",
      title: "University Entrance Exam",
      copy: "On Azerbaijan's State Examination Center (DİM) university entrance exam, I scored 648.5 out of 700—and honestly, I ended up at ADA University somewhat unexpectedly, though it has turned into an unforgettable part of my journey.",
    },
    {
      score: TARGET_SCORE,
      label: "Grand Chest — 500-Point Challenge",
      title: "Grand Golden Chest",
      copy: "You are a genius! You completed the 500-point challenge and learned plenty about me—congratulations!",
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
  let selectedDifficulty = "medium";
  let soundEnabled = true;
  let audioUnavailable = false;
  let audioContext = null;
  const cellSlots = new Map();
  let elapsedBeforePause = 0;
  let timerStartedAt = 0;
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
    const activeTime = timerStartedAt === 0 ? 0 : Date.now() - timerStartedAt;
    return Math.max(0, elapsedBeforePause + activeTime);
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

    elapsedBeforePause = 0;
    timerStartedAt = Date.now();
    timeOutput.textContent = "00:00";
    timerInterval = window.setInterval(updateTimer, 1000);
  }

  function pauseTimer() {
    if (timerStartedAt !== 0) {
      elapsedBeforePause += Date.now() - timerStartedAt;
      timerStartedAt = 0;
    }

    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }

    if (gameStarted) {
      timeOutput.textContent = formatTime(elapsedTime());
    }
  }

  function resumeTimer() {
    if (!gameStarted || gameEnded || timerStartedAt !== 0) {
      return;
    }

    timerStartedAt = Date.now();
    timerInterval = window.setInterval(updateTimer, 1000);
  }

  function stopTimer() {
    pauseTimer();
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

  function isValidMatch(r1, c1, r2, c2, source = rows) {
    if (
      r1 === r2 && c1 === c2
      || r1 < 0 || r1 >= source.length
      || r2 < 0 || r2 >= source.length
      || c1 < 0 || c1 >= COLUMN_COUNT
      || c2 < 0 || c2 >= COLUMN_COUNT
    ) {
      return false;
    }

    const rowDifference = r2 - r1;
    const columnDifference = c2 - c1;
    const distance = Math.max(Math.abs(rowDifference), Math.abs(columnDifference));
    if (
      distance === 0
      || !(rowDifference === 0 || columnDifference === 0 || Math.abs(rowDifference) === Math.abs(columnDifference))
    ) {
      return false;
    }

    const firstValue = source[r1][c1];
    const secondValue = source[r2][c2];
    if (firstValue === null || secondValue === null || !canMatch(firstValue, secondValue)) {
      return false;
    }

    const rowStep = Math.sign(rowDifference);
    const columnStep = Math.sign(columnDifference);
    for (let step = 1; step < distance; step += 1) {
      if (source[r1 + rowStep * step][c1 + columnStep * step] !== null) {
        return false;
      }
    }

    return true;
  }

  function countAdjacentMatchesAt(source, cell) {
    let count = 0;
    const directions = [
      [0, -1], [0, 1],
      [-1, -1], [-1, 0], [-1, 1],
      [1, -1], [1, 0], [1, 1],
    ];

    directions.forEach(([rowStep, columnStep]) => {
      const row = cell.row + rowStep;
      const column = cell.column + columnStep;
      if (isValidMatch(cell.row, cell.column, row, column, source)) {
        count += 1;
      }
    });

    return count;
  }

  function makeStartingBoard(difficultyKey) {
    const settings = DIFFICULTIES[difficultyKey];
    const rowCount = settings.rows;
    const candidate = Array.from({ length: rowCount }, (_, row) => (
      Array.from({ length: COLUMN_COUNT }, (_, column) => {
        const group = MATCH_GROUPS[(row * 2 + column) % MATCH_GROUPS.length];
        return group[Math.floor(Math.random() * group.length)];
      })
    ));
    const candidateEdges = [];

    for (let row = 0; row < rowCount; row += 1) {
      for (let column = 0; column < COLUMN_COUNT; column += 1) {
        [[0, 1], [1, -1], [1, 0], [1, 1]].forEach(([rowStep, columnStep]) => {
          const nextRow = row + rowStep;
          const nextColumn = column + columnStep;
          if (nextRow < rowCount && nextColumn >= 0 && nextColumn < COLUMN_COUNT) {
            candidateEdges.push({
              first: { row, column },
              second: { row: nextRow, column: nextColumn },
              diagonal: rowStep !== 0 && columnStep !== 0,
            });
          }
        });
      }
    }

    for (let index = candidateEdges.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [candidateEdges[index], candidateEdges[swapIndex]] = [candidateEdges[swapIndex], candidateEdges[index]];
    }

    if (difficultyKey === "hard") {
      candidateEdges.sort((first, second) => Number(second.diagonal) - Number(first.diagonal));
    }

    const seededCells = new Set();
    let seededPairs = 0;
    let seededDiagonalPair = false;

    for (const edge of candidateEdges) {
      const { first, second, diagonal } = edge;
      if (
        seededPairs >= settings.startingPairs
        || seededCells.has(`${first.row}:${first.column}`)
        || seededCells.has(`${second.row}:${second.column}`)
        || (difficultyKey === "hard" && !seededDiagonalPair && !diagonal)
      ) {
        continue;
      }

      const previousValue = candidate[second.row][second.column];
      const previousPairCount = countAdjacentMatchesAt(candidate, second);
      candidate[second.row][second.column] = candidate[first.row][first.column];

      if (countAdjacentMatchesAt(candidate, second) === previousPairCount + 1) {
        seededPairs += 1;
        if (diagonal) {
          seededDiagonalPair = true;
        }
        seededCells.add(`${first.row}:${first.column}`);
        seededCells.add(`${second.row}:${second.column}`);
      } else {
        candidate[second.row][second.column] = previousValue;
      }
    }

    return candidate;
  }

  function cellKey(cell) {
    return `${cell.row}:${cell.column}`;
  }

  function pairIsHinted(cell) {
    return hintedPair.some((cellInPair) => cellKey(cellInPair) === cellKey(cell));
  }

  function clearFeedbackTimers() {
    const feedbackCells = [
      ...hintedPair,
      ...[...invalidCells].map((key) => {
        const [row, column] = key.split(":").map(Number);
        return { row, column };
      }),
    ];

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
    feedbackCells.forEach(updateCellState);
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

  function updateSoundButton() {
    soundButton.textContent = audioUnavailable
      ? "🔇 Sound Unavailable"
      : soundEnabled
        ? "🔊 Sound On"
        : "🔇 Muted";
    soundButton.disabled = audioUnavailable;
    soundButton.setAttribute("aria-pressed", String(soundEnabled && !audioUnavailable));
  }

  function ensureAudioContext() {
    if (!soundEnabled || audioUnavailable) {
      return null;
    }

    if (!AudioContextConstructor) {
      audioUnavailable = true;
      console.error("The Web Audio API is not supported in this browser.");
      updateSoundButton();
      return null;
    }

    if (!audioContext) {
      try {
        audioContext = new AudioContextConstructor();
      } catch (error) {
        audioUnavailable = true;
        console.error("Could not initialize the Number Match audio context.", error);
        updateSoundButton();
        return null;
      }
    }

    if (audioContext.state === "suspended") {
      audioContext.resume().catch((error) => {
        audioUnavailable = true;
        console.error("Could not resume the Number Match audio context.", error);
        updateSoundButton();
      });
    }

    return audioContext;
  }

  function scheduleBellTone(context, frequency, startAt, duration, volume, waveform = "sine") {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const fadeInAt = startAt + 0.025;
    const fadeOutAt = startAt + duration;

    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    envelope.gain.setValueAtTime(0.0001, startAt);
    envelope.gain.exponentialRampToValueAtTime(volume, fadeInAt);
    envelope.gain.exponentialRampToValueAtTime(0.0001, fadeOutAt);
    oscillator.connect(envelope);
    envelope.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(fadeOutAt + 0.03);
  }

  function playMatchChime() {
    const context = ensureAudioContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    scheduleBellTone(context, 880, now, 0.48, 0.09);
    scheduleBellTone(context, 1320, now + 0.025, 0.4, 0.025);
  }

  function playChestArpeggio(isGrandChest) {
    const context = ensureAudioContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      scheduleBellTone(context, frequency, now + index * 0.105, 0.58, 0.065);
    });

    if (isGrandChest) {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        scheduleBellTone(context, frequency, now + 0.39, 0.9, index === 3 ? 0.055 : 0.04);
      });
    }
  }

  function findFirstValidPair(source = rows) {
    for (let r1 = 0; r1 < source.length; r1 += 1) {
      for (let c1 = 0; c1 < COLUMN_COUNT; c1 += 1) {
        if (source[r1][c1] === null) {
          continue;
        }

        for (let r2 = r1; r2 < source.length; r2 += 1) {
          const firstColumn = r2 === r1 ? c1 + 1 : 0;
          for (let c2 = firstColumn; c2 < COLUMN_COUNT; c2 += 1) {
            if (isValidMatch(r1, c1, r2, c2, source)) {
              return {
                first: { row: r1, column: c1 },
                second: { row: r2, column: c2 },
                distance: Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)),
              };
            }
          }
        }
      }
    }

    return null;
  }

  function findHint() {
    return findFirstValidPair();
  }

  function hasAnyValidMoves() {
    return findFirstValidPair() !== null;
  }

  function renderBoard() {
    board.replaceChildren();
    cellSlots.clear();

    rows.forEach((row, rowIndex) => {
      const rowElement = document.createElement("div");
      rowElement.className = "number-match-row";
      rowElement.setAttribute("role", "row");
      rowElement.setAttribute("aria-label", `Row ${rowIndex + 1}`);
      rowElement.dataset.row = String(rowIndex);

      row.forEach((value, columnIndex) => {
        const cell = { row: rowIndex, column: columnIndex };
        const cellElement = document.createElement("div");
        cellElement.className = "number-match-cell-slot";
        cellElement.setAttribute("role", "gridcell");
        cellElement.dataset.row = String(rowIndex);
        cellElement.dataset.column = String(columnIndex);

        if (value === null) {
          cellElement.classList.add("is-cleared");
          cellElement.setAttribute("aria-label", `Row ${rowIndex + 1}, column ${columnIndex + 1}: cleared`);
        } else {
          const button = document.createElement("button");
          button.className = "number-match-cell";
          button.type = "button";
          button.textContent = String(value);
          button.dataset.row = String(rowIndex);
          button.dataset.column = String(columnIndex);
          button.disabled = gameEnded;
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

          cellElement.appendChild(button);
          cellSlots.set(cellKey(cell), cellElement);
        }

        rowElement.appendChild(cellElement);
      });

      board.appendChild(rowElement);
    });

    board.dataset.rows = String(rows.length);
    board.dataset.activeCount = String(activeNumberCount());
    board.dataset.state = gameEnded ? gameOutcome : resolving ? "resolving" : gameStarted ? "running" : "waiting";
    board.classList.toggle("is-resolving", resolving);
    board.setAttribute("aria-busy", String(resolving));
    updateHud();
  }

  function updateCellState(cell) {
    const slot = cellSlots.get(cellKey(cell));
    const button = slot?.querySelector("button");
    const value = rows[cell.row]?.[cell.column];
    if (!button || value === null || value === undefined) {
      return;
    }

    const key = cellKey(cell);
    const isSelected = Boolean(selectedCell && cellKey(selectedCell) === key);
    button.classList.toggle("is-selected", isSelected);
    button.classList.toggle("is-matched", matchedCells.has(key));
    button.classList.toggle("is-hinted", pairIsHinted(cell));
    button.classList.toggle("is-invalid", invalidCells.has(key));
    button.dataset.row = String(cell.row);
    button.dataset.column = String(cell.column);
    button.disabled = gameEnded;
    button.setAttribute(
      "aria-label",
      `Row ${cell.row + 1}, column ${cell.column + 1}: ${value}${isSelected ? ", selected" : ""}`,
    );
    button.setAttribute("aria-pressed", String(isSelected));
  }

  function updateCellStates(cells) {
    cells.forEach(updateCellState);
  }

  function clearCellElement(cell) {
    const slot = cellSlots.get(cellKey(cell));
    if (!slot) {
      console.error(`Could not find Number Match cell ${cellKey(cell)} while clearing it.`);
      return;
    }

    slot.classList.add("is-cleared");
    slot.setAttribute("aria-label", `Row ${cell.row + 1}, column ${cell.column + 1}: cleared`);
    slot.replaceChildren();
    cellSlots.delete(cellKey(cell));
  }

  function collapseClearedRows() {
    const renderedRows = [...board.children];
    const remainingRows = [];
    let collapsedRows = 0;

    rows.forEach((row, rowIndex) => {
      if (row.every((value) => value === null)) {
        renderedRows[rowIndex].remove();
        collapsedRows += 1;
      } else {
        remainingRows.push(row);
      }
    });

    if (collapsedRows === 0) {
      board.dataset.activeCount = String(activeNumberCount());
      return 0;
    }

    rows = remainingRows;
    cellSlots.clear();
    rows.forEach((row, rowIndex) => {
      const rowElement = board.children[rowIndex];
      rowElement.dataset.row = String(rowIndex);
      rowElement.setAttribute("aria-label", `Row ${rowIndex + 1}`);

      row.forEach((value, columnIndex) => {
        const cell = { row: rowIndex, column: columnIndex };
        const slot = rowElement.children[columnIndex];
        slot.dataset.row = String(rowIndex);
        slot.dataset.column = String(columnIndex);

        if (value === null) {
          slot.classList.add("is-cleared");
          slot.setAttribute("aria-label", `Row ${rowIndex + 1}, column ${columnIndex + 1}: cleared`);
          slot.replaceChildren();
          return;
        }

        slot.classList.remove("is-cleared");
        cellSlots.set(cellKey(cell), slot);
        updateCellState(cell);
      });
    });

    board.dataset.rows = String(rows.length);
    board.dataset.activeCount = String(activeNumberCount());
    return collapsedRows;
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
    const isGrandChest = chest.score === TARGET_SCORE;
    pauseTimer();
    chestDialogLabel.textContent = isGrandChest
      ? "Grand Chest · 500-Point Milestone"
      : chest.label;
    chestDialogTitle.textContent = chest.title;
    const highlightedPhrase = "648.5 out of 700";
    const highlightIndex = chest.copy.indexOf(highlightedPhrase);
    if (highlightIndex >= 0) {
      const emphasis = document.createElement("strong");
      emphasis.textContent = highlightedPhrase;
      chestDialogCopy.replaceChildren(
        document.createTextNode(chest.copy.slice(0, highlightIndex)),
        emphasis,
        document.createTextNode(chest.copy.slice(highlightIndex + highlightedPhrase.length)),
      );
    } else {
      chestDialogCopy.textContent = chest.copy;
    }
    chestDialogFinish.hidden = !isGrandChest;
    chestDialogClose.textContent = "Continue Playing";
    chestDialog.returnValue = "";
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

      playChestArpeggio(chest.score === TARGET_SCORE);
      chestQueue.push(chest);
    });

    openNextChest();
  }

  function finishGame() {
    if (gameEnded) {
      return;
    }

    gameEnded = true;
    gameOutcome = "game-over";
    resolving = false;

    if (matchTimeout !== null) {
      window.clearTimeout(matchTimeout);
      matchTimeout = null;
    }

    clearFeedbackTimers();
    persistBestScore();
    stopTimer();
    summaryTitle.textContent = "No more possible matches — Game Over!";
    summaryCopy.textContent = "There are no valid pairs left, and no Add 3 Rows uses remain.";
    finalScoreOutput.textContent = String(score);
    finalBestOutput.textContent = String(bestScore);
    finalTimeOutput.textContent = timeOutput.textContent;
    summary.hidden = false;
    setStatus("No more possible matches — Game Over!");
    board.dataset.state = gameOutcome;
    board.classList.remove("is-resolving");
    board.setAttribute("aria-busy", "false");
    board.querySelectorAll(".number-match-cell").forEach((button) => {
      button.disabled = true;
    });
    updateHud();
  }

  function awardPoints(points) {
    const previousScore = score;
    score += points;
    persistBestScore();
    updateHud();
    unlockReachedChests(previousScore, score);
  }

  function evaluateMoves() {
    if (!gameStarted || gameEnded || chestDialog.open) {
      return;
    }

    const remaining = activeNumberCount();
    if (remaining === 0) {
      if (addsRemaining === 0) {
        finishGame();
      } else {
        setStatus("The board is clear, but 500 points are still needed. Use + Add 3 Rows to continue.");
      }
      return;
    }

    if (!hasAnyValidMoves()) {
      if (addsRemaining === 0) {
        finishGame();
      } else {
        setStatus("No valid pairs remain. Use + Add 3 Rows to continue.");
      }
    }
  }

  function resolveMatch(pair) {
    clearFeedbackTimers();
    playMatchChime();
    selectedCell = null;
    resolving = true;
    matchedCells = new Set([cellKey(pair.first), cellKey(pair.second)]);
    board.dataset.state = "resolving";
    board.classList.add("is-resolving");
    board.setAttribute("aria-busy", "true");
    updateCellStates([pair.first, pair.second]);
    updateHud();
    const difficulty = DIFFICULTIES[selectedDifficulty];
    const isDiagonalMatch = pair.first.row !== pair.second.row
      && pair.first.column !== pair.second.column;
    const isAdjacentMatch = pair.distance === 1 && !isDiagonalMatch;
    const matchPoints = isAdjacentMatch ? difficulty.adjacentScore : difficulty.longScore;
    setStatus(`Pair matched: +${matchPoints} points. The numbers will clear in a moment.`);

    matchTimeout = window.setTimeout(() => {
      rows[pair.first.row][pair.first.column] = null;
      rows[pair.second.row][pair.second.column] = null;
      clearCellElement(pair.first);
      clearCellElement(pair.second);
      const clearedRows = rows.filter((row) => row.every((value) => value === null)).length;
      const rowBonus = clearedRows * difficulty.rowClearBonus;
      collapseClearedRows();
      matchedCells = new Set();
      resolving = false;
      matchTimeout = null;
      board.classList.remove("is-resolving");
      board.setAttribute("aria-busy", "false");
      board.dataset.state = gameEnded ? gameOutcome : "running";
      board.dataset.rows = String(rows.length);
      board.dataset.activeCount = String(activeNumberCount());
      updateHud();
      awardPoints(matchPoints + rowBonus);

      if (!gameEnded) {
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
      updateCellState(cell);
      setStatus(`Selected ${rows[cell.row][cell.column]}. Choose a second number.`);
      return;
    }

    if (cellKey(selectedCell) === cellKey(cell)) {
      selectedCell = null;
      updateCellState(cell);
      setStatus("Selection cleared. Choose two matching numbers.");
      return;
    }

    const first = selectedCell;
    if (isValidMatch(first.row, first.column, cell.row, cell.column)) {
      resolveMatch({
        first,
        second: cell,
        distance: Math.max(
          Math.abs(first.row - cell.row),
          Math.abs(first.column - cell.column),
        ),
      });
      return;
    }

    clearFeedbackTimers();
    selectedCell = cell;
    invalidCells = new Set([cellKey(first), cellKey(cell)]);
    updateCellStates([first, cell]);
    setStatus("Those numbers do not make a valid connected pair.");
    invalidTimeout = window.setTimeout(() => {
      invalidCells = new Set();
      invalidTimeout = null;
      updateCellStates([first, cell]);
    }, 360);
  }

  function giveHint() {
    if (!gameStarted || gameEnded || resolving || chestDialog.open || hintsRemaining === 0) {
      return;
    }

    const pair = findHint();
    if (!pair) {
      evaluateMoves();
      return;
    }

    const previousSelection = selectedCell;
    clearFeedbackTimers();
    selectedCell = null;
    hintsRemaining -= 1;
    hintedPair = [pair.first, pair.second];
    updateCellStates([previousSelection, ...hintedPair].filter(Boolean));
    updateHud();
    setStatus(`Hint: ${rows[pair.first.row][pair.first.column]} and ${rows[pair.second.row][pair.second.column]} are in a valid straight line.`);

    hintTimeout = window.setTimeout(() => {
      hintedPair = [];
      hintTimeout = null;
      updateCellStates([pair.first, pair.second]);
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

  function setDifficulty(difficultyKey) {
    const settings = DIFFICULTIES[difficultyKey];
    if (!settings) {
      console.error(`Unknown Number Match difficulty: ${difficultyKey}`);
      return;
    }

    selectedDifficulty = difficultyKey;
    difficultyButtons.forEach((button) => {
      const selected = button.dataset.gameDifficulty === difficultyKey;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    difficultyBadge.textContent = settings.label;
    difficultyDescription.textContent = settings.description;
    difficultyScoring.textContent = `Adjacent match: +${settings.adjacentScore} · Longer line-of-sight match: +${settings.longScore} · Full row clear: +${settings.rowClearBonus}`;
  }

  function revealStage(panel) {
    panel.hidden = false;
    panel.classList.remove("is-revealing");
    window.requestAnimationFrame(() => panel.classList.add("is-revealing"));
  }

  function startGame() {
    ensureAudioContext();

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

    rows = makeStartingBoard(selectedDifficulty);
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
    revealStage(livePanel);
    summary.hidden = true;
    renderBoard();
    const difficulty = DIFFICULTIES[selectedDifficulty];
    setStatus(`Find a straight-line pair. Adjacent matches earn ${difficulty.adjacentScore}, longer matches earn ${difficulty.longScore}, and each cleared row adds ${difficulty.rowClearBonus}.`);
    startTimer();
  }

  board.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest(".number-match-cell");
    if (!button || !board.contains(button)) {
      return;
    }

    const row = Number(button.dataset.row);
    const column = Number(button.dataset.column);
    if (!Number.isInteger(row) || !Number.isInteger(column)) {
      console.error("A Number Match cell is missing its board coordinates.");
      return;
    }

    selectCell({ row, column });
  });

  playButton.addEventListener("click", () => {
    teaser.hidden = true;
    revealStage(instructionsPanel);
    startButton.focus();
  });
  difficultyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setDifficulty(button.dataset.gameDifficulty);
    });
  });
  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundButton();
    if (soundEnabled) {
      ensureAudioContext();
    }
  });
  hintButton.addEventListener("click", giveHint);
  addButton.addEventListener("click", addThreeRows);
  tryAgainButton.addEventListener("click", startGame);
  chestDialogClose.addEventListener("click", () => chestDialog.close("continue"));
  chestDialogFinish.addEventListener("click", () => {
    persistBestScore();
    stopTimer();
    chestDialog.close("reset");
  });
  chestDialog.addEventListener("close", () => {
    window.setTimeout(() => {
      if (chestDialog.returnValue === "reset") {
        startGame();
        return;
      }

      if (chestQueue.length > 0) {
        openNextChest();
        return;
      }

      resumeTimer();
      evaluateMoves();
    }, 0);
  });

  setDifficulty(selectedDifficulty);
  updateSoundButton();
  updateHud();
})();
