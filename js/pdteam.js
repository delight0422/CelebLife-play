'use strict';
// ───── v405: 사내 프로듀서 (기획-v405.md A) ─────
// 사용자 설계 원본 (기획-직원개편.md): "전담 그룹 (솔로 가수도) · 사내 곡 작곡 · 그룹 2개 넘으면 과중" · 2026-12-23 "프로듀서가 올린 안을 본부장(위임 안했으면 ceo/대표)이 확정"
// 한국 음악 기획사의 실제 사내 프로듀서 (worldco.js WCO_XJ 칸 c.xp)가 가수를 두 팀까지 맡는다 (c.pg { 가수 열쇠: 프로듀서 번호 | 'me' }).
//   맡은 가수의 반기 안 (cbplan.js cpUnit)과 앨범의 곡 (walbum.js waPick)을 짜고, 본부장이 확정한다. 전담이 없는 가수는 v404까지처럼 A&R 팀장 · 마케팅 팀장이 추천한다
//   PDX.on 0 — 자리 · 채용 · 배정이 모두 멈추고 v404와 같은 난수 차례로 돈다
const PDX = {
  on: 1,
  n: 2,                    // 한 사람이 맡아도 되는 팀 수 (넘으면 company.js coOverload)
  cap: [0, 0, 1, 2],       // 세계 회사의 자리 (소형 0 · 중형 1 · 대형 2)
  w: [0.7, 0.3],           // 안의 질: 작곡 · 스카우트
  fix: [0.05, 0.75, 80, 0.3], // 본부장이 안을 고칠 확률: 앞 + 뒤 × d², d = 0.5 − (프로듀서 − 본부장) ÷ 80 − 사이 × 0.3
  pay: [[3, 4], [10, 2]], roy: 0.5, evd: [6, 3, 6, 6], // 플레이어: 성과급 (순위 안이면 월급의 몇 배 — 더 오르면 차액) · 저작권료의 몫 · 올해 실적 = (곡 점수 − 55) ÷ evd (회사 크기마다 — 소형은 한 팀뿐이라 한 장의 몫이 크다)
  dual: [12, 1, 2.5, -1.5], // 마감이 겹침: 적어도 이만큼 (달) 지난 뒤 · 둘 다 챙길 때 · 고른 쪽 · 다른 쪽 타이틀 완성도
  keep: 3,                 // 나온 뒤 순위를 따라가는 달
  p3: [24, 0.35],          // 세 팀째 제안: 적어도 이만큼 (달) 지난 뒤 · 달마다
  say: [0.1, 0.75, 0.25],  // 본부장 설득: 바탕 · 설득 (볼록) · 사이
  sw: 2,                   // 1월: 전담이 없는 가수의 팬이 이만큼 (배) 많으면 가장 작은 팀과 바꾼다
};
function pdOn(s) { return !!PDX.on && wcoOn(s); }
// 그 세계 회사의 사내 프로듀서들 (살아 있는 사람)
function pdWIds(s, k) { const c = s.w.C[k]; return (c && c.xp || []).filter(id => { const r = id && s.w.P[id]; return r && r.ps && r.ps[4] === k && wcoAlive(s, id) && !milOn(s, id, r); /* v461 */ }); }
// 플레이어가 그 회사의 사내 프로듀서인가 (복무 중이면 아니다)
function pdMe(s, k) { const t = s.tracks && s.tracks.producer; return t && t.st === 'active' && t.mode === 'in' && !s.army && 'ag:' + t.ag === k && !wcoMine(s, k) ? t : null; }
// 필요한 사람 수: 가수 두 팀에 한 명, 크기마다 한도
function pdWNeed(s, k) {
  const sl = pdOn(s) && k.startsWith('ag:') && !wcoMine(s, k) ? wcoSlot(k) : null; if (!warOn(sl) || sl.o.off || !PDX.cap[sl.t]) return 0;
  return Math.min(PDX.cap[sl.t], Math.ceil(ldGrps(s, k).length / (PDX.n * wcoRsWk(s, k, 'cp')) - 1e-9)); // v483: 업무 시스템 · 작곡 도구
}
// 데려온다 (worldco.js wcoStMonth · 처음 한 번): 일 없는 사람 · 프로듀서 명단에서 그 크기의 회사가 바라는 실력에 가까운 사람 (curri.js cuWHire와 같은 꼴)
function pdWHire(s, k, y, P, ms) {
  const sl = wcoSlot(k), c = s.w.C[k], J = WCO_J.xp, L = U.clamp(J.L[sl.t] + WCO_ST.mL + U.int(-6, 6) + (WCO_TDB.sl[c.td] || 0) + ldHdL(s, k), 5, 95), v = r => r.sk && r.sk.compose ? r.sk.compose[0] : 0;
  const okA = r => !!(r.sk && r.sk.compose) && v(r) - L <= WCO.far && y - r.by >= WN.a0 && y - r.by <= J.a[1] && wcoNrOk(c, r, y);
  let A = (P.kr || []).filter(r => wcoFree(s, r) && okA(r)); for (const j of J.ms) if (ms || wcoMsOk(s, j)) A = A.concat(wPosMs(s, j, WN.a0, J.a[1], 'co').filter(r => !r.ps && okA(r)));
  const r = wPosNear(A.filter(r => L - v(r) <= WCO.far), v, L); if (!r) return false; // 곡을 못 쓰는 사람을 앉히느니 비워 둔다
  if (r.sj) msEnd(s, r, y); wcoSitXJ(s, k, 'xp', r, y); return true;
}
// 처음 한 번 (새 세계 · 하던 저장): 본 난수를 쓰지 않는다
function pdWInit(s) {
  if (!pdOn(s) || s.w.pd405) return; s.w.pd405 = 1; msEnsure(s);
  { const t = s.tracks && s.tracks.producer; if (t) { delete t.groups; delete t.next; delete t.lastGi; } } // 하던 저장: 지어낸 그룹 둘
  npcSeeded(s.w.id + ':pd405', () => { const y = calY(s), P = wcoPool(s, y); for (const k of Object.keys(s.w.C).filter(k => warOn(wcoSlot(k))).sort((a, b) => wcoSlot(b).t - wcoSlot(a).t)) for (let n = pdWNeed(s, k); n > pdWIds(s, k).length && wcoStRoom(s, k) && pdWHire(s, k, y, P, true);); });
}

// ── 배정 (달마다 — worldco.js wcoMonth): 떠난 사람 · 떠난 팀을 지우고, 자리가 남은 사람에게 팬이 많은 순으로 ──
function pdGFans(s, g) { if (g.o) return npcFans(g.o); const X = cpMeX(s, g.id); return X ? X.fans : 0; }
function pdFix(s, k) {
  const c = s.w.C[k]; if (!pdOn(s) || !warOn(wcoSlot(k))) { delete c.pg; return; }
  const I = pdWIds(s, k), t = pdMe(s, k); if (!I.length && !t) { delete c.pg; return; }
  const G = ldGrps(s, k), old = c.pg || {}, H = {}, N = {}, A = I.concat(t ? 'me' : []), sk = id => id === 'me' ? lv(me(s), 'compose') : wcoLv(s, id, 'compose'), QI = wcoRsSort(c, I, sk), CP = wcoRsCap(PDX.n, I.length, wcoRsE(s, k, I.length, I, 'cp')), cap = id => id === 'me' ? pdCap(s, t) : CP(QI.indexOf(id)); // v483
  for (const id of A) N[id] = 0;
  for (const g of G) { const p = old[g.id]; if (p && N[p] != null && N[p] < cap(p)) { H[g.id] = p; N[p]++; } }
  const F = {}, rest = G.filter(g => !H[g.id]); if (rest.length) for (const g of G) F[g.id] = pdGFans(s, g);
  rest.sort((a, b) => F[b.id] - F[a.id]);
  for (const g of rest) {
    const L = A.filter(id => N[id] < cap(id) && !(id === 'me' && !g.o)).sort((a, b) => N[a] - N[b] || sk(b) - sk(a)); // 플레이어는 자기 팀을 맡지 않는다
    if (L.length) { H[g.id] = L[0]; N[L[0]]++; continue; }
    if (calM(s) !== 0) continue;
    const q = G.filter(x => H[x.id] && H[x.id] !== 'me').sort((a, b) => F[a.id] - F[b.id])[0]; if (q && F[g.id] > F[q.id] * PDX.sw) { H[g.id] = H[q.id]; delete H[q.id]; }
  }
  //   플레이어는 자기 말고 가수가 있으면 적어도 한 팀 (가장 많이 맡은 사람의 가장 작은 팀을 넘겨받는다)
  if (t && !N.me) { const p = I.slice().sort((a, b) => N[b] - N[a])[0], q = G.filter(g => g.o && H[g.id] === p).sort((a, b) => pdGFans(s, a) - pdGFans(s, b))[0]; if (q) { H[q.id] = 'me'; N.me = 1; N[p]--; } }
  if (Object.keys(H).length) c.pg = H; else delete c.pg;
  if (t) {
    const w = M => Object.keys(M).filter(x => M[x] === 'me'), a = w(old), b = w(H), nm = L => L.map(x => (npcBy(s, x) || {}).n).filter(Boolean).join(' · '), go = nm(a.filter(x => !b.includes(x))), nw = nm(b.filter(x => !a.includes(x)));
    if (t.p3 && b.length < 3 && a.length > b.length) t.p3 = 0;
    if (go) addLog(s, `${josa(go, '은는')} 이제 맡지 않는다.${nw ? ` 대신 ${josa(nw, '을를')} 맡았다.` : ''}`, 'career'); else if (nw && t.months) addLog(s, `회사에서 ${josa(nw, '을를')} 맡겼다.`, 'career');
  }
}
// 그 가수의 전담 (없으면 null): { id, nm, co 작곡, ear 귀의 흔들림, ov 과중 배수, v 안의 질 }
function pdV(co, sc, ov) { return (co * PDX.w[0] + sc * PDX.w[1]) * ov; }
function pdW(s, k, key) {
  const c = pdOn(s) && k && s.w.C[k], id = c && c.pg && c.pg[key]; if (!id) return null;
  if (id === 'me' ? !pdMe(s, k) : !wcoAlive(s, id)) return null;
  const n = Object.values(c.pg).filter(x => x === id).length, ov = coOverload(n, id === 'me' ? PDX.n : Math.max(PDX.n, Math.ceil(PDX.n * wcoRsWk(s, k, 'cp') - 1e-9))) /* v483 */, me_ = id === 'me', p = me_ ? me(s) : null, co = me_ ? lv(p, 'compose') : wcoLv(s, id, 'compose'), sc = me_ ? lv(p, 'scout') : wcoLv(s, id, 'scout');
  return { id, nm: me_ ? actName(s, 'producer') : ldName(s, id), co, sc, n, ov, sd: (30 - 25 * U.clamp(sc * EAR_W + co * (1 - EAR_W), 0, 100) / 100) * 0.45, v: pdV(co, sc, ov) };
}
// 반기 안 (cbplan.js cpUnit)의 가수 X의 전담
function pdOfX(s, X) { return !PDX.on ? null : X.kd === 'g' ? pdCo(s, X.t, X.o) : X.k && X.kd !== 'v' ? pdW(s, X.k, X.key) : null; }
// 본부장이 안을 고칠 확률 (hd: 사업 실력 · af 플레이어와의 사이 0~1)
function pdFixP(v, hd, af) { const F = PDX.fix, d = U.clamp(0.5 - (v - hd) / F[2] - (af || 0) * F[3], 0, 1); return F[0] + F[1] * d * d; }
// 새로 짠 앨범에 누구의 안인지 적고, 정하는 사람 (hd [번호, 사업])이 있으면 그 자리에서 확정한다 — 고치면 컨셉을 다시 고른다
function pdPlan(s, X, pd, hd) {
  const L = X.H.cp.L;
  for (let i = 0; i < L.length; i++) { const e = L[i]; if (!e.nw || e.lk) continue; e.pp = pd.id; if (pd.id === 'me') e.pw = 1; if (hd && pd.id !== 'me' && U.chance(pdFixP(pd.v, hd[1], 0))) { const c = cpCon(s, X, cpQ(hd[1]), i ? L[i - 1].c : null); if (c !== e.c) { e.c = c; e.px = hd[0]; } } }
}
// 전담의 사내 곡 한 곡 (walbum.js waPick — 과중이면 실력이 깎인다)
function pdSongW(s, n, a, c, pd) { const r = pd.id === 'me' ? null : s.w.P[pd.id]; if (!r || !r.sk || !r.sk.compose) return null; return Object.assign(waSong(s, { id: r.id, n: r.n, sk: { compose: [r.sk.compose[0] * pd.ov] }, sj: 'p' }, c, 'in', a), { price: 0, fav: 4 }); } // 자기 곡은 조금 더 챙겨 본다 (company.js coProdPick과 같게)

// ───── 내 회사 (그룹의 g.prod — company.js) ─────
function pdCoG(t, P) { return t.groups.filter(g => g.prod === P.id); }
function pdCoOv(s, t, P) { const n = pdCoG(t, P).length; return coOverload(coLoad(n, n / coRsW(s, P)), PDX.n); } // v478
function pdCo(s, t, g) { const P = coGProd(s, g); if (!P) return null; const ov = pdCoOv(s, t, P); return { id: P.id, nm: P.name, co: lv(P, 'compose'), sc: lv(P, 'scout'), n: pdCoG(t, P).length, ov, sd: albEarOf(P), v: pdV(lv(P, 'compose'), lv(P, 'scout'), ov) }; }
// 대표가 곡을 확정하는 앨범인가 (본부를 맡겼거나 CEO가 있거나 복무 중이면 아니다 — cbplan.js cpAuto)
function pdAsk(s, t, g) { const f = coGF(g); return !!PDX.on && !cpAuto(s, t, f, dvOfK(t, f, g.id)); }
// 회의 창에 채워 둔 전담 프로듀서의 안 (후보가 그대로일 때만)
function pdSug(s, g) { const a = g && g.alb, u = a && a.sug, P = u && coGProd(s, g); return P && P.id === u.by && a.five && u.p.every(i => a.five[i]) ? Object.assign({ P }, u) : null; }
// 편곡 · 작사 안: 큰 회사가 형편이 되면 후보 가운데 가장 잘하는 사람 (안 되면 지난번 그대로 두지 않고 맡기지 않는다)
function pdPol(s, g, x, on) { const C = coPolC(s, g), b = (L, k) => (L || []).filter(id => s.people[id]).sort((p, q) => lv(s.people[q], k) - lv(s.people[p], k))[0] || ''; return on ? { arr: b(C.arr, 'compose'), lyr: b(C.lyr, 'lyric') } : { arr: '', lyr: '' }; }

// ───── 플레이어가 사내 프로듀서 (musicstaff.js CAREERS.producer · mode 'in') ─────
//   기록 t: no 직장 번호 · p3 세 팀째를 받아들였나 · p3t 마지막 제안 · wk 곡 작업을 한 달 · wn 그달 몇 칸
//   맡는 팀 c.pg의 'me' (pdFix) · 앨범 n.alb: cd 고를 후보 (창고 곡은 번호 zi) · cw 컨셉 · pa 물었나 · pm { no, ow 타이틀이 플레이어의 곡, sb 수록곡으로 실린 플레이어의 곡 } · 성적 s.pdR
function pdCap(s, t) { return t.tier <= 1 ? 1 : t.p3 ? 3 : pTier(t, s) >= 2 ? 2 : 1; }
function pdKey(s) { const t = s.tracks.producer; return pinOn(s) && pdOn(s) && s.w.C['ag:' + t.ag] && pdMe(s, 'ag:' + t.ag) ? 'ag:' + t.ag : null; }
function pdMine(s) { const k = pdKey(s), P = k && s.w.C[k].pg || {}; return Object.keys(P).filter(x => P[x] === 'me'); }
// 회사를 나왔다 (musicstaff.js pinLeave): 기다리는 창을 지운다. 맡은 팀은 다음 달 pdFix가 다른 사람에게
function pdOff(s) { s.queue = s.queue.filter(q => !/^pd_(song|ans|third|dual)$/.test(q.id) && !(q.id === 'cb_half' && q.d && q.d.j === 'producer')); }
// 자녀에게 넘길 때 (npc.js npcCarry): 예전 플레이어가 맡던 팀을 비운다
function pdCarry(s) {
  if (!wOn(s)) return;
  for (const k in s.w.C) { const c = s.w.C[k]; if (c.pg) { for (const g in c.pg) if (c.pg[g] === 'me' || g.slice(0, 3) === 'me:') delete c.pg[g]; if (!Object.keys(c.pg).length) delete c.pg; } }
  if (npcOn(s)) for (const n of s.npc.L) { if (n.alb) delete n.alb.pm; if (n.cp) for (const e of n.cp.L) { delete e.pw; if (e.pp === 'me') delete e.pp; } }
}
function pdJoin(s, t) { const k = pdKey(s); if (!k) return []; pdFix(s, k); return pdMine(s).map(x => (npcBy(s, x) || {}).n).filter(Boolean); }
// 앨범을 어디까지 만들었나 (album.js ALB_SIZE st — 기획 · 연습 · 녹음)
function pdStg(s, A) { return !A.sg ? A.cd ? '곡 고르는 중' : '기획 중' : A.rel - s.t > albSz(A.sz).st[2] ? '연습 중' : '녹음 중'; }
function pdLine(s, key) {
  const X = cpX(s, key); if (!X) return ''; const A = X.o.alb, e = X.H.cp && X.H.cp.L[0], D = (X.o.disc || [])[(X.o.disc || []).length - 1], r = D && D.s[0][4];
  return `${X.n} · 팬 ${fmtFans(X.fans)} · ${A ? `${albSzName(A.sz)} ${pdStg(s, A)} (${cpYm(X.M + Math.max(0, A.rel - s.t))} 발매)` : e ? `다음 컴백 ${cpYm(e.r)} · ${albSz(e.z).name} · ${e.c}` : '잡힌 컴백 없음'}${D ? ` · 저번 「${D.s[0][0]}」 ${r ? `${r}위` : '100위 밖'}` : ''}`;
}
// 달마다 (CAREERS.producer.monthly): 만드는 앨범이 있으면 실력이 늘고, 가끔 세 팀째 제안
function pdMeMonth(s, t, n) {
  if (n) { t.wk = s.t; t.wn = n; }
  const k = pdKey(s); if (!k) return; const p = me(s), M = pdMine(s), a = M.filter(x => (npcBy(s, x) || {}).alb).length;
  if (a) { useSkill(s, p, 'compose', 0.8 * Math.min(2, a)); useSkill(s, p, 'scout', 0.3 * a); useSkill(s, p, 'lyric', 0.2 * a); }
  if (M.length > PDX.n) addStress(s, 2);
  if (s.t - (t.du || -99) >= PDX.dual[0] && !hasQ(s, 'pd_dual')) { const W = M.map(x => npcBy(s, x)).filter(n => pdRec1(s, n)); if (W.length > 1) queueEv(s, 'pd_dual', 0, { a: W[0].id, b: W[1].id, ai: W[0].alb.id, bi: W[1].alb.id }); }
  if (t.tier > 1 && !t.p3 && M.length === 2 && s.t - (t.p3t || 0) >= PDX.p3[0] && !hasQ(s, 'pd_third') && U.chance(PDX.p3[1])) { const P = s.w.C[k].pg, g = ldGrps(s, k).filter(g => g.o && !P[g.id]).sort((x, y) => npcFans(y.o) - npcFans(x.o))[0]; if (g) queueEv(s, 'pd_third', 0, { n: g.id }); }
}
// 곡을 정하고 연습 · 녹음 중인 앨범
function pdRec1(s, n) { const A = n && n.alb, l = A && A.sg && !A.db ? A.rel - s.t : 0, S = A && albSz(A.sz).st; return !!A && l > 0 && l <= S[1] + S[2]; }
function pdDuo(s, d) { const M = pdMine(s), a = npcBy(s, d.a), b = npcBy(s, d.b); return a && b && M.includes(d.a) && M.includes(d.b) && a.alb && b.alb && a.alb.id === d.ai && b.alb.id === d.bi && a.alb.sg && b.alb.sg ? [a, b] : null; }
function pdBump(n, x) { const A = n.alb; A.sg[0][3] = Math.round(U.clamp(A.sg[0][3] + x, 1, 97)); A.dq = Math.round(((A.dq || 0) + x * WAL.k) * 100) / 100; } // 컴백 코칭 (monthly.js tq_cb)과 같은 자리
E({
  id: 'pd_dual', cat: '프로듀싱', title: '겹친 마감', tag: 'career', bg: 'studio',
  cond: (s, d) => !!pdDuo(s, d),
  init(s) { s.tracks.producer.du = s.t; },
  text: (s, d) => { const [a, b] = pdDuo(s, d), f = n => `${n.n} ${albSzName(n.alb.sz)} 「${n.alb.sg[0][0]}」 · ${cpYm(ldCal(s) + n.alb.rel - s.t)} 발매`; return `맡은 두 팀의 녹음 일정이 한꺼번에 잡혔다.\n\n${f(a)}\n${f(b)}`; },
  ch: (s, d) => {
    const [a, b] = pdDuo(s, d), q = PDX.dual, one = (x, y) => ({ t: `${x.n} 녹음에 붙어 있는다`, h: `「${x.alb.sg[0][0]}」 완성도 ↑ · 「${y.alb.sg[0][0]}」 완성도 ↓`, f: s => { pdBump(x, q[2]); pdBump(y, q[3]); return `${x.n} 녹음실을 지켰다. ${y.n} 녹음은 엔지니어에게 맡겼다.` + fx(s, { stress: 3 }); } });
    return [{ t: '두 녹음실을 오간다', h: '두 곡 모두 완성도 조금 ↑ · 스트레스 ↑↑', f: s => { pdBump(a, q[1]); pdBump(b, q[1]); return `${josa(a.n, '과와')} ${b.n}의 녹음실을 오가며 두 곡을 모두 챙겼다.` + fx(s, { stress: 10 }); } }, one(a, b), one(b, a)];
  },
});
E({
  id: 'pd_third', cat: '프로듀싱', title: '한 팀 더', tag: 'career', bg: 'meeting',
  cond: (s, d) => !!pdKey(s) && !!npcBy(s, d.n) && !s.w.C[pdKey(s)].pg[d.n],
  init(s) { s.tracks.producer.p3t = s.t; },
  text: (s, d) => { const n = npcBy(s, d.n), M = pdMine(s).map(x => (npcBy(s, x) || {}).n).filter(Boolean); return `회사가 전담 프로듀서가 없는 ${josa(n.n, '을를')} 맡아 달라고 한다.\n\n팬 ${fmtFans(npcFans(n))} · 지금 맡은 가수 ${M.join(' · ')}`; },
  ch: (s, d) => [
    { t: '맡는다', h: '세 팀째 · 과중', f: s => { const k = pdKey(s), t = s.tracks.producer; t.p3 = 1; s.w.C[k].pg[d.n] = 'me'; return `${josa(npcBy(s, d.n).n, '을를')} 맡았다. 이제 세 팀이다.`; } },
    { t: '거절한다', no: 1, f: s => `${josa(npcBy(s, d.n).n, '을를')} 맡아 달라는 말을 거절했다.` },
  ],
});
// ── 반기 안: 활동 계획표 (cbplan.js cb_half)를 맡은 가수만 → 본부장 (없으면 대표)이 확정한다
function pdUnits(s) {
  const k = pdKey(s); if (!k) return []; const L = pdMine(s).map(x => cpX(s, x)).filter(X => X && X.H.cp); if (!L.length) return [];
  //   본부가 다른 가수를 맡으면 본부마다 한 묶음 — 안은 그 가수의 본부장이 본다 (켄고 검수)
  const dv = X => ldDvN(k) >= 2 ? (s.w.C[k].dg || {})[X.key] || 0 : 0, D = [...new Set(L.map(dv))].sort((a, b) => a - b);
  return D.map(q => ({ id: D.length > 1 ? 'd' + q : '', n: D.length > 1 && q ? ldDvNm(k, q) : wcoSlot(k).n, L: L.filter(X => dv(X) === q), w: cpWhoW(s, k, q), au: null }));
}
function pdHdT(w) { return w[2] ? '대표' : '본부장'; }
function pdAf(s, id) { const x = s.people[id]; return x && x.aff != null ? U.clamp(x.aff / 100, 0, 1) : 0; }
// 올린 안 (처음 짠 것 · 플레이어가 바꾼 것)을 보고 그대로 받거나 컨셉을 고친다. 돌려주는 값: 기록 글
function pdAnswer(s, d) {
  const k = pdKey(s), Us = pdUnits(s), H = cpHf(ldCal(s)), O = []; if (!Us.length) return ''; let N = 0;
  for (const u of Us) { const w = u.w.hd, R = []; let n = 0; for (const X of u.L) {
    const L = X.H.cp.L, B = d.B && d.B[X.key] ? d.B[X.key].L : [], pd = pdW(s, k, X.key); if (!pd) continue;
    L.forEach((e, i) => {
      if (e.lk || !e.pw && B.some(q => q.r === e.r && q.z === e.z && q.c === e.c)) return; n++; delete e.pw; e.pp = 'me';
      if (!w || !U.chance(pdFixP(pd.v, w[1], pdAf(s, w[0])))) return;
      const c = cpCon(s, X, cpQ(w[1]), i ? L[i - 1].c : null); if (c === e.c) return;
      R.push({ key: X.key, n: X.n, r: e.r, z: e.z, a: e.c, b: c }); e.c = c; e.px = w[0];
    });
  }
  if (!n) continue; N += n; const who = w ? `${pdHdT(w)} ${ldName(s, w[0])}` : '회사', q = O.find(z => w && z.h === w[0]); if (q) { q.R.push(...R); continue; } O.push({ h: w && w[0], ht: w && pdHdT(w), hn: w && ldName(s, w[0]), who, R }); }
  if (!N) return '맡은 가수의 활동 계획을 그대로 두었다.';
  for (const q of O) if (q.R.length) queueEv(s, 'pd_ans', 0, { R: q.R, h: q.h, ht: q.ht, hn: q.hn }, true);
  return `${d.re ? '맡은 가수의 바꾼 안을' : `${cpHn(H)} 활동 안을`} 올렸다 (가수 ${Us.reduce((a, u) => a + u.L.length, 0)}팀). ${O.map(q => `${josa(q.who, '이가')} ${q.R.length ? `컨셉 ${q.R.length}개를 고쳤다.` : '그대로 받았다.'}`).join(' ')}`;
}
function pdSayP(s, d) { const q = PDX.say; return U.clamp(q[0] + q[1] * coHHc(lv(me(s), 'pers')) + q[2] * pdAf(s, d.h), 0, 0.9); }
E({
  id: 'pd_ans', cat: '반기 회의', title: (s, d) => `${d && d.ht || '본부장'}의 답`, tag: 'career', bg: 'meeting', keepPop: true,
  cond: s => !!pdKey(s),
  init(s, d) { const x = wcoTmReal2(s, d.h); if (!d.R || !d.R.length || !x) { d.skip = true; return; } meetAt(s, x, s.tracks.producer.agN, 'producer'); },
  text: (s, d) => `${d.ht} ${josa(d.hn, '이가')} 올린 안의 컨셉을 고쳤다.`,
  html: (s, d) => `<div class="m-text">${U.esc(EVENTS.pd_ans.text(s, d))}</div><table class="list"><tr><th>가수</th><th>발매</th><th>규모</th><th>올린 컨셉</th><th>고친 컨셉</th></tr>${d.R.map(e => `<tr><td><b>${U.esc(e.n)}</b></td><td>${cpYm(e.r)}</td><td>${albSz(e.z).name}</td><td>${U.esc(e.a)}</td><td><b>${U.esc(e.b)}</b></td></tr>`).join('')}</table>`,
  ch: (s, d) => [
    { t: '따른다', f: s => { const x = s.people[d.h]; if (x) bond(s, x, 1); return `${d.ht}의 말대로 컨셉을 바꿨다.`; } },
    { t: '설득한다', h: `화술 ${lvi(me(s), 'pers')} · 통할 가능성 ${fmtPct(pdSayP(s, d))}`, f: s => {
      const x = s.people[d.h], ok = U.chance(pdSayP(s, d)); useSkill(s, me(s), 'pers', 1);
      if (!ok) { if (x) bond(s, x, -2); return `${josa(d.hn, '은는')} 생각을 바꾸지 않았다.`; }
      for (const e of d.R) pdBack(s, e); return `${josa(d.hn, '이가')} 올린 안대로 하기로 했다.`;
    } },
  ],
});
// 설득이 통했다: 올린 컨셉으로 (그사이 만들기 시작했어도 곡을 정하기 전이면)
function pdBack(s, q) { const n = npcBy(s, q.key), e = n && n.cp && n.cp.L.find(z => z.r === q.r && z.c === q.b); if (!e) return; e.c = q.a; delete e.px; if (e.lk && n.alb && !n.alb.sg) { n.alb.pc = q.a; } }
function wcoTmReal2(s, id) { const r = s.w.P[id]; if (!r || !wcoAlive(s, id)) return null; let x = s.people[id]; if (!x) { x = wPosMake(s, r, r.ps ? r.ps[1] : '', null, null, false); x.ind = true; x.fame = 0; } return x; }
// ── 앨범의 곡 (walbum.js waPick이 후보를 모은 뒤 부른다): 그달 안에 답하면 발매 달 그대로, 답이 없으면 다음 달에 저절로 고르고 한 달 늦어진다
function pdMyN(s, k) { const t = pdMe(s, k); return t && t.wk === s.t ? Math.min(2, t.wn || 0) : 0; } // 이달 곡 작업으로 쓸 수 있는 플레이어의 곡 수 (한 번 쓰면 끝 — 두 앨범에 겹쳐 쓰지 않는다)
function pdSongAsk(s, n, a, D, c, pd, need) {
  const A = n.alb, t = pdMe(s, a.k), sd = pd.sd / Math.max(0.2, pd.ov), T = []; D = D.filter(d => { if (!d.title) return true; if (!T.includes(d.title)) { T.push(d.title); return true; } if (!d.z) stkBack(s, d, a.nm, 'c', s.t); return false; }); // 같은 제목은 한 앨범에 하나만 (waPick과 같게)
  const my = pdMyN(s, a.k); if (my) delete t.wn; for (let i = 0; i < my; i++) { const d = albMyDemo(s, { cs: [c] }); if (T.includes(d.title)) d.title = waTitle(s, d.c, T); d.q = Math.max(5, Math.round(d.q - (1 - pd.ov) * pd.co * 0.6)); d.by = actName(s, 'producer'); T.push(d.title); D.push(d); } // 이달 곡 작업을 했으면 플레이어의 곡도
  A.cd = D.map(d => {
    const o = { cid: d.cid, by: d.by || ldName(s, d.cid), q: d.q, c: d.c, m: d.m, price: d.price || 0, title: d.title || waTitle(s, d.c, T), src: d.src, b: d.b, v: Math.round((d.q + U.normal(0, sd) + (d.c === c ? 10 : 0) + (d.fav || 0)) * 10) / 10 };
    if (!d.title) T.push(o.title); if (d.z) o.zi = d.z.id; if (d.me) o.me = 1; if (d.u) o.u = d.u; if (d.ls) o.ls = d.ls; return o;
  });
  A.cw = c; A.pa = 1; queueEv(s, 'pd_song', 0, { n: n.id }, true); return 'wait';
}
// 지금 고를 수 있는 것: { n, A, a, B 창고, I 후보 차례들, need 실을 곡 수, sz } (그사이 창고에서 빠진 곡은 뺀다)
function pdSongX(s, n, a, B) {
  const A = n.alb, I = A.cd.map((d, i) => i).filter(i => A.cd[i].zi == null || B && B.songs.some(z => z.id === A.cd[i].zi)); if (!I.length) return null;
  const sz = I.length < albSz(A.sz).n ? albSzFit(I.length, A.sz) || 'ds' : A.sz; return { n, A, a, B, I, sz, need: Math.min(I.length, albSz(sz).n) };
}
function pdSongEv(s, d) {
  const n = npcBy(s, d.n), A = n && n.alb, k = pdKey(s); if (!A || A.sg || !A.cd || !k || (pdW(s, k, n.id) || {}).id !== 'me') return null;
  const a = waAg(s, n); return a.k === k && (!A.ag || A.ag === k) ? pdSongX(s, n, a, waStkBox(s, k)) : null;
}
// 플레이어의 귀로 좋은 곡부터: [실을 곡 차례들, 타이틀 차례]
function pdSongAuto(X) { const C = X.A.cd, L = X.I.slice().sort((p, q) => C[q].v - C[p].v).slice(0, X.need), ti = L.find(i => C[i].c === X.A.cw); return [L, ti != null ? ti : L[0]]; }
function pdSongPut(s, X, L, ti, pd) {
  const { n, A, a, B } = X, M = new Map(X.I.map(i => { const d = Object.assign({}, A.cd[i]); if (d.zi != null) d.z = B.songs.find(z => z.id === d.zi); return [i, d]; })), S = [ti].concat(L.filter(i => i !== ti)).map(i => M.get(i));
  A.sz = X.sz; delete A.cd; delete A.cw; const c = S[0].c; waPut(s, n, a, B, [...M.values()], S, c, new Set([...M.values()].map(d => d.title)), pd);
  if (pd && pd.id === 'me') { A.pm = { no: s.tracks.producer.no, ow: S[0].me ? 1 : 0 }; const sb = S.slice(1).filter(d => d.me).map(d => d.title); if (sb.length) A.pm.sb = sb; }
  return S;
}
function pdSongLate(s, n, a, B) {
  const X = pdSongX(s, n, a, B), pd = a.k ? pdW(s, a.k, n.id) : null; if (!X) { delete n.alb.cd; return null; }
  const [L, ti] = pdSongAuto(X), S = pdSongPut(s, X, L, ti, pd); if (pd && pd.id === 'me') addLog(s, `${n.n} ${albSzName(n.alb.sz)}에 실을 곡을 제때 정하지 못해 발매가 한 달 늦어졌다. 타이틀곡은 「${S[0].title}」.`, 'career'); return 'late';
}
E({
  id: 'pd_song', cat: '프로듀싱', title: '실을 곡 · 타이틀곡', tag: 'career',
  cond: (s, d) => !!pdSongEv(s, d),
  text: (s, d) => { const X = pdSongEv(s, d); if (!X) return ''; const { n, A, need, sz } = X; return `${n.n} ${albSzName(sz)} · ${need}곡 · ${cpYm(ldCal(s) + Math.max(0, A.rel - s.t))} 발매\n유행 '${s.trend}' · 대표 컨셉 '${waSig(s, n)}' · 정한 컨셉 '${A.cw}'`; },
  form: (s, d) => { const X = pdSongEv(s, d); return X ? X.I.map(i => ({ k: 'p' + i, type: 'check', label: X.A.cd[i].title })) : []; },
  tbl: (s, d) => {
    const X = pdSongEv(s, d), v = me(s); if (!X) return null; const [L, ti] = pdSongAuto(X), g = waStkG(s, X.n);
    const rows = X.I.map(i => {
      const y = X.A.cd[i], c = y.me ? v : s.people[y.cid] || s.w.P[y.cid], x = !c ? null : c.name ? c : { id: c.id, sk: { compose: { lv: (c.sk && c.sk.compose || [0])[0] } } }, tag = cTag(s, y.c, g.sig), sn = y.me ? '플레이어' : y.zi != null ? '창고' : y.src === 'mem' ? '멤버' : '새 곡';
      return { k: 'p' + i, on: L.includes(i), ro: i === ti, tr: y.c === s.trend, sig: y.c === g.sig, cells: { t: [y.title, `「${y.title}」`], by: [y.by, y.by], c: [y.c, `${y.c}${tag ? ` (${tag})` : ''}`], f: (w => [['안 어울린다', '무난하다', '잘 어울린다'].indexOf(w), w])(g.fit(y.c)),
        lv: x ? coCellLv(v, x, 'compose', !!y.me) : [-1, '?'], q: coCellG(grade5(v, y.q, 'q', 'compose'), 'q'), m: y.m == null ? [-1, '-'] : coCellG(grade5(v, y.m, 'pot', 'compose')), s: [sn, sn] } };
    });
    return { cols: [['t', '제목'], ['by', '작곡가'], ['c', '컨셉'], ['f', '팀과'], ['lv', '작곡 레벨'], ['q', '완성도'], ['m', '컨셉 숙련도'], ['s', '출처']], rows, radio: { k: 'ti', n: '타이틀' }, sort: ['q', -1] };
  },
  sum: (s, d, v) => { const X = pdSongEv(s, d); if (!X) return ''; const [L, ti] = pdSongRead(X, v); return `체크 ${L.length}곡 / ${X.need}곡${ti >= 0 ? ` · 타이틀 「${X.A.cd[ti].title}」` : ''}`; },
  sim: (s, d) => { const X = pdSongEv(s, d), v = {}; if (X) { const [L, ti] = pdSongAuto(X); L.forEach(i => v['p' + i] = true); v.ti = 'p' + ti; } return v; },
  submit(s, d, v) {
    const X = pdSongEv(s, d); if (!X) return { log: '' }; const p = me(s); let [L, ti] = pdSongRead(X, v);
    if (L.length !== X.need) return { err: `실을 곡을 ${X.need}곡 체크해 주세요 (지금 ${L.length}곡)` };
    if (X.need === 1) ti = L[0]; if (ti < 0) return { err: '체크한 곡 가운데 타이틀곡을 하나 찍어 주세요' };
    const S = pdSongPut(s, X, L, ti, pdW(s, pdKey(s), X.n.id)), b = S[0]; useSkill(s, p, 'scout', 2); if (b.me) { useSkill(s, p, 'compose', 2); cmGain(s, b.c, 4); }
    for (const y of S) if (y.cid && y.cid !== s.me) { coStkMeet(s, y); const c = s.people[y.cid]; if (c && c.ind && c.alive !== false) { meetAt(s, c, `${X.n.n} 「${y.title}」`, 'producer'); bond(s, c, y === b ? 3 : 1); } }
    return { log: `${X.n.n} ${albSzName(X.n.alb.sz)}에 실을 곡을 정했다. 타이틀곡은 ${b.me ? '플레이어가 쓴' : `${b.by}의`} 「${b.title}」 ('${b.c}' 컨셉).` };
  },
});
function pdSongRead(X, v) { const L = X.I.filter(i => albOn(v, 'p' + i)), ti = v.ti ? +String(v.ti).slice(1) : -1; return [L, L.includes(ti) ? ti : -1]; }
// ── 성적: 앨범이 나오면 (walbum.js waRelease) 적어 두고, 순위가 나온 다음 달부터 keep달 따라간다 (game.js tick — 그만둔 뒤에 나온 앨범도 기록에는 남긴다)
//   s.pdR = [{ al, o 가수, an, f, z, c, sc 곡 점수, ti 타이틀, ow, sb, no 직장 번호, t 나온 달, rt 처음 알린 달, r 최고 순위, bl 받은 성과급 배수, h 히트로 셌나 }]
function pdRel(s, n, A, sc) { (s.pdR = s.pdR || []).push({ al: A.id, o: n.id, an: n.n, f: n.f, z: A.sz, c: A.c, sc: Math.round(sc * 10) / 10, ti: A.sg[0][0], ow: A.pm.ow, sb: A.pm.sb || [], no: A.pm.no, t: s.t }); }
function pdMonth(s) {
  const t = s.tracks && s.tracks.producer; if (!t || !s.pdR || !s.pdR.length || !wOn(s)) return;
  const R = [], k0 = pTier(t, s), r0 = t.rep; let roy = 0, pay = 0, gv = null, top = null;
  s.pdR = s.pdR.filter(w => {
    const D = waRec(s, w.o, w.al); if (!D) return false; const r = D.s[0][4] || 0, on = pinOn(s) && t.no === w.no, nw = !w.rt, up = r && (!w.r || r < w.r);
    if (nw) {
      w.rt = s.t; w.sal = on ? t.sal : 0; t.albums = (t.albums || 0) + 1; t.rep = U.clamp((t.rep || 0) + (w.sc - 55) / 6, 0, 100); if (on) gv = (gv || 0) + empRep(s, 'producer', t, (w.sc - 55) / PDX.evd[t.tier || 0]);
      roy += addCatalog(s, w.ti, '프로듀싱', w.sc, (w.ow ? 1.5 : 1) * PDX.roy, 'producer'); for (const x of w.sb) roy += addCatalog(s, x, '작곡', w.sc, 0.25, 'producer');
      if (t.albums === 1) milestone(s, `${age(s)}세에 처음으로 앨범을 프로듀싱했다 (${w.an} 「${w.ti}」).`);
      addWork(s, { type: '프로듀싱 앨범', title: w.ti, by: w.an, sc: w.sc, note: `${chartText(r)} · '${w.c}'`, pay: 0, ck: `pd:${w.al}` });
    }
    const x = s.works.find(q => q.ck === `pd:${w.al}`); let b = 0;
    if (up) {
      w.r = r; if (x && !nw) x.note = `${chartText(r)} · '${w.c}'`; if (r <= 10 && !w.h) { w.h = 1; t.hits = (t.hits || 0) + 1; }
      if (r <= 5 && !t.hitMs) { t.hitMs = true; milestone(s, `${age(s)}세에 프로듀싱한 ${josa(`「${w.ti}」`, '이가')} 차트 ${r}위에 올랐다.`); }
      const q = PDX.pay.find(z => r <= z[0]), m = q ? q[1] : 0; if (on && m > (w.bl || 0)) { b = Math.round((w.sal || t.sal) * (m - (w.bl || 0)) / 1e4) * 1e4; w.bl = m; pay += b; if (x) x.pay = (x.pay || 0) + b; }
    }
    if (nw || b) { R.push({ an: w.an, z: w.z, ti: w.ti, c: w.c, ow: w.ow, sb: w.sb.length, r: w.r || 0, j: D.j, b, nw: nw ? 1 : 0 }); if (nw && (!top || w.sc > top.w.sc)) top = { w, D }; }
    return s.t - w.rt < PDX.keep;
  });
  if (pay) earn(s, pay, '성과급', 'producer');
  if (!R.length) return; const k1 = pTier(t, s), up = k1 > k0 ? P_TIERS[k1] : ''; if (up && k1 >= 4) milestone(s, `${age(s)}세에 ${josa(up, '이가')} 되었다.`);
  if (!R.some(e => e.nw)) { for (const e of R) addLog(s, `프로듀싱한 ${e.an}의 「${e.ti}」 ${chartText(e.r)}. 성과급 ${fmtWon(e.b)}을 더 받았다.`, 'career'); return; }
  const d = { R, roy, pay, gv, rep: [Math.round(r0 || 0), Math.round(t.rep)], up };
  if (top) { const w = top.w, kind = w.f === 'solo' ? '솔로 가수' : w.f === 'band' ? '밴드' : '그룹', r = w.r || 0; if (typeof liveWatch === 'function') d.live = liveWatch(s, { name: w.an, kind, tier: U.clamp(t.tier || 1, 1, 3), title: w.ti, c: w.c, sc: w.sc, peak: r, trend: w.c === s.trend, key: !!r && r <= 10 }); if (typeof plioSpec === 'function') d.pl = plioSpec({ k: 'stagew', t: `${w.an} 「${w.ti}」 무대`, ch: `${PF.video.n} 뮤직`, me: '', sc: w.sc, vw: Math.pow(10, 3.6 + w.sc / 22) }); }
  queueEv(s, 'pd_out', 0, d, true);
}
E({
  id: 'pd_out', cat: '프로듀싱', title: '프로듀싱한 앨범', tag: 'career', keepPop: true,
  live: (s, d) => d.live || null, plio: (s, d) => d.pl || null,
  text: (s, d) => d.R.map(e => `${e.an} 「${e.ti}」`).join(' · '),
  html: (s, d) => `<div class="m-text">${U.esc(EVENTS.pd_out.text(s, d))}</div><table class="list anr-o"><tr><th>가수</th><th>앨범</th><th>타이틀곡</th><th>컨셉</th><th>최고 순위</th><th>앨범 평가</th><th>성과급</th></tr>${d.R.map(e => `<tr><td><b>${U.esc(e.an)}</b></td><td>${albSzName(e.z)}</td><td>「${U.esc(e.ti)}」${e.ow ? ' · 플레이어의 곡' : ''}${e.sb ? ` · 수록 ${e.sb}곡` : ''}</td><td>${U.esc(e.c)}</td><td>${e.r ? `${e.r}위` : '100위 밖'}</td><td>${['실패', '무난', '성공'][e.j] || '-'}</td><td>${e.b ? fmtWon(e.b) : '-'}</td></tr>`).join('')}</table>`
    + infoTable([['저작권료', `매달 약 ${fmtWon(d.roy)}`], ['평판', `${d.rep[0]} → ${d.rep[1]}`], d.gv != null ? ['올해 실적', rvG(d.gv)] : null, d.pay ? ['성과급', fmtWon(d.pay)] : null, d.up ? ['단계', d.up] : null].filter(Boolean)),
  ch: (s, d) => [{ t: '확인', f: () => d.R.filter(e => e.nw).map(e => `프로듀싱한 ${e.an}의 「${e.ti}」 ${chartText(e.r)}.`).join(' ') + (d.pay ? ` 성과급 ${fmtWon(d.pay)}을 받았다.` : '') }],
});
// ── 그 회사의 프로듀싱팀 (worldco.js wcoTeamRec) · 플레이어 가수의 전담 (music.js agProd)
function pdTmOn(s, agId) { const k = 'ag:' + agId; return pdOn(s) && !!s.w.C[k] && warOn(wcoSlot(k)) && !wcoMine(s, k); }
function pdAgId(s, agId, o) {
  const k = 'ag:' + agId, T = s.tracks || {}, key = !o ? null : T.idol && o === T.idol.g ? 'me:idol' : o === T.solo ? 'me:solo' : T.band && o === T.band.b ? 'me:band' : null, w = key && pdW(s, k, key);
  return w ? w.id === 'me' ? null : w.id : key ? null : pdWIds(s, k).sort((a, b) => wcoLv(s, b, 'compose') - wcoLv(s, a, 'compose'))[0] || null;
}
// 회사가 전담을 바꿔 준다: 다른 사람에게 (자리가 없으면 그 사람의 가장 작은 팀과 맞바꾼다). 바꿨으면 새 사람 번호
function pdSwap(s, agId, key) {
  const k = 'ag:' + agId, P = pdTmOn(s, agId) && s.w.C[k].pg, a = P && P[key]; if (!a) return null; const n = id => Object.keys(P).filter(x => P[x] === id), b = pdWIds(s, k).filter(id => id !== a).sort((x, y) => n(x).length - n(y).length)[0]; if (!b) return null;
  if (n(b).length >= PDX.n) { const q = n(b).sort((x, y) => npcFans(npcBy(s, x) || {}) - npcFans(npcBy(s, y) || {}))[0]; P[q] = a; } P[key] = b; return b;
}
// 플레이어 아이돌이 전담을 바꿔 달라고 한다 (idolev.js — 사이가 틀어진 그 사람이 지금도 전담일 때)
function pdCan(s, t) { if (!pdTmOn(s, t.ag)) return true; const w = pdW(s, 'ag:' + t.ag, 'me:idol'); return !!w && (!t.pdArc || w.id === t.pdArc.id) && pdWIds(s, 'ag:' + t.ag).length > 1; }
function pdChg(s, t) { if (pdTmOn(s, t.ag)) pdSwap(s, t.ag, 'me:idol'); else t.g.prod = null; }
// 백과사전 (ui.js dxBox — 대표 · 프로듀서 · 아이돌 · 솔로 · 밴드)
const PD_SD = [
  ['전담 프로듀서', `사내 프로듀서는 회사의 가수 (그룹 · 솔로 · 밴드)를 전담한다. 두 팀까지 맡을 수 있고, 세 팀째부터 업무 과중으로 실력이 30% 깎인다 (네 팀이면 40%). 세계의 음악 기획사는 중형 ${PDX.cap[2]}명 · 대형 ${PDX.cap[3]}명까지 두고, 팬이 많은 가수부터 두 팀씩 맡긴다. 소형 기획사에는 없다`],
  ['프로듀서의 안', '전담 프로듀서는 맡은 가수의 반기 활동 (컴백할 달 · 규모 · 컨셉)과 앨범에 실을 곡을 짜서 올린다. 작곡 70% · 스카우트 30%로 안의 질이 정해진다. 확정은 본부장이 하고, 본부를 맡기지 않았으면 CEO, CEO도 없으면 대표가 한다. 전담 프로듀서가 없는 가수는 A&R 팀장과 마케팅 팀장이 추천한다'],
  ['본부장이 고칠 때', `본부장의 실력이 프로듀서보다 높을수록, 둘의 사이가 나쁠수록 컨셉을 자주 고친다. 플레이어가 프로듀서면 고친 안을 따르거나 설득할 수 있다. 화술 레벨이 높고 사이가 좋을수록 잘 통한다`],
  ['사내 곡', '전담 프로듀서는 맡은 가수의 앨범마다 곡을 하나 쓴다. 곡값이 들지 않는다. 업무 과중이면 곡의 완성도와 곡을 고르는 귀가 함께 떨어진다'],
  ['대표가 확정할 때', "플레이어의 회사에서 본부도 CEO도 맡기지 않았으면, 전담 프로듀서가 고른 곡과 타이틀 · 편곡 · 작사가 채워진 '실을 곡' 창이 온다. '프로듀서 안대로'를 누르면 그대로 확정한다. 고쳐도 된다"],
  ['플레이어가 사내 프로듀서일 때', `그 회사의 실제 가수를 맡는다. 처음에는 한 팀, '${P_TIERS[2]}'부터 두 팀이다 (소형 기획사는 한 팀). 전담이 없는 가수가 있으면 두 해에 한 번쯤 세 팀째 제안이 온다. 1월 · 7월에 맡은 가수의 활동 안을 올리고, 앨범을 만들기 시작한 달에 실을 곡과 타이틀을 고른다. 그달 일정에 곡 작업이 있었으면 플레이어가 쓴 곡도 후보에 오른다. 다음 달까지 고르지 않으면 저절로 정해지고 발매가 한 달 늦어진다`],
  ['프로듀서의 성과', `앨범이 나온 다음 달에 실제 차트 순위와 앨범 평가가 온다. 곡 점수가 55를 넘은 만큼 평판과 올해 실적이 오른다. 10위 안에 들면 월급의 ${PDX.pay[1][1]}배, 3위 안이면 ${PDX.pay[0][1]}배를 성과급으로 받고, 저작권료는 프리랜서의 절반이다`],
];
