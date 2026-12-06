// hud.js — everything around the painted scene: the goal banner, the
// ship-distance pips, the clock, room tabs, the verb buttons, Wirya's
// pockets, the dialogue box and the hint panel. It renders state; the
// decisions stay in main.js and puzzles.js.

import { ITEMS, currentObjective, shipStage, formatClock, elapsedSeconds } from './state.js';
import { ROOMS, ROOM_ORDER } from './rooms.js';

const $ = (id) => document.getElementById(id);

export function makeHud(callbacks) {
  const els = {
    objective: $('objective-text'),
    pips: $('ship-pips'),
    clock: $('clock'),
    tabs: $('room-tabs'),
    verbs: document.querySelectorAll('#verbs .verb'),
    inventory: $('inventory'),
    dialogue: $('dialogue'),
    dialogueName: $('dialogue-name'),
    dialogueText: $('dialogue-text'),
    hintPanel: $('hint-panel'),
    hintText: $('hint-text'),
    hintMore: $('hint-more'),
    cursorLabel: $('cursor-label'),
    soundButton: $('sound-button'),
  };

  let dialogueQueue = [];
  let dialogueDone = null;

  for (const roomId of ROOM_ORDER) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = ROOMS[roomId].tab;
    button.dataset.room = roomId;
    button.addEventListener('click', () => callbacks.onRoom(roomId));
    els.tabs.appendChild(button);
  }
  for (const button of els.verbs) {
    button.addEventListener('click', () => callbacks.onVerb(button.dataset.verb));
  }
  $('hint-button').addEventListener('click', () => callbacks.onHint());
  $('hint-more').addEventListener('click', () => callbacks.onHintMore());
  $('hint-close').addEventListener('click', () => callbacks.onHintClose());
  $('sound-button').addEventListener('click', () => callbacks.onSound());
  $('help-button').addEventListener('click', () => callbacks.onHelp());
  els.dialogue.addEventListener('click', (event) => {
    event.stopPropagation();
    advanceDialogue();
  });

  function showDialogue(lines, onDone) {
    dialogueQueue = [...lines];
    dialogueDone = onDone ?? null;
    stepDialogue();
  }

  function stepDialogue() {
    if (dialogueQueue.length === 0) {
      els.dialogue.classList.add('hidden');
      const done = dialogueDone;
      dialogueDone = null;
      if (done) done();
      return;
    }
    const line = dialogueQueue[0];
    els.dialogue.classList.remove('hidden');
    els.dialogue.classList.toggle('radio', line.who === 'sari');
    els.dialogueName.textContent = line.who === 'sari' ? 'Capt. Sari · radio' : 'Wirya';
    els.dialogueText.textContent = line.text;
  }

  function advanceDialogue() {
    if (dialogueQueue.length === 0) return false;
    dialogueQueue.shift();
    stepDialogue();
    return true;
  }

  function dialogueActive() {
    return dialogueQueue.length > 0;
  }

  function render(state, now) {
    els.objective.textContent = currentObjective(state).text;
    els.clock.textContent = formatClock(elapsedSeconds(state, now));

    const stage = shipStage(state);
    els.pips.innerHTML = '';
    for (let i = 0; i < 5; i += 1) {
      const pip = document.createElement('i');
      if (state.flags.shipSafe) pip.className = 'safe';
      else if (i < stage) pip.className = 'near';
      els.pips.appendChild(pip);
    }

    for (const button of els.tabs.children) {
      button.classList.toggle('here', button.dataset.room === state.room);
    }
    for (const button of els.verbs) {
      button.classList.toggle('active', state.verb === button.dataset.verb);
    }

    els.inventory.innerHTML = '';
    if (state.inventory.length === 0) {
      const empty = document.createElement('span');
      empty.id = 'inventory-empty';
      empty.textContent = 'Your pockets are empty.';
      els.inventory.appendChild(empty);
    }
    for (const item of state.inventory) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'inv-item' + (state.selectedItem === item ? ' selected' : '');
      button.dataset.item = item;
      button.innerHTML = `<span class="inv-icon">${ITEMS[item].icon}</span>${ITEMS[item].name}`;
      button.addEventListener('click', () => callbacks.onItem(item));
      els.inventory.appendChild(button);
    }
  }

  function showHint(text, canMore) {
    els.hintText.textContent = text;
    els.hintMore.style.display = canMore ? '' : 'none';
    els.hintPanel.classList.remove('hidden');
  }

  function hideHint() {
    els.hintPanel.classList.add('hidden');
  }

  function setCursorLabel(text, x, y) {
    if (!text) {
      els.cursorLabel.classList.add('hidden');
      return;
    }
    els.cursorLabel.textContent = text;
    els.cursorLabel.style.left = `${x}px`;
    els.cursorLabel.style.top = `${y}px`;
    els.cursorLabel.classList.remove('hidden');
  }

  function setSoundLabel(muted) {
    els.soundButton.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  return { render, showDialogue, advanceDialogue, dialogueActive, showHint, hideHint, setCursorLabel, setSoundLabel };
}
