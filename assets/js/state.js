/* =========================================================
   CYBER WORLD — Game state, inventory and save system
   ========================================================= */
(function () {
  const CW = (window.CW = window.CW || {});
  const SAVE_KEY = 'cyberworld-escape-save-v1';

  // Final code (see docs/ANSWER_KEY.md)
  CW.SOLUTION = {
    passkey: '729415',
    coordinate: '3124',
    location: 'ZONE C',
    symbols: ['▲', '◆', '●'],
  };

  CW.ITEMS = {
    patch_cable: { name: 'PATCH CABLE', desc: 'A neon video cable with two connectors.' },
    keycard_blue: { name: 'BLUE KEYCARD', desc: 'Opens firewall layer L2 (COMMS).' },
    fuse: { name: 'FUSE', desc: 'A 40-amp ceramic fuse. Something needs power.' },
    keycard_green: { name: 'GREEN KEYCARD', desc: 'Opens firewall layer L3 (ARCHIVE).' },
    keycard_red: { name: 'RED KEYCARD', desc: 'Opens firewall layer L4 (PATCH BAY).' },
    core_chip: { name: 'CORE ACCESS CHIP', desc: 'Opens the CORE door.' },
  };

  CW.newState = () => ({
    scene: 'title',
    started: false,
    finished: false,
    elapsed: 0,
    hints: 0,
    hintStep: {},
    inventory: [],
    selected: null,
    flags: {},
    clues: {},
    p1: { fixed: {} },
    p2: { q1: false, q2: false, played: false },
    p3: { done: {} },
    p4: { found: {}, fixed: {} },
  });

  CW.version = 0; // bumps whenever the scene must be redrawn
  CW.invalidate = () => { CW.version++; };

  CW.load = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return Object.assign(CW.newState(), JSON.parse(raw));
    } catch (e) { /* storage unavailable: play without saving */ }
    return null;
  };

  CW.save = function () {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(CW.S)); } catch (e) { /* ignore */ }
  };

  CW.wipe = function () {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  };

  CW.S = CW.newState();
  CW.saved = CW.load();

  CW.has = (id) => CW.S.inventory.includes(id);
  CW.give = function (id) {
    if (!CW.has(id)) CW.S.inventory.push(id);
    CW.sfx && CW.sfx.pick();
    CW.renderInventory && CW.renderInventory();
    CW.invalidate();
    CW.save();
  };
  CW.take = function (id) {
    CW.S.inventory = CW.S.inventory.filter((x) => x !== id);
    if (CW.S.selected === id) CW.S.selected = null;
    CW.renderInventory && CW.renderInventory();
    CW.invalidate();
    CW.save();
  };
  CW.flag = (k) => !!CW.S.flags[k];
  CW.setFlag = function (k, v = true) {
    CW.S.flags[k] = v;
    CW.invalidate();
    CW.save();
  };

  /* ---------- Objectives & progressive hints ---------- */
  CW.stage = function () {
    const S = CW.S, f = CW.flag;
    if (!f('p1')) return 'p1';
    if (!f('lab_drawer') && !f('open_comms')) return 'drawer';
    if (!f('open_comms')) return 'door2';
    if (!f('locker')) return 'locker';
    if (!f('fuse_in')) return 'fuse';
    if (!f('p2')) return 'p2';
    if (!f('open_archive')) return 'door3';
    if (!f('cabinet')) return 'cabinet';
    if (!f('p3')) return 'p3';
    if (!f('open_patch')) return 'door4';
    if (!f('cable_in')) return 'cable';
    if (!f('p4')) return 'p4';
    if (!f('open_core')) return 'door5';
    if (!S.finished) return 'final';
    return 'exit';
  };

  CW.OBJECTIVES = {
    p1: 'Enter L1 DECRYPT and repair the corrupted terminal.',
    drawer: 'The terminal is clean. Search the Decryption Lab for what it unlocked.',
    door2: 'Use the BLUE KEYCARD on the L2 COMMS door in the lobby.',
    locker: 'The radio has no power. Find a fuse in the Comms Room.',
    fuse: 'Install the FUSE in the radio console.',
    p2: 'Play the intercepted audio log and answer the questions.',
    door3: 'Use the GREEN KEYCARD on the L3 ARCHIVE door.',
    cabinet: 'Open the locked cabinet in the Archive.',
    p3: 'Read the Technical Manual and answer the WHERE questions.',
    door4: 'Use the RED KEYCARD on the L4 PATCH BAY door.',
    cable: 'The Patch Bay monitor has no signal. Connect it.',
    p4: 'Find and patch the three bugs in the source code.',
    door5: 'Use the CORE ACCESS CHIP on the CORE door.',
    final: 'Enter all four clues in the Admin Terminal at the Core.',
    exit: 'System restored. Walk out through the EXIT door.',
  };

  CW.HINTS = {
    p1: [
      'The door on the far left of the lobby (L1 DECRYPT) is already open.',
      'Click the terminal on the desk to open the corrupted file.',
      'Linking verbs (look, sound, seem, feel) take ADJECTIVES. Action verbs (hum, work, run) take ADVERBS.',
      "'Its' = belongs to it. 'It's' = it is. Plural nouns need 'their'.",
    ],
    drawer: ['A label on the desk drawer said it opens after decryption.', 'Click the desk drawer in the Decryption Lab.'],
    door2: ['Go back to the lobby. The second door from the left needs a blue card.'],
    locker: [
      'There is a locker on the right wall of the Comms Room.',
      'The locker keypad asks for 6 digits. You already decrypted a 6-digit passkey… check your NOTES.',
    ],
    fuse: ['Click the FUSE in your inventory to select it, then click the radio console.'],
    p2: [
      'Click the radio console to open the receiver, then press PLAY.',
      "The purpose of a talk is usually stated at the beginning: 'This message explains…'",
      "Listen for sequence words: First… After that… Then… Finally…",
    ],
    door3: ['Back in the lobby, the L3 ARCHIVE door (second from the right) needs the green card.'],
    cabinet: [
      'The cabinet on the back wall of the Archive has a 4-digit keypad.',
      'The coordinate code from the audio log has exactly 4 digits.',
    ],
    p3: [
      'Click the open cabinet to read the manual.',
      "Watch out for trap words like 'Although most people expect…'. Read the whole sentence.",
    ],
    door4: ['The L4 PATCH BAY door is on the far right of the lobby.'],
    cable: [
      'The monitor needs a video cable. Did you search everything in the lobby?',
      'The maintenance crate in the lobby has a PATCH CABLE. Select it and click the VIDEO IN port.',
    ],
    p4: [
      'Click the monitor to open the source code.',
      'Each sentence has exactly one wrong underlined part: check agreement, word form and prepositions.',
    ],
    door5: ['The big door in the middle of the lobby is the CORE.'],
    final: [
      'Click the Admin Terminal next to the Core. Your NOTES list every clue you found.',
      'Enter the symbols in the same order as the sentences you patched.',
    ],
    exit: ['The EXIT door in the Core room is open now.'],
  };
})();
