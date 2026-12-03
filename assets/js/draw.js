/* =========================================================
   CYBER WORLD — Neon vector drawing toolkit
   Everything on screen is drawn with glowing lines.
   No images, no sprites: just canvas strokes.
   ========================================================= */
(function () {
  const CW = (window.CW = window.CW || {});

  const W = 960;
  const H = 540;
  const VP = { x: 480, y: 235 }; // vanishing point used by every room

  const C = {
    pink: '#ff2a6d',
    magenta: '#ff00e6',
    cyan: '#05d9e8',
    blue: '#4d7cff',
    purple: '#b967ff',
    violet: '#7a2cff',
    yellow: '#fffb96',
    orange: '#ff9e3d',
    green: '#39ff14',
    red: '#ff3355',
    white: '#f4f0ff',
    dim: 'rgba(185,103,255,0.35)',
    dimCyan: 'rgba(5,217,232,0.35)',
  };

  const FONT = '"VT323", "Share Tech Mono", "Courier New", monospace';
  const lerp = (a, b, t) => a + (b - a) * t;

  function glow(ctx, color, blur) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = blur == null ? 10 : blur;
  }

  const N = {
    W, H, VP, C, FONT, lerp,

    bg(ctx) {
      ctx.save();
      ctx.shadowBlur = 0;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#05000f');
      g.addColorStop(0.55, '#12002b');
      g.addColorStop(1, '#1d0036');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    },

    line(ctx, x1, y1, x2, y2, color, w = 2, blur) {
      glow(ctx, color, blur);
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    },

    poly(ctx, pts, color, closed = true, w = 2, blur) {
      if (!pts.length) return;
      glow(ctx, color, blur);
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      if (closed) ctx.closePath();
      ctx.stroke();
    },

    rect(ctx, x, y, w, h, color, lw = 2, blur) {
      glow(ctx, color, blur);
      ctx.lineWidth = lw;
      ctx.strokeRect(x, y, w, h);
    },

    // Dark fill so objects hide the grid lines behind them
    shade(ctx, pts, alpha = 0.85) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(8,0,22,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    shadeRect(ctx, x, y, w, h, alpha = 0.85) {
      N.shade(ctx, [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }], alpha);
    },

    circle(ctx, x, y, r, color, lw = 2, blur) {
      glow(ctx, color, blur);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    },

    ellipse(ctx, x, y, rx, ry, color, lw = 2, blur) {
      glow(ctx, color, blur);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    },

    dot(ctx, x, y, r, color, blur = 12) {
      glow(ctx, color, blur);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    },

    text(ctx, s, x, y, color, size = 18, align = 'left', blur = 8) {
      glow(ctx, color, blur);
      ctx.font = `${size}px ${FONT}`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillText(s, x, y);
    },

    // Point that lies on the ray from the vanishing point through p, at distance factor k
    fromVP(p, k) {
      return { x: VP.x + (p.x - VP.x) * k, y: VP.y + (p.y - VP.y) * k };
    },

    // 3D-ish wireframe box: front face + a smaller back face pulled toward the VP
    box3d(ctx, x, y, w, h, d, color, lw = 2, fill = true) {
      const f = (px, py) => ({ x: px + (VP.x - px) * d, y: py + (VP.y - py) * d });
      const a = { x, y }, b = { x: x + w, y }, c = { x: x + w, y: y + h }, e = { x, y: y + h };
      const a2 = f(a.x, a.y), b2 = f(b.x, b.y), c2 = f(c.x, c.y), e2 = f(e.x, e.y);
      if (fill) {
        N.shade(ctx, [a2, b2, c2, e2]);
        N.shade(ctx, [a, a2, b2, b]);
        N.shade(ctx, [a, a2, e2, e]);
        N.shade(ctx, [b, b2, c2, c]);
        N.shade(ctx, [a, b, c, e], 0.92);
      }
      N.poly(ctx, [a2, b2, c2, e2], color, true, lw * 0.6, 4);
      N.line(ctx, a.x, a.y, a2.x, a2.y, color, lw * 0.8, 6);
      N.line(ctx, b.x, b.y, b2.x, b2.y, color, lw * 0.8, 6);
      N.line(ctx, c.x, c.y, c2.x, c2.y, color, lw * 0.6, 4);
      N.line(ctx, e.x, e.y, e2.x, e2.y, color, lw * 0.6, 4);
      N.poly(ctx, [a, b, c, e], color, true, lw);
    },

    /* Point on a side wall.
       side: 'left' | 'right'; s: 0 = back corner, 1 = screen edge; v: 0 = ceiling, 1 = floor */
    wallPt(B, side, s, v) {
      const bx = side === 'left' ? B.x : B.x + B.w;
      const ex = side === 'left' ? 0 : W;
      const x = lerp(bx, ex, s);
      const k = (x - VP.x) / (bx - VP.x);
      const top = VP.y + (B.y - VP.y) * k;
      const bot = VP.y + (B.y + B.h - VP.y) * k;
      return { x, y: lerp(top, bot, v) };
    },

    wallQuad(B, side, s1, s2, v1, v2) {
      return [N.wallPt(B, side, s1, v1), N.wallPt(B, side, s2, v1), N.wallPt(B, side, s2, v2), N.wallPt(B, side, s1, v2)];
    },

    // Wireframe room: back wall, side walls, floor grid, ceiling beams
    roomShell(ctx, B, color, accent) {
      accent = accent || C.cyan;
      const bl = { x: B.x, y: B.y + B.h }, br = { x: B.x + B.w, y: B.y + B.h };
      const edgeX = (p, side) => {
        // extend ray VP->p until it leaves the screen
        const tx = side === 'left' ? (0 - VP.x) / (p.x - VP.x) : (W - VP.x) / (p.x - VP.x);
        return N.fromVP(p, tx);
      };

      // floor grid (lines from back edge toward viewer)
      const cols = 12;
      for (let i = 0; i <= cols; i++) {
        const p = { x: lerp(B.x, B.x + B.w, i / cols), y: B.y + B.h };
        const k = (H + 20 - VP.y) / (p.y - VP.y);
        const q = N.fromVP(p, k);
        N.line(ctx, p.x, p.y, q.x, q.y, accent, 1, 6);
      }
      const rows = 9;
      for (let j = 1; j <= rows; j++) {
        const t = Math.pow(j / rows, 1.9);
        const y = lerp(B.y + B.h, H + 5, t);
        const kl = (y - VP.y) / (bl.y - VP.y);
        const xl = VP.x + (bl.x - VP.x) * kl;
        const xr = VP.x + (br.x - VP.x) * kl;
        N.line(ctx, xl, y, xr, y, accent, 1, 6);
      }

      // ceiling beams
      for (let i = 1; i < 4; i++) {
        const t = Math.pow(i / 4, 1.6);
        const y = lerp(B.y, 0, t);
        const k = (y - VP.y) / (B.y - VP.y);
        const xl = VP.x + (B.x - VP.x) * k;
        const xr = VP.x + (B.x + B.w - VP.x) * k;
        N.line(ctx, xl, y, xr, y, C.dim, 1, 4);
      }

      // side wall vertical panels
      ['left', 'right'].forEach((side) => {
        for (let i = 1; i <= 4; i++) {
          const s = Math.pow(i / 5, 1.3);
          const a = N.wallPt(B, side, s, 0), b = N.wallPt(B, side, s, 1);
          N.line(ctx, a.x, a.y, b.x, b.y, C.dim, 1, 4);
        }
        // skirting line
        const a = N.wallPt(B, side, 0, 0.92), b = N.wallPt(B, side, 1, 0.92);
        N.line(ctx, a.x, a.y, b.x, b.y, C.dim, 1, 4);
      });

      // room edges
      const tl = { x: B.x, y: B.y }, tr = { x: B.x + B.w, y: B.y };
      [[tl, 'left'], [bl, 'left'], [tr, 'right'], [br, 'right']].forEach(([p, side]) => {
        const q = edgeX(p, side);
        N.line(ctx, p.x, p.y, q.x, q.y, color, 2);
      });
      N.rect(ctx, B.x, B.y, B.w, B.h, color, 2.5);
    },

    // Synthwave sun drawn only with horizontal scan lines
    sun(ctx, cx, cy, r, step = 3) {
      const cuts = [[0.56, 0.012], [0.64, 0.02], [0.72, 0.028], [0.8, 0.036], [0.88, 0.045], [0.95, 0.055]];
      ctx.save();
      ctx.shadowBlur = 0;
      for (let y = -r; y <= r; y += step) {
        const k = (y + r) / (2 * r);
        if (cuts.some(([c, w]) => Math.abs(k - c) < w)) continue;
        const hw = Math.sqrt(Math.max(0, r * r - y * y));
        const col = k < 0.5 ? mix('#fffb96', '#ff9e3d', k * 2) : mix('#ff9e3d', '#ff2a6d', (k - 0.5) * 2);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx - hw, cy + y);
        ctx.lineTo(cx + hw, cy + y);
        ctx.stroke();
      }
      ctx.restore();
      N.circle(ctx, cx, cy, r + 2, 'rgba(255,42,109,0.25)', 1, 30);
    },

    mountains(ctx, baseY, color, x0 = 0, x1 = W, seed = 1, amp = 1) {
      const pts = [];
      let rnd = seed * 9301;
      const rand = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280);
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const x = lerp(x0, x1, i / n);
        const hgt = (i % 2 ? 30 + rand() * 70 : 5 + rand() * 25) * amp;
        pts.push({ x, y: baseY - hgt });
      }
      N.shade(ctx, [{ x: x0, y: baseY }, ...pts, { x: x1, y: baseY }], 0.95);
      N.poly(ctx, pts, color, false, 2);
      for (let i = 1; i < pts.length - 1; i += 2) {
        N.line(ctx, pts[i].x, pts[i].y, pts[i - 1].x + (pts[i].x - pts[i - 1].x) * 0.4, baseY, color, 1, 4);
        N.line(ctx, pts[i].x, pts[i].y, pts[i].x + (pts[i + 1].x - pts[i].x) * 0.5, baseY, color, 1, 4);
      }
      N.line(ctx, x0, baseY, x1, baseY, color, 2);
    },

    // Infinite scrolling perspective grid (outdoor floor)
    grid(ctx, horizon, t, color, x0 = 0, x1 = W, vx = W / 2) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, horizon, x1 - x0, H - horizon);
      ctx.clip();
      for (let i = -24; i <= 24; i++) {
        const bx = vx + i * 70;
        N.line(ctx, vx + i * 4, horizon, bx + (bx - vx) * 1.5, H, color, 1, 6);
      }
      const n = 12;
      for (let j = 0; j < n; j++) {
        const p = ((j + t) % n) / n;
        const y = horizon + (H - horizon) * Math.pow(p, 2.4);
        N.line(ctx, x0, y, x1, y, color, 1, 6);
      }
      ctx.restore();
    },

    // Exit arrow used in every room
    exitArrow(ctx, hover, label = 'LOBBY') {
      const c = hover ? C.yellow : C.cyan;
      N.poly(ctx, [{ x: 30, y: 505 }, { x: 52, y: 488 }, { x: 52, y: 498 }, { x: 80, y: 498 }, { x: 80, y: 512 }, { x: 52, y: 512 }, { x: 52, y: 522 }], c, true, 2);
      N.text(ctx, label, 90, 506, c, 20);
    },

    // Small inventory icons, all line-drawn
    itemIcon(ctx, id, size) {
      ctx.save();
      ctx.scale(size / 64, size / 64);
      const card = (col) => {
        N.rect(ctx, 10, 18, 44, 28, col, 2);
        N.rect(ctx, 15, 25, 10, 8, col, 1.5);
        N.line(ctx, 30, 38, 48, 38, col, 1.5);
        N.line(ctx, 30, 26, 44, 26, col, 1);
      };
      switch (id) {
        case 'keycard_blue': card(C.blue); break;
        case 'keycard_green': card(C.green); break;
        case 'keycard_red': card(C.pink); break;
        case 'fuse':
          N.rect(ctx, 20, 24, 24, 16, C.orange, 2);
          N.rect(ctx, 12, 26, 8, 12, C.yellow, 2);
          N.rect(ctx, 44, 26, 8, 12, C.yellow, 2);
          N.line(ctx, 22, 32, 42, 32, C.orange, 1);
          break;
        case 'patch_cable':
          glow(ctx, C.cyan, 8);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(14, 18);
          ctx.bezierCurveTo(60, 10, 4, 54, 50, 46);
          ctx.stroke();
          N.rect(ctx, 8, 12, 10, 10, C.pink, 2);
          N.rect(ctx, 46, 42, 10, 10, C.pink, 2);
          break;
        case 'core_chip':
          N.rect(ctx, 20, 20, 24, 24, C.yellow, 2);
          N.rect(ctx, 27, 27, 10, 10, C.pink, 1.5);
          for (let i = 0; i < 4; i++) {
            const p = 23 + i * 6;
            N.line(ctx, p, 12, p, 20, C.yellow, 1.2);
            N.line(ctx, p, 44, p, 52, C.yellow, 1.2);
            N.line(ctx, 12, p, 20, p, C.yellow, 1.2);
            N.line(ctx, 44, p, 52, p, C.yellow, 1.2);
          }
          break;
      }
      ctx.restore();
    },
  };

  function hex(c) {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    const A = hex(a), B = hex(b);
    return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
  }
  N.mix = mix;

  CW.N = N;
})();
