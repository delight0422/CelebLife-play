'use strict';
// ═══════ v463 자녀로 이어 하기 — 하던 것 그대로 (17 자녀의 직업) ═══════
// 사용자 (2026-12-26): "자녀가 이미 직업이 있으면 그 직업으로 시작하도록 ㄱㄱ"
//   family.js continueAs가 세계를 넘긴 뒤 (npcCarry) 부른다. s: 새 인생, kid: 이어 하는 자녀
//   v464: 대학생 (x.un)과 혼자 하는 일 (rel.js PJ_OWN)은 그 학교 · 그 일로, 햇수 그대로. 기록에 없는 값 (등급 · 실적)은 처음부터
//   v463: 학생 — 풀 기록을 떼고 (떼지 않으면 같은 사람이 둘이 된다), 다니던 고등학교 · 학과 · 반 그대로. 남은 형제자매는 이제 세계의 아이처럼 형편대로 배운다
function heirGo(s, kid) {
  let pj = (s.w && s.w.P[kid.id] || {}).pj;
  if (tpOn(s)) {
    const r = s.tp.L.find(q => q.id === kid.id); if (r && r.pj) pj = r.pj; if (r) { if (r.kd) kidSyn(s, [r]); tpTake(s, [kid.id]); }
    for (const q of s.tp.L) if (q.kd === 1) q.kd = 2;
  }
  delete kid.ws; heirSch(s, kid); heirUni(s, kid, pj); heirJob(s, kid, pj);
}
// 그해 3월이 인생의 몇째 달인가 (s.t)
function heirAt(s, y) { return U.clamp((y - s.birthYear) * 12 + 2 - s.birthMonth, 0, 1e4); }
// 대학 (rel.js unPick)
const HEIR_UB = { 경영학과: ['study', 'scout', 'pers'], 방송연예과: ['variety', 'acting', 'pers'] };
//   heirMil: 군대 기록을 옮긴 뒤 (family.js continueAs — mil.js milCarry) 복무한 만큼 졸업을 늦춘다. 남은 복무는 달마다 (game.js)
function heirMil(s) { const u = s.edu.uni; if (u && !u.done && me(s).g === '남') u.end = Math.max(s.t + 1, u.st + 48 + (s.army ? MIL.n - s.army.left : s.armyDone ? MIL.n : 0)); }
function heirUni(s, kid, pj) {
  const u = kid.un; if (!u) return; const st = heirAt(s, u[2]), on = pj && pj[0] === '대학생', end = st + 48;
  s.edu.uni = { n: u[1], bonus: HEIR_UB[u[1]] || UN_D.find(d => d[0] === u[1])[1], st, end: on ? Math.max(end, s.t + 1) : Math.min(end, s.t) }; if (!on) s.edu.uni.done = true;
}
// 하던 일: 칸만 세운다 (시작 함수를 부르면 새로 들어간 꼴이 된다). m 일한 달 수
const HEIR = {
  댄서: (s, x, m) => ['dancer', { st: 'active', crew: null, crewN: '', cut: 0, contract: 0, months: m, tier: 0, pts: 0, jobs: 0, back: 0, cho: 0, hist: [] }],
  연주가: (s, x, m) => ['player', { st: 'active', inst: INSTS.slice().sort((a, b) => lv(x, b) - lv(x, a))[0], months: m, rel: 0, nextRel: U.int(6, 9), rep: 5, sessions: 0, bestPeak: null, yearBest: 0, hist: [] }],
  일러스트레이터: (s, x, m) => ['illust', { st: 'active', months: m, tier: 0, pts: 0, jobs: 0, fol: 0, hist: [] }],
  번역가: (s, x, m) => ['translator', { st: 'active', mode: 'free', months: m, tm: 0, tier: 0, pts: 0, rep: 0, job: null, jobs: 0, done: 0, hist: [] }],
  편집자: (s, x, m) => ['editor', { st: 'active', mode: 'free', months: m, rep: 0, jobs: 0, hist: [] }],
  강사: (s, x, m) => { if (!has(x, 'edu')) learnSkill(s, x, 'edu'); const L = TU_ACADS.filter(c => c.tier === 1); return ['tutor', { st: 'active', mode: 'acad', co: L[Math.floor(seedRnd(idSeed(x.id + ':tu'))() * L.length)].n, coT: 1, subj: lv(x, 'en') > lv(x, 'study') ? '영어' : '수학', months: m, tier: 0, pts: 0, stu: 5, rep: 50, cEnd: 0, books: [], book: null, tv: null, cd: {}, hist: [] }]; },
};
function heirJob(s, kid, pj) {
  const f = pj && calY(s) >= pj[1] && !(s.w.P[kid.id] || {}).sct /* v465: 학교에서 일한다 (tckn.js tcKnHeirGo) */ && HEIR[pj[0]]; if (!f) return ''; const ml = milSpan(s, kid), ms = ml ? Math.max(0, Math.min(milNow(s), ml[1]) - Math.max(pj[1] * 12 + 2, ml[0])) : 0 /* 일하다 복무한 달은 뺀다 */, m = Math.max(1, s.t - heirAt(s, pj[1]) - ms), [id, t] = f(s, kid, m);
  s.tracks[id] = t; s.carM = Object.assign({}, s.carM, { [id]: m }); s.everSuccess = true; // 하는 일이 있으니 '현실의 벽' (events.js)에 걸리지 않는다
  coMeetJob(s, id); addLog(s, `지금 ${josa(pj[0], '으로')} 일하고 있다.${m >= 12 ? ` (${Math.floor(m / 12) + 1}년째)` : ''}`, 'career'); return id;
}
// 이어 하기 카드의 '지금 하는 일' (ui.js heirCard)
function heirNow(x) { return HEIR[x.job] || HEIR[x.mj] ? x.mj || x.job : ''; }
function heirSch(s, kid) {
  const sy = schoolYear(s), e = s.edu, h = kid.hs; e.midIn = sy >= 7; e.hsIn = sy >= 10; if (!h || !schOn(s)) return;
  const sc = schRec(s, h[0]), D = SCH_D[h[1]]; if (!sc || !D) return;
  if (sy <= 12 && h[9] == null) { e.hs = `${sc.n} ${D.d.n}`; e.hsBonus = D.d.k.filter(k => k !== 'study'); s.done.hs_choice = 1; if (sy < 10) e.app = { ye: h[2], P: [[h[0], h[1]]], r: [h[0], h[1], h[3] || 0, 0] }; }
}
