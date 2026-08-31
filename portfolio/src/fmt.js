// fmt.js — French typography helpers + shared design palette
'use strict';

// ---- Typographic characters (proper French punctuation) ----
const NNBSP = ' '; // narrow no-break space (thousands, before % and units)
const NBSP  = ' '; // no-break space
const ENDASH = '–';
const EMDASH = '—';
const MINUS = '−'; // true minus sign
const TIMES = '×';
const MIDDOT = '·';
const LAQUO = '«' + NBSP;
const RAQUO = NBSP + '»';

// ---- Design palette (shared by CSS :root and SVG charts) ----
const C = {
  paper:     '#FCFBF8',
  paperEdge: '#F4F1EA',
  ink:       '#1A1E26',
  inkSoft:   '#3D444F',
  muted:     '#6C7480',
  faint:     '#9AA1AC',
  hair:      '#E6E2D8',
  hairSoft:  '#EFEBE1',
  hairStrong:'#CDC7B8',
  navy:      '#16294A',
  navy2:     '#294A7D',
  navyTint:  '#8FA2BE',
  gold:      '#A6803C',
  goldSoft:  '#C7A560',
  goldFaint: '#E7DBC0',
  danger:    '#8F2D2E',
  dangerSoft:'#B4726F',
  teal:      '#2E6E64',
};

// ---- Number formatting ----
function grp(intStr) {
  // group thousands with narrow no-break space
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);
}
function frNum(v, dec = 0) {
  const neg = v < 0;
  const a = Math.abs(v);
  let s = a.toFixed(dec);
  let [ip, dp] = s.split('.');
  ip = grp(ip);
  s = dp !== undefined ? ip + ',' + dp : ip;
  return (neg ? MINUS : '') + s;
}
// percent with sign handling and NNBSP before %
function pct(v, dec = 1) { return frNum(v, dec) + NNBSP + '%'; }
function pctPlain(v, dec = 1) { return frNum(v, dec) + NNBSP + '%'; } // alias
// signed percent: force + on positives
function pctSigned(v, dec = 1) {
  const core = frNum(Math.abs(v), dec) + NNBSP + '%';
  if (v < 0) return MINUS + core;
  return '+' + core;
}
// ratio like 1,37×
function ratio(v, dec = 2) { return frNum(v, dec) + NNBSP + TIMES; }
// signed value in points etc.
function signed(v, dec = 1, unit = '') {
  const u = unit ? NNBSP + unit : '';
  if (v < 0) return MINUS + frNum(Math.abs(v), dec) + u;
  return '+' + frNum(v, dec) + u;
}
// currency in "Md$" (milliards de dollars)
function md(v) { return grp(String(v)) + NNBSP + 'Md$'; }

// escape for HTML text
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

module.exports = {
  NNBSP, NBSP, ENDASH, EMDASH, MINUS, TIMES, MIDDOT, LAQUO, RAQUO,
  C, grp, frNum, pct, pctPlain, pctSigned, ratio, signed, md, esc,
};
