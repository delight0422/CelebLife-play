'use strict';
// ───── v492: 증여와 상속 (주식회사 ⑥) ─────
// 사용자 (2026-12-28): 상속세는 주식을 덜 받는 쪽으로 — 세금은 셈하되 돈으로 내지 않고, 그만큼의 주식을 "세계의 실제 투자자가 산다". 살 곳이 모자라면 남는 몫은 나라가 갖는다 (배당만 받는다)
//   세율 (상속세 및 증여세법 26 · 56조): 1억 10% · 5억 20% · 10억 30% · 30억 40% · 넘는 몫 50%
//   공제: 상속 5억 (일괄공제 21조) · 증여는 성인 자녀 5,000만, 미성년 2,000만 (53조) — 지난 10년에 준 것을 합쳐서 셈한다 (47조)
//   자녀 기록: x.gf = [[해, 준 주식의 값], …]. 주식을 받은 값은 그 사람이 낸 돈으로 적는다 (t.shC · c.shC — 나중에 팔 때의 취득가)
const IG_TAX = [[1e8, 0.1], [5e8, 0.2], [10e8, 0.3], [30e8, 0.4], [Infinity, 0.5]], IG = { heir: 5e8, kid: 5000e4, minor: 2000e4, yr: 10, adult: 19 };
function igTax(v, d) { return Math.round(taxSteps(IG_TAX, Math.max(0, v - d))); }
function shWF(k) { const sl = wcoSlot(k); return sl ? shKF(sl.kd) || sl.kd : null; }
// 세금으로 낼 주식 n주를 지금 주가로 판다: v490 투자 받기와 같은 후보 · 같은 예산 (한 곳이 모두 사지 않아도 된다). 살 돈이 많은 쪽부터
//   o: 주식 기록 (내 회사 t · 세계 회사 c) · f 분야 · X 살 수 없는 쪽. 돌려주는 값 [[산 쪽, 주식 수]]
function shTaxSell(s, o, f, n, X) {
  const out = [], px = o.px || 0, nr = SHI.nr[f] || [f], L = []; let left = Math.round(n); if (!(left > 0)) return out;
  if (px > 0) {
    for (const k in s.w.C) { const h = 'c:' + k; if (!X.has(h) && nr.includes((wcoSlot(k) || {}).kd)) { const v = shCoRoom(s, k); if (v >= px) L.push([h, v]); } }
    for (const id in s.w.P) if (s.w.P[id].mw > 0 && !X.has(id)) { const v = shPsRoom(s, id); if (v >= px) L.push([id, v]); }
    L.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    for (const [h, v] of L) { const q = Math.min(left, Math.floor(v / px)), C = o.shC = o.shC || {}; shPayBy(s, h, q * px); shGiveTo(o.sh, h, q); C[h] = Math.round((C[h] || 0) + q * px); out.push([h, q]); left -= q; if (!left) break; }
  }
  if (left) { shGiveTo(o.sh, 'gov', left); out.push(['gov', left]); }
  return out;
}
//   세금 (tax)만큼의 주식 수
function shTaxN(o, n, tax) { return o.px > 0 ? Math.min(n, Math.ceil(tax / o.px - 1e-9)) : 0; }
// 한 사람이 가진 주식: 내 회사 · 세계 회사 [{ k 열쇠 (내 회사면 null), o, n, v }]
function shEst(s, h) { const L = [], t = coOn(s) ? coT(s) : null, C = wcoOn(s) && s.w.C; if (t && shOn(t) && t.sh && shN(t, h)) L.push({ k: null, o: t, n: shN(t, h) }); for (const k in C || {}) if (C[k].sh && shN(C[k], h)) L.push({ k, o: C[k], n: shN(C[k], h) }); for (const e of L) e.v = e.n * (e.o.px || 0); return L; }
function shEstV(s, h) { return shEst(s, h).reduce((a, e) => a + e.v, 0); }
//   살 수 없는 쪽: 그 회사 자신과 그 회사가 가진 자회사 (서로 주식을 갖지 않게)
function shNoBuy(s, k, L) { const X = new Set(L); if (k) { X.add('c:' + k); for (const q in s.w.C) if (s.w.C[q].sh && shN(s.w.C[q], 'c:' + k)) X.add('c:' + q); } return X; }
// ── 상속: from이 가진 세계 회사의 주식이 모두 to에게 (family.js continueAs — 부모의 회사는 앞에서 세계 회사가 됐다) ──
//   fam: 부모의 자녀 모두 — 물려주기 전의 가장 많은 주주는 부모와 자녀의 주식을 합쳐서 가린다 (v499)
function shInherit(s, from, to, fam) {
  const E = shEst(s, from).filter(e => e.k), V = E.reduce((a, e) => a + e.v, 0), tax = igTax(V, IG.heir), out = { V, tax, L: [] };
  for (const e of E) {
    const o = e.o, a0 = (() => { KID_FAM = fam || null; try { return shTopS(s, o.sh, shCur(s, o)); } finally { KID_FAM = null; } })(), cu = a0 === from ? to : a0 /* 지금까지 가장 많던 쪽 (부모였으면 이어받는 자녀) */, m = V > 0 ? shTaxN(o, e.n, tax * e.v / V) : 0; o.sh = o.sh.filter(z => z[0] !== from); if (o.shC) delete o.shC[from];
    const B = shTaxSell(s, o, shWF(e.k), m, shNoBuy(s, e.k, [from, to])), n = e.n - m; if (n > 0) { shGiveTo(o.sh, to, n); (o.shC = o.shC || {})[to] = Math.round((o.shC[to] || 0) + n * (o.px || 0)); }
    const h = shTop(o.sh, cu); if (h && h !== cu) wcoTopChk(s, e.k, cu); else o.tp = cu; // 세금으로 팔린 뒤 다른 주주가 더 많으면 대표는 그쪽이 정한다
    out.L.push({ k: e.k, nm: wcoSlot(e.k).n, n, m, B, p: shPct(o, to), top: h === to ? null : h });
  }
  WSH_H = null; return out;
}
function shBuyTx(s, B) { return B.map(([h, q]) => `${shWN(s, h)} ${shNT(q)}`).join(' · '); }
function shInhLog(ns, I) {
  for (const e of I.L) { const nm = e.nm; /* v499: 이어 하면서 바로 취임했으면 세계의 그 자리는 이미 비었다 */ addLog(ns, `📈 「${nm}」의 주식 ${shNT(e.n)}를 물려받았다. 지분율은 ${shPcT(e.p)}다.${e.m ? ` 상속세로 주식 ${shNT(e.m)}가 팔렸다 (${shBuyTx(ns, e.B)}).` : ''}${e.top ? ` 가장 많은 주주는 ${shWN(ns, e.top)}${jo(shWN(ns, e.top), '이')}다.` : ''}`, 'career'); }
}
//   이어 하기 전에 보여 줄 글 (자녀 카드 — ui.js heirCard): 물려받을 지분율. 세금으로 팔릴 주식은 아직 누가 살지 모르니 다른 주주는 지금 가진 만큼으로
function shHeirTx(s, x) {
  const E = shEst(s, s.me).filter(e => e.k || coFields(e.o).some(f => coHandSlot(s, f))); if (!E.length) return '';
  const V = E.reduce((a, e) => a + e.v, 0), tax = igTax(V, IG.heir);
  return E.map(e => { const m = V > 0 ? shTaxN(e.o, e.n, tax * e.v / V) : 0, n = shN(e.o, x.id) + e.n - m, L = e.o.sh.filter(z => z[0] !== s.me && z[0] !== x.id).concat([[x.id, n]]), a0 = shTopS(s, e.o.sh, e.k ? shCur(s, e.o) : s.me), h = shTop(L, a0 === s.me ? x.id : a0); return `「${e.k ? wcoSlot(e.k).n : e.o.name}」 ${shPcT(n / shTot(e.o))}${h !== x.id ? ` (가장 많은 주주 ${shWN(s, h)})` : ''}`; }).join(' · ');
}
// ── 가족이 물려받을 때의 세율 (shares.js shBury — 한 사람의 주식을 모두 합쳐서) ──
function shDeadR(s, h, M) { if (M[h] == null) { const V = shEstV(s, h); M[h] = V > 0 ? igTax(V, IG.heir) / V : 0; } return M[h]; }

// ── 증여 ──
function shKids(s) { return kids(s).filter(x => x.alive !== false); }
function shGiftTax(s, x, v) { const y = calY(s), d = pAge(s, x) >= IG.adult ? IG.kid : IG.minor, p = (x.gf || []).filter(e => y - e[0] < IG.yr).reduce((a, e) => a + e[1], 0); return Math.max(0, igTax(p + v, d) - igTax(p, d)); }
function shGiftD(s, t, x, n) { const v = n * (t.px || 0), tax = shGiftTax(s, x, v), m = shTaxN(t, n, tax); return { v, tax, m, n: n - m }; }
function shGift(s, t, x, n) {
  const e = t.sh.find(z => z[0] === s.me), D = shGiftD(s, t, x, n); t.inv = Math.round((t.inv || 0) * (1 - n / e[1])); e[1] -= n;
  const B = shTaxSell(s, t, coMainF(t), D.m, new Set([s.me, x.id])), C = t.shC = t.shC || {};
  if (D.n > 0) { shGiveTo(t.sh, x.id, D.n); C[x.id] = Math.round((C[x.id] || 0) + D.n * (t.px || 0)); } (x.gf = (x.gf || []).filter(g => calY(s) - g[0] < IG.yr)).push([calY(s), Math.round(D.v)]); WSH_H = null; bond(s, x, 3);
  return `${josa(x.name, '이가')} 「${t.name}」의 주식 ${shNT(D.n)}를 받았다. ${x.name}의 지분율은 ${shPcT(shPct(t, x.id))}다.${D.m ? ` 증여세로 주식 ${shNT(D.m)}가 팔렸다 (${shBuyTx(s, B)}).` : ''}`;
}
E({
  id: 'co_gift', cat: '주주', tag: 'career', title: '자녀에게 증여',
  cond: s => shLive(s) && shKids(s).length > 0,
  init(s) { shFix(s, coT(s)); },
  text: s => { const t = coT(s); return `「${t.name}」의 내 주식을 자녀에게 준다.\n\n주가 ${shPxT(t.px)} · 내 주식 ${shNT(shN(t, s.me))} · 내 지분율 ${shPcT(shPct(t, s.me))}`; },
  form: s => { const t = coT(s), mx = Math.max(0, shN(t, s.me) - 1), K = shKids(s); return K.map((x, i) => ({ k: 'x', type: 'radio', v: x.id, label: x.name, sub: `${pAge(s, x)}세${shN(t, x.id) ? ` · 지분율 ${shPcT(shPct(t, x.id))}` : ''}`, on: !i })).concat([{ k: 'n', type: 'num', label: '줄 주식 수', unit: '주', value: Math.min(mx, Math.round(shTot(t) / 20)), max: mx }]); },
  calc(s, d, v) {
    const t = coT(s), x = s.people[v.x] || shKids(s)[0], n = numVal(v.n), D = shGiftD(s, t, x, n), T = shTot(t);
    return [['주식의 값', fmtWon(D.v)], ['증여세', D.tax ? fmtWon(D.tax) : '없음'], ['세금으로 팔리는 주식', D.m ? shNT(D.m) : '없음'], [`${x.name}이 받는 주식`.replace(/이 받는/, `${jo(x.name, '이가')} 받는`), shNT(D.n), 1], [`거래 뒤 ${x.name}의 지분율`, shPcT((shN(t, x.id) + D.n) / T)], ['거래 뒤 내 지분율', `${shPcT(shPct(t, s.me))} → ${shPcT((shN(t, s.me) - n) / T)}`]];
  },
  submitT: () => '준다', cancel: () => '',
  submit(s, d, v) {
    if (!shLive(s)) return { log: '' }; const t = coT(s), x = s.people[v.x] || shKids(s)[0], n = numVal(v.n);
    if (!x || x.rel !== '자녀' || x.alive === false) return { log: '' }; if (!(n > 0)) return { err: '주식 수를 정해 주세요' }; if (n >= shN(t, s.me)) return { err: `줄 수 있는 주식은 ${shNT(Math.max(0, shN(t, s.me) - 1))}까지예요` };
    const r = shGift(s, t, x, n); if (shTopS(s, t.sh, s.me) !== s.me) return { log: `${r}\n\n${shLose(s)}` }; return { log: r };
  },
});
