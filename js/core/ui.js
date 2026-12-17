import { katakanaSpecialSounds } from "../data/kana.js";

const specialSoundCharacters = new Set(
  katakanaSpecialSounds.map(([character]) => character)
);

const $ = id => document.getElementById(id);

// Identify which script a character belongs to.
function getScript(character) {
  if ([...character].some(char => {
    const code = char.codePointAt(0);
    return code >= 0x30A1 && code <= 0x30F6 ||
           code === 0x30FC;
  })) {
    return "katakana";
  }

  return "hiragana";
}

// Convert between Hiragana and Katakana.
function convertKana(text, targetScript) {
  return [...text].map(character => {
    const code = character.codePointAt(0);

    if (
      targetScript === "katakana" &&
      code >= 0x3041 && code <= 0x3096
    ) {
      return String.fromCodePoint(code + 0x60);
    }

    if (
      targetScript === "hiragana" &&
      code >= 0x30A1 && code <= 0x30F6
    ) {
      return String.fromCodePoint(code - 0x60);
    }

    return character;
  }).join("");
}

export function renderFlashcard(character, answer = "?") {
  const kana = $("kana");
  const answerElement = $("answer");

  const script = getScript(character);

  kana.textContent = character;
  kana.dataset.script = script;

  answerElement.textContent = answer;
  answerElement.dataset.script = script;
}

export function resetFlashcard() {
  $("answer").textContent = "?";
  $("reveal").disabled = false;
  $("rating").classList.add("hidden");
}

export function revealFlashcard(answer) {
  $("answer").textContent = answer;
  $("rating").classList.remove("hidden");
  $("reveal").disabled = true;
}

export function renderStats(stats) {
  $("total").textContent = stats.total;
  $("correct").textContent = stats.correct;
  $("streak").textContent = stats.streak;

  const percentage = stats.total
    ? stats.correct / stats.total * 100
    : 0;

  $("progressBar").style.width = percentage + "%";
}

export function setMode(mode) {
  const isDictation = mode === "dictation";

  $("flashPanel").classList.toggle("hidden", isDictation);
  $("dictationPanel").classList.toggle("hidden", !isDictation);
  $("flashMode").className =
    isDictation ? "secondary" : "primary";

  $("dictationMode").className =
    isDictation ? "primary" : "secondary";
}

// Display both writing systems in dictation.
export function renderDictationAnswer(character) {
  const container = $("dictationAnswer");
  container.replaceChildren();

  if (!character) return;

  if (specialSoundCharacters.has(character)) {
    const item = document.createElement("div");
    item.className = "dictation-notation katakana";

    const label = document.createElement("span");
    label.className = "dictation-notation-label";
    label.textContent = "Extended sound";

    const kana = document.createElement("span");
    kana.className = "dictation-notation-character";
    kana.textContent = character;

    item.append(label, kana);
    container.appendChild(item);
    return;
  }

  const script = getScript(character);

  const hiragana = script === "hiragana"
    ? character
    : convertKana(character, "hiragana");

  const katakana = script === "katakana"
    ? character
    : convertKana(character, "katakana");

  const entries = [
    {
      label: "Hiragana",
      character: hiragana,
      script: "hiragana"
    },
    {
      label: "Katakana",
      character: katakana,
      script: "katakana"
    }
  ];

  entries.forEach(entry => {
    const item = document.createElement("div");
    item.className = `dictation-notation ${entry.script}`;

    const label = document.createElement("span");
    label.className = "dictation-notation-label";
    label.textContent = entry.label;

    const kana = document.createElement("span");
    kana.className = "dictation-notation-character";
    kana.textContent = entry.character;

    item.append(label, kana);
    container.appendChild(item);
  });
}

export function renderDictationStatus(status) {
  $("dictationStatus").textContent = status;
}

export function setShowCharacterButton(visible) {
  $("showDictation").textContent =
    visible ? "Hide character" : "Show character";

  $("showDictation").classList.toggle("primary", visible);
  $("showDictation").classList.toggle("secondary", !visible);
}

export function setDictationPlaybackButton(isPlaying) {
  const button = $("toggleDictation");

  button.textContent = isPlaying
    ? "Ⅱ Pause"
    : "▶ Play";
}

export function renderDictationHistory(history) {
  const container = $("dictationHistoryList");
  const count = $("historyCount");

  container.replaceChildren();
  count.textContent = history.length;

  [...history].reverse().forEach(entry => {
    const character = entry.character;

    const row = document.createElement("div");
    row.className = "history-entry";

    const special = specialSoundCharacters.has(character);

    const hiragana = document.createElement("span");
    hiragana.className = "history-hiragana";
    hiragana.textContent = special
      ? ""
      : convertKana(character, "hiragana");

    const katakana = document.createElement("span");
    katakana.className = "history-katakana";
    katakana.textContent = special
      ? character
      : convertKana(character, "katakana");

    const romaji = document.createElement("span");
    romaji.className = "history-romaji";
    romaji.textContent = entry.romaji;

    row.append(hiragana, katakana, romaji);
    container.appendChild(row);
  });
}

export function resetDictationHistory() {
  renderDictationHistory([]);
}
