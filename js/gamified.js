(() => {
  const milestones = [
    {
      title: "2023 · Binagadi Youth Camp",
      description: "My summer at Binagadi Youth House was an early chance to learn alongside other young people and take part in a camp community.",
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

  const initialPuzzle = [
    [1, 0, 0, 4],
    [0, 4, 1, 0],
    [2, 0, 0, 3],
    [0, 3, 2, 0],
  ];
  const solution = [
    [1, 2, 3, 4],
    [3, 4, 1, 2],
    [2, 1, 4, 3],
    [4, 3, 2, 1],
  ];
  const board = document.querySelector("#sudoku-board");
  const status = document.querySelector("#sudoku-status");
  const badge = document.querySelector("#fun-fact-badge");
  const fallbackMessage = document.querySelector("#sudoku-no-script");
  const checkButton = document.querySelector("#check-solution");
  const hintButton = document.querySelector("#sudoku-hint");
  const resetButton = document.querySelector("#sudoku-reset");

  if (!board || !status || !badge || !checkButton || !hintButton || !resetButton) {
    return;
  }

  const values = initialPuzzle.map((row) => [...row]);
  const cells = [];
  let funFactUnlocked = false;

  function updateCell(index) {
    const row = Math.floor(index / 4);
    const column = index % 4;
    const value = values[row][column];
    const cell = cells[index];

    cell.textContent = value === 0 ? "" : String(value);
    cell.setAttribute(
      "aria-label",
      `Row ${row + 1}, column ${column + 1}: ${value || "empty"}${initialPuzzle[row][column] ? ", given" : ", click to cycle numbers 1 to 4"}`,
    );
    cell.classList.remove("is-incorrect", "is-correct");
  }

  function resetBoard() {
    for (let index = 0; index < 16; index += 1) {
      const row = Math.floor(index / 4);
      const column = index % 4;
      values[row][column] = initialPuzzle[row][column];
      updateCell(index);
    }

    status.textContent = "The grid is reset. Complete it or ask for a hint.";
  }

  function unlockFunFact() {
    if (funFactUnlocked) {
      return;
    }

    funFactUnlocked = true;
    badge.hidden = false;
    badge.classList.add("is-unlocked");

    const bounds = board.getBoundingClientRect();
    window.dispatchEvent(new CustomEvent("starlight:celebration", {
      detail: {
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
      },
    }));
  }

  function checkSolution() {
    let solved = true;

    cells.forEach((cell, index) => {
      const row = Math.floor(index / 4);
      const column = index % 4;
      const correct = values[row][column] === solution[row][column];

      if (!correct) {
        solved = false;
      }

      if (!initialPuzzle[row][column]) {
        cell.classList.toggle("is-incorrect", !correct);
        cell.classList.toggle("is-correct", correct);
      }
    });

    if (solved) {
      status.textContent = "That’s it—the whole grid is in place. Your Fun Fact Badge is unlocked.";
      unlockFunFact();
    } else {
      status.textContent = "Not quite yet. Check the rows, columns, and 2×2 boxes, or use a hint.";
    }
  }

  function giveHint() {
    const index = values.flat().findIndex((value, cellIndex) => {
      const row = Math.floor(cellIndex / 4);
      const column = cellIndex % 4;
      return !initialPuzzle[row][column] && value !== solution[row][column];
    });

    if (index >= 0) {
      const row = Math.floor(index / 4);
      const column = index % 4;
      values[row][column] = solution[row][column];
      updateCell(index);
      status.textContent = `Hint: row ${row + 1}, column ${column + 1} is ${solution[row][column]}. Your Fun Fact Badge is unlocked.`;
    } else {
      status.textContent = "You’ve filled the grid correctly. Your Fun Fact Badge is unlocked.";
    }

    unlockFunFact();
  }

  initialPuzzle.flat().forEach((value, index) => {
    const row = Math.floor(index / 4);
    const column = index % 4;
    const cell = document.createElement("button");

    cell.className = "sudoku-cell";
    cell.type = "button";
    cell.disabled = value !== 0;
    cell.setAttribute(
      "aria-label",
      `Row ${row + 1}, column ${column + 1}: ${value || "empty"}${value ? ", given" : ", click to cycle numbers 1 to 4"}`,
    );
    cells.push(cell);
    board.appendChild(cell);
    updateCell(index);

    if (value === 0) {
      cell.addEventListener("click", () => {
        values[row][column] = (values[row][column] % 4) + 1;
        updateCell(index);
        status.textContent = `Row ${row + 1}, column ${column + 1} set to ${values[row][column]}.`;
      });
    }
  });

  fallbackMessage?.remove();
  checkButton.addEventListener("click", checkSolution);
  hintButton.addEventListener("click", giveHint);
  resetButton.addEventListener("click", resetBoard);
})();
