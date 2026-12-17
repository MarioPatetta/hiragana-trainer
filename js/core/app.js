
import { FlashcardsController } from "../features/flashcards/controller.js";
import { DictationController } from "../features/dictation/controller.js";
import {
  scriptOptions,
  learningGroups
} from "../data/kana.js";
import * as ui from "./ui.js";

const $ = id => document.getElementById(id);

// Independent selection state.
const selectedScripts = new Set([
  "hiragana",
  "katakana"
]);

const selectedGroups = new Set(
  learningGroups.map(group => group.id)
);

const flashcards = new FlashcardsController(ui);

const dictation = new DictationController(
  ui,
  () => {
    const sliderValue = Number($("interval").value);
    return 5.5 - sliderValue;
  }
);

// Build the selection object passed to the learning engines.
function getSelection() {
  return {
    scripts: [...selectedScripts],
    groups: [...selectedGroups]
  };
}

function hasSelection() {
  return selectedScripts.size > 0 &&
    getAvailableGroups().some(group =>
      selectedGroups.has(group.id)
    );
}

// WRITING SYSTEM SELECTOR

function renderScripts() {
  const container = $("learningScripts");
  container.innerHTML = "";

  scriptOptions.forEach(script => {
    const isSelected = selectedScripts.has(script.id);

    const button = document.createElement("button");
    button.type = "button";
    button.className = `script-toggle ${script.id}`;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));

    button.innerHTML = `
      <span class="script-symbol">${script.symbol}</span>
      <span>${script.label}</span>
    `;

    button.addEventListener("click", () => {
      if (selectedScripts.has(script.id)) {
        selectedScripts.delete(script.id);
      } else {
        selectedScripts.add(script.id);
      }

      updateSelection();
    });

    container.appendChild(button);
  });
}

// CHARACTER GROUP SELECTOR

function getAvailableGroups() {
  return learningGroups.filter(group =>
    group.scripts.some(script =>
      selectedScripts.has(script)
    )
  );
}

function renderCategories() {
  const container = $("learningCategories");
  container.innerHTML = "";

  getAvailableGroups().forEach(group => {
    const isSelected = selectedGroups.has(group.id);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "micro-toggle";
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
    button.textContent = group.label;

    button.addEventListener("click", () => {
      if (selectedGroups.has(group.id)) {
        selectedGroups.delete(group.id);
      } else {
        selectedGroups.add(group.id);
      }

      updateSelection();
    });

    container.appendChild(button);
  });
}

// UPDATE BOTH SELECTORS AND LEARNING ENGINES

function updateSelection() {
  renderScripts();
  renderCategories();

  const summary = $("selectionSummary");

  if (!selectedScripts.size) {
    summary.textContent = "Select at least one writing system.";
    return;
  }

  const availableSelectedGroups = getAvailableGroups().filter(
    group => selectedGroups.has(group.id)
  );

  if (!availableSelectedGroups.length) {
    summary.textContent =
      "Select at least one available character group.";
    return;
  }

  const scriptCount = selectedScripts.size;
  const groupCount = availableSelectedGroups.length;

  summary.textContent =
    `${scriptCount} writing system(s) · ${groupCount} character group(s) selected`;

  const selection = getSelection();

  flashcards.reset(selection);
  dictation.reset(selection);
}

// SELECT ALL GROUPS

$("selectAllGroups").addEventListener("click", () => {
  const availableGroups = getAvailableGroups();

  const allSelected = availableGroups.every(
    group => selectedGroups.has(group.id)
  );

  availableGroups.forEach(group => {
    if (allSelected) {
      selectedGroups.delete(group.id);
    } else {
      selectedGroups.add(group.id);
    }
  });

  updateSelection();
});

// MODE SWITCHING

function switchMode(mode) {
  dictation.stop();
  ui.setMode(mode);

  if (mode === "dictation") {
    ui.renderDictationStatus("Ready to listen");
  }
}

// FLASHCARDS

$("reveal").addEventListener("click", () => {
  flashcards.reveal();
});

$("next").addEventListener("click", () => {
  if (hasSelection()) {
    flashcards.next(getSelection());
  }
});

$("correctBtn").addEventListener("click", () => {
  if (hasSelection()) {
    flashcards.rate(true, getSelection());
  }
});

$("wrongBtn").addEventListener("click", () => {
  if (hasSelection()) {
    flashcards.rate(false, getSelection());
  }
});

// MODES

$("flashMode").addEventListener("click", () => {
  switchMode("flash");
});

$("dictationMode").addEventListener("click", () => {
  switchMode("dictation");
});

// DICTATION

$("toggleDictation").addEventListener("click", () => {
  if (hasSelection()) {
    dictation.togglePlayback();
  }
});

$("repeatDictation").addEventListener("click", () => {
  dictation.repeat();
});

$("showDictation").addEventListener("click", () => {
  dictation.toggleCharacter();
});

$("resetDictationHistory").addEventListener("click", () => {
  dictation.clearHistory();
});

// SPEED

$("interval").addEventListener("input", () => {
  const sliderValue = Number($("interval").value);
  const interval = 5.5 - sliderValue;

  $("intervalValue").textContent =
    `${interval.toFixed(1)} seconds between characters`;
});

// INITIALIZATION

renderScripts();
renderCategories();

const initialSelection = getSelection();

$("selectionSummary").textContent =
  "2 writing systems · 4 character groups selected";

flashcards.initialize(initialSelection);
dictation.initialize(initialSelection);
