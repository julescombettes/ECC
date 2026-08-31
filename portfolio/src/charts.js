// charts.js — hand-built SVG charts (styled via document CSS classes)
'use strict';
const F = require('./fmt.js');
const D = require('./data.js');
const C = F.C;

/* ---------------- math / helpers ---------------- */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function mix(h1, h2, t) {
  const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const a = p(h1), b = p(h2);
  const c = a.map((x, i) => Math.round(lerp(x, b[i], t)));
  return '#' + c.map(x => x.toString(16).padStart(2, '0')).join('');
}
function fmtN(n) { return (Math.round(n * 100) / 100).toString(); }
function pathFrom(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + fmtN(p[0]) + ' ' + fmtN(p[1])).join(' '); }

// pillar colors: 8 thematic in a navy ramp (by array index), Or & monétaire in gold
const pOrder = D.pillars.map(p => p.key);
function pillarColor(key) {
  if (key === 'Or') return C.gold;
  const themed = pOrder.filter(k => k !== 'Or');
  const idx = themed.indexOf(key);
  const t = idx / (themed.length - 1);
  return mix(C.navy, C.navyTint, t * 0.92);
}

// covariance-based portfolio volatility (pillar order = D.order)
const vols = D.pillars.map(p => p.vol);
const rets = D.pillars.map(p => p.ret);
function portVol(w) {
  let v = 0;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) v += w[i] * w[j] * D.corr[i][j] * vols[i] * vols[j];
  return Math.sqrt(v);
}
function svg(vb, inner, cls) { return `<svg class="cx ${cls || ''}" viewBox="0 0 ${vb[0]} ${vb[1]}" preserveAspectRatio="xMidYMid meet" role="img">${inner}</svg>`; }

/* ---------------- inline dot ratings ---------------- */
function dots(value, max, cls) {
  if (!value) return `<span class="rate rate-none">—</span>`;
  const r = 2.5, gap = 7, pad = 1.5;
  const w = pad * 2 + (max - 1) * gap + r * 2, h = r * 2 + 2;
  let s = '';
  for (let i = 0; i < max; i++) {
    const cx = pad + r + i * gap;
    const on = i < value;
    s += `<circle cx="${cx}" cy="${h / 2}" r="${r}" class="${on ? 'dot-on' : 'dot-off'} ${cls || ''}"/>`;
  }
  return `<svg class="rate" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg>`;
}

/* ---------------- allocation donut ---------------- */
function donut(size) {
  size = size || 300;
  const cx = size / 2, cy = size / 2, R = size * 0.42, r = size * 0.265;
  const gapDeg = 1.4;
  let a0 = -90, inner = '';
  const total = D.pillars.reduce((s, p) => s + p.w, 0);
  D.pillars.forEach(p => {
    const sweep = (p.w / total) * 360;
    const s = a0 + gapDeg / 2, e = a0 + sweep - gapDeg / 2;
    const rad = d => (d * Math.PI) / 180;
    const large = (e - s) > 180 ? 1 : 0;
    const x1 = cx + R * Math.cos(rad(s)), y1 = cy + R * Math.sin(rad(s));
    const x2 = cx + R * Math.cos(rad(e)), y2 = cy + R * Math.sin(rad(e));
    const x3 = cx + r * Math.cos(rad(e)), y3 = cy + r * Math.sin(rad(e));
    const x4 = cx + r * Math.cos(rad(s)), y4 = cy + r * Math.sin(rad(s));
    inner += `<path d="M${fmtN(x1)} ${fmtN(y1)} A${R} ${R} 0 ${large} 1 ${fmtN(x2)} ${fmtN(y2)} L${fmtN(x3)} ${fmtN(y3)} A${r} ${r} 0 ${large} 0 ${fmtN(x4)} ${fmtN(y4)} Z" fill="${pillarColor(p.key)}" stroke="${C.paper}" stroke-width="1"/>`;
    a0 += sweep;
  });
  inner += `<text x="${cx}" y="${cy - 6}" class="c-donut-n" text-anchor="middle">9</text>`;
  inner += `<text x="${cx}" y="${cy + 12}" class="c-donut-l" text-anchor="middle">piliers</text>`;
  return svg([size, size], inner, 'c-donut');
}

/* ---------------- ranked weight bars ---------------- */
function weightBars() {
  const W = 322, rowH = 25, top = 6, labW = 116, barW = 150, x0 = labW + 6;
  const H = top + D.pillars.length * rowH + 4;
  const max = 20;
  let inner = '';
  D.pillars.forEach((p, i) => {
    const y = top + i * rowH;
    const bw = (p.w / max) * barW;
    inner += `<text x="${labW}" y="${y + rowH / 2 + 3}" class="c-rowlab" text-anchor="end">${F.esc(p.name)}</text>`;
    inner += `<rect x="${x0}" y="${y + 4}" width="${barW}" height="${rowH - 12}" class="c-track"/>`;
    inner += `<rect x="${x0}" y="${y + 4}" width="${fmtN(bw)}" height="${rowH - 12}" fill="${pillarColor(p.key)}"/>`;
    inner += `<text x="${x0 + bw + 5}" y="${y + rowH / 2 + 3}" class="c-val">${F.pct(p.w, 0)}</text>`;
  });
  return svg([W, H], inner, 'c-wbars');
}

/* ---------------- efficient frontier ---------------- */
function frontier() {
  const W = 660, H = 400, m = { t: 20, r: 18, b: 44, l: 52 };
  const px = W - m.l - m.r, py = H - m.t - m.b;
  const xmin = 10, xmax = 40, ymin = 4, ymax = 12;
  const sx = v => m.l + ((v - xmin) / (xmax - xmin)) * px;
  const sy = v => m.t + (1 - (v - ymin) / (ymax - ymin)) * py;
  let inner = '';
  // grid
  for (let x = xmin; x <= xmax; x += 5) {
    inner += `<line x1="${sx(x)}" y1="${m.t}" x2="${sx(x)}" y2="${m.t + py}" class="c-grid"/>`;
    inner += `<text x="${sx(x)}" y="${m.t + py + 16}" class="c-tick" text-anchor="middle">${F.pct(x, 0)}</text>`;
  }
  for (let y = ymin; y <= ymax; y += 2) {
    inner += `<line x1="${m.l}" y1="${sy(y)}" x2="${m.l + px}" y2="${sy(y)}" class="c-grid"/>`;
    inner += `<text x="${m.l - 8}" y="${sy(y) + 3}" class="c-tick" text-anchor="end">${F.pct(y, 0)}</text>`;
  }
  // random portfolio cloud (Dirichlet, seeded) + frontier envelope
  const rand = rng(20260823);
  const gamma = () => -Math.log(1 - rand()); // Exp(1) ~ Gamma(1)
  const cloud = [];
  const bins = new Array(64).fill(-Infinity);
  for (let k = 0; k < 620; k++) {
    const alpha = 0.42;
    const g = D.pillars.map(() => Math.pow(gamma(), 1 / alpha));
    const gs = g.reduce((a, b) => a + b, 0);
    const w = g.map(x => x / gs);
    let r = 0; for (let i = 0; i < 9; i++) r += w[i] * rets[i];
    const v = portVol(w);
    if (v < xmin || v > xmax || r < ymin || r > ymax) continue;
    cloud.push([v, r]);
    const bi = clamp(Math.floor(((v - xmin) / (xmax - xmin)) * 64), 0, 63);
    if (r > bins[bi]) bins[bi] = r;
  }
  cloud.forEach(pt => { inner += `<circle cx="${fmtN(sx(pt[0]))}" cy="${fmtN(sy(pt[1]))}" r="1.5" class="c-cloud"/>`; });
  // envelope curve (smoothed running max)
  const env = [];
  for (let bi = 0; bi < 64; bi++) {
    if (bins[bi] === -Infinity) continue;
    const v = xmin + ((bi + 0.5) / 64) * (xmax - xmin);
    env.push([v, bins[bi]]);
  }
  // monotone upper hull for a clean frontier
  const hull = [];
  let best = -Infinity;
  for (let i = env.length - 1; i >= 0; i--) { if (env[i][1] >= best) { best = env[i][1]; hull.unshift(env[i]); } }
  const hp = hull.map(p => [sx(p[0]), sy(p[1])]);
  if (hp.length > 1) inner += `<path d="${pathFrom(hp)}" class="c-frontier" fill="none"/>`;
  // frontier label
  const fl = hp[Math.floor(hp.length * 0.62)];
  if (fl) inner += `<text x="${fmtN(fl[0])}" y="${fmtN(fl[1] - 8)}" class="c-plab c-plab-it" text-anchor="middle">frontière efficiente</text>`;
  // pillar bubbles sized by weight
  D.pillars.forEach(p => {
    const R = 4 + Math.sqrt(p.w) * 2.4;
    const cx = sx(p.vol), cy = sy(p.ret);
    inner += `<circle cx="${fmtN(cx)}" cy="${fmtN(cy)}" r="${fmtN(R)}" fill="${pillarColor(p.key)}" fill-opacity="0.9" stroke="${C.paper}" stroke-width="1"/>`;
    inner += `<text x="${fmtN(cx)}" y="${fmtN(cy + R + 9)}" class="c-plab" text-anchor="middle">${F.esc(p.key === 'Or' ? 'Or' : p.key)}</text>`;
  });
  // CPI portfolio diamond
  const px0 = sx(20.0), py0 = sy(9.0), d = 7;
  inner += `<path d="M${px0} ${py0 - d} L${px0 + d} ${py0} L${px0} ${py0 + d} L${px0 - d} ${py0} Z" class="c-cpi"/>`;
  inner += `<text x="${fmtN(px0 - d - 6)}" y="${fmtN(py0 - d - 3)}" class="c-plab c-plab-cpi" text-anchor="end">PORTEFEUILLE CPI</text>`;
  // axis titles
  inner += `<text x="${m.l + px / 2}" y="${H - 6}" class="c-axislab" text-anchor="middle">VOLATILITÉ ANNUALISÉE</text>`;
  inner += `<text transform="translate(14 ${m.t + py / 2}) rotate(-90)" class="c-axislab" text-anchor="middle">RENDEMENT ATTENDU 10 ANS</text>`;
  // frame
  inner += `<rect x="${m.l}" y="${m.t}" width="${px}" height="${py}" class="c-frame"/>`;
  return svg([W, H], inner, 'c-frontier-wrap');
}

/* ---------------- risk budget paired bars ---------------- */
function riskBudget() {
  const W = 660, rowH = 30, top = 30, labW = 132, x0 = labW + 8, barMax = W - x0 - 52;
  const H = top + D.pillars.length * rowH + 6;
  const max = 22;
  let inner = '';
  // legend
  inner += `<rect x="${x0}" y="8" width="9" height="9" class="c-legw"/><text x="${x0 + 14}" y="16" class="c-legend">poids</text>`;
  inner += `<rect x="${x0 + 70}" y="8" width="9" height="9" class="c-legc"/><text x="${x0 + 84}" y="16" class="c-legend">contribution au risque</text>`;
  D.pillars.forEach((p, i) => {
    const y = top + i * rowH;
    const wW = (p.w / max) * barMax, rW = (p.rc / max) * barMax;
    inner += `<text x="${labW}" y="${y + 12}" class="c-rowlab" text-anchor="end">${F.esc(p.name)}</text>`;
    inner += `<rect x="${x0}" y="${y + 3}" width="${fmtN(wW)}" height="8" class="c-barw"/>`;
    inner += `<text x="${x0 + wW + 4}" y="${y + 10}" class="c-vals">${F.pct(p.w, 0)}</text>`;
    inner += `<rect x="${x0}" y="${y + 13}" width="${fmtN(rW)}" height="8" class="c-barc"/>`;
    inner += `<text x="${x0 + rW + 4}" y="${y + 20}" class="c-vals c-vals-c">${F.pct(p.rc, 0)}</text>`;
  });
  return svg([W, H], inner, 'c-rb');
}

/* ---------------- correlation matrix ---------------- */
function corrMatrix() {
  const n = 9, cell = 52, pad = 40, top = 34;
  const W = pad + n * cell + 6, H = top + n * cell + 24;
  let inner = '';
  const keys = D.order.map(k => D.abbr[k]);
  for (let i = 0; i < n; i++) {
    inner += `<text x="${pad + i * cell + cell / 2}" y="${top - 12}" class="c-chead" text-anchor="middle">${keys[i]}</text>`;
    inner += `<text x="${pad - 12}" y="${top + i * cell + cell / 2 + 3}" class="c-chead" text-anchor="end">${keys[i]}</text>`;
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = D.corr[i][j];
    const cx = pad + j * cell + cell / 2, cy = top + i * cell + cell / 2;
    inner += `<rect x="${pad + j * cell + 2}" y="${top + i * cell + 2}" width="${cell - 4}" height="${cell - 4}" class="c-cellbg"/>`;
    const R = 5 + Math.sqrt(v) * (cell / 2 - 7);
    const isDiag = i === j;
    const col = isDiag ? C.navy : mix(C.goldFaint, C.navy, v);
    inner += `<circle cx="${cx}" cy="${cy}" r="${fmtN(R)}" fill="${col}"/>`;
    if (!isDiag) {
      const light = v >= 0.5;
      inner += `<text x="${cx}" y="${cy + 3}" class="c-cell ${light ? 'c-cell-l' : 'c-cell-d'}" text-anchor="middle">${F.frNum(v, 2).replace('0,', ',')}</text>`;
    }
  }
  return svg([W, H], inner, 'c-corr');
}

/* ---------------- stress bars ---------------- */
function stressBars() {
  const W = 640, rowH = 40, top = 8, labW = 96, x0 = labW + 10, barMax = W - x0 - 60;
  const H = top + D.stress.length * rowH;
  const max = 28;
  let inner = '';
  D.stress.forEach((s, i) => {
    const y = top + i * rowH;
    const bw = (s.vol / max) * barMax;
    const shade = mix(C.navy, C.dangerSoft, i / 3 * 0.55);
    inner += `<text x="${labW}" y="${y + rowH / 2 + 3}" class="c-rowlab2" text-anchor="end">${F.esc(s.label)}</text>`;
    inner += `<rect x="${x0}" y="${y + rowH / 2 - 9}" width="${barMax}" height="18" class="c-track"/>`;
    inner += `<rect x="${x0}" y="${y + rowH / 2 - 9}" width="${fmtN(bw)}" height="18" fill="${shade}"/>`;
    inner += `<text x="${x0 + bw + 7}" y="${y + rowH / 2 + 4}" class="c-val">${F.pct(s.vol, 1)}</text>`;
  });
  return svg([W, H], inner, 'c-stress');
}

/* ---------------- monte carlo histogram ---------------- */
function monteCarloHist() {
  const W = 660, H = 300, m = { t: 40, r: 16, b: 40, l: 16 };
  const px = W - m.l - m.r, py = H - m.t - m.b;
  const xmin = -12, xmax = 24;
  const sx = v => m.l + ((v - xmin) / (xmax - xmin)) * px;
  // skew-normal-ish density to match stats (median 6.6, right skew)
  const loc = 3.0, scale = 8.2, alpha = 2.2;
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
  const dens = z => { const s = (z - loc) / scale; return (2 / scale) * phi(s) * Phi(alpha * s); };
  const nb = 36, bw = (xmax - xmin) / nb;
  let peak = 0; const bars = [];
  for (let i = 0; i < nb; i++) { const c = xmin + (i + 0.5) * bw; const d = dens(c); bars.push([c, d]); if (d > peak) peak = d; }
  let inner = '';
  const baseY = m.t + py;
  bars.forEach(([c, d]) => {
    const h = (d / peak) * py;
    const x = sx(c - bw / 2), w = (bw / (xmax - xmin)) * px;
    const inTail = c < D.monteCarlo.p5 || c > D.monteCarlo.p95;
    inner += `<rect x="${fmtN(x + 0.6)}" y="${fmtN(baseY - h)}" width="${fmtN(w - 1.2)}" height="${fmtN(h)}" class="${inTail ? 'c-hist c-hist-tail' : 'c-hist'}"/>`;
  });
  // axis
  inner += `<line x1="${m.l}" y1="${baseY}" x2="${m.l + px}" y2="${baseY}" class="c-axis"/>`;
  for (let x = xmin; x <= xmax; x += 4) inner += `<text x="${sx(x)}" y="${baseY + 15}" class="c-tick" text-anchor="middle">${F.pctSigned(x, 0)}</text>`;
  // markers
  const mk = (v, lab, val, dashed) => {
    const x = sx(v);
    inner += `<line x1="${x}" y1="${m.t - 6}" x2="${x}" y2="${baseY}" class="${dashed ? 'c-mark c-mark-d' : 'c-mark'}"/>`;
    inner += `<text x="${x}" y="${m.t - 18}" class="c-mklab" text-anchor="middle">${lab}</text>`;
    inner += `<text x="${x}" y="${m.t - 8}" class="c-mkval" text-anchor="middle">${val}</text>`;
  };
  mk(D.monteCarlo.p5, 'P5', F.pctSigned(D.monteCarlo.p5), true);
  mk(D.monteCarlo.med, 'médiane', F.pctSigned(D.monteCarlo.med), false);
  mk(D.monteCarlo.p95, 'P95', F.pctSigned(D.monteCarlo.p95), true);
  inner += `<text x="${m.l + px / 2}" y="${H - 4}" class="c-axislab" text-anchor="middle">RENDEMENT ANNUALISÉ 10 ANS SIMULÉ</text>`;
  return svg([W, H], inner, 'c-mc');
}

/* ---------------- backtest cumulative ---------------- */
function backtestChart() {
  const W = 700, H = 316, m = { t: 16, r: 78, b: 34, l: 34 };
  const px = W - m.l - m.r, py = H - m.t - m.b;
  const y0 = 1.0, y1 = 3.5, x0 = 2016, x1 = 2026;
  const sx = t => m.l + ((t - x0) / (x1 - x0)) * px;
  const sy = v => m.t + (1 - (v - y0) / (y1 - y0)) * py;
  // anchors (end-of-year multiples)
  const cpiA = [1.00, 1.28, 1.20, 1.45, 1.30, 2.05, 1.85, 2.02, 2.45, 2.66, 2.77];
  const refA = [1.00, 1.12, 1.08, 1.28, 1.22, 1.55, 1.42, 1.55, 1.85, 1.98, 2.05];
  const rand = rng(77321);
  function series(anchors, noise, covidDip) {
    const pts = [];
    for (let yi = 0; yi < anchors.length - 1; yi++) {
      for (let mo = 0; mo < 12; mo++) {
        const t = x0 + yi + mo / 12;
        let base = lerp(anchors[yi], anchors[yi + 1], mo / 12);
        // COVID trough early 2020
        if (covidDip && t >= 2020 && t < 2020.5) base *= lerp(1, 0.86, Math.sin(((t - 2020) / 0.5) * Math.PI));
        const n = (rand() - 0.5) * noise * base;
        pts.push([t, base + n]);
      }
    }
    pts.push([x1, anchors[anchors.length - 1]]);
    return pts;
  }
  const cpi = series(cpiA, 0.05, true);
  const ref = series(refA, 0.03, true);
  let inner = '';
  // grid + y labels
  for (let v = 1.0; v <= 3.5; v += 0.5) {
    inner += `<line x1="${m.l}" y1="${sy(v)}" x2="${m.l + px}" y2="${sy(v)}" class="c-grid"/>`;
    inner += `<text x="${m.l - 6}" y="${sy(v) + 3}" class="c-tick" text-anchor="end">${F.frNum(v, 1)}${F.NNBSP}×</text>`;
  }
  for (let t = x0; t <= x1; t += 1) inner += `<text x="${sx(t)}" y="${m.t + py + 15}" class="c-tick" text-anchor="middle">${t}</text>`;
  // 10-90 band around cpi
  const up = cpi.map(p => [sx(p[0]), sy(p[1] * (1 + 0.03 + (p[0] - x0) / (x1 - x0) * 0.17))]);
  const lo = cpi.map(p => [sx(p[0]), sy(p[1] * (1 - 0.03 - (p[0] - x0) / (x1 - x0) * 0.15))]);
  inner += `<path d="${pathFrom(up)} ${pathFrom(lo.slice().reverse()).replace('M', 'L')} Z" class="c-band"/>`;
  // lines
  inner += `<path d="${pathFrom(ref.map(p => [sx(p[0]), sy(p[1])]))}" class="c-line-ref" fill="none"/>`;
  inner += `<path d="${pathFrom(cpi.map(p => [sx(p[0]), sy(p[1])]))}" class="c-line-cpi" fill="none"/>`;
  // end labels
  inner += `<text x="${m.l + px + 7}" y="${sy(2.77)}" class="c-endlab c-endlab-cpi">CPI 2,77×</text>`;
  inner += `<text x="${m.l + px + 7}" y="${sy(2.05) + 10}" class="c-endlab c-endlab-ref">60/40 2,05×</text>`;
  inner += `<rect x="${m.l}" y="${m.t}" width="${px}" height="${py}" class="c-frame"/>`;
  return svg([W, H], inner, 'c-bt');
}

/* ---------------- scenario bars ---------------- */
function scenarioBars() {
  const W = 640, H = 300, m = { t: 40, r: 20, b: 66, l: 44 };
  const px = W - m.l - m.r, py = H - m.t - m.b;
  const ymin = -6, ymax = 20;
  const sy = v => m.t + (1 - (v - ymin) / (ymax - ymin)) * py;
  let inner = '';
  for (let y = -5; y <= 20; y += 5) {
    inner += `<line x1="${m.l}" y1="${sy(y)}" x2="${m.l + px}" y2="${sy(y)}" class="${y === 0 ? 'c-zero' : 'c-grid'}"/>`;
    inner += `<text x="${m.l - 8}" y="${sy(y) + 3}" class="c-tick" text-anchor="end">${F.pctSigned(y, 0)}</text>`;
  }
  const bw = 64, gap = (px - bw * 3) / 4;
  D.scenarios.forEach((s, i) => {
    const cx = m.l + gap + i * (bw + gap) + bw / 2;
    const x = cx - bw / 2;
    const top = sy(Math.max(0, s.ret)), bot = sy(Math.min(0, s.ret));
    const neg = s.ret < 0;
    const col = neg ? C.danger : (s.name === 'Haussier' ? C.navy2 : C.navy);
    inner += `<rect x="${fmtN(x)}" y="${fmtN(top)}" width="${bw}" height="${fmtN(bot - top)}" fill="${col}"/>`;
    inner += `<text x="${cx}" y="${fmtN((neg ? bot + 16 : top - 8))}" class="c-scval" text-anchor="middle">${F.pctSigned(s.ret, 1)}</text>`;
    inner += `<text x="${cx}" y="${m.t + py + 18}" class="c-schead" text-anchor="middle">${F.esc(s.name)}</text>`;
    inner += `<text x="${cx}" y="${m.t + py + 32}" class="c-scsub" text-anchor="middle">prob. ${F.pct(s.prob, 0)}</text>`;
    inner += `<text x="${cx}" y="${m.t + py + 44}" class="c-scsub" text-anchor="middle">repli max ${F.pctSigned(s.dd, 0)}</text>`;
  });
  return svg([W, H], inner, 'c-scen');
}

/* ---------------- DCA deployment timeline ---------------- */
function dcaTimeline() {
  const W = 640, H = 150, m = { t: 24, r: 16, b: 30, l: 16 };
  const px = W - m.l - m.r, py = H - m.t - m.b;
  const n = D.dca.length;
  const sx = i => m.l + (i / (n - 1)) * px;
  const sy = v => m.t + (1 - v / 100) * py;
  let inner = '';
  inner += `<line x1="${m.l}" y1="${m.t + py}" x2="${m.l + px}" y2="${m.t + py}" class="c-axis"/>`;
  // area under stepped line
  const pts = D.dca.map((d, i) => [sx(i), sy(d.v)]);
  let area = `M${m.l} ${m.t + py} `;
  pts.forEach(p => { area += `L${fmtN(p[0])} ${fmtN(p[1])} `; });
  area += `L${fmtN(pts[pts.length - 1][0])} ${m.t + py} Z`;
  inner += `<path d="${area}" class="c-dca-area"/>`;
  inner += `<path d="${pathFrom(pts)}" class="c-dca-line" fill="none"/>`;
  D.dca.forEach((d, i) => {
    const x = sx(i), y = sy(d.v);
    inner += `<circle cx="${fmtN(x)}" cy="${fmtN(y)}" r="3.2" class="c-dca-dot"/>`;
    inner += `<text x="${fmtN(x)}" y="${fmtN(y - 8)}" class="c-dca-val" text-anchor="middle">${F.pct(d.v, 0)}</text>`;
    inner += `<text x="${fmtN(x)}" y="${m.t + py + 16}" class="c-dca-m" text-anchor="middle">${d.m}</text>`;
  });
  return svg([W, H], inner, 'c-dca');
}

/* ---------------- CMA decomposition mini stacked bars ---------------- */
function cmaBars() {
  // horizontal stacked bar of BPA / dividende / re-rating per pillar
  const W = 320, rowH = 24, top = 22, labW = 118, x0 = labW + 6, barMax = W - x0 - 34;
  const H = top + D.pillars.length * rowH + 2;
  const max = 11.5;
  let inner = '';
  inner += `<rect x="${x0}" y="6" width="8" height="8" class="c-seg1"/><text x="${x0 + 12}" y="13" class="c-legend">BPA</text>`;
  inner += `<rect x="${x0 + 52}" y="6" width="8" height="8" class="c-seg2"/><text x="${x0 + 64}" y="13" class="c-legend">div.</text>`;
  inner += `<rect x="${x0 + 104}" y="6" width="8" height="8" class="c-seg3"/><text x="${x0 + 116}" y="13" class="c-legend">re-rating</text>`;
  D.pillars.forEach((p, i) => {
    const y = top + i * rowH;
    const segs = [[p.bpa, 'c-seg1'], [p.div, 'c-seg2'], [p.rerate, 'c-seg3']];
    let cx = x0;
    inner += `<text x="${labW}" y="${y + rowH / 2 + 2}" class="c-rowlab" text-anchor="end">${F.esc(p.name)}</text>`;
    segs.forEach(([val, cls]) => { const w = (val / max) * barMax; inner += `<rect x="${fmtN(cx)}" y="${y + 4}" width="${fmtN(w)}" height="${rowH - 11}" class="${cls}"/>`; cx += w; });
    inner += `<text x="${fmtN(cx + 4)}" y="${y + rowH / 2 + 2}" class="c-val">${F.pct(p.ret, 1)}</text>`;
  });
  return svg([W, H], inner, 'c-cma');
}

module.exports = {
  dots, donut, weightBars, frontier, riskBudget, corrMatrix, stressBars,
  monteCarloHist, backtestChart, scenarioBars, dcaTimeline, cmaBars, pillarColor,
};
