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
  // 처음 채울 때 (mktSeed)의 수록곡: 팬덤 화력(sd)이 bs의 값을 하나 넘을 때마다 한 곡. 팬덤 화력은 타이틀의 bd배, 대중 청취는 bp배 (v381부터 새로 내는 앨범은 실제 수록곡 — walbum.js)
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
  //   v381: 역주행한 세계 수록곡은 그 주부터 대중 청취가 더 붙는다 (walbum.js waVz — vz 터진 주 · vs 붙는 몫)
  return (e.vz && i >= e.vz - 1 ? e.sp + (e.vs || 0) : e.sp) * mktPubT(i, e.q) + e.sd * mktFanT(i);
}
// 곡 제목: 차트에 있는 다른 곡과 겹치지 않게
function mktTitle(s, mk) {
  let n = '';
  for (let i = 0; i < 6; i++) { n = songTitle(); if (!mk.S.some(e => e.n === n)) break; }
  return n;
}
// v381: 업계 가수가 내는 앨범은 walbum.js (waRelease — 타이틀 · 수록곡 모두 실제 곡). 아래 mktPut은 처음 채울 때 (mktSeed)만: 세계가 생기기 전에 낸, 아직 차트에 남아 있을 곡 — 그 앨범의 기록은 없다
//   rl: 그 곡 { t, w, sp, sd, pu } — 예전 저장의 곡 기록에 sp · sd가 없으면 지금 팬 수로 가늠한다 (npcShowParts). W: 이 주에 바닥을 못 넘는 곡은 올리지 않는다 (이미 식은 옛 곡)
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
  if (!x) { x = { id: e.id, m: 1, a: '', j: e.job, n: e.title, w0: mktW(e.t0, 0), p: [] }; if (o) for (const k of ['bp', 'wn', 'n1']) if (o[k]) x[k] = o[k]; if (e.bk) x.bk = chartN(e); mk.S.push(x); } // bk: 역주행으로 다시 오른 옛 곡 — 음원 몫을 받는 주 수 (walbum.js waWk)
  mktTag(x, e);
  x.p[i] = Math.round(pw);
}
// 내 쪽 곡이 누구 곡인지: m 1 내 곡 · 2 내 회사 곡 · 3 참여곡 · 4 곁가지 곡 (9 — 지난 주인공의 곡: mktCarry). a 사람들이 부르는 이름
//   곡 기록의 갈래 표시(e.wj · e.sd · e.nm)는 첫 주를 셈한 뒤에 붙으므로 주마다, 그리고 창을 그릴 때 다시 맞춘다 (켄고 검수: 참여곡 · OST가 '(나)'로 나왔다)
//   v330: g — 그해 성적을 누구 것으로 세나 ('me:직업' · 'co:그룹 id' — 곡 기록의 e.co가 그룹 id다: music.js chartStart). 참여곡 · OST · 단체곡 · 프로젝트 앨범 곡은 세지 않는다 (연주 앨범은 연주가의 것)
function mktTag(x, e) {
  x.m = e.co ? 2 : e.wj ? 3 : e.sd ? 4 : 1; x.a = e.nm || e.who || x.a || ''; if (e.vg) x.vg = 1; // v398: 내 회사 버츄얼 기수의 단체곡
  const g = e.co ? 'co:' + e.co : e.wj || e.pj ? '' : e.sd ? (e.who === '연주 앨범' ? 'me:player' : '') : 'me:' + e.job;
  if (g) x.g = g; else delete x.g;
}
// 역주행이 첫 주에 차트에 못 들어 없던 일이 됐다 (music.js chartBack): 차트 줄에서도 뺀다
function mktDrop(s, id) { if (mktOn(s)) s.w.mk.S = s.w.mk.S.filter(e => e.id !== id); }
// 아직 적용 전인 이달의 컴백 (npc.js npcPre가 미리 정해 둔 것 — 달을 넘기는 도중에 나오는 내 회사 곡의 첫 주에 같이 겨룬다)
//   v381: 이달에 나올 앨범의 모든 곡 (타이틀 · 수록곡 — walbum.js waCb가 만든 차트 줄 그대로). 아직 정하지 않았으면 여기서 정한다 (어느 쪽이 먼저 불러도 같은 달의 곡은 한 번만 정해진다)
function mktPend(s, W) {
  const out = [];
  if (typeof npcOn !== 'function' || !npcOn(s) || s.npc.mt === s.t || W < mktW(s.t, 0)) return out;
  npcPre(s);
  for (const n of s.npc.L) if (n.cb && n.cb.t === s.t && n.cb.L) for (const e of n.cb.L) if (e.w0 <= W) out.push({ n, k: e.k, pw: mktPw(e, W) });
  return out;
}
// 화력 pw인 곡의 W주 순위: 그 주에 화력이 더 센 실제 곡 수 + 1. 바닥을 못 넘거나 100위 밖이면 r은 null
//   by: 바로 위에 있는 업계 가수의 새 곡 (나온 지 4주 안의 타이틀 — '신곡에 밀려' 글에 쓴다). id: 제 곡은 빼고 센다
function mktRank(s, pw, W, id) {
  const mk = mktEnsure(s);
  let c = 0, by = null, bv = Infinity, me = false;
  for (const e of mk.S) {
    if (e.id === id) { me = true; continue; }
    if (e.w0 > W) continue;
    const v = mktPw(e, W);
    if (v === pw && !me) c++; // v380: 화력이 똑같으면 차트 창 (mktChart)처럼 먼저 오른 곡이 위 — 같은 순위가 둘 나오지 않게 (켄고 검수)
    if (v > pw) { c++; if (!e.m && !e.k && W - e.w0 < 4 && v < bv) { const n = npcBy(s, e.o); if (n) { by = n; bv = v; } } }
  }
  for (const x of mktPend(s, W)) if (x.pw > pw) { c++; if (!x.k && x.pw < bv) { by = x.n; bv = x.pw; } }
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
  waVz(s); // v381: 세계 수록곡의 역주행 (보통 달을 넘기는 첫머리에 이미 굴렸다 — game.js tick)
  const mk = mktEnsure(s), W1 = mktW(s.t, 0) - 1, W0 = Math.max(mk.bw != null ? mk.bw + 1 : W1 - 3, W1 - 3), N = {};
  if (typeof npcOn === 'function' && npcOn(s)) for (const n of s.npc.L) N[n.id] = n;
  // v330: 12월 — 지난달 주들을 적기 전에 올해 시상식을 연다 (가수 직업의 한 달이 먼저 열었으면 그대로 — 집계는 10월 마지막 주까지)
  if (calM(s) === 11) mktAwards(s);
  const yr = mktYr(mk);
  for (let W = W0; W <= W1; W++) for (const x of mktChart(s, W)) {
    const e = x.e, g = e.m ? e.g : e.vu ? '' : e.o; // v398: 버츄얼 기수의 단체곡은 가요 시상식에 들지 않는다 (예전 플레이어 단체곡과 같게)
    if (!e.bp || x.r < e.bp) e.bp = x.r;
    e.wn = (e.wn || 0) + 1;
    //   v345: 업계 곡의 첫 1위는 소속 회사 평판에도 (worldco.js)
    if (x.r === 1) { e.n1 = (e.n1 || 0) + 1; if (e.n1 === 1 && !e.m && N[e.o]) { N[e.o].c1 = (N[e.o].c1 || 0) + 1; if (N[e.o].c1 === 1) npcNews(s, N[e.o], 'hit', `「${e.n}」${josa(e.n, '으로').slice(e.n.length)} 첫 음원 차트 1위에 올랐다.`, false, null, 1); if (typeof wcoEv === 'function') wcoEv(s, N[e.o].ag, WCO.ev.c1, `음원 차트 첫 1위 — 「${e.n}」 (${N[e.o].n})`); } }
    //   v347: 업계 타이틀곡의 주간 순위 몫은 소속 기획사로 (발매 8주까지 — 내 회사 coChartMonth와 같게. worldco.js wcoChart)
    //   v381: 앨범 기록이 있는 곡은 순위 · 주 수 · 음원 몫을 그 앨범에 (수록곡도 — walbum.js waWk)
    if (e.vu) vuWk(s, e, x.r, W); // v398: 순위 · 음원 몫을 그 기수에 (vtunit.js)
    else if (e.al && (!e.m || e.m === 2)) waWk(s, N, e, x.r, W);
    else if ((e.m === 1 || e.m === 2) && (e.bk || e.hr || W - e.w0 >= CHART_WK.n)) waLong(s, e, x.r); // hr: 자녀로 이어 하기 전에 낸 곡 (heir.js heirAlbs — v472)
    else if (!e.m && !e.k && N[e.o] && W - e.w0 < 8 && W - e.w0 >= (e.pd || 0) && typeof wcoChart === 'function') wcoChart(s, N[e.o], coWkRev(x.r));
    //   v330: 그해 음원 성적 — 차트에 든 주의 화력을 더한다
    if (g) { yr.D[g] = (yr.D[g] || 0) + Math.round(x.pw); if (!yr.M[g]) yr.M[g] = [e.a, e.m ? (g === 'me:player' ? 'solo' : { idol: 'idolg', band: 'band' }[e.j] || 'solo') : e.f]; }
  }
  mk.bw = W1;
  waCoPay(s); waLostGo(s);
  mktShows(s, mk, N);
  // 나온 지 한 주가 지났는데 지난주에 바닥을 못 넘은 곡은 뺀다 (다시 오르지 않는다 — 내 쪽 곡은 평가 중(8주)에는 둔다: 입소문 · 화제로 다시 오를 수 있다)
  //   v330: 빠지는 업계 타이틀곡은 그 가수의 대표곡 후보로 남긴다 (mktHits)
  mk.S = mk.S.filter(e => { const i = W1 - e.w0, keep = i < 1 ? true : i > MKT.old ? false : (e.m || e.vp != null && !e.vz) && i < 8 ? true : mktPw(e, W1) >= MKT.floor; if (!keep && !e.m && !e.k && e.bp && N[e.o]) mktHitAdd(N[e.o], e, s); return keep; });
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
    if (typeof wcoEv === 'function') wcoEv(s, n.ag, WCO.ev.s1); // v345: 소속 회사 평판 (worldco.js)
    const W = mktW(T, k), e = mk.S.filter(x => x.o === n.id && !x.k && x.w0 <= W).sort((a, b) => b.w0 - a.w0)[0];
    if (e) { e.s1 = (e.s1 || 0) + 1; waWin(s, e, N); }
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
      n.aw = (n.aw || []).concat([[y, ci]]); if (c.k === 'dae') npcNews(s, n, 'hit', `${josa(mktAwFull(ci), '을를')} 받았다.`, false, null, 1); // v448
      if (typeof AW_FAN !== 'undefined' && n.fans > 0) npcSetFans(n, n.fans * (1 + (AW_FAN[c.t] || 0.02)));
      if (wOn(s)) for (const pid of n.pi || []) { const r = s.w.P[pid]; if (r) r.aw2 = (r.aw2 || []).concat([[y, ci, n.n]]); }
      if (typeof wcoEv === 'function') wcoEv(s, n.ag, WCO.maw[c.k] || 1, `${mktAwFull(ci)} — ${n.n}`); // v345: 소속 회사 평판 (worldco.js)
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
// 계획 (14-5에서 넘긴 것): 신인 — 데뷔 18달까지 / 전성기 — 분야 상위 20% 안이고 자기 최고의 70% 이상 / 내리막 — 자기 최고의 40% 아래 (v494 — 예전 절반), 또는 분야 아래쪽 15%에 두 해 내리 (데뷔 3년 뒤부터 — 처음 값 25%는 밴드 · 솔로가 너무 많이 내리막이 됐다) / 떠오름 — 성적이 한 해 전보다 15% 넘게 오름 (신인을 막 벗어난 해 · 데뷔 5년까지는 이어 감) / 그 밖 — 꾸준히 활동 중
//   그해 성적 = 차트에 든 주의 화력 합 + pa × 음반 판매. 한 해에 곡을 몇 번 냈느냐로 크게 흔들려서 (컴백은 달마다 주사위 — 한 번도 못 내는 해가 열에 하나), 판정은 최근 두 해를 6 : 4로 섞은 값으로 한다 (n.ye — 자기 최고 n.yb도 이 값의 최고)
//   내리막이면 예전처럼 달마다 팬이 빠지고 (npc.js NPC_FAN.ch.fall), 솔로 가수 · 밴드는 내리막이 한 해 넘게 이어지면 은퇴 · 해체를 굴린다 (npcMonth — 그 주사위는 그대로, 내리막이 되는 까닭만 성적으로 바뀌었다). 성적이 다시 오르면 내리막에서 나온다 (예전에는 한번 내리막이면 끝이었다)
//   쉬는 중인 가수는 돌아올 때의 시기(n.ph0)만 바꿔 둔다
//   v332 (사용자 2026-12-12: "시기에 제 2의 전성기(내리막 이후에 다시 전성기 조건을 충족한 경우) 개념을 추가해줘"): 내리막을 한 번이라도 겪은 가수(n.fl)가 다시 전성기 조건을 채우면 '제2의 전성기' (peak2 — 효과는 전성기와 같고 이름만 다르다. 그 뒤에 다시 내리막을 거쳐 또 올라와도 같은 이름). 소식은 내리막 한 번에 한 번만 (n.fl 1 → 2 — 켄고 검수: 제2의 전성기 ↔ 꾸준히 활동 중을 오갈 때마다 뜨지 않게)
const MKP = { pa: 10, minM: 10, mix: [0.6, 0.4], top: 0.2, keep: 0.7, half: 0.4, lo: 0.85, loN: 2, loA: 36, up: 1.15, rk: 18, riseA: 60 };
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
      if (milHold(s, x.n)) return; // v461: 복무한 해는 성적으로 시기를 정하지 않는다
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
      if (ph === 'peak2' && n.fl === 1) n.fl = 2;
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
  //   v342: 배우 · 예능인 · 작가의 성적을 세기 시작한 달 (p1)도
  for (const k of ['t0', 'p0', 'p1', 'vt']) if (mk[k] != null) mk[k] += D;
  //   v336: 지난 주인공이 맡았던 자리 (v.my)는 비운다 — 아직 공개 전이면 빠졌던 사람을 되돌린다
  //   v338: 지난 주인공이 고정이던 예능 프로그램은 업계의 것으로
  for (const e of mk.E || []) { delete e.my; e.t0 += D; }
  for (const v of mk.V || []) {
    //   v348: 창고에 들어간 달 (sk)도
    for (const k of ['t0', 'sh', 'at', 'sk']) if (v[k] != null) v[k] += D;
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
    return `<${tg}${nb ? ' type="button"' : ''} class="mkc-r${me(x) ? ' me' : ''}${x.r === 1 ? ' top' : ''}"${nb}><div class="mkc-n">${x.r}</div><div class="mkc-d ${d[0]}">${d[1]}</div><div class="mkc-t"><b>${U.esc(e.n)}${e.k ? '<i class="mkc-k">수록</i>' : ''}${e.vz && W - e.w0 >= e.vz - 1 ? '<i class="mkc-k vz">역주행</i>' : ''}</b><span>${ic} ${U.esc(e.a)}${kidTgH(kidTg(s, !e.m ? (npcBy(s, e.o) || {}).pi : e.m === 2 ? ((coOn(s) && coT(s).groups || []).find(g => 'co:' + g.id === e.g) || {}).members : []))}${me(x) ? ` (${e.vg ? '내 회사' : e.m === 1 || e.m === 4 ? '나' : e.m === 2 ? '내 회사' : '참여곡'})` : ''}</span></div><div class="mkc-x">${W - e.w0 + 1}주째<br>최고 ${bp}위</div></${tg}>`;
  };
  const top = L.slice(0, 10), mine = L.filter(x => me(x) && x.r > 10).slice(0, 10); // v374: 정규 줄세우기가 잘리지 않게 (예전 3곡)
  let h = `<div class="m-title">🎵 이번 주 차트<span class="mkc-wk">${mktWName(s, W)}</span></div>`;
  h += top.length ? `<div class="mkc">${top.map(row).join('')}</div>` : `<p class="sr-p">이번 주에는 차트에 오른 곡이 없다.</p>`;
  if (mine.length) h += `<div class="mkc-sep">10위 밖</div><div class="mkc">${mine.map(row).join('')}</div>`;
  return h;
}
// v330: 차트 창에서 업계 곡을 누르면 그 가수 · 팀 카드 (분야 · 소속 · 시기 · 인기 + 기록 줄). '← 차트'로 돌아간다
function mktNHTML(s, id) {
  const n = typeof npcBy === 'function' ? npcBy(s, id) : null;
  if (!n) return mktChartHTML(s);
  const F = NPC_F[n.f], R = [['분야', F.n], F.team ? ['결성', `${n.by}년`] : ['나이', `${calY(s) - n.by}세`], ['소속', n.ag ? n.ag + (typeof wcoCoTag === 'function' ? wcoCoTag(s, n.ag) : '') : '소속 없음'], ['시기', npcPhN(n) || '-'], ['인기', typeof srPop === 'function' ? srPop(n.pop || 0) : `${Math.round(n.pop || 0)}`]].concat(mktNRows(s, n));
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
  //   v348: 업계 애니의 종류 (v.ak — TV 애니 · OTT 애니 · 극장판 애니)의 무게. 첫 어림 — 14-11에서 맞춤
  ak: { tv: 55, ott: 25, film: 20 },
  //   v350: 업계 영화 가운데 처음부터 OTT 플랫폼에 거는 영화 (v.ot — OTT 오리지널 영화)의 몫. 첫 어림 — 14-11에서 맞춤 (넷플릭스 한국 영화 — 2020년부터 · 2024년까지 23편)
  otFilm: 0.2,
};
// 촬영이 끝나고 공개까지 달 수: OTT 오리지널 영화는 OTT 시리즈와 같이 (MKSL.ld.ott — 극장 개봉 일정을 기다리지 않는다)
function mktVAir(v) { return v.ot ? MKSL.ld.ott : MKV.K[v.k].air; }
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
// v351: um — 맡은 제작사의 운영 성향이 무명 주연 · 조연급 주연을 발탁하는 배수 (worldco.js WCO_TDB.uk — 같은 분야 평균으로 나눈 값)
function mktVCast(s, K, busy, N, UK, um, v) { // v397: v 그 작품 — 소속사의 방침 (policy.js pvAct)
  um = um || 1;
  const PF = {}, pf = n => !n.ag ? 1 : PF[n.ag] != null ? PF[n.ag] : (PF[n.ag] = wcoRsM(s, n.ag, 'pf')); // v484: 프로필 영상 스튜디오
  const y = calY(s), Q = MKV.yr[K.f], C = [], no = [], ps = n => (n.ps === 'dil' ? 1.5 : n.ps === 'shy' ? 0.6 : 1) * pf(n), ALL = npcList(s, K.f);
  const thr = ALL.length > MKV.top[K.f] ? ALL.map(n => n.pop || 0).sort((a, b) => b - a)[MKV.top[K.f] - 1] : 101;
  const pool = (lead, over) => ALL.filter(n => n.ph !== 'rest' && !busy.has(n.id) && n.pi && s.w.P[n.pi[0]] && s.w.P[n.pi[0]].st !== 2 && !C.some(c => c[2] === n.id) && (over || mktVCnt(n, y) < Q) && (lead || over || (n.pop || 0) < thr));
  //   무명: 이달의 무명 후보 (UK — mktVUk) 가운데 그 나이대에서 하나. 촬영 중인 다른 작품에 겹쳐 나오지 않는다 (busy · r.vc — 켄고 검수). 그사이 일이 생긴 사람은 뺀다
  const free = (a0, a1) => { const L = UK.filter(r => s.w.P[r.id] === r && wPick(s, r.id, r, KID_F[K.f]) && !(kidOwnId(s, r.id) && y - r.by < 19) && !busy.has(r.id) && !no.includes(r.id) && y - r.by >= a0 && y - r.by <= a1 && (r.st === 1 || r.st === 3) && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.vc), r = L.length ? U.pick(L) : null; if (r) no.push(r.id); return r; };
  const put = (n, lead) => { n.wy = [y, mktVCnt(n, y) + 1]; busy.add(n.id); C.push([n.pi[0], lead ? 1 : 0, n.id]); };
  for (let i = 0; i < MKV.lead; i++) {
    const uk = U.chance(Math.min(0.5, MKV.uk.lead * um)) ? free(18, 40) : null;
    if (uk) { C.push([uk.id, 1, 0, uk.n]); continue; }
    let P = pool(true);
    const g0 = C.length && s.w.P[C[0][0]] ? s.w.P[C[0][0]].g : null, G = g0 ? P.filter(n => n.g !== g0) : [];
    //   v334: 주연은 주연급 (인기 위쪽 top명)에서 — 열에 한 번은 조연급에서 (발탁). 주연급에 맡을 사람이 없을 때도 조연급에서
    //     발탁은 조연급 안에서 고른다 (켄고 검수: 누구나에서 인기로 고르면 발탁 자리도 거의 주연급이 가져가 조연급의 주연이 5%뿐이었다)
    const top = n => (n.pop || 0) >= thr, T = P.filter(top), TG = G.filter(top), S2 = P.filter(n => !top(n)), SG = G.filter(n => !top(n));
    if (S2.length && (!T.length || U.chance(Math.min(0.6, MKV.up * um)))) P = SG.length ? SG : S2;
    else if (T.length) P = TG.length ? TG : T;
    if (P.length) put(U.wpick(P, n => Math.pow((n.pop || 0) + 5, 2) * ps(n) * pvAct(n, v)), true);
    else { const r = free(18, 45), X = r ? [] : pool(true, true); if (r) C.push([r.id, 1, 0, r.n]); else if (X.length) put(U.wpick(X, n => Math.pow((n.pop || 0) + 5, 2) * pf(n) * pvAct(n, v)), true); }
  }
  for (let i = 0; i < K.sup; i++) {
    const P = i < MKV.uk.sup ? [] : pool(false);
    if (P.length) put(U.wpick(P, n => (130 - (n.pop || 0)) * ps(n) * pvAct(n, v)), false);
    //   조연급도 무명도 없으면 주연급에서, 그래도 없으면 한 해 한도를 넘겨서 (연말에 성우가 모자라 조연이 빈 애니가 200편에 서너 편 나왔다)
    else { const r = free(18, 60), X0 = r ? [] : pool(true), X = r || X0.length ? X0 : pool(true, true); if (r) C.push([r.id, 0, 0, r.n]); else if (X.length) put(U.wpick(X, n => (130 - (n.pop || 0)) * ps(n) * pvAct(n, v)), false); }
  }
  //   출연 중인 무명은 공개할 때까지 보관함으로 가지 않는다 (r.vc — npc.js wArcOk. 꿈을 접은 지 세 해가 지나면 보관함으로 가는데, 그러면 공개할 때 그 사람을 찾을 수 없었다)
  for (const c of C) if (!c[2]) { busy.add(c[0]); s.w.P[c[0]].vc = 1; }
  return C;
}
// 새 작품 하나를 기획한다 (at: 공개하는 달을 정해 줄 때 — 처음 채울 때)
// v351: 규모 (v.lv — 세계 규모 분포 그대로)를 먼저 정하고 바로 맡을 제작사를 고른다 (worldco.js wcoProdPick — 운영 성향이 좋아하는 규모). 그 제작사의 운영 성향 · 헤드헌터로
//   유행 장르를 고르는 몫 (WCO_TDB.tp — 같은 분야 평균으로 나눈 값) · 스태프를 몇 명 보고 고르나 (wcoStaffK — 헤드헌터 스카우트) · 무명 주연 발탁 (mktVCast um)
//   cn0: 그 제작사가 맡는 작품으로 (제안 mktVOffer — 그 회사 작품이 없을 때. Codex 검수: 아무 제작사로 기획한 뒤 이름만 바꾸면 장르 · 스태프 · 발탁이 다른 회사의 것이었다)
function mktVPlan(s, mk, k, busy, sbusy, N, at, UK, cn0) {
  const K = MKV.K[k], an = k === 'anime', tv = s.trendTV || {};
  const id = 'w' + (mk.vc = (mk.vc || 0) + 1).toString(36), lv = U.wpick(MKV.bud, x => x[1])[0];
  //   v346: 이 작품을 맡을 제작사 (worldco.js wcoProdPick — 이름으로)
  const cn = cn0 || (typeof wcoProdPick === 'function' ? wcoProdPick(s, k, lv, id) : null), ck = cn && typeof wcoKeyC === 'function' ? wcoKeyC(s, cn) : null;
  //   v397: 그 회사의 올해 방침 (policy.js pvPdW). 이 작품에 적어 두고 (v.pmo 만드는 달 · v.pq 점수 · v.odd 운 폭) 새해 방침이 바뀌어도 그대로 간다
  const pw = pvPdW(s, ck), tm = (ck ? wcoTdM(s, ck, 'tp') : 1) * pw.tp, sk = n => ck ? wcoStaffK(s, ck, n) : n;
  //   애니는 anime.js aniGenre와 같은 몫 (0.4)에 제작사 성향 (Codex 검수: 애니 제작사의 성향이 빠져 있었다)
  const GL = an ? ANIME_TRENDS : DRAMA_TRENDS, tg = an ? tv.anime : tv.drama, g = pw.fx || (U.chance(Math.min(0.9, (an ? 0.4 : 0.3) * tm)) && tg ? tg : U.pick(pw.nw ? GL.filter(x => x !== tg) : GL));
  const d = msPick(s, an ? 'g' : 'v', sk(3), sbusy), S = d ? [d] : [], wr = an ? null : msPick(s, 'w', sk(3), sbusy.concat(S)), A = [];
  if (wr) S.push(wr);
  if (an) for (let i = 0; i < 2; i++) { const r = msPick(s, 'a', sk(2), sbusy.concat(S)); if (r) { A.push(r.id); S.push(r); } }
  for (const r of S) sbusy.push(r);
  const dl = d ? mktVLv(s, d.id, 'direct') : 40, q0 = wr ? mktVLv(s, wr.id, 'script') : d ? dl * 0.6 + (mktVLv(s, d.id, 'script') || dl * 0.8) * 0.4 : 45;
  const v = { id, k, n: an ? animeTitle(g) : dramaTitle(g), g, q: Math.round(U.clamp(q0 + U.normal(0, 8), 20, 98)), lv, d: d ? d.id : null, t0: s.t };
  if (wr) v.wr = wr.id;
  if (A.length) v.a = A;
  //   v352: 웹툰 · 웹소설 원작 (worldco.js wcoSrcPick — 실제 업계 작가의 작품. 판권료는 제작사가 각본료 자리에 내고 그 작가의 CP사가 몫을 받는다)
  if (typeof wcoSrcPick === 'function') wcoSrcPick(s, v, ck, pw.fx);
  //   v348: 애니의 종류 (TV · OTT · 극장판 — MKV.ak). 작품 번호로 정한 난수 (npcSeeded — 게임 난수의 차례를 밀지 않게)
  if (an) v.ak = npcSeeded(s.w.id + ':ak:' + v.id, () => U.wpick(Object.keys(MKV.ak), x => MKV.ak[x]));
  //   v350: 영화는 처음부터 OTT에 거는지 (작품 번호로 정한 난수 — 게임 난수의 차례를 밀지 않게)
  if (k === 'film' && npcSeeded(s.w.id + ':ot:' + v.id, () => U.chance(MKV.otFilm))) v.ot = 1;
  const air = mktVAir(v);
  const kn = (ck ? pvKnow(s.w.C[ck], v.g) : 0) + wcoRsM(s, ck, an ? 'cc' : 'cg') /* v483: CG */; if (ck) pvKnowUp(s.w.C[ck], v.g); if (pw.d) v.pmo = K.m + pw.d; if (pw.d + kn) v.pq = pw.d + kn;
  const rm = wcoRsM(s, ck, an ? 'dr' : 'cm') * wcoRsPd(s, ck), cut = rm !== 1 ? K.m + pw.d - Math.max(1, Math.floor((K.m + pw.d) * rm + hashN(s.w.id + v.id) % 100 / 100 + 1e-9)) : 0; if (cut) v.pmo = K.m + pw.d - cut; /* v483: 촬영 장비 · 작화 도구 */ if (pw.nw) v.odd = 1;
  const mo = v.pmo || K.m, bz = K.bz + (an ? 0 : pw.d - cut); // 애니는 그리는 달만 (성우가 묶이는 달은 그대로)
  v.at = at != null ? at : s.t + mo + air;
  if (cn) v.cn = cn;
  //   촬영이 끝나는 달: 기획한 달 + bz (처음 채울 때는 공개하는 달에서 거꾸로 — 이미 촬영이 끝난 작품의 출연진은 묶이지 않는다)
  v.sh = Math.max(s.t, v.at - air - mo + bz);
  v.c = mktVCast(s, K, busy, N, UK, ck ? wcoTdM(s, ck, 'uk') : 1, v);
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
// v348: est — 운을 뺀 기대 점수 (편성 · 개봉 심사 — mktVAssign). 창고에 묵은 작품은 낡아 보인다 (MKSL.st — 묵은 달마다, stMax까지. 공개할 때도)
function mktVScore(s, v, N, est) {
  const an = v.k === 'anime', tv = s.trendTV || {}, sm = v.sk != null ? s.t - v.sk : v.sm || 0, old = Math.min(MKSL.stMax, sm * MKSL.st);
  const A = v.c.map(c => { const n = c[2] && N[c[2]], a = mktVLv(s, c[0], 'acting') || (n ? n.sk : 35); return { lead: c[1], a, fame: n ? mktFame(a, n.pop) : typeof wActFame === 'function' ? wActFame(a, WA.fu) : 0 }; });
  const avg = (L, d) => L.length ? L.reduce((x, y) => x + y, 0) / L.length : d;
  const la = avg(A.filter(x => x.lead).map(x => x.a), 35), sa = avg(A.filter(x => !x.lead).map(x => x.a).sort((a, b) => b - a).slice(0, 2), 35);
  const star = Math.log10(1 + A.reduce((x, y) => x + y.fame * (y.lead ? 1 : 0.25), 0)), ens = Math.min(3, A.slice(4).reduce((x, y) => x + 0.3 + y.a / 100, 0));
  //   v347: 영화는 제작비가 점수에 더 크게 (관객에는 바로 곱하지 않는다 — studio.js V_BUD_SC_F, 내 영화와 같게)
  //   v348: 극장판 애니도 제작비가 점수에 더 크게 (studio.js A_BUD_SC_F — 내 극장판 애니와 같게)
  const bud = (v.k === 'film' ? V_BUD_SC_F : an && v.ak === 'film' ? A_BUD_SC_F : MKV.budSc)[v.lv] || 0, luck = (est ? 0 : U.normal(0, v.odd ? PV.pd.sd : 7)) - old + (v.pq || 0); // v397: 제작 방침 (시간 · 노하우 — 기대 점수에도, 독창적 시도는 운의 폭)
  if (an) {
    const dl = v.d ? mktVLv(s, v.d, 'direct') * 0.75 + mktVLv(s, v.d, 'art') * 0.25 : 40, AR = (v.a || []).map(id => mktVLv(s, id, 'art')), ka = AR.length ? AR[0] : 35, ta = avg(AR, 30);
    return U.clamp(dl * 0.24 + ka * 0.16 + ta * 0.08 + v.q * 0.26 + la * 0.05 + sa * 0.03 + star * 0.6 + ens + bud + (v.g === tv.anime ? 4 : 0) - 2 + luck, 0, 100);
  }
  const dl = v.d ? mktVLv(s, v.d, 'direct') : 40;
  return U.clamp(dl * 0.32 + v.q * 0.28 + la * 0.1 + sa * 0.05 + star + ens + bud + (v.g === tv.drama ? 4 : 0) - 1 + luck, 0, 100);
}
// 출연작 한 줄을 업계 기록에 (여섯 편까지)
function mktVFw(n, y, v, lead) { n.fn = Math.max(n.fn || 0, (n.fw || []).length) + 1; /* v469: 지금까지 낸 작품 수 */ (n.fw = n.fw || []).push([y, v.k, v.n, lead ? 1 : 0, v.sc]); if (n.fw.length > MKV.fw) n.fw.splice(0, n.fw.length - MKV.fw); }
// 공개: 점수 · 성적 · 참여 기록 · 출연작 · 소식 · 무명의 데뷔
function mktVOpen(s, v, N) {
  //   v348: 거는 곳이 아직 없으면 (심사 전에 내 결과 창이 공개했다) 지금 정한다 · 창고에 묵은 달 (sm)
  //   v350: 내 결과 창은 자리를 받은 뒤에만 공개하므로 (actor_res · dir_res가 미룬다) 닿지 않는다 — 만일을 위한 안전망
  if (!v.di) mktVForce(s, v);
  if (v.sk != null) { v.sm = s.t - v.sk; delete v.sk; }
  const K = MKV.K[v.k], y = calY(s), sc = v.sc != null ? v.sc : (v.sc = Math.round(mktVScore(s, v, N))), hit = sc >= MKV.hit, big = sc >= MKV.big, by = v.k === 'anime' ? [v.d || null].concat(v.a || []) : [v.d || null, v.wr || null];
  v.o = 1;
  for (const c of v.c) if (!c[2] && s.w.P[c[0]]) delete s.w.P[c[0]].vc;
  //   v335: 성적은 같은 때 나온 작품끼리 (mktVResult — 드라마 시청률 · 영화 관객 · OTT 순위)
  //   v347: 영화 관객은 점수 × 마케팅 (제작사의 홍보 — mktFilmPr. v.pr 적게 · 보통 · 크게, v.pw 홍보비)에 경쟁 배수
  //   v348: 성적의 종류 (mktVRk — TV 애니 시청률 · OTT 애니 순위 · 극장판 애니 관객 · OTT 직행) · 드라마는 방송사 힘 (mktVRes)
  const RS = mktVRes(s, v, sc, v.at);
  if (RS) v.r = RS.r;
  //   v348: OTT 애니 주간 1위 — 만든 제작사 · 그 플랫폼의 평판 (worldco.js)
  if (v.k === 'anime' && mktVRk(v) === 'ott' && RS && RS.r === 1 && typeof wcoEv === 'function') { const t = `OTT 애니 「${v.n}」 주간 1위`; if (v.cn) wcoEv(s, v.cn, WCO.ev.aott1, t); wcoEv(s, 'dist:' + v.di, WCO.ev.aott1, t); }
  //   v347: 돈 — 맡은 제작사 · 출연자의 소속사 (worldco.js). v348: 드는 돈은 첫 심사 때 (wcoWorkCost — mktVAssign), 여기서는 수입 · 홍보비만 (wcoWorkMoney)
  if (typeof wcoWorkMoney === 'function') wcoWorkMoney(s, v, sc, RS, N);
  //   v346: 맡은 제작사의 평판 · 최근 작품 (worldco.js)
  //   v348: 건 곳 (방송사 · OTT · 배급사)도
  if (typeof wcoWork === 'function') wcoWork(s, v, hit, big);
  msCredit(s, by, hit);
  for (const c of v.c) {
    const n = c[2] && N[c[2]];
    if (!n) { if (c[0] === s.me && !v.my) heirOpen(s, v, c); /* v469 */ continue; }
    n.wk = { t: s.t, by };
    if (hit && (c[1] || big)) n.hitT = s.t;
    //   인기: v342 — 내 인기만큼의 기대보다 잘되면 오르고 못하면 내린다 (mktVPop)
    mktVPop(s, n, v, c, hit, big);
    //   v345: 흥행 · 대흥행은 출연한 사람의 소속 회사 평판에도 (worldco.js)
    if (hit && typeof wcoEv === 'function') wcoEv(s, n.ag, big ? WCO.ev.vbig : WCO.ev.vhit, big ? `${mktVKn(v)} 「${v.n}」 대흥행 — ${n.n}` : null);
    mktVFw(n, y, v, c[1]);
    const T = `${mktVKn(v)} 「${v.n}」`;
    if (c[1] && hit) npcNews(s, n, 'hit', `${T} 주연으로 큰 사랑을 받았다.`);
  }
  const B = mktBreakout(s, K.f, sc, v.c.filter(c => !c[2]).map(c => [c[0], c[1]]), v.n, mktVKn(v));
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
    if (npcSeatN(s, f) >= NPC_F[f].cnt * B.over) break;
    const r = s.w.P[id], x = s.people[id];
    if (!r || r.st !== 3 || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.ps || r.m || !r.sk || !r.sk.acting || milOn(s, id, r) /* v461 */) continue;
    if (x && !((['자녀', '형제자매'].includes(x.rel) ? wPick(s, id, r, KID_F[f]) && !(kidOwn(x) && y - r.by < 19) : npcWdMet(x, f)) && wSeen(s, x, true))) continue; // v469: 가족도 (미성년 자녀는 무명 배역에도 나오지 않는다)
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
    npcNews(s, n, 'deb', `${kn} 「${title}」에서 눈도장을 찍고 정식으로 데뷔했다.`);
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
    const need = NPC_F[f].cnt - npcSeatN(s, f);
    if (need <= 0) continue;
    const ks = npcWdKs(f), nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name])), C = [];
    if (!ks.length) continue;
    for (const id in s.w.P) {
      const r = s.w.P[id], a = y - r.by;
      if (r.st !== 3 || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.ps || r.m || !r.sk || !r.sk[ks[0]] || !wPick(s, id) || a < F.age[0] || a > F.age[1] || nm.has(r.n)) continue;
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
// ───── v348 (14-7 다섯째): 편성 · 개봉 자리 — 방송사 · OTT · 배급사 ─────
// 사용자 (2026-12-13): "자리를 못 딴 작품이 버려져서 세상에 나오는 작품이 줄면 기획이 아니라 편성/개봉 자리를 늘려야 되는 거 아님?" — 자리는 한 해에 나오는 작품 수쯤, 기획 수는 그대로
//   한 달이 붐비면 자리를 못 딴 작품은 창고에 들어갔다가 자리가 나면 나온다. 무산은 세계 전체에서 드물게 (사용자: "무산되는 게 많으면 좀 어색할 거 같음")
//   자리: 거는 곳마다 최근 12개월 (w)에 거는 작품 수 (data.js DISTRIBUTORS sl) — 공개하는 달을 품는 어느 12개월에도 넘지 않는다. 업계 작품과 내 회사 작품이 나눈다
//     v349: 내 회사 작품은 기획 때 자리를 잡는다 (그때 다 찬 곳은 못 고른다 · 공개를 미루거나 · 거는 곳 없이 먼저 만들어 다 만든 뒤 찾는다 — studio.js co_vdist · co_vshelf. 창고 · OTT 직행 · 무산은 업계와 같은 눈금)
//     따로 적어 두지 않는다: 업계 작품 목록 (v.di — 공개한 작품은 MKV.keep달 남는다)과 내 회사가 만드는 작품 (studio.js coPjAt)에서 그때그때 센다
//   심사: 공개 ld달 전 (드라마 한 달 · 그 밖 두 달 — 촬영 · 작화를 마칠 때). 이달 심사할 작품을 점수 순으로 줄 세워, 하나씩 자리가 남은 가장 큰 곳에 (같은 크기면 남은 자리 + 운영 성향 궁합 · 최근 함께 흥행한 제작사 — v351 mktVPick · 목록 순서)
//     문턱 때문에 자리를 비워 두지 않는다. 심사 점수 = 기대 점수 (운을 뺀 점수 — mktVScore est) + 제작 규모 × 4 + (제작사 크기 − 1) × 4 + 마케터 × 8 (내 회사가 거는 곳을 찾을 때 studio.js coVDistP와 같은 조각)
//     기대 점수가 바닥 (flo) 아래인 작품은 어디서도 받지 않는다 (무산의 길 — 드물게: 잰 기대 점수는 아래 1%가 47 · 가운데 63, 한 해 60편쯤에서 두세 해에 한 편꼴)
//   못 따면 창고 (v.sk 들어간 달): 다음 달 다시. 묵을수록 점수가 깎이고 (st — 낡아 보임, 공개할 때도), dump달부터는 OTT 직행도 (OTT 수입 × df), max달이 지나면 무산
//   내가 낀 작품 (주연 · 조연 · 연출 v.my · 단역 · 찍는 중)은 먼저 자리를 받고 창고 · 무산을 겪지 않는다 (v349에서 사용자 결정대로: 창고 · 무산을 겪되 찍은 만큼은 받는다)
//   무산: 업계 작품 목록에서 바로 뺀다 (제작사 '최근 작품'에 한 줄 — worldco.js wcoScrap). 돈은 완성 때 이미 냈고 (wcoWorkCost) 수입이 없다
//   난수를 쓰지 않는다 (같은 세계는 늘 같은 편성). 첫 어림 — 14-11에서 맞춤
const MKSL = { ld: { drama: 1, ott: 2, film: 2, ani: 2 }, w: 12, flo: 45, st: 0.4, stMax: 8, dump: 6, df: 0.85, max: 18 };
// 자리의 종류: drama · ott · film · ani (TV 애니). OTT로 직행했으면 ott
//   v349: OTT 오리지널 (v.ot — 처음부터 OTT 플랫폼에 건 영화 · 창고에서 OTT로 간 내 회사 작품)도 ott
function mktVSk(v) { return v.dump || v.ot ? 'ott' : v.k === 'anime' ? (v.ak === 'film' ? 'film' : v.ak === 'ott' ? 'ott' : 'ani') : v.k; }
// 성적의 종류: 드라마 · OTT · 영화는 그대로, 애니는 atv (시청률) · ott (순위) · film (관객 — 영화와 같은 극장). OTT로 직행했으면 ott
function mktVRk(v) { return v.dump || v.ot ? 'ott' : v.k === 'anime' ? (v.ak === 'film' ? 'film' : v.ak === 'ott' ? 'ott' : 'atv') : v.k; }
// 작품 종류 이름 (애니는 TV 애니 · OTT 애니 · 극장판 애니)
function mktVKn(v) { return v.k === 'anime' && v.ak && A_KIND[v.ak] ? A_KIND[v.ak].n : MKV.K[v.k] ? MKV.K[v.k].n : ''; }
// 그 자리 종류를 거는 곳들
function distOf(sk) { return DISTRIBUTORS.filter(D => D.sl && D.sl[sk]); }
// 그 거는 곳 · 자리 종류에서 a달 앞뒤 w달 안에 공개하는 작품들의 달 (skip: 지금 심사하는 작품)
function mktSlotAts(s, D, sk, a, skip) {
  const L = [], w = MKSL.w;
  for (const v of (s.w.mk && s.w.mk.V) || []) if (v !== skip && v.di === D.id && v.at > a - w && v.at < a + w && mktVSk(v) === sk) L.push(v.at);
  //   내 회사가 만드는 작품 (아직 판에 오르지 않은 것 — 공개할 달로)
  const t = typeof coOn === 'function' && coOn(s) && typeof coPjAt === 'function' ? coT(s) : null;
  if (t) for (const [P, an] of [[t.vw, false], [t.aw, true]]) for (const pj of P || []) if (pj.dist === D.id && coPjSk(pj) === sk) { const x = coPjAt(s, pj, an); if (x > a - w && x < a + w) L.push(x); }
  //   결과 창을 기다리는 내 회사 작품 (만드는 목록에서 빠졌고 아직 판에 오르기 전 — 이달 공개. Codex 검수)
  if (t) for (const q of s.queue || []) { const pj = q.d && q.d.pj; if ((q.id === 'co_vres' || q.id === 'co_ares') && pj && q.d.sc == null && pj.dist === D.id && coPjSk(pj) === sk && s.t > a - w && s.t < a + w) L.push(s.t); }
  return L;
}
// a달에 하나 더 걸 수 있는 자리 수 (a를 품는 12개월마다 남은 자리 가운데 가장 적은 것 — 0 이하면 없다)
function mktSlotRoom(s, D, sk, a, skip) {
  const cap = (D.sl && D.sl[sk]) || 0, L = mktSlotAts(s, D, sk, a, skip), w = MKSL.w;
  let r = cap;
  for (let w0 = a - w + 1; w0 <= a; w0++) r = Math.min(r, cap - L.filter(x => x >= w0 && x < w0 + w).length);
  return r;
}
// 자리가 남은 가장 큰 곳 (같은 크기면 남은 자리 + 운영 성향 궁합 · 최근 함께 흥행한 제작사 (v351 — worldco.js wcoDistFit)가 큰 곳 · 목록 순서). 없으면 null
function mktVPick(s, v, sk, a) {
  let B = null, br = 0;
  //   v351: 같은 크기 안에서는 남은 자리 + 운영 성향 궁합 · 최근 함께 흥행한 제작사 (worldco.js wcoDistFit)
  for (const D of distOf(sk)) { const r = mktSlotRoom(s, D, sk, a, v); if (r <= 0) continue; const f = r + (typeof wcoDistFit === 'function' ? wcoDistFit(s, D, v) : 0); if (!B || D.tier > B.tier || (D.tier === B.tier && f > br)) { B = D; br = f; } }
  return B;
}
// v350: 그 작품을 기다리는 내 결과 창들 (배우 actor_res — 주연 · 조연 · 단역, 감독 dir_res)
function mktVMyQ(s, v) { return (s.queue || []).filter(q => (q.id === 'actor_res' || q.id === 'dir_res') && q.d && q.d.pj && q.d.pj.wid === v.id); }
// v350: 내가 낀 작품 (v.my — 주연 · 조연 · 감독)의 기대 점수: 줄 선 내 결과 창의 식에서 운만 뺀 값 (video.js actorEstSc · film.js dirEstSc) − 창고에 묵은 만큼. 결과 창이 없으면 업계 식
//   잰 값 (v350 ② — SIMC 배우 · 감독 8명, 내 작품 440편, 1/5/50/95%): 조연 57/59/68/79 · 주연 56/59/69/79 · 감독 54/58/71/78 (업계 작품 53/57/67/73)
//     업계 식에 나를 넣으면 감독이 39/44/53/59 (45 아래 8%)라 쓰지 않는다. 이 식이면 바닥 (MKSL.flo) 아래가 없어 무산은 18개월 내내 모든 곳이 찼을 때만 (사용자: 세계 전체에서도 드물게)
function mktVMyEst(s, v, N) {
  const q = v.my && mktVMyQ(s, v).find(q => (q.id === 'dir_res') === (v.my.j === 'dir'));
  const e = !q ? null : q.id === 'dir_res' ? (typeof dirEstSc === 'function' ? dirEstSc(s, q.d.pj) : null) : (typeof actorEstSc === 'function' ? actorEstSc(s, q.d.pj) : null);
  if (e == null) return mktVScore(s, v, N, true);
  const sm = v.sk != null ? s.t - v.sk : v.sm || 0;
  return U.clamp(e - Math.min(MKSL.stMax, sm * MKSL.st), 0, 100);
}
// 심사 점수에서 회사 몫: 제작 규모 × 4 + (제작사 크기 − 1) × 4 + 마케터 × 8 (studio.js coVDistP와 같은 조각)
function mktVBid(s, v) {
  const k = v.cn && typeof wcoKeyOf === 'function' ? wcoKeyOf(v.cn) : null, sl = k ? wcoSlot(k) : null, c = k && s.w.C ? s.w.C[k] : null;
  const mkc = c && typeof wcoMkCv === 'function' ? wcoMkCv(s, k, c) : 0; // v388: 마케팅 팀 (worldco.js)
  return (v.lv || 0) * 4 + ((sl ? sl.t : 1) - 1) * 4 + 8 * mkc;
}
// 자리를 준다 (창고에 있던 작품은 공개하는 달을 지금부터 ld달 뒤로)
function mktVGive(s, v, D) {
  v.di = D.id;
  if (v.sk != null) { v.sm = s.t - v.sk; delete v.sk; v.at = s.t + MKSL.ld[mktVSk(v)]; }
  else if (v.at < s.t) v.at = s.t; // v350: 내가 찍느라 심사가 밀린 작품 (단역)은 이달에
}
// 자리가 없어도 준다 (그 종류에서 가장 작은 곳) — v350부터 심사에서 쓰지 않는다 (mktVOpen의 안전망만)
function mktVForce(s, v) {
  const sk = mktVSk(v), D = mktVPick(s, v, sk, Math.max(v.at, s.t)) || distOf(sk).reduce((a, b) => !a || b.tier < a.tier ? b : a, null);
  if (D) v.di = D.id;
}
// 창고에 넣는다: 다음 달 다시 심사
function mktVShelf(s, v) { if (v.sk == null) v.sk = s.t; v.at = s.t + 1 + MKSL.ld[mktVSk(v)]; }
// v350: 내 결과 창을 그 작품이 나오는 달에 맞춘다 (mktProdMonth — 심사 뒤): 자리를 받았으면 그 달, 창고 · 심사 전이면 적어도 다음 달 (공개 전에 뜨지 않게)
//   내 자리 (v.my)는 결과를 기다리는 마지막 달 (dl)도 늘린다 (결과 창이 없어진 작품만 dl 뒤 되돌린다 — mktVDrop). 창고에 들어갈 때 · 창고에서 자리를 받을 때 소식 한 줄
function mktVSlotW(v) { const sk = mktVSk(v); return sk === 'film' ? '개봉' : sk === 'drama' ? '편성' : '공개'; }
function mktVMySync(s) {
  for (const q of s.queue || []) {
    const pj = (q.id === 'actor_res' || q.id === 'dir_res') && q.d && q.d.pj, v = pj && pj.wid ? mktVFind(s, pj.wid) : null;
    if (!v || v.o) continue;
    q.at = v.di ? Math.max(v.at, s.t) : Math.max(v.at, s.t + 1);
    if (v.my) v.my.dl = Math.max(v.my.dl, q.at + MKR.dl);
    const w = q.id === 'actor_res' && ((s.tracks.actor || {}).wait || []).find(x => x.id === pj.id);
    if (w) w.at = q.at;
    const kn = v.ot ? 'OTT 영화' : mktVKn(v), D = v.di && DIST[v.di], vb = typeof wcoVb === 'function' ? wcoVb(v) : '공개';
    if (v.sk != null && !q.d.shf) { q.d.shf = 1; addLog(s, `촬영을 마친 ${kn} ${josa(`「${v.n}」`, '이가')} ${mktVSlotW(v)} 자리를 잡지 못해 기다리게 됐다.`, 'career'); }
    else if (D && q.d.shf === 1) { q.d.shf = 2; addLog(s, `${v.sm || 0}개월을 기다린 ${kn} ${josa(`「${v.n}」`, '이가')} ${D.n}${v.dump ? `에 팔려 ${v.k === 'film' ? '극장' : '방송'} 대신 OTT로` : '에 잡혀'} ${ymLater(s, Math.max(0, v.at - s.t))} ${vb}${vb === '개봉' ? '한다' : '된다'}.`, 'career'); }
  }
}
// v350: 내가 찍은 작품이 무산되면 결과 창 대신 무산 창 (actor_scrap · dir_scrap — 받은 출연료 · 연출료는 그대로, 성적 · 팬 · 시상식은 없다. 사용자 2026-12-13)
//   그 작품의 편집 방향 · 홍보 예능 창과 배우의 공개 대기 줄도 뺀다
function mktVMyScrap(s, v) {
  const Q = mktVMyQ(s, v);
  if (!Q.length) return;
  const sk = mktVSk(v), sm = v.sk != null ? s.t - v.sk : MKSL.max, kn = v.ot ? 'OTT 영화' : mktVKn(v);
  const who = sk === 'film' ? '배급사' : sk === 'drama' ? '방송사' : 'OTT 플랫폼', vb = sk === 'film' ? '개봉' : sk === 'drama' ? '방송' : '공개';
  for (const q of Q) {
    const pj = q.d.pj;
    s.queue = s.queue.filter(x => x !== q && !((x.id === 'dir_edit' || x.id === 'promo_show') && x.d && x.d.id === pj.id));
    const ta = s.tracks.actor;
    if (q.id === 'actor_res' && ta && ta.wait) ta.wait = ta.wait.filter(w => w.id !== pj.id);
    queueEv(s, q.id === 'dir_res' ? 'dir_scrap' : 'actor_scrap', 0, { pj, kn, vb, who, sm, cn: v.cn || '' }, true);
  }
  delete v.my;
}
// 무산: 목록에서 빼고, 무명 출연진의 출연 중 표시를 끈다 · 제작사 '최근 작품'에 한 줄 · 평판 (worldco.js wcoScrap)
function mktVScrap(s, mk, v) {
  mktVMyScrap(s, v);
  for (const c of v.c) if (!c[2] && s.w.P[c[0]]) delete s.w.P[c[0]].vc;
  const i = mk.V.indexOf(v);
  if (i >= 0) mk.V.splice(i, 1);
  if (typeof wcoScrap === 'function') wcoScrap(s, v);
}
// 이달 심사 (mktProdMonth — 공개 앞)
//   v350: 내가 낀 작품도 같은 줄에 선다 (예전에는 먼저 · 자리가 없어도 가장 작은 곳에 억지로 — mktVForce). 기대 점수는 내 결과 식 (mktVMyEst). 내가 아직 찍는 작품은 (단역도 — Codex 검수) 다 찍은 뒤에
function mktVAssign(s, mk, N) {
  const due = mk.V.filter(v => !v.o && !v.di && MKV.K[v.k] && v.at - MKSL.ld[mktVSk(v)] <= s.t && !mktVShooting(s, v));
  if (!due.length) return;
  const cost = v => { if (!v.pd && typeof wcoWorkCost === 'function') wcoWorkCost(s, v, N); };
  const L = due.map(v => { const e = v.my ? mktVMyEst(s, v, N) : mktVScore(s, v, N, true); return { v, e, b: e + mktVBid(s, v) }; }).sort((a, b) => b.b - a.b);
  for (const x of L) {
    const v = x.v, sk = mktVSk(v), sh = v.sk != null ? s.t - v.sk : 0, ok = x.e >= MKSL.flo;
    cost(v);
    //   창고에서 max달이면 자리를 더 찾지 않고 무산 (Codex 검수)
    if (sh >= MKSL.max) { mktVScrap(s, mk, v); continue; }
    let D = ok ? mktVPick(s, v, sk, v.sk != null ? s.t + MKSL.ld[sk] : Math.max(v.at, s.t)) : null;
    //   창고에서 dump달이 지나면 OTT 직행도
    if (!D && ok && sh >= MKSL.dump && sk !== 'ott') { D = mktVPick(s, v, 'ott', s.t + MKSL.ld.ott); if (D) v.dump = 1; }
    if (D) mktVGive(s, v, D);
    else mktVShelf(s, v);
  }
}
// 그 작품의 성적 (공개 · 내 결과 창이 같은 길): 성적 종류 (mktVRk) · 영화 · 극장판 애니는 홍보까지 넣은 관객 (mktFilmAudV) · 드라마는 방송사 힘 (내 회사 드라마와 같게 — studio.js coVRev)
function mktVRes(s, v, sc, at) {
  const rk = mktVRk(v), D = v.di && DIST[v.di], T = DIST_T[D ? D.tier : 2];
  return mktVResult(s, rk, rk === 'drama' ? U.clamp(sc + (T.pow - 1) * 10, 0, 100) : sc, at, v.id, rk === 'film' ? mktFilmAudV(s, v, sc) : undefined, v.k === 'anime' ? MKF.aniCap : undefined);
}
// 경쟁에 쓰는 점수 — 업계 드라마는 방송사 힘을 더한 점수 (시청률과 같게. 내 회사 드라마는 처음부터 그 점수로 판에 오른다 — studio.js rsc. Codex 검수)
function mktVCs(v) {
  const D = v.k === 'drama' && v.me !== 'co' && v.di && DIST[v.di];
  return D ? U.clamp(v.sc + (DIST_T[D.tier].pow - 1) * 10, 0, 100) : v.sc;
}
// 한 달: 채우기 (처음 한 번) → 이달 공개 → 새 기획 → 오래된 작품 지우기 (공개한 지 keep달 — 연말 시상식은 v334)
function mktProdMonth(s) {
  if (!mktVOn(s)) return;
  msEnsure(s);
  const mk = mktEnsure(s), N = {};
  if (!mk.V) mk.V = [];
  //   v342: 배우 · 예능인 · 작가의 성적을 세기 시작한 달 (첫 판정은 열 달이 지난 12월부터 — MKP2.minM)
  if (mk.p1 == null) mk.p1 = s.t;
  mktVFill(s, mk);
  for (const n of s.npc.L) N[n.id] = n;
  //   v338: 예능 프로그램의 한 달 (예능인 채우기 · 반년 성적 · 폐지 · 새 편성 · 12월 연예대상)
  //     여기서 터져도 배우 쪽 작품의 한 달은 돈다 (켄고 검수)
  try { mktEMonth(s, mk, N); } catch (e) { console.warn('예능 프로그램의 한 달을 건너뛴다', e); }
  //   v339: 웹툰 · 웹소설 연재작의 한 달 (작가 채우기 · 독자 · 순위 · 완결 · 새 연재)
  try { mktWMonth(s, mk); for (const n of s.npc.L) N[n.id] = n; } catch (e) { console.warn('웹툰 · 웹소설 연재의 한 달을 건너뛴다', e); }
  //   v340: 소속사 버튜버 · 개인 크리에이터 (처음 채우기 — 구독자 · 합방 · 순위)
  try { mktBMonth(s, mk); } catch (e) { console.warn('구독자 · 합방의 한 달을 건너뛴다', e); }
  if (!mk.vs) { mk.vs = 1; for (let i = 1; i <= 9; i++) mktVPlans(s, mk, N, s.t + i); }
  //   v335: 이달 공개작의 점수를 먼저 모두 낸 뒤 성적을 셈한다 (같은 달 공개작끼리 서로를 본다)
  //   v336: 내 자리가 있는 작품 (v.my)은 내 결과 창이 공개한다 (mktVMine). 결과가 끝내 오지 않으면 (dl 지남) 빠졌던 사람을 되돌리고 여기서 공개한다
  //     아직 그 작품을 찍는 중이면 (입대 · 만삭 · 산후조리로 촬영이 멈췄다 — 켄고 검수) 되돌리지 않고 공개를 미룬다
  for (const v of mk.V) if (v.my && !v.o) {
    if (mktVShooting(s, v)) { if (v.at <= s.t + 1) { v.sh = Math.max(v.sh, s.t + 1); v.at = s.t + 2; } v.my.dl = Math.max(v.my.dl, v.at + MKR.dl); }
    else if (s.t > v.my.dl) mktVDrop(s, v);
  }
  //   v348: 이달 심사 — 편성 · 개봉 자리 (창고 · OTT 직행 · 무산). 자리를 받은 작품만 공개한다
  mktVAssign(s, mk, N);
  mktVMySync(s);
  const OP = mk.V.filter(v => !v.o && !v.my && v.di && v.at <= s.t);
  for (const v of OP) v.sc = Math.round(mktVScore(s, v, N));
  for (const v of OP) mktVOpen(s, v, N);
  //   v337: 12월 — 연기대상 · 영화상 (직업의 12월이 이미 열었으면 그대로 — 내가 그 직업이 아니어도 업계의 수상 기록은 남는다)
  if (calM(s) === 11) mktVAwards(s);
  //   v342: 12월 — 배우 · 성우 · 웹툰 · 웹소설 작가의 시기를 그해 성적으로 (예능인은 연예대상 안에서 — mktEAwards)
  if (calM(s) === 11) try { mktPh2Year(s, mk); } catch (e) { console.warn('배우 · 작가 시기 판정을 건너뛴다', e); }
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
//   v348: 종류는 성적의 종류 (mktVRk) — 극장판 애니는 영화와 같은 극장에서, OTT로 직행한 작품은 극장 · 방송 경쟁에서 빠진다
function mktVRivals(s, k, at, id) { const V = s.w && s.w.mk && s.w.mk.V; return V ? V.filter(v => mktVRk(v) === k && v.id !== id && v.sc != null && v.at <= at && v.at >= at - 1) : []; }
function mktVMul(s, k, at, id) {
  const S0 = MKC.S0[k];
  if (!S0 || !mktVOn(s) || !s.w.mk || !s.w.mk.V) return 1;
  //   판이 막 켜진 달 (예전 저장의 첫 달 — 공개된 업계 작품이 아직 하나도 없다)은 경쟁작이 없는 것이 아니다: 예전 값 그대로 (켄고 검수)
  if (!s.w.mk.V.some(v => v.o && !v.me)) return 1;
  const S = mktVRivals(s, k, at, id).reduce((a, v) => a + (k === 'film' && v.at < at ? MKC.old : 1) * Math.pow(2, (mktVCs(v) - MKC.base) / MKC.k), 0);
  return U.clamp(S0 * (1 + MKC.c) / (S + S0 * MKC.c), MKC.lo, MKC.hi);
}
// v347: 영화 관객 = 점수 × 경쟁 × 마케팅 — 내 영화와 업계 영화가 같은 식 (사용자: "관객수=점수+경쟁작+마케팅에만 영향을 받는 대신 제작비가 점수에/홍보비가 마케팅에 미치는 영향을 키우는 쪽이 나을 거 같음")
//   제작비는 관객에 바로 곱하지 않고 점수로만 (볼거리 — studio.js V_BUD_SC_F). 마케팅 = 홍보비 (p0에서 1배, 지수 e — 쓸수록 덜 는다, lo ~ hi) × 배급 힘 (DIST_T pow) × (1 + mk × 마케터 실력 곡선 coHHc)
//   홍보비는 개봉 at달 전에 제작비의 pr [적게 · 보통 · 크게] — 내 영화는 내가 고르고 (studio.js co_vpromo — 사용자: "개봉할 때 말고 개봉 2달쯤 전에 정하는 걸로"),
//     업계 영화는 제작사의 홍보 성향대로 (사용자: "제작사 성향에 따라 적게/보통/크게 중에 고르는 걸로 해줘(홍보 성향을 따로 만들되 화면에 보여주지는 말란 뜻임)" — worldco.js c.pp: pick 만큼은 성향대로, 나머지는 다른 둘 가운데)
//     업계 영화의 마케터는 그 제작사 마케터 자리 사람. 첫 어림 — 14-11에서 맞춘다
//     v348: 업계 영화의 배급 힘은 실제로 개봉을 맡은 배급사 크기 (v.di — DIST_T pow. 예전에는 제작사 크기로 어림했다)
//   v348: 극장판 애니도 같은 식 (업계 · 내 회사): 관객 = 실사 영화 관객 (filmAud) × aniM × 마케팅 (홍보비 aniP0에서 1배), aniCap까지. 영화와 같은 극장에서 경쟁한다 (mktVRk 'film')
const MKF = { p0: 40e8, e: 0.5, lo: 0.15, hi: 2, mk: 0.25, pr: [0.1, 0.25, 0.5], at: 2, pick: 0.75, aniM: 0.45, aniP0: 15e8, aniCap: 5e6 };
function mktFilmMk(promo, pow, mkc, p0) { return U.clamp(Math.pow(Math.max(0, promo || 0) / (p0 || MKF.p0), MKF.e), MKF.lo, MKF.hi) * (pow || 1) * (1 + MKF.mk * (mkc || 0)); }
function mktFilmAud(sc, mk) { return Math.min(1.7e7, Math.round(filmAud(sc) * mk / 100) * 100); }
function mktAniFilmAud(sc, promo, pow, mkc) { return Math.min(MKF.aniCap, Math.round(filmAud(sc) * MKF.aniM * mktFilmMk(promo, pow, mkc, MKF.aniP0) / 100) * 100); }
// 업계 영화의 홍보: { lv 적게 0 · 보통 1 · 크게 2, w 홍보비, pow 배급 힘, mkc 마케터 실력 곡선 } (같은 작품은 늘 같게 — 작품 id에서 정한 난수)
function mktFilmPr(s, v) {
  const k = v.cn && typeof wcoKeyOf === 'function' ? wcoKeyOf(v.cn) : null, c = k && s.w.C ? s.w.C[k] : null, pp = c && c.pp != null ? c.pp : 1, D = v.di && DIST[v.di];
  //   v351: 올해 기조 (worldco.js wcoJudge) — 긴축이면 한 단계 덜, 확장이고 대작 (규모 2 · 3)이면 한 단계 더.
  //     한 번 정한 홍보 (v.pr — 처음 성적을 낼 때)는 그대로 (1월에 기조가 바뀌어도 공개 · 내 결과 창이 같은 값 — 봇 시험 57)
  const l0 = npcSeeded(s.w.id + ':wpr:' + v.id, () => U.chance(MKF.pick) ? pp : U.pick([0, 1, 2].filter(x => x !== pp))), lv = v.pr != null ? v.pr : c && c.st && !(typeof wcoMine === 'function' && wcoMine(s, k)) ? U.clamp(l0 + (c.st < 0 ? -1 : v.lv >= 2 ? 1 : 0), 0, 2) : l0;
  const mkc = c && typeof wcoMkCv === 'function' ? wcoMkCv(s, k, c) : 0; // v388: 마케팅 팀 (worldco.js)
  return { lv: v.prW ? v.prW[0] : lv, w: v.prW ? v.prW[1] /* v467: 플레이어 회사에서 이미 쓴 홍보비 (heir.js) */ : Math.round(((v.k === 'anime' ? A_KIND : V_KIND).film.bud[v.lv] || 0) * MKF.pr[lv] / 1e6) * 1e6, pow: D ? DIST_T[D.tier].pow : 1, mkc };
}
// 업계 영화의 경쟁 전 관객 (홍보 v.pr · v.pw를 적는다 — 같은 작품은 늘 같은 홍보: 공개 · 내가 참여한 작품의 결과가 같은 값. Codex 검수)
//   v348: 극장판 애니도 (mktAniFilmAud)
function mktFilmAudV(s, v, sc) { const P = mktFilmPr(s, v); v.pr = P.lv; v.pw = P.w; return v.k === 'anime' ? mktAniFilmAud(sc, P.w, P.pow, P.mkc) : mktFilmAud(sc, mktFilmMk(P.w, P.pow, P.mkc)); }
function mktVRate(sc, m) { return Math.round(U.clamp(U.clamp((sc - 30) / 3.5, 0.6, 32) * m, 0.6, 32) * 10) / 10; }
// OTT 순위: { rank, top — 1위 작품 (내가 1위면 2위 작품), n 줄 선 작품 수 }
function mktOttRank(s, sc, at, id) {
  const V = s.w && s.w.mk && s.w.mk.V, O = MKC.ott;
  const L = (V || []).filter(v => v.id !== id && v.sc != null && v.at <= at && v.at >= at - O.m).map(v => [v.sc - O.cool * (at - v.at), v]).sort((a, b) => b[0] - a[0]);
  return { rank: 1 + L.filter(x => x[0] > sc).length, top: L.length ? L[0][1] : null, n: L.length };
}
// 한 작품의 성적: { r 숫자 (드라마 시청률 % · 영화 관객 수 · OTT 순위), m 경쟁 배수, res 문장, line 경쟁작을 말하는 문장 (없으면 '') }. aud: 경쟁 전 관객 수 (v347: 점수 × 마케팅 — mktFilmAud)는 그 값에 m만 곱한다
function mktVResult(s, k, sc, at, id, aud, cap) {
  const q = v => `「${v.n}」`;
  if (k === 'ott') {
    const R = mktOttRank(s, sc, at, id), out = R.rank > MKC.ott.out;
    return { r: R.rank, m: 1, res: `OTT 주간 순위 ${out ? MKC.ott.out + '위 밖' : R.rank + '위'}`, line: !R.top ? '' : R.rank > 1 ? `그 주 1위는 ${josa(q(R.top), '이가')} 차지했다` : `${josa(q(R.top), '이가')} 2위로 뒤를 이었다` };
  }
  //   v348: TV 애니 — 내 회사 TV 애니와 같은 식 (studio.js coARev — 경쟁 없이 점수로)
  if (k === 'atv') { const r = Math.round(U.clamp((sc - 35) / 6, 0.3, 9) * 10) / 10; return { r, m: 1, res: `최고 시청률 ${r.toFixed(1)}%`, line: '' }; }
  if (k !== 'drama' && k !== 'film') return null;
  const m = mktVMul(s, k, at, id), L = mktVRivals(s, k, at, id).filter(v => v.r != null).sort((a, b) => b.sc - a.sc).slice(0, 2), tone = L.length && m <= MKC.hot ? ' 쟁쟁한 경쟁작과 맞붙었다' : '';
  if (k === 'drama') {
    const r = mktVRate(sc, m);
    return { r, m, res: `최고 시청률 ${r.toFixed(1)}%`, line: L.length ? `같은 때 방영한 ${L.map(v => `${josa(q(v), '은는')} ${(+v.r).toFixed(1)}%`).join(', ')}였다.${tone}`.replace(/\.$/, '') : '' };
  }
  //   v348: 극장판 애니는 경쟁 배수까지 넣은 뒤에도 cap (MKF.aniCap)까지 (Codex 검수)
  const r = Math.min(cap || 1.7e7, Math.round((aud != null ? aud : typeof filmAud === 'function' ? filmAud(sc) : 0) * m / 100) * 100);
  return { r, m, res: `관객 ${fmtFans(r)}`, line: L.length ? `같은 때 개봉한 ${L.map(v => `${josa(q(v), '은는')} ${fmtFans(v.r)}`).join(', ')}을 모았다.${tone}`.replace(/\.$/, '') : '' };
}
// 내 작품의 성적 (드라마 · OTT · 영화만 — 그 밖은 null: 부른 쪽이 예전 식을 쓴다)
function mktVMy(s, tk, sc, aud, cap) { return mktVOn(s) && s.w.mk && s.w.mk.V && (tk === 'drama' || tk === 'ott' || tk === 'film') ? mktVResult(s, tk, sc, s.t, null, aud, cap) : null; }
// 내 작품을 판에 올린다 (o: { title, genre, me 직업, k 판에 올릴 종류 — 애니는 'anime' }). R: mktVMy의 결과 (없어도 된다 — 순위 없이 올린다)
function mktVReg(s, tk, sc, R, o) {
  if (!mktVOn(s) || !s.w.mk || !s.w.mk.V || !o || !o.title || !MKV.K[o.k || tk]) return;
  const mk = s.w.mk, v = { id: 'm' + (mk.vc = (mk.vc || 0) + 1).toString(36), k: o.k || tk, n: o.title, g: o.genre || '', t0: s.t, sh: s.t, at: s.t, o: 1, sc: Math.round(sc), c: [], me: o.me || 'me' };
  //   v348: 내 회사 애니의 종류 (극장판은 영화와 경쟁 — mktVRk) · 거는 곳 (자리를 센다 — mktSlotAts)
  if (o.ak) v.ak = o.ak;
  if (o.di) v.di = o.di;
  //   v349: OTT에 건 내 회사 영화 · 창고에서 OTT로 간 작품 (자리 · 성적은 OTT) · 창고에 묵은 달 (건 곳의 최근 작품 줄 — worldco.js wcoWkE)
  if (o.ot) v.ot = 1;
  if (o.dump) v.dump = 1;
  if (o.sm) v.sm = o.sm;
  if (R && R.r != null) v.r = R.r;
  mk.V.push(v);
  //   v348: 건 곳 (방송사 · OTT · 배급사)의 평판 · 최근 작품 · OTT 애니 1위 — 업계 작품과 같게 (o.cn 만든 회사 이름. Codex 검수)
  if (v.di && typeof wcoWork === 'function') {
    if (v.k === 'anime' && mktVRk(v) === 'ott' && v.r === 1 && typeof wcoEv === 'function') wcoEv(s, 'dist:' + v.di, WCO.ev.aott1, `OTT 애니 「${v.n}」 주간 1위`);
    wcoWork(s, v, v.sc >= MKV.hit, v.sc >= MKV.big, o.cn);
  }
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
//   co: 그 제작사의 작품 (v346 — 전속 감독 · 조감독은 일하는 회사의 작품. Codex 검수: 다른 회사 작품을 회사가 맡긴 것처럼 보였다)
//     그 회사가 맡은 작품이 없으면 지금 기획 중인 다른 작품을 그 회사가 따낸다 (v.cn을 바꿈 — 새로 기획하면 업계 작품 수가 늘었다: 조언자 검토). 그것도 없을 때만 새로 기획 (예전과 같음)
function mktVOffer(s, tk, ri, g, used, co) {
  const mk = s.w && s.w.mk;
  if (!mktVOn(s) || !mk || !mk.V || !mk.vs || !MKV.K[tk] || tk === 'anime') return null;
  const ok = v => !v.o && !v.my && !v.di && v.sk == null && v.k === tk && v.t0 >= s.t - MKR.late && v.at > s.t && !(used || []).includes(v.id) && (ri === 'dir' || ri === 0 || mktVSlot(s, v, ri, g) >= 0);
  const ck = co && typeof wcoKeyOf === 'function' ? wcoKeyOf(co) : null;
  if (co && !(ck && ck.split(':')[0] === (tk === 'anime' ? 'ani' : 'prod') && !wcoMine(s, ck))) co = null;
  const L = mk.V.filter(ok), L2 = co ? L.filter(v => v.cn === co) : L;
  //   v351: 다른 회사 작품을 따낼 때 그 회사의 성향에 맞는 규모로 고르는 것 (worldco.js wcoLvW)은 v355 (내가 소속일 때 받는 작품이 바뀐다 — Codex 검수)
  let v = L2.length ? U.pick(L2) : L.length ? U.pick(L) : null;
  if (v && co) v.cn = co;
  if (!v) {
    const x = mk.vx && mk.vx[0] === s.t ? mk.vx : (mk.vx = [s.t, 0]);
    if (x[1] >= MKR.plan) return null;
    x[1]++;
    const N = {}, B = mktVBusy(s, mk);
    for (const n of s.npc.L) N[n.id] = n;
    v = mktVPlan(s, mk, tk, B[0], B[1], N, null, mktVUk(s), co || null);
    if (co) v.cn = co;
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
//   v350: 심사를 받은 작품 (자리를 받았거나 창고 — 다 찍었다)의 묵은 제안도 끝났다
function mktVFree(s, pj) { if (!pj || !pj.wid) return true; const v = mktVFind(s, pj.wid); return !!v && !v.o && !v.my && !v.di && v.sk == null && v.at > s.t; }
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
  //   v350: 심사를 받은 작품 (자리를 받았거나 창고)은 이미 다 찍은 작품이다
  if (!v || v.o || v.my || v.di || v.sk != null || v.k !== pj.tk || !mktVOn(s)) return null;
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
  v.sh = Math.max(v.sh, s.t + mon); v.at = Math.max(v.at, v.sh + mktVAir(v)); my.dl = v.at + MKR.dl;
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
  //   v347: 영화는 홍보까지 넣은 관객 (mktFilmAudV — 공개할 때와 같은 값)
  //   v348: 성적은 공개할 때와 같은 길 (mktVRes — 극장판 애니 · TV 애니 · OTT 직행 · 방송사 힘)
  if (v.o) R = mktVRes(s, v, v.sc, v.at);
  //   단역인데 아직 공개 전이면 (드묾) 성적만 지금 판에서 셈한다
  else if (!v.my) R = mktVRes(s, v, sc, s.t);
  else {
    const N = {};
    for (const n of s.npc.L) N[n.id] = n;
    v.sc = Math.round(sc); v.at = s.t; v.me = v.my ? v.my.j : 'me';
    mktVOpen(s, v, N);
    R = mktVRes(s, v, v.sc, v.at);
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
    //   v350: 영화는 OTT에 걸려도 (처음부터 · 창고에서 직행) 영화상 쪽 — 실제로 넷플릭스 영화도 청룡영화상 · 백상 영화 부문에서 겨룬다 (v348은 OTT 직행 영화를 연기대상 쪽에 두었다)
    const sh = v.k === 'film' ? 'film' : 'tv', mine = v.me === 'co' ? 'me:co' : v.me === 'dir' ? 'me:dir' : null;
    best(WK[sh], mine || 'w:' + v.id, { k: mine || 'w:' + v.id, nm: `「${v.n}」`, p: v.sc, w: '', who: v.me === 'co' ? 2 : v.me === 'dir' ? 1 : 0, vid: v.id });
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
    if (n) { if (c.k === 'dae') npcNews(s, n, 'hit', `${josa(mktAwFull(c.ci), '을를')} 받았다.`, false, null, 1); n.aw = (n.aw || []).concat([[y, c.ci]]); if (MKW.pop[c.k]) n.pop = U.clamp((n.pop || 1) + MKW.pop[c.k], 1, 99); }
    //   v345: 배우의 상은 소속 회사 평판에도 (worldco.js — 인기 오름폭만큼)
    if (n && MKW.pop[c.k] && typeof wcoEv === 'function') wcoEv(s, n.ag, MKW.pop[c.k] * WCO.aw, `${mktAwFull(c.ci)} — ${n.n}`);
    //   v346: 작품상은 그 작품을 맡은 제작사 평판에도
    //     내가 연출한 업계 작품 (me:dir)도 — 그 작품 번호는 후보에 적어 둔 것 (Codex 검수)
    if (c.k === 'work' && typeof wcoEv === 'function') { const o = WK[sh][k], v = o && o.vid && mk.V.find(x => x.id === o.vid); if (v && v.cn) wcoEv(s, v.cn, WCO.ev.vaw, `${mktAwFull(c.ci)} — 「${v.n}」`); if (v && v.di) wcoEv(s, 'dist:' + v.di, WCO.ev.vaw, `${mktAwFull(c.ci)} — 「${v.n}」`); }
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
//       hit 이상이면 화제 — 소식 (예전 주사위의 '맡은 프로그램이 화제가 됐다'를 대신한다). 고정들의 인기는 v342부터 성적과 기대로 (mktEPop — 'v342' 구역)
//       방송한 지 min달이 넘었고 최근 성적이 전체에서 아래 cut개 안이면 폐지, 수명 (life달)이 차면 막을 내린다. 빈자리는 새 프로그램으로
//     사람마다 그해 최고 (n.vy [시상식 해, 점수, 제목]): 프로그램 성적 + 20 + (내 예능 − 고정 평균) × 0.25 + (내 인기 − 고정 평균) / 25 × 1.5 — 내 쪽 yearBest (성적 + 20)와 같은 눈금
//   내 쪽 (video.js): 고정 · 게스트 제안이 지금 방송 중인 실제 프로그램 (제목 · 방송사 · 형식 그대로 — genShow). 고정으로 합류하면 그 프로그램의 성적은 내 반년 성적이 정한다 (mktEMine — 함께 고정인 예능인들에게도 그 성적이 간다)
//     폐지 문턱은 예전 식 + 같은 형식 프로그램 (없으면 전체)의 최근 성적이 평소 (E0)보다 높은 만큼 × c (lo~hi) — 경쟁작이 잘 나갈수록 버티기 어렵다 (v335와 같은 생각: 평소면 예전 그대로)
//     내 프로그램이 폐지 · 종영하면 업계의 그 프로그램도 끝난다. 내가 하차하면 (예능 활동을 그만둠) 프로그램은 업계의 것으로 계속된다
//   연예대상 (mktEAwards — 12월, 한 해 한 번 · s.w.mk.ea): 그해 최고 순서로 대상 1 → 최우수상 1 → 우수상 2 (앞의 수상자는 빼고, 후보는 상마다 다섯 · 우수상은 여섯). 신인 (데뷔 rk달 안이고 신인상을 받은 적 없음 — 내 쪽은 예전 조건: 활동 24달 안)은 신인상만
//     내 쪽은 열쇠 'me:variety' (video.js varAwards — t.vb [점수, 제목]). 업계 수상자: n.aw [해, 상 번호 60~63] · r.aw2 · 인기
const MKE = {
  n: 12, cast: [3, 4], per: 2, life: [12, 48], chk: 6, min: 12, cut: 2, trend: 0.35, wf: 0.1, hit: 55,
  E0: 47, c: 0.4, lo: -5, hi: 5, nom: 5, rk: 24,
  A: [['dae', '대상', 60, 1, 6], ['top', '최우수상', 61, 1, 4], ['exc', '우수상', 62, 2, 3], ['new', '신인상', 63, 1, 3]],
};
function mktELive(s) { return mktVOn(s) && !!(s.w && s.w.mk && s.w.mk.E); }
// 분야 하나를 정원까지 세계의 사람으로 채운다 (mktVFill과 같은 길)
function mktFillF(s, f, y) {
  const F = MKV.fill, need = NPC_F[f].cnt - npcSeatN(s, f);
  if (need <= 0) return;
  const ks = npcWdKs(f), nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name])), C = [];
  if (!ks.length) return;
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by;
    if (r.st !== 3 || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.ps || r.m || !r.sk || !r.sk[ks[0]] || !wPick(s, id) || a < F.age[0] || a > F.age[1] || nm.has(r.n)) continue;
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
// v459: 예능인의 실력도 플레이어의 출연 점수와 같은 비율 (눈금은 예전 그대로 — 예능과 화술이 같으면 그 레벨)
function mktESk(s, n) { const v = n.pi && mktVLv(s, n.pi[0], 'variety'); return v ? (v * TALK_W.v + mktVLv(s, n.pi[0], 'pers') * TALK_W.sh) / (TALK_W.v + TALK_W.sh) : n.sk || 35; }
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
  //   v348: 방송사마다 예능 자리 (data.js DISTRIBUTORS sl.var) — 자리에 견주어 가장 빈 곳에
  const cap = b => { const D = DISTRIBUTORS.find(x => x.n === b); return (D && D.sl && D.sl.var) || 1; }, f = b => bn[b] / cap(b);
  const lo = Math.min(...BROADCASTERS.map(f)), bc = U.pick(BROADCASTERS.filter(b => f(b) === lo));
  const g = U.chance(MKE.trend) && s.trendTV ? s.trendTV.show : U.pick(SHOW_TRENDS), c = mktECast(s, mk, U.int(MKE.cast[0], MKE.cast[1]));
  if (c.length < 2) return null;
  const wr = typeof msPick === 'function' && s.w.ms && s.w.ms.t ? msPick(s, 't', 2) : null;
  mk.eq = (mk.eq || 0) + 1;
  //   v344: 지금 방송 중인 프로그램과 같은 제목은 다시 짓는다 (tvShowTitle의 freshName은 업계 예능 제목을 보지 않는다 — 봇에서 같은 제목 둘이 함께 방송됨)
  let nm = tvShowTitle(g); for (let i = 0; i < 20 && mk.E.some(x => x.n === nm); i++) nm = tvShowTitle(g);
  const e = { id: 'e' + mk.eq, n: nm, bc, g, t0: s.t - (m0 || 0), m: m0 || 0, life: U.int(MKE.life[0], MKE.life[1]), c, wr: wr ? wr.id : 0 };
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
  const L = e.c.map(id => N[id]).filter(Boolean), hit = sc >= MKE.hit, ay = mktEAy(s);
  let ak = 0, ap = 0; for (const n of L) { ak += mktESk(s, n); ap += n.pop || 1; }
  ak /= L.length || 1; ap /= L.length || 1;
  L.forEach((n, i) => {
    const p = Math.round((sc + 20 + (mktESk(s, n) - ak) * 0.25 + ((n.pop || 1) - ap) / 25 * 1.5) * 10) / 10;
    if (!n.vy || n.vy[0] !== ay || p > n.vy[1]) n.vy = [ay, p, e.n];
    //   v342: 인기는 내 인기만큼의 기대보다 잘되면 오르고 못하면 내린다 (MC는 조금 더 — mktEPop)
    mktEPop(s, n, sc, i === 0);
    if (hit) { n.hitT = s.t; n.hitN = e.n; /* v414: 옛 제자 소식 */ }
  });
}
function mktEEnd(s, mk, e, why, N) {
  const i = mk.E.indexOf(e);
  if (i < 0) return;
  mk.E.splice(i, 1);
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
    e.c = e.c.filter(id => N[id] && !N[id].ml /* v461: 입대하면 하차 */);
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
    if (c.k === 'dae') npcNews(s, n, 'hit', `${josa(mktAwFull(c.ci), '을를')} 받았다.`, false, null, 1);
    n.aw = (n.aw || []).concat([[y, c.ci]]); n.pop = U.clamp((n.pop || 1) + D[4], 1, 99);
    if (typeof wcoEv === 'function') wcoEv(s, n.ag, D[4] * WCO.aw, `${mktAwFull(c.ci)} — ${n.n}`); // v345: 소속 회사 평판 (worldco.js)
    if (r) r.aw2 = (r.aw2 || []).concat([[y, c.ci, '']]);
  }
  const d = out.c.find(c => c.k === 'dae'), z = d ? d.n.find(q => q[0] === d.w[0]) : null;
  mk.YE = mk.YE || {};
  mk.YE[y] = z ? z[1] : '';
  mk.ea = out;
  //   v342: 예능인의 시기를 그해 성적 (n.vy — 그해 가장 좋았던 반년)으로. 이달 반년 점검이 n.vy를 다음 해 것으로 덮기 전에 (mktEMonth) · 한 해 한 번 (mk.pe)
  if (mk.p1 != null && s.t - mk.p1 >= MKP2.minM && mk.pe !== y) { mk.pe = y; try { mktPh2Run(s, npcList(s, 'variety'), n => n.vy && n.vy[0] === y ? Math.pow(2, (n.vy[1] - MKP2.ent.base) / MKP2.ent.step) * MKP2.ent.mul : 0); } catch (e) { console.warn('예능인 시기 판정을 건너뛴다', e); } }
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
//     처음 플랫폼 1위에 오르면 소식 (예전 주사위의 히트). 인기는 v342부터 독자 · 순위와 기대로 (mktWPop — 'v342' 구역). 작가는 주사위를 타지 않는다 (mktVField)
//   내 순위 (webnovel.js wbRank): 같은 플랫폼에서 지금 연재 중인 실제 작품들 사이의 자리. show위까지 보여 주고 그 아래는 'show위 밖'. 그 플랫폼의 실제 연재작이 thin편이 안 되면 예전 눈금 그대로 (mktWThick)
//     등급 점수는 예전에 10위 안 (독자가 1위 눈금의 10분의 1)이면 쌓였다 — 이제 gate위 안 (잰 값: 실제 판의 1위 독자 ≈ 예전 1위 눈금, 3위 ≈ 예전 5위, 웹툰 5위 · 웹소설 4위 ≈ 예전 10위. 세계-설계.md 12장 v339)
//     big · mid는 섞은 값 (세모꼴 분포)에서 세 플랫폼의 작품 수가 비슷해지는 자리
const MKS = { F: ['webtoon', 'webnovel'], mix: 0.5, big: 0.42, mid: 0.61, gap: 0.4, trend: 0.3, gate: { webtoon: 5, webnovel: 4 }, show: 10, thin: 6, chk: 6, keep: 4 };
function mktWLive(s) { return mktVOn(s) && !!(s.w && s.w.mk && s.w.mk.wp); }
function mktWSk(s, n) { const r = n.pi && s.w.P[n.pi[0]], ks = npcWdKs(n.f), v = r && r.sk && ks.length && r.sk[ks[0]] ? npcWdLv(r, ks, n.f, s) : 0; return v || n.sk || 35; }
function mktWPlatN(f, p) { const x = wbPlatOf(f, p); return x ? x.n : ''; }
function mktWTarget(s, n, ws) {
  const a = 0.8 * mktWSk(s, n) + (n.f === 'webtoon' ? 13 : 8) + ws.lk + (n.pop || 1) / 25 + ws.p * 2 + (s.trendTV && ws.g === s.trendTV.web ? 3 : 0) + (n.ag ? wcoRsA(s, n.ag, 'wt') : 0) /* v484: 제작 도구 */;
  return Math.min(8e6, Math.pow(10, (a + WB_REACH) / 16));
}
function mktWStart(s, n, L, mid) {
  const v = ((n.pop || 1) + mktWSk(s, n)) / 2, fr = L.filter(x => x !== n && ((x.pop || 1) + mktWSk(s, x)) / 2 > v).length / Math.max(1, L.length - 1) * (1 - MKS.mix) + U.fl(0, 1) * MKS.mix + (pvV(n, 'p') === 'up' ? -1 : pvV(n, 'p') === 'ft' ? 1 : 0) * PV.wr.p[0];
  //   v397: CP사의 방침 (policy.js) — 장르: 유행을 더 자주 · 지난 완결작의 장르 · 그 장르는 빼고. 방침이 없으면 예전 그대로
  const pg = pvV(n, 'g'), g0 = ((n.wd || [])[(n.wd || []).length - 1] || [])[5], tw = s.trendTV && s.trendTV.web, W = WB[n.f];
  const g = pg === 'sm' && g0 && U.chance(PV.wr.sm) ? g0 : !(pg === 'nw' && tw === g0) && U.chance(pg === 'td' ? PV.wr.td : pg === 'nw' ? PV.wr.nw : MKS.trend) && tw ? tw : U.pick(pg === 'nw' && g0 ? ANIME_TRENDS.filter(x => x !== g0) : ANIME_TRENDS);
  //   지금 연재 중인 다른 작품과 같은 제목은 피한다 (freshName은 지난 작품만 본다 — 봇 v339: 「수호신 퇴마록」이 둘)
  const on = new Set(L.map(x => x.ws && x.ws.n).filter(Boolean));
  const ws = { n: freshName(() => { let t = animeTitle(g); for (let i = 0; i < 20 && on.has(t); i++) t = animeTitle(g); return t; }), g, p: fr < MKS.big ? 3 : fr < MKS.mid ? 2 : 1, m: 0, len: U.int(W.len[0], W.len[1]), rd: 0, pk: 0, lk: Math.round(U.normal(0, 6) * 10) / 10 };
  //   이미 이름 있는 작가의 새 연재는 독자를 안고 시작한다. 처음 채울 때 (mid)는 연재 도중인 것으로
  if (mid) ws.m = U.int(0, ws.len - 1);
  const pt = PV.wr[pvV(n, 'tm')], pp = pvV(n, 'p'), pm = mid ? 1 : (pt ? pt[1] : 1) * (pp === 'up' ? 1 - PV.wr.p[1] : pp === 'ft' ? 1 + PV.wr.p[1] : 1); // v397: 준비한 만큼 · 연재처에 맞는 만큼 첫 독자
  ws.rd = ws.pk = Math.round(mktWTarget(s, n, ws) * Math.min(1, U.fl(0.15, 0.35) + ws.m * 0.08) * pm);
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
// v498: 연재하는 달마다 작가의 특기 (웹툰 그림 · 극본, 웹소설 극본)가 스태프 · 버튜버와 같은 연습량만큼 는다. 휴재 중이거나 연재작이 없는 달은 아니다. 특기 기록이 없는 처음 세계의 작가는 업계 실력 (n.sk) 그대로
function mktWTrain(s, n) {
  const r = n.pi && s.w.P[n.pi[0]]; if (!r || !r.sk || !r.tl || r.st === 2) return;
  const p = { tal: wTalR(s, r), by: r.by }, x = s.people[r.id], ks = npcWdKs(n.f); if (!ks.length || !r.sk[ks[0]] || x && (x.alive === false || x.co)) return;
  for (const k of ks) { const v = r.sk[k]; if (!v) continue; wGrow(s, v, k, CO_ST_GROW, 1, p); const a = x && x.sk && x.sk[k]; if (a) { a.lv = Math.max(a.lv, v[0]); a.best = Math.max(a.best || 0, a.lv); a.pot = Math.max(a.pot || 0, a.lv); } }
  n.sk = Math.round(U.clamp(npcWdLv(r, ks, n.f, s), 1, 100));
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
        if (n.ph === 'rest' || !(first || U.chance((PV.wr[pvV(n, 'tm')] || [MKS.gap])[0]))) continue; // v397: 바로 연재 · 쉬며 준비
        mktWStart(s, n, L, first);
        continue;
      }
      if (first) continue;
      if (n.ph === 'rest') { ws.rd = Math.round(ws.rd * 0.97); continue; }
      ws.m++; mktWTrain(s, n); // v498
      const tg = mktWTarget(s, n, ws);
      if (ws.rd < tg) ws.rd += Math.round((tg - ws.rd) * U.fl(0.06, 0.14) + U.int(5, 40));
      else ws.rd = Math.round(ws.rd * U.fl(0.97, 1));
      ws.pk = Math.max(ws.pk, ws.rd);
      //   v347: 그달 연재 수입의 소속 CP사 몫 (worldco.js wcoCp)
      if (typeof wcoCp === 'function') wcoCp(s, n, ws);
      const r = mktWBoard(s, f, ws.p).findIndex(x => x.k === n.id) + 1;
      //   v342: 그해 성적 (연재한 달 가운데 가장 좋았던 달 — 완결한 뒤 12월을 맞아도 남는다)
      mktWRec(n, y, ws, r);
      if (r === 1 && !ws.top) {
        ws.top = 1; n.hitT = s.t;
        mktWPop(s, n, ws, r, true);
        //   v346: 소속 CP사의 평판 (플랫폼이 클수록 — worldco.js WCO.ev.w1)
        if (typeof wcoEv === 'function' && n.ag && n.ag !== '소속 없음') wcoEv(s, wcoKeyOf(n.ag), WCO.ev.w1[ws.p] || 0, `${mktWPlatN(f, ws.p)} 1위 — 「${ws.n}」 (${n.n})`);
        npcNews(s, n, 'hit', `연재작 ${josa(`「${ws.n}」`, '이가')} ${mktWPlatN(f, ws.p)} 1위에 올랐다.`, true);
      } else if (ws.m % MKS.chk === 0) mktWPop(s, n, ws, r, false);
      if (ws.m >= ws.len) {
        n.wn = Math.max(n.wn || 0, (n.wd || []).length) + 1; /* v470: 지금까지 완결한 작품 수 */ n.wd = (n.wd || []).concat([[y, ws.n, ws.pk, ws.p, ws.top ? 1 : 0, ws.g]]).slice(-MKS.keep);
        delete n.ws;
      }
    }
  }
}
// 작가 카드 줄 (search.js): 연재 중 · 대표작
function mktWRows(s, n) {
  const R = [], ws = n.ws;
  if (ws) R.push([n.ph === 'rest' ? '연재 중 (휴재)' : '연재 중', `${mktWPlatN(n.f, ws.p)} 「${ws.n}」 · ${ws.g} · 독자 ${fmtFans(ws.rd)} · ${mktWBoard(s, n.f, ws.p).findIndex(x => x.k === n.id) + 1}위`]);
  if ((n.wd || []).length) R.push(['대표작', n.wd.slice().reverse().map(w => `「${w[1]}」 (${w[0]} 완결 · 독자 ${fmtFans(w[2])}${w[4] ? ' · 1위' : ''})`).join(' / ')]);
  //   v352: 판권 (worldco.js — 업계 작품의 원작 · 게임 판권, 최근 것부터 넷)
  if ((n.ip || []).length) R.push(['판권', n.ip.slice(-4).reverse().map(e => `「${e[1]}」 ${e[2] === 'game' ? '게임' : MKV.K[e[2]] ? MKV.K[e[2]].n : e[2]} (${e[0]})`).join(' · ')]);
  return R;
}
// ───── v340 (14-6): 구독자 · 버튜버 합방 ─────
// 사용자 (2026-12-12 기획서 기획-v340.md): 소속사 버튜버와 세계의 개인 크리에이터가 실제 구독자를 갖고 해마다 자란다. 합방 상대 · 구독자 순위가 그 사람들
//   r.sb: 세계 기록의 구독자 (소속사 명단 s.w.vr · 개인 크리에이터 s.w.yc). 진짜 사람이 되면 그 사람의 x.vi.subs · x.yt.subs가 먼저 (mktBSubs — 읽는 곳은 여기 하나)
//   난수는 사람 · 해마다 따로 정한 것 (mktBRnd — 세계의 한 해(npcSeeded)의 난수 차례를 밀지 않게)
//   개인 크리에이터 r.yc = [0 스트리머 · 1 개인세 버튜버, 분야, 채널, 시작한 해, MCN id 또는 0]. 시장은 세계 기록 그대로 (r.m — 한국 · 'jp' · 'us')
//     채널을 접으면 r.ych에 [시작한 해, 끝난 해, 종류, 채널, 구독자]. 소속사 버튜버가 졸업하면 r.vh 여섯째 칸에 구독자
//   q: 시장마다 [스트리머, 개인세 버튜버] 정원 (세계에 이미 있는 사람만 — 모자라면 지어내지 않고 해마다 채운다). pool: 한 번에 남은 후보의 몇 몫까지
//   vcap · ycap: 개인세 버튜버 · 스트리머 상한 (기업세 한국 300만 · 일본 600만보다 낮게 — vidol.js VI_CAP). mul: 시장 크기 (video.js YT_TGT)
//   out: 채널을 접는 몫 [보통, 스트리머 40살 넘음, 버튜버 34살 넘음, 3년 넘게 1,000명 아래]. grpM: 합방 인원(상대 수)마다 한 사람 몫
const MKB = { q: { kr: [90, 30], jp: [15, 5], us: [20, 0] }, pool: 0.3, vcap: { kr: 225e4, jp: 375e4, us: 375e4 }, ycap: 2e7, mul: { kr: 1, jp: 1.4, us: 2 }, out: [0.04, 0.25, 0.2, 0.3], grpM: [0, 1, 0.72, 0.58] };
function mktBRnd(s, id, y) { return seedRnd(idSeed(s.w.id + ':sb:' + id + ':' + y)); }
// 사람마다 정해진 방송 운 (평균 0 · 표준편차 4 — 예전 viMakeNpc가 선배를 만날 때마다 새로 뽑던 U.normal(0, 4)를 사람마다 하나로)
function mktBLuck(s, id) { const R = mktBRnd(s, id, 'l'), u = Math.max(1e-9, R()), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * 4; }
function mktBMk(r) { return r && (r.m === 'jp' || r.m === 'us') ? r.m : 'kr'; }
function mktBP(s, r) { const P = { sk: {}, tal: r.tl ? wTalR(s, r) : {} }; for (const k in r.sk || {}) P.sk[k] = { lv: r.sk[k][0] }; for (const k of TALENT_IDS) if (P.tal[k] == null) P.tal[k] = 45; return P; }
// 소속사 버튜버의 방송 매력 (vidol.js viMakeNpc와 같은 식). 3D는 목표를 셀 때 한 번만 (예전에는 선배의 매력에도 넣고 viMateMonth가 또 더했다)
function mktBAp(s, r, ag) { const C = VI_CORP, k = ag.tier || 1; return vrSk(r) * 0.8 + C.edit + VI_AV[k] * C.av + k * C.tier + ((r.tl ? wTalR(s, r).star : 45) - 50) * 0.3 + mktBLuck(s, r.id) + wcoRsA(s, 'ag:' + ag.id, 'av') /* v483: 아바타 기술 */; }
function mktBVrTg(s, r, ag, sb) { return viTarget(mktBAp(s, r, ag) + (sb >= VI_3D[ag.tier || 1] ? VI_CORP.d3 : 0), ag.mkt === 'jp'); }
// 개인 크리에이터의 매력 (video.js ytAppeal과 같은 눈금 — 분야 특기 · 편집 · 끈기 · 스타성, 버튜버는 Live2D 아바타, MCN이 돕는 몫)
function mktBCrAp(s, r) {
  const c = r.yc, P = mktBP(s, r), vt = c[0] === 1, mt = c[4] && AG[c[4]] ? mcnTierOf(s, c[4]) : 0;
  return ytCatAvg(s, c[1], P) * 0.95 + talB(P.tal.grit, false) + (vt ? 2 * 5 : 0) + (P.tal.star - 50) * 0.3 + (MCN_HELP.grow[mt] || 0) + mktBLuck(s, r.id);
}
function mktBCrTg(s, r) { const vt = r.yc[0] === 1, mk = mktBMk(r); return Math.min(vt ? MKB.vcap[mk] : MKB.ycap, Math.pow(10, (mktBCrAp(s, r) + YT_REACH) / 16) * MKB.mul[mk]); }
// 한 해: 목표 쪽으로 (달마다 남은 거리의 2~6% × 1.6이 열두 달 쌓인 만큼 — 40~65%), 목표보다 많으면 조금 빠진다. 버튜버는 36살부터 줄어든다 (vtAgeFade 열두 달)
function mktBStep(s, id, sb, tg, a, vt, y, gm) { // v397: gm MCN의 방침이 느는 구독자에 주는 배수 (지난 열두 달 평균)
  const R = mktBRnd(s, id, y);
  let v = sb < tg ? sb + Math.min(tg - sb, (tg - sb) * (0.4 + 0.25 * R()) * (gm || 1)) + 20 + 200 * R() : sb * (0.94 + 0.06 * R());
  if (vt && a > 36) v *= Math.pow(vtAgeFade(a), 12);
  return Math.max(0, Math.round(v));
}
// 처음 값 (명단 · 크리에이터를 처음 채울 때 · 예전 저장): 활동한 햇수만큼 (막 시작했으면 작게)
function mktBSeedSb(s, id, tg, yrs) { const R = mktBRnd(s, id, 's'); return Math.round(tg * U.clamp(0.3 + Math.max(0, yrs) * 0.2, 0.3, 1) * (0.5 + 0.5 * R())); }
function mktBEnsureSb(s, r) {
  const y = calY(s);
  if (r.va && AG[r.va]) r.sb = mktBSeedSb(s, r.id, mktBVrTg(s, r, AG[r.va], 0), y - (r.vy != null ? r.vy : y));
  else if (r.yc) r.sb = mktBSeedSb(s, r.id, mktBCrTg(s, r), y - r.yc[3]);
  return r.sb || 0;
}
// 막 데뷔한 소속사 버튜버의 첫 구독자 (vidol.js viDebut의 동기와 같게 — 회사 크기 × 2,500)
function mktBNewSb(s, r, ag) { const R = mktBRnd(s, r.id, 'd' + (r.vy || 0)); return Math.round((ag.tier || 1) * 2500 * (0.7 + 0.6 * R()) * Math.pow(10, wcoRsA(s, 'ag:' + ag.id, 'av') / 16) /* v483: 아바타 기술 (company.js coVDebut과 같게) */); }
// 구독자 읽기 (한 곳): 나 → 진짜 사람 (버츄얼 아이돌 · 내 회사 버튜버 · 크리에이터) → 세계 기록
function mktBSubs(s, id) {
  if (id === s.me) { const v = s.tracks.vidol, y = s.tracks.youtube; return v && v.st === 'active' ? v.subs || 0 : y && y.st === 'active' ? y.subs || 0 : 0; }
  //   v341: 업계 버튜버는 세계 기록이 먼저 (전 주인공의 진짜 사람 구독자는 넘길 때 값에 멈춰 있다)
  const nv = mktBNpcOf(s, id);
  if (nv && nv.bs && s.w.P[id].sb != null) return s.w.P[id].sb;
  const x = s.people[id], r = wOn(s) ? s.w.P[id] : null;
  if (x) {
    if (x.vi && !x.vi.gone && (!r || !r.yc)) return x.vi.subs || 0;
    if (x.co && x.co.kind === 'vt' && x.co.subs != null) return x.co.subs;
    if (x.yt && !x.yt.gone) return x.yt.subs || 0;
  }
  if (!r || !(r.va || r.yc)) return r && r.sb ? r.sb : 0;
  return r.sb != null ? r.sb : mktBEnsureSb(s, r);
}
// 소속사 명단 사람의 한 해 (npc.js vrYear — 졸업하지 않은 사람). 내가 데뷔해 있는 동안 내 선배 · 동기는 달마다 자라니 (vidol.js viMateMonth) 그 값을 적기만 한다
//   그 밖의 진짜 사람 (만난 다른 소속사 버튜버 · 내가 그만둔 뒤의 선배)은 세계 기록과 같이 자란다 (조언자 검토: 진짜 사람이 되면 구독자가 멈췄다)
function mktBVrYear(s, r, ag, y) {
  const x = s.people[r.id], live = !!(x && x.vi && x.vi.ag === r.va && !x.vi.gone), t = typeof viOn === 'function' && viOn(s) && viT(s).st === 'active' ? viT(s) : null;
  //   내 동기 · 아는 선배: 구독자는 달마다 함께 자란 값을 세계 기록에 적고, 방송 매력은 자란 실력대로 다시 센다 (켄고 검수: 만난 해의 매력에 멈췄다)
  if (live && t && ((t.mates || []).includes(x.id) || (t.seniors || []).includes(x.id))) { r.sb = Math.round(x.vi.subs || 0); x.vi.ap = mktBAp(s, r, ag); return; }
  if (r.sb == null) mktBEnsureSb(s, r);
  { const b = r.sb; r.sb = vuYtY(b, mktBStep(s, r.id, b, mktBVrTg(s, r, ag, b), y - r.by, true, y), vuOm(s, r, 'yt'), ag); } // v398: 단체곡이 없는 반기의 유튜브
  if (live) { x.vi.subs = r.sb; x.vi.ap = mktBAp(s, r, ag); if (r.sb >= VI_3D[ag.tier || 1]) x.vi.d3 = true; }
}
// 개인 크리에이터: MCN에 들어가고 더 큰 MCN으로 옮긴다 (한국 — MCN 가입 문턱 min). 없으면 해마다 30%, 있으면 8%가 움직인다
//   v353: 들어갈 수 있는 MCN 모두에서 크기 무게 (MKT_MCNW — 큰 곳을 더 자주)로 고른다 (예전엔 들어갈 수 있는 가장 큰 크기만 — 소형 · 중형 MCN에는 작은 채널만 남아 수입이 거의 없었다. 잼: 기획-v353.md). 옮기는 것은 더 큰 크기로만. 첫 어림 — 14-11에서 맞춤
const MKT_MCNW = [0, 1, 1.6, 2.4], MKT_MCNJ = [0.6, 0.08]; // v496: 한 해에 가입할 확률 (예전 0.3) · 더 큰 곳으로 옮길 확률
function mktBMcnMove(s, r, R) {
  if (mktBMk(r) !== 'kr' || typeof mcnAgencies !== 'function') return;
  const sb = r.sb || 0, cur = r.yc[4] && AG[r.yc[4]] ? AG[r.yc[4]] : null, C = mcnAgencies().filter(a => sb >= (a.min || 0) && (!cur || a.tier > cur.tier));
  if (!C.length || R() >= (cur ? MKT_MCNJ[1] * U.clamp(1 - 0.01 * ((r.plc && r.plc.tr) || 0), 0.7, 1.3) : MKT_MCNJ[0])) return; // v397: 회사와의 사이
  //   v351: 운영 성향 (큰 채널 · 작은 채널) · 헤드헌터 설득력 · 평판으로 (worldco.js wcoAgW — 구독자 1만이면 인기 30 · 30만이면 50으로 본다)
  const W = C.map(a => MKT_MCNW[a.tier] * (typeof wcoAgW === 'function' ? wcoAgW(s, a, { pop: 30 + 20 * U.clamp((Math.log10(Math.max(1, sb)) - 4) / 1.5, 0, 1) }) : 1) * pvMcW(s.w.C && s.w.C['ag:' + a.id], sb)); // v397: 영입 방향
  let u = R() * W.reduce((p, x) => p + x, 0), i = 0;
  while (i < C.length - 1 && (u -= W[i]) >= 0) i++;
  const a = C[i];
  if (r.yc[4] !== a.id) { delete r.ed; delete r.eu; } /* v405: 지난 회사의 편집자 */ r.yc[4] = a.id; delete r.kx; /* v475: 회사와 계약하면 보통 자리 */
  if (typeof wcoAc === 'function') wcoAc(s, 'ag:' + a.id, 0);
  const x = s.people[r.id];
  if (x && x.yt && !x.yt.gone && x.yt.mcn !== 'me') x.yt.mcn = a.id;
}
// 일본 · 영어권 크리에이터의 채널 이름 (그 사람 이름으로)
function mktBFgnCh(r) { const g = String(r.n || '').split(' ').pop() || r.n; return `${g} ${['TV', 'Ch.', 'Live', 'Plays'][hashN(r.id) % 4]}`; }
// 정원을 채운다: 일 없는 세계 사람 (꿈을 접은 · 은퇴한 사람, 18~40살 · 버튜버 34살까지 — npc.js WC) 가운데 방송 특기가 있는 사람. 특기가 높은 쪽 절반에서
//   남은 후보의 MKB.pool 몫까지만 (다른 일이 쓸 사람을 마르게 하지 않게). 세계가 막 생긴 두 해는 이미 활동하던 채널로 (시작한 해를 앞으로 · 구독자도 그만큼)
function mktBFill(s, y) {
  const w = s.w, L = w.yc = w.yc || [], have = {}, need = [];
  for (const id of L) { const r = w.P[id]; if (r && r.yc && !r.kx /* v475: 스스로 연 자녀는 정원 밖 */) { const k = mktBMk(r) + r.yc[0]; have[k] = (have[k] || 0) + 1; } }
  for (const mk in MKB.q) MKB.q[mk].forEach((n, m) => { if ((have[mk + m] || 0) < n) need.push([mk, m, n - (have[mk + m] || 0)]); });
  if (!need.length || typeof YT_SK === 'undefined') return 0; const est0 = y - (w.y0 || y) <= 2; // 세계가 막 생겼을 때는 이미 활동하던 채널로 채운다
  const C = {}, KS = [false, true].map(vt => new Set([].concat(...ytCats(vt).map(c => YT_SK[c] || []))));
  for (const id in w.P) {
    const r = w.P[id];
    if (!(r.st === 1 || r.st === 3) || r.yc || r.va || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.ps || r.vc || !r.sk || !r.tl || !wPick(s, id, r, 'cr') || kidOwnId(s, id) && (est0 || y - r.by < 19) /* v470 */) continue;
    const a = y - r.by, mk = r.m || 'kr';
    if (a < WC.a[0] || a > WC.a[1] || !MKB.q[mk]) continue;
    for (const m of [0, 1]) {
      if (!MKB.q[mk][m] || m && a > WC.av) continue;
      let b = 0; for (const k in r.sk) if (KS[m].has(k)) b = Math.max(b, r.sk[k][0]);
      if (b > 0) (C[mk + m] = C[mk + m] || []).push([r, b]);
    }
  }
  const est = y - (w.y0 || y) <= 2;
  let n = 0;
  for (const [mk, m, k] of need) {
    const A = (C[mk + m] || []).filter(c => !c[0].yc).sort((p, q) => q[1] - p[1]), add = Math.min(k, Math.floor(A.length * MKB.pool)), top = A.slice(0, Math.max(add, Math.ceil(A.length / 2)));
    for (let i = 0; i < add && top.length; i++) { wCrAdd(s, top.splice(U.int(0, top.length - 1), 1)[0][0], m, y, est); n++; }
  }
  return n;
}
// 개인 채널과 내 MCN에 소속된 채널이 같은 방식으로 연습한다.
function mktBCrTrain(s, r, x) {
  const ks = new Set((YT_SK[r.yc[1]] || []).concat('variety', 'edit')), p = { tal: wTalR(s, r), by: r.by };
  for (const k of ks) if (r.sk && r.sk[k]) for (let i = 0; i < 12; i++) wGrow(s, r.sk[k], k, CO_ST_GROW, 1, p);
  persW(s, r, CO_ST_GROW, 1, p, 12); // v458: 방송 일
  if (x && r.sk) wRealSk(s, x, r);
}
// 세계의 한 해 (npc.js wYear — 세계 번호 · 그해로 정한 난수 안, 자리 정리 wPosYear 뒤): 개인 크리에이터가 자라고 · 채널을 접고 · MCN을 옮기고, 빈 정원을 채운다
//   내 회사에 속한 채널의 구독자는 회사에서 관리한다 (company.js coMcnMonth).
function mktBYear(s, y) {
  if (!wOn(s) || typeof YT_SK === 'undefined') return;
  const w = s.w, L = w.yc = w.yc || [];
  for (const id of L.slice()) {
    const r = w.P[id];
    if (!r || !r.yc) { const i = L.indexOf(id); if (i >= 0) L.splice(i, 1); continue; }
    if (r.st === 2) { wCrEnd(s, r, y, 'die'); continue; }
    const x = s.people[id];
    if (x && x.alive === false) continue;
    // 내 MCN에서도 특기는 자란다. 계약 중 구독자와 이적은 회사에서만 처리한다.
    if (x && x.co) {
      delete r.pac; delete r.edm; delete r.ed; delete r.eu; // v397: 업계 MCN에서 쌓은 방침 몫은 끝났다 · v405: 편집도
      if (x.co.kind === 'cr') mktBCrTrain(s, r, x);
      if (x.yt && x.yt.subs != null) r.sb = Math.round(x.yt.subs);
      continue;
    }
    const vt = r.yc[0] === 1, a = y - r.by, R = mktBRnd(s, id, 'o' + y);
    if (milOn(s, id, r)) { if (r.sb != null) { r.sb = Math.round(r.sb * (MKB2.rest[0] + (MKB2.rest[1] - MKB2.rest[0]) * R())); if (x && x.yt && !x.yt.gone) x.yt.subs = r.sb; } continue; } // v461: 군 복무 중 — 채널을 쉰다 (업계 버튜버의 쉬는 해와 같게)
    let po = MKB.out[0];
    if (!vt && a > 40) po = MKB.out[1];
    if (vt && a > WC.av) po = MKB.out[2];
    if (y - r.yc[3] >= 3 && (r.sb || 0) < 1000) po = Math.max(po, MKB.out[3]);
    if (R() < po) { wCrEnd(s, r, y, 'out'); continue; }
    //   방송 특기 · 편집이 자란다 (소속사 버튜버와 같은 빠르기 — vrYear). 진짜 사람도 자란 값 그대로
    mktBCrTrain(s, r, x);
    if (r.sb == null) mktBEnsureSb(s, r);
    //   v397 (policy.js) · v405: 편집 몫만큼 목표가 높다 (edteam.js edTg). 플레이어가 편집을 맡은 달 (r.edm)은 이미 달마다 자랐다
    const pm = Math.min(12, r.edm || 0), [gm, sh, ed] = pvYearCr(r, pm), b0 = r.sb; delete r.edm; r.sb = mktBStep(s, id, b0, edTg(r, mktBCrTg(s, r), ed), a, vt, y, gm * (r.yc[4] ? wcoRsM(s, 'ag:' + r.yc[4], 'br') : 1) /* v483: 방송 장비 */); if (pm) { r.sb = Math.round(b0 + (r.sb - b0) * (12 - pm) / 12); edJump(s, id, b0, r.sb); }
    if (x && x.yt && !x.yt.gone) { x.yt.subs = r.sb; x.yt.peak = Math.max(x.yt.peak || 0, r.sb); }
    pvPairYear(s, r, sh, R); // v397: 합방 기획 — 같은 MCN의 실제 한 사람과
    mktBMcnMove(s, r, R);
  }
  mktBFill(s, y);
  //   v341: 업계 버튜버 (자라기 · 시기)
  mktBNpcYear(s, y);
}
// 순위 (사람 목록 — 많은 순, 같으면 내가 앞): 실제 구독자를 가진 사람만 (소속사 명단 · 개인 크리에이터 · 나 · 내 동기 · 내 회사 버튜버 · 크리에이터)
//   scope 'vt' 버튜버만 · 'all' 스트리머까지. mk 시장 ('kr' · 'jp' · 'us'). v341: 업계 버튜버 (s.npc.L)도 — 구독자를 가진 뒤 (mktBNpcLive)
//   줄: { id, n 이름, sub 작은 글자, sb 구독자, vt, me (나) }
function mktBBoard(s, scope, mk) {
  const L = [], seen = new Set(), add = o => { if (seen.has(o.id)) return; seen.add(o.id); L.push(o); };
  const v = s.tracks.vidol, y = s.tracks.youtube, vOn = !!(v && v.st === 'active' && (v.jp ? 'jp' : 'kr') === mk);
  if (vOn) add({ id: s.me, me: 1, vt: 1, n: v.ch, sub: `${v.corpN} ${v.gen}기`, sb: v.subs || 0 });
  if (y && y.st === 'active' && ytMk(y) === mk && (scope === 'all' || y.mode === 'vt')) add({ id: s.me, me: 1, vt: y.mode === 'vt' ? 1 : 0, n: y.ch, sub: y.mode === 'vt' ? '개인세 버튜버' : '스트리머', sb: y.subs || 0 });
  if (wOn(s)) {
    for (const ag of vtAgencies()) if ((ag.mkt || 'kr') === mk) for (const r of vrL(s, ag)) { const x = s.people[r.id]; if (!(x && x.alive === false)) add({ id: r.id, vt: 1, n: r.vn, sub: `${ag.n} ${r.vg}기`, sb: mktBSubs(s, r.id) }); }
    for (const id of s.w.yc || []) {
      const r = s.w.P[id];
      if (!r || !r.yc || mktBMk(r) !== mk || scope === 'vt' && r.yc[0] !== 1) continue;
      const x = s.people[id];
      if (!(x && (x.alive === false || x.yt && x.yt.mcn === 'me'))) add({ id, vt: r.yc[0], n: r.yc[2], sub: mktBSoloSub(r.yc[0] === 1, r.yc[4]), sb: mktBSubs(s, id) });
    }
    //   v341: 업계 버튜버 (한국)
    if (mk === 'kr' && mktBNpcLive(s)) for (const n of npcList(s, 'vtuber')) { const r = mktBNpcR(s, n), x = r && s.people[r.id]; if (r && n.bs && r.sb != null && !(x && x.alive === false)) add({ id: r.id, vt: 1, n: n.n, sub: n.ag && n.ag !== '소속 없음' ? n.ag : '개인세 버튜버', sb: r.sb }); }
  }
  if (vOn) for (const x of viMates(s, v)) add({ id: x.id, vt: 1, n: viName(x), sub: `${v.corpN} ${v.gen}기`, sb: x.vi.subs || 0 });
  if (mk === 'kr' && typeof coOn === 'function' && coOn(s)) {
    const t = coT(s);
    for (const g of t.groups || []) if (g.kind === 'vt' && g.debuted) for (const x of coP(s, g.members)) add({ id: x.id, vt: 1, n: coVName(x), sub: `${t.name} · ${g.name}`, sb: x.co.subs || 0 });
    for (const x of coCrs(s)) if (x.yt && (scope === 'all' || x.yt.mode === 'vt')) add({ id: x.id, vt: x.yt.mode === 'vt' ? 1 : 0, n: x.yt.ch, sub: `${x.yt.mode === 'vt' ? '개인세 버튜버' : '스트리머'} · ${t.name}`, sb: x.yt.subs || 0 });
  }
  return L.sort((a, b) => b.sb - a.sb || (b.me || 0) - (a.me || 0));
}
function mktBRank(s, scope, mk, id) { return mktBBoard(s, scope, mk).findIndex(x => x.id === (id == null ? s.me : id)) + 1; }
// 직업 창의 순위 줄: 1~3위 (내가 4위 밖이면 '… N위 「내 채널」 (나)') — 웹툰 플랫폼 순위 줄 (mktWTopLine)과 같은 꼴
function mktBTopLine(s, scope, mk) {
  const B = mktBBoard(s, scope, mk), i = B.findIndex(x => x.me), one = (x, j) => `${j + 1}위 「${x.n}」${x.me ? ' (나)' : ''}`;
  const L = B.slice(0, 3).map(one);
  if (i >= 3) L.push((i > 3 ? '… ' : '') + one(B[i], i));
  return L.join(' · ');
}
// 한 달 (mktProdMonth가 부른다): 처음 한 번 — 소속사 명단 · 개인 크리에이터를 채운다
//   예전 저장: 없앤 'MCN 합작 영상' (mcn.js)의 자국 — 매달 알아서 지원 · 쿨다운 — 도 지운다 (남아 있어도 읽는 곳이 없다). 소속사 사이 · 지침은 빠진 것만 채운다
function mktBMonth(s, mk) {
  if (!wOn(s)) return;
  if (!mk.bp) { mk.bp = 1; if (typeof vrEnsure === 'function') vrEnsure(s); s.w.yc = s.w.yc || []; mktBFill(s, calY(s)); if (s.actAuto) delete s.actAuto.mcn_collab; if (s.cd) delete s.cd.mcnCo; }
  //   v341: 업계 버튜버의 구독자 (처음 · 새로 들어온 사람)
  mktBNpcEnsure(s, mk);
  mktBCoInit(s);
}
// ── 버튜버 소속사 사이 (우호 · 보통 · 불화)와 회사 지침 (v340 2단계) ──
//   s.w.vrRel { 'a|b' (이름 차례): 1 우호 · 0 보통 · -1 불화 } — 같은 시장의 소속사끼리. s.w.vrPol { 소속사 id: 'open' 자유방임형 · 'corp' 사내 중심형 · 'plan' 기획 주도형 }
//   처음 한 번 세계 번호로 정한다 (문을 닫고 새로 생긴 소속사는 다시 — npc.js vrAgGone이 지운다)
const MKB_POL = { open: '자유방임형', corp: '사내 중심형', plan: '기획 주도형' }, MKB_POLW = { 1: { open: 70, corp: 30, plan: 0 }, 2: { open: 30, corp: 45, plan: 25 }, 3: { open: 15, corp: 35, plan: 50 } };
const MKB_PLAN = ['게임 대회 합방', '합동 노래방 특집', '합동 토크쇼', '3D 합동 특집'];
function mktBRelK(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
function mktBCoInit(s) {
  const w = s.w, A = typeof vtAgencies === 'function' ? vtAgencies() : [];
  w.vrRel = w.vrRel || {}; w.vrPol = w.vrPol || {};
  if (A.every(a => w.vrPol[a.id]) && A.every(a => A.every(b => a === b || (a.mkt || 'kr') !== (b.mkt || 'kr') || mktBRelK(a.id, b.id) in w.vrRel))) return;
  npcSeeded(w.id + ':vrel:' + calY(s), () => {
    for (const ag of A) if (!w.vrPol[ag.id]) { const W = MKB_POLW[ag.tier || 1] || MKB_POLW[1]; w.vrPol[ag.id] = U.wpick(['open', 'corp', 'plan'], p => W[p]); }
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const a = A[i], b = A[j], k = mktBRelK(a.id, b.id);
      if ((a.mkt || 'kr') !== (b.mkt || 'kr') || k in w.vrRel) continue;
      const r = Math.random(), bad = a.tier === 3 && b.tier === 3 ? 0.28 : 0.18;
      w.vrRel[k] = r < 0.18 ? 1 : r < 0.18 + bad ? -1 : 0;
    }
  });
}
function mktBCoRel(s, a, b) { if (!a || !b) return 0; if (a === b) return 2; return ((s.w && s.w.vrRel) || {})[mktBRelK(a, b)] || 0; }
function mktBCoPol(s, a) { return ((s.w && s.w.vrPol) || {})[a] || 'open'; }
// ── 합방에 나오는 사람 (한 사람): { id, x 진짜 사람 (아직 안 만났으면 없음), r 세계 기록, ag 소속사 (없으면 개인 방송인 — solo), n 이름, sub 작은 글자, sb 구독자, mk 시장, vt 버튜버 } ──
function mktBSideMe(s) {
  const v = s.tracks.vidol, y = s.tracks.youtube;
  if (v && v.st === 'active') return { id: s.me, me: 1, ag: v.corp, n: v.ch, sb: v.subs || 0, mk: v.jp ? 'jp' : 'kr', vt: 1 };
  if (y && y.st === 'active') return { id: s.me, me: 1, ag: null, solo: 1, n: y.ch, sb: y.subs || 0, mk: ytMk(y), vt: y.mode === 'vt' ? 1 : 0 };
  return null;
}
function mktBSideOf(s, id) {
  const x = s.people[id], r = wOn(s) ? s.w.P[id] : null;
  if (x && x.alive === false) return null;
  if (r && r.va && AG[r.va]) return { id, x, r, ag: r.va, n: r.vn, sub: `${AG[r.va].n} ${r.vg}기`, sb: mktBSubs(s, id), mk: AG[r.va].mkt || 'kr', vt: 1 };
  //   sub: 개인 방송인은 '스트리머 · MCN' (n이 채널 이름 — 켄고 검수: 채널 이름이 두 번 나왔다)
  if (r && r.yc) return { id, x, r, ag: null, solo: 1, n: r.yc[2], sub: mktBSoloSub(r.yc[0] === 1, r.yc[4]), sb: mktBSubs(s, id), mk: mktBMk(r), vt: r.yc[0] === 1 ? 1 : 0 };
  //   v341: 업계 버튜버 (진짜 사람으로 만들지 않는다 — 합방은 업계 기록에 적는다: npc). 쉬는 중 · 전 주인공은 합방 상대가 아니다 (켄고 검수: 받아 둔 제안 · 회사 기획이 그대로 진행됐다)
  const nv = r && !r.va ? mktBNpcOf(s, id) : null;
  if (nv && (nv.ph === 'rest' || nv.me0)) return null;
  if (nv && nv.bs && r.sb != null) { const a = mktBNpcAg(nv); return { id, x, r, npc: nv, ag: a ? a.id : null, solo: a ? 0 : 1, n: nv.n, sub: a ? a.n : '개인세 버튜버', sb: r.sb, mk: 'kr', vt: 1 }; }
  //   내 기수 동기 (명단에 없다) · 세계 명단 밖의 진짜 크리에이터 (MCN 동료)
  if (x && x.vi && !x.vi.gone && AG[x.vi.ag]) return { id, x, r, ag: x.vi.ag, n: viName(x), sub: `${AG[x.vi.ag].n} ${x.vi.gen}기`, sb: x.vi.subs || 0, mk: AG[x.vi.ag].mkt || 'kr', vt: 1 };
  if (x && x.yt && !x.yt.gone) return { id, x, r, ag: null, solo: 1, n: x.yt.ch, sub: mktBSoloSub(x.yt.mode === 'vt', x.yt.mcn), sb: x.yt.subs || 0, mk: 'kr', vt: x.yt.mode === 'vt' ? 1 : 0 };
  return null;
}
function mktBSoloSub(vt, mcn) { return (vt ? '개인세 버튜버' : '스트리머') + (mcn && AG[mcn] ? ` · ${AG[mcn].n}` : ''); }
// 편지 첫머리의 그 사람: 소속사 버튜버 '별무리 라이브 2기 루나' · 개인 방송인 '스트리머 「겜돌이TV」'
function mktBWho(o) { return o.solo ? `${o.vt ? '개인세 버튜버' : '스트리머'} 「${o.n}」` : `${o.sub} ${o.n}`; }
// 두 사람이 같이 방송해도 되나 (안 되면 까닭): 같은 소속사면 늘 된다 · 불화인 두 회사는 안 된다 · 사내 중심형 회사는 우호 회사의 버튜버하고만 (개인 방송인 · 그 밖의 회사는 막는다)
function mktBCoWhy(s, A, B) {
  if (A.ag && A.ag === B.ag) return '';
  if (A.ag && B.ag && mktBCoRel(s, A.ag, B.ag) === -1) return '두 회사 사이가 좋지 않아 회사가 합방을 막았다';
  for (const [X, Y] of [[A, B], [B, A]]) {
    if (!X.ag || !AG[X.ag] || mktBCoPol(s, X.ag) !== 'corp') continue;
    if (!Y.ag) return `${josa(AG[X.ag].n, '은는')} 개인 방송인과의 합방을 허용하지 않는다`;
    if (mktBCoRel(s, X.ag, Y.ag) !== 1) return `${josa(AG[X.ag].n, '은는')} 우호 회사가 아닌 곳과의 합방을 막는다`;
  }
  return '';
}
// 3~4인 합방: 나와 상대들 · 상대끼리 모든 짝을 본다
function mktBGroupOk(s, L) { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const w = mktBCoWhy(s, L[i], L[j]); if (w) return { ok: false, why: w, a: L[i], b: L[j] }; } return { ok: true }; }
function mktBWhyLine(g) { return g.a.me ? `${josa(g.b.n, '은는')} 부를 수 없다 (${g.why})` : `${josa(g.a.n, '과와')} ${josa(g.b.n, '은는')} 회사 방침상 함께 부를 수 없다 (${g.why})`; }
// ── 합방 후보 (나와 같은 시장): 내 동기 · 소속사 명단 (후배까지) · 개인 크리에이터. 세상을 떠난 사람 · 사이가 나쁜 사람은 빼고 ──
//   near: 다른 소속사 · 개인 방송인은 구독자가 내 1/5~5배 (친하면 10배)까지 — 같은 소속사는 크기와 상관없이
function mktBNear(s, me, o) { const a = Math.max(300, me.sb), b = Math.max(300, o.sb), f = (o.npc ? (o.npc.r || 0) >= 40 : o.x && o.x.aff >= 60) || mktBCoN(o) >= 2 ? 10 : 5; return b <= a * f && b >= a / f; }
function mktBCands(s, me, near) {
  const L = [], seen = new Set([s.me]), push = id => {
    if (seen.has(id)) return; seen.add(id);
    const o = mktBSideOf(s, id);
    if (!o || o.mk !== me.mk || mktBCold(o) || milOn(s, id)) return; // v461: 복무 중인 사람은 합방 상대가 아니다
    if (!near || o.ag && o.ag === me.ag || mktBNear(s, me, o)) L.push(o);
  };
  const v = s.tracks.vidol;
  if (me.ag && v && v.st === 'active') for (const x of viMates(s, v)) push(x.id);
  if (wOn(s)) { for (const ag of vtAgencies()) for (const r of vrL(s, ag)) push(r.id); for (const id of s.w.yc || []) push(id); }
  //   v341: 업계 버튜버 (전 주인공 · 쉬는 사람은 빼고)
  if (mktBNpcLive(s)) for (const n of npcList(s, 'vtuber')) if (!n.me0 && n.ph !== 'rest' && n.pi) push(n.pi[0]);
  return L;
}
// 고르는 무게: 같은 소속사 · 우호 회사 · 합방을 해 본 사람 (단골) · 비슷한 크기. 직전 상대는 연달아 잘 안 걸린다
function mktBW(s, me, o, t) {
  const x = o.x, sim = 1 / (1 + Math.abs(Math.log10(Math.max(300, o.sb) / Math.max(300, me.sb))));
  return (o.ag && o.ag === me.ag ? 4 : 1) * (mktBCoRel(s, me.ag, o.ag) === 1 ? 1.5 : 1) * (1 + Math.min(3, mktBCoN(o)) * 0.5) * (0.3 + sim) * (t && t.lastCo === o.id ? 0.2 : 1);
}
// 함께할 사람 k명: 첫 사람은 무게대로, 나머지는 지금까지 모인 모두와 함께해도 되는 사람 가운데서 (같은 회사 사람이 더 잘 붙는다). 모자라면 모인 만큼
function mktBPickGrp(s, me, C, k, t) {
  let pool = C.filter(o => !mktBCoWhy(s, me, o));
  if (!pool.length) return [];
  const P = [U.wpick(pool, o => mktBW(s, me, o, t))];
  while (P.length < k) {
    pool = pool.filter(o => !P.includes(o) && mktBGroupOk(s, [me].concat(P, [o])).ok);
    if (!pool.length) break;
    P.push(U.wpick(pool, o => mktBW(s, me, o, t) * (o.ag && P.some(p => p.ag === o.ag) ? 2 : 1)));
  }
  return P;
}
// 내 제안을 받아들일 가능성: 같은 소속사 · 우호 회사 · 사이 · 합방 횟수, 상대가 나보다 크면 낮다
function mktBAcceptP(s, me, o) {
  const x = o.x, aff = o.npc ? 40 + (o.npc.r || 0) * 0.4 : x && x.aff != null ? x.aff : 40, ratio = Math.max(300, o.sb) / Math.max(300, me.sb), same = !!(o.ag && o.ag === me.ag);
  return U.clamp(0.5 + (same ? 0.25 : 0) + (mktBCoRel(s, me.ag, o.ag) === 1 ? 0.1 : 0) + (aff - 40) / 100 + Math.min(0.15, mktBCoN(o) * 0.05) - (ratio > 1 ? 0.25 * Math.log10(ratio) * (same ? 0.4 : 1) : 0), 0.05, 0.95);
}
// 진짜 사람으로 (합방을 하는 순간 — 소속사 명단 · 크리에이터 기록 그대로). 같은 소속사 선배면 아는 선배가 된다 (vidol.js — 달마다 함께 자란다)
function mktBReal(s, o) {
  const x = o.r && o.r.va ? vrPeer(s, o.r) : o.r && o.r.yc ? wCrPeer(s, o.r) : o.x;
  if (!x) return null;
  o.x = x;
  const v = s.tracks.vidol;
  if (v && v.st === 'active' && o.r && o.r.va === v.corp && o.r.vg < v.gen && !(v.seniors || []).includes(x.id)) v.seniors.push(x.id);
  return x;
}
function mktBNameOf(x) { return x.vi && !x.vi.gone ? viName(x) : x.yt && !x.yt.gone ? x.yt.ch : x.name; }
// 합방 한 번 (모든 길이 여기로): 상대들의 구독자 일부가 나에게, 내 구독자 일부가 상대에게. 3~4인은 한 사람 몫이 줄어든다 (MKB.grpM — 3인 0.72 · 4인 0.58)
//   성과: 내 매력 · 상대 매력 · 합방해 본 횟수 + 운 → 대박 (×1.3) · 무난 · 어색 (×0.7). 사이는 사람마다 따로 (호흡 차이)
//   o: n 일정 칸 수 · plan 회사 기획 (×1.4) · mcn MCN이 잡아 준 합방 (×2.5 · 최소 +100 — 예전 MCN 합작 영상의 눈금) · where 만난 곳
function mktBCoRun(s, opps, o) {
  o = o || {};
  const v = s.tracks.vidol, y = s.tracks.youtube, vi = !!(v && v.st === 'active'), t = vi ? v : y;
  if (!t || t.st !== 'active') return null;
  const P = opps.filter(p => p.npc || mktBReal(s, p));
  if (!P.length) return null;
  const myAp = vi ? viAppeal(s, v) : ytAppeal(s, y), apOf = p => p.npc ? mktBNpcAp(s, p.npc, p.r) : p.x.vi && !p.x.vi.gone ? p.x.vi.ap : p.r && p.r.yc ? mktBCrAp(s, p.r) : 50;
  const oAp = P.reduce((a, p) => a + apOf(p), 0) / P.length, co = P.reduce((a, p) => a + mktBCoN(p), 0) / P.length;
  const sc = myAp * 0.45 + oAp * 0.45 + Math.min(8, co * 2) + U.normal(0, 10), res = sc >= 68 ? 1.3 : sc >= 45 ? 1 : 0.7;
  const m = MKB.grpM[Math.min(3, P.length)], k = (o.plan ? 1.4 : 1) * (o.mcn ? 2.5 * pvM(y, 'co') : 1), n = o.n || 1, apM = U.clamp(myAp / 60, 0.3, 1.5);
  const sb = P.map(p => mktBSubs(s, p.id)), sum = sb.reduce((a, b) => a + b, 0), my0 = t.subs || 0;
  const gain = Math.round(sb.reduce((a, b) => a + b * U.fl(0.002, 0.006), 0) * n * apM * m * res * k + (o.mcn ? 100 : 0));
  P.forEach((p, i) => {
    const x = p.x, g = Math.round((my0 + sum - sb[i]) * U.fl(0.001, 0.003) * n * m * res * k), si = sc + U.normal(0, 6);
    //   v341: 업계 버튜버는 업계 기록에 (구독자 · 사이 · 합방 횟수)
    if (p.npc) { p.r.sb = (p.r.sb || 0) + g; p.npc.pop = mktBPopOf(p.r.sb); npcRel(s, p.npc, si >= 68 ? 6 : si >= 45 ? 3 : -2); p.npc.vco = (p.npc.vco || 0) + 1; return; }
    if (x.vi && !x.vi.gone && !(p.r && p.r.yc)) { x.vi.subs = (x.vi.subs || 0) + g; if (p.r && p.r.va) p.r.sb = x.vi.subs; }
    else if (x.yt && !x.yt.gone) { x.yt.subs = (x.yt.subs || 0) + g; x.yt.peak = Math.max(x.yt.peak || 0, x.yt.subs); if (p.r && p.r.yc) p.r.sb = x.yt.subs; }
    meetAt(s, x, o.where || '합방', vi ? 'vidol' : 'youtube', p.ag && AG[p.ag] ? AG[p.ag].n : '');
    bond(s, x, si >= 68 ? 4 : si >= 45 ? 2 : -1);
    x.viCo = (x.viCo || 0) + 1;
  });
  t.subs = my0 + gain; t.peak = Math.max(t.peak || 0, t.subs);
  //   단골 기억 (화면에는 없다 — 다음 합방 상대를 고를 때 · 직전 상대)
  t.peers = [...new Set(P.map(p => p.id).concat(t.peers || []))].slice(0, 12); t.lastCo = P[0].id;
  return { gain, res: res > 1 ? 'big' : res < 1 ? 'awk' : 'ok', sc, P, names: P.map(mktBPN) };
}
// 합방을 하고 결과 창 (버튜버는 라이브온 실시간 창 · 스트리머는 합작 영상 결과). o.show — 늘 창을 띄운다 (아니면 처음 하는 상대 · 3~4인만, 실시간 창을 볼 차례일 때)
//   o.mon — 한 달 진행 중에 하는 합방 (회사 기획): 창은 '중요한 방송'으로 차례를 기다린다 (실시간 창을 '안 보기'로 두면 기록만 — streamShow queue)
function mktBCoDo(s, P, o) {
  o = o || {};
  const v = s.tracks.vidol, vi = !!(v && v.st === 'active'), y = s.tracks.youtube, t = vi ? v : y;
  if (!t || t.st !== 'active') return '합방은 없던 일이 됐다.';
  const first = P.some(p => !mktBCoN(p)), R = mktBCoRun(s, P, o);
  if (!R) return '합방은 없던 일이 됐다.';
  const nm = R.names, who = nm.join(', '), many = nm.length > 1;
  const how = R.res === 'big' ? '채팅창이 쉬지 않고 올라갔다.' : R.res === 'awk' ? '서로 호흡이 잘 맞지 않아 조금 어색했다.' : '무난하게 방송을 마쳤다.';
  const pre = o.plan ? `회사 기획 ${josa(`「${o.plan}」`, '으로')} ` : o.mcn ? `${josa(o.mcnN || 'MCN', '이가')} 잡아 준 합방으로 ` : '';
  if (vi || y.mode === 'vt') {
    const cos = R.P.map(p => [mktBPN(p), (p.npc || p.x).g === '남' ? 'm' : 'f']), sc = U.clamp(R.sc + 4, 0, 100);
    const lo = { co: nm.join(' × '), coSx: cos[0][1], cos, title: o.plan || '', sc, key: !!(o.show || first || many) };
    const sp = vi ? viLive(s, v, 'collab', lo) : ytLive(s, y, 'collab', lo);
    return streamShow(s, vi ? 'vidol' : 'youtube', vi ? v.cut : ytCut(y), o.plan || (many ? `${nm.length + 1}인 합방` : '합방'), `${pre}${josa(who, '과와')} 합방을 했다. ${how}`, sp, { noDon: true, gain: R.gain, queue: !o.show || !!o.mon });
  }
  const sc = U.clamp(ytAppeal(s, y) + 12 + U.normal(0, 7), 0, 100), what = many ? `${nm.length + 1}인 합작 영상` : '합작 영상';
  const txt = `${pre}${josa(who, '과와')} 함께 영상을 찍었다. ${how}\n\n구독자 ${sgnFans(R.gain)}`, log = `${josa(who, '과와')} ${what}. 구독자 ${sgnFans(R.gain)}.`;
  if (!o.show) { addLog(s, log, 'career'); return ''; }
  return showResult(s, what, txt, log, null, null, typeof plioSpec === 'function' ? plioSpec({ k: 'collab', t: `${y.ch} × ${nm.join(' × ')}`, ch: y.ch, me: (y.sn && y.sn.nick) || y.ch, sc, rv: sc >= 72 ? 2 : sc >= 55 ? 1 : 0, vw: (y.subs + R.P.reduce((a, p) => a + mktBSubs(s, p.id), 0)) * U.fl(0.1, 0.4) }) : null);
}
// 버츄얼 아이돌 할 일 '합방 (버튜버)' (vidol.js viCollab): 평소 2인 · 가끔 (30%) 3~4인
function mktBTaskCo(s, t, n) {
  const me = mktBSideMe(s);
  if (!me) return false;
  const C = mktBCands(s, me, true);
  if (!C.length) return false;
  const P = mktBPickGrp(s, me, C, U.chance(0.3) ? U.int(2, 3) : 1, t);
  if (!P.length) return false;
  mktBCoDo(s, P, { n, where: `${t.corpN || ''} 합방` });
  return true;
}
// ── 먼저 오는 합방 제안 (npc.js npcMonth 끝 — 업계 인물의 제안 npcApproach 다음): 1년에 한 번쯤. 평소 2인 · 가끔 3~4인 초대 ──
function mktBApproach(s) {
  if (!wOn(s) || s.army || s.hiatus || s.ill || typeof matRest === 'function' && matRest(s)) return;
  const me = mktBSideMe(s);
  if (!me || (s.cd.bCo || 0) > s.t || s.inbox.some(m => m.kind === 'npc_collab') || !U.chance(0.08)) return;
  const t = me.ag ? s.tracks.vidol : s.tracks.youtube;
  if ((t.months || 0) < 3) return;
  const C = mktBCands(s, me, true);
  if (!C.length) return;
  s.cd.bCo = s.t + U.int(4, 8);
  const P = mktBPickGrp(s, me, C, U.chance(0.3) ? U.int(2, 3) : 1, t);
  if (!P.length) return;
  const n = P.length + 1, what = me.vt ? '합동 방송 제안' : '합작 영상 제안';
  sendMsg(s, 'npc_collab', { from: P[0].n, title: n > 2 ? `${n}인 ${what}` : what, months: 4, d: { pid: P[0].id, pids: P.map(p => p.id), kind: 'b' } });
}
// 제안 창 (npc.js INBOX.npc_collab — m.d.pids): 열 때 · 수락할 때 함께할 사람이 아직 활동하는지 다시 본다 (떠난 사람은 빼고, 다 떠났으면 없던 일)
function mktBMsgSides(s, m) {
  const me = mktBSideMe(s);
  if (!me) return null;
  const P = (m.d.pids || [m.d.pid]).map(id => mktBSideOf(s, id)).filter(Boolean);
  return { me, P: mktBGroupOk(s, [me].concat(P)).ok ? P : P.filter(o => !mktBCoWhy(s, me, o)).slice(0, 1) };
}
function mktBMsgText(s, m) {
  const o = mktBMsgSides(s, m);
  if (!o || !o.P.length) return '연락을 준 사람이 그사이 활동을 쉬거나 그만뒀다.';
  const P = o.P, a = P[0], what = o.me.vt ? '합동 방송' : '합작 영상', rel = p => mktBCoN(p) ? `합방 ${mktBCoN(p)}번${(p.npc ? (p.npc.r || 0) >= 40 : p.x && p.x.aff >= 60) ? ' · 호의적' : ''}` : '처음';
  if (P.length === 1) return `${mktBWho(a)} 쪽에서 ${what}을 같이 하자는 연락이 왔다.\n\n· 구독자: ${fmtFans(a.sb)} · 나와의 관계: ${rel(a)}`;
  return `${mktBWho(a)} 쪽에서 ${P.length + 1}인 ${what}에 함께하자는 연락이 왔다.\n\n· 함께하는 사람: ${P.map(p => `${p.n} (${p.sub} · ${fmtFans(p.sb)})`).join(', ')}\n· 나와의 관계: ${P.map(p => `${p.n} (${rel(p)})`).join(' · ')}`;
}
function mktBMsgCh(s, m) {
  const o = mktBMsgSides(s, m);
  if (!o || !o.P.length) return [{ t: '확인', f: () => '합방 제안은 없던 일이 됐다.' }];
  const P = o.P, mid = P.reduce((a, p) => a + p.sb, 0) * 0.004 * MKB.grpM[Math.min(3, P.length)];
  return [
    { t: '같이 한다', h: `구독자가 ${fmtFans(Math.max(50, Math.round(mid * 0.5)))}~${fmtFans(Math.max(200, Math.round(mid * 1.5)))}쯤 늘고, 결과에 따라 사이가 달라진다`, f: s => { const q = mktBMsgSides(s, m); return q && q.P.length ? mktBCoDo(s, q.P, { n: 1, show: true }) : '합방 제안은 없던 일이 됐다.'; } },
    { t: '정중히 거절한다', no: 1, f: s => { if (P[0].npc) npcRel(s, P[0].npc, -4); else if (P[0].x) bond(s, P[0].x, -4); return `${P[0].n}의 합방 제안을 정중히 거절했다.`; } },
  ];
}
// ── 내가 합방을 제안한다 (vidol.js vi_co_pick — 버츄얼 아이돌 · 스트리머 창의 지원 탭): 후보 8~10명 (막힌 사람은 까닭과 함께) ──
//   수락 가능성은 창을 열 때 정해 둔다 (창에 보인 값으로 굴린다 — 조언자 검토)
function mktBAskInit(s, d) {
  const me = mktBSideMe(s);
  if (!me) { d.skip = true; return; }
  const C = mktBCands(s, me, false), kd = o => kidOwnId(s, o.id) ? 1 : 0 /* v473: 방송하는 자녀는 구독자 차이가 커도 */, ok = C.filter(o => !mktBCoWhy(s, me, o) && (o.ag && o.ag === me.ag || kd(o) || mktBNear(s, me, o))).sort((a, b) => kd(b) - kd(a) || mktBW(s, me, b) - mktBW(s, me, a));
  const no = C.filter(o => mktBCoWhy(s, me, o) && mktBNear(s, me, o)).sort((a, b) => b.sb - a.sb);
  d.job = me.ag ? 'vidol' : 'youtube';
  d.L = ok.slice(0, 8).concat(no.slice(0, 2)).map(o => ({ id: o.id, p: mktBCoWhy(s, me, o) ? 0 : Math.round(mktBAcceptP(s, me, o) * 100) / 100 }));
}
function mktBAskSel(s, d, v) { return (d.L || []).filter(e => v['c_' + e.id]).map(e => mktBSideOf(s, e.id)).filter(Boolean); }
function mktBAskForm(s, d) {
  const me = mktBSideMe(s), v = s.tracks.vidol;
  if (!me) return [];
  return (d.L || []).map(e => {
    const o = mktBSideOf(s, e.id);
    if (!o) return null;
    const why = mktBCoWhy(s, me, o), rl = mktBCoRel(s, me.ag, o.ag), x = o.x;
    const tag = o.ag && o.ag === me.ag ? '같은 소속사' + (v && v.st === 'active' && o.r && o.r.vg > v.gen ? ' · 후배' : '') : rl === 1 ? '우호 회사' : rl === -1 ? '불화 회사' : '';
    return { k: 'c_' + e.id, type: 'check', warn: !!why, dis: !!why, label: `${o.n} · ${o.sub}${tag || kidOwnId(s, o.id) ? ` (${[kidOwnId(s, o.id) ? famCall(s, o.x) : '', tag].filter(Boolean).join(' · ')})` : ''}`, sub: why || `구독자 ${fmtFans(o.sb)} · ${mktBCoN(o) ? `합방 ${mktBCoN(o)}번` : '처음'} · 수락 가능성 ${fmtPct(e.p)}` };
  }).filter(Boolean);
}
function mktBAskSum(s, d, v) {
  const P = mktBAskSel(s, d, v), me = mktBSideMe(s);
  if (!P.length || !me) return '함께할 사람을 1~3명 고르자';
  let x = `선택 ${P.length}명 (나 포함 ${P.length + 1}인 합방)`;
  if (P.length > 3) return x + ' · 3명까지만 부를 수 있다';
  const g = mktBGroupOk(s, [me].concat(P));
  return g.ok ? x : `${x} · ⚠ ${mktBWhyLine(g)}`;
}
function mktBAskSubmit(s, d, v) {
  const me = mktBSideMe(s), P = mktBAskSel(s, d, v);
  if (!me) return { log: '합방 제안은 없던 일이 됐다.' };
  if (!P.length) return { err: '함께할 사람을 1명 이상 골라 주세요' };
  if (P.length > 3) return { err: '한 번에 3명까지만 골라 주세요' };
  const g = mktBGroupOk(s, [me].concat(P));
  if (!g.ok) return { err: mktBWhyLine(g) };
  s.cd.coAsk = s.t + 3;
  const yes = P.filter(o => U.chance((d.L.find(e => e.id === o.id) || {}).p || 0)), no = P.filter(o => !yes.includes(o));
  for (const o of no) if (o.npc) npcRel(s, o.npc, -1); else if (o.x) bond(s, o.x, -1);
  if (!yes.length) return { log: `${P.map(o => o.n).join(', ')}에게 합방을 제안했지만 ${P.length > 1 ? '모두 ' : ''}거절했다.` };
  const r = mktBCoDo(s, yes, { n: 1, show: true });
  return { log: (no.length ? `${josa(no.map(o => o.n).join(', '), '은는')} 제안을 거절했다. ` : '') + (r || '') };
}
// 'MCN에 맡긴다' (합방 제안 창의 따로 할 일 버튼 — 예전 'MCN 합작 영상'을 합쳤다): 같은 MCN의 실제 크리에이터 1~2명 (세계 명단 · 이미 아는 사람). 새로 지어내지 않는다
function mktBMcnCands(s, mid) {
  const L = [], seen = new Set([s.me]), push = id => { if (seen.has(id)) return; seen.add(id); const o = mktBSideOf(s, id); if (o && !mktBCold(o) && !milOn(s, id)) L.push(o); };
  for (const id of (wOn(s) && s.w.yc) || []) { const r = s.w.P[id]; if (r && r.yc && r.yc[4] === mid) push(id); }
  if (typeof mcnMates === 'function') for (const x of mcnMates(s, mid)) if (!x.yt.gone) push(x.id);
  return L;
}
function mktBMcnBtn(s, d) {
  const y = s.tracks.youtube, m = d.job === 'youtube' && y && y.st === 'active' && y.mcn;
  if (!m) return [];
  return [mktBMcnCands(s, m.id).length ? { t: 'MCN에 맡긴다', h: `${josa(m.n, '이가')} 같은 소속 크리에이터와 합방을 잡아 준다`, go: true, f: s => mktBMcnRun(s) } : { t: 'MCN에 맡긴다', h: '같은 MCN에 합방할 크리에이터가 없다', ok: false }];
}
function mktBMcnRun(s) {
  const y = s.tracks.youtube, m = y && y.mcn, me = mktBSideMe(s);
  if (!m || !me) return '';
  const C = mktBMcnCands(s, m.id);
  if (!C.length) return '';
  s.cd.coAsk = s.t + 3;
  const P = [U.pick(C)], Q = C.filter(o => o !== P[0] && mktBGroupOk(s, [me, P[0], o]).ok);
  if (Q.length && U.chance(0.3)) P.push(U.pick(Q));
  return mktBCoDo(s, P, { n: 1, mcn: true, mcnN: m.n, show: true, where: `${m.n} 합방` });
}
// ── 회사 기획 합방 (기획 주도형 소속사 — vidol.js 달마다): 다음 달 일자 · 상대 1~3명 (같은 소속사 · 우호 회사) · 기획 내용을 정해 알린다 ──
function mktBCorpPlan(s, t) {
  const me = mktBSideMe(s);
  if (!me || !me.ag) return false;
  s.cd.coPlan = s.t + U.int(4, 6);
  const C = mktBCands(s, me, false).filter(o => o.vt && o.ag && (o.ag === me.ag || mktBCoRel(s, me.ag, o.ag) === 1));
  const P = C.length ? mktBPickGrp(s, me, C, U.chance(0.8) ? U.int(2, 3) : 1, t) : [];
  if (!P.length) return false;
  queueEv(s, 'vi_corp_co', 0, { pids: P.map(p => p.id), plan: U.pick(t.d3 ? MKB_PLAN : MKB_PLAN.slice(0, 3)), at: s.t + 1 });
  return true;
}
// 참여하기로 한 회사 기획 합방을 그달에 (vidol.js 달마다 — t.coPlan). 떠난 사람은 빼고, 다 떠났으면 없던 일
function mktBCorpRun(s, t) {
  const c = t.coPlan; delete t.coPlan;
  const me = mktBSideMe(s);
  let P = me ? c.pids.map(id => mktBSideOf(s, id)).filter(Boolean) : [];
  if (P.length && !mktBGroupOk(s, [me].concat(P)).ok) P = P.filter(o => !mktBCoWhy(s, me, o)).slice(0, 1);
  if (!P.length) { addLog(s, `회사 기획 ${josa(`「${c.plan}」`, '이가')} 함께할 사람이 빠져 취소됐다.`, 'career'); return; }
  mktBCoDo(s, P, { n: 1, plan: c.plan, show: true, mon: true, where: `${t.corpN} 기획 합방` });
}
// ── 화면: 구독자 순위표 (직업 창 '버튜버 순위' · '구독자 순위' 줄의 [순위표 ›] — ui.js data-mkbchart). 탭: 버튜버 · 전체 라이브온, 10위까지 + 10위 밖이면 내 줄. 줄을 누르면 그 사람 카드 (search.js srPHTML) ──
function mktBRankBtn() { return '<button type="button" class="btn sm mkb-btn" data-mkbchart>순위표 ›</button>'; }
//   직업 창 줄 하나 (버튼이 붙은 표 줄 — ui.js infoTable r.btn). tab: 직업 창에서 놓일 탭 (panelJob r.tab)
function mktBRankRow(s, scope, tab) {
  const me = mktBSideMe(s);
  if (!me || !wOn(s)) return null;
  //   일본 · 해외는 이름에 시장을 붙인다 (해외 영어권은 버튜버가 없어 늘 전체 — 켄고 검수)
  const sc = me.mk === 'us' ? 'all' : scope;
  return Object.assign([`${me.mk === 'kr' ? '' : MKB_MKN[me.mk] + ' '}${sc === 'vt' ? '버튜버 순위' : '구독자 순위'}`, mktBTopLine(s, sc, me.mk)], { btn: mktBRankBtn(), tab });
}
function mktBChartHTML(s, tab) {
  const me = mktBSideMe(s), mk = me ? me.mk : 'kr';
  if (tab == null || isNaN(tab) || mk === 'us') tab = me && !me.vt || mk === 'us' ? 1 : 0;
  const B = mktBBoard(s, tab ? 'all' : 'vt', mk), ym = ymOfT(s, s.t), i = B.findIndex(x => x.me);
  const row = (x, j) => { const tg = x.me ? 'div' : 'button'; return `<${tg}${x.me ? '' : ` type="button" data-mkbp="${U.esc(x.id)}"`} class="mkc-r${x.me ? ' me' : ''}${j === 0 ? ' top' : ''}"><div class="mkc-n">${j + 1}</div><div class="mkc-d eq">${x.vt ? '🎙️' : '▶️'}</div><div class="mkc-t"><b>${U.esc(x.n)}</b><span>${U.esc(x.sub)}${x.me ? ' (나)' : kidTgH(kidTg(s, [x.id]))}</span></div><div class="mkc-x">${fmtFans(Math.round(x.sb))}${x.me ? '' : ' ›'}</div></${tg}>`; };
  let h = `<div class="m-title">📺 ${mk === 'kr' ? '' : MKB_MKN[mk] + ' '}구독자 순위<span class="mkc-wk">${ym.y}년 ${ym.m}월</span></div>` + (mk === 'us' ? '' : `<div class="ap-row" style="margin-top:0">${['버튜버', '전체 ' + PF.live.n].map((n, k) => `<button type="button" class="ap-tab ${k === tab ? 'on' : ''}" data-mkbchart="${k}">${n}</button>`).join('')}</div>`);
  h += B.length ? `<div class="mkc">${B.slice(0, 10).map(row).join('')}</div>` : `<p class="sr-p">아직 순위에 오른 채널이 없다.</p>`;
  if (i >= 10) h += `<div class="mkc-sep">10위 밖</div><div class="mkc">${row(B[i], i)}</div>`;
  return h + `<p class="hint" style="margin-top:var(--sp-2)">${MKB_MKN[mk]} ${tab ? PF.live.n : '버튜버'} ${B.length}명</p>`;
}
const MKB_MKN = { kr: '한국', jp: '일본', us: '해외' };
function mktBPHTML(s, id, tab) { return `<button type="button" class="btn sm ghost back-btn" data-mkbchart="${tab == null ? '' : tab}">← 순위표</button>` + (typeof srPHTML === 'function' ? srPHTML(s, id) : ''); }
// 검색 카드의 구독자 줄 (search.js srPHTML): 지금 소속사 버튜버 · 개인 크리에이터면 구독자와 그 시장의 순위 (버튜버는 버튜버 사이, 스트리머는 라이브온 전체)
function mktBSrRow(s, r) {
  if (!wOn(s) || !r || r.st === 2) return null;
  //   v341: 활동 중인 업계 버튜버도 (한국 버튜버 사이의 순위)
  const nv = !(r.va && AG[r.va]) && !r.yc ? mktBNpcOf(s, r.id) : null;
  if (!(r.va && AG[r.va] || r.yc || nv && nv.bs && r.sb != null)) return null;
  const vt = r.va || nv || r.yc[0] === 1, mk = r.va ? AG[r.va].mkt || 'kr' : nv ? 'kr' : mktBMk(r), n = mktBRank(s, vt ? 'vt' : 'all', mk, r.id);
  return ['구독자', `${fmtFans(Math.round(mktBSubs(s, r.id)))}${n ? ` (${MKB_MKN[mk]} ${vt ? '버튜버' : PF.live.n} ${n === 1 ? '👑 ' : ''}${n}위)` : ''}`];
}
function mktBYcLine(r) { return `${r.yc[0] === 1 ? '개인세 버튜버' : '스트리머'} 「${r.yc[2]}」 (${r.yc[1]}${r.yc[4] && AG[r.yc[4]] ? ' · ' + AG[r.yc[4]].n : ''})`; }
// 업계 버튜버 (s.npc.L — 구독자 수가 없는 업계 인물, v341에서 정리)가 합방을 제안할 때도 회사 사이 · 지침을 본다 (npc.js npcApproach — 켄고 검수: 불화 회사와는 어떤 합방도 안 된다)
function mktBNpcWhy(s, n) {
  const me = wOn(s) ? mktBSideMe(s) : null;
  if (!me) return '';
  const a = vtAgencies().find(g => g.n === n.ag);
  return mktBCoWhy(s, me, { ag: a ? a.id : null, solo: a ? 0 : 1, n: n.n });
}
// ───── v341 (14-6): 업계 버튜버의 구독자 · 순위 · 합방 · 시기 ─────
// 사용자 (2026-12-12 기획-v341.md — '시기를 성적으로'를 "나눠서 진행"한 첫 버전): 업계 버튜버 (s.npc.L — 전 주인공 버튜버 포함)가 실제 구독자를 갖고 해마다 자란다. 구독자 순위표 · 검색 카드 · 합방 후보에 소속사 명단 · 개인 크리에이터와 나란히 나온다
//   구독자는 그 사람의 세계 기록 r.sb (소속사 명단 · 크리에이터와 같은 칸 — 읽는 곳은 mktBSubs). 인기 n.pop은 구독자에서 나온다 (mktBPopOf — 10배면 +23: 2,500명 21 · 5만 53 · 58만 77 · 225만 89)
//   목표: 소속사가 있으면 소속사 버튜버와 같은 식 (mktBAp — 세계 기록의 예능 · 노래, 그 특기가 없으면 업계 실력), 소속 없음이면 개인세 버튜버와 같은 식 (mktBCrTg — 가장 잘 맞는 방송 분야로)
//   처음 값 (그 활동에서 처음 맞는 달 — n.bs): 데뷔한 지 반년이 안 되면 소속사 크기 × 2,500 (mktBNewSb) · 소속 없음 100~1,000, 아니면 활동한 햇수만큼 (mktBSeedSb). 전 주인공은 실제 키운 구독자 그대로 (npc.js wMeOut → mktBNpcMe)
//   해마다 1월 (mktBYear 끝): 목표 쪽으로 (mktBStep — 36살부터 줄어든다), 쉬는 중이면 3~10% 빠진다. 그 뒤 시기 (mktBNpcPhase)
//   달마다: 클립이 크게 퍼지면 (npcCb의 히트 — 예전 인기 +3~7) 5~12% 는다 · 논란 · 맞대결 · 협업 (npcPopAdd)의 인기 d는 구독자 10^(d × 0.35 / 23)배 (논란 −10이면 30% 빠짐)
//   시기 (가수 mktPhases와 같은 이름표): 신인 18달 (npcMonth) · 내리막 = 자기 최고의 70% 아래 또는 두 해 내리 줄었다 · 전성기 = 한국 버튜버 순위 위쪽 20% 안 + 자기 최고의 85% 이상 (내리막을 겪었으면 제2의 전성기) · 떠오름 = 한 해에 15% 넘게 늘었거나 떠오름인 채 데뷔 5년까지 · 그 밖은 꾸준히 활동 중
//     처음 한 해는 기준만 적는다 (n.y1 지난 1월 구독자 · n.yb 자기 최고 · n.dn 내리 줄어든 해 수 · n.fl 내리막을 겪었나 — 가수와 같은 이름). 처음 판정 (n.yj) 때 내리막이던 사람은 그대로 (가수와 같게)
//   합방: 내 합방 후보에도 (mktBCands — 전 주인공 · 쉬는 사람 · 사이가 나쁜 사람은 빼고). 진짜 사람으로 만들지 않고 업계 기록에 적는다 (구독자 · 사이 npcRel · 합방 횟수 n.vco)
const MKB2 = { pa: 2.5, pk: 23, hit: 0.017, rest: [0.9, 0.97], dK: 0.35, top: 0.2, keep: 0.85, half: 0.7, dnN: 2, up: 1.15, rk: 18, riseA: 60, new: 6, solo: [100, 1000] };
function mktBPopOf(sb) { return U.clamp((Math.log10(Math.max(1, sb)) - MKB2.pa) * MKB2.pk, 1, 99); }
function mktBNpcLive(s) { return wOn(s) && npcOn(s) && !!(s.w.mk && s.w.mk.bn); }
function mktBNpcR(s, n) { return wOn(s) && n && n.pi && n.pi[0] ? s.w.P[n.pi[0]] || null : null; }
function mktBNpcAg(n) { return n.ag && n.ag !== '소속 없음' ? vtAgencies().find(a => a.n === n.ag) || null : null; }
// 활동 중인 업계 버튜버 (세계 기록의 tm이 그 업계 기록 — 활동이 끝나면 wEnd가 지운다)
function mktBNpcOf(s, id) {
  const r = wOn(s) && npcOn(s) ? s.w.P[id] : null;
  if (!r || !r.tm || r.j !== 'vtuber') return null;
  const n = npcBy(s, r.tm);
  return n && n.f === 'vtuber' ? n : null;
}
// 소속 없는 업계 버튜버는 개인세 버튜버와 같은 식 — 가장 잘 맞는 방송 분야를 붙인 사본으로 (세계 기록에는 남기지 않는다)
function mktBNpcCr(s, r) { const P = mktBP(s, r), c = ytCats(true).map(k => [k, ytCatAvg(s, k, P)]).sort((p, q) => q[1] - p[1])[0]; return Object.assign({}, r, { yc: [1, c ? c[0] : '잡담', '', 0, 0] }); }
//   특기를 모르는 사람 (처음 세계의 업계 인물 — 세계 기록에 특기가 없다)은 업계 실력으로 (켄고 검수: 소속 없음이면 구독자 100명대 · 인기 1로 굳었다)
function mktBNpcAp(s, n, r) { const ag = mktBNpcAg(n), k = r.sk && Object.keys(r.sk).length ? 0 : (n.sk || 0) * 0.8; return (ag ? mktBAp(s, r, ag) : mktBCrAp(s, mktBNpcCr(s, r))) + k; }
function mktBNpcTg(s, n, r, sb) {
  const ag = mktBNpcAg(n);
  //   소속 없음: 개인세 버튜버와 같은 식 (mktBCrTg) — 매력은 특기를 모르면 업계 실력으로 (mktBNpcAp)
  if (!ag) { const mk = mktBMk(r); return Math.min(MKB.vcap[mk], Math.pow(10, (mktBNpcAp(s, n, r) + YT_REACH) / 16) * MKB.mul[mk]); }
  return viTarget(mktBNpcAp(s, n, r) + (sb >= VI_3D[ag.tier || 1] ? VI_CORP.d3 : 0), ag.mkt === 'jp');
}
function mktBNpcSeed(s, n, r) {
  const d0 = npcD0(s, n), ag = mktBNpcAg(n);
  if (s.t - d0 < MKB2.new) { r.sb = ag ? mktBNewSb(s, r, ag) : Math.round(MKB2.solo[0] + (MKB2.solo[1] - MKB2.solo[0]) * mktBRnd(s, r.id, 'n' + d0)()); kidDebSb(s, r); /* v475 */ }
  else r.sb = mktBSeedSb(s, r.id, mktBNpcTg(s, n, r, 0), (s.t - d0) / 12);
  n.bs = 1; n.pop = mktBPopOf(r.sb);
}
// 달마다 (mktBMonth): 그 활동에서 처음 맞는 달이면 구독자를 정한다 (처음 세계 · 새로 데뷔 · 전직 · 복귀)
function mktBNpcEnsure(s, mk) {
  if (!npcOn(s)) return;
  for (const n of npcList(s, 'vtuber')) { const r = mktBNpcR(s, n); if (r && !n.bs) mktBNpcSeed(s, n, r); }
  mk.bn = 1;
}
// 전 주인공 버튜버 (npc.js wMeOut): 실제 키운 구독자 · 최고 그대로
function mktBNpcMe(s, n, t) {
  const r = mktBNpcR(s, n);
  if (!r || !t) return;
  r.sb = Math.max(0, Math.round(t.subs || 0)); n.bs = 1; n.pop = mktBPopOf(r.sb);
  n.y1 = r.sb; n.yb = Math.max(r.sb, Math.round(t.peak || 0));
}
// 구독자를 m배로 (클립 히트 · 논란 · 맞대결 · 협업 — 인기는 구독자에서 다시). 구독자가 아직 없으면 false (부른 곳이 예전처럼 인기에 더한다)
function mktBNpcMul(s, n, m) {
  const r = mktBNpcR(s, n);
  if (!r || r.sb == null || !n.bs) return false;
  r.sb = Math.max(0, Math.round(r.sb * m)); n.pop = mktBPopOf(r.sb);
  return true;
}
// v343: 소속사 명단(vrYear)과 같은 연습량. 업계 명단에 들어온 뒤 활동한 달만, 이미 배운 특기만 키운다.
function mktBNpcTrain(s, n, r) {
  if (!r.sk || !r.tl || r.st === 2 || r.va || r.yc || n.ph === 'rest' || !VR.sk.some(k => r.sk[k])) return false;
  const months = Math.min(12, s.t - npcD0(s, n)), x = s.people[r.id];
  if (months <= 0 || x && (x.alive === false || x.co)) return false;
  const p = { tal: wTalR(s, r), by: r.by };
  for (const k of VR.sk) {
    const v = r.sk[k];
    if (!v) continue;
    for (let i = 0; i < months; i++) wGrow(s, v, k, CO_ST_GROW, 1, p);
    const a = x && x.sk && x.sk[k];
    if (a) { a.lv = Math.max(a.lv, v[0]); a.best = Math.max(a.best || 0, a.lv); a.pot = Math.max(a.pot || 0, a.lv); }
  }
  persW(s, r, CO_ST_GROW, 1, p, months); if (x && x.sk) { const v = r.sk.pers, a = x.sk.pers; if (!a && x.tal) learnSkill(s, x, 'pers', v[0]); if (x.sk.pers) { const q = x.sk.pers; q.lv = Math.max(q.lv, v[0]); q.best = Math.max(q.best || 0, q.lv); q.pot = Math.max(q.pot || 0, v[1], q.lv); } } // v458
  n.sk = Math.round(U.clamp(tpLv(r, TP.sk.vt), 1, 100));
  return true;
}
// 해마다 1월 (mktBYear 끝): 자라기 → 시기
function mktBNpcYear(s, y) {
  if (!mktBNpcLive(s)) return;
  const L = npcList(s, 'vtuber').filter(n => n.bs && mktBNpcR(s, n));
  for (const n of L) {
    const r = mktBNpcR(s, n);
    if (n.ph === 'rest') { const R = mktBRnd(s, r.id, 'r' + y); r.sb = Math.round((r.sb || 0) * (MKB2.rest[0] + (MKB2.rest[1] - MKB2.rest[0]) * R())); }
    else {
      mktBNpcTrain(s, n, r);
      r.sb = mktBStep(s, r.id, r.sb || 0, mktBNpcTg(s, n, r, r.sb || 0), y - r.by, true, y);
    }
    n.pop = mktBPopOf(r.sb);
  }
  mktBNpcPhase(s, L);
}
function mktBNpcPhase(s, L) {
  const B = mktBBoard(s, 'vt', 'kr'), D = Math.max(1, B.length - 1);
  for (const n of L) {
    if (milHold(s, n)) continue; // v461
    const r = mktBNpcR(s, n), e = r.sb || 0, e0 = n.y1;
    if (e0 == null) { n.y1 = e; n.yb = Math.max(n.yb || 0, e); continue; }
    const age = s.t - npcD0(s, n), prev = n.ph === 'rest' ? n.ph0 || 'rise' : n.ph, hi = B.filter(z => z.sb > e).length / D, first = !n.yj;
    n.yj = 1;
    if (e < e0) n.dn = (n.dn || 0) + 1; else delete n.dn;
    n.yb = Math.max(n.yb || 0, e); n.y1 = e;
    const p1 = age <= MKB2.rk && prev === 'rookie' ? 'rookie' : e < MKB2.half * n.yb || (n.dn || 0) >= MKB2.dnN ? 'fall' : hi < MKB2.top && e >= MKB2.keep * n.yb ? 'peak'
      : first && prev === 'fall' ? 'fall' : prev === 'rookie' || e > e0 * MKB2.up || (prev === 'rise' && age <= MKB2.riseA) ? 'rise' : 'mid';
    if (p1 === 'fall' || prev === 'fall') n.fl = 1;
    const ph = p1 === 'peak' && n.fl ? 'peak2' : p1;
    if (n.ph === 'rest') { n.ph0 = ph; continue; }
    if (ph === n.ph) continue;
    const was = n.ph;
    npcPhase(s, n, ph);
    if (ph === 'peak2' && n.fl === 1) n.fl = 2;
  }
}
// 업계 버튜버 카드의 구독자 줄 (search.js srNHTML)
function mktBNRows(s, n) { const r = mktBNpcR(s, n), row = r && n.bs ? mktBSrRow(s, r) : null; return row ? [row] : []; }
// 합방 횟수 (진짜 사람은 x.viCo · 업계 버튜버는 업계 기록 n.vco) · 이름
function mktBCoN(o) { return o.npc ? o.npc.vco || 0 : (o.x && o.x.viCo) || 0; }
function mktBPN(p) { return p.npc ? p.npc.n : mktBNameOf(p.x); }
// 사이가 나빠 합방 후보에서 빠지나 (업계 버튜버는 업계 기록의 사이 n.r — 진짜 사람이기도 해도)
function mktBCold(o) { return o.npc ? (o.npc.r || 0) < -20 || !!(o.x && o.x.bad) : !!(o.x && (o.x.bad || o.x.aff < 20)); }
// 업계 버튜버가 먼저 합방을 제안할 때 (npc.js npcApproach): 내가 버튜버 · 스트리머면 구독자 합방 제안으로 (예전 길은 팬만 늘었다). 아니면 false (예전 길)
function mktBNpcAsk(s, n) {
  const me = mktBNpcLive(s) ? mktBSideMe(s) : null, o = me && n.pi ? mktBSideOf(s, n.pi[0]) : null;
  if (!o || !o.npc || o.mk !== me.mk || mktBCold(o) || mktBCoWhy(s, me, o)) return false;
  if (!s.inbox.some(m => m.kind === 'npc_collab')) sendMsg(s, 'npc_collab', { from: o.n, title: me.vt ? '합동 방송 제안' : '합작 영상 제안', months: 4, d: { pid: o.id, pids: [o.id], kind: 'b' } });
  return true;
}
// ───── v342 (14-6): 배우 · 성우 · 예능인 · 웹툰 · 웹소설 작가의 시기 · 인기를 성적으로 ─────
// 사용자 (2026-12-12 기획-v341.md — '시기를 성적으로'를 "나눠서 진행"한 둘째 버전): 시기 (신인 → 떠오르는 중 → 꾸준히 활동 중 → 전성기 · 제2의 전성기 → 내리막)는 달마다 주사위가 아니라 해마다 12월 그해 성적으로, 인기는 시기별 목표값으로 끌려가지 않고 한 일의 성적이 기대보다 좋으면 오르고 나쁘면 내리며 달마다 조금씩 식는다
//   그해 성적 (y1 — 분야마다 '자기 최고의 절반'이 자연스럽게 걸리는 눈금으로):
//     배우 · 성우: 지난 열두 달 공개작마다 2^((점수 + 연기 보정 − 50) / 10) × (주연 100 · 조연 45)의 합 (연기대상과 같은 창 · 같은 보정 — 무명에서 발탁된 사람도)
//     예능인: 그해 가장 좋았던 반년 (n.vy) 2^((값 − 55) / 10) × 100 (고정이 없던 해는 0)
//     웹툰 · 웹소설 작가: 연재한 달 가운데 가장 좋았던 달 독자^0.45 × 순위 배수 (1위 1.25 · 3위까지 1.12 · 5위까지 1.05 — n.wr [해, 값])
//   판정 값 e = 올해 45% + 지난 판정 값 55% (한 해 공백은 '꾸준히'로 버티고 두 해 내리 공백 · 부진이면 내리막 — 가수는 6 : 4), 기록 칸은 가수와 같은 이름 (n.y1 · n.ye · n.yb · n.lo · n.fl)
//   시기 (mktPhases와 같은 차례): 신인 18달 · 내리막 = 자기 최고의 절반 아래 또는 분야 아래쪽 15%에 두 해 내리 (데뷔 3년 뒤부터) · 전성기 = 분야 위쪽 20% 안 + 자기 최고의 70% 이상 (내리막을 겪었으면 제2의 전성기) · 처음 판정 때 내리막은 그대로 · 떠오름 = 지난 판정보다 15% 넘게 올랐거나 떠오름인 채 데뷔 5년까지 · 그 밖 꾸준히
//   인기: 달마다 1.2%씩 식고 (내리막 +1.2% · 데뷔 한 해가 지났는데 한 해 넘게 공개작 없음 / 데뷔 반년이 지났는데 지금 고정 · 연재 없음 +0.8% · 쉬는 중 2.5%), 일의 성적이 '내 인기만큼의 기대'를 넘으면 오른다
//     배우 · 성우 작품 공개: 기대 52 + 인기 × 0.22 · 주연 (히트 6 · 평작 3 · 대흥행 +3 + (점수 + 연기 보정 − 기대) × 0.45/0.35) · 조연은 오를 때 0.6배 · 내릴 때 0.3배 (−8~+14)
//     예능 반년 점검: 기대 34 + 인기 × 0.24 · (화제 3.2 · 아니면 1) + (점수 − 기대) × 0.22, MC 1.15배 (−4~+7)
//     연재 반년: 기대 log10 독자 3.5 + 인기 × 0.032 (웹소설은 독자에 +0.3) · 순위 보너스 (1위 3.5 · 3위까지 2 · 5위까지 0.8) × 플랫폼 (소형 0.7 · 중형 1 · 대형 1.2) + (log 독자 − 기대) × 3.5 (−5~+8), 처음 1위는 2~5 × 플랫폼
//   모델은 그대로 (성적 기록이 없다 — '아직 정할 것' 14-6 "모델은 그대로"). 내리막 은퇴 주사위 (npcMonth — 인기 35 아래면 4%)도 그대로
//   기준값만 잰다 — 밸런스는 14-11 (봇: v341 코드와 같은 씨앗으로 나란히). 판정은 한 해 한 번 (mk.pv 배우 · 작가 · mk.pe 예능인 — 그해)
const MKP2 = {
  F: ['actor', 'voice', 'variety', 'webtoon', 'webnovel'],
  minM: 10, mix: [0.45, 0.55], top: 0.2, keep: 0.7, half: 0.5, lo: 0.85, loN: 2, loA: 36, up: 1.15, rk: 18, riseA: 60,
  act: { base: 50, step: 10, lead: 100, sup: 45, pf: 0.35, pfLo: -12, pfHi: 14 },
  ent: { base: 55, step: 10, mul: 100 },
  web: { pow: 0.45, r1: 1.25, r3: 1.12, r5: 1.05 },
  cool: 0.012, fall: 0.012, rest: 0.025, idle: 0.008, idleM: 12, entIdleM: 6, noise: 0.3,
  vPop: { exp0: 52, expK: 0.22, pf: 0.25, pfLo: -8, pfHi: 10, hit: 6, mid: 3, midSc: 55, big: 3, kHit: 0.45, kMid: 0.35, supUp: 0.6, supDn: 0.3, lo: -8, hi: 14 },
  ePop: { exp0: 34, expK: 0.24, hit: 3.2, mid: 1.0, k: 0.22, mc: 1.15, lo: -4, hi: 7 },
  wPop: { exp0: 3.5, expK: 0.032, nov: 0.3, k: 3.5, r1: 3.5, r3: 2.0, r5: 0.8, pMul: [0, 0.7, 1, 1.2], top1: [2, 5], lo: -5, hi: 8 },
};
// 이 분야의 시기 · 인기를 성적이 정하는가 (그 분야의 업계 일이 실제로 돌 때 — mktVField)
function mktPhF(s, n) { return !!n && MKP2.F.includes(n.f) && mktVField(s, n.f); }
// 12월 판정 (분야 하나 — y1Of: 그해 성적)
function mktPh2Run(s, L, y1Of) {
  const X = L.map(n => { const y1 = Math.round(y1Of(n) || 0); return { n, y1, e: n.ye != null ? Math.round(MKP2.mix[0] * y1 + MKP2.mix[1] * n.ye) : y1 }; });
  const D = Math.max(1, X.length - 1);
  for (const x of X) {
    if (milHold(s, x.n)) continue; // v461
    const n = x.n, e = x.e, hi = X.filter(z => z.e > e).length / D, low = X.filter(z => z.e < e).length / D;
    const age = s.t - npcD0(s, n), e0 = n.ye || 0, first = n.yb == null, prev = n.ph === 'rest' ? n.ph0 || 'rise' : n.ph;
    n.y1 = x.y1; n.ye = e; n.yb = Math.max(n.yb || 0, e);
    if (low < 1 - MKP2.lo) n.lo = (n.lo || 0) + 1; else delete n.lo;
    const p1 = age <= MKP2.rk && prev === 'rookie' ? 'rookie' : e < MKP2.half * n.yb || ((n.lo || 0) >= MKP2.loN && age > MKP2.loA) ? 'fall' : hi < MKP2.top && e > 0 && e >= MKP2.keep * n.yb ? 'peak'
      : first && prev === 'fall' ? 'fall' : prev === 'rookie' || (e0 > 0 && e > e0 * MKP2.up) || (prev === 'rise' && age <= MKP2.riseA) ? 'rise' : 'mid';
    if (p1 === 'fall' || prev === 'fall') n.fl = 1;
    const ph = p1 === 'peak' && n.fl ? 'peak2' : p1;
    if (n.ph === 'rest') { n.ph0 = ph; continue; }
    if (ph === n.ph) continue;
    const was = n.ph;
    npcPhase(s, n, ph);
    if (ph === 'peak2' && n.fl === 1) n.fl = 2;
  }
}
// 12월 (mktProdMonth — 연기대상 뒤): 배우 · 성우 · 웹툰 · 웹소설 작가
function mktPh2Year(s, mk) {
  const y = calY(s);
  if (mk.p1 == null || s.t - mk.p1 < MKP2.minM || mk.pv === y) return;
  mk.pv = y;
  const N = {}, byP = {}, A = {}, P = MKP2.act;
  for (const n of s.npc.L) { N[n.id] = n; if ((n.f === 'actor' || n.f === 'voice') && n.pi) byP[n.pi[0]] = n; }
  for (const v of mk.V || []) {
    if (!v.o || v.sc == null || !(v.at >= s.t - 12 && v.at < s.t) || !MKV.K[v.k]) continue;
    const f = MKV.K[v.k].f;
    for (const c of v.c) {
      const n = (c[2] && N[c[2]]) || byP[c[0]];
      if (!n || n.f !== f) continue;
      const a = mktVLv(s, c[0], 'acting') || n.sk || 35, q = v.sc + U.clamp((a - 55) * P.pf, P.pfLo, P.pfHi);
      A[n.id] = (A[n.id] || 0) + Math.pow(2, (q - P.base) / P.step) * (c[1] ? P.lead : P.sup);
    }
  }
  for (const f of ['actor', 'voice']) if (mktVField(s, f)) mktPh2Run(s, npcList(s, f), n => A[n.id] || 0);
  for (const f of ['webtoon', 'webnovel']) if (mktVField(s, f)) mktPh2Run(s, npcList(s, f), n => n.wr && n.wr[0] === y ? n.wr[1] : 0);
}
// 달마다 (npc.js npcMonth): 인기가 조금씩 식는다
function mktPopMonth(s, n) {
  if (n.ph === 'rest') { n.pop = U.clamp((n.pop || 1) * (1 - MKP2.rest), 1, 99); return; }
  const age = s.t - npcD0(s, n), mk = s.w.mk || {};
  const idle = n.f === 'actor' || n.f === 'voice' ? age >= MKP2.idleM && (!n.wk || s.t - n.wk.t >= MKP2.idleM)
    : n.f === 'variety' ? age >= MKP2.entIdleM && !(mk.E || []).some(e => e.c.includes(n.id))
    : age >= MKP2.entIdleM && !n.ws;
  const rate = MKP2.cool + (n.ph === 'fall' ? MKP2.fall : 0) + (idle ? MKP2.idle : 0);
  n.pop = U.clamp((n.pop || 1) * (1 - rate) + U.normal(0, MKP2.noise), 1, 99);
}
// 배우 · 성우 작품 공개 (mktVOpen): c = [사람, 주연이면 1, 업계 인물]
function mktVPop(s, n, v, c, hit, big) {
  const V = MKP2.vPop, ex = V.exp0 + (n.pop || 1) * V.expK, a = mktVLv(s, c[0], 'acting') || n.sk || 35, q = v.sc + U.clamp((a - 55) * V.pf, V.pfLo, V.pfHi);
  let d = (hit ? V.hit : v.sc >= V.midSc ? V.mid : 0) + (big ? V.big : 0) + (q - ex) * (hit ? V.kHit : V.kMid);
  if (!c[1]) d *= d >= 0 ? V.supUp : V.supDn;
  n.pop = U.clamp((n.pop || 1) + U.clamp(d, V.lo, V.hi), 1, 99);
}
// 예능 반년 점검 (mktEApply): sc 프로그램 성적, mc 진행자
function mktEPop(s, n, sc, mc) {
  const E = MKP2.ePop, ex = E.exp0 + (n.pop || 1) * E.expK;
  const d = ((sc >= MKE.hit ? E.hit : E.mid) + (sc - ex) * E.k) * (mc ? E.mc : 1);
  n.pop = U.clamp((n.pop || 1) + U.clamp(d, E.lo, E.hi), 1, 99);
}
// 연재 (mktWMonth): 그해 성적 · 반년마다 인기 (top: 처음 1위)
function mktWRk(r, W) { return r === 1 ? W.r1 : r > 0 && r <= 3 ? W.r3 : r > 0 && r <= 5 ? W.r5 : 0; }
function mktWRec(n, y, ws, r) {
  const W = MKP2.web, v = Math.round(Math.pow(Math.max(1, ws.rd), W.pow) * (mktWRk(r, W) || 1));
  if (!n.wr || n.wr[0] !== y) n.wr = [y, v]; else if (v > n.wr[1]) n.wr[1] = v;
}
function mktWPop(s, n, ws, r, top) {
  const W = MKP2.wPop, pm = W.pMul[ws.p] || 1;
  if (top) { n.pop = U.clamp((n.pop || 1) + U.fl(W.top1[0], W.top1[1]) * pm, 1, 99); return; }
  const lr = Math.log10(Math.max(100, ws.rd)) + (n.f === 'webnovel' ? W.nov : 0), ex = W.exp0 + (n.pop || 1) * W.expK;
  n.pop = U.clamp((n.pop || 1) + U.clamp(mktWRk(r, W) * pm + (lr - ex) * W.k, W.lo, W.hi), 1, 99);
}
