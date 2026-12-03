/* =========================================================
   CYBER WORLD — Engine: rendering loop, input, scenes, UI
   ========================================================= */
(function () {
  const CW = window.CW;
  const N = CW.N, C = N.C;

  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d');
  const cache = document.createElement('canvas');
  const cctx = cache.getContext('2d');
  let cacheKey = '';
  let scale = 1;
  let pointer = { x: -1, y: -1, inside: false };
  let hovered = null;
  let lastHoverId = null;
  let showAll = false;
  let transition = null; // {to, t0}
  let lastT = performance.now();

  /* ---------- sizing (crisp on HiDPI) ---------- */
  function resize() {
    const box = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.width * (N.H / N.W) * dpr);
    cache.width = canvas.width;
    cache.height = canvas.height;
    scale = canvas.width / N.W;
    cacheKey = '';
  }
  window.addEventListener('resize', resize);

  /* ---------- scene helpers ---------- */
  const scene = () => CW.scenes[CW.S.scene] || CW.scenes.title;

  CW.go = function (id) {
    if (transition) return;
    CW.sfx.door();
    transition = { to: id, t0: performance.now() };
  };

  function setScene(id) {
    CW.S.scene = id;
    hovered = null;
    document.getElementById('roomName').textContent = CW.scenes[id].title;
    CW.invalidate();
    if (CW.S.started) CW.save();
  }

  /* ---------- dialog / toast ---------- */
  let typeTimer = null;
  CW.say = function (text, color) {
    const box = document.getElementById('dialogText');
    clearInterval(typeTimer);
    box.style.color = color || '';
    box.textContent = '';
    let i = 0;
    typeTimer = setInterval(() => {
      box.textContent = text.slice(0, ++i);
      if (i % 3 === 0) CW.sfx.type();
      if (i >= text.length) clearInterval(typeTimer);
    }, 14);
  };

  CW.toast = function (text) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    document.getElementById('toasts').append(t);
    setTimeout(() => t.remove(), 3500);
  };

  /* ---------- inventory bar ---------- */
  CW.renderInventory = function () {
    const bar = document.getElementById('inventory');
    bar.innerHTML = '';
    const S = CW.S;
    for (let i = 0; i < 6; i++) {
      const id = S.inventory[i];
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'slot' + (id && S.selected === id ? ' selected' : '') + (id ? '' : ' empty');
      if (id) {
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        N.itemIcon(c.getContext('2d'), id, 64);
        slot.append(c);
        const lbl = document.createElement('span');
        lbl.textContent = CW.ITEMS[id].name;
        slot.append(lbl);
        slot.title = `${CW.ITEMS[id].name}: ${CW.ITEMS[id].desc}`;
        slot.addEventListener('click', () => {
          CW.audio.unlock();
          S.selected = S.selected === id ? null : id;
          CW.sfx.click();
          if (S.selected) CW.say(`Selected: ${CW.ITEMS[id].name}. ${CW.ITEMS[id].desc} Click where you want to use it.`, C.cyan);
          CW.renderInventory();
        });
      }
      bar.append(slot);
    }
  };

  /* ---------- input ---------- */
  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * N.W, y: ((e.clientY - r.top) / r.height) * N.H };
  }
  function hit(p) {
    const hs = scene().hotspots(CW.S);
    for (let i = hs.length - 1; i >= 0; i--) {
      const h = hs[i];
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return h;
    }
    return null;
  }

  canvas.addEventListener('pointermove', (e) => {
    pointer = { ...toLogical(e), inside: true };
    if (CW.modalOpen || transition) return;
    hovered = hit(pointer);
    canvas.style.cursor = hovered ? 'pointer' : 'crosshair';
    if (hovered && hovered.id !== lastHoverId) CW.sfx.hover();
    lastHoverId = hovered ? hovered.id : null;
  });
  canvas.addEventListener('pointerleave', () => { pointer.inside = false; hovered = null; });
  canvas.addEventListener('click', (e) => {
    CW.audio.unlock();
    if (CW.modalOpen || transition) return;
    const p = toLogical(e);
    const h = hit(p);
    const S = CW.S;
    if (!h) {
      if (S.selected) { S.selected = null; CW.renderInventory(); }
      return;
    }
    if (S.selected) {
      const item = S.selected;
      S.selected = null;
      CW.renderInventory();
      if (h.use && h.use(item)) return;
      if (h.id !== 'exit') {
        CW.sfx.err();
        return CW.say(`The ${CW.ITEMS[item].name} doesn't work on the ${h.label.toLowerCase()}.`, C.red);
      }
    }
    CW.sfx.click();
    h.click();
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'Escape' && CW.modalOpen) CW.closeModal();
    if (CW.modalOpen) return;
    if (e.key === 'h' || e.key === 'H') toggleHotspots();
    if ((e.key === 'n' || e.key === 'N') && CW.S.started) CW.puzzles.notes();
  });

  function toggleHotspots() {
    showAll = !showAll;
    document.getElementById('btnEye').classList.toggle('on', showAll);
  }

  /* ---------- game flow ---------- */
  CW.newGame = function () {
    CW.audio.unlock();
    CW.audio.startDrone();
    CW.S = CW.newState();
    CW.S.started = true;
    CW.saved = null;
    CW.renderInventory();
    setScene('title');
    CW.puzzles.story(() => {
      CW.go('lobby');
      setTimeout(() => CW.say('You are in the FIREWALL LOBBY. Five doors… only one is open. Click objects to inspect them.', C.cyan), 500);
    });
  };

  CW.continueGame = function () {
    CW.audio.unlock();
    CW.audio.startDrone();
    CW.S = CW.saved;
    CW.saved = null;
    CW.renderInventory();
    const target = CW.S.scene && CW.S.scene !== 'title' ? CW.S.scene : 'lobby';
    CW.go(target);
    setTimeout(() => CW.say(`Mission resumed. Objective → ${CW.OBJECTIVES[CW.stage()]}`, C.cyan), 500);
  };

  CW.rank = function () {
    const S = CW.S;
    const min = S.elapsed / 60;
    if (S.hints === 0 && min < 20) return 'ELITE HACKER';
    if (S.hints <= 3 && min < 35) return 'SENIOR ANALYST';
    if (S.hints <= 8) return 'JUNIOR ANALYST';
    return 'INTERN (BUT YOU ESCAPED!)';
  };

  CW.hint = function () {
    const S = CW.S;
    if (!S.started || S.scene === 'title') return;
    const st = CW.stage();
    const list = CW.HINTS[st] || ['Keep exploring!'];
    const i = S.hintStep[st] || 0;
    S.hintStep[st] = Math.min(i + 1, list.length - 1);
    S.hints++;
    CW.save();
    CW.sfx.click();
    CW.say(`HINT ${Math.min(i + 1, list.length)}/${list.length}: ${list[i]}`, C.yellow);
  };

  /* ---------- HUD buttons ---------- */
  document.getElementById('btnHint').addEventListener('click', () => CW.hint());
  document.getElementById('btnNotes').addEventListener('click', () => CW.S.started && CW.puzzles.notes());
  document.getElementById('btnHelp').addEventListener('click', () => CW.puzzles.help());
  document.getElementById('btnEye').addEventListener('click', toggleHotspots);
  document.getElementById('btnSound').addEventListener('click', (e) => {
    CW.audio.unlock();
    const m = CW.audio.toggleMute();
    e.currentTarget.textContent = m ? '🔇' : '🔊';
  });
  document.getElementById('btnSound').textContent = CW.audio.isMuted() ? '🔇' : '🔊';
  document.getElementById('btnReset').addEventListener('click', () =>
    CW.puzzles.confirm('RESET MISSION', 'Erase all progress and return to the title screen?', () => {
      CW.wipe();
      CW.saved = null;
      CW.S = CW.newState();
      CW.renderInventory();
      CW.go('title');
      CW.say('Progress erased.');
    }));
  document.getElementById('modalClose').addEventListener('click', () => CW.closeModal());
  document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') CW.closeModal(); });

  /* ---------- render loop ---------- */
  function frame(now) {
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;
    const S = CW.S;
    const t = now / 1000;

    if (S.started && !S.finished && S.scene !== 'title' && !document.hidden) {
      S.elapsed += dt;
      if (Math.floor(S.elapsed) % 5 === 0 && Math.floor(S.elapsed - dt) % 5 !== 0) CW.save();
    }
    const m = Math.floor(S.elapsed / 60), s = Math.floor(S.elapsed % 60);
    document.getElementById('timer').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    const sc = scene();
    const key = S.scene + '|' + CW.version + '|' + canvas.width;
    if (key !== cacheKey) {
      cctx.setTransform(1, 0, 0, 1, 0, 0);
      cctx.clearRect(0, 0, cache.width, cache.height);
      cctx.setTransform(scale, 0, 0, scale, 0, 0);
      cctx.save();
      sc.static(cctx, S);
      cctx.restore();
      cacheKey = key;
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.shadowBlur = 0;
    ctx.drawImage(cache, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.save();
    sc.dynamic(ctx, t, S, hovered);
    ctx.restore();

    // hotspot overlays
    const hs = sc.hotspots(S);
    if (showAll) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      hs.forEach((h) => N.rect(ctx, h.x, h.y, h.w, h.h, 'rgba(255,251,150,0.7)', 1.2, 4));
      ctx.restore();
    }
    if (hovered && !CW.modalOpen && pointer.inside) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      N.rect(ctx, hovered.x, hovered.y, hovered.w, hovered.h, 'rgba(5,217,232,0.5)', 1, 0);
      ctx.restore();
      const label = (S.selected ? `USE ${CW.ITEMS[S.selected].name} ON ` : '') + hovered.label;
      ctx.font = `20px ${N.FONT}`;
      const w = ctx.measureText(label).width + 20;
      let x = Math.min(Math.max(pointer.x + 14, 4), N.W - w - 4);
      let y = Math.max(pointer.y - 34, 4);
      N.shadeRect(ctx, x, y, w, 26, 0.9);
      N.rect(ctx, x, y, w, 26, S.selected ? C.orange : C.yellow, 1.5, 6);
      N.text(ctx, label, x + 10, y + 14, S.selected ? C.orange : C.yellow, 20);
    } else if (S.selected && pointer.inside) {
      N.text(ctx, CW.ITEMS[S.selected].name, pointer.x + 14, pointer.y - 14, C.orange, 18);
    }

    // scene transition (glitch fade)
    if (transition) {
      const p = (now - transition.t0) / 500;
      if (p >= 0.5 && !transition.swapped) { setScene(transition.to); transition.swapped = true; }
      const a = p < 0.5 ? p * 2 : Math.max(0, 2 - p * 2);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(5,0,15,${a})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < 12 * a; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,42,109,0.35)' : 'rgba(5,217,232,0.35)';
        ctx.fillRect(0, Math.random() * canvas.height, canvas.width, 2 + Math.random() * 6 * scale);
      }
      if (p >= 1) transition = null;
    }
    requestAnimationFrame(frame);
  }

  /* ---------- boot ---------- */
  resize();
  CW.renderInventory();
  setScene('title');
  CW.say(CW.saved && CW.saved.started && !CW.saved.finished
    ? 'Saved mission found. Choose CONTINUE to resume or NEW GAME to start over.'
    : 'Welcome to CYBER WORLD. Click NEW GAME to begin your mission.', C.cyan);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => CW.invalidate());
  requestAnimationFrame(frame);
})();
