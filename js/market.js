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
  if (!w.mk) w.mk = { v: MKT_V, c: 0, S: [], bw: null };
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
function mktTag(x, e) { x.m = e.co ? 2 : e.wj ? 3 : e.sd ? 4 : 1; x.a = e.nm || e.who || x.a || ''; }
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
  const mk = mktEnsure(s), W1 = mktW(s.t, 0) - 1, W0 = Math.max(mk.bw != null ? mk.bw + 1 : W1 - 3, W1 - 3);
  for (let W = W0; W <= W1; W++) for (const x of mktChart(s, W)) { const e = x.e; if (!e.bp || x.r < e.bp) e.bp = x.r; e.wn = (e.wn || 0) + 1; if (x.r === 1) e.n1 = (e.n1 || 0) + 1; }
  mk.bw = W1;
  // 나온 지 한 주가 지났는데 지난주에 바닥을 못 넘은 곡은 뺀다 (다시 오르지 않는다 — 내 쪽 곡은 평가 중(8주)에는 둔다: 입소문 · 화제로 다시 오를 수 있다)
  mk.S = mk.S.filter(e => { const i = W1 - e.w0; if (i < 1) return true; if (i > MKT.old) return false; if (e.m && i < 8) return true; return mktPw(e, W1) >= MKT.floor; });
}
// 자녀에게 넘길 때: 달 번호가 D만큼 바뀐다 (npc.js npcCarry)
function mktCarry(mk, D) {
  if (!mk) return;
  //   내 쪽 곡은 지난 주인공의 곡이 된다 (m 9 — 차트에는 남고 '(나)'는 떼어진다. 자녀가 이어받은 회사의 곡은 창을 그릴 때 다시 '내 회사'가 된다 — 켄고 검수)
  for (const e of mk.S) { e.w0 += D * 4; if (e.m) e.m = 9; }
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
    return `<div class="mkc-r${me(x) ? ' me' : ''}${x.r === 1 ? ' top' : ''}"><div class="mkc-n">${x.r}</div><div class="mkc-d ${d[0]}">${d[1]}</div><div class="mkc-t"><b>${U.esc(e.n)}</b><span>${ic} ${U.esc(e.a)}${me(x) ? ` (${e.m === 1 || e.m === 4 ? '나' : e.m === 2 ? '내 회사' : '참여곡'})` : ''}</span></div><div class="mkc-x">${W - e.w0 + 1}주째<br>최고 ${bp}위</div></div>`;
  };
  const top = L.slice(0, 10), mine = L.filter(x => me(x) && x.r > 10).slice(0, 3);
  let h = `<div class="m-title">🎵 이번 주 차트<span class="mkc-wk">${mktWName(s, W)}</span></div>`;
  h += top.length ? `<div class="mkc">${top.map(row).join('')}</div>` : `<p class="sr-p">이번 주에는 차트에 오른 곡이 없다.</p>`;
  if (mine.length) h += `<div class="mkc-sep">10위 밖</div><div class="mkc">${mine.map(row).join('')}</div>`;
  return h;
}
