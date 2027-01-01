'use strict';
// ═══════ 댄서 (12-4 음악 ① v524~ — 기획-v524.md) ═══════
// v524: 직업 창 (저절로 하는 일 + 켜 두는 일 — idolev.js와 같은 틀) · 결과 다섯 갈래 · 일은 켜 둔 대로 저절로 맡고 창은 중요할 때만
//   무대에 서는 일과 안무를 짜는 일은 켜 둔 일로 저절로 갈린다 — 갈래의 이름은 화면 어디에도 쓰지 않는다
const DANCER_ACT = CAREERS.dancer.act, DANCER_PH = { free: { n: '연습 · 리허설', ic: '🕺' }, crew: { n: '팀 연습 · 리허설', ic: '🕺' }, lead: { n: '안무 작업', ic: '📝' }, inj: { n: '재활 운동', ic: '🩹' } };
for (const k in DANCER_PH) Object.assign(DANCER_PH[k], { g: DANCER_ACT.g, eff: DANCER_ACT.eff, h: k === 'inj' ? '무대 일은 쉰다' : '댄스 ↑ · 스트레스 ↑' });
function dancerPhase(s, t) { return t.inj ? 'inj' : t.lead ? 'lead' : t.crew ? 'crew' : 'free'; }
Object.defineProperty(CAREERS.dancer, 'act', { configurable: true, get() { const s = typeof S !== 'undefined' ? S : null, t = s && s.tracks && s.tracks.dancer; return t && t.st === 'active' ? DANCER_PH[dancerPhase(s, t)] : DANCER_ACT; } });
CAREERS.dancer.autoList = (s, t) => { if (t.st !== 'active') return []; const x = DANCER_PH[dancerPhase(s, t)], L = [{ ic: x.ic, n: x.n, eff: x.h, on: true }]; if (t.crew && !t.lead) L.push({ ic: '🎤', n: '팀이 잡아 준 무대', eff: '팀이 맡는 가수의 무대에 선다' }); return L; };
// 켜 두는 일 (두 가지까지)
const DANCER_WAYS = [
  { id: 'stage', ic: '🎤', n: '무대 일 찾기', show: (s, t) => !t.lead, no: () => '안무가는 안무 일만 맡는다', h: () => '백댄서 일이 더 자주 들어온다 · 스트레스 조금 ↑' },
  { id: 'cho', ic: '📝', n: '안무 시안 내기', show: (s, t) => t.tier >= 1, no: () => `${DANCER_TIERS[1]}부터`, h: () => `컴백을 앞둔 팀에 안무 시안을 낸다 · 타이틀곡은 ${DANCER_TIERS[3]}부터` },
  { id: 'vid', ic: '🎬', n: '춤 영상 올리기', show: () => true, h: () => '내 팬 ↑ · 가끔 영상이 퍼진다 · 스트레스 조금 ↑' },
  { id: 'cls', ic: '🧑‍🏫', n: '수업 하기', show: s => lv(me(s), 'dance') >= 35, no: () => '댄스 35레벨부터', h: (s, t) => `매달 ${fmtWon(dcClass(s, t))}쯤 · 댄스 연습 조금 ↓` },
  { id: 'bat', ic: '🔥', n: '배틀 나가기', show: (s, t) => lv(me(s), 'dance') >= 30 && !t.inj, no: (s, t) => t.inj ? '다친 동안에는 나갈 수 없다' : '댄스 30레벨부터', h: () => '가끔 댄스 배틀에 나간다 · 팬 ↑ · 등급 점수 ↑ · 다칠 위험 ↑' },
  { id: 'led', ic: '👥', n: '팀 연습 이끌기', show: (s, t) => !!t.crew, no: () => '댄스팀에 들어간 뒤부터', h: () => '팀 안 신뢰 ↑ · 팀원과 가까워진다 · 스트레스 조금 ↑' },
];
function dcClass(s, t) { return Math.round(20 + lv(me(s), 'dance') * 0.8 + t.tier * 20) * 1e4; }
CAREERS.dancer.picks = (s, t) => {
  if (s.army || t.st !== 'active') return [];
  const n = DANCER_WAYS.filter(w => idolWayOn(t, w)).length;
  return DANCER_WAYS.map((w, i) => {
    const can = w.show(s, t), on = idolWayOn(t, w);
    return { sw: true, on, sec: i === 0 ? `매달 꾸준히 한다 · ${IDOL_WAY_MAX}가지까지 (지금 ${n}가지)` : '', t: `${w.ic} ${w.n}`, tag: on ? (can ? '켜 둠' : `켜 둠 · 쉬는 중 (${w.no(s, t)})`) : '', h: w.h(s, t), btn: on ? '끄기' : '켜기', ok: on || (can && n < IDOL_WAY_MAX), why: !can ? w.no(s, t) : `${IDOL_WAY_MAX}가지까지만 켜 둘 수 있다 · 하나를 먼저 끈다`, run: s => idolWaySet(s, t, w, !on) };
  });
};
// 결과 다섯 갈래: 2 화제 · 1 반응 좋음 · 0 무난 · −1 아쉬움 · −2 혹평. 못했을 때는 가능성에 얼마나 못 미쳤는지로 (많이 못 미칠수록 가파르게)
const DC_RES = { w: { 2: '화제가 됐다', 1: '반응이 좋았다', 0: '무난', '-1': '아쉬움', '-2': '혹평' }, sc: { 2: 85, 1: 70, 0: 52, '-1': 40, '-2': 28 }, mem: { 2: 2, 1: 1.2, 0: 0.2, '-1': -1.2, '-2': -3 }, cut: [0.22, 0.5], sd: 0.08, ch: 1.1 };
function dcRoll(p) { const r = Math.random(); if (r < p) return bigRoll(true, p) > 0 ? 2 : 1; const m = r - p + U.normal(0, DC_RES.sd); return m < DC_RES.cut[0] ? 0 : m < DC_RES.cut[1] ? -1 : -2; }
// 이달의 무대 일 (gig.js gigLate): 맡은 안무의 결과 · 일 · 사건. 댄스팀에 있으면 일정에 넣지 않아도 팀이 일을 잡아 준다
function dcLate(s, t) { if (t.st !== 'active') return; const n = slotsOn(s, 'c_dancer'); dcChMonth(s, t); if (n || t.crew) dcJobsMonth(s, t, n); dancerEvMonth(s, t, n); }
// 이달의 일: 무대와 안무를 따로 본다. 댄스팀은 켜 두지 않아도 팀이 맡는 가수의 무대를 잡아 준다
function dcJobsMonth(s, t, n) {
  if (stageOff(s) || s.ill || hasQ(s, 'dc_job')) return;
  const W = id => idolWayHas(t, id), ag = t.lead ? 1 : Math.max(0.3, 1 + dancerAgeAdj(age(s)) / 15), base = stigmaMul(s) * (0.4 + DANCER_POW[t.tier] * 0.05) * (n ? 1 : 0.4) * access(s) * coldOfferM(s, 'dancer') * dcCrewM(s, t);
  const pS = t.lead || t.inj ? 0 : base * ag * (W('stage') ? 1.5 : 0) + (t.crew ? (0.3 + 0.08 * dcRk(t)) * dcCrewM(s, t) : 0) * ag * stigmaMul(s) * coldOfferM(s, 'dancer') + (W('stage') || t.crew ? 0 : base * 0.5), pC = W('cho') || t.lead ? base * (W('cho') ? 1.1 : 0.7) : 0, K = [];
  if (pS > 0 && U.chance(Math.min(0.95, pS))) K.push('back'); if (pC > 0 && U.chance(Math.min(0.9, pC))) K.push('cho');
  for (const k of K) {
    if (k === 'cho' && t.tier >= 3 && !hasQ(s, 'dc_pitch') && U.chance(0.55) && dcPitch(s, t)) continue; // v526: 타이틀곡은 시안을 내서
    const js = dcFind(s, t, DANCER_JOBS.filter(j => j.kind === k && j.min <= t.tier && j.id !== 'title'), W('stage') || k === 'cho'); if (!js.length) continue;
    if (dcKey(s, t, js) && !hasQ(s, 'dc_job')) { queueEv(s, 'dc_job', 0, { js }); continue; }
    const j = js.slice().sort((a, b) => b.old - a.old || b.fee * b.p - a.fee * a.p)[0]; dcAuto(s, t, j);
  }
}
// 창을 띄울 일: 처음 하는 일 · 시상식 · 타이틀곡 안무 · 단골 팀과 다른 팀의 일이 같은 달에 겹칠 때
function dcKey(s, t, js) { return !t.jobs || js.some(j => j.id === 'award' || j.id === 'title') || js.length > 1 && js.some(j => j.old) && js.some(j => !j.old); }
function dcAuto(s, t, j) {
  if (j.id === 'title' && !j.rel) { addLog(s, dcTitleTake(s, j), 'career'); return; } // v526
  const r = dcJobRun(s, j); if (r.key && !s.army) { queueEv(s, 'work_res', 0, { title: r.N, text: r.x + (r.up ? `\n\n${r.up}` : ''), log: r.x + (r.up ? ` ${r.up}` : ''), live: r.live || null, boxes: null, plio: r.pl || null }, true); return; }
  addLog(s, r.x.replace(/\n+/g, ' '), 'career');
}
function dancerWaysMonth(s, t) {
  const p = me(s), W = id => idolWayHas(t, id);
  if (W('stage') && !t.lead) addStress(s, 0.8);
  if (W('cho') && t.tier >= 1) addStress(s, 0.5);
  if (W('vid')) {
    const base = (12 + Math.sqrt(totalFans(s)) * 0.35) * U.fl(0.6, 1.4) * popSpeed(s) * myRoom(s, 'kr'); addStress(s, 0.8);
    if (U.chance(0.02 + lv(p, 'dance') / 2500)) { s.fans.kr += Math.round(base * U.fl(8, 20)); addLog(s, `올린 춤 영상이 크게 퍼졌다. ${U.pick(['"느린 화면으로 봐도 안 보인다"는 댓글이 맨 위에 올랐다.', '이 영상을 따라 추는 영상이 줄줄이 올라왔다.', '외국어 댓글이 절반을 넘었다.'])}`, 'career'); s.log[s.log.length - 1].pl = npcSeeded(`${s.me}:dcv:${s.t}`, () => plioSpec({ k: 'solo', t: '춤 영상', ch: actName(s, 'dancer'), me: actName(s, 'dancer'), sc: U.clamp(lv(p, 'dance') + 12, 60, 96), rv: 1, one: 1 })); } else s.fans.kr += Math.round(base);
  }
  if (W('cls') && lv(p, 'dance') >= 35) { earn(s, Math.round(dcClass(s, t) * U.fl(0.85, 1.15) * coldPayM(s, 'dancer')), '댄스 수업 수입', 'dancer'); if (has(p, 'edu')) practice(s, p, 'edu', 0.5); }
  if (W('bat') && !t.inj && !stageOff(s) && !s.ill && U.chance(0.22)) dcBattle(s, t);
  if (W('led') && t.crew) { dcTrust(t, 1.6); addStress(s, 0.8); if (has(p, 'edu')) practice(s, p, 'edu', 0.3); for (const x of dcMates(s, t)) bond(s, x, 0.7); }
}
// 배틀: 세계에 실제로 있는 댄서 (업계 안무가 명단 · 댄스를 하는 일 없는 세계 사람 · 댄서로 일하는 사람) 여덟 명이 겨룬다
function dcPool(s) { const y = calY(s), out = []; for (const id in s.w.P) { const r = s.w.P[id]; if (!r.sk || !r.sk.dance || r.sk.dance[0] < 25 || id === s.me || r.tm || r.ag || r.sct || r.ij != null || r.sj && r.sj !== 'd' || !(r.sj === 'd' || r.st === 1 || r.st === 3)) continue; const a = y - r.by; if (a < 15 || a > 42 || !wcoAlive(s, id) || !wLive(s, id) || milOn(s, id, r)) continue; out.push(r); } return out; }
function dcBattle(s, t) {
  if (!wOn(s)) return; const v = lv(me(s), 'dance'), L = npcSeeded(`${s.w.id}:bat:${s.me}:${s.t}`, () => U.shuffle(dcPool(s).filter(r => Math.abs(r.sk.dance[0] - v) <= 22)).slice(0, 7)); if (L.length < 3) return;
  let n = 0, last = null; const need = Math.ceil(Math.log2(L.length + 1)); for (const r of L.sort((a, b) => a.sk.dance[0] - b.sk.dance[0]).filter((r, i) => i % 2 === 0 || i === L.length - 1)) { if (n >= need) break; last = r; if (v + dancerAgeAdj(age(s)) * 0.5 + U.normal(0, 8) < r.sk.dance[0] + U.normal(0, 8)) break; n++; }
  const win = n >= need, pts = win ? 2 : n >= need - 1 ? 1 : 0; t.pts += pts; s.fans.kr += Math.round((win ? 900 : n * 150) * U.fl(0.7, 1.3) * myRoom(s, 'kr')); practice(s, me(s), 'dance', 0.6, 1); addStress(s, 2); t.batN = (t.batN || 0) + 1; if (win) t.batW = (t.batW || 0) + 1;
  const up = dcTierUp(s, t); addLog(s, `댄스 배틀에 나갔다. ${win ? `결승에서 ${josa(last.n, '을를')} 꺾고 우승했다.` : n ? `${n}번 이기고 ${last.n}에게 졌다.` : `첫판에서 ${last.n}에게 졌다.`}${up ? ` ${up}` : ''}`, 'career');
  if (win) addWork(s, { type: '댄스 배틀', title: '댄스 배틀 우승', by: actName(s, 'dancer'), sc: 80, pay: 0, note: `결승 상대 ${last.n}` });
}

// ═══════ v525 댄스팀 (기획-v525.md) ═══════
// 팀원은 모두 세계에 실제로 있는 사람 (work.js coHire — 맞는 사람이 없으면 빈자리). 팀 안 자리 t.rk (막내 → 팀원 → 메인 → 안무가)는 신뢰 t.tr와 무대 성적으로 오른다
// 팀마다 단골로 맡는 가수: 세계의 팀마다 크기에 맞는 댄스팀 하나 (팀 번호로 정해져 바뀌지 않는다)
const DC_RK = ['막내', '팀원', '메인', '안무가'], DC_TR = [0, 18, 48, 78], DC_CK = { 1: [1], 2: [1, 2], 3: [2, 3], 4: [3] };
function dcRk(t) { return t.crew ? t.lead ? 3 : U.clamp(t.rk || 0, 0, 3) : 0; }
function dcTrust(t, v) { if (t.crew) t.tr = U.clamp(Math.round(((t.tr || 0) + v) * 10) / 10, 0, 100); }
function dcMates(s, t) { return t.crew ? coTeamPeople(s, t.crew + '#crew').filter(x => x.id !== s.me) : []; }
function dcCrewOf(n, K) { const L = dancerCrews().filter(a => !a.off && (DC_CK[K] || [1]).includes(a.tier)); return L.length ? L[idSeed(n.id) % L.length].id : ''; }
function dcClients(s, k) { return gigTeams(s).filter(n => dcCrewOf(n, msK(n)) === k); }
// 등급 · 팀 이름값 (경연 방송에서 우승한 팀은 세 해 동안 일이 는다)
function dcCrewM(s, t) { const H = t.crew && s.w && s.w.dcs, w = H && H.filter(h => h[1][0] === t.crew).pop(); return w && calY(s) - w[0] <= 3 ? 1.3 : 1; }
function dcRkUp(s, t) {
  if (!t.crew || t.lead) return; const k = dcRk(t), T = [0, 0, 2, 3][k + 1]; if (k >= 3 || (t.tr || 0) < DC_TR[k + 1] || t.tier < T || k === 2 && t.cho < 5) return;
  t.rk = k + 1; addLog(s, `${t.crewN}에서 ${DC_RK[t.rk]} 자리를 맡았다.`, 'career'); if (t.rk >= 2) milestone(s, `${age(s)}세에 ${t.crewN}의 ${josa(DC_RK[t.rk], '이가')} 되었다.`);
}
function dcCrewMonth(s, t) { if (!t.crew) return; dcTrust(t, 0.4); dcRkUp(s, t); }
// 해마다: 팀원이 나가고 들어온다 (work.js coTeamYear에서 — 나간 자리는 그해 세계에서 맞는 사람으로)
function dcCrewYear(s, tk, c) {
  const t = s.tracks.dancer, mine = trackOn(s, 'dancer') && t.crew === coSplit(tk)[0], out = [];
  c.staff = c.staff.map(id => { const x = s.people[id]; if (!x || !npcSeeded(`${s.w.id}:dcy:${id}:${calY(s)}`, () => U.chance(0.12))) return id; coLeaveTeam(x, tk, s); out.push(x.name); return null; });
  if (mine && out.length) addLog(s, `${josa(out.join(' · '), '이가')} ${t.crewN}을 떠났다.`.replace(`${t.crewN}을`, josa(t.crewN, '을를')), 'career');
}

// ═══════ v526 안무 (기획-v526.md) ═══════
// 타이틀곡 안무는 시안을 내서 겨룬다: 상대는 그 곡을 맡기로 한 업계의 실제 안무가 (gig.js gigWinP). 단골 팀은 시안 없이 바로 맡긴다
// 맡은 타이틀곡은 발매한 달에 무대를 지켜보고 결과가 정해진다 (t.chq). 안무 실력은 맡을 때 곡의 힘에 들어간다 (gigTakeCho)
function dcPitch(s, t) {
  const k = x => dcCrewOf(x.n, x.K) === t.crew && t.crew ? 1 : 0, L = gigSlots(s, 'title').filter(x => gigMem(s, t, x.n.id) > GIG.no && x.K <= GIG.dk[t.tier] + k(x) && x.w !== s.me && !(t.pt || []).includes(x.al) /* 이미 떨어진 곡 */); if (!L.length) return false;
  const x = U.wpick(L, z => 1 + 3 * Math.max(0, gigMem(s, t, z.n.id)) + 2 * k(z)), v = gigCho(s, x.c) + Math.min(10, t.cho / 5), win = U.chance(gigWinP(s, t, x, 'd', v)), r = x.w && s.w.P[x.w], w = r ? `안무가 ${r.n}` : '';
  if (!win) { t.pt = (t.pt || []).concat(x.al).slice(-12); chGain(s, x.c, 1.5); addStress(s, 1.5); addLog(s, `${x.n.n} 「${x.ti}」 타이틀곡 안무에 시안을 냈지만 ${w ? `${w}의 시안이 뽑혔다.` : '뽑히지 않았다.'}`, 'career'); return true; }
  const J = DANCER_JOBS.find(j => j.id === 'title'), old = gigMem(s, t, x.n.id) >= 0.5;
  queueEv(s, 'dc_pitch', 0, { w, j: { id: J.id, n: J.n, kind: J.kind, min: J.min, who: x.n.n, o: x.n.id, f: x.n.f, al: x.al, bi: x.bi, ti: x.ti, c: x.c, old: old ? 1 : 0, w: x.w || null, fee: Math.round(J.fee * (1 + DANCER_POW[t.tier] * 0.6) * U.fl(0.8, 1.2) * (old ? 1.15 : 1) * coldPayM(s, 'dancer')) * 1e4, p: dcJobP(s, J, x.c), fame: J.fame } }, true); return true;
}
E({
  id: 'dc_pitch', cat: '안무', title: '시안 채택', tag: 'career',
  init(s, d) { if (!trackOn(s, 'dancer') || !gigAlb(s, d.j.o, d.j.al)) d.skip = true; },
  text: (s, d) => `${d.j.who}의 새 타이틀곡 「${d.j.ti}」 안무에 낸 시안이 뽑혔다.${d.w ? ` ${d.w}의 시안과 나란히 놓고 고른 결과라고 한다.` : ''}\n\n안무 창작료 ${fmtWon(Math.round(d.j.fee * (1 - s.tracks.dancer.cut)))} · 컨셉 '${d.j.c}' · 안무 숙련도 ${gauge(chGet(s, d.j.c))}`,
  ch: (s, d) => [{ t: '안무를 맡는다', f: s => dcTitleTake(s, d.j) }, { t: '사양한다', no: 1, f: s => { gigMemAdd(s, s.tracks.dancer, d.j.o, -0.6); return `${d.j.who}의 안무를 사양했다.`; } }],
});
// 안무를 맡는다: 돈은 지금, 무대의 결과는 발매한 달에
function dcTitleTake(s, j) {
  const t = s.tracks.dancer, pay = Math.round(j.fee * (1 - t.cut)); if (!gigTakeCho(s, j.o, j.al, gigCho(s, j.c))) return `${j.who}의 발매 계획이 바뀌어 없던 일이 됐다.`;
  earn(s, pay, '안무 창작료', 'dancer'); t.jobs++; t.cho++; useSkill(s, me(s), 'dance', 2); addStress(s, 2); (t.chq = t.chq || []).push({ j, t: s.t });
  gigLog(s, 'title', { n: { id: j.o }, al: j.al, bi: j.bi }, { type: '안무', pay, title: gigDcN(j), by: DANCER_TIERS[t.tier], sc: 55, note: j.c });
  return `${j.who} 「${j.ti}」의 안무를 만들었다. 발매하면 무대에 오른다.`;
}
function dcChMonth(s, t) {
  if (!t.chq || !t.chq.length) return; const out = [];
  for (const q of t.chq) {
    const D = waRec(s, q.j.o, q.j.al), n = npcBy(s, q.j.o); if (!D) { if (n && n.alb && n.alb.id === q.j.al && s.t - q.t <= GIG.wait) out.push(q); else addLog(s, `${q.j.who} 「${q.j.ti}」이 발매되지 않아 내 안무도 무대에 오르지 못했다.`.replace(`「${q.j.ti}」이`, josa(`「${q.j.ti}」`, '이가')), 'career'); continue; }
    dcAuto(s, t, Object.assign({}, q.j, { rel: 1 }));
  }
  t.chq = out;
}

// ═══════ v527 사건 (기획-v527.md) ═══════
const DC_EV = { fr: 14, jr: 40, crash: 30, late: 30, tn: 48, tr: 24 }, DC_EVS = ['dc_inj', 'dc_turn', 'dc_fr', 'dc_jr', 'dc_crash', 'dc_late', 'dc_tn', 'dc_tr', 'dc_show'];
// 부상은 달마다 낫는다 (gig.js gigLate)
function dcInjMonth(s) { const t = s.tracks.dancer; if (!t || !t.inj) return; if (--t.inj.m <= 0) { const k = t.inj.k; t.inj = null; addLog(s, `${josa(k, '이가')} 나았다.${trackOn(s, 'dancer') ? ' 다시 무대에 설 수 있다.' : ''}`, 'career'); } }
function dancerEvMonth(s, t, n) {
  if (stageOff(s) || s.ill || DC_EVS.some(id => hasQ(s, id))) return;
  const C = t.evT = t.evT || {}, ok = k => !(C[k] > s.t), go = (id, d, k) => { if (k) C[k] = s.t + DC_EV[k]; queueEv(s, id, 0, d); }, W = id => idolWayHas(t, id), a = age(s);
  //   부상: 지칠수록 · 배틀에 나갈수록 · 서른을 넘길수록
  if (!t.inj && !t.lead && n && U.chance(0.002 + 0.016 * Math.pow((s.stress || 0) / 100, 2) + (W('bat') ? 0.008 : 0) + Math.max(0, a - 29) * 0.0005)) { go('dc_inj', { k: U.pick(['무릎', '발목']) }); return; }
  const L = t.last, tm = L && s.t - L.t <= 1 ? npcBy(s, L.o) : null;
  if (tm && L.g > 0 && ok('fr') && U.chance(0.12) && gigMemL(s, tm).length) { go('dc_fr', { o: L.o }, 'fr'); return; }
  if (tm && L.k === 'tour' && ok('crash') && U.chance(0.08)) { go('dc_crash', { nn: tm.n, o: L.o }, 'crash'); return; }
  if (tm && !t.crew && L.pay > 0 && !['title', 'side'].includes(L.k) && tm.ag && plAgN(tm.ag) !== '소속 없음' && ok('late') && U.chance(0.05)) { go('dc_late', { nn: tm.n, o: L.o, ag: plAgN(tm.ag), fee: Math.max(20e4, Math.round(L.pay * 0.5 / 1e4) * 1e4) }, 'late'); return; }
  if (t.crew && !t.lead && dcRk(t) >= 1 && ok('jr') && U.chance(0.03)) { const v = lv(me(s), 'dance'), ld = (coTeamRec(s, t.crew + '#crew') || {}).lead, M = dcMates(s, t).filter(x => x.id !== ld && pAge(s, x) < a && Math.abs(lv(x, 'dance') - v) <= 12); if (M.length) { go('dc_jr', { id: U.pick(M).id }, 'jr'); return; } }
  if (a >= 23 && t.tier >= 2 && !trackOn(s, 'trainer') && !agencyContract(s) && ok('tn') && U.chance(0.012)) { const A = musicAgencies().filter(x => x.mkt === 'kr' && !x.off && trFields(s, x).includes('dance') && x.tier <= Math.ceil(t.tier / 2)); if (A.length) { go('dc_tn', { ag: U.pick(A).id }, 'tn'); return; } }
  if (a >= 13 && a <= 18 && !trackOn(s, 'idol') && !agencyContract(s) && !hasQ(s, 'idol_aud') && ok('tr') && lv(me(s), 'dance') >= 40 && U.chance(0.03)) { const A = musicAgencies().filter(x => x.mkt === 'kr' && !x.off); if (A.length) go('dc_tr', { ag: U.wpick(A, x => [0, 5, 3, 1][x.tier] || 1).id }, 'tr'); }
}
// ── 부상 ──
E({
  id: 'dc_inj', cat: '건강', title: (s, d) => `${d.k}의 통증`, tag: 'career',
  init(s, d) { if (!trackOn(s, 'dancer') || s.tracks.dancer.inj) d.skip = true; },
  text: (s, d) => `${d.k === '무릎' ? '뛰었다 내려앉을 때마다 무릎이' : '방향을 바꿀 때마다 발목이'} 찌릿하다. 병원에서는 석 달은 무대를 쉬라고 한다.`,
  ch: (s, d) => [
    { t: '석 달 쉰다', h: `${fmtWon(90e4)} · 그동안 무대 일과 배틀을 쉰다 · 안무 일은 할 수 있다`, f: s => { addMoney(s, -90e4, `${d.k} 치료`); s.tracks.dancer.inj = { k: `${d.k} 부상`, m: 3 }; return '무대를 쉬고 치료를 받기로 했다.'; } },
    { t: '테이프를 감고 계속한다', h: '더 크게 다칠 수 있다', f: s => { if (!U.chance(0.5)) { addStress(s, 5); return '통증을 참으며 버텼다. 다행히 조금씩 가라앉았다.'; } const k = d.k === '무릎' ? '무릎 연골 파열' : '발목 인대 파열'; s.tracks.dancer.inj = { k, m: 9 }; queueEv(s, 'dc_turn', 1, {}); return `무리하다 크게 다쳤다. ${josa(k, '은는')} 아홉 달은 쉬어야 한다.`; } },
  ],
});
E({
  id: 'dc_turn', cat: '건강', title: '무대를 떠나 있는 동안', tag: 'career', bg: 'practice',
  init(s, d) { const t = s.tracks.dancer; if (!trackOn(s, 'dancer') || !t.inj) d.skip = true; },
  text: s => `목발을 짚고 연습실에 들렀다. 거울 앞에는 다른 사람들이 서 있다. 앞으로 ${s.tracks.dancer.inj.m}개월, 이 시간을 어떻게 보낼까?`,
  ch: s => [
    { t: '안무 만드는 일에 집중한다', h: s.tracks.dancer.tier >= 1 ? '안무 시안 내기를 켠다 · 안무 숙련도 ↑' : '안무 숙련도 ↑', f: s => { const t = s.tracks.dancer; if (t.tier >= 1) t.ways = ['cho'].concat((t.ways || []).filter(x => x !== 'cho' && x !== 'stage' && x !== 'bat')).slice(0, IDOL_WAY_MAX); chGain(s, s.trend, 12); return '앉아서 할 수 있는 일을 찾았다. 머릿속으로 동작을 그리고 종이에 옮겨 적었다.'; } },
    { t: '재활에 매달린다', h: '무대로 더 빨리 돌아간다 · 스트레스 ↑', f: s => { const t = s.tracks.dancer; t.inj.m = Math.max(2, t.inj.m - 3); addStress(s, 10); return `하루도 빠지지 않고 재활 운동을 했다. 의사가 ${t.inj.m}개월 뒤면 무대에 설 수 있겠다고 했다.`; } },
  ],
});
// ── 같이 선 가수 ──
E({
  id: 'dc_fr', cat: '인연', title: '연습실에 남은 두 사람', tag: 'career', bg: 'practice',
  init(s, d) { const n = npcBy(s, d.o), x = n && trackOn(s, 'dancer') ? gigMember(s, n, { met: `${n.n} 무대`, aff: 40 }) : null; if (!x) { d.skip = true; return; } meetAt(s, x, `${n.n} 무대`, 'dancer', n.n); d.id = x.id; d.nn = n.n; },
  text: (s, d) => `리허설이 끝났는데 ${d.nn}의 ${josa(s.people[d.id].name, '이가')} 아직 거울 앞에 있다. "이 부분만 한 번 더 봐 줄 수 있어요?"`,
  ch: (s, d) => [
    { t: '끝날 때까지 봐 준다', h: '사이 ↑ · 스트레스 조금 ↑', f: s => { bond(s, s.people[d.id], 12); addStress(s, 3); gigMemAdd(s, s.tracks.dancer, d.o, 0.6); return `${josa(s.people[d.id].name, '과와')} 늦게까지 동작을 맞췄다. 다음 무대도 같이 서자고 했다.`; } },
    { t: '핵심만 짚어 주고 나온다', f: s => { bond(s, s.people[d.id], 4); return `${s.people[d.id].name}에게 중심 잡는 법만 알려 주고 나왔다.`; } },
  ],
});
// ── 무대 위 사고 ──
E({
  id: 'dc_crash', cat: '무대', title: '어긋난 동선', tag: 'career', bg: 'waiting', body: 1,
  init(s, d) { if (!trackOn(s, 'dancer')) d.skip = true; },
  text: (s, d) => `${d.nn} 공연 한가운데, 옆 사람과 동선이 겹쳐 어깨를 세게 부딪쳤다. 노래는 계속 흐른다.`,
  ch: (s, d) => [
    { t: '부딪친 것까지 동작처럼 이어 간다', h: '잘 넘기면 눈에 띈다 · 몸에 무리가 간다', f: s => { const t = s.tracks.dancer; if (U.chance(U.clamp(0.35 + lv(me(s), 'dance') / 200, 0.35, 0.8))) { t.pts += 1; dcTrust(t, 2); return '넘어질 뻔한 몸을 한 바퀴 돌려 세웠다. 객석에서 환호가 터졌다.' + fx(s, { fkr: Math.round(300 * myRoom(s, 'kr')), stress: 3 }); } addStress(s, 6); return '이어 가려다 박자를 놓쳤다. 무대가 끝나고 아무 말도 나오지 않았다.'; } },
    { t: '한 박자 쉬고 제자리로 돌아간다', f: s => { addStress(s, 2); return '한 박자를 비우고 줄에 다시 섰다. 알아챈 사람은 많지 않았다.'; } },
  ],
});
// ── 늦게 들어오는 돈 (프리랜서) ──
E({
  id: 'dc_late', cat: '돈', title: '들어오지 않은 연습비', tag: 'career',
  init(s, d) { if (!trackOn(s, 'dancer') || s.tracks.dancer.crew) d.skip = true; },
  text: (s, d) => `${d.nn} 무대 연습비 ${fmtWon(d.fee)}이 두 달째 들어오지 않았다. ${josa(d.ag, '은는')} 담당자가 바뀌어서 확인 중이라고만 한다.`,
  ch: (s, d) => [
    { t: '계약서를 들고 회사에 찾아간다', h: '돈은 받는다 · 그 팀에서 덜 부를 수 있다', f: s => { earn(s, d.fee, '댄서 출연료', 'dancer'); gigMemAdd(s, s.tracks.dancer, d.o, -0.5); return `${d.ag}에 찾아가 그 자리에서 연습비를 받았다. ${fmtWon(d.fee)}`; } },
    { t: '조금 더 기다린다', h: '받지 못할 수도 있다', f: s => { if (U.chance(0.6)) { earn(s, d.fee, '댄서 출연료', 'dancer'); gigMemAdd(s, s.tracks.dancer, d.o, 0.3); return `한 달 뒤 미안하다는 말과 함께 연습비가 들어왔다. ${fmtWon(d.fee)}`; } addStress(s, 5); return '연락이 점점 뜸해지더니 끊겼다. 연습비는 끝내 받지 못했다.'; } },
  ],
});
// ── 내 자리를 노리는 후배 ──
E({
  id: 'dc_jr', cat: '댄스팀', title: '가운데 자리', tag: 'career', bg: 'practice',
  init(s, d) { const t = s.tracks.dancer, x = s.people[d.id]; if (!trackOn(s, 'dancer') || !t.crew || !x || x.alive === false || x.coT !== t.crew + '#crew') d.skip = true; },
  text: (s, d) => { const x = s.people[d.id]; return `요즘 ${josa(x.name, '이가')} 매일 가장 늦게까지 남는다. 다음 무대의 가운데 자리를 자기가 서 보고 싶다고 단장에게 말했다고 한다.`; },
  ch: (s, d) => [
    { t: '단원들 앞에서 한 번씩 춰 보자고 한다', h: '이기면 신뢰 ↑ · 지면 신뢰 ↓', f: s => { const t = s.tracks.dancer, x = s.people[d.id], w = lv(me(s), 'dance') + U.normal(0, 6) >= lv(x, 'dance') + U.normal(0, 6); dcTrust(t, w ? 6 : -7); bond(s, x, w ? -2 : 2); return w ? `${josa(x.name, '이가')} 먼저 고개를 끄덕였다. 가운데는 그대로 내 자리다.` : `단장이 이번에는 ${x.name}에게 가운데를 맡겼다.`; } },
    { t: '반씩 나눠 서자고 한다', h: '사이 ↑', f: s => { bond(s, s.people[d.id], 12); dcTrust(s.tracks.dancer, 1); return `1절은 내가, 2절은 ${josa(s.people[d.id].name, '이가')} 가운데에 서기로 했다.`; } },
  ],
});
// ── 제안 둘: 댄스 트레이너 · 연습생 ──
E({
  id: 'dc_tn', cat: '제안', title: '댄스 트레이너 자리', tag: 'career', bg: 'meeting',
  init(s, d) { const a = AG[d.ag]; if (!trackOn(s, 'dancer') || !a || a.off || trackOn(s, 'trainer') || agencyContract(s) || hasQ(s, 'tr_res')) { d.skip = true; return; } d.p = U.clamp(trApplyP(s, a, 'dance') + 0.2, 0.1, 0.95); },
  text: (s, d) => `${AG[d.ag].n}에서 연습생들의 춤을 봐 줄 댄스 트레이너를 찾는다. 무대를 본 직원이 면접을 보러 오라고 한다.`,
  ch: (s, d) => [
    { t: '면접을 본다', h: `합격 가능성 ${fmtPct(d.p)} · 결과는 다음 달`, f: s => { queueEv(s, 'tr_res', 1, { ag: d.ag, k: 'dance', p: d.p }); return `${AG[d.ag].n} 댄스 트레이너 면접을 봤다.`; } },
    { t: '사양한다', no: 1, f: () => `${AG[d.ag].n}의 트레이너 제안을 사양했다.` },
  ],
});
E({
  id: 'dc_tr', cat: '제안', title: '연습생 제의', tag: 'career', bg: 'practice',
  init(s, d) { const a = AG[d.ag]; if (!trackOn(s, 'dancer') || !a || a.off || trackOn(s, 'idol') || agencyContract(s) || hasQ(s, 'idol_aud')) { d.skip = true; return; } d.p = U.clamp(idolAudP(s, a) + 0.15, 0.05, 0.92); },
  text: (s, d) => `춤 연습을 지켜보던 ${AG[d.ag].n} 직원이 명함을 건넸다. 뒤에서 추기엔 아깝다며 아이돌 연습생 오디션을 보라고 한다.`,
  ch: (s, d) => [
    { t: '오디션을 본다', h: `합격 가능성 ${fmtPct(d.p)} · 결과는 다음 달`, f: s => { queueEv(s, 'idol_aud', 1, { ag: d.ag, p: d.p }); return `${AG[d.ag].n}의 연습생 오디션을 봤다.`; } },
    { t: '댄서로 남는다', no: 1, f: () => `${AG[d.ag].n}의 연습생 제의를 사양했다.` },
  ],
});
// ── 댄스 경연 방송: 세 해에 한 번, 아홉 댄스팀이 석 달 동안 떨어져 나간다. 기록 s.w.dcs = [[해, [1위부터 팀 …]] …] · 하는 중 s.w.dcr = { y, i 끝난 회차, L 남은 팀, out 떨어진 팀 (나중에 떨어진 팀이 앞) }
const DC_SHOW = { n: '크루 대전', ev: 3, m: [8, 9, 10, 11], cut: [7, 5, 3, 1], keep: 10 };
function dcShowOn(s, y) { return (y + idSeed(String(s.w.id)) % DC_SHOW.ev) % DC_SHOW.ev === 0; }
function dcShowMine(s) { const t = s.tracks.dancer, R = s.w.dcr; return trackOn(s, 'dancer') && t.crew && R && R.L.includes(t.crew) && !stageOff(s) && !s.ill && !t.inj ? t.crew : ''; }
// 팀의 힘: 아는 팀은 팀원의 실제 실력, 모르는 팀은 크기대로 정해진 실력 (work.js coRoleVals)
function dcCrewLv(s, k) { const C = (s.coTeam || {})[k + '#crew'], M = C ? [C.lead].concat(C.staff).map(id => s.people[id]).filter(x => x && x.alive !== false).map(x => lv(x, 'dance')) : []; return M.length ? M.reduce((a, v) => a + v, 0) / M.length : coRoleVals(AG[k].tier, 0).lv - 12 + coOfs(k); }
function dcShowRound(s, b, sd) {
  const R = s.w.dcr, t = s.tracks.dancer, my = dcShowMine(s), i = R.i, V = npcSeeded(`${s.w.id}:dcs:${R.y}:${i}`, () => R.L.map(k => [k, dcCrewLv(s, k) + U.normal(0, 5)]));
  if (my) { const e = V.find(x => x[0] === my), M = dcMates(s, t).map(x => lv(x, 'dance')), v = lv(me(s), 'dance'); e[1] = (M.reduce((a, x) => a + x, 0) + v * 1.5) / (M.length + 1.5) + (b || 0) + U.normal(0, sd || 5); }
  V.sort((a, c) => c[1] - a[1]); R.out = V.slice(DC_SHOW.cut[i]).map(x => x[0]).concat(R.out); R.L = V.slice(0, DC_SHOW.cut[i]).map(x => x[0]); R.i++; const out = V.slice(DC_SHOW.cut[i]).map(x => x[0]);
  if (R.i >= DC_SHOW.cut.length) { const H = s.w.dcs = s.w.dcs || []; H.push([R.y, R.L.concat(R.out)]); if (H.length > DC_SHOW.keep) H.shift(); delete s.w.dcr; }
  return { i, my, rk: my ? V.findIndex(x => x[0] === my) + 1 : 0, out, L: V.slice(0, DC_SHOW.cut[i]).map(x => x[0]) };
}
function dcShowMonth(s) {
  if (!wOn(s)) return; const y = calY(s), i = DC_SHOW.m.indexOf(calM(s)); if (s.w.dcr && s.w.dcr.y !== y) while (s.w.dcr) dcShowRound(s, 0); /* 창을 내려 둔 채 해가 바뀌었으면 남은 회차를 치른다 */ if (i < 0 || !dcShowOn(s, y)) return;
  if (!s.w.dcr && i === 0) s.w.dcr = { y, i: 0, L: dancerCrews().filter(a => !a.off).map(a => a.id), out: [] }; const R = s.w.dcr; if (!R) return;
  while (s.w.dcr && R.i < i) dcShowRound(s, 0); if (!s.w.dcr) return;
  if (dcShowMine(s)) { if (!hasQ(s, 'dc_show')) queueEv(s, 'dc_show', 0, { i }, true); } else { dcShowRound(s, 0); if (!s.w.dcr && trackOn(s, 'dancer')) addLog(s, `댄스 경연 방송 「${DC_SHOW.n}」에서 ${josa(AG[s.w.dcs[s.w.dcs.length - 1][1][0]].n, '이가')} 우승했다.`, 'career'); }
}
const DC_ROUND = ['첫 무대', '두 번째 무대', '준결승', '결승'];
E({
  id: 'dc_show', cat: '댄스 경연', title: (s, d) => `「${DC_SHOW.n}」 ${DC_ROUND[d.i]}`, tag: 'career', bg: 'waiting', body: 1,
  init(s, d) { if (!s.w.dcr || s.w.dcr.i !== d.i) { d.skip = true; return; } if (!dcShowMine(s)) { d.skip = true; dcShowRound(s, 0); if (s.tracks.dancer.crew) addLog(s, `사정이 생겨 「${DC_SHOW.n}」 ${DC_ROUND[d.i]}에 서지 못했다.`, 'career'); } },
  text: (s, d) => `${d.i ? '' : `댄스팀들이 겨루는 방송 「${DC_SHOW.n}」에 ${josa(s.tracks.dancer.crewN, '이가')} 나간다. `}남은 팀은 ${s.w.dcr.L.filter(k => k !== s.tracks.dancer.crew).map(k => AG[k].n).join(' · ')}. ${d.i < 3 ? `이번 무대가 끝나면 ${DC_SHOW.cut[d.i]}팀만 남는다.` : '이번 무대로 우승 팀이 정해진다.'}`,
  ch: () => [
    { t: '우리가 가장 잘하는 것으로 간다', h: '안정된 무대', f: s => dcShowDo(s, 0, 4) },
    { t: '아무도 안 한 동작을 넣는다', h: '크게 통하거나 크게 무너진다', f: s => dcShowDo(s, 1, 10) },
    { t: '밤새 맞춰 본다', h: '무대가 좋아진다 · 스트레스 ↑↑ · 다칠 위험 ↑', f: s => { if (!dcShowMine(s)) return dcShowDo(s, 4, 4); addStress(s, 11); const r = dcShowDo(s, 4, 4); if (!s.tracks.dancer.inj && U.chance(0.1)) queueEv(s, 'dc_inj', 1, { k: U.pick(['무릎', '발목']) }); return r; } },
  ],
});
function dcShowDo(s, b, sd) {
  if (!dcShowMine(s)) { if (s.w.dcr) dcShowRound(s, 0); return `「${DC_SHOW.n}」 무대에 서지 않았다.`; } // 창을 내려 둔 사이 팀을 나갔다
  const t = s.tracks.dancer, r = dcShowRound(s, b, sd), on = r.L.includes(t.crew), fin = r.i === 3, win = fin && on, N = `「${DC_SHOW.n}」 ${DC_ROUND[r.i]}`, gone = r.out.filter(k => k !== t.crew).map(k => AG[k].n).join(' · ');
  const gain = Math.round((win ? 4e4 : on ? 2500 * (r.i + 1) : 1200 * (r.i + 1)) * U.fl(0.8, 1.2) * myRoom(s, 'kr')); s.fans.kr += gain; t.pts += win ? 10 : on ? 2 : 0.5; dcTrust(t, win ? 18 : on ? 4 : 1); practice(s, me(s), 'dance', 1.5, 1); addStress(s, 4); if (win) { addFame(s, 5); jpopAdd(s, 'dancer', 5); }
  if (fin || !on) { const rk = r.rk; addWork(s, { type: '댄스 경연 방송', title: DC_SHOW.n, by: t.crewN, sc: U.clamp(98 - (rk - 1) * 7, 20, 98), pay: 0, note: `${rk}위` }); if (rk <= 3) milestone(s, `${age(s)}세에 「${DC_SHOW.n}」에서 ${t.crewN}의 이름으로 ${rk}위에 올랐다.`); }
  const up = dcTierUp(s, t), x = `${win ? `마지막 점수판에 ${t.crewN}의 이름이 맨 위로 올라갔다. ${evG('우승이다.')}` : on ? `${evG(`${r.rk}위로 살아남았다.`)}` : fin ? `${evB(`${r.rk}위로 끝났다.`)} 우승은 ${AG[r.L[0]].n}.` : evB(`${r.rk}위. 여기서 떨어졌다.`)}${gone && !fin ? `\n떨어진 팀 ${gone}` : ''}\n한국 팬 +${fmtFans(gain)}`;
  const live = liveStage({ k: 'solo', place: `「${DC_SHOW.n}」`, t: '', g: t.crewN, cn: actCall(s, 'dancer'), mem: [[actCall(s, 'dancer'), '']].concat(dcMates(s, t).slice(0, 3).map(x => [x.name, ''])), mi: 0, sc: win ? 92 : on ? 74 : 45, key: true, z: { perf: on ? 0.9 : -0.3, me: on ? 1 : 0, q: 0.4, fans: 0.6 } });
  return showResult(s, N, x + (up ? `\n\n${up}` : ''), x.replace(/\n/g, ' ') + (up ? ` ${up}` : ''), live, null, stageComm(s, { sc: win ? 92 : on ? 74 : 45 }, 'dancer', `「${DC_SHOW.n}」`));
}
