// ═══════ v403 (14-9): 월말평가 두 단계 · 연습생과의 사건 · 컴백 코칭 (기획-v403.md) ═══════
// 사용자: 월말평가는 "트레이너가 맡은 연습생의 최대 50% 추천" → 거르는 사람은 트레이닝 팀장 ("매니저는 일단 커리큘럼만") · 추천 창은 석 달마다, 나머지 달은 "자동 추천은 스카우트 스탯 따라서 (추천이 받아들여질 때마다 스카우트 레벨 증가)" · 대표에게는 창 없이 표시만
// 연습생 기록 (세계 s.tp.L의 r · 내 회사 x.co · 플레이어 연습생 s.tracks.idol의 t — 같은 이름):
//   ep 최근 열두 달의 통과 (달마다 한 자리씩 민 이진수 — 맨 끝이 이달) · er 이달 추천한 트레이너 번호들 (내 회사 · 플레이어 연습생만)
//   s.tp.te 월말평가를 시작한 달 (그 앞은 '모름')
// 플레이어 트레이너 기록 t: next 다음 추천 창까지 · tq 마감 전인 월말평가 { a 회사, R { 연습생: [추천한 트레이너] } } · tqL [추천, 통과] 지난 결과 · hb 이달 보류된 제자 · te 다음 사건 달 · cb 맡은 코칭
// 통과 기록을 읽는 곳은 모두 같은 회사 연습생과 견준 값으로 (tqRel — 회사 안 평균이 0): 팀장이 없어 통과가 부푸는 회사 · 기록이 비어 있는 첫 달에도 한 해 데뷔 수 · 그만두는 수가 그대로다
//   sd 추천하는 눈의 흔들림 [바탕, 스카우트 0일 때 더] · gap 평균보다 이만큼 낮아 보이면 추천하지 않는다 · p 통과할 가능성 [바탕, 폭, 휘는 정도, 실력 차이를 나누는 값, 겹친 추천 하나, 팀장이 못 볼 때 끌려가는 값, 스카우트 0일 때 남는 몫]
//   m0 '모름'인 달 · deb 데뷔 고르기에 더하는 점수 · w 무게 [기울기, 바닥, 천장] · q 회사가 내보낼 가능성 { m 들어온 달, z 통과 0, k 기울기, lo, hi } · team 플레이어의 데뷔조
//   sc 추천이 모두 통과한 달에 트레이너의 스카우트가 자라는 양 (팀장이 없으면 절반) — v401의 데뷔 때 몫 (한 해에 두 달 몫)과 한 해 합이 같게
//   rep 올해 실적 [통과, 보류] × [창, 자동 달] · up 부쩍 는 제자 · lead 팀장의 심사 · pop 데뷔한 제자의 이름값
const TQ = {
  sd: [3, 22], gap: 8, p: [0.04, 0.9, 1.4, 7, 0.6, 0.35, 0.4], m0: 3, deb: 14, w: [1.2, 0.4, 1.8], q: { m: 18, z: 3, k: 1.2, lo: 0.4, hi: 1.6 }, team: [0.9, 0.7, 1.35],
  sc: 0.35, rep: [1.3, 0.6, 0.7, 0.25], up: 0.5, lead: [1.2, 0.4], pop: [1, 2], ev: [2, 4],
};
function tqN(ep) { let n = 0; for (let v = ep || 0; v; v &= v - 1) n++; return n; }
// 그 연습생이 평가받은 달 수 (열둘까지). am 들어온 달 · te 평가를 시작한 달
function tqM(s, am, te) { return te == null ? 0 : U.clamp(s.t - Math.max(am || 0, te - 1), 0, 12); }
// 연습생의 실력 한 값: 잘하는 특기 둘의 평균 (데뷔를 고를 때와 같게 — npc.js tpLv). 배우 연습생은 연기
function tqV(r) { return tpLv(r, r.k === 'act' ? ['acting'] : r.k === 'band' ? [r.pt, 'vocal'] : TP.sk[r.k] || TP.sk.idol); }
function tqTop2(L) { const V = L.slice().sort((a, b) => b - a).slice(0, 2); return V.length ? V.reduce((a, v) => a + v, 0) / V.length : 0; }
// 같은 크기 회사 연습생의 이달 평균 실력 (한 달에 한 번 모은다 — 저장하지 않는다)
let TQ_C = null;
function tqMean(s, a) {
  if (!TQ_C || TQ_C.w !== s.w || TQ_C.t !== s.t) { const M = {}; if (tpOn(s)) for (const r of s.tp.L) { const b = r.ag && AG[r.ag]; if (!b) continue; const k = b.kind + b.tier + (b.mkt || 'kr'), e = M[k] = M[k] || [0, 0]; e[0] += tqV(r); e[1]++; } TQ_C = { w: s.w, t: s.t, M, R: {}, A: {} }; }
  const e = TQ_C.M[a.kind + a.tier + (a.mkt || 'kr')]; return e ? e[0] / e[1] : null;
}
// 통과할 가능성 (볼록): 실력 v와 평균 m의 차이 · 겹친 추천 n · 거르는 사람의 스카우트 sc
function tqP(sc, v, m, n) { const P = TQ.p, p = P[0] + P[1] * Math.pow(U.sig((v - m) / P[3] + P[4] * (n - 1)), P[2]); return U.clamp(P[5] + (p - P[5]) * (P[6] + (1 - P[6]) * U.clamp(sc, 0, 100) / 100), 0.02, 0.97); }
function tqSeats(n) { return n ? Math.max(1, Math.floor(n / 2)) : 0; }
// 트레이너 T { k 분야, sc 스카우트, S 맡은 연습생들 }이 추천할 사람들 (절반까지 · 눈에 차는 사람만)
function tqPick(T, m) {
  const w = TQ.sd[0] + TQ.sd[1] * (1 - U.clamp(T.sc, 0, 100) / 100);
  return T.S.map(o => { const e = U.fl(-w, w); return [o, (o.ks.includes(T.k) ? o.lv(T.k) : o.v) * 0.5 + o.v * 0.5 + e, o.v + e]; }).sort((a, b) => b[1] - a[1]).slice(0, tqSeats(T.S.length)).filter(x => x[2] >= m - TQ.gap).map(x => x[0]);
}
// ── 세계 회사 ──
// 플레이어가 그 회사의 트레이너인가 { j 직업, t 기록 } (본부장은 제자가 없다)
function tqMeJ(s, a) { for (const j of ['trainer', 'acttrainer']) { const t = ldMe(s, j); if (t && t.ag === a.id && !t.hd && t.students) return { j, t }; } return null; }
// 그 회사의 이달 판: L 연습생들 { q 기록, id, ks, lv, v } · T 트레이너들 [{ id, k, sc, S }] · m 견주는 평균 · J 플레이어
//   맡은 사람: 커리큘럼이 있으면 담당 (r.ta), 없으면 분야마다 가장 잘 가르치는 한 명이 모두. 플레이어의 제자는 플레이어가
function tqCtx(s, a, L) {
  const A = new Set(L), i = (s.tracks || {}).idol, O = cuWList(s, a, L).filter(o => A.has(o.q) || o.q === i), J = tqMeJ(s, a), T = new Map(), B = {}, k0 = J ? stK(J.t) : '';
  const m = tqMean(s, a), put = (id, k, o) => { if (!id) return; let t = T.get(id); if (!t) T.set(id, t = { id, k, sc: tqSc(s, id), S: [] }); if (!t.S.includes(o)) t.S.push(o); };
  for (const o of O) {
    o.v = o.id === 'me' ? tqTop2(o.ks.map(o.lv)) : tqV(o.q);
    for (const k of o.q.cu ? new Set(o.q.cu) : o.ks) {
      if (o.q.cu) { put((o.q.ta || {})[k], k, o); continue; }
      if (J && k === k0 && J.t.students.includes(o.id)) { put('me', k, o); continue; }
      if (B[k] === undefined) { const r = tpTrAt(s, a.id, k); B[k] = r ? r.id : null; } put(B[k], k, o);
    }
  }
  return { a, L: O, T: [...T.values()], m: m == null ? O.reduce((x, o) => x + o.v, 0) / Math.max(1, O.length) : m, J };
}
function tqSc(s, id) { if (id === 'me') return lv(me(s), 'scout'); const r = s.w.P[id]; return r && r.sk && r.sk.scout ? r.sk.scout[0] : 1; }
// 그 추천을 거르는 트레이닝 팀장 (본부가 둘이면 추천한 트레이너가 속한 본부의 팀장). 없으면 null
function tqHead(s, a, w, J) {
  const k = 'ag:' + a.id, dv = w === 'me' ? J && J.t.dv : (s.w.P[w] || {}).dv, H = ldTops(s, k, 'tr'), my = J && J.t.lead;
  if (my && (!J.t.dv || !dv || J.t.dv === dv || !H.length)) return { id: 'me', sc: tqSc(s, 'me') };
  const id = H.find(i => dv && s.w.P[i].dv === dv) || H[0]; return id ? { id, sc: tqSc(s, id) } : null;
}
// 그 연습생을 거르는 팀장: 플레이어가 팀장이고 플레이어 본부의 트레이너가 한 명이라도 추천했으면 플레이어, 아니면 처음 추천한 트레이너의 본부 팀장
function tqHd(s, a, W, J) { const m = J && J.t.lead && W.find(w => { const h = tqHead(s, a, w, J); return h && h.id === 'me'; }); return tqHead(s, a, m || (W.includes('me') ? 'me' : W[0]), J); }
// 이달 월말평가를 마친다. R { 연습생: [추천한 트레이너] } · ok 플레이어 팀장이 창에서 통과시킨 사람들 (없으면 스카우트로). 돌려주는 값: 통과한 사람들
function tqEnd(s, C, R, ok) {
  const { a, J } = C, P = new Set(), N = {}; let hd = false;
  for (const o of C.L) {
    const W = R[o.id] || []; if (!W.length) continue;
    const h = tqHd(s, a, W, J); if (h) hd = true;
    if (!h || (ok && h.id === 'me' ? ok.has(o.id) : U.chance(tqP(h.sc, o.v, C.m, W.length)))) P.add(o.id);
    for (const w of W) { const e = N[w] = N[w] || [0, 0]; e[0]++; if (P.has(o.id)) e[1]++; }
    if (o.id === 'me') o.hd = h;
  }
  for (const o of C.L) tqMark(o.q, P.has(o.id));
  //   추천이 받아들여진 만큼 그 트레이너의 사람 보는 눈이 는다
  for (const T of C.T) { const e = N[T.id]; if (!e || !e[1]) continue; const b = TQ.sc * (hd ? 1 : 0.5) * Math.min(1, e[1] / tqSeats(T.S.length)); if (T.id === 'me') { if (has(me(s), 'scout')) practice(s, me(s), 'scout', b); } else { const r = s.w.P[T.id]; if (r && r.sk && r.sk.scout) wGrow(s, r.sk.scout, 'scout', b, 1, { tal: wTalR(s, r), by: r.by }); } }
  if (J) { const e = N.me || [0, 0]; J.t.tqL = e; J.t.hb = Object.keys(R).filter(id => R[id].includes('me') && !P.has(id)); }
  const o = C.L.find(x => x.id === 'me'); if (o) tqMeRes(s, a, o, R.me || [], P.has('me'));
  return P;
}
function tqMark(q, ok) { const b = ((q.ep || 0) << 1 | (ok ? 1 : 0)) & 4095; if (b) q.ep = b; else delete q.ep; }
// 달마다 (npc.js tpMonth — 커리큘럼을 짠 뒤 · 배우기 전). 회사 · 달로 정한 난수라 게임 난수의 차례를 밀지 않는다
function tqWorld(s) {
  if (!wOn(s) || !tpOn(s) || !wcoOn(s)) return;
  if (s.tp.te == null) s.tp.te = s.t;
  tqFlush(s);
  const G = {}; for (const r of s.tp.L) if (r.ag) { if (!milOn(s, r.id, r)) /* v461 */ (G[r.ag] = G[r.ag] || []).push(r); } else if (r.ep) delete r.ep;
  for (const a of tpAgs(s).concat(acAgs(s))) {
    const C = G[a.id] || tqMeJ(s, a) || cuMeT(s, a) ? tqCtx(s, a, G[a.id] || []) : null; if (!C || !C.L.length) continue;
    npcSeeded(`${s.w.id}:tq${s.t}:${a.id}`, () => {
      const R = {}, q = C.J && C.J.t.tqW === s.t;
      for (const T of C.T) if (!(q && T.id === 'me')) for (const o of tqPick(T, C.m)) (R[o.id] = R[o.id] || []).push(T.id);
      if (q && (C.J.t.students.length || C.J.t.lead && Object.keys(R).length)) { C.J.t.tq = { a: a.id, R }; return; } // 맡은 제자가 없는 팀장도 팀원이 올린 추천을 심사한다
      const P = tqEnd(s, C, R); if (C.J) tqRep(s, C, R, P, false);
    });
  }
  //   추천 창 (석 달마다). 연습생이 없는 회사 (버츄얼 기획사)도 — 데뷔한 제자를 같은 창에서
  for (const j of ['trainer', 'acttrainer']) { const t = ldMe(s, j); if (!t || t.hd || t.tqW !== s.t || !t.students.length && !(t.lead && t.tq)) continue; if (!t.tq) t.tq = { a: t.ag, R: {} }; if (t.students.length < 2 && !t.lead) tqOne(s, t, j); else if (!hasQ(s, 'tq_rec')) queueEv(s, 'tq_rec', 0, { j }); }
  TQ_C = null;
}
// 창이 닫히지 않은 채 달이 바뀌었으면 (회사를 옮김 · 입대) 스카우트로 마친다
function tqFlush(s) {
  for (const j of ['trainer', 'acttrainer']) {
    const t = s.tracks[j], K = t && t.tq; if (!K) continue; delete t.tq;
    const a = AG[K.a]; if (!a || a.kind === 'vtuber') continue;
    const C = tqCtx(s, a, s.tp.L.filter(r => r.ag === a.id)); if (!C.L.length) continue;
    npcSeeded(`${s.w.id}:tqf${s.t}:${a.id}`, () => { const R = K.R, T = C.J && C.J.t === t && C.T.find(x => x.id === 'me'); if (T) for (const o of tqPick(T, C.m)) (R[o.id] = R[o.id] || []).push('me'); const P = tqEnd(s, C, R); if (T) tqRep(s, C, R, P, false); });
  }
}
// 올해 실적: 추천 자리 가운데 통과한 몫 · 보류된 몫 (win 창으로 직접 고른 달은 크게)
function tqRepV(n, p, seats, win) { const Q = TQ.rep; return seats ? Q[win ? 2 : 3] * (Q[0] * p - Q[1] * (n - p)) / seats : 0; }
function tqRep(s, C, R, P, win) { const T = C.T.find(x => x.id === 'me'); if (!T || C.J.t.lead) return 0; const I = Object.keys(R).filter(id => R[id].includes('me')), v = tqRepV(I.length, I.filter(id => P.has(id)).length, tqSeats(T.S.length), win); return v ? empRep(s, C.J.j, C.J.t, v) : 0; }
// ── 통과 기록을 읽는 곳 ── 같은 회사 연습생과 견준 통과 비율 (−1~1). 아직 모르면 0
function tqShare(s, r) { const m = tqM(s, r.am, s.tp.te); return m < TQ.m0 ? null : Math.min(1, tqN(r.ep) / m); }
function tqAgS(s, id) {
  tqMean(s, AG[id] || {}); const R = TQ_C.R; if (R[id]) return R[id];
  const L = s.tp.L.filter(r => r.ag === id), V = L.map(r => tqShare(s, r)), K = V.filter(v => v != null), J = L.map((r, i) => V[i] != null && tqM(s, r.am, s.tp.te) >= 12 && s.t - r.am >= TQ.q.m), avg = K.length ? K.reduce((a, v) => a + v, 0) / K.length : 0;
  const Q = TQ.q, W = L.map((r, i) => !J[i] ? 1 : !r.ep ? Q.z : U.clamp(1 - Q.k * (V[i] - avg), Q.lo, Q.hi)), wm = W.reduce((a, v, i) => a + (J[i] ? v : 0), 0) / Math.max(1, J.filter(Boolean).length); // 한 해를 다 평가받은 연습생끼리만 나눈다 (갓 들어온 연습생은 1 그대로)
  return R[id] = { avg, W: new Map(L.map((r, i) => [r.id, J[i] ? W[i] / wm : 1])) };
}
function tqRel(s, r) { if (!r.ag || s.tp.te == null) return 0; const v = tqShare(s, r); return v == null ? 0 : v - tqAgS(s, r.ag).avg; }
function tqW(s, r) { return U.clamp(1 + TQ.w[0] * tqRel(s, r), TQ.w[1], TQ.w[2]); } // 솔로 · 배우 데뷔를 고르는 무게
function tqQuit(s, r) { if (!r.ag || s.tp.te == null) return 1; const w = tqAgS(s, r.ag).W.get(r.id); return w == null ? 1 : w; } // 꿈을 접을 가능성의 배수 (회사 안 평균 1)
// ── 플레이어 연습생 ── 석 달마다 순위 소식 뒤에 (music.js idolTraineeMonth가 센 달)
function tqMeTeam(s, t) { const a = AG[t.ag], m = Math.min(12, t.months || 0, s.tp && s.tp.te != null ? s.t - s.tp.te : 0); if (!a || m < TQ.m0 || !tpOn(s)) return 1; const Q = TQ.team; return U.clamp(1 + Q[0] * (Math.min(1, tqN(t.ep) / m) - tqAgS(s, a.id).avg), Q[1], Q[2]); }
function tqMeRes(s, a, o, W, ok) {
  const t = o.q; if (W.length) t.er = W.slice(); else delete t.er;
  if (!t.months || t.months % 3) return;
  const T = W.map(w => (s.w.P[w] || {}).n).filter(Boolean), h = o.hd && (s.w.P[o.hd.id] || {}).n, tr = T.length > 1 ? `트레이너 ${T[0]} 등 ${T.length}명` : `트레이너 ${T[0]}`;
  addRes(s, !T.length ? '이번 달 월말평가에서는 추천 명단에 들지 못했다.' : !h ? `${tr}의 추천으로 월말평가를 통과했다.` : ok ? `${tr}의 추천을 받아 트레이닝 팀장 ${h}의 월말평가 심사를 통과했다.` : `${tr}의 추천을 받았지만 트레이닝 팀장 ${h}의 월말평가 심사에서 보류됐다.`);
}
// ── 내 회사 ── 달마다 (company.js coMonth — 커리큘럼 뒤 · 연습 앞). 창은 없다. 트레이너가 없는 회사는 평가도 없다
function tqCo(s, t) {
  for (const f of coTrFields(t)) {
    const L = coTrainees(s, null, f).filter(x => !milOn(s, x.id) /* v461 */), D = coStaff(s, 'trainer', f); if (!L.length || !D.length) { for (const x of L) { delete x.co.er; tqMark(x.co, false); } continue; } // 지난 통과 기록은 한 해에 걸쳐 저절로 빠진다
    const O = L.map(x => { const ks = coSkillsOf(x); return { q: x.co, id: x.id, ks, lv: k => lv(x, k), v: tqTop2((x.co.kind === 'band' ? [x.co.part, 'vocal'].filter((k, i, A) => has(x, k) && A.indexOf(k) === i) : ks).map(k => lv(x, k))) }; });
    const T = D.map(x => ({ id: x.id, x, k: x.co.k, sc: has(x, 'scout') ? lv(x, 'scout') : 1, S: [] })), by = k => T.filter(y => y.k === k).sort((p, q) => teachLv(q.x, k) - teachLv(p.x, k))[0];
    for (const o of O) for (const k of o.q.cu ? new Set(o.q.cu) : o.ks) { const y = o.q.cu ? T.find(z => z.id === (o.q.ta || {})[k]) : by(k); if (y && !y.S.includes(o)) y.S.push(o); }
    const own = O.reduce((a, o) => a + o.v, 0) / O.length, w = f === 'music' && tpOn(s) ? tqMean(s, { kind: 'music', tier: coTier(t, f), mkt: 'kr' }) : null, m = w == null ? own : w, H = coTms(s, t, f, 'trainer');
    npcSeeded(`${s.w && s.w.id || ''}:tqc${s.t}:${f}`, () => {
      const R = {}; for (const y of T) y.R = tqPick(y, m), y.R.forEach(o => (R[o.id] = R[o.id] || []).push(y.id));
      const P = new Set(), hd = w0 => { const y = H.find(z => z.L.some(x => x.id === w0)); return y && y.H || (H.find(z => z.H) || {}).H; };
      for (const o of O) { const W = R[o.id]; if (W) { const h = hd(W[0]); if (!h || U.chance(tqP(has(h, 'scout') ? lv(h, 'scout') : 1, o.v, m, W.length))) P.add(o.id); o.q.er = W; } else delete o.q.er; tqMark(o.q, P.has(o.id)); }
      for (const y of T) { const n = y.R.filter(o => P.has(o.id)).length; if (n && has(y.x, 'scout')) practice(s, y.x, 'scout', TQ.sc * (H.some(z => z.H) ? 1 : 0.5) * n / tqSeats(y.S.length)); }
    });
  }
}
function tqClr(q) { delete q.ep; delete q.er; }
function tqTx(s, x) { const c = x.co || {}, W = (c.er || []).map(i => s.people[i]).filter(Boolean); return `${c.ep ? ` · 통과 ${tqN(c.ep)}번` : ''}${W.length ? ` · 이달 추천 ${W.map(w => `${w.name}${w.co && w.co.k ? ` (${SKILLS[w.co.k].n})` : ''}`).join(', ')}` : ''}`; } // 연습생 탭

// ═══════ 플레이어가 트레이너일 때: 추천 창 (석 달마다) · 팀장이면 심사까지 한 창에서 ═══════
// 달마다 (actteam.js acStuMonth): 석 달마다 추천 창, 반년마다 (매니저가 없는 회사면) 제자 하나 더
function tqTick(s, t) {
  t.next = Math.min(t.next || 0, 3) - 1; if (t.next > 0) return; t.next = 3; t.tqW = s.t; delete t.ad;
  if ((t.evN || 0) % 2 && t.students.length < trCap(t)) { const id = acStuMore(s, t); if (id) t.ad = id; }
}
// 석 달 사이 실력이 부쩍 는 제자 → 올해 실적. 팀장인데 한 명도 없으면 조금 깎인다. 돌려주는 값 { gr 사람마다 자란 만큼, n 부쩍 는 사람 수, g 실적 }
function tqGr(s, t) {
  const k = stK(t), gr = {}; let n = 0; for (const id of t.students) { const x = s.people[id], c = lv(x, k), p = x.trPrev != null ? x.trPrev : c; x.trPrev = c; gr[id] = c - p; if (c - p >= (acStu(s, t, id).tr ? 1.5 : 0.75)) n++; }
  const v = n ? Math.min(1, TQ.up * n) : t.lead && t.students.length ? -1.5 : 0; return { gr, n, g: v ? empRep(s, stJ(t), t, v) : 0 };
}
// 맡은 사람이 한 명뿐이면 고를 것이 없으므로 창 없이 (밴드 멤버 한 명을 맡은 악기 트레이너 등)
function tqOne(s, t, j) {
  t.students = t.students.filter(id => acStu(s, t, id)); const X = tqWin(s, j); if (!X || !X.rows.length) return; const r = X.rows[0], e = tqGr(s, t), E0 = tqClose(s, j, tqRowP(s, X, r) >= 0.3 ? [r.id] : []), g = e.g + (E0 ? E0.g : 0), nm = tqNm(s, r.id);
  if (E0 && E0.ok.length + E0.pd.length + E0.no.length) addLog(s, `월말평가에서 추천한 ${josa(nm, '이가')} ${E0.no.length ? '보류됐다' : '통과했다'}.${g ? ` (올해 실적 ${rvG(g)})` : ''}`, 'career');
}
// 직업 창의 한 줄
function tqRow(s, t) { const L = t.tqL; return [['월말평가', `${L && L[0] ? `지난 추천 ${L[0]}명 · 통과 ${L[1]}명 · ` : ''}추천까지 ${Math.min(t.next || 3, 3)}달`]].concat(t.cb ? [['맡은 코칭', `${t.cb.nm} ${t.cb.w ? `「${t.cb.w}」` : '컴백'}`]] : []); }
// 이달의 창에 나올 사람들. 팀장이면 팀원이 올린 연습생도 (own 플레이어가 맡은 사람). 돌려주는 값 { t, a, k, C, R, lead, rows [{ id, own, o, tr, W 추천한 사람들 }], cap 맡은 사람 가운데 고를 수 있는 수 } 또는 null
function tqWin(s, j) {
  const t = s.tracks[j], K = t && t.tq, a = K && AG[K.a]; if (!a || t.st !== 'active' || t.hd || t.ag !== K.a || !tpOn(s)) return null;
  const C = tqCtx(s, a, s.tp.L.filter(r => r.ag === a.id)), M = new Map(C.L.map(o => [o.id, o])), k = stK(t), lead = !!t.lead, own = t.students.filter(id => acStu(s, t, id)), rows = [];
  for (const id of own) rows.push({ id, own: 1, o: M.get(id) || null, st: acStu(s, t, id), W: K.R[id] || [] });
  if (lead) for (const id in K.R) if (id !== 'me' && !own.includes(id) && M.has(id) && (tqHd(s, a, K.R[id], C.J) || {}).id === 'me') rows.push({ id, o: M.get(id), W: K.R[id] });
  return { t, a, k, C, R: K.R, lead, rows, cap: tqSeats(own.length) };
}
// 이미 데뷔한 제자 (밴드 멤버 · 버츄얼 아이돌 · 신인 배우 · 연기를 배우는 가수)가 뽑힐 가능성: 회사가 바라는 실력과 견준다
function tqPd(t, v) { const thr = stK(t) === 'acting' ? 22 + t.tier * 8 : AG[t.ag].thr; return U.clamp(U.sig((v - thr - 4) / 5) * 0.75 + rvP(t) / 500, 0.03, 0.85); }
function tqRowP(s, X, r) { const x = s.people[r.id]; if (!r.o || !(r.st && r.st.tr)) return tqPd(X.t, x ? lv(x, X.k) : 0); const h = tqHead(s, X.a, 'me', X.C.J); return h ? tqP(h.sc, r.o.v, X.C.m, r.W.length + 1) : 1; }
function tqNm(s, w) { return w === 'me' ? me(s).name : (s.people[w] || {}).name || (s.w.P[w] || {}).n || (s.tp.L.find(r => r.id === w) || {}).n || ''; }
// 자동으로 고를 때 (자동 플레이): 스카우트대로
function tqAuto(s, X) {
  const T = X.C.T.find(x => x.id === 'me'), A = T ? tqPick(T, X.C.m).map(o => o.id).filter(id => X.rows.some(r => r.own && r.id === id)) : [], O = X.rows.filter(r => r.own && !(r.o && r.st.tr)).sort((p, q) => lv(s.people[q.id], X.k) - lv(s.people[p.id], X.k)).map(r => r.id), sc = tqSc(s, 'me');
  return A.concat(O).slice(0, X.cap).concat(X.rows.filter(r => !r.own && U.chance(tqP(sc, r.o.v, X.C.m, r.W.length))).map(r => r.id));
}
// 창을 닫는다: 그 회사의 이달 평가를 마치고 결과를 적는다. 돌려주는 값 { ok 통과한 사람, no 보류된 사람, pd 이름이 알려진 제자, g 실적 }
function tqClose(s, j, ids) {
  const X = tqWin(s, j); if (!X) return null; const { t, C, k } = X, R = X.R, I = new Set(ids), ok = [], no = [], pd = []; let g = 0; delete t.tq;
  const mine = X.rows.filter(r => r.own && I.has(r.id)), T = C.T.find(x => x.id === 'me');
  for (const r of mine) if (r.o && r.st.tr) (R[r.id] = R[r.id] || []).push('me');
  const P = C.L.length ? tqEnd(s, C, R, X.lead ? I : null) : new Set();
  for (const r of X.rows) if (r.o && !(r.own && !r.st.tr) && (R[r.id] || []).length) (P.has(r.id) ? ok : no).push(r.id);
  //   이미 데뷔한 제자: 뽑히면 솔로 파트 · 커버 영상 · 작품으로 이름이 조금 알려진다
  for (const r of mine) if (!(r.o && r.st.tr)) {
    const x = s.people[r.id], o = r.st; if (!U.chance(tqPd(t, lv(x, k)))) { no.push(r.id); continue; }
    const d = U.int(TQ.pop[0], TQ.pop[1]); if (o.n) npcPopAdd(o.n, d / Math.max(1, (o.n.pi || []).length), s); else if (o.r.sb) o.r.sb = Math.round(o.r.sb * (1 + d / 100));
    pd.push(r.id); if (has(me(s), 'scout')) practice(s, me(s), 'scout', TQ.sc / X.cap);
  }
  const my = new Set(mine.map(r => r.id)), n = my.size, p = ok.concat(pd).filter(id => my.has(id)).length;
  for (const id of my) if (s.people[id]) bond(s, s.people[id], no.includes(id) ? -1 : 5);
  if (X.lead) { //   팀장: 팀이 올린 추천을 얼마나 맞게 갈랐나 (같은 크기 회사의 평균보다 나은 사람을 통과시키고 모자란 사람을 보류했나)
    const Q = X.rows.filter(r => r.o && !(r.own && !r.st.tr) && (R[r.id] || []).length), c = Q.filter(r => r.o.v >= C.m === P.has(r.id)).length;
    if (Q.length) g = TQ.lead[0] * (c / Q.length - TQ.lead[1]) / (1 - TQ.lead[1]);
  } else g = tqRepV(n, p, X.cap, true);
  t.tqL = [n, p];
  return { ok, no, pd, g: g ? empRep(s, j, t, g) : 0 };
}
E({
  id: 'tq_rec', cat: '트레이닝 팀', title: '월말평가', tag: 'career', bg: 'practice',
  live: (s, d) => d.live,
  cond: (s, d) => trackOn(s, d.j) && !!s.tracks[d.j].tq,
  // 보는 쪽 (12-3): 평가단 앞에 선 제자들을 먼저 보고 (live.js liveEvalSpec), 그다음 누구를 추천할지 고른다
  init(s, d) {
    const t = s.tracks[d.j]; acStuSee(s, t); t.students = t.students.filter(id => acStu(s, t, id));
    const X = tqWin(s, d.j); if (!X || !X.rows.length) { d.skip = true; return; }
    const e = tqGr(s, t); d.gr = e.gr; d.good = e.n; d.g0 = e.g;
    d.ids = t.students.slice(); if (t.ad) { d.ad = t.ad; delete t.ad; } const act = X.k === 'acting';
    if (typeof liveEvalSpec === 'function' && d.ids.length) { d.live = liveEvalSpec(s, d, { act, t: t.agN || '', g: SKILLS[X.k].n, key: !t.evN }); t.evN = (t.evN || 0) + 1; }
  },
  text(s, d) {
    const X = tqWin(s, d.j); if (!X) return ''; const h = tqHead(s, X.a, 'me', X.C.J);
    return `${X.t.agN} · ${calM(s) + 1}월 월말평가${X.lead ? ` · 트레이닝 팀장 ${me(s).name}` : h ? ` · 심사 트레이닝 팀장 ${tqNm(s, h.id)}` : ''}${d.ad && s.people[d.ad] ? `\n새로 맡은 제자: ${tqNm(s, d.ad)}` : ''}${d.good ? `\n석 달 사이 실력이 부쩍 는 제자 ${d.good}명 (올해 실적 ${rvG(d.g0)})` : d.g0 ? `\n석 달 사이 실력이 부쩍 는 제자가 없다 (올해 실적 ${rvG(d.g0)})` : ''}`;
  },
  form: (s, d) => { const X = tqWin(s, d.j); return X ? X.rows.map(r => ({ k: r.id, type: 'check', label: tqNm(s, r.id) })) : []; },
  tbl(s, d) {
    const X = tqWin(s, d.j); if (!X) return null; const p = me(s), y = calY(s), tr = X.rows.some(r => r.o && !(r.st && !r.st.tr)), ks = X.lead && tr ? [...new Set([X.k].concat(...X.rows.filter(r => r.o).map(r => r.o.ks)))] : [X.k], M = cuWMc(s, X.a);
    const fit = X.rows.some(r => r.own && cuStuFit(s, X.t, r.id, M) != null);
    const rows = X.rows.map(r => {
      const x = s.people[r.id], w = r.st ? r.st.r : r.o.q, by = x ? x.by : w.by, c = { n: [tqNm(s, r.id), tqNm(s, r.id)], a: [y - by, `${y - by}세`] };
      c.kd = r.st ? [acStuN(r.st), acStuN(r.st)] : ['연습생', X.k === 'acting' ? '배우 연습생' : '연습생'];
      for (const k of ks) { const S = w.sk && w.sk[k], z = r.own && x && has(x, k) ? x : S ? { id: r.id, sk: { [k]: { lv: S[0], pot: S[1] } } } : null; c[k] = z ? coCellLv(p, z, k, !!r.own) : [-1, '-']; }
      if (r.own) { const v = d.gr && d.gr[r.id]; c.gr = v == null ? [0, '-'] : [v, `${v < 0.05 ? '' : '+'}${Math.round(v * 10) / 10}`]; } else c.gr = [-99, '-'];
      const f = r.own ? cuStuFit(s, X.t, r.id, M) : null; c.ft = f == null ? [9, '-'] : f < 0 ? [8, '?'] : [f, CU.fn[f]];
      const W = r.W.map(i => tqNm(s, i)).filter(Boolean); c.up = [W.length, W.join(' · ') || '-']; const ep = r.o ? tqN(r.o.q.ep) : 0; c.ps = r.o && !(r.st && !r.st.tr) ? [ep, `${ep}번`] : [-1, '-'];
      if (!X.lead || r.own && !(r.o && r.st.tr)) { const q = tqRowP(s, X, r); c.p = [q, fmtPct(q)]; } else c.p = [-1, '-'];
      return { k: r.id, cells: c };
    });
    const all = [['n', '이름'], ['a', '나이'], ['kd', '구분']].concat(ks.map(k => [k, SKILLS[k].n]), [['gr', '석 달 성장']], fit ? [['ft', '상성']] : [], tr ? [['up', X.lead ? '추천한 사람' : '다른 추천'], ['ps', '최근 1년 통과']] : [], [['p', '통과 가능성']]);
    return { cols: all.filter(([k]) => k === 'n' || rows.some(r => r.cells[k] && r.cells[k][1] !== '-')), rows, sort: [X.lead && tr ? 'up' : X.k, -1], ckN: X.lead ? '통과' : '추천' };
  },
  sum(s, d, v) { const X = tqWin(s, d.j); if (!X) return ''; const I = X.rows.filter(r => albOn(v, r.id)), n = I.filter(r => r.own).length; return X.lead ? `통과 ${I.length}명${X.cap ? ` · 플레이어가 맡은 사람 ${n} / ${X.cap}명까지` : ''}` : `추천 ${n} / ${X.cap}명까지`; },
  submitT: (s, d) => (s.tracks[d.j] || {}).lead ? '심사 확정' : '명단 올리기',
  sim(s, d) { const X = tqWin(s, d.j), v = {}; if (X) for (const id of tqAuto(s, X)) v[id] = true; return v; },
  submit(s, d, v) {
    const X = tqWin(s, d.j); if (!X) return { log: '' };
    const I = X.rows.filter(r => albOn(v, r.id)), n = I.filter(r => r.own).length; if (n > X.cap) return { err: `맡은 사람은 ${X.cap}명까지 고를 수 있어요 (지금 ${n}명)` };
    const h = tqHead(s, X.a, 'me', X.C.J), nm = id => tqNm(s, id), E0 = tqClose(s, d.j, I.map(r => r.id)); if (!E0) return { log: '' };
    if (!E0.ok.length && !E0.no.length && !E0.pd.length) return { log: '이번 달 월말평가에서는 아무도 추천하지 않았다.' };
    fireEvent(s, 'tq_res', { j: d.j, h: X.lead || !h ? null : h.id, lead: X.lead ? 1 : 0, ok: E0.ok.map(nm), no: E0.no.map(nm), pd: E0.pd.map(nm), g: E0.g }); return { log: '' };
  },
});
E({
  id: 'tq_res', cat: '트레이닝 팀', title: '월말평가 결과', tag: 'career', bg: 'practice', keepPop: () => true,
  text(s, d) {
    const L = a => a.join(', '), h = d.h && tqNm(s, d.h), A = d.ok.concat(d.pd), q = !h ? '' : !d.no.length ? `트레이닝 팀장 ${josa(h, '이가')} 명단을 내려놓았다. "${L(A)}, ${A.length > 1 ? '다 눈여겨볼 만하네요. 모두' : '눈여겨볼 만하네요.'} 통과로 올리겠습니다."` : !A.length ? `트레이닝 팀장 ${josa(h, '이가')} 명단을 돌려주었다. "${L(d.no)}, 아직은 부족해 보여요. 다음 달에 다시 보죠."` : `트레이닝 팀장 ${josa(h, '이가')} 명단을 짚어 가며 말했다. "${josa(L(A), '은는')} 통과시키고, ${josa(L(d.no), '은는')} 조금 더 지켜볼게요."`;
    return [q, [d.ok.length ? `통과: ${L(d.ok)}` : '', d.pd.length ? `이름을 알린 제자: ${L(d.pd)}` : '', d.no.length ? `보류: ${L(d.no)}` : '', d.g ? `올해 실적 ${rvG(d.g)}` : ''].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
  },
  ch: (s, d) => [{ t: '확인', f: () => `월말평가에서 ${d.ok.length + d.pd.length ? `${josa(d.ok.concat(d.pd).join(', '), '이가')} 통과했다` : '아무도 통과하지 못했다'}.${d.g ? ` (올해 실적 ${rvG(d.g)})` : ''}` }],
});

// ═══════ 연습생과의 사건 다섯 (두 달에서 넉 달에 하나) — 실제로 맡은 사람의 형편에서만 ═══════

const TQ_SAY = { // [음악 · 버츄얼 트레이너에게, 연기 트레이너에게]
  slump: {
    perfect: ['선생님, 음정 하나 틀린 것 때문에 떨어진 거 맞죠? 처음부터 다시 맞춰야겠어요.', '선생님, 두 번째 대사 호흡이 조금 빨랐죠? 그 한 줄 때문에 보류된 것 같아요.'],
    ambition: ['다른 애들보다 뒤처질 수 없는데… 다음 달엔 무조건 통과할 수 있게 뭐든 시켜 주세요.', '이번 오디션 놓치면 또 몇 달을 기다려야 하잖아요. 다음엔 꼭 붙을 방법을 알려 주세요.'],
    kind: ['선생님이 추천해 주셨는데 제가 기대에 못 미쳐서 너무 죄송해요.', '선생님께서 애써 추천해 주셨는데 제가 부족해서 면목이 없어요.'],
    calm: ['음… 떨어지긴 했는데, 제가 아직 때가 아닌가 싶기도 하고 좀 멍하네요.', '아쉽긴 한데… 조급해한다고 연기가 갑자기 늘진 않겠죠, 선생님?'],
    blunt: ['부족한 게 있었으니까 떨어졌겠죠. 어디가 문제였는지만 알려 주세요.', '어설펐으니까 보류됐겠죠. 안 됐던 장면만 딱 짚어 주세요.'],
    cool: ['뭐, 이번 달 기준이랑 안 맞았나 보죠. 굳이 위로 안 해 주셔도 괜찮아요.', '이번 심사 기준이 저랑 안 맞았던 거겠죠. 신경 안 쓰려는데 좀 걸리네요.'],
    leader: ['제가 동기들 앞장서서 끌어야 하는데 제일 먼저 보류되니까 면이 안 서네요.', '팀 리딩 때 애들한테 말은 다 해 놓고 정작 제가 떨어지니 부끄럽네요.'],
    prank: ['에이, 일부러 드라마틱하게 다음 달에 붙으려고 밑밥 깐 거예요… 진짜로요.', '하하, 주인공은 원래 첫 탈락부터 시작하는 법이잖아요… 근데 좀 쓰리네요.'],
    chatty: ['아까 심사 때 첫 소절부터 목이 잠겼거든요, 그때 멈췄어야 했나, 아니 계속 불렀어야 했나…', '그때 시선을 카메라로 줬어야 했는지 상대 쪽으로 뒀어야 했는지 계속 생각나서 미치겠어요.'],
    quirky: ['오늘 연습실 공기가 좀 무거워서 제 리듬이 벽에 튕겨 나온 것 같아요.', '오늘 제 안의 인물이 대본 밖으로 가출한 기분이에요. 안 돌아와요.'],
    sensitive: ['{팀장}님 표정이 처음부터 안 좋았어요. 저 이제 회사에서 아예 밀린 거 아니죠?', '{팀장}님이 제 차례 때 메모를 멈추셨어요. 저 여기서 계속 버틸 수 있을까요?'],
    clumsy: ['저 오늘 박자 잘 맞춘 줄 알았는데… 나중에 보니까 반 박자씩 계속 빨랐대요, 어떡해요.', '감정 잡는다고 눈 감고 대사 쳤는데 알고 보니 한 페이지 통째로 건너뛰었더라고요.'],
  },
  night: {
    perfect: ['선생님, 아까 후렴 연결부가 아직 100%가 아니에요. 딱 30분만 더 봐 주실 수 있을까요?', '선생님, 클라이맥스 대사 끝처리가 아직 거칠어요. 딱 두 번만 더 봐 주실래요?'],
    ambition: ['다음 평가에서 1등 찍고 싶어요. 선생님 퇴근 늦어지셔도 괜찮으시면 저 좀 굴려 주세요.', '이번 배역 꼭 따내고 싶어요. 오늘 밤에라도 저 한 번만 제대로 봐 주세요.'],
    kind: ['퇴근하실 시간인데 정말 죄송해요… 혹시 바쁘지 않으시면 딱 한 번만 더 들어 주실 수 있을까요?', '선생님 피곤하실 텐데 염치없어요… 잠깐 시간 되시면 이 한 장면만 봐 주실래요?'],
    calm: ['오늘따라 감이 꽤 괜찮게 오는 날이라서요. 김 빠지기 전에 조금만 더 맞춰 볼래요?', '왠지 오늘 대사가 입에 착 붙는 날이에요. 감 떨어지기 전에 잠깐만 더 맞춰 주실래요?'],
    blunt: ['아직 부족합니다. 한 시간만 더 봐 주시면 감사하겠습니다.', '감정이 아직 안 잡혔습니다. 한 장면만 더 봐 주십시오.'],
    cool: ['혼자 해도 되긴 하는데, 선생님 귀로 한 번 확인받는 게 빠를 것 같아서요. 시간 되세요?', '혼자 대사 쳐 봐도 답이 안 나오네요. 선생님 눈으로 한 번만 짚어 주실래요?'],
    leader: ['제가 먼저 흔들리지 않아야 팀원들도 따라오니까요. 오늘 꼭 끝내고 가고 싶습니다.', '상대역이랑 호흡 맞추려면 제 몫부터 완벽해야 해요. 오늘 안에 꼭 잡아 두고 싶어요.'],
    prank: ['선생님, 야식 대신 제 열정 한 그릇 드실래요? 딱 한 곡만 더 봐 주세요!', '선생님, 퇴근길에 명연기 한 편 무료 관람하고 가세요! 딱 한 씬만 더요!'],
    chatty: ['아까 가르쳐 주신 거 혼자 해 보다가 여기서 또 막혔는데, 이 부분 호흡을 길게 뺄지 끊을지 봐 주세요!', '이 대사에서 화를 내야 할지 참아야 할지 고민하다가 세 가지 버전 다 준비해 왔는데 다 봐 주세요!'],
    quirky: ['밤이 되니까 제 목소리가 갑자기 우주까지 닿을 것 같아요. 지금 들어 보셔야 해요!', '밤공기 마시니까 이 인물이 갑자기 제 귀에 말을 거는 것 같아요. 지금 연기해 볼게요!'],
    sensitive: ['내일까지 이 부분 못 고치면 계속 불안해서 잠 못 잘 것 같아요. 한 번만 더 확인해 주세요.', '이 대사 톤이 계속 신경 쓰여서 집에 가도 못 잘 것 같아요. 잠깐만 봐 주실 수 있나요?'],
    clumsy: ['선생님, 저 아까 분명히 외웠는데 방금 또 까먹었어요… 돌아가기 전에 한 번만 더 맞춰 주세요!', '선생님, 저 감정 잡는 법 알 것 같았는데 문 나서니까 바로 잊어버렸어요. 한 번만 더요!'],
  },
};
// 숨은 재능: 지금 가르치는 특기보다 한계가 훨씬 높은데 커리큘럼에 거의 없는 특기 (매니저가 짠 사람만). 연기만 배우는 회사는 한계가 높고 아직 덜 자란 사람
function tqHid(s, t, o) {
  const k = stK(t), S = o.r.sk; if (!o.tr) return null;
  if (k === 'acting') return S[k][1] >= 60 && S[k][1] - S[k][0] >= 25 ? k : null;
  if (!o.r.cu) return null; const L = tpAgKs(o.r).filter(z => z && z !== k && S[z] && S[z][1] >= 55 && S[z][1] - S[k][1] >= 10 && S[z][1] - S[z][0] >= 15 && cuN(o.r.cu, z) <= 1);
  return L.sort((a, b) => S[b][1] - S[a][1])[0] || null;
}
function tqEv(s, t, n) {
  if (t.te == null) t.te = s.t + U.int(1, 3);
  if (!n || s.t < t.te || s.queue.some(q => /^tq_(slump|night|clash|hid|bye)$/.test(q.id))) return;
  const j = stJ(t), C = [], M = cuWMc(s, AG[t.ag]);
  for (const id of t.students) {
    const o = acStu(s, t, id); if (!o || !s.people[id]) continue; const h = tqHid(s, t, o), f = cuStuFit(s, t, id, M);
    if (o.tr && (t.hb || []).includes(id)) C.push([3, 'tq_slump', id]);
    if (o.tr || o.vt) C.push([1.2, 'tq_night', id]);
    if (f != null && f >= 3) C.push([2.5, 'tq_clash', id]);
    if (h) C.push([2, 'tq_hid', id, h]);
  }
  //   지난번과 같은 종류뿐이면 반년을 더 쉰다
  const N = C.filter(c => c[1] !== t.tl), L = N.length || s.t < t.te + 6 ? N : C; if (!L.length) return;
  //   종류를 먼저 고르고 그 안에서 사람을 (제자가 많다고 한 종류만 오지 않게)
  const K = {}; for (const c of L) (K[c[1]] = K[c[1]] || []).push(c); const w = U.wpick(Object.keys(K), x => K[x][0][0]), c = U.pick(K[w]);
  t.te = s.t + U.int(TQ.ev[0], TQ.ev[1]); t.tl = w; queueEv(s, w, 0, { j, id: c[2], k2: c[3] });
}
function tqOk(s, d) { return trackOn(s, d.j) && !!s.people[d.id] && s.tracks[d.j].students.includes(d.id) && !!acStu(s, s.tracks[d.j], d.id); }
function tqUp(s, d, b, k) { const t = s.tracks[d.j], x = s.people[d.id], o = acStu(s, t, d.id); if (!o) return; if (k && k !== o.k && o.r.sk[k]) { const P = mktBP(s, o.r); P.by = o.r.by; wGrow(s, o.r.sk[k], k, b, 1, P); acStuSync(s, x, o); } else acStuUp(s, x, o, b); }
function tqSay(s, d, w) { const x = s.people[d.id], L = TQ_SAY[w][x.trait] || TQ_SAY[w].kind, h = tqHead(s, AG[s.tracks[d.j].ag] || {}, 'me', { j: d.j, t: s.tracks[d.j] }); return L[d.j === 'acttrainer' ? 1 : 0].replace('{팀장}님', h && h.id !== 'me' ? `${tqNm(s, h.id)} 팀장님` : '선생님'); }
const TQ_SOFT = ['kind', 'sensitive', 'calm', 'clumsy', 'chatty', 'quirky'];
E({
  id: 'tq_slump', cat: '레슨', title: '보류된 제자', tag: 'career', bg: 'practice', cond: tqOk,
  text: (s, d) => { const n = s.people[d.id].name; return `${d.j === 'acttrainer' ? `불 꺼진 연습실 구석에 월말평가에서 보류된 ${josa(n, '이가')} 대본을 덮어 둔 채 앉아 있다.` : `퇴근길에 불 켜진 연습실을 들여다보니, 월말평가에서 보류된 ${josa(n, '이가')} 거울 앞에 앉아 있다.`}\n\n"${tqSay(s, d, 'slump')}"`; },
  ch(s, d) {
    const x = s.people[d.id], n = x.name, soft = TQ_SOFT.includes(x.trait), act = d.j === 'acttrainer';
    return [
      { t: '잘하는 점을 짚으며 다독인다', f: s => { bond(s, x, soft ? 11 : 6); return act ? `${josa(n, '이가')} 굳었던 어깨를 풀고 다시 대본을 펼쳤다.` : `${n}의 표정이 한결 풀렸다.`; } },
      { t: '부족한 부분을 짚고 바로 맞춰 본다', f: s => { tqUp(s, d, soft ? 2.5 : 4.5); bond(s, x, soft ? -1 : 3); return (act ? `${josa(n, '과와')} 막혔던 장면을 다시 맞춰 봤다.` : `${josa(n, '과와')} 흔들린 구간을 다시 맞췄다.`) + fx(s, { stress: 3 }); } },
      { t: '오늘은 쉬고 내일 다시 보자고 한다', f: s => { bond(s, x, 2); return `${josa(n, '이가')} 고개를 끄덕이며 짐을 챙겼다.`; } },
    ];
  },
});
E({
  id: 'tq_night', cat: '레슨', title: '밤 특훈 부탁', tag: 'career', bg: 'practice', cond: tqOk,
  text: (s, d) => { const n = s.people[d.id].name; return `${d.j === 'acttrainer' ? `일과를 마치고 나가려는데 ${josa(n, '이가')} 대본을 품에 안고 따라 나왔다.` : `수업을 마치고 정리하는데 ${josa(n, '이가')} 연습실 문 앞에서 기다리고 있다.`}\n\n"${tqSay(s, d, 'night')}"`; },
  ch(s, d) {
    const x = s.people[d.id], n = x.name, act = d.j === 'acttrainer';
    return [
      { t: '한 시간만 더 봐 준다', f: s => { tqUp(s, d, 4); bond(s, x, 6); teach(s, me(s), 1.5); return (act ? `${josa(n, '과와')} 대본이 닳도록 장면을 다듬었다.` : `${josa(n, '과와')} 늦게까지 집중해서 맞췄다.`) + fx(s, { stress: 4 }); } },
      { t: '혼자 연습할 요령만 짚어 준다', f: s => { tqUp(s, d, 1.5); bond(s, x, 2); return act ? `${n}의 대본에 감정이 바뀌는 자리를 표시해 주었다.` : `${n}에게 핵심 연습법을 적어 주었다.`; } },
      { t: '컨디션이 먼저라며 돌려보낸다', f: () => `${josa(n, '이가')} 아쉬운 얼굴로 돌아갔다.` },
    ];
  },
});
// 같은 분야의 다른 트레이너 가운데 그 연습생과 가장 잘 맞는 사람 (매니저가 짜는 회사만)
function tqSwap(s, d) { const t = s.tracks[d.j], a = AG[t.ag], o = acStu(s, t, d.id), k = stK(t); if (!o || !o.r.ta || o.r.ta[k] !== 'me' || !cuMeMgr(s, a, d.id)) return null; const e = { id: d.id, tr: o.r.tr }; return (cuWTr(s, a, [k])[k] || []).filter(x => x.id !== 'me').sort((x, y) => cuPair(s, e, x, (o.r.tdm || {})[x.id]) - cuPair(s, e, y, (o.r.tdm || {})[y.id]) || y.tl - x.tl)[0] || null; }
E({
  id: 'tq_clash', cat: '레슨', title: '어긋난 레슨', tag: 'career', bg: 'practice', cond: tqOk,
  text: (s, d) => { const n = s.people[d.id].name, f = cuStuFit(s, s.tracks[d.j], d.id); return `${d.j === 'acttrainer' ? `장면 연습 도중 ${josa(n, '이가')} 대본을 내려놓으며 굳은 얼굴로 말했다.\n\n"선생님 말씀대로만 하면 대사가 전부 남의 말처럼 들려요."` : `레슨 도중 ${josa(n, '이가')} 굳은 표정으로 멈춰 섰다.\n\n"선생님, 계속 틀렸다고만 하시니까 어떻게 해야 할지 모르겠어요."`}${f != null && f >= 0 ? `\n\n상성: ${CU.fn[f]}` : ''}`; },
  ch(s, d) {
    const x = s.people[d.id], n = x.name, b = tqSwap(s, d), m = b && cuMeMgr(s, AG[s.tracks[d.j].ag], d.id), pe = U.clamp(0.2 + 0.7 * Math.pow(eduLv(me(s)) / 100, 1.3), 0.2, 0.9);
    return [
      { t: `${josa(n, '이가')} 편한 방식으로 설명을 바꾼다`, f: s => { bond(s, x, 12); return `${n}의 눈높이에 맞춰 다시 풀어 주니 표정이 풀렸다.` + fx(s, { stress: 3 }); } },
      { t: '왜 이 기본기가 필요한지 차분히 설득한다', h: `통할 가능성 ${fmtPct(pe)}`, f: s => { if (U.chance(pe)) { tqUp(s, d, 4); bond(s, x, 4); return `${josa(n, '이가')} 납득하고 다시 따라왔다.`; } bond(s, x, -4); return `${josa(n, '이가')} 입을 다문 채 고개만 숙였다.`; } },
      m ? { t: `트레이닝 매니저 ${m.name}에게 담당을 바꾸자고 한다`, h: `${SKILLS[stK(s.tracks[d.j])].n} 트레이너 ${tqNm(s, b.id)}`, f: s => { const t = s.tracks[d.j], o = acStu(s, t, d.id); if (o && o.r.ta) { o.r.ta[stK(t)] = b.id; TP_LN = null; t.students = t.students.filter(id => id !== d.id); if (x.rel === '제자') x.rel = '지인'; } bond(s, x, 1); return `${josa(m.name, '이가')} ${n}의 담당을 ${josa(tqNm(s, b.id), '으로')} 바꿨다.`; } } : null,
    ].filter(Boolean);
  },
});
E({
  id: 'tq_hid', cat: '레슨', title: '숨은 재능', tag: 'career', bg: 'practice',
  cond: (s, d) => tqOk(s, d) && !!d.k2 && !!acStu(s, s.tracks[d.j], d.id).r.sk[d.k2],
  text(s, d) {
    const n = s.people[d.id].name, k = SKILLS[stK(s.tracks[d.j])].n, z = SKILLS[d.k2].n;
    return d.j === 'acttrainer' ? `${josa(n, '과와')} 대본을 맞추다 보니, 평소와 다른 결의 배역에서 눈빛이 확 달라진다.\n\n"선생님, 저 이런 인물 연기할 때가 제일 재밌어요."` : `${n}에게 ${josa(k, '을를')} 가르치다 보니 ${z} 감각이 유독 돋보인다.\n\n"선생님, 저 사실 ${z} 연습할 때가 제일 잘 풀려요."`;
  },
  ch(s, d) {
    const x = s.people[d.id], n = x.name, act = d.j === 'acttrainer', t = s.tracks[d.j], m = act ? null : cuMeMgr(s, AG[t.ag], d.id), sc = tqSc(s, 'me'), p = m ? U.clamp(0.25 + 0.4 * Math.pow(sc / 100, 1.4) + 0.3 * Math.pow(U.clamp(((m.aff || 0) - 40) / 60, 0, 1), 1.5), 0.1, 0.9) : 0;
    return [
      m ? { t: `트레이닝 매니저 ${m.name}에게 ${josa(SKILLS[d.k2].n, '을를')} 늘리자고 한다`, h: `받아들여질 가능성 ${fmtPct(p)}`, f: s => {
        const o = acStu(s, t, d.id); if (!o || !o.r.cu || !U.chance(p)) { bond(s, m, -1); return `${josa(m.name, '은는')} 지금 과정이 먼저라며 고개를 저었다.`; }
        const c = o.r.cu.slice(), ks = tpAgKs(o.r), y = [...new Set(c)].filter(z => z !== d.k2).sort((a, b) => cuN(c, b) - cuN(c, a) || o.r.sk[a][1] - o.r.sk[b][1])[0]; if (y) { c[c.indexOf(y)] = d.k2; o.r.cu = c.sort((a, b) => ks.indexOf(a) - ks.indexOf(b)); cuWOne(s, AG[t.ag], s.tp.L.filter(r => r.ag === t.ag), true); TP_LN = null; }
        const g = empRep(s, d.j, t, 1); if (has(me(s), 'scout')) practice(s, me(s), 'scout', 1); bond(s, x, 6); return `${josa(m.name, '이가')} ${n}의 커리큘럼을 고쳤다. (${cuSlotTx(o.r.cu)}) (올해 실적 ${rvG(g)})`;
      } } : null,
      act ? { t: '찾아낸 결에 맞춰 집중해서 가르친다', f: s => { tqUp(s, d, 4.5); bond(s, x, 5); if (has(me(s), 'scout')) practice(s, me(s), 'scout', 1); return `${n}의 숨은 강점을 살려 연기 폭을 넓혔다.` + fx(s, { stress: 3 }); } } : m ? null : { t: `${josa(SKILLS[d.k2].n, '을를')} 따로 봐 준다`, f: s => { tqUp(s, d, 4, d.k2); bond(s, x, 5); return `${josa(n, '과와')} ${josa(SKILLS[d.k2].n, '을를')} 따로 맞춰 봤다.` + fx(s, { stress: 3 }); } },
      { t: '지금 맡은 기본기부터 끝까지 잡게 한다', f: s => { tqUp(s, d, 2); return `${josa(n, '이가')} 흔들리지 않고 기본기에 집중했다.`; } },
    ].filter(Boolean);
  },
});
// 데뷔하거나 떠나는 제자의 인사 (그 일이 있는 달에 따로 — actteam.js acStuSee · acStuMonth). d { j, id, how 'deb' · 'quit', gn 그룹 이름 (솔로 · 배우면 ''), n 함께 데뷔한 다른 제자들, g 올해 실적 }
function tqBye(s, t, L) {
  if (!L.length) return; const j = stJ(t), A = L.filter(e => e.how === 'deb').sort((a, b) => b.g - a.g), e = A[0] || L.find(e => (s.t - (s.people[e.id].trSince || s.t)) >= 6);
  if (e && !s.army && !hasQ(s, 'tq_bye')) { e.n = A.filter(z => z !== e && z.gn && z.gn === e.gn).map(z => s.people[z.id].name); e.g = A.reduce((a, z) => a + (z === e || e.n.includes(s.people[z.id].name) ? z.g : 0), 0); queueEv(s, 'tq_bye', 0, Object.assign({ j }, e)); }
  for (const z of L) { if (e && (z === e || e.n && e.n.includes(s.people[z.id].name))) continue; const x = s.people[z.id]; addLog(s, z.how === 'deb' ? `가르친 ${josa(x.name, '이가')} ${tqAs(t, z)} 데뷔했다. (올해 실적 ${rvG(z.g)})` : `가르치던 ${josa(x.name, '이가')} 데뷔하지 못하고 ${josa(t.agN, '을를')} 떠났다.`, z.how === 'deb' ? 'good' : 'career'); }
}
function tqAs(t, z) { return stK(t) === 'acting' ? `${t.agN}의 신인 배우로` : z.gn ? `「${z.gn}」의 멤버로` : '솔로 가수로'; }
E({
  id: 'tq_bye', cat: '레슨', tag: 'career', bg: 'practice', title: (s, d) => d.how === 'deb' ? '제자의 데뷔' : '떠나는 제자', cond: (s, d) => !!s.people[d.id] && s.people[d.id].alive !== false && !!s.tracks[d.j],
  text(s, d) {
    const n = s.people[d.id].name, act = d.j === 'acttrainer', w = d.n && d.n.length ? `\n\n함께 데뷔한 제자: ${d.n.join(', ')}` : '';
    if (d.how !== 'deb') return act ? `소속사를 떠나게 된 ${josa(n, '이가')} 조용히 인사를 건넸다.\n\n"선생님, 연기 연습생 생활은 여기까지 하려고요. 그동안 부족한 저 챙겨 주셔서 감사했습니다."` : `짐을 챙긴 ${josa(n, '이가')} 마지막으로 연습실에 들렀다.\n\n"선생님, 저 이제 연습생 그만두려고요. 데뷔는 못 했지만 선생님께 배운 시간은 잊지 않을게요."`;
    return (act ? `${josa(n, '이가')} 환한 얼굴로 연습실에 찾아왔다.\n\n"선생님, 저 ${tqAs(s.tracks[d.j], d)} 데뷔해요! 같이 대본 붙들고 연습한 덕분에 여기까지 왔어요."` : `데뷔가 정해진 ${josa(n, '이가')} 연습실 문을 두드렸다.\n\n"선생님, 저 ${tqAs(s.tracks[d.j], d)} 데뷔하게 됐어요. 끝까지 잡아 주셔서 정말 감사합니다."`) + w + `\n\n올해 실적 ${rvG(d.g)}`;
  },
  ch(s, d) {
    const x = s.people[d.id], n = x.name;
    return d.how === 'deb' ? [
      { t: '진심으로 축하하며 현장에서 또 보자고 한다', f: s => { bond(s, x, 10); return `가르친 ${josa(n, '이가')} 데뷔했다. (올해 실적 ${rvG(d.g)})` + fx(s, { stress: -5 }); } },
      { t: '데뷔한 뒤에도 흔들리지 말라고 조언한다', f: s => { bond(s, x, 5); const r = s.w.P[d.id], k = stK(s.tracks[d.j]); if (r && r.sk && r.sk[k]) { const P = mktBP(s, r); P.by = r.by; wGrow(s, r.sk[k], k, 3, 1, P); wRealSk(s, x, r); } return `가르친 ${josa(n, '이가')} 데뷔했다. (올해 실적 ${rvG(d.g)})`; } },
    ] : [
      { t: '수고했다며 앞으로의 길을 응원한다', f: s => { bond(s, x, 6); return `${josa(n, '이가')} 눈시울을 붉히며 인사하고 떠났다.`; } },
      { t: '언제든 다시 하고 싶으면 연락하라고 한다', f: s => { bond(s, x, 10); return `${josa(n, '이가')} 꼭 연락드리겠다며 떠났다.` + fx(s, { stress: -2 }); } },
    ];
  },
});

// ═══════ 컴백 코칭 · 배역 코칭 ═══════
// 앨범에 들어가는 트레이너 몫 (완성도): 그 가수에게 맞는 분야 트레이너의 지도력이 같은 크기 회사의 평균보다 높은 만큼 (평균이면 0 — 예전과 같다). 소속 없는 가수 · 레이블은 0
//   세계 앨범 walbum.js waPick · 내 회사 company.js coAlbGo · 플레이어 앨범 album.js albNpc · music.js myAlbGo가 이 함수를 부른다
const TQ_F = { idolg: ['vocal', 'dance', 'rap'], solo: ['vocal', 'dance'], band: ['vocal'] };
const TQ_K = { k: 0.02, max: 0.6, cd: 4, ok: 3, no: -1.5, ez: 0.5, bs: [0.8, 1.2], p: [0.25, 0.6, 1.6], pay: [1, 0.6, 0.35, 0.1] };
//   밴드는 보컬 · 악기 트레이너 가운데 가장 잘 가르치는 사람 (세계 회사에는 악기 트레이너가 없다 — 플레이어 · 내 회사만)
function tqTeachW(s, a, f) { const K = TQ_F[f] || TQ_F.solo; if (f === 'band') { const r = tpTrAt(s, a.id, 'vocal'); return Math.max(r ? tpTeach(r, 'vocal') : 0, ...['vocal'].concat(TR_INST).map(k => wcoMeTr(s, a.id, k) ? teachLv(me(s), k) : 0)); } return K.reduce((n, k) => { const r = tpTrAt(s, a.id, k), m = wcoMeTr(s, a.id, k); return n + Math.max(r ? tpTeach(r, k) : 0, m ? teachLv(me(s), k) : 0); }, 0) / K.length; }
function tqAlbM(s, tier, f) { tqMean(s, {}); const A = TQ_C.A, k = f + tier; if (A[k] == null) { const V = tpAgs(s).filter(a => a.mkt === 'kr' && a.tier === tier).map(a => tqTeachW(s, a, f)); A[k] = V.length ? V.reduce((p, v) => p + v, 0) / V.length : -1; } return A[k]; }
function tqAlbX(v, m) { return m < 0 ? 0 : Math.round(U.clamp((v - m) * TQ_K.k, -TQ_K.max, TQ_K.max) * 100) / 100; }
function tqAlb(s, id, f) { const a = AG[id]; return a && a.kind === 'music' && (a.mkt || 'kr') === 'kr' && wOn(s) && tpOn(s) ? tqAlbX(tqTeachW(s, a, f), tqAlbM(s, a.tier, f)) : 0; }
function tqAlbCo(s, t, g) { if (coGF(g) !== 'music' || !wOn(s) || !tpOn(s)) return 0; const f = g.kind === 'band' ? 'band' : g.solo ? 'solo' : 'idolg', K = TQ_F[f], D = coStaff(s, 'trainer', 'music'); if (!D.length) return 0; if (f === 'band') return tqAlbX(D.reduce((b, x) => x.co.k === 'vocal' || TR_INST.includes(x.co.k) ? Math.max(b, teachLv(x, x.co.k)) : b, 0), tqAlbM(s, coTier(t, 'music'), f)); return tqAlbX(K.reduce((n, k) => n + D.reduce((b, x) => x.co.k === k ? Math.max(b, teachLv(x, k)) : b, 0), 0) / K.length, tqAlbM(s, coTier(t, 'music'), f)); }
// 달마다 (actteam.js acStuMonth): 선임 트레이너부터. 연습 달에 들어간 소속 가수의 앨범 · 촬영을 시작한 소속 배우의 주연 작품 하나 (한 앨범 · 한 작품에 한 번만 묻는다 — cq 표시)
function tqCb(s, t, n) {
  tqCbOut(s, t); if (!n || !(t.jr || t.lead) || t.hd || t.cb || t.cbT > s.t || hasQ(s, 'tq_cb')) return;
  const k = stK(t), act = k === 'acting', L = [];
  if (act && AG[t.ag] && AG[t.ag].kind === 'actor') { const F = pvFilm(s); for (const m of npcList(s, 'actor')) { const v = m.ag === t.agN && F[m.id]; if (v && !v.cq && s.t - v.t0 <= 2 && v.c.some(c => c[2] === m.id && c[1])) L.push([m, v]); } }
  else if (!act) for (const f of ['idolg', 'solo', 'band']) if (TQ_F[f].includes(k) || f === 'band' && TR_INST.includes(k)) for (const m of npcList(s, f)) { const A = m.alb, S = A && albSz(A.sz).st; if (m.ag === t.agN && A && A.sg && !A.cq && A.rel - s.t > S[2] && A.rel - s.t <= S[2] + S[1]) L.push([m, A]); }
  if (!L.length) return; const [m, A] = U.pick(L); A.cq = 1; queueEv(s, 'tq_cb', 0, { j: stJ(t), n: m.id, a: A.id, w: act ? A.n : '' });
}
function tqCbG(s, d) { const m = npcBy(s, d.n), t = s.tracks[d.j]; if (!m || !t || t.st !== 'active') return null; const A = d.w ? ((s.w.mk || {}).V || []).find(v => v.id === d.a && !v.o) : m.alb && m.alb.id === d.a && m.alb.sg ? m.alb : null; return A ? { m, t, A } : null; }
E({
  id: 'tq_cb', cat: '레슨', tag: 'career', bg: 'practice', title: (s, d) => d.w ? '배역 코칭' : '컴백 코칭', cond: (s, d) => !!tqCbG(s, d),
  text(s, d) {
    const { m, A, t } = tqCbG(s, d), h = tqHead(s, AG[t.ag], 'me', { j: d.j, t }), n = h && h.id !== 'me' ? tqNm(s, h.id) : '';
    return d.w ? `소속 배우 ${josa(m.n, '이가')} 밑줄 친 대본을 들고 연습실로 찾아왔다.\n\n"선생님, 「${d.w}」 배역이 커서요. 촬영에 맞춰 코칭 좀 부탁드려도 될까요?"`
      : `${n ? `트레이닝 팀장 ${josa(n, '이가')}` : `${t.agN} 스태프가`} 연습실로 찾아와 다가올 컴백 일정을 꺼냈다.\n\n"${josa(m.n, '이가')} ${albSzName(A.sz)} 연습에 들어가는데, 이번 컴백 코칭을 맡아 주실 수 있을까요?"\n\n${NPC_F[m.f].n} 「${m.n}」 · ${albSzName(A.sz)} · ${A.c} 컨셉`;
  },
  ch(s, d) {
    const act = !!d.w, k = act ? 'acting' : stK(s.tracks[d.j]), Q = TQ_K, u = U.clamp(teachLv(me(s), k) / 100, 0, 1), p = Q.p[0] + Q.p[1] * Math.pow(u, Q.p[2]);
    const go = (w, x, st, tx, bn) => s => {
      const g = tqCbG(s, d); if (!g) return '일정이 바뀌어 코칭은 없던 일이 됐다.'; const { m, A, t } = g;
      if (act) A.pq = (A.pq || 0) + x; else { A.sg[0][3] = Math.round(U.clamp(A.sg[0][3] + x, 1, 97)); A.dq = Math.round(((A.dq || 0) + x * WAL.k) * 100) / 100; } // 세계 앨범의 타이틀 힘은 완성도 차이 × WAL.k (walbum.js waPick)
      t.cb = { n: m.id, nm: m.n, a: d.a, w: d.w || '', y: w, x }; t.cbT = s.t + Q.cd; teach(s, me(s), 1.5);
      for (const id of m.pi || []) if (s.people[id] && s.people[id].alive !== false) bond(s, s.people[id], bn);
      return tx(m.n) + fx(s, { stress: st });
    };
    return [
      { t: act ? '기본기 안정 — 발성과 대사 호흡을 단단히 잡는다' : '기본기 안정 — 라이브와 합을 단단히 다진다', f: go('b', Q.bs[0] + Q.bs[1] * u, 3, n => act ? `${n}의 발성과 대사 톤을 다져 나갔다.` : `${n}의 기본기를 다지는 코칭을 시작했다.`, 3) },
      { t: act ? '새로운 해석 — 인물의 감정선을 과감히 비튼다' : '새 컨셉 도전 — 표현과 톤을 과감히 바꾼다', h: `살아날 가능성 ${fmtPct(p)}`, f: s => { const ok = U.chance(p); return go(ok ? 'c' : 'x', ok ? Q.ok : Q.no, 5, n => ok ? (act ? `${josa(n, '과와')} 틀을 깨는 감정선을 만들어 냈다.` : `${n}의 무대에 새 컨셉이 제대로 살아났다.`) : act ? `${josa(n, '은는')} 새 해석을 끝내 어색해했다.` : `${josa(n, '은는')} 새 컨셉을 끝내 어색해했다.`, 3)(s); } },
      { t: act ? '컨디션 안배 — 핵심 장면만 추려 맞춘다' : '컨디션 안배 — 무리하지 않게 완급을 조절한다', f: go('e', Q.ez, 1, n => act ? `${josa(n, '과와')} 핵심 장면만 추려 맞췄다.` : `${n}의 컨디션에 맞춰 연습 일정을 짰다.`, 7) },
      { t: act ? '일정이 빠듯해 사양한다' : '맡은 제자들 수업이 바빠 사양한다', no: 1, f: () => '코칭을 정중히 사양했다.' },
    ];
  },
});
// 성적이 나온 뒤 (앨범은 첫 달 차트까지 · 작품은 공개한 뒤). 접힌 앨범이면 기록 한 줄로 끝낸다
function tqCbOut(s, t) {
  const c = t.cb; if (!c || hasQ(s, 'tq_cbres')) return; const m = npcBy(s, c.n);
  if (c.w) {
    const v = ((s.w.mk || {}).V || []).find(v => v.id === c.a); if (v && !v.o) return; delete t.cb; if (!v) return;
    const L = s.w.mk.V.filter(x => x.o && x.id !== v.id && x.k === v.k && x.sc != null), avg = L.length ? L.reduce((a, x) => a + x.sc, 0) / L.length : 55, z = (v.sc - avg) / 10; queueEv(s, 'tq_cbres', 0, { j: stJ(t), nm: c.nm, w: c.w, r: z >= 0.7 ? 2 : z >= -0.5 ? 1 : 0, pt: v.sc >= MKV.big ? 1 : v.sc >= MKV.hit ? 2 : z >= -0.5 ? 4 : 0, sc: v.sc }); return;
  }
  const D = m && (m.disc || []).find(x => x.id === c.a);
  if (!D) { if (m && m.alb && m.alb.id === c.a) return; delete t.cb; addLog(s, `코칭하던 ${c.nm}의 앨범이 접혔다.`, 'career'); return; }
  const mo = ldCal(s) - (D.y * 12 + D.m - 1), rk = x => (x.s || []).reduce((a, e) => e[4] && (!a || e[4] < a) ? e[4] : a, 0), r = rk(D); if (mo < 1 || !r && mo < 2) return;
  delete t.cb; const P = m.disc.filter(x => x !== D && x.y * 12 + x.m < D.y * 12 + D.m).slice(-3).map(x => Math.log2(rk(x) || 200)), lg = Math.log2(r || 200), z = P.length ? P.reduce((a, v) => a + v, 0) / P.length - lg : r && r <= 30 ? 1 : 0;
  queueEv(s, 'tq_cbres', 0, { j: stJ(t), nm: c.nm, ti: D.s[0][0], z: D.z, rk: r, r: z >= 0.8 ? 2 : z >= -0.7 ? 1 : 0, pt: !r ? 0 : r <= 1 ? 1 : r <= 10 ? 2 : r <= 30 ? 3 : r <= 100 ? 4 : 0 });
}
E({
  id: 'tq_cbres', cat: '레슨', tag: 'career', title: (s, d) => d.w ? '배역 코칭 결과' : '컴백 코칭 결과', keepPop: (s, d) => d.r !== 1, // 무난했으면 이달 소식 한 줄로
  cond: (s, d) => trackOn(s, d.j),
  init(s, d) { const t = s.tracks[d.j]; d.pay = d.pt && d.r ? Math.round(t.sal * TQ_K.pay[d.pt - 1] / 1e4) * 1e4 : 0; if (d.pay) earn(s, d.pay, '코칭 성과급'); d.g = empRep(s, d.j, t, [-1, 0.5, 1.5][d.r]); },
  text(s, d) {
    const w = d.w ? `「${d.w}」` : `${albSzName(d.z)} 「${d.ti}」`, A = d.w
      ? [`${w} 속 ${d.nm}의 연기가 아쉽다는 평이 나왔다.\n\n"죄송해요, 선생님. 현장에서 좀 흔들렸어요."`, `${w}에서 ${josa(d.nm, '이가')} 제 몫을 무난히 해냈다.`, `${w} 속 ${d.nm}의 연기가 좋은 평을 받았다.\n\n"선생님 덕분에 제일 어려운 장면이 제일 잘 나왔어요!"`]
      : [`${d.nm}의 ${josa(w, '이가')} 기대만큼 힘을 쓰지 못했다.`, `${d.nm}의 ${w} 활동이 무난히 막을 올렸다.`, `${d.nm}의 ${josa(w, '이가')} 좋은 반응을 얻었다.\n\n"선생님 코칭 덕분에 무대가 훨씬 잘 풀렸어요!"`];
    return `${A[d.r]}\n\n${[d.w ? `작품 점수 ${d.sc}` : d.rk ? `차트 최고 ${d.rk}위` : '차트 밖', d.pay ? `성과급 ${fmtWon(d.pay)}` : '', `올해 실적 ${rvG(d.g)}`].filter(Boolean).join(' · ')}`;
  },
  ch: (s, d) => [{ t: '확인', f: () => `${d.nm}의 ${d.w ? `「${d.w}」 배역` : `「${d.ti}」 컴백`} 코칭을 마쳤다. (${d.pay ? `성과급 ${fmtWon(d.pay)} · ` : ''}올해 실적 ${rvG(d.g)})` }],
});
// 백과사전 (ui.js dxBox — 커리큘럼 절 뒤)
const TQ_SD = [
  ['월말평가', '기획사와 배우 소속사는 달마다 연습생을 평가한다. 트레이너가 맡은 연습생의 절반까지 (적어도 한 명) 추천하고, 트레이닝 팀장이 통과시키거나 보류한다. 여러 트레이너에게 겹쳐 추천받으면 통과하기 쉽다. 트레이닝 팀장이 없는 회사에서는 추천이 그대로 통과가 된다. 스카우트가 높은 트레이너와 팀장일수록 실력을 정확히 본다'],
  ['통과 기록', '최근 1년 동안 통과한 횟수다. 같은 회사 연습생보다 많이 통과하면 데뷔 멤버와 데뷔조에 먼저 뽑히고, 1년 반이 넘도록 통과하지 못하면 회사를 떠나기 쉽다. 플레이어의 회사에서는 연습생 탭과 데뷔조를 짜는 창에 나온다'],
  ['추천하기', '플레이어가 트레이너면 석 달마다 추천할 사람을 고른다. 나머지 달은 플레이어의 스카우트대로 저절로 추천된다. 추천이 통과하면 스카우트와 올해 실적이 오르고, 보류되면 실적이 조금 내려간다. 트레이닝 팀장이면 같은 창에서 팀원들이 올린 추천까지 심사한다. 이미 데뷔한 제자는 통과하면 솔로 파트나 커버 영상, 작품으로 이름을 조금 알린다'],
  ['컴백 코칭 · 배역 코칭', '선임 트레이너부터 맡는다. 소속 가수가 앨범 연습에 들어가거나 소속 배우가 주연 작품을 찍기 시작하면 요청이 온다. 고른 방향대로 그 앨범의 완성도나 작품의 점수가 달라지고, 성적이 나오면 성과급과 올해 실적을 받는다. 회사 앨범에는 그 회사 트레이너들의 가르치는 실력도 조금 들어간다'],
];
