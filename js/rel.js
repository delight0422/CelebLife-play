// ═══════ v442 가까이 지내기 (14-10) ═══════
// '연락하기'를 없애고, 같은 곳에서 지내는 사람과 달마다 저절로 가까워진다. 떨어져 지낸 지 1년이 지나면 천천히 멀어진다
//   사용자 (2026-12-26 — 14-10의 답): 떨어져 지내는 옛 친구 · 동료는 "천천히 멀어지다가 어느 선에서 멈춘다" · 소개팅에서 잘된 상대는 "1년 동안 데이트"
//   연인 · 배우자는 데이트 규칙만 (game.js bodyMonth). 가족은 따로 살아도 멀어지지 않는다
// NEAR = { 묶음: [한 달에 오르는 빠르기, 저절로 오르는 끝] } — 끝에 가까울수록 천천히 (빠르기 × 성격 × (1 − 친밀도 / 끝))
const NEAR = { grp: [2.5, 80], fam: [1.5, 85], mid: [1.5, 70], co: [1, 60], slow: [0.6, 50] };
// tr 성격 · bad 사이가 나쁜 사람은 이만큼만 · off 떨어진 지 이만큼 (달) 지나면 · dn 달마다 이만큼 멀어진다 · keep 떨어질 때 친밀도의 이만큼에서 멈춘다 (n.ak — 더 내려가지 않는다) · meet 소개팅 상대와 데이트할 수 있는 달 · sib 부모와 사는 형제의 나이
const NEAR_X = { tr: { kind: 1.3, chatty: 1.3, cool: 0.7, blunt: 0.7 }, bad: 0.3, off: 12, dn: 0.25, keep: 0.5, meet: 12, sib: 25 };
const NEAR_FAM = ['엄마', '아빠', '형제자매', '자녀'], NEAR_FAR = '떨어져 지냄';

// 지금 함께 지내는 사람들 { 사람 번호: [묶음, 꼬리표] } — 두 곳에 겹치면 더 빠른 곳. 군 복무 중에는 아무도 없다
function nearMap(s) {
  const M = {}; if (s.army) return M;
  const put = (id, k, w) => { const e = M[id]; if (!id || id === s.me || e && (NEAR[e[0]][0] > NEAR[k][0] || NEAR[e[0]][0] === NEAR[k][0] && NEAR[e[0]][1] >= NEAR[k][1])) return; M[id] = [k, w]; };
  const T = s.tracks || {}, L = people(s), my = me(s), it = T.idol, bt = T.band, vt = T.vidol;
  // 그룹 · 밴드 · 기수 · 연습생 동기
  if (it && it.st === 'active' && it.g) for (const id of it.g.members || []) put(id, 'grp', '같은 그룹');
  if (it && it.st === 'trainee') for (const n of L) if (n.rel === '동기' && n.trainee && n.trainee === it.ag) put(n.id, 'grp', '같이 연습');
  if (trackOn(s, 'band') && bt.b) for (const id of bt.b.members || []) put(id, 'grp', '같은 밴드');
  if (trackOn(s, 'vidol')) { for (const n of viMates(s, vt)) put(n.id, 'grp', '같은 기수'); for (const n of viSeniors(s, vt)) put(n.id, 'slow', '같은 회사'); }
  // 같이 사는 가족 (배우자는 꼬리표만 — nearMonth가 빼고 센다)
  const home = !isDorm(s), wp = withParents(s), mil = n => typeof milSt === 'function' && n.mil != null && milSt(s, n) === 1;
  for (const n of L) {
    if (isParent(n) ? wp : n.rel === '형제자매' ? wp && !n.married && pAge(s, n) < NEAR_X.sib && !mil(n) : n.rel === '자녀' ? home && homeKid(s, n) && !n.withEx && !mil(n) : n.rel === '배우자' && home) put(n.id, 'fam', '같이 삶');
  }
  // 학교 · 학원: 학교 기록이 있으면 반까지 견준다. 초 · 중 · 일반고는 학교 번호가 없어, 다니는 동안 전학 가지 않은 같은 나이 친구를 같은 반으로 본다
  const sn = typeof meSchNow === 'function' ? meSchNow(s) : null, sy = schoolYear(s), inS = sy >= 1 && sy <= 12 && !s.edu.graduated;
  if (inS) {
    const H = sn && sn.h, les = kidLesson(s).map(x => actInfo(x.act).skill), on = h => { const g = h && h[9] == null ? schYr(s) - h[2] + 1 : 0; return g >= 1 && g <= 3; };
    for (const n of L) {
      if (n.acad && les.includes(n.acad)) put(n.id, 'mid', '같은 학원'); // 학교가 달라도 (Codex 검수)
      if (on(n.hs)) { if (H && n.hs[0] === H[0]) { const c = n.hs[1] === H[1] && n.hs[2] === H[2] && n.hs[4] === H[4]; put(n.id, c ? 'mid' : 'slow', c ? '같은 반' : '같은 학교'); } }
      else if (!n.acad && !H && n.rel === '친구' && !n.far && !n.ind && n.by === my.by && !/연습생/.test(n.met || '')) put(n.id, 'mid', '같은 반');
    }
  }
  // 직장: 플레이어의 팀 (본부가 나뉜 회사는 그 본부 — lead.js ldDvTeam)은 같은 팀, 나머지는 같은 회사
  const K = new Set();
  for (const id of CAREER_IDS) {
    if (id === 'youtube') { const y = T.youtube; if (trackOn(s, id) && y.mcn) K.add(y.mcn.id); continue; } // 편집팀은 담당 편집자만 만난다 (work.js coMeetJob)
    for (const x of jobTeams(s, id)) {
      const c = coTeamRec(s, x.tk), k = coSplit(x.tk)[0]; K.add(k); if (!c) continue;
      const D = x.me && typeof ldDvTeam === 'function' ? ldDvTeam(s, x.tk, c) : null, mine = D ? [D.lead].concat(D.staff) : null;
      for (const p of [c.lead].concat(c.staff || [])) { const t = x.me && (!mine || mine.includes(p)); put(p, t ? 'mid' : 'slow', k.startsWith('uni:') ? '같은 학과' : t ? '같은 팀' : '같은 회사'); }
    }
  }
  if (K.size) for (const n of L) if (n.coT && K.has(coSplit(n.coT)[0])) put(n.id, 'slow', '같은 회사');
  // 교무실 · 가르치는 사람
  const sc = typeof tcMySc === 'function' && tcOn(s) ? tcMySc(s) : null;
  if (sc) { for (const [id] of tcAT(s, sc)) put(id, 'mid', '같은 교무실'); for (const [, id] of tcMyStu(s)) put(id, 'mid', '가르치는 중'); }
  for (const [id, f] of [['trainer', 'students'], ['acttrainer', 'students'], ['prof', 'studs']]) if (trackOn(s, id)) for (const p of T[id][f] || []) if (id !== 'prof' || (s.people[p] || {}).job === '대학생') put(p, 'mid', '가르치는 중'); // 교수의 제자는 졸업하면 끝 (prof.js pfStudNews)
  // 플레이어 회사: 직원 · 연습생 · 소속 · 전문 CEO. 크리에이터는 출근하지 않는다
  if (typeof coOn === 'function' && coOn(s)) {
    const t = coT(s), cr = new Set(t.crs || []);
    for (const n of L) if (coMine(s, n)) put(n.id, cr.has(n.id) ? 'slow' : 'co', '같은 회사');
    for (const f of coFields(t)) { const C = coCeo(t, f); if (C) put(C.id, 'co', '같은 회사'); }
  }
  return M;
}
// 카드의 꼬리표. 연인 · 데이트하는 상대는 함께 지낼 때만
function nearTag(s, n, M) { const e = (M || nearMap(s))[n.id]; return e ? e[1] : n.rel === '연인' || nearMeet(s, n) ? '' : NEAR_FAR; }
// 새로운 만남에서 잘된 상대 (events.js meet_pick — n.metS 어디서 · n.metT 만난 달)와는 1년 동안 데이트할 수 있다
function nearMeet(s, n) { return n.rel === '지인' && !!n.metS && !n.married && s.t - n.metT < NEAR_X.meet && !partner(s); }
function canDate(s, n) { return n.rel === '연인' || n.rel === '배우자' || nearMeet(s, n); }

// 달마다 (game.js tick — 회사 · 학교 · 친구 기록이 다 맞춰진 뒤)
function nearMonth(s) {
  const M = nearMap(s);
  for (const n of people(s)) {
    if (n.hidden || n.rel === '연인' || n.rel === '배우자' || n.rel === '업계' && !coMine(s, n)) continue;
    if (n.contactT == null) n.contactT = s.t;
    const e = M[n.id];
    if (e) {
      const [b, c] = NEAR[e[0]], d = n.aff < c ? b * (NEAR_X.tr[n.trait] || 1) * (1 - n.aff / c) : 0;
      if (d > 0) { if (n.bad) bond(s, n, d * NEAR_X.bad); else aff(n, d); }
      n.contactT = s.t; continue;
    }
    if (s.army) { n.contactT++; continue; } // 복무하는 동안에는 멀어지는 시계도 멈춘다
    const far = s.t - n.contactT; if (far <= NEAR_X.off || NEAR_FAM.includes(n.rel)) continue;
    if (n.ak == null || far === NEAR_X.off + 1) n.ak = Math.max(n.ak || 0, Math.round(n.aff * NEAR_X.keep * 10) / 10);
    if (n.aff > n.ak) aff(n, -Math.min(NEAR_X.dn, n.aff - n.ak));
  }
}
// 이어 하기 (family.js continueAs): 달 번호가 새로 시작하니 시계를 새 달로 맞춘다
function nearReset(ns) { for (const id in ns.people) { const n = ns.people[id]; n.contactT = ns.t; delete n.ak; delete n.metS; delete n.metT; } }

// ───── 사람 카드 (인간관계 · 가족 · 연인 창): 얼굴 · 꼬리표 · 친밀도 · 할 수 있는 일. 얼굴이나 이름을 누르면 정보 창 ─────
function npcCard(s, n, M) {
  const par = isParent(n), tg = nearTag(s, n, M), B = [], H = [];
  const bt = (op, t, o) => B.push(`<button type="button" class="btn sm${o && o.c ? ' ' + o.c : ''}" data-npc="${n.id}" data-op="${op}"${o && o.off ? ' disabled' : ''}>${t}</button>`), hint = t => H.push(`<span class="hint">${t}</span>`);
  if (canDate(s, n)) { const no = calledThisHalf(s, n); bt('date', `데이트하기 (${fmtWon(age(s) < 19 ? 1e4 : 10e4)})`, { off: no }); if (no) hint(`이번 반년(${halfName(s)})에 이미 두 번 만났다`); }
  if (n.rel !== '자녀' && !par && !n.married && age(s) >= 14 && !partner(s) && !['전 연인', '전 배우자', '형제자매'].includes(n.rel)) bt('confess', `고백하기 · 가능성 ${fmtPct(confessP(s, n))}`);
  // 청혼: 사귄 지 3년이 넘은 연인에게만 (둘 다 성인일 때). v234: 내 돈 2,000만 원이 있어야 한다 (PROPOSE_MONEY)
  if (n.rel === '연인' && canPropose(s, n)) { const cd = s.cd.propose > s.t, poor = s.money < PROPOSE_MONEY; bt('propose', `청혼하기 · 받아 줄 가능성 ${fmtPct(proposeP(n))}`, { off: cd || poor }); if (cd) hint(`${ymLater(s, s.cd.propose - s.t)}에 다시 할 수 있다`); else if (poor) hint(`내 돈 ${fmtWon(PROPOSE_MONEY)}이 있어야 청혼할 수 있다`); }
  if (n.rel === '연인') bt('break', '헤어지기', { c: 'danger' });
  if (n.rel === '자녀') B.push(`<button type="button" class="btn sm" data-kid="${n.id}">능력 보기</button>`);
  // 돈 빌리기: 형제자매(친밀도가 낮으면 안 빌려준다), 아주 가까운 지인(평생 한 번)
  if (n.rel === '형제자매' && age(s) >= 19) { const no = sibLendWhy(s, n); bt('sibborrow', `돈 빌리기 · ${fmtWon(sibLendAmt(s))}`, { off: no }); if (no) hint(U.esc(no)); }
  else if (friendLendOK(s, n)) bt('borrow', `돈 빌리기 · ${fmtWon(friendLendAmt(n))}`);
  return `<div class="rl-c"><button type="button" class="rl-f" data-pinfo="${n.id}" aria-label="${U.esc(n.name)} 정보"><span>${nxChar(s, n)}</span></button><div class="rl-b"><button type="button" class="rl-n" data-pinfo="${n.id}"><b>${U.esc(par ? n.rel : n.name)}</b></button>${tg ? `<span class="rl-t${tg === NEAR_FAR ? ' far' : ''}">${tg}</span>` : ''}${n.bad ? '<span class="rl-t bad">나쁜 관계</span>' : ''}`
    + `<small>${U.esc(par ? n.name : n.rel)} · ${pAge(s, n)}세 · ${U.esc(n.job)}</small>${n.soul ? '<small class="soul-hint">어딘가 낯익은 얼굴</small>' : ''}<div class="rl-a"><i><u style="width:${Math.round(n.aff)}%"></u></i><em>${Math.round(n.aff)}</em></div>${B.length ? `<div class="rl-bt">${B.join('')}${H.join('')}</div>` : ''}</div></div>`;
}
function npcCards(s, L, M) { return `<div class="rl-gr">${L.map(n => npcCard(s, n, M)).join('')}</div>`; }
