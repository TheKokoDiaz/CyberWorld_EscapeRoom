/* =========================================================
   CYBER WORLD — Rooms (scenes) and their clickable hotspots
   Each scene has:
     static(ctx, S)          -> drawn once and cached
     dynamic(ctx, t, S, hov) -> drawn every frame (animations)
     hotspots(S)             -> clickable rectangles
   ========================================================= */
(function () {
  const CW = (window.CW = window.CW || {});
  const N = CW.N, C = N.C;
  const B = { x: 220, y: 110, w: 520, h: 250 }; // default back wall
  const EXIT = { id: 'exit', x: 18, y: 482, w: 160, h: 48, label: 'BACK TO LOBBY', click: () => CW.go('lobby') };

  const say = (t, c) => CW.say(t, c);
  const hov = (h, id) => h && h.id === id;
  const glitchChars = '01<>/\\#%&@$▒▓█░{}[]';
  const rndStr = (n, seed) => {
    let s = '';
    for (let i = 0; i < n; i++) s += glitchChars[Math.floor(Math.abs(Math.sin(seed * 13.7 + i * 7.1)) * glitchChars.length)];
    return s;
  };
  function bounds(pts) {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }

  const scenes = {};

  /* ======================= TITLE ======================= */
  scenes.title = {
    title: 'OPERATION: SYSTEM OVERRIDE',
    static(ctx) {
      N.bg(ctx);
      // stars
      for (let i = 0; i < 70; i++) {
        const x = (Math.sin(i * 91.3) * 0.5 + 0.5) * N.W;
        const y = (Math.sin(i * 47.9) * 0.5 + 0.5) * 220;
        N.dot(ctx, x, y, i % 7 === 0 ? 1.6 : 0.9, i % 3 ? C.white : C.cyan, 6);
      }
      N.sun(ctx, 480, 250, 115);
      N.mountains(ctx, 300, C.purple, 0, 960, 3);
      N.text(ctx, 'CYBER WORLD', 480, 68, C.cyan, 64, 'center', 18);
      N.text(ctx, 'OPERATION: SYSTEM OVERRIDE', 480, 112, C.pink, 28, 'center', 12);
    },
    dynamic(ctx, t, S, h) {
      N.grid(ctx, 300, t * 0.6, C.magenta);
      const btn = (hs, txt) => {
        const on = hov(h, hs.id);
        N.shadeRect(ctx, hs.x, hs.y, hs.w, hs.h, 0.8);
        N.rect(ctx, hs.x, hs.y, hs.w, hs.h, on ? C.yellow : C.cyan, 2);
        N.text(ctx, txt, hs.x + hs.w / 2, hs.y + hs.h / 2 + 1, on ? C.yellow : C.cyan, 26, 'center');
      };
      this.hotspots(S).forEach((hs) => btn(hs, hs.text));
      if (Math.floor(t * 2) % 2) N.text(ctx, 'YEAR 2045 // NEO-VALLEY UNIVERSITY', 480, 520, C.purple, 18, 'center');
    },
    hotspots() {
      const list = [{ id: 'new', x: 370, y: 380, w: 220, h: 44, text: 'NEW GAME', label: 'START A NEW MISSION', click: () => CW.newGame() }];
      if (CW.saved && CW.saved.started && !CW.saved.finished) {
        list.push({ id: 'cont', x: 370, y: 434, w: 220, h: 44, text: 'CONTINUE', label: 'RESUME SAVED MISSION', click: () => CW.continueGame() });
      }
      return list;
    },
  };

  /* ======================= LOBBY ======================= */
  const LB = { x: 140, y: 100, w: 680, h: 270 };
  const DOORS = [
    { id: 'lab', x: 165, y: 200, w: 90, h: 170, label: 'L1 DECRYPT', color: C.cyan, card: null },
    { id: 'comms', x: 285, y: 200, w: 90, h: 170, label: 'L2 COMMS', color: C.blue, card: 'keycard_blue' },
    { id: 'core', x: 420, y: 170, w: 120, h: 200, label: 'CORE', color: C.yellow, card: 'core_chip' },
    { id: 'archive', x: 585, y: 200, w: 90, h: 170, label: 'L3 ARCHIVE', color: C.green, card: 'keycard_green' },
    { id: 'patch', x: 705, y: 200, w: 90, h: 170, label: 'L4 PATCH', color: C.pink, card: 'keycard_red' },
  ];
  const doorOpen = (d) => !d.card || CW.flag('open_' + d.id);

  scenes.lobby = {
    title: 'FIREWALL LOBBY',
    static(ctx, S) {
      N.bg(ctx);
      N.roomShell(ctx, LB, C.purple, 'rgba(255,0,230,0.45)');
      N.text(ctx, 'FIREWALL // LAYER SELECT', 480, 128, C.cyan, 22, 'center');
      N.line(ctx, 200, 145, 760, 145, C.dimCyan, 1);
      DOORS.forEach((d) => {
        const open = doorOpen(d);
        N.shadeRect(ctx, d.x, d.y, d.w, d.h, 0.95);
        if (open) {
          // corridor seen through the open door
          const cx = d.x + d.w / 2, cy = d.y + d.h * 0.45;
          const ix = d.w * 0.18, iy = d.h * 0.18;
          N.rect(ctx, cx - ix, cy - iy, ix * 2, iy * 2, d.color, 1, 4);
          N.line(ctx, d.x, d.y, cx - ix, cy - iy, d.color, 1, 4);
          N.line(ctx, d.x + d.w, d.y, cx + ix, cy - iy, d.color, 1, 4);
          N.line(ctx, d.x, d.y + d.h, cx - ix, cy + iy, d.color, 1, 4);
          N.line(ctx, d.x + d.w, d.y + d.h, cx + ix, cy + iy, d.color, 1, 4);
          for (let k = 1; k < 4; k++) {
            const t = k / 4;
            const y = N.lerp(d.y + d.h, cy + iy, t);
            N.line(ctx, N.lerp(d.x, cx - ix, t), y, N.lerp(d.x + d.w, cx + ix, t), y, d.color, 1, 3);
          }
        } else {
          N.rect(ctx, d.x + 8, d.y + 8, d.w - 16, d.h - 16, d.color, 1, 4);
          N.line(ctx, d.x + d.w / 2, d.y + 8, d.x + d.w / 2, d.y + d.h - 8, d.color, 1.5);
          for (let k = 1; k < 6; k++) N.line(ctx, d.x + 12, d.y + (d.h / 6) * k, d.x + d.w - 12, d.y + (d.h / 6) * k, 'rgba(255,255,255,0.12)', 1, 0);
        }
        N.rect(ctx, d.x, d.y, d.w, d.h, d.color, 2.5);
        N.text(ctx, d.label, d.x + d.w / 2, d.y - 14, d.color, d.id === 'core' ? 24 : 17, 'center');
        // keycard reader
        if (d.card) N.rect(ctx, d.x + d.w + 6, d.y + d.h / 2 - 10, 9, 20, d.color, 1.5);
      });
      // security kiosk
      N.box3d(ctx, 30, 330, 100, 160, 0.06, C.cyan);
      N.rect(ctx, 42, 344, 76, 56, C.cyan, 1.5);
      N.text(ctx, 'INFO', 80, 372, C.cyan, 20, 'center');
      for (let i = 0; i < 4; i++) N.line(ctx, 45, 420 + i * 14, 115, 420 + i * 14, C.dimCyan, 1);
      // maintenance crate
      N.box3d(ctx, 790, 430, 140, 85, 0.07, C.orange);
      N.line(ctx, 790, 430, 930, 515, C.orange, 1.2);
      N.line(ctx, 930, 430, 790, 515, C.orange, 1.2);
      N.text(ctx, 'MAINT.', 860, 472, C.orange, 18, 'center');
      if (!CW.flag('cable_taken')) {
        glowCable(ctx, [{ x: 815, y: 425 }, { x: 830, y: 385 }, { x: 880, y: 395 }, { x: 870, y: 424 }]);
      }
    },
    dynamic(ctx, t, S, h) {
      DOORS.forEach((d) => {
        const open = doorOpen(d);
        const blink = Math.floor(t * 2 + d.x) % 2 === 0;
        N.dot(ctx, d.x + d.w + 10.5, d.y + d.h / 2 - 16, 3.2, open ? C.green : blink ? C.red : '#661122');
        if (hov(h, d.id)) N.rect(ctx, d.x - 5, d.y - 5, d.w + 10, d.h + 10, C.yellow, 1.5);
      });
      const pulse = 0.4 + 0.3 * Math.sin(t * 2);
      N.rect(ctx, 414, 164, 132, 212, `rgba(255,251,150,${pulse})`, 1, 20);
      // data particles drifting up from the floor
      for (let i = 0; i < 18; i++) {
        const x = 160 + ((i * 97) % 640);
        const y = 540 - (((t * 30 + i * 41) % 200));
        N.dot(ctx, x, y, 1.3, i % 2 ? C.cyan : C.magenta, 8);
      }
    },
    hotspots() {
      const list = DOORS.map((d) => ({
        id: d.id, x: d.x, y: d.y, w: d.w, h: d.h,
        label: doorOpen(d) ? `ENTER ${d.label}` : `${d.label} (LOCKED)`,
        click: () => tryDoor(d),
      }));
      list.push({
        id: 'kiosk', x: 25, y: 325, w: 115, h: 170, label: 'SECURITY KIOSK',
        click: () => say(`KIOSK: NULLWORM has sealed the building. Current objective → ${CW.OBJECTIVES[CW.stage()]}`, C.cyan),
      });
      list.push({
        id: 'crate', x: 785, y: 380, w: 150, h: 140, label: 'MAINTENANCE CRATE',
        click: () => {
          if (!CW.flag('cable_taken')) {
            CW.setFlag('cable_taken');
            CW.give('patch_cable');
            say('You pull a PATCH CABLE out of the crate. It might be useful somewhere.', C.cyan);
          } else say('Empty boxes, broken connectors and a very old mouse pad.');
        },
      });
      return list;
    },
  };

  function glowCable(ctx, p) {
    N.line(ctx, 0, 0, 0, 0, C.cyan, 2);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(p[0].x, p[0].y);
    ctx.bezierCurveTo(p[1].x, p[1].y, p[2].x, p[2].y, p[3].x, p[3].y);
    ctx.stroke();
    N.rect(ctx, p[0].x - 5, p[0].y - 5, 10, 10, C.pink, 2);
    N.rect(ctx, p[3].x - 5, p[3].y - 5, 10, 10, C.pink, 2);
  }

  function tryDoor(d) {
    if (doorOpen(d)) return CW.go(d.id);
    if (CW.has(d.card)) {
      CW.take(d.card);
      CW.setFlag('open_' + d.id);
      CW.sfx.door();
      say(`${CW.ITEMS[d.card].name} accepted. ${d.label} is now OPEN.`, C.green);
      setTimeout(() => CW.go(d.id), 700);
    } else {
      CW.sfx.err();
      say(`ACCESS DENIED. This reader requires: ${CW.ITEMS[d.card].name}.`, C.red);
    }
  }

  /* ======================= L1: DECRYPTION LAB ======================= */
  scenes.lab = {
    title: 'L1 // DECRYPTION LAB',
    static(ctx) {
      N.bg(ctx);
      N.roomShell(ctx, B, C.cyan, 'rgba(5,217,232,0.4)');
      N.text(ctx, 'DECRYPTION LAB', 480, 132, C.cyan, 22, 'center');
      // poster on the left wall
      const q = N.wallQuad(B, 'left', 0.3, 0.68, 0.18, 0.55);
      N.shade(ctx, q);
      N.poly(ctx, q, C.pink, true, 2);
      for (let i = 1; i < 6; i++) {
        const a = { x: N.lerp(q[0].x, q[3].x, i / 6), y: N.lerp(q[0].y, q[3].y, i / 6) };
        const b = { x: N.lerp(q[1].x, q[2].x, i / 6), y: N.lerp(q[1].y, q[2].y, i / 6) };
        N.line(ctx, N.lerp(a.x, b.x, 0.12), N.lerp(a.y, b.y, 0.12), N.lerp(a.x, b.x, i === 1 ? 0.5 : 0.85), N.lerp(a.y, b.y, i === 1 ? 0.5 : 0.85), i === 1 ? C.yellow : C.dim, i === 1 ? 2 : 1);
      }
      // desk
      N.box3d(ctx, 300, 345, 360, 14, 0.1, C.purple);
      N.line(ctx, 312, 359, 312, 480, C.purple, 2);
      N.line(ctx, 648, 359, 648, 480, C.purple, 2);
      const bl = N.fromVP({ x: 312, y: 480 }, 0.9), br = N.fromVP({ x: 648, y: 480 }, 0.9);
      N.line(ctx, bl.x, 352, bl.x, bl.y, C.dim, 1.5);
      N.line(ctx, br.x, 352, br.x, br.y, C.dim, 1.5);
      // drawer
      if (CW.flag('lab_drawer')) {
        N.box3d(ctx, 530, 372, 120, 40, -0.05, C.blue);
        N.text(ctx, 'OPEN', 590, 393, C.blue, 16, 'center');
      } else {
        N.shadeRect(ctx, 540, 360, 100, 38);
        N.rect(ctx, 540, 360, 100, 38, C.blue, 2);
        N.line(ctx, 575, 380, 605, 380, C.blue, 2);
      }
      // keyboard
      N.poly(ctx, [{ x: 420, y: 342 }, { x: 545, y: 342 }, { x: 535, y: 330 }, { x: 430, y: 330 }], C.cyan, true, 1.5);
      for (let i = 1; i < 3; i++) N.line(ctx, 425 + i, 330 + i * 4, 540 - i, 330 + i * 4, C.dimCyan, 1);
      // CRT terminal
      N.box3d(ctx, 395, 200, 170, 130, 0.16, C.cyan);
      N.line(ctx, 480, 330, 480, 345, C.cyan, 2);
      // holographic fern
      N.poly(ctx, [{ x: 812, y: 440 }, { x: 882, y: 440 }, { x: 872, y: 500 }, { x: 822, y: 500 }], C.green, true, 2);
      ctx.lineWidth = 1.5;
      [[-50, -90], [-25, -120], [0, -135], [25, -115], [48, -85], [-60, -50], [60, -45]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(847, 440);
        ctx.quadraticCurveTo(847 + dx * 0.2, 440 + dy * 0.8, 847 + dx, 440 + dy);
        ctx.strokeStyle = C.green;
        ctx.shadowColor = C.green;
        ctx.stroke();
      });
      // ceiling lamp
      N.line(ctx, 480, 0, 480, 40, C.dim, 1);
      N.poly(ctx, [{ x: 440, y: 55 }, { x: 520, y: 55 }, { x: 500, y: 40 }, { x: 460, y: 40 }], C.cyan, true, 1.5);
    },
    dynamic(ctx, t, S, h) {
      // monitor screen
      const sx = 410, sy = 215, sw = 140, sh = 100;
      ctx.save();
      ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
      if (CW.flag('p1')) {
        N.text(ctx, 'DECRYPTED', sx + sw / 2, sy + 36, C.green, 22, 'center');
        N.text(ctx, '729415', sx + sw / 2, sy + 64, C.green, 26, 'center');
      } else {
        const tick = Math.floor(t * 8);
        for (let i = 0; i < 7; i++) N.text(ctx, rndStr(13, tick + i * 3), sx + 6, sy + 10 + i * 13, i === tick % 7 ? C.pink : 'rgba(5,217,232,0.7)', 14, 'left', 3);
        if (tick % 6 < 4) {
          N.shadeRect(ctx, sx + 8, sy + sh / 2 - 13, sw - 16, 26, 0.9);
          N.rect(ctx, sx + 8, sy + sh / 2 - 13, sw - 16, 26, C.red, 1);
          N.text(ctx, 'CORRUPTED', sx + sw / 2, sy + sh / 2, C.red, 20, 'center');
        }
      }
      ctx.restore();
      N.rect(ctx, sx, sy, sw, sh, hov(h, 'terminal') ? C.yellow : C.cyan, 2);
      if (!CW.flag('p1')) N.dot(ctx, 548, 322, 2.5, Math.floor(t * 3) % 2 ? C.red : '#440011');
      else N.dot(ctx, 548, 322, 2.5, C.green);
      // lamp light cone flicker
      const a = 0.08 + 0.04 * Math.sin(t * 13) * (Math.sin(t * 0.7) > 0.9 ? 1 : 0.2);
      N.poly(ctx, [{ x: 445, y: 56 }, { x: 515, y: 56 }, { x: 600, y: 200 }, { x: 360, y: 200 }], `rgba(5,217,232,${a})`, true, 1, 0);
      N.exitArrow(ctx, hov(h, 'exit'));
    },
    hotspots() {
      return [
        { id: 'terminal', x: 395, y: 200, w: 170, h: 130, label: 'TERMINAL', click: () => CW.puzzles.p1() },
        {
          id: 'drawer', x: 530, y: 356, w: 120, h: 58, label: 'DESK DRAWER',
          click: () => {
            if (!CW.flag('p1')) { CW.sfx.err(); return say("The drawer is magnetically locked. A label reads: 'RELEASES AFTER FILE DECRYPTION'.", C.red); }
            if (!CW.flag('lab_drawer')) {
              CW.setFlag('lab_drawer');
              CW.give('keycard_blue');
              return say('The drawer slides open. You take a BLUE KEYCARD.', C.blue);
            }
            say('The drawer is empty now.');
          },
        },
        {
          id: 'poster', ...bounds(N.wallQuad(B, 'left', 0.3, 0.68, 0.18, 0.55)), label: 'POSTER',
          click: () => say("POSTER: 'GRAMMAR PROTOCOL v2.0 — Linking verbs (be, look, sound, seem, feel) are followed by ADJECTIVES. Action verbs are modified by ADVERBS. Pronouns must agree with their antecedents.'", C.yellow),
        },
        { id: 'plant', x: 790, y: 300, w: 110, h: 205, label: 'HOLO-FERN', click: () => say('A holographic fern. Its leaves flicker every time someone makes a grammar mistake.') },
        EXIT,
      ];
    },
  };

  /* ======================= L2: COMMS ROOM ======================= */
  const LOCKER = N.wallQuad(B, 'right', 0.18, 0.55, 0.12, 0.97);
  scenes.comms = {
    title: 'L2 // COMMS ROOM',
    static(ctx) {
      N.bg(ctx);
      N.roomShell(ctx, B, C.blue, 'rgba(77,124,255,0.45)');
      N.text(ctx, 'COMMS ROOM', 330, 135, C.blue, 22, 'center');
      // window with sunset
      const wx = 540, wy = 135, ww = 170, wh = 115;
      ctx.save();
      ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
      N.sun(ctx, wx + ww / 2, wy + 70, 42, 2.5);
      N.mountains(ctx, wy + 85, C.purple, wx, wx + ww, 7, 0.35);
      ctx.restore();
      N.rect(ctx, wx, wy, ww, wh, C.cyan, 2.5);
      N.line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, C.cyan, 1.5);
      // locker on the right wall
      N.shade(ctx, LOCKER);
      N.poly(ctx, LOCKER, C.orange, true, 2);
      if (CW.flag('locker')) {
        const inner = N.wallQuad(B, 'right', 0.2, 0.53, 0.15, 0.94);
        N.poly(ctx, inner, 'rgba(255,158,61,0.5)', true, 1);
        for (let i = 1; i < 4; i++) {
          const a = N.wallPt(B, 'right', 0.2, 0.15 + i * 0.2), b = N.wallPt(B, 'right', 0.53, 0.15 + i * 0.2);
          N.line(ctx, a.x, a.y, b.x, b.y, C.orange, 1);
        }
        // door swung open toward the viewer
        const p = LOCKER[1], q = LOCKER[2];
        N.poly(ctx, [p, { x: p.x + 55, y: p.y + 30 }, { x: q.x + 55, y: q.y - 20 }, q], C.orange, true, 2);
      } else {
        for (let i = 1; i < 6; i++) {
          const a = N.wallPt(B, 'right', 0.22, 0.12 + i * 0.05), b = N.wallPt(B, 'right', 0.5, 0.12 + i * 0.05);
          N.line(ctx, a.x, a.y, b.x, b.y, 'rgba(255,158,61,0.6)', 1);
        }
        const kp = N.wallQuad(B, 'right', 0.42, 0.5, 0.48, 0.62);
        N.poly(ctx, kp, C.yellow, true, 1.5);
      }
      // radio console
      N.box3d(ctx, 240, 280, 320, 190, 0.12, C.blue);
      N.rect(ctx, 262, 298, 130, 80, C.cyan, 1.5);
      N.circle(ctx, 440, 320, 18, C.purple, 2);
      N.circle(ctx, 500, 320, 18, C.purple, 2);
      N.line(ctx, 440, 320, 450, 306, C.purple, 2);
      N.line(ctx, 500, 320, 488, 308, C.purple, 2);
      N.rect(ctx, 262, 395, 130, 58, C.blue, 1.5);
      for (let i = 1; i < 6; i++) N.line(ctx, 268, 395 + i * 9.5, 386, 395 + i * 9.5, C.dim, 1);
      N.rect(ctx, 420, 360, 110, 46, C.orange, 1.5);
      N.text(ctx, 'FUSE BAY', 475, 350, C.orange, 15, 'center');
      if (CW.flag('fuse_in')) {
        N.rect(ctx, 450, 374, 50, 18, C.orange, 2);
        N.rect(ctx, 438, 377, 12, 12, C.yellow, 2);
        N.rect(ctx, 500, 377, 12, 12, C.yellow, 2);
      } else {
        N.text(ctx, '[ EMPTY ]', 475, 384, 'rgba(255,158,61,0.6)', 16, 'center');
      }
      N.rect(ctx, 420, 425, 110, 12, C.green, 1.5);
      N.text(ctx, 'CARD OUT', 475, 450, C.green, 14, 'center');
      // antenna + mic
      const top = N.fromVP({ x: 300, y: 280 }, 0.94);
      N.line(ctx, top.x, top.y, top.x - 30, 170, C.blue, 2);
      N.circle(ctx, top.x - 30, 166, 4, C.pink, 2);
      N.line(ctx, 530, 282, 520, 262, C.dim, 2);
      N.rect(ctx, 512, 246, 16, 16, C.purple, 1.5);
    },
    dynamic(ctx, t, S, h) {
      // grid inside window
      ctx.save();
      ctx.beginPath(); ctx.rect(540, 220, 170, 30); ctx.clip();
      N.grid(ctx, 220, t * 0.8, 'rgba(255,0,230,0.6)', 540, 710, 625);
      ctx.restore();
      // oscilloscope
      const ox = 262, oy = 298, ow = 130, oh = 80;
      ctx.save();
      ctx.beginPath(); ctx.rect(ox, oy, ow, oh); ctx.clip();
      const pw = CW.flag('fuse_in');
      const amp = !pw ? 0 : CW.voice.speaking ? 26 : 8;
      const pts = [];
      for (let x = 0; x <= ow; x += 3) {
        const n = CW.voice.speaking ? Math.sin(x * 0.9 + t * 40) * Math.random() : 1;
        pts.push({ x: ox + x, y: oy + oh / 2 + Math.sin(x * 0.12 + t * 6) * amp * n });
      }
      N.poly(ctx, pts, pw ? C.green : 'rgba(57,255,20,0.25)', false, 1.5);
      if (!pw) N.text(ctx, 'NO POWER', ox + ow / 2, oy + 18, C.red, 16, 'center');
      ctx.restore();
      N.dot(ctx, 545, 300, 3, pw ? C.green : Math.floor(t * 2) % 2 ? C.red : '#440011');
      if (hov(h, 'radio')) N.rect(ctx, 234, 274, 332, 202, C.yellow, 1.5);
      if (hov(h, 'locker')) N.poly(ctx, LOCKER, C.yellow, true, 1.5);
      N.exitArrow(ctx, hov(h, 'exit'));
    },
    hotspots() {
      return [
        {
          id: 'radio', x: 240, y: 280, w: 320, h: 190, label: 'RADIO CONSOLE',
          click: () => {
            if (!CW.flag('fuse_in')) { CW.sfx.err(); return say('The receiver is dead. The FUSE BAY is empty.', C.red); }
            CW.puzzles.p2();
          },
          use: (item) => {
            if (item !== 'fuse') return false;
            CW.take('fuse');
            CW.setFlag('fuse_in');
            CW.sfx.ok();
            CW.sfx.staticBurst(0.6);
            say('You click the FUSE into place. The console hums to life and receives a transmission…', C.green);
            return true;
          },
        },
        {
          id: 'locker', ...bounds(LOCKER), label: 'WALL LOCKER',
          click: () => {
            if (!CW.flag('locker')) {
              return CW.puzzles.keypad('LOCKER // ENTER 6-DIGIT PASSKEY', 6, (code) => {
                if (code === CW.SOLUTION.passkey) {
                  CW.setFlag('locker');
                  say('The locker clicks open. There is a FUSE on the top shelf.', C.green);
                  return true;
                }
                return false;
              });
            }
            if (!CW.flag('fuse_taken')) {
              CW.setFlag('fuse_taken');
              CW.give('fuse');
              return say('You take the FUSE.', C.orange);
            }
            say('Only spare headphones and a cold cup of synth-coffee.');
          },
        },
        { id: 'window', x: 540, y: 135, w: 170, h: 115, label: 'WINDOW', click: () => say('Outside, Neo-Valley glows under a striped neon sun. Every screen in the city is flickering red: NULLWORM is spreading.') },
        EXIT,
      ];
    },
  };

  /* ======================= L3: ARCHIVE ======================= */
  const RACKS = [];
  ['left', 'right'].forEach((side) => [[0.04, 0.26], [0.32, 0.56], [0.62, 0.9]].forEach(([a, b]) => RACKS.push({ side, a, b })));

  scenes.archive = {
    title: 'L3 // DATA ARCHIVE',
    static(ctx) {
      N.bg(ctx);
      N.roomShell(ctx, B, C.green, 'rgba(57,255,20,0.3)');
      N.text(ctx, 'ARCHIVE // DATA MINING', 450, 140, C.green, 20, 'center');
      RACKS.forEach((r) => {
        const q = N.wallQuad(B, r.side, r.a, r.b, 0.08, 0.95);
        N.shade(ctx, q);
        N.poly(ctx, q, C.purple, true, 2);
        for (let i = 1; i < 9; i++) {
          const v = 0.08 + (0.87 * i) / 9;
          const p = N.wallPt(B, r.side, r.a, v), s = N.wallPt(B, r.side, r.b, v);
          N.line(ctx, p.x, p.y, s.x, s.y, C.dim, 1);
        }
      });
      // vent
      N.rect(ctx, 640, 130, 70, 40, C.dimCyan, 1.5);
      for (let i = 1; i < 5; i++) N.line(ctx, 645, 130 + i * 8, 705, 130 + i * 8, C.dimCyan, 1);
      // cabinet
      N.shadeRect(ctx, 390, 180, 180, 180);
      N.rect(ctx, 390, 180, 180, 180, C.green, 2.5);
      if (CW.flag('cabinet')) {
        N.rect(ctx, 398, 188, 164, 164, 'rgba(57,255,20,0.4)', 1);
        N.line(ctx, 398, 270, 562, 270, C.green, 1.5);
        // manual (book) on the shelf
        if (!CW.flag('p3')) {
          N.poly(ctx, [{ x: 440, y: 262 }, { x: 520, y: 262 }, { x: 512, y: 236 }, { x: 448, y: 236 }], C.yellow, true, 2);
          N.text(ctx, 'MANUAL', 480, 250, C.yellow, 14, 'center');
        }
        // doors swung open
        N.poly(ctx, [{ x: 390, y: 180 }, { x: 350, y: 195 }, { x: 350, y: 345 }, { x: 390, y: 360 }], C.green, true, 2);
        N.poly(ctx, [{ x: 570, y: 180 }, { x: 610, y: 195 }, { x: 610, y: 345 }, { x: 570, y: 360 }], C.green, true, 2);
      } else {
        N.line(ctx, 480, 180, 480, 360, C.green, 1.5);
        N.line(ctx, 470, 260, 470, 290, C.green, 2);
        N.line(ctx, 490, 260, 490, 290, C.green, 2);
        N.rect(ctx, 528, 196, 30, 40, C.yellow, 1.5);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) N.rect(ctx, 532 + j * 12, 200 + i * 11, 8, 7, 'rgba(255,251,150,0.6)', 1, 2);
      }
    },
    dynamic(ctx, t, S, h) {
      RACKS.forEach((r, ri) => {
        for (let i = 0; i < 9; i++) {
          const v = 0.08 + (0.87 * (i + 0.5)) / 9;
          for (let k = 0; k < 3; k++) {
            const s = N.lerp(r.a, r.b, 0.15 + k * 0.1);
            const p = N.wallPt(B, r.side, s, v);
            const on = Math.sin(t * (2 + k) + ri * 3 + i * 1.7) > 0.3;
            if (on) N.dot(ctx, p.x, p.y, 1.6 + s * 1.5, (i + k) % 3 ? C.green : C.cyan, 6);
          }
        }
      });
      if (!CW.flag('cabinet')) N.dot(ctx, 543, 244, 2.5, Math.floor(t * 2) % 2 ? C.red : '#440011');
      if (hov(h, 'cabinet')) N.rect(ctx, 384, 174, 192, 192, C.yellow, 1.5);
      N.exitArrow(ctx, hov(h, 'exit'));
    },
    hotspots() {
      return [
        {
          id: 'cabinet', x: 390, y: 180, w: 180, h: 180, label: CW.flag('cabinet') ? 'TECHNICAL MANUAL' : 'LOCKED CABINET',
          click: () => {
            if (!CW.flag('cabinet')) {
              return CW.puzzles.keypad('CABINET // ENTER 4-DIGIT COORDINATE', 4, (code) => {
                if (code === CW.SOLUTION.coordinate) {
                  CW.setFlag('cabinet');
                  say("The cabinet unlocks. Inside: a 'TECHNICAL MANUAL' for the server facility.", C.green);
                  return true;
                }
                return false;
              });
            }
            CW.puzzles.p3();
          },
        },
        { id: 'rackL', x: 0, y: 40, w: 200, h: 460, label: 'SERVER RACKS', click: () => say('Petabytes of student essays, all encrypted by NULLWORM. The LEDs blink in an anxious rhythm.') },
        { id: 'rackR', x: 760, y: 40, w: 200, h: 440, label: 'SERVER RACKS', click: () => say("A label on the rack: 'ZONE B — PRIMARY STORAGE'. Wait… this is only the archive copy.") },
        { id: 'vent', x: 640, y: 130, w: 70, h: 40, label: 'AIR VENT', click: () => say('Cold air flows out of the vent. You hear the faint sound of fans… from far above?') },
        EXIT,
      ];
    },
  };

  /* ======================= L4: PATCH BAY ======================= */
  const CODE_LINES = ['if (systems.has(running))', '  spread(rapid, network);', 'analysts.interested(on);', '  // TODO: fix 3 bugs', 'while (virus) { patch(); }', 'firewall.layer = 4;', '  return ACCESS_DENIED;', 'sync(core) >> override;'];
  scenes.patch = {
    title: 'L4 // PATCH BAY',
    static(ctx) {
      N.bg(ctx);
      N.roomShell(ctx, B, C.pink, 'rgba(255,42,109,0.35)');
      N.text(ctx, 'PATCH BAY', 480, 120, C.pink, 18, 'center');
      // monitor wall
      N.shadeRect(ctx, 260, 132, 440, 176, 0.95);
      N.rect(ctx, 260, 132, 440, 176, C.pink, 3);
      N.rect(ctx, 268, 140, 424, 160, 'rgba(255,42,109,0.5)', 1);
      N.line(ctx, 420, 308, 420, 340, C.dim, 2);
      N.line(ctx, 540, 308, 540, 340, C.dim, 2);
      // console
      N.box3d(ctx, 250, 375, 460, 50, 0.12, C.purple);
      for (let i = 0; i < 10; i++) N.rect(ctx, 270 + i * 26, 388, 16, 10, i % 3 ? C.dim : C.cyan, 1);
      for (let i = 0; i < 3; i++) N.circle(ctx, 300 + i * 50, 412, 6, C.purple, 1.5);
      N.rect(ctx, 600, 386, 70, 26, C.cyan, 1.5);
      N.text(ctx, 'VIDEO IN', 635, 420, C.cyan, 13, 'center');
      if (CW.flag('cable_in')) {
        glowCable(ctx, [{ x: 635, y: 399 }, { x: 700, y: 360 }, { x: 640, y: 320 }, { x: 600, y: 305 }]);
      }
      // toolbox
      N.box3d(ctx, 770, 445, 150, 60, 0.06, C.orange);
      N.poly(ctx, [{ x: 815, y: 445 }, { x: 825, y: 428 }, { x: 865, y: 428 }, { x: 875, y: 445 }], C.orange, false, 2);
      // cable bundles on the ceiling
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = i % 2 ? C.pink : C.purple;
        ctx.beginPath();
        ctx.moveTo(240 + i * 15, 112);
        ctx.quadraticCurveTo(480, 60 + i * 8, 720 - i * 15, 112);
        ctx.stroke();
      }
    },
    dynamic(ctx, t, S, h) {
      const x = 268, y = 140, w = 424, hh = 160;
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip();
      if (!CW.flag('cable_in')) {
        for (let i = 0; i < 25; i++) {
          const yy = y + ((i * 37 + t * 300) % hh);
          N.line(ctx, x, yy, x + w, yy, 'rgba(255,255,255,0.08)', 1, 0);
        }
        const bx = x + 80 + Math.sin(t * 0.9) * 120, by = y + 80 + Math.cos(t * 1.3) * 45;
        N.text(ctx, 'NO SIGNAL', bx + 60, by, C.white, 28, 'center');
      } else if (!CW.flag('p4')) {
        const off = (t * 18) % 18;
        CODE_LINES.concat(CODE_LINES).forEach((l, i) => {
          const yy = y + 12 + i * 18 - off;
          const bug = /has\(|rapid,|\(on\)/.test(l);
          N.text(ctx, `${String(i % 8 + 1).padStart(2, '0')}  ${l}`, x + 12, yy, bug ? C.red : C.pink, 17, 'left', bug ? 10 : 5);
        });
        if (Math.floor(t * 2) % 2) N.text(ctx, '3 BUGS DETECTED', x + w - 10, y + hh - 14, C.yellow, 20, 'right');
      } else {
        N.text(ctx, 'ALL BUGS PATCHED', x + w / 2, y + 55, C.green, 30, 'center');
        N.text(ctx, '▲   ◆   ●', x + w / 2, y + 105, C.green, 40, 'center');
      }
      ctx.restore();
      if (hov(h, 'monitor')) N.rect(ctx, 254, 126, 452, 188, C.yellow, 1.5);
      if (hov(h, 'port')) N.rect(ctx, 596, 382, 78, 34, C.yellow, 1.5);
      N.exitArrow(ctx, hov(h, 'exit'));
    },
    hotspots() {
      const useCable = (item) => {
        if (item !== 'patch_cable') return false;
        CW.take('patch_cable');
        CW.setFlag('cable_in');
        CW.sfx.ok();
        say('You plug the PATCH CABLE into VIDEO IN. The monitor wall flickers on: buggy source code!', C.green);
        return true;
      };
      return [
        {
          id: 'monitor', x: 260, y: 132, w: 440, h: 176, label: 'MONITOR WALL',
          click: () => {
            if (!CW.flag('cable_in')) { CW.sfx.err(); return say('NO SIGNAL. The VIDEO IN port on the console is empty.', C.red); }
            CW.puzzles.p4();
          },
          use: useCable,
        },
        {
          id: 'port', x: 596, y: 380, w: 80, h: 44, label: 'VIDEO IN PORT',
          click: () => say(CW.flag('cable_in') ? 'The cable is connected firmly.' : 'An empty VIDEO IN port. It needs a cable.'),
          use: useCable,
        },
        { id: 'toolbox', x: 765, y: 420, w: 165, h: 90, label: 'TOOLBOX', click: () => say("Inside the toolbox there is a note: 'Bugs love to hide in the small words: has/have, -ly endings, and prepositions.'", C.yellow) },
        EXIT,
      ];
    },
  };

  /* ======================= CORE ======================= */
  const ICO = (() => {
    const p = (1 + Math.sqrt(5)) / 2;
    const v = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]];
    const e = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
      const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
      if (Math.abs(d - 2) < 0.01) e.push([i, j]);
    }
    return { v, e };
  })();

  scenes.core = {
    title: 'THE CORE',
    static(ctx) {
      N.bg(ctx);
      N.roomShell(ctx, B, C.yellow, 'rgba(255,251,150,0.25)');
      N.text(ctx, 'MAIN SERVER CORE', 480, 128, C.yellow, 20, 'center');
      N.line(ctx, 400, 142, 560, 142, 'rgba(255,251,150,0.4)', 1);
      // floor rings
      [[230, 48], [165, 34], [100, 20]].forEach(([rx, ry], i) => N.ellipse(ctx, 480, 420, rx, ry, i === 1 ? C.pink : C.purple, 1.5));
      // exit door
      const open = CW.S.finished;
      N.shadeRect(ctx, 245, 170, 95, 190, 0.95);
      N.rect(ctx, 245, 170, 95, 190, open ? C.green : C.red, 2.5);
      N.text(ctx, 'EXIT', 292, 156, open ? C.green : C.red, 22, 'center');
      if (open) {
        ctx.save();
        ctx.beginPath(); ctx.rect(247, 172, 91, 186); ctx.clip();
        N.sun(ctx, 292, 300, 34, 2.5);
        N.mountains(ctx, 315, C.purple, 247, 338, 5, 0.3);
        ctx.restore();
      } else {
        for (let i = 0; i < 8; i++) N.line(ctx, 250, 180 + i * 22, 335, 190 + i * 22, 'rgba(255,51,85,0.4)', 1);
      }
      // admin terminal pedestal
      N.box3d(ctx, 650, 300, 130, 150, 0.1, C.cyan);
      N.rect(ctx, 662, 312, 106, 64, C.cyan, 1.5);
      for (let i = 0; i < 3; i++) N.line(ctx, 668, 395 + i * 14, 762, 395 + i * 14, C.dimCyan, 1);
    },
    dynamic(ctx, t, S, h) {
      const done = S.finished;
      const col = done ? C.green : C.red;
      // energy beams
      for (let i = 0; i < 6; i++) {
        const a = t * 0.6 + (i * Math.PI) / 3;
        N.line(ctx, 480 + Math.cos(a) * 165, 420 + Math.sin(a) * 34, 480, 262, done ? 'rgba(57,255,20,0.25)' : 'rgba(255,42,109,0.25)', 1, 8);
      }
      // rotating icosahedron
      const r = 72 + Math.sin(t * 2) * 3;
      const ay = t * 0.7, ax = t * 0.4;
      const pr = ICO.v.map(([x, y, z]) => {
        let x1 = x * Math.cos(ay) - z * Math.sin(ay), z1 = x * Math.sin(ay) + z * Math.cos(ay);
        let y1 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
        const s = 3.2 / (4.5 + z2);
        return { x: 480 + x1 * r * s * 0.9, y: 262 + y1 * r * s * 0.9 };
      });
      ICO.e.forEach(([i, j]) => N.line(ctx, pr[i].x, pr[i].y, pr[j].x, pr[j].y, col, 1.6, 12));
      if (!done && Math.random() < 0.08) N.text(ctx, 'NULLWORM', 480 + (Math.random() - 0.5) * 120, 262 + (Math.random() - 0.5) * 100, C.red, 16, 'center');
      // terminal screen
      N.text(ctx, done ? 'RESTORED' : 'ADMIN>' + (Math.floor(t * 2) % 2 ? '_' : ''), 668, 344, done ? C.green : C.cyan, 20);
      if (hov(h, 'terminal')) N.rect(ctx, 644, 294, 142, 162, C.yellow, 1.5);
      if (hov(h, 'exitdoor')) N.rect(ctx, 239, 164, 107, 202, C.yellow, 1.5);
      N.exitArrow(ctx, hov(h, 'exit'));
    },
    hotspots(S) {
      return [
        { id: 'terminal', x: 650, y: 300, w: 130, h: 150, label: 'ADMIN TERMINAL', click: () => (S.finished ? say('SYSTEM RESTORED. All layers are clean.', C.green) : CW.puzzles.final()) },
        {
          id: 'exitdoor', x: 245, y: 170, w: 95, h: 190, label: S.finished ? 'EXIT (OPEN)' : 'EXIT (SEALED)',
          click: () => {
            if (S.finished) return CW.go('ending');
            CW.sfx.err();
            say('The EXIT is sealed by NULLWORM. Restore the system first.', C.red);
          },
        },
        { id: 'orb', x: 395, y: 170, w: 170, h: 180, label: 'SERVER CORE', click: () => say(S.finished ? 'The core spins calmly in clean green light.' : 'The core is infected. Red code crawls across every edge.', S.finished ? C.green : C.red) },
        EXIT,
      ];
    },
  };

  /* ======================= ENDING ======================= */
  scenes.ending = {
    title: 'SYSTEM RESTORED',
    static(ctx) {
      N.bg(ctx);
      for (let i = 0; i < 70; i++) {
        const x = (Math.sin(i * 91.3) * 0.5 + 0.5) * N.W;
        const y = (Math.sin(i * 47.9) * 0.5 + 0.5) * 220;
        N.dot(ctx, x, y, 1, C.white, 6);
      }
      N.sun(ctx, 480, 240, 120);
      N.mountains(ctx, 300, C.cyan, 0, 960, 11);
      N.text(ctx, 'SYSTEM RESTORED', 480, 60, C.green, 58, 'center', 18);
      N.text(ctx, 'ACCESS GRANTED', 480, 105, C.cyan, 28, 'center', 12);
    },
    dynamic(ctx, t, S, h) {
      N.grid(ctx, 300, t * 0.6, C.cyan);
      const m = Math.floor(S.elapsed / 60), s = Math.floor(S.elapsed % 60);
      N.shadeRect(ctx, 300, 330, 360, 70, 0.75);
      N.text(ctx, `TIME  ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}    HINTS  ${S.hints}`, 480, 352, C.yellow, 26, 'center');
      N.text(ctx, `RANK: ${CW.rank()}`, 480, 382, C.pink, 24, 'center');
      const b = this.hotspots()[0];
      const on = hov(h, b.id);
      N.shadeRect(ctx, b.x, b.y, b.w, b.h, 0.8);
      N.rect(ctx, b.x, b.y, b.w, b.h, on ? C.yellow : C.cyan, 2);
      N.text(ctx, 'PLAY AGAIN', b.x + b.w / 2, b.y + b.h / 2 + 1, on ? C.yellow : C.cyan, 26, 'center');
    },
    hotspots() {
      return [{ id: 'again', x: 370, y: 440, w: 220, h: 44, label: 'NEW MISSION', click: () => CW.newGame() }];
    },
  };

  CW.scenes = scenes;
})();
