// ═══════ v404 (14-9): 오디션 프로그램 둘 · 오디션 멘토 (기획-v404.md) ═══════
// 사용자: "대형 기획사 전용 오디션 프로그램(새 그룹 만들기)" + "기획사 무관 경연대회(1등 가리기)" · "매년 번갈아가면서" · 중소 기획사 연습생은 2년에 한 번 나갈 수 있다 · 경연대회에는 소속 없는 지망생도
// 달력: 1월 그해 프로그램을 정함 → 2월 멘토 섭외 · 지원 마감 → 3월 첫 방송 (참가자 · 멘토 확정) → 4 · 5월 순위와 탈락 → 6월 최종 순위
// 기록 s.aud: { mt 마지막으로 돈 달 (해 × 12 + 달 — 세대교체에도 그대로), nx 다음 차례 'big' | 'con', nk { 이름: 몇 번 } , c 올해 프로그램, H 지난 프로그램들, nw 이름을 기다리는 내 그룹 }
//   c: { k 'big' 대형 기획사 · 'con' 경연대회, y 해, nm 이름, ag 여는 회사 (기획사 번호 · 'co' 내가 세운 회사), an 그 이름, mine 내 회사, g 성별, n 데뷔 인원, rd 지난 회차, wait 대표의 답을 기다림, end 끝남, cx 중간에 접힘,
//        L 참가자 [{ id ('me' 플레이어), n, g, by, ag 소속 ('' 없음 · 'co' 내 회사), an 소속 이름, m 멘토 차례, z 점수, rk 순위, pr 지난 순위, d 무대 준비, ok 됐나, fm 화제, out 1 · 2 · 3 떨어진 회차 · 'w' 데뷔 (우승) · 'x' 하차, af 얻은 팬 }],
//        M 멘토 [{ id, n, k 분야, an 소속, tr 성격, c 코칭, ok }], inv 플레이어 섭외 (1 물음 · 2 수락), snd 내 회사가 내보낼 연습생, ap 플레이어의 예선 { p }, md 플레이어의 무대 준비, mc 플레이어의 코칭, gn 새 그룹 이름 }
// 이름값 af [값, 해]: 방송으로 알려진 만큼 (연습생 풀의 r · 진짜 사람의 x). 데뷔할 때 절반이 첫 팬에 보태진다. 해마다 AU.dk배로 잊힌다
//   a 나이 · m0 회사에 있은 달 · w 순위 점수의 몫 [실력, 매력, 스타성] · pr 지난 점수가 이어지는 몫 · luck 그날의 운
//   dir 무대 준비 { 가능성 [바탕, 폭], 성공, 실패, 스트레스 } (가능성 = 바탕 + 폭 × (능력 ÷ 100)²) · co 코칭
//   fan 순위 1위가 얻는 팬 (÷ 순위^1.1 × (0.4 + 스타성 ÷ 70)) · deb 데뷔할 때 첫 팬이 되는 몫 · pk 이름값이 데뷔 고르기에 보태는 점수
//   take 소속 없이 본선에 오른 지망생이 연습생으로 뽑힐 가능성 (소속 없는 사람끼리의 순위 — 재 보니 소속 연습생이 늘 앞서서 전체 순위로는 아무도 안 뽑힌다) · tw 데려가는 회사의 크기 무게 [우승, 그 밖]
const AU = {
  a: 15, m0: 3, up: [3, 0.15], w: [0.4, 0.2, 0.2], pr: 0.35, luck: 3.5, dk: 0.75, deb: 0.5, pk: 3, keep: 10,
  big: { n: [7, 12], k: [0.45, 4, 7], cut: [0.3, 0.35], fan: 60000 }, con: { n: 16, ag: 11, per: [0, 1, 2, 3], left: [12, 6], fan: 150000, ap: 40, nz: 4, top: 20 },
  dir: { safe: { v: 1.5, st: 2 }, hard: { p: [0.2, 0.65], v: 6, x: -4, st: 5 }, show: { p: [0.22, 0.6], v: 4.5, x: -1.5, st: 3 } },
  co: { base: [1, 3], bold: { p: [0.25, 0.6], v: 6, x: -2.5 }, charm: [1, 2, 1] },
  take: [0.6, 0.35, 0.2, 0.1, 0.05], tw: [[0, 0.75, 9, 16], [0, 4, 2, 1]], fee: { big: 2, con: 4 }, rep: [0.35, -1, 3],
};
const AU_NM = { big: ['데뷔 카운트다운', '아이돌 런웨이', '데뷔 티켓', '센터를 찾아라', '꿈의 데뷔조', '데뷔 직행열차'], con: ['별의 계단', '라스트 스테이지', '스타트 라인', '스테이지 제로', '마지막 한 자리'] };
const AU_KN = { big: '데뷔 오디션', con: '경연대회' }, AU_MK = ['vocal', 'dance', 'rap'];
const AU_DT = { safe: ['안정된 무대를 준비한다', '안정된 무대'], hard: ['고난도 무대에 도전한다', '고난도 무대'], show: ['표정과 무대 매너를 살린다', '표정과 무대 매너'] };
const AU_CT = { base: ['기본기를 다진다', '기본기'], bold: ['과감하게 편곡한다', '과감한 편곡'], charm: ['저마다의 매력을 살린다', '매력 살리기'] };
// 성격마다 고르는 무대 준비 · 코칭 (세계 참가자 · 멘토)
const AU_TR = { perfect: ['safe', 'base'], calm: ['safe', 'charm'], blunt: ['safe', 'base'], sensitive: ['safe', 'charm'], ambition: ['hard', 'bold'], quirky: ['hard', 'bold'], leader: ['hard', 'base'], cool: ['show', 'bold'], prank: ['show', 'charm'], chatty: ['show', 'charm'], kind: ['show', 'charm'], clumsy: ['safe', 'base'] };
// 성격 (data.js TRAITS)마다: [떨어진 소감, 데뷔 · 우승 소감, 멘토의 한마디 (잘했을 때), 멘토의 한마디 (못했을 때)]
const AU_SAY = {
  perfect: ['마지막 음정 하나가 계속 걸려요. 다듬어서 다시 돌아올게요.', '아직 백 점은 아니에요. 무대에서 하나씩 채워 보이겠습니다.', '박자와 음정이 정확했어요. 다음엔 여유까지 챙겨 봅시다.', '후렴 첫 음이 두 번 다 낮았어요. 그 부분만 백 번 불러 오세요.'],
  ambition: ['여기서 끝낼 생각 없어요. 다음엔 제일 높은 자리에서 뵙겠습니다.', '목표는 처음부터 여기였어요. 이제 진짜 시작이죠.', '이기겠다는 눈빛이 보여요. 그 욕심, 버리지 마세요.', '이 무대로는 못 이겨요. 이길 마음이 있는지부터 정하고 오세요.'],
  kind: ['같이 고생한 친구들이 끝까지 잘 해냈으면 좋겠어요.', '옆에서 잡아 준 사람들 덕분이에요. 정말 고맙습니다.', '듣는 사람을 편하게 해 주는 무대였어요. 정말 잘했어요.', '많이 떨렸죠? 연습실에서는 훨씬 잘했어요. 다음엔 그걸 보여 줍시다.'],
  calm: ['아쉽긴 한데, 여기까지 온 것도 꽤 멀리 온 거죠.', '음… 아직 실감이 안 나요. 천천히 해 볼게요.', '서두르지 않아서 좋았어요. 지금 그 호흡 그대로 갑시다.', '괜찮아요. 급하게 부른 것만 고치면 됩니다.'],
  blunt: ['부족했습니다. 다시 준비하겠습니다.', '열심히 하겠습니다. 그게 전부입니다.', '좋았습니다. 더 할 말이 없네요.', '연습이 모자랍니다. 본인이 제일 잘 알 겁니다.'],
  cool: ['뭐, 이번엔 제 차례가 아니었나 보죠.', '운이 좋았네요. 다음부터는 실력으로 하죠.', '나쁘지 않네요. 자기 색이 있어요.', '무난했어요. 그런데 무난한 건 기억에 안 남아요.'],
  leader: ['먼저 내려가지만, 남은 사람들 끝까지 챙겨 주세요.', '혼자 온 자리가 아니에요. 같이 온 사람들 몫까지 하겠습니다.', '무대 전체를 끌고 가는 힘이 있어요. 중심을 맡겨도 되겠어요.', '혼자만 앞서 나갔어요. 옆 사람 소리를 먼저 들어 봅시다.'],
  prank: ['아, 결승 갈 줄 알고 옷도 사 놨는데… 환불되려나요?', '방금 제 이름 부른 거 맞죠? 몰래카메라면 지금 말해 주세요!', '저 방금 박수 치다가 볼펜 떨어뜨렸어요. 그만큼 좋았다는 겁니다.', '오늘은 의자가 더 긴장했더라고요. 어깨에 힘부터 뺍시다.'],
  chatty: ['할 말이 정말 많은데, 일단 다 고맙고요, 밥 챙겨 준 친구도 고맙고요…', '와, 지금 무슨 말부터 해야 하지? 부모님, 선생님, 연습실 청소해 주시는 분까지 다 감사해요!', '첫 소절도 좋았고, 돌아서는 동작도 좋았고, 마지막 표정까지 다 좋았어요!', '하고 싶은 게 너무 많았어요. 셋만 남기고 나머지는 다음 무대에 씁시다.'],
  quirky: ['조명이 달처럼 보였어요. 그거 하나로 충분해요.', '꿈에서 이 장면을 봤는데, 꿈에서는 신발이 달랐어요.', '노래에서 비 오는 냄새가 났어요. 칭찬입니다.', '몸은 여기 있는데 마음은 복도에 있네요. 데려오세요.'],
  sensitive: ['제 이름이 안 불리는 순간 귀가 멍했어요. 그래도 와 주셔서 감사해요.', '저 같은 사람이 올라가도 되나 계속 생각했어요. 정말 열심히 할게요.', '숨소리 하나까지 신경 쓴 게 느껴졌어요. 고마운 무대였어요.', '객석 반응에 흔들렸죠. 이해해요. 그래도 끝까지 자기 노래를 해야 해요.'],
  clumsy: ['마이크를 거꾸로 들었을 때부터 불안하긴 했어요…', '어, 어떡해요, 저 소감 적은 종이를 대기실에 두고 왔어요!', '들어올 때 넘어질 뻔한 것만 빼면 완벽했어요.', '가사를 두 줄 건너뛰었죠? 저도 예전에 그래서 압니다. 같이 외웁시다.'],
};
function auSay(tr, i) { return (AU_SAY[tr] || AU_SAY.calm)[i]; }
function auOn(s) { return !!(s && s.aud) && tpOn(s); }
function auC(s) { return auOn(s) ? s.aud.c : null; }
function auHk(c) { return c.mine ? 'co' : c.ag; }
function auCal(s) { return calY(s) * 12 + calM(s); }

// ── 참가자가 지금 있는 자리 ── 돌려주는 값 { src 'me' 플레이어 · 'co' 내 회사 연습생 · 'tp' 연습생 풀 · 'ma' 플레이어의 동기, ag 소속 ('' 없음), lv, tal, tr, by, g, n, q 기록, x 진짜 사람 } 또는 null (데뷔 · 은퇴 · 세상을 떠남 …)
let AU_R = null; const AU_NO = new Set();
function auTp(s, id) { // 풀의 기록 (참가자만 모아 둔다)
  const c = auC(s), L = s.tp.L; if (!AU_R || AU_R.L !== L || AU_R.n !== L.length || AU_R.c !== c || AU_R.t !== s.t || AU_R.p !== (c && c.L ? c.L.length : 0)) { const I = new Set((c && c.L || []).map(p => p.id)), M = new Map(); for (const r of L) if (I.has(r.id)) M.set(r.id, r); AU_R = { L, n: L.length, c, t: s.t, p: c && c.L ? c.L.length : 0, M, I }; }
  return AU_R.I.has(id) ? AU_R.M.get(id) : L.find(r => r.id === id);
}
function auPV(x, src, ag, q) { return { src, ag, q, x, lv: k => has(x, k) ? lv(x, k) : 0, tal: x.tal, tr: x.trait, by: x.by, g: x.g, n: x.name }; }
function auQ(s, id) {
  if (id === 'me') { const p = me(s), i = (s.tracks || {}).idol, T = i && i.st === 'trainee' ? i : null; if (!p || p.alive === false || s.army || T && T.kind === 'band' || !T && contractWhy(s)) return null; return auPV(p, 'me', T ? T.ag : '', T); }
  const x = s.people && s.people[id]; if (x && x.alive === false) return null;
  if (x && x.co) return x.co.role === 'tr' ? auPV(x, 'co', 'co', x.co) : null;
  const r = auTp(s, id); if (r) return auRV(s, r);
  return x && x.trainee && x.rel === '동기' ? auPV(x, 'ma', x.trainee, x) : null;
}
function auRV(s, r) { return { src: 'tp', ag: r.ag || '', q: r, x: s.people[r.id] || null, lv: k => r.sk && r.sk[k] ? r.sk[k][0] : 0, tal: tpTalR(s, r), tr: r.tr, by: r.by, g: r.g, n: r.n }; }
function auAgN(s, ag) { return !ag ? '소속 없음' : ag === 'co' ? (coOn(s) ? coFName(coT(s), 'music') : '') : AG[ag] ? AG[ag].n : ''; }
// 방송에 나가는 중인 사람 (끝날 때까지 꿈을 접거나 · 다른 회사로 가거나 · 다른 데뷔로 빠지지 않는다)
function auIn(s, id) { const c = auC(s); return !!c && !c.end && !!c.L && c.L.some(p => p.id === id && p.out == null); }
function auMe(s) { return auIn(s, 'me'); }
// 올해 데뷔 오디션을 여는 회사 (그해에는 다른 신인 그룹을 내지 않는다)
function auHostY(s) { const c = auC(s); return c && c.k === 'big' && !c.wait && !c.cx && !c.mine && c.y === calY(s) ? c.ag : null; }
function auSet(s) { const c = auC(s); return c && !c.end && c.rd ? new Set(c.L.filter(p => p.out == null).map(p => p.id)) : AU_NO; }
function auMineY(s) { const c = auC(s); return !!c && c.k === 'big' && !!c.mine && !c.wait && !c.cx && c.y === calY(s); }
function auMineOn(s) { return auMineY(s) && !auC(s).end || !!(s.aud && s.aud.nw); } // 방송 그룹이 들어올 자리 하나를 비워 둔다
// 내 회사 연습생 가운데 지금 데뷔시킬 수 있는 사람 (방송에 나가는 중이면 끝난 뒤에)
function coTrDeb(s, kind) { return coTrainees(s, kind).filter(x => !auIn(s, x.id)); }

// ── 능력 ──
function auSk(q, k) { const v = q.lv('vocal'), r = q.lv('rap'), d = q.lv('dance'), a = Math.max(v, r); return k === 'big' ? a * 0.55 + d * 0.45 : a * 0.6 + Math.max(d, Math.min(v, r)) * 0.4; }
function auCh(q) { return (q.tal.looks || 50) * 0.75 + q.lv('variety') * 0.25; }
function auSt(q) { return q.tal.star || 50; }
function auBase(q, k) { return auSk(q, k) * AU.w[0] + auCh(q) * AU.w[1] + auSt(q) * AU.w[2]; }
function auP2(P, v) { return P[0] + P[1] * Math.pow(U.clamp(v, 0, 100) / 100, 2); }
function auDirP(q, k, d) { return d === 'hard' ? auP2(AU.dir.hard.p, auSk(q, k)) : d === 'show' ? auP2(AU.dir.show.p, (auCh(q) + auSt(q)) / 2) : 1; }
// 이름값
function auAf(s, z) { return z && z.af ? z.af[0] * Math.pow(AU.dk, Math.max(0, calY(s) - z.af[1])) : 0; }
function auAfSum(s, L) { return Math.round(L.reduce((a, z) => a + auAf(s, z), 0) * AU.deb); }
function auPk(s, r) { return r.af ? AU.pk * Math.log10(1 + auAf(s, r) / 1000) : 0; }
function auAfTake(s, L) { const v = auAfSum(s, L); for (const z of L) if (z && z.af) delete z.af; return v; }

// ── 달마다 (game.js tick — 연습생 풀의 한 달 뒤) ──
function auMonth(s) {
  if (!tpOn(s) || !npcOn(s) || !wcoOn(s)) return;
  const A = s.aud = s.aud || { H: [] }, cal = auCal(s), m = calM(s);
  if (A.mt === cal) return; A.mt = cal; AU_R = null;
  if (A.nw) auNameAuto(s);
  if (A.c && (A.c.y !== calY(s))) A.c = null; // 지난해 것 (기록은 끝날 때 남겼다)
  if (m === 0) { auStart(s); return; }
  const c = A.c; if (!c || c.end) return;
  if (c.wait) auNo(s); // 답을 듣지 못했으면 거절한 것으로
  auSync(s, A.c);
  const n = A.c; if (n.end) return;
  if (m === 1) auFeb(s, n); else if (m === 2) auCast(s, n); else if (n.rd && m <= 5 && m - 2 === n.rd) auRound(s, n, n.rd);
}
function auSeed(s, w, f) { return npcSeeded(`${s.w.id}:au${auCal(s)}:${w}`, f); }
function auName(s, k) { const A = s.aud, K = A.nk = A.nk || {}, L = AU_NM[k], lo = Math.min(...L.map(n => K[n] || 0)), n = U.pick(L.filter(x => (K[x] || 0) === lo)); K[n] = lo + 1; return lo ? `${n} 시즌 ${lo + 1}` : n; }
// 데뷔 오디션에 나갈 만한 사람: 그 회사의 같은 성별 아이돌 연습생 (AU.a살부터 · AU.m0달 넘게 배운 사람 · 데뷔조가 아닌 사람)
function auElig(s, ag, k) {
  const y = calY(s), o = [];
  if (ag === 'co') { const t = coT(s), q = coSquad(t, 'idol'); for (const x of coTrainees(s, 'idol', 'music')) if (y - x.by >= AU.a && s.t - x.co.since >= AU.m0 && !(q && q.ids.includes(x.id))) o.push([x.id, auPV(x, 'co', 'co', x.co)]); return o; }
  for (const r of s.tp.L) if (r.ag === ag && r.k === 'idol' && y - r.by >= AU.a && s.t - r.am >= AU.m0 && wPick(s, r.id, r, 'deb')) o.push([r.id, auRV(s, r)]);
  const i = (s.tracks || {}).idol; if (!i || i.st !== 'trainee' || i.ag !== ag || i.kind === 'band') return o;
  for (const x of people(s, x => x.rel === '동기' && x.trainee === ag && !x.part)) if (y - x.by >= AU.a && (x.tam == null ? i.months : s.t - x.tam) >= AU.m0 && !o.some(z => z[0] === x.id)) o.push([x.id, auPV(x, 'ma', ag, x)]);
  if (auMeOK(s, i) && !(k === 'big' && i.kind === 'solo')) o.push(['me', auQ(s, 'me')]); return o; // 솔로 연습생은 새 그룹을 뽑는 방송에 나가지 않는다
}
function auMeOK(s, i) { return !!i && i.st === 'trainee' && i.kind !== 'band' && !i.team && !s.army && !married(s) && age(s) >= AU.a && i.months >= AU.m0 && !['idol_debut', 'solo_trdebut', 'idol_team', 'idol_tosolo', 'solo_togroup', 'idol_renew', 'idol_cut'].some(k => hasQ(s, k)); } // 데뷔나 계약 이야기가 와 있는 달에는 나가지 않는다
// 회사 안 차례: 실력 · 월말평가 통과 (monthly.js)
function auRel(s, id, q) { if (id === 'me') { const m = Math.min(12, q.q.months || 0, s.tp.te != null ? s.t - s.tp.te : 0); return m < TQ.m0 ? 0 : Math.min(1, tqN(q.q.ep) / m) - tqAgS(s, q.ag).avg; } if (q.src === 'tp') return tqRel(s, q.q); if (q.src === 'co') return Math.min(12, s.t - q.q.since) < TQ.m0 ? 0 : tqN(q.q.ep) / Math.min(12, Math.max(1, s.t - q.q.since)) - 0.4; return 0; }
function auRank(s, L, k, nz) { return L.map(([id, q]) => [id, q, auSk(q, k) + TQ.deb * auRel(s, id, q) + (nz ? U.normal(0, nz) : 0)]).sort((a, b) => b[2] - a[2]); }
function auK(n) { const K = AU.big.k; return Math.min(n - 2, U.clamp(Math.round(n * K[0]), K[1], K[2])); }
// 데뷔 오디션을 열 회사: 대형 기획사 가운데 나갈 사람이 가장 많은 곳 (지난 두 번 연 곳은 다른 곳이 있으면 건너뛴다)
function auHosts(s, noMine) {
  const J = new Set(s.npc.L.filter(n => n.f === 'idolg' && n.d0 === s.t).map(n => n.ag)); // 이달 이미 새 그룹을 낸 곳은 빼고 (한 해에 신인 그룹 하나)
  const o = [], put = (ag, n, mine) => { if (J.has(n)) return; const E = auElig(s, ag, 'big'); for (const g of ['여', '남']) { const c = E.filter(z => z[1].g === g).length; if (c >= AU.big.n[0]) o.push({ ag, an: n, g, c, mine }); } };
  for (const a of tpAgs(s)) if (a.mkt === 'kr' && a.tier === 3) put(a.id, a.n, 0);
  if (!noMine && coOn(s) && coT(s).f.music && coTier(coT(s), 'music') === 3) put('co', coFName(coT(s), 'music'), 1);
  const H = s.aud.H.filter(h => h.k === 'big' && !h.cx).slice(-2).map(h => h.an), v = x => (H.includes(x.an) ? 0 : 100) + x.c;
  return o.sort((a, b) => v(b) - v(a) || (a.an + a.g < b.an + b.g ? -1 : 1));
}
function auMineAg(s) { const t = coT(s), a = t.hire && AGENCIES.find(a => a.kind === 'music' && !a.off && a.n === t.name); return a ? a.id : 'co'; }
function auStart(s) {
  const A = s.aud, y = calY(s), k = A.nx || (y % 2 === 0 ? 'big' : 'con');
  if (k !== 'big') { auNewCon(s); A.nx = 'big'; return; }
  for (const h of auHosts(s)) {
    if (!h.mine) { auNewBig(s, h); return; }
    if (auFull(s)) continue; const w = auMineWhy(s, h.g); if (coCeo(coT(s), 'music') || s.army) { if (w) continue; auNewBig(s, h); addRes(s, `CEO ${josa(ceoName(s, coT(s), 'music'), '이가')} 방송사의 제안을 받아들였다. 3월부터 연습생들이 데뷔 오디션 「${A.c.nm}」에 나간다.`); return; }
    auNewBig(s, h); A.c.wait = 1; queueEv(s, 'au_offer', 0, { y }); return;
  }
  auNewCon(s); A.nx = 'big';
}
function auNewBig(s, h) { const A = s.aud, N = Math.min(h.c, AU.big.n[1]); A.c = { k: 'big', y: calY(s), nm: auSeed(s, 'nm', () => auName(s, 'big')), ag: h.mine ? auMineAg(s) : h.ag, an: h.an, g: h.g, n: auK(N), rd: 0, L: [], M: [] }; if (h.mine) A.c.mine = 1; A.nx = 'con'; }
function auNewCon(s) { const A = s.aud; A.c = { k: 'con', y: calY(s), nm: auSeed(s, 'nm', () => auName(s, 'con')), n: 1, rd: 0, L: [], M: [], fr: auFreeIds(s) }; }
// 대표가 거절했다 (또는 답이 없었다): 다른 대형 기획사, 없으면 경연대회 (다음 해에 다시 데뷔 오디션 차례)
function auNo(s) { const A = s.aud, h = auHosts(s, true)[0]; const K = A.nk || {}, b = A.c.nm.split(' 시즌 ')[0]; if (K[b]) K[b]--; if (h) auNewBig(s, h); else { auNewCon(s); A.nx = 'big'; } }
// 내 회사의 그룹 자리가 다 찼나 (방송으로 새 그룹 · 솔로를 낼 수 없다)
function auFull(s) { const t = coT(s); return coGroupsF(t, 'music').filter(g => !g.proj).length >= coGrpCap(t, 'music'); }
// 내 회사에서 열 수 없는 까닭
function auMineWhy(s, g) { const t = coT(s), L = auRank(s, auElig(s, 'co').filter(z => z[1].g === g), 'big').slice(0, AU.big.n[1]); return coMakeWhy(s, 'idol') || (L.length < AU.big.n[0] ? `나갈 수 있는 연습생이 ${AU.big.n[0]}명은 있어야 한다` : coGrpFitWhy(s, t, 'idol', L.slice(0, auK(L.length)).map(x => x[0]))); }
// 회사가 바뀌었나: 그 회사를 플레이어가 맡음 · 돌려줌 · 문을 닫음
function auSync(s, c) {
  if (c.k !== 'big') return; const a = AG[c.ag], my = coOn(s) && coT(s).f.music && coFName(coT(s), 'music') === c.an;
  if (c.mine && !my) { delete c.mine; if (c.ag === 'co') auStop(s, c); } else if (!c.mine && my) c.mine = 1;
  if (!c.mine && !c.end && (!a || a.off || a.n !== c.an)) auStop(s, c);
}
function auStop(s, c) { const on = c.rd > 0 || c.mine; c.end = 1; c.cx = 1; if (on) addLog(s, `📰 ${josa(c.an, '이가')} 문을 닫으면서 데뷔 오디션 「${c.nm}」 방송이 중단됐다.`, 'news'); auHist(s, c); }

// ── 2월: 경연대회의 멘토 · 내 회사가 내보낼 연습생 ──
function auMTl(s, m) { if (m.id === 'me') return teachLv(me(s), m.k); const x = s.people[m.id], r = s.w.P[m.id]; return r && r.sk && r.sk[m.k] ? tpTeach(r, m.k) : x ? teachLv(x, m.k) : 50; }
// 업계 음악 트레이너 (업무 평가 0.6 · 지도력 0.4)
function auMents(s) {
  const o = [], v = (ev, tl) => (ev == null ? 60 : ev) * 0.6 + tl * 0.4;
  for (const a of tpAgs(s)) if (a.mkt === 'kr') for (const k of AU_MK) for (const r of tpTrL(s, a.id, k, a.n)) o.push([{ id: r.id, n: r.n, k, an: a.n, tr: r.tr }, v(r.ev, tpTeach(r, k))]);
  if (coOn(s) && coT(s).f.music) for (const x of coStaff(s, 'trainer', 'music')) if (AU_MK.includes(x.co.k)) o.push([{ id: x.id, n: x.name, k: x.co.k, an: coFName(coT(s), 'music'), tr: x.trait }, v(x.co.ev, teachLv(x, x.co.k))]);
  const t = auMeTr(s); if (t) o.push([{ id: 'me', n: me(s).name, k: t.k, an: t.agN, tr: me(s).trait }, v(rvEv(t), teachLv(me(s), t.k))]);
  return o.sort((a, b) => b[1] - a[1]);
}
function auMeTr(s) { const t = ldMe(s, 'trainer'), a = t && AG[t.ag]; return t && !t.hd && a && a.kind === 'music' && a.mkt === 'kr' && AU_MK.includes(t.k) ? t : null; }
function auFeb(s, c, late) {
  if (c.k !== 'con') { const t = auMeTr(s); if (t && t.ag === c.ag && !c.mine) { c.inv = 1; queueEv(s, 'au_ment', 0, { y: c.y }, true); } return; }
  auSeed(s, 'mt', () => {
    const T = auMents(s).slice(0, AU.con.top), me1 = T.some(x => x[0].id === 'me'), P = T.filter(x => x[0].id !== 'me'), o = [];
    while (o.length < 5 && P.length) { const x = U.wpick(P, z => Math.pow(Math.max(1, z[1] - 40), 2)); P.splice(P.indexOf(x), 1); o.push(x[0]); }
    c.M = o; if (me1 && !late) c.inv = 1; // 다섯째는 플레이어가 거절할 때
  });
  if (late) return;
  if (c.inv && !hasQ(s, 'au_ment')) queueEv(s, 'au_ment', 0, { y: c.y });
  if (coOn(s) && coT(s).f.music && !auFull(s)) { const E = auElig(s, 'co'); if (E.length) { if (coCeo(coT(s), 'music') || s.army) { c.snd = auSeed(s, 'sd', () => auRank(s, E, 'con', 3).slice(0, U.int(0, 2)).map(x => x[0])); if (c.snd.length) addRes(s, `CEO ${josa(ceoName(s, coT(s), 'music'), '이가')} ${josa(c.snd.map(id => s.people[id].name).join(', '), '을를')} 경연대회 「${c.nm}」에 내보내기로 했다.`); } else queueEv(s, 'au_send', 0, { y: c.y }); } }
}
// 예선 (소속 없는 지망생): 1월에 그해 지원자가 정해진다 (실력이 좋을수록 많이 지원한다). 붙을 가능성은 그 실제 지원자들과 견준 값
let AU_F = null;
function auFree(s) {
  const c = auC(s); if (AU_F && AU_F.c === c && AU_F.t === s.t) return AU_F.L;
  const I = new Map((c.fr || (c.fr = auFreeIds(s))).map((id, i) => [id, i])), L = s.tp.L.filter(r => I.has(r.id) && !r.ag && wPick(s, r.id, r, 'deb')).sort((a, b) => I.get(a.id) - I.get(b.id)).map(r => [r, auBase(auRV(s, r), 'con')]); AU_F = { c, t: s.t, L }; return L;
}
function auFreeIds(s) {
  const y = calY(s), B = s.tp.L.filter(r => r.k === 'idol' && !r.ag && !r.pw && !r.m && wPick(s, r.id, r, 'deb') && y - r.by >= AU.a && y - r.by <= TP.age.idol[1]);
  return B.map(r => { const v = auBase(auRV(s, r), 'con'), u = ((econSeed(`${s.w.id}:auf${y}:${r.id}`) >>> 0) + 1) / 4294967298; return [r.id, Math.log(u) / Math.exp((v - 40) / 5)]; }).sort((a, b) => b[1] - a[1]).slice(0, AU.con.ap).map(x => x[0]);
}
function auPhi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
function auPreP(s) { // 앞선 사람이 넷 아래일 가능성
  const n = AU.con.n - AU.con.ag, v = auBase(auQ(s, 'me'), 'con') + U.clamp(pm(s, 'audition', 0), -2, 2); let D = [1]; for (const x of auFree(s)) { const p = auPhi((x[1] - v) / (AU.con.nz * Math.SQRT2)), E = new Array(Math.min(n + 1, D.length + 1)).fill(0); D.forEach((d, i) => { if (i < E.length) E[i] += d * (1 - p); if (i + 1 < E.length) E[i + 1] += d * p; }); D = E; }
  return U.clamp(D.slice(0, n).reduce((a, d) => a + d, 0), 0.01, 0.99);
}
function auApWhy(s) {
  const c = auC(s); if (!c || c.k !== 'con' || c.rd || calM(s) > 1) return '지금은 참가자를 모집하지 않는다'; if (s.army) return '군 복무 중'; if (age(s) < AU.a || age(s) > 28) return `${AU.a}~28세만 나갈 수 있다`; if (artistContract(s)) return artistContractWhy(s); if (agencyContract(s)) return contractWhy(s); if (s.aud.H.some(h => h.k === 'con' && h.w[0] && h.w[0][0] === 'me')) return '경연대회에서 우승한 적이 있다'; if (c.ap) return '본선 명단을 기다리는 중';
  return AU_MK.some(k => lv(me(s), k) >= 15) ? '' : '보컬 · 랩 · 댄스 가운데 하나는 15레벨 이상이어야 한다';
}
ACT_APPLY.push({
  id: 'au_con', cat: 'music', ic: '🎤', get n() { const c = typeof S !== 'undefined' && S ? auC(S) : null; return c && c.k === 'con' ? `오디션 프로그램 「${c.nm}」 예선` : '오디션 프로그램 예선'; },
  show: s => { const c = auC(s); return !!c && c.k === 'con' && !c.rd && calM(s) <= 1 && age(s) >= AU.a && age(s) <= 28; },
  h: s => `기획사 연습생들과 겨뤄 우승자 한 명을 가린다. 우승하면 솔로 가수 계약 제안이 온다 · 3월부터 석 달 · ${AU_MK.some(k => lv(me(s), k) >= 15) && auQ(s, 'me') ? `본선에 오를 가능성 ${fmtPct(auPreP(s))}` : '보컬 · 랩 · 댄스 15레벨부터'}`,
  ok: s => !auApWhy(s), why: s => auApWhy(s),
  run: s => { const c = auC(s); c.ap = { p: Math.round(auPreP(s) * 1000) / 1000 }; return `오디션 프로그램 「${c.nm}」 예선에 지원했다. 본선 명단은 3월에 나온다.` + fx(s, { stress: 3 }); },
});
AA_OWN.au_con = ['none'];
{ const i = ACT_APPLY.findIndex(a => a.id === 'tv_aud_rap'); if (i >= 0) ACT_APPLY.splice(i + 1, 0, ACT_APPLY.pop()); } // 다른 오디션 프로그램 바로 아래에

// ── 3월: 참가자 · 멘토가 정해지고 첫 방송 ──
function auPt(id, q, ag, an) { return { id, n: q.n, g: q.g, by: q.by, tr: q.tr, ag, an, m: -1, rk: 0 }; }
function auCast(s, c) {
  AU_R = null; const L = c.k === 'big' ? auCastBig(s, c) : auCastCon(s, c);
  //   나갈 사람이 모자라게 됐으면 (그사이 회사를 나갔으면) 경연대회로 바꿔 연다
  if (!L) { const A = s.aud; auNewCon(s); A.nx = 'big'; auFeb(s, A.c, true); auCast(s, A.c); return; }
  c.L = L; c.N = L.length; c.rd = 1; AU_R = null;
  L.map(p => [p, auSk(auQ(s, p.id), c.k)]).sort((a, b) => b[1] - a[1]).forEach((x, i) => { x[0].s0 = i + 1; }); // 처음 실력의 차례 (멘토의 실적)
  if (c.k === 'big') c.n = auK(L.length);
  c.M = c.k === 'big' ? auMentBig(s, c) : auMentCon(s, c); auAssign(s, c); delete c.ap; delete c.snd; delete c.fr;
  if (auSee(s)) addLog(s, c.k === 'big' ? `📺 ${c.an}의 데뷔 오디션 「${c.nm}」 방송이 시작됐다. 연습생 ${c.N}명 가운데 ${c.n}명이 새 ${auGN(c.g)}으로 데뷔한다.` : `📺 경연대회 「${c.nm}」 방송이 시작됐다. 기획사 연습생과 지망생 ${c.N}명 가운데 우승자 한 명이 솔로 가수로 데뷔한다.`, 'news');
  const co = c.L.filter(p => p.ag === 'co'); if (co.length && c.k === 'con') addRes(s, `${josa(co.map(p => p.n).join(', '), '이가')} 경연대회 「${c.nm}」 본선에 올랐다.`);
  auWins(s, c, 0);
}
function auSee(s) { return everWorked(s) || age(s) >= AU.a; }
function auGN(g) { return g === '여' ? '걸그룹' : '보이그룹'; }
//   회사가 보는 플레이어의 자리: 최근 평가 순위가 위쪽 (AU.up — 셋째 안 · 15% 안)이면 적어도 n번째로 친다. 돌려주는 값: R 안의 자리 (없으면 -1)
function auMeUp(R, i, n) { const j = R.findIndex(z => z[0] === 'me'); if (j < n || !i || !i.rank || !i.pool || i.rank > Math.max(AU.up[0], Math.round(i.pool * AU.up[1]))) return j; R.splice(n - 1, 0, R.splice(j, 1)[0]); return n - 1; }
function auCastBig(s, c) {
  const ag = auHk(c), R0 = auRank(s, auElig(s, ag, 'big').filter(z => z[1].g === c.g), 'big'), R = (auMeUp(R0, (s.tracks || {}).idol, AU.big.n[1]), R0).slice(0, AU.big.n[1]);
  return R.length < AU.big.k[1] + 2 ? null : R.map(([id, q]) => auPt(id, q, ag, c.an));
}
function auCastCon(s, c) {
  const P = [], N = AU.con.ag, C = [], me0 = auQ(s, 'me');
  const send = (z, n) => { for (const [id, q] of z.R.slice(0, Math.min(n, N - P.length))) P.push(auPt(id, q, z.ag, z.an)); };
  if (c.snd && c.snd.length && coOn(s) && coT(s).f.music) { const E = auElig(s, 'co').filter(z => c.snd.includes(z[0])); send({ R: E, ag: 'co', an: coFName(coT(s), 'music') }, 3); }
  for (const a of tpAgs(s)) if (a.mkt === 'kr') { const E = auElig(s, a.id); if (E.length) C.push({ ag: a.id, an: a.n, t: a.tier, R: auRank(s, E, 'con', 3) }); }
  //   플레이어의 소속사는 언제나 내보낸다. 플레이어는 회사에서 셋째 안이면 나간다 — 세계 연습생과 견준 실력이나, 화면에 보이는 회사 평가 순위 (music.js t.rank — 데뷔조도 이것으로 뽑는다)로
  const i0 = (s.tracks || {}).idol, mi = i0 && i0.st === 'trainee' ? C.findIndex(z => z.ag === i0.ag) : -1; if (mi >= 0) { const z = C.splice(mi, 1)[0], i = auMeUp(z.R, i0, 3); send(z, i >= 0 && i < 3 ? i + 1 : U.int(1, AU.con.per[z.t])); }
  while (P.length < N && C.length) { const z = U.wpick(C, x => x.t); C.splice(C.indexOf(z), 1); send(z, U.int(1, AU.con.per[z.t])); }
  //   소속 없는 지망생: 예선 (플레이어는 보여 준 가능성 그대로)
  const ap = c.ap && me0 && !me0.ag ? U.chance(c.ap.p) : false; if (c.ap && !ap && me0) queueEv(s, 'au_pre', 0, { nm: c.nm, p: c.ap.p });
  if (ap) P.push(auPt('me', me0, '', auAgN(s, '')));
  for (const x of auFree(s).map(x => [x[0], x[1] + U.normal(0, AU.con.nz)]).sort((a, b) => b[1] - a[1]).slice(0, Math.max(0, AU.con.n - P.length))) P.push(auPt(x[0].id, auRV(s, x[0]), '', auAgN(s, '')));
  return P;
}
// 데뷔 오디션의 멘토: 그 회사 음악 트레이너 (분야마다 가장 잘 가르치는 사람부터 넷까지)
function auMentBig(s, c) {
  const o = [], put = (id, n, k, tr, v) => o.push([{ id, n, k, an: c.an, tr }, v]);
  if (c.mine) { for (const x of coStaff(s, 'trainer', 'music')) if (AU_MK.includes(x.co.k)) put(x.id, x.name, x.co.k, x.trait, teachLv(x, x.co.k)); }
  else for (const k of AU_MK) for (const r of tpTrL(s, c.ag, k, c.an)) put(r.id, r.n, k, r.tr, tpTeach(r, k));
  const t = auMeTr(s); if (c.inv === 2 && t && t.ag === c.ag) put('me', me(s).name, t.k, me(s).trait, 1e3);
  o.sort((a, b) => b[1] - a[1]); const F = AU_MK.map(k => o.find(x => x[0].k === k)).filter(Boolean);
  return F.concat(o.filter(x => !F.includes(x))).slice(0, 4).map(x => x[0]);
}
function auMentCon(s, c) {
  const M = c.M.filter(m => wcoAlive(s, m.id) || (s.people[m.id] && s.people[m.id].alive !== false)), t = auMeTr(s);
  return (c.inv === 2 && t ? [{ id: 'me', n: me(s).name, k: t.k, an: t.agN, tr: me(s).trait }] : []).concat(M).slice(0, 4);
}
// 참가자마다 담당 멘토 하나: 잘하는 분야가 맞는 멘토부터, 멘토마다 비슷한 수로 (플레이어가 가르치던 제자는 플레이어에게)
function auAssign(s, c) {
  const M = c.M, n = M.length; if (!n) return; const cap = Math.ceil(c.L.length / n), K = M.map(() => 0), t = auMeTr(s), my = M.some(m => m.id === 'me') && t && t.students || [];
  for (const p of c.L.filter(p => my.includes(p.id)).concat(c.L.filter(p => !my.includes(p.id)))) { const q = auQ(s, p.id), T = Math.max(1, ...AU_MK.map(k => q.lv(k))); let b = -1, bv = -1; M.forEach((m, i) => { if (K[i] >= cap) return; const v = 1 + q.lv(m.k) / T + (m.id === 'me' && my.includes(p.id) ? 9 : 0) - K[i] * 0.05; if (v > bv) { b = i; bv = v; } }); p.m = b; if (b >= 0) K[b]++; }
}
// 플레이어가 지금도 멘토인가 (그만두거나 회사를 옮겼으면 -1)
function auMi(s, c) { const i = c.M.findIndex(m => m.id === 'me'); if (i < 0) return -1; const t = auMeTr(s); return t && (c.k === 'con' || t.ag === c.ag) ? i : -1; }

// ── 4 · 5 · 6월: 경연 한 번 ──
function auPart(s, c) { // 아직 남아 있는 참가자 [기록, 지금 모습]. 등록한 자리를 떠난 사람은 하차
  const o = []; AU_R = null;
  for (const p of c.L) if (p.out == null) { const q = auQ(s, p.id); if (q && (q.ag === p.ag || (p.ag && auAgN(s, q.ag) === p.an))) { p.ag = q.ag; /* 그 회사를 플레이어가 맡았거나 돌려줬으면 지금 자리로 */ o.push([p, q]); continue; } p.out = 'x'; if (p.id === 'me') addRes(s, `「${c.nm}」에서 하차했다.`); }
  return o;
}
function auCoach(s, c, p, q, mi) { // 멘토의 코칭이 보태는 점수
  const m = c.M[p.m]; if (!m || (m.id === 'me' && mi < 0)) return 0;
  const tl = m.id === 'me' || wcoAlive(s, m.id) || s.people[m.id] ? U.clamp(auMTl(s, m), 0, 100) : 30, u = tl / 100, C = AU.co, k = m.id === 'me' ? c.mc || (AU_TR[m.tr] || AU_TR.calm)[1] : (AU_TR[m.tr] || AU_TR.calm)[1];
  if (k === 'bold') { p.cb = U.chance(auBoldP(q, c.k, tl)) ? 1 : 0; return p.cb ? C.bold.v : C.bold.x; }
  return k === 'base' ? C.base[0] + C.base[1] * u * u : C.charm[0] + C.charm[1] * u * u + C.charm[2] * Math.pow(U.clamp(auCh(q), 0, 100) / 100, 2);
}
function auBoldP(q, k, tl) { return auP2(AU.co.bold.p, (auSk(q, k) + tl) / 2); }
function auLeft(c, rd) { if (rd >= 3) return c.n; if (c.k === 'con') return Math.max(rd === 1 ? 3 : 2, Math.round(c.N * AU.con.left[rd - 1] / AU.con.n)); const T = c.N - c.n, a = c.N - Math.round(T * AU.big.cut[0]); return rd === 1 ? a : Math.max(c.n + 1, a - Math.round(T * AU.big.cut[1])); }
function auRound(s, c, rd) {
  const P = auPart(s, c), mi = auMi(s, c), D = AU.dir;
  for (const [p, q] of P) {
    const d = p.id === 'me' && c.md ? c.md : (AU_TR[q.tr] || AU_TR.calm)[0], ok = d === 'safe' || U.chance(auDirP(q, c.k, d)); delete p.cb;
    const v = auBase(q, c.k) + (d === 'safe' || ok ? D[d].v : D[d].x) + auCoach(s, c, p, q, mi) + U.normal(0, AU.luck) + (p.id === 'me' ? U.clamp(pm(s, 'audition', 0), -2, 2) : 0);
    p.z = Math.round((p.z == null ? v : v * (1 - AU.pr) + p.z * AU.pr) * 100) / 100; p.d = d; p.ok = ok ? 1 : 0;
  }
  P.sort((a, b) => b[0].z - a[0].z); const left = auLeft(c, rd), out = []; if (rd === 3 && c.k === 'big' && P.length < AU.big.k[1]) c.cx = 1; // 남은 사람이 모자라 그룹이 되지 못한다
  P.forEach(([p, q], i) => { p.pr = p.rk; p.rk = i + 1; if (i >= left) { p.out = rd; out.push([p, q]); } else if (rd === 3) { p.out = c.cx ? 3 : 'w'; out.push([p, q]); } });
  for (const [p, q] of out) auFans(s, c, p, q);
  delete c.md; delete c.mc;
  if (c.mine || c.L.some(p => p.ag === 'co')) auCoNews(s, c, rd, P);
  if (rd < 3) { c.rd = rd + 1; auWins(s, c, rd); return; }
  auFin(s, c, P);
}
// 방송으로 얻은 팬: 플레이어는 바로, 다른 사람은 이름값으로 (데뷔할 때 절반이 첫 팬)
function auFans(s, c, p, q) {
  const v = Math.round(AU[c.k].fan / Math.pow(p.rk, 1.1) * (0.4 + auSt(q) / 70)); p.af = v;
  if (p.id === 'me') { s.fans.kr += v; addFame(s, p.rk === 1 ? 8 : p.rk <= 3 ? 6 : p.rk <= 6 ? 4 : p.rk <= 12 ? 2 : 1); return; }
  const z = q.src === 'tp' ? q.q : q.x; z.af = [Math.round(auAf(s, z) + v), calY(s)];
}
function auCoNews(s, c, rd, P) {
  const nm = `${c.k === 'big' ? '데뷔 오디션' : '경연대회'} 「${c.nm}」 ${rd === 3 ? '최종' : rd + '차'} 순위`, L = P.map(x => x[0]);
  if (c.mine) addRes(s, `${nm}: ${L.slice(0, 3).map(p => `${p.rk}위 ${p.n}`).join(' · ')}${rd < 3 && L.some(p => p.out === rd) ? ` · 탈락 ${L.filter(p => p.out === rd).map(p => p.n).join(', ')}` : ''}`);
  else { const M = L.filter(p => p.ag === 'co'); if (M.length) addRes(s, `${nm}: ${M.map(p => `${p.n} ${p.rk}위${p.out === rd ? ' (탈락)' : ''}`).join(' · ')}`); }
}

// ── 6월: 끝난 뒤 ──
function auFin(s, c, P) {
  const W = c.L.filter(p => p.out === 'w').sort((a, b) => a.rk - b.rk), mi = auMi(s, c); c.end = 1; auWins(s, c, 3); const h = auHist(s, c);
  if (c.k === 'big') auFinBig(s, c, W, h); else auFinCon(s, c, W, h);
  if (mi >= 0) queueEv(s, 'au_mres', 0, auMres(s, c, mi), true);
}
// 진짜 사람인 동기를 업계로 (플레이어 없이 데뷔하는 동기)
function auRecOf(s, p) { const r = s.tp.L.find(z => z.id === p.id); if (r) return r; const x = s.people[p.id]; if (!x || !x.trainee) return null; const o = tpFromP(s, x, 'idol', AG[x.trainee], x.tam == null ? s.t - 12 : x.tam); if (x.af) { o.af = x.af; delete x.af; } relTo(x, '친구'); x.trainee = null; return o; }
function auFinBig(s, c, W, h) {
  const who = W.map(p => p.n).join(' · '), say = (gn, n) => { if (auSee(s)) addLog(s, `📺 데뷔 오디션 ${josa(`「${c.nm}」`, '이가')} 끝났다. ${c.an}의 새 ${gn ? auGN(c.g) + ' ' + josa(`「${gn}」`, '으로') : auGN(c.g) + '으로'} ${n}명이 데뷔한다. (${who})`, 'news'); };
  if (c.cx) { if (auSee(s)) addLog(s, `📺 데뷔 오디션 ${josa(`「${c.nm}」`, '이가')} 끝났지만 남은 사람이 모자라 새 그룹은 나오지 않았다.`, 'news'); return; }
  if (W.some(p => p.id === 'me')) {
    //   플레이어의 그룹: 함께 남은 참가자가 그대로 멤버
    const t = s.tracks.idol, ids = [];
    for (const p of W) if (p.id !== 'me') { const x = s.people[p.id], r = s.tp.L.find(z => z.id === p.id); if (r && x) { tpReal(s, x, r); x.ind = true; tpTake(s, [r.id]); ids.push(x.id); /* 돌아온 진짜 사람: 아는 사이 그대로 */ } else if (r) ids.push(tpMate(s, r, { rel: '멤버', job: '아이돌', met: `「${c.nm}」 참가자` }).id); else if (x) ids.push(x.id); }
    t.team = true; t.prep = 6; say('', W.length); queueEv(s, 'idol_debut', 0, { fix: ids, audY: c.y }); return;
  }
  if (c.mine) { s.aud.nw = { y: c.y, nm: c.nm, k: 'big', ids: W.map(p => p.id) }; say('', W.length); auNameQ(s); return; }
  const R = W.map(p => auRecOf(s, p)).filter(Boolean), n = R.length >= 2 ? tpDebut(s, 'idolg', false, R) : null; AU_R = null;
  if (n) { h.gp = n.n; h.gi = n.id; } say(n ? n.n : '', W.length);
}
function auFinCon(s, c, W, h) {
  const w = W[0], F = c.L.filter(p => !p.ag && p.out !== 'x').sort((a, b) => a.rk - b.rk); if (!w) { h.cx = 1; return; }
  const news = an => { if (auSee(s)) addLog(s, `📺 경연대회 「${c.nm}」 우승은 ${josa(w.n, '이가')} 차지했다.${an ? ` ${an}에서 솔로 가수로 데뷔한다.` : ''}`, 'news'); };
  if (w.id === 'me') news(w.ag ? w.an : '');
  else if (w.ag === 'co') { s.aud.nw = { y: c.y, nm: c.nm, k: 'con', ids: [w.id] }; news(w.an); auNameQ(s); }
  else { const r = auRecOf(s, w); if (r) { if (!r.ag) { const a = auPickAg(s, r, AU.tw[0], true); if (!(a && kidAsk(s, r, 'ag:' + a.id, 'solo') /* v472 */)) auJoin(s, r, a); } const n = r.ag ? tpDebut(s, 'solo', false, [r]) : null; AU_R = null; if (n) { h.gp = n.n; h.gi = n.id; h.ga = n.ag; } news(n ? n.ag : ''); } }
  //   소속 없이 본선에 오른 지망생: 순위가 높을수록 (소속 없는 사람 가운데) 기획사 연습생으로
  F.forEach((p, i) => {
    if (p === w || !U.chance(auTakeP(i))) return;
    if (p.id === 'me') { const O = []; for (let k = U.chance(auTakeP(i)) ? 2 : 1; k > 0; k--) { const a = auPickAg(s, null, AU.tw[1], false, O); if (a) O.push(a.id); } if (O.length) queueEv(s, 'au_pick', 0, { nm: c.nm, rk: p.rk, ags: O }); return; }
    const r = s.tp.L.find(z => z.id === p.id); if (r && !r.ag && !TP_OD[r.k] /* 먼저 떨어진 뒤 꿈을 접거나 (v412) 바꾼 아이 */) { const a = auPickAg(s, r, AU.tw[1]); if (a && !kidAsk(s, r, 'ag:' + a.id, 'idol') /* v472 */) { auJoin(s, r, a); (h.tk = h.tk || []).push([p.id, a.n]); } }
  });
}
function auTakeP(i) { return AU.take[i] || 0; }
// 데려갈 기획사: 자리가 있는 곳 가운데 크기 무게대로 (우승자는 자리를 만들어서라도)
function auPickAg(s, r, T, any, no) {
  const g = r ? r.g : me(s).g, L = tpAgs(s).filter(a => a.mkt === 'kr' && T[a.tier] > 0 && !(no && no.includes(a.id)) && (r || !agCut(s, a.id)) && (any || s.tp.L.reduce((n, z) => n + (z.ag === a.id && z.g === g ? 1 : 0), 0) < tpSeats(s, a)));
  return L.length ? U.wpick(L, a => T[a.tier]) : null;
}
function auJoin(s, r, a) { if (!a) return; r.ag = a.id; r.am = s.t; delete r.ap; delete r.ac; if (typeof schAgIn === 'function') schAgIn(s, r, a); }
// 지난 프로그램: 최근 AU.keep번은 순위표까지, 그 앞은 한 줄만
function auHist(s, c) {
  const A = s.aud, W = c.L.filter(p => p.out === 'w').sort((a, b) => a.rk - b.rk), h = { y: c.y, k: c.k, nm: c.nm, w: W.map(p => [p.id, p.n, p.an]) }; if (c.k === 'big') { h.an = c.an; h.g = c.g; } if (c.cx) h.cx = 1;
  if (c.L.length) { h.R = auOrd(c.L).map(p => [p.id, p.n, p.by, p.an, p.rk, p.out]); h.M = c.M.map(m => [m.id, m.n, m.k, m.an]); }
  A.H.push(h); for (const x of A.H.slice(0, -AU.keep)) { delete x.R; delete x.M; delete x.tk; } return h;
}
function auOrd(L) { return L.slice().sort((a, b) => (a.out === 'x') - (b.out === 'x') || (a.rk || 99) - (b.rk || 99)); }
// 새 그룹 이름이 정해졌을 때 지난 기록에
function auGp(s, y, n) { const h = s.aud && s.aud.H.find(h => h.y === y); if (h) h.gp = n; }

// ── 내 회사의 새 그룹 (솔로) 이름 ──
function auNwP(s) { const w = s.aud && s.aud.nw; return w && coOn(s) && coT(s).f.music ? w.ids.map(id => s.people[id]).filter(x => x && x.alive !== false && x.co && x.co.role === 'tr') : []; }
function auNameQ(s) { if (coCeo(coT(s), 'music') || s.army) auNameAuto(s); else queueEv(s, 'au_name', 0, { y: s.aud.nw.y }, true); }
function auNwDef(s) { const P = auNwP(s), used = new Set(), sn = {}; for (const x of P) { let n = callName(x.name); if (used.has(n)) n = x.name; for (let i = 2; used.has(n); i++) n = `${callName(x.name)}${i}`; used.add(n); sn[x.id] = n; } return { name: P.length === 1 ? sn[P[0].id] : newGroupName(s, P.length), fandom: U.pick(FANDOM_NAMES), sn }; }
function auNameAuto(s) { const w = s.aud.nw, P = auNwP(s); if (!P.length) { auNwGive(s); return null; } const d = auNwDef(s), C = coCeo(coT(s), 'music'), g = auNameSet(s, d.name, d.fandom, d.sn); addRes(s, `${C ? `CEO ${josa(ceoName(s, coT(s), 'music'), '이가')} ` : ''}「${w.nm}」에서 뽑힌 ${P.length > 1 ? `${P.length}명의 그룹 이름을 「${g.name}」` : `${josa(P[0].name, '의')} 활동 이름을 「${g.name}」`}${josa(g.name, '으로').slice(g.name.length)} 정했다.`); if (!(C && ceoOpen(s, 'co_sig', { gid: g.id }))) queueEv(s, 'co_sig', 0, { gid: g.id }, true); return g; }
// 이름을 정하기 전에 회사를 돌려줬다 (물러남 · 세대교체): 연습생들이 돌아간 그 회사에서 그대로 데뷔한다
function auNwGive(s) { const w = s.aud.nw; delete s.aud.nw; const R = w.ids.map(id => s.tp.L.find(r => r.id === id && r.ag)).filter(Boolean); if (R.length < (w.k === 'big' ? 2 : 1)) return null; const n = tpDebut(s, w.k === 'big' ? 'idolg' : 'solo', false, R), h = s.aud.H.find(h => h.y === w.y); AU_R = null; if (n && h) { h.gp = n.n; h.gi = n.id; if (w.k === 'con') h.ga = n.ag; } return n; }
function auNameSet(s, name, fandom, SN) { const w = s.aud.nw, P = auNwP(s); coTdAdd(s, coT(s), 'music', 'dmS', P.reduce((a, x) => a + Math.max(0, s.t - (x.co.since == null ? s.t : x.co.since)), 0) / Math.max(1, P.length), 'dmN'); const g = coMakeGroup(s, coT(s), 'idol', name, P.map(x => x.id), fandom); for (const x of P) x.co.sn = SN[x.id]; auGp(s, w.y, name); delete s.aud.nw; return g; }

// ── 플레이어의 창 ──
// 그 회차의 표 (창이 뜰 때의 순위 그대로 남긴다)
function auSnap(s, c, rd) { return c.L.filter(p => p.out !== 'x' && (p.out == null || p.out === 'w' || p.out >= rd)).sort((a, b) => a.rk - b.rk || 0).map(p => { const m = c.M[p.m], q = rd ? null : auQ(s, p.id); return [p.id, p.n, p.by, p.an, m ? m.n : '', p.rk, p.pr || 0, p.out == null ? 0 : p.out === 'w' ? 2 : 1, q ? AU_MK.slice().sort((a, b) => q.lv(b) - q.lv(a))[0] : '', p.m]; }); }
// 참가자의 소감: 그 회차에 떨어진 사람 가운데 가장 앞선 사람 · 마지막에는 가장 앞선 데뷔 멤버 (우승자). f: 그 가운데서만 (멘토가 맡은 참가자)
function auSpk(c, rd, f) { if (!rd || c.cx) return null; const L = c.L.filter(p => p.id !== 'me' && p.out !== 'x' && (!f || f(p))).sort((a, b) => a.rk - b.rk), w = rd === 3 && L.find(p => p.out === 'w'), p = w || L.find(p => p.out === rd); return p ? [p.n, auSay(p.tr, w ? 1 : 0)] : null; }
const auSpkTx = d => d.sy ? `\n\n${d.sy[0]}: "${d.sy[1]}"` : '';
function auWins(s, c, rd) {
  const p = c.L.find(p => p.id === 'me'), mi = auMi(s, c), b = { y: c.y, k: c.k, nm: c.nm, an: c.an, N: c.N, n: c.n, rd, cx: c.cx };
  if (p && (p.out == null || p.out === 'w' || (p.out !== 'x' && p.out === rd))) { const m = c.M[p.m], L = c.L.filter(z => z.out !== 'x' && (z.out == null || z.out === 'w' || z.out === rd)).length; queueEv(s, 'au_rank', 0, Object.assign({ R: auSnap(s, c, rd), me: { rk: p.rk, out: p.out == null ? 0 : p.out === 'w' ? 2 : 1, d: p.d, ok: p.ok, af: p.af || 0, ag: p.ag, an: p.an }, m: m ? [m.n, m.an, m.k] : null, say: rd && m ? auSay(m.tr, p.rk <= Math.ceil(L / 2) ? 2 : 3) : '', sy: auSpk(c, rd) }, b), true); }
  if (mi >= 0 && rd < 3) { const My = c.L.filter(z => z.m === mi && z.out !== 'x' && (z.out == null || z.out === rd)); if (My.length) queueEv(s, 'au_rank', 0, Object.assign({ men: 1, mi, R: auSnap(s, c, rd), left: My.filter(z => z.out == null).length, sy: auSpk(c, rd, z => z.m === mi) }, b), true); }
}
function auTblHTML(s, d) {
  const y = calY(s), con = d.k === 'con', H = (d.rd ? ['순위'] : []).concat(['이름', '나이'], con ? ['소속'] : [], ['멘토'], d.rd ? ['결과'] : ['가장 잘하는 것']);
  const row = r => { const my = d.men ? r[9] === d.mi : r[0] === 'me', ch = d.rd > 1 && r[6] ? r[6] - r[5] : 0; return `<tr class="${my ? 'rec' : ''}">${(d.rd ? [`${r[5]}위${ch ? ` <small class="au-${ch > 0 ? 'u' : 'd'}">${ch > 0 ? '▲' : '▼'}${Math.abs(ch)}</small>` : ''}`] : []).concat([U.esc(r[1]), `${y - r[2]}세`], con ? [U.esc(r[3])] : [], [U.esc(r[4] || '-')], d.rd ? [r[7] === 2 ? (con ? '우승' : '데뷔') : r[7] ? (con && d.rd === 3 ? (r[5] === 2 ? '준우승' : '최종 진출') : '탈락') : '통과'] : [r[8] ? SKILLS[r[8]].n : '-']).map(x => `<td>${x}</td>`).join('')}</tr>`; };
  return `<div class="tbl-wrap au-tbl"><table class="ev-tbl"><thead><tr>${H.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${d.R.map(row).join('')}</tbody></table></div>`;
}
const auKn = d => d.k === 'big' ? `${d.an} 데뷔 오디션` : '경연대회', auMT = m => `${m[0]} (${m[1]} · ${SKILLS[m[2]].n} 트레이너)`;
function auRankTx(s, d) {
  const M = d.me, y = s.aud && auC(s);
  if (d.men) return d.rd ? `${d.rd}차 순위가 나왔다. 플레이어가 맡은 참가자는 ${d.left}명 남았다.${auSpkTx(d)}` : `「${d.nm}」 첫 방송이 나갔다. 플레이어가 맡은 참가자는 ${d.left}명이다.`;
  if (!d.rd) return `${d.k === 'big' ? `${d.an}의 새 그룹을 뽑는 데뷔 오디션 「${d.nm}」에 플레이어가 나간다. ${d.N}명 가운데 ${d.n}명이 데뷔한다.` : M.ag ? `${josa(M.an, '이가')} 경연대회 「${d.nm}」에 플레이어를 내보냈다. ${d.N}명이 겨뤄 우승자 한 명이 솔로 가수로 데뷔한다.` : `예선을 뚫고 경연대회 「${d.nm}」 본선 ${d.N}명에 들었다. 우승자 한 명이 솔로 가수로 데뷔한다.`}${d.m ? `\n담당 멘토: ${auMT(d.m)}` : ''}`;
  const st = M.d === 'safe' ? '흔들림 없이 무대를 마쳤다.' : M.d === 'hard' ? (M.ok ? '어려운 파트를 해내자 객석이 들썩였다.' : '승부를 건 파트에서 음이 흔들렸다.') : M.ok ? '카메라가 플레이어의 표정을 오래 담았다.' : '표정이 어색하게 잡혔다.';
  const rs = d.rd === 3 ? (M.out === 2 ? (d.k === 'big' ? `최종 ${M.rk}위. 데뷔 멤버로 이름이 불렸다!` : '최종 1위. 우승이다!') : `최종 ${M.rk}위. ${d.cx ? '남은 사람이 모자라 새 그룹은 나오지 않았다.' : d.k === 'big' ? '데뷔 멤버에는 들지 못했다.' : '우승은 놓쳤다.'}`) : M.out ? `${d.rd}차 순위 ${M.rk}위로 탈락했다.` : `${d.rd}차 순위 ${M.rk}위로 다음 무대에 오른다.`;
  return `${st} ${rs}${d.m && d.say ? `\n\n멘토 ${d.m[0]}: "${d.say}"` : ''}${auSpkTx(d)}${M.out ? `\n\n방송으로 생긴 팬 ${fmtFans(M.af)}` : ''}`;
}
E({
  id: 'au_rank', tag: 'career', wide: true, keepPop: true, cat: (s, d) => d.men ? '오디션 멘토' : auKn(d), bg: (s, d) => d.men ? 'practice' : 'waiting',
  title: (s, d) => d.rd === 3 ? `「${d.nm}」 최종 순위` : d.rd ? `「${d.nm}」 ${d.rd}차 순위` : `「${d.nm}」 참가자`,
  html: (s, d) => `<div class="m-text">${rich(auRankTx(s, d))}</div>${auTblHTML(s, d)}`,
  text: (s, d) => auRankTx(s, d),
  ch(s, d) {
    const c = auC(s), on = c && c.y === d.y && !c.end && c.rd === d.rd + 1;
    if (d.men) {
      if (!on || !d.left || auMi(s, c) !== d.mi) return [{ t: '확인', f: () => '' }];
      const tl = U.clamp(auMTl(s, c.M[d.mi]), 0, 100), My = c.L.filter(p => p.m === d.mi && p.out == null).map(p => auQ(s, p.id)).filter(Boolean), bp = My.length ? My.reduce((a, q) => a + auBoldP(q, c.k, tl), 0) / My.length : 0;
      return ['base', 'bold', 'charm'].map(k => ({ t: AU_CT[k][0], h: k === 'bold' ? `성공할 가능성 ${fmtPct(bp)} · 통하면 점수가 크게 오르고, 어긋나면 떨어진다` : k === 'base' ? '플레이어의 가르치는 실력만큼 고르게 오른다' : '참가자의 매력이 좋을수록 더 오른다', f: s => { c.mc = k; const t = auMeTr(s); if (t && has(me(s), 'edu')) practice(s, me(s), 'edu', 1); return `「${d.nm}」 ${d.rd + 1}차 무대 코칭: ${AU_CT[k][1]}` + fx(s, { stress: 2 }); } }));
    }
    const M = d.me; if (on && !M.out) { const q = auQ(s, 'me'); if (q) return ['safe', 'hard', 'show'].map(k => ({ t: AU_DT[k][0], h: k === 'safe' ? '크게 잃을 것도 얻을 것도 없다' : `성공할 가능성 ${fmtPct(auDirP(q, c.k, k))} · ${k === 'hard' ? '해내면 순위가 크게 뛰고, 실수하면 크게 밀린다' : '통하면 순위가 오르고, 어긋나면 조금 밀린다'}`, f: s => { c.md = k; return `${d.rd ? `「${d.nm}」 ${d.rd}차 순위 ${M.rk}위. ` : `「${d.nm}」에 나간다. `}다음 무대는 ${josa(AU_DT[k][1], '으로')} 준비한다.` + fx(s, { stress: AU.dir[k].st }); } })); }
    const ms = s => milestone(s, `${age(s)}세에 ${d.k === 'big' ? '데뷔 오디션' : '경연대회'} 「${d.nm}」에서 ${d.k === 'con' && M.out === 2 ? '우승했다' : `${M.rk}위를 했다`}.`), log = `「${d.nm}」 ${d.k === 'con' && M.out === 2 ? '우승' : `${d.rd === 3 ? '최종 ' : ''}${M.rk}위`}.`;
    if (M.out === 2 && d.k === 'big') return [{ t: '데뷔 준비로 넘어간다', f: s => { ms(s); return `${log} 데뷔가 정해졌다!` + fx(s, { stress: -6 }); } }];
    if (M.out === 2) {
      const type = bestSoloType(s), t = s.tracks.idol;
      if (M.ag && t && t.st === 'trainee') return [{ t: `솔로 ${soloTypeAs(type)} 데뷔한다`, f: s => { ms(s); return `${log} ${soloDebutFromTr(s, type)}` + fx(s, { stress: -6 }); } }];
      if (d.of == null) d.of = artistContract(s) ? [] : tvAudAgs(s, '우승', type); const L = d.of.filter(id => AG[id]);
      if (L.length && !artistContract(s)) return tvAudCh(s, { show: d.nm, type, res: '우승' }, L, ms, log, `${log} 계약 제안은 ${L.length > 1 ? '모두 ' : ''}거절했다.`);
    }
    return [{ t: '확인', f: s => { ms(s); return `${log} 방송으로 팬 ${fmtFans(M.af)} 생겼다.` + fx(s, { stress: M.rk <= d.N / 2 ? -3 : 5 * pm(s, 'loseStress') }); } }];
  },
});
E({
  id: 'au_pre', cat: '경연대회', title: '예선 결과', tag: 'career', bg: 'waiting',
  text: (s, d) => `경연대회 「${d.nm}」 본선 명단에 플레이어의 이름은 없었다.`,
  ch: (s, d) => [{ t: '다시 준비한다', f: s => `「${d.nm}」 예선에서 떨어졌다.` + fx(s, { stress: 3 * pm(s, 'loseStress') }) }],
});
// 연습생 계약 이야기가 깨지면 남은 회사 가운데 다시 고른다 (music.js NEGO.idol)
function auBack(s, d) { const b = d && d.auB; if (b && b.ags.length) queueEv(s, 'au_pick', 0, { nm: b.nm, rk: b.rk, ags: b.ags }, true); }
E({
  id: 'au_pick', cat: '경연대회', title: '연습생 영입 제안', tag: 'career', bg: 'meeting', keepPop: true,
  init(s, d) { d.ags = d.ags.filter(id => AG[id] && !AG[id].off && !agCut(s, id)); if (!d.ags.length || agencyContract(s) || s.army) d.skip = true; },
  text: (s, d) => `경연대회 「${d.nm}」에서 ${d.rk}위에 오른 플레이어를 눈여겨본 ${d.ags.length > 1 ? '기획사들에서' : '기획사에서'} 연습생 계약을 하자는 연락이 왔다.`,
  ch: (s, d) => d.ags.map(id => { const a = AG[id], auB = { nm: d.nm, rk: d.rk, ags: d.ags.filter(x => x !== id) }, k = age(s) <= 20 ? 'idol' : 'solo'; return { t: `${a.n} 계약서를 받아 본다`, ok: s => !agencyContract(s), h: `${SR_SIZE[a.tier]} · ${a.con} · ${k === 'solo' ? '솔로 연습생' : '아이돌 연습생'}`, f: s => startNego(s, { kind: 'idol', ag: a.id, agN: a.n, months: 84 + coLongC(a), cut: a.cut, k2: k, stype: k === 'solo' ? bestSoloType(s) : undefined, trC: trContractText(s), lev: 0.35, auB }) }; }).concat([{ t: d.ags.length > 1 ? '모두 거절한다' : '거절한다', no: 1, f: () => `「${d.nm}」 뒤에 온 연습생 제안을 거절했다.` }]),
});
E({
  id: 'au_ment', cat: '오디션 멘토', title: '멘토 섭외', tag: 'career', bg: 'meeting', keepPop: true,
  cond: (s, d) => { const c = auC(s); return !!c && c.y === d.y && c.inv === 1 && !c.rd && !!auMeTr(s); },
  text: (s, d) => { const c = auC(s), t = auMeTr(s); return c.k === 'big' ? `${josa(c.an, '이가')} 3월부터 데뷔 오디션 ${josa(`「${c.nm}」`, '을를')} 연다. 회사에서 플레이어에게 ${SKILLS[t.k].n} 멘토를 맡아 달라고 했다.` : `경연대회 「${c.nm}」 제작진이 플레이어에게 멘토로 나와 달라고 연락했다. "참가자들이 꼭 배우고 싶어 하는 선생님이라고 들었어요."`; },
  ch: s => { const c = auC(s), t = auMeTr(s), f = Math.round(t.sal * AU.fee[c.k]); return [{ t: '멘토로 나간다', h: `3월부터 석 달 · 출연료 ${fmtWon(f)}`, f: s => { c.inv = 2; c.fee = f; return `「${c.nm}」의 멘토로 나가기로 했다.` + fx(s, { stress: 2 }); } }, { t: '거절한다', no: 1, f: () => { c.inv = 0; return `「${c.nm}」의 멘토 제안을 거절했다.`; } }]; },
});
// 멘토의 끝: 맡은 참가자가 처음 실력의 차례보다 얼마나 올라갔나 → 올해 실적
function auMres(s, c, mi) { const My = c.L.filter(p => p.m === mi && p.out !== 'x').sort((a, b) => a.rk - b.rk), v = My.length ? My.reduce((a, p) => a + (p.s0 || p.rk) - p.rk, 0) / My.length : 0; return { nm: c.nm, k: c.k, fee: c.fee || 0, sy: auSpk(c, 3, p => p.m === mi), R: My.map(p => [p.n, p.an, p.rk, p.out === 'w' ? 1 : 0]), g: U.clamp(1 + AU.rep[0] * v + (c.k === 'con' && My.some(p => p.out === 'w') ? 1 : 0), AU.rep[1], AU.rep[2]) }; }
E({
  id: 'au_mres', cat: '오디션 멘토', title: (s, d) => `${josa(`「${d.nm}」`, '을를')} 마치고`, tag: 'career', bg: 'practice', keepPop: true,
  init(s, d) { const t = s.tracks.trainer; d.g1 = t && t.st === 'active' ? empRep(s, 'trainer', t, d.g) : 0; if (d.fee) earn(s, d.fee, '방송 출연료', 'trainer'); if (has(me(s), 'scout')) practice(s, me(s), 'scout', 1.5); addFame(s, d.k === 'con' ? 2 : 1); },
  text: (s, d) => `맡은 참가자\n${d.R.map(r => `· ${r[0]}${d.k === 'con' ? ` (${r[1]})` : ''} ${r[2]}위${r[3] ? (d.k === 'con' ? ' · 우승' : ' · 데뷔') : ''}`).join('\n')}\n\n출연료 ${fmtWon(d.fee)}${d.g1 ? `\n올해 실적 ${rvG(d.g1)}` : ''}${auSpkTx(d)}`,
  ch: (s, d) => [{ t: '확인', f: s => { const b = d.R[0]; milestone(s, `${age(s)}세에 「${d.nm}」의 멘토로 나갔다.`); return `「${d.nm}」 멘토를 마쳤다.${b ? ` 가장 순위가 높은 참가자: ${b[0]} ${b[2]}위.` : ''}`; } }],
});
E({
  id: 'au_offer', cat: '방송사 제안', title: '데뷔 오디션 제안', tag: 'career', bg: 'meeting', keepPop: true,
  cond: (s, d) => { const c = auC(s); return !!c && !!c.wait && c.y === d.y && coOn(s) && !!coT(s).f.music; },
  text: s => { const c = auC(s), L = auRank(s, auElig(s, 'co').filter(z => z[1].g === c.g), 'big').slice(0, AU.big.n[1]); c.n = auK(L.length); return `방송사에서 데뷔 오디션 ${josa(`「${c.nm}」`, '을를')} 함께하자고 한다. 3월부터 석 달 동안 연습생들이 겨루고, 끝까지 남은 ${c.n}명이 6월에 새 ${auGN(c.g)}으로 데뷔한다.\n\n나갈 연습생 (${L.length}명)\n${L.map(([, q]) => `· ${q.n} (${calY(s) - q.by}세)`).join('\n')}`; },
  ch: s => { const c = auC(s), w = auMineWhy(s, c.g); return [{ t: '방송에 내보낸다', ok: () => !w, h: w, f: s => { delete c.wait; return `데뷔 오디션 ${josa(`「${c.nm}」`, '을를')} 하기로 했다. 첫 방송은 3월이다.`; } }, { t: '거절한다', no: 1, f: s => { const n = c.nm; auNo(s); return `방송사의 데뷔 오디션 「${n}」 제안을 거절했다.`; } }]; },
});
E({
  id: 'au_send', cat: '경연대회', title: '내보낼 연습생', tag: 'career', bg: 'practice',
  cond: (s, d) => { const c = auC(s); return !!c && c.k === 'con' && c.y === d.y && !c.rd && coOn(s) && !!coT(s).f.music && auElig(s, 'co').length > 0; },
  text: s => `경연대회 「${auC(s).nm}」에 내보낼 연습생을 정하자. 우승하면 6월에 솔로 가수로 데뷔한다. 3월부터 석 달 동안 방송한다.`,
  tbl(s) { const p = me(s), y = calY(s), E = auElig(s, 'co'); return { cols: [['n', '이름'], ['a', '나이'], ['g', '성별']].concat(AU_MK.map(k => [k, SKILLS[k].n]), [['lk', '외모'], ['ps', '최근 1년 통과']]), rows: E.map(([id, q]) => { const x = q.x, c = { n: [x.name, x.name], a: [y - x.by, `${y - x.by}세`], g: [x.g, gNn(x)], lk: coCellTal(x.tal.looks), ps: [tqN(x.co.ep), `${tqN(x.co.ep)}번`] }; for (const k of AU_MK) c[k] = has(x, k) ? coCellLv(p, x, k, true) : [-1, '-']; return { k: id, cells: c }; }), sort: ['vocal', -1], ckN: '참가', cnt: { n: '고른 연습생', min: 0, max: 3 } }; },
  form: s => auElig(s, 'co').map(([id, q]) => ({ k: id, type: 'check', label: q.n })),
  submitT: () => '이대로 정한다', sim: () => ({}),
  submit(s, d, v) { const c = auC(s), I = auElig(s, 'co').map(z => z[0]).filter(id => albOn(v, id)); if (I.length > 3) return { err: `세 명까지 내보낼 수 있어요 (지금 ${I.length}명)` }; c.snd = I; return { log: I.length ? `${josa(I.map(id => s.people[id].name).join(', '), '을를')} 경연대회 「${c.nm}」에 내보내기로 했다.` : `경연대회 「${c.nm}」에는 아무도 내보내지 않기로 했다.` }; },
});
E({
  id: 'au_name', cat: '그룹 만들기', tag: 'career', bg: 'meeting', keepPop: true,
  title: s => auNwP(s).length === 1 ? '솔로 활동 이름 정하기' : '새 그룹 이름 정하기',
  cond: (s, d) => !!s.aud && !!s.aud.nw && s.aud.nw.y === d.y && auNwP(s).length > 0,
  init(s, d) { Object.assign(d, auNwDef(s)); },
  text: s => { const w = s.aud.nw, P = auNwP(s); return w.k === 'con' ? `${josa(P[0].name, '이가')} 경연대회 「${w.nm}」에서 우승했다. 솔로로 데뷔할 활동 이름과 팬덤 이름을 정하자.` : `데뷔 오디션 「${w.nm}」에서 끝까지 남은 ${P.length}명이 데뷔한다. 그룹 이름과 멤버 예명을 정하자.`; },
  form: (s, d) => { const P = auNwP(s), so = P.length === 1; return [{ k: 'name', label: so ? '활동 이름 (솔로)' : '그룹 이름', value: d.name, max: so ? 10 : 16 }, { k: 'fandom', label: '팬덤 이름', value: d.fandom, max: 12 }].concat(so ? [] : P.map(x => ({ k: 'sn_' + x.id, label: `${x.name} (${gNn(x)} · ${pAge(s, x)}세) 예명`, value: d.sn[x.id] || '', max: 10 }))); },
  submit(s, d, v) {
    const P = auNwP(s), so = P.length === 1, name = (v.name || '').trim(), fandom = (v.fandom || '').trim(), SN = {}; if (!name) return { err: '이름을 적어 주세요' }; if (!fandom) return { err: '팬덤 이름을 적어 주세요' };
    for (const x of P) SN[x.id] = so ? name.slice(0, 10) : (v['sn_' + x.id] || '').trim(); const L = Object.values(SN); if (L.some(x => !x)) return { err: '예명을 모두 적어 주세요' }; const dup = L.find((x, i) => L.indexOf(x) !== i); if (dup) return { err: `'${dup}' 예명이 겹쳐요. 같은 그룹 안에서는 달라야 해요` };
    const nm = s.aud.nw.nm, g = auNameSet(s, name, fandom, SN); fireEvent(s, 'co_sig', { gid: g.id }); return { log: `「${nm}」에서 뽑힌 ${so ? `${josa(P[0].name, '이가')} 솔로 「${name}」` : `${P.length}명이 새 그룹 「${name}」`}${josa(name, '으로').slice(name.length)} 데뷔한다.` };
  },
});

// 세대교체 (npc.js npcCarry): 방송은 그대로 이어지고, 플레이어였던 사람만 빠진다 (지난 기록 · 멘토 자리는 세계 사람이 된 그 사람으로)
//   방송 중에 자녀로 이어 하면: 참가자인 예전 플레이어의 동기 (진짜 사람)는 그 회사 연습생으로 풀에 돌아가 방송을 마저 한다 (예전에는 있던 자리가 없어져 모두 하차했다)
//   ag가 있으면 플레이어만 그 회사 연습생을 그만둘 때 (music.js quitTrainee · 데뷔, idolev.js soloDebutFromTr): 방송에 나가 있는 동기는 그 회사 연습생으로 남고 플레이어와는 친구로
function auMaBack(s, ag) { const c = s.aud && s.aud.c; if (!tpOn(s) || !c || !c.L || c.end) return; for (const p of c.L) { const x = p.out == null && p.id !== 'me' && s.people[p.id]; if (!x || !x.trainee || ag && (x.trainee !== ag || x.rel !== '동기')) continue; const rl = x.rel; auRecOf(s, p); if (!ag) x.rel = rl; } }
function auCarry(s, ns) {
  const A = s.aud; if (!A) return; const c = A.c, id = s.me;
  for (const h of A.H) for (const L of [h.w, h.R, h.M]) for (const r of L || []) if (r[0] === 'me') r[0] = id;
  const B = ns.aud = { H: A.H, nk: A.nk, nx: A.nx, mt: A.mt }; if (!c) return; B.c = c; for (const k of ['ap', 'snd', 'md', 'mc', 'inv', 'fee']) delete c[k];
  for (const p of c.L) if (p.id === 'me') { p.id = id; if (p.out == null) p.out = 'x'; } for (const m of c.M) if (m.id === 'me') m.id = id;
}

// ── 검색 창 '방송' ──
function auSt1(c) { return c.wait ? '준비 중' : !c.rd ? (c.k === 'con' ? '참가자 모집 중' : '첫 방송은 3월') : c.end ? '끝남' : `${c.rd}차 무대 준비 중`; }
function auShows(s) { if (!s.aud) return []; const c = s.aud.c, L = s.aud.H.slice().reverse(); return (c && !c.end && !c.wait ? [{ y: c.y, k: c.k, nm: c.nm, an: c.an, now: 1 }] : []).concat(L); }
function auShSub(s, h) { return h.now ? [`${h.y}년`, h.k === 'big' ? `${h.an} 데뷔 오디션` : AU_KN.con, auSt1(s.aud.c)].join(' · ') : [`${h.y}년`, h.k === 'big' ? `${h.an} 데뷔 오디션` : AU_KN.con, h.cx ? '방송 중단' : h.k === 'big' ? (h.gp ? `「${h.gp}」 데뷔` : `${h.w.length}명 데뷔`) : h.w[0] ? `우승 ${h.w[0][1]}` : ''].filter(Boolean).join(' · '); }
function auShRow(s, h) { return `<button type="button" class="pbn" data-srv="${h.y}"><span class="pav sr-ic">📺</span><span class="pbn-b"><b>${U.esc(h.nm)}</b><span class="pbn-s">${U.esc(auShSub(s, h))}</span></span><span class="pbn-go">보기 ›</span></button>`; }
function auShHTML(s, y) {
  const c = s.aud && s.aud.c, now = c && c.y === +y && !c.end && !c.wait, h = now ? { y: c.y, k: c.k, nm: c.nm, an: c.an, now: 1, R: c.L.length ? auOrd(c.L).map(p => [p.id, p.n, p.by, p.an, p.rk, p.out == null ? 0 : p.out]) : null, M: c.M.map(m => [m.id, m.n, m.k, m.an]) } : (s.aud ? s.aud.H : []).find(h => h.y === +y); if (!h) return `<p class="empty">기록이 없어요.</p>`;
  const big = h.k === 'big', nm = i => i === 'me' ? s.me : i, T = [['종류', big ? `${AU_KN.big} (새 그룹)` : `${AU_KN.con} (솔로 가수)`], ['방송', `${h.y}년 3~6월`]]; if (big) T.push(['여는 회사', h.an]); T.push(['지금', now ? auSt1(c) : h.cx ? '방송 중단' : '끝남']); if (h.gp) T.push([big ? '새 그룹' : '데뷔', `「${h.gp}」${h.ga ? ` · ${h.ga}` : ''}`]);
  let o = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">📺</span><div><div class="pi-name">${U.esc(h.nm)}</div><div class="pi-sub">${U.esc(auShSub(s, h))}</div></div></div>${infoTable(T)}`;
  if (h.M && h.M.length && (!now || c.rd)) o += srSec('멘토', h.M.length) + `<div class="pbn-list">${h.M.map(m => srPRow(s, nm(m[0]), `${m[3]} · ${SKILLS[m[2]].n} 트레이너`)).join('')}</div>`;
  if (h.R && h.R.length) o += srSec(now && c.rd === 1 ? '참가자' : '순위', h.R.length) + `<div class="tbl-wrap au-tbl"><table class="ev-tbl"><thead><tr><th>순위</th><th>이름</th><th>나이</th><th>소속</th><th>결과</th></tr></thead><tbody>${h.R.map(r => `<tr data-srp="${U.esc(nm(r[0]))}"><td>${r[4] && r[5] !== 'x' ? r[4] + '위' : '-'}</td><td>${U.esc(r[1])}</td><td>${h.y - r[2]}세</td><td>${U.esc(r[3])}</td><td>${r[5] === 'w' ? (big ? '데뷔' : '우승') : r[5] === 'x' ? '하차' : r[5] === 3 ? (big ? '최종 탈락' : r[4] === 2 ? '준우승' : '최종 진출') : r[5] ? `${r[5]}차 탈락` : now && c.rd > 1 ? '통과' : '-'}</td></tr>`).join('')}</tbody></table></div>`;
  else if (h.w && h.w.length) o += srSec(big ? '데뷔한 사람' : '우승', h.w.length) + `<div class="pbn-list">${h.w.map(w => srPRow(s, nm(w[0]))).join('')}</div>`;
  return o + `</div>`;
}
// ── 직업 창의 한 줄 ──
function auMeRow(s) { const c = auC(s), p = c && c.L.find(p => p.id === 'me'); return p && p.out == null && !c.end ? [['방송 출연', `${c.k === 'big' ? '데뷔 오디션' : '경연대회'} 「${c.nm}」${p.rk ? ` · 지난 순위 ${p.rk}위` : ''}`]] : []; }
function auTrRow(s) { const c = auC(s), i = c && !c.end && c.rd ? auMi(s, c) : -1; return i < 0 ? [] : [['오디션 멘토', `「${c.nm}」 · 맡은 참가자 ${c.L.filter(p => p.m === i && p.out == null).map(p => p.n).join(', ') || '없음'}`]]; }
// ── 백과사전 ──
const AU_SD = [
  ['오디션 프로그램', '해마다 하나가 3월부터 6월까지 방송된다. 한 해는 대형 기획사 한 곳이 자기 연습생으로 새 그룹을 뽑는 데뷔 오디션이고, 다음 해는 소속을 가리지 않는 경연대회다. 데뷔 오디션을 열 회사가 없는 해에는 경연대회가 열린다'],
  ['데뷔 오디션', '15세부터, 회사에서 석 달 넘게 배운 같은 성별 연습생이 12명까지 나간다. 세 번의 무대에서 순위가 낮은 사람이 떨어지고, 끝까지 남은 4~7명이 그 회사의 새 그룹으로 데뷔한다. 그 회사는 그해에 다른 신인 그룹을 내지 않는다'],
  ['경연대회', '기획사 연습생과 소속 없는 지망생 16명이 겨뤄 우승자 한 명이 솔로 가수로 데뷔한다. 지망생이 우승하면 기획사들이 계약을 제안하고, 순위가 높은 지망생은 연습생으로 뽑혀 가기도 한다. 직업이 없는 15~28세 플레이어는 경연대회가 열리는 해 1월과 2월에 지원 탭에서 예선에 지원할 수 있다'],
  ['순위', '실력이 가장 크고 매력과 스타성이 다음이다. 무대를 어떻게 준비했는지, 멘토가 어떻게 코칭했는지, 그날의 운이 더해진다. 두 번째 무대부터는 앞 무대의 점수가 일부 이어진다'],
  ['방송으로 얻은 이름값', '순위가 높을수록 이름이 알려진다. 나중에 데뷔하면 그 절반이 첫 팬이 되고, 데뷔하지 못한 채 해가 지나면 조금씩 잊힌다'],
  ['오디션 멘토', '데뷔 오디션은 그 회사의 트레이너가, 경연대회는 업무 평가와 가르치는 실력이 높은 음악 트레이너 네 명이 맡는다. 플레이어가 트레이너면 섭외가 올 수 있다. 달마다 코칭 방향을 고르고, 맡은 참가자가 처음 실력보다 높이 오르면 올해 실적이 오른다'],
];
