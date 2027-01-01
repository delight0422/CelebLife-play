'use strict';
// ═══════ 연주가 (12-4 음악 ① v518~ — 기획-v518.md) ═══════
// v518: 직업 창 (저절로 하는 일 + 켜 두는 일 — 밴드 · 아이돌과 같은 틀 idolev.js) · 일곱 단계 등급. 남의 녹음에서 연주하는 일과 내 이름으로 내는 일은 켜 둔 일로 저절로 갈린다 — 갈래의 이름은 화면 어디에도 쓰지 않는다 (사용자 2027-01-01: "게임 화면 어디에든 xx의 길이라고 따로 표시하지는 마")
// 등급: 잘 해낸 일 (pts)이 쌓이고, 업계 평판 (rep)이나 팬 (fans) 가운데 하나가 문턱을 넘으면 오른다. 맨 위는 그 악기에 이어진 재능 (tal)도 본다. 2027-01-01 연주가만 한 24인생: 쉰 살까지 거장 1명 (4%) · 정상급 3명. 위쪽을 가르는 것은 점수가 아니라 평판이다
const PL_TIERS = ['신인 연주가', '현역 연주가', '실력파 연주가', '일류 연주가', '이름난 연주가', '정상급 연주가', '거장'];
const PL_UP = { pts: [0, 5, 15, 34, 64, 108, 170], rep: [0, 8, 20, 34, 50, 66, 82], fans: [0, 800, 5e3, 2.5e4, 1e5, 3.5e5, 1e6], tal: 52 };
// 업계 평판 (0~100): 높을수록 덜 오르고 (한 번에 오르는 몫 × 남은 자리), 달마다 조금씩 식는다 (한 해 6%쯤 — 연주가의 한 달 music.js). 꾸준히 일해야 높은 평판이 지켜진다 (v523: 마흔다섯이면 거의 모두 100에 닿아 등급을 가르지 못했다)
const PL_REP = { cool: 0.005 };
function plRep(t, v) { const r = U.clamp(t.rep || 0, 0, 100); t.rep = U.clamp(r + (v > 0 ? v * (1 - r / 100) : v), 0, 100); }
function plTier(t) { return U.clamp(t && t.tier || 0, 0, 6); }
// v523: 지금 손으로 낼 수 있는 실력 — 예순을 넘기면 완만하게 내려간다 (예순다섯 −1 · 일흔 −3 · 여든 −9쯤). 특기 레벨은 그대로다
function plLvNow(s, t) { return lv(me(s), t.inst) - 0.055 * Math.pow(Math.max(0, age(s) - 60), 1.7); }
// 일을 마쳤다: 점수를 더하고 등급을 본다. 올랐으면 알리는 글 (없으면 '')
function plAdd(s, t, v) {
  if (t.pts == null) t.pts = (t.sessions || 0) * 1.5 + (t.rel || 0) * 3; // 예전 저장
  t.pts = Math.round((t.pts + v) * 10) / 10; const k0 = plTier(t), P = PL_UP; let k = k0;
  while (k < 6 && t.pts >= P.pts[k + 1] && (t.rep >= P.rep[k + 1] || totalFans(s) >= P.fans[k + 1]) && (k < 5 || talFactor(me(s), t.inst) >= P.tal)) k++;
  t.tier = k; if (k === k0) return '';
  if (k >= 4) milestone(s, `${age(s)}세에 ${josa(PL_TIERS[k], '이가')} 되었다.`);
  return `이제 사람들이 나를 '${PL_TIERS[k]}'로 부른다.`;
}
// 저절로 하는 일: 지금 시기 하나
const PLAYER_ACT = CAREERS.player.act, PLAYER_PH = { live: { n: '연습 · 작은 무대', ic: '🎹' }, rec: { n: '연주 앨범 녹음', ic: '🎚️' }, promo: { n: '앨범 발매 공연', ic: '🎼' } };
for (const k in PLAYER_PH) Object.assign(PLAYER_PH[k], { g: PLAYER_ACT.g, eff: PLAYER_ACT.eff, h: '내 악기 ↑↑ · 팬 ↑ · 스트레스 ↑' });
function playerPhase(s, t) { return hasQ(s, 'player_relres') ? 'rec' : t.relT != null && s.t - t.relT < 2 ? 'promo' : 'live'; }
Object.defineProperty(CAREERS.player, 'act', { configurable: true, get() { const s = typeof S !== 'undefined' ? S : null, t = s && s.tracks && s.tracks.player; return t && t.st === 'active' ? PLAYER_PH[playerPhase(s, t)] : PLAYER_ACT; } });
CAREERS.player.autoList = (s, t) => { if (t.st !== 'active') return []; const x = PLAYER_PH[playerPhase(s, t)]; return [{ ic: x.ic, n: x.n, eff: x.h, on: true }]; };
// 켜 두는 일 (두 가지까지)
const PLAYER_WAYS = [
  { id: 'ses', ic: '🎚️', n: '세션 일 찾기', show: (s, t) => lv(me(s), t.inst) >= 25, no: (s, t) => `${SKILLS[t.inst].n} 25레벨부터`, h: () => '녹음 세션 의뢰가 더 자주 온다 · 스트레스 조금 ↑' },
  { id: 'song', ic: '🎼', n: '자작곡 쓰기', sk: 'compose', show: () => true, h: (s, t) => `연주 앨범에 실을 곡이 쌓인다 (지금 ${t.sq || 0}곡 · ${PL_ALB.n}곡부터 앨범) · 작곡 ↑ · 내 악기 연습 조금 ↓` },
  { id: 'vid', ic: '🎬', n: '연주 영상 올리기', show: () => true, h: () => '내 팬 ↑ · 가끔 영상이 퍼진다 · 스트레스 조금 ↑' },
  { id: 'les', ic: '🧑‍🏫', n: '레슨 하기', show: (s, t) => lv(me(s), t.inst) >= 35, no: (s, t) => `${SKILLS[t.inst].n} 35레벨부터`, h: (s, t) => `매달 ${fmtWon(plLesson(s, t))}쯤 · 내 악기 연습 조금 ↓` },
  { id: 'ct', ic: '🏆', n: '경연 준비', show: (s, t) => !!t.ct, no: () => '지원 탭에서 참가 신청을 한 뒤부터', h: (s, t) => `대회 성적 ↑${t.ct ? ` (지금 +${Math.round(t.ct.pr || 0)} · +${PL_CT.max}까지)` : ''} · 처음 보는 팀의 의뢰 ↓ · 스트레스 조금 ↑` }, // v522
  { id: 'jam', ic: '🤝', n: '합주 모임', show: () => true, h: () => '다른 연주자를 알게 된다 · 내 악기 조금 ↑ · 스트레스 ↓' },
];
function plLesson(s, t) { return Math.round(15 + lv(me(s), t.inst) * 0.7 + t.rep * 0.5 + plTier(t) * 8) * 1e4; }
function playerPicks(s, t) {
  if (s.army || t.st !== 'active') return [];
  const n = PLAYER_WAYS.filter(w => idolWayOn(t, w)).length;
  return PLAYER_WAYS.map((w, i) => {
    const can = w.show(s, t), on = idolWayOn(t, w);
    return { sw: true, on, sec: i === 0 ? `매달 꾸준히 한다 · ${IDOL_WAY_MAX}가지까지 (지금 ${n}가지)` : '', t: `${w.ic} ${w.n}`, tag: on ? (can ? '켜 둠' : `켜 둠 · 쉬는 중 (${w.no(s, t)})`) : '', h: w.h(s, t), btn: on ? '끄기' : '켜기', ok: on || (can && n < IDOL_WAY_MAX), why: !can ? w.no(s, t) : `${IDOL_WAY_MAX}가지까지만 켜 둘 수 있다 · 하나를 먼저 끈다`, run: s => idolWaySet(s, t, w, !on) };
  });
}
CAREERS.player.picks = (s, t) => playerPicks(s, t);
// 내 악기 연습에 곱하는 값 (자작곡 · 레슨에 시간을 쓴다)
function plPr(t) { return (idolWayHas(t, 'song') ? 0.85 : 1) * (idolWayHas(t, 'les') ? 0.85 : 1) * (idolWayHas(t, 'jam') ? 1.08 : 1); }
function playerWaysMonth(s, t) {
  const p = me(s), W = id => idolWayHas(t, id);
  if (W('ses')) addStress(s, 0.8);
  if (W('song')) { if (has(p, 'compose')) practice(s, p, 'compose', 0.9); t.sq = Math.min(PL_ALB.max, (t.sq || 0) + 1); if (U.chance(0.4)) t.nextRel--; }
  if (W('vid')) {
    const base = (10 + Math.sqrt(totalFans(s)) * 0.35) * U.fl(0.6, 1.4) * popSpeed(s) * myRoom(s, 'kr'); addStress(s, 0.8);
    if (U.chance(0.02 + lv(p, t.inst) / 2500)) { s.fans.kr += Math.round(base * U.fl(8, 20)); addLog(s, `올린 ${SKILLS[t.inst].n} 연주 영상이 크게 퍼졌다. ${U.pick(['"손이 안 보인다"는 댓글이 줄줄이 달렸다.', '"원곡보다 이 연주를 더 듣는다"는 댓글이 맨 위에 올랐다.', '외국어 댓글이 절반을 넘었다.'])}`, 'career'); if (typeof plioSpec === 'function') s.log[s.log.length - 1].pl = npcSeeded(`${s.me}:plv:${s.t}`, () => plioSpec({ k: 'solo', t: `${SKILLS[t.inst].n} 연주 영상`, ch: actName(s, 'player'), me: actName(s, 'player'), sc: U.clamp(lv(p, t.inst) + 12, 60, 96), rv: 1, one: 1 })); /* v520 */ } else s.fans.kr += Math.round(base);
  }
  if (W('les') && lv(p, t.inst) >= 35) { earn(s, Math.round(plLesson(s, t) * U.fl(0.85, 1.15) * coldPayM(s, 'player')), '레슨 수입', 'player'); if (has(p, 'edu')) practice(s, p, 'edu', 0.5); }
  if (W('jam')) { addStress(s, -1.5); plJam(s, t); }
  if (W('ct') && t.ct) { t.ct.pr = Math.min(PL_CT.max, (t.ct.pr || 0) + PL_CT.pr); practice(s, p, t.inst, 0.3, 1); addStress(s, 1.2); }
}
// 합주 모임: 업계 세션 연주자 가운데 내 등급에 맞는 사람을 알게 되고, 아는 연주자와 가까워진다 (세계에 실제로 있는 사람만)
function plMates(s) { return people(s, p => p.alive !== false && p.ind && (p.metJobs || []).includes('player') && INSTS.some(k => has(p, k))); }
function plJam(s, t) {
  const K = plMates(s); for (const x of K.slice(0, 4)) bond(s, x, 1);
  if (K.length >= 12 || !U.chance(0.12)) return; const x = plMeet(s, t, '합주 모임'); if (x) addLog(s, `합주 모임에서 ${x.job} ${josa(x.name, '을를')} 알게 됐다.`, 'career');
}
// 내 실력 + 20까지의 세션 연주자 한 사람을 알게 된다 (없으면 null)
function plMeet(s, t, where) {
  if (!wOn(s)) return null; msEnsure(s); if (!msOn(s)) return null;
  const v = lv(me(s), t.inst), C = []; for (const j of MS_SS) for (const id of s.w.ms[j] || []) { const r = s.w.P[id]; if (r && !s.people[id] && wcoAlive(s, id) && !milOn(s, id, r) && msLv(r, j) <= v + 20) C.push([r, j]); }
  if (!C.length) return null; const [r, j] = U.pick(C), x = msMake(s, j, r); meetAt(s, x, where, 'player'); bond(s, x, 5); return x;
}

// ═══════ v519 연주가 ② 공연 세션 · 밴드 마스터 (기획-v519.md) ═══════
// 공연 세션: 다음 달에 단독 공연을 여는 실제 가수 (venue.js vnWDue)의 연주 팀에 한 자리. 합주까지 한 달이 묶인다 (t.liveM — 그동안 다른 세션 의뢰가 없다)
// 밴드 마스터: 한 가수의 고정 연주 팀 리더 (t.bm — 두 가수까지). 그 가수의 단독 공연 · 페스티벌마다 겨루지 않고 내 자리이고, 나머지 악기를 내가 고른다. 고른 사람의 실력이 공연 평가에 들어간다
//   t.ln = { 가수: 같이 선 공연 수 } · t.bm = [{ o 가수, nm, t0, mem [악기 넷 — MS_SS 차례, 내 자리는 빈칸], n 공연 수, bad 잇달아 나쁜 평가, rs 쉬는 달 }]
const PL_LIVE = { lv: 35, fee: [120, 90, 4], n: 3, mem: 1.5, tier: 3, max: 2, bad: 2, rs: 12, no: 24, bm: 2 };
function plLiveFee(s, t, K, bm) { return Math.round((PL_LIVE.fee[0] + K * PL_LIVE.fee[1] + t.rep * PL_LIVE.fee[2]) * (bm ? PL_LIVE.bm : 1) * awMul(s, 'player') * coldPayM(s, 'player')) * 1e4; }
function plBm(t, o) { return (t.bm || []).find(b => b.o === o) || null; }
// 그 가수의 공연에 이미 서기로 했거나 답을 기다리는 제의가 있다
function plBooked(s, o) { const t = s.tracks.player; return !!plBm(t, o) || !!(t.gst && t.gst.o === o) || s.queue.some(q => q.id === 'player_live' && q.d && q.d.o === o) || s.inbox.some(m => (m.kind === 'glive' || m.kind === 'plcol') && m.d.o === o); }
function plLiveFind(s, t) {
  const i = gigInst(t.inst); if (i < 0) return null; const j = MS_SS[i], v = plLvNow(s, t) + Math.min(10, t.rep / 10), kn = gigKn(t) * stigmaMul(s), mt = vnMt(s) + 1;
  return npcSeeded(`${s.w.id}:plv:${s.me}:${s.t}`, () => {
    const L = gigTeams(s).filter(n => vnWDue(n, mt) && !plBooked(s, n.id)).map(n => { const r = msPick(s, j, msK(n)); return { n, K: msK(n), w: r && r.id }; }).filter(x => { const m = gigMem(s, t, x.n.id), a = U.chance(m <= GIG.no ? 0 : m >= 0.5 ? 1 : kn), b = U.chance(gigWinP(s, t, x, j, v)); return a && b; });
    return L.sort((a, b) => gigMem(s, t, b.n.id) - gigMem(s, t, a.n.id) || b.K - a.K)[0] || null;
  });
}
// 달마다 (music.js CAREERS.player.monthly): 공연 세션 의뢰 · 맡은 가수의 이달 공연 · 밴드 마스터 제안
function plSesMonth(s, t) {
  if (!wOn(s) || !npcOn(s)) return;
  plBmMonth(s, t); plRcAsk(s, t); plColAsk(s, t); // v520: 독주회 · 협연 제안
  playerEvMonth(s, t); // v521: 사건
  if (t.liveM >= s.t || plNextOff(s) || lv(me(s), t.inst) < PL_LIVE.lv || s.inbox.some(m => m.kind === 'glive')) return;
  const x = plLiveFind(s, t); if (!x) return; const old = gigMem(s, t, x.n.id) >= 0.5;
  sendMsg(s, 'glive', { from: `${x.n.n} 공연팀`, title: `${SKILLS[t.inst].n} 공연 세션 의뢰`, months: 1, d: { o: x.n.id, nn: x.n.n, f: x.n.f, K: x.K, inst: t.inst, old: old ? 1 : 0, fee: Math.round(plLiveFee(s, t, x.K) * (old ? 1.2 : 1) / 1e4) * 1e4 } });
}
// 다음 달 공연에 부르는 제의는 그달에만 답할 수 있다 (창을 내려 둔 채 달이 바뀌면 공연이 지나간다)
function plLateNo(s, m) { return s.t > m.at ? [{ t: '확인', no: 1, f: () => `${m.d.nn}의 공연 제안은 때를 놓쳤다.` }] : null; }
INBOX.glive = {
  ic: '🎸',
  text: (s, m) => s.t > m.at ? `${m.d.nn}의 공연 연주 팀은 이미 다 모였다.` : `${NPC_F[m.d.f] ? NPC_F[m.d.f].n : '가수'} ${josa(m.d.nn, '이가')} 다음 달에 단독 공연을 연다. 연주 팀의 ${SKILLS[m.d.inst].n} 자리를 맡아 달라는 의뢰다${m.d.old ? ' (지난번에 같이 일한 팀)' : ''}. 출연료 ${fmtWon(m.d.fee)}.\n\n한 달 동안 합주에 들어가 다른 세션은 받지 못한다.`,
  ch: (s, m) => plLateNo(s, m) || [
    { t: '맡는다', ok: s => trackOn(s, 'player') && s.tracks.player.inst === m.d.inst && !plNextOff(s) && !(s.tracks.player.liveM >= s.t), f: s => { s.tracks.player.liveM = s.t + 1; queueEv(s, 'player_live', 1, { o: m.d.o, nn: m.d.nn, K: m.d.K, fee: m.d.fee }, true); return `${m.d.nn}의 공연 연주 팀에 들어갔다. 다음 달 공연까지 합주가 이어진다.`; } },
    { t: '거절한다', no: 1, f: s => `${m.d.nn}의 공연 세션 의뢰를 거절했다.${plRegNo(s, m.d.o)}` },
  ],
};
// 이달 그 가수가 선 무대: 단독 공연 (n.vs) · 페스티벌 (s.w.ft)
function plShowNow(s, n) {
  if (!n) return ''; if (n.vs && n.vs[0] === vnMt(s)) return `${vnN(n.vs[1])} 단독 공연`;
  for (const x of festAll()) { const H = x.m === calM(s) && s.w.ft && s.w.ft[x.n], l = H && H[H.length - 1]; if (l && l[0] === calY(s) && l[1].some(e => e[0] === n.id)) return x.n; }
  return '';
}
function plLv(s, id, j) { const x = s.people[id], r = s.w.P[id], J = MS_J[j]; return x ? Math.max(0, ...[J.k, J.k2].filter(k => k && has(x, k)).map(k => lv(x, k))) : r && r.sk ? Math.max(0, ...[J.k, J.k2].filter(k => k && r.sk[k]).map(k => r.sk[k][0])) : 0; }
E({
  id: 'player_live', cat: '공연 세션', title: (s, d) => `${d.nn} 공연`, tag: 'career', keepPop: (s, d) => !!(d.off || d.first || d.g || d.end), toasts: (s, d) => d.skip || d.off ? [] : liveTs(`${d.nn} ${d.pl}`, { sc: d.g > 0 ? 85 : d.g < 0 ? 40 : 55 }),
  live: (s, d) => d.live, plio: (s, d) => d.skip || d.off || d.sc == null ? null : stageComm(s, d, 'player', `${d.nn} ${d.pl}`),
  init(s, d) {
    const t = s.tracks.player, n = npcBy(s, d.o), B = d.bm ? plBm(t, d.o) : null;
    if (!trackOn(s, 'player') || s.army || s.hiatus || s.ill || matRest(s) || d.bm && !B) { d.skip = true; if (!d.bm || n && B && plShowNow(s, n)) addLog(s, `사정이 생겨 ${d.nn}의 공연 무대에 서지 못했다.`, 'career'); return; }
    d.pl = plShowNow(s, n); if (!d.pl) { if (d.bm) d.skip = true; else d.off = true; return; }
    const p = me(s), i = gigInst(t.inst), v = plLvNow(s, t) + U.normal(0, 6) - (d.sub ? 4 : 0) /* v521: 맞춰 볼 시간이 없었다 */; if (B) plBmFix(s, t, B);
    const M = B ? B.mem.filter(Boolean).map(id => plLv(s, id, MS_SS[B.mem.indexOf(id)])) : [], q = M.length ? v * 0.5 + M.reduce((a, z) => a + z, 0) / M.length * 0.5 : v, nd = (GIG.need[d.K] || GIG.need[1]) + 3, g = d.g = q >= nd + 5 ? 1 : q < nd - 15 ? -1 : 0;
    artAct(s, 'w'); d.pay = d.fee; earn(s, d.pay, '공연 세션 출연료', 'player'); practice(s, p, t.inst, 1.5, 1); addStress(s, 4);
    t.ln = t.ln || {}; for (const k in t.ln) if (!npcBy(s, k)) delete t.ln[k]; d.first = !t.lvN; t.lvN = (t.lvN || 0) + 1; if (d.col) { d.gain = Math.round(Math.min(2e4, n.fans * 0.004) * (g > 0 ? 1.5 : g < 0 ? 0 : 0.7) * myRoom(s, 'kr')); s.fans.kr += d.gain; npcRel(s, n, g > 0 ? 6 : g < 0 ? -2 : 2); } else if (!d.gst) t.ln[d.o] = (t.ln[d.o] || 0) + 1;
    plRep(t, g > 0 ? 1.5 + d.K * 0.6 : g < 0 ? -2 : 0.7); gigMemAdd(s, t, d.o, g > 0 ? (d.sub ? 2.5 : 1.5) : g < 0 ? (d.sub ? -0.5 : -1.5) : d.sub ? 1 : 0.5); d.up = g < 0 ? '' : plAdd(s, t, g > 0 ? 2 + d.K * 0.7 : 1);
    if (B) { B.n++; B.bad = g < 0 ? (B.bad || 0) + 1 : 0; for (const id of B.mem) if (id && s.people[id]) bond(s, s.people[id], g > 0 ? 3 : 1); if (B.bad >= PL_LIVE.bad) { d.end = 1; t.bm = t.bm.filter(b => b !== B); } }
    else if (U.chance(0.35)) plMeet(s, t, `${d.nn} 공연`);
    if (g > 0 && U.chance(0.5)) { const x = gigMember(s, n, { met: `${d.nn} 공연` }); if (x) { meetAt(s, x, `${d.nn} 공연`, 'player'); bond(s, x, 6); d.mt = x.name; } }
    const sc = d.sc = g > 0 ? 80 : g < 0 ? 38 : 58; addWork(s, { type: '공연 세션', title: `${d.nn} ${d.pl}`, by: actName(s, 'player'), sc, pay: d.pay, note: `${B ? '밴드 마스터' : d.col ? '협연' : d.gst ? '객원 멤버' : `${SKILLS[t.inst].n} ${d.sub ? '대타' : '세션'}`} · ${g > 0 ? '호평' : g < 0 ? '아쉬움' : '무난'}` });
    d.live = liveStage({ k: 'player', vn: festBy(d.pl) ? 'fest' : 'hall', place: d.pl, t: '', g: d.nn, cn: d.nn, mem: [[actCall(s, 'player'), partN(t.inst)]], mi: 0, sc, key: d.first || !!d.up || !!B && B.n === 1, z: { perf: (v - 45) / 18, me: (v - 45) / 18, q: (sc - 55) / 15, fans: d.K * 0.5 - 0.8 } });
  },
  text: (s, d) => d.off ? `${d.nn}의 공연이 미뤄졌다. 연주 팀도 흩어졌다.` : `${d.nn} ${d.pl} 무대에 ${d.bm ? '밴드 마스터로' : d.col ? '협연자로' : d.gst ? '객원 멤버로' : d.sub ? '대타로' : '연주 팀으로'} 섰다. ${d.g > 0 ? evG('관객도 가수도 연주에 몸을 맡겼다.') : d.g < 0 ? evB('박자가 흔들려 가수가 몇 번이나 뒤를 돌아봤다.') : '큰 실수 없이 공연을 마쳤다.'}${d.mt ? ` 공연 뒤풀이에서 ${josa(d.mt, '과와')} 친해졌다.` : ''}\n\n출연료 ${fmtWon(d.pay)}${d.gain ? ` · 한국 팬 +${fmtFans(d.gain)}` : ''}${d.up ? `\n\n${d.up}` : ''}${d.end ? `\n\n${d.nn} 쪽에서 연주 팀을 다시 꾸리겠다고 한다. 밴드 마스터 자리가 끝났다.` : ''}`,
  ch: (s, d) => [{ t: '확인', f: () => d.off ? `${d.nn}의 공연이 미뤄져 연주 팀이 흩어졌다.` : `${d.nn} ${d.pl}에서 연주했다. ${d.g > 0 ? '반응이 아주 좋았다.' : d.g < 0 ? '연주가 아쉬웠다.' : '무난하게 마쳤다.'}` }],
});
// ── 밴드 마스터 ──
function plBmMonth(s, t) {
  for (const b of (t.bm || []).slice()) {
    const n = npcBy(s, b.o), end = w => { t.bm = t.bm.filter(z => z !== b); addLog(s, `${b.nm}의 밴드 마스터 자리가 끝났다. ${w}`, 'career'); };
    if (!n) { end('가수가 활동을 마쳤다.'); continue; } b.nm = n.n; b.rs = n.ph === 'rest' ? (b.rs || 0) + 1 : 0; if (b.rs >= PL_LIVE.rs) { end('가수가 오래 쉬고 있다.'); continue; }
    if (vnWDue(n, vnMt(s)) || festAll().some(x => x.m === calM(s))) queueEv(s, 'player_live', 0, { o: b.o, nn: n.n, K: msK(n), bm: 1, fee: plLiveFee(s, t, msK(n), 1) }, true); // 페스티벌은 차례에 들었을 때만 (player_live init)
  }
  if (plTier(t) < PL_LIVE.tier || (t.bm || []).length >= PL_LIVE.max || hasQ(s, 'player_bm')) return;
  const o = Object.keys(t.ln || {}).find(k => t.ln[k] >= PL_LIVE.n && gigMem(s, t, k) >= PL_LIVE.mem && !plBm(t, k) && !((t.bmNo || {})[k] > s.t) && npcBy(s, k) && npcBy(s, k).ph !== 'rest'); if (o && U.chance(0.3)) queueEv(s, 'player_bm', 0, { o });
}
// 고를 수 있는 연주자: 아는 연주자 (실력이 보인다) + 업계 세션 명단의 히트가 많은 사람
function plBmCand(s, i) {
  const j = MS_SS[i], ok = id => wcoAlive(s, id) && !milOn(s, id, s.w.P[id]), K = plMates(s).filter(x => ok(x.id) && plLv(s, x.id, j) >= 30).sort((a, b) => plLv(s, b.id, j) - plLv(s, a.id, j)).slice(0, 4).map(x => x.id);
  return K.concat((s.w.ms[j] || []).filter(id => !K.includes(id) && ok(id)).sort((a, b) => (s.w.P[b].sh || 0) - (s.w.P[a].sh || 0) || (a < b ? -1 : 1)).slice(0, 7 - K.length));
}
function plBmFix(s, t, b) { const my = gigInst(t.inst); b.mem = MS_SS.split('').map((j, i) => { if (i === my) return null; const id = (b.mem || [])[i]; return id && wcoAlive(s, id) && !milOn(s, id, s.w.P[id]) ? id : plBmCand(s, i)[0] || null; }); return b; }
E({
  id: 'player_bm', cat: '제안', title: '밴드 마스터 제안', tag: 'career', bg: 'waiting',
  init(s, d) { const t = s.tracks.player, n = npcBy(s, d.o); if (!trackOn(s, 'player') || !n || plBm(t, d.o)) { d.skip = true; return; } d.nn = n.n; d.n = (t.ln || {})[d.o] || 0; d.fee = plLiveFee(s, t, msK(n), 1); },
  text: (s, d) => `${d.nn} 쪽에서 앞으로의 공연을 모두 함께할 연주 팀을 맡아 달라고 한다. 지금까지 같이 선 공연은 ${d.n}번이다.\n\n연주 팀에 부를 사람은 내가 고른다. 공연마다 출연료 ${fmtWon(d.fee)}쯤.`,
  ch: (s, d) => [
    { t: '맡는다', f: s => { const t = s.tracks.player, b = plBmFix(s, t, { o: d.o, nm: d.nn, t0: s.t, mem: [], n: 0, bad: 0 }); (t.bm = t.bm || []).push(b); milestone(s, `${age(s)}세에 ${d.nn}의 밴드 마스터가 되었다.`); queueEv(s, 'player_bmsel', 0, { o: d.o }); return `${d.nn}의 밴드 마스터를 맡았다.`; } },
    { t: '사양한다', no: 1, f: s => { const t = s.tracks.player; (t.bmNo = t.bmNo || {})[d.o] = s.t + PL_LIVE.no; return `${d.nn}의 밴드 마스터 제안을 사양했다.`; } },
  ],
});
E({
  id: 'player_bmsel', cat: '밴드 마스터', title: (s, d) => `${d.nn || ''} 연주 팀`, tag: 'career',
  init(s, d) { const b = plBm(s.tracks.player, d.o); if (!b) { d.skip = true; return; } plBmFix(s, s.tracks.player, b); d.nn = b.nm; },
  text: () => '',
  form: (s, d) => { const t = s.tracks.player, b = plBm(t, d.o), F = []; if (!b) return F; MS_SS.split('').forEach((j, i) => { if (i === gigInst(t.inst)) return; F.push({ type: 'head', label: SKILLS[MS_J[j].k].n }); const C = plBmCand(s, i); for (const id of (C.includes(b.mem[i]) || !b.mem[i] ? C : [b.mem[i]].concat(C))) { const r = s.w.P[id], x = s.people[id]; F.push({ k: 'b' + i, type: 'radio', v: id, on: b.mem[i] === id, label: x ? x.name : r.n, sub: [x ? `${Math.floor(plLv(s, id, j))}레벨` : '', r && r.sc ? `참여곡 ${r.sc}` : '', r && r.sh ? `히트 ${r.sh}` : ''].filter(Boolean).join(' · ') }); } }); return F; },
  submitT: () => '이대로 꾸린다',
  submit(s, d, v) {
    const t = s.tracks.player, b = plBm(t, d.o); if (!b) return { log: '' };
    MS_SS.split('').forEach((j, i) => { const id = v['b' + i]; if (!id || i === gigInst(t.inst) || !s.w.P[id]) return; b.mem[i] = id; if (!s.people[id] && s.w.P[id].sj) { const x = msMake(s, j, s.w.P[id]); meetAt(s, x, `${b.nm} 연주 팀`, 'player'); } });
    return { log: `${b.nm}의 연주 팀을 정했다. ${b.mem.filter(Boolean).map(id => (s.people[id] || {}).name || s.w.P[id].n).join(' · ')}` };
  },
});
// 직업 창 '관리' 탭: 연주 팀 바꾸기 · 그만두기
function plBmActs(s, t) { return [].concat(...(t.bm || []).map(b => [{ t: `${b.nm} 연주 팀 바꾸기`, ok: true, run: s => { fireEvent(s, 'player_bmsel', { o: b.o }); return ''; } }, { t: `${b.nm} 밴드 마스터 그만두기`, ok: true, danger: true, confirm: `정말 ${b.nm}의 밴드 마스터를 그만둘까?`, run: s => { t.bm = t.bm.filter(z => z !== b); (t.bmNo = t.bmNo || {})[b.o] = s.t + PL_LIVE.no; gigMemAdd(s, t, b.o, -1); return `${b.nm}의 밴드 마스터를 그만뒀다.`; } }])); }
function plRegular(s, t) { return Object.keys(t.gm || {}).map(o => [npcBy(s, o), gigMem(s, t, o)]).filter(e => e[0] && e[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0].n); }

// ═══════ v520 연주가 ③ 연주 앨범 · 독주회 · 협연 (기획-v520.md) ═══════
// 연주 앨범: '자작곡 쓰기'로 쌓은 곡 (t.sq)이 여섯 곡이 되고 앞 앨범에서 어느 만큼 지나면 나온다 (music.js CAREERS.player.monthly). 더 쌓여 있었으면 그만큼 골라 담아 완성도가 오른다
// 독주회: 다섯 악기 모두. '지원' 탭에서 내 돈으로 공연장을 빌리거나 (venue.js live_hall), 공연장이 먼저 부른다 (INBOX.recital). 둘 다 세계에 실제로 있는 공연장 · 다음 달 무대 (player_rcres)
// 협연: 다음 달에 단독 공연을 여는 실제 가수 · 밴드가 나를 무대에 부른다 (INBOX.plcol → player_live, d.col)
const PL_ALB = { n: 6, max: 12, q: 1 }, PL_RC = { lv: 45, gap: 6, tk: 50000, rate: 0.03, inv: 50 };
const PL_TITLES = {
  guitar: ['여섯 줄의 계절', '나일론', '첫 번째 튜닝', '울림통', '창가의 아르페지오', '낡은 기타 케이스', '슬라이드', '카포 둘'],
  bass: ['낮은 곳에서', '네 줄', '바닥의 노래', '저음의 온도', '그루브 노트', '밤의 베이스라인', '뒤에서 걷기', '루트'],
  piano: ['피아노 소품집', '흰 건반 검은 건반', '조용한 방', '페달을 밟으면', '손끝의 기록', '오후의 왈츠', '겨울 소나타', '이별 즉흥곡'],
  keyboard: ['새벽의 신시사이저', '회로의 꿈', '건반 일기', '빨간 불빛', '리버브', '도시의 패드', '전원을 켜면', '여든여덟 개의 밤'],
  drum: ['리듬 노트', '심장 박자', '스틱과 브러시', '네 박자의 하루', '하이햇', '비 오는 날의 스네어', '고스트 노트', '첫 박'],
};
function plTitle(t) { const L = PL_TITLES[t.inst] || PL_TITLES.piano, U0 = t.tt = t.tt || [], F = L.filter(x => !U0.includes(x)), x = F.length ? U.pick(F) : `${U.pick(L)} ${t.rel + 1}`; U0.push(x); if (U0.length > 24) U0.shift(); return x; }
function plDemand(s, t) { return totalFans(s) * PL_RC.rate * (0.6 + jpop(s, 'player') / 100 * 0.8) + t.rep * 1.5 + 20; }
function plRcWhy(s) {
  const t = s.tracks.player; if (!trackOn(s, 'player')) return '연주가로 활동할 때';
  if (lv(me(s), t.inst) < PL_RC.lv) return `${SKILLS[t.inst].n} ${PL_RC.lv}레벨부터`; if (!t.rel) return '연주 앨범을 한 장 낸 뒤부터';
  if (stageOff(s) || s.ill) return '쉬는 동안에는 열 수 없다'; if (plNextOff(s)) return '다음 달은 군사교육'; if (hasQ(s, 'player_rcres')) return '준비 중인 독주회가 있다'; if (t.liveM >= s.t) return '공연 합주 중'; if (t.rcT > s.t) return `${t.rcT - s.t}개월 뒤부터`; return '';
}
ACT_APPLY.push({
  id: 'player_rc', noAuto: true /* 창을 여는 지원 */, cat: 'music', n: '독주회 열기', ic: '🎼', show: s => trackOn(s, 'player'),
  h: s => `예상 관객 ${Math.round(plDemand(s, s.tracks.player) / 10) * 10}명 · 공연장을 빌려 다음 달에 연다`,
  ok: s => !plRcWhy(s), why: s => plRcWhy(s), run: s => { fireEvent(s, 'player_rcbook', {}); return ''; },
});
E({
  id: 'player_rcbook', cat: '독주회', title: '독주회를 열까?', tag: 'career', cond: s => trackOn(s, 'player'),
  init(s, d) { d.dm = Math.round(plDemand(s, s.tracks.player)); },
  text: (s, d) => `${SKILLS[s.tracks.player.inst].n} 독주회를 연다. 연주 앨범 ${s.tracks.player.rel}장, 팬 ${fmtFans(totalFans(s))}.\n\n대관과 무대 비용은 내 돈으로 먼저 낸다.`,
  ch(s, d) {
    let v0 = 0; SOLO_VENUE.forEach((V, i) => { if (V.seat <= d.dm * 1.15) v0 = i; });
    return [v0 - 1, v0, v0 + 1].filter(i => i >= 0 && i < SOLO_VENUE.length).map(i => { const V = SOLO_VENUE[i], cost = vnCostR(s, 'so', i)[0]; return { t: `${V.n} (${V.seat.toLocaleString()}석)`, h: `${vnFillT(d.dm / V.seat)} · 비용 ${vnCostT(s, 'so', i)}${livePayShort(s, cost, 'player')}`, ok: s => jobMoney(s, 'player') >= cost, f: s => vnL(s, 'so', i).length ? vnGoHall(s, { j: 'player', v: i, dm: d.dm }) : plRcBook(s, i, null) }; })
      .concat([{ t: '이번엔 열지 않는다', no: 1, f: () => '독주회는 다음으로 미뤘다.' }]);
  },
});
function plRcBook(s, i, hid) { const t = s.tracks.player, cost = vnCost(s, 'so', i, hid); jobPay(s, cost, '독주회 대관 · 무대', 'player'); t.rcT = s.t + PL_RC.gap; queueEv(s, 'player_rcres', 1, { v: i, hid, cost }, true); return `${vnNm(hid, SOLO_VENUE[i])}에서 독주회를 열기로 했다. 다음 달에 무대에 선다.`; }
function plRcBack(s, d) { if (!d.cost) return; const co = ownCo(s, 'player'); if (co) coIn(co, d.cost, '독주회 대관비 환불', ownCoF(s, 'player')); else { addMoney(s, d.cost, '독주회 대관비 환불'); txCost(s, -d.cost, 'player'); } d.back = d.cost; d.cost = 0; }
// 공연장이 먼저 부른다: 등급이 높을수록 자주 · 큰 곳에서
function plRcAsk(s, t) {
  const l = lv(me(s), t.inst), k = plTier(t); if (l < PL_RC.inv || plNextOff(s) || hasQ(s, 'player_rcres') || s.inbox.some(m => m.kind === 'recital') || !U.chance((0.008 + k * 0.006) * stigmaMul(s))) return; // 업계 냉대는 sendMsg가
  const v = Math.min(3, Math.floor(k / 2)), L = vnL(s, 'so', v); if (!L.length) return; const hid = U.pick(L);
  sendMsg(s, 'recital', { from: vnN(hid), title: '독주회 제안', months: 3, d: { hid, v, fee: Math.round((200 + l * 6 + k * 120) * awMul(s, 'player') * coldPayM(s, 'player')) * 1e4 } });
}
INBOX.recital = {
  ic: '🎼',
  text: (s, m) => `「${m.from}」에서 ${trackOn(s, 'player') ? SKILLS[s.tracks.player.inst].n + ' ' : ''}독주회를 열어 보자고 한다. 대관과 무대는 공연장이 맡고 출연료는 ${fmtWon(m.d.fee)}이다.`,
  ch: (s, m) => [
    { t: '연다', ok: s => trackOn(s, 'player') && !plNextOff(s) && !hasQ(s, 'player_rcres'), f: s => { queueEv(s, 'player_rcres', 1, { v: m.d.v != null ? m.d.v : 1, hid: m.d.hid || null, inv: 1, fee: m.d.fee }, true); return `「${m.from}」에서 독주회를 열기로 했다. 다음 달에 무대에 선다.`; } },
    { t: '거절한다', no: 1, f: () => '독주회 제안을 거절했다.' },
  ],
};
E({
  id: 'player_rcres', cat: '독주회', title: '독주회', tag: 'career', keepPop: true, toasts: (s, d) => d.skip ? [] : liveTs('독주회', d), plio: (s, d) => d.skip ? null : stageComm(s, d, 'player', `${actName(s, 'player')} 독주회`),
  live: (s, d) => d.live,
  init(s, d) {
    const t = s.tracks.player; if (!trackOn(s, 'player') || stageOff(s) || s.ill) { d.skip = true; plRcBack(s, d); addLog(s, `잡아 둔 독주회가 취소됐다.${d.back ? ' 대관비는 돌려받았다.' : ''}`, 'career'); return; }
    const p = me(s), v = SOLO_VENUE[d.v] ? d.v : 0, V = SOLO_VENUE[v], l = plLvNow(s, t); vnMove(s, d, v); d.vn = vnNm(d.hid, V); d.seat = V.seat;
    d.sold = Math.max(1, Math.round(Math.min(V.seat, plDemand(s, t) * (d.inv ? 1.3 : 1) * vnAM(s, d.hid) * U.fl(0.85, 1.15)))); d.fill = d.sold / V.seat; vnShow(s, d.hid, actName(s, 'player'), d.sold, V.seat);
    d.heat = Math.round(U.clamp(10 + l + (d.fill - 0.75) * 20 + (p.tal.star - 50) * 0.06 - (s.stress >= 70 ? 5 : 0) + U.normal(0, 7), 5, 100));
    d.pay = d.inv ? d.fee : Math.round(d.sold * PL_RC.tk * 0.9 * coldPayM(s, 'player')); if (d.pay > 0) earn(s, d.pay, d.inv ? '독주회 출연료' : '독주회 표값', 'player'); d.net = d.pay - (d.cost || 0);
    d.gain = Math.round(Math.max(0, d.sold * (d.heat - 50) / 45 + (d.heat >= 67 ? 200 : 0)) * myRoom(s, 'kr')); s.fans.kr += d.gain; d.pop = jpopAdd(s, 'player', d.fill < 0.5 ? -1.5 : d.heat >= 82 ? U.fl(2, 4) : d.heat >= 67 ? U.fl(1, 2) : d.heat >= 52 ? 0.5 : -0.5);
    artAct(s, 'own'); practice(s, p, t.inst, 3, 1); addStress(s, d.fill < 0.5 ? 14 : 5); t.rcN = (t.rcN || 0) + 1;
    plRep(t, d.heat >= 82 ? 6 : d.heat >= 67 ? 4 : d.heat >= 52 ? 1 : -1); d.up = plAdd(s, t, d.heat >= 82 ? 6 : d.heat >= 67 ? 4.5 : d.heat >= 52 ? 2 : 0.5);
    addWork(s, { type: '독주회', title: d.vn, by: actName(s, 'player'), sc: d.heat, pay: d.pay, note: `관객 ${d.sold.toLocaleString()}명 · ${soloHeatW(d.heat)}` }); if (t.rcN === 1) milestone(s, `${age(s)}세에 ${d.vn}에서 첫 독주회를 열었다.`);
    d.live = liveStage({ k: 'player', vn: 'hall', place: d.vn, t: '', g: actName(s, 'player'), cn: actCall(s, 'player'), mem: [[actCall(s, 'player'), partN(t.inst)]], mi: 0, sc: d.heat, key: true, z: { perf: (l - 45) / 18, me: (l - 45) / 18, q: (d.heat - 55) / 15, fans: (d.fill - 0.6) * 3 } });
  },
  text: (s, d) => `${d.mv ? `${josa(d.mv, '이가')} 문을 닫아 ` : ''}${d.vn}에서 독주회를 열었다. ${d.heat >= 82 ? evG('마지막 음이 사라지자 객석이 모두 일어섰다.') : d.heat >= 67 ? evG('앙코르를 청하는 박수가 오래 이어졌다.') : d.heat >= 52 ? '준비한 곡을 무사히 마쳤다.' : evB('기침 소리와 빈 의자가 자꾸 눈에 들어왔다.')}\n\n관객 ${d.sold.toLocaleString()}명 / ${d.seat.toLocaleString()}석 · 한국 팬 +${fmtFans(d.gain)}\n${d.inv ? `출연료 ${fmtWon(d.pay)}` : `표값 ${fmtWon(d.pay)} · 비용을 빼고 ${d.net < 0 ? '−' : ''}${fmtWon(Math.abs(d.net))}`}${d.up ? `\n\n${d.up}` : ''}`,
  ch: (s, d) => [{ t: '확인', f: () => `${d.vn}에서 독주회를 열었다. ${soloHeatW(d.heat)}.` }],
});
// 협연: 다음 달 단독 공연을 여는, 나와 이름값이 비슷한 가수 · 밴드 (직접 연주하는 팀도)
function plColAsk(s, t) {
  const k = plTier(t); if (k < 2 || t.liveM >= s.t || plNextOff(s) || !npcOn(s) || s.inbox.some(m => m.kind === 'plcol') || !U.chance((0.01 + k * 0.008) * stigmaMul(s))) return;
  const mt = vnMt(s) + 1, L = npcNear(s, 'solo').concat(npcNear(s, 'band')).filter(n => n.rk !== 'rival' && vnWDue(n, mt) && !plBooked(s, n.id) && gigMem(s, t, n.id) > GIG.no); if (!L.length) return;
  const n = U.wpick(L, x => 1 + (x.kn ? 2 : 0) + Math.max(0, gigMem(s, t, x.id))); npcKnow(n); sendMsg(s, 'plcol', { from: n.n, title: '협연 제안', months: 1, d: { o: n.id, nn: n.n, f: n.f, K: msK(n), fee: Math.round(plLiveFee(s, t, msK(n)) * 1.5 / 1e4) * 1e4 } });
}
INBOX.plcol = {
  ic: '🎻',
  text: (s, m) => s.t > m.at ? `${m.d.nn}의 공연은 이미 준비가 끝났다.` : `${NPC_F[m.d.f] ? NPC_F[m.d.f].n : '가수'} ${josa(m.d.nn, '이가')} 다음 달 단독 공연에서 협연을 하자고 한다. 내 이름을 걸고 두 곡을 함께 연주한다. 출연료 ${fmtWon(m.d.fee)}.`,
  ch: (s, m) => plLateNo(s, m) || [
    { t: '함께한다', ok: s => trackOn(s, 'player') && !plNextOff(s), f: s => { queueEv(s, 'player_live', 1, { o: m.d.o, nn: m.d.nn, K: m.d.K, fee: m.d.fee, col: 1 }, true); return `${m.d.nn}의 단독 공연에서 협연하기로 했다.`; } },
    { t: '거절한다', no: 1, f: () => `${m.d.nn}의 협연 제안을 거절했다.` },
  ],
};

// ═══════ v521 연주가 ④ 사건 (기획-v521.md) ═══════
// 이어지는 줄기 — 단골 가수 (t.reg = { o, nm, ag, x 만난 멤버, t0, rs 쉬는 중, cut 보수를 낮춘 달까지 }): 같이 한 일이 좋았던 팀이 다음에도 맡아 달라고 한다 (player_reg) → 회사를 옮기면 (player_regag) · 쉬면 (player_regrest) 갈림길 → 밴드 마스터 제안 (player_bm)에서 끝난다. 약속한 팀의 일을 거절하면 기억이 나빠진다
// 한 번짜리: 손 부상 · 당일 대타 · 악기 회사의 후원 · 밴드의 객원 멤버 (멤버가 군 복무 중인 실제 밴드의 빈자리) · 실용음악과 특강 · 같은 악기의 라이벌 (업계 세션 명단의 실제 사람)
const PL_EV = { reg: [0.25, 0], sub: [0.05, 14], spon: [0.02, 24], gst: [0.08, 18], lec: [0.015, 24], rv: [0.02, 60] };
const PL_BRAND = { guitar: ['한울기타', '새벽현악기'], bass: ['저음공방', '한울기타'], piano: ['온음피아노', '백단피아노'], keyboard: ['파형전자악기', '온음피아노'], drum: ['두드림드럼', '백단타악기'] };
function plEvOK(s, t, k) { return !((t.ecd || {})[k] > s.t) && U.chance(PL_EV[k][0]); }
function plEvCd(s, t, k) { (t.ecd = t.ecd || {})[k] = s.t + PL_EV[k][1]; }
function plAgN(a) { return a && AG[a] ? AG[a].n : a || ''; }
const PL_EVS = ['player_hand', 'player_sub', 'player_spon', 'player_gst', 'player_lec', 'player_rv', 'player_rv2', 'player_reg'];
function playerEvMonth(s, t) {
  plSponMonth(s, t); plLecMonth(s, t); plGstMonth(s, t); plRegMonth(s, t);
  if (stageOff(s) || s.ill || PL_EVS.some(id => hasQ(s, id))) return;
  const k = plTier(t), l = lv(me(s), t.inst), q = (id, d, e) => { plEvCd(s, t, e); queueEv(s, id, 0, d || {}); };
  if (U.chance(0.003 + 0.018 * Math.pow((s.stress || 0) / 100, 2) + (idolWayHas(t, 'ses') ? 0.002 : 0))) { queueEv(s, 'player_hand', 0, {}); return; }
  if (!t.reg && plEvOK(s, t, 'reg')) { const o = Object.keys(t.gm || {}).find(x => gigMem(s, t, x) >= 1.5 && !plBm(t, x) && !((t.regNo || {})[x] > s.t) && npcBy(s, x) && npcBy(s, x).ph !== 'rest' && gigMemL(s, npcBy(s, x)).length); if (o) { queueEv(s, 'player_reg', 0, { o }); return; } }
  if (k >= 3 && !t.spon && (s.stigma || 0) < 20 && plEvOK(s, t, 'spon')) { q('player_spon', {}, 'spon'); return; }
  if (k >= 1 && !t.gst && plEvOK(s, t, 'gst')) { const L = plGstL(s, t); if (L.length) { const [n, id] = U.pick(L); q('player_gst', { o: n.id, id }, 'gst'); return; } }
  if (k >= 3 && !t.lec && plEvOK(s, t, 'lec')) { q('player_lec', { u: uniOf(k >= 5 ? 3 : k >= 4 ? 2 : 1).n }, 'lec'); return; }
  if (k >= 1 && !t.rv && plEvOK(s, t, 'rv')) { const R = plRivalL(s, t); if (R.length) { const [n, id] = U.pick(R); q('player_rv', { o: n.id, id }, 'rv'); return; } }
  if (t.rv && !t.rv.e && s.t - t.rv.t >= 10 && U.chance(0.15)) queueEv(s, 'player_rv2', 0, {});
}
// 당일 대타: 이달 실제로 열린 공연 · 페스티벌에서 (gig.js gigLate — 그달 공연이 정해진 뒤)
function plSubMonth(s, t) {
  if (t.st !== 'active' || stageOff(s) || s.ill || t.liveM >= s.t || plTier(t) < 1 || PL_EVS.some(id => hasQ(s, id)) || !plEvOK(s, t, 'sub')) return;
  const l = plLvNow(s, t), x = U.pick(gigSlots(s, 'live').filter(z => !plBooked(s, z.n.id) && gigMem(s, t, z.n.id) > GIG.no && l >= (GIG.need[z.K] || 53) - 12)); if (x) { plEvCd(s, t, 'sub'); queueEv(s, 'player_sub', 0, { o: x.n.id, pl: x.pl, K: x.K }); }
}
// ── 단골 가수 ──
function plRegMonth(s, t) {
  const r = t.reg; if (!r) return; const n = npcBy(s, r.o), x = s.people[r.x];
  if (!n) { t.reg = null; addLog(s, `단골 가수 ${josa(r.nm, '이가')} 활동을 마쳤다.${x && x.alive !== false ? ` ${josa(x.name, '이가')} 그동안 고마웠다고 연락해 왔다.` : ''}`, 'career'); if (x && x.alive !== false) bond(s, x, 4); return; }
  if (plBm(t, r.o)) { t.reg = null; return; } r.nm = n.n;
  if (n.ag !== r.ag && !hasQ(s, 'player_regag')) { queueEv(s, 'player_regag', 0, { o: r.o, a: r.ag, b: n.ag }); r.ag = n.ag; return; }
  if (n.ph === 'rest' && !r.rs) { r.rs = 1; queueEv(s, 'player_regrest', 0, { o: r.o }); } else if (n.ph !== 'rest' && r.rs) { r.rs = 0; gigMemAdd(s, t, r.o, 0.5); addLog(s, `${josa(n.n, '이가')} 다시 활동을 시작하며 가장 먼저 나에게 연락했다.`, 'career'); }
}
// 약속한 팀의 일을 거절했다 (gig.js INBOX.session · INBOX.glive)
function plRegNo(s, o) { const t = s.tracks.player; if (!t || !t.reg || t.reg.o !== o || plNextOff(s) /* 할 수 없어서 거절한 것 */) return ''; gigMemAdd(s, t, o, -1); if (gigMem(s, t, o) < 0.5) { t.reg = null; return ' 다음에도 맡겠다던 약속을 지키지 못했다. 그 뒤로 연락이 뜸해졌다.'; } return ' 다음에도 맡겠다던 약속이 있었던 만큼 서운해하는 눈치다.'; }
E({
  id: 'player_reg', cat: '단골', title: (s, d) => `${d.nn || ''}의 저녁 초대`, tag: 'career', bg: 'waiting',
  init(s, d) { const t = s.tracks.player, n = npcBy(s, d.o), x = n && trackOn(s, 'player') ? gigMember(s, n, { met: `${n.n} 세션` }) : null; if (!x || t.reg) { d.skip = true; return; } meetAt(s, x, `${n.n} 세션`, 'player'); d.nn = n.n; d.x = x.id; d.tm = n.f !== 'solo'; },
  text: (s, d) => `일이 끝나고 ${d.tm ? `${d.nn}의 ${josa(s.people[d.x].name, '이가')}` : josa(d.nn, '이가')} 저녁을 사겠다며 붙잡았다. "이번에 ${SKILLS[s.tracks.player.inst].n} 소리가 제일 좋았어요. 다음 앨범도, 그다음도 맡아 줄래요?"`,
  ch: (s, d) => [
    { t: '맡겠다고 약속한다', h: '이 팀의 일이 먼저 온다 · 거절하면 사이가 나빠진다', f: s => { const t = s.tracks.player, n = npcBy(s, d.o); t.reg = { o: d.o, nm: d.nn, ag: n.ag, x: d.x, t0: s.t }; gigMemAdd(s, t, d.o, 1); bond(s, s.people[d.x], 8); return `${d.nn}의 다음 앨범도 맡기로 약속했다.`; } },
    { t: '일정을 봐야 한다고 답한다', no: 1, f: s => { const t = s.tracks.player; (t.regNo = t.regNo || {})[d.o] = s.t + 18; bond(s, s.people[d.x], 2); return `${d.nn}에게 확답을 미뤘다.`; } },
  ],
});
function plRegP(s, t, o) { return U.clamp(0.25 + gigMem(s, t, o) * 0.1 + plTier(t) * 0.07, 0.1, 0.92); }
E({
  id: 'player_regag', cat: '단골', title: (s, d) => `${d.nn || ''}의 이적`, tag: 'career', bg: 'meeting',
  init(s, d) { const t = s.tracks.player, n = npcBy(s, d.o); if (!trackOn(s, 'player') || !t.reg || !n) { d.skip = true; return; } d.nn = n.n; if (d.b === '소속 없음') d.b = ''; },
  text: (s, d) => `${josa(d.nn, '이가')} ${d.b ? `${josa(plAgN(d.b), '으로')} 회사를 옮겼다` : '회사에서 나왔다'}. ${d.b ? '새 회사는 늘 부르던 연주자들이 따로 있다고 한다.' : '당분간 제작비를 아껴야 한다고 한다.'} 앞으로도 나와 일하고 싶은데 사정이 쉽지 않다는 연락이다.`,
  ch: (s, d) => { const t = s.tracks.player, p = plRegP(s, t, d.o); return [
    { t: d.b ? '나를 추천해 달라고 한다' : '계속 불러 달라고 한다', h: `받아들여질 가능성 ${fmtPct(p)}`, f: s => { if (U.chance(p)) { gigMemAdd(s, t, d.o, 1); return d.b ? `${d.nn}의 추천으로 앞으로도 같이 일하게 됐다.` : `${josa(d.nn, '과와')} 앞으로도 같이 일하기로 했다.`; } gigMemAdd(s, t, d.o, -1); t.reg = null; return `${d.b ? '회사는 늘 쓰던 연주자를 고집했다.' : '제작비가 모자라 연주자를 따로 부르지 못하게 됐다고 한다.'} ${josa(d.nn, '과와')}의 일은 여기서 끊겼다.`; } },
    { t: '보수를 낮춰서라도 함께한다', h: '한 해 동안 이 팀의 녹음 보수가 30% 적다', f: s => { t.reg.cut = s.t + 12; gigMemAdd(s, t, d.o, 0.5); return `보수를 낮추고 ${josa(d.nn, '과와')} 계속 일하기로 했다.`; } },
    { t: '여기까지 하자고 한다', no: 1, f: s => { t.reg = null; gigMemAdd(s, t, d.o, -0.5); return `${josa(d.nn, '과와')} 좋게 헤어졌다.`; } },
  ]; },
});
E({
  id: 'player_regrest', cat: '단골', title: (s, d) => `${d.nn || ''}의 긴 휴식`, tag: 'career', bg: 'jamroom',
  init(s, d) { const t = s.tracks.player, n = npcBy(s, d.o); if (!trackOn(s, 'player') || !t.reg || !n) { d.skip = true; return; } let x = s.people[t.reg.x]; if (!x || !wcoAlive(s, x.id) || milOn(s, x.id, s.w.P[x.id])) { x = n.f === 'solo' ? null : gigMember(s, n, { met: `${n.n} 합주실` }); /* 만나던 사람이 군 복무 중이거나 세상을 떠났으면 그 팀의 다른 멤버 */ if (x) { meetAt(s, x, `${n.n} 합주실`, 'player'); t.reg.x = x.id; } } if (!x) { d.skip = true; return; } d.nn = n.n; d.x = x.id; },
  text: (s, d) => `${josa(d.nn, '이가')} 당분간 활동을 쉰다. ${josa(s.people[d.x].name, '이가')} 합주실 앞에서 기다리고 있었다. "일은 없지만, 가끔 같이 연주나 할래요?"`,
  ch: (s, d) => [
    { t: '가끔 만나 합주한다', h: '사이가 가까워진다 · 내 악기 조금 ↑', f: s => { const t = s.tracks.player; bond(s, s.people[d.x], 10); gigMemAdd(s, t, d.o, 1); practice(s, me(s), t.inst, 2, 1); return `쉬는 동안에도 ${josa(s.people[d.x].name, '과와')} 가끔 만나 합주했다.`; } },
    { t: '푹 쉬라고 한다', no: 1, f: s => { bond(s, s.people[d.x], 2); return `${d.nn}에게 푹 쉬고 오라고 했다.`; } },
  ],
});
// ── 손 부상 ──
E({
  id: 'player_hand', cat: '건강', title: '손목의 통증', tag: 'career',
  init(s, d) { if (!trackOn(s, 'player') || s.ill) d.skip = true; },
  text: s => `며칠 전부터 ${{ drum: '스틱을 쥘', piano: '건반을 누를', keyboard: '건반을 누를' }[s.tracks.player.inst] || '줄을 누를'} 때마다 손목이 시큰거린다. 병원에서는 두 달은 쉬어야 한다고 한다.`,
  ch: () => [
    { t: '두 달 쉰다', h: `${fmtWon(60e4)} · 두 달 동안 한 칸이 치료로 고정된다 · 공연을 쉰다`, f: s => { addMoney(s, -60e4, '손목 치료'); s.ill = { n: '손목 부상', left: 2, rest: true }; return '연주를 쉬고 치료를 받기로 했다.'; } },
    { t: '보호대를 차고 계속한다', h: '더 크게 다칠 수 있다', f: s => { if (!U.chance(0.45)) { addStress(s, 5); return '통증을 참으며 버텼다. 다행히 조금씩 가라앉았다.'; } const t = s.tracks.player; s.ill = { n: '손목 힘줄 파열', left: 6, rest: true }; t.rep = Math.max(0, t.rep - 3); return '무리하다 힘줄이 찢어졌다. 여섯 달을 쉬어야 한다.'; } },
  ],
});
// ── 당일 대타 ──
E({
  id: 'player_sub', cat: '공연 세션', title: '공연 세 시간 전', tag: 'career', bg: 'waiting',
  init(s, d) { const t = s.tracks.player, n = npcBy(s, d.o); if (!trackOn(s, 'player') || !n || stageOff(s) || s.ill) { d.skip = true; return; } d.nn = n.n; d.fee = Math.round(plLiveFee(s, t, d.K) * 1.5 / 1e4) * 1e4; },
  text: (s, d) => `오늘 저녁 ${d.nn}의 ${d.pl}에 서기로 한 ${SKILLS[s.tracks.player.inst].n} 연주자가 병원에 실려 갔다. 공연까지 세 시간, 지금 와 줄 수 있느냐는 전화다. 출연료 ${fmtWon(d.fee)}.`,
  ch: (s, d) => [
    { t: '악기를 챙겨 나간다', h: '맞춰 볼 시간이 없다 · 잘하면 오래 기억한다', f: s => { queueEv(s, 'player_live', 0, { o: d.o, nn: d.nn, K: d.K, fee: d.fee, sub: 1 }, true); return `${d.nn}의 공연장으로 달려갔다.`; } },
    { t: '오늘은 어렵다고 한다', no: 1, f: () => `${d.nn}의 대타 부탁을 거절했다.` },
  ],
});
// ── 악기 회사의 후원 ──
function plSponMonth(s, t) { const e = t.spon; if (!e) return; if (s.hiatus || (s.stigma || 0) >= 30) { t.spon = null; addLog(s, `${josa(e.n, '이가')} 후원을 끊었다.`, 'career'); return; } earn(s, Math.round(e.v * coldPayM(s, 'player')), '악기 후원금', 'player'); if (--e.m <= 0) { t.spon = null; addLog(s, `${josa(e.n, '과와')}의 후원 계약이 끝났다.`, 'career'); } }
E({
  id: 'player_spon', cat: '제안', title: '악기 회사의 전화', tag: 'career', bg: 'meeting',
  init(s, d) { const t = s.tracks.player; if (!trackOn(s, 'player') || t.spon) { d.skip = true; return; } d.n = U.pick(PL_BRAND[t.inst] || PL_BRAND.guitar); d.v = Math.round((20 + plTier(t) * 25 + t.rep * 0.6) * awMul(s, 'player')) * 1e4; },
  text: (s, d) => `${josa(d.n, '이가')} 새 ${josa(SKILLS[s.tracks.player.inst].n, '을를')} 내놓으며 한 해 동안 써 줄 연주자를 찾는다. 무대마다 그 악기를 쓰면 다달이 ${josa(fmtWon(d.v), '을를')} 준다고 한다.`,
  ch: (s, d) => [
    { t: '계약한다', h: `한 해 동안 매달 ${fmtWon(d.v)} · 논란이 생기면 끊긴다`, f: s => { s.tracks.player.spon = { n: d.n, v: d.v, m: 12 }; return `${josa(d.n, '과와')} 한 해 후원 계약을 맺었다.`; } },
    { t: '쓰던 악기를 지킨다', no: 1, h: '스트레스 ↓', f: s => { addStress(s, -4); return '손에 익은 악기를 계속 쓰기로 했다.'; } },
  ],
});
// ── 밴드의 객원 멤버: 내 악기를 맡은 멤버가 군 복무 중인데 활동을 이어 가는 실제 밴드 ──
function plGstL(s, t) { const l = lv(me(s), t.inst), out = []; for (const n of npcList(s, 'band')) { if (!n.mo || !n.mo.length || n.ph === 'rest' || Math.abs((n.pop || 0) - (s.fame || 0)) > 45) continue; for (const id of n.mo) { const r = s.w.P[id]; if (r && (r.pt === t.inst || r.pt === 'keyboard' && t.inst === 'piano') && l >= 40) out.push([n, id]); } } return out; }
function plGstMonth(s, t) {
  const g = t.gst; if (!g) return; const n = npcBy(s, g.o), back = n && !(n.mo || []).includes(g.id);
  if (!n || back || n.ph === 'rest') { t.gst = null; if (n) gigMemAdd(s, t, g.o, 1); addLog(s, back ? `${josa(g.mn, '이가')} 전역해 「${g.nm}」에 돌아왔다. 객원 멤버로 함께한 ${g.m}개월이 끝났다.` : `「${g.nm}」의 객원 멤버 활동이 끝났다.`, 'career'); return; }
  if (stageOff(s) || s.ill) return; g.m++; earn(s, Math.round(g.v * coldPayM(s, 'player')), '객원 멤버 출연료', 'player'); s.fans.kr += Math.round(Math.min(3000, n.fans * 0.0015) * myRoom(s, 'kr')); practice(s, me(s), t.inst, 0.6, 1); addStress(s, 1);
  if (vnWDue(n, vnMt(s))) queueEv(s, 'player_live', 0, { o: g.o, nn: n.n, K: msK(n), fee: plLiveFee(s, t, msK(n)), gst: 1 }, true);
}
E({
  id: 'player_gst', cat: '제안', title: (s, d) => `「${d.nn || ''}」의 빈자리`, tag: 'career', bg: 'jamroom',
  init(s, d) { const t = s.tracks.player, n = npcBy(s, d.o), r = s.w && s.w.P[d.id]; if (!trackOn(s, 'player') || !n || !r || t.gst || !(n.mo || []).includes(d.id)) { d.skip = true; return; } d.nn = n.n; d.mn = r.n; d.v = Math.round((60 + Math.min(700, Math.sqrt(n.fans) * 0.9)) * awMul(s, 'player')) * 1e4; const x = gigMember(s, n, { met: `「${n.n}」 합주실`, ok: z => z.id !== d.id && !(n.mo || []).includes(z.id) }); if (x) { meetAt(s, x, `「${n.n}」 합주실`, 'player'); d.x = x.id; } },
  text: (s, d) => `밴드 「${d.nn}」의 ${SKILLS[s.tracks.player.inst].n} ${josa(d.mn, '이가')} 군 복무 중이다.${d.x ? ` ${josa(s.people[d.x].name, '이가')} 합주실로 나를 불렀다.` : ''} 돌아올 때까지 객원 멤버로 함께해 달라고 한다. 다달이 ${fmtWon(d.v)}.`,
  ch: (s, d) => [
    { t: '객원 멤버로 들어간다', h: `${d.mn}의 전역까지 · 그 밴드의 팬이 나를 알게 된다 · 스트레스 조금 ↑`, f: s => { s.tracks.player.gst = { o: d.o, nm: d.nn, id: d.id, mn: d.mn, v: d.v, m: 0 }; if (d.x) bond(s, s.people[d.x], 6); return `밴드 「${d.nn}」의 객원 멤버가 됐다.`; } },
    { t: '거절한다', no: 1, f: () => `밴드 「${d.nn}」의 부탁을 거절했다.` },
  ],
});
// ── 실용음악과 특강 ──
function plLecMonth(s, t) { const e = t.lec; if (!e || stageOff(s) || s.ill) return; earn(s, e.v, '특강 강의료', 'player'); if (has(me(s), 'edu')) practice(s, me(s), 'edu', 1); if (--e.m <= 0) { t.lec = null; plRep(t, 2); addLog(s, `${e.u} 실용음악과 특강을 마쳤다.`, 'career'); } }
E({
  id: 'player_lec', cat: '제안', title: '실용음악과 특강', tag: 'career', bg: 'meeting',
  init(s, d) { const t = s.tracks.player; if (!trackOn(s, 'player') || t.lec || trackOn(s, 'prof')) { d.skip = true; return; } d.v = Math.round((40 + plTier(t) * 20) * awMul(s, 'player')) * 1e4; },
  text: (s, d) => `${d.u} 실용음악과에서 한 학기 동안 ${SKILLS[s.tracks.player.inst].n} 특강을 맡아 달라고 한다. 다달이 ${fmtWon(d.v)}.`,
  ch: (s, d) => [
    { t: '맡는다', h: '넉 달 · 업계 평판 ↑ · 스트레스 조금 ↑', f: s => { s.tracks.player.lec = { u: d.u, v: d.v, m: 4 }; addStress(s, 3); return `${d.u}에서 특강을 맡았다.`; } },
    { t: '사양한다', no: 1, f: () => `${d.u}의 특강 제안을 사양했다.` },
  ],
});
// ── 같은 악기의 라이벌: 요즘 나온 앨범에 내 악기로 이름을 올린 업계 연주자 ──
function plRivalL(s, t) { const i = gigInst(t.inst), l = lv(me(s), t.inst); if (i < 0) return []; return gigTeams(s).filter(n => n.rl && n.rl.ss && s.t - n.rl.t <= 3).map(n => [n, n.rl.ss[i]]).filter(([n, id]) => id && id !== s.me && s.w.P[id] && wcoAlive(s, id) && Math.abs(msLv(s.w.P[id], MS_SS[i]) - l) <= 14); }
E({
  id: 'player_rv', cat: '라이벌', title: '크레딧에서 본 이름', tag: 'career', bg: 'jamroom',
  init(s, d) { const t = s.tracks.player, n = npcBy(s, d.o), r = s.w && s.w.P[d.id]; if (!trackOn(s, 'player') || !n || !r || t.rv) { d.skip = true; return; } d.nn = n.n; d.rn = r.n; },
  text: (s, d) => `${d.nn}의 새 앨범을 듣다가 ${SKILLS[s.tracks.player.inst].n} 소리에 손이 멈췄다. 크레딧에 적힌 이름은 ${d.rn}.`,
  ch: (s, d) => { const go = (s, w) => { const t = s.tracks.player, j = MS_SS[gigInst(t.inst)], x = s.people[d.id] || (w ? msMake(s, j, s.w.P[d.id]) : null); if (w) { meetAt(s, x, '합주실', 'player'); bond(s, x, 8); } t.rv = { id: d.id, n: d.rn, t: s.t, w }; }; return [
    { t: '합주를 청한다', h: '아는 사이가 된다 · 내 악기 조금 ↑', f: s => { go(s, 1); practice(s, me(s), s.tracks.player.inst, 2, 1); return `${d.rn}에게 연락해 하루 종일 합주했다.`; } },
    { t: '연습실 문을 잠근다', h: '내 악기 ↑ · 스트레스 ↑', f: s => { go(s, 0); practice(s, me(s), s.tracks.player.inst, 4, 1); addStress(s, 6); return `${josa(d.rn, '을를')} 넘어서겠다고 마음먹고 연습에 매달렸다.`; } },
  ]; },
});
E({
  id: 'player_rv2', cat: '라이벌', title: '나란히 실린 두 사람', tag: 'career', bg: 'waiting',
  init(s, d) { const t = s.tracks.player, r = t.rv && s.w && s.w.P[t.rv.id]; if (!trackOn(s, 'player') || !r || !wcoAlive(s, t.rv.id)) { if (t) t.rv = null; d.skip = true; return; } d.id = t.rv.id; d.rn = r.n; d.w = lv(me(s), t.inst) >= plLv(s, d.id, MS_SS[gigInst(t.inst)]) ? 1 : 0; t.rv.e = 1; if (d.w) plRep(t, 4); else practice(s, me(s), t.inst, 2, 1); const x = s.people[d.id]; d.kn = x && (t.rv.w || x.met) ? 1 : 0; if (d.kn) bond(s, x, 3); },
  text: (s, d) => `음악 잡지가 요즘 가장 바쁜 ${SKILLS[s.tracks.player.inst].n} 연주자 둘을 나란히 실었다. 나와 ${d.rn}. ${d.w ? evG('기자는 내 이름을 먼저 적었다.') : evB(`기자는 ${d.rn}의 이름을 먼저 적었다.`)}${d.kn ? ` ${josa(d.rn, '이가')} 잡지 사진을 보내왔다. "${d.w ? '다음엔 내가 먼저야.' : '다음엔 순서를 바꿔 달라고 하자.'}"` : ''}`,
  ch: (s, d) => [{ t: '확인', f: () => `음악 잡지에 ${josa(d.rn, '과와')} 나란히 실렸다.` }],
});

// ═══════ v522 연주가 ⑤ 경연 · 국제 콩쿠르 · 예술요원 (기획-v522.md) ═══════
// 대회: 세계의 실제 연주자들이 나온다 (업계 세션 명단 + 다른 일이 없는 세계 사람 가운데 그 악기를 하는 사람 — 외국 사람도). 사람이 모자란 해에는 열리지 않는다
//   국제 콩쿠르는 피아노 · 기타뿐 (현실에서 병역 특례가 걸린 악기 대회가 이 둘이다). 심사 기준 (bar)에 못 미치면 그 자리는 비운다 ('1위 없는 2위')
//   기록 s.w.kq = { 대회 (국내는 '대회:악기'): [[해, 1위, 2위, 3위, 나온 사람 수] …] } — 입상자는 [번호, 이름] 또는 0 (빈자리). 최근 12번
// 예술요원 (병무청 훈령 2024년 개정본): 국제 콩쿠르 2위 안 → 군사교육 한 달 + 34개월 활동. 플레이어 s.artsv = { left, t0, tr 교육 달, own 내 이름의 발표, w 남과 함께한 공연, warn } · 세계 사람은 s.w.ml[번호] = 0
const PL_CONTESTS = [
  { id: 'kr', n: '전국 연주 경연', inst: INSTS, ev: 1, ph: 0, m: 9, lv: 35, a: [15, 99], min: 4, bar: [0, 0, 0], win: 2000, rep: [10, 6, 4], fan: [3000, 1500, 800], pts: [8, 5, 3.5] },
  { id: 'vis', n: '비스와 국제 피아노 콩쿠르', inst: ['piano'], ev: 5, ph: 2, m: 9, lv: 45, a: [18, 30], min: 6, intl: 1, bar: [82, 76, 70], win: 6000, rep: [26, 17, 11], fan: [4e4, 2e4, 1e4], pts: [26, 17, 11] },
  { id: 'lag', n: '라구나 국제 피아노 콩쿠르', inst: ['piano'], ev: 4, ph: 1, m: 5, lv: 45, a: [18, 30], min: 6, intl: 1, bar: [82, 76, 70], win: 5000, rep: [24, 16, 10], fan: [3e4, 1.5e4, 8e3], pts: [24, 16, 10] },
  { id: 'sie', n: '시에라 국제 기타 콩쿠르', inst: ['guitar'], ev: 2, ph: 0, m: 6, lv: 45, a: [18, 30], min: 6, intl: 1, bar: [82, 76, 70], win: 4000, rep: [22, 15, 10], fan: [2.5e4, 1.2e4, 7e3], pts: [22, 15, 10] },
  { id: 'dol', n: '돌체 국제 기타 콩쿠르', inst: ['guitar'], ev: 3, ph: 1, m: 3, lv: 45, a: [18, 30], min: 6, intl: 1, bar: [82, 76, 70], win: 4000, rep: [22, 15, 10], fan: [2.5e4, 1.2e4, 7e3], pts: [22, 15, 10] },
];
const PL_CT = { open: 4, pr: 1.5, max: 6, keep: 12, sd: 6 }, ART = { n: 34, tr: [1, 3, 6], own: 1, w: 2, warn: 2 };
function plCtBy(id) { return PL_CONTESTS.find(c => c.id === id) || null; }
function plCtKey(c, k) { return c.intl ? c.id : `${c.id}:${k}`; }
function plCtKept(s, id) { const K = s.w.kq; return !!K && PL_CONTESTS.some(c => c.intl && (K[c.id] || []).some(h => [1, 2, 3].some(i => h[i] && h[i][0] === id))); }
// 대회에서 입상한 적이 있는 세계 사람 (자녀로 이어 하기 — heir.js)
function plCtWon(s, id) { const K = s.w && s.w.kq; return !!K && Object.values(K).some(H => H.some(h => [1, 2, 3].some(i => h[i] && h[i][0] === id))); }
function plCtOn(c, y, m) { return c.m === m && (y - c.ph) % c.ev === 0; }
function plCtNext(s, c) { const y = calY(s), m = calM(s); for (let i = 1; i <= 72; i++) { const q = m + i; if (plCtOn(c, y + Math.floor(q / 12), q % 12)) return i; } return 99; }
// 그 대회에서 보는 실력: 피아노 대회에는 키보드 연주자도 나온다 (건반이 같다)
function plCtSk(r, k) { const v = x => r.sk && r.sk[x] ? r.sk[x][0] : 0; return k === 'piano' ? Math.max(v('piano'), v('keyboard')) : v(k); }
// 나올 수 있는 세계 사람 (그 악기 · 나이 · 실력)
function plCtPool(s, c, k) {
  const y = calY(s), H = (s.w.kq || {})[plCtKey(c, k)] || [], won = new Set(H.map(h => h[1] && h[1][0]).filter(Boolean)), out = [];
  for (const id in s.w.P) { const r = s.w.P[id]; if (plCtSk(r, k) < c.lv || id === s.me || won.has(id) || r.tm || r.ag || r.sct || r.ij != null || r.sj && !MS_SS.includes(r.sj) || !(r.st === 1 || r.st === 3)) continue; const a = y - r.by; if (a < c.a[0] || a > c.a[1] || a > 65 || !wcoAlive(s, id) || !wLive(s, id) || milOn(s, id, r)) continue; out.push(r); }
  return out;
}
function plCtRun(s, c, k) {
  const y = calY(s), key = plCtKey(c, k), t = s.tracks.player, E0 = t && t.ct && t.ct.id === c.id && t.ct.y === y ? t.ct : null, mine = E0 && trackOn(s, 'player') && t.inst === k && !stageOff(s) && !s.ill;
  const P = plCtPool(s, c, k), L = npcSeeded(`${s.w.id}:kq:${key}:${y}`, () => P.map(r => [r.id, r.n, plCtSk(r, k) + U.normal(0, PL_CT.sd)]));
  if (E0 && t.inst === k) { t.ct = null; if (!mine) addLog(s, `사정이 생겨 「${c.n}」에 나가지 못했다.`, 'career'); }
  if (L.length < c.min) { if (mine) queueEv(s, 'player_ctres', 0, { c: c.id, k, off: 1 }, true); return null; }
  let sc = 0; if (mine) { sc = plLvNow(s, t) + Math.min(PL_CT.max, E0.pr || 0) - (s.stress >= 70 ? 4 : 0) + U.normal(0, PL_CT.sd); L.push([s.me, actName(s, 'player'), sc]); }
  L.sort((a, b) => b[2] - a[2]); const R = [0, 0, 0]; let p = 0; for (const e of L) { while (p < 3 && e[2] < c.bar[p]) p++; if (p > 2) break; R[p++] = [e[0], e[1]]; }
  const K = s.w.kq = s.w.kq || {}, H = K[key] = K[key] || []; H.push([y, R[0], R[1], R[2], L.length]); if (H.length > PL_CT.keep) H.shift();
  R.forEach((e, i) => { if (!e || e[0] === s.me) return; const r = s.w.P[e[0]], x = s.people[e[0]]; if (c.intl && i < 2 && r.g === '남' && !milFor(r) && s.w.ml && milSt(s, r) === 0) { s.w.ml[e[0]] = 0; r.kqm = y; } if (x && x.met) addLog(s, `${josa(x.name, '이가')} 「${c.n}」에서 ${i + 1}위에 올랐다.`, 'career'); });
  if (mine) { const i = L.findIndex(e => e[0] === s.me), pl = R.findIndex(e => e && e[0] === s.me), n = L.length, fin = Math.min(6, Math.max(3, Math.ceil(n * 0.35))), sem = Math.max(fin + 1, Math.ceil(n * 0.65)); queueEv(s, 'player_ctres', 0, { c: c.id, k, r: i + 1, n, pl: pl + 1, st: pl >= 0 || i < fin ? 2 : i < sem ? 1 : 0, sc: Math.round(sc), R }, true); }
  return R;
}
// 달마다 (game.js tick — 페스티벌 다음): 그달의 대회 · 예술요원
function plCtWMonth(s) { if (wOn(s) && s.w.P) { const y = calY(s), m = calM(s); for (const c of PL_CONTESTS) if (plCtOn(c, y, m)) for (const k of c.inst) plCtRun(s, c, k); } artMonth(s); }
// ── 참가 신청 (지원 탭) ──
function plCtL(s) { const t = s.tracks.player; return trackOn(s, 'player') ? PL_CONTESTS.filter(c => c.inst.includes(t.inst)).map(c => [c, plCtNext(s, c)]).sort((a, b) => a[1] - b[1]) : []; }
function plCtNo(s, c, n) { const t = s.tracks.player, a = calY(s) + Math.floor((calM(s) + n) / 12) - s.birthYear; if (n > PL_CT.open) return `신청은 ${ymLater(s, n - PL_CT.open)}부터`; if (a < c.a[0] || a > c.a[1]) return c.intl ? `${c.a[0]}~${c.a[1]}세만` : `${c.a[0]}세부터`; if (lv(me(s), t.inst) < c.lv) return `${SKILLS[t.inst].n} ${c.lv}레벨부터`; if (c.intl && !t.ctw) return '국내 경연에서 입상한 뒤부터'; return ''; }
function plCtWhy(s) { const t = s.tracks.player; if (!trackOn(s, 'player')) return '연주가로 활동할 때'; if (t.ct) return `「${plCtBy(t.ct.id).n}」 준비 중`; if (stageOff(s)) return '쉬는 동안에는 나갈 수 없다'; const L = plCtL(s), F = L.map(([c, n]) => plCtNo(s, c, n)); return F.some(x => !x) ? '' : F[0] || '나갈 대회가 없다'; }
ACT_APPLY.push({
  id: 'player_ct', noAuto: true /* 창을 여는 지원 */, cat: 'music', n: '경연 · 콩쿠르 참가', ic: '🏆', show: s => trackOn(s, 'player'),
  h: s => plCtL(s).slice(0, 3).map(([c, n]) => `${c.n} ${ymLater(s, n)}`).join(' · '), ok: s => !plCtWhy(s), why: s => plCtWhy(s), run: s => { fireEvent(s, 'player_ctpick', {}); return ''; },
});
E({
  id: 'player_ctpick', cat: '경연', title: '어느 대회에 나갈까?', tag: 'career', cond: s => trackOn(s, 'player'), text: () => '참가할 대회를 고른다.',
  ch: s => plCtL(s).map(([c, n]) => { const no = plCtNo(s, c, n); return { t: c.n, h: `${ymLater(s, n)}${c.intl ? ` · ${c.a[0]}~${c.a[1]}세${artOK(s) ? ' · 2위 안이면 예술요원' : ''}` : ''} · 1위 상금 ${fmtWon(c.win * 1e4)}${no ? ` · ${no}` : ''}`, ok: s => !plCtNo(s, c, n), f: s => { const t = s.tracks.player, q = calM(s) + n; t.ct = { id: c.id, y: calY(s) + Math.floor(q / 12), pr: 0 }; return `「${c.n}」 참가 신청서를 냈다. 대회는 ${ymLater(s, n)}.`; } }; }).concat([{ t: '나가지 않는다', no: 1, f: () => '' }]),
});
const PL_CT_ST = ['예선', '본선', '결선'];
E({
  id: 'player_ctres', cat: '경연', title: (s, d) => plCtBy(d.c).n, tag: 'career', keepPop: true, toasts: (s, d) => d.skip || d.off ? [] : [['🏆', plCtBy(d.c).n, 'h'], d.pl ? ['🏅', `${d.pl}위 입상`, 'g'] : d.st === 0 ? ['💧', '예선 탈락', 'b'] : null].filter(Boolean),
  live: (s, d) => d.live, plio: (s, d) => d.skip || d.off || !d.pl ? null : stageComm(s, d, 'player', plCtBy(d.c).n),
  init(s, d) {
    const t = s.tracks.player, c = plCtBy(d.c); if (!c || !trackOn(s, 'player')) { d.skip = true; return; } if (d.off) return; const i = d.pl - 1;
    if (d.pl) { d.pay = Math.round(c.win * [1, 0.5, 0.25][i] * awMul(s, 'player')) * 1e4; earn(s, d.pay, '경연 상금', 'player'); plRep(t, c.rep[i]); d.gain = Math.round(c.fan[i] * myRoom(s, 'kr')); s.fans.kr += d.gain; if (!c.intl) t.ctw = 1; else { t.ctw = 1; addFame(s, [6, 4, 2][i]); jpopAdd(s, 'player', [6, 4, 3][i]); } milestone(s, `${age(s)}세에 「${c.n}」에서 ${d.pl}위에 올랐다.`); }
    else plRep(t, (c.intl ? [0, 2, 5] : [0, 0.5, 1.5])[d.st]);
    d.up = plAdd(s, t, d.pl ? c.pts[i] : (c.intl ? [1, 3, 6] : [0.3, 1, 2])[d.st]); practice(s, me(s), d.k, d.st + 1, 1); addStress(s, d.pl ? -4 : 5);
    addWork(s, { type: c.intl ? '국제 콩쿠르' : '연주 경연', title: c.n, by: actName(s, 'player'), sc: U.clamp(d.pl ? 96 - i * 6 : 50 + d.st * 10, 0, 100), pay: d.pay || 0, note: d.pl ? `${d.pl}위` : `${PL_CT_ST[d.st]}${d.st === 2 ? ' 진출' : ' 탈락'}` });
    if (d.st === 2) { const p = (lv(me(s), d.k) - 45) / 18; d.live = liveStage({ k: 'player', vn: 'hall', place: c.n, t: '', g: actName(s, 'player'), cn: actCall(s, 'player'), mem: [[actCall(s, 'player'), partN(d.k)]], mi: 0, sc: d.pl ? 90 - i * 5 : 62, key: true, z: { perf: p, me: p, q: d.pl ? 1 : 0, fans: 0 } }); }
    if (d.pl) { const v = c.intl ? 3 : d.pl === 1 ? 1 : 0, L = vnL(s, 'so', v); if (L.length && !s.inbox.some(m => m.kind === 'recital')) { const hid = U.pick(L); sendMsg(s, 'recital', { from: vnN(hid), title: '독주회 제안', months: 4, d: { hid, v, fee: Math.round((c.intl ? 2500 : 200 + lv(me(s), d.k) * 6 + plTier(t) * 120) * awMul(s, 'player') * coldPayM(s, 'player')) * 1e4 } }); } if (c.intl && d.pl <= 2 && artOK(s)) { d.art = 1; queueEv(s, 'army_art', 0, { n: c.n, pl: d.pl }, true); } }
  },
  text: (s, d) => { const c = plCtBy(d.c); if (d.off) return `참가자가 모자라 올해 ${josa(`「${c.n}」`, '은는')} 열리지 않았다.`; const W = d.R.map((e, i) => `${i + 1}위 ${e ? e[1] : '없음'}`).join(' · '); return `${d.n}명이 겨뤘다. ${d.pl ? evG(`${d.pl}위에 내 이름이 불렸다.`) : d.st === 2 ? '결선 무대까지 올랐지만 입상하지는 못했다.' : d.st === 1 ? '본선에서 멈췄다.' : evB('예선을 넘지 못했다.')}\n\n${W}${d.pay ? `\n상금 ${fmtWon(d.pay)} · 한국 팬 +${fmtFans(d.gain)} · 업계 평판 ↑` : ''}${d.up ? `\n\n${d.up}` : ''}`; },
  ch: (s, d) => [{ t: '확인', f: () => d.off ? `올해 「${plCtBy(d.c).n}」 대회는 열리지 않았다.` : `「${plCtBy(d.c).n}」 ${d.pl ? `${d.pl}위에 올랐다.` : `${PL_CT_ST[d.st]}에서 멈췄다.`}` }],
});
// ── 예술요원 ──
function artOK(s) { return milMe(s); }
function artAct(s, k) { if (s.artsv) s.artsv[k] = (s.artsv[k] || 0) + 1; }
E({
  id: 'army_art', cat: '병역', title: '예술요원 편입', tag: 'career', keepPop: true,
  init(s, d) { if (!artOK(s) || !trackOn(s, 'player')) d.skip = true; },
  text: (s, d) => `병무청에서 통지서가 왔다. 「${d.n}」 ${d.pl}위 입상으로 예술요원에 편입된다. 입대하지 않는 대신 군사교육 한 달을 받고 ${ART.n}개월 동안 연주가로 활동해야 한다.\n\n해마다 내 이름의 발표 (독주회 · 연주 앨범) ${ART.own}번 이상, 또는 남과 함께하는 공연 ${ART.w}번 이상. 군사교육은 언제 받을까?`,
  ch: () => ART.tr.map(n => ({ t: n === 1 ? '다음 달' : `${n}달 뒤`, h: '그달에는 모든 일정이 멈춘다', f: s => { s.artsv = { left: ART.n, t0: s.t, tr: s.t + n, own: 0, w: 0, warn: 0 }; milestone(s, `${age(s)}세에 예술요원으로 편입됐다.`); return `예술요원으로 편입됐다. 군사교육은 ${n === 1 ? '다음 달' : `${n}달 뒤`}에 받는다.`; } })),
});
// 군사교육 한 달 (game.js tick 맨 앞 — 산후조리와 같은 자리): 그달에는 칸 · 창 · 대회가 모두 막힌다. 다른 병으로 쉬는 중이면 나은 뒤에
function artTick(s) {
  if (s.ill && s.ill.mil && s.t > s.ill.end) { s.ill = null; addLog(s, '군사교육을 마치고 돌아왔다.'); }
  const a = s.artsv; if (!a || !a.tr || s.t < a.tr || s.ill) return;
  a.tr = 0; s.ill = { n: '군사교육', left: 1, rest: true, all: true, mil: 1, end: s.t }; addLog(s, '훈련소에 들어갔다. 한 달 동안 군사교육을 받는다.', 'career');
}
// 다음 달 무대를 잡을 수 없다 (지금 쉬는 중이거나 다음 달이 군사교육)
function plNextOff(s) { return stageOff(s) || !!s.ill || !!(s.artsv && s.artsv.tr && s.artsv.tr <= s.t + 1); }
function artMonth(s) {
  const a = s.artsv; if (!a) return; const lost = w => { s.artsv = null; queueEv(s, 'army_artlost', 0, { w }, true); };
  if (!trackOn(s, 'player')) { lost('연주가 활동을 그만둬'); return; }
  if (s.t <= a.t0) return; a.left--;
  if ((s.t - a.t0) % 12 === 0) { const ok = a.own >= ART.own || a.w >= ART.w; a.own = a.w = 0; if (!ok) { a.warn++; if (a.warn >= ART.warn) { lost('두 해 동안 발표 횟수를 채우지 못해'); return; } addLog(s, '병무청에서 경고장이 왔다. 지난 한 해 동안 발표 횟수를 채우지 못했다. 한 번 더 못 채우면 편입이 취소된다.', 'career'); } }
  if (a.left <= 0) { s.artsv = null; s.armyDone = true; s.armyArt = true; milestone(s, `${age(s)}세에 예술요원 복무를 마쳤다.`); addLog(s, '예술요원 의무 활동 기간을 모두 채웠다. 병역을 마쳤다.', 'career'); }
}
E({
  id: 'army_artlost', cat: '병역', title: '예술요원 편입 취소', tag: 'career', keepPop: true,
  init(s, d) { if (s.armyDone || s.army) d.skip = true; },
  text: (s, d) => age(s) < MIL.a[0] ? `${d.w} 예술요원 편입이 취소됐다.` : `${d.w} 예술요원 편입이 취소됐다. 함께 입영 통지서가 왔다.` + milMeTx(s),
  ch: s => age(s) < MIL.a[0] ? [{ t: '확인', f: () => '예술요원 편입이 취소됐다. 병역은 스무 살부터 다시 묻는다.' }] : [{ t: '입대한다', f: s => startArmy(s) }],
});
// ── 검색 창의 대회 (venue.js vnListHTML · search.js) ──
function plCtHs(s, c) { return c.inst.map(k => [k, ((s.w.kq || {})[plCtKey(c, k)] || []).slice().reverse()]); }
function plCtRowHTML(s, c) { const l = plCtHs(s, c).map(e => e[1][0]).filter(Boolean)[0]; return `<button type="button" class="pbn" data-srh="ct:${c.id}"><span class="pav sr-ic">🏆</span><span class="pbn-b"><b>${U.esc(c.n)}</b><span class="pbn-s">${U.esc(`${c.m + 1}월${l ? ` · 지난 대회 ${l[0]}년` : ''}`)}</span></span><span class="pbn-go">보기 ›</span></button>`; }
function plCtListHTML(s) { return wOn(s) ? srSec('연주 경연 · 콩쿠르', PL_CONTESTS.length) + `<div class="pbn-list">${PL_CONTESTS.map(c => plCtRowHTML(s, c)).join('')}</div>` : ''; }
function plCtHTML(s, id) {
  const c = plCtBy(id.slice(3)); if (!c) return '<p class="empty">기록 없음</p>';
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🏆</span><div><div class="pi-name">${U.esc(c.n)}</div><div class="pi-sub">${c.intl ? '국제 콩쿠르' : '국내 경연'}</div></div></div>` + infoTable([['열리는 때', `${c.ev > 1 ? `${c.ev}년마다 ` : '해마다 '}${c.m + 1}월`], ['악기', c.inst.map(k => SKILLS[k].n).join(' · ')], ['나이', c.intl ? `${c.a[0]}~${c.a[1]}세` : `${c.a[0]}세부터`]]), n = 0;
  for (const [k, H] of plCtHs(s, c)) for (const [y, a, b, d, m] of H.slice(0, c.intl ? 12 : 3)) { n++; h += srSec(`${y}년${c.intl ? '' : ` ${SKILLS[k].n}`}`, m) + `<div class="pbn-list">${[a, b, d].map((e, i) => `<${e && e[0] !== s.me && s.w.P[e[0]] ? `button type="button" data-srp="${U.esc(e[0])}"` : 'div'} class="pbn"><span class="pav sr-ic">${['🥇', '🥈', '🥉'][i]}</span><span class="pbn-b"><b>${U.esc(e ? e[1] : '수상자 없음')}</b><span class="pbn-s">${i + 1}위</span></span></${e && e[0] !== s.me && s.w.P[e[0]] ? 'button' : 'div'}>`).join('')}</div>`; }
  return h + (n ? '' : '<p class="empty">아직 열린 적 없음</p>') + '</div>';
}
