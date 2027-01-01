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
  const home = !isDorm(s), wp = withParents(s), mil = n => milOn(s, n.id);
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
function canDate(s, n) { return !milOn(s, n.id, n) /* v461 */ && (n.rel === '연인' || n.rel === '배우자' || nearMeet(s, n)); }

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
    if (s.army || milOn(s, n.id)) { n.contactT++; continue; } // 플레이어나 그 사람이 (v461) 복무하는 동안에는 멀어지는 시계도 멈춘다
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
    + `<small>${U.esc(par ? n.name : n.rel)} · ${pAge(s, n)}세 · ${U.esc(milTxt(s, n.id) /* v461 */ || n.job)}</small>${n.soul ? '<small class="soul-hint">어딘가 낯익은 얼굴</small>' : ''}<div class="rl-a"><i><u style="width:${Math.round(n.aff)}%"></u></i><em>${Math.round(n.aff)}</em></div>${B.length ? `<div class="rl-bt">${B.join('')}${H.join('')}</div>` : ''}</div></div>`;
}
function npcCards(s, L, M) { return `<div class="rl-gr">${L.map(n => npcCard(s, n, M)).join('')}</div>`; }

// ═══════ v443 만난 사람도 나이 들어 떠난다 (14-10) ═══════
// 사용자 (2026-12-26): 부모님 말고 만난 사람도 "세계 사람과 똑같이 나이 들어 세상을 떠난다"
//   확률은 세계 사람과 같은 눈금 (npc.js wDieP — 나이로만). 1월에 그해 떠날 사람을 정하고 (x.dm 떠나는 달), 그달에 떠난다. 난수는 세계 번호 · 사람 번호 · 그해로 정해 다른 난수의 차례를 바꾸지 않는다
//   부모님은 예전 규칙 (game.js onBirthday), 이전 주인공은 정해진 해 (family.js elderYear)
// a0 이 나이 아래는 떠나지 않는다 · win 한 달에 뜨는 부고 창 (넘치면 소식으로) · near 이 친밀도부터 창 · st 스트레스 [가족 · 연인, 그 밖]
const LOSS = { a0: 19, win: 2, near: 55, st: [10, 5] };
const LOSS_FAM = ['배우자', '연인', '자녀', '형제자매'], LOSS_NEWS = ['동료', '멤버', '전 멤버', '동기', '선배', '후배', '제자', '전 연인', '전 배우자'];
function lossAt(s) { return s.birthYear * 12 + (s.birthMonth || 0) + s.t; } // 해 · 달로 센 번호 (자녀로 이어 가도 그대로 — s.t는 새로 센다)
function lossSkip(s, x) { return x.id === s.me || x.alive === false || !!x.diesY || x.id === s.family.mom || x.id === s.family.dad; }
// 1월 (npc.js wYear)
function lossYear(s, y) {
  for (const id in s.people) {
    const x = s.people[id]; if (lossSkip(s, x) || y - x.by < LOSS.a0 || x.dm != null) continue;
    const R = seedRnd(idSeed(s.w.id + ':' + id + ':' + y)); if (R() < wDieP(y - x.by)) x.dm = lossAt(s) + Math.floor(R() * 12);
  }
}
// 어떻게 알게 되나: 'w' 창 · 'n' 소식 한 줄 · '' 카드에만
function lossKind(s, x, M) {
  if (LOSS_FAM.includes(x.rel) || x.rel === '멤버') return 'w';
  const co = coMine(s, x) || typeof coOn === 'function' && coOn(s) && coFields(coT(s)).some(f => (coCeo(coT(s), f) || {}).id === x.id), e = M[x.id], n = npcOn(s) && s.npc.L.find(z => z.fol && (z.pi || []).includes(x.id)) || wOn(s) && (s.w.fl || []).includes(x.id); // v449: 관심 인물
  if (x.hidden || x.rel === '업계' && !co) return n ? 'n' : '';
  if (x.aff >= LOSS.near || e && (e[0] === 'grp' || e[0] === 'mid')) return 'w';
  return co || n || LOSS_NEWS.includes(x.rel) ? 'n' : '';
}
function lossWho(s, x, M) {
  if (x.rel === '자녀' || x.rel === '형제자매') return famCall(s, x);
  if (coMine(s, x) || typeof coOn === 'function' && coOn(s) && coFields(coT(s)).some(f => (coCeo(coT(s), f) || {}).id === x.id)) return `「${coT(s).name}」 ${x.job}`;
  return x.rel === '업계' ? x.job : x.rel === '동료' && !M[x.id] ? '옛 동료' : x.rel;
}
// 달마다 (game.js tick — 가까이 지내기 다음)
function lossMonth(s) {
  const D = Object.values(s.people).filter(x => { if (x.dm == null || x.alive === false) return false; if (lossSkip(s, x)) { delete x.dm; return false; } return lossAt(s) >= x.dm; }); // 이어 하기로 플레이어 · 부모님이 된 사람은 뺀다 (Codex 검수)
  if (!D.length) return;
  const M = nearMap(s), W = [];
  for (const x of D) {
    //   아이가 태어날 때까지 · 지원서를 보는 동안은 다음 달로 미룬다
    if (x.id === s.partner && (s.preg || ['preg_news', 'baby', 'oops_birth'].some(q => hasQ(s, q))) || hasQd(s, 'oops_birth', d => d.ex === x.id) || x.co && x.co.role === 'cand') { x.dm = lossAt(s) + 1; continue; }
    const k = lossKind(s, x, M), who = lossWho(s, x, M), fam = LOSS_FAM.includes(x.rel) ? 1 : 0, met = x.met && x.met !== '가족' ? `${x.metT != null ? `${s.birthYear + Math.floor(((s.birthMonth || 0) + x.metT) / 12)}년 · ` : ''}${x.met}` : '';
    const lines = personDie(s, x, !!k), r = wOn(s) && s.w.P[x.id], past = r ? srPastLines(s, r, undefined, 1)[0] : '';
    if (k) W.push({ k, id: x.id, fam, who, a: pAge(s, x), aff: x.aff, met, work: past || (/^(학생|대학생|아이|은퇴)$/.test(x.job || '') ? '' : x.job), lines });
  }
  W.sort((a, b) => (b.k === 'w') - (a.k === 'w') || b.aff - a.aff);
  W.forEach((e, i) => { if (e.k === 'w' && i < LOSS.win) queueEv(s, 'loss', 0, e, true); else relNews(s, 'die', `${lossTx(s, e)}${e.lines.length ? ' ' + e.lines.join(' ') : ''}`, { t: e.k === 'w' ? 0 : relPTier(s, e.id) || 2, who: [e.id] }); }); // 가까운 사람의 부고는 줄 수와 상관없이
}
function lossTx(s, e) { const x = s.people[e.id]; return `${e.who} ${josa(x.name, '이가')} 세상을 떠났다. 향년 ${e.a}세.`; }
E({
  id: 'loss', cat: '이별', title: '부고', army: true, keepPop: true,
  init(s, d) { if (!s.people[d.id]) d.skip = true; },
  text: (s, d) => `${lossTx(s, d)}${d.met || d.work ? '\n' : ''}${d.met ? `\n만남: ${d.met}` : ''}${d.work ? `\n한 일: ${d.work}` : ''}${d.lines.length ? `\n\n${d.lines.join('\n')}` : ''}`,
  ch: (s, d) => [{ t: '장례식에 간다', f: s => { const x = s.people[d.id]; if (d.fam) milestone(s, `${age(s)}세에 ${d.who} ${josa(x.name, '을를')} 떠나보냈다.`); return `${x.name}의 장례식에 다녀왔다.` + fx(s, { stress: d.fam ? LOSS.st[0] : LOSS.st[1] }); } }],
});
// 한 사람이 떠난다 — 맡던 자리에서 모두 빠진다 (해고 · 탈퇴로 치지 않는다: 팬 실망 · 위약금 · '전 …' 직업이 없다). 돌려주는 값: 그 자리가 어떻게 됐는지 [글]
//   q 부고를 따로 알리면 업계 소식 (npc.js wGone)의 같은 말은 뺀다
function personDie(s, x, q) {
  const y = calY(s), T = s.tracks || {}, o = [], had = new Set(s.log), job = x.job, r = wOn(s) ? wReg(s, x) : null;
  if (s.partner === x.id) { s.partner = null; s.kidPlan = {}; }
  if (s.affair && (s.affair.id === x.id || !s.partner)) s.affair = null;
  if (s.kidTeach && s.kidTeach.id === x.id) s.kidTeach = null;
  for (const k of ['sibLoan', 'friendLoan']) if (s[k] && s[k].from === x.id) s[k].name = `${x.name}의 가족`; // 빌린 돈은 그 가족에게 이어서 갚는다 (life.js sibLoanMonth)
  x.alive = false; x.dy = y; delete x.dm;
  if (r) {
    //   학교에서 일하던 사람의 과목 자리는 다음 2월까지 기간제가 맡는다 (v511 — tcopen.js tcDie)
    const at = tcDieAt(s, r); wDie1(s, x, y); if (r.ps) wPosEnd(s, x); if (at) tcDie(s, r, at);
  }
  // 플레이어의 그룹 · 밴드
  const it = T.idol, g = it && it.st === 'active' && it.g;
  if (g && g.members.includes(x.id)) {
    g.members = g.members.filter(id => id !== x.id); delete g.pos[x.id]; if (g.hz) delete g.hz[x.id];
    if (!g.members.length) { const n = g.name; endGroup(s, '멤버와의 이별'); idolMoveQ(s); o.push(`혼자 남은 「${n}」 활동은 여기서 마친다.`); }
    else { g.pos = assignIdolPos(s, [s.me].concat(g.members)); it.pos = g.pos[s.me]; o.push(`「${g.name}」 ${g.members.length + 1}명이 이어 간다. 플레이어의 포지션은 ${it.pos}.`); }
  }
  const b = trackOn(s, 'band') && T.band.b;
  if (b && b.members.includes(x.id)) { const k = b.part[x.id]; b.members = b.members.filter(id => id !== x.id); delete b.part[x.id]; o.push(`「${b.name}」 ${partN(k)} 자리가 비었다.${BAND_NEED.includes(k) ? ' 새 멤버를 구하기 전까지는 새 곡을 낼 수 없다.' : ''}`); }
  if (T.vidol && T.vidol.mates) T.vidol.mates = T.vidol.mates.filter(id => id !== x.id);
  // 플레이어가 가르치던 사람 · 매니저 · 담당 편집자
  for (const [j, f] of [['trainer', 'students'], ['acttrainer', 'students'], ['prof', 'studs']]) if (T[j] && T[j][f]) T[j][f] = T[j][f].filter(id => id !== x.id);
  if (it && it.mgr === x.id) { it.mgr = null; it.mgrK = null; if (it.st === 'active') queueEv(s, 'idol_manager', 1, { gone: x.name }, true); } // 다음 달에 새 매니저가 온다
  if (T.youtube && T.youtube.mcn && T.youtube.mcn.ed === x.id) T.youtube.mcn.ed = null;
  o.push(...personDieCo(s, x));
  // 플레이어가 일하는 팀: 같은 자리의 새 사람 (팀장 자리는 lead.js가 정한다)
  if (x.coT) {
    const c = (s.coTeam || {})[x.coT], m = (s.mcnCo || {})[coSplit(x.coT)[0]], cb = coBase(x.coT), has1 = z => !!z && (z.lead === x.id || (z.staff || []).includes(x.id));
    if (has1(c) && cb && coTeamDef(x.coT)) coRefill(s, x.coT, c, cb.tier); if (has1(m)) coRefill(s, x.coT, m, m.tier); x.coT = null;
  }
  s.queue = s.queue.filter(e => e.id === 'loss' || !e.d || !['id', 'm', 'x', 'by', 'who', 'cand'].some(k => e.d[k] === x.id)); // 그 사람이 나오는 사건 (만든 곡의 결과처럼 이름만 남는 것은 그대로)
  x.job = job; if (q) { s.log = s.log.filter(l => had.has(l) || !/세상을 떠/.test(l.x)); if (s.nwQ) s.nwQ = s.nwQ.filter(e => e.k !== 'die' || !e.w.includes(x.id)); }
  return o;
}
// 플레이어의 회사: 자리가 비고 맡던 일이 풀린다
function personDieCo(s, x) {
  const t = typeof coOn === 'function' && coOn(s) ? coT(s) : null, o = []; if (!t) return o;
  for (const f of coFields(t)) {
    const C = coCeo(t, f); if (C && C.id === x.id) { delete t.f[f].ceo; o.push(`「${coFName(t, f)}」 CEO 자리가 비었다.`); }
    for (const d of t.f[f].dvs || []) if (d.hd === x.id) { d.hd = null; o.push(`「${coFName(t, f)}」 본부장 자리가 비었다.`); }
  }
  const c = x.co; if (!c || !c.role || c.role === 'cand') return o;
  if ((t.staff || []).includes(x.id)) {
    const f = coStaffF(t, x); t.staff = t.staff.filter(id => id !== x.id); if (c.job === 'prod') for (const g of t.groups) if (g.prod === x.id) g.prod = null;
    x.co = null; if (!c.hdv) o.push(`「${coFName(t, f)}」 ${c.job === 'trainer' && c.k ? trFieldN(c.k) : CO_JOBS[c.job] || '직원'} 자리가 비었다.`); coTmHeads(s, t, f, c.job);
  }
  t.tr = (t.tr || []).filter(id => id !== x.id); for (const q of (t.squads || []).slice()) if (q.ids.includes(x.id)) { q.ids = q.ids.filter(id => id !== x.id); if (q.ids.length < 2) t.squads = t.squads.filter(z => z !== q); }
  if (t.crs) t.crs = t.crs.filter(id => id !== x.id);
  const g = (t.groups || []).find(z => (z.members || []).includes(x.id));
  if (g) {
    x.co = null; g.members = g.members.filter(id => id !== x.id); if (g.pos) delete g.pos[x.id]; if (g.hz) delete g.hz[x.id]; const n = coP(s, g.members).length;
    if (!n) { t.groups = t.groups.filter(z => z !== g); t.past.push({ name: g.name, kind: g.kind, lf: g.lf || undefined, solo: g.solo, lbType: g.lbType, y0: g.debutY || calY(s) - Math.floor((g.months || 0) / 12), y1: calY(s), best: Math.round(g.best), peakF: g.peakF, why: '멤버와의 이별', disc: g.disc || [] }); o.push(`「${g.name}」 활동은 여기서 마친다.`); }
    else if (n < 2 && g.kind !== 'vt') { coDisband(s, t, g, '멤버와의 이별', true); o.push(`혼자 남은 멤버로는 이어 갈 수 없어 「${g.name}」 활동을 마친다.`); }
    else { if (g.kind === 'idol' && !g.lf) g.pos = assignIdolPos(s, g.members.slice()); o.push(`「${g.name}」 ${n}명이 이어 간다.`); }
  }
  x.co = null; return o;
}

// ═══════ v444 만난 사람의 평범한 일 (14-10) ═══════
// 업계 일을 하지 않는 만난 사람은 자기 공부 · 재능 · 성격 · 형편대로 대학에 가고, 취직하고, 가끔 직장을 옮기고, 은퇴한다 (예전에는 스물셋이 되면 열 가지 가운데 무작위였다)
//   번호 난수라 언제 물어도 같은 답이고, 아직 만나지 않은 세계 사람도 같은 식으로 알 수 있다 (pjNow). 세계 기록의 pj: [일, 시작하는 해] — 시작하기 전까지는 대학원생 · 공무원 준비생 · 대학생
//   학교 교사는 실제 자리가 있는 사람뿐이라 여기에 없다 (teacher.js)
Object.assign(SP_PAY, { '강사': 300, '학원 강사': 300, '자영업': 300, '은퇴': 0, '구직 중': 0 });
Object.assign(JOB_MIN_AGE, { '약사': 26, '개발자': 22, '카페 사장': 24 });
// v464 (사용자 2026-12-27: "이렇게 하고 순수하게 특기 레벨이 아예 낮은 애들만 일반 회사원으로 ㄱㄱ"): 대학을 나와 공부를 잘한 사람은 공부로 가는 일, 그 밖에는 가장 잘하는 특기의 일. 어느 특기도 PJ.lv가 안 되면 간호사 (손재주) · 회사원
//   보컬 · 랩 · 연기 트레이너와 마케터는 '어딘가에서 그 일을 하는 사람'이다 (월급만). 업계 회사의 자리는 따로 뽑고, 이 사람들이 그 지원자가 된다
//   자녀는 혼자 하는 일 (PJ_OWN)만 — 이어 하면 하던 일로 시작한다 (heir.js HEIR). 없으면 '구직 중'이고 해마다 다시 찾는다. v475: 플레이어가 소속 없이 시작할 수 있는 일도 같은 조건으로 (kid.js KID_SELF)
const PJ_G = { top: ['의사', '변호사', '약사', '회계사'], hi: ['개발자', '은행원', '공무원'], own: ['자영업', '카페 사장'] };
const PJ_SK = { vocal: '보컬 트레이너', rap: '랩 트레이너', acting: '연기 트레이너', dance: '댄서', guitar: '연주가', bass: '연주가', piano: '연주가', keyboard: '연주가', drum: '연주가', compose: '연주가', art: '일러스트레이터', en: '번역가', jp: '번역가',
  edit: '편집자', direct: '편집자', study: '강사', edu: '강사', biz: '마케터', pers: '마케터', script: '마케터', lyric: '마케터', variety: '마케터', game: '마케터', scout: '마케터' };
const PJ_OWN = ['댄서', '연주가', '일러스트레이터', '번역가', '편집자', '강사'];
const PJ_PAY = { '보컬 트레이너': 300, '랩 트레이너': 300, '연기 트레이너': 300, '댄서': 230, '연주가': 230, '일러스트레이터': 250, '번역가': 280, '편집자': 280, '마케터': 320 };
function pjPay(j) { return SP_PAY[j] != null ? SP_PAY[j] : PJ_PAY[j]; }
const PJ_GONE = /^(사회초년생|대기업 회사원|영업 사원|홍보 담당자|디자이너|프리랜서 디자이너|학원 강사)$/; // 없어진 일 (하던 저장 — 다음 3월에 새 일)
// c 갈래마다 문턱 (pjV의 점수) · lv 특기의 일을 하는 레벨 · un 대학에 다니는 해 · sw 스물여덟~쉰아홉에 해마다 직장을 옮길 확률 · own 이 나이부터 자기 가게 쪽 무게 두 배 · old 은퇴 [시작 나이, 모두 은퇴하는 나이, 해마다]
const PJ = { c: { top: 68, hi: 57, hand: 55 }, lv: 10, un: 4, sw: 0.02, own: 35, old: [60, 65, 0.2] };
const PJ_STU = /^(아이|학생|대학생|대학원생|공무원 준비생)$/;
// 가장 잘하는 특기 (PJ.lv부터 — 없으면 ''). own: 혼자 하는 일이 되는 특기만 (자녀 — 연주가는 악기를 다룰 때만)
//   v474: 자녀의 학업은 절반만 친다 — 학교에서 누구나 14~24레벨까지 자라서 부모에게 배운 특기 (10~18레벨)를 늘 이기고, 자녀 열에 여덟이 강사가 됐다 (사용자 2026-12-26: "그 특기를 활용할 수 있는 쪽으로 진로를 자녀 본인이 정함")
function pjTop(r, x, own) {
  let q = '', v = 0; for (const k in PJ_SK) { if (own && (!PJ_OWN.includes(PJ_SK[k]) || k === 'compose')) continue; const l = x ? lv(x, k) : r && r.sk && r.sk[k] ? r.sk[k][0] : 0, c = own && k === 'study' ? l / 2 : l; if (l >= PJ.lv && c > v) { q = k; v = c; } }
  return q;
}
// 그 사람의 점수: 공부 · 손재주와 다정함 · 형편 · 가장 잘하는 특기 (x 만난 사람 — 없으면 세계 기록만)
function pjV(s, r, x) {
  const T = x && x.tal || (r && r.tl ? wTal(s, r) : {}), g = k => T[k] != null ? T[k] : 45, st = x ? x.sk && x.sk.study && x.sk.study.lv : r && r.sk && r.sk.study && r.sk.study[0], tr = x ? x.trait : r.tr;
  return { top: (st != null ? Math.max(st, g('intel') * 0.6) : g('intel')) * 0.5 + g('intel') * 0.3 + g('grit') * 0.2, kid: !!x && x.rel === '자녀', un: y => PJ.un + (x && x.rel === '자녀' ? milMar(s, x.id, x, y) : (x || r).g === '남' ? 1 : 0), /* 대학에 다니는 해: 자녀는 실제로 복무한 만큼, 세계 남자는 한 해 더 (언제 물어도 같은 답) */ sk: pjTop(r, x, !!x && x.rel === '자녀'), hand: g('hands') * 0.5 + g('grit') * 0.5 + (tr === 'kind' ? 6 : 0),
    wp: x && x.rel === '형제자매' ? s.wealth * 10 - 5 : x && x.rel === '자녀' ? kidWp(s, x) : r && r.wp != null ? r.wp : Math.floor(seedRnd(idSeed((x || r).id + ':wp'))() * 100), hs: x && x.hs || r && r.hs };
}
function pjPick(L, R, a) { const W = L.map(j => a >= PJ.own && (j === '자영업' || j === '카페 사장') ? 2 : 1); let v = R() * W.reduce((p, q) => p + q, 0); for (let i = 0; i < L.length; i++) { v -= W[i]; if (v < 0) return L[i]; } return L[L.length - 1]; }
// 첫 일: 공부로 가는 일 → 가장 잘하는 특기의 일 → 간호사 → 회사원. 시작하는 해는 그 일을 할 수 있는 나이부터 (공무원은 한두 해 준비한다)
function pjFirst(V, by, y, R, uni) {
  const a = y - by, k = !V.kid && uni && V.top >= PJ.c.hi ? V.top >= PJ.c.top ? 'top' : 'hi' : '';
  if (!k && (V.sk || V.kid)) { const j = V.sk ? PJ_SK[V.sk] : '구직 중', y1 = Math.max(y, by + (JOB_MIN_AGE[j] || 19)); return V.kid && y1 > y ? ['구직 중', y] : [j, y1]; }
  const j = k ? pjPick(PJ_G[k], R, a) : V.hand >= PJ.c.hand ? '간호사' : '회사원', u = R(); return [j, Math.max(y + (j === '공무원' ? 1 + Math.floor(u * 2) : 0), by + (JOB_MIN_AGE[j] || 19))];
}
// 한 해 (p 지난해까지의 일 — 없으면 고등학교를 막 마친 때)
function pjStep(V, x, y, p) {
  const by = x.by, a = y - by, R = seedRnd(idSeed(x.id + ':pj:' + y)); if (a < 19) return null;
  if (a >= PJ.old[0] && (!p || p[0] !== '전업주부') && (p && p[0] === '은퇴' || a >= PJ.old[1] || R() < PJ.old[2])) return p && p[0] === '은퇴' ? p : ['은퇴', y];
  if (!p) {
    const c = schCrOf(V.hs), h = V.hs, ex = h && h[8] ? h[7] / 1000 : U.clamp((V.top - 20) / 50, 0, 1);
    return c === 'uni' || c !== 'work' && R() < U.clamp(SCH_CR.uni[0] + SCH_CR.uni[1] * (V.wp / 100 - 0.5) + SCH_CR.uni[2] * (ex - 0.5), SCH_CR.ur[0], SCH_CR.ur[1]) ? ['대학생', y] : pjFirst(V, by, y, R, false);
  }
  if (p[0] === '대학생') return y >= p[1] + V.un(y) ? pjFirst(V, by, y, R, true) : p;
  if (V.kid) return p[0] === '구직 중' ? pjFirst(V, by, y, R, false) : p;
  if (a >= 28 && a < PJ.old[0] && y > p[1] && p[0] !== '전업주부' && !PJ_G.top.includes(p[0]) && R() < PJ.sw) return [pjPick(PJ_G.own.filter(j => j !== p[0]), R, a), y]; // 자기 가게를 연다
  return p;
}
// v464 대학 (x.un [대학, 학과, 입학한 해]): 가장 잘하는 쪽의 학과 (꿈과 맞으면 더). 학과는 플레이어의 대학 입시와 같은 일곱 (events.js college), 대학은 실력에 맞는 크기 (prof.js UNIS)
const UN_D = [['실용음악과', ['vocal', 'rap', 'compose', 'guitar', 'bass', 'piano', 'keyboard', 'drum'], ['idol', 'band', 'cmp']], ['연극영화과', ['acting', 'direct', 'script'], ['act', 'mdl']], ['방송연예과', ['variety', 'acting'], ['brd', 'vt']],
  ['영상학과', ['edit', 'direct'], ['brd']], ['문예창작과', ['script', 'lyric'], ['drw']], ['경영학과', ['biz', 'scout', 'pers'], ['bsn']], ['일반 대학', ['study', 'en', 'jp'], ['lng']]], UN = { fit: 8, nz: 6, t: [22, 36] };
function unNm(u) { return u[1] === '일반 대학' ? u[0] : `${u[0]} ${u[1]}`; }
function unPick(s, x, r, y) {
  const R = seedRnd(idSeed(`${x.id}:un`)), k = r && r.k || ((x.dr || []).slice(-1)[0] || [])[1]; let D = null, v = 0;
  for (const [n, S, K] of UN_D) { const l = n === '일반 대학' ? lv(x, 'study') /* 입시는 학업으로 */ : Math.max(0, ...S.map(q => lv(x, q))), q = l < PJ.lv && n !== '일반 대학' ? -1 : l + (K.includes(k) ? UN.fit : 0); if (!D || q > v) { D = n; v = q; } }
  v += R() * UN.nz; const L = UNIS.filter(u => u.tier === (v >= UN.t[1] ? 3 : v >= UN.t[0] ? 2 : 1)); return [L[Math.floor(R() * L.length)].n, D, y];
}
function pjShow(p, y) { return !p ? '학생' : y >= p[1] ? p[0] : PJ_G.top.includes(p[0]) ? '대학원생' : p[0] === '공무원' ? '공무원 준비생' : '대학생'; }
// 고등학교를 마친 해부터 그해까지 (아직 적어 둔 것이 없는 사람)
function pjFrom(s, r, x, y) { const V = pjV(s, r, x), z = x || r; let p = null; for (let i = z.by + 19; i <= y; i++) p = pjStep(V, z, i, p); return p; }
function pjNow(s, r, x) { const y = calY(s); return y - (x || r).by < 7 ? '아이' : pjShow(r && r.pj && !PJ_GONE.test(r.pj[0]) && r.pj || pjFrom(s, r, x, y), y); }
// 업계 일 · 학교 일 · 교직 준비 중이면 여기서 정하지 않는다
function pjBusy(s, x, r, y) { return !!(x.ind || x.co || x.coT || x.yt || r.tm || r.ag || r.sj || r.ps || r.sct || r.va || r.yc || r.ij != null || r.lc && r.lc[0] < 3 /* v465: 임용을 준비하는 동안에는 할 수 있는 일을 한다 (대학을 마치고도 '대학생'으로 남았다) */ && y - x.by < 30); }
// 3월마다 (game.js tick): 2월에 고등학교를 마친 사람이 그달 대학에 가거나 일을 시작한다. 예전 peopleYear · sibYear의 무작위 직업을 대신한다
function plainYear(s) {
  if (!wOn(s) || calM(s) !== 2) return; const y = calY(s), TL = new Map(tpOn(s) ? s.tp.L.map(z => [z.id, z]) : []);
  for (const x of people(s)) {
    if (x.hidden || x.mj != null /* v461: 군 복무 중 */ || ['엄마', '아빠'].includes(x.rel) || x.co && x.co.role === 'cand') continue; // v464: 자녀도
    const r = TL.get(x.id) || wReg(s, x) /* 아직 풀에 있는 아이는 풀 기록이 주인 */, j = x.job || '학생', a = y - x.by; if (r && (r.ij != null || r.sj === 'a' /* v476 */) && kidOwn(x) && kidSelfInst(s, x, r, y)) continue; /* v475 */ if (!r || x.rel === '업계' || a < 19 || pjBusy(s, x, r, y)) continue; const own = kidOwn(x); if (own && r === s.w.P[x.id] && r.st == null) { r.st = 3; r.ly = y; } // v464: 하던 저장의 어른 자녀
    const stu = PJ_STU.test(j), old = /^전 /.test(j) || PJ_GONE.test(j) || j === '은퇴' && a < PJ.old[0] || (j === '대학원생' || j === '공무원 준비생') && !(r.pj && pjShow(r.pj, y - 1) === j) /* 대학원생으로 만난 사람은 이제 공부를 마친다 (Codex 검수: 대학생으로 되돌아갔다) */; if (!stu && !old && pjPay(j) == null && !JOBS_LOW.includes(j) && !JOBS_MID.includes(j) && !JOBS_HIGH.includes(j) || j === '교사' && a < PJ.old[0]) continue;
    const V = pjV(s, r, x); let p = r.pj || null;
    if (stu && !old) { if (!p || pjShow(p, y - 1) !== j) p = pjFrom(s, r, x, y - 1); }
    else if (old) p = a >= PJ.old[0] ? ['은퇴', y] : pjFirst(V, x.by, y, seedRnd(idSeed(x.id + ':pj:' + y)), true);
    else if (!p || p[0] !== j) p = [j, y - 1]; // 다른 곳에서 바뀐 일 (전업주부 등)은 그대로 이어 간다
    if (!old) p = pjStep(V, x, y, p); r.pj = p; let nj = pjShow(p, y); const un = nj === '대학생' && !x.un && p[0] === '대학생' && (x.un = unPick(s, x, r, p[1])), q = own && kidSelfPick(s, x, r, y, j, nj); /* v475 */ if (q && !q.own) { kidSelfGo(s, x, r, y, q, TL); continue; } if (q && q.n !== nj) { r.pj = [q.n, y]; nj = q.n; } if (nj === j) continue;
    if (own) { const w = `${famCall(s, x)} ${josa(x.name, '이가')} `, t = un ? `${unNm(un)}에 합격했다.` : PJ_OWN.includes(nj) ? `${nj} 일을 시작했다.` : ''; if (t) relNews(s, 'kid', w + t, { t: 0, who: [x.id] }); }
    x.job = nj; const near = x.rel === '연인' || x.rel === '배우자', fam = near || x.rel === '형제자매', nm = `${near ? x.rel + ' ' : x.rel === '형제자매' ? famCall(s, x) + ' ' : ''}${josa(x.name, '이가')}`;
    if (nj === '은퇴' && fam) relNews(s, 'out', `${nm} 은퇴했다.`, { who: [x.id] }); // v448: 직업이 바뀐 것은 카드에만
  }
}

// ═══════ v445 만난 사람의 업계 일 (14-10) ═══════
// 만난 사람도 세계 사람처럼 연습생이 되고, 데뷔하고, 회사에 들어가고, 옮기고, 그만둔다. 예전에는 플레이어가 한번 만나면 세계의 모든 고르기에서 빠졌다 (!s.people[…])
//   빼는 사람: 다른 후보 명단에 있는 사람, 세상을 떠난 · 숨은 사람, 플레이어 회사 사람 (지원자까지 · 전문 CEO), 플레이어의 직장 팀 사람 (coT), 같은 그룹 · 밴드 멤버, 지금 다니는 회사의 연습생 동기, 교수 제자, 채널을 하는 사람, 부모님 (업계에서 활동하던 이전 주인공은 그대로)
//   v472: 플레이어의 그룹 · 밴드에 있는 사람은 관계가 가족이어도 (myMate)
function myMate(s, id) { const T = s.tracks || {}, i = T.idol, b = T.band; return !!(i && i.st === 'active' && i.g && i.g.members.includes(id) || b && b.b && b.st !== 'ended' && (b.b.members || []).includes(id)); }
function relTo(x, w) { if (!P_KIN.includes(x.rel)) x.rel = w; } // 팀 때문에 바뀌는 관계: 가족은 그대로
function wLive(s, id) {
  const x = s.people && s.people[id]; if (!x) return true;
  if (id === s.me || x.alive === false || x.hidden || x.co || x.coT || x.yt || ['엄마', '아빠'].includes(x.rel) && !(s.w.P[id] || {}).pm || x.rel === '멤버' || myMate(s, id) || x.rel === '제자' && !x.stu) return false; // v463: 자녀도 세계의 흐름에 (새 일은 아래 wPick)
  if (x.rel === '동기' && x.trainee && trackOn(s, 'idol') && s.tracks.idol.st === 'trainee' && s.tracks.idol.ag === x.trainee) return false;
  if (x.rel === '업계' && x.ind && s.w && s.w.P[id] && !wJobNm(s, s.w.P[id], false)) return false; // 아직 만나지 않은 채 다른 후보 명단에 있는 사람 (배우 · 크리에이터 후보)은 두 번 부르지 않는다
  return !(typeof coOn === 'function' && coOn(s) && coFields(coT(s)).some(f => (coCeo(coT(s), f) || {}).id === id));
}
// v461 (17): 지금 새로 뽑을 수 있나 — 세계의 흐름에 들고 (wLive), 군 복무 중이 아닌 사람 (mil.js). r 그 사람의 기록 (풀 · 세계)
//   wLive는 자라기 · 자리 지키기 · 일 이름에, 이것은 새 일을 주는 자리에 쓴다 (둘을 바꿔 쓰면 복무하는 동안 자리를 잃거나, 군대에서 데뷔한다)
//   v463: 플레이어의 자녀는 열린 일에만 (KID_OPEN — 버전마다 하나씩 연다)
//   분야: sch 학교 (v465) · ms 스태프 명단 · co 회사 자리 · inst 학원 강사 (v468) · slf · slf2 소속 없이 스스로 시작 (v475 · v476)
const KID_OPEN = ['sch', 'ms', 'co', 'inst', 'act', 'cr', 'tr', 'deb', 'slf', 'slf2']; // v472: 모두 열었다. 분야를 주지 않고 부르는 자리 (플레이어 밴드의 멤버 구하기 · 처음 시장 채우기 등)에는 자녀가 나오지 않는다
const KID_F = { actor: 'act', model: 'act', variety: 'act', voice: 'act', act: 'act', webtoon: 'cr', webnovel: 'cr', vtuber: 'cr', vt: 'cr', solo: 'deb', idolg: 'deb', band: 'deb', idol: 'tr' }; // 업계 분야 · 꿈 → 여는 이름
function kidShut(s, id, f) { const x = s.people && s.people[id]; return !!x && x.rel === '자녀' && (!KID_OPEN.includes(f) || !!x.kq || !!x.kno && pAge(s, x) < 19); } // v469: 동의를 기다리거나 (x.kq) 부모가 말렸다 (x.kno — kid.js)
//   v499: 업계 연습생 명단에 있는 사람 (플레이어 회사에서 넘어간 아는 사람은 세계 기록도 남아 있다)은 세계 기록 쪽에서 고르지 않는다 — 넘어간 그달 다른 회사의 트레이너로도 뽑혔다. r이 명단의 기록이면 (막내 트레이너 · 데뷔) 그대로
//   명단의 번호는 명단이 바뀔 때만 다시 모은다 (빠질 때는 새 배열 · 들어올 때는 길이가 는다)
let W_TRS = null;
function wTrIn(s, id, r) {
  const w = s.people && s.people[id] && s.w && s.w.P[id], L = s.tp && s.tp.L; if (!w || !L || r && r !== w) return false;
  if (!W_TRS || W_TRS.L !== L || W_TRS.n !== L.length) W_TRS = { L, n: L.length, S: new Set(L.map(q => q.id)) };
  return W_TRS.S.has(id);
}
function wPick(s, id, r, f) { return wLive(s, id) && !kidShut(s, id, f) && !milOn(s, id, r) && !wTrIn(s, id, r); }
// v468: 플레이어가 할 수 없는 일 — 자녀는 하지 않는다 (이어 할 수 없으므로). 스태프 명단: 안무가 · 음악방송 PD · 예능 작가 · 경영인 · 캐스팅 디렉터 · 세션 연주자 (v512 — 혼자 하는 일 '연주가'로), 회사에 속해야 하는 일 (A&R · 마케터 — 명단이 아니라 실제 회사 자리로 들어간다)
//   회사 자리 (worldco.js WCO_J): 원장 · 캐스팅 디렉터 · 기획 PD · 트레이닝 매니저 / 플레이어 회사의 직원 (company.js CO_JOBS)
const KID_NO_MS = 'dbtxshmionu', KID_NO_CO = ['cast', 'mfind', 'pd', 'live', 'tmgr'];
function kidNoMs(s, id, j) { const x = s.people && s.people[id]; return !!x && x.rel === '자녀' && KID_NO_MS.includes(j); }
//   방송사 · 배급사는 플레이어가 세계 회사로 다니지 않고, 대표는 플레이어가 맡을 수 있는 종류의 회사만 (company.js hireMake)
const KID_CEO = ['music', 'mcn', 'prod', 'ani', 'sf'];
function kidNoK(s, id, sl, g) { const x = s.people && s.people[id]; return !!x && x.rel === '자녀' && (sl.kd === 'dist' || g === 'ceo' && !KID_CEO.includes(sl.kd)); }
function kidNoSeat(s, r, J, sl) { const x = s.people && s.people[r.id]; return !!x && x.rel === '자녀' && (J === WCO_J.dir || J === WCO_J.hh || J === WCO_J.xd || J === WCO_J.xt || !!sl && kidNoK(s, r.id, sl, J === WCO_J.ceo ? 'ceo' : '')); }
function kidNoCo(s, id, job) { const x = s.people && s.people[id]; return !!x && x.rel === '자녀' && KID_NO_CO.includes(job); }
// 세계에서 하는 일 이름 (r 세계 기록 · 풀 기록 — pool). 팀은 그 멤버의 일로
function wTmNm(f) { return { idolg: '아이돌', band: '밴드 멤버' }[f] || NPC_F[f].n; }
function wJobNm(s, r, pool) {
  if (pool) return r.ag && AG[r.ag] ? '연습생' : '';
  if (r.tm) { const n = npcOn(s) && npcBy(s, r.tm); return n && NPC_F[n.f] ? wTmNm(n.f) : ''; }
  return r.ps ? r.ps[1] : r.ag && r.tk ? trFieldN(r.tk) : r.va ? '버츄얼 아이돌' : r.yc ? (r.yc[0] === 1 ? '버튜버' : '스트리머') : r.sj && MS_J[r.sj] ? MS_J[r.sj].n : r.ij != null ? '강사' : '';
}
// 달마다 (game.js tick): 세계에서 바뀐 일을 만난 사람에게 (x.wjb — 세계에서 하는 일을 붙여 둔 것). 사이 · 만난 곳은 건드리지 않는다
function wKnM(s) {
  if (!wOn(s)) return; const y = calY(s), TL = new Map(tpOn(s) ? s.tp.L.map(z => [z.id, z]) : []);
  for (const x of people(s)) {
    if (!wLive(s, x.id) || x.mj != null /* v461: 군 복무 중 — 하던 일은 그대로 두고 직업 칸만 (mil.js milPpl) */) continue;
    const p = TL.get(x.id); if (x.tb || x.ck) wKnBack(s, x, y, p);
    const L = tpOn(s) ? s.tp.L : [], r = p || (L.length && L[L.length - 1].id === x.id ? L[L.length - 1] : s.w.P[x.id]) /* 방금 풀로 돌아간 사람 */; if (!r) continue; const pool = r !== s.w.P[x.id]; if (pool && !r.ret) r.ret = 1;
    if (!pool && r.sct) { delete x.wjb; continue; } // 학교 일은 tckn.js가
    const j = wJobNm(s, r, pool);
    if (j) { if (x.job === j) { x.wjb = j; if (!pool) x.ind = true; /* v468: 혼자 하던 편집자가 업계의 편집자로 */ } else if (x.wjb || !x.ind) { x.job = x.wjb = j; x.ind = !pool; } }
    else if (x.wjb) { if (x.job === x.wjb || x.job === '은퇴' && kidOwn(x) /* v468 */) x.job = pAge(s, x) < 19 ? '학생' : pAge(s, x) >= PJ.old[0] ? '은퇴' : `전 ${x.wjb}`; delete x.wjb; x.ind = false; }
    //   플레이어 회사 · 그룹 · 직장에서 나온 사람: 업계 일을 쉬는 사람으로 세계에 (다른 회사가 데려가거나 다른 일을 찾는다)
    else if (!pool && !r.st && !x.ind && /^전 /.test(x.job || '') && r.sk && r.tl) { r.st = 1; r.ly = y; }
  }
}
// 연습생이던 사람이 플레이어 곁을 떠나면 연습생 풀로: x.tb 다니던 회사 (플레이어가 나온 뒤에도 그 회사 연습생) · x.ck 플레이어 회사에서 하던 연습 (회사 밖 지망생으로). 나이가 찼으면 그대로 둔다
function wKnBack(s, x, y, p) {
  const k = x.ck || (x.part ? 'band' : 'idol'), ag = k !== 'band' && x.tb && AG[x.tb] /* 세계의 밴드 지망생은 회사 밖에만 있다 */, a = y - x.by; delete x.tb; delete x.ck;
  if (!p && /연습생$/.test(x.job || '') && !/^전 /.test(x.job)) { x.job = '전 연습생'; x.ind = false; }
  if (p || !tpOn(s) || !TP.age[k] || a > (ag ? TP.tage[k] : TP.age[k][1]) || a < TP.age[k][0] || s.w.P[x.id] && (s.w.P[x.id].tm || s.w.P[x.id].ps) || ag && (ag.off || typeof tpMine === 'function' && tpMine(s, ag))) return;
  tpFromP(s, x, k, ag || null, null, k === 'band' ? x.part || Object.keys(x.sk).find(q => NPC_PARTS.includes(q)) || 'guitar' : null); if (ag) { x.job = x.wjb = '연습생'; x.ind = false; }
}
// 1월 (npc.js wYear 앞뒤): 세계 기록과 사람의 특기를 높은 쪽으로 맞춘다 (tckn.js tcSyn)
function wKnSyn(s) { for (const id in s.people) { const r = s.w.P[id]; if (r && r.sk && id !== s.me && r.st !== 2 && wLive(s, id)) tcSyn(s, r); } }

// ═══════ v447 새로 만나는 사람도 세계 사람 (14-10) ═══════
// 소개팅 · 동호회 · 결혼정보회사 · 설레는 사람 · 고백 · 다가오는 아이돌 · 학창 시절 친구가 모두 세계에 실제로 있는 사람이다 (예전에는 그 자리에서 만들었다). 맞는 사람이 없으면 아무도 나오지 않는다
//   평범한 어른이 세계에 남아 있게: 플레이어와 자녀의 태어난 해 ±yr년 안에서 해 · 성별마다 hi명 (공부 · 형편이 높은 사람) + lo명 (npc.js wArcOk가 보관함으로 옮기지 않는다. 세계 기록의 nb)
const NB = { yr: 6, hi: 4, lo: 8 };
function nbIn(s, by) { const p = me(s); return Math.abs(by - p.by) <= NB.yr || people(s, x => x.rel === '자녀').some(x => Math.abs(by - x.by) <= NB.yr); }
function nbYear(s) {
  const B = [me(s).by].concat(people(s, x => x.rel === '자녀').map(x => x.by)), C = {};
  for (const id in s.w.P) {
    const r = s.w.P[id]; if (r.nb && s.people[id]) delete r.nb; /* 만난 사람은 몫에서 빠진다 */ if (r.st !== 3 || r.m || !r.tl || !r.tr || s.people[id] || !B.some(b => Math.abs(r.by - b) <= NB.yr)) continue;
    const c = C[r.by + r.g] = C[r.by + r.g] || { 1: 0, 2: 0, L: [] }; if (r.nb) c[r.nb]++; else c.L.push([(r.sk && r.sk.study ? r.sk.study[0] : 0) + (r.wp || 0), idSeed(r.id + ':nb'), r]);
  }
  for (const k in C) { const c = C[k], hi = c.L.slice().sort((p, q) => q[0] - p[0]).slice(0, Math.max(0, NB.hi - c[2])); for (const e of hi) e[2].nb = 2; for (const e of c.L.filter(e => !hi.includes(e)).sort((p, q) => p[1] - q[1]).slice(0, Math.max(0, NB.lo - c[1]))) e[2].nb = 1; }
}
// 이미 결혼했나: 만난 사람과 같은 비율 (스물일곱부터 해마다 7% — game.js peopleYear). 같은 사람은 늘 같은 답
function wWed(s, r) { const a = calY(s) - r.by - 27; return a >= 0 && a >= Math.floor(Math.log(1 - seedRnd(idSeed(r.id + ':wed'))()) / Math.log(0.93)); }
function wJobTx(s, r) { return r.sct ? '교사' : wJobNm(s, r, false) || pjNow(s, r); }
// 세계에서 고르기: g 성별 · a0~a1 나이 · act 활동 중인 연예인도 · wed 결혼한 사람도 · f 조건 · k 그 자리의 이름 (같은 달 같은 자리는 같은 차례)
function wFind(s, o) {
  if (!wOn(s)) return []; const y = calY(s), L = [];
  for (const id in s.w.P) { const r = s.w.P[id], a = y - r.by; if (r.g !== o.g || a < o.a0 || a > o.a1 || r.st === 2 || r.m || !r.tl || !r.tr || s.people[id] || milOn(s, id, r) /* v461 */ || !o.act && r.tm || o.f && !o.f(r) || !o.wed && wWed(s, r)) continue; L.push(r); }
  return npcSeeded(`${s.w.id}:mt:${s.t}:${o.k}`, () => U.shuffle(L));
}
// 만난다: 그 사람 그대로 (이름 · 재능 · 특기 · 성격 · 하는 일)
function wKnow(s, r, o) {
  const j = wJobNm(s, r, false), g0 = myGender(s); if (!j && !r.sct && !r.pj) { r.pj = pjFrom(s, r, null, calY(s)); if (!r.pj) delete r.pj; }
  const x = wPosMake(s, r, wJobTx(s, r), Object.assign({ orient: 's' }, o), null, j ? undefined : false); if (j) x.wjb = j; if (!['지인', '연인'].includes(x.rel) && wWed(s, r)) x.married = true; x.contactT = s.t; return x;
}
function mtOr(s, r) { return r.g === myGender(s) ? 'g' : seedRnd(idSeed(r.id + ':or'))() < 1 / 3 ? 'b' : 's'; } // 플레이어를 만날 수 있는 사람의 지향 (예전 새로운 만남과 같은 비율)
// 업계 갈래: m 음악 · s 방송과 영화 · n 인터넷 방송 · a 애니메이션 · w 웹툰과 웹소설 · f 서치펌 — 플레이어의 직업 (tr) · 활동 (f) · 회사 (k) · 스태프 (j)
const MT_I = { tr: { idol: 'm', band: 'm', solo: 'm', player: 'm', dancer: 'm', composer: 'm', lyricist: 'm', producer: 'm', anr: 'm', trainer: 'm', actor: 's', model: 's', variety: 's', voice: 'sa', acttrainer: 's', director: 's', writer: 's', translator: 's', editor: 'sn', youtube: 'n', vidol: 'n', adir: 'a', animator: 'a', illust: 'wa', webtoon: 'w', webnovel: 'w' },
  f: { idolg: 'm', solo: 'm', band: 'm', actor: 's', variety: 's', model: 's', voice: 'sa', vtuber: 'n', webtoon: 'w', webnovel: 'w' }, k: { music: 'm', dance: 'm', acad: 'm', actor: 's', prod: 's', dist: 's', ani: 'a', vtuber: 'n', mcn: 'n', cp: 'w', sf: 'f' }, j: { c: 'm', l: 'm', p: 'm', d: 'm', b: 'm', h: 'm', v: 's', w: 's', t: 's', q: 's', g: 'a', a: 'a', r: 'a', e: 'sn', k: 'sn' } };
function mtMeI(s, K) { // 플레이어의 업계 (회사를 운영하거나 회사에서 일하면 그 회사의 종류)
  const kd = k => { const sl = k && wcoSlot(k); return sl ? MT_I.k[sl.kd] || '' : ''; };
  return new Set(K.map(k => k === 'agency' ? coFields(s.tracks[k]).map(f => MT_I.k[CO_WKD[f]] || '').join('') : k === 'headhunter' ? kd(hfK(s.tracks[k])) || 'f' : k === 'marketer' ? kd(ldKey(s, k)) : MT_I.tr[k] || '').join(''));
}
function mtI(s, r, n) { const a = r.ag && AG[r.ag], sl = r.ps && r.ps[4] && wcoSlot(r.ps[4]); return n ? MT_I.f[n.f] || '' : r.va || r.yc ? 'n' : sl ? MT_I.k[sl.kd] || '' : a ? MT_I.k[a.kind] || '' : MT_I.j[r.sj] || ''; }
// 그 사람이 다니는 회사 (자리 · 가르치는 회사 · 소속사)
function mtCo(s, r) { const n = r.tm && npcOn(s) ? npcBy(s, r.tm) : null; return r.ps && r.ps[4] ? r.ps[4] : r.ag ? 'ag:' + r.ag : n ? wcoKeyOf(n.ag) : null; }
// 플레이어와 닿는 곳: 2 같은 학교 · 같은 회사, 1 같은 업계, 0 없음
function mtTie(s) {
  const h = me(s).hs, K = Object.keys(s.tracks || {}).filter(k => k !== 'teacher' && k !== 'tutor' && trackOn(s, k)), A = new Set(K.map(k => s.tracks[k].ag).filter(Boolean)), N = new Set([...A].map(id => AG[id] && AG[id].n).filter(Boolean)), I = mtMeI(s, K);
  return r => {
    if (h && r.hs && r.hs[0] === h[0] && Math.abs(r.hs[2] - h[2]) < 3) return [2, '같은 학교를 나온 사람']; if (!K.length) return [0];
    const n = r.tm && npcOn(s) ? npcBy(s, r.tm) : null; if (r.ag && A.has(r.ag) || r.ps && A.has(String(r.ps[4] || '').replace(/^ag:/, '')) || n && N.has(n.ag)) return [2, '일하며 알게 된 사람'];
    return [...mtI(s, r, n)].some(z => I.has(z)) ? [1, '일하며 알게 된 사람'] : [0];
  };
}
// 한 사람: 닿는 곳이 가까운 사람 먼저, 없으면 또래 (활동 중인 연예인은 빼고) → [기록, 만난 곳]
function mtOne(s, g, d0, d1, k, else_) {
  const a = age(s), T = mtTie(s), L = wFind(s, { g, a0: Math.max(19, a + d0), a1: a + d1, act: true, k }).map(r => [r, T(r)]), b = L.find(e => e[1][0] === 2) || L.find(e => e[1][0] === 1) || L.find(e => !e[0].tm); return b ? [b[0], b[1][1] || else_] : null;
}
// 새로운 만남의 후보 (events.js MEET_SRC): 활동 중인 연예인 · 결혼한 사람은 빼고. 결혼정보회사는 월급 표 400만 원 이상, 친구 소개는 그 친구와 같은 학교를 다녔거나 같은 회사에 다니는 사람 먼저
let MT_C = null;
function meetCands(s, src, by) {
  const k = src + ':' + (by || ''); if (!MT_C || MT_C.w !== s.w || MT_C.t !== s.t) MT_C = { w: s.w, t: s.t, o: {} };
  if (!MT_C.o[k]) MT_C.o[k] = npcSeeded(`${s.w && s.w.id}:mtg:${s.t}:${k}`, () => {
    const M = MEET_SRC[src], a = age(s), h = by && s.people[by] && s.people[by].hs, fr = by && s.w.P[by], fc = fr && mtCo(s, fr), o = [], G = {}, of = g => G[g] = G[g] || wFind(s, { g, a0: Math.max(19, a - 4), a1: Math.max(19, a + 4), k, f: src === 'duo' ? r => (pjPay(wJobTx(s, r)) || 0) >= 400 : null });
    for (let i = 0; i < M.k; i++) { const L = of(meetGender(s)).filter(r => !o.includes(r)), r = (h || fc) && L.find(r => h && r.hs && r.hs[0] === h[0] || fc && mtCo(s, r) === fc) || L[0]; if (r) o.push(r); } return o;
  });
  return MT_C.o[k].filter(r => s.w.P[r.id] === r && r.st !== 2 && !s.people[r.id]);
}
// 활동 중인 아이돌 그룹의 멤버 (나이 ±5 · 미성년이면 또래만) → [기록, 그룹]
function mtStar(s) {
  if (!npcOn(s) || !wOn(s)) return null; const y = calY(s), a = age(s), kid = a < 19, L = [], g = meetGender(s);
  for (const n of s.npc.L) if (n.f === 'idolg' && n.ph !== 'rest' && n.pi) for (const id of n.pi) { const r = s.w.P[id], b = r ? y - r.by : 0; if (r && r.tm === n.id && r.g === g && r.st !== 2 && !r.m && r.tl && r.tr && !s.people[id] && !wWed(s, r) && (kid ? Math.abs(b - a) <= 1 && b >= 16 && b <= 18 : b >= 19 && Math.abs(b - a) <= 5)) L.push([r, n]); }
  return L.length ? U.pick(L) : null;
}
function raGo(j) { return j + (josa(j, '이가').endsWith('이') ? '이라고' : '라고'); }

// ═══════ v448 큰 소식만 (14-10) ═══════
// 사용자 (2026-12-26): "데뷔 · 이적 · 성공 · 논란 · 은퇴 + 가까운 사람의 결혼과 죽음"
//   그달 일어난 일을 바구니 (s.nwQ)에 담고, 달 끝에 (game.js tick) 가까운 사람 · 큰일 차례로 cap줄까지 낸다. 한 사람 (한 팀)은 한 달에 한 줄, 같은 종류는 gap달에 한 번 (s.nwL [누구, 종류, 달])
//   층: 1 가족 · 연인 · 같은 팀 · 친밀도 near 이상 / 2 제자 · 옛 동료 · 관심 인물 · 라이벌 / 3 플레이어가 다닌 회사 (s.exCo) / 4 업계 거물 (인기 big 이상 · 가장 큰 회사의 대표 — 일을 해 본 뒤부터)
//   종류: die 죽음 · bad 논란 · deb 데뷔 · out 은퇴 · hit 성공 · wed 결혼 · move 이적 · mil 입대와 전역 (v461). 가족의 생활 소식과 회사 · 경제 · 학교 소식은 바구니를 거치지 않는다
const NW = { cap: 4, near: 55, big: 85, gap: { deb: 12, hit: 12, out: 12, die: 12, wed: 12, bad: 2, move: 2, mil: 1 }, o: ['die', 'bad', 'deb', 'out', 'hit', 'wed', 'move', 'mil'],
  k: { 1: ['die', 'bad', 'deb', 'out', 'hit', 'wed', 'move', 'mil'], 2: ['die', 'bad', 'deb', 'out', 'hit', 'move', 'mil'], 3: ['bad', 'hit'], 4: ['die', 'bad', 'out', 'hit', 'move', 'mil'] },
  sch: { pop: 60, v: [1, 4], y: 6, keep: 6 } }; // 유명한 졸업생의 논란으로 떨어지는 학교 명성: 인기 pop부터 v[0]~v[1], 한 해 y까지
const NW_FAM = ['엄마', '아빠'].concat(LOSS_FAM, '멤버');
function relPTier(s, id) {
  const x = s.people[id]; if (x && !x.hidden) { if (NW_FAM.includes(x.rel) || x.aff >= NW.near) return 1; if (LOSS_NEWS.includes(x.rel)) return 2; }
  return (wOn(s) && s.w.fl || []).includes(id) || typeof tcAlOn === 'function' && tcAlOn(s, id) ? 2 : 0;
}
// 그 일을 듣는 까닭 (가장 가까운 층 — 그 종류의 소식을 듣는 층만). o: { n 업계 활동, who [그 일을 겪은 사람], co 대표가 바뀐 회사, big 가장 큰 회사 }
function relTier(s, k, o) {
  const n = o.n, T = [...new Set((o.who || []).concat(n && n.pi || []))].map(id => relPTier(s, id)), ok = t => NW.k[t].includes(k), X = Object.entries(s.exCo || {});
  if (T.includes(1) && ok(1)) return 1;
  if ((T.includes(1) || T.includes(2) || n && (n.fol || n.rk)) && ok(2)) return 2;
  if (o.co ? X.some(([c, e]) => c === o.co && e[0] === o.cn) /* 같은 자리에 새로 생긴 다른 회사는 아니다 */ : ok(3) && n && n.ag && X.some(([, e]) => e[0] === n.ag)) return 3;
  return (o.big || n && n.pop >= NW.big) && ok(4) && everWorked(s) ? 4 : 0;
}
// 소식 하나를 담는다. o.t 층을 정해 부를 때 (0은 꼭 낸다) · o.top 한 해에 한 번을 넘어도 내는 큰 성공 (대상 · 첫 1위) · o.ln 글에 나오는 다른 이름 [[이름, 'p' · 'n', 번호]]
function relNews(s, k, x, o) {
  const t = o.t != null ? o.t : relTier(s, k, o); if (!t && o.t !== 0) return;
  const n = o.n, who = o.who || [], P = who.map(id => { const r = wOn(s) && s.w.P[id] || s.people[id]; return r ? [srNm(r), 'p', id] : null; }).filter(Boolean);
  const ln = (o.ln || []).concat(P, n ? [[n.n, 'n', n.id]] : []).filter((e, i, L) => e[0] && x.includes(e[0]) && L.findIndex(z => z[0] === e[0]) === i);
  const w = [...new Set((n ? [n.id] : []).concat(who, n && n.pi || [], who.map(id => wOn(s) && s.w.P[id] && s.w.P[id].tm).filter(Boolean)))], e = { t, k, x, w }; if (ln.length) e.ln = ln; if (o.pl) e.pl = o.pl; /* v454: 와글 글 */ if (o.top) e.top = 1;
  const Q = s.nwQ = s.nwQ || [], i = Q.findIndex(z => z.k === k && z.w[0] === w[0]); if (i < 0) Q.push(e); else if (e.top || !Q[i].top) Q[i] = e; // 같은 일을 더 자세히 적은 글이 이긴다 (큰 상 · 첫 1위는 그대로)
}
// 달 끝 (game.js tick): 층 → 종류 차례로 cap줄까지
function relNewsOut(s) {
  const Q = s.nwQ; delete s.nwQ; const H = (s.nwL || []).filter(e => s.t - e[2] < 12), had = new Set(); let c = 0;
  //   업계를 떠난 활동의 이름은 그 사람의 카드로 (끝난 팀은 멤버 이름만)
  const lk = z => { if (z[1] !== 'n' || npcBy(s, z[2])) return z; const T = wOn(s) && s.w.T[z[2]]; return T && T.pi.length === 1 ? [z[0], 'p', T.pi[0]] : null; };
  if (Q) for (const e of Q.map((e, i) => [e, i]).sort((a, b) => a[0].t - b[0].t || NW.o.indexOf(a[0].k) - NW.o.indexOf(b[0].k) || a[1] - b[1]).map(z => z[0])) {
    if (e.t && (c >= NW.cap || e.w.some(id => had.has(id)) || !e.top && H.some(h => h[1] === e.k && s.t - h[2] < NW.gap[e.k] && e.w.includes(h[0])))) continue;
    addLog(s, e.x, 'news'); const ln = (e.ln || []).map(lk).filter(Boolean); if (ln.length) s.log[s.log.length - 1].ln = ln; if (e.pl) s.log[s.log.length - 1].pl = e.pl; c++; e.w.forEach(id => had.add(id)); if (e.w[0]) H.push([e.w[0], e.k, s.t]);
  }
  if (H.length) s.nwL = H; else delete s.nwL;
}
// 플레이어가 다니는 · 다닌 회사 (달마다): { 회사 열쇠: [이름, 나온 해 (다니는 동안 0)] }
function nwCoM(s) {
  const J = CAREER_IDS.filter(j => CO_AFF[j] && trackOn(s, j)), on = {}, t = trackOn(s, 'agency') && s.tracks.agency; if (!J.length && !(t && t.hire) && !s.exCo) return;
  if (J.length) for (const x of coSlots()) { const [p, i] = x.k.split(':'), id = p === 'ag' ? i : null, c = { id, key: id || `${p}.${i}`, n: x.o.n, p }; if (J.some(j => CO_AFF[j](s.tracks[j], c))) on[x.k] = x.o.n; }
  if (t && t.hire) { const k = wcoKeyOf(t.name); if (k) on[k] = t.name; }
  const X = s.exCo = s.exCo || {}; for (const k in on) X[k] = [on[k], 0]; for (const k in X) if (!on[k] && !X[k][1]) X[k][1] = calY(s);
}
// 회사의 대표가 바뀌었다 (worldco.js wcoFill · lead.js ldIn): 새로 연 회사는 세운 사람과 함께 회사 소식으로 나온다
function nwCeo(s, k, r) {
  const sl = wcoSlot(k), c = s.w.C[k]; if (!sl || !c || c.y0 >= calY(s)) return;
  relNews(s, 'move', `🏢 ${TIER_N[sl.t] || ''} ${CO_KIND_N[sl.kd] || '회사'} 「${sl.n}」의 새 대표로 ${josa(srNm(r), '이가')} 취임했다.`, { who: [r.id], co: k, cn: sl.n, big: sl.t === 3 });
}
// 유명한 졸업생의 큰 논란 → 나온 학교의 명성이 조금 떨어지고 학교 기록에 남는다. id 일을 낸 멤버 (모르면 팀에서 번호 난수로) · hard 팀을 떠날 만큼 큰일
function nwSch(s, n, id, hard) {
  const Z = NW.sch; if (!schOn(s) || !wOn(s) || !((n.pop || 0) >= Z.pop)) return; const L = n.pi || [], R = seedRnd(idSeed(`${s.w.id}:nws:${n.id}:${s.t}`)); if (id == null) id = L[Math.floor(R() * L.length)];
  const r = s.w.P[id], hs = r && (s.people[id] && s.people[id].hs || r.hs), sc = hs && s.w.S[hs[0]], y = calY(s); if (!sc || sc.cls || y < hs[2] + 3 /* 졸업생만 */) return;
  const b = sc.bf && sc.bf[0] === y ? sc.bf : [y, 0], v = Math.round(Math.min(Z.y - b[1], U.clamp(Z.v[0] + (n.pop - Z.pop) / 40 * 2 + (hard ? 1 : 0), Z.v[0], Z.v[1])) * 10) / 10; if (!(v > 0)) return;
  const f0 = sc.fm; evFm(sc, -v); sc.bf = [y, Math.round((b[1] + v) * 10) / 10]; sc.bl = (sc.bl || []).concat([[y, id, NPC_F[n.f].n, Math.round((f0 - sc.fm) * 10) / 10]]).slice(-Z.keep);
}
function nwSchHTML(s, sc) { const L = srLast(s, sc.bl, e => e[1]); return L.length ? srSec('논란이 된 졸업생') + `<div class="pbn-list">${L.map(e => srPRow(s, e[1], `${e[0]}년 ${e[2]} · 학교 명성 −${e[3]}`)).join('')}</div>` : ''; }

// ── 소식 속 이름을 누르면 그 사람의 카드가 결과 창 위에 뜬다 (닫으면 결과 창) ──
// 글에서 이름만 단추로 (긴 이름부터 한 번씩)
function nwLn(t, L) {
  const P = [[t]];
  for (const e of L.slice().sort((a, b) => b[0].length - a[0].length)) for (let i = 0; i < P.length; i++) {
    const j = P[i][1] ? -1 : P[i][0].indexOf(e[0]); if (j < 0) continue;
    P.splice(i, 1, [P[i][0].slice(0, j)], [e[0], e], [P[i][0].slice(j + e[0].length)]); break;
  }
  return P.map(([x, e]) => e ? `<button type="button" class="lk" data-nwl="${e[1]}:${U.esc(e[2])}">${U.esc(x)}</button>` : nl(x)).join('');
}
function nwCard() {
  const s = S, St = UI.nwSt || [], c = St[St.length - 1]; if (!s || !c) return;
  const n = c.k === 'n' && npcOn(s) && s.npc.L.find(z => z.id === c.id), H = { p: srPHTML, n: srNHTML, s: srSHTML, c: srCHTML, v: auShHTML, h: vnHTML }[c.k];
  popOpen((St.length > 1 ? '<button type="button" class="btn sm ghost back-btn" data-srback>← 뒤로</button>' : '') + (c.k === 'n' && !n ? '<p class="empty">지금은 활동하지 않아요.</p>' : H(s, c.id)), 'pinfo-card nw-pop');
  const e = document.getElementById('pop-card'); if (e) e.scrollTop = 0;
}
document.addEventListener('click', e => {
  const q = e.target && e.target.closest ? e.target.closest('[data-nwl]') : null;
  if (q && S) { const [k, id] = q.dataset.nwl.split(':'); e.preventDefault(); e.stopImmediatePropagation(); UI.srCt = 'c'; UI.nwSt = [{ k, id }]; nwCard(); return; }
  const b = e.target && e.target.closest && e.target.closest('.nw-pop') ? e.target.closest('[data-srp],[data-srn],[data-srs],[data-srv],[data-srh],[data-src],[data-srback],[data-srct],[data-wao],[data-srfol],[data-scput],[data-rcgo]') : null;
  if (!b || !S) return;
  const d = b.dataset; e.preventDefault(); e.stopImmediatePropagation();
  if (d.rcgo) { popClose(); rcClick(S, d.rcgo); return; } // v452
  if (d.srfol || d.scput) srAct(d); else if (d.wao) UI.waO = UI.waO === d.wao ? null : d.wao; else if (d.srct) UI.srCt = d.srct; else if (d.srback != null) UI.nwSt = (UI.nwSt || []).slice(0, -1);
  else { UI.srCt = 'c'; UI.nwSt = (UI.nwSt || []).concat({ k: d.srp != null ? 'p' : d.srn != null ? 'n' : d.srs != null ? 's' : d.srv != null ? 'v' : d.srh != null ? 'h' : 'c', id: d.srp || d.srn || d.srs || d.srv || d.srh || d.src }).slice(-SR.st); }
  nwCard();
}, true);
