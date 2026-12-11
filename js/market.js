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
function mktCarry(mk, D, w) {
  if (!mk) return;
  //   내 쪽 곡은 지난 주인공의 곡이 된다 (m 9 — 차트에는 남고 '(나)'는 떼어진다. 자녀가 이어받은 회사의 곡은 창을 그릴 때 다시 '내 회사'가 된다 — 켄고 검수)
  //   v330: 그해 성적의 내 몫('me:')도 비운다 (회사 그룹 'co:'는 자녀가 회사를 이어받으면 그대로 — 아니면 시상식에서 빠진다)
  for (const e of mk.S) { e.w0 += D * 4; if (e.m) { e.m = 9; delete e.g; } }
  if (mk.yr) for (const k of ['D', 'A', 'M']) for (const g in mk.yr[k]) if (g.slice(0, 3) === 'me:') delete mk.yr[k][g];
  if (mk.bw != null) mk.bw += D * 4;
  //   v333: 차트를 적기 시작한 달 · 업계 작품의 달 번호도 옮긴다
  for (const k of ['t0', 'p0']) if (mk[k] != null) mk[k] += D;
  //   v336: 지난 주인공이 맡았던 자리 (v.my)는 비운다 — 아직 공개 전이면 빠졌던 사람을 되돌린다
  //   v338: 지난 주인공이 고정이던 예능 프로그램은 업계의 것으로
  for (const e of mk.E || []) { delete e.my; e.t0 += D; }
  for (const v of mk.V || []) {
    for (const k of ['t0', 'sh', 'at']) if (v[k] != null) v[k] += D;
    if (v.me) v.me = 'old';
    if (v.my) mktVBack(mk, v, w ? w.P : null, null);
  }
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

// ───── v333: 업계가 만드는 영상 작품 (드라마 · OTT 시리즈 · 영화 · 애니메이션) ─────
// 계획 (14-6 — 사용자 2026-12-11): 배우 180 · 성우 30 · 연출감독 · 시나리오 작가 50씩 · 애니메이션 감독 12 · 애니메이터 30 (npc.js NPC_F · MS_J의 cnt). 한 해에 드라마 · OTT 24편 · 영화 16편 · 애니 8~10편
//   예전: 배우 · 성우는 달마다 주사위로 '작품을 했다 · 히트했다'만 굴렸다 (npcCb — 제목도 함께 나온 사람도 없었다). 이제 그 주사위를 타지 않고 (mktVField), 업계가 실제 작품을 만든다
//   작품 (s.w.mk.V): { id, k 종류, n 제목, g 장르, q 대본, lv 제작 규모(0~3), d 감독 · wr 작가 · a 애니메이터 (세계 사람 번호), c 출연진 [[세계 사람 번호, 1 주연 · 0 조연, 업계 기록 id (무명이면 0)]],
//     t0 기획한 달, sh 촬영이 끝나는 달 (그때까지 출연진은 다른 작품을 못 한다), at 공개하는 달, o 공개했나, sc 점수, r 성적 (드라마 시청률 % · 영화 관객 수) }
//   출연진: 업계 배우(애니는 성우)에서 — 한 해에 두 편까지 (성우 세 편), 촬영 중 (bz달 — 성우는 녹음 두 달)에는 다른 작품에 못 나온다. 주연은 인기가 높을수록, 조연은 인기 위쪽 (top명)을 뺀 사람들에서
//     v334 (사용자 2026-12-12: "60:120 정도로 맞추는 게 낫지 않나? 주연 2+조연 4~5면 실제 배우 비율도 거기 맞춰야"): 주연급 60 · 조연급 120 (성우 12 · 18) — 한 작품의 자리가 주연 2 · 조연 4 (무명 한 자리를 빼고)라서. 주연은 주연급에서 (열에 한 번은 누구나 — up), 조연은 조연급에서
//     (처음에는 주연을 한 해 한 편으로 묶었는데, 조연으로 두 편을 채운 배우가 많아 연말에 주연을 맡을 사람이 없는 작품이 나왔다 — 주연을 맡을 사람이 없으면 무명, 무명도 없으면 한도를 넘겨서라도 업계 배우) 작품마다 조연 한 자리는 무명 (일 없는 세계 사람 가운데 연기 35 넘는 사람 — npc.js wActFree), 가끔 주연도 무명 (uk.lead). 맡을 배우가 모자라도 무명
//   점수: 내 제작사 작품과 같은 조각 (studio.js coVScore · coAScore — 감독 연출 · 대본 · 주연 · 조연 연기 · 이름값 · 출연진 수 · 제작 규모 · 유행 · 운). 내 회사 몫 (회사 규모 · 배급 · 마케팅)은 없다
//   공개하면: 감독 · 작가의 참여 기록 (msCredit), 출연한 배우의 출연작 (n.fw — 여섯 편까지) · 히트 (n.hitT — 흥행작의 주연, 큰 흥행이면 조연도) · 소식, 흥행작의 무명은 정식 배우 · 성우로 (mktBreakout)
//   첫 기준값은 세계-설계.md 12장 (밸런스는 14-11)
const MKV = {
  K: { drama: { n: '드라마', m: 5, bz: 5, air: 1, f: 'actor', sup: 5 }, ott: { n: 'OTT 시리즈', m: 4, bz: 4, air: 2, f: 'actor', sup: 5 }, film: { n: '영화', m: 3, bz: 3, air: 4, f: 'actor', sup: 5 }, anime: { n: '애니메이션', m: 8, bz: 2, air: 2, f: 'voice', sup: 4 } },
  per: { tv: 2, ott: 0.4, film: 1 / 3, anime: 0.75 }, lead: 2, yr: { actor: 2, voice: 3 }, top: { actor: 60, voice: 12 }, up: 0.1,
  uk: { lead: 0.06, sup: 1, lo: 35 }, bud: [[0, 2], [1, 4], [2, 3], [3, 1]], budSc: [-3, 0, 2, 3], hit: 72, big: 78, keep: 14, fw: 6,
  bo: { lead: [40, 0.8], sup: [55, 0.25], age: [18, 55], over: 1.1 }, fill: { age: [19, 58], min: 20 },
};
function mktVOn(s) { return typeof npcOn === 'function' && npcOn(s) && typeof wOn === 'function' && wOn(s) && typeof msEnsure === 'function'; }
// 그 분야의 활동을 실제 작품이 정하는가 (npc.js npcMonth — 배우 · 성우는 컴백 주사위를 타지 않는다)
//   v338: 예능인도 — 업계 예능 프로그램의 반년 성적이 정한다 (mktEMonth)
//   v339: 웹툰 · 웹소설 작가도 — 연재작의 플랫폼 순위가 정한다 (mktWMonth)
function mktVField(s, f) { return ((f === 'actor' || f === 'voice') && mktVOn(s)) || (f === 'variety' && mktELive(s)) || ((f === 'webtoon' || f === 'webnovel') && mktWLive(s)); }
function mktVLv(s, id, k) { const r = id && s.w.P[id]; return r && r.sk && r.sk[k] ? r.sk[k][0] : 0; }
// 업계 배우의 이름값 — 내 작품에 나오는 업계 배우의 fame과 같은 식 (npc.js wActNpc: 연기 + 인기. 켄고 검수: 따로 만든 식은 열 배쯤 컸다)
function mktFame(a, pop) { return typeof wActFame === 'function' ? wActFame(a, 0.3 + 1.2 * U.clamp(pop || 1, 1, 99) / 99) : 0; }
function mktVCnt(n, y) { return n.wy && n.wy[0] === y ? n.wy[1] : 0; }
// 이달의 무명 후보: 일 없는 세계 사람 (npc.js msFC — 한 달에 한 번 모아 둔 것) 가운데 연기가 되는 사람. 작품마다 세계를 다시 훑지 않게 한 번만 거른다 (자리마다 wActFree를 부르면 한 달에 6밀리초쯤 걸렸다)
//   석 달에 한 번만 다시 모은다 (세계 사람 만여 명을 달마다 훑으면 한 달에 4밀리초쯤 — 그사이 일이 생겼거나 보관함으로 간 사람은 고를 때 뺀다)
let MKT_UK = null;
function mktVUk(s) {
  const q = Math.floor(s.t / 3);
  if (!MKT_UK || MKT_UK.w !== s.w || MKT_UK.q !== q) MKT_UK = { w: s.w, q, L: typeof msFC === 'function' ? msFC(s).filter(r => r.sk.acting && r.sk.acting[0] >= MKV.uk.lo) : [] };
  return MKT_UK.L;
}
// 출연진 고르기 (출연진 한 칸: [세계 사람 번호, 주연인가, 업계 기록 id — 무명이면 0, 무명이면 이름])
function mktVCast(s, K, busy, N, UK) {
  const y = calY(s), Q = MKV.yr[K.f], C = [], no = [], ps = n => n.ps === 'dil' ? 1.5 : n.ps === 'shy' ? 0.6 : 1, ALL = npcList(s, K.f);
  const thr = ALL.length > MKV.top[K.f] ? ALL.map(n => n.pop || 0).sort((a, b) => b - a)[MKV.top[K.f] - 1] : 101;
  const pool = (lead, over) => ALL.filter(n => n.ph !== 'rest' && !busy.has(n.id) && n.pi && s.w.P[n.pi[0]] && s.w.P[n.pi[0]].st !== 2 && !C.some(c => c[2] === n.id) && (over || mktVCnt(n, y) < Q) && (lead || over || (n.pop || 0) < thr));
  //   무명: 이달의 무명 후보 (UK — mktVUk) 가운데 그 나이대에서 하나. 촬영 중인 다른 작품에 겹쳐 나오지 않는다 (busy · r.vc — 켄고 검수). 그사이 일이 생긴 사람은 뺀다
  const free = (a0, a1) => { const L = UK.filter(r => s.w.P[r.id] === r && !s.people[r.id] && !busy.has(r.id) && !no.includes(r.id) && y - r.by >= a0 && y - r.by <= a1 && (r.st === 1 || r.st === 3) && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.vc), r = L.length ? U.pick(L) : null; if (r) no.push(r.id); return r; };
  const put = (n, lead) => { n.wy = [y, mktVCnt(n, y) + 1]; busy.add(n.id); C.push([n.pi[0], lead ? 1 : 0, n.id]); };
  for (let i = 0; i < MKV.lead; i++) {
    const uk = U.chance(MKV.uk.lead) ? free(18, 40) : null;
    if (uk) { C.push([uk.id, 1, 0, uk.n]); continue; }
    let P = pool(true);
    const g0 = C.length && s.w.P[C[0][0]] ? s.w.P[C[0][0]].g : null, G = g0 ? P.filter(n => n.g !== g0) : [];
    //   v334: 주연은 주연급 (인기 위쪽 top명)에서 — 열에 한 번은 조연급에서 (발탁). 주연급에 맡을 사람이 없을 때도 조연급에서
    //     발탁은 조연급 안에서 고른다 (켄고 검수: 누구나에서 인기로 고르면 발탁 자리도 거의 주연급이 가져가 조연급의 주연이 5%뿐이었다)
    const top = n => (n.pop || 0) >= thr, T = P.filter(top), TG = G.filter(top), S2 = P.filter(n => !top(n)), SG = G.filter(n => !top(n));
    if (S2.length && (!T.length || U.chance(MKV.up))) P = SG.length ? SG : S2;
    else if (T.length) P = TG.length ? TG : T;
    if (P.length) put(U.wpick(P, n => Math.pow((n.pop || 0) + 5, 2) * ps(n)), true);
    else { const r = free(18, 45), X = r ? [] : pool(true, true); if (r) C.push([r.id, 1, 0, r.n]); else if (X.length) put(U.wpick(X, n => Math.pow((n.pop || 0) + 5, 2)), true); }
  }
  for (let i = 0; i < K.sup; i++) {
    const P = i < MKV.uk.sup ? [] : pool(false);
    if (P.length) put(U.wpick(P, n => (130 - (n.pop || 0)) * ps(n)), false);
    //   조연급도 무명도 없으면 주연급에서, 그래도 없으면 한 해 한도를 넘겨서 (연말에 성우가 모자라 조연이 빈 애니가 200편에 서너 편 나왔다)
    else { const r = free(18, 60), X0 = r ? [] : pool(true), X = r || X0.length ? X0 : pool(true, true); if (r) C.push([r.id, 0, 0, r.n]); else if (X.length) put(U.wpick(X, n => (130 - (n.pop || 0)) * ps(n)), false); }
  }
  //   출연 중인 무명은 공개할 때까지 보관함으로 가지 않는다 (r.vc — npc.js wArcOk. 꿈을 접은 지 세 해가 지나면 보관함으로 가는데, 그러면 공개할 때 그 사람을 찾을 수 없었다)
  for (const c of C) if (!c[2]) { busy.add(c[0]); s.w.P[c[0]].vc = 1; }
  return C;
}
// 새 작품 하나를 기획한다 (at: 공개하는 달을 정해 줄 때 — 처음 채울 때)
function mktVPlan(s, mk, k, busy, sbusy, N, at, UK) {
  const K = MKV.K[k], an = k === 'anime', tv = s.trendTV || {};
  const g = an ? (typeof aniGenre === 'function' ? aniGenre(s) : U.pick(ANIME_TRENDS)) : U.chance(0.3) && tv.drama ? tv.drama : U.pick(DRAMA_TRENDS);
  const d = msPick(s, an ? 'g' : 'v', 3, sbusy), S = d ? [d] : [], wr = an ? null : msPick(s, 'w', 3, sbusy.concat(S)), A = [];
  if (wr) S.push(wr);
  if (an) for (let i = 0; i < 2; i++) { const r = msPick(s, 'a', 2, sbusy.concat(S)); if (r) { A.push(r.id); S.push(r); } }
  for (const r of S) sbusy.push(r);
  const dl = d ? mktVLv(s, d.id, 'direct') : 40, q0 = wr ? mktVLv(s, wr.id, 'script') : d ? dl * 0.6 + (mktVLv(s, d.id, 'script') || dl * 0.8) * 0.4 : 45;
  const v = { id: 'w' + (mk.vc = (mk.vc || 0) + 1).toString(36), k, n: an ? animeTitle(g) : dramaTitle(g), g, q: Math.round(U.clamp(q0 + U.normal(0, 8), 20, 98)), lv: U.wpick(MKV.bud, x => x[1])[0], d: d ? d.id : null, t0: s.t };
  if (wr) v.wr = wr.id;
  if (A.length) v.a = A;
  v.at = at != null ? at : s.t + K.m + K.air;
  //   촬영이 끝나는 달: 기획한 달 + bz (처음 채울 때는 공개하는 달에서 거꾸로 — 이미 촬영이 끝난 작품의 출연진은 묶이지 않는다)
  v.sh = Math.max(s.t, v.at - K.air - K.m + K.bz);
  v.c = mktVCast(s, K, busy, N, UK);
  mk.V.push(v);
  return v;
}
// 이달 기획할 작품들 (at: 처음 채울 때 — 그 달에 공개할 작품들. 기획에서 공개까지가 그보다 짧은 종류만)
function mktVPlans(s, mk, N, at) {
  const busy = new Set(), sbusy = [], P = MKV.per, L = [], UK = mktVUk(s);
  for (const v of mk.V) if (!v.o && v.sh > s.t) { for (const c of v.c) busy.add(c[2] || c[0]); for (const id of [v.d, v.wr].concat(v.a || [])) if (id && s.w.P[id]) sbusy.push(s.w.P[id]); }
  for (let i = 0; i < P.tv; i++) L.push(U.chance(P.ott) ? 'ott' : 'drama');
  L.push('film'); if (U.chance(P.film)) L.push('film');
  if (U.chance(P.anime)) L.push('anime');
  for (const k of L) { const K = MKV.K[k]; if (at == null || at - s.t < K.m + K.air) mktVPlan(s, mk, k, busy, sbusy, N, at, UK); }
}
function mktVScore(s, v, N) {
  const an = v.k === 'anime', tv = s.trendTV || {};
  const A = v.c.map(c => { const n = c[2] && N[c[2]], a = mktVLv(s, c[0], 'acting') || (n ? n.sk : 35); return { lead: c[1], a, fame: n ? mktFame(a, n.pop) : typeof wActFame === 'function' ? wActFame(a, WA.fu) : 0 }; });
  const avg = (L, d) => L.length ? L.reduce((x, y) => x + y, 0) / L.length : d;
  const la = avg(A.filter(x => x.lead).map(x => x.a), 35), sa = avg(A.filter(x => !x.lead).map(x => x.a).sort((a, b) => b - a).slice(0, 2), 35);
  const star = Math.log10(1 + A.reduce((x, y) => x + y.fame * (y.lead ? 1 : 0.25), 0)), ens = Math.min(3, A.slice(4).reduce((x, y) => x + 0.3 + y.a / 100, 0));
  const bud = MKV.budSc[v.lv] || 0, luck = U.normal(0, 7);
  if (an) {
    const dl = v.d ? mktVLv(s, v.d, 'direct') * 0.75 + mktVLv(s, v.d, 'art') * 0.25 : 40, AR = (v.a || []).map(id => mktVLv(s, id, 'art')), ka = AR.length ? AR[0] : 35, ta = avg(AR, 30);
    return U.clamp(dl * 0.24 + ka * 0.16 + ta * 0.08 + v.q * 0.26 + la * 0.05 + sa * 0.03 + star * 0.6 + ens + bud + (v.g === tv.anime ? 4 : 0) - 2 + luck, 0, 100);
  }
  const dl = v.d ? mktVLv(s, v.d, 'direct') : 40;
  return U.clamp(dl * 0.32 + v.q * 0.28 + la * 0.1 + sa * 0.05 + star + ens + bud + (v.g === tv.drama ? 4 : 0) - 1 + luck, 0, 100);
}
// 출연작 한 줄을 업계 기록에 (여섯 편까지)
function mktVFw(n, y, v, lead) { (n.fw = n.fw || []).push([y, v.k, v.n, lead ? 1 : 0, v.sc]); if (n.fw.length > MKV.fw) n.fw.splice(0, n.fw.length - MKV.fw); }
// 공개: 점수 · 성적 · 참여 기록 · 출연작 · 소식 · 무명의 데뷔
function mktVOpen(s, v, N) {
  const K = MKV.K[v.k], y = calY(s), sc = v.sc != null ? v.sc : (v.sc = Math.round(mktVScore(s, v, N))), hit = sc >= MKV.hit, big = sc >= MKV.big, by = v.k === 'anime' ? [v.d || null].concat(v.a || []) : [v.d || null, v.wr || null];
  v.o = 1;
  for (const c of v.c) if (!c[2] && s.w.P[c[0]]) delete s.w.P[c[0]].vc;
  //   v335: 성적은 같은 때 나온 작품끼리 (mktVResult — 드라마 시청률 · 영화 관객 · OTT 순위)
  const RS = mktVResult(s, v.k, sc, v.at, v.id);
  if (RS) v.r = RS.r;
  msCredit(s, by, hit);
  for (const c of v.c) {
    const n = c[2] && N[c[2]];
    if (!n) continue;
    n.wk = { t: s.t, by };
    if (hit && (c[1] || big)) n.hitT = s.t;
    //   인기: 예전 주사위와 같은 폭 (히트면 3~7 · 아니면 0~2 — npcMonth), 조연은 그 절반쯤 (켄고 검수: 작품 성적이 인기에 닿지 않았다)
    n.pop = U.clamp(n.pop + (c[1] ? (hit ? U.fl(3, 7) : U.fl(0, 2)) : big ? U.fl(1, 3) : U.fl(0, 1)), 1, 99);
    mktVFw(n, y, v, c[1]);
    const T = `${K.n} 「${v.n}」`;
    if (c[1]) npcNews(s, n, hit ? `${T} 주연으로 큰 사랑을 받았다.` : `${T}에 주연으로 ${K.f === 'voice' ? '참여했다' : '출연했다'}.`, false, false);
    else if (big || U.chance(0.3)) npcNews(s, n, big ? `${T}의 흥행으로 얼굴을 알렸다.` : `${T}에 ${K.f === 'voice' ? '참여했다' : '출연했다'}.`, false, false);
  }
  const B = mktBreakout(s, K.f, sc, v.c.filter(c => !c[2]).map(c => [c[0], c[1]]), v.n, K.n);
  for (const n of B) { N[n.id] = n; mktVFw(n, y, v, v.c.some(c => c[0] === n.pi[0] && c[1])); }
  if (B.length) v.bo = B.map(n => n.pi[0]);
}
// 무명 → 정식 (사용자 2026-12-11: "성우로 연기한 사람이 작품이 잘 되면 아예 정식 성우로 전환되도록" — 배우도 · 내 작품도 · 업계 작품도)
//   흥행작 (hit 넘음)에 나온 무명 가운데 배역 평가 (그 사람의 연기 + 작품이 잘된 만큼 + 운)가 좋은 사람: 주연이면 열에 여덟, 조연이면 넷에 하나. 활동한 적 없이 꿈을 접었던 세계 사람만 (은퇴한 사람은 전직 · 복귀 길 — npc.js wJobFill)
//   그 사람 그대로 신인 배우 · 성우가 된다 (npcWDebut과 같은 길 — 특기 · 재능은 세계 기록의 값). 분야 인원이 넘치면 (cnt의 1.1배) 받지 않는다 — 이렇게 는 만큼 달마다 채우는 신인(npcMonth)이 준다
//   cast: [[세계 사람 번호, 주연인가]…], mine: 내 작품이면 소식을 늘 알린다. 데뷔한 업계 기록들을 돌려준다
function mktBreakout(s, f, sc, cast, title, kn, mine) {
  const out = [], B = MKV.bo;
  if (sc < MKV.hit || !mktVOn(s) || !NPC_F[f]) return out;
  const y = calY(s), ks = npcWdKs(f), nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name]));
  for (const [id, lead] of cast || []) {
    if (npcList(s, f).length >= NPC_F[f].cnt * B.over) break;
    const r = s.w.P[id], x = s.people[id];
    if (!r || r.st !== 3 || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.ps || r.m || !r.sk || !r.sk.acting) continue;
    if (x && !(npcWdMet(x, f) && wSeen(s, x, true))) continue;
    const a = y - r.by, T = lead ? B.lead : B.sup;
    if (a < B.age[0] || a > B.age[1] || nm.has(r.n)) continue;
    if (r.sk.acting[0] + (sc - MKV.hit) * 0.5 + U.normal(0, 8) < T[0] || !U.chance(T[1])) continue;
    const lv = npcWdLv(r, ks, f, s);
    if (typeof schDebut === 'function') schDebut(s, r);
    delete r.st; delete r.ly;
    const n = npcMake(s, f, true, { n: npcWdName(s, f, r), g: r.g, by: r.by, sk: Math.round(U.clamp(lv, 1, 100)), pi: [r.id] });
    n.bo = [y, title]; n.hitT = s.t;
    if (mine) { n.kn = 1; n.fol = 1; }
    nm.add(n.n); out.push(n);
    npcNews(s, n, `${kn} 「${title}」에서 눈도장을 찍고 정식으로 데뷔했다.`, !!mine, false);
  }
  return out;
}
// 예전 저장 · 처음 한 번: 배우 · 성우 자리를 세계 사람으로 채운다 (지어내지 않는다 — 활동한 적 없이 꿈을 접었던 사람 가운데 연기가 되는 사람. 특기는 세계 기록의 값 그대로)
//   시기는 나이로 (스물둘까지 신인 · 스물아홉까지 떠오름 · 그 위는 실력 + 운으로 전성기 · 내리막 — 예전 주사위의 갈림과 같은 식), 인기는 npcMake의 식 (시기 + 실력). 스태프 빈자리도 이때 채운다 (msFill — 원래는 해가 바뀔 때)
function mktVFill(s, mk) {
  if (mk.vp) return;
  mk.vp = 1;
  const y = calY(s), F = MKV.fill;
  if (typeof msFill === 'function') msFill(s, y);
  for (const f of ['actor', 'voice']) {
    const need = NPC_F[f].cnt - npcList(s, f).length;
    if (need <= 0) continue;
    const ks = npcWdKs(f), nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name])), C = [];
    if (!ks.length) continue;
    for (const id in s.w.P) {
      const r = s.w.P[id], a = y - r.by;
      if (r.st !== 3 || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.ps || r.m || !r.sk || !r.sk[ks[0]] || s.people[id] || a < F.age[0] || a > F.age[1] || nm.has(r.n)) continue;
      const lv = npcWdLv(r, ks, f, s);
      if (lv >= F.min) C.push([r, lv]);
    }
    C.sort((a, b) => b[1] - a[1]);
    for (const [r, lv] of U.shuffle(C.slice(0, need * 2)).slice(0, need)) {
      if (nm.has(r.n)) continue;
      const a = y - r.by, ph = a <= 22 ? 'rookie' : a <= 29 ? 'rise' : lv + U.normal(0, 12) >= 50 ? 'peak' : 'fall', yrs = Math.min(Math.max(0, a - 19), { rookie: 0, rise: 3, peak: 7, fall: 12 }[ph] + U.int(0, 3));
      delete r.st; delete r.ly;
      const n = npcMake(s, f, false, { n: npcWdName(s, f, r), g: r.g, by: r.by, sk: Math.round(U.clamp(lv, 1, 100)), pi: [r.id], ph, ys: y - yrs, dy: y - yrs });
      nm.add(n.n);
    }
  }
}
// 한 달: 채우기 (처음 한 번) → 이달 공개 → 새 기획 → 오래된 작품 지우기 (공개한 지 keep달 — 연말 시상식은 v334)
function mktProdMonth(s) {
  if (!mktVOn(s)) return;
  msEnsure(s);
  const mk = mktEnsure(s), N = {};
  if (!mk.V) mk.V = [];
  mktVFill(s, mk);
  for (const n of s.npc.L) N[n.id] = n;
  //   v338: 예능 프로그램의 한 달 (예능인 채우기 · 반년 성적 · 폐지 · 새 편성 · 12월 연예대상)
  //     여기서 터져도 배우 쪽 작품의 한 달은 돈다 (켄고 검수)
  try { mktEMonth(s, mk, N); } catch (e) { console.warn('예능 프로그램의 한 달을 건너뛴다', e); }
  //   v339: 웹툰 · 웹소설 연재작의 한 달 (작가 채우기 · 독자 · 순위 · 완결 · 새 연재)
  try { mktWMonth(s, mk); for (const n of s.npc.L) N[n.id] = n; } catch (e) { console.warn('웹툰 · 웹소설 연재의 한 달을 건너뛴다', e); }
  if (!mk.vs) { mk.vs = 1; for (let i = 1; i <= 9; i++) mktVPlans(s, mk, N, s.t + i); }
  //   v335: 이달 공개작의 점수를 먼저 모두 낸 뒤 성적을 셈한다 (같은 달 공개작끼리 서로를 본다)
  //   v336: 내 자리가 있는 작품 (v.my)은 내 결과 창이 공개한다 (mktVMine). 결과가 끝내 오지 않으면 (dl 지남) 빠졌던 사람을 되돌리고 여기서 공개한다
  //     아직 그 작품을 찍는 중이면 (입대 · 만삭 · 산후조리로 촬영이 멈췄다 — 켄고 검수) 되돌리지 않고 공개를 미룬다
  for (const v of mk.V) if (v.my && !v.o) {
    if (mktVShooting(s, v)) { if (v.at <= s.t + 1) { v.sh = Math.max(v.sh, s.t + 1); v.at = s.t + 2; } v.my.dl = Math.max(v.my.dl, v.at + MKR.dl); }
    else if (s.t > v.my.dl) mktVDrop(s, v);
  }
  const OP = mk.V.filter(v => !v.o && !v.my && v.at <= s.t);
  for (const v of OP) v.sc = Math.round(mktVScore(s, v, N));
  for (const v of OP) mktVOpen(s, v, N);
  //   v337: 12월 — 연기대상 · 영화상 (직업의 12월이 이미 열었으면 그대로 — 내가 그 직업이 아니어도 업계의 수상 기록은 남는다)
  if (calM(s) === 11) mktVAwards(s);
  mktVPlans(s, mk, N);
  mk.V = mk.V.filter(v => !v.o || s.t - v.at < MKV.keep);
}
// 검색 창 · 팀 카드: 배우 · 성우의 출연작 (가장 최근 셋) · 데뷔작
function mktVRows(s, n) {
  const R = [], L = (n.fw || []).slice(-3).reverse();
  if (L.length) R.push(['출연작', L.map(w => `${MKV.K[w[1]] ? MKV.K[w[1]].n : ''} 「${w[2]}」 (${w[0]}${w[3] ? ' · 주연' : ''}${w[4] >= MKV.hit ? ' · 흥행' : ''})`).join(' / ')]);
  if (n.bo) R.push(['데뷔', `${n.bo[0]}년 「${n.bo[1]}」에서 발탁`]);
  //   v337: 연기대상 · 영화상 수상
  if ((n.aw || []).length) R.push(['수상', n.aw.slice().sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(a => `${a[0]} ${mktAwFull(a[1])}`).join(' · ')]);
  return R;
}

// ───── v335: 같은 때 나온 작품끼리 (시청률 · 관객 · OTT 순위) ─────
// 계획 (14-6): 예전에는 드라마 시청률 · 영화 관객 · OTT 순위가 그 작품의 점수 하나로 정해졌다 (같은 때 나온 다른 작품이 없었다). 이제 같은 때 나온 실제 작품끼리 나눈다 — 업계 작품도 · 내 작품도
//   드라마: 방영을 두 달로 본다 — 이달과 지난달에 시작한 다른 드라마가 경쟁작. 영화: 이달 개봉작 + 지난달 개봉작 (절반만)
//     경쟁작의 힘 S = Σ 2^((점수 - base) / k) (제작사 수입의 흥행 배수와 같은 꼴). 시청률 · 관객 = 예전 식 × m, m = S0 × (1 + c) / (S + S0 × c) (lo~hi로 묶음)
//     S0: 평소 경쟁작의 힘 (영화 — 한 달 1.33편 + 지난달 절반, 편마다 평균 1.145. 드라마 — 잰 값: 새 세계 5년의 경쟁작 힘이 세계에 따라 1.9~2.6). 경쟁작이 평소만큼이면 예전 값 그대로, 두 배면 0.8배, 없으면 1.25배
//     경쟁이 평소보다 셌으면 (m이 hot 아래) 결과 글에 '쟁쟁한 경쟁작과 맞붙었다'
//   OTT: 지난 여섯 달에 나온 모든 작품 (드라마 · 영화 · 애니 · OTT 시리즈 — 플랫폼에 올라 있는 것들)과 줄 세운다. 다른 작품은 나온 지 한 달마다 4점씩 식는다. 순위 = 1 + 나보다 뜨거운 작품 수, 10위를 넘으면 '10위 밖'
//     (예전: 80점 넘으면 1위 · 70점 2~5위 · 58점 5~15위 · 그 아래 20위 밖 — 주사위. 실제 작품으로 줄 세우면 80점 1~2위 · 70점 3위쯤 · 58점 9위쯤 · 그 아래는 10위 밖
//      — 줄 선 작품이 스물네 편쯤이라 20위까지 세면 거의 모두 순위 안이다. 그래서 10위까지만 순위로 보인다: 순위에 드는 문턱이 예전 (58점)과 비슷하다)
//   내 작품: 성적을 낼 때 이 판의 경쟁작과 견주고 (mktVMy — video.js actor_res · film.js dir_res · script_res · studio.js coVRev · coARev), 그 뒤 판에 올린다 (mktVReg — me: 어느 직업으로 한 작품인가). 다음 달 업계 작품의 경쟁작이 된다
//     (이달 먼저 공개된 업계 작품은 내 작품을 보지 못했다 — 업계 작품은 달을 넘길 때, 내 작품은 그 뒤 결과 창에서 셈한다)
//   첫 기준값은 세계-설계.md 12장 (밸런스는 14-11)
const MKC = { base: 63, k: 12, S0: { drama: 2.3, film: 2.29 }, c: 3, lo: 0.8, hi: 1.25, old: 0.5, ott: { m: 5, cool: 4, out: 10 }, hot: 0.92 };
// 같은 때 경쟁작 (그 종류 · 이달과 지난달에 나온 것 · 점수가 난 것 · 자기는 빼고)
function mktVRivals(s, k, at, id) { const V = s.w && s.w.mk && s.w.mk.V; return V ? V.filter(v => v.k === k && v.id !== id && v.sc != null && v.at <= at && v.at >= at - 1) : []; }
function mktVMul(s, k, at, id) {
  const S0 = MKC.S0[k];
  if (!S0 || !mktVOn(s) || !s.w.mk || !s.w.mk.V) return 1;
  //   판이 막 켜진 달 (예전 저장의 첫 달 — 공개된 업계 작품이 아직 하나도 없다)은 경쟁작이 없는 것이 아니다: 예전 값 그대로 (켄고 검수)
  if (!s.w.mk.V.some(v => v.o && !v.me)) return 1;
  const S = mktVRivals(s, k, at, id).reduce((a, v) => a + (k === 'film' && v.at < at ? MKC.old : 1) * Math.pow(2, (v.sc - MKC.base) / MKC.k), 0);
  return U.clamp(S0 * (1 + MKC.c) / (S + S0 * MKC.c), MKC.lo, MKC.hi);
}
function mktVRate(sc, m) { return Math.round(U.clamp(U.clamp((sc - 30) / 3.5, 0.6, 32) * m, 0.6, 32) * 10) / 10; }
// OTT 순위: { rank, top — 1위 작품 (내가 1위면 2위 작품), n 줄 선 작품 수 }
function mktOttRank(s, sc, at, id) {
  const V = s.w && s.w.mk && s.w.mk.V, O = MKC.ott;
  const L = (V || []).filter(v => v.id !== id && v.sc != null && v.at <= at && v.at >= at - O.m).map(v => [v.sc - O.cool * (at - v.at), v]).sort((a, b) => b[0] - a[0]);
  return { rank: 1 + L.filter(x => x[0] > sc).length, top: L.length ? L[0][1] : null, n: L.length };
}
// 한 작품의 성적: { r 숫자 (드라마 시청률 % · 영화 관객 수 · OTT 순위), m 경쟁 배수, res 문장, line 경쟁작을 말하는 문장 (없으면 '') }. aud: 관객 수를 따로 셈한 쪽 (제작사 — 제작비에서)은 그 값에 m만 곱한다
function mktVResult(s, k, sc, at, id, aud) {
  const q = v => `「${v.n}」`;
  if (k === 'ott') {
    const R = mktOttRank(s, sc, at, id), out = R.rank > MKC.ott.out;
    return { r: R.rank, m: 1, res: `OTT 주간 순위 ${out ? MKC.ott.out + '위 밖' : R.rank + '위'}`, line: !R.top ? '' : R.rank > 1 ? `그 주 1위는 ${josa(q(R.top), '이가')} 차지했다` : `${josa(q(R.top), '이가')} 2위로 뒤를 이었다` };
  }
  if (k !== 'drama' && k !== 'film') return null;
  const m = mktVMul(s, k, at, id), L = mktVRivals(s, k, at, id).filter(v => v.r != null).sort((a, b) => b.sc - a.sc).slice(0, 2), tone = L.length && m <= MKC.hot ? ' 쟁쟁한 경쟁작과 맞붙었다' : '';
  if (k === 'drama') {
    const r = mktVRate(sc, m);
    return { r, m, res: `최고 시청률 ${r.toFixed(1)}%`, line: L.length ? `같은 때 방영한 ${L.map(v => `${josa(q(v), '은는')} ${(+v.r).toFixed(1)}%`).join(', ')}였다.${tone}`.replace(/\.$/, '') : '' };
  }
  const r = Math.min(1.7e7, Math.round((aud != null ? aud : typeof filmAud === 'function' ? filmAud(sc) : 0) * m / 100) * 100);
  return { r, m, res: `관객 ${fmtFans(r)}`, line: L.length ? `같은 때 개봉한 ${L.map(v => `${josa(q(v), '은는')} ${fmtFans(v.r)}`).join(', ')}을 모았다.${tone}`.replace(/\.$/, '') : '' };
}
// 내 작품의 성적 (드라마 · OTT · 영화만 — 그 밖은 null: 부른 쪽이 예전 식을 쓴다)
function mktVMy(s, tk, sc, aud) { return mktVOn(s) && s.w.mk && s.w.mk.V && (tk === 'drama' || tk === 'ott' || tk === 'film') ? mktVResult(s, tk, sc, s.t, null, aud) : null; }
// 내 작품을 판에 올린다 (o: { title, genre, me 직업, k 판에 올릴 종류 — 애니는 'anime' }). R: mktVMy의 결과 (없어도 된다 — 순위 없이 올린다)
function mktVReg(s, tk, sc, R, o) {
  if (!mktVOn(s) || !s.w.mk || !s.w.mk.V || !o || !o.title || !MKV.K[o.k || tk]) return;
  const mk = s.w.mk, v = { id: 'm' + (mk.vc = (mk.vc || 0) + 1).toString(36), k: o.k || tk, n: o.title, g: o.genre || '', t0: s.t, sh: s.t, at: s.t, o: 1, sc: Math.round(sc), c: [], me: o.me || 'me' };
  if (R && R.r != null) v.r = R.r;
  mk.V.push(v);
}

// ───── v336: 실제 배역 — 내 출연 · 연출 제안은 업계가 지금 캐스팅 중인 실제 작품의 자리 ─────
// 계획 (14-6): 예전에는 배우의 출연 제안 (video.js genProjects) · 연출감독의 연출 제안 (film.js genDirProjects)이 그 자리에서 지어낸 작품이었다 (제목 · 대본 · 함께 나오는 배우가 업계 작품과 상관없었다)
//   이제 드라마 · OTT 시리즈 · 영화 제안은 이달 (늦어도 지난달) 업계가 기획한 작품 (s.w.mk.V)의 자리다: 제목 · 장르 · 대본 (v.q — 그 작가의 실제 각본) · 감독 · 작가 · 함께 나오는 배우가 그 작품 그대로
//     배우: 주연 제안은 그 작품의 주연 한 자리 (되도록 나와 같은 성별), 조연 제안은 조연 한 자리 (업계 배우의 자리 먼저). 단역은 누구의 자리도 아니다
//     연출감독: 그 작품의 감독 자리
//     내가 붙으면 그 자리에 있던 사람은 빠진다 (mktVTake — 그해 출연 수도 하나 돌려준다). 떨어지거나 넘기면 그 사람이 그대로 한다 (pj.wc — 결과 글에 이름이 나온다)
//     캐스팅 중인 작품이 없으면 그 자리에서 새로 기획한다 (한 달에 plan편까지 — 감독 · 작가 · 출연진은 실제 사람). 그것도 안 되면 웹드라마 제안으로 (웹드라마 · 단편 · 뮤직비디오는 판 밖 — 예전대로)
//   일정: 내 촬영 달수에 맞춘다 (v.sh · v.at를 뒤로 — 늦게 합류했으면 그만큼 늦어진다). 공개는 촬영이 끝나고 그 작품의 공개 달에 (mktVWait — 예전: 드라마 2~8달 · OTT 3~9달 · 영화 6~14달 뒤 → 드라마 1 · OTT 2 · 영화 4달 뒤)
//   공개: 내 결과 창이 그 작품을 공개한다 (mktVMine — 점수는 내 결과의 점수 하나. 그 점수로 시청률 · 관객 · 순위, 감독 · 작가의 참여 기록, 함께 나온 배우의 출연작 · 인기 · 소식, 무명의 데뷔 — mktVOpen)
//     달 넘김 (mktProdMonth)은 내 자리가 있는 작품 (v.my)을 공개하지 않는다. 내 결과가 끝내 안 오면 (은퇴 · 사망 — dl달 지남) 빠졌던 사람을 되돌리고 (mktVDrop) 업계 작품으로 공개한다
//   v.my: { j 'actor' · 'dir', ri 배역, x 빠진 출연 칸 · xi 그 자리, d0 빠진 감독, dl 기다리는 마지막 달 }
const MKR = { late: 1, plan: 2, cast: 4, dl: 3 };
function mktVFind(s, id) { const V = id && s.w && s.w.mk && s.w.mk.V; return V ? V.find(v => v.id === id) : null; }
function mktVBusy(s, mk) {
  const busy = new Set(), sbusy = [];
  for (const v of mk.V) if (!v.o && v.sh > s.t) { for (const c of v.c) busy.add(c[2] || c[0]); for (const id of [v.d, v.wr].concat(v.a || [])) if (id && s.w.P[id]) sbusy.push(s.w.P[id]); }
  return [busy, sbusy];
}
// 그 배역으로 들어갈 자리 (v.c의 번호 — 없으면 -1). wc: 제안할 때 정해 둔 사람 (아직 그 자리에 있으면 그 자리)
function mktVSlot(s, v, ri, g, wc) {
  const L = v.c.map((c, i) => [c, i]).filter(x => x[0][1] === (ri === 2 ? 1 : 0));
  if (!L.length) return -1;
  const w = wc ? L.find(x => x[0][0] === wc) : null;
  if (w) return w[1];
  const sc = x => (ri === 1 && x[0][2] ? 2 : 0) + (g && s.w.P[x[0][0]] && s.w.P[x[0][0]].g === g ? 1 : 0);
  return L.slice().sort((a, b) => sc(b) - sc(a))[0][1];
}
// 제안할 작품 하나 ({ v, wc 지금 그 자리에 있는 사람 — 세계 사람 번호 · 없으면 0 }). ri: 2 주연 · 1 조연 · 0 단역 · 'dir' 감독. used: 이번에 이미 제안한 작품들
function mktVOffer(s, tk, ri, g, used) {
  const mk = s.w && s.w.mk;
  if (!mktVOn(s) || !mk || !mk.V || !mk.vs || !MKV.K[tk] || tk === 'anime') return null;
  const ok = v => !v.o && !v.my && v.k === tk && v.t0 >= s.t - MKR.late && v.at > s.t && !(used || []).includes(v.id) && (ri === 'dir' || ri === 0 || mktVSlot(s, v, ri, g) >= 0);
  const L = mk.V.filter(ok);
  let v = L.length ? U.pick(L) : null;
  if (!v) {
    const x = mk.vx && mk.vx[0] === s.t ? mk.vx : (mk.vx = [s.t, 0]);
    if (x[1] >= MKR.plan) return null;
    x[1]++;
    const N = {}, B = mktVBusy(s, mk);
    for (const n of s.npc.L) N[n.id] = n;
    v = mktVPlan(s, mk, tk, B[0], B[1], N, null, mktVUk(s));
    if (!ok(v)) return null;
  }
  const i = ri === 'dir' || ri === 0 ? -1 : mktVSlot(s, v, ri, g);
  return { v, wc: ri === 'dir' ? v.d || 0 : i >= 0 ? v.c[i][0] : 0 };
}
// 판이 켜져 있는가 (제안을 실제 작품에서 줄 수 있는가 — 꺼져 있으면 예전대로 지어낸 작품)
function mktVLive(s) { return mktVOn(s) && !!(s.w && s.w.mk && s.w.mk.V && s.w.mk.vs); }
// 그 제안의 자리가 아직 비어 있는가 (메시지함에 묵은 제안 — 실제 작품의 자리가 아니면 늘 참)
// 내가 지금 그 작품을 찍는 중인가
function mktVShooting(s, v) { return ['actor', 'director'].some(k => { const t = s.tracks && s.tracks[k]; return !!(t && t.proj && t.proj.wid === v.id); }); }
function mktVFree(s, pj) { if (!pj || !pj.wid) return true; const v = mktVFind(s, pj.wid); return !!v && !v.o && !v.my && v.at > s.t; }
// 떨어졌을 때 그 자리를 맡는 사람의 이름 (없으면 '')
function mktVHolder(s, pj) {
  const v = pj && pj.wid && pj.wc ? mktVFind(s, pj.wid) : null, r = v && s.w.P[pj.wc];
  if (!r) return '';
  const c = v.c.find(x => x[0] === pj.wc), n = c && c[2] && typeof npcBy === 'function' ? npcBy(s, c[2]) : null;
  return n ? n.n : c && c[3] ? c[3] : r.n || '';
}
// 세계 사람을 화면의 인물로 (출연 칸 하나 · 스태프 번호 하나)
function mktVActor(s, c) {
  const n = c[2] && typeof npcBy === 'function' ? npcBy(s, c[2]) : null, r = s.w.P[c[0]];
  if (n && n.pi && s.w.P[n.pi[0]] && typeof wActNpc === 'function') return wActNpc(s, n, '배우');
  return r && r.st !== 2 ? s.people[r.id] || (r.sk && r.sk.acting && typeof wActMake === 'function' ? wActMake(s, '배우', r, WA.fu) : null) : null;
}
function mktVStaff(s, id, j) {
  const r = id && s.w.P[id];
  if (!r || r.st === 2) return null;
  return s.people[id] ? (typeof msSync === 'function' ? msSync(s, s.people[id]) : s.people[id]) : typeof msMake === 'function' ? msMake(s, j, r) : null;
}
// 내가 그 자리를 맡는다 (j: 'actor' · 'dir', mon: 내 촬영 달수) → { v, cast 함께하는 배우들 (화면의 인물 — cast명까지), wr 작가 }. 자리가 이미 없으면 null
function mktVTake(s, pj, j, mon) {
  const v = pj && pj.wid ? mktVFind(s, pj.wid) : null;
  if (!v || v.o || v.my || v.k !== pj.tk || !mktVOn(s)) return null;
  const K = MKV.K[v.k], y = calY(s), my = { j }, cast = () => v.c.slice().sort((a, b) => (b[1] * 2 + (b[2] ? 1 : 0)) - (a[1] * 2 + (a[2] ? 1 : 0))).slice(0, MKR.cast).map(c => mktVActor(s, c)).filter(Boolean);
  //   단역은 그 작품에 얹힐 뿐이다: 자리도 일정도 건드리지 않고, 작품은 업계 작품으로 공개된다 (내 결과 창은 그 작품의 실제 성적을 보여 준다 — mktVMine. 켄고 검수: 단역의 점수가 작품 전체의 점수가 됐다)
  if (j === 'actor' && !pj.ri) return { v, cast: cast(), wr: mktVStaff(s, v.wr, 'w') };
  if (j === 'dir') { my.d0 = v.d || 0; v.d = null; }
  else {
    my.ri = pj.ri;
    const i = pj.ri ? mktVSlot(s, v, pj.ri, me(s).g, pj.wc) : -1;
    if (i >= 0) {
      const c = v.c.splice(i, 1)[0], n = c[2] && typeof npcBy === 'function' ? npcBy(s, c[2]) : null;
      my.x = c; my.xi = i;
      if (n && n.wy && n.wy[0] === y && n.wy[1] > 0) n.wy[1]--;
      if (!c[2] && s.w.P[c[0]]) delete s.w.P[c[0]].vc;
    }
  }
  v.sh = Math.max(v.sh, s.t + mon); v.at = Math.max(v.at, v.sh + K.air); my.dl = v.at + MKR.dl;
  v.my = my;
  return { v, cast: cast(), wr: mktVStaff(s, v.wr, 'w') };
}
// 촬영을 마쳤다: 공개까지 남은 달 (그 작품의 공개 달에 — 적어도 한 달 뒤). 내 자리가 없는 작품이면 0 (부른 쪽이 예전 식으로)
function mktVWait(s, pj) {
  const v = pj && pj.wid ? mktVFind(s, pj.wid) : null;
  if (!v) return 0;
  //   단역 (내 자리가 없다): 그 작품이 공개되는 달에 — 이미 공개됐으면 다음 달
  if (!v.my) return v.o ? 1 : Math.max(1, v.at - s.t);
  if (v.o) return 0;
  const w = Math.max(1, v.at - s.t);
  v.at = s.t + w; v.my.dl = v.at + MKR.dl;
  return w;
}
// 내 결과가 그 작품을 공개한다 (sc: 내 결과의 점수) → 성적 (mktVResult와 같은 꼴 + w: 1). 그 작품이 없으면 null (부른 쪽이 mktVMy · mktVReg로)
function mktVMine(s, pj, sc) {
  const v = pj && pj.wid ? mktVFind(s, pj.wid) : null;
  if (!v || !mktVOn(s)) return null;
  let R;
  //   이미 업계 작품으로 공개됐으면 (단역 — 내 자리가 없다 · 결과가 늦어 dl이 지났다) 그 작품의 실제 성적을 보여 준다 (점수는 그 작품의 점수 — 내 결과의 점수와 따로)
  if (v.o) R = mktVResult(s, v.k, v.sc, v.at, v.id);
  //   단역인데 아직 공개 전이면 (드묾) 성적만 지금 판에서 셈한다
  else if (!v.my) R = mktVResult(s, v.k, sc, s.t, v.id);
  else {
    const N = {};
    for (const n of s.npc.L) N[n.id] = n;
    v.sc = Math.round(sc); v.at = s.t; v.me = v.my ? v.my.j : 'me';
    mktVOpen(s, v, N);
    R = mktVResult(s, v.k, v.sc, v.at, v.id);
  }
  if (R) R.w = 1;
  return R;
}
// 내 자리를 물린다 (내 결과가 끝내 오지 않았다): 빠졌던 사람을 되돌린다
function mktVDrop(s, v) { mktVBack(s.w.mk, v, s.w.P, id => typeof npcBy === 'function' ? npcBy(s, id) : null); }
// 되돌리기 (달 넘김 · 세대 넘김 — mktCarry는 s 없이 부른다: P 세계 사람 표, nb 업계 기록 찾기 (없으면 그 확인은 건너뛴다))
//   켄고 검수: 세상을 떠난 사람 · 그사이 다른 작품에 들어간 사람 (이 작품보다 늦게 기획된 공개 전 작품 — 촬영을 마치고 공개를 기다리는 예전 작품은 겹쳐도 된다)은 되돌리지 않는다. 무명은 출연 중 표시 (vc)를 다시 켠다, 업계 배우는 그해 출연 수를 다시 센다
function mktVBack(mk, v, P, nb) {
  const my = v.my;
  if (!my) return;
  delete v.my;
  if (v.o) return;
  const live = id => !P || (P[id] && P[id].st !== 2), busy = id => (mk.V || []).some(x => x !== v && !x.o && x.t0 >= v.t0 && (x.d === id || x.wr === id || x.c.some(c => c[0] === id)));
  if (my.j === 'dir') { if (my.d0 && live(my.d0) && !busy(my.d0)) v.d = my.d0; return; }
  const c = my.x;
  if (!c || !live(c[0]) || busy(c[0])) return;
  const n = c[2] && nb ? nb(c[2]) : null;
  if (c[2] && nb && !n) return;
  v.c.splice(Math.min(my.xi || 0, v.c.length), 0, c);
  if (n && n.wy) n.wy[1]++;
  if (!c[2] && P && P[c[0]]) P[c[0]].vc = 1;
}

// ───── v337: 연기대상 · 영화상 — 후보 · 수상자는 그해 실제 작품의 실제 사람 ─────
// 계획 (14-6 — 사용자 2026-12-11: "연기 쪽은 수상자를 줄이는 게 아니라 배우를 늘리는 게 안 낫나"): 예전에는 내 그해 최고 점수가 정해진 문턱을 넘으면 받았고 (video.js actorAwards · film.js dirAwards · writerAwards · studio.js coVidYear), 함께 오른 후보는 지어낸 이름이었다
//   연기대상 (드라마 · OTT 시리즈 — 내 웹드라마도): 대상 · 작품상 · 연출상 · 작가상 · 최우수상 남녀 · 우수상 남녀 · 신인상 남녀 · 아역상
//   영화상 (영화 — 내 단편도): 작품상 · 감독상 · 주연상 남녀 · 조연상 남녀 · 신인상 남녀 · 신인감독상 · 각본상
//   집계: 지난해 12월 ~ 올해 11월에 공개된 작품 (12월에 직업의 한 달이 시상식을 열 때 12월 공개작은 아직 없다 — 다음 해로)
//   사람마다 그해 점수 = 가장 잘된 한 작품의 (작품 점수 + 연기 평가 − 조연이면 sup). 연기 평가 = (연기 − 55) × pf를 pfLo~pfHi로 (내 쪽은 결과 창의 연기 평 — 대호평 +14 · 호평 +8 · 혹평 −8 · 대혹평 −14: 예전 yearBest와 같은 값)
//     감독 · 작가: 작품 점수 + (연출 · 각본 − 55) × sf (내 쪽은 연출 평 — film.js DIR_RV_YB)
//   상마다 후보는 위에서 다섯 (nom), 수상은 맨 위 한 사람
//     연기대상: 대상 = 주연 가운데 맨 위. 최우수상 = 대상을 뺀 주연 가운데 성별마다 맨 위. 우수상 = 앞의 수상자를 뺀 모든 배우 (조연 포함) 가운데 성별마다 맨 위. 19세 미만은 아역상만 (예전 그대로 — kidNom 넘어야 후보 · kidWin 넘어야 수상)
//     영화상: 주연상 = 주연 가운데, 조연상 = 조연 가운데 성별마다 맨 위
//     신인상: 데뷔한 지 rk달 안 (또는 시기가 신인)이고 신인상을 받은 적 없는 배우. 신인감독상: 스태프 일을 시작한 지 rkS해 안이고 받은 적 없는 감독 (내 쪽은 예전 조건 그대로 — 배우: 성인이 된 뒤 세 편까지 · 감독: 첫 큰 작품 뒤 1년)
//   업계 배우가 받으면: 수상 기록 (n.aw [해, 상 번호] · 세계의 사람 r.aw2 [해, 상 번호, '']) · 인기가 오른다 (pop). 감독 · 작가는 r.aw2만
//   내 쪽 (열쇠 'me:actor' · 'me:dir' · 'me:writer' · 'me:co'): 직업의 12월이 mktVAwMine으로 읽어 시상식 창에 올린다. 군 복무 중 · 그만둔 활동은 후보에서 뺀다
//   s.w.mk.va — 올해 것만: { y, tv: [상…], film: [상…] }, 상 = { k, t 상 이름 (창), a 프리미엄 · 팬의 열쇠, ci 기록 번호, n 후보 [[열쇠, 이름, 누구 (0 업계 · 1 나 · 2 내 회사), 작품 제목]…], w 수상한 열쇠들 }
//   지난 수상: s.w.mk.YV[해] = [연기대상 대상, 드라마 작품상, 영화 작품상, 영화 감독상] 이름
const MKW = {
  nom: 5, sup: 6, pf: 0.35, pfLo: -12, pfHi: 14, sf: 0.2, rk: 24, rkS: 2, kid: 19, kidNom: 60, kidWin: 70,
  pop: { dae: 6, topM: 4, topF: 4, excM: 3, excF: 3, newM: 3, newF: 3, kid: 2, leadM: 4, leadF: 4, supM: 3, supF: 3 },
  tv: [['dae', '대상', '대상', 20], ['work', '작품상', '작품상', 21], ['dir', '연출상', '연출상', 22], ['wr', '작가상', '작가상', 23], ['topM', '남자 최우수상', '최우수상', 24], ['topF', '여자 최우수상', '최우수상', 25], ['excM', '남자 우수상', '우수상', 26], ['excF', '여자 우수상', '우수상', 27], ['newM', '남자 신인상', '신인상', 28], ['newF', '여자 신인상', '신인상', 29], ['kid', '아역상', '아역상', 30]],
  film: [['work', '작품상', '작품상', 40], ['dir', '감독상', '감독상', 41], ['leadM', '남우주연상', '주연상', 42], ['leadF', '여우주연상', '주연상', 43], ['supM', '남우조연상', '조연상', 44], ['supF', '여우조연상', '조연상', 45], ['newM', '남자 신인상', '신인상', 46], ['newF', '여자 신인상', '신인상', 47], ['newDir', '신인감독상', '신인감독상', 48], ['wr', '각본상', '각본상', 49]],
  newA: [28, 29, 46, 47], newD: 48, show: { tv: '연기', film: '영화' },
};
// 상 번호 → 온전한 이름 (검색 창 · 카드: '연말 가요 시상식 본상' · '연기대상 최우수상' · '영화상 남우주연상')
function mktAwFull(ci) {
  const t = MKW.tv.find(c => c[3] === ci), f = MKW.film.find(c => c[3] === ci);
  if (t) return t[0] === 'dae' ? '연기대상' : `연기대상 ${t[1]}`;
  if (f) return `영화상 ${f[1]}`;
  const e = typeof MKE !== 'undefined' ? MKE.A.find(c => c[2] === ci) : null;
  if (e) return e[0] === 'dae' ? '연예대상' : `연예대상 ${e[1]}`;
  return `연말 가요 시상식 ${mktAwName(ci)}`;
}
// 내 그해 최고를 적는다 (직업의 결과 창 — t.yb[tv · film] = [점수, 제목, 배역]). 종류: 영화 · 단편 → film, 그 밖 → tv
//   배우 (ri가 있다)의 조연 · 단역은 업계 배우와 같이 sup만큼 뺀 값으로 견준다 (켄고 검수: 내 점수에는 배역 보너스가 있어 단역이 오히려 높게 나왔다)
function mktVYb(t, tk, p, title, ri) { const sh = tk === 'film' || tk === 'short' ? 'film' : 'tv', v = p - (ri != null && ri < 2 ? MKW.sup : 0); t.yb = t.yb || {}; if (!t.yb[sh] || v > t.yb[sh][0]) t.yb[sh] = [Math.round(v * 10) / 10, title, ri == null ? 2 : ri]; }
function mktVAwards(s) {
  if (!mktVLive(s)) return null;
  const mk = s.w.mk, y = calY(s);
  if (mk.va && mk.va.y === y) return mk.va;
  const N = {}, byP = {}, A = { tv: {}, film: {} }, D = { tv: {}, film: {} }, WR = { tv: {}, film: {} }, WK = { tv: {}, film: {} };
  for (const n of s.npc.L) { N[n.id] = n; if (n.f === 'actor' && n.pi) byP[n.pi[0]] = n; }
  const cl = (x, m) => U.clamp(((x || 55) - 55) * m, MKW.pfLo, MKW.pfHi), best = (M, k, e) => { if (!M[k] || e.p > M[k].p) M[k] = e; };
  const alive = id => id && s.w.P[id] && s.w.P[id].st !== 2;
  for (const v of mk.V) {
    if (!v.o || v.sc == null || !(v.at >= s.t - 12 && v.at < s.t) || !(v.k === 'drama' || v.k === 'ott' || v.k === 'film')) continue;
    const sh = v.k === 'film' ? 'film' : 'tv', mine = v.me === 'co' ? 'me:co' : v.me === 'dir' ? 'me:dir' : null;
    best(WK[sh], mine || 'w:' + v.id, { k: mine || 'w:' + v.id, nm: `「${v.n}」`, p: v.sc, w: '', who: v.me === 'co' ? 2 : v.me === 'dir' ? 1 : 0 });
    for (const c of v.c) {
      const r = s.w.P[c[0]], n = (c[2] && N[c[2]]) || byP[c[0]];
      if (!r || r.st === 2 || !n || n.f !== 'actor') continue;
      const a = mktVLv(s, c[0], 'acting') || n.sk || 35;
      best(A[sh], n.id, { k: n.id, nm: n.n, g: r.g, lead: !!c[1], p: v.sc + cl(a, MKW.pf) - (c[1] ? 0 : MKW.sup), w: v.n, who: 0, kid: y - r.by < MKW.kid,
        rk: (n.ph === 'rookie' || npcD0(s, n) >= s.t - MKW.rk) && !(n.aw || []).concat(r.aw2 || []).some(z => MKW.newA.includes(z[1])) });
    }
    if (alive(v.d)) { const r = s.w.P[v.d]; best(D[sh], v.d, { k: 'p:' + v.d, nm: r.n, p: v.sc + cl(mktVLv(s, v.d, 'direct'), MKW.sf), w: v.n, who: 0, rk: r.sy != null && r.sy >= y - MKW.rkS && !(r.aw2 || []).some(z => z[1] === MKW.newD) }); }
    if (alive(v.wr)) { const r = s.w.P[v.wr]; best(WR[sh], v.wr, { k: 'p:' + v.wr, nm: r.n, p: v.sc + cl(mktVLv(s, v.wr, 'script'), MKW.sf), w: v.n, who: 0 }); }
  }
  //   내 쪽: 지금 하고 있는 활동만 (군 복무 중에는 직업의 한 달이 돌지 않아 상을 받을 수 없다 — 자리만 차지하지 않게)
  const T = s.tracks || {}, act = j => !s.army && typeof trackOn === 'function' && trackOn(s, j) && T[j].st === 'active', on = j => act(j) && T[j].yb, p0 = me(s), a0 = age(s);
  //   업데이트한 저장의 첫 12월: 그해 결과가 예전 값 (t.yearBest)에만 있으면 그것으로 (제목은 그해 기록에서 — 켄고 검수)
  const old = (j, re) => { const t = T[j]; if (!act(j) || t.yb || !(t.yearBest > 0)) return; const w = (s.works || []).filter(x => x && x.y === y && re.test(x.by || '')).sort((a, b) => (b.sc || 0) - (a.sc || 0))[0]; if (w) t.yb = { [/영화/.test(w.type || '') ? 'film' : 'tv']: [t.yearBest, w.title, /주연|연출|각본/.test(w.by) ? 2 : 1] }; };
  old('actor', /주연|조연|단역/); old('director', /연출/); old('writer', /^각본$/);
  for (const sh of ['tv', 'film']) {
    if (on('actor') && T.actor.yb[sh]) { const b = T.actor.yb[sh]; A[sh]['me'] = { k: 'me:actor', nm: actName(s, 'actor'), g: p0.g, lead: b[2] === 2, p: b[0], w: b[1], who: 1, kid: a0 < MKW.kid, rk: a0 >= MKW.kid && !T.actor.rookie && (T.actor.adultWorks || 0) <= 3 }; }
    if (on('director') && T.director.yb[sh]) { const b = T.director.yb[sh]; D[sh]['me'] = { k: 'me:dir', nm: p0.name, p: b[0], w: b[1], who: 1, rk: !T.director.rookie && T.director.debutT != null && s.t - T.director.debutT < 12 }; }
    if (on('writer') && T.writer.yb[sh]) { const b = T.writer.yb[sh]; WR[sh]['me'] = { k: 'me:writer', nm: p0.name, p: b[0], w: b[1], who: 1 }; }
  }
  const out = { y, tv: [], film: [], my: {} }, top = L => L.slice().sort((a, b) => b.p - a.p).slice(0, MKW.nom);
  //   내 그해 최고는 여기서 비운다 (한 해에 한 번 — 군 복무 중 · 쉬는 중이라 후보에서 빠진 해의 값이 다음 해로 넘어가지 않게: 켄고 검수). 그해 어느 시상식에 작품이 있었는지만 남긴다 (out.my — 직업의 12월이 창을 띄울 때 읽는다)
  for (const j of ['actor', 'director', 'writer']) if (T[j] && T[j].yb) { if (act(j)) out.my[j] = { tv: T[j].yb.tv ? 1 : 0, film: T[j].yb.film ? 1 : 0 }; delete T[j].yb; }
  const cat = (sh, key, L, win) => {
    const def = MKW[sh].find(c => c[0] === key), X = top(L);
    if (!X.length) return null;
    const c = { k: key, t: def[1], a: def[2], ci: def[3], n: X.map(x => [x.k, x.nm, x.who, x.w || '']), w: win === false ? [] : [X[0].k] };
    out[sh].push(c);
    return win === false ? null : X[0];
  };
  const G = [['M', '남'], ['F', '여']];
  {
    const L = Object.values(A.tv), ad = L.filter(x => !x.kid), got = [], kids = L.filter(x => x.kid && x.p >= MKW.kidNom).sort((a, b) => b.p - a.p);
    const d = cat('tv', 'dae', ad.filter(x => x.lead)); if (d) got.push(d);
    cat('tv', 'work', Object.values(WK.tv)); cat('tv', 'dir', Object.values(D.tv)); cat('tv', 'wr', Object.values(WR.tv));
    for (const g of G) { const w = cat('tv', 'top' + g[0], ad.filter(x => x.lead && x.g === g[1] && !got.includes(x))); if (w) got.push(w); }
    for (const g of G) { const w = cat('tv', 'exc' + g[0], ad.filter(x => x.g === g[1] && !got.includes(x))); if (w) got.push(w); }
    for (const g of G) cat('tv', 'new' + g[0], ad.filter(x => x.rk && x.g === g[1]));
    cat('tv', 'kid', kids, kids.length ? kids[0].p >= MKW.kidWin : false);
  }
  {
    const L = Object.values(A.film);
    cat('film', 'work', Object.values(WK.film)); cat('film', 'dir', Object.values(D.film));
    for (const g of G) cat('film', 'lead' + g[0], L.filter(x => x.lead && x.g === g[1]));
    for (const g of G) cat('film', 'sup' + g[0], L.filter(x => !x.lead && x.g === g[1]));
    for (const g of G) cat('film', 'new' + g[0], L.filter(x => x.rk && x.g === g[1]));
    cat('film', 'newDir', Object.values(D.film).filter(x => x.rk)); cat('film', 'wr', Object.values(WR.film));
  }
  //   상의 차례는 표 (MKW.tv · MKW.film)대로
  for (const sh of ['tv', 'film']) out[sh].sort((a, b) => a.ci - b.ci);
  //   업계 수상자에게 적는다
  for (const sh of ['tv', 'film']) for (const c of out[sh]) for (const k of c.w) {
    const n = N[k], pid = n ? n.pi && n.pi[0] : k.slice(0, 2) === 'p:' ? k.slice(2) : null, r = pid && s.w.P[pid];
    if (n) { n.aw = (n.aw || []).concat([[y, c.ci]]); if (MKW.pop[c.k]) n.pop = U.clamp((n.pop || 1) + MKW.pop[c.k], 1, 99); }
    if (r && (n || k.slice(0, 2) === 'p:')) r.aw2 = (r.aw2 || []).concat([[y, c.ci, '']]);
  }
  const nm = (sh, key) => { const c = out[sh].find(z => z.k === key), z = c && c.w.length ? c.n.find(q => q[0] === c.w[0]) : null; return z ? z[1] : ''; };
  mk.YV = mk.YV || {};
  mk.YV[y] = [nm('tv', 'dae'), nm('tv', 'work'), nm('film', 'work'), nm('film', 'dir')];
  mk.va = out;
  return out;
}
// 내가 후보에 오른 상들 (key: 'me:actor' · 'me:dir' · 'me:writer' · 'me:co') → [{ show '연기' · '영화', cat 프리미엄 · 팬의 열쇠, lab 상 이름 (창), name 기록에 남는 이름, won, k }]
function mktVAwMine(s, key) {
  const A = mktVAwards(s), out = [];
  if (!A) return out;
  for (const sh of ['tv', 'film']) for (const c of A[sh]) if (c.n.some(x => x[0] === key)) {
    out.push({ show: MKW.show[sh], cat: c.a, lab: c.t, name: sh === 'tv' ? (c.k === 'dae' ? '연기대상' : `연기대상 ${c.a}`) : `영화상 ${c.t}`, won: c.w.includes(key), k: c.k, nm: c.n.find(x => x[0] === key)[1] });
  }
  return out;
}
// 시상식 창에 올릴 꼴 (music.js award_show — show: '연기' · '영화'): [{ t 상 이름, n [[이름, 누구, 작품]…], w 수상자 이름들, me 내가 후보인가 }]
function mktVAwShow(s, show, y) {
  //   v338: 연예대상 (mk.ea)도 같은 꼴로
  const mk = s.w && s.w.mk, A = mk && (show === '연예' ? mk.ea : mk.va), sh = show === '연기' ? 'tv' : show === '영화' ? 'film' : show === '연예' ? 'c' : null;
  if (!A || A.y !== y || !sh) return null;
  return A[sh].map(c => ({ t: c.t, n: c.n.map(x => [x[1], x[2], x[3]]), w: c.w.map(k => (c.n.find(x => x[0] === k) || [])[1]).filter(Boolean), ww: c.w.map(k => (c.n.find(x => x[0] === k) || [])[3] || ''), me: c.n.some(x => x[2]) }));
}

// ───── v338: 예능 — 업계 예능 프로그램 · 실제 고정 출연 · 연예대상 ─────
// 계획 (14-6 — 사용자 2026-12-11: 예능인 9 → 30쯤 · 예능 프로그램 12개쯤 · 연예대상 대상 1 · 최우수상 1 · 우수상 2 · 신인상 1)
//   예전: 업계 예능인 (9명)은 주사위로 '맡은 프로그램이 화제가 됐다'가 나왔고 프로그램은 없었다. 내가 받는 예능 제안은 그 자리에서 지어낸 프로그램, 연예대상은 내 점수가 문턱을 넘으면 수상 · 후보는 지어낸 이름
//   사람: 예능인 30명 (npc.js NPC_F.variety.cnt). 처음 한 번 세계의 사람으로 채운다 (mktEFill — 배우 · 성우와 같은 길: 꿈을 접은 예능 특기 있는 사람, 실제 값 그대로)
//   프로그램 (s.w.mk.E — n개): { id 'e…', n 제목, bc 방송사, g 형식, t0 시작한 달, m 방송한 달 수, life 수명, c [업계 예능인 id…] 고정 (맨 앞이 MC), wr 예능 작가 (세계의 사람 번호), sc 최근 반년 성적, my 내가 고정인가 }
//     편성: 방송사마다 고르게 (프로그램이 가장 적은 방송사), 형식은 내 제안과 같이 (trend 확률로 요즘 유행 · 아니면 아무거나), 제목은 game.js tvShowTitle
//     고정: cast명. 인기가 높을수록 잘 뽑히고, 한 사람은 per개까지
//     반년마다 성적 (내 고정 프로그램의 반년 성적과 같은 눈금 — video.js): 고정들의 평균 (예능 × 0.5 + 인기 / 25 × 3) + 유행이면 4 + 작가 (구성 − 55) × wf + 6 + 운 N(0, 12)
//       hit 이상이면 화제 — 고정들의 인기가 오르고 소식 (예전 주사위의 '맡은 프로그램이 화제가 됐다'를 대신한다. 폭은 예전 한 해 기대값에 맞춤)
//       방송한 지 min달이 넘었고 최근 성적이 전체에서 아래 cut개 안이면 폐지, 수명 (life달)이 차면 막을 내린다. 빈자리는 새 프로그램으로
//     사람마다 그해 최고 (n.vy [시상식 해, 점수, 제목]): 프로그램 성적 + 20 + (내 예능 − 고정 평균) × 0.25 + (내 인기 − 고정 평균) / 25 × 1.5 — 내 쪽 yearBest (성적 + 20)와 같은 눈금
//   내 쪽 (video.js): 고정 · 게스트 제안이 지금 방송 중인 실제 프로그램 (제목 · 방송사 · 형식 그대로 — genShow). 고정으로 합류하면 그 프로그램의 성적은 내 반년 성적이 정한다 (mktEMine — 함께 고정인 예능인들에게도 그 성적이 간다)
//     폐지 문턱은 예전 식 + 같은 형식 프로그램 (없으면 전체)의 최근 성적이 평소 (E0)보다 높은 만큼 × c (lo~hi) — 경쟁작이 잘 나갈수록 버티기 어렵다 (v335와 같은 생각: 평소면 예전 그대로)
//     내 프로그램이 폐지 · 종영하면 업계의 그 프로그램도 끝난다. 내가 하차하면 (예능 활동을 그만둠) 프로그램은 업계의 것으로 계속된다
//   연예대상 (mktEAwards — 12월, 한 해 한 번 · s.w.mk.ea): 그해 최고 순서로 대상 1 → 최우수상 1 → 우수상 2 (앞의 수상자는 빼고, 후보는 상마다 다섯 · 우수상은 여섯). 신인 (데뷔 rk달 안이고 신인상을 받은 적 없음 — 내 쪽은 예전 조건: 활동 24달 안)은 신인상만
//     내 쪽은 열쇠 'me:variety' (video.js varAwards — t.vb [점수, 제목]). 업계 수상자: n.aw [해, 상 번호 60~63] · r.aw2 · 인기
const MKE = {
  n: 12, cast: [3, 4], per: 2, life: [12, 48], chk: 6, min: 12, cut: 2, trend: 0.35, wf: 0.1, hit: 55,
  pop: [1.5, 3, 0, 0.4], E0: 47, c: 0.4, lo: -5, hi: 5, nom: 5, rk: 24,
  A: [['dae', '대상', 60, 1, 6], ['top', '최우수상', 61, 1, 4], ['exc', '우수상', 62, 2, 3], ['new', '신인상', 63, 1, 3]],
};
function mktELive(s) { return mktVOn(s) && !!(s.w && s.w.mk && s.w.mk.E); }
// 분야 하나를 정원까지 세계의 사람으로 채운다 (mktVFill과 같은 길)
function mktFillF(s, f, y) {
  const F = MKV.fill, need = NPC_F[f].cnt - npcList(s, f).length;
  if (need <= 0) return;
  const ks = npcWdKs(f), nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name])), C = [];
  if (!ks.length) return;
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by;
    if (r.st !== 3 || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.ps || r.m || !r.sk || !r.sk[ks[0]] || s.people[id] || a < F.age[0] || a > F.age[1] || nm.has(r.n)) continue;
    const lv = npcWdLv(r, ks, f, s);
    if (lv >= F.min) C.push([r, lv]);
  }
  C.sort((a, b) => b[1] - a[1]);
  for (const [r, lv] of U.shuffle(C.slice(0, need * 2)).slice(0, need)) {
    if (nm.has(r.n)) continue;
    const a = y - r.by, ph = a <= 22 ? 'rookie' : a <= 29 ? 'rise' : lv + U.normal(0, 12) >= 50 ? 'peak' : 'fall', yrs = Math.min(Math.max(0, a - 19), { rookie: 0, rise: 3, peak: 7, fall: 12 }[ph] + U.int(0, 3));
    delete r.st; delete r.ly;
    const n = npcMake(s, f, false, { n: npcWdName(s, f, r), g: r.g, by: r.by, sk: Math.round(U.clamp(lv, 1, 100)), pi: [r.id], ph, ys: y - yrs, dy: y - yrs });
    nm.add(n.n);
  }
}
function mktESk(s, n) { return (n.pi && mktVLv(s, n.pi[0], 'variety')) || n.sk || 35; }
// 고정을 k명 고른다 (인기가 높을수록 · 한 사람은 per개까지 · no에 있는 사람은 빼고)
function mktECast(s, mk, k, no) {
  const cnt = {}, out = [];
  for (const e of mk.E) for (const id of e.c) cnt[id] = (cnt[id] || 0) + 1;
  const C = npcList(s, 'variety').filter(n => (cnt[n.id] || 0) < MKE.per && n.ph !== 'rest' && !(no || []).includes(n.id));
  while (out.length < k && C.length) {
    let tot = 0; for (const n of C) tot += (n.pop || 1) + 5;
    let x = U.fl(0, tot), i = 0;
    for (; i < C.length - 1; i++) { x -= (C[i].pop || 1) + 5; if (x <= 0) break; }
    out.push(C.splice(i, 1)[0]);
  }
  //   맨 앞이 MC: 인기가 가장 높은 사람
  return out.sort((a, b) => (b.pop || 0) - (a.pop || 0)).map(n => n.id);
}
function mktEPlan(s, mk, m0) {
  const bn = {}; for (const b of BROADCASTERS) bn[b] = 0;
  for (const e of mk.E) bn[e.bc] = (bn[e.bc] || 0) + 1;
  const lo = Math.min(...BROADCASTERS.map(b => bn[b])), bc = U.pick(BROADCASTERS.filter(b => bn[b] === lo));
  const g = U.chance(MKE.trend) && s.trendTV ? s.trendTV.show : U.pick(SHOW_TRENDS), c = mktECast(s, mk, U.int(MKE.cast[0], MKE.cast[1]));
  if (c.length < 2) return null;
  const wr = typeof msPick === 'function' && s.w.ms && s.w.ms.t ? msPick(s, 't', 2) : null;
  mk.eq = (mk.eq || 0) + 1;
  const e = { id: 'e' + mk.eq, n: tvShowTitle(g), bc, g, t0: s.t - (m0 || 0), m: m0 || 0, life: U.int(MKE.life[0], MKE.life[1]), c, wr: wr ? wr.id : 0 };
  mk.E.push(e);
  return e;
}
// 반년 성적 (운 포함)
function mktEScore(s, e, N) {
  const L = e.c.map(id => N[id]).filter(Boolean);
  if (!L.length) return 0;
  let a = 0; for (const n of L) a += mktESk(s, n) * 0.5 + (n.pop || 1) / 25 * 3;
  const w = e.wr ? mktVLv(s, e.wr, 'script') : 0;
  return a / L.length + (s.trendTV && e.g === s.trendTV.show ? 4 : 0) + (w ? (w - 55) * MKE.wf : 0) + 6 + U.normal(0, 12);
}
// 시상식 해: 12월에 그해 연예대상을 셈한 뒤의 성적은 다음 해 것 (셈하기 전 — 내 직업의 12월 반년 점검 — 은 그해 것: 내 쪽 그해 최고와 같은 해로)
function mktEAy(s) { const mk = s.w.mk, y = calY(s); return y + (calM(s) === 11 && mk.ea && mk.ea.y === y ? 1 : 0); }
// 프로그램의 반년 성적을 적고 고정들에게 돌린다 (그해 최고 · 인기 · 소식)
function mktEApply(s, e, sc, N) {
  e.sc = Math.round(sc * 10) / 10;
  const L = e.c.map(id => N[id]).filter(Boolean), hit = sc >= MKE.hit, ay = mktEAy(s), P = MKE.pop;
  let ak = 0, ap = 0; for (const n of L) { ak += mktESk(s, n); ap += n.pop || 1; }
  ak /= L.length || 1; ap /= L.length || 1;
  L.forEach((n, i) => {
    const p = Math.round((sc + 20 + (mktESk(s, n) - ak) * 0.25 + ((n.pop || 1) - ap) / 25 * 1.5) * 10) / 10;
    if (!n.vy || n.vy[0] !== ay || p > n.vy[1]) n.vy = [ay, p, e.n];
    n.pop = U.clamp((n.pop || 1) + (hit ? U.fl(P[0], P[1]) : U.fl(P[2], P[3])), 1, 99);
    if (hit) { n.hitT = s.t; if (i === 0 || U.chance(0.3)) npcNews(s, n, `${e.bc} 「${e.n}」${i === 0 ? '의 진행으로' : '에서'} 화제가 됐다.`, false, true); }
  });
}
function mktEEnd(s, mk, e, why, N) {
  const i = mk.E.indexOf(e);
  if (i < 0) return;
  mk.E.splice(i, 1);
  const n = N && N[e.c[0]];
  if (n && U.chance(0.5)) npcNews(s, n, `진행하던 ${e.bc} ${josa(`「${e.n}」`, '이가')} ${why === 'life' ? '막을 내렸다' : '폐지됐다'}.`, false, false);
}
function mktEFind(s, id) { const mk = s.w && s.w.mk; return id && mk && mk.E ? mk.E.find(e => e.id === id) || null : null; }
// 한 달 (mktProdMonth가 부른다)
function mktEMonth(s, mk, N) {
  if (!mk.ep) { mk.ep = 1; mktFillF(s, 'variety', calY(s)); for (const n of s.npc.L) N[n.id] = n; }
  const first = !mk.E;
  if (first) mk.E = [];
  //   12월: 연예대상을 먼저 (이달의 반년 성적은 다음 해 것이다 — 먼저 셈하지 않으면 이달 성적이 그해 최고를 덮어쓴다)
  if (calM(s) === 11) mktEAwards(s);
  const t = typeof trackOn === 'function' && trackOn(s, 'variety') ? s.tracks.variety : null;
  for (const e of mk.E.slice()) {
    //   그만둔 · 세상을 떠난 고정은 빠지고, 둘이 안 되면 새 고정을 들인다
    e.c = e.c.filter(id => N[id]);
    if (e.c.length < MKE.cast[0]) { for (const id of mktECast(s, mk, MKE.cast[0] - e.c.length, e.c)) e.c.push(id); e.c.sort((a, b) => (N[b].pop || 0) - (N[a].pop || 0)); }
    if (!e.c.length) { mktEEnd(s, mk, e, 'cut', N); continue; }
    //   내가 고정인 프로그램은 내 한 달이 성적 · 폐지를 정한다 (video.js). 내가 하차했으면 업계의 것으로
    if (e.my && !(t && t.st === 'active' && (t.shows || []).some(x => x.eid === e.id))) delete e.my;
    e.m++;
    //   내 한 달이 돌지 않는 동안 (군 복무 · 만삭~산후조리)은 업계가 성적을 낸다 — 함께 고정인 예능인들의 그해 기록이 비지 않게. 내 자리는 그대로라 폐지 · 종영은 하지 않는다 (켄고 검수)
    const away = e.my && (!!s.army || (typeof matLate === 'function' && matLate(s)));
    if ((e.my && !away) || e.m % MKE.chk) continue;
    mktEApply(s, e, mktEScore(s, e, N), N);
    if (e.my) continue;
    if (e.m >= e.life) mktEEnd(s, mk, e, 'life', N);
    else if (e.m >= MKE.min) {
      const R = mk.E.filter(x => x.sc != null).sort((a, b) => a.sc - b.sc);
      if (R.length >= MKE.n - 2 && R.indexOf(e) >= 0 && R.indexOf(e) < MKE.cut) mktEEnd(s, mk, e, 'cut', N);
    }
  }
  for (let i = 0; i < (first ? MKE.n : 2) && mk.E.length < MKE.n; i++) {
    const e = mktEPlan(s, mk, first ? U.int(0, 23) : 0);
    if (!e) break;
    //   처음 채울 때는 이미 방송 중이던 것으로 (최근 성적도 하나 — 인기 · 소식 없이)
    if (first) { if (e.m >= MKE.chk) e.sc = Math.round(mktEScore(s, e, N) * 10) / 10; }
    else if (N[e.c[0]] && U.chance(0.5)) npcNews(s, N[e.c[0]], `${e.bc}의 새 예능 「${e.n}」 진행을 맡았다.`, false, false);
  }
}
// 내 제안에 쓸 실제 프로그램 (video.js genShow — 내가 이미 고정인 것은 빼고)
function mktEOffer(s, fixed, no) {
  if (!mktELive(s)) return null;
  const mk = s.w.mk, t = s.tracks && s.tracks.variety, mine = t && t.shows ? t.shows.map(x => x.eid) : [];
  //   내가 고정인 프로그램은 게스트 제안에서도 뺀다 (켄고 검수)
  const C = mk.E.filter(e => !e.my && !mine.includes(e.id) && !(no || []).includes(e.id));
  if (!C.length) return null;
  //   예전처럼 trend 확률로는 요즘 유행 형식에서 (있으면)
  const T = s.trendTV ? C.filter(e => e.g === s.trendTV.show) : [];
  return T.length && U.chance(MKE.trend) ? U.pick(T) : U.pick(C);
}
// 고정으로 합류 (video.js doShow)
//   이미 내가 고정인 프로그램이면 (묵은 제안 메시지를 뒤늦게 수락) 이어 붙이지 않는다 (켄고 검수)
function mktEJoin(s, id) { const e = mktEFind(s, id); if (!e || e.my) return false; e.my = 1; return true; }
// 함께 고정인 예능인들 (이름 — 내 직업 창 · 결과 글)
function mktEMates(s, id) { const e = mktEFind(s, id); return e ? e.c.map(x => npcBy(s, x)).filter(Boolean).map(n => n.n) : []; }
// 내 폐지 문턱에 더할 값 + 가장 센 경쟁 프로그램 (같은 형식 — 없으면 전체)
function mktERival(s, sh) {
  if (!mktELive(s)) return { d: 0, top: null };
  const L = s.w.mk.E.filter(e => e.id !== sh.eid && e.sc != null), G = L.filter(e => e.g === sh.genre), R = G.length ? G : L;
  if (!R.length) return { d: 0, top: null };
  let a = 0; for (const e of R) a += e.sc;
  return { d: U.clamp((a / R.length - MKE.E0) * MKE.c, MKE.lo, MKE.hi), top: R.slice().sort((x, y) => y.sc - x.sc)[0] };
}
// 내 반년 성적을 그 프로그램의 성적으로 (함께 고정인 예능인들에게도 간다). end: 폐지 'cut' · 종영 'life'
function mktEMine(s, sh, sc, end) {
  const e = mktEFind(s, sh.eid);
  if (!e) return;
  const N = {}; for (const n of s.npc.L) N[n.id] = n;
  mktEApply(s, e, sc, N);
  if (end) mktEEnd(s, s.w.mk, e, end, N);
}
// 내 그해 최고 (video.js — t.vb [점수, 제목])
function mktEYb(t, p, title) { if (!t.vb || p > t.vb[0]) t.vb = [Math.round(p * 10) / 10, title]; }
function mktEAwards(s) {
  if (!mktELive(s)) return null;
  const mk = s.w.mk, y = calY(s);
  if (mk.ea && mk.ea.y === y) return mk.ea;
  const L = [];
  for (const n of npcList(s, 'variety')) {
    if (!n.vy || n.vy[0] !== y) continue;
    const r = n.pi && s.w.P[n.pi[0]];
    L.push({ k: n.id, nm: n.n, p: n.vy[1], w: n.vy[2], who: 0, rk: (n.ph === 'rookie' || npcD0(s, n) >= s.t - MKE.rk) && !(n.aw || []).concat((r && r.aw2) || []).some(z => z[1] === 63) });
  }
  const t = s.tracks && s.tracks.variety, on = !s.army && t && typeof trackOn === 'function' && trackOn(s, 'variety') && t.st === 'active';
  const out = { y, c: [], my: 0 };
  if (t) {
    //   업데이트한 저장의 첫 12월: 그해 결과가 예전 값 (t.yearBest)에만 있으면 그것으로 (제목은 그해 예능 기록에서)
    if (on && !t.vb && t.yearBest > 0) { const w = (s.works || []).filter(x => x && x.y === y && x.type === '예능').pop(); if (w) t.vb = [t.yearBest, w.title]; }
    if (on && t.vb) { out.my = 1; L.push({ k: 'me:variety', nm: actName(s, 'variety'), p: t.vb[0], w: t.vb[1], who: 1, rk: !t.rookie && t.months + (t.pastM || 0) <= 24 }); }
    //   한 해에 한 번 여기서 비운다 (군 복무 중 · 쉬는 해의 값이 다음 해로 넘어가지 않게)
    delete t.vb;
  }
  L.sort((a, b) => b.p - a.p);
  const got = [], cat = (key, C) => {
    const D = MKE.A.find(a => a[0] === key), X = C.slice(0, MKE.nom + D[3] - 1);
    if (!X.length) return;
    const W = X.slice(0, D[3]);
    out.c.push({ k: key, t: D[1], a: D[1], ci: D[2], n: X.map(x => [x.k, x.nm, x.who, x.w || '']), w: W.map(x => x.k) });
    for (const x of W) got.push(x);
  };
  const ad = L.filter(x => !x.rk);
  cat('dae', ad); cat('top', ad.filter(x => !got.includes(x))); cat('exc', ad.filter(x => !got.includes(x))); cat('new', L.filter(x => x.rk));
  for (const c of out.c) for (const k of c.w) {
    const n = npcBy(s, k), r = n && n.pi && s.w.P[n.pi[0]], D = MKE.A.find(a => a[0] === c.k);
    if (!n) continue;
    n.aw = (n.aw || []).concat([[y, c.ci]]); n.pop = U.clamp((n.pop || 1) + D[4], 1, 99);
    if (r) r.aw2 = (r.aw2 || []).concat([[y, c.ci, '']]);
  }
  const d = out.c.find(c => c.k === 'dae'), z = d ? d.n.find(q => q[0] === d.w[0]) : null;
  mk.YE = mk.YE || {};
  mk.YE[y] = z ? z[1] : '';
  mk.ea = out;
  return out;
}
// 내가 후보에 오른 상들 → [{ cat, won }]
function mktEAwMine(s) {
  const A = mktEAwards(s), out = [];
  if (!A) return out;
  for (const c of A.c) if (c.n.some(x => x[0] === 'me:variety')) out.push({ cat: c.a, won: c.w.includes('me:variety') });
  return out;
}
// 예능인 카드 줄 (search.js): 고정 프로그램 · 수상
function mktERows(s, n) {
  const R = [], mk = s.w && s.w.mk, L = mk && mk.E ? mk.E.filter(e => e.c.includes(n.id)) : [];
  if (L.length) R.push(['고정', L.map(e => `${e.bc} 「${e.n}」${e.c[0] === n.id ? ' (진행)' : ''}`).join(' / ')]);
  if ((n.aw || []).length) R.push(['수상', n.aw.slice().sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(a => `${a[0]} ${mktAwFull(a[1])}`).join(' · ')]);
  return R;
}

// ───── v339: 웹툰 · 웹소설 — 업계 작가의 연재작 · 플랫폼 순위는 실제 작품끼리 ─────
// 계획 (14-6 — 사용자 2026-12-11: 웹툰 · 웹소설 작가 8 → 40쯤씩)
//   예전: 업계 작가 (8명씩)는 주사위로 '새 연재를 시작했다 · 연재작이 1위에 올랐다'만 나왔고 작품은 없었다. 내 플랫폼 순위는 고정 눈금 (webnovel.js WB_R1 — 독자가 이만큼이면 1위, 그 r분의 1이면 r위)
//   사람: 작가 40명씩 (npc.js NPC_F). 예전 저장은 처음 한 번 세계의 사람으로 채운다 (mktFillF — 깃발 mk.wp)
//   연재작 (작가의 업계 기록 n.ws — 한 번에 한 편): { n 제목, g 장르, p 플랫폼 크기 (1~3 — 이름은 판마다 달라 크기로 적는다), m 연재한 달, len 연재할 달 (내 작품과 같은 범위), rd 독자, pk 최고 독자, lk 작품 운 N(0, 6), top 1위를 했나 }
//     매력은 내 작품의 식과 같은 눈금 (webnovel.js wbAppeal): 0.8 × 실력 + (웹툰 13 · 웹소설 8) + 운 + 인기 / 25 + 플랫폼 크기 × 2 + 유행 장르면 3. 독자의 높이 = 10^((매력 + WB_REACH) / 16) (800만까지)
//     달마다 내 작품처럼 그 높이로 다가간다 (모자란 만큼의 6~14% · 넘으면 조금씩 내려감). 쉬는 작가의 작품은 휴재 (독자 ×0.97)
//     플랫폼: 그 분야 작가들 가운데 (인기 + 실력)의 자리 (0~1)와 운 (0~1)을 mix로 섞은 값이 big 아래면 큰 플랫폼, mid 아래면 가운데, 나머지는 작은 플랫폼 — 잘나가는 작가일수록 큰 플랫폼이지만 작은 플랫폼에도 좋은 작가가 있다
//     다 채우면 완결 (대표작 n.wd [해, 제목, 최고 독자, 플랫폼 크기, 1위 했나] — keep편), 쉬었다가 (달마다 gap) 새 연재
//     인기: 처음 플랫폼 1위에 오르면 +3~7 · 소식 (예전 주사위의 히트). 반년마다 3위 안이면 +1~2.5, 아니면 +0~0.5. 작가는 주사위를 타지 않는다 (mktVField)
//   내 순위 (webnovel.js wbRank): 같은 플랫폼에서 지금 연재 중인 실제 작품들 사이의 자리. show위까지 보여 주고 그 아래는 'show위 밖'. 그 플랫폼의 실제 연재작이 thin편이 안 되면 예전 눈금 그대로 (mktWThick)
//     등급 점수는 예전에 10위 안 (독자가 1위 눈금의 10분의 1)이면 쌓였다 — 이제 gate위 안 (잰 값: 실제 판의 1위 독자 ≈ 예전 1위 눈금, 3위 ≈ 예전 5위, 웹툰 5위 · 웹소설 4위 ≈ 예전 10위. 세계-설계.md 12장 v339)
//     big · mid는 섞은 값 (세모꼴 분포)에서 세 플랫폼의 작품 수가 비슷해지는 자리
const MKS = { F: ['webtoon', 'webnovel'], mix: 0.5, big: 0.42, mid: 0.61, gap: 0.4, trend: 0.3, gate: { webtoon: 5, webnovel: 4 }, show: 10, thin: 6, chk: 6, keep: 4, pop1: [3, 7], pop3: [1, 2.5], pop0: [0, 0.5] };
function mktWLive(s) { return mktVOn(s) && !!(s.w && s.w.mk && s.w.mk.wp); }
function mktWSk(s, n) { const r = n.pi && s.w.P[n.pi[0]], ks = npcWdKs(n.f), v = r && r.sk && ks.length && r.sk[ks[0]] ? npcWdLv(r, ks, n.f, s) : 0; return v || n.sk || 35; }
function mktWPlatN(f, p) { const x = wbPlatOf(f, p); return x ? x.n : ''; }
function mktWTarget(s, n, ws) {
  const a = 0.8 * mktWSk(s, n) + (n.f === 'webtoon' ? 13 : 8) + ws.lk + (n.pop || 1) / 25 + ws.p * 2 + (s.trendTV && ws.g === s.trendTV.web ? 3 : 0);
  return Math.min(8e6, Math.pow(10, (a + WB_REACH) / 16));
}
function mktWStart(s, n, L, mid) {
  const v = ((n.pop || 1) + mktWSk(s, n)) / 2, fr = L.filter(x => x !== n && ((x.pop || 1) + mktWSk(s, x)) / 2 > v).length / Math.max(1, L.length - 1) * (1 - MKS.mix) + U.fl(0, 1) * MKS.mix;
  const g = U.chance(MKS.trend) && s.trendTV && s.trendTV.web ? s.trendTV.web : U.pick(ANIME_TRENDS), W = WB[n.f];
  const ws = { n: freshName(() => animeTitle(g)), g, p: fr < MKS.big ? 3 : fr < MKS.mid ? 2 : 1, m: 0, len: U.int(W.len[0], W.len[1]), rd: 0, pk: 0, lk: Math.round(U.normal(0, 6) * 10) / 10 };
  //   이미 이름 있는 작가의 새 연재는 독자를 안고 시작한다. 처음 채울 때 (mid)는 연재 도중인 것으로
  if (mid) ws.m = U.int(0, ws.len - 1);
  ws.rd = ws.pk = Math.round(mktWTarget(s, n, ws) * Math.min(1, U.fl(0.15, 0.35) + ws.m * 0.08));
  n.ws = ws;
  return ws;
}
// 그 플랫폼의 연재작들 (독자 많은 순). 내 정식 연재작도 같은 판에 선다 ({ me: 1 })
function mktWBoard(s, f, p) {
  const B = [];
  for (const n of npcList(s, f)) if (n.ws && n.ws.p === p) B.push({ k: n.id, t: n.ws.n, who: n.n, rd: n.ws.rd });
  const t = s.tracks && s.tracks[f], w = t && t.st === 'active' ? t.w : null;
  if (w && w.pro && wbPlat(f, w.plat).tier === p) B.push({ k: 'me', t: w.title, who: me(s).name, rd: w.readers, me: 1 });
  //   독자 수가 같으면 내가 앞 (mktWRank와 같은 셈 — 켄고 검수)
  return B.sort((a, b) => b.rd - a.rd || (b.me ? 1 : 0) - (a.me ? 1 : 0));
}
// 그 플랫폼에 실제 연재작이 thin편은 있어야 실제 자리로 순위를 낸다 (webnovel.js wbLive). 예전 저장은 작가가 8명에서 시작해 플랫폼마다 두세 편뿐이다 — 그때는 누구나 3위 안이라 예전 눈금을 그대로 쓴다 (켄고 검수)
function mktWThick(s, f, w) { const p = wbPlat(f, w.plat).tier; let k = 0; for (const n of npcList(s, f)) if (n.ws && n.ws.p === p) k++; return k >= MKS.thin; }
// 내 연재작의 자리 (webnovel.js wbRank)
function mktWRank(s, f, w) {
  const p = wbPlat(f, w.plat).tier; let r = 1;
  for (const n of npcList(s, f)) if (n.ws && n.ws.p === p && n.ws.rd > w.readers) r++;
  return r;
}
// 직업 창의 '플랫폼 순위' 줄: 위 셋 + (내가 그 아래면) 내 자리
function mktWTopLine(s, f, w) {
  const B = mktWBoard(s, f, wbPlat(f, w.plat).tier), i = B.findIndex(x => x.me), one = (x, j) => `${j + 1}위 「${x.t}」 (${x.me ? '나' : x.who})`;
  const L = B.slice(0, 3).map(one);
  if (i >= 3) L.push((i > 3 ? '… ' : '') + one(B[i], i));
  return L.join(' · ');
}
// 한 달 (mktProdMonth가 부른다)
function mktWMonth(s, mk) {
  const first = !mk.wp, y = calY(s);
  if (first) { mk.wp = 1; for (const f of MKS.F) mktFillF(s, f, y); }
  for (const f of MKS.F) {
    const L = npcList(s, f);
    for (const n of L) {
      const ws = n.ws;
      if (!ws) {
        if (n.ph === 'rest' || !(first || U.chance(MKS.gap))) continue;
        const x = mktWStart(s, n, L, first);
        if (!first && U.chance(0.3)) npcNews(s, n, `${mktWPlatN(f, x.p)}에서 새 연재 ${josa(`「${x.n}」`, '을를')} 시작했다.`, false, false);
        continue;
      }
      if (first) continue;
      if (n.ph === 'rest') { ws.rd = Math.round(ws.rd * 0.97); continue; }
      ws.m++;
      const tg = mktWTarget(s, n, ws);
      if (ws.rd < tg) ws.rd += Math.round((tg - ws.rd) * U.fl(0.06, 0.14) + U.int(5, 40));
      else ws.rd = Math.round(ws.rd * U.fl(0.97, 1));
      ws.pk = Math.max(ws.pk, ws.rd);
      const r = mktWBoard(s, f, ws.p).findIndex(x => x.k === n.id) + 1;
      if (r === 1 && !ws.top) {
        ws.top = 1; n.hitT = s.t;
        n.pop = U.clamp((n.pop || 1) + U.fl(MKS.pop1[0], MKS.pop1[1]), 1, 99);
        npcNews(s, n, `연재작 ${josa(`「${ws.n}」`, '이가')} ${mktWPlatN(f, ws.p)} 1위에 올랐다.`, false, true);
      } else if (ws.m % MKS.chk === 0) { const P = r <= 3 ? MKS.pop3 : MKS.pop0; n.pop = U.clamp((n.pop || 1) + U.fl(P[0], P[1]), 1, 99); }
      if (ws.m >= ws.len) {
        n.wd = (n.wd || []).concat([[y, ws.n, ws.pk, ws.p, ws.top ? 1 : 0]]).slice(-MKS.keep);
        delete n.ws;
        if (U.chance(0.3)) npcNews(s, n, `${mktWPlatN(f, ws.p)} 연재작 ${josa(`「${ws.n}」`, '을를')} 완결했다.`, false, false);
      }
    }
  }
}
// 작가 카드 줄 (search.js): 연재 중 · 대표작
function mktWRows(s, n) {
  const R = [], ws = n.ws;
  if (ws) R.push([n.ph === 'rest' ? '연재 중 (휴재)' : '연재 중', `${mktWPlatN(n.f, ws.p)} 「${ws.n}」 · ${ws.g} · 독자 ${fmtFans(ws.rd)} · ${mktWBoard(s, n.f, ws.p).findIndex(x => x.k === n.id) + 1}위`]);
  if ((n.wd || []).length) R.push(['대표작', n.wd.slice().reverse().map(w => `「${w[1]}」 (${w[0]} 완결 · 독자 ${fmtFans(w[2])}${w[4] ? ' · 1위' : ''})`).join(' / ')]);
  return R;
}
