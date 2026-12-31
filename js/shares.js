'use strict';
// v487: 주식회사 ① — 주식 수 · 주가 · 주식 사기 (돈 넣기) · 대표 월급 · 3월 결산과 배당 · 배당 세금
// 사용자 (2026-12-28): "회사가 버는 돈은 그때만큼으로 하되 개인이 가져갈 수 있는 회사 돈은 줄이자. 주식회사 개념을 만들어서" ·
//   "(순이익-법인세-사내유보금) 중에 지분율에 따라 받는 걸로" · "사내유보금은 대표가 정하도록 하자" ·
//   (2026-12-29): "몇주를 살지 정하면 주가를 곱해서 금액이 결정 나야지 / 주식수를 변경할 때마다 그게 얼마인지는 바로바로 보여주고"
// 회사 돈이 내 돈이 되는 길: 대표 월급 · 해마다 받는 배당 · 회사를 정리할 때 (예전 '돈 꺼내기'는 없앴다)
//
// 저장 (내가 세운 회사 s.tracks.agency에만 — 맡은 회사 t.hire에는 없다)
//   t.sh = [[주주, 주식 수], …]  주주: 사람 번호 (나는 s.me)
//   t.px   주가 (게임 안의 돈 — 다음 결산까지 화면 금액이 그대로이게 econStep이 달마다 물가만큼 깎는다. 원 아래도 남긴다)
//   t.payR 대표 월급 (상한의 몇 배 0~1) · t.keepR 지난 결산에서 회사에 남긴 비율 0~1 (처음 1) · t.agA 결산 창 없이 지난 비율대로
//   t.ag = { y, net, tax } 아직 나누지 않은 지난해 몫 (1월에 모든 분야를 더해 적는다 — 1월 평가에서 문 닫는 자회사 것까지. 3월까지 econStep이 물가만큼 깎는다) · t.agY 마지막으로 나눈 해
//   t.ni   최근 세 해 세후 순이익 (가까운 해부터 — 그해의 게임 안 돈 그대로) · t.dvH = [[몇 년 몫, 나눌 수 있는 돈, 배당, 전체 주식 수, 내가 받은 배당 (세금 떼기 전), 뗀 세금], …] (그때 돈 그대로)
//   v490: t.fnd = { mode 'new' 새 주식 · 'sell' 내 주식, n 주식 수, at 공고한 달 } · t.fndT 마지막 공고 달 · t.pxT = [거래한 한 주 값, 달] · t.shC = { 주주: 낸 돈 } (나는 t.inv)
  //         t.fdv 최근 다섯 결산에 배당했나 (1 · 0, 가까운 해부터) · t.fg = { f, L: 달마다 팬 · 구독자 (서치펌은 쌓인 성사 수) }
// 물가: 액면 5,000원은 그때 돈이다 (화면에서 늘 5,000원). 주식 수는 물가와 상관없다
const CO_PAR = 5000;
//   비상장주식 평가 (상속세 및 증여세법 시행령 54조): 1주당 순손익가치 (최근 3년 3 · 2 · 1 ÷ 10%)와 순자산가치를 3 : 2로, 순자산가치의 80% 아래로는 안 내려간다. 세운 지 3년이 안 되면 순자산가치만
const SH = { yr: 36, wt: [3, 2, 1], rt: 0.1, wn: 3, wa: 2, fl: 0.8, minN: 10000 };
//   배당소득세 (지방소득세 10%까지): 2,000만 원까지 14% · 넘는 몫은 종합소득세율 — 배당에 11%를 얹어 셈한 뒤 그만큼 빼 준다 (배당세액공제 — 소득세법 17조 3항, 2027년부터의 값). 구간은 법인세 (CO_TAX)처럼 물가를 따라간다
const DIV_TAX = { free: 2000e4, r0: 0.14, gross: 0.11, loc: 1.1 };
const PIT = [[1400e4, 0.06], [5000e4, 0.15], [8800e4, 0.24], [1.5e8, 0.35], [3e8, 0.38], [5e8, 0.40], [10e8, 0.42], [Infinity, 0.45]];
function taxSteps(T, x) { let tax = 0, lo = 0; for (const [hi, r] of T) { if (x <= lo) break; tax += (Math.min(x, hi) - lo) * r; lo = hi; } return tax; }
function divTax(d) {
  const D = DIV_TAX; if (!(d > 0)) return 0;
  const b = d * D.r0, o = d - D.free;
  return Math.round((o <= 0 ? b : Math.max(b, D.free * D.r0 + taxSteps(PIT, o * (1 + D.gross)) - o * D.gross)) * D.loc);
}

// ───── 주식 · 주가 ─────
function shPar() { return CO_PAR / PX; }
function shLive(s) { return coOn(s) && shOn(coT(s)); } // 창을 내려 둔 사이에 회사가 문을 닫았을 수 있다
function shOn(t) { return !!(t && t.f && t.st === 'active' && !t.hire); }
// 주식 기록이 없으면 내가 모두 가진 것으로 읽는다 (넣은 돈 ÷ 5,000원 · 적어도 만 주)
function shFix(s, t) {
  if (!shOn(t)) return;
  if (!Array.isArray(t.sh)) t.sh = [[s.me, Math.max(SH.minN, Math.round((t.inv || 0) * PX / CO_PAR))]];
  if (!(t.px >= 0)) t.px = shPxNew(s, t);
}
function shTot(t) { return ((t && t.sh) || []).reduce((a, x) => a + x[1], 0); }
function shN(t, k) { const r = ((t && t.sh) || []).find(x => x[0] === k); return r ? r[1] : 0; }
function shPct(t, k) { const n = shTot(t); return n ? shN(t, k) / n : 0; }
function shSolo(s, t) { return ((t && t.sh) || []).every(x => x[0] === s.me || !x[1]); }
function shCap(t) { return (t.px || 0) * shTot(t); }
function shName(s, k) { const x = s.people[k], r = !x && s.w && s.w.P ? s.w.P[k] : null; return x ? x.name : r ? r.n : ''; }
// 새 주식 한 주의 값: 주가 (액면 아래로는 내지 않는다)
function shPrice(t) { return Math.max(t.px || 0, shPar()); }
// 가진 것으로 본 값: 회사 돈 (빚이면 빼기) + 사옥 보증금 + 방
function shNet(s, t) { return coFields(t).reduce((a, f) => a + (t.f[f].money || 0), 0) + coBlds(t).reduce((a, b) => { const B = coBldB(t, b); return a + (B ? (B.dep || 0) + (B.rooms || []).reduce((n, R) => n + (coRoomVal(R.k, R.w, R.lv) || 0), 0) : 0); }, 0); }
// 결산 때 다시 매기는 주가. less: 이번에 나갈 배당 (창에서 미리 볼 때)
function shPxNew(s, t, less) {
  const n = shTot(t); if (!n) return 0;
  const N = shNet(s, t) - (less || 0), L = t.ni || [];
  if (s.t - (coF(t).since || 0) < SH.yr || !L.length) return Math.max(0, N) / n;
  const W = SH.wt.slice(0, L.length), E = Math.max(0, L.slice(0, W.length).reduce((a, v, i) => a + v * W[i], 0) / W.reduce((a, v) => a + v, 0));
  return Math.max(0, (E / SH.rt * SH.wn + N * SH.wa) / (SH.wn + SH.wa), N * SH.fl) / n;
}
// 새 주식 n주를 찍어 v원을 받는다 (증자). 주가 아래로 낸 만큼 (또는 주가가 액면보다 낮아 비싸게 낸 만큼) 주가가 섞인다
function shIssue(s, t, k, n, v) {
  const a = shTot(t), r = t.sh.find(x => x[0] === k);
  t.px = ((t.px || 0) * a + v) / (a + n);
  if (r) r[1] += n; else t.sh.push([k, n]);
}
function shNT(n) { return `${Math.round(n).toLocaleString()}주`; }
function shPxT(v) { const x = Math.round((v || 0) * PX); return x < 1e6 ? `${x.toLocaleString()}원` : fmtWonR(x); }
function shPcT(r) { return `${(Math.round(r * 1000) / 10).toLocaleString()}%`; }

// ───── 주식 사기 (혼자면 '돈 넣기', 다른 주주가 있으면 '주식 매입' — 하는 일은 같다: 회사가 새 주식을 찍고 내가 산다) ─────
function shBuyN(s, t) { return shSolo(s, t) ? '돈 넣기' : '주식 매입'; }
function shBuyMax(s, t) { return s.money > 0 ? Math.floor(s.money / shPrice(t) + 1e-6) : 0; }
E({
  id: 'co_money', cat: '주주', tag: 'career',
  title: s => shBuyN(s, coT(s)),
  cond: s => coOn(s) && !coT(s).hire,
  init(s) { shFix(s, coT(s)); },
  text: s => { const t = coT(s); return `「${t.name}」의 새 주식을 산다. 몇 주를 살까?\n\n주가 ${shPxT(shPrice(t))} · 회사 돈 ${fmtWon(coM(t))} · 내 돈 ${fmtWon(s.money)}`; },
  form: s => { const t = coT(s), mx = shBuyMax(s, t); return [{ k: 'n', type: 'num', label: '살 주식 수', unit: '주', value: Math.min(mx, Math.max(1, Math.round(1e8 / PX / shPrice(t)))), max: mx, sub: `${shNT(mx)}까지` }]; },
  calc(s, d, v) {
    const t = coT(s), n = numVal(v.n), p = shPrice(t), a = shN(t, s.me), T = shTot(t);
    return [['낼 돈', fmtWon(n * p), 1], ['거래 뒤 내 주식', `${shNT(a + n)} / ${shNT(T + n)}`], ['거래 뒤 내 지분율', `${shPcT(a / T)} → ${shPcT((a + n) / (T + n))}`]];
  },
  submitT: s => shBuyN(s, coT(s)),
  cancel: () => '',
  submit(s, d, v) {
    if (!shLive(s)) return { log: '' };
    const t = coT(s), n = numVal(v.n), mx = shBuyMax(s, t);
    if (!(n > 0)) return { err: '몇 주를 살지 정해 주세요' };
    if (n > mx) return { err: `내 돈으로는 ${shNT(mx)}까지 살 수 있어요` };
    const p = shPrice(t), x = Math.min(s.money, Math.round(n * p));
    coDeposit(s, t, x, n);
    return { log: `「${t.name}」 새 주식 ${shNT(n)}를 한 주 ${shPxT(p)}에 샀다. ${josa(fmtWon(x), '이가')} 회사 돈이 됐다.` };
  },
});

// ───── 대표 월급 ─────
// 0원 ~ 같은 크기 회사의 전문 CEO가 받을 금액 (ceoPay — 내 사업 실력으로). 전문 CEO에게 맡긴 동안 · 군 복무와 교사로 자리를 비운 동안에는 없다. 회사 돈이 모자라면 있는 만큼만 (빚으로는 안 나간다)
function shPayMax(s, t) { const m = coMainF(t); return ceoPay(coTier(t, m), lv(me(s), 'biz'), m); }
function shPayOn(s, t) { return shOn(t) && !coCeo(t, coMainF(t)) && !coAway(s); }
//   만 원 단위는 그때 돈으로 맞춘다 (물가가 올라도 창에서 정한 금액 그대로)
function shPay(s, t) { return shPayOn(s, t) ? Math.round(Math.round(shPayMax(s, t) * U.clamp(t.payR || 0, 0, 1) * PX / 1e4) * 1e4 / PX) : 0; }
function shPayMonth(s, t) {
  const v = Math.min(shPay(s, t), Math.floor(Math.max(0, coM(t))));
  if (!(v > 0)) return;
  coOut(t, v, '대표 월급', coMainF(t)); t.out = (t.out || 0) + v;
  addMoney(s, v, '대표 월급', true); jobEarnAdd(s, 'agency', v); txIn(s, v, '대표 월급', 'agency'); // v503 (tax.js)
}
function shPayTx(s, t) { return !shPayOn(s, t) ? (coCeo(t, coMainF(t)) ? 'CEO에게 맡긴 동안 없음' : '없음') : t.payR > 0 ? `월 ${fmtWon(shPay(s, t))}` : '없음'; }
E({
  id: 'co_pay', cat: '주주', tag: 'career', title: '대표 월급',
  cond: s => coOn(s) && shPayOn(s, coT(s)),
  text: s => { const t = coT(s); return `「${t.name}」에서 달마다 얼마를 받을까?\n\n회사 돈 ${fmtWon(coM(t))} · 매달 꼭 나가는 돈 ${fmtWon(coFixed(s, t))}`; },
  form: s => { const t = coT(s), mx = Math.floor(shPayMax(s, t) * PX / 1e4); return [{ k: 'n', type: 'num', label: '월급', unit: '만 원', value: Math.round(mx * (t.payR || 0)), max: mx }]; },
  calc(s, d, v) { const t = coT(s), n = Math.min(numVal(v.n) * 1e4 / PX, shPayMax(s, t)); return [['한 달', n ? fmtWon(n) : '없음', 1], ['한 해', n ? fmtWon(n * 12) : '없음'], ...txPayRows(s, n * 12), ['매달 꼭 나가는 돈', fmtWon(coFixed(s, t) - shPay(s, t) + n)]]; },
  cancel: () => '',
  submit(s, d, v) { if (!shLive(s) || !shPayOn(s, coT(s))) return { log: '' }; const t = coT(s), mx = shPayMax(s, t); t.payR = U.clamp(numVal(v.n) * 1e4 / PX / mx, 0, 1); if (t.payR > 0.999) t.payR = 1; return { log: t.payR > 0 ? `대표 월급을 월 ${josa(fmtWon(shPay(s, t)), '으로')} 정했다.` : '대표 월급을 받지 않기로 했다.' }; },
});

// ───── v488: 대표가 내 회사 소속으로 활동한 돈 ─────
// 그 회사의 다른 아티스트와 같은 비율: 기획사는 회사 몫 CO_CUT, 버츄얼 기획사는 coVCut (v496), MCN은 처음 영입할 때의 회사 몫, 레이블은 LB_CUT_MY.
//   내 레이블 소속 밴드는 돈이 들어오기 전에 레이블 몫을 이미 뗐다 (music.js lbIn) — 나머지가 모두 내 몫
function ownCut(f, j) { return f === 'label' ? (j === 'band' ? 0 : LB_CUT_MY) : f === 'mcn' ? CO_MCN_CUTS[1] : f === 'vidol' ? coVCut(S && S.tracks && S.tracks.agency) : CO_CUT; }
//   음반 제작비는 다른 아티스트처럼 (company.js coSettle — g.debt) 내 몫에서 먼저 갚는다. 공연 · 편집자 비용은 회사가 낸다
const OWN_REC = ['밴드 새 곡 제작비', '신곡 제작비', '기획 · 데모곡', '곡 구입비'];
function ownOwe(t, j, v, label) { if (v > 0 && OWN_REC.includes(label)) { const O = t.owe = t.owe || {}; O[j] = (O[j] || 0) + v; } }
//   돌려주는 값 (정산서 — music.js billPay): { my 실제로 받은 돈, x 갚은 제작비, cut 회사 몫, left 남은 제작비, lb }
function ownPay(s, t, f, j, v, c0) { // c0: 회사 몫을 정해 줄 때 (game.js royalties)
  const cut = c0 != null ? c0 : ownCut(f, j); let my = Math.round(v * (1 - cut)); const o = t.owe && t.owe[j] || 0, x = Math.min(o, my);
  if (x > 0) { my -= x; if (o - x > 0) t.owe[j] = o - x; else delete t.owe[j]; }
  const R = { my: Math.max(0, my), x, cut, left: Math.max(0, o - x), lb: f === 'label' };
  if (!(my > 0)) return R;
  coOut(t, my, '대표 활동 정산', f); addMoney(s, my, '내 회사 정산', true); jobEarnAdd(s, j, my); txIn(s, my, '내 회사 정산', j); return R;
}
// ───── v488: 정리 ─────
// 남은 회사 돈을 주주가 지분율대로 나눈다. 넣은 돈을 넘는 몫은 배당으로 보고 세금을 뗀다 (의제배당 — 소득세법 17조)
function shLiq(s, t) {
  shFix(s, t); const v = Math.round(t.money), P = shSplit(v, t.sh), mine = (P.find(x => x[0] === s.me) || [0, 0])[1], g = Math.max(0, mine - t.inv), F = coF(t);
  for (const [h, x] of P) if (h !== s.me) shOutTo(s, h, x, shPct(t, h), Math.max(0, x - ((t.shC || {})[h] || 0))); // v490
  F.money = (F.money || 0) - v; coSync(t); t.out += mine; coLed(t, '내가 꺼낸 돈', -v);
  addMoney(s, mine, '회사 정리하고 남은 돈'); const tax = txDiv(s, g); // v503: 다른 소득과 합치는 것은 다음 해 5월에 (tax.js)
  if (g > 0) { s.earned += g; s.mon.ent += g; s.lastEntT = s.t; jobEarnAdd(s, 'agency', g); }
  return `${mine < v ? `남은 회사 돈 ${fmtWon(v)}을 주주가 지분율대로 나눴다. ${fmtWon(mine - tax)}을 받았다` : `남은 회사 돈 ${fmtWon(v)} 가운데 ${josa(fmtWon(mine - tax), '을를')} 받았다`}${tax ? ` (배당 세금 ${fmtWon(tax)}을 뗐다)` : ''}.`;
}
// 내가 가진 주식의 값 (재산에 넣는다). 빚이 더 많은 회사면 0
function shMine(s) { return shMineL(s).reduce((a, x) => a + x[2], 0); } // v491: 세계 회사의 주식도 (shtop.js)

// ───── 3월 결산 ─────
// 나눌 수 있는 돈 = 지난해 순이익 − 법인세 (모든 분야의 합). 현금은 모회사 돈에서 나간다 (모자라면 있는 만큼만)
// 1월 (company.js coTaxYear — 1월 평가 앞): 지난해 순이익과 법인세를 적어 둔다. 순이익은 지난 손해를 빼기 전 값 (F.tax.net), 법인세는 한 해 몫 (8월에 미리 낸 것까지)
function shJan(s, t) {
  if (!shOn(t)) return;
  const T = coFields(t).map(f => t.f[f].tax), net = T.reduce((a, x) => a + x.net, 0), tax = T.reduce((a, x) => a + x.due, 0);
  t.ag = { y: calY(s) - 1, net, tax }; t.ni = [net - tax].concat(t.ni || []).slice(0, SH.wt.length);
}
//   3월 법인세 · 그달 비용 · 월급까지 나간 뒤에 부른다 (company.js coMonth0 끝 — 창으로 정할 때와 창 없이 나눌 때의 회사 돈이 같게). 나눌 것이 있으면 결산 창, 군 복무 중이거나 '창 없이'를 골랐으면 지난 비율대로
function shAgmD(s, t) { const A = t.ag || { y: calY(s) - 1, net: 0, tax: 0 }, net = Math.round(A.net), tax = Math.round(A.tax); return { y: A.y, net, tax, D: Math.max(0, net - tax) }; }
function shPayMaxOut(t, D) { return Math.max(0, Math.min(D, Math.floor(coM(t)))); }
function shMarch(s, t) {
  if (!shOn(t)) return;
  shFix(s, t);
  const d = shAgmD(s, t);
  if (!(d.D > 0) || !(shPayMaxOut(t, d.D) > 0) || s.army || t.agA) { shAgmDo(s, t, d, t.keepR == null ? 1 : t.keepR, true); return; }
  t.px = shPxNew(s, t);
  queueEv(s, 'co_agm', 0, d);
}
// 배당을 나누고 주가를 다시 매긴다. r: 회사에 남기는 비율
function shAgmDo(s, t, d, r, auto) {
  r = U.clamp(r, 0, 1);
  if (t.agY >= d.y) return { v: 0, mine: 0, tax: 0 }; // 한 해에 한 번만
  t.agY = d.y; const had = !!t.ag; delete t.ag;
  const T = shTot(t), v = Math.min(shPayMaxOut(t, d.D), Math.round(d.D * (1 - r))), F = coF(t);
  let mine = 0, tax = 0;
  if (v > 0 && T > 0) {
    F.money -= v; F.re = (F.re || 0) - v; coSync(t); coLed(t, '주주 배당', -v);
    const P = shSplit(v, t.sh); mine = (P.find(x => x[0] === s.me) || [0, 0])[1];
    for (const [h, x] of P) if (h !== s.me) shOutTo(s, h, x, shPct(t, h), x); // v490: 다른 주주
    if (mine > 0) { t.out = (t.out || 0) + mine; addMoney(s, mine, '배당', true); jobEarnAdd(s, 'agency', mine); tax = txDiv(s, mine); /* v503 */ }
  }
  t.px = shPxNew(s, t);
  if (had) t.fdv = [v > 0 ? 1 : 0].concat(t.fdv || []).slice(0, SHI.dy); // v490
  for (const [h] of t.sh) if (String(h).startsWith('c:')) { const c = s.w.C[h.slice(2)]; if (c && c.sh) c.px = wcoPx0(s, h.slice(2), c); }
  shFundDue(s, t);
  if (d.D > 0) (t.dvH = t.dvH || []).unshift([d.y, Math.round(d.D * PX), Math.round(v * PX), T, Math.round(mine * PX), Math.round(tax * PX)]);
  if (auto && v > 0) addLog(s, shAgmLog(t, d, v, mine, tax), 'career');
  return { v, mine, tax };
}
function shAgmLog(t, d, v, mine, tax) { return `「${t.name}」 ${d.y}년 결산: ${v > 0 ? `배당 ${fmtWon(v)}. 내가 받은 돈 ${fmtWon(mine - tax)} (세금 ${fmtWon(tax)}을 뗐다)` : `번 돈 ${fmtWon(d.D)}을 모두 회사에 남겼다`}.`; }
E({
  id: 'co_agm', cat: '주주', tag: 'career', card: 'agm-card',
  title: (s, d) => `「${coT(s).name}」 ${d.y}년 결산`,
  cond: s => coOn(s) && shOn(coT(s)),
  text: () => '',
  html: (s, d) => calcHTML([['지난해 순이익', fmtWon(d.net)], ['법인세', d.tax ? `−${fmtWon(d.tax)}` : '없음'], ['나눌 수 있는 돈', fmtWon(d.D), 1]]),
  form: (s, d) => [{ k: 'n', type: 'num', label: '회사에 남길 돈', unit: '%', value: Math.round((coT(s).keepR == null ? 1 : coT(s).keepR) * 100), max: 100, st: [10, 50], mxT: '모두' }, { k: 'a', type: 'opt', label: '다음 해부터 창 없이 이 비율로', on: false, after: 1 }],
  calc(s, d, v) {
    const t = coT(s), r = U.clamp(numVal(v.n) / 100, 0, 1), x = Math.min(shPayMaxOut(t, d.D), Math.round(d.D * (1 - r))), T = shTot(t), P = shSplit(x, t.sh), me1 = (P.find(h => h[0] === s.me) || [0, 0])[1], V = txDivPv(s, me1), tx = V.now;
    return [['회사에 남길 돈', fmtWon(d.D - x)], ['배당', x ? `${fmtWon(x)} (한 주 ${shPxT(x / T)})` : '없음']]
      .concat(shSolo(s, t) ? [] : t.sh.filter(h => h[0] !== s.me && h[1] > 0).map(h => [`${shWN(s, h[0])} ${shPcT(h[1] / T)}`, fmtWon((P.find(q => q[0] === h[0]) || [0, 0])[1])]))
      .concat([['지금 떼는 세금', tx ? `−${fmtWon(tx)}` : '없음'], ['내가 받는 돈', fmtWon(me1 - tx), 1], ['다음 해 5월에 더 낼 세금', V.may * PX >= 1e4 ? `−${fmtWon(V.may)}` : '없음'], ['새 주가', shPxT(shPxNew(s, t, x))]]);
  },
  submitT: () => '결정',
  submit(s, d, v) {
    if (!shLive(s)) return { log: '' };
    const t = coT(s); shFix(s, t);
    t.keepR = U.clamp(numVal(v.n) / 100, 0, 1); if (v.a) t.agA = 1;
    const o = shAgmDo(s, t, d, t.keepR), m = coMainF(t);
    //   v358 → v487: 내 경영 성향 기록 (배당한 뒤 남긴 자본 ÷ 세계 회사가 배당 전에 남기는 돈 — WCO_FIN.bufM달 치 고정비)
    if (o.v > 0) coTdAdd(s, t, m, 'bfS', Math.log(U.clamp(coM(t) / Math.max(1, coFixed(s, t, m) * WCO_FIN.bufM), 0.25, 4)), 'bfN');
    return { log: shAgmLog(t, d, o.v, o.mine, o.tax) };
  },
});

// ───── v489: 세계 회사의 주주 ─────
// s.w.C[k].sh = [[주주, 주식 수], …] (내 회사와 같은 꼴). 주주: 세계 사람 번호 · 나 (s.me) · 'c:' + 세계 회사 열쇠 · 'gov' (나라 — 배당만 받고 대표를 정할 때는 세지 않는다)
//   c.px 주가 · c.nh 최근 세 해 세후 순이익 (가까운 해부터). 세계 회사의 돈은 물가로 깎지 않는 값이라 (worldco.js c.m) 주가도 그대로 둔다
//   처음 주주: 그 회사의 회장 (s.w.wo)이 있으면 그 사람, 없으면 대표. 새로 생긴 회사는 세운 사람 (대표). 그 뒤로는 대표가 바뀌어도 주식은 주인을 따라간다
//   사람의 재산 r.mw (만 원): 세금을 뗀 배당이 쌓인다 — 투자할 돈
const WSH = { par: 5000, min: 10000, yr: 3 };
function wcoShOk(k) { return wcoMoneyOK(wcoSlot(k)); }
function wcoOwner0(s, k, c) { const sl = wcoSlot(k), id = s.w.wo && s.w.wo[sl.n]; return id && wcoAlive(s, id) ? id : c.ceo && wcoAlive(s, c.ceo) ? c.ceo : null; }
function wcoShNew(s, k, c) {
  const o = wcoOwner0(s, k, c); if (!o) return;
  c.sh = [[o, Math.max(WSH.min, Math.round(Math.max(0, c.m || 0) / WSH.par / 1000) * 1000)]]; c.px = wcoPx0(s, k, c);
}
function wcoSh(s, k) { const c = wcoOn(s) && s.w.C[k]; if (!c || !wcoShOk(k)) return []; if (!c.sh) wcoShNew(s, k, c); return c.sh || []; }
// 주가: 내 회사와 같은 비상장주식 평가 (사옥 · 방은 세계 회사 장부에 없다)
function wcoPx0(s, k, c) {
  const n = shTot(c); if (!n) return 0; const N = (c.m || 0) + shHold(s, k), L = c.nh || [];
  if (calY(s) - c.y0 < WSH.yr || !L.length) return Math.max(0, N) / n;
  const W = SH.wt.slice(0, L.length), E = Math.max(0, L.reduce((a, v, i) => a + v * (W[i] || 0), 0) / W.reduce((a, v) => a + v, 0));
  return Math.max(0, (E / SH.rt * SH.wn + N * SH.wa) / (SH.wn + SH.wa), N * SH.fl) / n;
}
//   v490: 그 회사가 가진 다른 회사 주식의 값 (내 회사 · 세계 회사 — 지금 주가 그대로)
function shHold(s, k) { const H = 'c:' + k, t = coOn(s) ? coT(s) : null, C = s.w.C; let v = t && shOn(t) && t.sh ? shN(t, H) * (t.px || 0) : 0; for (const q in C) if (q !== k && C[q].sh) { const n = shN(C[q], H); if (n) v += n * (C[q].px || 0); } return v; }
// 회사가 받는 배당 가운데 법인세 바탕에서 빼는 몫 (수입배당금 익금불산입 — 법인세법 18조의2: 지분 50%부터 모두 · 20%부터 80% · 그 아래 30%)
function shCorpX(p) { return p >= 0.5 ? 1 : p >= 0.2 ? 0.8 : 0.3; }
// 한 사람이 한 해에 받는 배당은 합쳐서 세금을 셈한다 (누진세 — 내 회사와 세계 회사를 모두 합쳐서). B: shMyB(s) { 사람 번호: 올해 받은 배당 }
function divTaxAdd(B, id, x) { const a = B[id] || 0; B[id] = a + x; return divTax(a + x) - divTax(a); }
// 배당을 주주에게 (3월 — worldco.js wcoMoneyMonth)
function wcoDivPay(s, k, c) {
  const v = c.dv || 0, L = wcoSh(s, k), T = shTot(c), B = shMyB(s);
  if (v > 0 && T > 0) for (const [h, x] of shSplit(Math.round(v), L)) {
    if (h === s.me) { const y = Math.round(x); addMoney(s, y, '배당', true); const tx = txDiv(s, y), g = y - tx; /* v503 */ s.shOut = (s.shOut || 0) + Math.round(x); /* v499: 인생 결산의 받은 배당 */ addLog(s, `「${wcoSlot(k).n}」에서 배당 ${fmtWon(g)}을 받았다 (세금 ${fmtWon(tx)}을 뗐다).`, 'career'); }
    else shOutTo(s, h, x, shPct(c, h), x);
  }
  c.px = wcoPx0(s, k, c);
}
// 사람마다 올해 받은 배당 (해가 바뀌면 새로)
function shMyB(s) { const y = calY(s); if (!s.dvY || s.dvY.y !== y) s.dvY = { y }; return s.dvY; }
//   사람에게 (세금을 뗀 돈): 내 자녀는 모은 돈 (kid.js x.sv), 그 밖은 재산 r.mw (만 원 — 1만 원 아래도 남긴다)
function shToP(s, h, v) { const x = s.people[h], r = s.w.P[h]; if (x && kidOwn(x)) x.sv = (x.sv || 0) + Math.round(v); else if (r || x) { const z = r || x; z.mw = Math.round((z.mw || 0) * 1e4 + v) / 1e4; } /* 세계 기록이 없는 가족은 사람 기록에 */ }
//   주주 한 쪽에게 (나는 부르는 쪽에서): x 받는 돈 · p 지분율 · g 세금이 붙는 몫 (배당은 모두, 정리할 때는 낸 돈을 넘는 몫). 나라 몫은 나라로
function shOutTo(s, h, x, p, g) { if (!(x > 0) || h === 'gov') return; if (String(h).startsWith('c:')) shToCo(s, h.slice(2), x, p, g); else shToP(s, h, x - divTaxAdd(shMyB(s), h, g)); }
function shToCo(s, k, x, p, g) {
  const t = wcoMineT(s, k), c = s.w.C[k];
  if (t) { const e = shCorpX(p); coIn(t, x * e, '배당 받음', t.main); coIn(t, x * (1 - e), '투자 배당', t.main); return; } // '투자 배당'은 법인세 바탕에 들어간다
  if (!c || c.m == null) return; c.m = Math.round(c.m + x); c.dt = Math.round((c.dt || 0) + (g == null ? x : g) * (1 - shCorpX(p)));
  c.dq = Math.round((c.dq || 0) + (g == null ? x : g) * shCorpX(p)); // 세금이 안 붙는 몫 — 순이익에는 들어간다
}
// ── 주주가 세상을 떠나면 · 주주 회사가 문을 닫으면 (1월 — wcoYear 끝) ──
//   사람: 세계에 실제로 있는 가족에게. 세계 사람에게는 가족 기록이 없어 플레이어의 가족일 때만 있다 (배우자 1.5 : 자녀 1 — 민법 1009조). 가족이 없으면 그 주식은 없어지고 남은 주주의 지분율이 오른다
//     혼자 가진 회사면 그 회사를 이끄는 대표가 이어받는다 (주인 없는 회사가 없게)
function shKin(s, id) {
  const x = s.people[id], P = Object.values(s.people), on = q => q.alive !== false && q.id !== id; if (!x) return [];
  if (x.rel === '배우자') return [[s.me, 1.5]].concat(P.filter(q => q.rel === '자녀' && on(q)).map(q => [q.id, 1]));
  if (x.rel === '엄마' || x.rel === '아빠') return [[s.me, 1]].concat(P.filter(q => q.rel === '형제자매' && on(q)).map(q => [q.id, 1]), P.filter(q => (q.rel === '엄마' || q.rel === '아빠') && on(q)).map(q => [q.id, 1.5]));
  if (x.rel === '자녀') return [[s.me, 1]].concat(P.filter(q => q.rel === '배우자' && on(q)).map(q => [q.id, 1]));
  return [];
}
//   n주를 [[받는 쪽, 무게], …]로 나눈다 (끝수는 첫 사람에게)
function shSplit(n, W) { const T = W.reduce((a, x) => a + x[1], 0), R = W.map(x => [x[0], Math.floor(n * x[1] / T)]); if (R.length) R[0][1] += n - R.reduce((a, x) => a + x[1], 0); return R.filter(x => x[1] > 0); }
function shGiveTo(L, h, n) { const e = L.find(x => x[0] === h); if (e) e[1] += n; else L.push([h, n]); }
function wcoShDead(s, h) { if (h === s.me || h === 'gov' || String(h).startsWith('c:')) return false; const r = s.w.P[h], x = s.people[h]; return !r && !x || !!r && r.st === 2 || !!x && x.alive === false; }
//   해 중간에 세상을 떠난 주주 (달마다 — game.js, 부고 뒤): 다음 배당이 떠난 사람에게 가지 않게 바로 넘긴다
function shDeadChk(s) { const C = wcoOn(s) && s.w.C, t = coOn(s) ? coT(s) : null, D = L => (L || []).some(e => wcoShDead(s, e[0])); if (C && (t && shOn(t) && D(t.sh) || Object.keys(C).some(k => D(C[k].sh)))) wcoShYear(s); }
//   세상을 떠난 주주의 주식을 가족에게. 돌려주는 값: 가족이 없어 없어진 주식 수 (주가는 그만큼 오른다 — 회사의 값은 그대로)
//   받은 주식의 취득가 (물려받거나 넘겨받은 주식은 그때의 값 — 나중에 팔거나 정리할 때의 차익 셈). 내 회사의 내 주식은 t.inv, 그 밖은 shC
function shCost(s, o, h, v) { if (!(v > 0)) return; if (h === s.me && coOn(s) && coT(s) === o) o.inv = Math.round((o.inv || 0) + v); else (o.shC = o.shC || {})[h] = Math.round((o.shC[h] || 0) + v); }
function shBury(s, o, f, k, M) { // f: 분야 · k: 세계 회사 열쇠 (내 회사면 null) · M: 올해 세상을 떠난 사람마다의 세율 (v492)
  let lost = 0; const T0 = shTot(o);
  for (const e of o.sh.slice()) if (wcoShDead(s, e[0])) { const kin = shKin(s, e[0]), R = kin.length ? shDeadR(s, e[0], M) : 0; o.sh = o.sh.filter(z => z !== e); if (kin.length) { const m = o.px > 0 ? Math.min(e[1], Math.ceil(e[1] * R - 1e-9)) : 0; if (m) shTaxSell(s, o, f, m, shNoBuy(s, k, [e[0], s.me].concat(kin.map(z => z[0])))); /* v492: 상속세 */ for (const [h, n] of shSplit(e[1] - m, kin)) { shGiveTo(o.sh, h, n); shCost(s, o, h, n * (o.px || 0)); if (h === s.me) addLog(s, `📈 「${k ? wcoSlot(k).n : o.name}」의 주식 ${shNT(n)}를 물려받았다.${m ? ` 상속세로 ${shNT(m)}가 팔렸다.` : ''}`, 'career'); } } else lost += e[1]; if (o.shC) delete o.shC[e[0]]; }
  if (lost && shTot(o) && o.px) o.px *= T0 / shTot(o); return lost;
}
function wcoShYear(s) {
  const C = wcoOn(s) && s.w.C, M = {}; if (!C) return;
  { const t = coOn(s) ? coT(s) : null; if (t && shOn(t) && t.sh) { const D = t.sh.filter(e => wcoShDead(s, e[0])).map(e => shWN(s, e[0])); if (D.length) { const x = shBury(s, t, coMainF(t), null, M); addLog(s, `「${t.name}」의 주주 ${josa(D.join(' · '), '이가')} 세상을 떠났다. ${x ? '물려받을 가족이 없어 그 주식은 없어졌다.' : '주식은 가족이 물려받았다.'}`, 'career'); } } } // v490
  for (const k in C) {
    const c = C[k]; if (!wcoShOk(k)) { delete c.sh; continue; } if (!c.sh) continue;
    const a = shTopS(s, c.sh, shCur(s, c)), lost = shBury(s, c, shWF(k), k, M); if (lost) c.shL = lost;
    if (!c.sh.some(e => e[0] !== 'gov') && c.shL) { const o = wcoOwner0(s, k, c); if (o) shGiveTo(c.sh, o, c.shL); else if (!c.sh.length) delete c.sh; } // 대표 자리가 비었으면 대표가 앉은 뒤 (다음 달 wcoMoneyMonth)
    delete c.shL; if (c.sh) wcoTopChk(s, k, a); // v491
  }
  wcoShMark(s);
}
//   회사가 문을 닫으면 그 회사가 가진 다른 회사의 주식은 그 회사의 주주에게 지분율대로 (worldco.js wcoGone — 기록을 새로 쓰기 전)
function wcoShShut(s, k, sh) {
  const H = 'c:' + k, C = s.w.C, T = (sh || []).reduce((a, x) => a + x[1], 0), t = coOn(s) ? coT(s) : null, mv = t && shOn(t) && t.sh && t.sh.find(x => x[0] === H);
  if (mv) { // v490: 내 회사에 투자한 회사가 문을 닫으면 그 주식은 그 회사의 주주에게
    const T0 = shTot(t); t.sh = t.sh.filter(x => x !== mv); if (t.shC) delete t.shC[H];
    if (T) for (const [h, n] of shSplit(mv[1], sh)) { shGiveTo(t.sh, h, n); shCost(s, t, h, n * (t.px || 0)); } else if (shTot(t)) t.px *= T0 / shTot(t);
    WSH_H = null;
  }
  for (const q in C) { const c = C[q], e = q !== k && c.sh && c.sh.find(x => x[0] === H); if (!e) continue; const a = shTopS(s, c.sh, shCur(s, c)); c.sh = c.sh.filter(x => x !== e); if (T) for (const [h, n] of shSplit(e[1], sh.filter(x => x[0] !== 'c:' + q))) { shGiveTo(c.sh, h, n); shCost(s, c, h, n * (c.px || 0)); } if (!c.sh.length) delete c.sh; else wcoTopChk(s, q, a); /* v491 */ }
}
//   주식을 가진 사람은 보관함으로 가지 않는다 (npc.js wArcOk). 해마다 다시 적는다
let WSH_H = null;
function wcoShMark(s) { const S1 = new Set(), C = wcoOn(s) && s.w.C; for (const k in C || {}) for (const [h] of C[k].sh || []) S1.add(h); const t = s.tracks && s.tracks.agency; for (const [h] of (t && t.sh) || []) S1.add(h); WSH_H = { w: s.w.id, y: calY(s), S: S1 }; return S1; }
function shHolder(s, id) { const M = WSH_H && WSH_H.w === s.w.id && WSH_H.y === calY(s) ? WSH_H.S : wcoShMark(s); return M.has(id); }
// ───── v490: 투자 받기 ─────
// 사용자 (2026-12-28): "체급이 커지면 그때부터 주식을 발행해서 다른 사람들한테 투자를 받고" · "내 주식 팔기와 유상증자 둘 다" · 투자자는 "세계의 실제 투자자가 산다"
// 공고 (co_fund) → 다음 달 제안 (co_fund_pick — 3월이면 결산 뒤). 한 해에 한 번 · 중형부터 · 세운 지 3년부터 · 한 번에 전체 주식의 20%까지
// 한 주 값 = 주가 × (1 + 평판 + 성장 − 무배당 + 사는 쪽의 경영 성향), 0.7~1.3 (Codex 설계 — 난수 없이). 평판 · 성장 · 무배당은 갈수록 가파르게
//   사는 쪽: 같은 분야 · 가까운 분야의 세계 회사 (운영비 두 해치를 남긴 여유의 절반까지)와 배당으로 재산이 쌓인 사람 (재산의 30%까지). 공고한 주식을 모두 살 수 있는 쪽만
const SHI = { tier: 2, yr: 36, gap: 12, max: 5, dy: 5, lo: 0.7, hi: 1.3, rep: [0.16, 0.04], gr: 0.12, gb: 5e4, gs: 0.5, gw: 20, dv: 0.1, cash: 0.5, mo: 24, mw: 0.3, big: 0.03, n: 4,
  td: { tr: 0.01, st: 0.03, lo: -0.06, ag: 0.06, ql: 0.02, td: 0.04, sf: -0.04, lg: 0.015 },
  nr: { music: ['music', 'vtuber', 'mcn', 'actor'], label: ['music', 'vtuber', 'mcn', 'prod'], vidol: ['vtuber', 'music', 'mcn', 'ani'], mcn: ['mcn', 'vtuber', 'music', 'actor', 'prod'], video: ['prod', 'actor', 'cp', 'ani', 'mcn'], anime: ['ani', 'cp', 'prod', 'vtuber'], sf: ['sf', 'music', 'actor', 'mcn', 'prod', 'ani', 'cp', 'vtuber'] } };
//   양도소득세 (비상장 대주주 — 소득세법 104조): 차익 3억까지 20% · 넘는 몫 25% (지방소득세까지 22 · 27.5%)
const SELL_TAX = [[3e8, 0.2], [Infinity, 0.25]];
function sellTax(g) { return g > 0 ? Math.round(taxSteps(SELL_TAX, g) * DIV_TAX.loc) : 0; }
//   성장: 달마다 본업의 팬 · 구독자를 적어 둔다 (서치펌은 쌓인 성사 수). 작품을 만드는 회사는 최근 세 편과 그 앞 세 편의 평을 견준다
function shGrowRec(s, t) {
  const f = coMainF(t); if (f === 'video' || f === 'anime') { delete t.fg; return; }
  if (!t.fg || t.fg.f !== f) t.fg = { f, L: [] };
  const G = t.fg, L = G.L; let v = 0;
  if (f === 'sf') { const n = (sfFw(s, SFK) || {}).dn || {}, y = calY(s), q = G.q || [y, n[y] || 0]; v = (L[L.length - 1] || 0) + Math.max(0, q[0] === y ? (n[y] || 0) - q[1] : (n[y] || 0) + (n[q[0]] || 0) - q[1]); G.q = [y, n[y] || 0]; }
  else if (f === 'mcn') v = coCrs(s).reduce((a, x) => a + ((x.yt && x.yt.subs) || 0), 0);
  else v = coGroupsF(t, f).reduce((a, g) => a + (f === 'vidol' ? coVSubs(s, g) : coGFans(g)), 0);
  L.push(Math.round(v)); const mx = f === 'sf' ? 25 : 13; if (L.length > mx) L.splice(0, L.length - mx);
}
function shGrow(s, t) {
  const f = coMainF(t), av = A => A.reduce((a, x) => a + x.sc, 0) / A.length;
  if (f === 'video' || f === 'anime') { const D = (f === 'video' ? t.vdone : t.adone) || [], A = D.slice(-3), B = D.slice(-6, -3); return A.length < 3 || B.length < 3 || A[A.length - 1].y < calY(s) - 2 ? 0 : U.clamp((av(A) - av(B)) / SHI.gw, -1, 1); }
  const L = t.fg && t.fg.f === f ? t.fg.L : [], n = L.length;
  if (f === 'sf') return n < 25 ? 0 : U.clamp((L[n - 1] - 2 * L[n - 13] + L[n - 25]) / Math.max(5, L[n - 13] - L[n - 25]), -1, 1);
  return n < 13 ? 0 : U.clamp((L[n - 1] - L[n - 13]) / Math.max(L[n - 13], SHI.gb) / SHI.gs, -1, 1);
}
//   회사 쪽 몫 (사는 쪽과 상관없이 같다)
function shOfferK(s, t) { const F = coF(t), z = shGrow(s, t), nd = (t.fdv || []).filter(x => !x).length; return 1 + SHI.rep[0] * Math.pow(U.clamp(F.rep || 0, 0, 100) / 100, 2) - SHI.rep[1] + SHI.gr * z * Math.abs(z) - SHI.dv * Math.pow(Math.min(SHI.dy, nd) / SHI.dy, 2); }
//   그 회사가 이번 거래에 쓸 수 있는 돈: 빚 · 긴축 · 파산 위기 · 준비 중 · 문 닫을 차례면 없음
function shCoRoom(s, k) {
  const c = s.w.C[k], sl = wcoSlot(k); if (!c || !wcoMoneyOK(sl) || c.m == null || c.nw || c.pf || wcoMine(s, k) || (s.w.cq || []).some(q => q[0] === k) || wcoStFw(s, k, c, sl) == null) return 0;
  const X = wcoIdxC(s); if (wcoDorm(s, sl, calY(s), X)) return 0;
  const fx = wcoFixed(s, k, X); return Math.floor(Math.max(0, c.m - Math.max(wcoBuf(sl, fx) * (WCO_TDB.bf[c.td] || 1), fx * SHI.mo) - (c.tx || 0)) * SHI.cash);
}
const SH_FAM = ['배우자', '엄마', '아빠', '자녀', '형제자매'];
function shPsRoom(s, id) { const r = s.w.P[id], x = s.people[id]; return !r || !(r.mw > 0) || id === s.me || !wcoAlive(s, id) || x && SH_FAM.includes(x.rel) ? 0 : Math.floor(r.mw * 1e4 * SHI.mw); }
//   v495: 내 주식을 파는 값의 바탕 — 지난 결산 주가와 지금 사정으로 매긴 값 가운데 낮은 쪽. v501: 빚진 회사도 막지 않는다 (빚은 이미 값에 들어 있다 — 사용자 2026-12-31). 0이면 살 곳이 없다
function shSellPx(s, t) { return Math.min(t.px || 0, shPxNew(s, t)); }
//   한 쪽의 제안 { h, px, v } 또는 null
function shOffer1(s, t, mode, n, h, K, p0 = t.px) {
  const co = String(h).startsWith('c:'), k = co ? h.slice(2) : null, room = co ? shCoRoom(s, k) : shPsRoom(s, h); if (!(room > 0)) return null;
  const td = co ? s.w.C[k].td : s.w.P[h].td, b = (SHI.td[td] || 0) * (co ? 1 : 0.5) - (co ? 0 : SHI.big * Math.pow(Math.min(1, n * p0 / room), 2));
  const px = Math.round(p0 * U.clamp(K + b, SHI.lo, SHI.hi) * PX) / PX, v = Math.round(n * px);
  if (!(px > 0) || !(v > 0) || v > room || mode === 'new' && px < shPar() - 1e-9) return null;
  return { h, px, v, y0: co ? s.w.C[k].y0 : 0, sm: co && wcoSlot(k).kd === SHI.nr[coMainF(t)][0] ? 1 : 0, left: room - v };
}
function shRisk(t) { const F = coF(t); return !!(F.br || F.pf) || -(F.money || 0) > coLim(t, coMainF(t)); } // 파산 위기인 회사에는 아무도 투자하지 않는다
//   제안하는 쪽 넷까지: 회사 · 사람에서 가장 비싸게 부른 한 쪽씩, 나머지는 비싼 차례로
function shOffers(s, t, mode, n) {
  const f = coMainF(t); if (shRisk(t) || !(t.px > 0)) return [];
  const p0 = mode === 'sell' ? shSellPx(s, t) : t.px; if (!(p0 > 0)) return [];
  const K = shOfferK(s, t), C = [], P = [], nr = SHI.nr[f] || [], by = (a, b) => b.px - a.px || b.sm - a.sm || b.left - a.left || (String(a.h) < String(b.h) ? -1 : 1);
  for (const k in s.w.C) { const sl = wcoSlot(k); if (sl && nr.includes(sl.kd)) { const o = shOffer1(s, t, mode, n, 'c:' + k, K, p0); if (o) C.push(o); } }
  for (const id in s.w.P) if (s.w.P[id].mw > 0) { const o = shOffer1(s, t, mode, n, id, K, p0); if (o) P.push(o); }
  C.sort(by); P.sort(by); const O = [C[0], P[0]].filter(Boolean); return O.concat(C.slice(1).concat(P.slice(1)).sort(by).slice(0, SHI.n - O.length)).sort(by);
}
function shPayBy(s, h, v) { if (String(h).startsWith('c:')) s.w.C[h.slice(2)].m -= v; else { const r = s.w.P[h]; r.mw = Math.max(0, Math.round(r.mw * 1e4 - v) / 1e4); } } // 투자는 비용이 아니다 (장부 be에 넣지 않는다)
//   판 돈에서 뺄 것: 그 주식에 넣은 돈 (평균) · 세금
function shSellD(s, t, n, v) { const k = Math.round((t.inv || 0) * n / Math.max(1, shN(t, s.me))); return { k, g: Math.max(0, v - k), tax: sellTax(v - k) }; }
function shTrade(s, t, mode, n, o) {
  const f = coMainF(t), who = shWN(s, o.h), O = t.shC = t.shC || {}; shPayBy(s, o.h, o.v); O[o.h] = (O[o.h] || 0) + o.v; let tx;
  if (mode === 'new') { coIn(t, o.v, '투자 받은 돈', f); shGiveTo(t.sh, o.h, n); tx = `${fmtWon(o.v)}이 회사 돈이 됐다.`; }
  else { const D = shSellD(s, t, n, o.v); t.inv = (t.inv || 0) - D.k; t.sh.find(e => e[0] === s.me)[1] -= n; shGiveTo(t.sh, o.h, n); addMoney(s, o.v - D.tax, '주식 판 돈'); tx = `${fmtWon(o.v - D.tax)}을 받았다${D.tax ? ` (양도소득세 ${fmtWon(D.tax)}을 뗐다)` : ''}.`; }
  t.px = o.px; t.pxT = [o.px, s.t]; WSH_H = null;
  milestone(s, `「${t.name}」이 ${josa(who, '으로')}부터 투자를 받았다.`);
  return `${josa(who, '이가')} 「${t.name}」의 ${mode === 'new' ? '새 주식' : '주식'} ${shNT(n)}를 한 주 ${shPxT(o.px)}에 샀다. ${tx}\n\n내 지분율은 ${shPcT(shPct(t, s.me))}가 됐다.`;
}
function shFundWhy(s, t) { const m = coMainF(t); return t.fnd ? '공고 중 · 다음 달에 제안이 온다' : coTier(t, m) < SHI.tier ? '중형 회사부터' : s.t - (coF(t).since || 0) < SHI.yr ? '세운 지 3년부터' : t.fndT != null && s.t - t.fndT < SHI.gap ? `${SHI.gap - (s.t - t.fndT)}개월 뒤에` : shRisk(t) ? '파산 위기' : !(t.px > 0) ? '주가가 0원' : ''; }
//   달마다 (company.js coMonth0 끝, 3월 결산 뒤): 지난달 공고의 제안. 3월에 결산 창이 떠 있으면 결산을 정한 뒤 (shAgmDo). 자리를 비웠으면 공고는 없던 것으로
function shFundMonth(s, t) { if (!shOn(t)) return; shTopMonth(s, t); /* v491 */ shGrowRec(s, t); if (!hasQ(s, 'co_agm')) shFundDue(s, t); }
function shFundDue(s, t) {
  if (!t.fnd || s.t <= t.fnd.at) return;
  if (coAway(s)) { delete t.fnd; delete t.fndT; addLog(s, `「${t.name}」의 투자 공고를 거뒀다. 자리를 비운 동안에는 제안을 받을 수 없다.`, 'career'); return; }
  queueEv(s, 'co_fund_pick', 0, {});
}
E({
  id: 'co_fund', cat: '주주', tag: 'career', title: '투자 받기',
  cond: s => shLive(s) && !shFundWhy(s, coT(s)),
  init(s) { shFix(s, coT(s)); },
  text: s => { const t = coT(s); return `「${t.name}」에 투자할 곳을 찾는 공고를 낸다. 제안은 다음 달에 온다.\n\n주가 ${shPxT(t.px)} · 전체 ${shNT(shTot(t))} · 내 지분율 ${shPcT(shPct(t, s.me))}`; },
  form: s => { const t = coT(s), mx = Math.floor(shTot(t) / SHI.max); return [{ k: 'm', type: 'radio', v: 'new', label: '새 주식 발행', sub: '돈은 회사로', on: true }, { k: 'm', type: 'radio', v: 'sell', label: '내 주식 팔기', sub: '돈은 나에게' }, { k: 'n', type: 'num', label: '주식 수', unit: '주', value: Math.floor(mx / 2), max: mx, sub: `${shNT(mx)}까지${shN(t, s.me) - 1 < mx ? ` · 내 주식은 ${shNT(Math.max(0, shN(t, s.me) - 1))}까지` : ''}` }]; },
  calc(s, d, v) {
    const t = coT(s), a = shN(t, s.me), T = shTot(t), sell = v.m === 'sell', n = sell ? Math.min(numVal(v.n), Math.max(0, a - 1)) : numVal(v.n), p0 = sell ? shSellPx(s, t) : t.px, x = Math.round(n * p0), D = sell ? shSellD(s, t, n, x) : null, b = sell ? (a - n) / T : a / (T + n);
    return [[p0 < t.px ? '지금 회사 사정으로' : '지금 주가로', fmtWon(x), sell ? 0 : 1]].concat(sell ? [['양도소득세', D.tax ? `−${fmtWon(D.tax)}` : '없음'], ['내가 받을 돈', fmtWon(x - D.tax), 1]] : []).concat([['거래 뒤 전체 주식', shNT(sell ? T : T + n)], ['거래 뒤 내 지분율', `${shPcT(a / T)} → ${shPcT(b)}`]]);
  },
  submitT: () => '공고 내기', cancel: () => '',
  submit(s, d, v) {
    if (!shLive(s)) return { log: '' };
    const t = coT(s), n = numVal(v.n), mode = v.m === 'sell' ? 'sell' : 'new', mx = Math.floor(shTot(t) / SHI.max), w = shFundWhy(s, t);
    if (w) return { log: '' }; if (!(n > 0)) return { err: '주식 수를 정해 주세요' };
    if (n > mx) return { err: `한 번에 전체 주식의 20% (${shNT(mx)})까지예요` };
    if (mode === 'sell' && n >= shN(t, s.me)) return { err: `내 주식은 ${shNT(shN(t, s.me))}예요` };
    if (mode === 'sell' && !(shSellPx(s, t) > 0)) return { err: '지금 회사 사정으로는 주가가 0원이라 사려는 곳 없음' };
    t.fnd = { mode, n, at: s.t }; t.fndT = s.t;
    return { log: `「${t.name}」의 ${mode === 'new' ? '새 주식' : '주식'} ${shNT(n)}를 살 투자자를 찾는 공고를 냈다.` };
  },
});
E({
  id: 'co_fund_pick', cat: '주주', tag: 'career', keepPop: 1,
  title: (s, d) => d.O && !d.O.length ? '제안이 없다' : '투자 제안',
  cond: s => shLive(s) && !!coT(s).fnd,
  init(s, d) { const t = coT(s), F = t.fnd; shFix(s, t); d.mode = F.mode; d.n = Math.min(F.n, Math.floor(shTot(t) / SHI.max)); d.O = shOffers(s, t, d.mode, d.n); },
  text: (s, d) => { const t = coT(s); return d.O.length ? `「${t.name}」의 ${d.mode === 'new' ? '새 주식' : '내 주식'} ${shNT(d.n)} · 주가 ${shPxT(t.px)}` : `「${t.name}」의 ${d.mode === 'new' ? '새 주식' : '주식'} ${shNT(d.n)}를 모두 살 만한 곳이 없었다.`; },
  ch(s, d) {
    const t = coT(s), T = shTot(t) + (d.mode === 'new' ? d.n : 0);
    const live = o => shOfferOk(s, { o, mode: d.mode, n: d.n });
    return d.O.map(o => { const k = String(o.h).startsWith('c:') ? o.h.slice(2) : null, sl = k && wcoSlot(k), td = k ? s.w.C[k] && s.w.C[k].td : s.w.P[o.h] && s.w.P[o.h].td, D = d.mode === 'sell' ? shSellD(s, t, d.n, o.v) : null;
      return { t: shWN(s, o.h), ok: () => live(o), row: { nm: [shWN(s, o.h), shWN(s, o.h)], kd: [k ? sl.t : 0, k ? `${TIER_N[sl.t]} ${CO_KIND_N[sl.kd]}` : '개인 투자자'], td: [td || '', td ? WCO_TD[td] : '-'], px: [o.px, shPxT(o.px)], v: [o.v, fmtWon(o.v)], pc: [shN(t, o.h) + d.n, shPcT((shN(t, o.h) + d.n) / T) + (shAfter(s, t, d.mode, d.n, o.h) === o.h ? ' · 최대 주주' : '')], ...(D ? { my: [o.v - D.tax, fmtWon(o.v - D.tax)] } : {}) }, f: s => { const t = coT(s); if (!live(o)) { delete t.fnd; return '그사이 사정이 바뀌어 거래가 되지 않았다.'; } if (shAfter(s, t, d.mode, d.n, o.h) !== s.me) { fireEvent(s, 'co_fund_ok', { mode: d.mode, n: d.n, o }); return ''; } /* v491 */ delete t.fnd; return shTrade(s, t, d.mode, d.n, o); } }; })
      .concat([{ t: d.O.length ? '모두 거절한다' : '알겠다', f: s => { delete coT(s).fnd; return ''; } }]);
  },
  tbl(s, d) { return d.O.length ? chPplTbl(s, this.ch(s, d), [['nm', '투자자'], ['kd', '종류'], ['td', '경영 성향'], ['px', '한 주 값'], ['v', '모두'], ['pc', '투자자 지분율'], ['my', '내가 받을 돈']], '이 제안을 받는다') : null; },
});
// 검색 창 회사 카드의 줄 (worldco.js wcoFinRows)
function shWN(s, h) { return h === 'gov' ? '나라' : String(h).startsWith('c:') ? (wcoSlot(h.slice(2)) || {}).n || '' : h === s.me ? me(s).name : shName(s, h); }
function wcoShRows(s, k) { const L = wcoSh(s, k), c = s.w.C[k], T = shTot(c); return T ? [['시가총액', `${fmtWon(T * (c.px || 0))} (주가 ${shPxT(c.px)} · ${shNT(T)})`], ['주주', L.slice().sort((a, b) => b[1] - a[1]).map(e => `${shWN(s, e[0])} ${shPcT(e[1] / T)}`).join(' · ')]] : []; }

// ───── 화면 ─────
// 회사 창 · 대표실 · 옆 칸 '돈'에 나오는 줄
function shActs(s, t) {
  shFix(s, t); const n = shBuyN(s, t);
  return [
    { emo: '💰', t: n, h: `주가 ${shPxT(shPrice(t))} · 내 돈 ${fmtWon(s.money)}`, ok: shBuyMax(s, t) > 0, btn: n === '돈 넣기' ? '넣기' : '사기', run: s => { fireEvent(s, 'co_money', {}); return ''; } },
    { emo: '💼', t: '대표 월급', h: shPayTx(s, t), ok: shPayOn(s, t), btn: '정하기', run: s => { fireEvent(s, 'co_pay', {}); return ''; } },
    { emo: '🤝', t: '투자 받기', h: shFundWhy(s, t) || '새 주식 발행 · 내 주식 팔기', ok: !shFundWhy(s, t), btn: '공고 내기', run: s => { fireEvent(s, 'co_fund', {}); return ''; } }, // v490
  ].concat(shKids(s).length ? [{ emo: '🎁', t: '자녀에게 증여', h: shKids(s).map(x => x.name).join(' · '), ok: shN(t, s.me) > 1, btn: '주기', run: s => { fireEvent(s, 'co_gift', {}); return ''; } }] : []); // v492
}
// 회사 창 '주주' 탭 (모회사 창에만)
function coTabSh(s, t) {
  shFix(s, t);
  const T = shTot(t), H = t.sh.filter(x => x[1] > 0).slice().sort((a, b) => b[1] - a[1]), L = t.dvH || [], w = v => fmtWonR(v);
  let h = infoTable([['시가총액', fmtWon(shCap(t))], ['주가', shPxT(t.px)], ['주식 수', shNT(T)], ['대표 월급', shPayTx(s, t)]]);
  h += `<div class="sec-h">주주 <span class="n">${H.length}</span></div><table class="list sh-t"><tr><th>이름</th><th class="r">주식 수</th><th class="r">지분율</th><th class="r">값</th></tr>${H.map(x => `<tr><td>${U.esc(shWN(s, x[0]))}</td><td class="r">${shNT(x[1])}</td><td class="r">${shPcT(x[1] / T)}</td><td class="r">${fmtWon(x[1] * t.px)}</td></tr>`).join('')}</table>`;
  h += `<div class="sec-h">할 수 있는 일</div>` + shActs(s, t).map(actRow).join('');
  if (t.agA) h += actRow({ emo: '📅', t: '3월 결산', h: `창 없이 ${Math.round((t.keepR == null ? 1 : t.keepR) * 100)}% 남김`, ok: true, btn: '창으로 정하기', run: s => { delete coT(s).agA; return ''; } });
  h += `<div class="sec-h">배당 기록</div>` + (L.length ? `<table class="list sh-t"><tr><th>해</th><th class="r">나눌 수 있는 돈</th><th class="r">남긴 돈</th><th class="r">배당</th><th class="r">내가 받은 돈</th></tr>${L.slice(0, 20).map(x => `<tr><td>${x[0]}년</td><td class="r">${w(x[1])}</td><td class="r">${w(x[1] - x[2])}</td><td class="r">${x[2] ? w(x[2]) : '없음'}</td><td class="r">${x[4] ? w(x[4] - x[5]) : '없음'}</td></tr>`).join('')}</table>` : '<div class="empty">아직 없음</div>');
  return h;
}
// 백과사전 (진로 — 회사 대표 칸)
const SH_DD = [
  ['주식 · 주가', '회사를 세울 때 넣은 돈을 한 주 5,000원으로 나눠 주식을 받는다. 처음에는 플레이어가 모두 가진 1인 주식회사다. 주가는 해마다 3월 결산 때 다시 매긴다: 최근 세 해 순이익 (가까운 해일수록 무겁게)과 가진 것 (회사 돈 · 사옥 보증금 · 방에서 빚을 뺀 값)을 섞은 값이고, 세운 지 3년이 안 된 회사는 가진 것만으로 매긴다. 시가총액은 주가 × 전체 주식 수'],
  ['돈 넣기 · 주식 매입', '회사가 새 주식을 찍어 내고 플레이어가 그 주식을 산다 (증자). 낸 돈은 회사 돈이 된다. 새 주식은 한 주 5,000원 아래로는 내지 않는다. 주주가 플레이어 혼자면 돈 넣기, 다른 주주가 있으면 주식 매입이라고 부른다'],
  ['투자 받기', '중형 회사부터, 세운 지 3년이 넘으면 한 해에 한 번 투자할 곳을 찾는 공고를 낸다. 새 주식 발행은 돈이 회사로 들어오고 모든 주주의 지분율이 내려간다. 내 주식 팔기는 돈이 플레이어에게 들어오고, 넣은 돈을 넘는 차익에 양도소득세가 붙는다 (22%, 3억 원 넘는 몫은 27.5%). 지난 결산 뒤 빚이 생기거나 회사 사정이 나빠졌으면 그만큼 낮은 값에서 제안이 온다. 한 번에 전체 주식의 20%까지다. 다음 달에 세계의 회사와 배당으로 재산이 쌓인 인물이 한 주 값을 부른다. 회사 평판이 높고 팬이 빠르게 늘면 비싸게, 배당을 안 한 해가 많으면 싸게 부르고, 사는 쪽의 경영 성향에 따라서도 다르다. 거래한 값이 새 주가가 된다'],
  ['대표 자리', '지분이 가장 많은 주주가 회사의 대표를 정한다. 지분율이 절반 아래여도 가장 많으면 되고, 같으면 지금 대표 쪽이 이긴다. 나라가 가진 주식은 세지 않고, 자녀가 가진 주식은 플레이어 쪽과 합쳐 센다. 다른 주주가 플레이어보다 많아지면 플레이어는 대표에서 물러나고 회사는 세계의 회사가 된다. 가진 주식은 그대로라 해마다 배당을 받는다. 받아 줄 곳이 없는 분야는 문을 닫는다'],
  ['증여', '대표인 동안 자녀에게 회사 주식을 줄 수 있다. 성인 자녀는 5,000만 원, 미성년 자녀는 2,000만 원까지 세금이 없고, 넘는 몫은 10~50%다 (지난 10년에 준 것을 합쳐서 셈한다). 세금은 돈으로 내지 않고 그만큼의 주식을 세계의 회사와 인물이 주가로 산다. 살 곳이 모자라면 남는 몫은 나라가 갖는다. 자녀가 받는 배당은 그 자녀가 모은 돈에 쌓인다'],
  ['상속', '자녀로 이어 하면 부모가 가진 회사 주식이 모두 그 자녀에게 간다. 물려받는 주식의 값에서 5억 원을 뺀 나머지에 10~50%의 상속세가 붙고, 증여처럼 세금만큼의 주식이 팔린다. 세계의 인물이 세상을 떠나 가족이 물려받을 때도 같다'],
  ['대표 취임', '세계 회사의 가장 많은 주주가 되면 성인이 된 뒤 원할 때 대표로 취임할 수 있다. 사람 · 그룹 · 돈 · 연구와 그해의 장부가 그대로 이어지고, 그 회사가 모두 가진 자회사도 함께 맡는다. 그때의 대표는 물러나고, 본부장이었으면 본부장으로 돌아간다'],
  ['주주가 바뀌는 때', '주주가 세상을 떠나면 가족이 물려받는다. 가족이 없으면 그 주식은 없어지고 남은 주주의 지분율이 오른다. 투자한 회사가 문을 닫으면 그 회사의 주주가 나눠 갖는다'],
  ['대표 월급', '회사를 직접 운영하는 동안 달마다 받는다. 같은 크기 회사의 전문 CEO가 받을 금액까지 정할 수 있고, 회사의 비용이다. 회사 돈이 모자라면 있는 만큼만 나가고, 빚이 있는 달에는 없다. 전문 CEO에게 맡긴 동안에도 없다'],
  ['결산 · 배당', '해마다 3월에 지난해 순이익에서 법인세를 뺀 돈을 나눈다. 얼마를 회사에 남길지 정하면 나머지를 주주가 지분율대로 받는다. 적자인 해에는 없고, 모회사 돈이 모자라면 있는 만큼만 나눈다. 한번 남긴 돈은 다음 해에 배당으로 나눌 수 없다. 군 복무 중에는 지난번 비율대로 한다'],
  ['배당 세금', '받을 때 15.4%를 뗀다. 한 해에 받은 배당과 이자가 2,000만 원을 넘으면 넘는 몫은 다음 해 5월에 월급 · 활동 수입과 합쳐 셈한다. 법인세를 이미 낸 몫 (11%)은 빼 준다. 세율은 백과사전 생활 탭의 세금 항목 (처음 물가로 — 구간은 물가를 따라 오른다)'],
];
