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
const NPC_AG = ['루멘 엔터', '하늘소리', '블루도어', '스튜디오 온', '모노리스', '페이퍼문', '소속 없음', '소속 없음'];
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
function npcMake(s, f, rookie) {
  const F = NPC_F[f], nm = npcName(s, f), y = calY(s);
  const ph = rookie ? 'rookie' : U.wpick(['rookie', 'rise', 'peak', 'fall'], x => ({ rookie: 2, rise: 3, peak: 3, fall: 2 })[x]);
  const sk = Math.round(U.clamp(U.normal(rookie ? 48 : 58, 14), 20, 96));
  const base = { rookie: 12, rise: 38, peak: 68, fall: 45 }[ph];
  const yrs = { rookie: 0, rise: 3, peak: 7, fall: 12 }[ph] + U.int(0, 3);
  const n = { id: 'n' + U.uid(), f, n: nm.n, g: nm.g, by: F.team ? y - yrs : y - yrs - U.int(18, 26), sk, pop: Math.round(U.clamp(base + (sk - 55) * 0.5 + U.normal(0, 8), 2, 98)), ps: U.pick(Object.keys(NPC_PS)), ph, pt: s.t, ag: f === 'webtoon' || f === 'webnovel' ? '' : U.pick(NPC_AG), r: 0 };
  // v283: 업계 가수는 지금까지 활동해 온 것처럼 팬을 쌓아서 시작한다 (인기는 그 팬 수에서 나온다)
  if (NPC_FANM[f]) npcCareer(n, rookie ? 0 : yrs);
  s.npc.L.push(n);
  return n;
}
// v283: 새 신인이 세계에 들어오는 곳은 여기 하나다 (빈자리 채우기 · 데뷔 동기). 나중에 '세계에 늘 있는 연습생이 데뷔하는 것'으로 바꿀 때 여기만 고치면 된다
function npcDebut(s, f) { return npcMake(s, f, true); }
function npcInit(s) {
  s.npc = { L: [], nm: 0, nc: 0, deb: {}, c3: 1, c4: 1 };
  for (const f of NPC_FIDS) for (let i = 0; i < NPC_F[f].cnt; i++) npcMake(s, f, false);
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
    } else if (n.ag !== '' && U.chance(ps === 'amb' ? 0.006 : 0.003)) { n.ag = U.pick(NPC_AG.filter(a => a !== n.ag)); npcNews(s, n, npcMoveLine(n)); }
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
function npcOut(s, n, line) {
  npcNews(s, n, line, true);
  // v232: 라이벌로 지낸 기간에 맞춰 말한다 (n.rkT: 그 사이가 된 달. 예전 저장에는 없다). 1년 안 · 4년 안 · 그보다 오래
  const ry = n.rkT != null ? (s.t - n.rkT) / 12 : null, rv = ry == null ? ' 서로 겨루던 상대였다.' : ry < 1 ? ' 얼마 전 맞붙었던 상대였다.' : ry < 4 ? ' 한동안 겨뤄 온 상대였다.' : ' 오래 겨뤄 온 상대였다.';
  if (n.rk || n.fol) addLog(s, `${NPC_F[n.f].ic} ${josa(n.n, '이가')} 업계를 떠났다.${n.rk === 'rival' ? rv : n.rk ? ' 가깝게 지내던 사이였다.' : ''}`, 'news');
  s.npc.L.splice(s.npc.L.indexOf(n), 1);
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
    s.npc.deb[f] = calY(s);
    if (vet) continue;
    const R = npcList(s, f).filter(n => n.ph === 'rookie' && s.t - n.pt <= 18);
    while (R.length < 2) R.push(npcDebut(s, f));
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
//   지망생마다 수준이 다르다: 평범한 지망생 · 꽤 잘하는 지망생 · 아주 뛰어난 지망생이 섞여 있다 (예전 작은 · 중간 · 큰 회사 오디션 지원자와 같은 크기 — mix)
//   오디션: 지망생이 각자 어디에 지원할지 고른다 — 잘하는 지망생일수록 큰 회사부터 지원하고 작은 회사에는 잘 안 온다. 헤드헌터 · 내 스카우트 눈이 좋으면 직접 찾아가 데려오기도 한다
//     회사가 클수록 지원자가 많이 오고, 1차에서 본 사람 가운데 잘하는 사람이 최종에 오른다. 헤드헌터 · 내 눈이 좋을수록 숨은 원석(성장성)을 더 잘 알아본다
//   최종에 올랐다가 안 뽑힌 사람은 풀에 그대로 남고, 1년이 지나면 다시 지원할 수 있다 (같은 회사에 다시 오면 '다시 지원'). 뽑힌 사람은 풀을 떠나 연습생이 된다
//   처음 쓸 때(오디션 · 회사 맡기) 만든다. 그 전부터 세계에 있던 사람들이라, 나이가 고르게 섞이고 나이만큼 연습해 온 실력으로 들어온다
//   기록: { id 사람이 될 때 쓰는 id, k 'idol' · 'band' · 'vt', g 성별, by 태어난 해, n 이름, lk 외모 말(외모 목록의 자리 — 환생으로 목록에 없는 말이면 그 말), tr 성격, tl 재능(s.tp.ti 순서), sk { 특기: [레벨, 성장성] }, pt 밴드 파트,
//          so 환생한 영혼(처음 사람이 될 때 정한다 — 0이면 아님), ap 마지막으로 최종에 오른 달, ac 그때 지원한 회사 이름 }
//   s.tp: { ti 재능 순서, L 기록, t0 풀을 만든 달, mt 지망생의 한 달을 마친 달, su 풀을 떠난 지망생의 영혼 (한 영혼은 한 사람만 — person.js soulMaybe) }
const TP = {
  // 풀 인원 (성별 반반)과 지원하는 나이 — 그 나이를 넘기면 떠난다
  n: { idol: 300, band: 60, vt: 60 },
  age: { idol: [12, 19], band: [15, 24], vt: [16, 25] },
  // 그 일에 맞는 재능 (오디션 지원자는 이 재능이 조금 더 있다 — 예전 coCand와 같다)
  boost: { idol: ['music', 'voice', 'rhythm', 'looks', 'star', 'athletic'], band: ['music', 'rhythm', 'hands', 'star'], vt: ['voice', 'humor', 'express', 'star', 'music'] },
  // 지망생 실력을 볼 때 보는 특기 (밴드는 자기 파트와 보컬 가운데 잘하는 하나, 다른 쪽은 잘하는 두 개 — 환생 · 피아노처럼 그 일과 상관없는 특기는 보지 않는다)
  sk: { idol: ['vocal', 'dance', 'rap'], vt: ['variety', 'vocal', 'game', 'acting', 'dance'] },
  // quit: 달마다 그만두는 확률 · gr: 달마다 자라는 빠르기 · cd: 다시 지원할 수 있는 달 수 · add: 빈자리마다 이달에 새 지망생이 들어올 확률
  quit: 0.004, gr: 0.15, cd: 12, add: 0.25,
  // mix: 새 지망생이 평범한 · 꽤 잘하는 · 아주 뛰어난 지망생일 몫
  mix: [0, 0.5, 0.3, 0.2],
  // app: 그 크기의 회사에 지원하는 문턱 (지망생 수준이 이보다 높으면 잘 안 온다 — as 기울기, 큰 회사에는 다 온다) · ah: 헤드헌터 · 내 눈이 그런 사람을 데려오는 몫
  app: [0, -0.35, 0.9, 99], as: 2.5, ah: 0.15,
  // see: 1차에서 회사가 보는 사람 수 (최종 인원의 몇 배 — 소형 · 중형 · 대형). 헤드헌터 · 내 눈이 좋으면 더 많이 본다
  //   봇에서 맞춘 것 (기획사 1,500개): 작은 회사 지원자 문턱 -0.2 · 1.2배면 첫 성공 19.1%, -0.5 · 1배면 14.1%, 지금 값이면 17.3% (v283 17.2%)
  see: [0, 1.1, 4, 20],
  // 지망생 수준 · 최종에 올릴 사람을 고르는 눈: s 나이에 비한 실력 · t 그 일에 맞는 재능(te — 헤드헌터 · 내 눈만큼 더) · p 성장성(pe — 헤드헌터 · 내 눈만큼 더) · nz 잘못 보는 정도
  w: { s: 1, t: 0.7, te: 1, p: 0.6, pe: 1.5, nz: 0.5 },
};
function tpOn(s) { return !!(s.tp && Array.isArray(s.tp.L)); }
function tpLook(r) { const L = r.g === '여' ? LOOKS_F : LOOKS_M; return typeof r.lk === 'number' ? L[r.lk % L.length] : r.lk; }
function tpTal(s, r) { const o = {}; s.tp.ti.forEach((k, i) => { o[k] = r.tl[i]; }); for (const k of TALENT_IDS) if (o[k] == null) o[k] = 45; return o; }
// 새 지망생: a세, 그 나이만큼 연습해 온 실력. 수준(q: 1 평범 · 2 꽤 잘함 · 3 아주 뛰어남)은 예전 작은 · 중간 · 큰 회사 오디션 지원자(coCand)와 같은 크기
function tpNew(s, k, g, a) {
  const q = U.wpick([1, 2, 3], x => TP.mix[x]), by = calY(s) - a, tal = randTalents(), p = { tal }, base = 2 + (a - 12) * 1.2 + (q - 1) * 4, sk = {};
  for (const x of TP.boost[k]) if (U.chance(0.35 + q * 0.12)) tal[x] = Math.min(97, tal[x] + U.int(2, 10) + (q - 1) * 5);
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
  const r = { id: 'p' + U.uid(), k, g, by, n: genName(g, by), lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: s.tp.ti.map(x => tal[x]), sk: {} };
  for (const x in sk) { const l = Math.round(U.clamp(U.normal(sk[x], 4), 1, 60)); r.sk[x] = [l, Math.round(U.clamp(Math.max(l + 4, rollPot(p, x) + [0, -6, -1, 4][q]), 1, 100))]; }
  if (pt) r.pt = pt;
  s.tp.L.push(r);
  return r;
}
function tpInit(s) {
  s.tp = { ti: TALENT_IDS.slice(), L: [], t0: s.t };
  for (const k in TP.n) for (const g of ['여', '남']) for (let i = 0; i < TP.n[k] / 2; i++) tpNew(s, k, g, U.int(TP.age[k][0], TP.age[k][1]));
}
function tpEnsure(s) { if (!tpOn(s)) tpInit(s); }
// 한 달: 보이지 않게 자라고, 나이가 차거나 그만두면 떠나고, 빈자리는 어린 지망생이 채운다 (풀을 쓰기 시작한 저장만)
function tpMonth(s) {
  if (!tpOn(s) || s.tp.mt === s.t) return;
  s.tp.mt = s.t;
  const y = calY(s), L = s.tp.L;
  for (let i = L.length - 1; i >= 0; i--) {
    const r = L[i];
    if (y - r.by > TP.age[r.k][1] || U.chance(TP.quit)) { if (r.so) (s.tp.su = s.tp.su || []).push(r.so); L.splice(i, 1); continue; }
    const p = { tal: tpTal(s, r) };
    for (const k in r.sk) {
      const v = r.sk[k], dim = Math.pow(Math.max(0, 1 - v[0] / Math.max(1, v[1])), 1.1);
      v[0] = Math.round(Math.min(Math.max(v[0], v[1]), v[0] + TP.gr * skillSpeed(p, k) * dim * U.fl(0.5, 1.5)) * 100) / 100;
    }
  }
  for (const k in TP.n) for (const g of ['여', '남']) {
    const A = TP.age[k], need = TP.n[k] / 2 - L.filter(r => r.k === k && r.g === g).length;
    for (let i = 0; i < need; i++) if (U.chance(TP.add)) tpNew(s, k, g, A[0] + Math.min(A[1] - A[0] - 1, Math.floor(Math.abs(U.normal(0, 1.5)))));
  }
}
// 지망생 수준을 보는 것: [나이에 비한 실력(잘하는 특기 두 개), 그 일에 맞는 재능, 성장성]
function tpView(s, r, y) {
  const a = y - r.by, base = 2 + (a - 12) * 1.2, ks = r.k === 'band' ? [r.pt, 'vocal'] : TP.sk[r.k] || [], V = ks.filter(k => k && r.sk[k]).map(k => r.sk[k]);
  const top = V.map(v => v[0]).sort((p, q) => q - p).slice(0, r.k === 'band' ? 1 : 2), tl = tpTal(s, r);
  return [top.reduce((p, q) => p + q, 0) / Math.max(1, top.length) - base, TP.boost[r.k].reduce((p, q) => p + tl[q], 0) / TP.boost[r.k].length, V.reduce((p, q) => p + q[1], 0) / Math.max(1, V.length)];
}
// 오디션 · 회사를 맡을 때: 회사가 1차에서 본 지망생 가운데 최종에 오를 n명을 골라 사람으로 만든다 (g: 성별, 없으면 무관)
//   풀에서는 아직 떠나지 않는다 — 뽑으면 tpTake. 최종에 오른 것은 기록에 남긴다 (mark — 1년 뒤에 다시 지원할 수 있다)
function tpAud(s, t, kind, g, n, met, mark) {
  tpEnsure(s);
  const f = coFOfKind(kind), tier = coGrpTier(t, f), cd = coStaff(s, 'cast', f)[0], eye = cd ? lv(cd, 'scout') : 0, my = coMyEye(s, t, f);
  const h = 1 - (1 - 0.95 * coHHc(eye)) * (1 - 0.6 * my), y = calY(s), A = TP.age[kind];
  const E = s.tp.L.filter(r => r.k === kind && (!g || r.g === g) && y - r.by >= A[0] && y - r.by <= A[1] && !(r.ap != null && s.t - r.ap < TP.cd) && !s.people[r.id]);
  if (!E.length || n <= 0) return [];
  const V = E.map(r => tpView(s, r, y)), M = [0, 1, 2].map(j => V.reduce((p, v) => p + v[j], 0) / V.length);
  const D = [0, 1, 2].map(j => Math.sqrt(V.reduce((p, v) => p + (v[j] - M[j]) * (v[j] - M[j]), 0) / V.length) || 1), z = (i, j) => (V[i][j] - M[j]) / D[j], W = TP.w;
  // 지망생이 지원할지 고른다: 자기 수준(Q)이 회사 크기에 비해 높으면 잘 안 온다. 헤드헌터 · 내 눈이 좋으면 직접 찾아가 데려오기도 한다
  const Q = i => (W.s * z(i, 0) + W.t * z(i, 1) + W.p * z(i, 2)) / (W.s + W.t + W.p);
  const ap = E.map((r, i) => i).filter(i => { const p = 1 / (1 + Math.exp(TP.as * (Q(i) - TP.app[tier]))); return U.chance(p + (1 - p) * TP.ah * h); });
  const m = Math.min(ap.length, Math.max(n, Math.round(n * TP.see[tier] * (1 + h))));
  const top = U.shuffle(ap).slice(0, m).map(i => [i, W.s * z(i, 0) + (W.t + W.te * h) * z(i, 1) + (W.p + W.pe * h) * z(i, 2) + U.normal(0, W.nz)]).sort((p, q) => q[1] - p[1]).slice(0, n);
  // 최종에 오른 사람은 순서를 섞는다 (숨은 수준이 순서로 새지 않게)
  return U.shuffle(top).map(([i]) => { const r = E[i], x = tpPerson(s, r, t, met); if (mark) { r.ap = s.t; r.ac = t.name; } return x; });
}
// 지망생을 사람으로 만든다 (지원자 'cand'). 처음 사람이 될 때 환생인지 정하고, 그 뒤로는 같은 얼굴 · 성격 · 재능 그대로
function tpPerson(s, r, t, met) {
  const x = makePerson(s, { id: r.id, g: r.g, by: r.by, name: r.n, rel: '업계', job: '연습생 지원자', aff: 40, tal: tpTal(s, r), met, look: tpLook(r), trait: r.tr });
  if (r.so == null) {
    soulMaybe(s, x, {});
    r.so = x.soul || 0;
    // 환생이면 영혼의 성격 · 재능으로 숨은 마음(포부 · 충성)을 다시 정한다 (다음에 사람이 될 때도 같은 값)
    if (x.soul) { const i = (r.g === '여' ? LOOKS_F : LOOKS_M).indexOf(x.look); r.by = x.by; r.lk = i >= 0 ? i : x.look; r.tr = x.trait; r.tl = s.tp.ti.map(k => x.tal[k]); delete x.amb; delete x.loy; drvOf(x); }
  } else if (r.so) x.soul = r.so;
  for (const k in r.sk) { const v = r.sk[k]; if (!has(x, k)) learnSkill(s, x, k, v[0]); Object.assign(x.sk[k], { lv: v[0], best: v[0], pot: v[1] }); }
  // 환생으로 배운 특기 · 함께 배우는 특기(피아노 · 키보드)도 기록에 남긴다 (다음에 사람이 될 때 같게)
  for (const k in x.sk) if (!r.sk[k]) r.sk[k] = [Math.round(x.sk[k].lv * 100) / 100, x.sk[k].pot];
  x.co = { f: coFOfKind(r.k), role: 'cand', kind: r.k, part: r.pt || null };
  if (t && r.ac === t.name) x.co.re = 1;
  return x;
}
// 뽑힌 사람은 풀을 떠난다
function tpTake(s, ids) { if (tpOn(s) && ids && ids.length) s.tp.L = s.tp.L.filter(r => !ids.includes(r.id)); }
