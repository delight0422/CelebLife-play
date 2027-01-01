// v505: 교사 채용 — 모든 학교가 2월에 사람을 정하고 3월에 부임한다 (기획-v505.md)
//   사용자 (2027-01-01): "2월에 임용 결정, 3월부터 출근 / 이렇게 하고 세계랑 내 학교 둘 다 똑같이 돌아가도록 해"
// 2월 (school.js schMonth — 만족도 schStY 뒤): tcPickGo가 교사들이 보는 학교의 매력 차례 (schAttrS)로 돌며 다음 3월에 빌 자리마다 사람을 정해 sc.hq에 적는다
//   sc.hq = [부임할 해, [[과목, 번호, 옮기는 까닭 (tcMvK 1 · 2), 갈래 0 정교사 · 1 기간제 · 2 기간제에서 정교사로] …]]
//   플레이어가 정하는 학교 차례 (교장 tc_pr_hire · 이사장 so_feb · 학과장의 의견 tc_op)와 플레이어의 지원 결과 (tc_hire)에서는 멈추고 창을 띄운다. 답하면 그 자리에서 이어서 돈다
//   옮기는 사람이 나온 학교를 이미 지났으면 맨 뒤에 한 번 더 (그때는 옮길 사람 · 권유 · 창 없이)
// 3월 (school.js schTeachY): 못 마친 것을 창 없이 끝내고 (tcPickGo(s, 1)) → 교장 · 교감 → 정해진 사람이 부임 (tcHqIn — 정원 · 교무실 · 학교 돈을 다시 보지 않는다) → 기간제 만료 (tcGtY) → 새 기간제 (tcHqGt) → 3월에 새로 빈 자리 (tcFillY)
// 상태 s.w.hr (2월에 생기고 3월 부임이 끝나면 없어진다)
//   y 부임할 해 · O 도는 차례 [학교 번호 …] · i 지금 차례 · n0 첫 바퀴의 길이 · X { 정해진 사람: 갈 학교 } · mv 옮긴 사람 (까닭마다) · lv { 학교: 떠나는 사람 수 } · iv 권유를 쓴 학교
//   J 플레이어가 지원한 자리 ['학교.과목' …] · R { 자리: 결과 } · GK { 학교: 기간제로 심사한 과목 } · W 플레이어가 붙어서 답을 기다리는 자리 [[학교, 과목, 1 기간제] …] · me 0 겨루는 중 · 1 결과 창 · 2 끝
//   wt 답을 기다리는 창 · ws 그 창의 학교 (내 학교가 여럿이면 결재 창도 여럿이다) · ask 플레이어가 정하는 창을 띄운 학교 · op 의견을 기다리는 자리 [학교, 과목, [번호 …]] · oq 의견을 물었다 (한 해 한 번) · sf { 학교: 결재 창에 넣을 예산안 } · end 3월 · fin 다 돌았다
function tcHr(s) { return s.w.hr || null; }
function tcTaken(s, id) { const H = s.w.hr; return !!H && !!H.X[id]; }
function tcHeld(s, sid, k) { const H = s.w.hr; return H ? H.W.filter(e => e[0] === sid && e[1] === k && !e[2]).length : 0; } // 플레이어의 답을 기다리는 정교사 자리
// 플레이어가 결과를 기다리거나 다른 학교로 가기로 했다 (tcadm.js tcGoing)
function tcHrMe(s) { const H = s.w.hr; if (!H) return false; const to = H.X[s.me]; return H.me < 2 && H.J.length > 0 || H.W.length > 0 || !!to && !(tcOn(s) && s.tracks.teacher.r.sct === to); }

// ── 다음 3월의 자리 ──
// 그 학교의 다음 3월 (y): { n { 과목: 빌 자리 }, left 교무실에 남는 자리, gt 그때도 있는 기간제 } — 정년 · 떠나기로 한 사람을 빼고, 2월에 정한 사람 · 플레이어의 답이나 의견을 기다리는 자리를 넣는다
function tcNxt(s, sc, y) {
  const H = s.w.hr && s.w.hr.y === y ? s.w.hr : null, ck = Object.assign({}, sc.ck); for (const e in ck) if (+e < y - 2) delete ck[e]; ck[y] = 0;
  const c = Object.assign({}, sc, { ck }), stay = i => { const r = i && tcLive(s, sc, i); return !!r && y - r.by < SCH.ta[1] && !(H && H.X[i]); }, Q = sc.hq && sc.hq[0] === y ? sc.hq[1] : [], W = H ? H.W.filter(e => e[0] === sc.id) : [], op = H && H.op && H.op[0] === sc.id ? H.op[1] : null, gt = sc.gt && stay(sc.gt[0]) ? sc.gt : null, n = {};
  let all = (gt ? 1 : 0) + Q.length + W.length + (op ? 1 : 0); for (const k in sc.T) all += sc.T[k].filter(stay).length;
  for (const k of schTKs(sc)) n[k] = schHireN(c, k) - (sc.T[k] || []).filter(stay).length - Q.filter(e => e[0] === k && e[3] !== 1).length - W.filter(e => e[1] === k && !e[2]).length - (op === k ? 1 : 0);
  return { n, left: schOfCap(sc) - all, gt };
}
// 다음 3월에 빌 정교사 자리 { 과목: 수 } (정년 · 정원이 바뀐 자리. 그 과목 기간제가 먼저 정교사가 된다) — 2월의 고리 · 지원 카드 · 스카우트가 모두 이것 하나로
function tcVac(s, sc, y) {
  const N = tcNxt(s, sc, y), o = {}; let left = N.left;
  for (const k in N.n) { let n = N.n[k]; if (n > 0 && N.gt && N.gt[1] === k) n--; n = Math.min(n, left); if (n > 0) { o[k] = n; left -= n; } } return o;
}
// 다음 3월에 기간제를 새로 뽑는지: 없거나 · 정교사가 되거나 · 계약이 끝날 때
function tcGtNew(s, sc, y) {
  if (!TCJ.gt || sc.br || sc.op > y /* 아직 문을 열지 않았다 */ || sc.hq && sc.hq[0] === y && sc.hq[1].some(e => e[3] === 1) || s.w.hr && s.w.hr.y === y && s.w.hr.W.some(e => e[0] === sc.id && e[2])) return false;
  const N = tcNxt(s, sc, y), g = N.gt, up = !!g && N.n[g[1]] > 0, out = !!g && !up && y - g[2] + tcGtYrs(tcLive(s, sc, g[0]), sc.id) >= TCJ.gt; if (g && !up && !out) return false;
  return N.left + (out ? 1 : 0) - Object.values(tcVac(s, sc, y)).reduce((a, n) => a + n, 0) > 0;
}

// ── 정한 것 적기 ──
function tcPickRe(H, id) { if (!H.O.slice(H.i + 1).includes(id)) H.O.push(id); } // 자리가 새로 난 학교를 (이미 지났으면) 맨 뒤에 한 번 더
function tcHqPut(s, sc, k, id, g, t) {
  const H = s.w.hr, me = id === s.me, r = me ? (tcOn(s) ? tcMeR(s) : null) : s.w.P[id], f = r && r.sct && r.sct !== sc.id ? r.sct : null;
  if (!sc.hq || sc.hq[0] !== H.y) sc.hq = [H.y, []]; sc.hq[1].push([k, id, g || 0, t || 0]); H.X[id] = sc.id;
  if (f) { if (!me) { H.lv[f] = (H.lv[f] || 0) + 1; if (g) H.mv[g - 1]++; } tcPickRe(H, f); }
}
function tcHqDel(s, id) { const H = s.w.hr; if (!H || !H.X[id]) return; delete H.X[id]; for (const sc of Object.values(s.w.S)) if (sc.hq) sc.hq[1] = sc.hq[1].filter(e => e[1] !== id); }
// 정해진 사람이 갈 수 없게 됐다 (큰 사고 · 이사장이 됨): 2월이면 그 자리를 다음 지원자가
function tcHqOff(s, id) { const H = s.w.hr, to = H && H.X[id]; if (!to) return; tcHqDel(s, id); if (calM(s) !== 1) return; tcPickRe(H, to); if (H.i < H.O.length) H.fin = 0; if (!H.wt) tcPickGo(s); }
// 플레이어가 선생님으로 가기로 하고 3월을 기다린다 (game.js jobBlock — 새 직업을 시작하지 못한다)
function tcSoon(s) { const H = s.w && s.w.hr; return !!H && !!H.X[s.me] && !tcOn(s); }

// ── 2월의 고리 ──
function tcPickNew(s, y, end) {
  for (const sc of Object.values(s.w.S)) delete sc.hq;
  const O = schAttrS(s).map(x => x.id), H = s.w.hr = { y, O, i: 0, n0: O.length, X: {}, mv: [0, 0], lv: {}, iv: [], J: [...tcMeJb(s, y)], R: {}, GK: {}, W: [], me: 0, wt: '', ws: '', ask: [], op: null, sf: {} };
  if (!end && soOn(s)) soFebQ(s, y, H); // schow.js
  //   받아들인 제의: 겨루지 않고 간다. 다른 지원이 없으면 결과 창도 없다 (이미 답했다)
  const t = s.edu && s.edu.tc, of = t && t.of; if (t && t.jb && t.jb.y <= y) delete t.jb; if (of && of.y <= y) delete t.of;
  if (of && of.y === y && tcOn(s) && !s.army) {
    const [sid, k] = of.q.split('.'), sc = s.w.S[sid]; H.J = H.J.filter(q => q !== of.q);
    if (!sc || !(tcVac(s, sc, y)[k] > 0)) { H.J.push(of.q); H.R[of.q] = [sid, k, -1, 0, 0, 0]; H.of = of.q; } else if (H.J.length) { H.J.push(of.q); H.R[of.q] = [sid, k, 0, 1, 1, 1, 'of']; H.of = of.q; H.W.push([sid, k, 0]); } else { tcHqPut(s, sc, k, s.me, 0, 0); H.me = 2; }
  }
  return H;
}
function tcPickGo(s, end) {
  if (!wOn(s) || !schOn(s) || !s.w.tcv) return; const w = s.w, y = calY(s); if (w.hr && w.hr.y !== y) delete w.hr;
  if (!w.hr) { if (!end && (calM(s) !== 1 || w.sty !== y || hasQ(s, 'tc_sc_ask'))) return; tcPickNew(s, y, end); }
  const H = w.hr; if (H.fin) return;
  if (end) { H.end = 1; H.wt = ''; H.op = null; if (H.me === 1 && !hasQ(s, 'tc_hire')) tcPickMe(s, null); /* 결과 창이 아직 줄에 있으면 3월에 답한다 (teacher.js tcJoin) */ } else if (H.wt) return;
  const Z = { C: tcCand(s, y, true), M: tcMvL(s, y) };
  for (;;) {
    for (; H.i < H.O.length; H.i++) { const sc = w.S[H.O[H.i]]; if (sc && !(sc.cls && sc.cls[0] <= y) && tcPickSc(s, H, sc, H.i >= H.n0, Z)) return; }
    tcPickGt(s, H, Z); if (H.me) break;
    if (!H.J.length) { H.me = 2; break; }
    H.me = 1; for (const q of H.J) if (!H.R[q]) { const [a, b] = q.split('.'); H.R[q] = H.GK[a] ? [a, b, -2, 0, 0, 0, H.GK[a]] : [a, b, -1, 0, 0, 0]; } // -2: 한 학교의 기간제 자리는 하나라 가장 점수가 높은 과목 하나로 겨뤘다
    H.wt = 'tc_hire'; queueEv(s, 'tc_hire', 0, { y, R: H.J.map(q => H.R[q]) }, true); return;
  }
  H.fin = 1;
}
// 한 학교. 창을 띄우고 멈추면 1 (lt 두 번째 바퀴)
function tcPickSc(s, H, sc, lt, Z) {
  const y = H.y, g = sc.gt, hit = e => !tcTaken(s, e[0].id); if (g) { const N = tcNxt(s, sc, y); if (N.gt && N.n[g[1]] > 0) tcHqPut(s, sc, g[1], g[0], 0, 2); }
  if (!lt && !H.end && !H.ask.includes(sc.id) && tcPickAsk(s, H, sc, Z)) return 1;
  const V = tcVac(s, sc, y);
  for (const k in V) for (let c = V[k]; c > 0; c--) {
    const q = sc.id + '.' + k, F = (Z.C[k] || []).filter(e => !e[0].sct && hit(e)), sd = f => npcSeeded(`${s.w.id}:thp:${y}:${q}:${sc.hq && sc.hq[0] === y ? sc.hq[1].length : 0}`, f);
    if (!lt && !H.end && !H.oq && F.length > 1 && tcOpOk(s, sc, k, y)) { const ids = sd(() => tcSeatL(s, sc, k, F).map(e => [e[0].id, e[1] + U.normal(0, TCL.pk[2])]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0])); H.oq = 1; H.op = [sc.id, k, ids]; H.wt = 'tc_op'; queueEv(s, 'tc_op', 0, { k }, true); return 1; }
    const M = lt ? [] : (Z.M[k] || []).filter(e => hit(e) && tcMvCap(s, e[0], e[3]) && tcMvOk(s, e[0], sc, e[3])), my = !H.me && H.J.includes(q) && q !== H.of && !H.W.some(e => e[0] === sc.id && e[1] === k && !e[2]);
    const x = sd(() => tcHireP(s, sc, k, tcSeatL(s, sc, k, F.concat(M)), my ? tcMeHSc(s, k, sc) : null, y, lt));
    if (my) { H.R[q] = [sc.id, k, 0, x.me ? 1 : 0, x.rk, x.n]; if (x.me) { H.W.push([sc.id, k, 0]); continue; } }
    if (!x.e) break; tcHqPut(s, sc, k, x.e[0].id, x.e[3]); // 지원자가 없으면 3월에 새 사람이 (tcFillY)
  }
  return 0;
}
function tcMvCap(s, r, g) { const H = s.w.hr; return !!r.sct && (!H || (!g || H.mv[g - 1] < SCH_MV.n[g - 1]) && (H.lv[r.sct] || 0) < SCH_MV.n[2]); } // 한 해 · 한 학교에서 옮기는 사람 수
// 정교사 다음: 기간제 한 자리
function tcPickGt(s, H, Z) {
  if (!TCJ.gt) return; const y = H.y, reg = tcOn(s) && !s.tracks.teacher.gt;
  for (const id of H.O.slice(0, H.n0)) {
    const sc = s.w.S[id]; if (!sc || sc.cls && sc.cls[0] <= y || !tcGtNew(s, sc, y)) continue;
    const K = H.me || reg ? undefined : schTKs(sc).filter(k => { const q = id + '.' + k; return H.J.includes(q) && q !== H.of && !(H.R[q] || [])[3] && tcGtYrs(tcMeR(s), id) < TCJ.gt; }).sort((a, b) => tcMeHSc(s, b) - tcMeHSc(s, a))[0];
    const x = npcSeeded(`${s.w.id}:thg:${y}:${id}`, () => tcDraw(tcGtL(sc, Z.C, r => !tcTaken(s, r.id)), K ? tcMeHSc(s, K) : null));
    if (K) { const q = id + '.' + K; H.GK[id] = K; if (x.me || !H.R[q]) H.R[q] = [id, K, 1, x.me ? 1 : 0, x.rk, x.n]; if (x.me) { H.W.push([id, K, 1]); continue; } }
    if (x.e) tcHqPut(s, sc, x.e[2], x.e[0].id, 0, 1);
  }
}

// ── 플레이어가 정하는 학교 ──
// 자리마다 지원자 명단 [{ k 과목, L [[번호, 갈래, 옮기는 까닭] …], v 처음 고른 사람 }] (see: 보는 눈으로 매긴 값 — 높은 차례)
function tcPickX(s, H, sc, see, Z) {
  const X = [], y = H.y, V = tcVac(s, sc, y), u = new Set(); npcSeeded(`${s.w.id}:thl:${sc.id}:${y}`, () => { for (const k in V) {
    const L = tcHireL(s, sc, k, V[k], y, Z.C, Z.M); if (!L.length) continue; const v = {}; for (const e of L) v[e[0]] = see(s.w.P[e[0]], k); const S = L.slice().sort((a, b) => v[b[0]] - v[a[0]]);
    for (let i = 0; i < Math.min(V[k], L.length); i++) { const b = S.find(e => !u.has(e[0])); if (b) u.add(b[0]); X.push({ k, L: S, v: b ? b[0] : null }); } // 두 과목에 지원한 사람은 두 명단에 다 나온다 (켄고 검수)
  } }); return X;
}
// 창을 띄웠으면 1
function tcPickAsk(s, H, sc, Z) {
  const y = H.y;
  if (schOwMe(s, sc)) {
    const b = H.sf[sc.id]; if (!b) return 0; delete H.sf[sc.id]; H.ask.push(sc.id); if (soAway(s)) return 0; /* 앞 창에 답한 뒤 입대 · 자숙 */ const td = schTdP(s, sc), X = tcPickX(s, H, sc, (r, k) => tcHSc(s, r, k) + schTdPt(s, td, r, 0, 0, k), Z); for (const x of X) x.r = x.v;
    H.iv.push(sc.id); H.wt = 'so_feb'; H.ws = sc.id; queueEv(s, 'so_feb', 0, { sc: sc.id, y, was: b[0], ask: b[1], X }, true); return 1;
  }
  if (!schPrMine(s, sc) || !tcPrMe(s) || s.army || sc.dlg && sc.dlg[1] && tcLive(s, sc, sc.vp)) return 0;
  H.ask.push(sc.id); const X = tcPickX(s, H, sc, (r, k) => { const e = tcEyeR(s, r, k); return e[0] + e[1]; }, Z); if (!X.length) return 0;
  H.iv.push(sc.id); /* 권유는 한 해 한 번 (명단에 이미 넣었다) */ H.wt = 'tc_pr_hire'; queueEv(s, 'tc_pr_hire', 0, { y, X }, true); return 1;
}
// 창에서 정한 뒤: 남은 자리 · 남은 학교를 이어서 (id 답한 창 · sid 결재 창이면 그 학교)
function tcPickOn(s, id, sid) { const H = s.w.hr; if (!H || H.wt !== id || sid && H.ws !== sid) return; H.wt = ''; if (calM(s) === 1) tcPickGo(s); }

// 기다리던 창이 답 없이 사라졌다 (학교를 그만둠 · 입대 · 이사장 자리를 넘김 · 학교를 없앰 · 자녀로 이어 함): 그 자리는 세계의 학교처럼 정하고 이어서 돈다. 스카우트 창이 사라졌으면 이제 시작한다 (game.js pullNow — 줄 선 창을 다 본 뒤)
function tcPickCk(s) {
  if (calM(s) !== 1 || !wOn(s) || !schOn(s) || !s.w.tcv) return false; const H = s.w.hr;
  if (!H || H.y !== calY(s)) { if (s.w.sty !== calY(s) || hasQ(s, 'tc_sc_ask')) return false; } else { if (H.fin || H.wt && hasQd(s, H.wt, d => H.wt !== 'so_feb' || d.sc === H.ws)) return false; H.wt = ''; H.op = null; if (H.me === 1) tcPickMe(s, null); }
  try { tcPickGo(s); } catch (e) { console.warn('[학교] 교사 채용을 3월로 미룬다', e); return false; } return true;
}

// ── 플레이어의 지원 ──
// 결과 창의 답 (e 고른 자리 [학교, 과목, 1 기간제] · null 아무 데도 가지 않는다): 고른 자리는 3월에 부임하고, 나머지는 다음 지원자가
function tcPickMe(s, e) {
  const H = s.w.hr; if (!H) return; const W = H.W; H.W = []; H.me = 2; H.wt = ''; if (e) { tcHqDel(s, s.me); tcHqPut(s, s.w.S[e[0]], e[1], s.me, 0, e[2] ? 1 : 0); }
  for (const w of W) if (!(e && w[0] === e[0] && w[1] === e[1] && w[2] === e[2])) tcPickRe(H, w[0]);
}
// 지원과 2월에 정해진 자리를 모두 물린다: 이사장이 됨 (schow.js soTcOff) · 자녀로 이어 함 (teacher.js tcCarry — car: 이어서 도는 것은 자녀의 세계에서 tcPickCk가). 그 자리는 다음 지원자가
function tcHrOffMe(s, car) {
  const H = s.w.hr; if (!H) return; const to = H.X[s.me], wt = H.wt; tcHqDel(s, s.me); H.J = []; if (calM(s) !== 1) { tcWaitFill(s); return; }
  if (H.me < 2) { tcPickMe(s, null); if (wt !== 'tc_hire') H.wt = wt; } if (to) tcPickRe(H, to); if (H.i < H.O.length) H.fin = 0; if (!H.wt && !car) tcPickGo(s);
}
// 자리를 떠날 수 있는지 · 하던 일 정리. 갈 수 없으면 { w 까닭 }, 되면 { out 그만둔 일, kg 교과 (떠나기 앞에 정한다 — 가르치던 교과가 먼저라서) }
function tcMeOff(s, k) {
  const kg = tcMeKG(s, k), L = s.edu.tc && s.edu.tc.l, q = tcQuitTry(s), w = s.army ? '군 복무 중이라' : !(L && L[kg]) ? '교원자격증이 없어' : tcCoWhy(s) ? '회사의 모든 분야를 CEO에게 맡기지 않아' : q.bad ? `${josa(jobName(q.bad), '을를')} 그만둘 수 없어` : ''; if (w) return { w };
  const out = []; for (const id of tcQuitIds(s)) { if (!trackOn(s, id)) continue; const x = tcQuit1(s, id); if (!x) return { w: `${josa(jobName(id), '을를')} 그만둘 수 없어` }; out.push(jobName(id)); const o = x.logs.filter(Boolean).join(' '); if (o) addLog(s, o, 'career'); }
  return { out, kg };
}
// 새 자리에 앉는다 (i 정교사 자리의 칸)
function tcMeSit(s, sc, k, g, i, y, kg) {
  const old = s.tracks.teacher || {}, r = old.r && old.r.id === s.me ? old.r : { id: s.me }, t = tcTrk(s, r); r.sct = sc.id; r.sck = k; r.scy = y; if (k === 'study') r.sg = kg; // v415: 국어 · 수학 · 사회 · 과학 가운데 합격한 교과
  if (g) { t.gt = 1; sc.gt = [s.me, k, y, (s.edu.tc.p[kg] || [0, 40])[1]]; } else sc.T[k][i] = s.me; SCH_LM.delete(s.w); tcClean(s, g);
  milestone(s, `${age(s)}세에 ${sc.n} ${tcTN(r)} ${g ? '기간제 ' : ''}선생님이 되었다.`); return r;
}
function tcSitTx(s, sc, r, g, out) { return `${sc.n}에 ${tcTM(r)} ${g ? '기간제 ' : ''}선생님으로 부임했다.${out.length ? ` ${josa(out.join(' · '), '은는')} 그만뒀다.` : ''}`; }

// ── 3월의 부임 ──
// 2월에 정해진 사람이 온다. 옮기는 사람이 모두 떠난 뒤에 앉는다. 그사이 세상을 떠났거나 입대했거나 다른 일을 시작한 사람만 빠지고, 그 자리는 새로 빈 자리처럼 채운다. 옮기려던 사람이 남게 돼도 그 자리에 정해진 사람은 온다 (붙은 사람은 꼭 부임 — 한 사람이 많아진다) → 새 기간제 (tcHqGt)
function tcHqIn(s, y) {
  const H = s.w.hr, G = [], O = []; if (!H) return G;
  for (const sc of schAttrS(s)) {
    const Q = sc.hq; if (!Q) continue; delete sc.hq; if (Q[0] !== y) continue;
    for (const [k, id, g, t] of Q[1]) {
      const me = id === s.me, r = me ? null : s.w.P[id], f = r && r.sct && s.w.S[r.sct]; if (!schTKs(sc).includes(k)) continue;
      if (t === 2) { if (sc.gt && sc.gt[0] === id && tcLive(s, sc, id) && (!me || tcOn(s))) O.push([sc, k, id, 2]); continue; }
      if (me) { const x = tcMeOff(s, k); if (x.w) { addLog(s, `🏫 ${x.w} ${sc.n}에 부임하지 못했다.`, 'career'); continue; } if (tcOn(s)) tcMeEnd(s, '학교 옮김', 1); (t ? G : O).push([sc, k, id, t, x]); continue; }
      if (!r || r.st === 2 || !tcPp(s, id) || milOn(s, id, r) /* v461 */ || y - r.by > SCH.th || y - r.pf < GO.pf /* 해임 · 큰 사고 */ || (f ? f === sc || !(f.T[r.sck] || []).includes(id) : !tcFree(s, r))) continue;
      if (f) tcMvOut(s, r, y); (t ? G : O).push([sc, k, id, t]);
    }
  }
  for (const [sc, k, id, t, x] of O) {
    const A = sc.T[k] = sc.T[k] || []; let i = A.findIndex(x => !x); if (i < 0) i = A.length; const me = id === s.me;
    if (t === 2) { const r = me ? tcMeR(s) : s.w.P[id]; if (!me) schTGrow(s, r); tcGtUp(s, sc, r, i, y); }
    else if (me) { addLog(s, `🏫 ${tcSitTx(s, sc, tcMeSit(s, sc, k, 0, i, y, x.kg), 0, x.out)}`, 'career'); applyLocks(s); }
    else A[i] = schTHire(s, sc, k, y, { [k]: [s.w.P[id]] }, false, s.w.P[id]).id;
  }
  H.X = {}; return G;
}
function tcHqGt(s, G, y) {
  for (const [sc, k, id, , x] of G) { if (sc.gt) continue; if (id === s.me) { addLog(s, `🏫 ${tcSitTx(s, sc, tcMeSit(s, sc, k, 1, -1, y, x.kg), 1, x.out)}`, 'career'); applyLocks(s); } else if (s.w.P[id] && !s.w.P[id].sct) tcGtPut(s, sc, s.w.P[id], k, y); }
  const H = s.w.hr; if (H && !H.W.length) delete s.w.hr; // 3월에 뜬 결과 창이 있으면 답할 때까지 (teacher.js tcJoin · tcWaitFill)
}
// 없어진 학교 (schnw.js snPurge)
function tcHrPurge(s, id) {
  const H = s.w.hr; if (!H) return; const at = q => q.split('.')[0] === id; H.O = H.O.map(x => x === id ? '' : x); H.W = H.W.filter(e => e[0] !== id); H.J = H.J.filter(q => !at(q)); if (H.op && H.op[0] === id) H.op = null; delete H.sf[id]; for (const p in H.X) if (H.X[p] === id) delete H.X[p];
}
