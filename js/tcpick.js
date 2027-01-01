// v505: 교사 채용 — 모든 학교가 2월에 사람을 정하고 3월에 부임한다 (기획-v505.md)
//   사용자 (2027-01-01): "2월에 임용 결정, 3월부터 출근 / 이렇게 하고 세계랑 내 학교 둘 다 똑같이 돌아가도록 해"
// 2월 (school.js schMonth — 만족도 schStY 뒤): tcPickGo가 교사들이 보는 학교의 매력 차례 (schAttrS)로 돌며 다음 3월에 빌 자리마다 사람을 정해 sc.hq에 적는다
//   v508: 공립이 먼저 — 교육청이 점수순으로 뽑아 배정한다 (tcexam.js tcPubGo). 그 뒤 사립이 매력 차례로
//   v507: 자리는 9월에 공고한 수 (sc.hn), 후보는 그 학교에 지원해 1차에 붙은 사람 (s.w.tap · s.w.tcx)뿐이다 (tcopen.js · tcexam.js). 이사장이 권유한 사람은 지원하지 않았어도
//   sc.hq = [부임할 해, [[과목, 번호, 옮기는 까닭 (tcMvK 1 · 2), 갈래 0 정교사 · 1 기간제] …]]
//   플레이어가 정하는 학교 차례 (교장 tc_pr_hire · 이사장 so_feb · 학과장의 의견 tc_op)와 플레이어의 지원 결과 (tc_hire)에서는 멈추고 창을 띄운다. 답하면 그 자리에서 이어서 돈다
//   플레이어가 고르지 않은 자리처럼 정한 뒤에 다시 빈 자리는 맨 뒤에 한 번 더 (그때는 옮길 사람 · 권유 · 창 없이)
// 3월 (school.js schMonth): 못 마친 것을 창 없이 끝내고 (tcPickGo(s, 1)) → 임용 준비 정리 (tcLicY) → schTeachY: 교장 · 교감 → 정해진 사람이 부임 (tcHqIn — 정원 · 교무실 · 학교 돈을 다시 보지 않는다) → 기간제 만료 (tcGtY) → 새 기간제 (tcHqGt) → 3월에 새로 빈 자리 (tcFillY)
// 상태 s.w.hr (2월에 생기고 3월 부임이 끝나면 없어진다)
//   y 부임할 해 · O 도는 차례 [학교 번호 …] · i 지금 차례 · n0 첫 바퀴의 길이 · X { 정해진 사람: 갈 학교 } · mv 옮긴 사람 (까닭마다) · lv { 학교: 떠나는 사람 수 } · iv 권유를 쓴 학교
//   J 플레이어가 심사를 받는 자리 ['학교나 pub.과목' …] · ev 사립은 필기 대신 평가로 (11월에 정교사였다) · A 지원한 것 모두 · pb 공립의 차례 (tcexam.js) · R { 자리: 결과 } · W 플레이어가 붙어서 답을 기다리는 자리 [[학교, 과목, 1 기간제 · 2 공고 뒤에 빈 자리의 기간제 (3월)] …] · no 붙은 자리를 모두 사양했다 · tp 3월에 받은 기간제 제안 · me 0 겨루는 중 · 1 결과 창 · 2 끝
//   wt 답을 기다리는 창 · ws 그 창의 학교 (내 학교가 여럿이면 결재 창도 여럿이다) · ask 플레이어가 정하는 창을 띄운 학교 · op 의견을 기다리는 자리 [학교, 과목, [번호 …]] · oq 의견을 물었다 (한 해 한 번) · sf { 학교: 결재 창에 넣을 예산안 } · end 3월 · fin 다 돌았다
function tcHr(s) { return s.w.hr || null; }
function tcTaken(s, id) { const H = s.w.hr; return !!H && !!H.X[id]; }
function tcHeld(s, sid, k) { const H = s.w.hr; return H ? H.W.filter(e => e[0] === sid && e[1] === k && e[2] !== 1).length : 0; } // 플레이어의 답을 기다리는 과목 자리
// 플레이어가 결과를 기다리거나 다른 학교로 가기로 했다 (tcadm.js tcGoing)
function tcHrMe(s) { const H = s.w.hr; if (!H) return false; const to = H.X[s.me]; return H.me < 2 && H.J.length > 0 || H.W.length > 0 || !!to && !(tcOn(s) && s.tracks.teacher.r.sct === to); }

// ── 다음 3월의 자리 ──
// 그 학교의 다음 3월 (y): { n { 과목: 빌 자리 }, left 교무실에 남는 자리, gt 그때도 있는 기간제 } — 정년 · 떠나기로 한 사람을 빼고, 2월에 정한 사람 · 플레이어의 답이나 의견을 기다리는 자리를 넣는다
function tcNxt(s, sc, y) {
  const H = s.w.hr && s.w.hr.y === y ? s.w.hr : null, ck = Object.assign({}, sc.ck); for (const e in ck) if (+e < y - 2) delete ck[e]; ck[y] = 0;
  const c = Object.assign({}, sc, { ck }), stay = i => { const r = i && tcLive(s, sc, i); return !!r && !r.tp /* v507: 2월에 계약이 끝난다 */ && y - r.by < SCH.ta[1] && !(H && H.X[i]); }, Q = sc.hq && sc.hq[0] === y ? sc.hq[1] : [], W = H ? H.W.filter(e => e[0] === sc.id) : [], op = H && H.op && H.op[0] === sc.id ? H.op[1] : null, gt = sc.gt && stay(sc.gt[0]) ? sc.gt : null, n = {};
  let all = (gt ? 1 : 0) + Q.length + W.length + (op ? 1 : 0); for (const k in sc.T) all += sc.T[k].filter(stay).length;
  for (const k of schTKs(sc)) n[k] = schHireN(c, k) - (sc.T[k] || []).filter(stay).length - Q.filter(e => e[0] === k && e[3] !== 1).length - W.filter(e => e[1] === k && !e[2]).length - (op === k ? 1 : 0);
  return { n, left: schOfCap(sc) - all, gt };
}
// 아직 정하지 않은 정교사 자리 { 과목: 수 }: 9월에 공고한 수 (+ 전보로 비는 자리 — v510)에서 2월에 정한 사람 · 플레이어의 답이나 의견을 기다리는 자리를 뺀다 (공고 앞이면 지금 셈한 자리) — 2월의 고리 · 지원 카드 · 스카우트가 모두 이것 하나로
//   공고한 수는 줄지 않는다 (그 뒤에 교장이 바뀌거나 학교 돈이 바닥나도 — v507)
function tcVac(s, sc, y) {
  const h = sc.hn; if (!h || h[0] !== y) return tcCntV(s, sc, y); const o = {}; if (!tcHnOk(sc, y)) return o;
  const H = s.w.hr && s.w.hr.y === y ? s.w.hr : null, Q = sc.hq && sc.hq[0] === y ? sc.hq[1] : [], E1 = H && H.ro && H.ro[sc.id] || {};
  for (const k of new Set(Object.keys(h[1]).concat(Object.keys(E1)))) { const n = (h[1][k] || 0) + (E1[k] || 0) - Q.filter(e => e[0] === k && e[3] !== 1).length - (H ? H.W.filter(e => e[0] === sc.id && e[1] === k && !e[2]).length + (H.op && H.op[0] === sc.id && H.op[1] === k ? 1 : 0) : 0); if (n > 0) o[k] = n; } return o;
}
// 기간제 (정원 밖 한 자리)를 새로 뽑는지: 공고했고 아직 정하지 않았다
function tcGtNew(s, sc, y) {
  if (!TCJ.gt || !tcHnOk(sc, y) || sc.hq && sc.hq[0] === y && sc.hq[1].some(e => e[3] === 1) || s.w.hr && s.w.hr.y === y && s.w.hr.W.some(e => e[0] === sc.id && e[2] === 1)) return false; return !!tcHnG(s, sc, y);
}

// ── 정한 것 적기 ──
function tcPickRe(H, id) { if (!H.O.slice(H.i + 1).includes(id)) H.O.push(id); } // 자리가 새로 난 학교를 (이미 지났으면) 맨 뒤에 한 번 더
function tcHqPut(s, sc, k, id, g, t) {
  const H = s.w.hr, me = id === s.me, p = !me && H.X[id], ct = !!p && !tcRotOn(s, id); /* v511: 떠나는 사람으로 이미 셌다 (공립에 붙었던 정교사) */ if (p) { tcHqDel(s, id); if (p !== sc.id) tcPickRe(H, p); } /* v508: 공립에 붙었지만 사립으로 간다 — 그 자리는 다음 차례가 */ const r = me ? (tcOn(s) ? tcMeR(s) : null) : s.w.P[id], f = r && r.sct && r.sct !== sc.id && !(me ? s.tracks.teacher.gt : tcEndC(s, r)) /* v507: 기간제는 계약이 끝나서 온다 */ ? r.sct : null;
  if (!sc.hq || sc.hq[0] !== H.y) sc.hq = [H.y, []]; sc.hq[1].push([k, id, g || 0, t || 0]); H.X[id] = sc.id;
  if (f) { if (!me && !ct) { H.lv[f] = (H.lv[f] || 0) + 1; if (g) H.mv[g - 1]++; } tcPickRe(H, f); }
}
function tcHqDel(s, id) { const H = s.w.hr; if (!H || !H.X[id]) return; delete H.X[id]; for (const sc of Object.values(s.w.S)) if (sc.hq) sc.hq[1] = sc.hq[1].filter(e => e[1] !== id); }
// 정해진 사람이 갈 수 없게 됐다 (큰 사고 · 이사장이 됨): 2월이면 그 자리를 다음 지원자가
function tcHqOff(s, id) { const H = s.w.hr, to = H && H.X[id]; if (!to) return; tcHqDel(s, id); if (calM(s) !== 1) return; tcPickRe(H, to); if (H.i < H.O.length) H.fin = 0; if (!H.wt) tcPickGo(s); }
// 플레이어가 선생님으로 가기로 하고 3월을 기다린다 (game.js jobBlock — 새 직업을 시작하지 못한다)
function tcSoon(s) { const H = s.w && s.w.hr; return !!H && !!H.X[s.me] && !tcOn(s); }

// 정해진 학교에 갈 수 있는지 (세계 사람)
function tcHqCan(s, id, y) { const r = s.w.P[id], f = r && r.sct && s.w.S[r.sct]; return !!r && r.st !== 2 && tcPp(s, id) && !milOn(s, id, r) && !(y - r.pf < GO.pf) /* 해임 · 큰 사고 */ && (f ? tcEndC(s, r) || (f.T[r.sck] || []).includes(id) : tcFree(s, r)); }
// 3월의 맨 앞: 2월에 정해졌지만 못 오게 된 사람 (입대 · 세상을 떠남 · 그사이 다른 일을 시작함)의 자리를 다음 차례에게 넘긴다 (남은 지원자가 없으면 기간제 — teacher.js tcFillY)
function tcHqNo(s, H) {
  let n = 0; for (const id of Object.keys(H.X)) {
    const to = H.X[id], sc = s.w.S[to], me = id === s.me, e = me && sc && sc.hq ? sc.hq[1].find(e => e[1] === id) : null, w = e ? tcMeNo(s, e[0]) : ''; if (me ? !w : tcHqCan(s, id, H.y)) continue;
    if (w) addLog(s, `🏫 ${w} ${sc.n}에 부임하지 못했다.`, 'career'); tcHqDel(s, id); if (sc) tcPickRe(H, to); n++;
  } if (n) H.fin = 0;
}

// ── 2월의 고리 ──
// 낸 지원이 심사 앞에 취소된 까닭 [까닭, 지원 …] (1차에 떨어진 것은 12월에 이미 알렸다)
function tcJbNo(s, y, J) { const b = s.edu && s.edu.tc && s.edu.tc.jb; if (!b || b.y !== y || !b.L.length || soOn(s)) return null; return s.army ? ['군 복무 중이라', b.L] : J[3].length ? ['교원자격증이 나오지 않아', J[3]] : J[1].length && !J[0].length && !J[2] && !(tcXOn(s, y) && tcXOn(s, y).V[s.me] != null) ? ['임용고시를 보지 않아', J[1]] : null; }
function tcPickNew(s, y, end) {
  const on = !!s.w.tap && s.w.tap.y === y; for (const sc of Object.values(s.w.S)) { delete sc.hq; if (tcHnOk(sc, y) && !(sc.hn && sc.hn[0] === y)) tcOpenSc(s, sc, y, on); } if (!on) tcApplyY(s, y); tcExamY(s, y - 1); /* 지난 12월에 못 본 해 */ // v507: 늦은 공고 (tcopen.js — 지원이 이미 끝났으면 그 학교는 지원하지 않은 사람도 본다)
  const O = schAttrS(s).map(x => x.id), J = tcMeJb(s, y), H = s.w.hr = { y, O, i: 0, n0: O.length, X: {}, mv: [0, 0], lv: {}, iv: [], J: J[0], A: J[1], R: {}, W: [], ev: J[2], me: 0, wt: '', ws: '', ask: [], op: null, sf: {} };
  const no = tcJbNo(s, y, J); if (no) addLog(s, `🏫 ${no[0]} ${no[1].map(q => `${tcTgN(s, q.split('.')[0])} ${srSkN(q.split('.')[1])}`).join(' · ')} 지원이 취소됐다.`, 'career');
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
  const H = w.hr; if (end) tcHqNo(s, H); if (H.fin) return;
  if (end) { H.end = 1; H.wt = ''; H.op = null; if (H.me === 1 && !hasQ(s, 'tc_hire')) tcPickMe(s, null); /* 결과 창이 아직 줄에 있으면 3월에 답한다 (teacher.js tcJoin) */ } else if (H.wt) return;
  if (!H.rt) { if (!end && !H.end && tcRotAsk(s, H)) return; tcRotGo(s, H); } // v510: 공립의 전보가 먼저 (tcrot.js)
  const AP = w.tap && w.tap.y === y ? w.tap : null, Z = { C: tcCand(s, y), M: tcApM(s, AP), X: tcXOn(s, y), L: null, AP }; if (!H.pb) tcPubGo(s, H);
  for (;;) {
    for (; H.i < H.O.length; H.i++) { const sc = w.S[H.O[H.i]]; if (sc && !(sc.cls && sc.cls[0] <= y) && tcPickSc(s, H, sc, H.i >= H.n0, Z)) return; }
    tcPickGt(s, H, Z); if (H.me) break;
    if (!H.J.length) { H.me = 2; break; }
    H.me = 1; for (const q of H.J) if (!H.R[q]) { const [a, b] = q.split('.'); H.R[q] = [a, b, -1, 0, 0, 0]; }
    H.wt = 'tc_hire'; queueEv(s, 'tc_hire', 0, { y, R: H.J.map(q => H.R[q]) }, true); return;
  }
  H.fin = 1;
}
// 그 학교 그 과목의 지원자 [[기록, 점수, 과목] …] (v508: 1차에 붙은 사람. 공립에 붙은 사람도 이 사립이 더 끌리면. gt 기간제 자리는 과락만 넘으면) · 옮기려는 정교사 [[기록, 점수, 과목, 까닭] …] (v507: 지원한 사람만. 늦게 공고한 학교는 모두)
function tcPickF(s, sc, k, Z, gt) { const q = tcTg(sc) + '.' + k, lt = sc.hn && sc.hn[4]; return (Z.C[k] || []).filter(e => !(gt ? tcTaken(s, e[0].id) : tcGone(s, e[0].id, sc)) && tcApIn(s, Z.AP, e[0].id, sc, k) && (gt || lt || tcXPass(Z.X, e[0].id, q))); }
function tcPickM(s, sc, k, Z) { if (sc.pu) return []; const lt = sc.hn && sc.hn[4]; if (lt && !Z.L) Z.L = tcMvL(s, Z.y || calY(s)); return ((lt ? Z.L : Z.M)[k] || []).filter(e => e[0].sct !== sc.id && !tcGone(s, e[0].id, sc) && tcMvCt(s, e[0], e[3]) && (lt ? tcMvOk(s, e[0], sc, e[3]) : tcApIn(s, Z.AP, e[0].id, sc, k))); }
// 한 학교. 창을 띄우고 멈추면 1 (lt 두 번째 바퀴)
function tcPickSc(s, H, sc, lt, Z) {
  const y = H.y; if (sc.pu) { tcPubNext(s, H, sc); return 0; } // v508: 공립의 교장은 고르지 않는다
  if (!lt && !H.end && !H.ask.includes(sc.id) && tcPickAsk(s, H, sc, Z)) return 1;
  const V = tcVac(s, sc, y);
  for (const k in V) for (let c = V[k]; c > 0; c--) {
    const q = sc.id + '.' + k, F = tcPickF(s, sc, k, Z), sd = f => npcSeeded(`${s.w.id}:thp:${y}:${sc.id}.${k}:${sc.hq && sc.hq[0] === y ? sc.hq[1].length : 0}`, f);
    if (!lt && !H.end && !H.oq && F.length > 1 && tcOpOk(s, sc, k, y)) { const ids = sd(() => tcSeatL(s, sc, k, F).map(e => [e[0].id, e[1] + U.normal(0, TCL.pk[2])]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0])); H.oq = 1; H.op = [sc.id, k, ids]; H.wt = 'tc_op'; queueEv(s, 'tc_op', 0, { k }, true); return 1; }
    const M = lt ? [] : tcPickM(s, sc, k, Z), my = !H.me && H.J.includes(q) && q !== H.of && (H.ev || !!Z.X && tcXPass(Z.X, s.me, q)) && !H.W.some(e => !e[2] && e[0] === sc.id);
    const x = sd(() => tcHireP(s, sc, k, tcSeatL(s, sc, k, F.concat(M)), my ? tcMeHSc(s, k, sc) : null, y, lt));
    if (my) { if (x.me || !H.R[q]) H.R[q] = [sc.id, k, 0, x.me ? 1 : 0, x.rk, x.n]; if (x.me) { H.W.push([sc.id, k, 0]); continue; } }
    if (!x.e) break; tcHqPut(s, sc, k, x.e[0].id, x.e[0].sct ? x.e[3] : 0); // 지원자가 없으면 3월에 기간제가 (teacher.js tcFillY)
  }
  return 0;
}
function tcMvCap(s, r, g) { const H = s.w.hr; return !r.sct /* 학교가 문을 닫았다 (tcopen.js tcApM) */ || !H || (!g || H.mv[g - 1] < SCH_MV.n[g - 1]) && (H.lv[r.sct] || 0) < SCH_MV.n[2]; } // 한 해 · 한 학교에서 옮기는 사람 수
function tcMvCt(s, r, g) { return tcTaken(s, r.id) && !tcRotOn(s, r.id) /* 공립에 붙은 정교사는 이미 셌다 */ || tcMvCap(s, r, g); } // v511: 명단 · 교장과 이사장의 창이 같은 셈을
// 정교사 다음: 기간제 한 자리
function tcPickGt(s, H, Z) {
  if (!TCJ.gt) return; const y = H.y, reg = tcOn(s) && !s.tracks.teacher.gt;
  for (const id of H.O.slice(0, H.n0)) {
    const sc = s.w.S[id]; if (!sc || sc.cls && sc.cls[0] <= y || !tcGtNew(s, sc, y)) continue;
    const tg = tcTg(sc), K = H.me || reg || !(Z.X && Z.X.V[s.me] >= TCL.cut) ? undefined : schTKs(sc).filter(k => { const q = tg + '.' + k; return H.J.includes(q) && q !== H.of && !(H.R[q] || [])[3] && tcGtYN(tcMeR(s), id, y) < TCJ.gt; }).sort((a, b) => tcMeHSc(s, b) - tcMeHSc(s, a))[0];
    const x = npcSeeded(`${s.w.id}:thg:${y}:${id}`, () => tcDraw(schTKs(sc).flatMap(k => tcPickF(s, sc, k, Z, 1)).filter(e => tcGtYN(e[0], sc.id, y) < TCJ.gt), K ? tcMeHSc(s, K) : null));
    if (K) { const q = tg + '.' + K; if (x.me || !H.R[q]) H.R[q] = [id, K, 1, x.me ? 1 : 0, x.rk, x.n]; if (x.me) { H.W.push([id, K, 1]); continue; } }
    if (x.e) tcHqPut(s, sc, x.e[2], x.e[0].id, 0, 1);
  }
}

// ── 플레이어가 정하는 학교 ──
// 자리마다 지원자 명단 [{ k 과목, L [[번호, 갈래, 옮기는 까닭] …], v 처음 고른 사람 }] (see: 보는 눈으로 매긴 값 — 높은 차례)
function tcPickX(s, H, sc, see, Z) {
  const X = [], y = H.y, V = tcVac(s, sc, y), u = new Set(); npcSeeded(`${s.w.id}:thl:${sc.id}:${y}`, () => { for (const k in V) {
    const L = tcHireL(s, sc, k, V[k], y, tcPickF(s, sc, k, Z), tcPickM(s, sc, k, Z)); if (!L.length) continue; const v = {}; for (const e of L) v[e[0]] = see(s.w.P[e[0]], k); const S = L.slice().sort((a, b) => v[b[0]] - v[a[0]]);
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
  if (!schPrMine(s, sc) || !tcPrMe(s) || soAway(s) || sc.dlg && sc.dlg[1] && tcLive(s, sc, sc.vp)) return 0;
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
  const H = s.w.hr; if (!H) return; const W = H.W; H.W = []; H.me = 2; H.wt = ''; if (!e && W.length) H.no = 1; if (e) { const o = H.X[s.me]; tcHqDel(s, s.me); if (o) tcPickRe(H, o); /* v510: 전보 대신 다른 학교로 — 그 자리는 다음 차례가 */ tcHqPut(s, s.w.S[e[0]], e[1], s.me, 0, e[2] ? 1 : 0); }
  for (const w of W) if (!(e && w[0] === e[0] && w[1] === e[1] && w[2] === e[2])) tcPickRe(H, w[0]);
}
// 지원과 2월에 정해진 자리를 모두 물린다: 이사장이 됨 (schow.js soTcOff) · 자녀로 이어 함 (teacher.js tcCarry — car: 이어서 도는 것은 자녀의 세계에서 tcPickCk가). 그 자리는 다음 지원자가
function tcHrOffMe(s, car) {
  const H = s.w.hr; if (!H) return; const to = H.X[s.me], wt = H.wt; tcHqDel(s, s.me); H.J = []; for (const k in H.pb || {}) H.pb[k] = H.pb[k].filter(e => e[0] !== s.me); /* v511: 공립의 차례에서도 (은퇴한 부모가 세계 사람으로 다시 뽑히지 않게) */ if (calM(s) !== 1) { tcWaitFill(s); return; }
  if (H.me < 2) { tcPickMe(s, null); if (wt !== 'tc_hire') H.wt = wt; } if (to) tcPickRe(H, to); if (H.i < H.O.length) H.fin = 0; if (!H.wt && !car) tcPickGo(s);
}
// 자리를 떠날 수 있는지 · 하던 일 정리. 갈 수 없으면 { w 까닭 }, 되면 { out 그만둔 일, kg 교과 (떠나기 앞에 정한다 — 가르치던 교과가 먼저라서) }
function tcMeNo(s, k) { const L = s.edu.tc && s.edu.tc.l, q = tcQuitTry(s); return s.army ? '군 복무 중이라' : !(L && L[tcMeKG(s, k)]) ? '교원자격증이 없어' : tcCoWhy(s) ? '회사의 모든 분야를 CEO에게 맡기지 않아' : q.bad ? `${josa(jobName(q.bad), '을를')} 그만둘 수 없어` : ''; }
function tcMeOff(s, k) {
  const kg = tcMeKG(s, k), w = tcMeNo(s, k); if (w) return { w };
  const out = []; for (const id of tcQuitIds(s)) { if (!trackOn(s, id)) continue; const x = tcQuit1(s, id); if (!x) return { w: `${josa(jobName(id), '을를')} 그만둘 수 없어` }; out.push(jobName(id)); const o = x.logs.filter(Boolean).join(' '); if (o) addLog(s, o, 'career'); }
  return { out, kg };
}
// 새 자리에 앉는다 (i 정교사 자리의 칸)
function tcMeSit(s, sc, k, g, i, y, kg, rt) {
  const old = s.tracks.teacher || {}, r = old.r && old.r.id === s.me ? old.r : { id: s.me }, t = tcTrk(s, r); r.sct = sc.id; r.sck = k; r.scy = y; if (k === 'study') r.sg = kg; // v415: 국어 · 수학 · 사회 · 과학 가운데 지원한 교과
  if (g === 1) sc.gt = [s.me, k, y, 0]; else sc.T[k][i] = s.me; if (g) t.gt = 1; if (g === 2) r.tp = 1; /* v507 */ SCH_LM.delete(s.w); tcClean(s, g);
  milestone(s, rt ? `${age(s)}세에 ${josa(sc.n, '으로')} 전보됐다.` : `${age(s)}세에 ${sc.n} ${tcTN(r)} ${g ? '기간제 ' : ''}선생님이 되었다.`); return r;
}
function tcSitTx(s, sc, r, g, out) { return `${sc.n}에 ${tcTM(r)} ${g ? '기간제 ' : ''}선생님으로 부임했다.${out.length ? ` ${josa(out.join(' · '), '은는')} 그만뒀다.` : ''}`; }

// ── 3월의 부임 ──
// 2월에 정해진 사람이 온다. 옮기는 사람이 모두 떠난 뒤에 앉는다. 그사이 세상을 떠났거나 입대했거나 다른 일을 시작한 사람만 빠지고, 그 자리는 새로 빈 자리처럼 채운다. 옮기려던 사람이 남게 돼도 그 자리에 정해진 사람은 온다 (붙은 사람은 꼭 부임 — 한 사람이 많아진다) → 새 기간제 (tcHqGt)
function tcHqIn(s, y) {
  const H = s.w.hr, G = [], O = []; if (!H) return G;
  for (const sc of schAttrS(s)) {
    const Q = sc.hq; if (!Q) continue; delete sc.hq; if (Q[0] !== y) continue;
    for (const [k, id, g, t, rt] of Q[1]) { // rt 전보 (v510)
      const me = id === s.me, r = me ? null : s.w.P[id]; if (r && tcGtOn(s, r) && tcEndC(s, r) && y - r.by <= SCH.th) { const z = s.w.S[r.sct], v = z.gt; schTGrow(s, r); /* 지난 한 해 (남은 기간제는 tcGtY에서) */ tcGtOut(s, r, v[1], v[3], y); delete z.gt; } /* v507: 기간제 계약을 끝내고 온다 */ const f = r && r.sct && s.w.S[r.sct]; if (!schTKs(sc).includes(k)) continue;
      if (me) { const x = tcMeOff(s, k); if (x.w) { addLog(s, `🏫 ${x.w} ${sc.n}에 부임하지 못했다.`, 'career'); if (tcOn(s) && tcMeR(s).tp) tcMeTpEnd(s); continue; } if (tcOn(s)) tcMeEnd(s, rt ? '전보' : tcMeR(s).sct === sc.id ? t ? '재계약' : '정교사 채용' : '학교 옮김', 1); x.rt = rt; (t ? G : O).push([sc, k, id, t, x]); continue; }
      if (!r || r.st === 2 || !tcPp(s, id) || milOn(s, id, r) /* v461 */ || !rt && y - r.by > SCH.th || y - r.pf < GO.pf /* 해임 · 큰 사고 */ || (f ? f === sc || !(f.T[r.sck] || []).includes(id) : !tcFree(s, r))) continue;
      if (f) tcMvOut(s, r, y); (t ? G : O).push([sc, k, id, t]);
    }
  }
  for (const [sc, k, id, t, x] of O) {
    const A = sc.T[k] = sc.T[k] || []; let i = A.findIndex(x => !x); if (i < 0) i = A.length; const me = id === s.me;
    if (me) { addLog(s, `🏫 ${tcSitTx(s, sc, tcMeSit(s, sc, k, 0, i, y, x.kg, x.rt), 0, x.out)}`, 'career'); applyLocks(s); }
    else A[i] = schTHire(s, sc, k, y, { [k]: [s.w.P[id]] }, false, s.w.P[id]).id;
  }
  H.X = {}; return G;
}
function tcHqGt(s, G, y) {
  for (const [sc, k, id, , x] of G) { if (sc.gt) continue; if (id === s.me) { addLog(s, `🏫 ${tcSitTx(s, sc, tcMeSit(s, sc, k, 1, -1, y, x.kg), 1, x.out)}`, 'career'); applyLocks(s); } else if (s.w.P[id] && !s.w.P[id].sct) tcGtPut(s, sc, s.w.P[id], k, y); }
}
// 3월의 채용이 끝났다 (tcFillY 뒤): 플레이어가 기간제 제안을 받았으면 창을, 결과 창이 아직 있으면 답할 때까지 (teacher.js tcJoin · tcWaitFill)
function tcHrEnd(s) { const H = s.w.hr; if (!H) return; if (H.tp) queueEv(s, 'tc_hire', 0, { y: H.y, R: [H.tp] }, true); if (!H.W.length) delete s.w.hr; }
// 없어진 학교 (schnw.js snPurge)
function tcHrPurge(s, id) {
  const H = s.w.hr; if (!H) return; const at = q => q.split('.')[0] === id; H.O = H.O.map(x => x === id ? '' : x); H.W = H.W.filter(e => e[0] !== id); H.J = H.J.filter(q => !at(q)); if (H.op && H.op[0] === id) H.op = null; delete H.sf[id]; for (const p in H.X) if (H.X[p] === id) delete H.X[p];
}
