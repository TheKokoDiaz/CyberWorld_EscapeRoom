/* =========================================================
   CYBER WORLD — The four TOEFL challenges + keypads + final terminal
   ========================================================= */
(function () {
  const CW = (window.CW = window.CW || {});
  const S = () => CW.S;

  /* ---------- tiny DOM helper ---------- */
  function el(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    kids.flat().forEach((k) => k != null && e.append(k.nodeType ? k : document.createTextNode(k)));
    return e;
  }
  CW.el = el;

  /* ---------- modal window ---------- */
  const modal = () => document.getElementById('modal');
  let onCloseCb = null;
  CW.openModal = function (title, build, opts = {}) {
    const m = modal();
    document.getElementById('modalTitle').textContent = title;
    const body = document.getElementById('modalBody');
    body.innerHTML = '';
    m.querySelector('.window').className = 'window' + (opts.wide ? ' wide' : '') + (opts.small ? ' small' : '');
    onCloseCb = opts.onClose || null;
    build(body);
    m.classList.remove('hidden');
    CW.modalOpen = true;
    CW.sfx.click();
    const first = body.querySelector('input,button');
    if (first && opts.focus !== false) setTimeout(() => first.focus(), 30);
  };
  CW.closeModal = function () {
    modal().classList.add('hidden');
    CW.modalOpen = false;
    CW.voice.stop();
    if (onCloseCb) { const cb = onCloseCb; onCloseCb = null; cb(); }
  };

  function flash(node, ok) {
    node.classList.remove('flash-ok', 'flash-err');
    void node.offsetWidth;
    node.classList.add(ok ? 'flash-ok' : 'flash-err');
  }
  function feedback(box, html, ok) {
    box.innerHTML = html;
    box.className = 'feedback ' + (ok ? 'ok' : 'err');
  }

  /* ---------- clue registry ---------- */
  function addClue(key, value) {
    S().clues[key] = value;
    CW.save();
    CW.toast(`CLUE ADDED TO NOTES: ${value}`);
  }

  /* =====================================================
     CHALLENGE 1 — THE DECRYPTION KEY (Grammar Detective)
     ===================================================== */
  const P1 = [
    'In 2045, Neo-Valley never sleeps. Every night, the hackers return to ',
    { options: ['there', 'their', "they're"], answer: 'their', digit: 7, topic: 'Possessive',
      expl: "<b>their</b> is a possessive: the secret base belongs to the hackers. <i>There</i> = a place; <i>they're</i> = they are." },
    ' secret base under the old subway. The main server recognized ',
    { options: ["it's", 'its', 'their'], answer: 'its', digit: 2, topic: 'Possessive',
      expl: "<b>its</b> is the possessive form of <i>it</i> (the server's owner). <i>It's</i> means <i>it is</i>; <i>their</i> needs a plural noun." },
    ' owner instantly and opened the gates. The security drones lost ',
    { options: ['its', 'their', 'his'], answer: 'their', digit: 9, topic: 'Pronoun reference',
      expl: "Pronoun reference: the antecedent <i>drones</i> is plural, so the pronoun must be plural too: <b>their</b> signal." },
    ' signal near the tower. Deep inside the building, the server hums ',
    { options: ['loud', 'loudly', 'loudness'], answer: 'loudly', digit: 4, topic: 'Adverb',
      expl: "<i>Hums</i> is an action verb, so it is described by an adverb: hums <b>loudly</b>." },
    ' all night, and its cooling fans sound ',
    { options: ['noisily', 'noisy', 'noise'], answer: 'noisy', digit: 1, topic: 'Linking verb + adjective',
      expl: "Here <i>sound</i> is a linking verb (it describes the fans, not an action), so it takes an adjective: sound <b>noisy</b>." },
    '. Even so, the new android at the gate looks ',
    { options: ['calmly', 'calm', 'calmness'], answer: 'calm', digit: 5, topic: 'Linking verb + adjective',
      expl: "<i>Look</i> works as a linking verb (= seems), so it is followed by an adjective: looks <b>calm</b>." },
    '.',
  ];
  const P1_GLITCHES = P1.filter((x) => typeof x === 'object');

  function p1() {
    CW.openModal('TERMINAL L1 // CORRUPTED FILE: neo_valley.txt', (body) => {
      const st = S().p1;
      let active = null;
      body.append(el('p', { class: 'intro' }, 'NULLWORM corrupted this file. Each ', el('span', { class: 'glitch-sample' }, '▒▓█▒'), ' hides a grammar error. Click a glitch, choose the correct word and the patch releases one digit of the passkey.'));
      const text = el('div', { class: 'code-block p1-text' });
      const panel = el('div', { class: 'patch-panel' });
      const fb = el('div', { class: 'feedback' });
      const keyOut = el('div', { class: 'passkey' });
      body.append(text, panel, fb, keyOut);

      function render() {
        text.innerHTML = '';
        let gi = 0;
        P1.forEach((seg) => {
          if (typeof seg === 'string') return text.append(seg);
          const idx = gi++;
          const fixed = st.fixed[idx];
          const chip = el('button', { class: 'chip' + (fixed ? ' fixed' : '') + (active === idx ? ' active' : ''), type: 'button' });
          if (fixed) chip.append(seg.answer, el('sup', {}, String(seg.digit)));
          else chip.append(`▒▓█▒ #${idx + 1}`);
          chip.addEventListener('click', () => { if (!fixed) { active = idx; CW.sfx.glitch(); render(); } });
          text.append(chip);
        });
        panel.innerHTML = '';
        if (active != null && !st.fixed[active]) {
          const g = P1_GLITCHES[active];
          panel.append(el('span', { class: 'label' }, `PATCH GLITCH #${active + 1} →`));
          g.options.forEach((o) => panel.append(el('button', { class: 'btn', type: 'button', onclick: () => choose(active, o) }, o)));
        } else if (Object.keys(st.fixed).length < P1_GLITCHES.length) {
          panel.append(el('span', { class: 'label dim' }, 'Select a glitch to patch it.'));
        }
        const digits = P1_GLITCHES.map((g, i) => (st.fixed[i] ? g.digit : '_'));
        keyOut.innerHTML = `PASSKEY <span>${digits.join(' ')}</span>`;
        if (CW.flag('p1')) keyOut.classList.add('done');
      }

      function choose(idx, opt) {
        const g = P1_GLITCHES[idx];
        if (opt === g.answer) {
          st.fixed[idx] = true;
          active = null;
          CW.sfx.ok();
          feedback(fb, `✔ PATCHED (${g.topic}). ${g.expl}`, true);
          if (Object.keys(st.fixed).length === P1_GLITCHES.length && !CW.flag('p1')) {
            CW.setFlag('p1');
            addClue('passkey', CW.SOLUTION.passkey);
            setTimeout(() => CW.sfx.win(), 300);
            CW.say('DECRYPTION COMPLETE. PASSKEY 729415. You hear a click from the desk drawer…', CW.N.C.green);
          }
          CW.save();
        } else {
          CW.sfx.err();
          flash(text, false);
          feedback(fb, `✖ ACCESS DENIED. "${opt}" does not fit. Hint: this glitch is about <b>${g.topic.toLowerCase()}</b>.`, false);
        }
        render();
      }
      render();
    }, { wide: true });
  }

  /* =====================================================
     CHALLENGE 2 — THE SURVEILLANCE LOG (Listening Mystery)
     ===================================================== */
  const LOG = [
    'Security log. Officer Vega, Sector Seven.',
    'This message explains the night-time lockdown procedure for the server facility.',
    'First, every visitor must scan their ID badge at the main gate.',
    'After that, the guard on duty seals the cooling tunnel.',
    'Then, the biometric doors in the server hall are locked.',
    'Finally, the backup power grid is switched on, so the core stays online even if the city loses electricity.',
    'Remember: never skip a step. End of log.',
  ];
  const STEPS = { 1: 'Seal the cooling tunnel', 2: 'Lock the biometric doors', 3: 'Scan the ID badge at the main gate', 4: 'Switch on the backup power grid' };
  const ORDER = [3, 1, 2, 4];
  const Q1 = {
    q: 'Question 1 (Topic): What is the main purpose of this audio log?',
    options: [
      'To describe a robbery that happened last night',
      'To explain the night-time lockdown procedure',
      'To complain about the broken cooling system',
      'To train new guards to repair the power grid',
    ],
    answer: 1,
    expl: "Main-idea questions: the purpose is stated at the very beginning — <i>“This message explains the night-time lockdown procedure.”</i> The cooling tunnel and power grid are only details.",
  };

  function p2() {
    CW.openModal('COMMS RECEIVER // INTERCEPTED TRANSMISSION', (body) => {
      const st = S().p2;
      body.append(el('p', { class: 'intro' }, "You intercepted an audio log from a security guard. Listen carefully (you can replay it), then answer both questions to extract the coordinate code."));
      const wave = el('canvas', { class: 'wave', width: 600, height: 70 });
      const play = el('button', { class: 'btn big', type: 'button' }, '▶ PLAY AUDIO LOG');
      const trBtn = el('button', { class: 'btn ghost', type: 'button' }, 'SHOW TRANSCRIPT');
      const tr = el('div', { class: 'code-block transcript hidden' }, LOG.join(' '));
      const note = el('div', { class: 'label dim' });
      if (!CW.voice.supported) {
        note.textContent = 'Your browser cannot play synthetic voice. The transcript is shown instead.';
        tr.classList.remove('hidden');
      }
      body.append(el('div', { class: 'row' }, play, trBtn), wave, note, tr);

      // waveform animation
      const wctx = wave.getContext('2d');
      let raf;
      const drawWave = (t) => {
        wctx.clearRect(0, 0, 600, 70);
        wctx.strokeStyle = '#39ff14';
        wctx.shadowColor = '#39ff14';
        wctx.shadowBlur = 10;
        wctx.lineWidth = 2;
        wctx.beginPath();
        for (let x = 0; x <= 600; x += 4) {
          const a = CW.voice.speaking ? 25 * Math.random() * Math.abs(Math.sin(x * 0.02 + t * 0.004)) : 2;
          const y = 35 + Math.sin(x * 0.15 + t * 0.01) * a;
          x ? wctx.lineTo(x, y) : wctx.moveTo(x, y);
        }
        wctx.stroke();
        if (!CW.modalOpen) return;
        raf = requestAnimationFrame(drawWave);
      };
      raf = requestAnimationFrame(drawWave);

      play.addEventListener('click', () => {
        if (CW.voice.speaking) { CW.voice.stop(); play.textContent = '▶ PLAY AUDIO LOG'; return; }
        CW.voice.speak(LOG, () => { play.textContent = '■ STOP'; }, () => {
          play.textContent = '↻ REPLAY AUDIO LOG';
          st.played = true;
          CW.save();
        });
        if (!CW.voice.supported) tr.classList.remove('hidden');
      });
      trBtn.addEventListener('click', () => {
        tr.classList.toggle('hidden');
        trBtn.textContent = tr.classList.contains('hidden') ? 'SHOW TRANSCRIPT' : 'HIDE TRANSCRIPT';
      });

      // Question 1
      const q1 = el('div', { class: 'question' }, el('h4', {}, Q1.q));
      const fb1 = el('div', { class: 'feedback' });
      Q1.options.forEach((o, i) => {
        const b = el('button', { class: 'option', type: 'button' }, `${'ABCD'[i]}) ${o}`);
        if (st.q1 && i === Q1.answer) b.classList.add('correct');
        b.addEventListener('click', () => {
          if (st.q1) return;
          if (i === Q1.answer) {
            st.q1 = true;
            b.classList.add('correct');
            CW.sfx.ok();
            feedback(fb1, '✔ CORRECT. ' + Q1.expl, true);
            check();
          } else {
            CW.sfx.err();
            flash(b, false);
            feedback(fb1, '✖ Not the main purpose. Think about what the speaker says at the very beginning.', false);
          }
        });
        q1.append(b);
      });
      q1.append(fb1);
      if (st.q1) feedback(fb1, '✔ CORRECT. ' + Q1.expl, true);

      // Question 2
      const q2 = el('div', { class: 'question' }, el('h4', {}, 'Question 2 (Order): In what order are the safety steps mentioned? Click the steps in order.'));
      const seq = [];
      const out = el('div', { class: 'sequence' });
      const fb2 = el('div', { class: 'feedback' });
      const cards = el('div', { class: 'cards' });
      Object.entries(STEPS).forEach(([n, txt]) => {
        const c = el('button', { class: 'card', type: 'button' }, el('b', {}, n), ' ', txt);
        c.addEventListener('click', () => {
          if (st.q2 || seq.includes(+n)) return;
          seq.push(+n);
          c.classList.add('used');
          CW.sfx.click();
          renderSeq();
          if (seq.length === 4) {
            if (seq.join('') === ORDER.join('')) {
              st.q2 = true;
              CW.sfx.ok();
              feedback(fb2, "✔ CORRECT. Order words: <i>First</i> → <i>After that</i> → <i>Then</i> → <i>Finally</i>. Coordinate code: <b>3-1-2-4</b>.", true);
              check();
            } else {
              CW.sfx.err();
              feedback(fb2, '✖ Wrong order. Listen for the sequence words: First… After that… Then… Finally…', false);
              setTimeout(reset, 900);
            }
          }
        });
        cards.append(c);
      });
      const resetBtn = el('button', { class: 'btn ghost', type: 'button', onclick: () => reset() }, 'CLEAR');
      function reset() {
        if (st.q2) return;
        seq.length = 0;
        cards.querySelectorAll('.card').forEach((c) => c.classList.remove('used'));
        renderSeq();
      }
      function renderSeq() {
        const s = st.q2 ? ORDER : seq;
        out.textContent = 'COORDINATE  ' + [0, 1, 2, 3].map((i) => s[i] || '_').join(' - ');
        out.classList.toggle('done', st.q2);
      }
      q2.append(cards, el('div', { class: 'row' }, out, resetBtn), fb2);
      if (st.q2) {
        cards.querySelectorAll('.card').forEach((c) => c.classList.add('used'));
        feedback(fb2, '✔ CORRECT. Coordinate code: <b>3-1-2-4</b>.', true);
      }
      renderSeq();
      body.append(q1, q2);

      function check() {
        CW.save();
        if (st.q1 && st.q2 && !CW.flag('p2')) {
          CW.setFlag('p2');
          addClue('coordinate', '3-1-2-4');
          CW.give('keycard_green');
          setTimeout(() => CW.sfx.win(), 300);
          CW.say('TRANSMISSION DECODED. Coordinate 3-1-2-4. The CARD OUT slot ejects a GREEN KEYCARD.', CW.N.C.green);
        }
      }
    }, { wide: true, onClose: () => CW.voice.stop() });
  }

  /* =====================================================
     CHALLENGE 3 — DATA MINING (Where questions)
     ===================================================== */
  const MANUAL = [
    'FACILITY MANUAL — SECTION 4: LAYOUT.',
    'The data center is divided into three zones.',
    'Zone A, located directly behind the reception desk, contains the visitor terminals.',
    'The primary servers are housed in Zone B, which occupies the entire second floor.',
    'The cooling units are located in the basement, next to the water tanks.',
    'Although most people expect it to be near the servers, the backup generator is actually installed on the roof, beneath the solar panels.',
    'Technicians who need the manual override switch can find it in Zone C, behind the red coolant panel at the end of the east corridor.',
    'Zone C is restricted: only staff with a level-5 badge may enter.',
  ];
  const P3Q = [
    { q: 'Where is the backup generator located?', options: ['In the basement, next to the water tanks', 'On the roof, beneath the solar panels', 'In Zone B, on the second floor', 'Behind the reception desk'], answer: 1, line: 5,
      expl: "Careful with the trap! <i>“Although most people expect it to be near the servers…”</i> — the sentence then says it is <b>actually installed on the roof</b>." },
    { q: 'Where are the primary servers housed?', options: ['In the basement', 'In Zone A, behind reception', 'In Zone B, on the second floor', 'In Zone C, at the end of the east corridor'], answer: 2, line: 3,
      expl: 'Sentence 4: <i>“The primary servers are housed in <b>Zone B</b>, which occupies the entire second floor.”</i>' },
    { q: 'Where can the technicians find the manual override switch?', options: ['In Zone A, next to the visitor terminals', 'In the basement, inside the cooling units', 'On the second floor, beside the primary servers', 'In Zone C, behind the red coolant panel'], answer: 3, line: 6,
      expl: "Sentence 7: <i>“…can find it in <b>Zone C</b>, behind the red coolant panel.”</i> That location is your clue." },
  ];

  function p3() {
    CW.openModal('ARCHIVE // TECHNICAL MANUAL', (body) => {
      const st = S().p3;
      body.append(el('p', { class: 'intro' }, 'Scan the manual and locate the answers. Each correct answer highlights the sentence where the information is hidden.'));
      const grid = el('div', { class: 'split' });
      const doc = el('div', { class: 'code-block manual' });
      const spans = MANUAL.map((s, i) => el('span', { class: 'sent' + (i === 0 ? ' head' : '') }, s + ' '));
      spans.forEach((s) => doc.append(s));
      const qs = el('div', { class: 'questions' });
      grid.append(doc, qs);
      body.append(grid);
      const result = el('div', { class: 'passkey' });

      P3Q.forEach((Q, qi) => {
        const box = el('div', { class: 'question' }, el('h4', {}, `${qi + 1}. ${Q.q}`));
        const fb = el('div', { class: 'feedback' });
        Q.options.forEach((o, i) => {
          const b = el('button', { class: 'option', type: 'button' }, `${'ABCD'[i]}) ${o}`);
          if (st.done[qi] && i === Q.answer) b.classList.add('correct');
          b.addEventListener('click', () => {
            if (st.done[qi]) return;
            if (i === Q.answer) {
              st.done[qi] = true;
              b.classList.add('correct');
              spans[Q.line].classList.add('hl');
              CW.sfx.ok();
              feedback(fb, '✔ ' + Q.expl, true);
              check();
            } else {
              CW.sfx.err();
              flash(b, false);
              feedback(fb, '✖ Not there. Find the sentence with the key words of the question.', false);
            }
          });
          box.append(b);
        });
        box.append(fb);
        if (st.done[qi]) { spans[Q.line].classList.add('hl'); feedback(fb, '✔ ' + Q.expl, true); }
        qs.append(box);
      });
      qs.append(result);
      function showResult() {
        if (CW.flag('p3')) { result.innerHTML = 'LOCATION CLUE <span>ZONE C</span>'; result.classList.add('done'); }
      }
      function check() {
        CW.save();
        if (P3Q.every((_, i) => st.done[i]) && !CW.flag('p3')) {
          CW.setFlag('p3');
          addClue('location', 'ZONE C');
          CW.give('keycard_red');
          setTimeout(() => CW.sfx.win(), 300);
          CW.say("DATA MINED. Location clue: ZONE C. A RED KEYCARD was tucked between the manual's pages!", CW.N.C.green);
          showResult();
        }
      }
      showResult();
    }, { wide: true });
  }

  /* =====================================================
     CHALLENGE 4 — PATCHING THE CODE (Edit written expression)
     ===================================================== */
  const P4 = [
    { parts: ['The systems ', { u: 'has', bad: true }, ' been running ', { u: 'for' }, ' three days ', { u: 'straight' }, ' ', { u: 'without' }, ' a single break.'],
      fix: ['have', 'is', 'having'], answer: 'have', symbol: '▲', topic: 'Subject–verb agreement',
      expl: "The subject <i>systems</i> is plural, so the auxiliary must be plural: <b>have</b> been running." },
    { parts: ['The virus spread ', { u: 'rapid', bad: true }, ' ', { u: 'through' }, ' the network ', { u: 'because' }, ' nobody ', { u: 'had updated' }, ' the firewall.'],
      fix: ['rapidly', 'rapidity', 'more rapid'], answer: 'rapidly', symbol: '◆', topic: 'Word form',
      expl: "<i>Spread</i> is a verb, so it must be modified by an adverb: spread <b>rapidly</b> (not the adjective <i>rapid</i>)." },
    { parts: ['The analysts ', { u: 'are' }, ' very ', { u: 'interested' }, ' ', { u: 'on', bad: true }, ' ', { u: 'finding' }, ' the source of the attack.'],
      fix: ['in', 'at', 'about'], answer: 'in', symbol: '●', topic: 'Preposition',
      expl: "The adjective <i>interested</i> is always followed by the preposition <b>in</b>: interested in + noun / -ing." },
  ];

  function p4() {
    CW.openModal('PATCH BAY // SOURCE CODE: firewall_L4.src', (body) => {
      const st = S().p4;
      body.append(el('p', { class: 'intro' }, 'The final firewall is failing. Each line of code has ONE incorrect underlined part (A, B, C or D). Click the bug, then choose the patch. Each fixed line reveals a symbol.'));
      const wrap = el('div');
      body.append(wrap);
      const symOut = el('div', { class: 'passkey' });
      body.append(symOut);

      function render() {
        wrap.innerHTML = '';
        P4.forEach((L, li) => {
          const line = el('div', { class: 'code-line' + (st.fixed[li] ? ' fixed' : '') });
          line.append(el('span', { class: 'ln' }, String(li + 1).padStart(2, '0')));
          const txt = el('span', { class: 'txt' });
          let letter = 0;
          L.parts.forEach((p) => {
            if (typeof p === 'string') return txt.append(p);
            const tag = 'ABCD'[letter++];
            const shown = p.bad && st.fixed[li] ? L.answer : p.u;
            const u = el('button', { class: 'u' + (p.bad && st.found[li] ? ' bug' : '') + (p.bad && st.fixed[li] ? ' ok' : ''), type: 'button' }, shown, el('sub', {}, tag));
            u.addEventListener('click', () => pick(li, p, u));
            txt.append(u);
          });
          line.append(txt, el('span', { class: 'sym' }, st.fixed[li] ? L.symbol : '?'));
          const fb = el('div', { class: 'feedback' });
          fb.id = 'p4fb' + li;
          const box = el('div', { class: 'p4-item' }, line);
          if (st.found[li] && !st.fixed[li]) {
            const row = el('div', { class: 'patch-panel' }, el('span', { class: 'label' }, 'REPLACE WITH →'));
            L.fix.forEach((f) => row.append(el('button', { class: 'btn', type: 'button', onclick: () => fix(li, f) }, f)));
            box.append(row);
          }
          if (st.fixed[li]) feedback(fb, `✔ ${L.topic}: ${L.expl}`, true);
          box.append(fb);
          wrap.append(box);
        });
        symOut.innerHTML = 'SYMBOLS <span>' + P4.map((L, i) => (st.fixed[i] ? L.symbol : '_')).join('  ') + '</span>';
        symOut.classList.toggle('done', CW.flag('p4'));
      }
      function pick(li, p, node) {
        if (st.fixed[li]) return;
        if (p.bad) {
          st.found[li] = true;
          CW.sfx.glitch();
          render();
        } else {
          CW.sfx.err();
          flash(node, false);
          const fb = document.getElementById('p4fb' + li);
          feedback(fb, `✖ "${p.u}" is correct here. Hint: look for a <b>${P4[li].topic.toLowerCase()}</b> error.`, false);
        }
      }
      function fix(li, f) {
        const L = P4[li];
        if (f === L.answer) {
          st.fixed[li] = true;
          CW.sfx.ok();
          if (P4.every((_, i) => st.fixed[i]) && !CW.flag('p4')) {
            CW.setFlag('p4');
            addClue('symbols', '▲ ◆ ●');
            CW.give('core_chip');
            setTimeout(() => CW.sfx.win(), 300);
            CW.say('ALL BUGS PATCHED. Symbols ▲ ◆ ●. The console ejects a CORE ACCESS CHIP.', CW.N.C.green);
          }
          CW.save();
          render();
        } else {
          CW.sfx.err();
          feedback(document.getElementById('p4fb' + li), `✖ "${f}" doesn't compile. Try again.`, false);
        }
      }
      render();
    }, { wide: true });
  }

  /* =====================================================
     KEYPAD (locker & cabinet)
     ===================================================== */
  function keypad(title, len, check) {
    CW.openModal(title, (body) => {
      let code = '';
      const disp = el('div', { class: 'kp-display' });
      const pad = el('div', { class: 'keypad' });
      const show = () => { disp.textContent = (code + '_'.repeat(len)).slice(0, len).split('').join(' '); };
      const press = (k) => {
        CW.sfx.type();
        if (k === 'C') code = '';
        else if (k === 'OK') return submit();
        else if (code.length < len) code += k;
        show();
        if (code.length === len) setTimeout(submit, 250);
      };
      let busy = false;
      const submit = () => {
        if (busy) return;
        if (code.length < len) { CW.sfx.err(); flash(disp, false); return; }
        busy = true;
        if (check(code)) {
          CW.sfx.ok();
          flash(disp, true);
          disp.textContent = 'ACCESS GRANTED';
          setTimeout(CW.closeModal, 650);
        } else {
          CW.sfx.err();
          flash(disp, false);
          disp.textContent = 'ACCESS DENIED';
          code = '';
          setTimeout(() => { busy = false; show(); }, 800);
        }
      };
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].forEach((k) => pad.append(el('button', { class: 'key' + (k === 'OK' ? ' ok' : k === 'C' ? ' clr' : ''), type: 'button', onclick: () => press(k) }, k)));
      const hidden = el('input', { class: 'kp-input', inputmode: 'numeric', 'aria-label': 'Code' });
      hidden.addEventListener('keydown', (e) => {
        if (/^[0-9]$/.test(e.key)) press(e.key);
        else if (e.key === 'Backspace') { code = code.slice(0, -1); show(); }
        else if (e.key === 'Enter') submit();
        e.preventDefault();
      });
      body.append(disp, pad, hidden, el('p', { class: 'label dim center' }, 'Tip: you can also type with your keyboard.'));
      show();
      setTimeout(() => hidden.focus(), 50);
    }, { small: true, focus: false });
  }

  /* =====================================================
     FINAL — ADMIN TERMINAL
     ===================================================== */
  const SYMS = ['■', '▲', '★', '◆', '✚', '●'];
  function finalTerminal() {
    CW.openModal('CORE // ADMIN TERMINAL', (body) => {
      const sol = CW.SOLUTION;
      body.append(el('p', { class: 'intro' }, 'Enter the four clues to purge NULLWORM and restore the system. Check your NOTES if you need them.'));
      const f1 = el('input', { class: 'field', maxlength: 6, inputmode: 'numeric', placeholder: '______', 'aria-label': 'Passkey' });
      const f2 = el('input', { class: 'field', maxlength: 7, placeholder: '_-_-_-_', 'aria-label': 'Coordinate' });
      const f3 = el('input', { class: 'field', maxlength: 12, placeholder: 'LOCATION', 'aria-label': 'Location' });
      const symSel = [];
      const symShow = el('div', { class: 'field sym-field' });
      const symPad = el('div', { class: 'sym-pad' });
      SYMS.forEach((s) => symPad.append(el('button', { class: 'key', type: 'button', onclick: () => { if (symSel.length < 3) { symSel.push(s); CW.sfx.type(); drawSym(); } } }, s)));
      symPad.append(el('button', { class: 'key clr', type: 'button', onclick: () => { symSel.length = 0; drawSym(); } }, 'C'));
      const drawSym = () => { symShow.textContent = [0, 1, 2].map((i) => symSel[i] || '_').join('  '); };
      drawSym();
      const rows = [
        ['1 // PASSKEY (Decryption)', f1],
        ['2 // COORDINATE (Surveillance log)', f2],
        ['3 // LOCATION (Data mining)', f3],
        ['4 // SYMBOLS (Patched code)', el('div', {}, symShow, symPad)],
      ].map(([l, f]) => el('label', { class: 'final-row' }, el('span', {}, l), f));
      const fb = el('div', { class: 'feedback' });
      const go = el('button', { class: 'btn big', type: 'button' }, 'EXECUTE OVERRIDE');
      body.append(...rows, go, fb);

      go.addEventListener('click', () => {
        const pass = f1.value.replace(/\D/g, '');
        const coord = f2.value.replace(/\D/g, '');
        const loc = f3.value.toUpperCase().replace(/[^A-Z]/g, '');
        const ok = [pass === sol.passkey, coord === sol.coordinate, loc === 'ZONEC' || loc === 'C', symSel.join('') === sol.symbols.join('')];
        rows.forEach((r, i) => r.classList.toggle('wrong', !ok[i]));
        if (ok.every(Boolean)) {
          CW.S.finished = true;
          CW.setFlag('final');
          CW.save();
          CW.sfx.win();
          document.body.classList.add('restored');
          setTimeout(() => document.body.classList.remove('restored'), 2500);
          body.innerHTML = '';
          body.append(el('div', { class: 'granted' }, el('h2', {}, 'SYSTEM RESTORED.'), el('h3', {}, 'ACCESS GRANTED.'), el('p', {}, 'NULLWORM has been purged from the server. The EXIT door is open.')));
          CW.say('SYSTEM RESTORED. ACCESS GRANTED. The EXIT door is open!', CW.N.C.green);
          CW.invalidate();
        } else {
          CW.sfx.err();
          const n = ok.filter(Boolean).length;
          feedback(fb, `✖ ACCESS DENIED. ${n}/4 clues accepted. The wrong fields are marked in red.`, false);
        }
      });
    }, { wide: true });
  }

  /* =====================================================
     NOTES, HELP, CONFIRM
     ===================================================== */
  function notes() {
    CW.openModal('ANALYST NOTES', (body) => {
      const c = S().clues;
      body.append(el('h4', {}, 'CURRENT OBJECTIVE'), el('p', { class: 'objective' }, CW.OBJECTIVES[CW.stage()]));
      body.append(el('h4', {}, 'CLUES FOR THE ADMIN TERMINAL'));
      const list = el('ul', { class: 'clues' });
      [['passkey', '1. Passkey'], ['coordinate', '2. Coordinate'], ['location', '3. Location'], ['symbols', '4. Symbols']].forEach(([k, l]) => {
        list.append(el('li', { class: c[k] ? 'got' : '' }, el('span', {}, l), el('b', {}, c[k] || '??????')));
      });
      body.append(list);
      body.append(el('h4', {}, 'INVENTORY'));
      const inv = S().inventory;
      body.append(el('p', {}, inv.length ? inv.map((i) => CW.ITEMS[i].name).join(' · ') : 'Empty.'));
    }, { small: true });
  }

  function help() {
    CW.openModal('HOW TO PLAY', (body) => {
      body.innerHTML = `
        <p class="intro">You are a Cyber-Security Analyst trapped inside Neo-Valley University's server facility. Break through the four firewall layers, collect four clues and enter them in the Admin Terminal at the Core.</p>
        <ul class="help">
          <li><b>Click</b> objects to inspect them or interact.</li>
          <li><b>Items:</b> click an item in the inventory to select it, then click where you want to use it.</li>
          <li><b>NOTES</b> (N): your objective and every clue you have found.</li>
          <li><b>HINT</b>: progressive hints for your current objective (they count in your final rank).</li>
          <li><b>H</b> or <b>👁</b>: reveal every clickable hotspot.</li>
          <li>Your progress is saved automatically in this browser.</li>
        </ul>`;
    }, { small: true });
  }

  function confirmBox(title, text, yes) {
    CW.openModal(title, (body) => {
      body.append(el('p', {}, text), el('div', { class: 'row' },
        el('button', { class: 'btn', type: 'button', onclick: () => { CW.closeModal(); yes(); } }, 'YES'),
        el('button', { class: 'btn ghost', type: 'button', onclick: () => CW.closeModal() }, 'CANCEL')));
    }, { small: true });
  }

  function story(done) {
    CW.openModal('INCOMING MESSAGE // 23:59 // YEAR 2045', (body) => {
      body.innerHTML = `
        <div class="story">
          <p>At midnight, a digital virus called <b class="pink">NULLWORM</b> locked Neo-Valley University's main server — and sealed every door in the building. <b>You are still inside.</b></p>
          <p>You are a <b class="cyan">Cyber-Security Analyst</b>. To reach the Core and stop the virus, you must break through four layers of the firewall:</p>
          <ol>
            <li><b>L1 · The Decryption Key</b> — repair corrupted grammar.</li>
            <li><b>L2 · The Surveillance Log</b> — decode an intercepted audio message.</li>
            <li><b>L3 · Data Mining</b> — find hidden locations in a technical manual.</li>
            <li><b>L4 · Patching the Code</b> — fix the bugs in the source code.</li>
          </ol>
          <p>Each layer gives you one clue. Enter all four in the <b class="yellow">Admin Terminal</b> to restore the system.</p>
        </div>`;
      body.append(el('button', { class: 'btn big', type: 'button', onclick: () => CW.closeModal() }, 'BEGIN MISSION ▶'));
    }, { onClose: done });
  }

  CW.puzzles = { p1, p2, p3, p4, keypad, final: finalTerminal, notes, help, confirm: confirmBox, story };
})();
