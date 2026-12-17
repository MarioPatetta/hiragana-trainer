
import { Dictation } from "./dictation.js";
import { DictationSession } from "./session.js";

const MAX_HISTORY = 20;

export class DictationController {
  constructor(ui, getInterval) {
    this.ui = ui;
    this.session = new DictationSession();
    this.history = [];

    this.dictation = new Dictation({
      getCharacter: () => this.session.getCharacter(),

      getInterval,

      onStatus: status => {
        this.ui.renderDictationStatus(status);

        const isPlaying = [
          "Listening...",
          "Next character coming...",
          "Replaying..."
        ].includes(status);

        this.ui.setDictationPlaybackButton(isPlaying);
      },

      onNext: () => {
        this.next();
      },

      onPlayed: character => {
        this.addToHistory(character);
      }
    });
  }

  // Record a character only when it is first played.
  addToHistory(character) {
    if (!character) return;

    this.history.push({
      character: character[0],
      romaji: character[1]
    });

    // Keep only the 20 most recent characters.
    this.history = this.history.slice(-MAX_HISTORY);

    this.ui.renderDictationHistory(this.history);
  }

  next(group) {
    const character = this.session.next(group);

    this.ui.renderDictationAnswer(
      this.session.showCharacter && character
        ? character[0]
        : ""
    );

    this.ui.setShowCharacterButton(
      this.session.showCharacter
    );

    return character;
  }

  start() {
    this.dictation.start();
  }

  pause() {
    this.dictation.pause();
  }

  repeat() {
    this.dictation.repeat();
  }

  stop() {
    this.dictation.stop();
  }

  toggleCharacter() {
    const visible = this.session.toggleCharacterVisibility();
    const character = this.session.getCharacter();

    this.ui.renderDictationAnswer(
      visible && character ? character[0] : ""
    );

    this.ui.setShowCharacterButton(visible);
  }

  togglePlayback() {
    if (this.dictation.running) {
      this.pause();
    } else {
      this.start();
    }
  }

  reset(group) {
    this.stop();
    this.session.reset();

    this.next(group);
  }

  initialize(group) {
    this.history = [];
    this.ui.renderDictationHistory(this.history);

    this.ui.setShowCharacterButton(false);

    this.next(group);
  }

  clearHistory() {
    this.history = [];
    this.ui.renderDictationHistory(this.history);
  }

}
