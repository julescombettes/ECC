// build.js — assemble the print-ready HTML document
'use strict';
const fs = require('fs');
const path = require('path');
const F = require('./fmt.js');
const D = require('./data.js');
const CH = require('./charts.js');
const C = F.C;
const { pct, pctSigned, ratio, frNum, esc, signed } = F;

/* ============================ FONTS ============================ */
const FONT_DIR = path.join(__dirname, '..', 'fonts');
const faces = [
  ['IBM Plex Serif', 400, 'normal', 'serif-400.woff2'],
  ['IBM Plex Serif', 400, 'italic', 'serif-400i.woff2'],
  ['IBM Plex Serif', 500, 'normal', 'serif-500.woff2'],
  ['IBM Plex Serif', 600, 'normal', 'serif-600.woff2'],
  ['IBM Plex Serif', 700, 'normal', 'serif-700.woff2'],
  ['IBM Plex Sans', 300, 'normal', 'sans-300.woff2'],
  ['IBM Plex Sans', 400, 'normal', 'sans-400.woff2'],
  ['IBM Plex Sans', 400, 'italic', 'sans-400i.woff2'],
  ['IBM Plex Sans', 500, 'normal', 'sans-500.woff2'],
  ['IBM Plex Sans', 600, 'normal', 'sans-600.woff2'],
  ['IBM Plex Sans', 700, 'normal', 'sans-700.woff2'],
  ['IBM Plex Mono', 400, 'normal', 'mono-400.woff2'],
  ['IBM Plex Mono', 500, 'normal', 'mono-500.woff2'],
  ['IBM Plex Mono', 600, 'normal', 'mono-600.woff2'],
];
function fontFaceCss() {
  return faces.map(([fam, w, style, file]) => {
    const b64 = fs.readFileSync(path.join(FONT_DIR, file)).toString('base64');
    return `@font-face{font-family:'${fam}';font-style:${style};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2');}`;
  }).join('\n');
}

/* ============================ CSS ============================ */
function css() {
  return `
:root{
  --paper:${C.paper};--paperEdge:${C.paperEdge};--ink:${C.ink};--inkSoft:${C.inkSoft};
  --muted:${C.muted};--faint:${C.faint};--hair:${C.hair};--hairSoft:${C.hairSoft};
  --hairStrong:${C.hairStrong};--navy:${C.navy};--navy2:${C.navy2};--navyTint:${C.navyTint};
  --gold:${C.gold};--goldSoft:${C.goldSoft};--goldFaint:${C.goldFaint};--danger:${C.danger};
  --serif:'IBM Plex Serif',Georgia,'Times New Roman',serif;
  --sans:'IBM Plex Sans','Helvetica Neue',Arial,sans-serif;
  --mono:'IBM Plex Mono','DejaVu Sans Mono',monospace;
}
*{box-sizing:border-box;}
html,body{margin:0;padding:0;}
body{background:#6b6f76;font-family:var(--sans);color:var(--ink);-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision;}
.page{position:relative;width:210mm;height:297mm;background:var(--paper);overflow:hidden;
  padding:13mm 16mm 11mm;display:flex;flex-direction:column;}
@media screen{ .page{margin:10mm auto;box-shadow:0 2px 24px rgba(0,0,0,.35);} }
.num,.mono{font-variant-numeric:tabular-nums;}
.mono{font-family:var(--mono);}

/* ---- running head / foot ---- */
.rhead{display:flex;justify-content:space-between;align-items:baseline;
  padding-bottom:6px;border-bottom:.8px solid var(--ink);margin-bottom:0;}
.rhead .rh-l{display:flex;align-items:baseline;gap:9px;}
.rh-mono{font:700 11px var(--sans);letter-spacing:.14em;color:var(--navy);}
.rh-house{font:500 8.5px var(--sans);letter-spacing:.09em;text-transform:uppercase;color:var(--faint);}
.rh-r{font:400 9px var(--sans);letter-spacing:.05em;color:var(--faint);}
.rfoot{display:flex;justify-content:space-between;align-items:baseline;margin-top:auto;
  padding-top:6px;border-top:.6px solid var(--hair);}
.rf-l{font:400 7.6px var(--sans);letter-spacing:.02em;color:var(--faint);}
.rf-r{font:500 8px var(--mono);letter-spacing:.03em;color:var(--muted);}
.pbody{flex:1 1 auto;padding-top:9mm;min-height:0;}

/* ---- section head ---- */
.shead{margin-bottom:7mm;}
.skicker{font:600 9.5px var(--sans);letter-spacing:.13em;text-transform:uppercase;color:var(--navy);display:flex;align-items:center;gap:7px;margin-bottom:5px;}
.skicker .snum{color:var(--gold);}
.skicker .sdot{color:var(--hairStrong);}
.stitle{font:600 21px/1.14 var(--serif);color:var(--ink);margin:0;letter-spacing:-.01em;}
.stitle .lead-rule{}
.sdek{font:400 11.4px/1.55 var(--sans);color:var(--inkSoft);margin:8px 0 0;max-width:none;}
.shead-rule{height:2px;background:var(--navy);width:34px;margin:9px 0 0;}

/* ---- generic blocks ---- */
h3.block{font:600 11px var(--sans);letter-spacing:.02em;color:var(--ink);margin:7mm 0 3mm;text-transform:none;}
p.body{font:400 11.4px/1.6 var(--sans);color:var(--inkSoft);margin:0 0 3mm;}
.lead{font:400 12px/1.62 var(--sans);color:var(--inkSoft);margin:0 0 5mm;}
.small{font-size:10.6px;}
.mut{color:var(--muted);}

/* ---- KPI band ---- */
.kpis{display:flex;border-top:1px solid var(--hairStrong);border-bottom:1px solid var(--hairStrong);}
.kpis.plain{border:none;}
.kpi{flex:1;padding:9px 14px;border-left:1px solid var(--hair);}
.kpi:first-child{border-left:none;padding-left:2px;}
.kpi .kv{font:600 27px/1 var(--serif);color:var(--ink);letter-spacing:-.01em;font-variant-numeric:tabular-nums;}
.kpi .kv.neg{color:var(--danger);}
.kpi .kl{font:400 9px/1.35 var(--sans);letter-spacing:.03em;color:var(--muted);margin-top:6px;text-transform:uppercase;}
.kband-title{font:600 9.5px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:0 0 8px;}

/* ---- callout (Lecture / Verdict / Message) ---- */
.callout{border-left:2px solid var(--gold);padding:2px 0 2px 13px;margin:5mm 0 0;}
.callout .co-t{font:600 9px var(--sans);letter-spacing:.11em;text-transform:uppercase;color:var(--gold);margin-bottom:4px;}
.callout p{font:400 11px/1.58 var(--sans);color:var(--inkSoft);margin:0;}
.foot{font:400 9.4px/1.5 var(--sans);color:var(--faint);margin:5mm 0 0;}
.foot .fref{color:var(--muted);font-weight:500;}

/* ---- tables ---- */
table.tbl{width:100%;border-collapse:collapse;}
table.tbl th{font:600 9px var(--sans);letter-spacing:.045em;text-transform:uppercase;color:var(--muted);
  text-align:left;padding:8px 9px;border-bottom:1px solid var(--ink);vertical-align:bottom;}
table.tbl td{font:400 11.2px/1.42 var(--sans);color:var(--inkSoft);padding:7px 9px;border-bottom:1px solid var(--hair);vertical-align:top;}
table.tbl td.name,table.tbl td.k{color:var(--ink);font-weight:600;}
table.tbl td.num,table.tbl th.num{font-family:var(--mono);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap;color:var(--ink);}
table.tbl th.num{color:var(--muted);}
table.tbl td.numsoft{font-family:var(--mono);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap;color:var(--muted);}
table.tbl td.pos{color:var(--ink);} table.tbl td.neg{color:var(--danger);}
table.tbl tr.total td{border-top:1.4px solid var(--navy);border-bottom:none;color:var(--ink);font-weight:700;padding-top:9px;}
table.tbl tr.total td.name{font-weight:700;}
table.tbl.dense td{padding:5px 8px;font-size:10.6px;}
table.tbl.dense th{padding:6px 8px;}
.tbl-note{font:400 10.4px/1.45 var(--sans);color:var(--muted);}
.tbl-note b{color:var(--inkSoft);font-weight:600;}
.cellrate{display:flex;justify-content:center;}
td.center{text-align:center;}
.bias{display:inline-flex;align-items:center;gap:5px;font-weight:500;color:var(--inkSoft);white-space:nowrap;}
.bias .ar{font-size:10px;line-height:1;}
.bias.up .ar{color:var(--navy2);} .bias.down .ar{color:var(--danger);} .bias.flat .ar{color:var(--muted);}

/* pillar header row inside grid */
tr.prow td{background:var(--paperEdge);border-bottom:1px solid var(--hairStrong);border-top:1px solid var(--hairStrong);}
tr.prow td.name{font:600 11.5px var(--sans);color:var(--navy);}
tr.pnote td{padding-top:3px;padding-bottom:8px;border-bottom:1px solid var(--hair);}
tr.pnote .pn{font:400 10px/1.45 var(--sans);color:var(--muted);font-style:italic;}
tr.line td.name{font-weight:500;padding-left:20px;}
tr.line td.tk{font-family:var(--mono);color:var(--muted);font-size:10px;}

/* ---- rating dots ---- */
.rate{vertical-align:middle;}
.dot-on{fill:var(--navy);} .dot-off{fill:none;stroke:var(--hairStrong);stroke-width:1;}
.rate-none{color:var(--faint);}
.rate.risk .dot-on{fill:var(--gold);}

/* ---- figure / chart wrapper ---- */
figure.fig{margin:0;}
figure.fig .fig-cap{font:400 9.4px/1.45 var(--sans);color:var(--faint);margin-top:7px;text-align:left;}
svg.cx{display:block;width:100%;height:auto;}

/* ---- chart element classes ---- */
.c-grid{stroke:var(--hairSoft);stroke-width:1;}
.c-axis{stroke:var(--faint);stroke-width:1;}
.c-frame{fill:none;stroke:var(--hair);stroke-width:1;}
.c-zero{stroke:var(--muted);stroke-width:1;}
.c-tick{font:400 8.4px var(--mono);fill:var(--muted);font-variant-numeric:tabular-nums;}
.c-axislab{font:600 8px var(--sans);letter-spacing:.11em;fill:var(--muted);}
.c-plab{font:400 8.6px var(--sans);fill:var(--muted);}
.c-plab-it{font-style:italic;fill:var(--faint);}
.c-plab-cpi{font:700 8.6px var(--sans);letter-spacing:.03em;fill:var(--navy);}
.c-val{font:600 9.5px var(--mono);fill:var(--ink);font-variant-numeric:tabular-nums;}
.c-vals{font:500 8.4px var(--mono);fill:var(--muted);font-variant-numeric:tabular-nums;}
.c-vals-c{fill:var(--navy);font-weight:600;}
.c-rowlab{font:500 9.6px var(--sans);fill:var(--inkSoft);}
.c-rowlab2{font:600 9.6px var(--sans);fill:var(--inkSoft);}
.c-legend{font:400 8.6px var(--sans);fill:var(--muted);}
.c-cloud{fill:var(--navyTint);fill-opacity:.28;}
.c-frontier{stroke:var(--navy);stroke-width:1.4;stroke-dasharray:none;opacity:.75;}
.c-cpi{fill:var(--gold);stroke:var(--paper);stroke-width:1.2;}
.c-track{fill:var(--paperEdge);}
.c-barw{fill:var(--navyTint);opacity:.55;}
.c-barc{fill:var(--navy);}
.c-legw{fill:var(--navyTint);opacity:.55;} .c-legc{fill:var(--navy);}
.c-cellbg{fill:none;}
.c-chead{font:600 9px var(--sans);letter-spacing:.02em;fill:var(--muted);}
.c-cell{font:500 8px var(--mono);font-variant-numeric:tabular-nums;}
.c-cell-l{fill:#fff;} .c-cell-d{fill:var(--inkSoft);}
.c-hist{fill:var(--navy);opacity:.82;} .c-hist-tail{fill:var(--navyTint);opacity:.7;}
.c-mark{stroke:var(--ink);stroke-width:1.1;} .c-mark-d{stroke:var(--muted);stroke-dasharray:3 2.5;stroke-width:1;}
.c-mklab{font:400 8px var(--sans);fill:var(--muted);}
.c-mkval{font:700 9px var(--mono);fill:var(--ink);font-variant-numeric:tabular-nums;}
.c-band{fill:var(--navyTint);opacity:.16;}
.c-line-cpi{stroke:var(--navy);stroke-width:1.8;stroke-linejoin:round;}
.c-line-ref{stroke:var(--muted);stroke-width:1.2;stroke-dasharray:3.5 2.5;stroke-linejoin:round;}
.c-endlab{font:600 8.6px var(--sans);}
.c-endlab-cpi{fill:var(--navy);} .c-endlab-ref{fill:var(--muted);}
.c-scval{font:700 12px var(--serif);fill:var(--ink);font-variant-numeric:tabular-nums;}
.c-schead{font:600 10px var(--sans);fill:var(--ink);}
.c-scsub{font:400 8.4px var(--sans);fill:var(--muted);}
.c-dca-area{fill:var(--navy);opacity:.08;} .c-dca-line{stroke:var(--navy);stroke-width:1.6;}
.c-dca-dot{fill:var(--navy);stroke:var(--paper);stroke-width:1.4;}
.c-dca-val{font:700 9px var(--mono);fill:var(--navy);font-variant-numeric:tabular-nums;}
.c-dca-m{font:500 8.6px var(--mono);fill:var(--muted);}
.c-seg1{fill:var(--navy);} .c-seg2{fill:var(--navy2);opacity:.72;} .c-seg3{fill:var(--goldSoft);}
.c-donut path{}
.c-donut-n{font:600 30px var(--serif);fill:var(--navy);} .c-donut-l{font:400 10px var(--sans);letter-spacing:.06em;fill:var(--muted);text-transform:uppercase;}
.c-wbars .c-rowlab,.c-cma .c-rowlab{font-size:9px;}

/* ---- cover ---- */
.cover{padding:0;}
.cover .cov-inner{flex:1;display:flex;flex-direction:column;padding:16mm 18mm 13mm;}
.cov-top{display:flex;justify-content:space-between;align-items:center;padding-bottom:9px;border-bottom:.8px solid var(--ink);}
.cov-brand{display:flex;align-items:center;gap:11px;}
.cov-mono{font:700 15px var(--sans);letter-spacing:.16em;color:var(--navy);}
.cov-house{font:500 9.5px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);}
.cov-meta{font:400 9px var(--mono);letter-spacing:.04em;color:var(--faint);text-align:right;}
.cov-key{height:2px;background:var(--gold);width:100%;margin-top:0;}
.cov-mid{margin-top:20mm;display:grid;grid-template-columns:1fr auto;gap:12mm;align-items:start;}
.cov-eyebrow{font:600 10px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:12px;}
.cov-title{font:600 40px/1.05 var(--serif);color:var(--ink);letter-spacing:-.015em;margin:0;}
.cov-sub{font:400 15px/1.4 var(--serif);font-style:italic;color:var(--navy);margin:14px 0 0;}
.cov-lead{font:400 11.6px/1.66 var(--sans);color:var(--inkSoft);margin:16px 0 0;max-width:112mm;}
.cov-donut{width:52mm;}
.cov-donut .dleg{margin-top:6px;display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;}
.cov-donut .dleg .li{display:flex;align-items:center;gap:5px;font:400 8.2px var(--sans);color:var(--muted);}
.cov-donut .dleg .sw{width:8px;height:8px;border-radius:1px;flex:none;}
.cov-modules{display:flex;border-top:1px solid var(--hair);border-bottom:1px solid var(--hair);margin-top:auto;}
.cov-modules .cm{flex:1;padding:11px 15px;border-left:1px solid var(--hairSoft);}
.cov-modules .cm:first-child{border-left:none;padding-left:2px;}
.cov-modules .cmk{font:600 8.4px var(--sans);letter-spacing:.09em;text-transform:uppercase;color:var(--navy);display:flex;align-items:center;gap:7px;}
.cov-modules .cmk::before{content:'';display:inline-block;width:11px;height:2px;background:var(--gold);flex:none;}
.cov-modules .cms{font:400 9px/1.4 var(--sans);color:var(--muted);margin-top:5px;}
.cov-kpis{margin-top:11mm;}
.cov-ktitle{font:600 9px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:9px;}
.cov-foot{margin-top:11mm;border-top:.6px solid var(--hair);padding-top:8px;}
.cov-foot .cf1{font:400 9.6px/1.5 var(--sans);color:var(--muted);}
.cov-foot .cf2{font:400 8.6px/1.5 var(--sans);color:var(--faint);margin-top:5px;}
.cov-conf{display:inline-block;font:600 8px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--danger);border:1px solid var(--danger);border-radius:2px;padding:2px 7px;margin-top:10px;}

/* ---- TOC ---- */
.toc-list{column-count:1;}
.toc-row{display:grid;grid-template-columns:26px 1fr auto;gap:10px;align-items:baseline;
  padding:6.5px 0;border-bottom:1px solid var(--hairSoft);}
.toc-row .tn{font:600 10px var(--mono);color:var(--gold);}
.toc-row .tt{font:500 11.4px var(--sans);color:var(--ink);}
.toc-row .td{font:400 10px var(--sans);color:var(--faint);}
.toc-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 16mm;}

/* two-col helper */
.cols2{display:grid;grid-template-columns:1fr 1fr;gap:0 12mm;align-items:start;}
.cols-40-60{display:grid;grid-template-columns:44% 1fr;gap:0 12mm;align-items:start;}
.cols-60-40{display:grid;grid-template-columns:1fr 40%;gap:0 12mm;align-items:start;}
.stack>*+*{margin-top:4mm;}

@page{size:210mm 297mm;margin:0;}
@media print{ body{background:#fff;} .page{margin:0;box-shadow:none;page-break-after:always;} .page:last-child{page-break-after:auto;} }
`;
}

/* ============================ COMPONENTS ============================ */
function shead(n, kicker, title, dek) {
  const kick = n
    ? `<span class="snum">${n}</span><span class="sdot">·</span>${esc(kicker)}`
    : esc(kicker);
  return `<div class="shead">
    <div class="skicker">${kick}</div>
    <h2 class="stitle">${title}</h2>
    <div class="shead-rule"></div>
    ${dek ? `<p class="sdek">${dek}</p>` : ''}
  </div>`;
}
function kpiBand(items, title, plain) {
  const cells = items.map(it => `<div class="kpi"><div class="kv ${it.neg ? 'neg' : ''}">${it.v}</div><div class="kl">${esc(it.l)}</div></div>`).join('');
  return `${title ? `<div class="kband-title">${esc(title)}</div>` : ''}<div class="kpis ${plain ? 'plain' : ''}">${cells}</div>`;
}
function callout(t, html) { return `<div class="callout"><div class="co-t">${esc(t)}</div><p>${html}</p></div>`; }
function fig(svg, cap) { return `<figure class="fig">${svg}${cap ? `<figcaption class="fig-cap">${cap}</figcaption>` : ''}</figure>`; }
function foot(html) { return `<p class="foot">${html}</p>`; }
function biasTag(b) {
  const up = b === 'Surpondérer', down = b === 'Sous-pondérer';
  const cls = up ? 'up' : down ? 'down' : 'flat';
  const ar = up ? '▲' : down ? '▼' : '—';
  return `<span class="bias ${cls}"><span class="ar">${ar}</span>${esc(b)}</span>`;
}

/* ============================ PAGES ============================ */
const pages = [];

/* ---- COVER ---- */
(() => {
  const dleg = D.pillars.map(p => `<div class="li"><span class="sw" style="background:${CH.pillarColor(p.key)}"></span>${esc(p.name)} ${pct(p.w, 0)}</div>`).join('');
  const body = `<div class="cov-inner">
    <div class="cov-top">
      <div class="cov-brand"><span class="cov-mono">CPI</span><span class="cov-house">Combettes Private Invest</span></div>
      <div class="cov-meta">NOTE STRATÉGIQUE · EUR<br>${esc(D.meta.date)}</div>
    </div>
    <div class="cov-key"></div>
    <div class="cov-mid">
      <div>
        <div class="cov-eyebrow">Allocation d'actifs · horizon 10 ans</div>
        <h1 class="cov-title">Note d'allocation<br>stratégique</h1>
        <div class="cov-sub">Portefeuille thématique — goulots d'étranglement industriels mondiaux</div>
        <p class="cov-lead">Allocation cible 10 ans construite sur les contraintes physiques de la transition énergétique, de l'électrification et du calcul. Cadre de conviction propriétaire (Inévitabilité × Magnitude), hypothèses de marché réconciliées, budget de risque, VaR / CVaR, simulation Monte Carlo, backtest reconstitué et analyse de scénarios.</p>
      </div>
      <div class="cov-donut">
        ${CH.donut(300)}
        <div class="dleg">${dleg}</div>
      </div>
    </div>
    <div class="cov-modules">
      <div class="cm"><div class="cmk">Cadre de conviction</div><div class="cms">Inévitabilité × Magnitude, propriétaire</div></div>
      <div class="cm"><div class="cmk">Budget de risque</div><div class="cms">VaR · CVaR · stress de corrélation</div></div>
      <div class="cm"><div class="cmk">Robustesse</div><div class="cms">Monte Carlo · backtest reconstitué</div></div>
      <div class="cm"><div class="cmk">Mise en œuvre</div><div class="cms">DCA 18 mois · coussin décorrélé</div></div>
    </div>
    <div class="cov-kpis">
      <div class="cov-ktitle">Indicateurs clés du portefeuille — net de frais</div>
      ${kpiBand([
        { v: pct(8.7, 1), l: 'Rendement attendu 10 ans' },
        { v: pct(20.0, 1), l: 'Volatilité attendue' },
        { v: frNum(0.31, 2), l: 'Ratio de Sharpe' },
        { v: pct(-29, 0), l: 'VaR 95 % (Cornish-Fisher)', neg: true },
      ])}
    </div>
    <div class="cov-foot">
      <div class="cf1">Univers : 9 piliers thématiques · 7 ETF UCITS + 11 lignes actions + poche monétaire · devise de référence EUR · mise en œuvre progressive (DCA 18 mois).</div>
      <div class="cf2">Établi le 23 août 2026. Sources macro : AIE, WSTS, SIPRI, S&P Global (2026). Hypothèses de rendement et de risque : estimations internes CPI, prospectives. Voir avertissement en fin de document.</div>
      <span class="cov-conf">Confidentiel</span>
    </div>
  </div>`;
  pages.push({ kind: 'cover', body });
})();

/* ---- TOC ---- */
(() => {
  const rows = D.toc.map(([n, t, d]) => `<div class="toc-row"><span class="tn">${n}</span><span class="tt">${esc(t)}</span><span class="td">${esc(d)}</span></div>`);
  const half = Math.ceil(rows.length / 2);
  const body = shead('', 'Sommaire', 'Table des matières', '') +
    `<div class="toc-grid"><div>${rows.slice(0, half).join('')}</div><div>${rows.slice(half).join('')}</div></div>` +
    foot("Ce document approfondit chaque brique quantitative : hypothèses de marché décomposées, réconciliation des chiffres du niveau ligne au niveau portefeuille, budget de risque, mesures de pertes extrêmes (VaR paramétrique, Cornish-Fisher, CVaR), simulation Monte Carlo, backtest reconstitué face à un 60/40, rendement net de frais, fiscalité et critères ESG.");
  pages.push({ kind: 'page', sect: 'Sommaire', body });
})();

/* ---- 01 Résumé exécutif ---- */
pages.push({ kind: 'page', sect: 'Résumé exécutif', body:
  shead('01', 'Résumé exécutif', "L'essentiel en une page") +
  kpiBand([
    { v: pct(8.7, 1), l: 'Rend. attendu net' },
    { v: pct(20.0, 1), l: 'Volatilité' },
    { v: frNum(0.31, 2), l: 'Sharpe net' },
    { v: ratio(1.37), l: 'Diversification' },
    { v: pct(-29, 0), l: 'VaR 95 % CF', neg: true },
  ]) +
  `<h3 class="block">Thèse d'investissement</h3>
   <p class="body">L'électrification généralisée et l'essor du calcul convergent vers les mêmes contraintes physiques : réseau, cuivre, métaux critiques, production pilotable. Ces goulots, aux délais de résorption pluriannuels, sont des péages obligatoires. Le portefeuille surpondère les maillons à inévitabilité maximale (réseaux, cuivre) et détient, en risque assumé, les paris plus dépendants d'une adoption (semi-conducteurs, uranium).</p>
   <h3 class="block">Quatre messages clés</h3>
   <table class="tbl"><tbody>
     <tr><td class="name" style="width:34%">Rendement à deux chiffres brut</td><td>~8,7 % net de frais (TER moyen pondéré 0,28 %) pour une volatilité ~20 % : un profil de croissance, pas de rendement.</td></tr>
     <tr><td class="name">Un facteur de risque unique domine</td><td>~70 % de l'exposition partage un moteur commun (cycle industriel / matières) ; la corrélation élevée est quantifiée, stressée et bornée (sections 09–10).</td></tr>
     <tr><td class="name">Efficience honnête</td><td>Le backtest reconstitué 2016–2025 montre un rendement supérieur au 60/40 (+3,3 pt de CAGR) mais un Sharpe réalisé inférieur (0,52 vs 0,67) : on est payé pour un risque plus élevé, pas pour une meilleure efficience.</td></tr>
     <tr><td class="name">La mise en œuvre prime</td><td>Entrée progressive sur 18 mois, coussin or / monétaire 10 %, bornes de rebalancement : principaux leviers de contrôle sur des actifs à 25–35 % de volatilité.</td></tr>
   </tbody></table>` +
  callout('Verdict', "Portefeuille de conviction, adossé à des contraintes physiques vérifiables, à réserver à une poche de croissance long terme d'un patrimoine diversifié. Il n'a pas vocation à remplacer un cœur de portefeuille diversifié, mais à le compléter par une exposition thématique à fort potentiel et à risque explicite.")
});

/* ---- 02 Profil ---- */
pages.push({ kind: 'page', sect: 'Profil investisseur', body:
  shead('02', "À qui s'adresse ce portefeuille", 'Profil, horizon et dimensionnement') +
  `<table class="tbl"><thead><tr><th style="width:20%">Critère</th><th style="width:24%">Profil cible</th><th>Commentaire</th></tr></thead><tbody>` +
  D.profile.map(r => `<tr><td class="name">${esc(r.c)}</td><td>${esc(r.t)}</td><td class="mut">${esc(r.d)}</td></tr>`).join('') +
  `</tbody></table>` +
  callout('Ne convient pas à', "Un investisseur cherchant la préservation du capital à court terme, un revenu régulier, ou incapable de tolérer un recul de 30 % sans désinvestir. La concentration thématique et la volatilité en font un actif de conviction, non un fonds de fond de portefeuille.")
});

/* ---- 03 Synthèse stratégique ---- */
(() => {
  const rows = D.pillars.map(p => `<tr>
    <td class="name">${esc(p.name)}</td>
    <td class="center"><span class="cellrate">${CH.dots(p.inev, 5)}</span></td>
    <td class="center"><span class="cellrate">${CH.dots(p.mag, 5)}</span></td>
    <td class="center"><span class="cellrate">${CH.dots(p.risk, 3, 'risk')}</span></td>
    <td>${biasTag(p.bias)}</td>
    <td class="num">${pct(p.w, 0)}</td>
  </tr>`).join('');
  pages.push({ kind: 'page', sect: 'Synthèse stratégique', body:
    shead('03', 'Synthèse stratégique', 'Convictions et positionnement',
      "La conviction la plus forte porte sur les maillons à inévitabilité maximale (réseaux, cuivre) ; les paris plus dépendants d'une adoption (semi-conducteurs, uranium) sont détenus mais notés en risque élevé. Le poids de chaque pilier dérive de la note de conviction (Inévitabilité × Magnitude), plafonnée pour limiter la concentration.") +
    `<div class="cols-60-40">
      <div>
        <table class="tbl"><thead><tr><th>Pilier</th><th class="center">Inévitab.</th><th class="center">Magnit.</th><th class="center">Risque</th><th>Biais tactique</th><th class="num">Poids</th></tr></thead>
        <tbody>${rows}<tr class="total"><td class="name">Total — 9 piliers</td><td></td><td></td><td></td><td></td><td class="num">${pct(100, 0)}</td></tr></tbody></table>
      </div>
      <div>${fig(CH.weightBars(), 'Poids cible par pilier ; le coussin or / monétaire (or) est décorrélé du cycle.')}</div>
    </div>` +
    foot("Inévitabilité et magnitude notées de 1 à 5 ; risque de 1 à 3. Conviction = Inévitabilité × Magnitude ; elle gouverne le poids, plafonné à 20 % par pilier.")
  });
})();

/* ---- 04 Contexte ---- */
pages.push({ kind: 'page', sect: 'Contexte de marché', body:
  shead('04', 'Contexte de marché', 'Le mur physique commun : données à l\'appui',
    "Une même logique de rareté physique traverse chaque pilier. Les repères ci-dessous ancrent la thèse dans des ordres de grandeur observables plutôt que dans des récits.") +
  `<table class="tbl"><thead><tr><th style="width:22%">Segment</th><th class="num" style="width:16%">Repère actuel</th><th>Lecture</th></tr></thead><tbody>` +
  D.context.map(r => `<tr><td class="name">${esc(r.seg)}</td><td class="num">${esc(r.kpi)}</td><td class="mut">${esc(r.read)}</td></tr>`).join('') +
  `</tbody></table>` +
  foot("Les repères chiffrés renvoient aux sources numérotées de la section 21. Prix spot arrêtés au 23 août 2026.")
});

/* ---- 05 Interdépendance ---- */
pages.push({ kind: 'page', sect: 'Chaîne de dépendances', body:
  shead('05', 'Interdépendance des goulots', 'Un même choc se propage à plusieurs piliers',
    "Les contraintes ne sont pas indépendantes. Les centres de données IA sont limités par l'accès à l'électricité (réseau + production pilotable), laquelle dépend du cuivre et des transformateurs, eux-mêmes exposés au raffinage des métaux critiques concentré géographiquement.") +
  `<table class="tbl"><thead><tr><th style="width:22%">Maillon</th><th style="width:26%">Support</th><th>Contrainte amont</th></tr></thead><tbody>` +
  D.chain.map(r => `<tr><td class="name">${esc(r.link)}</td><td class="mut">${esc(r.sup)}</td><td><span class="mut" style="font-style:italic;margin-right:6px">dépend de</span>${esc(r.dep)}</td></tr>`).join('') +
  `</tbody></table>` +
  callout('Conséquence pour le portefeuille', "Cette chaîne de dépendances fonde la thèse mais explique aussi la corrélation élevée entre piliers : un même choc physique (pénurie, récession, choc énergétique) se propage. C'est une source de rendement en phase haussière et de risque concentré en phase baissière — d'où le coussin décorrélé et le budget de risque des sections suivantes.")
});

/* ---- 06 CMA ---- */
(() => {
  const rows = D.pillars.map(p => `<tr>
    <td class="name">${esc(p.name)}</td>
    <td class="numsoft">${pct(p.bpa, 1)}</td>
    <td class="numsoft">${pct(p.div, 1)}</td>
    <td class="numsoft">${signed(p.rerate, 1, '%')}</td>
    <td class="num">${pct(p.ret, 1)}</td>
    <td class="numsoft">${pct(p.vol, 0)}</td>
    <td class="num">${frNum(p.sharpe, 2)}</td>
  </tr>`).join('');
  pages.push({ kind: 'page', sect: 'Hypothèses & CMA', body:
    shead('06', 'Hypothèses de marché (CMA) & décomposition', 'Rendement attendu 10 ans par pilier',
      "Hypothèses internes de rendement attendu et de volatilité par pilier, en EUR, brut de frais. Le rendement attendu est décomposé en trois moteurs : croissance des bénéfices (BPA), rendement du dividende et re-rating (variation de multiple). Taux sans risque : 2,5 %.") +
    `<table class="tbl"><thead><tr><th>Pilier</th><th class="num">Croiss. BPA</th><th class="num">Dividende</th><th class="num">Re-rating</th><th class="num">Rend. att.</th><th class="num">Vol.</th><th class="num">Sharpe</th></tr></thead><tbody>${rows}</tbody></table>` +
    foot("La colonne re-rating est volontairement prudente : l'essentiel du rendement provient de la croissance des bénéfices, pas d'une expansion des multiples. Les hypothèses sont prospectives et ne constituent pas une prévision.")
  });
})();

/* ---- 07 Réconciliation ---- */
(() => {
  const rows = D.pillars.map(p => `<tr>
    <td class="name">${esc(p.name)}</td>
    <td class="numsoft">${p.lines}</td>
    <td class="num">${pct(p.w, 0)}</td>
    <td class="numsoft">${pct(p.ret, 1)}</td>
    <td class="num">${pct(p.volDiv, 1)}</td>
    <td class="numsoft">${pct(p.volAvg, 1)}</td>
  </tr>`).join('');
  pages.push({ kind: 'page', sect: 'Réconciliation', body:
    shead('07', 'Réconciliation ligne / pilier / portefeuille', 'Cohérence quantitative des chiffres',
      "Les chiffres du document sont construits de bas en haut : chaque ligne (ETF ou action) porte un poids, un rendement et une volatilité ; le pilier agrège ses lignes (rendement = moyenne pondérée, volatilité via la matrice intra-pilier à corrélation 0,78) ; le portefeuille agrège les piliers via la matrice inter-piliers. Aucun chiffre n'est posé indépendamment.") +
    `<table class="tbl"><thead><tr><th>Pilier</th><th class="num">Nb lignes</th><th class="num">Poids</th><th class="num">Rend. att.</th><th class="num">Vol. diversifiée</th><th class="num">Vol. moy. lignes</th></tr></thead><tbody>${rows}
      <tr class="total"><td class="name">Portefeuille</td><td class="num">19</td><td class="num">${pct(100, 0)}</td><td class="num">${pct(9.0, 1)}</td><td class="num">${pct(20.0, 1)}</td><td class="num">${pct(27.4, 1)}</td></tr>
    </tbody></table>` +
    callout('Lecture', "La volatilité diversifiée du portefeuille (20,0 %) est inférieure à la moyenne pondérée des volatilités de ligne (27,4 %) : c'est le gain de diversification, mesuré par le ratio de 1,37×. Il reste modéré car les piliers partagent un facteur commun (section 09).")
  });
})();

/* ---- 08 Frontière ---- */
pages.push({ kind: 'page', sect: 'Frontière efficiente', body:
  shead('08', 'Rendement / risque & frontière efficiente', 'Positionnement du portefeuille',
    "Chaque disque est un pilier (taille proportionnelle au poids) ; le nuage clair représente des portefeuilles aléatoires de piliers, dont l'enveloppe supérieure approxime la frontière efficiente.") +
  fig(CH.frontier()) +
  callout('Lecture', "Le losange marque le portefeuille CPI : 9,0 % de rendement attendu pour 20,0 % de volatilité. Il se situe sous la frontière : le choix d'allocation privilégie la conviction et le contrôle de concentration à l'optimisation pure moyenne-variance, qui concentrerait sur peu de piliers.")
});

/* ---- 09 Budget de risque ---- */
pages.push({ kind: 'page', sect: 'Analytique du risque', body:
  shead('09', 'Budget de risque & corrélations', 'Où se loge le risque') +
  kpiBand([
    { v: pct(20.0, 1), l: 'Volatilité' },
    { v: ratio(1.37), l: 'Diversification' },
    { v: frNum(0.32, 2), l: 'Sharpe brut' },
    { v: pct(-29, 0), l: 'VaR 95 % CF', neg: true },
  ]) +
  `<h3 class="block">Poids vs contribution au risque</h3>` +
  fig(CH.riskBudget()) +
  callout('Lecture', "La contribution au risque des piliers cycliques (cuivre, semi-conducteurs, uranium) excède leur poids ; le coussin or / monétaire et l'eau contribuent moins — rôle stabilisateur. Le portefeuille est plus concentré en risque qu'en capital.")
});

/* ---- 09b Corrélations ---- */
pages.push({ kind: 'page', sect: 'Analytique du risque', body:
  shead('', 'Budget de risque & corrélations', 'Matrice de corrélation entre piliers',
    "Hypothèses internes de corrélation. Le diamètre et l'intensité de chaque disque sont proportionnels à la corrélation ; la diagonale (auto-corrélation = 1) est pleine.") +
  `<div style="display:flex;justify-content:center;margin-top:2mm">${CH.corrMatrix()}</div>` +
  foot("Rés = Réseaux électriques · Cu = Cuivre · Sem = Semi-conducteurs · Ura = Nucléaire & uranium · Mét = Métaux critiques · Bat = Stockage & batteries · Déf = Défense · Or = Or & monétaire. La faible corrélation de la poche Or (≈ 0) fonde son rôle de coussin.")
});

/* ---- 10 Sensibilité & stress ---- */
(() => {
  const rows = D.stress.map(s => `<tr>
    <td class="name">${esc(s.regime)}</td>
    <td class="num">${pct(s.vol, 1)}</td>
    <td class="num">${frNum(s.sharpe, 2)}</td>
    <td class="num neg">${pct(s.var, 0)}</td>
  </tr>`).join('');
  pages.push({ kind: 'page', sect: 'Sensibilité / stress', body:
    shead('10', 'Sensibilité & stress de corrélation', 'Robustesse du budget de risque',
      "La diversification dépend d'hypothèses de corrélation. En phase de stress, les corrélations des actifs cycliques convergent vers 1 : la volatilité du portefeuille augmente et le coussin de diversification s'érode. On teste la volatilité du portefeuille sous plusieurs régimes.") +
    fig(CH.stressBars(), 'Volatilité du portefeuille selon le régime de corrélation.') +
    `<table class="tbl" style="margin-top:6mm"><thead><tr><th>Régime</th><th class="num">Volatilité</th><th class="num">Sharpe</th><th class="num">VaR 95 % param.</th></tr></thead><tbody>${rows}</tbody></table>` +
    callout('Lecture', "En crise, la volatilité passe de 20,0 % à 25,4 % et la VaR se dégrade à ~−42 %. Ce test justifie le dimensionnement du coussin or / monétaire et l'entrée progressive : la diversification affichée ne doit jamais être tenue pour acquise en phase de tension.")
  });
})();

/* ---- 11 VaR / CVaR ---- */
(() => {
  const rows = D.varMeasures.map(m => `<tr><td class="name">${esc(m.m)}</td><td class="num neg">${pct(m.v, m.v % 1 === 0 ? 0 : 1)}</td><td class="mut">${esc(m.read)}</td></tr>`).join('');
  pages.push({ kind: 'page', sect: 'VaR / CVaR', body:
    shead('11', 'VaR, CVaR & pertes extrêmes', "Au-delà de l'écart-type",
      "La VaR paramétrique gaussienne sous-estime le risque d'actifs à queues épaisses. On la complète par une VaR de Cornish-Fisher (intégrant l'asymétrie et l'excès de kurtosis) et par la CVaR (perte moyenne au-delà de la VaR, ou Expected Shortfall). Horizon 1 an, hypothèses centrales.") +
    `<table class="tbl"><thead><tr><th style="width:34%">Mesure</th><th class="num">Niveau</th><th>Lecture</th></tr></thead><tbody>${rows}</tbody></table>` +
    callout('Lecture', "L'écart entre VaR gaussienne (−33 %) et CVaR (−41 %) mesure le coût des queues épaisses : dans les scénarios extrêmes, la perte moyenne dépasse nettement le seuil de VaR. C'est le risque réel à provisionner mentalement, pas la volatilité.")
  });
})();

/* ---- 12 Monte Carlo ---- */
(() => {
  const mc = D.monteCarlo;
  const rows = [
    ['Médiane', pctSigned(mc.med), 'Résultat central annualisé.'],
    ['Moyenne', pctSigned(mc.mean), 'Légèrement sous la CMA du fait des régimes de stress.'],
    ['1ᵉʳ quartile / 3ᵉ quartile', pctSigned(mc.q1) + ' / ' + pctSigned(mc.q3), 'Fourchette centrale (50 % des cas).'],
    ['5ᵉ / 95ᵉ percentile', pctSigned(mc.p5) + ' / ' + pctSigned(mc.p95), 'Extrêmes à 1 sur 20 de chaque côté.'],
    ['Probabilité de perte à 10 ans', pct(mc.probLoss, 0), 'Part des trajectoires à rendement annualisé négatif.'],
  ].map(r => `<tr><td class="name">${r[0]}</td><td class="num">${r[1]}</td><td class="mut">${esc(r[2])}</td></tr>`).join('');
  pages.push({ kind: 'page', sect: 'Monte Carlo', body:
    shead('12', 'Simulation Monte Carlo à 10 ans', 'Distribution des résultats',
      "20 000 trajectoires de rendement annualisé à 10 ans, sous un mélange de deux régimes (80 % normal, 20 % stress à corrélations hautes et drift négatif) pour capturer l'asymétrie. Rendement net de frais.") +
    fig(CH.monteCarloHist()) +
    `<table class="tbl" style="margin-top:5mm"><thead><tr><th style="width:30%">Statistique</th><th class="num">Valeur</th><th>Lecture</th></tr></thead><tbody>${rows}</tbody></table>` +
    callout('Lecture', "Même sur 10 ans, ~18 % des trajectoires finissent en territoire négatif : l'horizon long réduit mais n'annule pas le risque. La distribution est asymétrique à droite, cohérente avec la thèse de convexité.")
  });
})();

/* ---- 13 Backtest ---- */
(() => {
  const b = D.backtest;
  const rows = [
    ['Rendement annualisé (CAGR)', pct(b.cpi.cagr, 1), pct(b.ref.cagr, 1), 'Le portefeuille surperforme en absolu.'],
    ['Volatilité réalisée', pct(b.cpi.vol, 1), pct(b.ref.vol, 1), "Au prix d'un risque nettement supérieur."],
    ['Repli maximal', pct(b.cpi.dd, 0), pct(b.ref.dd, 0), 'Drawdown pic-creux plus profond.'],
    ['Ratio de Sharpe réalisé', frNum(b.cpi.sharpe, 2), frNum(b.ref.sharpe, 2), 'Efficience risque / rendement inférieure.'],
    ['Capital final (base 1,00)', ratio(b.cpi.final), ratio(b.ref.final), 'Croissance cumulée sur la période.'],
  ].map(r => `<tr><td class="name">${r[0]}</td><td class="num">${r[1]}</td><td class="numsoft">${r[2]}</td><td class="mut">${esc(r[3])}</td></tr>`).join('');
  pages.push({ kind: 'page', sect: 'Backtest', body:
    shead('13', 'Backtest reconstitué 2016–2025', 'Illustration face à un 60/40') +
    `<p class="body"><b style="color:var(--ink)">Avertissement méthodologique.</b> Plusieurs ETF de la grille n'existaient pas en 2016 : il ne s'agit pas d'un historique réel mais d'une reconstitution stylisée et reproductible, fondée sur des rendements annuels représentatifs du comportement de ces thématiques et un creux de marché (COVID) imposé. À lire comme une illustration de profil, non comme une performance réalisée.</p>` +
    fig(CH.backtestChart(), 'Croissance cumulée d\'un capital de 1,00 ; zone claire : bande indicative 10–90 %.') +
    `<table class="tbl" style="margin-top:5mm"><thead><tr><th style="width:32%">Métrique</th><th class="num">Portefeuille CPI</th><th class="num">60/40 monde</th><th>Lecture</th></tr></thead><tbody>${rows}</tbody></table>` +
    callout('Message honnête', "Sur cette reconstitution, le portefeuille gagne en rendement absolu (+3,3 pt de CAGR) mais perd en efficience (Sharpe 0,52 vs 0,67) et subit des replis plus profonds. Il se justifie par le potentiel structurel, pas par une supériorité risque-ajusté.")
  });
})();

/* ---- 14 Net de frais ---- */
(() => {
  const rows = D.feeLines.map(l => `<tr>
    <td class="name">${esc(l.name)}</td><td class="tk mono">${esc(l.tk)}</td>
    <td class="num">${pct(l.w, 0)}</td><td class="num">${pct(l.ter, 2)}</td>
    <td class="num">${frNum(l.cost, 2)} pb</td></tr>`).join('');
  pages.push({ kind: 'page', sect: 'Net de frais', body:
    shead('14', 'Rendement net de frais', "Impact des coûts sur l'horizon",
      "Les rendements des sections précédentes sont bruts sauf mention. Ici on déduit les frais courants (TER) pondérés par les poids. Le TER moyen du portefeuille ressort à 0,28 % par an, tiré par les ETF thématiques ; les lignes actions en direct n'ont pas de TER.") +
    kpiBand([
      { v: pct(9.0, 1), l: 'Rendement brut' },
      { v: pct(-0.28, 2), l: 'Frais (TER pondéré)', neg: true },
      { v: pct(8.7, 1), l: 'Rendement net' },
      { v: frNum(0.31, 2), l: 'Sharpe net' },
    ]) +
    `<h3 class="block">Frais par instrument porteur de TER</h3>
     <table class="tbl dense"><thead><tr><th>Instrument</th><th>Ticker</th><th class="num">Poids</th><th class="num">TER</th><th class="num">Coût annuel (pond.)</th></tr></thead><tbody>${rows}
       <tr class="total"><td class="name">Total portefeuille</td><td></td><td class="num">${pct(100, 0)}</td><td class="num">${pct(0.28, 2)}</td><td class="num">28 pb/an</td></tr></tbody></table>` +
    foot("Sur 10 ans, 0,28 % de frais annuels érodent environ 2,8 points de rendement cumulé (hors capitalisation). Privilégier la réplication physique et surveiller les écarts de suivi (tracking difference), souvent supérieurs au TER affiché.")
  });
})();

/* ---- 15 Scénarios ---- */
(() => {
  const rows = D.scenarios.slice().sort((a,b)=>b.prob-a.prob).map(s => `<tr>
    <td class="name">${esc(s.name)} — ${esc(s.full)}</td>
    <td class="num">${pct(s.prob, 0)}</td>
    <td class="num">${pctSigned(s.ret, 1)}</td>
    <td class="num neg">${pct(s.dd, 0)}</td>
    <td class="mut">${esc(s.driver)}</td></tr>`).join('');
  pages.push({ kind: 'page', sect: 'Scénarios', body:
    shead('15', 'Analyse de scénarios', 'Distribution des résultats à 10 ans',
      "Trois régimes à 10 ans, pondérés par leur probabilité. Barres = rendement annualisé ; repli maximal estimé (an 1) sous chaque scénario, détaillé en tableau.") +
    fig(CH.scenarioBars()) +
    `<table class="tbl" style="margin-top:4mm"><thead><tr><th style="width:30%">Scénario</th><th class="num">Prob.</th><th class="num">Rend. ann.</th><th class="num">Repli max (1 an)</th><th>Moteur</th></tr></thead><tbody>${rows}</tbody></table>` +
    callout('Espérance pondérée & convexité', "L'espérance pondérée par les probabilités ressort à environ 8,7 % par an, cohérente avec la CMA agrégée et la médiane Monte Carlo. Le profil est convexe : la queue haussière domine en amplitude, mais le scénario baissier impose un repli sévère (~−34 %) qu'il faut pouvoir tolérer.")
  });
})();

/* ---- 16 Grille d'allocation (split) ---- */
function gridRows(keys) {
  return keys.map(k => {
    const g = D.grid.find(x => x.key === k);
    let h = `<tr class="prow"><td class="name">${esc(D.pillars.find(p=>p.key===k).name)}</td><td class="mut" style="font-size:9px">Pilier</td><td class="num">${pct(g.w,0)}</td><td class="num">${pct(g.ret,1)}</td><td class="num">${pct(g.vol,0)}</td><td></td><td class="num">${pct(g.ter,2)}</td></tr>`;
    h += `<tr class="pnote"><td colspan="7"><span class="pn">${esc(g.note)}</span></td></tr>`;
    h += g.lines.map(l => `<tr class="line"><td class="name">${esc(l.name)}</td><td class="tk mono">${esc(l.tk)}&nbsp;·&nbsp;${l.type}</td><td class="num">${pct(l.w,0)}</td><td class="numsoft">${pct(l.ret,1)}</td><td class="numsoft">${pct(l.vol,0)}</td><td class="numsoft" style="text-align:center">${esc(l.dev)}</td><td class="num">${l.ter === null ? '—' : pct(l.ter,2)}</td></tr>`).join('');
    return h;
  }).join('');
}
function gridHead() {
  return `<thead><tr><th>Instrument</th><th>Ticker · type</th><th class="num">Poids</th><th class="num">R. att.</th><th class="num">Vol.</th><th class="num">Dev.</th><th class="num">TER</th></tr></thead>`;
}
pages.push({ kind: 'page', sect: "Grille d'allocation", body:
  shead('16', "Grille d'allocation détaillée", 'Lignes : poids, rendement, risque, devise, frais',
    "Chaque pilier est mis en œuvre par un panier d'ETF UCITS et d'actions sélectionnés pour l'exposition la plus pure au goulot visé. Poids, rendement attendu, volatilité, devise et frais (TER) sont indiqués par ligne ; l'en-tête de pilier porte les agrégats réconciliés.") +
  `<table class="tbl dense">${gridHead()}<tbody>${gridRows(['Réseaux','Cuivre','Semi','Uranium','Métaux'])}</tbody></table>`
});
pages.push({ kind: 'page', sect: "Grille d'allocation", body:
  shead('', "Grille d'allocation détaillée", 'Lignes (suite) & agrégat portefeuille') +
  `<table class="tbl dense">${gridHead()}<tbody>${gridRows(['Batteries','Eau','Défense','Or'])}
    <tr class="total"><td class="name">Portefeuille — 7 ETF + 11 actions + monétaire</td><td></td><td class="num">${pct(100,0)}</td><td class="num">${pct(9.0,1)}</td><td class="num">${pct(20,0)}</td><td></td><td class="num">${pct(0.28,2)}</td></tr>
  </tbody></table>` +
  foot("R. att. et Vol. par ligne : estimations indicatives. La volatilité de pilier / portefeuille intègre la diversification, d'où des niveaux inférieurs à la moyenne simple des lignes. Équivalents cotés aux États-Unis (hors UE) : COPX, SMH, URA, REMX, LIT, PHO, IAU.")
});

/* ---- 17 Mise en œuvre ---- */
pages.push({ kind: 'page', sect: 'Mise en œuvre', body:
  shead('17', 'Mise en œuvre & déploiement', "Du cadre à l'exécution",
    "Le calendrier d'entrée et le protocole opérationnel sont les principaux leviers de contrôle sur des actifs volatils : ils comptent autant que la sélection.") +
  `<h3 class="block">Calendrier de déploiement (DCA)</h3>` +
  fig(CH.dcaTimeline(), 'Capital déployé (cumulé) sur 18 mois — tranches trimestrielles égales, accélération si repli > 15 %.') +
  `<h3 class="block">Protocole d'exécution</h3>
   <table class="tbl"><tbody>` +
  D.execution.map(e => `<tr><td class="name" style="width:30%">${esc(e.t)}</td><td class="mut">${esc(e.d)}</td></tr>`).join('') +
  `</tbody></table>`
});

/* ---- 18 Fiscalité ---- */
pages.push({ kind: 'page', sect: 'Fiscalité', body:
  shead('18', 'Fiscalité & enveloppes', 'Optimiser le véhicule de détention (France)',
    "Le choix de l'enveloppe influe fortement sur le rendement net après impôt. Synthèse indicative pour un résident fiscal français ; ne constitue pas un conseil fiscal.") +
  `<table class="tbl"><thead><tr><th style="width:18%">Enveloppe</th><th style="width:26%">Univers accessible</th><th>Traitement & remarques</th></tr></thead><tbody>` +
  D.fiscal.map(r => `<tr><td class="name">${esc(r.env)}</td><td class="mut">${esc(r.univ)}</td><td class="mut">${esc(r.note)}</td></tr>`).join('') +
  `</tbody></table>` +
  callout('Recommandation de structure', "Cœur d'ETF éligibles en PEA lorsque possible, complément d'actions en direct et d'ETF non éligibles sur CTO. Arbitrer selon l'horizon et la situation fiscale personnelle avec un conseil dédié.")
});

/* ---- 19 ESG ---- */
pages.push({ kind: 'page', sect: 'ESG', body:
  shead('19', 'ESG & controverses', 'Points de vigilance extra-financiers',
    "Le portefeuille comporte des expositions sensibles au regard des critères ESG. Transparence sur les controverses et leur traitement dans la thèse.") +
  `<table class="tbl"><thead><tr><th style="width:20%">Exposition</th><th style="width:24%">Enjeu</th><th>Traitement dans la thèse</th></tr></thead><tbody>` +
  D.esg.map(r => `<tr><td class="name">${esc(r.exp)}</td><td class="mut">${esc(r.enjeu)}</td><td class="mut">${esc(r.trait)}</td></tr>`).join('') +
  `</tbody></table>` +
  foot("Un investisseur soumis à une politique d'exclusion (défense, mines) peut retirer les piliers concernés ; leur poids (défense 5 %, métaux 8 %) serait redistribué vers réseaux, eau et le coussin, au prix d'une moindre diversification des moteurs.")
});

/* ---- 20 Facteurs de risque ---- */
pages.push({ kind: 'page', sect: 'Facteurs de risque', body:
  shead('20', 'Facteurs de risque', 'Principaux risques et leur intensité',
    "Du plus structurant (facteur commun) au plus spécifique. L'intensité pondère la vigilance opérationnelle, pas la probabilité d'occurrence.") +
  `<table class="tbl"><thead><tr><th style="width:26%">Facteur</th><th class="center" style="width:14%">Intensité</th><th>Description</th></tr></thead><tbody>` +
  D.riskFactors.map(r => `<tr><td class="name">${esc(r.f)}</td><td class="center"><span class="cellrate">${CH.dots(r.i, 3, 'risk')}</span></td><td class="mut">${esc(r.d)}</td></tr>`).join('') +
  `</tbody></table>` +
  foot("Intensité : 1 disque (faible) à 3 disques (élevé). Ces risques sont atténués, non éliminés, par la diversification, le coussin et l'entrée progressive.")
});

/* ---- 21 Méthodologie & sources ---- */
pages.push({ kind: 'page', sect: 'Méthodologie & sources', body:
  shead('21', 'Méthodologie, sources & avertissement', 'Transparence') +
  `<h3 class="block">Méthodologie</h3>
   <p class="body small"><b style="color:var(--ink)">Construction.</b> Poids issus du cadre Inévitabilité × Magnitude, plafonnés à 20 % par pilier. Chiffres construits de bas en haut (ligne → pilier → portefeuille). <b style="color:var(--ink)">Risque.</b> Volatilité via matrice de covariance (corrélation intra-pilier 0,78, inter-piliers calibrée) ; contribution au risque par décomposition variance-covariance (contribution marginale). <b style="color:var(--ink)">Pertes extrêmes.</b> VaR 95 % paramétrique (1,65 σ), VaR Cornish-Fisher (skew −0,6, kurtosis 4,5), CVaR gaussienne. <b style="color:var(--ink)">Monte Carlo.</b> 20 000 trajectoires, mélange 80/20 normal / stress. <b style="color:var(--ink)">Backtest.</b> Reconstitution stylisée 2016–2025 (rendements annuels représentatifs + creux COVID), non un historique réel. <b style="color:var(--ink)">Frontière.</b> Échantillonnage de Dirichlet sur les piliers.</p>
   <h3 class="block">Sources</h3>
   <table class="tbl"><thead><tr><th style="width:10%">Réf.</th><th style="width:16%">Source</th><th>Publication</th></tr></thead><tbody>` +
  D.sources.map(s => `<tr><td class="mono" style="color:var(--gold);font-weight:600">[${s.ref}]</td><td class="name">${esc(s.src)}</td><td class="mut">${esc(s.pub)}</td></tr>`).join('') +
  `</tbody></table>
   <div class="callout" style="margin-top:6mm;border-color:var(--danger)"><div class="co-t" style="color:var(--danger)">Avertissement</div><p style="font-size:9.6px;line-height:1.55;color:var(--muted)">Document établi par Combettes Private Invest à caractère informatif. Il ne constitue ni un conseil en investissement, ni une recommandation personnalisée, ni une sollicitation, ni un conseil fiscal. Les hypothèses prospectives (CMA, corrélations, scénarios, Monte Carlo, backtest) sont incertaines et peuvent différer sensiblement des résultats réels ; le backtest est une reconstitution stylisée et non une performance réalisée. Les performances passées ou simulées ne préjugent pas des performances futures. Tout investissement comporte un risque de perte en capital. Les tickers sont cités à titre illustratif de l'exposition recherchée.</p></div>`
});

/* ============================ ASSEMBLE ============================ */
const total = pages.length;
function chrome(sect, pageNo) {
  const rhead = `<div class="rhead"><div class="rh-l"><span class="rh-mono">CPI</span><span class="rh-house">Combettes Private Invest</span></div><div class="rh-r">${esc(sect)}</div></div>`;
  const rfoot = `<div class="rfoot"><div class="rf-l">${esc(D.meta.dateShort)} · Confidentiel · Combettes Private Invest · Document à caractère informatif</div><div class="rf-r">${String(pageNo).padStart(2, '0')} / ${total}</div></div>`;
  return { rhead, rfoot };
}
const rendered = pages.map((p, i) => {
  const pageNo = i + 1;
  if (p.kind === 'cover') return `<section class="page cover">${p.body}</section>`;
  const { rhead, rfoot } = chrome(p.sect, pageNo);
  return `<section class="page">${rhead}<div class="pbody">${p.body}</div>${rfoot}</section>`;
}).join('\n');

const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(D.meta.title)} — Combettes Private Invest</title>
<style>${fontFaceCss()}\n${css()}</style></head>
<body>${rendered}</body></html>`;

const OUT = path.join(__dirname, '..', 'portefeuille.html');
fs.writeFileSync(OUT, html);
console.log('Wrote', OUT, '(' + (html.length / 1024).toFixed(0) + ' KB, ' + total + ' pages)');
