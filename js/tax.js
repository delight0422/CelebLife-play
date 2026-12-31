'use strict';
// v503: 종합소득세 — 월급 · 활동 수입 · 상금 · 배당과 이자를 한 사람의 한 해 소득으로 합쳐 셈한다
// 사용자 (2026-12-31): "배당만이 아니라 다른 종합소득세목도 넣어야 밸런스가 맞겠는데" · 정한 것: 현실처럼 다음 해 5월에 정산 · 4대 보험은 넣지 않음 (기획-소득세.md)
// 받을 때 미리 떼고 (월급은 그해 누적으로 · 활동 2.2% · 상금 4.4% · 배당과 이자 15.4%), 한 해 몫을 셈한 뒤 미리 낸 돈과의 차이를 다음 해 5월에 낸다 (또는 돌려받는다)
//
// 저장 (모두 떼기 전 금액. 게임 안의 돈이라 달마다 물가만큼 깎는다 — txStep. 세율 구간은 물가를 따라간다)
//   s.tx = { y 해, w 월급 (모두), wb 그 가운데 성과급 · 보너스, cw 그 가운데 대표 월급, wp 월급에서 뗀 세금, b { 직업: [수입, 실제 비용] }, f 배당, i 이자, o 상금, p 미리 낸 세금 (모두),
//            sp [[남은 몫, 남은 달, 직업, 올해 몇 달, 계약한 회사], …] 여러 해 전속 계약금 }
//   s.txL = [{ y, v 그해 세금, d 더 낼 돈 (음수면 돌려받을 돈) }, …] 아직 정산하지 않은 해 · s.txP 지난해의 s.tx (창의 미리 보기) · s.txR = [번 해, 그해 세금, 5월에 낸 돈, 낸 달] (그때 돈 그대로) · s.txE 인생이 끝날 때 정산한 그해의 s.tx
const TX = {
  b: 0.022, o: 0.044, f: 0.154,        // 미리 떼는 비율 (지방소득세까지). 활동은 2027년부터의 값 (법률 제22151호)
  lim: 4000e4,                         // 일하는 데 쓴 돈을 직업마다 정해진 비율로 보는 한도 (직업이 여럿이면 수입대로 나눈다)
  prz: 300e4, przR: 0.2,               // 상금은 20%만 소득. 그 소득이 한 해 300만 원까지면 뗀 것으로 끝 (소득세법 14조 3항 8호)
  me: 150e4, spE: 300e4, spW: 750e4,   // 기본공제 한 사람 몫 · 배우자의 한 해 벌이 (월급만이면 750만 원까지 — 50조)
  kidA: 20, kidC: 13, kid: [0, 25e4, 55e4], kidM: 40e4, // 자녀: 스무 살까지 기본공제 · 열세 살부터 자녀세액공제 (59조의2)
  std: [7e4, 13e4],                    // 표준세액공제 (월급이 있으면 13만 원)
  mon: 4,                              // 5월
};
// 근로소득공제 (47조): 한도 2,000만 원
const TX_WD = [[500e4, 0.7], [1500e4, 0.4], [4500e4, 0.15], [1e8, 0.05], [Infinity, 0.02]], TX_WDM = 2000e4;
// 일하는 데 쓴 돈으로 봐 주는 비율 [4,000만 원까지 (단순경비율), 그 위 (기준경비율)] — 국세청 고시 2026-14호 (2025년 귀속), 인적용역 940***
//   직접 적힌 직업이 없는 것은 가까운 코드로: 안무가 · 뮤직비디오 감독 → 940305 · 세션 연주 → 940305 · 음악 프로듀서 → 940301 · 웹툰 · 애니메이터 → 940200 · 편집자 → 940909
const TX_W1 = [0.587, 0.072], TX_W2 = [0.68, 0.166], TX_W3 = [0.497, 0.058], TX_W4 = [0.29, 0.059], TX_W5 = [0.135, 0.057], TX_W6 = [0.616, 0.266], TX_W7 = [0.641, 0.121], TX_W8 = [0.617, 0.154], TX_W9 = [0.641, 0.174];
const TX_R = {
  writer: TX_W1, webnovel: TX_W1, translator: TX_W1, webtoon: TX_W2, illust: TX_W2, animator: TX_W2, composer: TX_W3, lyricist: TX_W3, producer: TX_W3, anr: TX_W3,
  actor: TX_W4, voice: TX_W4, variety: TX_W4, etc: TX_W4, model: [0.409, 0.1], idol: TX_W5, solo: TX_W5, band: TX_W5, player: TX_W6, dancer: TX_W6, director: TX_W6, adir: TX_W6,
  youtube: TX_W7, vidol: TX_W7, tutor: TX_W8, trainer: TX_W8, acttrainer: TX_W8, prof: TX_W8, editor: TX_W9, marketer: TX_W9, headhunter: TX_W9,
};

// ───── 종류 가르기 (돈 이름으로) ─────
// 'w' 월급 · 'b' 활동 수입 · 'o' 상금 · '' 세금 없음
const TX_ACT = ['흥행 인센티브', '전담 편집 월급']; // 이름은 월급 같아도 활동 수입: 연출료 · 원고료의 덤, 방송인 한 명과 계약한 편집자
function txKind(label, j) {
  const n = String(label || '');
  if (/장학금|합의금|아르바이트/.test(n)) return '';
  if (/상금/.test(n)) return 'o';
  if (TX_ACT.includes(n)) return 'b';
  return /월급|성과급|보너스|인센티브/.test(n) || (n === '강의료' && j === 'prof') ? 'w' : 'b';
}

// ───── 한 해의 기록 ─────
function txNew(y) { return { y, w: 0, wb: 0, cw: 0, wp: 0, b: {}, f: 0, i: 0, o: 0, p: 0 }; }
function txNow(s) {
  const y = calY(s), X = s.tx;
  if (X && X.y === y) return X;
  s.tx = txNew(y); if (X) txClose(s, X, s.tx); return s.tx;
}
// 해가 바뀌면: 지난해 세금을 셈해 5월까지 적어 두고, 다 못 뺀 비용 (이월결손금)과 나눠 셈하는 계약금을 새해로 넘긴다
function txClose(s, X, N) {
  const T = txCalc(s, X), d = T.tot - X.p;
  if (T.tot || X.p) (s.txL = s.txL || []).push({ y: X.y, v: Math.round(T.tot), d: Math.round(d) });
  s.txP = X; if (!N) return;
  for (const j in X.b) { const left = Math.round(X.b[j][1] - X.b[j][0] - (T.sp[j] || 0)); if (left > 0) N.b[j] = [0, left]; }
  const L = (X.sp || []).map(e => { const k = txSpK(s, e), a = Math.round(e[0] * (1 - k / e[1])), m = e[1] - k; return [a, m, e[2], Math.min(12, m), e[4]]; }).filter(e => e[1] > 0 && e[0] > 0);
  if (L.length) N.sp = L;
}
// 전속 계약이 아직 이어지는지 (일찍 끝났으면 남은 몫을 모두 그해에)
function txSpOn(s, j) { const t = s.tracks[j]; return trackOn(s, j) && (j === 'director' ? t.mode === 'excl' : j === 'solo' || j === 'band' ? t.st === 'signed' : j === 'tutor' ? t.mode === 'ol' : true); }
// 어느 회사와의 계약금인지 — 같은 직업으로 회사만 옮겨도 옛 계약은 끝난 것이다 (e[4]: 다달이 적어 두고 달라졌거나 계약이 끊긴 달이 있으면 그해에 모두 — txStep)
function txSpCo(s, j) { const t = s.tracks[j] || {}; return String(j === 'director' || j === 'tutor' ? t.co : j === 'vidol' ? t.corp : t.ag); }
function txSpSeen(s, e) { const c = txSpCo(s, e[2]); if (!txSpOn(s, e[2]) || (e[4] != null && e[4] !== c)) e[3] = e[1]; else e[4] = c; }
// 계약을 깨며 돌려준 계약금은 번 돈에서 뺀다 (나중에 맺은 계약부터)
function txSpBack(s, j, v) { const L = s.tx && s.tx.sp || []; for (let i = L.length - 1; i >= 0 && v > 0; i--) if (L[i][2] === j) { const x = Math.min(v, L[i][0]); L[i][0] -= x; v -= x; } }
function txSpK(s, e) { return !txSpOn(s, e[2]) ? e[1] : Math.min(e[1], e[3]); }

// ───── 셈 ─────
// 공제받는 가족: 본인 · 거의 벌지 않는 배우자 · 스무 살까지의 자녀. k: 자녀세액공제를 받는 자녀 수
function txFam(s, y) {
  let n = 1, k = 0; const sp = partner(s);
  if (isSpouse(sp) && spouseIncome(s, sp) * 12 <= (ernReal(s, sp) && !sp.ern.wg ? TX.spE : TX.spW)) n++;
  for (const c of kids(s)) { const a = y - c.by; if (c.alive === false || a > TX.kidA || (ernReal(s, c) && ern12(s, c) > TX.spE)) continue; n++; if (a >= TX.kidC) k++; }
  return { n, k };
}
// 근로소득세액공제 (59조)
function txWCr(t, w) {
  const c = t <= 130e4 ? t * 0.55 : 71.5e4 + (t - 130e4) * 0.3;
  const m = w <= 3300e4 ? 74e4 : w <= 7000e4 ? Math.max(66e4, 74e4 - (w - 3300e4) * 0.008) : w <= 1.2e8 ? Math.max(50e4, 66e4 - (w - 7000e4) * 0.5) : Math.max(20e4, 50e4 - (w - 1.2e8) * 0.5);
  return Math.min(c, m);
}
// 한 직업의 비용: th까지는 정해진 비율, 그 위는 실제로 쓴 돈과 정해진 낮은 비율 가운데 큰 쪽. 수입을 넘지 않는다
function txCost1(rev, cost, r, th) { const b = Math.min(rev, th) * r[0]; return Math.min(rev, b + Math.max((rev - th > 0 ? rev - th : 0) * r[1], cost - b)); }
// 한 해의 세금 (지방소득세까지). X: s.tx 꼴
function txCalc(s, X, F) {
  F = F || txFam(s, X.y);
  const sp = {}, B = {}; let rv = 0, biz = 0;
  for (const e of X.sp || []) sp[e[2]] = (sp[e[2]] || 0) + e[0] * txSpK(s, e) / e[1];
  for (const j in X.b || {}) B[j] = [X.b[j][0], X.b[j][1]];
  for (const j in sp) { B[j] = B[j] || [0, 0]; B[j][0] += sp[j]; }
  for (const j in B) rv += B[j][0];
  for (const j in B) { const [r, c] = B[j]; if (r > 0) biz += r - txCost1(r, c, TX_R[j] || TX_R.etc, rv > TX.lim ? TX.lim * r / rv : r); }
  const w = X.w || 0, wi = w - Math.min(TX_WDM, taxSteps(TX_WD, w)), ob = (X.o || 0) * TX.przR, oi = ob > TX.prz ? ob : 0, ded = F.n * TX.me;
  // 배당과 이자: 2,000만 원까지는 뗀 것으로 끝. 넘으면 넘는 몫을 합친 셈과 모두 14%로 본 셈 가운데 큰 쪽 (비교과세 — 62조). 배당 가산과 배당세액공제는 shares.js DIV_TAX
  const D = DIV_TAX, fi = (X.f || 0) + (X.i || 0), ov = Math.max(0, fi - D.free), g = Math.min(X.f || 0, ov) * D.gross, inc = wi + biz + oi, st = x => taxSteps(PIT, Math.max(0, x - ded));
  const base = Math.min(fi, D.free) * D.r0, t = ov ? Math.max(ov * D.r0 + st(inc), st(inc + ov + g) - g) : st(inc);
  const cr = (w > 0 ? TX.std[1] + txWCr(inc + ov > 0 ? t * wi / (inc + ov) : 0, w) : TX.std[0]) + (F.k > 2 ? TX.kid[2] + (F.k - 2) * TX.kidM : TX.kid[F.k]);
  return { tot: (base + Math.max(0, t - cr)) * D.loc + (oi ? 0 : (X.o || 0) * TX.o), biz, wi, sp };
}
// 월급만으로 본 한 해 세금 · 이달까지 떼어야 할 몫 (매달 받는 돈은 열두 달로 늘려 보고, 성과급은 그대로 더한다)
function txWageCum(s, X) {
  const m = calM(s) + 1, F = txFam(s, X.y), f = w => txCalc(s, { y: X.y, w }, F).tot, r = (X.w - X.wb) * 12 / m, a = f(r);
  return a * m / 12 + f(r + X.wb) - a;
}

// ───── 받을 때 ─────
let TX_LAST = 0; // 방금 뗀 세금 (정산서 — music.js billPay)
let TX_SP = 0;   // 지금 받는 돈이 몇 달 치 전속 계약금인지 (earnSp)
function txHold(s, X, h) { h = Math.round(h); if (h > 0) { X.p += h; addMoney(s, -h, '소득세'); } return TX_LAST = Math.max(0, h); }
// 번 돈 v원이 들어왔다 (떼기 전). 미리 떼는 세금을 돌려준다
function txIn(s, v, label, j) {
  TX_LAST = 0; const k = txKind(label, j); if (!k || !(v > 0)) return 0;
  const X = txNow(s);
  if (k === 'w') {
    X.w += v; if (!/월급|강의료/.test(label)) X.wb += v; if (label === '대표 월급') X.cw += v;
    const h = U.clamp(Math.round(txWageCum(s, X) - X.wp), 0, v); X.wp += h; return txHold(s, X, h);
  }
  if (k === 'o') { X.o += v; return txHold(s, X, v * TX.o); }
  const id = TX_R[j] ? j : 'etc';
  if (TX_SP > 12) (X.sp = X.sp || []).push([v, TX_SP, id, Math.min(TX_SP, 12 - calM(s))]);
  else (X.b[id] = X.b[id] || [0, 0])[0] += v;
  return txHold(s, X, v * TX.b);
}
// 여러 해 전속 계약금: 계약한 달 수로 나눠 셈한다 (소득세법 시행령 48조 8호)
function earnSp(s, v, label, j, mon) { TX_SP = mon || 0; try { return earn(s, v, label, j); } finally { TX_SP = 0; } }
// 일하는 데 실제로 쓴 돈 (돌려받으면 음수)
function txCost(s, v, j) { if (!v) return; const X = txNow(s), id = TX_R[j] ? j : 'etc'; (X.b[id] = X.b[id] || [0, 0])[1] += v; }
// 배당 (또는 배당으로 보는 돈): 15.4%를 떼고 뗀 돈을 돌려준다. 받는 돈은 부르는 쪽에서 먼저 적는다
function txDiv(s, x) { if (!(x > 0)) return 0; const X = txNow(s); X.f += x; return txHold(s, X, x * TX.f); }
// 예금 이자: 들어온 돈이 이미 세금을 뗀 값이다
function txInt(s, net) { const X = txNow(s), g = net / (1 - ECON.depTax); X.i += Math.round(g); X.p += Math.round(g) - net; }

// ───── 다음 해 5월 (game.js bodyMonth 끝 — 그달 생활비 · 집세 · 관리비 · 교육비를 낸 다음) ─────
function txMay(s) {
  if (calM(s) !== TX.mon || s.army || !(s.txL || []).length) return; // 군 복무 중이면 전역한 뒤의 5월에
  const L = s.txL, v = L.reduce((a, x) => a + x.v, 0), d = Math.round(L.reduce((a, x) => a + x.d, 0)); delete s.txL;
  if (Math.abs(d) * PX < 1e4) { s.txR = [L[L.length - 1].y, Math.round(v * PX), 0, s.t]; return; }
  s.txR = [L[L.length - 1].y, Math.round(v * PX), Math.round(d * PX), s.t];
  if (d < 0) { addMoney(s, -d, '종합소득세 환급'); return; }
  txPay(s, d);
}
// 모자라면 빚이 된다 (집세 두 달 치는 남긴다). 부모님이 계신 미성년이면 집에서 대 준다
function txPay(s, d, all) {
  const kid = age(s) < 19 && parentsAlive(s).length > 0, keep = all || kid || age(s) < 19 ? 0 : REGION_BY[s.region].rent * 2e4, sh = Math.max(0, d - Math.max(0, s.money - keep));
  if (kid) { if (d > sh) addMoney(s, -(d - sh), '종합소득세'); if (sh) s.mon.familyPaid = (s.mon.familyPaid || 0) + sh; return; }
  addMoney(s, -d, '종합소득세'); if (!sh) return;
  s.money += sh; s.debt += sh;
  if (!all) addLog(s, `종합소득세 ${fmtWon(d)} 가운데 ${josa(fmtWon(sh), '이가')} 모자라 빚이 됐다.`, 'career');
}
// 같은 해의 기록 둘을 합친 것
function txSum(a, b) { const o = Object.assign({}, a, { b: Object.assign({}, a.b), sp: (a.sp || []).concat(b.sp || []) }); for (const k of ['w', 'wb', 'cw', 'f', 'i', 'o']) o[k] = a[k] + b[k]; for (const j in b.b) { const x = o.b[j] || [0, 0]; o.b[j] = [x[0] + b.b[j][0], x[1] + b.b[j][1]]; } return o; }
// 아직 안 낸 세금 (지금까지 번 돈으로 — 돌려받을 돈이면 음수)
function txOwe(s) {
  const X = s.tx, E = X && s.txE && s.txE.y === X.y ? s.txE : null, c = o => txCalc(s, o).tot; // E: 이미 정산을 마친 올해 몫 (txEnd) — 그 뒤에 정리한 회사의 배당 (heir.js coHandover)도 그 위에 얹어 셈한다
  return Math.round((s.txL || []).reduce((a, x) => a + x.d, 0) + (X ? (E ? c(txSum(E, X)) - c(E) : c(X)) - X.p : 0));
}
// 인생이 끝날 때 (game.js endLife): 그때까지의 세금을 모두 정산한다
function txEnd(s) { for (const e of s.tx && s.tx.sp || []) e[3] = e[1] = 1; /* 나눠 셈하던 계약금의 남은 몫도 모두 */ const d = txOwe(s); s.txE = s.tx; delete s.tx; delete s.txL; delete s.txP; if (d > 0) txPay(s, d, 1); else if (d < 0) addMoney(s, -d, '종합소득세 환급'); }
// 달마다 물가만큼 (game.js econStep). d: 한 달 치 줄이는 함수
function txStep(s, d) {
  const X = s.tx; for (const x of s.txL || []) { x.v = d(x.v); x.d = d(x.d); }
  if (!X) return; for (const k of ['w', 'wb', 'cw', 'wp', 'f', 'i', 'o', 'p']) if (X[k]) X[k] = d(X[k]);
  for (const j in X.b) X.b[j] = X.b[j].map(d); for (const e of X.sp || []) { e[0] = d(e[0]); txSpSeen(s, e); }
}

// 그 사람이 받는 돈이 월급인지 (내 회사 직원 · CEO — person.js ernAdd가 적는다) · 활동 수입이면 어느 직업의 비율로 볼지
function txWage(s, p) { const t = s.tracks.agency; return p.co && p.co.sal > 0 || !!(t && t.f) && Object.values(t.f).some(F => F && F.ceo && F.ceo.id === p.id); }
function txJobOf(p) { const j = String(p.job || ''); return /버츄얼|버튜버/.test(j) ? 'vidol' : j === '스트리머' ? 'youtube' : Object.keys(TX_R).find(k => CAREERS[k] && CAREERS[k].n === j) || 'band'; }
// v504: 실제 정산 · 월급을 받는 배우자의 한 달 치 세금 (최근 1년 벌이로 어림 — 본인 공제만)
function txSpouse(s, p) {
  const v = ern12(s, p); if (!(v > 0)) return 0;
  const X = txNew(calY(s)); if (p.ern.wg) X.w = v; else X.b[txJobOf(p)] = [v, 0];
  return txCalc(s, X, { n: 1, k: 0 }).tot / 12;
}

// ───── 창의 미리 보기 (대표 월급 · 3월 결산) ─────
// 한 해 동안 버는 다른 돈: 올해 지금까지와 지난해 가운데 많은 쪽 (연초에는 지난해로 본다). 배당과 이자는 올해 받은 것
function txBase(s) {
  const A = txNow(s), P = s.txP, sum = X => X.w + X.o + Object.values(X.b).reduce((a, x) => a + x[0], 0), B = P && P.y === A.y - 1 && sum(P) > sum(A) ? P : A;
  return { y: A.y, w: B.w, wb: B.wb, cw: B.cw, b: B.b, o: B.o, sp: A.sp, f: A.f, i: A.i };
}
// 배당 x원을 더 받으면: { now 지금 떼는 세금, may 5월에 더 낼 세금 }
function txDivPv(s, x) { const X = txBase(s), now = Math.round(x * TX.f); return { now, may: Math.max(0, Math.round(txCalc(s, Object.assign({}, X, { f: X.f + x })).tot - txCalc(s, X).tot - now)) }; }
// 대표 월급을 한 해에 y원 받으면: { now 달마다 떼는 세금, may 5월에 더 낼 세금 }
function txPayPv(s, y) {
  const X = txBase(s), w0 = X.w - X.cw, f = o => txCalc(s, Object.assign({ y: X.y }, o)).tot, h = f({ w: w0 + y }) - f({ w: w0 });
  return { now: Math.round(h / 12), may: Math.max(0, Math.round(f(Object.assign({}, X, { w: w0 + y })) - f(Object.assign({}, X, { w: w0 })) - h)) };
}
function txPayRows(s, y) { if (!(y > 0)) return []; const V = txPayPv(s, y); return [['달마다 떼는 세금', V.now * PX >= 1e4 ? `−${fmtWon(V.now)}` : '없음'], ['다음 해 5월에 더 낼 세금', V.may * PX >= 1e4 ? `−${fmtWon(V.may)}` : '없음']]; }
// v504: 재정 창의 '세금' 칸. 0원인 줄은 빼고, 적을 것이 없으면 칸도 없다
function txPanel(s) {
  const X = s.tx && s.tx.y === calY(s) ? s.tx : null, R = s.txR, C = X && txCalc(s, X), big = v => Math.abs(v) * PX >= 1e4, row = (k, v, c, t) => `<div class="mon-row${t ? ' total' : ''}"><span>${k}</span><b${c ? ` class="${c}"` : ''}>${fmtWon(Math.abs(v))}</b></div>`;
  const act = X ? Object.values(X.b).reduce((a, x) => a + x[0], 0) + Object.values(C.sp).reduce((a, v) => a + v, 0) : 0; let h = '';
  if (X) for (const [k, v] of [['올해 월급', X.w], ['올해 활동 수입', act], ['올해 상금', X.o], ['올해 배당과 이자', X.f + X.i], ['미리 낸 세금', X.p]]) if (big(v)) h += row(k, v);
  const d = X ? C.tot - X.p : 0; if (h) h += big(d) ? row(d > 0 ? '내년 5월에 낼 세금' : '내년 5월에 돌려받을 세금', d, d > 0 ? 'neg' : 'pos', 1) : row('내년 5월에 낼 세금', 0, '', 1);
  const L = (s.txL || []).reduce((a, x) => a + x.d, 0), w = s.army ? '전역한 뒤 5월에' : calM(s) < TX.mon ? '올해 5월에' : '내년 5월에'; if (big(L)) h = row(`${w} ${L > 0 ? '낼' : '돌려받을'} 세금 (지난해까지 번 돈)`, L, L > 0 ? 'neg' : 'pos') + h; // 가장 급한 것이 맨 위
  if (R && R[2]) { const y = calY(s) - Math.floor((s.t - R[3] + 11 - calM(s)) / 12); if (y >= calY(s) - 1) h += row(`${y === calY(s) ? '올해' : '지난해'} 5월에 ${R[2] > 0 ? '낸' : '돌려받은'} 세금`, R[2] / PX); }
  return h ? `<div class="sec-h">🧾 세금</div>${h}` : '';
}

// 백과사전 (생활 — 세금)
const TX_DD = [
  ['종합소득세', '한 해에 번 돈을 모두 합쳐 셈하는 세금. 받을 때 조금씩 미리 떼고, 다음 해 5월에 한 해 몫을 셈해 모자란 만큼 낸다 (미리 낸 돈이 더 많으면 돌려받는다). 용돈 · 장학금 · 아르바이트 · 군 복무 월급 · 합의금과 돈 굴리기의 주식 수익에는 없다'],
  ['월급 · 성과급', '달마다 세금을 떼고 받는다. 월급만 있으면 5월에 더 낼 돈이 거의 없다'],
  ['활동 수입', '정산 · 출연료 · 원고료 · 저작권료 · 강의료 · 계약금 · 방송 후원. 받을 때 2.2%만 떼고 나머지는 다음 해 5월에 낸다. 여러 해 전속 계약금은 계약한 햇수로 나눠 셈한다'],
  ['상금', '받을 때 4.4%를 뗀다. 한 해 상금이 1,500만 원까지면 그것으로 끝이고, 넘으면 상금의 20%를 다른 소득과 합친다'],
  ['배당 · 이자', '받을 때 15.4%를 뗀다. 한 해에 합쳐 2,000만 원까지면 그것으로 끝이고, 넘는 몫은 다른 소득과 합친다'],
  ['세율', '번 돈에서 빼 줄 것을 뺀 나머지에 붙는다 (지방소득세까지): 1,400만 원까지 6.6% · 5,000만 16.5% · 8,800만 26.4% · 1억 5,000만 38.5% · 3억 41.8% · 5억 44% · 10억 46.2% · 그 위 49.5%. 구간은 물가를 따라 오른다'],
  ['빼 주는 것', '월급은 적을수록 많이 빼 준다. 활동 수입은 일하는 데 쓴 돈을 뺀다: 한 해 4,000만 원까지는 직업마다 정해진 비율 (가수 13.5% · 배우 29% · 작가 58.7% · 1인 방송 64.1% 등), 그 위는 실제로 쓴 제작비와 정해진 낮은 비율 가운데 큰 쪽. 다 못 뺀 제작비는 다음 해로 넘어간다'],
  ['가족', '본인 · 거의 벌지 않는 배우자 · 스무 살까지의 자녀 한 명마다 150만 원을 뺀다. 열세 살부터 스무 살까지의 자녀가 있으면 세금에서 25만 원 (둘 55만 · 셋 95만)을 더 뺀다'],
  ['돈이 모자랄 때', '집세 두 달 치를 남기고 모자란 만큼은 빚이 된다. 부모님이 계신 미성년이면 집에서 대 준다. 군 복무 중이면 전역한 뒤의 5월로 미룬다'],
];
