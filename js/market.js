'use strict';
// ───── 시장 (14 세계 · 교육 개편 — 14-6 시장 경쟁, v329~) ─────
// 사용자 (2026-12-11): 차트 · 음악방송 1위 · 시상식 · 시청률 · 관객 · 웹툰 순위가 같은 때 나온 실제 작품끼리의 경쟁이 된다. 자세한 것은 저장소의 세계-설계.md 12장
//   "차트는 100위 그대로, 지어낸 곡은 0" — 새 곡 · 오래 남는 히트곡 · 팬덤 큰 팀의 수록곡으로 채운다
// ───── v329: 음원 차트의 모든 곡이 실제 곡 ─────
// 예전 (v223~v328): 내 곡의 순위 = 이름 없는 곡 사다리(music.js CHART_LAD)에서의 자리 + 같은 때(이달 · 지난달) 곡을 낸 업계 가수 가운데 화력이 더 센 곡 수 (npc.js npcChartAbove)
//   업계 곡은 n.rl 하나(마지막 곡)의 화력을 두 달 동안 그대로 썼고, 업계 곡끼리의 순위는 어디에도 없었다
// 이제: 차트에 있는 곡을 모두 세계에 적어 둔다 (s.w.mk.S — 세대를 넘어 이어진다). 주마다 화력 순으로 줄 세운 자리가 순위다
//   업계 곡도 내 곡과 같은 주별 모양으로 식는다 (music.js CHART_WK — 둘째 주가 고점, 전반은 조금씩 · 후반은 빠르게). 8주가 지나도 빼지 않고 주마다 더 식게 둔다 (MKT.tp · tf) — 좋은 곡일수록 천천히 식어 히트곡이 오래 남는다
//   화력: 대중 청취 sp × 그 주의 크기 + 팬덤 화력 sd × 그 주의 크기 (npc.js npcSong의 sp · sd — 음악방송에서 쓰던 값과 같다. 내 곡과 같은 식: 곡의 힘 × 닿는 정도)
//   수록곡: 팬덤 화력이 큰 팀이 곡을 내면 수록곡 1~2곡이 팬덤 화력의 일부로 함께 들어온다 (MKT.bs · bd · bp) — 현실의 '줄 세우기'
//   히트곡(npc.js npcCb의 hit)은 대중 청취가 닿는 정도에 막히지 않는다 — 입소문이 터진 내 곡과 같다 (mktPut)
//   바닥(MKT.floor): 화력이 이보다 약하면 차트 밖이다 (v328까지 사다리의 100위 화력). 곡이 100개가 안 되는 주에도 아주 약한 곡이 차트에 들지 않는다
// s.w.mk: { v, c 곡 번호 차례, S 차트에 있는 곡, bw 순위를 적어 둔 마지막 주, sd 처음 채웠나 }
//   주 번호 W = 달 × 4 + 그달 몇째 주(0~3). 자녀에게 넘길 때 달 번호가 바뀌므로 함께 옮긴다 (mktCarry — npc.js npcCarry)
//   업계 곡: { id, o 업계 기록 id, a 가수 · 팀 이름, f 분야, n 제목, w0 나온 주, sp 대중 청취, sd 팬덤 화력, q 곡의 질(0~1 — 식는 빠르기), k 1 수록곡, bp 최고 순위, wn 차트에 든 주 수, n1 1위를 한 주 수 }
//   내 쪽 곡 (내 곡 · 내 회사 곡 · 참여곡 · 곁가지 곡 — music.js chartStart · chartWeek가 주마다 적는다): { id 곡 열쇠(s.chart 줄의 id), m 1, a, j 갈래, n, w0, p [주마다의 화력] }. 평가가 끝난 뒤(8주)에도 주마다 식으며 차트 줄에 남는다 (MKT.mt — 음원 몫은 없다)
// 속 순위(music.js CHART_LAD_X — 흥행 등급의 기준)는 그대로다. 실제 차트의 '순위별 화력'이 그 눈금(1위 100만 · 10위 30만 · 50위 7만 · 100위 2.5만)과 비슷하게 나오도록 식는 빠르기와 수록곡 수를 봇으로 잡았다 (아래 '재 본 것')
// 재 본 것 (봇 — 새 세계 여섯을 열 해씩, 첫 해는 빼고 주마다): 차트에 든 곡 수의 가운데 100 (가장 적은 주 37~82곡 · 100곡이 찬 주 62~91%), 수록곡 19~22% · 나온 지 8주가 넘은 곡 47~52%
//   순위별 화력의 가운데 (만): 1위 75~105 · 10위 24~34 · 50위 6.1~10.5 · 100위 2.3~4.8 (예전 눈금 100 · 30 · 7 · 2.5)
//   화력 → 순위의 가운데: 100만 1~2위 · 45만 4~7위 · 30만 7~13위 · 15만 20~34위 · 7만 44~73위 · 3.65만 75위~차트 밖 · 2.5만 96위~차트 밖 (v328까지: 1 · 5쯤 · 10 · 21~24 · 48~50 · 80쯤 · 100위쯤)
//   세계마다 꽤 다르다 (큰 팀이 몇이나 있느냐). 위쪽(10위 안)은 조금 쉬워졌고 100위 문턱은 조금 높아졌다 — 맞추지 않고 기록만 한다 (밸런스는 14-11)
//   처음에 넣었던 값 (식는 배수 0.8 + 0.14 × 질 · 팬덤 0.75, 수록곡 3만 · 9만 · 25만에서 한 곡씩 · 히트곡 보정 없음)은 100위가 찬 주가 9~19%였고 10위 화력이 17~20만이었다
const MKT_V = 1;
const MKT = {
  floor: 1.7e4,
  // 8주 뒤: 대중 청취는 주마다 tp + tpq × 곡의 질, 팬덤 화력은 주마다 tf
  tp: 0.88, tpq: 0.09, tf: 0.88,
  // 수록곡: 팬덤 화력(sd)이 bs의 값을 하나 넘을 때마다 한 곡. 팬덤 화력은 타이틀의 bd배, 대중 청취는 bp배
  bs: [6e4, 2e5], bd: [0.35, 0.25], bp: 0.15,
  // 내 쪽 곡이 평가가 끝난 뒤 주마다 식는 배수 · 이보다 오래된 곡(주)은 뺀다 · 처음 채울 때 거슬러 보는 달 수
  mt: 0.85, old: 156, seed: 12,
};
function mktW(t, w) { return t * 4 + (w || 0); }
function mktOn(s) { return typeof wOn === 'function' && wOn(s) && !!s.w.mk; }
function mktEnsure(s) {
  const w = wEnsure(s);
  if (!w.mk) w.mk = { v: MKT_V, c: 0, S: [], bw: null, t0: s.t };
  if (!w.mk.sd && typeof npcOn === 'function' && npcOn(s)) { w.mk.sd = 1; mktSeed(s); }
  return w.mk;
}
function mktNewId(mk) { return 'k' + (++mk.c).toString(36); }
// i째 주(0부터)의 크기. 8주까지는 내 곡과 같은 표, 그 뒤로는 주마다 더 식는다
function mktPubT(i, q) { const P = CHART_WK.pub; return i < P.length ? P[i] : P[P.length - 1] * Math.pow(MKT.tp + MKT.tpq * (q || 0), i - P.length + 1); }
function mktFanT(i) { const F = CHART_WK.fan; return i < F.length ? F[i] : F[F.length - 1] * Math.pow(MKT.tf, i - F.length + 1); }
// 그 곡의 W주 화력 (아직 안 나온 곡은 0)
function mktPw(e, W) {
  const i = W - e.w0;
  if (i < 0) return 0;
  if (e.p) { const n = e.p.length; return !n ? 0 : i < n ? e.p[i] || 0 : (e.p[n - 1] || 0) * Math.pow(MKT.mt, i - n + 1); }
  return e.sp * mktPubT(i, e.q) + e.sd * mktFanT(i);
}
// 곡 제목: 차트에 있는 다른 곡과 겹치지 않게
function mktTitle(s, mk) {
  let n = '';
  for (let i = 0; i < 6; i++) { n = songTitle(); if (!mk.S.some(e => e.n === n)) break; }
  return n;
}
// 업계 가수 n이 곡을 냈다 (npc.js npcMonth). rl: 그 곡 { t, w, sp, sd, pu } — 예전 저장의 곡 기록에 sp · sd가 없으면 지금 팬 수로 가늠한다 (npcShowParts)
//   W: 이 주에 바닥을 못 넘는 곡은 올리지 않는다 (처음 채울 때 — 이미 식은 옛 곡)
function mktAdd(s, n, rl, hit) {
  const mk = mktEnsure(s);
  mktPut(s, mk, n, rl, null, hit);
  // v330: 그 앨범의 음반 판매를 그해 성적에 더한다 (가요 시상식 — mktAwards)
  mktAlb(s, n.id, mktNpcAlb(n, rl.pu), n.n, n.f);
}
// hit: 히트곡 — 입소문이 터진 내 곡처럼 대중 청취가 닿는 정도에 막히지 않는다 (곡의 힘 그대로 — music.js chartPub)
function mktPut(s, mk, n, rl, W, hit) {
  const p0 = npcShowParts(n, rl), p = hit && p0.pu != null ? { sp: Math.max(p0.sp, chartPub(p0.pu)), sd: p0.sd, pu: p0.pu } : p0, q = Math.round(U.clamp(((p.pu != null ? p.pu : 60) - 70) / 20, 0, 1) * 100) / 100, w0 = mktW(rl.t, rl.w);
  const put = e => { if (W != null && mktPw(e, W) < MKT.floor) return; e.id = mktNewId(mk); e.n = mktTitle(s, mk); mk.S.push(e); };
  put({ o: n.id, a: n.n, f: n.f, w0, sp: Math.round(p.sp), sd: Math.round(p.sd), q });
  for (let j = 0; j < MKT.bs.length && p.sd >= MKT.bs[j]; j++) put({ o: n.id, a: n.n, f: n.f, w0, sp: Math.round(p.sp * MKT.bp), sd: Math.round(p.sd * MKT.bd[j]), q: 0, k: 1 });
}
// 처음 채우기 (새 인생 · 예전 저장): 지난 열두 달 동안 업계 가수들이 낸 곡 가운데 아직 차트에 남아 있을 곡. 마지막 곡(n.rl)은 그대로, 그 앞의 곡은 컴백 확률대로 지금 실력 · 팬 수로 가늠한다
//   없으면 이어 하는 첫 반 년 동안 차트가 비어 내 곡 순위가 쉬워진다
function mktSeed(s) {
  //   T1: 업계 인물이 한 달을 마친 마지막 달 (s.npc.mt — 달을 넘기는 도중이면 지난달). 그 뒤 달의 곡은 업계 인물의 한 달(npcMonth)이 올린다 (켄고 검수: 이달 곡을 가늠해 넣으면 같은 달의 진짜 컴백과 겹쳤다)
  const mk = s.w.mk, T1 = Math.min(s.t, s.npc.mt != null ? s.npc.mt : s.t - 1), W = mktW(T1, 3);
  for (const n of npcList(s)) {
    const F = NPC_F[n.f];
    if (!NPC_FANM[n.f] || typeof chartPub !== 'function') continue;
    const d0 = typeof npcD0 === 'function' ? npcD0(s, n) : -1e9, t1 = n.rl ? n.rl.t : s.t + 1;
    if (n.rl && n.rl.t <= T1) mktPut(s, mk, n, n.rl, W);
    if (n.ph === 'rest') continue;
    for (let t = Math.min(T1, t1 - 1); t > T1 - MKT.seed && t >= d0; t--) if (U.chance(F.act || NPC_ACT)) { const hit = U.chance((0.1 + n.sk / 400) * NPC_ACT / (F.act || NPC_ACT)); mktPut(s, mk, n, Object.assign({ t, w: U.int(0, 3) }, npcSong(n, hit)), W, hit); }
  }
}
// 내 쪽 곡의 i째 주 화력을 적는다 (music.js chartStart · chartWeek). 역주행으로 다시 오른 옛 곡은 같은 열쇠로 새로 시작한다
function mktMine(s, e, i, pw) {
  const mk = mktEnsure(s);
  let x = mk.S.find(y => y.id === e.id), o = null;
  if (x && !i) { o = x; mk.S = mk.S.filter(y => y !== x); x = null; }
  if (!x) { x = { id: e.id, m: 1, a: '', j: e.job, n: e.title, w0: mktW(e.t0, 0), p: [] }; if (o) for (const k of ['bp', 'wn', 'n1']) if (o[k]) x[k] = o[k]; mk.S.push(x); }
  mktTag(x, e);
  x.p[i] = Math.round(pw);
}
// 내 쪽 곡이 누구 곡인지: m 1 내 곡 · 2 내 회사 곡 · 3 참여곡 · 4 곁가지 곡 (9 — 지난 주인공의 곡: mktCarry). a 사람들이 부르는 이름
//   곡 기록의 갈래 표시(e.wj · e.sd · e.nm)는 첫 주를 셈한 뒤에 붙으므로 주마다, 그리고 창을 그릴 때 다시 맞춘다 (켄고 검수: 참여곡 · OST가 '(나)'로 나왔다)
//   v330: g — 그해 성적을 누구 것으로 세나 ('me:직업' · 'co:그룹 id' — 곡 기록의 e.co가 그룹 id다: music.js chartStart). 참여곡 · OST · 단체곡 · 프로젝트 앨범 곡은 세지 않는다 (연주 앨범은 연주가의 것)
function mktTag(x, e) {
  x.m = e.co ? 2 : e.wj ? 3 : e.sd ? 4 : 1; x.a = e.nm || e.who || x.a || '';
  const g = e.co ? 'co:' + e.co : e.wj || e.pj ? '' : e.sd ? (e.who === '연주 앨범' ? 'me:player' : '') : 'me:' + e.job;
  if (g) x.g = g; else delete x.g;
}
// 역주행이 첫 주에 차트에 못 들어 없던 일이 됐다 (music.js chartBack): 차트 줄에서도 뺀다
function mktDrop(s, id) { if (mktOn(s)) s.w.mk.S = s.w.mk.S.filter(e => e.id !== id); }
// 아직 적용 전인 이달의 컴백 (npc.js npcPre가 미리 정해 둔 것 — 달을 넘기는 도중에 나오는 내 회사 곡의 첫 주에 같이 겨룬다)
function mktPend(s, W) {
  const out = [];
  if (typeof npcOn !== 'function' || !npcOn(s) || s.npc.pt !== s.t || s.npc.mt === s.t) return out;
  for (const n of s.npc.L) { const c = n.cb; if (!c || !c.rl || c.t !== s.t) continue; const i = W - mktW(c.t, c.rl.w); if (i < 0) continue; const p = npcShowParts(n, c.rl), q = U.clamp(((p.pu != null ? p.pu : 60) - 70) / 20, 0, 1); out.push({ n, pw: p.sp * mktPubT(i, q) + p.sd * mktFanT(i) }); }
  return out;
}
// 화력 pw인 곡의 W주 순위: 그 주에 화력이 더 센 실제 곡 수 + 1. 바닥을 못 넘거나 100위 밖이면 r은 null
//   by: 바로 위에 있는 업계 가수의 새 곡 (나온 지 4주 안의 타이틀 — '신곡에 밀려' 글에 쓴다). id: 제 곡은 빼고 센다
function mktRank(s, pw, W, id) {
  const mk = mktEnsure(s);
  let c = 0, by = null, bv = Infinity;
  for (const e of mk.S) {
    if (e.id === id || e.w0 > W) continue;
    const v = mktPw(e, W);
    if (v > pw) { c++; if (!e.m && !e.k && W - e.w0 < 4 && v < bv) { const n = npcBy(s, e.o); if (n) { by = n; bv = v; } } }
  }
  for (const x of mktPend(s, W)) if (x.pw > pw) { c++; if (x.pw < bv) { by = x.n; bv = x.pw; } }
  return { r: pw >= MKT.floor && c < 100 ? c + 1 : null, by, c };
}
// W주의 차트: 화력 순으로 [{ e, pw, r }] (바닥을 넘는 곡만, 100위까지)
function mktChart(s, W) {
  const mk = mktEnsure(s), L = [];
  for (const e of mk.S) { if (e.w0 > W) continue; const pw = mktPw(e, W); if (pw >= MKT.floor) L.push({ e, pw }); }
  L.sort((a, b) => b.pw - a.pw);
  if (L.length > 100) L.length = 100;
  L.forEach((x, i) => { x.r = i + 1; });
  return L;
}
// 달마다 (game.js tick — 내 쪽 곡의 지난달 주들을 셈한 뒤, 업계 인물의 한 달 앞): 지난달 네 주의 순위를 곡마다 적고 (최고 순위 · 차트에 든 주 수 · 1위를 한 주 수), 식어서 차트 밖으로 나간 곡을 뺀다
function mktMonth(s) {
  const mk = mktEnsure(s), W1 = mktW(s.t, 0) - 1, W0 = Math.max(mk.bw != null ? mk.bw + 1 : W1 - 3, W1 - 3), N = {};
  if (typeof npcOn === 'function' && npcOn(s)) for (const n of s.npc.L) N[n.id] = n;
  // v330: 12월 — 지난달 주들을 적기 전에 올해 시상식을 연다 (가수 직업의 한 달이 먼저 열었으면 그대로 — 집계는 10월 마지막 주까지)
  if (calM(s) === 11) mktAwards(s);
  const yr = mktYr(mk);
  for (let W = W0; W <= W1; W++) for (const x of mktChart(s, W)) {
    const e = x.e, g = e.m ? e.g : e.o;
    if (!e.bp || x.r < e.bp) e.bp = x.r;
    e.wn = (e.wn || 0) + 1;
    if (x.r === 1) { e.n1 = (e.n1 || 0) + 1; if (e.n1 === 1 && !e.m && N[e.o]) N[e.o].c1 = (N[e.o].c1 || 0) + 1; }
    //   v330: 그해 음원 성적 — 차트에 든 주의 화력을 더한다
    if (g) { yr.D[g] = (yr.D[g] || 0) + Math.round(x.pw); if (!yr.M[g]) yr.M[g] = [e.a, e.m ? (g === 'me:player' ? 'solo' : { idol: 'idolg', band: 'band' }[e.j] || 'solo') : e.f]; }
  }
  mk.bw = W1;
  mktShows(s, mk, N);
  // 나온 지 한 주가 지났는데 지난주에 바닥을 못 넘은 곡은 뺀다 (다시 오르지 않는다 — 내 쪽 곡은 평가 중(8주)에는 둔다: 입소문 · 화제로 다시 오를 수 있다)
  //   v330: 빠지는 업계 타이틀곡은 그 가수의 대표곡 후보로 남긴다 (mktHits)
  mk.S = mk.S.filter(e => { const i = W1 - e.w0, keep = i < 1 ? true : i > MKT.old ? false : e.m && i < 8 ? true : mktPw(e, W1) >= MKT.floor; if (!keep && !e.m && !e.k && e.bp && N[e.o]) mktHitAdd(N[e.o], e, s); return keep; });
}
// ───── v330: 그해 성적 · 음악방송 1위 기록 · 가요 시상식 ─────
// 사용자 (2026-12-11): "가요 시상식 수상 인원을 저렇게 많이 해놓은 이유가 있음?" → 많아야 8팀: 대상 1 (본상 받은 팀 가운데) · 본상 5 · 신인상 1 · 부문상 2 (솔로 · 밴드)
//   기준은 그해 음원 성적과 음반 판매를 합친 순위 — 지어낸 후보 · 고정 문턱 없이 실제 가수 · 팀끼리 (내 그룹 · 솔로 · 밴드 · 내 회사 그룹 · 레이블 음악가도 같은 줄에 선다)
// 그해 성적 (s.w.mk.yr — 시상식을 열면 비운다): D[열쇠] 차트에 든 주의 화력 합 · A[열쇠] 음반 판매 · M[열쇠] [이름, 분야]. 열쇠: 업계 기록 id · 'me:직업' · 'co:그룹 id'
//   집계 기간: 지난해 11월 첫 주 ~ 올해 10월 마지막 주의 차트, 지난해 12월 ~ 올해 11월에 낸 음반 (12월에 가수 직업의 한 달이 시상식을 열 때 11월 차트는 아직 적기 전이다)
// 점수 = 50 × 음원 / 그해 가장 큰 음원 + 50 × 음반 / 그해 가장 큰 음반 (MKA.w). 활동이 끝난 팀은 후보에서 뺀다
//   본상: 후보 10팀 · 수상 5팀 / 대상: 본상 5팀이 후보 · 맨 위 한 팀 / 신인상: 데뷔한 지 13달 안 (11월에 데뷔한 팀은 다음 해에도 — 신인상은 한 번만) · 후보 5 / 베스트 솔로상 · 베스트 밴드상: 그 분야 후보 5
// 업계 가수가 받으면: 수상 기록 (n.aw [해, 상 차례]) · 멤버에게도 (세계의 사람 r.aw2 [해, 상 차례, 팀 이름] — 팀이 끝나도 남는다) · 팬이 내가 받을 때와 같은 비율로 는다 (music.js AW_FAN)
// 지난 수상자: s.w.mk.Y[해] = [대상, [본상…], 신인상, 솔로, 밴드] 이름 (200년에 30KB쯤 — 보관함으로 보내지 않는다)
// 업계 음반 판매는 내 팀과 같은 식 (music.js — 아이돌 팬 × 0.25~0.45 × IDOL_ALBUM_MULT · 밴드 BAND_SALE · 솔로 SOLO_SALE, × albBuyMul). 업계 아이돌의 팬은 모두 한국 팬으로 센다 (나라별 팬 수가 없다)
const MKA = { w: [50, 50], bon: 5, nom: 10, n5: 5, rk: 13, C: [['dae', '대상'], ['bon', '본상'], ['new', '신인상'], ['solo', '베스트 솔로상'], ['band', '베스트 밴드상']] };
function mktYr(mk) { if (!mk.yr) mk.yr = { D: {}, A: {}, M: {} }; return mk.yr; }
function mktAlb(s, key, n, name, f) { const yr = mktYr(mktEnsure(s)); if (!(n > 0) || !key) return; yr.A[key] = (yr.A[key] || 0) + Math.round(n); yr.M[key] = [name, f]; }
function mktNpcAlb(n, pu) {
  const f = npcFans(n), m = albBuyMul(pu != null ? pu : CHART_MID);
  return Math.round(n.f === 'idolg' ? f * U.fl(0.25, 0.45) * IDOL_ALBUM_MULT * m : n.f === 'band' ? f * U.fl(BAND_SALE.lo, BAND_SALE.hi) * m : f * U.fl(SOLO_SALE.lo, SOLO_SALE.hi) * m);
}
// 대표곡 후보 (n.hs — [제목, 최고 순위, 차트에 든 주 수, 해] 셋까지: 최고 순위가 높은 순 · 같으면 오래 남은 순)
function mktHitAdd(n, e, s) { n.hs = mktHitSort((n.hs || []).concat([[e.n, e.bp, e.wn || 0, ymOfT(s, Math.floor(e.w0 / 4)).y]])); }
function mktHitSort(L) { return L.sort((a, b) => a[1] - b[1] || b[2] - a[2]).slice(0, 3); }
function mktHits(s, n) { const L = (n.hs || []).slice(); if (mktOn(s)) for (const e of s.w.mk.S) if (e.o === n.id && !e.k && e.bp) L.push([e.n, e.bp, e.wn || 0, ymOfT(s, Math.floor(e.w0 / 4)).y]); return mktHitSort(L); }
// 지난달 음악방송 1위를 적는다 (music.js의 판 s.msb — 내가 가수가 아니라 판이 없던 달은 업계 가수끼리의 판을 여기서 만든다. 같은 식 — showNpcVal × showLuck)
//   업계 가수가 1위면 그 가수의 횟수(n.s1)와 그 곡(e.s1). 내 쪽 곡의 1위는 곡 기록(e.ws)에 이미 있다
function mktShows(s, mk, N) {
  if (typeof showBoard !== 'function' || typeof MSHOW === 'undefined') return;
  const T = s.t - 1, B = showBoard(s, T);
  if (B.rc) return;
  B.rc = 1;
  for (let k = 0; k < MSHOW.n.length; k++) for (const c of showSlots(s, B, k)) {
    if (c.w || !c.nn || !(c.nv > 0)) continue;
    const n = (c.ni && N[c.ni]) || Object.values(N).find(x => x.n === c.nn);
    if (!n) continue;
    n.s1 = (n.s1 || 0) + 1;
    const W = mktW(T, k), e = mk.S.filter(x => x.o === n.id && !x.k && x.w0 <= W).sort((a, b) => b.w0 - a.w0)[0];
    if (e) e.s1 = (e.s1 || 0) + 1;
  }
}
// 올해 가요 시상식 (한 해에 한 번 — 12월). 돌려주는 값 (s.w.mk.aw — 올해 것만 둔다): { y, c: [{ k, t 상 이름, n 후보 [[열쇠, 이름, 누구 (0 업계 · 1 나 · 2 내 회사)]…], w 수상한 열쇠들 }] }
function mktAwards(s) {
  const mk = mktEnsure(s), y = calY(s);
  if (mk.aw && mk.aw.y === y) return mk.aw;
  const yr = mktYr(mk), N = {}, L = [], G = {};
  if (typeof npcOn === 'function' && npcOn(s)) for (const n of s.npc.L) N[n.id] = n;
  const ct = typeof coT === 'function' && s.tracks ? coT(s) : null;
  if (ct && Array.isArray(ct.groups)) for (const g of ct.groups) G['co:' + g.id] = g;
  const meT = s.flags && s.flags.musicDebutT, meRk = meT != null ? meT >= s.t - MKA.rk : !!(s.flags && s.flags.musicDebutY === y);
  let dm = 0, am = 0;
  for (const k of new Set(Object.keys(yr.D).concat(Object.keys(yr.A)))) {
    const M = yr.M[k] || ['', 'solo'], x = { k, nm: M[0], f: M[1], d: yr.D[k] || 0, a: yr.A[k] || 0, who: 0, rk: false };
    //   내 쪽: 지금 하고 있는 활동만 (그만둔 활동 · 군 복무 중에는 직업의 한 달이 돌지 않아 상을 받을 수 없다 — 자리만 차지하지 않게: 켄고 검수). 신인은 아이돌 · 밴드 · 솔로 가운데 처음 데뷔한 해 한 번 (연주가는 신인상이 없다 — 예전 그대로)
    if (k.slice(0, 3) === 'me:') { const j = k.slice(3); if (s.army || !s.tracks || !trackOn(s, j)) continue; x.who = 1; x.rk = meRk && j !== 'player' && !['idol', 'band', 'solo'].some(z => s.tracks[z] && s.tracks[z].rookie); }
    else if (k.slice(0, 3) === 'co:') { const g = G[k]; if (!g || !g.debuted) continue; x.who = 2; x.nm = g.name; x.rk = g.debutY === y; }
    else { const n = N[k]; if (!n) continue; x.nm = n.n; x.f = n.f; x.rk = npcD0(s, n) >= s.t - MKA.rk && !(n.aw || []).some(a => a[1] === 2); }
    if (!x.nm) continue;
    L.push(x); dm = Math.max(dm, x.d); am = Math.max(am, x.a);
  }
  for (const x of L) x.sc = (dm ? MKA.w[0] * x.d / dm : 0) + (am ? MKA.w[1] * x.a / am : 0);
  L.sort((a, b) => b.sc - a.sc);
  const P = L.filter(x => x.sc > 0), cat = (i, A, nw, nn) => ({ k: MKA.C[i][0], t: MKA.C[i][1], n: A.slice(0, nn).map(x => [x.k, x.nm, x.who]), w: A.slice(0, nw).map(x => x.k) });
  const bon = cat(1, P, MKA.bon, MKA.nom), dae = cat(0, P.slice(0, MKA.bon), 1, MKA.bon);
  const aw = { y, c: [dae, bon, cat(2, P.filter(x => x.rk), 1, MKA.n5), cat(3, P.filter(x => x.f === 'solo'), 1, MKA.n5), cat(4, P.filter(x => x.f === 'band'), 1, MKA.n5)].filter(c => c.n.length) };
  // 업계 수상자에게 적는다
  aw.c.forEach(c => {
    const ci = MKA.C.findIndex(z => z[0] === c.k);
    for (const k of c.w) {
      const n = N[k]; if (!n) continue;
      n.aw = (n.aw || []).concat([[y, ci]]);
      if (typeof AW_FAN !== 'undefined' && n.fans > 0) npcSetFans(n, n.fans * (1 + (AW_FAN[c.t] || 0.02)));
      if (wOn(s)) for (const pid of n.pi || []) { const r = s.w.P[pid]; if (r) r.aw2 = (r.aw2 || []).concat([[y, ci, n.n]]); }
    }
  });
  const nmOf = (c, k) => { const z = c.n.find(q => q[0] === k); return z ? z[1] : ''; }, one = k => { const c = aw.c.find(z => z.k === k); return c && c.w.length ? nmOf(c, c.w[0]) : ''; }, cb = aw.c.find(z => z.k === 'bon');
  mk.Y = mk.Y || {};
  mk.Y[y] = [one('dae'), cb ? cb.w.map(k => nmOf(cb, k)) : [], one('new'), one('solo'), one('band')];
  // v331: 가수의 시기를 올해 성적으로 정한다
  mktPhases(s, yr);
  mk.aw = aw; mk.yr = { D: {}, A: {}, M: {} };
  return aw;
}
// ───── v331: 가수의 시기를 성적으로 (해마다 12월 — 시상식과 같은 집계) ─────
// 계획 (14-5에서 넘긴 것): 신인 — 데뷔 18달까지 / 전성기 — 분야 상위 20% 안이고 자기 최고의 70% 이상 / 내리막 — 자기 최고의 절반 아래, 또는 분야 아래쪽 15%에 두 해 내리 (데뷔 3년 뒤부터 — 처음 값 25%는 밴드 · 솔로가 너무 많이 내리막이 됐다) / 떠오름 — 성적이 한 해 전보다 15% 넘게 오름 (신인을 막 벗어난 해 · 데뷔 5년까지는 이어 감) / 그 밖 — 꾸준히 활동 중
//   그해 성적 = 차트에 든 주의 화력 합 + pa × 음반 판매. 한 해에 곡을 몇 번 냈느냐로 크게 흔들려서 (컴백은 달마다 주사위 — 한 번도 못 내는 해가 열에 하나), 판정은 최근 두 해를 6 : 4로 섞은 값으로 한다 (n.ye — 자기 최고 n.yb도 이 값의 최고)
//   내리막이면 예전처럼 달마다 팬이 빠지고 (npc.js NPC_FAN.ch.fall), 솔로 가수 · 밴드는 내리막이 한 해 넘게 이어지면 은퇴 · 해체를 굴린다 (npcMonth — 그 주사위는 그대로, 내리막이 되는 까닭만 성적으로 바뀌었다). 성적이 다시 오르면 내리막에서 나온다 (예전에는 한번 내리막이면 끝이었다)
//   쉬는 중인 가수는 돌아올 때의 시기(n.ph0)만 바꿔 둔다
//   v332 (사용자 2026-12-12: "시기에 제 2의 전성기(내리막 이후에 다시 전성기 조건을 충족한 경우) 개념을 추가해줘"): 내리막을 한 번이라도 겪은 가수(n.fl)가 다시 전성기 조건을 채우면 '제2의 전성기' (peak2 — 효과는 전성기와 같고 이름만 다르다. 그 뒤에 다시 내리막을 거쳐 또 올라와도 같은 이름). 소식은 내리막 한 번에 한 번만 (n.fl 1 → 2 — 켄고 검수: 제2의 전성기 ↔ 꾸준히 활동 중을 오갈 때마다 뜨지 않게)
const MKP = { pa: 10, minM: 10, mix: [0.6, 0.4], top: 0.2, keep: 0.7, half: 0.5, lo: 0.85, loN: 2, loA: 36, up: 1.15, rk: 18, riseA: 60 };
//   첫 해 (켄고 검수): 집계가 열 달이 안 되는 해 (새 인생의 첫 12월 · 업데이트한 저장의 첫 12월 — s.w.mk.t0 차트를 적기 시작한 달, s.w.mk.p0 성적을 세기 시작한 달)는 판정하지 않는다 — 몇 달 치 성적으로 줄 세우면 다음 해에 모두가 '올랐다'가 된다
//     처음 판정하는 가수 (자기 최고가 아직 없음)는 예전 주사위의 내리막을 그대로 둔다 (자기 최고와 견줄 수 없어 모두 내리막에서 나오면 솔로 · 밴드의 은퇴가 두세 해 멈춘다)
//   전직 · 복귀해 새로 시작한 가수 (npc.js wJobNpc — 떠오름으로 들어온다)를 신인으로 되돌리지 않는다. 성적이 같은 가수는 같은 자리로 본다 (곡을 안 낸 해의 0점이 목록 차례로 갈리지 않게)
function mktPhases(s, yr) {
  if (typeof npcOn !== 'function' || !npcOn(s)) return;
  const mk = s.w.mk, from = mk.p0 != null ? mk.p0 : mk.t0 != null ? mk.t0 : s.t;
  if (mk.p0 == null) mk.p0 = s.t;
  if (s.t - from < MKP.minM) return;
  for (const f of ['idolg', 'solo', 'band']) {
    const L = npcList(s, f).map(n => { const y1 = Math.round((yr.D[n.id] || 0) + MKP.pa * (yr.A[n.id] || 0)); return { n, y1, e: n.y1 != null ? Math.round(MKP.mix[0] * y1 + MKP.mix[1] * n.y1) : y1 }; }).sort((a, b) => b.e - a.e);
    L.forEach(x => {
      const n = x.n, e = x.e, D = Math.max(1, L.length - 1), hi = L.filter(z => z.e > e).length / D, low = L.filter(z => z.e < e).length / D;
      const age = s.t - npcD0(s, n), e0 = n.ye || 0, first = n.yb == null, prev = n.ph === 'rest' ? n.ph0 || 'rise' : n.ph;
      n.y1 = x.y1; n.ye = e; n.yb = Math.max(n.yb || 0, e);
      if (low < 1 - MKP.lo) n.lo = (n.lo || 0) + 1; else delete n.lo;
      const p1 = age <= MKP.rk && prev === 'rookie' ? 'rookie' : e < MKP.half * n.yb || ((n.lo || 0) >= MKP.loN && age > MKP.loA) ? 'fall' : hi < MKP.top && e > 0 && e >= MKP.keep * n.yb ? 'peak'
        : first && prev === 'fall' ? 'fall' : prev === 'rookie' || (e0 > 0 && e > e0 * MKP.up) || (prev === 'rise' && age <= MKP.riseA) ? 'rise' : 'mid';
      if (p1 === 'fall' || prev === 'fall') n.fl = 1;
      const ph = p1 === 'peak' && n.fl ? 'peak2' : p1;
      if (n.ph === 'rest') { n.ph0 = ph; return; }
      if (ph === n.ph) return;
      const was = n.ph;
      npcPhase(s, n, ph);
      if (ph === 'fall' && (was === 'peak' || was === 'peak2' || was === 'mid')) npcNews(s, n, '예전만큼 이름이 들리지 않는다.');
      if (ph === 'peak2' && n.fl === 1) { n.fl = 2; npcNews(s, n, '제2의 전성기를 맞았다.'); }
    });
  }
}
function mktAwName(ci) { return MKA.C[ci] ? MKA.C[ci][1] : '상'; }
// 업계 가수의 기록 줄 (검색 창 · 차트 창의 팀 카드): 대표곡 · 차트 1위 · 음악방송 1위 · 수상
function mktNRows(s, n) {
  const R = [], H = mktHits(s, n);
  if (H.length) R.push(['대표곡', H.map(h => `「${h[0]}」 (${h[3]}년 · 최고 ${h[1]}위)`).join(' · ')]);
  if (n.c1) R.push(['차트 1위', `${n.c1}곡`]);
  if (n.s1) R.push(['음악방송 1위', `${n.s1}번`]);
  if ((n.aw || []).length) R.push(['수상', n.aw.slice().sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(a => `${a[0]} ${mktAwName(a[1])}`).join(' · ')]);
  return R;
}
// 자녀에게 넘길 때: 달 번호가 D만큼 바뀐다 (npc.js npcCarry)
function mktCarry(mk, D) {
  if (!mk) return;
  //   내 쪽 곡은 지난 주인공의 곡이 된다 (m 9 — 차트에는 남고 '(나)'는 떼어진다. 자녀가 이어받은 회사의 곡은 창을 그릴 때 다시 '내 회사'가 된다 — 켄고 검수)
  //   v330: 그해 성적의 내 몫('me:')도 비운다 (회사 그룹 'co:'는 자녀가 회사를 이어받으면 그대로 — 아니면 시상식에서 빠진다)
  for (const e of mk.S) { e.w0 += D * 4; if (e.m) { e.m = 9; delete e.g; } }
  if (mk.yr) for (const k of ['D', 'A', 'M']) for (const g in mk.yr[k]) if (g.slice(0, 3) === 'me:') delete mk.yr[k][g];
  if (mk.bw != null) mk.bw += D * 4;
}
// ── 화면: '이번 주 차트' (달을 넘기는 화면의 음원 차트 상자 → 버튼. ui.js) ──
// 보여 주는 주: 내 쪽 곡이 가장 멀리 간 주 (이달에 낸 곡이 있으면 이달 첫 주 · 아니면 지난달 마지막 주)
function mktNowW(s) {
  let W = mktW(s.t, 0) - 1;
  for (const k of ['chart', 'cochart', 'wchart', 'schart']) for (const e of s[k] || []) if (e && Array.isArray(e.wk) && e.wk.length) W = Math.max(W, mktW(e.t0, 0) + e.wk.length - 1);
  return Math.min(W, mktW(s.t, 3));
}
function mktWName(s, W) { const t = Math.floor(W / 4); return `${ymOfT(s, t).m}월 ${W - t * 4 + 1}주`; }
function mktChartHTML(s) {
  const mk = mktEnsure(s), live = {};
  for (const k of ['chart', 'cochart', 'wchart', 'schart']) for (const e of s[k] || []) if (e && e.id) live[e.id] = e;
  for (const x of mk.S) if (x.m && live[x.id]) mktTag(x, live[x.id]);
  const W = mktNowW(s), L = mktChart(s, W), P = {}, me = x => !!x.e.m && x.e.m !== 9;
  for (const x of mktChart(s, W - 1)) P[x.e.id] = x.r;
  const row = x => {
    const e = x.e, pr = P[e.id], d = !pr ? ['nw', e.w0 !== W && e.wn ? '재진입' : '진입'] : pr > x.r ? ['up', `▲${pr - x.r}`] : pr < x.r ? ['dn', `▼${x.r - pr}`] : ['eq', '–'];
    const ic = e.m ? ({ idol: '💫', band: '🎸' }[e.j] || '🎤') : NPC_F[e.f] ? NPC_F[e.f].ic : '🎵', bp = Math.min(e.bp || 999, x.r);
    const nb = !e.m && typeof npcBy === 'function' && npcBy(s, e.o) ? ` data-mkn="${U.esc(e.o)}"` : '', tg = nb ? 'button' : 'div';
    return `<${tg}${nb ? ' type="button"' : ''} class="mkc-r${me(x) ? ' me' : ''}${x.r === 1 ? ' top' : ''}"${nb}><div class="mkc-n">${x.r}</div><div class="mkc-d ${d[0]}">${d[1]}</div><div class="mkc-t"><b>${U.esc(e.n)}</b><span>${ic} ${U.esc(e.a)}${me(x) ? ` (${e.m === 1 || e.m === 4 ? '나' : e.m === 2 ? '내 회사' : '참여곡'})` : ''}</span></div><div class="mkc-x">${W - e.w0 + 1}주째<br>최고 ${bp}위</div></${tg}>`;
  };
  const top = L.slice(0, 10), mine = L.filter(x => me(x) && x.r > 10).slice(0, 3);
  let h = `<div class="m-title">🎵 이번 주 차트<span class="mkc-wk">${mktWName(s, W)}</span></div>`;
  h += top.length ? `<div class="mkc">${top.map(row).join('')}</div>` : `<p class="sr-p">이번 주에는 차트에 오른 곡이 없다.</p>`;
  if (mine.length) h += `<div class="mkc-sep">10위 밖</div><div class="mkc">${mine.map(row).join('')}</div>`;
  return h;
}
// v330: 차트 창에서 업계 곡을 누르면 그 가수 · 팀 카드 (분야 · 소속 · 시기 · 인기 + 기록 줄). '← 차트'로 돌아간다
function mktNHTML(s, id) {
  const n = typeof npcBy === 'function' ? npcBy(s, id) : null;
  if (!n) return mktChartHTML(s);
  const F = NPC_F[n.f], R = [['분야', F.n], F.team ? ['결성', `${n.by}년`] : ['나이', `${calY(s) - n.by}세`], ['소속', n.ag || '소속 없음'], ['시기', NPC_PH[n.ph] || '-'], ['인기', typeof srPop === 'function' ? srPop(n.pop || 0) : `${Math.round(n.pop || 0)}`]].concat(mktNRows(s, n));
  return `<button type="button" class="btn sm ghost back-btn" data-mkchart>← 차트</button><div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">${F.ic}</span><div><div class="pi-name">${U.esc(n.n)}</div><div class="pi-sub">${U.esc(F.n)}</div></div></div>${infoTable(R)}</div>`;
}
