'use strict';
// ───── v381 (14-9): 세계 가수의 앨범 ─────
// 사용자 2026-12-17 (네 번째 답 2 "추천대로" — 세계 가수도 실제 수록곡으로 · "저장 크기를 포기하더라도 디테일 살리는 게 최우선이야") · "세계와 내 규칙을 이걸로 통일해줘" · 2026-12-19 "좋아, 시작" (기획-v381.md)
// 예전 (v380까지): 업계 가수 (아이돌 그룹 · 솔로 가수 · 밴드 — npc.js)는 달마다 컴백 주사위를 굴렸고 (아이돌 0.13 · 솔로 0.19 · 밴드 0.2), 곡은 타이틀 하나의 힘뿐이었다. 수록곡은 팬덤이 큰 팀의 곡에 자동으로 한두 곡 붙었다 (market.js MKT.bs)
// 이제 플레이어 앨범과 같은 규칙으로 앨범을 만든다: 규모를 정하고 (music.js agSizeAuto) → 한 달 뒤 세계의 실제 작곡가들 곡에서 고르고 (waPick) → 규모만큼 만들어 (album.js ALB_SIZE — 기획부터 5 · 5 · 6 · 7달) → 발매 (waRelease) → 규모만큼 쉰다
//   팬 · 실물 · 평가 · 정규 간격 · 실패 이탈 · 제작비 · 음원 몫도 같은 식 (album.js albRes · music.js myAlbGain · myAlbFlop · myAlbSaleM). 소속사 크기는 느는 팬의 배수로 (music.js TIER_FAN_M 0.6 · 1 · 2.4) · 데뷔 팬도 같은 표 (TIER_DEB_F × 멤버 배수)
//   수록곡은 실제 곡 하나하나가 차트에서 겨룬다 — 힘은 그 곡 완성도로 (music.js chartBsX — 플레이어와 같다)
// 업계 기록 n에 붙는 것
//   n.alb 만들고 있는 앨범 { id 앨범 번호, sz 규모, at 기획한 달, rel 나올 달, w 그달 몇째 주 (0~3), ag 만드는 회사 자리 ('ag:번호' — 소속 없음은 ''), db 데뷔작, dl 밀린 달 수
//     곡이 정해지면: c 컨셉, sg 곡 목록 (타이틀이 맨 앞), by 타이틀을 만든 사람 [작곡, 작사, 프로듀서, 안무], ss 세션 [기타, 베이스, 건반, 드럼] (v512), dq 타이틀 힘에 더할 몫, due 제작비 (발매 때 나간다) }
//   n.anx 다음 앨범을 기획할 달 · n.lastFull · n.lastSize · n.aFlops · n.relT 지난 앨범 (플레이어 회사 그룹의 lastFull · lastSize · flops · relT와 같은 뜻)
//   n.disc 낸 앨범 (오래된 것부터 · 하나도 지우지 않는다): { id, y · m 낸 해 · 달 (1~12), z 규모, c 컨셉, s 곡 [[제목, 작곡가 번호, 작곡가 이름, 완성도, 최고 순위 (0 — 차트 밖), 차트에 든 주 수, 역주행한 주]], e 평가 (0~100), j 판정 (0 실패 · 1 무난 · 2 성공), al 판매 장수, rv 매출, an 낸 회사 이름, db 데뷔작 · ff 첫 정규 · cl 명반 · n1 음원 1위 주 수 · s1 음악방송 1위 }
//     앨범 이름은 플레이어 앨범처럼 타이틀곡 이름
//   n.a0 세계가 생기기 전 (예전 저장이면 이 버전 전)부터 활동하던 가수 — 그때 앨범은 기록이 없다 (지어내지 않는다). '첫 정규' 표시를 붙이지 않는다
// s.w.wan 앨범 번호 차례 · s.w.waq 소속사 크기마다 타이틀 완성도의 이동 평균 [무소속, 소형, 중형, 대형]
// 시장 차트 줄 (s.w.mk.S — market.js)에는 al 앨범 번호 · bi 곡 차례 · ag 만든 회사 · vp 수록곡 순수 점수 (역주행할 수 있는 곡만) · vz 역주행한 주 · vs 그때 대중 청취가 더 붙는다
// v382: 곡은 회사의 A&R 팀이 달마다 채우는 곡 창고에서 꺼낸다 (아래 waStkRun · waCands). 소속 없는 가수만 그때그때 받는다 (waDemos)
//   n.sig 대표 컨셉 · n.cRun 같은 분위기를 이어 낸 횟수 (플레이어 회사 그룹의 sig · cRun과 같은 뜻)
//   n.alb.sg의 여덟째 칸 (g[7]): 플레이어 회사가 놓친 곡 표시 (album.js stkBack의 ls — 차트에 오르면 알리고 지운다: waLost)
const WAL = {
  ear: [9, 8, 6.5, 5],                // 후보 곡을 듣는 귀의 흔들림 (무소속 · 소형 · 중형 · 대형)
  open: [5, 9, 13, 17], nm: [0, 0, 3, 4], cp: 6, // 모이는 곡 수: 두루 받는 곡 · 이름난 작곡가 · 송캠프 (album.js ALB_SRC와 같은 값)
  xw0: [1.5, 1, 0.7, 0.7], xwS: [1.3, 1, 1, 1], // 규모 무게에 더 곱하는 값: 소속 없는 가수 · 소속 솔로 가수
  sd: 6.4, k: 0.35,                   // 타이틀 힘: 그날의 흔들림 · 같은 크기 회사의 평균보다 완성도가 1 높을 때마다 더하는 몫 (둘을 합친 흔들림은 예전의 7과 같다)
  rep: 0.3,                           // 앨범 평판 (성공 +1 · 3 · 6 · 12 / 실패 -1 · 2 · 5 · 10)을 세계 회사 평판에 넣는 배수
  lost: 10,                           // 우리 회사 창고에서 기한이 지나 돌아간 곡은 이 순위 안에 들었을 때만 놓친 곡으로 알린다 (떨어뜨린 · 고르지 않은 · 돌려보낸 곡은 차트에 들면)
  hold: 6,                            // 쉬느라 이만큼 밀리면 만들던 앨범을 접는다
};
function waMus(n) { return !!NPC_FANM[n.f]; }
// 만드는 회사: { k 자리 열쇠 ('' — 소속 없음), id 회사 번호, t 크기, r 평판 }
function waAg(s, n) {
  const k = n.ag && n.ag !== '소속 없음' && typeof wcoKeyOf === 'function' ? wcoKeyOf(n.ag) : null, id = k && k.slice(0, 3) === 'ag:' ? k.slice(3) : '';
  if (!id || !AG[id]) return { k: '', id: '', t: 0, r: 0, nm: '' };
  const c = wcoOn(s) && s.w.C[k], t = AG[id].tier || 1;
  return { k, id, t, nm: AG[id].n, r: c && c.r != null ? c.r : WCO.r0[t] };
}
function waFirst(n) { return !n.a0 && !(n.disc && n.disc.length); } // 첫 앨범인가
// ── ① 기획: 규모 (플레이어가 소속된 남의 회사와 같은 함수 — 성향 · 기조 · 형편 · 최근 부진 · 남은 계약). 계약이 짧아 아무것도 못 내면 null
function waSize(s, n, deb, at) {
  const a = waAg(s, n);
  return agSizeAuto(s, { ag: a.id, tier: a.t, fans: npcFans(n), debut: deb, band: n.f === 'band', H: n, mon: s.t - npcD0(s, n), flops: n.aFlops || 0, rem: n.ce != null ? n.ce - (at != null ? at : s.t) : null, xw: !a.k ? WAL.xw0 : n.f === 'solo' ? WAL.xwS : null });
}
// pre: 데뷔조 동안 만들어 둔 아이돌 그룹의 데뷔 앨범 (music.js idolAlbStart와 같게 — 다음 달에 나온다)
//   v396 it: 반기 계획의 컴백 (cbplan.js — 규모 · 컨셉을 그대로 쓴다). 디지털 싱글은 기획 달이 없어 그달에 곡까지 정한다
function waPlan(s, n, pre, it) {
  const deb = waFirst(n), sz = it ? it.z : waSize(s, n, deb);
  if (!sz) return null;
  const w = wEnsure(s);
  n.alb = { id: 'a' + (w.wan = (w.wan || 0) + 1).toString(36), sz, at: s.t, rel: s.t + (pre ? 1 : albLen(sz)), w: U.int(0, 3), ag: waAg(s, n).k };
  if (deb) n.alb.db = 1;
  if (it) { cpGo(s, n, it); n.alb.pc = it.c; if (it.kp && it.kp.c || n.pm && n.pm.length > 4 && n.pm[0] === 'con' && it.c !== n.pm[2]) n.alb.kc = 1; } // kc: 들어준 요청 · 재계약 때 약속한 새 컨셉
  if (pre || !albSz(sz).pl) waPick(s, n);
  return n.alb;
}
// 막 데뷔한 가수
function waDebut(s, n) { n.disc = n.disc || []; n.aFlops = 0; if (!waPlan(s, n, n.f === 'idolg')) n.anx = s.t; }
// 일정이 없는 가수 (처음 세계 · 이 버전 전의 저장): 지난 앨범은 모르니 비우고, 다음 앨범까지의 일정을 한 주기 안의 아무 때로 흩는다
function waInit(s, n) {
  const mon = s.t - npcD0(s, n), band = n.f === 'band';
  if (mon <= 1 && !n.a0) { waDebut(s, n); return; }
  n.a0 = 1; n.disc = n.disc || []; n.aFlops = 0;
  if (n.lastFull == null && mon >= 36 && npcFans(n) >= (band ? 3e4 : 1e5)) n.lastFull = s.t - U.int(6, 30);
  n.lastSize = waSize(s, n, false, -1e6) || 'sg';
  const R = albSz(n.lastSize).rest, rest = U.int(R[0], R[1]), sz = waSize(s, n, false), T = rest + albLen(sz || 'sg'), p = U.int(1, T); // p: 지난 앨범을 낸 지 몇 달 (T — 이달에 나온다)
  if (n.lastSize === 'full' && mon > p) n.lastFull = s.t - p;
  if (!sz || p < rest || n.ph === 'rest') { n.anx = s.t + Math.max(1, rest - p); return; }
  const w = wEnsure(s), q = p - rest;
  n.alb = { id: 'a' + (w.wan = (w.wan || 0) + 1).toString(36), sz, at: s.t - q, rel: s.t - q + albLen(sz), w: U.int(0, 3), ag: waAg(s, n).k };
  if (q >= albSz(sz).pl) waPick(s, n); // 기획 달이 지났으면 곡까지 (디지털 싱글은 바로)
}
// ── ② 곡: 세계의 실제 작곡가가 쓴 후보 곡 [{ u 곡 번호, cid · by 작곡가, q 완성도, c 컨셉, price 곡값, title 제목 (창고 곡만), z 창고 곡, fav 더 챙겨 보는 몫 }]
//   완성도는 플레이어 앨범의 데모곡과 같은 식 (album.js albSong: 작곡 실력 · 컨셉 숙련도 · 운, 작은 회사에는 아껴 둔 곡을 주지 않는다 · 멤버 곡은 albDemos의 'mem')
let WA_FC = null;
// 이름 없는 신인 대신: 작곡을 배웠지만 지금 일이 없는 세계 사람 (작곡 18~44 — npc.js msFree와 같은 조건). 한 달에 한 번 모은다
function waNewC(s) {
  if (!WA_FC || WA_FC.w !== s.w || WA_FC.t !== s.t) {
    msFC(s);
    const y = calY(s);
    WA_FC = { w: s.w, t: s.t, L: MS_FC.L.filter(r => wPick(s, r.id, r) && (r.st === 1 || r.st === 3) && r.sk && r.sk.compose && r.sk.compose[0] >= 18 && r.sk.compose[0] <= 44 && y - r.by >= 18 && y - r.by <= 60) };
  }
  return WA_FC.L;
}
function waCmp(s, used, nw) { // 작곡가 한 사람: nw 신인 (모자라면 명단의 작곡가)
  const ok = r => r && !used.has(r.id) && r.st !== 2 && r.sk && r.sk.compose, A = nw ? waNewC(s) : null, M = s.w.ms.c;
  if (A && A.length) for (let i = 0; i < 6; i++) { const r = U.pick(A); if (ok(r) && !r.sj && !r.tm && !r.ag) return r; }
  for (let i = 0; i < 12; i++) { const r = M.length ? s.w.P[U.pick(M)] : null; if (ok(r)) return r; }
  return null;
}
// v382: 곡 하나 (album.js albSong과 같은 식 — 작곡 실력 · 컨셉 숙련도 · 운, 작은 회사에는 아껴 둔 곡을 주지 않는다 · 곡값). kind: open 두루 받는 곡 · name 따로 맡긴 곡 · camp 송캠프
//   제목은 어느 회사가 남길 때 짓는다 (그 뒤로 바뀌지 않는다)
function waPrice(L, m, fm, kind, t) { return Math.round((100 + L * L * 1.2 + m * 2) * (1 + Math.log10(1 + fm) / 12) * (kind === 'name' ? 1.2 : 1) * ALB_PRICE_M[t] / 10) * 10 * 1e4; } // 곡값: L 작곡 · m 숙련도 · fm 이름값 · t 회사 크기 (v530 — 플레이어의 곡도 cmp.js)
function waSong(s, r, c, kind, a) {
  const x = s.people[r.id], m = (x ? coCm(x) : wCmOf(r.id))[c], L = r.sk.compose[0], cap = 40 + a.t * 10 + a.r / 8;
  const q0 = U.clamp(L * 0.6 + (m - 30) / 6 + U.normal(0, 7) + 4 + (kind === 'name' ? 2 : kind === 'camp' ? 1 : 0), 5, 90);
  const price = waPrice(L, m, msFame(r, 'c') * (r.sj ? 1 : 0.2), kind, a.t);
  return { u: sgNo(s), cid: r.id, by: r.n, q: Math.round(q0 > cap ? cap + (q0 - cap) * 0.3 : q0), c, m, price, src: kind, b: s.t };
}
// 두루 받는 곡의 컨셉: 쓰는 사람이 가장 잘하는 컨셉이거나 아무 컨셉 (albSong의 'open'과 같게). cs: 주문한 컨셉 (없으면 여덟 가지 다)
function waOpenC(s, r, cs, CL) { const cm = s.people[r.id] ? coCm(s.people[r.id]) : wCmOf(r.id); return U.chance(0.5) ? U.pick(cs) : U.chance(0.6) ? CL.slice().sort((x, y) => cm[y] - cm[x])[0] : U.pick(CL); }
// 멤버가 쓴 곡: 아이돌 그룹은 작곡하는 멤버 둘까지 한 곡씩, 밴드 · 곡을 쓰는 솔로는 셋까지 여러 곡 (더 챙겨 본다)
function waMemD(s, n, c, need) {
  const own = n.f === 'band' || n.f === 'solo', W = (n.pi || []).map(id => s.w.P[id]).filter(r => r && !(n.mo && n.mo.includes(r.id)) /* v462 */ && r.sk && r.sk.compose && r.sk.compose[0] >= 20).sort((x, y) => y.sk.compose[0] - x.sk.compose[0]).slice(0, own ? 3 : 2), out = [];
  const per = own && W.length ? Math.ceil((need + 1) / W.length) : 1;
  for (const r of W) for (let i = 0; i < per; i++) out.push({ u: sgNo(s), cid: r.id, by: r.n, q: Math.round(U.clamp(r.sk.compose[0] * 0.85 + U.normal(0, 7), 5, 90)), c, m: null, price: 0, src: 'mem', b: s.t, fav: own ? 6 : 0 });
  return out;
}
// 그룹을 먼저 정하고 받는 곡: 이름난 작곡가에게 따로 (둘을 알아보고 더 잘하는 쪽 — 중형 반 · 대형 열에 여덟) · 송캠프 (대형 열에 넷)
function waAskD(s, c, a, used) {
  const out = [], t = a.t, add = (r, k) => { used.add(r.id); out.push(waSong(s, r, c, k, a)); };
  if (t >= 2 && U.chance(t >= 3 ? 0.8 : 0.5)) for (let i = WAL.nm[t]; i > 0; i--) { const r = waCmp(s, used), r2 = waCmp(s, used), b = r && r2 && r2.sk.compose[0] > r.sk.compose[0] ? r2 : r; if (!b) break; add(b, 'name'); }
  if (t >= 3 && U.chance(0.4)) for (let i = WAL.cp; i > 0; i--) { const r = waCmp(s, used, !U.chance(0.5)); if (!r) break; add(r, 'camp'); }
  return out;
}
// 소속 없는 가수: 회사 창고가 없어 그때그때 곡을 받는다 (멤버 곡 · 두루 받는 곡 · 모자라면 같은 작곡가의 다른 곡까지)
function waDemos(s, n, a, cs, need) {
  const out = waMemD(s, n, cs[0], need), used = new Set(), CL = n.f === 'idolg' ? TRENDS : TRENDS.filter(c => CONCEPT_FIT[c] !== 'young'), pn = 0.25 + a.t * 0.17, open = u => { const r = waCmp(s, u, !U.chance(pn)); if (!r) return false; u.add(r.id); out.push(waSong(s, r, waOpenC(s, r, cs, CL), 'open', a)); return true; };
  for (let i = Math.max(1, WAL.open[a.t] + U.int(-1, 1)); i > 0; i--) if (!open(used)) break;
  for (let i = 0; out.length < need + 2 && i < 40; i++) if (!open(new Set())) break;
  return out;
}
// ───── v382 (14-9): 세계 음악 기획사의 곡 창고 ─────
// 사용자 2026-12-17 ~ 12-20: "A&R 팀은 … 상시로 일을 하면서 좋은 곡들을 … 추려내고, 추려진 곡들을 팀장이 한 번 더 거른 후에 남은 모든 곡들을 어울리는 그룹에게 나누는 일을 반복하는 형태" · "세계와 내 규칙을 이걸로 통일해줘" · "2/4/6으로 ㄱㄱ" (기획-v382.md)
//   회사마다 달마다 A&R 팀 (worldco.js c.anr)이 곡을 듣고 거르고 나눈다 — 플레이어 회사와 같은 함수 (album.js stkRun). 창고는 그 회사 기록의 c.stk (플레이어 회사의 t.f.music.stk와 같은 꼴 — 맡고 돌려줄 때 그대로 오간다)
//   앨범의 곡은 그 가수의 창고 + 빌린 미배정 곡 + 팀장 심사를 지난 창고 밖 곡 (따로 맡긴 곡 · 송캠프 · 멤버 곡)에서 고른다 (waPick)
// 그 가수의 컨셉 궁합 (album.js albFit과 같은 식 — 세계 기록으로). 재능 · 특기를 모르는 멤버는 빼고, 다 모르면 무난하다. '큐티' · '하이틴'은 어린 아이돌 그룹만
let WA_FT = null;
function waFitW(s, n) {
  if (!WA_FT || WA_FT.w !== s.w || WA_FT.t !== s.t) WA_FT = { w: s.w, t: s.t, M: new Map() };
  let o = WA_FT.M.get(n.id); if (o) return o;
  const P = (n.pi || []).map(id => s.w.P[id]).filter(Boolean), y = calY(s), A = P.length ? P.reduce((a, r) => a + y - r.by, 0) / P.length : 25, T = P.filter(r => r.tl).map(r => wTalR(s, r)), K = P.filter(r => r.sk), w = b => b >= 1 ? '잘 어울린다' : b <= -1 ? '안 어울린다' : '무난하다', G = '무난하다';
  o = {};
  for (const c of TRENDS) {
    const F = CONCEPT_FIT[c];
    if (F === 'young') o[c] = n.f !== 'idolg' || A + 1 >= 25 ? '나이에 안 맞는다' : w(U.clamp(21 - A, -4, 4));
    else if (F === 'rap') { const r = K.length ? K.reduce((a, q) => a + (q.sk.rap ? q.sk.rap[0] : 0), 0) / K.length : 20; o[c] = r >= 30 ? '잘 어울린다' : r >= 15 ? G : '안 어울린다'; }
    else o[c] = !T.length ? G : w(F.reduce((a, k) => a + (T.reduce((x, t) => x + (t[k] || 50), 0) / T.length - 50) * 0.2, 0) / F.length);
  }
  WA_FT.M.set(n.id, o);
  return o;
}
// 대표 컨셉 (n.sig): 멤버에게 잘 어울리는 컨셉 가운데 하나, 없으면 무난한 것 (세계 번호 · 가수 번호로 정한다). 플레이어 회사에 있던 그룹은 그때의 대표 컨셉 그대로
function waSig(s, n) {
  if (n.sig) return n.sig;
  const W = waFitW(s, n), O = TRENDS.filter(c => CONCEPT_FIT[c] !== 'young' || n.f === 'idolg' && W[c] === '잘 어울린다'), g = O.filter(c => W[c] === '잘 어울린다'), L = g.length ? g : O.filter(c => W[c] === '무난하다'), R = seedRnd(idSeed(s.w.id + ':sig:' + n.id));
  return n.sig = (L.length ? L : O)[Math.floor(R() * (L.length || O.length))];
}
// 창고를 나눌 때 그룹 대신 쓰는 값 (company.js myStkG처럼): 곡을 아직 안 정한 가수가 가장 급하고, 만드는 중인 가수는 뒤로
function waStkG(s, n) {
  const A = n.alb;
  return { id: n.id, name: n.n, sig: waSig(s, n), cRun: n.cRun, alb: null, cbQ: !!(A && !A.sg), nextCb: A ? 99 : cpLeft(s, n, Math.max(0, (n.anx != null ? n.anx : s.t) - s.t)), relT: n.relT, pc: A ? A.pc : cpNextC(n) /* v396: 다음 앨범에 정해 둔 컨셉 */, fit: c => waFitW(s, n)[c] };
}
// 그 회사에 플레이어가 소속 가수로 있으면 플레이어의 팀도 같이 곡을 나눠 받는다 (열쇠 me:idol · me:solo · me:band). 앨범은 music.js가 만들고, 곡은 여기 창고에서 나온다 (album.js albNpc → waMyD)
function waStkMe(s, k) {
  const id = k.slice(3), T = s.tracks || {}, out = [], add = (key, t, H, name, sig, P, next) => out.push({ id: key, name, sig, cRun: H.cRun, alb: null, cbQ: false, nextCb: t.alb ? 99 : cpLeft(s, H, Math.max(0, next || 0)), relT: H.relT, pc: cpNextC(H), fit: c => albFit(s, P, c) });
  const i = T.idol, o = T.solo, b = T.band;
  if (i && i.st === 'active' && i.ag === id && i.g) add('me:idol', i, i.g, i.g.name, i.g.sig, idolPpl(s, i.g), i.nextCb);
  if (o && o.st === 'signed' && o.ag === id) add('me:solo', o, o, actName(s, 'solo'), null, musPpl(s, 'solo'), o.nextRel);
  if (b && b.st === 'signed' && b.ag === id && b.b) add('me:band', b, b.b, b.b.name, null, musPpl(s, 'band'), b.nextRel);
  return out;
}
// 플레이어 팀 앨범의 후보: 그 창고 + 어울리는 미배정 (모자란 만큼) → { B, D 곡들, sd 팀장의 귀, bar 창고 밖 곡의 심사 기준, nm 회사 }. 세계 기록이 없는 회사 (외국 · 플레이어가 맡은 회사)면 null
function waMyD(s, agId, key, need, deb) {
  const k = 'ag:' + agId, sl = wcoOn(s) && wcoSlot(k); if (!sl || !warOn(sl) || !s.w.C[k] || wcoMine(s, k)) return null;
  const g = waStkMe(s, k).find(g => g.id === key), B = waStkBox(s, k); if (!g) return null;
  return Object.assign({ B, nm: sl.n, D: waBoxD(s, B, g, need, deb).filter(d => !cmpBy(s, d.u)) /* v530: 작곡가로 보낸 내 곡은 내 앨범에 섞지 않는다 (소속 회사의 곡은 cmp.js cmpMonth가 거둔다) */ }, waBar(s, k, B.songs.filter(z => z.g === key), sl.t));
}
// 소속사가 컨셉을 정할 때 (음악 기획사만): 회사가 고른 컨셉의 곡이 창고 (그 팀 몫 + 미배정)에 없으면, 창고에 좋은 곡이 많은 컨셉으로 (업계 가수의 waCands와 같은 무게). 세계 기록이 없는 회사 · 쓸 곡이 없으면 c 그대로
function waMyC(s, agId, key, c) {
  const k = 'ag:' + agId, sl = wcoOn(s) && wcoSlot(k); if (!sl || !warOn(sl) || !s.w.C[k] || wcoMine(s, k)) return c;
  const g = waStkMe(s, k).find(g => g.id === key), B = waStkBox(s, k); if (!g) return c;
  const ok = x => coStkScore(s, g, x) != null, cnt = x => B.songs.filter(z => z.c === x && (z.g === key || !z.g)).length; if (cnt(c) && ok(c)) return c;
  const K = TRENDS.filter(x => ok(x) && cnt(x)); return K.length ? U.wpick(K, x => 1 + Math.min(3, cnt(x)) + (x === g.sig ? 1 : 0)) : c;
}
// 곡을 정한 뒤: 실은 창고 곡은 창고에서 빠지고 (작곡가는 이 앨범으로 아는 사람이 된다), 안 실린 창고 밖 곡은 작곡가에게
function waMyUse(s, W, picks, five, cut) {
  const on = new Set(picks.map(d => d.z).filter(Boolean)); W.B.songs = W.B.songs.filter(z => !on.has(z));
  for (const d of picks) if (d.z && typeof coStkMeet === 'function') coStkMeet(s, d);
  for (const d of five) if (!d.z && !picks.includes(d)) stkBack(s, d, W.nm, 'c', s.t);
  for (const d of cut || []) stkBack(s, d, W.nm, 'k', s.t);
  for (const id of new Set(picks.map(d => d.src !== 'mem' && !d.me ? d.cid : null))) if (id) sgMem(s, id, W.nm, 1);
  for (const d of [...five, ...picks]) delete d.z;
}
// 창고에서 뽑을 수 있는 곡: 그 가수의 창고 + 어울리는 미배정 (need에 모자란 만큼 · 팀장 값 높은 순) + 데뷔면 같은 회사 다른 가수의 창고 (세 곡 넘게 있는 곳에서만)
function waBoxD(s, B, g, need, deb) {
  const ok = c => coStkScore(s, g, c) != null, cp = z => ({ z, u: z.u, cid: z.cid, by: z.by, q: z.q, c: z.c, m: z.m, price: z.price, title: z.title, ls: z.ls, src: 'stk' }), D = B.songs.filter(z => z.g === g.id && g.fit(z.c) !== '나이에 안 맞는다').map(cp);
  const bor = L => { for (const z of L.slice().sort((x, y) => y.v - x.v)) { if (D.length >= need) break; D.push(cp(z)); } };
  bor(B.songs.filter(z => !z.g && ok(z.c)));
  if (deb && D.length < need) { const N = {}; for (const z of B.songs) if (z.g) N[z.g] = (N[z.g] || 0) + 1; bor(B.songs.filter(z => z.g && z.g !== g.id && ok(z.c)).sort((x, y) => y.v - x.v).filter(z => N[z.g] > 3 && N[z.g]--)); }
  return D;
}
// 창고 밖 곡의 심사: 팀장의 귀 · 그 가수 창고 곡을 다시 들은 값의 가운데 (없으면 회사 크기 차례 — company.js coStkBar와 같게)
function waBar(s, k, own, t) { const T = waStkWho(s, k, true).lead, sd = T ? T.sd : WAL.ear[t], m = stkBarV(own.map(z => z.q + U.normal(0, sd))); return { sd, bar: m != null ? m : STK_BAR[t] }; }
// v383: 이달 곡을 듣는 사람들 → { lead 팀장의 귀, mem 담당자들의 귀, pl 플레이어의 귀 (그 회사 A&R 직원이고 이달 일했을 때 — any면 일을 안 한 달도) }. 팀장 자리가 비었거나 팀장인 플레이어가 쉬는 달은 가장 잘 듣는 담당자가 대신 거른다 · 담당자인 플레이어뿐이면 혼자 듣고 고른다
function waStkWho(s, k, any) {
  const A = s.w.C[k].anr || [], ear = id => id && wcoAlive(s, id) ? warEar(s, id) : null, seat = warMe(s, k), pl = seat && (any || anrWk(s)) ? { id: s.me, sd: albEarOf(me(s)) } : null;
  let lead = seat === 2 ? pl : ear(A[0]), mem = A.slice(1).map(ear).filter(Boolean);
  if (!lead && mem.length) { lead = mem.reduce((a, b) => b.sd < a.sd ? b : a); mem = mem.filter(x => x !== lead); }
  if (seat === 1 && pl) { if (lead) mem.push(pl); else lead = pl; }
  return { lead, mem, pl };
}
function waStkBox(s, k) { const c = s.w.C[k]; return c.stk || (c.stk = { last: s.t - 1, seq: 0, songs: [], rec: null }); }
// 그 회사에서 곡을 나눠 받는 가수들 (쉬는 가수는 빼고)
function waStkGs(s, k, N) { return N.filter(n => n.ph !== 'rest').map(n => waStkG(s, n)).concat(waStkMe(s, k)); }
// 한 회사의 한 달 일. N: 그 회사 소속 가수들 · seed: 처음 세계를 만들 때 지난 달 몫
//   v383: 플레이어가 그 회사 A&R 직원이면 플레이어도 함께 듣고 고른다. 고르는 창을 띄우는 달은 듣기까지만 하고 (musicstaff.js anrPkOpen), 창에 답하면 fin { R 고른 결과, lead 팀장으로 골랐나, to 넣을 가수 }로 다시 불러 나머지를 마친다 (그달 몫은 now 그대로)
function waStkRun(s, k, N, now, seed, fin) {
  const B = waStkBox(s, k), c = s.w.C[k], sl = wcoSlot(k); if (!seed && !fin && B.last >= now) return;
  B.last = Math.max(B.last, now);
  const nm = sl.n, t = sl.t, a = { t, r: c.r != null ? c.r : WCO.r0[t] }, pn = 0.25 + t * 0.17, me = waStkMe(s, k), gs = waStkGs(s, k, N), W = fin ? { lead: null, mem: [], pl: fin } : waStkWho(s, k), on = !!warMe(s, k) || !!fin, ld = fin ? fin.lead : W.pl && warMe(s, k) === 2;
  let low = 999, px = seed || fin ? null : cmpHear(s, k, now); // v530: 이 회사가 이달 들을 플레이어의 곡 (cmp.js)
  const mk = u => { if (px) { const z = px; px = null; u.push(s.me); return cmpSong(s, z, t); } let r = null; const no = { has: id => u.includes(id) }; for (let i = 0; i < 3; i++) { r = waCmp(s, no, !U.chance(pn)); if (!r || sgOk(s, r.id, nm)) break; } if (!r) return null; u.push(r.id); return waSong(s, r, waOpenC(s, r, TRENDS, TRENDS), 'open', a); };
  const x = { co: nm, mk, old: u => sgTake(s, nm, u, now), keepF: seed || fin ? null : up => wcoRsKeep(s, k, warHr(s, k), up, W.pl) /* v483 */ }, name = L => { const T = B.songs.map(z => z.title); for (const d of L) if (!d.title) { d.title = waTitle(s, d.c, T); T.push(d.title); } };
  if (W.pl && !fin && anrWin(s)) { const G = stkCollect(s, x, W.lead, W.mem, W.pl); name(G.L); anrPkOpen(s, k, now, W, G, gs, B); return; }
  const anr = on ? s.tracks.anr : null;
  stkRun(s, B, {
    gs, ids: new Set(N.map(n => n.id).concat(me.map(g => g.id))), lk: new Set(), lead: W.lead, mem: W.mem, x, R: fin && fin.R,
    to: fin && fin.to,
    //   플레이어 몫의 표시 (z.pa 1 올린 곡 · 2 팀장으로 남긴 곡, z.pn 직장 번호 — 앨범에 실리면 musicstaff.js anrAlb가 따라간다)
    got: R => { name(R.kept); for (const d of R.kept) { if (seed && d.b > now) d.b = now; if (W.pl && (ld || d.up === s.me)) { d.pa = ld ? 2 : 1; d.pn = anr.no; } low = Math.min(low, d.q); } },
    //   놓친 곡: 플레이어가 다니는 회사의 팀이 떨어뜨린 곡은 내 회사 (company.js coStkRun)와 같은 조건으로 표시한다 (a 직장 번호 · me 플레이어가 떨어뜨렸나)
    back: (z, w, p) => stkBack(s, z, nm, w, now, anr && (w === 'x' || z.q > low) ? { n: nm, t: now, y: w, w: p && p.id !== s.me ? anrNm(s, p.id) : '', a: anr.no, me: p && p.id === s.me ? 1 : 0 } : null),
  }, now);
}
// 지금 일하는 세계의 한국 음악 기획사 (플레이어가 맡은 회사는 빼고 — 거기는 company.js coStkMonth) · 회사 이름마다 소속 가수
function waStkCos(s) { return Object.keys(s.w.C).filter(k => warOn(wcoSlot(k)) && !wcoMine(s, k)); }
function waStkActs(s) { const M = {}; for (const n of s.npc.L) if (NPC_FANM[n.f] && n.ag) (M[n.ag] = M[n.ag] || []).push(n); return M; }
// 달마다 (npc.js npcMonth 맨 앞 — 가수들이 움직이기 전에): 회사 차례는 달마다 섞는다 (돌아온 곡을 먼저 보는 회사가 늘 같지 않게)
function waStkMonth(s) {
  if (!wcoOn(s)) return;
  msEnsure(s);
  anrPkFlush(s); anrSync(s); // v383: 지난달 고르다 만 곡을 먼저 마치고, 승진 · 강등한 플레이어의 자리를 맞춘다 (musicstaff.js)
  const M = waStkActs(s), y = calY(s); let P = null;
  for (const k of U.shuffle(waStkCos(s))) {
    warFix(s, k);
    waStkRun(s, k, M[wcoSlot(k).n] || [], s.t);
    for (const g of ldSlots(k, 'al')) if (!ldTop(s, k, g) && !ldHold(s, k, g)) ldSeek(s, k, g); // v391: 빈 팀장 자리 — 다른 회사 A&R 팀장 스카우트 (lead.js) · v393: 본부마다
    const A = s.w.C[k].anr || [], N = warCap(s, k), h = warMe(s, k) === 2 || ldHold(s, k, 'al') || ldOpen(s, k, 'al');
    if (!(!h && !A[0]) && A.some((id, i) => !id && i) && sfAsk(s, k, 'al', false)) continue; // v406: 담당자 자리를 서치펌에 맡겼다
    if ((A.length < N || A.some((id, i) => !id && !(h && !i))) && !(A.some((id, i) => !id && i) && ldHireAsk(s, k, 'al', null, P = P || wcoPool(s, y)))) warFill(s, k, y, P = P || wcoPool(s, y), false); // 빈자리는 그달 일을 마친 뒤 (새 사람은 다음 달부터)
  }
  cmpSee(s); // v530: 가수의 곡 후보로 잡힌 플레이어의 곡 (cmp.js)
}
// 처음 세계 (npc.js npcPre — 가수들의 앨범 일정 waInit보다 먼저): 지난 여섯 달 몫을 채워 둔다
const WA_SEED = 6;
function waStkInit(s) {
  if (!wOn(s) || s.w.stk0) return;
  if (!wcoEnsure(s)) return;
  s.w.stk0 = 1; msEnsure(s);
  const M = waStkActs(s);
  npcSeeded(s.w.id + ':stk0', () => { for (let m = WA_SEED; m >= 1; m--) for (const k of U.shuffle(waStkCos(s))) if (!s.w.C[k].stk || s.w.C[k].stk.last < s.t - m) waStkRun(s, k, M[wcoSlot(k).n] || [], s.t - m, true); });
}
// 앨범의 컨셉과 후보 곡: 유행을 따르는 몫은 waConcept 그대로, 나머지는 창고에 좋은 곡이 많은 컨셉 쪽으로 (1 + 그 컨셉의 곡 수 3까지 + 대표 컨셉이면 1). 안 어울리는 컨셉 · 네 번째 이어 낼 컨셉은 빼고
//   창고 곡은 다시 거르지 않고, 창고 밖 곡은 팀장이 듣고 그룹 창고 곡과 견준다 (company.js coStkBar와 같게). 모자라면 어울리는 미배정 곡을 빌린다
//   데뷔 앨범은 창고가 아직 없으니 미배정 다음에 같은 회사 다른 가수의 창고에서도 (waBoxD)
function waCands(s, n, a, B, need) {
  const g = waStkG(s, n), ok = c => coStkScore(s, g, c) != null, K = TRENDS.filter(ok), own = B.songs.filter(z => z.g === n.id), cnt = c => own.filter(z => z.c === c).length;
  let c = n.alb && n.alb.pc || waConcept(s, n); if (n.alb && n.alb.pc) ; else if (c !== s.trend || !ok(c)) c = K.length ? U.wpick(K, x => 1 + Math.min(3, cnt(x)) + (x === g.sig ? 1 : 0)) : c;
  const D = waBoxD(s, B, g, need, !!(n.alb && n.alb.db)), J = waBar(s, a.k, own, a.t);
  for (const d of waMemD(s, n, c, need).concat(waAskD(s, c, a, new Set()), cmpAsked(s, n) /* v532: 플레이어에게 맡긴 곡 (cmp.js) */)) if (d.q + U.normal(0, J.sd) >= J.bar) D.push(d); else stkBack(s, d, a.nm, 'k', s.t);
  return { c, D };
}
// 이번 앨범의 컨셉: 요즘 유행이거나 (운영 성향 — worldco.js WCO_TDB.tp), 여덟 가지 가운데 하나. '큐티' · '하이틴'은 어린 아이돌 그룹만
function waConcept(s, n) {
  const P = (n.pi || []).map(id => s.w.P[id]).filter(Boolean), y = calY(s), age = P.length ? P.reduce((a, r) => a + y - r.by, 0) / P.length : 25;
  const L = TRENDS.filter(c => CONCEPT_FIT[c] !== 'young' || n.f === 'idolg' && age + 1 < 25), m = n.ag && n.ag !== '소속 없음' ? wcoTdM(s, n.ag, 'tp') : 1;
  return L.includes(s.trend) && U.chance(Math.min(0.9, 0.35 * m)) ? s.trend : U.pick(L);
}
// v382: 지금 어느 회사 창고 · 돌아간 곡 · 만드는 앨범에 있는 제목도 피한다 (한 달에 한 번 모은다 — 저장하지 않는다)
let WA_TT = null;
function waTitles(s) {
  if (WA_TT && WA_TT.w === s.w && WA_TT.t === s.t) return WA_TT.T;
  const T = new Set(); for (const k in s.w.C || {}) if (s.w.C[k].stk) for (const z of s.w.C[k].stk.songs) T.add(z.title);
  for (const id in s.w.sgp || {}) for (const z of s.w.sgp[id]) if (z.title) T.add(z.title);
  for (const n of s.npc.L) if (n.alb && n.alb.sg) for (const g of n.alb.sg) T.add(g[0]);
  for (const z of cmpL(s)) T.add(z.title); // v530
  WA_TT = { w: s.w, t: s.t, T };
  return T;
}
function waTitle(s, c, no) { let t = ''; const S = s.w.mk ? s.w.mk.S : [], T = waTitles(s); let b = ''; for (let i = 0; i < 12; i++) { t = songTitle(c); if (no.includes(t)) continue; b = t; if (!T.has(t) && !S.some(e => e.n === t)) break; } t = b || t; T.add(t); return t; } // 못 찾으면 no (같은 앨범 · 같은 창고)와만 안 겹치는 것으로
// 곡을 정한다 (기획 한 달 뒤): 귀로 듣고 좋은 곡부터 규모만큼, 컨셉에 맞는 가장 좋은 곡이 타이틀 (album.js albNpc와 같은 차례). 후보가 모자라면 낼 수 있는 가장 큰 규모로
function waPick(s, n) {
  const A = n.alb, a = waAg(s, n), need = albSz(A.sz).n;
  msEnsure(s);
  if (!msOn(s)) return false;
  const B = a.k && wcoOn(s) && s.w.C[a.k] && !wcoMine(s, a.k) ? waStkBox(s, a.k) : null; if (A.cd) { const r = pdSongLate(s, n, a, B); if (r) return r; } /* v405: 플레이어 프로듀서가 답하지 않은 앨범 */
  const X = B ? waCands(s, n, a, B, need) : { c: A.pc || waConcept(s, n) }, D = X.D || waDemos(s, n, a, [X.c], need);
  let c = X.c; const pd = B ? pdW(s, a.k, n.id) : null, ps = pd && pdSongW(s, n, a, c, pd); if (ps) D.push(ps); // v405: 전담 프로듀서가 한 곡을 쓰고, 듣고 고른다 (pdteam.js)
  if (!D.length && !(pd && pd.id === 'me' && !A.pa && pdMyN(s, a.k))) return false; // 쓸 곡이 없으면 다음 달에 다시 (v405: 플레이어 프로듀서가 이달 쓴 곡이 있으면 그 곡으로)
  if (pd && pd.id === 'me' && !A.pa) { if (A.kc > 0 && A.kc <= 2 && !D.some(d => d.c === c)) { A.kc++; return false; } return pdSongAsk(s, n, a, D, c, pd, need); } // v405: 플레이어가 고른다 (창 — 그달 안에 답하면 발매 달 그대로)
  const ear = pd ? Math.min(WAL.ear[a.t], pd.sd) / Math.max(0.2, pd.ov) : WAL.ear[a.t], V = D.map(d => ({ d, v: d.q + U.normal(0, ear) + (d.c === c ? 10 : 0) + (d.fav || 0) })).sort((x, y) => y.v - x.v), tt = new Set(), L = [];
  for (const { d } of V) { if (L.length >= need) break; if (d.title) { if (tt.has(d.title)) continue; tt.add(d.title); } L.push(d); } // 같은 제목은 한 앨범에 하나만
  if (L.length < need) { A.sz = albSzFit(L.length, A.sz) || 'ds'; L.length = Math.min(L.length, albSz(A.sz).n); } // 후보가 모자라면 낼 수 있는 가장 큰 규모로
  let ti = L.findIndex(d => d.c === c); if (ti < 0 && A.kc > 0 && A.kc <= 2) { A.kc++; return false; } /* v396: 약속한 컨셉의 곡이 없으면 두 달까지 기다린다 */ if (ti < 0) { ti = 0; c = L[0].c; } // 정한 컨셉의 곡이 없으면 고른 타이틀의 컨셉으로
  L.unshift(L.splice(ti, 1)[0]);
  return waPut(s, n, a, B, D, L, c, tt, pd);
}
// 고른 곡 L (첫 곡이 타이틀)을 앨범에 싣는다. D: 후보 모두
function waPut(s, n, a, B, D, L, c, tt, pd) {
  const A = n.alb, me_ = pd && pd.id === 'me';
  if (B) { const on = new Set(L.map(d => d.z).filter(Boolean)); B.songs = B.songs.filter(z => !on.has(z)); for (const d of D) if (!d.z && !L.includes(d)) stkBack(s, d, a.nm, 'c', s.t); } // 실은 곡만 창고에서 빠지고, 안 실린 창고 밖 곡은 작곡가에게
  //   편곡 · 작사: 큰 회사는 밖에 맡긴다 (album.js albPolish와 같은 크기) — 편곡 몫은 모든 곡, 작사 몫은 타이틀만
  const cr = msCredits(s, n, { id: L[0].cid }, !pd ? null : me_ ? { id: s.me, sk: { compose: [pd.co] } } : s.w.P[pd.id]), out = cr && U.chance([0, 0, 0.4, 0.8][a.t]), lv = (i, j) => cr && cr.by[i] ? cr.by[i] === s.me && me_ ? pd.co : msLv(s.w.P[cr.by[i]], j) : 50, wa = 0.25 + lv(2, 'p') * 0.02, wl = 0.25 + lv(1, 'l') * 0.015;
  const dq = out ? U.clamp(0.5 + lv(2, 'p') * 0.02 + lv(1, 'l') * 0.015 + U.normal(0, 0.7), 1, 4.5) : U.fl(0, 1.5), da = out ? dq * wa / (wa + wl) : dq / 2, tr = tqAlb(s, a.id, n.f), mx = a.k ? wcoRsM(s, a.k, 'mx') : 0 /* v483: 녹음 · 믹싱 기술 */, ss = msSes(s, n) /* v512: 세션 연주자 (npc.js) */, sx = ss ? ss.dq : 0, T = [...tt]; // v403: tr 그 회사 트레이너 몫 (monthly.js)
  A.c = c;
  A.sg = L.map((d, i) => { const t = d.title || waTitle(s, d.c, T); if (!d.title) T.push(t); const g = [t, d.cid, d.by || ((s.people[d.cid] || {}).name || (s.w.P[d.cid] || {}).n || ''), Math.round(Math.min(97, d.q + (i ? da : dq + tr) + mx + sx)), 0, 0]; if (d.ls) { g[6] = 0; g[7] = d.ls; } return g; });
  A.by = cr ? cr.by : [L[0].cid, null, null, null]; if (pd && !A.by[2]) A.by[2] = me_ ? s.me : pd.id; // v405: 밴드 · 싱어송라이터의 앨범도 전담 프로듀서는 적는다
  if (ss) A.ss = ss.ss; else delete A.ss;
  cmpAlb(s, n, A, L); // v530: 플레이어가 작곡가로 보낸 곡이 실렸으면 (cmp.js)
  anrAlb(s, n, A, L); // v383: 플레이어가 A&R 직원으로 고른 곡이 실렸으면 그 앨범을 따라간다 (musicstaff.js)
  //   타이틀의 힘: 스태프 실력 몫 (작곡 빼고) + 완성도가 같은 크기 회사의 평균보다 좋은 만큼 (이동 평균은 s.w.waq)
  const Q = s.w.waq = s.w.waq || [], q = A.sg[0][3], m = Q[a.t] != null ? Q[a.t] : q; Q[a.t] = Math.round((m + (q - m) * 0.04) * 100) / 100;
  A.dq = Math.round(((cr ? cr.dq : 0) + (q - m) * WAL.k) * 100) / 100;
  if (A.ag) A.due = wcoAlbDue(s, n, A.sz) + (L[0].price || 0); // v382: 타이틀곡 값도 (플레이어 회사와 같게 — 수록곡 값은 제작비 안. 발매 때 한 번에 나간다)
  return true;
}
// ── ③ 이달에 나올 앨범을 미리 정한다 (npc.js npcPre — 달을 넘기는 도중에 나오는 플레이어 쪽 곡이 이달 업계 곡과도 겨루게). 돈 · 팬 · 평판은 그대로 (waRelease에서 한 번만)
function waCb(s, n) {
  const A = n.alb;
  if (!A || !A.sg || A.rel > s.t || n.ph === 'rest' || A.ag && A.ag !== waAg(s, n).k) return null;
  if (n.ce != null && n.ce <= s.t) { A.rel = s.t + 1; return null; } // 계약이 끝나는 달에는 내지 않는다 (재계약하면 다음 달에)
  const hit = U.chance((0.1 + n.sk / 400) * NPC_ACT / NPC_F[n.f].act), rl = Object.assign({ t: s.t, w: A.w }, npcSong(n, hit, false, A.dq || 0, WAL.sd), { by: A.by }); if (A.ss) rl.ss = A.ss;
  return { t: s.t, hit: hit ? 1 : 0, rl, L: waRows(s, n, A, rl, hit) };
}
// 시장 차트에 올릴 줄들 (타이틀 · 수록곡). 수록곡: 타이틀의 순수 점수 + 0.35 × 완성도 차이, 힘은 완성도로 (music.js chartBsX). 히트는 타이틀만. 한 주도 바닥 (MKT.floor)을 못 넘는 수록곡은 올리지 않는다
function waRows(s, n, A, rl, hit) {
  const f = npcFans(n), rc = chartReach(f, n.ag && n.ag !== '소속 없음' ? 2 : 0), qz = p => Math.round(U.clamp((p - 70) / 20, 0, 1) * 100) / 100, w0 = mktW(rl.t, rl.w);
  const row = (i, sp, sd, pure) => { const e = { o: n.id, a: n.n, f: n.f, n: A.sg[i][0], w0, sp: Math.round(sp), sd: Math.round(sd), q: qz(pure), al: A.id, bi: i }; if (A.ag) e.ag = A.ag; return e; };
  const L = [row(0, hit ? Math.max(rl.sp, chartPub(rl.pu)) : rl.sp, rl.sd, rl.pu)];
  for (let i = 1; i < A.sg.length; i++) {
    const p = rl.pu - (hit ? 10 : 0) + CHART_BS.k * (A.sg[i][3] - A.sg[0][3]), q = qz(p), bx = chartBsX(A.sg[i][3]), e = row(i, chartPub(p) * (rc + (1 - rc) * CHART_WK.wq * q) * bx, chartFandom(f, p) * bx, p);
    e.k = 1; if (q >= CHART_BS.vq) e.vp = Math.round(p * 10) / 10;
    if (e.vp != null || e.sp + e.sd >= MKT.floor) L.push(e);
  }
  return L;
}
// ── ④ 발매
function waRelease(s, n, cb) {
  const A = n.alb, rl = cb.rl, hit = !!cb.hit, a = waAg(s, n), F0 = npcFans(n), m = NPC_FANM[n.f], band = n.f === 'band', mk = mktEnsure(s), sd = A.sg.slice(1), side = sd.length ? sd.reduce((x, g) => x + g[3], 0) / sd.length : null, tq = A.sg[0][3];
  n.rl = rl;
  msCredit(s, rl.by, hit); msCredit(s, rl.ss, hit); // v512: 세션도
  for (const g of sd) msCredit(s, [g[1]], false);
  cRunAdd(n, A.c); // v382
  if (A.ag && a.k) for (const id of new Set(A.sg.map(g => g[1]))) if (id && !(n.pi || []).includes(id)) sgMem(s, id, a.nm, 1); // 곡을 실어 준 회사를 기억한다
  // 차트 (market.js) — 미리 정한 줄 그대로
  const T = cb.L[0];
  for (const e of cb.L) { e.id = mktNewId(mk); if (e.k) e.pa = T.id; mk.S.push(e); }
  // 앨범 평가: 곡 점수는 예전 업계 팬 식과 같은 눈금 (솔로 · 밴드는 아이돌 그룹 눈금으로 바꿔서)
  const x = F0 / m, sc = U.clamp(rl.pu + Math.log10(1 + Math.max(400, x)) * 3.2 - CHART_K, 0, 100), R = albRes(A.sz, sc, tq, side, !!A.db, n.lastFull, s.t);
  if (n.a0 && R.gp && R.gp.k === 'first') R.gp = { k: 'ok', m: 1, mf: 1 }; // 앞선 앨범을 모른다
  // 팬: 는 쪽에는 소속사 크기 배수 (NPC_FAN.gu), 주는 쪽은 예전 그대로 (NPC_FAN.g)
  const ovm = cpOvM(s, n.id, a.k, a.t); // v396: 같은 달 같은 본부 가수와 겹치면 느는 팬이 나뉜다 (세계 평균을 뺀 배수)
  const raw = fanGainRaw(sc, x, 1, starCap(n.st != null ? n.st : NPC_FAN.star, 'kr')) * m / NPC_F[n.f].act, G = myAlbGain(R, Math.round(raw > 0 ? raw * NPC_FAN.gu * tierFanM(a.t) * ovm : raw * NPC_FAN.g)), d = { gain: A.db ? Math.max(G.g, U.int(150, 800)) : G.g };
  myAlbFlop(R, d, F0);
  npcSetFans(n, F0 + d.gain);
  const al = Math.round(mktNpcAlb(n, rl.pu) * myAlbSaleM(R) * (band && !a.k ? BAND_INDIE_M : 1));
  if (G.gx > 0) npcSetFans(n, npcFans(n) + G.gx);
  mktAlb(s, n.id, al, n.n, n.f);
  // 기록
  const D = { id: A.id, y: calY(s), m: calM(s) + 1, z: A.sz, c: A.c, s: A.sg, e: 0, j: 0, al, rv: 0 }, o = { title: A.sg[0][0] };
  albMark(s, n, R, o, tq);
  D.e = o.ev; D.j = o.jd;
  if (a.k && A.ag) D.an = n.ag;
  if (A.db) D.db = 1;
  cmpRel(s, n, A, sc); // v530
  if (A.pm) pdRel(s, n, A, sc); // v405: 플레이어가 프로듀싱한 앨범
  if (o.cl) D.cl = 1;
  if (R.gp && R.gp.k === 'first') D.ff = 1;
  if (hit) { D.h = 1; n.hitT = s.t; }
  (n.disc = n.disc || []).push(D);
  n.relT = s.t;
  // 돈 · 평판 (만든 회사에 그대로 있을 때만 — 소속 없이 만든 앨범은 그 뒤 들어간 회사와 상관없다)
  D.rv = Math.round(al * R.Z.price + Math.pow(Math.max(0, sc - 45), 2) * 10e4 * R.Z.dig);
  if (A.ag) {
    wcoAlbum(s, n, A.due || 0, D.rv);
    const cnt = s.npc.L.filter(q => q.ag === n.ag && NPC_FANM[q.f]).length, rp = (albRepD(R, !!o.cl, band) + (A.db ? 1 : 0)) * WAL.rep / Math.sqrt(Math.max(1, cnt));
    wcoEv(s, A.ag, rp, o.cl ? `${n.n} 정규 「${o.title}」 명반` : `${n.n} ${albSzName(A.sz)} 「${o.title}」 성공`);
  }
  // 다음 기획: 규모마다 정한 달 안에서 (플레이어와 같다) — 자주 내는 회사 · 성실한 사람은 짧은 쪽으로. 실패하면 한 달 · 거듭 실패하면 두 달 더, 크게 흥행하면 한 달 · 명반이면 두 달 당긴다 (가장 짧은 달 아래로는 안 간다)
  const r = R.Z.rest, C = (a.k ? wcoTdM(s, n.ag, 'cb') : 1) * (n.ps === 'dil' ? 1.5 : n.ps === 'shy' ? 0.6 : 1), u = r[0] + Math.min(r[1] - r[0], Math.floor(Math.pow(Math.random(), C) * (r[1] - r[0] + 1)));
  n.anx = s.t + Math.max(r[0], u + (R.jd === 0 ? (n.aFlops >= 2 ? 2 : 1) : o.cl ? -2 : hit && R.jd === 2 ? -1 : 0));
  delete n.alb;
  cpRelW(s, n, A.sz, R.jd === 0 ? (n.aFlops >= 2 ? 2 : 1) : o.cl ? -2 : hit && R.jd === 2 ? -1 : 0); // v396: 계획표에 적는다 (실패하면 뒤 컴백을 미루고, 크게 흥행하면 당긴다)
  // 소식 (v448: 데뷔 · 명반 · 큰 흥행만)
  const w = `${A.db ? '데뷔 ' : ''}${albSzName(A.sz)} 「${o.title}」`;
  if (A.db) npcNews(s, n, 'deb', `${josa(w, '으로')} 데뷔했다.${kidDebAl(s, n)}`); else if (o.cl) npcNews(s, n, 'hit', `${josa(w, '이가')} 명반으로 꼽혔다.`, true); else if (hit) npcNews(s, n, 'hit', `${josa(w, '이가')} 크게 흥행했다.`, true);
}
// ── 한 달 (npcMonth — 계약 · 멤버 일을 마친 뒤): 만들던 회사를 떠났으면 접고, 기획한 다음 달에 곡을 정하고, 쉬는 기간이 끝났으면 새로 기획한다
function waMonth(s, n) {
  if (n.ph === 'rest') return;
  if (n.alb && n.alb.ag && n.alb.ag !== waAg(s, n).k) waDrop(s, n, U.int(1, 3));
  const A = n.alb;
  if (A) { if (!A.sg && s.t > A.at) { const r = waPick(s, n); if (!r || r === 'late') A.rel++; } return; } // v405: 'wait' 플레이어 프로듀서가 이달 고른다 · 'late' 지난달 답이 없어 저절로
  if (n.cp) { const it = cpDue(s, n); if (it) waPlan(s, n, false, it); return; } // v396: 반기 계획대로
  if (n.relT === s.t || n.anx != null && s.t < n.anx) return;
  waPlan(s, n);
}
// 만들던 앨범을 접는다 (회사를 옮김 · 독립 · 오래 쉼). 아직 내지 않은 제작비는 나가지 않는다
function waDrop(s, n, d) { const A = n.alb; if (!A) return; delete n.alb; n.anx = s.t + (d || 1); }
// 팀이 쉬는 달: 만들던 앨범이 한 달 밀린다
function waHold(s, n, ml) { const A = n.alb; if (!A) return; A.rel++; if (!A.sg) A.at++; if (ml) return; /* v461: 군 복무 — 앨범은 접지 않고 전역한 뒤로 */ A.dl = (A.dl || 0) + 1; if (A.dl >= WAL.hold) waDrop(s, n, 1); }
// 멤버가 빠졌다: 연습 · 녹음 중이면 한두 달 밀린다
function waMemOut(s, n) { const A = n.alb; if (!A || !A.sg) return; const S = albSz(A.sz).st; if (A.rel - s.t <= S[1] + S[2]) { const k = U.int(1, 2); A.rel += k; A.dl = (A.dl || 0) + k; } }
// ── ⑤ 차트 (market.js mktMonth): 지난달 네 주의 순위를 앨범 기록에 적고, 발매 8주까지의 음원 몫은 만든 회사로 (타이틀 · 수록곡 모두 — 내 회사 coChartMonth와 같게. 팀이 그 회사에 있는 동안만)
function waWk(s, N, e, r, W) {
  if (e.m) { waCoWk(s, e, r, W); return; }
  const n = N[e.o], D = waRec(s, e.o, e.al, N), g = D && D.s[e.bi];
  if (g) { if (!g[4] || r < g[4]) g[4] = r; g[5]++; if (e.vz) g[6] = e.vz; if (!e.bi && r === 1) D.n1 = (D.n1 || 0) + 1; if (g[7] && !WA_LQ.some(z => z[1] === D && z[2] === e.bi)) WA_LQ.push([n, D, e.bi]); }
  if (e.vz && W - e.w0 >= e.vz - 1 && (!e.vb || r < e.vb)) e.vb = r;
  if (W - e.w0 >= (e.bk || CHART_WK.n) || W - e.w0 < (e.pd || 0)) return; // bk: 역주행한 옛 타이틀은 4주 · pd: 플레이어 쪽에서 이미 음원 몫을 받은 주 (waSongs)
  const v = coWkRev(r);
  if (D) D.rv += v;
  if (n && e.ag && waAg(s, n).k === e.ag) wcoChart(s, n, v);
}
// v382: 플레이어 회사가 놓친 곡 (g[7] — album.js stkBack의 ls)이 처음 차트에 들었다 (한 번만): 실제 가수 · 실제 순위 (그달 넷째 주까지의 최고)로 알린다 (company.js co_lost). 그 회사를 지금도 운영할 때만
//   그달 네 주를 다 적은 뒤에 (market.js mktMonth)
let WA_LQ = [];
function waLostGo(s) { const Q = WA_LQ; WA_LQ = []; for (const [n, D, i] of Q) if (D.s[i][7]) waLost(s, n, D, i); }
//   v383: 플레이어가 다니는 회사의 A&R 팀이 놓친 곡도 (L.a — 그 직장에 지금도 다닐 때만, musicstaff.js anr_lost)
function waLost(s, n, D, i) {
  const g = D.s[i], r = g[4], L = g[7], t = coOn(s) ? coT(s) : null, f = t && L.n === t.name ? 'music' : t && t.f && t.f.label && L.n === coFName(t, 'label') ? 'label' : '', j = L.a && s.tracks.anr && s.tracks.anr.st === 'active' && s.tracks.anr.no === L.a;
  if ((f || j) && n && L.y === 'x' && r > WAL.lost) return; // 나중에 더 오르면 그때
  g.length = g[6] ? 7 : 6; if (!f && !j || !n) return;
  queueEv(s, j ? 'anr_lost' : 'co_lost', 0, { title: g[0], by: g[2], n: n.n, an: D.an || '', z: D.z, ti: i ? 0 : 1, r, w: L.w, y: L.y, t: L.t, me: L.me }, true);
}
//   플레이어가 맡은 회사의 그룹이 된 팀의 곡 (waJoin): 그 그룹의 앨범 줄에 적고, 음원 몫은 그달에 모아 회사 자본금으로 (waCoPay)
let WA_CP = null;
function waCoWk(s, e, r, W) {
  const t = coOn(s) ? coT(s) : null, g = t && (t.groups || []).find(x => x.wo === e.o), a = g && (g.disc || []).find(x => x.wa && x.wa.id === e.al), p = a && a.mk && a.mk.pk[e.bi];
  if (!a) return;
  if (p) { if (!p.bp || r < p.bp) p.bp = r; p.wn = (p.wn || 0) + 1; if (e.vz) p.vz = e.vz; if (p.ti) { a.peak = p.bp; if (r === 1) a.wa.n1 = (a.wa.n1 || 0) + 1; } }
  if (W - e.w0 >= (e.bk || CHART_WK.n)) return;
  const v = coWkRev(r); a.rev = (a.rev || 0) + v; WA_CP = WA_CP || new Map(); WA_CP.set(g, (WA_CP.get(g) || 0) + v);
}
//   플레이어 쪽 곡이 발매 8주 뒤에도 차트에 있으면 그 앨범 줄의 '차트에 든 주 수'에 더한다 (8주까지는 music.js chartBsRec). 역주행으로 다시 오른 옛 타이틀은 첫 주부터 (처음 낸 때의 주 수에 이어서)
function waLong(s, e, r) {
  const id = e.pa || e.id, g = e.m === 2 && e.g && coOn(s) ? (coT(s).groups || []).find(x => 'co:' + x.id === e.g) : null, a = e.m === 2 ? g && (g.disc || []).find(x => x.cid === id) : (chartWork(s, { id }) || {}).card;
  const pk = a && a.mk && a.mk.pk, p = pk && pk.find(z => e.pa ? !z.ti && z.t === e.n : z.ti); if (p) { if (e.hr && (!p.bp || r < p.bp)) { p.bp = r; if (p.ti) heirPk(s, e, a, r); } p.wn = (p.wn || 0) + 1; if (r === 1 && p.ti) p.n1 = (p.n1 || 0) + 1; }
}
function waCoPay(s) { const M = WA_CP; WA_CP = null; if (!M) return; const t = coT(s); for (const [g, v] of M) if (v > 0) ledGM(g, () => { coIn(t, v, '앨범·음원', coGF(g)); coSettle(s, t, g, v); }); }
// 수록곡 역주행 (플레이어 수록곡과 같은 확률 · 같은 조건 — music.js chartWomP · CHART_BS.vp): 지난달 네 주를 한 번에 굴린다 — 플레이어 쪽 곡의 지난달 순위를 매기기 전에 (game.js tick). 화력 (mktPw)에는 난수가 없다
function waVz(s) {
  if (!mktOn(s) || s.w.mk.vt === s.t) return;
  s.w.mk.vt = s.t;
  const W0 = mktW(s.t, 0) - 4;
  for (const e of s.w.mk.S) {
    if (e.vp == null || e.vz || W0 + 3 <= e.w0 || W0 - e.w0 >= CHART_WK.n) continue;
    const n = npcBy(s, e.o), g = !n && e.m === 2 && coOn(s) ? (coT(s).groups || []).find(x => x.wo === e.o) : null, h = !n && !g ? heirHr(s, e) : null; if (!n && !g && !h) continue;
    const f = n ? npcFans(n) : h ? h.f : coGFans(g), tr = h ? h.tr : !n || n.ag && n.ag !== '소속 없음' ? 2 : 0, x = { w2: 1, wk: [], wom: CHART_WK.wq * e.q, pot: chartPub(e.vp), q: e.q };
    for (let i = Math.max(1, W0 - e.w0); i < CHART_WK.n && i < W0 + 4 - e.w0; i++) {
      x.wk.length = i;
      if (!U.chance(chartWomP(x, f, tr) * CHART_BS.vp)) continue;
      const rc = chartReach(f, tr), w = Math.min(1, x.wom + U.fl(CHART_VZ.lo, CHART_VZ.hi));
      e.vz = i + 1; e.vs = Math.max(0, Math.round(chartPub(e.vp) * (rc + (1 - rc) * w)) - e.sp); // 대중 청취의 완성도 배수가 풀린다
      break;
    }
  }
}
// 이번 앨범이 음악방송에서 1위를 했다 (market.js mktShows)
function waWin(s, e, N) { const D = e.al && waRec(s, e.o, e.al, N); if (D) D.s1 = (D.s1 || 0) + 1; }
// ── ⑥ 회사가 바뀔 때 (플레이어가 회사를 맡거나 레이블로 영입할 때 · 물러나거나 계약이 끝날 때 · 자녀에게 넘길 때): 앨범 목록 · 만들던 앨범 · 차트에 남은 곡이 이어진다
// 세계 앨범 → 회사 앨범 줄 (company.js g.disc). 제작 과정은 모르니 실린 곡만 (mk.wd — album.js albStepsHTML). wa: 세계 기록에만 있는 값
function waToCo(s, D) {
  const pk = D.s.map((g, i) => ({ t: g[0], by: g[2], c: D.c, ti: i ? 0 : 1, cid: g[1] || undefined, q: g[3], bp: g[4] || 0, wn: g[5] || 0, vz: g[6] || undefined })), T = pk[0];
  return { y: D.y, title: T.t, c: D.c, sc: 0, q: T.q, peak: T.bp || null, mine: false, card: null, mk: { wd: 1, boss: '', cs: [D.c], src: [], n: pk.length, k: pk.length, sz: D.z, pk, arr: '', lyr: '' }, sz: D.z, at: D.m ? s.t - ((calY(s) - D.y) * 12 + calM(s) + 1 - D.m) : undefined, ev: D.e, jd: D.j, al: D.al || 0, due: 0, rev: Math.round(D.rv || 0), ff: D.ff, cl: D.cl, wa: { id: D.id, m: D.m, an: D.an, db: D.db, h: D.h, n1: D.n1, s1: D.s1 } };
}
// 회사 앨범 줄의 곡 카드 (그룹 관리 · 회의 창): 업계에서 낸 앨범은 결과 카드가 없어 제목 · 순위 · 실린 곡만
function waCard(a) { return a && (a.card || (a.mk && a.mk.wd ? { t: a.title, c: a.c, y: a.y, peak: a.peak, mk: a.mk } : null)); }
// 회사 앨범 줄 (또는 플레이어 작품의 결과 카드) → 세계 앨범. 곡 이름을 모르는 예전 앨범은 null (지어내지 않는다). 타이틀이 맨 앞 (waIx), '나'라고 적힌 작곡가는 플레이어 이름으로
function waOwn(s, p) { return p.by === '나' ? [s.me, me(s).name] : [p.cid || '', p.by]; }
function waPk(pk) { return pk.slice().sort((p, q) => (q.ti || 0) - (p.ti || 0)); }
function waIx(pk, i) { const T = pk.findIndex(p => p.ti); return i === T ? 0 : i < T ? i + 1 : i; } // 제작 기록의 곡 차례 → 세계 앨범의 곡 차례
function waFromCo(s, a, an) {
  const pk = a && a.mk && a.mk.pk; if (!pk || !pk.length) return null;
  const x = a.wa || {}, L = waPk(pk), T = L[0], w = wEnsure(s), D = { id: x.id || a.wid || 'a' + (w.wan = (w.wan || 0) + 1).toString(36), y: a.y, m: x.m != null ? x.m : a.at != null ? ymOfT(s, a.at).m : 0, z: albSzK(a.sz), c: a.c || (T.c || ''), s: L.map((p, i) => { const g = [p.t, ...waOwn(s, p), Math.round(p.q || 0), (i ? p.bp : p.bp || a.peak) || 0, p.wn || 0]; if (p.vz) g[6] = p.vz; return g; }), e: Math.round(a.ev || 0), j: a.jd != null ? a.jd : 1, al: Math.round(a.al || 0), rv: Math.round(a.rev || 0) };
  if (x.id ? x.an : an) D.an = x.id ? x.an : an;
  for (const k of ['db', 'h', 'n1', 's1']) if (x[k]) D[k] = x[k];
  if (!x.id) { if (T.n1) D.n1 = T.n1; if (a.card && a.card.wins) D.s1 = a.card.wins; } // 음원 1위 주 수 · 음악방송 1위
  if (a.ff) D.ff = 1;
  if (a.cl) D.cl = 1;
  return D;
}
// 플레이어 쪽에서 만들던 앨범 (곡이 정해진 것) → 업계에서 만드는 앨범. o: { sz 규모, c 컨셉, rel 나올 달, due 제작비 }
function waAlbOn(s, n, pk, o) {
  const w = wEnsure(s), a = waAg(s, n), Q = (w.waq || [])[a.t], A = n.alb = { id: 'a' + (w.wan = (w.wan || 0) + 1).toString(36), sz: albSzK(o.sz), at: s.t - 1, rel: Math.max(o.rel, s.t + 1), w: U.int(0, 3), ag: a.k, c: o.c, sg: waPk(pk).map(p => [p.t, ...waOwn(s, p), Math.round(p.q || 0), 0, 0]) };
  if (waFirst(n)) A.db = 1;
  A.by = [A.sg[0][1] || null, null, null, null]; A.dq = Math.round((Q != null ? A.sg[0][3] - Q : 0) * WAL.k * 100) / 100;
  if (A.ag) A.due = o.due || 0;
}
// 차트에 남아 있는 플레이어 쪽 곡 → 업계 곡 (남은 주는 지금까지의 화력 식에서 주마다의 흔들림만 빠진다). EL: 곡 기록 (s.chart · s.cochart), M: 곡 열쇠 → [세계 앨범, 제작 기록의 곡들], key: 그해 성적의 열쇠 (이 열쇠의 곡은 8주가 지났어도 함께)
function waSongs(s, n, EL, M, key) {
  if (!mktOn(s)) return;
  const mk = s.w.mk, ag = waAg(s, n).k, E = {};
  for (const e of EL) { E[e.id] = [e, e]; for (const b of e.bs || []) E[b.id] = [b, e]; }
  for (const x of mk.S) {
    const H = E[x.id], K = M[x.pa || x.id];
    if (!H && (!x.g || x.g !== key)) continue;
    if (H && x.p && !H[1].bk) {
      const [b, e] = H, m = b.pa ? b.bx : 1, f = npcFans(n) * chartFanM(b), rc = chartReach(f, chartNow(s, e).tier), pub = w => b.pot * (rc + (1 - rc) * w);
      x.sp = Math.round(pub(b.vz ? CHART_WK.wq * b.q : b.wom || 0) * m); x.sd = Math.round(chartFandom(f, b.pure) * m); x.q = Math.round((b.q || 0) * 100) / 100;
      if (b.vz) { x.vz = b.vz; x.vs = Math.max(0, Math.round(pub(b.wom || 0)) - x.sp); x.vb = b.best || 0; } // 역주행한 수록곡은 대중 청취의 완성도 배수가 풀린 그대로
      delete x.p;
    }
    if (H) x.pd = H[1].wk.length; // 이미 음원 몫을 받은 주 (waWk)
    if (K) {
      const b = H && H[0], i = !x.pa ? 0 : b && b.bi != null ? waIx(K[1], b.bi) : K[0].s.findIndex((g, i) => i && g[0] === x.n), g = K[0].s[i];
      if (g) { x.al = K[0].id; x.bi = i; if (ag) x.ag = ag; if (!x.bk) g[5] = x.wn || 0; if (!i && !x.bk) { if (x.n1) K[0].n1 = x.n1; else delete K[0].n1; } } // 주 수는 차트가 센 만큼 (이달 주는 다음 달에 센다). 역주행으로 다시 오른 줄은 제작 기록의 값 그대로 (waLong이 이어서 센 것)
    }
    x.o = n.id; x.a = n.n; x.f = n.f; for (const k of ['m', 'g', 'j']) delete x[k];
  }
  if (key) waYr(mk, key, n.id);
}
// 업계 팀이 플레이어 회사의 그룹 g가 된다 (company.js hireSeedGroup · label.js lbSign — 업계 목록에서 빠지기 전에)
function waJoin(s, n, g) {
  milMv(n, g); // v462: 멤버들이 함께 입대하는 팀인지 (mil.js)
  g.wo = n.id; if (n.a0 || !n.disc) g.wa0 = 1; else if (waFirst(n)) g.wdb = 1; // wdb: 데뷔작을 아직 안 냈다 (company.js coAlbum)
  if (n.disc) g.disc = n.disc.map(D => waToCo(s, D));
  if (!n.a0 && n.disc) g.cbCount = n.disc.length;
  g.lastFull = n.lastFull != null ? n.lastFull : null; g.lastSize = n.lastSize; g.flops = n.aFlops || 0; if (n.relT != null) g.relT = n.relT;
  if (n.sig) g.sig = n.sig; // v382: 대표 컨셉 · 이어 낸 분위기
  if (n.cRun) g.cRun = n.cRun;
  if (n.cp) { g.cp = n.cp; g.cp.ag = 'co'; delete n.cp; } // v396: 활동 계획표도 그대로
  // 만들던 앨범: 곡이 정해졌으면 그 곡 그대로 나오는 달에, 아직이면 다음 달 회의부터
  const A = n.alb;
  if (A && A.sg) {
    const D = { c: A.c, z: A.sz, s: A.sg, y: calY(s) }, o = waToCo(s, D), dl = Math.max(1, A.rel - s.t), sd = A.sg.slice(1);
    g.nextCb = 99; g.cbQ = false; g.rel = s.t + dl; g.relN = albSz(A.sz).make; g.relSz = A.sz;
    queueEv(s, 'co_res', dl, { gid: g.id, mine: false, c: A.c, title: A.sg[0][0], q: A.sg[0][3], price: 0, cid: A.sg[0][1] || null, side: sd.length ? sd.reduce((a, x) => a + x[3], 0) / sd.length : null, due: A.due || 0, sz: A.sz, sub: [], mk: o.mk, wid: A.id }, true); // wid: 세계에서 만들던 앨범의 번호 (musicstaff.js anrCo)
  } else g.nextCb = Math.max(1, n.anx != null && !A ? n.anx - s.t : 1);
  // 차트에 남아 있는 곡: 이제 회사 곡으로 (그 앨범 기록 · 음원 몫은 waWk)
  if (mktOn(s)) { const mk = s.w.mk; for (const e of mk.S) if (e.o === n.id && !e.m) { e.m = 2; e.g = 'co:' + g.id; e.j = coChartJob(g); } waYr(mk, n.id, 'co:' + g.id); }
  delete n.disc; delete n.alb; // 끝난 활동 기록에는 남기지 않는다 (앨범 목록은 팀과 함께 간다)
}
// 그해 성적 (가요 시상식 — mk.yr)의 열쇠를 바꾼다
function waYr(mk, k0, k1) { const yr = mk.yr; if (!yr) return; for (const k of ['D', 'A']) if (yr[k][k0]) { yr[k][k1] = (yr[k][k1] || 0) + yr[k][k0]; delete yr[k][k0]; } if (yr.M[k0]) { yr.M[k1] = yr.M[k0]; delete yr.M[k0]; } }
// 플레이어 회사의 그룹 g가 업계 목록으로 돌아간다 (company.js coNpcBack). co: 같은 회사에 남는가 (CEO에서 물러남) — 만들던 앨범을 그 회사가 이어서 낸다
function waLeave(s, g, n, co) {
  milMv(g, n); // v462
  const t = coT(s), M = {}, L = g.disc || [];
  n.disc = [];
  for (const a of L) { const D = waFromCo(s, a, t ? g.lf && typeof coFName === 'function' ? coFName(t, 'label') : t.name : ''); if (!D) continue; n.disc.push(D); if (a.cid) M[a.cid] = [D, a.mk.pk]; }
  if (waOld(g) || n.disc.length < L.length) n.a0 = 1;
  n.lastFull = g.lastFull != null ? g.lastFull : undefined; n.lastSize = g.lastSize; n.aFlops = g.flops || 0; if (g.relT != null) n.relT = g.relT;
  if (g.sig) n.sig = g.sig; if (g.cRun) n.cRun = g.cRun; // v382
  if (g.cp) { n.cp = g.cp; n.cp.ag = co ? waAg(s, n).k : ''; delete n.cp.hold; } // v396: 같은 회사에 남으면 계획표 그대로, 떠나면 새 회사에서 다시 (cpInit)
  const q = co && s.queue.find(x => x.id === 'co_res' && x.d && x.d.gid === g.id), d = q && q.d, pk = d && d.mk && d.mk.pk;
  if (pk && pk.length) { waAlbOn(s, n, pk, { sz: d.sz, c: d.c, rel: q.at, due: d.due }); s.queue = s.queue.filter(z => z !== q); }
  else n.anx = s.t + Math.max(1, g.nextCb > 0 && g.nextCb < 90 ? g.nextCb : 1);
  waSongs(s, n, (s.cochart || []).filter(e => e && e.co === g.id), M, 'co:' + g.id);
  if (s.cochart) s.cochart = s.cochart.filter(e => !e || e.co !== g.id);
}
// 우리가 모르는 앨범이 앞에 있는 그룹인가 (세계가 생기기 전부터 활동했다) — '첫 정규'라고 하지 않는다
function waOld(g) { return !!g.wa0 || (g.cbCount || 0) > (g.disc || []).length; }
function waGap(g, gp) { return gp && gp.k === 'first' && waOld(g) ? { k: 'ok', m: 1, mf: 1 } : gp; }
// 플레이어가 하던 음악 활동이 업계 인물이 된다 (npc.js wMeOut — 자녀에게 넘길 때): 이 활동으로 낸 앨범 (작품 기록의 결과 카드) · 만들던 앨범 · 차트에 남은 곡을 그대로
function waFromMe(s, n, id) {
  const TY = { idol: ['데뷔 앨범', '앨범'], band: ['밴드 싱글'], solo: ['싱글'] }[id], t = s.tracks[id], H = id === 'idol' ? t.g : id === 'band' ? t.b : t, by = id === 'idol' ? [t.g.name] : id === 'band' ? [`「${t.b.name}」`] : null, M = {};
  if (!TY) return;
  //   v382: 소속사 창고에서 플레이어 몫으로 나눠 둔 곡도 이어서
  if (s.w.C) for (const k in s.w.C) if (s.w.C[k].stk) for (const z of s.w.C[k].stk.songs) if (z.g === 'me:' + id) z.g = n.id;
  n.disc = []; let un = 0;
  for (const w of s.works) {
    if (!TY.includes(w.type) || by && !by.includes(w.by)) continue;
    const c = w.card, D = waFromCo(s, { y: w.y, c: c && c.c, sz: w.sz, ev: w.ev, jd: w.jd, al: w.al, rev: (w.al || 0) * albSz(w.sz).price + (c && c.mk && c.mk.pk || []).reduce((a, p) => a + (p.ti ? p.tr || 0 : p.rev || 0), 0), ff: w.ff, cl: w.cl, peak: c && c.peak, card: c, mk: c && c.mk }, '');
    if (D) { n.disc.push(D); if (c.cid) M[c.cid] = [D, c.mk.pk]; } else un = 1;
  }
  if (un) n.a0 = 1; else if (n.disc.length) n.disc[0].db = 1;
  if (H) { milMv(H, n); /* v462 */ n.lastFull = H.lastFull != null ? H.lastFull : undefined; n.lastSize = H.lastSize; n.aFlops = H.aFlops || 0; if (H.relT != null) n.relT = H.relT; if (H.sig) n.sig = H.sig; if (H.cRun) n.cRun = H.cRun; if (H.cp) n.cp = H.cp; /* v396: 달력 달이라 그대로 */ }
  const Q = { idol: ['idol_cbres'], band: ['band_relres', 'band_arr'], solo: ['solo_relres'] }[id], q = s.queue.find(x => Q.includes(x.id) && x.d && x.d.a && x.d.a.mk && x.d.a.mk.pk && x.d.a.mk.pk.length && (!x.d.ag || x.d.ag === t.ag));
  if (q) { const a = q.d.a; waAlbOn(s, n, a.mk.pk, { sz: a.sz, c: q.d.c || a.c, rel: q.id === 'band_arr' ? a.sz ? Math.max(q.at + 1, albRelAt(a)) : q.at + 2 : q.at, due: n.ag && n.ag !== '소속 없음' ? wcoAlbDue(s, n, albSzK(a.sz)) : 0 }); }
  else n.anx = s.t + U.int(1, 3);
  waSongs(s, n, (s.chart || []).filter(e => e && e.job === id && !e.pj && chartNow(s, e).on), M, 'me:' + id);
}
// 업계로 복귀하는 사람이 같은 분야로 돌아오면 (npc.js wJobNpc) 지난 앨범이 이어진다. E: 끝난 활동 기록 (s.w.T)
function waBack(s, n, E) {
  if (!E || E.f !== n.f) return;
  if (E.disc) { n.disc = E.disc; delete E.disc; }
  for (const k of ['lastFull', 'lastSize', 'relT', 'a0', 'sig', 'cRun']) if (E[k] != null) n[k] = E[k];
  if (!(n.disc && n.disc.length)) n.a0 = 1;
  n.aFlops = 0; n.anx = s.t;
}
// 자녀에게 넘길 때 달 번호를 D만큼 옮긴다 (npc.js npcCarry)
function waCarry(n, D) {
  for (const k of ['anx', 'lastFull', 'relT']) if (typeof n[k] === 'number') n[k] += D;
  if (n.alb) { n.alb.at += D; n.alb.rel += D; }
  if (n.cb && n.cb.L) for (const e of n.cb.L) e.w0 += D * 4;
  for (const A of [n.alb && n.alb.sg].concat((n.disc || []).map(d => d.s))) if (A) for (const g of A) if (g[7]) g.length = g[6] ? 7 : 6; // v382: 놓친 곡 표시는 자녀에게 넘기지 않는다
}
// v382: 세계 회사의 곡 창고 · 작곡가에게 돌아간 곡의 달 (npcCarry — 회사를 돌려준 뒤)
function waStkCarry(w, D) {
  const go = z => { for (const k of ['at', 'b', 'bump', 'nx']) if (z[k] != null) z[k] += D; if (z.tr) for (const e of z.tr) e[1] += D; delete z.ls; delete z.pa; delete z.pn; }; // v383: 플레이어가 고른 표시도 (자녀의 직장 번호와 겹친다)
  for (const k in w.C || {}) { const B = w.C[k].stk; if (!B) continue; B.last += D; if (B.rec) B.rec.m += D; B.songs.forEach(go); }
  for (const id in w.sgp || {}) w.sgp[id].forEach(go);
}
// 맞대결 (npc.js npcClashTick): 만들던 앨범을 at달에 맞춘다 — 두 달까지 미루고, 녹음 중이면 한 달 당긴다
function waMeet(s, n, at) {
  const A = n.alb; if (!A || A.rel === at || n.ph === 'rest') return;
  if (n.cp && cpHf(ldCal(s) + A.rel - s.t) !== cpHf(ldCal(s) + at - s.t)) return; // v396: 다른 반기로 넘기지 않는다 (반기 두 번)
  if (A.rel < at && at - A.rel <= 2) { A.dl = (A.dl || 0) + at - A.rel; A.rel = at; }
  else if (A.sg && A.rel === at + 1 && A.rel - s.t <= albSz(A.sz).st[2] + 1 && at > s.t) A.rel = at;
}
// ── 기록 찾기 · 데뷔 팬
// 앨범 번호로 낸 앨범 (활동이 끝난 가수면 세계의 끝난 활동 기록에서)
function waRec(s, o, al, N) { const n = N ? N[o] : npcBy(s, o), L = n && n.disc || (s.w.T[o] || {}).disc; if (L) for (let i = L.length - 1; i >= 0; i--) if (L[i].id === al) return L[i]; return null; }
// 세계 신인의 데뷔 팬 (music.js TIER_DEB_F · debFanM — 플레이어 그룹과 같은 표. 솔로 가수는 표가 없어 예전 그대로)
function waDebF(s, n) {
  if (n.f !== 'idolg' && n.f !== 'band') return;
  const band = n.f === 'band', P = (n.pi || []).map(id => { const p = s.people[id], r = s.w.P[id]; return p || (r && r.tl ? { tal: wTalR(s, r), prd: r.prd } : null); });
  npcSetFans(n, Math.round(tierDebF(waAg(s, n).t, band) * debFanM(P)) + (band ? U.int(100, 800) : U.int(300, 2000)));
}
// ── ⑦ 화면: 검색 창 가수 카드의 '앨범' 탭 (search.js srNHTML) · 음악 기획사 카드의 '만드는 앨범' (worldco.js wcoCardHTML)
// 만들고 있는 앨범 한 줄: 규모 · 단계 · 나올 달
function waMakeT(s, n) {
  const A = n.alb; if (!A) return '';
  const k = Math.max(1, A.rel - s.t);
  return `${A.db ? '데뷔 ' : ''}${albSz(A.sz).name} · ${n.ph === 'rest' ? '활동 중단' : A.sg ? albStepW(A.sz, k) : '기획 중'} · ${k === 1 ? '다음 달' : `${albMonW(k)} 뒤`} 발매`;
}
// 최고 순위: 앨범 기록은 달이 끝나야 적히므로 이번 주 차트 (market.js mktChartHTML과 같은 주)의 순위도 함께 본다. 이달에 나와 아직 차트에 안 든 곡은 '-'
function waBest(s) {
  const M = {}, now = calY(s) * 12 + calM(s) + 1;
  if (mktOn(s)) for (const x of mktChart(s, mktNowW(s))) if (x.e.al && !x.e.m) M[x.e.al + ':' + (x.e.bi || 0)] = x.r;
  const best = (D, i) => { const r = Math.min(D.s[i][4] || 999, M[D.id + ':' + i] || 999); return r < 999 ? r : 0; };
  return { best, t: (D, i, w) => { const r = best(D, i); return r ? `${w || ''}${r}위` : D.y * 12 + D.m === now ? '-' : '100위 밖'; } };
}
// 앨범 목록 (최근 것부터). 줄을 누르면 실린 곡 (UI.waO — 펼친 앨범 번호)
function waTabHTML(s, n) {
  const L = n.disc || [], N = {}, M = waMakeT(s, n), B = waBest(s); let k = 0;
  for (const D of L) if (D.z === 'full') N[D.id] = n.a0 ? '정규' : `정규 ${++k}집`;
  const tag = t => `<i class="mkc-k">${t}</i>`, row = D => {
    const on = UI.waO === D.id, T = [D.db ? '데뷔' : '', D.ff ? '첫 정규' : '', D.cl ? '명반' : '', D.s.some(g => g[6]) ? '역주행' : ''].filter(Boolean).map(tag).join(''), c = D.s.filter((g, i) => i && B.best(D, i)).length;
    return `<tr class="has-card${on ? ' wa-on' : ''}" data-wao="${U.esc(D.id)}"><td>${D.y}년${D.m ? ` ${D.m}월` : ''}</td><td>${N[D.id] || albSz(D.z).name}</td><td>「${U.esc(D.s[0][0])}」${T}</td><td>${B.t(D, 0)}</td><td>${c ? `${c}곡` : '-'}</td><td>${D.al ? `${D.al.toLocaleString()}장` : '-'}</td></tr>` + (on ? `<tr class="wa-d"><td colspan="6"><table class="list"><tr><th>곡</th><th>작곡</th><th>최고</th><th>차트</th></tr>${D.s.map((g, i) => `<tr><td>${i ? '' : `${tag('타이틀')} `}「${U.esc(g[0])}」${g[6] ? tag('역주행') : ''}</td><td>${U.esc(g[2] || '-')}</td><td>${B.t(D, i)}</td><td>${g[5] ? `${g[5]}주` : '-'}</td></tr>`).join('')}</table></td></tr>` : '');
  };
  return (M ? srSec('만드는 중') + `<p class="sr-p">${U.esc(M)}</p>` : '') + srSec('앨범', L.length) + (L.length ? `<table class="list wa-t"><tr><th>발매</th><th>규모</th><th>제목</th><th>타이틀</th><th>수록 차트인</th><th>판매</th></tr>${L.slice().reverse().map(row).join('')}</table>` : `<p class="sr-p">${n.a0 || !n.disc ? '기록이 없다.' : '아직 없다.'}</p>`);
}
// 음악 기획사 카드: 만드는 앨범 (나올 달이 가까운 셋). v382: '최근 앨범' 줄은 뺐다 (사용자 2026-12-20 "최근 1년동안 낸 곡/앨범은 삭제")
function waCoHTML(s, name) {
  if (!npcOn(s)) return '';
  const N = s.npc.L.filter(n => n.ag === name && NPC_FANM[n.f]), M = N.filter(n => n.alb && n.alb.ag && n.ph !== 'rest').sort((a, b) => a.alb.rel - b.alb.rel).slice(0, 3);
  return M.length ? srSec('만드는 앨범') + infoTable(M.map(n => [n.n, waMakeT(s, n)])) : '';
}
// v381: 백과사전 '세계 가수의 앨범' (아이돌 · 솔로 가수 · 밴드 멤버 · 내 회사 — ui.js)
const WAL_SD = [
  ['안무가 · 세션 연주자', '아이돌 그룹의 타이틀곡에는 업계 안무가 한 명이, 아이돌 그룹과 솔로 가수의 앨범에는 업계 세션 연주자 네 명 (기타 · 베이스 · 건반 · 드럼)이 붙는다. 팬이 많은 팀일수록 잘하는 사람이 맡는다. 안무가가 업계 평균보다 잘하면 타이틀곡의 점수가 오르고 못하면 내려간다. 세션이 평균보다 잘하면 그 앨범에 실린 모든 곡의 완성도가 오른다. 세션 연주자 한 사람은 한 달에 앨범 세 장까지 맡는다. 밴드와 악기를 치며 노래하는 솔로 가수는 직접 연주해서 세션을 쓰지 않는다. 플레이어의 앨범에도 똑같이 붙고, 누가 맡았는지는 성적표의 제작 과정에 나온다. 내 회사 그룹의 안무는 우리 댄스 트레이너가 부를 수 있는 업계 안무가보다 잘하면 그 트레이너가 맡는다'], // v513 · v528 (npc.js msSes · msStage)
  ['앨범 만들기', '업계의 아이돌 그룹 · 솔로 가수 · 밴드도 플레이어와 같은 규칙으로 앨범을 만든다. 1월과 7월에 본부장 (본부가 없으면 대표)이 앞으로 열두 달의 활동 계획을 짜고, 그 달에 맞춰 만들기 시작한다. 기획부터 디지털 싱글 3달 · 싱글 5달 · 미니 6달 · 정규 7달 만에 나온다. 아이돌 그룹의 데뷔 앨범은 데뷔조 동안 만들어 둬 데뷔한 다음 달에 나온다'],
  ['규모', '플레이어가 소속된 회사처럼 소속사의 크기 · 운영 성향 · 형편, 팬 수, 마지막 정규에서 지난 달, 최근 부진, 남은 계약을 보고 정한다. 소속 없는 가수와 솔로 가수는 디지털 싱글을 더 자주 낸다'],
  ['쉬는 기간', '디지털 싱글 1달 · 싱글 1~3달 · 미니 2~4달 · 정규 4~7달 뒤에 다음 앨범을 기획한다 (플레이어와 같다). 자주 내는 회사 · 성실한 사람은 짧은 쪽, 드물게 내는 회사 · 조용한 사람은 긴 쪽이 많다. 실패하면 한두 달 더 쉬고, 크게 흥행하거나 명반이면 앞당긴다'],
  ['곡', '실린 곡은 모두 세계에 있는 작곡가가 쓴 곡이다. 회사에 있는 가수는 회사 곡 창고에서 고르고, 이름난 작곡가에게 따로 맡긴 곡 · 송캠프 · 멤버가 쓴 곡은 A&R 팀장이 듣고 창고 곡과 견줘 떨어뜨린다. 밴드와 곡을 쓰는 가수는 자기 곡을 먼저 본다. 컨셉은 유행이거나 창고에 곡이 많은 쪽이다 (플레이어가 소속된 회사도). 소속 없는 가수는 그때그때 곡을 받는다. 완성도는 플레이어가 받는 데모곡과 같은 식이다'],
  ['A&R 팀과 곡 창고', '한국 음악 기획사의 A&R 팀은 소형 2명 · 중형 4명 · 대형 6명이다 (팀장까지). 플레이어 회사와 같은 규칙으로 매달 곡을 듣고 거른다 (팀장을 뺀 한 사람마다 10곡을 듣고 5곡을 올리고, 팀장이 절반을 남긴다 — 한 달 3 · 8 · 13곡). 남긴 곡은 어울리는 가수의 창고에 나뉘고 (한 팀 12곡 · 12달), 갈 곳이 없으면 미배정으로 5곡까지 6달 둔다. 새로 생긴 회사는 빈 창고로 시작하고, 새로 온 사람은 다음 달부터 듣는다. 자리가 비면 그달 일을 마친 뒤 새 사람이 온다'],
  ['곡이 모자랄 때', '창고 곡이 규모의 곡 수보다 적으면 어울리는 미배정 곡을 빌리고, 그래도 모자라면 낼 수 있는 가장 큰 규모로 낮춘다. 한 곡도 없으면 다음 달로 미룬다. 데뷔 앨범은 같은 회사에서 곡이 세 곡 넘게 있는 다른 팀의 창고에서도 빌린다'],
  ['곡값', '타이틀곡 값만 따로 낸다 (발매 때 제작비와 함께). 수록곡 값은 제작비에 들어 있다'],
  ['돌아간 곡', '떨어뜨린 곡 · 기한이 지난 곡은 작곡가에게 돌아가고, 작곡가는 그 가운데 좋은 곡을 다음 달부터 다른 회사에 다시 낸다 (떨어뜨린 회사에는 내지 않는다). 쓴 지 24달이 지났거나 네 회사에서 돌아온 곡은 더 내지 않는다. 작곡가는 곡을 실어 준 회사에 조금 더 보내고, 여섯 달 넘게 묵혔다 돌려보낸 회사에 조금 덜 보낸다 (해마다 반으로 잊는다)'],
  ['성적 · 팬', '앨범 평가 · 실물 판매 · 정규 간격 · 명반 · 실패하면 떠나는 팬은 플레이어 앨범과 같다. 느는 팬은 소속사 크기에 따라 다르다 (소속 없음 0.55 · 소형 0.6 · 중형 1 · 대형 2.4배). 데뷔 때 팬도 회사 크기와 멤버의 외모 · 스타성으로 정해진다'],
  ['수록곡 차트', '수록곡도 한 곡씩 음원 차트에서 겨룬다. 힘은 그 곡 완성도로 정해지고 (플레이어 수록곡과 같다), 팬이 적은 가수의 아주 좋은 수록곡은 드물게 입소문을 타 역주행한다'],
  ['소속사의 돈 · 평판', '제작비는 발매 때 나가고, 실물 · 음원과 8주 동안의 차트 몫이 들어온다. 팀이 앨범을 만든 회사에 있는 동안만이다. 앨범이 성공하면 회사 평판이 오르고 실패하면 내린다 (정규가 가장 크다)'],
  ['밀리거나 접는 앨범', '팀이 활동을 쉬면 쉬는 만큼 밀리고 여섯 달이 밀리면 접는다. 연습 · 녹음 중에 멤버가 떠나면 한두 달 밀린다. 회사를 옮기면 그 회사가 만들던 앨범은 나오지 않는다. 소속 없이 만들던 앨범은 회사에 들어가도 나온다'],
  ['맞대결', '상대가 만들던 앨범이 있으면 플레이어의 곡이 나오는 달에 맞춰 두 달까지 미루거나 한 달 당긴다. 그래도 안 맞으면 다음 곡까지 기다린다'],
  ['앨범 기록', '검색에서 가수를 찾아 \'앨범\' 탭을 열면 그 가수가 낸 앨범과 실린 곡, 작곡가, 차트 성적이 나온다. 회사를 맡거나 레이블로 영입하면 앨범 기록과 만들던 앨범이 그대로 따라온다. 세계가 시작되기 전에 낸 앨범은 기록이 없다'],
];
