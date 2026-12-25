'use strict';
// ───── v409 (14-8): 학교의 자리 (기획-v409.md) — 담임 · 학과장 · 교감 · 교장 · 교육 실적 ─────
// 사용자 (세계-교육-개편-기획서.txt 13장): 과목 교사 → 담임 → 학과장 → 교감 → 교장. "교장 임기는 4년이고 연임은 한 번까지다. 한 학교법인에서 최대 8년"
//   2026-12-24: "모든 학교에 둔다" — 24곳 모두 실제 사람으로
// 학교 기록 (s.w.S[id] — school.js):
//   pr 교장 [번호, 시작한 해, 그때 명성, 1 연임] · vp 교감 번호 · dh 학과장 { 학과: [번호, 시작한 해] } · hr 담임 { 입학한 해: [1반 담임 번호, 2반 …] } (지금 1~3학년과 졸업한 지 TC.hy년 — 졸업생이 데뷔하면 그때 담임의 실적)
//   담임은 반을 졸업할 때까지 이어 맡는다 (반 번호가 3년 그대로라 — school.js schEnter)
// 사람 기록 (s.w.P): sct · sck · scy 그대로. 교감 · 교장은 과목 자리 (sc.T)에 없고 sck는 가르치던 과목, scy는 그 자리를 맡은 해
//   지난 일 th의 학교 줄 [시작, 끝, 학교 이름, 과목, 학교 id]에 여섯째 칸 — 1 기간제 (v411) · 4 교감 · 5 교장 (선생님은 다섯 칸 그대로)
//   te 교육 실적 [가르친 학생, 대회 상, 연습생이 된 학생, 데뷔한 제자, 학년 말 평가 0~100, 3월에 맡은 학생들의 특기 합 × 10, 그 수, 학과장으로 일한 햇수, 이번 해 점수, 담임으로 졸업시킨 반 수 (v413)]
// 세계: s.w.tcv 자리를 처음 정했다 · s.w.tch 담임을 정한 학년도
// 차례: 2월 졸업 앞에 학년 말 평가 (tcEval) → 3월 schTeachY: 떠난 선생님 정리 → 교장 · 교감 (tcPosts) → 빈 과목 채우기 → 학과장 (tcHeads) → 반 나누기 (schEnter) → 담임 · 3월 특기 재기 (tcHomes)
//   난수는 모두 npcSeeded (세계 번호 · 해) — 게임 난수의 차례를 밀지 않는다
// TC: tm 교장 임기 · dt 학과장 임기 · hy 졸업한 반의 담임을 남기는 해 · y 바라는 교직 햇수 [담임, 학과장, 교감] · vd 교감이 되기 전 학과장 햇수 · vp 교장이 되기 전 교감 햇수
//   sc 자리 점수 [교직 1년, 그 끝, 가르치는 실력, 평가] · own 학교 안 교감 덤 · ex 교장 경력 덤 · low 햇수가 모자랄 때 · keep 하던 학과장 덤 · nz 운
//   ag 처음 세계의 나이 { pr, vp } · ev 평가 [가운데, 표준편차 1, 실적 끝] · pt 실적 점수 [대회 상 다섯, 연습생, 데뷔]. 모두 첫 어림 — 14-11에서 맞춤
const TC = {
  tm: 4, dt: 3, hy: 20, y: [2, 8, 15], vd: 3, vp: 3,
  sc: [1, 30, 0.5, 0.4], own: 6, ex: 8, low: 15, keep: 5, nz: 4,
  ag: { pr: [52, 58], vp: [46, 56] }, last: 60,
  ev: [50, 12, 20], pt: [[10, 6, 4, 2, 1], 3, 8],
  fy: 3, fl: [0.1, 0.01, 0.005, 0.05, 0.25], ft: { sf: -0.03, lg: -0.03, tr: -0.03, ag: 0.04, st: 0.04, lo: 0.04 }, // v427: 임기를 마친 교장을 다른 학교가 부르는 해 · 이사장이 추천을 뒤집을 확률 [바탕, 명성 1점, 점수 차 1점, 바닥, 끝] · 성향
};
const TC_N = { 1: '기간제 선생님', 4: '교감', 5: '교장' };

// ── 읽기 ──
// v411: 플레이어가 교사인지 · 플레이어의 교사 기록 (특기 · 이름 · 태어난 해는 진짜 사람에서 — 저장하지 않는 칸)
function tcOn(s) { return !!(s.tracks && s.tracks.teacher) && trackOn(s, 'teacher'); }
function tcMeR(s) {
  const t = s.tracks && s.tracks.teacher, r = t && t.r; if (!r) return null;
  if (!Object.getOwnPropertyDescriptor(r, 'sk')) {
    const p = () => s.people[r.id] || {}, hid = (k, get) => Object.defineProperty(r, k, { get, enumerable: false, configurable: true });
    hid('sk', () => { const x = p(), o = {}; for (const k in x.sk || {}) o[k] = [lv(x, k), 100]; return o; }); hid('n', () => p().name); hid('by', () => p().by); hid('g', () => p().g);
  }
  return r;
}
// 자리의 번호 → 기록: 플레이어의 자리면 플레이어 (군 복무 중이면 대신 맡은 사람)
function tcR(s, id) {
  if (!id) return null; const t = id === s.me && s.tracks && s.tracks.teacher; if (!t || !t.r || !t.r.sct) return s.w.P[id] || null;
  return s.army ? t.sub && s.w.P[t.sub[0]] || null : tcMeR(s);
}
// 지금 학교에서 일하는 살아 있는 사람 (진짜 사람이 된 세계 선생님은 3월에 일이 끝난다 — schTeachY)
function tcLive(s, sc, id) { const r = tcR(s, id); return r && r.sct === sc.id && r.st !== 2 && (id === s.me || !s.people[id]) ? r : null; }
// 교직 햇수: 지난 학교 줄 + 지금
function tcYrs(s, r) { return (r.th || []).reduce((n, e) => n + (e.length >= 5 && e[2] !== '' && schRec(s, e[4]) ? Math.max(0, e[1] - e[0]) : 0), 0) + (r.sct ? Math.max(0, schYr(s) - r.scy) : 0); }
// 그 학교 (sid — 없으면 어디든)에서 교장으로 일한 햇수
function tcPrYrs(r, sid) { return (r.th || []).reduce((n, e) => n + (e[5] === 5 && (!sid || e[4] === sid) ? e[1] - e[0] : 0), 0); }
function tcTe(r) { return r.te = r.te || [0, 0, 0, 0, null, 0, 0, 0, 0]; }
// 자리를 고르는 점수 (햇수 · 가르치는 실력 · 학년 말 평가)
function tcScore(s, r) { return Math.min(TC.sc[1], tcYrs(s, r)) * TC.sc[0] + tpTeach(r, r.sck) * TC.sc[2] + (r.te && r.te[4] != null ? r.te[4] : TC.ev[0]) * TC.sc[3] + schSmAd(r); /* v432: 관리자 연수 */ }
// 과목 선생님들 [기록 …] (한 사람은 한 과목) — 담임 · 학과장 · 교감을 고를 때. 플레이어 · 기간제는 빼고 (플레이어는 부르는 쪽이 따로 넣는다 — 담임 tcHomes · 학과장 tcHeads · 교감 tcPosts. 여기 넣으면 교장이 되거나 묻지 않고 담임을 맡는다)
function tcTL(s, sc) { const o = []; for (const k in sc.T) for (const i of sc.T[k]) { const r = i === s.me ? null : tcLive(s, sc, i); if (r) o.push(r); } return o; }
// 가르치는 사람 모두 [[자리의 번호, 기록] …] (플레이어 · 기간제도 — 교육 실적)
function tcAT(s, sc) { const o = [], put = i => { const r = tcLive(s, sc, i); if (r) o.push([i, r]); }; for (const k in sc.T) sc.T[k].forEach(put); if (sc.gt) put(sc.gt[0]); return o; }
// 그 학생 (h — 입학한 해 · 반)의 그 과목을 가르치는 선생님: 여럿이면 반을 나눠 맡는다 (학업은 세 학년의 반을 차례로, 실기는 입학한 해마다 하나씩 밀어서 — 반이 하나뿐인 학과도 돌아가며)
//   v411: 기간제가 있는 과목은 반의 1 / (정원 + 1)을 기간제가 맡는다 (나머지 반은 그대로). 반이 적은 과목은 적어도 한 반이 되게 나누는 수를 줄인다 (tcGtM)
function tcGtM(sc, k) { return Math.min(sc.T[k].length + 1, k === 'study' ? tcClsN(sc) : 2 + schDpL(sc).reduce((n, d) => n + (d.k.includes(k) ? schNcD(sc, d) : 0), 0)); }
function tcOf(sc, k, h) {
  const L = sc.T[k]; if (!L || !L.length || !h[4]) return null;
  const i = (k === 'study' ? h[2] % 3 * Math.round(tcClsN(sc) / 3) : h[2]) + h[4] - 1, g = sc.gt;
  if (g && g[1] === k) { const m = tcGtM(sc, k); if (i % m === 0) return g[0]; } // 첫 반부터 (뒤 반은 학생이 적은 해에 없을 수 있다)
  return L[i % L.length];
}
// 그 학생의 담임 번호 (졸업한 뒤에도 — hs의 입학한 해 · 반)
function tcHrId(s, h) { const sc = h && schOn(s) ? schRec(s, h[0]) : null, L = sc && sc.hr && sc.hr[h[2]]; return L && h[4] ? L[h[4] - 1] || null : null; }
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
// '선율예고 교장' · '선율예고 실용음악과 학과장 · 1학년 2반 담임 (음악 · 보컬)' · '선율예고 음악(보컬) 선생님'
function tcNow(s, r) {
  const sc = s.w.S[r.sct], p = tcPost(s, r);
  const o = [p.r === 3 ? `${SCH_D[p.d].d.n} 학과장` : '', p.g ? `${p.g}학년 ${p.c}반 담임` : ''].filter(Boolean).join(' · ');
  return `${sc.n} ` + (p.r >= 4 ? TC_N[p.r] : o ? `${o} (${tcTM(r).replace('(', ' · ').replace(')', '')})` : `${tcTM(r)} ${(sc.T[r.sck] || []).includes(r.id) ? '선생님' : TC_N[1]}`); // v411: 자리에 없으면 기간제 (플레이어를 대신하는 사람도)
}
// 교육 실적 한 줄 (없으면 빈 글)
function tcTeLine(r) { const e = r && r.te; return e ? [['가르친 학생', e[0], '명'], ['대회 상', e[1], '개'], ['연습생', e[2], '명'], ['데뷔한 제자', e[3], '명'], ['유명해진 제자', e[10], '명']].filter(x => x[1]).map(x => `${x[0]} ${x[1]}${x[2]}`).join(' · ') : ''; }

// ── 담임을 맡을 사람 수 ──
// 학교마다 반 수 (정원대로 — 학과마다 schNC, 세 학년)
//   v428: 다니는 학년은 실제 반, 아직 반이 없는 학년은 요강대로 (schtt.js ttCkG)
function tcClsN(sc) { const n = schPl(sc).n; return ttCkG(sc).reduce((a, K) => a + (K ? K.filter(Boolean).length : n), 0); }

// ── 자리 정하기 ──
// 과목 자리에서 뺀다 (교감 · 교장이 되면 — 그 자리는 새 선생님이 채운다)
function tcOut(sc, r) { const L = sc.T[r.sck], i = L ? L.indexOf(r.id) : -1; if (i >= 0) L[i] = null; }
// 자리를 맡는다: 하던 학교 일 (선생님 · 교감)은 지난 일로 남고 새로 센다
function tcPut(s, sc, r, y, role) {
  if (r.sct) { const o = s.w.S[r.sct], was = o && o.vp === r.id ? 4 : 0; if (o) { if (was) delete o.vp; else tcOut(o, r); } schTEnd(s, r, y, false, was); }
  delete r.st; delete r.ly;
  r.sct = sc.id; r.scy = y; // 과목은 그대로 — schTEnd가 지운 값을 부른 쪽이 다시 적는다
  if (role === 5) { sc.pr = [r.id, y, Math.round(sc.fm * 10) / 10]; delete sc.rl; delete sc.tl; } else sc.vp = r.id;
}
function tcMove(s, sc, r, y, role) { const k = r.sck || (r.th || []).filter(e => e.length >= 5 && schRec(s, e[4])).map(e => e[3]).pop(); tcPut(s, sc, r, y, role); r.sck = k; }
// 임기를 마친 교장을 다시 맡길지: 맡은 동안 학교 명성이 올랐으면 잘 된다
//   v423: 이사장의 성향도 (schop.js schOwRe)
//   v435: 2월에 목표를 얼마나 이뤘는지 보고 정해 둔 대로 (schev.js schGoY). 2월에 정하지 못했으면 여기서
function tcRenew(s, sc) { const g = schGo(s, sc); return g && g.re != null ? g.re === 1 : U.chance(schGoRe(s, sc)); }
// v427: 교장이 추천하고 이사장이 정한다 (교감 · 학과장). L [[기록, 점수] …] → 뽑힌 사람을 맨 앞으로 (나머지는 점수 차례)
//   추천: 세계 교장은 점수 + 자기 성향이 보는 것 (schop.js schTdPt — 이사장과 같은 표)이 가장 높은 사람. o.rec 플레이어 교장이 고른 사람 · 승진 추천을 교감에게 맡겼으면 교감의 성향 · 교장이 없으면 점수대로
//   이사장: 추천한 사람이 자기 눈에도 1등이면 그대로. 아니면 TC.fl의 확률로 자기 1등을 앉힌다 (사용자 2026-12-24: 5~25%, 보통 10%쯤)
let TC_RC = { n: 0, f: 0, r: null }; // 추천 · 뒤집은 수 (재기), r 지난 결과 { rec, b } (저장하지 않는다)
function tcRecTd(s, sc) { const p = sc.pr && tcLive(s, sc, sc.pr[0]); if (!p) return null; if (p.id !== s.me) return wcoTdOf(s, p); const v = sc.dlg && sc.dlg[1] ? tcLive(s, sc, sc.vp) : null; return v ? wcoTdOf(s, v) : null; }
//   v429: 교사 채용도 (o.h — 둘의 사이는 승진의 3분의 1만 움직인다. L의 셋째 칸은 그 자리의 과목). 추천에서 밀린 승진은 그 사람의 마음에 남는다 (pm)
function tcRecP(s, sc, gap) { const F = TC.fl; return U.clamp(F[0] + (TC.ft[schOwTd(s, sc)] || 0) - (sc.pr && sc.pr[2] != null ? sc.fm - sc.pr[2] : 0) * F[1] + gap * F[2] - (schRl(s, sc) - 50) / 50 * SCH_RL.f - schGoPc(s, sc) * 0.03 /* v435 */, F[3], F[4]); }
function tcRec(s, sc, L, o) {
  TC_RC.r = null; if (L.length < 2) return L;
  const td = tcRecTd(s, sc), H = o && o.h, top = f => L.reduce((a, b) => f(b) > f(a) ? b : a), a = o && o.own ? null : o && o.rec && L.find(e => e[0].id === o.rec) || top(e => e[1] + (td ? schTdPt(s, td, e[0], 0, 0, H && e[2]) : 0)); let w = a;
  const pre = !H && !(o && o.rec) && schPrMine(s, sc) && !td; // 플레이어 교장이 곧 창에서 추천할 자리 — 임시로 앉히는 것이라 사이 · 밀린 기록에 넣지 않는다 (켄고 검수)
  if (schOwR(s, sc)) {
    const V = e => e[1] + schOwPt(s, sc, e[0], 0, 0, H && e[2]), b = top(V), gap = a ? V(b) - V(a) : 0; if (!a) w = b; else { TC_RC.n++; if (b !== a && gap > 0 && U.chance(tcRecP(s, sc, gap))) { w = b; TC_RC.f++; } }
    const z = pre ? null : npPush(s, sc, L, H); if (z) w = z; // v430: 이사장이 미는 사람 (nepo.js) — 정해진 뒤에 사이 · 밀린 기록 (켄고 검수)
    if (a && !pre) { if (sc.pr && (b !== a && gap > 0 || w !== a)) schRlUp(s, sc, SCH_RL.rc[w === a ? 0 : 1] / (H ? 3 : 1)); /* v428: 둘의 사이 */ if (w !== a && !H && a[0].id !== s.me) a[0].pq = [tcPmN(s, a[0]) + 1, schYr(s)]; }
  }
  else if (o && o.ow && schOwMe(s, sc)) { const z = L.find(e => e[0].id === o.ow); if (z) { w = z; if (a && sc.pr) { schRlUp(s, sc, SCH_RL.rc[w === a ? 0 : 1] / (H ? 3 : 1)); if (w !== a && !H && a[0].id !== s.me) a[0].pq = [tcPmN(s, a[0]) + 1, schYr(s)]; } } } // v436: 플레이어 이사장이 고른 사람 (schow.js)
  if (!w) w = top(e => e[1]); if (!pre) npSch(s, sc, L, w, a, H); // v430: '낙하산' 소문. a가 없으면 (o.own — 교장이 이사장에게 맡긴 채용) 이사장이 고른 것
  TC_RC.r = { rec: a && a[0], b: w[0] }; return [w].concat(L.filter(e => e !== w));
}
// v427: 임기를 마친 지 fy년 안인 전 교장 (세계는 일이 없는 사람만, 플레이어는 어디서 일하든) [기록 …]
function tcPrLast(r, y) { const e = (r.th || []).filter(x => x[5] === 5).pop(); return !!e && (e[1] - e[0] >= TC.tm || r.xcl === e[1] /* v437: 학교가 문을 닫아서 */) && y - e[1] - (r.px && r.px[0] === e[1] ? r.px[1] : 0) /* 이사장으로 지낸 햇수 */ <= TC.fy; } // 도중에 물러난 사람은 아니다 (켄고 검수)
function tcPrF(s, y) {
  const F = []; for (const id in s.w.P) { const r = s.w.P[id]; if (r.st === 1 && r.th && y - r.by <= TC.last && !(y - r.pf < GO.pf) /* v435: 해임된 교장 */ && tcPrLast(r, y) && tcFree(s, r)) F.push(r); }
  const m = s.tracks && s.tracks.teacher && !s.army && !s.hiatus && !s.dead && !soOn(s) /* v437: 이사장인 동안은 부르지 않는다 */ ? tcMeR(s) : null; if (m && !tcPrMe(s) && y - m.by <= TC.last && !(y - m.pf < GO.pf) && tcPrLast(m, y)) F.push(m); return F;
}
// 교장 후보 [[기록, 점수] …] (점수가 높은 차례): 그 학교 교감 · 임기를 마친 다른 학교 교장. 아무도 없으면 학과장 · 선생님 (플레이어는 빼고)
function tcPrL(s, sc, y, F, no) { // no: 플레이어는 빼고 (학년 도중 — 답하지 않았거나 사양했다)
  const L = [], v = tcLive(s, sc, sc.vp), t = s.tracks && s.tracks.teacher, nz = () => U.normal(0, TC.nz), wait = !!(s.w.tca && s.w.tca.pr);
  if (v && !tcPrYrs(v, sc.id) && !(y - v.pf < GO.pf) && (v.id !== s.me || !no && !wait && !s.army && !s.hiatus && t.pn !== y)) L.push([v, tcScore(s, v) + TC.own + (sc.fo === v.id ? SNW.fo : 0) - (y - v.scy < TC.vp ? TC.low : 0) + schOwPt(s, sc, v, 1, 0) + nz()]);
  for (const r of F) if (!tcPrYrs(r, sc.id) && (r.id === s.me ? !no && !wait && r.sct !== sc.id && !((t.noPr || {})[sc.id] > y) : !r.sct)) L.push([r, (r.sct ? tcScore(s, r) : tcScoreF(s, r)) + TC.ex + (sc.fo === r.id ? SNW.fo : 0) /* v437: 설립자 */ + schOwPt(s, sc, r, 0, 1) + nz()]);
  if (!L.length) for (const r of tcTL(s, sc)) if (!tcPrYrs(r, sc.id)) L.push([r, tcScore(s, r) + schOwPt(s, sc, r, 0, 0) + nz()]);
  return L.sort((a, b) => b[1] - a[1] || (a[0].id < b[0].id ? -1 : 1));
}
// 교장 · 교감 (3월 — 떠난 선생님을 정리한 뒤, 빈 과목을 채우기 전)
//   교장: 정년 · 세상을 떠남 · 4년 (연임하면 8년)이면 비고, 이름난 학교부터 그 학교 교감 · 임기를 마친 다른 학교 교장 가운데 점수가 높은 사람. 아무도 없으면 학과장 · 선생님 가운데서
//   v423: 이사장이 임명한다 — 후보와 임기는 그대로, 점수에 이사장 성향이 보는 것을 더한다 (schop.js schOwPt)
//   v427: 플레이어도 후보다 (교감 · 전 교장). 뽑히면 자리를 비워 두고 묻는다 (s.w.tca.pr — tcadm.js tc_pr_ask · tc_pr_offer). 교감은 교장이 추천하고 이사장이 정한다 (tcRec). 플레이어 교장의 학교는 비워 두고 추천 창 (tc_pr_rec — tcHeads 끝)
//   8년을 채웠거나 연임하지 못한 교장은 다른 학교가 부르지 않으면 물러난다 (st 1 — 그 뒤 fy년 동안은 다른 학교가 부를 수 있다). 그 학교 교장을 한 사람은 (나중에 선생님으로 돌아와 교감이 되어도) 그 학교 교장을 다시 하지 않는다
function tcPosts(s, y) {
  const S = Object.values(s.w.S), gone = (sc, id, role) => {
    if (id === s.me) return tcMeVpGone(s, sc, y); // v413 (tcadm.js)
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
    else if (n >= TC.tm * 2 || n >= TC.tm && !sc.pr[3] && !tcRenew(s, sc)) { if (sc.pr[0] === s.me) { tcMePrOver(s, sc, n); continue; } const r = s.w.P[sc.pr[0]]; schTEnd(s, r, y, true, 5); delete sc.pr; }
    else if (n >= TC.tm) { if (sc.pr[0] === s.me && !sc.pr[3] && !(sc.go && sc.go.re != null)) queueEv(s, 'tc_pr_re', 0, { y }, true); /* v435: 2월에 평가 창으로 이미 답했으면 다시 묻지 않는다 */ if (!sc.pr[3]) schRlUp(s, sc, SCH_RL.re); sc.pr[3] = 1; schGo(s, sc); }
  }
  const F = tcPrF(s, y);
  for (const sc of S.slice().sort((a, b) => b.fm - a.fm || (a.id < b.id ? -1 : 1))) {
    if (sc.pr || schOwMe(s, sc) /* v436: 이사장이 창에서 (schow.js soPick) */) continue; const L = tcPrL(s, sc, y, F); if (!L.length) continue;
    if (L[0][0].id === s.me) { tcaW(s).pr = sc.id; queueEv(s, sc.vp === s.me ? 'tc_pr_ask' : 'tc_pr_offer', 0, { sc: sc.id }, true); } else tcMove(s, sc, npPr(s, sc, L)[0], y, 5);
  }
  for (const sc of S) {
    if (sc.vp || sc.pr && sc.pr[0] === s.me || soUpMe(s, sc) /* v436 */) continue;
    //   v413: 플레이어도 같은 점수로 겨룬다. 뽑히면 자리를 비워 두고 묻는다 (tc_vp_ask — tcadm.js)
    const L = tcRec(s, sc, tcVpRk(s, sc, y, tcMeUp(s, sc, y, 'vn'))), i = L.findIndex(e => e[0].id === s.me); if (i >= 0) TCA_RK.vp = [i + 1, L.length];
    if (!i) { tcaW(s).vp = sc.id; queueEv(s, 'tc_vp_ask', 0, {}, true); } else if (L.length) tcMove(s, sc, L[0][0], y, 4);
  }
}
// 임기를 마친 교장의 점수 (지금 과목이 비어 있다 — 마지막으로 가르치던 과목으로)
function tcScoreF(s, r) { const e = (r.th || []).filter(x => x.length >= 5 && schRec(s, x[4])).pop(); return Math.min(TC.sc[1], tcYrs(s, r)) * TC.sc[0] + (e ? tpTeach(r, e[3]) : 0) * TC.sc[2] + (r.te && r.te[4] != null ? r.te[4] : TC.ev[0]) * TC.sc[3] + schSmAd(r); }
// 학과장 (3월 — 빈 과목을 채운 뒤): 그 학과 과목을 가르치는 선생님 가운데. 임기 (dt)가 끝나면 다시 고른다 (하던 사람이 조금 유리). 한 사람은 한 학과만 — 맡을 사람이 적은 학과부터
function tcHeads(s, y) {
  for (const id in s.w.S) {
    //   v413: 플레이어 — 하던 학과장은 임기 동안 그대로 (T0), 새로 고를 때는 후보일 때만 (mp). 뽑히면 곧바로 앉히고 묻는다 (tc_dh_ask). 햇수는 2월에 센다 (tcEval)
    const sc = s.w.S[id], H = sc.dh = sc.dh || {}, D = schDpL(sc), T0 = tcTL(s, sc), mr = tcOn(s) && !s.army && !s.tracks.teacher.gt && tcMySc(s) === sc && !tcUpMe(s) ? tcMeR(s) : null, mp = tcMeUp(s, sc, y, 'dn'), T = mr ? T0.concat(mr) : T0, on = new Set(), kp = new Set(), RC = [];
    for (const d in H) if (!D.some(x => x.id === d)) delete H[d];
    const C = D.map(d => [d, T.filter(r => d.k.includes(r.sck))]).sort((a, b) => a[1].length - b[1].length);
    for (const [d, L] of C) { const e = H[d.id]; if (!e) continue; const r = L.find(x => x.id === e[0]); if (!r) { delete H[d.id]; continue; } if (y - e[1] < TC.dt && !on.has(r.id)) { on.add(r.id); kp.add(d.id); if (r.id === s.me) tcDhY(s); } }
    for (const [d, L] of C) {
      if (kp.has(d.id)) continue;
      const e = H[d.id], A = L.filter(r => !on.has(r.id) && (r.id !== s.me || mp));
      const Q = A.filter(r => tcYrs(s, r) >= TC.y[1]), b = tcRec(s, sc, (Q.length ? Q : A).map(r => [r, tcScore(s, r) + (e && e[0] === r.id ? TC.keep : 0) + U.normal(0, TC.nz)]).sort((p, q) => q[1] - p[1])), i = b.findIndex(x => x[0].id === s.me);
      if (!b.length) { delete H[d.id]; continue; }
      if (i >= 0) TCA_RK[d.id] = [i + 1, b.length]; if (!i) queueEv(s, 'tc_dh_ask', 0, { d: d.id, re: e && e[0] === s.me ? 1 : 0 }, true);
      H[d.id] = [b[0][0].id, y]; on.add(b[0][0].id); if (b.length > 1) RC.push({ d: d.id, L: b.slice(0, 3).map(x => x[0].id) });
    }
    if (RC.length && sc.vp && sc.vp === s.me && !s.army && !s.hiatus) queueEv(s, 'tc_vp_rec', 0, RC.sort((a, b) => b.L.length - a.L.length)[0], true);
    if (soUpMe(s, sc)) SO_RC[sc.id] = RC.map(e => e.d); // v436 (schow.js so_up)
    if (sc.pr && sc.pr[0] === s.me) tcPrRecQ(s, sc, RC.map(e => e.d)); // v427: 플레이어 교장 — 빈 교감과 새로 고른 학과장을 한 창에서 추천한다 (tcadm.js)
  }
}
// 담임을 고른다: 그 학과를 가르치는 (또는 학업) 교직 2년 넘은 선생님 → 다른 과목 → 새 선생님 → 학과장. 모두 맡았으면 가장 적게 맡은 사람이 하나 더
//   v412: 플레이어 (새로 맡을 수 있을 때만 T에 있다)는 하나 더 맡지 않는다
function tcHrPick(s, sc, T, d, on, hd) {
  const free = T.filter(r => !on[r.id]), D = SCH_D[d] ? SCH_D[d].d : null, mine = r => r.sck === 'study' || !!D && D.k.includes(r.sck), old = r => tcYrs(s, r) >= TC.y[0];
  const L = [r => !hd.has(r.id) && old(r) && mine(r), r => !hd.has(r.id) && old(r), r => !hd.has(r.id), () => true].map(f => free.filter(f)).find(x => x.length);
  if (L) return U.pick(L);
  T = T.filter(r => r.id !== s.me); if (!T.length) return null;
  const m = Math.min(...T.map(r => on[r.id] || 0)); return U.pick(T.filter(r => (on[r.id] || 0) === m));
}
// 3월 (반을 나눈 뒤): 지금 1~3학년 반마다 담임. 하던 담임은 이어 맡고, 비었거나 새 1학년 반만 고른다. 그 뒤 3월 특기를 잰다 (학년 말 평가의 바탕)
function tcHomes(s) {
  const y = schYr(s), N = ttCk(s); // v426: 반마다 학과 (시간표도 이것으로 — schtt.js)
  npcSeeded(`${s.w.id}:tch:${y}`, () => {
    for (const id in s.w.S) {
      const sc = s.w.S[id], H = sc.hr = sc.hr || {}, T = tcTL(s, sc), on = {}, hd = new Set(Object.values(sc.dh || {}).map(e => e[0])), E = [y - 2, y - 1, y];
      const mr = tcOn(s) && !s.army && tcMySc(s) === sc ? tcMeR(s) : null, T0 = mr ? T.concat(mr) : T, T1 = mr && tcHrCan(s, y) ? T0 : T; // v412: 플레이어 — 맡던 반은 이어 맡고, 새로 맡는 것은 정교사 · 교직 2년부터 (stuev.js)
      for (const e in H) if (+e < y - 2 - TC.hy) delete H[e];
      for (const e of E) { const D = (N[id] || {})[e]; if (!D) continue; const L = H[e] = H[e] || []; for (let i = 0; i < D.length; i++) { const r = L[i] && !on[L[i]] ? T0.find(x => x.id === L[i]) : null; if (r) on[r.id] = 1; else L[i] = null; } }
      for (const e of E) { const D = (N[id] || {})[e]; if (!D) continue; for (let i = 0; i < D.length; i++) if (D[i] && !H[e][i]) { const r = tcHrPick(s, sc, T1, D[i], on, hd); if (r) { H[e][i] = r.id; on[r.id] = (on[r.id] || 0) + 1; } } }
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
      H[e][i] = r ? r.id : null; SCH_LM.delete(s.w);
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
    }
    ttYear(s); ttFill(s); // v426: 교장의 교육 방침 → 그 시간표에 필요한 선생님 (schtt.js)
    tcHeads(s, y);
    //   처음 학과장의 임기도 흩어 놓는다
    for (const id in s.w.S) for (const d in s.w.S[id].dh) { const e = s.w.S[id].dh[d], r = s.w.P[e[0]], n = Math.min(U.int(0, TC.dt - 1), Math.max(0, y - r.scy)); e[1] = y - n; if (n) tcTe(r)[7] = n; }
    ttHeads(s); // v426
  });
  SCH_LM.delete(s.w);
  s.w.tcv = 1;
}

// ── 교육 실적 ──
// 선생님마다 지금 맡은 학생들의 그 과목 특기 { 번호: [합, 수, 그 가운데 1학년] } — 학과 특기와 학업, 특기가 있는 학생만. 교장 · 교감은 없다
// 그 학과 학생이 배우는 특기 모두 (학업까지)
function tcTkL(d) { return TT.on ? [...new Set(d.k.concat(ttSb(d).map(x => x[1]).filter(k => k !== 'major'), 'study'))] : d.k.includes('study') ? d.k : d.k.concat('study'); }
function tcSum(s) {
  const y = schYr(s), A = {}; SCH_LM.delete(s.w); // v426: 선생님이 막 바뀐 뒤에 불러도 지금 시간표로 (schtt.js ttR)
  schEach(s, r => {
    const h = r.hs, g = y - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]];
    if (g < 1 || g > 3 || r.st === 2 || !sc || !D || !h[4]) return;
    for (const k of tcTkL(D.d)) { const v = schSkV(r, k); if (v) for (const t of ttTeOf(s, sc, r, k)) { const a = A[t] = A[t] || [0, 0, 0]; a[0] += v; a[1]++; if (g === 1) a[2]++; } } // v426: 시간표에서 실제로 가르치는 선생님 (schtt.js)
  });
  return A;
}
// 3월: 맡은 학생들의 특기를 적어 둔다. 가르친 학생은 새 1학년만 더한다 (한 반을 3년 가르친다). 올해 온 선생님은 맡은 학생 모두
function tcBase(s) {
  const A = tcSum(s), y = schYr(s);
  //   v411: 기간제에서 정교사가 된 사람은 새로 온 사람이 아니다
  const nw = r => { const h = (r.th || []).slice(-1)[0]; return r.scy >= y && !(h && h[5] === 1 && h[4] === r.sct && h[1] === y); };
  for (const id in s.w.S) for (const [i, r] of tcAT(s, s.w.S[id])) { const a = A[i], e = tcTe(r); e[5] = a ? Math.round(a[0] * 10) : 0; e[6] = a ? a[1] : 0; if (a) e[0] += nw(r) || !e[0] ? a[1] : a[2]; }
  tcMeB(s); ttMark(s); tcPrSb(s);
}
// 2월 (졸업 앞): 맡은 학생이 한 해 동안 는 만큼을 같은 과목 선생님들과 견주고, 그해 실적을 더해 학년 말 평가 (지난 평가와 반씩). 승진 (v413)과 자리 (tcScore)가 본다
//   v413: 학과장 햇수 · 졸업시키는 담임 반도 여기서 센다 (3월에 학교를 옮겨도 마지막 해가 빠지지 않게). 플레이어의 결과는 t.evy (소식 tcNewsEv)
//   v415: 학업은 교과끼리 (tcEvK)
function tcEvK(r) { return r.sck === 'study' ? 'study.' + tcSg(r) : r.sck; }
function tcEval(s) {
  const A = tcSum(s), G = {}, L = [], e3 = schYr(s) - 2, me0 = tcOn(s) && !s.army ? s.tracks.teacher : null; if (me0) delete me0.evy;
  for (const id in s.w.S) { const sc = s.w.S[id]; for (const d in sc.dh || {}) { const r = tcLive(s, sc, sc.dh[d][0]); if (r) tcTe(r)[7]++; } for (const i of (sc.hr || {})[e3] || []) { const r = i && tcLive(s, sc, i); if (r) { const e = tcTe(r); e[9] = (e[9] || 0) + 1; } } }
  for (const id in s.w.S) for (const [i, r] of tcAT(s, s.w.S[id])) { const e = r.te, a = A[i]; if (!e || !e[6] || !a) continue; const v = a[0] / a[1] - e[5] / 10 / e[6]; L.push([r, v]); (G[tcEvK(r)] = G[tcEvK(r)] || []).push(v); }
  const P8 = {}; for (const id in s.w.S) for (const [, r] of tcAT(s, s.w.S[id])) if (r.te) { P8[r.id] = r.te[8]; r.te[8] = 0; }
  for (const k in G) { const V = G[k], m = V.reduce((p, q) => p + q, 0) / V.length; G[k] = [m, Math.max(0.3, Math.sqrt(V.reduce((p, q) => p + (q - m) * (q - m), 0) / V.length))]; }
  for (const [r, v] of L) { const e = r.te, [m, sd] = G[tcEvK(r)], n = U.clamp(TC.ev[0] + (v - m) / sd * TC.ev[1] + Math.min(TC.ev[2], P8[r.id] || 0), 0, 100); e[4] = Math.round(e[4] == null ? n : (e[4] + n) / 2); e[5] = 0; e[6] = 0; if (me0 && r.id === s.me) me0.evy = { y: calY(s), v: Math.round(n), rk: 0, n: 0, d: Math.round(v * 10) / 10, m: Math.round(m * 10) / 10, x: P8[r.id] || 0, k: r.sck, g: tcG(r.sck, r) }; }
  if (me0 && me0.evy) { const r = tcMeR(s), V = L.filter(e => tcEvK(e[0]) === tcEvK(r)).map(e => e[0].te[4]); me0.evy.n = V.length; me0.evy.rk = V.filter(x => x > r.te[4]).length + 1; }
}
// 대회 상 (schAward — 재학생): 그 대회 특기 가운데 그 학생이 시간표에서 배우는 가장 잘하는 과목의 선생님 (v426 — 영어과의 일본어 회화도). 학과에서 배우지 않는 특기로 받았으면 담임
function tcAward(s, sc, r, code) {
  const C = SCH_CT[Math.floor(code / 10) % 10]; if (!C || !r.hs[4]) return;
  const D = SCH_D[r.hs[1]], k = C.k.filter(x => sc.T[x] && D && tcTkL(D.d).includes(x) && ttTeOf(s, sc, r, x).length).sort((a, b) => schSkV(r, b) - schSkV(r, a))[0], id = k && ttTeOf(s, sc, r, k)[0] || tcHrId(s, r.hs), t = tcLive(s, sc, id); if (!t) return;
  const e = tcTe(t); e[1]++; e[8] += TC.pt[0][code % 10];
  if (id === s.me && !s.army) tcNews(s, `제자 ${josa(srNm(r), '이가')} ${josa(srAwLine(code).replace(/^\d+년 /, ''), '을를')} 받았다.`);
}
// 연습생이 됨 (i 2 — schAgPt) · 처음 데뷔 (i 3 — schDebut, 졸업한 뒤에도 TC.hy년까지): 담임과, 재학생이면 가장 잘하는 학과 특기를 가르치는 선생님도 (같은 사람이면 한 번)
function tcHrAdd(s, r, i) {
  if (i === 3 && ((r.h && r.h.length) || (r.vh && r.vh.length))) return;
  const h = r.hs, g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]], hr = tcHrId(s, h), on = new Set([hr]), cr = [];
  if (g >= 1 && g <= 3 && sc && D) { const k = D.d.k.filter(x => sc.T[x]).sort((a, b) => schSkV(r, b) - schSkV(r, a))[0]; const t = k && ttTeOf(s, sc, r, k)[0]; if (t) on.add(t); }
  for (const id of on) {
    //   v414: 플레이어는 학교를 떠난 뒤에도 졸업한 담임 반의 실적을 받는다. 데뷔 소식은 옛 제자 소식으로 (tcalum.js tcAlMonth)
    const t = id === s.me && (!tcOn(s) || i === 3 && g > 3) ? tcMeR(s) : tcR(s, id); if (!t || t.st === 2) continue; const e = tcTe(t); e[i]++; if (t.sct === h[0]) e[8] += TC.pt[i - 1]; cr.push(t.id);
    if (i === 3 && t.id === s.me) { const m = tcAlPut(s, r, tcRel(s, r, id === hr, true), id === hr, true); if (m) tcAlCut(s); } else if (id === s.me && !s.army) tcNews(s, `제자 ${josa(srNm(r), '이가')} ${r.ag && AG[r.ag] ? `${AG[r.ag].n} ` : ''}연습생이 됐다.`);
  }
  if (i === 3 && cr.length) (s.w.P[r.id] || r).tcb = cr;
}

// ── 화면 ──
// 검색 창 학교 카드: 교장 · 교감 · 학과장, 접힌 칸에 담임 (search.js srSHTML)
function tcSrHTML(s, sc) {
  const y = schYr(s), P = [], ok = id => id && tcLive(s, sc, id), ow = schOwR(s, sc);
  if (sc.pr && ok(sc.pr[0])) P.push(srPRow(s, sc.pr[0], `교장 · ${sc.pr[1]}년부터${sc.pr[3] ? ' (연임)' : ''}`));
  if (ok(sc.vp)) P.push(srPRow(s, sc.vp, '교감'));
  for (const d of schDpL(sc)) { const e = (sc.dh || {})[d.id]; if (e && ok(e[0])) P.push(srPRow(s, e[0], `${d.n} 학과장 · ${tcTM(tcR(s, e[0]))}`)); }
  if (tcOn(s) && tcMeR(s).sct === sc.id && !tcUpMe(s) && !Object.values(sc.dh || {}).some(e => e[0] === s.me)) P.push(srPRow(s, s.me, `${tcTM(tcMeR(s))} ${s.tracks.teacher.gt ? TC_N[1] : '선생님'}`)); // v411
  if (sc.gt && sc.gt[0] !== s.me && ok(sc.gt[0])) P.push(srPRow(s, sc.gt[0], `${TC_N[1]} · ${tcTM(tcR(s, sc.gt[0]))}`));
  let h = (schOwMe(s, sc) ? srSec('학교법인') + infoTable([['이사장', `${me(s).name} · ${sc.ow[1]}년부터${sc.fo === s.me ? ' · 설립자' : ''}`]]) : ow ? srSec('학교법인') + `<div class="pbn-list">${srPRow(s, ow.id, ['이사장', `${sc.ow[1]}년부터`, sc.fo === ow.id ? '설립자' : '', WCO_TD[wcoTdOf(s, ow)]].filter(Boolean).join(' · '))}</div>` : '') + (P.length ? srSec('교직원') + `<div class="pbn-list">${P.join('')}</div>` : '');
  const H = []; for (let g = 1; g <= 3; g++) ((sc.hr || {})[y - g + 1] || []).forEach((id, i) => { if (ok(id)) H.push(srPRow(s, id, `${g}학년 ${i + 1}반 담임 · ${tcTM(tcR(s, id))}`)); });
  if (H.length) h += `<details class="sr-ch sr-hr"${UI.srHrOpen ? ' open' : ''}><summary class="sec-h">담임 <span class="n">${H.length}</span></summary><div class="pbn-list">${H.join('')}</div></details>`;
  return h;
}

// ───── v410 (14-8): 교원자격증 · 임용 시험 (기획-v410.md) ─────
// 사용자 (2026-12-24): "자격증 + 임용 시험" · "교직 과정 · 교육대학원" · "경력으로 교육대학원" (그 과목 업계 경력 5년쯤이면 대학을 안 나와도) — 세계 사람도 같은 길
// 세계 사람 r.lc [상태, 전공 (특기 열쇠 — v415: 교과는 tcG(전공, 사람)), 해, 떨어진 횟수, 점수]
//   1 교직 과정 (해 = 마치는 해 — 대학 2학년 3월부터 3년) · 2 교육대학원 (마치는 해 — 2년) · 3 교원자격증 (딴 해) · 4 임용 합격 (붙은 해). 마치기 전에 붙으면 점수만 적어 두고 마치는 3월에 4가 된다
//   lc가 있는 동안은 보관함으로 가지 않는다 (npc.js wArcOk). 다른 일을 찾았거나 (합격한 사람은 빼고) · 다섯 번 떨어졌거나 · 붙고 wt년이 지나도 자리가 없거나 · 58살이 되면 지운다 → 다른 사람과 같은 규칙
//   지금 학교에서 일하는 선생님과 학교에서 가르친 적이 있는 사람은 그 과목 합격이 있는 것으로 친다 (lc 없이)
// 세계: s.w.tcq 처음 채웠다 · s.w.tcl 3월 일을 마친 해 · s.w.tcx { y 시험을 치른 해, 시험: [해, 정원, 응시, 합격, 합격선] } — 시험은 전공마다 (학업은 교과 — tcXs)
// 플레이어 s.edu.tc { k 듣고 있는 교직 과정 교과, no 신청 창을 봤다, pr 교육실습을 했다, g 교육대학원 { k 교과, end }, l 자격증 { 교과: 딴 해 }, p 합격 { 교과: [해, 점수] }, ap 응시 { y, k 시험 (전공, 학업은 교과), r 결과 }, ay 마지막으로 응시한 해 (그만둬도 한 해에 한 교과), sk 휴학한 달 }
// 차례: 3월 (선생님 채우기 앞) tcLicY 넉 달 자라기 · 마침 · 새로 들어감 → 12월 tcExamY 여덟 달 자라기 · 정원 · 채점. 모두 npcSeeded
// TCL: em 시험 달 · fm 그만두는 횟수 · wt 붙고 기다리는 해 · ga 교육대학원 나이 (세계 사람) · iy 대학을 안 나온 사람의 업계 경력 · lv 교육대학원에 들어갈 특기 레벨
//   n 해마다 교직 과정을 시작하는 사람 · gn 교육대학원 · mn 과목마다 적어도 · gw 교육대학원에 갈 마음 { 학원 강사, 가르칠 만한 꿈을 접은 사람, 은퇴한 사람 } · sp 정원의 여유 (자리 수의 몫)
//   gr 한 해 자라기 (CO_ST_GROW의 몫 — 상태마다 교육 · 과목 · 학업) · sc 점수 [과목, 교육, 학업] · st 학업 과목 [학업, 교육] · ex 업계 경력 [한 해, 끝] · nz 그날 운 · cut 과락
//   pk 학교가 고를 때 [경력, 시험 점수, 운] · me 플레이어 [교육, 과목 — 달마다 저절로, 스트레스] · 모두 첫 어림 (14-11에서 맞춤)
// ── v415: 교과 (기획-v415.md) ──
// 사용자 (2026-12-24): "보컬/랩 저런 건 교사라기보다 트레이너 아닌가 / 교사라고 하려면 음악 문학 이런 게 어울리고" · "연극영화->연극으로 바꾸고 추천대로"
//   자격증 · 교직 과정 · 교육대학원 · 임용 시험 · 직함은 교과로. 학교의 자리 (sc.T) · 맡은 과목 (sck) · 기간제 (gt) · 지난 일 (th) · 세계 사람의 lc[1] · 지원 (jb.L)은 그대로 전공 (특기 열쇠) — 학생이 자라는 셈은 바뀌지 않는다
//   교과 열쇠는 특기 열쇠와 하나도 겹치지 않게 (잘못 넘기면 드러나게)
//   학업 (study)은 국어 · 수학 · 사회 · 과학이 함께 맡는다: 사람마다 r.sg, 적어 두지 않은 사람은 번호로 정해진 교과 (tcSg)
const TCG = {
  mus: { n: '음악', k: ['vocal', 'rap', 'guitar', 'bass', 'piano', 'keyboard', 'drum', 'compose', 'lyric'] }, dnc: { n: '무용', k: ['dance'] }, dra: { n: '연극', k: ['acting', 'variety'] }, vid: { n: '영상', k: ['direct', 'edit'] }, pnt: { n: '미술', k: ['art'] },
  kor: { n: '국어', k: ['script', 'study'] }, mth: { n: '수학', k: ['study'] }, soc: { n: '사회', k: ['study'] }, sci: { n: '과학', k: ['study'] }, eng: { n: '영어', k: ['en'] }, jpn: { n: '일본어', k: ['jp'] }, com: { n: '상업', k: ['biz'] },
};
const TCG_ST = ['kor', 'mth', 'soc', 'sci'], TCG_K = {}, TCG_TU = { 국어: 'kor', 수학: 'mth', 영어: 'eng', 사회탐구: 'soc', 과학탐구: 'sci' }; // TCG_TU: 학원 강사 과목 (tutor.js TU_SUBJ)
for (const g in TCG) for (const k of TCG[g].k) if (k !== 'study') TCG_K[k] = g;
function tcGs() { return Object.keys(TCG); }
// 임용 시험은 화면에는 교과 하나 ('음악 임용 시험' — v416, 사용자 2026-12-24 "하나로 합치기"), 정원은 안에서 전공마다 나눠 뽑는다. 정원 · 채점의 열쇠는 전공, 학업은 교과 (국어 · 수학 · 사회 · 과학)
//   교과 하나를 한데 모아 뽑아 보니 (2026-12-24) 보컬 전공만 붙어 피아노 · 작사 · 작문 자리의 87~92%를 새로 만든 사람으로 채웠다 (전공마다 나누면 0~17%)
function tcXs() { return tcKs().filter(k => k !== 'study').concat(TCG_ST); }
function tcXG(q) { return TCG_ST.includes(q) ? q : TCG_K[q] || null; }
function tcXK(q) { return TCG_ST.includes(q) ? 'study' : q; }
function tcXN(q) { const g = tcXG(q); return g ? tcGN(g) : tcSN(tcXK(q)); }
// 학업 선생님의 교과
function tcSg(r) { if (r.sg) return r.sg; let h = 0; for (const c of String(r.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return TCG_ST[h % 4]; }
// 전공 → 교과 (학업은 그 사람 x의 교과, x가 글이면 그 교과, 없으면 null)
function tcG(k, x) { return k !== 'study' ? TCG_K[k] || null : typeof x === 'string' ? x : x ? tcSg(x) : null; }
function tcGN(g) { if (!TCG[g]) { console.error('[학교] 교과가 아닌 열쇠', g); return SKILLS[g] ? SKILLS[g].n : String(g); } return TCG[g].n; }
function tcMjN(k) { return k === 'edit' ? '편집' : srSkN(k); }
// '음악' · '음악(보컬)' — 학업은 그 사람의 교과, 누구의 자리인지 모르면 '일반 교과'
function tcSN(k, x) { const g = tcG(k, x); return !g && k === 'study' ? '일반 교과' : tcGN(g); }
function tcSM(k, x) { const g = tcG(k, x); return k !== 'study' && g && TCG[g].k.length > 1 ? `${TCG[g].n}(${tcMjN(k)})` : tcSN(k, x); }
// 선생님 r의 교과 · 교과(전공) · 한 학과 안에서 부를 이름 (전공)
function tcTN(r) { return tcSN(r.sck, r); }
function tcTM(r) { return tcSM(r.sck, r); }
function tcMj(r) { return r.sck === 'study' ? tcTN(r) : tcMjN(r.sck); }
// 그 사람이 k 자리에 갈 때의 교과 (작문으로 붙었거나 가르친 국어 선생님이 학업 자리에 가면 국어)
function tcCG(r, k) {
  if (k !== 'study' || r.sck === 'study') return tcG(k, r); const g = r.lc ? tcG(r.lc[1], r) : null; if (TCG_ST.includes(g)) return g;
  const T = (r.th || []).filter(e => e.length >= 5 && e[2] !== '').map(e => e[3]); return !T.includes('study') && T.includes('script') ? 'kor' : tcSg(r);
}
// 그 학교 학업 선생님의 교과마다 수 · 가장 적은 교과 (같으면 학교마다 다른 차례로)
function tcSgC(L) { const o = {}; for (const g of TCG_ST) o[g] = 0; for (const r of L) o[tcSg(r)]++; return o; }
function tcSgL(s, sc) { return (sc.T.study || []).map(i => tcLive(s, sc, i)).filter(r => r && r.sck === 'study'); }
function tcSgLow(sc, C) { const a = [...sc.id].reduce((n, c) => n + c.charCodeAt(0), 0); return TCG_ST.map((g, i) => TCG_ST[(i + a) % 4]).reduce((m, g) => C[g] < C[m] ? g : m); }
// 학업 자리를 뽑을 때: 그 학교에 적은 교과일수록 조금 유리하다 (TCL.sb)
function tcSgB(s, sc) { const L = tcSgL(s, sc), C = tcSgC(L); return g => U.clamp(L.length / 4 - C[g], -1, 1) * TCL.sb; }
function tcSeatL(s, sc, k, L) { if (k !== 'study' || !L.length) return L; const b = tcSgB(s, sc); return L.map(e => [e[0], e[1] + b(tcCG(e[0], k)), k, e[3]]); }
//   sb 학업 자리의 교과 고르기
const TCL = {
  em: 11, fm: 5, wt: 6, ga: [24, 54], iy: 5, lv: 20, n: 95, gn: 34, mn: 2, gw: [0.12, 0.06, 0.02], sp: 0.02,
  gr: { 1: [1.3, 1, 0.5], 2: [1.5, 0.5, 0], 3: [0.6, 0.6, 0.4], 4: [0.3, 0.3, 0] },
  sc: [0.45, 0.35, 0.2], st: [0.65, 0.35], ex: [1, 10], nz: 4, cut: 20, sb: 6, pk: [0.5, 0.3, 3], me: [3, 1, 1],
};
const TCL_N = { 1: '교직 과정', 2: '교육대학원', 3: '임용 준비', 4: '임용 합격' };
// 학과마다 교직 과정에서 고를 수 있는 교과 (events.js college의 학과 이름)
const TCL_DEPT = {
  '실용음악과': ['mus'], '연극영화과': ['dra', 'vid', 'kor'], '방송연예과': ['dra', 'vid'], '영상학과': ['vid', 'pnt'], '문예창작과': ['kor'], '경영학과': ['com', 'soc'], '일반 대학': ['kor', 'mth', 'soc', 'sci', 'eng', 'jpn', 'pnt', 'dnc'],
};
// 업계 경력으로 치는 교과 — 업계 분야 (NPC_F) · 플레이어 직업 (CAREERS)
const TCL_F = { idolg: ['mus', 'dnc'], band: ['mus'], solo: ['mus'], actor: ['dra'], variety: ['dra'], vtuber: ['dra', 'mus'], model: ['dra'], voice: ['dra'], webtoon: ['pnt', 'kor'], webnovel: ['kor'] };
const TCL_J = {
  idol: TCL_F.idolg, band: TCL_F.band, solo: ['mus', 'dnc'], player: ['mus'], dancer: ['dnc'], actor: ['dra'], variety: ['dra'], youtube: ['dra', 'vid'], vidol: ['dra', 'mus'], model: ['dra'], voice: ['dra'],
  composer: ['mus'], lyricist: ['mus'], producer: ['mus'], trainer: ['mus', 'dnc'], acttrainer: ['dra'], director: ['vid'], writer: ['kor'], webtoon: ['pnt', 'kor'], webnovel: ['kor'], illust: ['pnt'], editor: ['vid'],
  animator: ['pnt'], adir: ['vid', 'pnt'], translator: ['eng', 'jpn'], marketer: ['com'], headhunter: ['com'], agency: ['com'],
};
// 전공 모두 (학교 24곳에서 가르치는 특기 스무 가지)
let TCL_KS = null;
function tcKs() { if (!TCL_KS) { const o = new Set(); for (const t in SCH_TY) for (const d of SCH_TY[t].d) for (const k of d.k) o.add(k); o.add('study'); TCL_KS = [...o]; } return TCL_KS; }

// ── 세계 사람 ──
// 지금 하는 일이 없는 사람 (학원 강사는 된다 — 학교가 데려올 때와 같게)
function tcFree(s, r) { return r.st !== 2 && r.st !== 4 && !r.tm && !r.ag && !r.sct && !r.sj && !r.va && !r.yc && !r.ps && !r.m && !!r.sk && !!r.tl && !s.people[r.id]; }
function tcV(r, k) { const v = r.sk[teachSk(k)]; return v ? v[0] : 0; }
// 그 교과의 업계 경력 (햇수 — 끝난 지 오래된 활동은 분야만 남아 있다, npc.js wArc. 업계 활동 · 트레이너 · 학원 강사 · 스태프 · 회사 직원. 학교에서 가르친 햇수는 아니다)
function tcInd(s, r, g) {
  let n = 0; const y = calY(s), has = L => !!L && L.includes(g), of = k => tcG(k, r) === g;
  for (const e of r.h || []) { const t = (s.w.T && s.w.T[e[2]]) || (npcOn(s) ? npcBy(s, e[2]) : null), f = t ? t.f : e[3]; if (f && has(TCL_F[f])) n += Math.max(0, (e[1] || y) - e[0]); }
  for (const e of r.th || []) if (of(e[3]) && (e.length === 4 || e[2] === '')) n += Math.max(0, e[1] - e[0]);
  for (const e of r.vh || []) if (has(TCL_F.vtuber)) n += Math.max(0, e[1] - e[0]);
  for (const e of r.ych || []) if (has(TCL_J.youtube)) n += Math.max(0, e[1] - e[0]);
  if (r.ij != null && of(r.ik)) n += Math.max(0, y - r.ij);
  return n;
}
// 대학을 나왔나 (고등학교 기록이 있는 사람 — 졸업하고 네 해)
function tcUniDone(r, y) { return schCrOf(r.hs) === 'uni' && y >= r.hs[2] + 7; }
// 교육대학원에 갈 수 있는 전공
function tcGsKs(s, r, y) { const u = tcUniDone(r, y); return tcKs().filter(k => tcV(r, k) >= TCL.lv && (u || k !== 'study' && tcInd(s, r, tcG(k)) >= TCL.iy)); }
function tcEdu(s, r) { if (!r.sk.edu) r.sk.edu = [1, Math.max(1, rollPot({ tal: wTalR(s, r), by: r.by }, 'edu'))]; }
function tcLicGrow(s, r, m) {
  const c = r.lc, g = TCL.gr[c[0]], k = teachSk(c[1]), p = { tal: wTalR(s, r), by: r.by }; tcEdu(s, r);
  for (const [q, x] of [['edu', g[0]], [k, g[1]], ['study', k === 'study' ? 0 : g[2]]]) if (x && r.sk[q]) for (let i = 0; i < m; i++) wGrow(s, r.sk[q], q, CO_ST_GROW * x, 1, p);
}
// 학교 자리: 과목마다 [자리 수, 다음 3월 (y + 1년)에 빌 자리]
function tcSeats(s, y) {
  const o = {}; for (const k of tcKs()) o[k] = [0, 0];
  for (const id in s.w.S) { const sc = s.w.S[id]; for (const k of schTKs(sc)) { const n = schTN(sc, k), v = (sc.T[k] || []).filter(i => { const r = tcLive(s, sc, i); return r && y + 1 - r.by < SCH.ta[1]; }).length; o[k][0] += n; o[k][1] += Math.max(0, n - v); } }
  return o;
}
// 그해 시험마다 정원: 다음 3월에 빌 자리 + 여유 − 아직 자리를 기다리는 합격자. 적어도 한 명
//   v415: 학업 자리는 학교마다 적은 교과부터 나눠 센다 (네 교과가 같은 자리를 겹쳐 세지 않게)
function tcQuota(s, y) {
  const V = {}, W = {}, o = {}, put = (r, k) => { const q = k === 'study' ? tcSg(r) : k; W[q] = (W[q] || 0) + 1; };
  for (const q of tcXs()) V[q] = [0, 0];
  for (const id in s.w.S) {
    const sc = s.w.S[id];
    for (const k of schTKs(sc)) {
      const n = schTN(sc, k), L = (sc.T[k] || []).map(i => tcLive(s, sc, i)).filter(r => r && y + 1 - r.by < SCH.ta[1]);
      if (k !== 'study') { V[k][0] += n; V[k][1] += Math.max(0, n - L.length); continue; }
      const C = tcSgC(L); for (const g of TCG_ST) V[g][0] += n / 4;
      for (let i = L.length; i < n; i++) { const g = tcSgLow(sc, C); C[g]++; V[g][1]++; }
    }
  }
  for (const id in s.w.P) { const r = s.w.P[id], c = r.lc; if (c && (c[0] === 4 || c[4]) && tcFree(s, r)) put(r, c[1]); }
  for (const id in s.w.S) { const g = s.w.S[id].gt, r = g && g[0] !== s.me ? s.w.P[g[0]] : null; if (r) put(r, g[1]); } // v411: 기간제도 정교사 자리를 기다린다
  for (const q in V) o[q] = Math.max(1, V[q][1] + 1 + Math.round(V[q][0] * TCL.sp) - (W[q] || 0));
  return o;
}
// 교직 과정을 시작하는 사람 (L — 그 학년 대학생): 자리가 많은 과목일수록 많이, 할 줄 아는 사람이 적은 과목부터
function tcUniPick(s, L, S, end) {
  const t = Object.values(S).reduce((n, e) => n + e[0], 0) || 1, on = new Set(), C = tcKs().map(k => [k, L.filter(r => tcV(r, k) > 0)]).sort((a, b) => a[1].length - b[1].length);
  for (const [k, A] of C) {
    const n = Math.max(TCL.mn, Math.round(TCL.n * S[k][0] / t));
    for (const [r] of A.filter(r => !on.has(r.id)).map(r => [r, tcV(r, k) + U.normal(0, 10)]).sort((a, b) => b[1] - a[1]).slice(0, n)) { on.add(r.id); tcEdu(s, r); r.lc = [1, k, end, 0]; }
  }
}
// 3월 (선생님을 채우기 앞): 겨울 넉 달 자라기 · 마친 사람은 자격증 (붙어 두었으면 합격) · 새로 들어가는 사람
function tcLicY(s, y) {
  const w = s.w;
  if (!w.tcq || w.tcl === y) return;
  w.tcl = y;
  npcSeeded(`${w.id}:tcl:${y}`, () => {
    const A = [], G = [];
    for (const id in w.P) {
      const r = w.P[id], c = r.lc, a = y - r.by;
      if (c) {
        if (r.st === 2 || r.st === 4 || r.sct || a > SCH.th || c[0] === 4 && y - c[2] > TCL.wt) { delete r.lc; continue; }
        if (s.people[id]) continue;
        if (!tcFree(s, r)) { if (c[0] !== 4) delete r.lc; continue; }
        tcLicGrow(s, r, 4);
        if (c[0] < 3 && c[2] <= y) r.lc = c[4] ? [4, c[1], y - 1, 0, c[4]] : [3, c[1], y, c[3] || 0];
        continue;
      }
      if (!tcFree(s, r)) continue;
      if (schCrOf(r.hs) === 'uni' && y - r.hs[2] === 4) A.push(r);
      else if (a >= TCL.ga[0] && a <= TCL.ga[1]) { const want = r.wj === 'sc' ? 1 : r.wj ? 0 : r.ij != null ? TCL.gw[0] : r.st === 3 ? (wTeach(s, r, y) ? TCL.gw[1] : 0) : TCL.gw[2]; if (want && U.chance(want)) G.push(r); }
    }
    tcUniPick(s, A, tcSeats(s, y), y + 3);
    G.sort((p, q) => (q.wj === 'sc') - (p.wj === 'sc')); let n = 0;
    for (const r of G) { if (n >= TCL.gn) break; const K = tcGsKs(s, r, y); if (!K.length) continue; const k = U.wpick(K, q => Math.pow(tcV(r, q), 2)); tcEdu(s, r); r.lc = [2, k, y + 2, 0]; n++; if (r.st === 3 && r.wj === 'sc') { delete r.wj; delete r.wjy; } }
  });
}
// 시험 점수 (그날 운 앞): v 과목 · e 교육 · u 학업 · n 업계 경력
function tcExSc(k, v, e, u, n) { return (k === 'study' ? v * TCL.st[0] + e * TCL.st[1] : v * TCL.sc[0] + e * TCL.sc[1] + u * TCL.sc[2]) + Math.min(TCL.ex[1], n * TCL.ex[0]); }
//   학업 기록이 없는 사람 (학교를 새로 세우기 전에 태어난 업계 사람)은 지능 재능의 반
function tcExR(s, r, k) { return tcExSc(k, tcV(r, k), r.sk.edu ? r.sk.edu[0] : 0, r.sk.study ? r.sk.study[0] : wTalR(s, r).intel * 0.5, tcInd(s, r, tcG(k, r))); }
// 12월: 임용 시험 채점 (그해 한 번 — 달 처리와 결과 창 가운데 먼저 온 쪽이)
function tcExamY(s, y) {
  if (!wOn(s) || !schOn(s) || !s.w.tcq) return;
  const w = s.w, X = w.tcx = w.tcx || {};
  if (X.y >= y) return;
  X.y = y;
  const Q = tcQuota(s, y), t = s.edu && s.edu.tc, me0 = t && t.ap && t.ap.y === y && !t.ap.r && tcXs().includes(t.ap.k) ? t.ap : null;
  npcSeeded(`${w.id}:tce:${y}`, () => {
    const A = {}; for (const q of tcXs()) A[q] = [];
    for (const id in w.P) {
      const r = w.P[id], c = r.lc; if (!c || !tcFree(s, r)) continue;
      tcLicGrow(s, r, 8);
      if (c[0] === 3 || c[0] < 3 && c[2] === y + 1 && !c[4]) A[c[1] === 'study' ? tcSg(r) : c[1]].push([r, tcExR(s, r, c[1]) + U.normal(0, TCL.nz)]);
    }
    if (me0) A[me0.k].push([null, tcMeSc(s, me0.k) + U.normal(0, TCL.nz)]);
    for (const k in A) {
      const L = A[k].sort((a, b) => b[1] - a[1]), ok = L.filter((e, i) => i < Q[k] && e[1] >= TCL.cut), n = ok.length, cut = n ? Math.round(ok[n - 1][1]) : 0;
      L.forEach(([r, v], i) => {
        const p = i < n, sc = Math.max(1, Math.round(v));
        if (!r) { me0.r = [p ? 1 : 0, sc, i + 1, L.length, Q[k], cut]; return; }
        const c = r.lc;
        if (p) { if (c[0] === 3) r.lc = [4, c[1], y, 0, sc]; else c[4] = sc; } else if (++c[3] >= TCL.fm) delete r.lc;
      });
      X[k] = [y, Q[k], L.length, n, cut];
    }
  });
}
// 임용에 붙은 (또는 가르친) 전공 k로 갈 수 있는 자리의 전공들: 그 전공 + 같은 교과에서 lv레벨이 넘는 전공 (v415)
function tcRKs(r, k) { return [k].concat(((TCG[tcG(k, r)] || {}).k || []).filter(q => q !== k && tcV(r, q) >= TCL.lv)); }
// 3월에 학교가 데려올 수 있는 사람 { 전공: [기록] }: 임용에 합격한 사람 · 학교에서 그 교과를 가르친 적이 있는 사람 (57살까지)
function tcPassL(s, y) {
  const o = {};
  for (const id in s.w.P) {
    const r = s.w.P[id]; if (!r.lc && !r.th || y - r.by > SCH.th || y - r.pf < GO.pf /* v435: 해임된 교장 · 큰 사고로 떠난 선생님 */ || !tcFree(s, r)) continue;
    const K = new Set((r.th || []).filter(e => e.length >= 5 && e[5] !== 1 && e[2] !== '' && schRec(s, e[4])).flatMap(e => tcRKs(r, e[3]))); if (r.lc && r.lc[0] === 4) for (const k of tcRKs(r, r.lc[1])) K.add(k); // v411: 기간제만 한 사람은 임용 합격으로 (lc)
    for (const k of K) (o[k] = o[k] || []).push(r);
  }
  return o;
}
// 학교가 고른다: 가르치는 실력 · 업계 경력 · 시험 점수 · 교직 경력 (tcHSc). v411부터 3월에는 플레이어와 함께 tcFillY가
function tcPick(s, P, k) {
  let b = null, m = -1;
  for (const r of P[k] || []) { if (r.sct) continue; const v = tcHSc(s, r, k) + U.normal(0, TCL.pk[2]); if (v > m) { m = v; b = r; } }
  return b;
}
// 처음 세계 · 하던 저장 (한 번 — tcq): 지금 대학 3 · 4학년 가운데 교직 과정을 듣는 사람, 일을 쉬는 어른 가운데 자격증 · 합격이 있는 사람
function tcLicStart(s) {
  if (s.w.tcq || !schOn(s) || !s.w.tcv) return;
  s.w.tcq = 1;
  const y = schYr(s);
  s.w.tcl = y; if (calM(s) >= 10) s.w.tcx = { y: calY(s) }; // 11 · 12월에 처음 열면 그해 시험은 건너뛴다
  npcSeeded(`${s.w.id}:tcq`, () => {
    const F = Object.values(s.w.P).filter(r => !r.lc && tcFree(s, r)), S = tcSeats(s, y);
    for (const g of [4, 5, 6]) tcUniPick(s, F.filter(r => schCrOf(r.hs) === 'uni' && y - r.hs[2] === g), S, y + 7 - g);
    const L = F.filter(r => !r.lc && !r.wj && y - r.by >= 25 && y - r.by <= 50).map(r => [r, tcGsKs(s, r, y)]).filter(e => e[1].length), on = new Set();
    for (const k of tcKs().map(k => [k, L.filter(e => e[1].includes(k)).length]).sort((a, b) => a[1] - b[1]).map(e => e[0])) {
      const C = L.filter(([r, K]) => !on.has(r.id) && K.includes(k)).map(([r]) => [r, tcV(r, k) + U.normal(0, 8)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
      C.forEach(([r], i) => { on.add(r.id); tcEdu(s, r); r.lc = i ? [3, k, y, U.int(0, 2)] : [4, k, y - 1, 0, Math.max(TCL.cut, Math.round(tcExR(s, r, k)))]; });
    }
  });
}
// 검색 창 사람 카드의 지금 줄 (search.js srNow)
function tcLcTxt(r) { return r.lc ? `${TCL_N[r.lc[0]]} (${tcSN(r.lc[1], r)})` : ''; }

// ── 플레이어 ──
function tcMe(s) { return s.edu.tc = s.edu.tc || {}; }
function tcMeV(s, k) { return lv(me(s), teachSk(k)); }
function tcMeInd(s, g) {
  let m = 0; for (const j in TCL_J) if (CAREERS[j] && TCL_J[j].includes(g)) m += jobMonths(s, j);
  if (TCG_TU[(s.tracks.tutor || {}).subj] === g) m += jobMonths(s, 'tutor'); // 학원 강사는 가르치는 과목
  return Math.floor(m / 12);
}
// 그 교과에서 시험 점수가 가장 높은 전공 (배운 특기 가운데 — 하나도 없으면 첫 전공) · 그 전공의 레벨
function tcMeMj(s, g) {
  const K = (TCG[g] || { k: [g] }).k, H = K.filter(k => has(me(s), teachSk(k))), e = lv(me(s), 'edu'), u = lv(me(s), 'study');
  return (H.length ? H : K).reduce((a, k) => a == null || tcExSc(k, tcMeV(s, k), e, u, 0) > tcExSc(a, tcMeV(s, a), e, u, 0) ? k : a, null);
}
// 임용 시험 q의 점수 · 그 교과에서 점수가 가장 높은 시험
function tcMeSc(s, q) { const k = tcXK(q); return tcExSc(k, tcMeV(s, k), lv(me(s), 'edu'), lv(me(s), 'study'), tcMeInd(s, tcXG(q))); }
function tcMeX(s, g) { const k = tcMeMj(s, g); return k === 'study' ? g : k; }
function tcMeHas(s, g) { return (TCG[g] || { k: [g] }).k.some(k => has(me(s), teachSk(k))); }
function tcMeLvT(s, g) { const k = tcMeMj(s, g); return `${srSkN(k)} ${Math.floor(tcMeV(s, k))}레벨`; }
// 플레이어가 전공 k 자리에 갈 때의 교과 (학업은 네 교과 가운데 지금 가르치는 것 → 합격 + 자격증 → 합격 → 자격증, 같으면 점수) · 그 자리에 갈 수 있나 (합격한 교과의 주 전공이거나 lv레벨부터)
function tcMeKG(s, k) {
  if (k !== 'study') return tcG(k); const t = s.edu && s.edu.tc || {}, r = tcOn(s) ? tcMeR(s) : null, on = r && r.sck === 'study' ? tcSg(r) : null, v = g => (g === on ? 1e4 : 0) + (t.p && t.p[g] ? 1e3 + t.p[g][1] + (t.l && t.l[g] ? 2e3 : 0) : t.l && t.l[g] ? 1 : 0);
  return TCG_ST.reduce((a, g) => v(g) > v(a) ? g : a);
}
function tcMeCan(s, k) { const g = tcMeKG(s, k), p = s.edu && s.edu.tc && s.edu.tc.p; return !!p && !!p[g] && (tcMeV(s, k) >= TCL.lv || tcMeMj(s, g) === k); }
// 졸업 · 수료까지 남은 달 (그 교과 교직 과정이나 교육대학원 — 아니면 null)
function tcMeLeft(s, k) { const t = s.edu.tc || {}, u = s.edu.uni; return t.k === k && u && !u.done ? u.end - s.t : t.g && t.g.k === k ? t.g.end - s.t : null; }
function tcMeGsWhy(s, g) {
  const t = s.edu.tc || {}, K = TCG[g].k, only = K.length === 1 && K[0] === 'study'; // 수학 · 사회 · 과학은 대학 졸업만
  if (t.l && t.l[g]) return '이미 자격증이 있다';
  if (!K.some(k => tcMeV(s, k) >= TCL.lv)) return `${K.length > 3 ? `${tcGN(g)} 특기` : K.map(srSkN).join(' · ')} ${TCL.lv}레벨부터`;
  return uniDone(s) || !only && tcMeInd(s, g) >= TCL.iy ? '' : only ? '대학을 졸업해야 한다' : `대학 졸업이나 업계 경력 ${TCL.iy}년`;
}
function tcMeGsKs(s) { const v = g => tcMeV(s, tcMeMj(s, g)); return tcGs().filter(g => tcMeHas(s, g) && !tcMeGsWhy(s, g)).sort((a, b) => v(b) - v(a)); }
function tcMeAll(s, f) { const o = (s.edu.tc || {})[f] || {}; return tcGs().filter(g => o[g]); }
function tcMeLearn(s, g) { let x = ''; for (const q of ['edu', teachSk(tcMeMj(s, g))]) if (!has(me(s), q)) { learnSkill(s, me(s), q); x += ` ${SKILLS[q].n} 특기를 배우기 시작했다.`; } return x; }
// 듣는 교과 (교직 과정이나 교육대학원)
function tcMeK(s) { const t = s.edu.tc; return !t ? null : t.k && inUni(s) ? t.k : t.g ? t.g.k : null; }
// 연습이 빨라지는 특기 (대학 전공과 같은 배율 — game.js schoolBonus)
function tcMeBonus(s, k) { const q = tcMeK(s); return !!q && (k === 'edu' || k === teachSk(tcMeMj(s, q))); }
// 달마다 (game.js tick — 대학의 한 달 앞). 군 복무 중에는 쉰다 (끝나는 때는 armyMonth가 미룬다)
function tcMeMonth(s) {
  if (s.army || !s.edu) return;
  const u = s.edu.uni, t = s.edu.tc;
  if (t && t.sk === s.t) return; // 전역하는 달까지 휴학
  if (inUni(s) && !u.done) {
    const left = u.end - s.t;
    if (left <= 36 && left > 24 && !(t && (t.no || t.k)) && schOn(s) && (TCL_DEPT[u.n] || []).some(g => tcMeHas(s, g))) { tcMe(s).no = 1; queueEv(s, 'tc_course', 0, {}); }
    if (t && t.k && left <= 10 && left > 1 && !t.pr) { t.pr = 1; queueEv(s, 'tc_prac', 0, {}); }
  }
  const k = tcMeK(s);
  if (!k || matRest(s)) { if (t && t.g) t.g.end++; return; }
  if (t.g) addMoney(s, -PF_FEE, '교육대학원 등록금');
  practice(s, me(s), 'edu', TCL.me[0]); practice(s, me(s), teachSk(tcMeMj(s, k)), TCL.me[1]); addStress(s, TCL.me[2]);
  if (t.g && s.t >= t.g.end) { delete t.g; tcMeLic(s, k); queueEv(s, 'tc_gs_done', 0, { k }, true); }
}
function tcMeLic(s, k) { const t = tcMe(s); (t.l = t.l || {})[k] = calY(s); milestone(s, `${age(s)}세에 ${tcGN(k)} 교원자격증을 받았다.`); }
// 대학을 졸업할 때 (game.js uniMonth): 교직 과정을 들었으면 자격증 → 교과
function tcMeUni(s) { const t = s.edu.tc; if (!t || !t.k) return null; const k = t.k; delete t.k; t.nw = k; tcMeLic(s, k); return k; }
// 그만둔다: 자격증이 나오지 않으니 미리 붙은 합격 · 기다리는 시험도 사라진다
function tcMeQuit(s, gs) {
  const t = tcMe(s), k = gs ? t.g && t.g.k : t.k; if (!k) return '';
  if (gs) delete t.g; else delete t.k;
  if (t.p) delete t.p[k];
  if (t.ap && tcXG(t.ap.k) === k && !t.ap.r) { delete t.ap; s.queue = s.queue.filter(q => q.id !== 'tc_ex_res'); }
  return gs ? '교육대학원을 그만뒀다.' : '교직 과정을 그만뒀다.';
}
E({
  id: 'tc_course', cat: '대학', title: '교직 과정', tag: 'career', wide: true, card: 'col-card',
  cond: s => inUni(s) && !(s.edu.tc && s.edu.tc.k),
  text: s => `${s.edu.uni.n} 2학년이 됐다. 교직 과정을 함께 들을까?`,
  ch: s => (TCL_DEPT[s.edu.uni.n] || []).filter(g => tcMeHas(s, g)).sort((a, b) => tcMeV(s, tcMeMj(s, b)) - tcMeV(s, tcMeMj(s, a))).map(g => ({ t: `${tcGN(g)} 교사`, h: `${tcMeLvT(s, g)} · 졸업할 때 ${tcGN(g)} 교원자격증${tcCutTxt(s, tcMeX(s, g))}`, f: s => { tcMe(s).k = g; return `${tcGN(g)} 교직 과정을 듣기 시작했다.` + tcMeLearn(s, g); } }))
    .concat([{ t: '듣지 않는다', no: 1, f: () => '교직 과정을 듣지 않기로 했다.' }]),
});
// 교육실습 (4학년 5월 — 한 번): 그 교과를 가르치는 학교 한 곳과 그 교과 선생님 (전공이 같은 사람이 있으면 그 사람)
E({
  id: 'tc_prac', cat: '대학', title: '교육실습', tag: 'career',
  cond: s => !!(s.edu.tc && s.edu.tc.k) && schOn(s),
  init(s, d) {
    const g = d.k = s.edu.tc.k, mj = tcMeMj(s, g), T = sc => tcTL(s, sc).filter(r => tcG(r.sck, r) === g), L = Object.values(s.w.S).filter(sc => T(sc).length), h = me(s).hs, mine = h && L.find(sc => sc.id === h[0]), sc = mine || U.pick(L);
    if (sc) { d.sc = sc.id; const A = T(sc), B = A.filter(r => r.sck === mj); d.n = U.pick(B.length ? B : A).n; }
  },
  text: (s, d) => d.sc ? `${s.w.S[d.sc].n}에서 한 달 동안 교육실습을 한다. ${josa(tcGN(d.k), '을를')} 가르치는 ${d.n} 선생님이 지도를 맡았다.` : '한 달 동안 교육실습을 한다.',
  ch: (s, d) => [
    { t: '수업을 직접 맡아 본다', h: '교육 연습 많이 · 스트레스 +6', f: s => { const g = tcPracUp(s, d.k, 14); return `밤늦게까지 수업을 준비해 직접 가르쳤다.${g}` + fx(s, { stress: 6 }); } },
    { t: '선생님의 수업을 돕는다', h: '교육 연습 조금', f: s => `${d.n ? `${d.n} 선생님` : '지도 선생님'}의 수업을 옆에서 도왔다.${tcPracUp(s, d.k, 7)}` },
  ],
});
function tcPracUp(s, k, n) { const a = lvi(me(s), 'edu'); practice(s, me(s), 'edu', n); practice(s, me(s), teachSk(tcMeMj(s, k)), n / 3); const b = lvi(me(s), 'edu'); return b > a ? ` (교육 ${a} → ${b}레벨)` : ''; }
// 교육대학원
E({
  id: 'tc_gs', cat: '대학원', title: '교육대학원', tag: 'career', wide: true, card: 'col-card',
  cond: s => !(s.edu.tc && s.edu.tc.g),
  text: () => `2년 동안 매달 ${fmtWon(PF_FEE)}씩 모두 ${fmtWon(PF_FEE * 24)}이 든다. 어느 교과를 공부할까?`,
  ch: s => tcMeGsKs(s).map(k => ({ t: tcGN(k), h: `${tcMeLvT(s, k)}${tcMeInd(s, k) ? ` · 업계 경력 ${tcMeInd(s, k)}년` : ''}${tcCutTxt(s, tcMeX(s, k))}`, f: s => { tcMe(s).g = { k, end: s.t + 24 }; return `교육대학원에 들어갔다. ${tcGN(k)} 교육을 공부한다.` + tcMeLearn(s, k); } }))
    .concat([{ t: '가지 않는다', no: 1, f: () => '교육대학원에 가지 않기로 했다.' }]),
});
E({
  id: 'tc_gs_done', cat: '대학원', title: '교육대학원 졸업', tag: 'career', cond: () => true,
  text: (s, d) => `교육대학원을 마쳤다. ${tcGN(d.k)} 교원자격증을 받았다.`,
  ch: (s, d) => [{ t: '졸업한다', f: s => `교육대학원을 졸업했다. ${tcGN(d.k)} 교원자격증을 받았다.` + fx(s, { stress: -5 }) }],
});
JOB_APPLY.push({
  id: 'tc_gs', cat: 'office', side: 'staff', g: '🏫 교사', n: '교육대학원 입학', get tag() { return `2년 · 등록금 매달 ${fmtWon(PF_FEE)}`; },
  show: s => schOn(s) && age(s) >= 20 && !inUni(s) && !(s.edu.tc && s.edu.tc.g) && tcMeGsKs(s).length > 0,
  h: s => tcMeGsKs(s).slice(0, 4).map(tcGN).join(' · ') + (tcMeGsKs(s).length > 4 ? ` 밖 ${tcMeGsKs(s).length - 4}교과` : ''),
  ok: s => !s.army && !hasQ(s, 'tc_gs'), why: s => s.army ? '군 복무 중' : '',
  run: s => { queueEv(s, 'tc_gs', 0, {}); return ''; },
});
// 임용 시험 (11월 — 공채 틀, game.js gongM). 한 해에 하나. 자격증이 있거나, 시험 때 졸업 · 수료가 넉 달 안으로 남은 교과. 그 교과에서 점수가 가장 높은 전공 (tcMeX)으로 본다
function tcExOk(s, g) { const t = s.edu.tc || {}, n = tcMeLeft(s, g); return !(t.p && t.p[g]) && (!!(t.l && t.l[g]) || n != null && n - (calM(s) + 1 === TCL.em ? 0 : (TCL.em - (calM(s) + 1) + 12) % 12) <= 4); }
function tcCutTxt(s, k) { const X = s.w && s.w.tcx && s.w.tcx[k]; return X && X[2] ? ` · 지난 임용 시험 ${X[3] ? `합격선 ${X[4]}점 (${X[2]}명 가운데 ${X[3]}명)` : `합격자 없음 (${X[2]}명 응시)`}` : ''; } // v411: 교과를 고를 때
function tcExLine(s, g) { const k = tcMeX(s, g), X = s.w.tcx && s.w.tcx[k], q = tcQuota(s, calY(s))[k]; return [TCG[g].k.length > 1 ? `내 전공 ${tcMjN(tcXK(k))}` : '', `예상 모집 ${q}명`, X && X[2] ? `지난 시험 ${X[2]}명 가운데 ${X[3]}명 합격${X[3] ? ` · 합격선 ${X[4]}점` : ''}` : '', `내 점수 ${Math.round(tcMeSc(s, k))}점쯤`].filter(Boolean).join(' · '); }
for (const k of tcGs()) JOB_APPLY.push({
  id: 'tc_ex_' + k, cat: 'office', side: 'staff', g: '🏫 교사', gong: { k: 'tc' }, get n() { return `${tcGN(k)} 임용 시험`; }, tag: '',
  show: s => schOn(s) && tcExOk(s, k), h: s => tcExLine(s, k),
  ok: s => !s.army && tcExOk(s, k) && !(s.edu.tc.ay === calY(s) && calM(s) + 1 === TCL.em),
  why: s => s.army ? '군 복무 중' : s.edu.tc && s.edu.tc.ay === calY(s) ? '올해 시험은 이미 봤다' : '교원자격증이 있어야 한다',
  run: s => { const q = tcMeX(s, k); Object.assign(tcMe(s), { ap: { y: calY(s), k: q }, ay: calY(s) }); queueEv(s, 'tc_ex_res', 1, { y: calY(s), k: q }, true); return `${tcGN(k)} 임용 시험을 봤다. 결과는 다음 달에 나온다.`; },
});
E({
  id: 'tc_ex_res', cat: '임용', title: '임용 시험 결과', tag: 'career', keepPop: true,
  cond: s => !!(s.edu.tc && s.edu.tc.ap),
  init(s, d) { if (d.r) return; tcExamY(s, d.y); const t = s.edu.tc, r = d.r = t.ap.r || [0, Math.round(tcMeSc(s, d.k)), 1, 1, 0, 0]; if (r[0]) (t.p = t.p || {})[tcXG(d.k)] = [d.y, r[1]]; }, // 창이 밀렸다 다시 떠도 같은 결과 — 응시 기록 (ap)은 답할 때 지운다
  text: (s, d) => { const r = d.r; return `${tcXN(d.k)} 임용 시험에 ${r[0] ? '합격했다!' : '떨어졌다.'}\n\n내 점수 ${r[1]}점 · ${r[3]}명 가운데 ${r[2]}등\n${r[4]}명 모집${r[5] ? ` · 합격선 ${r[5]}점` : ''}`; },
  ch: (s, d) => [{ t: d.r[0] ? '기뻐한다' : '다시 준비한다', f: s => { delete s.edu.tc.ap; if (d.r[0]) { milestone(s, `${age(s)}세에 ${tcGN(tcXG(d.k))} 임용 시험에 합격했다.`); return `${tcXN(d.k)} 임용 시험에 합격했다.` + fx(s, { stress: -6 }); } return `${tcXN(d.k)} 임용 시험에 떨어졌다.` + fx(s, { stress: 4 }); } }],
});
// 화면: 대학 창 · 교육대학원 창 (ui.js) — 표 줄과 그만두기 단추
function tcMeRows(s) {
  const t = s.edu.tc || {}, L = tcMeAll(s, 'l'), P = tcMeAll(s, 'p'), o = [];
  if (t.k && inUni(s)) o.push(['교직 과정', tcGN(t.k)]);
  if (t.g) o.push(['교육대학원', `${tcGN(t.g.k)} · ${ymLater(s, t.g.end - s.t)} 졸업`]);
  if (L.length) o.push(['교원자격증', L.map(tcGN).join(' · ')]);
  if (P.length) o.push(['임용 합격', P.map(tcGN).join(' · ')]);
  return o;
}
function tcQuitRow(s, gs) { const t = s.edu.tc || {}, k = gs ? t.g && t.g.k : t.k; return k ? actRow({ t: gs ? '교육대학원' : '교직 과정', note: tcGN(k), btn: '그만두기', ok: true, why: '', run: s => tcMeQuit(s, gs) }) : ''; }

// ───── v411 (14-8): 교사 되기 · 과목 교사 · 호봉 · 겸직 금지 (기획-v411.md) ─────
// 사용자 (2026-12-24): "햇수대로 (호봉)" · 교사인 동안 다른 직업은 전혀 겸하지 못한다 (저작권료 · 이자 · 개인 연습은 그대로)
// 플레이어 s.tracks.teacher { st, r 교사 기록, gt 1 기간제, months, way 수업 방식, b 3월에 맡은 학생들의 특기 × 10 { 번호: 값 }, sub 군 복무 동안 대신 맡은 사람 [번호, 임용 점수], hist, endNote }
//   r은 세계 선생님과 같은 칸 { id, sct, sck, scy, te, th } — 특기 · 이름 · 태어난 해는 진짜 사람에서 읽는다 (tcMeR — 저장하지 않는 칸). s.w.P에는 넣지 않는다 (세계의 모든 순회에 플레이어가 섞인다)
//   자리는 세계 선생님과 같은 sc.T[과목]에 s.me. 자리의 번호 → 기록은 늘 tcR로 읽는다
// 기간제 (이즈가 정함 — 보컬 선생님 자리는 22년에 여섯 해만 났다): 학교마다 정원 밖 한 자리, 1년 계약 (한 학교 gt년까지 이어진다). 그 과목에 빈자리가 나면 먼저 정교사가 된다. 세계 사람도 같은 자리
//   sc.gt [번호, 과목, 시작한 해, 임용 점수] · 지난 일 th의 여섯째 칸 1. sc.T에 넣지 않는다 — 다른 선생님이 맡은 반이 밀리지 않게 (tcOf: 그 과목 반의 1 / (정원 + 1)을 나눠 맡는다)
//   계약이 끝나면 임용 합격 (lc 4)으로 돌아가 다시 기다린다. 담임 · 학과장 · 교감은 하지 않는다
// 지원: s.edu.tc.jb { y 부임할 해, L ['학교.과목' …] } (2월 — 공채 틀 gong 'tj') → 3월 tcFillY가 세계 합격자와 같은 점수로 겨룬다 → 붙은 자리는 비워 두고 (s.w.tcw { t, L [[학교, 과목, 1 기간제]] }) 창 tc_hire에서 정한다. 고르지 않은 자리는 바로 다른 사람이
// 3월 차례 (school.js schTeachY): 떠난 선생님 정리 → 교장 · 교감 → 기간제 (tcGtY 전환 · 만료) → 빈 과목 · 기간제 채우기 (tcFillY) → 학과장 → 반 나누기 → 담임 · 3월 특기 (tcHomes)
// TCJ: jm 지원하는 달 · gt 기간제로 한 학교에 있는 해 (0이면 기간제 자리가 없다) · hy 뽑을 때 교직 경력 [한 해, 끝] · rp 플레이어의 평판 · pay 월급 [1호봉, 한 호봉, 마지막 호봉] · ind 업계 경력 몇 해가 한 호봉
//   way 수업 방식 { [수업, 대회 · 공연 지도, 스트레스] } — 가르치는 실력에 더한다 · up 달마다 [교육, 과목, 스트레스]. 모두 첫 어림 (14-11에서 맞춤)
const TCJ = {
  jm: 2, gt: 4, hy: [0.4, 15], rp: 0.1, pay: [260e4, 8e4, 40], ind: 2, up: [0.9, 0.5, 2],
  way: { even: ['고르게 가르치기', 0, 0, 0, '📖'], focus: ['집중 지도', 5, 0, 1.5, '✏️'], stage: ['실전 위주로 가르치기', -3, 12, 0.5, '🏆'] },
};
// ── 뽑는 점수 · 후보 ──
function tcHSc(s, r, k) { return tpTeach(r, k) + Math.min(TCL.ex[1], tcInd(s, r, tcCG(r, k))) * TCL.pk[0] + tcExV(s, r, r.lc && r.lc[4] || 40) * TCL.pk[1] + Math.min(TCJ.hy[1], tcYrs(s, r)) * TCJ.hy[0]; } // v413: 교직 3년부터는 평가로 (tcExV)
//   sc: 그 학교의 학업 자리면 교과 고르기 (tcSgB)도
function tcMeHSc(s, k, sc) {
  const g = tcMeKG(s, k), p = (s.edu.tc && s.edu.tc.p || {})[g], r = tcMeR(s);
  return (sc && k === 'study' ? tcSgB(s, sc)(g) : 0) + (lv(me(s), 'edu') + tcMeV(s, k)) / 2 + Math.min(TCL.ex[1], tcMeInd(s, g)) * TCL.pk[0] + tcExV(s, r, p ? p[1] : 40) * TCL.pk[1] + (r ? Math.min(TCJ.hy[1], tcYrs(s, r)) : 0) * TCJ.hy[0] + (s.rep - 50) * TCJ.rp;
}
// 후보 { 전공: [[기록, 점수, 전공]] }. fc: 다음 3월을 미리 볼 때 — 그때 교직 과정 · 교육대학원을 마치는 합격자도
function tcCand(s, y, fc) {
  const P = tcPassL(s, y), o = {};
  if (fc) for (const id in s.w.P) { const r = s.w.P[id], c = r.lc; if (c && c[0] < 3 && c[4] && c[2] <= y && tcFree(s, r)) for (const k of tcRKs(r, c[1])) (P[k] = P[k] || []).push(r); }
  for (const k in P) o[k] = P[k].map(r => [r, tcHSc(s, r, k), k]);
  return o;
}
// 한 자리를 두고 겨룬다: L [[기록, 점수, 과목] …] · me 플레이어의 점수 (지원하지 않았으면 null) → { e 뽑힌 사람, me 플레이어가 1등, rk 플레이어의 등수, n 지원자 수 }
function tcDraw(L, me) {
  const mv = me == null ? null : me + U.normal(0, TCL.pk[2]); let b = null, m = -Infinity, up = 0;
  for (const e of L) { const v = e[1] + U.normal(0, TCL.pk[2]); if (mv != null && v > mv) up++; if (v > m) { m = v; b = e; } }
  return { e: b, me: mv != null && !up, rk: up + 1, n: L.length + (mv != null ? 1 : 0) };
}
function tcFmS(s) { return Object.values(s.w.S).sort((a, b) => b.fm - a.fm || (a.id < b.id ? -1 : 1)); }
function tcTrim(A, n) { for (let i = A.length - 1; i >= 0 && A.length > n; i--) if (!A[i]) A.splice(i, 1); }
function tcGtYrs(r, sid) { return (r && r.th || []).reduce((n, e) => n + (e[5] === 1 && e[4] === sid ? e[1] - e[0] : 0), 0); }
function tcGtOk(r, sid, k) { return !r.sct && !!r.lc && (r.lc[0] === 4 || !!r.lc[4]) && r.lc[1] === k && tcGtYrs(r, sid) < TCJ.gt; }
function tcGtL(sc, C, f) { const L = []; for (const k of schTKs(sc)) for (const e of C[k] || []) if (tcGtOk(e[0], sc.id, k) && (!f || f(e[0]))) L.push(e); return L; }
function tcGtPut(s, sc, r, k, y) { const v = r.lc && r.lc[4] || 40; schTHire(s, sc, k, y, null, false, r); sc.gt = [r.id, k, y, v]; }
// 기간제 · 대신 맡던 일이 끝난다: 임용 합격으로 돌아가 다시 기다린다
function tcGtOut(s, r, k, v, y) { const old = y - r.by >= SCH.ta[1]; schTEnd(s, r, r.st === 2 && r.dy ? r.dy : y, r.st !== 2, 1); if (r.st !== 2 && !old && y - r.by <= SCH.th && !s.people[r.id]) r.lc = [4, k, y - 1, 0, v]; }

// ── 3월 ──
// 기간제: 세상을 떠남 · 진짜 사람이 됨 · 정년 · 없어진 과목 → 끝. 그 과목에 빈자리가 났으면 정교사로 · 한 학교에서 gt년을 채웠으면 끝
function tcGtY(s, y) {
  for (const sc of Object.values(s.w.S)) {
    const g = sc.gt; if (!g) continue;
    const [id, k, y0, v] = g, my = id === s.me, r = my ? (tcOn(s) ? tcMeR(s) : null) : s.w.P[id], A = sc.T[k];
    if (!r || r.sct !== sc.id) { delete sc.gt; continue; }
    if (r.st === 2 || !my && s.people[id] || y - r.by >= SCH.ta[1] || !A || !TCJ.gt) { if (my) tcMeEnd(s, y - r.by >= SCH.ta[1] ? '정년' : '계약 만료'); else { tcGtOut(s, r, k, v, y); delete sc.gt; } continue; }
    if (!my) schTGrow(s, r);
    const n = schTN(sc, k); tcTrim(A, n); let i = A.findIndex(x => !x); if (i < 0 && A.length < n) i = A.length;
    if (i >= 0) tcGtUp(s, sc, r, i, y);
    else if (y - y0 + tcGtYrs(r, sc.id) >= TCJ.gt) { // 예전에 이 학교에서 기간제로 일한 해도 센다
       if (my) { tcMeEnd(s, '계약 만료'); queueEv(s, 'tc_gt_end', 0, { sc: sc.id, k, n: y - y0 }, true); } else { tcGtOut(s, r, k, v, y); delete sc.gt; } }
  }
}
// 기간제가 그 과목의 빈자리 (i)에 정교사로
function tcGtUp(s, sc, r, i, y) {
  const k = sc.gt[1]; schTEnd(s, r, y, false, 1); r.sct = sc.id; r.sck = k; r.scy = y; sc.T[k][i] = r.id; delete sc.gt;
  if (r.id === s.me) { delete s.tracks.teacher.gt; milestone(s, `${age(s)}세에 ${sc.n} ${tcTN(r)} 정교사가 되었다.`); addLog(s, `🏫 ${sc.n}에 ${tcTM(r)} 선생님 자리가 나서 정교사가 됐다.`, 'career'); }
}
// v413: 세계 선생님도 더 이름난 학교의 빈자리로 옮긴다 (tcMvL — 떠난 자리는 뒤에 도는 덜 이름난 학교라 같은 차례에서 채워지고, 그 과목 기간제가 있으면 먼저). 받아들인 제의 (of)는 겨루지 않는다. 플레이어가 학과장인 학과의 자리는 의견을 묻고 정한다 (tc_op)
// 빈 과목 (이름난 학교부터) → 기간제. 플레이어가 지원한 자리는 같은 점수로 겨루고, 붙으면 비워 둔다
function tcFillY(s, y) {
  const mv = [0, 0], lv = {}; TC_IVY.clear(); TC_IVF = lv; tcHqIn(s, y, mv, lv); // v429: 2월에 정해진 사람부터 부임한다 (schst.js). mv 옮긴 사람 (까닭마다) · lv 학교마다 떠난 사람
  const S = schAttrS(s), n0 = S.length, C = tcCand(s, y), J = tcMeJb(s, y), R = {}, W = [], GK = {}, M = tcMvL(s, y), of = s.edu && s.edu.tc && s.edu.tc.of, X = of && of.y === y && tcOn(s) && !s.army ? of.q : null, reg = tcOn(s) && !s.tracks.teacher.gt, hold = new Set(), ofx = sc => schTCnt(sc) + W.filter(e => e[0] === sc.id).length >= schOfCap(sc); // ofx: 교무실 자리가 다 찼다 (플레이어 몫으로 비워 둔 자리까지 — 켄고 검수)
  if (X) J.delete(X);
  //   v429: 교사들이 보는 학교의 매력 차례로 (schAttrS). 떠난 사람의 학교를 이미 지났으면 맨 뒤에 한 번 더 — 그때는 옮길 사람을 받지 않는다 (lt)
  for (let z = 0; z < S.length; z++) for (const k of schTKs(S[z])) {
    const sc = S[z], lt = z >= n0;
    const n = schTN(sc, k), A = sc.T[k] = sc.T[k] || [], op = s.w.tca && s.w.tca.op; tcTrim(A, n); let kp = lt ? W.filter(e => e[0] === sc.id && e[1] === k && !e[2]).length + (op && op[0] === sc.id && op[1] === k ? 1 : 0) : 0; // kp: 다시 도는 학교에서 플레이어가 붙은 자리 · 의견을 기다리는 자리 (켄고 검수)
    for (let i = 0; i < Math.max(n, A.length); i++) {
      if (A[i]) continue; if (kp > 0) { kp--; continue; }
      const full = ofx(sc) || sc.br && A.filter(Boolean).length + W.filter(e => e[0] === sc.id && e[1] === k && !e[2]).length >= schHireN(sc, k); // v423: 돈이 바닥난 학교 (schop.js) — 플레이어 몫으로 비워 둔 자리도 센다. 받아들인 제의는 지킨다
      if (!full && sc.gt && sc.gt[1] === k) { const g = tcLive(s, sc, sc.gt[0]); if (g) { tcGtUp(s, sc, g, i, y); continue; } }
      const q = sc.id + '.' + k; if (X === q && !R[q]) { A[i] = null; R[q] = [sc.id, k, 0, 1, 1, 1, 'of']; W.push([sc.id, k, 0]); continue; }
      if (full) continue;
      const F = (C[k] || []).filter(e => !e[0].sct && !hold.has(e[0].id));
      if (F.length > 1 && tcOpOk(s, sc, k, y)) { const ids = tcSeatL(s, sc, k, F).map(e => [e[0].id, e[1] + U.normal(0, TCL.pk[2])]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]); ids.forEach(x => hold.add(x)); tcaW(s).op = [sc.id, k, ids]; A[i] = null; queueEv(s, 'tc_op', 0, { k }, true); continue; }
      const L = tcSeatL(s, sc, k, F.concat(lt ? [] : (M[k] || []).filter(e => e[0].sct && mv[e[3] - 1] < SCH_MV.n[e[3] - 1] && (lv[e[0].sct] || 0) < SCH_MV.n[2] && tcMvOk(s, e[0], sc, e[3])))), my = J.has(q) && !W.some(e => e[0] === sc.id && e[1] === k), x = tcHireP(s, sc, k, L, my ? tcMeHSc(s, k, sc) : null, y, lt);
      if (my) { R[q] = [sc.id, k, 0, x.me ? 1 : 0, x.rk, x.n]; if (x.me) { W.push([sc.id, k, 0]); A[i] = null; continue; } }
      if (x.e && x.e[0].sct) { const f = x.e[0].sct; if (x.e[3]) mv[x.e[3] - 1]++; lv[f] = (lv[f] || 0) + 1; tcMvOut(s, x.e[0], y); if (S.findIndex(q => q.id === f) <= z && !S.slice(Math.max(n0, z + 1)).some(q => q.id === f)) S.push(s.w.S[f]); }
      A[i] = schTHire(s, sc, k, y, { [k]: L.map(e => e[0]) }, false, x.e ? x.e[0] : null).id;
    }
  }
  if (TCJ.gt) for (const sc of S) {
    if (sc.gt || sc.br /* v423 */ || ofx(sc) /* v427 */) continue;
    const K = reg ? undefined : schTKs(sc).filter(k => J.has(sc.id + '.' + k) && !(R[sc.id + '.' + k] || [])[3] && tcGtYrs(tcMeR(s), sc.id) < TCJ.gt).sort((a, b) => tcMeHSc(s, b) - tcMeHSc(s, a))[0], x = tcDraw(tcGtL(sc, C, r => !hold.has(r.id)), K ? tcMeHSc(s, K) : null);
    if (K) { const q = sc.id + '.' + K; GK[sc.id] = K; if (x.me || !R[q]) R[q] = [sc.id, K, 1, x.me ? 1 : 0, x.rk, x.n]; if (x.me) { W.push([sc.id, K, 1]); continue; } }
    if (x.e) tcGtPut(s, sc, x.e[0], x.e[2], y);
  }
  if (s.edu && s.edu.tc && s.edu.tc.jb && s.edu.tc.jb.y <= y) delete s.edu.tc.jb; if (of && of.y <= y) delete s.edu.tc.of;
  if (X) J.add(X); if (!J.size) return;
  for (const q of J) if (!R[q]) { const [a, b] = q.split('.'); R[q] = GK[a] ? [a, b, -2, 0, 0, 0, GK[a]] : [a, b, -1, 0, 0, 0]; } // -2: 한 학교의 기간제 자리는 하나라 가장 점수가 높은 과목 하나로 겨뤘다
  if (W.length) s.w.tcw = { t: s.t, L: W };
  queueEv(s, 'tc_hire', 0, { y, R: [...J].map(q => R[q]) }, true);
}
// 지원한 곳 (그해 3월까지 자격증이 나왔을 때만 — 졸업 · 수료가 밀렸으면 없던 일)
function tcMeJb(s, y) { const t = s.edu && s.edu.tc, b = t && t.jb; return new Set(b && b.y === y && !s.army && !soOn(s) ? b.L.filter(q => { const [i, k] = q.split('.'), g = tcMeKG(s, k); return s.w.S[i] && t.p && t.p[g] && t.l && t.l[g]; }) : []); }
// 학년 도중에 빈 과목 자리 하나를 채운다 (플레이어가 그만뒀거나 · 붙은 자리를 고르지 않았을 때)
function tcSeatFill(s, sc, k, C) {
  const y = schYr(s), A = sc.T[k]; if (!A) return; const i = A.findIndex(x => !x); if (i < 0 || tcOfFull(sc) /* v427 */ || sc.br && A.filter(Boolean).length >= schHireN(sc, k) /* v423 */) return;
  const g = sc.gt && sc.gt[1] === k && sc.gt[0] !== s.me ? tcLive(s, sc, sc.gt[0]) : null; if (g) { tcGtUp(s, sc, g, i, y); tcRebase(s, sc, k, g.id); return; } // v413: 그 과목 기간제가 먼저 (3월과 같게)
  const L = tcSeatL(s, sc, k, ((C || tcCand(s, y))[k] || []).filter(e => !e[0].sct)), x = tcHireP(s, sc, k, L, null, y, true);
  A[i] = schTHire(s, sc, k, y, { [k]: L.map(e => e[0]) }, false, x.e ? x.e[0] : null).id; tcRebase(s, sc, k, A[i]);
}
// 비워 둔 자리를 다른 합격자가 맡는다 (but: 플레이어가 고른 자리)
function tcWaitFill(s, but) {
  const W = s.w.tcw; if (!W) return; delete s.w.tcw;
  npcSeeded(`${s.w.id}:tcw:${s.t}`, () => {
    const C = tcCand(s, schYr(s));
    for (const e of W.L) {
      const sc = s.w.S[e[0]]; if (!sc || but && but[0] === e[0] && but[1] === e[1] && but[2] === e[2]) continue;
      if (!e[2]) tcSeatFill(s, sc, e[1], C); else if (!sc.gt) { const x = tcDraw(tcGtL(sc, C), null); if (x.e) { tcGtPut(s, sc, x.e[0], x.e[2], schYr(s)); tcRebase(s, sc, x.e[2], x.e[0].id); } }
    }
  });
  SCH_LM.delete(s.w);
}
// 3월 뒤에 선생님이 바뀐 과목: 맡은 학생들의 특기를 다시 잰다 (가르친 학생 수는 새로 온 사람 id만 더한다)
function tcRebase(s, sc, k, id) {
  ttMoved(s); const A = tcSum(s); // v426: 다른 과목 선생님은 는 만큼을 지키고 (schtt.js)
  for (const [i, r] of tcAT(s, sc)) { if (r.sck !== k) continue; const a = A[i], e = tcTe(r); e[5] = a ? Math.round(a[0] * 10) : 0; e[6] = a ? a[1] : 0; if (i === id && a) e[0] += a[1]; }
  tcMeB(s);
}

// ── 플레이어의 학교 ──
function tcMySc(s) { const r = tcMeR(s); return r && r.sct && schOn(s) ? s.w.S[r.sct] : null; }
// 맡은 학생 [[기록, 번호] …] (학년 · 반 차례)
function tcMyStu(s) {
  const sc = tcOn(s) && !s.army ? tcMySc(s) : null, r = tcMeR(s), o = []; if (!sc) return o;
  const y = schYr(s), k = r.sck;
  schEach(s, (x, id) => { const h = x.hs, g = y - h[2] + 1; if (h[0] === sc.id && g >= 1 && g <= 3 && x.st !== 2 && schSkV(x, k) && SCH_D[h[1]] && ttTeOf(s, sc, x, k).includes(s.me)) o.push([x, id]); });
  return o.sort((a, b) => b[0].hs[2] - a[0].hs[2] || String(a[0].hs[1]).localeCompare(String(b[0].hs[1])) || a[0].hs[4] - b[0].hs[4] || schSkV(b[0], k) - schSkV(a[0], k));
}
function tcMeB(s) { if (!tcOn(s) || s.army) return; const t = s.tracks.teacher, k = t.r.sck; t.b = {}; for (const [x, id] of tcMyStu(s)) t.b[id] = Math.round(schSkV(x, k) * 10); }
// 호봉: 1 + 교직 경력 (기간제 · 군 복무로 쉰 동안도) + 그 교과 업계 경력 ÷ ind
function tcHb(s, k) { const r = tcMeR(s); return Math.min(TCJ.pay[2], 1 + (r ? tcYrs(s, r) : 0) + Math.floor(tcMeInd(s, tcMeKG(s, k)) / TCJ.ind)); }
function tcPay(s, k) { return TCJ.pay[0] + (tcHb(s, k) - 1) * TCJ.pay[1]; }
function tcWay(s) { const t = s.tracks.teacher; return TCJ.way[t && t.way] ? t.way : 'even'; }
// 그 학교 그 과목 선생님들 (정원 + 기간제)의 가르치는 실력 평균 — m 0 수업 (school.js schLm) · 1 대회 · 공연 지도 (schCoach). 플레이어는 수업 방식만큼 다르다
function tcKAvg(s, sc, k, m) {
  const L = (sc.T[k] || []).concat(sc.gt && sc.gt[1] === k ? [sc.gt[0]] : []).map(i => tcR(s, i)).filter(r => r && r.sct === sc.id && r.st !== 2);
  return L.length ? L.reduce((a, r) => a + tpTeach(r, k) + (r.id === s.me ? TCJ.way[tcWay(s)][1 + m] : 0), 0) / L.length : null;
}
// 회사: 직접 세운 회사는 모든 분야를 CEO에게 맡겼을 때만 (game.js jobTags 'ceoall')
function tcCoOk(s) { return !trackOn(s, 'agency') || jobTags(s, 'agency').has('ceoall'); }
function tcCoWhy(s) { return trackOn(s, 'agency') && !s.tracks.agency.hire && !tcCoOk(s) ? '회사의 모든 분야를 CEO에게 맡겨야 한다' : ''; }
// 부임하면 그만두는 일
function tcQuitIds(s) { return CAREER_IDS.filter(id => id !== 'teacher' && CAREERS[id] && trackOn(s, id) && !(id === 'agency' && tcCoOk(s))); }
function tcQuit1(s, id) { if (id !== 'agency') return jobQuitNow(s, id); if (!s.tracks.agency.hire) return null; const x = hireEnd(s, '교사 부임'); return trackOn(s, id) ? null : { logs: [x], hs: [] }; }
// 미리 해 본다 (저장을 복사해서 — inbox.js walkTry와 같게): { L [[직업, 위약금 같은 말]], bad 그만둘 수 없는 일 }
let TC_QT = null;
function tcQuitTry(s) {
  const ids = tcQuitIds(s); if (!ids.length) return { L: [], bad: '' };
  const key = [s.t, s.log.length, Math.round(s.money), ids.join()].join('|'); if (TC_QT && TC_QT[0] === key) return TC_QT[1];
  const tap = MONEY_TAP, e0 = EV_E0, o = { L: [], bad: '' }; MONEY_TAP = null;
  try { const c = JSON.parse(JSON.stringify(s)); for (const id of ids) { if (!trackOn(c, id)) continue; const q = tcQuit1(c, id); if (!q) { o.bad = id; break; } o.L.push([id, q.hs.filter(Boolean).join(' · ')]); } } catch (e) { o.bad = ids[0]; } finally { MONEY_TAP = tap; EV_E0 = e0; }
  TC_QT = [key, o]; return o;
}
// 새 직업 칸 (예전 칸에서 이어지는 것: 옛 제자 · 거절한 제의 · 지난 평가)
function tcTrk(s, r) { const old = s.tracks.teacher || {}, t = s.tracks.teacher = { st: 'active', r, months: 0, way: old.way || 'even', hist: old.hist || [] }; for (const x of ['al', 'am', 'ay', 'no', 'noPr', 'evy']) if (old[x]) t[x] = old[x]; return t; }
// 다른 직업에서 온 제의 · 기다리던 지원 결과 · 예약은 없던 일 (g 기간제 — 학교 지원 예약은 그대로)
function tcClean(s, g) { s.inbox = []; s.queue = s.queue.filter(q => !(q.d && q.d.jr) && !['offer', 'ceo_offer', 'sf_ceo', 'emp_scout', 'contract_nego', 'scout_work', 'ap_open'].includes(q.id)); if (s.apBook) s.apBook = s.apBook.filter(b => /^tc_ex_/.test(b.id) || g && /^tc_ap_/.test(b.id)); }
// 부임 (e [학교, 과목, 1 기간제])
function tcJoin(s, e) { // v413: 정교사가 다른 학교로 옮길 때도 (학과장 햇수 te · 거절한 제의 no는 이어진다)
  const [sid, k, g] = e, sc = s.w.S[sid], y = schYr(s), W = s.w.tcw, A = sc && sc.T[k], kg = tcMeKG(s, k);
  if (!W || !A || !W.L.some(x => x[0] === sid && x[1] === k && x[2] === g)) return '그 자리는 이미 다른 사람이 맡았다.';
  const ids = tcQuitIds(s), out = []; for (const id of ids) { if (!trackOn(s, id)) continue; const q = tcQuit1(s, id); if (!q) { tcWaitFill(s); return `${josa(jobName(id), '을를')} 그만둘 수 없어 부임하지 못했다.`; } out.push(jobName(id)); addLog(s, q.logs.filter(Boolean).join(' '), 'career'); }
  if (tcOn(s)) tcMeEnd(s, '학교 옮김');
  const old = s.tracks.teacher || {}, r = old.r && old.r.id === s.me ? old.r : { id: s.me }, t = tcTrk(s, r); r.sct = sid; r.sck = k; r.scy = y; if (k === 'study') r.sg = kg; // v415: 국어 · 수학 · 사회 · 과학 가운데 합격한 교과
  if (g) t.gt = 1;
  if (g) sc.gt = [s.me, k, y, (s.edu.tc.p[kg] || [0, 40])[1]]; else A[A.findIndex(x => !x)] = s.me;
  tcWaitFill(s, e); tcRebase(s, sc, k, s.me); SCH_LM.delete(s.w);
  tcClean(s, g);
  milestone(s, `${age(s)}세에 ${sc.n} ${tcTN(r)} ${g ? '기간제 ' : ''}선생님이 되었다.`);
  return `${sc.n}에 ${tcTM(r)} ${g ? '기간제 ' : ''}선생님으로 부임했다. ${tcHb(s, k)}호봉 월 ${fmtWon(tcPay(s, k))}. 맡은 학생 ${tcMyStu(s).length}명.${out.length ? ` ${josa(out.join(' · '), '은는')} 그만뒀다.` : ''}`;
}
// 학교를 떠난다: 과목 자리는 곧바로 다른 합격자가 (3월 정리 중이면 — 정년 · 계약 만료 · 학교 옮김 — 그 차례에서). 기간제 자리는 다음 3월에
function tcMeEnd(s, why) {
  const t = s.tracks.teacher, r = tcMeR(s), sc = tcMySc(s); if (!tcOn(s) || !sc) return '';
  const k = r.sck, g = !!t.gt, vp = sc.vp === s.me, pr = !!sc.pr && sc.pr[0] === s.me, n = `${sc.n} ${tcUp(s) ? tcUp(s) : `${tcTN(r)} ${g ? '기간제 ' : ''}선생님`}`, y3 = ['정년', '학과 폐지', '임기 만료', '학교가 문을 닫음' /* v437 */].includes(why); if (!s.army) tcAlKeep(s); if (!y3) tcaFill(s); tcHrOut(s); tcSubEnd(s);
  if (y3) { for (const d in sc.dh || {}) if (sc.dh[d][0] === s.me) delete sc.dh[d]; } else tcDhOff(s, sc, s.me); if (vp) delete sc.vp; if (pr) { delete sc.pr; delete sc.go; delete sc.dlg; delete sc.tw; delete sc.en; delete sc.tn; delete sc.nx; delete sc.bn; delete t.sb; } // v413: 3월 정리 중이면 (정년 · 학과 폐지) 그 차례에서 고른다
  const A = sc.T[k], i = A ? A.indexOf(s.me) : -1; if (i >= 0) A[i] = null; if (sc.gt && sc.gt[0] === s.me) delete sc.gt;
  schTEnd(s, r, schYr(s), false, pr ? 5 : vp ? 4 : g ? 1 : 0); delete t.b; delete t.gt; t.st = 'ended'; t.endNote = `${n} (${why})`; (t.hist = t.hist || []).push(t.endNote);
  if (vp && !y3) tcVpFill(s, sc); if (pr && !y3) tcPrFill(s, sc);
  if (i >= 0 && !y3) npcSeeded(`${s.w.id}:tcq:${s.t}`, () => tcSeatFill(s, sc, k));
  SCH_LM.delete(s.w); if (!s.army && why !== '학교 옮김' && typeof coArmyOut === 'function') coArmyOut(s, '학교를 떠나서');
  return n;
}
// 3월 정리 (school.js schTeachY): 플레이어의 자리를 그대로 둘지
function tcMeKeep(s, sc, k, on, y) {
  const r = tcMeR(s); if (!tcOn(s) || !r || r.sct !== sc.id || r.sck !== k) return false;
  if (on && y - r.by < SCH.ta[1]) { const b = t => t.sub && s.w.P[t.sub[0]], x = b(s.tracks.teacher); if (x) { if (x.st === 2 || s.people[x.id] || y - x.by >= SCH.ta[1]) tcSubEnd(s); else schTGrow(s, x); } return true; }
  const n = tcYrs(s, r) ; tcMeEnd(s, on ? '정년' : '학과 폐지'); if (!s.army) queueEv(s, 'tc_ret', 0, { sc: sc.id, k, n, why: on ? 1 : 0 }, true); return false;
}
// ── 군 복무: 휴직 — 기다리던 합격자 한 사람이 기간제로 대신 맡는다 (자리는 플레이어의 것 그대로 — tcR이 그 사람을 읽는다) ──
function tcArmyIn(s) {
  if (!tcOn(s)) return ''; const sc = tcMySc(s);
  if (s.tracks.teacher.gt) { tcMeEnd(s, '입대'); return ` ${sc.n} 기간제 계약은 끝났다.`; }
  if (tcUp(s)) { const u = tcUp(s); tcMeEnd(s, '입대'); return ` ${sc.n} ${u}에서 물러났다.`; }
  tcaFill(s); tcHrOut(s); tcDhOff(s, sc, s.me); tcSubGo(s); const b = s.tracks.teacher.sub, // v413: 학과장은 대신 맡는 사람이 오기 전에 내려놓는다
     x = b && s.w.P[b[0]]; return ` ${sc.n}에서는 휴직했다.${x ? ` 전역할 때까지 ${x.n} 선생님이 대신 맡는다.` : ''}`;
}
function tcSubGo(s) {
  const t = s.tracks.teacher, sc = tcMySc(s); if (!s.army || !tcOn(s) || !sc || t.gt || t.sub) return;
  npcSeeded(`${s.w.id}:tcs:${s.t}`, () => { const k = t.r.sck, y = schYr(s), x = tcDraw((tcCand(s, y)[k] || []).filter(e => !e[0].sct && e[0].lc), null);
    //   기다리는 합격자가 없으면 자격증만 있는 사람 (임용 준비 — 끝나면 다시 시험을 준비한다), 그마저 없으면 빈 과목처럼 새 사람
    const z = x.e ? null : tcDraw(Object.values(s.w.P).filter(r => r.lc && r.lc[0] === 3 && r.lc[1] === k && tcFree(s, r) && y - r.by <= SCH.th).map(r => [r, tcHSc(s, r, k)]), null).e, c = x.e ? x.e[0] : z ? z[0] : null, v = c && c.lc[4] || 40, lc = z ? c.lc : null;
    const r = schTHire(s, sc, k, y, null, false, c); t.sub = lc ? [r.id, v, lc] : [r.id, v]; tcRebase(s, sc, k, s.me);
  });
  SCH_LM.delete(s.w);
}
function tcSubEnd(s) { const t = s.tracks.teacher, b = t && t.sub; if (!b) return; delete t.sub; const r = s.w.P[b[0]]; if (r && r.sct) { tcGtOut(s, r, r.sck, b[1], schYr(s)); if (b[2] && r.lc) r.lc = b[2]; } SCH_LM.delete(s.w); }
function tcArmyOut(s) { if (!tcOn(s)) return; const sc = tcMySc(s); tcSubEnd(s); if (!sc) return; tcRebase(s, sc, s.tracks.teacher.r.sck, null); addLog(s, `🏫 전역해서 ${sc.n}에 복직했다.`, 'career'); }
// 자녀로 이어 하면 부모는 학교를 떠난다 (family.js — 교직 기록은 부모의 세계 기록에)
function tcCarry(s) {
  if (!schOn(s)) return; const t = s.tracks.teacher; if (tcOn(s)) tcMeEnd(s, '퇴직'); tcaFill(s); /* v427: 전 교장이 다른 학교의 제의를 기다리던 때 */ tcWaitFill(s);
  const r = t && t.r, w = r && s.w.P[r.id]; if (w) { if (r.th && r.th.length) w.th = (w.th || []).concat(r.th); if (r.te) w.te = r.te; }
}

// ── 학교 지원 (구직활동 '학교' — 해마다 2월, 결과는 3월) ──
function tcApY(s) { return calM(s) < 2 ? calY(s) : calY(s) + 1; }
// 다음 3월 { 학교.과목: [정교사 자리, 기간제 자리, 붙을 가능성] } — 정년으로 빌 자리만 안다. 가능성은 실제 후보와 같은 셈으로 60번 겨뤄 본 값
let TC_AP = null;
function tcApO(s) {
  const y = tcApY(s), t = s.edu.tc || {}, K = tcKs().filter(k => tcMeCan(s, k)), key = [s.w.id, s.t, s.log.length, K.map(k => k + tcMeKG(s, k) + Math.round(tcMeHSc(s, k) * 2)).join()].join('|'); if (TC_AP && TC_AP[0] === key) return TC_AP[1];
  const C = tcCand(s, y, true), S = schAttrS(s), o = {}, Z = [], G = [], M = tcMvL(s, y), reg = tcOn(s) && !s.tracks.teacher.gt; // v413: 옮겨 올 선생님도 (M)
  for (const sc of S) {
    if (sc.cls && sc.cls[0] <= y) continue; /* v437: 그때는 문을 닫은 학교 */ const g = sc.gt, gr = g ? tcLive(s, sc, g[0]) : null, gy = gr && y - gr.by < SCH.ta[1]; let go = !!TCJ.gt && !sc.br && (!gy || y - g[2] + tcGtYrs(gr, sc.id) >= TCJ.gt), up = false; // up: 지금 기간제가 먼저 정교사가 될 자리
    for (const k of schTKs(sc)) { let n = Math.max(0, schHireN(sc, k) /* v423 */ - (sc.T[k] || []).filter(i => { const r = tcLive(s, sc, i); return r && y - r.by < SCH.ta[1]; }).length); if (n && gy && g[1] === k && !up) { n--; up = true; go = !!TCJ.gt && !sc.br; } o[sc.id + '.' + k] = [n, 0, 0]; for (let i = 0; i < n; i++) Z.push([sc, k]); }
    if (go) { G.push(sc); for (const k of schTKs(sc)) o[sc.id + '.' + k][1] = 1; }
  }
  const Q = G.map(sc => tcGtL(sc, C)), mv = {}, ZL = {}; for (const k of K) mv[k] = tcMeHSc(s, k);
  for (const [sc, k] of Z) { const q = sc.id + '.' + k; if (!ZL[q]) ZL[q] = [tcSimL(s, sc, k, tcSeatL(s, sc, k, C[k] || [])), tcSimL(s, sc, k, tcSeatL(s, sc, k, (M[k] || []).filter(e => tcMvOk(s, e[0], sc, e[3])))), mv[k] != null ? tcSimL(s, sc, k, [[tcMePx(s, k), tcMeHSc(s, k, sc), k]])[0] : null]; }
  npcSeeded(`${s.w.id}:tca:${s.t}`, () => {
    for (let z = 0; z < 60; z++) {
      const u = new Set(), w = new Set(), mn = [0, 0], ln = {};
      for (const [sc, k] of Z) { const q = sc.id + '.' + k, x = tcSimD(s, sc, ZL[q][0].concat(ZL[q][1].filter(e => mn[e[3] - 1] < SCH_MV.n[e[3] - 1] && (ln[e[0].sct] || 0) < SCH_MV.n[2])).filter(e => !u.has(e[0])), !w.has(q) ? ZL[q][2] : null); if (x.me) { w.add(q); o[q][2]++; } else if (x.e) { u.add(x.e[0]); if (x.e[0].sct) { mn[x.e[3] - 1]++; ln[x.e[0].sct] = (ln[x.e[0].sct] || 0) + 1; } } }
      G.forEach((sc, i) => { if (!reg) for (const k of schTKs(sc)) if (mv[k] != null && !w.has(sc.id + '.' + k) && tcDraw(Q[i].filter(e => !u.has(e[0])), mv[k]).me) o[sc.id + '.' + k][2]++; const x = tcDraw(Q[i].filter(e => !u.has(e[0])), null); if (x.e) u.add(x.e[0]); });
    }
  });
  for (const q in o) o[q][2] /= 60;
  TC_AP = [key, o]; return o;
}
function tcApOn(s, sid, k) {
  const t = s.edu && s.edu.tc, g = tcMeKG(s, k); if (!t || !tcMeCan(s, k) || !schOn(s) || !s.w.tcv || !s.w.S[sid] || soOn(s) /* v437: 이사장은 교사가 될 수 없다 */ || tcOn(s) && (s.tracks.teacher.r.sct === sid || tcUpMe(s)) || tcApY(s) - me(s).by > SCH.th) return false;
  const n = tcMeLeft(s, g); if (!(t.l && t.l[g]) && !(n != null && n <= ((2 - calM(s) + 12) % 12 || 12))) return false;
  const e = tcApO(s)[sid + '.' + k]; return !!e && (e[0] > 0 || e[1] > 0 && !(tcOn(s) && !s.tracks.teacher.gt) /* v413: 정교사는 정교사 자리만 */ && tcGtYrs(tcMeR(s), sid) < TCJ.gt);
}
function tcApHas(s, sid, k) { const { jb: b, of } = s.edu.tc || {}, y = tcApY(s), q = sid + '.' + k; return !!b && b.y === y && b.L.includes(q) || !!of && of.y === y && of.q === q; }
function tcApN(k) { return `${tcSM(k, typeof S !== 'undefined' && S && S.edu && S.tracks ? tcMeKG(S, k) : null)} 선생님`; }
function tcScN(id, n) { return typeof S !== 'undefined' && S && S.w && S.w.S && S.w.S[id] ? S.w.S[id].n : n; }
// v423: 처음 24곳은 불러올 때, 그 뒤에 생긴 학교는 지금 세계에 있는 대로 (tcApSync — 학교 하나의 과목마다 한 번. 다른 세계의 학교가 남아 있어도 show가 지금 세계의 그 학교 · 그 과목 자리를 본다)
const TC_APS = new Set();
function tcApAdd(o, k) { const id = `tc_ap_${o[0]}_${k}`; if (TC_APS.has(id)) return; TC_APS.add(id); const a = {
  id, trk: 'teacher', cat: 'office', side: 'staff', g: '🏫 교사', gong: { k: 'tj' }, sch: o[0], sw: 1, get n() { return `${tcScN(o[0], o[1])} ${tcApN(k)}`; }, get pos() { return tcApN(k); }, tag: '',
  show: s => tcApOn(s, o[0], k),
  h: s => { const e = tcApO(s)[o[0] + '.' + k] || [0, 0, 0]; return [e[0] ? `정교사 ${e[0]}명` : '', e[1] && !(tcOn(s) && !s.tracks.teacher.gt) ? '기간제 1명' : '', tcApHas(s, o[0], k) ? '결과는 3월' : `합격 가능성 ${fmtPct(e[2])}`, schAl(s.w.S[o[0]]) ? `교원 수당 ${schAlN(s.w.S[o[0]])}` : ''].filter(Boolean).join(' · '); },
  ok: s => !s.army && !tcCoWhy(s) && !tcApHas(s, o[0], k), why: s => s.army ? '군 복무 중' : tcApHas(s, o[0], k) ? '지원했다' : tcCoWhy(s),
  run: s => { const t = tcMe(s), y = tcApY(s); if (!t.jb || t.jb.y !== y) t.jb = { y, L: [] }; t.jb.L.push(o[0] + '.' + k); return `${s.w.S[o[0]].n} ${tcSM(k, tcMeKG(s, k))} 선생님 자리에 지원했다. 결과는 3월에 나온다.`; },
}; JOB_APPLY.push(a); if (gateApplies.done) gateApply(a, true); }
for (const o of SCH0) for (const k of schTKs({ ty: o[2] })) tcApAdd(o, k);
let TC_APN = null; // 이미 훑은 세계와 학교 (학교 id · 연 학과)
function tcApSync(s) {
  if (!schOn(s)) return; const q = s.w.id + '|' + Object.values(s.w.S).map(sc => sc.id + (sc.od ? ':' + sc.od.join('+') : '')).join(); if (q === TC_APN) return; TC_APN = q;
  for (const sc of Object.values(s.w.S)) for (const k of schTKs(sc)) tcApAdd([sc.id, sc.n], k);
}
function tcMeSM(s, k) { return tcSM(k, tcMeKG(s, k)); }
// 기간제를 한 학교에서 전공 하나로 심사하니, 같은 학교의 나머지 전공은 한 줄로 (v415: 음악 하나로 여러 전공에 지원한다)
function tcResL(s, R) { const o = [], M = {}; for (const e of R) { const k = e[2] === -2 && e[0] + e[6]; if (k && M[k]) M[k].push(e); else { const g = [e]; if (k) M[k] = g; o.push(g); } } return o.map(g => tcResLine(s, g[0], g.map(e => tcMeSM(s, e[1])).join(' · '))); }
function tcResLine(s, e, nm) { return `${schRec(s, e[0]).n} ${nm || tcMeSM(s, e[1])}: ${e[6] === 'of' ? '제의받은 자리' : e[2] === -2 ? `기간제는 ${tcMeSM(s, e[6])} 자리로 심사했다` : e[2] < 0 ? '빈자리가 나지 않았다' : `${e[2] ? '기간제 ' : ''}${e[3] ? '합격' : '떨어졌다'} (${e[5]}명 가운데 ${e[4]}등)`}`; }
E({
  id: 'tc_hire', cat: '채용', title: '학교 채용 결과', tag: 'career', keepPop: true, wide: true, card: 'col-card',
  cond: (s, d) => !!(d && d.R && d.R.length),
  text: (s, d) => {
    const hit = d.R.some(e => e[3]), q = hit ? tcQuitTry(s) : { L: [] }, g = hit && tcOn(s) ? `${tcMySc(s).n} ${tcPosN(s)}${tcHrMy(s) ? ` · ${tcHrTx(tcHrMy(s))} 담임` : ''}` : '';
    return tcResL(s, d.R).join('\n') + (q.L.length || g ? `\n\n부임하면 그만두는 일: ${q.L.map(([id, h]) => jobName(id) + (h ? ` (${h})` : '')).concat(g || []).join(' · ')}` : '');
  },
  ch: (s, d) => {
    const L = d.R.filter(e => e[3]); if (!L.length) return [{ t: '다음 기회를 기다린다', f: s => { tcWaitFill(s); return `${d.R.every(e => e[2] === -1) ? '빈자리가 나지 않았다' : '학교 채용에 떨어졌다'}. (${d.R.map(e => `${schRec(s, e[0]).n} ${tcMeSM(s, e[1])}`).join(' · ')})`; } }];
    const q = tcQuitTry(s), w = s.army ? '군 복무 중' : tcCoWhy(s) || (q.bad ? `지금은 ${jobName(q.bad)} 일을 그만둘 수 없다` : '');
    return L.map(e => ({ t: `${schRec(s, e[0]).n} ${tcMeSM(s, e[1])} ${e[2] ? '기간제 ' : ''}선생님`, h: w || `${SR_TIER[schTier(schRec(s, e[0]))]} 학교 · ${e[2] ? '1년 계약' : '정교사'} · ${tcHb(s, e[1])}호봉 월 ${fmtWon(tcPay(s, e[1]))}`, ok: () => !w, f: s => tcJoin(s, e) }))
      .concat([{ t: tcOn(s) ? '지금 학교에 남는다' : '부임하지 않는다', no: 1, f: s => { tcWaitFill(s); return tcOn(s) ? `${tcMySc(s).n}에 남기로 했다.` : '붙은 학교에 부임하지 않기로 했다.'; } }]);
  },
});
E({
  id: 'tc_gt_end', cat: '학교', title: '기간제 계약 만료', tag: 'career', keepPop: true, cond: () => true,
  text: (s, d) => `${schRec(s, d.sc).n}에서 ${tcSM(d.k, tcMeR(s))} 기간제 선생님으로 일한 지 ${d.n}년이 됐다. 계약이 끝났다.`,
  ch: (s, d) => [{ t: '학교를 떠난다', f: s => `${schRec(s, d.sc).n} 기간제 계약이 끝났다.` }],
});
E({
  id: 'tc_ret', cat: '학교', title: (s, d) => d.why ? '정년 퇴임' : '학과 폐지', tag: 'career', keepPop: true, cond: () => true,
  text: (s, d) => d.why ? `${schRec(s, d.sc).n}에서 정년을 맞았다. 교단에 선 지 ${d.n}년.${tcTeLine(tcMeR(s)) ? `\n\n${tcTeLine(tcMeR(s))}` : ''}` : `${schRec(s, d.sc).n}에서 ${josa(tcSM(d.k, tcMeR(s)), '을를')} 가르치던 학과가 없어졌다.`,
  ch: (s, d) => [{ t: d.why ? '교단을 떠난다' : '학교를 떠난다', f: s => d.why ? `${schRec(s, d.sc).n}에서 정년 퇴임했다.` + fx(s, { stress: -10 }) : `${josa(schRec(s, d.sc).n, '을를')} 떠났다.` }],
});

// ── 소식 (한 줄) ──
function tcNews(s, x) { addLog(s, '🏫 ' + x, 'career'); }
// 3월 새 학년 (반을 나눈 뒤) · 7 · 12월 기말 시험 · 공연 · 2월 졸업
function tcNewsY(s) { const r = tcMeR(s), L = tcMyStu(s); if (!tcOn(s) || s.army) return; if (tcUpMe(s)) { tcNews(s, `새 학년 — ${tcMySc(s).n} ${tcUp(s)}${tcPrMe(s) ? ` (${tcPrTm(s)})` : ''}. ${tcHb(s, r.sck)}호봉 월 ${fmtWon(tcPayM(s))}.`); return; } const y = schYr(s), g = [1, 2, 3].map(i => L.filter(e => y - e[0].hs[2] + 1 === i).length); tcNews(s, `새 학년 — ${tcTM(r)} 학생 ${L.length}명을 맡았다 (${g.map((n, i) => n ? `${i + 1}학년 ${n}명` : '').filter(Boolean).join(' · ') || '맡은 반 없음'}). ${tcHb(s, r.sck)}호봉 월 ${fmtWon(tcPayM(s))}.`); }
function tcAvgTxt(s, L) { const t = s.tracks.teacher, k = t.r.sck, B = L.filter(e => t.b && t.b[e[1]] != null); if (!B.length) return ''; const a = B.reduce((n, e) => n + t.b[e[1]] / 10, 0) / B.length, b = B.reduce((n, e) => n + schSkV(e[0], k), 0) / B.length; return `평균 ${srSkN(k)} ${a.toFixed(1)} → ${b.toFixed(1)}`; }
function tcNewsEx(s) { const L = tcMyStu(s); if (!L.length) return; const T = L.filter(e => e[0].hs[5] === 1).map(e => srNm(e[0])); tcNews(s, `${SCH_TERM[calM(s) === 11 ? 1 : 0]} 기말 시험 — ${[tcAvgTxt(s, L), T.length ? `학과 1등 ${T.slice(0, 3).join(' · ')}${T.length > 3 ? ` 외 ${T.length - 3}명` : ''}` : ''].filter(Boolean).join(' · ')}`); }
function tcNewsSh(s, kind) { const sc = tcOn(s) && !s.army ? tcMySc(s) : null; if (!sc || !sc.sh) return; const M = new Map(tcMyStu(s).map(e => [e[1], e[0]])), y = calY(s), T = Object.keys(sc.sh).filter(d => sc.sh[d][0] === y && sc.sh[d][1] === kind && M.has(sc.sh[d][3])).map(d => `${srNm(M.get(sc.sh[d][3]))} (${SCH_D[d].d.n})`); if (T.length) tcNews(s, `${kind === 2 ? '졸업 공연' : sc.ty === 'ani' ? '작품 발표' : '교내 공연'} — 가장 주목받은 제자 ${T.join(' · ')}`); }
function tcNewsGr(s) {
  const y = calY(s), L = tcMyStu(s).filter(e => e[0].hs[2] === y - 3), r = tcMeR(s); if (!tcOn(s) || s.army) return; const n = { u: 0, i: 0 }; for (const [x] of L) { const c = schCrOf(x.hs); if (c === 'uni') n.u++; else if (c && !['work', 'asp'].includes(c)) n.i++; }
  if (L.length) tcNews(s, `맡은 3학년 ${L.length}명이 졸업했다.${n.u || n.i ? ` (${[n.u ? `대학 ${n.u}명` : '', n.i ? `업계 ${n.i}명` : ''].filter(Boolean).join(' · ')})` : ''}`);
}
// 달마다 (school.js schMonth 끝): 정하지 못한 자리를 다른 사람에게
function tcMeSch(s) { if (s.w.tcw && s.t > s.w.tcw.t) tcWaitFill(s); if (s.w.tca && s.t > s.w.tca.t) tcaFill(s); }

// ════════ 직업 ════════
CAREERS.teacher = {
  n: '교사', ic: '🏫', auto: true, emp: true,
  desc: '예술고 · 특성화고 · 외고에서 음악 · 연극 · 국어 같은 교과를 가르친다. 그 교과 교원자격증을 따고 임용 시험에 붙은 뒤 학교에 지원한다. 월급은 호봉대로 해마다 오른다. 교사인 동안 다른 직업은 가질 수 없다.',
  act: { get n() { return typeof S !== 'undefined' && S && S.w && tcUpMe(S) ? `${tcUp(S)} 업무` : '수업'; }, ic: '🏫', g: '직업 활동', get eff() { return [[typeof S !== 'undefined' && S && S.w && tcUpMe(S) ? (tcPrMe(S) ? '교육 · 사업' : '교육 · 설득') : '교육 · 가르치는 특기', '↑', 1], ['스트레스', '↑', 0]]; } }, // v413: 교감
  autoList(s, t) { return tcUpMe(s) ? [{ ic: '🏫', n: `${tcUp(s)} 업무`, eff: tcMySc(s).n }] : [{ ic: '🏫', n: '수업', eff: `학생 ${Object.keys(t.b || {}).length}명 · ${TCJ.way[tcWay(s)][0]}` }]; },
  status(s, t) { const r = tcMeR(s), sc = tcMySc(s); return t.st !== 'active' || !sc ? (t.endNote || '') : `${sc.n} ${tcPosN(s)}${tcHrMy(s) ? ` · ${tcHrTx(tcHrMy(s))} 담임` : ''} · ${tcHb(s, r.sck)}호봉 · 월급 ${fmtWon(tcPayM(s))}`; },
  short(s) { const sc = tcMySc(s); return sc ? `${sc.n} ${tcUp(s) || `${tcTN(tcMeR(s))} 선생님`}` : '교사'; },
  seg(s, t) { const sc = tcMySc(s); return sc ? `${sc.n} ${tcPosN(s)}` : '교사'; },
  title(s) { const n = tcMeR(s) ? tcYrs(s, tcMeR(s)) : 0; return n >= 25 ? '평생을 교단에 선 교사' : n >= 10 ? '제자가 많은 교사' : n ? '교사' : null; },
  cLeft(s, t) { const sc = t.gt && tcMySc(s); return sc && sc.gt ? Math.max(0, (sc.gt[2] + TCJ.gt - tcGtYrs(tcMeR(s), sc.id)) * 12 + 1 - (calY(s) * 12 + calM(s))) : null; },
  mainSk(s, t) { return t && t.r && t.r.sck && !tcUpMe(s) ? teachSk(t.r.sck) : 'edu'; },
  info(s, t) {
    const r = tcMeR(s), sc = tcMySc(s); if (!sc) return [];
    const k = r.sck, p = me(s), n = tcMeInd(s, tcG(k, r)), N = id => { const x = tcLive(s, sc, id); return x ? srNm(x) : ''; }, C = tcAT(s, sc).filter(([i, x]) => i !== s.me && tcG(x.sck, x) === tcG(k, r)).sort((a, b) => (b[1].sck === k) - (a[1].sck === k)).map(([i, x]) => `${srNm(x)}${tcTM(x) !== tcTN(x) ? ` (${tcMj(x)})` : ''}${sc.gt && sc.gt[0] === i ? ' (기간제)' : ''} · 교직 ${tcYrs(s, x)}년`);
    return [Object.assign(['학교', `${sc.n} (${SR_TIER[schTier(sc)]} · ${SCH_TY[sc.ty].n})`], { tab: 'org' }), ['맡은 일', `${tcPosN(s, 1)}${tcPrMe(s) ? ` (${tcPrTm(s)})` : ''}${tcDhMe(s) ? ` (임기 ${schYr(s) - tcDhMe(s).y0 + 1}년째)` : ''}${tcHrMy(s) ? ` · ${tcHrTx(tcHrMy(s))} 담임` : ''}`], ['호봉', `${tcHb(s, k)}호봉`], ['월급', `${fmtWon(tcPayM(s))}${tcAddL(s).length ? ` (${tcAddL(s).map(([a, b]) => `${a} 수당 ${fmtWon(b)}`).join(' · ')} 포함)` : ''}`], ['교직 경력', `${tcYrs(s, r)}년`], n ? ['업계 경력', `${n}년`] : null,
      ['내 실력', ['edu', teachSk(k)].filter(q => has(p, q)).map(q => `${SKILLS[q].n} ${lvi(p, q)}`).join(' · ')], r.te && r.te[4] != null ? ['학년 말 평가', `${r.te[4]}점${t.evy && t.evy.k === k ? ` · ${tcTM(r)} 선생님 ${t.evy.n}명 가운데 ${t.evy.rk}등 (${t.evy.y}년)` : ''}`] : null, r.te && (r.te[7] || r.te[9]) ? ['승진 경력', [r.te[7] ? `학과장 ${r.te[7]}년` : '', r.te[9] ? `담임으로 졸업시킨 반 ${r.te[9]}개` : ''].filter(Boolean).join(' · ')] : null, tcTeLine(r) ? ['교육 실적', tcTeLine(r)] : null,
      sc.pr && sc.pr[0] !== s.me && N(sc.pr[0]) ? Object.assign(['교장', N(sc.pr[0])], { tab: 'org' }) : null, sc.vp !== s.me && N(sc.vp) ? Object.assign(['교감', N(sc.vp)], { tab: 'org' }) : null, ...ttMeRow(s), C.length && !tcUpMe(s) && !tcDhMe(s) ? { h: `${tcTN(r)} 선생님`, items: C, tab: 'org' } : null].filter(Boolean);
  },
  actions(s, t) { return t.st === 'active' ? [{ t: '학교 그만두기', h: '위약금은 없다', ok: true, danger: true, confirm: '정말 교사를 그만둘까요?', run: s => { const n = tcMeEnd(s, '그만둠'); return `${josa(n, '을를')} 그만뒀다.`; } }] : []; },
  //   켜 두는 일: 수업 방식 (셋 가운데 하나는 늘 켜져 있다)
  picks(s, t) { return t.st === 'active' && !tcUpMe(s) ? Object.keys(TCJ.way).map(m => { const on = tcWay(s) === m; return { t: `${TCJ.way[m][4]} ${TCJ.way[m][0]}`, sw: true, on, tag: on ? '켜 둠' : '', btn: on ? '끄기' : '켜기', ok: true, run: s => { const t = s.tracks.teacher; t.way = on ? 'even' : m; SCH_LM.delete(s.w); return `수업 방식을 '${TCJ.way[t.way][0]}'로 정했다.`; } }; }) : []; },
  monthly(s, t) {
    if (t.st !== 'active' || !tcMySc(s)) return;
    const k = t.r.sck; t.months++; earn(s, tcPayM(s), '교사 월급', 'teacher'); if (typeof coArmyCeoQ === 'function') coArmyCeoQ(s);
    const n = slotsOn(s, 'c_teacher'), p = me(s); if (!n) return; // 자숙 · 출산으로 쉬는 달
    if (tcPrMe(s)) { practice(s, p, 'edu', TCJ.up[0] * n, 1); if (has(p, 'biz')) practice(s, p, 'biz', TCJ.up[1] * n, 1); addStress(s, TCJ.up[2] + 1); return; } // v427: 교장
    if (tcVpMe(s)) { practice(s, p, 'edu', TCJ.up[0] * n, 1); if (has(p, 'pers')) practice(s, p, 'pers', TCJ.up[1] * n, 1); addStress(s, TCJ.up[2]); return; } // v413: 교감
    practice(s, p, 'edu', TCJ.up[0] * n, 1); practice(s, p, teachSk(k), TCJ.up[1] * n, 1); addStress(s, TCJ.up[2] + TCJ.way[tcWay(s)][3] + ttMeSt(s) /* v426: 업무 과중 (schtt.js) */);
    const v = Math.floor((lv(p, 'edu') + tcMeV(s, k)) / 2); if (t.lv !== v) { t.lv = v; SCH_LM.delete(s.w); }
  },
};
function tcNowG(s) { const sc = tcMySc(s), t = s.tracks.teacher, m = tcHrMy(s), h = tcDhMe(s); return sc && !s.army && tcUpMe(s) ? [{ k: tcUp(s), big: sc.n, sub: `학생 ${Object.values(schStudents(s, sc)).reduce((n, L) => n + L.length, 0)}명` }] : sc && !s.army ? [{ k: '맡은 학생', big: `${Object.keys(t.b || {}).length}명`, sub: `${sc.n} ${tcTM(tcMeR(s))}` }].concat(m ? [{ k: '담임', big: tcHrTx(m), sub: `학생 ${tcHrStu(s).length}명` }] : []).concat(h ? [{ k: '학과장', big: h.n, sub: `임기 ${schYr(s) - h.y0 + 1}년째` }] : []) : []; }
// 직업 창 '학생' 탭 (ui.js jobStuTab)
function tcStuHTML(s) {
  const L = tcMyStu(s), t = s.tracks.teacher, m = tcHrMy(s), H = tcHrStu(s), hs = new Set(H.map(e => e[1])), rw = (x, id) => relWord({ aff: tcRel(s, x, hs.has(id), true) }); if (!L.length && !H.length) return `<div class="empty">맡은 학생이 없다.</div>`;
  const y = schYr(s), k = t.r.sck, top = x => { const q = meSchTop(x, 1)[0]; return q ? `${SKILLS[q].n} ${Math.floor(meSchLv(x, q))}` : '-'; };
  //   v412: 담임 반
  const h = m ? `<h3>${tcHrTx(m)} 담임 · ${H.length}명</h3><table class="list"><tr><th>이름</th><th>학과</th><th>지난 석차</th><th>잘하는 것</th><th>꿈</th><th>지금</th><th>관계</th></tr>${H.map(([x, id]) => `<tr><td><b>${U.esc(srNm(x))}</b></td><td>${U.esc(SCH_D[x.hs[1]].d.n)}</td><td>${x.hs[8] ? `${x.hs[5]} / ${x.hs[6]}` : '-'}</td><td>${U.esc(top(x))}</td><td>${U.esc(meSchDream(s, x) || '-')}</td><td>${U.esc(tcStuNow(s, x) || '-')}</td><td>${rw(x, id)}</td></tr>`).join('')}</table><h3>${U.esc(tcTM(tcMeR(s)))} 수업 · ${L.length}명</h3>` : '';
  if (!L.length) return h;
  return h + `<table class="list"><tr><th>이름</th><th>학년 · 반</th><th>학과</th><th>${U.esc(srSkN(k))}</th><th>이번 학년</th><th>꿈</th><th>지금</th><th>관계</th></tr>${L.map(([x, id]) => { const v = schSkV(x, k), d = t.b && t.b[id] != null ? v - t.b[id] / 10 : null; return `<tr><td><b>${U.esc(srNm(x))}</b></td><td>${y - x.hs[2] + 1}학년 ${x.hs[4]}반</td><td>${U.esc(SCH_D[x.hs[1]].d.n)}</td><td>${Math.floor(v)}</td><td>${d == null ? '-' : `${d >= 0.05 ? '+' : ''}${d.toFixed(1)}`}</td><td>${U.esc(meSchDream(s, x) || '-')}</td><td>${U.esc(tcStuNow(s, x) || '-')}</td><td>${rw(x, id)}</td></tr>`; }).join('')}</table>`;
}
// 백과사전 (직업 → 교사 — ui.js dxBox)
const TC_SD = [
  ['교과', `${tcGs().map(g => { const x = TCG[g].k.map(k => SKILLS[k].n).join(' · '); return TCG[g].n + (x === TCG[g].n ? '' : ` (${x})`); }).join(' / ')}. 교원자격증은 교과로 나온다. 임용 시험은 그 교과에서 가장 잘하는 전공으로 보고, 같은 전공 응시자끼리 겨룬다. 붙으면 그 교과 합격이 된다. 학교에서는 그 교과의 전공 하나를 맡는다. 국어 · 수학 · 사회 · 과학 선생님은 함께 학생들의 학업을 가르친다.`],
  ['교사가 되는 길', `그 교과 교원자격증을 따고 (대학 교직 과정이나 교육대학원 2년), 해마다 ${TCL.em}월에 있는 임용 시험에 붙은 뒤, ${TCJ.jm}월에 학교마다 지원한다. 졸업이나 수료를 앞두고 미리 붙은 사람도 지원할 수 있다. 결과는 3월에 나오고, 여러 곳에 붙으면 하나를 고른다.`],
  ['학교가 보는 것', `교육과 그 자리의 전공 특기를 가장 크게 보고, 업계 경력 · 임용 시험 점수 · 교직 경력 · 평판도 본다. 붙은 교과라면 ${TCL.lv}레벨이 넘는 다른 전공 자리에도 지원할 수 있다. 국어 · 수학 · 사회 · 과학은 그 학교에 적은 교과가 조금 유리하다. 지원한 실제 합격자들과 겨룬다. 이름난 학교부터 뽑는다.`],
  ['정교사와 기간제', `전공마다 있는 자리는 정년이나 승진으로 비어야 난다. 빈자리가 없어도 학교마다 기간제 한 자리가 있다. 기간제는 1년 계약이고 한 학교에서 ${TCJ.gt}년까지 이어진다. 그 전공에 빈자리가 나면 먼저 정교사가 된다. 기간제로 일한 햇수도 교직 경력이다. 일하는 동안 다른 학교에 지원할 수 있다.`],
  ['월급', `호봉대로 받는다. 1호봉 ${fmtWon(TCJ.pay[0])}에서 한 호봉마다 ${fmtWon(TCJ.pay[1])}씩 는다. 교직 경력 1년에 한 호봉, 그 교과 업계 경력 ${TCJ.ind}년에 한 호봉을 쳐 준다. 담임은 월 ${fmtWon(15e4)}, 학과장은 월 ${fmtWon(40e4)}, 교감은 월 ${fmtWon(90e4)}을 더 받는다. 학년 말 평가는 월급에 쓰지 않는다.`],
  ['수업', '플레이어의 교육과 전공 실력이 그 학교 그 전공의 수업에 들어가, 학생들이 느는 빠르기가 달라진다. 수업 방식은 셋이다. 집중 지도는 학생이 더 빨리 늘지만 스트레스가 크다. 실전 위주는 수업이 조금 느린 대신 대회와 교내 공연에 강하다.'],
  ['담임', '정교사로 교직 경력 2년을 채우면 3월에 담임 제안이 올 수 있다. 맡으면 그 반이 졸업할 때까지 이어진다. 사양하면 그해에는 다시 오지 않는다. 군대에 가면 다른 선생님이 맡는다.'],
  ['학생 사건', '두세 달에 한 번, 담임이면 조금 더 자주 학생의 일로 선택할 때가 온다. 학생은 조언과 자기 사정을 함께 보고 스스로 정한다. 가르치는 실력이 좋고 그 학생과 가까울수록 조언을 잘 받아들이고, 성격과 형편에 맞는 조언일수록 더 그렇다. 다른 선생님들도 자기 학생과 같은 일을 겪는다.'],
  ['학생이 느는 빠르기', '도움을 받은 학생은 몇 달 동안 더 빨리 는다. 시험 석차가 크게 떨어지거나 대회 · 오디션에서 떨어지면 슬럼프가 와서 몇 달 동안 느리게 늘 수 있다. 시험 석차가 크게 오른 학생은 한동안 더 빨리 는다.'],
  ['학년 말 평가', '2월마다 맡은 학생이 한 해 동안 는 만큼을 같은 전공 (국어 · 수학 · 사회 · 과학은 같은 교과) 선생님들과 견주고, 대회 상 · 연습생 · 데뷔한 제자 · 유명해진 제자를 더해 매긴다. 승진과 다른 학교 채용에 쓴다.'],
  ['학과장', `학과장 자리가 비거나 임기 ${TC.dt}년이 끝난 3월에, 그 학과 전공을 가르치는 정교사끼리 겨룬다. 교직 경력 ${TC.y[1]}년부터고, 그런 사람이 없으면 더 짧아도 된다. 교직 경력 · 가르치는 실력 · 학년 말 평가를 본다. 수업과 담임은 그대로 한다. 해마다 3월에 학과 시간표 안을 교장에게 올리고, 학과에 새 선생님을 뽑을 때 의견을 낸다. 시간표 안에서는 학년마다 전공 과목과 대회 준비 (3시간까지)의 시간을 나눈다. 보통 과목의 시간과 과목 자체는 바꿀 수 없다. 교장은 그대로 확정하거나, 선생님이 모자라면 늘린 시간을 줄여서 확정한다. 학기 중에 올린 안은 다음 학기부터 쓴다.`],
  ['업무량', `한 주 수업 시간에 담임 ${TT.hr}시간 · 학과장 ${TT.dh}시간을 더한다. ${TT.cap}시간을 넘으면 업무 과중이고, 넘을수록 수업 효과가 떨어지고 달마다 스트레스가 더 쌓인다.`],
  ['교감', `교감 자리가 빈 3월에 그 학교 정교사끼리 겨룬다. 교직 경력 ${TC.y[2]}년과 학과장 ${TC.vd}년이 있으면 먼저 보고, 그런 사람이 없으면 더 짧은 사람 가운데서 뽑는다. 학과에 들지 않는 선생님은 담임으로 반을 두 번 졸업시키면 학과장 ${TC.vd}년과 같게 친다. 교감은 수업 · 담임 · 학과장을 내려놓는다. 6월과 12월에 다음 반년 동안 힘을 실을 학과를 고르고 (그 학과 수업이 빨라지고 다른 학과는 조금 느려진다), 커진 일을 처리하고, 학과장 후보를 추천한다.`],
  ['교장', `교장 자리가 비면 그 학교 교감과, 임기를 마친 지 ${TC.fy}년 안인 다른 학교 교장 가운데서 이사장이 임명한다. 임기는 ${TC.tm}년이고 한 번 연임할 수 있다. 맡은 동안 학교 명성이 오르면 연임이 잘 된다. 한 학교의 교장은 한 번만 할 수 있다. 수업과 담임은 하지 않고, 월 ${fmtWon(120e4)}을 더 받는다. 교육 방침과 과목 시간, 담임, 교실을 정한다. 교실을 짓고 올리는 돈은 학교 돈에서 나간다. 교무실 수준이 선생님 자리 수 (${SCH_RMC.of.slice(1).join(' · ')}명)를 정한다. 학과장의 시간표 안 확정과 승진 추천은 교감에게 맡길 수 있다.`],
  ['승진 추천', '교감과 학과장은 교장이 추천하고 이사장이 정한다. 이사장이 보기에도 가장 나은 사람이면 그대로 되고, 아니면 드물게 다른 사람을 임명한다. 이사장의 성향과 학교 명성의 변화에 따라 달라진다. 다른 학교도 같다.'],
  ['교사 채용', `교장이 추천하고 이사장이 정한다. 교장은 2월에 다음 3월에 빌 자리마다 지원자를 보고 한 명을 추천한다. 지원자는 임용 합격자 · 옮기려는 다른 학교 선생님 · 이사장이 권유한 선생님이다. 뽑힌 사람은 3월에 부임하고, 3월에 새로 빈 자리는 저절로 채운다. 이사장은 성향대로 다른 사람을 고를 수도 있다. 학교의 명성 · 교원 수당 · 교사 만족도가 높을수록 좋은 지원자가 온다.`],
  ['방학 연수', `1월과 8월에 선생님들이 연수를 다녀온다. 방학마다 가는 사람 수는 연수 예산으로 정해진다 (${SM.n.join(' · ')}명). 교수법 연수는 교육, 전공 연수는 전공이 는다. 제휴 회사가 있는 학교의 전공 선생님은 업계 현장 연수를 가서 더 는다. 관리자 연수는 사업과 교육이 늘고 교감 · 학과장 · 교장을 정할 때 유리하다. 오른 능력은 그 선생님의 것이라 학교를 옮기면 가져간다.`],
  ['급식', `학생 한 명에 드는 급식비를 예산으로 정한다. 학생 만족도에 크게 닿는다.`],
  ['시설 관리', `교실은 쓸수록 닳고, 수준이 높은 교실은 더 빨리 닳는다. 시설 관리 예산이 많을수록 덜 닳는다. ${WR.old}%부터 '노후'이고, 다 닳으면 수준이 한 단계 내려간다. 기본 교실은 학교 돈으로 급히 고친다. 미리 고치면 훨씬 싸다.`],
  ['학생 만족도', `학교마다 0~100. 급식 · 교실의 수준과 닳은 정도 · 한 반 인원 · 업무가 과중한 선생님 · 장학금 · 기숙사로 해마다 2월에 움직인다. 높으면 다음 입시에 지원하는 학생이 늘고 수업이 조금 더 잘된다. 낮으면 반대다.`],
  ['기숙사', `집에서 다닐 수 없는 거리의 학교는 기숙사에 빈 방이 있어야 다닐 수 있다. 서울과 경기 · 인천은 서로 다닐 수 있고, 그 밖의 다른 지역은 멀다. 방은 학과마다 점수가 높은 사람부터 받고, 모자라면 다음 지망으로 넘어간다. 기숙사에 사는 학생은 밤에 연습을 더 한다. 수준과 운영 예산이 높을수록 더 하고 학생 만족도도 오른다. 짓고 늘리는 것은 이사장이 정한다.`],
  ['입학 홍보', `예산이 많을수록 다음 입시에 지원하는 학생이 는다. 지역 집중은 다닐 수 있는 곳의 학생에게, 전국은 멀리 사는 학생에게 크게 닿는다. 전국은 기숙사가 있어야 한다. 재능 있는 중학생 찾기는 그 학과에 재능이 뛰어난 학생에게만 크게 닿는다. 교장실 수준이 높을수록 조금 더 잘된다. 방향은 입학 요강과 함께 9월 1일에 정해진다. 홍보만으로 명성은 오르지 않는다.`],
  ['교육 연구', `교장은 선생님 몇 명을 연구 담당으로 정하고 연구 하나를 고른다. 연구 담당은 한 주에 수업을 ${RS.mx}시간까지만 맡고 나머지는 같은 과목 선생님들이 나눠 맡는다. 나눌 사람이 없으면 그대로 맡아 업무가 과중해진다. 학기가 끝날 때마다 담당의 교육과 전공 실력, 연구 예산만큼 쌓인다. 업무가 과중한 선생님은 덜 쌓는다. 연구 성과는 선생님이나 교장이 바뀌어도 학교에 남는다. 다른 학교도 똑같이 한다.`],
  ['과정 단계', `학과마다 기초 · 심화 · 전문. 학교 수업으로 빨리 늘 수 있는 레벨이 기초 ${RS.cap[1]} · 심화 ${RS.cap[2]} · 전문 ${RS.cap[3]}까지다. 선생님의 실력으로 정해지는 한계가 더 낮으면 그 한계까지다.`],
  ['새 수업 자료', `학과마다 연구해서 만든다. ${RS.mt[1] / 2}년 동안 그 학과 수업이 ${Math.round(RS.mt[2] * 100)}% 잘된다.`],
  ['특별 프로그램', `연구해서 풀고, 켜 두면 한 해 값과 담당 선생님의 시간이 든다. 대회반은 전국 대회에 더 많이 나가고 점수가 오른다. 방학 집중 캠프는 1월과 8월에 실기가 더 는다. 정기 공연 (만화애니메이션고는 정기 작품전)은 교내 공연 점수와 공연에서 캐스팅될 가능성, 학교 실적을 올린다. 업계 특강은 학기마다 활동하는 졸업생이나 업계 사람이 와서 그 학기 수업이 잘된다. 산학 실습은 제휴 회사가 있어야 하고, 2 · 3학년 수업과 제휴 회사 캐스팅, 졸업 뒤 업계 진출에 도움이 된다. 상업고와 외고에는 정기 공연과 산학 실습이 없다.`],
  ['낙하산 소문', `함께 있던 후보보다 실력이 확실히 못한 사람을 뽑거나 올리면 소문이 난다. 예전에 같은 곳에서 일한 가까운 사람이면 조금만 못해도 소문이 나고 더 크다. 교사 만족도와 학교 명성이 떨어지고, 소문은 두세 해에 걸쳐 가라앉는다. 실력이 좋은 사람을 뽑으면 가까운 사람이라도 소문이 나지 않는다. 다른 학교의 이사장도 드물게 그런다.`],
  ['교원 수당', `모든 선생님이 달마다 더 받는 돈이다. 보통은 20만 원, 높음은 45만 원 (물가에 따라 오른다). 교장이 정하고 학교 돈에서 나간다. 한 번 올리면 낮추기 어렵다. 교사 만족도가 100일 때만 한 단계 내릴 수 있고, 그러면 만족도가 20 떨어진다.`],
  ['교사 만족도', `학교마다 0~100. 업무 · 교원 수당 · 교실 수준 · 학교 명성 · 교장에 따라 해마다 2월에 조금씩 움직인다. 낮으면 선생님들이 다른 학교로 옮기려 하고, 높으면 남는다. 자기 업무가 과중하거나 승진에서 밀린 선생님은 더 옮기고 싶어 한다.`],
  ['입학 요강', `교장이 학과마다 선발 규정과 모집 인원을, 학교에 한 반 인원을 정한다. 9월 1일에 정해져 그해 11월 입시부터 쓰고, 이미 다니는 학년은 그대로다. 한 학년의 반은 일반 교실 수의 3분의 1까지 둘 수 있다. 한 반 인원이 적을수록 수업이 잘 되지만 선생님과 교실이 더 든다.`],
  ['선발 규정', '지금 실력은 전공 특기의 레벨을, 재능은 재능과 앞으로 자랄 한계를, 학업은 학업 레벨을 가장 크게 본다. 종합은 고르게 본다. 규정이 바뀐 첫해에는 지난 입시로 합격 가능성을 어림할 수 없다.'],
  ['학교 예산', `장학금 · 시설 · 운영을 다섯 단계로 짜 두면 2월에 이사장이 정한다. 그대로 승인하는 때가 많고, 드물게 한 항목을 한 단계 깎는다. 이사장의 성향 · 학교 명성의 변화 · 재정 형편 · 둘의 사이에 따라 달라진다. 시설 예산은 한 해 동안 교실을 짓고 올리는 데 쓸 수 있는 돈이고, 남으면 학교 돈에 그대로 있다. 운영 예산은 수업 효과에 조금 닿는다. 학교 돈이 바닥나면 줄어든다.`],
  ['교장과 이사장의 사이', '학교 명성이 오르고 재정이 안정되면 좋아지고, 명성이 떨어지거나 법인 돈으로 적자를 메우면 나빠진다. 예산이나 추천이 받아들여지지 않은 해에도 조금 나빠진다. 사이가 좋을수록 예산과 추천이 잘 받아들여진다.'],
  ['학교 옮기기', '정교사도 2월에 다른 학교의 정교사 자리에 지원할 수 있다. 교직 경력 5년, 지금 학교에서 2년을 채우고 평가가 좋으면 더 이름난 학교에서 제의가 오기도 한다. 옮기면 담임과 학과장은 내려놓고, 호봉 · 교직 경력 · 학과장 경력은 이어진다. 다른 선생님들도 더 이름난 학교로 옮긴다.'],
  ['다른 일', '교사인 동안 다른 직업은 가질 수 없고, 제의도 오지 않는다. 부임하면 하던 일은 모두 그만둔다. 직접 세운 회사는 모든 분야를 CEO에게 맡기면 가지고 있을 수 있다. 저작권료 · 이자 · 개인 연습은 그대로다.'],
  ['군 복무 · 정년', `군대에 가면 휴직하고, 전역할 때까지 다른 합격자가 대신 맡는다. 담임과 학과장은 내려놓는다. 기간제는 입대하면 계약이 끝난다. 정년은 ${SCH.ta[1]}세다.`],
  ['옛 제자', '졸업할 때 가까웠던 학생과 플레이어의 제자로 데뷔한 사람은 60명까지 옛 제자로 남는다. 데뷔 · 수상 · 음원 1위 · 흥행 · 은퇴 같은 큰일이 실제로 생긴 달에 소식이 온다. 한 해에 6건까지고, 가깝고 큰일일수록 먼저 온다. 학교를 떠난 뒤에도 드물게 이어진다. 자녀로 이어 하면 부모의 제자는 넘어가지 않는다.'],
  ['제자와 다시 만나기', '한 해 한두 번, 데뷔한 제자의 인사 · 유명해진 제자의 방문 · 오랜만의 만남 · 활동을 마친 제자의 고민 · 같은 학교 선생님이 된 제자를 창으로 만난다. 특강이나 강당 자리를 열면 학생들이 몇 달 동안 더 빨리 늘고 학교 실적이 오른다. 활동을 마친 제자에게 가르치는 일이나 다른 일을 권할 수 있고, 가르치는 실력이 좋고 가까울수록 잘 받아들인다.'],
  ['유명해진 제자', '시상식에서 상을 받거나, 음원 차트 1위를 하거나, 인기가 \'큰 인기\' 이상이 된 제자다. 한 사람에 한 번, 데뷔 실적을 받은 선생님의 교육 실적에 더해진다.'],
];
