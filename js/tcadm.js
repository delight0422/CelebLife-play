'use strict';
// ───── v413 (14-8): 승진 · 학교 옮기기 (기획-v413.md) ─────
// 사용자 (세계-교육-개편-기획서.txt 13장): 과목 교사 → 담임 → 학과장 → 교감 → 교장. 학과장은 학과 교육과정을 바꿀 권한이 없다 · 교감은 학년 · 학과 성과 확인과 큰 사건 처리 · 2026-12-24: 플레이는 교감까지 (교장은 14-9), 평가는 승진에만
//   세계 선생님과 같은 규칙 · 같은 점수로 겨룬다 (teacher.js tcPosts · tcHeads — 플레이어는 tcMeUp일 때만 후보)
// 저장: 사람 te[9] 담임으로 3학년을 졸업시킨 반 수 (te[7] 학과장 햇수와 함께 2월 tcEval에서 센다)
//   학교 sc.vf [학과, 반년 번호, 퍼센트] (교감이 힘을 실은 학과). 때가 지나면 저절로 효력이 없다
//   플레이어 t: evy 지난 평가 { y, v, rk, n, d, m, x } · dn · vn 학과장 · 교감을 사양한 학년도 · no { 제의를 거절한 학교: 다시 부르는 해 } · ve 다음 교감 일의 달 · vl 지난 종류 · hf { 학과: 지난 점검의 실기 평균 × 10 }
//   v427: pn 우리 학교 교장을 사양한 학년도 · noPr { 교장 제의를 거절한 학교: 다시 부르는 해 } · sb { 학생: 3월의 학과 특기 × 10 } (교장의 학생 탭 — 올해 성장). 학교 sc.dlg [시간표, 승진 추천] 1이면 교감에게 맡겼다
//   s.w.tca { t, pr 교장 제안을 기다리는 학교 (자리를 비워 둠), vp 교감 제안을 기다리는 학교 (자리를 비워 둠) } — 한 달이 지나면 다른 사람으로 채운다 (tcaFill). 새 선생님 의견은 s.w.hr.op (v505 tcpick.js). s.edu.tc.of { y, q '학교.과목' } 받아들인 제의 (2월 tcPickNew)
// 3월 한 차례에 겹치지 않게: 지원했거나 제의를 받아들인 해에는 교감 후보 · 새 학과장 · 새 담임에서 뺀다 (tcGoing). 교감 제안이 떠 있어도
// TCA: on 세계의 학과장 · 교감이 하는 일 (0이면 없음 — 재기) · dh · vp 수당 · hm 학과가 없는 과목은 졸업시킨 반 수로 · mv 옮기기 [교직, 지금 학교에서, 평가, 명성 차이, 세계 전체에서 한 해 몇 명 (0이면 없음)]
//   so 스카우트 제의 [바탕, 평가 1점, 끝, 거절 뒤 해] · ex 채용 때 교직 3년부터 평가 + 이만큼을 임용 점수로 · gr 동료 지도 (달치) · vf 힘 싣기 [바탕 %, 가르치는 실력 1점, 다른 학과 배율]
//   op 의견의 덤 [바탕, 가르치는 실력 1점, 운] · ve 교감의 일 사이 (달) · wv 세계 교감의 한 달 확률 · low 불만이 나오는 평가. 모두 첫 어림 (14-11에서 맞춤)
const TCA = {
  on: 1, dh: 40e4, vp: 90e4, pr: 120e4 /* v423: 교장 수당 */, hm: 2, mv: [5, 2, 62, 8, 6], so: [0.15, 0.015, 0.6, 3], ex: 10,
  gr: 6, vf: [5, 0.1, 0.96], op: [5, 0.05, 3], ve: [3, 4], wv: 0.25, low: 45,
};
let TCA_RK = {}; // 이번 3월에 플레이어가 겨룬 결과 { vp: [등수, 사람 수], 학과: … } — 소식에만 (저장하지 않는다)

// ── 읽기 ──
function tcHalf(s) { return Math.floor((tcCal(s) + 1) / 6); } // 12~5월 · 6~11월 (반년 자라기 5월 · 11월이 앞 여섯 달과 맞는다)
function tcVpMe(s) { const sc = tcOn(s) ? tcMySc(s) : null; return !!sc && sc.vp === s.me; }
function tcPrMe(s) { const sc = tcOn(s) ? tcMySc(s) : null; return !!sc && !!sc.pr && sc.pr[0] === s.me; } // v427
function tcUp(s) { return tcPrMe(s) ? '교장' : tcVpMe(s) ? '교감' : ''; }
function tcUpMe(s) { return !!tcUp(s); } // 수업 · 담임을 하지 않는 자리
function tcPrTm(s) { const sc = tcMySc(s), n = schYr(s) - sc.pr[1]; return `${sc.pr[3] ? '연임 ' : ''}임기 ${Math.min(TC.tm, (sc.pr[3] ? n - TC.tm : n) + 1)}년째`; }
// 플레이어가 맡은 학과 { d 학과, n 이름, y0 시작한 해, sc }
function tcDhMe(s) { const sc = tcOn(s) && !s.army ? tcMySc(s) : null; for (const d in sc && sc.dh || {}) if (sc.dh[d][0] === s.me) return { d, n: SCH_D[d].d.n, y0: sc.dh[d][1], sc }; return null; }
function tcNoDp(sc, k) { return !schDpL(sc).some(d => d.k.includes(k)); }
function tcVpOk(sc, r) { const e = r.te; return !!e && (e[7] >= TC.vd || tcNoDp(sc, r.sck) && (e[9] || 0) >= TCA.hm); }
// 다른 학교에 지원했거나 제의를 받아들였다 (결과를 아직 고르지 않은 때까지)
function tcGoing(s, y) { const t = s.edu && s.edu.tc || {}; return tcHrMe(s) /* v505 (tcpick.js) */ || !!(t.jb && t.jb.y === y && t.jb.L.length) || !!(t.of && t.of.y === y); }
// 플레이어가 그 학교의 새 자리 후보인지 (k: 사양한 해를 적는 칸 — vn 교감 · dn 학과장)
function tcMeUp(s, sc, y, k) {
  if (!tcOn(s) || s.army || s.hiatus || tcMySc(s) !== sc && !(k === 'vn' && sc.pu && (tcMySc(s) || {}).pu) /* v510: 공립 교감은 모든 공립의 정교사가 */ || tcUpMe(s) || k === 'vn' && s.w.tca && (s.w.tca.pr || sc.pu && s.w.tca.vp) /* 학과장은 교감 · 교장 제안을 기다리는 동안에도 정한다 */) return null; const t = s.tracks.teacher;
  return t.gt || t[k] === y || tcGoing(s, y) && !(k === 'vn' && sc.pu && tcRotMe(s) && !tcHr(s).W.length /* v510: 전보 발령을 받은 사람도 교감 후보 */) ? null : tcMeR(s);
}
function tcaW(s) { const a = s.w.tca = s.w.tca || {}; a.t = s.t; return a; }
function tcPrN(s, sc) { const p = sc.pr && tcLive(s, sc, sc.pr[0]); return p ? `${srNm(p)} 교장` : '교장'; }
function tcDpT(s, sc, d) { const D = SCH_D[d].d; return tcTL(s, sc).filter(r => D.k.includes(r.sck)); }
// 학과 수업의 배율: 교감이 힘을 실은 학과 (school.js schLesM · schLesson · meSchLes1). 학과장의 '올해 방침'은 v426에서 시간표 안으로 (schtt.js)
function tcDpM(s, sc, d) { const v = sc.vf; return v && v[1] === tcHalf(s) ? (v[0] === d ? 1 + v[2] / 100 : TCA.vf[2]) : 1; }

// ── 자리를 다시 고른다 ──
// 교감 후보 [[기록, 점수] …] (점수가 높은 차례 — v510: 공립은 모든 공립의 정교사): 교직 15년 + 학과장 3년 (학과가 없는 과목은 담임으로 두 번 졸업) → 8년 → 모두. me 플레이어 (후보일 때만)
function tcVpRk(s, sc, y, me) {
  const F = new Map(); for (const f of sc.pu ? tcPuL(s) : [sc]) for (const r of tcTL(s, f).concat(sc.pu ? tcRotIn(s, f) : [])) F.set(r, f); if (me) F.set(me, tcMySc(s));
  const T = [...F.keys()].filter(r => y - r.by <= TC.last), L = [r => tcYrs(s, r) >= TC.y[2] && tcVpOk(F.get(r), r), r => tcYrs(s, r) >= TC.y[1], () => true].map(f => T.filter(f)).find(x => x.length) || [];
  return L.map(r => [r, tcScore(s, r) + (sc.pu ? 0 : U.normal(0, TC.nz))]).sort((a, b) => b[1] - a[1] || (a[0].id < b[0].id ? -1 : 1));
}
// 학년 도중: 교감을 다른 선생님이 (플레이어가 사양 · 떠남) — 그 사람의 과목 · 담임 · 학과장도 이어받는다
function tcVpFill(s, sc, rec, own) { // own: 플레이어 이사장이 고른 사람 (v436)
  if (sc.vp) return null;
  return npcSeeded(`${s.w.id}:tcvf:${sc.id}:${s.t}`, () => {
    const y = schYr(s), R = tcVpRk(s, sc, y), b = (sc.pu ? R : tcRec(s, sc, R, { rec, ow: own }))[0]; if (!b) return null; const r = b[0], k = r.sck, f = s.w.S[r.sct]; // v427: 추천 → 결정 (v510: 공립은 점수순 — 다른 공립에서 오면 그 학교의 자리를 채운다)
    tcMove(s, sc, r, y, 4); tcHrOff(s, f, r.id); tcDhOff(s, f, r.id); tcSeatFill(s, f, k); SCH_LM.delete(s.w); return r;
  });
}
// v427: 학년 도중에 교장 자리가 비었다 (플레이어가 떠남 · 사양) — 이사장이 다음 후보를. 그 사람이 비운 자리도 채운다
function tcPrFill(s, sc) {
  if (sc.pr) return null; if (schOwMe(s, sc)) { soPick(s, sc); return null; } // v436
  return npcSeeded(`${s.w.id}:tcpf:${sc.id}:${s.t}`, () => {
    const y = schYr(s), L = tcPrL(s, sc, y, tcPrF(s, y), 1); if (!L.length) return null; const r = npPr(s, sc, L)[0], f = r.sct ? s.w.S[r.sct] : null, k = f ? r.sck : null, vp = !!f && f.vp === r.id;
    tcMove(s, sc, r, y, 5); if (vp) tcVpFill(s, f); else if (k) { tcHrOff(s, f, r.id); tcDhOff(s, f, r.id); tcSeatFill(s, f, k); } SCH_LM.delete(s.w); return r;
  });
}
// 학과장을 다른 선생님이 (플레이어 빼고 — 한 사람은 한 학과만)
function tcDhFill(s, sc, d, rec, own) {
  const y = schYr(s), on = new Set(Object.keys(sc.dh || {}).filter(x => x !== d).map(x => sc.dh[x][0])), A = tcDpT(s, sc, d).filter(r => !on.has(r.id)), Q = A.filter(r => tcYrs(s, r) >= TC.y[1]);
  const b = npcSeeded(`${s.w.id}:tcdf:${sc.id}:${d}:${s.t}`, () => tcRec(s, sc, (Q.length ? Q : A).map(r => [r, tcScore(s, r) + U.normal(0, TC.nz)]).sort((p, q) => q[1] - p[1]), { rec, ow: own })[0]);
  if (b) sc.dh[d] = [b[0].id, y]; else delete sc.dh[d]; SCH_LM.delete(s.w); return b ? b[0] : null;
}
function tcDhOff(s, sc, id) { for (const d in sc.dh || {}) if (sc.dh[d][0] === id) { delete sc.dh[d]; tcDhFill(s, sc, d); } }
// 기다리던 것을 채운다 (답하지 않았거나 · 학교를 떠났거나)
function tcaFill(s) {
  const a = s.w.tca; if (!a) return; delete s.w.tca;
  if (a.vp && s.w.S[a.vp]) tcVpFill(s, s.w.S[a.vp]);
  if (a.pr && s.w.S[a.pr]) tcPrFill(s, s.w.S[a.pr]); // v427
}
// 플레이어가 교감이 된다: 과목 · 담임 · 학과장을 내려놓고, 그 자리는 곧바로 다른 사람이 (v510: 공립은 다른 학교로 발령될 수 있다)
function tcMeVp(s, sc) {
  const t = s.tracks.teacher, r = tcMeR(s), f = tcMySc(s), y = schYr(s), k = r.sck, A = f.T[k] || [], i = A.indexOf(s.me);
  tcAlKeep(s); tcHrOut(s); tcDhOff(s, f, s.me); if (i >= 0) A[i] = null;
  schTEnd(s, r, y, false, 0); r.sct = sc.id; r.sck = k; r.scy = y; sc.vp = s.me; delete t.b; delete t.ev; delete t.ck; delete t.sj; delete t.hf; t.ve = s.t + 2;
  if (!has(me(s), 'pers')) learnSkill(s, me(s), 'pers');
  npcSeeded(`${s.w.id}:tcmv:${s.t}`, () => tcSeatFill(s, f, k)); SCH_LM.delete(s.w);
}
// 3월: 교감인 플레이어가 자리를 비우는지 (정년 — teacher.js tcPosts)
function tcMeVpGone(s, sc, y) {
  const r = tcMeR(s); if (!tcOn(s) || !r || r.sct !== sc.id) return true; if (y - r.by < SCH.ta[1]) return false;
  const n = tcYrs(s, r), k = r.sck; tcMeEnd(s, '정년'); queueEv(s, 'tc_ret', 0, { sc: sc.id, k, n, why: 1 }, true); return true;
}

// ── 학교 옮기기 ──
// 채용 때 임용 점수 자리: 교직 3년부터는 지난 평가 + ex (플레이어 · 세계 같게)
function tcExV(s, r, v) { return r && r.te && r.te[4] != null && tcYrsN(s, r) >= 3 ? r.te[4] + TCA.ex : v; }
function tcMvC(s, r, y) { return tcYrsN(s, r) >= TCA.mv[0] && y - r.scy >= TCA.mv[1] && !!r.te && r.te[4] != null && r.te[4] >= TCA.mv[2] && y - r.by <= SCH.th; }
// 옮길 만한 세계 선생님 { 과목: [[기록, 점수, 과목] …] } (v509: 학과장도)
function tcMvL(s, y) {
  const o = {}; if (!TCA.mv[4]) return o;
  for (const id in s.w.S) { const sc = s.w.S[id]; for (const r of tcTL(s, sc)) { const g = tcMvK(s, sc, r, y); if (g) (o[r.sck] = o[r.sck] || []).push([r, tcHSc(s, r, r.sck), r.sck, g]); } } // v429: 그해 옮기려는 사람만 (schst.js — g 까닭)
  return o;
}
function tcMvOk(s, r, sc, g) { return tcMvFit(s, r.sct && s.w.S[r.sct], sc, g || 1); } // v429: 명성만이 아니라 수당 · 만족도까지 본 학교의 매력으로 (schst.js)
function tcMvOut(s, r, y) { tcOut(s.w.S[r.sct], r); schTEnd(s, r, y); }
// 2월: 더 이름난 학교의 제의 (3월에 정년으로 비는 그 과목 자리 — 겨루지 않고 간다)
function tcScoutMe(s) {
  if (!tcOn(s) || s.army || s.hiatus || !TCA.mv[4]) return; const t = s.tracks.teacher, sc = tcMySc(s), r = tcMeR(s), y = calY(s), b = s.edu.tc || {};
  if (!sc || t.gt || tcUpMe(s) || !tcMvC(s, r, y) || b.of && b.of.y === y || hasQ(s, 'tc_sc_ask')) return;
  const k = r.sck, L = Object.values(s.w.S).filter(x => !x.pu /* v507: 공립은 제의하지 않는다 */ && tcMvOk(s, r, x) && !(x.cls && x.cls[0] <= y) && tcVac(s, x, y)[k] > 0 && !((t.no || {})[x.id] > y)); if (!L.length) return;
  npcSeeded(`${s.w.id}:tcso:${y}`, () => { if (U.chance(U.clamp(TCA.so[0] + (r.te[4] - TCA.mv[2]) * TCA.so[1], TCA.so[0], TCA.so[2]))) queueEv(s, 'tc_sc_ask', 0, { sc: U.pick(L).id, k, y }, true); });
}
E({
  id: 'tc_sc_ask', cat: '학교', title: '스카우트 제의', tag: 'career', keepPop: true,
  cond: (s, d) => tcOn(s) && !s.army && !!s.w.S[d.sc] && !s.tracks.teacher.gt && !tcUpMe(s) && tcMySc(s).id !== d.sc && calY(s) === d.y && calM(s) < 2,
  text: (s, d) => { const sc = s.w.S[d.sc], m = tcMySc(s); return `${sc.n} ${josa(tcPrN(s, sc), '이가')} 3월에 비는 ${tcMeSM(s, d.k)} 선생님 자리를 맡아 달라고 했다.\n\n${sc.n}: ${SR_TIER[schTier(sc)]} 학교 · 명성 ${Math.round(sc.fm)}\n${m.n}: ${SR_TIER[schTier(m)]} 학교 · 명성 ${Math.round(m.fm)}`; },
  ch: (s, d) => [
    { t: `${josa(s.w.S[d.sc].n, '으로')} 옮긴다`, h: `3월 부임 · 월급은 호봉 그대로`, f: s => { tcMe(s).of = { y: d.y, q: d.sc + '.' + d.k }; tcPickGo(s); return `3월에 ${josa(s.w.S[d.sc].n, '으로')} 옮기기로 했다.`; } },
    { t: `${tcMySc(s).n}에 남는다`, f: s => { const t = s.tracks.teacher; (t.no = t.no || {})[d.sc] = d.y + TCA.so[3]; tcPickGo(s); return `${s.w.S[d.sc].n}의 제의를 사양했다.`; } },
  ],
});

// ── 2월 평가 (teacher.js tcEval 뒤) ──
function tcNewsEv(s) {
  const t = s.tracks && s.tracks.teacher, e = t && t.evy; if (!tcOn(s) || s.army || !e || e.y !== calY(s)) return; const p = v => `${v >= 0 ? '+' : ''}${v.toFixed(1)}`;
  const v = tcMeR(s).te[4]; tcNews(s, `학년 말 평가 ${v}점${v !== e.v ? ` (올해만 ${e.v}점)` : ''} — ${tcTM(tcMeR(s))} 선생님 ${e.n}명 가운데 ${e.rk}등 (학생 평균 ${p(e.d)} · 선생님 평균 ${p(e.m)}${e.x ? ` · 올해 실적 ${e.x}점` : ''}).`);
}
// 3월 소식 한 줄: 학교의 드나듦 (B 3월 앞의 자리)
function tcStSnap(s) { const sc = tcOn(s) && !s.army ? tcMySc(s) : null; if (!sc) return null; TCA_RK = {}; return { id: sc.id, pr: sc.pr && sc.pr[0], vp: sc.vp, dh: Object.fromEntries(Object.entries(sc.dh || {}).map(([d, e]) => [d, e[0]])), T: tcAT(s, sc).map(e => e[0]) }; }
function tcNewsSt(s, B) {
  const sc = B && tcOn(s) ? tcMySc(s) : null; if (!sc || sc.id !== B.id) return; const N = id => { const r = tcLive(s, sc, id); return r && id !== s.me ? srNm(r) : ''; }, o = [], rk = k => TCA_RK[k] ? ` (플레이어는 후보 ${TCA_RK[k][1]}명 가운데 ${TCA_RK[k][0]}등)` : '';
  if (sc.pr && sc.pr[0] !== B.pr && N(sc.pr[0])) o.push(`새 교장 ${N(sc.pr[0])}`);
  if (sc.vp && sc.vp !== B.vp && N(sc.vp)) o.push(`새 교감 ${N(sc.vp)}${rk('vp')}`);
  for (const d in sc.dh || {}) if (sc.dh[d][0] !== B.dh[d] && N(sc.dh[d][0])) o.push(`${SCH_D[d].d.n} 학과장 ${N(sc.dh[d][0])}${rk(d)}`);
  const T = tcAT(s, sc).filter(e => e[0] !== s.me && !B.T.includes(e[0])).map(([, r]) => `${srNm(r)} (${tcTN(r)})`), up = new Set([sc.pr && sc.pr[0], sc.vp]);
  const G = B.T.filter(i => i !== s.me && !up.has(i) && !tcLive(s, sc, i)).map(i => { const r = s.w.P[i], f = r && r.sct && s.w.S[r.sct]; return r ? `${srNm(r)}${f ? ` (${f.n})` : ''}` : ''; }).filter(Boolean), cut = L => L.slice(0, 4).join(' · ') + (L.length > 4 ? ` 외 ${L.length - 4}명` : '');
  if (T.length) o.push(`새로 온 선생님 ${cut(T)}`); if (G.length) o.push(`떠난 선생님 ${cut(G)}`); if (o.length) tcNews(s, `${sc.n} — ${o.join(', ')}.`);
}

// ── 학과장 ──
function tcTLine(s, r) { return [`교직 ${tcYrs(s, r)}년`, r.te && r.te[4] != null ? `평가 ${r.te[4]}점` : '', tcTeLine(r)].filter(Boolean).join(' · '); }
function tcDhN(s) { const e = tcMeR(s).te; return (e && e[7] || 0) + (calM(s) === 1 ? 0 : 1); } // v509: 학과장으로 일한 햇수 (올해까지 — 이어서 하지 않아도 더한다)
function tcDhY(s) { if (!hasQ(s, 'tc_dh_y')) queueEv(s, 'tc_dh_y', 0, { y: schYr(s) }, true); }
E({
  id: 'tc_dh_ask', cat: '학교', title: '학과장 제안', tag: 'career', keepPop: true, cond: (s, d) => { const m = tcDhMe(s); return !!m && m.d === d.d && m.y0 === schYr(s); },
  text: (s, d) => { const m = tcDhMe(s); return `${josa(tcPrN(s, m.sc), '이가')} 올해 ${m.n} 학과장을 ${d.re ? '이어서 ' : ''}맡아 달라고 했다. ${m.n} 선생님은 플레이어까지 ${tcDpT(s, m.sc, m.d).length + 1}명이다.`; },
  ch: (s, d) => [
    { t: '맡는다', h: `학과장 수당 월 ${fmtWon(TCA.dh)}`, f: s => { const m = tcDhMe(s); if (!m) return ''; if (tcDhN(s) === 1) milestone(s, `${age(s)}세에 ${m.sc.n} ${m.n} 학과장이 되었다.`); tcDhY(s); return `${m.sc.n} ${m.n} 학과장을 ${d.re ? '이어서 ' : ''}맡았다.`; } },
    { t: '이번엔 사양한다', no: 1, f: s => { const m = tcDhMe(s); if (!m) return ''; s.tracks.teacher.dn = schYr(s); delete m.sc.dh[m.d]; const r = tcDhFill(s, m.sc, m.d); return r ? `${m.n} 학과장은 ${srNm(r)} 선생님이 맡기로 했다.` : `${m.n} 학과장 자리는 비워 두기로 했다.`; } },
  ],
});
// 새 선생님 의견: 플레이어가 학과장인 학과의 과목에 정교사 자리가 났을 때 (2월 — tcpick.js tcPickSc가 위의 세 사람을 s.w.hr.op에 적고 멈춘다. 한 해 한 번)
function tcOpOk(s, sc, k, y) { if (!tcOn(s) || s.hiatus || tcGoing(s, y)) return false; const m = tcDhMe(s); return !!m && m.sc === sc && SCH_D[m.d].d.k.includes(k); }
function tcOpAlive(s, op) { return op[2].map(i => s.w.P[i]).filter(r => r && (tcFree(s, r) || tcEndC(s, r)) && !tcGone(s, r.id, s.w.S[op[0]])); }
// 정한다: 추천은 덤 (가르치는 실력만큼 크게 본다). 돌려주는 값: 뽑힌 사람
let TC_OPW = null; // 방금 이사장이 바꾼 자리에서 교장이 추천했던 사람
function tcOpDo(s, op, rec) {
  TC_OPW = null;
  const [sid, k] = op, sc = s.w.S[sid], H = tcHr(s); if (!sc || !H) return null; H.op = null;
  return npcSeeded(`${s.w.id}:tcop:${s.t}`, () => {
    const L = tcOpAlive(s, op); if (!L.length) return null;
    const R = tcSeatL(s, sc, k, L.map(r => [r, tcHSc(s, r, k)])).map(([r, v]) => [r, v + (r.id === rec ? tcOpB(s) : 0) + U.normal(0, TCA.op[2]), k]).sort((p, q) => q[1] - p[1]), a = R[0][0], b = tcRec(s, sc, R, { h: 1, rec: a.id })[0][0]; TC_OPW = a === b ? null : a; // v429: 교장의 추천을 이사장이 정한다
    tcHqPut(s, sc, k, b.id); return b; // v505: 3월에 부임한다
  });
}
function tcOpB(s) { const r = tcMeR(s); return TCA.op[0] + (r ? tpTeach(r, r.sck) : 0) * TCA.op[1]; }
E({
  id: 'tc_op', cat: '학교', title: (s, d) => `새 ${tcSM(d.k)} 선생님`, tag: 'career', keepPop: true, cond: s => { const m = tcDhMe(s), o = (tcHr(s) || {}).op; return !!m && !!o && o[0] === m.sc.id && tcOpAlive(s, o).length > 1; },
  text: (s, d) => { const m = tcDhMe(s); return `${m.sc.n}에 3월부터 ${tcSM(d.k)} 선생님 자리가 빈다. ${josa(tcPrN(s, m.sc), '이가')} ${m.n} 학과장의 의견을 물었다.`; },
  ch: (s, d) => {
    const o = tcHr(s).op, k = o[1], go = id => s => { const o = (tcHr(s) || {}).op; if (!o) return ''; const sc = s.w.S[o[0]], r = tcOpDo(s, o, id); tcPickOn(s, 'tc_op'); return !r ? '' : (TC_OPW ? `${josa(tcPrN(s, sc), '이가')} ${josa(srNm(TC_OPW), '을를')} 추천했지만, ${josa(tcOwN(s, sc), '이가')} ${josa(srNm(r), '을를')} 뽑았다.` : !id ? `${josa(tcPrN(s, sc), '이가')} ${josa(srNm(r), '을를')} 뽑았다.` : r.id === id ? `${josa(tcPrN(s, sc), '이가')} 의견을 받아들여 ${josa(srNm(r), '을를')} 뽑았다.` : `${josa(tcPrN(s, sc), '은는')} 의견을 들은 뒤 ${josa(srNm(r), '을를')} 뽑았다.`) + ' 3월에 부임한다.'; };
    return tcOpAlive(s, o).map(r => ({ t: `${srNm(r)} (${calY(s) - r.by}세)`, h: [tcKnW(s, r.id), k === 'study' ? tcGN(tcCG(r, k)) : '', r.sk[teachSk(k)] ? `${srSkN(k)} ${Math.floor(r.sk[teachSk(k)][0])}` : '', r.sk.edu ? `교육 ${Math.floor(r.sk.edu[0])}` : '', tcInd(s, r, tcCG(r, k)) ? `업계 경력 ${tcInd(s, r, tcCG(r, k))}년` : '', tcYrs(s, r) ? `교직 ${tcYrs(s, r)}년` : '', tcXTx(s, r.id) ? `필기 ${tcXTx(s, r.id)}` : ''].filter(Boolean).join(' · '), f: go(r.id) })).concat([{ t: '교장에게 맡긴다', f: go(null) }]);
  },
});

// ── 교감 ──
function tcVpTo(s) { const a = s.w.tca; return a && a.vp && s.w.S[a.vp] || null; } // 플레이어의 답을 기다리는 교감 자리
E({
  id: 'tc_vp_ask', cat: '학교', title: s => (tcVpTo(s) || {}).pu ? '교감 승진 발령' : '교감 제안', tag: 'career', keepPop: true, cond: s => { const sc = tcVpTo(s), m = tcOn(s) && !s.army && !tcUpMe(s) ? tcMySc(s) : null; return !!sc && !!m && (m === sc || !!sc.pu && !!m.pu) && !sc.vp; },
  text: s => { const sc = tcVpTo(s), h = [`${tcTM(tcMeR(s))} 수업`, tcHrMy(s) && !hasQ(s, 'tc_hr_ask') ? `${tcHrTx(tcHrMy(s))} 담임` : '', tcDhMe(s) && !hasQ(s, 'tc_dh_ask') ? `${tcDhMe(s).n} 학과장` : ''].filter(Boolean); return `${sc.pu ? `교육청이 ${sc.n} 교감으로 승진 발령했다.` : `${josa(tcPrN(s, sc), '이가')} ${sc.n} 교감을 맡아 달라고 했다.`}\n\n교감이 되면 내려놓는 일: ${h.join(' · ')}`; },
  ch: s => [
    { t: '교감을 맡는다', h: `교감 수당 월 ${fmtWon(TCA.vp)}`, f: s => { const sc = tcVpTo(s); delete s.w.tca.vp; tcMeVp(s, sc); milestone(s, `${age(s)}세에 ${sc.n} 교감이 되었다.`); return `${sc.n} 교감이 됐다. 월급은 ${fmtWon(tcPayM(s))}.`; } },
    { t: '교단에 남는다', no: 1, f: s => { const sc = tcVpTo(s); delete s.w.tca.vp; s.tracks.teacher.vn = schYr(s); const r = tcVpFill(s, sc); return `교단에 남기로 했다.${r ? ` 교감은 ${srNm(r)} 선생님이 맡았다.` : ''}`; } },
  ],
});
// ── v427: 교장 (기획-v427.md) ──
// 플레이어가 교장이 된다: 우리 학교 교감이면 그 자리에서, 아니면 하던 일을 모두 그만두고 (teacher.js tcJoin과 같게)
function tcMePr(s, sid) {
  const sc = s.w.S[sid], y = schYr(s), here = tcOn(s) && sc && sc.vp === s.me, out = [], r = tcMeR(s), k = schTK(s, r), P = s.w.tca && s.w.tca.P /* 학교를 떠나면 (tcMeEnd) tca가 비워진다 */; if (!sc || sc.pr) return null;
  if (here) { delete sc.vp; schTEnd(s, r, y, false, 4); }
  else { for (const id of tcQuitIds(s)) { if (!trackOn(s, id)) continue; const q = tcQuit1(s, id); if (!q) return { bad: id }; out.push(jobName(id)); addLog(s, q.logs.filter(Boolean).join(' '), 'career'); } if (tcOn(s)) tcMeEnd(s, tcMySc(s) === sc ? '교장 취임' /* v511: 선생님으로 일하던 전 교장 — 과목 · 담임 · 학과장을 내려놓는다 */ : '학교 옮김'); }
  const t = here ? s.tracks.teacher : tcTrk(s, r); r.sct = sid; r.sck = k; r.scy = y; sc.pr = [s.me, y, Math.round(sc.fm * 10) / 10]; delete sc.rl; delete sc.tl;
  for (const q of ['b', 'ev', 'ck', 'sj', 've', 'vl', 'hf', 'gt']) delete t[q]; if (s.edu && s.edu.tc) { delete s.edu.tc.jb; delete s.edu.tc.of; } /* v511: 낸 지원 · 받아들인 제의는 없던 일 */ if (!has(me(s), 'biz')) learnSkill(s, me(s), 'biz');
  sc.ep = [ttEp(sc), s.me]; delete sc.dlg; delete sc.tw; tcClean(s); SCH_LM.delete(s.w); tcPrSb(s); milestone(s, `${age(s)}세에 ${sc.n} 교장이 되었다.`);
  if (!tcLive(s, sc, sc.vp)) delete sc.vp; const D = calM(s) === 2 ? Object.keys(sc.dh || {}).filter(d => sc.dh[d][1] === y) : []; tcPrRecQ(s, sc, D.filter(d => tcRecCa(s, sc, d, null, D).length > 1), 0, P); // 3월이면 그달에 새로 고른 학과장도 (켄고 검수)
  return { out };
}
// 임기가 끝났다 (3월 정리 중 — 자리는 그 차례에서 다른 사람이)
function tcMePrOver(s, sc, n) { const f0 = sc.pr[2], sid = sc.id, kn = !!sc.go && sc.go.re != null; tcMeEnd(s, '임기 만료'); if (kn) { addLog(s, `🏫 ${sc.n} 교장 임기 ${n}년을 마쳤다.`, 'career'); return; } /* v435: 2월에 평가 창으로 이미 알렸다 */ queueEv(s, 'tc_pr_end', 0, { sc: sid, n, f0, f1: Math.round(sc.fm * 10) / 10 }, true); }
// 3월 바탕: 교장 학교 학생의 학과 특기 (학생 탭 — 올해 성장)
function tcDpV(r) { const D = SCH_D[r.hs[1]]; return D ? D.d.k.reduce((a, k) => k === 'study' ? a : Math.max(a, schSkV(r, k)), 0) : 0; }
function tcPrSb(s) { if (!tcPrMe(s)) return; const sc = tcMySc(s), y = schYr(s), o = s.tracks.teacher.sb = {}; schEach(s, (r, id) => { const h = r.hs, g = y - h[2] + 1; if (h[0] === sc.id && g >= 1 && g <= 3 && r.st !== 2 && r.sk) o[id] = Math.round(tcDpV(r) * 10); }); }
function tcOwN(s, sc) { const r = schOwR(s, sc); return sc.pu ? '교육청' /* v506 */ : r ? `${srNm(r)} 이사장` : schOwMe(s, sc) ? `${me(s).name} 이사장` : '이사장'; }
function tcFmTx(d) { return `맡을 때 명성 ${Math.round(d.f0)} → 지금 ${Math.round(d.f1)}`; }
function tcPrPayTx(s, k) { return `${tcHb(s, k)}호봉 월 ${fmtWon(tcPay(s, k) + TCA.pr)}`; }
function tcPrLine(s, sc) { return `${sc.n}: ${SR_TIER[schTier(sc)]} 학교 · 명성 ${Math.round(sc.fm)} · 학생 ${Object.values(schStudents(s, sc)).reduce((n, L) => n + L.length, 0)}명`; }
function tcPrWait(s, d) { const a = s.w.tca, sc = s.w.S[d.sc]; return !!sc && !sc.pr && !!a && a.pr === d.sc && !s.army && !!tcMeR(s); }
E({
  id: 'tc_pr_ask', cat: '학교', title: (s, d) => (s.w.S[d.sc] || {}).pu ? '교장 승진 발령' : '교장 제안', tag: 'career', keepPop: true, cond: (s, d) => tcPrWait(s, d) && tcVpMe(s) && tcMySc(s).id === d.sc,
  text: (s, d) => { const sc = s.w.S[d.sc]; return `${sc.pu ? `교육청이 ${sc.n} 교장으로 승진 발령했다.` : `${josa(tcOwN(s, sc), '이가')} ${sc.n} 교장을 맡아 달라고 했다.`} 임기는 ${TC.tm}년이다.\n\n${tcPrLine(s, sc)}\n월급: ${tcPrPayTx(s, tcMeR(s).sck)}`; },
  ch: (s, d) => [
    { t: '교장을 맡는다', h: `교장 수당 월 ${fmtWon(TCA.pr)}`, f: s => { const sc = s.w.S[d.sc]; delete s.w.tca.pr; tcMePr(s, d.sc); return `${sc.n} 교장이 됐다. 월급은 ${fmtWon(tcPayM(s))}.`; } },
    { t: '교감에 남는다', no: 1, f: s => { const sc = s.w.S[d.sc]; delete s.w.tca.pr; s.tracks.teacher.pn = schYr(s); const r = tcPrFill(s, sc); return `교감에 남기로 했다.${r ? ` 새 교장은 ${srNm(r)}.` : ''}`; } },
  ],
});
E({
  id: 'tc_pr_offer', cat: '학교', title: (s, d) => (s.w.S[d.sc] || {}).pu ? '교장 발령' : '교장 제의', tag: 'career', keepPop: true, cond: (s, d) => tcPrWait(s, d) && !(tcVpMe(s) && tcMySc(s).id === d.sc), // 그 학교 교감이면 tc_pr_ask. v511: 그 학교에서 선생님으로 일하는 전 교장에게도
  text: (s, d) => { const sc = s.w.S[d.sc], q = tcQuitTry(s), m = tcOn(s) ? tcMySc(s) : null, L = q.L.map(([id, h]) => jobName(id) + (h ? ` (${h})` : '')).concat(m ? `${m.n} ${tcPosN(s)}${tcHrMy(s) ? ` · ${tcHrTx(tcHrMy(s))} 담임` : ''}` : []); return `${sc.pu ? `교육청이 ${sc.n} 교장으로 발령했다.` : `${josa(tcOwN(s, sc), '이가')} 자리가 빈 ${sc.n} 교장을 맡아 달라고 했다.`} 임기는 ${TC.tm}년이다.\n\n${tcPrLine(s, sc)}\n월급: ${tcPrPayTx(s, schTK(s, tcMeR(s)))}${L.length ? `\n\n부임하면 그만두는 일: ${L.join(' · ')}` : ''}`; },
  ch: (s, d) => {
    const q = tcQuitTry(s), w = tcCoWhy(s) || (q.bad ? `지금은 ${jobName(q.bad)} 일을 그만둘 수 없다` : '');
    return [
      { t: `${s.w.S[d.sc].n} 교장을 맡는다`, h: w || `교장 수당 월 ${fmtWon(TCA.pr)}`, ok: () => !w, f: s => { const sc = s.w.S[d.sc]; delete s.w.tca.pr; const o = tcMePr(s, d.sc); if (!o || o.bad) { tcPrFill(s, sc); return o ? `${josa(jobName(o.bad), '을를')} 그만둘 수 없어 부임하지 못했다.` : ''; } return `${sc.n} 교장으로 부임했다. 월급은 ${fmtWon(tcPayM(s))}.${o.out.length ? ` ${josa(o.out.join(' · '), '은는')} 그만뒀다.` : ''}`; } },
      { t: '사양한다', no: 1, f: s => { const sc = s.w.S[d.sc], t = s.tracks.teacher; delete s.w.tca.pr; (t.noPr = t.noPr || {})[d.sc] = schYr(s) + TC.fy; if (sc.pu) t.pn = schYr(s); /* v510: 그해에는 다른 공립에서도 묻지 않는다 */ tcPrFill(s, sc); return sc.pu ? `${sc.n} 교장 발령을 사양했다.` : `${sc.n}의 교장 제의를 사양했다.`; } },
    ];
  },
});
E({
  id: 'tc_pr_re', cat: '학교', title: '교장 연임 제안', tag: 'career', keepPop: true, cond: (s, d) => tcPrMe(s) && !s.army && d.y === schYr(s),
  text: s => { const sc = tcMySc(s); return `${sc.n} 교장 임기 ${TC.tm}년이 끝났다. ${josa(tcOwN(s, sc), '이가')} ${TC.tm}년 더 맡아 달라고 했다.\n\n${tcFmTx({ f0: sc.pr[2], f1: sc.fm })}`; },
  ch: s => [
    { t: '연임한다', h: `${TC.tm}년 더`, f: s => { milestone(s, `${age(s)}세에 ${tcMySc(s).n} 교장을 연임했다.`); return `${tcMySc(s).n} 교장을 ${TC.tm}년 더 맡기로 했다.`; } },
    { t: '물러난다', no: 1, f: s => { const sc = tcMySc(s); tcMeEnd(s, '연임 사양'); return `${sc.n} 교장 임기를 마치고 물러났다.${sc.pr ? ` 새 교장은 ${srNm(s.w.P[sc.pr[0]])}.` : ''}`; } },
  ],
});
E({
  id: 'tc_pr_end', cat: '학교', title: '교장 임기 만료', tag: 'career', keepPop: true, cond: () => true,
  text: (s, d) => `${schRec(s, d.sc).n} 교장 임기 ${d.n}년이 끝났다.${d.n >= TC.tm * 2 || !s.w.S[d.sc] ? '' : ` ${josa(tcOwN(s, s.w.S[d.sc]), '은는')} 새 교장을 임명하기로 했다.`}\n\n${tcFmTx(d)}`,
  ch: (s, d) => [{ t: '학교를 떠난다', f: s => `${schRec(s, d.sc).n} 교장에서 물러났다.` }],
});
// 승진 추천 창: 빈 교감 (k 'vp')과 학과장 (학과 id)을 한 번에 — X [{ k, v 고른 사람 }]. 학과장은 이미 앉아 있고 (3월 셈이 비지 않게) 추천대로 다시 정한다. now: 탭에서 연 창
//   P { 학과: 지난해 학과장 } (v509)
function tcPrRecQ(s, sc, D, now, P) {
  if (s.army || s.hiatus) { tcVpFill(s, sc); return; } // 쉬는 동안은 이사장이 (빈 교감이 해를 넘기지 않게)
  if (sc.pu) tcVpFill(s, sc); // v510: 공립 교감은 교육청이
  const v = tcLive(s, sc, sc.vp), K = (v || sc.pu ? [] : ['vp']).concat(D); if (!K.length) return;
  if (v && sc.dlg && sc.dlg[1]) { for (const d of D) { const r = tcLive(s, sc, sc.dh[d] && sc.dh[d][0]); if (r && !(P && P[d] === r.id)) tcNews(s, `${srNm(v)} 교감의 추천을 듣고 ${sc.pu ? '' : `${josa(tcOwN(s, sc), '이가')} `}${SCH_D[d].d.n} 학과장으로 ${srNm(r)} 선생님을 정했다.`); } return; }
  if (!hasQ(s, 'tc_pr_rec')) queueEv(s, 'tc_pr_rec', 0, { y: schYr(s), K, P: P || {} }, true);
}
function tcRecCa(s, sc, k, vp, K) { // 그 자리 후보 (점수가 높은 차례 — K 같은 창에서 함께 정하는 자리: 거기 앉은 사람도 고를 수 있다)
  const y = schYr(s); if (k === 'vp') return tcVpRk(s, sc, y).map(e => e[0]).sort((a, b) => tcScore(s, b) - tcScore(s, a)).slice(0, 8);
  const on = new Set(Object.keys(sc.dh || {}).filter(x => x !== k && !(K && K.includes(x))).map(x => sc.dh[x][0])), A = tcDpT(s, sc, k).filter(r => !on.has(r.id) && r.id !== vp), Q = A.filter(r => tcYrs(s, r) >= TC.y[1]); return (Q.length ? Q : A).sort((a, b) => tcScore(s, b) - tcScore(s, a)).slice(0, 8);
}
// 창에서 정한 학과장을 앉히기 앞: 바뀌는 (all이면 모든) 학과의 자리를 비운다 — 두 학과의 학과장이 서로 바뀌어도 되게. 비우기 앞의 학과장들 { 학과: 번호 }
function tcDhCut(sc, X, all) { const o = {}; for (const x of X) if (x.k !== 'vp' && sc.dh && sc.dh[x.k]) { o[x.k] = sc.dh[x.k][0]; if (all || o[x.k] !== x.v) delete sc.dh[x.k]; } return o; }
// v509: 지난해 학과장 — 표의 꼬리표와 '지난해와 같게' 단추 (교장의 추천 tc_pr_rec · 이사장의 승진 so_up)
function tcWasT(d, k, id) { return d.P && d.P[k] === id ? ' <span class="cbp-tg">지난해</span>' : ''; }
function tcSameL(d) { return d.P ? d.X.filter(x => x.L.includes(d.P[x.k])) : []; }
function tcSameB(d) { const L = tcSameL(d); return L.length ? `<div class="tt-bar"><button type="button" class="btn sm${L.every(x => x.v === d.P[x.k]) ? ' on' : ''}" data-tcsame>지난해와 같게</button></div>` : ''; }
function tcSame(d) { for (const x of tcSameL(d)) x.v = d.P[x.k]; const u = new Set(tcSameL(d).map(x => x.v)); for (const x of tcFew(d.X)) if (!tcSameL(d).includes(x)) { if (!x.v || u.has(x.v)) x.v = x.L.find(i => !u.has(i)) || null; if (x.v) u.add(x.v); } }
// 창의 학과들: 후보가 적은 학과부터 (교감은 맨 앞) · 앉힐 때는 고른 사람이 있는 학과부터
function tcFew(X) { return X.slice().sort((a, b) => (a.k === 'vp' ? 0 : a.L.length) - (b.k === 'vp' ? 0 : b.L.length)); }
function tcPkd(X) { return X.filter(x => x.v).concat(X.filter(x => !x.v)); }
// v511: 앉힌 결과 R [[한 줄, 번호] …]를 지금 앉아 있는 사람으로 다시 읽는다 — 방금 앉힌 학과장이 교감이 되면 그 학과는 다른 사람이 맡는다 → [한 줄, 기록, 바뀌었는지]
function tcPkR(s, sc, R) { return R.map(([x, id]) => { const n = x.k === 'vp' ? sc.vp : ((sc.dh || {})[x.k] || [])[0]; return [x, n && tcLive(s, sc, n), n !== id]; }).filter(e => e[1]); }
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-tcsame]') : null, ev = t && S && S.pending; if (!ev || !ev.d || !ev.d.X || !ev.d.P) return; tcSame(ev.d); const el = $('#mcard .m-html'); if (el) { const y = el.scrollTop; el.innerHTML = EVENTS[ev.id].html(S, ev.d); deIc(el); el.scrollTop = y; } });
function tcPrRecHTML(s, d) {
  const sc = tcMySc(s), ow = schOwR(s, sc), y = calY(s);
  return (sc.pu ? '' /* 공립의 학과장은 교장이 정한다 */ : `<div class="cbp-who"><span>${U.esc(tcOwN(s, sc))}</span>${ow ? `<span>경영 성향 <b>${U.esc(WCO_TD[wcoTdOf(s, ow)])}</b></span>` : ''}</div>`) + tcSameB(d) + d.X.map((x, i) => `<div class="sec-h">${x.k === 'vp' ? '교감' : `${U.esc(SCH_D[x.k].d.n)} 학과장`}</div><table class="hsa-t tt-t tt-te"><tr><th>이름</th><th>나이</th><th>교과</th><th>교직</th><th>교육</th><th>전공</th><th>평가</th><th>교육 실적</th></tr>${x.L.map(id => { const r = tcLive(s, sc, id); const ot = d.X.some((z, j) => j !== i && z.v === id); return r ? `<tr class="${x.v === id ? 'on' : ot ? 'off' : ''}"${ot ? '' : ` data-tcrec="${i}" data-id="${U.esc(id)}"`}><td><b>${U.esc(srNm(r))}</b>${tcKnT(s, id)}${tcWasT(d, x.k, id)}</td><td>${y - r.by}</td><td>${U.esc(tcTM(r))}</td><td>${tcYrs(s, r)}년</td><td>${Math.floor(r.sk.edu ? r.sk.edu[0] : 0)}</td><td>${Math.floor(tcV(r, r.sck))}</td><td>${r.te && r.te[4] != null ? r.te[4] : '-'}</td><td>${U.esc(tcTeLine(r) || '-')}</td></tr>` : ''; }).join('')}</table>`).join('');
}
E({
  id: 'tc_pr_rec', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: s => (tcMySc(s) || {}).pu ? '학과장 임명' : '승진 추천', cond: (s, d) => tcPrMe(s) && !s.army && d.y === schYr(s),
  init(s, d) { const sc = tcMySc(s); d.X = d.K.filter(k => k === 'vp' ? !tcLive(s, sc, sc.vp) : schDpOn(sc, k)).map(k => { const L = tcRecCa(s, sc, k, null, d.K).map(r => r.id); return { k, L, v: null }; }); d.X = d.X.filter(x => x.L.length); for (const x of tcFew(d.X)) x.v = x.L.find(i => !d.X.some(z => z.v === i)) || null; if (!d.X.length) d.skip = true; },
  text: () => '', html: (s, d) => tcPrRecHTML(s, d), form: () => [], submitT: s => tcMySc(s).pu ? '이대로 임명한다' : '이사장에게 추천한다', sim: () => ({}),
  submit(s, d) {
    const sc = tcMySc(s), O = tcOwN(s, sc), o = [], R = []; if (!sc) return { log: '' }; const D0 = tcDhCut(sc, d.X, 1); if (sc.vp && !tcLive(s, sc, sc.vp)) delete sc.vp; /* 세상을 떠난 교감 */
    for (const x of tcPkd(d.X)) { const r = x.k === 'vp' ? tcVpFill(s, sc, x.v) : tcDhFill(s, sc, x.k, x.v); if (r) R.push([x, r.id]); }
    for (const [x, r, mv] of tcPkR(s, sc, R)) {
      const nm = x.k === 'vp' ? '교감' : `${SCH_D[x.k].d.n} 학과장`, ok = r.id === x.v;
      o.push(sc.pu || !x.v || mv ? `${josa(nm, '은는')} ${srNm(r)} 선생님이 맡는다.` /* v510: 공립의 학과장은 교장이 정한다 */ : ok ? `${josa(O, '이가')} 추천을 받아들였다. ${josa(nm, '은는')} ${srNm(r)} 선생님이 맡는다.` : `${josa(O, '이가')} 추천과 다른 ${srNm(r)} 선생님을 ${josa(nm, '으로')} 임명했다.`);
    }
    ttHeadsSc(s, sc, D0); ttMoved(s); return { log: o.join(' ') };
  },
});
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-tcrec]') : null, ev = t && S && S.pending; if (!ev || ev.id !== 'tc_pr_rec') return; ev.d.X[+t.dataset.tcrec].v = t.dataset.id; const el = $('#mcard .m-html'); if (el) { const y = el.scrollTop; el.innerHTML = tcPrRecHTML(S, ev.d); deIc(el); el.scrollTop = y; } });
// 3월: 새로 고른 학과장이 있으면 후보를 추천한다 (d { d 학과, L 위의 세 사람 } — 자리는 이미 정해져 있고, 추천이 받아들여지면 바꾼다)
function tcRecL(s, d) { const sc = tcVpMe(s) ? tcMySc(s) : null, H = sc && sc.dh || {}, on = new Set(Object.keys(H).filter(x => x !== d.d).map(x => H[x][0])); return sc && H[d.d] && H[d.d][1] === schYr(s) ? d.L.map(i => tcLive(s, sc, i)).filter(r => r && r.id !== s.me && sc.vp !== r.id && !on.has(r.id)) : []; }
E({
  id: 'tc_vp_rec', cat: '학교', title: (s, d) => `${SCH_D[d.d].d.n} 학과장 추천`, tag: 'career', keepPop: true, cond: (s, d) => !s.army && tcRecL(s, d).length > 1,
  text: (s, d) => `${josa(tcPrN(s, tcMySc(s)), '이가')} ${SCH_D[d.d].d.n} 학과장으로 누가 좋을지 물었다.`,
  ch: (s, d) => {
    const go = id => s => {
      const sc = tcMySc(s), L = tcRecL(s, d); let pk = null; if (!L.length) return ''; // v427: 교장이 고른 사람을 이사장에게 추천한다
      if (id) { const b = npcSeeded(`${s.w.id}:tcrec:${s.t}`, () => L.map(r => [r, tcScore(s, r) + (r.id === id ? tcOpB(s) : 0) + U.normal(0, TCA.op[2])]).sort((p, q) => q[1] - p[1])[0][0]); pk = b.id; const D0 = { [d.d]: sc.dh[d.d][0] }; tcDhFill(s, sc, d.d, b.id); ttHeadsSc(s, sc, D0); ttMoved(s); }
      const r = tcLive(s, sc, sc.dh[d.d][0]); return `${id && pk === id ? `${josa(tcPrN(s, sc), '이가')} 추천을 받아들였다. ` : ''}${pk && r.id !== pk ? `${josa(tcOwN(s, sc), '은는')} 다른 사람을 골랐다. ` : ''}${SCH_D[d.d].d.n} 학과장은 ${srNm(r)} 선생님이 맡는다.`;
    };
    return tcRecL(s, d).map(r => ({ t: `${srNm(r)} (${tcMj(r)})`, h: [tcKnW(s, r.id), tcTLine(s, r)].filter(Boolean).join(' · '), f: go(r.id) })).concat([{ t: '교장에게 맡긴다', f: go(null) }]);
  },
});
// 학과마다 { d, n, st 학생 수, v 실기 평균, aw 올해 대회 상, tr 연습생, h 학과장 }
function tcDpS(s, sc) {
  const y = schYr(s), cy = calY(s), o = {}; for (const d of schDpL(sc)) { const e = (sc.dh || {})[d.id], r = e && tcLive(s, sc, e[0]); o[d.id] = { d: d.id, n: d.n, st: 0, v: 0, aw: 0, tr: 0, h: r ? srNm(r) : '', me: !!e && e[0] === s.me }; }
  schEach(s, r => { const h = r.hs, g = y - h[2] + 1, x = h[0] === sc.id && g >= 1 && g <= 3 && r.st !== 2 && r.sk ? o[h[1]] : null; if (!x) return; x.st++; x.v += SCH_D[h[1]].d.k.reduce((a, k) => k === 'study' ? a : Math.max(a, schSkV(r, k)), 0); x.aw += (r.aw || []).filter(c => Math.floor(c / 100) === cy).length; if (r.ag) x.tr++; });
  return Object.values(o).map(x => (x.v = x.st ? x.v / x.st : 0, x));
}
function tcVfPc(tv) { return Math.round((TCA.vf[0] + tv * TCA.vf[1]) * 10) / 10; }
function tcDpLine(s, x) { const t = s.tracks.teacher, b = t.hf && t.hf[x.d]; return [x.h ? `학과장 ${x.h}` : '', `학생 ${x.st}명`, `실기 평균 ${x.v.toFixed(1)}${b != null ? ` (${x.v - b / 10 >= 0 ? '+' : ''}${(x.v - b / 10).toFixed(1)})` : ''}`, x.aw ? `올해 대회 상 ${x.aw}개` : '', x.tr ? `연습생 ${x.tr}명` : ''].filter(Boolean).join(' · '); }
E({
  id: 'tc_vp_h', cat: '학교', title: '반년 점검', tag: 'career', keepPop: true, cond: (s, d) => tcVpMe(s) && !s.army && d.h === tcHalf(s),
  text: s => `${tcMySc(s).n}의 지난 반년을 돌아보고, 다음 반년에 힘을 실을 학과를 고른다.`,
  ch: s => {
    const X = tcDpS(s, tcMySc(s)), go = d => s => { const sc = tcMySc(s), r = tcMeR(s), t = s.tracks.teacher, X = tcDpS(s, sc); if (d) sc.vf = [d, tcHalf(s), tcVfPc(tpTeach(r, r.sck))]; else delete sc.vf; t.hf = Object.fromEntries(X.map(x => [x.d, Math.round(x.v * 10)])); teach(s, me(s), 0.5); return d ? `다음 반년은 ${SCH_D[d].d.n}에 힘을 싣기로 했다.` + fx(s, { stress: 3 }) : '학과마다 고르게 챙기기로 했다.'; };
    return X.map(x => ({ t: `${x.n}에 힘을 싣는다`, h: tcDpLine(s, x), f: go(x.d) })).concat([{ t: '고르게 챙긴다', f: go(null) }]);
  },
});
// 커진 일: 실제 형편에서만. c(s, sc, L 재학생, y) → { r 학생, o 다른 학생, T 선생님 } · o 선택지 { t, tv 누구의 실력으로 (없으면 교감), st, f 맞음, y · n 결과 }. 플레이어와 세계 교감이 같은 표
const tcYp = (sc, n) => { sc.yp = Math.max(0, (sc.yp || 0) + n); };
const tcSlEnd = r => { if (r.tc && r.tc.w) { r.tc.w = r.tc.w.filter(e => !(e[0] < 100 && e[3])); tcTidy(r); } };
const tcSlMore = (s, r, n) => { const e = tcSlump(s, r); if (e) e[2] += n; };
const TCVE = {
  fgt: {
    t: '풀리지 않은 다툼',
    c(s, sc, L) { const G = {}; for (const r of L) { const e = tcSlump(s, r); if (!e || e[3] !== 4) continue; const k = r.hs[2] + '.' + r.hs[4] + '.' + e[1]; if (G[k]) /* 같은 반에서 같은 달에 시작한 두 사람 — 한 반의 담임이 겪는 일은 한 달에 하나 */ return { r: G[k], o: r, T: tcLive(s, sc, tcHrId(s, r.hs)) }; G[k] = r; } return null; },
    x: (s, d) => `${schYr(s) - d.r.hs[2] + 1}학년 ${d.r.hs[4]}반 ${josa(d.r.n, '과와')} ${d.o.n}의 다툼이 아직 풀리지 않았다.${d.T ? ` 담임 ${srNm(d.T)} 선생님이 도움을 청했다.` : ''}`,
    o: [
      { t: '두 학생을 불러 화해시킨다', st: 3, f: d => TC_TR(d.r, ['kind', 'sensitive', 'calm', 'leader'], 0.06) + TC_TR(d.o, ['kind', 'sensitive', 'calm', 'leader'], 0.06), y: (s, d) => { for (const r of [d.r, d.o]) { tcSlEnd(r); tcWin(r, 108, tcCal(s) + 1, 3); } tcYp(d.sc, 2); return '긴 이야기 끝에 두 학생이 먼저 손을 내밀었다. 반 분위기도 돌아왔다.'; }, n: (s, d) => { for (const r of [d.r, d.o]) tcSlMore(s, r, 1); tcYp(d.sc, -2); return '두 학생은 끝까지 서로를 보지 않았다.'; } },
      { t: '규정대로 처리한다', st: 1, f: d => 0.15 + TC_TR(d.r, ['cool', 'perfect', 'blunt'], 0.05) - TC_TR(d.o, ['sensitive', 'clumsy'], 0.1), y: (s, d) => { for (const r of [d.r, d.o]) tcSlEnd(r); return '벌점과 봉사 활동으로 일을 마무리했다. 둘은 조용해졌다.'; }, n: (s, d) => { tcSlEnd(d.r); tcSlMore(s, d.o, 2); return `${josa(d.o.n, '은는')} 억울하다며 며칠 말을 하지 않았다.`; } },
      { t: d => `${srNm(d.T)} 선생님에게 맡긴다`, ok: d => !!d.T && d.T.id !== undefined, tv: d => tpTeach(d.T, d.T.sck), f: () => 0.05, y: (s, d) => { for (const r of [d.r, d.o]) tcSlEnd(r); tcTe(d.T)[8] += 3; return `${srNm(d.T)} 선생님이 며칠을 붙어 두 학생을 풀어 주었다.`; }, n: (s, d) => { for (const r of [d.r, d.o]) tcSlMore(s, r, 1); tcTe(d.T)[8] -= 2; return `${srNm(d.T)} 선생님도 두 학생을 풀지 못했다.`; } },
    ],
  },
  att: {
    t: '연습생의 학교생활',
    c(s, sc, L) { for (const r of L) { const d = !r.tc && TCEV.trn.c(s, r); if (d) return { r, a: d }; } return null; },
    x: (s, d) => `${AG[d.a.ag].n} 연습생인 ${SCH_D[d.r.hs[1]].d.n} ${schYr(s) - d.r.hs[2] + 1}학년 ${josa(d.r.n, '이가')} 학교와 회사를 함께 버티기 힘들어한다. ${d.a.lo ? `지난 시험은 학과 ${d.r.hs[6]}명 가운데 ${d.r.hs[5]}등이었다.` : `연습생이 된 지 ${Math.floor(d.a.m / 12)}년이 넘었다.`}`,
    o: [
      { t: '회사와 일정을 다시 맞춘다', st: 3, f: d => 0.02 - (AG[d.a.ag].tier === 3 ? 0.08 : 0), y: (s, d) => { tcWin(d.r, 113, tcCal(s) + 1, 4); tcYp(d.sc, 1); return `${AG[d.a.ag].n}에서 시험 기간의 연습을 줄여 주기로 했다.`; }, n: (s, d) => `${josa(AG[d.a.ag].n, '은는')} 데뷔 준비가 먼저라며 물러서지 않았다.` },
      { t: '시험 준비부터 하게 한다', f: d => (d.a.lo ? 0.12 : 0) + TC_TR(d.r, ['perfect', 'calm', 'leader'], 0.08), y: (s, d) => { tcGrowB(s, d.r, 'study', 2.5); tcWin(d.r, 96, tcCal(s) + 1, 3); tcYp(d.sc, 2); return `${josa(d.r.n, '은는')} 한동안 연습보다 교과서를 먼저 폈다.`; }, n: (s, d) => { tcWin(d.r, 92, tcCal(s) + 1, 2); return `${josa(d.r.n, '은는')} 공부도 연습도 손에 잡지 못했다.`; } },
      { t: '연습을 수업으로 인정해 준다', f: d => 0.1 + TC_TR(d.r, ['ambition', 'chatty', 'prank'], 0.06), y: (s, d) => { tcWin(d.r, 115, tcCal(s) + 1, 4); tcYp(d.sc, -2); return `${josa(d.r.n, '은는')} 한결 편해졌지만, 다른 학생들 사이에서 말이 나왔다.`; }, n: (s, d) => { tcWin(d.r, 106, tcCal(s) + 1, 2); tcYp(d.sc, -4); return '다른 학생들의 불만이 커져 한 달 만에 없던 일이 됐다.'; } },
    ],
  },
  cmp: {
    t: '수업에 대한 불만',
    c(s, sc, L) {
      const T = tcAT(s, sc).filter(e => e[0] !== s.me && e[1].te && e[1].te[4] != null && e[1].te[4] < TCA.low && e[1].sk.edu).sort((a, b) => a[1].te[4] - b[1].te[4])[0]; if (!T) return null; const k = T[1].sck;
      const M = L.filter(r => r.sk[k] && r.hs[8] && SCH_D[r.hs[1]] && ttTeOf(s, sc, r, k).includes(T[0])).sort((a, b) => a.hs[7] - b.hs[7]).slice(0, 5); return M.length ? { r: M[0], M, T: T[1], k } : null;
    },
    x: (s, d) => `${josa(d.r.n, '을를')} 비롯한 학생 ${d.M.length}명이 ${tcTM(d.T)} 수업을 따라가기 어렵다고 찾아왔다. ${srNm(d.T)} 선생님의 지난 평가는 ${d.T.te[4]}점이었다.`,
    o: [
      { t: '수업을 함께 고친다', st: 4, f: () => 0.05, y: (s, d) => { wGrow(s, d.T.sk.edu, 'edu', CO_ST_GROW * TCA.gr * 1.5, 1, { tal: wTalR(s, d.T), by: d.T.by }); tcTe(d.T)[8] += 3; for (const r of d.M) tcWin(r, 106, tcCal(s) + 1, 3); return `${srNm(d.T)} 선생님과 몇 주 동안 수업을 다시 짰다. 학생들의 표정이 달라졌다.`; }, n: (s, d) => { tcTe(d.T)[8] -= 1; return `${srNm(d.T)} 선생님은 간섭이라고 느낀 듯했다. 수업은 그대로였다.`; } },
      { t: '선생님 편에 선다', f: d => 0.02 + (d.M.length < 3 ? 0.08 : 0), y: (s, d) => { tcTe(d.T)[8] += 2; return `학생들도 조금 더 따라가 보겠다고 했다. ${srNm(d.T)} 선생님이 고마워했다.`; }, n: (s, d) => { for (const r of d.M) tcWin(r, 92, tcCal(s) + 1, 3); tcYp(d.sc, -2); return '학생들은 말해 봐야 소용없다며 돌아섰다.'; } },
      { t: '학생들의 말을 그대로 전한다', st: 1, f: () => 0.08, y: (s, d) => { for (const r of d.M) tcWin(r, 109, tcCal(s) + 1, 3); tcTe(d.T)[8] += 1; return `${srNm(d.T)} 선생님이 한참 생각하더니 진도를 늦추기로 했다.`; }, n: (s, d) => { tcTe(d.T)[8] -= 3; return `${srNm(d.T)} 선생님은 크게 상심해 한동안 말수가 줄었다.`; } },
    ],
  },
};
function tcScYr(s, r, sc) { return (r.th || []).reduce((n, e) => n + (e.length >= 5 && e[4] === sc.id ? e[1] - e[0] : 0), 0) + (r.sct === sc.id ? schYr(s) - r.scy : 0); }
// 잘 풀릴 가능성: 가르치는 실력 · 그 학교에서 보낸 햇수 (30~80) · 설득 · 맞음 (담임에게 맡기면 담임의 실력)
function tcVeP(s, r, sc, o, d) { const p = o.tv ? 0 : r.sk.pers ? r.sk.pers[0] / 500 : 0; return tcEvP(o.tv ? o.tv(d) : tpTeach(r, r.sck), U.clamp(30 + 3 * tcScYr(s, o.tv ? d.T : r, sc), 30, 80), o.f(d) + p); }
function tcVeStu(s, sc) { return s.tp.L.filter(r => r.hs && r.hs[0] === sc.id && tcEvStu(s, r)); }
function tcVeFind(s, sc, L, no, all) { for (const k of U.shuffle(Object.keys(TCVE).filter(k => k !== no)).concat(all && no ? [no] : [])) { const d = TCVE[k].c(s, sc, L); if (d) { d.sc = sc; d.k0 = k; return d; } } return null; }
function tcVeO(d) { return TCVE[d.k0].o.filter(o => !o.ok || o.ok(d)); }
// 달마다 (school.js schMonth 끝): 플레이어 교감 — 6월 · 12월 점검, 서너 달에 한 번 커진 일. 돌려주는 값: 이달 세계 선생님이 건드리지 않을 학생들
function tcVpEv(s) {
  const o = [], t = s.tracks && s.tracks.teacher; if (!tcVpMe(s) || s.army || s.hiatus || !tpOn(s)) return o; const sc = tcMySc(s), m = calM(s);
  if ((m === 5 || m === 11) && !hasQ(s, 'tc_vp_h')) { queueEv(s, 'tc_vp_h', 0, { h: tcHalf(s) }, true); return o; }
  npcSeeded(`${s.w.id}:tcve:${s.t}`, () => {
    if (t.ve == null) t.ve = s.t + U.int(...TCA.ve); if (s.t < t.ve || hasQ(s, 'tc_vp_ev')) return; const d = tcVeFind(s, sc, U.shuffle(tcVeStu(s, sc)), t.vl, s.t >= t.ve + TCA.ve[0]); if (!d) return; // 지난번과 다른 일부터, 석 달이 지나도 없으면 같은 일도
    t.ve = s.t + U.int(...TCA.ve); t.vl = d.k0; o.push(d.r.id); if (d.o) o.push(d.o.id); queueEv(s, 'tc_vp_ev', 0, { e: d.k0, id: d.r.id, at: s.t }, true);
  });
  return o;
}
// 창이 뜰 때 다시 본다 (그 학생의 일이 그대로인지)
function tcVeX(s, d) { if (!tcVpMe(s) || s.army || s.t > d.at + 1 || !tpOn(s)) return null; const sc = tcMySc(s), L = tcVeStu(s, sc), r = L.find(x => x.id === d.id); if (!r) return null; const x = TCVE[d.e].c(s, sc, [r].concat(L.filter(q => q !== r && (d.e !== 'fgt' || q.hs[2] === r.hs[2] && q.hs[4] === r.hs[4] && (tcSlump(s, q) || [])[1] === (tcSlump(s, r) || [])[1])))); if (!x || x.r !== r && d.e !== 'cmp') return null; x.sc = sc; x.k0 = d.e; return x; }
E({
  id: 'tc_vp_ev', cat: '학교', title: (s, d) => TCVE[d.e].t, tag: 'career', keepPop: true, cond: (s, d) => !!tcVeX(s, d),
  text: (s, d) => { const x = tcVeX(s, d); return x ? TCVE[d.e].x(s, x) : ''; },
  ch: (s, d) => {
    const x = tcVeX(s, d); if (!x) return [{ t: '확인', f: () => '' }];
    return tcVeO(x).map(o => ({ t: typeof o.t === 'function' ? o.t(x) : o.t, h: `잘 풀릴 가능성 ${fmtPct(tcVeP(s, tcMeR(s), x.sc, o, x))}`, f: s => { const z = tcVeX(s, d); if (!z) return ''; const e = (U.chance(tcVeP(s, tcMeR(s), z.sc, o, z)) ? o.y : o.n)(s, z); teach(s, me(s), 0.5); return e + fx(s, o.st ? { stress: o.st } : {}); } }));
  },
});

// ── 세계의 학과장 · 교감 (창 없이 같은 선택) ──
// 학교마다 학과의 실기 평균 { 학교: { 학과: [합, 수] } }
function tcDpAvg(s) { const o = {}, y = schYr(s); schEach(s, r => { const h = r.hs, g = y - h[2] + 1; if (g < 1 || g > 3 || r.st === 2 || !r.sk || !SCH_D[h[1]]) return; const q = o[h[0]] = o[h[0]] || {}, x = q[h[1]] = q[h[1]] || [0, 0]; x[0] += SCH_D[h[1]].d.k.reduce((a, k) => k === 'study' ? a : Math.max(a, schSkV(r, k)), 0); x[1]++; }); return o; }
// 달마다: 6월 · 12월 힘 싣기 (셋에 둘 — 실기 평균이 가장 낮은 학과와 가장 앞선 학과를 반반), 커진 일
function tcWorldAdm(s, skip) {
  if (!TCA.on || !tpOn(s)) return; const m = calM(s), bad = new Set(skip);
  npcSeeded(`${s.w.id}:tcad:${s.t}`, () => {
    const G = {}, V = m === 5 || m === 11 ? tcDpAvg(s) : null;
    for (const id in s.w.S) { const sc = s.w.S[id], v = sc.vp && sc.vp !== s.me ? tcLive(s, sc, sc.vp) : null; if (!v) continue; if (V) { const D = Object.entries(V[id] || {}).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(e => e[0]); if (D.length && U.chance(2 / 3)) sc.vf = [U.chance(0.5) ? D[0] : D[D.length - 1], tcHalf(s), tcVfPc(tpTeach(v, v.sck))]; else delete sc.vf; } else if (U.chance(TCA.wv)) G[id] = []; }
    if (!Object.keys(G).length) return; for (const r of s.tp.L) if (r.hs && G[r.hs[0]] && !bad.has(r.id) && tcEvStu(s, r)) G[r.hs[0]].push(r);
    for (const id in G) { const sc = s.w.S[id], v = s.w.P[sc.vp], d = tcVeFind(s, sc, U.shuffle(G[id]), null); if (!d) continue; const [o, p] = U.wpick(tcVeO(d).map(o => [o, tcVeP(s, v, sc, o, d)]), e => Math.pow(e[1], 1 + tpTeach(v, v.sck) / 25)); (U.chance(p) ? o.y : o.n)(s, d); }
  });
}

// ── 화면 ──
// 자리 이름: '교감' · '실용음악과 학과장' · '보컬 (기간제) 선생님'
function tcPosN(s, mj) { const t = s.tracks.teacher, m = tcDhMe(s), r = tcMeR(s); return tcUp(s) || `${m ? `${m.n} 학과장 · ` : ''}${mj ? tcTM(r) : tcTN(r)} ${t.gt ? '기간제 ' : ''}선생님`; }
function tcAddL(s) { return [tcPrMe(s) ? ['교장', TCA.pr] : null, tcVpMe(s) ? ['교감', TCA.vp] : null, tcDhMe(s) ? ['학과장', TCA.dh] : null, tcHrMy(s) ? ['담임', TCE.hr] : null, tcMySc(s) && schAl(tcMySc(s)) ? ['교원', SCH_AL.w[schAl(tcMySc(s))] * 1e4] : null].filter(Boolean); }
// 직업 창 '학교' 탭 (ui.js): 학과장이면 학과 선생님, 교감이면 학과별 현황
function tcOrgHTML(s) {
  const sc = tcOn(s) && !s.army ? tcMySc(s) : null, m = tcDhMe(s); if (!sc) return ''; if (tcPrMe(s)) return schPrUI(s, sc); /* v427 (schui.js) */ const bar = ttBarHTML(s, sc), G = d => [1, 2, 3].map(g => ttCtH(sc, d, g)); // v426 (schtt.js)
  if (tcVpMe(s)) return `${bar}<h3>학과별 현황</h3><table class="list"><tr><th>학과</th><th>학과장</th><th>학생</th><th>실기 평균</th><th>올해 대회 상</th><th>연습생</th><th>대회 준비 (1 · 2 · 3학년)</th></tr>${tcDpS(s, sc).map(x => { const v = sc.vf && sc.vf[1] === tcHalf(s) && sc.vf[0] === x.d, c = G(x.d); return `<tr><td><b>${U.esc(x.n)}</b>${v ? ' · 힘을 싣는 중' : ''}</td><td>${U.esc(x.h || '-')}</td><td>${x.st}명</td><td>${x.v.toFixed(1)}</td><td>${x.aw || '-'}</td><td>${x.tr || '-'}</td><td>${c.some(Boolean) ? `${c.join(' · ')}시간` : '-'}</td></tr>`; }).join('')}</table>`;
  if (!m) return bar; const L = tcDpT(s, sc, m.d), w = r => { const v = ttLd(s, sc, r.id); return `${v.h}시간 · ${v.v} / ${TT.cap} ${ttOvTag(v.v)}`; };
  return `${bar}<h3>${U.esc(m.n)} 선생님</h3>${L.length ? `<table class="list"><tr><th>이름</th><th>교과</th><th>교직</th><th>수업 · 업무</th><th>지난 평가</th><th>교육 실적</th></tr>${L.map(r => `<tr><td><b>${U.esc(srNm(r))}</b></td><td>${U.esc(tcTM(r))}</td><td>${tcYrs(s, r)}년</td><td>${w(r)}</td><td>${r.te && r.te[4] != null ? `${r.te[4]}점` : '-'}</td><td>${U.esc(tcTeLine(r) || '-')}</td></tr>`).join('')}</table>` : '<div class="empty">다른 선생님은 없다.</div>'}`;
}
