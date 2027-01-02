'use strict';
// ───── v345 (14-7 회사 흥망 둘째): 세계의 회사 기록 — 평판 · 운영 성향 · 세운 해 · 대표 · 직원 ─────
// 사용자 (2026-12-13 승인): 세계의 회사 105곳 (기획사 78 · 영상 제작사 9 · 애니 제작사 9 · 학원 · 인강 9 — game.js coSlots의 bust 자리)마다 기록을 둔다
//   평판 (0~100 — 내 회사와 같은 눈금: 소형 24 · 중형 53 · 대형 80쯤, 승급 40 · 70), 운영 성향 (8가지 — v345는 적어 두기만, 행동 차이는 v347), 세운 해
//   (v385: 헤드헌터는 캐스팅 디렉터로 이름을 바꿨다. 설득은 v385~v394에 섭외 매니저, v395부터 본부장 — 본부가 없는 소형 · 해외 회사는 대표)
//   대표 · 직원은 세계에 실제로 사는 사람 (s.w.P). 헤드헌터 · 마케터는 크기가 아니라 종류로 (사용자: "규모보다는 종류에 따라 헤드헌터/마케터를 두는 게 맞는 거 같은데 /
//     댄스팀에 헤드헌터/마케터는 뭔가 어색하지 않음? 학원도 소형은 좀 이상하긴 하고") — 소형 학원은 원장만
//   v347: 댄스팀은 회사가 아니다 (사용자: "댄스팀은 그냥 돈 받아서 자기들끼리 N빵하는 게 어울릴 거 같아서 '회사' 개념으로 애초에 취급을 안 하는 게 맞는듯") — 기록 · 리더 자리 · 평판 · 돈 없음 (팀 해체는 그대로 — game.js coBust)
//     모델 에이전시는 배우 소속사로 합쳤다 (사용자: "그냥 배우 기획사랑 통합해야 될 거 같은데?") — 그래서 세계 회사는 87곳 (기획사 60 · 영상 제작사 9 · 애니 제작사 9 · 학원 · 인강 9)
//   평판은 실제 성적으로 오르내린다 (음악 — 음원 차트 첫 1위 · 음악방송 1위 · 가요 시상식 · 히트, 배우 · 예능인 · 성우 — 시상식 · 흥행, 버츄얼 · MCN — 한 해 구독자, 모델 — 히트)
//     매달 그 회사의 기준 (크기 + 대표 · 마케터 실력)으로 조금씩 돌아간다 — 성적이 없으면 기준으로, 끝(0 · 100)에 붙지 않게 오르는 일은 (100 − 평판)만큼, 내리는 일은 평판만큼
//     작품 · 작가가 회사와 이어지지 않은 분야 (CP사 · 댄스팀 · 제작사 · 학원 · 인강 · 해외 기획사)는 아직 성적이 없어 기준대로 (v346에서 잇는다)
//   회사 돈은 v346 (이번에는 적지 않는다 — 읽는 곳이 없고, 세계에 없는 돈을 지어내지 않게)
// 사람:
//   처음 세계 · 예전 저장은 처음 볼 때 모든 자리를 채운다 (wcoEnsure — 일 없는 세계 사람 가운데 그 자리 실력에 가까운 사람, 없으면 새 사람: 업계 스태프 명단과 같게 — npc.js msNew)
//     처음 채움은 세계 번호로 정한 난수로 (npcSeeded — 다른 난수 차례를 밀지 않게)
//   해마다 (wcoYear — wYear 끝): 세상을 떠남 · 나이 (은퇴) → 빈자리는 일 없는 세계 사람 · 업계 명단 사람 (경영인 · 마케터 · 프로듀서 · 연출감독 · 안무가 — 하던 일을 그만둔다)
//     맞는 사람이 없으면 그 자리는 다음 해까지 비워 둔다 (그해 가운데에 사람을 지어내지 않는다 — 명단은 세계가 해마다 채운다: msFill)
//     해외 회사는 그 나라에 업계 명단이 없어 해마다 채울 때 그 나라 사람을 새로 (npc.js wPosOwner · tpTrNew와 같게 — 봇: 일본 · 미국 기획사 자리가 몇 해씩 비었다)
//   자리를 맡은 사람: r.ps = [맡은 해, 자리 이름, 특기, 'wceo' 대표 · 'wstf' 직원, 자리 열쇠] (npc.js wPos와 같은 꼴 — 다른 세계 일에 뽑히지 않고 보관함에도 가지 않는다)
//     그만두면 지난 일 (th)에 남기고 일 없는 사람 (st 1)
//   회사가 문을 닫으면 (game.js coBust → wcoGone) 대표 · 직원은 사라지지 않고 일자리만 잃는다. 새 회사의 대표 · 직원은 바로 세계에서 (없으면 다음 해)
//   한 회사의 대표는 한 사람 (필립 분석: 예전에는 소형 기획사 대표 s.agBoss · CEO 제의의 창업자 s.w.wo · 회장이 따로 뽑혀 서로 달랐다)
//     기획사 대표 (music.js agBoss) · 소형 회사 CEO 제의의 창업자 (company.js ceo_offer)는 이 기록의 대표 (wcoHead). 큰 회사의 회장 (주인 — s.w.wo)은 대표와 다른 사람으로 그대로
//   내가 맡은 회사 (company.js hireMake — 이름이 같은 내 회사): 그동안 기록은 움직이지 않고, 대표는 나. 대표는 물러나고 (pv), 헤드헌터 · 마케터는 내 회사 직원이 된다
//     내가 물러나면 (hireEnd → wcoGive) 평판은 내 회사의 평판 그대로, 물러났던 대표가 아직 일 없이 살아 있으면 돌아오고, 내 회사 헤드헌터 · 마케터는 그 회사에 남는다
// s.w.C[자리 열쇠] = { r 평판, td 운영 성향, y0 세운 해, ceo · hh · mk 자리 (세계 사람 번호, 비면 null), rw 최근 평판이 오른 일 [[해, 달, 글], …] (셋까지), pv 내가 맡을 때 물러난 대표, ys 지난해 구독자 합 (버츄얼 · MCN) }
const WCO_TD = { tr: '신인 육성형', st: '유명인 영입형', lo: '저비용형', ag: '공격 투자형', ql: '완성도형', td: '유행형', sf: '안정형', lg: '장기 성장형' };
//   처음 성향: 크기마다 무게 (작은 회사는 저비용 · 유행 · 신인 육성, 큰 회사는 장기 성장 · 완성도 · 공격 투자 · 유명인 영입 · 안정)
const WCO_TDW = [null, { tr: 2, st: 0.5, lo: 3, ag: 0.5, ql: 1, td: 3, sf: 1, lg: 0.5 }, { tr: 2, st: 1, lo: 1.5, ag: 1.5, ql: 1.5, td: 1.5, sf: 2, lg: 1 }, { tr: 1.5, st: 2, lo: 0.3, ag: 2, ql: 2, td: 0.7, sf: 2, lg: 2.5 }];
// ───── v351 (14-7 다섯째): 운영 성향 · 대표 · 직원 실력이 실제 행동을 가른다 ─────
// 사용자 (2026-12-14): "경영인 자체 성향을 정하고 회사가 어울리는 성향의 경영인을 주로 데려오게" — 성향은 사람에게 (r.td 경영 성향 — 평생 그대로, 사람 카드에 보인다)
//   회사의 운영 성향 c.td = 지금 대표의 경영 성향 (대표가 앉을 때 — wcoSit). 대표 자리가 비면 마지막 성향 그대로. 처음 세계의 대표는 그 성향으로 회사를 운영해 온 사람 (r.td = c.td)
//   대표를 뽑을 때 (wcoFill 'ceo') 회사 성향과 같은 사람을 주로 (WCO_TDK.same), 아니면 그 크기의 처음 무게 ÷ 사람들의 평균 무게 (오래 지나도 크기별 분포가 처음과 비슷하게)
//   경영 성향을 처음 정할 때는 성격 (TRAITS — r.tr)이 무게를 준다 (WCO_TDT). 세계 번호 · 사람 번호로 정한 난수 (npcSeeded — 게임 난수를 밀지 않는다)
//   내 경영 성향 (내 플레이로 정해지는 것)은 v355 '내 회사도 같은 세계'에서
// 성향마다 행동 (WCO_TDB — '누가 가져가나'만 가른다. 모두 첫 어림 — 14-11에서 맞춤):
//   횟수 (같은 분야 회사들의 평균으로 나눠 분야 합은 그대로 — wcoTdM): tr 연습생 자리 · au 오디션 · cb 컴백 · cut 부진 팀 정리 · uk 무명 주연 발탁 · tp 유행 장르를 고르는 몫
//   고르는 무게 (wcoTdW — 나누지 않는다): db 데뷔할 팀 · hi 인기 50 이상 영입 · lo 인기 30 이하 영입
//   sl 직원 · 트레이너 실력 목표 (+) · bz 만드는 작품 하나마다 다음 작품을 덜 맡는 몫 배수 · bf 배당 전에 남겨 두는 돈 배수 · dm 데뷔까지 최소 달 (그룹이 하나도 없으면 예전대로)
//   lv 맡는 작품 규모 [소 · 중 · 대 · 대작] 무게 (규모는 먼저 정해진다 — 세계 규모 분포 그대로) · pp 영화 홍보 성향 (c.pp 숨은 성향 — 처음 무게)
const WCO_TDB = {
  tr: { tr: 1.3, st: 0.7, lo: 0.8, ag: 1.15, ql: 0.85, td: 1, sf: 1, lg: 1 },
  au: { tr: 1.35, st: 0.65, lo: 0.8, ag: 1.2, ql: 0.9, td: 1.05, sf: 0.95, lg: 1 },
  cb: { tr: 1.02, st: 1, lo: 0.94, ag: 1.18, ql: 0.8, td: 1.14, sf: 0.96, lg: 0.98 },
  cut: { tr: 0.9, st: 1.15, lo: 1.35, ag: 1.05, ql: 0.85, td: 1.2, sf: 0.75, lg: 0.75 },
  uk: { tr: 1.8, st: 0.4, lo: 1.3, ag: 0.65, ql: 0.9, td: 1, sf: 0.7, lg: 1 },
  tp: { tr: 0.8, st: 1, lo: 0.93, ag: 1.17, ql: 0.47, td: 2.17, sf: 0.8, lg: 0.67 },
  db: { tr: 1.4, st: 0.75, lo: 1, ag: 1.1, ql: 0.8, td: 1.2, sf: 0.9, lg: 0.9 },
  hi: { tr: 0.55, st: 2.2, lo: 0.7, ag: 1.35, ql: 1.1, td: 1.05, sf: 0.95, lg: 0.95 },
  lo: { tr: 1.6, st: 0.45, lo: 1.2, ag: 0.95, ql: 1.05, td: 1.1, sf: 0.9, lg: 1.1 },
  sl: { tr: 2, st: 2, lo: -5, ag: 3, ql: 5, td: -3, sf: -1, lg: 1 },
  bz: { ql: 1.5 }, bf: { sf: 1.25, lo: 1.25, ag: 0.75 }, dm: { ql: 14, lg: 9 },
  lv: { tr: [1.2, 1.1, 0.9, 0.7], st: [0.6, 0.9, 1.3, 1.4], lo: [1.9, 1.3, 0.5, 0.2], ag: [0.4, 0.8, 1.5, 2.2], ql: [0.8, 1.1, 1.2, 1.1], td: [1.1, 1.1, 1, 0.8], sf: [0.5, 1.5, 1.4, 0.5], lg: [0.9, 1.1, 1.1, 1] },
  pp: { ag: [0.3, 1.5, 2.5], td: [0.5, 1.5, 2], lo: [2.5, 1.5, 0.3], sf: [1, 3, 0.5], ql: [1.2, 2, 0.8] },
  //   v352: ip 웹툰 · 웹소설 원작을 고르는 몫 (횟수 — wcoTdM, 영상 · 애니 제작사)
  ip: { tr: 0.8, st: 1.1, lo: 0.9, ag: 1.2, ql: 0.6, td: 1.4, sf: 1.3, lg: 1 },
  //   v379: az 앨범 규모 [디지털 싱글 · 싱글 · 미니 · 정규] 무게 (lv처럼 배열을 그대로 읽는다 — 음악 기획사가 소속 가수의 규모를 정할 때 · music.js agSizeAuto. 세계 쪽 v381도 같은 표)
  az: { tr: [1.1, 1.1, 0.9, 0.8], st: [0.8, 0.9, 1.2, 1.2], lo: [1.8, 1.2, 0.6, 0.3], ag: [0.5, 0.8, 1.4, 1.8], ql: [0.5, 0.9, 1.2, 1.6], td: [1.6, 1.2, 0.8, 0.5], sf: [0.8, 1.3, 1.1, 0.7], lg: [0.9, 1.1, 1.1, 1.1] },
};
// 기조 (c.st — 긴축 −1 · 확장 1, wcoJudge)가 곱하는 것 [긴축, 확장]: au 오디션 · hi · lo 영입 · big 대작 (규모 2 · 3) 맡기
const WCO_STM = { au: [0.75, 1.2], hi: [0.7, 1.25], lo: [0.7, 1.25], big: [0.65, 1.3] };
// 경영 성향: 사람들의 처음 무게 (크기마다 무게의 평균) × 성격 (WCO_TDT). same: 대표를 뽑을 때 회사 성향과 같은 사람의 무게
const WCO_TDB0 = Object.fromEntries(Object.keys(WCO_TD).map(x => [x, (WCO_TDW[1][x] + WCO_TDW[2][x] + WCO_TDW[3][x]) / 3]));
const WCO_TDT = { kind: { tr: 2, lg: 2 }, blunt: { lo: 2, sf: 2 }, prank: { td: 3 }, perfect: { ql: 3 }, ambition: { ag: 3, st: 2 }, calm: { sf: 3, lg: 1.5 }, sensitive: { ql: 2 }, quirky: { td: 2, tr: 1.5 }, leader: { lg: 2, tr: 2 }, clumsy: { tr: 1.5, sf: 1.5 }, cool: { st: 2, lo: 1.5 }, chatty: { st: 2, td: 1.5 } };
const WCO_TDK = { same: 60, far: 0.7, far2: 0.4, wide: 1.7 };
// 그 사람의 경영 성향 (대표를 맡으면 그대로 적는다 — wcoSit)
function wcoTdOf(s, r) {
  if (!r) return null;
  if (r.td) return r.td;
  const B = WCO_TDT[r.tr] || {};
  return npcSeeded(s.w.id + ':mtd:' + r.id, () => U.wpick(Object.keys(WCO_TD), x => WCO_TDB0[x] * (B[x] || 1)));
}
// 대표 후보의 무게 (회사 성향 td · 크기 t)
function wcoCeoW(s, r, td, t) { return wcoCeoWTd(wcoTdOf(s, r), td, t); }
// v358: 같은 무게를 성향 열쇠로 (내 대표 제의 — company.js ceoOfferMonth). x 후보 성향 · td 회사 성향 · t 크기
function wcoCeoWTd(x, td, t) { return x === td ? WCO_TDK.same : (WCO_TDW[t] ? WCO_TDW[t][x] : 1) / WCO_TDB0[x]; }
//   궁합 = 내 무게 ÷ 사람들의 평균 무게 (사람들의 성향 몫은 처음 무게 WCO_TDB0 — 세계 대표 뽑기에서 내가 뽑힐 몫이 평균보다 몇 배인가). 사용자 2026-12-15 v358 ③ 답 2 '세계와 같은 식'
function wcoCeoFit(x, td, t) {
  if (!x || !td || !WCO_TD[td]) return 1;
  const K = Object.keys(WCO_TD), z = K.reduce((a, k) => a + WCO_TDB0[k], 0), m = K.reduce((a, k) => a + WCO_TDB0[k] / z * wcoCeoWTd(k, td, t), 0);
  return m > 0 ? wcoCeoWTd(x, td, t) / m : 1;
}
// 대표 고르기: 자리 실력 ± far × wide 안의 후보 모두 (가까운 사람 — npc.js wPosNear의 폭 WP.d 안 — 이 1, far 안은 WCO_TDK.far, 그보다 먼 사람은 far2) × 성향 무게
//   가까운 사람만 보면 후보가 서넛뿐이라 같은 성향이 없을 때가 잦았다 (시험: 대표가 바뀔 때 절반쯤 성향이 바뀜)
function wcoCeoPick(s, k, C, v, L) {
  if (!C.length) return null;
  const c = s.w.C[k], t = wcoSlot(k).t;
  return U.wpick(C, r => { const d = Math.abs(v(r) - L); return wcoCeoW(s, r, c.td, t) * (d <= WP.d ? 1 : d <= WCO.far ? WCO_TDK.far : WCO_TDK.far2); });
}
// 성향 배수 (한 달 동안 같은 분야 평균을 모아 둔다 — 회사 이름 → 열쇠도)
let WCO_TDC = null;
function wcoTdCache(s) { if (!WCO_TDC || WCO_TDC.w !== s.w || WCO_TDC.t !== s.t) WCO_TDC = { w: s.w, t: s.t, m: {}, k: null }; return WCO_TDC; }
function wcoKeyC(s, n) {
  if (!n || !wcoOn(s)) return null;
  if (s.w.C[n]) return n;
  const T = wcoTdCache(s);
  if (!T.k) { T.k = {}; for (const k in s.w.C) { const sl = wcoSlot(k); if (sl) T.k[sl.n] = k; } }
  return T.k[n] || null;
}
function wcoTdRaw(c, key) { const T = WCO_TDB[key], S = WCO_STM[key]; return (T && T[c.td] != null ? T[c.td] : 1) * (S && c.st ? S[c.st > 0 ? 1 : 0] : 1); }
// 횟수 배수: 그 회사 ÷ 같은 종류 회사들의 평균 (내가 맡은 회사는 1 — 내가 정한다)
//   평균의 무게 (Codex 검수: 회사 수로만 평균 내면 정원 · 팀 수가 큰 회사 쪽으로 세계 합이 흔들린다): 연습생 자리 tr은 크기마다 기본 정원 (npc.js TP.tr),
//   컴백 cb · 부진 정리 cut은 그 회사의 활동 팀 수 (업계 가수 — 한 달에 한 번 센다). 연습생 자리는 넷 아래로 줄지 않아 (반올림 포함) 합이 한두 자리 다를 수 있다
function wcoTdWt(s, q, o, what) {
  if (what === 'tr') return typeof TP !== 'undefined' && TP.tr ? TP.tr[o.t] || 0 : 1;
  if (what !== 'cb' && what !== 'cut') return 1;
  const T = wcoTdCache(s);
  if (!T.nt) { T.nt = {}; if (npcOn(s)) for (const n of s.npc.L) if (n.ag && NPC_FANM[n.f]) T.nt[n.ag] = (T.nt[n.ag] || 0) + 1; }
  return T.nt[o.n] || 0;
}
function wcoTdM(s, key, what) {
  const k = wcoKeyC(s, key), c = k && s.w.C[k], sl = c && wcoSlot(k);
  if (!c || !sl || wcoMine(s, k)) return 1;
  return wcoTdRaw(c, what) / wcoTdAvg(s, sl.kd, what);
}
// 같은 분야 회사들의 평균 배수 (위 wcoTdM의 나누는 값 — v358: 내 경영 성향을 거꾸로 읽을 때도 company.js coTdNear)
function wcoTdAvg(s, kd, what) {
  if (!wcoOn(s)) return 1;
  const T = wcoTdCache(s), id = what + ':' + kd;
  if (T.m[id] == null) { let n = 0, sum = 0; for (const q in s.w.C) { const o = wcoSlot(q); if (!o || o.kd !== kd || wcoMine(s, q)) continue; const w = wcoTdWt(s, q, o, what); n += w; sum += w * wcoTdRaw(s.w.C[q], what); } T.m[id] = n > 0 && sum > 0 ? sum / n : 1; }
  return T.m[id];
}
// 고르는 무게 (나누지 않는다) · 더하는 값 (sl) · 그 밖 (bz · bf · dm — 없으면 d)
function wcoTdW(s, key, what) { const k = wcoKeyC(s, key), c = k && s.w.C[k]; return c && !wcoMine(s, k) ? wcoTdRaw(c, what) : 1; }
function wcoTdV(s, key, what, d) { const k = wcoKeyC(s, key), c = k && s.w.C[k], T = WCO_TDB[what]; return c && !wcoMine(s, k) && T && T[c.td] != null ? T[c.td] : d; }
// 실력 곡선 (company.js coHHc — 빈자리는 0): 대표 사업 · 스카우트 눈 (내 회사 오디션 npc.js tpEyeH와 같은 식 — v386 보탬부터 헤드헌터 · 대표 가운데 높은 쪽 하나만) · 설득력 (v395: 본부장과 대표 가운데 설득이 더 높은 쪽 — 내 회사 company.js coPers와 같은 식) · 마케터
function wcoCv(s, id, kk) { return id && wcoAlive(s, id) ? coHHc(wcoLv(s, id, kk)) : 0; }
function wcoBizC(s, k) { const c = wcoOn(s) && s.w.C[k]; return c ? wcoCv(s, c.ceo, 'biz') : 0; }
function wcoEye(s, key, tier) {
  const k = wcoKeyC(s, key), c = k && s.w.C[k];
  if (!c) return TP.te[tier || 1];
  return Math.max(0.95 * wcoHhCv(s, c), 0.6 * wcoCv(s, c.ceo, 'scout')); // v388: 캐스팅 팀 (wcoHhLv) // v386 보탬: 높은 쪽 하나만 (사용자 2026-12-21 "세계도 같게")
}
//   v395: dv를 주면 그 본부의 본부장, 없으면 (그 본부장 자리가 비었어도) 가장 설득을 잘하는 본부장. 본부장인 플레이어도 한 명으로
function wcoPers(s, k, dv) {
  const c = wcoOn(s) && s.w.C[k]; if (!c) return 0;
  const V = WCO_HD.slice(0, wcoHdN(wcoSlot(k))).filter(g => c[g]).map(g => [s.w.P[c[g]] && s.w.P[c[g]].dv || 0, wcoCv(s, c[g], 'pers')]), kind = ldMeHd(s, k);
  if (kind) V.push([s.tracks[kind].dv || 0, coHHc(lv(me(s), 'pers'))]);
  const own = dv ? V.find(e => e[0] === dv) : null;
  return Math.max(wcoCv(s, c.ceo, 'pers'), own ? own[1] : V.reduce((a, e) => Math.max(a, e[1]), 0));
}
// 그 가수의 본부 (한국 음악 기획사 중형 · 대형만 — c.dg)
function wcoGrpDv(s, n) { const k = wcoKeyC(s, n.ag), c = k && s.w.C[k]; return c && c.dg && c.dg[n.id] || 0; }
// 본부마다의 설득 평균 (본부가 없으면 회사 하나)
function wcoPersM(s, k) { const n = wcoDvN(wcoSlot(k)); let v = 0; for (let d = 1; d <= n; d++) v += wcoPers(s, k, d); return n ? v / n : wcoPers(s, k); }
// v385: 그 음악 기획사의 설득이 같은 시장 음악 기획사 평균보다 얼마나 좋은가 (재계약 — npc.js npcIdolRenew). 내가 맡은 회사 · 세계 기록이 없는 회사는 0
function wcoPersD(s, n, dv) {
  const k = wcoKeyC(s, n), sl = k && s.w.C && s.w.C[k] && !wcoMine(s, k) ? wcoSlot(k) : null;
  if (!sl || sl.kd !== 'music') return 0;
  const L = AGENCIES.filter(a => a.kind === 'music' && !a.off && (a.mkt || 'kr') === sl.mk && s.w.C['ag:' + a.id]);
  return L.length ? (dv ? wcoPers(s, k, dv) : wcoPersM(s, k)) - L.reduce((p, a) => p + wcoPersM(s, 'ag:' + a.id), 0) / L.length : 0;
}
// 업계 인물을 데려가는 무게 (npc.js npcAgPick · npcCtEnd): 성향 (인기 50 이상 hi · 30 이하 lo · 사이는 섞어서) × 기조 × (0.7 + 0.8 × 설득력 + 0.5 × 평판 곡선)
function wcoAgW(s, a, n) {
  const k = wcoKeyC(s, a.n), c = k && s.w.C[k];
  if (!c || wcoMine(s, k)) return 1;
  const p = n ? n.pop || 0 : 40, x = U.clamp((p - 30) / 20, 0, 1);
  return (wcoTdRaw(c, 'lo') * (1 - x) + wcoTdRaw(c, 'hi') * x) * (0.7 + 0.8 * wcoPers(s, k) + 0.5 * Math.pow(c.r / 100, 2)) * (wcoOvMk(s, k) ? WCO_ST.ovW : 1); // v388: 마케팅 팀이 모자라면 덜 데려온다
}
// 제작사가 감독 · 작가 · 애니메이터를 몇 명 보고 고르나 (n — 예전 값): 헤드헌터가 비면 하나 덜, 스카우트 곡선 hk 넘으면 하나 더 (첫 어림 — 14-11에서 맞춤)
const WCO_SK = { hk: 0.36 };
function wcoStaffK(s, key, n) { const k = wcoKeyC(s, key), c = k && s.w.C[k]; if (!c || wcoMine(s, k)) return n; const h = wcoHhCv(s, c); return h <= 0 ? Math.max(1, n - 1) : h >= WCO_SK.hk ? n + 1 : n; }
// 그 제작사가 그 규모의 작품을 좋아하는 무게 (크기 궁합 WCO_LV × 운영 성향 × 기조 — wcoProdPick과 같은 조각)
function wcoLvW(s, n, lv) {
  const k = wcoKeyC(s, n), c = k && s.w.C[k], sl = c && wcoSlot(k), W = WCO_LV[lv] || WCO_LV[1];
  if (!sl) return 1;
  const T = WCO_TDB.lv[c.td];
  return (W[sl.t] || 0.05) * (T ? T[lv] : 1) * (c.st && lv >= 2 ? WCO_STM.big[c.st > 0 ? 1 : 0] : 1);
}
// v351: 같은 크기 거는 곳 (방송사 · OTT · 배급사) 가운데 작품이 어디로 가나 (market.js mktVPick — 남은 자리 수에 더한다): 운영 성향 궁합 + 최근 함께 흥행한 제작사 (c.wk — 장기 성장형은 더)
//   심사 점수 · 바닥 · 자리 수는 그대로 (v350에서 잰 무산 · 창고는 그대로 — 조언자). 첫 어림 — 14-11에서 맞춤
const WCO_DF = { td: { ag: 1.5, lo: 1, st: 1, tr: 1, td: 1, ql: 1, sf: 1 }, pt: 1, ptl: 1.5, pop: 60, q: 65, rep: 60 };
function wcoDistFit(s, D, v) {
  const c = wcoOn(s) && D && s.w.C['dist:' + D.id], F = WCO_DF;
  if (!c) return 0;
  const X = wcoIdxC(s), L = (v.c || []).filter(x => x[1] === 1), cn = v.cn && wcoKeyC(s, v.cn), tv = s.trendTV || {};
  const ok = {
    ag: () => v.lv >= 2, lo: () => v.lv <= 1, ql: () => v.q >= F.q, td: () => { const g = v.k === 'anime' ? tv.anime : tv.drama; return !!g && v.g === g; }, tr: () => L.some(x => !x[2]),
    st: () => L.length && L.every(x => x[2] && X.id[x[2]] && (X.id[x[2]].pop || 0) >= F.pop), sf: () => !!cn && s.w.C[cn] && s.w.C[cn].r >= F.rep,
  }[c.td];
  let f = ok && ok() ? F.td[c.td] : 0;
  if (v.cn && (c.wk || []).some(e => e[5] === v.cn && e[4] >= 1)) f += c.td === 'lg' ? F.ptl : F.pt;
  return f;
}
// v351: 백과사전 (진로 — 회사 대표 칸 'ui.js'). 뜻 풀이는 여기에만 (사용자: "설명은 백과사전 밖에서 최대한 안 보이게")
const WCO_TDD = [
  ['신인 육성형', '연습생 자리를 넉넉히 두고 공개 오디션에서 한 번에 여럿 뽑는다 · 신인을 자주 데뷔시키고 무명 배우를 주연으로 잘 뽑는다 · 아직 인기가 낮은 사람을 데려온다'],
  ['유명인 영입형', '이미 이름난 가수 · 배우 · 크리에이터 · 작가를 데려온다 · 연습생은 적게 두고 데뷔는 드물다'],
  ['저비용형', '작은 작품을 맡고 영화 홍보비를 적게 쓴다 · 성적이 안 나는 팀은 빨리 정리한다 · 돈을 넉넉히 남겨 둔다'],
  ['공격 투자형', '대작을 맡고 컴백이 잦으며 영화 홍보비를 크게 쓴다 · 돈을 덜 남겨 둔다'],
  ['완성도형', '아이돌 연습생을 14개월 이상 다듬은 뒤 데뷔시킨다 (그 회사에 아이돌 그룹이 하나도 없으면 빨리) · 컴백이 드물고 작품을 적게 맡는다 · 실력 좋은 스태프를 찾는다'],
  ['유행형', '그해 유행하는 장르를 많이 고르고 데뷔 · 컴백이 빠르다'],
  ['안정형', '중간 규모 작품을 맡고 성적이 안 나는 팀과도 오래 함께한다 · 돈을 넉넉히 남겨 둔다'],
  ['장기 성장형', '내 회사의 \'기본\' 정기 교육처럼 교육비를 내고 대표 · 스태프 · 트레이너를 빨리 키운다 · 아이돌 연습생은 9개월 이상 다듬는다'],
  ['경영 성향', '회사를 운영하는 사람마다 하나씩 있다 (대표 · 전 대표 · 경영인 카드). 회사의 운영 성향은 지금 대표의 경영 성향이고, 회사는 같은 성향의 대표를 주로 데려온다'],
  ['요즘 긴축 중 · 확장 중', '돈이 붙는 업계 회사 (기획사 · 버츄얼 기획사 · MCN · 배우 · 모델 소속사 · CP사 · 영상 · 애니 제작사)는 해마다 1월에 지난해 장부를 같은 분야 회사들과 견준다. 손해가 크거나 적자가 이어져 돈이 마르면 긴축 (오디션 · 영입 · 대작 · 영화 홍보 · 정기 교육을 줄인다 — 있는 사람은 내보내지 않는다), 남는 게 많고 돈이 넉넉하면 확장. 대표가 유능할수록 그때를 잘 알아챈다'],
  ['회사 커짐 · 줄어듦', '해마다 1월에 지난해 장부 · 평판 · 소속 인물 (제작사는 작품)을 같은 분야 회사들과 견준다. 자기보다 크지 않은 회사들 가운데 잘 벌고 평판 · 자본이 넉넉하면 한 단계 커지고 (돈이 많이 모였을수록 빨리), 적자가 이어지거나 평판이 크게 떨어지면 한 단계 줄어든다 · 줄어도 이미 있는 연습생 · 소속 인물은 내보내지 않는다 · 공격 투자형 · 유행형은 커지기도 줄기도 쉽고, 안정형 · 저비용형은 덜 크지만 잘 버틴다 · 대표가 유능할수록 잘 크고 덜 준다'],
  ['파산 · 폐업', '회사의 빚이 한도 (처음 물가로 소형 5억 · 중형 20억 · 대형 80억 원 — 영상 · 애니 제작사는 그 크기 작품 한 편 제작비)를 넘고 적자가 이어지면 문을 닫는다. 중형 · 대형은 먼저 한 단계 줄고 한 해 동안 다시 일어설 기회를 얻는다 · 만드는 작품이 있는 제작사는 공개를 기다린다 (중형 · 대형은 한 해만) · 소속이 3년 넘게 텅 빈 소형 회사도 문을 닫는다 · 남은 빚은 회사와 함께 사라진다'],
  ['회생 절차', '그 크기의 회사가 너무 적어 줄지도 닫지도 못하는 중형 · 대형 회사가 두 해 넘게 빚 한도를 넘기면 회생 절차를 밟는다. 남은 빚이 없어지고, 예전 주주의 주식도 없어진다. 회장은 물러나고 지금 대표가 새 주인이 된다. 직원과 소속 아티스트는 그대로 남는다'],
  ['MCN의 편집자', '업계 MCN은 1월마다 지난해 순이익으로 편집자 수를 정한다. 적자면 그만큼 줄이고, 흑자면 늘린다. 적어도 한 명은 둔다'],
  ['회사 수', '분야마다 회사 수가 늘고 준다 (기획사 12~24곳 · 배우 · 모델 소속사 · 버츄얼 기획사 · MCN · CP사 · 영상 · 애니 제작사 5~12곳 · 일본 버츄얼 기획사 1~3곳). 문을 닫은 회사의 자리는 한동안 비어 있다가 새 회사가 들어선다 · 그 분야 회사가 너무 적어지거나 그 크기의 마지막 회사가 문을 닫으면 그 자리에 바로 새 회사가 선다 · 학원 · 인강 회사 · 해외 음악 기획사 · 방송사 · OTT · 배급사는 수가 그대로다'],
  ['그냥 생기는 회사', '다른 회사가 망하지 않아도 해마다 1월에 새 회사가 생길 수 있다. 그 분야에 흑자 회사가 많을수록, 처음보다 회사가 적을수록 (MCN은 소속 없는 크리에이터가 많을수록), 회사 수가 아직 넉넉하지 않을수록, 세울 만한 이름난 사람 · 실력자가 있을수록 잘 생긴다 · 세계 모두 한 해 세 곳까지'],
  ['독립', '중형 · 대형 회사에서 5년 넘게 일한 실력 좋은 캐스팅 디렉터 · 본부장 · 마케터 · 기획사 트레이너는 회사를 나와 같은 분야에 새 회사를 세우기도 한다 · 다니던 회사는 그 자리에 새 사람을 들인다'],
  ['문 닫은 회사', '최근 문을 닫은 40곳은 검색 창 회사 목록 맨 아래에서 볼 수 있다 (문을 닫을 때의 크기 · 평판 · 자본금 · 대표 · 소속)'],
  ['새 회사', '새 회사는 세계에 사는 사람 (은퇴한 가수 · 배우 · 작가 · 버츄얼 아이돌 · 크리에이터, 프로듀서 · 감독 · 애니메이터, 전 대표 · 경영인, 큰 회사에서 독립한 스태프)이 세운다. 이름값 · 실력이 높을수록 훨씬 자주 세운다 · 보통 소형이고 아주 이름난 사람은 중형으로 시작하기도 한다 · 세운 사람이 대표가 되고, 그 사람의 경영 성향이 회사의 운영 성향이 된다 · 사업을 해 본 적 없는 사람은 사업 실력이 낮게 시작해 일하며 는다'],
  ['대표 · 본부장 · 캐스팅 디렉터 · 마케터', '실력이 높을수록 효과가 가파르게 커진다 · 캐스팅 디렉터와 대표의 스카우트 실력이 오디션의 눈이 되고, 본부장이나 대표의 화술이 좋으면 영입 · 재계약 · 학교 제휴에서 이기며, 캐스팅 디렉터가 좋으면 감독 · 작가를 더 잘 고른다 · 해마다 일하며 자란다'],
  ['회사 스태프 · 업무 과중', '업계 회사도 스태프가 업무 과중에 걸리지 않게 운영한다 · 한 사람 몫은 내 회사와 같다 (마케터는 그룹 · 기수 · 작품 2개, 캐스팅 디렉터는 공개 오디션 1차 30명, 트레이너는 배우는 사람 20명) · 넘으면 한 달에 한 명씩 사람을 더 뽑고, 못 뽑으면 일을 줄인다 (새 데뷔 · 새 기수를 미루고, 영입 · 작품을 덜 맡고, 연습생을 덜 뽑고, 1차에서 보는 지원자를 줄인다) · 마케팅 팀 실력은 팀장 80% + 팀원 10%씩, 캐스팅은 가장 잘 보는 사람 100% + 나머지 5%씩 · 빚이 있거나 긴축 중이면 새로 뽑지 않는다 · 일이 줄어 필요한 사람보다 2명 이상 많은 때가 6달 이어지면 한 달에 한 명씩 내보낸다 (팀장 · 그 분야에서 가장 잘 가르치는 트레이너는 남기고 월급이 많은 사람부터) — 내보낸 사람은 3년 동안 그 회사에 다시 뽑히지 않는다'],
  ['본부', '한국의 음악 · 버츄얼 기획사는 중형이면 두 본부, 대형이면 세 본부로 나뉘고 본부마다 본부장이 있다 · 배우 소속사 · MCN · 영상 · 애니 제작사 · CP사는 중형부터 본부장이 한 명 있다 · 본부장의 사업 실력이 같은 크기 회사의 평균보다 높으면 회사 평판의 기준이 오르고, 낮으면 내린다 · 대표 자리가 비면 본부장이 가장 유리하다'],
  ['업계 회사에서 일할 때 팀', '마케터 · 트레이너 · 모델 · 학원 강사 · 번역가 · 아이돌로 업계 회사와 일하면 그 회사의 실제 마케팅 팀 · 트레이너 · 캐스팅 디렉터 · 원장과 함께 일한다 · 내가 마케터나 트레이너면 회사 카드의 그 팀에 나도 들고, 회사는 나를 일손 한 명으로 쳐서 업무 과중을 본다 (그 팀에 다른 사람이 있을 때 — 실력 계산은 그 회사 사람만) · 그만두거나 군에 가면 자리가 비고, 모자라면 회사가 한 달에 한 명씩 채운다 · 일이 줄어 사람을 내보낼 때 나는 고르지 않는다 · 나중에 그 회사를 CEO로 맡으면 함께 일하던 사람들이 그대로 내 스태프가 된다'],
  ['맡았다 돌려준 회사', '내가 CEO로 맡았던 회사를 돌려주면 연습생 · 데뷔 전 그룹 멤버 · 트레이너 · 스태프가 모두 그 회사에 남는다 (밴드 연습생은 회사 밖 밴드 지망생으로) · 그 회사에서 배우며 자라고 데뷔하거나 은퇴한다 · A&R 팀이 회사 크기보다 많으면 저절로 줄 때까지 새로 뽑지 않는다 · 같은 회사를 다시 맡으면 남아 있던 사람들이 그대로 돌아온다'],
  ['방송사 · OTT · 배급사', '같은 크기 가운데 운영 성향에 맞는 작품과 최근 함께 흥행한 제작사의 작품을 먼저 받는다'],
  ['웹툰 · 웹소설 원작', '유행형 · 안정형 · 공격 투자형 제작사는 업계 웹툰 · 웹소설을 원작으로 자주 고르고, 완성도형은 오리지널을 주로 만든다 · 판권료는 그 작가의 CP사가 계약 몫만큼 받는다'],
  ['업계 회사가 버는 일', '배우 · 모델 소속사는 출연료 · 예능 · 광고 · 모델 일감, CP사는 연재와 판권, MCN은 크리에이터 수익 · 광고 영업 · 광고 · 굿즈 · 개인 행사, 버츄얼 기획사는 방송 · 굿즈 · 3D 데뷔 · 3D 라이브에서 계약 몫을 받는다 · 모두 내 회사 · 내 직업과 같은 셈이다 · 공격 투자형 · 유명인 영입형 버츄얼 기획사는 3D 라이브를 프리미엄 시청권으로 연다'],
];
// 장기 성장형의 정기 교육 (내 회사 '기본' — company.js CO_EDU_PROG[1]): 긴축 중에는 멈춘다. 성장 배수
function wcoEduM(s, key) { const k = wcoKeyC(s, key), c = k && s.w.C[k]; return c && !wcoMine(s, k) && c.td === 'lg' && c.st !== -1 ? CO_EDU_PROG[1][2] : 1; }
// 최근 3년 영입 · 데뷔 (c.ac [[해, 영입, 데뷔], …] 셋까지 — 카드 '최근 행보'). i: 0 영입 · 1 데뷔
function wcoAc(s, key, i) {
  const k = wcoKeyC(s, key), c = k && s.w.C[k];
  if (!c || wcoMine(s, k)) return;
  const y = calY(s), A = c.ac = c.ac || [];
  if (!A.length || A[A.length - 1][0] !== y) { A.push([y, 0, 0]); while (A.length > 3) A.shift(); }
  A[A.length - 1][i + 1]++;
}
// r0 크기마다 처음 평판 · 돌아가는 기준 (내 회사 hireMake 24 · 52 · 78과 같은 눈금) · rj 처음 흔들림 · pl 기획력 (음악 기획사 plan)이 처음 평판에 주는 몫 · nw 새로 생긴 회사의 처음 평판 (기준에서)
// rv 매달 기준으로 돌아가는 몫 · mg 대표 · 마케터 실력 (곡선 (실력/100)² — company.js coHHc)이 기준을 옮기는 폭: (대표 + 마케터 − 0.5) × mg (마케터가 없는 회사는 0.25로 본다, 빈자리는 0)
// rn 오르는 일은 × (100 − 평판) / rn, 내리는 일은 × 평판 / rn · rw 이만큼 넘게 오른 일은 카드에 (rwN줄까지)
// ev 성적마다 평판 (음원 차트 첫 1위 · 음악방송 1위 한 번 · 히트 · 작품 흥행 · 대흥행) · maw 가요 시상식 (상마다) · aw 연기 · 연예 시상식 (인기 오름폭 MKW.pop × aw)
// sb 버츄얼 · MCN: 한 해 구독자 합이 두 배면 +sb[0] (log2) — sb[1] ~ sb[2] · far 자리 실력과 이만큼 넘게 다른 사람은 뽑지 않는다
//   v348: aott1 OTT 애니 주간 1위 (만든 제작사 · 그 플랫폼) · vx 편성 · 개봉 무산 (만든 제작사 — 첫 어림)
const WCO = { r0: [0, 24, 53, 80], rj: 5, pl: 0.2, nw: -6, rv: 0.03, mg: 8, rn: 50, rw: 1, rwN: 3, ev: { c1: 1.5, s1: 0.1, hit: 0.5, vhit: 0.5, vbig: 1.5, w1: [0, 0.4, 0.8, 1.5], vaw: 2, aott1: 1.5, vx: -1.5 }, maw: { dae: 5, bon: 2.5, new: 2, solo: 1.5, band: 1.5 }, aw: 0.6, sb: [4, -2, 3], far: 15, hd0: [0, 0, 0.25, 0.3], hdg: 4 /* v393 본부장 (세계 5곳 × 24년에서 잰 평균) */ };
// 자리 (k 주 특기 · k2 둘째 특기 · sc 스카우트도 · L 크기마다 실력 · a 맡는 나이 · tl 재능 (새 사람) · ret [이 나이부터, 한 해에 이만큼, 이 나이면 꼭] 그만둠 · ms 데려오는 업계 명단 (npc.js MS_J))
const WCO_J = {
  ceo: { n: '대표', k: 'biz', sc: 1, pe: 1 /* v385: 설득도 */, L: [0, 45, 58, 70], a: [38, 64], tl: ['insight', 'intel'], ret: [65, 0.15, 75], ms: 'x' },
  dir: { n: '원장', k: 'edu', k2: 'biz', L: [0, 45, 55, 65], a: [38, 64], tl: ['intel', 'verbal'], ret: [65, 0.15, 75], ms: '' },
  hh: { n: '캐스팅 디렉터', k: 'scout', L: [0, 32, 44, 56], a: [28, 56], tl: ['insight', 'intel'], ret: [60, 0.3, 65], ms: 'spv' /* v386: 캐스팅 디렉터 명단 s도 */ },
  mk: { n: '마케터', k: 'biz', k2: 'study', L: [0, 35, 47, 59], a: [26, 56], tl: ['insight', 'verbal'], ret: [60, 0.3, 65], ms: 'mx' },
  //   v393: 본부장 (마케터와 대표 사이의 실력 · 업계 명단은 대표와 같은 경영인) · v395: 설득도 (npc.js msPersUp — 회사의 설득은 본부장이 맡는다)
  hd: { n: '본부장', k: 'biz', pe: 1, L: [0, 41, 52, 64], a: [34, 60], tl: ['insight', 'intel'], ret: [62, 0.2, 67], ms: 'x' },
  //   v406: 서치펌의 헤드헌터 (c.hf 팀장 + c.hfx 팀원 — searchfirm.js). 사람을 알아보는 눈 (스카우트) · 설득
  hf: { n: '헤드헌터', k: 'scout', k2: 'pers', kd: [0, 14], L: [0, 34, 46, 58], a: [26, 60], tl: ['insight', 'verbal'], ret: [62, 0.25, 67], ms: 'sh', job: 'hf' },
  //   v382: 음악 기획사의 A&R 팀 (c.anr — 첫 자리가 팀장. 아래 warFill). 실력 L은 다른 회사 팀의 눈금 (work.js coRoleVals)을 그대로 쓴다 · kd 둘째 특기가 낮은 만큼
  al: { n: 'A&R 팀장', k: 'scout', k2: 'compose', kd: [25, 35], a: [28, 56], tl: ['insight', 'music'], ret: [60, 0.3, 65], ms: 'h' },
  am: { n: 'A&R 담당자', k: 'scout', k2: 'compose', kd: [25, 35], a: [23, 56], tl: ['insight', 'music'], ret: [60, 0.3, 65], ms: 'h' },
  //   v389: 세계 회사에 아직 자리가 없는 직원 (c.xp · c.xe · c.xd — 플레이어가 맡았다 돌려준 사람만. 새로 뽑지는 않는다 — 그 직업이 세계에 들어올 때 v395). 사용자 2026-12-22 "그냥 남겨놔"
  //     job 내 회사 직업 · box 카드 상자 (내 회사 직원 탭과 같은 이름 — 기획 PD는 기획 팀, 사내 프로듀서 · 편집자는 개인 활동)
  //   v405: 사내 프로듀서도 (pdteam.js pdWHire가 뽑는다) · 한국 MCN의 편집자도 (edteam.js edWHire. c.xel 편집팀장)
  xp: { n: '사내 프로듀서', k: 'compose', L: [0, 0, 58, 70], a: [22, 60], ret: [60, 0.3, 65], ms: 'p', job: 'prod', box: '개인 활동' },
  xe: { n: '편집자', k: 'edit', L: [0, 40, 50, 60], ms: 'k', a: [22, 60], ret: [60, 0.3, 65], job: 'edit', box: '개인 활동' },
  xd: { n: '기획 PD', k: 'scout', k2: 'script', a: [24, 60], ret: [60, 0.3, 65], job: 'pd', box: '기획 팀' },
  //   v402: 트레이닝 매니저 (연습생이 있는 한국 음악 기획사 · 배우 소속사 — curri.js cuWHire가 뽑는다. L 실력은 스카우트 0.6 + 핵심 특기 0.4)
  xt: { n: '트레이닝 매니저', k: 'scout', L: [0, 32, 44, 56], a: [26, 56], ret: [60, 0.3, 65], ms: 's', job: 'tmgr', box: '트레이닝 팀' },
};
const WCO_XJ = { prod: 'xp', edit: 'xe', pd: 'xd', tmgr: 'xt' };
// 자리 없는 직원 [칸, 번호] (살아 있는 사람 — 그 회사 기록인 사람만)
function wcoXIds(s, k, c) { const o = []; for (const x of Object.values(WCO_XJ)) for (const id of c[x] || []) { const r = id && s.w.P[id]; if (r && r.ps && r.ps[4] === k && wcoAlive(s, id)) o.push([x, id]); } return o; }
const WCO_SEATS1 = ['ceo', 'hh', 'mk'], WCO_HD = ['hd', 'hd2', 'hd3'], WCO_SEATS = WCO_SEATS1.concat(WCO_HD, 'hf'); // v406: hf 서치펌의 헤드헌터 팀장
// v393: 본부 수 (한국 음악 · 버츄얼 기획사 — 중형 2 · 대형 3) · 본부장 자리 수 (본부마다 한 명, 그룹이 없는 중형 · 대형은 한 명)
function wcoDvN(sl) { return sl && sl.mk === 'kr' && (sl.kd === 'music' || sl.kd === 'vtuber') && sl.t >= 2 ? Math.min(3, sl.t) : 0; }
function wcoHdN(sl) { return wcoDvN(sl) || (sl && sl.mk === 'kr' && sl.t >= 2 && ['actor', 'mcn', 'prod', 'ani', 'cp'].includes(sl.kd) || sl && sl.kd === 'sf' && sl.t === 3 ? 1 : 0); }
// 직원 자리 → 내 회사 직업 (맡을 때 · 물러날 때)
const WCO_SJ = [['hh', 'cast'], ['mk', 'mkt'], ['hf', 'hf'] /* v408: 서치펌의 헤드헌터 */];
function wcoOn(s) { return typeof wOn === 'function' && wOn(s) && !!s.w.C; }
// 자리 열쇠 → { o 회사, n 지금 이름, kd 종류, t 크기, mk 시장 }
function wcoSlot(k) {
  const [p, ix] = String(k || '').split(':');
  if (p === 'ag') { const a = AG[ix]; return a ? { o: a, n: a.n, kd: a.kind, t: a.tier, mk: a.mkt || 'kr' } : null; }
  //   v348: 방송사 · OTT · 배급사 · 애니 · 영화 채널 (돈은 없다 — WCO_MF에 없음)
  if (p === 'dist') { const D = DIST[ix]; return D && D.ch !== 'web' ? { o: D, n: D.n, kd: 'dist', t: D.tier, mk: 'kr' } : null; }
  const L = p === 'prod' ? PROD_COS : p === 'ani' ? ANIME_COS : p === 'tu' ? TU_COS : null, o = L && L[+ix];
  return o ? { o, n: o.n, kd: p === 'tu' ? (o.kind === 'ol' ? 'ol' : 'acad') : p, t: o.tier, mk: 'kr' } : null;
}
//   v347: 댄스팀은 회사가 아니다 (WCO_NOT)
const WCO_NOT = { dance: 1 };
//   v348: 작품을 거는 곳 (웹 플랫폼은 빼고 — 사용자: 돈은 붙이지 않고 기록 · 평판 · 대표 · 헤드헌터 · 마케터만)
//   v354: 빈 자리 (game.js coIsOff — o.off)는 빼고 (wcoEnsure가 기록을 다시 만들지 않게)
function wcoKeys() { const on = (L, p) => L.map((x, i) => x.off ? null : p + ':' + i).filter(Boolean); return AGENCIES.filter(a => !WCO_NOT[a.kind] && !a.off).map(a => 'ag:' + a.id).concat(on(PROD_COS, 'prod'), on(ANIME_COS, 'ani'), TU_COS.map((x, i) => 'tu:' + i), DISTRIBUTORS.filter(d => d.ch !== 'web').map(d => 'dist:' + d.id)); }
// 회사 이름 → 자리 열쇠
function wcoKeyOf(n) {
  if (!n) return null;
  for (const a of AGENCIES) if (a.n === n && !a.off) return WCO_NOT[a.kind] ? null : 'ag:' + a.id;
  for (const [p, L] of [['prod', PROD_COS], ['ani', ANIME_COS], ['tu', TU_COS]]) { const i = L.findIndex(x => x.n === n && !x.off); if (i >= 0) return p + ':' + i; }
  const D = DISTRIBUTORS.find(d => d.n === n && d.ch !== 'web');
  return D ? 'dist:' + D.id : null;
}
// 그 회사에 있는 자리 (소형 학원은 원장 자리만) · 대표 자리의 일 (학원 원장 · 그 밖 대표)
function wcoSeatsOf(sl) { return !sl ? [] : sl.kd === 'acad' && sl.t <= 1 ? ['ceo'] : sl.kd === 'sf' ? ['ceo', 'hf'].concat(WCO_HD.slice(0, wcoHdN(sl))) : wcoHdN(sl) ? WCO_SEATS1.concat(WCO_HD.slice(0, wcoHdN(sl))) : WCO_SEATS1; }
function wcoJob(sl, seat) { return seat !== 'ceo' ? (seat.startsWith('hd') ? 'hd' : seat) : sl.kd === 'acad' ? 'dir' : 'ceo'; }
function wcoTitle(sl, seat) { return `${sl.n} ${WCO_J[wcoJob(sl, seat)].n}`; }
function wcoHeadN(sl) { return WCO_J[wcoJob(sl, 'ceo')].n; }
// 내가 맡고 있는 회사 (이름이 같은 내 회사 — npc.js tpMine과 같게)
//   CEO로 맡은 회사만 (t.hire — Codex 검수: 내가 차린 회사가 같은 이름이면 그 세계 회사가 멈췄다)
function wcoMine(s, k) { const t = s && s.tracks && s.tracks.agency, sl = t && t.st === 'active' && t.hire ? wcoSlot(k) : null; return !!sl && trackOn(s, 'agency') && t.name === sl.n; }
function wcoMineT(s, k) { return wcoMine(s, k) ? s.tracks.agency : null; }
function wcoRepW(r) { return r >= 85 ? '업계 최고' : r >= 70 ? '명문' : r >= 55 ? '탄탄함' : r >= 40 ? '이름 있음' : r >= 25 ? '무난함' : '알려지는 중'; }
//   소수 셋째 자리까지 (Codex 검수: 첫째 자리로 반올림하면 기준과 1.7점 안에서 돌아가기가 멈추고, 평판 75 넘는 회사의 음악방송 1위가 사라졌다)
function wcoR1(v) { return Math.round(U.clamp(v, 0, 100) * 1000) / 1000; }
// 그 사람의 그 특기 (진짜 사람이면 진짜 사람의 값)
function wcoLv(s, id, k) { const x = s.people[id]; if (x) return typeof lv === 'function' ? lv(x, k) : 0; const r = s.w.P[id]; return r && r.sk && r.sk[k] ? r.sk[k][0] : 0; }
function wcoAlive(s, id) { const r = id && s.w.P[id], x = id && s.people[id]; return !!r && r.st !== 2 && !(x && x.alive === false); }

// ── 기록 만들기 ──
// v347: 영상 제작사의 홍보 성향 pp (적게 0 · 보통 1 · 크게 2 — 영화를 개봉할 때 홍보비 market.js mktFilmPr). 화면에는 보이지 않는다 (사용자: "홍보 성향을 따로 만들되 화면에 보여주지는 말란 뜻임") · WCO_PP 처음 무게
const WCO_PP = [1, 2, 1];
function wcoRec(s, k, y, fresh) {
  const sl = wcoSlot(k), t = sl.t, pr = sl.o.plan != null && CO_PLAN[t];
  const r = fresh ? WCO.r0[t] + WCO.nw + U.fl(-WCO.rj, WCO.rj) : WCO.r0[t] + U.fl(-WCO.rj, WCO.rj) + (pr ? (sl.o.plan - (pr[0] + pr[1]) / 2) * WCO.pl : 0);
  const c = { r: wcoR1(r), td: U.wpick(Object.keys(WCO_TD), x => WCO_TDW[t][x]), y0: fresh ? y : y - (t === 3 ? U.int(15, 35) : t === 2 ? U.int(6, 22) : U.int(1, 12)), ceo: null, hh: null, mk: null, rw: [] };
  //   v348: 애니 제작사도 (극장판 애니 홍보비)
  if (sl.kd === 'prod' || sl.kd === 'ani') c.pp = U.wpick([0, 1, 2], x => (WCO_TDB.pp[c.td] || WCO_PP)[x]); // v351: 운영 성향마다 처음 무게
  //   v347: 새로 생긴 회사는 처음 돈이 적다 (wcoSeed — 대표 · 직원이 앉은 뒤 첫 달에)
  if (fresh) c.nw = 1;
  return c;
}
// 처음 세계 · 예전 저장: 모든 회사의 기록과 자리 (큰 회사부터 — 실력 좋은 사람이 큰 회사로). 새로 생긴 회사 자리 (앞으로 회사가 늘면)도 여기서
function wcoEnsure(s) {
  if (typeof wOn !== 'function' || !wOn(s)) return null;
  if (!s.w.C) s.w.e353 = s.w.sg385 = s.w.hd393 = s.w.sg395 = 1; // v353: 새 세계는 처음부터 새 고정비 (예전 저장의 빚을 다시 정하는 일 — wcoNewYear — 이 필요 없다)
  const C = s.w.C = s.w.C || {}, y = calY(s), add = wcoKeys().filter(k => !C[k] && wcoSlot(k));
  for (const k in C) { const sl = wcoSlot(k); if (sl && sl.o.off) delete C[k]; } // v354: 빈 자리에 남은 기록은 지운다 (문을 닫을 때 지우지만 — 만일을 위해)
  //   v351: 예전 저장 — 지금 앉아 있는 대표는 그 성향으로 회사를 운영해 온 사람 (경영 성향 = 회사 성향)
  if (!s.w.tdv) { s.w.tdv = 1; for (const k in C) { const c = C[k], r = c.ceo && s.w.P[c.ceo]; if (r && !r.td && c.td) r.td = c.td; } }
  if (!s.w.sg385) { s.w.sg385 = 1; wcoSgInit(s, C, y); } // v385: 예전 저장
  if (!s.w.hd393) { s.w.hd393 = 1; wcoHdInit(s, C, y); } // v393: 예전 저장
  if (!s.w.sg395) wcoSgOff(s); // v395: 예전 저장
  if (!add.length) { warInit(s, C, y); wcoTm390(s); return C; }
  npcSeeded(s.w.id + ':wco0:' + add.length, () => {
    for (const k of add) C[k] = wcoRec(s, k, y, false);
    const P = wcoPool(s, y);
    for (const k of add.sort((a, b) => wcoSlot(b).t - wcoSlot(a).t)) {
      const sl = wcoSlot(k);
      for (const seat of wcoSeatsOf(sl)) wcoFill(s, k, seat, y, P, true);
    }
  });
  warInit(s, C, y);
  wcoTm390(s);
  if (Object.keys(C).length > add.length) for (const k of add) if (!wcoMine(s, k)) { for (const b of LD_DV) if (b !== 'al' || C[k].anr) ldFix(s, k, b); ldDvFix(s, k); } // v399: 도중에 생긴 회사는 그달부터 본부를 나눈다
  return C;
}
// v393: 예전 저장 — 본부장 자리를 처음 세계처럼 채운다 (큰 회사부터 — 없으면 새 사람)
function wcoHdInit(s, C, y) {
  npcSeeded(s.w.id + ':hd393', () => {
    const P = wcoPool(s, y);
    for (const k of Object.keys(C).filter(k => wcoSlot(k) && !wcoMine(s, k)).sort((a, b) => wcoSlot(b).t - wcoSlot(a).t)) for (const g of WCO_HD.slice(0, wcoHdN(wcoSlot(k)))) if (!C[k][g]) wcoFill(s, k, g, y, P, true);
  });
}
// 회사 크기가 바뀌었다 (wcoTierSet): 없어진 본부의 본부장은 회사를 나간다. 플레이어의 칸이 없어지면 남은 마지막 칸으로 (그 자리의 본부장이 나간다)
function wcoHdTrim(s, k, y) {
  const c = s.w.C[k], S = ldSlots(k, 'hd'), kind = ldMeHd(s, k), t = kind && s.tracks[kind], out = g => { if (!c[g]) return; (c.nr = c.nr || {})[c[g]] = y; wcoOut(s, k, c, g, y, 'gone'); };
  if (t && S.length && !S.includes(t.hd)) { const g = S[S.length - 1]; out(g); t.hd = g; }
  for (const g of WCO_HD) if (!S.includes(g)) out(g);
  if (!wcoMine(s, k)) { for (const b of LD_DV) if (b !== 'al' || c.anr) ldFix(s, k, b); ldDvFix(s, k); }
}
// v395: 하던 저장 — 섭외 매니저라는 일이 없어졌다. 업계 회사 자리 (c.sg · c.sx)와 업계 명단 (s.w.ms.i)의 사람은 일 없는 세계 사람으로 (지난 일은 남는다), 앉아 있는 본부장은 설득을
//   명단을 읽는 코드 (npc.js MS_J)보다 먼저 — game.js migrate 맨 앞에서도 부른다
function wcoSgOff(s) {
  if (!s.w || !s.w.P || s.w.sg395) return;
  s.w.sg395 = 1;
  const P = s.w.P, C = s.w.C || {}, y = calY(s), rest = (r, e) => { if (e && !(e[0] > y)) (r.th = r.th || []).push([e[0], y, '', 'pers', e[1]]); if (r.st !== 2) r.st = 1; const x = s.people[r.id]; if (x && x.alive !== false && !x.co) x.job = '전 섭외 매니저'; };
  for (const id in P) { const r = P[id]; if (r.sj === 'i') { const e = [r.sy, '섭외 매니저']; for (const q of ['sj', 'sy', 'sn', 's0']) delete r[q]; rest(r, e); } }
  if (s.w.ms) delete s.w.ms.i;
  for (const k in C) {
    const c = C[k]; for (const id of [c.sg].concat(c.sx || [])) { const r = id && P[id]; if (r && r.ps && r.ps[4] === k) { const e = [r.ps[0], r.ps[1]]; delete r.ps; rest(r, e); } }
    delete c.sg; delete c.sx;
    for (const g of WCO_HD) if (c[g] && P[c[g]]) msPersUp(s, P[c[g]], true);
  }
}
// v385: 예전 저장 — 앉아 있는 대표의 설득 · '헤드헌터'라는 자리 이름을 새 이름으로
function wcoSgInit(s, C, y) {
  for (const id in s.w.P) {
    const r = s.w.P[id], rn = n => typeof n === 'string' ? n.replace(/ 헤드헌터$/, ' ' + WCO_J.hh.n) : n, x = s.people[id];
    if (r.ps) r.ps[1] = rn(r.ps[1]);
    for (const e of r.th || []) e[4] = rn(e[4]);
    if (x && typeof x.job === 'string') x.job = rn(x.job);
  }
  npcSeeded(s.w.id + ':sg385', () => {
    for (const k in C) { const sl = wcoSlot(k); if (sl && wcoJob(sl, 'ceo') === 'ceo' && C[k].ceo) msPersUp(s, s.w.P[C[k].ceo]); }
  });
}
// ───── v382 (14-9): 세계 음악 기획사의 A&R 팀 ─────
// 사용자 2026-12-20: "2/4/6으로 ㄱㄱ" — 한국 음악 기획사마다 소형 2 · 중형 4 · 대형 6명 (팀장까지). c.anr = [사람 번호 …] (첫 자리 팀장 · 빈자리는 null)
//   대표 · 헤드헌터 · 마케터처럼 세계의 가벼운 기록에 자리 (r.ps)를 적는다. 만나면 그 사람 그대로 진짜 사람이 된다 (warTeam — work.js coTeamRec의 '회사#anr')
//   실력은 다른 회사 팀의 눈금 (work.js coRoleVals — 팀장 58 · 68 · 78, 담당자는 11 · 16 · 21 낮게) + 회사 차이 (coOfs) + 운영 성향 (WCO_TDB.sl)
//   달마다 (walbum.js waStkMonth): 떠난 사람을 빼고, 팀장이 비면 가장 잘 듣는 담당자가 팀장으로, 빈자리는 A&R 명단 (npc.js MS_J h) · 일 없는 세계 사람으로 (그달 일을 마친 뒤 — 새 사람은 다음 달부터)
//   처음 세계를 만들 때만 새 사람을 세계에 더한다 (대표 · 직원과 같게 — wcoNew). 그 뒤로는 맞는 사람이 없으면 비워 둔다
//   회사가 커지면 자리가 늘고, 작아지면 그 크기의 사람 수만 남는다 (warTrim). 월급 · 이직은 v386에서 (지금은 세계 회사의 고정비에 세지 않는다)
const WAR = { n: [0, 2, 4, 6], far: 24 };
function warOn(sl) { return !!sl && sl.kd === 'music' && sl.mk === 'kr'; }
// v383: A&R 직원인 플레이어가 이 회사 팀에 앉은 자리 (0 없음 · 1 담당자 · 2 팀장). 플레이어는 c.anr에 넣지 않는다 (세계 사람 명단에 없다 — 그만두면 자리가 저절로 빈다). 직책 (t.lead)이 바뀌어도 자리 (t.seat)는 musicstaff.js anrSync가 맞춘 뒤에 바뀐다
function warMe(s, k) { const t = s.tracks && s.tracks.anr; return t && t.st === 'active' && t.seat && k === 'ag:' + t.ag && !wcoMine(s, k) ? t.seat : 0; }
//   c.anr의 칸 수: 플레이어가 담당자면 한 칸 적게 (팀장이면 첫 칸을 비워 둔다)
function warCap(s, k) { return (WAR.n[wcoSlot(k).t] || 0) - (warMe(s, k) === 1 ? 1 : 0); }
function warIds(s, k) { const c = s.w.C[k]; return c && c.anr ? c.anr.filter(id => id && wcoAlive(s, id)) : []; }
// 곡을 듣는 귀의 흔들림 (album.js albEarSd와 같은 식 — 스카우트 60% + 작곡 40%). sd가 있으면 album.js albEarOf가 그대로 쓴다
function warLv(s, id) { return wcoLv(s, id, 'scout') * EAR_W + wcoLv(s, id, 'compose') * (1 - EAR_W); }
// v461: 지금 곡을 들을 수 있는 A&R 팀 (군 복무로 휴직한 사람은 빼고)
function warHr(s, k) { return warIds(s, k).filter(id => !milOn(s, id)); }
function warEar(s, id) { return { id, sd: (30 - 25 * U.clamp(warLv(s, id), 0, 100) / 100) * 0.45 }; }
function warInit(s, C, y) {
  if (s.w.anr0) return;
  s.w.anr0 = 1;
  npcSeeded(s.w.id + ':war0', () => {
    if (typeof msEnsure === 'function') msEnsure(s); // 명단을 처음 채우는 일도 세계 번호로 정한 난수로 (게임 난수를 밀지 않는다)
    const P = wcoPool(s, y);
    for (const k of Object.keys(C).filter(k => warOn(wcoSlot(k)) && !C[k].anr && !wcoMine(s, k)).sort((a, b) => wcoSlot(b).t - wcoSlot(a).t)) {
      //   이 버전 전의 저장: 이미 만난 그 회사 A&R 팀 (work.js s.coTeam)은 자리를 끝낸다
      const tk = k.slice(3) + '#anr', o = s.coTeam && s.coTeam[tk];
      if (o) { for (const id of [o.lead].concat(o.staff || [])) coLeaveTeam(s.people[id], tk, s); delete s.coTeam[tk]; }
      warFill(s, k, y, P, true);
    }
  });
}
function warSit(s, k, i, r, start) {
  const c = s.w.C[k], J = WCO_J[i ? 'am' : 'al'], x = s.people[r.id], nm = `${wcoSlot(k).n} ${J.n}`;
  (c.anr = c.anr || [])[i] = r.id;
  r.ps = [start, nm, J.k, 'wstf', k];
  delete r.st; delete r.ly;
  if (x && x.alive !== false) { x.job = J.n; if (!npFam(s, r.id)) { x.coT = k.slice(3) + '#anr'; x.coSk = J.k; } /* v468: 가족은 플레이어의 직장 동료가 아니다 (세계의 흐름에서 빠지지 않게 — rel.js wLive) */ }
}
function warFill(s, k, y, P, init, n) { // v399: n — 담당자 지원자 명단만 (lead.js hd_hire)
  const c = s.w.C[k], sl = wcoSlot(k), A = c.anr = c.anr || [], N = warCap(s, k), h = warMe(s, k) === 2 || !init && (ldHold(s, k, 'al') || ldOpen(s, k, 'al')); // v391: 팀장 자리를 밖에서 찾는 동안 · 플레이어의 답을 기다리는 동안은 비워 둔다
  while (A.length < N) A.push(null);
  for (let i = 0; i < A.length; i++) {
    if (A[i] || (h || n) && !i) continue;
    if (!n && !init && i && ldScout(s, k, 'al', false) && A[i]) continue; // v391: 작은 회사의 A&R 팀장이 온다 (lead.js)
    const J = WCO_J[i ? 'am' : 'al'], L = U.clamp(coRoleVals(sl.t, Math.min(i, 3)).lv + coOfs(k.slice(3) + '#anr') + (WCO_TDB.sl[c.td] || 0) + (init ? 0 : ldHdL(s, k)) + U.int(-3, 3), 5, 95), v = r => r.sk && r.sk[J.k] ? r.sk[J.k][0] : 0;
    const near = r => !!(r.sk && r.sk[J.k]) && Math.abs(v(r) - L) <= WAR.far && y - r.by >= J.a[0] && y - r.by <= J.a[1];
    let C = (P.kr || []).filter(r => wcoFree(s, r) && near(r));
    if (!init) for (const j of J.ms) C = C.concat(wPosMs(s, j, J.a[0], J.a[1], 'co').filter(r => !r.ps && near(r)));
    C = C.filter(r => wcoNrOk(c, r, y)); // v388
    if (n) return C;
    let r = wPosNear(C, v, L);
    if (!r && init) r = wcoNew(s, J, L, 'kr', i ? 'mem' : 'lead');
    if (!r) continue;
    if (r.sj) msEnd(s, r, y);
    const f0 = Math.max(c.y0, r.by + 22);
    warSit(s, k, i, r, init ? Math.min(y, Math.max(f0, y - U.int(0, i ? 8 : 12))) : y);
  }
}
// 떠난 사람을 빼고 (세상을 떠남 · 다른 자리), 팀장이 비었으면 다음 팀장을 (lead.js ldFix)
function warFix(s, k) {
  const c = s.w.C[k], A = c && c.anr; if (!A) return;
  const y = calY(s);
  A.forEach((id, i) => { const r = id && s.w.P[id]; if (!id) return; if (!r || !r.ps || r.ps[4] !== k) A[i] = null; else if (!wcoAlive(s, id)) wcoOut(s, k, A, i, y, 'die'); });
  if (A.length && !A[0]) ldFix(s, k, 'al'); // v391: 빈 팀장 자리 (lead.js — 플레이어와 겨루기 · 동료 · 밖에서 찾기)
  //   v389: 정원을 넘은 팀 (플레이어가 돌려준 회사)은 빈자리를 정원까지 줄인다 — 넘친 동안은 새로 뽑지 않고 (walbum.js waStkMonth · warFill), 저절로 줄면 정원으로
  for (let i = A.length - 1, N = warCap(s, k); i >= 1 && A.length > N; i--) if (!A[i]) A.splice(i, 1);
}
// 회사가 작아지면 그 크기의 사람 수만 남는다 — v388: 위에서부터 (곡을 가장 잘 듣는 사람부터 · 팀장도 — 그다음 잘 듣는 담당자가 팀장으로 — wcoStTrim과 같게. 그 회사는 nr년 동안 다시 뽑지 않는다)
function warTrim(s, k, y) {
  warFix(s, k);
  const c = s.w.C[k], A = c && c.anr, N = (WAR.n[wcoSlot(k).t] || 0) - (warMe(s, k) ? 1 : 0); if (!A) return; // v383: 그 팀의 플레이어는 남는다
  const by = id => (s.w.P[id] || {}).by || 0, L = A.map((id, i) => [id, i]).filter(z => z[0] && !milOn(s, z[0]) /* v461 */).sort((p, q) => (wcoRsOn(c, p[0]) ? 1 : 0) - (wcoRsOn(c, q[0]) ? 1 : 0) /* v483: 연구 담당은 나중에 */ || warLv(s, q[0]) - warLv(s, p[0]) || by(p[0]) - by(q[0])), nr = c.nr = c.nr || {}; // 같으면 나이 많은 사람부터 (켄고 검수)
  for (let n = A.filter(Boolean).length - N; n > 0 && L.length; n--) { const [id, i] = L.shift(); wcoOut(s, k, A, i, y, 'gone'); nr[id] = y; }
  c.anr = A.filter((id, i) => id || i === 0);
  warFix(s, k);
  c.anr = c.anr.filter((id, i) => id || i === 0); // 팀장이 나가 승진하며 생긴 빈칸 — 남으면 warFill이 다시 채워 정원을 넘는다 (켄고 검수)
}
// 회사가 문을 닫으면: 팀은 일자리를 잃고, 창고 곡은 작곡가에게 돌아간다 (작곡가의 기억에는 남지 않는다). nm: 그때 이름
function warGone(s, k, nm, y) {
  const c = s.w.C[k]; if (!c) return;
  (c.anr || []).forEach((id, i) => { if (id) wcoOut(s, k, c.anr, i, y, 'gone'); });
  anrPkGone(s, k, nm); // v383: 플레이어가 고르던 곡도
  if (c.stk) { for (const z of c.stk.songs) stkBack(s, z, nm, 'g', s.t); delete c.stk; }
}
// 새로 생긴 회사: 팀을 채우고 빈 창고에서 시작한다 (다음 달부터 듣는다)
function warNew(s, k, y, P) { if (!warOn(wcoSlot(k))) return; const c = s.w.C[k]; warFill(s, k, y, P, false); c.stk = { last: s.t, seq: 0, songs: [], rec: null }; }
// 만난 A&R 팀 (work.js coTeamRec '회사#anr'): 세계의 그 사람들을 진짜 사람으로 → { lead, staff } (기록은 세계에만 있다). 플레이어가 맡은 회사면 그 회사 직원. 세계 음악 기획사가 아니면 null
function warTeam(s, ag) {
  const k = 'ag:' + ag, sl = wcoSlot(k);
  if (!warOn(sl) || !wcoEnsure(s) || !s.w.C[k]) return null;
  if (wcoMine(s, k)) { const L = coStaff(s, 'anr', 'music'), h = (coAnrTop(s, s.tracks.agency, 'music') || {}).H || null; return { lead: h ? h.id : null, staff: L.filter(x => !h || x.id !== h.id).map(x => x.id) }; }
  warFix(s, k);
  const c = s.w.C[k], A = c.anr || [];
  A.forEach((id, i) => {
    if (!id) return;
    const r = s.w.P[id], J = WCO_J[i ? 'am' : 'al'];
    let x = s.people[id];
    if (!x) { x = wPosMake(s, r, J.n, null, null, false); x.ind = true; x.fame = 0; }
    x.job = J.n; x.coT = ag + '#anr'; x.coSk = J.k;
  });
  return { lead: A[0] || null, staff: A.slice(1).filter(Boolean) };
}
// ── v390: 직장 팀 합치기 (기획-v390.md) — 플레이어가 세계 회사와 일할 때 만나는 팀은 그 회사의 실제 직원이다 (warTeam이 본보기)
//   합친 팀: 마케팅 (#mk — 그 회사에 마케터 자리가 있으면. 소형 학원은 없다) · 배우 소속사 캐스팅 (#cast) · 음악 · 버츄얼 기획사 트레이너 (#tr — npc.js s.tp.at) · 학원 원장 (#boss)
//   그 밖의 팀 (연기 트레이너 · 프로듀싱 · 편집 · 연출부 · 작곡팀 …)은 세계 회사에 자리가 없어 예전처럼 work.js s.coTeam
const WCO_TM = { mk: 'mk', cast: 'hh', tr: 'tr', boss: 'ceo', pd: 'xp', ed: 'xe', hf: 'hf' }; // v405: 사내 프로듀서 (음악 기획사) · 편집팀 (MCN)
// 합친 팀이면 { k 세계 회사 열쇠, seat }, 아니면 null (work.js coTeamRec · coTeamHas · 하던 저장 정리 wcoTm390이 같은 판정을 쓴다)
function wcoTmOf(s, tk) {
  const [key, id] = coSplit(tk), seat = WCO_TM[id];
  if (!seat || !wcoOn(s) || typeof coBase !== 'function') return null;
  const kd = coKindOf(key);
  if (seat === 'tr') return trKd(kd) && AG[key] && typeof tpOn === 'function' && tpOn(s) ? { k: 'ag:' + key, seat } : null;
  if (seat === 'xp') return kd === 'music' && AG[key] && PDX.on && s.w.C['ag:' + key] && warOn(wcoSlot('ag:' + key)) ? { k: 'ag:' + key, seat } : null;
  if (seat === 'xe') return kd === 'mcn' && AG[key] && EDX.on && s.w.C['ag:' + key] ? { k: 'ag:' + key, seat } : null; // 영상 제작사 · 버츄얼 기획사의 편집팀은 예전처럼
  if ((id === 'cast' && kd !== 'actor') || (id === 'boss' && kd !== 'acad')) return null;
  const b = coBase(key), k = b && wcoKeyC(s, b.n), sl = k && s.w.C[k] && wcoSlot(k);
  return sl && wcoSeatsOf(sl).includes(seat) ? { k, seat } : null;
}
// 그 팀의 사람을 진짜 사람으로 (만난 사람이면 그 사람 그대로) — 직장 팀 표시 (x.coT 팀 열쇠 · x.coSk 주 특기)
function wcoTmReal(s, id, tk, sk, job) {
  const r = s.w.P[id];
  let x = s.people[id];
  if (!x) { x = wPosMake(s, r, job || (r.ps ? r.ps[1] : ''), null, null, false); x.ind = true; x.fame = 0; }
  if (job) x.job = job;
  x.coT = tk; x.coSk = sk;
  return x;
}
// 만난 팀 (work.js coTeamRec): { lead, staff }. 세계 회사는 있는데 팀이 비었으면 빈 팀 (지어내지 않는다). 내가 맡은 회사면 내 회사 직원
//   트레이너는 트레이닝 팀장 (v391 c.trl), 그다음 가장 잘 가르치는 사람부터
function wcoTeamRec(s, tk) {
  const T = wcoTmOf(s, tk);
  if (!T) return null;
  const { k, seat } = T, key = coSplit(tk)[0];
  if (wcoMine(s, k)) {
    const job = { mk: 'mkt', hh: 'cast', tr: 'trainer', xp: 'prod', xe: 'edit' }[seat], sk = x => job === 'trainer' ? teachLv(x, x.co.k) : lv(x, job === 'mkt' ? 'biz' : job === 'prod' ? 'compose' : job === 'edit' ? 'edit' : 'scout');
    const L = job && typeof coStaff === 'function' ? coStaff(s, job).sort((a, b) => sk(b) - sk(a)) : [];
    return job === 'trainer' || job === 'prod' || job === 'edit' ? { lead: null, staff: L.map(x => x.id) } : { lead: L[0] ? L[0].id : null, staff: L.slice(1).map(x => x.id) };
  }
  if (seat === 'xp') { const L = pdWIds(s, k).sort((a, b) => wcoLv(s, b, 'compose') - wcoLv(s, a, 'compose')); for (const id of L) wcoTmReal(s, id, tk, 'compose', '사내 프로듀서'); return { lead: null, staff: L }; } // v405
  if (seat === 'xe') { const L = edWIds(s, k).sort((a, b) => wcoLv(s, b, 'edit') - wcoLv(s, a, 'edit')), h = s.w.C[k].xel; for (const id of L) wcoTmReal(s, id, tk, 'edit', id === h ? LD_N.editor : WCO_J.xe.n); return { lead: L.includes(h) ? h : null, staff: L.filter(id => id !== h) }; } // v405
  if (seat === 'tr') {
    const A = AG[key], M = s.tp.at && s.tp.at[A.id], o = [];
    if (M) for (const f of Object.keys(M)) for (const r of tpTrL(s, A.id, f, A.n)) o.push([r.id, tpTeach(r, f), f]);
    o.sort((a, b) => b[1] - a[1]);
    for (const [id, , f] of o) wcoTmReal(s, id, tk, teachSk(f), trFieldN(f));
    for (const id of cuWIds(s, k)) { wcoTmReal(s, id, tk, 'scout', WCO_J.xt.n); o.push([id, 0]); } // v402: 트레이닝 매니저
    ldFix(s, k, 'tr'); const h = s.w.C[k] && s.w.C[k].trl; // v391: 트레이닝 팀장
    return { lead: h && o.some(e => e[0] === h) ? h : null, staff: o.map(e => e[0]).filter(id => id !== h) };
  }
  const c = s.w.C[k];
  //   원장: 지금 앉은 사람만 (켄고 검수: wcoHead는 빈자리를 바로 채운다 — 비었으면 빈 팀. 세계가 1월에 채운다)
  if (seat === 'ceo') { const x = c.ceo && wcoAlive(s, c.ceo) ? wcoHead(s, k) : null; if (!x) return { lead: null, staff: [] }; x.coT = tk; x.coSk = 'edu'; return { lead: x.id, staff: [] }; }
  wcoTmFix(s, k, c);
  const L = wcoTeam(s, c, seat);
  for (const id of L) wcoTmReal(s, id, tk, WCO_J[seat].k);
  return c[seat] && L[0] === c[seat] ? { lead: L[0], staff: L.slice(1) } : { lead: null, staff: L }; // v391: 팀장 자리가 비었으면 팀원만
}
// 직장 팀 표시가 이 회사의 팀인가 (대표로 맡을 때 · 전 대표가 돌아올 때 데려온다 — 다른 회사 팀이면 그 사람은 거기 있다)
//   켄고 검수: 팀 열쇠만으로 본다 (문을 닫는 중이라 회사 목록 · 기록에서 이미 빠졌어도 — 예전엔 팀 표시가 남았다). 기획사 · 소속사는 id, 그 밖은 이름
//   nm: 옛 이름 (문을 닫고 새 회사가 들어설 때 — coClose1은 이름을 바꾼 뒤 wcoGone을 부른다. 조언자 확인)
function wcoTmHere(s, k, x, nm) {
  if (!x.coT) return true;
  const [key, id] = coSplit(x.coT);
  if (!WCO_TM[id] && id !== 'anr') return false;
  if (k.startsWith('ag:')) return key === k.slice(3);
  const sl = wcoSlot(k), m = key.match(/^(?:prod|ani|acad|ol|bc):(.*)$/);
  return !!m && m[1] === (nm || (sl && sl.n));
}
// v390: 문을 닫으면 그 회사 직장 팀 표시를 모두 지운다 (옛 이름으로 — 자리에서 나간 사람 · 그 전에 나간 사람 모두)
function wcoTmClear(s, k, nm) { for (const id in s.people) { const x = s.people[id]; if (x && x.coT && wcoTmHere(s, k, x, nm)) x.coT = null; } }
// 플레이어가 이 회사 마케팅 팀 사람인가 (0 아님 · 1 팀원 · 2 팀장). warMe처럼 기록에는 넣지 않는다 (그만두면 저절로 빈다)
function wcoMeMk(s, k) {
  const t = s.tracks && s.tracks.marketer;
  if (!t || t.st !== 'active' || s.army || wcoMine(s, k) || typeof coByKey !== 'function') return 0;
  const c = coByKey(t.ag);
  return c && !t.hd && wcoKeyC(s, c.n) === k ? (t.lead ? 2 : 1) : 0; // v393: 본부장은 팀 일손이 아니다
}
// v407: 플레이어가 이 서치펌의 헤드헌터인가 (0 아님 · 1 팀원 · 2 팀장 — 본부장은 팀 일손이 아니다)
function wcoMeHf(s, k) { const t = s.tracks && s.tracks.headhunter; return t && t.st === 'active' && !t.hd && !s.army && t.ag && 'ag:' + t.ag === k && !wcoMine(s, k) ? t.lead ? 2 : 1 : 0; }
// 플레이어가 이 기획사 트레이너인가 (f 분야를 주면 그 분야만) → { k 분야, lead } 또는 null
function wcoMeTr(s, agId, f) {
  for (const [j, k0] of [['trainer', 'vocal'], ['acttrainer', 'acting']]) { // v401: 연기 트레이너도
    const t = s.tracks && s.tracks[j];
    if (t && t.st === 'active' && !t.hd && !s.army && t.ag === agId && !wcoMine(s, 'ag:' + agId) && (!f || (t.k || k0) === f)) return { k: t.k || k0, lead: !!t.lead, t };
  }
  return null;
}
// 마케팅 팀 인원 (일손): 세계 사람 + 플레이어 (기획 ② — 세계 사람이 한 명 이상일 때만. 실력 계산은 세계 사람만)
//   v391: 플레이어가 팀장이면 그 자리는 플레이어의 것이라 혼자여도 센다
function wcoMkN(s, k, L) { const m = wcoMeMk(s, k); return L.length + (m && (L.length || m === 2) ? 1 : 0); }
// 하던 저장: 합친 팀의 예전 직장 팀 (s.coTeam)은 자리를 끝낸다 — 전 동료로 남는다 (관계 · 호감은 그대로. v382 warInit과 같게 · 사용자 2026-12-22 "하던 세이브는 전혀 안 중요함 알아서 해")
function wcoTm390(s) {
  if (s.w.tm405) return; // v401: 배우 소속사의 연기 트레이너팀도 · v405: 프로듀싱팀 · MCN 편집팀 (전에 한 번 돈 저장은 새로 합친 팀만 남아 있다)
  s.w.tm390 = s.w.tm401 = s.w.tm405 = 1;
  for (const tk of Object.keys(s.coTeam || {})) {
    if (!wcoTmOf(s, tk)) continue;
    const o = s.coTeam[tk];
    for (const id of [o.lead].concat(o.staff || [])) if (id) coLeaveTeam(s.people[id], tk, s);
    delete s.coTeam[tk];
  }
  if (EDX.on && s.mcnCo) { for (const x in s.mcnCo) { const o = s.mcnCo[x], tk = x + '#ed'; for (const id of [o.lead].concat(o.staff || [])) if (id) coLeaveTeam(s.people[id], tk, s); } delete s.mcnCo; } // v405: MCN 편집팀 (edteam.js)
}
// 일 없는 세계 사람 (나라마다): 꿈을 접은 사람 · 은퇴한 사람 (트레이너 · 선생님 · 강사 · 명단 스태프 · 활동 중인 사람 · 진짜 사람 · 자리를 맡은 사람은 빼고 — npc.js wPosC와 같게)
function wcoFree(s, r) { return !!r && (r.st === 1 || r.st === 3) && wPick(s, r.id, r, 'co') && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.va && !r.yc && !r.ps && !r.vc && !!r.sk && !!r.tl; }
function wcoPool(s, y) {
  const P = { kr: [], jp: [], us: [] };
  for (const id in s.w.P) { const r = s.w.P[id], a = y - r.by; if (a >= WN.a0 && a <= 64 && wcoFree(s, r) && wEntOk(s, r, y)) (P[r.m || 'kr'] || (P[r.m] = [])).push(r); }
  return P;
}
// 그 자리에 사람을 앉힌다 (start: 맡은 해 — 처음 세계는 그 전부터 일해 온 것으로)
function wcoSit(s, k, seat, r, start) {
  const C = s.w.C, c = C[k], sl = wcoSlot(k), J = WCO_J[wcoJob(sl, seat)], nm = wcoTitle(sl, seat), x = s.people[r.id];
  r.ps = [start != null ? start : calY(s), nm, J.k, seat === 'ceo' ? 'wceo' : 'wstf', k];
  delete r.st; delete r.ly;
  c[seat] = r.id;
  //   v351: 회사의 운영 성향은 대표의 경영 성향 (바뀌면 카드 '최근 행보'에 — c.tc [해, 예전 성향])
  if (J.pe) msPersUp(s, r, seat !== 'ceo'); // v385: 대표의 설득 (없으면 사업에 맞춰) · v395: 본부장도
  if (seat === 'hf') sfPersUp(s, r); // v406
  if (seat === 'ceo') { const td = r.td = wcoTdOf(s, r); if (c.td && td !== c.td) c.tc = [calY(s), c.td]; c.td = td; WCO_TDC = null; }
  if (x && x.alive !== false) x.job = nm;
}
// 그 자리를 비운다 (why: 'die' 세상을 떠남 · 'old' 은퇴 · 'gone' 회사가 문을 닫음 · 'take' 내가 맡음 · 'move' 내 회사 직원이 됨 · v391 'scout' 스카우트 · 'ceo' 대표로 · 'spin' 독립). 지난 일에 남기고 일 없는 사람
function wcoOut(s, k, c, seat, y, why) {
  const id = c[seat]; c[seat] = null;
  const r = id && s.w.P[id], x = id && s.people[id];
  if (!r || !r.ps || r.ps[4] !== k) return;
  //   v395: 마케팅 팀장이던 사람은 지난 일에 '마케팅 팀장'으로 (본부장 뽑기 — lead.js dvPast. 자리 이름은 팀원과 같은 '마케터')
  const C1 = s.w.C[k], nm = C1 && [C1.trl, C1.tr2, C1.tr3].includes(id) ? r.ps[1].replace(/트레이닝 매니저$/, '트레이닝 팀장') : C1 && C1.xel === id ? r.ps[1].replace(/편집자$/, '편집팀장') : seat === 'mk' || C1 && (C1.mk2 === id || C1.mk3 === id) ? r.ps[1].replace(/마케터$/, '마케팅 팀장') : seat === 'hf' ? r.ps[1].replace(/헤드헌터$/, '헤드헌터 팀장') : r.ps[1], dead = why === 'die' || r.st === 2 || (x && x.alive === false);
  ldOut(s, k, c, seat, id, dead ? 'die' : why); // v391: 플레이어네 팀장 · 대표가 나갔으면 적어 둔다 (lead.js)
  (r.th = r.th || []).push([r.ps[0], y, '', r.ps[2] || 'biz', nm]);
  delete r.ps; rvWOff(r); // v400: 그 회사에서 받은 평가 · 월급은 여기까지
  if (dead) { r.st = 2; r.dy = r.dy || y; } else r.st = 1;
  if (x && x.coT && wcoTmHere(s, k, x)) x.coT = null; // v382: A&R 팀 (warTeam) · v390: 합친 직장 팀 모두
  if (x && x.alive !== false) x.job = why === 'old' ? '은퇴' : `전 ${nm}`;
}
// 다른 곳 (npc.js wPosEnd — 소형 회사 CEO 제의에서 창업자가 물러남 등)이 그 사람의 자리를 끝냈으면 기록에서도 뺀다
function wcoUnseat(s, r) { const c = wcoOn(s) && r && r.ps && s.w.C[r.ps[4]]; if (c) { for (const seat of WCO_SEATS) if (c[seat] === r.id) c[seat] = null; if (c.anr) c.anr = c.anr.map(id => id === r.id ? null : id); for (const g of ['mk2', 'mk3', 'al2', 'al3']) if (c[g] === r.id) delete c[g]; /* v393 */ for (const x of Object.values(WCO_TX).concat(Object.values(WCO_XJ))) if (c[x]) c[x] = c[x].filter(id => id !== r.id); } } // v388: 팀원도 · v389: 자리 없는 직원도
function wcoSeatOk(s, r) { const c = wcoOn(s) && r.ps && s.w.C[r.ps[4]]; return !!c && (WCO_SEATS.some(seat => c[seat] === r.id) || (c.anr || []).includes(r.id) || Object.values(WCO_TX).concat(Object.values(WCO_XJ)).some(x => (c[x] || []).includes(r.id))); } // v389: 자리 없는 직원도
// 빈자리를 채운다: 그 자리 실력 (크기마다 ± 6)에 가까운 사람 (± far 안). init: 처음 채움 — 일 없는 사람만 보고 없으면 새 사람 / 아니면 업계 명단 사람도 (없으면 빈 채로)
//   ms: 해마다 채울 때 (wcoYear)만 업계 명단까지 — 그해 가운데 (문 닫음 · 만남 · 돌려줌)에는 일 없는 사람만 (봇 v324: 명단이 다음 해까지 모자랐다)
//     해외 회사는 명단이 없어 그해 가운데도 그 나라 새 사람 (조언자: 비워 두면 기획사 대표를 예전 길로 이름만 있는 사람으로 지었다)
function wcoFill(s, k, seat, y, P, init, ms) {
  const sl = wcoSlot(k), J = WCO_J[wcoJob(sl, seat)], L = U.clamp(J.L[sl.t] + U.int(-6, 6) + (seat !== 'ceo' && s.w.C[k] ? (WCO_TDB.sl[s.w.C[k].td] || 0) + (init || ldB(seat) === 'hd' ? 0 : ldHdL(s, k)) : 0), 5, 95), mk = sl.mk || 'kr';
  //   v351: 대표는 실력 폭을 넓혀 본다 (WCO_TDK.wide — 같은 성향 후보가 없을 때가 잦았다. 먼 사람은 무게가 낮다 — wcoCeoPick)
  const far = seat === 'ceo' ? WCO.far * WCO_TDK.wide : WCO.far, v = r => r.sk && r.sk[J.k] ? r.sk[J.k][0] : 0, near = r => !!(r.sk && r.sk[J.k]) && Math.abs(v(r) - L) <= far;
  const py = seat === 'ceo' ? 'ceo' : ldB(seat) === 'hd' ? 'hd' : 'lead', A = init ? WN.py[py] : J.a, age = r => y - r.by >= A[0] && y - r.by <= A[1]; // v399: 처음 세계는 직급에 맞는 나이 (npc.js WN)
  let C = (P[mk] || []).filter(r => wcoFree(s, r) && age(r) && near(r));
  if (!init && ms && mk === 'kr' && typeof wPosMs === 'function') for (const j of J.ms) C = C.concat(wPosMs(s, j, J.a[0], J.a[1], 'co').filter(r => !r.ps && near(r)));
  C = C.filter(r => wcoNrOk(s.w.C[k], r, y) && !kidNoSeat(s, r, J, sl) /* v468 */); // v388: 그 회사가 내보낸 사람은 nr년 동안
  //   v351: 대표는 회사 성향과 같은 사람을 주로 (wcoCeoPick)
  let r = seat === 'ceo' ? wcoCeoPick(s, k, C, v, L) : typeof wPosNear === 'function' ? wPosNear(C, v, L) : null;
  //   해외 회사 (일본 · 미국)는 그 나라에 업계 명단이 없어 맞는 사람이 거의 없다 — 해마다 채울 때도 그 나라 이름의 새 사람 (npc.js wPosOwner · tpTrNew와 같게)
  const nw = !r && (init || mk !== 'kr');
  if (nw) r = wcoNew(s, J, L, mk, py);
  if (!r) return false;
  //   처음 세계의 대표 · 새로 데려온 사람은 그 회사 성향의 사람
  if (seat === 'ceo' && (init || nw) && s.w.C[k].td) r.td = s.w.C[k].td;
  if (r.sj) msEnd(s, r, y);
  //   처음 세계: 대표는 일해 온 만큼 (소형은 세운 사람), 직원은 0~12년 전부터
  const c = s.w.C[k], first = Math.max(c.y0, r.by + 25), st = !init ? y : seat === 'ceo' && sl.t <= 1 && first === c.y0 ? c.y0 : Math.min(y, Math.max(first, y - U.int(0, seat === 'ceo' ? 15 : 12)));
  wcoSit(s, k, seat, r, st); if (!init && seat === 'ceo') nwCeo(s, k, r); // v448 (rel.js)
  return true;
}
// 새 사람 (세계의 사람 — 업계 스태프 명단 · 기획사 트레이너와 같은 꼴: npc.js msNew · tpTrNew). 해외 회사는 그 나라 사람
//   v399: py 직급에 맞는 나이 (npc.js WN.py) · 'new' 새로 들어오는 사람 (23~31세)
function wcoNew(s, J, L, mk, py) {
  const g = U.chance(0.5) ? '여' : '남', a = py === 'new' ? wNewA() : wPyrA(py), by = calY(s) - a, tal = randTalents(), room = coStaffRoom(a), sk = {};
  for (const k of J.tl) tal[k] = Math.min(98, tal[k] + U.int(10, 25));
  const put = (k, l) => { sk[k] = [l, Math.min(100, Math.max(l, Math.round(l + room * U.fl(0.7, 1.3))))]; };
  put(J.k, L);
  if (J.k2) put(J.k2, Math.max(1, L - (J.kd ? U.int(J.kd[0], J.kd[1]) : U.int(10, 25))));
  if (J.sc) put('scout', Math.max(1, Math.round(L * U.fl(0.3, 0.7))));
  const o = { n: mk === 'jp' ? genJpName(g) : mk === 'us' ? genUsName(g) : genName(g, by), g, by, lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: wTlW(s, tal), sk };
  if (mk && mk !== 'kr') o.m = mk;
  return wNew(s, o);
}

// ── 평판 ──
// 그 회사의 기준: 크기 + (대표 + 마케터 실력 곡선 − 0.5) × mg
function wcoAnchor(s, k, c, sl) {
  const J = WCO_J[wcoJob(sl, 'ceo')], cv = (id, kk) => id && wcoAlive(s, id) ? coHHc(wcoLv(s, id, kk)) : 0;
  const mk = sl.kd === 'sf' ? sfTeamCv(s, c, k) : wcoSeatsOf(sl).includes('mk') ? wcoMkCv(s, k, c) : 0.25; // v388: 마케팅 팀 (팀장 80% + 팀원 10%씩 — 혼자면 80%)
  return WCO.r0[sl.t] + (cv(c.ceo, J.k === 'biz' ? 'biz' : J.k2 || J.k) + mk - 0.5) * WCO.mg + wcoHdE(s, k, c, sl);
}
// v393: 본부장들의 사업 실력 (곡선 평균 − 그 크기의 평균 WCO.hd0) × WCO.hdg — 평균적인 본부장이면 0 (업계 회사가 모두 세지지 않게). 본부장인 플레이어도 한 명으로
function wcoHdE(s, k, c, sl) {
  const n = wcoHdN(sl); if (!n) return 0;
  const V = WCO_HD.slice(0, n).map(g => c[g] && wcoAlive(s, c[g]) ? coHHc(wcoLv(s, c[g], 'biz')) : 0), kind = ldMeHd(s, k); if (kind) V[Math.max(0, WCO_HD.indexOf(s.tracks[kind].hd))] = coHHc(lv(me(s), 'biz'));
  return (V.reduce((a, b) => a + b, 0) / n - WCO.hd0[sl.t]) * WCO.hdg;
}
// 성적 하나 (key: 자리 열쇠나 회사 이름 — 업계 인물의 소속 n.ag). d: 평판 (끝에 가까울수록 덜), txt: 카드에 남길 글 (d가 rw 넘을 때)
function wcoEv(s, key, d, txt) {
  if (!d || !wcoOn(s)) return;
  const C = s.w.C, k = C[key] ? key : wcoKeyOf(key), c = k && C[k];
  if (!c || wcoMine(s, k)) return;
  c.r = wcoR1(c.r + (d > 0 ? d * (100 - c.r) : d * c.r) / WCO.rn);
  if (txt && d >= WCO.rw) { (c.rw = c.rw || []).unshift([calY(s), calM(s) + 1, txt]); if (c.rw.length > WCO.rwN) c.rw.length = WCO.rwN; }
}
// 달마다 (game.js tick — 업계 · 풀 · 학교의 한 달 뒤, 회사 문 닫기 앞): 기준으로 조금씩. 내가 맡은 회사는 그대로
function wcoMonth(s) {
  const C = wcoEnsure(s);
  if (!C) return;
  pdWInit(s); edWInit(s); // v405
  sfMonth(s); // v406: 서치펌 (searchfirm.js — 회사마다 사람을 뽑기 앞)
  const y = calY(s), PP = {}, gp = () => PP.P || (PP.P = wcoPool(s, y)); // v388: 일 없는 사람은 그달 한 번 센다 (뽑힌 사람은 wcoFree로 빠진다)
  CU_AGL = cuAgIdx(s); // v499 (curri.js cuAgL)
  try { for (const k in C) {
    const sl = wcoSlot(k);
    if (!sl || wcoMine(s, k)) continue;
    const c = C[k];
    c.r = wcoR1(c.r + (wcoAnchor(s, k, c, sl) - c.r) * WCO.rv);
    wcoGrow(s, k, c, sl); // v351
    wcoStMonth(s, k, c, sl, gp); // v388: 직원 (업무 과중 피하기 · 한도)
  } } finally { CU_AGL = null; }
  ldMonth(s); // v391: 플레이어가 다니는 팀의 팀장 자리 (lead.js)
  //   v347: 회사 돈 (아래 wcoMoneyMonth)
  wcoMoneyMonth(s, C);
  wcoJobsMonth(s, C); // v352
  wcoRsMonth(s, C); // v483: 연구 (cors.js — 회사 돈 다음)
  if (!s.w.rv0) { s.w.rv0 = 1; rvWInit(s); } if (calM(s) === 11) rvWYear(s); // v400: 업무 평가 (review.js)
  //   v393: 사람 · 그룹을 본부에 (그달 들고 난 사람 · 데뷔한 그룹까지 — lead.js)
  wcoIdxC(s, true); for (const k in C) { const sl = wcoSlot(k); if (sl && !wcoMine(s, k)) { ldDvFix(s, k); if (warOn(sl)) pdFix(s, k); else if (edKd(s, k) && !edMe(s, k)) edLead(s, k); } } sfMeMonth(s); /* v406 */ // v405: 사내 프로듀서의 배정 (pdteam.js) · 그달 온 편집팀장 (edteam.js)
}
// 해마다 (npc.js wYear 끝 — 그해 세상을 떠난 사람 · 명단 빈자리를 채운 뒤): 그만둠 → 버츄얼 · MCN 구독자 → 빈자리. 세계 번호 · 그해로 정한 난수
function wcoYear(s, y) {
  const C = wcoEnsure(s);
  if (!C) return;
  npcSeeded(s.w.id + ':wco:' + y, () => {
    for (const k in C) {
      const c = C[k], sl = wcoSlot(k);
      if (!sl) continue;
      for (const seat of WCO_SEATS) {
        const id = c[seat];
        if (!id) continue;
        const r = s.w.P[id];
        if (!r || !r.ps || r.ps[4] !== k) { c[seat] = null; continue; }
        const J = WCO_J[wcoJob(sl, seat)], a = y - r.by;
        if (!wcoAlive(s, id)) wcoOut(s, k, c, seat, y, 'die');
        else if (a >= J.ret[2] || (a >= J.ret[0] && Math.random() < J.ret[1])) wcoOut(s, k, c, seat, y, 'old');
      }
      //   v382: A&R 팀 (빈자리는 달마다 — walbum.js waStkMonth)
      (c.anr || []).forEach((id, i) => { const r = id && s.w.P[id], J = WCO_J.am, a = r ? y - r.by : 0; if (r && wcoAlive(s, id) && (a >= J.ret[2] || a >= J.ret[0] && Math.random() < J.ret[1])) wcoOut(s, k, c.anr, i, y, 'old'); });
      warFix(s, k);
      //   v388: 마케팅 · 캐스팅 팀원도 그만둔다 (팀장이 비면 가장 잘하는 팀원이 — wcoTmFix) · 다시 뽑지 않는 사람 (c.nr)은 nr년까지
      for (const seat in WCO_TX) (c[WCO_TX[seat]] || []).forEach((id, i, A) => { const r = id && s.w.P[id], J = WCO_J[seat], a = r ? y - r.by : 0; if (r && r.ps && r.ps[4] === k && wcoAlive(s, id) && (a >= J.ret[2] || a >= J.ret[0] && Math.random() < J.ret[1])) wcoOut(s, k, A, i, y, 'old'); });
      wcoTmFix(s, k, c);
      //   v389: 자리 없는 직원 (사내 프로듀서 · 편집자 · 기획 PD)도 나이가 차면 그만둔다 · 세상을 떠난 사람은 뺀다 (빈자리는 채우지 않는다)
      for (const x of Object.values(WCO_XJ)) { const A = c[x]; if (!A) continue; A.forEach((id, i) => { const r = id && s.w.P[id], J = WCO_J[x], a = r ? y - r.by : 0; if (!r || !r.ps || r.ps[4] !== k) A[i] = null; else if (!wcoAlive(s, id)) wcoOut(s, k, A, i, y, 'die'); else if (a >= J.ret[2] || a >= J.ret[0] && Math.random() < J.ret[1]) wcoOut(s, k, A, i, y, 'old'); }); const L = A.filter(Boolean); if (L.length) c[x] = L; else delete c[x]; }
      if (c.nr) { for (const id in c.nr) if (y - c.nr[id] >= WCO_ST.nr) delete c.nr[id]; if (!Object.keys(c.nr).length) delete c.nr; }
    }
    wcoSubsYear(s, C);
    const P = wcoPool(s, y);
    for (const k of Object.keys(C).sort((a, b) => ((wcoSlot(b) || {}).t || 0) - ((wcoSlot(a) || {}).t || 0))) {
      const sl = wcoSlot(k);
      if (!sl || wcoMine(s, k)) continue;
      wcoBack(s, k, y);
      //   v391: 대표는 그 회사 · 더 큰 회사의 팀장을 먼저 견준다 (lead.js ldCeo). 팀장 자리는 플레이어의 것이거나 찾는 중이면 비워 둔다
      //   v393: 본부장도 팀장들부터 (ldFix)
      for (const seat of wcoSeatsOf(sl)) {
        if (ldB(seat) === 'hd') ldFix(s, k, seat);
        if (!C[k][seat] && !(seat === 'ceo' ? ldCeo(s, k) || sfCeo(s, k) /* v406 */ : ldHold(s, k, seat) || ldOpen(s, k, seat))) wcoFill(s, k, seat, y, P, false, true);
      }
    }
  });
}
// v399: 중도 이탈 (npc.js WQ) — 달마다 (wcoStMonth 맨 앞), 사람마다 정해진 달에 한 해에 한 번 (1월에 몰아서 나가면 한 달에 한 명씩 뽑는 회사가 몇 달 모자랐다). 팀장 · 팀원 · A&R · 트레이너 (대표 · 본부장은 은퇴 · 교체로만). 빈 팀장 자리는 동료 · 밖에서 (lead.js ldFix · ldSeek), 하나뿐이던 분야 트레이너는 바로 새로 (ldGo와 같게)
function wcoQuit(s, k, c, sl, y) {
  const weak = wcoStFw(s, k, c, sl) == null, hd = wcoHdN(sl) > 0, fix = new Set(), mo = calM(s);
  for (const b of new Set(ldSeats(k, sl).map(ldB))) {
    if (b === 'hd') continue;
    const T = ldTops(s, k, b);
    for (const id of ldMem(s, k, b)) {
      const r = s.w.P[id], top = T.includes(id); if (!r || !wcoAlive(s, id)) continue;
      if (idSeed(id) % 12 !== mo || Math.random() >= wQuitP(r, y, { need: ldMemStd(s, k, b, top), v: ldSk(s, id, b), yr: ldYrs(s, id, b), top, hd, weak, gr: r.rv && r.rv.d })) continue;
      const tk = r.tk; if (!ldLeave(s, id, k, b, y, 'quit')) continue; wQuit(s, r); fix.add(b); if (b === 'tr') ldTrFill(s, k, tk);
    }
  }
  for (const b of fix) if (b === 'al') warFix(s, k); else ldFix(s, k, b);
}
// v351: 대표 · 직원은 달마다 일하며 자란다 (기획사 트레이너 npc.js tpTrMonth · 내 회사 직원 company.js coStaffGrow와 같은 식). 장기 성장형은 정기 교육을 받는 달만큼 (wcoEduM — 교육비를 낸 달과 같게)
//   진짜 사람이 된 사람은 자란 값을 그 사람에게도 (npc.js wRealSk — 해마다 한 번, 1월). 사용자 (2026-12-14): 넣는다 — 10 · 50 · 200년 값을 재서 적는다 (세계-설계)
function wcoGrow(s, k, c, sl) {
  const m = wcoEduM(s, k), jan = calM(s) === 0;
  for (const seat of wcoSeatsOf(sl)) {
    const id = c[seat], r = id && s.w.P[id];
    if (!r || !r.sk || !r.ps || r.ps[4] !== k || !wcoAlive(s, id)) continue;
    const J = WCO_J[wcoJob(sl, seat)], p = { tal: wTalR(s, r), by: r.by };
    for (const kk of [J.k, J.k2]) if (kk && r.sk[kk]) wGrow(s, r.sk[kk], kk, CO_ST_GROW, m, p);
    if (J.sc) wScout(s, r, p, 1);
    if (J.pe && r.sk.pers) wGrow(s, r.sk.pers, 'pers', CO_ST_GROW, m, p); // v385
    if (jan && s.people[id] && s.people[id].alive !== false) wRealSk(s, s.people[id], r);
  }
  for (const seat in WCO_TX) for (const id of c[WCO_TX[seat]] || []) { // v388: 팀원도 같은 식으로
    const r = id && s.w.P[id];
    if (!r || !r.sk || !r.ps || r.ps[4] !== k || !wcoAlive(s, id)) continue;
    const J = WCO_J[seat], p = { tal: wTalR(s, r), by: r.by };
    for (const kk of [J.k, J.k2]) if (kk && r.sk[kk]) wGrow(s, r.sk[kk], kk, CO_ST_GROW, m, p);
    if (jan && s.people[id] && s.people[id].alive !== false) wRealSk(s, s.people[id], r);
  }
  for (const [x, id] of wcoXIds(s, k, c)) { // v389: 자리 없는 직원도 같은 식으로
    const r = s.w.P[id], J = WCO_J[x], p = { tal: wTalR(s, r), by: r.by };
    if (!r.sk) continue;
    for (const kk of [J.k, J.k2]) if (kk && r.sk[kk]) wGrow(s, r.sk[kk], kk, CO_ST_GROW, m, p);
    if (jan && s.people[id] && s.people[id].alive !== false) wRealSk(s, s.people[id], r);
  }
  for (const id of warHr(s, k)) { // v382: A&R 팀도 곡을 들으며 자란다
    const r = s.w.P[id]; if (!r || !r.sk || !r.ps || r.ps[4] !== k) continue;
    const p = { tal: wTalR(s, r), by: r.by };
    for (const kk of ['scout', 'compose']) if (r.sk[kk]) wGrow(s, r.sk[kk], kk, CO_ST_GROW, m, p);
    if (jan && s.people[id] && s.people[id].alive !== false) wRealSk(s, s.people[id], r);
  }
}
// ───── v388 (14-9): 세계 회사 직원 여러 명 · 업무 과중 피하기 · 한도 (기획-v388.md — 사용자 2026-12-21 "좋아, 시작") ─────
//   사용자 (직원 개편 원본 2026-12-16): "나를 제외한 세계 다른 회사들은 직원들이 과부하에 걸리지 않도록 회사를 운영함->일을 줄이거나, 직원을 늘리거나"
//   팀: 캐스팅 디렉터 (c.hh 팀장 + c.hx 팀원) · 마케터 (c.mk 팀장 + c.mx 팀원) · 트레이너 (음악 · 버츄얼 기획사 — s.tp.at 분야마다 여럿, npc.js)
//     A&R 팀 (c.anr)은 크기마다 그대로 (내 회사에도 업무 과중이 없다)
//   팀 실력은 내 회사와 같은 식: 마케팅 팀장 80% + 팀원 10%씩 × 업무 과중 (company.js coTmLv — 혼자면 80%) · 캐스팅 가장 잘 보는 사람 100% + 나머지 5%씩 (coCastTeam)
//     · 트레이너 가장 잘 가르치는 사람 × 업무 과중 (내 회사와 같은 coTrOv — 배우는 사람 모두 ÷ 트레이너 수가 20명을 넘으면 · npc.js tpTrOvM)
//   한 사람 몫 (내 회사와 같게): 마케터 2개 (음악 활동 팀 · 버츄얼 기수 · 영상 · 애니 만드는 작품 — 그 밖 회사는 한 명) · 캐스팅 디렉터 공개 오디션 1차 30명 · 트레이너 배우는 사람 20명
//   달마다 회사마다 한 명까지 더 뽑는다 (wcoStMonth — 모자람이 가장 큰 팀부터): 일 없는 세계 사람 · 업계 명단 (1월이 아니면 명단이 msK 넘게 남았을 때만 — 내 회사 지원자 · 빈자리 몫을 남긴다. 봇: 일 없는 사람 가운데 마케팅 특기가 있는 사람은 0명이었다)
//     한국 회사는 사람을 지어내지 않는다 (해외는 그 나라 새 사람)
//   못 뽑으면 일을 줄인다: 마케팅 (wcoOvMk) — 새 데뷔 · 새 기수를 미루고 영입 · 작품 맡기를 ovW배로
//     · 트레이너 — 연습생만으로도 한 사람 몫 20명을 넘는 분야가 있으면 공개 오디션으로 뽑지 않는다 (npc.js tpTrOver)
//       (배우는 사람 모두로 세면 데뷔한 멤버가 많은 회사가 막혔다 — 같은 세계 60달: 회사 · 달의 18%가 막히고 한 회사는 48달 · 연습생만으로 세면 0.2%)
//     · 캐스팅 — 1차 인원을 30명 × 사람 수까지 (npc.js tpAudM)
//   v389: 한도 (크기 기본 × 재정 배수 — v388)는 없앴다 (사용자 2026-12-22 "그냥 한도 없이 딱 과중만 안 걸릴 정도로 항상 유지하게 하면 안 됨? 너무 널널하면 자르고 과중이면 뽑고 하는 식으로")
//     빚 · 긴축 · 파산 위기 중이면 새로 뽑지 않는다 (wcoStFw — 있는 사람은 그대로. 돈이 없어서 — 이즈가 정함)
//     너무 널널하면 (필요 인원보다 lzN명 이상 많은 달이 lz달 이어지면) 한 명 내보낸다 — 팀장 (트레이너는 그 분야에서 가장 잘 가르치는 사람)은 남기고 위에서부터 (월급이 많은 사람 · 같으면 나이 많은 사람 — v388 사용자 "막내 말고 위에서부터")
//       팀장을 남기는 까닭: 가장 잘 가르치는 트레이너가 너무 약하면 더 잘하는 사람을 한 명 더 뽑는데 (npc.js tpTrMonth), 위에서부터 자르면 막 뽑은 그 사람이 나가고 다시 뽑기를 되풀이한다
//       내보낸 회사는 nr년 동안 그 사람을 다시 뽑지 않는다 (c.nr). 회사마다 달마다 뽑기 · 내보내기를 합쳐 한 명까지 (c.hm)
//     크기가 줄 때 한꺼번에 내보내던 것 (v388 wcoStTrim)도 없앴다 — 일이 줄면 위 '널널'로 한 명씩
//   숫자는 첫 어림 (14-11에서 맞춤)
const WCO_ST = { fw: [[24, 1.5], [12, 1.25], [4, 1], [0, 0.75]], nr: 3, ovW: 0.1, mL: -4, msK: 0.5, lz: 6, lzN: 2 };
function wcoMsOk(s, j) { return !!(s.w.ms && MS_J[j]) && msSeatN(s, j) > MS_J[j].cnt * WCO_ST.msK; }
const WCO_TX = { hh: 'hx', mk: 'mx', hf: 'hfx' };
// 그 팀 사람 (팀장부터 — 살아 있는 사람만)
//   v461: 군 복무로 휴직한 사람은 뺀다 — 자리는 그대로 두고 일손 · 실력에서만 (all: 카드처럼 모두)
function wcoTeam(s, c, seat, all) { return [c[seat]].concat(c[WCO_TX[seat]] || []).filter(id => id && wcoAlive(s, id) && (all || !milOn(s, id))); }
function wcoNrOk(c, r, y) { const v = c && c.nr && c.nr[r.id]; return v == null || y - v >= WCO_ST.nr; }
function wcoMkLv(s, k, c) {
  //   v391: 플레이어가 팀장이면 팀장 몫 (80%)은 플레이어의 실력. 팀장이 비었으면 가장 잘하는 팀원이 대신
  const L = wcoTeam(s, c, 'mk'), V = L.map(id => wcoLv(s, id, 'biz'));
  if (!c.mk) V.sort((a, b) => b - a);
  if (wcoMeMk(s, k) === 2) V.unshift(lv(me(s), 'biz'));
  if (!V.length) return 0;
  const it = wcoMkItems(s, k), v = 0.8 * V[0] + 0.1 * V.slice(1).reduce((a, x) => a + x, 0);
  return Math.min(100, v * coOverload(Math.ceil(it / wcoMkN(s, k, L)), CO_OV_THR.mkt)); // v390: 플레이어도 일손
}
function wcoMkCv(s, k, c) { return coHHc(wcoMkLv(s, k, c)); }
function wcoHhLv(s, c) { const V = wcoTeam(s, c, 'hh').map(id => wcoLv(s, id, 'scout')).sort((a, b) => b - a); return V.length ? Math.min(100, V[0] + 0.05 * V.slice(1).reduce((a, v) => a + v, 0)) : 0; }
function wcoHhCv(s, c) { return coHHc(wcoHhLv(s, c)); }
// 마케팅 팀이 맡은 일 (달마다 한 번 센다 — 저장하지 않는 파일 안 변수)
let WCO_SC = null;
function wcoMkItems(s, k) {
  if (!WCO_SC || WCO_SC.t !== s.t || WCO_SC.w !== s.w) WCO_SC = { t: s.t, w: s.w, M: {} };
  const M = WCO_SC.M;
  if (M[k] != null) return M[k];
  const sl = wcoSlot(k);
  let n = 0;
  if (sl && sl.kd === 'music') n = (wcoIdxC(s).n[sl.n] || []).filter(x => NPC_FANM[x.f]).length;
  else if (sl && sl.kd === 'vtuber' && typeof vrL === 'function' && s.w.vr) n = new Set(vrL(s, sl.o).filter(r => r.st !== 2).map(r => r.vg)).size;
  else if (sl && (sl.kd === 'prod' || sl.kd === 'ani')) n = ((s.w.mk && s.w.mk.V) || []).filter(v => !v.o && v.cn === sl.n && v.sk == null).length;
  return M[k] = n;
}
// 공개 오디션 1차에서 보려던 인원 (지난 한 해 가운데 마지막 회차 — npc.js tpAudM) · 캐스팅 디렉터 수
function wcoCsLoad(s, k) { const sl = wcoSlot(k), e = sl && k.startsWith('ag:') && s.tp && s.tp.aup && s.tp.aup[sl.o.id], m = e && e.n === sl.n && e.m1; return m && calY(s) * 12 + calM(s) - m[0] <= 12 ? m[1] : 0; }
function wcoCsE(s, key) { const n = wcoCsN(s, key), k = n ? wcoKeyC(s, key) : null; return n ? wcoRsE(s, k, n, wcoTeam(s, s.w.C[k], 'hh')) : 1; } // v483: 캐스팅 디렉터의 유효 인원 (없으면 대표가 한 명 몫)
function wcoCsN(s, key) { const k = wcoKeyC(s, key), c = k && s.w.C[k]; return c && !wcoMine(s, k) ? wcoTeam(s, c, 'hh').length : 0; }
// 마케팅 팀이 모자라 일을 줄이는 중인가 (한 사람 몫이 기준을 넘음). 내가 맡은 회사 · 기록이 없는 회사 · 마케터가 아무도 없는 회사는 아니다
function wcoOvMk(s, key) {
  const k = wcoKeyC(s, key), c = k && s.w.C[k];
  if (!c || wcoMine(s, k)) return false;
  const n = wcoMkN(s, k, wcoTeam(s, c, 'mk'));
  return n > 0 && Math.ceil(wcoMkItems(s, k) / wcoRsE(s, k, n, wcoTeam(s, c, 'mk')) - 1e-9) > CO_OV_THR.mkt; // v483: 업무 시스템 · 연구 담당
}
// 재정 배수 (돈이 없는 회사 1 — 빚 · 긴축 · 파산 위기면 null. v389: 새로 뽑을 수 있는지 (null이 아닌지)만 본다)
function wcoStFw(s, k, c, sl) {
  if (!wcoMoneyOK(sl) || c.m == null) return 1;
  if (c.m < 0 || c.st < 0 || c.br) return null; // c.br 파산 위기 (켄고 검수)
  const fx = wcoFixed(s, k), mo = fx > 0 ? c.m / fx : Infinity;
  return (WCO_ST.fw.find(e => mo >= e[0]) || WCO_ST.fw[WCO_ST.fw.length - 1])[1];
}
// 한 명 더 뽑을 돈이 있나 (아래 wcoTrRoom). v389: 한도는 없앴다 — 빚 · 긴축 · 파산 위기만 아니면. 내가 맡은 회사 · 기록이 없는 회사는 늘 된다
function wcoStRoom(s, k) { const c = wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k); return !c || !sl || wcoMine(s, k) || wcoStFw(s, k, c, sl) != null; }
// v389: 그 분야에 트레이너를 한 명 더 둬도 널널하지 않은가 (지금 인원 ≤ 필요 인원 — 배우는 사람 ÷ 한 사람 몫 20명) · 돈 (wcoStRoom). 연습생이 막내 트레이너가 될 때 (npc.js tpTrJoin)
function wcoTrRoom(s, a, tk) {
  const k = 'ag:' + a.id, c = wcoOn(s) && s.w.C[k];
  if (!c || wcoMine(s, k)) return true;
  return wcoStRoom(s, k) && tpTrN(s, a.id, tk) <= Math.ceil((tpLearnN(s, a)[tk] || 0) / (CO_TR_OV.n * wcoRsWk(s, k)) - 1e-9);
}
// v389: 트레이너 실력 메우기 · 막내 트레이너 (기획 ③ — "한도 대신 그 분야가 널널해지지 않을 때만"): 분야 자리 (wcoTrRoom) + 그달 이 회사가 아직 뽑거나 내보내지 않았을 때 (c.hm — 회사마다 달마다 한 명). 뽑으면 wcoTrTook
function wcoTrOk(s, a, tk) { const k = 'ag:' + a.id, c = wcoOn(s) && s.w.C[k]; return wcoTrRoom(s, a, tk) && !(c && !wcoMine(s, k) && c.hm === s.t); }
function wcoTrTook(s, a) { const k = 'ag:' + a.id, c = wcoOn(s) && s.w.C[k]; if (c && !wcoMine(s, k)) c.hm = s.t; }
// 모자란 팀: [팀, 모자람 (필요 ÷ 지금), 트레이너 분야]. 팀장이 없는 팀은 1월에 채운다 (wcoYear — wcoFill)
function wcoStNeed(s, k, c, sl) {
  const W = [], seats = wcoSeatsOf(sl), wk = wcoRsWk(s, k); // v483: 업무 시스템
  if (seats.includes('mk')) { const n = wcoMkN(s, k, wcoTeam(s, c, 'mk')), need = Math.ceil(wcoMkItems(s, k) / (CO_OV_THR.mkt * wk) - 1e-9); if (n && n < need) W.push(['mk', need / n]); }
  if (seats.includes('hh')) { const n = wcoTeam(s, c, 'hh').length, need = Math.ceil(wcoCsLoad(s, k) / (CO_CAST.cap * wk) - 1e-9); if (n && n < need) W.push(['hh', need / n]); }
  if (trKd(sl.kd) && k.startsWith('ag:') && typeof tpLearnN === 'function' && typeof tpOn === 'function' && tpOn(s)) {
    const LN = tpLearnN(s, sl.o);
    for (const tk of sl.kd === 'music' && LN.acting ? tpTrKs(sl.o).concat('acting') : tpTrKs(sl.o)) { const n = tpTrN(s, sl.o.id, tk), /* v401: 연기를 배우는 가수가 있는 음악 기획사 */ need = Math.ceil((LN[tk] || 0) / (CO_TR_OV.n * wk) - 1e-9); if (n < need) W.push(['tr', need / Math.max(1, n), tk]); }
  }
  { const need = cuWNeed(s, k), n = need ? cuWIds(s, k).length : 0; if (n < need) W.push(['xt', need / Math.max(1, n)]); } // v402
  { const need = pdWNeed(s, k), n = need ? pdWIds(s, k).length + (pdMe(s, k) ? 1 : 0) : 0; if (n < need) W.push(['xp', need / Math.max(1, n)]); } // v405: 플레이어도 한 자리로 센다
  { const need = edWNeed(s, k), n = need ? edWN(s, k) : 0; if (n < need) W.push(['xe', need / Math.max(1, n)]); } // v405: 편집자 (edteam.js)
  if (sl.kd === 'sf') { const n = sfHn(s, k), need = sfNeed(s, k, sl); if (n && n < need) W.push(['hf', need / n]); } // v406
  return W;
}
// 달마다 (wcoMonth): 떠난 팀원을 빼고 → 모자란 팀이 있으면 한 명 (c.hm — 그달 뽑음. v389: 한도 없이 — 빚 · 긴축 · 파산 위기만 아니면) → 너무 널널한 팀이 오래가면 한 명 내보낸다 (wcoStLoose)
function wcoStMonth(s, k, c, sl, gp) {
  wcoTmFix(s, k, c);
  wcoQuit(s, k, c, sl, calY(s)); // v399
  //   v391: 빈 팀장 자리 — 다른 회사 팀장 스카우트 (lead.js ldSeek), 찾는 기한이 지났고 동료도 없으면 명단에서 (예전엔 1월까지 비었다). A&R은 walbum.js waStkMonth
  for (const g of ldSeats(k, sl)) {
    const b = ldB(g); // v393: 다른 본부 팀장 칸 (mk2 …)은 그 팀 안에서 · 다른 회사에서만 (명단에서 바로 뽑지 않는다)
    if (b === 'al') continue;
    if (b === 'tr' || b === 'hd' || g !== b) ldFix(s, k, g);
    if (ldTop(s, k, g)) { ldVcOff(c, g); continue; } // v406: 명단에서 채운 자리의 '찾는 중' 표시를 지운다 (남아 있으면 다음 빈자리의 기한이 바로 지난 것이 됐다)
    if (c.hm !== s.t && ldSeek(s, k, g)) c.hm = s.t;
    else if (b !== 'tr' && (g === b || b === 'hd') && !ldTop(s, k, g) && !ldHold(s, k, g) && !ldOpen(s, k, g) && c.hm !== s.t && wcoStRoom(s, k) && wcoFill(s, k, g, calY(s), gp(), false, calM(s) === 0 || [...WCO_J[b].ms].some(j => wcoMsOk(s, j)))) c.hm = s.t;
  }
  if (c.hm !== s.t && sl.kd === 'sf' && (c.hf || wcoMeHf(s, k) === 2) && sfHn(s, k) < SF.min[sl.t] && wcoHireX(s, k, 'hf', calY(s), gp(), calM(s) === 0)) c.hm = s.t; // v406: 서치펌의 최소 인원은 형편과 상관없이 (직원이 곧 수입원)
  if (c.hm !== s.t && edWNeed(s, k) && !edWN(s, k) && edWHire(s, k, calY(s), gp(), calM(s) === 0)) c.hm = s.t; // v405: MCN의 첫 편집자는 형편과 상관없이
  sfTidy(s, k, c); // v406
  const W = (c.hm === s.t ? [] : wcoStNeed(s, k, c, sl)).filter(([g, , tk]) => !(['mk', 'hh', 'tr', 'xt'].includes(g) && sfAsk(s, k, g === 'xt' ? 'tr' : g, false, g === 'xt' ? 'mgr' : tk))); // v406: 서치펌에 맡긴 자리는 기다린다
  if (W.length && wcoStFw(s, k, c, sl) != null) {
    const y = calY(s), ms = calM(s) === 0;
    W.sort((a, b) => b[1] - a[1]);
    if (ldHireAsk(s, k, W[0][0], W[0][2], gp())) c.hm = s.t; // v399: 플레이어가 본부장
    else for (const [g, , tk] of W) if (g === 'tr' ? typeof tpTrAdd === 'function' && tpTrAdd(s, sl.o, tk, y) : g === 'xt' ? cuWHire(s, k, y, gp(), ms) : g === 'xp' ? pdWHire(s, k, y, gp(), ms) : g === 'xe' ? edWHire(s, k, y, gp(), ms) : wcoHireX(s, k, g, y, gp(), ms)) { c.hm = s.t; break; }
  }
  wcoStLoose(s, k, c, sl);
}
// v389: 너무 널널한 팀 — 필요 인원보다 lzN명 이상 많은 달이 lz달 이어지면 한 명 내보낸다 (위 WCO_ST 주석). c.lz { 팀: 널널한 달 수 } (없으면 0)
//   팀: 마케팅 'mk' (필요 = 일 ÷ 2) · 캐스팅 'hh' (1차 인원 ÷ 30) · 트레이너 'tr:분야' (배우는 사람 ÷ 20 — 그 회사에 있는 분야 모두, 돌려받은 악기 트레이너도)
function wcoStLoose(s, k, c, sl) {
  const seats = wcoSeatsOf(sl), f = WCO_MF[sl.kd] || 'music', T = [], wk = wcoRsWk(s, k);
  if (seats.includes('mk')) { const L = wcoTeam(s, c, 'mk'); T.push(['mk', wcoMkN(s, k, L), Math.ceil(wcoMkItems(s, k) / (CO_OV_THR.mkt * wk) - 1e-9), (c.mk ? L.slice(1) : wcoMeMk(s, k) === 2 ? L : []).filter(id => id !== c.mk2 && id !== c.mk3).map(id => [id, rvSal(s.w.P[id], coStaffSal('mkt', f, wcoLv(s, id, 'biz')))])]); }
  if (seats.includes('hh')) { const L = wcoTeam(s, c, 'hh'); T.push(['hh', L.length, Math.ceil(wcoCsLoad(s, k) / (CO_CAST.cap * wk) - 1e-9), (c.hh ? L.slice(1) : []).map(id => [id, rvSal(s.w.P[id], coStaffSal('cast', f, wcoLv(s, id, 'scout')))])]); }
  if (sl.kd === 'sf') { const L = wcoTeam(s, c, 'hf'); T.push(['hf', sfHn(s, k), sfNeed(s, k, sl), (c.hf ? L.slice(1) : wcoMeHf(s, k) === 2 ? L : []).map(id => [id, rvSal(s.w.P[id], coStaffSal('hf', f, wcoLv(s, id, 'scout')))])]); } // v406
  const M = trKd(sl.kd) && k.startsWith('ag:') && typeof tpTrL === 'function' && typeof tpOn === 'function' && tpOn(s) && s.tp.at && s.tp.at[sl.o.id];
  if (M) { const LN = tpLearnN(s, sl.o); for (const tk of Object.keys(M)) { const L = tpTrL(s, sl.o.id, tk, sl.n).filter(r => !milOn(s, r.id, r)) /* v461 */, b = tpTrBest(L, tk); const no = tk === 'acting' && sl.kd === 'music' && !LN.acting; /* v401: 배우는 가수가 없으면 마지막 한 명도 */ T.push(['tr:' + tk, L.length + (L.length && wcoMeTr(s, sl.o.id, tk) ? 1 : 0), no ? 1 - WCO_ST.lzN : Math.ceil((LN[tk] || 0) / (CO_TR_OV.n * wk) - 1e-9), L.filter(r => (no || r !== b) && r.id !== c.trl && r.id !== c.tr2 && r.id !== c.tr3).map(r => [r.id, rvSal(r, coStaffSal('trainer', f, tpTeach(r, tk)))])]); } }
  if (c.xt) { const L = cuWIds(s, k); T.push(['xt', L.length, cuWNeed(s, k), L.filter(id => id !== c.trl && id !== c.tr2 && id !== c.tr3).map(id => [id, rvSal(s.w.P[id], coStaffSal('tmgr', f, cuWMgV(s, id, sl.kd)))])]); } // v402
  if (c.xp && PDX.on) { const L = pdWIds(s, k); T.push(['xp', L.length, pdWNeed(s, k), L.map(id => [id, rvSal(s.w.P[id], coStaffSal('prod', f, wcoLv(s, id, 'compose')))])]); } // v405
  if (c.xe && edKd(s, k)) { const L = edWIds(s, k), en = edWN(s, k); T.push(['xe', en, c.en && en > c.en ? en - WCO_ST.lzN /* v498: 형편보다 많으면 한 명이라도 */ : edWNeed(s, k), L.filter(id => id !== c.xel).map(id => [id, rvSal(s.w.P[id], coStaffSal('edit', f, wcoLv(s, id, 'edit')))])]); } // v405
  const Z = c.lz || {};
  let pick = null;
  for (const [g, n, need, X] of T) {
    if (n - (g === 'xe' && c.en && n > c.en ? 0 /* v499: 예산을 넘은 편집자는 연구 담당이 있어도 */ : wcoRsLo(c, wcoRsGi(s, k, c, sl, g))) /* v483: 팀 모두의 연구 담당 */ >= need + WCO_ST.lzN && X.length) { Z[g] = (Z[g] || 0) + 1; if (Z[g] >= WCO_ST.lz && (!pick || n - need > pick[1])) pick = [g, n - need, X]; }
    else delete Z[g];
  }
  for (const g in Z) if (!T.some(e => e[0] === g)) delete Z[g];
  if (Object.keys(Z).length) c.lz = Z; else delete c.lz;
  if (!pick || c.hm === s.t) return;
  if (rvOutFirst(s, k, pick[0].split(':')[0], pick[0].slice(3))) { c.hm = s.t; return; } // v400: 정리해고 대상부터 (플레이어 · 세계 직원), 그다음 월급이 높은 사람
  const ct = p => s.w.P[p[0]].rv && s.w.P[p[0]].rv.c ? 1 : 0, [g, , X] = pick, y = calY(s), rs = p => wcoRsOn(c, p[0]) ? 1 : 0, id = X.sort((p, q) => rs(p) - rs(q) /* v483: 연구 담당은 나중에 */ || ct(q) - ct(p) || q[1] - p[1] || s.w.P[p[0]].by - s.w.P[q[0]].by)[0][0];
  (c.nr = c.nr || {})[id] = y; c.hm = s.t;
  if (g.startsWith('tr:')) { const tk = g.slice(3); tpTrEnd(s, s.w.P[id], y, sl.n, true); tpTrSet(s, sl.o.id, tk, tpTrIds(s.tp.at[sl.o.id], tk).filter(i => i !== id).map(i => s.w.P[i]).filter(Boolean)); }
  else { const x = WCO_TX[g] || g, A = c[x], i = A ? A.indexOf(id) : -1; if (i >= 0) { wcoOut(s, k, A, i, y, 'gone'); c[x] = A.filter(Boolean); if (!c[x].length) delete c[x]; } }
}
// 팀원 한 명 (팀장 실력 눈금보다 mL 낮은 곳 ± 6 — far 안): 일 없는 세계 사람 · 업계 명단 (ms: 1월 — 명단이 얼마나 남았든). 해외 회사는 맞는 사람이 없으면 그 나라 새 사람
//   v399: n — 뽑지 않고 지원자 명단만 (플레이어가 본부장일 때 고르는 창 — lead.js hd_hire)
function wcoHireX(s, k, seat, y, P, ms, n) {
  if (!n && ldScout(s, k, seat, false)) return true; // v391: 작은 회사의 팀장이 더 큰 회사로 (lead.js)
  const sl = wcoSlot(k), c = s.w.C[k], J = WCO_J[seat], mk = sl.mk || 'kr', L = U.clamp(J.L[sl.t] + WCO_ST.mL + U.int(-6, 6) + (WCO_TDB.sl[c.td] || 0) + ldHdL(s, k), 5, 95), v = r => r.sk && r.sk[J.k] ? r.sk[J.k][0] : 0;
  //   v388 보탬: 그 폭 (L ± far)에 아무도 없으면 더 낮은 사람 가운데 가장 잘하는 사람 (고용은 상대평가 — 사용자 2026-12-22 "과부하에 안 걸리는 걸 중시". 위로는 넓히지 않는다)
  const okA = r => !!(r.sk && r.sk[J.k]) && v(r) - L <= WCO.far && y - r.by >= WN.a0 /* v399 */ && y - r.by <= J.a[1] && wcoNrOk(c, r, y) && !kidNoSeat(s, r, J, sl) /* v468 */, ok = r => okA(r) && L - v(r) <= WCO.far;
  let A = (P[mk] || []).filter(r => wcoFree(s, r) && okA(r));
  if (mk === 'kr' && typeof wPosMs === 'function') for (const j of J.ms) if (ms || wcoMsOk(s, j)) A = A.concat(wPosMs(s, j, WN.a0, J.a[1], 'co').filter(r => !r.ps && okA(r)));
  const C = A.filter(ok);
  if (n) return C.length >= n ? C : A.sort((a, b) => v(b) - v(a)).slice(0, n);
  let r = typeof wPosNear === 'function' ? wPosNear(C, v, L) : null;
  if (!r && mk === 'kr') r = A.reduce((b, q) => !b || v(q) > v(b) ? q : b, null);
  if (!r && mk !== 'kr') r = wcoNew(s, J, L, mk, 'new');
  if (!r) return false;
  if (r.sj) msEnd(s, r, y);
  wcoSitX(s, k, seat, r, y);
  return true;
}
// v389: 자리 없는 직원 (x — WCO_XJ 칸)을 앉힌다
function wcoSitXJ(s, k, x, r, start) {
  const c = s.w.C[k], J = WCO_J[x], nm = `${wcoSlot(k).n} ${J.n}`, p = s.people[r.id];
  r.ps = [start != null ? start : calY(s), nm, J.k, 'wstf', k];
  delete r.st; delete r.ly;
  (c[x] = c[x] || []).push(r.id);
  if (p && p.alive !== false) p.job = nm;
}
function wcoSitX(s, k, seat, r, start) {
  const c = s.w.C[k], nm = wcoTitle(wcoSlot(k), seat), x = s.people[r.id], A = c[WCO_TX[seat]] = c[WCO_TX[seat]] || [];
  r.ps = [start != null ? start : calY(s), nm, WCO_J[seat].k, 'wstf', k];
  delete r.st; delete r.ly;
  A.push(r.id);
  if (seat === 'hf') sfPersUp(s, r); // v406
  if (x && x.alive !== false) x.job = nm;
}
// 떠난 팀원 (세상을 떠남 · 다른 자리)을 빼고, 팀장이 비면 다음 팀장을 (lead.js ldFix)
function wcoTmFix(s, k, c) {
  const y = calY(s);
  for (const seat in WCO_TX) {
    const x = WCO_TX[seat], A = c[x];
    if (!A) continue;
    A.forEach((id, i) => { const r = id && s.w.P[id]; if (!id) return; if (!r || !r.ps || r.ps[4] !== k) A[i] = null; else if (!wcoAlive(s, id)) wcoOut(s, k, A, i, y, 'die'); });
    const L = A.filter(Boolean), h = c[seat], hr = h && s.w.P[h];
    if (h && (!hr || !hr.ps || hr.ps[4] !== k)) c[seat] = null; else if (h && L.length && !wcoAlive(s, h)) wcoOut(s, k, c, seat, y, 'die');
    if (L.length) c[x] = L; else delete c[x];
  }
  for (const seat of wcoSeatsOf(wcoSlot(k))) if (WCO_TX[seat] && !c[seat]) ldFix(s, k, seat); // v391: 다음 팀장 (lead.js)
}
// 팀원을 모두 내보낸다 (회사가 문을 닫을 때)
function wcoTmOut(s, k, c, y, why) { for (const x of Object.values(WCO_TX).concat(Object.values(WCO_XJ))) { const A = c[x]; if (A) A.forEach((id, i) => { if (id) wcoOut(s, k, A, i, y, why); }); delete c[x]; } } // v389: 자리 없는 직원도
// 버츄얼 아이돌 기획사 (기수 명단 — npc.js vrL) · MCN (소속 개인 크리에이터 — r.yc[4])의 한 해 구독자 합이 지난해보다 얼마나 늘었나
function wcoSubsYear(s, C) {
  if (typeof mktBSubs !== 'function') return;
  const mc = {};
  for (const id in s.w.P) { const r = s.w.P[id]; if (r.yc && r.yc[4] && r.st !== 2) mc[r.yc[4]] = (mc[r.yc[4]] || 0) + (mktBSubs(s, id) || 0); }
  { const Y = edOn(s) && pvMeX(s, 'youtube'); if (Y) mc[Y.k.slice(3)] = (mc[Y.k.slice(3)] || 0) + Y.fans; } // v405: 플레이어의 채널도 그 MCN의 소속 (예전 mcn.js mcnGrow 대신)
  for (const k in C) {
    const sl = wcoSlot(k);
    if (!sl || (sl.kd !== 'vtuber' && sl.kd !== 'mcn') || wcoMine(s, k)) continue;
    const c = C[k], id = k.slice(3), now = sl.kd === 'vtuber' ? (typeof vrL === 'function' ? vrL(s, sl.o).reduce((p, r) => p + (r.st === 2 ? 0 : mktBSubs(s, r.id) || 0), 0) : 0) : mc[id] || 0;
    if (c.ys > 0 && now > 0) {
      const d = U.clamp(WCO.sb[0] * Math.log2(now / c.ys), WCO.sb[1], WCO.sb[2]);
      wcoEv(s, k, d, `${sl.kd === 'vtuber' ? '소속 버츄얼 아이돌' : '소속 크리에이터'} 구독자 한 해 +${Math.round((now / c.ys - 1) * 100)}%`);
    }
    c.ys = now;
  }
}
// 내가 맡을 때 물러난 대표 (pv)가 아직 일 없이 살아 있으면 돌아온다
function wcoBack(s, k, y) {
  const c = s.w.C[k], id = c && c.pv;
  if (!id) return;
  delete c.pv;
  const r = s.w.P[id], x = s.people[id], sl = wcoSlot(k), J = WCO_J[wcoJob(sl, 'ceo')];
  if (c.ceo || !r || !wcoAlive(s, id) || r.ps || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.yc || y - r.by >= J.ret[2]) return;
  if (x && (x.co || !wcoTmHere(s, k, x))) return;
  wcoSit(s, k, 'ceo', r, y);
}

// ── 회사가 문을 닫으면 (game.js coBust — 이름을 바꾼 뒤): 대표 · 직원은 일자리를 잃고, 새 회사의 기록 · 사람 ──
//   v353: fr — 그 자리에 새 회사를 세운 세계 사람 (wcoFoundPick — 대표로 앉는다. 회사의 운영 성향은 그 사람의 경영 성향)
function wcoGone(s, k, old, fr, sp) {
  const C = wcoOn(s) && s.w.C, c = C && C[k];
  if (!c) return;
  const y = calY(s);
  for (const seat of WCO_SEATS) if (c[seat]) wcoOut(s, k, c, seat, y, 'gone');
  wcoShShut(s, k, c.sh); // v489: 이 회사가 가진 다른 회사의 주식
  wcoTmOut(s, k, c, y, 'gone'); // v388
  wcoTmClear(s, k, old); // v390: 옛 이름으로 (이름이 이미 바뀌었다)
  warGone(s, k, old, y); // v382: A&R 팀은 일자리를 잃고 창고 곡은 작곡가에게
  C[k] = wcoRec(s, k, y, true);
  //   업계 명단 (프로듀서 · 감독 · 경영인 등)에서 나왔으면 그 빈자리를 바로 채운다 (1월 msFill과 같게 — 명단 수는 늘 그대로)
  if (fr && sp && wcoAlive(s, fr.id)) wcoSpinOut(s, fr, sp, y, wcoSlot(k).n); // v354: 현직에서 나와 세운 사람
  if (fr && wcoAlive(s, fr.id) && !fr.ps) { const ms = !!fr.sj; if (ms) msEnd(s, fr, y); wcoSit(s, k, 'ceo', fr, y); if (ms && typeof msFill === 'function') msFill(s, y); }
  const P = wcoPool(s, y);
  for (const seat of wcoSeatsOf(wcoSlot(k))) if (!C[k][seat]) wcoFill(s, k, seat, y, P, false);
  warNew(s, k, y, P); // v382: 새 A&R 팀 · 빈 창고
  delete C[k].tc; // v351: 새 회사는 처음부터 그 대표의 성향
  if (fr && wcoMoneyOK(wcoSlot(k))) wcoSeed(s, k, C[k], wcoIdxC(s, true)); // v353: 처음 돈은 세운 날부터 (다음 달까지 비어 있었다)
  if (fr && C[k].pp != null) C[k].pp = U.wpick([0, 1, 2], x => (WCO_TDB.pp[C[k].td] || WCO_PP)[x]);
  for (const b of LD_DV) if (b !== 'al' || C[k].anr) ldFix(s, k, b);
  ldDvFix(s, k); // v393
}

// ── 대표를 만난다 (진짜 사람으로 — music.js agBoss · company.js ceo_offer). 빈자리면 세계에서 바로 (없으면 null — 부른 쪽이 예전처럼) ──
function wcoHead(s, k) {
  const C = wcoEnsure(s), c = C && C[k], sl = c && wcoSlot(k);
  if (!c || !sl || wcoMine(s, k)) return null;
  if (c.ceo && !wcoAlive(s, c.ceo)) wcoOut(s, k, c, 'ceo', calY(s), 'die');
  if (!c.ceo) wcoFill(s, k, 'ceo', calY(s), wcoPool(s, calY(s)), false);
  const r = c.ceo && s.w.P[c.ceo];
  if (!r) return null;
  let x = s.people[r.id];
  if (!x) {
    const J = WCO_J[wcoJob(sl, 'ceo')], top = Math.max(wcoLv(s, r.id, J.k), wcoLv(s, r.id, 'scout'));
    x = wPosMake(s, r, r.ps[1], { fame: Math.round(Math.pow(10, 1.5 + top / 30) * U.fl(0.3, 1.5)), aff: 50, mkt: sl.mk }, null);
  }
  x.job = r.ps[1];
  return x;
}
// 대표가 그 회사를 세운 사람인가 (맡은 해가 세운 해)
function wcoFounder(s, k) { const c = wcoOn(s) && s.w.C[k], r = c && c.ceo && s.w.P[c.ceo]; return !!r && !!r.ps && r.ps[0] <= c.y0; }

// ── 내가 회사를 맡을 때 (company.js hireMake): 대표는 물러나고 (pv), 캐스팅 디렉터 · 마케터는 내 회사 직원으로 (진짜 사람이면 그 사람 그대로 — company.js coStaffFromW)
//   돌려주는 값 { k, r 평판, y0 세운 해, cast: [기록, 맡은 해, 자리], mkt: [...] }. 직원은 뽑을 차례에 자리에서 내린다 (wcoMoveOut — 그때까지 다른 일에 뽑히지 않게) ──
function wcoTake(s, n) {
  const C = wcoEnsure(s), k = C && wcoKeyOf(n), c = k && C[k];
  if (!c) return null;
  const y = calY(s), o = { k, r: c.r, y0: c.y0 };
  if (c.rs) { o.rs = c.rs; delete c.rs; } // v482: 연구 (cors.js coRsUnpack)
  delete c.lz; // v389 (켄고 검수): 너무 널널한 달 수는 맡기 전 것을 이어 세지 않는다 (돌려준 첫 달에 바로 내보내지 않게)
  for (const b of LD_DV) for (const g of [b + '2', b + '3']) delete c[g]; // v393: 다른 본부 팀장도
  //   v394: 본부장 [기록, 맡은 해, 본부] · 그룹의 본부 (lead.js dvTake)
  o.dn = wcoDvN(wcoSlot(k)); o.dg = Object.assign({}, c.dg || {});
  o.hds = WCO_HD.map(g => { const r = c[g] && s.w.P[c[g]], x = r && s.people[r.id]; if (!r) return null; const e = [r, r.ps ? r.ps[0] : y, r.dv || 0], ok = wcoAlive(s, r.id) && !(x && (x.co || !wcoTmHere(s, k, x))); rvKeep(() => wcoOut(s, k, c, g, y, ok ? 'move' : 'take')); /* v400: o.hds = 받던 평가 · 월급을 이어서 */ return ok ? e : null; }).filter(Boolean);
  delete c.dg; if (c.pg) o.pg = c.pg; delete c.pg; // v405: 전담 프로듀서
  delete c.vc; delete c.trl; // v391: 팀장 자리 찾기 · 트레이닝 팀장 (돌려주면 다시 정한다 — lead.js)
  for (const x of ['dl', 'br', 't0', 'tm', 'df']) if (c[x] != null) o[x] = c[x]; delete c.pn; // v357: 1월 평가 기록도 내 회사로 (company.js hireMake) · v499: 파산을 미룬 해 df도
  //   v347: 그 회사의 실제 돈 · 이월결손금 (company.js hireMake — 맡은 동안은 내 회사 장부가 돈다. 아직 안 낸 법인세 · 배당할 돈은 내 회사가 따로 셈한다)
  //   아직 안 낸 법인세 (1~3월)는 넘기기 전에 낸다 (Codex 검수: 지우기만 해서 세금이 사라졌다) · 맡은 해 tk (물러날 때 올해 장부를 이어 붙인다)
  if (c.m != null) { if (c.tx) { c.m -= c.tx; c.lt = c.tx; delete c.tx; } delete c.ni; o.m = c.m; o.ls = c.ls || 0; c.tk = y; }
  if (c.ceo) { c.pv = c.ceo; wcoOut(s, k, c, 'ceo', y, 'take'); }
  for (const [seat, job] of WCO_SJ) {
    const r = c[seat] && s.w.P[c[seat]], x = r && s.people[r.id];
    if (!r) continue;
    if (!wcoAlive(s, r.id) || (x && (x.co || !wcoTmHere(s, k, x)))) { wcoOut(s, k, c, seat, y, 'take'); continue; } // v390: 직장 동료로 만난 이 회사 사람은 데려온다
    o[job] = [r, r.ps ? r.ps[0] : y, seat];
  }
  //   v388: 팀원도 모두 (팀장 다음에 — company.js hireMake가 한 사람씩. [기록, 맡은 해, 팀원 칸])
  for (const [seat, job] of WCO_SJ) {
    const A = WCO_TX[seat] && c[WCO_TX[seat]], X = [];
    if (!A) continue;
    A.forEach((id, i) => { const r = id && s.w.P[id], x = r && s.people[r.id]; if (!r) return; if (!wcoAlive(s, r.id) || (x && (x.co || !wcoTmHere(s, k, x)))) { wcoOut(s, k, A, i, y, 'take'); return; } X.push([r, r.ps ? r.ps[0] : y, WCO_TX[seat]]); });
    c[WCO_TX[seat]] = A.filter(Boolean); if (!c[WCO_TX[seat]].length) delete c[WCO_TX[seat]];
    if (X.length) o[job + 'X'] = X;
  }
  //   v389: 자리 없는 직원 (사내 프로듀서 · 편집자 · 기획 PD — 예전에 플레이어가 돌려준 사람)도 팀원처럼 (o.prodX · o.editX · o.pdX — company.js hireMake)
  for (const job in WCO_XJ) {
    const x = WCO_XJ[job], A = c[x], X = [];
    if (!A) continue;
    A.forEach((id, i) => { const r = id && s.w.P[id], p = r && s.people[r.id]; if (!r) return; if (!wcoAlive(s, r.id) || (p && (p.co || p.coT))) { wcoOut(s, k, A, i, y, 'take'); return; } X.push([r, r.ps ? r.ps[0] : y, x]); });
    c[x] = A.filter(Boolean); if (!c[x].length) delete c[x];
    if (X.length) o[job + 'X'] = X;
  }
  //   v382: A&R 팀 모두 (팀장부터 — 뽑을 차례에 한 사람씩 자리에서 내린다) · 그 회사의 곡 창고 (company.js coStkTake)
  if (warOn(wcoSlot(k))) {
    warFix(s, k);
    o.anr = (c.anr || []).map((id, i) => [id && s.w.P[id], i]).filter(e => e[0] && !((s.people[e[0].id] || {}).co)).map(([r, i]) => [r, r.ps ? r.ps[0] : y, i]);
    cmpLeave(s, k); // v530: 작곡가로 보낸 내 곡은 먼저 뺀다 (cmp.js)
    if (c.stk) { o.stk = c.stk; delete c.stk; }
  }
  return o;
}
function wcoMoveOut(s, ws, job) { return rvKeep(() => wcoMoveOut0(s, ws, job)); } // v400: 받던 평가 · 월급을 이어서 (review.js)
function wcoMoveOut0(s, ws, job) {
  if (job === 'anr') { // v382: A&R 팀은 여러 명 — 팀장부터 한 사람씩
    const w = ws && ws.anr && ws.anr.shift(), c = w && s.w.C[ws.k]; if (!w) return null;
    if (c && c.anr && c.anr[w[2]] === w[0].id) wcoOut(s, ws.k, c.anr, w[2], calY(s), 'move');
    return wcoAlive(s, w[0].id) ? w : wcoMoveOut(s, ws, job);
  }
  const w = ws && ws[job];
  if (!w) { // v388: 팀장 다음은 팀원 (wcoTake o.mktX · o.castX)
    const X = ws && ws[job + 'X'], e = X && X.shift(), c = e && s.w.C[ws.k];
    if (!e) return null;
    const A = c && c[e[2]], i = A ? A.indexOf(e[0].id) : -1;
    if (i >= 0) { wcoOut(s, ws.k, A, i, calY(s), 'move'); c[e[2]] = A.filter(Boolean); if (!c[e[2]].length) delete c[e[2]]; }
    return wcoAlive(s, e[0].id) ? e : wcoMoveOut(s, ws, job);
  }
  delete ws[job];
  const c = s.w.C[ws.k];
  if (c && c[w[2]] === w[0].id) wcoOut(s, ws.k, c, w[2], calY(s), 'move');
  return wcoAlive(s, w[0].id) ? w : null;
}
// 내가 물러날 때 (company.js hireEnd — 직원과의 연결을 끊기 전에): 평판은 내 회사 그대로, 캐스팅 디렉터 · 마케터는 그 회사에 남고, 대표는 물러났던 사람이 (없으면 세계에서)
//   v389 (기획-v389.md — 사용자 2026-12-22 "좋아, 시작"): 직원은 한 명도 잃지 않는다 — 사내 프로듀서 · 편집자 · 기획 PD (c.xp · c.xe · c.xd) · 트레이너 (s.tp.at) · A&R 팀 (정원을 넘어도)
function wcoGive(s, t) {
  const C = wcoOn(s) && s.w.C, k = C && t && wcoKeyOf(t.name), c = k && C[k];
  if (!c) return;
  const RK = rvCKeep(s, t); // v400: 직원이 받던 평가 · 월급
  delete c.lz; // v389: 너무 널널한 달 수는 돌려준 달부터 새로
  const y = calY(s), sl = wcoSlot(k), F = t.f && t.f[t.main];
  if (F && F.rep != null) c.r = wcoR1(F.rep);
  { const o = t.rsP !== undefined ? t.rsP : F ? coRsPack(s, t, t.main) : null; if (o) c.rs = o; else delete c.rs; } // v482: 연구 (직원과의 연결을 끊기 전에)
  //   v347: 남은 돈 · 이월결손금은 그대로 세계 회사에 (올해 장부 · 지난해 손익도 이어서 — 1월 결산이 끊기지 않게)
  //   올해 장부: 영업 (출자 · 배당 · 법인세 · 예금 이자는 빼고)과 예금 이자를 나눠, 맡은 해와 같은 해면 맡기 전 장부에 이어 붙인다 (Codex 검수)
  //   8월에 미리 낸 중간예납 (F.taxMid)은 1월 결산에서 빼고, 3월에 낼 내 회사의 지난해 법인세가 남았으면 세계 회사가 3월에 낸다
  if (F && wcoMoneyOK(sl)) {
    let bi = 0, be = 0, ii = 0;
    //   v357: 빚 이자 (company.js CO_DEBT_INT)는 영업이 아닌 이자 (세계 회사의 ie)
    let ie = 0;
    for (const x in F.Y || {}) { const v = F.Y[x]; if (CO_CAP_IO.includes(x) || CO_TAXL.includes(x)) continue; if (x === ECON_LABELS[0]) { ii += Math.max(0, v); continue; } if (x === CO_DEBT_INT) { ie += Math.max(0, -v); continue; } if (v > 0) bi += v; else be -= v; }
    const same = c.tk === y;
    Object.assign(c, { m: Math.round(F.money || 0), bi: Math.round((same ? c.bi || 0 : 0) + bi), be: Math.round((same ? c.be || 0 : 0) + be), ii: Math.round((same ? c.ii || 0 : 0) + ii), ie: Math.round((same ? c.ie || 0 : 0) + ie) });
    if (F.loss > 0) c.ls = Math.round(F.loss); else delete c.ls;
    delete c.bk; delete c.vd; // v352: 내 회사 장부에는 수입 갈래가 없어 올해 수입 내역은 돌려준 뒤부터 다시 센다 · 3D 제작비는 내 회사가 그룹 빚으로 셌다
    if (F.lastY) { c.ly = Math.round(coEvLy(F.lastY)); c.dl = F.dl != null ? F.dl : c.ly < 0 ? Math.max(1, c.dl || 0) : 0; }
    //   v357: 맡은 동안의 1월 평가 (company.js coEvalYear — 연속 적자 · 1년 기회 · 크기가 바뀐 해)도 세계 기록에
    if (F.br) c.br = F.br; else delete c.br; if (F.df) c.df = 1; else delete c.df; delete c.pn; delete c.en; // v499: 편집자 예산은 다음 1월에 새로 (맡기 전 값으로 내보내지 않게)
    if (F.pf) c.pf = 1;
    if (F.t0) c.t0 = F.t0;
    if (F.taxMid > 0) c.pt = Math.round(F.taxMid); else delete c.pt;
    const T = F.tax, due = T && !T.paid ? T.due - (T.mid || 0) : 0;
    if (due > 0) c.tx = due; else delete c.tx;
    delete c.nw; delete c.tk;
  }
  const yr = q => y - Math.max(0, Math.floor((s.t - (q.co && q.co.since != null ? q.co.since : s.t)) / 12)); // 내 회사에서 일한 해부터 (v468: 마케터 · 캐스팅 디렉터 · 헤드헌터 · 본부장도 — 켄고 검수: 돌려준 해로 적혀 이어 하면 신입이 됐다)
  dvGive(s, k, t, yr); // v394: 본부장부터 (남는 사람은 하던 팀으로 — lead.js)
  for (const [seat, job] of WCO_SJ) {
    if (!wcoSeatsOf(sl).includes(seat)) continue;
    //   v389: 세계 기록이 없던 직원도 (진짜 사람 — wReg가 만든다. 예전에는 빠져 연결만 끊겼다) · 다른 자리 (ps) · 업계 명단 (sj)에 든 사람은 빼고
    const X = (typeof coStaff === 'function' ? coStaff(s, job) : []).sort((a, b) => milOn(s, a.id, a) - milOn(s, b.id, b) /* v466: 휴직한 사람은 팀장보다 뒤 */ || lv(b, WCO_J[seat].k) - lv(a, WCO_J[seat].k)).filter(q => { if (q.alive === false) return false; const r = wReg(s, q); return !r.ps && !r.sj; });
    if (!c[seat] && X.length && !(WCO_TX[seat] && milOn(s, X[0].id, X[0]))) { const q = X.shift(); wcoSit(s, k, seat, s.w.P[q.id], yr(q)); }
    //   v388: 나머지 마케터 · 캐스팅 디렉터도 모두 팀원으로 남는다
    if (WCO_TX[seat]) { const x = WCO_TX[seat]; c[x] = (c[x] || []).filter(Boolean); for (const q of X) wcoSitX(s, k, seat, s.w.P[q.id], yr(q)); if (!c[x].length) delete c[x]; }
  }
  //   v389: 자리 없는 직원 (사내 프로듀서 · 편집자 · 기획 PD)도 그 회사에 남는다 — 그만두거나 은퇴할 때까지 월급 · 자람, 새로 뽑지는 않는다 (사용자 2026-12-22 "그냥 남겨놔")
  for (const job in WCO_XJ) {
    const x = WCO_XJ[job];
    for (const q of (typeof coStaff === 'function' ? coStaff(s, job) : [])) { if (q.alive === false) continue; const r = wReg(s, q); if (!r.ps && !r.sj) wcoSitXJ(s, k, x, r, yr(q)); }
  }
  //   v389: 트레이너도 모두 그 회사 트레이너로 (음악 · 버츄얼 기획사의 세계 트레이너 기록 s.tp.at — 진짜 사람 그대로, r.ret: npc.js tpRetOk)
  //     내 회사와의 연결은 여기서 끊는다 (그 회사 트레이너 목록을 다시 읽을 때 내 회사 사람으로 보고 그만두게 하지 않게 — npc.js tpTrL)
  const ag = k.startsWith('ag:') && trKd(sl.kd) && typeof tpTrPut === 'function' && typeof tpOn === 'function' && tpOn(s) ? sl.o : null;
  if (ag && typeof coStaff === 'function') for (const q of coStaff(s, 'trainer')) {
    const tk = q.co && q.co.k;
    if (q.alive === false || !tk) continue;
    const r = wReg(s, q); if (r.ps || r.sj || r.ag) continue;
    r.ret = 1; delete r.st; delete r.ly;
    tpTrPut(s, ag.id, tk, r, yr(q));
    q.co = null; q.job = trFieldN(tk);
  }
  if (warOn(sl)) warGive(s, k, t, y); // v382: A&R 팀 · 곡 창고
  if (t.gpd && Object.keys(t.gpd).length) c.pg = Object.assign({}, t.gpd); delete t.gpd; // v405: 전담 프로듀서 (떠난 사람은 다음 달 pdteam.js pdFix가 고친다)
  wcoBack(s, k, y); rvCBack(s, RK);
  const P = wcoPool(s, y);
  for (const seat of wcoSeatsOf(sl)) if (!c[seat]) wcoFill(s, k, seat, y, P, false);
  if (!c.ceo) wcoFill(s, k, 'ceo', y, P, false, true); // v495: 맞는 사람이 없으면 1월처럼 업계 명단에서도 (다음 1월까지 대표 없는 회사로 남았다)
}
// v382: 물러날 때 A&R 팀과 곡 창고도 그 회사에 남는다 — 팀장 + 잘 듣는 순으로. 그룹 창고의 곡은 업계로 돌아간 그 팀에 (t.gw — company.js hireGive)
//   v389: 그 회사 인원 (정원)을 넘어도 모두 남는다 (예전엔 넘는 사람이 일을 그만뒀다). 넘친 동안은 새로 뽑지 않는다 — 저절로 줄 때까지 (warFix)
function warGive(s, k, t, y) {
  const c = s.w.C[k], sl = wcoSlot(k), L = coStaff(s, 'anr').filter(x => x.alive !== false), h = L.length ? (coAnrTop(s, t, 'music') || {}).H || null : null, N = WAR.n[sl.t] || 0;
  const M = L.sort((a, b) => (b === h) - (a === h) || coHeadLv(b) - coHeadLv(a));
  const old = (c.anr || []).filter(Boolean); // 맡을 때 데려가지 않아 자리에 남아 있던 사람
  c.anr = [];
  M.forEach(x => {
    const r = wReg(s, x); if (r.ps || r.sj) return;
    warSit(s, k, c.anr.length, r, y - Math.max(0, Math.floor((s.t - (x.co && x.co.since != null ? x.co.since : s.t)) / 12)));
  });
  for (const id of old) { const r = s.w.P[id]; if (!r || !r.ps || r.ps[4] !== k || c.anr.includes(id)) continue; if (wcoAlive(s, id)) warSit(s, k, c.anr.length, r, r.ps[0]); else wcoOut(s, k, [id], 0, y, 'move'); }
  while (c.anr.length < N) c.anr.push(null);
  const B = t.f && t.f.music && t.f.music.stk, G = t.gw || {};
  if (B) { c.stk = { last: B.last, seq: B.seq, songs: B.songs, rec: B.rec }; for (const z of c.stk.songs) if (z.g) z.g = G[z.g] || z.g; delete t.f.music.stk; } // 돌아가지 않은 그룹 (데뷔 전 · 해체)의 곡은 번호를 남겨 다음 달에 다른 팀에 나눠 본다 (album.js stkRun의 orph)
  delete t.gw;
}

// ── 검색 창 회사 카드 (search.js srCHTML) ──
function wcoCardRows(s, k) {
  const c = wcoOn(s) && s.w.C[k], t = wcoMineT(s, k);
  if (!c) return [];
  const F = t && t.f && t.f[t.main], r = F && F.rep != null ? F.rep : c.r;
  //   v351: 올해 기조 (긴축 · 확장 — wcoJudge) · 최근 행보 (실제 기록에서 — wcoActLine). 뜻 풀이는 백과사전에 (사용자: "설명은 백과사전 밖에서 최대한 안 보이게")
  //   v360: 내가 맡은 회사는 지금 내 경영 성향 (학교 제휴를 겨룰 때 쓰는 값과 같게 — 기획서 후반부 3-3)
  const R = [['평판', `${wcoRepW(r)} · ${Math.round(r)}`]]; if (wcoSlot(k).kd === 'sf') { if (c.st) R.push(['올해', c.st > 0 ? '확장 중' : '긴축 중']); } /* v406: 서치펌은 가수 · 작품이 없어 운영 성향을 적지 않는다 */ else R.push(['운영 성향', (WCO_TD[t && typeof coFieldTd === 'function' ? coFieldTd(s, t, t.main) : c.td] || '-') + (!t && c.st ? (c.st > 0 ? ' (요즘 확장 중)' : ' (요즘 긴축 중)') : '')]);
  //   v362: 공개 오디션을 여는 달 (game.js audM — 세계 회사만. 내 회사는 아무 달에나 연다)
  const ag = !t && k.startsWith('ag:') && typeof AG !== 'undefined' ? AG[k.slice(3)] : null;
  if (ag && AUD_KD.has(ag.kind)) {
    R.push(['공개 오디션', audMonTxt(s, ag)]);
    //   지난 회차 (기획사 — npc.js tpAudRound s.tp.aup): 지원 · 합격 수만 (점수는 보이지 않는다)
    const e = s.tp && s.tp.aup && s.tp.aup[ag.id], L = e && e.n === ag.n ? ['여', '남', 'any'].map(g => e[g]).filter(Boolean) : [], t0 = L.length ? Math.max(...L.map(x => x[0])) : null;
    if (t0 != null) { const X = L.filter(x => x[0] === t0); R.push(['지난 공개 오디션', `${Math.floor(t0 / 12)}년 ${t0 % 12 + 1}월 · 지원 ${X.reduce((p, x) => p + x[1], 0)}명 · 합격 ${X.reduce((p, x) => p + x[2], 0)}명`]); }
  }
  const al = !t ? wcoActLine(s, k, c) : '';
  if (al) R.push(['최근 행보', al]);
  R.push(['세운 해', `${c.y0}년`]);
  //   v347: 재정 상태 한 줄 (정확한 금액은 재정 탭 — wcoFinRows)
  const fw = wcoMoneyOK(wcoSlot(k)) ? wcoFinWord(s, k) : null;
  if (fw) R.push(['재정 상태', fw]);
  return R;
}
// v351: 최근 행보 한 줄 — 음악 기획사: 최근 3년 데뷔 · 영입 · 연습생 · 활동 팀 / 업계 인물이 소속되는 회사: 최근 3년 영입 · 소속 / 제작사: 만드는 작품 (대작) / 새 대표로 성향이 바뀐 해 (2년 안)
function wcoActLine(s, k, c) {
  const sl = wcoSlot(k), y = calY(s), A = (c.ac || []).filter(e => y - e[0] <= 2), ac = A.reduce((p, e) => p + e[1], 0), db = A.reduce((p, e) => p + e[2], 0), L = [];
  const N = npcOn(s) ? s.npc.L.filter(n => n.ag === sl.n) : [];
  //   v353: 최근 3년 크기가 바뀌었으면 맨 앞에 (wcoTierSet)
  if (c.tm && y - c.tm[0] <= 2) L.push(`${c.tm[0]}년 ${TIER_N[sl.t]}으로 ${c.tm[1] > 0 ? '커짐' : '줄어듦'}`);
  if (c.rh && y - c.rh <= 2) L.push(`${c.rh}년 회생 절차`); // v498
  if (sl.kd === 'sf') { L.push(`최근 2년 성사 ${sfDealN(c, y)}건`, `맡은 의뢰 ${sfQs(s, k).length}건`); } // v406
  else if (sl.kd === 'music') {
    L.push(`최근 3년 데뷔 ${db}팀`, `영입 ${ac}명`);
    if (tpOn(s)) L.push(`연습생 ${s.tp.L.filter(r => r.ag === sl.o.id && tpRetOk(s, r)).length}명`); // v389: 돌아온 연습생도
    L.push(`활동 팀 ${N.filter(n => NPC_FANM[n.f]).length}팀`);
  } else if (sl.kd === 'prod' || sl.kd === 'ani') {
    const V = ((s.w.mk && s.w.mk.V) || []).filter(v => !v.o && v.cn === sl.n && v.sk == null);
    if (V.length) L.push(`만드는 작품 ${V.length}편${V.some(v => v.lv >= 2) ? ` (대작 ${V.filter(v => v.lv >= 2).length})` : ''}`);
  } else if (sl.kd !== 'dist' && sl.kd !== 'acad' && sl.kd !== 'ol') {
    if (sl.kd === 'actor' && tpOn(s) && k.startsWith('ag:')) L.push(`최근 3년 데뷔 ${db}명`, `영입 ${ac}명`, `연습생 ${acTrs(s, sl.o).filter(r => tpRetOk(s, r)).length}명`); // v401
    else L.push(`최근 3년 영입 ${ac}명`);
    if (N.length) L.push(`소속 ${N.length}명`);
  }
  if (c.tc && y - c.tc[0] <= 2 && WCO_TD[c.td]) L.push(`${c.tc[0]}년 새 대표 — ${WCO_TD[c.td]}으로`);
  return L.join(' · ');
}
// v351: 회사 이름 뒤에 붙이는 크기 · 성향 (출연 · 연출 제안 — ' (대형 · 공격 투자형)') · 성향만 (업계 인물 카드의 소속 — ' (완성도형)'). 내가 맡은 회사 · 기록이 없는 곳은 없음
function wcoCoTag(s, n, size) {
  const k = wcoKeyC(s, n), c = k && s.w.C[k], sl = c && wcoSlot(k);
  if (!c || !sl || wcoMine(s, k) || !WCO_TD[c.td]) return '';
  return ` (${size && typeof TIER_N !== 'undefined' && TIER_N[sl.t] ? TIER_N[sl.t] + ' · ' : ''}${WCO_TD[c.td]})`;
}
function wcoCardHTML(s, k) {
  const c = wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k);
  if (!c || !sl) return '';
  const y = calY(s), hn = wcoHeadN(sl), row = (id, t) => typeof srPRow === 'function' ? srPRow(s, id, t) : '';
  let h = srSec(hn, wcoMine(s, k) || (c.ceo && wcoAlive(s, c.ceo)) ? 1 : 0);
  if (wcoMine(s, k)) h += `<p class="sr-p">내가 ${hn}를 맡고 있어요.</p>`;
  else if (c.ceo && wcoAlive(s, c.ceo)) { const r = s.w.P[c.ceo]; h += `<div class="pbn-list">${row(c.ceo, `${y - r.by}세 · ${r.ps ? r.ps[1] : `${sl.n} ${hn}`}`)}</div>`; }
  else h += `<p class="sr-p">지금은 비어 있어요.</p>`;
  const seats = wcoSeatsOf(sl).filter(x => x !== 'ceo');
  if (seats.length) {
    //   v388: 팀마다 테두리 상자 (사용자 2026-12-21 "전혀 팀별로 묶인 느낌이 아닌데? 테두리라도 좀 쳐줘") — 인사팀 (캐스팅 디렉터) · 마케팅 팀 · A&R 팀 · 트레이닝 팀
    //   v389: 기획 팀 (기획 PD) · 개인 활동 (사내 프로듀서 · 편집자 — 내 회사 직원 탭과 같은 이름). 세계 회사는 플레이어가 돌려준 사람 (c.xd · c.xp · c.xe), 내가 맡은 회사는 내 회사 직원 (예전엔 빠졌다)
    const G = [['인사팀', []], ['마케팅 팀', []], ['A&R 팀', []], ['트레이닝 팀', []], ['기획 팀', []], ['개인 활동', []], ['헤드헌터 팀', []]], P = (i, id, t) => G[i][1].push([id, t]);
    if (wcoMine(s, k) && typeof coStaff === 'function') {
      for (const x of coStaff(s)) { const j = x.co && x.co.job, t = `${pAge(s, x)}세 · ${j === 'trainer' ? trFieldN(x.co.k) : CO_JOBS[j]}`; if (j === 'cast') P(0, x.id, t); else if (j === 'mkt') P(1, x.id, t); else if (j === 'trainer') P(3, x.id, t); else if (j === 'pd') P(4, x.id, t); else if (j === 'prod' || j === 'edit') P(5, x.id, t); }
      //   v382: A&R 팀 (팀장부터)
      if (warOn(sl)) { const T = warTeam(s, sl.o.id); for (const id of [T.lead].concat(T.staff)) if (id) P(2, id, `${pAge(s, s.people[id])}세 · ${id === T.lead ? 'A&R 팀장' : 'A&R 담당자'}`); }
    } else {
      //   v392: 직급 — 팀장이 아닌 사람은 사원 · 대리 (lead.js ldRkW)
      const t = (id, n, tr) => `${y - s.w.P[id].by}세 · ${n}${tr != null ? ' · ' + ldRkW(s, s.w.P[id], tr) : ''}${milOn(s, id) ? ' · ' + MIL.j : ''}`, M = wcoTeam(s, c, 'mk', 1);
      for (const id of wcoTeam(s, c, 'hf', 1)) P(6, id, t(id, id === c.hf ? LD_GN.hf : WCO_J.hf.n, id === c.hf ? null : false)); // v406
      { const ph = wcoMeHf(s, k); if (ph) G[6][1].splice(ph === 2 ? 0 : G[6][1].length, 0, [s.me, `${age(s)}세 · ${ph === 2 ? LD_GN.hf : `${WCO_J.hf.n} · ${ldRkN(s.tracks.headhunter)}`}`]); } // v407: 플레이어
      for (const id of wcoTeam(s, c, 'hh', 1)) P(0, id, t(id, WCO_J.hh.n, id === c.hh ? null : false));
      //   v390: 플레이어 (마케터 — 팀장이면 맨 앞). v391: 팀장은 한 명 — '선임'은 없다
      const pm = wcoMeMk(s, k), mt = s.tracks.marketer;
      M.forEach((id, i) => P(1, id, id === c.mk ? t(id, '마케팅 팀장') : t(id, WCO_J.mk.n, false)));
      if (pm) G[1][1].splice(mt.lead ? 0 : Math.min(1, G[1][1].length), 0, [s.me, `${age(s)}세 · ${mt.lead ? '마케팅 팀장' : `${MK_TIERS[mt.tier]} · ${ldRkN(mt)}`}`]);
      if (warOn(sl)) {
        (c.anr || []).forEach((id, i) => { if (id && wcoAlive(s, id)) P(2, id, t(id, WCO_J[i ? 'am' : 'al'].n, i ? false : null)); });
        const pm = warMe(s, k); if (pm) G[2][1].splice(pm === 2 ? 0 : G[2][1].length, 0, [s.me, `${age(s)}세 · ${WCO_J[pm === 2 ? 'al' : 'am'].n}${pm === 2 ? '' : ` · ${ldRkN(s.tracks.anr)}`}`]); // v383: 플레이어
      }
      const TA = trKd(sl.kd) && s.tp && s.tp.at && s.tp.at[sl.o.id];
      if (TA) for (const tk of Object.keys(TA)) for (const id of tpTrIds(TA, tk)) { const r = s.w.P[id]; if (r && r.ag === sl.o.id && r.tk === tk && r.st !== 2) { if (id === c.trl) G[3][1].unshift([id, t(id, `${trFieldN(tk)} 팀장`)]); else P(3, id, t(id, trPos(tk, ldRkW0(s, r, true)))); } } // v391: 트레이닝 팀장이 맨 앞
      const pt = trKd(sl.kd) && k.startsWith('ag:') ? wcoMeTr(s, sl.o.id) : null; // v390: 트레이너인 플레이어 (팀장이면 맨 앞)
      if (pt) G[3][1].splice(pt.lead ? 0 : G[3][1].length, 0, [s.me, `${age(s)}세 · ${trPos(pt.k, ldRk0(pt.t))}`]);
      //   v405: 사내 프로듀서 · 편집자는 맡은 가수 · 채널까지 (편집팀장이 맨 앞 · 플레이어도)
      const ER = edKd(s, k) ? edWRows(s, k) : [], own = id => { const L = c.pg ? Object.keys(c.pg).filter(g => c.pg[g] === id).map(g => (cpX(s, g) || {}).n).filter(Boolean) : []; for (const q of ER) if (q.e && q.e.id === id) L.push(q.x.n); return L.length ? ` · ${L.map(n => `「${n}」`).join(' ')}` : ''; }, pe = edMe(s, k);
      for (const [x, id] of wcoXIds(s, k, c)) if (x === 'xt' && id === c.trl) G[3][1].unshift([id, t(id, '트레이닝 팀장')]); else if (x === 'xe' && id === c.xel) G[5][1].unshift([id, t(id, LD_N.editor) + own(id)]); else P(x === 'xt' ? 3 : WCO_J[x].box === '기획 팀' ? 4 : 5, id, t(id, WCO_J[x].n, x === 'xt' ? false : null) + (x === 'xp' || x === 'xe' ? own(id) : ''));
      if (pdMe(s, k)) P(5, s.me, `${age(s)}세 · ${WCO_J.xp.n}${own('me')}`);
      if (pe) G[5][1].splice(pe.lead ? 0 : G[5][1].length, 0, [s.me, `${age(s)}세 · ${pe.lead ? LD_N.editor : `${WCO_J.xe.n} · ${ldRkN(pe)}`}${own('me')}`]);
    }
    //   v393: 본부가 있는 회사는 본부마다 한 상자 — 본부장 · 소속 그룹 · 마케팅 · A&R · 트레이닝 팀. 인사팀 (회사 전체)은 따로
    const dn = wcoMine(s, k) ? 0 : wcoDvN(sl), HB = [], tt = (id, n) => [id, `${y - s.w.P[id].by}세 · ${n}`], mh = wcoMine(s, k) ? null : ldMeHd(s, k), hr = d => mh && (!d || s.tracks[mh].dv === d) ? [[s.me, `${age(s)}세 · 본부장`]] : ldTops(s, k, 'hd').filter(id => wcoAlive(s, id) && (!d || s.w.P[id].dv === d)).map(id => tt(id, '본부장'));
    if (dn >= 2) {
      if (!c.d0) for (const b of LD_DV) if (b !== 'al' || c.anr) ldFix(s, k, b);
      ldDvFix(s, k);
      const LT = {}; for (const b of LD_DV) for (const id of ldTops(s, k, b)) LT[id] = b;
      const dvO = (id, i) => id === s.me ? (s.tracks[[null, 'marketer', 'anr', 'trainer'][i]] || {}).dv : (s.w.P[id] || {}).dv, tk0 = id => (s.w.P[id] || {}).tk;
      for (let d = 1; d <= dn; d++) {
        const R = [1, 2, 3].map(i => [G[i][0], G[i][1].filter(e => dvO(e[0], i) === d).map(e => LT[e[0]] ? tt(e[0], i === 3 ? tk0(e[0]) ? `${trFieldN(tk0(e[0]))} 팀장` : '트레이닝 팀장' : i === 1 ? '마케팅 팀장' : 'A&R 팀장') : e).sort((p, q) => (LT[q[0]] || /팀장$/.test(q[1]) ? 1 : 0) - (LT[p[0]] || /팀장$/.test(p[1]) ? 1 : 0))]).filter(e => e[1].length), H = hr(d);
        HB.push([ldDvNm(k, d), H, R, ldDvGrps(s, k, d).map(g => g.n), H.length + R.reduce((a, e) => a + e[1].length, 0)]);
      }
      G[1][1] = []; G[2][1] = []; G[3][1] = [];
    } else if (wcoHdN(sl) && !wcoMine(s, k)) { const H = hr(0); if (H.length) G.unshift(['본부장', H]); }
    const n = G.reduce((a, g) => a + g[1].length, 0) + HB.reduce((a, e) => a + e[4], 0);
    //   v389: 팀 상자는 머리줄을 눌러 접고 편다 (사용자 2026-12-22 "팀별로 좀 접을 수 있게 해줘 / 저번에 했던 것들까지 소급해서") — 내 회사 직원 탭과 같은 UI.openGroups
    //     열쇠는 팀 이름 하나 (한 회사에서 접으면 다른 회사 카드에서도 접힌다 — 여러 회사를 둘러볼 때 같은 팀을 매번 접지 않게) · 처음엔 펼침 (열쇠에 ':')
    const op = g => typeof UI === 'undefined' || !UI.openGroups || UI.openGroups['srtm:' + g] !== false;
    const bx = (nm, m, body) => { const o = op(nm); return `<div class="sr-tm${o ? '' : ' shut'}"><div class="sr-tm-h tog" data-grp="srtm:${nm}">${o ? '▾' : '▸'} ${nm} <span class="n">${m}명</span></div>${o ? body : ''}</div>`; };
    const dvH = HB.map(([nm, H, R, gs, m]) => bx(nm, m, (gs.length ? `<p class="sr-dv-g">${gs.map(x => U.esc(x)).join(' · ')}</p>` : '') + (H.length ? `<div class="pbn-list">${H.map(e => row(e[0], e[1])).join('')}</div>` : '') + R.map(([a, L]) => `<div class="sr-dv-t">${a}</div><div class="pbn-list">${L.map(e => row(e[0], e[1])).join('')}</div>`).join(''))).join('');
    h += srSec('스태프', n) + (n ? dvH + G.filter(g => g[1].length).map(g => { const o = op(g[0]); return `<div class="sr-tm${o ? '' : ' shut'}"><div class="sr-tm-h tog" data-grp="srtm:${g[0]}">${o ? '▾' : '▸'} ${g[0]} <span class="n">${g[1].length}명</span></div>${o ? `<div class="pbn-list">${g[1].map(e => row(e[0], e[1])).join('')}</div>` : ''}</div>`; }).join('') : `<p class="sr-p">지금은 비어 있어요.</p>`);
  }
  //   v346: 제작사 — 최근 작품 (공개한 것 셋) · 만드는 중 (업계 작품 가운데 이 회사가 맡은 것)
  if (sl.kd === 'prod' || sl.kd === 'ani') {
    //   v348: 편성 기다림 (창고) · 방송 · 공개 · 개봉 예정 (자리를 받은 곳 · 달) — wcoPendRow
    const M = ((s.w.mk && s.w.mk.V) || []).filter(v => !v.o && v.cn === sl.n).sort((a, b) => a.at - b.at).slice(0, WCO_WK.mk);
    const R = (c.wk || []).slice().reverse().map(e => [`${e[0]}년`, wcoWkLine(e)]).concat(M.map(v => wcoPendRow(s, v)));
    if (R.length) h += srSec('최근 작품') + infoTable(R);
  }
  if (sl.kd === 'sf') h += sfCardHTML(s, k, c, sl); // v406 (searchfirm.js)
  if (sl.kd === 'dist') h += wcoDistHTML(s, c, sl.o);
  if (sl.kd === 'music' && !wcoMine(s, k)) h += waCoHTML(s, sl.n); // v381: 만드는 앨범 · 최근 앨범 (walbum.js)
  if ((c.rw || []).length) h += srSec('최근 평판이 오른 일') + infoTable(c.rw.map(e => [`${e[0]}년 ${e[1]}월`, e[2]]));
  return h;
}

// ───── v346 (14-7 셋째): 업계 작품을 맡는 제작사 ─────
// 사용자 (2026-12-13): 나오는 작품 수는 지금처럼 정해져 있고 (v335 경쟁 그대로), 기획할 때 그 작품을 맡을 제작사를 고른다 (현실의 '방송사 편성 자리는 정해져 있고 제작사가 따낸다'와 비슷 —
//   회사가 성향대로 고르는 것은 v349, 편성 자리 · 못 딴 작품 (창고)은 v348 방송사 · OTT · 배급사에서)
//   작품 한 칸 v.cn = 맡은 제작사의 그때 이름 (업계 인물의 소속 n.ag처럼 이름 — 회사가 문을 닫아 그 자리에 새 회사가 생겨도 예전 작품이 새 회사 것이 되지 않는다)
//   고르기: 규모 (v.lv 0~3)와 회사 크기의 궁합 (WCO_LV) × 평판 곡선 (0.5 + (평판/100)²) ÷ (1 + 지금 만드는 작품 수 × WCO_WK.bz — 애니는 회사당 한 해 한 편꼴이라 더 세게)
//   내가 CEO로 맡은 제작사에는 맡기지 않는다. 난수는 세계 번호 · 작품 번호로 정한다 (npcSeeded — 게임 난수의 차례를 밀지 않게)
const WCO_LV = [[0, 1, 0.5, 0.2], [0, 0.8, 1, 0.4], [0, 0.3, 1, 0.8], [0, 0.05, 0.4, 1]];
const WCO_WK = { bz: { prod: 0.8, ani: 2.5 }, keep: 3, mk: 3 };
function wcoProdPick(s, k, lv, id) {
  if (typeof wOn !== 'function' || !wOn(s)) return null;
  const pf = k === 'anime' ? 'ani' : 'prod', C = s.w.C || {}, V = (s.w.mk && s.w.mk.V) || [], busy = {};
  const cq = s.w.cq || [], L = wcoKeys().filter(x => x.split(':')[0] === pf && !wcoMine(s, x) && !cq.some(q => q[0] === x)); // v353: 문 닫을 차례인 곳은 빼고
  if (!L.length) return null;
  //   v348: 창고에 있는 작품 (다 만들었다)은 세지 않는다
  for (const v of V) if (!v.o && v.cn && v.sk == null) busy[v.cn] = (busy[v.cn] || 0) + 1;
  const W = WCO_LV[lv] || WCO_LV[1];
  return npcSeeded(s.w.id + ':wcov:' + id, () => {
    //   v351: 운영 성향이 좋아하는 규모 (WCO_TDB.lv) · 기조 (긴축이면 대작을 덜, 확장이면 더) · 완성도형은 만드는 작품이 있으면 더 꺼린다 (bz)
    const x = U.wpick(L, q => { const sl = wcoSlot(q), c = C[q], r = c ? c.r : WCO.r0[sl.t], T = c && WCO_TDB.lv[c.td], S = c && c.st && lv >= 2 ? WCO_STM.big[c.st > 0 ? 1 : 0] : 1;
      return W[sl.t] * (T ? T[lv] : 1) * S * (0.5 + Math.pow(r / 100, 2)) / (1 + (busy[sl.n] || 0) * WCO_WK.bz[pf] * (c && WCO_TDB.bz[c.td] || 1)) * (wcoOvMk(s, q) ? WCO_ST.ovW : 1) * pvLvW(c, lv); }); // v388: 마케팅 팀이 모자라면 덜 맡는다 · v397: 올해 제작비 방침
    return wcoSlot(x).n;
  });
}
// 작품이 공개되면: 맡은 제작사의 평판 (흥행 · 대흥행 — 출연한 사람의 소속 회사와 같은 값) · 최근 작품 (셋까지). 그 회사가 문을 닫았으면 (이름이 없으면) 아무 회사에도 가지 않는다
//   v348: 건 곳 (방송사 · OTT · 배급사)도 — 평판 (흥행 · 대흥행) · 최근 작품 (만든 제작사와 함께)
//   작품 한 줄: [해, 종류 (애니는 atv · aott · afilm), 제목, 성적, 흥행 0 · 1 · 2 (무산 −1), 상대 이름 (제작사 카드는 건 곳 · 건 곳 카드는 만든 제작사), 창고에 묵은 달, OTT 직행 1]
//   v349: 처음부터 OTT에 건 영화 (v.ot — 창고 직행이 아니다)는 e[7] 2 (성적은 OTT 순위 · '공개' — wcoWkLine. Codex 검수)
function wcoWkE(s, v, r, h, nm) { const e = [calY(s), v.k === 'anime' ? 'a' + (v.ak || 'tv') : v.k, v.n, r, h, nm || '']; if (v.sm || v.dump || v.ot) e.push(v.sm || 0); if (v.dump) e.push(1); else if (v.ot) e.push(2); return e; }
function wcoWkPush(c, e) { (c.wk = c.wk || []).push(e); if (c.wk.length > WCO_WK.keep) c.wk.splice(0, c.wk.length - WCO_WK.keep); }
function wcoWork(s, v, hit, big, cn) {
  if (!wcoOn(s)) return;
  const kn = mktVKn(v), D = v.di && DIST[v.di], dk = D && s.w.C['dist:' + D.id] ? 'dist:' + D.id : null, k = v.cn && wcoKeyOf(v.cn), c = k && s.w.C[k], h = big ? 2 : hit ? 1 : 0, r = v.r != null ? v.r : null;
  if (!c) { const P = shVidAt(s, v); if (P && !P.k) shWorkMine(s, P, v, big, hit, wcoWkE(s, v, r, h, D ? D.n : '')); } // v499: 취임한 뒤 공개된 작품 (shtop.js)
  for (const [q, o, nm] of [[k, c, D ? D.n : ''], [dk, dk && s.w.C[dk], v.cn || cn || '']]) {
    if (!o) continue;
    if (hit) wcoEv(s, q, big ? WCO.ev.vbig : WCO.ev.vhit, big ? `${kn} 「${v.n}」 대흥행` : null);
    wcoWkPush(o, wcoWkE(s, v, r, h, nm));
  }
}
// v348: 무산 (market.js mktVScrap) — 만든 제작사의 평판 (vx) · 최근 작품에 한 줄
function wcoScrap(s, v) {
  const k = wcoOn(s) && v.cn && wcoKeyOf(v.cn), c = k && s.w.C[k];
  if (!c) return;
  if (v.sk != null) v.sm = s.t - v.sk;
  wcoEv(s, k, WCO.ev.vx);
  wcoWkPush(c, wcoWkE(s, v, null, -1, ''));
}
const WCO_WKN = { atv: 'TV 애니', aott: 'OTT 애니', afilm: '극장판 애니' }, WCO_SH = 3;
function wcoWkRk(e) { const k = e[1]; return e[7] ? 'ott' : k === 'film' || k === 'afilm' ? 'film' : k === 'drama' || k === 'atv' ? 'tv' : k === 'ott' || k === 'aott' ? 'ott' : ''; }
function wcoWkRes(e) { const r = e[3], rk = wcoWkRk(e); return r == null ? '' : rk === 'tv' ? `시청률 ${(+r).toFixed(1)}%` : rk === 'film' ? `관객 ${fmtFans(r)}` : rk === 'ott' ? `OTT ${r > MKC.ott.out ? MKC.ott.out + '위 밖' : r + '위'}` : ''; }
// 작품 한 줄 (wcoWkE) — 창고에서 늦게 나왔으면 · OTT로 직행했으면 · 무산이면 그 말
function wcoWkLine(e) {
  const k = e[1], kn = (WCO_WKN[k] || (MKV.K[k] ? MKV.K[k].n : '')) + (e[7] === 2 ? ' (OTT)' : ''), fm = (k === 'film' || k === 'afilm') && !e[7], vb = fm ? '개봉' : k === 'drama' || k === 'atv' ? '방송' : '공개';
  if (e[4] === -1) return `${kn} 「${e[2]}」 · ${vb === '방송' ? '편성' : vb} 무산${e[6] ? ` (창고 ${e[6]}개월)` : ''}`;
  const res = wcoWkRes(e);
  //   석 달 안 (WCO_SH)은 창고가 아니라 한두 달 밀린 것
  const sh = e[7] === 1 ? `창고 ${e[6] || 0}개월 뒤 OTT 직행` : e[6] >= WCO_SH ? `창고에서 ${e[6]}개월 만에 ${vb}` : e[6] ? `${josa(vb, '이가')} ${e[6]}개월 밀림` : '';
  return [`${kn} 「${e[2]}」`, e[5] || '', sh, res, e[4] === 2 ? '대흥행' : e[4] === 1 ? '흥행' : ''].filter(Boolean).join(' · ');
}
function wcoAtY(s, at) { return calY(s) + Math.floor((calM(s) + at - s.t) / 12); }
function wcoAtM(s, at) { return (((calM(s) + at - s.t) % 12) + 12) % 12 + 1; }
// 공개 전 작품 한 줄: 편성 기다림 (창고 — 묵은 달) · 방송 · 공개 · 개봉 예정 (자리를 받았다 — 건 곳이나 만든 제작사 nm · 달) · 만드는 중
function wcoVb(v) { const sk = mktVSk(v); return sk === 'film' ? '개봉' : sk === 'ott' ? '공개' : '방송'; }
function wcoPendRow(s, v, nm) {
  const kn = mktVKn(v), D = v.di && DIST[v.di], vb = wcoVb(v);
  if (v.sk != null) { const m = s.t - v.sk; return [`${vb === '방송' ? '편성' : vb} 기다림`, `${kn} 「${v.n}」 · ${m >= WCO_SH ? `창고 ${m}개월째` : m ? `${m}개월째` : '이달부터'}`]; }
  if (D) return [`${vb} 예정`, [`${kn} 「${v.n}」`, nm != null ? nm : D.n, `${wcoAtY(s, v.at)}년 ${wcoAtM(s, v.at)}월`].filter(Boolean).join(' · ')];
  return ['만드는 중', `${kn} 「${v.n}」 · ${wcoAtY(s, v.at)}년 공개 예정`];
}
// v348: 건 곳 카드 — 올해 편성 (자리 · 건 작품 수 — 내 회사 작품도) · 방송 중 · 방송 예정 · 최근 작품 (만든 제작사와 함께)
const WCO_SKN = { drama: '드라마', var: '예능', ani: 'TV 애니', ott: 'OTT', film: '영화 · 극장판 애니' };
function wcoDistHTML(s, c, D) {
  const mk = s.w.mk || {}, V = mk.V || [], y = calY(s), vb = D.ch === 'film' ? '개봉' : D.ch === 'ott' ? '공개' : '편성', E = (mk.E || []).filter(e => e.bc === D.n);
  let h = '';
  const Y = Object.keys(D.sl || {}).map(sk => sk === 'var' ? [WCO_SKN.var, `${D.sl.var}자리 · ${E.length}개 방송 중`] : [WCO_SKN[sk], `${D.sl[sk]}자리 · ${mktSlotAts(s, D, sk, s.t).filter(a => wcoAtY(s, a) === y).length}편 ${vb}`]);
  if (Y.length) h += srSec(`올해 ${vb}`) + infoTable(Y);
  const P = E.slice(0, 3).map(e => ['방송 중', `예능 「${e.n}」`]).concat(V.filter(v => v.di === D.id && !v.o).sort((a, b) => a.at - b.at).slice(0, 3).map(v => wcoPendRow(s, v, v.cn || '')));
  if (P.length) h += srSec(D.ch === 'film' ? '개봉 예정' : D.ch === 'ott' ? '공개 예정' : '방송 중 · 방송 예정') + infoTable(P);
  if ((c.wk || []).length) h += srSec('최근 작품') + infoTable(c.wk.slice().reverse().map(e => [`${e[0]}년`, wcoWkLine(e)]));
  return h;
}

// ───── v347 (14-7 넷째): 세계 회사의 돈 ─────
// 사용자 (2026-12-13 승인): 회사가 실제로 한 일로만 돈을 벌고 쓴다 — 같은 일이면 내 회사와 같은 식, 회사 몫은 소속 인물의 실제 계약 몫 (n.cc). 지어낸 수입은 넣지 않는다
//   보여 주기 (사용자: "정확한 금액을 보여주되 아예 '재정' 탭을 따로 분리해주고, 회사 탭의 '재정 상태'는 그대로 남기고 '지난 실적'은 없애줘") — 회사 탭에는 재정 상태 한 줄, 재정 탭에 정확한 금액 (search.js srCHTML)
//   돈이 붙는 회사 (wcoMoneyOK): 한국 음악 기획사 · 버츄얼 아이돌 기획사 (일본 포함) · MCN · 배우 · 모델 소속사 · CP사 · 영상 제작사 · 애니 제작사. 해외 음악 기획사 · 학원 · 인강 회사는 돈 없이 (사용자: 추천대로)
//   들어오는 돈:
//     음악 — 소속 팀의 행사 · 광고 · 공연 (달마다 — company.js coGroupMonth와 같은 식) · 컴백 음반 · 음원 (v381부터 walbum.js waRelease → wcoAlbum — coAlbum과 같은 식: 앨범 제작비는 멤버 몫에서 먼저 돌려받는다 n.db — coSettle)
//       · 주간 차트 (market.js mktMonth — 발매 8주까지, coWkRev)
//     버츄얼 — 기수 명단의 구독자 (coVGenMonth와 같은 식 — 팬 몫은 구독자로) · MCN — 소속 크리에이터 몫 (mcnCrRev × mcnCutFor) + 광고 영업 수수료 (CO_MADS × 마케터)
//     배우 · 모델 소속사 — 소속 배우 · 성우가 실제로 나온 작품의 출연료 몫 (작품이 공개될 때 — wcoWorkMoney) · 예능 고정 출연료 몫 (달마다 — 인기 → 고정 출연료 등급은 첫 어림)
//     CP사 — 소속 작가의 실제 연재 독자 × 한 달 결제 (webnovel.js WB rate) × 계약 몫
//     제작사 — 맡은 작품의 제작비 · 각본료 · 연출료 · 출연료 · 작화는 첫 심사 때 (v348 wcoWorkCost), 홍보비 · 방영권 · 극장 · 판매 수입은 공개될 때 (wcoWorkMoney — 실제로 맡은 방송사 · 배급사 크기 DIST_T)
//   나가는 돈 (달마다 — 내 회사 coFixed와 같은 다섯 가지): 사옥 임대료 · 방 유지비 · 앉아 있는 대표 · 캐스팅 디렉터 · 마케터 · 본부장 월급 · (음악) 트레이너 월급 · 연습생 육성비. 해마다 법인세 (내 회사와 같은 4단계 · 이월결손금)
//   새 규칙 (내 회사에는 없다 — 승인 때 쉬운 말로): 배당 (적정 운영 자금을 넘게 쌓인 만큼 볼록하게 · 아주 많으면 특별 배당 — 200년 동안 돈이 끝없이 불지 않게)
//     · 빚 이자 상한 (빚이 끝없이 불지 않게 — 돈으로 망하는 판정이 생기는 v352 (해마다 평가)까지 쓰는 임시 장치)
//   난수: 돈 식의 무작위는 평균값으로 (게임 난수 차례를 밀지 않게 — v345 교훈). 음반 수는 컴백 때 한 번 정한 값 (mktNpcAlb)을 그해 성적과 돈에 같이 쓴다
//   값은 모두 물가를 곱하지 않은 원 (화면에서만 — fmtWon). 내가 CEO로 맡은 회사는 세계의 달 · 해 돈을 건너뛰고 (내 회사가 돈다), 맡기 전에 시작한 작품이 공개되면 그 정산은 내 장부로
// 칸 (돈 붙는 회사만): m 자본금 · bi / be 올해 영업 수입 / 지출 · ii / ie 올해 예금 이자 / 빚 이자 · ly 지난해 영업 손익 · dl 연속 적자 햇수 · ls 이월결손금
//   tx 낼 법인세 (1~3월) · ni 세후 순이익 (1~3월 — 배당용) · lt 지난해 낸 법인세 · dv 지난해 배당 · nw 새로 생긴 회사 (처음 돈을 정하면 지운다)
//   업계 인물 n.db = [그 회사 이름, 돌려받을 돈] (앨범 제작비 — 회사가 바뀌면 사라진다)
// WCO_FIN: debt 크기마다 빚 이자를 무는 상한 (소형은 내 회사 CO_DEBT_MAX와 같게) · bufM 적정 운영 자금 (고정비 몇 달치 — 제작사는 자기 크기 작품 한 편 제작비 이상)
//   배당 몫 d0 + d1 × x² (x = 적정을 넘은 돈 ÷ (적정 × dx)) · sp 적정의 몇 배를 넘으면 넘은 돈 × spR 특별 배당
//   seed 처음 돈: 고정비 × (a + b × (평판/100)^c) 달치 (제작사는 작품 한 편 제작비 이상) · nw 새로 생긴 회사 (고정비 몇 달치) · ceo 내가 맡을 때 돈이 모자라면 회장이 채워 주는 운영 자금 (고정비 몇 달치 — [그 밖, 제작사])
//   fl 크기마다 사옥 층 · flo 오피스를 쓰는 분야 (OFK — 배우 · CP · MCN: 몇 층만 빌린다 — v353) · rid 입지 (내 회사 hireMake와 같게) · off 내 회사에 없는 분야의 사무실 배율 (v353: 0.45 · 0.41 → 0.2 · 0.18) · fee 예능 고정 출연료 표 (video.js genShow) · fp 인기 몇마다 한 등급 · mk 마케터가 광고 영업을 올리는 몫. 모두 첫 어림 — 14-11에서 맞춘다
const WCO_FIN = { debt: [0, 5e8, 20e8, 80e8], bufM: 24, d0: 0.2, d1: 0.65, dx: 3, sp: 4, spR: 0.25, seed: [12, 18, 1.5], nw: 12, ceo: [6, 12], fl: [0, 2, 4, 6], flo: [0, 2, 3, 4], rid: 'metro', off: { actor: 0.2, cp: 0.18, sf: 0.05 }, fee: [100, 300, 450, 700, 1500, 2500, 3500], fp: 15, mk: 0.5 };
// 회사 종류 → 내 회사 분야 (사무실 배율 · 직원 월급)
const WCO_MF = { music: 'music', vtuber: 'vidol', mcn: 'mcn', actor: 'actor', cp: 'cp', prod: 'video', ani: 'anime', sf: 'sf' };
//   v353: 오피스 몇 층을 빌려 쓰는 분야 (WCO_FIN.flo — 수수료 회사)
const WCO_OFK = { actor: 1, cp: 1, mcn: 1, sf: 1 };
// 재정 상태 (자본금이 고정비 몇 달치인가 — 빚이면 마지막)
const WCO_FW = [[24, '여유 있음'], [12, '안정적'], [4, '빠듯함'], [0, '어려움']];
function wcoMoneyOK(sl) { return !!sl && !!WCO_MF[sl.kd] && (sl.kd !== 'music' || sl.mk === 'kr'); }
function wcoMoneyOn(s, k) { const c = k && wcoOn(s) && s.w.C[k]; return !!c && c.m != null && wcoMoneyOK(wcoSlot(k)); }
//   v352: bk — 올해 수입 내역의 갈래 (WCO_BK — 재정 탭. 1월에 지운다)
function wcoGet(c, v, biz, bk) { v = Math.round(v); if (!(v > 0)) return; c.m += v; if (biz) c.bi = (c.bi || 0) + v; else c.ii = (c.ii || 0) + v; if (biz && bk) { const B = c.bk = c.bk || {}; B[bk] = (B[bk] || 0) + v; } }
function wcoPay(c, v, biz) { v = Math.round(v); if (!(v > 0)) return; c.m -= v; if (biz) c.be = (c.be || 0) + v; else c.ie = (c.ie || 0) + v; }
// 이름으로 돈 받을 곳: { k, c 세계 기록 } · 내가 CEO로 맡은 회사면 { k, t 내 회사 } (돈 없는 회사 · 모르는 이름 · 아직 돈을 정하지 않은 회사는 null)
//   아직 돈을 정하지 않은 회사 (처음 세계 · 새로 생긴 회사의 첫 달 — 달마다 돈은 그달 작품 · 컴백보다 늦게 돈다)는 여기서 먼저 정한다 (Codex 검수)
function wcoMoneyAt(s, n) {
  if (!n || !wcoOn(s)) return null;
  const k = wcoKeyOf(n), c = k && s.w.C[k];
  if (!c || !wcoMoneyOK(wcoSlot(k))) return null;
  if (wcoMine(s, k)) return { k, t: s.tracks.agency };
  if (c.m == null) wcoSeed(s, k, c, wcoIdxC(s));
  return { k, c };
}
// 돈 한 줄 (+ 들어옴 · − 나감): 세계 기록이면 영업 수입 · 지출로, 내 회사면 그 이름표로 장부에
function wcoBook(A, v, lab, bk) {
  if (!A || !v) return;
  if (A.t) { if (v > 0) coIn(A.t, Math.round(v), lab, A.f || A.t.main); else coOut(A.t, Math.round(-v), lab, A.f || A.t.main); }
  else if (v > 0) wcoGet(A.c, v, true, bk); else wcoPay(A.c, -v, true);
}
// ── 고정비 (company.js coFixed와 같은 다섯 가지) ──
function wcoRent(sl) { const f = WCO_MF[sl.kd], F = CO_OFFICE_F[f] != null ? CO_OFFICE_F[f] : WCO_FIN.off[sl.kd] || 1; return Math.round(coBldVal((WCO_OFK[sl.kd] ? WCO_FIN.flo : WCO_FIN.fl)[sl.t], 'rent') * coLocRentR(WCO_FIN.rid) * F / 1e4) * 1e4; }
//   방: 음악 · 버츄얼은 연습실 · 사무실에 중형부터 그 분야 특기 연습실 (등급 = 크기 − 1 — hireMake와 같게), 그 밖은 사무실이 크기만큼
function wcoRoomsUp(sl) {
  const f = WCO_MF[sl.kd], t = sl.t;
  //   v366: 특기 연습실은 v365 목록(company.js CO_ROOMS0) 그대로 — 내 회사 방을 바꿔도 세계 고정비가 그대로
  if (f === 'music' || f === 'vidol') return coRoomUpOf('prac', 1, 1) + coRoomUpOf('office', 1, 1) + (t >= 2 ? CO_ROOMS0.filter(R => R.fs.includes(f)).reduce((a, R) => a + coRoomUp0(R, t - 1), 0) : 0);
  return coRoomUpOf('office', 1, 1) * (sl.kd === 'sf' ? 1 : t); // v406: 서치펌은 작은 사무실 하나
}
// 한 달에 한 번 세는 것 (저장하지 않는다): tc 기획사마다 연습생 수 · tr 트레이너 [id, 특기] · n 회사 이름마다 업계 인물 · id 업계 인물 · cr MCN마다 크리에이터
function wcoIdx(s) {
  const X = { tc: {}, tr: {}, n: {}, id: {}, cr: {} };
  if (typeof tpOn === 'function' && tpOn(s)) {
    for (const r of s.tp.L) if (r.ag && tpRetOk(s, r) && !milOn(s, r.id, r) /* v461: 휴직 */) X.tc[r.ag] = (X.tc[r.ag] || 0) + 1; // v389: 돌아온 연습생도 (연습생 비용 · 카드)
    for (const a in s.tp.at || {}) {
      const M = s.tp.at[a], L = X.tr[a] = [];
      for (const tk of Object.keys(M)) for (const i of tpTrIds(M, tk)) { const r = s.w.P[i]; if (r && r.ag === a && r.tk === tk && r.st !== 2) L.push([i, tk]); }
    }
  }
  if (typeof npcOn === 'function' && npcOn(s)) for (const n of s.npc.L) { X.id[n.id] = n; if (n.ag) (X.n[n.ag] = X.n[n.ag] || []).push(n); }
  for (const id of s.w.yc || []) { const r = s.w.P[id]; if (r && r.yc && r.yc[4] && r.st !== 2) (X.cr[r.yc[4]] = X.cr[r.yc[4]] || []).push(id); }
  return X;
}
//   그달 한 번 센 것을 같은 달에 다시 쓴다 (카드 · 작품 정산 — 저장하지 않는 파일 안 변수)
let WCO_XC = null;
function wcoIdxC(s, fresh) { if (fresh || !WCO_XC || WCO_XC.t !== s.t || WCO_XC.w !== s.w) WCO_XC = { t: s.t, w: s.w, X: wcoIdx(s) }; return WCO_XC.X; }
//   v353: t — 그 크기였다면 (커질 때 다음 크기의 고정비 — wcoEvalYear). 대표 월급은 분야 배율 (company.js ceoPay — 배우 · CP · MCN)
function wcoFixed(s, k, X, t) {
  let sl = wcoSlot(k); const c = s.w.C[k], f = WCO_MF[sl.kd];
  if (t && t !== sl.t) sl = Object.assign({}, sl, { t });
  let v = wcoRent(sl) + wcoRoomsUp(sl) + wcoRsUp(c); // v483: 연구실 유지비
  if (c.ceo && wcoAlive(s, c.ceo)) v += ceoPay(sl.t, wcoLv(s, c.ceo, 'biz'), f);
  const W = (id, job, l, m) => milOn(s, id) ? 0 /* v461: 휴직 */ : rvSal(s.w.P[id], coStaffSal(job, f, l) * (m || 1)); // v400: 첫 월급에서 해마다 오른 값
  if (c.hh && wcoAlive(s, c.hh)) v += W(c.hh, 'cast', wcoLv(s, c.hh, 'scout'));
  if (c.mk && wcoAlive(s, c.mk)) v += W(c.mk, 'mkt', wcoLv(s, c.mk, 'biz'));
  for (const g of WCO_HD.slice(0, wcoHdN(sl))) if (c[g] && wcoAlive(s, c[g])) v += W(c[g], 'mkt', wcoLv(s, c[g], 'biz'), LD.hd.wc); // v393: 본부장
  //   v388: 마케팅 · 캐스팅 팀원 · A&R 팀 (v382부터 있었는데 월급이 빠져 있었다)
  for (const id of c.hx || []) if (id && wcoAlive(s, id)) v += W(id, 'cast', wcoLv(s, id, 'scout'));
  for (const id of c.mx || []) if (id && wcoAlive(s, id)) v += W(id, 'mkt', wcoLv(s, id, 'biz'));
  if (sl.kd === 'sf') for (const id of wcoTeam(s, c, 'hf')) v += W(id, 'hf', wcoLv(s, id, 'scout')); // v406
  for (const [x, id] of wcoXIds(s, k, c)) v += W(id, WCO_J[x].job, x === 'xt' ? cuWMgV(s, id, sl.kd) : wcoLv(s, id, WCO_J[x].k)); // v389: 자리 없는 직원
  for (const id of c.anr || []) if (id && wcoAlive(s, id)) v += W(id, 'anr', warLv(s, id));
  if (trKd(sl.kd)) { // v388: 버츄얼 기획사 트레이너도
    X = X || wcoIdxC(s);
    v += (X.tr[sl.o.id] || []).reduce((a, [i, tk]) => a + W(i, 'trainer', tpTeach(s.w.P[i], tk)), 0) + (sl.kd !== 'vtuber' ? (X.tc[sl.o.id] || 0) * CO_TR_COST[sl.t] * (sl.kd === 'actor' ? AC.cost : 1) : 0); // v401: 배우 연습생은 연기 하나만 배운다
  }
  if (sl.kd === 'vtuber' && typeof vrL === 'function' && s.w.vr) v += vrL(s, sl.o).filter(r => r.st !== 2 && !milOn(s, r.id, r)).length * CO_VRUN[sl.t]; // v496: 방송 운영비 (company.js coVRun과 같게)
  return v;
}
// 적정 운영 자금 (배당 · 재정 상태의 기준)
function wcoBuf(sl, fx) { return Math.max(fx * WCO_FIN.bufM, sl.kd === 'prod' ? V_KIND.drama.bud[sl.t] : sl.kd === 'ani' ? A_KIND.tv.bud[sl.t] : 0); }
// 처음 돈 (처음 세계 · 예전 저장 · 새로 생긴 회사 — 대표 · 직원이 앉은 뒤 첫 달에): 고정비 × 평판이 높을수록 더 많은 달치 (제작사는 자기보다 한 단계 작은 작품 한 편 제작비 이상)
//   v499: 새 회사는 아직 직원을 다 뽑지 않아 첫 달 고정비가 작다 — 같은 종류 · 같은 크기 (같은 나라 먼저) 회사들의 평균 고정비를 견줘 큰 쪽으로
function wcoFixAvg(s, k, X) {
  const sl = wcoSlot(k), L = Object.keys(s.w.C).filter(q => { const z = q !== k && wcoSlot(q), c = s.w.C[q]; return z && z.kd === sl.kd && z.t === sl.t && c.m != null && !c.nw && !(z.o && z.o.off) && !wcoMine(s, q); }), M = L.filter(q => (wcoSlot(q).mk || 'kr') === (sl.mk || 'kr')), A = M.length ? M : L;
  return A.length ? A.reduce((a, q) => a + wcoFixed(s, q, X), 0) / A.length : 0;
}
function wcoSeed(s, k, c, X) {
  const sl = wcoSlot(k), fx = c.nw ? Math.max(wcoFixed(s, k, X), wcoFixAvg(s, k, X)) : wcoFixed(s, k, X), mo = c.nw ? WCO_FIN.nw : WCO_FIN.seed[0] + WCO_FIN.seed[1] * Math.pow(U.clamp(c.r, 0, 100) / 100, WCO_FIN.seed[2]);
  const B = sl.kd === 'prod' ? V_KIND.drama.bud[sl.t - 1] : sl.kd === 'ani' ? A_KIND.tv.bud[sl.t - 1] : 0;
  c.m = Math.round(Math.max(fx * mo, B) / 1e6) * 1e6; c.bi = c.be = c.ii = c.ie = 0; c.dl = 0;
  delete c.nw;
}
// ── 음악: 업계 팀의 돈 (coSettle과 같게 — 회사 몫 + 멤버 몫에서 먼저 돌려받는 앨범 제작비) ──
function wcoDebt(n) { if (n.db && n.db[0] !== n.ag) delete n.db; return n.db ? n.db[1] : 0; }
function wcoSettle(c, n, rev, bk) {
  rev = Math.round(rev);
  if (!(rev > 0)) return;
  const cut = (n.cc != null ? n.cc : 50) / 100, d = wcoDebt(n), rec = Math.min(d, rev * (1 - cut));
  if (rec > 0) { if (d - rec < 1) delete n.db; else n.db[1] = Math.round(d - rec); }
  wcoGet(c, rev * cut + rec, true, bk || 'mu');
}
function wcoSide(n) { const f = npcFans(n); return f * (n.f === 'band' ? 150 : 200) * Math.pow(Math.min(1, f / CO_SIDE_FULL), CO_SIDE_P); }
function wcoMusAt(s, n) { const A = NPC_FANM[n.f] && wcoMoneyAt(s, n.ag); return A && !A.t && wcoSlot(A.k).kd === 'music' ? A : null; }
// 앨범 제작비 (walbum.js — 곡을 정할 때 굳힌다): 회사 크기 · 팬 수 · 규모 (v381 — album.js ALB_SIZE cost)
function wcoAlbDue(s, n, sz) {
  const A = wcoMusAt(s, n);
  return A ? Math.round(CO_PROD[wcoSlot(A.k).t] * (0.4 + 0.6 * Math.min(1, npcFans(n) / 3e5)) * (n.f === 'band' ? CO_PROD_BAND : 1) * albSz(sz).cost / 1e5) * 1e5 : 0;
}
// 앨범 발매 (walbum.js waRelease — 음반 수는 그해 성적과 같은 값): 앨범 제작비 (cost)를 내고 (멤버 몫에서 돌려받을 돈에), 음반 · 발매 음원 매출 (rev)을 나눈다 (coAlbum과 같은 식)
//   coAlbum의 '주간 차트에 잡히지 않는 몫' (coTailRev)은 넣지 않는다: 순위 추정 (music.js chartRank)이 게임 난수를 쓴다 (Codex 검수 — 일부러 뺀 것)
function wcoAlbum(s, n, cost, rev) {
  const A = wcoMusAt(s, n);
  if (!A) return;
  wcoPay(A.c, cost, true);
  n.db = [n.ag, wcoDebt(n) + cost];
  wcoSettle(A.c, n, rev);
}
// 주간 차트 순위 몫 (market.js mktMonth · walbum.js waWk — 발매 8주까지, v381부터 수록곡도. 내 회사 coChartMonth와 같게)
function wcoChart(s, n, v) { const A = n && wcoMusAt(s, n); if (A) wcoSettle(A.c, n, v); }
// 내가 맡을 때 · 물러날 때 (company.js hireSeedGroup · hireEnd): 업계 팀의 돌려받을 돈 (세계 돈이 없으면 null — 예전처럼)
function wcoNpcDebt(s, n) { return n && wcoMoneyOn(s, wcoKeyOf(n.ag)) ? wcoDebt(n) : null; }
function wcoNpcDebtSet(n, ag, v) { if (n && typeof n === 'object' && ag && v > 0) n.db = [ag, Math.round(v)]; }
// CP사: 소속 작가의 그달 연재 독자 × 한 달 결제 × 계약 몫 (market.js mktWMonth — 독자가 바뀐 바로 뒤, 완결하는 달까지. Codex 검수: 달마다 돈에서 세면 완결한 달이 빠졌다)
//   v498: 원고료의 계약 몫도 — 작가 등급의 원고료 (WB.mg, 신인 2 ~ 레전드 6을 인기로) × 플랫폼 크기 (webnovel.js의 플레이어 원고료와 같은 식). 휴재한 달에는 부르지 않는다 (market.js mktWMonth)
function wcoCpMg(n, ws) { const L = WB[n.f].mg, i = 2 + U.clamp((n.pop || 0) / 25, 0, 4), a = Math.min(5, Math.floor(i)); return (L[a] + (L[a + 1] - L[a]) * (i - a)) * (0.8 + ws.p * 0.15) * 1e4; }
function wcoCp(s, n, ws) { const A = n && n.ag && WB[n.f] ? wcoMoneyAt(s, n.ag) : null; if (A && !A.t && wcoSlot(A.k).kd === 'cp') wcoGet(A.c, (ws.rd * WB[n.f].rate + wcoCpMg(n, ws)) * (n.cc || 0) / 100, true, 'sr'); }
// ── 작품: 맡은 제작사 · 출연자 소속사 ──
//   같은 식: 각본료 (coVScriptPrice — 평균) · 연출료 (coVDirFee) · 출연료 (coVCastFee — 업계 인물은 인기에서 나온 이름값, 무명은 coRookieFee) · 작화 (coAKeyFee · coAAnimFee) · 수입 (coVRev · coARev)
//   v348: 돈 내는 때를 나눴다 — 드는 돈 (제작비 · 출연료 · 각본료 · 연출료 · 작화, 출연자 소속사 몫)은 완성 때 (편성 · 개봉 첫 심사 — market.js mktVAssign: wcoWorkCost), 수입은 공개할 때 (mktVOpen: wcoWorkMoney)
//     창고에 묵으면 수입만 늦고, 무산되면 수입이 없다 (내 회사가 만드는 동안 돈을 내는 것과 같은 순서)
//   v348: 업계 애니는 종류대로 (A_KIND[v.ak] — TV · OTT · 극장판), 방송사 · 배급사는 실제로 맡은 곳의 크기 (v.di — DIST_T). OTT로 직행한 작품은 OTT 구매 × df (MKSL)
//   영화 · 극장판 애니 관객은 이미 셈한 값 (RS.r — 점수 × 마케팅 × 경쟁)
//   내가 배우 · 감독으로 참여한 업계 작품도 (v.me — 내 회사 작품은 mktVReg로 판에만 오르고 여기로 오지 않는다. Codex 검수)
function wcoVK(v) { return v.k === 'anime' ? A_KIND[v.ak || 'tv'] : V_KIND[v.k]; }
function wcoWorkCost(s, v, N) {
  const an = v.k === 'anime', K = wcoVK(v);
  if (!K || v.pd) return;
  v.pd = 1;
  if (v.rm != null) { v.up = v.pu || 0; const P = shVidAt(s, v); if (P && v.rm > 0) wcoBook(P, -v.rm, `${mktVKn(v)} 「${v.n}」 남은 제작비`); return; } // v467: 플레이어 회사에서 넘어온 작품 (heir.js coHandWork)
  const B = K.bud[v.lv] || 0, P = shVidAt(s, v);
  let cast = 0;
  for (const c of v.c) {
    const n = c[2] && N[c[2]], lead = !!c[1];
    const fee = n ? Math.round((K.cast + mktFame(mktVLv(s, c[0], 'acting') || n.sk || 35, n.pop) * K.star) * (lead ? 1 : 0.4) * coFeeF(c[0]) / 1e6) * 1e6 : Math.round(K.cast * (lead ? 0.3 : 0.15) / 1e5) * 1e5;
    cast += fee;
    //   출연자의 소속사 (배우 · 모델 소속사): 출연료 × 계약 몫
    const A = n && n.ag ? wcoMoneyAt(s, n.ag) : null;
    if (A && wcoSlot(A.k).kd === 'actor') wcoBook(A, fee * (n.cc || 0) / 100, '소속 배우 출연료 몫', 'cs');
  }
  //   각본료 · 연출료: 영상은 100만 원 · 애니는 10만 원 단위 (내 회사와 같게), 감독 이름값은 업계 스태프 명단의 이름값 (npc.js msFame — Codex 검수)
  const ru = an ? 1e5 : 1e6, dr = v.d && s.w.P[v.d], dl = v.d ? mktVLv(s, v.d, 'direct') : 40, df = dr && typeof msFame === 'function' ? msFame(dr, an ? 'g' : 'v') : 0;
  //   v352: 원작이 있으면 각본료 자리에 판권료 (wcoSrcPrice — 내 제작사가 원작을 살 때와 같은 식). 원작 작가의 그때 CP사가 계약 몫만큼 받는다 (제작사 장부가 있을 때 — 산 쪽이 낸 만큼만)
  const scr = v.src ? wcoSrcPrice(v, K) : Math.round(K.script * (0.6 + (v.q || 50) / 100) / ru) * ru, SA = v.src && P && v.src[3] ? wcoMoneyAt(s, v.src[3]) : null;
  if (SA && wcoSlot(SA.k).kd === 'cp') wcoBook(SA, scr * (v.src[4] || 0) / 100, `「${v.src[1]}」 ${mktVKn(v)} 판권 몫`, 'ip');
  const up = cast + scr + (v.d ? Math.round((K.dir * (0.5 + dl / 80) + df * K.star * 0.3) * coFeeF(v.d) / ru) * ru : 0)
    + (an ? (v.a || []).reduce((a, id, i) => a + Math.round((i ? K.anim * (0.5 + mktVLv(s, id, 'art') / 100) : K.key * (0.5 + mktVLv(s, id, 'art') / 80)) * coFeeF(id) / 1e5) * 1e5, 0) : 0);
  //   v350: 내가 맡은 자리 (주연 · 조연 · 단역 · 감독)의 출연료 · 연출료도 (내가 맡으면 그 자리가 비어 0원이었다 — 지어낸 돈). 내 소속사 몫은 그 소속사 장부로 (업계 배우와 같게)
  //     몫은 촬영하며 실제로 뗀 만큼 그 소속사 이름으로 (pj.cutBy — video.js. Codex 검수). 예전 저장의 작품 (나눠 받기 전)은 지금 소속사 · 몫으로
  let mine = 0;
  for (const q of typeof mktVMyQ === 'function' ? mktVMyQ(s, v) : []) {
    const pj = q.d.pj, fee = pj.fee > 0 ? pj.fee : 0, t = q.id === 'actor_res' ? s.tracks.actor : null;
    mine += fee;
    if (!t || !fee) continue;
    const C = pj.cutBy || (pj.paid == null && t.cut > 0 && t.agN ? { [t.agN]: fee * t.cut } : {});
    for (const n in C) { const A = C[n] > 0 ? wcoMoneyAt(s, n) : null; if (A) wcoBook(A, C[n], '소속 배우 출연료 몫', 'cs'); }
  }
  //   OTT 구매는 제작비 + 이 돈에 이윤을 얹는다 (공개할 때 — wcoWorkMoney)
  v.up = up + mine;
  const bp = Math.round(B * wcoRsM(s, v.cn, an ? 'pm' : 'pp') / 1e4) * 1e4; // v483: 내는 제작비만 (예산 B는 수입의 바탕이라 그대로)
  if (P) wcoBook(P, -(bp + v.up), `${mktVKn(v)} 「${v.n}」 제작비 · 출연료`);
}
function wcoWorkMoney(s, v, sc, RS, N) {
  const an = v.k === 'anime', K = wcoVK(v);
  if (!K) return;
  if (!v.pd) wcoWorkCost(s, v, N);
  const P = shVidAt(s, v); // v491: 취임한 내 회사까지
  if (!P) return;
  const D = v.di && DIST[v.di], B = K.bud[v.lv] || 0, T = DIST_T[D ? D.tier : 2], r = Math.min(4, Math.pow(2, (sc - 62) / 12)), r3 = Math.min(r, 3), up = v.up || 0, rk = mktVRk(v);
  const ott = () => (B + up) * T.margin + (sc >= 75 ? B * 0.1 * (sc - 75) / 5 : 0), goods = an ? B * K.goods * r3 * wcoSrcF(v) * wcoRsM(s, v.cn, 'gd') /* v483 */ : 0; // v352: 원작 팬 (wcoSrcF)
  let rev;
  if (v.dump) rev = ott() * MKSL.df + goods;
  else if (rk === 'atv') rev = B * 0.35 * T.pow + B * 0.45 * r3 * (1 - T.fee) + goods;
  else if (rk === 'drama') rev = B * 0.6 * T.pow + B * 0.1 + B * 0.45 * r3 * (1 - T.fee);
  else if (rk === 'ott') rev = ott() + goods;
  else rev = (RS && RS.r ? RS.r : 0) * FM_TICKET * (1 - T.fee) + B * 0.2 * r3 + goods;
  if (v.pw && !v.prW) wcoBook(P, -v.pw, `${mktVKn(v)} 「${v.n}」 홍보비`);
  wcoBook(P, rev, `${mktVKn(v)} 「${v.n}」 수입`, 'wk');
}
// ── v352: 늘 적자인 분야의 일감 (기획-v352.md — 지어낸 수입 없이, 내 쪽에 같은 활동이 있으면 같은 식) ──
//   광고 모델 (video.js brand_offer와 같은 식 — 업계 배우 · 예능인 · 성우 · 모델 · 크리에이터) · 업계 모델 일감 (model_job) · 게임 판권 (webnovel.js wb_ip)
//   MCN 굿즈 · 개인 행사 (company.js coMcnGoods0 · co_mevent) · 버츄얼 기수 굿즈 · 3D 데뷔 · 3D 라이브 (coVGoods0 · coVActs · coVlRun)
//   원작 판권 (드라마 · OTT · 영화 · 애니 — market.js mktVPlan이 wcoSrcPick으로 고르고, 판권료는 wcoWorkCost에서)
//   돈만 넣는다: 인기 · 구독자 · 평판이 따라 오르는 것은 빼 두었다 (세계 총량이 바뀐다 — v355 · 14-11). 모두 세계 번호 · 그달로 정한 난수 (게임 난수의 차례를 밀지 않는다)
const WCO_BK = { mu: '음반 · 음원', vs: '단체곡 음원', sd: '행사 · 광고 · 콘서트', sr: '연재 몫', cs: '출연료 몫', vf: '예능 몫', bc: '방송 몫', cr: '크리에이터 몫', am: '광고 영업', wk: '작품 수입', ad: '광고 몫', md: '모델 일감', ip: '판권', gd: '굿즈', ev: '개인 행사', d3: '3D 데뷔', lv: '3D 라이브', sf: '성사 수수료' };
//   원작을 고르는 몫 (작품 종류마다 — 첫 어림, 14-11에서 맞춤. 제작사 운영 성향 WCO_TDB.ip를 같은 분야 평균으로 나눠 곱한다) · 작가마다 남기는 판권 기록 수
const WCO_IP = { drama: 0.3, ott: 0.3, film: 0.15, anime: 0.5, keep: 25 }; // v397: 작품 다섯 × 갈래 다섯
//   3D 라이브 시청권 (company.js CO_VL_PRICE — 1 보통 · 2 프리미엄): 공격 투자 · 유명인 영입은 프리미엄, 그 밖은 보통. 긴축 중이면 보통
//   (무료 공개는 고르지 않는다 — 무료의 좋은 점인 구독자가 느는 몫을 빼 두었다)
const WCO_VLP = { ag: 2, st: 2 };
// 지금 맡은 광고 (카드 '광고 모델' — search.js)
function wcoAdLine(L) { return (L || []).map(x => BRAND_BY[x[0]] ? `${BRAND_BY[x[0]].n} (${BRAND_BY[x[0]].cat})` : '').filter(Boolean).join(' · '); }
// 광고 계약의 남은 달을 하나 줄인다 (달 번호를 적지 않아 세대를 넘겨도 옮길 것이 없다)
function wcoAdTick(o) { if (!o.ad) return; for (const a of o.ad) a[1]--; o.ad = o.ad.filter(a => a[1] > 0); if (!o.ad.length) delete o.ad; }
// 업계 사람의 이미지 궁합 (video.js imageFitOf — 세계 기록이 있으면 그 사람의 실제 재능 · 특기 · 인기 · 나이, 없으면 보통 50)
function wcoFit(s, r, pop, img) { return r && r.tl && r.by ? Math.max(1, imageFitOf(wTalR(s, r), mktVLv(s, r.id, 'variety'), mktVLv(s, r.id, 'dance'), pop, calY(s) - r.by, img)) : 50; }
// 광고 제안 (video.js brand_offer_gen · brand_offer와 같은 식): 달마다 p0 + 인지도 × 0.012 → 인지도 이하 · 아직 없는 업종의 브랜드 가운데 이미지 궁합² × (1 + 급 × 0.3) 무게
//   → 계약 6 · 12 · 12 · 24달 (L에 [브랜드, 남은 달]). 모델료는 계약할 때 한 번 (brandFeeOf). 업계 사람은 받는다 (거절하지 않는다)
function wcoAdRoll(L, fame, fans, p0, tb, fit) {
  const reach = brandReachOf(fame);
  if (!reach || !U.chance(p0 + reach * 0.012)) return 0;
  const have = L.map(x => BRAND_BY[x[0]] && BRAND_BY[x[0]].cat), pool = BRANDS.filter(b => b.v <= reach && !have.includes(b.cat));
  if (!pool.length) return 0;
  const b = U.wpick(pool, x => Math.pow(fit(x.img) / 50, 2) * (1 + x.v * 0.3));
  L.push([b.id, U.pick([6, 12, 12, 24])]);
  return brandFeeOf(b, fans, fit(b.img), tb);
}
// 업계 모델 일감 (video.js 모델 달마다 · model_job과 같은 식): (0.25 + 급 × 0.04 + 소속 0.08) × 나이 → 들어온 일 셋 가운데 값이 가장 큰 일 (값은 잘 나오든 아니든 받는다)
//   급은 인기로 (인기 15마다 한 급 — 첫 어림, 내 모델 급 MODEL_TIERS와 같은 눈금 0~6)
function wcoModelJob(n, a) {
  const tier = U.clamp(Math.floor((n.pop || 0) / 15), 0, 6);
  if (!U.chance((0.25 + MODEL_POW[tier] * 0.04 + (n.ag ? 0.08 : 0)) * Math.max(0.2, 1 + modelAgeAdj(a) / 15))) return 0;
  const J = U.shuffle(MODEL_JOBS.filter(j => j.min <= tier)).slice(0, 3);
  return J.length ? Math.max(...J.map(j => Math.round(j.fee * (1 + MODEL_POW[tier] * 0.6) * U.fl(0.8, 1.2)) * 1e4)) : 0;
}
// 판권 기록 (작가 n.ip — [해, 제목, 작품 종류 (MKV.K 열쇠 · game)]): 드라마 · OTT · 영화는 한 갈래 (내 쪽 w.video와 같게), 애니 · 게임은 따로
function wcoIpG(k) { return k === 'anime' ? 'a' : k === 'game' ? 'g' : k === 'toon' ? 't' : k === 'trans' ? 'f' : 'v'; } // v397: toon 웹툰화 · trans 해외 번역 (policy.js pvRights)
function wcoIpHas(n, t, k) { const g = wcoIpG(k); return (n.ip || []).some(e => e[1] === t && wcoIpG(e[2]) === g); }
//   지금 팔 수 있는 작품 (연재작 · 대표작 넷 — MKS.keep)의 기록만 남긴다: 작품 다섯 × 갈래 다섯 (v397) = 스물다섯이라 남은 작품의 기록이 밀려나지 않는다 (Codex 검수: 12개까지만 두면 같은 갈래를 다시 팔 수 있었다)
function wcoIpAdd(n, y, t, k) { const on = new Set([t, n.ws && n.ws.n].concat((n.wd || []).map(e => e[1]))); n.ip = (n.ip || []).filter(e => on.has(e[1])).concat([[y, t, k]]).slice(-WCO_IP.keep); }
// 게임 판권 (webnovel.js wb_ip와 같은 식 — 제안 가운데 게임 몫, 넷 중 하나): 연재 중 독자 20만 이상이면 달마다 1.5% (CP 소속 × 1.3) · 완결작 0.4%. 값 WB_IP.게임 × √(최고 독자 / 20만)
function wcoGameIp(s, n, y) {
  pvRights(s, n, y); // v397
  const ws = n.ws;
  let w = null;
  if (ws && ws.rd >= WB_IP_MIN && !wcoIpHas(n, ws.n, 'game') && U.chance(0.015 * (n.ag ? 1.3 : 1) / 4)) w = [ws.n, ws.pk];
  else { const D = (n.wd || []).filter(e => e[2] >= WB_IP_MIN && !wcoIpHas(n, e[1], 'game')); if (D.length && U.chance(0.004 / 4)) { const e = U.pick(D); w = [e[1], e[2]]; } }
  if (!w) return;
  wcoIpAdd(n, y, w[0], 'game');
  const A = n.ag ? wcoMoneyAt(s, n.ag) : null;
  if (A && wcoSlot(A.k).kd === 'cp') wcoBook(A, Math.round(WB_IP.게임.base * Math.sqrt(w[1] / WB_IP_MIN) * U.fl(0.8, 1.2) / 1e6) * 1e6 * (n.cc || 0) / 100, `「${w[0]}」 게임 판권 몫`, 'ip');
}
// 원작 고르기 (market.js mktVPlan — 기획할 때): 그 종류의 몫 × 제작사 성향으로, 실제 업계 웹툰 · 웹소설 (연재작 · 완결작, 최고 독자 20만 이상 · 같은 갈래 판권을 아직 안 판 작품) 가운데 독자 수의 제곱근 무게로
//   제목은 원작대로, 장르는 연재작이면 원작대로 (드라마 · 영화는 webnovel.js WB_DRAMA_G — 내 제작사와 같게). 판권료는 완성 때 (wcoWorkCost), 기록은 지금 (같은 갈래를 두 번 팔지 않게)
//   v.src = [작가, 제목, 최고 독자, 그때 CP사, 계약 몫]
function wcoSrcPick(s, v, ck, fx) { // v397: fx 그 회사가 고정한 장르 — 그 장르가 되는 원작만
  if (!npcOn(s) || WCO_IP[v.k] == null) return;
  npcSeeded(s.w.id + ':vsrc:' + v.id, () => {
    if (!U.chance(Math.min(0.9, WCO_IP[v.k] * (ck ? wcoTdM(s, ck, 'ip') : 1)))) return;
    const L = [];
    for (const n of s.npc.L) {
      if (!WB[n.f]) continue;
      if (n.ws && n.ws.pk >= WB_IP_MIN && !wcoIpHas(n, n.ws.n, v.k)) L.push([n, n.ws.n, n.ws.g, n.ws.pk]);
      for (const e of n.wd || []) if (e[2] >= WB_IP_MIN && !wcoIpHas(n, e[1], v.k)) L.push([n, e[1], e[5] || null, e[2]]); // v397부터 완결작도 장르를 안다
    }
    if (fx) { const F = L.filter(x => x[2] && (v.k === 'anime' ? x[2] : WB_DRAMA_G[x[2]] || '로맨스') === fx); L.length = 0; L.push(...F); }
    if (!L.length) return;
    const [n, t, g, pk] = U.wpick(L, x => Math.sqrt(x[3]) * (x[0].ws && x[0].ws.n === x[1] || !pvV(x[0], 'ip') ? 1 : PV.wr.ip[pvV(x[0], 'ip') === 'v' ? 0 : 1])); // v397: CP사가 완결작 영상화를 영업하면 더 자주
    v.n = t;
    if (g) v.g = v.k === 'anime' ? g : WB_DRAMA_G[g] || '로맨스';
    v.src = [n.id, t, pk, n.ag || null, n.cc || 0];
    wcoIpAdd(n, calY(s), t, v.k);
  });
}
// 판권료 (studio.js coVRightsPrice · coARightsPrice와 같은 식 — 운은 평균): 각본료 자리를 대신한다
function wcoSrcPrice(v, K) { const pk = v.src[2] || WB_IP_MIN, q = 0.6 + (v.q || 50) / 100; return v.k === 'anime' ? Math.round(K.rights * Math.sqrt(pk / 1e5) * q / 1e5) * 1e5 : Math.round(K.script * 0.8 * Math.sqrt(pk / 1e5) * q / 1e6) * 1e6; }
// 원작 팬 (studio.js coARev의 srcF와 같게 — 애니 굿즈)
function wcoSrcF(v) { return v.src && v.src[2] ? 1 + U.clamp(Math.log10(v.src[2]) - 5, 0, 1) * 0.3 : 1; }
// MCN (company.js coMcnGoods0 · co_mevent와 같은 식):
//   굿즈 — 한 해 한 번, 구독자 5만 이상 크리에이터 모두 (한 명마다 제작비 · 판 개수 × 1만 5천 원 × 회사 몫, 마케터 곡선만큼 더). 남을 때만 만든다
//   개인 행사 — 마케터가 있으면 반년에 한 번, 5만 이상 위 여섯 가운데 차례로 한 명 (표 매출 − 대관 · 진행을 몫대로, 손해는 회사가)
function wcoMcnJobs(s, k, c, sl, X) {
  const B = (X.cr[sl.o.id] || []).filter(id => !milOn(s, id)) /* v461 */.map(id => [mktBSubs(s, id) || 0, s.w.P[id].yc[0] === 1, pvM(s.w.P[id], 'gd')]).filter(x => x[0] >= 5e4); // v397: 굿즈와 팬 행사 방침
  if (!B.length) return;
  const h = hashN(k), mk = 1 + 0.3 * wcoMkCv(s, k, c), gm = wcoRsM(s, k, 'gd'); // v388: 마케팅 팀 · v483: 굿즈 개발
  if ((s.t + h) % 12 === 0 && B.reduce((a, [b, vt, g]) => a + b * 0.004 * (vt ? 1.5 : 1) * mk * g * gm * MCN_GOODS_PER * mcnCutFor(b, sl.t), 0) > CO_MGOODS * B.length) {
    wcoPay(c, CO_MGOODS * B.length, true);
    wcoGet(c, B.reduce((a, [b, vt, g]) => a + Math.round(mcnGoodsUnits(b, vt) * mk * g) * MCN_GOODS_PER * gm * mcnCutFor(b, sl.t), 0), true, 'gd');
  }
  if ((s.t + h) % 6 === 3 && wcoTeam(s, c, 'mk').length) {
    const T = B.slice().sort((a, b) => b[0] - a[0]).slice(0, 6), [b, , g] = T[Math.floor((s.t + h) / 6) % T.length], r = mcnEventRoll(b, g);
    if (r.net > 0) wcoGet(c, r.net * mcnCutFor(b, sl.t), true, 'ev'); else wcoPay(c, -r.net, true);
  }
}
// 기수의 3D 제작비는 멤버 몫에서 먼저 돌려받는다 (company.js coSettle의 g.debt와 같게 — 음악 wcoSettle의 n.db와 같은 틀, Codex 검수): c.vd {기수: 남은 돈}
function wcoVtGet(c, g, inc, cut, bk) {
  const D = c.vd, d = (D && D[g]) || 0, rec = d > 0 ? Math.min(d, inc * (1 - cut)) : 0;
  if (rec > 0) { if (d - rec < 1) { delete D[g]; if (!Object.keys(D).length) delete c.vd; } else D[g] = Math.round(d - rec); }
  wcoGet(c, inc * cut + rec, true, bk);
}
// 버츄얼 기획사 (company.js coVActs · coVGoods0 · coVlRun과 같은 식 — 기수마다, 회사 몫 sl.o.cut):
//   3D 데뷔 — 구독자가 그 회사 크기의 3D 문턱 (vidol.js VI_3D)을 넘은 멤버 (한 명마다 3천만 원, 데뷔 방송 후원 구독자 × 200~400원).
//     처음 볼 때 이미 문턱을 넘은 멤버는 이미 3D가 있는 것으로 (돈 없이 — c.v3)
//   굿즈 — 반년에 한 번 (멤버마다 300만 원, 기수 구독자 × 300~600원 × 마케터 곡선). 남을 때만
//   3D 라이브 — 한 해 한 번, 멤버 모두 3D · 기수 구독자 30만 이상 · 마케터가 있을 때 (wcoVtLive)
function wcoVtJobs(s, k, c, sl) {
  const G = {}, cut = sl.o.cut || 0.5, h = hashN(k), mk = 1 + 0.3 * wcoMkCv(s, k, c), d3 = VI_3D[sl.t] || VI_3D[1], first = !c.v3, gm = wcoRsM(s, k, 'gd'); // v483: 굿즈 개발
  for (const r of vrL(s, sl.o)) if (r.st !== 2) (G[r.vg] = G[r.vg] || []).push([r, mktBSubs(s, r.id) || 0]);
  c.v3 = 1;
  //   활동 중인 멤버가 없는 기수의 남은 제작비는 돌려받을 길이 없다 (내 회사도 해체한 그룹의 남은 빚은 못 받는다) — 기록을 지운다
  if (c.vd) { for (const g in c.vd) if (!G[g]) delete c.vd[g]; if (!Object.keys(c.vd).length) delete c.vd; }
  for (const g in G) {
    const M = G[g], hg = h + hashN(g), sum = M.reduce((a, x) => a + x[1], 0);
    let inc = 0, n3 = 0;
    for (const [r, b] of M) if (!r.v3d && b >= d3) { r.v3d = 1; if (!first) { n3++; inc += b * U.fl(200, 400); } }
    if (n3) { wcoPay(c, CO_V3D.cost * n3, true); const D = c.vd = c.vd || {}; D[g] = (D[g] || 0) + CO_V3D.cost * n3; wcoVtGet(c, g, inc, cut, 'd3'); }
    if ((s.t + hg) % 6 === 0 && sum * 450 * mk * gm * cut > CO_VGOODS * M.length) { wcoPay(c, CO_VGOODS * M.length, true); wcoVtGet(c, g, sum * U.fl(300, 600) * mk * gm, cut, 'gd'); }
    if ((s.t + hg) % 12 === 5 && sum >= CO_VLIVE.min && wcoTeam(s, c, 'mk').length && M.every(x => x[0].v3d)) wcoVtLive(s, c, g, M, sum, cut, wcoRsA(s, k, 'l3'));
  }
}
//   꾸밈은 멤버들이 가장 잘하는 쪽 (coVlBest — 노래 · 춤 · 예능 레벨), 시청권은 운영 성향 (WCO_VLP). 프리미엄인데 무대가 아쉬우면 (55 아래) 수입이 줄어든다. 남을 것 같을 때만 연다
function wcoVtLive(s, c, g, M, sum, cut, up) { // v483: up 3D 라이브 연구의 점수
  const sc0 = Math.max(...Object.values(CO_VL_MIX).map(x => M.reduce((a, [r]) => a + mktVLv(s, r.id, 'vocal') * x.w[0] + mktVLv(s, r.id, 'dance') * x.w[1] + mktVLv(s, r.id, 'variety') * x.w[2], 0) / M.length)) + Math.log10(1 + sum) * 4 - 5 + (up || 0);
  const p = c.st < 0 ? 1 : WCO_VLP[c.td] || 1, pr = CO_VL_PRICE[p];
  if (sum * 1300 * (0.6 + U.clamp(sc0, 0, 100) / 100) * pr.inc * cut <= CO_VLIVE.cost) return;
  const sc = Math.round(U.clamp(sc0 + U.normal(0, 7), 0, 100)), flop = p === 2 && sc < 55;
  wcoPay(c, CO_VLIVE.cost, true);
  wcoVtGet(c, g, sum * U.fl(1000, 1600) * (0.6 + sc / 100) * pr.inc * (flop ? 0.8 : 1), cut, 'lv');
}
// 한 달 (wcoMonth — 회사 돈 다음): 광고 · 모델 일감 · 게임 판권 (사람마다) → MCN · 버츄얼 (회사마다)
function wcoJobsMonth(s, C) {
  const y = calY(s), X = wcoIdxC(s);
  npcSeeded(s.w.id + ':job:' + s.t, () => {
    //   업계 배우 · 예능인 · 성우 · 모델: 광고 · 모델 일감 (소속사가 계약 몫 n.cc만큼 — 출연료 몫과 같게). 웹툰 · 웹소설 작가: 게임 판권
    if (npcOn(s)) for (const n of s.npc.L) {
      wcoAdTick(n);
      if (WB[n.f]) { wcoGameIp(s, n, y); continue; }
      if (NPC_AGK[n.f] !== 'actor' || n.ph === 'rest' || !(y - n.by >= 14)) continue;
      const r = mktBNpcR(s, n), pop = n.pop || 0, A = n.ag ? wcoMoneyAt(s, n.ag) : null, ok = !!A && wcoSlot(A.k).kd === 'actor', L = n.ad || [];
      const fee = wcoAdRoll(L, pop, fansOfFame(pop), 0.02 + (n.f === 'model' ? 0.03 : 0), 0, img => wcoFit(s, r, pop, img));
      if (L.length) n.ad = L;
      if (fee && ok) wcoBook(A, fee * (n.cc || 0) / 100, '소속 인물 광고 몫', 'ad');
      if (n.f === 'model') { const v = wcoModelJob(n, y - n.by); if (v && ok) wcoBook(A, v * (n.cc || 0) / 100, '소속 모델 일감 몫', 'md'); }
    }
    //   한국 크리에이터 (구독자를 팬으로 — 인지도 눈금 FAME_PTS): MCN 소속이면 MCN 크기만큼 확률 (× 0.01) · 단가 (× 0.1)가 오르고, MCN이 계약 몫 (mcnCutFor)만큼
    for (const id of s.w.yc || []) {
      const r = s.w.P[id];
      if (!r || !r.yc) continue;
      wcoAdTick(r);
      //   나 · 내 회사와 계약한 크리에이터는 내 쪽이 맡는다 (광고는 brand_offer · 내 MCN 광고 영업 수수료 — coMcnPool · mktBYear와 같게 뺀다)
      const x = s.people[id];
      if (id === s.me || (x && (x.co || x.coT || (x.yt && x.yt.mcn === 'me')))) continue;
      if (r.st === 2 || (typeof mktBMk === 'function' && mktBMk(r) !== 'kr') || !(y - r.by >= 14) || milOn(s, id, r) /* v461 */) continue;
      const b = mktBSubs(s, id) || 0, ag = r.yc[4] && AG[r.yc[4]], tier = ag ? ag.tier || 0 : 0, f = fameOfFans(b), L = r.ad || [];
      const fee = wcoAdRoll(L, f, b, (0.02 + tier * 0.01) * (ag ? pvM(r, 'ad') : 1), tier * 0.1, img => wcoFit(s, r, f, img));
      if (L.length) r.ad = L;
      const A = fee && ag ? wcoMoneyAt(s, ag.n) : null;
      if (A && wcoSlot(A.k).kd === 'mcn') wcoBook(A, fee * mcnCutFor(b, tier), '소속 크리에이터 광고 몫', 'ad');
    }
    for (const k in C) {
      const sl = wcoSlot(k), c = C[k];
      if (!sl || !wcoMoneyOK(sl) || wcoMine(s, k) || c.m == null || c.nw) continue;
      if (sl.kd === 'mcn') wcoMcnJobs(s, k, c, sl, X);
      else if (sl.kd === 'vtuber' && typeof vrL === 'function') wcoVtJobs(s, k, c, sl);
    }
  });
}
// ── 한 달 (wcoMonth 끝): 1월 — 지난해 결산 (법인세를 정한다) · 3월 — 법인세 · 배당. 그다음 달마다 수입 · 고정비 · 이자 ──
function wcoMoneyMonth(s, C) {
  const X = wcoIdxC(s, true), mo = calM(s), VF = {};
  //   예능 고정 출연료 (배우 · 모델 소속사 몫): 업계 예능의 고정 (s.w.mk.E)
  for (const e of (s.w.mk && s.w.mk.E) || []) for (const id of e.c || []) { const n = X.id[id]; if (n && n.ag) VF[n.ag] = (VF[n.ag] || 0) + WCO_FIN.fee[U.clamp(Math.floor((n.pop || 0) / WCO_FIN.fp), 0, 6)] * 1e4 * (n.cc || 0) / 100; }
  for (const k in C) {
    const sl = wcoSlot(k), c = C[k];
    if (!wcoMoneyOK(sl) || wcoMine(s, k)) continue;
    const nw = c.m == null;
    if (nw) wcoSeed(s, k, c, X);
    const fx = wcoFixed(s, k, X), dm = wcoDorm(s, sl, calY(s), X);
    if (!c.sh) wcoShNew(s, k, c); // v489: 주주 (shares.js)
    if (mo === 2 && !nw) { wcoFinMar(c, sl, fx); wcoDivPay(s, k, c); }
    const N = X.n[sl.n] || [];
    if (sl.kd === 'music') { for (const n of N) if (NPC_FANM[n.f] && n.ph !== 'rest') wcoSettle(c, n, wcoSide(n) * (cpOff(s, n) === 'so' ? CBP.off.so : 1) * (1 + (wcoRsM(s, k, 'sg') - 1) / 2) /* v483: 무대 기술 — 행사 · 광고 · 콘서트의 절반에 */, 'sd'); } // v396: 쉬는 반기의 개인활동
    //   버츄얼: 기수 명단 (회사 몫 sl.o.cut) + 소속 업계 버튜버 (npc.js — 계약 몫 n.cc. 조언자 검토: 명단에 없어 빠졌다)
    else if (sl.kd === 'vtuber') {
      const vi = b => (b >= 1000 ? b * VT_INC : 0) + b * 60;
      if (typeof vrL === 'function') for (const r of vrL(s, sl.o)) if (r.st !== 2) wcoVtGet(c, r.vg, vi(mktBSubs(s, r.id) || 0) * (vuOff(s, vuRecOf(s, r)) === 'so' ? CBP.off.so : 1), sl.o.cut || 0.5, 'bc'); // v352: 기수의 3D 제작비를 먼저 돌려받는다
      for (const n of N) if (n.f === 'vtuber' && n.ph !== 'rest') for (const id of n.pi || []) wcoGet(c, vi(mktBSubs(s, id) || 0) * (n.cc || 0) / 100, true, 'bc');
    }
    else if (sl.kd === 'mcn') {
      let sum = 0;
      for (const id of X.cr[sl.o.id] || []) { const b = mktBSubs(s, id) || 0, vt = s.w.P[id].yc[0] === 1; sum += b * pvM(s.w.P[id], 'ad'); if (b >= 1000) wcoGet(c, (vt ? b * VT_INC : b * 2 * 2 * YT_INC) * mcnCutFor(b, sl.t), true, 'cr'); }
      if (sum > 0) wcoGet(c, sum * CO_MADS * (1 + WCO_FIN.mk * wcoMkCv(s, k, c)) * wcoRsM(s, k, 'ad') /* v483 */, true, 'am');
    }
    else if (sl.kd === 'actor') wcoGet(c, VF[sl.n] || 0, true, 'vf');
    if (!dm) wcoPay(c, fx, true);
    //   v351: 장기 성장형의 정기 교육 (내 회사 '기본'과 같은 값 — 한 명마다: 대표 · 직원 · 트레이너)
    if (!dm && wcoEduM(s, k) > 1) wcoPay(c, CO_EDU_PROG[1][1] * wcoEduN(s, k, c, sl), true);
    if (c.m > 0) wcoGet(c, c.m * econDepRate(s) / 12, false);
    //   v353: 빚 이자는 빚 모두에 (예전엔 한도까지만 — 파산이 없던 때의 임시 장치). 크기 구성 때문에 못 줄거나 못 닫는 회사 (c.pf — wcoEvalYear)만 한도까지
    else if (c.m < 0) wcoPay(c, (c.pf ? Math.min(-c.m, wcoLim(sl)) : -c.m) * econLoanRate(s) / 12, false);
  }
}
// v353: 버츄얼 기획사가 첫 기수를 내기 전 (새 게임에서 내가 어릴 때 — 업계 기수 셈 vrCo가 아직 0 · 새로 세운 해)이고 소속 업계 버튜버도 없으면 준비 중:
//   고정비 · 교육비를 내지 않고 1월 평가에서도 뺀다 (텅 빈 채 빚만 쌓여 파산 · 빈 회사로 몇 번씩 문을 닫았다)
function wcoDorm(s, sl, y, X) {
  if (sl.kd !== 'vtuber' || !s.w.vc || !s.w.vc[sl.o.id] || typeof vrGen !== 'function') return false;
  return vrGen(s, sl.o, y) < 1 && !(X.n[sl.n] || []).some(n => n.f === 'vtuber');
}
// v351: 정기 교육을 받는 사람 수 (대표 · 직원 자리 · 음악 기획사 트레이너)
function wcoEduN(s, k, c, sl) {
  let n = WCO_SEATS.filter(x => c[x] && wcoAlive(s, c[x])).length + Object.values(WCO_TX).reduce((a, x) => a + (c[x] || []).filter(id => id && wcoAlive(s, id)).length, 0) + wcoXIds(s, k, c).length + warIds(s, k).length; // v388: 팀원 · 버츄얼 기획사 트레이너도 · v389: A&R 팀 · 자리 없는 직원도 (wcoFixed에는 v388부터 있었다 — 장기 성장형의 교육비)
  const M = trKd(sl.kd) && s.tp && s.tp.at && s.tp.at[sl.o.id];
  if (M && typeof tpTrIds === 'function') for (const tk of Object.keys(M)) n += tpTrIds(M, tk).length;
  return n;
}
// 새해 첫 달 (game.js — 달이 바뀐 바로 뒤, 그달 작품 · 컴백보다 먼저. Codex 검수: 달마다 돈 끝에서 하면 1월 정산이 지난해로 들어갔다)
function wcoNewYear(s) {
  const C = wcoOn(s) && s.w.C;
  if (!C) return;
  for (const k in C) { const c = C[k]; if (c.m != null && !c.nw && wcoMoneyOK(wcoSlot(k)) && !wcoMine(s, k)) { wcoFinYear(c); if (k.startsWith('ag:') && edKd(s, k)) c.en = edWBud(s, k, c.nz != null ? c.nz : c.ly); /* v498 (edteam.js) */ } }
  //   v353: 예전 저장 — 배우 · CP · MCN은 예전 고정비 (대표 월급 · 사옥 · 직원 월급)로 빚이 쌓였다. 빚인 회사는 한 번 자본금을 다시 정한다 (안 하면 첫 1월에 세 분야가 한꺼번에 무너진다 — 조언자)
  if (!s.w.e353) {
    s.w.e353 = 1;
    const X = wcoIdxC(s);
    for (const k in C) { const sl = wcoSlot(k), c = C[k]; if (sl && WCO_OFK[sl.kd] && c.m != null && c.m < 0 && !c.nw && !wcoMine(s, k)) wcoSeed(s, k, c, X); }
  }
  wcoEvalYear(s); // v353
  wcoJudge(s);
}
// v351: 1월 (지난해 장부를 닫은 뒤) 올해 기조 c.st (긴축 −1 · 확장 1 · 평상이면 칸 없음 — 카드 운영 성향 줄에 보인다)
//   돈이 맞게 도는 분야만 (한국 음악 기획사 · 영상 제작사 — 늘 적자인 분야는 v352 일감 뒤에). 같은 분야 안 순위 (지난해 영업 손익 ÷ 고정비)로:
//   아래 q (넷째)이고 적자이거나 연속 적자 2년 이상 → 긴축할 때, 위 q이고 흑자 · 연속 적자 없음 → 확장할 때. 대표가 그때를 알아채는 몫 = p0 + p1 × 대표 사업 곡선 (빈자리 pv)
//   성향마다 (pin 긴축 · ex 확장 배수). 긴축은 새로 뽑기 · 대작 맡기 · 영화 홍보 · 정기 교육만 줄이고 있는 사람은 내보내지 않는다 (WCO_STM). 모두 첫 어림 — 14-11에서 맞춤
//   v353: 일곱 분야 모두 (배우 · CP · MCN · 버츄얼 · 애니 — 고정비를 현실에 맞게 고친 뒤). 긴축할 때 = 분야 아래 q이고 적자 · 또는 연속 적자 2년 이상이고 돈이 고정비 한 해 치 밑 (넉넉하면 작품 공백 같은 일시 적자로 긴축하지 않는다) · 확장할 때 = 돈도 한 해 치 넘게
const WCO_JG = { kd: ['music', 'prod', 'actor', 'cp', 'mcn', 'vtuber', 'ani', 'sf'], q: 0.25, fy: 12, p0: 0.25, p1: 0.7, pv: 0.15, pin: { sf: 1.3, lo: 1.2, ag: 0.7 }, ex: { ag: 1.25, td: 1.25, st: 1.25, sf: 0.55, lo: 0.55 } };
function wcoJudge(s) {
  const C = s.w.C, y = calY(s), X = wcoIdxC(s);
  npcSeeded(s.w.id + ':wcoj:' + y, () => {
    for (const kd of WCO_JG.kd) {
      const L = [];
      for (const k in C) {
        const sl = wcoSlot(k), c = C[k];
        if (!sl || sl.kd !== kd || !wcoMoneyOK(sl) || wcoMine(s, k)) continue;
        if (c.m == null || c.nw || c.ly == null) { delete c.st; continue; }
        const fx = Math.max(1, wcoFixed(s, k, X));
        L.push([k, c, c.ly / fx, fx]);
      }
      L.sort((a, b) => a[2] - b[2]);
      const n = L.length, q = Math.max(1, Math.round(n * WCO_JG.q));
      L.forEach(([k, c, , fx], i) => {
        const pJ = c.ceo && wcoAlive(s, c.ceo) ? U.clamp(WCO_JG.p0 + WCO_JG.p1 * wcoBizC(s, k), 0.15, 0.95) : WCO_JG.pv;
        const pin = (i < q && c.ly < 0) || (c.dl >= 2 && c.m < fx * WCO_JG.fy), ex = !pin && i >= n - q && c.ly > 0 && !c.dl && c.m >= fx * WCO_JG.fy;
        let st = 0;
        if (pin && U.chance(Math.min(0.98, pJ * (WCO_JG.pin[c.td] || 1)))) st = -1;
        else if (ex && U.chance(Math.min(0.98, pJ * (WCO_JG.ex[c.td] || 1)))) st = 1;
        if (st) c.st = st; else delete c.st;
      });
    }
  });
  WCO_TDC = null;
}
// ── v353 (14-7): 해마다 평가 — 커짐 · 줄어듦 · 파산 · 빈 회사 폐업 · 문 닫은 자리에 세계 사람이 새 회사 ──
// 사용자 (2026-12-14): "돈 때문에 망하는 건 당연히 넣어야 됨(파산)" · 다섯 질문 모두 추천대로 (기획-v353.md — 회사 수는 그대로. 늘고 주는 것 · 망하지 않아도 생기는 회사는 v354)
//   1월 (지난해 장부를 닫은 뒤 · 기조 앞 — wcoNewYear): 돈이 붙는 일곱 분야를 분야 안에서 견준다 (내가 맡은 회사 · 아직 첫 장부가 없는 회사는 빼고)
//   정해진 난수 (npcSeeded) 안에서 판정만: 크기는 바로 바꾸고 (wcoTierSet), 문 닫음은 s.w.cq에 넣어 그달부터 game.js coBust 자리에서 (실직 창 · 소식 · 새 회사 — wcoFoundPick)
//   파산: 빚이 한도 (wcoLim)를 넘고 지난해 적자 — 소형은 dl년 연속 적자 (영상 · 애니 제작사는 만드는 작품이 없을 때), 중형 · 대형은 먼저 한 단계 줄고 한 해 기회 (c.br) — 그 뒤에도 그러면
//   빈 회사: 소형 · 세운 지 3년 넘음 · 소속 (제작사는 최근 3년 작품 · 만드는 작품)이 em년 내내 없음
//   줄어듦 · 커짐: 크기에 맞춘 값 (손익 ÷ 고정비 · 평판 − 그 크기 기준 — 같은 크기 회사가 한두 곳뿐이라. 조언자)의 분야 안 순위 + 확률 × 성향 (WCO_EV) × 대표 사업 곡선
//   크기 구성: 분야 (시장)마다 처음에 있던 크기는 한 곳 넘게 남는다 (wcoTierOK) · 한국 대형 음악 기획사의 세 명가는 한 곳씩 (v227). 그래서 못 줄거나 못 닫는 회사는 빚 이자를 한도까지만 (c.pf)
//   q 순위 몫 (아래 · 위) · qr 평판 아래 몫 · pu 커질 확률 (소→중 · 중→대) · pd 줄 확률 (중→소 · 대→중) · rmin 커질 때 평판 바닥 · rlow 줄 때 평판 문턱 · big 대형 몫 상한
//   age 줄어듦 · 커짐에 필요한 나이 · cd 크기가 바뀐 뒤 쉬는 해 · buf 커질 때 자본금 (다음 크기 고정비 몇 달치) · dl 파산 연속 적자 (그 밖 · 제작사) · em 빈 해 (반 확률 · 반드시) · dbt 빚이 한도의 몇 배면 줄어듦
//   sub 커질 때 실체 (지금 크기에서 — 음악 활동 팀 · 버츄얼 기수 + 업계 버튜버 · MCN 크리에이터 · 배우 · CP 소속 · 제작사 최근 3년 작품). 모두 첫 어림 — 14-11에서 맞춤
const WCO_EV = {
  up: { ag: 1.45, td: 1.25, st: 1.2, tr: 1.05, lg: 1.1, ql: 0.95, sf: 0.75, lo: 0.65 }, dn: { ag: 1.15, td: 1.2, st: 1.1, tr: 0.9, lg: 0.8, ql: 0.85, sf: 0.75, lo: 0.8 }, cl: { lo: 1.2, sf: 0.8 },
  q: 0.35, qr: 0.3, pu: [0, 0.18, 0.08], pd: [0, 0, 0.25, 0.15], rmin: [0, 30, 60], rlow: [0, 0, 32, 62], big: 0.4,
  mx: 4, age: [2, 3], cd: 3, buf: 18, dl: [2, 3], em: [3, 4], emP: 0.5, dbt: 0.6,
  sub: { music: [0, 1, 3], vtuber: [0, 4, 8], mcn: [0, 4, 8], actor: [0, 5, 10], cp: [0, 3, 6], prod: [0, 2, 3], ani: [0, 2, 3], sf: [0, 8, 14] /* v406: 지난 한 해 성사 */ },
};
// 빚 한도: 크기마다 (WCO_FIN.debt), 영상 · 애니 제작사는 그 크기 작품 한 편 제작비 이상 (조언자: 한 편이 실패한 운만으로 망하지 않게 — wcoBuf와 같은 생각)
function wcoLim(sl) { return Math.max(WCO_FIN.debt[sl.t], sl.kd === 'prod' ? V_KIND.drama.bud[sl.t] : sl.kd === 'ani' ? A_KIND.tv.bud[sl.t] : 0); }
function wcoPA(sl) { return sl.kd === 'prod' || sl.kd === 'ani'; }
// 만드는 작품 (아직 공개 전 — wcoActLine과 같게)
function wcoMaking(s, sl) { return ((s.w.mk && s.w.mk.V) || []).some(v => !v.o && v.cn === sl.n && v.sk == null); }
// 실체 [수, 텅 빔]: 음악 활동 팀 (+ 연습생 여섯 명마다 한 팀 — 텅 빔은 팀 · 연습생 모두 없을 때) · 버츄얼 기수 명단 + 소속 업계 버튜버 · MCN 크리에이터 · 배우 · CP 소속 · 제작사 최근 3년 작품
function wcoBody(s, sl, c, X, y, k) {
  const N = X.n[sl.n] || [];
  let n, empty;
  if (sl.kd === 'music') { const tm = N.filter(n => NPC_FANM[n.f]).length, tc = X.tc[sl.o.id] || 0; n = tm + Math.floor(tc / 6); empty = !tm && !tc; }
  else {
    n = sl.kd === 'vtuber' ? (typeof vrL === 'function' ? vrL(s, sl.o).filter(r => r.st !== 2).length : 0) + N.filter(x => x.f === 'vtuber').length
      : sl.kd === 'mcn' ? (X.cr[sl.o.id] || []).length : wcoPA(sl) ? (c.wk || []).filter(e => y - e[0] <= 2).length : sl.kd === 'sf' ? (c.dn || {})[y - 1] || 0 /* v406: 지난 한 해 성사 */ : N.length;
    empty = !n;
  }
  if (empty && k && wcoMeIn(s, k)) return [Math.max(n, 1), false]; // Codex 검수: 내가 소속이면 빈 회사가 아니다 (실체 셈은 그대로 — 조언자)
  return [n, empty];
}
// 내가 이 회사에 소속돼 있나 (game.js coClose1의 CO_AFF와 같게 — 연습생 · 데뷔 · 계약 직원 · 크리에이터 등)
function wcoMeIn(s, k) {
  if (typeof CAREER_IDS === 'undefined' || !s.tracks) return false;
  const [pf, ix] = k.split(':'), sl = wcoSlot(k), id = pf === 'ag' ? ix : null, c = { id, key: id || `${pf}.${ix}`, n: sl.n, p: pf };
  return CAREER_IDS.some(j => CO_AFF[j] && trackOn(s, j) && CO_AFF[j](s.tracks[j], c));
}
// 크기 구성 (분야 · 시장마다): n 크기마다 수 · b 처음에 있던 크기 · all 모두 · con 대형의 특징마다 수
function wcoTierCnt(s) {
//   v354: 빈 자리는 세지 않는다 (off — 빈 자리 열쇠는 G.off에). 처음에 있던 크기 (b)는 예비 자리를 빼고
  const DD = coDefaults(), D = DD.tv, M = {};
  for (const k in D) {
    const sl = wcoSlot(k);
    if (!sl || !wcoMoneyOK(sl)) continue;
    const g = sl.kd + ':' + sl.mk, G = M[g] = M[g] || { n: [0, 0, 0, 0], b: {}, all: 0, con: {}, off: [], base: 0 };
    if (!DD.res[k]) { G.b[D[k].tier] = 1; G.base++; }
    if (sl.o.off) { G.off.push(k); continue; }
    G.n[sl.t]++; G.all++;
    if (sl.t === 3 && sl.o.con) G.con[sl.o.con] = (G.con[sl.o.con] || 0) + 1;
  }
  return M;
}
// 그 크기를 떠나도 되나 (처음에 있던 크기가 한 곳만 남지 않게 · 한국 대형 음악 기획사의 명가)
function wcoTierOK(M, sl, t) {
  const G = M[sl.kd + ':' + sl.mk];
  if (!G) return true;
  if (G.b[t] && G.n[t] <= 1) return false;
  return !(t === 3 && sl.kd === 'music' && sl.mk === 'kr' && /명가/.test(sl.o.con || '') && (G.con[sl.o.con] || 0) <= 1);
}
function wcoTierMv(M, sl, t, nt) {
  const G = M[sl.kd + ':' + sl.mk];
  if (!G) return;
  G.n[t]--; G.n[nt]++;
  if (sl.o.con && t === 3) G.con[sl.o.con]--;
  if (sl.o.con && nt === 3) G.con[sl.o.con] = (G.con[sl.o.con] || 0) + 1;
}
// 크기를 바꾼다: 저장 (s.coMod — 이름 · 특징과 함께), 크기에 따라 바뀌는 값 (game.js coTierApply), 음악 기획력 ±12, 버츄얼 기수 빠르기 (기수 번호가 튀지 않게), 카드 '최근 행보' (c.tm) · 쉬는 해 (c.t0)
const WCO_TRK_T = ['idol', 'band', 'solo', 'producer', 'anr', 'trainer', 'acttrainer', 'headhunter']; // 계약할 때 회사 크기 (ag.tier)를 담는 내 일
function wcoTierSet(s, k, nt, M, T) {
  const sl = wcoSlot(k), c = s.w.C[k], t = sl.t, y = calY(s), o = sl.o, CM = s.coMod = s.coMod || {}, m = CM[k] = Object.assign({}, CM[k], { tier: nt });
  if (o.plan != null && CO_PLAN[nt]) m.plan = U.clamp(o.plan + (nt > t ? 12 : -12), CO_PLAN[nt][0], CO_PLAN[nt][1]);
  if (M) wcoTierMv(M, sl, t, nt);
  coTierApply(k, o, nt);
  if (m.plan != null) o.plan = m.plan;
  //   버츄얼 기수 빠르기: 지금 기수 · 다음 기수까지 남은 만큼 그대로 두고 빠르기만 바꾼다 (기준 해를 옮김 — 예전엔 내림이 두 번 들어가 첫 기수 전의 회사는 몇 해씩 늦어졌다)
  const W = sl.kd === 'vtuber' && s.w.vc && s.w.vc[o.id];
  if (W) { const p = W.g0 + (y - W.y0) * W.r; W.r = vrRate(nt); W.g0 = 0; W.y0 = y - (p + 1e-6) / W.r; }
  c.tm = [y, nt > t ? 1 : -1]; c.t0 = y;
  //   v354 (봇이 찾음) → v388: 줄어든 회사는 새 크기 한도까지 위에서부터 내보냈다 (wcoStTrim) → v389: 없앰 — 한도가 없다. 일이 줄면 너무 널널한 팀이 한 명씩 (wcoStLoose)
  if (nt < t && warOn(wcoSlot(k)) && !wcoMine(s, k)) warTrim(s, k, y); // v382: A&R 팀도 크기에 맞게
  wcoHdTrim(s, k, y); // v393: 본부 · 본부장도
  //   Codex 검수: 내가 소속된 일 (연습생 · 가수 · 직원)의 회사 크기도 함께 (계약 몫 · 기간은 그대로). 회사 크기를 담는 일만 (배우 · 모델의 tier는 내 등급 — 조언자)
  { const m = s.tracks && s.tracks.marketer; if (m && m.agT != null && m.st === 'active' && ldKey(s, 'marketer') === k) m.agT = nt; } // v391: 마케터의 회사 크기도 (예전엔 그대로라 월급 기준이 옛 크기에 묶였다)
  if (k.startsWith('ag:')) for (const j of WCO_TRK_T) { const tr = s.tracks && s.tracks[j]; if (tr && tr.ag === o.id && tr.tier != null) tr.tier = nt; }
  if (T) T.push([k, t, nt]);
  WCO_TDC = null;
}
function wcoEvalYear(s) {
  const C = s.w.C, y = calY(s), X = wcoIdxC(s), M = wcoMPend(s, wcoTierCnt(s)), Q = s.w.cq = s.w.cq || [], T = [];
  npcSeeded(s.w.id + ':wcoev:' + y, () => {
    const G = {};
    for (const k in C) {
      const sl = wcoSlot(k), c = C[k];
      if (!sl || !wcoMoneyOK(sl)) continue;
      if (c.tm && y - c.tm[0] > 2) delete c.tm;
      if (c.t0 && y - c.t0 >= WCO_EV.cd) delete c.t0;
      if (wcoMine(s, k) || c.m == null || c.nw || c.ly == null || Q.some(q => q[0] === k) || wcoDorm(s, sl, y, X)) continue;
      const fx = Math.max(1, wcoFixed(s, k, X));
      (G[sl.kd] = G[sl.kd] || []).push({ k, sl, c, fx, pr: c.ly / fx, rr: c.r - WCO.r0[sl.t] });
    }
    for (const kd in G) {
      const L = G[kd], n = L.length;
      for (const f of ['pr', 'rr']) L.slice().sort((a, b) => a[f] - b[f]).forEach((o, i) => { o[f + 'R'] = n > 1 ? i / (n - 1) : 0.5; });
      for (const o of L) { const P = L.filter(z => z.sl.t <= o.sl.t); o.puR = P.length > 1 ? (P.filter(z => z.pr < o.pr).length + 0.5 * (P.filter(z => z.pr === o.pr).length - 1)) / (P.length - 1) : 1; } // v495: 자기보다 크지 않은 회사들 사이의 벌이 순위 (커질 때)
      for (const o of U.shuffle(L.slice())) wcoEval1(s, o, y, X, M, Q, T);
    }
    wcoOpenEval(s, y, M); // v354: 새 회사 (아래 한도 채우기 · 그냥 생기는 회사)
  });
  WCO_TDC = null;
  for (const [k, t, nt] of T) if (typeof coTierNews === 'function') coTierNews(s, k, t, nt);
}
// v357: 1월 평가 판정 (wcoEvalJ) — 세계 회사 (아래 wcoEval1)와 내 회사 (company.js coEvalYear)가 같은 규칙. 무엇을 할지만 돌려준다 (난수를 쓰는 차례는 예전 wcoEval1과 같다)
//   (이름: wcoJudge는 1월 긴축 · 확장 기조 — Codex 검수: 같은 이름이라 덮어써 기조가 사라졌다)
//   'bk' 파산 · 'cut' 한 단계 줄고 1년 기회 (br) · 'pf' 크기 구성 때문에 못 줄어 버팀 · 'em' 빈 회사 문 닫음 · 'down' 줄어듦 · 'up' 커짐 · '' 그대로
//   x: t 크기 · pa 제작사 · over 빚이 한도를 넘음 · mk 만드는 작품 · ly 지난해 영업 손익 · dl 연속 적자 해 · br 기회를 받았나 · em 빈 해 (null이면 빈 회사 닫기를 보지 않는다) · old 세운 지 몇 해
//      t0 크기가 바뀐 지 얼마 안 됨 · prR · rrR 같은 분야 안 손익 · 평판 순위 (0~1) · puR 자기보다 크지 않은 회사들 사이의 손익 순위 (v495 — 커질 때) · r 평판 · m 자본금 · lim 빚 한도 · nb 실체 수 · kd 분야 · td 운영 성향 · biz 대표 사업 곡선 (대표가 없으면 null)
//      need() 커지는 데 드는 돈 · ok(t) 그 크기를 떠나도 되나 · big() 대형 몫이 남았나
// v495: 모인 돈 ÷ 필요한 돈 → 커질 확률의 배수 (딱 필요한 만큼이면 1배, 다섯 배면 1 + mx배 — 갈수록 가파르게). 세계 회사 · 내 회사가 같은 식
function wcoUpM(r) { const v = U.clamp((r - 1) / 4, 0, 1); return 1 + WCO_EV.mx * v * v; }
function wcoEvalJ(x) {
  const E = WCO_EV, t = x.t;
  //   파산 (빚이 한도를 넘고 지난해 적자 — 만드는 작품이 있는 제작사는 다음 해에)
  if (x.over && x.ly < 0) {
    if (x.mk && (t === 1 || !x.df)) return ''; // v498: 중형 · 대형 제작사는 한 해만 미룬다 (늘 무언가를 만들고 있어 영영 미루던 것)
    if (x.br || (t === 1 && x.dl >= E.dl[x.pa ? 1 : 0])) return 'bk';
    return t >= 2 ? (x.ok(t) ? 'cut' : 'pf') : '';
  }
  //   빈 회사 (소형)
  if (x.em != null && t === 1 && x.old >= 3 && x.em >= E.em[0] && (x.em >= E.em[1] || U.chance(E.emP * (E.cl[x.td] || 1)))) return 'em';
  if (x.t0) return '';
  //   줄어듦
  if (t >= 2 && x.old >= E.age[0]) {
    const bad = (x.dl >= E.dl[x.pa ? 1 : 0] + 1 && x.prR < E.q) || (-x.m >= x.lim * E.dbt && x.dl >= 2) || (x.rrR < E.qr && x.r < E.rlow[t] && (x.ly < 0 || x.prR < 0.5 || (x.em || 0) >= 2));
    if (bad) return U.chance(E.pd[t] * (x.dl >= 4 ? 1.5 : 1) * (E.dn[x.td] || 1) * (x.biz == null ? 1.3 : 1.25 - 0.5 * x.biz)) && x.ok(t) ? 'down' : '';
  }
  //   커짐
  if (t <= 2 && x.old >= E.age[1] && x.ly > 0 && !x.dl && x.puR >= 1 - E.q && x.rrR >= 1 - E.q && x.r >= E.rmin[t] && x.nb >= E.sub[x.kd][t]) {
    const nd = x.need(); if (x.m >= nd && x.big() && x.ok(t) && U.chance(Math.min(0.95, E.pu[t] * (E.up[x.td] || 1) * (x.biz == null ? 0.5 : 0.6 + 0.8 * x.biz) * wcoUpM(x.m / Math.max(1, nd))))) return 'up';
  }
  return '';
}
// v498: 회생 절차 — 빚이 한도를 넘은 채 두 해가 지났는데 크기 구성 때문에 줄지도 닫지도 못하는 중형 · 대형 (wcoTierOK): 남은 빚은 사라지고 (주식회사 — 내 회사의 파산과 같은 규칙),
//   예전 주주의 주식도 없어진다 (회장도 물러난다). 지금 대표가 새 주인 (shares.js wcoShNew). 회사 · 직원 · 소속은 그대로
function wcoRehab(s, k, c, sl, y) {
  const me1 = shN(c, s.me) > 0 || (c.sh || []).some(e => kidOwnId(s, e[0])), w = s.w.wo && s.w.wo[sl.n], x = w && s.people[w];
  if (x) { wPosEnd(s, x); if (x.alive !== false && x.job === `${sl.n} 회장`) x.job = `전 ${sl.n} 회장`; } if (w && s.w.wo[sl.n] === w) delete s.w.wo[sl.n];
  for (const f of ['sh', 'tp', 'pf', 'pn', 'br']) delete c[f];
  c.m = 0; c.dl = 0; c.rh = y; WSH_H = null;
  if (me1 || everWorked(s)) addLog(s, `「${sl.n}」${jo(sl.n, '이가')} 회생 절차를 마쳤다. 남은 빚과 예전 주주의 주식이 없어졌다.${me1 ? ' 우리 가족의 주식도 없어졌다.' : ''}`, me1 ? 'career' : 'news');
}
function wcoEval1(s, o, y, X, M, Q, T) {
  const { k, sl, c } = o, E = WCO_EV, t = sl.t, pa = wcoPA(sl), lim = wcoLim(sl), over = -c.m > lim, mk = pa && wcoMaking(s, sl), [nb, empty] = wcoBody(s, sl, c, X, y, k), old = y - c.y0;
  if (empty && !mk && old >= 1) c.em = (c.em || 0) + 1; else delete c.em; // 세운 해는 세지 않는다 (첫 소속 · 첫 기수를 기다린다)
  delete c.pf;
  if (c.br && (!over || c.ly > 0)) delete c.br;
  const G = M[sl.kd + ':' + sl.mk], r = wcoEvalJ({ t, pa, over, mk, ly: c.ly, dl: c.dl, br: c.br, em: c.em, df: c.df, old, t0: c.t0, prR: o.prR, puR: o.puR, rrR: o.rrR, r: c.r, m: c.m, lim, nb, kd: sl.kd, td: c.td,
    biz: c.ceo && wcoAlive(s, c.ceo) ? wcoBizC(s, k) : null, ok: tt => wcoTierOK(M, sl, tt), big: () => t < 2 || !G || G.n[3] + 1 <= Math.ceil(G.all * E.big),
    need: () => Math.max(E.buf * wcoFixed(s, k, X, t + 1), sl.kd === 'prod' ? V_KIND.drama.bud[t + 1] : sl.kd === 'ani' ? A_KIND.tv.bud[t + 1] : 0) });
  if (over && mk && c.ly < 0 && !c.df) c.df = 1; else delete c.df;
  if (r === 'bk' || r === 'em') wcoQPush(M, Q, k, sl, t, r, y);
  else if (r === 'cut') { wcoTierSet(s, k, t - 1, M, T); c.br = y; }
  else if (r === 'pf') c.pf = 1;
  else if (r === 'down' || r === 'up') wcoTierSet(s, k, t + (r === 'up' ? 1 : -1), M, T);
  if (over && t >= 2 && (r === '' || r === 'pf') && !wcoTierOK(M, sl, t)) { c.pn = (c.pn || 0) + 1; if (c.pn >= 2) wcoRehab(s, k, c, sl, y); } else delete c.pn; // v498 (작품을 만드는 중이어도 — 제작사는 거의 늘 만들고 있어 파산을 영영 미뤘다)
}
// v357: 내 회사의 순위 (0~1, 클수록 위) — 같은 분야 세계 회사들 사이에서 (wcoEvalYear가 견주는 회사만 · 세계 회사들의 순위는 그대로). 견줄 회사가 없으면 null
function wcoRankMine(s, kd, pr, rr, t) {
  if (!wcoOn(s)) return null;
  const C = s.w.C, y = calY(s), X = wcoIdxC(s), Q = s.w.cq || [], P = [], R = [], U1 = [];
  for (const k in C) {
    const sl = wcoSlot(k), c = C[k];
    if (!sl || sl.kd !== kd || sl.o.off || !wcoMoneyOK(sl) || wcoMine(s, k) || c.m == null || c.nw || c.ly == null || Q.some(q => q[0] === k) || wcoDorm(s, sl, y, X)) continue;
    const p = c.ly / Math.max(1, wcoFixed(s, k, X)); P.push(p); R.push(c.r - WCO.r0[sl.t]); if (sl.t <= t) U1.push(p);
  }
  if (!P.length) return null;
  const at = (L, v) => (L.filter(z => z < v).length + 0.5 * L.filter(z => z === v).length) / L.length;
  return { pr: at(P, pr), rr: at(R, rr), pu: U1.length ? at(U1, pr) : 1, n: P.length };
}
// v358: 브랜드 가치 — 같은 분야 회사 (업계 회사 + 내 회사 · 음악은 한국 회사만 — wcoMoneyOK) 가운데 지금 평판 순위 (company.js coEvRow)
//   사용자 2026-12-15: "손익/평판 상위 y%는 삭제하고 … 브랜드 가치 같은 이름으로 순위 매겨서 보여주든지 해"
//   X: 같은 종류로 세는 내 다른 분야의 평판 (Codex 검수: 기획사와 레이블을 함께 가지면 둘 다 음악 회사로 센다)
function wcoBrandRank(s, kd, rep, X) {
  if (!wcoOn(s)) return null;
  const C = s.w.C, Q = s.w.cq || []; let n = 1, hi = 0;
  for (const r of X || []) { n++; if (r > rep) hi++; }
  for (const k in C) {
    const sl = wcoSlot(k), c = C[k];
    if (!sl || sl.kd !== kd || sl.o.off || !wcoMoneyOK(sl) || wcoMine(s, k) || c.m == null || Q.some(q => q[0] === k)) continue;
    n++; if ((c.r || 0) > rep) hi++;
  }
  return { i: hi + 1, n };
}
// v357: 내가 세운 회사도 문을 닫으면 문 닫은 회사 목록에 (company.js coChMine — 세계 회사와 같은 칸, 검색 창 맨 아래)
function wcoChMine(s, e) {
  if (!wcoOn(s)) return;
  const L = s.w.Ch = s.w.Ch || [];
  L.push(Object.assign({ i: s.w.ChN = (s.w.ChN || 0) + 1 }, e));
  if (L.length > WCO_CH) L.splice(0, L.length - WCO_CH);
}
// 문 닫은 자리에 새 회사를 세울 사람 — 세계에 실제로 사는 사람 가운데 그 분야에서 이름을 얻었거나 (은퇴한 가수 · 배우 · 작가 · 버츄얼 아이돌 · 크리에이터), 그 분야 일을 잘하거나 (프로듀서 · 감독 · 작가 · 애니메이터 · 편집자),
//   회사를 운영해 본 사람 (전 대표 · 경영인). 일 없는 사람 (업계 명단 스태프는 명단을 나와서 — msEnd) · 나이 a · 그 시장 사람 · 진짜 사람 (내가 만난 사람)과 문 닫은 회사의 대표 · 직원은 빼고
//   무게 = 갈래 (w) × (0.5 + 이름값 · 실력) — 높은 사람일수록 자주. 크기: 소형, 이름값이 아주 크거나 실력이 아주 좋은 사람은 big만큼 중형으로 (그 분야 중형 이상이 bigR 밑일 때) · 그 분야에 하나 남은 크기였으면 그 크기
//   사업 특기가 없으면 내가 처음 회사를 차릴 때처럼 10~22에서 (일하며 자란다 — wcoGrow). 처음 돈은 고정비 12달치 (wcoSeed nw — 세운 사람이 낸다). 맞는 사람이 없으면 null (다음 달에 다시)
//   돌려주는 값 { r 세계 기록, t 크기, lb 소식에 쓰는 이력 }. 모두 첫 어림 — 14-11에서 맞춤
const WCO_FD = {
  a: [30, 62], big: 0.2, bigR: 0.65, w: { fame: 3, sk: 2, ceo: 2, biz: 1, spin: 2.4 },
  //   v354: 현직 독립 (사용자: 큰 회사 직원도 "2. 1") — 같은 분야 · 시장 중형 · 대형 회사에서 yr년 넘게 일한 헤드헌터 · 마케터 · 트레이너, 나이 a · 그 일 특기 lv 넘음
  //   운영 성향마다 회사를 차리는 무게 (도전하는 성향일수록 자주). 무게 곡선은 볼록 (WCO_CV — v353은 0.5 + x 일직선)
  spin: { a: [33, 58], yr: 5, lv: 70 }, tdW: { ag: 1.3, td: 1.15, st: 1.1, sf: 0.8, lo: 0.85 },
  fame: { music: ['idolg', 'solo', 'band'], actor: ['actor', 'variety', 'model', 'voice'], vtuber: ['vtuber'], cp: ['webtoon', 'webnovel'], prod: ['actor'] },
  fn: { idolg: '아이돌 출신', solo: '가수 출신', band: '밴드 출신', actor: '배우 출신', variety: '예능인 출신', model: '모델 출신', voice: '성우 출신', vtuber: '버튜버 출신', webtoon: '웹툰 작가 출신', webnovel: '웹소설 작가 출신' },
  fan: [3e4, 1e6], pop: [55, 80], popP: 75, vh: 5e4, ych: 1e5, sub: [5e4, 1e6],
  sk: { music: [['compose', '프로듀서'], ['vocal', '보컬 트레이너'], ['dance', '안무가']], vtuber: [['compose', '프로듀서']], mcn: [['edit', '영상 편집자']], cp: [['script', '작가']], prod: [['direct', '감독'], ['script', '작가']], ani: [['direct', '애니메이션 감독'], ['art', '애니메이터']] },
  skL: [65, 85], biz: [50, 75], ceo: 40, top: 40, sf: /(헤드헌터|헤드헌터 팀장|캐스팅 디렉터|A&R 담당자|A&R 팀장)$/, // v406: 서치펌을 세우는 사람 — 사람을 찾는 일을 해 본 사람
};
const WCO_CV = x => 0.35 + 1.65 * x * x;
// 세울 만한 사람 (무게가 큰 차례로 top명까지): [기록, 무게, 이력, 큰 사람, 현직 독립 (wcoSpinOf)]
function wcoFoundCands(s, k) {
  const sl = wcoSlot(k), y = calY(s), F = WCO_FD, c = s.w.C[k], ex = new Set(c ? WCO_SEATS.map(x => c[x]).concat(c.hx || [], c.mx || [], c.hfx || [], c.anr || []).filter(Boolean) : []);
  const fam = F.fame[sl.kd] || [], SK = F.sk[sl.kd] || [], L = [];
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by;
    const x = s.people[id]; // v391: 플레이어가 만난 사람도 지금 회사에 다니면 독립할 수 있다 (예전엔 빠져서 플레이어네 팀장은 회사를 차리지 못했다)
    if (a < F.a[0] || a > F.a[1] || r.st === 2 || ex.has(id) || (x && (x.co || x.alive === false || !(r.ps || r.ag))) || kidNoK(s, id, sl, 'ceo') /* v468 */ || milOn(s, id, r) /* v461 */ || r.tm || r.sct || r.ij != null || r.va || r.yc || r.vc || !r.sk || !r.tl || (r.m || 'kr') !== sl.mk) continue;
    const sp = r.ps || r.ag ? wcoSpinOf(s, r, sl, y) : null;
    if ((r.ps || r.ag) && !sp) continue;
    if (!sp && !(r.st === 1 || r.st === 3 || r.sj)) continue;
    let w = 0, lb = '', big = false;
    if (sp) { w = F.w.spin * WCO_CV((sp.v - F.spin.lv) / (100 - F.spin.lv)); lb = sp.lb; big = sp.v >= 90; }
    const put = (ww, l, b) => { if (ww > w) { w = ww; lb = l; big = b; } };
    //   이름값 (끝난 활동 — 팬 수 · 인기도)
    if (fam.length) for (const e of r.h || []) {
      const E = s.w.T[e[2]];
      if (!E || !fam.includes(E.f)) continue;
      if (E.fans != null) { if (E.fans >= (sl.kd === 'prod' ? F.fan[1] : F.fan[0])) put(F.w.fame * WCO_CV(U.clamp((Math.log10(E.fans) - 4.5) / 2.5, 0.05, 1)), F.fn[E.f], E.fans >= F.fan[1]); }
      else if (E.pop != null && E.pop >= (sl.kd === 'prod' ? F.popP : F.pop[0])) put(F.w.fame * WCO_CV(U.clamp((E.pop - 50) / 40, 0.05, 1)), F.fn[E.f], E.pop >= F.pop[1]);
    }
    if (sl.kd === 'vtuber') for (const e of r.vh || []) if ((e[5] || 0) >= F.vh) put(F.w.fame * WCO_CV(U.clamp((Math.log10(e[5]) - 4.5) / 2, 0.05, 1)), '버츄얼 아이돌 출신', e[5] >= F.sub[1]);
    if (sl.kd === 'mcn') for (const e of r.ych || []) if ((e[4] || 0) >= F.ych) put(F.w.fame * WCO_CV(U.clamp((Math.log10(e[4]) - 5) / 1.5, 0.05, 1)), e[2] === 1 ? '개인세 버튜버 출신' : '크리에이터 출신', e[4] >= F.sub[1]);
    //   그 분야 일 실력
    for (const [kk, nm] of SK) { const v = r.sk[kk] ? r.sk[kk][0] : 0; if (v >= F.skL[0]) put(F.w.sk * WCO_CV((v - F.skL[0]) / (100 - F.skL[0])), nm, v >= F.skL[1]); }
    if (sl.kd === 'sf') { const v = r.sk.scout ? r.sk.scout[0] : 0, q = v >= 55 && (r.th || []).slice().reverse().find(e => F.sf.test(e[4] || '')); if (q) put(F.w.sk * WCO_CV((v - 55) / 45), `전 ${F.sf.exec(q[4])[1]}`, v >= F.skL[1]); } // v406
    //   회사를 운영해 본 사람 · 경영인 (사업 특기)
    const bz = r.sk.biz ? r.sk.biz[0] : 0;
    if (bz >= F.ceo && (r.th || []).some(e => / 대표$/.test(e[4] || ''))) put(F.w.ceo * WCO_CV(bz / 100), '전 회사 대표', bz >= F.biz[1]);
    if (bz >= F.biz[0]) put(F.w.biz * WCO_CV((bz - F.biz[0]) / (100 - F.biz[0])), '경영인', bz >= F.biz[1]);
    if (w > 0) L.push([r, w, lb, big, sp]);
  }
  L.sort((p, q) => q[1] - p[1]);
  const T = L.slice(0, F.top);
  for (const e of T) e[1] *= F.tdW[wcoTdOf(s, e[0])] || 1; // v354: 운영 성향 (wcoTdOf는 제 난수 — 바깥 난수 차례는 그대로)
  return T.sort((p, q) => q[1] - p[1]);
}
// 현직에서 나와 회사를 세울 수 있나 → { k 다니던 회사 · seat 자리 (트레이너면 ag · tk), v 그 일 특기, lb 이력 } 또는 null
function wcoSpinOf(s, r, sl, y) {
  const F = WCO_FD.spin, a = y - r.by;
  if (a < F.a[0] || a > F.a[1]) return null;
  if (r.ps) {
    const k2 = r.ps[4], s2 = r.ps[3] === 'wstf' && wcoSlot(k2), c2 = s2 && s.w.C[k2], ai = c2 && c2.anr ? c2.anr.indexOf(r.id) : -1, seat = c2 && (WCO_SEATS.find(x => x !== 'ceo' && c2[x] === r.id) || Object.keys(WCO_TX).find(x => (c2[WCO_TX[x]] || []).includes(r.id)) || (ai >= 0 ? ai ? 'am' : 'al' : null)), pt = c2 && ['mk2', 'mk3', 'al2', 'al3'].find(x => c2[x] === r.id); // v388: 팀원도 · v391: A&R 팀도 · v393: 본부장 · 다른 본부 팀장 (pt)
    if (!seat || s2.kd !== sl.kd || s2.mk !== sl.mk || s2.t < 2 || wcoMine(s, k2) || y - r.ps[0] < F.yr) return null;
    const J = WCO_J[wcoJob(s2, seat)], v = wcoLv(s, r.id, J.k);
    return v >= F.lv ? { k: k2, seat, v, g: pt || (seat === 'al' || c2[seat] === r.id ? seat : ''), lb: `「${s2.n}」 출신 ${J.n}` } : null;
  }
  const a2 = r.ag && r.tk && trKd(sl.kd) ? AG[r.ag] : null; // v391: 버츄얼 기획사 트레이너도
  if (!a2 || a2.off || a2.kind !== sl.kd || a2.id === sl.o.id || (a2.mkt || 'kr') !== sl.mk || a2.tier < 2 || (typeof tpMine === 'function' && tpMine(s, a2)) || y - (r.ty != null ? r.ty : y) < F.yr) return null;
  const sk = typeof teachSk === 'function' ? teachSk(r.tk) : r.tk, v = r.sk && r.sk[sk] ? r.sk[sk][0] : 0;
  return v >= F.lv ? { ag: r.ag, tk: r.tk, v, g: ['trl', 'tr2', 'tr3'].filter(x => (s.w.C['ag:' + r.ag] || {})[x] === r.id).map(x => x === 'trl' ? 'tr' : x)[0] || '', lb: `「${a2.n}」 출신 트레이너` } : null;
}
// 현직에서 나온다 (다니던 회사의 빈자리는 lead.js ldFix · 달마다 — 트레이너는 다음 달 tpTrMonth)
//   nm: 새 회사 이름 (v391 — 플레이어네 팀장이면 '회사를 나가 「○○」를 세웠다')
function wcoSpinOut(s, r, sp, y, nm) { LD_TO = { n: nm }; try { wcoSpinGo(s, r, sp, y); } finally { LD_TO = null; } }
function wcoSpinGo(s, r, sp, y) {
  if (sp.k && (sp.seat === 'al' || sp.seat === 'am')) { const A = (s.w.C[sp.k] || {}).anr || [], i = A.indexOf(r.id); if (i >= 0) { wcoOut(s, sp.k, A, i, y, 'spin'); warFix(s, sp.k); } return; } // v391: A&R 팀
  if (sp.k) { const c = s.w.C[sp.k], A = c && WCO_TX[sp.seat] && c[WCO_TX[sp.seat]], i = A ? A.indexOf(r.id) : -1; if (i >= 0) { wcoOut(s, sp.k, A, i, y, 'spin'); return; } /* v388: 팀원 — 빈자리는 달마다 (wcoStMonth) */ if (c && c[sp.seat] === r.id) { wcoOut(s, sp.k, c, sp.seat, y, 'spin'); ldFix(s, sp.k, sp.seat); } return; } // v391: 다음 팀장은 동료 · 플레이어부터 (lead.js — 예전엔 바로 명단에서 채웠다. 나온 사람은 이 뒤에 새 회사 대표로 앉는다)
  if (sp.ag && r.ag === sp.ag && typeof tpTrEnd === 'function') {
    const M = s.tp && s.tp.at && s.tp.at[sp.ag], tk = r.tk;
    LD_HOW = 'spin'; try { tpTrEnd(s, r, y, AG[sp.ag].n, true); } finally { LD_HOW = null; }
    if (M) tpTrSet(s, sp.ag, tk, tpTrIds(M, tk).filter(i => i !== r.id).map(i => s.w.P[i]).filter(Boolean));
  }
}
//   open: 빈 자리에 여는 새 회사 (그 자리는 크기 구성에 없다 — 크기를 지킬 까닭이 없다)
function wcoFoundPick(s, k, open) {
  if (!wcoOn(s)) return null;
  const sl = wcoSlot(k), F = WCO_FD, L = wcoFoundCands(s, k);
  if (!L.length) return null;
  //   v391: 아주 잘되는 팀의 팀장이 먼저 — 제 회사를 차리려는 사람 (lead.js LD.spin)
  const T = L.filter(e => e[4] && e[4].g && U.chance(LD.spin * Math.pow(ldPerf(s, e[4].k || 'ag:' + e[4].ag, e[4].g), 4)));
  const [r, , lb, big, sp] = U.wpick(T.length ? T : L, e => e[1]), M = wcoMPend(s, wcoTierCnt(s)), G = M[sl.kd + ':' + sl.mk];
  let t = big && U.chance(F.big) && G && G.all && (G.n[2] + G.n[3]) / G.all < F.bigR ? 2 : 1;
  if (!open && t !== sl.t && !wcoTierOK(M, sl, sl.t)) t = sl.t;
  if (!r.sk.biz) { const lv = U.int(10, 22); r.sk.biz = [lv, Math.max(lv, rollPot({ tal: wTalR(s, r), by: r.by }, 'biz'))]; }
  return { r, t, lb, sp };
}
// MCN이 문을 닫으면 소속 크리에이터는 소속이 없어진다 (예전엔 같은 자리의 새 MCN으로 조용히 넘어갔다 — 해마다 다시 고른다: market.js mktBMcnMove)
function wcoMcnFree(s, id) {
  for (const cid of (s.w && s.w.yc) || []) { const r = s.w.P[cid]; if (r && r.yc && r.yc[4] === id) { r.yc[4] = 0; delete r.ed; } }
  for (const pid in s.people || {}) { const x = s.people[pid]; if (x && x.yt && x.yt.mcn === id) x.yt.mcn = null; }
}
// ───── v354 (14-7): 회사 수가 늘고 준다 · 다른 회사가 망하지 않아도 세계 사람이 새 회사를 세운다 ─────
// 사용자 (2026-12-14): "새 회사가 다른 회사 망하기 전에도 그냥 누군가에 의해서 설립될 수 있게 할 수 있어?" (기획-v354.md) · 일본 버츄얼 "1~3곳까지 있을 수 있도록" · 큰 회사 직원 독립 넣기 ·
//   문 닫은 회사는 검색 창 회사 목록 맨 아래 접힌 칸 · 최근 40곳
//   자리: 분야 · 시장마다 처음 자리 + 예비 자리 (data.js CO_RES · video.js · anime.js). 빈 자리는 game.js s.coOff (o.off)
//   회사 수 한도 WCO_LIM [아래, 위] (위 = 자리 수). 1월 평가의 문 닫음 (파산 · 빈 회사)은 아래 한도를 지키고 그 크기의 마지막 회사가 아니면 자리를 비우고 (game.js coCloseOnly),
//     아니면 v353처럼 그 자리에 바로 새 회사 (coClose1) — s.w.cq [열쇠, 까닭, 해, 0 비움 · 1 바로 새 회사]
//   새 회사 (1월 평가 뒤 — wcoOpenEval): 아래 한도 밑이면 반드시 (fl), 아니면 분야마다 한 해 한 곳까지 · 세계 모두 한 해 WCO_OP.n곳까지 (sp — 그냥 생김)
//     확률 = p0 × 흑자 곡선 (분야에서 지난해 흑자 회사 비율 x — 0.25 + 1.15 x²) × 모자람 (처음 수 ÷ 지금 수 — MCN은 소속 없는 크리에이터 비율만큼 더) ×
//       여유 곡선 (((위 − 지금) ÷ (위 − 아래))^1.35 — 위 한도에 붙지 않게) × 세울 사람 곡선 (가장 나은 사람의 무게 x — 0.6 + 0.8 x², 없으면 0)
//     정해진 난수 (npcSeeded) 안에서 판정만. 세우는 것은 s.w.oq [열쇠, 까닭, 해]에 넣어 그달부터 game.js coBust 자리에서 (coOpen1 — 한 달에 한 곳 · 세울 사람이 없으면 다음 달에,
//     해가 바뀌면 버린다. 아래 한도 채우기는 버리지 않는다). 모두 첫 어림 — 14-11에서 맞춤
const WCO_LIM = { 'music:kr': [12, 24], 'actor:kr': [5, 12], 'vtuber:kr': [5, 12], 'vtuber:jp': [1, 3], 'mcn:kr': [5, 12], 'cp:kr': [5, 12], 'prod:kr': [5, 12], 'ani:kr': [5, 12], 'sf:kr': [3, 5] /* v406 */ };
const WCO_OP = { p0: 0.28, pMax: 0.65, n: 3, prof: [0.25, 1.15], need: [0.5, 1.8], free: 0.4, room: 1.35, cand: [0.6, 0.8], cw: 4.5 };
function wcoG(sl) { return sl ? sl.kd + ':' + sl.mk : ''; }
// 1월 평가가 문을 닫기로 한 회사: 자리를 비워도 되면 (아래 한도 · 그 크기의 마지막 회사 — wcoTierOK) 비우고 크기 구성에서 뺀다, 아니면 바로 새 회사
function wcoQPush(M, Q, k, sl, t, why, y) {
  const G = M[wcoG(sl)], L = WCO_LIM[wcoG(sl)], e = !!G && !!L && G.all - 1 >= L[0] && wcoTierOK(M, sl, t);
  Q.push([k, why, y, e ? 0 : 1]);
  if (e) wcoMOut(M, sl, t);
}
function wcoMOut(M, sl, t) { const G = M[wcoG(sl)]; if (!G) return; G.n[t]--; G.all--; if (t === 3 && sl.o.con && G.con[sl.o.con]) G.con[sl.o.con]--; }
// 크기 구성에서 비우기로 한 (아직 문을 닫지 않은 — 얽힌 일 · 만드는 작품으로 밀린) 회사를 뺀다 (Codex 검수: 해를 넘겨 밀린 회사를 세어 하한 · 마지막 크기를 깼다)
function wcoMPend(s, M) { for (const q of (s.w && s.w.cq) || []) { if (q[3] !== 0) continue; const sl = wcoSlot(q[0]); if (sl && !sl.o.off && wcoMoneyOK(sl)) wcoMOut(M, sl, sl.t); } return M; }
function wcoOpenEval(s, y, M) {
  //   Codex 검수: 지난해 세우지 못한 그냥 생김 · 이미 연 자리는 먼저 버린다 (자리를 차지해 새 판정이 빠졌다)
  s.w.oq = (s.w.oq || []).filter(q => { const sl = wcoSlot(q[0]); return sl && sl.o.off && (q[1] === 'fl' || q[2] >= y); });
  const OQ = s.w.oq, O = WCO_OP, C = s.w.C;
  let sp = 0;
  for (const g of U.shuffle(Object.keys(WCO_LIM))) {
    const G = M[g], L = WCO_LIM[g];
    if (!G) continue;
    const wait = OQ.filter(q => wcoG(wcoSlot(q[0])) === g).length, cur = G.all + wait, free = G.off.filter(k => !OQ.some(q => q[0] === k));
    if (!free.length || cur >= L[1]) continue;
    if (cur < L[0]) { free.slice(0, L[0] - cur).forEach(k => OQ.push([k, 'fl', y])); continue; }
    if (sp >= O.n) continue;
    let n = 0, pos = 0;
    for (const k in C) { if (C[k].ly == null || wcoG(wcoSlot(k)) !== g || wcoMine(s, k)) continue; n++; if (C[k].ly > 0) pos++; }
    const pr = n ? pos / n : 0.5, prof = O.prof[0] + O.prof[1] * pr * pr;
    let need = U.clamp(G.base / Math.max(1, G.all), O.need[0], O.need[1]);
    if (g === 'mcn:kr') { const Y = (s.w.yc || []).map(id => s.w.P[id]).filter(r => r && r.yc); if (Y.length) need *= 1 + O.free * Y.filter(r => !r.yc[4]).length / Y.length; }
    const room = Math.pow((L[1] - cur) / (L[1] - L[0]), O.room), CL = wcoFoundCands(s, free[0]), x = CL.length ? U.clamp(CL[0][1] / O.cw, 0, 1) : 0, cand = CL.length ? O.cand[0] + O.cand[1] * x * x : 0;
    if (U.chance(U.clamp(O.p0 * prof * need * room * cand, 0, O.pMax))) { OQ.push([free[0], 'sp', y]); sp++; }
  }
}
// 빈 자리에 새 회사 (game.js coOpen1 — 이름 · 특징 · 크기를 정한 뒤): 기록 · 세운 사람이 대표 · 직원 · 처음 돈 (고정비 12달치 — 세운 사람이 낸다) · 버츄얼은 다음 1월에 첫 기수
function wcoOpen(s, k, fd) {
  if (!wcoOn(s)) return;
  const C = s.w.C, y = calY(s), sl = wcoSlot(k), fr = fd && fd.r;
  C[k] = wcoRec(s, k, y, true);
  if (fr && fd.sp && wcoAlive(s, fr.id)) wcoSpinOut(s, fr, fd.sp, y, sl.n);
  if (fr && wcoAlive(s, fr.id) && !fr.ps) { const ms = !!fr.sj; if (ms) msEnd(s, fr, y); wcoSit(s, k, 'ceo', fr, y); if (ms && typeof msFill === 'function') msFill(s, y); }
  const P = wcoPool(s, y);
  for (const seat of wcoSeatsOf(sl)) if (!C[k][seat]) wcoFill(s, k, seat, y, P, false);
  warNew(s, k, y, P); // v382: 새 A&R 팀 · 빈 창고
  delete C[k].tc; // 새 회사는 처음부터 그 대표의 성향 (Codex 검수: '대표가 바뀜' 행보가 떴다)
  if (wcoMoneyOK(sl)) wcoSeed(s, k, C[k], wcoIdxC(s, true));
  if (C[k].pp != null) C[k].pp = U.wpick([0, 1, 2], x => (WCO_TDB.pp[C[k].td] || WCO_PP)[x]);
  //   버츄얼: 다음 1월에 첫 기수 (기수 셈은 명단이 아직 없는 세계에도 — 봇이 찾음: 없으면 나중에 처음 채울 때 지난 기수를 지어냈다)
  if (sl.kd === 'vtuber' && typeof vrRate === 'function') { const id = sl.o.id, r = vrRate(sl.t); if (s.w.vr) { s.w.vr[id] = []; s.w.vgn[id] = 0; } (s.w.vc = s.w.vc || {})[id] = { g0: 0, r, y0: y + 1 - (1 + 1e-6) / r }; }
  WCO_TDC = null;
  if (!wcoMine(s, k)) { for (const b of LD_DV) if (b !== 'al' || C[k].anr) ldFix(s, k, b); ldDvFix(s, k); } // v493: 문을 연 달부터 본부를 나눈다 (wcoEnsure와 같게 — 정해진 셈만)
}
// 자리가 빈다 (game.js coCloseOnly — 소속 정리 뒤): 대표 · 직원은 일자리를 잃고 기록은 지운다 (문 닫은 회사 목록에 남긴 뒤 — wcoChPush)
function wcoClose(s, k) {
  const c = wcoOn(s) && s.w.C[k];
  if (!c) return;
  const y = calY(s);
  for (const seat of WCO_SEATS) if (c[seat]) wcoOut(s, k, c, seat, y, 'gone');
  wcoShShut(s, k, c.sh); // v489
  wcoTmOut(s, k, c, y, 'gone'); // v388
  wcoTmClear(s, k, wcoSlot(k).n); // v390
  warGone(s, k, wcoSlot(k).n, y); // v382: A&R 팀 · 창고 곡
  delete s.w.C[k];
  if (s.w.oq) s.w.oq = s.w.oq.filter(q => q[0] !== k);
  WCO_TDC = null;
}
// 문 닫은 회사 목록 (검색 창 — 최근 WCO_CH곳, 문을 닫을 때의 실제 기록만): i 번호 · n 이름 · kd 분야 · mk 시장 · t 크기 · con 특징 · td 운영 성향 · y0 세운 해 · y1 문 닫은 해 · why 까닭 (bk 파산 · em 빈 회사 · 없으면 폐업)
//   r 평판 · m 자본금 (음수면 빚) · ly 지난해 영업 손익 · ceo · cn 마지막 대표 (번호 · 이름) · sub 문 닫을 때 소속 (np 업계 인물 · tp 연습생 · vr 버츄얼 · cr 크리에이터 · wk 최근 3년 작품 · st 직원) · rw 평판이 오른 일
const WCO_CH = 40; // 사용자: "4. 2" (최근 40곳)
function wcoChPush(s, k, why) {
  const c = wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k);
  if (!sl) return;
  sfShut(s, k); // v406
  const y = calY(s), id = k.startsWith('ag:') ? sl.o.id : null, o = {};
  if (id && typeof npcOn === 'function' && npcOn(s)) o.np = s.npc.L.filter(n => n.ag === sl.n).length;
  if (id && typeof tpOn === 'function' && tpOn(s)) o.tp = s.tp.L.filter(r => r.ag === id).length;
  if (sl.kd === 'vtuber' && typeof vrL === 'function' && s.w.vr) o.vr = vrL(s, sl.o).filter(r => r.va === id).length;
  if (sl.kd === 'mcn') o.cr = (s.w.yc || []).filter(i => { const r = s.w.P[i]; return r && r.yc && r.yc[4] === id; }).length;
  if (sl.kd === 'prod' || sl.kd === 'ani') o.wk = (c.wk || []).filter(e => y - e[0] <= 2).length;
  o.st = WCO_SEATS.filter(x => x !== 'ceo' && c[x]).length + Object.values(WCO_TX).concat(Object.values(WCO_XJ)).reduce((a, x) => a + (c[x] || []).filter(Boolean).length, 0) + warIds(s, k).length + (warMe(s, k) ? 1 : 0) + (wcoMeMk(s, k) ? 1 : 0); // v382: A&R 팀도 (v383: 플레이어까지 · v390: 마케터인 플레이어도)
  //   v389: 트레이너도 (음악 · 버츄얼 기획사 — 문을 닫기 전에 세면 아직 자리에 있다)
  if (id && s.tp && s.tp.at && s.tp.at[id] && typeof tpTrN === 'function') o.st += Object.keys(s.tp.at[id]).reduce((a, tk) => a + tpTrN(s, id, tk), 0);
  const ceo = c.ceo && s.w.P[c.ceo], e = { i: s.w.ChN = (s.w.ChN || 0) + 1, k, n: sl.n, kd: sl.kd, mk: sl.mk, t: sl.t, y0: c.y0, y1: y, r: Math.round(c.r) };
  if (why) e.why = why;
  if (sl.o.con) e.con = sl.o.con;
  if (c.td) e.td = c.td;
  if (c.m != null) e.m = Math.round(c.m);
  if (c.ly != null) e.ly = c.ly;
  if (ceo) { e.ceo = ceo.id; e.cn = ceo.n; }
  for (const x in o) if (o[x]) (e.sub = e.sub || {})[x] = o[x];
  if ((c.rw || []).length) e.rw = c.rw.slice(-3);
  const L = s.w.Ch = s.w.Ch || [];
  L.push(e);
  if (L.length > WCO_CH) L.splice(0, L.length - WCO_CH);
}
// 크기 정원 나누기: 크기 구성이 바뀌어도 분야의 정원 합 (연습생 자리 · 버츄얼 기수 상한)은 처음 구성 때와 같게 — 처음 합 (T[처음 크기]의 합)을 지금 크기 무게 (T[지금 크기])로 나누고,
//   남은 자리는 나머지가 큰 회사부터 하나씩 (Codex 검수: 반올림으로 합이 늘었다). 한국 회사만 · 한 달에 한 번 셈 (조언자). 처음 구성이면 T[크기] 그대로. 그 회사 몫 (없으면 null)
function wcoTierQ(s, kd, T, id) {
  if (!s || !wOn(s) || typeof coDefaults !== 'function') return null;
  const Cc = wcoTdCache(s), ck = 'tq:' + kd;
  let Q = Cc.m[ck];
  if (!Q) {
    const DD = coDefaults(), D = DD.tv, L = [];
    let a = 0, b = 0;
    //   v354: 처음 합은 처음 회사들 (예비 자리 빼고), 나누는 무게는 지금 문을 연 회사들만 (회사 수가 줄면 남은 회사의 몫이 는다)
    for (const x of AGENCIES) { const k = 'ag:' + x.id, d = D[k]; if (x.kind === kd && x.mkt === 'kr' && d) { if (!DD.res[k]) a += T[d.tier] || 0; if (!x.off) { b += T[x.tier] || 0; L.push(x); } } }
    Q = Cc.m[ck] = {};
    if (b > 0) {
      let left = a;
      const R = L.map(x => { const v = (T[x.tier] || 0) * a / b, q = Math.floor(v + 1e-9); Q[x.id] = q; left -= q; return [x.id, v - q]; });
      R.sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1));
      for (let i = 0; i < left && i < R.length; i++) Q[R[i][0]]++;
    }
  }
  return Q[id] != null ? Q[id] : null;
}
// 1월: 지난해 영업 손익 · 연속 적자 · 법인세 (이자까지 넣은 순이익 − 이월결손금 − 내가 맡은 동안 8월에 미리 낸 중간예납 pt — company.js coTaxYear와 같게)
function wcoFinYear(c) {
  const biz = (c.bi || 0) - (c.be || 0), base = biz + (c.ii || 0) - (c.ie || 0) + (c.dt || 0); delete c.dt; // dt: 받은 배당 가운데 세금이 붙는 몫 (v489 shares.js shToCo)
  c.ly = Math.round(biz); c.dl = biz < 0 ? (c.dl || 0) + 1 : 0;
  let tx = 0;
  if (base < 0) c.ls = Math.round((c.ls || 0) - base);
  else { const u = Math.min(c.ls || 0, base); c.ls = Math.round((c.ls || 0) - u); tx = coTaxOf(base - u); }
  if (!c.ls) delete c.ls;
  if (c.pt) { tx -= c.pt; delete c.pt; if (tx < 0) { c.m -= tx; tx = 0; } }
  if (tx > 0) c.tx = tx; else delete c.tx;
  { const n = Math.round(base + (c.dq || 0) - tx); c.ni = Math.max(0, n); c.nz = n; delete c.dq; }
  c.bi = c.be = c.ii = c.ie = 0;
  delete c.bk;
}
// 3월: 법인세를 내고 배당 (세후 순이익이 있고 적정 운영 자금보다 많이 쌓였으면 — 많이 쌓일수록 더 많이 · 적정의 sp배를 넘으면 특별 배당)
function wcoFinMar(c, sl, fx) {
  c.lt = c.tx || 0;
  if (c.tx) c.m -= c.tx;
  delete c.tx; if (c.nz != null) { c.nh = [c.nz].concat(c.nh || []).slice(0, SH.wt.length); delete c.nz; } // v489: 주가를 매길 최근 세 해 순이익
  const buf = wcoBuf(sl, fx) * (WCO_TDB.bf[c.td] || 1), F = WCO_FIN; // v351: 안정형 · 저비용형은 더, 공격 투자형은 덜 남긴다
  let dv = 0;
  if (c.ni > 0 && c.m > buf) { const x = U.clamp((c.m - buf) / (buf * F.dx), 0, 1); dv = Math.min(c.m - buf, c.ni * (F.d0 + F.d1 * x * x)); }
  if (c.m - dv > buf * F.sp) dv += (c.m - dv - buf * F.sp) * F.spR;
  dv = Math.round(dv / 1e6) * 1e6;
  c.m -= dv; c.dv = dv;
  delete c.ni;
}
// ── 검색 창 회사 카드: 회사 탭의 재정 상태 한 줄 · 재정 탭의 정확한 금액 ──
function wcoFinWord(s, k) {
  const c = s.w.C[k], t = wcoMineT(s, k), F = t && t.f && t.f[t.main];
  if (!F && c.m == null) return null;
  const m = F ? F.money || 0 : c.m, fx = F ? coFixed(s, t, t.main) : wcoFixed(s, k);
  //   v353: 빚이 한도를 넘었거나 한 단계 줄고 기회를 받는 중이면 (wcoEvalYear)
  if (!F && (c.br || -m > wcoLim(wcoSlot(k)))) return '파산 위기';
  if (m < 0) return '적자 위기';
  return (WCO_FW.find(([n]) => m >= fx * n) || [0, '어려움'])[1];
}
function wcoFinRows(s, k) {
  const c = wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k);
  if (!c || !wcoMoneyOK(sl)) return null;
  const t = wcoMineT(s, k), F = t && t.f && t.f[t.main];
  if (F) return [['자본금', fmtWon(F.money || 0)], ['한 달 고정비', fmtWon(coFixed(s, t, t.main))], ['', '내가 맡은 회사예요 — 자세한 장부는 회사 창에서']].concat(wcoShRows(s, k));
  if (c.m == null) return [['', '아직 장부를 정리하는 중이에요 (다음 달부터)']];
  const fx = wcoFixed(s, k), sg = v => `${v >= 0 ? '+' : '−'}${fmtWon(Math.abs(v))}`, mo = calM(s);
  const R = [['자본금', c.m >= 0 ? fmtWon(c.m) : `빚 ${fmtWon(-c.m)} (한도 ${fmtWon(wcoLim(sl))})`], ['한 달 고정비', fmtWon(fx)]]; // v353: 빚이면 한도도
  if (c.bi || c.be) R.push([`올해 영업 (${mo + 1}월까지)`, `수입 ${fmtWon(c.bi || 0)} · 지출 ${fmtWon(c.be || 0)} · ${sg((c.bi || 0) - (c.be || 0))}`]);
  //   v352: 올해 수입 내역 (큰 갈래 넷까지 — WCO_BK)
  const BK = c.bk ? Object.entries(c.bk).filter(([x, v]) => WCO_BK[x] && v > 0).sort((a, b) => b[1] - a[1]).slice(0, 4) : [];
  if (BK.length) R.push(['올해 수입 내역', BK.map(([x, v]) => `${WCO_BK[x]} ${fmtWon(v)}`).join(' · ')]);
  if (c.ly != null) R.push(['지난해 영업 손익', sg(c.ly) + (c.dl > 0 ? ` · ${c.dl}년 연속 적자` : '')]);
  if (c.tx) R.push(['낼 법인세 (3월)', fmtWon(c.tx)]);
  if (c.lt != null) R.push(['지난해 법인세', fmtWon(c.lt)], ['지난해 배당', fmtWon(c.dv || 0)]);
  R.push(...wcoShRows(s, k)); // v489
  if (c.ls) R.push(['이월결손금', fmtWon(c.ls)]);
  if (c.ii > 0) R.push(['올해 예금 이자', fmtWon(c.ii)]);
  if (c.ie > 0) R.push(['올해 빚 이자', fmtWon(c.ie)]);
  return R;
}
