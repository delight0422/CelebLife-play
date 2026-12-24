'use strict';
// ───── v409 (14-8): 학교의 자리 (기획-v409.md) — 담임 · 학과장 · 교감 · 교장 · 교육 실적 ─────
// 사용자 (세계-교육-개편-기획서.txt 13장): 과목 교사 → 담임 → 학과장 → 교감 → 교장. "교장 임기는 4년이고 연임은 한 번까지다. 한 학교법인에서 최대 8년"
//   2026-12-24: "모든 학교에 둔다" — 24곳 모두 실제 사람으로
// 학교 기록 (s.w.S[id] — school.js):
//   pr 교장 [번호, 시작한 해, 그때 명성, 1 연임] · vp 교감 번호 · dh 학과장 { 학과: [번호, 시작한 해] } · hr 담임 { 입학한 해: [1반 담임 번호, 2반 …] } (지금 1~3학년과 졸업한 지 TC.hy년 — 졸업생이 데뷔하면 그때 담임의 실적)
//   담임은 반을 졸업할 때까지 이어 맡는다 (반 번호가 3년 그대로라 — school.js schEnter)
// 사람 기록 (s.w.P): sct · sck · scy 그대로. 교감 · 교장은 과목 자리 (sc.T)에 없고 sck는 가르치던 과목, scy는 그 자리를 맡은 해
//   지난 일 th의 학교 줄 [시작, 끝, 학교 이름, 과목, 학교 id]에 여섯째 칸 — 4 교감 · 5 교장 (선생님은 다섯 칸 그대로)
//   te 교육 실적 [가르친 학생, 대회 상, 연습생이 된 학생, 데뷔한 제자, 학년 말 평가 0~100, 3월에 맡은 학생들의 특기 합 × 10, 그 수, 학과장으로 일한 햇수, 이번 해 점수]
// 세계: s.w.tcv 자리를 처음 정했다 · s.w.tch 담임을 정한 학년도
// 차례: 2월 졸업 앞에 학년 말 평가 (tcEval) → 3월 schTeachY: 떠난 선생님 정리 → 교장 · 교감 (tcPosts) → 빈 과목 채우기 → 학과장 (tcHeads) → 반 나누기 (schEnter) → 담임 · 3월 특기 재기 (tcHomes)
//   난수는 모두 npcSeeded (세계 번호 · 해) — 게임 난수의 차례를 밀지 않는다
// TC: tm 교장 임기 · dt 학과장 임기 · hy 졸업한 반의 담임을 남기는 해 · y 바라는 교직 햇수 [담임, 학과장, 교감] · vd 교감이 되기 전 학과장 햇수 · vp 교장이 되기 전 교감 햇수
//   sc 자리 점수 [교직 1년, 그 끝, 가르치는 실력, 평가] · own 학교 안 교감 덤 · ex 교장 경력 덤 · low 햇수가 모자랄 때 · keep 하던 학과장 덤 · nz 운
//   re 연임 [바탕, 명성 1점, 아래, 위] · ag 처음 세계의 나이 { pr, vp } · ev 평가 [가운데, 표준편차 1, 실적 끝] · pt 실적 점수 [대회 상 다섯, 연습생, 데뷔]. 모두 첫 어림 — 14-11에서 맞춤
const TC = {
  tm: 4, dt: 3, hy: 20, y: [2, 8, 15], vd: 3, vp: 3,
  sc: [1, 30, 0.5, 0.4], own: 6, ex: 8, low: 15, keep: 5, nz: 4,
  re: [0.75, 0.05, 0.3, 0.95], ag: { pr: [52, 58], vp: [46, 56] }, last: 60,
  ev: [50, 12, 20], pt: [[10, 6, 4, 2, 1], 3, 8],
};
const TC_N = { 4: '교감', 5: '교장' };

// ── 읽기 ──
// 지금 학교에서 일하는 살아 있는 세계 사람 (진짜 사람이 된 선생님은 3월에 일이 끝난다 — schTeachY)
function tcLive(s, sc, id) { const r = id ? s.w.P[id] : null; return r && r.sct === sc.id && r.st !== 2 && !s.people[id] ? r : null; }
// 교직 햇수: 지난 학교 줄 + 지금
function tcYrs(s, r) { return (r.th || []).reduce((n, e) => n + (e.length >= 5 && e[2] !== '' && s.w.S[e[4]] ? Math.max(0, e[1] - e[0]) : 0), 0) + (r.sct ? Math.max(0, schYr(s) - r.scy) : 0); }
// 그 학교 (sid — 없으면 어디든)에서 교장으로 일한 햇수
function tcPrYrs(r, sid) { return (r.th || []).reduce((n, e) => n + (e[5] === 5 && (!sid || e[4] === sid) ? e[1] - e[0] : 0), 0); }
function tcTe(r) { return r.te = r.te || [0, 0, 0, 0, null, 0, 0, 0, 0]; }
// 자리를 고르는 점수 (햇수 · 가르치는 실력 · 학년 말 평가)
function tcScore(s, r) { return Math.min(TC.sc[1], tcYrs(s, r)) * TC.sc[0] + tpTeach(r, r.sck) * TC.sc[2] + (r.te && r.te[4] != null ? r.te[4] : TC.ev[0]) * TC.sc[3]; }
// 과목 선생님들 [기록 …] (한 사람은 한 과목)
function tcTL(s, sc) { const o = []; for (const k in sc.T) for (const i of sc.T[k]) { const r = tcLive(s, sc, i); if (r) o.push(r); } return o; }
// 그 학생 (h — 입학한 해 · 반)의 그 과목을 가르치는 선생님: 여럿이면 반을 나눠 맡는다 (학업은 세 학년의 반을 차례로, 실기는 입학한 해마다 하나씩 밀어서 — 반이 하나뿐인 학과도 돌아가며)
function tcOf(sc, k, h) { const L = sc.T[k]; return L && L.length && h[4] ? L[((k === 'study' ? h[2] % 3 * (tcClsN(sc) / 3) : h[2]) + h[4] - 1) % L.length] : null; }
// 그 학생의 담임 번호 (졸업한 뒤에도 — hs의 입학한 해 · 반)
function tcHrId(s, h) { const sc = h && schOn(s) ? s.w.S[h[0]] : null, L = sc && sc.hr && sc.hr[h[2]]; return L && h[4] ? L[h[4] - 1] || null : null; }
// 맡은 자리: { r 5 교장 · 4 교감 · 3 학과장 · 2 담임 · 0 없음, d 학과, g 학년, c 반 } — 학과장이 담임도 맡을 수 있다
function tcPost(s, r) {
  const sc = r && r.sct && schOn(s) ? s.w.S[r.sct] : null, o = { r: 0 };
  if (!sc) return o;
  if (sc.pr && sc.pr[0] === r.id) return { r: 5 };
  if (sc.vp === r.id) return { r: 4 };
  const y = schYr(s);
  for (let g = 1; g <= 3; g++) { const i = ((sc.hr || {})[y - g + 1] || []).indexOf(r.id); if (i >= 0) { o.r = 2; o.g = g; o.c = i + 1; break; } }
  for (const d in sc.dh || {}) if (sc.dh[d][0] === r.id) { o.r = 3; o.d = d; }
  return o;
}
// '선율예고 교장' · '선율예고 실용음악과 학과장 · 1학년 2반 담임 (보컬)' · '선율예고 2학년 3반 담임 (보컬)' · '선율예고 선생님 (보컬)'
function tcNow(s, r) {
  const sc = s.w.S[r.sct], p = tcPost(s, r), k = ` (${srSkN(r.sck)})`;
  const o = [p.r === 3 ? `${SCH_D[p.d].d.n} 학과장` : '', p.g ? `${p.g}학년 ${p.c}반 담임` : ''].filter(Boolean).join(' · ');
  return `${sc.n} ` + (p.r >= 4 ? TC_N[p.r] : (o || '선생님') + k);
}
// 교육 실적 한 줄 (없으면 빈 글)
function tcTeLine(r) { const e = r && r.te; return e ? [['가르친 학생', e[0], '명'], ['대회 상', e[1], '개'], ['연습생', e[2], '명'], ['데뷔한 제자', e[3], '명']].filter(x => x[1]).map(x => `${x[0]} ${x[1]}${x[2]}`).join(' · ') : ''; }

// ── 담임을 맡을 사람 수 ──
// 학교마다 반 수 (정원대로 — 학과마다 schNC, 세 학년)
function tcClsN(sc) { return 3 * SCH_TY[sc.ty].d.reduce((n, d) => n + schNC(schSeats(sc, d), sc.cs), 0); }
// 반마다 담임이 있게 더 두는 학업 선생님 (연극영화 예고 · 애니고 · 상고 · 외고 — 실기 과목이 적다)
function tcMoreN(sc) { let n = 0; for (const k of schTKs(sc)) n += schTN0(sc, k); return Math.max(0, tcClsN(sc) - n); }

// ── 자리 정하기 ──
// 과목 자리에서 뺀다 (교감 · 교장이 되면 — 그 자리는 새 선생님이 채운다)
function tcOut(sc, r) { const L = sc.T[r.sck], i = L ? L.indexOf(r.id) : -1; if (i >= 0) L[i] = null; }
// 자리를 맡는다: 하던 학교 일 (선생님 · 교감)은 지난 일로 남고 새로 센다
function tcPut(s, sc, r, y, role) {
  if (r.sct) { const o = s.w.S[r.sct], was = o && o.vp === r.id ? 4 : 0; if (o) { if (was) delete o.vp; else tcOut(o, r); } schTEnd(s, r, y, false, was); }
  delete r.st; delete r.ly;
  r.sct = sc.id; r.scy = y; // 과목은 그대로 — schTEnd가 지운 값을 부른 쪽이 다시 적는다
  if (role === 5) sc.pr = [r.id, y, Math.round(sc.fm * 10) / 10]; else sc.vp = r.id;
}
function tcMove(s, sc, r, y, role) { const k = r.sck || (r.th || []).filter(e => e.length >= 5 && s.w.S[e[4]]).map(e => e[3]).pop(); tcPut(s, sc, r, y, role); r.sck = k; }
// 임기를 마친 교장을 다시 맡길지: 맡은 동안 학교 명성이 올랐으면 잘 된다
function tcRenew(sc) { return U.chance(U.clamp(TC.re[0] + (sc.fm - (sc.pr[2] != null ? sc.pr[2] : sc.fm)) * TC.re[1], TC.re[2], TC.re[3])); }
// 교장 · 교감 (3월 — 떠난 선생님을 정리한 뒤, 빈 과목을 채우기 전)
//   교장: 정년 · 세상을 떠남 · 4년 (연임하면 8년)이면 비고, 이름난 학교부터 그 학교 교감 · 임기를 마친 다른 학교 교장 가운데 점수가 높은 사람. 아무도 없으면 학과장 · 선생님 가운데서
//   8년을 채웠거나 연임하지 못한 교장은 다른 학교가 부르지 않으면 물러난다 (st 1). 그 학교 교장을 한 사람은 (나중에 선생님으로 돌아와 교감이 되어도) 그 학교 교장을 다시 하지 않는다
function tcPosts(s, y) {
  const S = Object.values(s.w.S), F = [], gone = (sc, id, role) => {
    const r = s.w.P[id];
    if (!r || r.sct !== sc.id) return true;
    if (r.st === 2 || s.people[id]) { schTEnd(s, r, r.st === 2 && r.dy ? r.dy : y, false, role); return true; }
    if (y - r.by >= SCH.ta[1]) { schTEnd(s, r, y, true, role); return true; }
    return false;
  };
  for (const sc of S) {
    if (sc.vp && gone(sc, sc.vp, 4)) delete sc.vp;
    if (!sc.pr) continue;
    const n = y - sc.pr[1];
    if (gone(sc, sc.pr[0], 5)) delete sc.pr;
    else if (n >= TC.tm * 2 || n >= TC.tm && !sc.pr[3] && !tcRenew(sc)) { const r = s.w.P[sc.pr[0]]; schTEnd(s, r, y, true, 5); delete sc.pr; if (y - r.by <= TC.last) F.push([r, sc.id]); }
    else if (n >= TC.tm) sc.pr[3] = 1;
  }
  const nz = () => U.normal(0, TC.nz), best = L => L.sort((a, b) => b[1] - a[1] || (a[0].id < b[0].id ? -1 : 1))[0];
  for (const sc of S.slice().sort((a, b) => b.fm - a.fm || (a.id < b.id ? -1 : 1))) {
    if (sc.pr) continue;
    const L = [], v = tcLive(s, sc, sc.vp);
    if (v && !tcPrYrs(v, sc.id)) L.push([v, tcScore(s, v) + TC.own - (y - v.scy < TC.vp ? TC.low : 0) + nz()]);
    for (const [r, from] of F) if (!r.sct && from !== sc.id && !tcPrYrs(r, sc.id)) L.push([r, tcScoreF(s, r) + TC.ex + nz()]);
    if (!L.length) for (const r of tcTL(s, sc)) if (!tcPrYrs(r, sc.id)) L.push([r, tcScore(s, r) + nz()]);
    if (L.length) tcMove(s, sc, best(L)[0], y, 5);
  }
  for (const sc of S) {
    if (sc.vp) continue;
    const T = tcTL(s, sc).filter(r => y - r.by <= TC.last), hd = r => (r.te ? r.te[7] : 0) + (Object.values(sc.dh || {}).some(e => e[0] === r.id) ? 1 : 0);
    const L = [r => tcYrs(s, r) >= TC.y[2] && hd(r) >= TC.vd, r => tcYrs(s, r) >= TC.y[1], () => true].map(f => T.filter(f)).find(x => x.length) || [];
    if (L.length) tcMove(s, sc, best(L.map(r => [r, tcScore(s, r) + nz()]))[0], y, 4);
  }
}
// 임기를 마친 교장의 점수 (지금 과목이 비어 있다 — 마지막으로 가르치던 과목으로)
function tcScoreF(s, r) { const e = (r.th || []).filter(x => x.length >= 5 && s.w.S[x[4]]).pop(); return Math.min(TC.sc[1], tcYrs(s, r)) * TC.sc[0] + (e ? tpTeach(r, e[3]) : 0) * TC.sc[2] + (r.te && r.te[4] != null ? r.te[4] : TC.ev[0]) * TC.sc[3]; }
// 학과장 (3월 — 빈 과목을 채운 뒤): 그 학과 과목을 가르치는 선생님 가운데. 임기 (dt)가 끝나면 다시 고른다 (하던 사람이 조금 유리). 한 사람은 한 학과만 — 맡을 사람이 적은 학과부터
function tcHeads(s, y) {
  for (const id in s.w.S) {
    const sc = s.w.S[id], H = sc.dh = sc.dh || {}, D = SCH_TY[sc.ty].d, T = tcTL(s, sc), on = new Set(), kp = new Set();
    for (const d in H) if (!D.some(x => x.id === d)) delete H[d];
    const C = D.map(d => [d, T.filter(r => d.k.includes(r.sck))]).sort((a, b) => a[1].length - b[1].length);
    for (const [d, L] of C) { const e = H[d.id]; if (!e) continue; const r = L.find(x => x.id === e[0]); if (!r) { delete H[d.id]; continue; } tcTe(r)[7]++; if (y - e[1] < TC.dt && !on.has(r.id)) { on.add(r.id); kp.add(d.id); } }
    for (const [d, L] of C) {
      if (kp.has(d.id)) continue;
      const e = H[d.id], A = L.filter(r => !on.has(r.id));
      const Q = A.filter(r => tcYrs(s, r) >= TC.y[1]), b = (Q.length ? Q : A).map(r => [r, tcScore(s, r) + (e && e[0] === r.id ? TC.keep : 0) + U.normal(0, TC.nz)]).sort((p, q) => q[1] - p[1])[0];
      if (!b) { delete H[d.id]; continue; }
      H[d.id] = [b[0].id, y]; on.add(b[0].id);
    }
  }
}
// 담임을 고른다: 그 학과를 가르치는 (또는 학업) 교직 2년 넘은 선생님 → 다른 과목 → 새 선생님 → 학과장. 모두 맡았으면 가장 적게 맡은 사람이 하나 더
function tcHrPick(s, sc, T, d, on, hd) {
  const free = T.filter(r => !on[r.id]), D = SCH_D[d] ? SCH_D[d].d : null, mine = r => r.sck === 'study' || !!D && D.k.includes(r.sck), old = r => tcYrs(s, r) >= TC.y[0];
  const L = [r => !hd.has(r.id) && old(r) && mine(r), r => !hd.has(r.id) && old(r), r => !hd.has(r.id), () => true].map(f => free.filter(f)).find(x => x.length);
  if (L) return U.pick(L);
  if (!T.length) return null;
  const m = Math.min(...T.map(r => on[r.id] || 0)); return U.pick(T.filter(r => (on[r.id] || 0) === m));
}
// 3월 (반을 나눈 뒤): 지금 1~3학년 반마다 담임. 하던 담임은 이어 맡고, 비었거나 새 1학년 반만 고른다. 그 뒤 3월 특기를 잰다 (학년 말 평가의 바탕)
function tcHomes(s) {
  const y = schYr(s), N = {};
  schEach(s, r => { const h = r.hs, g = y - h[2] + 1; if (g < 1 || g > 3 || r.st === 2 || !h[4]) return; const o = N[h[0]] = N[h[0]] || {}; (o[h[2]] = o[h[2]] || [])[h[4] - 1] = h[1]; });
  npcSeeded(`${s.w.id}:tch:${y}`, () => {
    for (const id in s.w.S) {
      const sc = s.w.S[id], H = sc.hr = sc.hr || {}, T = tcTL(s, sc), on = {}, hd = new Set(Object.values(sc.dh || {}).map(e => e[0])), E = [y - 2, y - 1, y];
      for (const e in H) if (+e < y - 2 - TC.hy) delete H[e];
      for (const e of E) { const D = (N[id] || {})[e]; if (!D) continue; const L = H[e] = H[e] || []; for (let i = 0; i < D.length; i++) { const r = L[i] && !on[L[i]] ? T.find(x => x.id === L[i]) : null; if (r) on[r.id] = 1; else L[i] = null; } }
      for (const e of E) { const D = (N[id] || {})[e]; if (!D) continue; for (let i = 0; i < D.length; i++) if (D[i] && !H[e][i]) { const r = tcHrPick(s, sc, T, D[i], on, hd); if (r) { H[e][i] = r.id; on[r.id] = (on[r.id] || 0) + 1; } } }
    }
  });
  tcBase(s);
}
// 달마다: 담임이 학년 도중에 세상을 떠났거나 진짜 사람이 되었으면 곧바로 다른 선생님이 (교장 · 교감 · 학과장은 3월까지 빈다)
function tcFix(s) {
  const y = schYr(s);
  if (s.w.tch !== y) return;
  for (const id in s.w.S) {
    const sc = s.w.S[id], H = sc.hr || {};
    for (let e = y - 2; e <= y; e++) for (let i = 0; i < (H[e] || []).length; i++) {
      if (!H[e][i] || tcLive(s, sc, H[e][i])) continue;
      const on = {}, T = tcTL(s, sc); for (let q = y - 2; q <= y; q++) for (const x of H[q] || []) if (x) on[x] = (on[x] || 0) + 1;
      const r = npcSeeded(`${s.w.id}:tcf:${id}:${e}:${i}:${s.t}`, () => tcHrPick(s, sc, T, null, on, new Set(Object.values(sc.dh || {}).map(z => z[0]))));
      H[e][i] = r ? r.id : null;
    }
  }
}
// 처음 세계 · 하던 저장 (한 번 — tcv): 교장 · 교감은 새 사람 (52~58 · 46~56살, 그 학교에서 가르쳐 온 사람), 모자란 학업 선생님, 학과장
//   처음 임기는 0~7년 사이로 흩어 놓는다 (같은 해에 한꺼번에 바뀌지 않게)
function tcStart(s) {
  if (s.w.tcv || !schOn(s)) return;
  const y = schYr(s);
  npcSeeded(`${s.w.id}:tcs`, () => {
    for (const id in s.w.S) {
      const sc = s.w.S[id], K = schTKs(sc);
      for (const [f, role] of [['pr', 5], ['vp', 4]]) {
        if (sc[f]) continue;
        const k = U.pick(K), r = tpTrNew(s, k, U.clamp(coStaffL(schTier(sc), 'trainer') + 5, 5, 90)), a = U.int(...TC.ag[f]), n = role === 5 ? U.int(0, TC.tm * 2 - 1) : U.int(0, 5);
        r.by = calY(s) - a; r.sct = sc.id; r.sck = k; r.scy = Math.max(sc.y0, y - n);
        const y1 = Math.max(sc.y0, r.by + U.int(25, 31)); if (y1 < r.scy) r.th = [[y1, r.scy, sc.n, k, sc.id]];
        if (role === 5) { sc.pr = [r.id, r.scy, sc.fm]; if (y - r.scy >= TC.tm) sc.pr[3] = 1; } else sc.vp = r.id;
      }
      for (let n = schTN(sc, 'study'); (sc.T.study || []).length < n;) (sc.T.study = sc.T.study || []).push(schTHire(s, sc, 'study', y, null, true).id);
    }
    tcHeads(s, y);
    //   처음 학과장의 임기도 흩어 놓는다
    for (const id in s.w.S) for (const d in s.w.S[id].dh) { const e = s.w.S[id].dh[d], r = s.w.P[e[0]], n = Math.min(U.int(0, TC.dt - 1), Math.max(0, y - r.scy)); e[1] = y - n; if (n) tcTe(r)[7] = n; }
  });
  SCH_LM.delete(s.w);
  s.w.tcv = 1;
}

// ── 교육 실적 ──
// 선생님마다 지금 맡은 학생들의 그 과목 특기 { 번호: [합, 수, 그 가운데 1학년] } — 학과 특기와 학업, 특기가 있는 학생만. 교장 · 교감은 없다
function tcSum(s) {
  const y = schYr(s), A = {};
  schEach(s, r => {
    const h = r.hs, g = y - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]];
    if (g < 1 || g > 3 || r.st === 2 || !sc || !D || !h[4]) return;
    for (const k of D.d.k.includes('study') ? D.d.k : D.d.k.concat('study')) { const v = schSkV(r, k), t = v ? tcOf(sc, k, h) : null; if (!t) continue; const a = A[t] = A[t] || [0, 0, 0]; a[0] += v; a[1]++; if (g === 1) a[2]++; }
  });
  return A;
}
// 3월: 맡은 학생들의 특기를 적어 둔다. 가르친 학생은 새 1학년만 더한다 (한 반을 3년 가르친다). 올해 온 선생님은 맡은 학생 모두
function tcBase(s) {
  const A = tcSum(s), y = schYr(s);
  for (const id in s.w.S) for (const r of tcTL(s, s.w.S[id])) { const a = A[r.id], e = tcTe(r); e[5] = a ? Math.round(a[0] * 10) : 0; e[6] = a ? a[1] : 0; if (a) e[0] += r.scy >= y || !e[0] ? a[1] : a[2]; }
}
// 2월 (졸업 앞): 맡은 학생이 한 해 동안 는 만큼을 같은 과목 선생님들과 견주고, 그해 실적을 더해 학년 말 평가 (지난 평가와 반씩). 승진 (v413)과 자리 (tcScore)가 본다
function tcEval(s) {
  const A = tcSum(s), G = {}, L = [];
  for (const id in s.w.S) for (const r of tcTL(s, s.w.S[id])) { const e = r.te, a = A[r.id]; if (!e || !e[6] || !a) continue; const v = a[0] / a[1] - e[5] / 10 / e[6]; L.push([r, v]); (G[r.sck] = G[r.sck] || []).push(v); }
  const P8 = {}; for (const id in s.w.S) for (const r of tcTL(s, s.w.S[id])) if (r.te) { P8[r.id] = r.te[8]; r.te[8] = 0; }
  for (const k in G) { const V = G[k], m = V.reduce((p, q) => p + q, 0) / V.length; G[k] = [m, Math.max(0.3, Math.sqrt(V.reduce((p, q) => p + (q - m) * (q - m), 0) / V.length))]; }
  for (const [r, v] of L) { const e = r.te, [m, sd] = G[r.sck], n = U.clamp(TC.ev[0] + (v - m) / sd * TC.ev[1] + Math.min(TC.ev[2], P8[r.id] || 0), 0, 100); e[4] = Math.round(e[4] == null ? n : (e[4] + n) / 2); e[5] = 0; e[6] = 0; }
}
// 대회 상 (schAward — 재학생): 그 대회 특기 가운데 그 학생의 학과에서 배우는 가장 잘하는 과목의 선생님. 학과에서 배우지 않는 특기로 받았으면 담임
function tcAward(s, sc, r, code) {
  const C = SCH_CT[Math.floor(code / 10) % 10]; if (!C || !r.hs[4]) return;
  const D = SCH_D[r.hs[1]], k = C.k.filter(x => sc.T[x] && D && D.d.k.includes(x)).sort((a, b) => schSkV(r, b) - schSkV(r, a))[0], t = tcLive(s, sc, k ? tcOf(sc, k, r.hs) : tcHrId(s, r.hs)); if (!t) return;
  const e = tcTe(t); e[1]++; e[8] += TC.pt[0][code % 10];
}
// 연습생이 됨 (i 2 — schAgPt) · 처음 데뷔 (i 3 — schDebut, 졸업한 뒤에도 TC.hy년까지): 담임과, 재학생이면 가장 잘하는 학과 특기를 가르치는 선생님도 (같은 사람이면 한 번)
function tcHrAdd(s, r, i) {
  if (i === 3 && ((r.h && r.h.length) || (r.vh && r.vh.length))) return;
  const h = r.hs, g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]], on = new Set([tcHrId(s, h)]);
  if (g >= 1 && g <= 3 && sc && D) { const k = D.d.k.filter(x => sc.T[x]).sort((a, b) => schSkV(r, b) - schSkV(r, a))[0]; if (k) on.add(tcOf(sc, k, h)); }
  for (const id of on) { const t = id ? s.w.P[id] : null; if (!t || t.st === 2) continue; const e = tcTe(t); e[i]++; if (t.sct === h[0]) e[8] += TC.pt[i - 1]; }
}

// ── 화면 ──
// 검색 창 학교 카드: 교장 · 교감 · 학과장, 접힌 칸에 담임 (search.js srSHTML)
function tcSrHTML(s, sc) {
  const y = schYr(s), P = [], ok = id => id && tcLive(s, sc, id);
  if (sc.pr && ok(sc.pr[0])) P.push(srPRow(s, sc.pr[0], `교장 · ${sc.pr[1]}년부터${sc.pr[3] ? ' (연임)' : ''}`));
  if (ok(sc.vp)) P.push(srPRow(s, sc.vp, '교감'));
  for (const d of SCH_TY[sc.ty].d) { const e = (sc.dh || {})[d.id]; if (e && ok(e[0])) P.push(srPRow(s, e[0], `${d.n} 학과장 · ${srSkN(s.w.P[e[0]].sck)}`)); }
  let h = P.length ? srSec('교직원') + `<div class="pbn-list">${P.join('')}</div>` : '';
  const H = []; for (let g = 1; g <= 3; g++) ((sc.hr || {})[y - g + 1] || []).forEach((id, i) => { if (ok(id)) H.push(srPRow(s, id, `${g}학년 ${i + 1}반 담임 · ${srSkN(s.w.P[id].sck)}`)); });
  if (H.length) h += `<details class="sr-ch sr-hr"${UI.srHrOpen ? ' open' : ''}><summary class="sec-h">담임 <span class="n">${H.length}</span></summary><div class="pbn-list">${H.join('')}</div></details>`;
  return h;
}
