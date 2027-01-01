'use strict';
// ───── 업계 인물 (12단계 12-2) ─────
// 분야마다 이름 있는 인물(팀)을 8~12명 둔다. 내가 아무것도 안 해도 매달 스스로 움직인다 (컴백 · 출연 · 이적 · 열애설 · 논란 · 공백 · 은퇴, 빈자리는 신인)
// 명단 · 순위표는 화면에 두지 않는다. 내가 알게 된 인물만 검색의 '업계 인물' 칩(search.js srKnHTML)에 나오고, 카드에서 '관심 인물'로 고른 인물의 근황만 요약 창 '📰 소식'에 가끔 나온다
// 라이벌 · 가까운 동료 · 데뷔 동기는 저절로 관심 인물이 된다. 내 활동 분야의 인물은 먼저 다가온다 (협업 제안 · 같은 시기 경쟁 · 응원 · 디스)
// 가벼운 기록(s.npc.L)으로만 둔다. 한 명에 100~230바이트쯤이다 (v283: 업계 가수가 늘어 업계 인물 기록이 1만 5천 → 3만 5천 바이트쯤 — 세이브 전체는 30만 바이트쯤)
// 기록: { id, f: 분야, n: 이름, g: 성별(팀은 ''), by: 태어난 해(팀은 결성한 해), sk: 실력, pop: 인기 0~100, ps: 성격, ph: 시기, pt: 그 시기가 된 달, ag: 소속,
//         fol: 관심 인물, kn: 내가 아는 인물, r: 나와의 사이 -100~100, rk: 'rival' · 'pal' · 'dongi', nt: 마지막으로 소식에 나온 달 }
// v283: 업계 가수(아이돌 그룹 · 솔로 가수 · 밴드)를 크게 늘리고 컴백도 잦게 — 사용자: "업계 인물 자체를 한 시기에 평균적으로 한 5~6팀씩 컴백할 정도로 확 늘려버릴 수는 없음? 어차피 밴드 아이돌 솔로 다 같이 경쟁할 거 아냐" · "컴백도 늘리고 실제 팀도 한 25%씩 늘려줘" · (세계에 있는 가수만으로 겨루자 음악방송 1위가 다섯 배 흔해지자) "크게 늘려"
//   인원(cnt): 아이돌 그룹 12 → 56 · 솔로 가수 10 → 30 · 밴드 9 → 26. 다른 분야는 그대로다. 예전 저장은 처음 달을 넘길 때 모자란 만큼 채운다 (npcFill3 — 관심 인물로는 넣지 않는다)
//   act: 한 달에 컴백할 확률 (성실파 1.5배 · 조용한 사람 0.6배 — npcCb). 없는 분야는 예전 값(NPC_ACT 0.07). 아이돌 그룹은 여덟 달에 한 번쯤 (v344까지 넉 달), 솔로 가수 · 밴드는 다섯 달에 한 번쯤 컴백한다
//     봇에서 잰 것 (v282 → v283): 같은 시기(그달 · 지난달) 활동 — 아이돌 그룹 1.55 → 24.2팀 · 솔로 가수 1.30 → 9.9팀 · 밴드 1.17 → 9.0팀 (합쳐 4.0 → 43.1팀). 음악방송 1위를 예전만큼 드물게 하려면 이만큼 있어야 했다 (39팀이면 아이돌 인생 평균 1위 50번 · 112팀에 다섯 달마다 컴백하면 13.6번 · 지금 8.9번 — v282 9.6번)
//   컴백이 잦아진 만큼 히트 확률은 줄이고(npcCb — NPC_ACT / act배), 평범한 컴백 소식도 그만큼 가끔만 알린다 (관심 인물 한 명의 컴백 소식 수가 예전과 같게). 팬 수 · 인기는 아래 NPC_FAN에
// v344 (14-7): 사용자가 정한 대로 업계 아이돌 그룹 56 → 112팀, 팀마다 컴백은 넉 달 → 여덟 달에 한 번쯤 (act 0.26 → 0.13 — 업계 전체의 한 달 컴백 수는 그대로)
//   한 팀의 한 달 기대값 — 팬(npcSongFans) · 히트(npcCb) · 처음 팬 쌓기(npcCareer) · 차트 시드(market.js mktSeed)는 act로 나눠 두어 그대로다.
//     그래서 컴백 한 번의 히트 확률 · 느는 팬은 두 배이고, 업계 전체로는 한 달 컴백 수는 같은데 히트 곡은 두 배다 (켄고 검수 — 14-11에서 맞춘다, 세계-설계.md 13장)
//     음반 판매(market.js mktNpcAlb) · 한 해 음원 화력(yr.D)은 act로 나누지 않아 업계 그룹 한 팀의 한 해 성적(가요 시상식 점수)은 절반쯤이 된다 — 이것도 14-11
//   v381: 음악 세 분야의 달마다 컴백 주사위는 없어졌다 — 실제 앨범을 만들어 낸다 (walbum.js). act는 이제 '한 달에 앨범을 내는 평균 몫' (아이돌 0.12 · 솔로 0.12 · 밴드 0.125 — 잰 값)으로,
//     한 번에 느는 팬 (waRelease) · 히트 확률 (waCb) · 처음 팬 쌓기 (npcCareer) · 처음 차트 (mktSeed)를 나누는 데만 쓴다. 성실한 사람 · 조용한 사람 · 회사 성향은 쉬는 기간 안에서 기운다
//   한국 음악 기획사도 10 → 20곳 (data.js AGENCIES — 연습생 자리 TP.tr은 회사 크기마다 그대로). 예전 저장은 억지로 채우지 않는다 —
//     빈 팀 자리는 달마다 신인 데뷔(npcMonth 끝 → tpDebut)로, 새 기획사 연습생 자리는 기획사 오디션(tpAgMonth)으로, 트레이너는 tpTrMonth가 채운다
//   n.fans: 쌓인 팬 수 (업계 가수만 — 인기 n.pop은 여기서 나온다). 곡 기록 n.rl: { t 낸 달, w 그달 몇째 주(0~3), pw 음원 차트 화력, sp · sd 음악방송에서 치는 대중 청취 · 팬덤 화력, pu 곡의 힘 }. n.cb: 이달 컴백을 미리 정해 둔 것 (npcPre — 그달 npcMonth가 쓰고 지운다)
//   s.npc: c3 · c4 예전 저장의 인원을 채웠나 (c4 — 크게 늘린 뒤) · mt 업계 인물의 한 달을 마친 달 · pt 이달 컴백을 미리 정한 달
const NPC_ACT = 0.07;
const NPC_F = {
  idolg: { n: '아이돌 그룹', ic: '💫', trk: ['idol'], cnt: 112, act: 0.12, team: true, hit: '새 앨범이 크게 흥행했다', clash: '컴백했다', pre: '컴백한다', mine: '우리 앨범', rq: 'idol_cbres' },
  solo: { n: '솔로 가수', ic: '🎤', trk: ['solo'], cnt: 30, act: 0.12, hit: '신곡이 차트 상위권에 올랐다', clash: '신곡을 냈다', pre: '신곡을 낸다', mine: '내 신곡', rq: 'solo_relres' },
  band: { n: '밴드', ic: '🎸', trk: ['band', 'player'], cnt: 26, act: 0.125, team: true, hit: '공연이 전석 매진됐다', clash: '새 앨범을 냈다', pre: '새 앨범을 낸다', mine: '우리 새 곡', rq: 'band_relres' },
  actor: { n: '배우', ic: '🎬', trk: ['actor'], cnt: 180, hit: '출연작이 크게 흥행했다', clash: '같은 시기에 작품이 공개됐다' },
  variety: { n: '예능인', ic: '😆', trk: ['variety'], cnt: 30, hit: '맡은 프로그램이 화제가 됐다', clash: '같은 시간대 프로그램에 나온다' },
  vtuber: { n: '버튜버', ic: '🖥️', trk: ['vidol', 'youtube'], cnt: 10, hit: '방송 클립이 크게 퍼졌다', clash: '같은 시간에 큰 방송을 잡았다' },
  model: { n: '모델', ic: '👠', trk: ['model'], cnt: 8, hit: '화보가 화제가 됐다', clash: '같은 쇼에 선다' },
  voice: { n: '성우', ic: '🎙️', trk: ['voice'], cnt: 30, hit: '맡은 캐릭터가 큰 인기를 얻었다', clash: '같은 작품 오디션을 봤다' },
  webtoon: { n: '웹툰 작가', ic: '🖌️', trk: ['webtoon', 'illust'], cnt: 40, hit: '연재작이 요일 1위에 올랐다', clash: '같은 요일에 새 연재를 시작했다' },
  webnovel: { n: '웹소설 작가', ic: '📖', trk: ['webnovel'], cnt: 40, hit: '연재작이 플랫폼 1위에 올랐다', clash: '같은 날 새 연재를 시작했다' },
};
const NPC_FIDS = Object.keys(NPC_F);
// 성격: 야심(경쟁 · 디스) · 성실(꾸준히 활동) · 사고뭉치(논란 · 열애설) · 다정(응원 · 협업) · 조용함(공백)
const NPC_PS = { amb: '야심가', dil: '성실파', trb: '사고뭉치', kind: '다정한 사람', shy: '조용한 사람' };
//   v331: mid — 꾸준히 활동 중 (가수만: 전성기도 내리막도 아닌 해 — market.js mktPhases)
const NPC_PH = { rookie: '신인', rise: '떠오르는 중', mid: '꾸준히 활동 중', peak: '전성기', peak2: '제2의 전성기', fall: '내리막', rest: '쉬는 중' };
// v285: 업계 인물의 소속사는 게임 속 실제 회사(data.js AGENCIES — 그 분야의 한국 회사)다 — (업계 인물 소속 이름을 실제 기획사 목록으로 맞출까 묻자) 사용자: "진짜 목록으로 맞춘다"
//   분야 → 회사 종류(NPC_AGK): 아이돌 그룹 · 솔로 가수 · 밴드는 음악 기획사, 배우 · 예능인 · 성우는 배우 매니지먼트, 버튜버는 버츄얼 아이돌 기획사, 모델도 배우 매니지먼트 (v347: 모델 에이전시를 합쳤다 — 사용자: "그냥 배우 기획사랑 통합해야 될 거 같은데? 업계 모델이 8명인데 에이전시가 있는 것도 좀 이상하고")
//   v346 (14-7): 웹툰 · 웹소설 작가는 CP사 (예전에는 소속이 없었다 '' — 다른 업계 인물과 같은 계약 · 재계약 · 이적 · 독립. 계약이 끝나도 은퇴하지는 않는다 — npcCtEnd)
//   넷에 하나는 예전처럼 '소속 없음'이다. 연습생 풀에서 데뷔한 아이돌 그룹 · 솔로 가수는 데려간 기획사 소속이다 (tpDebut)
//   NPC_AG0: v284까지 지어 붙이던 이름. 예전 저장은 불러올 때 같은 분야의 실제 회사로 바꾼다 (npcAgFix — game.js migrate, 회사 이름을 그 저장의 것으로 맞춘 뒤)
//   그 밖에도 이 저장에 없는 회사 이름(아주 예전 저장에서 회사 이름을 맞추기 전에 채운 업계 인물 — game.js npcFill3)이면 같이 바꾼다 (켄고 검수)
const NPC_AG0 = ['루멘 엔터', '하늘소리', '블루도어', '스튜디오 온', '모노리스', '페이퍼문'];
const NPC_AGK = { idolg: 'music', solo: 'music', band: 'music', actor: 'actor', variety: 'actor', voice: 'actor', vtuber: 'vtuber', model: 'actor', webtoon: 'cp', webnovel: 'cp' };
//   소속 회사를 부르는 말 (소식 글 — 작가는 CP사)
function npcAgW(n) { return NPC_AGK[n.f] === 'cp' ? 'CP사' : '소속사'; }
function npcAgs(f) { const k = NPC_AGK[f]; return k ? AGENCIES.filter(a => a.kind === k && a.mkt === 'kr' && !a.off) : []; } // v354: 빈 자리 빼고
// 새 소속: not(지금 소속)이 아닌 곳. 지금 소속이 없으면 회사로 옮긴다. 내가 대표로 있는 회사(tpMine)로는 들어오지 않는다
// v351: n — 옮기는 사람 (회사마다 운영 성향 · 헤드헌터 설득력 · 평판으로 데려가는 무게 — worldco.js wcoAgW). 없으면 인기 40으로 본다
function npcAgPick(s, f, not, n) { const A = npcAgs(f).filter(a => a.n !== not && !tpMine(s, a)); if (!A.length) return npcAgs(f).length ? '소속 없음' : ''; return not !== '소속 없음' && U.chance(0.25) ? '소속 없음' : U.wpick(A, a => npcAgWt(s, a, n)).n; }
function npcAgWt(s, a, n) { return typeof wcoAgW === 'function' ? wcoAgW(s, a, n) : 1; }
function npcAgFix(s) {
  if (!npcOn(s)) return;
  for (const n of s.npc.L) if (n.ag && n.ag !== '소속 없음' && !npcAgs(n.f).some(a => a.n === n.ag)) { n.ag = npcAgPick(s, n.f, '소속 없음', n); if (n.ce != null) npcCtMove(s, n); }
}
function npcOn(s) { return !!(s.npc && s.npc.L); }
function npcList(s, f) { return npcOn(s) ? s.npc.L.filter(n => !f || n.f === f) : []; }
function npcBy(s, id) { return npcOn(s) ? s.npc.L.find(n => n.id === id) : null; }
// v475: 분야의 정원과 견주는 수 — 소속 없이 스스로 시작한 자녀 (n.kx — kid.js)는 정원 밖이라 세계 신인의 자리를 먹지 않는다. 회사와 계약하면 (npcCtMove) 보통 자리로
function npcSeatN(s, f) { return npcList(s, f).filter(n => !n.kx).length; }
function npcName(s, f) {
  const F = NPC_F[f], g = U.chance(0.5) ? '여' : '남';
  const gen = f === 'idolg' ? () => groupNameRaw(0) : f === 'band' ? () => U.pick(BAND_NAMES) : f === 'vtuber' ? () => vtRpRaw(g) : f === 'webtoon' || f === 'webnovel' ? () => (U.chance(0.5) ? ytNick() : genName(g, calY(s) - 30)) : () => genName(g, calY(s) - U.int(20, 40));
  let n = '';
  for (let i = 0; i < 40; i++) { n = gen(); if (!nameTaken(n) && !s.npc.L.some(x => x.n === n) && n !== me(s).name) break; }
  return { n, g: F.team ? '' : g };
}
// 새 인물. rookie면 막 데뷔한 신인, 아니면 나이 · 시기를 섞는다
// v285: o — 연습생 풀에서 데뷔한 신인 (tpDebut): { n 이름 · g 성별 · by 태어난 해 (솔로 가수), sk 실력, ag 소속, mb 멤버 이름 (아이돌 그룹 · 밴드) }
function npcMake(s, f, rookie, o) {
  const F = NPC_F[f], nm = o && o.n ? { n: o.n, g: o.g } : npcName(s, f), y = calY(s);
  const ph = rookie ? 'rookie' : o && o.ph ? o.ph : U.wpick(['rookie', 'rise', 'peak', 'fall'], x => ({ rookie: 2, rise: 3, peak: 3, fall: 2 })[x]);
  const sk = o && o.sk != null ? o.sk : Math.round(U.clamp(U.normal(rookie ? 48 : 58, 14), 20, 96));
  const base = { rookie: 12, rise: 38, peak: 68, fall: 45 }[ph];
  const yrs = { rookie: 0, rise: 3, peak: 7, fall: 12 }[ph] + U.int(0, 3);
  const n = { id: 'n' + U.uid(), f, n: nm.n, g: nm.g, by: o && o.by ? o.by : F.team ? y - yrs : y - yrs - U.int(18, 26), sk, pop: Math.round(U.clamp(base + (sk - 55) * 0.5 + U.normal(0, 8), 2, 98)), ps: U.pick(Object.keys(NPC_PS)), ph, pt: s.t, ag: o && o.ag != null ? o.ag : NPC_AGK[f] === 'cp' ? '' : npcAgPick(s, f), r: 0 };
  //   v346: 작가의 CP사는 그 사람 번호로 정한 난수로 고른다 (게임 난수 차례를 밀지 않게 — 예전 세계 시험이 한꺼번에 흔들리지 않게)
  if (NPC_AGK[f] === 'cp' && !(o && o.ag != null)) n.ag = npcSeeded('cp:' + n.id, () => npcAgPick(s, f, undefined, n));
  if (o && o.mb) n.mb = o.mb;
  // v296: 스타성 — 연습생 풀에서 데뷔한 신인은 멤버의 실제 스타성으로 (tpStar). 없으면 곡에서 예전처럼 NPC_FAN.star
  if (o && o.st != null) n.st = o.st;
  // v286: 기획사 연습생에서 데뷔한 솔로 가수 (레이블이 영입할 때 '아이돌로 활동하던 가수'로 본다 — label.js)
  if (o && o.io) n.io = 1;
  // v290: 그 사람(팀은 멤버들)을 세계에 둔다 (n.pi — 팀은 멤버 이름 n.mb와 같은 차례). 풀에서 데뷔했거나 내 회사에서 돌아온 사람이면 그 사람들 (o.pi)
  //   활동을 시작한 해: 신인은 올해 (팀의 결성한 해는 0~3년 앞일 수 있다 — 켄고 검수), 팀은 결성한 해, 한 사람은 데뷔한 해 (내 회사 · 레이블에서 돌아온 사람은 돌아온 해 — o.ys)
  wPpl(s, n, o && o.pi, o && o.ys != null ? o.ys : rookie ? y : F.team ? n.by : y - yrs); if (f === 'variety') persDeb(s, n); // v458
  // v283: 업계 가수는 지금까지 활동해 온 것처럼 팬을 쌓아서 시작한다 (인기는 그 팬 수에서 나온다)
  if (NPC_FANM[f]) npcCareer(n, rookie ? 0 : yrs);
  // v313: 데뷔한 달과 계약 (이미 활동하던 인물은 데뷔한 달부터 계약해 온 것으로 — npcCtFix)
  //   켄고 검수: 내 회사 · 레이블에서 돌아온 팀(npcBack — o.dy 데뷔한 해)은 그 해로. 시기로 고른 햇수(yrs)를 쓰면 3년 전에 데뷔한 팀이 14년 차가 되기도 했다
  n.d0 = o && o.dy != null ? s.t - Math.max(0, y - o.dy) * 12 - (y > o.dy ? U.int(0, 11) : 0) : s.t - (rookie ? 0 : yrs * 12 + U.int(0, 11));
  npcCtFix(s, n);
  s.npc.L.push(n);
  //   다른 활동을 했던 사람 (복귀 · 전직)과 플레이어 회사에서 돌아온 사람은 데뷔가 아니다
  if (rookie && o && o.pi && o.dy == null && !NPC_FANM[f] && !((wOn(s) && s.w.P[o.pi[0]] || {}).h || []).some(e => e[2] !== n.id)) npcNews(s, n, 'deb', kidDebut(s, n) /* v469 */ || '데뷔했다.'); // v448: 가수는 데뷔 앨범을 낸 달에 (walbum.js)
  return n;
}
// v283: 새 신인이 세계에 들어오는 곳은 여기 하나다 (빈자리 채우기 · 데뷔 동기)
// v285: 아이돌 그룹 · 솔로 가수 · 밴드의 신인은 세계에 늘 있는 연습생 · 지망생이 데뷔한다 (tpDebut). 데뷔할 만한 사람이 없으면 null — 그달 데뷔를 미룬다 (그 자리에서 만들지 않는다). 다른 분야는 예전처럼 새로 만든다
//   v319: 다른 분야(배우 · 예능인 · 모델 · 성우 · 웹툰 · 웹소설 작가 · 버튜버)도 세계에 있는 사람이 데뷔한다 (npcWDebut — 세계가 없는 아주 예전 저장만 예전처럼)
function npcDebut(s, f) { return TP_DEB[f] ? tpDebut(s, f) : wOn(s) ? npcWDebut(s, f) : npcMake(s, f, true); }
function npcInit(s) {
  s.npc = { L: [], nm: 0, nc: 0, deb: {}, c3: 1, c4: 1 };
  for (const f of NPC_FIDS) for (let i = 0; i < NPC_F[f].cnt; i++) npcMake(s, f, false);
  // v285: 연습생 풀도 새 인생을 시작할 때 만든다 (예전에는 처음 오디션 · 회사 맡기 때)
  tpEnsure(s);
}
// v283: 예전 저장은 처음 달을 넘길 때 늘어난 인원만큼 바로 채운다 (s.npc.c3 — 한 번만). 신인만이 아니라 여러 시기의 인물로 채우고, 관심 인물로 넣지 않는다 (소식이 쏟아지지 않게)
//   그 뒤에 생기는 빈자리는 예전처럼 신인이 천천히 채운다 (npcMonth 끝)
//   v283(둘째): 인원을 크게 늘리면서 깃발을 c4로 바꿨다 — v282 저장도, 인원이 15 · 13 · 11이던 작업본 저장도 한 번 더 채운다. 팬은 쌓아 온 것처럼 채운다 (npcMake → npcCareer)
//     불러올 때(game.js migrate) 채운다 — 첫 달을 넘기기 전에 만드는 음악방송 판부터 상대가 다 있게
function npcFill3(s) {
  if (s.npc.c4) return;
  s.npc.c3 = s.npc.c4 = 1;
  for (const f of NPC_FIDS) if (NPC_F[f].act) for (let i = npcSeatN(s, f); i < NPC_F[f].cnt; i++) {
    const n = npcMake(s, f, false), a = NPC_F[f].act, k = U.chance(a) ? 0 : U.chance(a) ? 1 : -1;
    // 이미 활동하던 가수이니 이달 · 지난달에 낸 곡도 있다 (그 사이 컴백할 확률대로). 없으면 이어 하는 첫 달의 음악방송 · 차트에 상대가 모자라 1위가 쉬워진다
    //   저장된 달(s.t)은 업계 인물의 그달이 이미 끝난 달이다 (game.js tick — 달을 올린 뒤 npcMonth). 그래서 이달 곡도 '이미 낸 곡'이다
    if (k >= 0 && n.ph !== 'rest' && typeof chartPub === 'function') n.rl = Object.assign({ t: s.t - k, w: U.int(0, 3) }, npcSong(n, false));
  }
}
// 업계 활동의 소식 (v448: 큰 소식만 — rel.js relNews. k 종류 · poss "누구의 신곡이 …"처럼 주어가 따로 있는 문장 · who 그 일을 겪은 멤버)
function npcNews(s, n, k, x, poss, who, top, big) { relNews(s, k, `📰 ${NPC_F[n.f].n} ${poss ? n.n + '의' : josa(n.n, '이가')} ${x}`, { n, who, top, big }); }
function npcPhase(s, n, ph) { n.ph = ph; n.pt = s.t; }
// 지금 시기의 이름 (v461: 군 복무 중이면 그렇게)
function npcPhN(n) { return n.ml ? MIL.j : NPC_PH[n.ph]; }
// 쉬다가 돌아올 때의 시기 (신인으로 쉬었어도 데뷔 18달이 지났으면 떠오름)
function npcBackPh(s, n) { return n.ph0 === 'rookie' && (npcMus(n) ? n.am > 18 : npcPhF(s, n) && s.t - npcD0(s, n) > MKP2.rk) ? 'rise' : n.ph0 || 'rise'; }
function npcMoveLine(n) { return `${npcAgW(n)}를 옮겼다.`; }
// v283: 컴백을 굴린다 — 컴백하면 { t 그달, hit 히트인가, rl 낸 곡(업계 가수만) }, 아니면 null
//   분야마다 컴백 확률이 따로 있다 (NPC_F의 act — 성실파는 자주, 조용한 사람은 드물게). 예전보다 잦아진 만큼(kf) 히트 확률을 줄인다 (한 달에 나오는 히트 수가 예전과 같게)
//   v381: 업계 가수 (아이돌 그룹 · 솔로 가수 · 밴드)는 굴리지 않는다 — 앨범을 만들어 낸다 (walbum.js). 소속사의 자주 내는 성향 (v351 WCO_TDB.cb)은 쉬는 달에
function npcCb(s, n) {
  const a0 = NPC_F[n.f].act || NPC_ACT;
  if (!U.chance(a0 * (n.ps === 'dil' ? 1.5 : n.ps === 'shy' ? 0.6 : 1))) return null;
  //   v317: 업계 배우 · 성우 · 버튜버의 작품에 참여한 사람 (msWork — wk.by, 실력이 히트 확률에)
  msEnsure(s);
  const wk = msWork(s, n), hit = U.chance((0.1 + n.sk / 400) * NPC_ACT / a0 + (wk ? wk.dp : 0));
  return wk ? { t: s.t, hit: hit ? 1 : 0, rl: null, wk: { t: s.t, by: wk.by } } : { t: s.t, hit: hit ? 1 : 0, rl: null };
}
// v283: 이달에 컴백할 업계 가수를 미리 정해 둔다 (n.cb). music.js showSlots가 이달의 음악방송 판을 처음 만들 때 부른다
//   달을 넘기는 도중에 나오는 곡(내 회사 곡)은 업계 인물의 한 달(npcMonth)보다 먼저 음악방송 첫 주를 치른다. 그때 이달 컴백하는 가수가 판에 없으면 지난달 가수하고만 겨뤄서 1위가 쉬워진다 (봇: 회사 아이돌의 첫 주 1위가 다른 주보다 두 배 가까이 더 늘었다)
//   npcMonth는 여기서 정한 대로 따른다 (다시 굴리지 않는다 — s.npc.pt). 음원 차트에는 npcMonth가 곡을 올린 뒤부터 든다 (walbum.js waRelease — 그 전에 나오는 내 회사 곡의 첫 주에는 미리 정해 둔 컴백도 함께 센다: mktPend, v329)
// v381: 업계 가수는 주사위가 아니라 만들어 둔 앨범이 나올 달에 낸다 (walbum.js waCb). 이달 나올 곡은 모두 여기서 정한다 (npcMonth · mktPend도 부른다 — 한 달에 한 번만)
function npcPre(s) {
  if (!npcOn(s) || s.npc.mt === s.t || s.npc.pt === s.t) return;
  s.npc.pt = s.t;
  if (typeof waStkInit === 'function') waStkInit(s); // v382: 처음 세계의 곡 창고
  for (const n of s.npc.L) if (NPC_FANM[n.f]) { if (!n.alb && n.anx == null) waInit(s, n); const c = waCb(s, n); if (c) n.cb = c; else delete n.cb; }
}
// 한 달: 인물마다 스스로 움직인다
function npcMonth(s) {
  if (!npcOn(s)) npcInit(s);
  npcFill3(s);
  npcPre(s);
  if (typeof waStkMonth === 'function') waStkMonth(s); // v382: 세계 A&R 팀의 한 달 (walbum.js — 이달 곡을 정할 가수보다 먼저)
  const L = s.npc.L;
  // v313: 성적이 부진한 아이돌 그룹 (데뷔한 지 ey[0]달이 넘은 그룹 가운데 팬 수 아래 ey[1]) — 달마다 ey[2]로 해체한다
  const lowI = new Set(), G0 = L.filter(n => n.f === 'idolg' && s.t - npcD0(s, n) >= NPC_CT.ey[0]).sort((a, b) => npcFans(a) - npcFans(b));
  for (let i = 0; i < Math.floor(G0.length * NPC_CT.ey[1]); i++) lowI.add(G0[i].id);
  for (const n of L.slice()) {
    if (milNpc(s, n)) continue; // v461: 군 복무 중 (mil.js — 계약 만료 · 은퇴 · 쉬다 돌아오기보다 먼저)
    const F = NPC_F[n.f], yrs = (s.t - n.pt) / 12, ps = n.ps;
    // v313: 계약이 끝나는 달 — 재계약 · 이적 · 독립이면 이어 가고, 떠나면 여기서 끝 (이달 컴백이 미리 정해진 가수는 다음 달에 — 음악방송 판에 이미 올라 있다)
    npcCtFix(s, n);
    //   켄고 검수: 이달에 계약을 정한 인물(ctM)은 같은 달에 무작위로 회사에 들어가지 않는다 ('독립했다'와 '소속사를 옮겼다'가 한 달에 나왔다)
    const ctM = n.ce != null && s.t >= n.ce && !(s.npc.pt === s.t && n.cb && n.cb.t === s.t);
    if (ctM && !npcCtEnd(s, n)) continue;
    // v314: 팀 멤버의 활동 중단 · 탈퇴 · 새 멤버 (남은 멤버가 둘보다 적어 해체하면 여기서 끝)
    if ((n.f === 'idolg' || n.f === 'band') && !npcMemMonth(s, n)) continue;
    // v283: 쉬는 동안에는 업계 가수의 팬이 달마다 조금씩 빠진다
    //   v331: 데뷔한 지 몇 달인지 (곡의 신선함 — npcFresh. 쉬는 동안에도 센다 — 켄고 검수)
    if (npcMus(n)) n.am = Math.max(0, s.t - npcD0(s, n));
    if (n.ph === 'rest' && npcMus(n)) { npcSetFans(n, npcFans(n) * (1 - NPC_FAN.ch.rest * wcoRsM(s, n.ag, 'fp') /* v483: 팬 플랫폼 */)); waHold(s, n); } // v381: 만들던 앨범도 밀린다
    // 시기가 넘어간다: 신인 → 떠오름 → 전성기 → 내리막 → 은퇴. 실력이 좋으면 전성기가 길다
    //   v342: 배우 · 성우 · 예능인 · 작가는 쉬는 동안 인기가 식고, 데뷔 18달이 지났으면 신인이 아니라 떠오름으로 돌아온다 (market.js mktPopMonth)
    const phF = npcPhF(s, n);
    if (n.ph === 'rest') { if (phF) mktPopMonth(s, n); if (U.chance(0.12)) npcPhase(s, n, npcBackPh(s, n)); continue; }
    // v331: 가수(아이돌 그룹 · 솔로 가수 · 밴드)의 시기는 주사위가 아니라 그해 성적으로 정한다 (해마다 12월 — market.js mktPhases). 여기서는 데뷔한 지 몇 달인지만 적어 둔다 (n.am — 곡의 신선함: npcFresh)
    //   신인은 데뷔 18달까지 — 넘으면 다음 12월의 판정을 기다리지 않고 떠오름으로 (market.js MKP.rk와 같은 달 수)
    if (npcMus(n)) { if (n.ph === 'rookie' && n.am > 18) npcPhase(s, n, 'rise'); }
    //   v341: 업계 버튜버의 시기는 구독자 성적으로 (해마다 1월 — market.js mktBNpcPhase). 여기서는 신인 18달만
    else if (npcVtLive(s, n)) { if (n.ph === 'rookie' && s.t - npcD0(s, n) > MKB2.rk) npcPhase(s, n, 'rise'); }
    //   v342: 배우 · 성우 · 예능인 · 작가의 시기는 그해 성적으로 (해마다 12월 — market.js mktPh2Run). 여기서는 신인 18달만
    else if (phF) { if (n.ph === 'rookie' && s.t - npcD0(s, n) > MKP2.rk) npcPhase(s, n, 'rise'); }
    else if (n.ph === 'rookie' && yrs > 1 && U.chance(0.06)) { if (n.sk + U.normal(0, 12) >= 45) npcPhase(s, n, 'rise'); else npcPhase(s, n, 'fall'); }
    else if (n.ph === 'rise' && yrs > 2 && U.chance(0.04)) npcPhase(s, n, n.sk + U.normal(0, 12) >= 50 ? 'peak' : 'fall');
    else if (n.ph === 'peak' && yrs > 3 && U.chance(0.008 + Math.max(0, 80 - n.sk) / 4000)) npcPhase(s, n, 'fall');
    // 인기가 시기를 따라 움직인다
    // v283: 업계 가수는 인기를 끌어당기지 않는다 — 팬 수가 한 일만큼 쌓이고(컴백 때 npcSongFans), 내리막에는 달마다 빠진다. 인기는 팬 수에서 나온다
    if (npcMus(n)) { const yt = cpOff(s, n) === 'yt'; if (NPC_FAN.ch[n.ph]) npcSetFans(n, npcFans(n) * (1 - NPC_FAN.ch[n.ph] * (yt ? CBP.off.yt : 1))); if (yt) npcSetFans(n, npcFans(n) + cpYtF(npcFans(n), NPC_FANM[n.f])); /* v396: 쉬는 반기의 유튜브 */ npcFans(n); }
    //   v341: 업계 버튜버의 인기는 구독자에서 (market.js mktBPopOf — 구독자가 바뀌는 곳에서 맞춘다)
    //   v342: 배우 · 성우 · 예능인 · 작가의 인기는 일의 성적으로 오르내리고 달마다 조금씩 식는다 (market.js mktPopMonth · mktVPop · mktEPop · mktWPop)
    else if (phF) mktPopMonth(s, n);
    else if (!npcVtLive(s, n)) {
      //   모델 · 업계 판이 아직 꺼진 분야 · 구독자가 아직 없는 버튜버: 시기별 목표값 (꾸준히 · 제2의 전성기는 지킴 — 성적으로 정한 시기가 판이 꺼진 뒤 남아도 NaN이 되지 않게)
      const tgt = { rookie: 14 + n.sk * 0.15, rise: 30 + n.sk * 0.35, mid: 30 + n.sk * 0.35, peak: 45 + n.sk * 0.5, peak2: 45 + n.sk * 0.5, fall: 18 + n.sk * 0.2 }[n.ph];
      n.pop = U.clamp(n.pop + (tgt - n.pop) * 0.03 + U.normal(0, 0.6), 1, 99);
    }
    // 은퇴 · 해체: 내리막이 길어지고 인기가 떨어지면. 빈자리는 신인이 채운다
    // v283: 이달 컴백이 미리 정해진 가수(pre)는 이달에는 은퇴 · 해체하지 않는다 (음악방송 판에 이미 올라 있다)
    const mus = !!NPC_FANM[n.f], pre = mus && n.cb && n.cb.t === s.t ? n.cb : null;
    if ('cb' in n) delete n.cb;
    // v313: 아이돌 그룹은 내리막이 아니라 성적으로 (lowI — 데뷔한 지 두 해 반이 넘었는데 팬 수가 아래쪽인 그룹). 나머지 그룹은 계약이 끝날 때 정한다 (npcIdolRenew)
    if (n.f === 'idolg') { if (lowI.has(n.id) && !n.mo /* v462 */ && !pre && !(n.hitT > s.t - 18) && U.chance(NPC_CT.ey[2] * (n.ag && typeof wcoTdM === 'function' ? wcoTdM(s, n.ag, 'cut') : 1))) { /* v351: 운영 성향 (저비용형은 빨리 · 안정형은 오래) */ npcOut(s, n, '해체를 발표했다.'); npcWy(s, n, 'low'); wJobs(s, n, n.pi || []); continue; } }
    else if (n.ph === 'fall' && !n.mo && yrs > 1 && !pre && !(n.hitT > s.t - 18) && U.chance(n.pop < 35 ? 0.04 : 0.02)) { /* v224: 히트를 낸 지 1년 반이 안 됐으면 은퇴 · 해체하지 않는다 */ npcOut(s, n, F.team ? '해체를 발표했다.' : '은퇴를 발표했다.'); if (F.team) wJobs(s, n, n.pi || []); continue; }
    // 활동: 성실파는 자주, 조용한 사람은 드물게
    // v283: 컴백은 npcCb가 굴린다 (이달 것을 미리 정해 뒀으면 그대로 — npcPre). 컴백이 잦아진 분야는 평범한 컴백의 인기 오름폭도 그만큼 줄인다 (한 달에 오르는 인기가 예전과 같게)
    //   v333: 배우 · 성우는 주사위를 타지 않는다 — 업계가 만드는 실제 작품에 나온다 (market.js mktProdMonth)
    //   v381: 업계 가수의 발매는 walbum.js waRelease (차트 · 팬 · 돈 · 평판 · 기록 · 소식)
    const cb = mus ? pre : typeof mktVField === 'function' && mktVField(s, n.f) ? null : npcCb(s, n);
    if (cb && mus) waRelease(s, n, cb);
    else if (cb) {
      const hit = !!cb.hit;
      if (hit) { n.hitT = s.t; if (typeof wcoEv === 'function') wcoEv(s, n.ag, WCO.ev.hit); } // v345: 소속 회사 평판 (worldco.js)
      if (cb.wk) { n.wk = cb.wk; msCredit(s, cb.wk.by, hit); }
      //   v341: 업계 버튜버는 클립이 크게 퍼지면 구독자가 는다 (예전 인기 +3~7 → 5~12% — market.js MKB2.hit). 평범한 방송은 해마다 자라는 몫에 들어 있다
      { const d = hit ? U.fl(3, 7) : U.fl(0, 2) * NPC_ACT / (F.act || NPC_ACT); if (!npcVtLive(s, n)) n.pop = U.clamp(n.pop + d, 1, 99); else if (hit) mktBNpcMul(s, n, 1 + d * MKB2.hit); }
      // v283: 컴백이 잦아진 만큼 평범한 컴백 소식은 가끔만 알린다 (관심 인물 한 명의 컴백 소식 수가 예전과 같게 — 히트는 늘 알린다)
      if (hit) npcNews(s, n, 'hit', F.hit + '.', true);
    } else if (U.chance(ps === 'trb' ? 0.012 : 0.003)) {
      const bad = U.chance(ps === 'trb' ? 0.6 : 0.35);
      if (bad) nwSch(s, n); // v448: 나온 학교의 명성 (rel.js — 인기가 깎이기 전 값으로)
      if (bad) npcNews(s, n, 'bad', U.pick(['논란에 휩싸였다.', '구설에 올라 사과문을 냈다.'])); // 거물인지도 인기가 깎이기 전 값으로
      npcPopAdd(n, bad ? -U.fl(4, 10) : U.fl(-2, 2), s);
      if (bad && U.chance(0.4)) { n.ph0 = n.ph; npcPhase(s, n, 'rest'); }
    } else if (n.ag !== '' && n.ce == null && !ctM && U.chance(ps === 'amb' ? 0.006 : 0.003)) { /* v313: 계약 중에는 옮기지 않는다 (이적은 계약이 끝날 때 — npcCtEnd). 소속 없는 인물이 회사에 들어가는 길 */ const to = npcAgPick(s, n.f, n.ag, n); if (!kidAskCt(s, n, to)) { n.ag = to; npcCtMove(s, n); npcNews(s, n, 'move', npcMoveLine(n)); } }
    else if (U.chance(ps === 'shy' ? 0.008 : 0.002)) { n.ph0 = n.ph; npcPhase(s, n, 'rest'); }
    if (mus) waMonth(s, n); // v381: 앨범 만들기 (기획 · 곡 정하기)
  }
  // 분야마다 인원을 채운다 (신인 데뷔)
  // v283: 업계 가수는 인원이 많아 떠나는 팀도 잦다 — 빈자리마다 따로 굴려서 채운다 (다른 분야는 예전처럼 한 달에 한 명까지)
  //   v328: 그 분야로 가고 싶은 사람 (전직 바람)과 돌아오는 사람 (복귀)이 먼저 (wJobFill — 몫만큼, 나머지는 신인)
  //   v364: 예능인 · 성우 신인은 공채 결과 달에만 들어온다 (npcGongQ · npcGongMonth — 사용자: "실제 세계 신인도 공채 달에만 들어오는 게 몰입감이 좋을 거 같음"). 전직 · 복귀 (wJobFill)는 그대로 아무 달
  npcGongMonth(s);
  for (const f of NPC_FIDS) { const need = NPC_F[f].cnt - npcSeatN(s, f); for (let i = 0; i < (NPC_F[f].act ? need : Math.min(need, Math.max(1, Math.round(NPC_F[f].cnt / 36)))); i++) if (U.chance(0.3) && !wJobFill(s, f)) { if (NPC_GONG[f]) npcGongQ(s, f, need); else npcDebut(s, f); } }
  // v283: 이달의 컴백까지 정해졌다 (음악방송 판이 먼저 만들어진 달에는 npcPre가 정해 둔 대로, 아니면 위에서 npcCb가 굴린 대로)
  s.npc.mt = s.t;
  npcDebutMates(s);
  npcClashTick(s);
  npcApproach(s);
  //   v340: 소속사 버튜버 · 개인 크리에이터가 먼저 합방을 제안한다 (market.js)
  if (typeof mktBApproach === 'function') mktBApproach(s);
}
// v292: die — 세상을 떠나 끝나는 활동 (세계의 나이 듦 — wGone): 끝난 활동은 'die'로, '업계를 떠났다' 줄 대신 소식 한 줄. 라이벌 · 가까운 사이면 관심을 꺼도 사이 말과 함께 (켄고 검수)
//   poss — 소식 문장에 주어가 따로 있을 때 (npcNews)
function npcOut(s, n, line, die, poss, who) {
  // v232: 라이벌로 지낸 기간에 맞춰 말한다 (n.rkT: 그 사이가 된 달. 예전 저장에는 없다). 1년 안 · 4년 안 · 그보다 오래
  const ry = n.rkT != null ? (s.t - n.rkT) / 12 : null, rv = ry == null ? ' 서로 겨루던 상대였다.' : ry < 1 ? ' 얼마 전 맞붙었던 상대였다.' : ry < 4 ? ' 한동안 겨뤄 온 상대였다.' : ' 오래 겨뤄 온 상대였다.';
  npcNews(s, n, die ? 'die' : 'out', line + (n.rk === 'rival' ? rv : n.rk ? ' 가깝게 지내던 사이였다.' : ''), poss, who);
  if (die) { s.npc.L.splice(s.npc.L.indexOf(n), 1); wEnd(s, n, 'die'); return; }
  s.npc.L.splice(s.npc.L.indexOf(n), 1);
  // v290: 지우지 않고 세계의 끝난 활동으로 남긴다. 그 사람(멤버)들은 은퇴한 사람으로 세계에 남는다
  wEnd(s, n, 'out');
}
// ───── v313 (14-5 살아 있는 업계): 업계 인물의 계약 ─────
// 기획서: "계약에는 기간, 급여·수익 배분, 계약금이 있다. 끝나면 재계약, 이적, 독립, 전직, 은퇴 중 하나를 고른다."
// 사용자 (2026-12-09): "아직 정할 것은 최대한 현실의 사례를 참조해서 첫 기준을 잡아줘" · "아이돌 평균은 8년으로 줄여줘" (업계 아이돌 그룹의 평균 수명 — v312는 dev/bot/life.sh로 잰 값)
//   회사에 소속된 인물(n.ag가 회사)은 계약이 있다: n.ce 끝나는 달 · n.cc 회사 몫(%) · n.cn 재계약한 횟수. n.d0 데뷔한 달
//   기간은 주인공의 계약과 같다 (m — 아이돌 84달 · 밴드 48 · 솔로 60 · 배우 48 · 모델 36 · 버튜버 48. 주인공 규칙이 없는 예능인 36 · 성우 24는 첫 기준 — 성우는 전속 2년이 끝나면 고르지 않고 프리랜서가 된다), 재계약은 r (아이돌 48달 — 주인공과 같게, 다른 분야는 첫 계약과 같은 기간)
//   몫은 그 회사의 몫 (data.js AGENCIES cut). 재계약하면 내린다 (아이돌 15%p — 바닥 30%, 다른 분야 5%p — 바닥 10%). 아직 돈으로 셈하는 곳은 없다 (기록 — 독립 · 회사 흥망에서 쓴다)
//   end: 계약이 끝날 때 고르는 것 [재계약, 이적, 독립, 전직, 은퇴] — 성적(같은 분야 안의 인기 순위)이 위 rk[0] · 가운데 · 아래 rk[1]. 현실 통계가 없어 어림한 첫 기준 (14-11 손잡이)
//     전직은 갈 직업이 생기는 버전(14-5 전직 · 복귀) 전까지 활동을 마치는 것으로 둔다 (세계에는 남는다 — 끝난 활동의 wy 'job')
//   아이돌 그룹은 그룹째로 정한다 — 주인공 그룹의 재계약과 같은 식 (idolev.js idolRenewP: 팬 40만쯤이면 반반 · 평균 28세를 넘으면 급감): 전원 재계약 · 몇 명만 남아 계속 · 해체
//   ey: 아이돌 그룹이 7년을 못 채우는 길 — 데뷔한 지 ey[0]달이 넘은 그룹 가운데 팬 수가 아래 ey[1]이면 달마다 ey[2]로 해체 (성적 부진). 예전의 '내리막이면 달마다 2~4%'는 아이돌 그룹에는 쓰지 않는다
//   끝난 활동의 까닭 (세계 기록 wy): 'ct' 계약 만료 · 'low' 성적 부진 · 'job' 전직(예정) · 'mem' 멤버가 떠나 둘보다 적어짐 (v314)
const NPC_CT = {
  m: { idolg: 84, band: 48, solo: 60, actor: 48, variety: 36, voice: 24, vtuber: 48, model: 36, webtoon: 36, webnovel: 36 }, r: { idolg: 48 },
  end: { hi: [55, 25, 12, 5, 3], mid: [50, 25, 3, 12, 10], lo: [20, 15, 2, 28, 35] }, rk: [0.25, 0.35],
  ey: [30, 0.3, 0.022],
};
// 데뷔한 달. 없으면(예전 저장) 어림한다 — 팀은 결성한 해, 한 사람은 세계 기록의 데뷔한 해, 그것도 없으면 시기로
function npcD0(s, n) {
  if (n.d0 == null) {
    const y = calY(s), r = wOn(s) && n.pi && n.pi[0] ? s.w.P[n.pi[0]] : null;
    const ys = NPC_F[n.f].team ? n.by : r && r.ys != null ? r.ys : y - ({ rookie: 1, rise: 4, mid: 8, peak: 8, peak2: 13, fall: 13 }[n.ph] || 6);
    n.d0 = s.t - Math.max(0, y - ys) * 12 - U.int(0, 11);
  }
  return n.d0;
}
function npcCtOn(n) { return !!NPC_CT.m[n.f] && !!n.ag && n.ag !== '소속 없음'; }
function npcCtCut(n) { return n.f === 'idolg' ? Math.max(30, n.cc - 15) : Math.max(10, n.cc - 5); }
// 새 계약 (데뷔 · 이적 · 소속 없던 인물이 회사에 들어감). t0: 계약을 시작한 달 (없으면 이달)
function npcCtNew(s, n, t0) {
  delete n.rq; delete n.pm; // v395: 예전 회사와의 재계약 설득 · 약속
  if (!npcCtOn(n)) { delete n.ce; delete n.cc; delete n.cn; return; }
  const a = AGENCIES.find(x => x.n === n.ag);
  n.ce = (t0 != null ? t0 : s.t) + NPC_CT.m[n.f]; n.cc = Math.round((a && a.cut != null ? a.cut : 0.3) * 100); n.cn = 0;
}
// 계약이 없는 소속 인물 (예전 저장 · 처음 세계 · 다른 길로 소속이 바뀐 인물)은 데뷔한 달부터 계약해 온 것으로 — 이미 끝난 기간은 그동안 재계약한 것으로 (다음 만료가 앞으로 오게)
function npcCtFix(s, n) {
  if (!npcCtOn(n)) { if (n.ce != null) npcCtNew(s, n); return; }
  if (n.ce != null) return;
  npcCtNew(s, n, npcD0(s, n));
  while (n.ce <= s.t) { n.ce += NPC_CT.r[n.f] || NPC_CT.m[n.f]; n.cn++; n.cc = npcCtCut(n); }
}
// 활동하던 인물이 회사를 옮겼다 (이적 · 회사가 문을 닫음 · 내가 맡은 회사에서 나감 · 내 회사에서 업계로 돌아옴): 그 회사와 이달부터 새 계약 — 첫 계약 기간을 이미 넘긴 인물은 재계약 기간으로
//   켄고 검수: 소속만 바꾸면 예전 회사의 끝나는 달 · 몫이 새 회사에 그대로 남았다
function npcCtMove(s, n) {
  if (n.ag && n.ag !== '소속 없음') delete n.kx; // v475
  if (n.ag && n.ag !== '소속 없음' && typeof wcoAc === 'function') wcoAc(s, n.ag, 0); // v351: 옮겨 온 사람 (카드 '최근 행보'의 영입)
  npcCtNew(s, n);
  if (n.ce != null && s.t - npcD0(s, n) >= NPC_CT.m[n.f]) { n.ce = s.t + (NPC_CT.r[n.f] || NPC_CT.m[n.f]); n.cn = 1; }
}
function npcCtMore(n) { n.ce += NPC_CT.r[n.f] || NPC_CT.m[n.f]; n.cn = (n.cn || 0) + 1; n.cc = npcCtCut(n); }
function npcWy(s, n, wy) { const e = wOn(s) && s.w.T[n.id]; if (e) e.wy = wy; }
// 성적: 같은 분야 인물 가운데 인기 순위 (0 맨 위 ~ 1 맨 아래)
function npcRank(s, n) { const L = npcList(s, n.f); return L.length < 2 ? 0.5 : L.filter(x => x.pop > n.pop).length / (L.length - 1); }
// 팀에서 한 사람이 나간다 (재계약하지 않은 멤버): 세계에는 은퇴한 사람으로 남고, 지난 활동에 적는다 (wGone과 같은 꼴)
function npcMemOut(s, n, id) {
  const i = n.pi ? n.pi.indexOf(id) : -1, r = wOn(s) ? s.w.P[id] : null;
  if (i < 0) return;
  if (r && r.tm === n.id) { (r.h = r.h || []).push([r.ys != null ? r.ys : n.by, calY(s), n.id]); delete r.tm; delete r.ys; if (r.st !== 2) r.st = 1; }
  //   v327: 예전 주인공의 그룹에서 혼자 빠지면 그 사람 직업도 '은퇴' (켄고 다시 검수 — wEnd와 같게)
  //   v328: 그 활동의 직업 이름으로 일하던 진짜 사람도 (켄고 검수)
  const x = s.people[id]; if (x && x.alive !== false && !x.coT && (n.me0 || x.job === NPC_F[n.f].n)) x.job = '은퇴';
  n.pi.splice(i, 1);
  if (n.mb && n.mb.length > i) n.mb.splice(i, 1);
}
// 아이돌 그룹이 재계약할 가능성 [전원, 몇 명이라도] (v395: 본부장인 플레이어의 재계약 창도 읽는다 — lead.js hd_renew)
function npcIdolPc(s, n) {
  const y = calY(s), P = (n.pi || []).map(id => wOn(s) ? s.w.P[id] : null).filter(Boolean), A = P.map(r => y - r.by);
  const avg = A.length ? A.reduce((a, b) => a + b, 0) / A.length : 25, n30 = A.filter(a => a >= 30).length, L = Math.log10(1 + npcFans(n));
  const am = avg <= 28 ? 1 : avg <= 30 ? 1 - (avg - 28) * 0.15 : Math.max(0.08, 0.7 - (avg - 30) * 0.2);
  //   v385: 그 회사의 설득 (v395: 그 그룹의 본부장 · 대표)이 음악 기획사 평균보다 좋은 만큼 (내 회사 co_renew와 같은 몫 — 평균을 빼서 세계 전체의 해체 수는 그대로)
  //   v395: 본부장인 플레이어가 재계약 창에서 고른 답 (n.rq — lead.js)
  const pc = U.clamp(U.sig((L - 5.6) * 2) * am + (typeof wcoPersD === 'function' ? CO_PERS_STAY * wcoPersD(s, n.ag, wcoGrpDv(s, n)) : 0) + (n.rq ? n.rq.v : 0) + cpTrP(n) /* v396: 회사와의 사이 */, 0.05, 0.9), pa = pc * U.clamp(0.3 + 0.5 * U.sig((L - 6) * 2), 0.3, 0.8) * Math.pow(0.6, n30);
  return { P, avg, pc, pa };
}
// 아이돌 그룹의 계약 만료: 그룹이 이어지면 true, 해체하면 false
function npcIdolRenew(s, n) {
  const y = calY(s), { P, avg, pc, pa } = npcIdolPc(s, n), r = Math.random();
  if (r < pa || (r < pc && P.length < 3)) { npcCtMore(n); return true; }
  if (r < pc) {
    // 몇 명만 남는다 (주인공 그룹과 같게 절반까지): 나이가 많을수록 떠나기 쉽다. 떠난 멤버 몫만큼 팬이 함께 떠난다
    const k = U.int(1, Math.max(1, Math.floor((P.length - 1) / 2))), W = P.slice(), out = [];
    while (out.length < k && W.length > 2) { const x = U.wpick(W, q => 1 + Math.max(0, y - q.by - avg + 2) * 0.4); W.splice(W.indexOf(x), 1); out.push(x); }
    for (const x of out) npcMemOut(s, n, x.id);
    npcSetFans(n, npcFans(n) * (1 - 0.5 * out.length / P.length));
    npcCtMore(n);
    npcNews(s, n, 'move', `멤버 ${josa(out.map(x => x.n).join(', '), '이가')} 떠나고 ${n.pi.length}명이 재계약했다.`, true, out.map(x => x.id));
    //   v328: 떠난 멤버는 진로를 정한다 (팀 소식 뒤에 — 켄고 검수)
    wJobs(s, n, out.map(x => x.id));
    return true;
  }
  npcOut(s, n, '계약이 끝나 해체를 발표했다.'); npcWy(s, n, 'ct'); wJobs(s, n, n.pi || []);
  return false;
}
// 계약이 끝나는 달: 업계에 남으면 true, 떠나면 false
//   v395: 본부장인 플레이어의 본부 가수면 결과를 플레이어에게 알린다 (lead.js ldRenewed)
function npcCtEnd(s, n) {
  const q = n.rq, ag = n.ag, ce = n.ce, ok = npcCtEnd0(s, n); delete n.rq;
  if (q) ldRenewed(s, n, q, ok && n.ag === ag && n.ce > ce);
  return ok;
}
// 밴드 · 솔로 · 배우 등이 고르는 것의 무게 [재계약, 이적, 독립, 전직, 은퇴] (성적 순위 · 야심)와 재계약할 가능성 (v395: 본부장인 플레이어의 설득 n.rq까지 — lead.js 재계약 창도 읽는다)
//   v346: 작가는 CP사 계약이 끝나도 연재를 그만두지 않는다 (재계약 · 이적 · 독립만 — 은퇴는 예전 작가의 길 그대로)
function npcCtW(s, n) { const k = npcRank(s, n), W = NPC_CT.end[k < NPC_CT.rk[0] ? 'hi' : k > 1 - NPC_CT.rk[1] ? 'lo' : 'mid']; return (NPC_AGK[n.f] === 'cp' ? [0, 1, 2] : [0, 1, 2, 3, 4]).map(i => W[i] * (i === 1 && n.ps === 'amb' ? 1.5 : 1)); }
//   v396: 회사와의 사이 (cbplan.js cpTrP)도 — 나쁘면 그만큼 내려간다
function npcCtP(s, n, W) { W = W || npcCtW(s, n); const p = W[0] / W.reduce((a, b) => a + b, 0), v = (n.rq ? n.rq.v : 0) + cpTrP(n); return v > 0 ? Math.max(p, Math.min(0.95, p + v)) : Math.max(0, p + v); }
function npcCtEnd0(s, n) {
  if (n.f === 'idolg') return npcIdolRenew(s, n);
  // 성우: 전속 기간(2년)을 마치면 프리랜서가 된다 (현실 — 방송사 전속 2년 뒤 프리랜서). 2년마다 은퇴를 굴리면 활동 기간 가운데값이 4년이 됐다 (life.sh)
  if (n.f === 'voice') { n.ag = '소속 없음'; npcCtNew(s, n); npcNews(s, n, 'move', '전속 기간을 마치고 프리랜서가 됐다.'); return true; }
  //   v453: 플레이어 레이블이 걸어 둔 제의 · 몰래 한 약속 (scout.js) — 걸어 둔 것이 없으면 아무 일도 없다
  const rc = typeof rcCtEnd === 'function' ? rcCtEnd(s, n) : null; if (rc === 'in') return false; if (rc === 're') { npcCtMore(n); npcNews(s, n, `${npcAgW(n)}와 재계약했다.`); return true; }
  const F = NPC_F[n.f], W = npcCtW(s, n); if (rc === 'no') W[0] = 0;
  const A = npcAgs(n.f).filter(a => a.n !== n.ag && !tpMine(s, a));
  const cp = NPC_AGK[n.f] === 'cp';
  let c = U.wpick(W.map((w, i) => i), i => W[i]);
  if (c === 1 && !A.length) c = 0;
  if (rc !== 'no' && (n.rq || cpTrP(n))) { const S0 = W.reduce((a, b) => a + b, 0), p0 = W[0] / S0, p1 = npcCtP(s, n, W); if (c && p1 > p0 && U.chance((p1 - p0) / (1 - p0))) c = 0; else if (!c && p1 < p0 && S0 > W[0] && U.chance((p0 - p1) / p0)) { const L = [1, 2, 3, 4].filter(i => W[i] > 0 && (i !== 1 || A.length)); if (L.length) c = U.wpick(L, i => W[i]); } } // v395: 본부장인 플레이어의 설득 (재계약할 가능성이 꼭 그만큼 오르게)
  if (c === 0) { npcCtMore(n); return true; }
  if (c === 1) { n.ag = U.wpick(A, a => npcAgWt(s, a, n)).n; npcCtMove(s, n); npcNews(s, n, 'move', npcMoveLine(n)); return true; }
  if (c === 2) { n.ag = '소속 없음'; npcCtNew(s, n); npcNews(s, n, 'move', cp ? 'CP사를 나와 혼자 연재하기로 했다.' : F.team ? '소속사를 나와 독립했다.' : '소속사를 나와 홀로서기에 나섰다.'); return true; }
  npcOut(s, n, F.team ? '계약이 끝나 해체를 발표했다.' : c === 3 ? '계약이 끝나 활동을 마무리한다고 밝혔다.' : '계약이 끝나 은퇴를 발표했다.'); npcWy(s, n, c === 3 && !F.team ? 'job' : 'ct');
  //   v328: 전직을 고른 사람은 다른 일을 찾고, 해체한 팀은 멤버마다 진로를 정한다 (wJobs)
  if (F.team || c === 3) wJobs(s, n, n.pi || [], c === 3 && !F.team);
  return false;
}
// ───── v314 (14-5): 업계 팀 멤버의 활동 중단 · 탈퇴 · 새 멤버 ─────
// 기획서: "아이돌 그룹: 활동 중에는 원칙적으로 멤버가 탈퇴하거나 전직하지 않는다. 예외는 대형 사건뿐이다 (중국런, 사고로 인한 중상, 계약 위반·항명 등)" · "밴드: 멤버가 탈퇴하거나 전직할 수 있다" · "밴드: 멤버 모집·교체"
// 사용자 (2026-12-09 — 대형 사건 탈퇴가 7년에 37%라는 첫 안을 보고): "매우 적은 대형 사고 / 다수의 건강 및 기타 사유(적당한 수준) 수준으로 가야 됨. 3팀 중에 한 팀이 항명 또는 논란으로 탈퇴는 아무리 봐도 이상하잖아"
//   아이돌 그룹 멤버 한 명이 한 해에 (현실 통계가 없어 어림한 첫 기준 — 14-11 손잡이):
//     big 대형 사건 — 곧바로 탈퇴: bl 학폭 의혹 · sc 사생활 · 범죄 논란 (둘 다 사고뭉치 그룹은 3배 — 성격은 그룹 것. v315: 사용자 "대형 사건에 학폭 같은 논란 없으면 넣어주고 대형 사건 전체 비율은 똑같이 유지해줘" — 예전 큰 논란 0.04%를 반씩 나눔) · ct 소속사와 분쟁 · 이탈 · 항명 (작은 회사는 2배, 소속 없는 그룹은 없음) · ac 사고로 크게 다침. 합쳐 0.1% (6인조가 7년 동안 한 번이라도 겪을 확률 4%쯤)
//     hz 건강 · 개인 사정으로 활동 중단 1.5% → hm[0]~hm[1]달 뒤 bk 60%는 돌아오고 나머지는 탈퇴 (탈퇴 0.6% — 6인조 7년에 22%쯤)
//   밴드 멤버 한 명이 한 해에: bq 2.5% 탈퇴 (생계 · 진로 · 음악적 차이 — 어림) → bf[0]~bf[1]달 뒤 그 파트 밴드 지망생 가운데 업계 데뷔 나이가 된 · 남은 멤버 실력 · 나이에 가까운 사람이 새 멤버 (tpBandFit과 같은 식). 못 찾으면 석 달 뒤 다시
//   멤버가 떠나면 팬이 떠난 몫(fl × 1/인원)만큼 함께 떠난다 (학폭 · 사생활 · 범죄 논란은 그 위에 인기 -4~-10 — 예전 논란과 같게). 남은 멤버가 둘보다 적으면 해체 (끝난 활동의 wy 'mem')
//   소식은 관심 인물이면 늘 (석 달 제한 없이 — 쉰다는 소식 없이 '끝내 떠났다'만 보이지 않게. 켄고 검수)
//   기록: n.hz [[사람 번호, 정하는 달], …] 활동을 쉬는 멤버 · n.nb [[파트, 새 멤버가 들어오는 달], …] 밴드 빈자리 (달 값은 자녀에게 넘길 때 옮긴다 — npcCarry)
//   떠난 멤버는 은퇴한 사람으로 세계에 남는다 (npcMemOut — 각자 진로는 v319). 이달 컴백이 미리 정해진 팀은 이달에는 건너뛴다 (음악방송 판에 이미 올라 있다)
const NPC_MB = { big: { bl: 0.0002, sc: 0.0002, ct: 0.0004, ac: 0.0002 }, hz: 0.015, hm: [3, 9], bk: 0.6, fl: 0.5, bq: 0.025, bf: [2, 6] };
const NPC_MB_LN = { bl: '학폭 의혹이 불거져 팀을 떠났다.', sc: '사생활 · 범죄 논란에 휩싸여 팀을 떠났다.', ct: '소속사와 갈등 끝에 팀을 떠났다.', ac: '사고로 크게 다쳐 팀을 떠났다.', hz: '끝내 팀을 떠났다.', bq: '팀을 떠났다.' };
function npcMemNm(s, n, id) { const r = wOn(s) && s.w.P[id], i = n.pi.indexOf(id); return r ? r.n : n.mb && n.mb[i] || '한 멤버'; }
// 밴드 멤버의 파트를 세계 기록에 적어 둔다 (멤버를 빼기 전에 — 파트가 없는 기록은 멤버 차례 NPC_PARTS[i]로 짐작하는데, 멤버가 빠지면 차례가 당겨진다. 진짜 사람은 그 사람의 파트)
//   켄고 검수: 내 회사 · 레이블에서 돌아간 밴드(진짜 사람 — 가벼운 기록에 pt가 없다)에서 기타가 떠난 뒤 베이스가 떠나면 '기타'로 적히고 빈자리도 기타였다
function npcBandPt(s, n) {
  if (n.f !== 'band' || !wOn(s)) return;
  n.pi.forEach((id, i) => { const r = s.w.P[id], x = s.people[id]; if (r && !r.pt) r.pt = x && (x.part || x.co && x.co.part) || NPC_PARTS[i] || 'vocal'; });
}
function npcPartNm(pt) { const p = typeof BAND_PARTS !== 'undefined' && BAND_PARTS.find(x => x[0] === pt); return p ? p[1] : '멤버'; }
// 멤버 한 명이 떠난다 (why — NPC_MB_LN): 팀이 이어지면 true, 남은 멤버가 둘보다 적어 해체하면 false
function npcMemQuit(s, n, id, why) {
  npcBandPt(s, n);
  const k0 = n.pi.length, r = wOn(s) && s.w.P[id], nm = npcMemNm(s, n, id), pt = n.f === 'band' ? r && r.pt || NPC_PARTS[n.pi.indexOf(id)] || 'vocal' : null;
  const line = n.f === 'band' ? `${npcPartNm(pt)} ${josa(nm, '이가')} ${NPC_MB_LN[why]}` : why === 'hz' ? `활동을 쉬던 멤버 ${josa(nm, '이가')} ${NPC_MB_LN[why]}` : `멤버 ${josa(nm, '이가')} ${NPC_MB_LN[why]}`;
  if (why === 'sc' || why === 'bl') nwSch(s, n, id, true); // v448: 나온 학교의 명성 (rel.js — 인기가 깎이기 전 값으로)
  const bg = n.pop >= NW.big; // 거물인지는 팬이 빠지기 전 값으로
  npcMemOut(s, n, id);
  //   v328: 밴드를 떠난 멤버 · 활동을 쉬다 떠난 멤버는 진로를 정한다 (큰 논란 · 범죄 · 회사와 갈등 · 큰 사고로 떠난 멤버는 아니다). 팀 소식 뒤에 (켄고 검수)
  const go = why === 'bq' || why === 'hz' ? [id] : [];
  if (n.hz) { n.hz = n.hz.filter(h => h[0] !== id); if (!n.hz.length) delete n.hz; }
  npcSetFans(n, npcFans(n) * (1 - NPC_MB.fl / Math.max(1, k0)));
  if (n.pi.length < 2) { npcOut(s, n, `${line} 팀은 결국 해체를 발표했다.`, false, true, [id]); npcWy(s, n, 'mem'); wJobs(s, n, go.concat(n.pi || [])); return false; }
  if (pt) (n.nb = n.nb || []).push([pt, s.t + U.int(NPC_MB.bf[0], NPC_MB.bf[1])]);
  waMemOut(s, n); // v381: 연습 · 녹음 중이던 앨범이 밀린다
  if (why === 'sc' || why === 'bl') { npcNews(s, n, 'bad', line, true, [id], 0, bg); npcPopAdd(n, -U.fl(4, 10)); }
  wJobs(s, n, go);
  return true;
}
// 활동 중단을 시작한다
function npcHzStart(s, n, id) {
  (n.hz = n.hz || []).push([id, s.t + U.int(NPC_MB.hm[0], NPC_MB.hm[1])]);
}
// 밴드 지망생 한 명이 새 멤버로 들어온다 (풀을 떠나 세계의 사람 — tpDebut와 같게. 재학생 · 졸업한 지 5년 안 졸업생이면 그 학교 실적)
function npcMemIn(s, n, r) {
  tpGone(s, r);
  const x = wFromTp(s, r);
  if (typeof schDebut === 'function') schDebut(s, r);
  s.tp.L = s.tp.L.filter(q => q !== r);
  x.j = n.f; x.tm = n.id; x.ys = calY(s); x.ygm = wSgAt(s);
  n.pi.push(x.id); (n.mb = n.mb || []).push(x.n);
  relNews(s, 'deb', `📰 ${josa(x.n, '이가')} 밴드 「${n.n}」의 새 ${josa(npcPartNm(x.pt), '으로')} 데뷔했다.`, { who: [x.id], ln: [[n.n, 'n', n.id]] });
}
// 한 달: 팀이 이어지면 true, 해체하면 false
function npcMemMonth(s, n) {
  if (!n.pi || !n.pi.length || (s.npc.pt === s.t && n.cb && n.cb.t === s.t)) return true;
  const B = NPC_MB, y = calY(s), MO = n.mo || []; // v462: 복무 중인 멤버 (mil.js) — 탈퇴 · 논란이 없다
  if (n.hz) {
    for (const h of n.hz.slice()) {
      if (h[1] > s.t || !n.hz) continue;
      const hi = n.hz.indexOf(h);
      if (hi < 0) continue;
      if (!n.pi.includes(h[0])) { n.hz.splice(hi, 1); continue; }
      if (MO.includes(h[0])) { h[1] = s.t + 1; continue; }
      if (U.chance(B.bk)) n.hz.splice(hi, 1);
      else if (!npcMemQuit(s, n, h[0], 'hz')) return false;
    }
    if (n.hz && !n.hz.length) delete n.hz;
  }
  if (n.nb) {
    for (const b of n.nb.slice()) {
      if (b[1] > s.t) continue;
      const M = n.pi.map(i => wOn(s) && s.w.P[i]).filter(Boolean), K = M.filter(r => r.sk && r.pt && r.sk[r.pt]);
      const lv = K.length ? K.reduce((a, r) => a + r.sk[r.pt][0], 0) / K.length : n.sk, a = M.length ? Math.round(M.reduce((q, r) => q + y - r.by, 0) / M.length) : 25;
      // tpBandFit과 같은 식 — 업계 밴드 데뷔 나이(TP.deb.band)부터 (켄고 검수: 구인 글 나이 15세부터 보면 15~16세가 들어왔다)
      let c = null, cc = 0;
      for (const r of tpOn(s) ? tpBandNear(s, [b[0]], a) : []) { if (y - r.by < TP.deb.band[0] || !r.sk[b[0]]) continue; const v = Math.abs(r.sk[b[0]][0] - lv) + TP.bw * Math.abs(y - r.by - a); if (!c || v < cc) { c = r; cc = v; } }
      if (!c) { b[1] = s.t + 3; continue; }
      n.nb.splice(n.nb.indexOf(b), 1);
      npcMemIn(s, n, c);
    }
    if (!n.nb.length) delete n.nb;
  }
  if (MO.length && n.pi.length <= 2) return true; // 복무하는 동안 팀이 해체하지 않게
  if (n.f === 'band') {
    for (const id of n.pi.slice()) if (!MO.includes(id) && U.chance(B.bq / 12) && !npcMemQuit(s, n, id, 'bq')) return false;
    return true;
  }
  const a = AGENCIES.find(x => x.n === n.ag), tr = n.ps === 'trb' ? 3 : 1, p = [B.big.bl * tr, B.big.sc * tr, (a ? B.big.ct * (a.tier === 1 ? 2 : 1) : 0), B.big.ac, B.hz].map(v => v / 12);
  for (const id of n.pi.slice()) {
    if (MO.includes(id) || n.hz && n.hz.some(h => h[0] === id)) continue;
    let r = Math.random(), k = -1;
    for (let i = 0; i < p.length; i++) { if (r < p[i]) { k = i; break; } r -= p[i]; }
    if (k === 4) npcHzStart(s, n, id);
    else if (k >= 0 && !npcMemQuit(s, n, id, ['bl', 'sc', 'ct', 'ac'][k])) return false;
  }
  return true;
}
// ───── 나와의 사이 ─────
// 내가 지금 활동하는 분야 (아이돌 · 기획사 밴드 연습생은 데뷔한 뒤부터)
// v219: 솔로 가수 · 밴드 · 연주가도 첫 곡(앨범 · 세션)을 낸 뒤부터, 버츄얼 아이돌은 데뷔한 뒤부터 (계약만 하고 곡이 없을 때 '데뷔 동기' 소식이 나왔다)
function npcDebuted(s, id) {
  const t = s.tracks[id];
  if (id === 'idol' || id === 'vidol') return t.st === 'active';
  if (id === 'solo' || id === 'band' || id === 'player') return (t.rel || 0) > 0 || (t.sessions || 0) > 0;
  return true;
}
function npcMyFields(s) {
  return NPC_FIDS.filter(f => NPC_F[f].trk.some(id => trackOn(s, id) && npcDebuted(s, id)));
}
function npcKnow(n) { n.kn = 1; }
function npcFollow(n, on) { n.fol = on ? 1 : 0; if (on) n.kn = 1; }
function npcRel(s, n, d, rk) {
  n.r = U.clamp((n.r || 0) + d, -100, 100); npcKnow(n);
  const rk0 = n.rk;
  if (rk) n.rk = rk; else if (!n.rk && n.r >= 40) n.rk = 'pal'; else if (!n.rk && n.r <= -40) n.rk = 'rival';
  if (n.rk !== rk0) n.rkT = s.t; // v232: 그 사이가 된 달
  if (n.rk) npcFollow(n, true); // 라이벌 · 가까운 동료 · 동기는 저절로 관심 인물
}
function npcRelWord(n) { return n.rk === 'rival' ? '라이벌' : n.rk === 'dongi' ? '데뷔 동기' : n.rk === 'pal' ? '가까운 동료' : (n.r || 0) >= 15 ? '호의적' : (n.r || 0) <= -15 ? '껄끄러움' : '아는 사이'; }
// 데뷔 동기: 내가 그 분야에서 활동을 시작하면 같은 해 신인 둘이 동기가 된다
function npcDebutMates(s) {
  for (const f of npcMyFields(s)) {
    if (s.npc.deb[f]) continue;
    // 이미 이름이 알려졌거나 다른 분야에서 먼저 데뷔한 사람은 신인들과 동기로 묶이지 않는다 (v130: 경력 차이가 난다)
    const vet = (s.fame || 0) >= 15 || Object.keys(s.npc.deb).length > 0;
    if (vet) { s.npc.deb[f] = calY(s); continue; }
    const R = npcList(s, f).filter(n => n.ph === 'rookie' && !n.me0 && !npcKin(s, n) && s.t - n.pt <= 18);
    while (R.length < 2) { const n = npcDebut(s, f); if (!n) break; if (!npcKin(s, n)) R.push(n); }
    // v285: 데뷔할 연습생이 모자라 동기가 둘이 안 되면 다음 달에 다시 찾는다 (처음 찾은 달부터 1년까지 — 그 뒤에는 있는 신인만 동기로, 아무도 없으면 없던 일)
    const T = s.npc.debT = s.npc.debT || {};
    if (T[f] == null) T[f] = s.t;
    if (R.length < 2 && s.t - T[f] < 12) continue;
    s.npc.deb[f] = calY(s); delete T[f];
    if (!R.length) continue;
    const M = U.shuffle(R).slice(0, 2);
    for (const n of M) npcRel(s, n, 10, 'dongi');
    addLog(s, `${NPC_F[f].ic} 같은 해에 활동을 시작한 ${M.map(n => n.n).join(', ')}${josa(M[M.length - 1].n, '이가').slice(M[M.length - 1].n.length)} 데뷔 동기로 같이 묶여 불린다.`, 'news');
  }
}
// 내 인지도와 비슷한 급의 인물 (너무 위나 아래는 먼저 다가오지 않는다)
//   v327: 부모님 (예전 주인공)의 활동은 빼고
function npcNear(s, f) { const me0 = s.fame || 0; return npcList(s, f).filter(n => n.ph !== 'rest' && !n.me0 && !npcKin(s, n) && Math.abs(n.pop - me0) <= 28); } // v469: 가족은 맞붙는 상대가 아니다
// 먼저 다가온다: 1년에 두 번쯤. 성격에 따라 협업 제안 · 응원 · 디스 · 같은 시기 경쟁
function npcApproach(s) {
  const F = npcMyFields(s);
  // 군 복무 · 자숙 · 입원 중에는 맞붙을 일도, 같이 일할 일도 없다 (v129)
  if (s.army || s.hiatus || matRest(s) || s.ill) return;
  if (!F.length || (s.cd.npc || 0) > s.t || s.pending || !U.chance(0.16)) return;
  const f = U.pick(F), near = npcNear(s, f);
  if (!near.length) return;
  // 이미 아는 인물이 더 자주 온다
  const n = U.wpick(near, x => 1 + (x.kn ? 2 : 0) + (x.rk ? 3 : 0));
  s.cd.npc = s.t + U.int(4, 8);
  const k = n.rk === 'rival' ? U.wpick(['clash', 'diss'], x => ({ clash: 3, diss: 1 })[x])
    : n.ps === 'kind' || n.rk === 'pal' || n.rk === 'dongi' ? U.wpick(['collab', 'cheer'], x => ({ collab: 2, cheer: 2 })[x])
      : n.ps === 'amb' ? U.wpick(['clash', 'diss', 'collab'], x => ({ clash: 3, diss: 1, collab: 1 })[x])
        : n.ps === 'trb' ? U.wpick(['diss', 'collab', 'clash'], x => ({ diss: 2, collab: 1, clash: 1 })[x])
          : U.wpick(['collab', 'cheer', 'clash'], x => ({ collab: 2, cheer: 1, clash: 2 })[x]);
  // v253: 같은 사람이 2년 안에 또 응원하러 오지는 않는다
  if (k === 'cheer' && n.chT != null && s.t - n.chT < 24) return;
  npcKnow(n);
  // v219: 곡으로 맞붙는 분야(아이돌 · 솔로 · 밴드)는 내 곡이 나오기 한 달 전에 창이 뜬다 (npcClashTick). 지금은 맞붙을 상대만 정해 둔다
  if (k === 'clash' && npcRq(s, n.f)) { if (!s.npc.cl) s.npc.cw = { id: n.id, t: s.t }; return; }
  //   v340: 업계 버튜버와의 합방도 회사 사이 · 지침에 걸리면 오지 않는다 (market.js mktBNpcWhy)
  if (k === 'collab' && n.f === 'vtuber' && typeof mktBNpcWhy === 'function' && mktBNpcWhy(s, n)) return;
  //   v341: 내가 버튜버 · 스트리머면 업계 버튜버의 합방 제안은 구독자 합방으로 (market.js mktBNpcAsk — 켄고 검수: 예전 길은 팬만 늘고 합방 횟수 · 구독자와 상관없었다)
  if (k === 'collab' && n.f === 'vtuber' && typeof mktBNpcAsk === 'function' && mktBNpcAsk(s, n)) return;
  if (k === 'collab') { if (!s.inbox.some(m => m.kind === 'npc_collab')) sendMsg(s, 'npc_collab', { from: n.n, title: npcCollabN(n.f) + ' 제안', months: 4, d: { id: n.id } }); }
  else queueEv(s, 'npc_' + k, 0, { id: n.id });
}
// 곡 성적 사건으로 맞붙는 분야인가: 그 분야의 곡을 내는 일(아이돌 · 솔로 가수 · 밴드)을 하고 있을 때만 (연주가만 하면 예전처럼 바로 겨룬다)
function npcRq(s, f) { const F = NPC_F[f]; return F.rq && trackOn(s, F.trk[0]) ? F.rq : ''; }
// 맞붙을 상대가 정해져 있고 내 곡이 다음 달에 나오면 창을 띄운다. 1년 반이 지나도록 곡이 안 나오면 없던 일
function npcClashTick(s) {
  if (s.npc.cl && (s.t - s.npc.cl.t > 6 || !npcBy(s, s.npc.cl.id))) s.npc.cl = null; // 겨루기로 했는데 반년이 지나도록 곡이 안 나왔으면 없던 일
  const w = s.npc.cw; if (!w) return;
  const n = npcBy(s, w.id);
  if (!n || n.ph === 'rest' || s.t - w.t > 18 || !npcMyFields(s).includes(n.f)) { s.npc.cw = null; return; }
  if (s.army || s.hiatus || matRest(s) || s.ill || s.npc.cl || hasQ(s, 'npc_clash')) return;
  // 곡 성적 창이 다음 달(회사 소속)이거나 이번 달(예약한 다음 달에 바로 나오는 인디 · 자작곡: 곡 성적 창보다 먼저 뜨게 맨 앞에 세운다)
  //   v381: 상대도 정말 그달에 앨범을 낼 때만 (walbum.js). 상대가 만들던 앨범은 내 곡이 나올 달에 맞춰 두 달까지 미루거나 (녹음 중이면) 한 달 당긴다. 안 맞으면 내 다음 곡까지 기다린다
  const rq = npcRq(s, n.f), next = rq && s.queue.find(q => q.id === rq && q.at >= s.t);
  if (!next) return;
  if (next.at > s.t) waMeet(s, n, next.at);
  const soon = next.at === s.t ? n.relT === s.t : next.at === s.t + 1 && n.alb && n.alb.sg && n.alb.rel === next.at && !(n.ce <= next.at);
  if (!soon) return;
  s.npc.cw = null; npcKnow(n);
  const z = next.at === s.t ? ((n.disc || []).slice(-1)[0] || {}).z : n.alb.sz;
  if (queueEv(s, 'npc_clash', 0, { id: n.id, pre: next.at === s.t ? 2 : 1, z }) && next.at === s.t) s.queue.unshift(s.queue.pop());
}
// 내 곡 성적이 나온 달: 정면으로 겨루기로 했으면 맞대결 결과 창이 이어서 뜬다 (music.js 성적 사건들이 부른다)
// v223: 음악 쪽 인물(아이돌 그룹 · 솔로 가수 · 밴드)의 곡 화력. 곡의 힘은 실력에서, 팬덤은 인기에서 나온다 (music.js chartPub · chartFandom과 같은 눈금)
// v283: 업계 가수의 팬 수는 그 인물에게 쌓이는 값이다 (n.fans) — 사용자: "앞으로 가수뿐만 아니라 어디서도 '이름 없는'은 금지야 … 실제로 게임 속에 존재하는 캐릭터들이 각자의 선택을 하는 걸 목표로 했고" · (업계 가수 팬도 내 팀처럼 활동한 만큼 쌓이게 하자는 안에) "ㅇㅋ 그쪽으로 설계해"
//   예전에는 인기(n.pop)가 '그 시기 · 실력에 맞는 값'으로 달마다 끌려갔고 팬 수는 거기서 셈했다 (10^(3.3 + 인기 × 0.03)). 그래서 무슨 일이 있었든 제자리로 돌아왔고, 내 팀보다 훨씬 작았다 (아이돌 그룹 평균 4만쯤)
//   이제는 곡을 낼 때마다 내 그룹과 같은 식으로 늘거나 준다 (npcSongFans — music.js fanGainRaw: 곡 점수가 '그 팬 수에 맞는 기대'를 넘으면 늘고 못 미치면 준다). 내리막 · 쉬는 중에는 달마다 조금씩 빠지고(ch), 논란이 나면 한꺼번에 빠진다
//   인기(n.pop 0~100)는 팬 수에서 나온다 (npcPopOf — 팬이 10배면 인기 +33. 인기 80이 아이돌 그룹 팬 100만). 협업 · 맞대결 · 셀럽 피처링처럼 인기를 보는 곳은 그대로 두고, 인기를 바꾸던 곳은 팬 수를 바꾼다 (npcPopAdd)
//   NPC_FANM: 분야마다 팬덤 크기의 비율 (아이돌 그룹 1 · 솔로 가수 0.5 · 밴드 0.3 — 예전 그대로). 같은 인기라도 솔로 · 밴드는 팬이 적다. 없애면 솔로 · 밴드가 아이돌만큼 커져 음원 차트 윗자리를 덮는다
//   NPC_FAN: a 인기 0일 때 팬 수(10^a) · f0 데뷔 때 팬 · g 한 번의 컴백에 느는 팬의 배수(÷ 그 분야의 컴백 확률 — 한 해 활동이 한 번의 컴백에 담긴 셈. 컴백이 잦은 분야도 한 해에 쌓이는 팬은 같다)
//     q 시기마다 곡의 힘에 더하는 값(떠오를 때 · 전성기에는 곡이 좋고 내리막에는 처진다) · ch 달마다 빠지는 비율
//   봇에서 잰 분포 (아이돌 그룹, 석 달마다 본 것): 팬 가운데 4.2만 · 위 25%가 24만 · 위 10%가 75만 · 위 3%가 133만. 시기별 가운데: 신인 1.3만 · 떠오름 4.2만 · 전성기 42만 · 내리막 2.4만. 19만(내 중형 그룹쯤)을 넘는 팀 28% · 94만(내 대형 그룹쯤)을 넘는 팀 6% — 56팀이라 같은 때 큰 팀이 서너 팀 있다 (v344부터 112팀 — 이 분포는 v344 앞에서 잰 것)
const NPC_FANM = { idolg: 1, solo: 0.5, band: 0.3 };
//   v331: q(시기마다 곡의 힘에 더하던 값 — 신인 0 · 떠오름 +3 · 전성기 +6 · 내리막 -6)는 없앴다. 곡의 신선함은 데뷔한 지 몇 달인지와 잠재력에서 나온다 (npcFresh). ch.fall은 그대로 — 내리막이 이제 성적에서 나온다
//   v381: gu — 느는 쪽 배수. 소속사 크기 배수 (music.js TIER_FAN_M 0.6 · 1 · 2.4)를 여기에 곱한다 (플레이어 그룹과 같은 차등). 줄 때는 예전 그대로 g
const NPC_FAN = { a: 3.6, a0: 3.3, f0: 8000, g: 0.114, gu: 0.05, star: 45, ch: { fall: 0.03, rest: 0.02 } };
// ───── v331: 곡의 신선함 — 시기 주사위 대신 연차에 따른 곡선 ─────
// 사용자가 14-5에서 넘긴 것: "시기(신인 → 떠오름 → 전성기 → 내리막)를 성적으로 판정". 예전에는 달마다 주사위로 시기가 넘어갔고 (신인 1년 뒤 달마다 6% · 떠오름 2년 뒤 4% · 전성기 3년 뒤 0.8%~), 시기가 곡의 힘(q)과 팬 이탈을 정했다
//   이제 흐름을 만드는 것은 주사위가 아니라 연차다: 데뷔 뒤 up달 동안 오르고, 잠재력만큼 머문 뒤, 한 해에 dn씩 내려간다 (바닥 lo). 시기는 그 결과로 나온 성적에 붙는 이름표다 (market.js mktPhases)
//   잠재력 = 실력 + (스타성 - 50) × 0.5 (스타성은 풀에서 데뷔한 사람만 있다). 가장 높을 때의 값: q × (잠재력 - p0) / pw (0~q) · 머무는 달: h0 + (잠재력 - hp) × hk (적어도 h0)
//     잠재력 38 아래: 오르지 않고 5년 뒤부터 내려간다 (9년째 -6) · 50: +1.9까지, 7년째까지 머물고 12년째 -6 · 63 넘음: +4까지, 잠재력 70이면 11년째까지 머물고 18년째 -6
//   ts: 솔로 가수 · 밴드는 같은 곡선을 1.6배 · 1.5배 길게 지난다 (활동 기간이 아이돌 그룹보다 길다 — 14-5 끝: 아이돌 8.2년 · 솔로 14.0년 · 밴드 11.9년)
//   재 본 것 (봇 — 세계 셋을 18년, 뒤 12년. 씨앗마다 20%쯤 흔들린다): 처음 값 (가장 높을 때 +6 · p0 35)은 아이돌 팬 가운데 15 → 19만 · 위 10% 80 → 122만, 차트 10위 화력 38 → 44만으로 예전(v330)보다 커졌다
//     지금 값: 아이돌 가운데 15만 · 위 25% 44만 · 위 10% 89만 (v330 15 · 42 · 80) · 솔로 14 · 25 · 46만 (16 · 40 · 68) · 밴드 2.4 · 6 · 14만 (3.7 · 9.4 · 20.5) · 차트 1 · 10 · 50 · 100위 화력 133 · 38 · 11 · 5.1만 (112 · 38 · 12 · 5.4)
//     솔로 · 밴드의 위쪽이 예전보다 작다 — 맞추지 않고 기록만 (14-11)
//   am: 데뷔한 달을 아직 모를 때 (예전 저장의 첫 달 · 팬 수를 처음 채울 때) 시기로 어림하는 달 수
const NPC_FR = { ts: { solo: 1.6, band: 1.5 }, up: 48, h0: 12, hk: 2.4, hp: 40, dn: 1.5, lo: -8, p0: 38, pw: 25, q: 4, am: { rookie: 9, rise: 36, mid: 72, peak: 72, peak2: 132, fall: 132, rest: 60 } };
function npcPot(n) { return n.sk + (n.st != null ? (n.st - 50) * 0.5 : 0); }
function npcFresh(n) {
  const R = NPC_FR, a = (n.am != null ? n.am : R.am[n.ph] || 48) / (R.ts[n.f] || 1), pot = npcPot(n), qm = R.q * U.clamp((pot - R.p0) / R.pw, 0, 1), hold = Math.max(R.h0, R.h0 + (pot - R.hp) * R.hk);
  return a <= R.up ? qm * a / R.up : a <= R.up + hold ? qm : Math.max(R.lo, qm - (a - R.up - hold) / 12 * R.dn);
}
function npcMus(n) { return !!NPC_FANM[n.f]; }
function npcPopOf(fans, f) { return U.clamp((Math.log10(Math.max(1, fans) / (NPC_FANM[f] || 1)) - NPC_FAN.a) / 0.03, 1, 99); }
// 예전 저장의 업계 가수(n.fans 없음)는 불러올 때(game.js migrate — 한꺼번에) 또는 처음 쓸 때 v282까지의 팬 수(10^(3.3 + 인기 × 0.03) × 분야 비율 — a0)를 그대로 이어받고, 인기는 그 팬 수에서 다시 낸다 (누가 큰 팀이었는지가 바뀌지 않게)
//   v282의 인기를 새 식(a 3.6)에 그대로 넣으면 팬이 두 배가 되어, 이어 하는 저장의 원래 가수들이 새로 들어온 가수보다 세 배쯤 크게 시작했다 (켄고 검수)
function npcFans(n) { if (!(n.fans > 0)) npcSetFans(n, Math.pow(10, NPC_FAN.a0 + n.pop * 0.03) * (NPC_FANM[n.f] || 1)); return n.fans; }
function npcSetFans(n, v) { n.fans = Math.max(Math.round(300 * NPC_FANM[n.f]), Math.round(v)); n.pop = npcPopOf(n.fans, n.f); }
// 인기를 d만큼 올리거나 내린다: 업계 가수는 그만큼 팬 수를 바꾼다 (인기 1 = 팬 1.07배)
//   v341: 업계 버튜버는 구독자를 바꾼다 (인기 d → 구독자 10^(d × 0.35 / 23)배 — market.js mktBNpcMul). s를 넘기지 않으면 예전처럼 인기에
function npcPopAdd(n, d, s) { if (npcMus(n)) npcSetFans(n, npcFans(n) * Math.pow(10, d * 0.03)); else if (!(s && npcVtLive(s, n) && mktBNpcMul(s, n, Math.pow(10, d * MKB2.dK / MKB2.pk)))) n.pop = U.clamp(n.pop + d, 1, 99); }
function npcVtLive(s, n) { return n.f === 'vtuber' && typeof mktBNpcLive === 'function' && mktBNpcLive(s); }
//   v342: 배우 · 성우 · 예능인 · 웹툰 · 웹소설 작가의 시기 · 인기를 성적이 정하는가 (market.js mktPhF)
function npcPhF(s, n) { return typeof mktPhF === 'function' && mktPhF(s, n); }
// 곡을 낸 뒤의 팬: 내 그룹과 같은 식 (fanGainRaw). pure 곡의 힘 — 곡 점수는 거기에 팬 몫을 더한 값이다 (music.js songPure를 거꾸로). 솔로 · 밴드는 아이돌 그룹 눈금으로 바꿔 셈한 뒤 되돌린다
function npcSongFans(n, pure) {
  const m = NPC_FANM[n.f], x = npcFans(n) / m, sc = pure + Math.log10(1 + Math.max(400, x)) * 3.2 - CHART_K;
  const d = fanGainRaw(sc, x, 1, starCap(n.st != null ? n.st : NPC_FAN.star, 'kr'));
  npcSetFans(n, (x + (d > 0 ? d * NPC_FAN.gu * tierFanM(npcAgT(n)) : d * NPC_FAN.g) / (NPC_F[n.f].act || NPC_ACT)) * m);
}
// v381: 소속 기획사 크기 (소속 없음 0)
function npcAgT(n) { const k = n.ag && n.ag !== '소속 없음' && typeof wcoKeyOf === 'function' ? wcoKeyOf(n.ag) : null, a = k && k.slice(0, 3) === 'ag:' ? AG[k.slice(3)] : null; return a ? a.tier || 1 : 0; }
// 새로 만드는 업계 가수의 팬 수: 데뷔 때부터 지금까지 활동해 온 것처럼 달마다 굴려서 쌓는다 (npcMonth와 같은 규칙 — 컴백마다 npcSongFans, 내리막이면 달마다 빠진다). yrs 데뷔한 지 몇 해
//   지나온 시기는 어림한다: 첫 1년 반은 신인, 4년 반까지 떠오름, 그 뒤 전성기, 내리막이면 마지막 반 년~2년 반
function npcCareer(n, yrs) {
  const ph = n.ph, M = Math.round(yrs * 12), act = NPC_F[n.f].act || NPC_ACT, fallM = ph === 'fall' ? U.int(6, 30) : 0;
  n.fans = 0; npcSetFans(n, NPC_FAN.f0 * NPC_FANM[n.f] * Math.pow(10, U.normal(0, 0.2)));
  //   v331: 곡의 신선함은 그때의 연차로 (n.am — npcFresh)
  for (let m = 0; m < M; m++) {
    n.am = m;
    n.ph = fallM && m >= M - fallM ? 'fall' : m < 18 || ph === 'rookie' ? 'rookie' : m < 54 || ph === 'rise' ? 'rise' : 'peak';
    if (NPC_FAN.ch[n.ph]) npcSetFans(n, n.fans * (1 - NPC_FAN.ch[n.ph]));
    if (U.chance(act)) npcSongFans(n, npcPure(n, U.chance((0.1 + n.sk / 400) * NPC_ACT / act)));
  }
  n.ph = ph; n.am = M;
}
// 곡 하나: pw 음원 차트 화력 · sp 음악방송에서 치는 대중 청취(내 곡과 같은 식 — 곡의 힘 × 닿는 정도) · sd 팬덤 화력 · pu 곡의 힘. 모두 그 인물의 팬 수(n.fans) 하나로 셈한다. noR: 흔들림 없이 (예전 저장의 곡 기록에 sp · sd가 없을 때)
// 곡의 힘: 실력 + 시기(q) + 히트 + 그날의 흔들림. 내 곡과 같이 '아주 좋은 곡'은 덜 나온다 (music.js songTop — 팬 몫을 더한 곡 점수가 85점을 넘는 몫은 절반). 안 그러면 큰 팀의 히트곡이 음원 차트 1위를 달마다 막는다
// v296: 스타성(n.st)이 있으면 내 그룹 곡과 같게 (스타성 − 50) × 0.12를 더한다 (music.js · company.js 곡 점수의 bonus)
// v316: dq — 스태프 실력 몫 (msCredits — 컴백할 때만. 가늠해 보는 곡(npcShowParts)에는 없다)
//   v381: sd — 그날의 흔들림 크기 (실제 곡으로 만든 앨범은 타이틀 완성도 몫이 dq에 들어 있어 그만큼 줄인다 — walbum.js WAL.sd)
function npcPure(n, hit, noR, dq, sd) { const fp = Math.log10(1 + Math.max(400, npcFans(n))) * 3.2 - CHART_K; return songTop(38 + n.sk * 0.45 + (n.st != null ? (n.st - 50) * 0.12 : 0) + npcFresh(n) + (hit ? 10 : 0) + (dq || 0) + (noR ? 0 : U.normal(0, sd || 7)) + fp) - fp; }
function npcSong(n, hit, noR, dq, sd) {
  const pure = npcPure(n, hit, noR, dq, sd), pub = chartPub(pure), f = npcFans(n), rc = chartReach(f, n.ag && n.ag !== '소속 없음' ? 2 : 0), q = U.clamp((pure - 70) / 20, 0, 1), fd = chartFandom(f, pure);
  return { pw: Math.round(pub + fd), sp: Math.round(pub * (rc + (1 - rc) * CHART_WK.wq * q)), sd: Math.round(fd), pu: Math.round(pure * 10) / 10 };
}
function npcSongPow(n, hit) { return npcSong(n, hit).pw; }
function npcShowParts(n, rl) { return rl && rl.sp != null ? rl : npcSong(n, false, true); }
// 이번 달이나 지난달에 곡을 낸 인물 가운데 화력이 pw보다 센 사람들 (가까운 순)
// v274: t — 기준 달 (없으면 이번 달). 진행 중인 곡의 주별 순위는 그 주가 든 달(지난달)을 기준으로 본다 (music.js chartWeek)
// v329: 없앴다 (npcChartAbove) — 업계 곡은 차트에 주 단위로 올라 있고 (s.w.mk.S — v381부터 walbum.js waRelease), 내 곡 순위는 그 주의 실제 곡들 사이에서의 자리다 (mktRank)
function npcClashDue(s, f, sc, title, pw) {
  const c = s.npc && s.npc.cl; if (!c || c.f !== f) return;
  s.npc.cl = null;
  //   v381: 그사이 상대의 앨범이 밀렸거나 (활동 중단 · 멤버 탈퇴) 내 쪽이 늦어졌으면 없던 일 — 내지도 않은 곡과 겨루지 않는다
  const n = npcBy(s, c.id);
  if (n && NPC_FANM[n.f] && n.relT !== s.t && !(n.cb && n.cb.t === s.t)) { addLog(s, `📰 발매 시기가 어긋나 ${NPC_F[n.f].n} ${josa(n.n, '과와')}의 맞대결은 없던 일이 됐다.`, 'news'); return; }
  if (s.t - c.t <= 6) queueEv(s, 'npc_clashres', 0, { id: c.id, sc, title, pw }, true);
}
function npcCollabN(f) { return f === 'vtuber' ? '합동 방송' : f === 'idolg' || f === 'solo' || f === 'band' ? '합동 무대' : f === 'actor' || f === 'voice' ? '동반 출연' : f === 'variety' ? '동반 출연' : f === 'model' ? '합동 화보' : '합작'; }
// 같이 일해서 느는 팬: 상대 인기가 높을수록. 크지 않게
// v252: mid면 흔들림 없는 가운데값 (고르기 전에 얼마나 늘지 말로 알려 줄 때 — fanGrowW)
function npcFanGain(s, n, mid) { return Math.round((150 + Math.pow(n.pop, 2) * 3) * (mid ? 0.9 : U.fl(0.6, 1.2)) * (typeof popSpeed === 'function' ? popSpeed(s) : 1)); }
//   v340: m.d.pids — 소속사 버튜버 · 개인 크리에이터의 합방 제안 (2~4인 — market.js mktBApproach · mktBMsgText · mktBMsgCh)
INBOX.npc_collab = {
  ic: '🤝',
  text: (s, m) => { if (m.d.pids || m.d.pid) return mktBMsgText(s, m); const n = npcBy(s, m.d.id); return n ? `${NPC_F[n.f].n} ${n.n}${n.ag && n.ag !== '소속 없음' ? ` (${n.ag})` : ''} 쪽에서 ${npcCollabN(n.f)}${josa(npcCollabN(n.f), '을를').slice(npcCollabN(n.f).length)} 같이 하자는 연락이 왔다.\n\n나와의 관계: ${npcRelWord(n)}` : '연락을 준 사람이 그사이 업계를 떠났다.'; },
  ch: (s, m) => {
    if (m.d.pids || m.d.pid) return mktBMsgCh(s, m);
    const n = npcBy(s, m.d.id);
    if (!n) return [{ t: '확인', f: () => '제안은 없던 일이 됐다.' }];
    return [
      { t: '같이 한다', h: `팬이 ${fanGrowW(s, npcFanGain(s, n, true))} 늘고 사이가 가까워진다`, f: s => { const v = npcFanGain(s, n), gw = fanGrowW(s, v); npcRel(s, n, 22); npcPopAdd(n, 1, s); const log = `${n.n}${josa(n.n, '과와').slice(n.n.length)} ${npcCollabN(n.f)}${josa(npcCollabN(n.f), '을를').slice(npcCollabN(n.f).length)} 했다. 서로의 팬들이 반가워했고, 내 팬이 ${gw} 늘었다.` + fx(s, { fkr: v, stress: 3 }); const co = n.f === 'vtuber' ? npcCoLive(s, n) : null; return co ? streamShow(s, co.job, 0, '합동 방송', log, co.sp, { noDon: true, gain: v, gainK: '팬' }) : log; } },
      { t: '정중히 거절한다', no: 1, f: s => { npcRel(s, n, n.ps === 'amb' ? -8 : -2); return `${n.n}의 ${npcCollabN(n.f)} 제안을 정중히 거절했다.`; } },
    ];
  },
};
// 버튜버 인물과의 합동 방송(합방)은 라이브온 창으로 본다 (v139: '중요할 때만'에서도). 내가 버츄얼 아이돌이거나 개인 버튜버일 때만
function npcCoLive(s, n) {
  if (typeof viLive === 'function' && trackOn(s, 'vidol') && s.tracks.vidol.st === 'active') { const sp = viLive(s, s.tracks.vidol, 'collab', { co: n.n, coSx: n.g === '남' ? 'm' : n.g === '여' ? 'f' : '' }); return sp ? { job: 'vidol', sp } : null; }
  const t = s.tracks.youtube;
  if (typeof ytLive === 'function' && trackOn(s, 'youtube') && t.st === 'active' && t.mode === 'vt') { const sp = ytLive(s, t, 'collab', { co: n.n, coSx: n.g === '남' ? 'm' : n.g === '여' ? 'f' : '' }); return sp ? { job: 'youtube', sp } : null; }
  return null;
}
// 응원: 고를 것 없이 요약의 특별한 일에 남는다
// v253: 응원한 자리를 늘렸다 [그 사람이 한 일, 기록에 남는 말, 'p' 한 사람만(그룹 · 밴드는 빼고) · 'm' 무대에 서는 가수 · 밴드 · 아이돌만]. 최근 6번 나온 자리는 다시 고르지 않고, 같은 사람은 2년 안에 다시 응원하러 오지 않는다 (npcApproach)
const NPC_CHEER = [
  ['인터뷰에서 요즘 눈여겨보는 사람으로 내 이름을 말했다.', '인터뷰에서 내 이름을 꺼내 줬다'],
  ['자기 채널에 내 작품을 추천했다.', '자기 채널에 내 작품을 추천해 줬다'],
  ['방송에서 내 이야기를 좋게 꺼냈다.', '방송에서 내 이야기를 좋게 해 줬다'],
  ['라디오 생방송 중에 내 이름을 부르며 응원을 보냈다.', '라디오에서 나를 응원해 줬다'],
  ['시상식 소감 중에 요즘 자극을 주는 사람으로 내 이름을 꼽았다.', '시상식에서 내 이름을 꼽아 줬다'],
  ['SNS에 내 새 소식을 반갑게 공유했다.', 'SNS에 내 소식을 공유해 줬다'],
  ['팬 사인회에서 팬들에게 내 작품 이야기를 반갑게 꺼냈다.', '사인회에서 내 작품 이야기를 해 줬다'],
  ['공연 중에 객석에 있던 나를 소개하며 박수를 청했다.', '공연 무대에서 나를 소개해 줬다', 'm'],
  ['예능에서 같이 일해 보고 싶은 사람으로 나를 꼽았다.', '예능에서 같이 일하고 싶은 사람으로 나를 꼽아 줬다'],
  ['잡지 인터뷰에서 내 작업을 빠짐없이 챙겨 본다고 말했다.', '인터뷰에서 내 작업을 챙겨 본다고 해 줬다'],
  ['개인 방송에서 내 작업을 소개하며 꼭 보라고 권했다.', '개인 방송에서 내 작업을 권해 줬다', 'p'],
  ['공개 토크 자리에서 내 요즘 행보를 높이 평가했다.', '토크 자리에서 내 행보를 좋게 봐 줬다'],
  ['내 SNS 글에 정성스러운 칭찬 댓글을 직접 남겼다.', '내 글에 칭찬 댓글을 남겨 줬다'],
  ['기자간담회에서 내 이름을 꺼내며 좋게 말했다.', '기자간담회에서 나를 좋게 말해 줬다'],
  ['신문 칼럼 한 귀퉁이에 내 작업을 칭찬하는 글을 실었다.', '칼럼에 내 작업 칭찬을 실어 줬다', 'p'],
  ['팟캐스트에서 내 매력을 한참 동안 늘어놓았다.', '팟캐스트에서 내 이야기를 한참 해 줬다', 'p'],
  ['후배들을 만나는 강연에서 나를 좋은 예로 들었다.', '강연에서 나를 좋은 예로 들어 줬다', 'p'],
  ['라이브 방송에서 팬들에게 내 근황을 좋게 전했다.', '라이브 방송에서 내 근황을 전해 줬다'],
];
E({
  id: 'npc_cheer', cat: '업계', title: '응원을 받았다', tag: 'career', cond: s => npcOn(s),
  init(s, d) {
    const n = npcBy(s, d.id); if (!n) { d.skip = true; return; }
    const fit = i => { const g = NPC_CHEER[i][2]; return !g || (g === 'p' ? !NPC_F[n.f].team : ['idolg', 'band', 'solo'].includes(n.f)); };
    const A = NPC_CHEER.map((x, i) => i).filter(fit), U6 = s.npc.chU = s.npc.chU || [], L = A.filter(i => !U6.includes(i));
    d.k = U.pick(L.length ? L : A); U6.push(d.k); if (U6.length > 6) U6.shift();
    n.chT = s.t;
  },
  text: (s, d) => { const n = npcBy(s, d.id); return `${NPC_F[n.f].n} ${josa(n.n, '이가')} ${NPC_CHEER[d.k != null ? d.k : 0][0]}`; },
  ch: (s, d) => [{ t: '고맙다고 연락한다', f: s => { const n = npcBy(s, d.id); npcRel(s, n, 15); return `${josa(n.n, '이가')} ${NPC_CHEER[d.k != null ? d.k : 0][1]}. 고맙다고 연락했다.` + fx(s, { fkr: Math.round(npcFanGain(s, n) * 0.4) }); } }],
});
// 디스
E({
  id: 'npc_diss', cat: '업계', title: '나를 겨냥한 말', tag: 'career', cond: s => npcOn(s),
  init(s, d) { if (!npcBy(s, d.id)) d.skip = true; },
  text: (s, d) => { const n = npcBy(s, d.id); return `${NPC_F[n.f].n} ${josa(n.n, '이가')} ${U.pick(['방송에서 내 이름을 대지 않고 나를 깎아내리는 말을 했다. 누가 들어도 내 얘기였다.', '인터뷰에서 "요즘 뜨는 사람들은 실력보다 운"이라고 했다. 기사 제목에 내 이름이 붙었다.', '자기 채널에서 내 작품을 비꼬았다.'])}\n\n${NPC_PS[n.ps]}로 알려진 사람이다.`; },
  ch: (s, d) => {
    const n = npcBy(s, d.id);
    return [
      { t: '맞받아친다', h: '화제는 되지만 사이가 틀어진다', f: s => { npcRel(s, n, -30, 'rival'); return `${n.n}의 말을 공개적으로 맞받아쳤다. 사람들이 둘을 라이벌로 부르기 시작했다.` + fx(s, { fame: 2, stress: 5 }); } },
      { t: '웃어넘긴다', f: s => { npcRel(s, n, -6); return `${n.n}의 말을 웃어넘겼다. 어른스럽다는 말을 들었다.` + fx(s, { rep: 1, stress: 2 }); } },
      { t: '따로 연락해 푼다', h: '상대 성격에 따라 풀릴 수도 있다', f: s => { const ok = U.chance(n.ps === 'kind' ? 0.8 : n.ps === 'amb' ? 0.3 : 0.55); npcRel(s, n, ok ? 14 : -10); return ok ? `${n.n}에게 따로 연락했다. 오해였다며 사과를 받았다.` + fx(s, { stress: -2 }) : `${n.n}에게 따로 연락했지만 답이 차가웠다.` + fx(s, { stress: 3 }); } },
    ];
  },
});
// v253: 맞대결에서 앞선 쪽 — 밴드 · 아이돌 그룹으로 맞붙으면 '우리 밴드가 · 우리 그룹이', 혼자면 '내가'
function npcWe(s, f) { return f === 'band' && trackOn(s, 'band') ? '우리 밴드가' : f === 'idolg' && trackOn(s, 'idol') ? '우리 그룹이' : '내가'; }
// 같은 시기 경쟁
E({
  id: 'npc_clash', cat: '업계', title: '같은 시기에 맞붙는다', tag: 'career', cond: s => npcOn(s),
  init(s, d) { if (!npcBy(s, d.id)) d.skip = true; },
  text: (s, d) => { const n = npcBy(s, d.id), F = NPC_F[n.f]; return d.pre ? `${F.n} ${josa(n.n, '이가')} ${d.pre === 2 ? '이번 달' : '다음 달'}, ${josa(F.mine, '과와')} 같은 시기에 ${F.pre}. 벌써부터 둘을 나란히 놓고 이야기한다.\n\n상대는 요즘 ${npcPhN(n)}이다.${d.z ? ` 이번에는 ${josa(albSzName(d.z), '을를')} 낸다.` : ''}` : `${F.n} ${josa(n.n, '이가')} 나와 ${F.clash}. 사람들이 둘을 나란히 놓고 이야기한다.\n\n상대는 요즘 ${npcPhN(n)}이다.`; },
  ch: (s, d) => {
    const n = npcBy(s, d.id);
    // v219: 곡으로 맞붙을 때는 결과가 바로 나오지 않는다. 내 곡 성적이 나온 뒤에 맞대결 결과 창이 뜬다 (npc_clashres)
    const pre = d.pre ? [{ t: '정면으로 겨룬다', h: '결과는 곡이 나온 뒤에 · 이기면 팬이 늘고, 어느 쪽이든 라이벌이 된다', f: s => { npcRel(s, n, -12, 'rival'); s.npc.cl = { id: n.id, f: n.f, t: s.t }; return `${n.n}${josa(n.n, '과와').slice(n.n.length)}의 맞대결을 피하지 않기로 했다. 결과는 곡이 나온 뒤에 알 수 있다.` + fx(s, { stress: 3 }); } }] : null;
    return (pre || [
      { t: '정면으로 겨룬다', h: '이기면 팬이 늘고, 어느 쪽이든 라이벌이 된다', f: s => { const win = U.chance(U.clamp(0.5 + ((s.fame || 0) - n.pop) / 80, 0.15, 0.85)); npcRel(s, n, -12, 'rival'); if (win) npcPopAdd(n, -1, s); return win ? `${n.n}${josa(n.n, '과와').slice(n.n.length)}의 맞대결에서 ${npcWe(s, n.f)} 더 주목받았다.` + fx(s, { fkr: npcFanGain(s, n), fame: 1, stress: 4 }) : `${n.n}${josa(n.n, '과와').slice(n.n.length)}의 맞대결에서 밀렸다. 다음엔 이기고 싶다.` + fx(s, { stress: 6 }); } },
    ]).concat([
      { t: '신경 쓰지 않는다', f: s => { npcKnow(n); return `${n.n}${josa(n.n, '과와').slice(n.n.length)} 비교되는 걸 신경 쓰지 않고 내 일을 했다.` + fx(s, { stress: 1 }); } },
      { t: '먼저 응원을 보낸다', f: s => { npcRel(s, n, n.ps === 'amb' ? 4 : 12); return `${n.n}에게 먼저 응원을 보냈다. ${n.ps === 'amb' ? '답은 짧았다.' : '고맙다는 답이 왔다.'}` + fx(s, { rep: 1 }); } },
    ]);
  },
});
// v219: 맞대결 결과 — 내 곡 성적(d.sc)과 상대의 이번 곡(인기가 높을수록 세다)을 견준다. 내 곡 성적 창 다음에 뜬다
E({
  id: 'npc_clashres', cat: '업계', title: '맞대결 결과', tag: 'career', noRes: 'toast', cond: s => npcOn(s), // v235: 확인 하나뿐인 창이지만 얻은 것 · 잃은 것을 토스트로도 보여 준다
  init(s, d) {
    const n = npcBy(s, d.id); if (!n) { d.skip = true; return; }
    // v223: 내 곡의 화력을 상대 곡의 화력과 견준다 (상대가 요즘 낸 곡이 있으면 그 곡, 없으면 새로 잰다). 화력이 없는 예전 세이브는 예전 식
    d.win = d.pw != null ? d.pw >= (n.rl && s.t - n.rl.t <= 1 ? n.rl.pw : npcSongPow(n, U.chance(0.1 + n.sk / 400))) : d.sc >= U.clamp(42 + n.pop * 0.42 + U.normal(0, 6), 20, 98);
    d.x = (d.win ? fx(s, { fkr: npcFanGain(s, n), fame: 1 }) : fx(s, { stress: 6 })).trim().replace(/^\(|\)$/g, '');
    if (d.win) npcPopAdd(n, -1, s);
  },
  text: (s, d) => { const n = npcBy(s, d.id), w = `${NPC_F[n.f].n} ${n.n}${josa(n.n, '과와').slice(n.n.length)}`; return (d.win ? `같은 시기에 나온 ${w}의 맞대결에서 ${josa(`「${d.title}」`, '이가')} 더 주목받았다. 차트에서도, 화제에서도 ${npcWe(s, n.f)} 앞섰다.` : `같은 시기에 나온 ${w}의 맞대결에서 ${josa(`「${d.title}」`, '이가')} 밀렸다. 사람들의 이야기는 상대 쪽으로 쏠렸다.`) + (d.x ? `\n\n${d.win ? '이겨서 얻은 것: ' : ''}${d.x}` : ''); },
  ch: (s, d) => [{ t: '확인', f: s => { const n = npcBy(s, d.id), nm = n ? `${n.n}${josa(n.n, '과와').slice(n.n.length)}의 ` : ''; return (d.win ? `${nm}맞대결에서 ${n ? npcWe(s, n.f) : '내가'} 더 주목받았다.` : `${nm}맞대결에서 밀렸다. 다음엔 이기고 싶다.`) + (d.x ? ` (${d.x})` : ''); } }],
});
// 무대 창의 1위 발표에 같이 서는 팀: 실제 업계 인물 이름을 쓰고, 본 인물로 남긴다
function npcStageRival(s, not) {
  const L = npcList(s, 'idolg').filter(n => n.ph !== 'rest' && n.n !== not).sort((a, b) => b.pop - a.pop).slice(0, 5);
  if (!L.length) return '';
  const n = U.pick(L); npcKnow(n);
  return n.n;
}
// ───── 화면: 업계 인물 줄 (v243: 인간관계 창의 업계 인물 탭, 내가 아는 인물만) ─────
// ───── v284: 연습생 풀 — 세계에 늘 있는 지망생 (1단계) ─────
// 사용자: 대표가 만나는 연습생은 원래부터 세계에 있으며 안 보이게 성장하던 인물로 ("1단계 시작"). 오디션 지원자 · 회사를 맡을 때 있던 연습생을 그 자리에서 만들지 않고 여기서 데려온다
//   지망생은 가벼운 기록(s.tp.L)으로만 둔다. 보이지 않게 달마다 자라고(재능이 좋을수록 빨리), 나이가 차면 꿈을 접고 떠나고, 가끔은 그 전에 그만둔다. 빈자리는 어린 지망생이 채운다 (v294부터는 정원 없이 해마다 10살 아이가 들어온다 — tpCohort)
//   지망생마다 수준이 다르다: 작은 회사급 · 중간 회사급 · 큰 회사급 지망생이 섞여 있다 (예전 작은 · 중간 · 큰 회사 오디션에 오던 지원자와 같은 크기 — mix)
//   오디션: 지망생이 각자 어디에 지원할지 고른다 — 잘하는 지망생일수록 큰 회사부터 지원하고 작은 회사에는 잘 안 온다. 헤드헌터 · 내 스카우트 눈이 좋으면 직접 찾아가 데려오기도 한다
//     회사가 클수록 지원자가 많이 오고, 1차에서 본 사람 가운데 잘하는 사람이 최종에 오른다. 헤드헌터 · 내 눈이 좋을수록 숨은 원석(성장성)을 더 잘 알아본다
//   최종에 올랐다가 안 뽑힌 사람은 풀에 그대로 남고, 1년이 지나면 다시 지원할 수 있다 (같은 회사에 다시 오면 '다시 지원'). 뽑힌 사람은 풀을 떠나 연습생이 된다
//   처음 쓸 때(오디션 · 회사 맡기) 만든다. 그 전부터 세계에 있던 사람들이라, 나이가 고르게 섞이고 나이만큼 연습해 온 실력으로 들어온다
//   v285 (2단계): 새 인생을 시작할 때(npcInit) · 예전 저장을 불러올 때(game.js migrate) 만든다 — 모든 저장에 있다. 한국 음악 기획사도 여기서 아이돌 연습생을 데려가고 (tpAgTake),
//     업계의 아이돌 그룹 · 솔로 가수 · 밴드 신인은 여기 있던 연습생 · 지망생이 데뷔한다 (tpDebut). 버츄얼 아이돌 · 내 동기 · 밴드 레이블 음악가는 3단계
//   기록: { id 사람이 될 때 쓰는 id, k 'idol' · 'band' · 'vt', g 성별, by 태어난 해, n 이름, lk 외모 말(외모 목록의 자리 — 환생으로 목록에 없는 말이면 그 말), tr 성격, tl 재능(s.tp.ti 순서 — v285부터 두 자리 숫자를 이어 붙인 글), sk { 특기: [레벨(v285부터 소수 한 자리), 성장성] }, pt 밴드 파트,
//          so 환생한 영혼(처음 사람이 될 때 정한다 — 0이면 아님), ap 마지막으로 최종에 오른 달, ac 그때 지원한 회사 이름,
//          ag 연습생으로 데려간 기획사 id (v285 — 있으면 오디션에 지원하지 않는다), am 그 기획사에 들어간 달,
//          sa 연습을 시작한 나이 (v294 — 없으면 10살. 연습량은 재능 '성실성'으로), m 나라 (v298 — 'jp' · 'us', 한국은 없음),
//          wp 형편 백분위 0~99 (v300 — 예전 wl 0~2 대신, tpWl), k에 다른 꿈 (v300 — TP_OD: 배우 · 모델 · 댄서 · 작곡 · 연주 · 방송 · 그림 · 사업 · 외국어 · 그 밖), sk에 학업 study (v300 — tpStudyY) }
//   s.tp: { ti 재능 순서, L 기록, t0 풀을 만든 달, mt 지망생의 한 달을 마친 달, su 풀을 떠난 지망생의 영혼 (한 영혼은 한 사람만 — person.js soulMaybe), v 기록 형식 (v285: 2 · v286: 3 — 아이돌 지망생 재능을 올린 뒤 · v294: 4 — 새 세대 · v296: 5 — 밴드 지망생 연습 보강을 따라잡은 뒤 · v297: 6 — 버츄얼 지망생 연습 보강을 따라잡은 뒤 · v298: 7 — 일본 · 미국 지망생 · 해외 기획사 연습생을 채운 뒤 · v300: 8 — 다른 꿈 아이 · 형편 백분위 · 학업을 채운 뒤), bu 밴드 보강 따라잡기를 한 표시 (v296 — 풀 v5로 올리는 동안만. v297: vu 버츄얼 보강 따라잡기 — 풀 v6으로 올리는 동안만), 도중에 멈춰도 두 번 하지 않게),
//          ky 그해 아이가 들어온 해 (v294), kh 마친 반년 자라기 (v301 — 해 × 2 + 0 5월 · 1 11월, tpKidsH), c 아이 번호 차례 (v294 — 'p' + 36진수. 무작위 번호는 해마다 600명씩 200년이면 겹친다 — 예전 무작위 번호는 7글자라 겹치지 않는다),
//          at 기획사마다 트레이너 { 기획사 id: { 분야: [세계 사람 번호, …] } } (v295 — 트레이너는 세계의 사람이다, tpTrMonth. v296: 분야마다 번호 목록 — 연습생 출신 막내 트레이너, v295 저장은 번호 하나) }
const TP = {
  // v294 (14-2 새 세대): 정원(예전 n — 아이돌 300 · 밴드 80 · 버츄얼 60) 대신 해마다 그해 10살(kid.a)이 되는 가수 지망 아이가 kid.n명 들어온다. 아이돌 · 밴드 · 버츄얼 몫(kid.w)은 예전 정원 비율, 성별 반반
  //   사용자: (새로 들어오는 아이 가운데 가수를 꿈꾸는 비율을 묻자) "추천대로 해" — 3,000명의 20%. 다른 꿈을 가진 아이(80%)는 14-3에서 학교와 함께 ("그렇게 해")
  kid: { n: 600, a: 10, w: { idol: 300, band: 80, vt: 60 } },
  // 지원하는 나이 — 그 나이를 넘기면 떠난다 (그 전에는 아이로 풀에 있으면서 자란다)
  age: { idol: [12, 19], band: [15, 24], vt: [16, 25] },
  // 그 일에 맞는 재능 (오디션 지원자는 이 재능이 조금 더 있다 — 예전 coCand와 같다)
  boost: { idol: ['music', 'voice', 'rhythm', 'looks', 'star', 'athletic'], band: ['music', 'rhythm', 'hands', 'star'], vt: ['voice', 'humor', 'express', 'star', 'music'] },
  // tb: 새 지망생의 그 일에 맞는 재능(boost)에 더 얹는 만큼 (모두에게 같게)
  //   v286: 아이돌 8 — 내 동기 · 데뷔조가 풀 사람이 되면서 만들 때 재능을 올려 주던 것이 없어져(예전에는 음감 · 목소리 · 리듬감 · 외모를 8~22, 마지막 한 자리는 외모 · 스타성) 내 그룹 스타성이 낮아지고 음악방송 1위 · 차트 1위가 줄어서, 풀 쪽을 올린다
  //   사용자: (아이돌 성적을 예전만큼 맞출 방법을 재 보이자) "아이돌 풀 자체의 재능을 조금만 올려줘"
  //   봇에서 잰 것 (데뷔한 아이돌 인생 — 20인생 묶음 24개씩, 묶음 단위로 비교): 음악방송 1위 v285 9.5 · 올리기 전 8.4 · 4 9.3 · 6 9.0 · 8 11.8번, 한 번이라도 40.7 · 35.0 · 38.0 · 34.5 · 41.5%, 차트 1위 12.8 · 6.8 · 8.4 · 9.4 · 11.0%, 데뷔할 때 스타성(소형 · 중형) 53.6 · 55.8 / 47.4 · 51.7 / 50.4 · 56.3 / 52.0 · 57.4 / 54.5 · 59.5 — 1위 비율 · 차트 1위가 v285에 가장 가까운 8 (사용자: "+8로 ㄱㄱ")
  //   업계 신인 실력은 그대로 두려고 dz를 옮겼다 (아래). 내 회사 오디션 지원자는 오른다 — 최종 다섯 가운데 잘하는 둘(회사 크기 1 · 2 · 3, 헤드헌터 없음) 61.7 · 72.5 · 81.2 → 69.6 · 80.7 · 88.7. 기획사 첫 성공은 PC에서 다시 잰다
  tb: { idol: 8 },
  // 지망생 실력을 볼 때 보는 특기 (밴드는 자기 파트와 보컬 가운데 잘하는 하나, 다른 쪽은 잘하는 두 개 — 환생 · 피아노처럼 그 일과 상관없는 특기는 보지 않는다)
  sk: { idol: ['vocal', 'dance', 'rap'], vt: ['variety', 'vocal', 'game', 'acting', 'dance'] },
  // quit: 달마다 꿈을 접는 확률 · cd: 다시 지원할 수 있는 달 수 (v295: 기획사 연습생이 달마다 자라던 빠르기 gr은 없앴다 — 그 회사 트레이너 · 연습실로, tpAgGrow)
  // v294: 회사 밖 아이 · 지망생은 내가 연습할 때와 같은 식(wGrow)으로 자란다 — kt: 연습 시간 (학교에 다녀서 회사 연습생의 절반 — 14-11 밸런스 손잡이)
  //   dg: 연습량은 재능 '성실성'만큼 dg[0] + dg[1] × (성실성/100)² — 동기 · 멤버가 혼자 연습하는 몫(music.js mateSelfM)과 같은 꼴로 갈수록 가파르게, 성실성 45(재능 평균)면 1.1
  //   (켄고 검수: 처음에는 숨은 '성실함'을 따로 뽑아서, 같은 사람이 풀에 있을 때와 동기 · 멤버가 된 뒤의 연습량이 어긋났다)
  //   wl: 형편 몫 (0 어려움 — 혼자 · 1 보통 — 일반 학원 · 2 넉넉 — 명문 학원, LES_LV 배율 · 상한 그대로) · late: 늦깎이 몫과 연습을 시작하는 나이 (그 전에는 자라지 않는다)
  quit: 0.004, kt: 0.5, dg: [0.8, 1.45], wl: [0.25, 0.55, 0.2], late: [0.15, 13, 16],
  // mix: 새 지망생이 작은 회사급 · 중간 회사급 · 큰 회사급일 몫 (밴드 · 버츄얼은 v284 그대로)
  //   v285: 이름을 '평범 · 꽤 잘함 · 아주 뛰어남'에서 바꿨다 — 큰 회사급이 셋에 하나라 '아주 뛰어남'은 맞지 않는다 (사용자: "이름만 고치고")
  //   v285: 아이돌은 0.5 · 0.3 · 0.2 → 0.3 · 0.38 · 0.32 — 다른 기획사가 좋은 지망생을 먼저 데려가므로 (tpAgTake) 내 회사 오디션에 오는 지망생 수준을 v284에 맞춘다
  //   봇에서 잰 것 (최종 5명 가운데 잘하는 2명의 수준 — 소형 · 중형 · 대형, 헤드헌터 없음): v284 60.7 · 72.9 · 86.7 / v285 예전 몫 58.9 · 68.7 · 77.2 / 지금 몫 61.4 · 72.1 · 80.4
  //   v294: 새 아이는 이 수준을 그 일에 맞는 재능 덤에만 쓴다 (예전 레벨 · 한계 덤은 없다 — 실력은 자라며 생긴다)
  mix: { idol: [0, 0.3, 0.38, 0.32], band: [0, 0.5, 0.3, 0.2], vt: [0, 0.5, 0.3, 0.2] },
  // app: 그 크기의 회사에 지원하는 문턱 (지망생 수준이 이보다 높으면 잘 안 온다 — as 기울기, 큰 회사에는 다 온다) · ah: 헤드헌터 · 내 눈이 그런 사람을 데려오는 몫
  app: [0, -0.35, 0.9, 99], as: 2.5, ah: 0.15,
  // see: 1차에서 회사가 보는 사람 수 (최종 인원의 몇 배 — 소형 · 중형 · 대형). 헤드헌터 · 내 눈이 좋으면 더 많이 본다
  //   봇에서 맞춘 것 (기획사 1,500개): 작은 회사 지원자 문턱 -0.2 · 1.2배면 첫 성공 19.1%, -0.5 · 1배면 14.1%, 지금 값이면 17.3% (v283 17.2%)
  see: [0, 1.1, 4, 20],
  // 지망생 수준 · 최종에 올릴 사람을 고르는 눈: s 나이에 비한 실력 · t 그 일에 맞는 재능(te — 헤드헌터 · 내 눈만큼 더) · p 성장성(pe — 헤드헌터 · 내 눈만큼 더) · nz 잘못 보는 정도
  w: { s: 1, t: 0.7, te: 1, p: 0.6, pe: 1.5, nz: 0.5 },
  // me: 내 회사 오디션에서 app · see · ah 대신 쓰는 값 (없으면 위 값 — see는 위 값 그대로). 이 값이 있으면 지원자가 최종 인원보다 적을 때 수준이 낮은 지망생부터 채운다 (tpPick)
  //   v287: 아이돌 지망생 재능을 올린 만큼(tb) 내 회사 지원자도 좋아져 기획사 첫 성공이 v284 18.8% → v286 38.7%가 됐다 (재능을 올리지 않은 v286은 21.1%). 사용자: (맞출까 묻자) "맞추고 공개"
  //   잘하는 지망생은 이름 있는 업계 기획사부터 가고 내 회사에는 덜 온다 · 헤드헌터가 데려오는 몫도 그만큼 작다 (업계 기획사 · 내 동기 · 밴드 · 버츄얼은 그대로)
  //   봇에서 잰 것 (최종 다섯 가운데 잘하는 둘의 보이는 실력 — 회사 크기 1 · 2 · 3 × 헤드헌터 0 · 50 · 90): v284 63.6 · 60.1 · 63.9 / 68.6 · 67.2 · 70.4 / 73.8 · 78.5 · 79.7,
  //     v286 68.5 · 66.5 / 74.1 · 74.9 / 85.9 · 84.5 (헤드헌터 90은 안 잼), 지금 63.0 · 62.0 · 66.7 / 69.4 · 67.9 · 71.8 / 75.5 · 74.9 · 76.5. 기획사 첫 성공 18.1% (1,500개)
  //     작은 회사 문턱(채우기와 함께) -2.5 · -1.5 · -1.0 · -0.6에서 헤드헌터 0일 때 63.0 · 66.1 · 66.9 · 68.6. 채우기 전에는 작은 회사 · 헤드헌터 없음 · 성별을 정한 오디션의 최종이 평균 1.2명 · 31%가 0명이었다 (켄고 검수)
  me: { idol: { app: [0, -2.5, -0.8, 0.3], ah: 0.03 } },
  // ── v285: 2단계 — 다른 기획사도 데려가고, 업계 신인은 여기서 데뷔한다 ──
  // tr: 음악 기획사(AGENCIES — music, v298부터 일본 · 미국도 — 그 나라 지망생만) 한 곳이 성별마다 두는 아이돌 연습생 자리 (소형 · 중형 · 대형). 자리가 비면 달마다 ag 확률로 오디션을 열어 한 번에 성별마다 tn명까지 채운다
  // te: 그 기획사가 지망생을 보는 눈 (내 회사의 헤드헌터 · 내 눈과 같은 자리 — 회사가 클수록 숨은 원석을 더 알아본다)
  // tage: 회사 연습생으로 버티는 나이 (넘기면 꿈을 접고 떠난다). v295: 지망생보다 빨리 자라던 배수 cg(1.3)는 없앴다 — 그 회사 트레이너 · 연습실만큼 자란다 (tpAgGrow)
  tr: [0, 4, 5, 7], ag: 0.25, tn: 2, te: [0, 0.1, 0.25, 0.4], tage: { idol: 23, band: 27, vt: 27 },
  // ── v361: 기업 오디션 (내 회사 · 세계 기획사의 일반 아이돌 오디션)에 오는 나이 ──
  // 사용자 (2026-12-16): "기획사 입장에서 기업 오디션을 열면 대체로 교내 오디션보다 연령대가 현저히 낮은 애들이 지원하도록 해줘. 16~18세는 어차피 다 교내에서 뽑으면 돼서" → "예고생을 1/10로 줄이고 시작"
  // aw: [이 나이부터, 교내 오디션이 열리는 실용음악 예고 학생의 몫, 그 밖 (일반고 · 방송고 · 졸업생)의 몫] — 지원할 몫과 채우기 (tpPick)에 곱한다. 처음 채우기 · 내 동기 채우기 · 교내 오디션 · 캐스팅은 그대로
  aw: [16, 0.1, 0.5],
  // ── v295: 기획사 트레이너 · 연습실 (14-2) ──
  // 사용자: (업계 기획사 트레이너 실력을 묻자) "추천대로 해" — 같은 크기의 내 회사가 뽑을 수 있는 트레이너와 같은 수준 (company.js coStaffL — 작은 곳 15~42 · 중간 27~54 · 큰 곳 39~66, 가끔 10~25 더). 14-11의 밸런스 손잡이
  // trk: 음악 기획사마다 두는 트레이너 분야 (v298부터 일본 · 미국도 — 그 나라 사람) (아이돌 연습생이 배우는 특기와 같다 — company.js coSkillsAll)
  // tra: 세계에서 트레이너로 데려올 수 있는 나이 · trt: 데려올 사람의 가르치는 실력이 회사가 찾는 실력에서 벗어나도 되는 만큼 · trr: 은퇴하는 나이와 그때부터 달마다 은퇴할 확률 (내 회사 직원과 같다 — coTrainMonth)
  //   v296: 20살부터 (예전 26살). 사용자: "트레이너들은 좀 어린 애들도 뽑을 수 있도록 해주고(보관함 문제에 잘 안 걸리도록)" — 꿈을 접은 사람은 떠난 지 10년이면 보관함으로 간다
  trk: ['vocal', 'dance', 'rap', 'variety'], tra: [20, 60], trt: 4, trx: 15 /* v388: 더 뽑는 트레이너는 회사가 찾는 실력보다 이만큼 낮아도 (막내 — tpTrAdd) */, trr: [65, 0.08],
  // ── v296: 연습생 → 트레이너 ──
  // 사용자: "전달력 등 교육에 영향을 주는 재능이 높은 애들한테는 아예 처음부터 소속사가 연습생->트레이너로 채용하는 경우도 만들어줘"
  // tt: [가르치는 재능 문턱 (교육 특기의 재능 — 전달력 · 통찰력 1 · 지능 0.6 · 성실성 0.3, person.js talFactor), 가르치는 법을 배우기 시작하는 나이, 그 한 달 연습량]
  // trj: 기획사가 분야마다 한 명인 트레이너에 더해 둘 수 있는 연습생 출신 막내 트레이너 수 (소형 · 중형 · 대형)
  tt: [55, 18, 1.5], trj: [0, 1, 1, 2],
  // deb: 데뷔할 수 있는 나이 · 회사에 들어간 지 몇 달 (아이돌 연습생만) · bag: 밴드가 데뷔할 때 기획사와 계약하고 나올 확률
  //   bag 0.75 — v284까지 업계 밴드가 소속사가 있던 몫(넷에 셋)과 같게 (0.4로 두면 소속사가 있는 업계 밴드가 69% → 53%로 줄어 차트 상대가 약해진다)
  deb: { idol: [15, 6], band: [17, 0], solo: 30 }, bag: 0.75,
  // dz (v286~v295 — 없앴다): 데뷔하는 멤버 수준을 예전 신인 실력 분포(평균 48 · 표준편차 14 · 20~96)에 얹던 눈금. v296부터 업계 신인의 실력 · 스타성은 멤버의 실제 값으로 내 쪽과 같은 식 (tpPow · tpStar)
  //   사용자: (실제 값으로 세면 업계 신인 실력이 아이돌 그룹 49 → 66 · 솔로 49 → 58로 세지고 밴드는 46 → 19가 된다고 여쭙자) "실제 값 + 밴드 연습 보강" — 업계가 세진 만큼은 14-11에서 맞춘다
  // bp: 밴드 지망생 연습 보강 [나이, 배수] — 회사 밖 밴드 지망생은 그 나이부터 합주 · 공연으로 자기 파트와 보컬을 배수만큼 더 연습한다 (tpMonth · tpGrowY · 예전 저장은 tpPracUp)
  //   밴드 지망생은 학교에 다니며 혼자 연습해서 데뷔할 때 파트 실력이 17쯤이었다 (v295 — 업계 밴드가 실제 값으로 19). 데뷔할 때 파트 45~50쯤이 되게 봇으로 맞췄다
  //   봇 (업계만 네 세계 × 30년, 데뷔한 밴드의 파트 평균): 배수 4 → 32 · 5 → 36 · 6 → 39 · 8 → 43 · 10 → 46 · 11 → 48 · 12 → 49 · 14 → 51. 11이면 47.6 (열에 한 밴드 41 아래 · 54 위), 업계 밴드 실력 50
  //   한 달 연습량은 아이 기본(tpBase — 0.55쯤)의 11배라 기획사 연습생(v493: 2.6 × 트레이너 · 연습실 — 여섯 남짓)과 비슷하다
  bp: [15, 11],
  // ── v297: 동기 · 멤버도 풀의 실제 값으로 (14-2) ──
  // vp: 버츄얼 지망생 연습 보강 [나이, 배수] — 회사 밖 버츄얼 지망생은 그 나이부터 방송 연습으로 자기 특기를 모두 배수만큼 더 연습한다 (bp와 같게 — 예전 저장은 tpPracUp)
  //   사용자: (버츄얼 지망생이 취미로만 연습해 동기로 데려오면 예전보다 훨씬 약하다고 여쭙자) "실제값+연습도 보강하고 기본적으로 연습생 기간도 길게 해서 ㄱㄱ"
  //   봇 (업계만 네 세계 × 30년, 회사가 뽑는 동기의 방송 실력 — 예능 × 0.65 + 노래 × 0.35, 회사 크기 1 · 2 · 3): 보강 없이 11.8 · 15.0 · 21.4, 배수 8 → 25.8 · 38.5 · 43.7, 11 → 28.0 · 43.9 · 52.3, 14 → 29.5 · 44.3 · 52.1
  //   예전 동기(예능 20~70 · 노래 10~60에 고르게)는 회사 크기와 상관없이 41.5쯤 — 11이면 세 크기 평균이 그만큼이고 큰 회사일수록 잘하는 사람을 데려간다 (밴드 bp와 같은 배수)
  //   나이 눈금(TP_VB.vt)을 다시 맞춘 뒤 11: 28.5 · 38.7 · 48.5 (다시 재면 31.8 · 37.4 · 49.3), 데뷔 준비 회사 트레이닝 15개월 동안 +1.8 · +1.1 · +0.9 (vidol.js VI_TR — 한계에 가까워 조금만 는다. 나는 일정 2칸에 예능 +4~5 · 노래 +3쯤)
  // bw: 밴드 동기 · 멤버 · 구인 글 지원자를 고를 때 나이 차이를 꺼리는 만큼 — 한 살 차이를 실력 몇 레벨 차이만큼으로 본다 (tpBandFit)
  //   봇 (같은 식, 찾는 수준과 고른 사람의 파트 레벨 차이 · 나이 차이): 0 → 0.3레벨 · 3.3살, 1 → 0.9 · 1.1, 2 → 1.6 · 0.7, 3 → 2.2 · 0.4 (기획사 동기 · 데뷔조 · 인디 밴드 멤버 평균)
  vp: [16, 11], bw: 2,
  // ── v298: 해외 연습생 · 트레이너 길 넓히기 (14-2) ──
  // km: 일본 · 미국 가수 지망 아이 — 해마다 그해 10살이 되는 아이 수 (꿈마다, 성별 반반). 그 나라 기획사(일본 음악 둘 · 미국 하나 · 일본 버츄얼 하나)는 그 나라 지망생만 데려간다 (기록의 m — 한국은 없음)
  //   한국 아이돌 아이 300명이 한국 음악 기획사 연습생 자리 106개를 채우는 몫과 같게 (일본 24자리 → 70명 · 미국 14자리 → 40명) — v344에 한국 자리가 212개가 되어 한 자리에 한국 1.4명쯤 · 일본 · 미국 2.9명쯤으로 어긋났다 (14-11에서 맞춘다), 버츄얼은 한국 9곳 60명의 한 곳 몫쯤 (10명). 해외 기획사는 밴드 연습생을 뽑지 않아 밴드 지망생은 없다
  //   해외 연습생은 업계에 데뷔하지 않는다 (업계 목록은 한국만 — npcAgs). 내가 그 회사에 가면 동기 · 데뷔조 · 버츄얼 동기가 된다
  km: { jp: { idol: 70, vt: 10 }, us: { idol: 40 } },
  // bc: 곡도 쓰는 밴드 지망생 (그 아이가 처음 연습을 시작할 때 정한다 — 작곡도 파트 · 보컬처럼 자란다). 기타 · 키보드를 치며 노래도 하는 아이 [1] · 그 밖 [0]
  //   켄고 검수: 풀이 작곡을 몰라, 레이블 영입 후보가 실제 값이 되자 싱어송라이터가 곡을 못 썼다 (예전 눈금 — 싱어송라이터는 늘 · 밴드 멤버 35%). 싱어송라이터는 곡을 쓰는 지망생 가운데서 나온다 (npcIndie)
  bc: [0.3, 0.8],
  // tw: 꿈을 접은 사람 가운데 가르칠 만한 사람 — 가르치는 재능이 트레이너감(tt[0])만큼 있고 트레이너 분야 특기가 tw 이상이면, 떠난 지 몇 해가 지나도 보관함에 가지 않고 (v299 — 아니면 W_ARC_Q년) 트레이너가 될 수 있는 나이(tra)까지 남는다 (wArc · wTeach)
  // ti: 그 가운데 학원 · 레슨 강사로 일하기 시작할 확률 · 그만둘 확률 (해마다 — wInst). 강사는 일하는 동안 교육과 그 분야 특기가 기획사 트레이너가 일하며 느는 만큼(company.js CO_ST_GROW) 는다
  //   사용자 (2026-12-07 — 꿈을 접은 지망생 · 연습생도 트레이너가 되는지 여쭙자): "v298에서 넓히기". 숫자는 봇으로 재서 정한다 (세계-설계.md 8장 v298)
  tw: 40, ti: [0.3, 0.1],
};
// ── v300: 다른 꿈을 가진 아이 (14-3 학교 24곳) ──
// 사용자 (2026-12-08 — 다른 꿈 비율을 여쭙자 추천대로): 해마다 들어오는 아이 3,000명 가운데 가수 20%(TP.kid) · 배우 15 · 모델 5 · 댄서 3 · 작곡 · 연주 5 · 방송 10 · 웹툰 · 그림 · 애니 10 · 사업 10 · 외국어 5 · 그 밖 17% (14-11의 손잡이)
//   '그 밖'은 연예계와 상관없는 평범한 꿈을 가진 아이다 (주로 일반고 → 대학 · 직장). 사라지지 않고 세계에 남는다
//   가수 지망 아이와 같은 풀(s.tp.L)에 있고 같은 식으로 자란다 (tpKid · tpGrowY — 연습 시간 · 성실성 · 형편만큼 학원, v302: 1~3학년 학과 특기는 학교 수업도 — v307부터 학원에 더한다). 오디션에는 오지 않는다 (tpPick은 그 꿈만 본다)
//   한 해에 두 번 자란다 (v301 tpKidsH — 5월 · 11월에 지난 반년. 한 번에 2만 명이 넘어 달마다 보지 않는다. 가수 지망 아이는 예전처럼 달마다). 19살이 지나면 풀을 떠나 세계의 사람이 된다 (졸업 뒤 진로는 14-3 뒤 버전에서)
//   n: 꿈 이름 · c: 해마다 들어오는 아이 수 (성별 반반) · b: 그 꿈에 맞는 재능 (TP.boost처럼 덤을 얹는다 — 아이가 잘하는 쪽을 꿈꾼다)
//   처음 배우는 특기는 tpOdSk. 꿈마다 덤의 크기(수준 1~3)는 밴드 · 버츄얼 지망생과 같은 몫 (odMix)
const TP_OD = {
  act: { n: '배우', c: 450, b: ['express', 'verbal', 'voice', 'looks', 'star'] },
  mdl: { n: '모델', c: 150, b: ['looks', 'athletic', 'star', 'express'] },
  dnc: { n: '댄서', c: 90, b: ['athletic', 'rhythm', 'express'] },
  cmp: { n: '작곡 · 연주', c: 150, b: ['music', 'hands', 'rhythm', 'aesth', 'creative'] },
  brd: { n: '방송', c: 300, b: ['humor', 'verbal', 'express', 'aesth', 'creative'] },
  drw: { n: '웹툰 · 그림 · 애니', c: 300, b: ['aesth', 'hands', 'creative'] },
  bsn: { n: '사업', c: 300, b: ['insight', 'intel', 'verbal', 'creative'] },
  lng: { n: '외국어', c: 150, b: ['intel', 'grit', 'verbal'] },
  etc: { n: '그 밖', c: 510, b: [] },
};
TP.odMix = [0, 0.5, 0.3, 0.2];
// 다른 꿈을 가진 아이는 19살(고등학교를 마치는 나이)까지 풀에 있다 ([0]은 오디션 나이 자리 — 다른 꿈은 오디션이 없어 쓰지 않는다)
for (const k in TP_OD) TP.age[k] = [15, 19];
// v401: 배우 지망 아이는 배우 소속사 연습생이 될 수 있다 (actteam.js — 오디션에서 보는 특기 · 재능, 연습생으로 버티는 나이)
TP.sk.act = ['acting']; TP.boost.act = TP_OD.act.b; TP.tage.act = 25;
// 꿈마다 처음 배우는 특기 (레벨 · 한계는 tpKid가 정한다). 방송은 예능 · 연출(PD) · 편집 · 연기(성우) 가운데 하나가 중심
function tpOdSk(k) {
  const sk = {}, one = L => { sk[L] = 1; };
  if (k === 'act') { one('acting'); if (U.chance(0.3)) one('variety'); if (U.chance(0.2)) one('dance'); if (U.chance(0.15)) one('vocal'); }
  else if (k === 'mdl') { one('acting'); if (U.chance(0.3)) one('dance'); }
  else if (k === 'dnc') { one('dance'); if (U.chance(0.15)) one('acting'); }
  else if (k === 'cmp') { one(U.pick(['piano', 'piano', 'guitar', 'keyboard', 'drum', 'bass'])); if (U.chance(0.6)) { one('compose'); if (U.chance(0.3)) one('lyric'); } }
  else if (k === 'brd') { if (U.chance(0.6) /* v458: 0.15 → */) one('pers'); const B = ['variety', 'direct', 'edit', 'acting'], m = U.wpick(B, x => ({ variety: 4, direct: 2.5, edit: 2, acting: 1.5 })[x]); one(m); if (U.chance(0.3)) one(U.pick(B.filter(x => x !== m))); }
  else if (k === 'drw') { one('art'); if (U.chance(0.4)) one('script'); if (U.chance(0.15)) one('direct'); }
  else if (k === 'bsn') { one('biz'); if (U.chance(0.65)) one('pers'); if (U.chance(0.4)) one('en'); if (U.chance(0.2)) one('script'); }
  else if (k === 'lng') { const m = U.chance(0.6) ? 'en' : 'jp'; one(m); if (U.chance(0.3)) one(m === 'en' ? 'jp' : 'en'); }
  return sk;
}
// v300: 형편 — 백분위 wp (0~99, 클수록 넉넉 · 예전 wl 0~2 대신). 학원은 예전 몫(TP.wl — 어려움 25% · 보통 55% · 넉넉 20%)대로
//   학비가 있는 학교의 입시는 같은 백분위를 하위 30% · 중위 40% · 상위 30%로 본다 (입시 버전 — 14-3). 형편이 없는 예전 기록은 보통
function tpWl(r) {
  if (r.wp == null) return r.wl == null ? 1 : r.wl;
  return r.wp < Math.round(TP.wl[0] * 100) ? 0 : r.wp < Math.round((TP.wl[0] + TP.wl[1]) * 100) ? 1 : 2;
}
// 예전 기록 (풀 v 7 이하 — 한 번): 형편 0~2를 그 몫 안에서 고르게 백분위로
function tpWpUp(r) {
  if (r.wp != null) return;
  const c0 = Math.round(TP.wl[0] * 100), c1 = Math.round((TP.wl[0] + TP.wl[1]) * 100), w = r.wl == null ? 1 : r.wl;
  r.wp = w === 0 ? U.int(0, c0 - 1) : w === 2 ? U.int(c1, 99) : U.int(c0, c1 - 1);
  delete r.wl;
}
function tpOn(s) { return !!(s.tp && Array.isArray(s.tp.L)); }
function tpLook(r) { const L = r.g === '여' ? LOOKS_F : LOOKS_M; return typeof r.lk === 'number' ? L[r.lk % L.length] : r.lk; }
// v285: 재능은 두 자리 숫자를 이어 붙인 글로 적는다 (배열보다 한 사람에 16바이트쯤 작다 — 풀 500여 명이면 8천 바이트쯤). 99를 넘는 재능은 99로 적는다
function tpTlW(s, tal) { return s.tp.ti.map(k => String(Math.round(U.clamp(Number.isFinite(tal[k]) ? tal[k] : 45, 0, 99))).padStart(2, '0')).join(''); }
function tpTal(s, r) {
  const o = {};
  s.tp.ti.forEach((k, i) => { const v = typeof r.tl === 'string' ? r.tl.substr(i * 2, 2) : r.tl[i]; if (v !== '' && v != null) o[k] = +v; });
  for (const k of TALENT_IDS) if (o[k] == null) o[k] = 45;
  return o;
}
// v285: 읽기만 할 때 쓰는 재능 (기록마다 한 번 풀어 두고 다시 쓴다 — 저장에는 들어가지 않는다). 풀이 모든 저장에 생겨 달마다 500여 명을 보므로
//   봇에서 잰 것: 풀의 한 달(tpMonth) 2.3ms → 2.05ms
const TP_TC = new WeakMap();
function tpTalR(s, r) { const c = TP_TC.get(r); if (c && c[0] === r.tl) return c[1]; const o = tpTal(s, r); TP_TC.set(r, [r.tl, o]); return o; }
// v294: 새 아이 (풀 기록 — 그해 a세, 꿈이 k). 재능은 예전 새 지망생과 같은 분포 (수준 q는 그 일에 맞는 재능 덤에만), 첫 특기는 예전처럼 고르되 레벨 1~4, 한계는 재능대로 (rollPot)
//   wl 형편 · sa 연습을 시작하는 나이 (늦깎이). 연습량은 재능 '성실성'으로 (tpBase). a가 10보다 크면 (처음 세계 · 예전 저장) 10살부터 그 나이까지 한 해씩 빨리 자라게 한다 (tpGrowY)
// v298: m — 일본 · 미국 아이 ('jp' · 'us' — 이름은 그 나라 이름, 기록에 m. 한국은 없음)
// v298: 밴드 아이는 곡도 쓰는지 정한다 (TP.bc — 쓰면 작곡도 자란다)
// v300: 다른 꿈을 가진 아이도 (TP_OD — 그 꿈에 맞는 재능 덤 · 처음 특기 tpOdSk). 형편은 백분위 wp (tpWl), 늦깎이가 아니면 sa를 적지 않는다 (없으면 10살 — 기록을 줄이려고)
//   모든 아이가 학업을 배운다 (초등학교 1학년 7살부터 — 지난 나이는 tpStudyY로 따라잡는다)
function tpKid(s, k, g, a, m) {
  const od = TP_OD[k], B = od ? od.b : TP.boost[k], q = U.wpick([1, 2, 3], x => (od ? TP.odMix : TP.mix[k])[x]), by = calY(s) - a, tal = randTalents(), p = { tal }, sk = od ? tpOdSk(k) : {};
  for (const x of B) if (U.chance(0.35 + q * 0.12)) tal[x] = Math.min(97, tal[x] + U.int(2, 10) + (q - 1) * 5);
  if (TP.tb[k]) for (const x of TP.boost[k]) tal[x] = Math.min(97, tal[x] + TP.tb[k]);
  let pt = null;
  //   다른 꿈은 처음 특기를 위에서 정했다 (tpOdSk)
  if (!od && k === 'band') { pt = U.pick(['vocal', 'guitar', 'guitar', 'bass', 'drum', 'keyboard']); sk[pt] = 1; if (pt !== 'vocal' && U.chance(0.35)) sk.vocal = 1; if (U.chance(tpBcP(pt, sk.vocal))) sk.compose = 1; }
  else if (!od && k === 'vt') { sk.variety = 1; for (const x of U.shuffle(['vocal', 'game', 'acting']).slice(0, U.int(1, 2))) sk[x] = 1; if (U.chance(0.3)) sk.dance = 1; }
  else if (!od) { sk.vocal = 1; sk.dance = 1; if (U.chance(0.45)) sk.rap = 1; if (U.chance(0.4)) sk.variety = 1; }
  const r = { id: 'p' + (s.tp.c = (s.tp.c || 0) + 1).toString(36), k, g, by, n: m === 'jp' ? genJpName(g) : m === 'us' ? genUsName(g) : genName(g, by, true), lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: tpTlW(s, tal), sk: {},
    wp: U.int(0, 99) };
  if (U.chance(TP.late[0])) r.sa = U.int(TP.late[1], TP.late[2]);
  const wl = tpWl(r);
  for (const x in sk) { const l = U.int(1, 2 + wl); r.sk[x] = [l, Math.round(U.clamp(Math.max(l + 4, rollPot(p, x)), 1, 100))]; }
  if (pt) r.pt = pt;
  if (m) r.m = m;
  s.tp.L.push(r);
  //   v301: 반년마다 자라는 것(다른 꿈의 특기 · 학업 — tpKidsH)은 풀이 이미 자란 반년까지만 따라잡는다 (tpKhN — 남은 반년은 그달이 오면 자란다). 가수 지망 아이의 특기는 지난해까지 (그 뒤로 달마다)
  if (od) for (let y = TP.kid.a; y <= a; y++) { const n = tpKhN(s, r, y); if (n) tpGrowY(s, r, y, n); }
  else for (let y = TP.kid.a; y < a; y++) tpGrowY(s, r, y);
  for (let y = TP_ST[0]; y <= a; y++) { const n = tpKhN(s, r, y); if (n) tpStudyY(s, r, y, null, n); }
  return r;
}
// v300: 학업 — 학교에 다니는 나이(초등학교 1학년 7살 ~ 고등학교 3학년 18살)에 학교 수업 + 스스로 공부, 형편만큼 학원 (v302: tpLesS — 금융경영과 1~3학년은 학교 수업도, v307부터 학원에 더한다)
//   학교 수업은 내가 학교에서 저절로 배우는 만큼 (game.js tick — 한 달 0.25), 스스로 공부는 꿈의 특기를 연습하는 만큼 (연습 시간 × 성실성 — tpBase. 나는 19살 전 일정 첫 칸이 '공부' — game.js defaultAct)
//   봇 (처음 세계 — 18살 평균, 형편 어려움 · 보통 · 넉넉): 학교 수업만이면 6.2 · 8.7 · 10.7이라 게임이 보는 또래 수준(events.js peerLv — 18살 24)에 한참 모자랐다
//   모든 아이 (가수 지망 · 다른 꿈 · 기획사 연습생 · 일본 · 미국 아이도). 한 해를 반년씩 두 번에 (tpGrowY와 같게). 처음 배울 때 1레벨, 한계는 재능대로 (rollPot)
//   TP_ST: [시작 나이, 끝 나이, 학교 수업 한 달 양]
//   tal: 세계의 사람이면 그 사람의 재능 (wTalR — 데뷔한 10대 가수, wSingY. 없으면 풀 기록의 재능) · n: 반년 몇 번 (없으면 두 번 — 한 해)
const TP_ST = [7, 18, 0.25];
function tpStudyY(s, r, a, tal, n, f) {
  if (a < TP_ST[0] || a > TP_ST[1]) return;
  const p = { tal: tal || tpTalR(s, r), by: calY(s) - a, kd: r.kd }, b = (TP_ST[2] * ttStQ(s, r.hs) /* v426: 시간표의 보통 과목 */ + tpBase(p.tal)) * 6 * (f == null ? 1 : f);
  const v = r.sk.study || (r.sk.study = [1, Math.max(1, rollPot(p, 'study'))]);
  for (let h = 0; h < (n || 2); h++) wGrow(s, v, 'study', b, tpLesS(s, r, 'study', v), p);
}
// v301: 다른 꿈의 특기 · 학업은 한 해에 두 번 자란다 — 5월(calM 4)과 11월(calM 10)에 지난 반년을 그해 나이로 (tpKidsH). 11월 입시(school.js) 때 그달까지 자란 값이 되게
//   (켄고 검수 v300: 1월에 지난 한 해를 한꺼번에 받아서, 가을에는 달마다 자라는 가수 지망 아이보다 최대 11달 늦은 값이었다. 반년씩 나눠도 한 해에 드는 시간은 같다)
//   s.tp.kh: 마친 반년 (해 × 2 + 0 5월 · 1 11월). 없으면 (v300 저장 · 예전 저장) 풀의 해(ky)의 지난해까지 마친 것으로 본다 (v300은 1월에 지난해를 자랐다)
//   v300의 tpLag(해 바뀜을 아직 안 한 해 — 켄고 검수)는 이것으로 바뀌었다: 아이를 채우거나(tpKid) 학업을 따라잡을 때(tpUp) 마친 반년까지만 하고, 남은 반년은 그달이 오면 자란다
function tpKh(s) { return s.tp.kh != null ? s.tp.kh : ((s.tp.ky != null ? s.tp.ky : calY(s)) - 1) * 2 + 1; }
// 이달까지 와 있어야 하는 반년 (5월이 지났으면 그해 첫 반년 · 11월이 지났으면 둘 다)
function tpKhT(s) { const y = calY(s), m = calM(s); return m >= 10 ? y * 2 + 1 : m >= 4 ? y * 2 : (y - 1) * 2 + 1; }
// 그 사람이 그 나이(그해)에 이미 자랐어야 하는 반년 수 (따라잡을 때 — 0 · 1 · 2)
function tpKhN(s, r, a) { const k = tpKh(s), Y = r.by + a, yk = Math.floor(k / 2); return Y < yk ? 2 : Y === yk ? k % 2 + 1 : 0; }
// 반년 자라기 (그해 Y의 나이로): 다른 꿈을 가진 아이는 그 꿈의 특기 (tpGrowY — 가수 지망 아이는 예전처럼 달마다 tpMonth에서), 학교에 다니는 나이의 아이는 모두 학업 (tpStudyY)
//   '그 밖'의 꿈을 가진 아이(꿈을 접은 가수 지망 아이도 — tpOdTurn)는 학업만 (v302: 특성화고 · 예고 등 1~3학년이면 학과 수업도 — schLesson)
//   업계에서 활동하는 10대 가수(풀에서 데뷔한 세계의 사람 — wSingY와 같은 사람)의 학업도 같은 반년에 (켄고 검수: 1월에 지난 한 해를 받아서, 그해 데뷔하기 전 풀에서 받은 반년과 겹쳤다)
function tpKidsH(s, Y) {
  const kh = s.tp.kh, z = tcKhE(kh);
  TT_HF = true; try { // v426: 앞 학기와 이번 학기를 석 달씩 (schtt.js ttQ)
  for (const r of s.tp.L) {
    //   v412: 선생님의 도움 · 슬럼프 (stuev.js tcGwH — 그 반년의 평균) · 도중에 꿈을 바꿨으면 바꾼 뒤 달만 (qt)
    const a = Y - r.by, gw = tcGwH(r, kh), od = TP_OD[r.k] && r.k !== 'etc';
    if (od) { tpGrowY(s, r, a, 1, r.qt != null ? tcGwH(r, kh, r.qt) : gw); if (r.qt != null && z >= r.qt) delete r.qt; }
    tpStudyY(s, r, a, null, 1, gw);
    //   v302: 학교 수업 시간 (학과 특기가 없으면 첫 특기를 배우기 시작하고, '그 밖' 학생은 수업만큼 연습 — school.js schLesson)
    if (r.hs && typeof schLesson === 'function') schLesson(s, r, a, gw);
    if (r.tc) tcWinCut(r, kh);
  }
  if (wOn(s)) for (const id in s.w.P) { const r = s.w.P[id], a = Y - r.by; if (r.tm && r.sk && r.sk.study && r.st !== 2 && wLive(s, id) && a >= TP_ST[0] && a <= TP_ST[1]) tpStudyY(s, r, a, wTalR(s, r), 1); }
  if (typeof schPLes === 'function') schPLes(s, Y); // v446: 풀 밖의 학생 (schpa.js)
  } finally { TT_HF = false; }
}
// v300: 학교에 다닐 나이(19살까지)의 한국 아이가 가수의 꿈을 접으면 풀을 떠나지 않고 '그 밖'의 꿈을 가진 아이가 된다 (학교에 계속 다닌다 — 예전에는 바로 세계의 사람이 됐다)
//   기획사 연습생이었으면 회사를 나온다 (그 자리는 비어 다른 지망생이 들어간다). 그 꿈의 특기는 그때 값 그대로 남고 더 연습하지 않는다 (tpKidsH)
//   v302: 1~3학년이면 학과 특기 하나는 학교 수업 시간만큼 는다 (school.js schLesson — 접은 달 qt(해 × 12 + 달)부터. 접기 전 달은 꿈의 특기로 연습했다)
function tpOdTurn(s, r) { if (typeof schFail === 'function') schFail(s, r); if (r.kd && kidTurn(s, r)) return; /* v463: 다른 꿈으로 (kid.js) */ const k0 = r.k; const x = r.ret && s.people[r.id]; if (x && x.alive !== false && !x.co && !x.coT && x.job === '연습생') { x.job = '전 연습생'; delete x.wjb; } tpOdOut(s, r); r.k = 'etc'; if (r.kd && s.people[r.id]) kidTold(s, s.people[r.id], 'etc', k0); /* v463 */ } // v389: 돌아온 진짜 사람 (플레이어 회사의 연습생이었던 아이)은 '전 연습생'으로 (tpLeave와 같게)
// v412: 가수 꿈을 정리하는 부분만 (선생님의 권유로 꿈을 바꿀 때도 — stuev.js tcDream) · 회사를 나온다
function tpOdOut(s, r) { tpAgOut(r); delete r.ap; delete r.ac; r.qt = calY(s) * 12 + calM(s); }
function tpAgOut(r) { delete r.ag; delete r.am; cuDel(r); tqClr(r); }
// v294: 한 달 연습 — 내가 연습할 때와 같은 식 (person.js practice: 0.18 × base × mult × 재능 빠르기 × 나이 배율 × (1 − 레벨/한계)^1.1). 레벨은 소수 한 자리 (tpR1)
//   v: [레벨, 한계] · p: { tal, by } — 나이 배율은 p.by로 본다 (지난 나이를 빨리 돌릴 때는 by를 그 나이에 맞춰 넘긴다)
function wGrow(s, v, k, base, mult, p) {
  const dim = Math.pow(Math.max(0, 1 - v[0] / Math.max(1, v[1])), 1.1);
  const nv = Math.min(Math.max(v[0], v[1]), v[0] + 0.18 * base * mult * skillSpeed(p, k) * ageMult(s, p, k) * dim); v[0] = p.kd ? nv /* v463: 자녀는 사람 기록과 같은 값이라 반올림하지 않는다 */ : tpR1(nv);
}
// 회사 밖 아이 · 지망생의 한 달 연습량(연습 시간 × 성실성 곡선 — tal은 그 사람의 재능)과 학원 배율 (형편 — 학원 상한 레벨을 넘은 특기는 1). 예전 기록(형편이 없는 사람)은 보통으로 본다
function tpBase(tal) { const g = U.clamp((tal.grit != null ? tal.grit : 45) / 100, 0, 1); return TP.kt * (TP.dg[0] + TP.dg[1] * g * g); }
function tpLesM(r, v) { if (r.kd === 1) return 1; /* v463: 플레이어의 자녀는 플레이어가 보낸 학원만 (family.js) */ const L = LES_LV[tpWl(r)]; return L && v[0] < L.max ? L.mult : 1; }
// v302: 지금 자라는 반년 · 달에는 학교 실기 수업도 (school.js schLesM — 학원 배율 + 학교 수업 시간, v307 (전에는 큰 쪽), 1~3학년 학과 특기만). 지난해를 따라잡는 아이(새로 만든 아이 · 예전 저장)는 아직 학교 기록이 없어 학원만
function tpLesS(s, r, k, v, m) { return typeof schLesM === 'function' ? schLesM(s, r, k, v, m) : tpLesM(r, v); }
// 지난 한 해 (그해 a세)를 빨리 자라게 한다 — 열두 달을 반년씩 두 번에 (한계에 가까워지는 만큼을 반영)
// v300: 학업은 따로 (tpStudyY — 학교에서 배운다), 교육(가르치는 법)도 혼자 배우지 않는다 (tpMonth와 같게)
// v301: n — 반년 몇 번 (없으면 두 번 — 한 해)
function tpGrowY(s, r, a, n, f) {
  if (a < (r.sa || TP.kid.a)) return;
  const p = { tal: tpTalR(s, r), by: calY(s) - a, kd: r.kd }, b = tpBase(p.tal) * 6 * (f == null ? 1 : f); // f: v412 그 반년의 빠르기
  const ag = r.ag ? tpAgKs(r) : []; // v401: 배우 연습생의 연기는 달마다 회사에서 (tpAgGrow)
  for (const k in r.sk) { if (k === 'study' || k === 'edu' || ag.includes(k) || r.sk[k][2] /* v426: 수업으로만 배운 특기 */) continue; const v = r.sk[k], m = tpPracM(r, k, a); for (let h = 0; h < (n || 2); h++) wGrow(s, v, k, b * m, tpLesS(s, r, k, v, m), p); }
}
// v296: 밴드 지망생 연습 보강 (TP.bp) — 그 나이부터 자기 파트와 보컬은 배수만큼 더 연습한다
// v297: 버츄얼 지망생 연습 보강 (TP.vp) — 그 나이부터 가진 방송 특기(TP.sk.vt)를 모두 배수만큼 더 연습한다 (환생 · 짝으로 생긴 다른 특기는 아니다 — 켄고 검수). 기획사 연습생은 보강하지 않는다 (회사에서 배운다 — tpAgGrow)
function tpPracP(r) { return r.ag ? null : r.k === 'band' ? TP.bp : r.k === 'vt' ? TP.vp : null; }
// v298: 곡을 쓰는 밴드 지망생은 작곡도 (tpBandK — TP.bc)
function tpPracK(r) { return r.k === 'band' ? tpBandK(r) : TP.sk.vt.filter(k => r.sk[k]); }
function tpPracM(r, k, a) { const P = tpPracP(r); return P && a >= P[0] && tpPracK(r).includes(k) ? P[1] : 1; }
// v296: 예전 저장(풀 v 4 이하)의 밴드 지망생은 한 번, 보강 나이부터 더 연습했을 만큼을 따라잡는다 (더한 몫만 — 지난해까지는 해마다 반년씩 두 번 tpGrowY와 같게, 올해 지난 달은 한 달씩 tpMonth와 같게)
//   파트가 보컬이면 보컬은 한 번만 (켄고 검수 — 두 번 따라잡아 보컬이 10~15쯤 높아졌다)
// v297: 꿈(kind)마다 — 버츄얼 지망생은 풀 v 5 이하에서 한 번 (tpUp)
function tpPracUp(s, kind) {
  const y = calY(s), c = calM(s) + (s.tp.mt === s.t ? 1 : 0);
  for (const r of s.tp.L) {
    if (r.k !== kind || r.ag) continue;
    const P = tpPracP(r), tal = tpTalR(s, r), a0 = Math.max(P[0], r.sa || TP.kid.a), V = tpPracK(r).map(k => [k, k && r.sk[k]]).filter(x => x[1]);
    for (let a = a0; a < y - r.by; a++) {
      const p = { tal, by: y - a }, b = tpBase(tal) * 6 * (P[1] - 1);
      for (const [k, v] of V) for (let h = 0; h < 2; h++) wGrow(s, v, k, b, tpLesM(r, v), p);
    }
    if (y - r.by >= a0) for (const [k, v] of V) for (let m = 0; m < c; m++) wGrow(s, v, k, tpBase(tal) * (P[1] - 1), tpLesM(r, v), { tal, by: r.by });
  }
}
// v294: 한 해에 들어오는 그 꿈의 아이 (성별 하나) · 나이마다 있어야 할 아이 · 지망생 수 (해마다 들어오는 수에서 달마다 꿈을 접는 몫을 빼며)
//   모자라면 그 나이로 만든다 (처음 세계 · 예전 저장 — 정원 대신). 기획사 연습생도 센다 (같은 해에 태어난 사람들). 데뷔해 떠난 사람은 세지 않아 조금 넉넉하다
// v298: m — 일본 · 미국 아이 (TP.km). tpMk: 나라마다 [나라 ('' 한국), 꿈들]
// v300: 다른 꿈을 가진 아이도 (한국만 — TP_OD. 일본 · 미국은 가수 지망 아이만)
function tpKidN(k, m) { if (m) return (TP.km[m][k] || 0) / 2; if (TP_OD[k]) return TP_OD[k].c / 2; const W = TP.kid.w; let t = 0; for (const x in W) t += W[x]; return TP.kid.n * W[k] / t / 2; }
function tpMk() { return [['', Object.keys(TP.kid.w).concat(Object.keys(TP_OD))]].concat(Object.keys(TP.km).map(m => [m, Object.keys(TP.km[m])])); }
// v298: ov — 일본 · 미국만 (예전 저장에 해외 지망생을 채울 때 — 한국은 이미 차 있고, 모자란 몫을 확률로 반올림해 한 명씩 더 생기지 않게)
// v300: ov 'od' — 다른 꿈을 가진 한국 아이만 (예전 저장 — 가수 지망 아이는 이미 차 있다). 다른 꿈은 꿈을 접지 않아 (tpMonth) 나이마다 같은 수
//   켄고 검수: 돌아가는 세계의 '그 밖'에는 꿈을 접은 한국 가수 지망 아이(tpOdTurn)가 더해진다 — 새로 채울 때도 그 나이까지 꿈을 접었을 몫(가수 지망 아이 수 × 그만뒀을 확률)만큼 더 (tpOdX)
//     예전 저장('od')은 더하지 않는다 — 그동안 꿈을 접은 아이가 이미 세계의 사람(꿈을 접은 사람)으로 있다
//   다른 꿈은 반올림으로 정한다 (다시 채워도 같은 수 — 확률로 반올림하면 다시 할 때마다 한 명씩 더 생길 수 있다)
function tpOdX(k, m, a) { if (k !== 'etc' || m) return 0; let n = 0; for (const x in TP.kid.w) n += tpKidN(x, null); return n * (1 - Math.pow(1 - TP.quit, 12 * (a - TP.kid.a))); }
function tpTopUp(s, ov) {
  const y = calY(s), C = {}, want = (m, k) => ov === 'od' ? !m && !!TP_OD[k] : ov ? !!m : true;
  for (const r of s.tp.L) { const key = (r.m || '') + r.k + r.g + (y - r.by); C[key] = (C[key] || 0) + 1; }
  for (const [m, K] of tpMk()) for (const k of K) if (want(m, k)) for (const g of ['여', '남']) for (let a = TP.kid.a; a <= TP.age[k][1]; a++) {
    const x = tpKidN(k, m) * (TP_OD[k] ? 1 : Math.pow(1 - TP.quit, 12 * (a - TP.kid.a))) + (ov === 'od' ? 0 : tpOdX(k, m, a)), need = TP_OD[k] ? Math.round(x) : Math.floor(x + U.fl(0, 1));
    for (let i = C[m + k + g + a] || 0; i < need; i++) tpKid(s, k, g, a, m || null);
  }
}
// v285: 처음 만들 때 기획사마다 연습생 자리를 채워 둔다 (들어간 달은 지난 2년 반 사이에 고르게). 그만큼 빈 지망생 자리를 다시 채운다
// v294: 나이마다 아이 · 지망생을 채운 뒤 (tpTopUp) 기획사마다 연습생 자리를 채운다
// v300: 풀 형식 8 — 다른 꿈을 가진 아이 · 형편 백분위 · 학업
function tpInit(s) {
  s.tp = { ti: TALENT_IDS.slice(), L: [], t0: s.t, v: 8, ky: calY(s), kh: tpKhT(s) };
  tpTopUp(s);
  for (const a of tpAgs(s)) tpAgTake(s, a, true);
}
// v285: 예전 저장(v284에 풀이 생긴 저장) — 불러올 때 한 번: 기획사 연습생 자리를 채우고, 레벨을 소수 한 자리로 · 재능을 짧은 글로 줄인다
// v286: 예전 저장의 풀(v285까지 — v 2 이하)은 불러올 때 한 번, 아이돌 지망생 · 기획사 연습생의 그 일에 맞는 재능에 TP.tb만큼 얹는다 (새 지망생과 같게 — 새로 채우는 아이 · 지망생은 tpKid가 이미 얹으므로 그 전에)
//   내 회사 오디션 최종에서 이미 본 사람(r.ap)은 본 그대로 둔다 (다시 지원해 왔을 때 재능이 달라 보이지 않게)
// v294: 예전 저장의 풀(v 3 이하 — 정원제)은 불러올 때 한 번, 나이마다 모자란 아이 · 지망생을 채운다 (tpTopUp — 정원보다 훨씬 많아진다). 있던 사람은 그대로 (형편 · 시작 나이는 보통으로 본다)
//   v는 단계마다 올린다: 재능 얹기(두 번 얹지 않게 — 그 일 앞에서 3)와 아이 채우기(다 채운 뒤에 4). 채우기가 도중에 멈추면 다음 달(tpMonth) · 다음에 열 때 다시 한다
//   (켄고 검수: 예전에는 달마다 빈자리를 채우는 길이 메워 줬는데, v294에는 그 길이 없다. 채우기는 모자란 만큼만이라 다시 해도 된다)
// v297: 풀 v 5 이하는 버츄얼 지망생 연습 보강을 한 번 따라잡는다 (밴드는 v 4 이하만 — v296에 이미 따라잡았다)
// v298: 풀 v 6 이하는 일본 · 미국 지망생을 나이마다 채우고 (tpTopUp — 한국은 이미 차 있다), 그 나라 기획사가 연습생 자리를 채우고 트레이너를 데려온다 (tpOverseas)
//   밴드 지망생 · 업계 밴드 · 싱어송라이터 멤버는 곡을 쓰는지 정해 따라잡는다 (tpCompUp · wCompUp — 이 단계 앞에 있던 지망생만. 위에서 새로 채운 아이는 tpKid가 정했다)
// v300: 풀 v 7 이하는 형편을 백분위로 바꾸고 (tpWpUp — 같은 몫 안에서 고르게), 학교에 다닌 나이만큼 학업을 따라잡고 (tpStudyY), 다른 꿈을 가진 아이를 나이마다 채운다 (tpTopUp 'od')
//   셋 다 다시 해도 된다 (형편 · 학업이 있는 기록은 건너뛰고, 채우기는 모자란 만큼만) — 도중에 멈추면 다음 달 · 다음에 열 때 이어서 한다
function tpUp(s) {
  if (!tpOn(s) || s.tp.v >= 8) return;
  //   v301 (켄고 검수): 반년 자라기의 표시가 없으면 이달까지로 적고 시작한다 — 예전 풀(v 7 이하)은 학업 · 다른 꿈 아이가 아예 없어서 이달까지 채워도 두 번 자라지 않는다
  //     (불러오는 자리에서 학생을 채울 때(migrate → schEnsure → schFill) 그해 반년이 빠진 값으로 뽑지 않게)
  if (s.tp.kh == null) s.tp.kh = tpKhT(s);
  //   학업이 있는 아이는 v300 뒤 코드가 만든 아이다 (해 바뀜 tpCohort가 고치기보다 먼저 돌아 들어온 그해 10살 — tpKid가 재능 덤 · 곡 쓰기를 이미 정했다). 예전 따라잡기를 하지 않는다 (켄고 세 번째 검수)
  //     (밴드 · 버츄얼 연습 보강 tpPracUp은 15 · 16살부터라 10살은 받지 않는다)
  const v = s.tp.v || 1, B0 = v < 7 ? s.tp.L.filter(r => r.k === 'band' && !r.sk.study) : [];
  if (v < 3) {
    s.tp.v = 3;
    for (const r of s.tp.L) {
      if (v < 2) { for (const k in r.sk) r.sk[k][0] = Math.round(r.sk[k][0] * 10) / 10; if (Array.isArray(r.tl)) r.tl = tpTlW(s, tpTal(s, r)); }
      if (TP.tb[r.k] && r.ap == null && !r.sk.study) { const t = tpTal(s, r); for (const x of TP.boost[r.k]) t[x] = Math.min(97, t[x] + TP.tb[r.k]); r.tl = tpTlW(s, t); }
    }
    if (v < 2) for (const a of tpAgs(s)) tpAgTake(s, a, true);
  }
  // v296: 밴드 지망생 연습 보강을 따라잡는다 (한 번만 — bu. 새로 채우는 아이는 tpKid가 보강한 자람으로 만드니 채우기보다 먼저)
  // v297: 버츄얼 지망생도 (한 번만 — vu. 깃발을 꿈마다 따로 — 밴드 따라잡기가 도중에 멈춘 저장도 버츄얼은 따라잡게, 켄고 검수)
  if (v < 5 && !s.tp.bu) { s.tp.bu = 1; tpPracUp(s, 'band'); }
  if (v < 6 && !s.tp.vu) { s.tp.vu = 1; tpPracUp(s, 'vt'); }
  if (v < 4) { tpTopUp(s); s.tp.ky = calY(s); s.tp.v = 4; }
  delete s.tp.bu; delete s.tp.vu;
  s.tp.v = 6;
  // 켄고 검수: 풀 v 3 이하는 위에서 이미 해외까지 채웠다 (tpTopUp — 두 번 채우면 모자란 몫의 반올림을 다시 굴려 더 생긴다)
  if (v < 7) { if (v >= 4) tpTopUp(s, true); tpOverseas(s); for (const r of B0) tpCompUp(s, r, tpTalR(s, r)); wCompUp(s); }
  s.tp.v = 7;
  //   학업은 풀이 이미 자란 반년까지 (tpKhN — v301)
  const y = calY(s);
  for (const r of s.tp.L) { tpWpUp(r); if (!r.sk.study) for (let a = TP_ST[0]; a <= y - r.by; a++) { const n = tpKhN(s, r, a); if (n) tpStudyY(s, r, a, null, n); } }
  tpTopUp(s, 'od');
  s.tp.v = 8;
}
// v298: 해외 기획사 (예전 저장 — 한 번): 연습생 자리를 채우고 (들어간 달은 지난 2년 반 사이로 섞는다 — tpAgTake init), 트레이너가 이미 있는 세계면 그 회사 트레이너를 데려와
//   연습생이 그 회사에서 배웠을 만큼 따라잡는다 (트레이너가 처음 생길 때와 같게 — tpTrEnsure · tpAgCatch). 트레이너가 아직 없는 세계는 처음 생길 때 함께 데려온다
//   도중에 멈춰도 다시 하면 모자란 만큼만 한다 (자리 · 트레이너가 있는 회사는 건너뛴다 — 따라잡기는 그때 데려온 회사만)
function tpOverseas(s) {
  const A = tpAgs(s).filter(a => a.mkt !== 'kr');
  for (const a of A) tpAgTake(s, a, true);
  if (!s.tp.at) return;
  wEnsure(s);
  const o = {};
  for (const a of A) { if (s.tp.at[a.id]) continue; const T = o[a.id] = {}; for (const k of TP.trk) T[k] = tpTrHire(s, a, k, null, true); }
  tpAgCatch(s, o, s.tp.mt !== s.t);
}
// v298: 곡도 쓰는 밴드 지망생일 확률 (TP.bc — 기타 · 키보드를 치며 노래도 하는 아이가 더 자주)
function tpBcP(pt, voc) { return TP.bc[(pt === 'guitar' || pt === 'keyboard') && voc ? 1 : 0]; }
// v298: 밴드 지망생 · 밴드 멤버 · 싱어송라이터가 연습하는 특기 — 자기 파트 · 보컬, 곡을 쓰면 작곡까지
function tpBandK(r) { return [...new Set([r.pt || 'vocal', 'vocal'])].concat(r.sk.compose && !r.sk.compose[2] /* v426 */ ? ['compose'] : []); }
// v298: 예전 저장 (한 번 — tpUp): 곡을 쓰는지 정하고 (all이면 늘 — 싱어송라이터), 쓰면 처음 연습한 나이부터 지난해까지 지망생 때처럼 자란 만큼 따라잡는다
//   tpKid · tpGrowY와 같은 식 (첫 레벨 · 한계, 반년씩 두 번, 보강 나이부터 파트 · 보컬과 같은 배수 — 기획사 연습생은 보강 없이)
function tpCompUp(s, r, tal, all) {
  if (!r.sk || r.sk.compose || !all && !U.chance(tpBcP(r.pt, r.sk.vocal))) return;
  const y = calY(s), l = U.int(1, 2 + tpWl(r)), v = r.sk.compose = [l, Math.round(U.clamp(Math.max(l + 4, rollPot({ tal }, 'compose')), 1, 100))];
  for (let a = r.sa || TP.kid.a; a < y - r.by; a++) { const p = { tal, by: y - a }, b = tpBase(tal) * 6 * (!r.ag && a >= TP.bp[0] ? TP.bp[1] : 1); for (let h = 0; h < 2; h++) wGrow(s, v, 'compose', b, tpLesM(r, v), p); }
}
// v298: 예전 저장의 업계 밴드 · 싱어송라이터 멤버 (세계 기록 — 풀에서 데뷔한 사람)도 한 번 곡을 쓰는지 정해 따라잡는다 (싱어송라이터는 늘)
function wCompUp(s) {
  if (!wOn(s) || !npcOn(s)) return;
  for (const n of s.npc.L) {
    const sw = n.f === 'solo' && !n.io;
    if (n.f !== 'band' && !sw || !n.pi) continue;
    for (const id of n.pi) { const r = s.w.P[id]; if (r && r.sk && r.pt && r.st !== 2 && wLive(s, id)) tpCompUp(s, r, wTalR(s, r), sw); }
  }
}
function tpEnsure(s) { if (!tpOn(s)) tpInit(s); }
// 풀을 떠난다 (나이 · 그만둠 · 데뷔). 환생한 영혼은 다시 쓰지 않는다 (person.js soulMaybe)
function tpGone(s, r) { if (r.so) (s.tp.su = s.tp.su || []).push(r.so); }
// 레벨은 소수 한 자리로 적는다 (기록을 줄이려고). 한 달에 느는 만큼이 작아도 사라지지 않게 확률로 반올림한다 (평균은 그대로)
function tpR1(v) { return Math.floor(v * 10 + U.fl(0, 1)) / 10; }
// 한 달: 보이지 않게 자라고, 나이가 차거나 그만두면 떠난다 (v294 전에는 빈자리를 어린 지망생이 채웠다)
// v294: 빈자리 채우기 대신 해가 바뀐 첫 달에 그해 10살이 되는 아이가 들어온다 (tpCohort). 떠난 사람은 세계에 남는다 (tpLeave)
//   회사 밖 아이 · 지망생은 내가 연습할 때와 같은 식 (wGrow — 연습 시간 · 성실성 · 학원 · 나이 배율, 늦깎이는 시작 나이부터. v302: 1~3학년 학과 특기는 학교 수업도, v307부터 학원에 더한다 — tpLesS)
// v295: 기획사 연습생은 내 회사 연습생과 같은 식으로 그 회사 트레이너 · 연습실만큼 자란다 (tpAgGrow). 먼저 기획사마다 트레이너를 챙긴다 (tpTrMonth — 은퇴 · 세상을 떠남 · 새로 데려오기 · 일하며 늘기)
// v285: 모든 저장에 있다 (새 인생은 npcInit, 예전 저장은 불러올 때 — game.js migrate). 기획사 연습생은 tage 나이까지 남는다. 끝에 기획사들이 빈 연습생 자리를 채운다 (tpAgMonth)
function tpMonth(s) {
  tpEnsure(s);
  const y = calY(s);
  // v301: 반년 자라기의 표시가 없으면 해 바뀜보다 먼저 적는다 — v300 저장은 풀의 해(ky)의 지난해까지 마친 것으로 (tpKh — v300은 1월에 지난해를 자랐다),
  //   예전 풀(v 7 이하 — 학업 · 다른 꿈 아이가 아예 없다)은 이달까지로 (tpKhT — 고치기 tpUp과 같게. 그 전에 해 바뀜으로 들어오는 아이도 이달까지 따라잡는다)
  if (s.tp.kh == null) s.tp.kh = s.tp.v >= 8 ? tpKh(s) : tpKhT(s);
  // v301 (켄고 다시 검수): 해 바뀜(그해 10살 tpCohort)을 예전 저장 고치기(tpUp)보다 먼저 한다 — 1월에 고치기를 다시 하면, 고치기가 채운 그해 10살 위에 해 바뀜이 그해 10살을 또 넣었다 (v298부터). 이제 고치기는 그해 아이를 센 뒤 모자란 만큼만 채운다
  if (s.tp.ky == null) s.tp.ky = y;
  else if (s.tp.ky < y) { s.tp.ky = y; tpCohort(s); }
  if (!(s.tp.v >= 8)) { try { tpUp(s); } catch (e) { console.warn('[연습생 풀] 예전 저장의 아이 채우기를 다음 달로 미룬다', e); } }
  if (s.tp.mt === s.t) return;
  s.tp.mt = s.t;
  const L = s.tp.L, KD = L.filter(r => r.kd); kidSyn(s, KD); // v463: 학원 · 교육비로 큰 몫을 먼저 (kid.js)
  // v301: 5월 · 11월에 지난 반년을 자란다 (tpKidsH — 밀린 반년이 있으면 차례로). 오류가 나도 풀의 한 달은 이어서 하게 따로 감싼다 (켄고 검수 v300 — 표시를 먼저 올려 같은 반년을 두 번 자라지 않게)
  //   풀 고치기(tpUp)를 마친 풀만 (켄고 검수: 고치기가 멈춘 채 반년을 자라면 학업이 없는 아이에게 반년만 새로 생겨, 나중에 고치기가 그 아이의 따라잡기를 건너뛰었다)
  if (s.tp.v >= 8) for (const T = tpKhT(s); s.tp.kh < T;) { s.tp.kh++; try { tpKidsH(s, Math.floor(s.tp.kh / 2)); } catch (e) { console.warn('[연습생 풀] 반년 자라기를 건너뛴다', e); } }
  const TR = tpTrMonth(s);
  cuWInit(s); cuWMonth(s); tqWorld(s); /* v403: 월말평가 (monthly.js) */ // v402: 커리큘럼 (curri.js)
  const AI = auSet(s); // v404: 오디션 프로그램에 나가는 사람은 끝날 때까지 떠나지 않는다 (audition.js)
  for (let i = L.length - 1; i >= 0; i--) {
    const r = L[i], a = y - r.by;
    //   v389: 돌아온 진짜 사람 — 세상을 떠났거나 플레이어 쪽 일 (내 회사 · 직장 팀)로 가면 풀에서 빠진다. 1월마다 자란 값을 사람에게 (tpReal)
    if (r.ret) { const x = s.people[r.id]; if (x && (x.alive === false || x.co && x.co.role !== 'cand' || x.coT)) { L.splice(i, 1); continue; } if (x && !x.kp && calM(s) === 0) tpReal(s, x, r); }
    // v300: 다른 꿈을 가진 아이는 19살이 지나면 떠나고 (꿈을 접지 않는다), 반년마다 자란다 (v301 tpKidsH)
    if (TP_OD[r.k] && !(r.ag && r.k === 'act')) { if (a > TP.age[r.k][1]) { tpLeave(s, r); L.splice(i, 1); } continue; } // v401: 배우 연습생은 아래 (가수 연습생처럼 달마다 배우고, 그만두거나 나이가 차면 떠난다)
    if (milOn(s, r.id, r)) continue; // v461: 군 복무 중 — 연습도, 꿈을 접는 일도 멈춘다 (다른 꿈을 가진 아이는 위에서 스무 살에 떠난다)
    //   v311: 10살 아래(학교 사건의 친구로 세계에 들인 아이 — school.js kidFrC)는 꿈을 접지 않는다 (해마다 들어오는 아이처럼 10살부터 — 켄고 검수)
    if (!AI.has(r.id) && (a - milYrs(s, r.id, r) /* v461: 복무한 만큼 늦춰진다 */ > (r.ag ? TP.tage[r.k] : TP.age[r.k][1]) || (a >= TP.kid.a && U.chance(TP.quit * tqQuit(s, r))))) { // v403: 월말평가를 통과하지 못한 연습생이 먼저 (회사 안 평균은 그대로)
      // v300: 학교에 다닐 나이(19살까지 — 그 나이는 꿈을 접을 때만 여기 온다)의 한국 아이는 '그 밖'의 꿈을 가진 아이가 되어 풀에 남는다 (tpOdTurn)
      if (a <= TP.age.etc[1] && !r.m) { tpOdTurn(s, r); continue; }
      if (!tpTrJoin(s, r)) tpLeave(s, r); L.splice(i, 1); continue;
    }
    const p = { tal: tpTalR(s, r), by: r.by, kd: r.kd };
    // v296: 회사 밖에서는 교육을 배우지 않는다 (기획사가 문을 닫아 지망생으로 돌아간 트레이너감이 들고 있는 교육은 그대로 — 켄고 검수)
    // v300: 학업도 여기서 연습하지 않는다 (학교에서 배운다 — tpKidsH · tpStudyY)
    if (r.ag) { tpAgGrow(s, r, p, TR[r.ag] || {}); const x = r.ret && s.people[r.id]; if (x && x.stu) tpReal(s, x, r); } // v401: 플레이어의 제자는 달마다 사람에게
    else if (a >= (r.sa || TP.kid.a)) { const b = tpBase(p.tal) * tcGw(s, r); /* v412 */ for (const k in r.sk) if (k !== 'edu' && k !== 'study' && !r.sk[k][2] /* v426 */) { const m = tpPracM(r, k, a); wGrow(s, r.sk[k], k, b * m, tpLesS(s, r, k, r.sk[k], m), p); } }
  }
  kidSyn(s, KD);
  tpAgMonth(s);
}
// v294: 해마다 그해 10살이 되는 가수 지망 아이 (꿈마다 · 성별 반반, 소수 몫은 확률로)
// v298: 일본 · 미국 아이도 (TP.km)
function tpCohort(s) { for (const [m, K] of tpMk()) for (const k of K) for (const g of ['여', '남']) { const n = Math.floor(tpKidN(k, m) + U.fl(0, 1)); for (let i = 0; i < n; i++) tpKid(s, k, g, TP.kid.a, m || null); } }
// v294: 풀을 떠나는 사람 (나이가 차거나 꿈을 접음)은 세계의 사람으로 남는다 (st 3 꿈을 접음 · ly 떠난 해 — 떠난 지 W_ARC_Q년이 지나면 보관함으로, 가르칠 만한 사람은 남는다 — wArc · v299). 진짜 사람이 된 사람은 진짜 사람으로 남는다
//   진짜 사람(아직 정하지 않은 오디션 후보)이면 떠난 해와 풀 기록을 들고 있다가(tpOut { y, r }), 후보를 정리할 때 세계에 꿈을 접은 사람으로 남긴다 (company.js coClean — 켄고 검수: 어디에도 없는 사람이 되던 길)
//   풀 기록 그대로 남긴다 — 떠날 때까지 실제로 자란 특기 · 밴드 파트까지 (뽑지 않고 정리한 후보가 풀로 돌아갈 때와 같다)
//   v305: 연습생 · 가수 지망생으로 졸업한 사람의 진로는 대학 · 일반 취업으로 다시 (school.js schCrLeave — 켄고 검수)
//   v311: 세계의 아이인 채로 진짜 사람이 된 친구(kp — school.js kidFrMk)는 마지막으로 풀 기록대로 맞추고 진짜 사람으로만 남는다
//   v389: 돌아온 진짜 사람 (r.ret)은 '전 연습생'으로 세계에 남는다 (세계 기록 — 마지막 풀 값을 사람에게)
function tpLeave(s, r) { if (typeof schFail === 'function') schFail(s, r); tpGone(s, r); delete r.tc; /* v412: 학생 사건 (stuev.js)은 풀에서만 */ const p = s.people[r.id]; const hadAg = r.ag; if (p && p.kp) { kidFrSet(p, r); delete p.kp; r.ret = 1; /* v445: 친구도 다른 아이처럼 세계 기록으로 남는다 */ } if (p && r.ret) { const w = tpToW(s, r); w.st = 3; w.ly = calY(s); w.lm = wSgAt(s); /* v499: 떠난 달 (wHopeY) */ delete w.ret; if (p.alive !== false && !p.co && (hadAg || p.job === '연습생')) { p.job = '전 연습생'; delete p.wjb; } if (w.hs && typeof schCrLeave === 'function') { schCrLeave(r, w); if (p.hs) p.hs = w.hs.slice(); /* v460: 그 사람의 진로도 같게 */ } return; } if (p) { p.tpOut = { y: calY(s), r }; return; } const x = wFromTp(s, r); x.st = 3; x.ly = calY(s); x.lm = wSgAt(s); if (x.hs && typeof schCrLeave === 'function') schCrLeave(r, x); }
// 지망생 수준을 보는 것: [나이에 비한 실력(잘하는 특기 두 개), 그 일에 맞는 재능, 성장성]
// v295: 나이에 비한 실력의 '그 나이에 흔한 실력'을 꿈마다 잰 값으로 (TP_VB — [나이, 그 나이의 평균, 해마다 느는 만큼])
//   v297: 기획사 연습생 값(ag — 15살 50 · 2.85)은 없앴다. 동기 · 멤버를 풀에서의 순위로 옮기던 것(tpZ)에만 썼다 (오디션 tpPick은 회사 밖 지망생만 본다)
//   봇 (업계만 네 세계 × 30년, 10 · 20 · 30년에 본 평균): 회사 밖 아이돌 지망생 12살 6.5 · 해마다 1.67, 밴드 15살 10.6 · 1.28, 버츄얼 16살 12.0 · 1.25, 기획사 연습생 15살 50 · 2.85 (15~23살)
//   v296: 밴드 지망생은 15살부터 연습을 더 해서(TP.bp) 15~18살에 빨리 늘고 그 뒤로 느려진다 — 일직선이 맞지 않아 나이마다 잰 평균을 그대로 쓴다 ([처음 나이, [나이마다 평균]] — 끝을 넘으면 끝 값)
//     봇 (같은 식, 배수 11): 15살 16.3 · 16살 28.3 · 17살 37 · 18살 42.9 · 19살 47.5 · 20살 50.6 · 21살 53.2 · 22살 54.1 · 23살 55.7 · 24살 57
//   v297: 버츄얼 지망생도 16살부터 연습을 더 해서(TP.vp) 나이마다 잰 평균으로 — 봇 (같은 식, 배수 11): 16살 17.7 · 17살 29.8 · 18살 38.3 · 19살 44 · 20살 48.7 · 21살 52.1 · 22살 53.5 · 23살 55.9 · 24살 55.5 · 25살 57.1
//   예전에는 모두 12살 2 + 해마다 1.2라, 나이 든 아이돌 지망생 · 기획사 연습생이 실제보다 좋아 보였다 (v294 켄고 검수에서 알고 둔 것)
const TP_VB = { idol: [12, 6.5, 1.67], band: [15, [16.3, 28.3, 37, 42.9, 47.5, 50.6, 53.2, 54.1, 55.7, 57]], vt: [16, [17.7, 29.8, 38.3, 44, 48.7, 52.1, 53.5, 55.9, 55.5, 57.1]], act: [10, [2.5, 4, 5.5, 6.9, 8.4, 9.8, 11.3, 13.7, 15.6, 17.1]] /* v401: 회사 밖 배우 지망생 10~19살 (봇 여섯 세계 — 해마다 2700명) */ };
function tpView(s, r, y) {
  const a = y - r.by, B = TP_VB[r.k] || TP_VB.idol, base = Array.isArray(B[1]) ? B[1][U.clamp(a - B[0], 0, B[1].length - 1)] : B[1] + (a - B[0]) * B[2], ks = r.k === 'band' ? [r.pt, 'vocal'] : TP.sk[r.k] || [], V = ks.filter(k => k && r.sk[k]).map(k => r.sk[k]);
  const top = V.map(v => v[0]).sort((p, q) => q - p).slice(0, r.k === 'band' ? 1 : 2), tl = tpTalR(s, r);
  return [top.reduce((p, q) => p + q, 0) / Math.max(1, top.length) - base, TP.boost[r.k].reduce((p, q) => p + tl[q], 0) / TP.boost[r.k].length, V.reduce((p, q) => p + q[1], 0) / Math.max(1, V.length)];
}
// 오디션: 회사 크기(tier)와 회사의 눈(h — 헤드헌터 · 내 눈, 0~1)으로 지망생 가운데 최종에 오를 n명을 고른다 (g: 성별, 없으면 무관). 기록을 돌려준다 (좋은 순)
//   v285: 내 회사(tpAud)와 다른 기획사(tpAgTake)가 같이 쓴다. 기획사 연습생(r.ag) · 지금 사람으로 나와 있는 지망생은 오지 않는다. ok: 더 걸러 낼 것 (예전 내 회사 — 최종에 오른 지 1년이 안 된 사람. v362에 없앴다. 세계 기획사 공개 오디션은 v362부터 tpAudRound)
// v298: mk — 그 나라 지망생만 ('jp' · 'us', 없으면 한국)
// v304: za — 지원할지 · 줄 세우기의 기준(평균 · 표준편차)을 ok로 거르기 전의 지망생 모두로 (학교 교내 오디션 — 학교 안이 아니라 전국과 견준다, 켄고 검수)
// v361: aw — 기업 오디션 나이 몫을 건다 (tpAgeW — 한국 아이돌만)
//   v386: sp — 내 회사 오디션의 심사 나누기 (1차에서 보는 기록들 → 기록마다 눈 h, 없으면 null — tpAud)
function tpPick(s, kind, g, n, tier, h, ok, P, mk, za, aw, am, sp) {
  const y = calY(s), A = TP.age[kind], km = mk && mk !== 'kr' ? mk : null;
  const AI = auSet(s), B = s.tp.L.filter(r => r.k === kind && !r.ag && !r.pw /* v452: 약속한 회사가 있다 (scout.js) */ && !AI.has(r.id) && (r.m || null) === km && (!g || r.g === g) && y - r.by >= A[0] && y - r.by <= A[1] && wPick(s, r.id, r, P && kind === 'band' ? 'tr' : KID_F[kind]) && (za || !ok || ok(r)));
  if (!B.length || n <= 0) return [];
  const I = za && ok ? B.map((r, i) => i).filter(i => ok(B[i])) : null, E = I ? I.map(i => B[i]) : B;
  if (!E.length) return [];
  const VB = B.map(r => tpView(s, r, y));
  const V = I ? I.map(i => VB[i]) : VB, M = [0, 1, 2].map(j => VB.reduce((p, v) => p + v[j], 0) / VB.length);
  const D = [0, 1, 2].map(j => Math.sqrt(VB.reduce((p, v) => p + (v[j] - M[j]) * (v[j] - M[j]), 0) / VB.length) || 1), z = (i, j) => (V[i][j] - M[j]) / D[j], W = TP.w;
  // 지망생이 지원할지 고른다: 자기 수준(Q)이 회사 크기에 비해 높으면 잘 안 온다. 헤드헌터 · 내 눈이 좋으면 직접 찾아가 데려오기도 한다
  const Q = i => (W.s * z(i, 0) + W.t * z(i, 1) + W.p * z(i, 2)) / (W.s + W.t + W.p);
  //   P: 내 회사 오디션의 문턱 · 배수 (TP.me)
  const app = (P && P.app || TP.app)[tier], see = (P && P.see || TP.see)[tier], ah = P && P.ah != null ? P.ah : TP.ah;
  const AW = aw && kind === 'idol' && !km ? E.map(r => tpAgeW(s, r, y)) : null;
  const ap = E.map((r, i) => i).filter(i => { const p = 1 / (1 + Math.exp(TP.as * (Q(i) - app))); return U.chance((p + (1 - p) * ah * h) * (AW ? AW[i] : 1) * (am || 1)); }); // v386: am — 내 회사 디렉터가 여럿이면 더 온다
  // v287: 내 회사 오디션은 지원자가 최종 인원보다 적으면 수준이 낮은 지망생부터 더 온다 (작은 회사 오디션에 아무도 안 오는 일이 없게 — 켄고 검수)
  //   v361: 채우기도 나이 몫만큼만 (나이 많은 예고생이 채우기로 들어오지 않게)
  if (P && ap.length < n) { const S = new Set(ap), k = n - ap.length; ap.push(...E.map((r, i) => i).filter(i => !S.has(i) && (!AW || U.chance(AW[i]))).sort((a, b) => Q(a) - Q(b)).slice(0, k)); }
  const m = Math.min(ap.length, Math.max(n, Math.round(n * see * (1 + h))));
  const pk = U.shuffle(ap).slice(0, m), H = sp ? sp(pk.map(i => E[i])) : null;
  const top = pk.map((i, q) => { const hh = H ? H[q] : h; return [i, W.s * z(i, 0) + (W.t + W.te * hh) * z(i, 1) + (W.p + W.pe * hh) * z(i, 2) + U.normal(0, W.nz)]; }).sort((p, q) => q[1] - p[1]).slice(0, n);
  return top.map(([i]) => E[i]);
}
// v361: 기업 오디션에 지원할 나이 몫 (TP.aw): 15살까지 1 · 16살부터 교내 오디션이 열리는 실용음악 예고 재학생 TP.aw[1] · 그 밖 TP.aw[2]
function tpAgeW(s, r, y) {
  if (y - r.by < TP.aw[0]) return 1;
  const sc = typeof schCur === 'function' ? schCur(s, r, 0) : null;
  return typeof schAudHas === 'function' && schAudHas(sc) ? TP.aw[1] : TP.aw[2];
}
// 내 회사 오디션 · 회사를 맡을 때: 최종에 오른 n명을 사람으로 만든다
//   풀에서는 아직 떠나지 않는다 — 뽑으면 tpTake. 최종에 오른 것은 기록에 남긴다 (mark — 1년 뒤에 다시 지원할 수 있다)
function tpAud(s, t, kind, g, n, met, mark) {
  tpEnsure(s);
  const f = coFOfKind(kind), tier = coGrpTier(t, f), h = tpMyEye(s, t, f);
  // 최종에 오른 사람은 순서를 섞는다 (숨은 수준이 순서로 새지 않게)
  //   v362: 최종에 오른 지 1년이 안 된 사람을 빼던 것 (TP.cd)은 없앴다 — 다시 지원하는 기다림은 누구에게도 없다 (사용자 2026-12-16). r.ap · r.ac는 '다시 지원' 표시에 그대로 쓴다
  //   v386: 1차에서 보는 지원자를 디렉터마다 나눠 본다 (company.js coAudSplit) — 본 사람의 눈은 지원자에게 (x.co.rv — 표 · 정보 창)
  const RV = {}, sp = K => { if (t.f[f]) t.f[f].a1 = K.length; const J = coAudSplit(s, t, f, K.map(tpTopK)); if (!J) return null; const my = coMyEye(s, t, f), ks = kind === 'vt' ? TP.sk.vt : kind === 'band' ? CO_TR_FIELDS.filter(k => !['game', 'acting', 'variety'].includes(k)) : TP.sk.idol.concat(['variety']); K.forEach((r, i) => { RV[r.id] = coAudRv(J[i], ks); }); return K.map((r, i) => tpEyeH(J[i].e(tpTopK(r)), my)); };
  return U.shuffle(tpPick(s, kind, g, n, tier, h, null, TP.me[kind], null, false, true, coCastApM(coStaff(s, 'cast', f).length), sp)).map(r => { const x = tpPerson(s, r, t, met); if (RV[r.id] && x.co) x.co.rv = RV[r.id]; if (mark) { r.ap = s.t; r.ac = t.name; } return x; });
}
// 내 회사가 지원자를 보는 눈 (0~1 — 그 분야 캐스팅 디렉터 팀의 스카우트 · 내 눈) · v386: 팀 (company.js coCastTeam)
//   v386 보탬: 디렉터 눈과 플레이어 눈 가운데 높은 쪽 하나만 — 둘을 보태지 않는다 (사용자 2026-12-21 "높은 쪽 하나만")
function tpEyeH(e, my) { return Math.max(0.95 * coHHc(e), 0.6 * my); }
function tpMyEye(s, t, f) { return tpEyeH(coCastTeam(s, t, f), coMyEye(s, t, f)); }
// v386: 지망생의 가장 높은 특기 (심사를 맡을 디렉터를 고를 때 — 밴드는 파트)
//   켄고 검수: 아이돌도 예능이 가장 높으면 예능 담당에게
function tpTopK(r) { if (r.k === 'band') return r.pt || 'vocal'; const K = (r.k === 'idol' ? TP.sk.idol.concat(['variety']) : TP.sk[r.k] || []).filter(k => r.sk && r.sk[k]); return K.sort((a, b) => r.sk[b][0] - r.sk[a][0])[0] || null; }
// v362: 공개 오디션에서 이미 추린 최종 후보 (풀 번호 — tpAudRound)를 사람으로 만든다. 그사이 다른 곳에 들어간 사람은 뺀다
function tpAudPre(s, t, ids, met) {
  tpEnsure(s);
  const by = new Map(s.tp.L.map(r => [r.id, r]));
  return U.shuffle(ids.map(id => by.get(id)).filter(r => r && r.k === 'idol' && !r.ag && wPick(s, r.id, r, 'tr'))).map(r => { const x = tpPerson(s, r, t, met); r.ap = s.t; r.ac = t.name; return x; });
}
// v297: 풀 기록의 실제 특기 [레벨, 한계]를 그대로 붙인다 (내 오디션 지원자 · 동기 · 멤버가 같이 쓴다)
//   한계도 실제 값이라 동료가 될 때 클 여지를 다시 굴리지 않는다 (potUp — music.js matePot은 그 자리에서 만들던 동료의 낮은 한계를 올리던 것. 켄고 검수)
//   add: 풀에서 배운 적이 없으면 이제 처음(1레벨)부터 배우기 시작하는 특기 — 밴드 멤버 셋에 하나의 작곡 (멤버 연습으로 는다 — music.js teamGrow. 예전에는 파트 − 6으로 만들어 줬다)
function tpReal(s, x, r, add) {
  for (const k in r.sk) { const v = r.sk[k]; if (!has(x, k)) learnSkill(s, x, k, v[0]); Object.assign(x.sk[k], { lv: v[0], best: Math.max(x.sk[k].best || 0, v[0]), pot: v[1], potUp: 1 }); }
  for (const k of add || []) if (learnSkill(s, x, k)) x.sk[k].potUp = 1;
}
// 지망생을 사람으로 만든다 (지원자 'cand'). 처음 사람이 될 때 환생인지 정하고, 그 뒤로는 같은 얼굴 · 성격 · 재능 그대로
function tpPerson(s, r, t, met) {
  //   v389: 이미 진짜 사람 (돌아온 연습생 — 다시 맡을 때)이면 그 사람 그대로 (새로 만들면 호감 · 관계 · 만난 기록이 사라진다)
  const x0 = s.people[r.id], x = x0 && x0.alive !== false ? x0 : tpMakeP(s, r, { rel: '업계', job: '연습생 지원자', aff: 40, met }), keep = x === x0 ? coOldQ(x) : null;
  if (x === x0) x.job = '연습생 지원자';
  tpReal(s, x, r);
  // 환생으로 배운 특기 · 함께 배우는 특기(피아노 · 키보드)도 기록에 남긴다 (다음에 사람이 될 때 같게)
  for (const k in x.sk) if (!r.sk[k]) r.sk[k] = [Math.round(x.sk[k].lv * 10) / 10, x.sk[k].pot];
  x.co = Object.assign({ f: coFOfKind(r.k), role: 'cand', kind: r.k, part: r.pt || null }, keep);
  if (t && r.ac === t.name) x.co.re = 1;
  return x;
}
// v286: 풀 기록을 사람으로 (tpPerson · tpMate가 같이 쓴다). 처음 사람이 될 때 환생인지 정하고, 그 뒤로는 같은 얼굴 · 성격 · 재능 그대로
function tpMakeP(s, r, o) {
  const x = makePerson(s, Object.assign({ id: r.id, g: r.g, by: r.by, name: r.n, tal: tpTal(s, r), look: tpLook(r), trait: r.tr }, o));
  //   v301: 고등학교도 (school.js hs — 진짜 사람이 되어도 다니던 학교 그대로. 세계의 기록으로 돌아갈 때 wSeen)
  if (r.hs) x.hs = r.hs.slice();
  //   v303: 대회 상도 (school.js aw — 학교처럼 그대로)
  if (r.aw) x.aw = r.aw.slice();
  if (r.wp != null) x.wp = r.wp; // v446: 형편도 (장학금 · 진로)
  if (r.prd) x.prd = Object.assign({}, r.prd); // v454: 영재 (prodigy.js)
  if (r.so == null) {
    // v298: 일본 · 미국 사람은 환생으로 보지 않는다 (외국 이름 — person.js soulMaybe)
    soulMaybe(s, x, r.m ? { mkt: r.m } : {});
    r.so = x.soul || 0;
    // 환생이면 영혼의 성격 · 재능으로 숨은 마음(포부 · 충성)을 다시 정한다 (다음에 사람이 될 때도 같은 값)
    if (x.soul) { const i = (r.g === '여' ? LOOKS_F : LOOKS_M).indexOf(x.look); r.by = x.by; r.lk = i >= 0 ? i : x.look; r.tr = x.trait; r.tl = tpTlW(s, x.tal); delete x.amb; delete x.loy; drvOf(x); }
  } else if (r.so) x.soul = r.so;
  return x;
}
// v361: 사람으로 만들지 않고 환생인지 먼저 정한다 (교내 오디션 지원자 표 — 표에서 본 값 = 들어온 사람의 값. 조언자)
//   tpMakeP · tpPerson이 처음 사람이 될 때 적는 칸 (r.so · r.by · r.lk · r.tr · r.tl · 환생으로 배운 특기)을 그대로 적는다 — 그 뒤 tpMakeP는 다시 굴리지 않는다
function tpSoulPre(s, r) {
  if (r.so != null) return;
  if (r.m) { r.so = 0; return; }
  const L = r.g === '여' ? LOOKS_F : LOOKS_M, p = { g: r.g, by: r.by, rel: '업계', look: tpLook(r), trait: r.tr, tal: Object.assign({}, tpTal(s, r)), sk: {} };
  soulMaybe(s, p, {});
  r.so = p.soul || 0;
  if (!p.soul) return;
  const i = L.indexOf(p.look);
  r.by = p.by; r.lk = i >= 0 ? i : p.look; r.tr = p.trait; r.tl = tpTlW(s, p.tal);
  for (const k in p.sk) if (!r.sk[k]) r.sk[k] = [Math.round(p.sk[k].lv * 10) / 10, p.sk[k].pot];
}
// ───── v389 (14-9): 돌려줄 때 지키기 (기획-v389.md — 사용자 2026-12-22 "좋아, 시작") ─────
// 플레이어가 맡았던 회사를 돌려주면 연습생 · 데뷔 전 그룹 멤버는 그 회사 연습생으로 풀에 (company.js hireTrBack), 트레이너는 그 회사 트레이너로 (worldco.js wcoGive) 돌아간다 — 진짜 사람 그대로 (r.ret)
//   풀 · 트레이너 기록에 있는 진짜 사람은 예전처럼 세계 흐름에서 빠지고 (오디션 지원자 · 학교 친구), 돌아온 사람만 그 회사 사람으로서 하는 일 (자라기 · 데뷔 · 트레이너 일 · 떠나기)에 든다
//   그동안의 값은 기록이 주인 (풀 · 세계 기록이 자라고, 1월마다 사람에게 — tpReal · wRealSk). 다시 맡을 때 사람을 새로 만들지 않는다 (호감 · 관계 · 만난 기록 그대로)
function tpRetOk(s, r) { return wLive(s, r.id); /* v445 */ }
// v390: 세계 트레이너 (s.tp.at)로 남아 있어도 되나 — 진짜 사람이면 그 회사 트레이너 팀 동료로 만났거나 (x.coT) 플레이어가 돌려준 사람 (r.ret)만. 내 회사 · 다른 직장 팀이면 끝 (연습생은 위 tpRetOk 그대로)
//   봇이 찾음: 그 밖의 진짜 사람 (가족 · 지인 등)은 예전처럼 세계의 일을 끝낸다 (진짜 사람의 일은 게임이 맡는다)
function tpTrOk(s, r) { const x = s.people && s.people[r.id]; return !x || (x.alive !== false && !x.co && (x.coT ? x.coT === r.ag + '#tr' : !!r.ret || wLive(s, r.id))); }
// 진짜 사람 → 연습생 풀 기록 (얼굴 · 성격 · 재능 · 특기 [레벨, 한계] · 학교 · 상 · 환생 — 사람의 지금 값 그대로). k 아이돌 · 밴드, ag 그 기획사 (없으면 회사 밖 지망생), am 들어온 달
function tpFromP(s, x, k, ag, am, pt) {
  const L = x.g === '여' ? LOOKS_F : LOOKS_M, i = L.indexOf(x.look), old = s.tp.L.find(r => r.id === x.id), r = old || { id: x.id, wp: x.wp != null ? x.wp : s.w && s.w.P[x.id] && s.w.P[x.id].wp != null ? s.w.P[x.id].wp : U.int(0, 99) };
  Object.assign(r, { k, g: x.g, by: x.by, n: x.name, lk: i >= 0 ? i : x.look, tr: x.trait, tl: tpTlW(s, x.tal || {}), sk: {}, so: x.soul || 0, ret: 1 });
  for (const kk in x.sk || {}) r.sk[kk] = [Math.round(x.sk[kk].lv * 10) / 10, x.sk[kk].pot];
  if (x.hs) r.hs = x.hs.slice(); else delete r.hs;
  if (x.aw) r.aw = x.aw.slice(); else delete r.aw;
  if (x.prd) r.prd = Object.assign({}, x.prd); // v454
  if (x.af) { r.af = x.af; delete x.af; } // v404: 방송으로 얻은 이름값 (audition.js)
  if (x.mkt && x.mkt !== 'kr') r.m = x.mkt; else if (!x.mkt && ((s.w && s.w.P[x.id]) || {}).m) r.m = s.w.P[x.id].m; /* v445 */ else delete r.m;
  if (pt) r.pt = pt; else delete r.pt;
  if (ag) { r.ag = ag.id; r.am = am != null ? am : s.t; } else { delete r.ag; delete r.am; }
  delete r.ap; delete r.ac; delete r.sa;
  if (!old) s.tp.L.push(r);
  if (!r.kd && (x.rel === '자녀' || x.rel === '형제자매') && calY(s) - x.by < KID.out) { r.kd = x.rel === '자녀' ? 1 : 2; r.rg = s.region; kidFlag(r); } // v471: 플레이어 회사에서 나온 아이도 (kid.js)
  if (!r.sk.study) for (let a = TP_ST[0]; a <= calY(s) - r.by; a++) { const n = tpKhN(s, r, a); if (n) tpStudyY(s, r, a, null, n); } // v467: 학교를 다닌 만큼 (예전 저장을 옮길 때와 같게)
  return r;
}
// 풀을 떠날 때 세계 기록으로 (데뷔 · 막내 트레이너 · 꿈을 접음). 돌아온 진짜 사람은 이미 있는 세계 기록을 고치고 (지난 일 그대로), 마지막 풀 값을 사람에게
// 데뷔한 돌아온 진짜 사람의 직업 (업계 인물 — 그만둘 때 '은퇴'로 바뀌는 그 직업 이름)
function tpDebP(s, r, f) { const x = r.ret && s.people[r.id]; if (x && x.alive !== false && !x.co && !x.coT && NPC_F[f]) { x.job = x.wjb = wTmNm(f); x.ind = true; } }
function tpToW(s, r) {
  if (!r.ret) return wFromTp(s, r);
  const w0 = s.w && s.w.P[r.id], x = s.people[r.id];
  let w = w0;
  if (w0) { w0.sk = {}; for (const k in r.sk) w0.sk[k] = r.sk[k].slice(); if (r.pt) w0.pt = r.pt; if (r.wp != null) w0.wp = r.wp; if (r.rg) w0.rg = r.rg; if (r.hs) w0.hs = r.hs.slice(); if (r.aw) w0.aw = r.aw.slice(); if (r.prd) w0.prd = r.prd; if (r.pj) w0.pj = r.pj; /* v464 */ }
  else w = wFromTp(s, r);
  w.ret = 1;
  if (x && x.alive !== false) tpReal(s, x, r);
  return w;
}
// 뽑힌 사람은 풀을 떠난다
//   v301 (켄고 검수): 고등학교(hs)는 진짜 사람에게 넘긴다 (사람이 된 뒤에 붙은 합격 · 반 — 오디션 후보 창이 11월을 넘겨 열려 있었으면)
function tpTake(s, ids) {
  if (!tpOn(s) || !ids || !ids.length) return;
  //   v303: 대회 상(aw)도 (schAward가 모든 기록에 같게 적지만, 진짜 사람이 된 뒤에 생긴 풀 기록 쪽 값을 넘긴다)
  for (const r of s.tp.L) if (s.people[r.id] && ids.includes(r.id)) { if (r.hs) s.people[r.id].hs = r.hs.slice(); if (r.aw) s.people[r.id].aw = r.aw.slice(); if (r.af) s.people[r.id].af = r.af; }
  s.tp.L = s.tp.L.filter(r => !ids.includes(r.id));
}
// ───── v285: 연습생 풀 2단계 — 다른 기획사의 연습생 · 업계 신인 데뷔 ─────
// 사용자: "2단계를 할 건데" (2단계 = 다른 기획사도 풀에서 연습생을 데려가고, 업계 신인이 풀에서 데뷔한다)
// 기획사 연습생: 한국 음악 기획사(AGENCIES — music · kr) 열 곳(v344부터 스무 곳)이 성별마다 연습생 자리(TP.tr)를 둔다. 자리가 비면 오디션을 열어 데려간다 (v362: 회사마다 정한 달에 — 지망생은 열린 곳 가운데 한 곳만 골라 지원 → 1차 → 최종, tpAudRound. 예전엔 달마다 TP.ag 확률로 tpPick)
//   데려간 지망생은 기록에 소속(r.ag 회사 id)과 들어간 달(r.am)을 적는다. 그 뒤로는 내 오디션에 오지 않고, 회사에서 배운다 (v295: 그 회사 트레이너 · 연습실만큼 — tpAgGrow. 예전에는 지망생의 1.3배 TP.cg)
//   좋은 지망생은 한정돼 있으니, 내 회사에 오는 지원자는 다른 기획사와 겨룬다 (큰 회사일수록 좋은 지망생을 먼저 데려간다)
// v285: 내가 대표로 있는 회사(회사 맡기 — 이름이 같은 기획사)는 그동안 세계의 기획사로 연습생을 데려가거나 업계 신인을 내지 않는다. 그 회사에 있던 연습생은 지망생으로 돌아간다 (tpAgMonth) (켄고 검수)
//   v389: CEO로 맡은 회사만 (t.hire — worldco.js wcoMine과 같게. 내가 차린 회사가 같은 이름이면 그 세계 기획사의 연습생 · 트레이너가 멈췄다)
function tpMine(s, a) { return !!(s && s.tracks && trackOn(s, 'agency') && s.tracks.agency.hire && s.tracks.agency.name === a.n); }
// v298: 일본 · 미국 음악 기획사도 (그 나라 지망생을 데려가고 트레이너가 가르친다 — 업계 데뷔는 한국만, tpDebut)
//   v353: 한국 기획사는 지금 크기 차례로 (1월 평가로 크기가 바뀌어도 큰 회사가 먼저 — 조언자. 처음 차례는 그대로) · 해외는 그 뒤에 예전 차례
function tpAgs(s) { const L = AGENCIES.filter(a => a.kind === 'music' && !a.off && !tpMine(s, a)); return L.filter(a => a.mkt === 'kr').sort((a, b) => b.tier - a.tier).concat(L.filter(a => a.mkt !== 'kr')); }
// init: 처음 만들 때 · 예전 저장 — 자리를 다 채우고, 들어간 달을 지난 2년 반 사이로 섞는다
// v304: 재학생이 연습생이 되면 그 학교 au에 (school.js schAgIn — 길 4 기획사 오디션. 처음 채우기는 빼고)
function tpAgTake(s, a, init) {
  for (const g of ['여', '남']) {
    let have = 0;
    for (const r of s.tp.L) if (r.ag === a.id && r.g === g) have++;
    for (const x of people(s, x => x.kq && x.kq[0] === 'ag:' + a.id && x.g === g)) if (x.alive !== false) have++; // v471: 동의를 기다리는 자리
    const need = tpSeats(s, a) - have;
    if (need > 0) for (const r of tpPick(s, 'idol', g, init ? need : Math.min(TP.tn, need), a.tier, tpEyeOf(s, a), null, null, a.mkt, false, !init)) { if (init ? kidOwnId(s, r.id) : kidAsk(s, r, 'ag:' + a.id, 'idol')) continue; /* v471 */ r.ag = a.id; r.am = init ? s.t - U.int(0, 30) : s.t; if (!init && typeof schAgIn === 'function') schAgIn(s, r, a); }
  }
}
function tpAgMonth(s) {
  for (const a of AGENCIES) if (a.kind === 'music' && a.mkt === 'kr' && tpMine(s, a)) {
    for (const r of s.tp.L) if (r.ag === a.id) { delete r.ag; delete r.am; cuDel(r); tqClr(r); }
    // v295: 그 회사 트레이너도 일을 그만두고 세계에 남는다 (회사를 맡을 때는 hireMake가 먼저 내 회사로 데려간다 — 내 회사 이름을 그 기획사 이름으로 바꿨을 때 등에 남는 것, 켄고 검수)
    if (s.tp.at && s.tp.at[a.id]) tpTrOut(s, a.id);
  }
  //   v388: 내가 맡은 버츄얼 기획사의 세계 트레이너도 일을 그만두고 세계에 남는다 (맡을 때는 company.js hireMake가 먼저 데려간다)
  if (typeof vtAgencies === 'function' && s.tp.at) for (const a of vtAgencies()) if (s.tp.at[a.id] && typeof wcoMine === 'function' && wcoMine(s, 'ag:' + a.id)) tpTrOut(s, a.id);
  tpAudRound(s);
  acAud(s); // v401: 배우 소속사 (actteam.js)
}
// ── v362: 공개 오디션 (14-7) — 회사는 정한 달에만 열고 (game.js audOpen), 지망생은 그달 열린 곳 가운데 한 곳만 골라 지원하고, 회사는 자기에게 온 지원자 가운데에서 뽑는다 ──
//   사용자 (2026-12-16): "매달 지원 가능한 곳을 한 곳으로 줄여줘. 다른 실제 사람들한테도 적용해서 대형이 많은 달에는 사리는 식의 전략적 플레이도 필요하도록"
//   예전: 달마다 TP.ag (25%) × 운영 성향 au로 열고 성별마다 TP.tn (2)명까지 — 지망생 전체에서 회사마다 따로 골라, 큰 회사에서 떨어진 사람이 같은 달 다음 회사에 또 지원했다
//   cap: 한 회차에 성별마다 뽑는 수 × au (확률 반올림 · 하나 아래로는 안 줄인다) — 한 해 두 번 × 3 = 예전 한 해 몫 (12 × 25% × 2)
//   지원할 곳 고르기 (사람마다 한 번 — 회사마다 굴리지 않는다):
//     무게 = (w0 + (1 − w0) × 예전 지원 성향 (TP.app · ah — 자기 수준에 비해 작은 회사는 덜 간다)) × 크기 sz × 평판 (0.5 + 1.5 × (평판/100)²) ÷ √(같은 크기의 열린 곳 수) × 도전
//     도전: 그 회사에서 받을 점수 (흐림 뺀 tpPick 점수 — 그 회사의 눈만큼 재능 · 성장성을 더 본다) − 그 회사의 지난 합격선 (없으면 cut0) = d → ch[0] + ch[1] / (1 + e^(−ch[2] × (d + ch[3])))
//     쉬기: rest. 열린 곳 모두에서 d가 lo[0] 아래면 rs[0], lo[1] 아래면 rs[1] · 지원할 수 있는 마지막 나이엔 절반
//     → 대형이 여럿 열린 달엔 대형 쪽 지원이 늘고 (√N이라 곱절은 아니다) 내 회사 · 작은 회사 지원자가 준다. 지난 합격선에 모자라는 사람은 중소형으로 가거나 쉰다 (숨은 눈금 없이 실제 지난 기록으로)
//   회사: 지원자 가운데 1차로 n × see × (1 + 눈)명을 보고, 점수 (흐림 TP.w.nz) 높은 순으로 n명. 자리가 없는 성별은 그 회차에 뽑지 않는다
//   cm: 지난 경쟁 — 지난 회차 합격 비율이 낮으면 덜 간다 (지원 5명 이상일 때만 · 비율 cm[2]까지 일직선)
//   지난 기록: 회사 · 성별마다 마지막 한 번 [달력 번호 (해 × 12 + 달 0~11), 지원, 합격, 합격선] — 세계 기획사 s.tp.aup[회사 번호] (이름이 바뀌면 새 회사), 내 회사 t.f.music.aup
TP.au = { cap: 3, rest: 0.6, rs: [1.2, 2], lo: [-1, -2], sz: [0, 0.3, 0.8, 1], ch: [0.12, 1.13, 2.2, 0.6], cut0: [0, -0.1, 2.8, 5.4], w0: 0.05, cm: [0.7, 0.4, 0.35] }; // cut0: 봇으로 잰 회차 합격선 평균 (한국 소형 · 중형 · 대형 — 세 세계 × 6년)
function tpProbR(x) { const f = Math.floor(x); return f + (U.chance(x - f) ? 1 : 0); }
function tpAupW(s, a) { const P = s.tp.aup = s.tp.aup || {}; let e = P[a.id]; if (!e || e.n !== a.n) e = P[a.id] = { n: a.n }; return e; }
function tpAudSc(z, h, nz) { const W = TP.w; return W.s * z[0] + (W.t + W.te * h) * z[1] + (W.p + W.pe * h) * z[2] + (nz ? U.normal(0, W.nz) : 0); }
// v388: 세계 기획사 — 1차에서 보려던 인원을 적고 (worldco.js wcoCsLoad — 캐스팅 디렉터를 더 뽑을지 · 그달 두 성별 합), 30명 × 캐스팅 디렉터 수까지만 본다 (사람이 모자라면 일을 줄인다 — 디렉터가 없으면 대표가 30명)
//   한도는 한 회차 (두 성별 합) — 그 회차에 열린 성별 수 (o.gn)로 나눈다 (켄고 검수: 성별마다 따로 30명이면 한 사람이 60명)
function tpAudM(s, o, m, cal) { if (!o.a || typeof wcoCsN !== 'function' || typeof CO_CAST === 'undefined') return m; const e = o.rec; e.m1 = e.m1 && e.m1[0] === cal ? [cal, e.m1[1] + m] : [cal, m]; return Math.min(m, Math.max(1, Math.round(CO_CAST.cap * wcoCsE(s, 'ag:' + o.a.id) /* v483 */ / (o.gn || 1)))); }
function tpAudRound(s) {
  const y = calY(s), A = TP.age.idol, P = TP.au, W = TP.w, O = [], cal = y * 12 + calM(s); // cal: 달력 번호 (세대교체에도 그대로 — 지난 기록의 달)
  // 세계 기획사 (문을 닫은 곳 · 내가 맡은 곳 빼고 — tpAgs): 그달이 자기 달인 곳
  for (const a of tpAgs(s)) {
    if (!audOpen(s, a) || tpTrOver(s, a)) continue; // v388: 트레이너가 모자라 일을 줄이는 중이면 이번 회차는 뽑지 않는다
    const cap = Math.max(1, tpProbR(P.cap * (typeof wcoTdM === 'function' ? wcoTdM(s, 'ag:' + a.id, 'au') : 1))), seat = tpSeats(s, a), c = s.w && s.w.C && s.w.C['ag:' + a.id];
    const o0 = { a, mk: a.mkt === 'kr' ? null : a.mkt, tier: a.tier, h: tpEyeOf(s, a), rep: c ? c.r : 50, rec: tpAupW(s, a) };
    const n0 = O.length;
    for (const g of ['여', '남']) { let have = 0; for (const r of s.tp.L) if (r.ag === a.id && r.g === g) have++; const n = Math.min(cap, seat - have); if (n > 0) O.push(Object.assign({ g, n, ap: [] }, o0)); }
    for (let i = n0; i < O.length; i++) O[i].gn = O.length - n0; // v388: 그 회차에 열린 성별 수 (tpAudM)
  }
  // 내 회사 아이돌 오디션: 이달 후보를 추리는 것 (지난달에 연 co_aud — 그 창이 뜨기 전에 이 지원자 가운데에서 추려 둔다: d.pre · d.apN)
  const t = typeof coOn === 'function' && coOn(s) ? coT(s) : null;
  if (t && t.f.music) for (const q of s.queue) if (q.at <= s.t && audUnassigned(q)) {
    const F = t.f.music;
    O.push({ q, mk: null, g: q.d.g === 'any' ? null : q.d.g, n: U.int(4, 6) + coLobbyAud(t, 'music'), tier: coGrpTier(t, 'music'), h: tpMyEye(s, t, 'music'), rep: F.rep || 0, rec: F.aup = F.aup || {}, P: TP.me.idol, ap: [], am: coCastApM(coStaff(s, 'cast', 'music').length) }); // v386: am — 디렉터가 여럿이면 지원자가 더 온다
  }
  if (!O.length) return;
  const AI = auSet(s); // v404: 경연대회에 나간 지망생은 끝날 때까지 다른 오디션을 보지 않는다
  for (const mk of [...new Set(O.map(o => o.mk))]) for (const g of ['여', '남']) {
    const os = O.filter(o => o.mk === mk && (!o.g || o.g === g));
    if (!os.length) continue;
    const B = s.tp.L.filter(r => r.k === 'idol' && !r.ag && !r.pw && !AI.has(r.id) && (r.m || null) === mk && r.g === g && y - r.by >= A[0] && y - r.by <= A[1] && wPick(s, r.id, r, 'tr'));
    if (!B.length) continue;
    const V = B.map(r => tpView(s, r, y)), M = [0, 1, 2].map(j => V.reduce((p, v) => p + v[j], 0) / V.length), D = [0, 1, 2].map(j => Math.sqrt(V.reduce((p, v) => p + (v[j] - M[j]) * (v[j] - M[j]), 0) / V.length) || 1);
    const Nt = [0, 0, 0, 0]; for (const o of os) Nt[o.tier]++;
    //   지난 기록: 그 성별 · 성별 무관 가운데 나중 것 (켄고 검수) · 지난 경쟁 (지원 5명 이상 · 합격자 있음): 합격 비율 0 → × cm[0], cm[2] 이상 → × (cm[0] + cm[1])
    const bs = os.map(o => { const eg = o.rec[g], ea = o.rec.any, e = eg && ea ? (eg[0] >= ea[0] ? eg : ea) : eg || ea, cm = e && e[1] >= 5 && e[2] > 0 ? P.cm[0] + P.cm[1] * Math.min(1, e[2] / e[1] / P.cm[2]) : 1;
      return { cut: e && e[3] != null ? e[3] : P.cut0[o.tier], sz: P.sz[o.tier] * (0.5 + 1.5 * Math.pow(U.clamp(o.rep, 0, 100) / 100, 2)) / Math.sqrt(Nt[o.tier]) * cm * (o.am || 1), app: (o.P && o.P.app || TP.app)[o.tier], ah: o.P && o.P.ah != null ? o.P.ah : TP.ah }; });
    B.forEach((r, i) => {
      if (!mk && !U.chance(tpAgeW(s, r, y))) return; // v361 기업 오디션 나이 몫 — 이달 한 번만 굴린다 (회사마다 굴리면 열린 곳이 많은 달에 몫이 흐려진다)
      const z = V[i].map((v, j) => U.clamp((v - M[j]) / D[j], -3, 3)), Q = (W.s * z[0] + W.t * z[1] + W.p * z[2]) / (W.s + W.t + W.p);
      let low = 2, tot = 0;
      const w = os.map((o, j) => { const b = bs[j], p = 1 / (1 + Math.exp(TP.as * (Q - b.app))), d = tpAudSc(z, o.h) - b.cut; low = Math.min(low, d < P.lo[1] ? 2 : d < P.lo[0] ? 1 : 0); const x = (P.w0 + (1 - P.w0) * (p + (1 - p) * b.ah * o.h)) * b.sz * (P.ch[0] + P.ch[1] / (1 + Math.exp(-P.ch[2] * (d + P.ch[3])))); tot += x; return x; });
      const rest = (low === 2 ? P.rs[1] : low === 1 ? P.rs[0] : P.rest) * (y - r.by >= A[1] ? 0.5 : 1);
      let u = Math.random() * (tot + rest) - rest;
      if (u < 0) return;
      for (let j = 0; j < os.length; j++) if ((u -= w[j]) < 0 || j === os.length - 1) { os[j].ap.push([r, z]); return; }
    });
  }
  // 회사마다 자기 지원자 가운데에서 뽑는다
  const LS = []; // v412: 떨어진 한국 지망생 (슬럼프 — stuev.js tcFall)
  for (const o of O) {
    const L = o.ap, see = (o.P && o.P.see || TP.see)[o.tier], m = tpAudM(s, o, Math.min(L.length, Math.max(o.n, Math.round(o.n * see * (1 + o.h)))), cal);
    //   v386: 내 회사는 1차에서 보는 m명을 디렉터마다 나눠 본다 (company.js coAudSplit — 지원자마다 그 사람의 눈 · 한 사람 30명이 넘으면 흐림)
    const pk = U.shuffle(L.slice()).slice(0, m), J = o.q ? coAudSplit(s, t, 'music', pk.map(x => tpTopK(x[0]))) : null, my = J ? coMyEye(s, t, 'music') : 0;
    //     합격선 기록 (다음 회차 지원자가 보는 것)은 1차 지원자를 회사 눈 o.h로 (같은 흔들림) 줄 세운 n번째 점수 — 누구를 뽑았는지와 상관없게.
    //     흐린 눈으로 뽑은 사람의 점수를 남기면 합격선이 내려가 지원자가 더 몰리고 더 흐려지는 고리가 생긴다 (봇: 1차 236명 · 같은 회사 여섯 회차 지원자 +14%)
    const sc = pk.map((x, i) => { const nz = U.normal(0, W.nz); return [x[0], tpAudSc(x[1], J ? tpEyeH(J[i].e(tpTopK(x[0])), my) : o.h) + nz, i, tpAudSc(x[1], o.h) + nz]; });
    const top = sc.slice().sort((p, q) => q[1] - p[1]).slice(0, o.n), ct = sc.map(x => x[3]).sort((p, q) => q - p)[top.length - 1];
    o.rec[o.g || 'any'] = [cal, L.length, top.length, top.length ? Math.round(ct * 100) / 100 : null];
    if (!o.mk) { const on = new Set(top.map(x => x[0])); for (const [r] of L) if (!on.has(r)) LS.push([r]); }
    if (o.q) { o.q.d.pre = top.map(x => x[0].id); o.q.d.apN = L.length; t.f.music.a1 = m; if (J) o.q.d.rv = Object.fromEntries(top.map(x => [x[0].id, coAudRv(J[x[2]], TP.sk.idol.concat(['variety']))])); continue; }
    for (const [r] of top) { if (kidAsk(s, r, 'ag:' + o.a.id, 'idol')) continue; /* v471 */ r.ag = o.a.id; r.am = s.t; if (typeof schAgIn === 'function') schAgIn(s, r, o.a); }
  }
  tcFall(s, 3, LS, 'a' + s.t);
}
// v351: 그 기획사의 연습생 자리 (성별마다 — 크기마다 TP.tr × 운영 성향 배수, 넷 아래로는 줄지 않는다 — 넷이 모여야 데뷔) · 지원자를 보는 눈 (그 회사 헤드헌터 · 대표 스카우트 — worldco.js wcoEye)
//   v353: 한국 기획사는 크기 구성이 바뀌어도 자리 합이 처음과 같게 (worldco.js wcoTierQ)
// v358: 세계 한국 기획사 데뷔조가 실제로 연습한 달 (해마다 [합, 명] — 지난 세 해만). 내 데뷔조와 견준다 (company.js coTdNear)
function tpDmRec(s, P) { const y = calY(s), D = s.tp.dmY = s.tp.dmY || {}, e = D[y] = D[y] || [0, 0]; for (const r of P) if (r.am != null) { e[0] += Math.max(0, s.t - r.am); e[1]++; } for (const k in D) if (+k < y - 3) delete D[k]; }
function tpDmAvg(s) { const D = s.tp && s.tp.dmY, y = calY(s); if (!D) return null; let a = 0, n = 0; for (const k in D) if (+k >= y - 3 && +k < y) { a += D[k][0]; n += D[k][1]; } return n >= 8 ? a / n : null; } // 지난 세 해만 (Codex 검수)
function tpSeats(s, a) { const q = a.mkt === 'kr' && typeof wcoTierQ === 'function' ? wcoTierQ(s, 'music', TP.tr, a.id) : null; return Math.max(4, Math.round((q != null ? q : TP.tr[a.tier]) * (typeof wcoTdM === 'function' ? wcoTdM(s, 'ag:' + a.id, 'tr') : 1))); }
function tpEyeOf(s, a) { return typeof wcoEye === 'function' ? wcoEye(s, 'ag:' + a.id, a.tier) : TP.te[a.tier]; }
// 기획사가 문을 닫으면 (game.js coBust): 그 회사 연습생은 다시 지망생이 되고(나이가 지났으면 다음 달에 떠난다), 그 회사 소속이던 업계 인물은 다른 회사로 옮기거나 소속 없이 활동한다
// v295: 그 회사 트레이너는 일을 그만두고 세계에 남는다 (같은 자리에 생긴 새 회사가 다음 달에 트레이너를 데려온다 — 그 사람일 수도 있다)
function tpAgGone(s, id, old) {
  //   v323: 버츄얼 소속사 기수 명단
  vrAgGone(s, id, old);
  if (tpOn(s)) { for (const r of s.tp.L) if (r.pw && r.pw[0] === 'ag:' + id) delete r.pw; /* v455: 그 회사와의 약속 */ for (const r of s.tp.L) if (r.ag === id) { delete r.ag; delete r.am; cuDel(r); tqClr(r); } tpTrOut(s, id, old); }
  if (npcOn(s)) for (const n of s.npc.L) if (n.ag === old) { n.ag = npcAgPick(s, n.f, old, n); npcCtMove(s, n); }
}
// ───── v295: 기획사 트레이너 · 연습실 (14-2) ─────
// 기획서 14-2: 한국 음악 기획사마다 트레이너(보컬 · 댄스 · 랩 · 예능)가 있고, 그 회사 연습생은 내 회사 연습생과 같은 식(트레이너 실력 · 연습실 등급)으로 자란다
//   트레이너는 세계의 사람이다 (가벼운 기록 s.w.P — ag 일하는 기획사 · tk 분야 · ty 시작한 해 · th 트레이너로 일한 기록). 자리는 s.tp.at
//   은퇴 · 세상을 떠남 · 회사가 문을 닫으면 그 자리에 세계에서 회사 크기에 맞는 사람을 다시 데려온다 (없으면 새로 만들어 세계에 남긴다)
//   실력은 같은 크기의 내 회사가 뽑을 수 있는 트레이너와 같은 수준 (company.js coStaffL). 일하면서 내 회사 직원처럼 는다 (coStaffGrow — 직원 교육은 없는 것으로)
//   내가 그 기획사를 맡으면 그 트레이너들이 그대로 내 회사 트레이너가 된다 (company.js hireMake · coStaffOfW — 실제 값 그대로)
// 가르치는 실력: 교육 반 + 그 분야 특기 반 (person.js teachLv와 같다)
function tpTeach(r, k) { const e = r.sk && r.sk.edu, v = r.sk && r.sk[teachSk(k)]; return (e ? e[0] : 0) * 0.5 + (v ? v[0] : 0) * 0.5; }
// 세계 사람의 재능 (기록마다 한 번 풀어 두고 다시 쓴다 — tpTalR와 같다)
const W_TC = new WeakMap();
function wTalR(s, r) { const c = W_TC.get(r); if (c && c[0] === r.tl) return c[1]; const o = wTal(s, r); W_TC.set(r, [r.tl, o]); return o; }
// 트레이너 일을 그만둔다 (끝난 해 y · 회사 이름 n). ret이면 은퇴한 사람이 된다
function tpTrEnd(s, r, y, n, ret) {
  //   v389: 돌아온 진짜 사람 (내 회사 · 직장 팀으로 가는 게 아니면) — 직업을 '은퇴' · '전 ○○ 트레이너'로
  const x = s.people[r.id]; // v390: 직장 동료로 만난 트레이너도 (예전엔 돌아온 사람 r.ret만)
  if (typeof ldTrOut === 'function') ldTrOut(s, r); // v391: 트레이닝 팀장이면 자리가 빈다 (lead.js)
  if (x && x.coT === r.ag + '#tr') x.coT = null;
  if (x && x.alive !== false && !x.co && !x.coT) x.job = y - r.by >= TP.trr[0] ? '은퇴' : `전 ${n ? n + ' ' : ''}${trFieldN(r.tk)}`;
  delete r.ret;
  (r.th = r.th || []).push([r.ty != null ? r.ty : y, y, n, r.tk]);
  delete r.ag; delete r.tk; delete r.ty; rvWOff(r);
  if (ret) r.st = 1;
}
// 그 자리(기획사 id · 분야 k)의 트레이너 번호들. v296: 연습생 출신 막내 트레이너가 생겨 한 분야에 여럿일 수 있다 (v295 저장은 번호 하나 — 읽을 때 목록으로)
function tpTrIds(M, k) { const v = M && M[k]; return v == null ? [] : Array.isArray(v) ? v.slice() : [v]; }
// 자리를 다시 적는다 (아무도 없으면 칸을 지운다)
function tpTrSet(s, id, k, L) { const A = s.tp.at = s.tp.at || {}, M = A[id] = A[id] || {}; if (L.length) M[k] = L.map(r => r.id); else delete M[k]; }
// 그 자리에 들인다 (분야 목록 끝에 — y 시작한 해)
function tpTrPut(s, id, k, r, y) { r.ag = id; r.tk = k; r.ty = y; const A = s.tp.at = s.tp.at || {}, M = A[id] = A[id] || {}; M[k] = tpTrIds(M, k).concat(r.id); }
// 그 자리에서 일하는 트레이너들. 세상을 떠났거나 진짜 사람이 됐으면 그 일을 끝내 두고(n — 회사 이름) 자리에서 뺀다
function tpTrL(s, id, k, n) {
  const M = s.tp.at && s.tp.at[id], o = [];
  for (const i of tpTrIds(M, k)) {
    const r = wOn(s) ? s.w.P[i] : null;
    if (!r || r.ag !== id || r.tk !== k) continue;
    if (r.st !== 2 && tpTrOk(s, r)) o.push(r); // v389: 돌아온 진짜 사람은 그대로 (r.ret) · v390: 직장 동료로 만난 사람도 (tpTrOk)
    else tpTrEnd(s, r, r.st === 2 && r.dy ? r.dy : calY(s), n || (AG[id] ? AG[id].n : ''));
  }
  if (M) tpTrSet(s, id, k, o);
  return o;
}
// 그 분야를 가르치는 사람 — 여럿이면 가장 잘 가르치는 사람 (그 회사 연습생은 그 사람에게 배운다)
function tpTrBest(L, k) { let b = null; for (const r of L) if (!b || tpTeach(r, k) > tpTeach(b, k)) b = r; return b; }
function tpTrAt(s, id, k, n) { return tpTrBest(tpTrL(s, id, k, n).filter(r => !milOn(s, r.id, r)), k); } // v461: 휴직한 사람은 빼고
// 그 기획사에서 가르치는 트레이너들 { 분야: 기록 }
function tpTrOf(s, id) { const o = {}, M = s.tp.at && s.tp.at[id], K = tpTrKs(AG[id]); for (const k of M && M.acting && !K.includes('acting') ? K.concat('acting') : K) { const r = tpTrAt(s, id, k); if (r) o[k] = r; } return o; }
// ───── v388 (14-9): 트레이너 여럿 · 업무 과중 · 버츄얼 기획사 트레이너 (기획-v388.md — worldco.js 'v388' 절) ─────
// 그 회사 트레이너 분야 (음악 — 보컬 · 댄스 · 랩 · 예능, 버츄얼 — 세계 버튜버가 자라는 방송 특기 VR.sk — 사용자 2026-12-21 "연기랑 버츄얼 트레이너는 딱히 아이돌/밴드 등등 트레이너랑 다른 거 없음. 똑같은 일 하는데 대상만 다른 거임")
//   v401: 배우 소속사는 연기 하나. 음악 기획사의 연기 트레이너는 배우는 가수가 있는 곳에만 (기본 분야가 아니다 — tpTrOf · worldco.js wcoStNeed에서 따로 본다)
function tpTrKs(a) { return a && a.kind === 'vtuber' ? VR.sk : a && a.kind === 'actor' ? TP.sk.act : TP.trk; }
// v401: 트레이닝 팀이 있는 회사 종류
const TR_KDS = new Set(['music', 'vtuber', 'actor']);
function trKd(kd) { return TR_KDS.has(kd); }
// 그 분야에서 일하는 트레이너 수 (세상을 떠난 사람 · 진짜 사람이 된 사람은 빼고)
function tpTrN(s, id, k) { const M = s.tp && s.tp.at && s.tp.at[id], n = tpTrIds(M, k).filter(i => { const r = s.w.P[i]; return r && r.ag === id && r.tk === k && r.st !== 2 && tpTrOk(s, r) && !milOn(s, i, r); /* v461 */ }).length; return n + (n && typeof wcoMeTr === 'function' && wcoMeTr(s, id, k) ? 1 : 0); } // v390: 트레이너인 플레이어도 일손 (그 분야에 세계 트레이너가 있을 때만 — 기획 ②) // v389: 돌아온 진짜 사람도
// 회사마다 분야별 배우는 사람 수 (달마다 한 번 센다 — 저장하지 않는 파일 안 변수 · T: 그 가운데 연습생)
//   음악: 그 회사 연습생 (tpAgKs — 가진 특기만) + 그 회사 소속 업계 가수 멤버 (wSingY와 같게 — 밴드 몫이면 파트 · 보컬 · 작곡) · 버츄얼: 그 회사 기수 멤버의 방송 특기 (vrYear)
let TP_LN = null;
function tpLearnN(s, a, tr) {
  if (!TP_LN || TP_LN.t !== s.t || TP_LN.w !== s.w) {
    const A = {}, PT = {}, cua = (id, r) => { const o = M[id] = M[id] || {}, q = T[id] = T[id] || {}, z = A[id] = A[id] || {}; for (const k of new Set(r.cu)) { const n = cuN(r.cu, k) / 2, w = r.ta && r.ta[k]; o[k] = (o[k] || 0) + n; q[k] = (q[k] || 0) + n; if (w) { z[k] = (z[k] || 0) + n; PT[id + ':' + w] = (PT[id + ':' + w] || 0) + n; } } }; // v402: 커리큘럼이 있으면 칸 수 ÷ 2명 (A 담당이 정해진 몫 · PT 담당마다)
    const M = {}, T = {}, add = (id, r, ks, t) => { const o = M[id] = M[id] || {}, q = T[id] = T[id] || {}; for (const k of ks) if (k && r.sk && r.sk[k]) { o[k] = (o[k] || 0) + 1; if (t) q[k] = (q[k] || 0) + 1; } };
    if (s.tp) for (const r of s.tp.L) if (r.ag && tpRetOk(s, r) && !milOn(s, r.id, r)) r.cu ? cua(r.ag, r) : add(r.ag, r, tpAgKs(r), true); // v389: 돌아온 연습생도
    if (npcOn(s) && wOn(s)) {
      const A = {};
      for (const x of AGENCIES) if ((x.kind === 'music' || x.kind === 'actor') && !x.off) A[x.n] = x;
      //   v401: 배우 소속사는 소속 배우 모두 (쉬는 중이면 빼고), 음악 기획사는 연기를 배우는 가수 (r.act)도 — 연습생으로는 세지 않는다
      const one = x => { const o = M[x.id] = M[x.id] || {}; T[x.id] = T[x.id] || {}; o.acting = (o.acting || 0) + 1; };
      for (const n of s.npc.L) { const x = A[n.ag]; if (!x) continue; if (x.kind === 'actor') { if (n.f === 'actor' && n.ph !== 'rest') { const r = n.pi && s.w.P[n.pi[0]]; if (r && r.cu) cua(x.id, r); else one(x); } } else if (TP_DEB[n.f]) for (const id of n.pi || []) { const r = s.w.P[id]; if (r && r.act && r.st !== 2 && acW(s, id)) one(x); } }
      const mx = acMeAg(s), mt = s.tracks && s.tracks.actor; if (mx && !(mt && mt.cu && mt.ag === mx.id)) one(mx);
      for (const t of [s.tracks && s.tracks.idol, mt]) if (t && t.cu && AG[t.ag] && cuMeT(s, AG[t.ag]) === t) cua(t.ag, t);
      for (const n of s.npc.L) { const x = TP_DEB[n.f] && A[n.ag]; if (x && x.kind === 'music') for (const id of n.pi || []) { const r = s.w.P[id]; if (r && r.st !== 2 && acW(s, id) && r.sk) add(x.id, r, wPowF(n, r) === 'band' ? tpBandK(r) : TP.trk); } }
    }
    if (wOn(s) && s.w.vr && typeof vtAgencies === 'function') for (const x of vtAgencies()) for (const r of vrL(s, x)) if (r.st !== 2) add(x.id, r, VR.sk);
    TP_LN = { t: s.t, w: s.w, M, T, A, P: PT };
  }
  return (a && TP_LN[tr ? 'T' : 'M'][a.id]) || {};
}
// 업무 과중 배수 (내 회사와 같은 식 — company.js coTrOv: 배우는 사람 모두 (연습생 + 데뷔한 멤버)를 트레이너 수로 나눈 한 사람 몫이 20명을 넘으면 20% + 한 명마다 2%)
//   누구를 먼저 가르칠지 나누는 규칙은 두지 않는다 (트레이닝 매니저가 들어올 때 — 사용자 v387 "트레이닝 매니저 없으면 그냥 배정하는 규칙을 비워뒀다가")
function tpTrOvM(s, a, k) { if (!a || typeof coTrOv !== 'function') return 1; const n = tpTrN(s, a.id, k); return n ? coTrOv(Math.ceil((tpLearnN(s, a)[k] || 0) / wcoRsE(s, 'ag:' + a.id, n, wcoRsTr(s, a.id, k)) - 1e-9)) : 1; }
// 트레이너가 모자라 일을 줄이는 중인가 — 연습생만으로도 한 사람 몫 20명을 넘는 분야가 있다 (그러면 공개 오디션으로 더 뽑지 않는다). 버츄얼은 멤버 모두. 내가 맡은 회사는 아니다
function tpTrOver(s, a) {
  if (!a || !s.tp || !s.tp.at || !s.tp.at[a.id] || typeof CO_TR_OV === 'undefined' || (typeof wcoMine === 'function' && wcoMine(s, 'ag:' + a.id))) return false;
  const LN = tpLearnN(s, a, a.kind === 'music');
  return tpTrKs(a).some(k => { const n = tpTrN(s, a.id, k); return n > 0 && Math.ceil((LN[k] || 0) / wcoRsE(s, 'ag:' + a.id, n, wcoRsTr(s, a.id, k)) - 1e-9) > CO_TR_OV.n; });
}
// v356: 내보낸 트레이너는 일 없는 사람 (st 1 — 나이 · 회사가 줄어 그만둘 때와 같게). 예전에는 상태가 비어 (들일 때 tpTrHire가 지웠다) 일 없는 사람을 고르는 곳 (wCrFree · 음악 스태프 등 — st 1 · 3만)에 들지 않았다
//   내 회사로 데려가는 사람은 coWHired가 다시 지운다
// 기획사의 트레이너를 모두 내보낸다 (회사가 문을 닫거나 내가 맡을 때 — n은 그때의 회사 이름). 돌려주는 값: { 분야: [[기록, 시작한 해], …] } — 분야마다 잘 가르치는 차례. 내가 맡을 때 내 회사 트레이너로 (company.js hireMake)
function tpTrOut(s, id, n) {
  const o = {}, y = calY(s), nm = n || (AG[id] ? AG[id].n : ''), M = s.tp.at && s.tp.at[id];
  for (const k of new Set(TP.trk.concat(Object.keys(M || {})))) for (const r of tpTrL(s, id, k, nm).sort((p, q) => tpTeach(q, k) - tpTeach(p, k))) { (o[k] = o[k] || []).push([r, r.ty]); tpTrEnd(s, r, y, nm, true); }
  if (s.tp.at) delete s.tp.at[id];
  return o;
}
// 세계에서 트레이너로 데려올 사람: 나이(tra) · 지금 하는 일이 없는 사람(은퇴했거나 꿈을 접은 사람도) 가운데 그 분야를 가르치는 실력이 L에 가까운 사람 (trt — 교육 특기가 없으면 1로 본다 — 데려오면 배우기 시작한다)
//   특기 · 재능을 아는 사람만 (업계 목록에서 생긴 사람은 특기를 모른다 — 14-3 이후)
// v298: mk — 그 나라 사람만 (해외 기획사는 그 나라 사람 — 기록의 m, 한국은 없음). 학원 강사(wInst)도 데려올 수 있다
function tpTrFind(s, k, L, y, mk, nr, lo, best, all) { // v399: all — 맞는 사람 모두 (lead.js hd_hire)
  // v388: nr 그 회사가 내보낸 사람 (WCO_ST.nr년 동안 데려오지 않는다) · lo 아래로 이만큼까지 (없으면 trt)
  //   v388 보탬: best — 그 폭에 아무도 없으면 더 낮은 사람 가운데 가장 잘 가르치는 사람 (고용은 상대평가 — 사용자 2026-12-22 "과부하에 안 걸리는 걸 중시")
  const C = [], W = [], E = [], ts = teachSk(k), m = mk && mk !== 'kr' ? mk : null;
  let B = null, bd = -Infinity;
  for (const id in s.w.P) {
    const r = s.w.P[id];
    //   v300: 학교 선생님(sct)은 데려오지 않는다 (school.js)
    //   v340: 채널을 하고 있는 개인 크리에이터 (yc)도
    //   v345: 회사 대표 · 직원 자리를 맡은 사람 (ps — worldco.js)도
    if (r.st === 2 || r.st === 4 /* v399: 업계를 떠난 사람 */ || r.tm || r.ag || r.sct || r.sj || r.va || r.yc || r.ps || !r.sk || !r.sk[ts] || !r.tl || (r.m || null) !== m || !wPick(s, id, r, 'co') || y - r.by < Math.max(TP.tra[0], WN.a0) || y - r.by > TP.tra[1] || nr && nr[id] != null && y - nr[id] < (typeof WCO_ST !== 'undefined' ? WCO_ST.nr : 3) || !wEntOk(s, r, y)) continue; // v399: 일한 적 없는 사람은 31세까지
    const d = (r.sk.edu ? r.sk.edu[0] : 1) * 0.5 + r.sk[ts][0] * 0.5 - L;
    if (all && d <= TP.trt) E.push([r, d]);
    if (d >= -(lo || TP.trt) && d <= TP.trt) C.push(r);
    else if (best && d < 0 && d > bd) { B = r; bd = d; }
    if (r.wj === 'tr' && d >= -TP.trt && d <= WJ.tw) W.push(r);
  }
  //   v328: 트레이너로 전직하고 싶은 사람 (r.wj 'tr')이 먼저 — 가르치는 실력이 회사가 바라는 것보다 WJ.tw까지 높아도 (켄고 검수: 같은 폭이면 맞는 사람이 드물었다. 낮은 쪽은 넓히지 않는다 — 다시 검수: 남은 막내보다 못한 사람을 데려왔다)
  if (all) return E.length ? E.sort((p, q) => q[1] - p[1]).slice(0, Math.max(C.length, 4)).map(e => e[0]) : [];
  return W.length ? U.pick(W) : C.length ? U.pick(C) : B;
}
// 새 트레이너 (세계의 사람 — 내 회사 트레이너 지원자와 같게: company.js coStaffCand — 26~52세, 가르치는 특기 L + 0~10 · 교육 L − 0~8, 한계는 나이만큼 coStaffRoom)
// v298: mk — 해외 기획사면 그 나라 사람 (이름 · 기록의 m)
// v399: how — 'init' 처음 세계 (직급에 맞는 나이) · 'new' 새로 들어오는 사람 (23~31세 · 회사가 찾는 실력보다 trt~trx 낮게 · 한계는 재능) · 없으면 예전 그대로 (학교 선생님 — school.js)
// ───── v320 (14-5): 스카우트 (사람을 보는 눈)도 세계 사람이 일하면서 기른다 ─────
// 사용자: (직원 지원자를 세계 사람으로 바꾸려는데 세계에 스카우트를 가진 사람이 없다고 하자) "교육 특기는 교수 교사 강사에도 써야 돼서 많이 필요하지 않아? 스카우트도 그렇고"
//   교육이 트레이너 · 선생님 · 강사로 일하며 자라듯, 사람을 가려 보는 일을 하는 동안 자란다: 기획사 트레이너 (연습생 · 데뷔 멤버) · 학교 선생님 · 학원 강사 (학생)
//   · 프로듀서 (곡 · 가수) · 연출감독 · 애니메이션 감독 (배우 · 성우 캐스팅) · 편집자 (크리에이터) — MS_J sc
//   빠르기는 그 일의 주 특기가 느는 빠르기와 같다 (WS_SC — 사람을 가려 보는 것이 그 일의 큰 몫이라). 처음 일할 때 1에서 (한계는 그 사람 재능 — rollPot)
//     봇 (새 세계 15년, 절반 빠르기): 스카우트 20 넘는 사람 498 · 40 넘음 136 · 60 넘음 9명뿐이었다
//   처음 세계 · 빈자리에 새로 만드는 트레이너 · 선생님 (tpTrNew) · 스태프 (msNew)는 일해 온 만큼 이미 있다 (교육 · 둘째 특기처럼 — 가르치는 실력의 30~70%)
const WS_SC = 1;
function wScout(s, r, p, n) { if (!r.sk) return; if (!r.sk.scout) r.sk.scout = [1, Math.max(1, rollPot(p, 'scout'))]; for (let i = 0; i < n; i++) wGrow(s, r.sk.scout, 'scout', CO_ST_GROW, WS_SC, p); }
// 켄고 검수: v320 전 세계 (예전 저장 · 처음 세계에서 이미 일하던 사람)는 스카우트가 없다 — 한 번만 (w.sc), 사람을 가려 보는 일을 한 햇수만큼 (지금 하는 일 + 지난 일 th, 40년까지) 길렀다고 본다
//   지금 일: 기획사 트레이너 (ty) · 학교 선생님 (scy) · 학원 강사 (ij) · 스태프 sc (sy). 지난 일: 트레이너 · 학원 강사 [시작, 끝, 회사 · '학원 강사', 분야] · 선생님 [시작, 끝, 학교, 과목, 학교 번호] · 스태프 [시작, 끝, '', 특기, 일 이름]
function wScoutFix(s) {
  if (!wOn(s) || s.w.sc) return;
  s.w.sc = 1;
  const y = calY(s), SC = new Set(Object.keys(MS_J).filter(j => MS_J[j].sc).map(j => MS_J[j].n));
  for (const id in s.w.P) {
    const r = s.w.P[id];
    if (!r.sk || !r.tl || r.sk.scout || r.st === 2 || !wLive(s, id)) continue;
    let n = 0;
    if (r.ag && r.tk) n += y - (r.ty != null ? r.ty : y);
    if (r.sct) n += y - (r.scy != null ? r.scy : y);
    if (r.ij != null) n += y - r.ij;
    if (r.sj && MS_J[r.sj] && MS_J[r.sj].sc) n += y - (r.sy != null ? r.sy : y);
    for (const e of r.th || []) if (e.length === 4 || e.length === 5 && (e[2] !== '' || SC.has(e[4]))) n += Math.max(0, e[1] - e[0]);
    n = Math.min(40, n);
    if (n > 0) wScout(s, r, { tal: wTalR(s, r), by: r.by }, n * 12);
  }
}
function tpTrNew(s, k, L, mk, how) {
  const nw = how === 'new', g = U.chance(0.5) ? '여' : '남', a = nw ? wNewA() : how === 'init' ? wPyrA('tr') : U.int(26, 52), by = calY(s) - a, tal = randTalents(), room = coStaffRoom(a), sk = {};
  if (nw) L = U.clamp(L - U.int(TP.trt, TP.trx), 5, 95);
  const put = (kk, l) => { sk[kk] = [l, Math.min(100, Math.max(l, Math.round(l + room * U.fl(0.7, 1.3)), nw ? rollPot({ tal, by }, kk) : 0))]; };
  put(teachSk(k), Math.min(92, L + U.int(0, 10)));
  put('edu', Math.max(1, L - U.int(0, 8)));
  put('scout', Math.max(1, Math.round(L * U.fl(0.3, 0.7))));
  const o = { n: mk === 'jp' ? genJpName(g) : mk === 'us' ? genUsName(g) : genName(g, by), g, by, lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: wTlW(s, tal), sk };
  if (mk && mk !== 'kr') o.m = mk;
  return wNew(s, o);
}
// 그 자리에 트레이너를 데려온다: 회사 크기만큼의 실력(coStaffL)을 정하고, 세계에서 그만큼 가르치는 사람을 찾는다 (없으면 새로 만든다)
//   v296: L0 — 데려올지 견줄 때 이미 정한 실력이면 그 실력으로 (tpTrMonth)
function tpTrHire(s, a, k, L0, init) {
  //   v391: 다른 회사 트레이닝 팀장을 먼저 본다 (lead.js ldScout — 더 큰 회사로만. 옮겼으면 이 회사 그 분야의 마지막 사람)
  if (typeof wcoOn === 'function' && wcoOn(s) && s.w.C['ag:' + a.id] && !wcoMine(s, 'ag:' + a.id) && s.w.trl && ldScout(s, 'ag:' + a.id, 'tr', false, k)) return s.w.P[tpTrIds(s.tp.at[a.id], k).pop()];
  const L = L0 != null ? L0 : tpTrL0(s, a), y = calY(s);
  const c = typeof wcoOn === 'function' && wcoOn(s) && s.w.C['ag:' + a.id]; // v388: 그 회사가 내보낸 사람은 nr년 동안 다시 데려오지 않는다
  let r = tpTrFind(s, k, L, y, a.mkt, c && c.nr) || (init ? null : tpTrFind(s, k, L, y, a.mkt, c && c.nr, TP.trx)); // v399: 새 사람을 들이기 전에 조금 모자라는 사람 (막내 — tpTrAdd와 같은 폭)
  if (r) tpTrSeat(s, r, y);
  else r = tpTrNew(s, k, L, a.mkt, init ? 'init' : 'new');
  tpTrPut(s, a.id, k, r, y);
  return r;
}
function tpTrSeat(s, r, y) { if (!r.sk.edu) r.sk.edu = [1, Math.max(1, rollPot({ tal: wTalR(s, r) }, 'edu'))]; const x = s.people && s.people[r.id]; if (x && x.alive !== false && x.sk && !x.sk.edu) x.sk.edu = { lv: r.sk.edu[0], best: r.sk.edu[0], last: s.t, pot: r.sk.edu[1] }; /* v495: 아는 사람이면 그 사람 기록에도 (wSeen이 특기를 그대로 옮겨 사라졌다) */ wInstEnd(r, y); delete r.st; delete r.ly; delete r.wj; delete r.wjy; delete r.wjf; delete r.wjr; }
// v388: 한 명 더 (worldco.js wcoStMonth — 배우는 사람이 한 사람 몫 20명을 넘는 분야). 회사가 찾는 실력보다 trx까지 낮은 사람도 (막내). 해외는 그 나라 새 사람
//   v388 보탬: 한국 회사는 그 폭에도 없으면 더 낮은 사람 가운데 가장 잘 가르치는 사람 (상대평가 — 세계 4년째 일 없는 사람 가운데 가장 잘 가르치는 사람이 댄스 39 · 랩 34 · 예능 40이라
//     대형 기획사 (찾는 실력 55)는 늘 못 찾아 업무 과중이 남았다). 아무도 없으면 (그 특기를 가진 사람이 하나도 없음) 뽑지 않는다 (지어내지 않는다)
//   그달 못 찾은 분야 · 찾는 실력 · 나라는 그달 다시 찾지 않는다 (TP_TF — 세계 사람을 모두 훑는 일이라). 내보낸 사람 기록 (nr)이 있는 회사는 기억을 쓰지도 남기지도 않는다 (켄고 검수)
let TP_TF = null;
//   찾는 실력은 그 크기의 기대값 (tpTrLE — tpTrL0는 부를 때마다 그때 온 지원자 하나라 흔들린다)
function tpTrLE(s, a) { return U.clamp(Math.round(coStaffLE(a.tier, 'trainer') + (typeof wcoTdV === 'function' ? wcoTdV(s, 'ag:' + a.id, 'sl', 0) : 0)), 5, 95); }
function tpTrAdd(s, a, k, y) {
  const c = wcoOn(s) && s.w.C['ag:' + a.id], L = tpTrLE(s, a) + (c ? ldHdL(s, 'ag:' + a.id) : 0), nr = c && c.nr && Object.keys(c.nr).length ? c.nr : null, fk = nr ? null : k + '|' + L + '|' + (a.mkt || 'kr');
  if (c && ldScout(s, 'ag:' + a.id, 'tr', false, k)) return true; // v391: 작은 회사의 트레이닝 팀장이 더 큰 회사로 (lead.js)
  if (!TP_TF || TP_TF.t !== s.t || TP_TF.w !== s.w) TP_TF = { t: s.t, w: s.w, F: {} };
  let r = fk && TP_TF.F[fk] ? null : tpTrFind(s, k, L, y, a.mkt, nr, TP.trx, (a.mkt || 'kr') === 'kr');
  if (r) tpTrSeat(s, r, y);
  else if (a.mkt && a.mkt !== 'kr') r = tpTrNew(s, k, L, a.mkt, 'new');
  else { if (fk) TP_TF.F[fk] = 1; return false; }
  tpTrPut(s, a.id, k, r, y);
  return true;
}
// v351: 기획사가 찾는 트레이너 실력 (그때 온 지원자 하나 — company.js coStaffL) + 운영 성향 (worldco.js WCO_TDB.sl — 완성도형은 높게 · 저비용형은 낮게)
function tpTrL0(s, a) { return U.clamp(coStaffL(a.tier, 'trainer') + (typeof wcoTdV === 'function' ? wcoTdV(s, 'ag:' + a.id, 'sl', 0) : 0), 5, 95); }
// 한 달: 기획사마다 트레이너를 챙긴다 — 세상을 떠난 사람 · 은퇴할 나이(trr)면 그 일을 끝내고, 분야가 비면 새로 데려오고, 일하는 사람은 모두 내 회사 직원처럼 는다 (coStaffGrow)
//   v296: 가르치던 사람이 떠났는데 남은 막내가 회사가 찾는 실력(coStaffL — 그때 온 지원자 하나의 실력)보다 trt 넘게 못 가르치면 새로 데려온다 (막내는 그대로 남는다). 아니면 막내가 이어 가르친다
//     견준 그 실력으로 데려온다 (켄고 검수: 따로 뽑으면 막내보다 못 가르치는 사람이 와서 막내 자리만 채울 수 있었다)
//   돌려주는 값: { 기획사 id: { 분야: 가르치는 사람 } } (tpAgGrow)
// v389: 돌아온 진짜 사람 트레이너 (r.ret)는 1월마다 세계에서 자란 값을 사람에게 (worldco.js wcoGrow와 같게 — wRealSk)
function tpTrReal(s, r) { if (calM(s) !== 0) return; const x = s.people[r.id]; if (x && x.alive !== false) wRealSk(s, x, r); } // v390: 직장 동료로 만난 트레이너도 (예전엔 r.ret만)
function tpTrMonth(s) {
  wEnsure(s); tpTrEnsure(s, true);
  const y = calY(s), o = {};
  //   v389: 기본 분야 (보컬 · 댄스 · 랩 · 예능)에 더해 그 회사에 있는 분야 모두 (플레이어가 돌려준 악기 트레이너 · v401 연기 — 비어도 새로 뽑지는 않는다)
  for (const a of tpAgs(s)) o[a.id] = tpTrOne(s, a, new Set(TP.trk.concat(Object.keys(s.tp.at[a.id] || {}))), TP.trk, y);
  //   v401: 배우 소속사 (연기 — 음악 기획사와 같게 비면 채운다)
  for (const a of acAgs(s)) { s.tp.at[a.id] = s.tp.at[a.id] || {}; o[a.id] = tpTrOne(s, a, tpTrKs(a), tpTrKs(a), y); }
  //   v388: 버츄얼 기획사 트레이너 (세계 버튜버의 방송 특기 VR.sk — 비어도 채우지 않는다. 더 뽑는 일은 worldco.js wcoStMonth). 은퇴 · 자람은 음악과 같게
  if (typeof vtAgencies === 'function' && s.tp.at) for (const a of vtAgencies()) {
    if (!s.tp.at[a.id] || (typeof wcoMine === 'function' && wcoMine(s, 'ag:' + a.id))) continue;
    o[a.id] = tpTrOne(s, a, Object.keys(s.tp.at[a.id]), [], y);
  }
  return o;
}
// 한 회사의 분야 ks마다: 은퇴 → 비면 채우기 (fill에 있는 분야만) → 자라기. 돌려주는 값 { 분야: 가장 잘 가르치는 사람 }
function tpTrOne(s, a, ks, fill, y) {
  const T = {}, em = typeof wcoEduM === 'function' ? wcoEduM(s, 'ag:' + a.id) : 1; // v351: 장기 성장형의 정기 교육
  for (const k of ks) {
    const f = fill.includes(k), h0 = f ? tpTrBest(tpTrIds(s.tp.at[a.id], k).map(i => s.w.P[i]).filter(r => r && r.ag === a.id && r.tk === k), k) : null, L = tpTrL(s, a.id, k);
    for (const r of L.slice()) if (y - r.by >= TP.trr[0] && U.chance(TP.trr[1])) { tpTrEnd(s, r, y, a.n, true); L.splice(L.indexOf(r), 1); }
    tpTrSet(s, a.id, k, L);
    const L0 = f && L.length && h0 && !L.includes(h0) ? tpTrL0(s, a) : null;
    //   v388: 메우는 일은 한도 안에서만 (분야가 비면 늘) → v389: 그 분야가 널널해지지 않고 그달 아직 뽑거나 내보내지 않았을 때만 (worldco.js wcoTrOk — 기획 ③ · 켄고 검수)
    const H = L.filter(r => !milOn(s, r.id, r)); // v461: 지금 가르치는 사람 (군 복무로 휴직한 사람은 자리만 있다)
    if (f && !H.length) { const r = tpTrHire(s, a, k, L0); L.push(r); H.push(r); }
    else if (L0 != null && tpTeach(tpTrBest(H, k), k) < L0 - TP.trt && (typeof wcoTrOk !== 'function' || wcoTrOk(s, a, k))) { const r = tpTrHire(s, a, k, L0); L.push(r); H.push(r); if (typeof wcoTrTook === 'function') wcoTrTook(s, a); }
    if (H.length) T[k] = tpTrBest(H, k);
    for (const r of H) { const p = { tal: wTalR(s, r), by: r.by }; for (const kk of [teachSk(k), 'edu']) if (r.sk[kk]) wGrow(s, r.sk[kk], kk, CO_ST_GROW, em, p); wScout(s, r, p, 1); tpTrReal(s, r); }
  }
  return T;
}
// v296: 연습생 → 트레이너 (사용자: "전달력 등 교육에 영향을 주는 재능이 높은 애들한테는 아예 처음부터 소속사가 연습생->트레이너로 채용하는 경우도 만들어줘")
//   가르치는 재능(교육 특기의 재능 — 전달력 · 통찰력 · 지능 · 성실성)이 tt[0] 이상인 기획사 연습생은 회사가 처음부터 트레이너감으로 본다 (tpTt):
//   tt[1]살부터 트레이너 곁에서 가르치는 법(교육)도 배우고 (tpAgGrow), 데뷔하지 못한 채 떠나게 되면 (나이가 차거나 그만둠 — 트레이너가 될 수 있는 나이 tra부터)
//   꿈을 접는 대신 그 회사 막내 트레이너가 된다 (그 회사에 막내 자리 trj가 남아 있으면 — 가장 잘하는 분야로). 자리가 없으면 예전처럼 떠나 세계에 남는다 (다른 회사가 데려갈 수 있다)
function tpTt(p) { return talFactor(p, 'edu') >= TP.tt[0]; }
function tpTrJoin(s, r) {
  const a = r.ag && AG[r.ag], y = calY(s);
  if (!a || !s.tp.at || tpMine(s, a) || !wPick(s, r.id, r) || y - r.by < TP.tra[0] || !tpTt({ tal: tpTalR(s, r) })) return false; // v389: 돌아온 진짜 사람도 (tpRetOk)
  let jn = 0, best = null; const KS = tpTrKs(a); // v401: 배우 소속사면 연기
  for (const k of KS) jn += Math.max(0, tpTrL(s, a.id, k).length - 1);
  const wc = typeof wcoOn === 'function' && wcoOn(s) && s.w.C['ag:' + a.id];
  //   v388: 회사마다 그달 한 명 (worldco.js wcoStMonth와 같은 c.hm — 켄고 검수) · v389: 세계 회사 기록이 있으면 막내 수 한도 (TP.trj) 대신 분야 자리만 (아래 wcoTrRoom — 사용자 "한도 없이", 기획 ③)
  if ((!wc && jn >= TP.trj[a.tier]) || (wc && wc.hm === s.t)) return false;
  for (const k of KS) { const v = r.sk[teachSk(k)]; if (v && (!best || v[0] > r.sk[teachSk(best)][0])) best = k; }
  if (!best) return false;
  //   v388: 한도 안에서 → v389: 그 분야가 널널해지지 않을 때만 (worldco.js wcoTrRoom — 한도는 없앰, 사용자 2026-12-22)
  if (typeof wcoTrRoom === 'function' && !wcoTrRoom(s, a, best)) return false;
  tpGone(s, r);
  const w = tpToW(s, r), x = r.ret && s.people[r.id]; delete w.st; delete w.ly; // v499: 예전에 한 번 떠났던 사람이면 그 표시가 남아 있었다 (tpTrSeat와 같게)
  if (!w.sk.edu) w.sk.edu = [1, Math.max(1, rollPot({ tal: tpTalR(s, r) }, 'edu'))];
  tpTrPut(s, a.id, best, w, y);
  if (x && x.alive !== false) { x.job = trFieldN(best); wRealSk(s, x, w); }
  if (wc) wc.hm = s.t;
  return true;
}
// 트레이너가 처음 생기는 때 (새 세계 · v294까지의 저장): 기획사마다 트레이너를 데려오고, 기획사 연습생이 그 회사에서 배웠을 만큼을 한 달씩 따라잡는다 (켄고 검수)
//   처음 세계의 연습생은 들어간 달을 지난 2년 반 사이로 섞어 두는데(tpAgTake init), 배운 적 없이 바로 데뷔할 수 있었다
//   그달의 업계 데뷔(tpDebut — npcMonth가 tpMonth보다 먼저 돈다) · 회사 맡기(company.js hireMake — 내 회사 이름을 넣기 전)보다 먼저 한다
//   cur: 이달 자람이 아직 남았는지 (없으면 이달 풀의 한 달 tpMonth가 아직 안 돌았는지로 본다 — s.tp.mt)
//   처음 한 번만 하는 큰 일이라, 오류가 나도 그달이 끊기지 않게 한다 (켄고 검수 — 빈 자리는 다음 달부터 평소처럼 채우고, 남은 따라잡기는 건너뛴다)
function tpTrEnsure(s, cur) {
  if (!tpOn(s)) return;
  if (s.tp.at) { acEnsure(s, cur); return; } // v401
  try {
    wEnsure(s);
    const o = {};
    for (const a of tpAgs(s)) { const T = o[a.id] = {}; for (const k of TP.trk) T[k] = tpTrHire(s, a, k, null, true); }
    s.tp.at = s.tp.at || {};
    tpAgCatch(s, o, cur != null ? cur : s.tp.mt !== s.t);
  } catch (e) {
    s.tp.at = s.tp.at || {};
    console.warn('[연습생 풀] 기획사 트레이너를 처음 데려오다 멈췄다 — 빈 자리는 다음 달부터 채운다', e);
  }
  acEnsure(s, cur); // v401: 배우 소속사 (actteam.js)
}
// 따라잡기: 들어간 다음 달부터 (데려가는 tpAgTake는 그달 자람이 끝난 뒤 — tpMonth 끝) 지난달까지 (cur — 이달 자람은 tpMonth가 한다) 또는 이달까지
//   m달 전의 나이로 (지망생이 될 수 있는 나이 TP.age부터만)
function tpAgCatch(s, TR, cur) {
  const y = calY(s), c = calM(s), m0 = cur ? 1 : 0;
  for (const r of s.tp.L) {
    const T = r.ag && TR[r.ag];
    if (!T || r.am == null) continue;
    const n = Math.min(s.t - r.am - 1, 12 * (y - r.by - TP.age[r.k][0]) + c), tal = tpTalR(s, r);
    for (let m = n; m >= m0; m--) tpAgGrow(s, r, { tal, by: r.by + Math.max(0, Math.ceil((m - c) / 12)) }, T);
  }
}
// 기획사 연습생의 한 달 — 내 회사 연습생과 같은 식 (company.js coTrainMonth · coTrainM · coTeachLv). T: 그 회사 트레이너 { 분야: 기록 }
//   그 분야 트레이너가 있으면 없던 특기도 달마다 35%로 배우기 시작한다. 연습량은 음악 연습생이 CO_GT.b × coGrT(가르치는 실력) (v493 — company.js), 버츄얼은 3.5 × (1 + 가르치는 실력/30), 예능은 1
//   연습실: 그 회사 장비 단계(AGENCIES eq — 내가 그 회사 연습생일 때 쓰는 단계)의 특기 연습실이 다 있다고 본다. 연습생은 가장 잘하는 특기의 방에 있어
//   그 방의 특기는 등급 배율(coRMul — v493: 음악 방과 연기 · 예능 방이 다르다)을 다 받고 그 방 트레이너가 조금 더 잘 가르친다(CO_TR_NEAR). 다른 특기는 배율의 절반 (1 + (배율 − 1)/2)
// v298: ne — 가르치는 법은 배우지 않는다 (업계에서 활동하는 가수 — wSingY)
// v302: 기획사 연습생이 회사에서 배우는 특기 (아이돌 — 트레이너 분야 TP.trk, 밴드 — 파트 · 보컬 · 작곡, 버츄얼 — 방송 특기). 학교 수업 시간(school.js schLesson)은 이것 밖의 학과 특기
function tpAgKs(r) { return r.k === 'idol' ? TP.trk : r.k === 'band' ? tpBandK(r) : r.k === 'act' ? TP.sk.act : TP.sk.vt; }
function tpAgGrow(s, r, p, T, ne) {
  const a = AG[r.ag], mu = r.k === 'idol' || r.k === 'band' /* v493 */, ks = tpAgKs(r), gw = tcGw(s, r); // v412: gw
  for (const k of ks) if (k && !r.sk[k] && T[k] && U.chance(0.35)) r.sk[k] = [1, Math.max(1, rollPot(p, k))]; else if (k && r.sk[k] && r.sk[k][2]) r.sk[k].length = 2; // v426: 이제 회사에서 배운다
  const cu = r.cu && r.ag ? r.cu : null, K = cu ? ks.filter(k => k && r.sk[k]).length : 0; // v402
  let best = null;
  for (const k of ks) if (k && r.sk[k] && (!best || r.sk[k][0] > r.sk[best][0])) best = k;
  const seat = best ? coRoomOf0(best) : null; // v366: 세계는 v365 방 목록 그대로 (company.js CO_ROOMS0)
  for (const k of ks) {
    const v = k && r.sk[k], cn = cu ? cuAmt(cu, K, k) : 1;
    if (!v || !cn) continue;
    const rm = coRoomOf0(k), near = !!(rm && seat && rm.id === seat.id), tl = cu ? cuWTl(s, a, r.ta && r.ta[k], k) * (near ? CO_TR_NEAR : 1) : T[k] ? tpTeach(T[k], k) * (near ? CO_TR_NEAR : 1) * tpTrOvM(s, a, k) : 0; // v388: 업무 과중
    const m = rm ? coRMul(rm.id, a && a.eq || 1) : 1, half = 1 + (m - 1) / 2, gb = (r.k === 'act' ? AC.tr : k === 'variety' && r.k !== 'vt' ? 1 : mu ? CO_GT.b : 3.5) * gw * (mu ? coGrT(tl) : 1 + tl / 30) * (cu ? cn * cuWF(s, { q: r, id: r.id, tr: r.tr }, k) : 1), gm = rm ? (near ? m : half) : 1;
    wGrow(s, v, k, gb, gm, p); if (k === 'variety' && tl > 0) persW(s, r, gb, gm, p, 1, 1); // v458: 예능 수업
  }
  // v296: 트레이너감(tpTt)은 tt[1]살부터 트레이너 곁에서 가르치는 법(교육)도 배운다 (한 달 연습량 tt[2] — 연습생 일 곁다리)
  if (!ne && calY(s) - p.by >= TP.tt[1] && tpTt(p)) { if (!r.sk.edu) r.sk.edu = [1, Math.max(1, rollPot(p, 'edu'))]; wGrow(s, r.sk.edu, 'edu', TP.tt[2], 1, p); }
}
// 업계 신인 데뷔 (npc.js npcDebut). 데뷔할 만한 사람이 없으면 null — 그달은 데뷔를 미룬다
//   아이돌 그룹: 한 기획사의 같은 성별 연습생 4~7명 (데뷔할 나이 · 회사에서 반 년 넘게 배운 사람 가운데 잘하는 순). 데뷔할 사람이 넷 넘는 회사 · 성별 가운데 그런 사람이 많은 곳일수록 먼저
//   솔로 가수: 기획사 연습생 한 명 — 보컬이 가장 잘하는 특기인 사람 가운데 보컬이 좋을수록 먼저
//   밴드: 지망생 4~5명 (보컬 · 기타 · 베이스 · 드럼, 반은 키보드까지 — 파트가 겹치지 않게). 마음 맞는 사람끼리 모이니 실력으로 고르지 않는다. TP.bag 확률로 기획사와 계약하고 나온다
//   멤버 이름은 그룹 기록에 남는다 (n.mb). 데뷔한 사람은 풀을 떠난다. 버튜버 · 배우 · 예능인 · 모델 · 성우 · 웹툰 · 웹소설 작가는 v319부터 npcWDebut
const TP_DEB = { idolg: 1, solo: 1, band: 1 };
function tpLv(r, ks) { const V = ks.filter(k => r.sk && r.sk[k]).map(k => r.sk[k][0]).sort((p, q) => q - p).slice(0, 2); return V.reduce((p, q) => p + q, 0) / Math.max(1, V.length); }
// v296: 신인 실력 · 스타성 — 멤버의 실제 값으로 내 쪽과 같은 식 (예전에는 멤버 수준의 평균을 예전 신인 분포에 얹었다 — TP.dz)
//   아이돌 그룹: 내 회사 그룹과 같은 식 (company.js coPower — 메인보컬 · 메인래퍼 · 비주얼은 music.js assignIdolPos 차례로, 데뷔조로 맞춘 합은 없음)
//   솔로 가수(기획사 연습생 — 보컬이 TP.deb.solo부터이고 다른 특기가 보컬 + 8 안쪽, v493): 내가 보컬형 솔로일 때와 같은 식 (music.js soloScore — 보컬 · 춤 조금 · 외모)
//   밴드 · 싱어송라이터: 내 회사 밴드와 같은 식 (coPower — 자기 파트 평균 0.7 · 가장 잘하는 보컬 0.3 · 가장 좋은 외모). 싱어송라이터는 혼자 하는 밴드로 본다
//   스타성: 내 회사 그룹과 같은 식 (company.js coMakeGroup — 멤버 스타성 평균 ± 6, 10~98)
function tpQ(s, r) { const sk = {}; for (const k in r.sk) sk[k] = { lv: r.sk[k][0] }; return { sk, tal: tpTalR(s, r), pt: r.pt }; }
function tpPow(s, f, M) { return tpPowQ(f, M.map(r => tpQ(s, r))); }
// v298: Q — { sk: { 특기: { lv } }, tal, pt } (진짜 사람도 그대로 넘길 수 있다 — 업계로 돌아가는 팀, company.js coNpcBack)
function tpPowQ(f, Q) {
  const avg = g => Q.reduce((a, q) => a + g(q), 0) / Q.length, top = g => Math.max(...Q.map(g));
  if (f === 'band') return avg(q => lv(q, q.pt)) * 0.7 + top(q => lv(q, 'vocal')) * 0.3 + (top(q => q.tal.looks) - 50) * 0.05;
  if (f === 'solo' || f === 'srap' /* v476: 랩으로 시작한 솔로 (wPowF) — 플레이어의 래퍼형과 같은 식 (music.js soloScore) */) return 0.85 * (soloOne(lv(Q[0], f === 'srap' ? 'rap' : 'vocal')) + soloDanceB(Q[0])) + talB(Q[0].tal.looks, false);
  const left = Q.slice(), take = g => { const b = left.slice().sort((x, y) => g(y) - g(x))[0]; left.splice(left.indexOf(b), 1); return b; };
  const mv = take(q => lv(q, 'vocal')), mr = left.length ? take(q => lv(q, 'rap') + lv(q, 'dance') * 0.1) : null, vs = left.length ? take(q => q.tal.looks) : null;
  return lv(mv, 'vocal') * 0.25 + (mr ? lv(mr, 'rap') : 0) * 0.15 + avg(q => lv(q, 'dance')) * 0.25 + avg(q => Math.max(lv(q, 'vocal'), lv(q, 'rap'))) * 0.25 + avg(q => lv(q, 'variety')) * 0.1 + (vs ? (vs.tal.looks - 50) * 0.15 : 0);
}
function tpStar(s, M) { return Math.round(U.clamp(M.reduce((a, r) => a + tpTalR(s, r).star, 0) / M.length + U.normal(0, 6), 10, 98)); }
// v286: free면 밴드가 소속 없이 나온다 (레이블이 영입할 소속 없는 음악가가 모자랄 때 — npcIndie)
// v404 fix: 데뷔할 사람이 이미 정해진 때 (오디션 프로그램에서 끝까지 남은 풀 기록들 — audition.js)
function tpDebut(s, f, free, fix) {
  tpEnsure(s); tpTrEnsure(s);
  const y = calY(s), L = s.tp.L;
  let M = null, o = null;
  if (fix) {
    const r = fix[0], a = AG[r.ag]; M = fix.map(r => [r, tpLv(r, TP.sk.idol)]);
    if (f === 'idolg') tpDmRec(s, fix);
    o = Object.assign(f === 'solo' ? { n: r.n, g: r.g, by: r.by, io: 1 } : {}, { ag: a ? a.n : '소속 없음' });
  } else if (f === 'band') {
    const C = L.filter(r => r.k === 'band' && !r.ag && wPick(s, r.id, r, 'deb') && y - r.by >= TP.deb.band[0] && !(r.pw && r.pw[0] === 'me')); // v389: 돌아온 밴드 연습생도
    //   v455: 회사와 약속한 아이 (prodigy.js)가 있으면 그 회사가 그 아이를 넣어 밴드를 만든다
    const W1 = free ? null : C.find(r => r.pw && r.pw[1] <= s.t && AG[r.pw[0].slice(3)]), cg = W1 && W1.pw[0];
    M = [];
    for (const pt of ['vocal', 'guitar', 'bass', 'drum'].concat(U.chance(0.5) || W1 && W1.pt === 'keyboard' ? ['keyboard'] : [])) {
      const X = C.filter(r => r.pt === pt && (!r.pw || r.pw[0] === cg));
      if (!X.length) { if (pt === 'keyboard') break; return null; }
      const r = W1 && X.find(q => q === W1) || U.pick(X); M.push([r, r.sk[pt] ? r.sk[pt][0] : 0]);
    }
    const BA = tpAgs(s).filter(a => a.mkt === 'kr' && !(typeof wcoOvMk === 'function' && wcoOvMk(s, 'ag:' + a.id))); // v388: 마케팅 팀이 모자라 일을 줄이는 기획사는 빼고
    o = { ag: W1 ? AG[cg.slice(3)].n : !free && BA.length && U.chance(TP.bag) ? U.wpick(BA, a => a.con === '밴드 사운드' ? 3 : a.tier === 1 ? 2 : 1).n : '소속 없음' };
    //   v472: 미성년 자녀가 있으면 회사와 계약하기 전에 부모에게 묻는다 — 동의하면 그 회사가 다음에 내는 밴드에 (위 W1)
    { const a = o.ag !== '소속 없음' && tpAgs(s).find(a => a.n === o.ag); let w = 0; if (a) for (const [r] of M) if (kidAsk(s, r, 'ag:' + a.id, 'bnd')) w = 1; if (w) return null; }
  } else {
    // v298: 한국 기획사 연습생만 (업계 목록은 한국만 — 일본 · 미국 기획사 연습생은 데뷔하지 않고 내 동기 · 데뷔조가 된다)
    //   v351: 데뷔까지 최소 달은 운영 성향마다 (완성도형 14 · 장기 성장형 9 — worldco.js WCO_TDB.dm). 아이돌 그룹이 하나도 없는 기획사는 예전대로
    const has = new Set((s.npc ? s.npc.L : []).filter(n => n.f === 'idolg').map(n => n.ag)), DM = {}, OV = {}, ov = id => OV[id] != null ? OV[id] : (OV[id] = typeof wcoOvMk === 'function' && wcoOvMk(s, 'ag:' + id));
    const dm = id => DM[id] != null ? DM[id] : (DM[id] = f === 'idolg' && has.has(AG[id].n) && typeof wcoTdV === 'function' ? wcoTdV(s, 'ag:' + id, 'dm', TP.deb.idol[1]) : TP.deb.idol[1]);
    //   성향 기준으로 데뷔할 팀이 없으면 예전 기준 (6개월)으로 (Codex 검수: 완성도형 · 장기 성장형만 남으면 그달 데뷔가 사라졌다 — 업계 한 해 데뷔 수는 그대로)
    //   v404: 오디션 프로그램에 나가는 사람 · 그해 데뷔 오디션을 여는 회사의 새 그룹은 빼고
    const AI = auSet(s), hy = auHostY(s);
    const okA = st => r => r.ag && r.k === 'idol' && !AI.has(r.id) && !(f === 'idolg' && r.ag === hy) && wPick(s, r.id, r, 'deb') && y - r.by >= TP.deb.idol[0] && AG[r.ag] && s.t - r.am >= (st ? dm(r.ag) : TP.deb.idol[1]) && AG[r.ag].mkt === 'kr' && !tpMine(s, AG[r.ag]) && !ov(r.ag), ok = okA(true); // v388: 마케팅 팀이 모자라 일을 줄이는 기획사는 새 데뷔를 미룬다
    if (f === 'idolg') {
      const grp = q => { const P = {}; for (const r of L) if (q(r)) (P[r.ag + r.g] = P[r.ag + r.g] || []).push(r); return Object.values(P).filter(x => x.length >= 4); };
      let C = grp(ok);
      if (!C.length) C = grp(okA(false));
      if (!C.length) return null;
      // v286: 아이돌 그룹이 하나도 없는 기획사의 연습생이 먼저 데뷔한다 (그런 곳이 여럿이면 그 가운데서 예전처럼 고른다. 데뷔할 연습생이 모자라면 기다린다)
      //   사용자: "아무리 소형이라도 1팀은 있는 게 정상이지 않음? 아이돌 그룹이 없는 회사가 왜 기획사야" — 업계 쪽만 한다 (회사를 맡는 순간 신인 그룹을 만들지는 않는다)
      //   봇(업계만 40인생 × 30년): 아이돌 그룹이 없는 달 소형 3.8% → 1.5% · 중형 1.5% → 0.3% · 대형 0.15% → 0.01%, 그런 때가 이어지는 길이 가운데값 17 → 7달(가장 길 때 102 → 46달)
      //   남는 것은 새로 생긴 기획사(coBust)가 같은 성별 연습생 넷이 데뷔할 만큼 자라기를 기다리는 때다. 한 해 업계 신인 아이돌 그룹 수는 그대로 (3.29 → 3.40 — 흔들림 안)
      //   v351: 데뷔할 회사를 고르는 무게에 운영 성향 (신인 육성형 · 유행형은 자주, 유명인 영입형 · 완성도형은 드물게 — WCO_TDB.db)
      const E = C.filter(x => !has.has(AG[x[0].ag].n));
      const X = U.wpick(E.length ? E : C, x => x.length * (typeof wcoTdW === 'function' ? wcoTdW(s, 'ag:' + x[0].ag, 'db') : 1));
      M = X.map(r => [r, tpLv(r, TP.sk.idol) + TQ.deb * tqRel(s, r) + auPk(s, r)]).sort((p, q) => q[1] - p[1]).slice(0, U.int(4, 7)); // v403: 월말평가를 많이 통과한 연습생이 먼저 (monthly.js)
    } else {
      const C = L.filter(r => ok(r) && r.sk.vocal && r.sk.vocal[0] >= TP.deb.solo && TP.sk.idol.every(k => !r.sk[k] || r.sk[k][0] <= r.sk.vocal[0] + 8)); // v493: 기획사는 보컬이 30은 되는 연습생만 솔로로 데뷔시킨다 (예전에는 10대도 데뷔했다). 보컬이 가장 높지 않아도 8 안쪽이면 된다
      if (!C.length) return null;
      const r = U.wpick(C, x => x.sk.vocal[0] * tqW(s, x)); // v403 · v493: 제곱 → 그대로 (데뷔할 만한 사람만 남긴 뒤라)
      M = [[r, r.sk.vocal[0]]];
      o = { n: r.n, g: r.g, by: r.by, io: 1 };
    }
    const a = AG[M[0][0].ag];
    if (f === 'idolg' && M.length > 1) tpDmRec(s, M.map(x => x[0])); // v358: 세계 데뷔조가 실제로 연습한 달 (내 경영 성향의 기준 — company.js coTdNear)
    o = Object.assign(o || {}, { ag: a ? a.n : '소속 없음' });
  }
  if (M.length > 1) o.mb = M.map(x => x[0].n);
  o.sk = Math.round(U.clamp(tpPow(s, f, M.map(x => x[0])), 1, 100));
  o.st = tpStar(s, M.map(x => x[0]));
  const ids = M.map(x => x[0].id);
  // v290: 데뷔한 사람은 풀을 떠나 세계의 사람으로 남는다 (번호 · 이름 · 얼굴 · 성격 · 재능 · 특기 그대로 — wFromTp). 업계 기록은 그 번호로 잇는다 (n.pi)
  //   v305: 재학생 · 졸업한 지 5년 안 졸업생의 데뷔는 그 학교 실적 (school.js schDebut — 학교 명성)
  //   v389: 돌아온 진짜 사람은 그 사람 그대로 (세계 기록을 고치고 마지막 풀 값을 사람에게 — tpToW) — 업계 그룹 멤버로
  for (const x of M) { tpGone(s, x[0]); tpToW(s, x[0]); tpDebP(s, x[0], f); if (typeof schDebut === 'function') schDebut(s, x[0]); }
  s.tp.L = L.filter(r => !ids.includes(r.id));
  o.pi = ids;
  if (M.length > 1 && o.ag && o.ag !== '소속 없음' && typeof wcoAc === 'function') wcoAc(s, o.ag, 1); // v351: 카드 '최근 행보' (데뷔한 팀)
  //   v381: 데뷔 팬은 소속사 크기 · 멤버로 (플레이어 그룹과 같은 표), 데뷔 앨범 (아이돌 그룹은 데뷔조 동안 만들어 둔 앨범으로 다음 달에)
  const n = npcMake(s, f, true, o);
  waDebF(s, n); waDebut(s, n);
  { const v = auAfTake(s, M.map(x => x[0])); if (v) npcSetFans(n, npcFans(n) + v); } kidDebFan(s, n); /* v472 */ // v404: 방송으로 얻은 이름값의 절반이 첫 팬에
  return n;
}
// ───── v319 (14-5): 지어낸 사람 걷어 내기 ② — 업계 신인 (배우 · 예능인 · 모델 · 성우 · 웹툰 · 웹소설 작가 · 버튜버)도 세계의 지망생에서 ─────
// 예전에는 이 분야의 빈자리에 그 자리에서 지어낸 신인이 들어왔다 (npcMake rookie — 이름 · 실력 모두 새로). 이제 음악 쪽(tpDebut)처럼 세계에 실제로 있는 사람이 데뷔한다
//   버튜버: 지망생 풀의 버츄얼 지망생 (기획사에 들지 않은 NPC_WD.vt살 넘은 사람 — 실력은 TP.sk.vt 가운데 잘하는 둘, tpLv)
//   다른 분야: 19살에 풀을 떠난 세계 사람 (꿈을 접음 st 3 · 일 없음 · 한국 사람 · 19~32살) 가운데 그 일의 특기(work.js IND_JOBS — 배우 연기, 예능인 예능, 웹툰 작가 그림 · 극본 …)가 min 넘는 사람
//     켄고 검수: 학교를 마칠 때 정한 진로(school.js hs[9] — schCrOf: 배우 · 모델 · 예능인 · 성우 · 웹툰)가 그 분야인 사람이 먼저 (NPC_WD.cr — school.js가 '14-5에서 이 기록을 보고 시작한다'고 둔 것).
//     그런 사람이 없을 때만 진로와 상관없이 (학교 기록이 없는 앞 세대 · 웹소설 — 진로 코드가 없어 웹툰 진로)
//     모델은 연기 30% · 외모와 운동신경 70% (school.js schCrLv와 같게), 성우는 연기 70% · 목소리 재능 30%. 업계 인물과 이름이 같은 사람은 빼고 (본명을 쓰는 분야 — 이름으로 찾는 곳이 헷갈리지 않게)
//   고르기: 그 분야에서 가장 잘하는 NPC_WD.top명 가운데 하나 (회사가 눈에 띄는 사람을 데려간다). 신인 실력(n.sk)은 그 사람의 실제 특기 — 둘이면 주 특기 70% · 둘째 30% (웹툰 작가 그림 · 극본)
//     봇 (20년, 10년째 후보): 배우 · 모델 · 성우 후보 2천여 명 — 가장 잘하는 사람 81 · 다섯째 69 · 상위 10% 27 · 가운데 18 (예능인 84 · 78 · 41 · 16, 웹툰 35 · 30 · 22 · 14, 웹소설 34 · 31 · 23 · 16)
//     실력² 무게로 고르면 배우 41 · 웹툰 22, 아무나 넷 가운데 가장 잘하는 사람이면 배우 35 · 웹툰 30이라 예전 지어낸 신인(평균 48)보다 크게 낮았다
//   이름 · 얼굴 · 성격 · 재능 · 특기는 세계 기록 그대로
//   버튜버는 캐릭터 이름, 웹툰 · 웹소설 작가는 반은 필명 (예전 npcName과 같게)
//   데뷔할 만한 사람이 없으면 null — 그달 데뷔를 미룬다 (그 자리에서 만들지 않는다)
const NPC_WD = { age: [19, 32], vt: 18, min: 20, top: 10, cr: { actor: ['actor'], variety: ['variety'], model: ['model'], voice: ['voice'], webtoon: ['webtoon', 'illust'], webnovel: ['webtoon'] } };
function npcWdKs(f) { const J = typeof IND_JOBS !== 'undefined' && IND_JOBS[NPC_F[f].n]; return J ? Object.keys(J.sk) : []; }
function npcWdLv(r, ks, f, s) {
  const v = k => r.sk && r.sk[k] ? r.sk[k][0] : 0;
  if (f === 'model' || f === 'voice') { const tl = wTalR(s, r); return f === 'model' ? v('acting') * 0.3 + (tl.looks + tl.athletic) / 2 * 0.7 : v('acting') * 0.7 + tl.voice * 0.3; }
  return ks.length > 1 ? v(ks[0]) * 0.7 + v(ks[1]) * 0.3 : v(ks[0]);
}
// 후보 가운데 가장 잘하는 top명 가운데 하나 (lv: 실력)
function npcWdBest(C, lv) { return U.pick(C.map(q => [q, lv(q)]).sort((p, q) => q[1] - p[1]).slice(0, NPC_WD.top))[0]; }
function npcWdName(s, f, r) {
  const gen = f === 'vtuber' ? () => vtRpRaw(r.g) : (f === 'webtoon' || f === 'webnovel') && U.chance(0.5) ? () => ytNick() : null;
  if (!gen) return r.n;
  let n = '';
  for (let i = 0; i < 40; i++) { n = gen(); if (!nameTaken(n) && !s.npc.L.some(x => x.n === n) && n !== me(s).name) break; }
  return n;
}
// v321: 내 작품에 나온 무명 배우 · 성우 (세계 사람으로 만든 업계 사람 — 내 회사 사람이 아닌)도 그 분야 업계 신인이 될 수 있다 (그 사람 그대로)
//   v326: 지금 내 제자 (데뷔한 연기 신인)는 빼고 (켄고 검수)
function npcWdMet(x, f) { return x.ind && x.rel !== '나' && !x.coT && x.alive !== false && x.rel !== '제자' && typeof WA !== 'undefined' && WA.f[x.job] === f; }
function npcWDebut(s, f) {
  const y = calY(s);
  let r = null, v = 0;
  if (f === 'vtuber') {
    tpEnsure(s);
    //   켄고 검수: 일본 버츄얼 지망생(m)은 업계에 데뷔하지 않는다 (해외 연습생과 같게)
    const C = s.tp.L.filter(q => q.k === 'vt' && !q.ag && !q.pw /* v455: 약속한 회사가 있다 */ && !q.m && wPick(s, q.id, q, KID_F.vtuber) && !(kidOwnId(s, q.id) && y - q.by < 19) /* v475: 자녀도 어른이 되면 */ && y - q.by >= NPC_WD.vt);
    if (!C.length) return null;
    const q = npcWdBest(C, q => tpLv(q, TP.sk.vt));
    v = tpLv(q, TP.sk.vt);
    tpGone(s, q); tpToW(s, q); tpDebP(s, q, f); /* v475: 만난 사람은 이미 있는 세계 기록에 */ if (typeof schDebut === 'function') schDebut(s, q);
    s.tp.L = s.tp.L.filter(x => x !== q);
    r = s.w.P[q.id];
  } else {
    if (f === 'actor' && U.chance(AC.deb.p)) { const n = acDebut(s); if (n) return n; } // v401: 배우 소속사 연습생부터 (actteam.js). 소속 없이 데뷔하는 길은 그대로
    const ks = npcWdKs(f);
    if (!ks.length) return null;
    const C = [], CR = [], cr = NPC_WD.cr[f] || [], nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name])), lv = q => npcWdLv(q, ks, f, s);
    for (const id in s.w.P) {
      const q = s.w.P[id], a = y - q.by;
      //   v326: 진짜 사람이면 진짜 사람의 특기를 세계 기록에 먼저 맞추고 본다 (wSeen — 켄고 검수: 멈춘 세계 기록 값으로 실력을 봤다)
      if (q.st !== 3 || q.sj || q.tm || q.ag || q.sct || q.ij != null || q.m || !q.sk || !q.sk[ks[0]] || milOn(s, id, q) /* v461 */ || s.people[id] && !((npcWdMet(s.people[id], f) && !kidShut(s, id, KID_F[f]) || wPick(s, id, q, KID_F[f])) && wSeen(s, s.people[id], true)) || a < NPC_WD.age[0] || a > NPC_WD.age[1] || nm.has(q.n) || lv(q) < NPC_WD.min) continue;
      C.push(q);
      if (typeof schCrOf === 'function' && cr.includes(schCrOf(q.hs))) CR.push(q);
    }
    if (!C.length) return null;
    r = npcWdBest(CR.length ? CR : C, lv);
    v = lv(r);
    if (typeof schDebut === 'function') schDebut(s, r);
  }
  if (!r) return null;
  delete r.st; delete r.ly;
  return npcMake(s, f, true, { n: npcWdName(s, f, r), g: r.g, by: r.by, sk: Math.round(U.clamp(v, 1, 100)), pi: [r.id] });
}
// ───── v364: 세계 공채 신인 (14-7 — 기획-v364.md) ─────
// 예능인 신인은 3월 개그맨 공채 (결과 5월 — 플레이어와 같게 두 달 뒤), 성우 신인은 방송사마다 다른 공채 달 (결과 다음 달 — game.js gongMap)에만 들어온다
//   s.npc.gq: { variety: 몫, vo: { 방송사 번호: 몫 } } — 빈자리마다 굴려 신인이 필요하면 (예전에 바로 데뷔하던 자리) 다음 회차 몫에 더한다 (빈자리 수까지만)
//   결과 달에 그때 빈자리만큼만 세계에 있는 실제 인물이 데뷔한다 (npcDebut — 데뷔할 만한 사람이 없으면 미달). 남은 몫은 버린다. 처음 채우기 · 작품 발탁은 그대로
const NPC_GONG = { variety: 1, voice: 1 };
function npcGq(s) { return s.npc.gq = s.npc.gq || { variety: 0, vo: {} }; }
function npcGongQ(s, f, need) {
  const G = npcGq(s);
  if (f === 'variety') { if (G.variety < need) G.variety++; return; }
  if (Object.values(G.vo).reduce((a, b) => a + b, 0) >= need) return;
  //   가장 먼저 열리는 방송사 공채에 (이달이 그 방송사 공채 달이면 이달 — 결과는 다음 달)
  const c = calM(s) + 1, L = VO_BCS.filter(x => x && !x.off), dd = x => (gongBcM(s, x) - c + 12) % 12; if (!L.length) return;
  const x = L.reduce((p, q) => dd(q) < dd(p) ? q : p);
  G.vo[x.id] = (G.vo[x.id] || 0) + 1;
}
function npcGongMonth(s) {
  const G = s.npc.gq; if (!G) return;
  const c = calM(s) + 1, go = (f, k) => { const n = Math.min(k, NPC_F[f].cnt - npcSeatN(s, f)); for (let i = 0; i < n; i++) npcDebut(s, f); };
  if (c === (GONG_GAG + 1) % 12 + 1 && G.variety) { go('variety', G.variety); G.variety = 0; }
  for (const id in G.vo) { const x = DIST[id]; if (!x || x.off) { delete G.vo[id]; continue; } if (c === gongBcM(s, x) % 12 + 1) { go('voice', G.vo[id]); delete G.vo[id]; } }
}
// ───── v286: 연습생 풀 3단계 — 내 동기 · 데뷔조 · 밴드 사람 · 버츄얼 아이돌 동기도 풀에서 ─────
// 사용자: "3단계도 시작해" (3단계 = 내 동기 · 데뷔조, 버츄얼 아이돌 동기, 밴드 지원자 · 레이블 음악가, 회사를 맡을 때 이미 데뷔한 그룹 멤버)
// 예전에 그 자리에서 만들던 사람 대신 풀의 지망생 · 기획사 연습생이 사람이 된다 — 이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 환생은 풀 그대로. 사람이 되면 풀을 떠난다
// v297: 실력도 풀 그대로 — 풀에서 실제로 자란 특기 [레벨, 한계]를 그대로 가져온다 (tpReal)
//   v286~v296에는 실력을 예전에 만들던 사람과 같은 크기로 옮겼다 (그 기획사 오디션 문턱에 맞춘 목표 ± 풀에서의 순위 — TP_LIFT · tpZ · tpLift, 없앴다)
//   사용자: "다음 ㄱㄱ" (v297 — 동기 · 데뷔조 · 밴드 멤버 · 버츄얼 동기를 실제 값으로), (버츄얼 지망생이 약하다고 여쭙자) "실제값+연습도 보강하고 기본적으로 연습생 기간도 길게 해서 ㄱㄱ"
//   한국 기획사 동기 · 데뷔조는 그 회사 트레이너 · 연습실만큼 자라 예전보다 세다 (v295 — 16~19살 소형 41 · 중형 53 · 대형 60쯤). 달라진 만큼은 14-11에서 맞춘다
// v298: 일본 · 미국 기획사의 동기 · 멤버도 풀의 그 나라 사람 (예전에는 풀에 그 나라 사람이 없어 새로 만들었다)
// 풀 사람을 동기 · 멤버로 (o: rel · job · met · aff, add: 처음부터 배우기 시작하는 특기 — tpReal). 풀을 떠난다
function tpMate(s, r, o, add) {
  const x = tpMakeP(s, r, Object.assign({ aff: 35 }, o));
  tpReal(s, x, r, add);
  x.ind = true; x.contactT = s.t; if (x.rel === '동기' && r.am != null) x.tam = r.am; // v404: 그 회사에 들어온 달 (audition.js)
  tpTake(s, [r.id]);
  return x;
}
// ── 아이돌 · 솔로 연습생의 동기, 데뷔조 ──
// 그 기획사(ag)의 아이돌 연습생 가운데 아직 사람이 아닌 g 성별이고 내 나이(a)와 4살 안쪽인 사람 (예전 동기 · 멤버도 내 나이 ±3살이었다 — music.js makeMusicMate)
//   모자라면 기획사가 지망생에서 n명까지 더 데려온다 (그 회사 크기 · 눈으로 — tpAgTake와 같게. v304: 재학생이면 학교 au에 — school.js schAgIn)
//   v351: 눈은 예전대로 크기마다 (TP.te — 내 동기 · 데뷔조를 채우는 길이라 회사의 실제 눈은 v355 '내가 소속일 때'에서. Codex 검수)
function tpAgTrs(s, ag, g, n, a) {
  tpEnsure(s);
  const y = calY(s), AI = auSet(s), ok = r => Math.abs(y - r.by - a) <= 4, L = s.tp.L.filter(r => r.ag === ag.id && r.k === 'idol' && r.g === g && !s.people[r.id] && !AI.has(r.id) && ok(r));
  if (L.length < n) for (const r of tpPick(s, 'idol', g, n - L.length, ag.tier, TP.te[ag.tier], ok, null, ag.mkt)) { if (kidOwnId(s, r.id)) continue; /* 자녀는 오디션을 보고 들어간다 */ r.ag = ag.id; r.am = s.t; L.push(r); if (typeof schAgIn === 'function') schAgIn(s, r, ag); }
  return L;
}
// 내 동기 · 데뷔조 멤버 n명 (music.js startTrainee · makeGroup, idolev.js 마지막 한 자리). o: rel · job · met
//   best면 잘하는 차례(데뷔조 — 업계 신인 tpDebut와 같게), 아니면 들어온 때가 나와 가까운 차례(동기). v297: 실력은 그 회사에서 실제로 자란 그대로
//   (예전 데뷔조 멤버는 예능도 만들어 줬다. 기획사 연습생은 예능 트레이너에게서 거의 다 배우고, 아이돌 멤버가 예능을 따로 연습하는 길은 없어 1레벨로 붙이지 않는다 — 켄고 검수)
function tpTrPpl(s, ag, g, n, a, o, best) {
  if (n <= 0) return [];
  return tpAgTrs(s, ag, g, n, a).sort(best ? (p, q) => tpLv(q, TP.sk.idol) - tpLv(p, TP.sk.idol) : (p, q) => Math.abs(s.t - p.am) - Math.abs(s.t - q.am)).slice(0, n).map(r => tpMate(s, r, o));
}
// ── 밴드 ──
// 밴드 멤버의 재능은 지망생 그대로다. 예전에 그 자리에서 만들 때(bandMate)는 음악 · 리듬(보컬은 음악 · 스타성)을 8~22 올려 줬다
//   봇: 구인 글 멤버 음악 재능 평균 60 → 50, 밴드로 차트 1위까지 가는 인생 36.8% → 28.4% (예전처럼 올려 보면 44.2%)
//   사용자: "37%랑 28% 정도면 큰 차이는 아니라고 생각함. 일단 그대로 놔둬"
// v294: 지원할 나이가 된 사람만 (그 전에는 아이로 풀에 있으면서 자라기만 한다 — 동기 · 멤버 · 순위를 볼 때 넣지 않는다. 예전 풀과 같은 나이)
function tpOfAge(r, y) { return y - r.by >= TP.age[r.k][0]; }
// 밴드 지망생 가운데 파트(pts)가 맞고 아직 사람이 아닌 사람 — 내 나이(a)와 가까운 차례 (나이 차이가 같으면 섞어서)
function tpBandNear(s, pts, a) {
  tpEnsure(s);
  const y = calY(s);
  return U.shuffle(s.tp.L.filter(r => r.k === 'band' && !r.ag && !r.pw /* v455 */ && wPick(s, r.id, r) && pts.includes(r.pt) && tpOfAge(r, y))).sort((p, q) => Math.abs(y - p.by - a) - Math.abs(y - q.by - a));
}
// v297: 찾는 수준(V — 사람마다 파트 레벨)에 실제 실력이 가깝고 나와 나이(a)도 가까운 사람을 고른다 — 실력 차이 + 나이 차이 × TP.bw가 가장 작은 사람부터
//   기획사 · 밴드는 자기 수준에 맞는 사람을 찾고 지망생도 자기 수준에 맞는 곳에 연락한다 — 실력은 그 사람 그대로 (예전에는 나이가 가까운 차례로 데려와 실력을 그 수준으로 옮겼다)
function tpBandFit(s, k, V, a) {
  const y = calY(s), C = tpBandNear(s, [k], a), out = [];
  for (const v of V) {
    let b = null, bc = 0;
    for (const r of C) { if (out.includes(r)) continue; const c = Math.abs(r.sk[k][0] - v) + TP.bw * Math.abs(y - r.by - a); if (!b || c < bc) { b = r; bc = c; } }
    if (b) out.push(b);
  }
  return out;
}
// 밴드 지망생 한 명을 밴드 사람으로 (music.js — 기획사 밴드 연습생 동기 · 밴드 데뷔조 · 들어가는 인디 밴드의 멤버). 파트 k에서 찾는 수준 T (예전 목표 그대로), cp면 셋에 하나는 작곡도 배우기 시작한다
//   그 파트 지망생이 없으면 null (부른 쪽이 예전처럼 만든다)
function tpBandMate(s, k, T, o, a, cp) {
  const r = tpBandFit(s, k, [T], a)[0];
  if (!r) return null;
  const x = tpMate(s, r, o, cp && U.chance(0.3) ? ['compose'] : null);
  x.part = k;
  return x;
}
// 구인 글을 보고 연락해 온 사람 (music.js band_cands): 그 파트 지망생 가운데 찾는 수준(V — 바탕 ± 벌어지는 폭)에 맞는 n명 (tpBandFit)
//   셋에 하나는 작곡도 배우기 시작한다. 보여 주는 차례는 섞는다 (차례로 실력이 새지 않게)
function tpBandAd(s, k, n, a, V, o) {
  return U.shuffle(tpBandFit(s, k, V.slice(0, n), a).map(r => { const x = tpMate(s, r, Object.assign({ aff: 45 }, o), U.chance(0.3) ? ['compose'] : null); x.part = k; return x; }));
}
// ── 버츄얼 아이돌 ──
// 버츄얼 아이돌 동기 (vidol.js viAddMate): 버츄얼 지망생 가운데 그 회사(ag)가 뽑은 한 명 (tpPick — 그 회사 크기 · 눈). 지망생이 없으면 null
//   v297: 실력은 풀 그대로 (예전에는 예능 20~70 · 노래 10~60 사이에 고르게 — work.js makeIndustry '버튜버'). 버츄얼 지망생은 16살부터 방송 연습을 더 한다 (TP.vp)
//   데뷔 준비 동안 회사 트레이닝을 받는다 (vidol.js VI_TR — 아이돌 동기와 같게). 알려진 정도(fame)는 예전 식 그대로
function tpVtMate(s, ag) {
  tpEnsure(s);
  const k0 = ag.tier || 1, r = tpPick(s, 'vt', null, 1, k0, TP.te[k0], r => !kidOwnId(s, r.id) /* v470: 플레이어의 자녀는 동기로 오지 않는다 */, null, ag.mkt)[0]; // v351: 내 동기 · 데뷔조는 v355 (내가 소속일 때 닿는 것 — Codex 검수)
  if (!r) return null;
  const x = tpMakeP(s, r, { rel: '업계', job: '버튜버', aff: 50 });
  tpReal(s, x, r);
  x.fame = Math.round(Math.pow(10, 1.5 + Math.max(lv(x, 'variety'), lv(x, 'vocal')) / 30) * U.fl(0.3, 1.5)); x.ind = true;
  tpTake(s, [r.id]);
  return x;
}
// ───── v286: 업계 목록에서 데려오기 — 회사를 맡을 때 그 회사 그룹 · 레이블 영입 후보 ─────
// 사용자: 회사를 맡을 때 이미 데뷔해 있던 그룹 · 레이블 영입 후보를 "업계 목록에서 데려온다" (예전에는 그 자리에서 새로 만들었다)
// 업계 그룹 · 밴드 기록에는 멤버 이름(n.mb)만 있다. 사람으로 만들 때 성별은 이름으로 찾는다 (이름 목록 — 여 · 남. 아이돌 그룹은 모두 같은 성별이라 여러 멤버의 표를 따른다)
//   멤버 이름이 없는 예전 기록(v285 전에 만든 업계 그룹 · 밴드)은 그때 이름을 지어 기록에 남긴다 (다음에 봐도 같은 이름)
let NPC_GN = null;
function npcNameG(nm) {
  if (!NPC_GN) { NPC_GN = { f: new Set(), m: new Set() }; for (const e of NAMES_ERA.concat([{ f: NAMES_F, m: NAMES_M }])) { for (const x of e.f) NPC_GN.f.add(x); for (const x of e.m) NPC_GN.m.add(x); } }
  const sn = SURNAMES.map(x => x[0]).find(x => nm.startsWith(x)), gv = sn ? nm.slice(sn.length) : nm.slice(1), F = NPC_GN.f.has(gv), M = NPC_GN.m.has(gv);
  return F && !M ? '여' : M && !F ? '남' : '';
}
function npcTeamG(L) { let f = 0, m = 0; for (const nm of L) { const g = npcNameG(nm); if (g === '여') f++; else if (g === '남') m++; } return f > m ? '여' : m > f ? '남' : U.chance(0.5) ? '여' : '남'; }
// 멤버 이름 (밴드는 파트 차례 — 보컬 · 기타 · 베이스 · 드럼 · 키보드, tpDebut와 같게)
const NPC_PARTS = ['vocal', 'guitar', 'bass', 'drum', 'keyboard'];
function npcMb(s, n) {
  if (!n.mb || !n.mb.length) {
    const g = U.chance(0.5) ? '여' : '남', by = n.by - (n.f === 'band' ? 20 : 18);
    n.mb = [];
    for (let i = n.f === 'band' ? (U.chance(0.3) ? 5 : 4) : U.int(4, 7); i > 0; i--) n.mb.push(genName(n.f === 'band' ? (U.chance(0.5) ? '여' : '남') : g, by));
  }
  return n.mb;
}
// 업계 인물의 실력(n.sk — 처음 만든 인물 평균 58 · 신인 48, 표준편차 14)을 순위로 (가운데 52, ±2.5에서 자른다)
function npcZ(n) { return U.clamp(((n.sk != null ? n.sk : 52) - 52) / 14, -2.5, 2.5); }
// 같은 업계 인물을 다시 볼 때 같은 사람으로 — 그 인물 id에서 정한 난수로 만든다 (레이블 영입 후보를 볼 때마다 멤버 나이 · 재능 · 실력 · 컨셉이 바뀌지 않게)
function npcSeeded(key, f) {
  let h = econSeed(key) >>> 0;
  const R = Math.random, K = U.k2; U.k2 = econSeed(key + '~'); // v493: 번호 (util.js uid)
  Math.random = () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = R; U.k2 = K; }
}
// 레이블이 영입할 만한 소속 없는 음악가가 모자라면 지망생들이 새로 활동을 시작한다 (업계 목록에 들어간다 — label.js lbActs0)
//   밴드: 지망생 4~5명이 소속 없이 (tpDebut). 싱어송라이터: 기타 · 키보드를 치며 노래도 하는 지망생 한 명 (17세부터 — 밴드가 데뷔하는 나이와 같게)
//   v298: 싱어송라이터는 곡도 쓰는 지망생 (TP.bc — 켄고 검수: 풀이 작곡을 몰라 레이블 후보가 곡을 못 썼다)
//   v296: 싱어송라이터 실력 · 스타성은 혼자 하는 밴드로 내 회사 밴드와 같은 식 (tpPow 'band' — 기타 · 키보드 · 보컬 · 외모의 실제 값). 예전에는 밴드 눈금(tpSk)
function npcIndie(s, type) {
  if (type === 'band') return tpDebut(s, 'band', true);
  tpEnsure(s);
  const y = calY(s), C = s.tp.L.filter(r => r.k === 'band' && !r.ag && !r.pw /* v455 */ && wPick(s, r.id, r, 'deb') && (r.pt === 'guitar' || r.pt === 'keyboard') && r.sk.vocal && skOwn(r, 'compose') && y - r.by >= TP.deb.band[0]); // v389: 돌아온 밴드 연습생도
  if (!C.length) return null;
  const r = U.pick(C);
  tpGone(s, r); tpToW(s, r); tpDebP(s, r, 'solo'); s.tp.L = s.tp.L.filter(x => x !== r);
  if (typeof schDebut === 'function') schDebut(s, r);
  const n = npcMake(s, 'solo', true, { n: r.n, g: r.g, by: r.by, sk: Math.round(U.clamp(tpPow(s, 'band', [r]), 1, 100)), st: tpStar(s, [r]), ag: '소속 없음', pi: [r.id] }); kidDebFan(s, n); return n; // v472
}
// 회사 · 레이블을 떠난 그룹 · 음악가는 업계 목록으로 돌아간다 (company.js hireEnd · label.js lbRelease — coNpcBack). o: { f, n 이름, g, by, mb 멤버 이름, pi 멤버 사람 id, ag 소속, fans, sk 실력, st 스타성, dy 데뷔한 해, io }
//   데뷔한 지 2년이 안 됐으면 신인, 아니면 시기는 처음 만든 인물처럼 섞는다 (npcMake). 팬은 회사에서 모은 그대로
//   n.pi: 멤버는 사람으로 남아 있다 — 다음에 이 팀을 다시 데려오면 새로 만들지 않고 그 사람들을 쓴다 (company.js hireSeedGroup · label.js lbMakeAct)
function npcBack(s, o) {
  if (!npcOn(s) || !NPC_F[o.f]) return null;
  // v290: 멤버 사람 번호(pi)는 npcMake가 세계에 이어 둔다 (그 사람들의 가벼운 기록도 — wPpl). 업계 목록의 활동은 돌아온 해에 다시 시작한다 (내 회사 · 레이블에 있던 동안은 지난 활동에 넣지 않는다)
  // v296: 스타성도 회사 · 레이블에서 쓰던 그대로 (g.star — 업계 곡의 스타성 덤 · 팬 끝 · npcPure · npcSongFans)
  //   v381: 낸 앨범 · 만들던 앨범은 부르는 쪽이 잇는다 (walbum.js waLeave)
  const n = npcMake(s, o.f, calY(s) - o.dy < 2, { n: o.n, g: o.g, by: o.by, sk: o.sk != null ? o.sk : 52, st: o.st, ag: o.ag, mb: o.mb, io: o.io, pi: o.pi && o.pi.length ? o.pi : null, ys: calY(s), dy: o.dy });
  // v313: 돌아와 들어간 회사와 새로 계약한다 (데뷔한 달부터 그 회사에 있던 것이 아니다 — 켄고 검수)
  npcCtMove(s, n);
  npcSetFans(n, Math.max(1, o.fans || 0));
  return n;
}
// ───── v291: 자녀로 이어 하기 — 업계 · 연습생 풀 · 세계를 넘긴다 (family.js continueAs) ─────
// 사용자 (기획서): 자녀에게 넘겨도 사람 · 회사 · 학교 · 그룹 · 작품 · 기록이 그대로 이어진다 (예전에는 업계 · 풀이 통째로 새로 만들어졌다)
//   자녀의 달 번호(ns.t — 자녀 나이 × 12)는 부모(s.t)와 다르고 달력(연 · 월)은 같다. 그래서 '몇 번째 달' 값만 D = ns.t − s.t만큼 옮긴다 (기간 · 개월 수 · 연도는 그대로)
//     업계: 한 달을 마친 달(mt) · 컴백을 미리 정한 달(pt) · 기록마다 시기가 된 달(pt) · 히트 낸 달(hitT) · 데뷔한 달(d0 — v313) · 계약이 끝나는 달(ce — v313) · 낸 곡의 달(rl.t) · 미리 정한 컴백(cb.t · cb.rl.t). 풀: 한 달을 마친 달(mt) · 만든 달(t0) · 기획사에 들어간 달(am)
//     옮긴 뒤에도 그달을 마친 것으로 남는다 (mt = ns.t) — 넘긴 달을 다시 하지 않는다
//   나와의 관계(아는 사람 · 관심 · 사이 · 라이벌 · 동기 · 소식에 나온 달 · 응원 · 맞대결 · 데뷔 동기 · 내 오디션에서 본 것)는 지운다 — 자녀는 처음 만나는 사이다
//   세계(s.w)는 그대로 넘긴다 (사람 번호 차례 c도 이어져 번호가 겹치지 않는다). v300: 달 값은 학교의 한 달을 마친 달(sm — school.js)만 옮긴다
function npcCarry(s, ns) {
  //   v345: CEO로 맡은 회사가 있으면 물러날 때처럼 세계 회사 기록에 돌려준다 (worldco.js wcoGive — Codex 검수: 맡기 전 평판으로 돌아가고 대표 · 직원 자리가 비었다)
  //   내 회사 직원 표시도 hireEnd처럼 지운다 (Codex · 조언자: co가 남으면 다음에 그 회사를 맡을 때 남겨 둔 직원을 내보냈다)
  //   v381: 그 회사의 데뷔한 그룹도 업계 목록으로 (앨범 · 차트의 곡 그대로 — company.js hireGive. 예전에는 자녀의 세상에서 사라졌다)
  //   v389: 물러날 때와 같은 돌려주기 (company.js hireReturn — 연습생 · 트레이너 · 직원 · 사옥 보증금 · 크리에이터 소속까지). 아래 달 옮기기보다 먼저 (돌아간 연습생의 들어온 달도 함께 옮긴다)
  if (typeof wcoGive === 'function' && typeof hireReturn === 'function' && s.tracks && trackOn(s, 'agency') && s.tracks.agency.hire) hireReturn(s, s.tracks.agency);
  //   v381: 플레이어 레이블의 음악가도 회사를 정리할 때 (company.js coClose)처럼 소속 없이 업계로 (앨범 그대로 — label.js lbRelease)
  else if (typeof lbRelease === 'function' && s.tracks && trackOn(s, 'agency') && s.tracks.agency.st === 'active') for (const g of (s.tracks.agency.groups || []).slice()) if (g.lf) lbRelease(s, s.tracks.agency, g, '자녀에게 넘김', true);
  //   v382: 직접 세운 회사 · 레이블의 창고 곡도 작곡가에게 (CEO로 맡은 회사는 위 wcoGive가 창고째 돌려줬다)
  if (wOn(s) && typeof coStkGone === 'function' && s.tracks && trackOn(s, 'agency') && s.tracks.agency.st === 'active') for (const f of CO_ANR_FS) coStkGone(s, s.tracks.agency, f);
  if (s.aud && s.aud.nw) auNwGive(s); // v404: 이름을 정하기 전이던 방송 그룹은 돌려준 회사에서 그대로 데뷔한다 (audition.js)
  if (typeof edCarry === 'function') edCarry(s); // v405: 플레이어 편집자가 맡던 크리에이터 (edteam.js)
  if (typeof pdCarry === 'function') pdCarry(s); // v405: 플레이어 프로듀서가 맡던 팀 (pdteam.js)
  auMaBack(s); // v404: 방송에 나가 있는 플레이어의 동기는 그 회사 연습생으로 (audition.js — 아래 달 옮기기보다 먼저)
  if (typeof anrPkFlush === 'function') anrPkFlush(s); // v383: 플레이어가 고르다 만 곡도 그 회사 창고에
  const D = ns.t - s.t, sh = (o, k) => { if (o && typeof o[k] === 'number') o[k] += D; };
  if (npcOn(s)) {
    const N = ns.npc = s.npc, seen = new Set();
    sh(N, 'mt'); sh(N, 'pt');
    delete N.nm; delete N.nc; delete N.debT; delete N.cl; delete N.cw;
    N.deb = {};
    for (const n of N.L) {
      sh(n, 'pt'); sh(n, 'hitT'); sh(n, 'mr'); // v461: 전역한 달 (mil.js)
      // v313: 데뷔한 달 · 계약이 끝나는 달도
      sh(n, 'd0'); sh(n, 'ce');
      waCarry(n, D); // v381: 만드는 앨범 · 마지막 앨범의 달 (walbum.js)
      // v314: 활동을 쉬는 멤버가 정하는 달 · 밴드 새 멤버가 들어오는 달
      for (const h of (n.hz || []).concat(n.nb || [])) h[1] += D;
      // 같은 곡 기록을 두 번 옮기지 않게 (미리 정한 컴백의 곡이 낸 곡과 같은 것일 수 있다)
      for (const o of [n.rl, n.cb, n.cb && n.cb.rl, n.wk, n.cb && n.cb.wk]) if (o && !seen.has(o)) { seen.add(o); sh(o, 't'); }
      for (const k of ['kn', 'fol', 'rk', 'rkT', 'nt', 'chT']) delete n[k];
      n.r = 0;
    }
  }
  if (tpOn(s)) {
    const P = ns.tp = s.tp;
    sh(P, 'mt'); sh(P, 't0');
    for (const r of P.L) { sh(r, 'am'); delete r.ap; delete r.ac; } pdgCarry(s.w, P.L, D); // v455: 약속 · 영재의 달 (prodigy.js)
    auCarry(s, ns); // v404 (audition.js)
  }
  //   v340: 진짜 사람이 된 소속사 버튜버 · 개인 크리에이터의 구독자를 세계 기록에 (자녀 인생에서는 세계 기록부터 읽는다)
  if (wOn(s)) for (const id in s.people) { const r = s.w.P[id]; if (r && (r.va || r.yc)) wSeen(s, s.people[id]); }
  //   v329: 음원 차트(s.w.mk — market.js)의 주 번호도 옮긴다
  if (wOn(s)) { ns.w = s.w; delete ns.w.fl; /* v450: 관심 인물은 부모의 것 */ sh(ns.w, 'sm'); for (const id in ns.w.T) waCarry(ns.w.T[id], D); waStkCarry(ns.w, D); if (typeof mktCarry === 'function') mktCarry(ns.w.mk, D, ns.w); for (const id of ns.w.wq || []) if (ns.w.P[id]) { delete ns.w.P[id].wjf; delete ns.w.P[id].wjr; } }
  //   v325: 다음 생에서 그 자리가 아니게 된 사람 (팀 기록 · 내 그룹 매니저 — 새로 생긴다)은 바로 정리 (켄고 다시 검수: 첫 1월까지 지난 생의 회사 소속으로 보였다)
  if (wOn(ns) && ns.people && typeof wPosYear === 'function') wPosYear(ns, calY(ns));
  // 창을 내려 둔 채 끝난 오디션 · 영입 후보(진짜 사람 'cand')는 정리한다 — 남아 있으면 같은 번호의 풀 기록이 자녀 인생 내내 어디에도 못 간다 (company.js coClean, 켄고 검수)
  if (typeof coClean === 'function' && ns.people) coClean(ns, Object.keys(ns.people), []);
}
// ───── 세계 (14 세계 · 교육 개편 — 14-1 세계 바탕, v290) ─────
// 사용자 (2026-12-07 기획서): 게임 속 사람 · 회사 · 학교가 내가 무엇을 하든 스스로 자라고 바뀌는 세계. 한 번 생긴 사람은 200년이 지나도 지워지지 않는다
//   자세한 기록 모양 · 규칙 · 숫자는 저장소의 세계-설계.md. 아티팩트의 index.html을 고치지 않으려고 새 파일 대신 여기에 둔다
// s.w: { v 기록 형식, id 세계 번호(자녀에게 넘겨도 그대로), y0 세계를 만든 해, ti 재능 순서, c 사람 번호 차례, P 사람(가벼운 기록), T 업계 목록을 떠난 활동 }
//   P[번호]: { id, n 이름, g 성별, by 태어난 해, j 하는 일(업계 분야), tm 지금 활동(업계 기록 id), ys 그 활동을 시작한 해, pt 밴드 파트,
//             st 1 은퇴 · 2 세상을 떠남, dy 세상을 떠난 해, h 지난 활동 [[시작한 해, 끝난 해, 끝난 활동 열쇠(T의 열쇠 — 팀이 아직 활동 중이면 그 업계 기록 id, 팀이 끝나면 T에 생긴다)], …], lk 외모 · tr 성격 · tl 재능 · sk { 특기: [레벨, 한계] } · so 환생 (아는 것만),
//             ag 트레이너로 일하는 기획사 id · tk 가르치는 분야 · ty 그 일을 시작한 해 · th 트레이너로 일한 기록 [[시작한 해, 끝난 해, 회사 이름, 분야], …] (v295 — tpTrMonth) }
//     같은 번호의 진짜 사람(s.people — 내가 만난 사람)이 있으면 그쪽이 먼저다 (wGet). 가벼운 기록은 남겨 두고, 진짜 사람에게서 알게 된 것을 채운다 (wSeen)
//   T[업계 기록 id]: { f 분야, n 이름, by 결성한 해(팀) · 태어난 해(한 사람), ag 소속, pi 끝날 때의 멤버, y1 떠난 해, why 'out' 은퇴 · 해체 · 'co' 내 회사로 · 'lb' 내 레이블로 · 'die' 세상을 떠나 끝남, fans, sk }
//   사람 번호: 새로 생기는 세계 사람은 'h' + 차례 번호(36진수 — 200년에 60만 명이 생겨도 겹치지 않는다). 연습생 풀에서 온 사람은 풀 번호 그대로
//   ar 보관함 묶음 이름들 · aq 아직 보관함에 다 쓰지 못한 묶음 { 묶음 이름: { v, y 옮긴 해, P, T } } (v293 — wArc)
const W_V = 1;
function wOn(s) { return !!(s && s.w && s.w.P); }
// 새 세계의 사람 번호 차례는 이미 있는 진짜 사람(s.people — 예전 세계에서 진짜 사람이 된 'h' 번호)의 다음부터 (번호가 겹치지 않게 — 켄고 검수)
function wEnsure(s) {
  if (wOn(s)) return s.w;
  let c = 0;
  for (const id in s.people || {}) if (/^h[0-9a-z]+$/.test(id)) c = Math.max(c, parseInt(id.slice(1), 36) || 0);
  s.w = { v: W_V, id: 'w' + U.uid(), y0: calY(s), ti: TALENT_IDS.slice(), c, P: {}, T: {} };
  return s.w;
}
function wGet(s, id) { return id == null ? null : (s.people && s.people[id]) || (wOn(s) && s.w.P[id]) || null; }
function wNew(s, o) { const w = wEnsure(s), r = Object.assign({ id: 'h' + (++w.c).toString(36) }, o); w.P[r.id] = r; milNew(s, r); /* v461 */ return r; }
// 재능: s.w.ti 차례로 두 자리씩 (연습생 풀과 같은 꼴 — tpTlW · tpTal)
function wTlW(s, tal) { return s.w.ti.map(k => String(Math.round(U.clamp(Number.isFinite(tal[k]) ? tal[k] : 45, 0, 99))).padStart(2, '0')).join(''); }
function wTal(s, r) { const o = {}; s.w.ti.forEach((k, i) => { const v = r.tl.substr(i * 2, 2); if (v !== '') o[k] = +v; }); for (const k of TALENT_IDS) if (o[k] == null) o[k] = 45; return o; }
function wLook(r) { const L = r.g === '여' ? LOOKS_F : LOOKS_M; return typeof r.lk === 'number' ? L[r.lk % L.length] : r.lk; }
// 풀 기록 → 세계의 사람 (데뷔할 때 — tpDebut · npcIndie). 번호 · 이름 · 얼굴 · 성격 · 재능 · 특기 · 환생 그대로. 풀 기록은 부른 쪽이 풀에서 뺀다
function wFromTp(s, r) {
  const w = wEnsure(s), x = { id: r.id, n: r.n, g: r.g, by: r.by };
  if (r.lk != null) x.lk = r.lk;
  if (r.tr) x.tr = r.tr;
  if (r.tl) x.tl = typeof r.tl === 'string' && s.tp.ti.join() === w.ti.join() ? r.tl : wTlW(s, tpTal(s, r));
  if (r.sk) { x.sk = {}; for (const k in r.sk) x.sk[k] = r.sk[k].slice(); }
  if (r.pt) x.pt = r.pt;
  if (r.so) x.so = r.so;
  if (r.m) x.m = r.m;
  if (r.prd) x.prd = r.prd; // v454
  if (r.pj) x.pj = r.pj; // v464: 하던 평범한 일 (rel.js plainYear)
  //   v301: 고등학교 (school.js hs — 학교 · 학과 · 입학한 해 · 장학금 · 반)
  if (r.hs) x.hs = r.hs.slice();
  //   v303: 대회 상 (school.js aw)
  if (r.aw) x.aw = r.aw.slice();
  if (r.rg) x.rg = r.rg; // v463
  if (r.wp != null) x.wp = r.wp; // v447: 형편도 (진로 · 장학금 — 평범한 어른을 남길 때도 본다)
  w.P[x.id] = x;
  return x;
}
// 진짜 사람(x)에게서 알게 된 것을 가벼운 기록에 채운다: 얼굴 · 성격 · 재능은 처음 알게 됐을 때, 환생은 늘. sk면 특기도 진짜 사람 것으로 (진짜 사람이 떠날 때 — 실제로 자란 값 그대로 이어지게)
function wSeen(s, x, sk) {
  const r = wOn(s) && x && s.w.P[x.id];
  if (!r) return null;
  if (r.lk == null && x.look) { const i = (x.g === '여' ? LOOKS_F : LOOKS_M).indexOf(x.look); r.lk = i >= 0 ? i : x.look; }
  if (!r.tr && x.trait) r.tr = x.trait;
  if (!r.tl && x.tal) r.tl = wTlW(s, x.tal);
  if (r.wp == null && x.wp != null) r.wp = x.wp; // v446
  if (x.prd) r.prd = Object.assign({}, x.prd); // v454
  if (x.soul) r.so = x.soul;
  //   v301: 고등학교 (풀에서 진짜 사람이 될 때 가져간 것 — tpMakeP. 진짜 사람 쪽이 늘 같거나 새 값이다 — schHsAll)
  if (x.hs) r.hs = x.hs.slice();
  //   v303: 대회 상 (school.js aw — 진짜 사람 쪽이 늘 같거나 새 값)
  if (x.aw) r.aw = x.aw.slice();
  //   v445: 세계에서 일하는 만난 사람은 높은 쪽으로 합친다 (tckn.js tcSyn) — 덮어쓰면 세계에서 일하며 얻은 특기 (트레이너의 교육)가 사라졌다 (봇이 찾음)
  if (sk && x.sk && Object.keys(x.sk).length) { if (r.sk && x.alive !== false && typeof wLive === 'function' && wLive(s, x.id)) tcSyn(s, r); else { r.sk = {}; for (const k in x.sk) r.sk[k] = [Math.round(x.sk[k].lv * 10) / 10, x.sk[k].pot]; } }
  //   v340: 구독자 (소속사 명단 · 개인 크리에이터 — 진짜 사람 쪽이 새 값)
  if (r.va && x.vi && x.vi.ag === r.va && !x.vi.gone && x.vi.subs != null) r.sb = Math.round(x.vi.subs);
  else if (r.yc && x.yt && !x.yt.gone && x.yt.subs != null) r.sb = Math.round(x.yt.subs);
  return r;
}
// 진짜 사람의 가벼운 기록 — 없으면 만든다 (내 회사 · 레이블에서 업계로 돌아간 사람 등). 특기도 그때의 것으로
function wReg(s, x) {
  const w = wEnsure(s);
  if (!w.P[x.id]) w.P[x.id] = { id: x.id, n: x.name, g: x.g, by: x.by };
  return wSeen(s, x, true);
}
// 세계의 사람(r)을 진짜 사람(x — 같은 번호로 막 만든 사람)으로: 아는 것을 그대로 옮긴다 (이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 환생). 모르는 것은 x를 보고 채운다
//   특기는 부른 쪽이 정한다 (v298: 실제 특기를 아는 사람이면 그대로 — wRealSk, 모르면 회사 맡기 · 레이블 영입 후보의 예전 눈금)
//   성격 · 재능을 바꿨으면 숨은 마음(포부 · 충성)을 다시 정한다 (번호로 정한 난수라 어디서 만나도 같다 — tpMakeP와 같게, 켄고 검수)
function wApply(s, x, r) {
  x.name = r.n; x.g = r.g; x.by = r.by;
  if (r.lk != null) x.look = wLook(r);
  const ch = !!(r.tr || r.tl);
  if (r.tr) x.trait = r.tr;
  if (r.tl) x.tal = wTal(s, r);
  if (r.so) x.soul = r.so;
  //   v301 (켄고 검수): 고등학교도 (회사 맡기 · 레이블 영입 후보의 10대)
  if (r.hs) x.hs = r.hs.slice();
  //   v303: 대회 상도 (school.js aw)
  if (r.aw) x.aw = r.aw.slice();
  if (r.prd) x.prd = Object.assign({}, r.prd); // v454
  if (ch) { delete x.amb; delete x.loy; drvOf(x); }
  wSeen(s, x);
  return x;
}
// v298: 세계 기록의 실제 특기를 그대로 붙인다 (회사 맡기 · 레이블 영입 후보 — 풀에서 데뷔한 사람. 업계에서 활동하는 동안 자란 값 — wSingY. 내 회사 · 레이블에서 돌아간 사람은 진짜 사람이라 그 사람 그대로)
//   need: 꼭 있어야 하는 특기 (밴드 파트). 특기를 모르는 사람(처음 세계의 업계 기록)이거나 그 특기가 없으면 false — 부른 쪽이 예전 눈금으로 정한다
//   배운 적 없는 특기는 뺀다 (부른 쪽이 먼저 만든 사람의 눈금 특기). 함께 배우는 특기(피아노 · 키보드)는 실제 값의 절반으로 다시 붙인다 (twinAdd — 켄고 검수)
function wRealSk(s, x, r, need) {
  if (!r || !r.sk || !Object.keys(r.sk).length || need && !r.sk[need]) return false;
  for (const k in x.sk) if (!r.sk[k]) delete x.sk[k];
  for (const k in r.sk) { const v = r.sk[k]; if (!has(x, k)) learnSkill(s, x, k, v[0]); if (x.sk[k]) Object.assign(x.sk[k], { lv: v[0], best: v[0], pot: Math.max(v[0], v[1]) }); }
  for (const k in r.sk) twinAdd(s, x, k);
  return true;
}
// 업계 기록의 사람들 (n.pi — 팀은 멤버 이름 n.mb와 같은 차례, 한 사람이면 [그 사람]). pi가 없으면 새로 만든다
//   팀: 멤버 이름(n.mb — 없으면 짓는다)으로. 아이돌 그룹은 모두 같은 성별, 밴드는 멤버마다. 태어난 해는 결성한 해에서 아이돌 15~20세 · 밴드 17~24세를 뺀 해 (회사 맡기 hireSeedGroup와 같게)
//   한 사람: 그 기록의 이름 · 성별 · 태어난 해 그대로
//   pi가 있으면 그 사람들 — 진짜 사람뿐이면 가벼운 기록을 만들어 두고(wReg), 어디에도 없으면(예전 저장) 기록의 이름으로 그 번호에 만든다
//   ys: 이 활동을 시작한 해 (팀은 결성한 해, 한 사람은 데뷔한 해)
function wPpl(s, n, pi, ys) {
  const w = wEnsure(s), team = !!NPC_F[n.f].team, band = n.f === 'band';
  if (pi && pi.length) n.pi = pi.slice();
  else {
    n.pi = [];
    if (team) {
      const had = !!(n.mb && n.mb.length), tg = band ? null : had ? npcTeamG(n.mb) : U.chance(0.5) ? '여' : '남';
      if (!had) n.mb = [];
      const cnt = had ? n.mb.length : band ? (U.chance(0.3) ? 5 : 4) : U.int(4, 7);
      for (let i = 0; i < cnt; i++) {
        const g = tg || (had && npcNameG(n.mb[i])) || (U.chance(0.5) ? '여' : '남'), by = n.by - (band ? U.int(17, 24) : U.int(15, 20));
        if (!had) n.mb.push(genName(g, by));
        const o = { n: n.mb[i], g, by };
        if (band) o.pt = NPC_PARTS[i] || 'vocal';
        n.pi.push(wNew(s, o).id);
      }
    } else {
      // 버튜버는 캐릭터 이름, 웹툰 · 웹소설 작가는 이름 꼴이 아니면 필명이라 본명을 따로 짓는다
      const g = n.g || (U.chance(0.5) ? '여' : '남'), real = n.f !== 'vtuber' && (n.f !== 'webtoon' && n.f !== 'webnovel' || npcNameG(n.n));
      n.pi.push(wNew(s, { n: real ? n.n : genName(g, n.by), g, by: n.by }).id);
    }
  }
  n.pi.forEach((id, i) => {
    // 진짜 사람(내 회사 · 레이블에서 돌아온 사람 등)이면 그 사람의 지금 값을 가벼운 기록에 옮긴다 (실력도 — wReg)
    const x = s.people[id];
    let r = x ? wReg(s, x) : w.P[id];
    if (!r) {
      // 어디에도 없는 번호 (예전 저장): 기록의 이름으로. 성별은 아이돌 그룹이면 멤버들 이름의 표, 밴드면 그 멤버 이름으로 (켄고 검수)
      const nm = team && n.mb && n.mb[i] || n.n, g = !team ? n.g : band ? npcNameG(nm) : n.mb && n.mb.length ? npcTeamG(n.mb) : '';
      r = w.P[id] = { id, n: nm, g: g || (U.chance(0.5) ? '여' : '남'), by: team ? n.by - 18 : n.by };
    }
    // 세상을 떠난 사람은 활동에 들어가지 않는다 (지금은 들어올 길이 없다 — 지킴, 켄고 검수)
    if (r.st === 2) return;
    //   v493: 가수로 자라기 시작한 달 · v499: 올해 다른 가수 활동을 하던 사람은 그대로 (해체한 달에 솔로로 옮기면 그해 앞 달이 빠졌다)
    if (!r.tm && r.sk && TP_DEB[n.f] && !(h => h && h[1] === calY(s) && (e => e && e.why === 'out' && TP_DEB[e.f])(w.T[h[2]]))((r.h || [])[(r.h || []).length - 1])) r.ygm = wSgAt(s);
    r.j = n.f; r.tm = n.id; r.ys = ys;
    if (r.st === 1) delete r.st;
  });
}
// 업계 목록을 떠난다 (은퇴 · 해체 'out' · 내 회사가 데려감 'co' · 내 레이블과 계약 'lb'): 지우지 않고 끝난 활동으로 남긴다
//   그 사람들의 지난 활동에 적는다 (분야 · 이름은 끝난 활동에 한 번만 — 멤버마다 되풀이하지 않고, 이름이 같은 활동끼리도 가린다). 은퇴 · 해체면 은퇴한 사람이 된다 (내 회사 · 레이블로 간 사람은 거기서 활동한다)
function wEnd(s, n, why) {
  const w = wEnsure(s), y = calY(s), e = { f: n.f, n: n.n, by: n.by, ag: n.ag, pi: (n.pi || []).slice(), y1: y, why };
  if (n.fans != null) e.fans = Math.round(n.fans);
  //   v328: 팬 수가 없는 분야는 인기도 (복귀할 때 — wBackC), 아이돌 출신 솔로 표시도 (켄고 다시 검수: 복귀하면 사라졌다)
  else if (n.pop != null) e.pop = Math.round(n.pop);
  if (n.io) e.io = 1;
  if (n.sk != null) e.sk = n.sk;
  //   v381: 낸 앨범 · 마지막 앨범 (복귀 · 내 회사가 데려갈 때 이어지게)
  for (const k of ['disc', 'lastFull', 'lastSize', 'aFlops', 'relT', 'a0', 'sig', 'cRun']) if (n[k] != null) e[k] = n[k];
  //   v327: 예전 주인공의 활동이었다는 표시도 (전 주인공을 NPC로)
  if (n.me0) e.me0 = 1;
  w.T[n.id] = e;
  for (const id of e.pi) {
    const r = w.P[id];
    if (!r || r.tm !== n.id) continue;
    (r.h = r.h || []).push([r.ys != null ? r.ys : n.by, y, n.id]);
    delete r.tm; delete r.ys;
    //   v341: 업계 버튜버의 구독자는 끝난 활동 기록으로 (복귀하면 그 값에서 — wJobNpc)
    if (n.f === 'vtuber' && r.sb != null) { e.sb = Math.round(r.sb); delete r.sb; }
    if (why === 'out') r.st = 1;
    //   v321: 진짜 사람이 된 업계 배우 · 성우는 직업도 '은퇴'로 (켄고 검수: '배우'로 남아 캐스팅 후보 · 함께 나오는 배우로 계속 나왔다 — v318 스태프 msEnd와 같게)
    const x = s.people[id];
    if (x && x.ind && !x.coT && typeof WA !== 'undefined' && WA.f[x.job] === n.f) x.job = '은퇴';
    //   v327: 예전 주인공의 활동이 끝나면 (은퇴 · 해체) 그 사람들도 '은퇴' (켄고 검수: '아이돌' 등으로 남았다)
    //   v328: 전직해 그 활동의 직업 이름 (솔로 가수 · 예능인 등)으로 일하던 진짜 사람도 (켄고 검수)
    else if (x && why === 'out' && x.alive !== false && !x.coT && (n.me0 || x.job === NPC_F[n.f].n)) x.job = '은퇴';
  }
}
// ───── v292: 세계 사람의 나이 듦과 죽음 (해마다 — game.js onNewYear → wYear) ─────
// 가벼운 기록만 본다 (같은 번호의 진짜 사람은 예전처럼 — 지금 게임에서는 부모님만 세상을 떠난다. 14-10 인간관계에서 함께 본다)
//   한 해에 세상을 떠날 확률은 부모님과 같은 눈금 (game.js onBirthday): 일흔 전에는 0.08%에서 마흔을 넘으면 한 살마다 0.02%p씩 더 (50세 0.28% · 65세 0.58%), 일흔부터 (나이 − 68) × 2%
//   난수는 세계 번호 · 사람 번호 · 그해로 정한다 — 다른 난수의 차례를 바꾸지 않고, 같은 해를 다시 굴려도 같다
function wDieP(a) { return a >= 70 ? (a - 68) * 0.02 : 0.0008 + Math.max(0, a - 40) * 0.0002; }
// v298: 살아 있는 사람의 한 해도 — 업계에서 활동하는 가수는 자라고 (wSingY), 가르칠 만한 꿈을 접은 사람은 학원 강사로 일한다 (wInst)
function wYear(s) {
  if (!wOn(s)) return;
  const w = s.w, y = calY(s), A = {}, TR = {}, NB = {};
  //   v327: 세상을 떠난 진짜 사람 (부모님 · 예전 주인공)
  wPeopleDie(s, y);
  if (typeof wKnSyn === 'function') wKnSyn(s); // v445: 만난 사람의 특기를 세계 기록에 (rel.js)
  if (typeof lossYear === 'function') lossYear(s, y); // v443: 만난 사람도 같은 눈금으로 (rel.js — 그해 떠날 사람과 달을 정한다)
  wJobY(s, y);
  for (const a of AGENCIES) if (a.kind === 'music' && !a.off) A[a.n] = a;
  if (npcOn(s)) for (const n of s.npc.L) NB[n.id] = n;
  const PRN = []; if (npcOn(s)) for (const n of s.npc.L) if (n.cp && n.cp.pm) PRN.push(n); // v396: 그해 연습한 달 수는 여기서 한 번 쓰고 지운다
  // 자라기 · 강사 일의 난수도 세계 번호 · 그해로 정한다 (npcSeeded — 다른 난수의 차례를 바꾸지 않고 같은 해를 다시 굴려도 같게. 켄고 검수: 게임 난수를 썼다)
  npcSeeded(w.id + ':wy:' + y, () => {
    for (const id in w.P) {
      const r = w.P[id];
      if (r.st !== 2 && s.people[id] && r.tm && r.sk && s.people[id].stu && acW(s, id)) { wSingY(s, r, A, TR, NB); wRealSk(s, s.people[id], r); continue; } // v401: 플레이어가 연기를 가르친 가수 (세계 사람으로서 자라는 것은 그대로)
      if (r.st === 2 || !wLive(s, id)) continue;
      // 태어난 해가 숫자가 아니면(있으면 안 되는 일) 살아남게 비교한다 (켄고 검수)
      //   학원 강사였으면 강사 일도 끝나 지난 일에 남는다 (켄고 검수)
      if (!s.people[id] /* 만난 사람은 rel.js lossYear */ && seedRnd(idSeed(w.id + ':' + id + ':' + y))() < wDieP(y - r.by)) { if (!r.tm && (w.fl || []).includes(id)) relNews(s, 'die', `${josa(srNm(r), '이가')} 세상을 떠났다. 향년 ${y - r.by}세.`, { t: 2, who: [id] }); /* v449: 관심 인물 (활동 중이면 wGone이 알린다) */ r.st = 2; r.dy = y; wInstEnd(r, y); if (r.sj) msEnd(s, r, y, true); if (r.tm) wGone(s, r, y); if (r.va) vrEnd(s, r, y, 'die'); if (r.yc) wCrEnd(s, r, y, 'die'); continue; }
      if (!r.tm && r.ygm != null) delete r.ygm; // v493: 1월 전에 가수를 그만둔 사람
      if (r.tm && r.sk) wSingY(s, r, A, TR, NB);
      else if (r.st === 3) { const k = wTeach(s, r, y); if (k) wInst(s, r, y, k); else if (r.ij != null) wInstEnd(r, y); wHopeY(s, r, y); }
    }
    // v345: 세계 회사의 대표 · 직원 (그만둠 · 빈자리) · 버츄얼 · MCN 구독자 평판 (worldco.js — 그해 세상을 떠난 사람 뒤, 자기 난수로)
    //   업계 명단을 채우기 전에 — 명단에서 데려간 자리는 같은 해 명단 채우기 (msFill)가 메운다 (봇 v316: 데려간 만큼 명단이 한 해 모자랐다)
    if (typeof wcoYear === 'function') { wcoYear(s, y); wcoShYear(s); /* v489: 세상을 떠난 주주 */ }
    persYear(s); // v458: 예능인의 화술
    // v423: 학교 이사장 (schop.js — 자기 난수로. 경영인을 데려가면 바로 아래 명단 채우기가 메운다)
    if (typeof schOwY === 'function') schOwY(s, y);
    // v316: 음악 쪽 스태프 (자라기 · 그만둠 · 프로듀서가 됨 · 빈자리)
    msYear(s, y);
    // v323: 버츄얼 소속사 기수 명단 (자라기 · 졸업 · 새 기수)
    vrYear(s, y);
    wPosYear(s, y);
    // v340: 개인 크리에이터 (자라기 · 채널 접기 · MCN · 빈 정원 — market.js mktBYear). 자리 정리 뒤에 (다른 일이 사람을 먼저 데려간 뒤 · 그 난수 차례를 밀지 않게)
    if (typeof mktBYear === 'function') mktBYear(s, y);
  });
  for (const n of PRN) if (n.cp) delete n.cp.pm;
  if (typeof wKnSyn === 'function') wKnSyn(s); // v445: 자란 몫을 사람에게
  wTeamSk(s, NB);
  wArc(s, y);
  if (typeof vnYear === 'function') vnYear(s, y); // v424: 세계의 공연장 (venue.js — 자기 난수로)
  if (typeof schHlY === 'function') schHlY(s); // v425: 학교가 빌린 공연장이 문을 닫았으면 다른 곳으로 (schrm.js)
}
// v298: 업계에서 활동하는 가수 (아이돌 그룹 · 솔로 · 밴드 · 싱어송라이터 — 실제 특기를 아는 가벼운 기록: 풀에서 데뷔한 사람)는 해마다 자란다 (열두 달)
//   v445: 만난 사람도 (내 회사 · 레이블에서 돌아간 사람 — wLive) 똑같이 자란다
//   소속사가 있으면 그 회사 트레이너 · 연습실만큼 (기획사 연습생과 같은 식 — tpAgGrow, 가르치는 법은 배우지 않는다), 소속이 없으면 혼자 · 멤버끼리 (밴드는 밴드 지망생 연습 보강만큼 TP.bp, 다른 쪽은 회사 밖 지망생만큼)
//   싱어송라이터는 밴드처럼 — 파트 · 보컬, 곡을 쓰면 작곡 (wPowF · tpBandK — 켄고 검수: 아이돌 쪽으로 세어 악기가 자라지 않고 기획사에 가면 춤 · 랩을 배웠다)
//   회사를 맡을 때 · 레이블 영입 후보 · 트레이너로 데려갈 때 이 값을 그대로 쓴다 (company.js hireSeedGroup · label.js lbMakeAct · tpTrFind)
//   A: 기획사 이름 → 기획사 · TR: 기획사마다 트레이너 (이 해에 처음 볼 때 채운다) · NB: 업계 기록 id → 기록
//   v300: 학교에 다닐 나이(18살까지)면 학업도 풀 아이와 같은 식으로 (tpStudyY — 켄고 검수: 15~18살에 데뷔하면 학업이 멈췄다)
//   v301: 학업은 풀 아이와 같은 반년(5월 · 11월)에 자란다 (tpKidsH — 켄고 검수: 1월에 지난 한 해를 여기서 받아, 그해 데뷔하기 전 풀에서 받은 반년과 겹쳤다)
//   v493: 해 중간에 가수가 된 사람은 그 뒤 달만 (r.ygm — 가수로 자라기 시작한 달. 그해 앞 달은 연습생으로 이미 자랐는데 열두 달을 또 자랐다). 한 번 쓰고 지운다
function wSgAt(s) { return calY(s) * 12 + calM(s) + (s.tp && s.tp.mt === s.t ? 1 : 0); } // 이달 연습생으로 이미 자랐으면 다음 달부터
function wSingY(s, r, A, TR, NB) {
  const n = NB[r.tm], M = r.ygm != null ? U.clamp(calY(s) * 12 + calM(s) - r.ygm, 0, 12) : 12; delete r.ygm;
  if (!n || !TP_DEB[n.f] || M <= 0) return;
  const a = A[n.ag], p = { tal: wTalR(s, r), by: r.by }, band = wPowF(n, r) === 'band';
  if (a && !tpMine(s, a)) {
    if (!TR[a.id]) TR[a.id] = tpOn(s) && s.tp.at ? tpTrOf(s, a.id) : {};
    acIdolY(s, r, n, a, TR[a.id], M); // v401: 연차가 찬 가수의 연기 (actteam.js)
    const o = { ag: a.id, k: band ? 'band' : 'idol', pt: r.pt, sk: r.sk };
    for (let m = 0, N = M * (1 + cpPrM(n) / 12); m < N; m++) if (m < M || U.chance(N - m)) tpAgGrow(s, o, p, TR[a.id], true); // v396: 쉬는 반기에 연습한 가수는 그 달 수만큼 더 (cbplan.js)
    return;
  }
  const b = tpBase(p.tal) * (band ? TP.bp[1] : 1), ks = band ? tpBandK(r) : TP.sk.idol;
  for (const k of ks) if (r.sk[k]) for (let m = 0; m < M; m++) wGrow(s, r.sk[k], k, b, 1, p);
}
// v298: 업계 기록의 실력을 세는 식 — 싱어송라이터(솔로 가운데 기획사 아이돌 솔로가 아니고 악기 파트가 있는 사람)는 혼자 하는 밴드 (npcIndie와 같게)
function wPowF(n, r) { return n.f === 'solo' && r && r.rap /* v476: 랩으로 시작한 솔로 — 사람 기록에 남아 그만둔 뒤 복귀를 볼 때도 같은 식 */ ? 'srap' : n.f === 'solo' && !n.io && r && r.pt && r.pt !== 'vocal' ? 'band' : n.f; }
// v298: 업계 팀 실력(n.sk — 업계 곡 · 차트 · 시기가 쓴다)도 멤버가 자란 만큼 해마다 다시 센다 (데뷔할 때와 같은 식 — tpPowQ. 켄고 검수: 멤버는 자라는데 데뷔 때 값 그대로였다)
//   멤버가 모두 실제 특기를 아는 가벼운 기록인 팀만 (처음 세계의 업계 기록 · 내 회사 · 레이블에서 돌아간 진짜 사람이 있는 팀은 그대로). 떠난 멤버(세상을 떠남 · 은퇴 · 보관함)는 뺀다
function wTeamSk(s, NB) {
  for (const id in NB) {
    const n = NB[id];
    if (!TP_DEB[n.f] || !n.pi || !n.pi.length || n.pi.some(i => !wLive(s, i))) continue;
    const M = n.pi.map(i => s.w.P[i]).filter(r => r && !r.st && !(n.mo && n.mo.includes(r.id)) /* v462: 남은 멤버의 실력 */);
    if (!M.length || M.some(r => !r.sk)) continue;
    n.sk = Math.round(U.clamp(tpPowQ(wPowF(n, M[0]), M.map(r => wQ(s, r))), 1, 100));
  }
}
function wQ(s, r) { const sk = {}; for (const k in r.sk) sk[k] = { lv: r.sk[k][0] }; return { sk, tal: wTalR(s, r), pt: r.pt }; }
// v298: 꿈을 접은 사람 가운데 가르칠 만한 사람 — 트레이너가 될 수 있는 나이(tra)까지 · 가르치는 재능이 트레이너감(tt[0])만큼 · 트레이너 분야 특기가 tw 이상
//   돌려주는 값: 가장 잘하는 트레이너 분야 (아니면 null). 이 사람은 보관함에 가지 않는다 (wArc)
function wTeach(s, r, y) {
  if (r.st !== 3 || !r.sk || !r.tl || y - r.by > TP.tra[1]) return null;
  let b = null;
  for (const k of TP.trk) { const v = r.sk[teachSk(k)]; if (v && v[0] >= TP.tw && (!b || v[0] > r.sk[teachSk(b)][0])) b = k; }
  return b && tpTt({ tal: wTalR(s, r) }) ? b : null;
}
// v298: 학원 · 레슨 강사 (가르칠 만한 꿈을 접은 사람 — 트레이너가 될 수 있는 나이부터, 해마다 ti[0] 확률로 시작하고 ti[1] 확률로 그만둔다)
//   일하는 동안 교육과 가르치는 분야 특기가 기획사 트레이너가 일하며 느는 만큼 는다 (tpTrMonth와 같게 — 열두 달). 그래서 기획사가 트레이너로 데려가기 쉬워진다 (tpTrFind)
//   기록: ij 강사로 일하기 시작한 해 · ik 가르치는 분야 (트레이너 분야). 그만두면 지난 일(th)에 '학원 강사'로 남는다 (트레이너로 일한 기록과 같은 꼴)
//   시작 · 그만둠은 세계 번호 · 사람 번호 · 그해로 정한 난수 (세상을 떠나는 것과 같게 — 같은 해를 다시 굴려도 같다)
function wInst(s, r, y, k) {
  if (milOn(s, r.id, r) || r.ij == null && kidShut(s, r.id, 'inst') /* v463 */) return; // v461: 군 복무 중에는 시작하지도 그만두지도 않는다
  const R = seedRnd(idSeed(s.w.id + ':i:' + r.id + ':' + y));
  if (r.ij != null) { if (R() < TP.ti[1]) { wInstEnd(r, y); return; } }
  else { if (y - r.by < TP.tra[0] || R() >= TP.ti[0]) return; r.ij = y; r.ik = k; }
  const p = { tal: wTalR(s, r), by: r.by };
  if (!r.sk.edu) r.sk.edu = [1, Math.max(1, rollPot(p, 'edu'))];
  for (const kk of [teachSk(r.ik), 'edu']) if (r.sk[kk]) for (let m = 0; m < 12; m++) wGrow(s, r.sk[kk], kk, CO_ST_GROW, 1, p);
  wScout(s, r, p, 12);
}
// v498: 아직 데뷔하지 못한 지망생 — 가장 잘하는 것이 연기 · 예능 · 그림 · 글인 사람은 학교를 마친 뒤에도 데뷔할 나이까지 혼자 연습한다 (예전에는 19살에 멈춰 예능인 · 작가 신인의 실력이 28~31이었다)
//   한 달 연습량은 아이 기본 (tpBase — 성실한 만큼) × b. 웹툰은 그림과 글이 함께 쓰여 다른 하나도 b2만큼. 다른 일을 하는 사람 (스태프 · 강사 · 교사 · 연습생)과 군 복무 중인 사람은 아니다
//   v499: 떠난 해는 떠난 달부터 (r.lm — 그해 앞 달은 풀에서 이미 자랐다. 한 번 쓰고 지운다). 꿈을 접은 지 세 해가 지나면 보관함으로 가므로 (wArcOk) 대부분은 스물두 살 무렵까지다
const WHP = { a: [19, 32], ks: ['acting', 'variety', 'art', 'script'], min: 15, b: 6, b2: 0.5 };
function wHopeY(s, r, y) {
  const M = r.lm != null ? U.clamp(calY(s) * 12 + calM(s) - r.lm, 0, 12) : 12; delete r.lm;
  const a = y - r.by; if (a <= WHP.a[0] || a > WHP.a[1] || !r.sk || r.sj || r.ij != null || r.sct || r.ag || r.m || s.people[r.id] || milOn(s, r.id, r)) return;
  let b = null; for (const k in r.sk) if (k !== 'study' && k !== 'edu' && (!b || r.sk[k][0] > r.sk[b][0])) b = k;
  if (!b || !WHP.ks.includes(b) || r.sk[b][0] < WHP.min) return;
  const p = { tal: wTalR(s, r), by: r.by }, q = tpBase(p.tal) * WHP.b, o = b === 'art' ? 'script' : b === 'script' ? 'art' : null;
  for (let m = 0; m < M; m++) { wGrow(s, r.sk[b], b, q, 1, p); if (o && r.sk[o]) wGrow(s, r.sk[o], o, q * WHP.b2, 1, p); }
}
function wInstEnd(r, y) { if (r.ij == null) return; if (!(r.ij > y)) /* 1월에 강사가 되고 2월에 학교로 가면 (학년으로는 지난해다) 적지 않는다 */ (r.th = r.th || []).push([r.ij, y, '학원 강사', r.ik]); delete r.ij; delete r.ik; }
// ───── v316 (14-5 살아 있는 업계): 음악 쪽 스태프 — 작곡가 · 작사가 · 프로듀서 · 안무가가 세계의 사람으로 일한다 (v317: 영상 · 그 밖 스태프도 — MS_F) ─────
// 기획서: "작곡가·작사가: 곡 쓰기, 곡 채택, 협업, 히트곡, 저작권 수입 · 프로듀서·A&R: 앨범 제작, 곡 고르기, 담당 아티스트 키우기" · 메모: 경쟁 · 선발은 세계에 실제로 있는 인물로 (지어낸 사람 · 숨은 눈금 금지)
//   s.w.ms {c 작곡가 · l 작사가 · p 프로듀서 · d 안무가: [세계 사람 번호, …]} — 지금 그 일을 하는 사람. 그 사람의 가벼운 기록(s.w.P)에:
//     sj 하는 일 · sy 시작한 해 · sc 지금까지 참여한 곡 · 작품 (u) · sh 그 가운데 히트 · sn 올해 참여한 수 · s0 지난해 참여한 수. 그만두면 지난 일(th)에 [시작한 해, 끝난 해, '', 주 특기, 하는 일 이름]
//   일: 업계 아이돌 그룹 · 기획사 솔로(싱어송라이터 말고 — 밴드 · 싱어송라이터는 자기 곡을 쓴다)가 컴백할 때마다 작곡 · 작사 · 프로듀싱 (아이돌 그룹은 안무까지) 한 사람씩 (msPick)
//     팬이 많은 팀일수록 더 잘하는 사람을 데려온다 (무작위로 k명을 보고 가장 잘하는 사람 — k는 팬 1천 1명 · 1만 2명 · 10만 3명 · 100만 4명). 히트를 많이 낸 사람은 조금 더 (sh, 10까지)
//     곡의 힘에 작곡 · 프로듀싱 · 작사 실력이 들어간다 (npcPure — (작곡 0.45 · 프로듀서 0.35 · 작사 0.2 평균 − 업계 평균 w.mq) × q[1]. 업계 평균만큼이면 예전과 같다)
//       w.mq: 업계 곡에 참여한 스태프 실력의 이동 평균 (곡마다 q[2]만큼 따라간다, 처음 q[0]). 처음에 고정 기준(62)으로 두니 고른 스태프가 잘하는 쪽이라 곡의 힘이 평균 +3 올랐다 (세계 시험 ㉙)
//   사람 수 (cnt — 한 해 업계 컴백 220번쯤을 계획서의 1년 일감(작곡 채택 3~6 · 작사 4~8 · 프로듀서 앨범 2~3 · 안무 1~2)에 맞춰 어림. 안무가 · 프로듀서는 더 적게 — 저장 크기)
//   해마다 (msYear — wYear 안, 세계 번호 · 그해로 정한 난수):
//     일하는 만큼 주 특기가 는다 (학원 강사 · 기획사 트레이너와 같은 식 — 열두 달 CO_ST_GROW)
//     그만둠: 늦은 나이(old[0]세부터 한 해 old[1]) · 두 해 내리 일이 없으면 idle (그만둔 뒤 back년은 빈자리로 돌아오지 않는다). 세상을 떠나면 일도 끝난다
//     작곡가로 pro[0]년 넘게 일하고 작곡 pro[1] 넘는 사람은 한 해 pro[2]로 프로듀서가 된다 (기획서: "작곡가 → 프로듀서")
//     빈자리: 일이 없는 세계의 사람(꿈을 접은 사람 · 은퇴한 사람 — 트레이너 · 학교 선생님 · 학원 강사는 빼고) 가운데 그 특기가 lv[0] 넘는 사람을 잘하는 차례로. 없으면 새 사람 (기획사 트레이너와 같게 — tpTrNew)
//   처음 세계 · 예전 저장은 처음 볼 때 cnt만큼 채운다 (msEnsure — 일 없는 세계 사람 먼저, 모자라면 새 사람: 기획사 트레이너와 같게 실력 lv · 나이 26~55)
// v317 (영상 · 그 밖): 연출감독 · 시나리오 작가 (업계 배우의 작품) · 애니메이션 감독 · 애니메이터 (업계 성우의 애니메이션 — 작화 둘) · 편집자 (업계 버튜버의 영상)
//   r: 작품 카드에 붙는 맡은 일 이름. 사람 수는 계획서 1년 일감 (연출 드라마 1~2년에 1편 · 극본 1~2년에 1편 · 애니 감독 1~2년에 1편 · 애니메이터 1~2편 · 편집자 전담 1~2명)에
//   업계 활동 수 (배우 12명 · 성우 8명 · 버튜버 10명 × 한 해 0.84번 — NPC_ACT)를 맞춰 어림
//   sc: 일하면서 스카우트도 기른다 (v320 — wScout)
//   u: 참여한 것을 세는 말 (곡 · 작품) · l2: 빈자리에 데려올 때 둘째 특기(k2)도 이만큼 (켄고 검수: 애니메이션 감독을 연출만 보고 골라 그림을 못 하는 사람이 됐다)
//   켄고 검수: 연출감독 · 시나리오 작가 8명이면 한 해 1.5편 (계획서 1~2년에 1편) — 14명으로
const MS_J = {
  c: { n: '작곡가', r: '작곡', u: '곡', k: 'compose', cnt: 45, lv: [45, 88], tl: ['music', 'creative'] },
  l: { n: '작사가', r: '작사', u: '곡', k: 'lyric', cnt: 30, lv: [45, 88], tl: ['verbal', 'creative'] },
  p: { n: '프로듀서', r: '프로듀서', u: '곡', k: 'compose', k2: 'lyric', sc: 1, cnt: 40, lv: [55, 90], tl: ['music', 'insight'] },
  d: { n: '안무가', r: '안무', u: '곡', k: 'dance', cnt: 30, lv: [60, 90], tl: ['rhythm', 'express'] },
  v: { n: '연출감독', r: '연출', u: '작품', k: 'direct', k2: 'script', sc: 1, cnt: 50, lv: [50, 90], tl: ['aesth', 'insight'] },
  w: { n: '시나리오 작가', r: '극본', u: '작품', k: 'script', cnt: 50, lv: [45, 88], tl: ['verbal', 'creative'] },
  g: { n: '애니메이션 감독', r: '감독', u: '작품', k: 'direct', k2: 'art', l2: 30, sc: 1, cnt: 12, lv: [45, 88], tl: ['aesth', 'creative'] },
  a: { n: '애니메이터', r: '작화', u: '작품', k: 'art', cnt: 30, lv: [35, 88], tl: ['aesth', 'hands'] },
  e: { n: '편집자', r: '편집', u: '영상', k: 'edit', sc: 1, cnt: 6, lv: [40, 88], tl: ['aesth', 'creative'] },
  //   v324: 방송 쪽 (작품에 참여하지 않는 일 — nw: 일감이 없다고 그만두지 않는다, fm: 이름값 배수 — 예전 makeIndustry처럼 낮게)
  b: { n: '음악방송 PD', r: '연출', u: '', k: 'direct', cnt: 12, lv: [40, 85], tl: ['aesth', 'insight'], nw: 1, fm: 0.01 },
  t: { n: '예능 작가', r: '구성', u: '', k: 'script', k2: 'variety', cnt: 20, lv: [35, 85], tl: ['verbal', 'humor'], nw: 1, fm: 0.01 },
  //   경영인 (회사를 맡아 운영하는 사람 — CEO 후보 · 회장 · 창업자가 여기서): 30살부터 (a0)
  //     v385: pe — 설득도 (사업보다 10~25 낮게 — 대표가 되면 본부장이 없거나 자기보다 못할 때 직접 나선다)
  x: { n: '경영인', r: '경영', u: '', k: 'biz', sc: 1, pe: 1, cnt: 30, lv: [30, 85], tl: ['insight', 'intel'], nw: 1, fm: 0.01, a0: 30 },
  //   v325: 회사에서 일하는 사람 (다른 회사의 팀 · 내 회사 직원 지원자가 여기서 — 세계의 일 없는 사람은 거의 꿈을 접은 젊은 사람이라 실력이 낮다)
  m: { n: '마케터', r: '마케팅', u: '', k: 'biz', cnt: 60, lv: [25, 80], tl: ['insight', 'verbal'], nw: 1, fm: 0.01, a0: 22 },
  k: { n: '영상 편집자', r: '편집', u: '', k: 'edit', sc: 1, cnt: 30, lv: [30, 85], tl: ['aesth', 'creative'], nw: 1, fm: 0.01, a0: 22 },
  q: { n: '연출가', r: '연출', u: '', k: 'direct', k2: 'script', sc: 1, cnt: 30, lv: [35, 85], tl: ['aesth', 'insight'], nw: 1, fm: 0.01, a0: 24 },
  r: { n: '작화가', r: '작화', u: '', k: 'art', cnt: 40, lv: [30, 85], tl: ['aesth', 'hands'], nw: 1, fm: 0.01, a0: 22 },
  //   v382: 세계 음악 기획사 · 플레이어 회사의 A&R 자리가 여기서 (worldco.js warFill · company.js CO_SW — 일 없는 사람 가운데 스카우트를 하는 사람은 세계에 거의 없다: 잰 값 1명)
  h: { n: 'A&R 담당자', r: 'A&R', u: '', k: 'scout', k2: 'compose', cnt: 40, lv: [30, 88], tl: ['insight', 'music'], nw: 1, fm: 0.01, a0: 22 },
  //   v386: 캐스팅 디렉터 (세계 회사 · 플레이어 회사의 캐스팅 디렉터 자리가 여기서 — worldco.js WCO_J hh · company.js CO_SW). jd: 심사 특기 (하나마다 75% · 스카우트의 55~95% — company.js coStaffCand와 같게)
  s: { n: '캐스팅 디렉터', r: '캐스팅', u: '', k: 'scout', jd: ['vocal', 'rap', 'dance', 'guitar', 'bass', 'drum', 'keyboard', 'variety', 'game', 'acting'], cnt: 60, lv: [25, 80], tl: ['insight', 'intel'], nw: 1, fm: 0.01, a0: 24 },
  //   v512: 세션 연주자 (기획사 그룹 · 기획사 솔로의 앨범에 악기마다 한 명 — msSes). 밴드 · 싱어송라이터는 직접 연주한다
  i: { n: '세션 기타리스트', r: '기타 세션', u: '곡', k: 'guitar', cnt: 12, lv: [50, 90], tl: ['music', 'hands'] },
  o: { n: '세션 베이시스트', r: '베이스 세션', u: '곡', k: 'bass', cnt: 12, lv: [50, 90], tl: ['rhythm', 'hands'] },
  n: { n: '세션 건반 연주자', r: '건반 세션', u: '곡', k: 'keyboard', k2: 'piano', cnt: 12, lv: [50, 90], tl: ['music', 'hands'] },
  u: { n: '세션 드러머', r: '드럼 세션', u: '곡', k: 'drum', cnt: 12, lv: [50, 90], tl: ['rhythm', 'athletic'] },
};
const MS_SS = 'ionu'; // 세션 넷 (앨범 A.ss · 최근 곡 n.rl.ss의 차례)
// v317: 업계 분야마다 작품 한 편에 참여하는 스태프 (차례대로 n.wk.by)
const MS_F = { actor: 'vw', voice: 'gaa', vtuber: 'e' };
const MS = { age: [20, 55], old: [62, 0.25], idle: 0.4, back: 3, pro: [5, 62, 0.2], q: [70, 0.15, 0.01, 0.08], w: [0.45, 0.2, 0.35],
  ss: 0.12, dn: 0.075, sn: 3 }; // v512: 세션 몫 (실력이 평균보다 1 높을 때마다 앨범 모든 곡의 완성도) · 안무 몫 (그룹 타이틀의 힘) · 한 사람이 한 달에 녹음하는 앨범 수
// v458: 업계 예능인은 한 해 방송 일을 하며 화술이 오른다 (크리에이터는 market.js mktBCrTrain · 버츄얼 아이돌은 vrYear)
function persDeb(s, n) { const r = n.pi && wOn(s) && s.w.P[n.pi[0]]; if (r && r.sk && r.tl) persW(s, r, 1, 1, { tal: wTalR(s, r), by: r.by }, 0); } // 예능인으로 데뷔하면 1레벨로
function persYear(s) { if (!npcOn(s)) return; for (const n of npcList(s, 'variety')) { const r = n.pi && s.w.P[n.pi[0]]; if (!r || r.st === 2 || !r.sk || !r.tl || n.ph === 'rest') continue; persW(s, r, CO_ST_GROW, 1, { tal: wTalR(s, r), by: r.by }, 12); const x = s.people[r.id]; if (x && x.alive !== false && !x.co) wRealSk(s, x, r); } }
function msOn(s) { return wOn(s) && !!s.w.ms; }
// v476: 명단의 정원과 견주는 수 — 스스로 시작한 자녀 (r.kx — kid.js)는 정원 밖. 승격 · 이직하면 보통 자리 (msEnd)
function msSeatN(s, j) { return (s.w.ms[j] || []).filter(id => !(s.w.P[id] || {}).kx).length; }
//   켄고 검수: 처음 채운 사람은 지난해 일감(s0)을 모르므로 첫해에는 '일 없음'으로 그만두지 않는다 (s0을 비워 둔다). 예전 저장도 일 없는 세계 사람을 먼저 (msFill)
//   v317: 새 일(영상 · 그 밖)이 생긴 저장도 그 일만 처음 채움으로
function msEnsure(s) {
  if (!wOn(s)) return;
  const M = s.w.ms || (s.w.ms = {});
  let add = false, ad2 = false;
  for (const j in MS_J) if (!M[j]) { M[j] = []; if (MS_SS.includes(j)) ad2 = true; else add = true; }
  if (add) msFill(s, calY(s), true);
  if (ad2) npcSeeded(`${s.w.id}:mss0`, () => msFill(s, calY(s), true, MS_SS)); // v512: 세션은 세계 번호로 정한 자기 난수로 (게임 난수를 밀지 않는다)
  //   v385: 예전 저장의 경영인 명단에도 설득을 한 번
  if (!s.w.ms385) { s.w.ms385 = 1; for (const id of M.x || []) msPersUp(s, s.w.P[id]); }
}
// v385: 회사를 운영하는 사람의 설득 (처음 한 번 — 사업보다 10~25 낮게. 그다음부터는 일하며 자란다: msYear · worldco.js wcoGrow). 진짜 사람이면 그 사람에게도
//   v395: 본부장 (hd)은 설득이 맡은 일이라 사업보다 0~16만 낮게 (예전 섭외 매니저 자리의 실력과 비슷한 눈금 — 소형 32 · 중형 44 · 대형 56)
function msPersUp(s, r, hd) {
  if (!r || !r.sk || r.sk.pers || !r.sk.biz || !r.tl) return;
  const x = s.people[r.id], L = Math.max(1, Math.round(r.sk.biz[0]) - (hd ? U.int(0, 16) : U.int(10, 25)));
  if (x && x.alive !== false) { if (!has(x, 'pers')) learnSkill(s, x, 'pers', L); r.sk.pers = [x.sk.pers.lv, x.sk.pers.pot]; return; }
  r.sk.pers = [L, Math.max(L, rollPot({ tal: wTalR(s, r), by: r.by }, 'pers'))];
}
// ───── v399 (14-9): 업계에 들어오는 사람의 나이 · 실력 (기획-v399.md) ─────
// 사용자 (2026-12-16): "새로 오는 사람은 대부분 20대 후반/30대부터는 이직 위주(경력직)"
//   새로 들어오는 사람은 23~31세 (a — 26~28세가 가장 많다), 경영인은 30~38세 (xa0). 실력은 그 일의 범위 안에서 낮게 시작한다 (lv 회사 직원 일 · lw 작품에 참여하는 일 (이름을 올릴 만해야 들어온다) — 나이가 많을수록 · 드물게 높게, 볼록)
//   한계는 재능 (rollPot)과 나이 여유 (coStaffRoom) 가운데 높은 쪽 — 큰 회사가 바라는 실력까지 자라는 사람이 있게
//   처음 세계에서 이미 일하던 사람은 직급에 맞는 나이 (py [처음, 끝, 가장 많은 나이 둘] — 그 밖은 끝으로 갈수록 드물게)
//   해마다 명단 빈자리: nw (회사 직원 일) · wk (작품에 참여하는 일)만큼은 새로 들어오는 사람 (세계에 사는 일한 적 없는 31세 (old)까지의 사람부터 — 없으면 새 사람), 나머지는 일해 본 사람
const WN = { a0: 23, xa0: 30, old: 31, a: [4, 9, 16, 25, 25, 25, 9, 4, 1], lv: [0.04, 0.16, 0.44], lw: [0.2, 0.16, 0.5], nw: 0.7, wk: 0.2,
  py: { mem: [25, 44, 29, 34], lead: [34, 51, 38, 43], hd: [40, 57, 45, 50], ceo: [42, 59, 48, 54], tr: [26, 49, 30, 37], x: [34, 57, 42, 50], art: [25, 55, 30, 42] } };
function wNewA(x) { return (x ? WN.xa0 : WN.a0) + U.wpick(WN.a.map((w, i) => [i, w]), e => e[1])[0]; }
function wNewL(J, a, x) { const d = (a - (x ? WN.xa0 : WN.a0)) / 8, u = Math.random(), W = J.nw ? WN.lv : WN.lw, [lo, hi] = J.lv; return Math.round(lo + (hi - lo) * (W[0] + W[1] * d * d + W[2] * u * u)); }
function wPyrA(k) { const [a, b, c, d] = WN.py[k], L = []; for (let i = a; i <= b; i++) { const q = i < c ? (c - i) / (c - a) : i > d ? (i - d) / (b - d) : 0; L.push([i, 0.05 + 0.95 * (1 - q) * (1 - q)]); } return U.wpick(L, e => e[1])[0]; }
// 일해 본 사람인가 (활동 · 트레이너 · 직원 · 버츄얼 · 채널 — 만난 사람 · 전직 희망자도) · 업계 일을 새로 시작할 수 있나 (일해 본 적이 없으면 31세까지)
function wWorked(s, r) { const x = s.people[r.id]; return !!(r.sj || r.tk || r.ps || r.sct || r.ij != null /* 지금 첫 직장에 다니는 사람도 */ || (r.th && r.th.length) || (r.h && r.h.length) || (r.vh && r.vh.length) || (r.ych && r.ych.length) || r.wj || x && x.rel !== '자녀' && x.rel !== '형제자매' /* v468: 가족은 실제로 일한 기록으로만 */); }
function wEntOk(s, r, y) { return y - r.by <= WN.old || wWorked(s, r); }
// 중도 이탈 — 업계를 아주 떠난다 (r.st 4). 해마다 한 번 (worldco.js wcoQuit — 세계 회사의 팀원 · 팀장 · A&R · 트레이너, msYear — 회사 직원 일의 명단). 다시 뽑히지 않는다 — 지난 일 · 인맥은 남는다
//   b 누구나 · nw [이만큼, 업계 경력 몇 년까지 (팀원 · 명단)] · d [자리가 바라는 실력에 못 미침, 이만큼 모자라면 끝] · st [승진 못 하고 같은 자리, 몇 해부터, 몇 해 만에 끝] · hst 팀장 (본부장 자리가 있는 회사) · f 회사가 빚 · 긴축
//   · a [나이: 팀원, 팀장이 이 나이부터, 몇 해 만에 끝, 이만큼]. 모두 볼록 (제곱) · max 끝. 작품에 참여하는 일은 지금처럼 일감이 없으면 (MS.idle)
const WQ = { b: 0.015, nw: [0.085, 5], d: [0.18, 20], st: [0.09, 6, 10], hst: [10, 12], f: 0.025, a: [45, 52, 17, 0.2], max: 0.45 };
//   업계에서 처음 일한 해 (직원 · 트레이너 — 가수 · 배우로 활동한 해는 빼고)
function wJobY0(r, y) { let v = y; for (const e of r.th || []) if (e[0] < v) v = e[0]; for (const q of [r.sj ? r.sy : null, r.ag ? r.ty : null, r.ps ? r.ps[0] : null]) if (q != null && q < v) v = q; return v; }
//   o { need 자리가 바라는 실력, v 실력, yr 그 자리에 있은 햇수, top 팀장, hd 본부장 자리가 있는 회사, weak 빚 · 긴축 }
function wQuitP(r, y, o) {
  const C = x => U.clamp(x, 0, 1), Q = WQ, D = C((o.need - o.v) / Q.d[1]), B = o.top ? (o.hd ? C((o.yr - Q.hst[0]) / Q.hst[1]) : 0) : C((o.yr - Q.st[1]) / Q.st[2]), A = C((y - r.by - Q.a[o.top ? 1 : 0]) / Q.a[2]);
  const G = C(((o.gr || 0) - RV.gr.q[0]) / (100 - RV.gr.q[0])); // v400: 불만이 아주 크면 제의가 없어도 그만둔다 (review.js)
  return Math.min(Q.max, Q.b + RV.gr.q[1] * G * G * G + (!o.top && y - wJobY0(r, y) <= Q.nw[1] ? Q.nw[0] : 0) + Q.d[0] * D * D + Q.st[0] * B * B + (o.weak ? Q.f : 0) + Q.a[3] * A * A);
}
function wQuit(s, r) { if (!r || r.st === 2) return; r.st = 4; delete r.wj; delete r.wjy; delete r.wjf; delete r.wjr; }
// 새 사람 (세계의 사람 — 기획사 트레이너와 같은 꼴: 그 일에 맞는 재능 둘을 10~25 올리고, 주 특기는 lv 안). init: 처음 세계에서 이미 일하던 사람 — 아니면 새로 들어오는 사람 (위 WN)
function msNew(s, j, init) {
  const J = MS_J[j], x = j === 'x', g = U.chance(0.5) ? '여' : '남', a = init ? wPyrA(x ? 'x' : J.nw ? 'mem' : 'art') : wNewA(x), by = calY(s) - a, tal = randTalents(), room = coStaffRoom(a), sk = {};
  for (const k of J.tl) tal[k] = Math.min(98, tal[k] + U.int(10, 25));
  const put = (k, l) => { sk[k] = [l, Math.min(100, Math.max(l, Math.round(l + room * U.fl(0.7, 1.3)), init ? 0 : rollPot({ tal, by }, k)))]; };
  const L = init ? U.int(J.lv[0], J.lv[1]) : wNewL(J, a, x);
  put(J.k, L);
  if (J.k2) put(J.k2, Math.max(1, L - U.int(10, 25)));
  if (J.sc) put('scout', Math.max(1, Math.round(L * U.fl(0.3, 0.7))));
  if (J.pe) put('pers', Math.max(1, L - U.int(10, 25)));
  if (J.jd) for (const k of J.jd) if (U.chance(0.75)) put(k, Math.max(1, Math.round(L * U.fl(0.55, 0.95)))); // v386
  return wNew(s, { n: genName(g, by), g, by, lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: wTlW(s, tal), sk });
}
//   참여곡 · 히트(sc · sh)는 일을 바꿔도 이어진다 (작곡가 → 프로듀서)
function msStart(r, j, y, s) { r.sj = j; r.sy = Math.max(r.by + 20, y); r.sc = r.sc || 0; r.sh = r.sh || 0; r.sn = 0; r.s0 = 0; delete r.st; delete r.ly; const x = s && s.people[r.id]; if (x && (x.ind || r.wj)) { x.job = MS_J[j].n; x.ind = true; } delete r.wj; delete r.wjy; delete r.wjf; delete r.wjr; return r; }
// 스태프 일을 그만둔 지 MS.back년이 안 된 사람 (켄고 검수: 일이 없어 그만둔 사람이 그해 빈자리로 바로 돌아왔다)
function msRecent(r, y) { const e = r.th && r.th[r.th.length - 1]; return !!e && e[2] === '' && !!e[4] && y - e[1] < MS.back; }
// 일을 그만둔다 (die — 세상을 떠남): 지난 일에 남기고, 은퇴한 사람이 된다
function msEnd(s, r, y, die) {
  const M = s.w.ms && s.w.ms[r.sj], i = M ? M.indexOf(r.id) : -1;
  if (i >= 0) M.splice(i, 1);
  if (!(r.sy > y)) (r.th = r.th || []).push([r.sy, y, '', MS_J[r.sj].k, MS_J[r.sj].n]); // v389 (봇이 찾음): 시작 해 (20살 — msStart)가 오기 전에 그만두면 지난 일에 남기지 않는다 (시작 2054 · 끝 2053처럼 거꾸로 남았다)
  for (const k of ['sj', 'sy', 'sn', 's0', 'kx']) delete r[k];
  if (!die) r.st = 1;
  //   v318 (켄고 검수): 진짜 사람이 된 스태프는 직업도 (예전엔 은퇴해도 '작곡가'로 남아 검색 · 다시 만나기에 나왔다). 세상을 떠났으면 세계 기록에도 남긴다
  const x = s.people && s.people[r.id];
  if (x && die) { r.st = 2; r.dy = r.dy || y; }
  else if (x && x.ind) x.job = '은퇴';
}
// 이 업계 가수의 곡에 필요한 스태프 (아이돌 그룹 — 작곡 · 작사 · 프로듀서 · 안무, 기획사 솔로 · 아이돌 출신 솔로 — 안무 빼고, 밴드 · 싱어송라이터 — 없음)
function msNeed(s, n) {
  if (n.f === 'idolg') return 'clpd';
  if (n.f !== 'solo') return '';
  const r = wOn(s) && n.pi && n.pi[0] ? s.w.P[n.pi[0]] : null;
  return wPowF(n, r) === 'band' ? '' : 'clp';
}
//   v399: 회사 직원 일의 명단에서 바라는 실력 (소형 회사의 팀원만큼 · 회사에 그 자리가 없는 일은 명단의 맨 아래 조금 위)
function msNeedL(j) { return j === 'm' ? WCO_J.mk.L[1] + WCO_ST.mL : j === 's' ? WCO_J.hh.L[1] + WCO_ST.mL : j === 'h' ? coRoleVals(1, 0).lv - 23 : j === 'x' ? WCO_J.hd.L[1] : MS_J[j].lv[0] + 5; }
function msLv(r, j) { const v = r && r.sk && r.sk[MS_J[j].k]; return v ? v[0] : 0; }
//   k: 몇 명을 보고 고르나 (업계 가수는 팬 수, 다른 분야는 인기 — msK). no: 이 작품에 이미 들어간 사람 (애니메이터 둘이 같은 사람이 되지 않게)
function msPick(s, j, k, no) {
  const L = s.w.ms[j];
  if (!L || !L.length) return null;
  //   켄고 검수: 이미 들어간 사람을 뽑으면 그 차례를 버려서, 한 명만 보는 작품은 열에 하나쯤 작화가 한 명뿐이었다 — 다른 사람을 볼 때까지 (3k번까지)
  let b = null, bv = -1;
  for (let i = 0, got = 0; got < k && i < k * 3; i++) { const r = s.w.P[U.pick(L)]; if (!r || !wcoAlive(s, r.id) /* v513: 해 중간에 세상을 떠난 사람 */ || (no && no.includes(r)) || milOn(s, r.id, r) /* v461 */) continue; got++; const v = msLv(r, j) + Math.min(10, r.sh || 0); if (v > bv) { b = r; bv = v; } }
  return b;
}
// 팬 1천 1명 · 1만 2명 · 10만 3명 · 100만 4명 (업계 가수), 인기 25마다 한 명 더 (다른 분야)
function msK(n) { return NPC_FANM[n.f] ? U.clamp(Math.round(Math.log10(1 + npcFans(n)) - 2), 1, 4) : U.clamp(1 + Math.floor((n.pop || 0) / 25), 1, 4); }
// v317: 업계 배우 · 성우 · 버튜버의 작품 한 편 (MS_F): 참여한 사람과 히트 확률에 더할 몫 (스태프 실력 평균 − 그 분야 이동 평균 w.mv) × q[1] ÷ 100 — 평균만큼이면 예전과 같다
function msWork(s, n) {
  const need = msOn(s) && MS_F[n.f];
  if (!need) return null;
  const k = msK(n), P = [];
  for (const j of need) P.push(msPick(s, j, k, P));
  const Q = need.split('').map((j, i) => P[i] ? msLv(P[i], j) : null).filter(v => v != null);
  if (!Q.length) return null;
  //   켄고 검수: 분야마다 한 해 작품이 5~12편뿐이라 곡과 같은 속도(1%)로는 처음 값(70)에 10년 넘게 묶여 히트 확률이 한쪽으로 기울었다 — 첫 작품 실력에서 시작해 작품마다 MS.q[3]씩
  const V = s.w.mv || (s.w.mv = {}), q = Q.reduce((a, v) => a + v, 0) / Q.length, c0 = V[n.f] != null ? V[n.f] : q;
  V[n.f] = Math.round((c0 + (q - c0) * MS.q[3]) * 100) / 100;
  return { by: P.map(r => r ? r.id : null), dp: (q - c0) * MS.q[1] / 100 };
}
// 컴백 한 번의 스태프: [작곡, 작사, 프로듀서, 안무] 번호 (없는 자리는 null)와 곡의 힘에 더할 몫
//   v381: c — 이미 고른 곡의 작곡가 (walbum.js waPick). 작곡 몫은 그 곡 완성도에 들어 있어 여기서는 평균으로 센다
//   v405: pr — 그 회사의 전담 프로듀서
function msCredits(s, n, c, pr) {
  const need = msOn(s) ? msNeed(s, n) : '';
  if (!need) return null;
  const k = msK(n), P = 'clpd'.split('').map(j => !need.includes(j) ? null : j === 'c' && c ? c : j === 'p' && pr ? pr : msPick(s, j, k));
  if (!P[0] && !P[1] && !P[2]) return null;
  const W = MS.w, c0 = s.w.mq != null ? s.w.mq : MS.q[0], q = [c ? c0 : msLv(P[0], 'c') || c0, msLv(P[1], 'l') || c0, msLv(P[2], 'p') || c0], qq = q[0] * W[0] + q[1] * W[1] + q[2] * W[2];
  s.w.mq = Math.round((c0 + (qq - c0) * MS.q[2]) * 100) / 100;
  return { by: P.map(r => r ? r.id : null), dq: (qq - c0) * MS.q[1] + (P[3] ? msAvg(s, 'd', msLv(P[3], 'd')) * MS.dn : 0) }; // v512: 안무 몫 (그룹 타이틀만)
}
// v512: 그 자리의 이동 평균과 얼마나 다른가 (평균만큼이면 0). 처음에는 그때까지의 평균, 그다음부터 MS.q[2]씩 따라간다. s.w.mav = { d 안무, s 세션 } — [평균, 본 수]
function msAvg(s, k, v) { const A = s.w.mav || (s.w.mav = {}), a = A[k] || (A[k] = [v, 0]), d = v - a[0]; a[1]++; a[0] = Math.round((a[0] + d * Math.max(MS.q[2], 1 / a[1])) * 1000) / 1000; return d; }
// v512: 앨범의 세션 넷 (기타 · 베이스 · 건반 · 드럼): 기획사 그룹 · 기획사 솔로의 앨범만. 명단에서 이달 녹음이 MS.sn장 안 찬 사람 가운데 msK명을 보고 고른다 (팬이 많을수록 더 좋은 사람). 모두 찼으면 그 자리는 빈다 (몫은 나머지의 평균으로)
//   돌려주는 값: ss 번호 넷 (없는 자리는 null) · dq 앨범 모든 곡의 완성도에 더할 몫. 고르는 난수는 팀 · 달로 정한 자기 것
function msSes(s, n) { return msOn(s) && msNeed(s, n) ? msSesP(s, n.id, msK(n)) : null; }
function msSesP(s, key, k) {
  const B = s.w.sm && s.w.sm.t === s.t ? s.w.sm : (s.w.sm = { t: s.t, n: {} });
  const P = npcSeeded(`${s.w.id}:mss:${key}:${s.t}`, () => MS_SS.split('').map(j => {
    const L = (s.w.ms[j] || []).map(id => s.w.P[id]).filter(r => r && wcoAlive(s, r.id) && (B.n[r.id] || 0) < MS.sn && !milOn(s, r.id, r)); let b = null, bv = -1;
    for (let i = 0; i < k && L.length; i++) { const r = L.splice(U.int(0, L.length - 1), 1)[0], v = msLv(r, j) + Math.min(10, r.sh || 0); if (v > bv) { b = r; bv = v; } }
    return b;
  }));
  const Q = P.map((r, i) => r && msLv(r, MS_SS[i])).filter(v => v != null); if (!Q.length) return null;
  for (const r of P) if (r) B.n[r.id] = (B.n[r.id] || 0) + 1;
  return { ss: P.map(r => r ? r.id : null), dq: msAvg(s, 's', Q.reduce((a, v) => a + v, 0) / Q.length) * MS.ss };
}
// v513: 플레이어 쪽 앨범 (소속 아이돌 · 솔로 album.js albNpc, 내 회사 company.js coAlbGo, 직접 내는 솔로 music.js myAlbGo)에도 같은 식으로 안무가 · 세션을 붙인다
//   f 'idolg' 안무 + 세션 · 'solo' 세션 (밴드 · 싱어송라이터는 부르지 않는다). pol: 편곡 · 작사 몫 (album.js albPolish)에 더한다 — da 모든 곡, dq 타이틀까지. 안무 몫은 세계의 타이틀 힘과 같게 완성도로 바꿔서 (곡 점수의 0.35배 — music.js songScore · walbum.js WAL.k)
//   곡 수는 만들 때 센다 (히트는 세계 쪽 앨범만). 제작 과정에 이름이 남는다 (pol.dn 안무 · pol.sn 세션)
//   soloInst: 플레이어가 기타 · 키보드 · 피아노를 세션만큼 치면 직접 연주한다 (세계의 싱어송라이터와 같게)
function soloInst(s) { const p = me(s); return ['guitar', 'keyboard', 'piano'].some(k => lv(p, k) >= MS_J.i.lv[0]); }
//   v528: ow — 내 회사의 사람 (댄스 트레이너). 불러올 안무가보다 잘하면 그 사람이 안무를 맡는다
function msStage(s, pol, f, key, fans, ow) {
  if (!wOn(s)) return pol;
  msEnsure(s); if (!msOn(s)) return pol;
  const k = U.clamp(Math.round(Math.log10(1 + Math.max(0, fans || 0)) - 2), 1, 4), S1 = msSesP(s, key, k), nm = id => (s.w.P[id] || {}).n;
  if (S1) { pol.da = (pol.da || 0) + S1.dq; pol.dq += S1.dq; pol.sn = S1.ss.filter(Boolean).map(nm); msCredit(s, S1.ss, false); }
  const d = f === 'idolg' ? npcSeeded(`${s.w.id}:msd:${key}:${s.t}`, () => msPick(s, 'd', k)) : null;
  if (f === 'idolg' && ow && lv(ow, 'dance') >= (d ? msLv(d, 'd') : 0)) { pol.dq += msAvg(s, 'd', lv(ow, 'dance')) * MS.dn / WAL.k; pol.dn = ow.name; }
  else if (d) { pol.dq += msAvg(s, 'd', msLv(d, 'd')) * MS.dn / WAL.k; pol.dn = d.n; msCredit(s, [d.id], false); }
  return pol;
}
// 곡이 나왔다: 참여한 사람마다 곡 수 · 히트 수
function msCredit(s, by, hit) {
  if (!by || !msOn(s)) return;
  for (const id of by) { const r = id && s.w.P[id]; if (!r || !r.sj) continue; r.sc++; r.sn++; if (hit) r.sh++; }
}
// 해마다 (wYear — 세계 번호 · 그해로 정한 난수 안에서): 그만둠 · 자라기 → 작곡가가 프로듀서로 → 빈자리
//   켄고 검수: 예전에는 작곡가를 볼 때 프로듀서 자리가 아직 차 있어(그해 그만두는 프로듀서는 뒤에서 봄) 프로듀서가 되는 일이 거의 없었다 — 그만둠을 모두 본 뒤에 올린다
function msYear(s, y) {
  msEnsure(s);
  wScoutFix(s);
  if (!msOn(s)) return;
  const M = s.w.ms;
  for (const j in M) if (!MS_SS.includes(j)) msYrJ(s, y, j);
  for (const id of M.c.slice()) {
    const r = s.w.P[id];
    if (M.p.length >= MS_J.p.cnt) break;
    if (!r || y - r.sy < MS.pro[0] || msLv(r, 'c') < MS.pro[1] || Math.random() >= MS.pro[2]) continue;
    msEnd(s, r, y); msStart(r, 'p', y, s); M.p.push(r.id);
    if (!r.sk.lyric) r.sk.lyric = [1, Math.max(1, rollPot({ tal: wTalR(s, r), by: r.by }, 'lyric'))];
  }
  msFill(s, y);
  npcSeeded(`${s.w.id}:mss:${y}`, () => { for (const j of MS_SS) msYrJ(s, y, j); msFill(s, y, false, MS_SS); }); // v512
}
// 한 명단의 한 해: 그만둠 · 자라기
function msYrJ(s, y, j) {
  const M = s.w.ms;
  for (const id of M[j].slice()) {
    const r = s.w.P[id];
    //   v318: 진짜 사람이 된 스태프가 세상을 떠났으면 그 일도 끝 (세계의 한 해는 진짜 사람을 건너뛴다)
    if (r && r.st !== 2 && s.people[id] && s.people[id].alive === false) { msEnd(s, r, y, true); continue; }
    if (!r || r.st === 2) { M[j].splice(M[j].indexOf(id), 1); continue; }
    //   올해 시작한 사람(처음 채움 · 빈자리)은 다음 해부터
    if (r.sy >= y || milOn(s, id, r) /* v461: 복무 중에는 그대로 */) continue;
    const a = y - r.by, idle = !MS_J[j].nw && r.s0 === 0 && !r.sn && y - r.sy >= 2 && !milYrs(s, id, r);
    if ((a >= MS.old[0] && Math.random() < MS.old[1]) || (idle && Math.random() < MS.idle)) { msEnd(s, r, y); continue; }
    if (MS_J[j].nw && Math.random() < wQuitP(r, y, { need: msNeedL(j), v: msLv(r, j), yr: y - r.sy })) { msEnd(s, r, y); wQuit(s, r); continue; } // v399
    const p = { tal: wTalR(s, r), by: r.by }, J = MS_J[j];
    if (J.pe) msPersUp(s, r); // v385: 다른 일에서 온 경영인
    for (const k of [J.k, J.k2, J.pe && 'pers']) if (k && r.sk[k]) for (let m = 0; m < 12; m++) wGrow(s, r.sk[k], k, CO_ST_GROW, 1, p);
    if (J.sc) wScout(s, r, p, 12);
    r.s0 = r.sn; r.sn = 0;
    //   v318 (켄고 검수): 진짜 사람이 된 스태프는 해마다 특기 · 이름값을 세계 기록으로 (지난번 사람을 그대로 다시 부르는 곳 — 앨범 keep · 드라마 back — 도 자란 값)
    if (s.people[id]) msSync(s, s.people[id]);
  }
}
// v399: 해마다의 빈자리는 정해진 몫 (WN.nw · WN.wk)만큼 새로 들어오는 사람 (일한 적 없는 23~31세), 나머지는 일해 본 사람
// 빈자리: 일이 없는 세계의 사람(꿈을 접음 · 은퇴, 20~55세 — 트레이너 · 학교 선생님 · 학원 강사 · 다른 나라 사람 · 스태프를 그만둔 지 얼마 안 된 사람은 빼고) 가운데 그 특기가 lv[0] 넘는 사람을 잘하는 차례로, 없으면 새 사람
//   init: 처음 채움 — 새 사람은 일을 0~15년 전에 시작한 것으로, 모두 지난해 일감을 모른다 (s0 없음 — 첫해에는 '일 없음'으로 그만두지 않는다)
//   js: 채울 명단 (없으면 세션 말고 모두 — v512)
function msFill(s, y, init, js) {
  const M = s.w.ms, C = {};
  for (const j in MS_J) if ((js ? js.includes(j) : !MS_SS.includes(j)) && msSeatN(s, j) < MS_J[j].cnt) C[j] = [];
  if (!Object.keys(C).length) return;
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by;
    //   v318 (켄고 검수): 내가 만난 업계 사람(프리랜서 · 그만둔 스태프 — msIndP)도 (예전엔 한 번 만나면 영영 빠져 세계 사람이 줄었다)
    //   v328: 이 일로 전직하고 싶은 진짜 사람 (부모님 등 — r.wj)은 그 일에만
    const wx = s.people[id] && !msIndP(s.people[id]) && !wLive(s, id) ? (r.wj && MS_J[r.wj] && wJobRealOk(s.people[id], s) ? r.wj : '-') : null;
    if (!(r.st === 1 || r.st === 3) || r.sj || r.tm || s.people[id] && (s.people[id].rel === '멤버' || myMate(s, id)) /* v476: 플레이어의 팀에 있는 사람 */ || r.ag || r.sct || r.ij != null || r.m || !r.sk || !r.tl || wx === '-' || a < (init ? MS.age[0] : WN.a0) || a > MS.age[1] || milOn(s, id, r) /* v461 */ || kidShut(s, id, 'ms') /* v463 */ || msRecent(r, y) || !init && !wEntOk(s, r, y)) continue;
    //   v326: 진짜 사람이면 진짜 사람의 특기를 세계 기록에 먼저 (켄고 검수: 명단에 들면 해마다 msSync가 세계 기록 값으로 덮어, 진짜 사람으로 지내며 는 실력이 되돌아갔다)
    if (s.people[id]) wSeen(s, s.people[id], true);
    //   v325: 작품에 참여하지 않는 명단 (방송 · 회사 일 — nw)은 그 특기가 그 사람의 주 특기 (가장 잘하는 특기에서 5 안)인 사람만 (켄고 검수: 연기 · 노래 · 가르치기를 더 잘하는 사람도 데려가 무명 배우 · 트레이너 · 강사 후보가 줄었다)
    //     주 특기는 학업 · 외국어 (acad)와 게임 · 교육을 빼고 센다 (켄고 다시 검수: 학교에서 기른 학업이 거의 늘 가장 높아 일 없는 사람을 거의 받지 못했다)
    const top = Math.max(0, ...Object.keys(r.sk).filter(k => k !== 'game' && k !== 'edu' && !(SKILLS[k] && SKILLS[k].cat === 'acad')).map(k => r.sk[k][0]));
    for (const j in C) if ((!wx || wx === j) && !kidNoMs(s, id, j) /* v468 */ && a >= (MS_J[j].a0 || 0) && msLv(r, j) >= MS_J[j].lv[0] && (!MS_J[j].nw || msLv(r, j) >= top - 5) && (!MS_J[j].l2 || (r.sk[MS_J[j].k2] && r.sk[MS_J[j].k2][0] >= MS_J[j].l2))) C[j].push(r);
  }
  for (const j in C) {
    //   v328: 이 일로 전직하고 싶은 사람 (r.wj)이 먼저
    const L = C[j].sort((p, q) => (q.wj === j) - (p.wj === j) || msLv(q, j) - msLv(p, j)), F = init ? [] : L.filter(r => !wWorked(s, r)), E = init ? L : L.filter(r => wWorked(s, r)), q0 = init ? 0 : MS_J[j].nw ? WN.nw : WN.wk;
    const nx = A => { while (A.length) { const r = A.shift(); if (!r.sj) return r; } return null; };
    while (msSeatN(s, j) < MS_J[j].cnt) {
      const nw = !(E[0] && E[0].wj === j) && U.chance(q0);
      let r = nx(nw ? F : E) || (nw ? null : nx(F));
      if (!r) { r = msNew(s, j, init); msStart(r, j, init ? y - U.int(0, 15) : y); } else msStart(r, j, y, s);
      if (init) delete r.s0;
      M[j].push(r.id);
    }
  }
}
// ───── v318 (14-5): 지어낸 사람 걷어 내기 ① — 내가 만나는 스태프는 세계의 사람 ─────
// 메모 (사용자): 어디서도 '이름 없는' · 즉석 생성 인물을 쓰지 않고, 세계에 실제로 있는 인물이 각자 선택하게. 인물 특기 · 재능은 실제로 자란 값 그대로
//   내 앨범의 작곡가 · 편곡자(프로듀서) · 작사가, 안무가, 드라마 · 영화 연출감독 · 시나리오 작가, 애니메이터 · 애니메이션 감독, 편집자를 고를 때 (work.js pickIndustry):
//     ① 이미 만난 그 일의 세계 사람 (예전처럼 reuse 확률로 다시 만난다 — 만날 때마다 세계에서 자란 특기로 맞춘다, msSync)
//     ② 아직 만나지 않은 그 일의 사람 (s.w.ms — v316 · v317) ③ 그 특기가 있는 일 없는 세계 사람 (꿈을 접은 사람 · 은퇴한 사람 — 프리랜서로 한 번 일한다, msFree)
//     ④ 그래도 없으면 만난 사람 아무나 · 그것도 없으면 예전처럼 새 사람 (부른 쪽 — 거의 없다)
//   만난 사람은 진짜 사람이 된다 (s.people — 회사 맡기 · 레이블 영입과 같게 wApply · wRealSk: 이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 특기 그대로)
//   이름값(fame)은 실력과 히트 수로 (예전 makeIndustry의 식에 히트 몫을 곱한다 — msFame)
//   신인의 싼 곡 (album.js albComposer) · 젊은 작화감독 (studio.js coAYoungKey)은 그 실력대의 일 없는 세계 사람 (msFree — 예전에는 새 사람의 실력을 깎았다)
const MS_JOB = {};
for (const j in MS_J) MS_JOB[MS_J[j].n] = j;
//   켄고 검수: 히트 0이면 예전 makeIndustry 평균(0.9배)과 같게, 히트 11번부터 2배
function msFame(r, j, k) { const L = r.sk && r.sk[k || MS_J[j].k] ? r.sk[k || MS_J[j].k][0] : 30; return Math.round(Math.pow(10, 1.5 + L / 30) * (0.9 + Math.min(1.1, (r.sh || 0) * 0.1)) * (MS_J[j].fm || 1)); }
// 스태프 일에 다시 쓸 수 있는 진짜 사람: 내가 만난 업계 사람 (세상을 떠나지 않았고 내 회사 직원이 아닌)
//   v322: 채널을 운영하는 크리에이터 (세계 사람이 연 채널 — wCrPick)는 빼고 (켄고 검수: 춤 · 그림 · 편집을 잘하는 크리에이터가 안무가 · 애니메이터 · 편집자로 뽑혀 직업과 채널이 엇갈렸다)
//   v326: 지금 내 제자 (연기 트레이너 신인 · 교수 제자 — 세계 사람이 올 수 있다)도 빼고 (켄고 검수: 명단이 데려가 직업이 바뀌었다)
//   v327: 부모님 (예전 주인공 · 그 배우자)도 빼고 (켄고 검수 — 다른 일로 옮기는 것은 v328 전직에서)
function msIndP(x) { return !!x && x.ind && x.rel !== '나' /* v474 */ && x.alive !== false && !x.coT && !x.co && !x.yt && x.rel !== '제자' && x.rel !== '엄마' && x.rel !== '아빠' && x.job !== '스트리머' && x.job !== '버튜버'; }
function msMake(s, j, r, fm) {
  const x = makeIndustry(s, MS_J[j].n, { id: r.id, name: r.n, g: r.g, by: r.by, fame: Math.round(msFame(r, j) * (fm || 1)) });
  wApply(s, x, r); wRealSk(s, x, r);
  return x;
}
function msSync(s, x) { const r = wOn(s) && s.w.P[x.id]; if (r && r.sk && r.sj) { wRealSk(s, x, r); x.fame = Math.max(x.fame || 0, msFame(r, r.sj)); } return x; }
// 일 없는 세계 사람 (한 달에 한 번 모아 둔다 — 세계를 부를 때마다 다시 보지 않게): 그 특기가 lo~hi, 나이 a0~a1, f를 지나는 사람 하나 (무작위)
let MS_FC = null;
function msFC(s) {
  if (!MS_FC || MS_FC.w !== s.w || MS_FC.t !== s.t) {
    const L = [];
    for (const id in s.w.P) { const r = s.w.P[id]; if ((r.st === 1 || r.st === 3) && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.m && r.sk && r.tl && wLive(s, id) && !milOn(s, id, r) /* v469: 자녀는 쓰는 쪽에서 */) L.push(r); }
    MS_FC = { w: s.w, t: s.t, L };
  }
  return MS_FC.L;
}
function msFree(s, k, lo, hi, f, a0, a1) {
  if (!wOn(s)) return null;
  msFC(s);
  //   켄고 검수 (v319): 묶음을 만든 뒤 같은 달에 데뷔 · 트레이너 · 선생님이 된 사람도 빼게 지금 일을 다시 본다
  const y = calY(s), C = MS_FC.L.filter(r => wPick(s, r.id, r) && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && (r.st === 1 || r.st === 3) && r.sk[k] && r.sk[k][0] >= lo && r.sk[k][0] <= hi && y - r.by >= (a0 || 18) && y - r.by <= (a1 || 60) && (!f || f(s.people[r.id] || { id: r.id, g: r.g, by: r.by }))); // v445: 만난 사람은 그 사람으로 견준다 (부르는 쪽이 '이미 뽑은 사람'을 사람으로 뺀다 — 봇이 찾음)
  return C.length ? U.pick(C) : null;
}
// 그 일의 스태프 가운데 나이 a1 아래인 사람 (no에 든 사람 · 세상을 떠난 사람 · 내 회사 직원은 빼고) — 실력 hi 아래가 있으면 그 가운데 하나, 없으면 가장 못하는 사람
//   studio.js 젊은 작화감독 — 일 없는 세계 사람이 없을 때. 이미 만난 사람이면 부른 쪽이 그 사람을 그대로 (msSync)
function msLow(s, j, hi, a1, no) {
  if (!msOn(s)) return null;
  msEnsure(s);
  const y = calY(s), k = MS_J[j].k, ok = id => { const x = s.people[id]; return !(no || []).includes(id) && !milOn(s, id) /* v461 */ && (!x || x.alive !== false && !x.coT && !kidLow(s, x) /* v476 */); };
  const C = (s.w.ms[j] || []).map(id => s.w.P[id]).filter(r => r && ok(r.id) && r.sk && r.sk[k] && y - r.by <= a1);
  const lo = C.filter(r => r.sk[k][0] <= hi);
  return lo.length ? U.pick(lo) : C.sort((p, q) => p.sk[k][0] - q.sk[k][0])[0] || null;
}
// work.js pickIndustry가 부른다: 그 직업이 세계 스태프 일이 아니면 null (예전대로)
function msReal(s, job, f, reuse) {
  const j = MS_JOB[job];
  if (!j || !wOn(s)) return null;
  msEnsure(s);
  const L = s.w.ms[j] || [], ok = x => x && x.alive !== false && !x.coT && !milOn(s, x.id) /* v461 */ && !kidLow(s, x) /* v476 */ && (!f || f(x));
  const met = L.map(id => s.people[id]).filter(ok);
  if (met.length && U.chance(reuse)) return msSync(s, U.pick(met));
  const C = L.filter(id => !s.people[id] && s.w.P[id] && !milOn(s, id) && (!f || f({ id, g: s.w.P[id].g, by: s.w.P[id].by })));
  if (C.length) return msMake(s, j, s.w.P[U.pick(C)]);
  //   켄고 검수: 둘째 특기를 함께 보는 일(애니메이션 감독 — 그림)은 그것도
  const J = MS_J[j], r = msFree(s, J.k, J.lv[0] - 15, 100, o => (!J.l2 || (s.w.P[o.id].sk[J.k2] && s.w.P[o.id].sk[J.k2][0] >= J.l2)) && (!f || f(o)));
  if (r) return msMake(s, j, r);
  return met.length ? msSync(s, U.pick(met)) : null;
}
// ───── v321 (14-5): 지어낸 사람 걷어 내기 ④ — 배우 · 성우는 세계의 사람 ─────
// 사용자 (2026-12-10): "걷어 내기 ④". 내 회사 작품의 캐스팅 후보 (studio.js coCastPool) · 내 연기 · 연출 작품에 함께 나오는 배우 (work.js pickIndustry → wActReal)
//   이름난 배우 · 성우: 업계 인물 (s.npc.L 배우 · 성우 — 세계 기록 n.pi[0], 쉬는 중이 아닌 사람). 이름값은 예전 makeIndustry 식 (연기 실력으로) × 인기
//     (예전에는 0.3~1.5배를 무작위로 — 이제 인기 1이면 0.3배 · 99면 1.5배)
//   무명 배우: 일 없는 세계 사람 가운데 연기 특기가 lo 넘는 사람 (msFree — 꿈을 접은 사람 · 은퇴한 사람). 이름값은 같은 식 × fu (예전 무작위의 가장 낮은 쪽)
//   신인 (꼭 해 준다): 지난 활동(h)이 없는 일 없는 사람, 연기 rlo 넘음. 이름값 × fr (예전처럼 20~300 안)
//   이미 만난 사람은 그대로 다시 (업계 인물이면 지금 인기로 이름값을 맞춘다 — wActSync)
//   np: 캐스팅 후보 한 자리에 업계 인물을 먼저 볼 몫 · co: 함께 나오는 배우가 업계 인물일 몫 (나머지는 무명 배우)
const WA = { f: { '배우': 'actor', '성우': 'voice' }, lo: 35, rlo: 20, fu: 0.3, fr: 0.1, np: 0.6, co: 0.4 };
function wActFame(lv, m) { return Math.round(Math.pow(10, 1.5 + lv / 30) * m); }
function wActLv(x) { return x.sk && x.sk.acting ? x.sk.acting.lv : 0; }
// 업계 배우 · 성우 기록 → 진짜 사람. 처음이면 만든다 (세계 기록의 이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 특기 그대로)
//   특기를 모르는 처음 세계의 인물은 업계 기록의 실력(n.sk — 업계에서 쓰는 그 사람의 실력)을 연기로 (켄고 검수: makeIndustry가 35~85에서 아무렇게나 정했다)
function wActNpc(s, n, job) {
  const id = n.pi[0], r = s.w.P[id];
  let x = s.people[id];
  if (!x) {
    x = makeIndustry(s, job, { id, name: r.n, g: r.g, by: r.by }); wApply(s, x, r); wRealSk(s, x, r);
    if (!(r.sk && r.sk.acting) && n.sk != null) { const l = Math.round(U.clamp(n.sk, 1, 100)); if (!has(x, 'acting')) learnSkill(s, x, 'acting', l); Object.assign(x.sk.acting, { lv: l, best: l, pot: Math.max(l, x.sk.acting.pot || 0) }); }
  }
  else if (r && r.sk && r.sk.acting) wRealSk(s, x, r);
  x.fame = wActFame(wActLv(x), 0.3 + 1.2 * U.clamp(n.pop || 1, 1, 99) / 99);
  return x;
}
function wActNpcOf(s, x, job) { return WA.f[job] && npcOn(s) ? npcList(s, WA.f[job]).find(n => n.pi && n.pi[0] === x.id) : null; }
function wActSync(s, x, job) { const n = wOn(s) && wActNpcOf(s, x, job); return n && s.w.P[x.id] ? wActNpc(s, n, job) : x; }
// 업계 배우 · 성우 가운데 ok(세계 기록, 진짜 사람이면 그 사람)를 지나는 사람
function wActNpcs(s, job, ok) {
  return npcList(s, WA.f[job]).filter(n => { const id = n.pi && n.pi[0], r = id && s.w.P[id]; return n.ph !== 'rest' && r && !r.m && r.st !== 2 && (!ok || ok(r, s.people[id])); });
}
// 일 없는 세계 사람 가운데 연기 lo 넘는 사람 하나 (g 성별 · a0~a1살 · rk면 업계 활동(h)도 지난 일(th — 트레이너 · 스태프 · 강사)도 없는 사람 · no에 든 사람은 빼고 · f — { id, g, by })
function wActFree(s, lo, g, a0, a1, rk, no, f) {
  return msFree(s, 'acting', lo, 100, o => (!g || o.g === g) && !(no || []).includes(o.id) && (!rk || !(s.w.P[o.id].h || []).length && !(s.w.P[o.id].th || []).length) && (!f || f(o)), a0, a1);
}
function wActMake(s, job, r, m) {
  const x = makeIndustry(s, job, { id: r.id, name: r.n, g: r.g, by: r.by, fame: wActFame(r.sk.acting[0], m) });
  wApply(s, x, r); wRealSk(s, x, r);
  return x;
}
// work.js pickIndustry가 부른다: 내 연기 · 연출 작품에 함께 나오는 배우 (배우 · 성우가 아니면 null — 예전대로)
//   이미 만난 배우 (reuse) → 업계 배우 (co) → 무명 배우 → 남은 쪽
function wActReal(s, job, f, reuse) {
  if (!WA.f[job] || !wOn(s) || !npcOn(s)) return null;
  const ok = x => x.alive !== false && (!f || f(x)) && !kidLow(s, x) /* v475 */, met = industry(s, job, ok);
  if (met.length && U.chance(reuse)) return wActSync(s, U.pick(met), job);
  const C = wActNpcs(s, job, (r, x) => x ? !x.coT && ok(x) : !f || f({ id: r.id, g: r.g, by: r.by }));
  if (C.length && U.chance(WA.co)) return wActNpc(s, U.pick(C), job);
  const r = wActFree(s, WA.lo, null, 20, 60, false, null, f);
  if (r) return wActMake(s, job, r, WA.fu);
  return C.length ? wActNpc(s, U.pick(C), job) : met.length ? wActSync(s, U.pick(met), job) : null;
}
// ───── v322 (14-5): 지어낸 사람 걷어 내기 ⑤ — 크리에이터 (스트리머 · 개인 버튜버)는 세계의 사람 ─────
// 사용자 (2026-12-10): "걷어 내기 ⑤". MCN 영입 후보 (company.js coMcnCand) · MCN 합작 상대 (mcn.js mcn_collab) — mcn.js mcnMakeCreator, 편집자 일의 방송인 (video.js makeCreator)
//   누가: 일 없는 세계 사람 (꿈을 접은 사람 · 은퇴한 사람 — 18~40살 한국 사람) 가운데 방송 분야 특기(YT_SK)가 있는 사람이 채널을 연다 (그 사람 그대로 — 이름 · 얼굴 · 성격 · 재능 · 특기)
//   분야: 그 사람이 가장 잘할 분야 — 게임 안 채널 점수와 같은 식 (video.js ytCatAvg — 예능 · 편집 · 분야 특기, 분야 재능 가산점. 켄고 검수: 특기만 보면 ASMR · 리뷰가 재능을 안 봤다)
//     같으면 무작위. 채널이 클수록(구독자) 잘하는 사람 (방송 점수 차례에서 그 자리 ±10% — 차례 끝에서는 가운데를 안으로 당겨 맨 끝 한 사람에게 몰리지 않게)
//     예전 크리에이터는 특기가 없었다 (makeIndustry에 스트리머 · 버튜버 특기가 없음). 채널 크기 · 채널 이름은 예전처럼 부른 쪽이 정한다
//   나이: 18~40살, 버튜버는 34살까지 (36살부터 구독자가 줄어서 — company.js vtAgeFade. 예전 MCN 크리에이터 18~34살)
//   이름값: 예전 makeIndustry 식 그대로 실제 특기로 (방송 분야 특기 가운데 가장 높은 것)
//   세계에 맞는 사람이 없으면 null (부른 쪽이 예전처럼 새 사람)
const WC = { a: [18, 40], av: 34, w: 0.1 };
function wCrSc(s, r, c, P) { if (!P) { P = { sk: {}, tal: wTalR(s, r) }; for (const k in r.sk) P.sk[k] = { lv: r.sk[k][0] }; } return ytCatAvg(s, c, P); }
//   v326: 후보 · 점수는 달마다 한 번 모아 둔다 (WC_C — 편집 일감의 의뢰인이 달마다 부른다. 켄고 검수). 그 뒤 같은 달에 진짜 사람이 되거나 일을 맡은 사람은 고를 때 뺀다
let WC_C = null;
//   v340: 채널을 하고 있는 개인 크리에이터 (r.yc — market.js mktBFill)는 빼고
// v356: 예전 저장 한 번 — 트레이너 (기획사가 문을 닫거나 내가 맡아서 — tpTrOut) · 학교 선생님 (학과가 없어져서 — school.js schTKs)을 그만두고 상태가 빈 채 남은 사람을 일 없는 사람 (st 1)으로.
//   지금 하는 일이 있으면 (wCrFree와 같은 칸 — 업계 활동 · 트레이너 · 선생님 · 강사 · 음악 스태프 · 회사 자리 · 버츄얼 · 개인 채널) · 진짜 사람이면 그대로
function wStFix(s) {
  if (!wOn(s) || s.w.sf1) return 0;
  let n = 0;
  for (const id in s.w.P) { const r = s.w.P[id]; if (r.st == null && r.th && r.th.length && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.ps && !r.va && !r.yc && !s.people[id]) { r.st = 1; n++; } }
  s.w.sf1 = 1;
  return n;
}
function wCrFree(s, r) { return (r.st === 1 || r.st === 3) && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.ps && !r.va && !r.yc && wPick(s, r.id, r); }
function wCrPick(s, vt, subs) {
  if (!wOn(s) || typeof YT_SK === 'undefined') return null;
  const key = vt ? 1 : 0;
  if (!WC_C || WC_C.w !== s.w || WC_C.t !== s.t) WC_C = { w: s.w, t: s.t, C: [] };
  if (!WC_C.C[key]) WC_C.C[key] = wCrList(s, vt);
  const C = WC_C.C[key].filter(c => wCrFree(s, c[0]));
  if (!C.length) return null;
  const n = C.length, f = U.clamp((Math.log10(Math.max(1, subs || 1e3)) - 3) / 3, 0, 1), d = Math.max(2, Math.round(n * WC.w)), i0 = Math.round(f * (n - 1)), i = n > d * 2 + 1 ? U.clamp(i0, d, n - 1 - d) : i0;
  const c = C[U.clamp(i + U.int(-d, d), 0, n - 1)];
  return { r: c[0], cat: U.pick(c[2]) };
}
//   v340: mkt — 그 시장의 사람 ('jp' · 'us' — 세계에 이미 있는 외국 사람만. 없으면 예전처럼 한국 사람)
function wCrList(s, vt, mkt) {
  const mm = mkt && mkt !== 'kr' ? mkt : null, y = calY(s), cats = ytCats(vt), ks = new Set([].concat(...cats.map(c => YT_SK[c] || []))), C = [], a1 = vt ? WC.av : WC.a[1];
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by;
    if (!(r.st === 1 || r.st === 3) || r.sj || r.tm || r.ag || r.sct || r.ij != null || (r.m || null) !== mm || r.yc || r.va || !r.sk || !r.tl || !wPick(s, id, r) /* 플레이어가 부르는 후보 — 자녀는 스스로 연다 */ || a < WC.a[0] || a > a1 || !Object.keys(r.sk).some(k => ks.has(k) && skOwn(r, k))) continue;
    const P = { sk: {}, tal: wTalR(s, r) };
    for (const k in r.sk) P.sk[k] = { lv: r.sk[k][0] };
    let best = -1e9, bc = [];
    for (const c of cats) { const v = wCrSc(s, r, c, P); if (v > best) { best = v; bc = [c]; } else if (v === best) bc.push(c); }
    C.push([r, best, bc]);
  }
  return C.sort((p, q) => p[1] - q[1]);
}
function wCrMake(s, job, w) {
  const r = w.r, top = Math.max(0, ...Object.keys(r.sk).filter(k => Object.values(YT_SK).some(L => L.includes(k))).map(k => r.sk[k][0]));
  const x = makeIndustry(s, job, { id: r.id, name: r.n, g: r.g, by: r.by, aff: 40, fame: Math.round(Math.pow(10, 1.5 + top / 30) * U.fl(0.3, 1.5)) });
  wApply(s, x, r); wRealSk(s, x, r);
  return x;
}
// 뽑히지 않은 크리에이터 후보는 세계로 돌려보낸다 (내 회사 직원 지원자 coClean · 캐스팅 후보 coCastEnd와 같게 — 켄고 검수: 진짜 사람인 채로 남으면 세계의 한 해 · 다른 일에서 영영 빠졌다)
//   돌려보내는 사람: 세계 기록이 있고, 아직 만나지 않았고 (rel '업계'), 내 회사 · 내 MCN 사람이 아닌 사람. MCN 영입 창 (company.js co_mscout) · 전담 편집 구인 (video.js ded_pick · ded_res · ded_offer)
function wCrBack(s, ids) {
  if (!wOn(s)) return;
  for (const id of ids || []) {
    const x = s.people[id];
    if (!x || x.co || x.coT || x.yt && x.yt.mcn === 'me' || !s.w.P[id] || pBack(x) /* v445: 전부터 알던 사람은 남긴다 (Codex 검수) */ || !x.ind || x.rel !== '업계') continue;
    wSeen(s, x); delete s.people[id];
  }
}
// v340: 개인 크리에이터 명단 s.w.yc (market.js mktBFill · mktBYear). 채널을 여는 사람은 일하는 사람 (st 없음 — 다른 세계 일에 뽑히지 않는다)
//   분야는 그 사람이 가장 잘할 분야 (wCrSc), 채널 이름은 한국 · 버튜버는 예전 식 · 일본 · 영어권 스트리머는 그 사람 이름으로. est: 이미 활동하던 채널 (세계가 막 생겼을 때 — 시작한 해를 0~8년 앞으로)
function wCrAdd(s, r, mode, y, est, own) { // own: 자녀가 스스로 연 채널 — 소식은 부른 곳에서 (v475 kid.js kidSelfGo)
  const vt = mode === 1, P = mktBP(s, r), mk = r.m || 'kr';
  let best = -1e9, bc = [];
  for (const c of ytCats(vt)) { const v = ytCatAvg(s, c, P); if (v > best) { best = v; bc = [c]; } else if (v === best) bc.push(c); }
  const cat = U.pick(bc), ch = vt ? vtRpName(r.g) : mk === 'kr' ? ytChName(cat) : mktBFgnCh(r);
  (s.usedNames = s.usedNames || []).push(ch);
  delete r.st; delete r.ly;
  const R = mktBRnd(s, r.id, 'a' + y), y0 = est ? y - Math.floor(R() * 9) : y;
  r.yc = [mode, cat, ch, y0, 0]; persW(s, r, 1, 1, { tal: wTalR(s, r), by: r.by }, 0); /* v458 */ if (!est && !own) relNews(s, 'deb', `📰 ${josa(r.n, '이가')} ${vt ? '버튜버' : '스트리머'} 채널 ${josa(`「${ch}」`, '을를')} 열었다.${kidDebTx(s, r.id)}`, { who: [r.id] }); // v448
  r.sb = est ? mktBSeedSb(s, r.id, mktBCrTg(s, r), y - y0) : Math.round(100 + R() * 900); if (!est) kidDebSb(s, r); // v470
  for (let i = est ? Math.min(5, y - y0 + 1) : 1; i > 0 && !r.yc[4]; i--) mktBMcnMove(s, r, R); // v496: 이미 활동하던 채널은 지난 햇수만큼
  (s.w.yc = s.w.yc || []).push(r.id);
  return r;
}
// 채널을 접는다 — why 'out' 그만둠 (은퇴한 사람 st 1), 'die' 세상을 떠남. 지난 일에 [시작한 해, 끝난 해, 종류, 채널, 구독자]
function wCrEnd(s, r, y, why) {
  const L = s.w.yc;
  if (L) { const i = L.indexOf(r.id); if (i >= 0) L.splice(i, 1); }
  if (!r.yc) return; if (why === 'out') relNews(s, 'out', `📰 ${josa(r.n, '이가')} 채널 「${r.yc[2]}」 활동을 마쳤다.`, { who: [r.id] }); // v448
  (r.ych = r.ych || []).push([r.yc[3], y, r.yc[0], r.yc[2], Math.round(typeof mktBSubs === 'function' ? mktBSubs(s, r.id) : r.sb || 0)]);
  const x = s.people[r.id];
  if (x && x.yt && !x.yt.gone && x.yt.ch === r.yc[2]) { x.yt.gone = y; if (x.ind && !x.coT && !x.co) x.job = '은퇴'; }
  if (x && kidOwn(x)) delete x.yt; // v475: 남아 있으면 자녀가 다시 일을 찾지 못한다 (rel.js pjBusy · wLive)
  delete r.yc; delete r.kx; delete r.sb; delete r.ed; delete r.eu; delete r.edm; delete r.ad; // v352: 채널을 접으면 광고 계약도 끝 (Codex 검수)
  if (why === 'out' && r.st !== 2) r.st = 1;
}
// 개인 크리에이터를 만난다 (합방 — 세계 기록 그대로 진짜 사람. 채널 · 구독자 · MCN도)
function wCrPeer(s, r) {
  if (!r || !r.yc) return null;
  let x = s.people[r.id];
  if (!x) { x = makeIndustry(s, r.yc[0] === 1 ? '버튜버' : '스트리머', { id: r.id, name: r.n, g: r.g, by: r.by, aff: 40 }); wApply(s, x, r); wRealSk(s, x, r); }
  if (!x.yt || x.yt.gone || x.yt.ch !== r.yc[2]) { const v = mktBSubs(s, r.id); x.yt = { ch: r.yc[2], cat: r.yc[1], mode: r.yc[0] === 1 ? 'vt' : 'yt', subs: v, peak: v, tg: v, mcn: r.yc[4] || null }; }
  return x;
}
// 다른 소속사 버튜버를 만난다 (합방 — 소속사 명단 사람 그대로 진짜 사람. 활동 이름 · 기수 · 구독자도)
function vrPeer(s, r) {
  const ag = r && AG[r.va];
  if (!ag) return null;
  let x = s.people[r.id];
  if (!x) {
    x = makeIndustry(s, '버튜버', { id: r.id, name: r.n, g: r.g, by: r.by, aff: 40 }); wApply(s, x, r); wRealSk(s, x, r);
    x.fame = Math.round(Math.pow(10, 1.5 + Math.max(lv(x, 'variety'), lv(x, 'vocal')) / 30) * U.fl(0.3, 1.5));
  }
  if (!x.vi || x.vi.ag !== ag.id || x.vi.gone) viMakeNpc(s, ag, r.vg, true, x, r.vn);
  return x;
}
// ───── v323 (14-5): 지어낸 사람 걷어 내기 ⑥ — 버츄얼 소속사 기수 명단 (내 소속사 선배가 세계의 사람) ─────
// 사용자 (2026-12-10): "걷어 내기 ⑥". 버츄얼 아이돌 선배 (vidol.js viAddSenior)는 그 자리에서 지어냈다 — 업계 버튜버는 10명뿐이고 한국 버츄얼 소속사는 9곳이라 세계 사람으로 댈 수 없었다
//   그래서 소속사마다 활동 중인 버튜버 명단 s.w.vr[소속사 id] = [세계 번호] (스태프 명단 s.w.ms와 같은 꼴). s.w.vgn[소속사 id]: 명단에 넣은 마지막 기수
//   사람 기록: va 소속사 · vg 기수 · vy 데뷔한 해 · vn 활동 이름. 끝나면 vh에 [데뷔한 해, 끝난 해, 소속사, 기수, 활동 이름]
//   기수: 소속사마다 몇 기까지 데뷔했는지는 예전 식 그대로 (내가 14살일 때 몇 기, 그 뒤 해마다 1.0~1.4기) — 다만 세계에 두고 달력 해로 센다 (vrCo · vrGen, vidol.js viCoGen이 부른다)
//     켄고 검수: 내 나이 · 인생마다 새로 뽑는 s.flags.viCo로 세면 세계의 기수가 내가 14살이 될 때까지 · 다음 생에서는 수십 년 멈췄다
//     기준 해(내가 14살인 해) 앞으로는 거꾸로 세어 0기까지 (그때는 아직 데뷔한 기수가 적다). 새 기수가 나오면 3~4명이 데뷔한다 (큰 소속사부터 지망생을 고른다)
//     누가: 그 소속사가 버츄얼 지망생 가운데 뽑은 사람 (풀 — 내 동기 tpVtMate와 같은 오디션 tpPick, 18살부터). 모자라면 예능 · 노래를 하는 일 없는 사람 (18~27살, 큰 소속사일수록 잘하는 쪽)
//     내 기수 (내가 그 소속사에 들어간 기수 — s.flags.viGen · 지난 생까지는 s.w.vmy)는 나와 동기들이라 명단에 넣지 않는다
//   처음 (그 소속사 명단이 없을 때 — 새 세계 · 예전 저장 · 새로 생긴 소속사): 이미 나온 기수마다 지금 남아 있을 만큼 (viSeniorN과 같은 식 — 기수마다 3.5명, 오래될수록 졸업)
//     일 없는 세계 사람 가운데서 (그 기수가 데뷔한 해에 18~25살 — 지금 40살까지, 마지막 일 · 활동이 끝난 해가 데뷔한 해보다 늦지 않은 사람 — wLastY)
//   해마다: 예능 · 노래가 자라고 (방송 — 스태프와 같은 빠르기), 졸업한다 (해마다 6% — 32살부터 두 배, 36살부터 네 배). 졸업하면 은퇴한 사람 (st 1 — 개인 크리에이터가 되기도 한다, wCrPick)
//   선배: 내 소속사 명단에서 내 기수보다 앞 기수인 사람 (vrSenior — 처음이면 진짜 사람을 만든다). 활동 중인 선배 수도 명단의 수 (vrSenN)
//   명단에 있는 사람은 일하는 사람 (st 없음): 다른 세계 일 (트레이너 · 선생님 · 직원 지원자 · 스태프 · 업계 데뷔 · 크리에이터 · 캐스팅)에 뽑히지 않는다
// v340: 인원을 현실처럼 (사용자 2026-12-12 기획서: 회사당 4~20명 · 평균 8명 안팎) — 새 기수 2~3명 (n), 회사 크기마다 상한 cap (소형 7 · 중형 12 · 대형 20 — 차 있으면 새 기수를 쉬어 간다),
//   4명 밑 (min)이면 차례가 아니어도 바로 보충 기수. 기수 빠르기는 해마다 0.25 + 회사 크기 × 0.1기 (vrRate — 예전 0.8 + 크기 × 0.2), 졸업은 해마다 8% (예전 6%)
const VR = { n: [2, 3], min: 4, cap: [0, 7, 12, 20], a: [18, 25], am: 40, fa: 27, g: 0.08, ga: [32, 36], sk: ['variety', 'vocal'], top: [1, 1, 0.6, 0.3] };
function vrRate(tier) { return 0.25 + (tier || 1) * 0.1; }
//   v353: 기수 상한 — 한국 소속사는 크기 구성이 바뀌어도 상한 합이 처음과 같게 (worldco.js wcoTierQ)
function vrCap(s, ag) { const c = VR.cap[ag.tier || 1] || VR.cap[1], q = ag.mkt === 'kr' && typeof wcoTierQ === 'function' ? wcoTierQ(s, 'vtuber', VR.cap, ag.id) : null; return q != null ? Math.max(VR.min + VR.n[1], q) : c; }
function vrOn(s) { return wOn(s) && !!s.w.vr; }
// 소속사 기수 셈 s.w.vc[소속사 id] = { g0 기준 해의 기수, r 해마다 몇 기, y0 기준 해 }. 처음 만들 때 이번 인생의 소속사 정보(s.flags.viCo)가 있으면 그대로 (예전과 같은 기수)
function vrCo(s, ag) {
  const W = s.w.vc = s.w.vc || {};
  if (!W[ag.id]) { const F = s.flags.viCo && s.flags.viCo[ag.id], y0 = calY(s) - age(s) + 14; W[ag.id] = F ? { g0: F.g0, r: F.rate, y0 } : { g0: U.int(1, 2) + ag.tier - 1, r: vrRate(ag.tier), y0 }; }
  return W[ag.id];
}
function vrGen(s, ag, y) { const c = vrCo(s, ag); return Math.max(0, c.g0 + Math.floor((y - c.y0) * c.r), (s.w.vgn || {})[ag.id] || 0); }
// 명단이 없으면 소속사마다 처음 채운다 (선배를 처음 볼 때 · 해마다)
function vrEnsure(s) {
  if (!wOn(s) || typeof vtAgencies !== 'function') return;
  if (!s.w.vr) { s.w.vr = {}; s.w.vgn = {}; }
  const y = calY(s);
  for (const ag of vtAgencies()) if (s.w.vgn[ag.id] == null) vrInitAg(s, ag, y);
}
function vrMine(s, ag, k) { return (s.flags.viGen || {})[ag.id] === k || ((s.w.vmy || {})[ag.id] || []).includes(k); }
function vrL(s, ag) { return ((s.w.vr || {})[ag.id] || []).map(id => s.w.P[id]).filter(Boolean); }
function vrSk(r) { const v = k => r.sk && r.sk[k] ? r.sk[k][0] : 0; return talkMix(v('variety'), v('pers')) /* v459 */ * 0.65 + v('vocal') * 0.35; }
function vrAdd(s, ag, r, gen, y) {
  delete r.st; delete r.ly;
  Object.assign(r, { va: ag.id, vg: gen, vy: y, vn: vtRpName(r.g) });
  (s.usedNames = s.usedNames || []).push(r.vn); persW(s, r, 1, 1, { tal: wTalR(s, r), by: r.by }, 0); // v458: 방송 일을 시작하면 화술이 1레벨로
  (s.w.vr[ag.id] = s.w.vr[ag.id] || []).push(r.id);
  //   v340: 구독자 — 막 데뷔했으면 첫 구독자, 예전에 데뷔한 기수 (처음 채울 때)면 그동안 자란 만큼 (market.js)
  delete r.sb;
  if (typeof mktBNewSb === 'function') { if (y >= calY(s)) { r.sb = mktBNewSb(s, r, ag); kidDebSb(s, r); /* v470 */ } else mktBEnsureSb(s, r); }
  if (y >= calY(s)) relNews(s, 'deb', `📰 ${josa(r.n, '이가')} ${ag.n} ${gen}기 버츄얼 아이돌 ${josa(`「${r.vn}」`, '으로')} 데뷔했다.${kidDebTx(s, r.id)}`, { who: [r.id] }); // v448
}
// 명단에서 뺀다 — why 'out' 졸업 (은퇴한 사람 st 1), 'die' 세상을 떠남. 진짜 사람이 된 선배는 졸업 (x.vi.gone — 합방 상대에서 빠진다)
function vrEnd(s, r, y, why, n) { // n: 회사 이름 (문을 닫은 회사 — 이름이 바뀌기 전 이름. v354)
  const L = s.w.vr && s.w.vr[r.va];
  if (L) { const i = L.indexOf(r.id); if (i >= 0) L.splice(i, 1); }
  //   v340: 여섯째 칸 — 졸업할 때 구독자
  (r.vh = r.vh || []).push([r.vy, y, r.va, r.vg, r.vn, Math.round(typeof mktBSubs === 'function' ? mktBSubs(s, r.id) : r.sb || 0), n || (AG[r.va] ? AG[r.va].n : '')]); // v354: 그때 회사 이름 (자리가 비거나 다른 회사가 열려도 그대로)
  const x = s.people[r.id], t = typeof viT === 'function' ? viT(s) : null; if (why === 'out') relNews(s, 'out', `📰 ${josa(r.n, '이가')} 버츄얼 아이돌 「${r.vn}」 활동을 마쳤다.`, { who: [r.id] }); // v448
  if (x && x.vi && x.vi.ag === r.va && !x.vi.gone) {
    x.vi.gone = y; if (x.ind && !x.coT) x.job = '은퇴';
    if (t && (t.st === 'active' || t.st === 'prep') && t.corp === r.va && (t.seniors || []).includes(x.id) && why === 'out') addLog(s, `${t.corpN} 선배 ${josa(x.vi.given, '이가')} 졸업했다.`, 'news');
  }
  delete r.va; delete r.vg; delete r.vy; delete r.vn; delete r.sb; delete r.v3d; // v352: 3D는 그 기획사의 것 (Codex 검수)
  if (why === 'out') r.st = 1;
}
// 예능 · 노래를 하는 일 없는 세계 사람 하나 (a0~a1살, 마지막 일 · 활동이 끝난 해가 dy보다 늦지 않은 사람 — 켄고 검수: 꿈을 접은 해만 보면 작년까지 아이돌이던 사람이 8년 전 데뷔한 기수로 들어갔다,
//   그 소속사 시장 — 일본 소속사는 일본 사람). 큰 소속사일수록 잘하는 쪽 (VR.top). 일 없는 사람 목록은 한 달에 한 번 모은다 (VR_FC — 부를 때마다 세계 전체를 보지 않게)
let VR_FC = null;
function vrFree(s, ag, y, a0, a1, dy) {
  if (!VR_FC || VR_FC.w !== s.w || VR_FC.t !== s.t) {
    const L = [];
    for (const id in s.w.P) { const r = s.w.P[id]; if ((r.st === 1 || r.st === 3) && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.va && !r.yc && r.sk && r.tl && (skOwn(r, 'variety') || skOwn(r, 'vocal')) && wPick(s, id, r, 'cr')) L.push(r); }
    VR_FC = { w: s.w, t: s.t, L };
  }
  const mk = ag.mkt && ag.mkt !== 'kr' ? ag.mkt : null;
  const C = VR_FC.L.filter(r => (r.st === 1 || r.st === 3) && !r.va && !r.yc && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && wPick(s, r.id, r, 'cr') && !(kidOwnId(s, r.id) && (y - r.by < 19 || dy < y)) /* v470: 첫 계약은 동의부터 · 예전 기수로는 안 됨 */ && (r.m || null) === mk && y - r.by >= a0 && y - r.by <= a1 && wLastY(r) <= dy);
  if (!C.length) return null;
  C.sort((p, q) => vrSk(q) - vrSk(p));
  return U.pick(C.slice(0, Math.max(1, Math.ceil(C.length * (VR.top[ag.tier] || 1)))));
}
// 새 기수 데뷔
//   v340: lim — 넣을 수 있는 자리 (상한 VR.cap까지). 몇 명 넣었는지 돌려준다
function vrNew(s, ag, gen, y, lim) {
  const k0 = ag.tier || 1, n = Math.min(U.int(VR.n[0], VR.n[1]), lim != null ? Math.max(0, lim) : 99);
  let c = 0;
  const W1 = tpOn(s) ? s.tp.L.filter(q => q.pw && q.pw[0] === 'ag:' + ag.id && q.k === 'vt' && y - q.by >= VR.a[0] && wPick(s, q.id, q, 'cr')).slice(0, n) : []; // v455: 약속한 아이 (prodigy.js)부터
  if (tpOn(s)) for (const q of W1.concat(tpPick(s, 'vt', null, n - W1.length, k0, tpEyeOf(s, ag), q => y - q.by >= VR.a[0], null, ag.mkt))) {
    if (!q.pw && kidAsk(s, q, 'ag:' + ag.id, 'vt')) continue; // v470: 미성년 자녀의 첫 계약 — 동의하면 약속한 지망생으로 다음 기수에
    tpGone(s, q); wFromTp(s, q); if (typeof schDebut === 'function') schDebut(s, q);
    s.tp.L = s.tp.L.filter(x => x !== q);
    const r = s.w.P[q.id];
    if (r) { vrAdd(s, ag, r, gen, y); c++; }
  }
  for (; c < n; c++) { const r = vrFree(s, ag, y, VR.a[0], VR.fa, y); if (!r) break; vrAdd(s, ag, r, gen, y); }
  return c;
}
//   v340: 처음 인원은 회사 크기마다 4명부터 (소형 4~6 · 중형 4~11 · 대형 4~16명) — 최근 기수부터 2~3명씩 (예전: 기수마다 3.5명 — 회사당 25~50명)
//     아직 첫 기수를 내지 않은 소속사 (기수 셈 0 — 새 세계에서 내가 어릴 때 · 문을 닫고 새로 생긴 회사)는 비어 있다. 명단이 비면 다시 여기로 (세계가 막 생겨 사람이 없었을 때 — vrYear)
function vrInitAg(s, ag, y) {
  const c = vrCo(s, ag), G = vrGen(s, ag, y);
  s.w.vgn[ag.id] = G;
  if (G < 1) return;
  const k0 = ag.tier || 1, T = U.int(VR.min, vrCap(s, ag) - (k0 === 3 ? 4 : 1));
  let n = 0;
  for (let k = G; k >= 1 && n < T; k--) {
    if (vrMine(s, ag, k)) continue;
    const yr = Math.round((G - k) / c.r), a1 = Math.min(VR.a[1] + yr, VR.am), m = Math.min(T - n, U.int(VR.n[0], VR.n[1]));
    if (VR.a[0] + yr > a1) continue;
    for (let i = 0; i < m; i++) { const r = vrFree(s, ag, y, VR.a[0] + yr, a1, y - yr); if (!r) break; vrAdd(s, ag, r, k, y - yr); n++; }
  }
}
// 해마다 (wYear — 세계 번호 · 그해로 정한 난수 안). 새 기수는 큰 소속사부터 지망생을 고른다 (켄고 검수: 데이터 차례로 돌면 대형 일부가 소형보다 나중에 골랐다)
function vrYear(s, y) {
  if (!wOn(s) || typeof vtAgencies !== 'function') return;
  if (!s.w.vr) { s.w.vr = {}; s.w.vgn = {}; }
  for (const ag of vtAgencies().slice().sort((p, q) => q.tier - p.tier)) {
    if (s.w.vgn[ag.id] == null || !vrL(s, ag).length && !(s.w.vc && s.w.vc[ag.id] || {}).h /* v467: 넘겨받은 회사 (heir.js) */) { vrInitAg(s, ag, y); continue; }
    const T = s.tp && s.tp.at && s.tp.at[ag.id] ? tpTrOf(s, ag.id) : {}; // v388: 버츄얼 트레이너
    for (const r of vrL(s, ag)) {
      if (milOn(s, r.id, r)) { if (r.sb != null) { r.sb = Math.round(r.sb * U.fl(MKB2.rest[0], MKB2.rest[1])); const q = s.people[r.id]; if (q && q.vi && !q.vi.gone) q.vi.subs = r.sb; } continue; } // v462: 복무 중 — 채널을 쉰다 (졸업도 없다)
      const a = y - r.by, p = { tal: wTalR(s, r), by: r.by };
      //   v388: 그 회사 트레이너에게 배운다 (기획사 연습생과 같은 식 — 가르치는 실력 ÷ 30만큼 더 · 업무 과중이면 덜 — tpAgGrow · tpTrOvM)
      for (const k of VR.sk) if (r.sk && r.sk[k]) { const tl = T[k] ? tpTeach(T[k], k) * tpTrOvM(s, ag, k) : 0; for (let i = 0; i < 12; i++) wGrow(s, r.sk[k], k, CO_ST_GROW * (1 + tl / 30), 1 + (CBP.off.pr - 1) * vuOm(s, r, 'pr') / 12, p); if (k === 'variety') persW(s, r, CO_ST_GROW * (1 + tl / 30), 1 + (CBP.off.pr - 1) * vuOm(s, r, 'pr') / 12, p, 12); /* v458: 방송 일 */ } // v398: 단체곡이 없는 반기의 연습
      //   만난 선배 (진짜 사람)도 자란 값 그대로 (켄고 검수 — 스태프 msSync와 같게). v340: 방송 매력 · 구독자는 세계 기록 그대로 다시 센다 (market.js mktBVrYear)
      const x = s.people[r.id];
      if (x && x.vi && !x.vi.gone && r.sk && typeof viNpcSk === 'function') wRealSk(s, x, r);
      if (U.chance(VR.g * (a >= VR.ga[1] ? 4 : a >= VR.ga[0] ? 2 : 1))) vrEnd(s, r, y, 'out');
      else if (typeof mktBVrYear === 'function') mktBVrYear(s, r, ag, y);
    }
    vuYearEnd(s, ag);
    //   v340: 새 기수 — 기수 차례가 됐고 상한 안이면 2~3명 (상한에 차 있으면 쉬어 간다 — 기수 셈도 그만큼 멈춘다). 4명 밑이면 차례가 아니어도 바로 보충 기수
    const c = vrCo(s, ag), cap = vrCap(s, ag), G = vrGen(s, ag, y);
    let k = s.w.vgn[ag.id] || 0, len = vrL(s, ag).length;
    for (let i = 0; i < 12; i++) {
      const low = len < VR.min;
      if (k >= G && !low) break;
      if (!low && len + VR.n[0] > cap) { c.g0 -= G - k; break; }
      if (!low && ((typeof wcoOvMk === 'function' && wcoOvMk(s, 'ag:' + ag.id)) || tpTrOver(s, ag))) { c.g0 -= G - k; break; } // v388: 마케팅 · 트레이너가 모자라 일을 줄이는 중이면 새 기수를 미룬다
      k++;
      if (vrMine(s, ag, k)) continue;
      const m = vrNew(s, ag, k, y, cap - len);
      if (!m) { k--; break; }
      len += m;
    }
    s.w.vgn[ag.id] = Math.max(k, s.w.vgn[ag.id] || 0);
  }
  //   내 버츄얼 아이돌 소속사의 활동 중인 선배 수 (데뷔 준비 중에도)
  const t = typeof viT === 'function' ? viT(s) : null;
  if (t && (t.st === 'active' || t.st === 'prep') && AG[t.corp]) t.seniorN = vrSenN(s, AG[t.corp], t.gen);
}
// 버츄얼 소속사가 문을 닫으면 (game.js coBust → tpAgGone): 명단 사람은 모두 졸업 (은퇴), 그 자리의 새 회사는 0기부터 (켄고 검수: 이름만 바뀌고 명단 · 기수가 새 회사로 이어졌다)
function vrAgGone(s, id, n) {
  if (!vrOn(s) || !s.w.vr[id]) return;
  const y = calY(s), ag = AG[id];
  for (const r of vrL(s, { id })) vrEnd(s, r, y, 'out', n);
  s.w.vgn[id] = 0;
  //   v353: 새 회사는 다음 1월에 첫 기수 (예전에는 첫 기수까지 3년쯤 비어 있어 1월 평가의 빈 회사로 다시 문을 닫았다) — 기수 셈은 0 그대로 두고 (그 전에 들어가면 1기),
  //   기준 해를 옮겨 다음 해에 1이 되게 (Codex 검수: 셈을 1부터 두면 첫 1월 전에 들어간 나는 2기였다)
  if (ag) { const r = vrRate(ag.tier); s.w.vc[id] = { g0: 0, r, y0: y + 1 - (1 + 1e-6) / r }; }
  if (s.flags.viGen) delete s.flags.viGen[id];
  if (s.w.vmy) delete s.w.vmy[id];
  //   v340: 새 회사의 지침 · 다른 소속사와의 사이는 다시 정한다 (market.js mktBCoInit)
  if (s.w.vrPol) delete s.w.vrPol[id];
  if (s.w.vrRel) for (const k of Object.keys(s.w.vrRel)) if (k.split('|').includes(id)) delete s.w.vrRel[k];
}
function vrSenN(s, ag, gen) { return vrL(s, ag).filter(r => r.vg < gen).length; }
// 내 소속사 선배 하나 (명단에서 gen보다 앞 기수 · no에 든 사람은 빼고) → { x 진짜 사람 (처음이면 세계 기록 그대로 만든다), r }. 없으면 null
function vrSenior(s, ag, gen, no) {
  vrEnsure(s);
  if (!vrOn(s)) return null;
  const C = vrL(s, ag).filter(r => r.vg < gen && !(no || []).includes(r.id) && (!s.people[r.id] || s.people[r.id].alive !== false && !s.people[r.id].coT));
  if (!C.length) return null;
  const r = U.pick(C);
  let x = s.people[r.id];
  if (!x) {
    x = makeIndustry(s, '버튜버', { id: r.id, name: r.n, g: r.g, by: r.by, aff: 40 }); wApply(s, x, r); wRealSk(s, x, r);
    x.fame = Math.round(Math.pow(10, 1.5 + Math.max(lv(x, 'variety'), lv(x, 'vocal')) / 30) * U.fl(0.3, 1.5));
  }
  return { x, r };
}
// ───── v324 (14-5): 지어낸 사람 걷어 내기 ⑦ — 방송 · 회사 사람도 세계 사람 ─────
// 사용자 (2026-12-10): "걷어 내기 ⑦"
//   음악방송 PD · 예능 작가 (아이돌 사건 — idolev.js): 세계 스태프 명단에 두 일을 더한다 (MS_J b · t — 해마다 자라고, 나이 들면 그만두고, 빈자리는 일 없는 세계 사람)
//     만나는 쪽은 다른 스태프와 같다 (work.js pickIndustry → msReal — 이미 만난 사람을 다시 · 아직 만나지 않은 명단 사람 · 그 특기가 있는 일 없는 사람)
//   명단이 없는 자리 — 아이돌 그룹 매니저 · 소형 기획사 대표 (music.js agBoss) · CEO 제의한 회사의 회장 · 창업자 (company.js ceo_offer):
//     일 없는 세계 사람 (꿈을 접은 사람 · 은퇴한 사람, 한국 사람 — msFree와 같은 묶음). 이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 특기가 세계 그대로
//     자리를 맡으면 일하는 사람 (st 없음 · r.ps = [맡은 해, 자리 이름, 그 일의 특기, 자리 종류, 어느 곳] — 다른 세계 일에 뽑히지 않고 보관함에도 가지 않는다)
//     그만두면 (새 매니저 · 새 대표가 오면, 창업자가 물러나면) 지난 일 (th)에 남기고 은퇴한 사람 (wPosEnd)
//     해마다 그 자리가 아직 그 사람인지 본다 (wPosOk — 켄고 검수: 다음 생 · 아이돌 일이 끝남 · 제의를 거절함으로 자리가 영영 남아 한 회사의 대표 · 회장이 여럿이 됐다):
//       대표 boss — 그 기획사의 대표 (s.agBoss — 다음 생에도 이어진다, family.js), 매니저 mgr — 지금 활동 중인 내 아이돌 그룹의 매니저,
//       회장 · 창업자 own — 그 회사의 회장 (s.w.wo[회사 이름] — 제의를 거절해도 그 회사의 회장으로 남아 다음 제의에 같은 사람, 82살이 되면 물러난다)
//     진짜 사람이 아니게 됐거나 세상을 떠났어도 정리 (wPosYear)
//     해외 회사 (일본 · 미국 기획사 대표 · 회장)는 그 나라 세계 사람 (r.m), 없으면 예전처럼 그 나라 이름의 새 사람
//     매니저는 23~38살 아무나 (꿈을 접은 연습생이 많다),
//     대표는 38~56살 음악 하는 사람 (스카우트나 작곡을 하는 일 없는 사람, 회사를 차려 나가는 명단의 프로듀서 · 작곡가) 가운데 곡 보는 눈 (스카우트 0.6 + 작곡 0.4 — work.js scoutLv)이
//       예전 대표 눈금 (스카우트 25~60 · 작곡 50~90)에 가까운 사람 (스카우트를 가진 일 없는 사람은 세계에 드물다 — 켄고 검수 전 봇: 대표 후보 0명),
//     회장 · 창업자는 그 나이대 (52~72 · 62~76살 — 없으면 10살 아래까지)의 경영인 · 은퇴한 경영인 · 일 없는 사람 가운데 사업 특기가 가장 좋은 다섯 명에서 (경영인이면 그 일을 그만두고)
//   CEO 후보 (company.js ceoCand): 36~60살 경영인 (자리를 옮기는 사람) · 사업 특기가 있는 일 없는 사람 가운데 회사 크기에 맞는 실력 (예전 눈금에 ±8 · 없으면 가까운 다섯 명)
//     뽑지 않은 후보는 세계로 (coClean — 경영인은 하던 일 그대로), 뽑으면 그 일을 그만두고 내 회사로 (coWHired)
//   경영인 명단 (MS_J x — 30명, 30살부터): 세계에는 일 없는 30~70대가 드물다 (꿈을 접은 사람은 3년 뒤 보관함으로 — 켄고 검수 전 봇: 36~60살 사업 특기 0명 · 52~72살 3명)
//   세계에 맞는 사람이 없으면 예전처럼 새 사람 (부른 쪽)
const WP = { d: 8, n: 5, mgr: [23, 38], boss: [38, 56], ceo: [36, 60], oe: 82, be: 68 };
function wPosC(s, a0, a1, f, mk) {
  if (!wOn(s)) return [];
  const y = calY(s), m = mk && mk !== 'kr' ? mk : null;
  //   해외는 그 나라 사람 (msFC는 한국 사람만 — 해외 회사는 드물게 불러 세계를 바로 본다)
  const L = m ? Object.values(s.w.P).filter(r => r.m === m && r.sk && r.tl) : msFC(s);
  return L.filter(r => wPick(s, r.id, r) && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.va && !r.ps && (r.st === 1 || r.st === 3) && y - r.by >= a0 && y - r.by <= a1 && (!f || f(r)));
}
// v(r)가 L에 가까운 사람 (±WP.d 안에서 아무나, 없으면 가장 가까운 WP.n명에서)
function wPosLv(r, k) { return r.sk && r.sk[k] ? r.sk[k][0] : 0; }
function wPosNear(C, v, L) {
  if (!C.length) return null;
  const D = C.map(r => [r, Math.abs(v(r) - L)]), near = D.filter(c => c[1] <= WP.d);
  return (near.length ? U.pick(near) : U.pick(D.sort((p, q) => p[1] - q[1]).slice(0, WP.n)))[0];
}
// 세계 사람 → 진짜 사람 (ind: 업계 사람으로 — makeIndustry, 아니면 makePerson). ps: 맡는 자리 [이름, 특기, 종류, 어느 곳] (없으면 아직 일하지 않는 후보 · 이미 맡은 사람)
function wPosMake(s, r, job, o, ps, ind) {
  const b = Object.assign({ id: r.id, name: r.n, g: r.g, by: r.by, rel: '업계', job, aff: 40 }, o || {});
  const x = ind === false ? makePerson(s, b) : makeIndustry(s, job, b);
  wApply(s, x, r); wRealSk(s, x, r);
  if (ps) { r.ps = [calY(s)].concat(ps); delete r.st; delete r.ly; }
  return x;
}
function wPosOk(s, r) {
  const k = r.ps[3], at = r.ps[4];
  //   대표는 68살이면 물러난다 (agBoss의 교체와 같게 — 켄고 검수: 내가 그 기획사를 떠나면 agBoss가 불리지 않아 대표가 100살이 넘어도 남았다)
  if (k === 'boss') return !!s.agBoss && s.agBoss[at] === r.id && calY(s) - r.by < WP.be;
  if (k === 'mgr') { const t = s.tracks && s.tracks.idol; return !!t && t.st === 'active' && t.mgr === r.id; }
  //   회장은 그 회사가 문을 닫으면 (game.js coBust — s.coGone) 물러난다
  if (k === 'own') return !!s.w.wo && s.w.wo[at] === r.id && calY(s) - r.by < WP.oe && !(s.coGone || []).includes(at);
  //   v325: 다른 회사의 팀 사람 — 그 팀 기록에 아직 있나 (work.js coTeamHas — 팀은 인생마다 새로 만든다)
  if (k === 'team') return typeof coTeamHas === 'function' && coTeamHas(s, at, r.id);
  //   v345: 세계 회사의 대표 · 직원 (worldco.js — 해마다 정리는 wcoYear가 한다)
  if (k === 'wceo' || k === 'wstf') return typeof wcoSeatOk === 'function' && wcoSeatOk(s, r);
  //   v423: 학교 이사장 (schop.js — 해마다 정리는 schOwY가)
  if (k === 'sch') return typeof schOwOk === 'function' && schOwOk(s, r);
  return true;
}
function wPosEndR(s, r, y, dead) {
  //   v345: 세계 회사의 자리면 그 회사 기록에서도 뺀다 (worldco.js — 소형 회사 CEO 제의에서 창업자가 물러날 때)
  if ((r.ps[3] === 'wceo' || r.ps[3] === 'wstf') && typeof wcoUnseat === 'function') wcoUnseat(s, r);
  if (r.ps[3] === 'own' && s.w.wo && s.w.wo[r.ps[4]] === r.id) delete s.w.wo[r.ps[4]];
  if (r.ps[3] === 'sch' && typeof schOwOut === 'function') schOwOut(s, r); // v423
  (r.th = r.th || []).push([r.ps[0], y, '', r.ps[2] || 'biz', r.ps[1]]);
  delete r.ps;
  if (dead || r.st === 2) { r.st = 2; r.dy = r.dy || y; } else r.st = 1;
}
//   팀 자리 (team)가 끝나면 진짜 사람의 팀 표시 (coT)도 지우고, 직업은 60살이 넘었으면 '은퇴' 아니면 '전 회사 팀 직함' (켄고 검수: 다음 생 · 팀을 떠난 뒤에도 coT가 남아
//   세계의 모든 고르기에서 영영 빠졌고, 직업은 팀 직함 그대로였다)
function wPosTeamOut(s, x, r) {
  if (!x || x.alive === false || r.ps[3] !== 'team' || (x.coT && x.coT !== r.ps[4])) return;
  x.coT = null;
  x.job = pAge(s, x) >= WT.old ? '은퇴' : `전 ${r.ps[1]}`;
}
function wPosEnd(s, x) { const r = wOn(s) && x && s.w.P[x.id]; if (r && r.ps) { wPosTeamOut(s, x, r); wPosEndR(s, r, calY(s), x.alive === false); } }
//   살아 있는 진짜 사람이면 직업도 '전 …' (켄고 검수: 세계 기록만 끝나 검색 카드에 '지금 · 매니저'와 지난 일이 함께 보였다)
function wPosYear(s, y) {
  for (const id in s.w.P) {
    const r = s.w.P[id];
    //   v345: 세계 회사의 대표 · 직원은 진짜 사람이 아니어도 자리를 지킨다 (worldco.js wcoYear가 정리)
    if (!r.ps || r.ps[3] === 'wceo' || r.ps[3] === 'wstf' || r.ps[3] === 'sch' /* v423 (schop.js schOwY) */) continue;
    const x = s.people[id];
    if (x && x.alive !== false && wPosOk(s, r)) continue;
    if (x && x.alive !== false && x.job === ({ mgr: '매니저', boss: '대표' }[r.ps[3]] || r.ps[1])) x.job = `전 ${r.ps[1]}`;
    wPosTeamOut(s, x, r);
    wPosEndR(s, r, y, x && x.alive === false);
  }
}
// 아이돌 그룹 매니저 (idolev.js idol_manager)
function wPosMgr(s, agN) { const C = wPosC(s, WP.mgr[0], WP.mgr[1]); return C.length ? wPosMake(s, U.pick(C), '매니저', null, [`${agN} 매니저`, 'biz', 'mgr', null]) : null; }
// 소형 기획사 대표 (music.js agBoss)
function wPosEar(r) { return wPosLv(r, 'scout') * EAR_W + wPosLv(r, 'compose') * (1 - EAR_W); }
function wPosBoss(s, agId) {
  const ag = AG[agId], mk = ag && ag.mkt, y = calY(s), L = U.int(25, 60) * EAR_W + U.int(50, 90) * (1 - EAR_W), C = wPosC(s, WP.boss[0], WP.boss[1], r => r.sk.scout || r.sk.compose, mk);
  if (!mk || mk === 'kr') for (const j of ['p', 'c']) for (const id of (s.w.ms && s.w.ms[j]) || []) { const r = s.w.P[id]; if (r && wPick(s, id) && r.st !== 2 && !r.m && r.sk && r.tl && y - r.by >= WP.boss[0] && y - r.by <= WP.boss[1]) C.push(r); }
  const r = wPosNear(C, wPosEar, L);
  if (!r) return null;
  if (r.sj) msEnd(s, r, y);
  //   이름값은 실제 작곡 · 스카우트로 (예전 makeIndustry 식 — 켄고 검수: 무작위로 만든 작곡 특기로 정해졌다)
  const top = Math.max(wPosLv(r, 'compose'), wPosLv(r, 'scout')), x = wPosMake(s, r, '프로듀서', { fame: Math.round(Math.pow(10, 1.5 + top / 30) * U.fl(0.3, 1.5)) }, [`${ag ? ag.n : '회사'} 대표`, 'scout', 'boss', agId]);
  x.job = '대표';
  return x;
}
// 그 일의 명단에서 a0~a1살 (진짜 사람 · 세상을 떠난 사람 · 다른 나라 사람은 빼고)
function wPosMs(s, j, a0, a1, f) { // f: 자녀에게 열린 분야 (rel.js KID_OPEN — v468)
  if (!wOn(s)) return [];
  msEnsure(s);
  if (!msOn(s)) return [];
  const y = calY(s);
  return (s.w.ms[j] || []).map(id => s.w.P[id]).filter(r => r && wPick(s, r.id, r, f) && r.st !== 2 && !r.m && r.sk && r.tl && y - r.by >= a0 && y - r.by <= a1);
}
// CEO 제의한 회사의 회장 · 창업자 (company.js ceo_offer). key: 회사 이름 — 그 회사의 회장이 이미 있으면 그 사람 (s.w.wo), mk: 회사의 나라
function wPosOwner(s, a0, a1, job, key, mk) {
  if (!wOn(s)) return null;
  const W = s.w.wo = s.w.wo || {}, o = key && W[key] && s.w.P[W[key]];
  //   회사 크기가 바뀌어 직함 (회장 · 창업자)이 달라졌으면 맞춘다 (켄고 검수)
  if (o && o.ps && o.ps[3] === 'own' && o.st !== 2) { o.ps[1] = job; const x = s.people[o.id]; if (!x) return wPosMake(s, o, job, { aff: 50 }, null, false); if (x.alive !== false) { x.job = job; return x; } }
  const kr = !mk || mk === 'kr';
  let C = [];
  for (const lo of [a0, a0 - 10]) { C = (kr ? wPosMs(s, 'x', lo, a1) : []).concat(wPosC(s, lo, a1, r => r.sk.biz, mk)); if (C.length) break; }
  if (!C.length && !kr) C = wPosC(s, a0 - 10, a1, null, mk);
  if (!C.length) return null;
  const r = U.pick(C.sort((p, q) => wPosLv(q, 'biz') - wPosLv(p, 'biz')).slice(0, WP.n));
  if (r.sj) msEnd(s, r, calY(s));
  if (key) W[key] = r.id;
  return wPosMake(s, r, job, { aff: 50 }, [job, 'biz', 'own', key || null], false);
}
// CEO 후보 (company.js ceoCand) — 후보라 아직 일하지 않는다 (뽑으면 coWHired — 경영인이면 그 일을 그만둔다)
function wPosCeo(s, L) {
  const r = wPosNear(wPosMs(s, 'x', WP.ceo[0], WP.ceo[1]).concat(wPosC(s, WP.ceo[0], WP.ceo[1], r => r.sk.biz)), r => wPosLv(r, 'biz'), L);
  return r ? wPosMake(s, r, 'CEO 후보', null, null, false) : null;
}
// ───── v325 (14-5): 지어낸 사람 걷어 내기 ⑧ — 다른 회사의 팀 사람도 세계 사람 ─────
// 사용자 (2026-12-10): "걷어내기 8로 ㄱㄱ". 내가 일하는 회사 · 얽힌 회사의 팀 (트레이너팀 · A&R팀 · 프로듀싱팀 · 마케팅팀 · 연출부 · 작화팀 · 성우극회 · 편집팀 · 작곡팀 · 댄스팀 ·
//   캐스팅팀 · 편집부 · 어시스턴트팀 · 학과장 · 원장 · 담당 PD)의 팀장 · 직원 (work.js coHire — 예전에는 그 회사와 처음 얽힐 때 넷씩 눈금으로 만들었다)
//   그 자리의 특기가 있는 세계 사람 가운데 회사 크기 · 자리에 맞는 실력 (예전 눈금 — 팀장 48 + 크기×10, 직원은 11 · 16 · 21 낮게 — 에 ±8, 없으면 가까운 다섯, WT.far 넘게 떨어진 사람은 빼고)
//     후보: 일 없는 사람 (msFC — 꿈을 접은 사람 · 은퇴한 사람) + 그 특기의 스태프 명단 사람 (WT.ms — 회사에 들어가며 그 일을 그만둔다)
//       회사에서 일하는 사람 명단 (MS_J m 마케터 60 · k 영상 편집자 30 · q 연출가 30 · r 작화가 40 — 봇: 일 없는 사람은 편집 · 사업 · 그림 · 연출 가장 잘하는 사람이 27~36이라
//       팀 눈금 47~79에 닿지 않아 팀 사람의 46%가 새 사람이었다)
//     나이 창을 먼저: 예전 눈금 (팀장 35 + 크기×3 · 직원 29 · 25 · 22 + 크기×2)에서 −8 ~ +15살 (59살까지), 없으면 20~59살 (60살이면 coRefill이 바꾼다)
//     그 안에서 둘째 특기가 있는 자리 (트레이너의 교육 · A&R의 작곡 · 팀장의 작사 · 대본 등)는 그 특기도 있는 사람을 먼저. 해외 회사는 그 나라 사람 (명단은 한국만)
//   이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 특기가 세계 그대로. 맡으면 자리 (ps — 종류 team · 어느 곳 팀 열쇠), 팀을 떠나면 (60살 · 세상을 떠남 · MCN이 커짐 · 다음 생) 해마다 정리
//   세계에 맞는 사람이 없으면 예전처럼 새 사람 (부른 쪽)
const WT = { far: 20, a: [-8, 15], lo: 20, old: 60, ms: { compose: 'cp', lyric: 'l', dance: 'd', direct: 'qv', script: 'w', art: 'ra', edit: 'ke', biz: 'mx', scout: 'pv', pers: 'i' } };
function wTeamC(s, k, k2, a0, a1, mk) {
  const ok = r => r.sk[k] && (!k2 || r.sk[k2]), kr = !mk || mk === 'kr';
  let C = wPosC(s, a0, a1, ok, mk);
  if (kr) for (const j of WT.ms[k] || '') C = C.concat(wPosMs(s, j, a0, a1).filter(ok));
  return C;
}
function wTeam(s, tk, R, L, A, mk, where) {
  if (!wOn(s)) return null;
  //   나이 (예전 눈금 근처 → 20~59살)를 먼저, 그 안에서 둘째 특기가 있는 사람을 먼저 (켄고 검수: 둘째 특기를 먼저 보면 큰 회사 총괄 프로듀서가 20살일 수 있었다)
  //   60살은 뽑지 않는다 (coRefill이 60살이면 바꾼다)
  //   v525: 올해 바로 그 자리를 떠난 사람은 다시 뽑지 않는다 (지난 일의 마지막 줄 — wPosEndR)
  const k = R[1], v = r => wPosLv(r, k), nm = `${where} ${R[0]}`.trim(), gone = q => { const e = q.th && q.th[q.th.length - 1]; return !!e && e[1] === calY(s) && e[4] === nm; };
  for (const [a0, a1] of [[Math.max(WT.lo, A + WT.a[0]), Math.min(WT.old - 1, A + WT.a[1])], [WT.lo, WT.old - 1]]) {
    for (const k2 of R[2] ? [R[2], null] : [null]) {
      const r = wPosNear(wTeamC(s, k, k2, a0, a1, mk).filter(q => Math.abs(v(q) - L) <= WT.far && !gone(q)), v, L);
      if (!r) continue;
      if (r.sj) msEnd(s, r, calY(s));
      return wPosMake(s, r, R[0], null, [nm, k, 'team', tk], false);
    }
  }
  return null;
}
// ───── v326 (14-5): 지어낸 사람 걷어 내기 ⑧ 둘째 — 제자 · 데모곡 · 편집 의뢰인도 세계의 사람 ─────
// 사용자 (2026-12-10): "v326 ㄱ" (⑧을 둘로 나눈 둘째)
//   연기 트레이너의 제자는 v401부터 그 회사의 실제 연습생 · 신인 배우 (actteam.js acStuPick)
//   교수의 제자 (prof.js pfStudent): 대학에 간 19~23살 세계 사람 (고등학교 진로가 대학 — 기록이 없으면 누구나) 가운데 그 학과 첫 특기가 예전 눈금 (15~35)에 가까운 사람
//   작곡가가 낸 데모곡과 겨루는 곡 (musicstaff.js wGhost): 세계 작곡가가 쓴 곡 — 내 회사 앨범의 작곡가 고르기 (album.js albComposer)와 같게
//     이름난 작곡가 (회사가 클수록 · 지명 의뢰는 둘 가운데 잘하는 쪽)는 작곡가 명단, 나머지는 작곡을 배운 일 없는 사람 (작곡 18~44)의 싼 곡
//     진짜 사람으로 만들지 않고 작곡 실력 · 그 컨셉 숙련도만 본다 (곡마다 한 사람 — 사람이 쌓이지 않게)
//     컨셉 숙련도는 사람 번호로 정한다 (wCmOf — 진짜 사람이 되어도 같은 값. company.js coCm)
//   편집 일감의 작은 스트리머 의뢰인 (video.js edit_job): 채널을 여는 세계 사람 (wCrPick — 전담 편집 구인과 같게). 세계 번호 · 채널만 들고 있고,
//     전담 편집 제안이 오면 그 사람으로 (wCrOf — 아직 그럴 수 있을 때만. 다른 일을 맡았거나 진짜 사람이 됐으면 제안하지 않는다)
//   세계에 맞는 사람이 없으면 예전처럼 새 사람 · 예전 눈금 (부른 쪽)
const WS = { far: 20, stu: [19, 23], cm: 0x5bd1e995 };
function wPfStud(s, k, L, met) {
  if (!wOn(s)) return null;
  const C = wPosC(s, WS.stu[0], WS.stu[1], r => r.sk[k] && Math.abs(r.sk[k][0] - L) <= WS.far && (!r.hs || typeof schCrOf !== 'function' || schCrOf(r.hs) === 'uni'));
  const r = wPosNear(C, q => q.sk[k][0], L);
  return r ? wPosMake(s, r, '대학생', { rel: '제자', met, aff: 45 }, null, false) : null;
}
// 사람 번호로 정한 컨셉 숙련도 (예전 coCm처럼 잘하는 컨셉 한두 개는 45~90, 나머지 0~40)
function wCmOf(id) {
  const R = seedRnd(idSeed(id) ^ WS.cm), T = TRENDS.slice(), top = [], o = {};
  for (let i = R() < 0.5 ? 1 : 2; i > 0; i--) top.push(T.splice(Math.floor(R() * T.length), 1)[0]);
  for (const c of TRENDS) o[c] = top.includes(c) ? 45 + Math.floor(R() * 46) : Math.floor(R() * 41);
  return o;
}
//   nm: 이름난 작곡가 갈래인가 (부른 쪽 musicstaff.js wGhost가 정한다 — 세계에 없을 때 예전 눈금도 같은 갈래로. 켄고 검수)
function wGhostBy(s, x, kind, used, nm) {
  if (!wOn(s)) return null;
  msEnsure(s);
  const lvOf = id => { const p = s.people[id], r = s.w.P[id]; return p ? lv(p, 'compose') : r && r.sk && r.sk.compose ? r.sk.compose[0] : 0; };
  let id = null;
  if (nm) {
    const C = (s.w.ms.c || []).filter(i => !used.includes(i) && !milOn(s, i) && s.w.P[i] && s.w.P[i].st !== 2 && (!s.people[i] || s.people[i].alive !== false));
    if (C.length) { id = U.pick(C); if (kind === 'name' && C.length > 1) { const j = U.pick(C.filter(i => i !== id)); if (lvOf(j) > lvOf(id)) id = j; } }
  } else {
    const r = msFree(s, 'compose', 18, 44, o => !used.includes(o.id));
    if (r) id = r.id;
  }
  if (!id) return null;
  used.push(id);
  return { id, L: lvOf(id), cm: s.people[id] ? coCm(s.people[id]) : wCmOf(id) };
}
// 편집 의뢰인 · 전담 편집 제안의 방송인: 그 세계 사람이 아직 채널을 열 수 있으면 (wCrPick과 같은 조건) { r, cat }
function wCrOf(s, id, cat) {
  const r = wOn(s) && id && s.w.P[id], a = r ? calY(s) - r.by : 0;
  if (!r || !wCrFree(s, r) || r.m || !r.sk || !r.tl || a < WC.a[0] || a > WC.a[1]) return null;
  return { r, cat };
}

// ───── v327 (14-5): 전 주인공을 NPC로 ─────
// 사용자 (2026-12-10): "ㄱㄱ" (전직 · 복귀 · 전 주인공을 NPC로 — 그 첫째. 기획서 12 세대 계승: "전 주인공도 세계의 사람으로 남는다")
//   자녀에게 넘길 때 (family.js continueAs — npcCarry 앞, 예전 주인공의 직업 상태가 아직 있을 때) wMeOut:
//   예전 주인공은 세계 사람이 된다 (wReg — 이름 · 얼굴 · 성격 · 재능 · 실제 특기). 업계 활동을 이어 가지 않으면 은퇴한 사람 (st 1)
//   아이에게 넘긴 (handoff) 때 하던 활동이 업계 분야면 업계 인물로 이어 간다 (내 회사 그룹을 업계로 돌려보내는 npcBack과 같은 길 — 아이돌 그룹 · 밴드는 멤버 (진짜 사람)와 함께):
//     WM.o — 아이돌 그룹 (데뷔한 뒤) · 밴드 (인디 · 계약 — 결성 중은 아님) · 솔로 가수 · 배우 · 예능인 · 버튜버 (버츄얼 아이돌 · 개인세 버튜버) · 모델 · 성우 · 웹툰 · 웹소설 작가
//     여럿 하고 있었으면 팀 (아이돌 그룹 · 밴드)이 먼저, 아니면 인기 (jpop)가 가장 높은 하나 (한 사람은 한 활동만 — 세계 기록의 tm)
//     연주가 · 일러스트 · 영상 스트리머 · 연습생은 맞는 업계 분야가 없어 세계 사람으로만
//   업계 실력 · 팬: 음악 셋은 업계 신인과 같은 식 (tpPowQ — coNpcBack과 같게), 팬은 그 활동의 팬 (그룹 · 밴드 팬, 솔로는 솔로로 모은 팬). 스타성은 그룹 스타성 (밴드 · 솔로는 멤버 · 나의 스타성 재능)
//     다른 분야는 업계 신인의 실력 식 (npcWdLv — 실제 특기 · 재능), 인기는 그 직업의 인기 (jpop — 다른 분야 업계 기록은 팬 수가 없다: npcSetFans는 음악 셋만)
//   회사: 그 활동의 회사 이름 (그 업계 분야의 회사가 아니면 '소속 없음' — 방송사 공채 · 성우 전속 · 음악 소속사로 하던 배우 등. 웹툰 · 웹소설은 '')
//   데뷔한 해: 그 직업으로 일한 달 수 (prof.js jobMonths — 재계약해도 이어 센다. 아이돌 · 밴드는 그 활동의 달 수, 버츄얼 아이돌은 데뷔한 달). 시기 (ph)도 그 햇수로 (npcMake의 신인 0 · 성장 3 · 전성 7 · 내리막 12년과 같게 — WM.ph)
//   계약: 하던 계약의 남은 달 · 회사 몫 그대로 (CAREERS cLeft · t.cut — 켄고 검수: 지금부터 새 계약으로 했다). 계약이 없던 활동은 데뷔한 달부터 해 온 것으로 (npcCtFix)
//   곡을 낸 적 없는 솔로 · 밴드 (npcDebuted), 해외 회사 소속 (업계 목록은 한국 — 업계 신인 데뷔와 같게)이면 세계 사람으로만
//   자녀는 부모님의 활동을 알고 관심 있게 본다 (npcFollow — family.js). 부모님의 활동은 나에게 먼저 다가오지 않고 (npcApproach) 데뷔 동기가 되지 않으며,
//     자녀가 맡은 회사 · 레이블의 멤버로 들어오지 않는다 (hireSeedNpc · lbFree — 부모님이 진짜 사람인 회사 멤버가 되지 않게). 활동을 마치면 직업은 '은퇴' (wEnd)
//   진짜 사람이 세상을 떠나면 (부모님 — events.js parent_loss · 예전 주인공 diesY) 세계 기록에도 (st 2 · 업계 활동에서 빠짐 wGone · 스태프 명단 msEnd — 그 자리에서 wDie1, 해 바뀜에 다시 한 번 wPeopleDie.
//     예전에는 업계 기록에 영영 남았다)
const WM = { o: [['idol', 'idolg'], ['band', 'band'], ['solo', 'solo'], ['actor', 'actor'], ['variety', 'variety'], ['vidol', 'vtuber'], ['youtube', 'vtuber'], ['model', 'model'], ['voice', 'voice'], ['webtoon', 'webtoon'], ['webnovel', 'webnovel']], rk: 2, ph: [[10, 'fall'], [5, 'peak'], [2, 'rise']], hi: 50 };
function wMeOn(s, id, t) {
  if (!t || !trackOn(s, id)) return false;
  const a = AG[id === 'vidol' || id === 'youtube' ? t.corp : t.ag];
  if (a && a.mkt && a.mkt !== 'kr') return false;
  if (id === 'idol') return t.st === 'active' && !!t.g;
  if (id === 'band') return (t.st === 'indie' || t.st === 'signed') && !!t.b && npcDebuted(s, id);
  if (id === 'solo') return (t.st === 'indie' || t.st === 'signed') && npcDebuted(s, id);
  if (id === 'youtube') return t.st === 'active' && t.mode === 'vt';
  return t.st === 'active';
}
function wMeAct(s) {
  const C = WM.o.filter(([id]) => wMeOn(s, id, s.tracks[id]));
  return C.find(c => NPC_F[c[1]].team) || C.sort((a, b) => jpop(s, b[0]) - jpop(s, a[0]))[0] || null;
}
function wMeAg(s, f, id, t) {
  const n = id === 'idol' ? t.agN : id === 'band' || id === 'solo' ? (t.st === 'signed' ? t.agN : '') : id === 'actor' ? (t.via === 'agency' ? t.agN : '') : id === 'model' ? (t.ag ? t.agN : '') : id === 'vidol' ? t.corpN : id === 'youtube' ? t.corpN : id === 'webtoon' || id === 'webnovel' ? (t.cp ? t.cpN : '') : '';
  const A = npcAgs(f);
  return !A.length ? '' : A.some(a => a.n === n) ? n : '소속 없음';
}
function wMeOut(s, x) {
  if (!wOn(s) || !x) return null;
  const r = wReg(s, x), y = calY(s), c = s.ended && s.ended.kind === 'handoff' && npcOn(s) ? wMeAct(s) : null;
  if (r && s.coTd && s.coTd.td) r.td = s.coTd.td; // v358: 내 경영 성향은 세계 사람이 된 뒤에는 평생 그대로 (company.js coTdYear)
  if (!c) { if (r && !r.tm && r.st !== 2) r.st = 1; return null; }
  const [id, f] = c, t = s.tracks[id], team = !!NPC_F[f].team, mus = !!NPC_FANM[f];
  const mo = id === 'idol' || id === 'band' ? t.months || 0 : id === 'vidol' && t.debutT != null ? s.t - t.debutT : jobMonths(s, id), yrs = Math.floor(Math.max(0, mo) / 12), dy = y - yrs;
  let P = [x], nm = actName(s, id), sk, st, fans = 0;
  if (id === 'idol') {
    P = P.concat((t.g.members || []).map(i => s.people[i]).filter(p => p && p.alive !== false));
    nm = t.g.name; st = t.g.star; fans = groupFans(t.g);
    sk = tpPowQ('idolg', P.map(p => ({ sk: p.sk, tal: p.tal })));
  } else if (id === 'band') {
    const pt = p => p === x ? t.b.my : (t.b.part || {})[p.id];
    P = P.concat((t.b.members || []).map(i => s.people[i]).filter(p => p && p.alive !== false)).sort((a, b) => NPC_PARTS.indexOf(pt(a)) - NPC_PARTS.indexOf(pt(b)));
    nm = t.b.name; fans = t.b.f || 0; st = Math.round(P.reduce((a, p) => a + (p.tal.star || 45), 0) / P.length);
    sk = tpPowQ('band', P.map(p => ({ sk: p.sk, tal: p.tal, pt: pt(p) || 'vocal' })));
  } else if (id === 'solo') {
    //   솔로 종류 (보컬형 · 래퍼형 · 퍼포먼스형)대로 (music.js soloScore — 켄고 검수: 보컬 식만 써서 래퍼형이 낮았다)
    fans = (s.jf || {}).solo || 0; st = Math.round(x.tal.star || 45);
    sk = soloScore(s, t.type); if (t.type === 'rap') r.rap = 1; else delete r.rap; // v476
  } else if (f === 'vtuber') {
    //   버츄얼 아이돌은 채널 이름이 캐릭터 이름, 개인세는 캐릭터 이름 (actName — 채널 이름이 아니라). 실력은 업계 버튜버 신인과 같게 (tpLv TP.sk.vt)
    nm = id === 'vidol' ? t.ch || nm : nm;
    sk = tpLv(r, TP.sk.vt);
  } else sk = npcWdLv(r, npcWdKs(f), f, s);
  const n = npcMake(s, f, yrs < WM.rk, { n: nm, g: team ? '' : x.g, by: team ? dy : x.by, mb: team ? P.map(p => p.name) : null, pi: P.map(p => p.id), sk: Math.round(U.clamp(sk, 1, 100)), st, ag: wMeAg(s, f, id, t), io: id === 'solo' && t.fromTr ? 1 : 0, ys: dy, dy });
  if (yrs >= WM.rk) n.ph = (WM.ph.find(e => yrs >= e[0]) || [0, 'rise'])[1];
  //   밴드 파트는 세계 기록에도 (켄고 검수: 넘긴 뒤에는 차례로 짐작해 빈 파트가 있으면 밀렸다)
  if (id === 'band') P.forEach(p => { const q = s.w.P[p.id]; if (q) q.pt = (p === x ? t.b.my : (t.b.part || {})[p.id]) || 'vocal'; });
  const left = CAREERS[id] && CAREERS[id].cLeft ? CAREERS[id].cLeft(s, t) : null;
  if (n.ag && n.ag !== '소속 없음' && left > 0) { n.ce = s.t + left; if (t.cut != null) n.cc = Math.round(t.cut * 100); }
  //   v328: 예전 주인공이라는 표시 (세계 기록 pm — 전직 · 복귀한 활동도 예전 주인공의 활동으로)
  r.pm = 1;
  //   v474: 어릴 때 꿈을 접은 적이 있는 주인공 (자녀로 이어 한 인생 — 세계 기록에 st 3이 남아 있다)과 멤버도 이제 활동하는 사람이다
  for (const p of P) { const q = s.w.P[p.id]; if (q && q.st !== 2) { delete q.st; delete q.ly; } }
  if (mus) { npcSetFans(n, Math.max(1, fans)); waFromMe(s, n, id); } else n.pop = Math.round(U.clamp(jpop(s, id), 2, 98));
  //   v341: 버튜버는 실제로 키운 구독자 · 최고 그대로 (인기는 그 구독자에서 — market.js mktBNpcMe)
  if (f === 'vtuber' && typeof mktBNpcMe === 'function') mktBNpcMe(s, n, t);
  //   10년이 넘었어도 아직 인기가 높으면 (인기 WM.hi 넘음 — 음악은 팬으로 정한 인기) 내리막이 아니라 전성기 (켄고 다시 검수: 햇수로만 정해 팬 100만인 그룹이 내리막이 됐다)
  if (n.ph === 'fall' && n.pop >= WM.hi) n.ph = 'peak';
  n.me0 = 1;
  return n;
}
// 진짜 사람이 세상을 떠났으면 세계 기록에도 (events.js parent_loss — 그 자리에서, wYear — 해 바뀜에 남은 사람). 자리 (ps)는 wPosYear가 따로 본다
//   스태프 명단은 st 2보다 먼저 끝낸다 (msEnd — 켄고 검수: st 2를 먼저 세우면 msYear가 지난 일을 적지 않고 명단에서만 뺐다)
function wDie1(s, x, y) {
  const r = wOn(s) && x && x.alive === false && s.w.P[x.id];
  if (!r || r.st === 2) return;
  if (r.sj) msEnd(s, r, y, true);
  r.st = 2; r.dy = r.dy || y; wInstEnd(r, y);
  if (r.tm) wGone(s, r, y);
  if (r.va) vrEnd(s, r, y, 'die');
  if (r.yc) wCrEnd(s, r, y, 'die');
}
function wPeopleDie(s, y) { for (const id in s.people) if (s.people[id].alive === false) wDie1(s, s.people[id], y); }
// ───── v328 (14-5 살아 있는 업계): 전직 · 복귀 ─────
// 사용자: "v328 ㄱ" (전직 · 복귀). 기획서 8 · 10: "계약이 끝나면 재계약, 이적, 독립, 전직, 은퇴 중 하나를 고른다" · "밴드: 멤버가 탈퇴하거나 전직할 수 있다"
//   "그룹이 해체되거나 계약이 끝난 뒤에는 멤버마다 각자 진로를 정한다" · "전직할 때 재능, 실력, 인기, 경력, 인간관계는 그대로 가져간다
//   (예: 아이돌 → 솔로 가수 · 배우 · 프로듀서 · 트레이너 · 교사, 밴드 멤버 → 작곡가, 배우 → 감독 · 연기 트레이너, 작곡가 → 프로듀서)"
//   "은퇴하거나 업계를 떠나면 활동은 멈추지만 기록은 남는다. 나중에 교사, 트레이너, 회사 대표로 돌아올 수도 있다" (은퇴한 사람이 트레이너 · 선생님 · 스태프 · 경영인 빈자리에 뽑히는 길은 예전부터 있다)
// 전직 (wJobs): 활동이 끝난 사람이 다른 일을 찾는다
//   누가: 계약이 끝나 전직을 고른 한 사람 (npcCtEnd — 늘 찾는다), 해체한 팀의 멤버 · 팀을 떠난 멤버 (계약 만료 · 성적 부진 · 내리막 · 재계약에서 빠짐 · 밴드 탈퇴 · 활동 중단 끝 탈퇴, 멤버가 모자라 해체)
//     — WJ.p 몫 (WJ.a[0]살부터 한 살마다 WJ.a[1]씩 줄고 바닥 WJ.a[2]배). 큰 논란 · 범죄 · 회사와 갈등 · 큰 사고로 떠난 멤버, 은퇴를 고른 한 사람은 찾지 않는다 (나중에 복귀할 수는 있다)
//   어디로: 그 사람의 실제 특기로 문턱을 넘는 일 가운데 무게 (WJ.w)대로 하나
//     다른 분야 업계 인물 (WJ.f — 솔로 가수 · 배우 · 예능인 · 성우, 하던 분야는 빼고 · 나이 상한 a1 · 실력 문턱 lv — 업계 신인과 같은 실력 식). 하던 활동의 인기가 높을수록 더 (1 + 인기 / WJ.pw배)
//       업계 인물과 이름이 같은 사람은 빼고 (본명을 쓰는 분야 — npcWDebut과 같게)
//     스태프 명단 (MS_J — 작곡가 · 작사가 · 프로듀서 · 안무가 · 연출감독 · 시나리오 작가 · 편집자 · 경영인 등): 빈자리에 데려오는 문턱 그대로 (msFill — 나이 · 그 특기 · 방송 · 회사 일은 주 특기)
//     기획사 트레이너 (보컬 · 춤 · 랩 · 예능이 WJ.tr 넘음 — 나이 TP.tra) · 학교 선생님 (학교 실기 과목 특기가 WJ.sc 넘음 — 나이 SCH.ta[0]~SCH.th)
//   업계 분야에 빈자리가 있으면 바로 업계 인물이 된다 (wJobNpc). 나머지는 바람 (r.wj 일 · r.wjy 바란 해 · r.wjf 하던 팀을 내가 알았나 — s.w.wq 명단)으로 두고 자리가 나면 먼저 데려간다:
//     업계 빈자리 (WJ.q 몫 — wJobFill), 스태프 명단 (msFill — 문턱을 넘는 사람 가운데 바라는 사람 먼저),
//     트레이너 (tpTrFind) · 선생님 (v410부터 교육대학원 → 임용 준비, teacher.js tcLicY에서 바라는 사람 먼저. 예전에는 가르치는 실력이 그 자리에서 WJ.tw 안이면 바라는 사람 먼저. 켄고 검수: 다른 사람과 같은 폭 TP.trt면 교육 특기가 없는 전 가수는 거의 맞지 않았다)
//     WJ.wait년이 지나도 자리가 안 나면 바람을 접는다 (은퇴한 사람으로 — 예전처럼 빈자리에 뽑힐 수는 있다 · wJobY)
//   진짜 사람 (내가 만난 사람 · 부모님)도 (세상을 떠나지 않았고 내 회사 사람 · 제자가 아닌). 트레이너 · 선생님은 빼고 (그 둘은 세계 사람만 데려간다). 직업도 바꾼다
// 업계 인물이 될 때 (wJobNpc): 그 사람 그대로 (이름 · 얼굴 · 재능 · 실제 특기 · 스타성 재능), 이름은 본명 (복귀해 같은 분야면 예전 활동명), 올해 데뷔 · 새 계약 · 떠오르는 시기 (rise)
//   실력은 업계에서 해마다 다시 세는 식 그대로 (wTeamSk · wPowF — 아이돌 출신 솔로 io는 노래 식, 밴드 출신은 자기 파트 식. 켄고 검수: 랩을 노래 자리에 넣고 세면 해 바뀜에 떨어졌다)
//   인기: 같은 분야면 그대로, 다른 분야면 WJ.fan 몫 (음악은 팬 · 다른 분야는 인기), 복귀면 WBK.pop을 더 곱한다. 하던 활동을 모르면 신인 값 (npcMake 신인)
//   인간관계: 하던 팀을 내가 알았으면 아는 사이 (kn), 관심 인물이었으면 관심 인물 (소식), 관계 값은 WJ.rel 몫 (라이벌 · 동기 같은 사이는 팀의 것이라 넘기지 않는다). 복귀는 새로
//   예전 주인공 (세계 기록 pm — v327 저장은 부모님 관계)이면 새 활동도 예전 주인공의 활동 (me0 — 자녀에게 다가오지 않음 등, v327)이고 자녀가 관심 있게 본다
//   새 활동 표시 jb: 1 전직 · 2 복귀 (기록)
// 복귀 (wBackC): 은퇴한 지 WBK.gap년 된 세계 사람이 하던 분야로 (아이돌 그룹 · 밴드 멤버는 솔로 가수로 — 솔로 문턱), 업계 빈자리를 채울 때 WBK.q 몫 (전직 바람 다음)
//   지금 하는 일이 없고 마지막 일이 그 활동인 사람 (그 뒤 트레이너 · 선생님 · 스태프로 일했으면 아니다), 그 분야 나이 상한 WBK.age. 세상을 떠나 끝난 활동 · 내 회사로 간 활동은 빼고, 진짜 사람도 빼고
//   현실 통계가 없어 어림한 첫 기준 (14-11 손잡이)
const WJ = {
  p: 0.45, a: [30, 0.04, 0.15], wait: 3, q: 0.5, fan: 0.25, pw: 30, rel: 0.5, tw: 12,
  f: {
    solo: { from: ['idolg', 'band'], lv: 50, a1: 34, pt: ['vocal', 'guitar', 'keyboard'] },
    actor: { from: ['idolg', 'solo', 'band', 'model', 'variety', 'vtuber'], lv: 40, a1: 45 },
    variety: { from: ['idolg', 'solo', 'band', 'actor', 'model'], lv: 45, a1: 50 },
    voice: { from: ['actor', 'vtuber'], lv: 45, a1: 50 },
  },
  tr: 50, sc: 45, w: { f: 3, ms: 2, tr: 1.5, sc: 1 },
};
const WBK = { gap: [2, 10], q: 0.15, pop: 0.6, age: { solo: 40, actor: 60, variety: 55, vtuber: 35, model: 40, voice: 60, webtoon: 60, webnovel: 65 } };
function wJobRealOk(x, s) { return !!x && !(s && (x.rel === '멤버' || myMate(s, x.id))) /* v476: 플레이어의 팀에 있는 사람 */ && x.rel !== '나' /* v474 */ && x.alive !== false && !x.coT && !x.co && !x.yt && (x.rel !== '제자' || !!x.stu); }
function wJobAge(a) { return a < WJ.a[0] ? 1 : Math.max(WJ.a[2], 1 - (a - WJ.a[0]) * WJ.a[1]); }
// 지금 하는 일이 없는 은퇴한 사람
function wJobIdle(r) { return r.st === 1 && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.va && !r.ps && !r.m && !!r.sk && !!r.tl; }
// 업계 분야의 실력 (업계에서 해마다 다시 세는 식 — wTeamSk): 솔로는 아이돌 출신 (io)이면 노래 식, 밴드 출신 (파트가 노래가 아님)이면 자기 파트 식 (wPowF)
function wJobLv(s, r, f, io) {
  if (f === 'solo') return tpPowQ(wPowF({ f, io: io ? 1 : 0 }, r), [wQ(s, r)]);
  if (f === 'vtuber') return tpLv(r, TP.sk.vt);
  return npcWdLv(r, npcWdKs(f), f, s);
}
// 밴드 멤버는 노래 · 기타 · 키보드 파트만 솔로 가수로 (싱어송라이터 — 켄고 다시 검수: 드럼 · 베이스도 연주 실력만으로 넘었다)
function wJobPt(r, f, f0) { return f !== 'solo' || f0 !== 'band' || !r.pt || WJ.f.solo.pt.includes(r.pt); }
// 학교 과목 (학업 study는 빼고 — 외국어 · 사업 과목도 든다)
let WJ_SC = null;
function wJobScK() { if (!WJ_SC) { const o = new Set(); for (const k in SCH_TY) for (const d of SCH_TY[k].d) for (const q of d.k) if (q !== 'study') o.add(teachSk(q)); WJ_SC = [...o]; } return WJ_SC; }
// 갈 수 있는 일: [[일, 무게]] — 일은 업계 분야 · 스태프 일 (MS_J) · 'tr' 트레이너 · 'sc' 선생님
function wJobOpts(s, r, f0, pop0, real) {
  const y = calY(s), a = y - r.by, O = [], v = k => r.sk[k] ? r.sk[k][0] : 0;
  const nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name]));
  for (const f in WJ.f) { const J = WJ.f[f]; if (f !== f0 && J.from.includes(f0) && a <= J.a1 && !nm.has(r.n) && wJobPt(r, f, f0) && wJobLv(s, r, f, f0 === 'idolg') >= J.lv) O.push([f, WJ.w.f * (1 + (pop0 || 0) / WJ.pw)]); }
  const top = Math.max(0, ...Object.keys(r.sk).filter(k => k !== 'game' && k !== 'edu' && !(SKILLS[k] && SKILLS[k].cat === 'acad')).map(v));
  for (const j in MS_J) { const J = MS_J[j], l = msLv(r, j); if (a >= Math.max(MS.age[0], J.a0 || 0) && a <= MS.age[1] && l >= J.lv[0] && (!J.nw || l >= top - 5) && (!J.l2 || v(J.k2) >= J.l2)) O.push([j, WJ.w.ms]); }
  if (kidOwnId(s, r.id)) for (let i = O.length - 1; i >= 0; i--) { const f = O[i][0]; if (WJ.f[f] ? kidShut(s, r.id, KID_F[f]) : kidShut(s, r.id, 'ms') || kidNoMs(s, r.id, f)) O.splice(i, 1); } // v469
  if (!real || wPick(s, r.id, r, 'co')) { // v445: 만난 사람도 (Codex 검수)
    if (a >= TP.tra[0] && a <= TP.tra[1] && TP.trk.concat('acting').some(k => v(teachSk(k)) >= WJ.tr)) O.push(['tr', WJ.w.tr]); // v401: 연기 트레이너도
    if (typeof SCH_TY !== 'undefined' && a >= SCH.ta[0] && a <= TCL.ga[1] && wJobScK().some(k => v(k) >= WJ.sc)) O.push(['sc', WJ.w.sc]);
  }
  return O;
}
// 활동이 끝난 사람들 (ids — 그 활동 n의 멤버)이 진로를 정한다. must: 늘 찾는다 (전직을 고른 한 사람)
function wJobs(s, n, ids, must, no) { // no: 뺄 일 (v414 — tcalum.js)
  if (!wOn(s) || !npcOn(s)) return;
  const y = calY(s);
  for (const id of ids) {
    const r = s.w.P[id], x = s.people[id];
    if (!r || !wJobIdle(r) || x && !wJobRealOk(x, s)) continue;
    if (x) wSeen(s, x, true);
    const ac = r.act && acGo(s, r, n, new Set(s.npc.L.map(q => q.n).concat([me(s).name]))); // v401: 연기를 배워 온 가수는 배우부터
    if (!ac && !must && !U.chance(WJ.p * wJobAge(y - r.by))) continue;
    const O = ac ? [['actor', 1]] : wJobOpts(s, r, n.f, n.pop, !!x).filter(o => o[0] !== no);
    if (!O.length) continue;
    const k = U.wpick(O, o => o[1])[0];
    if (WJ.f[k] && npcSeatN(s, k) < NPC_F[k].cnt) wJobNpc(s, r, k, wJobSrc(n));
    else { r.wj = k; r.wjy = y; if (n.fol || n.kn) r.wjf = n.fol ? 2 : 1; if (n.r) r.wjr = Math.round(n.r * WJ.rel); const q = s.w.wq = s.w.wq || []; if (!q.includes(id)) q.push(id); }
  }
}
// 하던 활동 (지금 업계 인물이거나 끝난 활동 기록): 분야 · 이름 · 인기 · 팬 · 내가 알았나 · 관심 · 관계
function wJobSrc(n) { return { f: n.f, n: n.n, pop: n.pop != null ? n.pop : n.fans ? npcPopOf(n.fans, n.f) : 30, fans: n.fans || null, kn: !!n.kn, fol: !!n.fol, r: n.r || 0, io: n.f === 'idolg' || !!n.io, sb: n.sb != null ? n.sb : null, sk: n.sk != null ? n.sk : null }; }
// 업계 인물이 된다 (전직 · 복귀). src: 하던 활동 (모르면 null), back: 복귀
function wJobNpc(s, r, f, src, back) {
  const y = calY(s), x = s.people[r.id], same = src && src.f === f, m = (same || f === 'actor' && r.act ? 1 : WJ.fan) * (back ? WBK.pop : 1), /* v401: 연기를 배워 온 가수의 이름값은 그대로 */ io = !!src && src.io, kf = r.wjf || 0, kr = r.wjr || 0;
  if (x) wSeen(s, x, true);
  delete r.wj; delete r.wjy; delete r.wjf; delete r.wjr;
  if (s.w.wq) { const i = s.w.wq.indexOf(r.id); if (i >= 0) s.w.wq.splice(i, 1); }
  const n = npcMake(s, f, true, { n: same ? src.n : r.n, g: r.g, by: r.by, sk: Math.round(U.clamp(!r.sk && same && src.sk != null ? src.sk : wJobLv(s, r, f, io), 1, 100)), pi: [r.id], ys: y, dy: y, io: io && f === 'solo' ? 1 : 0, st: NPC_FANM[f] ? Math.round(U.clamp(wTalR(s, r).star, 1, 99)) : null });
  npcPhase(s, n, 'rise');
  if (f === 'actor') delete r.act;
  n.jb = back ? 2 : 1;
  if (back && same && NPC_FANM[f]) { const e = r.h && r.h[r.h.length - 1]; waBack(s, n, e && s.w.T[e[2]]); } // v381: 지난 앨범이 이어진다 (walbum.js)
  if (src) { if (!NPC_FANM[f]) n.pop = Math.round(U.clamp(src.pop * m, 2, 98)); else if (src.fans && NPC_FANM[src.f]) npcSetFans(n, Math.max(1, src.fans * m)); }
  //   v341: 특기 기록이 없는 사람 (처음 세계의 업계 인물)이 같은 분야로 돌아오면 그때의 업계 실력 그대로 — 지금은 wJobIdle이 특기 기록을 요구해 닿지 않는다 (지킴만 — tpLv도)
  //   v341: 버튜버로 돌아오면 끝날 때 구독자 × 복귀 배율 그대로 (같은 이름 · 같은 채널 — 켄고 검수: 새 데뷔 값으로 처음부터였다)
  if (same && f === 'vtuber' && src.sb != null && typeof mktBNpcMe === 'function') mktBNpcMe(s, n, { subs: src.sb * m });
  const pm = !!(r.pm || x && (x.rel === '엄마' || x.rel === '아빠'));
  if (pm) n.me0 = 1;
  if (x && !x.coT) { x.job = NPC_F[f].n; x.ind = true; }
  const fol = pm || !back && (src && src.fol || kf === 2), kn = fol || !back && (src && src.kn || kf >= 1);
  if (!back && (src && src.r || kr)) n.r = src && src.r ? Math.round(src.r * WJ.rel) : kr;
  if (kn) npcKnow(n);
  if (fol) npcFollow(n, true);
  if (fol || !back) {
    //   소식 앞에 새 분야 이름이 붙는다 (npcNews — '📰 솔로 가수 ○○가 …')
    const line = !src ? '새 길에 나섰다.' : NPC_F[src.f].team ? `${src.n}에서 나와 새 출발했다.` : `${NPC_F[src.f].n} 일을 마치고 새 길에 나섰다.`;
    npcNews(s, n, 'move', line);
  }
  return n;
}
// 빈자리를 채울 때 (npcMonth 끝): 그 분야로 전직하고 싶은 사람 (WJ.q 몫 — 잘하는 사람 먼저), 아니면 복귀하는 사람 (WBK.q 몫). 없으면 null (신인)
function wJobFill(s, f) {
  if (!wOn(s) || NPC_F[f].team) return null;
  const y = calY(s), nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name]));
  if (s.w.wq && s.w.wq.length && U.chance(WJ.q)) {
    //   진짜 사람은 지금 실력으로 (켄고 검수: 바람을 낸 때의 값으로 봤다)
    const C = s.w.wq.map(id => s.w.P[id]).filter(r => r && r.wj === f && wJobIdle(r) && !milOn(s, r.id, r) /* v461 */ && (!s.people[r.id] || wJobRealOk(s.people[r.id], s) && wSeen(s, s.people[r.id], true)) && y - r.by <= WJ.f[f].a1 && !nm.has(r.n));
    if (C.length) {
      const L = C.map(r => { const e = wJobLast(s, r); return [r, e, wJobLv(s, r, f, !!e && e.io)]; }).sort((p, q) => q[2] - p[2])[0];
      return wJobNpc(s, L[0], f, L[1]);
    }
  }
  if (!U.chance(WBK.q)) return null;
  const C = (wBackC(s)[f] || []).filter(r => wJobIdle(r) && !milOn(s, r.id, r) && !nm.has(r.n));
  if (!C.length) return null;
  const r = U.pick(C), e = wJobLast(s, r);
  if (e && e.f === f && nm.has(e.n)) return null;
  return wJobNpc(s, r, f, e, true);
}
// 마지막 활동 (지난 활동 h의 끝 — 끝난 활동 기록, 팀을 떠난 멤버면 아직 활동하는 팀)
function wJobLast(s, r) {
  const e = r.h && r.h[r.h.length - 1], E = e && (s.w.T[e[2]] || npcBy(s, e[2]));
  return E ? wJobSrc(E) : null;
}
// 복귀할 사람 (한 달에 한 번 모아 둔다): { 분야: [기록] }
let WB_C = null;
function wBackC(s) {
  if (WB_C && WB_C.w === s.w && WB_C.t === s.t) return WB_C.o;
  const o = {}, y = calY(s);
  for (const id in s.w.P) {
    const r = s.w.P[id], e = r.h && r.h[r.h.length - 1];
    if (!e || r.st !== 1 || r.wj || !wLive(s, id) || milOn(s, id, r) || !wJobIdle(r) || y - e[1] < WBK.gap[0] || y - e[1] > WBK.gap[1] || wLastY(r) > e[1]) continue;
    const T = s.w.T[e[2]], E = T || npcBy(s, e[2]);
    if (!E || T && T.why !== 'out') continue;
    const f = NPC_F[E.f] && NPC_F[E.f].team ? 'solo' : E.f;
    if (kidShut(s, id, KID_F[f]) || !NPC_F[f] || NPC_F[f].team || y - r.by > (WBK.age[f] || 40) || f === 'solo' && (!wJobPt(r, f, E.f) || wJobLv(s, r, 'solo', E.f === 'idolg' || !!E.io) < WJ.f.solo.lv)) continue;
    (o[f] = o[f] || []).push(r);
  }
  WB_C = { w: s.w, t: s.t, o };
  return o;
}
// 해마다: 바람을 접는다 (WJ.wait년이 지났거나 · 다른 일을 시작했거나 · 세상을 떠났거나 · 보관함으로 갔으면)
function wJobY(s, y) {
  const q = s.w.wq;
  if (!q) return;
  for (const id of q.slice()) {
    const r = s.w.P[id];
    if (r && r.wj && milOn(s, r.id, r)) { r.wjy++; continue; } // v461: 군 복무 중에는 기다린 해로 세지 않는다
    if (r && r.wj && wJobIdle(r) && y - r.wjy <= WJ.wait) continue;
    if (r) { delete r.wj; delete r.wjy; delete r.wjf; delete r.wjr; }
    q.splice(q.indexOf(id), 1);
  }
  if (!q.length) delete s.w.wq;
}

// 업계에서 활동하던 사람이 세상을 떠나면: 혼자 하던 활동은 끝나고, 팀이면 그 멤버만 빠진다 (멤버가 아무도 안 남으면 팀도 끝난다). 소식은 관심 인물일 때만 (npcNews)
//   팀에서 빠진 멤버의 지난 활동 열쇠는 아직 활동 중인 기록 id다 (그 팀이 끝나면 끝난 활동 T에 생긴다)
function wGone(s, r, y) {
  const n = npcBy(s, r.tm), i = n && n.pi ? n.pi.indexOf(r.id) : -1;
  if (!n || i < 0) { delete r.tm; delete r.ys; return; }
  const team = !!NPC_F[n.f].team;
  //   버튜버는 캐릭터 이름이라 '활동을 마쳤다'로 (켄고 검수)
  if (n.pi.length <= 1) { npcOut(s, n, team ? `마지막 멤버 ${josa(r.n, '이가')} 세상을 떠나 활동을 마쳤다.` : n.f === 'vtuber' ? '활동을 마쳤다.' : '세상을 떠났다.', true, team, [r.id]); return; }
  (r.h = r.h || []).push([r.ys != null ? r.ys : n.by, y, n.id]);
  delete r.tm; delete r.ys;
  n.pi.splice(i, 1);
  if (n.mb && n.mb.length > i) n.mb.splice(i, 1);
  const x = `멤버 ${josa(r.n, '이가')} 세상을 떠났다.`;
  npcNews(s, n, 'die', x, true, [r.id]);
}
// ───── v293: 기록 보관함 (해마다 — wYear 끝에) ─────
// 오래된 기록을 본 저장에서 빼서 보관함(브라우저 큰 저장소의 따로 된 칸)으로 옮긴다: 세상을 떠난 지 W_ARC년이 지난 사람(진짜 사람은 빼고) · 끝난 지 W_ARC년이 지난 활동
//   v299: 돌아올 수 있는 사람만 남긴다 (wArcOk — 꿈을 접은 사람은 가르칠 만하면 트레이너 나이까지 · 아니면 떠난 지 W_ARC_Q년, 은퇴한 사람은 트레이너 나이가 지나고 마지막 일이 끝난 지 W_ARC년)
//     예전(v293~v298)에는 은퇴한 사람을 세상을 떠난 뒤에 옮겼다
//   한 해에 한 묶음: 묶음 이름은 '그해:표' (표는 만든 때로 정한 글자 — 되돌려 같은 해를 다시 굴려도 앞 흐름의 묶음을 덮지 않는다). 보관함의 열쇠는 'arc:세계 번호:묶음 이름' (game.js arcKey)
//   w.ar: 이 세계의 묶음 이름 차례 · w.aq: 아직 보관함에 다 쓰지 못한 묶음 (본 저장에 함께 있다 — 보관함에 다 쓴 다음 저장 때 뺀다, game.js save · arcPrune)
//   보관함을 못 쓰는 곳(예전 저장 칸 · 시험용 서버)에서는 w.aq에 그대로 있어 본 저장과 함께 남는다 (잃지 않는다)
//   옮긴 기록을 가리키는 열쇠(지난 활동 h의 열쇠 · 끝난 활동의 멤버 pi)는 그대로 둔다. 찾을 때는 본 저장 → 보관함 차례로 본다 (검색 창은 14-3)
const W_ARC = 10;
// v299: 돌아올 수 있는 사람만 본 저장에 남긴다 (14-2 끝 — 사용자 "ㅇㅋ 299 시작". 세계-설계.md 8-2 v299). 보관함에 간 사람도 기록은 그대로다
//   꿈을 접은 사람: 가르칠 만한 사람(wTeach — 학원 강사 포함)은 트레이너가 될 수 있는 나이까지, 나머지는 떠난 지 W_ARC_Q년 (예전 10년 — 그동안은 작은 기획사 트레이너로 뽑힐 수 있다, tpTrFind)
//   은퇴한 사람(가수 · 트레이너): 트레이너가 될 수 있는 나이(TP.tra[1])가 지나고 마지막 일이 끝난 지 W_ARC년이면 (예전에는 세상을 떠난 뒤에)
const W_ARC_Q = 3;
let W_TK = 0;
function wArcOk(s, r, y) {
  // v300: 학교 선생님으로 일하는 사람은 남는다 (school.js — 세상을 떠난 선생님은 그 학교가 3월에 일을 끝낸다)
  if (r.sct) return false;
  if (r.st !== 2 && shHolder(s, r.id)) return false; // v489: 회사의 주주 (shares.js)
  if (r.st !== 2 && (s.w.fl || []).includes(r.id)) return false; // v449: 관심 인물 (search.js)
  //   v410: 교직 과정 · 교육대학원 · 임용 준비 (teacher.js tcLicY가 해마다 정리한다)
  if (r.lc && r.st !== 2 && r.st !== 4) return false;
  //   v414: 플레이어의 옛 제자도 (tcalum.js)
  if (tcAlOn(s, r.id)) return false;
  //   v316: 음악 쪽 스태프로 일하는 사람도 남는다
  if (r.sj) return false;
  //   v323: 버츄얼 소속사 명단에 있는 사람도 (켄고 검수)
  if (r.va) return false;
  if (r.st !== 2 && plCtKept(s, r.id)) return false; // v522: 국제 콩쿠르 입상자 (playerev.js)
  //   v340: 채널을 하고 있는 개인 크리에이터도
  if (r.yc) return false;
  //   v324: 자리를 맡고 있는 사람도 (매니저 · 기획사 대표 · 회장)
  if (r.ps) return false;
  //   v333: 업계 작품에 무명으로 출연 중인 사람도 공개할 때까지 (market.js mktVCast)
  if (r.vc) return false;
  if (r.st === 2) return r.dy <= y - W_ARC;
  if (r.st === 4) return wLastY(r) <= y - W_ARC; // v399: 업계를 떠난 사람 (돌아오지 않는다)
  if (r.nb && r.st === 3 && nbIn(s, r.by)) return false; // v447: 플레이어 또래의 평범한 어른 (rel.js nbYear)
  if (r.st === 3) return r.ly <= y - W_ARC_Q && !wTeach(s, r, y);
  //   일이 없는 전 트레이너(기획사가 문을 닫거나 내가 맡아 일이 끝나 st 없이 지난 트레이너 일만 있는 사람)도 같은 규칙 (켄고 검수)
  //   특기를 모르는 사람(처음 세계의 업계 인물 · 다른 분야)은 트레이너가 될 수 없어 나이와 상관없이 (켄고 검수)
  if (r.st === 1 || !r.st && !r.tm && !r.ag && r.th && r.th.length) return (y - r.by > TP.tra[1] || !r.sk) && wLastY(r) <= y - W_ARC;
  return false;
}
// 마지막으로 일이 끝난 해 — 활동(h) · 트레이너(th) · 꿈을 접은 해(ly) 가운데 늦은 해
function wLastY(r) { let v = r.ly || 0; for (const H of [r.h, r.th, r.vh, r.ych]) if (H && H.length) v = Math.max(v, H[H.length - 1][1] || 0); return v; }
function wArc(s, y) {
  if (typeof nbYear === 'function') nbYear(s); // v447
  const w = s.w, P = {}, T = {};
  let n = 0;
  // v294: 꿈을 접고 풀을 떠난 지(st 3 · ly) 10년 지난 사람도 (업계에 들어온 적이 없다 — 돌아올 수 있는 사람은 14-2 끝에 정한다)
  // v298: 가르칠 만한 사람(wTeach — 학원 강사로 일하는 사람도)은 트레이너가 될 수 있는 나이까지 남는다 (사용자 2026-12-07: "v298에서 넓히기")
  // v299: 돌아올 수 있는 사람만 남긴다 (wArcOk — 꿈을 접은 사람 W_ARC_Q년 · 은퇴한 사람은 트레이너 나이가 지난 뒤)
  for (const id in w.P) { const r = w.P[id]; if (wArcOk(s, r, y) && !s.people[id]) { P[id] = r; n++; } }
  for (const id in w.T) if (w.T[id].y1 <= y - W_ARC) { T[id] = w.T[id]; n++; }
  //   v410: 옮긴 활동의 분야는 남아 있는 사람의 지난 활동 (넷째 칸)에 적어 둔다 — 업계 경력 (teacher.js tcInd)
  for (const id in w.P) if (!P[id]) for (const e of w.P[id].h || []) if (T[e[2]] && !e[3]) e[3] = T[e[2]].f;
  if (!n) return null;
  //   표: 만든 때(36진수) '.' 차례 — 정리(game.js arcGc)가 만든 때를 읽는다. 묶음에 먼저 넣고 나서 본 기록에서 뺀다 (중간에 멈춰도 기록이 어디에도 없게 되지 않게 — 켄고 검수)
  const k = y + ':' + Date.now().toString(36) + '.' + (++W_TK).toString(36);
  if (!Array.isArray(w.ar)) w.ar = [];
  if (!w.aq || typeof w.aq !== 'object') w.aq = {};
  w.aq[k] = { v: 1, y, P, T };
  w.ar.push(k);
  for (const id in P) delete w.P[id];
  for (const id in T) delete w.T[id];
  return k;
}
// 예전 저장 (v289까지 — 세계가 없다): 불러올 때 세계를 만들고 업계 기록마다 그 사람들을 둔다 (팀은 멤버 이름 그대로 — 없으면 짓는다)
//   활동을 시작한 해: 팀은 결성한 해, 한 사람은 시기로 어림한다 (신인 0 · 떠오름 3 · 전성기 7 · 내리막 12 · 쉬는 중 5년 전 — npcMake와 같은 눈금)
function wFix(s) {
  if (!npcOn(s)) return;
  wEnsure(s);
  const y = calY(s);
  //   기록마다 그 기록 id로 정한 난수로 만든다 (처음 연 뒤 저장하기 전에 다시 열어도 같은 멤버 나이 · 성별 — 켄고 검수)
  for (const n of s.npc.L) if (NPC_F[n.f] && (!n.pi || !n.pi.length || n.pi.some(id => !s.w.P[id]))) npcSeeded(n.id + ':w', () => wPpl(s, n, n.pi, NPC_F[n.f].team ? n.by : y - ({ rookie: 0, rise: 3, mid: 7, peak: 7, peak2: 12, fall: 12, rest: 5 }[n.ph] || 0)));
}
// 세계의 크기 (봇 · 시험에서 본다): 사람 수(지금 활동 · 은퇴 · 세상을 떠남) · 끝난 활동 수 · 기록마다 글자 수
function wStat(s) {
  const w = wOn(s) ? s.w : null, P = w ? Object.values(w.P) : [], j = o => o ? JSON.stringify(o).length : 0;
  return { P: P.length, act: P.filter(r => r.tm).length, ret: P.filter(r => r.st === 1).length, dead: P.filter(r => r.st === 2).length, gu: P.filter(r => r.st === 3).length, tr: P.filter(r => r.ag).length, T: w ? Object.keys(w.T).length : 0, ar: w && w.ar ? w.ar.length : 0, aq: w && w.aq ? Object.keys(w.aq).length : 0, bAq: j(w && w.aq), people: Object.keys(s.people).length, npc: npcOn(s) ? s.npc.L.length : 0, tp: tpOn(s) ? s.tp.L.length : 0, bW: j(w), bNpc: j(s.npc), bTp: j(s.tp), bPeople: j(s.people), bAll: j(s),
    // v300: 다른 꿈을 가진 아이 · 학교 · 학교 선생님 (school.js)
    od: tpOn(s) ? s.tp.L.filter(r => TP_OD[r.k]).length : 0, sc: w && w.S ? Object.keys(w.S).length : 0, tch: P.filter(r => r.sct).length,
    // v301: 지금 특목고 · 특성화고 학생 (1~3학년 — 풀 · 세계의 기록 · 진짜 사람, 한 사람에 한 번)
    stu: w && w.S && typeof schStuN === 'function' ? schStuN(s) : 0 };
}
