'use strict';
// ───── 업계 인물 (12단계 12-2) ─────
// 분야마다 이름 있는 인물(팀)을 8~12명 둔다. 내가 아무것도 안 해도 매달 스스로 움직인다 (컴백 · 출연 · 이적 · 열애설 · 논란 · 공백 · 은퇴, 빈자리는 신인)
// 명단 · 순위표는 화면에 두지 않는다. 내가 알게 된 인물만 인간관계 창의 '⭐ 업계 인물' 탭(ui.js pplNpcHTML)에 나오고, 거기서 '☆ 관심 인물'로 고른 인물의 근황만 요약 창 '📰 소식'에 가끔 나온다
// 라이벌 · 가까운 동료 · 데뷔 동기는 저절로 관심 인물이 된다. 내 활동 분야의 인물은 먼저 다가온다 (협업 제안 · 같은 시기 경쟁 · 응원 · 디스)
// 가벼운 기록(s.npc.L)으로만 둔다. 한 명에 100~230바이트쯤이다 (v283: 업계 가수가 늘어 업계 인물 기록이 1만 5천 → 3만 5천 바이트쯤 — 세이브 전체는 30만 바이트쯤)
// 기록: { id, f: 분야, n: 이름, g: 성별(팀은 ''), by: 태어난 해(팀은 결성한 해), sk: 실력, pop: 인기 0~100, ps: 성격, ph: 시기, pt: 그 시기가 된 달, ag: 소속,
//         fol: 관심 인물, kn: 내가 아는 인물, r: 나와의 사이 -100~100, rk: 'rival' · 'pal' · 'dongi', nt: 마지막으로 소식에 나온 달 }
// v283: 업계 가수(아이돌 그룹 · 솔로 가수 · 밴드)를 크게 늘리고 컴백도 잦게 — 사용자: "업계 인물 자체를 한 시기에 평균적으로 한 5~6팀씩 컴백할 정도로 확 늘려버릴 수는 없음? 어차피 밴드 아이돌 솔로 다 같이 경쟁할 거 아냐" · "컴백도 늘리고 실제 팀도 한 25%씩 늘려줘" · (세계에 있는 가수만으로 겨루자 음악방송 1위가 다섯 배 흔해지자) "크게 늘려"
//   인원(cnt): 아이돌 그룹 12 → 56 · 솔로 가수 10 → 30 · 밴드 9 → 26. 다른 분야는 그대로다. 예전 저장은 처음 달을 넘길 때 모자란 만큼 채운다 (npcFill3 — 관심 인물로는 넣지 않는다)
//   act: 한 달에 컴백할 확률 (성실파 1.5배 · 조용한 사람 0.6배 — npcCb). 없는 분야는 예전 값(NPC_ACT 0.07). 아이돌 그룹은 넉 달에 한 번쯤, 솔로 가수 · 밴드는 다섯 달에 한 번쯤 컴백한다
//     봇에서 잰 것 (v282 → v283): 같은 시기(그달 · 지난달) 활동 — 아이돌 그룹 1.55 → 24.2팀 · 솔로 가수 1.30 → 9.9팀 · 밴드 1.17 → 9.0팀 (합쳐 4.0 → 43.1팀). 음악방송 1위를 예전만큼 드물게 하려면 이만큼 있어야 했다 (39팀이면 아이돌 인생 평균 1위 50번 · 112팀에 다섯 달마다 컴백하면 13.6번 · 지금 8.9번 — v282 9.6번)
//   컴백이 잦아진 만큼 히트 확률은 줄이고(npcCb — NPC_ACT / act배), 평범한 컴백 소식도 그만큼 가끔만 알린다 (관심 인물 한 명의 컴백 소식 수가 예전과 같게). 팬 수 · 인기는 아래 NPC_FAN에
//   n.fans: 쌓인 팬 수 (업계 가수만 — 인기 n.pop은 여기서 나온다). 곡 기록 n.rl: { t 낸 달, w 그달 몇째 주(0~3), pw 음원 차트 화력, sp · sd 음악방송에서 치는 대중 청취 · 팬덤 화력, pu 곡의 힘 }. n.cb: 이달 컴백을 미리 정해 둔 것 (npcPre — 그달 npcMonth가 쓰고 지운다)
//   s.npc: c3 · c4 예전 저장의 인원을 채웠나 (c4 — 크게 늘린 뒤) · mt 업계 인물의 한 달을 마친 달 · pt 이달 컴백을 미리 정한 달
const NPC_ACT = 0.07;
const NPC_F = {
  idolg: { n: '아이돌 그룹', ic: '💫', trk: ['idol'], cnt: 56, act: 0.26, team: true, rel: ['새 미니 앨범으로 컴백했다', '정규 앨범을 냈다', '새 싱글로 돌아왔다'], hit: '새 앨범이 크게 흥행했다', clash: '컴백했다', pre: '컴백한다', mine: '우리 앨범', rq: 'idol_cbres' },
  solo: { n: '솔로 가수', ic: '🎤', trk: ['solo'], cnt: 30, act: 0.19, rel: ['신곡을 냈다', '새 앨범을 냈다'], hit: '신곡이 차트 상위권에 올랐다', clash: '신곡을 냈다', pre: '신곡을 낸다', mine: '내 신곡', rq: 'solo_relres' },
  band: { n: '밴드', ic: '🎸', trk: ['band', 'player'], cnt: 26, act: 0.2, team: true, rel: ['새 앨범을 냈다', '단독 공연을 열었다', '페스티벌 무대에 섰다'], hit: '공연이 전석 매진됐다', clash: '새 앨범을 냈다', pre: '새 앨범을 낸다', mine: '우리 새 곡', rq: 'band_relres' },
  actor: { n: '배우', ic: '🎬', trk: ['actor'], cnt: 12, rel: ['새 드라마에 캐스팅됐다', '새 영화 촬영에 들어갔다', '새 작품으로 돌아왔다'], hit: '출연작이 크게 흥행했다', clash: '같은 시기에 작품이 공개됐다' },
  variety: { n: '예능인', ic: '😆', trk: ['variety'], cnt: 9, rel: ['새 예능의 고정 출연자가 됐다', '새 프로그램 MC를 맡았다'], hit: '맡은 프로그램이 화제가 됐다', clash: '같은 시간대 프로그램에 나온다' },
  vtuber: { n: '버튜버', ic: '🖥️', trk: ['vidol', 'youtube'], cnt: 10, rel: ['기념 방송을 했다', '새 의상을 공개했다', '3D 라이브를 했다'], hit: '방송 클립이 크게 퍼졌다', clash: '같은 시간에 큰 방송을 잡았다' },
  model: { n: '모델', ic: '👠', trk: ['model'], cnt: 8, rel: ['패션위크 런웨이에 섰다', '잡지 표지를 찍었다', '브랜드 모델이 됐다'], hit: '화보가 화제가 됐다', clash: '같은 쇼에 선다' },
  voice: { n: '성우', ic: '🎙️', trk: ['voice'], cnt: 8, rel: ['새 애니메이션의 주연을 맡았다', '게임 캐릭터 목소리를 맡았다'], hit: '맡은 캐릭터가 큰 인기를 얻었다', clash: '같은 작품 오디션을 봤다' },
  webtoon: { n: '웹툰 작가', ic: '🖌️', trk: ['webtoon', 'illust'], cnt: 8, rel: ['새 연재를 시작했다', '연재작을 완결했다'], hit: '연재작이 요일 1위에 올랐다', clash: '같은 요일에 새 연재를 시작했다' },
  webnovel: { n: '웹소설 작가', ic: '📖', trk: ['webnovel'], cnt: 8, rel: ['새 연재를 시작했다', '연재작을 완결했다'], hit: '연재작이 플랫폼 1위에 올랐다', clash: '같은 날 새 연재를 시작했다' },
};
const NPC_FIDS = Object.keys(NPC_F);
// 성격: 야심(경쟁 · 디스) · 성실(꾸준히 활동) · 사고뭉치(논란 · 열애설) · 다정(응원 · 협업) · 조용함(공백)
const NPC_PS = { amb: '야심가', dil: '성실파', trb: '사고뭉치', kind: '다정한 사람', shy: '조용한 사람' };
const NPC_PH = { rookie: '신인', rise: '떠오르는 중', peak: '전성기', fall: '내리막', rest: '쉬는 중' };
// v285: 업계 인물의 소속사는 게임 속 실제 회사(data.js AGENCIES — 그 분야의 한국 회사)다 — (업계 인물 소속 이름을 실제 기획사 목록으로 맞출까 묻자) 사용자: "진짜 목록으로 맞춘다"
//   분야 → 회사 종류(NPC_AGK): 아이돌 그룹 · 솔로 가수 · 밴드는 음악 기획사, 배우 · 예능인 · 성우는 배우 매니지먼트, 버튜버는 버츄얼 아이돌 기획사, 모델은 모델 에이전시. 웹툰 · 웹소설 작가는 소속이 없다('')
//   넷에 하나는 예전처럼 '소속 없음'이다. 연습생 풀에서 데뷔한 아이돌 그룹 · 솔로 가수는 데려간 기획사 소속이다 (tpDebut)
//   NPC_AG0: v284까지 지어 붙이던 이름. 예전 저장은 불러올 때 같은 분야의 실제 회사로 바꾼다 (npcAgFix — game.js migrate, 회사 이름을 그 저장의 것으로 맞춘 뒤)
//   그 밖에도 이 저장에 없는 회사 이름(아주 예전 저장에서 회사 이름을 맞추기 전에 채운 업계 인물 — game.js npcFill3)이면 같이 바꾼다 (켄고 검수)
const NPC_AG0 = ['루멘 엔터', '하늘소리', '블루도어', '스튜디오 온', '모노리스', '페이퍼문'];
const NPC_AGK = { idolg: 'music', solo: 'music', band: 'music', actor: 'actor', variety: 'actor', voice: 'actor', vtuber: 'vtuber', model: 'model' };
function npcAgs(f) { const k = NPC_AGK[f]; return k ? AGENCIES.filter(a => a.kind === k && a.mkt === 'kr') : []; }
// 새 소속: not(지금 소속)이 아닌 곳. 지금 소속이 없으면 회사로 옮긴다. 내가 대표로 있는 회사(tpMine)로는 들어오지 않는다
function npcAgPick(s, f, not) { const A = npcAgs(f).filter(a => a.n !== not && !tpMine(s, a)); if (!A.length) return npcAgs(f).length ? '소속 없음' : ''; return not !== '소속 없음' && U.chance(0.25) ? '소속 없음' : U.pick(A).n; }
function npcAgFix(s) {
  if (!npcOn(s)) return;
  for (const n of s.npc.L) if (n.ag && n.ag !== '소속 없음' && !npcAgs(n.f).some(a => a.n === n.ag)) n.ag = npcAgPick(s, n.f, '소속 없음');
}
function npcOn(s) { return !!(s.npc && s.npc.L); }
function npcList(s, f) { return npcOn(s) ? s.npc.L.filter(n => !f || n.f === f) : []; }
function npcBy(s, id) { return npcOn(s) ? s.npc.L.find(n => n.id === id) : null; }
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
  const ph = rookie ? 'rookie' : U.wpick(['rookie', 'rise', 'peak', 'fall'], x => ({ rookie: 2, rise: 3, peak: 3, fall: 2 })[x]);
  const sk = o && o.sk != null ? o.sk : Math.round(U.clamp(U.normal(rookie ? 48 : 58, 14), 20, 96));
  const base = { rookie: 12, rise: 38, peak: 68, fall: 45 }[ph];
  const yrs = { rookie: 0, rise: 3, peak: 7, fall: 12 }[ph] + U.int(0, 3);
  const n = { id: 'n' + U.uid(), f, n: nm.n, g: nm.g, by: o && o.by ? o.by : F.team ? y - yrs : y - yrs - U.int(18, 26), sk, pop: Math.round(U.clamp(base + (sk - 55) * 0.5 + U.normal(0, 8), 2, 98)), ps: U.pick(Object.keys(NPC_PS)), ph, pt: s.t, ag: o && o.ag != null ? o.ag : npcAgPick(s, f), r: 0 };
  if (o && o.mb) n.mb = o.mb;
  // v286: 기획사 연습생에서 데뷔한 솔로 가수 (레이블이 영입할 때 '아이돌로 활동하던 가수'로 본다 — label.js)
  if (o && o.io) n.io = 1;
  // v290: 그 사람(팀은 멤버들)을 세계에 둔다 (n.pi — 팀은 멤버 이름 n.mb와 같은 차례). 풀에서 데뷔했거나 내 회사에서 돌아온 사람이면 그 사람들 (o.pi)
  //   활동을 시작한 해: 신인은 올해 (팀의 결성한 해는 0~3년 앞일 수 있다 — 켄고 검수), 팀은 결성한 해, 한 사람은 데뷔한 해 (내 회사 · 레이블에서 돌아온 사람은 돌아온 해 — o.ys)
  wPpl(s, n, o && o.pi, o && o.ys != null ? o.ys : rookie ? y : F.team ? n.by : y - yrs);
  // v283: 업계 가수는 지금까지 활동해 온 것처럼 팬을 쌓아서 시작한다 (인기는 그 팬 수에서 나온다)
  if (NPC_FANM[f]) npcCareer(n, rookie ? 0 : yrs);
  s.npc.L.push(n);
  return n;
}
// v283: 새 신인이 세계에 들어오는 곳은 여기 하나다 (빈자리 채우기 · 데뷔 동기)
// v285: 아이돌 그룹 · 솔로 가수 · 밴드의 신인은 세계에 늘 있는 연습생 · 지망생이 데뷔한다 (tpDebut). 데뷔할 만한 사람이 없으면 null — 그달 데뷔를 미룬다 (그 자리에서 만들지 않는다). 다른 분야는 예전처럼 새로 만든다
function npcDebut(s, f) { return TP_DEB[f] ? tpDebut(s, f) : npcMake(s, f, true); }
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
  for (const f of NPC_FIDS) if (NPC_F[f].act) for (let i = npcList(s, f).length; i < NPC_F[f].cnt; i++) {
    const n = npcMake(s, f, false), a = NPC_F[f].act, k = U.chance(a) ? 0 : U.chance(a) ? 1 : -1;
    // 이미 활동하던 가수이니 이달 · 지난달에 낸 곡도 있다 (그 사이 컴백할 확률대로). 없으면 이어 하는 첫 달의 음악방송 · 차트에 상대가 모자라 1위가 쉬워진다
    //   저장된 달(s.t)은 업계 인물의 그달이 이미 끝난 달이다 (game.js tick — 달을 올린 뒤 npcMonth). 그래서 이달 곡도 '이미 낸 곡'이다
    if (k >= 0 && n.ph !== 'rest' && typeof chartPub === 'function') n.rl = Object.assign({ t: s.t - k, w: U.int(0, 3) }, npcSong(n, false));
  }
}
// 소식: 관심 인물만, 한 달에 두 줄까지, 같은 인물은 석 달에 한 번 (big이면 늘 나온다)
function npcNews(s, n, x, big, poss) {
  if (!n.fol) return;
  if (s.npc.nm !== s.t) { s.npc.nm = s.t; s.npc.nc = 0; }
  if (!big && (s.npc.nc >= 2 || (n.nt != null && s.t - n.nt < 3))) return;
  s.npc.nc++; n.nt = s.t;
  // poss: "누구의 신곡이 …"처럼 주어가 따로 있는 문장
  addLog(s, `📰 ${NPC_F[n.f].n} ${poss ? n.n + '의' : josa(n.n, '이가')} ${x}`, 'news');
}
function npcPhase(s, n, ph) { n.ph = ph; n.pt = s.t; }
function npcMoveLine(n) { return n.f === 'webtoon' || n.f === 'webnovel' ? '연재 플랫폼을 옮겼다.' : '소속사를 옮겼다.'; }
// v283: 컴백을 굴린다 — 컴백하면 { t 그달, hit 히트인가, rl 낸 곡(업계 가수만) }, 아니면 null
//   분야마다 컴백 확률이 따로 있다 (NPC_F의 act — 성실파는 자주, 조용한 사람은 드물게). 예전보다 잦아진 만큼(kf) 히트 확률을 줄인다 (한 달에 나오는 히트 수가 예전과 같게)
//   rl: 곡을 낸 달과 그 곡의 화력(v223 — 내 곡 순위 · 맞대결에 쓴다) · w 그달 몇째 주에 냈나(0~3) · sp · sd 음악방송에서 겨룰 때 쓰는 대중 청취 · 팬덤 화력 (npcSong — music.js showNpcVal)
function npcCb(s, n) {
  const a0 = NPC_F[n.f].act || NPC_ACT;
  if (!U.chance(a0 * (n.ps === 'dil' ? 1.5 : n.ps === 'shy' ? 0.6 : 1))) return null;
  const hit = U.chance((0.1 + n.sk / 400) * NPC_ACT / a0);
  return { t: s.t, hit: hit ? 1 : 0, rl: NPC_FANM[n.f] && typeof chartPub === 'function' ? Object.assign({ t: s.t, w: U.int(0, 3) }, npcSong(n, hit)) : null };
}
// v283: 이달에 컴백할 업계 가수를 미리 정해 둔다 (n.cb). music.js showSlots가 이달의 음악방송 판을 처음 만들 때 부른다
//   달을 넘기는 도중에 나오는 곡(내 회사 곡)은 업계 인물의 한 달(npcMonth)보다 먼저 음악방송 첫 주를 치른다. 그때 이달 컴백하는 가수가 판에 없으면 지난달 가수하고만 겨뤄서 1위가 쉬워진다 (봇: 회사 아이돌의 첫 주 1위가 다른 주보다 두 배 가까이 더 늘었다)
//   npcMonth는 여기서 정한 대로 따른다 (다시 굴리지 않는다 — s.npc.pt). 음원 차트에서 내 곡을 밀어내는 것(npcChartAbove — n.rl)은 예전처럼 npcMonth 뒤부터다
function npcPre(s) {
  if (!npcOn(s) || s.npc.mt === s.t || s.npc.pt === s.t) return;
  s.npc.pt = s.t;
  for (const n of s.npc.L) if (NPC_FANM[n.f] && n.ph !== 'rest') { const c = npcCb(s, n); if (c) n.cb = c; else delete n.cb; }
}
// 한 달: 인물마다 스스로 움직인다
function npcMonth(s) {
  if (!npcOn(s)) npcInit(s);
  npcFill3(s);
  const L = s.npc.L;
  for (const n of L.slice()) {
    const F = NPC_F[n.f], yrs = (s.t - n.pt) / 12, ps = n.ps;
    // v283: 쉬는 동안에는 업계 가수의 팬이 달마다 조금씩 빠진다
    if (n.ph === 'rest' && npcMus(n)) npcSetFans(n, npcFans(n) * (1 - NPC_FAN.ch.rest));
    // 시기가 넘어간다: 신인 → 떠오름 → 전성기 → 내리막 → 은퇴. 실력이 좋으면 전성기가 길다
    if (n.ph === 'rest') { if (U.chance(0.12)) { npcPhase(s, n, n.ph0 || 'rise'); npcNews(s, n, '활동을 다시 시작했다.'); } continue; }
    if (n.ph === 'rookie' && yrs > 1 && U.chance(0.06)) { if (n.sk + U.normal(0, 12) >= 45) npcPhase(s, n, 'rise'); else npcPhase(s, n, 'fall'); }
    else if (n.ph === 'rise' && yrs > 2 && U.chance(0.04)) npcPhase(s, n, n.sk + U.normal(0, 12) >= 50 ? 'peak' : 'fall');
    else if (n.ph === 'peak' && yrs > 3 && U.chance(0.008 + Math.max(0, 80 - n.sk) / 4000)) { npcPhase(s, n, 'fall'); npcNews(s, n, '예전만큼 이름이 들리지 않는다.'); }
    // 인기가 시기를 따라 움직인다
    // v283: 업계 가수는 인기를 끌어당기지 않는다 — 팬 수가 한 일만큼 쌓이고(컴백 때 npcSongFans), 내리막에는 달마다 빠진다. 인기는 팬 수에서 나온다
    if (npcMus(n)) { if (NPC_FAN.ch[n.ph]) npcSetFans(n, npcFans(n) * (1 - NPC_FAN.ch[n.ph])); else npcFans(n); }
    else {
      const tgt = { rookie: 14 + n.sk * 0.15, rise: 30 + n.sk * 0.35, peak: 45 + n.sk * 0.5, fall: 18 + n.sk * 0.2 }[n.ph];
      n.pop = U.clamp(n.pop + (tgt - n.pop) * 0.03 + U.normal(0, 0.6), 1, 99);
    }
    // 은퇴 · 해체: 내리막이 길어지고 인기가 떨어지면. 빈자리는 신인이 채운다
    // v283: 이달 컴백이 미리 정해진 가수(pre)는 이달에는 은퇴 · 해체하지 않는다 (음악방송 판에 이미 올라 있다)
    const due = s.npc.pt === s.t && !!NPC_FANM[n.f], pre = due && n.cb && n.cb.t === s.t ? n.cb : null;
    if ('cb' in n) delete n.cb;
    if (n.ph === 'fall' && yrs > 1 && !pre && !(n.hitT > s.t - 18) && U.chance(n.pop < 35 ? 0.04 : 0.02)) { /* v224: 히트를 낸 지 1년 반이 안 됐으면 은퇴 · 해체하지 않는다 */ npcOut(s, n, F.team ? '해체를 발표했다.' : '은퇴를 발표했다.'); continue; }
    // 활동: 성실파는 자주, 조용한 사람은 드물게
    // v283: 컴백은 npcCb가 굴린다 (이달 것을 미리 정해 뒀으면 그대로 — npcPre). 컴백이 잦아진 분야는 평범한 컴백의 인기 오름폭도 그만큼 줄인다 (한 달에 오르는 인기가 예전과 같게)
    const cb = due ? pre : npcCb(s, n);
    if (cb) {
      const hit = !!cb.hit;
      if (hit) n.hitT = s.t;
      if (cb.rl) n.rl = cb.rl;
      if (cb.rl && cb.rl.pu != null) npcSongFans(n, cb.rl.pu);
      else n.pop = U.clamp(n.pop + (hit ? U.fl(3, 7) : U.fl(0, 2) * NPC_ACT / (F.act || NPC_ACT)), 1, 99);
      // v283: 컴백이 잦아진 만큼 평범한 컴백 소식은 가끔만 알린다 (관심 인물 한 명의 컴백 소식 수가 예전과 같게 — 히트는 늘 알린다)
      if (hit || U.chance(NPC_ACT / (F.act || NPC_ACT))) npcNews(s, n, hit ? F.hit + '.' : U.pick(F.rel) + '.', false, hit);
    } else if (U.chance(ps === 'trb' ? 0.012 : 0.003)) {
      const bad = U.chance(ps === 'trb' ? 0.6 : 0.35);
      npcPopAdd(n, bad ? -U.fl(4, 10) : U.fl(-2, 2));
      npcNews(s, n, bad ? U.pick(['논란에 휩싸였다.', '구설에 올라 사과문을 냈다.']) : (F.team ? '멤버 한 명의 열애설이 났다.' : '열애설이 났다.'), bad);
      if (bad && U.chance(0.4)) { n.ph0 = n.ph; npcPhase(s, n, 'rest'); }
    } else if (n.ag !== '' && U.chance(ps === 'amb' ? 0.006 : 0.003)) { n.ag = npcAgPick(s, n.f, n.ag); npcNews(s, n, npcMoveLine(n)); }
    else if (U.chance(ps === 'shy' ? 0.008 : 0.002)) { n.ph0 = n.ph; npcPhase(s, n, 'rest'); npcNews(s, n, '당분간 활동을 쉰다고 밝혔다.'); }
  }
  // 분야마다 인원을 채운다 (신인 데뷔)
  // v283: 업계 가수는 인원이 많아 떠나는 팀도 잦다 — 빈자리마다 따로 굴려서 채운다 (다른 분야는 예전처럼 한 달에 한 명까지)
  for (const f of NPC_FIDS) { const need = NPC_F[f].cnt - npcList(s, f).length; for (let i = 0; i < (NPC_F[f].act ? need : Math.min(1, need)); i++) if (U.chance(0.3)) npcDebut(s, f); }
  // v283: 이달의 컴백까지 정해졌다 (음악방송 판이 먼저 만들어진 달에는 npcPre가 정해 둔 대로, 아니면 위에서 npcCb가 굴린 대로)
  s.npc.mt = s.t;
  npcDebutMates(s);
  npcClashTick(s);
  npcApproach(s);
}
// v292: die — 세상을 떠나 끝나는 활동 (세계의 나이 듦 — wGone): 끝난 활동은 'die'로, '업계를 떠났다' 줄 대신 소식 한 줄. 라이벌 · 가까운 사이면 관심을 꺼도 사이 말과 함께 (켄고 검수)
//   poss — 소식 문장에 주어가 따로 있을 때 (npcNews)
function npcOut(s, n, line, die, poss) {
  // v232: 라이벌로 지낸 기간에 맞춰 말한다 (n.rkT: 그 사이가 된 달. 예전 저장에는 없다). 1년 안 · 4년 안 · 그보다 오래
  const ry = n.rkT != null ? (s.t - n.rkT) / 12 : null, rv = ry == null ? ' 서로 겨루던 상대였다.' : ry < 1 ? ' 얼마 전 맞붙었던 상대였다.' : ry < 4 ? ' 한동안 겨뤄 온 상대였다.' : ' 오래 겨뤄 온 상대였다.';
  if (die && n.rk) addLog(s, `${NPC_F[n.f].ic} ${poss ? n.n + '의' : josa(n.n, '이가')} ${line}${n.rk === 'rival' ? rv : ' 가깝게 지내던 사이였다.'}`, 'news');
  else npcNews(s, n, line, true, poss);
  if (die) { s.npc.L.splice(s.npc.L.indexOf(n), 1); wEnd(s, n, 'die'); return; }
  if (n.rk || n.fol) addLog(s, `${NPC_F[n.f].ic} ${josa(n.n, '이가')} 업계를 떠났다.${n.rk === 'rival' ? rv : n.rk ? ' 가깝게 지내던 사이였다.' : ''}`, 'news');
  s.npc.L.splice(s.npc.L.indexOf(n), 1);
  // v290: 지우지 않고 세계의 끝난 활동으로 남긴다. 그 사람(멤버)들은 은퇴한 사람으로 세계에 남는다
  wEnd(s, n, 'out');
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
    const R = npcList(s, f).filter(n => n.ph === 'rookie' && s.t - n.pt <= 18);
    while (R.length < 2) { const n = npcDebut(s, f); if (!n) break; R.push(n); }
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
function npcNear(s, f) { const me0 = s.fame || 0; return npcList(s, f).filter(n => n.ph !== 'rest' && Math.abs(n.pop - me0) <= 28); }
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
  const rq = npcRq(s, n.f), soon = s.queue.find(q => q.id === rq && (q.at === s.t + 1 || q.at === s.t));
  if (!rq || !soon) return;
  s.npc.cw = null; npcKnow(n);
  if (queueEv(s, 'npc_clash', 0, { id: n.id, pre: soon.at === s.t ? 2 : 1 }) && soon.at === s.t) s.queue.unshift(s.queue.pop());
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
//   봇에서 잰 분포 (아이돌 그룹, 석 달마다 본 것): 팬 가운데 4.2만 · 위 25%가 24만 · 위 10%가 75만 · 위 3%가 133만. 시기별 가운데: 신인 1.3만 · 떠오름 4.2만 · 전성기 42만 · 내리막 2.4만. 19만(내 중형 그룹쯤)을 넘는 팀 28% · 94만(내 대형 그룹쯤)을 넘는 팀 6% — 56팀이라 같은 때 큰 팀이 서너 팀 있다
const NPC_FANM = { idolg: 1, solo: 0.5, band: 0.3 };
const NPC_FAN = { a: 3.6, a0: 3.3, f0: 8000, g: 0.114, star: 45, q: { rookie: 0, rise: 3, peak: 6, fall: -6 }, ch: { fall: 0.03, rest: 0.02 } };
function npcMus(n) { return !!NPC_FANM[n.f]; }
function npcPopOf(fans, f) { return U.clamp((Math.log10(Math.max(1, fans) / (NPC_FANM[f] || 1)) - NPC_FAN.a) / 0.03, 1, 99); }
// 예전 저장의 업계 가수(n.fans 없음)는 불러올 때(game.js migrate — 한꺼번에) 또는 처음 쓸 때 v282까지의 팬 수(10^(3.3 + 인기 × 0.03) × 분야 비율 — a0)를 그대로 이어받고, 인기는 그 팬 수에서 다시 낸다 (누가 큰 팀이었는지가 바뀌지 않게)
//   v282의 인기를 새 식(a 3.6)에 그대로 넣으면 팬이 두 배가 되어, 이어 하는 저장의 원래 가수들이 새로 들어온 가수보다 세 배쯤 크게 시작했다 (켄고 검수)
function npcFans(n) { if (!(n.fans > 0)) npcSetFans(n, Math.pow(10, NPC_FAN.a0 + n.pop * 0.03) * (NPC_FANM[n.f] || 1)); return n.fans; }
function npcSetFans(n, v) { n.fans = Math.max(Math.round(300 * NPC_FANM[n.f]), Math.round(v)); n.pop = npcPopOf(n.fans, n.f); }
// 인기를 d만큼 올리거나 내린다: 업계 가수는 그만큼 팬 수를 바꾼다 (인기 1 = 팬 1.07배)
function npcPopAdd(n, d) { if (npcMus(n)) npcSetFans(n, npcFans(n) * Math.pow(10, d * 0.03)); else n.pop = U.clamp(n.pop + d, 1, 99); }
// 곡을 낸 뒤의 팬: 내 그룹과 같은 식 (fanGainRaw). pure 곡의 힘 — 곡 점수는 거기에 팬 몫을 더한 값이다 (music.js songPure를 거꾸로). 솔로 · 밴드는 아이돌 그룹 눈금으로 바꿔 셈한 뒤 되돌린다
function npcSongFans(n, pure) {
  const m = NPC_FANM[n.f], x = npcFans(n) / m, sc = pure + Math.log10(1 + Math.max(400, x)) * 3.2 - CHART_K;
  npcSetFans(n, (x + fanGainRaw(sc, x, 1, starCap(NPC_FAN.star, 'kr')) * NPC_FAN.g / (NPC_F[n.f].act || NPC_ACT)) * m);
}
// 새로 만드는 업계 가수의 팬 수: 데뷔 때부터 지금까지 활동해 온 것처럼 달마다 굴려서 쌓는다 (npcMonth와 같은 규칙 — 컴백마다 npcSongFans, 내리막이면 달마다 빠진다). yrs 데뷔한 지 몇 해
//   지나온 시기는 어림한다: 첫 1년 반은 신인, 4년 반까지 떠오름, 그 뒤 전성기, 내리막이면 마지막 반 년~2년 반
function npcCareer(n, yrs) {
  const ph = n.ph, M = Math.round(yrs * 12), act = NPC_F[n.f].act || NPC_ACT, fallM = ph === 'fall' ? U.int(6, 30) : 0;
  n.fans = 0; npcSetFans(n, NPC_FAN.f0 * NPC_FANM[n.f] * Math.pow(10, U.normal(0, 0.2)));
  for (let m = 0; m < M; m++) {
    n.ph = fallM && m >= M - fallM ? 'fall' : m < 18 || ph === 'rookie' ? 'rookie' : m < 54 || ph === 'rise' ? 'rise' : 'peak';
    if (NPC_FAN.ch[n.ph]) npcSetFans(n, n.fans * (1 - NPC_FAN.ch[n.ph]));
    if (U.chance(act)) npcSongFans(n, npcPure(n, U.chance((0.1 + n.sk / 400) * NPC_ACT / act)));
  }
  n.ph = ph;
}
// 곡 하나: pw 음원 차트 화력 · sp 음악방송에서 치는 대중 청취(내 곡과 같은 식 — 곡의 힘 × 닿는 정도) · sd 팬덤 화력 · pu 곡의 힘. 모두 그 인물의 팬 수(n.fans) 하나로 셈한다. noR: 흔들림 없이 (예전 저장의 곡 기록에 sp · sd가 없을 때)
// 곡의 힘: 실력 + 시기(q) + 히트 + 그날의 흔들림. 내 곡과 같이 '아주 좋은 곡'은 덜 나온다 (music.js songTop — 팬 몫을 더한 곡 점수가 85점을 넘는 몫은 절반). 안 그러면 큰 팀의 히트곡이 음원 차트 1위를 달마다 막는다
function npcPure(n, hit, noR) { const fp = Math.log10(1 + Math.max(400, npcFans(n))) * 3.2 - CHART_K; return songTop(38 + n.sk * 0.45 + (NPC_FAN.q[n.ph] || 0) + (hit ? 10 : 0) + (noR ? 0 : U.normal(0, 7)) + fp) - fp; }
function npcSong(n, hit, noR) {
  const pure = npcPure(n, hit, noR), pub = chartPub(pure), f = npcFans(n), rc = chartReach(f, n.ag && n.ag !== '소속 없음' ? 2 : 0), q = U.clamp((pure - 70) / 20, 0, 1), fd = chartFandom(f, pure);
  return { pw: Math.round(pub + fd), sp: Math.round(pub * (rc + (1 - rc) * CHART_WK.wq * q)), sd: Math.round(fd), pu: Math.round(pure * 10) / 10 };
}
function npcSongPow(n, hit) { return npcSong(n, hit).pw; }
function npcShowParts(n, rl) { return rl && rl.sp != null ? rl : npcSong(n, false, true); }
// 이번 달이나 지난달에 곡을 낸 인물 가운데 화력이 pw보다 센 사람들 (가까운 순)
// v274: t — 기준 달 (없으면 이번 달). 진행 중인 곡의 주별 순위는 그 주가 든 달(지난달)을 기준으로 본다 (music.js chartWeek)
function npcChartAbove(s, pw, t) { const T = t != null ? t : s.t; return npcList(s).filter(n => n.rl && T - n.rl.t <= 1 && T - n.rl.t >= 0 && n.ph !== 'rest' && n.rl.pw > pw).sort((a, b) => a.rl.pw - b.rl.pw); }
function npcClashDue(s, f, sc, title, pw) {
  const c = s.npc && s.npc.cl; if (!c || c.f !== f) return;
  s.npc.cl = null;
  if (s.t - c.t <= 6) queueEv(s, 'npc_clashres', 0, { id: c.id, sc, title, pw }, true);
}
function npcCollabN(f) { return f === 'vtuber' ? '합동 방송' : f === 'idolg' || f === 'solo' || f === 'band' ? '합동 무대' : f === 'actor' || f === 'voice' ? '동반 출연' : f === 'variety' ? '동반 출연' : f === 'model' ? '합동 화보' : '합작'; }
// 같이 일해서 느는 팬: 상대 인기가 높을수록. 크지 않게
// v252: mid면 흔들림 없는 가운데값 (고르기 전에 얼마나 늘지 말로 알려 줄 때 — fanGrowW)
function npcFanGain(s, n, mid) { return Math.round((150 + Math.pow(n.pop, 2) * 3) * (mid ? 0.9 : U.fl(0.6, 1.2)) * (typeof popSpeed === 'function' ? popSpeed(s) : 1)); }
INBOX.npc_collab = {
  ic: '🤝',
  text: (s, m) => { const n = npcBy(s, m.d.id); return n ? `${NPC_F[n.f].n} ${n.n}${n.ag && n.ag !== '소속 없음' ? ` (${n.ag})` : ''} 쪽에서 ${npcCollabN(n.f)}${josa(npcCollabN(n.f), '을를').slice(npcCollabN(n.f).length)} 같이 하자는 연락이 왔다.\n\n나와의 관계: ${npcRelWord(n)}` : '연락을 준 사람이 그사이 업계를 떠났다.'; },
  ch: (s, m) => {
    const n = npcBy(s, m.d.id);
    if (!n) return [{ t: '확인', f: () => '제안은 없던 일이 됐다.' }];
    return [
      { t: '같이 한다', h: `팬이 ${fanGrowW(s, npcFanGain(s, n, true))} 늘고 사이가 가까워진다`, f: s => { const v = npcFanGain(s, n), gw = fanGrowW(s, v); npcRel(s, n, 22); npcPopAdd(n, 1); const log = `${n.n}${josa(n.n, '과와').slice(n.n.length)} ${npcCollabN(n.f)}${josa(npcCollabN(n.f), '을를').slice(npcCollabN(n.f).length)} 했다. 서로의 팬들이 반가워했고, 내 팬이 ${gw} 늘었다.` + fx(s, { fkr: v, stress: 3 }); const co = n.f === 'vtuber' ? npcCoLive(s, n) : null; return co ? streamShow(s, co.job, 0, '합동 방송', log, co.sp, { noDon: true, gain: v, gainK: '팬' }) : log; } },
      { t: '정중히 거절한다', f: s => { npcRel(s, n, n.ps === 'amb' ? -8 : -2); return `${n.n}의 ${npcCollabN(n.f)} 제안을 정중히 거절했다.`; } },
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
  text: (s, d) => { const n = npcBy(s, d.id), F = NPC_F[n.f]; return d.pre ? `${F.n} ${josa(n.n, '이가')} ${d.pre === 2 ? '이번 달' : '다음 달'}, ${josa(F.mine, '과와')} 같은 시기에 ${F.pre}. 벌써부터 둘을 나란히 놓고 이야기한다.\n\n상대는 요즘 ${NPC_PH[n.ph]}이다.` : `${F.n} ${josa(n.n, '이가')} 나와 ${F.clash}. 사람들이 둘을 나란히 놓고 이야기한다.\n\n상대는 요즘 ${NPC_PH[n.ph]}이다.`; },
  ch: (s, d) => {
    const n = npcBy(s, d.id);
    // v219: 곡으로 맞붙을 때는 결과가 바로 나오지 않는다. 내 곡 성적이 나온 뒤에 맞대결 결과 창이 뜬다 (npc_clashres)
    const pre = d.pre ? [{ t: '정면으로 겨룬다', h: '결과는 곡이 나온 뒤에 · 이기면 팬이 늘고, 어느 쪽이든 라이벌이 된다', f: s => { npcRel(s, n, -12, 'rival'); s.npc.cl = { id: n.id, f: n.f, t: s.t }; return `${n.n}${josa(n.n, '과와').slice(n.n.length)}의 맞대결을 피하지 않기로 했다. 결과는 곡이 나온 뒤에 알 수 있다.` + fx(s, { stress: 3 }); } }] : null;
    return (pre || [
      { t: '정면으로 겨룬다', h: '이기면 팬이 늘고, 어느 쪽이든 라이벌이 된다', f: s => { const win = U.chance(U.clamp(0.5 + ((s.fame || 0) - n.pop) / 80, 0.15, 0.85)); npcRel(s, n, -12, 'rival'); if (win) npcPopAdd(n, -1); return win ? `${n.n}${josa(n.n, '과와').slice(n.n.length)}의 맞대결에서 ${npcWe(s, n.f)} 더 주목받았다.` + fx(s, { fkr: npcFanGain(s, n), fame: 1, stress: 4 }) : `${n.n}${josa(n.n, '과와').slice(n.n.length)}의 맞대결에서 밀렸다. 다음엔 이기고 싶다.` + fx(s, { stress: 6 }); } },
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
    if (d.win) npcPopAdd(n, -1);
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
function npcRowsHTML(s, L) {
  let h = '';
  for (const n of L) {
    const F = NPC_F[n.f];
    h += `<div class="npc nx"><div class="nx-t"><b>${F.ic} ${U.esc(n.n)}</b><span class="hint">${F.n}${n.g ? '' : ''} · ${NPC_PH[n.ph]} · ${NPC_PS[n.ps]}</span></div><div class="nx-b"><span class="chip${n.rk === 'rival' ? ' bad' : ''}">${npcRelWord(n)}</span><button class="btn sm${n.fol ? ' primary' : ''}" data-npcfol="${n.id}">${n.fol ? '★ 관심 인물' : '☆ 관심 인물'}</button></div></div>`;
  }
  return h;
}
// ───── v284: 연습생 풀 — 세계에 늘 있는 지망생 (1단계) ─────
// 사용자: 대표가 만나는 연습생은 원래부터 세계에 있으며 안 보이게 성장하던 인물로 ("1단계 시작"). 오디션 지원자 · 회사를 맡을 때 있던 연습생을 그 자리에서 만들지 않고 여기서 데려온다
//   지망생은 가벼운 기록(s.tp.L)으로만 둔다. 보이지 않게 달마다 자라고(재능이 좋을수록 빨리), 나이가 차면 꿈을 접고 떠나고, 가끔은 그 전에 그만둔다. 빈자리는 어린 지망생이 채운다
//   지망생마다 수준이 다르다: 작은 회사급 · 중간 회사급 · 큰 회사급 지망생이 섞여 있다 (예전 작은 · 중간 · 큰 회사 오디션에 오던 지원자와 같은 크기 — mix)
//   오디션: 지망생이 각자 어디에 지원할지 고른다 — 잘하는 지망생일수록 큰 회사부터 지원하고 작은 회사에는 잘 안 온다. 헤드헌터 · 내 스카우트 눈이 좋으면 직접 찾아가 데려오기도 한다
//     회사가 클수록 지원자가 많이 오고, 1차에서 본 사람 가운데 잘하는 사람이 최종에 오른다. 헤드헌터 · 내 눈이 좋을수록 숨은 원석(성장성)을 더 잘 알아본다
//   최종에 올랐다가 안 뽑힌 사람은 풀에 그대로 남고, 1년이 지나면 다시 지원할 수 있다 (같은 회사에 다시 오면 '다시 지원'). 뽑힌 사람은 풀을 떠나 연습생이 된다
//   처음 쓸 때(오디션 · 회사 맡기) 만든다. 그 전부터 세계에 있던 사람들이라, 나이가 고르게 섞이고 나이만큼 연습해 온 실력으로 들어온다
//   v285 (2단계): 새 인생을 시작할 때(npcInit) · 예전 저장을 불러올 때(game.js migrate) 만든다 — 모든 저장에 있다. 한국 음악 기획사도 여기서 아이돌 연습생을 데려가고 (tpAgTake),
//     업계의 아이돌 그룹 · 솔로 가수 · 밴드 신인은 여기 있던 연습생 · 지망생이 데뷔한다 (tpDebut). 버츄얼 아이돌 · 내 동기 · 밴드 레이블 음악가는 3단계
//   기록: { id 사람이 될 때 쓰는 id, k 'idol' · 'band' · 'vt', g 성별, by 태어난 해, n 이름, lk 외모 말(외모 목록의 자리 — 환생으로 목록에 없는 말이면 그 말), tr 성격, tl 재능(s.tp.ti 순서 — v285부터 두 자리 숫자를 이어 붙인 글), sk { 특기: [레벨(v285부터 소수 한 자리), 성장성] }, pt 밴드 파트,
//          so 환생한 영혼(처음 사람이 될 때 정한다 — 0이면 아님), ap 마지막으로 최종에 오른 달, ac 그때 지원한 회사 이름,
//          ag 연습생으로 데려간 기획사 id (v285 — 있으면 오디션에 지원하지 않는다), am 그 기획사에 들어간 달 }
//   s.tp: { ti 재능 순서, L 기록, t0 풀을 만든 달, mt 지망생의 한 달을 마친 달, su 풀을 떠난 지망생의 영혼 (한 영혼은 한 사람만 — person.js soulMaybe), v 기록 형식 (v285: 2 · v286: 3 — 아이돌 지망생 재능을 올린 뒤) }
const TP = {
  // 풀 인원 (성별 반반)과 지원하는 나이 — 그 나이를 넘기면 떠난다
  n: { idol: 300, band: 80, vt: 60 },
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
  // quit: 달마다 그만두는 확률 · gr: 달마다 자라는 빠르기 · cd: 다시 지원할 수 있는 달 수 · add: 빈자리마다 이달에 새 지망생이 들어올 확률
  quit: 0.004, gr: 0.15, cd: 12, add: 0.25,
  // mix: 새 지망생이 작은 회사급 · 중간 회사급 · 큰 회사급일 몫 (밴드 · 버츄얼은 v284 그대로)
  //   v285: 이름을 '평범 · 꽤 잘함 · 아주 뛰어남'에서 바꿨다 — 큰 회사급이 셋에 하나라 '아주 뛰어남'은 맞지 않는다 (사용자: "이름만 고치고")
  //   v285: 아이돌은 0.5 · 0.3 · 0.2 → 0.3 · 0.38 · 0.32 — 다른 기획사가 좋은 지망생을 먼저 데려가므로 (tpAgTake) 내 회사 오디션에 오는 지망생 수준을 v284에 맞춘다
  //   봇에서 잰 것 (최종 5명 가운데 잘하는 2명의 수준 — 소형 · 중형 · 대형, 헤드헌터 없음): v284 60.7 · 72.9 · 86.7 / v285 예전 몫 58.9 · 68.7 · 77.2 / 지금 몫 61.4 · 72.1 · 80.4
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
  // tr: 한국 음악 기획사(AGENCIES — music · kr) 한 곳이 성별마다 두는 아이돌 연습생 자리 (소형 · 중형 · 대형). 자리가 비면 달마다 ag 확률로 오디션을 열어 한 번에 성별마다 tn명까지 채운다
  // te: 그 기획사가 지망생을 보는 눈 (내 회사의 헤드헌터 · 내 눈과 같은 자리 — 회사가 클수록 숨은 원석을 더 알아본다)
  // tage: 회사 연습생으로 버티는 나이 (넘기면 꿈을 접고 떠난다) · cg: 회사 연습생은 지망생보다 이만큼 빨리 자란다 (회사에서 가르친다)
  tr: [0, 4, 5, 7], ag: 0.25, tn: 2, te: [0, 0.1, 0.25, 0.4], tage: { idol: 23, band: 27, vt: 27 }, cg: 1.3,
  // deb: 데뷔할 수 있는 나이 · 회사에 들어간 지 몇 달 (아이돌 연습생만) · bag: 밴드가 데뷔할 때 기획사와 계약하고 나올 확률
  //   bag 0.75 — v284까지 업계 밴드가 소속사가 있던 몫(넷에 셋)과 같게 (0.4로 두면 소속사가 있는 업계 밴드가 69% → 53%로 줄어 차트 상대가 약해진다)
  deb: { idol: [15, 6], band: [17, 0] }, bag: 0.75,
  // dz: 신인 실력 — 데뷔하는 멤버 수준(아이돌 그룹 · 솔로 가수는 잘하는 특기, 밴드는 자기 파트 레벨의 평균)을 [평균, 표준편차]로 나눠 순위(z)로 바꾸고, 예전 신인 실력 분포(평균 48 · 표준편차 14 · 20~96)에 얹는다 (tpSk)
  //   v286: 아이돌 지망생 재능을 올리면(tb) 지망생이 빨리 자라 데뷔 멤버 수준이 오르므로 그만큼 아이돌 그룹 · 솔로를 옮겼다 (예전 idolg [22.1, 3.6] · solo [25.9, 4.85]) — 업계 신인 실력은 그대로
  //     업계만 40인생 × 30년으로 잰 데뷔 멤버 수준 (평균 · 표준편차): tb 0 아이돌 그룹 22.2 · 3.75, 솔로 26.3 · 4.85 → tb 8 (네 번) 23.15 · 3.79, 27.12 · 5.09 (tb 4는 22.7 · 26.7, tb 12는 24.0 · 28.0)
  //     신인 실력 평균이 v285(48.1~48.5)쯤 되게 맞춤. 맞춘 뒤 업계 신인 실력 평균(두 번) 아이돌 그룹 48.4 · 48.7, 솔로 48.9 · 48.4 (tb 0일 때 48.6 · 49.3)
  dz: { idolg: [23.07, 3.67], solo: [27.01, 5.18], band: [23.35, 2.6] },
};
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
// 새 지망생: a세, 그 나이만큼 연습해 온 실력. 수준(q: 1 작은 회사급 · 2 중간 회사급 · 3 큰 회사급)은 예전 작은 · 중간 · 큰 회사 오디션 지원자(coCand)와 같은 크기
function tpNew(s, k, g, a) {
  const q = U.wpick([1, 2, 3], x => TP.mix[k][x]), by = calY(s) - a, tal = randTalents(), p = { tal }, base = 2 + (a - 12) * 1.2 + (q - 1) * 4, sk = {};
  for (const x of TP.boost[k]) if (U.chance(0.35 + q * 0.12)) tal[x] = Math.min(97, tal[x] + U.int(2, 10) + (q - 1) * 5);
  if (TP.tb[k]) for (const x of TP.boost[k]) tal[x] = Math.min(97, tal[x] + TP.tb[k]);
  let pt = null;
  if (k === 'band') { pt = U.pick(['vocal', 'guitar', 'guitar', 'bass', 'drum', 'keyboard']); sk[pt] = base + 10; if (pt !== 'vocal' && U.chance(0.35)) sk.vocal = base; }
  else if (k === 'vt') {
    sk.variety = base + 6;
    for (const x of U.shuffle(['vocal', 'game', 'acting']).slice(0, U.int(1, 2))) sk[x] = base + (x === 'vocal' ? 2 : 0);
    if (U.chance(0.3)) sk.dance = base - 2;
  } else {
    const main = U.pick(['vocal', 'dance', 'rap', 'vocal', 'dance']);
    sk.vocal = base + (main === 'vocal' ? 8 : 0); sk.dance = base + (main === 'dance' ? 8 : 0);
    if (main === 'rap' || U.chance(0.3)) sk.rap = base + (main === 'rap' ? 8 : -3);
    if (U.chance(0.4)) sk.variety = base - 4;
  }
  const r = { id: 'p' + U.uid(), k, g, by, n: genName(g, by), lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: tpTlW(s, tal), sk: {} };
  for (const x in sk) { const l = Math.round(U.clamp(U.normal(sk[x], 4), 1, 60)); r.sk[x] = [l, Math.round(U.clamp(Math.max(l + 4, rollPot(p, x) + [0, -6, -1, 4][q]), 1, 100))]; }
  if (pt) r.pt = pt;
  s.tp.L.push(r);
  return r;
}
// 지원하는 지망생 수 (기획사 연습생은 빼고)
function tpCnt(s, k, g) { let c = 0; for (const r of s.tp.L) if (r.k === k && r.g === g && !r.ag) c++; return c; }
// 모자란 지망생을 채운다 — 처음 만들 때처럼 나이가 고르게 섞인 채로
function tpFill(s) { for (const k in TP.n) for (const g of ['여', '남']) for (let i = tpCnt(s, k, g); i < TP.n[k] / 2; i++) tpNew(s, k, g, U.int(TP.age[k][0], TP.age[k][1])); }
// v285: 처음 만들 때 기획사마다 연습생 자리를 채워 둔다 (들어간 달은 지난 2년 반 사이에 고르게). 그만큼 빈 지망생 자리를 다시 채운다
function tpInit(s) {
  s.tp = { ti: TALENT_IDS.slice(), L: [], t0: s.t, v: 3 };
  tpFill(s);
  for (const a of tpAgs(s)) tpAgTake(s, a, true);
  tpFill(s);
}
// v285: 예전 저장(v284에 풀이 생긴 저장) — 불러올 때 한 번: 기획사 연습생 자리를 채우고, 레벨을 소수 한 자리로 · 재능을 짧은 글로 줄인다
// v286: 예전 저장의 풀(v285까지 — v 2 이하)은 불러올 때 한 번, 아이돌 지망생 · 기획사 연습생의 그 일에 맞는 재능에 TP.tb만큼 얹는다 (새 지망생과 같게 — 새로 채우는 지망생은 tpNew가 이미 얹으므로 그 전에)
//   내 회사 오디션 최종에서 이미 본 사람(r.ap)은 본 그대로 둔다 (다시 지원해 왔을 때 재능이 달라 보이지 않게)
function tpUp(s) {
  if (!tpOn(s) || s.tp.v >= 3) return;
  const v = s.tp.v || 1;
  s.tp.v = 3;
  for (const r of s.tp.L) {
    if (v < 2) { for (const k in r.sk) r.sk[k][0] = Math.round(r.sk[k][0] * 10) / 10; if (Array.isArray(r.tl)) r.tl = tpTlW(s, tpTal(s, r)); }
    if (TP.tb[r.k] && r.ap == null) { const t = tpTal(s, r); for (const x of TP.boost[r.k]) t[x] = Math.min(97, t[x] + TP.tb[r.k]); r.tl = tpTlW(s, t); }
  }
  if (v >= 2) return;
  for (const a of tpAgs(s)) tpAgTake(s, a, true);
  tpFill(s);
}
function tpEnsure(s) { if (!tpOn(s)) tpInit(s); }
// 풀을 떠난다 (나이 · 그만둠 · 데뷔). 환생한 영혼은 다시 쓰지 않는다 (person.js soulMaybe)
function tpGone(s, r) { if (r.so) (s.tp.su = s.tp.su || []).push(r.so); }
// 레벨은 소수 한 자리로 적는다 (기록을 줄이려고). 한 달에 느는 만큼이 작아도 사라지지 않게 확률로 반올림한다 (평균은 그대로)
function tpR1(v) { return Math.floor(v * 10 + U.fl(0, 1)) / 10; }
// 한 달: 보이지 않게 자라고, 나이가 차거나 그만두면 떠나고, 빈자리는 어린 지망생이 채운다 (풀을 쓰기 시작한 저장만)
// v285: 모든 저장에 있다 (새 인생은 npcInit, 예전 저장은 불러올 때 — game.js migrate). 기획사 연습생은 tage 나이까지 남고 cg배 빨리 자란다. 빈 지망생 자리는 기획사 연습생을 빼고 센다. 끝에 기획사들이 빈 연습생 자리를 채운다 (tpAgMonth)
function tpMonth(s) {
  tpEnsure(s);
  if (s.tp.mt === s.t) return;
  s.tp.mt = s.t;
  const y = calY(s), L = s.tp.L;
  for (let i = L.length - 1; i >= 0; i--) {
    const r = L[i];
    if (y - r.by > (r.ag ? TP.tage[r.k] : TP.age[r.k][1]) || U.chance(TP.quit)) { tpGone(s, r); L.splice(i, 1); continue; }
    const p = { tal: tpTalR(s, r) }, gr = TP.gr * (r.ag ? TP.cg : 1);
    for (const k in r.sk) {
      const v = r.sk[k], dim = Math.pow(Math.max(0, 1 - v[0] / Math.max(1, v[1])), 1.1);
      v[0] = tpR1(Math.min(Math.max(v[0], v[1]), v[0] + gr * skillSpeed(p, k) * dim * U.fl(0.5, 1.5)));
    }
  }
  for (const k in TP.n) for (const g of ['여', '남']) {
    const A = TP.age[k], need = TP.n[k] / 2 - tpCnt(s, k, g);
    for (let i = 0; i < need; i++) if (U.chance(TP.add)) tpNew(s, k, g, A[0] + Math.min(A[1] - A[0] - 1, Math.floor(Math.abs(U.normal(0, 1.5)))));
  }
  tpAgMonth(s);
}
// 지망생 수준을 보는 것: [나이에 비한 실력(잘하는 특기 두 개), 그 일에 맞는 재능, 성장성]
function tpView(s, r, y) {
  const a = y - r.by, base = 2 + (a - 12) * 1.2, ks = r.k === 'band' ? [r.pt, 'vocal'] : TP.sk[r.k] || [], V = ks.filter(k => k && r.sk[k]).map(k => r.sk[k]);
  const top = V.map(v => v[0]).sort((p, q) => q - p).slice(0, r.k === 'band' ? 1 : 2), tl = tpTalR(s, r);
  return [top.reduce((p, q) => p + q, 0) / Math.max(1, top.length) - base, TP.boost[r.k].reduce((p, q) => p + tl[q], 0) / TP.boost[r.k].length, V.reduce((p, q) => p + q[1], 0) / Math.max(1, V.length)];
}
// 오디션: 회사 크기(tier)와 회사의 눈(h — 헤드헌터 · 내 눈, 0~1)으로 지망생 가운데 최종에 오를 n명을 고른다 (g: 성별, 없으면 무관). 기록을 돌려준다 (좋은 순)
//   v285: 내 회사(tpAud)와 다른 기획사(tpAgTake)가 같이 쓴다. 기획사 연습생(r.ag) · 지금 사람으로 나와 있는 지망생은 오지 않는다. ok: 더 걸러 낼 것 (내 회사 — 최종에 오른 지 1년이 안 된 사람)
function tpPick(s, kind, g, n, tier, h, ok, P) {
  const y = calY(s), A = TP.age[kind];
  const E = s.tp.L.filter(r => r.k === kind && !r.ag && (!g || r.g === g) && y - r.by >= A[0] && y - r.by <= A[1] && !s.people[r.id] && (!ok || ok(r)));
  if (!E.length || n <= 0) return [];
  const V = E.map(r => tpView(s, r, y)), M = [0, 1, 2].map(j => V.reduce((p, v) => p + v[j], 0) / V.length);
  const D = [0, 1, 2].map(j => Math.sqrt(V.reduce((p, v) => p + (v[j] - M[j]) * (v[j] - M[j]), 0) / V.length) || 1), z = (i, j) => (V[i][j] - M[j]) / D[j], W = TP.w;
  // 지망생이 지원할지 고른다: 자기 수준(Q)이 회사 크기에 비해 높으면 잘 안 온다. 헤드헌터 · 내 눈이 좋으면 직접 찾아가 데려오기도 한다
  const Q = i => (W.s * z(i, 0) + W.t * z(i, 1) + W.p * z(i, 2)) / (W.s + W.t + W.p);
  //   P: 내 회사 오디션의 문턱 · 배수 (TP.me)
  const app = (P && P.app || TP.app)[tier], see = (P && P.see || TP.see)[tier], ah = P && P.ah != null ? P.ah : TP.ah;
  const ap = E.map((r, i) => i).filter(i => { const p = 1 / (1 + Math.exp(TP.as * (Q(i) - app))); return U.chance(p + (1 - p) * ah * h); });
  // v287: 내 회사 오디션은 지원자가 최종 인원보다 적으면 수준이 낮은 지망생부터 더 온다 (작은 회사 오디션에 아무도 안 오는 일이 없게 — 켄고 검수)
  if (P && ap.length < n) { const S = new Set(ap), k = n - ap.length; ap.push(...E.map((r, i) => i).filter(i => !S.has(i)).sort((a, b) => Q(a) - Q(b)).slice(0, k)); }
  const m = Math.min(ap.length, Math.max(n, Math.round(n * see * (1 + h))));
  const top = U.shuffle(ap).slice(0, m).map(i => [i, W.s * z(i, 0) + (W.t + W.te * h) * z(i, 1) + (W.p + W.pe * h) * z(i, 2) + U.normal(0, W.nz)]).sort((p, q) => q[1] - p[1]).slice(0, n);
  return top.map(([i]) => E[i]);
}
// 내 회사 오디션 · 회사를 맡을 때: 최종에 오른 n명을 사람으로 만든다
//   풀에서는 아직 떠나지 않는다 — 뽑으면 tpTake. 최종에 오른 것은 기록에 남긴다 (mark — 1년 뒤에 다시 지원할 수 있다)
function tpAud(s, t, kind, g, n, met, mark) {
  tpEnsure(s);
  const f = coFOfKind(kind), tier = coGrpTier(t, f), cd = coStaff(s, 'cast', f)[0], eye = cd ? lv(cd, 'scout') : 0, my = coMyEye(s, t, f);
  const h = 1 - (1 - 0.95 * coHHc(eye)) * (1 - 0.6 * my);
  // 최종에 오른 사람은 순서를 섞는다 (숨은 수준이 순서로 새지 않게)
  return U.shuffle(tpPick(s, kind, g, n, tier, h, r => !(r.ap != null && s.t - r.ap < TP.cd), TP.me[kind])).map(r => { const x = tpPerson(s, r, t, met); if (mark) { r.ap = s.t; r.ac = t.name; } return x; });
}
// 지망생을 사람으로 만든다 (지원자 'cand'). 처음 사람이 될 때 환생인지 정하고, 그 뒤로는 같은 얼굴 · 성격 · 재능 그대로
function tpPerson(s, r, t, met) {
  const x = tpMakeP(s, r, { rel: '업계', job: '연습생 지원자', aff: 40, met });
  for (const k in r.sk) { const v = r.sk[k]; if (!has(x, k)) learnSkill(s, x, k, v[0]); Object.assign(x.sk[k], { lv: v[0], best: v[0], pot: v[1] }); }
  // 환생으로 배운 특기 · 함께 배우는 특기(피아노 · 키보드)도 기록에 남긴다 (다음에 사람이 될 때 같게)
  for (const k in x.sk) if (!r.sk[k]) r.sk[k] = [Math.round(x.sk[k].lv * 10) / 10, x.sk[k].pot];
  x.co = { f: coFOfKind(r.k), role: 'cand', kind: r.k, part: r.pt || null };
  if (t && r.ac === t.name) x.co.re = 1;
  return x;
}
// v286: 풀 기록을 사람으로 (tpPerson · tpMate가 같이 쓴다). 처음 사람이 될 때 환생인지 정하고, 그 뒤로는 같은 얼굴 · 성격 · 재능 그대로
function tpMakeP(s, r, o) {
  const x = makePerson(s, Object.assign({ id: r.id, g: r.g, by: r.by, name: r.n, tal: tpTal(s, r), look: tpLook(r), trait: r.tr }, o));
  if (r.so == null) {
    soulMaybe(s, x, {});
    r.so = x.soul || 0;
    // 환생이면 영혼의 성격 · 재능으로 숨은 마음(포부 · 충성)을 다시 정한다 (다음에 사람이 될 때도 같은 값)
    if (x.soul) { const i = (r.g === '여' ? LOOKS_F : LOOKS_M).indexOf(x.look); r.by = x.by; r.lk = i >= 0 ? i : x.look; r.tr = x.trait; r.tl = tpTlW(s, x.tal); delete x.amb; delete x.loy; drvOf(x); }
  } else if (r.so) x.soul = r.so;
  return x;
}
// 뽑힌 사람은 풀을 떠난다
function tpTake(s, ids) { if (tpOn(s) && ids && ids.length) s.tp.L = s.tp.L.filter(r => !ids.includes(r.id)); }
// ───── v285: 연습생 풀 2단계 — 다른 기획사의 연습생 · 업계 신인 데뷔 ─────
// 사용자: "2단계를 할 건데" (2단계 = 다른 기획사도 풀에서 연습생을 데려가고, 업계 신인이 풀에서 데뷔한다)
// 기획사 연습생: 한국 음악 기획사(AGENCIES — music · kr) 열 곳이 성별마다 연습생 자리(TP.tr)를 둔다. 자리가 비면 달마다 TP.ag 확률로 오디션을 열어, 내 회사와 같은 규칙(tpPick — 지망생이 회사 크기를 보고 지원 → 1차 → 최종)으로 데려간다
//   데려간 지망생은 기록에 소속(r.ag 회사 id)과 들어간 달(r.am)을 적는다. 그 뒤로는 내 오디션에 오지 않고, 회사에서 배워 조금 빨리 자란다 (TP.cg)
//   좋은 지망생은 한정돼 있으니, 내 회사에 오는 지원자는 다른 기획사와 겨룬다 (큰 회사일수록 좋은 지망생을 먼저 데려간다)
// v285: 내가 대표로 있는 회사(회사 맡기 — 이름이 같은 기획사)는 그동안 세계의 기획사로 연습생을 데려가거나 업계 신인을 내지 않는다. 그 회사에 있던 연습생은 지망생으로 돌아간다 (tpAgMonth) (켄고 검수)
function tpMine(s, a) { return !!(s && s.tracks && trackOn(s, 'agency') && s.tracks.agency.name === a.n); }
function tpAgs(s) { return AGENCIES.filter(a => a.kind === 'music' && a.mkt === 'kr' && !tpMine(s, a)); }
// init: 처음 만들 때 · 예전 저장 — 자리를 다 채우고, 들어간 달을 지난 2년 반 사이로 섞는다
function tpAgTake(s, a, init) {
  for (const g of ['여', '남']) {
    let have = 0;
    for (const r of s.tp.L) if (r.ag === a.id && r.g === g) have++;
    const need = TP.tr[a.tier] - have;
    if (need > 0) for (const r of tpPick(s, 'idol', g, init ? need : Math.min(TP.tn, need), a.tier, TP.te[a.tier])) { r.ag = a.id; r.am = init ? s.t - U.int(0, 30) : s.t; }
  }
}
function tpAgMonth(s) {
  for (const a of AGENCIES) if (a.kind === 'music' && a.mkt === 'kr' && tpMine(s, a)) for (const r of s.tp.L) if (r.ag === a.id) { delete r.ag; delete r.am; }
  for (const a of tpAgs(s)) if (U.chance(TP.ag)) tpAgTake(s, a);
}
// 기획사가 문을 닫으면 (game.js coBust): 그 회사 연습생은 다시 지망생이 되고(나이가 지났으면 다음 달에 떠난다), 그 회사 소속이던 업계 인물은 다른 회사로 옮기거나 소속 없이 활동한다
function tpAgGone(s, id, old) {
  if (tpOn(s)) for (const r of s.tp.L) if (r.ag === id) { delete r.ag; delete r.am; }
  if (npcOn(s)) for (const n of s.npc.L) if (n.ag === old) n.ag = npcAgPick(s, n.f, old);
}
// 업계 신인 데뷔 (npc.js npcDebut). 데뷔할 만한 사람이 없으면 null — 그달은 데뷔를 미룬다
//   아이돌 그룹: 한 기획사의 같은 성별 연습생 4~7명 (데뷔할 나이 · 회사에서 반 년 넘게 배운 사람 가운데 잘하는 순). 데뷔할 사람이 넷 넘는 회사 · 성별 가운데 그런 사람이 많은 곳일수록 먼저
//   솔로 가수: 기획사 연습생 한 명 — 보컬이 가장 잘하는 특기인 사람 가운데 보컬이 좋을수록 먼저
//   밴드: 지망생 4~5명 (보컬 · 기타 · 베이스 · 드럼, 반은 키보드까지 — 파트가 겹치지 않게). 마음 맞는 사람끼리 모이니 실력으로 고르지 않는다. TP.bag 확률로 기획사와 계약하고 나온다
//   멤버 이름은 그룹 기록에 남는다 (n.mb). 데뷔한 사람은 풀을 떠난다. 버츄얼 아이돌(버튜버)은 아직 예전처럼 새로 만든다
const TP_DEB = { idolg: 1, solo: 1, band: 1 };
function tpLv(r, ks) { const V = ks.filter(k => r.sk[k]).map(k => r.sk[k][0]).sort((p, q) => q - p).slice(0, 2); return V.reduce((p, q) => p + q, 0) / Math.max(1, V.length); }
// 신인 실력: 멤버 수준의 평균(G)을 순위(z)로 바꿔 예전 신인 분포에 얹는다
function tpSk(f, G) { const D = TP.dz[f]; return Math.round(U.clamp(48 + 14 * (G - D[0]) / D[1], 20, 96)); }
// v286: free면 밴드가 소속 없이 나온다 (레이블이 영입할 소속 없는 음악가가 모자랄 때 — npcIndie)
function tpDebut(s, f, free) {
  tpEnsure(s);
  const y = calY(s), L = s.tp.L;
  let M = null, o = null;
  if (f === 'band') {
    const C = L.filter(r => r.k === 'band' && !r.ag && !s.people[r.id] && y - r.by >= TP.deb.band[0]);
    M = [];
    for (const pt of ['vocal', 'guitar', 'bass', 'drum'].concat(U.chance(0.5) ? ['keyboard'] : [])) {
      const X = C.filter(r => r.pt === pt);
      if (!X.length) { if (pt === 'keyboard') break; return null; }
      const r = U.pick(X); M.push([r, r.sk[pt] ? r.sk[pt][0] : 0]);
    }
    o = { ag: !free && U.chance(TP.bag) ? U.wpick(tpAgs(s), a => a.con === '밴드 사운드' ? 3 : a.tier === 1 ? 2 : 1).n : '소속 없음' };
  } else {
    const ok = r => r.ag && r.k === 'idol' && !s.people[r.id] && y - r.by >= TP.deb.idol[0] && s.t - r.am >= TP.deb.idol[1] && AG[r.ag] && !tpMine(s, AG[r.ag]);
    if (f === 'idolg') {
      const P = {};
      for (const r of L) if (ok(r)) (P[r.ag + r.g] = P[r.ag + r.g] || []).push(r);
      const C = Object.values(P).filter(x => x.length >= 4);
      if (!C.length) return null;
      // v286: 아이돌 그룹이 하나도 없는 기획사의 연습생이 먼저 데뷔한다 (그런 곳이 여럿이면 그 가운데서 예전처럼 고른다. 데뷔할 연습생이 모자라면 기다린다)
      //   사용자: "아무리 소형이라도 1팀은 있는 게 정상이지 않음? 아이돌 그룹이 없는 회사가 왜 기획사야" — 업계 쪽만 한다 (회사를 맡는 순간 신인 그룹을 만들지는 않는다)
      //   봇(업계만 40인생 × 30년): 아이돌 그룹이 없는 달 소형 3.8% → 1.5% · 중형 1.5% → 0.3% · 대형 0.15% → 0.01%, 그런 때가 이어지는 길이 가운데값 17 → 7달(가장 길 때 102 → 46달)
      //   남는 것은 새로 생긴 기획사(coBust)가 같은 성별 연습생 넷이 데뷔할 만큼 자라기를 기다리는 때다. 한 해 업계 신인 아이돌 그룹 수는 그대로 (3.29 → 3.40 — 흔들림 안)
      const has = new Set((s.npc ? s.npc.L : []).filter(n => n.f === 'idolg').map(n => n.ag)), E = C.filter(x => !has.has(AG[x[0].ag].n));
      const X = U.wpick(E.length ? E : C, x => x.length);
      M = X.map(r => [r, tpLv(r, TP.sk.idol)]).sort((p, q) => q[1] - p[1]).slice(0, U.int(4, 7));
    } else {
      const C = L.filter(r => ok(r) && r.sk.vocal && TP.sk.idol.every(k => !r.sk[k] || r.sk[k][0] <= r.sk.vocal[0]));
      if (!C.length) return null;
      const r = U.wpick(C, x => Math.pow(x.sk.vocal[0], 2));
      M = [[r, r.sk.vocal[0]]];
      o = { n: r.n, g: r.g, by: r.by, io: 1 };
    }
    const a = AG[M[0][0].ag];
    o = Object.assign(o || {}, { ag: a ? a.n : '소속 없음' });
  }
  if (M.length > 1) o.mb = M.map(x => x[0].n);
  o.sk = tpSk(f, M.reduce((p, x) => p + x[1], 0) / M.length);
  const ids = M.map(x => x[0].id);
  // v290: 데뷔한 사람은 풀을 떠나 세계의 사람으로 남는다 (번호 · 이름 · 얼굴 · 성격 · 재능 · 특기 그대로 — wFromTp). 업계 기록은 그 번호로 잇는다 (n.pi)
  for (const x of M) { tpGone(s, x[0]); wFromTp(s, x[0]); }
  s.tp.L = L.filter(r => !ids.includes(r.id));
  o.pi = ids;
  return npcMake(s, f, true, o);
}
// ───── v286: 연습생 풀 3단계 — 내 동기 · 데뷔조 · 밴드 사람 · 버츄얼 아이돌 동기도 풀에서 ─────
// 사용자: "3단계도 시작해" (3단계 = 내 동기 · 데뷔조, 버츄얼 아이돌 동기, 밴드 지원자 · 레이블 음악가, 회사를 맡을 때 이미 데뷔한 그룹 멤버)
// 예전에 그 자리에서 만들던 사람 대신 풀의 지망생 · 기획사 연습생이 사람이 된다 — 이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 환생은 풀 그대로. 사람이 되면 풀을 떠난다
// 실력은 예전에 만들던 사람과 같은 크기로 옮긴다. 풀은 회사 모드 눈금이라(봇에서 잰 것 — 기획사 연습생이 잘하는 특기 두 개의 평균: 소형 16 · 중형 20 · 대형 22)
//   예전 동기 · 멤버(그 기획사 오디션 문턱 thr에 맞춘 눈금 — 큰 회사 동기의 주특기 47쯤)보다 훨씬 낮다. 그대로 쓰면 내 그룹 · 밴드가 확 약해진다
//   레벨 = 예전 목표 + sd × (rz × 풀에서의 순위 z + √(1 − rz²) × 무작위) — 평균은 예전 목표, 퍼짐은 예전과 같은 6. 풀에서 잘하던 사람이 동기 · 멤버 가운데서도 잘한다
// 일본 · 미국 기획사의 동기 · 멤버는 예전처럼 새로 만든다 (풀에 그 나라 사람이 없다)
const TP_LIFT = { sd: 6, rz: 0.7 };
// 풀에서의 순위: 나이에 비한 실력(tpView 첫째 값)이 비교할 사람들(R) 가운데 어디쯤인지 (평균 0 · 표준편차 1, ±2.5에서 자른다). 비교할 사람이 다섯이 안 되면 무작위
function tpZ(s, r, R) {
  const y = calY(s), V = R.map(x => tpView(s, x, y)[0]);
  if (V.length < 5) return U.normal(0, 1);
  const m = V.reduce((p, q) => p + q, 0) / V.length, d = Math.sqrt(V.reduce((p, q) => p + (q - m) * (q - m), 0) / V.length) || 1;
  return U.clamp((tpView(s, r, y)[0] - m) / d, -2.5, 2.5);
}
// 특기 레벨을 정한다. 한계는 예전(music.js makeMusicMate)처럼 레벨 위로 재능만큼 4~30
function tpSkSet(s, x, k, l) {
  l = Math.round(U.clamp(l, 3, 92));
  learnSkill(s, x, k, l);
  Object.assign(x.sk[k], { lv: l, best: l, pot: Math.min(100, Math.max(l, Math.round(l + U.int(4, 30) * (0.6 + talFactor(x, k) / 110)))) });
}
// 예전 크기의 특기: 목표(T — 특기마다 레벨)에 순위(z)를 얹는다
function tpLift(s, x, T, z) { const a = TP_LIFT.rz, b = Math.sqrt(1 - a * a); for (const k in T) tpSkSet(s, x, k, T[k] + TP_LIFT.sd * (a * z + b * U.normal(0, 1))); }
// 풀 사람을 동기 · 멤버로 (o: rel · job · met · aff). 풀을 떠난다
function tpMate(s, r, o, T, z) {
  const x = tpMakeP(s, r, Object.assign({ aff: 35 }, o));
  tpLift(s, x, T, z);
  x.ind = true; x.contactT = s.t;
  tpTake(s, [r.id]);
  return x;
}
// 그 사람이 풀에서 가장 잘하던 것 (보컬 · 댄스 · 랩) — 예전 동기 · 멤버의 주특기 자리
function tpMain(r) { return ['vocal', 'dance', 'rap'].filter(k => r.sk[k]).sort((p, q) => r.sk[q][0] - r.sk[p][0])[0] || 'vocal'; }
// ── 아이돌 · 솔로 연습생의 동기, 데뷔조 ──
// 그 기획사(ag)의 아이돌 연습생 가운데 아직 사람이 아닌 g 성별이고 내 나이(a)와 4살 안쪽인 사람 (예전 동기 · 멤버도 내 나이 ±3살이었다 — music.js makeMusicMate)
//   모자라면 기획사가 지망생에서 n명까지 더 데려온다 (그 회사 크기 · 눈으로 — tpAgTake와 같게)
function tpAgTrs(s, ag, g, n, a) {
  tpEnsure(s);
  const y = calY(s), ok = r => Math.abs(y - r.by - a) <= 4, L = s.tp.L.filter(r => r.ag === ag.id && r.k === 'idol' && r.g === g && !s.people[r.id] && ok(r));
  if (L.length < n) for (const r of tpPick(s, 'idol', g, n - L.length, ag.tier, TP.te[ag.tier], ok)) { r.ag = ag.id; r.am = s.t; L.push(r); }
  return L;
}
// 내 동기 · 데뷔조 멤버 n명 (music.js startTrainee · makeGroup, idolev.js 마지막 한 자리). T(main): 예전 목표 레벨, o: rel · job · met
//   best면 잘하는 차례(데뷔조 — 업계 신인 tpDebut와 같게), 아니면 들어온 때가 나와 가까운 차례(동기). 순위는 같은 크기 기획사의 연습생들과 견준다
function tpTrPpl(s, ag, g, n, a, T, o, best) {
  if (n <= 0) return [];
  const L = tpAgTrs(s, ag, g, n, a).sort(best ? (p, q) => tpLv(q, TP.sk.idol) - tpLv(p, TP.sk.idol) : (p, q) => Math.abs(s.t - p.am) - Math.abs(s.t - q.am)).slice(0, n);
  const R = s.tp.L.filter(r => r.k === 'idol' && r.ag && AG[r.ag] && AG[r.ag].tier === ag.tier), Z = L.map(r => tpZ(s, r, R));
  return L.map((r, i) => tpMate(s, r, o, T(tpMain(r)), Z[i]));
}
// ── 밴드 ──
// 밴드 멤버의 재능은 지망생 그대로다. 예전에 그 자리에서 만들 때(bandMate)는 음악 · 리듬(보컬은 음악 · 스타성)을 8~22 올려 줬다
//   봇: 구인 글 멤버 음악 재능 평균 60 → 50, 밴드로 차트 1위까지 가는 인생 36.8% → 28.4% (예전처럼 올려 보면 44.2%)
//   사용자: "37%랑 28% 정도면 큰 차이는 아니라고 생각함. 일단 그대로 놔둬"
function tpBandRef(s) { return s.tp.L.filter(r => r.k === 'band' && !r.ag); }
// 밴드 지망생 가운데 파트(pts)가 맞고 아직 사람이 아닌 사람 — 내 나이(a)와 가까운 차례 (나이 차이가 같으면 섞어서)
function tpBandNear(s, pts, a) {
  tpEnsure(s);
  const y = calY(s);
  return U.shuffle(s.tp.L.filter(r => r.k === 'band' && !r.ag && !s.people[r.id] && pts.includes(r.pt))).sort((p, q) => Math.abs(y - p.by - a) - Math.abs(y - q.by - a));
}
// 밴드 지망생 한 명을 밴드 사람으로 (music.js — 기획사 밴드 연습생 동기 · 밴드 데뷔조 · 들어가는 인디 밴드의 멤버). 파트 k의 예전 목표 T, cp면 셋에 하나는 작곡(T−6)도 (예전 bandMate와 같게)
//   그 파트 지망생이 없으면 null (부른 쪽이 예전처럼 만든다)
function tpBandMate(s, k, T, o, a, cp) {
  const r = tpBandNear(s, [k], a)[0];
  if (!r) return null;
  const x = tpMate(s, r, o, Object.assign({ [k]: T }, cp && U.chance(0.3) ? { compose: T - 6 } : {}), tpZ(s, r, tpBandRef(s)));
  x.part = k;
  return x;
}
// 구인 글을 보고 연락해 온 사람 (music.js band_cands): 그 파트 지망생 가운데 내 나이와 가까운 n명. V: 예전 실력(바탕 ± 벌어지는 폭) — 풀에서 잘하던 사람이 높은 쪽을 맡는다
//   셋에 하나는 작곡도 한다 (파트 실력 −6쯤 — 예전 bandMate와 같게). 보여 주는 차례는 섞는다 (차례로 실력이 새지 않게)
function tpBandAd(s, k, n, a, V, o) {
  const C = tpBandNear(s, [k], a).slice(0, n), R = tpBandRef(s), Z = C.map(r => tpZ(s, r, R));
  const W = V.slice(0, C.length).map(v => v + U.normal(0, TP_LIFT.sd)).sort((p, q) => q - p), I = C.map((r, i) => i).sort((p, q) => Z[q] - Z[p]);
  return U.shuffle(I.map((i, j) => {
    const r = C[i], x = tpMakeP(s, r, Object.assign({ aff: 45 }, o));
    tpSkSet(s, x, k, W[j]);
    if (U.chance(0.3)) tpSkSet(s, x, 'compose', W[j] - 6 + U.normal(0, 4));
    x.ind = true; x.contactT = s.t; x.part = k;
    tpTake(s, [r.id]);
    return x;
  }));
}
// ── 버츄얼 아이돌 ──
// 버츄얼 아이돌 동기 (vidol.js viAddMate): 버츄얼 지망생 가운데 그 회사(ag)가 뽑은 한 명 (tpPick — 그 회사 크기 · 눈). 지망생이 없으면 null
//   실력은 예전(work.js makeIndustry '버튜버')처럼 예능 20~70 · 노래 10~60 사이에 고르게 — 풀에서의 순위(z)를 얹어 그 자리를 정한다. 한계는 레벨 위로 0~15 (예전과 같게)
function tpVtMate(s, ag) {
  tpEnsure(s);
  const k0 = ag.tier || 1, r = tpPick(s, 'vt', null, 1, k0, TP.te[k0])[0];
  if (!r) return null;
  const z = tpZ(s, r, s.tp.L.filter(x => x.k === 'vt' && !x.ag)), a = TP_LIFT.rz, b = Math.sqrt(1 - a * a);
  const x = tpMakeP(s, r, { rel: '업계', job: '버튜버', aff: 50 });
  for (const [k, lo] of [['variety', 20], ['vocal', 10]]) { const l = Math.round(lo + 50 * U.phi(a * z + b * U.normal(0, 1))); learnSkill(s, x, k, l); Object.assign(x.sk[k], { lv: l, best: l, pot: Math.max(l, Math.min(100, l + U.int(0, 15))) }); }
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
  const R = Math.random;
  Math.random = () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = R; }
}
// 레이블이 영입할 만한 소속 없는 음악가가 모자라면 지망생들이 새로 활동을 시작한다 (업계 목록에 들어간다 — label.js lbActs0)
//   밴드: 지망생 4~5명이 소속 없이 (tpDebut). 싱어송라이터: 기타 · 키보드를 치며 노래도 하는 지망생 한 명 (17세부터 — 밴드가 데뷔하는 나이와 같게)
//   싱어송라이터 실력은 기획사 솔로 가수와 같은 눈금으로 (tpSk 'solo' — 기타 · 키보드 실력으로)
function npcIndie(s, type) {
  if (type === 'band') return tpDebut(s, 'band', true);
  tpEnsure(s);
  const y = calY(s), C = s.tp.L.filter(r => r.k === 'band' && !r.ag && !s.people[r.id] && (r.pt === 'guitar' || r.pt === 'keyboard') && r.sk.vocal && y - r.by >= TP.deb.band[0]);
  if (!C.length) return null;
  const r = U.pick(C);
  tpGone(s, r); wFromTp(s, r); s.tp.L = s.tp.L.filter(x => x !== r);
  return npcMake(s, 'solo', true, { n: r.n, g: r.g, by: r.by, sk: tpSk('solo', r.sk[r.pt][0]), ag: '소속 없음', pi: [r.id] });
}
// 회사 · 레이블을 떠난 그룹 · 음악가는 업계 목록으로 돌아간다 (company.js hireEnd · label.js lbRelease — coNpcBack). o: { f, n 이름, g, by, mb 멤버 이름, pi 멤버 사람 id, ag 소속, fans, sk 실력, dy 데뷔한 해, io }
//   데뷔한 지 2년이 안 됐으면 신인, 아니면 시기는 처음 만든 인물처럼 섞는다 (npcMake). 팬은 회사에서 모은 그대로
//   n.pi: 멤버는 사람으로 남아 있다 — 다음에 이 팀을 다시 데려오면 새로 만들지 않고 그 사람들을 쓴다 (company.js hireSeedGroup · label.js lbMakeAct)
function npcBack(s, o) {
  if (!npcOn(s) || !NPC_F[o.f]) return null;
  // v290: 멤버 사람 번호(pi)는 npcMake가 세계에 이어 둔다 (그 사람들의 가벼운 기록도 — wPpl). 업계 목록의 활동은 돌아온 해에 다시 시작한다 (내 회사 · 레이블에 있던 동안은 지난 활동에 넣지 않는다)
  const n = npcMake(s, o.f, calY(s) - o.dy < 2, { n: o.n, g: o.g, by: o.by, sk: o.sk != null ? o.sk : 52, ag: o.ag, mb: o.mb, io: o.io, pi: o.pi && o.pi.length ? o.pi : null, ys: calY(s) });
  npcSetFans(n, Math.max(1, o.fans || 0));
  return n;
}
// ───── v291: 자녀로 이어 하기 — 업계 · 연습생 풀 · 세계를 넘긴다 (family.js continueAs) ─────
// 사용자 (기획서): 자녀에게 넘겨도 사람 · 회사 · 학교 · 그룹 · 작품 · 기록이 그대로 이어진다 (예전에는 업계 · 풀이 통째로 새로 만들어졌다)
//   자녀의 달 번호(ns.t — 자녀 나이 × 12)는 부모(s.t)와 다르고 달력(연 · 월)은 같다. 그래서 '몇 번째 달' 값만 D = ns.t − s.t만큼 옮긴다 (기간 · 개월 수 · 연도는 그대로)
//     업계: 한 달을 마친 달(mt) · 컴백을 미리 정한 달(pt) · 기록마다 시기가 된 달(pt) · 히트 낸 달(hitT) · 낸 곡의 달(rl.t) · 미리 정한 컴백(cb.t · cb.rl.t). 풀: 한 달을 마친 달(mt) · 만든 달(t0) · 기획사에 들어간 달(am)
//     옮긴 뒤에도 그달을 마친 것으로 남는다 (mt = ns.t) — 넘긴 달을 다시 하지 않는다
//   나와의 관계(아는 사람 · 관심 · 사이 · 라이벌 · 동기 · 소식에 나온 달 · 응원 · 맞대결 · 데뷔 동기 · 내 오디션에서 본 것)는 지운다 — 자녀는 처음 만나는 사이다
//   세계(s.w)는 달 값이 없어 그대로 넘긴다 (사람 번호 차례 c도 이어져 번호가 겹치지 않는다)
function npcCarry(s, ns) {
  const D = ns.t - s.t, sh = (o, k) => { if (o && typeof o[k] === 'number') o[k] += D; };
  if (npcOn(s)) {
    const N = ns.npc = s.npc, seen = new Set();
    sh(N, 'mt'); sh(N, 'pt');
    delete N.nm; delete N.nc; delete N.debT; delete N.cl; delete N.cw;
    N.deb = {};
    for (const n of N.L) {
      sh(n, 'pt'); sh(n, 'hitT');
      // 같은 곡 기록을 두 번 옮기지 않게 (미리 정한 컴백의 곡이 낸 곡과 같은 것일 수 있다)
      for (const o of [n.rl, n.cb, n.cb && n.cb.rl]) if (o && !seen.has(o)) { seen.add(o); sh(o, 't'); }
      for (const k of ['kn', 'fol', 'rk', 'rkT', 'nt', 'chT']) delete n[k];
      n.r = 0;
    }
  }
  if (tpOn(s)) {
    const P = ns.tp = s.tp;
    sh(P, 'mt'); sh(P, 't0');
    for (const r of P.L) { sh(r, 'am'); delete r.ap; delete r.ac; }
  }
  if (wOn(s)) ns.w = s.w;
  // 창을 내려 둔 채 끝난 오디션 · 영입 후보(진짜 사람 'cand')는 정리한다 — 남아 있으면 같은 번호의 풀 기록이 자녀 인생 내내 어디에도 못 간다 (company.js coClean, 켄고 검수)
  if (typeof coClean === 'function' && ns.people) coClean(ns, Object.keys(ns.people), []);
}
// ───── 세계 (14 세계 · 교육 개편 — 14-1 세계 바탕, v290) ─────
// 사용자 (2026-12-07 기획서): 게임 속 사람 · 회사 · 학교가 내가 무엇을 하든 스스로 자라고 바뀌는 세계. 한 번 생긴 사람은 200년이 지나도 지워지지 않는다
//   자세한 기록 모양 · 규칙 · 숫자는 저장소의 세계-설계.md. 아티팩트의 index.html을 고치지 않으려고 새 파일 대신 여기에 둔다
// s.w: { v 기록 형식, id 세계 번호(자녀에게 넘겨도 그대로), y0 세계를 만든 해, ti 재능 순서, c 사람 번호 차례, P 사람(가벼운 기록), T 업계 목록을 떠난 활동 }
//   P[번호]: { id, n 이름, g 성별, by 태어난 해, j 하는 일(업계 분야), tm 지금 활동(업계 기록 id), ys 그 활동을 시작한 해, pt 밴드 파트,
//             st 1 은퇴 · 2 세상을 떠남, dy 세상을 떠난 해, h 지난 활동 [[시작한 해, 끝난 해, 끝난 활동 열쇠(T의 열쇠 — 팀이 아직 활동 중이면 그 업계 기록 id, 팀이 끝나면 T에 생긴다)], …], lk 외모 · tr 성격 · tl 재능 · sk { 특기: [레벨, 한계] } · so 환생 (아는 것만) }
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
function wNew(s, o) { const w = wEnsure(s), r = Object.assign({ id: 'h' + (++w.c).toString(36) }, o); w.P[r.id] = r; return r; }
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
  if (x.soul) r.so = x.soul;
  if (sk && x.sk && Object.keys(x.sk).length) { r.sk = {}; for (const k in x.sk) r.sk[k] = [Math.round(x.sk[k].lv * 10) / 10, x.sk[k].pot]; }
  return r;
}
// 진짜 사람의 가벼운 기록 — 없으면 만든다 (내 회사 · 레이블에서 업계로 돌아간 사람 등). 특기도 그때의 것으로
function wReg(s, x) {
  const w = wEnsure(s);
  if (!w.P[x.id]) w.P[x.id] = { id: x.id, n: x.name, g: x.g, by: x.by };
  return wSeen(s, x, true);
}
// 세계의 사람(r)을 진짜 사람(x — 같은 번호로 막 만든 사람)으로: 아는 것을 그대로 옮긴다 (이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 환생). 모르는 것은 x를 보고 채운다
//   특기는 아직 부른 쪽이 예전처럼 정한다 (회사 맡기 · 레이블 영입 후보의 눈금 — 14-2에서 실제로 자란 값으로 바꾼다)
//   성격 · 재능을 바꿨으면 숨은 마음(포부 · 충성)을 다시 정한다 (번호로 정한 난수라 어디서 만나도 같다 — tpMakeP와 같게, 켄고 검수)
function wApply(s, x, r) {
  x.name = r.n; x.g = r.g; x.by = r.by;
  if (r.lk != null) x.look = wLook(r);
  const ch = !!(r.tr || r.tl);
  if (r.tr) x.trait = r.tr;
  if (r.tl) x.tal = wTal(s, r);
  if (r.so) x.soul = r.so;
  if (ch) { delete x.amb; delete x.loy; drvOf(x); }
  wSeen(s, x);
  return x;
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
    r.j = n.f; r.tm = n.id; r.ys = ys;
    if (r.st === 1) delete r.st;
  });
}
// 업계 목록을 떠난다 (은퇴 · 해체 'out' · 내 회사가 데려감 'co' · 내 레이블과 계약 'lb'): 지우지 않고 끝난 활동으로 남긴다
//   그 사람들의 지난 활동에 적는다 (분야 · 이름은 끝난 활동에 한 번만 — 멤버마다 되풀이하지 않고, 이름이 같은 활동끼리도 가린다). 은퇴 · 해체면 은퇴한 사람이 된다 (내 회사 · 레이블로 간 사람은 거기서 활동한다)
function wEnd(s, n, why) {
  const w = wEnsure(s), y = calY(s), e = { f: n.f, n: n.n, by: n.by, ag: n.ag, pi: (n.pi || []).slice(), y1: y, why };
  if (n.fans != null) e.fans = Math.round(n.fans);
  if (n.sk != null) e.sk = n.sk;
  w.T[n.id] = e;
  for (const id of e.pi) {
    const r = w.P[id];
    if (!r || r.tm !== n.id) continue;
    (r.h = r.h || []).push([r.ys != null ? r.ys : n.by, y, n.id]);
    delete r.tm; delete r.ys;
    if (why === 'out') r.st = 1;
  }
}
// ───── v292: 세계 사람의 나이 듦과 죽음 (해마다 — game.js onNewYear → wYear) ─────
// 가벼운 기록만 본다 (같은 번호의 진짜 사람은 예전처럼 — 지금 게임에서는 부모님만 세상을 떠난다. 14-10 인간관계에서 함께 본다)
//   한 해에 세상을 떠날 확률은 부모님과 같은 눈금 (game.js onBirthday): 일흔 전에는 0.08%에서 마흔을 넘으면 한 살마다 0.02%p씩 더 (50세 0.28% · 65세 0.58%), 일흔부터 (나이 − 68) × 2%
//   난수는 세계 번호 · 사람 번호 · 그해로 정한다 — 다른 난수의 차례를 바꾸지 않고, 같은 해를 다시 굴려도 같다
function wDieP(a) { return a >= 70 ? (a - 68) * 0.02 : 0.0008 + Math.max(0, a - 40) * 0.0002; }
function wYear(s) {
  if (!wOn(s)) return;
  const w = s.w, y = calY(s);
  for (const id in w.P) {
    const r = w.P[id];
    // 태어난 해가 숫자가 아니면(있으면 안 되는 일) 살아남게 비교한다 (켄고 검수)
    if (r.st === 2 || s.people[id] || !(seedRnd(idSeed(w.id + ':' + id + ':' + y))() < wDieP(y - r.by))) continue;
    r.st = 2; r.dy = y;
    if (r.tm) wGone(s, r, y);
  }
  wArc(s, y);
}
// 업계에서 활동하던 사람이 세상을 떠나면: 혼자 하던 활동은 끝나고, 팀이면 그 멤버만 빠진다 (멤버가 아무도 안 남으면 팀도 끝난다). 소식은 관심 인물일 때만 (npcNews)
//   팀에서 빠진 멤버의 지난 활동 열쇠는 아직 활동 중인 기록 id다 (그 팀이 끝나면 끝난 활동 T에 생긴다)
function wGone(s, r, y) {
  const n = npcBy(s, r.tm), i = n && n.pi ? n.pi.indexOf(r.id) : -1;
  if (!n || i < 0) { delete r.tm; delete r.ys; return; }
  const team = !!NPC_F[n.f].team;
  //   버튜버는 캐릭터 이름이라 '활동을 마쳤다'로 (켄고 검수)
  if (n.pi.length <= 1) { npcOut(s, n, team ? `마지막 멤버 ${josa(r.n, '이가')} 세상을 떠나 활동을 마쳤다.` : n.f === 'vtuber' ? '활동을 마쳤다.' : '세상을 떠났다.', true, team); return; }
  (r.h = r.h || []).push([r.ys != null ? r.ys : n.by, y, n.id]);
  delete r.tm; delete r.ys;
  n.pi.splice(i, 1);
  if (n.mb && n.mb.length > i) n.mb.splice(i, 1);
  const x = `멤버 ${josa(r.n, '이가')} 세상을 떠났다.`;
  if (n.rk && !n.fol) addLog(s, `${NPC_F[n.f].ic} ${n.n}의 ${x}`, 'news'); else npcNews(s, n, x, true, true);
}
// ───── v293: 기록 보관함 (해마다 — wYear 끝에) ─────
// 오래된 기록을 본 저장에서 빼서 보관함(브라우저 큰 저장소의 따로 된 칸)으로 옮긴다: 세상을 떠난 지 W_ARC년이 지난 사람(진짜 사람은 빼고) · 끝난 지 W_ARC년이 지난 활동
//   은퇴한 사람은 옮기지 않는다 (나중에 트레이너 · 교사 · 대표로 돌아올 수 있다 — 세상을 떠난 뒤에 옮긴다)
//   한 해에 한 묶음: 묶음 이름은 '그해:표' (표는 만든 때로 정한 글자 — 되돌려 같은 해를 다시 굴려도 앞 흐름의 묶음을 덮지 않는다). 보관함의 열쇠는 'arc:세계 번호:묶음 이름' (game.js arcKey)
//   w.ar: 이 세계의 묶음 이름 차례 · w.aq: 아직 보관함에 다 쓰지 못한 묶음 (본 저장에 함께 있다 — 보관함에 다 쓴 다음 저장 때 뺀다, game.js save · arcPrune)
//   보관함을 못 쓰는 곳(예전 저장 칸 · 시험용 서버)에서는 w.aq에 그대로 있어 본 저장과 함께 남는다 (잃지 않는다)
//   옮긴 기록을 가리키는 열쇠(지난 활동 h의 열쇠 · 끝난 활동의 멤버 pi)는 그대로 둔다. 찾을 때는 본 저장 → 보관함 차례로 본다 (검색 창은 14-3)
const W_ARC = 10;
let W_TK = 0;
function wArc(s, y) {
  const w = s.w, P = {}, T = {};
  let n = 0;
  for (const id in w.P) { const r = w.P[id]; if (r.st === 2 && r.dy <= y - W_ARC && !s.people[id]) { P[id] = r; n++; } }
  for (const id in w.T) if (w.T[id].y1 <= y - W_ARC) { T[id] = w.T[id]; n++; }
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
  for (const n of s.npc.L) if (NPC_F[n.f] && (!n.pi || !n.pi.length || n.pi.some(id => !s.w.P[id]))) npcSeeded(n.id + ':w', () => wPpl(s, n, n.pi, NPC_F[n.f].team ? n.by : y - ({ rookie: 0, rise: 3, peak: 7, fall: 12, rest: 5 }[n.ph] || 0)));
}
// 세계의 크기 (봇 · 시험에서 본다): 사람 수(지금 활동 · 은퇴 · 세상을 떠남) · 끝난 활동 수 · 기록마다 글자 수
function wStat(s) {
  const w = wOn(s) ? s.w : null, P = w ? Object.values(w.P) : [], j = o => o ? JSON.stringify(o).length : 0;
  return { P: P.length, act: P.filter(r => r.tm).length, ret: P.filter(r => r.st === 1).length, dead: P.filter(r => r.st === 2).length, T: w ? Object.keys(w.T).length : 0, ar: w && w.ar ? w.ar.length : 0, aq: w && w.aq ? Object.keys(w.aq).length : 0, bAq: j(w && w.aq), people: Object.keys(s.people).length, npc: npcOn(s) ? s.npc.L.length : 0, tp: tpOn(s) ? s.tp.L.length : 0, bW: j(w), bNpc: j(s.npc), bTp: j(s.tp), bPeople: j(s.people), bAll: j(s) };
}
