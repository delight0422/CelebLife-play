'use strict';
// ════════ 회사 경영 (6단계) ════════
// 회사는 한 그룹으로 운영한다. 처음엔 한 분야로 회사를 차리고, 어느 분야든 중형이 되면 그룹 자본금으로 다른 분야의 자회사를 세운다 (UI 개편 시안: 메인 화면 회사 박스의 '회사 설립 가능' · '자회사 설립 가능' 배너)
// 평판과 크기는 분야마다 따로다 (t.f[분야] = { rep, tier }). 분야: music(기획사: 아이돌·밴드), vidol(버츄얼 아이돌 기획사: 기수)
// 연습생 수·그룹 수·운영비·오디션은 분야마다 그 분야 크기를 따른다. 직원·장비는 회사 전체가 함께 쓰고, 지원자 수준은 가장 큰 분야를 따른다
// 자본금(t.money)은 내 돈과 따로다. 내 돈은 주식을 사서 넣고 ('돈 넣기'), 회사 돈은 대표 월급 · 배당 · 정리로만 내 돈이 된다 (v487 shares.js)
// 회사를 운영하는 동안에는 다른 회사와 계약할 수 없다(contract). 내 연예 활동은 소속 없이 한다(emp: 아티스트 활동은 막지 않는다)
// 회사 사람(연습생·소속 아티스트·직원·지원자)은 업계 사람(rel '업계')이라 인간관계 창에는 나오지 않는다. x.co에 회사 안에서의 자리를 둔다
//   x.co = { f: 분야, role: 'cand'(지원자)|'tr'(연습생)|'art'(소속 아티스트)|'staff'(직원), kind: 'idol'|'band'|'vt', part: 밴드 파트, gid, job, k, sal, since, cost }
//   버츄얼 아이돌 멤버는 x.co에 { given: RP 이름, subs: 구독자, d3: 3D 모델 } 도 둔다
//   MCN 크리에이터(분야 mcn)는 연습생이 아니라 이미 활동 중인 업계 스트리머·버튜버다 (x.yt, js/mcn.js). t.crs에 두고 x.co = { f: 'mcn', role: 'art', kind: 'cr', cut, left, months, since, subs0 }

const CO_FIELDS = { music: { n: '기획사', ic: '🎤', kinds: ['idol', 'band'], what: '연습생을 뽑아 키우고 아이돌 그룹이나 밴드로 데뷔시킨다' }, vidol: { n: '버츄얼 아이돌 기획사', ic: '🎙️', kinds: ['vt'], what: '연습생을 뽑아 키우고 기수로 묶어 버츄얼 아이돌로 데뷔시킨다' }, mcn: { n: 'MCN', ic: '📡', kinds: [], what: '활동 중인 스트리머·버튜버를 영입해 광고를 잡아 주고 수익을 나눈다' }, video: { n: '영상 제작사', ic: '🎬', kinds: [], what: '웹드라마·드라마·OTT 시리즈·영화를 기획해 만들고 플랫폼·방송사·극장에 건다' }, anime: { n: '애니메이션 제작사', ic: '🎨', kinds: [], what: '웹 애니·TV 애니·OTT 애니·극장판을 기획해 만들고 플랫폼·방송사·극장에 건다' }, label: { n: '레이블', ic: '🎸', kinds: [], what: '이미 활동하는 인디 밴드·싱어송라이터와 계약해 앨범과 공연을 꾸린다 (연습생은 없다)' }, sf: { n: '서치펌', ic: '🔎', kinds: [], what: '업계 회사의 의뢰를 받아 경력자를 찾아 주고 수수료를 받는다' } /* v408: sfco.js */ };
const CO_SEED = 1e8;
// 회사 입지 (v187): 처음 차릴 때 고른다. 입지마다 사옥 값(보증금 · 임대료 · 시작 금액)의 배율이 다르다 (v241: 입지별 최소 자본금은 사옥 고르기 표 CO_BLD_SIZES × 이 배율로 바뀌었다)
//   입지가 좋을수록 대표가 직접 하는 회사 일이 잘 풀린다 (coLocB, 예전엔 내가 사는 곳으로 쳤다)
//   내가 직접 하는 회사 일은 집과 회사가 멀수록 떨어진다 (coDist · CO_DIST_M). CEO가 하는 일은 그대로
const CO_LOC = { rural: { rent: 0.6 }, town: { rent: 0.75 }, city: { rent: 0.9 }, metro: { rent: 1 }, seoul: { rent: 1.4 }, gangnam: { rent: 2 } };
const CO_LOC_ORD = ['rural', 'town', 'city', 'metro', 'seoul', 'gangnam'];
const CO_CAPA = ['gangnam', 'seoul', 'metro'], CO_DIST_M = [1, 0.92, 0.8, 0.7], CO_DIST_W = ['가까움', '조금 멂', '멂', '아주 멂'] /* v358: 사용자 '광역시(가깝다) 말고 광역시(가까움) 식으로 전부 바꿔' */;
function coLocR(s, t) { return (t && t.loc) || s.region; }
function coLocRent(t) { return ((t && CO_LOC[t.loc]) || { rent: 1 }).rent; }
function coLocBR(rid) { const R = REGION_BY[rid]; return 1 + U.clamp(((R && R.access) || 0.65) - 0.8, 0, 0.32); }
function coLocB(s, t) { return coLocBR(coLocR(s, t)); }
// 집(a)과 회사(b) 사이: 같은 곳 0 · 서울 안 0 · 서울과 경기·인천 1 · 지방끼리 2 · 수도권과 지방 3
function coDistAB(a, b) { if (a === b) return 0; const ca = CO_CAPA.includes(a), cb = CO_CAPA.includes(b); if (ca && cb) return a === 'metro' || b === 'metro' ? 1 : 0; return ca || cb ? 3 : 2; }
function coDist(s, t) { return t && t.hire ? 0 : coDistAB(s.region, coLocR(s, t)); }
function coDistTxt(d) { return `${CO_DIST_W[d]}${d ? ` (내가 하는 회사 일 -${Math.round((1 - CO_DIST_M[d]) * 100)}%)` : ''}`; }
// v358: 회사 탭 입지 줄 괄호 (사용자 2026-12-15: "'집에서' 줄 삭제, 가까운지 먼지는 입지의 '광역시' 저거 있는 위치 뒤에 괄호 치고 붙여")
function coDistIn(d) { return `(${CO_DIST_W[d]}${d ? ` · 내가 하는 회사 일 -${Math.round((1 - CO_DIST_M[d]) * 100)}%` : ''})`; }
// 사옥을 고를 때 처음 보여 주는 입지: 사는 곳 (가장 작은 사옥도 못 얻으면 얻을 수 있는 곳 중 가장 비싼 곳)
function coLocMin(rid, f) { return coBldStartOf(CO_BLD_SIZES[0].fl, rid, f); }
function coLocDef(s, f) { if (CO_LOC[s.region] && s.money >= coLocMin(s.region, f)) return s.region; return CO_LOC_ORD.filter(r => s.money >= coLocMin(r, f)).pop() || 'rural'; }
// 입지 한 줄 설명 (사옥 고르기의 입지 줄): 사옥 값 · 회사 일 · 집에서의 거리
function coLocSub(s, rid) { const L = CO_LOC[rid], b = coLocBR(rid), dd = coDistAB(s.region, rid); return `사옥 값 ${L.rent === 1 ? '보통' : L.rent < 1 ? `${Math.round((1 - L.rent) * 100)}% 싸다` : `${Math.round((L.rent - 1) * 100)}% 비싸다`}${b > 1 ? ` · 회사 일 +${Math.round((b - 1) * 100)}%` : ''} · 집에서 ${coDistTxt(dd)}`; }
// 첫 자회사를 세울 때 그룹 이름을 정한다 (v187)
function coGrpFirst(t) { return !!t && !t.hire && coFields(t).length === 1 && !t.gname; }
// 자회사 세우기: 어느 분야든 중형이 되면, 자본금 5억 원으로 다른 분야의 자회사를 세운다 (이름은 따로, 자본금 · 직원은 그룹이 같이 쓴다)
const CO_ADD_COST = 5e8;
// 평판 40이면 중형, 70이면 대형. 내려갈 때는 8 낮은 데서 내려간다 — v357부터 처음 크기 (창업 · 자회사 · 맡기)에만. 그 뒤는 1월 평가 (coEvalYear)
const CO_REP_UP = [0, 0, 40, 70], CO_REP_DOWN = 8;
// v169 대표 밸런스: 10억 들고 차리면 잘하는 사람은 절반쯤, 못하는 사람은 열에 하나쯤 자리 잡게 (사용자 목표 45% · 5~10%)
// 봇 실험 (10억 시작 · 10년 · 본전 회수 + 그해 흑자 = 자리 잡음): 예전엔 잘하는 봇 93% · 못하는 봇 59~78%. 비용 2.2배 + 행사 수입 경사로 49~53% · 7%
// 운영비 · 연습생 비용 · 앨범 제작비 2.2배, 기획사 직원 월급 1.6배. 영상 · 애니 · MCN 사무실은 예전 값 그대로 (그 분야 밸런스는 따로 본다)
// v241: 운영비(사무실 임대료)는 회사 규모가 아니라 사옥 규모 × 입지로 정한다 (CO_BLD_SIZES). 분야 배율(CO_OFFICE_F)은 사옥 주인 회사 것을 그대로 쓴다
//   v353 (14-7): MCN 사무실 배율 0.41 → 0.2 (세계 배우 · CP · MCN과 같은 식 — 오피스 몇 층을 쓰는 회사. worldco.js WCO_FIN.off). 사용자 2026-12-14: 세계와 내 MCN 함께
//   v500 (14-11): 레이블 0.45 → 1 (같은 사옥 · 같은 입지면 음악 기획사와 같은 임대료). 레이블 첫 성공을 240곳으로 다시 재니 45.4% ±6.3 (목표 36%) — CO_CHART.lbTail과 함께 낮춘다
const CO_OFFICE_F ={ music: 1, vidol: 1, mcn: 0.2, video: 0.45, anime: 0.45, label: 1, sf: 0.05 /* v408: 업계 서치펌과 같게 (WCO_FIN.off) */ };
const CO_TR_COST = [0, 110e4, 180e4, 260e4];
const CO_SAL_M = 1.6;
//   v353: 직원 월급 배율을 분야마다 — CO_SAL_M (1.6)은 v169 음악 기획사 밸런스 배율이라 배우 · CP · MCN은 0.65 (세계 회사와 내 MCN 같은 식. 편집자 · PD 식은 그대로). 첫 어림 — 14-11에서 맞춤
//   v496 (14-11): 레이블 1 → 1.6 (음악 기획사와 같게 — 같은 업계의 같은 일이다). 회사 봇 (25세 10억 ~ 35세) 첫 성공 56.2% (32곳) → 43.8% (96곳) · 목표 36% — 나머지는 LB_CUTS로 (label.js)
const CO_SAL_F = { label: 1.6, mcn: 0.65, actor: 0.65, cp: 0.65, sf: 0.5 }; // v406: sf 서치펌 (기본급이 낮고 — 바닥 180만 — 성사되면 인센티브)
// 행사 · 광고 · 콘서트 수입 (v169): 팬이 적은 그룹은 팬 한 명당 덜 번다 (팬 10만 명이 되면 다 받는다). 1만 명이면 20%, 3만 명이면 43%, 5만 명이면 62%
const CO_SIDE_FULL = 10e4, CO_SIDE_P = 0.7;
function coSideM(g) { return Math.pow(Math.min(1, coGFans(g) / CO_SIDE_FULL), CO_SIDE_P); }
const CO_AUD_COST = [0, 300e4, 1000e4, 3000e4];
// v189: 대형이 되면 연습생 · 그룹(활동 기수) · 크리에이터 수 제한이 사실상 없다 (CO_NOCAP, 보일 때는 'n명'만). 대신 사옥 연습실 정원이 차면 연습 효율이 떨어진다
const CO_NOCAP = 999;
function coCapN(n, cap, u) { return cap >= CO_NOCAP ? `${n}${u}` : `${n}/${cap}${u}`; }
// v286: 그룹(밴드 포함)은 대형도 8팀까지 (예전에는 제한 없음). 사용자: "대형도 8팀 정도로 제한하는 게 나을 거 같은데" — 회사를 맡을 때 받는 팀도 8팀까지 (hireSeedNpc)
//   봇(회사 맡기 120번): 대형은 늘 8팀을 받는다 (그때 업계에 그 회사 팀이 평균 9.7팀 · 많으면 12팀). 중형 평균 2.8팀 · 소형 1.8팀
//   예전 저장에서 이미 8팀 넘게 가진 회사는 그대로 두고, 8팀 밑으로 줄 때까지 새 그룹만 못 낸다 (coMakeWhy). 내가 회사에 둔 CEO(ceoManage)는 원래 6팀까지만 만들어서 그대로
// v366: 연습생 · 트레이너 · 사내 프로듀서 수 한도(CO_TR_CAP · CO_TRAINER_CAP · CO_PROD_CAP)를 없앴다 — 인원은 방 자리로만 (사용자 2026-12-16). 그룹 · 기수 팀 수 한도는 그대로
const CO_GRP_CAP = [0, 2, 3, 8];
// v194: 버츄얼 아이돌 기획사의 활동 기수: 소형 2 · 중형 4 · 대형 10 (기획사 그룹은 대형이면 제한 없음 — v286부터 대형 8팀)
const CO_VGEN_CAP = [0, 2, 4, 10];
function coGrpCap(t, f) { return (f === 'vidol' ? CO_VGEN_CAP : CO_GRP_CAP)[coTier(t, f)]; }
// v117 밸런스 B: 연습실 차이를 키웠다 (1.25 · 1.5 · 2 → 1.4 · 1.8 · 2.4)
//   v367 큰돈 (사용자 2026-12-16 "사옥과 시설 업그레이드(혹은 처음부터 고급 시설 도입)에는 큰 돈을 들이도록" · 기획-직원개편 '12배쯤'): 들이는 값 3천만 · 1억 · 3억 → 3.6억 · 12억 · 36억.
//   유지비는 그대로 (사용자 2026-12-17 "둘 다 추천대로" — 원본은 들이는 값만 말했다)
const CO_EQ = { n: ['없음', '기본 연습실', '좋은 연습실', '최고급 연습실'], cost: [0, 3.6e8, 12e8, 36e8], up: [0, 100e4, 250e4, 600e4], mult: [1, 1.2, 1.45, 1.8], multS: [1, 1.4, 1.8, 2.4] };
// v493 (14-11 업계 체급): 음악 연습생 (아이돌 · 밴드)의 한 달 연습량. 세계 기획사 (npc.js tpAgGrow)와 내 회사 (coTrainMonth)가 함께 쓴다
//   예전에는 3.5 × (1 + 지도력/30)에 연습실 1.4 · 1.8 · 2.4배라 누구에게 배워도 빨리 자라, 업계 신인 실력이 49에서 68로 올랐다
//   이제 혼자 연습 CO_GT.b × (1 + .3x + x²), x = 지도력/75 — 갈수록 가파르게: 25 1.21 · 50 1.64 · 80 2.46배. 보컬 · 댄스 · 악기 연습실은 1.2 · 1.45 · 1.8배 (연기 · 예능 연습실은 그대로 — CO_EQ.multS)
//   배우 · 버츄얼의 연습량은 예전 식 그대로 (버츄얼도 보컬 · 댄스 연습실은 음악 회사와 같은 방이라 배율이 함께 낮아졌다)
const CO_GT = { b: 2.6, q: 75, a: 0.3 };
function coGrT(tl) { const x = Math.max(0, tl || 0) / CO_GT.q; return 1 + CO_GT.a * x + x * x; }
function coRMul(id, lv) { return (id === 'show' ? CO_EQ.multS : CO_EQ.mult)[lv] || 1; }
// 연습실 장비 (v166): 내 개인 장비처럼 용도마다 따로 들인다. 그 용도의 특기를 배우는 연습생 · 소속 아티스트가 더 빨리 는다 (단계마다 CO_EQ.mult)
// 값 · 유지비는 예전 연습실 하나(CO_EQ)에 w를 곱한 것. 연습실은 그룹(모회사 · 자회사)이 같이 쓴다. fs: 그 연습실을 쓰는 회사
//   v366 (직원 개편 바탕 — 기획-v366.md): 보컬 · 랩 녹음실 → '보컬 · 랩 연습실' (사용자 원본 이름) · 댄스 연습실은 버츄얼도 · 방송 · 게임 장비는 등급 없는 일반 방 '방송 · 게임 스튜디오'(CO_RK.game)로
const CO_ROOMS = [
  { id: 'vocal', ic: '🎙️', n: '보컬 · 랩 연습실', k: ['vocal', 'rap'], w: 0.35, fs: ['music', 'vidol', 'label'] },
  { id: 'dance', ic: '💃', n: '댄스 연습실', k: ['dance'], w: 0.3, fs: ['music', 'vidol'] },
  { id: 'band', ic: '🎸', n: '합주실', k: ['guitar', 'bass', 'drum', 'keyboard', 'piano'], w: 0.3, fs: ['music', 'label'] },
  { id: 'show', ic: '🎬', n: '연기 · 예능 연습실', k: ['acting', 'variety'], w: 0.2, fs: ['music', 'vidol'] },
];
// v366: 세계 회사(가상 방 — worldco.js wcoRoomsUp · npc.js tpAgGrow)는 v365 방 목록 그대로 (내 회사 방을 바꿔도 내 회사 없는 세계가 바뀌지 않게 — 기획-v366.md ② 4)
const CO_ROOMS0 = [
  { id: 'vocal', k: ['vocal', 'rap'], w: 0.35, fs: ['music', 'vidol', 'label'] },
  { id: 'dance', k: ['dance'], w: 0.3, fs: ['music'] },
  { id: 'band', k: ['guitar', 'bass', 'drum', 'keyboard', 'piano'], w: 0.3, fs: ['music', 'label'] },
  { id: 'show', k: ['acting', 'variety'], w: 0.2, fs: ['music', 'vidol'] },
  { id: 'game', k: ['game'], w: 0.15, fs: ['vidol'] },
];
function coRoomOf0(k) { return CO_ROOMS0.find(r => r.k.includes(k)); }
function coRoomUp0(r, lv) { const v = CO_EQ.up[lv || 1] * r.w; return v > 0 ? Math.max(10e4, Math.round(v / 10e4) * 10e4) : 0; }
// ───── 사옥 · 방 (v241) ─────
// 사옥은 '층 × 4칸' 건물이다. 방을 칸 단위로 들이고(증축) · 넓히고 · 허물고 · 등급을 올리며, 회사 사람은 모두 방 하나에 있다
// 회사들은 모회사 사옥에 같이 있다 (본사 칸을 같이 쓴다). 자회사는 '사옥 옮기기'(co_own)로 건물을 따로 얻는다 (F.own)
// 사옥 이름(b) = 그 건물 주인 회사 분야 (본사 = 모회사 분야). f를 안 주면 본사
//   사옥 데이터: 본사 t.bld · 자회사 사옥 F.bld = { fl: 층수, dep: 낸 보증금, rooms: [{ id, k: 방 종류, fl: 층(0부터), x: 칸(0~3), w: 크기(1~3칸), lv: 등급(특기 연습실 1~3), paid: 들인 값 }] }
//   사람 자리: 연습생 · 직원 · 크리에이터는 x.co.rm = 방 id, 그룹 · 기수는 g.rm = 방 id (그룹은 통째로 한 방에만. 프로젝트 그룹 멤버는 원래 그룹 자리 그대로)
// 사옥 규모와 돈 (광역시 city 기준 — coLocRentR): 시작 금액 = 보증금 + 처음 자본금. 다른 입지는 CO_LOC의 rent 배율만큼 (시작 금액은 CO_SEED 아래로 내려가지 않는다)
//   임대료는 회사 규모가 아니라 사옥 규모 × 입지로 정한다. 사옥 주인 회사가 낸다 (같이 쓰는 회사는 내지 않는다). 분야 배율(CO_OFFICE_F)은 주인 회사 것
const CO_BLD_W = 4;
//   v367 큰돈 (기획-직원개편 'v363 어림' 그대로 — 광역시 기준): 소형 2.5억 → 5억 · 중형 7억 → 16억 · 대형 18억 → 50억 (보증금 · 월세도). 꼬마 빌딩은 그대로. 세계 회사도 같은 표 (worldco.js wcoRent)
const CO_BLD_SIZES = [
  { fl: 2, n: '꼬마 빌딩', start: 1e8, dep: 3000e4, rent: 220e4 },
  { fl: 3, n: '소형 사옥', start: 5e8, dep: 2e8, rent: 1000e4 },
  { fl: 4, n: '중형 사옥', start: 16e8, dep: 6e8, rent: 3600e4 },
  { fl: 6, n: '대형 사옥', start: 50e8, dep: 20e8, rent: 1.1e8 },
];
const CO_ROOM_FS = ['music', 'vidol'], CO_MOVE_COST = [0, 1e8, 3e8, 6e8];
// v366: 일반 연습실은 레이블도 들인다 (트레이너 자리 — 레이블 연습생 · 오디션 · 그룹 대기실은 그대로 CO_ROOM_FS)
const CO_PRAC_FS = ['music', 'vidol', 'label'];
// 표에 없는 층수(옛 저장을 옮기며 사람이 많아 층을 더 준 사옥)는 가까운 두 줄 사이를 잇는다
function coBldVal(fl, key) {
  const Z = CO_BLD_SIZES, i = Z.findIndex(z => z.fl >= fl);
  if (i === 0) return Z[0][key];
  const a = i < 0 ? Z[Z.length - 2] : Z[i - 1], b = i < 0 ? Z[Z.length - 1] : Z[i];
  return a[key] + (b[key] - a[key]) * (fl - a.fl) / (b.fl - a.fl);
}
function coBldSizeN(fl) { return (CO_BLD_SIZES.slice().reverse().find(z => z.fl <= fl) || CO_BLD_SIZES[0]).n; }
// 표의 값은 광역시(city) 기준이다 (사용자가 본 시안의 '광역시' 값 그대로). 다른 입지는 광역시와의 임대료 배율 차이만큼
function coLocRentR(rid) { return (CO_LOC[rid] || { rent: 1 }).rent / CO_LOC.city.rent; }
function coBldRentOf(fl, rid, f) { return Math.round(coBldVal(fl, 'rent') * coLocRentR(rid) * (CO_OFFICE_F[f] || 1) / 1e4) * 1e4; }
function coBldDepOf(fl, rid) { return Math.round(coBldVal(fl, 'dep') * coLocRentR(rid) / 1e6) * 1e6; }
// v261: 분야마다 시작 금액 배율 (CO_START_F — 레이블은 작은 사무실과 녹음실이면 돼서 절반. 보증금은 그대로라 처음 자본금이 그만큼 적다). f를 안 주면 1배
const CO_START_F = { label: 0.5 };
function coBldStartOf(fl, rid, f) { const k = CO_START_F[f] || 1; return Math.max(CO_SEED * k, Math.round(coBldVal(fl, 'start') * coLocRentR(rid) * k / 1e6) * 1e6); }
// 가장 싼 사옥의 시작 금액 (회사를 차릴 수 있는 가장 적은 돈)
function coBldMinStart(f) { return Math.min(...CO_LOC_ORD.map(r => coBldStartOf(CO_BLD_SIZES[0].fl, r, f))); }
// 처음 있는 방: 로비 + 연습실 1칸 (연습생이 없는 분야는 연습실 대신 사무실 1칸)
function coBldFirstK(f) { return CO_ROOM_FS.includes(f) ? 'prac' : 'office'; }
// 사옥 고르기 선택지 (회사 차리기 · 2단계 화면이 같이 쓴다): 입지 rid에서 규모마다 { fl, n, cells, loc, start, dep, cap0: 처음 자본금, rent, first: 처음 있는 방, ok, why }
function coBldOpts(s, f, rid) {
  return CO_BLD_SIZES.map(z => { const start = coBldStartOf(z.fl, rid, f), dep = coBldDepOf(z.fl, rid); return { fl: z.fl, n: z.n, cells: z.fl * CO_BLD_W, loc: rid, start, dep, cap0: start - dep, rent: coBldRentOf(z.fl, rid, f), first: ['lobby', coBldFirstK(f)], ok: s.money >= start, why: s.money >= start ? '' : `내 돈이 모자라다 (${fmtWon(start)} 필요)` }; });
}
// v198: 자회사는 다른 자회사 사옥에 들어갈 수도 있다 (F.in = 그 사옥 주인 회사). 주인이 없어지면 본사로
function coBld(t, f) { const m = coMainF(t); f = f ? coFk(t, f) : m; const F = t.f[f]; if (f === m || !F) return m; if (F.own) return f; const b = F.in; return b && b !== m && t.f[b] && t.f[b].own ? b : m; }
function coBldFs(t, b) { const m = coMainF(t), L = coFields(t).filter(f => coBld(t, f) === b); return L.includes(m) ? [m].concat(L.filter(x => x !== m)) : L; }
function coBlds(t) { const m = coMainF(t); return [m].concat(coFields(t).filter(f => f !== m && coBld(t, f) === f)); }
// v198: 사옥 이름은 내가 지을 수 있다 (t.bldN[b]). 이름만 바뀌고 다른 것은 그대로
function coBldN0(t, b) { return b === coMainF(t) ? '본사 사옥' : `「${coFName(t, b)}」 사옥`; }
function coBldN(t, b) { return (t.bldN && t.bldN[b]) || coBldN0(t, b); }
// 그 사옥의 데이터 (아직 옮기지 않은 옛 저장이면 null — coFix가 만들어 준다)
function coBldB(t, b) { if (!t || !t.f) return null; const m = coMainF(t); if (!b || b === m || !t.f[b]) return t.bld || null; const F = t.f[b]; return F.own ? F.bld || null : null; }
//   v366: 처음 받은 사무실은 팀을 아직 정하지 않았다 (R.tbd — 사무실에 앉는 첫 직원의 팀이 쓴다)
function coBldMake(f, fl, rid) { const B = { fl, dep: coBldDepOf(fl, rid), rooms: [] }; coRoomNew(B, 'lobby', 1, 0, 0, 1, 0); const R = coRoomNew(B, coBldFirstK(f), 1, 0, 1, 1, 0); if (R.k === 'office') R.tbd = 1; return B; }
// v366: 방을 새 사옥 데이터로 옮겨 적을 때 사무실 팀(team · tf · tbd)이 빠지지 않게
function coRoomCopy(R, o) { const X = Object.assign({ id: R.id, k: R.k, fl: R.fl, x: R.x, w: R.w, lv: R.lv || 1, paid: R.paid || 0 }, o || {}); if (R.k === 'office') { if (R.team !== undefined) X.team = R.team; for (const k of ['tf', 'tbd', 'hd', 'tw1', 'dv']) if (R[k]) X[k] = R[k]; if (R.col !== undefined) X.col = R.col; } if (R.k === 'lab') { if (R.tf) X.tf = R.tf; if (R.rs) X.rs = R.rs; } /* v477 */ return X; }
function coBldRent(t, b) { const B = coBldB(t, b); return B ? coBldRentOf(B.fl, coLocRid(t), b) : 0; }
function coLocRid(t) { return t && CO_LOC[t.loc] ? t.loc : 'metro'; }
// ───── 방 종류 · 크기 · 값 ─────
// 크기 1 · 2 · 3칸 (한 층 안에서 이어진 빈 칸에만). 수용 인원 6 · 14 · 24명 (2칸 하나가 1칸 둘보다 많다). 값 · 유지비는 1칸의 1 · 2.2 · 3.6배
//   로비 · 대표실 · 회의실은 1칸 고정 · 사옥에 하나만. 대표실 · 회의실 · 사무실이 없을 때 그 방에서 하던 일은 로비에서 한다 (일을 방 뒤에 잠그지 않는다)
//   특기 연습실(CO_ROOMS)은 등급 1~3 (CO_EQ 배율). 값 = CO_EQ 설치비 × w × 크기 배율, 등급 올리기 · 넓히기는 차액만. 유지비 = CO_EQ up × w × 크기 배율, 나머지 방은 값의 2%
const CO_RCAP = [0, 6, 14, 24], CO_RSIZE_M = [0, 1, 2.2, 3.6], CO_LOBBY_CAP = 6, CO_RAZE_BACK = 0.3, CO_RUP_RATE = 0.02;
const CO_RLV_N = ['', '기본', '좋은', '최고급'];
// 대표실 · 회의실 · 작업실 · 그룹 대기실 · 로비 · 트레이너 효과 (화면에는 숫자 대신 ↑ · ↓)
//   v366: 회의실의 데모곡 효과를 없앴다 (사용자 2026-12-16 "데모곡 효과는 없애줘") — '팀 효율 ↑'은 2명 이상이 함께 일하는 팀만 (v368 · v369부터 받는 팀이 생긴다)
//   녹음/작업실(+4) · 편집실(편집 몫 +10%)은 그 사옥에 방이 있으면 회사 전체에 (사용자 2026-12-17 답 5) · 방송 · 게임 스튜디오는 방송 · 게임 연습 1.8배 (사옥에 있으면 1.4배)
const CO_CEO_RM = 1.2, CO_WORK_Q = 4, CO_EDIT_RM = 1.1, CO_STUDIO_M = 1.8, CO_STUDIO_K = ['variety', 'game'], CO_WAIT_M = 0.8, CO_WAIT_STAY = 0.05, CO_LOBBY_AUD = 1, CO_TR_NEAR = 1.15;
const CO_RK = {
  lobby: { n: '로비', ic: '🚪', one: 1, fix: 1, cost: 0, eff: '오디션 지원자 ↑' },
  ceo: { n: '대표실', ic: '🏛️', one: 1, fix: 1, cost: 1e8, eff: '대표 일 효과 ↑' },
  meet: { n: '회의실', ic: '🗂️', one: 1, fix: 1, cost: 5000e4, eff: '팀 효율 ↑' },
  office: { n: '사무실', ic: '👔', cost: 3000e4, eff: '' },
  work: { n: '녹음/작업실', ic: '🎼', cost: 1e8, fs: ['music'], eff: '곡 완성도 ↑' },
  edit: { n: '편집실', ic: '✂️', cost: 5000e4, fs: ['mcn'], eff: '편집 ↑' },
  lab: { n: '연구실', ic: '🔬', cost: 1e8, lm: [0, 1, 2.5, 6], eff: '' }, // v477 (cors.js): lm 설비 1 · 2 · 3의 값 배수 (특기 연습실처럼 등급이 있는 방)
  game: { n: '방송 · 게임 스튜디오', ic: '🎮', cost: 1e8, fs: ['vidol'], eff: '방송 · 게임 연습 ↑' }, // v367: 3천만 → 1억 (같은 효과의 연기 · 예능 '좋은'보다 싸게 · '기본'보다 비싸게)
  wait: { n: '그룹 대기실', ic: '🛋️', cost: 5000e4, fs: CO_ROOM_FS, eff: '논란 ↓ · 재계약 ↑ · 구독자 이탈 ↓' },
  prac: { n: '연습실', ic: '🏋️', cost: 1000e4, fs: CO_PRAC_FS, eff: '' },
};
const CO_PRAC_K = ['prac', 'game'].concat(CO_ROOMS.map(r => r.id));
const CO_RKINDS = CO_PRAC_K.concat(['wait', 'work', 'edit', 'lab', 'office', 'meet', 'ceo', 'lobby']);
function coRoomOf(k) { return CO_ROOMS.find(r => r.k.includes(k)); }
// v366: 팀 (기획-v366.md — 사용자 원본 이름). 팀 사무실(R.team = 직업 · R.tf = 회사 분야)에는 그 회사 그 팀만 앉는다. 사내 프로듀서 · 편집자는 '개인 활동' (팀 사무실 없음 — 녹음/작업실 · 편집실)
const CO_TEAM_N = { cast: '인사팀', mkt: '마케팅 팀', anr: 'A&R 팀', pd: '기획 팀', live: '공연 기획 팀', trainer: '트레이닝 팀', hf: '헤드헌터 팀' };
const CO_TEAM_ORD = ['cast', 'mkt', 'anr', 'pd', 'live', 'trainer', 'hf'];
function coRoomCost(r, lv) { return Math.round(CO_EQ.cost[lv] * r.w / 1e6) * 1e6; }
function coRK(k) { const sp = CO_ROOMS.find(r => r.id === k); return sp ? { n: sp.n, ic: sp.ic, sp, fs: sp.fs, cost: coRoomCost(sp, 1), eff: `${sp.k.map(x => SKILLS[x].n).join(' · ')} 연습 ↑` } : CO_RK[k] || CO_RK.prac; }
// 등급 (기본 · 좋은 · 최고급)이 있는 방: 특기 연습실 · 연구실 (v477)
function coRLv(k) { const D = coRK(k); return !!(D.sp || D.lm); }
// 방의 값 (그 크기 · 등급으로 처음부터 들일 때) · 매달 유지비
function coRoomVal(k, w, lv) { const D = coRK(k); return Math.round((D.sp ? CO_EQ.cost[lv || 1] * D.sp.w : D.cost * (D.lm ? D.lm[lv || 1] : 1)) * CO_RSIZE_M[w] / 1e6) * 1e6; }
function coRoomUpOf(k, w, lv) { const D = coRK(k), v = D.sp ? CO_EQ.up[lv || 1] * D.sp.w * CO_RSIZE_M[w] : D.cost * (D.lm ? D.lm[lv || 1] : 1) * CO_RSIZE_M[w] * CO_RUP_RATE; return v > 0 ? Math.max(10e4, Math.round(v / 10e4) * 10e4) : 0; }
function coRoomUp1(R) { return coRoomUpOf(R.k, R.w, R.lv); }
function coRoomCap(R) { return R.k === 'lobby' ? CO_LOBBY_CAP : R.k === 'ceo' || R.k === 'meet' || R.k === 'lab' ? 0 : CO_RCAP[R.w] || 0; } // v477: 연구실의 자리는 담당 자리 (cors.js CORS.seat) — 사람이 앉는 방이 아니다
function coRoomCapW(k, w) { return coRoomCap({ k, w }); }
function coRoomSzN(k, w) { return k === 'lab' ? `담당 ${CORS.seat[w]}명` : coRoomCapW(k, w) ? `${coRoomCapW(k, w)}명` : ''; }
function coRoomLvN(R) { return coRLv(R.k) ? CO_RLV_N[R.lv || 1] : ''; }
// 방 이름: 같은 종류가 여럿이면 번호를 붙인다 ('댄스 연습실 2')
//   v366: 사무실은 쓰는 팀을 붙인다 ('사무실 (마케팅 팀)' — 한 사옥에 회사가 여럿이면 회사 분야까지)
//   R을 주면 그 사무실의 팀 번호까지 (v384 — 같은 팀 사무실이 둘 이상일 때)
function coTeamN(t, b, job, f, R) { const n = R && t && t.f ? coTmN(t, f || coBldFs(t, b)[0], job, R.id) : CO_TEAM_N[job] || ''; return n && f && t && b && coBldFs(t, b).length > 1 && CO_FIELDS[f] ? `${CO_FIELDS[f].n} ${n}` : n; }
function coRoomName(t, b, R) {
  const B = coBldB(t, b), L = B ? B.rooms.filter(x => x.k === R.k && !x.team) : [R], i = L.indexOf(R);
  if (R.k === 'office' && R.team) return `사무실 (${coTeamN(t, b, R.team, R.tf, R)})`; // v384: 번호는 팀 이름에 ('마케팅 2팀')
  const n = coRK(R.k).n;
  return n + (L.length > 1 && i > 0 ? ` ${i + 1}` : '');
}
function coRoomNew(B, k, w, fl, x, lv, paid, team, tf) { const R = { id: 'r' + U.uid(), k, fl, x, w, lv: lv || 1, paid: paid || 0 }; if (k === 'office' && team !== undefined) { R.team = team || null; if (team && tf) R.tf = tf; } if (k === 'lab' && tf) R.tf = tf; B.rooms.push(R); return R; }
function coRoomById(t, b, id) { const B = coBldB(t, b); return (B && id && B.rooms.find(R => R.id === id)) || null; }
function coRoomHas(t, b, k) { const B = coBldB(t, b); return !!B && B.rooms.some(R => R.k === k); }
// 유지비: b를 주면 그 사옥 것, 안 주면 모든 사옥 합
function coRoomUpB(t, b) { const B = coBldB(t, b); return B ? B.rooms.reduce((a, R) => a + coRoomUp1(R), 0) : 0; }
function coRoomUp(t) { return coBlds(t).reduce((a, b) => a + coRoomUpB(t, b), 0); }
// ───── 칸 ─────
// 층마다 4칸: [방 | null] (아래층부터)
function coBldGrid(B) { const G = []; for (let f = 0; f < B.fl; f++) G.push(new Array(CO_BLD_W).fill(null)); for (const R of B.rooms) for (let i = 0; i < R.w; i++) if (G[R.fl] && R.x + i < CO_BLD_W) G[R.fl][R.x + i] = R; return G; }
function coBldFreeN(B) { return B.fl * CO_BLD_W - B.rooms.reduce((a, R) => a + R.w, 0); }
function coCellsFree(B, fl, x, w) { if (fl < 0 || fl >= B.fl || x < 0 || x + w > CO_BLD_W) return false; const G = coBldGrid(B); for (let i = 0; i < w; i++) if (G[fl][x + i]) return false; return true; }
// 빈 칸이 w칸 이어진 자리 (아래층 · 왼쪽부터)
function coBldSpot(B, w) { for (let f = 0; f < B.fl; f++) for (let x = 0; x + w <= CO_BLD_W; x++) if (coCellsFree(B, f, x, w)) return { fl: f, x }; return null; }
// 그 자리(fl, x)에서 오른쪽으로 이어진 빈 칸 수 (증축 창에서 고를 수 있는 크기)
function coCellsRun(B, fl, x) { let n = 0; while (n < 3 && coCellsFree(B, fl, x + n, 1)) n++; return n; }
// ───── 증축 · 넓히기 · 등급 올리기 · 허물기 ─────
// 돈은 사옥 주인 회사 자본금에서. fl · x를 안 주면 아래층 왼쪽부터 빈자리에 들인다
//   v367: lv — 특기 연습실을 처음부터 그 등급으로 들일 때 (기본 1 · 좋은 2 · 최고급 3 — 다른 방은 늘 1)
function coBuildLv(k, lv) { return coRLv(k) ? U.clamp(lv || 1, 1, 3) : 1; }
function coBuildWhy(s, t, b, k, w, fl, x, lv) {
  const B = coBldB(t, b), D = coRK(k);
  if (!B) return '사옥이 없다';
  if (k === 'lobby') return '이미 있다';
  if (D.fs && !coBldFs(t, b).some(f => D.fs.includes(f))) return `${D.fs.map(f => CO_FIELDS[f].n).join(' · ')}가 쓰는 방이다`;
  if (D.one && B.rooms.some(R => R.k === k)) return '이미 있다';
  if (D.fix && w !== 1) return '한 칸짜리 방이다';
  if (!(w >= 1 && w <= 3)) return '한 칸에서 세 칸까지다';
  if (fl != null ? !coCellsFree(B, fl, x, w) : !coBldSpot(B, w)) return fl != null ? '빈 칸이 모자라다' : coBldFreeN(B) >= w ? `한 층에 빈 칸 ${w}칸이 이어진 자리가 없다` : '빈 칸이 모자라다';
  const c = coRoomVal(k, w, coBuildLv(k, lv));
  if (coM(t, b) < c) return `자본금이 모자라다 (${fmtWon(c)} 필요)`;
  return '';
}
// 증축 선택지 (2단계 증축 창): 방 종류마다 { k, n, ic, w, price, up, cap, eff, ok, why }. 그 사옥에서 쓸 수 없는 방은 뺀다
//   v367: sp — 특기 연습실 (누르면 등급을 고른다 — coBuildLvOpts. 값 · 유지비는 기본 등급)
function coBuildList(s, t, b, w, fl, x) {
  const fs = coBldFs(t, b);
  return CO_RKINDS.filter(k => { const D = coRK(k); return !D.fs || fs.some(f => D.fs.includes(f)); }).map(k => {
    const D = coRK(k), ww = D.fix ? 1 : w, why = coBuildWhy(s, t, b, k, ww, fl, x);
    return { k, n: D.n, ic: D.ic, w: ww, price: coRoomVal(k, ww, 1), up: coRoomUpOf(k, ww, 1), cap: coRoomCapW(k, ww), eff: D.eff, ok: !why, why, sp: coRLv(k), sz: coRoomSzN(k, ww) };
  });
}
// v367: 특기 연습실 등급 고르기 (대표 화면 증축 팝업 · 회사 창 co_build_lv): 등급마다 { lv, n, mult: 연습 배율, price, up, ok, why }
function coBuildLvOpts(s, t, b, k, w, fl, x) { return [1, 2, 3].map(lv => { const why = coBuildWhy(s, t, b, k, w, fl, x, lv); return { lv, n: CO_RLV_N[lv], mult: coRMul(k, lv), price: coRoomVal(k, w, lv), up: coRoomUpOf(k, w, lv), ok: !why, why }; }); }
//   v366: 사무실은 쓸 팀(team = 직업 · tf = 회사 분야)을 정해 들인다 ('나중에 정하기'는 team null — 정할 때까지 아무도 안 앉는다)
//   v367: lv — 특기 연습실을 처음부터 좋은 · 최고급으로 (값은 그 등급 값 그대로 — 기본으로 들여 올린 것과 같은 돈)
function coBuild(s, t, b, k, w, fl, x, team, tf, lv) {
  lv = coBuildLv(k, lv);
  if (coBuildWhy(s, t, b, k, w, fl, x, lv)) return '';
  const B = coBldB(t, b), c = coRoomVal(k, w, lv);
  if (fl == null) { const p = coBldSpot(B, w); fl = p.fl; x = p.x; }
  coOut(t, c, '사옥 증축', b);
  //   team을 주지 않으면 (이벤트 co_build · 자동 증축이 팀 없이 들일 때) 팀을 아직 정하지 않은 사무실 — 처음 앉는 직원의 팀이 쓴다 (R.tbd)
  const R = coRoomNew(B, k, w, fl, x, lv, c, k === 'office' ? team || null : undefined, tf), n = coRoomName(t, b, R);
  if (k === 'office' && team === undefined) R.tbd = 1;
  if (k === 'lab') { R.tf = coRsF(t, b, R); coRsRW(R); } // v477
  coSeatSettle(s, t, b, R);
  return `${coBldN(t, b)} ${fl + 1}층에 ${josa(n, '을를')} 들였다 (${coRLv(k) ? `${CO_RLV_N[lv]} · ` : ''}${w}칸${coRoomSzN(k, w) ? ` · ${coRoomSzN(k, w)}` : ''} · ${fmtWon(c)}).`;
}
// v366: 사무실을 쓸 팀 정하기 · 바꾸기 (비어 있는 사무실만 — 사람이 있으면 먼저 옮긴다). 그 사옥에 있는 회사의 팀 [{ job, f, n: 팀 이름 }]
function coOfficeTeams(s, t, b) { const L = []; for (const f of coBldFs(t, b)) for (const job of CO_TEAM_ORD) if ((CO_NEW_JOBS[f] || []).includes(job)) L.push({ job, f, n: coTeamN(t, b, job, f) }); return L; }
function coOfficeSetWhy(s, t, b, R) { return R.k !== 'office' ? '사무실이 아니다' : (coBldOcc(s, t, b)[R.id] || 0) > 0 ? '사람이 있다' : ''; }
function coOfficeSet(s, t, b, R, job, f) {
  if (coOfficeSetWhy(s, t, b, R)) return '';
  coTmDrop(s, t, R); delete R.tbd; R.team = job || null; if (job && f) R.tf = f; else delete R.tf;
  coSeatSettle(s, t, b, R);
  return job ? `사무실을 ${josa(coTeamN(t, b, job, f, R), '이가')} 쓰기로 했다.` : '사무실을 쓸 팀을 비웠다.';
}
// 넓힐 수 있는 쪽: 오른쪽 칸이 비었으면 오른쪽(1), 아니면 왼쪽(-1). 둘 다 막혔으면 0
function coWidenDir(B, R) { return coCellsFree(B, R.fl, R.x + R.w, 1) ? 1 : coCellsFree(B, R.fl, R.x - 1, 1) ? -1 : 0; }
function coWidenCost(R) { return R.w >= 3 ? 0 : Math.max(0, coRoomVal(R.k, R.w + 1, R.lv) - coRoomVal(R.k, R.w, R.lv)); }
function coWidenWhy(s, t, b, R) {
  const B = coBldB(t, b);
  if (coRK(R.k).fix) return '한 칸짜리 방이다';
  if (R.w >= 3) return '가장 큰 크기다';
  if (!coWidenDir(B, R)) return '옆 칸이 비어 있지 않다';
  if (coM(t, b) < coWidenCost(R)) return `자본금이 모자라다 (${fmtWon(coWidenCost(R))} 필요)`;
  return '';
}
function coWiden(s, t, b, R) {
  if (coWidenWhy(s, t, b, R)) return '';
  const B = coBldB(t, b), c = coWidenCost(R), n = coRoomName(t, b, R);
  coOut(t, c, '사옥 증축', b);
  if (coWidenDir(B, R) < 0) R.x--;
  R.w++; R.paid = (R.paid || 0) + c;
  coSeatSettle(s, t, b, R);
  return `${josa(n, '을를')} ${R.w}칸으로 넓혔다 (${coRoomSzN(R.k, R.w)} · ${fmtWon(c)}).`;
}
function coUpgCost(R) { return R.lv >= 3 ? 0 : coRoomVal(R.k, R.w, R.lv + 1) - coRoomVal(R.k, R.w, R.lv); }
function coUpgWhy(s, t, b, R) {
  if (!coRLv(R.k)) return '등급이 없는 방이다';
  if (R.lv >= 3) return '최고 등급이다';
  if (coM(t, b) < coUpgCost(R)) return `자본금이 모자라다 (${fmtWon(coUpgCost(R))} 필요)`;
  return '';
}
function coUpg(s, t, b, R) {
  if (coUpgWhy(s, t, b, R)) return '';
  const c = coUpgCost(R), D = coRK(R.k);
  coOut(t, c, '사옥 증축', b);
  R.lv++; R.paid = (R.paid || 0) + c;
  return `${josa(coRoomName(t, b, R), '을를')} '${CO_RLV_N[R.lv]}' 등급으로 올렸다. ${D.sp ? `${D.sp.k.map(k => SKILLS[k].n).join(' · ')} 연습이 더 빨라진다` : `이제 ${R.lv}단계까지 연구할 수 있다`}. (${fmtWon(c)})`;
}
// 허물기: 빈 칸으로 돌아간다. 들인 값의 30%를 돌려받는다. 안에 사람이 있으면 다른 방으로 옮긴 뒤에만
//   v367: 들인 값을 적지 않은 아주 옛 방은 0 (지금 값의 30%를 받으면 큰돈 뒤 값이 불어난다)
function coRazeBack(R) { return Math.round((R.paid || 0) * CO_RAZE_BACK / 1e5) * 1e5; }
function coRazeWhy(s, t, b, R) {
  if (R.k === 'lobby') return '로비는 허물 수 없다';
  if ((coBldOcc(s, t, b)[R.id] || 0) > 0) return '안에 있는 사람을 먼저 다른 방으로 옮긴다';
  return '';
}
function coRaze(s, t, b, R) {
  if (coRazeWhy(s, t, b, R)) return '';
  const B = coBldB(t, b), n = coRoomName(t, b, R), back = coRazeBack(R);
  coRsDrop(s, t, R); B.rooms = B.rooms.filter(x => x !== R); coTmDrop(s, t, R);
  coIn(t, back, '방 처분', b);
  return `${josa(n, '을를')} 허물었다.${back ? ` (돌려받은 돈 ${fmtWon(back)})` : ''}`;
}
// ───── 사람 자리 ─────
// 자리 하나(u) = 그룹 · 기수(통째로) 또는 사람 한 명(연습생 · 직원 · 크리에이터)
// 들어갈 수 있는 방: 연습생 → 연습실 · 특기 연습실 / 그룹 → 연습실 · 특기 연습실 · 그룹 대기실 / 트레이너 → 연습실 · 특기 연습실 · 사무실
//   사내 프로듀서 → 작업실 · 사무실 / 그 밖의 직원 · 크리에이터 → 사무실. 직원은 사무실에 자리가 없으면 로비에 임시로 앉는다 (6명까지)
//   캐스팅 디렉터 · 마케터(첫 한 명)는 어느 회사에나 있어야 해서, 로비가 꽉 차도 로비에 앉는다 (방 때문에 못 뽑는 일이 없게)
// v366 (기획-v366.md): 사무실은 팀마다 (그 회사 그 팀만 — 트레이너는 트레이닝 팀 사무실) · 사내 프로듀서는 녹음/작업실 · 편집자는 편집실 (없으면 로비)
//   MCN 크리에이터는 회사에 출근하지 않아 자리를 쓰지 않는다 (사용자 2026-12-17 답 2) · 그룹 대기실은 한 방에 한 그룹
//   팀이 아직 없는 사무실(R.tbd — 처음 받은 사무실 · 예전 저장)은 사무실에 앉는 첫 직원의 팀이 쓴다. '나중에 정하기'로 지은 사무실(R.team null)은 정할 때까지 비어 있다
const CO_MUST_JOBS = ['cast', 'mkt'];
function coIsGrpU(u) { return !!u && Array.isArray(u.members); }
function coSeatOf(u) { return coIsGrpU(u) ? u.rm || null : (u.co && u.co.rm) || null; }
function coSeatSet(u, id) { const o = coIsGrpU(u) ? u : u.co; if (!o) return; if (id) o.rm = id; else delete o.rm; }
function coUnitN(s, u) { return coIsGrpU(u) ? Math.max(1, coP(s, u.members).length) : 1; }
function coUnitF(t, u) { return coIsGrpU(u) ? coGF(u) : u.co.kind === 'cr' ? 'mcn' : u.co.role === 'staff' || u.co.role === 'cand' && u.co.job ? coStaffF(t, u) : u.co.f || coXF(u); }
function coUnitB(t, u) { return coBld(t, coUnitF(t, u)); }
function coUnitKey(u) { return (coIsGrpU(u) ? 'g:' : 'p:') + u.id; }
function coUnitByKey(s, k) { const id = String(k).slice(2); return String(k)[0] === 'g' ? coGroup(s, id) || null : (s.people[id] && s.people[id].co ? s.people[id] : null); }
function coUnitName(u) { return coIsGrpU(u) ? `「${u.name}」` : u.name; }
function coUnitWhat(s, u) { const c = u.co; return coIsGrpU(u) ? u.solo ? coGrpKN(u) : `${coKindN(u.kind)} ${(u.gen || u.v0) && u.kind === 'vt' ? '기수' : '그룹'} · ${coUnitN(s, u)}명` : c.kind === 'cr' ? '크리에이터' : c.job ? coStaffN(u) : `${coKindN(c.kind)} 연습생`; }
function coUnitKinds(u) {
  if (coIsGrpU(u)) return CO_PRAC_K.concat(['wait']);
  const c = u.co || {};
  if (c.kind === 'cr') return [];
  if (!c.job) return CO_PRAC_K;
  if (coTeamOf(c.job) === 'trainer') return CO_PRAC_K.concat(['office', 'lobby']);
  if (c.job === 'prod') return ['work', 'lobby'];
  if (c.job === 'edit') return ['edit', 'lobby'];
  return ['office', 'lobby'];
}
// 사람이 원래 앉을 방 종류 (자리가 모자라 방을 늘릴 때): 그룹 · 연습생 · 트레이너 → 연습실, 사내 프로듀서 → 녹음/작업실, 편집자 → 편집실, 그 밖 직원 → 그 팀 사무실
function coUnitHome(u) { if (coIsGrpU(u) || !u.co.job || coTeamOf(u.co.job) === 'trainer') return 'prac'; return u.co.job === 'prod' ? 'work' : u.co.job === 'edit' ? 'edit' : 'office'; }
// 그 사무실을 쓸 수 있나 (팀 · 회사가 맞거나, 팀이 아직 없는 처음 사무실이 비어 있을 때)
function coOfficeOk(u, R, used) { const c = !coIsGrpU(u) && u.co; if (!c || !c.job) return false; if (R.team) return R.team === coTeamOf(c.job) && (!R.tf || !c.f || R.tf === c.f); return !!R.tbd && !used; }
// 앉을 때: 팀이 없던 처음 사무실이면 그 사람 팀의 사무실이 된다
function coSeatTake(u, R) { if (R && R.k === 'office' && !R.team && R.tbd && !coIsGrpU(u) && u.co.job) { R.team = coTeamOf(u.co.job); if (u.co.f) R.tf = u.co.f; delete R.tbd; } }
// 방 줄 세우기: 그룹 → 연습생 → 트레이너 → 그 밖 (큰 덩어리부터 자리를 잡는다)
function coUnitRank(u) { return coIsGrpU(u) ? 3 : !u.co.job && u.co.kind !== 'cr' ? 2 : coTeamOf(u.co.job) === 'trainer' ? 1 : 0; }
// 그 사옥에 있는 자리들 (프로젝트 그룹은 뺀다 — 멤버가 원래 그룹과 함께 있다)
function coBldUnits(s, t, b) {
  const G = (t.groups || []).filter(g => !g.proj && !g.lf && coBld(t, coGF(g)) === b); // v261: 레이블 음악가는 사옥 방에 앉지 않는다
  return G.concat(coP(s, (t.tr || []).concat(t.staff || [])).filter(x => !x.co.hdv && coUnitB(t, x) === b)); // v366: 크리에이터는 자리를 쓰지 않는다 · v394: 본부장도 (전문 CEO처럼)
}
// 방마다 지금 있는 사람 수 { 방 id: 명 }
function coBldOcc(s, t, b, skip) { const occ = {}; for (const u of coBldUnits(s, t, b)) { const id = coSeatOf(u); if (id && !(skip && skip(u))) occ[id] = (occ[id] || 0) + coUnitN(s, u); } return occ; }
function coRoomUnits(s, t, b, R) { return coBldUnits(s, t, b).filter(u => coSeatOf(u) === R.id); }
function coBldUnseated(s, t, b) { const B = coBldB(t, b); return B ? coBldUnits(s, t, b).filter(u => !coRoomById(t, b, coSeatOf(u))) : []; }
// 그 방에 들어갈 수 있나 (used: 그 방에 이미 있는 사람 수)
function coSeatFit(s, u, R, used) {
  if (!coUnitKinds(u).includes(R.k)) return false;
  if (R.k === 'office' && !coOfficeOk(u, R, used)) return false;
  if (R.k === 'wait' && (used || 0) > 0) return false; // v366: 그룹 대기실은 한 방에 한 그룹
  if (coRoomCap(R) - (used || 0) >= coUnitN(s, u)) return true;
  return R.k === 'lobby' && !coIsGrpU(u) && CO_MUST_JOBS.includes(u.co.job) && !(CO_MULTI.includes(u.co.job) && coStaff(s, u.co.job, u.co.f).some(x => x !== u)); // v368: 여러 명이 되는 마케터는 혼자일 때만
}
// 옮길 수 없는 까닭 (옮길 수 있으면 '')
function coSeatWhy(s, t, u, R, occ) {
  if (!coUnitKinds(u).includes(R.k)) { const c = u.co || {}; return coIsGrpU(u) ? '그룹은 연습실 · 그룹 대기실에만 둔다' : c.kind === 'cr' ? '크리에이터는 사옥에 자리가 없다' : !c.job ? '연습생은 연습실에만 둔다' : c.job === 'trainer' ? '트레이너는 연습실 · 트레이닝 팀 사무실에 둔다' : c.job === 'prod' ? '사내 프로듀서는 녹음/작업실에 둔다' : c.job === 'edit' ? '편집자는 편집실에 둔다' : '스태프는 사무실에 둔다'; }
  if (coSeatOf(u) === R.id) return '지금 있는 방이다';
  occ = occ || coBldOcc(s, t, coUnitB(t, u));
  if (R.k === 'office' && !coOfficeOk(u, R, occ[R.id] || 0)) return R.team ? `${coTeamN(t, coUnitB(t, u), R.team, R.tf, R)} 사무실이다` : R.tbd ? '방이 꽉 찼다' : '팀을 정하지 않은 사무실이다';
  if (R.k === 'wait' && (occ[R.id] || 0) > 0) return '다른 그룹이 쓰고 있다';
  if (!coSeatFit(s, u, R, occ[R.id] || 0)) { const free = Math.max(0, coRoomCap(R) - (occ[R.id] || 0)); return coIsGrpU(u) ? `그룹 ${coUnitN(s, u)}명이 함께 들어갈 자리가 없다 (빈자리 ${free}명)` : '방이 꽉 찼다'; }
  return '';
}
// 알맞은 정도: 특기가 맞는 방 → 연습실 → 그 밖
function coTopSk(x) { return coSkillsOf(x).sort((a, b) => lv(x, b) - lv(x, a))[0] || null; }
function coSeatScore(s, u, R) {
  const sp = coRK(R.k).sp;
  if (coIsGrpU(u)) {
    if (!sp) return R.k === 'prac' ? 60 : 20;
    const P = coP(s, u.members), m = P.filter(x => sp.k.some(k => has(x, k))).length / Math.max(1, P.length), mk = u.kind === 'vt' ? 'variety' : u.kind === 'band' ? 'guitar' : 'dance';
    return m > 0 ? 100 + 40 * m + (sp.k.includes(mk) ? 30 : 0) + R.lv * 10 : 30;
  }
  const c = u.co;
  if (c.kind === 'cr') return 0;
  //   v366: 방송 · 게임 스튜디오 (등급 없는 방 — 특기 맞는 사람은 특기 연습실 1등급처럼)
  const st = R.k === 'game', stk = k => CO_STUDIO_K.includes(k);
  if (!c.job) { if (st) return stk(coTopSk(u)) ? 160 : CO_STUDIO_K.some(k => has(u, k)) ? 110 : 30; if (!sp) return 60; return sp.k.includes(coTopSk(u)) ? 150 + R.lv * 10 : sp.k.some(k => has(u, k)) ? 100 + R.lv * 10 : 30; }
  if (c.job === 'trainer') return st ? (stk(c.k) ? 160 : 20) : sp ? (sp.k.includes(c.k) ? 150 + R.lv * 10 : 20) : R.k === 'prac' ? 60 : R.k === 'office' ? 40 : 10;
  if (c.job === 'prod') return R.k === 'work' ? 100 : 10;
  if (c.job === 'edit') return R.k === 'edit' ? 100 : 10;
  return R.k === 'office' ? (R.team ? 100 : 90) : 10;
}
// 자리가 있는 방 가운데 가장 알맞은 방 (같으면 빈자리가 적은 방부터 채운다 — 큰 방은 그룹 몫으로 남긴다)
function coSeatPickIn(s, u, rooms, occ) {
  let best = null, bs = -1, bf = 0;
  for (const R of rooms) {
    const used = occ[R.id] || 0;
    if (!coSeatFit(s, u, R, used)) continue;
    const sc = coSeatScore(s, u, R), free = coRoomCap(R) - used;
    if (sc > bs || (sc === bs && free < bf)) { best = R; bs = sc; bf = free; }
  }
  return best;
}
function coSeatPick(s, t, u, occ) { const b = coUnitB(t, u), B = coBldB(t, b); return B ? coSeatPickIn(s, u, B.rooms, occ || coBldOcc(s, t, b)) : null; }
// 새로 들어온 사람을 알맞은 방에 넣는다. 돌려주는 값: 들어간 방 (자리가 없으면 null)
function coSeatAuto(s, t, u, occ) { const R = coSeatPick(s, t, u, occ); coSeatTake(u, R); coSeatSet(u, R ? R.id : null); return R; }
// 플레이어가 옮긴다 (사람 · 그룹 → 방)
function coSeatMove(s, t, u, R) {
  if (coSeatWhy(s, t, u, R)) return '';
  coSeatTake(u, R); coSeatSet(u, R.id); if (!coIsGrpU(u) && u.co && u.co.job) coTmHeads(s, t, u.co.f || coMainF(t), u.co.job); // v384: 다른 팀으로 옮기면 두 팀의 팀장을 다시 적는다
  const n = coRoomName(t, coUnitB(t, u), R);
  return `${josa(coUnitName(u), '을를')} ${n}${josa(n, '으로').slice(n.length)} 옮겼다.`;
}
// 옮길 수 있는 방 목록 (2단계 방 창의 '옮기기'): [{ R, name, n, cap, ok, why }]
function coSeatTargets(s, t, u) {
  const b = coUnitB(t, u), B = coBldB(t, b); if (!B) return [];
  const occ = coBldOcc(s, t, b);
  return B.rooms.filter(R => coRoomCap(R) > 0).map(R => { const why = coSeatWhy(s, t, u, R, occ); return { R, name: coRoomName(t, b, R), n: occ[R.id] || 0, cap: coRoomCap(R), ok: !why, why }; });
}
// 빈자리 수: 그 사옥에서 kinds 방들의 빈자리 합
function coSeatFreeN(s, t, b, kinds, occ) { const B = coBldB(t, b); if (!B) return 99; occ = occ || coBldOcc(s, t, b); return B.rooms.filter(R => kinds.includes(R.k)).reduce((a, R) => a + Math.max(0, coRoomCap(R) - (occ[R.id] || 0)), 0); }
// 연습생이 더 들어갈 자리 (그 회사가 든 사옥의 연습실 · 특기 연습실)
function coTrSeat(s, t, f) { return coSeatFreeN(s, t, coBld(t, f), CO_PRAC_K); }
// 그 직원(job)이 더 들어갈 자리. 캐스팅 디렉터와 첫 마케터는 늘 자리가 있다 (v368: 둘째 마케터부터는 방 빈자리가 있어야 한다)
//   v366: 사무실은 그 회사 그 팀 사무실(과 팀이 아직 없는 빈 처음 사무실)만 센다
function coStaffSeat(s, t, f, job) {
  if (CO_MUST_JOBS.includes(job) && !(CO_MULTI.includes(job) && coStaff(s, job, f).length)) return 99; // v368: 마케터는 첫 한 명만 (둘째부터는 방 빈자리만큼)
  const b = coBld(t, f), B = coBldB(t, b); if (!B) return 99;
  const u = { co: { job: job || 'x', f, role: 'staff' } }, K = coUnitKinds(u), occ = coBldOcc(s, t, b);
  return B.rooms.filter(R => K.includes(R.k) && (R.k !== 'office' || coOfficeOk(u, R, occ[R.id] || 0))).reduce((a, R) => a + Math.max(0, coRoomCap(R) - (occ[R.id] || 0)), 0);
}
const CO_SEAT_NO = '방이 꽉 찼다 (대표 화면 사옥에서 방을 넓히거나 새로 들인다)';
// 없는 방 · 들어갈 수 없는 방에 있는 사람은 자리를 빼고, 자리가 없는 사람을 알맞은 방에 넣는다. 돌려주는 값: 끝내 자리를 못 잡은 수
function coSeatFix(s, t) {
  let bad = 0;
  for (const b of coBlds(t)) {
    const B = coBldB(t, b); if (!B) continue;
    const L = coBldUnits(s, t, b), gw = {};
    //   v366: 예전 저장의 팀 없는 사무실은 처음 사무실처럼 (앉은 첫 직원 팀) · 다른 팀 사무실에 있는 사람 · 한 대기실의 둘째 그룹은 자리를 뺀다
    for (const R of B.rooms) if (R.k === 'office' && R.team === undefined && !R.tbd) R.tbd = 1;
    for (const u of L) { const id = coSeatOf(u); if (!id) continue; const R = B.rooms.find(x => x.id === id); if (R && R.k === 'office' && R.tbd && !coIsGrpU(u)) coSeatTake(u, R); if (!R || !coUnitKinds(u).includes(R.k) || (R.k === 'office' && !coOfficeOk(u, R, 0)) || (R.k === 'wait' && gw[R.id])) coSeatSet(u, null); else if (R.k === 'wait') gw[R.id] = 1; }
    const W = L.filter(u => !coSeatOf(u)); if (!W.length) continue;
    const occ = coBldOcc(s, t, b);
    W.sort((a, c) => coUnitRank(c) - coUnitRank(a) || coUnitN(s, c) - coUnitN(s, a));
    for (const u of W) { const R = coSeatAuto(s, t, u, occ); if (R) occ[R.id] = (occ[R.id] || 0) + coUnitN(s, u); else bad++; }
  }
  for (const g of t.groups || []) if (!g.proj) for (const x of coP(s, g.members)) if (x.co.rm) delete x.co.rm;
  for (const x of coP(s, t.crs)) if (x.co.rm) delete x.co.rm; // v366: 크리에이터는 자리가 없다
  return bad;
}
// 방을 들이거나 넓힌 뒤: 로비에 임시로 앉은 직원 가운데 새 방이 더 알맞은 사람이 옮겨 앉고, 자리가 없던 사람이 들어간다
function coSeatSettle(s, t, b, R) {
  if (R && R.k !== 'lobby') { const B = coBldB(t, b), lob = B.rooms.find(x => x.k === 'lobby'), occ = coBldOcc(s, t, b); if (lob) for (const u of coRoomUnits(s, t, b, lob)) if (coSeatFit(s, u, R, occ[R.id] || 0) && coSeatScore(s, u, R) > coSeatScore(s, u, lob)) { coSeatTake(u, R); coSeatSet(u, R.id); occ[R.id] = (occ[R.id] || 0) + 1; } }
  coSeatFix(s, t);
}
// ───── 그룹은 통째로 한 방에 ─────
// 멤버(ids)가 모두 함께 들어갈 방을 찾는다. 바로 들어갈 방이 없으면 그 방에 있던 연습생 · 트레이너를 다른 방으로 옮겨 자리를 낸다
// 돌려주는 값: { R, moves: [[사람, 방]] } (없으면 null). g: 이미 있는 그룹을 다시 앉힐 때
function coGrpPlan(s, t, b, ids, kind, g) {
  const B = coBldB(t, b); if (!B) return null;
  const mem = new Set(ids), u0 = g || { members: ids, kind }, n = coUnitN(s, u0), L = coBldUnits(s, t, b);
  const occ = coBldOcc(s, t, b, u => u === g || (!coIsGrpU(u) && mem.has(u.id)));
  const C = B.rooms.filter(R => coUnitKinds(u0).includes(R.k) && coRoomCap(R) >= n).sort((a, c) => coSeatScore(s, u0, c) - coSeatScore(s, u0, a));
  for (const R of C) if (coSeatFit(s, u0, R, occ[R.id] || 0)) return { R, moves: [] };
  for (const R of C) {
    if (R.k === 'wait') continue; // v366: 대기실은 다른 그룹을 옮겨 자리를 내지 않는다
    const o2 = Object.assign({}, occ), moves = []; let need = n - (coRoomCap(R) - (o2[R.id] || 0));
    for (const u of L.filter(u => !coIsGrpU(u) && !mem.has(u.id) && coSeatOf(u) === R.id)) {
      if (need <= 0) break;
      const R2 = coSeatPickIn(s, u, B.rooms.filter(x => x !== R), o2); if (!R2) continue;
      moves.push([u, R2]); o2[R2.id] = (o2[R2.id] || 0) + 1; o2[R.id]--; need--;
    }
    if (need <= 0) return { R, moves };
  }
  return null;
}
// 새로 만든 그룹을 방에 넣는다 (멤버가 따로 앉던 자리는 비운다)
function coGrpSeat(s, t, g) {
  const b = coBld(t, coGF(g)); if (!coBldB(t, b)) return true;
  const P = coGrpPlan(s, t, b, g.members, g.kind, g);
  for (const x of coP(s, g.members)) delete x.co.rm;
  if (!P) { delete g.rm; return false; }
  for (const [u, R] of P.moves) { coSeatTake(u, R); coSeatSet(u, R.id); }
  g.rm = P.R.id; return true;
}
const coGrpNoFit = n => `${n}명이 함께 들어갈 방이 없다 (대표 화면 사옥에서 연습실을 넓히거나 새로 들인다)`;
// 그 멤버로 그룹을 만들 수 있나 — 보기만 한다 (자동 증축을 켠 사옥이면 만들 때 방을 늘려 보니 막지 않는다)
function coGrpFitWhy(s, t, kind, ids) { const b = coBld(t, coFOfKind(kind)); return !coBldB(t, b) || coGrpPlan(s, t, b, ids, kind) || coBldAutoOn(s, t, b) ? '' : coGrpNoFit(ids.length); }
// 그 멤버로 그룹을 만들 수 있나 (함께 들어갈 방). 자동 증축을 켰으면 그 자리에서 방을 넓히거나 들여 본다. 돌려주는 값: 못 만드는 까닭
function coGrpFitTry(s, t, kind, ids) {
  const b = coBld(t, coFOfKind(kind)); if (!coBldB(t, b)) return '';
  if (coGrpPlan(s, t, b, ids, kind)) return '';
  if (coBldAutoOn(s, t, b)) {
    const mem = new Set(ids), r = coBldGrow(s, t, b, { who: 'grp', n: ids.length }, coBldKeep(s, t, b), coBldOcc(s, t, b, u => !coIsGrpU(u) && mem.has(u.id)));
    if (r) { addLog(s, r, 'career'); if (coGrpPlan(s, t, b, ids, kind)) return ''; }
  }
  return coGrpNoFit(ids.length);
}
// ───── 자리가 모자랄 때 방 늘리기 (자동 증축 · CEO가 같이 쓴다) ─────
// need: { who: 'tr'(연습생) | 'grp'(그룹이 함께 들어갈 방) | 'staff'(직원 · 크리에이터), n: 더 있어야 하는 자리 }
// 있는 방 넓히기 · 새 방 들이기 가운데 자리 하나에 가장 싸게 먹히는 길을 고른다. keep: 내고도 남겨 둘 자본금. 돌려주는 값: 한 일 (못 했으면 '')
function coBldGrow(s, t, b, need, keep, occ) {
  const B = coBldB(t, b); if (!B) return '';
  occ = occ || coBldOcc(s, t, b);
  //   v366: 직원 자리는 그 사람이 원래 앉을 방 (팀 사무실 · 녹음/작업실 · 편집실 — need.u)으로 늘린다. 다른 팀 사무실은 넓히지 않는다
  const st = need.who === 'staff', hu = st && need.u, nk = st ? (hu ? coUnitHome(hu) : 'office') : 'prac', kinds = st ? [nk] : CO_PRAC_K, O = [];
  const team = nk === 'office' && hu ? coTeamOf(hu.co.job) : null, tf = team ? hu.co.f || null : null;
  if (!st && !coBldFs(t, b).some(f => CO_ROOM_FS.includes(f))) return '';
  if (st && coRK(nk).fs && !coBldFs(t, b).some(f => coRK(nk).fs.includes(f))) return '';
  for (const R of B.rooms) {
    //   v367: 자동 증축 · CEO는 특기 연습실을 넓히지 않는다 (큰돈 — 자리는 일반 연습실로)
    if (!kinds.includes(R.k) || coRK(R.k).sp || R.w >= 3 || !coWidenDir(B, R)) continue;
    if (nk === 'office' && (R.team !== team || (R.tf || null) !== tf)) continue;
    const add = CO_RCAP[R.w + 1] - CO_RCAP[R.w];
    if (need.who === 'grp' && CO_RCAP[R.w + 1] - (occ[R.id] || 0) < need.n) continue;
    O.push({ c: coWidenCost(R), per: coWidenCost(R) / add, R });
  }
  //   v384: 사무실은 넓히기부터 — 옆 칸이 막혔을 때만 새로 들인다 (새로 들이면 2팀이 생긴다)
  if (nk !== 'office' || !O.length) for (let w = need.who === 'grp' ? (need.n <= CO_RCAP[1] ? 1 : need.n <= CO_RCAP[2] ? 2 : 3) : 1; w <= 3; w++) { const p = coBldSpot(B, w); if (p) { const c = coRoomVal(nk, w, 1); O.push({ c, per: c / CO_RCAP[w], k: nk, w, p }); break; } }
  const o = O.filter(x => coM(t, b) - x.c >= (keep || 0)).sort((x, y) => x.per - y.per)[0];
  if (!o) return '';
  return o.R ? coWiden(s, t, b, o.R) : coBuild(s, t, b, o.k, o.w, o.p.fl, o.p.x, team || undefined, tf);
}
// 지금 모자란 자리 (없으면 null): 다음 오디션에서 뽑을 연습생 자리 (회사마다 3명 · 회사 규모의 남은 자리까지) → 직원 · 크리에이터 자리
function coBldNeed(s, t, b) {
  const B = coBldB(t, b); if (!B) return null;
  const occ = coBldOcc(s, t, b), fs = coBldFs(t, b), TF = fs.filter(f => CO_ROOM_FS.includes(f));
  if (coBldUnseated(s, t, b).length) { const u = coBldUnseated(s, t, b)[0]; return coIsGrpU(u) ? { who: 'grp', n: coUnitN(s, u) } : u.co.job ? { who: 'staff', n: 1, u } : { who: 'tr', n: 1 }; }
  //   v366: 등급별 남은 자리 대신 회사마다 다음 오디션 몫 3자리 · 로비가 꽉 찼으면 로비에 임시로 앉은 직원의 방
  if (TF.length) { const want = TF.length * 3, fr = coSeatFreeN(s, t, b, CO_PRAC_K, occ); if (fr < want) return { who: 'tr', n: want - fr }; }
  const lob = B.rooms.find(R => R.k === 'lobby');
  if (lob && coRoomCap(lob) - (occ[lob.id] || 0) <= 0) { const u = coRoomUnits(s, t, b, lob).find(u => !coIsGrpU(u) && u.co.job && u.co.job !== 'trainer'); if (u) return { who: 'staff', n: 1, u }; }
  return null;
}
// 자동 증축 (자동 탭 스위치 A.on['bld_' + 사옥]): 자리가 모자라면 한 달에 한 번 알맞은 방을 넓히거나 들인다. 자본금이 꼭 나가는 돈 6개월치 넘게 남을 때만
// 사옥 주인 회사를 CEO가 맡고 있으면 스위치와 상관없이 CEO가 알아서 늘린다 (ceoManage)
function coBldAutoOn(s, t, b) { return !!coCeo(t, b) || !!coAuto(t).on['bld_' + b]; }
function coBldKeep(s, t, b) { return coFixed(s, t, b) * CO_AUTO_RES; }
function coBldAutoGrow(s, t, b, keep) {
  const nd = coBldNeed(s, t, b); if (!nd) return '';
  const r = coBldGrow(s, t, b, nd, keep);
  if (r) { coSeatFix(s, t); addLog(s, `자리가 모자라 ${r}`, 'career'); }
  return r;
}
// 빈 칸이 하나도 없어 방을 못 늘릴 때 한 단계 큰 사옥으로 이사한다 (CEO · 시험 봇이 쓴다. 내가 켜는 자동 증축은 이사까지는 하지 않는다)
// 이사 값을 내고도 keep + 오른 임대료 1년 치가 남을 때만. 돌려주는 값: 한 일 (못 했으면 '')
function coBldUpsize(s, t, b, keep) {
  const B = coBldB(t, b); if (!B || coBld(t, b) !== b || coBldFreeN(B) > 0 || !coBldNeed(s, t, b)) return '';
  const z = CO_BLD_SIZES.find(z => z.fl > B.fl), o = z && coBldMoveOpts(s, t, b, coLocRid(t)).find(x => x.fl === z.fl);
  if (!o || !o.ok || coM(t, b) - o.cost < (keep || 0) + Math.max(0, o.rent - coBldRent(t, b)) * 12) return '';
  return coBldMove(s, t, b, z.fl, coLocRid(t));
}
// ───── 방 효과 ─────
// 연습: 자기가 있는 방의 특기는 그 방 등급 배율을 다 받고, 다른 특기는 사옥 안 그 특기 방 배율의 절반만 받는다 (1 + (m − 1) / 2)
// u: 연습하는 사람 (그룹 멤버면 그 그룹). u가 없으면(회사 명단에 없는 손님 — 대표 밴드 멤버) 사옥의 그 특기 방을 그대로 쓴다
//   v366: 방송 · 게임 스튜디오 — 방송(예능) · 게임 연습 1.8배 (거기 있으면) · 사옥에 있으면 1.4배. 연기 · 예능 연습실과 겹치는 예능은 큰 쪽
function coTrainM(s, t, k, f, u) {
  const r = coRoomOf(k), stk = CO_STUDIO_K.includes(k), B = r || stk ? coBldB(t, coBld(t, f)) : null;
  if (!B) return 1;
  const my = u ? B.rooms.find(R => R.id === coSeatOf(u)) : null;
  let v = 1;
  if (r) {
    let best = 0; for (const R of B.rooms) if (R.k === r.id && R.lv > best) best = R.lv;
    const m = coRMul(r.id, best), half = 1 + (m - 1) / 2;
    v = !u ? m : my && my.k === r.id ? Math.max(coRMul(r.id, my.lv), half) : half;
  }
  if (stk && B.rooms.some(R => R.k === 'game')) v = Math.max(v, !u || (my && my.k === 'game') ? CO_STUDIO_M : 1 + (CO_STUDIO_M - 1) / 2);
  return v;
}
// 그 사람을 가르치는 트레이너의 실력 (트레이너가 없으면 0). 같은 방에 있는 트레이너는 조금 더 잘 가르친다
//   v387: 그 분야 트레이너 한 사람 몫이 20명을 넘으면 업무 과중만큼 깎인다 (coTrOv)
function coTeachLv(s, t, k, f, u) {
  //   v394: 본부가 있으면 그 그룹의 본부 트레이너들이 (그 분야가 있을 때 — lead.js dvTrPool)
  const rm = u ? coSeatOf(u) : null, P = dvF(t, f) ? dvTrPool(s, t, f, k, u && coIsGrpU(u) ? dvOfK(t, f, u.id) : '') : null; let best = 0, n = 0;
  const E = []; for (const x of P ? P.L : coStaff(s, 'trainer', f)) { if (x.co.k !== k) continue; n++; E.push(x); const v = teachLv(x, k) * (rm && x.co.rm === rm ? CO_TR_NEAR : 1); if (v > best) best = v; }
  const m = best ? P ? P.n + coTrOwnN(s, t, P.L) : coTrLearnN(s, t, f, k) : 0; // v478: 유효 인원 (cors.js coRsE)
  return best ? best * coTrOv(coLoad(m / n, m / coRsE(s, f, E))) * (P ? dvM(s, t, f, P.dv) : 1) : 0;
}
// 대표실: 대표가 꾸준히 하는 일(선택 활동)의 효과가 조금 커진다 (본사에 있을 때)
function coCeoRm(t) { return coRoomHas(t, coMainF(t), 'ceo') ? CO_CEO_RM : 1; }
// 로비: 오디션 지원자가 더 온다 (v366: 회의실의 데모곡 효과는 없앴다)
function coLobbyAud(t, f) { return coRoomHas(t, coBld(t, f), 'lobby') ? CO_LOBBY_AUD : 0; }
// 녹음/작업실: 사내 프로듀서가 쓰는 곡 완성도 (v366: 그 회사 사옥에 방이 있으면 앉은 자리와 상관없이 모든 사내 프로듀서 — 사용자 2026-12-17 답 5)
function coWorkQ(t, P) { return P && P.co && coRoomHas(t, coUnitB(t, P), 'work') ? CO_WORK_Q : 0; }
// v366 편집실: MCN 사옥에 있으면 편집자가 크리에이터를 키우는 몫이 1.1배
function coEditRm(t) { return t && t.f && t.f.mcn && coRoomHas(t, coBld(t, 'mcn'), 'edit') ? CO_EDIT_RM : 1; }
// 그룹 대기실: 거기 있는 그룹은 논란이 덜 나고, 재계약 때 조금 더 남으려 하고, 기수는 구독자가 덜 빠진다 (화면 글 CO_RK.wait.eff도 이 셋만 말한다)
function coWaitOn(t, g) { const R = g && g.rm ? coRoomById(t, coBld(t, coGF(g)), g.rm) : null; return !!R && R.k === 'wait'; }
// ───── 예전 화면(메인 화면 사옥 상자 · 그룹 창)이 쓰는 연습실 정원 ─────
// 정원 = 연습실 · 특기 연습실 · 그룹 대기실 수용 인원의 합, 사람 = 거기 있는 사람 (자리를 못 잡은 연습생 · 그룹 멤버도 센다)
function coPracRooms(t, b) { const B = coBldB(t, b); return B ? B.rooms.filter(R => CO_PRAC_K.includes(R.k) || R.k === 'wait') : []; }
function coBldPpl(s, t, b) {
  if (!coBldFs(t, b).some(f => CO_ROOM_FS.includes(f))) return [];
  const ids = new Set(coPracRooms(t, b).map(R => R.id)), out = [];
  for (const u of coBldUnits(s, t, b)) { if (coUnitRank(u) < 2 && !ids.has(coSeatOf(u))) continue; if (coIsGrpU(u)) out.push(...coP(s, u.members)); else out.push(u); }
  return out;
}
function coBldCap(t, b) { return coBldFs(t, b).some(f => CO_ROOM_FS.includes(f)) ? coPracRooms(t, b).reduce((a, R) => a + coRoomCap(R), 0) : 0; }
function coRoomTxt(s, t, b) {
  const B = coBldB(t, b); if (!B) return '';
  const cap = coBldCap(t, b);
  if (cap) { const n = coBldPpl(s, t, b).length; return `연습실 ${n}/${cap}명${n >= cap ? ' · 꽉 찼다' : ''}`; }
  const occ = coBldOcc(s, t, b), all = B.rooms.reduce((a, R) => a + coRoomCap(R), 0), n = Object.values(occ).reduce((a, v) => a + v, 0);
  return all ? `자리 ${n}/${all}명${n >= all ? ' · 꽉 찼다' : ''}` : '';
}
// 그 회사 연습생이 더 들어갈 자리가 없다
function coBldFull(s, t, f) { return !!coBldB(t, coBld(t, f)) && coTrSeat(s, t, f) <= 0; }
// 앨범 제작비: 회사 크기별 최대, 그룹 팬이 30만 명이 되면 다 쓴다. 밴드는 30% (CO_PROD_BAND)
// v255: 밴드는 절반 → 30%. 밴드 앨범 · 음원 매출이 줄어든 만큼 같이 줄여, 보통 밴드가 연습생 · 제작 비용을 회수하는 데 걸리는 시간은 예전과 비슷하다 (주인공 밴드 BAND_PROD와 같은 뜻)
const CO_PROD = [0, 1.1e8, 3.3e8, 6.6e8], CO_PROD_BAND = 0.3;
const CO_CUT = 0.7, CO_TERM = 84;
// v496 (14-11): 버츄얼 아이돌 기수의 회사 몫 [소형 · 중형 · 대형] — 세계의 버츄얼 기획사와 같게 (data.js AGENCIES의 cut). 예전에는 아이돌 그룹의 70%라 회사 봇 16곳의 첫 성공이 75%였다
const CO_VCUT = [0, 0.4, 0.5, 0.5];
// v496: 방송 운영비 — 방송하는 버츄얼 아이돌 한 명마다 한 달 [소형 · 중형 · 대형]. 모더레이터 · 클립 편집 · 방송 장비. 세계의 버츄얼 기획사도 같게 (worldco.js wcoFixed)
const CO_VRUN = [0, 100e4, 150e4, 250e4];
function coVRun(s, t) { if (!t || !t.f || !t.f.vidol) return 0; const n = t.groups.filter(g => g.kind === 'vt' && g.debuted).reduce((a, g) => a + coP(s, g.members).filter(x => !milOn(s, x.id, x)).length, 0); return n * CO_VRUN[coTier(t, 'vidol')]; }
function coVCut(t) { return CO_VCUT[t && t.f && t.f.vidol ? coTier(t, 'vidol') : 1] || CO_VCUT[1]; }
// 자본금이 모자라 빚을 낼 때 내 빚이 이만큼을 넘으면 더 빌려주는 곳이 없다
const CO_DEBT_MAX = 5e8;
// 대표 등급 7단계: 가장 잘된 그룹 팬(버츄얼 아이돌은 기수 구독자의 절반) · 가장 높은 분야 평판 · 운영 중인 분야 크기의 합(소형 1 · 중형 2 · 대형 3)
// 맨 위 '초거대기업'은 분야가 둘 이상이어야 한다 (크기 합 4 이상)
// v99 (8-5): 대표 등급 이름을 회사 크기 이름으로 (사용자). 화면에는 'OO 대표'로, 회사 등급 칸에는 이름만
const CO_RANK = ['갓 차린 회사', '스타트업', '중소기업', '강소기업', '중견기업', '대기업', '초거대기업'];
const CO_RANK_UP = { fans: [0, 1, 1e4, 5e4, 5e5, 1.2e6, 1.2e6], rep: [0, 0, 15, 30, 45, 70, 85], size: [0, 1, 1, 1, 2, 3, 4] };
const CO_JOBS = { cast: '캐스팅 디렉터', anr: 'A&R', trainer: '트레이너', edit: '편집자', mfind: '캐스팅 디렉터', pd: '기획 PD', prod: '사내 프로듀서', mkt: '마케터', live: '공연 기획자', tmgr: '트레이닝 매니저', hf: '헤드헌터' };
// 여러 명 둘 수 있는 직원 (나머지는 자리 하나)
// 사내 프로듀서 (v155): 그룹 수만큼 둘 수 있다. 그룹에 전담으로 붙이면 그 그룹 앨범의 기획 · 데모곡 확보 · 선정을 나 대신 한다
const CO_MULTI = ['trainer', 'edit', 'prod', 'mkt', 'anr', 'pd', 'live', 'cast', 'tmgr', 'hf']; // v368: 마케터 · A&R · 기획 PD · 공연 기획자도 여러 명 · v386: 캐스팅 디렉터
// MCN: 소속 크리에이터 수(크기별) · 영입 제안 때 고르는 회사 몫 · 편집자 한 명이 맡는 크리에이터 수 · 합동 콘텐츠 비용
const CO_MCN_CUTS = [0.2, 0.25, 0.3], CO_ED_PER = 5, CO_MCOLLAB = 1000e4, CO_MADS = 3.5, CO_MGOODS = 200e4, CO_MEVENT_MIN = 3000e4;
const CO_TR_FIELDS = ['vocal', 'rap', 'dance', 'guitar', 'bass', 'drum', 'keyboard', 'variety', 'game', 'acting'];
// v261: 레이블 트레이너가 가르치는 분야 (악기 · 보컬)
const LB_TR_FIELDS = ['vocal', 'guitar', 'bass', 'drum', 'keyboard'];
// 수입 · 지출이 아닌 돈: 내가 넣고 꺼낸 돈, 회사끼리 옮긴 돈 (출자 · 배당). 장부에는 따로 보여 준다
const CO_IO = ['내가 넣은 돈', '내가 꺼낸 돈', '출자', '출자 받음', '배당', '배당 받음', '자회사 정리', '주주 배당', '투자 받은 돈' /* v490 */]; // v487: 주주 배당 (shares.js — 비용이 아니다. 대표 월급은 비용이라 넣지 않는다)
//   v367: 영업 손익 · 세금에서 빼는 것 — 사옥 보증금 (내고 돌려받는 돈 — 큰돈 뒤로 6억~20억이라 이사한 해의 손익 · 1월 평가 · 법인세가 크게 흔들렸다). 재정 탭 돈 흐름(CO_IO)에는 그대로 보인다
const CO_CAP_IO = CO_IO.concat(['사옥 보증금', '사옥 보증금 돌려받음']);
// 법인세 (v169): 회사마다 한 해 순이익에 매긴다. 2억까지 10% · 200억까지 20% · 3,000억까지 22% · 그 위 25% (구간마다 그 몫만)
// 8월에 작년 법인세의 절반을 중간예납으로 미리 내고, 이듬해 3월에 나머지를 낸다 (더 냈으면 돌려받는다). 손해 본 해의 손해는 다음 해 이익에서 빼 준다
// 회사끼리 옮긴 돈(출자 · 배당)과 내가 넣은 돈 · 주주 배당에는 법인세가 없다 (사용자 결정: 연결납세 없음). v487: 주주가 받는 배당에는 배당 세금 (shares.js divTax — 사용자 2026-12-28: 법대로)
const CO_TAX = [[2e8, 0.10], [200e8, 0.20], [3000e8, 0.22], [Infinity, 0.25]];
const CO_TAXL = ['법인세', '법인세 환급'];
// 출자(자본금을 늘리는 것)에 붙는 등록면허세 (지방교육세 포함): 늘린 돈의 0.48%. 서울 · 경기 · 인천(과밀억제권역)에서 세운 지 5년이 안 된 회사는 3배 (1.44%)
const CO_REG_TAX = 0.0048, CO_REG_CROWD = ['gangnam', 'seoul', 'metro'];

// ───── 기본 조회 ─────
function coT(s) { return s.tracks.agency; }
function coOn(s) { return trackOn(s, 'agency'); }
function coP(s, ids) { return (ids || []).map(id => s.people[id]).filter(p => p && p.alive && p.co); }
// v315: 그룹에서 지금 활동하는 멤버 — 활동을 쉬는 멤버(music.js gHz)는 뺀다 (모두 쉬면 모두). 무대 · 콘서트 · 프로젝트 그룹 고르기
// v462: 복무 중인 멤버도 (g.ml)
function coPA(s, g) { const A = coP(s, g.members), B = A.filter(x => !gHz(g, x.id)); return B.length ? B : A; }
function coTrainees(s, kind, f) { return coP(s, coT(s).tr).filter(x => (!kind || x.co.kind === kind && !milOn(s, x.id, x) /* v461: 데뷔 · 평가를 고를 때는 군 복무 중인 연습생을 빼고 */) && (!f || x.co.f === f)); }
// 직원은 회사(분야)마다 따로 (UI 개편 v161): x.co.f = 소속 회사. 예전 세이브에서 소속이 없는 직원은 모회사 소속으로 친다
// f를 주면 그 회사 직원만, 안 주면 그룹 전체
function coStaffF(t, x) { return x.co.f && t.f[x.co.f] ? x.co.f : t.main && t.f[t.main] ? t.main : Object.keys(t.f)[0]; }
let CO_LV = false; // v466: 회사를 넘기는 동안은 휴직한 사람도 (hireReturn — 자리를 그대로 옮긴다)
function coStaff(s, job, f) { const t = coT(s); return coP(s, t.staff).filter(x => (!job || x.co.job === job && !x.co.hdv && (CO_LV || !milOn(s, x.id, x)) /* v461: 휴직한 사람은 일손이 아니다 */) && (!f || coStaffF(t, x) === f)); } // v394: 본부장 (x.co.hdv)은 하던 팀의 일손이 아니다
function coGroup(s, gid) { return (coT(s).groups || []).find(g => g.id === gid); }
function coGFans(g) { return g.f.kr + g.f.jp + g.f.us; }
function coFields(t) { return Object.keys(t.f || {}); }
function coTier(t, f) { const F = t.f[f || t.main || 'music']; return F ? F.tier : 1; }
// 회사 전체의 크기: 가장 큰 분야 (직원 지원자 수준·트레이너 수)
// 지원자 수준에 쓰는 그룹 규모 (v166): 자리 수 · 비용 같은 제한은 회사마다 제 규모를 따르고, 오는 사람의 수준은 그룹 규모를 따른다
// 그룹 규모는 아직 따로 없어서 모회사 규모로 친다 (그 회사가 모회사보다 크면 그 회사 규모)
function coGrpTier(t, f) { return Math.max(coTier(t, coMainF(t)), f && t.f[f] ? coTier(t, f) : 1); }
function coTopTier(t) { return Math.max(1, ...coFields(t).map(f => t.f[f].tier)); }
function coSizeN(t, f) { f = f || t.main || 'music'; return `${TIER_N[coTier(t, f)]} ${CO_FIELDS[f].n}`; }
function coSizesN(t) { return coFields(t).map(f => coSizeN(t, f)).join(' · '); }
function coTierOfRep(rep, cur) { let k = cur || 1; while (k < 3 && rep >= CO_REP_UP[k + 1]) k++; while (k > 1 && rep < CO_REP_UP[k] - CO_REP_DOWN) k--; return k; }
function coKindN(kind) { return kind === 'band' ? '밴드' : kind === 'vt' ? '버츄얼 아이돌' : '아이돌'; }
// v199: 아이돌 솔로 데뷔 (한 명)
// v502: 혼자 활동하는 소속 가수 (g.solo) — g.lbType 'idol' 솔로 가수 · 'ssw' 싱어송라이터 (악기를 다루며 노래한다 — kind 'band'). 레이블 음악가 (g.lf)와 같은 이름표
function coGrpKN(g) { return g.lf || g.lbType ? lbKindN(g) : coKindN(g.kind); }
function coSoloD(d) { return !!d && d.kind === 'idol' && (d.ids || []).length === 1; }
function coFOfKind(kind) { return kind === 'vt' ? 'vidol' : 'music'; }
// v261: 레이블(분야 'label')의 소속 음악가도 밴드 그룹(kind 'band')이다 — 그룹 · 사람이 어느 회사 것인지는 kind가 아니라 g.lf · x.co.f로 가린다 (없으면 예전처럼 kind로)
function coGF(g) { return g && g.lf === 'label' ? 'label' : coFOfKind(g && g.kind); }
function coXF(x) { return x && x.co && x.co.f === 'label' ? 'label' : coFOfKind(x && x.co ? x.co.kind : ''); }
function coGroupsF(t, f) { return t.groups.filter(g => coGF(g) === f); }
function coCrs(s) { return coP(s, coT(s).crs); }
// 연습생을 두는 분야 (기획사·버츄얼 아이돌 기획사). MCN은 연습생이 없다
function coTrFields(t) { return coFields(t).filter(f => f !== 'mcn' && f !== 'video' && f !== 'anime' && f !== 'label' && f !== 'sf'); }
function gNn(x) { return x.g === '여' ? '여' : '남'; }
// ───── 회사마다 자본금 · 장부 (v169) ─────
// 그룹 안 회사(모회사 · 자회사)마다 자본금(F.money)과 장부(F.L 이번 달 · F.Y 올해 · F.lastL · F.lastY)가 따로다
// t.money는 그룹 전체 합 (보여 주기용), t.L · t.Y는 그룹 전체 장부 (회사끼리 옮긴 돈은 넣지 않는다)
// 내 돈은 모회사에만 넣고, 월급 · 배당도 모회사에서 받는다. 자회사에는 모회사가 출자하고, 자회사 이익은 배당으로 모회사에 올린다
// f를 안 주면 모회사 돈이다
function coFk(t, f) { return f && t.f && t.f[f] ? f : coMainF(t); }
function coF(t, f) { return t.f[coFk(t, f)]; }
function coM(t, f) { const F = coF(t, f); return F ? F.money || 0 : 0; }
//   v357: '한도 넘긴 채 둔다' (F.ov)는 빚이 한도 안으로 돌아오는 순간 지운다 (Codex 검수: 달 끝에만 보면 돈을 넣었다가 다시 넘어도 창이 안 떴다)
function coSync(t) { t.money = coFields(t).reduce((a, f) => a + (t.f[f].money || 0), 0); for (const f of coFields(t)) { const F = t.f[f]; if (F.ov && -(F.money || 0) <= coLim(t, f)) delete F.ov; } }
function coLedF(F, label, v) { F.L = F.L || {}; F.Y = F.Y || {}; F.L[label] = (F.L[label] || 0) + v; F.Y[label] = (F.Y[label] || 0) + v; }
// inner: 회사끼리 옮긴 돈은 그 회사 장부에만 적는다
function coLed(t, label, v, f, inner) { v = Math.round(v); if (!v) return; if (!inner) { t.L[label] = (t.L[label] || 0) + v; t.Y[label] = (t.Y[label] || 0) + v; } const F = coF(t, f); if (F) coLedF(F, label, v); }
// v204: 결산표 장부 (game.js ledCo) — 내가 넣고 꺼낸 돈 · 출자 · 배당은 회사 사이를 오간 돈이라 세지 않는다
function coLedA(t, label, v, f) { if (typeof S !== 'undefined' && S && !CO_IO.includes(label)) ledCo(S, coFk(t, f), v); }
function coIn(t, v, label, f) { v = Math.round(v); if (!(v > 0)) return 0; const F = coF(t, f); F.money = (F.money || 0) + v; coSync(t); coLed(t, label, v, f); coLedA(t, label, v, f); return v; }
function coOut(t, v, label, f) { v = Math.round(v); if (!(v > 0)) return 0; const F = coF(t, f); F.money = (F.money || 0) - v; coSync(t); coLed(t, label, -v, f); coLedA(t, label, -v, f); return v; }
function coSum(L) { let inc = 0, exp = 0; for (const k in L || {}) { if (CO_CAP_IO.includes(k)) continue; if (L[k] > 0) inc += L[k]; else exp -= L[k]; } return { inc, exp, net: inc - exp }; }
// v257: '사업을 잘했나'를 보는 순이익 (CEO 목표 · 보너스 · 고용 CEO 평가): 회사 돈에 붙은 예금 이자는 뺀다 (장부 수입 · 법인세 · 쌓인 이익에는 그대로 들어간다)
function coBizNet(L) { return coSum(L).net - Math.max(0, (L || {})[ECON_LABELS[0]] || 0); }
// v357: 영업 손익 (세계 회사의 ly와 같게 — 1월 평가 · 세계로 돌려줄 때 · 문 닫은 회사 목록): 예금 이자 · 빚 이자 · 법인세 · 환급을 뺀다 (Codex 검수: 법인세가 들어가 흑자 회사가 적자로 판정됐다)
function coEvLy(L) { L = L || {}; let n = coBizNet(L) - Math.min(0, L[CO_DEBT_INT] || 0); for (const k of CO_TAXL) n -= L[k] || 0; return n; }
// 법인세를 매길 순이익: 법인세 낸 돈 · 돌려받은 돈은 빼고 센다
function coTaxBase(L) { let n = 0; for (const k in L || {}) { if (CO_CAP_IO.includes(k) || CO_TAXL.includes(k)) continue; n += L[k]; } return n; }
function coTaxOf(x) { let tax = 0, lo = 0; for (const [hi, r] of CO_TAX) { if (x <= lo) break; tax += (Math.min(x, hi) - lo) * r; lo = hi; } return Math.round(tax / 1e4) * 1e4; }
// 회사 사이 돈 옮기기: 출자(모회사 → 자회사, 등록면허세는 받는 회사가 낸다) · 배당(자회사 → 모회사, 쌓인 이익까지만)
function coRegRate(s, t, f) { const F = coF(t, f); return CO_REG_TAX * (CO_REG_CROWD.includes(coLocR(s, t)) && s.t - (F.since || 0) < 60 ? 3 : 1); }
function coInvest(s, t, f, v) {
  v = Math.round(v); const m = coMainF(t), F = coF(t, f), P = coF(t, m);
  P.money -= v; coLed(t, '출자', -v, m, true);
  F.money = (F.money || 0) + v; F.cap = (F.cap || 0) + v; coLed(t, '출자 받음', v, f, true);
  const tax = Math.round(v * coRegRate(s, t, f) / 1e4) * 1e4; coOut(t, tax, '등록면허세', f);
  coSync(t); return tax;
}
// 배당할 수 있는 돈: 지난 결산까지 쌓인 이익(F.re)과 지금 자본금 중 작은 쪽 (상법: 이익이 남은 만큼만)
function coDivMax(t, f) { const F = coF(t, f); return Math.max(0, Math.min(F.re || 0, F.money || 0)); }
function coDividend(s, t, f, v) { v = Math.round(v); const m = coMainF(t), F = coF(t, f), P = coF(t, m); F.money -= v; F.re = (F.re || 0) - v; coLed(t, '배당', -v, f, true); P.money += v; coLed(t, '배당 받음', v, m, true); coSync(t); }
// v257: px — 지난 해 장부는 그해 물가로 (안 주면 지금 물가)
function coSumText(L, px) { const x = coSum(L), w = v => fmtWonP(v, px > 0 ? px : PX); return `수입 ${w(x.inc)} · 지출 ${w(x.exp)} · ${x.net >= 0 ? '+' : '-'}${w(Math.abs(x.net))}`; }
// 매달 꼭 나가는 돈 (운영비·연습생·직원 월급·장비 유지비)
// 연습생 한 명의 매달 비용: 버츄얼 아이돌 연습생은 춤 연습실이 필요 없어 덜 든다
function coTrCost(t, f) { return CO_TR_COST[coTier(t, f)] * (f === 'vidol' ? 0.7 : 1); }
// 사옥 임대료 (v241): 사옥 규모 × 입지. 사옥 주인 회사가 낸다 (그 사옥을 같이 쓰는 회사는 0원). 예전의 회사 규모별 운영비 · 독립 사옥 30% 더는 없앴다
function coOfficeF(t, f) { f = coFk(t, f); return coBld(t, f) === f ? coBldRent(t, f) : 0; }
function coOffice(t) { return coFields(t).reduce((a, f) => a + coOfficeF(t, f), 0); }
// 매달 꼭 나가는 돈: f를 주면 그 회사 몫만 (사옥 임대료 · 방 유지비는 사옥 주인 회사가 낸다), 안 주면 그룹 전체
function coFixed(s, t, f) {
  const on = x => !milOn(s, x.id, x); // v461: 휴직하면 월급도 연습생 비용도 나가지 않는다
  if (!f) return coOffice(t) + coTrainees(s).filter(on).reduce((a, x) => a + coTrCost(t, x.co.f), 0) + coStaff(s).filter(on).reduce((a, x) => a + (x.co.sal || 0), 0) + coRoomUp(t) + coCeoSal(t) + shPay(s, t) + coVRun(s, t) /* v496 */ + coFields(t).reduce((a, g) => a + coRsUp(t, g), 0);
  f = coFk(t, f);
  return coOfficeF(t, f) + coTrainees(s, null, f).filter(on).reduce((a, x) => a + coTrCost(t, f), 0) + coStaff(s, null, f).filter(on).reduce((a, x) => a + (x.co.sal || 0), 0) + (coBld(t, f) === f ? coRoomUpB(t, f) : 0) + coCeoSal(t, f) + (f === coMainF(t) ? shPay(s, t) : 0) /* v487: 대표 월급 */ + (f === 'vidol' ? coVRun(s, t) : 0) /* v496 */ + coRsUp(t, f);
}

// v495: 그 크기가 되면 나갈 고정비 (사옥은 옮기지 않으니 임대료는 그대로 · 전문 CEO는 계약한 월급 그대로) — 연습생 한 명의 비용 · 플레이어의 대표 월급이 크기를 따라 오른다
function coFixedNx(s, t, f, nt) {
  const n = coTrainees(s, null, f).filter(x => !milOn(s, x.id, x)).length, tr = coTier(t, f), p = f === coMainF(t) ? shPay(s, t) : 0, L = p ? lv(me(s), 'biz') : 0;
  return coFixed(s, t, f) + n * (CO_TR_COST[nt] - CO_TR_COST[tr]) * (f === 'vidol' ? 0.7 : 1) + (p ? Math.round(p * (ceoPay(nt, L, f) / ceoPay(tr, L, f) - 1)) : 0) + (f === 'vidol' ? Math.round(coVRun(s, t) * (CO_VRUN[nt] / CO_VRUN[tr] - 1)) : 0) /* v499: 방송 운영비도 그 크기로 (worldco.js wcoFixed와 같게) */;
}
// ───── 돈 넣기 ─────
// 돈 적는 칸 (v118 UI D4 → v205): 억 단위로 적는다. 1.5라고 적으면 1억 5천만 원 (0.1처럼 소수도 된다, 만 원 단위로 반올림)
// v257: 적은 금액은 지금 물가의 금액이라, 물가 지수(PX)로 나눠 게임 안의 돈으로 되돌린다
function wonVal(x) { const n = parseFloat(String(x == null ? '' : x).replace(/[^0-9.]/g, '')); return n > 0 ? Math.floor(Math.round(n * 1e4) * 1e4 / PX) : 0; }
// 내 돈은 모회사에만 넣는다 (v169). v487: 넣은 돈만큼 새 주식을 받는다 (shares.js — n: 주식 수를 정해서 살 때. 없으면 넣은 돈 ÷ 새 주식 값). '돈 꺼내기'는 없앴다
//   회사 돈이 내 돈이 되는 길은 대표 월급 · 배당 · 대표 활동 정산 (ownPay) · 회사를 정리할 때 (shLiq — coClose · heir.js)뿐이다 (모두 shares.js). t.out = 그렇게 받은 돈 (세금 떼기 전)
function coDeposit(s, t, v, n) { if (t.hire) return; v = Math.round(v); shFix(s, t); const m = n || Math.floor(v / shPrice(t) + 1e-6); addMoney(s, -v, '회사에 넣은 돈'); const F = coF(t); F.money = (F.money || 0) + v; coSync(t); t.inv += v; coLed(t, '내가 넣은 돈', v); shIssue(s, t, s.me, m, v); }
// 회사 사이 돈 옮기기 (v169): 출자 (모회사 → 자회사) · 배당 (자회사 → 모회사)
// 출자: 자회사 자본금이 늘고, 자회사가 등록면허세를 낸다. 그냥 주는 길은 없다 (그냥 주면 자회사 이익으로 잡혀 법인세가 붙는다)
// 배당: 지난 결산까지 쌓인 이익(F.re) 안에서만. 모회사가 받는 배당에는 세금이 없다
function coPctT(r) { return `${Math.round(r * 10000) / 100}%`; }
E({
  id: 'co_xfer', cat: '자본금', tag: 'career',
  title: (s, d) => d.dir === 'inv' ? `「${coFName(coT(s), d.f)}」에 출자하기` : `「${coFName(coT(s), d.f)}」 배당하기`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); if (!t.f[d.f] || d.f === coMainF(t)) d.skip = true; },
  text: (s, d) => {
    const t = coT(s), m = coMainF(t), F = t.f[d.f];
    if (d.dir === 'inv') return `모회사 「${t.name}」 자본금 ${fmtWon(coM(t, m))} → 자회사 「${coFName(t, d.f)}」 자본금 ${fmtWon(coM(t, d.f))}\n\n출자한 돈은 자회사 자본금이 된다. 모회사로 돌려받으려면 자회사가 이익을 내서 배당해야 한다.\n등록면허세 ${coPctT(coRegRate(s, t, d.f))} (자회사가 낸다${coRegRate(s, t, d.f) > CO_REG_TAX ? ' · 서울 · 경기 · 인천에서 세운 지 5년이 안 돼 3배' : ''})\n\n얼마를 넣을까? (억 단위 · 1.5라고 적으면 1억 5천만 원)`;
    return `자회사 「${coFName(t, d.f)}」 자본금 ${fmtWon(coM(t, d.f))} · 쌓인 이익 ${fmtWon(Math.max(0, F.re || 0))}\n\n배당은 지난 결산까지 쌓인 이익 안에서만 할 수 있다 (지금 ${fmtWon(coDivMax(t, d.f))}까지). 모회사가 받는 배당에는 세금이 없다.\n\n얼마를 올릴까? (억 단위 · 1.5라고 적으면 1억 5천만 원)`;
  },
  form: (s, d) => { const t = coT(s), mx = Math.max(0, d.dir === 'inv' ? coM(t, coMainF(t)) : coDivMax(t, d.f)); return [{ k: 'v', type: 'won', label: d.dir === 'inv' ? '출자할 돈' : '배당할 돈', value: Math.min(mx, 1e8 / PX), max: mx }]; },
  cancel: () => '',
  submit(s, d, v) {
    const t = coT(s), x = wonVal(v.v);
    if (!(x > 0)) return { err: '금액을 숫자로 적어 주세요' };
    if (d.dir === 'inv') {
      if (x > coM(t, coMainF(t))) return { err: `모회사 자본금이 모자라요 (지금 ${fmtWon(coM(t))})` };
      const tax = coInvest(s, t, d.f, x);
      return { log: `모회사 「${t.name}」에서 「${coFName(t, d.f)}」에 ${fmtWon(x)}을 출자했다.${tax ? ` (등록면허세 ${fmtWon(tax)})` : ''}` };
    }
    const mx = coDivMax(t, d.f);
    if (x > mx) return { err: `배당할 수 있는 돈은 ${fmtWon(mx)}까지예요 (쌓인 이익 안에서)` };
    coDividend(s, t, d.f, x);
    return { log: `「${coFName(t, d.f)}」에서 모회사 「${t.name}」로 ${fmtWon(x)}을 배당했다.` };
  },
});

// ───── 회사 차리기 ─────
// v191: 처음 차리는 회사 이름도 분야에 맞게 (MCN '~ 네트워크' · 버츄얼 '~ 라이브' · 영상 '~ 픽처스' · 애니 '~ 애니메이션')
const CO_NAME_SFX = { music: ['엔터테인먼트', '엔터', '뮤직', '레이블', '컴퍼니'], vidol: ['라이브'], mcn: ['네트워크'], video: ['픽처스', '스튜디오'], anime: ['애니메이션', '스튜디오'], label: ['레코즈', '사운드', '뮤직'], sf: ['서치', '서치파트너스'] };
function coName(f) { return freshName(() => U.pick(['별', '해', '달', '온', '한', '새', '빛', '봄', '윤', '아라', '다온', '라온']) + U.pick(['빛', '길', '결', '담', '나래', '소리', '바람', '꽃']) + ' ' + U.pick(CO_NAME_SFX[f] || CO_NAME_SFX.music)); }
// 자회사 추천 이름 (v166): 지금 회사 이름의 앞 단어를 그대로 쓰고 분야 이름을 붙인다 ('별빛 엔터' → '별빛 버츄얼')
const CO_SUB_SFX = { music: '엔터테인먼트', vidol: '라이브', mcn: '네트워크', video: '픽처스', anime: '애니메이션', label: '레코즈', sf: '서치' };
function coSubName(t, f) {
  const pre = String(t.name || '').trim().split(/\s+/)[0] || coName().split(' ')[0], used = new Set([t.name].concat(coFields(t).map(x => coFName(t, x))));
  let n = `${pre} ${CO_SUB_SFX[f] || CO_FIELDS[f].n}`;
  for (let i = 2; used.has(n); i++) n = `${pre} ${CO_SUB_SFX[f] || CO_FIELDS[f].n} ${i}`;
  return n;
}
// v263: 회사는 그 업계에서 1년 넘게 일해 본 사람만 차린다 (사용자: "그 분야 회사에 취직한 적이 있거나 소속된 적이 있으면 가능하도록 · 소속 없이 한 일도 경력으로 쳐서 · 최소 1년" — v262의 '그 분야 직업을 해 본 적(기간 없음)'을 바꿨다)
//   분야마다 경력 달 수 s.expM[분야]를 달마다 센다 (coExpMonth — game.js tick). 한 달에 한 분야는 많아야 +1이고, 군 복무 중에는 세지 않는다. CO_EXP_M달이 차면 그 분야 첫 회사를 차릴 수 있다
//   그달 켜진 직업마다 분야 하나 (coJobF): ① 늘 같은 분야인 직업(CO_JOB_FIX) ② 내 회사 소속 활동은 그 회사 분야(game.js ownCoF) ③ 회사에 소속 · 취직 중이면 그 회사 종류의 분야(CO_KIND_F) ④ 소속 없이 한 일(인디 · 프리랜서 · 개인)은 직업으로(CO_JOB_FREE)
//   회사 대표 · 고용 CEO는 그 회사의 분야 모두(자회사 포함). 프리랜서 번역가 · 교수 · 강사와 학원 · 인강 회사 · 대학에서 한 일은 분야가 없다
//   이미 회사를 운영하고 있으면(사장) 자회사는 어느 분야든 세운다 (coSubWhy는 그대로). 시작 평판은 경력과 상관없이 그 분야 인기로 정한다 (coStartRep)
const CO_EXP_M = 12;
// 회사 종류(AGENCIES kind · game.js coByKey의 kind) → 분야. 학원 · 인강 회사 · 대학(acad · ol · uni)은 없다
const CO_KIND_F = { music: 'music', vtuber: 'vidol', mcn: 'mcn', prod: 'video', bc: 'video', ani: 'anime', actor: 'video', model: 'video', dance: 'music', cp: 'anime', sf: 'sf' };
// 어디에 있든 늘 같은 분야인 직업 (성우는 방송사 전속이어도 애니메이션)
const CO_JOB_FIX = { idol: 'music', vidol: 'vidol', voice: 'anime', animator: 'anime', adir: 'anime', director: 'video', webtoon: 'anime', webnovel: 'anime' };
// 소속 없이 한 일 (인디 밴드 · 연주가는 레이블, 인디 솔로는 기획사. 스트리머는 MCN — 개인세 버튜버는 coJobF가 버츄얼 아이돌 기획사로)
const CO_JOB_FREE = { band: 'label', solo: 'music', player: 'label', dancer: 'music', actor: 'video', model: 'video', variety: 'video', youtube: 'mcn', composer: 'music', lyricist: 'music', producer: 'music', writer: 'video', illust: 'anime', editor: 'video' };
// 그 직업으로 지금 소속 · 취직한 회사의 종류 ('' = 소속 없음). 직업마다 회사를 적어 두는 칸이 다르다 (game.js CO_AFF와 같은 칸)
function coJobKind(id, t) {
  const ak = k => (k && AG[k] && AG[k].kind) || '';
  if (id === 'band' || id === 'solo') return t.st === 'signed' ? ak(t.ag) : '';
  if (id === 'actor' || id === 'model' || id === 'anr' || id === 'trainer' || id === 'acttrainer' || id === 'headhunter') return ak(t.ag); // 배우는 음악 소속사를 통해 연기할 때(via 'music')도 그 회사
  if (id === 'producer') return t.mode === 'in' ? ak(t.ag) : '';
  if (id === 'dancer') return ak(t.crew);
  if (id === 'youtube') return t.mcn ? 'mcn' : ak(t.corp);
  if (id === 'marketer') return t.kind || (typeof coByKey === 'function' && coByKey(t.ag) || {}).kind || '';
  if (id === 'translator') return t.mode === 'emp' ? t.kind || (typeof coByKey === 'function' && coByKey(t.ag) || {}).kind || '' : '';
  if (id === 'editor') return t.mode === 'emp' ? (t.mcn ? 'mcn' : t.agN ? 'prod' : '') : '';
  return '';
}
// 그 직업으로 이번 달에 쌓는 경력의 분야 (없으면 null). 회사 대표(agency)는 coExpMonth가 따로 센다
function coJobF(s, id, t) {
  if (!t || id === 'agency') return null;
  if (CO_JOB_FIX[id]) return CO_JOB_FIX[id];
  if (ownCo(s, id)) return ownCoF(s, id);
  const k = coJobKind(id, t);
  if (k) return CO_KIND_F[k] || null;
  return id === 'youtube' && t.mode === 'vt' ? 'vidol' : CO_JOB_FREE[id] || null;
}
// 달마다 (game.js tick): 그달 켜진 일의 분야마다 경력 한 달
function coExpMonth(s) {
  if (s.army) return;
  const F = new Set();
  for (const id of CAREER_IDS) {
    if (!CAREERS[id] || !trackOn(s, id)) continue;
    const t = s.tracks[id];
    if (id === 'agency') { for (const f of Object.keys(t.f || {})) F.add(f); continue; }
    const f = coJobF(s, id, t);
    if (f) F.add(f);
  }
  const M = s.expM = s.expM || {};
  for (const f of F) if (CO_FIELDS[f]) M[f] = (M[f] || 0) + 1;
}
//   v408 (승인된 계획 2026-12-23): 서치펌은 경력이 없어도 차린다 (헤드헌터 경력은 처음 평판과 인맥 — sfco.js sfFounded)
function coFoundExp(s, f) { return f === 'sf' || ((s.expM || {})[f] || 0) >= CO_EXP_M; }
// 경력이 모자라 못 차리는 까닭은 이 한마디만 (몇 달 모자란지 · 어떤 일을 해야 하는지는 적지 않는다)
const CO_FOUND_NO = '업계에 너무 무지하다';
// 예전 저장 (game.js migrate가 한 번 부른다 — s.v263): 지난 경력 기록(s.careerLog · 지금 하는 일 s.carOn)으로 분야별 경력 달 수를 어림한다. 분야마다 기간을 합쳐서(겹친 달은 한 번) 센다
//   기록에는 일의 이름(seg)과 기간만 있다. 이름에 든 회사 이름으로 회사 종류를 찾고(CO_POOL — 문 닫은 회사의 이름도 여기서 나왔다), 못 찾으면 소속 없이 한 일로 본다 (밴드는 이름에 '소속'이 있으면 기획사 소속)
//   가리지 못하는 것: 날짜 없는 옛 기록(세지 않는다) · 군 복무 기간(빼지 못한다) · 이름에 안 남는 소속(개인세 버튜버가 예전 채널에서 MCN에 들었던 기간 — 버츄얼 아이돌 기획사 쪽으로 센다)
function coPoolKind(p) { const m = /^ag_([a-z]+)/.exec(p); return m ? m[1] : p === 'prod' || p === 'ani' || p === 'bc' ? p : /^vo_/.test(p) ? 'bc' : /^tu_/.test(p) ? 'acad' : /^uni/.test(p) ? 'uni' : ''; }
function coNameKind(n) { let best = '', kind = ''; for (const [p, L] of Object.entries(CO_POOL)) { const k = coPoolKind(p); if (k) for (const x of L) if (x.length > best.length && n.includes(x)) { best = x; kind = k; } } return kind; }
function coLogF(id, n) {
  if (CO_JOB_FIX[id]) return CO_JOB_FIX[id];
  const x = String(n || '').replace(/「[^」]*」/g, ''), k = coNameKind(x); // 내가 지은 이름(밴드 · 채널 · 내 회사)은 빼고 찾는다
  if (k) return CO_KIND_F[k] || null;
  if (id === 'band') return /소속/.test(x) ? 'music' : 'label';
  return id === 'youtube' && /버튜버/.test(x) ? 'vidol' : CO_JOB_FREE[id] || { anr: 'music', trainer: 'music', acttrainer: 'video' }[id] || null;
}
// 예전에 운영하던 다른 회사(지금 회사 트랙에 덮여 분야가 안 남았다): 고용 CEO로 있던 회사는 회사 이름으로, 내가 차린 회사는 추천 이름의 끝말(CO_NAME_SFX)로 어림한다. 모르면 세지 않는다
function coOldCoF(n) { const k = coNameKind(n); return k ? CO_KIND_F[k] || null : /서치/.test(n) ? 'sf' : /애니메이션/.test(n) ? 'anime' : /픽처스/.test(n) ? 'video' : /네트워크/.test(n) ? 'mcn' : /라이브/.test(n) ? 'vidol' : /레코즈|사운드/.test(n) ? 'label' : /엔터|뮤직|레이블|컴퍼니/.test(n) ? 'music' : null; }
function coExpMig(s) {
  const I = {}, add = (f, a, b) => { if (f && CO_FIELDS[f] && a != null && b != null && b > a) (I[f] = I[f] || []).push([a, b]); };
  const T = s.tracks || {}, ag = T.agency && T.agency.f && T.agency.name ? T.agency : null;
  const rows = (s.careerLog || []).map(c => ({ id: c.id, n: c.n, from: c.from, to: c.to })).concat(Object.keys(s.carOn || {}).map(id => ({ id, n: s.carOn[id].n, from: s.carOn[id].from, to: s.t, on: true })));
  for (const c of rows) {
    if (c.id === 'agency') {
      // 회사 대표 · 고용 CEO: 지금(또는 마지막) 회사는 그 회사의 분야 모두 — 자회사는 세운 달(F.since)부터, 고용 CEO는 내가 맡은 달부터
      if (ag && String(c.n).startsWith(ag.name + ' ')) for (const f of Object.keys(ag.f)) add(f, Math.max(c.from, ag.f[f].since == null ? c.from : ag.f[f].since), c.to);
      else add(coOldCoF(String(c.n)), c.from, c.to);
      continue;
    }
    // 지금 채널이 MCN에 들어 있으면 든 달(mcn.since)부터는 MCN (채널 이름에는 MCN이 안 남는다 — 개인세 버튜버는 그 앞까지만 버츄얼 아이돌 기획사 쪽)
    if (c.id === 'youtube' && c.on && T.youtube && T.youtube.mcn && T.youtube.mcn.since != null && c.from != null) { const m = U.clamp(T.youtube.mcn.since, c.from, c.to); add(coLogF(c.id, c.n), c.from, m); add('mcn', m, c.to); continue; }
    // 지금 하는 일인데 이름으로 못 가렸으면 지금 트랙으로
    add(coLogF(c.id, c.n) || (c.on && trackOn(s, c.id) ? coJobF(s, c.id, T[c.id]) : null), c.from, c.to);
  }
  const M = {};
  for (const f of Object.keys(I)) { let n = 0, end = -Infinity; for (const [a, b] of I[f].sort((x, y) => x[0] - y[0])) if (b > end) { n += b - Math.max(a, end); end = b; } M[f] = n; }
  return M;
}
// 차릴 수 있는 분야 가운데 가장 싼 시작 금액 (차릴 수 있는 분야가 없으면 보통 시작 금액)
function coFoundMin(s) { const F = Object.keys(CO_FIELDS).filter(x => coFoundExp(s, x)); return F.length ? Math.min(...F.map(x => coBldMinStart(x))) : coBldMinStart(); }
function coFoundWhy(s, f) { // f: 차리려는 분야를 알 때 (시작 금액이 분야마다 다르다 — 레이블)
  if (s.army) return '군 복무 중';
  if (age(s) < 20) return '20세부터 차릴 수 있다';
  if (agencyContract(s)) return `지금 ${josa(agencyContract(s), '과와')} 계약 중이라 회사를 차릴 수 없다`;
  const jb = jobBlock(s, 'agency');
  if (jb) return jb;
  // v263: 그 업계 경력이 1년은 있어야 차린다 (분야를 모르면 차릴 수 있는 분야가 하나라도 있어야)
  const F = f ? [f].filter(x => coFoundExp(s, x)) : Object.keys(CO_FIELDS).filter(x => coFoundExp(s, x));
  if (!F.length) return CO_FOUND_NO;
  // v241: 가장 싼 사옥의 시작 금액 (보증금 + 처음 자본금) — v262: 차릴 수 있는 분야 가운데 가장 싼 것
  const need = Math.min(...F.map(x => coBldMinStart(x)));
  if (s.money < need) return `시작 금액 ${fmtWon(need)}이 필요하다`;
  return '';
}
// 회사 설립 절차 (UI 개편 시안): 분야 고르기(co_new) → 사옥 고르기(co_bld_pick, v241) → 회사 이름(co_found) → 직원 뽑기(co_new_staff, 고르지 않아도 된다)
// sub: 자회사 (이미 회사가 있을 때 — 사옥 고르기 없이 본사 사옥에 같이 산다). 첫 회사는 내 돈 1억 원부터, 자회사는 그룹 자본금 5억 원
function coSubLeft(t) { return Object.keys(CO_FIELDS).filter(f => !t.f[f]); }
function coSubWhy(s, t) {
  if (t.hire) return '남의 회사라 자회사를 세울 수 없다';
  if (typeof tcOn === 'function' && tcOn(s)) return '교사로 일하는 동안에는 자회사를 세울 수 없다'; // v411
  if (coTopTier(t) < 2) return '중형 이상인 회사가 있어야 자회사를 세울 수 있다';
  if (coM(t) < CO_ADD_COST) return `모회사 자본금이 ${fmtWon(CO_ADD_COST)} 이상 있어야 한다 (지금 ${fmtWon(coM(t))})`;
  return '';
}
// 회사 이름 (자회사는 따로 이름을 갖는다. 예전 세이브에서 이름 없이 더한 분야는 '그룹 이름 + 분야')
function coFName(t, f) { return f === t.main ? t.name : (t.f[f] && t.f[f].name) || `${t.name} ${CO_FIELDS[f].n}`; }
E({
  id: 'co_new', cat: '창업', tag: 'career',
  title: (s, d) => d.sub ? '자회사 세우기 · 분야 고르기' : '회사 차리기 · 분야 고르기',
  text: (s, d) => d.sub ? `${coGrpName(coT(s))} 아래에 어떤 자회사를 세울까? 모회사가 ${fmtWon(CO_ADD_COST)}을 출자해 세운다 (자회사 자본금이 된다). 처음 평판은 그룹 등급을 따른다.\n\n모회사 자본금 ${fmtWon(coM(coT(s)))}`
    : `어떤 회사를 차릴까? 분야마다 하는 일이 다르다. 분야를 고르면 사옥을 고른다 (어디에 얼마나 큰 사옥을 얻느냐에 따라 시작 금액 ${fmtWon(coFoundMin(s))}부터 · 내 돈에서 나간다).\n\n내 돈 ${fmtWon(s.money)}`,
  // v263: 첫 회사는 그 업계 경력이 1년은 있어야 고른다 — 잠긴 분야 아래에는 까닭 한마디만 (자회사는 어느 분야든)
  ch: (s, d) => (d.sub ? coSubLeft(coT(s)) : Object.keys(CO_FIELDS)).map(f => { const x = !d.sub && !coFoundExp(s, f), w = d.sub ? '' : x ? CO_FOUND_NO : coFoundWhy(s, f); return { fid: f, t: `${CO_FIELDS[f].ic} ${CO_FIELDS[f].n}`, h: x ? w : w ? `${CO_FIELDS[f].what} · ${w}` : CO_FIELDS[f].what, ok: () => !w, f: s => { fireEvent(s, d.sub ? 'co_found' : 'co_bld_pick', { f, sub: !!d.sub }); return ''; } }; })
    .concat([{ t: '다음에 한다', no: 1, f: () => '' }]),
});
// 사옥 고르기 (v241): 회사 차리기의 둘째 창. 입지(d.loc)를 바꿔 가며 규모 네 가지 가운데 하나를 고른다 (집 고르기처럼 돈이 모자라면 못 고른다)
//   선택지 데이터 — 규모 줄: c.bld = coBldOpts 한 줄 { fl, n, cells, loc, start, dep, cap0, rent, first, ok, why } · 입지 줄: c.locTab = 입지 id (누르면 그 입지로 다시 연다)
function coBldPickCh(s, d) {
  const C = coBldOpts(s, d.f, d.loc).map(o => ({ bld: o, t: `🏢 ${o.n} · ${o.fl}층`, h: `${o.cells}칸 · 로비 · ${coRK(o.first[1]).n} 1칸 · 시작 금액 ${fmtWon(o.start)} (보증금 ${fmtWon(o.dep)} + 처음 자본금 ${fmtWon(o.cap0)}) · 매달 임대료 ${fmtWon(o.rent)}${o.ok ? '' : ` · ${o.why}`}`, ok: () => o.ok, f: s => { fireEvent(s, 'co_found', { f: d.f, fl: o.fl, loc: o.loc, band: d.band }); return ''; } }));
  for (const rid of CO_LOC_ORD) if (rid !== d.loc) C.push({ locTab: rid, t: `📍 ${REGION_BY[rid].n}에서 찾는다`, h: `시작 금액 ${fmtWon(coLocMin(rid, d.f))}부터 · ${coLocSub(s, rid)}`, f: s => { fireEvent(s, 'co_bld_pick', { f: d.f, loc: rid, band: d.band }); return ''; } });
  return C.concat([{ t: '다음에 한다', no: 1, f: s => d.band && typeof lbBandCancel === 'function' ? lbBandCancel(s) : '' }]); // v261: 밴드 창에서 온 레이블 차리기를 그만두면 밴드는 인디 그대로 (music.js)
}
E({
  id: 'co_bld_pick', cat: '창업', tag: 'career',
  title: (s, d) => `사옥 고르기 · ${CO_FIELDS[d.f].n}`,
  init(s, d) { if (!CO_FIELDS[d.f] || coOn(s) || !coFoundExp(s, d.f)) { d.skip = true; return; } if (!CO_LOC[d.loc]) d.loc = coLocDef(s, d.f); }, // v263: 그 업계 경력이 모자라면 열지 않는다
  text: (s, d) => `${josa(CO_FIELDS[d.f].n, '을를')} 차릴 사옥을 고른다. 지금 보는 곳은 ${REGION_BY[d.loc].n} (${coLocSub(s, d.loc)}).\n\n사옥이 클수록 방을 많이 들일 수 있지만 보증금과 매달 임대료가 비싸다. 시작 금액은 내 돈에서 나가고, 보증금을 뺀 나머지가 회사의 처음 자본금이 된다. 더 큰 사옥으로는 나중에 이사할 수 있다.\n\n내 돈 ${fmtWon(s.money)} · 지금 사는 곳 ${REGION_BY[s.region].n}`,
  ch: (s, d) => coBldPickCh(s, d),
});
// 직원 뽑기 (설립 절차 마지막, 고르지 않아도 된다): 새 회사 분야에 맞는 자리만. 한 명 뽑을 때마다 이 창으로 돌아온다
// v199: 모든 회사에 헤드헌터('cast') 자리가 있다 (앞으로 만들 회사도 꼭 넣는다). MCN의 크리에이터 발굴 팀장(mfind)은 헤드헌터가 됐다
// v203: 마케터('mkt')도 모든 회사에
// v385: 헤드헌터 → 캐스팅 디렉터 (알아보는 눈 — 스카우트)와 설득으로 나눴다. v395: 설득은 본부장 (lead.js)
const CO_NEW_JOBS = { music: ['cast', 'mkt', 'anr', 'trainer', 'tmgr', 'prod'], vidol: ['cast', 'mkt', 'trainer', 'tmgr'], mcn: ['cast', 'mkt', 'edit'], video: ['pd', 'cast', 'mkt'], anime: ['pd', 'cast', 'mkt'], label: ['cast', 'mkt', 'anr', 'trainer', 'live'], sf: ['hf'] };
// 회사마다 캐스팅 디렉터가 하는 일 · 디렉터가 같이 쓰는 특기 (스카우트 + 그 회사 사람을 보는 특기)
const CO_HH_H = { music: '오디션 지원자를 보는 눈 · 숨은 원석을 데려온다', vidol: '오디션 지원자를 보는 눈 · 숨은 원석을 데려온다', mcn: '영입할 크리에이터를 찾고 앞으로 1년을 내다본다', video: '배우 · 감독 후보를 보는 눈', anime: '감독 · 작화감독 · 성우 후보를 보는 눈', label: '계약할 인디 밴드 · 싱어송라이터를 찾고 앞으로 클 아티스트를 알아본다' };
function coHHKs(f) { return f === 'mcn' ? ['scout', 'edit'] : f === 'video' ? ['scout', 'direct', 'acting'] : f === 'anime' ? ['scout', 'art'] : ['scout']; }
// 효과 곡선 (v199 — 스카우트 · 설득 · 사업이 모두 같은 곡선): 레벨이 높을수록 가파르게 커진다 — (스카우트/100)². 30이면 0.09 · 50이면 0.25 · 70이면 0.49 · 90이면 0.81
function coHHc(sc) { return Math.pow(U.clamp(sc || 0, 0, 100) / 100, 2); }
function coHH(s, f) { return coOn(s) ? coStaff(s, 'cast', f).sort((a, b) => lv(b, 'scout') - lv(a, 'scout'))[0] || null : null; }
function coHHSc(s, f) { return coOn(s) ? coCastTeam(s, coT(s), f || coMainF(coT(s))) : 0; } // v386: 디렉터 팀 스카우트 (MCN 크리에이터 찾기 · 레이블 영입)
// ───── v385: 설득 (영입 · 재계약 · 섭외 · 학교 제휴) ─────
//   v395 (사용자 2026-12-22 "지금 있는 섭외 매니저의 일을 전부 본부장이 하는 걸로 하고, 섭외 매니저 직업은 그냥 없애자"): 본부장이 나선다 — 가수 일 (key 그룹 번호 · 'me:band')은 그 본부의 본부장,
//     회사 전체 일이거나 그 본부에 본부장이 없으면 설득을 가장 잘하는 본부장. 본부장이 없는 회사는 대표
//   대표 (맡긴 회사는 CEO)의 설득이 더 높으면 대표가 나선다 (절반으로 깎지 않는다 — 사용자 답 9). 곡선은 다른 실력과 같은 coHHc
function coBossP(s, f) { const t = coT(s), C = coCeo(t, f); return C ? ceoP(s, C) : me(s); }
// 나서는 사람 { x, lv 설득, me 플레이어인가, hd 본부장인가 } (아무도 설득이 없으면 lv 0)
function coPersWho(s, f, key) {
  if (!coOn(s)) return { x: null, lv: 0 };
  const t = coT(s), ff = f || coMainF(t), b = coBossP(s, ff), bl = b ? lv(b, 'pers') : 0, H = dvPers(s, t, ff, key);
  if (H && lv(H, 'pers') >= bl) return { x: H, lv: lv(H, 'pers'), hd: 1 };
  return { x: b, lv: bl, me: !!b && b.id === s.me };
}
function coPers(s, f, key) { return coHHc(coPersWho(s, f, key).lv); }
// 화면 줄 (나선 사람과 그 사람의 화술): '제1본부 본부장 ○○ · 화술 68' · 대표가 나서면 '대표 ○○ · 화술 30'
function coPersTxt(s, f, key) { const w = coPersWho(s, f, key); return w.x ? `${w.hd ? `${(dvBy(coT(s), f || coMainF(coT(s)), w.x.co.hdv) || { n: '' }).n} 본부장`.trim() : w.me && !coT(s).hire ? '대표' : 'CEO'} ${w.x.name} · 화술 ${lvi(w.x, 'pers')}` : ''; }
// 플레이어가 직접 설득에 나섰으면 조금 는다 (실제로 제안한 것만 — 성공 한 건 0.5 · 거절 한 건 0.25, 다섯 건까지)
function coPersUse(s, f, yes, no = 0, key) { const w = coPersWho(s, f, key), n = Math.min(5, yes + no); if (!(n > 0 && w.me)) return; if (!has(me(s), 'pers')) addLog(s, '직접 설득에 나서다 보니 사람을 설득하는 요령이 생겼다.' + learnMe(s, 'pers'), 'career'); else useSkill(s, me(s), 'pers', n * (0.25 + 0.25 * yes / (yes + no))); } // v395: 본부가 없는 회사는 대표가 설득한다 — 처음 나서면 배운다
// ───── 마케터 (v203): 모든 회사에 '마케터' 자리 (앞으로 만들 회사도 넣는다) ─────
// 특기: 사업(마케팅 실력) · 학업. 효과는 헤드헌터처럼 사업 레벨의 곡선 (사업/100)² — 30이면 0.09 · 50이면 0.25 · 70이면 0.49 · 90이면 0.81
// ① 회사 평판: 매달 +0.3 × 곡선, 가만두면 잊히는 속도 × (1 − 0.5 × 곡선)
// ② 회사마다 마케터가 있어야 하는 일: 기획사 단독 콘서트 · 버츄얼 3D 라이브 콘서트 · MCN 개인 행사 · 영상 · 애니 큰 곳(★★★)에 걸기
// ③ 마케터가 좋을수록 잘되는 일: 굿즈 +30% × 곡선, 콘서트 수요 +15% × 곡선(예상 수요도 내다본다), 작품 홍보(반응 +5 × 곡선) · 배급 설득
const CO_MK_H = {
  music: '회사 평판을 올린다 · 단독 콘서트는 마케터가 있어야 열고, 예상 수요를 내다본다 · 굿즈가 더 팔린다',
  vidol: '회사 평판을 올린다 · 3D 라이브 콘서트는 마케터가 있어야 연다 · 굿즈가 더 팔린다',
  mcn: '회사 평판을 올린다 · 개인 행사(팬미팅)는 마케터가 있어야 연다 · 굿즈가 더 팔린다',
  video: '회사 평판을 올린다 · 큰 곳(★★★ 배급사 · 방송사 · OTT · 플랫폼)에 걸려면 마케터가 있어야 한다 · 홍보로 작품 반응이 오른다',
  anime: '회사 평판을 올린다 · 큰 곳(★★★ 배급사 · 방송사 · OTT · 플랫폼)에 걸려면 마케터가 있어야 한다 · 홍보로 작품 반응이 오른다',
  label: '회사 평판을 올린다 · 레이블 합동 공연은 마케터가 있어야 연다 · 소속 아티스트와 내 밴드의 새 곡 홍보가 잘된다',
};
//   v384: key = 맡긴 일 (그룹 id · 'me:band' · 작품 id) — 그 일을 맡은 팀의 팀장 · 실력. 없으면 회사 전체의 일: 팀이 하나라도 있나 (맨 앞 팀장) · 팀들 실력의 평균
function coMk(s, f, key) { if (!coOn(s)) return null; const t = coT(s), x = coTmFor(s, t, f || coMainF(t), 'mkt', key); return x && x.H; }
function coMkc(s, f, key) { if (!coOn(s)) return 0; const t = coT(s); return coTmC(s, t, f || coMainF(t), 'mkt', 'biz', key); }
// ───── v368: 팀 실력 · 업무 과중 · 회의실 (사용자 '기획-직원개편' 과부하 · 마케팅 팀 · 공연 기획자 · 답 2026-12-17 — 기획-v368.md ③) ─────
// 업무 과중: 팀원 한 사람 몫(팀이 맡은 일 ÷ 팀원 수, 올림)이 기준을 넘으면 팀 전체 실력이 20% + 넘은 개수마다 10% 깎인다 (0까지)
//   마케팅 팀 기준 2 (그룹 + 작품) · 공연 기획 팀 기준 3 (공연). 화면에는 '업무 과중'만 (깎이는 비율은 백과사전)
const CO_OV_THR = { mkt: 2, live: 3 }, CO_MEET_M = 1.1, CO_MEET_JOBS = ['cast', 'mkt', 'anr', 'pd', 'live', 'hf'], CO_OV_W = '업무 과중';
function coOverload(n, thr) { return n <= thr ? 1 : Math.max(0, 0.8 - 0.1 * (n - thr)); }
// ───── v387: 트레이너 업무 과중 (기획-v387.md — 사용자 2026-12-21 "21명부터" · "추천대로 해") ─────
//   트레이너 한 사람 몫 = 그 분야 그 특기를 배우는 사람 ÷ 그 분야 그 특기 트레이너 수 (올림 — 마케팅 팀 업무 과중과 같은 식)
//   20명을 넘으면 (21명부터) 20%, 한 명 늘 때마다 2%씩 더 깎인다 (61명이면 0 — 바닥 없음 · 혼자 연습하는 몫은 그대로)
//   사람마다 트레이너에게 나눠 맡기는 일은 트레이닝 매니저 (v389~390)가 한다 — 그때까지는 그 분야에서 가장 잘 가르치는 한 명이 모두를 가르친다 (사용자 "배정하는 규칙을 비워뒀다가 트레이닝 매니저 들어오면서")
//   대표 (플레이어)가 직접 가르치면 늘 20% 깎인다 (ceo — 사용자 "고정적으로 20% 걸어. 딴 일 하기도 바쁜데") · pool: 직원 추천 명단 수 (회사 크기 1 · 2 · 3 — 사용자 "8/12/16으로 늘려")
const CO_TR_OV = { n: 20, a: 0.2, d: 0.02, ceo: 0.8 }, CO_TR_POOL = [0, 8, 12, 16];
function coTrOv(n) { return n <= CO_TR_OV.n ? 1 : Math.max(0, 1 - CO_TR_OV.a - CO_TR_OV.d * (n - CO_TR_OV.n - 1)); }
// 분야 · 특기마다 배우는 사람 수 — 실제로 연습하는 세 곳과 같은 조건 (coTrainMonth 연습생 · coGroupMonth 프로젝트가 아닌 그룹 · coVGenMonth 데뷔한 기수 · 같은 사람은 한 번)
function coTrLearnMap(s, t) {
  const M = {}, seen = {}, add = (x, f, dv) => { for (const k of coSkillsOf(x)) { const q = f + ':' + k; if (seen[q + ':' + x.id]) continue; seen[q + ':' + x.id] = 1; M[q] = (M[q] || 0) + 1; if (dv) M[q + ':' + dv] = (M[q + ':' + dv] || 0) + 1; } }; // v394: 본부마다도
  //   v402: 커리큘럼이 있는 연습생은 특기마다 칸 수 ÷ 2명 (네 칸을 다 쓰면 두 명 몫 — 사용자 "4칸 다 쓰면 과부하 카운트 2배"). A 담당이 정해진 몫 · P 담당마다 · G 데뷔한 사람 (curri.js)
  const A = {}, P = {}, G = {}, cu = (x, f) => { for (const k of new Set(x.co.cu)) { const q = f + ':' + k, n = cuN(x.co.cu, k) / 2, w = x.co.ta && x.co.ta[k]; M[q] = (M[q] || 0) + n; if (w) { A[q] = (A[q] || 0) + n; P[w] = (P[w] || 0) + n; } } };
  for (const x of coTrainees(s)) if (!milOn(s, x.id, x)) x.co.cu ? cu(x, x.co.f || coXF(x)) : add(x, x.co.f || coXF(x));
  const M0 = Object.assign({}, M);
  for (const g of t.groups || []) { if (g.kind === 'vt' ? !g.debuted : g.proj) continue; const f = g.kind === 'vt' ? 'vidol' : coGF(g); for (const x of coP(s, g.members)) add(x, f, dvOfK(t, f, g.id)); }
  for (const q in M) if (M[q] > (M0[q] || 0)) G[q] = M[q] - (M0[q] || 0);
  return { t, m: s.t, M, A, P, G };
}
//   달 연습 동안만 한 번 센 값을 쓴다 (coMonth) — 화면 · 그 밖에는 부를 때마다 새로 센다 (같은 달에 뽑거나 내보낸 뒤 낡은 값을 주지 않게 — 조언자)
let CO_TRN = null;
function coTrMap(s, t) { return CO_TRN && CO_TRN.t === t && CO_TRN.m === s.t ? CO_TRN : coTrLearnMap(s, t); }
function coTrLearnN(s, t, f, k) { return coTrMap(s, t).M[f + ':' + k] || 0; }
// v402: 그 트레이너들이 담당으로 맡은 몫 (커리큘럼 — 매니저가 없으면 0)
function coTrOwnN(s, t, L) { const P = coTrMap(s, t).P; return L.reduce((a, x) => a + (P[x.id] || 0), 0); }
// 그 트레이너가 맡은 배우는 사람 (v394: 본부가 있으면 그 본부 몫)
function coTrLearnX(s, t, f, x) { const P = dvF(t, f) ? dvTrPool(s, t, f, x.co.k, dvOfX(t, f, x)) : null; return P ? P.n : coTrLearnN(s, t, f, x.co.k); }
// 트레이너 한 사람 몫 (트레이너가 없으면 0)
//   x: 그 트레이너네 본부 몫으로 (v394)
function coTrTeamN(s, t, f, k, x) { const P = x && dvF(t, f) ? dvTrPool(s, t, f, k, dvOfX(t, f, x)) : null, o = x ? coTrOwnN(s, t, [x]) : 0, oe = o ? o / coRsE(s, f, [x]) : 0; if (P) return P.L.length ? coLoad(P.n / P.L.length + o, P.n / coRsE(s, f, P.L) + oe) : 0; const T = coStaff(s, 'trainer', f).filter(x => x.co.k === k), n = T.length; if (!n) return 0; const m = x ? coTrLearnN(s, t, f, k) - (coTrMap(s, t).A[f + ':' + k] || 0) : coTrLearnN(s, t, f, k); return coLoad(m / n + o, m / coRsE(s, f, T) + oe); } // v478
//   v394: 그 분야에서 가장 바쁜 트레이너의 몫 (본부마다 따로 가르칠 때 — 본부가 없으면 배우는 사람 n ÷ 트레이너 c)
function coTrPer(s, t, f, k, n, c) { return dvF(t, f) || cuCOn(s, t, f) ? Math.max(0, ...coStaff(s, 'trainer', f).filter(x => x.co.k === k).map(x => coTrTeamN(s, t, f, k, x))) : c ? coLoad(n / c, n / coRsE(s, f, coStaff(s, 'trainer', f).filter(x => x.co.k === k))) : 0; }
function coTrOver(s, t, f, k, x) { return coTrTeamN(s, t, f, k, x) > CO_TR_OV.n; }
// 직원 탭 트레이너 줄: 특기 · 그 분야 배우는 사람 · 월급
function coTrLine(s, t, f, x) { const L = k => `${lvi(x, k)}${coStPot(x, k)}`; return coStaffLine0(x, L) + ` · ${cuTrTx(s, t, f, x)} · 월급 ${fmtWon(x.co.sal)}${rvCTx(s, x)}${coRsTx(s, x)}`; }
// ───── v384: 1사무실 1팀 (기획-v384.md — 사용자 2026-12-17 '1사무실=1팀') ─────
//   팀 = 그 회사 그 팀의 사무실 하나 (방 id). 번호는 먼저 들인 사무실부터 (사옥 방 목록의 차례). 로비 · 연습실에 앉은 사람은 1팀, 사무실이 없으면 그 사람들이 그 팀 (rid '')
//   저장: 방 R.hd 팀장 · R.tw1 처음 일을 나눠 받음 / t.f[f].heads 1팀 팀장 (사무실이 없을 때 · 예전 저장) / t.f[f].tw[job][일] = 맡은 사무실의 방 id
//   읽는 함수 (coTms · coTmPlan · coHead)는 아무것도 적지 않고 난수도 쓰지 않는다 (화면이 부른다). 적는 때는 달마다 한 번 (coTmSync — coMonth 맨 앞)과 플레이어가 고를 때 (coTmSet · coHeadSet)뿐
//   사무실이 하나뿐인 회사는 v383과 숫자가 같다 (dev/bot/eq384.sh)
function coTmRooms(t, f, job) { const B = coBldB(t, coBld(t, f)); return B ? B.rooms.filter(R => R.k === 'office' && R.team === coTeamOf(job) && (!R.tf || R.tf === f)) : []; }
// 팀 목록: [{ R 사무실 (없으면 null), rid, L 사람들, H 팀장 }]
function coTms(s, t, f, job) {
  const Rs = coTmRooms(t, f, job), L = coStaff(s, job = coTeamOf(job), f).concat(job === 'trainer' ? coStaff(s, 'tmgr', f) : []), T = (Rs.length ? Rs : [null]).map(R => ({ R, rid: R ? R.id : '', L: [], H: null }));
  for (const x of L) (T.find(y => y.rid && y.rid === x.co.rm) || T[0]).L.push(x);
  for (const y of T) { y.H = coTmHead(t, f, job, y, y === T[0]); y.e = coRsE(s, f, y.L); } // v478: e 유효 인원
  return T;
}
// 1팀 팀장 (1팀에 사람이 없으면 사람이 있는 맨 앞 팀)
function coHead(s, t, f, job) { const y = coTms(s, t, f, job).find(z => z.H); return y ? y.H : null; }
// 팀장을 적어 둔다: 달마다 (coTmSync) · 뽑거나 내보내거나 옮긴 바로 뒤 — 먼저 온 팀장이 그대로 이어 가게
function coTmHeads(s, t, f, job) {
  job = coTeamOf(job); const F = t.f[f]; if (!F || !CO_TEAM_ORD.includes(job)) return;
  const T = coTms(s, t, f, job); for (const y of T) if (y.R) { if (y.H) y.R.hd = y.H.id; else delete y.R.hd; }
  if (T[0].H) (F.heads = F.heads || {})[job] = T[0].H.id;
}
//   v402: 트레이닝 팀은 업무 평가 70 이상인 사람부터 (사용자 2026-12-23 "평가 높음+스카우트 특기 레벨을 기준으로") — 그런 사람이 없으면 모두 가운데서
function coHeadSort(L) { const g = x => coTeamOf(x.co.job) === 'trainer' && rvCEv(x) >= RV.ld0 ? 1 : 0; return L.slice().sort((a, b) => g(b) - g(a) || coHeadLv(b) - coHeadLv(a) || a.co.since - b.co.since); }
function coTmHead(t, f, job, y, first) {
  const L = y.L, by = id => id && L.find(x => x.id === id); if (!L.length) return null;
  return (y.R && by(y.R.hd)) || (first && by(((t.f[f] || {}).heads || {})[job])) || coHeadSort(L)[0];
}
// 팀 이름: 같은 팀 사무실이 둘 이상일 때만 번호 ('마케팅 2팀')
function coTmN(t, f, job, rid) { const L0 = coTmRooms(t, f, job), dv = dvF(t, f) ? dvOfR(t, f, L0.find(R => R.id === rid)) : '', L = dvF(t, f) ? L0.filter(R => dvOfR(t, f, R) === dv) : L0, i = L.findIndex(R => R.id === rid), n = CO_TEAM_N[job] || ''; const d = i >= 0 ? dvBy(t, f, dvOfR(t, f, L[i])) : null, m = L.length > 1 && i >= 0 ? n.replace(/ ?팀$/, ` ${i + 1}팀`) : n; return d ? `${d.n} ${m}` : m; } // v394: 본부 이름을 앞에
// 팀이 맡는 일 [{ k 열쇠, n 이름 }] — 마케팅: 그 회사의 그룹 · 기수 · 레이블 음악가 (+ 레이블에 있는 내 밴드) · 만드는 작품 (프로젝트 그룹 · MCN 크리에이터는 세지 않는다) / 공연 기획: 레이블 음악가 + 내 밴드
function coTmItems(s, t, f, job) {
  if (!CO_OV_THR[job] || f === 'mcn' || (job === 'live' && f !== 'label')) return [];
  if (f === 'video' || f === 'anime') {
    //   켄고 검수 (v368): 공개 결과 (co_vres · co_ares)를 기다리는 작품도 센다 — 만드는 목록에서 빠진 뒤 흥행을 셈한다
    const an = f === 'anime', id = an ? 'co_ares' : 'co_vres', Q = (s.queue || []).concat(s.pending || []).filter(q => q.id === id).map(q => (q.d && q.d.pj) || {});
    return ((an ? t.aw : t.vw) || []).concat(Q).map(p => ({ k: p.id, n: p.title, pj: p }));
  }
  const b = f === 'label' && typeof bandLb === 'function' && bandLb(s) ? [{ k: 'me:band', n: s.tracks.band.b ? s.tracks.band.b.name : '밴드', band: 1 }] : [];
  return (f === 'label' && job === 'live' ? lbActs(t) : coGroupsF(t, f).filter(g => !g.proj)).map(g => ({ k: g.id, n: g.name, g })).concat(b);
}
// 한 사람 몫이 가장 적은 팀 (같으면 사람이 많은 팀 → 앞 팀)
function coTmLeast(on) { return on.reduce((a, y) => { const d = y.w * a.e - a.w * y.e; return d < 0 || (d === 0 && y.L.length > a.L.length) ? y : a; }); }
// 지금 누가 무엇을 맡고 있나: { T 팀들 (w 맡은 일 수 · I 맡은 일), on 사람이 있는 팀들, by[일] 지금 일하는 팀, own[일] 원래 맡은 사무실 }
//   적어 둔 사무실에 사람이 없으면 다른 팀이 봐 준다 (사람이 오면 다시 그 팀) · 아직 적지 않은 일은 한 사람 몫이 가장 적은 팀 (coTmSync가 그대로 적는다)
function coTmPlan(s, t, f, job) {
  const T = coTms(s, t, f, job), I = coTmItems(s, t, f, job), M = (((t.f || {})[f] || {}).tw || {})[job] || {}, on = T.filter(y => y.L.length), by = {}, own = {}, nw = [], cov = [];
  for (const y of T) { y.w = 0; y.I = []; }
  if (on.length) {
    const put = (y, it) => { y.w++; by[it.k] = y; };
    //   v394: 본부의 일은 그 본부 사무실이 (lead.js dvTeams — 본부가 없으면 늘 모든 팀)
    for (const it of I) { let y = M[it.k] && T.find(z => z.rid === M[it.k]); if (y && y.L.length && !dvTeams(t, f, on, it.k).includes(y)) y = null; if (!y) nw.push(it); else { own[it.k] = y.rid; if (y.L.length) put(y, it); else cov.push(it); } }
    for (const it of nw) { const y = coTmLeast(dvTeams(t, f, on, it.k)); own[it.k] = y.rid; put(y, it); }
    for (const it of cov) put(coTmLeast(dvTeams(t, f, on, it.k)), it);
    for (const it of I) if (by[it.k]) by[it.k].I.push(it);
    for (const y of on) y.w = y.I.length;
  }
  return { T, I, on, by, own };
}
// 그 일을 맡은 팀 (공개 결과를 셈하는 작품처럼 목록에서 막 빠진 일은 적어 둔 팀 · 아직 없는 일은 새로 맡을 팀). key가 없으면 맨 앞 팀
function coTmFor(s, t, f, job, key) {
  const P = coTmPlan(s, t, f, job); if (!P.on.length) return null; if (key == null) return P.on[0];
  const rid = (((t.f[f] || {}).tw || {})[job] || {})[key];
  return P.by[key] || (rid && P.on.find(y => y.rid === rid)) || coTmLeast(dvTeams(t, f, P.on, key));
}
function coTmPer(y) { return y.L.length ? coLoad(y.w / y.L.length, y.w / y.e) : 0; }
function coTmOver(job, y) { return CO_OV_THR[job] != null && coTmPer(y) > CO_OV_THR[job]; }
// 팀 실력: 팀장 80% + 팀원 10%씩 (혼자여도 80% — 사용자: "팀장이 혼자 일하면 당연히 업무 능률 떨어지는 게 정상임"). 업무 과중을 깎고, 100을 넘지 않는다
function coTmLv(job, sk, y) {
  if (!y.L.length) return 0;
  return Math.min(100, (0.8 * lv(y.H, sk) + 0.1 * y.L.filter(x => x !== y.H).reduce((a, x) => a + lv(x, sk), 0)) * (CO_OV_THR[job] != null ? coOverload(coTmPer(y), CO_OV_THR[job]) : 1));
}
// 실력의 곡선 × 회의실: 그 일을 맡은 팀 · key가 없으면 (회사 평판 · 레이블 합동 공연 · MCN) 사람이 있는 팀들의 평균
function coTmC(s, t, f, job, sk, key) {
  const c = y => coHHc(coTmLv(job, sk, y)) * coMeet(s, t, f, job, y); if (key != null) { const y = coTmFor(s, t, f, job, key); return y ? c(y) : 0; }
  const on = coTmPlan(s, t, f, job).on; return on.length ? on.reduce((a, y) => a + c(y), 0) / on.length : 0;
}
// 회의실: 2명 이상인 팀 (마케팅 · A&R · 기획 · 공연 기획)이 함께 일하면 1.10배 (사옥에 하나뿐 · 겹치지 않는다 — 사용자 2026-12-17 답 4: 개인 활동 · 트레이닝 팀은 빼고)
function coMeet(s, t, f, job, y) { return (CO_MEET_JOBS.includes(job) && y.L.length >= 2 && coRoomHas(t, coBld(t, f), 'meet') ? CO_MEET_M : 1) * dvM(s, t, f, dvOfR(t, f, y.R)); } // v394: 본부장 (lead.js dvM — 본부가 없으면 1)
// 달마다 한 번 (coMonth 맨 앞): 없어진 일 · 사무실을 지우고 → 처음 사람이 들어온 사무실이 일을 넘겨받고 → 아직 안 적은 일과 팀장을 적는다
//   넘겨받기: 옮기면 두 팀의 한 사람 몫이 더 고르게 될 때만, 몫이 가장 큰 팀의 일을 뒤 (가장 최근에 생긴 것)부터. 한 번 나눠 받은 사무실 (tw1)은 그 뒤로 플레이어가 바꿀 때까지 그대로
function coTmSync(s, t, f) {
  const F = t.f[f]; if (!F) return;
  for (const job of CO_TEAM_ORD) {
    if (CO_OV_THR[job] && (f === 'label' || job === 'mkt') && f !== 'mcn') {
      const T = coTms(s, t, f, job), I = coTmItems(s, t, f, job), K = new Set(I.map(it => it.k)), M = (F.tw = F.tw || {})[job] = (F.tw || {})[job] || {}, on = T.filter(y => y.L.length), nw = on.filter(y => y.R && !y.R.tw1), held = new Set((F.twh || {})[job] || []);
      for (const k in M) if (!K.has(k) || !T.some(y => y.rid === M[k])) delete M[k];
      if (dvF(t, f)) for (const k in M) { const y = T.find(z => z.rid === M[k]); if (y.L.length && !dvTeams(t, f, on, k).includes(y)) delete M[k]; } // v394: 다른 본부로 옮긴 일
      const cn = (a, b) => dvF(t, f) ? a.o.slice().reverse().find(it => dvTeams(t, f, on, it.k).includes(b)) : a.o[a.o.length - 1];
      if (on.length > 1 && nw.length) for (let n = 0; n < 999; n++) {
        for (const y of on) { const o = I.filter(it => M[it.k] === y.rid); y.w = o.length; y.o = o.filter(it => !held.has(it.k)); }
        const r = y => y.w / y.L.length; let mv = null;
        for (const b of nw.slice().sort((p, q) => r(p) - r(q) || q.L.length - p.L.length)) { const a = on.filter(y => y !== b && y.o.length && cn(y, b)).sort((p, q) => r(q) - r(p))[0]; if (a && r(a) - r(b) > (1 / a.L.length + 1 / b.L.length) / 2 + 1e-9) { mv = [a, b]; break; } }
        if (!mv) break;
        M[cn(mv[0], mv[1]).k] = mv[1].rid;
      }
      const P = coTmPlan(s, t, f, job);
      for (const it of I) if (!M[it.k] && P.own[it.k]) M[it.k] = P.own[it.k];
      for (const y of nw) { y.R.tw1 = 1; const L = I.filter(it => M[it.k] === y.rid); if (T.length > 1 && L.length) addLog(s, `「${coFName(t, f)}」 ${coTmN(t, f, job, y.rid)}이 ${L.map(it => `「${it.n}」`).join(' · ')}${josa(L[L.length - 1].n, '을를').slice(L[L.length - 1].n.length)} 맡았다.`, 'career'); }
    }
    coTmHeads(s, t, f, job);
  }
  delete F.twh;
}
// 그 팀 사무실의 빈자리 (사무실이 하나뿐이거나 없으면 로비까지 세는 예전 방식 — coStaffSeat)
function coTmFree(s, t, f, job, T, y) { return T.length < 2 ? coStaffSeat(s, t, f, job) : Math.max(0, coRoomCap(y.R) - (coBldOcc(s, t, coBld(t, f))[y.rid] || 0)); }
// 맡은 일을 나누는 팀인가 (마케팅 · 공연 기획)
function coTwHas(f, job) { return CO_OV_THR[job] != null && f !== 'mcn' && (job !== 'live' || f === 'label'); }
// 방 창 · 직원 탭의 '맡은 그룹 N곳' 줄 ([보기] → 방 창 오른쪽 목록 — ui.js g2TwHTML)
function coTwW(f) { return f === 'video' || f === 'anime' ? ['작품', '편'] : ['그룹', '곳']; }
function coTwOpen(t, f, job, rid) { const b = coBld(t, f), B = coBldB(t, b), R = (rid && coRoomById(t, b, rid)) || (B && B.rooms.find(x => x.k === 'lobby')); if (R) g2RoomOpen(b, R.id, { tw: { f, job, rid: rid || '' } }); }
function coTwAct(s, t, f, job, y) { const [w, u] = coTwW(f), n = y.I.map(it => `「${it.n}」`).join(' · '); return { job, emo: '📋', t: `맡은 ${w} ${y.I.length}${u}`, sub: n, h: n, ov: coTmOver(job, y) ? 1 : 0, ok: true, btn: '보기', ui: () => coTwOpen(t, f, job, y.rid) }; }
// 기획 팀: '맡은 작품 - 「제목」' · 아랫줄 '촬영 중 · 3개월 남음' (없으면 '쉬는 중')
function coPdAct(s, t, f, y) { const p = coPdMap(s, t, f).M[y.rid], an = f === 'anime', h = p ? `${(an ? A_STAGE : V_STAGE)[p.stage]} · ${coPjRelN(p, an ? A_KIND : V_KIND)}` : ''; return { job: 'pd', emo: '📋', t: `맡은 작품 - ${p ? `「${p.title}」` : '쉬는 중'}`, sub: h, h, ok: true, btn: '보기', ui: () => coTwOpen(t, f, 'pd', y.rid) }; }
// 팀 사무실 방 창의 할 일: 팀장 · 맡은 일 · (기획 팀) 작품 기획 회의 · (A&R) 곡 창고 · 이 팀에 뽑기
const CO_JOB_IC = { cast: '🔍', mkt: '📣', anr: '🎧', pd: '🙋', live: '🎤', hf: '🔎' };
function coTmActs(s, t, f, job, R) {
  const P = coTmPlan(s, t, f, job), y = P.T.find(z => z.rid === R.id); if (!y) return [];
  const A = [{ job, emo: '👑', t: '팀장', sub: y.H ? y.H.name : '없음', ok: y.L.length > 1, why: y.L.length ? '팀에 한 명뿐이다' : '팀에 사람이 없다', btn: '바꾸기', ui: () => g2RoomOpen(coBld(t, f), R.id, { tw: { f, job, rid: R.id, hd: 1 } }) }];
  if (job === 'pd') {
    const an = f === 'anime', w = (an ? coAWhy : coVWhy)(s, t, R.id), O = coPdMap(s, t, f);
    A.push(coPdAct(s, t, f, y), { job, now: !w && !O.n, emo: an ? '🎨' : '🎬', t: an ? '애니 기획 회의' : '작품 기획 회의', sub: `함께 만드는 ${an ? '애니' : '작품'} ${O.n}/${O.cap}편`, ok: !w, why: w, offBtn: /사람이 없다/.test(w) ? '사람 없음' : w, btn: '열기', run: s => { fireEvent(s, an ? 'co_aplan' : 'co_vplan', { pt: R.id }); return ''; } });
  } else if (coTwHas(f, job)) A.push(coTwAct(s, t, f, job, y));
  else if (job === 'anr') { const k = coStkAct(s, t, f, false); if (k) A.push(k); }
  if (dvF(t, f) && DV_TM.includes(job)) A.push({ job, emo: '🏛️', t: '본부', sub: (dvBy(t, f, dvOfR(t, f, R)) || { n: '없음' }).n, ok: true, btn: '바꾸기', ui: () => { UI.coF = f; UI.coTab = 'dv'; openPanel('company'); } }); // v394
  const sn = Math.max(0, coRoomCap(R) - (coBldOcc(s, t, coBld(t, f))[R.id] || 0));
  //   v386: 인사팀 — 심사 분야 (공개 오디션이 있는 회사 · 이 방에 디렉터가 있을 때): 분야마다 몇 명
  if (job === 'cast' && coFdKs(f)) { const D = y.L.filter(x => x.co.job === 'cast'); if (D.length) { const c = {}; for (const x of D) c[x.co.fd || ''] = (c[x.co.fd || ''] || 0) + 1; A.push({ job, emo: '🎯', t: '심사 분야', sub: coFdKs(f).filter(k => c[k]).map(k => `${CO_FD_N[k]} ${c[k]}명`).sort((a, b) => (a.startsWith('전체') ? 1 : 0) - (b.startsWith('전체') ? 1 : 0)).join(' · '), ok: true, btn: '정하기', ui: () => g2RoomOpen(coBld(t, f), R.id, { tw: { f, job, rid: R.id, fd: 1 } }) }); } }
  if (job !== 'trainer') { const w = coHireOK(s, job, f), ch = !CO_MULTI.includes(job) && coStaff(s, job, f).length; A.push({ job, emo: CO_JOB_IC[job], t: `이 팀에 ${CO_JOBS[job]} 뽑기`, sub: `빈자리 ${sn}명`, ok: !w, why: w, btn: ch ? '바꾸기' : coHireFull(s, t, f, job, R.id) ? '바꿔 뽑기' : '뽑기', run: s => { fireEvent(s, 'co_hire', { job, f, rid: R.id }); return ''; } }); }
  return A;
}
// 플레이어가 맡긴다: 그때까지의 담당을 먼저 다 적고 바꾼다 (다른 일이 덩달아 움직이지 않게)
function coTmSet(s, t, f, job, key, rid) {
  const P = coTmPlan(s, t, f, job), y = P.T.find(z => z.rid && z.rid === rid), it = P.I.find(z => z.k === key); if (!y || !it || !y.L.length) return '';
  const F = t.f[f], M = (F.tw = F.tw || {})[job] = (F.tw || {})[job] || {};
  for (const k in P.own) if (P.own[k]) M[k] = P.own[k];
  M[key] = rid; y.R.tw1 = 1;
  const dv = dvOfR(t, f, y.R), d0 = dvOfK(t, f, key), F9 = dvF(t, f); if (F9 && dv !== d0 && (dv || !dvTeams(t, f, P.on, key).includes(y))) { if (dv) (F9.dvg = F9.dvg || {})[key] = dv; else delete F9.dvg[key]; } // v394: 다른 본부의 팀이 맡으면 그 본부로 옮긴다
  const H = F.twh = F.twh || {}; H[job] = (H[job] || []).filter(k => k !== key).concat([key]); // 켄고 검수: 이번 달에 직접 맡긴 일은 다음 달 초 새 사무실이 넘겨받지 않는다
  return `${josa(`「${it.n}」`, '을를')} ${josa(coTmN(t, f, job, rid), '이가')} 맡는다.`;
}
// 사무실이 없어지거나 다른 팀 방이 되면: 그 방의 팀장 · 맡은 일을 지운다 (같은 방 번호로 예전 팀의 일을 물려받지 않게)
function coTmDrop(s, t, R) {
  delete R.hd; delete R.tw1; delete R.dv;
  for (const f of coFields(t)) {
    const W = t.f[f].tw; for (const j in W || {}) for (const k in W[j]) if (W[j][k] === R.id) delete W[j][k];
    //   켄고 검수: 만드는 작품은 다른 팀이 이어받고, 만든 작품은 없어진 팀의 것으로 ('-'). 하나뿐인 기획 사무실이었으면 적지 않은 작품으로 (다시 들인 1팀이 이어 간다)
    if (f === 'video' || f === 'anime') { const rest = coTmRooms(t, f, 'pd').some(x => x !== R); for (const p of coPtWorks(s, t, f)) if (p.pt === R.id) delete p.pt; for (const w of (f === 'anime' ? t.adone : t.vdone) || []) if (w.pt === R.id) { if (rest) w.pt = '-'; else delete w.pt; } }
  }
}
// 만드는 작품 + 공개 결과를 기다리는 작품
function coPtWorks(s, t, f) { const id = f === 'anime' ? 'co_ares' : 'co_vres'; return ((f === 'anime' ? t.aw : t.vw) || []).concat((s.queue || []).concat(s.pending || []).filter(q => q.id === id && q.d && q.d.pj).map(q => q.d.pj)); }
// 사옥을 옮겨 사무실의 방 번호가 바뀌면 맡은 일 · 작품 · 후보 목록도 새 번호로 (mv = { 예전 방: 새 방 })
function coTmMove(s, t, f, mv) {
  const W = t.f[f].tw; for (const j in W || {}) for (const k in W[j]) if (mv[W[j][k]]) W[j][k] = mv[W[j][k]];
  if (f !== 'video' && f !== 'anime') return;
  for (const p of coPtWorks(s, t, f).concat((f === 'anime' ? t.adone : t.vdone) || [])) if (mv[p.pt]) p.pt = mv[p.pt];
  const L = t.mkt && t.mkt.L; for (const k of Object.keys(L || {})) { const i = k.lastIndexOf(':'), to = mv[k.slice(i + 1)]; if (to) { const k2 = k.slice(0, i + 1) + to; if (!L[k2]) L[k2] = L[k]; delete L[k]; } }
}
// 그 사람의 눈에 팀 눈값을 싣는다 (보는 일에만 쓰고 저장하지 않는다 — 이름 · id · 특기는 그 사람 그대로, scoutLv가 그 특기에 이 값을 쓴다 · work.js)
//   v385: 작품을 보는 값 (earLv)도 같은 몫만큼 (m: 올리는 배수)
function coSeeUp(x, k, m) { if (!x || !k || !(m > 1)) return x; const y = Object.create(x), S0 = scoutLv(x, k), E0 = earLv(x, k); y._see = { [k]: Math.min(100, S0 * m) }; y._ear = { [k]: Math.min(100, E0 * m) }; return y; }
// 그 팀이 그 특기로 작품 (A&R의 곡 · 기획 팀의 대본)을 보나, 사람을 보나 — 눈값이 다르다 (work.js earLv 6:4 · scoutLv 8:2)
function coEyeFn(job, k) { return (job === 'anr' && k === 'compose') || (job === 'pd' && k === 'script') ? earLv : scoutLv; }
const CO_MK_NO = '마케터가 있어야 한다 (스태프 탭에서 뽑는다)';
// 설립 절차의 직원 뽑기는 예외: 다시 뽑기까지 기다리는 시간 없이, 자리가 다 찰 때까지 계속 뽑는다
// 한 자리뿐인 직원(캐스팅 디렉터)은 이미 있으면 막고, 여러 명인 직원(트레이너 · 사내 프로듀서 · 편집자)은 방에 빈자리가 있는 만큼 (v366: 등급별 자리 수는 없앴다)
function coFoundHireWhy(s, job, f) {
  const cur = coStaff(s, job, f);
  if (!CO_MULTI.includes(job)) return cur.length ? `이미 ${josa(cur[0].name, '이가')} 있다 (바꾸려면 회사 창 스태프 탭에서)` : coHireSeatWhy(s, coT(s), job, f);
  return coStaffSeat(s, coT(s), f, job) > 0 ? '' : CO_SEAT_NO;
}
const CO_NEW_JOB_H = { cast: '오디션 지원자를 보는 눈', anr: '곡 정보를 보는 눈', trainer: '연습생과 소속 아티스트를 가르친다', tmgr: '연습생마다 커리큘럼과 담당 트레이너를 정한다', prod: '그룹 앨범 기획 · 선정을 맡는다', edit: '크리에이터 영상을 편집해 더 빨리 키운다', pd: '작품 기획 때 보는 눈', live: '소속 아티스트와 내 밴드의 공연을 잡고 객석을 채운다', hf: '의뢰받은 자리에 맞는 경력자를 찾아 옮긴다' };
E({
  id: 'co_new_staff', cat: '창업', tag: 'career', title: '스태프 뽑기 (고르지 않아도 된다)',
  cond: s => coOn(s),
  text: (s, d) => { const t = coT(s), L = coStaff(s, null, d.f); return `「${coFName(t, d.f)}」에서 일할 스태프를 뽑을 수 있다. 지금 안 뽑아도 회사 창 '스태프' 탭에서 언제든 뽑는다.\n\n지금 이 회사 스태프 ${L.length}명${L.length ? ': ' + L.map(x => `${coStaffN(x)} ${x.name}`).join(', ') : ''}`; },
  ch: (s, d) => (CO_NEW_JOBS[d.f] || []).map(job => {
    const n = job === 'trainer' ? '트레이너' : CO_JOBS[job], why = coFoundHireWhy(s, job, d.f), multi = CO_MULTI.includes(job);
    return { t: `${n} 뽑기${multi ? ` (${coStaff(s, job, d.f).length}명)` : ''}`, h: why || (job === 'cast' ? CO_HH_H[d.f] : job === 'mkt' ? CO_MK_H[d.f] : job === 'trainer' && d.f === 'label' ? '소속 아티스트와 내 밴드 멤버에게 악기 · 보컬을 가르친다' : CO_NEW_JOB_H[job]), ok: () => !why, f: s => { fireEvent(s, job === 'trainer' ? 'co_hire_tf' : 'co_hire', job === 'trainer' ? { f: d.f, then: { f: d.f } } : { job, f: d.f, then: { f: d.f } }); return ''; } };
  }).concat([{ t: '그만 뽑는다', no: 1, h: '나중에 회사 창에서 뽑을 수 있다', f: () => '' }]),
});
// 고른 사옥 한 줄 (예전 저장에서 떠 있던 창처럼 사옥을 안 고르고 온 창은 사는 곳의 가장 작은 사옥으로 친다)
function coFoundBld(s, d) { const loc = CO_LOC[d.loc] ? d.loc : coLocDef(s, d.f), L = coBldOpts(s, d.f, loc); return L.find(o => o.fl === d.fl) || L[0]; }
E({
  id: 'co_found', cat: '창업', ledA: (s, d) => d.sub ? '자회사 세우기' : '회사 차리기 (설립 등기)', title: (s, d) => d.sub ? `${coGrpFirst(coT(s)) ? '자회사 · 그룹' : '자회사'} 이름 짓기 · ${CO_FIELDS[d.f].n}` : `회사 이름 · ${CO_FIELDS[d.f].n}`, tag: 'career',
  init(s, d) { d.name = d.sub ? coSubName(coT(s), d.f) : coName(d.f); },
  text: (s, d) => {
    if (d.sub) return `${coGrpFirst(coT(s)) ? `첫 자회사를 세우면 「${coT(s).name}」은 모회사가 되고, 회사들이 한 그룹으로 묶인다. 그룹 이름도 정한다.\n\n` : ''}${coGrpName(coT(s))}의 새 ${josa(CO_FIELDS[d.f].n, '을를')} 세운다. 모회사가 ${fmtWon(CO_ADD_COST)}을 출자한다 (등록면허세는 자회사가 낸다). 자회사는 본사 사옥에 같이 있고, 나중에 사옥을 따로 얻을 수 있다.\n\n모회사 자본금 ${fmtWon(coM(coT(s)))}`;
    const o = coFoundBld(s, d);
    return `${REGION_BY[o.loc].n}의 ${o.n}(${o.fl}층 · ${o.cells}칸)에 내 ${josa(CO_FIELDS[d.f].n, '을를')} 차린다. 회사 이름을 정하자.\n\n시작 금액 ${fmtWon(o.start)} = 보증금 ${fmtWon(o.dep)} + 처음 자본금 ${fmtWon(o.cap0)} · 매달 임대료 ${fmtWon(o.rent)}\n처음 있는 방은 로비와 ${coRK(o.first[1]).n} 1칸이다. 자본금을 더 넣으려면 차린 뒤 회사 창의 '돈 넣기'로 넣는다.\n\n내 돈 ${fmtWon(s.money)} · 지금 사는 곳 ${REGION_BY[s.region].n} · 집에서 ${coDistTxt(coDistAB(s.region, o.loc))}`;
  },
  form: (s, d) => d.sub ? [{ k: 'name', label: '자회사 이름', value: d.name, max: 20 }].concat(coGrpFirst(coT(s)) ? [{ k: 'gname', label: '그룹 이름', value: coGrpName(coT(s)), max: 20 }] : [])
    : [{ k: 'name', label: '회사 이름', value: d.name, max: 20 }],
  cancel: (s, d) => d && d.sub ? '자회사 세우기를 미뤘다.' : d && d.band && typeof lbBandCancel === 'function' ? lbBandCancel(s) : '회사 차리기를 미뤘다.',
  submit(s, d, v) {
    const name = (v.name || '').trim();
    if (!name) return { err: '회사 이름을 적어 주세요' };
    if (d.sub) {
      const t = coT(s), w = coSubWhy(s, t);
      if (w) return { err: w };
      if (t.f[d.f]) return { err: '이미 있는 분야예요' };
      if (coGrpFirst(t)) { const g = String(v.gname || '').trim(); if (!g) return { err: '그룹 이름을 적어 주세요' }; t.gname = g; }
      coAddSub(s, t, d.f, name); if (d.f === 'sf') sfFounded(s, t); // v408
      if (d.f === 'label' && typeof lbFounded === 'function') lbFounded(s, t);
      fireEvent(s, 'co_new_staff', { f: d.f });
      return { log: `${coGrpName(t)}에 자회사 ${josa(`「${name}」`, '을를')} 세웠다. (${CO_FIELDS[d.f].n} · 설립 비용 ${fmtWon(CO_ADD_COST)})` };
    }
    const jb = jobBlock(s, 'agency');
    if (jb) return { err: jb };
    // v241: 자본금을 적지 않는다. 고른 사옥의 시작 금액(보증금 + 처음 자본금)이 내 돈에서 나간다
    const o = coFoundBld(s, d), loc = o.loc, cap = o.start;
    if (cap > s.money) return { err: `내 돈이 모자라요 (시작 금액 ${fmtWon(cap)} · 지금 ${fmtWon(s.money)})` };
    const old = s.tracks.agency || {}; if (old.out) s.shOut = (s.shOut || 0) + old.out; // v499: 앞 회사에서 받은 월급 · 배당 (인생 결산)
    const t = s.tracks.agency = { st: 'active', name, main: d.f, loc, founded: calY(s), months: 0, money: 0, inv: 0, out: 0, sh: [[s.me, 0]], px: shPar(), payR: 0, keepR: 1, f: { [d.f]: { rep: coStartRep(s, d.f, 5), tier: 1, money: 0, since: s.t, cap: 0, re: 0, L: {}, Y: {} } }, tr: [], groups: [], staff: [], crs: [], vw: [], vdone: [], aw: [], adone: [], past: [], bld: coBldMake(d.f, o.fl, loc), audCd: {}, gen: {}, L: {}, lastL: {}, Y: {}, lastY: {}, peakF: 0, rankMax: 0, awN: 0, hist: (old.hist || []).concat(old.name ? [coHistLine(old)] : []) };
    coDeposit(s, t, cap); t.f[d.f].cap = cap;
    coOut(t, t.bld.dep, '사옥 보증금', d.f);
    // 설립 등기 등록면허세 (v169): 자본금의 0.48%, 서울 · 경기 · 인천이면 3배
    const regTax = coOut(t, Math.round(cap * coRegRate(s, t, d.f) / 1e4) * 1e4, '등록면허세', d.f);
    (s.usedNames = s.usedNames || []).push(name);
    milestone(s, `${age(s)}세에 ${josa(`「${name}」`, '을를')} 차리고 대표가 되었다.`);
    const hadBiz = has(me(s), 'biz'), lm = learnMe(s, 'biz', null, true); if (d.f === 'sf') sfFounded(s, t); // v408
    if (d.f === 'label' && typeof lbFounded === 'function') lbFounded(s, t);
    fireEvent(s, 'co_new_staff', { f: d.f });
    return { log: `${REGION_BY[loc].n}의 ${o.n}에 ${CO_FIELDS[d.f].n} ${josa(`「${name}」`, '을를')} 차렸다! 보증금 ${fmtWon(t.bld.dep)}을 내고 자본금 ${fmtWon(o.cap0)}으로 시작한다. 주식 ${shNT(shTot(t))}를 모두 가졌다${regTax ? ` (설립 등기 등록면허세 ${fmtWon(regTax)})` : ''}. 메인 화면 왼쪽의 「회사 대표」를 누르면 회사를 관리할 수 있다.` + (!hadBiz && has(me(s), 'biz') ? `\n\n회사를 차리면서 '사업' 특기를 새로 얻었다. 회사를 운영할수록 늘고, 영업과 회사 일에 쓰인다.` : '') + lm };
  },
});
// 회사 정리: 소속된 사람은 모두 떠난다. 남은 회사 돈은 주주가 지분율대로 나누고, 갚지 못한 빚은 회사와 함께 사라진다 (v488 — 상법 331조: 주주는 넣은 돈까지만 책임진다. 예전엔 내 빚이 됐다)
function coClose(s, why) {
  const t = coT(s);
  // v170: 고용 CEO는 회사를 정리하지 못한다 (물러날 뿐)
  if (t.hire) return hireEnd(s, why);
  for (const f of coFields(t)) coChMine(s, t, f, why); // v357: 문 닫은 회사 목록 (사람이 떠나기 전 값으로)
  if (typeof schPaGone === 'function') for (const f of coFields(t)) { const k = schMeKey(s, t, f); if (k) schPaGone(s, k, coFName(t, f)); } // v360: 맺은 학교 제휴도 끝 (문 닫음)
  for (const x of coTrainees(s)) { x.ck = x.co.kind; if (x.co.part) x.part = x.co.part; x.co = null; x.job = '전 연습생'; }
  for (const g of t.groups.slice()) coDisband(s, t, g, '회사 정리', true);
  for (const f of CO_ANR_FS) coStkGone(s, t, f); // v382
  if (t.f.sf) sfMyShut(s); // v408: 맡은 의뢰 · 보증
  for (const x of coStaff(s)) { x.job = `전 ${coStaffN(x)}`; x.co = null; }
  for (const x of coCrs(s)) { x.co = null; coMcnMove(s, x, null); }
  t.tr = []; t.staff = []; t.crs = []; t.vw = []; t.aw = [];
  // v241: 사옥을 내놓으며 낸 보증금을 돌려받는다
  for (const b of coBlds(t)) { const B = coBldB(t, b); if (B && B.dep > 0) { coIn(t, B.dep, '사옥 보증금 돌려받음', b); B.dep = 0; } }
  // 자회사에 남은 돈은 모회사로 모은다 (자회사 빚은 그 회사와 함께 사라진다 — v488)
  const m = coMainF(t);
  for (const f of coFields(t)) if (f !== m) { const F = t.f[f], v = Math.max(0, F.money || 0); F.money = 0; t.f[m].money = (t.f[m].money || 0) + v; }
  coSync(t);
  let x = '';
  if (t.money > 0) x = ' ' + shLiq(s, t);
  else if (t.money < 0) { t.lostD = -t.money; x = ` 갚지 못한 빚 ${fmtWon(-t.money)}은 회사와 함께 사라졌다.`; t.f[m].money = 0; coSync(t); }
  coCeoGone(s, t, true);
  if (typeof scEnd === 'function') scEnd(t); // v451: 맡긴 조사
  if (typeof rcEnd === 'function') rcEnd(s, t); // v452
  t.st = 'ended'; t.closed = calY(s); t.endNote = `${t.name} 대표 (${why})`;
  milestone(s, why === '파산' ? `${age(s)}세에 ${josa(`「${t.name}」`, '이가')} 파산했다.` : `${age(s)}세에 ${josa(`「${t.name}」`, '을를')} 정리했다.`);
  return `${josa(`「${t.name}」`, '을를')} 정리했다.${x}`;
}
// 자회사 하나만 정리 (v169): 그 회사 사람은 모두 떠나고, 남은 자본금은 모회사로 간다. 갚지 못한 빚은 그 회사와 함께 사라진다 (v488 — 모회사도 넣은 돈까지만 책임진다)
function coCloseSub(s, f, why) {
  const t = coT(s), F = t.f[f], n = coFName(t, f), m = coMainF(t);
  if (!F || f === m) return '';
  coChMine(s, t, f, why); // v357: 문 닫은 회사 목록
  if (typeof schPaGone === 'function') { const k = schMeKey(s, t, f); if (k) schPaGone(s, k, n); } // v360: 이 자회사가 맺은 학교 제휴도 끝 (문 닫음)
  for (const x of coTrainees(s, null, f)) coRelease(s, x);
  for (const g of t.groups.filter(g => coGF(g) === f)) coDisband(s, t, g, '회사 정리', true);
  coStkGone(s, t, f); // v382
  for (const x of coStaff(s, null, f)) { t.staff = t.staff.filter(id => id !== x.id); x.job = `전 ${coStaffN(x)}`; x.co = null; }
  if (f === 'mcn') { for (const x of coCrs(s)) { x.co = null; coMcnMove(s, x, null); } t.crs = []; }
  if (f === 'sf') sfMyShut(s); // v408
  if (f === 'video') t.vw = [];
  if (f === 'anime') t.aw = [];
  // v241: 따로 얻은 사옥은 내놓고 낸 보증금을 돌려받는다
  if (F.own && F.bld && F.bld.dep > 0) { coIn(t, F.bld.dep, '사옥 보증금 돌려받음', f); F.bld.dep = 0; }
  const v0 = F.money || 0, v = Math.max(0, v0);
  if (v0 < 0) { F.money = 0; }
  coLed(t, '자회사 정리', -v, f, true); coLed(t, '자회사 정리', v, m, true);
  t.f[m].money = (t.f[m].money || 0) + v;
  coCeoGone(s, t, true, f);
  coRsLeave(s, t, f); /* v477 */ delete t.f[f]; coSync(t);
  // v198: 이 회사 사옥에 같이 있던 회사는 본사로 돌아간다 · 사옥 이름도 없어진다
  for (const x of coFields(t)) if (t.f[x].in === f) delete t.f[x].in;
  if (t.bldN) delete t.bldN[f];
  coSeatFix(s, t); // 본사로 돌아온 회사 사람들이 본사 방에 자리를 잡는다
  coRsSync(s, t); // v477
  if (UI.coF === f) UI.coF = null;
  milestone(s, why === '파산' ? `${age(s)}세에 자회사 ${josa(`「${n}」`, '이가')} 파산했다.` : `${age(s)}세에 자회사 ${josa(`「${n}」`, '을를')} 정리했다.`);
  return `자회사 ${josa(`「${n}」`, '을를')} 정리했다. ${v0 >= 0 ? `남은 자본금 ${fmtWon(v)}은 모회사로 갔다.` : `갚지 못한 빚 ${fmtWon(-v0)}은 회사와 함께 사라졌다.`}`;
}
// 자본금이 바닥났을 때 (v169: 회사마다). 자회사가 먼저, 모회사는 그다음
// v357: 빚이 한도 (coLim — 세계 회사와 같은 한도)를 넘은 회사만 (예전엔 자본금이 1원만 모자라도). '한도 넘긴 채 둔다'를 고르면 (F.ov) 한도 안으로 돌아오거나 1월 평가 때까지 묻지 않는다
function coShortF(t) { const m = coMainF(t), L = coFields(t).filter(f => !t.f[f].ov && -(t.f[f].money || 0) > coLim(t, f)); return L.find(f => f !== m) || L[0] || null; }
// v209: 넣을 돈을 직접 정한다 (예전엔 모자란 만큼 + 한 달 운영비만 넣어서 이 창이 자꾸 떴다). 처음 적힌 값은 모자란 돈 + 6개월 치 운영비
//   넣는 곳: 자회사면 모회사 출자 · 내 돈 → 모회사 → 자회사 (등록면허세가 붙는다) / 모회사면 내 돈 · 자회사 배당 · 빚. 정리하기는 아래 버튼
function coShortSrc(s, t, f) {
  const m = coMainF(t), rate = f !== m ? coRegRate(s, t, f) : 0, net = v => Math.max(0, Math.floor((v * (1 - rate) - 2e4) / 1e6) * 1e6);
  if (f !== m) return [
    { k: 'inv', t: '모회사가 출자해서 메운다', h: `모회사 자본금 ${fmtWon(coM(t))} · 등록면허세가 붙는다`, max: net(coM(t)) },
    { k: 'me', t: '내 돈을 모회사에 넣어 출자한다', h: `내 돈 ${fmtWon(s.money)} → 모회사 → 자회사 · 등록면허세가 붙는다`, max: net(s.money) },
  ];
  const L = [{ k: 'me', t: '내 돈으로 메운다', h: `내 돈 ${fmtWon(s.money)}`, max: Math.max(0, Math.floor(s.money / 1e6) * 1e6) }];
  const sub = coFields(t).filter(x => x !== m).sort((a, b) => coDivMax(t, b) - coDivMax(t, a))[0];
  if (sub && coDivMax(t, sub) >= 1e6) L.push({ k: 'div', t: `「${coFName(t, sub)}」에서 배당받아 메운다`, h: `쌓인 이익에서`, max: Math.floor(coDivMax(t, sub) / 1e6) * 1e6, sub });
  L.push({ k: 'debt', t: '빚을 내서 메운다', h: s.debt >= CO_DEBT_MAX ? `내 빚 ${fmtWon(s.debt)}` : '', max: Math.max(0, CO_DEBT_MAX - s.debt) });
  return L;
}
// 바닥난 회사가 더 있으면 이어서 묻는다 (자회사를 정리하다 모회사가 바닥나도)
// 모자란 돈(low) · 처음 적을 값(need). 예전 세이브에서 이 창이 떠 있었으면 없으니 그때 센다
function coShortLN(s, d) { if (d.low != null) return; const t = coT(s); d.f = d.f || coShortF(t); const neg = d.f ? Math.max(0, -coM(t, d.f)) : 0; d.low = d.f ? Math.ceil(Math.max(0, neg - coLim(t, d.f)) / 1e6) * 1e6 : 0; d.need = d.f ? Math.ceil((neg + coFixed(s, t, d.f) * 6) / 1e6) * 1e6 : 0; }
function coShortNext(s) { if (coOn(s) && coShortF(coT(s)) && !s.pending) fireEvent(s, 'co_short', {}); }
E({
  id: 'co_short', cat: '자본금', title: (s, d) => { const t = coOn(s) && coT(s); return t && d.f && t.f[d.f] ? `「${coFName(t, d.f)}」 빚 한도 초과` : '빚 한도 초과'; }, tag: 'career',
  cond: s => coOn(s) && !!coShortF(coT(s)),
  init(s, d) {
    d.f = coShortF(coT(s)); if (!d.f) { d.skip = true; return; }
    if (s.army) { coT(s).f[d.f].ov = 1; d.skip = true; addLog(s, `「${coFName(coT(s), d.f)}」의 빚이 한도를 넘었다. 군 복무 중이라 손쓸 수 없다.`, 'career'); return; } // v360 Codex 검수: 군 복무 중에는 돈 넣기 · 회사 정리 창 없이
    d.low = null; coShortLN(s, d);
  },
  text: (s, d) => {
    coShortLN(s, d); const t = coT(s), main = d.f === coMainF(t);
    const neg = Math.max(0, -coM(t, d.f)), lim = coLim(t, d.f);
    return `빚 ${fmtWon(neg)} · 한도 ${fmtWon(lim)} · 한도 안까지 ${fmtWon(Math.max(0, neg - lim))}\n\n매달 꼭 나가는 돈 ${fmtWon(coFixed(s, t, d.f))} · ${main ? `내 돈 ${fmtWon(s.money)}` : `모회사 자본금 ${fmtWon(coM(t))} · 내 돈 ${fmtWon(s.money)}`}`;
  },
  form: (s, d) => {
    coShortLN(s, d); const t = coT(s), L = coShortSrc(s, t, d.f), i0 = Math.max(0, L.findIndex(x => x.max >= d.low)), mx = Math.max(0, ...L.map(x => x.max));
    return [{ k: 'v', type: 'won', label: '넣을 돈', value: Math.max(d.low, Math.min(d.need, L[i0].max)), max: mx }, { type: 'head', label: '어디서 넣을까' }]
      .concat(L.map((x, i) => ({ k: 'src', type: 'radio', v: x.k, on: i === i0, label: x.t, sub: [x.h, x.max >= d.low ? `${fmtWon(x.max)}까지` : '모자란 만큼도 안 된다'].filter(Boolean).join(' · ') })));
  },
  submitT: () => '넣는다',
  fbtn: (s, d) => { const t = coT(s); return [{ t: '한도 넘긴 채 둔다', f: s => { const F = coOn(s) && coT(s).f[d.f]; if (F) F.ov = 1; coShortNext(s); return ''; } }, d.f === coMainF(t) ? { t: '회사를 정리한다', h: coFields(t).length > 1 ? '자회사까지 모두 정리한다' : '', f: s => coClose(s, '자금난') + fx(s, { stress: 8 }) }
    : { t: '이 자회사를 정리한다', f: s => { const r = coCloseSub(s, d.f) + fx(s, { stress: 5 }); coShortNext(s); return r; } }]; },
  submit(s, d, v) {
    coShortLN(s, d); const t = coT(s), f = d.f, m = coMainF(t), x = Math.round(wonVal(v.v)), L = coShortSrc(s, t, f), o = L.find(y => y.k === v.src) || L[0];
    if (!(x > 0)) return { err: '금액을 숫자로 적어 주세요' };
    if (x < d.low) return { err: `적어도 ${fmtWon(d.low)}은 넣어야 빚이 한도 안으로 들어온다` };
    if (x > o.max) return { err: `그렇게는 넣을 수 없다 (${fmtWon(o.max)}까지)` };
    let r;
    if (f !== m) {
      const rr = coRegRate(s, t, f), x2 = rr > 0 ? Math.ceil((x + 1e4) / (1 - rr) / 1e4) * 1e4 : x; // 출자한 돈에 세금이 붙어 빠지니, 빠지고도 x가 남게
      if (o.k === 'me') { coDeposit(s, t, x2); coInvest(s, t, f, x2); r = `내 돈 ${fmtWon(x2)}을 모회사를 거쳐 「${coFName(t, f)}」에 넣었다.`; }
      else { coInvest(s, t, f, x2); r = `모회사가 「${coFName(t, f)}」에 ${fmtWon(x2)}을 출자했다.`; }
    } else if (o.k === 'div') { coDividend(s, t, o.sub, x); r = `「${coFName(t, o.sub)}」에서 ${fmtWon(x)}을 배당받아 회사에 넣었다.`; }
    else if (o.k === 'debt') { s.debt += x; s.money += x; coDeposit(s, t, x); r = `빚 ${fmtWon(x)}을 내서 회사에 넣었다.` + fx(s, { stress: 5 }); }
    else { coDeposit(s, t, x); r = `내 돈 ${fmtWon(x)}을 회사에 넣었다.`; }
    coShortNext(s);
    return { log: r };
  },
});

// ───── 보는 눈 ─────
// 나와 직원(캐스팅 디렉터·A&R 팀장) 중 그 분야를 더 잘 보는 사람의 눈으로 본다. 내 눈은 스카우트와 그 분야 특기를 함께 가졌을 때만 쓴다
// 고르는 건 언제나 내가 한다 (직원은 눈만 빌려준다)
//   v368: A&R 팀은 가장 좋은 귀 100% + 나머지 5%씩, 기획 팀은 그 분야를 가장 잘 보는 PD — 둘 다 회의실이면 1.10배 (100까지). 내 눈이 더 좋으면 내 눈 (덤 없이)
const CO_PD_KS = ['script', 'direct', 'acting', 'art'];
//   v386: 캐스팅 디렉터도 팀 눈 (가장 좋은 100% + 나머지 5%씩 · 회의실) — 담당 분야 (x.co.fd)를 볼 때는 그 사람 눈 1.1배 (coCastV)
function coViewer(s, job, k, f, L0) {
  const E0 = coEyeFn(job, k), E = job === 'cast' && k ? coCastV : E0, p = me(s), mine = k ? (canScout(p, k) ? E0(p, k) : -1) : (has(p, 'scout') ? lv(p, 'scout') : -1);
  let best = mine >= 0 ? p : null, bv = mine;
  const L = L0 || coStaff(s, job, f);
  for (const x of L) { const v = E(x, k); if (v > bv) { best = x; bv = v; } }
  //   v386 (켄고 검수): 특기 없이 보는 캐스팅 디렉터 눈 (스타성)도 팀 눈 — 가장 높은 스카우트 + 나머지 5%씩 × 회의실 (_see._)
  if (!k && job === 'cast' && L.length) { const t = coT(s), Q = L.slice().sort((a, b) => lv(b, 'scout') - lv(a, 'scout')), tv = Math.min(100, (lv(Q[0], 'scout') + 0.05 * Q.slice(1).reduce((a, x) => a + lv(x, 'scout'), 0)) * coCastMeet(s, t, coStaffF(t, Q[0]), Q[0])); if (tv <= mine) return p; const y = Object.create(Q[0]); y._see = { _: tv }; y._ear = { _: tv }; return y; }
  if (!k || !L.length || (job !== 'anr' && job !== 'pd' && job !== 'cast')) return best || p;
  //   켄고 검수: 내 눈은 한 사람이 아니라 팀 눈값과 견준다 (가장 좋은 한 사람이 나보다 못해도 A&R 덤 · 회의실로 나보다 나을 수 있다)
  //   v384: 회의실은 가장 잘 보는 사람의 팀이 둘 이상일 때. 기획 PD는 그 작품을 맡은 팀 (L0 — studio.js coPdL)만 본다
  const t = coT(s), ff = f || coMainF(t), S = L.slice().sort((a, b) => E(b, k) - E(a, k)), V = S.map(x => E(x, k));
  const tv = Math.min(100, (V[0] + (job === 'anr' || job === 'cast' ? 0.05 * V.slice(1).reduce((a, v) => a + v, 0) : 0)) * coMeet(s, t, ff, job, coTms(s, t, ff, job).find(y => y.L.includes(S[0])) || { L })), r0 = E0(S[0], k);
  return tv > mine ? coSeeUp(S[0], k, r0 > 0 ? tv / r0 : 1) : p;
}
// ───── v386: 캐스팅 디렉터 여러 명 (기획-v386.md) ─────
//   cap: 한 사람이 1차에서 보는 지원자 · 넘은 한 명마다 ov씩 흐림 (바닥 floor) · fd: 담당 분야 눈 배수 · ap: 디렉터 수마다 지원자 배수 1 + ap[0] × (1 − ap[1]^(n−1))
const CO_CAST = { cap: 30, ov: 0.01, floor: 0.2, fd: 1.1, ap: [0.35, 0.6] };
const CO_FD_N = { '': '전체', vocal: '보컬', rap: '랩', dance: '댄스', variety: '예능', inst: '악기', game: '게임', acting: '연기' };
//   담당 분야를 고를 수 있는 회사 (공개 오디션이 있는 곳) — 처음 칸은 '전체'
function coFdKs(f) { return f === 'music' ? ['', 'vocal', 'rap', 'dance', 'variety', 'inst'] : f === 'vidol' ? ['', 'variety', 'vocal', 'game', 'acting', 'dance'] : null; }
function coFdOf(k) { return !k ? '' : ['vocal', 'rap', 'dance', 'variety', 'game', 'acting'].includes(k) ? k : 'inst'; } // 밴드 파트는 모두 '악기'
function coFdHas(x, k) { const fd = x && x.co && x.co.fd; return !!(fd && k && fd === coFdOf(k)); }
function coFdN(x) { const fd = x && x.co && x.co.fd; return fd && CO_FD_N[fd] ? `${CO_FD_N[fd]} 담당` : '전체 담당'; }
function coCastV(x, k) { const v = scoutLv(x, k); return coFdHas(x, k) ? Math.min(100, v * CO_CAST.fd) : v; }
function coCastApM(n) { return n > 1 ? 1 + CO_CAST.ap[0] * (1 - Math.pow(CO_CAST.ap[1], n - 1)) : 1; }
function coCastMeet(s, t, f, x) { return coMeet(s, t, f, 'cast', coTms(s, t, f, 'cast').find(y => y.L.includes(x)) || { L: [x] }); }
//   특기 없이 보는 팀 스카우트 (지원자를 끄는 힘 · 1차 인원): 가장 높은 100% + 나머지 5%씩 × 회의실, 100까지
function coCastTeam(s, t, f) {
  const L = coStaff(s, 'cast', f).sort((a, b) => lv(b, 'scout') - lv(a, 'scout')); if (!L.length) return 0;
  return Math.min(100, (lv(L[0], 'scout') + 0.05 * L.slice(1).reduce((a, x) => a + lv(x, 'scout'), 0)) * coCastMeet(s, t, f, L[0]));
}
//   CEO가 맡은 회사: 디렉터마다 가장 높은 심사 특기로 (악기는 파트 가운데 가장 높은 것)
function coFdAuto(x, f) { const K = (coFdKs(f) || []).filter(Boolean), v = k => k === 'inst' ? Math.max(0, ...CO_TR_FIELDS.filter(q => coFdOf(q) === 'inst').map(q => lv(x, q))) : lv(x, k); const b = K.sort((a, c) => v(c) - v(a))[0]; return b && v(b) > 0 ? b : ''; }
function coFdSet(s, x, fd) { if (!x || !x.co) return ''; if (fd) x.co.fd = fd; else delete x.co.fd; return `${x.name}: ${coFdN(x)}`; }
function coCastCap(s, f, L) { return L.reduce((a, x) => a + Math.floor(CO_CAST.cap * coRsE(s, f, [x]) + 1e-9), 0); } // v478: 1차에서 볼 수 있는 지원자 (연구 담당은 20명)
//   공개 오디션 심사 나누기: K = 1차에서 보는 지원자마다 가장 높은 특기 → 지원자마다 { x: 맡은 사람, e(k): 그 지원자의 특기 k를 보는 눈 (0~100) }. 디렉터가 없으면 null
//     맡을 사람: 그 특기를 담당한 사람 → '전체'인 사람 → 나머지 (같은 차례는 그 특기를 잘 보는 사람부터), 한 사람 cap명까지 · 다 차면 가장 적게 맡은 사람
//     눈: 맡은 사람 눈 × 흐림 + 여력이 남은 (cap 안) 다른 디렉터 5%씩, × 회의실, 100까지
function coAudSplit(s, t, f, K) {
  const L = coStaff(s, 'cast', f); if (!L.length) return null; const cap = new Map(L.map(x => [x, coCastCap(s, f, [x])])); // v478
  const c = new Map(L.map(x => [x, 0])), rk = (x, k) => coFdHas(x, k) ? 0 : x.co.fd ? 2 : 1;
  const A = K.map(k => { const O = L.slice().sort((a, b) => rk(a, k) - rk(b, k) || coCastV(b, k) - coCastV(a, k)), x = O.find(z => c.get(z) < cap.get(z)) || O.slice().sort((a, b) => c.get(a) - c.get(b))[0]; c.set(x, c.get(x) + 1); return x; });
  const ov = x => Math.max(CO_CAST.floor, 1 - CO_CAST.ov * Math.max(0, c.get(x) - cap.get(x))), M = new Map(L.map(x => [x, coCastMeet(s, t, f, x)]));
  const ey = (x, k) => Math.min(100, ((k ? coCastV(x, k) : lv(x, 'scout')) * ov(x) + 0.05 * L.filter(z => z !== x && c.get(z) < cap.get(z)).reduce((a, z) => a + (k ? coCastV(z, k) : lv(z, 'scout')), 0)) * M.get(x));
  return A.map(x => ({ x, e: k => ey(x, k), c: c.get(x) }));
}
//   지원자 표에 적어 둘 심사 (사람 번호가 아니라 이름 · 값 — 그 사이 디렉터를 내보내도 깨지지 않게): { i: 보는 사람 번호 (범위 위치), w: 이름, e: { 특기: 눈, _: 스카우트 } }
function coAudRv(J, ks) { const e = { _: Math.round(J.e(null)) }; for (const k of ks) e[k] = Math.round(J.e(k)); return { i: J.x.id, w: J.x.name, e }; }
//   그 지원자를 볼 때의 눈 (co_aud — 심사한 사람의 눈, 플레이어가 더 잘 보면 플레이어)
function coRvV(s, x, k) {
  const rv = x && x.co && x.co.role === 'cand' && x.co.rv; if (!rv) return null;
  const e = k ? (rv.e[k] != null ? rv.e[k] : rv.e._) : rv.e._, p = me(s), mine = k ? (canScout(p, k) ? scoutLv(p, k) : -1) : (has(p, 'scout') ? lv(p, 'scout') : -1);
  return mine >= e ? p : { id: rv.i, name: rv.w, sk: { scout: { lv: rv.e._ } }, _see: k ? { [k]: e } : {} };
}
function coLvSee(viewer, x, k) { const r = lvRange(viewer, x, k); return r[0] === r[1] ? String(r[0]) : `${r[0]}~${r[1]}`; }
// 회사 사람(연습생·소속 아티스트)이 가진 특기: 아이돌은 노래·랩·춤·예능, 밴드는 파트와 노래, 버츄얼 아이돌은 예능·노래·게임·연기·춤 (v205: 춤 — 크게 보지는 않는다)
// 연습생이 연습하는 특기 (그 종류의 분야 전부 · 가진 것만)
function coSkillsAll(x) { const ks = x.co.kind === 'band' ? [x.co.part, 'vocal'] : x.co.kind === 'vt' ? ['variety', 'vocal', 'game', 'acting', 'dance'] : ['vocal', 'rap', 'dance', 'variety']; return [...new Set(ks)]; }
function coSkillsOf(x) { return coSkillsAll(x).filter(k => has(x, k)); }

// ───── 직원 뽑기 (헤드헌터 · A&R 팀장 · 트레이너) ─────
// 지원자의 특기 레벨은 정확히 보인다. 회사가 클수록 실력 좋은 사람이 많이 지원한다
// boost: 헤드헌터가 권한 분야의 트레이너를 구하면 담당자가 미리 알아봐 둔 만큼 조금 더 나은 사람이 온다 (v131)
// 회사 크기(tier)만큼의 지원자 실력 (트레이너는 가르치는 실력쯤). v295: 업계 기획사 트레이너도 같은 수준으로 데려온다 (npc.js tpTrHire)
// v132: 트레이너가 너무 잘 왔다 (갓 차린 회사에 64, 조금 크면 90대가 둘씩). 눈에 띄는 지원자를 드물게 하고, 분야 실력에 붙던 덤(+12~30)을 줄였다
function coStaffL(tier, job, boost) {
  const star = U.chance(job === 'trainer' ? 0.03 + tier * 0.03 : 0.08 + tier * 0.07);
  return Math.round(U.clamp(U.int(15, 42) + (tier - 1) * 12 + (star ? U.int(10, 25) : 0) + (boost || 0), 8, 95));
}
// 직원 월급 (그 일의 실력 lvl만큼)
function coStaffSal(job, f, lvl) { if (f === 'sf') return Math.max(CEO_PAY_MIN, Math.round((150 + lvl * 4) * CO_SAL_F.sf / 10) * 10 * 1e4); return Math.round((job === 'edit' ? 100 + lvl * 2.5 : job === 'pd' ? 150 + lvl * 4 : (job === 'prod' ? 180 + lvl * 5 : 150 + lvl * 4) * (CO_SAL_F[f] != null ? CO_SAL_F[f] : CO_SAL_M)) / 10) * 10 * 1e4; }
// v320 (14-5 지어낸 사람 걷어 내기 ③): 직원 지원자도 세계의 사람 (coStaffW) — 그 일에 쓰는 특기가 있는 사람 가운데 회사 크기만큼의 실력(L — 예전 그대로)에 가까운 사람
//   누가 오나 (coWOk): 일 없는 사람 (꿈을 접은 사람 · 그만둔 트레이너 · 스태프 · 선생님 · 은퇴한 업계 인물), 자리를 옮기는 사람 — 업계 기획사 트레이너 · 학원 강사,
//     업계 스태프 (사내 프로듀서 · A&R ← 작곡가 · 프로듀서, 기획 PD ← 연출감독 · 시나리오 작가, 편집자 · 크리에이터 발굴 ← 편집자, 공연 기획자 ← 연출감독). 뽑으면 하던 일을 그만둔다 (coWHired). 26~60살 한국 사람
//     봇 (새 세계 15년): 일 없는 사람만 보면 큰 회사(실력 75) 헤드헌터 자리에 맞는 사람이 없어 43짜리가 왔다 — 일하는 트레이너 · 강사도 옮겨 오게 했다
//     학교 선생님은 데려오지 않는다 (기획사가 트레이너를 데려갈 때와 같게 — tpTrFind. 켄고 검수: 데려가면 다음 3월까지 그 과목 수업 · 대회 지도가 비었다)
//   그 일에 쓰는 특기 가운데 없는 것은 1부터 배우기 시작한다 (기획사가 교육이 없는 사람을 트레이너로 데려갈 때와 같게 — 켄고 검수: 직원은 가진 특기만 자라 영영 0이었다)
//   ±CO_SW.d 안이면 그 가운데 아무나, 없으면 가장 가까운 CO_SW.n명 가운데. 이름 · 얼굴 · 성격 · 재능 · 특기는 세계 기록 그대로 (coStaffOfW와 같게)
//   세계에 없으면 null — 지원자가 그만큼 적게 온다. any: 세계에 없으면 예전처럼 새 사람 (회사를 맡을 때 · 설립 절차처럼 꼭 채워야 하는 자리)
//   fb: 세계에 그 특기를 가진 어른이 아직 드문 일 (마케터 사업 · 편집자 편집 — 봇: 새 세계 15년에 1명 · 7명. 꿈을 접은 사람은 3년 뒤 보관함으로 가서 — W_ARC_Q)
//     세계에 맞는 사람이 없을 때만 예전처럼 새 사람 (마케터는 모든 회사에 꼭 있어야 하는 자리 — 대학 · 일반 직업이 생길 때 다시)
//   v324: 마케터는 세계의 경영인 (npc.js MS_J x)도 자리를 옮겨 온다 (켄고 검수: 사업 특기 사람이 경영인으로 묶여 마케터 지원자가 새 사람으로 더 채워졌다)
//   v325: 회사에서 일하는 사람 명단 (마케터 m · 영상 편집자 k · 연출가 q)도
const CO_SW = { d: 8, n: 5, a: [23, 60] /* v399: 새로 들어오는 사람 23세부터 (npc.js WN) */, ms: { cast: 's' /* v386 */, prod: 'pc', anr: 'hpc' /* v382: A&R 명단도 */, pd: 'vwq', edit: 'ek', live: 'vq', mfind: 'ek', mkt: 'mx', tmgr: 's', hf: 'sh' /* v408 */ }, fb: ['mkt', 'edit'] };
function coWKs(job, k) { return job === 'mkt' ? ['biz'] : job === 'trainer' ? [teachSk(k)] : job === 'anr' ? ['scout', 'compose'] : job === 'edit' ? ['edit'] : job === 'prod' ? ['compose'] : job === 'live' ? ['direct'] : ['scout']; }
// 그 일의 실력 (아래 coStaffCand의 lvl과 같은 식 — 세계 기록으로)
function coWLv(r, job, k, f) { const v = kk => r.sk[kk] ? r.sk[kk][0] : 0; return job === 'mkt' ? v('biz') : job === 'trainer' ? v('edu') * 0.5 + v(teachSk(k)) * 0.5 : job === 'anr' ? v('scout') * EAR_W + v('compose') * (1 - EAR_W) : job === 'edit' ? v('edit') : job === 'prod' ? v('compose') : job === 'live' ? v('direct') : job === 'tmgr' ? cuMgV(cuKd(f), v) : v('scout'); }
function coWOk(s, r, job, k, y, nr) { // nr: 가까운 사람을 부를 때 (scout.js — v468) — 업계에서 일해 본 적이 없어도
  const a = y - r.by;
  if (!wPick(s, r.id, r, 'co') || kidNoCo(s, r.id, job) /* v468 */ || r.st === 2 || r.st === 4 || !nr && !wEntOk(s, r, y) || r.m || !r.sk || !r.tl || a < CO_SW.a[0] || a > CO_SW.a[1] || r.tm || r.ag && !r.tk || r.sct || r.va || r.yc || r.ps) return false; // v340: 개인 크리에이터 (yc)도 · v345: 회사 대표 · 직원 자리를 맡은 사람 (ps — worldco.js)도
  if (r.sj && !(CO_SW.ms[job] || '').includes(r.sj)) return false;
  if (job === 'hf' && r.ag) return false; // v408: 다른 기획사에서 일하는 트레이너는 헤드헌터로 지원하지 않는다
  return coWKs(job, k).every(kk => r.sk[kk]);
}
// 세계에 그 자리에 지원할 사람이 있나 (CEO가 사람이 없는 자리를 열어 한 달을 버리지 않게 — 켄고 검수)
function coStaffHas(s, job, k) { if (!wOn(s) || CO_SW.fb.includes(job)) return true; const y = calY(s); for (const id in s.w.P) if (coWOk(s, s.w.P[id], job, k, y)) return true; return false; }
function coStaffW(s, t, job, k, f, L) {
  if (!wOn(s)) return null;
  if (typeof wScoutFix === 'function') wScoutFix(s);
  const y = calY(s), C = [];
  for (const id in s.w.P) { const r = s.w.P[id]; if (coWOk(s, r, job, k, y)) C.push([r, Math.abs(coWLv(r, job, k, f) - L)]); }
  if (!C.length) return null;
  const near = C.filter(c => c[1] <= CO_SW.d);
  //   세계에 드문 일(fb)은 회사 크기에 맞는 사람이 있을 때만 (없으면 예전처럼 — 한두 명뿐인 사람이 어느 회사에나 가지 않게)
  if (!near.length && CO_SW.fb.includes(job)) return null;
  const r = (near.length ? U.pick(near) : U.pick(C.sort((p, q) => p[1] - q[1]).slice(0, CO_SW.n)))[0];
  return coStaffFromW(s, t, r, job, k, f);
}
// 세계 사람 r을 그 일의 지원자로 (v345: 세계 회사를 맡을 때 그 회사 캐스팅 디렉터 · 마케터도 — company.js hireMake · worldco.js wcoTake)
function coStaffFromW(s, t, r, job, k, f) {
  if (job === 'hf') sfPersUp(s, r); // v408: 업계 헤드헌터가 될 때와 같게 설득을 배운다 (searchfirm.js)
  //   v345: 이미 만난 사람 (진짜 사람)이면 그 사람 그대로 — 실제 값 (Codex 검수: 내가 물러날 때 그 회사에 남긴 직원을 다시 맡으면 내보내고 다른 사람을 뽑았다)
  const x0 = s.people[r.id], jn = `${job === 'trainer' ? trFieldN(k) : CO_JOBS[job]} 지원자`, keep = x0 && x0.alive !== false ? coOldQ(x0) : null, x = x0 && x0.alive !== false ? x0 : makePerson(s, { id: r.id, g: r.g, by: r.by, name: r.n, rel: '업계', job: jn, aff: 40 });
  if (x === x0) { x.job = jn; wRealSk(s, x, r); } // v389 (켄고 검수): 세계에서 자란 값을 그 사람에게 (1월 맞추기 뒤 자란 몫이 사라지지 않게)
  else { wApply(s, x, r); for (const kk in r.sk) { const v = r.sk[kk]; if (!has(x, kk)) learnSkill(s, x, kk, v[0]); Object.assign(x.sk[kk], { lv: v[0], best: v[0], pot: Math.max(v[0], v[1]) }); } }
  for (const kk of coJobKs(job, k, f)) if (!has(x, kk) && SKILLS[kk]) { learnSkill(s, x, kk, 1); Object.assign(x.sk[kk], { lv: 1, best: 1, pot: Math.max(1, rollPot(x, kk)) }); }
  if (job === 'prod') coCm(x);
  x.co = { room: 1, f: f && t.f[f] ? f : job === 'edit' || job === 'mfind' ? 'mcn' : job === 'pd' ? (t.f.video ? 'video' : 'anime') : 'music', role: 'cand', job, k: k || null, sal: r.ag && r.tk && job !== 'trainer' && job !== 'tmgr' ? coStaffSal(job, f, coWLv(r, job, k, f)) : rvSal(r, coStaffSal(job, f, coWLv(r, job, k, f))) }; // v408: 트레이너가 다른 일 (캐스팅 디렉터)로 오면 그 일의 월급 (예전엔 트레이너 때 월급을 그대로 불렀다) · v400: 다니던 세계 회사를 맡으면 받던 월급 그대로
  if (keep) Object.assign(x.co, keep); // v445: 이미 알던 사람은 뽑지 않아도 지우지 않는다
  x.coT = null; // v390: 그 회사 직장 팀 동료로 만났던 사람 — 이제 내 회사 직원 (worldco.js wcoTake가 다른 회사 팀 사람은 데려오지 않는다)
  return x;
}
// 뽑힌 세계 사람: 하던 일(스태프 · 학원 강사 · 기획사 트레이너)을 그만두고 이제 일하는 사람. 스태프 빈자리는 세계가 다음 해에 채운다 (msFill)
//   기획사 트레이너: 그 자리 목록을 다시 읽으면 진짜 사람이 된 이 사람의 일을 끝내고 자리에서 뺀다 (tpTrL). 가장 잘 가르치던 사람이 떠났으면 그 기획사가 바로 새 트레이너를 찾는다
//     (tpTrMonth의 h0 규칙과 같게 — 남은 사람이 회사 크기 실력보다 trt 넘게 못하거나 아무도 없으면. 켄고 검수: 목록에서 먼저 빠지면 다음 달 그 규칙이 건너뛰어졌다)
function coWHired(s, x) {
  const r = wOn(s) && s.w.P[x.id], y = calY(s);
  if (!r) return;
  { const k = r.ps && r.ps[4] || r.ag && r.tk && 'ag:' + r.ag, c = k && wcoOn(s) && s.w.C[k], z = c && c.rs && c.rs.L.find(z => z.cur && z.t.includes(x.id)); if (z) { coRsLeft1(s, x.id, z.cur, k); z.t = z.t.filter(id => id !== x.id); } } // v484: 연구 담당이었으면 하던 과제 (cors.js coRsCome)
  if (r.sj && typeof msEnd === 'function') msEnd(s, r, y);
  if (r.ij != null && typeof wInstEnd === 'function') wInstEnd(r, y);
  if (r.ag && r.tk && typeof tpTrL === 'function') {
    const a = AG[r.ag], k = r.tk, ids = tpTrIds(s.tp.at && s.tp.at[r.ag], k).map(i => s.w.P[i]).filter(q => q && q.ag === r.ag && q.tk === k), h0 = tpTrBest(ids, k);
    const L = tpTrL(s, r.ag, k, a ? a.n : '');
    if (a && h0 === r && !tpMine(s, a)) { const L0 = coStaffL(a.tier, 'trainer'); if (!L.length) tpTrHire(s, a, k, L0); else if (tpTeach(tpTrBest(L, k), k) < L0 - TP.trt && (typeof wcoTrOk !== 'function' || wcoTrOk(s, a, k))) { tpTrHire(s, a, k, L0); if (typeof wcoTrTook === 'function') wcoTrTook(s, a); } } // v388: 실력 메우기는 한도 안에서만 (분야가 비면 늘 — npc.js tpTrMonth와 같게 · 켄고 검수) → v389: 그 분야가 널널해지지 않고 그달 아직 뽑거나 내보내지 않았을 때만 (wcoTrOk)
  }
  delete r.st; delete r.ly;
}
function coStaffCand(s, t, job, k, boost, f, any) {
  const tier = f && t.f[f] ? coGrpTier(t, f) : coTopTier(t), L = coStaffL(tier, job, boost);
  const w = coStaffW(s, t, job, k, f, L);
  if (w || wOn(s) && !any && !CO_SW.fb.includes(job)) return w;
  const x = makePerson(s, { age: wNewA() /* v399 (켄고 검수): 세계에 맞는 사람이 없어 새로 들어오는 사람 */, rel: '업계', job: `${job === 'trainer' ? trFieldN(k) : CO_JOBS[job]} 지원자`, aff: 40 });
  // v199: 캐스팅 디렉터는 회사마다 같이 쓰는 특기가 다르다 (기획사 · 버츄얼: 연습생 특기들, MCN: 편집, 영상: 연출 · 연기, 애니: 그림)
  if (job === 'cast' && (f === 'mcn' || f === 'video' || f === 'anime')) { learnSkill(s, x, 'scout', L); for (const kk of coHHKs(f).slice(1)) if (kk !== 'acting' || U.chance(0.6)) learnSkill(s, x, kk, Math.max(1, Math.round(L * U.fl(0.4, 0.9)))); }
  else if (job === 'cast') { learnSkill(s, x, 'scout', L); for (const f of CO_TR_FIELDS) if (U.chance(0.75)) learnSkill(s, x, f, Math.max(1, Math.round(L * U.fl(0.55, 0.95)))); }
  else if (job === 'anr') { learnSkill(s, x, 'scout', L); learnSkill(s, x, 'compose', Math.max(1, Math.round(L * U.fl(0.6, 1.05)))); if (U.chance(0.5)) learnSkill(s, x, 'lyric', Math.max(1, Math.round(L * U.fl(0.4, 0.9)))); }
  else if (job === 'edit') learnSkill(s, x, 'edit', Math.min(95, L + U.int(10, 25)));
  // v203 마케터: 마케팅 실력(사업)과 시장을 읽는 공부(학업)
  else if (job === 'mkt') { learnSkill(s, x, 'biz', L); learnSkill(s, x, 'study', Math.max(1, Math.round(L * U.fl(0.5, 0.95)))); }
  // v196 크리에이터 발굴 팀장 (MCN): 될 크리에이터를 알아보는 눈(스카우트)과 콘텐츠를 보는 눈(편집)
  else if (job === 'mfind') { learnSkill(s, x, 'scout', L); learnSkill(s, x, 'edit', Math.max(1, Math.round(L * U.fl(0.4, 0.9)))); }
  // 사내 프로듀서 (v155): 작곡 · 곡을 고르는 귀(스카우트) · 작사, 잘하는 컨셉 한두 개
  else if (job === 'prod') { learnSkill(s, x, 'compose', Math.min(92, L + U.int(0, 10))); learnSkill(s, x, 'scout', Math.max(1, Math.round(L * U.fl(0.6, 1)))); if (U.chance(0.6)) learnSkill(s, x, 'lyric', Math.max(1, Math.round(L * U.fl(0.5, 0.9)))); coCm(x); }
  // 기획 PD: 각본·감독·배우를 보는 눈 (스카우트와 작문·연출. v186: 배우도 연출 실력으로 본다, 연기는 뺐다)
  else if (job === 'pd') { learnSkill(s, x, 'scout', L); learnSkill(s, x, 'script', Math.max(1, Math.round(L * U.fl(0.6, 1.05)))); learnSkill(s, x, 'direct', Math.max(1, Math.round(L * U.fl(0.5, 0.95)))); if (t.f.anime) learnSkill(s, x, 'art', Math.max(1, Math.round(L * U.fl(0.4, 0.9)))); }
  // v261 공연 기획자 (레이블): 무대를 짜는 눈(연출)과 공연을 파는 수완(사업)
  else if (job === 'live') { learnSkill(s, x, 'direct', L); learnSkill(s, x, 'biz', Math.max(1, Math.round(L * U.fl(0.5, 0.95)))); }
  // v402 트레이닝 매니저: 사람 보는 눈 (스카우트)과 핵심 특기 하나
  else if (job === 'tmgr') { learnSkill(s, x, 'scout', L); learnSkill(s, x, U.pick(CU_K[cuKd(f)]), Math.max(1, Math.round(L * U.fl(0.7, 1.15)))); }
  // v408 헤드헌터 (서치펌): 사람 보는 눈 (스카우트)과 설득
  else if (job === 'hf') { learnSkill(s, x, 'scout', L); learnSkill(s, x, 'pers', Math.max(1, Math.round(L - U.int(0, 14)))); }
  else { learnSkill(s, x, teachSk(k), Math.min(92, L + U.int(0, 10))); learnSkill(s, x, 'edu', Math.max(1, L - U.int(0, 8))); learnSkill(s, x, 'scout', Math.max(1, Math.round(L * U.fl(0.4, 0.9)))); /* v402: 트레이닝 팀장은 스카우트로 */ }
  // v195: 직원도 더 클 여지(성장 가능성)가 있다. 젊을수록 크다 (coStaffRoom). 예전엔 지금 레벨이 곧 끝이었다
  const room = coStaffRoom(pAge(s, x));
  for (const kk of learnedSkills(x)) { const sk = x.sk[kk]; sk.lv = Math.min(sk.lv, 100); sk.best = sk.lv; sk.pot = Math.min(100, Math.max(sk.lv, Math.round(sk.lv + room * U.fl(0.7, 1.3)))); }
  const lvl = job === 'mkt' ? lv(x, 'biz') : job === 'trainer' ? teachLv(x, k) : job === 'anr' ? earLv(x, 'compose') : job === 'edit' ? lv(x, 'edit') : job === 'prod' ? lv(x, 'compose') : job === 'live' ? lv(x, 'direct') : job === 'tmgr' ? cuPV(x, f) : lv(x, 'scout');
  x.co = { room: 1, f: f && t.f[f] ? f : job === 'edit' || job === 'mfind' ? 'mcn' : job === 'pd' ? (t.f.video ? 'video' : 'anime') : 'music', role: 'cand', job, k: k || null, sal: coStaffSal(job, f, lvl) };
  return x;
}
// v295: 업계 기획사에서 일하던 트레이너(세계의 사람 r — npc.js tpTrOut)를 내 회사 트레이너 지원자로 (회사를 맡을 때 — hireMake). 이름 · 얼굴 · 성격 · 재능 · 특기 그대로 (실제 값)
function coStaffOfW(s, t, r, k, f) {
  //   v389: 이미 만난 사람 (돌려준 회사에 남았던 트레이너 — 다시 맡을 때)이면 그 사람 그대로 (coStaffFromW와 같게 — 새로 만들면 호감 · 관계 · 만난 기록이 사라졌다). 특기는 세계에서 자란 값
  const x0 = s.people[r.id], x = x0 && x0.alive !== false ? x0 : makePerson(s, { id: r.id, g: r.g, by: r.by, name: r.n, rel: '업계', job: `${trFieldN(k)} 지원자`, aff: 40 });
  if (x === x0) { x.job = `${trFieldN(k)} 지원자`; wRealSk(s, x, r); }
  else {
    wApply(s, x, r);
    for (const kk in r.sk || {}) { const v = r.sk[kk]; if (!has(x, kk)) learnSkill(s, x, kk, v[0]); Object.assign(x.sk[kk], { lv: v[0], best: v[0], pot: Math.max(v[0], v[1]) }); }
  }
  x.co = { room: 1, f: f && t.f[f] ? f : 'music', role: 'cand', job: 'trainer', k, sal: rvSal(r, coStaffSal('trainer', f, teachLv(x, k))) };
  x.coT = null; // v390: 트레이너 팀 동료로 만났던 사람
  return x;
}
function coStaffLine(x) {
  // v195: 레벨마다 성장 가능성 별 (coStPot)
  const L = k => `${lvi(x, k)}${coStPot(x, k)}`;
  return coStaffLine0(x, L) + ` · 월급 ${fmtWon(x.co.sal)}${typeof S !== 'undefined' && S ? rvCTx(S, x) + coRsTx(S, x) : ''}`; // v400 · v478
}
function coStaffLine0(x, L) {
  const j = x.co.job;
  //   v386: 공개 오디션이 있는 회사의 캐스팅 디렉터는 스카우트 + 심사 특기 가장 높은 둘 (담당 분야는 직원 탭 고르는 칸 · 방 창 사람 줄 끝)
  if (j === 'cast' && coFdKs(x.co.f)) return [`스카우트 ${L('scout')}`].concat((x.co.f === 'vidol' ? coFdKs('vidol').filter(Boolean) : CO_TR_FIELDS.filter(k => !['game', 'acting'].includes(k))).filter(k => has(x, k)).sort((a, b) => lv(x, b) - lv(x, a)).slice(0, 2).map(k => `${SKILLS[k].n} ${L(k)}`)).join(' · ');
  return (j === 'hf' ? `스카우트 ${L('scout')} · 화술 ${L('pers')}` : j === 'live' ? `연출 ${L('direct')} · 사업 ${L('biz')}` : j === 'trainer' ? `${SKILLS[teachSk(x.co.k)].n} ${L(teachSk(x.co.k))} · 교육 ${L('edu')}${has(x, 'scout') ? ` · 스카우트 ${L('scout')}` : ''}` : j === 'tmgr' ? `스카우트 ${L('scout')}${(k => k ? ` · ${SKILLS[k].n} ${L(k)}` : '')(cuCore(x))}` : j === 'edit' ? `편집 ${L('edit')}` : j === 'mkt' ? `사업 ${L('biz')}${has(x, 'study') ? ` · 학업 ${L('study')}` : ''}` : j === 'mfind' || (j === 'cast' && coHHKs(x.co.f).length > 1) ? coJobKs('cast', null, x.co.f).filter(k => has(x, k)).map(k => `${SKILLS[k].n} ${L(k)}`).join(' · ') : j === 'pd' ? `스카우트 ${L('scout')} · 작문 ${L('script')} · 연출 ${L('direct')}${has(x, 'art') ? ` · 그림 ${L('art')}` : ''}` : j === 'anr' ? `스카우트 ${L('scout')} · 작곡 ${L('compose')}` : j === 'prod' ? `작곡 ${L('compose')} · 스카우트 ${L('scout')}${has(x, 'lyric') ? ` · 작사 ${L('lyric')}` : ''} · 잘하는 컨셉 ${coTopCm(x)}` : `스카우트 ${L('scout')}`);
}
// ───── 직원의 성장 (v195) ─────
// 직원이 더 클 여지: 20대 후반이면 18쯤, 30대 13, 40대 초중반 8, 그 위로 4 (사람마다 다르다). 뽑을 때 정한다 (예전 직원은 coFix에서 한 번)
function coStaffRoom(a) { return Math.max(0, Math.round(U.normal(a < 32 ? 18 : a < 40 ? 13 : a < 47 ? 8 : 4, a < 40 ? 7 : 5))); }
// 그 직원이 그 일에 쓰는 특기 (가진 것만). v395: 본부장은 사업 · 설득도
function coStKs(x) { return [...new Set((x.co.hdv ? ['biz', 'pers'] : []).concat(x.co.job === 'tmgr' ? ['scout', cuCore(x)] : coJobKs(x.co.job, x.co.k, x.co.f)))].filter(k => k && has(x, k)); }
function coStJobN(x) { return x.co.job === 'trainer' ? trFieldN(x.co.k) : CO_JOBS[x.co.job] || '스태프'; }
// 직원 특기의 성장 가능성 별: 연습생처럼 캐스팅 디렉터(없으면 나)의 눈으로 본다. 레벨은 정확히 보인다
function coStPot(x, k) { const s = S; if (!s || !coOn(s) || !has(x, k)) return ''; return potTok(coViewer(s, 'cast', k), x, k, true); }
function coStSkTxt(x) { return potOnce(coStKs(x).map(k => `${SKILLS[k].n} ${lvi(x, k)}${coStPot(x, k)}`).join(' · ')); }
// 직원은 일하면서 달마다 조금씩 는다 (그 일에 쓰는 특기마다). 정기 교육 프로그램을 하면 더 빨리. 별이 다 차면 더 늘지 않는다
const CO_ST_GROW = 4.5;
function coStaffGrow(s, t) { const m = CO_EDU_PROG[coEdu(t).prog || 0][2]; for (const x of coStaff(s)) if (!milOn(s, x.id, x)) /* v461 */ for (const k of coStKs(x)) practice(s, x, k, CO_ST_GROW * m); }
// 한 번 가르친다 (워크숍 · 세미나 · 연수 · 멘토링). 돌려주는 값: 오른 양
function coStTrain(s, x, base, ks) { let g = 0; for (const k of ks || coStKs(x)) g += practice(s, x, k, base); return g; }
// 그 사람이 잘하는 컨셉 (숙련도 45 이상, 없으면 가장 높은 하나)
function coTopCm(x) { const cm = coCm(x), L = TRENDS.slice().sort((a, b) => cm[b] - cm[a]); return L.filter(c => cm[c] >= 45).concat(L.slice(0, 1)).filter((c, i, A) => A.indexOf(c) === i).slice(0, 2).map(c => `'${c}'`).join(' · '); }
// 그룹에 붙은 전담 사내 프로듀서 (회사를 떠났으면 없다)
function coGProd(s, g) { const P = g && g.prod && s.people[g.prod]; return P && P.alive && P.co && P.co.job === 'prod' && coT(s).staff.includes(P.id) ? P : null; }
// v286: 이미 있던 사람(co.old — 업계 목록의 팀으로 돌아갔던 내 예전 소속 멤버를 다시 후보로 볼 때)은 지우지 않고 후보 표시만 뗀다
// v290: 지우는 후보가 세계의 사람이면 본 것(얼굴 · 성격 · 재능)을 세계의 가벼운 기록에 남긴다 (다시 만나도 같은 사람 — npc.js wSeen)
// v294: 오디션 창이 열려 있는 동안 풀 기록이 먼저 떠난 후보(tpOut { y 떠난 해, r 그 풀 기록 } — npc.js tpLeave)는 세계에 꿈을 접은 사람으로 남긴다 (세계 기록이 없으면 그 풀 기록으로 만든다 — 켄고 검수: 어디에도 없는 사람이 되던 길)
//   v445: 이미 알던 사람을 후보로 부를 때 — 뽑지 않으면 하던 일 그대로 돌아간다 ({ old, j0 })
function coOldQ(x) { const c = x.co; return c && c.role === 'cand' && !c.old ? null : { old: 1, j0: c && c.j0 || x.job }; }
function coClean(s, ids, keep) { for (const id of ids || []) { const x = s.people[id]; if (keep.includes(id) || !x || !x.co || x.co.role !== 'cand') continue; if (x.co.old) { if (x.co.j0) x.job = x.co.j0; x.co = null; } else { const o = x.tpOut; if (o && o.r) { const r = wOn(s) && s.w.P[id] || wFromTp(s, o.r); if (!r.st && !r.tm) { r.st = 3; r.ly = o.y; } } wSeen(s, x); delete s.people[id]; } } }
//   v384: hire = 바꿔 뽑는 중 (팀장은 새 사람까지 온 뒤에 정한다 — coHireDo)
function coFire(s, x, hire) {
  const t = coT(s);
  t.staff = t.staff.filter(id => id !== x.id);
  if (x.co.job === 'prod') for (const g of t.groups) if (g.prod === x.id) g.prod = null;
  const n = coStaffN(x), c = x.co; coRsQuit(s, t, x.id); /* v484 */
  x.job = `전 ${n}`; x.co = null; if (!hire) coTmHeads(s, t, c.f || coMainF(t), c.job);
  return `${n} ${josa(x.name, '을를')} 내보냈다.`;
}
const CO_HIRE_CD = 3;
// v366: 직원 수는 방 자리로만 (등급별 트레이너 · 사내 프로듀서 · 편집자 수 한도 coStaffCap을 없앴다 — 사용자 2026-12-16 '인원은 시설로만'). 한 자리 직업은 회사마다 한 명 그대로
// 그룹에 전담으로 붙은 사내 프로듀서 (coProdIdle · 전담 바꾸기)
//   v405: 한 사람이 여러 팀을 맡는다 (두 팀까지 — 넘으면 과중). 맡은 팀 · 과중 배수는 pdteam.js pdCoG · pdCoOv
function coProdDed(t, P) { return t.groups.some(g => g.prod === P.id); }
function coHireOK(s, job, f) {
  const t = coT(s); f = f || coMainF(t); const H = t.hireCd || {}, cd = Math.max(H[`${job}:${f}`] || 0, f === coMainF(t) ? H[job] || 0 : 0);
  if (hasQ(s, 'co_hire') || hasQ(s, 'co_hire_tf')) return '지원서를 보는 중';
  if (cd > s.t) return `${cd - s.t}개월 뒤에 다시 뽑을 수 있다`;
  return coHireSeatWhy(s, t, job, f);
}
// v241: 앉을 방이 있어야 뽑는다. 한 자리뿐인 직원을 바꿀 때는 지금 사람 자리가 난다. 캐스팅 디렉터와 첫 마케터는 로비에 늘 자리가 있다 (coStaffSeat — v368: 둘째 마케터부터는 빈자리)
//   v366: 여러 명 직원(트레이너 · 사내 프로듀서 · 편집자)도 방이 꽉 찼으면 같은 직업 가운데 한 명을 내보내고 바꿔 뽑을 수 있다 (co_tr_out — v131 트레이너 방식)
//   v384: 방이 꽉 차 한 명을 내보내야 하나 (rid = 그 사무실에서 뽑을 때 — 그 방에 앉은 사람끼리만 바꾼다)
function coHireFull(s, t, f, job, rid) {
  const R = rid && coRoomById(t, coBld(t, f), rid), L = coStaff(s, job, f); if (!CO_MULTI.includes(job) || !L.length) return false;
  return R ? (coBldOcc(s, t, coBld(t, f))[R.id] || 0) >= coRoomCap(R) && L.some(x => x.co.rm === rid) : coStaffSeat(s, t, f, job) <= 0;
}
function coHireSeatWhy(s, t, job, f) { return coStaff(s, job, f).length || coStaffSeat(s, t, f, job) > 0 ? '' : CO_SEAT_NO; }
// 그 특기를 배우는 연습생 · 아티스트 수 (v387부터 화면은 coTrLearnN — 실제로 연습하는 사람)
function coTrNeedN(s, k, f) { const t = coT(s); return coP(s, t.tr.concat(...t.groups.filter(g => !f || coGF(g) === f).map(g => g.members))).filter(x => has(x, k) && (!f || x.co.f === f || !x.co.f || coXF(x) === f)).length; }
// ───── v387: 직원 추천 명단 (트레이너 — 기획-v387.md · 사용자 2026-12-21 "그때그때 오고 싶어하는 전부를 캐스팅 디렉터가 보고 그 중에 명단 수만큼만 디렉터가 선별해서 올리는 걸로" · "8/12/16으로 늘려") ─────
//   오고 싶어 하는 사람: 일이 없고 (coWOk) 실력 (coWLv)이 회사 크기에 맞는 세계 사람 전부 — coStaffL의 범위 (15~42 + 12 × (크기 − 1)) ± CO_SW.d, CEO 성향 (sl — 완성도형 +5 · 저비용형 −5)만큼 옮긴다
//     범위 안에 아무도 없으면 범위에 가장 가까운 CO_SW.n명 (coStaffW와 같게)
//   명단: 캐스팅 디렉터 팀 눈 (플레이어가 더 잘 보면 플레이어 — coViewer)으로 본 값이 좋은 차례로 CO_TR_POOL[크기]명
//     본 값 = 실력 + 보는 폭 (lvRange와 같은 seeW) 안의 흔들림 — 사람 · 특기 · 달로 정해진다 (난수를 쓰지 않는다)
//   그달 처음 열 때 (CEO · 추천도) 만들어 t.f[f].trp = { t: 달, m: { 특기: [id …] }, n: { 특기: 오고 싶어 하는 사람 수 }, v: { 특기: 명단 위 세 명 본 값 평균 } }에 둔다 — 다음 달 새로 (분야 10 × 16명까지)
//   명단 가운데 아직 올 수 있는 사람 (그달 사이 일을 얻었거나 만난 사람은 빼고 — 켄고 검수: 마지막 후보를 뽑은 뒤 다시 열어도 후보가 있는 것으로 나왔다)
function coTrPoolIds(s, P, k) { const y = calY(s); return ((P && P.m[k]) || []).filter(id => { const r = wOn(s) && s.w.P[id]; return r && coWOk(s, r, 'trainer', k, y); }); }
function coTrSeen(v, r, k, L, m) { const w = seeW(v, k); return L - hashN(r.id + k + m) % (w + 1) + w / 2; }
function coTrPool(s, t, f) {
  const F = t.f[f]; if (!F) return null;
  if (F.trp && F.trp.t === s.t) return F.trp;
  const ks = f === 'label' ? LB_TR_FIELDS : CO_TR_FIELDS, tier = coGrpTier(t, f), N = CO_TR_POOL[tier] || CO_TR_POOL[1], C0 = coCeo(t, f), sl = C0 ? ceoTdV(s, C0, 'sl', 0) : 0;
  const lo = 15 + (tier - 1) * 12 - CO_SW.d + sl, hi = 42 + (tier - 1) * 12 + CO_SW.d + sl, o = { t: s.t, m: {}, n: {}, v: {} };
  if (!wOn(s)) return F.trp = o;
  const y = calY(s), A = {}; for (const k of ks) A[k] = [];
  for (const id in s.w.P) { const r = s.w.P[id]; for (const k of ks) if (coWOk(s, r, 'trainer', k, y)) { const L = coWLv(r, 'trainer', k); A[k].push([r, L, L < lo ? lo - L : L > hi ? L - hi : 0]); } }
  for (const k of ks) {
    const W = A[k].some(c => !c[2]) ? A[k].filter(c => !c[2]) : A[k].sort((a, b) => a[2] - b[2]).slice(0, CO_SW.n), v = coViewer(s, 'cast', k, f);
    const S = W.map(c => [c[0].id, coTrSeen(v, c[0], k, c[1], s.t)]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, N);
    o.n[k] = W.length; o.m[k] = S.map(c => c[0]); o.v[k] = S.length ? S.slice(0, 3).reduce((a, c) => a + c[1], 0) / Math.min(3, S.length) : 0;
  }
  return F.trp = o;
}
// 트레이너를 더 뽑을 분야가 있나 (명단 없이 가볍게 — CEO가 달마다 세계를 훑지 않게): 트레이너 없이 배우는 사람이 2명 이상이거나 업무 과중
function coTrNeed(s, t, f) { const M = coTrLearnMap(s, t).M, T = coStaff(s, 'trainer', f); return (f === 'label' ? LB_TR_FIELDS : CO_TR_FIELDS).some(k => { const n = M[f + ':' + k] || 0, c = T.filter(x => x.co.k === k).length; return c ? coTrPer(s, t, f, k, n, c) > CO_TR_OV.n : n >= 2; }); }
// 추천 분야 (사용자 2026-12-21 "트레이너가 없는 분야 1순위 > 과부하가 걸린 분야 2순위 > 문제없는 분야 3순위") — 명단에 사람이 있고 배우는 사람이 있는 분야 가운데
//   1 트레이너가 없는 분야 (배우는 사람 2명 이상 먼저 · 많은 쪽) 2 업무 과중인 분야 (한 사람 몫이 큰 쪽) 3 명단 위 세 명 본 값 평균이 가장 좋은 분야. why: none · ov · best · n: 배우는 사람 수
//   ceo: CEO가 더 뽑을 때 — 배우는 사람이 한 명뿐인 무트레이너 분야는 건너뛴다 (켄고 검수: 그 분야가 1순위라 업무 과중 분야를 못 풀었다)
function coTrRec(s, t, f, ceo) {
  const P = coTrPool(s, t, f); if (!P) return null;
  const M = coTrLearnMap(s, t).M, T = coStaff(s, 'trainer', f), ks = f === 'label' ? LB_TR_FIELDS : CO_TR_FIELDS;
  const C = ks.map(k => ({ k, n: M[f + ':' + k] || 0, c: T.filter(x => x.co.k === k).length, v: P.v[k] || 0 })).filter(o => o.n > 0 && coTrPoolIds(s, P, o.k).length);
  const A = C.filter(o => !o.c && (!ceo || o.n >= 2)), B = A.some(o => o.n >= 2) ? A.filter(o => o.n >= 2) : A;
  if (B.length) { B.sort((a, b) => b.n - a.n); return { k: B[0].k, why: 'none', n: B[0].n }; }
  for (const o of C) o.per = coTrPer(s, t, f, o.k, o.n, o.c);
  const O = C.filter(o => o.c && o.per > CO_TR_OV.n).sort((a, b) => b.per - a.per);
  if (O.length) return { k: O[0].k, why: 'ov', n: O[0].n };
  const G = C.filter(o => o.c || !ceo).sort((a, b) => b.v - a.v);
  return G.length ? { k: G[0].k, why: 'best', n: G[0].n } : null;
}
E({
  id: 'co_hire_tf', cat: '스태프 뽑기', title: '어떤 트레이너를 뽑을까?', tag: 'career',
  cond: s => coOn(s),
  //   v387: 분야마다 표 한 줄 (배우는 사람 · 트레이너 · 입사 희망자 — 오고 싶어 하는 사람 수 · 업무 과중) · 추천 분야는 '추천' (덤 · 말풍선 조언은 없앴다)
  text: (s, d) => { const t = coT(s), f = d.f || coMainF(t), T = coStaff(s, 'trainer', f), full = coHireFull(s, t, f, 'trainer', d.rid), by = {}; for (const x of T) (by[x.co.k] = by[x.co.k] || []).push(x.name); return `「${coFName(t, f)}」 트레이너 ${T.length}명${Object.keys(by).map(k => ` · ${SKILLS[k].n} ${by[k].join(' · ')}`).join('')}${full ? '\n\n방이 꽉 찼다. 새로 뽑으면 그다음에 내보낼 사람을 고른다.' : ''}`; },
  ch: (s, d) => { const t = coT(s), f = d.f || coMainF(t), P = coTrPool(s, t, f), a = coTrRec(s, t, f), M = coTrLearnMap(s, t).M, T = coStaff(s, 'trainer', f), w = wOn(s); return (f === 'label' ? LB_TR_FIELDS : CO_TR_FIELDS).map(k => { const n = M[f + ':' + k] || 0, c = T.filter(x => x.co.k === k).length, cv = w ? coTrPoolIds(s, P, k).length : -1, ov = c && coTrPer(s, t, f, k, n, c) > CO_TR_OV.n; return { t: trFieldN(k), rec: !!a && a.k === k, ok: () => !w || cv > 0 || !!d.then, row: { fd: [SKILLS[k].n, SKILLS[k].n], need: [n, `${n}명`], trn: [c, `${c}명`], cv: w ? [P.n[k] || 0, `${P.n[k] || 0}명`] : [-1, '-'] }, ov: ov ? CO_OV_W : undefined, f: s => { fireEvent(s, 'co_hire', { job: 'trainer', k, f, then: d.then, rid: d.rid }); return ''; } }; }).concat([{ t: '그만둔다', no: 1, f: s => { if (d.then) fireEvent(s, 'co_new_staff', d.then); return ''; } }]); },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), [['fd', '분야'], ['need', '배우는 사람'], ['trn', '트레이너'], ['cv', '입사 희망자']], '이 분야로 공고를 낸다'); },
});
// v366: 뽑기를 마무리한다 (지원자 x → 직원). 한 자리 직원은 지금 사람과 바꾼다. rm = 바꿔 뽑을 때 내보낸 사람의 방 (다른 자리가 없으면 그 자리에 — 로비가 넘쳐 있을 때)
function coHireDo(s, d, x, rm) {
  const t = coT(s), old = !CO_MULTI.includes(d.job) ? coStaff(s, d.job, d.f)[0] : null;
  let tail = '';
  if (old) tail = ' ' + coFire(s, old, 1);
  coWHired(s, x);
  x.co.role = 'staff'; x.co.since = s.t; x.co.f = d.f; x.job = d.job === 'trainer' ? trFieldN(d.k) : CO_JOBS[d.job];
  if (d.job === 'trainer' && d.f === 'music') coTdAdd(s, t, 'music', 'slS', teachLv(x, d.k) - coStaffLE(coTier(t, 'music'), 'trainer'), 'slN'); // v358: 내 경영 성향 기록 (트레이너 실력)
  t.staff.push(x.id); rvC(s, x); // v400
  const R0 = d.rid && coRoomById(t, coBld(t, d.f), d.rid); // v384: 그 사무실에서 뽑았으면 그 팀으로
  if (R0 && !coSeatWhy(s, t, x, R0)) { coSeatTake(x, R0); coSeatSet(x, R0.id); }
  else if (!coSeatAuto(s, t, x) && rm && coRoomById(t, coBld(t, d.f), rm)) coSeatSet(x, rm); // v241: 알맞은 방에 앉힌다
  coTmHeads(s, t, d.f, d.job);
  if (d.then) fireEvent(s, 'co_new_staff', d.then);
  return `${x.job} ${josa(x.name, '을를')} 뽑았다. 월급 ${fmtWon(x.co.sal)}.` + tail;
}
// 직원 자리가 꽉 찼다 (v131 트레이너 → v366 여러 명 직원 모두 — 트레이너 · 사내 프로듀서 · 편집자): 고른 지원자(d.cand)를 뽑으려면 같은 직업 한 명을 내보낸다. 마지막 줄은 '뽑지 않는다'
// v417: 내보낼 사람 표의 칸과 줄 (co_tr_out · searchfirm.js sf_out)
function coOutCols(job, f) { return job === 'trainer' ? [['n', '이름'], ['fd', '분야'], ['g', '성별'], ['a', '나이'], ['lv', '실력', 1], ['edu', '교육', 1], ['need', '배우는 사람'], ['sal', '월급']] : coJobCols(job, null, f).concat([['sal', '월급']]); }
function coOutRow(s, x, job, f) {
  const sal = [x.co.sal, fmtWon(x.co.sal)]; if (job !== 'trainer') return Object.assign(coJobRow(s, x, job, null, f), { sal });
  const k = teachSk(x.co.k), n = coTrLearnN(s, coT(s), f, x.co.k), c = pplCells(s, x, null, ['edu'], true); potPair(c, 'edu', c.edu[0], c.edu[1], coStPot(x, 'edu')); potPair(c, 'lv', lvi(x, k), String(lvi(x, k)), coStPot(x, k));
  return Object.assign(c, { fd: [x.co.k, trFieldN(x.co.k)], need: [n, `${n}명`], sal });
}
E({
  id: 'co_tr_out', cat: '스태프 뽑기', title: '누구를 내보낼까?', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { const t = coT(s), x = s.people[d.cand]; d.f = d.f || coMainF(t); d.job = d.job || 'trainer'; if (!x || !x.co || x.co.role !== 'cand' || !coStaff(s, d.job, d.f).length) { if (x) coClean(s, [d.cand], []); d.skip = true; } },
  text: (s, d) => { const x = s.people[d.cand]; return `「${coFName(coT(s), d.f)}」 ${d.job === 'trainer' ? '트레이너' : CO_JOBS[d.job]} 방이 꽉 찼다. ${x ? josa(x.name, '을를') : '지원자를'} 뽑으려면 한 명을 내보내야 한다.`; },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), coOutCols(d.job, d.f), '내보내기', coHw(s, d.f, '누구를 내보낼까?')); },
  ch: (s, d) => coStaff(s, d.job, d.f).filter(x => !d.rid || x.co.rm === d.rid).map(x => { const tr = d.job === 'trainer';
    return { pid: x.id, by: coByKs(s, tr ? [teachSk(x.co.k), 'edu'] : coJobKs(d.job, null, d.f)), row: coOutRow(s, x, d.job, d.f),
      t: `${tr ? trFieldN(x.co.k) : CO_JOBS[x.co.job]} ${x.name}`, h: `${coStaffLine(x)}${tr ? ` · 배우는 사람 ${coTrLearnN(s, coT(s), d.f, x.co.k)}명` : ''}`,
      f: s => { const n = s.people[d.cand]; if (!n || !n.co || n.co.role !== 'cand') return ''; const rm = x.co.rm, r = coFire(s, x, 1); return coHireDo(s, d, n, rm) + ' ' + r + (d.nv ? npCoEnd(s, d, d.nv, d.pk) : ''); } }; })
    .concat([{ t: '뽑지 않는다', no: 1, f: s => { coClean(s, [d.cand], []); if (d.then) fireEvent(s, 'co_new_staff', d.then); return ''; } }]),
});
// 자동으로 뽑는데 자리가 꽉 찼다: 자동을 끌지 묻는다 (v131)
E({
  id: 'co_auto_full', cat: '자동', title: '자리가 꽉 찼다', tag: 'career', keepPop: true,
  cond: s => coOn(s),
  text: (s, d) => d.room ? (() => { const t = coT(s), b = coBld(t, d.k); return `${coBldN(t, b)} 연습실에 빈자리가 없다 (${coBldPpl(s, t, b).length}/${coBldCap(t, b)}명). 방을 넓히거나 새로 들여야 연습생을 더 받을 수 있다. 자동 오디션을 계속 켜 둘까?`; })() : d.k.startsWith('trainer') ? `「${coFName(coT(s), d.f || coMainF(coT(s)))}」 트레이너가 앉을 방이 꽉 찼다 (트레이너 ${coStaff(s, 'trainer', d.f).length}명). 자동으로 트레이너 뽑기를 계속 켜 둘까?` : `${CO_FIELDS[d.k] ? CO_FIELDS[d.k].n : ''} 연습실이 꽉 찼다. 자동을 계속 켜 둘까?`,
  ch: (s, d) => [
    { t: '자동을 끈다', f: s => { coAuto(coT(s)).on[d.k] = d.k === 'mcn' ? 0 : false; return d.k === 'mcn' ? '자동 영입 후보를 껐다.' : d.k.startsWith('trainer') ? '자동으로 트레이너 뽑기를 껐다.' : '자동 오디션을 껐다.'; } },
    { t: '켜 둔다', h: '자리가 나면 다시 자동으로 연다', f: () => '' },
  ],
});
E({
  id: 'co_hire', cat: '스태프 뽑기', tag: 'career',
  title: (s, d) => `${d.job === 'trainer' ? trFieldN(d.k) : CO_JOBS[d.job]} 지원자`,
  cond: s => coOn(s),
  // 설립 절차에서 뽑을 때(d.then)는 다시 뽑기까지 기다리는 시간을 두지 않는다 (필요한 자리를 한 번에 채운다)
  //   v320: 지원자는 세계의 사람 (coStaffW) — 맞는 사람이 모자라면 그만큼 적게 오고, 아무도 없으면 창을 건너뛰고 기록에 한 줄 (설립 절차 d.then은 예전처럼 꼭 채운다)
  init(s, d) {
    const t = coT(s); d.f = d.f || coMainF(t);
    //   v359: CEO가 뽑으면 그 성향의 실력 목표를 더한다 (세계 회사의 대표 아닌 자리 · 트레이너와 같게 — worldco.js wcoFill · npc.js tpTrL0의 WCO_TDB.sl: 완성도형 +5 · 저비용형 −5)
    const C0 = coCeo(t, d.f), bo = C0 ? ceoTdV(s, C0, 'sl', 0) : 0;
    //   v387: 트레이너는 그달 직원 추천 명단의 사람 모두 (coTrPool — 디렉터가 고른 사람 · 그 사이 일을 얻은 사람은 빼고). 세계가 없거나 설립 절차 (d.then)에서 명단이 비면 예전처럼
    //   v419: 한 명을 뽑고 남은 지원자 (빈자리만큼 이어서 뽑는다 — 사용자 2026-12-24)
    if (d.more) { d.ids = d.ids.filter(id => { const x = s.people[id]; return x && x.co && x.co.role === 'cand'; }); if (!d.ids.length) d.skip = true; return; }
    const P = d.job === 'trainer' && wOn(s) ? coTrPool(s, t, d.f) : null, y = calY(s);
    d.ids = (P ? coTrPoolIds(s, P, d.k).map(id => coStaffFromW(s, t, s.w.P[id], 'trainer', d.k, d.f)) : []).filter(Boolean).map(x => x.id);
    if (!P || !d.ids.length && d.then) d.ids = [0, 1, 2].map(() => coStaffCand(s, t, d.job, d.k, bo, d.f, !!d.then)).filter(Boolean).map(x => x.id);
    //   켄고 검수: 아무도 없으면 다시 뽑기를 기다리지 않는다 (트레이너는 분야가 달라도 기다림을 같이 써서, 한 분야에 사람이 없으면 다른 분야도 석 달 막혔다)
    if (!d.then && d.ids.length) (t.hireCd = t.hireCd || {})[`${d.job}:${d.f}`] = s.t + CO_HIRE_CD;
    if (!d.ids.length) { d.skip = true; addLog(s, `「${t.name}」 ${d.job === 'trainer' ? trFieldN(d.k) : CO_JOBS[d.job]} 자리에 지원한 사람이 없었다.`, 'career'); }
  },
  text: (s, d) => { const cur = !CO_MULTI.includes(d.job) && coStaff(s, d.job, d.f)[0], same = d.job === 'trainer' ? coStaff(s, 'trainer', d.f).filter(x => x.co.k === d.k) : []; return (same.length ? `지금 우리 회사 ${trFieldN(d.k)}: ${same.map(x => `${x.name} (${coStaffLine(x)})`).join(', ')}` : '') + (cur ? `지금 ${CO_JOBS[d.job]}: ${cur.name} (${coStaffLine(cur)}). 새로 뽑으면 지금 사람은 회사를 떠난다.` : ''); }, // v419: 몇 명이 왔는지는 표가 보여 준다
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), coJobCols(d.job, d.k, d.f).concat([['sal', '월급']]), '채용', coHw(s, d.f, `${d.job === 'trainer' ? trFieldN(d.k) : CO_JOBS[d.job]} 채용`, coJobKs(d.job, d.k, d.f))); },
  ch: (s, d) => (rc => d.ids.map(id => s.people[id]).filter(Boolean).map(x => ({ pid: x.id, rec: rc && rc.id === x.id ? `${rc.n} 본부장 추천` : undefined /* v399 */, row: Object.assign(coJobRow(s, x, d.job, d.k, d.f), { sal: [x.co.sal, fmtWon(x.co.sal)] }), t: `${x.name} (${gNn(x)} · ${pAge(s, x)}세)`, h: coStaffLine(x), f: s => {
    const NV = npVs(s, d), PK = (d.pk || []).concat(x.id); // v430: '낙하산' (nepo.js — 창이 끝날 때 한 번)
    const t = coT(s), rest = !d.then && CO_MULTI.includes(d.job) && !coCeo(t, d.f) ? d.ids.filter(i => i !== x.id && s.people[i]) : [], out = coHireFull(s, t, d.f, d.job, d.rid);
    coClean(s, d.ids, out ? [x.id] : [x.id].concat(rest));
    //   v366: 여러 명 직원은 앉을 방이 없으면 먼저 내보낼 사람을 고른다 (co_tr_out — 방금 고른 사람을 안 뽑으면 다니던 곳은 그대로)
    if (out) { fireEvent(s, 'co_tr_out', { cand: x.id, f: d.f, job: d.job, k: d.k, then: d.then, rid: d.rid, nv: NV, pk: PK }); return ''; }
    const r = coHireDo(s, d, x);
    //   v419: 빈자리와 지원자가 남아 있으면 창이 그대로 이어진다. 자리가 다 차면 나머지는 돌아간다
    if (rest.length) { if (coStaffSeat(s, t, d.f, d.job) > 0 && !coHireFull(s, t, d.f, d.job, d.rid)) { fireEvent(s, 'co_hire', { job: d.job, k: d.k, f: d.f, rid: d.rid, ids: rest, more: 1, nv: NV, pk: PK }); return r; } coClean(s, rest, []); }
    return r + npCoEnd(s, d, NV, PK);
  } })))(dvHireRec(s, d)).concat([{ t: '닫기', no: 1, f: s => { const z = d.pk ? npCoEnd(s, d, npVs(s, d), d.pk).trim() : ''; coClean(s, d.ids, []); if (d.then) fireEvent(s, 'co_new_staff', d.then); return z; } }]),
});

// ───── 오디션과 연습생 ─────
// 오디션은 분야마다 6개월에 한 번 (v361 — 예전 3개월. 사용자: "교내 오디션이 생긴 김에 일반 오디션 텀은 좀 늘려줘. 지금 3개월이면 6개월로"). 연습생 수는 그 분야 크기만큼
const CO_AUD_KINDS = { music: [['idol', '여', '아이돌 연습생 (여)'], ['idol', '남', '아이돌 연습생 (남)'], ['idol', 'any', '아이돌 연습생 (성별 무관)'], ['band', 'any', '밴드 연습생']], vidol: [['vt', '여', '버츄얼 아이돌 연습생 (여)'], ['vt', '남', '버츄얼 아이돌 연습생 (남)'], ['vt', 'any', '버츄얼 아이돌 연습생 (성별 무관)']] };
const CO_AUD_CD = 6;
// v362: 다음 달 공개 오디션을 여는 한국 기획사 (크기마다 수)
function coAudNextLine(s) {
  const mo = (calM(s) + 1) % 12 + 1, N = [0, 0, 0, 0];
  for (const a of tpAgs(s)) if (a.mkt === 'kr') { const m = audM(s, a); if (mo === m || mo === m + 6) N[a.tier]++; }
  return `${mo}월 공개 오디션 · ${N[1] + N[2] + N[3] ? [[3, '대형'], [2, '중형'], [1, '소형']].filter(([k]) => N[k]).map(([k, n]) => `${n} ${N[k]}곳`).join(' · ') : '여는 기획사 없음'}`;
}
// v241: 지금 더 받을 수 있는 연습생 수 (CEO · 교내 오디션 · 시험 봇이 뽑을 때 쓴다). v366: 회사 규모의 자리 수를 없애 연습실 빈자리(coTrSeat)만 (사용자 2026-12-16 '인원은 시설로만')
function coTrFree(s, t, f) { return coTrSeat(s, t, f); }
// 그 분야의 오디션이 진행 중인가 (v133). 예전에는 분야를 가리지 않아서, 기획사 오디션(자동)이 돌고 있으면 버츄얼 아이돌 오디션은 늘 '지원자를 추리는 중'이었고,
// 자동으로 여는 창도 같은 이름의 창이 이미 줄에 있으면 조용히 버려졌다
function coAudBusy(s, f) {
  const hit = (id, d) => (id === 'co_aud_pick' && ((d && d.f) || 'music') === f) || (id === 'co_aud' && !!d && coFOfKind(d.kind) === f);
  return s.queue.some(q => hit(q.id, q.d)) || (!!s.pending && hit(s.pending.id, s.pending.d));
}
function coAudWhy(s, f) {
  const t = coT(s), k = coTier(t, f), cd = (t.audCd || {})[f] || 0;
  if (coAudBusy(s, f)) return '지원자를 추리는 중';
  if (cd > s.t) return `${cd - s.t}개월 뒤에 다시 열 수 있다`;
  // v241: 연습실에 앉을 자리가 하나도 없으면 열지 못한다 (v366: 연습생 수 한도는 연습실 자리뿐)
  if (coTrSeat(s, t, f) <= 0) return `연습실에 빈자리가 없다 · ${CO_SEAT_NO}`;
  if (coM(t, f) < CO_AUD_COST[k]) return '자본금이 모자라다';
  return '';
}
E({
  id: 'co_aud_pick', cat: '오디션', title: '어떤 오디션을 열까?', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { d.f = d.f || 'music'; coFix(s, coT(s)); },
  //   v362: 음악은 다음 달 (후보를 추리는 달)에 공개 오디션을 여는 한국 기획사 수 (대형이 많은 달엔 내 회사 지원자가 준다 — npc.js tpAudRound)
  text: (s, d) => { const t = coT(s); return `${CO_FIELDS[d.f].n} 오디션 · 비용 ${fmtWon(CO_AUD_COST[coTier(t, d.f)])} · 지원자는 다음 달에 추려진다.${d.f === 'music' ? `\n${coAudNextLine(s)}` : ''}${coStaff(s, 'cast', d.f).length ? '' : ''}`; },
  ch: (s, d) => CO_AUD_KINDS[d.f].map(([kind, g, n]) => ({ t: n, f: s => {
    const t = coT(s);
    coOut(t, CO_AUD_COST[coTier(t, d.f)], '오디션', d.f);
    //   v359: 음악 기획사 CEO는 쉬는 기간을 성향으로 나눈다 (세계 오디션 몫 WCO_TDB.au ÷ 세계 평균 — npc.js tpAgs). 내가 열 때보다 짧게는 안 된다 (사용자 v359 ③ 답 2)
    //   v361: 3 → 6개월 (CO_AUD_CD)
    const Ca = d.f === 'music' && coCeo(t, d.f);
    t.audCd[d.f] = s.t + (Ca ? Math.max(CO_AUD_CD, Math.round(CO_AUD_CD / ceoTdM(s, Ca, d.f, 'au'))) : CO_AUD_CD);
    queueEv(s, 'co_aud', 1, { kind, g }, true);
    return `「${t.name}」 ${n} 오디션을 열었다.`;
  } })).concat([{ t: '그만둔다', no: 1, f: () => '' }]),
});
// 오디션 지원자: 회사가 클수록 재능 있는 지원자가 많이 오고, 헤드헌터가 좋을수록 숨은 원석(높은 성장성)을 더 잘 데려온다
// v286: o — 이미 정해진 사람 (회사를 맡을 때 업계 목록에서 데려온 팀의 멤버 — hireSeedGroup): { id, name, a 오디션 볼 때의 나이, part 밴드 파트 }
function coCand(s, t, kind, g, o) {
  const f = coFOfKind(kind), tier = coGrpTier(t, f), eye = coCastTeam(s, t, f), my = coMyEye(s, t, f); // v386: 디렉터 팀 스카우트
  const a = o && o.a != null ? o.a : kind === 'band' ? U.int(15, 24) : kind === 'vt' ? U.int(16, 25) : U.int(12, 19);
  const tal = randTalents();
  const boost = kind === 'band' ? ['music', 'rhythm', 'hands', 'star'] : kind === 'vt' ? ['voice', 'humor', 'express', 'star', 'music'] : ['music', 'voice', 'rhythm', 'looks', 'star', 'athletic'];
  // v199: 헤드헌터 효과는 곡선 (coHHc): 스카우트 30이면 +0.9 · 70이면 +4.9 · 100이면 +10
  for (const k of boost) if (U.chance(0.35 + tier * 0.12)) tal[k] = Math.min(97, Math.round(tal[k] + U.int(2, 10) + (tier - 1) * 5 + 10 * coHHc(eye) + 6 * my));
  const x = makePerson(s, { id: o && o.id, name: o && o.name, g, age: a, rel: '업계', job: '연습생 지원자', aff: 40, tal, met: `${t.name} 오디션` });
  const base = 2 + (a - 12) * 1.2 + (tier - 1) * 4, sk = {};
  let part = null;
  if (kind === 'band') { part = o && o.part || U.pick(['vocal', 'guitar', 'guitar', 'bass', 'drum', 'keyboard']); sk[part] = base + 10; if (part !== 'vocal' && U.chance(0.35)) sk.vocal = base; }
  else if (kind === 'vt') {
    // 버츄얼 아이돌: 예능(말솜씨)이 바탕이고, 노래·게임·연기 중 한두 가지를 더 한다
    sk.variety = base + 6;
    for (const k of U.shuffle(['vocal', 'game', 'acting']).slice(0, U.int(1, 2))) sk[k] = base + (k === 'vocal' ? 2 : 0);
    // v205: 춤을 조금 추는 지원자도 있다 (3D 라이브 · 댄스 커버)
    if (U.chance(0.3)) sk.dance = base - 2;
  } else {
    const main = U.pick(['vocal', 'dance', 'rap', 'vocal', 'dance']);
    sk.vocal = base + (main === 'vocal' ? 8 : 0); sk.dance = base + (main === 'dance' ? 8 : 0);
    if (main === 'rap' || U.chance(0.3)) sk.rap = base + (main === 'rap' ? 8 : -3);
    if (U.chance(0.4)) sk.variety = base - 4;
  }
  for (const k in sk) {
    const l = Math.round(U.clamp(U.normal(sk[k], 4), 1, 60));
    learnSkill(s, x, k, l); x.sk[k].lv = l; x.sk[k].best = l;
    // 성장성: 큰 회사일수록 원석이 많이 온다 (소형 -6, 중형 -1, 대형 +4)
    const pb = [0, -6, -1, 4][tier];
    let pot = rollPot(x, k) + pb;
    if (eye && U.chance(0.95 * coHHc(eye))) pot = Math.max(pot, rollPot(x, k) + pb);
    if (my && U.chance(0.6 * my)) pot = Math.max(pot, rollPot(x, k) + pb); // v216: 신인 발굴 다니기
    x.sk[k].pot = Math.round(U.clamp(Math.max(l + 4, pot), 1, 100));
  }
  x.co = { f, role: 'cand', kind, part };
  return x;
}
// v284: 전에 이 회사 오디션 최종에 올랐다가 안 뽑힌 사람이 다시 오면 '다시 지원'
function coCandLabel(s, x) { return `${x.name} (${gNn(x)} · ${pAge(s, x)}세 · ${x.look}${soulTag(x)}${x.co.part ? ` · ${partN(x.co.part)}` : ''}${x.co.re ? ' · 다시 지원' : ''})`; }
// 지원자: 특기 레벨은 범위, 성장성은 5단계. 외모는 보이는 대로, 스타성은 5단계 (내 스타성은 숨기지만 지원자 것은 보인다, 피드백 31)
function coCandSub(s, x) {
  const sk = coSkillsOf(x).map(k => { const v = coRvV(s, x, k) || coViewer(s, 'cast', k, x.co.f || coXF(x)); return `${SKILLS[k].n} ${coLvSee(v, x, k)}${potTok(v, x, k, false)}`; }).join(' · ');
  return `${potOnce(sk)} · ${x.co.kind === 'vt' ? `목소리 ${talentWord(x.tal.voice)}` : `외모 ${talentWord(x.tal.looks)}`} · 스타성 ${grade5(coRvV(s, x, null) || coViewer(s, 'cast', null), x.tal.star, 'pot')}`;
}
// 소속 연습생·아티스트: 특기 레벨은 정확히(매달 평가한다), 성장성은 계속 5단계
function coMemberSub(s, x) { return potOnce(coSkillsOf(x).map(k => `${SKILLS[k].n} ${lvi(x, k)}${potTok(coViewer(s, 'cast', k, x.co.f || coXF(x)), x, k, true)}`).join(' · ')); }
// ───── 표로 고르는 창 (v131, FM식) ─────
// 칸 = [정렬에 쓰는 값, 보이는 글]. 정렬 값은 화면에 보이는 것(범위의 가운데 · 5단계 순서)만 쓴다 (숨은 값이 순서로 새지 않게)
function coCellLv(v, x, k, exact) { if (!has(x, k)) return [-1, '-']; if (exact) return [lvi(x, k), String(lvi(x, k))]; const r = lvRange(v, x, k); return [(r[0] + r[1]) / 2, r[0] === r[1] ? String(r[0]) : `${r[0]}~${r[1]}`]; }
function coCellG(word, kind) { return [GRADE_W[kind || 'pot'].indexOf(word), word || '-']; }
function coCellTal(v) { return [v >= 85 ? 4 : v >= 70 ? 3 : v >= 50 ? 2 : v >= 30 ? 1 : 0, talentWord(v)]; }
// 연습생 · 지원자 표: 이름 · 성별 · 나이 · (파트) · 특기마다 레벨과 성장성 · 외모(버츄얼은 목소리) · 스타성. exact: 소속 연습생은 레벨이 정확히 보인다
// v132: 성장성은 따로 칸을 두지 않고 특기 칸에 같이 쓴다. v181: 글자 대신 레벨 옆에 다섯 칸 막대 (work.js potTok). 줄 세우기는 레벨로 한다
// kind가 없으면(연습생을 내보낼 때처럼 아이돌 · 밴드가 섞인 표) 가진 특기를 모두 칸으로 두고 '종류' 칸을 더한다
function coPplTbl(s, P, kind, exact, on) {
  const mix = !kind, hasPart = P.some(x => x.co.part), allVt = P.length > 0 && P.every(x => x.co.kind === 'vt');
  const ks = mix ? CO_TR_FIELDS.filter(k => P.some(x => coSkillsOf(x).includes(k))) : kind === 'band' ? [...new Set(P.map(x => x.co.part).concat(P.some(x => has(x, 'vocal')) ? ['vocal'] : []))] : kind === 'vt' ? ['variety', 'vocal', 'game', 'acting', 'dance'] : ['vocal', 'rap', 'dance', 'variety'];
  const vt = kind === 'vt' || (mix && allVt);
  const cols = [['n', '이름'], ['g', '성별'], ['a', '나이']].concat(mix ? [['kd', '종류']] : [], (mix ? hasPart : kind === 'band') ? [['part', '파트']] : [], ks.map(k => [k, SKILLS[k].n, 1]), [['lk', vt ? '목소리' : '외모'], ['st', '스타성']], exact ? [['mo', '연습']] : []);
  const rows = P.map(x => {
    const c = { n: [x.name, x.name + soulTag(x) + (x.co && x.co.re ? ' · 다시 지원' : '')], g: [gNn(x), gNn(x)], a: [pAge(s, x), `${pAge(s, x)}세`], lk: coCellTal(vt ? x.tal.voice : x.tal.looks), st: coCellG(grade5(coRvV(s, x, null) || coViewer(s, 'cast', null), x.tal.star, 'pot')) };
    if (mix) c.kd = [coKindN(x.co.kind), coKindN(x.co.kind)];
    c.part = x.co.part ? [partN(x.co.part), partN(x.co.part)] : ['', '-'];
    const V = []; for (const k of ks) { const v = coRvV(s, x, k) || coViewer(s, 'cast', k, x.co.f || coXF(x)), l = coCellLv(v, x, k, exact); if (has(x, k)) V.push([v, k]); potPair(c, k, l[0], l[1], potTok(v, x, k, exact)); }
    if (exact) c.mo = [s.t - x.co.since, `${s.t - x.co.since}개월${x.co.worry ? ' ⚠️' : ''}`];
    return { k: x.id, by: potByL(V), on: (on || []).includes(x.id), cells: c };
  });
  // 사람 표는 어디서든 나이순으로 시작한다 (v148: 예전엔 오디션 표만 나이순이고 연습생 내보내기 · 그룹 만들기 · 데뷔조 표는 들어온 순서였다)
  return { cols, rows, sort: ['a', 1] };
}
// ───── 사람을 고르는 창은 어느 회사든 오디션 표처럼 (v178) ─────
// 선택지에 pid(사람 id)와 row(칸 값 { 칸: [정렬 값, 글자] })를 붙이면 그 선택지가 표의 한 줄이 된다 (줄을 누르고 아래 보라색 버튼으로 정한다)
// 사람이 아닌 선택지(신인을 쓴다 · 내가 한다 · 그만둔다 등)는 표 아래 버튼. 모든 줄이 비어 있는 칸(비고 등)은 뺀다
function chPplTbl(s, C, cols, go, hw) {
  const rows = [], rest = [];
  // 사람이 아닌 줄(각본 · 원작 등)은 pid 없이 row만 붙인다
  C.forEach((c, i) => { if (c && c.row && (!c.pid || s.people[c.pid])) rows.push({ k: c.pid || 'c' + i, wid: c.wid, by: c.by, ci: i, ok: !c.ok || c.ok(s) ? undefined : false, tr: c.tr, rec: c.rec ? (typeof c.rec === 'string' ? c.rec : '추천') : undefined, ov: c.ov, cells: c.row || {} }); else rest.push(i); });
  const used = cols.filter(([k], j) => j === 0 || rows.some(r => r.cells[k] && String(r.cells[k][1]) !== '' && r.cells[k][1] !== '-'));
  return { cols: used, rows, rest, go: go || '이 사람으로 한다', hw };
}
// v419: 지원자 창 오른쪽 위 — 회사 종류 · 제목 · 별을 매긴 사람 ['이름 · 스카우트 44', …]. 볼 눈이 없는 사람은 뺀다 (그때는 칸이 '?'이고 까닭이 그 자리에 나온다 — ui.js hwHTML). 줄마다 본 사람이 다르면 줄의 by
//   potByL L: [[보는 사람, 특기], …] · coByKs ks: 우리 회사에서 그 특기를 보는 사람 · coHw ks: 표의 특기
function potByL(L) { const by = []; for (const [v, k] of L) { if (!v || !v.name || potBlind(v, k)) continue; const w = `${v.name} · 스카우트 ${lvi(v, 'scout')}`; if (!by.includes(w)) by.push(w); } return by; }
function coByKs(s, ks) { return potByL((ks || []).map(k => [coViewer(s, 'cast', k), k])); }
function coHw(s, f, t, ks) { return { tag: CO_FIELDS[f] ? CO_FIELDS[f].n : '', t, by: coByKs(s, ks), cos: 'mature' }; }
// 사람 칸: 이름 · 성별 · 나이 · 팬 · 관계, 특기마다 레벨 (exact면 정확히, 아니면 보는 눈 v로 본 범위)
const PPL_COLS = [['n', '이름'], ['g', '성별'], ['a', '나이']];
function pplCells(s, x, v, ks, exact) {
  const c = { n: [x.name, x.name + soulTag(x)], g: [gNn(x), gNn(x)], a: [pAge(s, x), `${pAge(s, x)}세`], fame: [x.fame || 0, fmtFans(x.fame || 0)], rel: [relWord(x), relWord(x)] };
  for (const k of ks || []) {
    if (!has(x, k)) { c[k] = [-1, '-']; continue; }
    if (exact) { const L = lvi(x, k); c[k] = [L, String(L)]; continue; }
    const r = lvRange(v, x, k); c[k] = [(r[0] + r[1]) / 2, r[0] === r[1] ? String(r[0]) : `${r[0]}~${r[1]}`];
  }
  return c;
}
// 직원 지원자 표에서 직업마다 보는 특기 (직원 지원자의 특기는 정확히 보인다)
function coJobKs(job, k, f) { return job === 'trainer' ? [teachSk(k), 'edu', 'scout'] : job === 'tmgr' ? ['scout'].concat(CU_K.music) : job === 'cast' ? coHHKs(f) : job === 'mfind' ? ['scout', 'edit'] : job === 'anr' ? ['scout', 'compose', 'lyric'] : job === 'pd' ? ['scout', 'script', 'direct', 'art'] : job === 'prod' ? ['compose', 'scout', 'lyric'] : job === 'edit' ? ['edit'] : job === 'mkt' ? ['biz', 'study'] : job === 'live' ? ['direct', 'biz'] : job === 'hf' ? ['scout', 'pers'] : job === 'ceo' ? ['biz'] : []; }
function coJobCols(job, k, f) { return PPL_COLS.concat(coJobKs(job, k, f).map(kk => [kk, SKILLS[kk].n, 1]), job === 'prod' ? [['cm', '잘하는 컨셉']] : []); }
// v195: 레벨과 잠재력 별 (v417: 칸을 둘로)
function coJobRow(s, x, job, k, f) { const c = pplCells(s, x, null, coJobKs(job, k, f), true); for (const kk of coJobKs(job, k, f)) potPair(c, kk, c[kk][0], c[kk][1], coStPot(x, kk)); if (job === 'prod') c.cm = [0, coTopCm(x)]; return c; }
// v403: 이달 월말평가에서 추천한 트레이너들 (monthly.js tqCo — 예전에는 창을 열 때마다 트레이너마다 한 명을 따로 꼽았다). 돌려주는 값: { 연습생 id: [{ k 분야, n 이름 }, …] }
function coTrRecs(s, kind) { const out = {}; for (const x of coTrainees(s, kind)) { const W = (x.co.er || []).map(i => s.people[i]).filter(w => w && w.co && w.co.k); if (W.length) out[x.id] = W.map(w => ({ k: w.co.k, n: w.name })); } return out; }
// 데뷔조 표의 '트레이너 추천' 줄 (v177): 추천한 트레이너 분야 ('보컬 · 댄스'), 정렬은 추천 수
function coRecCol(s, T, kind) {
  const R = coTrRecs(s, kind);
  T.cols.push(['ps', '1년 통과'], ['rec', '트레이너 추천']); // v403: 최근 1년 동안 월말평가를 통과한 횟수
  for (const r of T.rows) { const L = R[r.k] || [], ep = tqN(((s.people[r.k] || {}).co || {}).ep); r.cells.ps = [ep, `${ep}번`]; r.cells.rec = [L.length, L.length ? L.map(o => SKILLS[o.k || o].n).join(' · ') : '-']; if (L.length) r.rec = 1; }
  return T;
}
E({
  id: 'co_aud', cat: '오디션', tag: 'career',
  //   v361: 찾기 칸 대신 거르기 (성별 · 외모 · 스타성 — ui.js evTblFlt)
  //   v386: 디렉터가 심사한 지원자면 '심사' 칸 (본 사람 이름 — 기획-v386.md)
  tbl: (s, d) => { const P = d.ids.map(id => s.people[id]).filter(Boolean), T = coPplTbl(s, P, d.kind, false, []); if (P.some(x => x.co.rv)) { T.cols.push(['sv', '심사']); T.rows.forEach(r => { const x = s.people[r.k], w = x && x.co.rv ? x.co.rv.w : '-'; r.cells.sv = [w, w]; }); } if (P.some(x => tcKnW(s, x.id))) { T.cols.push(['rl', '사이']); T.rows.forEach(r => { const w = tcKnW(s, r.k) || '-'; r.cells.rl = [w, U.esc(w)]; }); } /* v471 */ return Object.assign(T, { sort: ['a', 1], flt: true, hw: Object.assign(coHw(s, coFOfKind(d.kind), `${coKindN(d.kind)} 오디션`), { cos: '' }) }); },
  title: (s, d) => `${coKindN(d.kind)} 오디션 지원자`,
  submitT: () => '계약', cancelT: () => '닫기',
  cond: s => coOn(s),
  // v241: 로비가 있으면 지원자가 한 명 더 온다 (coLobbyAud)
  // v284: 지원자는 세계에 늘 있는 지망생 가운데서 온다 (npc.js tpAud — 그 자리에서 만들지 않는다). 지망생이 모자라면 그만큼 적게 오고, 아무도 없으면 창을 건너뛰고 기록에 한 줄 남긴다 (비용은 이미 썼다)
  init(s, d) {
    const t = coT(s);
    //   v362: 아이돌은 이달 지망생이 열린 곳 가운데 내 회사를 골라 지원한 사람 가운데에서 추려 둔 최종 후보 (npc.js tpAudRound — d.pre · d.apN 지원자 수). 밴드 · 버츄얼은 예전처럼
    //     co_aud는 늘 다음 달로 줄을 서고 (co_aud_pick), 그달 처리 (tick)는 풀 (tpMonth — tpAudRound) 뒤에 꺼낸다. 아이돌인데 d.pre가 없는 것은 풀 처리가 오류로 건너뛴 달뿐 — 그때만 예전처럼 (켄고 검수)
    d.ids = (d.pre ? tpAudPre(s, t, d.pre, `${t.name} 오디션`) : tpAud(s, t, d.kind, d.g === 'any' ? null : d.g, U.int(4, 6) + coLobbyAud(t, coFOfKind(d.kind)), `${t.name} 오디션`, true)).map(x => x.id);
    //   v386: 추릴 때 심사한 사람의 눈 (tpAudRound — d.rv)을 지원자에게 (표 · 정보 창이 그 눈으로 보인다. 뽑으면 지운다)
    if (d.rv) for (const id of d.ids) { const x = s.people[id]; if (x && x.co && d.rv[id]) x.co.rv = d.rv[id]; }
    delete d.pre; delete d.rv;
    if (!d.ids.length) { d.skip = true; addLog(s, `「${t.name}」 ${coKindN(d.kind)} 오디션에는 최종까지 올라온 지원자가 없었다.`, 'career'); }
  },
  text: (s, d) => { const t = coT(s), f = coFOfKind(d.kind), k = coTier(t, f), seat = coTrSeat(s, t, f); return `${d.apN != null ? `지원자 ${d.apN}명 가운데 ${d.ids.length}명이 최종까지 올라왔다.\n` : ''}연습생 ${coTrainees(s, null, f).length}명${seat < 99 ? ` · 연습실 빈자리 ${seat}명` : ''} · 한 명당 매달 ${fmtWon(coTrCost(t, f))}`; },
  form: (s, d) => d.ids.map(id => s.people[id]).filter(Boolean).map(x => ({ k: x.id, type: 'check', label: coCandLabel(s, x), sub: coCandSub(s, x) })),
  cancel: (s, d) => { coClean(s, d.ids, []); return '이번 오디션에서는 아무도 뽑지 않았다.'; },
  submit(s, d, v) {
    const t = coT(s), f = coFOfKind(d.kind), seat = coTrSeat(s, t, f), ceo = !!coCeo(t, f), pick = d.ids.filter(id => v[id] && s.people[id] && !(ceo && kidAsk(s, { id }, 'me:' + f, d.kind) /* v471: 전문 CEO가 뽑은 자녀는 동의부터 */));
    const NV = !ceo && pick.some(id => npRel(s, s.me, id)) ? Object.fromEntries(d.ids.map(id => s.people[id]).filter(x => x && x.co).map(x => [x.id, [ceoVis(s, x, false), npRel(s, s.me, x.id)]])) : null; // 낙하산 (nepo.js)
    // v241: 연습실에 앉을 자리만큼만 뽑는다 (v366: 회사 규모의 자리 수는 없앴다)
    if (pick.length > seat) return { err: `연습실 빈자리가 ${seat}명뿐이에요 (대표 화면 사옥에서 방을 넓히거나 새로 들여요)` };
    coClean(s, d.ids, pick);
    if (!pick.length) return { log: '이번 오디션에서는 아무도 뽑지 않았다.' };
    // v284: 뽑힌 사람은 지망생 풀을 떠난다
    if (typeof schMeIn === 'function') schMeIn(s, t, f, pick); // v360: 재학생이면 그 학교 영입 기록 (학교 제휴 실적 — 풀을 떠나기 전에)
    tpTake(s, pick);
    for (const id of pick) { const x = s.people[id]; x.job = '연습생'; x.co.role = 'tr'; x.co.since = s.t; delete x.co.re; delete x.co.rv; if (kidOwn(x)) { x.kok = 1; delete x.kq; delete x.kno; } t.tr.push(id); coSeatAuto(s, t, x); }
    return { log: `${josa(pick.map(id => s.people[id].name).join(', '), '과와')} 연습생 계약을 했다.` + (NV ? npTrEnd(s, t, f, NV, pick) : '') };
  },
});
// v366: 연습생 자리가 넘쳤다 (co_trn_out)는 없앴다 — 등급별 연습생 수 한도가 없어 연습실 빈자리만큼만 뽑는다
// 데뷔를 기다리다 지쳐 떠난 연습생 (피드백 31: 기록만이 아니라 창으로). 같은 달에 여럿이면 한 창에 모은다
// v190: 누가 떠났는지 알아보게 분야 · 연습한 기간을 쓰고, 아래에 그 사람 배너 (누르면 정보 창). 데뷔조에 든 연습생은 떠나지 않는다
function coTrLeftLine(x) { return `${x.k ? coKindN(x.k) + ' ' : ''}연습생 ${x.n}(${x.a}세${x.m ? ` · 연습 ${x.m}개월` : ''})${josa(x.n, '이가').slice(x.n.length)} 데뷔를 기다리다 지쳐 회사를 떠났다.`; }
E({
  id: 'co_tr_left', cat: '연습생', title: (s, d) => d.L.length > 1 ? `연습생 ${d.L.length}명이 떠났다` : `연습생 ${d.L[0].n}${josa(d.L[0].n, '이가').slice(d.L[0].n.length)} 떠났다`, tag: 'career',
  cond: s => coOn(s),
  text: (s, d) => d.L.map(coTrLeftLine).join('\n'),
  html: (s, d) => typeof pbnHTML === 'function' ? `<div class="m-text">${U.esc(d.L.map(coTrLeftLine).join('\n')).replace(/\n/g, '<br>')}</div><div class="pbn-list">${d.L.map(x => s.people[x.id] ? pbnHTML(s.people[x.id], x.n, x.sk || '') : '').join('')}</div>` : '',
  ch: (s, d) => [{ t: '확인', f: () => d.L.map(coTrLeftLine).join(' ') }],
});
// 연습생 키우기: 트레이너(그 분야 가르치는 실력) · 연습실 장비 · 대표가 직접 가르치기
// v210: 관리형 회사(아이돌 · 밴드 · 버츄얼 아이돌, 앞으로 만들 배우 기획사 등)는 기본으로 특기를 배운다 — 새 관리형 회사도 달마다 이 함수를 부른다
//   회사(분야 f)에 그 특기 트레이너가 있으면 없던 특기를 달마다 p 확률로 새로 배운다. extra(k): 트레이너가 없어도 조금씩 배우는 특기의 확률
function coLearnMissing(s, x, f, p, extra) { for (const k of coSkillsAll(x)) { if (has(x, k)) continue; const q = coTrainer(s, k, f) ? p : extra ? extra(k) : 0; if (q > 0 && U.chance(q)) learnSkill(s, x, k, 1); } }
function coTrainer(s, k, f) { return coStaff(s, 'trainer', f).filter(x => x.co.k === k).sort((a, b) => teachLv(b, k) - teachLv(a, k))[0] || null; }
// v196: 그만둘까 고민하는 연습생 경고 (요약 창 '⚠️ 경고' 칸 · 진행이 멈춘다, ui.js turnStep)
function coTrWorryWarn(s, L) {
  const one = x => `${coKindN(x.co.kind)} 연습생 ${x.name}(${pAge(s, x)}세 · 연습 ${s.t - x.co.since}개월)`;
  addLog(s, `⚠️ ${L.length > 1 ? `${L.map(one).join(', ')}이 ` : `${one(L[0])}${josa(L[0].name, '이가').slice(L[0].name.length)} `}데뷔를 기다리다 지쳐 그만둘까 고민하고 있다. 데뷔조에 넣거나 데뷔시키면 마음을 잡는다.`, 'warn');
  s.warnT = s.t;
}
function coTrainMonth(s, t, teach) {
  const p = me(s), left = [], worry = [];
  for (const x of coTrainees(s)) {
    if (milOn(s, x.id, x)) continue; // v461: 군 복무 중 — 연습도 고민도 멈춘다
    // v181: 특기가 없던 연습생도 그 분야 트레이너가 있으면(또는 대표가 직접 가르치면) 배우기 시작한다 (달마다 35%)
    const fx0 = x.co.f || coXF(x);
    for (const k of coSkillsAll(x)) if (!has(x, k) && (coTrainer(s, k, fx0) || (teach && !coCeo(t, fx0) && has(p, k))) && U.chance(0.35)) learnSkill(s, x, k, 1);
    const Q = x.co.cu && cuCOn(s, t, fx0) ? x.co.cu : null, Qn = Q ? coSkillsOf(x).length : 0; // v402: 커리큘럼 (curri.js)
    for (const k of coSkillsOf(x)) {
      if (Q && !Q.includes(k)) { x.sk[k].last = s.t; continue; } // 칸이 없는 특기는 멈춘다 (줄지는 않는다 — 플레이어 연습생 · 세계와 같게)
      const fx = x.co.f || coXF(x), C = coCeo(t, fx);
      // v117 밸런스 B: 기본을 조금 올리고, 트레이너 · 대표가 직접 가르치는 효과를 크게 (연습생 1~2년이면 데뷔를 생각해 볼 만큼)
      // v241: 같은 방에 있는 트레이너는 조금 더 잘 가르친다 (coTeachLv) · 대표실이 있으면 내가 직접 가르치는 효과가 조금 커진다 (coCeoRm)
      const mu = x.co.kind === 'idol' || x.co.kind === 'band', tl = Q ? cuCTl(s, t, fx, x, k) : coTeachLv(s, t, k, fx, x); // v493: 음악은 갈수록 가파른 배율 (coGrT)
      let base = (k === 'variety' && x.co.kind !== 'vt' ? 1 : mu ? CO_GT.b : 3.5) * (mu ? coGrT(tl) : 1 + tl / 30) * (Q ? cuCF(s, t, fx, x, k) : 1);
      if (teach && !C && has(p, k)) base += (mu ? 2.5 * (coGrT(teachLv(p, k)) - 1) : teachLv(p, k) / 12) * coLocM(s) * coCeoRm(t) * CO_TR_OV.ceo; // v387: 대표가 직접 가르치면 늘 20% 깎인다
      // CEO는 연습생 교육도 챙긴다 (경영 방향이 '신인 키우기'면 가장 힘써서, CEO 실력에 따라 1.1~1.5배)
      if (C) base *= 1 + (0.1 + ceoLv(s, C) / 250) * ceoW(s, C, 'rookie');
      // v241: 자기가 있는 방의 특기는 그 방 등급만큼, 다른 특기는 사옥 안 그 특기 방의 절반만큼 빨라진다 (coTrainM)
      if (Q) base *= cuAmt(Q, Qn, k);
      practice(s, x, k, base, coTrainM(s, t, k, fx, x)); if (k === 'variety' && (coTrainer(s, k, fx) || teach && !C && has(p, k))) persWith(s, x, base, coTrainM(s, t, k, fx, x)); // v458: 예능 수업
    }
    // 데뷔를 오래 기다린 연습생은 나이가 차면 떠난다
    // v196: 바로 떠나지 않고 먼저 그만둘까 고민한다 (x.co.worry). 내가 직접 운영하는 회사면 요약 창 '⚠️ 경고' 칸에 남기고 진행을 멈춘다
    //   고민한 지 3개월이 지나면 떠날 수 있다. 데뷔조에 넣으면(또는 데뷔하면) 마음을 잡는다
    const a = pAge(s, x), wait = a - milYrs(s, x.id, x) >= (x.co.kind === 'idol' ? 23 : 27) && s.t - x.co.since >= 12 && !(t.squads || []).some(q => q.ids.includes(x.id));
    if (!wait) { if (x.co.worry) { delete x.co.worry; if (!coCeo(t, fx0)) addLog(s, `${coKindN(x.co.kind)} 연습생 ${josa(x.name, '이가')} 다시 마음을 잡았다.`, 'career', fx0); } continue; }
    if (!x.co.worry) { if (U.chance(0.15 * (1 + (Q ? cuBad(s, t, fx0, x) : 0) * CU.wr))) { x.co.worry = s.t; if (!coCeo(t, fx0)) worry.push(x); } continue; }
    if (s.t - x.co.worry >= 3 && U.chance(0.15)) {
      const info = { id: x.id, n: x.name, a, k: x.co.kind, m: s.t - x.co.since, sk: coSkillsOf(x).map(k => `${SKILLS[k].n} ${lvi(x, k)}`).join(' · ') };
      t.tr = t.tr.filter(id => id !== x.id); x.ck = x.co.kind; if (x.co.part) x.part = x.co.part; x.co = null; x.job = '전 연습생';
      left.push(info);
    }
  }
  if (worry.length) coTrWorryWarn(s, worry);
  if (left.length) { const q = s.queue.find(q => q.id === 'co_tr_left'); if (q) q.d.L.push(...left); else queueEv(s, 'co_tr_left', 0, { L: left }, true); }
  // 데뷔조 (v131): 같이 연습하며 합을 맞춘다. 합은 매달 조금씩 올라 1년 반쯤이면 다 찬다. 떠난 연습생은 빠지고, 둘이 안 되면 풀린다
  for (const q of (t.squads || []).slice()) {
    q.ids = q.ids.filter(id => t.tr.includes(id) && s.people[id] && s.people[id].co && s.people[id].co.kind === q.kind);
    if (q.ids.length < 2) { t.squads = t.squads.filter(x => x !== q); addLog(s, `데뷔조 「${q.name}」에 남은 사람이 없어 데뷔조를 풀었다.`, 'career', coFOfKind(q.kind)); continue; }
    q.tw = Math.min(CO_SQ_MAX, (q.tw || 0) + 2.2);
    if (q.tw >= 30 && !q.told) { q.told = 1; queueEv(s, 'co_sq_ready', 0, { kind: q.kind }, true); }
    for (const id of q.ids) { const x = s.people[id], k = q.kind === 'band' ? x.co.part : q.kind === 'vt' ? 'variety' : 'dance'; if (milOn(s, id, x)) continue; /* v461 */ if (has(x, k)) practice(s, x, k, 1, coTrainM(s, t, k, coFOfKind(q.kind), x)); if (k === 'variety' && has(x, k) && coTrainer(s, k, coFOfKind(q.kind))) persWith(s, x, 1, coTrainM(s, t, k, coFOfKind(q.kind), x)); /* v458 */ }
  }
  // v195: 직원은 일하면서 무난하게 는다 (예전엔 트레이너의 교육 · 편집자의 편집만 아주 조금)
  coStaffGrow(s, t);
  // 직원은 65세가 넘으면 은퇴한다
  for (const x of coStaff(s)) if (pAge(s, x) >= 65 && U.chance(0.08)) { const n = coStaffN(x), f = coStaffF(t, x); t.staff = t.staff.filter(id => id !== x.id); x.co = null; x.job = `은퇴한 ${n}`; addLog(s, `${n} ${josa(x.name, '이가')} 은퇴했다.`, 'career', f); }
}
function coRelease(s, x) {
  const t = coT(s);
  t.tr = t.tr.filter(id => id !== x.id); x.ck = x.co.kind; if (x.co.part) x.part = x.co.part; x.co = null; x.job = '전 연습생';
  return `연습생 ${josa(x.name, '을를')} 내보냈다.`;
}

// ───── 그룹 만들기 ─────
function coBandMissing(ids, s) { const have = new Set(ids.map(id => s.people[id].co.part)); return BAND_NEED.filter(k => !have.has(k)); }
//   한도에 드는 팀: 프로젝트 그룹과 취임할 때 받은 0기 (v502 — 기수가 아니라 따로 데뷔한 버튜버들)는 빼고
function coCapG(g) { return !g.proj && !g.v0; }
function coMakeWhy(s, kind) {
  const t = coT(s), f = coFOfKind(kind), k = coTier(t, f), n = coTrDeb(s, kind).length, au = f === 'music' && auMineOn(s) ? 1 : 0; // v404: 데뷔 오디션에서 나올 그룹의 자리 하나 (audition.js)
  if (hasQ(s, 'co_make') || hasQ(s, 'co_sig') || hasQ(s, 'co_vav')) return kind === 'vt' ? '기수를 데뷔시키는 중' : '그룹을 만드는 중';
  if (coGroupsF(t, f).filter(coCapG).length + au >= coGrpCap(t, f)) return `${coSizeN(t, f)}는 ${kind === 'vt' ? '활동하는 기수를' : '그룹을'} ${coGrpCap(t, f)}${kind === 'vt' ? '개' : '팀'}까지 둔다${au ? ' (데뷔 오디션에서 나올 그룹 하나 포함)' : ''}`;
  if (kind === 'band') { if (coBandMissing(coT(s).tr.filter(id => s.people[id] && s.people[id].co && s.people[id].co.kind === 'band'), s).length) return '보컬·기타·베이스·드럼 연습생이 모두 있어야 한다'; return ''; }
  if (kind === 'vt') return n < 2 ? '버츄얼 아이돌 연습생이 두 명 이상 있어야 한다 (솔로 데뷔는 안 된다)' : '';
  return n < 1 ? '아이돌 연습생이 있어야 한다' : '';
}
// 버츄얼 아이돌 기수 번호 (이 회사의 몇 기)
function coNextGen(t) { return ((t.gen || {}).vidol || 0) + 1; }
E({
  id: 'co_make', cat: '그룹 만들기', tag: 'career',
  // v177: 고른 인원수를 표 위에 ('고른 멤버 7/9명'), 트레이너 추천은 따로 줄로 (그 줄로도 정렬)
  tbl: (s, d) => { const T = coRecCol(s, coPplTbl(s, coTrDeb(s, d.kind), d.kind, true, d.ids || []), d.kind); T.cnt = d.kind === 'band' ? { n: '고른 멤버', min: 4, max: 6 } : d.kind === 'vt' ? { n: '고른 멤버', min: 2, max: 6 } : { n: '고른 멤버', min: 1, max: 9 }; return T; },
  title: (s, d) => d.kind === 'band' ? '밴드 만들기' : d.kind === 'vt' ? `${coNextGen(coT(s))}기 데뷔조 편성` : '데뷔조 편성',
  cond: s => coOn(s),
  init(s, d) { if (d.name) return; d.name = d.kind === 'vt' ? `${coNextGen(coT(s))}기` : newGroupName(s, 0); if (d.kind !== 'band') d.fandom = U.pick(FANDOM_NAMES); },
  text: (s, d) => d.kind === 'band' ? '데뷔시킬 밴드 멤버를 체크하자. 보컬·기타·베이스·드럼이 꼭 있어야 한다 (4~6명).' : d.kind === 'vt' ? '같은 기수로 데뷔시킬 연습생을 체크하자 (2~6명). RP 이름은 회사가 지어 준다.' : '데뷔시킬 멤버를 체크하자 (1~9명, 한 명이면 솔로 데뷔). 포지션은 실력에 맞게 정해진다.',
  form: (s, d) => [{ k: 'name', label: d.kind === 'band' ? '밴드 이름' : d.kind === 'vt' ? '기수 이름' : '그룹 이름', value: d.name, max: 16 }].concat(d.kind === 'band' ? [] : [{ k: 'fandom', label: '팬덤 이름', value: d.fandom, max: 12 }], coTrDeb(s, d.kind).map(x => ({ k: x.id, type: 'check', on: (d.ids || []).includes(x.id), label: coCandLabel(s, x), sub: `${coMemberSub(s, x)} · 연습 ${s.t - x.co.since}개월` }))),
  submitT: () => '다음', cancelT: () => '닫기', cancel: () => '',
  submit(s, d, v) {
    const t = coT(s), name = (v.name || '').trim(), fandom = (v.fandom || '').trim(), ids = coTrDeb(s, d.kind).map(x => x.id).filter(id => v[id] && v[id] !== 'false');
    if (!name) return { err: '이름을 적어 주세요' };
    if (d.kind !== 'band' && !fandom) return { err: '팬덤 이름을 적어 주세요' };
    if (d.kind === 'band') { if (ids.length < 4 || ids.length > 6) return { err: '밴드는 4~6명이에요' }; const miss = coBandMissing(ids, s); if (miss.length) return { err: `${miss.map(partN).join('·')} 파트가 없어요` }; }
    // v199: 아이돌은 솔로 데뷔(1명)도 된다. 버츄얼 아이돌 기수는 두 명부터 (졸업해서 혼자 남는 건 괜찮다)
    else if (d.kind === 'vt') { if (ids.length < 2 || ids.length > 6) return { err: '한 기수는 2~6명이에요 (버츄얼 아이돌은 솔로로 데뷔할 수 없어요)' }; }
    else if (ids.length < 1 || ids.length > 9) return { err: '아이돌은 1~9명이에요 (한 명이면 솔로)' };
    // v118 UI D3: 밴드 · 아이돌은 바로 만들지 않고 확인 창(직원 한마디 · 사내 데뷔평가)을 거친다
    // v134: 버츄얼 아이돌 기수도 확인 창을 거친다 (바로 데뷔 · 데뷔조로 묶기 · 다시 고르기). 사내 데뷔평가와 직원 한마디는 아이돌 · 밴드만
    fireEvent(s, 'co_make_ok', { kind: d.kind, name, fandom, ids }); return { log: '' };
  },
});
// ───── 데뷔 전 확인 · 사내 데뷔평가 (v118 UI D3) ─────
// ───── 데뷔조 (v131) ─────
// 데뷔 확인 창에서 '데뷔조로 묶어 둔다'를 고르면 그 멤버끼리 같이 연습하며 합(q.tw, 0~CO_SQ_MAX)을 맞춘다. 종류(아이돌 · 밴드)마다 하나
// 합은 숫자로 보이지 않고 말로만 보인다. 데뷔하면 그룹이 그 합을 안고 시작한다 (g.tw0 → 그룹 실력 최대 +10%)
const CO_SQ_MAX = 40;
function coSquad(t, kind) { return (t.squads || []).find(q => q.kind === kind) || null; }
function coSquadTw(t, kind, ids) { const q = coSquad(t, kind); if (!q || !ids.length) return 0; return (q.tw || 0) * ids.filter(id => q.ids.includes(id)).length / ids.length; }
function coTwWord(v) { return v >= 30 ? '합이 잘 맞는다' : v >= 14 ? '손발이 맞아 간다' : '아직 서로 어색하다'; }
function coSquadSet(s, d) { const t = coT(s); t.squads = (t.squads || []).filter(q => q.kind !== d.kind); const old = coSquadTw(t, d.kind, d.ids); t.squads.push({ kind: d.kind, name: d.name, fandom: d.fandom || '', ids: d.ids.slice(), t0: s.t, tw: old }); }
function coSquadSame(t, d) { const q = coSquad(t, d.kind); return !!q && q.ids.length === d.ids.length && d.ids.every(id => q.ids.includes(id)); }
// 데뷔조의 합이 가장 높은 단계('합이 잘 맞는다')가 됐다 (v133): 창으로 알린다
E({
  id: 'co_sq_ready', cat: '데뷔조', title: '데뷔조의 합이 맞기 시작했다', tag: 'career', keepPop: true, noToast: true,
  cond: s => coOn(s),
  init(s, d) { if (!coSquad(coT(s), d.kind)) d.skip = true; },
  text: (s, d) => { const q = coSquad(coT(s), d.kind); return `${coKindN(q.kind)} 데뷔조 「${q.name}」(${coP(s, q.ids).map(x => x.name).join(', ')})가 같이 연습한 지 ${s.t - q.t0}개월이 됐다.\n\n${evG('이제 합이 잘 맞는다.')} 무대에 세워 볼 만해졌다.`; },
  ch: (s, d) => [
    { t: '데뷔시키러 간다', f: s => { const q = coSquad(coT(s), d.kind); if (q && !coMakeWhy(s, q.kind)) fireEvent(s, 'co_make_ok', { kind: q.kind, name: q.name, fandom: q.fandom, ids: q.ids.slice() }); return q ? `데뷔조 「${q.name}」의 합이 잘 맞기 시작했다.` : ''; } },
    { t: '조금 더 지켜본다', no: 1, f: s => { const q = coSquad(coT(s), d.kind); return q ? `데뷔조 「${q.name}」의 합이 잘 맞기 시작했다. 조금 더 지켜보기로 했다.` : ''; } },
  ],
});
// 고른 멤버로 꾸린 그룹의 실력 (만들기 전이라 임시 그룹으로 잰다). 데뷔조로 맞춘 합도 들어간다
function coTryPower(s, kind, ids) { return coPower(s, { kind, solo: coSoloD({ kind, ids }) ? 1 : 0, members: ids, pos: kind === 'band' ? {} : assignIdolPos(s, ids), tw0: coSquadTw(coT(s), kind, ids) }); }
// 개별 평가 (v131): 사내 데뷔평가에서 한 명 한 명이 어땠는지 말로만. 요즘 신인 실력대와 견준다
function coEvalEach(s, kind, ids) {
  // 좋은 평은 초록, 나쁜 평은 빨강, 애매한 평은 검정 (v132)
  const bar = coRookieBar(s, kind), w = (n, v, c) => v >= c + 8 ? evG(`${n} 눈에 띈다`) : v >= c - 5 ? `${n} 무난하다` : evB(`${n} 아직 부족하다`);
  return ids.map(id => s.people[id]).filter(Boolean).map(x => {
    const ks = kind === 'band' ? [x.co.part].concat(x.co.part !== 'vocal' && has(x, 'vocal') ? ['vocal'] : []) : ['vocal', 'dance', 'rap'].filter(k => has(x, k));
    const L = ks.map(k => w(SKILLS[k].n, lv(x, k), k === 'rap' ? bar - 5 : k === 'dance' ? bar - 3 : bar));
    if (kind !== 'band') { const lk = `외모 ${talentWord(x.tal.looks)}`; L.push(x.tal.looks >= 70 ? evG(lk) : x.tal.looks < 30 ? evB(lk) : lk); }
    if (x.tal.star >= 68) L.push(evG('무대 체질이다')); else if (x.tal.star < 35) L.push(evB('무대에서 잘 안 보인다'));
    return [`${x.name}${x.co.part ? ` (${partN(x.co.part)})` : ''}`, L.join(' · ')];
  });
}
// 요즘 데뷔하는 신인들 실력대: 해마다 조금씩 다르다 (숫자는 어디에도 보이지 않는다)
function coRookieBar(s, kind) { return (kind === 'band' ? 46 : 44) + hashN('rookie' + calY(s)) % 9 - 4; }
// 한마디 할 사람: 트레이너 · A&R 팀장 중 보는 눈이 가장 좋은 사람, 없으면 나 ('내 눈엔…')
// 보는 눈이 나쁠수록 틀린다. 같은 멤버 · 같은 달이면 같은 말을 한다
function coJudge(s, kind, ids) {
  const ks = kind === 'band' ? BAND_NEED : ['vocal', 'rap', 'dance'], my = lv(me(s), 'scout');
  let who = null, eye = -1;
  for (const x of coStaff(s, null, coFOfKind(kind))) {
    if (x.co.hdv || milOn(s, x.id, x)) continue; // v394: 본부장은 하던 일을 하지 않는다 · v461: 휴직한 사람도
    const v = x.co.job === 'trainer' ? teachLv(x, x.co.k) * (ks.includes(x.co.k) ? 1 : 0.6) : x.co.job === 'anr' ? Math.max(lv(x, 'scout'), lv(x, 'compose') * 0.7) : -1;
    if (v > eye) { who = x; eye = v; }
  }
  eye = Math.max(eye, my);
  const w = 3 + 15 * (1 - U.clamp(eye, 0, 100) / 100), r = hashN(ids.slice().sort().join() + s.t) % 1001 / 500 - 1;
  const est = coTryPower(s, kind, ids) + r * w, bar = coRookieBar(s, kind);
  const k = est < bar - 5 ? 0 : est < bar + 7 ? 1 : 2;
  const col = x => k === 0 ? evB(x) : k === 2 ? evG(x) : x;
  if (!who) return `내 눈엔… ${col(['아직 무대에 세우기엔 이르다.', '무대에 설 만은 하다.', '당장 내보내도 되겠다.'][k])}`;
  return `${coStaffN(who)} ${who.name}: ${col(`"${['아직 무대에 세우기엔 일러요.', '무대에 설 만은 해요.', '당장 내보내도 되겠어요.'][k]}"`)}`;
}
function coStaffN(x) { return x.co.hdv ? '본부장' : x.co.job === 'trainer' ? trFieldN(x.co.k) : CO_JOBS[x.co.job]; }
const CO_EVAL_COST = [0, 500e4, 1000e4, 2000e4];
function coEvalCost(t) { return CO_EVAL_COST[coTier(t, 'music')]; }
function coEvalWhy(s, kind) {
  const t = coT(s), L = coTrainees(s, kind);
  if (kind === 'band' ? coBandMissing(L.map(x => x.id), s).length : L.length < 1) return kind === 'band' ? '보컬·기타·베이스·드럼 연습생이 모두 있어야 한다' : '아이돌 연습생이 있어야 한다';
  if (coM(t, 'music') < coEvalCost(t)) return `자본금이 모자란다 (${fmtWon(coEvalCost(t))})`;
  return '';
}
// 테스트 무대 반응 (C1 곡 결과 카드와 같은 틀): 가장 좋은 점 · 가장 아쉬운 점 · 그 밖의 하나
const EVAL_RX = {
  vocal: { g: ['메인보컬 목소리가 시원하게 뻗는다', '노래가 귀에 쏙 들어온다'], b: ['라이브가 아직 불안하다', '고음에서 자꾸 흔들린다'] },
  bvocal: { g: ['보컬이 시원하게 뻗는다', '노래가 귀에 쏙 들어온다'], b: ['보컬이 연주에 묻힌다', '고음에서 자꾸 흔들린다'] },
  rap: { g: ['랩이 귀에 꽂힌다'], b: ['랩이 박자를 못 탄다'] },
  dance: { g: ['칼군무가 딱딱 맞는다', '춤선이 시원하다'], b: ['동선이 자꾸 엉킨다', '춤이 아직 따로 논다'] },
  variety: { g: ['멘트 치는 게 자연스럽다'], b: ['멘트할 때 얼어 있다'] },
  looks: { g: ['무대에 서니 얼굴이 산다', '비주얼 멤버한테 눈이 간다'], b: ['눈에 확 들어오는 멤버가 없다'] },
  star: { g: ['눈을 뗄 수 없는 멤버가 있다'], b: ['무대에서 존재감이 약하다'] },
  guitar: { g: ['기타 솔로에서 환호가 터졌다'], b: ['기타 톤이 아직 거칠다'] },
  bass: { g: ['베이스가 바닥을 단단히 받친다'], b: ['베이스가 자꾸 박자를 놓친다'] },
  drum: { g: ['드럼이 무대를 끌고 간다'], b: ['드럼 템포가 흔들린다'] },
};
function coEvalF(s, kind, ids) {
  const P = ids.map(id => s.people[id]).filter(Boolean), bar = coRookieBar(s, kind), mx = f => Math.max(...P.map(f)), avg = f => P.reduce((a, x) => a + f(x), 0) / P.length;
  const z = (v, c = bar, sd = 14) => (v - c) / sd, F = [];
  const add = (k, v) => { const R = EVAL_RX[k] || { g: [`${partN(k)} 소리가 살아 있다`], b: [`${partN(k)} 소리가 잘 안 들린다`] }; F.push({ z: v, g: R.g, b: R.b }); };
  if (kind === 'band') {
    for (const k of [...new Set(P.map(x => x.co.part))]) { const Q = P.filter(x => x.co.part === k); add(k === 'vocal' ? 'bvocal' : k, z(Q.reduce((a, x) => a + lv(x, k), 0) / Q.length)); }
  } else {
    add('vocal', z(mx(x => lv(x, 'vocal'))));
    if (P.some(x => lv(x, 'rap') >= 5)) add('rap', z(mx(x => lv(x, 'rap')), bar - 5));
    add('dance', z(avg(x => lv(x, 'dance')), bar - 3));
    add('variety', z(avg(x => lv(x, 'variety')), bar - 35));
  }
  add('looks', z(mx(x => x.tal.looks), 74, 12));
  add('star', z(avg(x => x.tal.star), 52, 12));
  return F;
}
function coEvalCard(s, kind, ids) {
  const sc = coTryPower(s, kind, ids) + U.normal(0, 3) - coRookieBar(s, kind);
  const top = sc >= 8 ? '객석이 떠나갈 듯했다.' : sc >= -4 ? '반응이 좋았다.' : '반응이 미지근했다.';
  return { t: '사내 데뷔평가', by: `${coKindN(kind)} 연습생 ${ids.length}명`, top, tp: sc >= 8 ? 1 : sc >= -4 ? 0 : -1, lh: '객석 반응', lines: songReact(coEvalF(s, kind, ids)), fans: [] };
}
// 데뷔 확인 창: 멤버 · 직원 한마디 → 데뷔시킨다 / 사내 데뷔평가부터 / 다시 고른다 / 나중에
// 사내 데뷔평가를 거쳐 온 창(evalDone)이면 고른 결과 앞에 평가 반응을 붙여 기록한다 (중간에 결과 창이 한 번 더 뜨지 않게)
function coMakeOkCh(s, d, evalDone) {
  const t = coT(s), cost = coEvalCost(t), pre = evalDone && d.card ? `사내 데뷔평가(${fmtWon(d.cost || 0)})에서 ${d.card.top} ` : '';
  // 이대로 데뷔: 그룹 · 기수 이름과 멤버 예명을 정하는 창으로 (v163)
  // v241: 그룹 전체가 함께 들어갈 방이 없으면 데뷔시키지 못한다 (데뷔조로 묶어 두는 건 된다)
  const ml = d.ids.map(id => s.people[id]).filter(x => x && milOn(s, x.id, x)), fit = ml.length ? `${ml.map(x => x.name).join(' · ')} ${MIL.j}` : coGrpFitWhy(s, t, d.kind, d.ids); // v461
  const L = [{ t: '이대로 데뷔시킨다', h: fit || '그룹 이름과 멤버 예명을 정한다', ok: () => !fit, f: s => { const ok = d.ids.every(id => s.people[id] && s.people[id].co && s.people[id].co.role === 'tr'); if (!ok) return pre + '그사이 멤버가 바뀌어 데뷔를 미뤘다.'; fireEvent(s, 'co_make_names', { kind: d.kind, name: d.name, fandom: d.fandom, ids: d.ids.slice(), pre }); return ''; } }];
  if (!evalDone && d.kind !== 'vt') L.push({ t: '사내 데뷔평가부터 해 본다', h: `비용 ${fmtWon(cost)} (자본금) · 테스트 무대로 반응을 본다`, ok: s => coM(coT(s), 'music') >= cost, f: s => { coOut(coT(s), cost, '사내 데뷔평가', 'music'); fireEvent(s, 'co_eval_res', Object.assign({}, d, { back: 1, cost })); return ''; } });
  // 데뷔조 (v131): 바로 데뷔시키지 않고 이 멤버끼리 같이 연습시킨다
  // v199: 솔로(한 명)는 데뷔조로 묶지 않는다 (데뷔조는 두 명부터)
  if (!coSquadSame(t, d) && d.ids.length >= 2) L.push({ t: '데뷔조로 묶어 두고 합을 맞추게 한다', h: `이 멤버끼리 같이 연습한다 · 준비되면 연습생 탭에서 데뷔시킨다${coSquad(t, d.kind) ? ' · 지금 데뷔조는 이 멤버로 바뀐다' : ''}`, f: s => { coSquadSet(s, d); return pre + `${d.ids.length}명을 ${coKindN(d.kind)} 데뷔조 「${d.name}」${josa(d.name, '으로').slice(d.name.length)} 묶었다. 이제 같이 연습하며 합을 맞춘다.`; } });
  L.push({ t: '멤버를 다시 고른다', f: s => { fireEvent(s, 'co_make', { kind: d.kind, name: d.name, fandom: d.fandom, ids: d.ids }); return ''; } });
  L.push({ t: '아직 이르다', f: () => pre + `${coKindN(d.kind)} 데뷔를 미뤘다.` });
  return L;
}
// 데뷔 이름 정하기 (v163): 내가 데뷔시키는 그룹 · 밴드 · 기수는 이름과 멤버 예명을 내가 정한다
// 본명이 같은 멤버는 괜찮지만, 같은 그룹 안에서 예명은 겹치면 안 된다. 버츄얼 아이돌은 예명이 곧 방송 이름(RP 이름)
function coSN(x) { return x.co && x.co.sn ? x.co.sn : callName(x.name); }
function coSNLabel(x) { return x.co && x.co.sn && x.co.sn !== x.name && x.co.sn !== callName(x.name) ? `${x.co.sn}(${x.name})` : x.name; }
E({
  id: 'co_make_names', cat: '그룹 만들기', tag: 'career',
  title: (s, d) => `${coKindN(d.kind)} 이름 정하기`,
  cond: s => coOn(s),
  // 처음 칸에 넣어 두는 이름: 버츄얼 아이돌은 새 방송 이름, 그 밖에는 본명 (겹치면 성까지, 그래도 겹치면 숫자)
  init(s, d) { if (d.sn) return; const used = new Set(); d.sn = {}; for (const id of d.ids) { const x = s.people[id]; if (!x) continue; let n = d.kind === 'vt' ? vtRpName(x.g) : callName(x.name); if (used.has(n)) n = x.name; for (let i = 2; used.has(n); i++) n = `${callName(x.name)}${i}`; used.add(n); d.sn[id] = n; } },
  // v199: 아이돌 솔로(한 명)는 활동 이름 하나만 정한다 (그 이름이 곧 예명)
  text: (s, d) => coSoloD(d) ? '솔로로 데뷔할 활동 이름과 팬덤 이름을 정하자.' : `데뷔할 ${d.kind === 'vt' ? '기수' : d.kind === 'band' ? '밴드' : '그룹'} 이름과 멤버 ${d.kind === 'vt' ? '방송 이름' : '예명'}을 정하자. 같은 ${d.kind === 'vt' ? '기수' : '그룹'} 안에서 ${d.kind === 'vt' ? '방송 이름' : '예명'}은 겹치면 안 된다.`,
  form: (s, d) => [{ k: 'name', label: coSoloD(d) ? '활동 이름 (솔로)' : d.kind === 'band' ? '밴드 이름' : d.kind === 'vt' ? '기수 이름' : '그룹 이름', value: coSoloD(d) && d.sn ? d.sn[d.ids[0]] || d.name : d.name, max: 16 }].concat(d.kind === 'band' ? [] : [{ k: 'fandom', label: '팬덤 이름', value: d.fandom, max: 12 }],
    coSoloD(d) ? [] : d.ids.map(id => s.people[id]).filter(Boolean).map(x => ({ k: 'sn_' + x.id, label: `${x.name} (${gNn(x)} · ${pAge(s, x)}세) ${d.kind === 'vt' ? '방송 이름' : '예명'}`, value: d.sn[x.id] || '', max: 10 }))),
  cancel: () => '데뷔를 미뤘다.',
  submit(s, d, v) {
    const name = (v.name || '').trim(), fandom = (v.fandom || '').trim(), P = d.ids.map(id => s.people[id]).filter(Boolean);
    if (!name) return { err: '이름을 적어 주세요' };
    if (d.kind !== 'band' && !fandom) return { err: '팬덤 이름을 적어 주세요' };
    const SN = coSoloD(d) ? [name.slice(0, 10)] : P.map(x => (v['sn_' + x.id] || '').trim());
    if (SN.some(x => !x)) return { err: `${d.kind === 'vt' ? '방송 이름' : '예명'}을 모두 적어 주세요` };
    const dup = SN.find((x, i) => SN.indexOf(x) !== i);
    if (dup) return { err: `'${dup}' ${d.kind === 'vt' ? '방송 이름' : '예명'}이 겹쳐요. 같은 ${d.kind === 'vt' ? '기수' : '그룹'} 안에서는 달라야 해요` };
    if (!P.every(x => x.co && x.co.role === 'tr') || P.length !== d.ids.length) return { log: (d.pre || '') + '그사이 멤버가 바뀌어 데뷔를 미뤘다.' };
    // v241: 그룹 전체가 함께 들어갈 방이 있어야 한다
    { const fw = coGrpFitTry(s, coT(s), d.kind, d.ids); if (fw) return { err: fw }; }
    //   v358: 내 경영 성향 기록 (데뷔한 멤버들이 연습한 달 — 세계 회사의 데뷔까지 최소 달과 견준다)
    if (coFOfKind(d.kind) === 'music') coTdAdd(s, coT(s), 'music', 'dmS', P.reduce((a, x) => a + Math.max(0, s.t - (x.co.since == null ? s.t : x.co.since)), 0) / Math.max(1, P.length), 'dmN');
    const g = coMakeGroup(s, coT(s), d.kind, name, d.ids, fandom);
    P.forEach((x, i) => { x.co.sn = SN[i]; });
    fireEvent(s, d.kind === 'vt' ? 'co_vav' : 'co_sig', { gid: g.id });
    return { log: (d.pre || '') + `${coKindN(d.kind)} 「${name}」의 멤버를 정했다. ${P.map((x, i) => SN[i] === callName(x.name) ? x.name : `${SN[i]}(${x.name})`).join(' · ')}` };
  },
});
function coMakeOkText(s, d) { const t = coT(s), q = coSquad(t, d.kind), tw = coSquadTw(t, d.kind, d.ids); return `「${d.name}」 데뷔 멤버\n${d.ids.map(id => s.people[id]).filter(Boolean).map(x => `· ${x.name} (${pAge(s, x)}세)${x.co.part ? ` ${partN(x.co.part)}` : ''}${d.kind === 'band' ? '' : d.kind === 'vt' ? ` · 목소리 ${talentWord(x.tal.voice)}` : ` · 외모 ${talentWord(x.tal.looks)}`}`).join('\n')}${q && d.ids.some(id => q.ids.includes(id)) ? `\n\n데뷔조로 같이 연습한 지 ${s.t - q.t0}개월 · ${coTwWord(tw)}` : ''}`; }
E({
  id: 'co_make_ok', cat: '그룹 만들기', tag: 'career',
  title: (s, d) => `${coKindN(d.kind)} 데뷔 확인`,
  cond: s => coOn(s),
  text: (s, d) => coMakeOkText(s, d) + (d.kind === 'vt' ? '' : `\n\n${coJudge(s, d.kind, d.ids)}`),
  ch: (s, d) => coMakeOkCh(s, d, false),
});
// 연습생 탭의 '사내 데뷔평가': 무대에 세울 연습생을 고른다 (처음엔 밴드는 파트마다 가장 잘하는 사람, 아이돌은 9명까지 모두 체크)
E({
  id: 'co_eval', cat: '사내 데뷔평가', tag: 'career',
  tbl: (s, d) => coPplTbl(s, coTrainees(s, d.kind), d.kind, true, d.on || []),
  title: (s, d) => `${coKindN(d.kind)} 사내 데뷔평가`,
  cond: s => coOn(s),
  init(s, d) {
    const L = coTrainees(s, d.kind);
    d.on = d.kind === 'band' ? BAND_NEED.map(k => L.filter(x => x.co.part === k).sort((a, b) => lv(b, k) - lv(a, k))[0]).filter(Boolean).map(x => x.id) : L.slice().sort((a, b) => tqN(b.co.ep) - tqN(a.co.ep)).slice(0, 9).map(x => x.id); // v403: 월말평가를 많이 통과한 사람부터
  },
  text: (s, d) => `테스트 무대에 세울 연습생을 체크하자. 비용 ${fmtWon(coEvalCost(coT(s)))} (자본금 ${fmtWon(coM(coT(s), 'music'))})`,
  form: (s, d) => coTrainees(s, d.kind).map(x => ({ k: x.id, type: 'check', on: d.on.includes(x.id), label: coCandLabel(s, x), sub: `${coMemberSub(s, x)} · 연습 ${s.t - x.co.since}개월` })),
  cancel: () => '',
  submit(s, d, v) {
    const t = coT(s), ids = coTrainees(s, d.kind).map(x => x.id).filter(id => v[id] && v[id] !== 'false'), cost = coEvalCost(t);
    if (d.kind === 'band') { if (ids.length < 4 || ids.length > 6) return { err: '밴드는 4~6명이에요' }; const miss = coBandMissing(ids, s); if (miss.length) return { err: `${miss.map(partN).join('·')} 파트가 없어요` }; }
    else if (ids.length < 1 || ids.length > 9) return { err: '아이돌은 1~9명이에요 (한 명이면 솔로)' };
    if (coM(t, 'music') < cost) return { err: `자본금이 모자라요 (지금 ${fmtWon(coM(t, 'music'))})` };
    coOut(t, cost, '사내 데뷔평가', 'music');
    fireEvent(s, 'co_eval_res', { kind: d.kind, ids, cost });
    return { log: '' };
  },
});
E({
  id: 'co_eval_res', cat: '사내 데뷔평가', tag: 'career', keepPop: s => true,
  title: (s, d) => `${coKindN(d.kind)} 사내 데뷔평가 결과`,
  cond: s => coOn(s),
  init(s, d) { d.card = coEvalCard(s, d.kind, d.ids); d.each = coEvalEach(s, d.kind, d.ids); },
  // 개별 평가 (v131): 작은 버튼을 누르면 한 명 한 명이 어땠는지 작은 창으로
  html: (s, d) => songCardHTML(d.card) + (d.each && typeof popBtnHTML === 'function' ? popBtnHTML('👤 개별 평가', `<div class="bill"><div class="bill-h">👤 개별 평가</div><div class="ev-each">${d.each.map(([n, x]) => `<div><b>${U.esc(n)}</b><span>${typeof evCol === 'function' ? evCol(U.esc(x)) : U.esc(evPlain(x))}</span></div>`).join('')}</div></div>`) : ''),
  text: (s, d) => `${d.card.top} ${d.card.lines.map(evPlain).join(' ')}`,
  ch: (s, d) => d.back ? coMakeOkCh(s, d, true) : [{ t: '확인', f: () => `사내 데뷔평가(${fmtWon(d.cost || 0)})에서 ${d.card.top} ${d.card.lines.map(evPlain).join(' ')}` }],
});
function coMakeGroup(s, t, kind, name, ids, fandom) {
  const P = ids.map(id => s.people[id]); for (const x of P) tqClr(x.co); // v403
  const star = P.reduce((a, x) => a + x.tal.star, 0) / P.length;
  const g = { id: 'g' + U.uid(), kind, name, fandom: fandom || U.pick(FANDOM_NAMES), members: ids.slice(), pos: kind === 'band' ? Object.fromEntries(P.map(x => [x.id, partN(x.co.part)])) : kind === 'vt' ? {} : assignIdolPos(s, ids), sig: null, star: Math.round(U.clamp(star + U.normal(0, 6), 10, 98)), f: { kr: 0, jp: 0, us: 0 }, t0: s.t, months: 0, debuted: false, cut: kind === 'vt' ? coVCut(t) : CO_CUT, cEnd: CO_TERM, debt: P.reduce((a, x) => a + (x.co.cost || 0), 0), paid: 0, cbCount: 0, promo: 0, nextCb: kind === 'vt' ? 99 : 0, cbQ: false, mo: U.normal(0, 4), flops: 0, yearBest: 0, best: 0, peakF: 0, disc: [], aw: [] };
  if (kind === 'vt') { (t.gen = t.gen || {}).vidol = coNextGen(t); g.gen = t.gen.vidol; }
  // 데뷔조로 맞춘 합을 안고 시작한다. 데뷔조 멤버가 데뷔했으니 데뷔조는 푼다 (v131, v134부터 버츄얼 아이돌 기수도)
  { g.tw0 = Math.round(coSquadTw(t, kind, ids)); const q = coSquad(t, kind); if (q && ids.some(id => q.ids.includes(id))) t.squads = t.squads.filter(x => x !== q); }
  if (coSoloD({ kind, ids })) { g.solo = 1; g.lbType = 'idol'; } // v502: 혼자 데뷔하면 솔로 가수
  for (const x of P) { x.co.role = 'art'; x.co.gid = g.id; x.job = g.solo ? '솔로 가수' : kind === 'band' ? '밴드 멤버' : kind === 'vt' ? '버츄얼 아이돌' : '아이돌'; }
  t.tr = t.tr.filter(id => !ids.includes(id));
  t.groups.push(g);
  coGrpSeat(s, t, g); // v241: 그룹은 통째로 한 방에 (만들기 전에 coGrpFitTry로 들어갈 방이 있는지 본다)
  (s.usedNames = s.usedNames || []).push(name);
  return g;
}
// ───── 프로젝트 그룹 (v156) ─────
// 데뷔한 아이돌 그룹이 둘 이상이면 여러 그룹에서 멤버를 뽑아 프로젝트 그룹을 만든다 (한 번에 하나, 한 해에 한 번)
// 앨범 한 장(같은 두 창. 전담 프로듀서도 붙일 수 있다) → 활동 두 달 → 흩어진다. 그동안 멤버를 보낸 그룹의 컴백은 기다린다
// 시작 팬은 멤버들의 원래 그룹 팬에서 모이고(보낸 멤버 비율의 35%), 끝나면 늘어난 팬의 절반이 원래 그룹들로 간다
const CO_PROJ_CD = 12;
function coProj(t) { return t.groups.find(g => g.proj) || null; }
function coProjSrc(t) { return t.groups.filter(g => !g.proj && g.kind === 'idol' && g.debuted && g.mz == null); }
function coProjOf(t, x) { return t.groups.find(g => !g.proj && g.members.includes(x.id)) || null; }
function coProjWhy(s, t) {
  if (!t.f.music) return '기획사가 있어야 한다';
  const P = coProj(t);
  if (P) return `프로젝트 그룹 「${P.name}」이 활동 중이다`;
  if (hasQ(s, 'co_proj')) return '만드는 중';
  if (coProjSrc(t).length < 2) return '활동 중인 아이돌 그룹이 둘 이상 있어야 한다'; // v462: 군 복무로 쉬는 그룹은 뺀다
  if (t.projT != null && t.projT > s.t - CO_PROJ_CD) return `${t.projT + CO_PROJ_CD - s.t}개월 뒤에 다시 만들 수 있다`;
  return '';
}
// 멤버를 보낸 그룹: 프로젝트가 끝날 때까지 컴백을 기다린다
function coProjHas(t, g) { return !g.proj && t.groups.some(p => p.proj && p.members.some(id => g.members.includes(id))); }
// v261: 레이블 음악가는 '그룹 팬 · 회사 · 컴백' 대신 '팬 · 레이블 · 새 앨범'으로 부른다
function coGW(g) { return g && g.lf ? { fan: '팬', co: '레이블', cb: '새', debt: '계약금·제작' } : { fan: g && g.solo ? '팬' : '그룹 팬', co: '회사', cb: '컴백', debt: '연습생·제작' }; }
function coAlbWord(g, debut) { return g && g.proj ? '프로젝트 앨범' : debut ? '데뷔 앨범' : g && g.lf && !(g.disc || []).length ? '첫 앨범' : '다음 앨범'; }
// v270: 앨범 앞에 붙는 말 — 프로젝트 · 데뷔 · 컴백. 레이블 음악가는 우리 레이블에서 처음 내는 앨범이면 '첫', 그 뒤로 '새' (예전엔 첫 앨범도 '컴백'이었다)
//   n: 이번 앨범이 이미 g.disc에 들어 있으면 1 (발매 뒤 결과 창 · 장부에서 부를 때)
function coAlbKind(g, debut, n) { return g && g.proj ? '프로젝트' : debut || g && g.wdb ? '데뷔' : g && g.lf ? ((g.disc || []).length <= (n || 0) ? '첫' : '새') : '컴백'; }
function coProjMake(s, t, name, ids) {
  const P = ids.map(id => s.people[id]), from = {};
  for (const x of P) { const o = coProjOf(t, x); if (o) from[x.id] = o.id; }
  const src = [...new Set(Object.values(from))].map(id => coGroup(s, id)).filter(Boolean);
  const f0 = { kr: 0, jp: 0, us: 0 };
  for (const o of src) { const k = ids.filter(id => from[id] === o.id).length / Math.max(1, o.members.length); MK.forEach(m => { f0[m] += Math.round(o.f[m] * k * 0.35); }); }
  const star = P.reduce((a, x) => a + x.tal.star, 0) / P.length;
  const g = { id: 'g' + U.uid(), kind: 'idol', name, fandom: '', members: ids.slice(), pos: assignIdolPos(s, ids), sig: U.pick(src.map(o => o.sig).filter(Boolean)) || s.trend, star: Math.round(U.clamp(star + U.normal(0, 4), 10, 98)), f: Object.assign({}, f0), t0: s.t, months: 0, debuted: false, cut: CO_CUT, cEnd: 9999, debt: 0, paid: 0, cbCount: 0, promo: 0, nextCb: 1, cbQ: false, mo: U.normal(0, 4), flops: 0, yearBest: 0, best: 0, peakF: 0, disc: [], aw: [], tw0: 0, paidOnce: true, proj: { from, src: src.map(o => o.id), f0: Object.assign({}, f0) } };
  t.groups.push(g); t.projT = s.t;
  (s.usedNames = s.usedNames || []).push(name);
  return g;
}
// 흩어질 때: 늘어난 팬의 절반을 멤버를 보낸 그룹들에 나눠 준다
function coProjEnd(s, t, g, why, quiet) {
  const pj = g.proj, n = Math.max(1, Object.keys(pj.from).length), lines = [];
  const grow = {}; MK.forEach(m => { grow[m] = Math.max(0, g.f[m] - pj.f0[m]); });
  for (const id of pj.src) {
    const o = coGroup(s, id); if (!o) continue;
    const k = Object.values(pj.from).filter(x => x === id).length / n; let tot = 0;
    MK.forEach(m => { const v = Math.round(grow[m] * k * 0.5); o.f[m] = U.clamp(o.f[m] + v, 0, FANCAP[m]); tot += v; });
    if (tot > 0) lines.push(`「${o.name}」 팬 ${sgnFans(tot)}`);
  }
  t.groups = t.groups.filter(y => y !== g);
  if (g.debuted) t.past.push({ name: g.name, kind: 'idol', y0: g.debutY || calY(s), y1: calY(s), best: Math.round(g.best), peakF: g.peakF, why: why || '프로젝트 활동 끝', proj: 1, disc: g.disc || [] }); // v372: 앨범 기록도 남긴다 (켄고 검수)
  const msg = `프로젝트 그룹 「${g.name}」 ${g.debuted ? '활동을 마쳤다' : '계획을 접었다'}. 멤버들은 원래 그룹으로 돌아갔다.${lines.length ? ` (${lines.join(' · ')})` : ''}`;
  if (!quiet) addLog(s, msg, 'career');
  return msg;
}
E({
  id: 'co_proj', cat: '프로젝트 그룹', title: '프로젝트 그룹 만들기', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { if (coProjWhy(s, coT(s)) && !d.name) { d.skip = true; return; } if (!d.name) d.name = newGroupName(s, 0); },
  text: (s, d) => '여러 그룹에서 멤버를 뽑아 프로젝트 그룹을 만든다 (2~9명, 두 그룹 이상에서). 앨범 한 장을 내고 두 달 활동한 뒤 흩어진다.\n\n시작 팬은 멤버들의 원래 그룹 팬에서 모이고, 잘되면 늘어난 팬 일부가 원래 그룹으로 간다. 그동안 멤버를 보낸 그룹의 컴백은 기다린다.\n\n다음 달부터 기획 회의가 열린다 (그 달에 다른 팀이 먼저 시작했으면 한 달 밀린다). 그 전에 그룹 탭에서 전담 프로듀서를 붙이면 그 사람이 맡는다.',
  form: (s, d) => [{ k: 'name', label: '프로젝트 그룹 이름', value: d.name, max: 16 }].concat(coProjSrc(coT(s)).flatMap(g => coPA(s, g)).map(x => ({ k: x.id, type: 'check', label: x.name }))),
  tbl: (s, d) => {
    const t = coT(s), P = coProjSrc(t).flatMap(g => coPA(s, g)) /* v462: 쉬는 · 복무 중인 멤버는 빼고 */, T = coPplTbl(s, P, 'idol', true, []);
    T.cols.splice(3, 0, ['gr', '그룹']); T.ckN = '뽑기'; T.cnt = { n: '뽑은 멤버', min: 2, max: 9 };
    for (const r of T.rows) { const o = coProjOf(t, s.people[r.k]); r.cells.gr = [o ? o.name : '', o ? `「${o.name}」 ${(o.pos[r.k] || '').split(' · ')[0]}` : '-']; }
    return T;
  },
  sum: (s, d, v) => { const t = coT(s), ids = coProjSrc(t).flatMap(g => coPA(s, g)).map(x => x.id).filter(id => albOn(v, id)), gs = new Set(ids.map(id => (coProjOf(t, s.people[id]) || {}).id)); return `${ids.length}명 · ${gs.size}개 그룹에서`; },
  cancel: () => '',
  submit(s, d, v) {
    const t = coT(s), name = (v.name || '').trim(), ids = coProjSrc(t).flatMap(g => coPA(s, g)).map(x => x.id).filter(id => albOn(v, id));
    if (!name) return { err: '이름을 적어 주세요' };
    if (ids.length < 2 || ids.length > 9) return { err: '프로젝트 그룹은 2~9명이에요' };
    if (new Set(ids.map(id => (coProjOf(t, s.people[id]) || {}).id)).size < 2) return { err: '두 그룹 이상에서 뽑아 주세요' };
    { const SN = ids.map(id => coSN(s.people[id])), dup = SN.find((x, i) => SN.indexOf(x) !== i); if (dup) return { err: `예명 '${dup}'인 멤버가 둘이에요. 한 그룹에는 예명이 겹치면 안 돼요` }; }
    const g = coProjMake(s, t, name, ids);
    return { log: `프로젝트 그룹 「${g.name}」을 만들었다. ${coP(s, g.members).map(x => `${x.name}(「${(coProjOf(t, x) || {}).name || ''}」)`).join(' · ')}. 다음 달에 기획 회의를 연다.` };
  },
});
E({
  // v165: d.change면 그룹 탭에서 바꾸는 것 (앨범 회의를 새로 열지 않고, 그대로 두는 선택지가 있다)
  id: 'co_sig', cat: '그룹 만들기', title: (s, d) => d && d.change ? '대표 컨셉 바꾸기' : '대표 컨셉 정하기', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { if (!coGroup(s, d.gid)) d.skip = true; },
  wide: true,
  // v133: 멤버마다 컨셉을 정할 때 보는 것을 모두 표로 (특기 · 외모 · 스타성 · 컨셉마다 보는 재능). 선택지에는 그 컨셉이 무엇을 보는지와 어울리는 정도
  html: (s, d) => {
    const g = coGroup(s, d.gid), P = coP(s, g.members), band = g.kind === 'band', v = coViewer(s, 'cast', null, coGF(g));
    const ks = band ? [...new Set(P.map(x => x.co.part).concat(['vocal', 'rap']))] : ['vocal', 'rap', 'dance', 'variety'], TL = ['express', 'athletic', 'voice', 'aesth', 'verbal'];
    const th = ['이름', '나이', band ? '파트' : '포지션'].concat(ks.map(k => SKILLS[k].n), ['외모', '스타성'], TL.map(k => TALENT_BY[k].n));
    const row = x => [x.name, `${pAge(s, x)}세`, g.pos[x.id] || '-'].concat(ks.map(k => has(x, k) ? String(lvi(x, k)) : '-'), [talentWord(x.tal.looks), grade5(v, x.tal.star, 'pot')], TL.map(k => talentWord(x.tal[k])));
    return `<div class="m-text">${rich(`「${g.name}」의 대표 컨셉을 ${d.change ? `바꾸자. 지금 대표 컨셉은 '${g.sig}'. 바꾸면 다음 앨범부터 새 컨셉이 '이 그룹다운 컨셉'이 된다` : '정하자'}. 요즘 유행은 ${qIda(s.trend)}. 멤버 평균 나이 ${Math.round(pplAge(s, P) * 10) / 10}세.`)}</div><div class="tbl-wrap"><table class="ev-tbl"><thead><tr>${th.map(x => `<th>${U.esc(x)}</th>`).join('')}</tr></thead><tbody>${P.map(x => `<tr>${row(x).map(c => `<td>${U.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  },
  text: (s, d) => { const g = coGroup(s, d.gid); return `「${g.name}」 멤버\n${coP(s, g.members).map(x => `· ${x.name} (${pAge(s, x)}세) ${g.pos[x.id]}`).join('\n')}\n\n그룹의 대표 컨셉을 정하자. 요즘 유행은 ${qIda(s.trend)}.`; },
  ch: (s, d) => { const g = coGroup(s, d.gid), P = coP(s, g.members); const see = c => { const F = CONCEPT_FIT[c], R = cFit(s, c, P, 0); const what = F === 'young' ? '어린 나이' : F === 'rap' ? '랩 실력' : F.map(k => TALENT_BY[k].n).join(' · '); const fit = F === 'rap' ? (R.rap >= 30 ? '잘 어울린다' : R.rap >= 15 ? '무난하다' : '안 어울린다') : R.b >= 1 ? '잘 어울린다' : R.b <= -1 ? '안 어울린다' : '무난하다'; return fit; }; const L = TRENDS.filter(c => cAgeOK(s, P, c, 1) && !(d.change && c === g.sig)).map(c => ({ t: c, tr: c === s.trend, h: see(c), f: s => { const old = g.sig; g.sig = c; let more = ''; if (!d.change) { const tt = coT(s), o = coCbSlot(s, tt, g); if (o) more = ` 이번 달에는 「${o.name}」 준비를 시작해서, 데뷔 준비는 다음 달부터 ${coCbManual(s, tt, g) ? '그룹 창에서 시작할 수 있다' : '시작한다'}.`; else if (!coCbBusy(s, g)) coCbStart(s, g, false); } return d.change ? `「${g.name}」의 대표 컨셉을 '${old}'에서 '${c}'${josa(c, '으로').slice(c.length)} 바꿨다.` : `「${g.name}」의 대표 컨셉을 '${c}'${josa(c, '으로').slice(c.length)} 정했다.${more}`; } })); return d.change ? L.concat([{ t: '그대로 둔다', no: 1, f: () => '' }]) : L; },
});

// ───── 컴백 회의 (v153: 앨범 제작 틀 album.js) ─────
// 대표가 하는 일은 창 두 번이다
// ① 기획 · 데모곡 확보 (co_plan): 컨셉과 곡을 모을 곳을 여러 개 체크한다. 고른 만큼 돈이 든다
// ② 한 달 뒤 선정 (co_pick): A&R 팀장이 추린 다섯 곡에서 실을 세 곡과 타이틀곡을 정한다
// 그 뒤 편곡 · 작사 한 달, 녹음 한 달을 거쳐 앨범이 나온다. A&R 팀장이 없으면 모인 곡을 내가 전부 듣고 고른다
// fromTick: 매달 계산 중(tick)이면 사건을 줄에 세운다 (선택 중에는 바로 띄운다)
// ───── v211: 컴백 · 데뷔는 대표가 직접 시작한다 (주기로 돌지 않는다) · 회사마다 한 달에 한 팀 ─────
//   직접 하는 그룹(전담 프로듀서 없음 · CEO가 맡은 회사 아님 · 프로젝트 그룹 아님): 쉬는 기간(nextCb)이 끝나면 '시작할 수 있다'로 기다린다. 그룹 창 '컴백 준비' · '데뷔 준비' 버튼으로 시작
//   전담 프로듀서가 붙은 그룹 · CEO가 맡은 회사 · 프로젝트 그룹: 예전처럼 쉬는 기간이 끝나면 알아서 시작한다. 그 달에 다른 팀이 이미 시작했으면 다음 달로 밀린다
//   한 달에 한 팀: 회사(F.cbT = 시작한 달, F.cbG = 그 그룹). 회의 창을 그만두면 자리를 돌려준다
function coCbManual(s, t, g) { return !g.proj && g.kind !== 'vt' && !coGProd(s, g) && !coCeo(t, coGF(g)); }
function coCbBusy(s, g) { return !!g.cbQ || g.nextCb >= 90 || g.rel > s.t; }
function coCbSlot(s, t, g) { const F = t.f[coGF(g)]; return F && F.cbT === s.t && F.cbG !== g.id ? coGroup(s, F.cbG) || null : null; }
function coCbSig(s, g) { return !g.sig && hasQ(s, 'co_sig'); } // 대표 컨셉을 정하는 중 (새 그룹)
function coCbWhy(s, t, g) {
  if (g.mz != null) return milRestW(s, g); // v462
  if (coCbBusy(s, g)) return g.debuted ? '앨범을 준비하고 있다' : '데뷔를 준비하고 있다';
  if (coCbSig(s, g)) return '대표 컨셉을 먼저 정한다';
  if (coProjHas(t, g)) return '멤버가 프로젝트 그룹으로 활동하고 있다';
  if (g.nextCb > 0) return `쉬는 중 · ${g.nextCb}개월 뒤부터`;
  const o = coCbSlot(s, t, g); if (o) return `이번 달에는 「${o.name}」 준비를 시작했다 · 한 달에 한 팀`;
  return '';
}
function coCbStart(s, g, fromTick) { const t = coT(s), F = t.f[coGF(g)]; if (F) { F.cbT = s.t; F.cbG = g.id; } g.cbRd = 0; coMeeting(s, g, fromTick); }
// 매달: 쉬는 기간을 줄이고, 끝났으면 직접 하는 그룹은 알리기만 · 맡긴 그룹은 자리가 비었을 때 시작
function coCbTick(s, t, g) {
  if (g.cbQ || g.nextCb >= 90) return; // 준비 · 제작 중 (99)
  if (g.nextCb > 0) g.nextCb--;
  if (cpGOn(g) && g.cp) { cpGoG(s, t, g); return; } // v396: 데뷔한 그룹은 반기 계획의 달에 (한 달에 한 팀 제한 없이 — 겹치면 느는 팬이 나뉜다)
  if (g.nextCb > 0 || coProjHas(t, g) || coCbSig(s, g)) return;
  if (coCbManual(s, t, g)) { if (!g.cbRd) { g.cbRd = 1; addLog(s, g.lf ? `「${g.name}」 앨범 준비를 시작할 수 있다. (아티스트 탭 → 앨범 준비)` : `「${g.name}」 ${g.debuted ? '컴백' : '데뷔'} 준비를 시작할 수 있다. (그룹 창 → ${g.debuted ? '컴백' : '데뷔'} 준비)`, 'career'); } return; }
  if (!coCbSlot(s, t, g)) coCbStart(s, g, true);
}
function coMeeting(s, g, fromTick) {
  g.cbQ = true; g.nextCb = 99;
  // 전담 프로듀서가 붙어 있으면 그 사람이 정한다 (v155). 이미 추려 둔 다섯 곡이 있으면 다음 달에 거기서 고른다
  const P = coGProd(s, g);
  if (P) { if (g.alb && g.alb.five && g.alb.five.length) { g.alb.auto = s.t + 1; g.alb.prod = P.id; } else dlRun(() => ledWrap(s, ledGT(g), '전담 프로듀서 앨범 기획', () => coProdPlan(s, g, P))); return; }
  if (g.alb) g.alb.auto = 0;
  const id = g.alb && g.alb.five && g.alb.five.length ? 'co_pick' : 'co_plan', d = { gid: g.id, debut: !g.debuted };
  if (fromTick || s.pending) { queueEv(s, id, 0, d, true); qFront(s, [id]); } else fireEvent(s, id, d);
}
function coProdCost(t, g) { return Math.round(CO_PROD[coTier(t, coGF(g))] * (0.4 + 0.6 * Math.min(1, coGFans(g) / 3e5)) * (g.kind === 'band' ? CO_PROD_BAND : 1) / 1e5) * 1e5; }
// 프로젝트 그룹은 두 번 미루면 계획을 접는다 (멤버를 보낸 그룹들이 컴백을 기다리고 있어서)
function coLater(s, g) {
  g.ceoB = 0; // v216: 준비를 접으면 대표가 챙긴 보탬도 사라진다
  if (g.proj) { g.proj.wait = (g.proj.wait || 0) + 1; if (g.proj.wait >= 2) return coProjEnd(s, coT(s), g, '계획을 접음', true); }
  const t = coT(s);
  if (cpGOn(g) && g.cp) { const n = coCbManual(s, t, g) ? 1 : 3; g.cbQ = false; g.nextCb = 0; cpLate(s, g, n); return `「${g.name}」 ${g.lf ? '앨범' : '컴백'} 준비를 ${n === 1 ? '다음 달로' : '석 달 뒤로'} 미뤘다. 뒤 일정도 같이 밀린다.`; } // v396
  if (coCbManual(s, t, g)) { const F = t.f[coGF(g)]; if (F && F.cbG === g.id && F.cbT === s.t) F.cbT = -1; g.cbQ = false; g.nextCb = 0; g.cbRd = 2; return `「${g.name}」 ${g.lf ? '앨범' : g.debuted ? '컴백' : '데뷔'} 준비를 접었다. ${g.lf ? '아티스트 탭' : '그룹 창'}에서 다시 시작할 수 있다.`; }
  g.cbQ = false; g.nextCb = 3; return `「${g.name}」 ${g.proj ? '프로젝트 앨범을' : g.lf ? `${coAlbKind(g, false)} 앨범을` : g.debuted ? '컴백을' : '데뷔를'} 석 달 뒤로 미뤘다.`;
}
//   v372: k = 앨범 규모 (회의 창). 기획 창은 규모마다 제작비가 규모 칸에 나와서 자본금만
function coMeetText(s, g, debut, k) {
  const due = k ? coAlbDue(coAlbX(s, g), k) : 0;
  return `「${g.name}」 ${coAlbWord(g, debut)}을 준비할 때다.\n\n${debut ? '' : `${coGW(g).fan} ${fmtFans(coGFans(g))} · `}대표 컨셉 '${g.sig}' · 요즘 유행 '${s.trend}'\n${k && due ? `${albSz(k).name} 제작비 ${fmtWon(due)} · ` : ''}자본금 ${fmtWon(coM(coT(s), coGF(g)))}`;
}
// ───── v372: 앨범 규모 (디지털 싱글 · 싱글 · 미니 · 정규 — album.js ALB_SIZE · 기획-v372.md) ─────
// 규모별 제작비 (발매 때 나간다): 회사 기본 제작비 (coProdCost) × 규모 배수
function coAlbDue(x, k) { return Math.round((x.prod || 0) * albSz(k).cost / 1e5) * 1e5; }
// 곡 선정 회의의 '앨범 규모' 칸 네 개: 곡 수 · 제작비 · 나올 달 · 꼬리표 (곡 부족 — 후보가 모자람 · 첫 정규 · 최근 정규 · 데뷔 정규)
//   v373: 기획 창에서 옮겨 왔다 (사용자 2026-12-18 "첫 화면에서 규모를 골라봤자 다음 화면에서 빠꾸당할 거면 애초에 첫 화면에서 규모 고를 이유가 없지 않나"). 후보보다 곡이 많은 규모는 못 고른다
//   v396: 디지털 싱글은 기획부터 석 달이라, 기획한 달에 바로 고르면 석 달 · 한 달 뒤에 고르면 두 달 뒤에 나온다 (coRelIn — 곡을 정한 달부터 나올 때까지)
//     계획표의 앨범이면 규모를 바꿔 나올 달이 달라져도 반기 두 번 · 한 해 세 번 안에서 (넘으면 다음에 낼 수 있는 달까지 뒤로 — cbplan.js cpRelIn)
function coRelIn(s, g, k) { return cpRelIn(s, g, albLen(k) - (g.alb && g.alb.at === s.t ? 0 : 1)); }
function coSizeFields(s, g, x, def, n) {
  const debut = !g.debuted, F = [{ type: 'head', label: '앨범 규모', grid: 'g4' }];
  for (const k of ALB_SZ) {
    const Z = ALB_SIZE[k], rel = s.t + coRelIn(s, g, k), gp = waGap(g, albFullGap(k, debut || !!g.wdb || !!g.proj, g.lastFull, rel)), tg = [], ym = typeof ymOfT === 'function' ? ymOfT(s, rel) : null, due = coAlbDue(x, k);
    if (Z.n > n) tg.push(['곡 부족', 'b']);
    if (gp && gp.tag) tg.push([gp.tag, gp.k === 'first' ? 'y' : 'b']);
    F.push({ k: 'size', type: 'radio', v: k, on: k === def, dis: Z.n > n, label: Z.name, tags: tg, sub: [`${Z.n}곡`, due ? fmtWon(due) : ''].filter(Boolean).join(' · '), sub2: ym ? `${ym.y}년 ${ym.m}월 발매` : '' }); // sub2: 나올 달은 다음 줄
  }
  return F;
}
// 기획 창에서 처음 찍혀 있는 규모: 지난 기획 그대로 (정규 다음은 싱글)
function coSizeDef(g) { const k = g.lastPlan && g.lastPlan.size; return k && k !== 'full' && ALB_SIZE[k] ? k : 'sg'; }
// 회의에서 낼 규모: 고른 규모 (v.size — 후보 수 안에서). 처음 찍혀 있는 규모 (coPickDef):
//   CEO · 전담 프로듀서 · 자동 플레이가 기획 때 정한 규모 (a.size)가 있으면 그것 (후보가 모자라면 낼 수 있는 가장 큰 규모)
//   v373: 플레이어는 회의에서 고른다 — 지난번 규모 (a.def — 정규 다음은 싱글. 후보가 모자라면 낼 수 있는 가장 큰 규모). 기획 창에서 고른 창고 곡 (a.pre)이 그보다 많으면 다 들어가는 가장 작은 규모
function coPickDef(a) {
  const n = a.five.length, ok = ALB_SZ.filter(k => ALB_SIZE[k].n <= n); if (!ok.length) return null;
  if (a.size) { const k0 = albSzK(a.size); return ALB_SIZE[k0].n <= n ? k0 : albSzFit(n, k0); }
  const d0 = a.def || 'sg', p = (a.pre || []).length, k = ok.includes(d0) ? d0 : ok[ok.length - 1]; // 조언자: 지난번 규모가 없으면 싱글 (예전 저장 · 다른 길)
  return p > ALB_SIZE[k].n ? ok.find(z => ALB_SIZE[z].n >= p) || ok[ok.length - 1] : k;
}
function coPickSz(a, v) { const k = v && v.size; return k && ALB_SIZE[k] && ALB_SIZE[k].n <= a.five.length ? k : coPickDef(a); }
// 기획 때 정한 규모 (CEO · 자동 플레이 · v372 저장)를 후보가 못 채운다 — 미루면 다음 달에 기획부터
function coPickShort(a) { return !!a.size && a.five.length < albSz(a.size).n; }
// 맡긴 그룹이 그 규모를 감당하나: 자본금 - 그 규모 제작비 - 다른 그룹이 만들고 있는 앨범의 제작비 - more (기획비 · 곡값 등)에서 고정비 석 달 (정규는 여섯 달) 치가 남는가
function coSizePay(s, g, x, k, more) {
  const t = coT(s), gf = coGF(g), pend = (s.queue || []).filter(q => q.id === 'co_res' && q.d && q.d.gid !== g.id && (o => o && coGF(o) === gf)(coGroup(s, q.d.gid))).reduce((a, q) => a + (q.d.due || 0), 0);
  return coM(t, gf) - coAlbDue(x, k) - pend - (more || 0) - coFixed(s, t, gf) * (k === 'full' ? 6 : 3) > 0;
}
// 회의 때 다시 본다: 그 규모를 감당 못 하면 한 단계씩 낮춘다 (디지털 싱글까지)
function coSizeDown(s, g, x, k, more) { let i = ALB_SZ.indexOf(albSzK(k)); while (i > 0 && !coSizePay(s, g, x, ALB_SZ[i], more)) i--; return ALB_SZ[i]; }
// 맡긴 그룹 (CEO · 전담 프로듀서 · 자동 플레이)의 규모 (기획-v372.md 17절): 제작비를 내고도 고정비 석 달 (정규는 여섯 달) 치가 남는 규모 가운데
//   정규는 따로 한 번 굴린다 (첫 정규: 데뷔 18달 뒤 · 팬 10만 (밴드 · 레이블 3만) 넘으면 35% · 그 뒤: 지난 정규에서 24달 35% · 36달 65% · 밴드 +10%p)
//   나머지는 회사 크기 · 팬으로 디지털 싱글 · 싱글 · 미니 비율 (데뷔 · 평소). 밴드는 미니 1.3배 · 레이블은 디지털 싱글 · 미니 1.3배 · 지난번이 미니 · 정규면 가벼운 쪽 1.5배
//   켄고 검수: 기획비 · 이미 만들고 있는 다른 앨범의 제작비 (발매 때 나갈 돈)도 뺀다 (coSizePay)
//   v396 o: 반기 계획 (cbplan.js) — dt 몇 달 뒤에 기획할 앨범인가 · H 그때의 lastFull · lastSize
function coSizeAuto(s, g, x, o) {
  const t = coT(s), gf = coGF(g), fans = coGFans(g), debut = !g.debuted, band = g.kind === 'band' && !g.solo, lf = !!g.lf, dt = (o && o.dt) || 0, H = (o && o.H) || g;
  const room = k => coSizePay(s, g, x, k, albPlanFee(x));
  let pf = 0;
  if (!debut && !g.proj) {
    if (H.lastFull == null) pf = s.t + dt - (g.debutT != null ? g.debutT : s.t) >= 18 && fans >= (band || lf ? 3e4 : 1e5) ? 0.35 : 0;
    else { const d = s.t + dt + albLen('full') - H.lastFull; pf = d >= 36 ? 0.65 : d >= 24 ? 0.35 : 0; }
    if (pf && band) pf += 0.1;
  }
  if (pf && room('full') && U.chance(pf)) return 'full';
  const W = debut ? (x.tier <= 1 ? [60, 40, 0] : x.tier === 2 ? [15, 70, 15] : [0, 55, 45]) : x.tier === 0 || fans < 1e4 ? [50, 45, 5] : x.tier === 3 && fans >= 1e5 ? [15, 30, 55] : [20, 50, 30];
  if (band) W[2] *= 1.3;
  if (lf) { W[0] *= 1.3; W[2] *= 1.3; }
  if (H.lastSize === 'mini' || H.lastSize === 'full') { W[0] *= 1.5; W[1] *= 1.5; }
  const K = ['ds', 'sg', 'mini'].map((k, i) => ({ k, w: k === 'ds' || room(k) ? W[i] : 0 }));
  return K.some(z => z.w > 0) ? U.wpick(K, z => z.w).k : 'ds';
}
// 최근 5곡 배너 (v133): 누르면 작은 창에 그 곡의 컨셉 · 성과 · 평가가 나온다 (카드가 없는 예전 곡은 순위만)
// v372: 앨범 줄의 규모 꼬리표 (규모가 없는 예전 앨범은 없음) · 첫 정규 · 명반
function coDiscTag(a) { const nb = albSideIn(a && a.mk); return a && a.sz ? `[${albSz(a.sz).name}${a.ff ? ' · 첫 정규' : ''}${a.cl ? ' · 명반' : ''}${nb ? ` · 수록 ${nb}곡 차트인` : ''}] ` : ''; } // v374: 수록곡 차트
function coLastHTML(s, g) {
  const L = g.disc.slice(-5).reverse();
  if (!L.length || typeof popBtnHTML !== 'function') return '';
  return `<div class="co-last"><span class="hint">최근 ${L.length}곡</span>${L.map(a => popBtnHTML(`🎧 ${coDiscTag(a)}「${a.title}」 · ${a.c}`, waCard(a) ? songCardHTML(Object.assign({}, waCard(a), { c: a.c, y: a.y })) + (a.mk ? albStepsHTML(a.mk) : '') : `<div class="scard"><div class="sc-top"><span class="sc-t">「${U.esc(a.title)}」</span><span class="sc-by">'${U.esc(a.c)}' 컨셉 · ${a.y}년</span></div><div class="sc-peak${a.peak ? '' : ' out'}">${U.esc(chartText(a.peak))}</div></div>`)).join('')}</div>`;
}
function coMeetHTML(s, d, id) { const g = coGroup(s, d.gid); return `<div class="m-text">${rich(EVENTS[id].text(s, d))}</div>` + (g ? coLastHTML(s, g) : ''); }
// v241: 회의실이 있으면 데모곡 후보가 한 곡 더 모이고 한 곡 더 추려진다 (more) · 작업실에 있는 사내 프로듀서는 곡을 조금 더 잘 쓴다 (inQ) — album.js albDemos · albScreen · albInSong
function coAlbX(s, g) { const t = coT(s), gf = coGF(g), prod = coProdCost(t, g); return { tier: coTier(t, gf), rep: (t.f[gf] || { rep: 0 }).rep, sig: g.sig, mem: coPA(s, g) /* v462: 쉬는 · 복무 중인 멤버의 곡은 받지 않는다 */, prod, budget: Math.max(1000e4, (coM(t, gf) - prod) * 0.5), inh: coStaff(s, 'prod', gf), inQ: P => coWorkQ(t, P), inOv: P => pdCoOv(s, t, P) /* v405 */, anrN: coStaff(s, 'anr', gf).length, noMake: true, anrJ: CO_ANR_FS.includes(gf) && coStaff(s, 'anr', gf).length > 0 }; } // v371 anrJ: A&R 팀이 곡 창고를 채운다 (외부 공모 없음)
// v368: 곡을 추리는 사람은 A&R 팀장 (회의실이 있고 A&R이 둘 이상이면 귀가 1.10배 — coSeeUp)
//   v384: A&R 팀이 여럿이면 귀가 가장 좋은 팀장 (앨범 회의의 창고 밖 곡 심사 · 세계에서 보는 내 회사 A&R 팀장)
function coAnrTop(s, t, f) { const L = coTms(s, t, f, 'anr').filter(y => y.H); return L.length ? L.reduce((a, y) => earLv(y.H, 'compose') > earLv(a.H, 'compose') ? y : a) : null; }
function coAnrLead(s, f) { f = f || 'music'; const t = coT(s), y = coAnrTop(s, t, f); return y && coSeeUp(y.H, 'compose', coMeet(s, t, f, 'anr', y)); }
// 그 컨셉이 그룹에 어울리는 정도 (대표 컨셉을 정하는 창과 같은 말)
function coFitWord(s, g, c) { if (g.fit) return g.fit(c); /* v382: 세계의 가수 (walbum.js waStkG) */ return albFit(s, g.me ? musPpl(s, g.me) : coP(s, g.members), c); } // v378: 내 솔로 · 밴드 (myStkG)는 나와 밴드 멤버로
// v269: 같은 분위기를 네 번째 이어 낼 컨셉이면(팬이 빠진다) 어울리는 다른 분위기로 바꾼다 — 유행이 있으면 유행, 아니면 가장 어울리는 것. 하나도 없으면 그대로 (기획 창이 다시 그려져도 같은 답이 나오게 주사위는 안 쓴다)
function coStaleC(g, c) { return cRunN(g, c) >= C_TIRE_N - 1; }
function coFreshC(s, g, c) { if (!c || !coStaleC(g, c)) return c; const L = TRENDS.filter(x => !coStaleC(g, x) && !['안 어울린다', '나이에 안 맞는다'].includes(coFitWord(s, g, x))); return !L.length ? c : L.includes(s.trend) ? s.trend : L.sort((a, b) => coFitV(s, g, b) - coFitV(s, g, a))[0]; }
// ───── A&R 곡 창고 (v371 — 기획-v371.md · album.js stkCollect) — 내 회사 음악 · 레이블: t.f[f].stk = { last 마지막으로 일한 달, seq 곡 번호, songs, rec 그달 기록 }
//   곡: 데모곡 값 (cid · q · c · m · price · title · src) + id · at 들어온 달 · g 그룹 id ('' = 미배정) · v 팀장이 매긴 값 · up 올린 A&R · bump 밀려난 달 (그달엔 다시 나누지 않는다)
//   회의에 올린 곡 (그룹 g.alb.five의 sid)은 기한 · 밀어내기 · 옮기기 · 반환에서 빠진다 (따로 표시하지 않고 그때그때 센다 — 회의가 끝나면 저절로 풀린다)
//   v378: 내 회사 소속 솔로 · 밴드 (내가 가수 · 내가 직접 기획)도 그룹처럼 나눠 받는다 (기획-v371.md 18절 · 기획-v378.md). 그룹 번호와 겹치지 않는 열쇠 'me:solo' · 'me:band' (myStkG)
const CO_ANR_FS = ['music', 'label'];
function coStkBox(t, f) { const F = t && t.f && t.f[f]; if (!F || !CO_ANR_FS.includes(f)) return null; return F.stk || (F.stk = { last: -1, seq: 0, songs: [], rec: null }); }
//   s: 있으면 내 솔로 · 밴드도 (없으면 전역 S — 저장 · 화면에서 부를 때)
function coStkGs(t, f, s) { return t.groups.filter(g => coGF(g) === f && g.kind !== 'vt' && !(g.proj && g.cbCount)).concat(myStkGs(s || (typeof S !== 'undefined' ? S : null), t, f)); } // 앨범을 낸 프로젝트 그룹은 더 받지 않는다 (그 창고 곡은 다른 그룹으로 — 조언자)
function coStkLk(t, f, s) { const L = new Set(); for (const g of coStkGs(t, f, s)) for (const d of (g.alb && g.alb.five) || []) if (d.sid) L.add(d.sid); return L; }
// 내 솔로 · 밴드의 창고 자리: 그 회사 · 그 분야 소속으로 내가 직접 기획할 때만 (남의 회사 소속 · 밴드가 아직 없으면 없다). 그룹 대신 쓰는 값 — 나누기 점수 · 컴백 차례 · 회의 중인 곡을 그룹과 같은 이름으로
function myStkG(s, k) {
  const t = s.tracks[k], H = k === 'band' ? t.b : t, a = t.alb;
  return { id: 'me:' + k, me: k, kind: 'me', lf: ownCoF(s, k) === 'label' ? 'label' : undefined /* 켄고 검수: 내 레이블 소속이면 레이블 창고 (coGF) */, name: k === 'band' ? `밴드 「${t.b.name}」` : `솔로 ${actName(s, 'solo')}`, sig: null, cRun: H.cRun, alb: a, cbQ: !!(a && a.five && a.at == null), nextCb: t.nextRel || 0, relT: H.relT };
}
function myStkOn(s, k, t, f) { if (!s || !t || ownCo(s, k) !== t || ownCoF(s, k) !== f) return false; const j = s.tracks[k]; return j.st !== 'signed' && (k !== 'band' || !!j.b); }
function myStkGs(s, t, f) { return s ? ['solo', 'band'].filter(k => myStkOn(s, k, t, f)).map(k => myStkG(s, k)) : []; }
// 기획 때 후보로 올릴 내 창고 곡 (사본 — coStkCands와 같다 · 정규 곡 수 일곱 곡까지 · 모자라면 어울리는 미배정 곡을 빌린다)
function myStkCands(s, k) { const t = ownCo(s, k), f = ownCoF(s, k); return t && myStkOn(s, k, t, f) ? coStkCands(s, t, myStkG(s, k), ALB_SIZE.full.n) : []; }
function myStkN(s, k) { return myStkCands(s, k).length; }
// 기획 창의 '곡 창고' 줄 (체크하면 모두 후보로 — 고르는 건 곡 선정 창에서)
function myStkF(s, k) { const L = myStkCands(s, k), own = L.filter(d => !d.un).length; return L.length ? { k: 's_stk', type: 'check', on: true, label: '곡 창고', sub: `${own}곡${L.length > own ? ` · 미배정 ${L.length - own}곡` : ''}` } : null; }
// 곡을 정하면: 실은 창고 곡은 빼고, 회의 중에 기한이 지난 곡은 돌려보낸다 (coStkUse와 같다)
function myStkUse(s, k, picks, five) { const t = ownCo(s, k); if (t) stkUse(s, t, ownCoF(s, k), picks, five, s.t); }
function coStkOf(t, f, gid) { const B = coStkBox(t, f); return B ? B.songs.filter(z => z.g === gid) : []; }
function coStkLeft(s, z) { return Math.max(0, z.at + (z.g && !z.un ? STK_AGE : STK_UN_AGE) - s.t); }
// 그룹에 나눌 때의 점수: 대표 컨셉 100 · 잘 어울린다 80 · 무난하다 60, 같은 분위기를 이어 낸 만큼 10점씩 뺀다. 나이에 안 맞거나 안 어울리거나 네 번째가 될 분위기면 null (M: 한 번 셀 때 그룹 · 컨셉마다 한 번만)
function coStkScore(s, g, c, M) { const k = g.id + '|' + c; if (M && M.has(k)) return M.get(k); const w = coFitWord(s, g, c), v = w === '안 어울린다' || w === '나이에 안 맞는다' || coStaleC(g, c) ? null : (c === g.sig ? 100 : c === (g.pc || cpNextC(g)) ? 95 /* v396: 다음 앨범에 정해 둔 컨셉 */ : w === '잘 어울린다' ? 80 : 60) - 10 * cRunN(g, c); if (M) M.set(k, v); return v; }
// 다음 컴백이 가까운 그룹이 먼저 (기획 창이 떠 있는 그룹 → 남은 달 → 제작 중 · 회의 중인 그룹은 뒤로)
function coStkCb(g) { return g.cbQ ? (g.alb ? 90 : -1) : g.nextCb >= 90 ? 80 : g.nextCb || 0; }
// 그다음은 마지막으로 낸 지 오래된 그룹 (g.relT — coAlbum이 적는다 · 아직 안 낸 그룹이 먼저)
// 한 곡을 어울리는 그룹 창고에 넣는다: 점수가 가장 높은 쪽에서 10점 안인 그룹 가운데 창고 3곡 미만 → 적은 쪽 → 컴백이 가까운 쪽 → 아무 쪽
//   창고가 12곡이면 회의에 올리지 않은 가장 낮은 곡보다 값이 높을 때만 바꿔 넣는다 (밀려난 곡은 미배정 · 6달이 지났으면 돌려보낸다 — back)
function coStkPlace(s, B, z, gs, lk, M, now, back) {
  const C = [];
  for (const g of gs) {
    const sc = coStkScore(s, g, z.c, M); if (sc == null) continue;
    const L = B.songs.filter(y => y.g === g.id), low = L.length >= STK_CAP ? L.filter(y => !lk.has(y.id)).sort((a, b) => a.v - b.v)[0] : null;
    if (L.length >= STK_CAP && !(low && z.v > low.v)) continue;
    C.push({ g, sc, n: L.length, low });
  }
  if (!C.length) return false;
  const top = Math.max(...C.map(o => o.sc)), o = U.shuffle(C.filter(o => o.sc >= top - 10)).sort((a, b) => (a.n < 3 ? 0 : 1) - (b.n < 3 ? 0 : 1) || a.n - b.n || coStkCb(a.g) - coStkCb(b.g) || (a.g.relT != null ? a.g.relT : -1) - (b.g.relT != null ? b.g.relT : -1))[0];
  if (o.low) { o.low.g = ''; o.low.bump = now; if (now - o.low.at >= STK_UN_AGE) { B.songs.splice(B.songs.indexOf(o.low), 1); if (back) back(o.low, 'x'); } }
  z.g = o.g.id; delete z.bump; return true;
}
// 한 달 일 (coMonth — 그달 한 번): 알맹이는 album.js stkRun (세계 회사도 같다 — walbum.js waStkRun). 지난달까지 들어온 A&R만 듣는다
//   v382: 떨어뜨린 곡 · 기한이 지난 곡은 작곡가에게 돌아가 다른 회사로 간다 (stkBack). 그달 남긴 곡 가운데 하나보다 좋았던 곡은 놓친 곡 표시 (ls)를 달고 (창고에서 기한이 지난 곡도), 다른 회사 앨범에 실려 차트에 들면 (기한이 지난 곡은 10위 안 — WAL.lost) 알린다 (co_lost)
function coStkNm(t, f) { return f === 'label' ? coFName(t, 'label') : t.name; }
// v478: A&R 팀 (L 사람들)이 한 달에 남기는 곡의 평균 — 사람 수의 몫 (album.js stkYield) × 유효 인원 ÷ 사람 수. 이달 남길 곡 수는 소수를 다음 달로 넘겨 정한다 (B.cr — 팀마다). 연구 담당도 업무 시스템도 없으면 예전 그대로 (null)
function coStkYd(s, f, L) { return L.length ? stkYield(L.length) * coRsE(s, f, L) / L.length : 0; }
function coStkKeep(s, f, B, rid, L) { if (Math.abs(coRsE(s, f, L) - L.length) < 1e-9) return null; const C = B.cr = B.cr || {}, v = coStkYd(s, f, L) + (C[rid] || 0), n = Math.floor(v + 1e-6); C[rid] = Math.round((v - n) * 1e4) / 1e4; return n; }
function coStkRun(s, t, f, now) {
  const B = coStkBox(t, f); if (!B || B.last >= now) return;
  B.last = now;
  const gs = coStkGs(t, f, s), nm = coStkNm(t, f);
  //   켄고 검수: 미뤄 두고 다시 열지 않은 회의 (손으로 시작하는 그룹)는 기획한 지 여섯 달이면 접는다 (창고 곡이 회의 중으로 영영 묶이지 않게) · v378: 내 솔로 · 밴드는 두 번 미루면 접힌다 (music.js *_sel)
  for (const g of gs) if (!g.me && g.alb && g.alb.stk != null && !g.cbQ && now - (g.alb.at != null ? g.alb.at : now) >= STK_HOLD) { const a = g.alb; g.alb = null; coStkUse(t, g, [], a.five, now, s); }
  //   v384: 팀 (사무실)마다 따로 듣고 그 팀 팀장이 거른다 — 남긴 곡은 회사 창고 하나에 함께 넣는다. 담당자가 둘 이상 듣는 팀 · 혼자인 팀의 곡 수는 팀마다 (album.js stkYield)
  const o = { gs, lk: coStkLk(t, f, s) }, TL = coTms(s, t, f, 'anr').map(y => {
    const L = y.L.filter(x => now - (x.co.since || 0) >= 1); if (!L.length) return null;
    const H = L.includes(y.H) ? y.H : L.slice().sort((a, b) => coHeadLv(b) - coHeadLv(a))[0]; // 팀장이 이번 달에 왔으면 지난달부터 있던 사람 가운데 가장 잘 듣는 사람이 대신 거른다
    return { keep: coStkKeep(s, f, B, y.rid || '', L), lead: coSeeUp(H, 'compose', coMeet(s, t, f, 'anr', y)), mem: L.filter(x => x.id !== H.id), dv: dvOfR(t, f, y.R) };
  }).filter(Boolean); let low = 999;
  if (TL.length) {
    o.lead = TL[0].lead; o.mem = TL[0].mem;
    if (TL.length > 1) o.collect = () => { const R = { kept: [], heard: 0, up: 0, out: [] }; for (const y of TL) { const r = stkCollect(s, Object.assign({}, o.x, { taken: o.x.taken.concat(R.kept.map(d => d.title)), keep: y.keep }), y.lead, y.mem); if (y.dv) for (const d of r.kept) d.dv = y.dv; R.kept.push(...r.kept); R.out.push(...r.out); R.heard += r.heard; R.up += r.up; } return R; };
    o.x = { tier: coTier(t, f), rep: t.f[f].rep || 0, taken: B.songs.map(z => z.title), co: nm, old: wOn(s) ? u => sgTake(s, nm, u, now) : null, wk: p => s.people[p.id] && s.people[p.id].co ? coRsE(s, f, [s.people[p.id]]) : 1 /* v478 */, keep: TL[0].keep };
    if (TL.length === 1 && TL[0].dv) { const c0 = o.collect; o.collect = () => { const R = stkCollect(s, o.x, o.lead, o.mem); for (const d of R.kept) d.dv = TL[0].dv; return R; }; }
    o.got = R => { if (R.kept.length) low = Math.min(...R.kept.map(d => d.q)); for (const d of R.kept) { if (wOn(s)) { d.u = d.u || sgNo(s); if (d.b == null) d.b = now; } coStkMeet(s, d); } };
  }
  if (dvF(t, f)) o.dvG = dv => gs.filter(g => dvOfK(t, f, g.id) === dv); // v394: 그 본부 가수 창고에 먼저 (A&R이 없는 달에 다시 나눌 때도)
  o.back = (z, w, p) => stkBack(s, z, nm, w, now, w === 'x' || z.q > low ? { n: nm, t: now, y: w, w: p ? p.name : '' } : null);
  stkRun(s, B, o, now);
}
// 남긴 곡의 작곡가를 만난다 (다른 회사가 돌려보낸 곡의 작곡가는 아직 만나지 않은 세계 사람일 수 있다). 지금 다른 일을 하는 사람이면 이름만 (d.by)
function coStkMeet(s, d) { const r = wOn(s) && d.cid && !s.people[d.cid] && s.w.P[d.cid]; if (r && r.st !== 2 && r.tl && r.sk && r.sk.compose && !r.ps && !r.ag && !r.tm) { if (r.sj === 'c') msMake(s, 'c', r); else if (!r.sj && (r.st === 1 || r.st === 3) && msFC(s).includes(r)) msMake(s, 'c', r, 0.2); } }
// 앨범이 나오면: 곡을 쓴 작곡가가 그 회사를 기억한다 (album.js sgMem — 멤버 · 플레이어 · 우리 회사 사람은 빼고)
function sgMemAlb(s, mk, nm, mem) { if (mk && mk.pk) for (const id of new Set(mk.pk.map(p => p.cid))) if (id && id !== s.me && !mem.includes(id) && !((s.people[id] || {}).co || {}).role) sgMem(s, id, nm, 1); }
// 회사 · 자회사를 정리하거나 자녀에게 넘길 때: 창고의 곡은 작곡가에게 돌아간다
function coStkGone(s, t, f) { const B = t.f && t.f[f] && t.f[f].stk; if (!B) return; for (const z of B.songs) stkBack(s, z, coStkNm(t, f), 'g', s.t); delete t.f[f].stk; }
function coStkMonth(s, t) { for (const f of coFields(t)) if (CO_ANR_FS.includes(f)) coStkRun(s, t, f, s.t); }
// v382: 세계 회사를 맡을 때 (hireMake): 그 회사의 실제 창고를 넘겨받는다 (예전에는 석 달 몫을 그 자리에서 채웠다). 데려온 그룹의 곡은 그 그룹 창고에 (g.wo — 업계 기록 번호), 다른 회사로 간 가수의 곡은 바로 다시 나눈다
function coStkTake(s, t, K) {
  const B = coStkBox(t, 'music'), G = {}; if (!B || !K) return;
  Object.assign(B, { last: K.last, seq: K.seq, songs: K.songs, rec: K.rec || null });
  for (const g of t.groups) if (g.wo) G[g.wo] = g.id;
  const lost = new Set(); for (const z of B.songs) { if (z.g) { if (G[z.g]) z.g = G[z.g]; else { z.g = ''; lost.add(z); } } delete z.bump; coStkMeet(s, z); }
  const gs = coStkGs(t, 'music', s), M = new Map(), lk = new Set(), bk = (z, w) => stkBack(s, z, t.name, w, s.t);
  for (const z of B.songs.filter(z => lost.has(z)).sort((a, b) => b.v - a.v)) coStkPlace(s, B, z, gs, lk, M, s.t, bk);
  const X = new Set(B.songs.filter(z => !z.g).sort((a, b) => b.v - a.v).slice(STK_UN)); B.songs = B.songs.filter(z => !X.has(z)); for (const z of X) bk(z, 'x');
}
// 컴백 후보로 올릴 창고 곡 (사본 — sid가 창고 곡 번호): 그 그룹 창고 전부. 3곡이 안 되면 어울리는 미배정 곡을 값 높은 순으로 빌려 3곡까지
//   v372: n = 낼 앨범 규모의 곡 수 (기본 3곡). 그룹 몫이 그보다 적으면 어울리는 미배정 곡을 그 수까지 빌린다
function coStkCands(s, t, g, n) {
  const f = coGF(g), B = coStkBox(t, f); if (!B) return [];
  const own = B.songs.filter(z => z.g === g.id), need = n || ALB_PICK; let L = own;
  if (own.length < need) { const lk = coStkLk(t, f, s); L = own.concat(B.songs.filter(z => !z.g && !lk.has(z.id) && coStkScore(s, g, z.c) != null).sort((a, b) => b.v - a.v).slice(0, need - own.length)); }
  return L.map(z => ({ sid: z.id, cid: z.cid, by: z.by, q: z.q, c: z.c, m: z.m, price: z.price, title: z.title, src: 'stk', un: z.g ? 0 : 1, at: z.at, up: z.up || null }));
}
// 창고 밖 곡의 팀장 심사 기준: 팀장이 그 그룹 창고 곡을 다시 들은 값의 가운데 (없으면 회사 크기 차례 STK_BAR)
//   창고 곡에 적힌 값 (v)은 높게 들린 곡만 남긴 값이라 그대로 견주면 창고 밖 곡이 손해를 본다 — 같은 귀로 다시 듣는다
//   v373: 창고 곡이 8곡 이상이면 아래에서 네 번째 값, 7곡 이하면 가운데 (stkBarV — 사용자 2026-12-18 "중간값 대신 하위 4순위 정도를 기준으로 하되 창고곡이 7개 이하면 원래대로 중간값")
function coStkBar(t, g, sd) { const m = stkBarV(coStkOf(t, coGF(g), g.id).map(z => z.q + U.normal(0, sd))); return m != null ? m : STK_BAR[coTier(t, coGF(g))] || STK_BAR[1]; }
// 컴백 후보: 창고 곡 + 창고 밖 곡. A&R 팀장이 있으면 창고 밖 곡은 팀장이 듣고 거른다 (pid — 전담 프로듀서 자기 곡은 심사 없이). 없으면 모두 오른다
//   → { five 후보, cut 떨어진 곡 [{ t 제목, src, why }] }
function coAlbCands(s, t, g, x, demos, ST, j, pid) {
  if (!j) return { five: ST.concat(demos), cut: [] };
  const sd = albEarSd(j), bar = coStkBar(t, g, sd), five = ST.slice(), cut = [];
  for (const d of demos) {
    if (d.pass || (pid && d.cid === pid)) { five.push(d); continue; }
    const w = coFitWord(s, g, d.c), v = d.q + U.normal(0, sd);
    const why = w === '나이에 안 맞는다' ? '나이에 안 맞음' : w === '안 어울린다' ? '안 어울림' : v < bar ? '완성도 부족' : '';
    if (why) cut.push({ t: d.title, src: d.src, why, q: d.q, cid: d.cid || null, mine: !!(d.mine || d.me), d }); else five.push(d);
  }
  //   v382: 떨어진 곡은 작곡가에게 돌아간다 (지명 의뢰 · 송캠프 · 공모 곡). 올라온 곡 가운데 하나보다 좋았으면 놓친 곡 표시
  const low = five.length ? Math.min(...five.map(d => d.q)) : 999, nm = coStkNm(t, coGF(g));
  for (const z of cut) { const d = z.d; delete z.d; stkBack(s, d, nm, 'k', s.t, z.why === '완성도 부족' && d.q > low ? { n: nm, t: s.t, y: 'k', w: j.name || '' } : null); }
  return { five, cut };
}
// 회의가 끝나면: 실은 창고 곡은 창고에서 빼고, 회의 중에 기한이 지난 곡은 돌려보낸다 (켄고 검수). 나머지는 그대로 남는다 (회의가 끝나 저절로 풀린다)
//   five: 그 회의의 후보 (없으면 실은 곡만) · now: 그달
//   v382: 실리지 않은 창고 밖 곡 (지명 의뢰 · 송캠프 · 공모)과 기한이 지난 창고 곡은 작곡가에게. by: 곡을 고른 사람 ('' — 플레이어)
function coStkUse(t, g, picks, five, now, s, by) { stkUse(s || (typeof S !== 'undefined' ? S : null), t, coGF(g), picks, five, now, by); }
function stkUse(s, t, f, picks, five, now, by) {
  const nm = coStkNm(t, f), m = now != null ? now : s ? s.t : 0, low = picks.length ? Math.min(...picks.map(d => d.q)) : 999;
  if (s) for (const d of five || []) if (!d.sid && !picks.includes(d)) stkBack(s, d, nm, 'c', m, d.q > low ? { n: nm, t: m, y: 'c', w: by || '' } : null);
  const B = coStkBox(t, f); if (!B) return;
  const ids = new Set(picks.map(d => d.sid).filter(Boolean)), was = new Set((five || []).map(d => d.sid).filter(Boolean)), X = [];
  B.songs = B.songs.filter(z => { if (ids.has(z.id)) return false; if (!was.has(z.id) || now == null || now - z.at < (z.g ? STK_AGE : STK_UN_AGE)) return true; X.push(z); return false; });
  if (s) for (const z of X) stkBack(s, z, nm, 'x', m, { n: nm, t: m, y: 'x', w: '' });
}
// 손으로 옮기기 · 돌려보내기 (A&R 사무실 방 창). 옮겨도 들어온 달은 그대로 (기한이 늘지 않는다) · 다른 곡을 밀어내지 않는다
function coStkWhy(s, t, f, z, g) {
  if (coStkLk(t, f, s).has(z.id)) return '회의에 올린 곡';
  if (!g) return s.t - z.at >= STK_UN_AGE ? `미배정은 ${STK_UN_AGE}달까지` : coStkBox(t, f).songs.filter(y => !y.g).length >= STK_UN ? '미배정 칸이 꽉 찼다' : '';
  const w = coFitWord(s, g, z.c); if (w === '안 어울린다' || w === '나이에 안 맞는다') return w;
  if (coStaleC(g, z.c)) return '같은 분위기를 이어 냈다';
  return coStkOf(t, f, g.id).length >= STK_CAP ? '창고가 꽉 찼다' : '';
}
function coStkMove(s, t, f, id, gid) {
  const B = coStkBox(t, f), z = B && B.songs.find(y => y.id === id), g = gid ? coStkGs(t, f, s).find(y => y.id === gid) || null : null; if (!z || (gid && !g)) return ''; // v378: 내 솔로 · 밴드 자리도
  const w = coStkWhy(s, t, f, z, g); if (w) return { err: w };
  z.g = g ? g.id : ''; delete z.bump;
  return `${josa(`「${z.title}」`, '을를')} ${g ? `「${g.name}」 창고로` : '미배정 칸으로'} 옮겼다.`;
}
function coStkReturn(s, t, f, id) {
  const B = coStkBox(t, f), z = B && B.songs.find(y => y.id === id); if (!z || coStkLk(t, f, s).has(z.id)) return '';
  B.songs.splice(B.songs.indexOf(z), 1); const nm = coStkNm(t, f), n = albBy(s, z);
  stkBack(s, z, nm, 'r', s.t, { n: nm, t: s.t, y: 'r', w: '' }); // v382: 다른 회사가 이 곡을 낼 수 있다 (뜨면 놓친 곡)
  return `${josa(`「${z.title}」`, '을를')} ${n !== '작곡가' ? `작곡가 ${n}에게` : '작곡가에게'} 돌려보냈다.`;
}
// A&R 사무실의 '곡 창고' 줄 (보기 → 방 창 오른쪽이 곡 창고로 바뀐다 — ui.js g2StkHTML)
function coStkAct(s, t, f, nm) {
  const B = coStkBox(t, f); if (!B || (!B.songs.length && !coStaff(s, 'anr', f).length)) return null;
  const un = B.songs.filter(z => !z.g).length, R = B.rec && B.rec.m === s.t ? B.rec : null;
  return { job: 'anr', emo: '🎵', t: `곡 창고 ${B.songs.length}곡${nm ? ` · 「${coFName(t, f)}」` : ''}`, sub: [R ? `이번 달 ${R.k}곡` : '', un ? `미배정 ${un}곡` : ''].filter(Boolean).join(' · '), ok: true, btn: '보기', ui: () => { if (typeof UI !== 'undefined' && UI.cr) { UI.cr.stk = { f, flt: 'all', mv: null }; UI.cr.mv = null; UI.cr.br = false; UI.cr.tw = null; renderPanel(); } } };
}
// 컴백 회의 표의 출처 꼬리표
function coSrcTag(k) { return { stk: '창고', open: '공모', name: '지명 의뢰', camp: '송캠프', in: '사내', mem: '자작곡', me: '내 곡', self: '내 곡' }[k] || ''; }
// 컴백 기획 창의 '곡 창고' 줄 (A&R 팀이 있거나 창고에 곡이 남아 있을 때) — 값은 고른 곡 번호 (쉼표)
function coStkField(s, g) { const t = coT(s), f = coGF(g), L = coStkCands(s, t, g, ALB_SIZE.full.n), own = L.filter(d => !d.un).length; if (!L.length && !coStaff(s, 'anr', f).length) return null; return { k: 'stk', type: 'stk', label: '곡 창고', sub: `${own}곡${L.length > own ? ` · 미배정 ${L.length - own}곡` : ''}`, v: '' }; }
// 곡 창고 작은 창 (기획 창에서): 고른 곡은 컴백 회의에 체크된 채로 들어간다 (v373: 정규 곡 수 일곱 곡까지 — 규모는 회의에서 고른다)
function coStkPopHTML(s, g, sel, cap) {
  cap = cap || ALB_SIZE.full.n;
  const t = coT(s), f = coGF(g), vw = coViewer(s, 'anr', 'compose', f), gi = d => GRADE_W.q.indexOf(grade5(vw, d.q, 'q', 'compose'));
  const L = coStkCands(s, t, g, cap).sort((a, b) => gi(b) - gi(a) || b.at - a.at);
  sel = sel.filter(id => L.some(d => String(d.sid) === String(id))).slice(0, cap); // 켄고 검수: 규모를 낮춰 후보에서 빠진 곡은 고른 곡에서도 뺀다
  const n = sel.length;
  const row = d => { const on = sel.includes(String(d.sid)); return `<label class="stk-r${on ? ' on' : ''}"><input type="checkbox" data-stkc="${d.sid}"${on ? ' checked' : ''}${!on && n >= cap ? ' disabled' : ''}><span class="stk-tx"><b>「${U.esc(d.title)}」</b><small>${U.esc([d.c + (d.c === g.sig ? ' (대표 컨셉)' : ''), albBy(s, d), coCellG(grade5(vw, d.q, 'q', 'compose'), 'q')[1], typeof ymOfT === 'function' ? (o => `${o.y}년 ${o.m}월에 들어옴`)(ymOfT(s, d.at)) : '', `${d.un ? '미배정 · ' : ''}남은 ${coStkLeft(s, { at: d.at, g: d.un ? '' : g.id })}달`].filter(Boolean).join(' · '))}</small></span></label>`; };
  return `<div class="stk-pop"><div class="stk-ph"><b>🎵 「${U.esc(g.name)}」 곡 창고</b><span data-stkn>고른 곡 ${n} / ${cap}</span></div><div class="stk-l">${L.length ? L.map(row).join('') : '<div class="stk-none">창고에 곡이 없다.</div>'}</div><div class="choices"><button class="btn primary" data-popclose>확인</button></div></div>`;
}
// ① 기획 · 데모곡 확보 (v153)
E({
  id: 'co_plan', cat: (s, d) => { const g = coGroup(s, d.gid); return g && g.lf ? '앨범 회의' : '컴백 회의'; }, tag: 'career', // v270: 레이블 음악가는 '앨범 회의'
  title: (s, d) => { const g = coGroup(s, d.gid); return `「${g ? g.name : ''}」 ${coAlbWord(g, d.debut)} 기획`; },
  cond: s => coOn(s),
  init(s, d) { if (!coGroup(s, d.gid)) d.skip = true; },
  card: 'plan-card', // v208: 컨셉 8개를 4개씩 두 줄로 (창 가로를 줄인다)
  html: (s, d) => coMeetHTML(s, d, 'co_plan'),
  //   v371: A&R 팀이 있으면 곡 창고 곡이 모두 후보가 되고, 창고 밖 곡은 팀장이 듣고 거른다 (외부 공모 없음)
  //   v372: 시안 (dev/_mock371-1.png)대로 숫자만 — 창고 곡 · 팀장 심사 · 한 달 뒤 선정 같은 설명은 백과사전 (컴백 후보 · 앨범 규모)
  text: (s, d) => { const g = coGroup(s, d.gid), t = coT(s), n = (coStkBox(t, coGF(g)) || { songs: [] }).songs.filter(z => z.g === g.id).length, A = coStaff(s, 'anr', coGF(g)).length; return `${d.debut ? '' : `${coGW(g).fan} ${fmtFans(coGFans(g))} · `}대표 컨셉 '${g.sig}' · 요즘 유행 '${s.trend}'${(it => it ? `\n계획 ${it.r % 12 + 1}월 · ${albSz(it.z).name} · ${it.c || g.sig}` : '')(cpNow(g))}\n${n || A ? `곡 창고 ${n}곡 · ` : ''}자본금 ${fmtWon(coM(t, coGF(g)))}`; },
  // v165: 그룹마다 지난번 기획 설정(컨셉 · 곡을 모을 곳)을 그대로 체크해 둔다 (g.lastPlan)
  form: (s, d) => { const g = coGroup(s, d.gid), x = coAlbX(s, g); x.last = g.lastPlan; const it = cpNow(g); if (it) x.last = { cs: [it.c || g.sig], src: (g.lastPlan && g.lastPlan.src) || ['open', 'in', 'mem'] }; /* v396: 계획표에서 정한 컨셉 */ x.def = coFreshC(s, g, (it && it.c) || g.sig); x.tired = c => coStaleC(g, c); x.stkF = coStkField(s, g); x.compact = true; return albPlanForm(s, x, c => coFitWord(s, g, c) + cTireH(g, c, true)); }, // v373: 앨범 규모는 곡 선정 회의에서 고른다 (compact: 곡을 모으는 곳을 한 줄 칸으로)
  stkPop: (s, d, sel, cap) => { const g = coGroup(s, d.gid); return g ? coStkPopHTML(s, g, sel, cap) : ''; }, // v269: 회사 그룹도 팬이 빠진다 — 그 분위기는 지난 기획에 있었어도 미리 체크하지 않는다
  sum: (s, d, v) => { const g = coGroup(s, d.gid), x = coAlbX(s, g), r = albPlanRead(s, x, v), N = ALB_SIZE.full.n, n = ALB_SRC.filter(z => r.src.includes(z.k)).reduce((a, z) => a + albSrcCnt(x, z, r.cs.length), 0), ns = coStkCands(s, coT(s), g, N).length, np = Math.min(N, String(v.stk || '').split(',').filter(Boolean).length); return `${ns ? `곡 창고 ${ns}곡${np ? ` (고른 곡 ${np})` : ''} · ` : ''}데모곡 ${n}곡${x.anrJ ? '' : '쯤'} · 지금 드는 돈 ${fmtWon(albPlanCost(x, r.cs, r.src))} · 자본금 ${fmtWon(coM(coT(s), coGF(g)))}`; }, // v373: 앨범 규모 · 제작비는 곡 선정 회의에서
  cancel: (s, d) => { const g = coGroup(s, d.gid); return g ? coLater(s, g) : ''; },
  cancelT: (s, d) => { const g = coGroup(s, d.gid); return g && coCbManual(s, coT(s), g) ? '나중에 한다' : d.debut ? '데뷔를 미룬다' : g && g.lf ? '앨범을 미룬다' : '컴백을 미룬다'; },
  // 자동 플레이: 대표 컨셉 하나에 외부 공모만 (작곡을 잘하면 내 곡도)
  sim: (s, d) => { const g = coGroup(s, d.gid), x = coAlbX(s, g), v = { s_open: true }, it = cpNow(g); v['c_' + ((it && it.c) || coFreshC(s, g, g.sig))] = true; v.size = it ? it.z : coSizeAuto(s, g, x); if (lv(me(s), 'compose') >= 50) v.s_me = true; if (coStkCands(s, coT(s), g, albSz(v.size).n).length < albSz(v.size).n) { v.s_in = true; v.s_mem = true; } return v; }, // v372: 규모도 // v269: 질린 분위기는 coFreshC로 바꾼다 · v371: 창고가 모자라면 돈 안 드는 곳도
  submit(s, d, v) {
    const g = coGroup(s, d.gid), t = coT(s), x = coAlbX(s, g), r = albPlanRead(s, x, v);
    if (!r.cs.length) return { err: '컨셉을 하나 이상 골라 주세요' };
    //   v373: 플레이어는 규모를 회의에서 고른다 (k0 — CEO · 자동 플레이가 미리 정한 규모만). 창고 곡은 일곱 곡 (정규)까지 후보
    const k0 = v.size && ALB_SIZE[v.size] ? v.size : null, Z = k0 && albSz(k0), N = Z ? Z.n : ALB_SIZE.full.n, ST = coStkCands(s, t, g, N), it = cpNow(g), def = it ? it.z : coSizeDef(g); // v396: 계획표의 규모가 회의에 찍혀 있다
    if (!r.src.length && !ST.length) return { err: x.anrJ ? '곡 창고가 비어 있어요 · 곡을 모을 곳을 하나 이상 골라 주세요' : '곡을 모을 곳을 하나 이상 골라 주세요' };
    //   v372: 곡 창고만으로는 고른 규모를 못 채우면 (예외 곡을 받으면 '곡 부족'이어도 고를 수 있다 — 모자라면 회의에서 낮추거나 미룬다)
    if (Z && !r.src.length && ST.length < Z.n) return { err: `곡 창고가 ${ST.length}곡이라 ${Z.name} (${Z.n}곡)은 못 내요 · 규모를 낮추거나 곡을 모을 곳을 골라 주세요` };
    const cost = albPlanCost(x, r.cs, r.src);
    if (cost > 0 && coM(t, coGF(g)) < cost) return { err: `자본금이 ${fmtWon(cost - coM(t, coGF(g)))} 모자라요` };
    coOut(t, cost, '기획 · 데모곡', coGF(g)); g.debt += cost;
    x.cs = r.cs; x.src = r.src; x.taken = (coStkBox(t, coGF(g)) || { songs: [] }).songs.map(z => z.title);
    //   v371: 곡 창고 곡은 모두 후보 · 창고 밖 곡은 A&R 팀장이 거른다 (coAlbCands). 기획 창에서 고른 창고 곡 (v.stk)은 회의에 체크된 채로 (a.pre)
    const demos = r.src.length ? albDemos(s, x) : [], j = coAnrLead(s, coGF(g)), A = coAlbCands(s, t, g, x, demos, ST, j);
    const pre = String(v.stk || '').split(',').filter(Boolean).map(Number).filter(id => A.five.some(z => z.sid === id)).slice(0, N);
    g.lastPlan = { cs: r.cs.slice(), src: r.src.slice(), size: k0 || (g.lastPlan && g.lastPlan.size) || undefined };
    if (!A.five.length) { g.alb = null; return { log: `「${g.name}」 ${coAlbWord(g, d.debut)} 기획: ${albDemoSay(r.cs, demos)}이 모였지만 ${j ? `A&R 팀장 ${josa(j.name, '이가')} 모두 떨어뜨렸다.` : '실을 곡이 없다.'} ${coLater(s, g)}${cost ? ` (${fmtWon(cost)})` : ''}` }; }
    g.alb = { cs: r.cs, src: r.src, n: ST.length + demos.length, stk: ST.length, five: A.five, cut: A.cut, pre, by: j ? j.id : null, anrN: 0, at: s.t, size: k0 || undefined, def: k0 ? undefined : def };
    g.cbQ = true; g.nextCb = 99;
    queueEv(s, 'co_pick', it ? albSz(it.z).pl : 1, { gid: g.id, debut: d.debut }, true); // v396: 디지털 싱글로 잡힌 컴백은 기획 달이 없어 이달에 바로 고른다
    return { log: `「${g.name}」 ${coAlbWord(g, d.debut)} 기획을 마쳤다${Z ? ` (${Z.name})` : ''}. ${ST.length ? `곡 창고 ${ST.length}곡${demos.length ? '에 ' : '이 후보에 올랐다.'}` : ''}${demos.length ? `${albDemoSay(r.cs, demos)}이 모였다. ${j ? `A&R 팀장 ${josa(j.name, '이가')} ${A.cut.length ? `${A.cut.length}곡을 떨어뜨렸다.` : '모두 올렸다.'}` : '내가 직접 들어 본다.'}` : ''}${cost ? ` (${fmtWon(cost)})` : ''}` };
  },
});
SONG_CB.coT = (s, d, c) => askTitle(s, 'coSelf', { title: songTitle(c), what: `'${c}' 컨셉 「${(coGroup(s, d.gid) || {}).name}」 타이틀곡의`, c, gid: d.gid });
TITLE_CB.coSelf = (s, d) => {
  const g = coGroup(s, d.gid);
  if (!g || !coOn(s)) return '';
  const q = lv(me(s), 'compose') * 0.9 + U.normal(0, 5) + cmBonus(s, d.c);
  return coStartAlbum(s, g, { mine: true, c: d.c, title: d.title, q, price: 0 });
};
// 업계 작곡가의 컨셉 숙련도 (처음 볼 때 정한다): 잘하는 컨셉 한두 개는 높고 나머지는 낮다
//   v326: 사람 번호로 정한다 (npc.js wCmOf — 세계 작곡가의 곡과 겨룰 때 진짜 사람이 아니어도 같은 값)
function coCm(x) {
  if (!x.cm && typeof wCmOf === 'function' && x.id) x.cm = wCmOf(x.id);
  if (!x.cm) { x.cm = {}; const top = U.shuffle(TRENDS).slice(0, U.int(1, 2)); for (const c of TRENDS) x.cm[c] = top.includes(c) ? U.int(45, 90) : U.int(0, 40); }
  return x.cm;
}
// ② 선정 (v153): A&R 팀장이 추린 다섯 곡(팀장이 없으면 모인 곡 전부)에서 실을 세 곡을 체크하고 타이틀곡을 하나 찍는다
// 곡마다 작곡가 작곡 레벨(범위) · 완성도(5단계) · 컨셉 · 그 컨셉 숙련도(5단계) · 곡값이 보인다. 보는 눈은 나와 A&R 팀장 중 좋은 쪽
// 곡을 정할 때 드는 돈: 타이틀곡 값 (+ 편곡 · 작사를 밖에 맡기면 그 값). 앨범 제작비는 발매 때 나간다
function coPickCost(s, g, picks, ti, pol, k) { const x = coAlbX(s, g); return albSongCost(picks, ti) + coPolPayK(s, x, pol, k); }
// v372: 편곡 · 작사 외주비는 앨범 규모 배수 한 번 (기획-v372.md 14절 — 곡마다 받지 않는다)
function coPolPayK(s, x, pol, k) { return albPolPay(s, coPolX(x, k), pol); }
function coPolX(x, k) { return Object.assign({}, x, { polM: albSz(k).cost }); } // 켄고 검수: 회의 창의 편곡자 · 작사가 값 · CEO 판단도 같은 배수로
// 편곡자 · 작사가 후보 (앨범마다 한 번 정해 둔다)
function coPolC(s, g) { return g.alb.polC || (g.alb.polC = albPolCands(s, g.lastPol)); }
// 사내 프로듀서에게 편곡 · 작사 시키기 (v166): 그룹 전담이 아닌 사내 프로듀서(일 없는 사람)는 이름을 찍어 맡길 수 있다 (곡값이 따로 안 든다)
// v173: '회사에서 편곡한다 · 작사한다'(일 없는 사내 프로듀서들이 같이, 평균의 85%)는 없앴다. 사내 프로듀서를 직접 찍는 것보다 나은 점이 없어서. 대신 '따로 맡기지 않는다'
// 돈이 안 드는 칸에는 돈 이야기를 하지 않는다 (오른쪽에 값이 없으면 안 드는 것)
function coProdIdle(s) { const t = coT(s); return coStaff(s, 'prod', 'music').filter(P => !coProdDed(t, P)); }
function coPolBase(s) {
  const L = coProdIdle(s), out = { arr: [], lyr: [] };
  for (const [k, n, sk] of [['arr', '편곡', 'compose'], ['lyr', '작사', 'lyric']]) {
    out[k].push({ v: '', label: '따로 맡기지 않는다' }); // v378: 설명 ('조금만 다듬어진다')은 백과사전 (music.js MY_ALB_SD)
    for (const P of L.filter(P => has(P, sk))) out[k].push({ v: 'in:' + P.id, label: `사내 프로듀서 ${P.name}`, sub: `${SKILLS[sk].n} ${lvi(P, sk)}레벨` });
  }
  return out;
}
function coPickRead(g, v) { const a = g.alb, idx = a.five.map((x, i) => i).filter(i => albOn(v, 'p' + i)), ti = v.ti ? +String(v.ti).slice(1) : -1; return { idx, ti: idx.includes(ti) ? ti : -1, pol: albPolRead(v) }; }
E({
  id: 'co_pick', cat: (s, d) => { const g = coGroup(s, d.gid); return g && g.lf ? '앨범 회의' : '컴백 회의'; }, tag: 'career',
  title: (s, d) => { const g = coGroup(s, d.gid); return `「${g ? g.name : ''}」 실을 곡 · 타이틀곡`; },
  cond: s => coOn(s),
  init(s, d) { const g = coGroup(s, d.gid); if (!g || !g.alb || !g.alb.five || !g.alb.five.length) { d.skip = true; return; } coPolC(s, g); },
  //   v371: 팀장 심사에서 떨어진 곡 (누르면 제목 · 출처 · 까닭)
  html: (s, d) => { const g = coGroup(s, d.gid), C = g && g.alb && g.alb.cut; return coMeetHTML(s, d, 'co_pick') + (C && C.length && typeof popBtnHTML === 'function' ? `<div class="co-last">${popBtnHTML(`✂️ 팀장 심사 탈락 ${C.length}곡`, `<div class="alb-mk"><div class="alb-h">팀장 심사 탈락</div><div class="alb-songs">${C.map(z => `<div class="alb-sg"><span class="alb-tag">${U.esc(coSrcTag(z.src))}</span><b>「${U.esc(z.t)}」</b><span>${U.esc(z.why)}</span></div>`).join('')}</div></div>`)}</div>` : ''); },
  text: (s, d) => {
    const g = coGroup(s, d.gid), a = g.alb, j = a.by && s.people[a.by], k = coPickSz(a), Z0 = albSz(a.size), need = k ? albSz(k).n : 0, n = a.five.length;
    //   v371: 곡 창고로 모은 앨범 (a.stk)은 창고 곡 · 창고 밖 곡 수
    //   v373: 후보 가운데 창고 곡 · 그 밖의 곡을 후보에서 바로 센다 (사용자 2026-12-18 "-7곡은 뭐임")
    const ns = a.five.filter(z => z.src === 'stk').length, ne = n - ns, cut = (a.cut || []).length;
    //   v372: 앨범 규모 · 실을 곡 수. 후보가 모자라면 낮추거나 미룬다 (사용자 2026-12-17 세 번째 답 — 모자란 곡을 채우지 않는다)
    const SG = pdSug(s, g), pdN = SG ? `전담 프로듀서 ${josa(SG.P.name, '이가')} 실을 곡과 타이틀곡을 골라 왔다. ` : ''; // v405
    const how = pdN + (coPickShort(a) ? `후보가 ${a.five.length}곡이라 ${Z0.name} (${Z0.n}곡)은 낼 수 없다. 규모를 낮춰 ${need}곡을 체크하거나 ${d.debut ? '데뷔' : g.lf ? '앨범' : '컴백'}을 미루자.` : `${n < 3 ? `후보가 ${n}곡이라 디지털 싱글만 낼 수 있다. ` : ''}앨범 규모를 고르고 그만큼 실을 곡을 체크하자.${n >= 3 ? ' 그중 타이틀곡을 하나 찍자.' : ''}`);
    const pay = `지금은 타이틀곡 값 · 외주비만 낸다 · 제작비는 발매 때 나간다 · 자본금 ${fmtWon(coM(coT(s), coGF(g)))}`;
    if (a.stk != null) return `「${g.name}」 ${coAlbWord(g, d.debut)}에 실을 곡을 정할 차례다.\n\n${[ns ? `곡 창고에서 ${ns}곡` : '', ne ? `${ns ? '그 밖에 ' : ''}모은 ${ne + cut}곡 가운데 ${ne}곡` : ''].filter(Boolean).join(', ')}이 올라왔다.${j && cut ? (ne ? ` A&R 팀장 ${josa(j.name, '이가')} ${cut}곡을 떨어뜨렸다.` : ` ${ns ? '그 밖에 ' : ''}모은 ${cut}곡은 A&R 팀장 ${josa(j.name, '이가')} 모두 떨어뜨렸다.`) : ''} ${how}${cTireNote(g, a.five)}\n\n${pay}`;
    return `「${g.name}」 ${coAlbWord(g, d.debut)}에 실을 곡을 정할 차례다.\n\n${j && a.n > a.five.length ? (a.anrN > 1 ? `A&R 팀 ${a.anrN}명이 모은 데모곡 ${a.n}곡 가운데 팀장 ${josa(j.name, '이가')} ${a.five.length}곡을 추려 왔다.` : `모인 데모곡 ${a.n}곡 가운데 A&R 팀장 ${josa(j.name, '이가')} ${a.five.length}곡을 추려 왔다.`) : `모인 데모곡 ${a.n}곡을 직접 들어 봤다.`} ${how}${cTireNote(g, a.five)}\n\n${pay}`;
  },
  // v165: 편곡자 · 작사가를 따로 고른다 (그룹마다 지난번 고른 사람이 찍혀 있다, g.lastPol)
  form: (s, d) => { const g = coGroup(s, d.gid), a = g.alb, k = coPickSz(a), x = coAlbX(s, g), xs = {}; for (const z of ALB_SZ) xs[z] = coPolX(x, z); return coSizeFields(s, g, x, k, a.five.length).concat(g.alb.five.map((x, i) => ({ k: 'p' + i, type: 'check', label: x.title }))).concat( /* v373: 외주비는 고른 규모마다 (xs — 규모 칸을 바꾸면 ui.js가 값을 바꾼다) */albPolFields(s, coPolX(x, k || 'sg'), coPolC(s, g), (pdSug(s, g) || {}).pol || g.lastPol, coPolBase(s), q => coViewer(s, 'anr', q, coGF(g)), xs, k || 'sg')); },
  tbl: (s, d) => {
    const g = coGroup(s, d.gid), v = coViewer(s, 'anr', 'compose', coGF(g)), pre = g.alb.pre || [], st = g.alb.stk != null, P = coGProd(s, g), SG = pdSug(s, g);
    const rows = g.alb.five.map((x, i) => { const c = x.mine ? me(s) : x.cid && s.people[x.cid], tag = cTag(s, x.c, g.sig), sn = x.src === 'stk' ? (x.un ? '미배정' : '창고') : x.src === 'in' && P && x.cid === P.id ? '전담' : coSrcTag(x.src), lf = x.src === 'stk' ? coStkLeft(s, { at: x.at, g: x.un ? '' : g.id }) : null; return { k: 'p' + i, on: SG ? SG.p.includes(i) : !!x.sid && pre.includes(x.sid), ro: !!SG && SG.ti === i, tr: x.c === s.trend, sig: x.c === g.sig, cells: {
      s: [sn, sn], l: [lf == null ? 99 : lf, lf == null ? '-' : `${lf}달`], // v371: 출처 · 창고 곡의 남은 달
      t: [x.title, `「${x.title}」`], by: [albBy(s, x), albBy(s, x)], c: [x.c, `${x.c}${tag ? ` (${tag})` : ''}${cTireTi(g, x.c)}`], lv: c ? coCellLv(v, c, 'compose', !!x.mine || x.src === 'mem' || x.src === 'in') : [-1, '?'], // v269 cTireTi: 타이틀로 내면 팬이 빠지는 분위기 (설명은 창 글 cTireNote)
      q: coCellG(grade5(v, x.q, 'q', 'compose'), 'q'), m: x.m == null ? [-1, '-'] : coCellG(grade5(v, x.m, 'pot', 'compose')), p: [x.price, x.price ? fmtWon(x.price) : '-'] } }; });
    return { cols: [['t', '제목'], ['by', '작곡가'], ['c', '컨셉'], ['lv', '작곡 레벨'], ['q', '완성도'], ['m', '컨셉 숙련도'], ['p', '곡값']].concat(st ? [['s', '출처'], ['l', '남은 달']] : []), rows, radio: { k: 'ti', n: '타이틀' }, sort: ['q', -1], flt: ['q'] }; // v368: 완성도로 거르기 (사용자 2026-12-17 답 5)
  },
  sum: (s, d, v) => { const g = coGroup(s, d.gid), k = coPickSz(g.alb, v), Z = albSz(k), r = coPickRead(g, v), ti = r.ti >= 0 ? r.ti : Z.n === 1 && r.idx.length === 1 ? r.idx[0] : -1, P = r.idx.map(i => g.alb.five[i]); return `${Z.name} ${Z.n}곡 · 체크 ${r.idx.length}곡${ti >= 0 ? ` · 타이틀 「${g.alb.five[ti].title}」` : ''} · 지금 드는 돈 ${fmtWon(coPickCost(s, g, P, ti >= 0 ? g.alb.five[ti] : null, r.pol, k))}${(due => due ? ` · 제작비 ${fmtWon(due)} (발매 때)` : '')(k ? coAlbDue(coAlbX(s, g), k) : 0)} · 자본금 ${fmtWon(coM(coT(s), coGF(g)))}`; },
  // 두 번 미루면 추려 둔 곡들은 다른 회사로 넘어가고, 다음에는 기획부터 다시 한다
  cancel: (s, d) => { const g = coGroup(s, d.gid); if (!g) return ''; const a = g.alb; if (a) { a.wait = (a.wait || 0) + 1; if (a.wait >= 2 || coPickShort(a)) { g.alb = null; coStkUse(coT(s), g, [], a.five, s.t); } } /* v372: 후보가 모자라 미루면 다음 달에 기획부터 (그사이 창고에 든 곡도 후보가 되게) */ if (a && !g.alb && coPickShort(a) && !g.proj) { coLater(s, g); g.cbQ = false; g.nextCb = 1; return `「${g.name}」 후보 곡이 모자라 ${g.lf ? '앨범' : d.debut ? '데뷔' : '컴백'}을 다음 달로 미뤘다. 다음에는 기획부터 다시 한다.`; } return coLater(s, g) + (a && !g.alb ? (a.stk != null ? (a.five.length > a.stk ? ' 창고 곡은 창고에 남고, 그 밖의 곡들은 다른 회사로 넘어갔다.' : '') : ' 추려 둔 곡들은 다른 회사로 넘어갔다.') : ''); }, // v371: 창고 곡은 회의가 끝나면 창고에 그대로 남는다
  cancelT: (s, d) => { const g = coGroup(s, d.gid); return g && coCbManual(s, coT(s), g) ? '나중에 한다' : d.debut ? '데뷔를 미룬다' : g && g.lf ? '앨범을 미룬다' : '컴백을 미룬다'; },
  // 자동 플레이: 싼 곡 세 곡, 그중 하나를 타이틀로
  fbtn: (s, d) => { const g = coGroup(s, d.gid), SG = g && pdSug(s, g); return SG ? [{ t: '프로듀서 안대로', f: s => { const a = g.alb, need = albSz(coPickSz(a)).n; if (SG.p.length !== need || coM(coT(s), coGF(g)) < coPickCost(s, g, SG.p.map(i => a.five[i]), a.five[SG.ti], SG.pol, coPickSz(a))) { fireEvent(s, 'co_pick', d); return ''; } a.sel = { p: SG.p.slice(), ti: SG.ti, pol: SG.pol }; if (g.lastPlan) g.lastPlan.size = coPickSz(a); a.size = coPickSz(a); return coAlbGo(s, g, `전담 프로듀서 ${SG.P.name}`); } }] : []; }, // v405
  sim: (s, d) => { const g = coGroup(s, d.gid), SG = pdSug(s, g), F = g.alb.five, k = coPickSz(g.alb), v = { size: k }; if (SG && SG.p.length === albSz(k).n) { SG.p.forEach(i => v['p' + i] = true); v.ti = 'p' + SG.ti; Object.assign(v, SG.pol); return v; } const I = U.shuffle(F.map((x, i) => i).sort((a, b) => F[a].price - F[b].price).slice(0, albSz(k).n)); I.forEach(i => v['p' + i] = true); v.ti = 'p' + I[0]; return v; }, // v372: 규모만큼
  submit(s, d, v) {
    const g = coGroup(s, d.gid), t = coT(s), a = g.alb, k = coPickSz(a, v), r = coPickRead(g, v);
    if (!k) return { err: '실을 곡이 없어요 · 미뤄 주세요' };
    if (v.size && ALB_SIZE[v.size] && ALB_SIZE[v.size].n > a.five.length) return { err: `후보가 ${a.five.length}곡이라 ${albSz(v.size).name} (${albSz(v.size).n}곡)은 못 내요 · 규모를 낮춰 주세요` };
    const need = albSz(k).n; // v372: 앨범 규모의 곡 수 (디지털 싱글은 체크한 곡이 곧 타이틀곡)
    if (r.idx.length !== need) return { err: `${josa(albSz(k).name, '은는')} ${need}곡이에요 · 실을 곡을 ${need}곡 체크해 주세요 (지금 ${r.idx.length}곡)` };
    if (need === 1) r.ti = r.idx[0];
    if (r.ti < 0) return { err: '체크한 곡 가운데 타이틀곡을 하나 찍어 주세요' };
    const cost = coPickCost(s, g, r.idx.map(i => a.five[i]), a.five[r.ti], r.pol, k);
    if (coM(t, coGF(g)) < cost) return { err: `자본금이 ${fmtWon(cost - coM(t, coGF(g)))} 모자라요` };
    a.size = k; a.sel = { p: r.idx, ti: r.ti, pol: r.pol }; g.lastPol = Object.assign({}, r.pol); if (g.lastPlan) g.lastPlan.size = k; // v373: 다음 회의에 처음 찍혀 있을 규모
    // 내가 쓴 곡이 타이틀이면 제목을 직접 짓는다
    if (a.five[r.ti].mine) { askTitle(s, 'coAlb', { title: a.five[r.ti].title, what: `「${g.name}」 타이틀곡의`, gid: g.id }); return { log: '' }; }
    return { log: coAlbGo(s, g) };
  },
});
TITLE_CB.coAlb = (s, d) => { const g = coGroup(s, d.gid); if (!g || !coOn(s) || !g.alb || !g.alb.sel) return ''; g.alb.five[g.alb.sel.ti].title = d.title; return coAlbGo(s, g); };
// 선정이 끝나면: 돈을 치르고, 편곡 · 작사 한 달 + 녹음 한 달 뒤에 성적이 나온다. boss: 전담 프로듀서가 정했으면 그 이름 (v155)
function coAlbGo(s, g, boss) {
  const t = coT(s), a = g.alb, x = coAlbX(s, g), picks = a.sel.p.map(i => a.five[i]), ti = a.five[a.sel.ti], k = albSzK(a.size), Z = albSz(k); // v372: 앨범 규모
  const songs = albSongCost(picks, ti), polC = coPolPayK(s, x, a.sel.pol, k);
  coOut(t, songs, '곡값', coGF(g)); coOut(t, polC, '편곡 · 작사', coGF(g));
  g.debt += songs + polC;
  for (const d of picks) { const c = d.cid && s.people[d.cid]; if (c && c.ind) { meetAt(s, c, `「${g.name}」 「${d.title}」`, 'agency'); bond(s, c, d === ti ? 3 : 1); const cm = coCm(c); cm[d.c] = Math.min(100, cm[d.c] + (100 - cm[d.c]) * (d === ti ? 0.06 : 0.02)); } }
  const pol = albPolish(s, x, a.sel.pol), side = picks.filter(d => d !== ti); pol.dq += tqAlbCo(s, t, g); /* v403: 트레이너 몫 (monthly.js) */ { const z = coRsM(s, coGF(g), 'mx'); pol.dq += z; pol.da = (pol.da || 0) + z; } /* v479: 녹음 · 믹싱 기술은 수록곡까지 */ if (g.solo ? g.lbType === 'idol' /* 레이블 솔로는 kind가 'band' */ : g.kind !== 'band') msStage(s, pol, g.solo ? 'solo' : 'idolg', g.id, coGFans(g), g.solo ? null : coStaff(s, 'trainer', coGF(g)).filter(z => z.co.k === 'dance').sort((p, q) => lv(q, 'dance') - lv(p, 'dance'))[0]); /* v513: 안무가 · 세션 · v528: 우리 댄스 트레이너 (npc.js) */ // v173: '회사에서 편곡 · 작사'가 없어져 맡기지 않은 쪽은 조금만 다듬어진다
  for (const id of [pol.aid, pol.lid]) { const c = id && s.people[id]; if (c) { meetAt(s, c, `「${g.name}」 「${ti.title}」`, 'agency'); bond(s, c, 2); } }
  const o = { gid: g.id, mine: !!ti.mine, c: ti.c, title: ti.title, q: ti.q + pol.dq, price: songs, cid: ti.cid || null, side: side.length ? side.reduce((n, d) => n + d.q, 0) / side.length + (pol.da || 0) : null, /* v379: 수록곡도 편곡 몫만큼 */ due: coAlbDue(x, k), sz: k, sub: side.filter(d => d.mine).map(d => d.title), mk: albMk(s, a, picks, ti, pol, boss || '대표') };
  const left = coRelIn(s, g, k); // v396: 디지털 싱글은 기획부터 석 달
  coStkUse(t, g, picks, a.five, s.t, s, boss); // v371: 실은 창고 곡만 창고에서 뺀다 (나머지는 그대로 · 회의 중에 기한이 지난 곡은 돌려보낸다)
  g.alb = null; g.cbQ = false; g.nextCb = 99; g.rel = s.t + left; g.relN = left; g.relSz = k; // v372: 규모만큼 만든다 · v379: 편곡 · 연습 · 녹음 (싱글 넉 달 · 미니 다섯 달 · 정규 여섯 달 — 기획 한 달까지 5 · 5 · 6 · 7달)
  queueEv(s, 'co_res', left, o, true);
  return `${boss ? `${josa(boss, '이가')} ` : ''}「${g.name}」 ${coAlbKind(g, !g.debuted)} ${albSzName(k)}에 ${Z.n > 1 ? `실을 ${Z.n}곡을` : '낼 곡을'} 정했다. ${Z.n > 1 ? '타이틀곡은 ' : ''}${ti.mine ? '내가 쓴' : `${albBy(s, ti)}의`} 「${ti.title}」 ('${ti.c}' 컨셉). 편곡 · 연습 · 녹음을 거쳐 ${albMonW(left)} 뒤에 나온다.${songs + polC ? ` (${fmtWon(songs + polC)})` : ''}`;
}
// 놓친 곡 (v153 → v382: 지어낸 순위가 아니라 실제): 우리 회사가 떨어뜨렸거나 (그달 남긴 곡 가운데 하나보다 좋았던 곡만) 창고에 두었다가 기한이 지나 돌려보냈거나 플레이어가 고르지 않은 · 돌려보낸 곡을 다른 회사 가수가 내서 차트에 올랐다 (walbum.js waLost — 그 주의 실제 순위)
//   d: { title, by 작곡가, n 가수, an 회사, z 앨범 규모, ti 타이틀인가, r 순위, w 떨어뜨린 사람, y 까닭 (album.js stkBack), t 그달 }
function coLostWho(d) { return d.y === 'r' ? '플레이어가 돌려보낸' : d.y === 'x' ? '곡 창고에 두었다가 돌려보낸' : d.y === 'c' ? `${d.w ? josa(d.w, '이가') : '플레이어가'} 고르지 않은` : `${d.w ? `A&R ${d.y === 'u' ? '담당자' : '팀장'} ${josa(d.w, '이가')}` : 'A&R 팀이'} 떨어뜨린`; }
E({
  id: 'co_lost', cat: '업계 소식', title: '놓친 곡', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { if (!d.n) d.skip = true; }, // 예전 저장의 예약 (지어낸 순위)은 건너뛴다
  text: (s, d) => { const a = ymOfT(s, d.t), y = calY(s) - a.y; return `${y <= 0 ? '올해' : y === 1 ? '지난해' : `${a.y}년`} ${a.m}월에 ${coLostWho(d)} ${josa(`「${d.title}」`, '이가')} ${d.n}${d.an ? ` (${d.an})` : ''}의 ${albSzName(d.z)} ${d.ti ? '타이틀곡' : '수록곡'}으로 나와 차트 ${d.r}위에 올랐다. (작곡 ${d.by})`; },
  ch: (s, d) => [{ t: '확인', f: () => `${coLostWho(d)} ${josa(`「${d.title}」`, '이가')} ${d.n}의 곡으로 나와 차트 ${d.r}위에 올랐다.` }],
});
// ───── 전담 프로듀서 (v155) ─────
// 사내 프로듀서를 그룹에 붙이면 ① 기획 · ② 데모곡 확보 · ④ 선정을 나 대신 한다. 돈은 자본금으로 쓰고, A&R 심사는 그대로 거친다
// 컨셉: 자기 컨셉 숙련도 · 그룹에 어울리는 정도 · 대표 컨셉 · 유행. 곡을 모을 곳: 자본금에 맞춰. 곡 고르기: 자기 듣는 귀로
function coFitV(s, g, c) { const w = coFitWord(s, g, c); return w === '잘 어울린다' ? 12 : w === '안 어울린다' ? -25 : w === '나이에 안 맞는다' ? -80 : 0; }
function coProdPlan(s, g, P) {
  const t = coT(s), x = coAlbX(s, g), cm = coCm(P);
  const R = TRENDS.map(c => ({ c, v: cm[c] * 0.4 + coFitV(s, g, c) + (c === g.sig ? 15 : 0) + (c === s.trend ? 10 : 0) - (cRunN(g, c) >= C_TIRE_N - 1 ? 99 : 0) + U.normal(0, 6) })).sort((a, b) => b.v - a.v); // v269: 같은 분위기 네 번째부터 팬이 빠져서 그 앞에서 피한다 (예전 -40은 대표 컨셉 · 유행이 겹치면 또 골랐다. 99면 사실상 안 고른다)
  const it = cpNow(g); // v396: 반기 계획의 컨셉 · 규모
  let cs = [it && it.c || R[0].c], src = (x.anrJ ? [] : ['open']).concat(albWriters(x).length ? ['mem'] : [], x.inh.length ? ['in'] : []); // v371: A&R 팀이 있으면 외부 공모 대신 곡 창고
  const sz = it ? it.z : coSizeAuto(s, g, x), SZ = albSz(sz); // v372: 앨범 규모 (기획-v372.md 17절)
  const cost = k => ALB_SRC.find(z => z.k === k).cost[x.tier], spare = () => coM(t, coGF(g)) - coAlbDue(x, sz) - albPlanCost(x, cs, src);
  if (!it && R[1].v > R[0].v - 6 && spare() > albPlanFee(x) * 15) cs.push(R[1].c);
  if (spare() > cost('name') * 10) src.push('name');
  if (x.tier >= 2 && spare() > cost('camp') * 12 && U.chance(0.5)) src.push('camp');
  // 돈이 모자라면 돈 드는 것은 다 뺀다
  if (coM(t, coGF(g)) < albPlanCost(x, cs, src)) { cs = cs.slice(0, 1); src = src.filter(k => !cost(k)); }
  const pay = albPlanCost(x, cs, src);
  coOut(t, pay, '기획 · 데모곡', coGF(g)); g.debt += pay;
  x.cs = cs; x.src = src; x.taken = (coStkBox(t, coGF(g)) || { songs: [] }).songs.map(z => z.title);
  const demos = src.length ? albDemos(s, x) : [];
  // 프로듀서 자기 곡은 심사 없이 올라간다 (v371: 곡 창고 곡은 모두 · 창고 밖 곡은 A&R 팀장이 거른다 — coAlbCands)
  for (const d of demos) if (d.cid === P.id) d.pass = true;
  const j = coAnrLead(s, coGF(g)), ST = coStkCands(s, t, g, SZ.n), A = coAlbCands(s, t, g, x, demos, ST, j, P.id);
  if (!A.five.length) { g.alb = null; g.cbQ = false; g.nextCb = 3; cpLate(s, g, 3); addLog(s, `전담 프로듀서 ${josa(P.name, '이가')} 「${g.name}」 ${coAlbWord(g, !g.debuted)}을 기획했지만 실을 곡이 없어 석 달 뒤로 미뤘다.${pay ? ` (${fmtWon(pay)})` : ''}`, 'career'); return; }
  g.alb = { cs, src, n: ST.length + demos.length, stk: ST.length, five: A.five, cut: A.cut, by: j ? j.id : null, anrN: 0, auto: s.t + (it ? albSz(sz).pl : 1), prod: P.id, at: s.t, size: sz };
  addLog(s, `전담 프로듀서 ${josa(P.name, '이가')} 「${g.name}」 ${coAlbWord(g, !g.debuted)}을 기획했다 (${SZ.name}). ${ST.length ? `곡 창고 ${ST.length}곡${demos.length ? '에 ' : '을 올렸다.'}` : ''}${demos.length ? `${albDemoSay(cs, demos)}을 모았다.` : ''}${pay ? ` (${fmtWon(pay)})` : ''}`, 'career');
  if (g.alb.auto <= s.t) coProdPick(s, g); // v396: 디지털 싱글
}
// 기획 한 달 뒤: 프로듀서가 다섯 곡에서 세 곡과 타이틀곡을 고른다 (타이틀곡은 회사 형편에 맞는 곡 가운데)
function coProdPick(s, g) {
  const t = coT(s), a = g.alb, P = coGProd(s, g);
  // 그사이 프로듀서를 떼거나 바꿨으면: 바꾼 사람이 다음 달에 고르고, 뗐으면 내가 고른다
  if (!P || P.id !== a.prod) { a.auto = 0; coMeeting(s, g, true); return; }
  const x = coAlbX(s, g), sd = albEarOf(P) / Math.max(0.2, pdCoOv(s, t, P)), fit = c => Math.min(0, coFitV(s, g, c)) * 0.6;
  const R = a.five.map((d, i) => ({ i, d, v: d.q + U.normal(0, sd) + (a.cs.includes(d.c) ? 10 : 0) + fit(d.c) + (d.cid === P.id ? 4 : 0) })).sort((p, q) => q.v - p.v);
  // v269: 네 번째가 될 분위기 곡은 타이틀로 안 찍는다 (그런 곡만 있으면 그대로). 수록곡으로는 그대로 싣는다 (분위기는 타이틀만 센다)
  const RT = R.slice().sort((p, q) => (q.v - (coStaleC(g, q.d.c) ? 99 : 0)) - (p.v - (coStaleC(g, p.d.c) ? 99 : 0)));
  const ok = z => z.d.price <= Math.max(0, coM(t, coGF(g)) - x.prod * 0.5), cheap = R.slice().sort((p, q) => p.d.price - q.d.price)[0], ti = RT.find(ok) || cheap;
  //   켄고 검수: 가장 싼 곡도 자본금으로 못 사면 미룬다 (자본금이 0 아래로 가지 않게)
  if (!RT.find(ok) && cheap.d.price > coM(t, coGF(g))) { g.alb = null; g.cbQ = false; g.nextCb = 3; cpLate(s, g, 3); coStkUse(t, g, [], a.five, s.t); addLog(s, `전담 프로듀서 ${josa(P.name, '이가')} 「${g.name}」 앨범을 석 달 뒤로 미뤘다. 살 수 있는 타이틀곡이 없다.`, 'career'); return; }
  const sz = coSizeDown(s, g, x, coPickSz(a), ti.d.price), sel = [ti].concat(R.filter(z => z !== ti).slice(0, albSz(sz).n - 1)); // v372: 규모만큼 (후보가 모자라면 낼 수 있는 규모로 낮춘다)
  a.size = sz; a.sel = { p: sel.map(z => z.i), ti: ti.i, pol: x.tier >= 2 && coM(t, coGF(g)) > albPolCost(x) * albSz(sz).cost * 10 + coAlbDue(x, sz) };
  const cm = coCm(P); cm[ti.d.c] = Math.min(100, cm[ti.d.c] + (100 - cm[ti.d.c]) * 0.04);
  if (pdAsk(s, t, g)) { a.sug = { p: a.sel.p, ti: a.sel.ti, pol: pdPol(s, g, x, a.sel.pol, sz), by: P.id }; delete a.sel; a.auto = 0; queueEv(s, 'co_pick', 0, { gid: g.id, debut: !g.debuted }, true); qFront(s, ['co_pick']); return; } // v405: 본부 · CEO에게 맡기지 않았으면 대표가 확정한다 (고른 곡이 체크된 창)
  addLog(s, coAlbGo(s, g, `전담 프로듀서 ${P.name}`), 'career');
}
E({
  id: 'co_prod_set', cat: '전담 프로듀서', tag: 'career',
  title: (s, d) => `「${(coGroup(s, d.gid) || {}).name || ''}」 전담 프로듀서`,
  cond: s => coOn(s),
  init(s, d) { if (!coGroup(s, d.gid)) d.skip = true; },
  text: (s, d) => { const g = coGroup(s, d.gid), P = coGProd(s, g); return `「${g.name}」 앨범을 맡길 사내 프로듀서를 정한다.\n\n지금: ${P ? P.name : '없음'} · 대표 컨셉 '${g.sig}'${g.cbQ && !(g.alb && g.alb.auto) ? '\n\n지금 준비 중인 앨범은 하던 대로 가고, 다음 앨범부터 맡는다.' : ''}`; },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), coJobCols('prod').concat([['nt', '맡은 팀']]), '이 사람에게 맡긴다'); },
  ch: (s, d) => {
    const g = coGroup(s, d.gid), t = coT(s);
    return coStaff(s, 'prod', 'music').map(P => { const O = pdCoG(t, P).filter(y => y !== g), nt = [g.prod === P.id ? '지금 전담' : '', O.length ? O.map(y => `「${y.name}」`).join(' ') : '', (O.length + 1) / coRsW(s, P) > PDX.n ? '과중' : ''].filter(Boolean).join(' · '); return { pid: P.id, row: Object.assign(coJobRow(s, P, 'prod'), { nt: [O.length, nt] }), t: P.name + (g.prod === P.id ? ' (지금 전담)' : ''), h: coStaffLine(P) + (nt ? ` · ${nt}` : ''), ok: s => g.prod !== P.id, f: s => { g.prod = P.id; return `「${g.name}」 전담 프로듀서로 ${josa(P.name, '을를')} 붙였다.${(O.length + 1) / coRsW(s, P) > PDX.n ? ` 맡은 팀이 ${O.length + 1}팀이라 과중이다.` : ''}`; } }; })
      .concat(g.prod ? [{ t: '떼어 낸다', f: s => { g.prod = null; return `「${g.name}」 전담 프로듀서를 뗐다.`; } }] : [])
      .concat([{ t: '그대로 둔다', no: 1, f: () => '' }]);
  },
});
// 예전 세이브에서 제목을 짓던 중이면 예전 방식으로 바로 낸다 (v152까지: 고르자마자 한 달 뒤 발매)
function coStartAlbum(s, g, o) {
  const t = coT(s), prod = coProdCost(t, g);
  coOut(t, prod, '앨범 제작비', coGF(g)); if (o.price) coOut(t, o.price, '곡값', coGF(g));
  g.debt += prod + (o.price || 0);
  g.cbQ = false; g.nextCb = 99;
  let by = '내가 쓴';
  if (o.cid) { const c = s.people[o.cid]; if (c) { by = `${c.name}의`; meetAt(s, c, `「${g.name}」 「${o.title}」`, 'agency'); bond(s, c, 3); const cm = coCm(c); cm[o.c] = Math.min(100, cm[o.c] + (100 - cm[o.c]) * 0.06); } }
  queueEv(s, 'co_res', 1, Object.assign({ gid: g.id }, o), true);
  return `「${g.name}」 ${g.lf ? `${coAlbKind(g, !g.debuted)} 앨범` : g.debuted ? '컴백' : '데뷔'} 준비를 시작했다. 타이틀곡은 ${by} 「${o.title}」 ('${o.c}' 컨셉). (제작비 ${fmtWon(prod + (o.price || 0))})`;
}
// 그룹 실력: 아이돌은 포지션(메인보컬·메인래퍼·비주얼)과 멤버 평균, 밴드는 파트 실력 평균과 보컬
//   v315: 활동을 쉬는 멤버(music.js gHz)는 빼고 센다 (모두 쉬면 그대로). 쉬는 멤버의 포지션은 남은 사람 가운데 그 일을 가장 잘하는 사람이 (gPosAt)
//   v502: 혼자 활동하는 가수는 플레이어의 솔로와 같은 식 (music.js soloScore — 보컬형 · 래퍼형 · 퍼포먼스형 가운데 가장 잘하는 쪽). 그룹 식은 혼자서 랩 · 춤 · 예능까지 다 봐서 노래만 하는 가수가 낮게 나온다
function coSoloPw(x) { const one = k => soloOne(lv(x, k)) + soloDanceB(x); return 0.85 * Math.max(one('vocal'), one('rap'), jobMix([[lv(x, 'dance'), JS_], [Math.max(lv(x, 'vocal'), lv(x, 'rap')), JM_]])) + talB(x.tal.looks, false); }
function coPower(s, g) {
  const all = coPA(s, g);
  if (!all.length) return 0;
  if (g.solo && g.kind === 'idol') return coSoloPw(all[0]);
  const avg = f => all.reduce((a, x) => a + f(x), 0) / all.length;
  // 데뷔조로 맞춘 합 (v131): 최대 +10%
  const twM = 1 + U.clamp(g.tw0 || 0, 0, CO_SQ_MAX) / 400;
  if (g.kind === 'band') return (avg(x => lv(x, x.co.part)) * 0.7 + Math.max(...all.map(x => lv(x, 'vocal'))) * 0.3 + (Math.max(...all.map(x => x.tal.looks)) - 50) * 0.05) * twM;
  const at = (n, f) => gPosAt(g, all, n, f);
  const mv = at('메인보컬', x => lv(x, 'vocal')), mr = at('메인래퍼', x => lv(x, 'rap')), vs = at('비주얼', x => x.tal.looks);
  return twM * ((mv ? lv(mv, 'vocal') : 0) * 0.25 + (mr ? lv(mr, 'rap') : 0) * 0.15 + avg(x => lv(x, 'dance')) * 0.25 + avg(x => Math.max(lv(x, 'vocal'), lv(x, 'rap'))) * 0.25 + avg(x => lv(x, 'variety')) * 0.1 + (vs ? (vs.tal.looks - 50) * 0.15 : 0));
}
// 정산 (내가 아이돌일 때와 같은 방식): 매출의 회사 몫은 늘 회사가 갖는다
// 멤버 몫은 연습생 시절 비용과 앨범 제작비(g.debt)를 다 갚을 때까지 회사에 남고, 그 뒤부터 멤버들에게 나간다
function coSettle(s, t, g, rev) {
  let pay = Math.round(rev * (1 - g.cut));
  if (g.debt > 0) {
    const x = Math.min(g.debt, pay); g.debt -= x; pay -= x;
    if (g.debt <= 0 && !g.paidOnce) { g.paidOnce = true; addLog(s, `「${g.name}」 ${g.lf ? '계약금과 제작비를' : '연습생 시절 비용과 제작비를'} 다 회수했다. 이제부터 멤버들에게 정산이 나간다.`, 'career', coGF(g)); }
  }
  if (pay > 0) {
    coOut(t, pay, '멤버 정산', coGF(g)); g.paid += pay;
    // v259: 멤버 한 사람 한 사람에게 받은 몫을 적는다 (person.js ernAdd)
    const M = (g.members || []).map(id => s.people[id]).filter(x => x && x.alive !== false);
    for (const x of M) ernAdd(s, x, pay / M.length);
  }
  return Math.max(0, pay);
}
// v278: 음원 차트는 주 단위로 — 여기서는 첫 주 순위 · 첫 주 음악방송 1위 · 앨범 매출과 첫 주 음원 몫만 정한다. 나머지 일곱 주는 달마다 coChartMonth가 돌린다 (아래 'v278' 블록)
function coAlbum(s, g, o) {
  const t = coT(s), gf = coGF(g), F = t.f[gf], tier = F.tier, band = g.kind === 'band', p = me(s), debut = !g.debuted, deb1 = debut || !!g.wdb; delete g.wdb; // v381 deb1: 업계에서 데뷔만 하고 첫 앨범을 내기 전에 맡은 · 영입한 팀의 첫 앨범도 데뷔작 (팬은 데뷔 때 이미 받았다 — walbum.js waJoin)
  // 앨범 제작비는 발매 때 나간다 (v153). 멤버 몫에서 회수할 비용에 더한다
  if (o.due) { coOut(t, o.due, '앨범 제작비', gf); g.debt += o.due; }
  if (debut && t.hire && !g.proj) t.hire.deb = (t.hire.deb || 0) + 1;
  if (!debut && !g.proj && gf === 'music') coTdAdd(s, t, gf, 'cb'); // v358: 내 경영 성향 기록 (컴백)
  if (debut) { g.debuted = true; g.debutT = s.t; g.debutY = calY(s); g.f.kr += Math.round(tierDebF(tier, band) * debFanM(coPA(s, g))) + (band ? U.int(100, 800) : U.int(300, 2000)) + auAfTake(s, coPA(s, g)); } // v404: 방송으로 얻은 이름값의 절반 (audition.js) · v376: 멤버의 외모 · 스타성 · 영재 (music.js debFanM) // v375: 데뷔 때 팬은 회사 크기로 크게 갈린다 (music.js TIER_DEB_F — 예전 등급×3천 · 밴드 등급×1천)
  const yrs = (s.t - g.debutT) / 12;
  const tired = Math.min(IDOL_CURVE.max, Math.max(0, yrs - 3) * IDOL_CURVE.rate), rookie = yrs < 1 ? IDOL_CURVE.rookie : 0;
  // 컨셉 궁합 (v97): 멤버들의 재능 · 나이 · 랩 (밴드는 보컬의 랩)
  const P = coPA(s, g), cf = cFit(s, o.c, P, yrs);
  if (cf.rap != null && band) { const bv = g.solo ? P[0] : P.find(x => x.co && x.co.part === 'vocal'); cf.rap = bv ? lv(bv, 'rap') : 0; }
  const ceoB = coCeo(t, gf) ? 0 : Math.min(CO_CEOB_MAX, g.ceoB || 0); g.ceoB = 0; // v216: 대표가 제작을 챙긴 만큼
  const run = cRunN(g, o.c), tire = cTireB(g, o.c); cTireLog(s, g, o.c, `「${g.name}」: `); cRunAdd(g, o.c); sgMemAlb(s, o.mk, coStkNm(t, gf), g.members); // v382: 곡을 실어 준 회사를 기억한다 · v235: 같은 분위기가 다섯 번째부터 크게 깎인다 (music.js) · v269 run: 이번 앨범 앞에 같은 분위기를 연달아 낸 횟수
  const f0 = coGFans(g); // v251: 발매 전 팬 (완성도 단계에 쓴다 — music.js songCardMake)
  const sc = songScore(s, { perf: cPerf(coPower(s, g), cf), q: o.q, fans: coGFans(g), tier: 0, trend: o.c === s.trend, bonus: ceoB + (band ? SC_B.band : SC_B.idol) /* v375: 회사 크기와 상관없이 (music.js SC_B) */ + (g.star - 50) * 0.12 + (o.c === g.sig ? 3 : 0) + Math.min(g.cbCount, 6) * 0.6 + g.mo - tired + rookie + cScoreB(cf) + tire });
  g.mo = g.mo * 0.6 + U.normal(0, 4.5);
  // v372: 앨범 규모 (album.js ALB_SIZE · 기획-v372.md 15절). 앨범 평가 = 타이틀 점수 + 수록곡 평균 → 실패 (50 아래) · 무난 · 성공 (65부터). 규모가 클수록 성공 · 실패의 폭이 크다
  //   gp: 정규 간격 (데뷔 정규 · 첫 정규 · 최근 정규 · 오랜만의 정규 — 사용자 네 번째 답 1 · 3). 프로젝트 그룹은 보지 않는다. lowB: 수록곡이 부실하다 (평균 35 아래)
  const sk = albSzK(o.sz), Z = albSz(sk), aev = albEval(sc, sk, o.q || 0, o.side), jd = albJudge(aev), gp = waGap(g, albFullGap(sk, deb1 || !!g.proj, g.lastFull, s.t)) /* v381 */, lowB = Z.n > 1 && o.side != null && o.side < 35;
  // v270: 순위는 곡 점수와 팬 화력으로 (내 곡과 같은 music.js chartRank — v223). 예전 chartFromScore는 곡 점수만 봐서 팬이 아주 많은 그룹도 곡 점수만큼만 올랐다 (팬이 적은 음악가의 순위는 거의 같다)
  // v278: 주 단위 — peak는 첫 주 순위 (회사 곡 목록 s.cochart에 올린다 — music.js chartStart)
  // v374: 수록곡 첫 주 — 수록곡은 부모 줄 안 ce.bs (music.js chartStart의 side — v380에 내 앨범과 같이 쓰게 옮겼다). bs1: 수록곡의 첫 주 음원 매출
  const ck = chartStart(s, { job: coChartJob(g), title: o.title, who: g.name, sc, fans: f0, co: { gid: g.id, tier }, side: { mk: o.mk, rv: coWkRev } }), ce = ck.e, peak = ck.peak, bs1 = ck.bs1;
  const gain = { kr: tierGain(fanGainRaw(sc, g.f.kr, 0.6 * (g.lf && typeof LB_GAIN === 'number' ? LB_GAIN : 1), starCap(g.star, 'kr')), tier) /* v375: 회사 크기는 팬 느는 속도로 (music.js TIER_FAN_M) */, jp: 0, us: 0 }; // v261: 레이블 음악가는 기획사 그룹보다 덜 알려진다 (label.js LB_GAIN)
  //   v372: 성공하면 규모만큼 더 (디지털 싱글 0.75 · 싱글 1 · 미니 1.35 · 정규 1.8배), 정규 간격 · 부실한 수록곡도 늘어나는 팬에 곱한다
  //   줄 때는 바로 줄이고, 더 늘어나는 몫 (gx)은 이번 앨범 판매를 센 뒤에 더한다 (늘어난 팬이 같은 앨범 판매에 한 번 더 곱해지지 않게 — 기획-v372.md ② 돈 셈)
  let gx = 0;
  if (gain.kr > 0) { const m2 = (jd === 2 ? Z.fan : 1) * (gp ? gp.mf : 1) * (lowB ? Z.lo : 1); if (m2 < 1) gain.kr = Math.round(gain.kr * m2); else if (jd !== 0) gx = Math.round(gain.kr * (m2 - 1)); }
  if (!deb1 && cpGOn(g) && gain.kr > 0) { const ov = cpOvG(s, t, g); gain.kr = Math.round(gain.kr * ov); gx = Math.round(gx * ov); } // v396: 같은 달 같은 본부 그룹과 겹치면 느는 팬이 나뉜다 (세계 평균을 뺀 배수)
  if (deb1) gain.kr = Math.max(gain.kr, U.int(150, 800));
  const pos = Math.max(0, gain.kr); gain.jp = Math.round(pos * 0.04); gain.us = Math.round(pos * 0.02);
  //   v372: 실패하면 기대한 만큼 떠난다 (지금 팬의 디지털 싱글 0~2% · 싱글 3~5% · 미니 6~10% · 정규 10~15%, 나라마다 같은 비율). 곡 점수로 이미 빠지는 팬과는 큰 쪽 하나만. 데뷔 · 프로젝트는 없다
  let flopL = 0;
  if (jd === 0 && !deb1 && !g.proj) { const fr = U.fl(Z.loss[0], Z.loss[1]); MK.forEach(m => { const L = Math.round(g.f[m] * fr); if (gain[m] > -L) { flopL += L + Math.min(0, gain[m]); gain[m] = -L; } }); }
  MK.forEach(m => { g.f[m] = U.clamp(g.f[m] + gain[m], 0, FANCAP[m]); });
  // 음악방송 1위는 팬 투표가 받쳐 줘야 한다 (v131): 팬이 적은 그룹은 곡이 떠도 1위 횟수가 적다 (music.js showWins)
  // v278: 음악방송 1위도 주 단위로 — 발매 때는 첫 주의 1위만 (music.js showStart). 둘째 주부터는 달마다, 유행을 바꾸는지도 활동이 끝나는 넷째 주에 굴린다 (coChartMonth). 밴드 · 레이블 음악가는 예전처럼 음악방송 1위가 없다
  //   ht: 반응 줄의 '신선하다' — 발매 때는 유행을 바꿀지 알 수 없으니, 유행이 아닌 컨셉으로 첫 주에 차트 1위 · 음악방송 1위 두 번을 했으면 그렇게 본다 (내 아이돌 곡과 같다)
  const sw = band ? { w: 0, near: 0, by: null } : showStart(s, ck, f0, o.c, 1), wins = sw.w, ht = !band && o.c !== s.trend && peak === 1 && wins >= 2;
  // v269: 내 회사 그룹 · 레이블 음악가도 같은 분위기를 오래 이어 내면 질린 팬이 조금씩 떠난다 (music.js cStaleF — 내 아이돌 그룹 · 밴드 · 솔로와 같은 숫자, 나라마다 같은 비율). gain은 빠진 뒤, gs0은 빠지기 전(반응 줄 · 토스트 첫 줄)
  const gs0 = gain.kr + gain.jp + gain.us, stf = cStaleF(run); let stale = 0;
  if (stf > 0) MK.forEach(m => { const l = Math.round(g.f[m] * stf); if (l > 0) { g.f[m] -= l; gain[m] -= l; stale += l; } });
  if (stale > 0) addLog(s, `「${g.name}」: ${run >= C_TIRE_N ? '' : `같은 분위기의 앨범이 ${run + 1}번째 이어져 `}질린 팬 일부가 떠났다. (${coGW(g).fan} -${fmtFans(stale)})`, 'career');
  // 수록곡 (v153): 실린 나머지 곡들이 좋으면 앨범이 조금 더 팔린다
  // v255: 밴드 앨범은 국내 팬의 약 4~7%만 산다 (주인공 밴드와 같게 — music.js BAND_SALE. 0.45는 바로 앞 구매율의 위 끝). 예전 12.5~22.5%. 밴드는 앨범보다 공연으로 번다
  //   v372: 실물은 규모 · 평가 (싱글 1배 · 미니 0.9 / 1.15 / 1.35 · 정규 0.75 / 1.3 / 1.8배 — 실패 / 무난 / 성공) · 수록곡 (싱글 ±15% · 미니 ±25% · 정규 ±35%) · 정규 간격. 디지털 싱글은 실물이 없다
  const sideM = Z.sw ? 1 + U.clamp(((o.side != null ? o.side : 40) - 40) / 40, -1, 1) * Z.sw : 1;
  const albums = Z.sale ? Math.round((g.f.kr * U.fl(0.25, 0.45) + g.f.jp * 0.25 + g.f.us * 0.1) * (band ? BAND_SALE.hi / 0.45 : IDOL_ALBUM_MULT) * sideM * loySaleM(g) * Z.sale[jd] * (gp ? gp.m : 1)) : 0;
  if (gx > 0) { const ex = { kr: gx, jp: Math.round(gx * 0.04), us: Math.round(gx * 0.02) }; MK.forEach(m => { const v = U.clamp(g.f[m] + ex[m], 0, FANCAP[m]) - g.f[m]; g.f[m] += v; gain[m] += v; }); }
  if (albums > 0 && typeof mktAlb === 'function') mktAlb(s, 'co:' + g.id, albums, g.name, coChartJob(g) === 'idol' ? 'idolg' : coChartJob(g));
  // v192: 팬 충성도는 곡 완성도(o.q)만 본다 (프로젝트 그룹은 없다)
  const lyD = g.proj ? 0 : loyAlbum(g, o.q, yrs);
  // 매출: 앨범 + 음원(차트 밖이어도 점수만큼 조금은 들어온다) + 차트 순위
  // v255: 순위 몫은 주인공 아이돌 · 밴드 · 솔로와 같은 곡선 (music.js chartRev — 실제 음원 수익 추정치). 예전 (101 - 순위) × 300만보다 낮은 순위는 줄고 높은 순위는 늘었다
  // v278: 순위 몫은 주마다 그 주 순위로 들어온다 (coWkRev). 발매 때는 앨범 매출 · 차트와 상관없이 들어오는 음원 몫 · 주간 차트에 잡히지 않는 몫(coTailRev) · 첫 주 순위 몫만
  const w1 = coWkRev(peak), alb = albums * Z.price, dig = Math.pow(Math.max(0, sc - 45), 2) * 10e4 * Z.dig + coTailRev(s, sc, f0, tier, ce.q, !!g.lf) + w1 + bs1, rev = alb + dig; // v372: 한 장 값 · 차트 밖 기본 몫은 규모대로
  coIn(t, rev, '앨범·음원', gf);
  const debt0 = g.debt, pay = coSettle(s, t, g, rev), rec = debt0 - g.debt;
  // 곡 기록: 이 곡으로 는 팬까지 넣은 수(다음 달에 '갑자기 유명해졌나'를 볼 때 이 곡이 모은 팬을 빼고 본다) · 평가 기준 · 회사 · 기사에 쓸 이름 · 음원 매출
  //   rev: 이 곡의 음원 매출 전체 — 발매 때 들어온 것(dig: 점수 몫 + 주간 차트에 잡히지 않는 몫 + 첫 주 순위 몫)부터 세고 달마다 더한다 (묶음 창의 '음원 매출'). r1v: 그 가운데 발매 때 들어온 몫 (CEO 보고서의 '2주째부터'는 rev - r1v)
  ce.f = coGFans(g); chartJudge(ce, tier, deb1, wins, 0);
  ce.cf = gf; ce.gk = coChartKey(g); ce.wl = coChartWho(g); ce.pay = 1; ce.rev = dig; ce.r1v = dig; ce.kp = 0; ce.mp = 0;
  if (o.mine) ce.mn = 1;
  const card = coAlbumCard(s, t, g, o, { sc, fq: f0, peak, wins, gs: gain.kr + gain.jp + gain.us, gs0, stale, rev, alb, dig, pay, rec, cfB: cScoreB(cf), tired, tire, ht, ceoB, noAlb: !Z.sale, bs1 });
  // 주별 차트 기록(s.cochart)과 이 카드를 잇는 열쇠 — 최고 순위 · 음악방송 1위가 늘면 coChartMonth가 이 카드와 앨범 줄(g.disc)을 고친다
  card.cid = ce.id;
  if (o.mine) { addCatalog(s, o.title, '작곡', sc, 0.7, 'agency'); cmGain(s, o.c, 4); useSkill(s, p, 'compose', 2); addWork(s, { type: '작곡', title: o.title, by: g.name, sc, note: chartText(peak), ck: ce.id }); }
  for (const tt of o.sub || []) addCatalog(s, tt, '작곡', (b => b ? b.sc : sc)((ce.bs || []).find(b => b.title === tt)), 0.25, 'agency'); // v374: 내가 쓴 수록곡은 그 곡 점수로
  // 무대 창 (12-1 틀): 우리 회사 아이돌 그룹의 데뷔 무대 · 1위 후보에 든 음악방송. 나는 무대에 없다 (mi: -1)
  if (!band && typeof liveStage === 'function') card.live = liveStage({ k: 'idol', place: deb1 && !g.proj ? '데뷔 무대' : '음악방송', t: o.title, g: g.name, fd: g.fandom, c: o.c, cos: g.proj ? 'project' : '', sx: liveSx(P), mem: P.map(x => [coSN(x), (g.pos[x.id] || '').split(' · ')[0]]), mi: -1,
    z: { perf: (coPower(s, g) - 45) / 18, q: (o.q - 45) / 15, fans: (Math.log10(1 + coGFans(g)) - 4) / 1.2, trend: o.c === s.trend ? 0.7 : -0.5, tw: ((g.tw0 || 0) - 15) / 15, cf: cScoreB(cf) / 4, star: (g.star - 50) / 25, me: -1 }, sc, wins, cand: wins > 0 || !!sw.near, debut: deb1, key: liveFirst(g, wins > 0 || !!sw.near, wins) || deb1 || wins >= 3, rv: !wins && sw.near ? showRival(s, sw, g.name) : '' });
  // v278: 1위 발표 장면은 첫 주 음악방송 그대로 — 1위를 했거나 1위 후보였을 때 (내 아이돌 곡과 같다 — 예전에는 곡 점수 66점부터 후보였다)
  // v278: 차트 1위 몫(+2)은 첫 주에 1위를 했으면 지금, 그 뒤 주에 처음 1위에 오르면 그 주에 (coChartNo1 — ce.rp1로 한 번만)
  if (peak === 1) ce.rp1 = 1;
  //   v372: 평판은 앨범 평가로 (성공 +1 · +3 · +6 · +12 / 무난 0 / 실패 -1 · -2 · -5 · -10). 수록곡이 부실하면 성공 몫 없음 · 정규 간격 (데뷔 정규 -5 · 12달 안 -3 · 24달 안 절반 · 첫 정규 +5)
  //   정규가 성공하고 타이틀 완성도 75 · 수록곡 평균 70을 넘으면 '명반' +5. 밴드의 정규는 오르는 평판 1.2배
  const classic = sk === 'full' && jd === 2 && !(gp && gp.rp != null) && (o.q || 0) >= 75 && o.side != null && o.side >= 70;
  const repD = albRepD({ sk, Z, jd, gp, lowB }, classic, band && !g.solo) + (peak === 1 ? 2 : 0) + (deb1 ? 1 : 0);
  // 그룹이 많을수록 앨범 하나가 회사 평판에 주는 영향은 작다
  F.rep = U.clamp(F.rep + repD / Math.sqrt(Math.max(1, t.groups.filter(x => x.debuted).length)), 0, 100);
  // 활동 2달 → 쉬는 2~3달 → 컴백 회의 · 준비 한 달: 5~6달마다 컴백 (턴제 실험 6차)
  // v153: 기획(활동 둘째 달) → 선정 한 달 → 편곡 한 달 → 녹음 한 달. 컴백 간격은 그대로 5~6달 (v379: 선정 뒤 편곡 · 연습 · 녹음이 규모만큼 4 · 4 · 5 · 6달)
  // v165: 다음 앨범 기획은 발매 3~5달 뒤 (예전 1~2달 뒤: 활동 끝나자마자 또 기획해야 해서 바빴다). 컴백 주기는 6~8달쯤
  //   v359: 음악 기획사 CEO가 맡은 그룹은 쉬는 기간을 성향으로 나눈다 (세계 컴백 몫 WCO_TDB.cb ÷ 세계 평균 — npc.js npcCb). 내가 운영할 때의 석 달보다 짧게는 안 된다
  const Ccb = !g.proj && gf === 'music' && coCeo(coT(s), gf);
  g.relT = s.t; // v371: 마지막으로 낸 달 (곡 창고 나누기 — 오래 쉰 그룹이 먼저)
  //   v372: 활동 · 쉬는 달은 규모대로 (디지털 싱글 1 · 2~3 / 싱글 2 · 3~5 / 미니 2 · 4~6 / 정규 3 · 6~9달 — 다음 기획까지는 발매부터 센다). 직접 운영은 가장 짧게, CEO는 성향으로 나누되 가장 짧은 것보다 짧게는 안 된다
  const R0 = Z.rest[0], R1 = Z.rest[1];
  g.cbCount++; g.promo = Z.promo; g.nextCb = g.proj ? 99 : coCbManual(s, coT(s), g) ? R0 : Ccb ? Math.max(R0, Math.round(U.int(R0, R1) / ceoTdM(s, Ccb, gf, 'cb'))) : U.int(R0, R1); g.cbQ = false; g.rel = 0; g.cbRd = 0; if (!g.proj && g.kind !== 'vt') { cpDone(s, g, sk, g.nextCb); s.cpq = 1; } // v396: 계획표에 적는다 (다음 앨범이 이달부터면 창을 닫은 뒤 바로 — cpFlush)
  g.lastSize = sk; if (sk === 'full') g.lastFull = s.t; // v372: 정규 간격 (실패해도 센다)
  if (gp && gp.k === 'first') addLog(s, `「${g.name}」 첫 정규 앨범 「${o.title}」을 냈다.`, 'career');
  if (classic) addLog(s, `「${g.name}」 정규 앨범 「${o.title}」이 명반으로 꼽혔다.`, 'career');
  g.flops = jd === 0 ? g.flops + 1 : Math.max(0, g.flops - 1);
  g.yearBest = Math.max(g.yearBest, sc); g.best = Math.max(g.best, sc);
  g.peakF = Math.max(g.peakF, coGFans(g)); t.peakF = Math.max(t.peakF, g.peakF);
  //   v372: 규모 · 발매 달 · 앨범 평가 · 판정 · 판매 장수 · 제작비 · 매출 · 첫 정규 · 명반도 남긴다. 예전의 30장 제한은 없앴다 (사용자 2026-12-17 '저장 크기보다 디테일')
  g.disc.push({ y: calY(s), title: o.title, c: o.c, sc: Math.round(sc), q: Math.round(o.q || 0), peak, mine: !!o.mine, card, mk: o.mk || null, cid: ce.id, sz: sk, at: s.t, ev: Math.round(aev), jd, al: albums, due: o.due || 0, rev: Math.round(rev), ff: gp && gp.k === 'first' ? 1 : undefined, cl: classic ? 1 : undefined, wa: deb1 ? { db: 1 } : undefined, wid: o.wid }); // v383: wid — 세계에서 만들던 앨범이면 그 번호 (walbum.js waJoin)
  chartBsRec(g.disc[g.disc.length - 1], ce); // v374
  if (peak === 1 && !t.no1) { t.no1 = true; milestone(s, `${age(s)}세에 우리 회사 「${g.name}」의 「${o.title}」가 음원 차트 1위를 했다.`); }
  return { sc, peak, wins, albums, gain, rev, pay, repD, debut: deb1, cm: comments(sc, ''), card, lyD, stale, wk1: ce.gk, hx: ce.x1, ww: band ? 0 : 1, sz: sk, jd, flopL, gpk: gp ? gp.k : '', classic, bs: chartBsWk1(ce) };
}
// 회사 그룹 앨범 결과 카드 (v119): 내 그룹 곡 카드(v118 UI C1)와 같은 틀. 정산서는 회사 쪽에서 본 것
// (멤버 몫에서 연습생 · 제작 비용을 먼저 회수하고, 다 회수한 뒤부터 멤버들에게 나간다)
function coAlbumCard(s, t, g, o, r) {
  const pw = coPower(s, g);
  const F = [g.kind === 'band' ? { z: (pw - 48) / 18, g: ['연주가 탄탄하다', '합주가 귀에 착 붙는다'], b: ['연주가 아직 덜 여물었다', '라이브가 조금 불안하다'] } : { z: (pw - 45) / 18, g: ['퍼포먼스가 눈을 못 떼게 한다', '라이브가 안정적이다'], b: ['라이브가 조금 불안하다', '무대가 아직 덜 여물었다'] },
    RX.q(o.q), RX.fans(coGFans(g), r.gs0 != null ? r.gs0 : r.gs), RX.trend(o.c === s.trend, r.ht), RX.cf(r.cfB), rxPromo(t.f[coGF(g)].tier, false, r.peak), { z: (g.star - 50) / 25, g: ['멤버들 얼굴이 화면을 꽉 채운다'], b: ['눈에 확 띄는 멤버가 없다'] }];
  if (r.tired > 1) F.push({ z: -r.tired / 4, g: ['오래 봐도 질리지 않는다'], b: ['데뷔한 지 오래돼 새로움이 덜하다'] }); // v235: 데뷔 뒤 햇수 이야기라 글을 바꿨다
  if (r.tire) F.push(cTireF(r.tire)); else if (r.stale) F.push(cTireF(-2)); // v235: 같은 분위기가 다섯 번째부터 (music.js) · v269: 네 번째는 질린 팬 줄
  if (o.c === g.sig) F.push({ z: 0.5, g: ['역시 이 그룹다운 컨셉이다'], b: ['늘 하던 컨셉이라 뻔하다'] });
  if (r.ceoB >= 1) F.push({ z: r.ceoB / 3, g: ['구석구석 공들인 티가 난다', '앨범 만듦새가 꼼꼼하다'], b: ['만듦새가 조금 거칠다'] });
  // v278: 맨 위 줄을 앨범 매출과 음원 매출로 나눠 적는다 — 음원은 이제 주마다 따로 들어온다. 발매 때의 음원 매출에는 첫 주 순위 몫 말고도 점수 몫 · 주간 차트에 잡히지 않는 몫(coTailRev)이 들어 있어 '첫 주'라고 적지 않는다
  const mem = Math.round(r.rev * (1 - g.cut)), rows = (r.dig != null ? (r.noAlb ? [] : [['앨범 매출', Math.round(r.alb)]]).concat([['음원 매출', Math.round(r.dig - (r.bs1 || 0))]], r.bs1 > 0 ? [['수록곡 음원 매출', Math.round(r.bs1)]] : []) : [['앨범 · 음원 매출', Math.round(r.rev)]]) /* v372: 디지털 싱글은 앨범 매출 줄이 없다 */.concat([[`멤버 몫 (${Math.round((1 - g.cut) * 100)}%)`, -mem]]);
  if (r.rec > 0) rows.push(['멤버 몫에서 비용 회수', Math.round(r.rec)]);
  rows.push('-', ['회사에 남는 돈', Math.round(r.rev - r.pay), 1]);
  const note = g.debt > 0 ? `멤버 몫 ${fmtBill(mem)}은 연습생 · 제작 비용을 회수하는 데 들어갔다. 남은 비용 ${fmtWon(g.debt)}.`
    : r.rec > 0 ? `멤버 몫 중 ${fmtBill(r.rec)}으로 연습생 · 제작 비용을 다 회수했다. 멤버들에게 ${fmtBill(r.pay)}이 나갔다.` : `멤버들에게 ${fmtBill(r.pay)}이 나갔다.`;
  return songCardMake({ alb: true, fq: r.fq, t: o.title, by: g.name, peak: r.peak, wins: r.wins, fans: [[coGW(g).fan, r.gs]], bill: { t: `「${o.title}」 앨범 · 음원 정산`, rows, note } }, F, r.sc, g);
}
// v278: 발매 결과의 순위 글 — 주 단위 차트를 쓰는 곡(r.wk1)은 '첫 주 N위', 예전 저장에서 이미 결과가 나와 있던 창은 예전처럼 '최고 N위'
function coChartT1(r) { return r.wk1 ? chartText1(r.peak) : chartText(r.peak); }
E({
  // v131: 내가 아이돌일 때처럼 늘 창으로 뜬다 (예전엔 요약에만 남았다). 아이돌 그룹은 무대 창도 먼저 나온다
  // v278: 기사 · 토스트 · 기록 줄의 순위는 발매 첫 주 성적이다 (news의 wk1 · hx · ww — 평가는 music.js chartGradeWk). 그 뒤는 달마다 '🏢 회사 음원 차트'로
  id: 'co_res', cat: '앨범 성적', tag: 'career', keepPop: true, ledA: (s, d) => { const g = coGroup(s, d.gid); return `${coAlbKind(g, d.r && d.r.debut, 1)} 앨범 「${d.title}」`; },
  plio: (s, d) => typeof plioSong === 'function' ? plioSong(s, d, 'co') : null,
  // v177: 전담 프로듀서에게 맡긴 그룹 · CEO가 맡은 회사의 그룹은 무대 창 없이 결과 기사만 (무대는 기사 안 '무대 다시 보기'로 볼 수 있다)
  live: (s, d) => { const g = coGroup(s, d.gid); return g && (coGProd(s, g) || coCeo(coT(s), coGF(g))) ? null : d.card && d.card.live; },
  title: (s, d) => `「${(coGroup(s, d.gid) || {}).name || ''}」 앨범 성적표`,
  init(s, d) { const g = coGroup(s, d.gid); if (!g || !coOn(s)) { d.skip = true; return; } d.r = coAlbum(s, g, d); d.card = d.r.card; d.rank = coRankCheck(s, coT(s)); },
  // v119: 순위 · 팬 변화 · 반응 · 정산은 카드에 (예전 세이브의 카드 없는 창은 예전처럼)
  // v172 시안: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 숫자는 토스트로, 기업 등급 · 그룹 등급 오름도 토스트로 (v174)
  html: (s, d) => d.card && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.co_res.news(s, d)) : '',
  news(s, d) {
    const g = coGroup(s, d.gid) || { name: '', kind: '', f: { kr: 0, jp: 0, us: 0 } }, r = d.r, t = coT(s), band = g.kind === 'band', A = `${g.solo ? (g.lbType === 'idol' ? '가수' : '싱어송라이터') : band ? '밴드' : '그룹'} ${g.name}`, gs = r.gain.kr + r.gain.jp + r.gain.us;
    const ts = (r.stale ? [[band ? '🎸' : '💜', `${coGW(g).fan} ${sgnFans(gs + r.stale)}`, gs + r.stale >= 0 ? 'g' : 'b'], ['🥱', `같은 분위기에 질린 팬 -${fmtFans(r.stale)} → ${coGW(g).fan} ${fmtFans(coGFans(g))}`, 'b']] : [[band ? '🎸' : '💜', `${coGW(g).fan} ${sgnFans(gs)} → ${fmtFans(coGFans(g))}`, gs >= 0 ? 'g' : 'b']]).concat([ // v269
      ['🏢', `${coGW(g).co} 평판 ${r.repD >= 0 ? '+' : ''}${Math.round(r.repD * 10) / 10} → ${Math.round((t.f[coGF(g)] || { rep: 0 }).rep)}`, r.repD >= 0 ? 'g' : 'b']]);
    if (r.lyD) ts.push(loyToast(r.lyD, g));
    if (r.gpk === 'first') ts.push(['💿', '첫 정규 앨범', 'g']); else if (r.gpk === 'debut' || r.gpk === 'near' || r.gpk === 'soon') ts.push(['💿', r.gpk === 'debut' ? '데뷔 정규' : '최근 정규', 'b']); // v372
    if (r.classic) ts.push(['🏆', '명반', 'g']);
    //   v374: 수록곡 첫 주 — 차트에 든 곡 · 줄세우기 (타이틀 포함 10위 안 세 곡 이상) · 전곡 차트인 (미니 · 정규)
    const BN = chartBsNews(r.peak, r.bs); ts.push(...BN.ts); // music.js (v380: 내 앨범 기사와 같이 쓴다)
    if (r.rev > r.pay) ts.push(['💰', `${coGW(g).co}에 남는 돈 +${fmtWon(r.rev - r.pay)}`, 'g']);
    if (d.up) ts.push(coTierToast(d.up));
    if (d.rank) ts.push(coRankToast(d.rank));
    const by = d.mine ? `타이틀곡은 ${t.name} 대표 ${josa(me(s).name, '이가')} 직접 썼다.` : d.mk && d.mk.pk && d.mk.pk[0] && d.mk.pk[0].by ? `작곡은 ${josa(d.mk.pk[0].by, '이가')} 맡았다.` : '';
    const tw = r.sz === 'ds' ? albSzName(r.sz) : `${r.sz ? albSzName(r.sz) : '앨범'} 타이틀곡`; // v372: 앨범 규모
    return { who: A, what: g.lf || g.proj || r.debut ? `${coAlbKind(g, r.debut, 1)} ${tw}` : `새 ${tw}`, kind: r.debut ? 'debut' : '', t: d.title, c: d.c, peak: r.peak, wk1: r.wk1 || undefined, gc: r.wk1 ? 1 : 0, hx: r.hx, ww: r.wk1 ? r.ww : 0, wins: r.wins, show: !band, albums: r.albums, by, ag: g.lf ? coFName(t, 'label') : t.name, agW: g.lf ? '레이블' : '', tier: coTier(t, coGF(g)), sc: r.sc, mk: d.mk,
      pl: typeof plioSong === 'function' ? plioSong(s, d, 'co') : null, bs: BN.t, bsc: BN.c, ts };
  },
  text: (s, d) => {
    const g = coGroup(s, d.gid) || { name: '', f: { kr: 0, jp: 0, us: 0 }, debt: 0 }, r = d.r, gs = r.gain.kr + r.gain.jp + r.gain.us;
    if (d.card) return `${g.lf ? coAlbKind(g, r.debut, 1) : g.proj ? '프로젝트' : r.debut ? '데뷔' : coGW(g).cb} ${r.sz ? albSzName(r.sz) : '앨범'} 「${d.title}」 ('${d.c}' 컨셉 · ${d.mine ? '내가 쓴 곡' : d.mk ? `작곡 ${d.mk.pk[0].by}` : '외부 곡'})\n\n${r.albums ? `앨범 ${r.albums.toLocaleString()}장 · ` : ''}${coGW(g).fan} ${fmtFans(coGFans(g))}\n${coGW(g).co} 평판 ${r.repD >= 0 ? '+' : ''}${Math.round(r.repD * 10) / 10} → ${Math.round((coT(s).f[coGF(g)] || { rep: 0 }).rep)}`;
    let x = `${g.lf ? coAlbKind(g, r.debut, 1) : r.debut ? '데뷔' : coGW(g).cb} ${r.sz ? albSzName(r.sz) : '앨범'} 「${d.title}」 ('${d.c}' 컨셉 · ${d.mine ? '내가 쓴 곡' : '외부 곡'})\n\n${coChartT1(r)}${g.kind === 'band' ? '' : ` · 음악방송 1위 ${r.wins}회`}${r.albums ? ` · 앨범 ${r.albums.toLocaleString()}장` : ''}\n${coGW(g).fan} ${sgnFans(gs)} → ${fmtFans(coGFans(g))}\n\n팬 반응: ${r.cm}`;
    x += `\n\n매출 ${fmtWon(r.rev)} · ${r.pay ? `멤버 정산 ${fmtWon(r.pay)}` : `${coGW(g).debt} 비용 회수 중 (남은 ${fmtWon(g.debt)})`}\n${coGW(g).co} 평판 ${r.repD >= 0 ? '+' : ''}${Math.round(r.repD * 10) / 10} → ${Math.round((coT(s).f[coGF(g)] || { rep: 0 }).rep)}`;
    if (d.up) x += `\n\n${d.up}`;
    if (d.rank) x += `\n\n${d.rank}`;
    return x;
  },
  // v192: CEO가 맡은 회사면 창 대신 CEO 보고서에 한 줄로 (game.js fireEvent). 내가 쓴 타이틀곡이면 따로 창
  ceoRep: (s, d) => { const t = coT(s), g = coGroup(s, d.gid); if (!g || !d.r || d.mine) return null; const f = coGF(g); if (!coCeo(t, f)) return null; const r = d.r;
    return { f, ic: g.kind === 'band' ? '🎸' : '🎤', gn: g.name, sh: `${g.lf ? coAlbKind(g, r.debut, 1) : g.proj ? '프로젝트' : r.debut ? '데뷔' : coGW(g).cb} 앨범 「${d.title}」`, t: `「${g.name}」 ${g.lf ? coAlbKind(g, r.debut, 1) : g.proj ? '프로젝트' : r.debut ? '데뷔' : coGW(g).cb} 앨범 「${d.title}」`, res: `${coChartT1(r)}${g.kind === 'band' ? '' : r.wins ? ` · ${r.wk1 ? '첫 주 ' : ''}음악방송 1위 ${r.wins}회` : ''} · 앨범 ${r.albums.toLocaleString()}장`, rows: d.card && d.card.bill ? d.card.bill.rows : [['매출', Math.round(r.rev)], '-', [`${coGW(g).co}에 남는 돈`, Math.round(r.rev - r.pay), 1]], net: r.rev - r.pay, rep: r.repD, up: d.up, rank: d.rank, log: `「${g.name}」 「${d.title}」 ${coChartT1(r)}.` }; },
  ch: (s, d) => [{ t: '확인', f: () => `「${(coGroup(s, d.gid) || {}).name || ''}」 「${d.title}」 ${coChartT1(d.r)}.` }],
});
// ───── v278: 회사 음원 차트 — 내 회사 그룹 · 레이블 음악가의 곡도 주 단위로 (음원 차트 4단계) ─────
// 사용자: "4단계 하고" (4단계 = "내 회사 그룹 · 레이블 · 프로젝트". 처음 바람: "곡을 발매함->발매한 곡의 첫 성적이 나옴->이후 곡이 아주 좋아서 입소문을 타거나 곡을 낸 사람이 어떤 이유로든 급격하게 유명해지거나 하면 크게 변동, 그렇지 않으면 작은 폭으로 왔다갔다 하는 정도로만 묘사->2달쯤 후 최종 성적을 보여주고 그 이후로는 안 보여줌")
// 발매(coAlbum)는 첫 주 성적만 정하고 곡을 회사 곡 목록(s.cochart)에 올린다. 그 뒤 일곱 주는 달마다 여기서 돌린다 — 주 셈은 내 곡과 같은 함수다 (music.js chartRun · chartBig: 둘째 주가 고점인 모양 · 입소문 · 팬이 크게 늘면 화제 · 업계 인물 곡과 주별 경쟁 · 음악방송 1위 · 큰일)
//   내 곡과 다른 것: 화제 사건 · 역주행이 없다. 흥행 등급(8주 뒤)은 보여 주기만 한다 (회사 쪽에는 흥행 실패 판정이 없다). 밀어낸 업계 인물을 '아는 사람'에 넣지 않는다. '처음 해 본 1위' 마일스톤은 회사 것(t.no1)만
// s.cochart 한 줄 = music.js s.chart 한 줄과 같은 모양 + co 그룹 id · cf 회사 분야('music' · 'label') · wl 기사에 쓸 이름('그룹 ○○') · mn 내가 쓴 타이틀곡인가 · r1v 발매 때 들어온 음원 매출 · kp 2주째부터 회사에 남은 돈 · mp 2주째부터 멤버에게 나간 돈 · rp1 차트 1위 평판을 줬나 · rpd 2주째부터 오른 평판
// 곡의 갈래(job — 입소문 까닭 · 음악방송 셈에 쓴다): 아이돌 그룹(프로젝트 그룹 · 혼자 데뷔한 아이돌도)은 'idol', 밴드는 'band', 레이블의 싱어송라이터 · 솔로 가수는 'solo'
// 평가 줄(gk — music.js CHART_CUT_WK · CHART_HIT_WK): 회사 곡은 따로 맞춘 줄을 쓴다 ('coidol' 회사 아이돌 그룹 · 'coband' 회사 밴드 · 'lb' 레이블 음악가 — 내 곡의 줄로는 등급이 예전보다 한참 낮게 나온다: 그 표의 'v278'). 회사 규모는 그 분야 회사의 크기(coTier), 데뷔곡은 한 단계 작은 회사의 줄
// 음악방송 1위: 아이돌 그룹만 (밴드 · 레이블 음악가는 예전처럼 없다 — 레이블 음악가는 모두 kind 'band'라 예전에도 없었다). 유행을 바꾸는지는 활동이 끝나는 넷째 주에 굴린다 (예전엔 발매 때)
// 돈: 예전에는 발매 때 chartRev(최고 순위)를 한 번에 받았다. 이제 주마다 chartRev(그 주 순위) ÷ K — 달마다 그 분야 자본금에 넣고(coIn) 멤버 몫을 정산한다(coSettle). 앨범 매출 · 차트와 상관없이 들어오는 음원 몫((점수 - 45)² × 10만)은 발매 때 그대로
//   그런데 주 단위 차트는 팬이 적은 팀의 곡이 대중에게 처음부터 다 닿지 않아서(music.js chartReach — 팬 1만 명이면 0.13) 소형 회사 곡의 순위가 예전보다 크게 낮다 (소형 회사 아이돌 곡 가운데 차트에 든 곡: 예전 57% → 8주 안에 21%)
//   주별 순위 몫만 주면 소형 회사의 음원 수입이 거의 사라진다 — 10억으로 시작한 봇 3,000명의 '첫 성공'(10년 뒤 회사가 살아 있고 · 넣은 돈을 되찾았고 · 마지막 해 흑자) 비율이 16.0% → 7.2%로 떨어졌다 (K 5.2일 때)
//   그래서 예전 순위 몫을 둘로 나눴다: 대중에게 닿는 몫(닿는 정도만큼)은 주마다 보이는 순위로, 아직 닿지 못한 몫(1 - 닿는 정도 — 좋은 곡은 조금 덜)은 발매 때 예전 식 그대로 (coTailRev — '차트에 잡히지 않고 꾸준히 들어오는 음원 매출'. 팬이 많은 팀은 거의 0이다)
//   K: 주별 순위 몫 = chartRev(그 주 순위) ÷ K. 못 닿은 몫 = 예전 순위 몫 × min(1, tail × (1 - 닿는 정도) × (1 - tq × 곡의 질)) — 곡의 질은 곡 기록의 q (0~1: 음악성 70점부터 90점까지)
//     tq: 좋은 곡은 입소문으로 주마다 순위 몫이 더 붙으니 못 닿은 몫을 그만큼 덜 준다. 이게 없으면 68점 아래 곡은 예전의 0.9배, 80점 넘는 곡은 1.15배쯤을 받았다 — 합계는 같아도 점수 낮은 곡으로 버티는 작은 회사가 손해였다 (사람 보는 눈이 낮은 봇의 첫 성공 8.8% → 7.9%)
//     tail을 0으로 두면 못 닿은 몫을 주지 않는다 (주별 순위 몫만)
//     lbTail · lbTq: 레이블 음악가의 곡은 값을 따로 둔다. 기획사와 같은 값(1.25 · 0.3)이면 레이블 봇의 첫 성공이 42.6% → 45.0%로 넘쳤다 (레이블은 순위 몫이 곡 매출의 3분의 2쯤이라 같은 차이에도 크게 움직인다)
//   맞춘 방법: 회사 봇(10억으로 시작해 10년)의 첫 성공 비율(10년 뒤 회사가 살아 있고 · 넣은 돈을 되찾았고 · 마지막 해 흑자)이 v277과 같아지는 값. 곡마다 '못 닿은 몫 + 8주 합계'가 예전에 한 번에 주던 chartRev(예전 식 순위)와 비슷한지도 회사 규모 · 팬 수 · 곡 점수 묶음마다 견줬다
//   재 본 것 (v277 → 지금):
//     기획사 봇 (12,000명 → 15,000명): 첫 성공 16.4% → 16.1% · 중형 넘는 회사 13.9% → 13.5% · 대형 5.5% → 5.4% · 닫은 회사 28.4% → 28.5% · 7~10년 차 앨범 · 음원 수입 한 해 가운데 값 25.4억 → 25.7억 (상위 10% 109억 → 115억 — 3,000명 묶음마다 102억~118억으로 흔들린다)
//     사람 보는 눈이 낮은 봇 (9,000명 → 12,000명): 첫 성공 8.8% → 8.6% · 중형 넘는 회사 6.2% → 6.2% · 대형 1.6% → 1.4%
//     레이블 봇 (12,000명 → 15,000명): 첫 성공 42.6% → 42.0% · 중형 넘는 회사 54.0% → 53.9% · 대형 42.5% → 42.0% · 7~10년 차 가운데 값 43.9억 → 41.7억 (상위 10% 110억 → 109억)
//     새 순위 몫 ÷ 예전 순위 몫: 기획사 소형 1.03 · 중형 1.02 · 대형 0.99, 레이블 소형 1.03 · 중형 1.06 · 대형 1.02. 팬 30만 넘는 팀은 0.86 (8주 내내 높은 순위에 머물지 않아서 — 그런 팀의 매출은 거의 앨범이다)
//     곡 점수로는 팬 3만 아래에서 기획사 68점 아래 1.00배 · 68~80점 1.04배 · 80점 넘음 1.08배, 레이블 0.95배 · 1.00배 · 1.14배
//   v500 (14-11): lbTail 1.12 → 1. 레이블 첫 성공 (25세 10억 ~ 35세)이 45.4% ±6.3 (240곳)로 목표 36%보다 높았다. 레이블 곡 매출의 55%가 이 몫이다. 0.85면 25.8% ±7.8 (120곳)로 너무 낮아, 그 사이를 잇는 곡선에서 36%가 되는 값으로 (임대료를 음악 기획사와 같게 한 것 — CO_OFFICE_F — 까지). 영입 몫을 낮추는 길은 듣지 않았다 — 음악가가 더 잘 와서 수입이 함께 늘었다 (120곳 46.7%)
const CO_CHART = { K: 9, tail: 1.25, tq: 0.3, lbTail: 1, lbTq: 0.1 };
function coChartList(s) { if (!Array.isArray(s.cochart)) s.cochart = []; return s.cochart; }
function coChartJob(g) { return g.solo ? 'solo' : g.lf || g.kind === 'band' ? 'band' : 'idol'; }
// 평가 줄의 열쇠 (music.js CHART_CUT_WK · CHART_HIT_WK의 회사 곡 줄)
function coChartKey(g) { return g.lf ? 'lb' : g.kind === 'band' ? 'coband' : 'coidol'; }
function coChartWho(g) { return `${g.solo ? (g.lbType === 'idol' ? '가수' : '싱어송라이터') : g.kind === 'band' ? '밴드' : '그룹'} ${g.name}`; }
// 그 곡을 낸 그룹의 지금 팬 수와 회사 크기 (music.js chartNow가 회사 곡이면 여기로 보낸다). on: 그 그룹이 아직 우리 회사에 있는가 — 해체했거나 떠났으면 마지막으로 본 팬 수로 순위만 계속 셈하고, 음원 몫 · 음악방송은 없다
function coChartNow(s, e) {
  const t = coOn(s) ? coT(s) : null, g = t ? (t.groups || []).find(x => x.id === e.co) : null;
  return g ? { on: true, t: null, g, fans: coGFans(g), tier: coTier(t, coGF(g)) } : { on: false, t: null, g: null, fans: e.f, tier: e.tier };
}
// 기사에서 한마디를 할 회사: [이름, 부르는 말] (music.js chartNewsAg)
function coChartAg(s, g) { const t = coT(s); return g ? [g.lf ? coFName(t, 'label') : t.name, g.lf ? '레이블' : ''] : ['', '']; }
function coWkRev(r) { return r ? Math.round(chartRev(r) / CO_CHART.K) : 0; }
// 주간 차트에 잡히지 않는 음원 몫 (발매 때 한 번): 예전 식 순위(music.js chartRank — 곡의 힘이 처음부터 다 닿는다고 본 순위. 화면에는 안 보인다)의 순위 몫 × 아직 닿지 못한 몫. q: 곡의 질 (곡 기록의 q), lb: 레이블 음악가의 곡인가
function coTailRev(s, sc, fans, tier, q, lb) {
  const c = lb ? CO_CHART.lbTail : CO_CHART.tail, m = lb ? CO_CHART.lbTq : CO_CHART.tq;
  return c ? Math.round(Math.min(1, c * (1 - chartReach(fans, tier)) * (1 - m * (q || 0))) * chartRev(chartRank(s, sc, fans, 1).peak)) : 0;
}
// 2주째부터 처음 음원 차트 1위에 올랐다: 회사의 '처음 해 본 1위' 마일스톤, 그 곡의 차트 1위 평판 몫(+2 — 발매 때와 같이 데뷔한 그룹 수의 제곱근으로 나눈다). 돌려주는 값: 오른 평판
function coChartNo1(s, t, g, e) {
  if (!t.no1) { t.no1 = true; milestone(s, `${age(s)}세에 우리 회사 「${g.name}」의 「${e.title}」가 음원 차트 1위를 했다.`); }
  const F = t.f[coGF(g)];
  if (e.rp1 || !F) return 0;
  e.rp1 = 1;
  const r0 = F.rep;
  F.rep = U.clamp(F.rep + 2 / Math.sqrt(Math.max(1, t.groups.filter(x => x.debuted).length)), 0, 100);
  e.rpd = (e.rpd || 0) + F.rep - r0;
  return F.rep - r0;
}
// 한 곡의 성적 한 줄 (CEO 보고서 · 묶음 창의 글)
function coChartRes(e) {
  const W = e.wk || [], best = W.reduce((a, r) => r && (!a || r < a) ? r : a, 0);
  return `${best ? `최고 ${best}위 · 10위 안 ${W.filter(r => r && r <= 10).length}주 · 100위 안 ${W.filter(r => r).length}주` : '음원 차트 100위 밖'}${chartShowN(e) ? ` · 음악방송 1위 ${e.wn}회` : ''}${e.hit != null ? ` · 흥행 ${CHART_HIT_N[e.hit]}` : ''}`;
}
// 달마다 (game.js tick — music.js chartMonth 바로 뒤): 진행 중인 회사 곡마다 그달 몫의 주를 셈하고, 음원 몫을 자본금에 넣고 멤버 몫을 정산하고, 분야마다 기록 한 줄을 남긴다
//   알릴 것(이달에 8주가 찬 곡 · 큰일이 있던 곡)은 창 하나로 묶는다 (co_chart). CEO가 맡은 회사의 곡은 창 대신 8주가 찼을 때 CEO 보고서에 한 줄 (내가 쓴 타이틀곡은 창으로 — co_res와 같은 규칙)
//   조용히 끝난 곡(8주 동안 한 번도 100위 안에 못 들었고 이달에 큰일 · 큰 변동도 없는 곡)은 창에도 CEO 보고서에도 올리지 않고, 그달 기록 줄에 8주 성적을 짧게 붙인다. 창에 올릴 곡이 없으면 그달은 창이 없다 (음악가가 많은 레이블은 곡이 끝나는 달마다 창이 떠서 너무 잦았다)
// v374: 수록곡 차트 — 셈은 내 곡과 같은 함수 (music.js CHART_BS · chartBsMake · chartBsReg · chartBsRank · chartBsPost · chartBsRec — v380에 여기서 옮겼다). 음원 몫만 회사 곡 값 (coWkRev)
function coChartMonth(s) {
  if (!Array.isArray(s.cochart) || !s.cochart.length) return;
  if (!coOn(s)) { s.cochart = []; return; }
  // 8주가 찬 곡은 보통 묶음 창을 넘길 때 목록에서 빠진다. 창이 없었어도(조용히 끝난 곡 · CEO가 맡은 회사의 곡) 다음 달에는 뺀다
  s.cochart = s.cochart.filter(e => e && !e.fin && Array.isArray(e.wk));
  const t = coT(s), mo = (calM(s) + 11) % 12 + 1, W = [];
  // v374: 모든 앨범의 수록곡 이달 치 화력을 타이틀들보다 먼저 등록한다 (수록곡 화력은 순위와 상관없다 — 그래서 어느 타이틀 · 수록곡의 순위든 다른 앨범 수록곡을 센다)
  //   v380: 보통은 한 달 처음에 네 목록을 함께 굴려 뒀다 (music.js chartPreOpen — game.js tick). 따로 불렸으면 여기서
  const BS0 = chartBsReady(s, s.cochart);
  for (const e of s.cochart) {
    const N = chartN(e), to = Math.min(N, (s.t - e.t0) * 4), i0 = e.wk.length;
    e.nw = 0;
    if (to <= i0) continue;
    const st = coChartNow(s, e), g = st.g, f = e.cf || 'music', a = g ? (g.disc || []).find(x => x && x.cid === e.id) : null;
    let rep = 0, pay = 0, rec = 0;
    // 최고 순위 · 음악방송 1위가 늘면 그 주에 앨범 줄(g.disc) · 결과 카드 · 내가 쓴 곡의 작품 메모를 고친다
    const R = chartRun(s, e, st, to, { quiet: 1, rev: coWkRev,
      best: r => { e.best = r; if (a) { a.peak = r; if (a.card) a.card.peak = r; } if (e.mn) { const w = s.works.find(x => x && x.ck === e.id); if (w) w.note = chartText(r); } if (r === 1 && g) rep += coChartNo1(s, t, g, e); },
      ms1: () => !!g && liveFirst(g, true, 1),
      wins: n => { e.wn = (e.wn || 0) + n; if (a && a.card) a.card.wins = e.wn; } });
    // 음원 몫: 그 그룹이 아직 우리 회사에 있을 때만 (그룹 달 처리처럼 그 그룹 몫으로 장부에 적는다 — game.js ledGM)
    if (R.rev > 0 && g) {
      const d0 = g.debt;
      ledGM(g, () => { coIn(t, R.rev, '앨범·음원', f); pay = coSettle(s, t, g, R.rev); });
      rec = d0 - g.debt; e.rev = (e.rev || 0) + R.rev; e.kp = (e.kp || 0) + R.rev - pay; e.mp = (e.mp || 0) + pay; if (a) a.rev = (a.rev || 0) + R.rev; // v381: 그 앨범이 번 돈에도 (업계로 돌아갈 때 이어진다)
    }
    chartBig(s, e, R, to);
    const fin = e.wk.length >= N;
    if (fin) { e.fin = s.t; chartHit(s, e); }
    W.push({ e, g, f, R, i0, rev: g ? R.rev : 0, pay, rec, rep, fin, a });
  }
  // v374: 수록곡 순위 · 음원 몫은 모든 타이틀이 이달 치를 등록한 뒤에 매긴다 (같은 주 시장 차트와 맞게). 몫은 부모 앨범 정산에 (타이틀 몫과 같은 장부 · 같은 정산)
  for (const x of W) {
    const e = x.e, B0 = BS0.get(e); if (!B0) { if (x.a) chartBsRec(x.a, e); continue; } // v381: 수록곡이 없는 디지털 싱글도 차트에 든 주 수를 적는다
    const BS = chartBsPost(s, e, B0, coWkRev); x.R.bsr = BS.rev; x.R.bsv = BS.vz;
    if (BS.rev > 0 && x.g) {
      const g = x.g, d0 = g.debt; let p2 = 0;
      ledGM(g, () => { coIn(t, BS.rev, '앨범·음원', x.f); p2 = coSettle(s, t, g, BS.rev); });
      x.rec += d0 - g.debt; x.pay += p2; x.rev += BS.rev; if (x.a) x.a.rev = (x.a.rev || 0) + BS.rev; e.rev = (e.rev || 0) + BS.rev; e.kp = (e.kp || 0) + BS.rev - p2; e.mp = (e.mp || 0) + p2;
    }
    if (x.a) chartBsRec(x.a, e);
  }
  if (!W.length) return;
  const last = e => e.wk[e.wk.length - 1] || 999, ceo = x => !!coCeo(t, x.f) && !x.e.mn;
  // v282: 창 없이 끝난 곡(music.js chartWinOk가 아님 — 최고 51위 밖 · 차트 밖)은 기록 줄 끝에 8주 성적을 꼭 적는다. silent: 8주 내내 100위 밖이고 별일 없던 곡 (CEO 보고서 줄을 만들지 않는다 — 예전 규칙 그대로)
  const quiet = x => x.fin && !chartWinOk(x), silent = x => x.fin && !x.e.wk.some(r => r) && !x.R.bz && !x.R.nw && !(x.e.bs || []).some(b => b.best); // v374: 수록곡만 차트에 들었어도 보고서 줄
  // 기록: 분야(기획사 · 레이블)마다 한 줄 — 지금 순위가 높은 세 곡까지 적고 나머지는 '외 N곡'. CEO가 맡은 회사의 줄은 맡긴 일의 기록으로 (dlRun)
  //   조용히 끝난 곡은 세 곡 안에 못 들어도 줄 끝에 8주 성적을 꼭 적는다 (창이 없으니 여기가 그 곡의 최종 성적이다)
  for (const f of [...new Set(W.map(x => x.f))]) {
    const A = W.filter(x => x.f === f).sort((x, y) => last(x.e) - last(y.e)), rev = A.reduce((n, x) => n + x.rev, 0), Q = A.filter(quiet), M3 = A.filter(x => !Q.includes(x));
    const one = x => {
      const e = x.e, R = x.R, M = e.wk.slice(Math.floor((e.wk.length - 1) / 4) * 4);
      const bg = `${R.run ? ` · ${R.run}주 연속 1위` : R.c1 ? ' · 처음으로 1위' : ''}${R.wm ? ` · 음악방송 1위 ${R.wm}회${R.cr ? ` (${e.wn}관왕)` : ''}` : ''}${(R.bsv || []).map(v => ` · 수록곡 「${v.t}」 역주행 ${v.r}위`).join('')}`;
      if (Q.includes(x)) return `${e.who} 「${e.title}」 ${chartFinLine(e)}${bg}`;
      return `${e.who} 「${e.title}」 ${R.bz ? `${chartBzTag(R.bz)} — ${chartBzMove(R.bz)}` : chartMoveTxt(M)}${bg}`;
    };
    const put = () => {
      addLog(s, `🏢 ${coFName(t, f)} 음원 차트 ${mo}월: ${[M3.slice(0, 3).map(one).join(' / ') + (M3.length > 3 ? ` 외 ${M3.length - 3}곡` : '')].concat(Q.map(one)).filter(Boolean).join(' / ')}${rev > 0 ? ` · 음원 매출 +${fmtWon(rev)}` : ''}`, 'career', f);
      const lg = s.log[s.log.length - 1], pl = A.map(x => x.R.bz && x.R.bz.pl || x.R.nw && x.R.nw.pl).find(Boolean);
      lg.e = 'co_chart_wk'; lg.c = '음원 성적'; if (pl) lg.pl = pl;
    };
    if (coCeo(t, f)) dlRun(put); else put();
  }
  // CEO가 맡은 회사: 8주가 찬 곡마다 CEO 보고서에 한 줄 (돈은 2주째부터 들어온 것 — 발매 때 들어온 음원 매출은 발매 줄에 이미 있다). 멤버에게 나간 돈이 없으면 '멤버 정산' 줄은 뺀다. 조용히 끝난 곡은 보고서 줄을 만들지 않는다 (들어온 돈도 알릴 일도 없다 — 기록 줄에만)
  for (const x of W) if (x.fin && x.g && ceo(x) && !silent(x)) {
    const e = x.e, g = x.g, rv = (e.rev || 0) - (e.r1v || 0);
    ceoRepAdd(s, { f: x.f, ic: g.kind === 'band' ? '🎸' : '🎤', gn: g.name, sh: `「${e.title}」 음원 차트 ${chartN(e)}주 성적`, t: `「${g.name}」 「${e.title}」 음원 차트 ${chartN(e)}주 성적`, res: coChartRes(e),
      rows: [['음원 매출 (2주째부터)', Math.round(rv)]].concat(Math.round(e.mp || 0) ? [['멤버 정산', -Math.round(e.mp)]] : [], ['-', [`${coGW(g).co}에 남는 돈`, Math.round(e.kp || 0), 1]]), net: e.kp || 0, rep: e.rpd || 0, log: `「${g.name}」 「${e.title}」 음원 차트 ${chartN(e)}주 성적: ${coChartRes(e)}.` });
  }
  // 묶음 창: 큰일이 있던 곡이 앞에 (5관왕 이상 · 차트 1위 · N관왕 · 뒤늦은 첫 1위 · 연속 1위 · 큰 변동 순), 그다음 8주가 찬 곡을 최고 순위가 좋은 차례로
  const big = x => { const nw = x.R.nw || {}; return nw.cr >= 5 ? 6 : nw.c1 ? 5 : nw.cr ? 4 : nw.fw != null ? 3 : nw.run ? 2 : x.R.bz ? 1 : 0; };
  // v282: 8주가 찬 곡은 최고 50위 안일 때만, 큰일은 차트 1위에 처음 오름 · 데뷔 뒤 첫 음악방송 1위(뒤늦게 받은 것)만 (N관왕 · 연속 1위는 기록 줄에만 — music.js chartWinOk)
  const L = W.filter(x => !ceo(x) && (chartWinOk(x) || (x.R.bsv && x.R.bsv.some(v => v.over)))).sort((x, y) => big(y) - big(x) || (x.e.best || 999) - (y.e.best || 999));
  if (L.length) {
    // 정산서 한 장: 이달에 음원 몫이 들어온 곡들 (내가 직접 맡은 회사의 곡 + 내가 쓴 곡)
    const B = W.filter(x => x.rev > 0 && !ceo(x)), mem = B.reduce((n, x) => n + x.pay + x.rec, 0), rec = B.reduce((n, x) => n + x.rec, 0), keep = B.reduce((n, x) => n + x.rev - x.pay, 0);
    const rows = B.flatMap(x => x.R.bsr > 0 ? [[`${x.e.who} 「${x.e.title}」`, Math.round(x.rev - x.R.bsr)], [`${x.e.who} 「${x.e.title}」 수록곡`, Math.round(x.R.bsr)]] : [[`${x.e.who} 「${x.e.title}」`, Math.round(x.rev)]]).concat([['멤버 몫', -Math.round(mem)]], rec > 0 ? [['멤버 몫에서 비용 회수', Math.round(rec)]] : [], ['-', [`${B.every(x => x.f === 'label') ? '레이블' : '회사'}에 남는 돈`, Math.round(keep), 1]]);
    queueEv(s, 'co_chart', 0, { mo, keep: Math.round(keep), lb: B.length && B.every(x => x.f === 'label') ? 1 : 0, bill: B.length ? { t: `${mo}월 음원 정산`, rows, px: PX } : null, L: L.map(x => Object.assign({ e: JSON.parse(JSON.stringify(x.e)), fin: x.fin ? 1 : 0, rep: x.rep, bv: x.R.bsv && x.R.bsv.length ? x.R.bsv : undefined }, x.R.bz ? { bz: x.R.bz } : null, chartNwWin(x.R.nw) ? { nw: x.R.nw } : null)) }, true);
  }
  // 유행을 바꾼 곡: 이달 창들 뒤에 '유행을 바꾼 곡' 창이 뜬다
  for (const x of W) if (x.R.ht) hitTrendGo(s, x.e.cp, x.e.title, `우리 회사 ${x.e.who}`);
}
// 묶음 창의 토스트: 곡마다 큰일 · 큰 변동 · 8주 성적, 오른 평판, 이달에 회사에 남은 음원 몫
function coChartToasts(s, d) {
  const T = [], t = coT(s);
  for (const x of d.L) {
    const e = x.e, h = `${e.who} 「${e.title}」 `;
    for (const y of chartNwToasts(e, x.nw, 1)) T.push([y[0], h + y[1].replace('처음 해 본 음악방송 1위', '데뷔 후 첫 음악방송 1위'), y[2]]);
    if (x.bz) { const K = CHART_MK[x.bz.k] || CHART_MK.w; T.push([K[0], `${h}${K[1]} · 음원 차트 ${chartBzMove(x.bz)}`, 'g']); }
    for (const v of x.bv || []) T.push(['📈', `${h}수록곡 「${v.t}」 역주행 · ${v.r}위${v.over ? ' (타이틀보다 위)' : ''}`, 'g']); // v374
    if (x.fin) T.push(['🎵', `${h}${chartN(e)}주 성적 · ${e.best ? `최고 ${e.best}위` : '100위 밖'}${e.hit != null ? ` · 흥행 ${CHART_HIT_N[e.hit]}` : ''}`, e.hit >= 2 ? 'g' : e.hit === 0 ? 'b' : '']);
    if (x.rep > 0.05) { const F = t.f[e.cf]; T.push(['🏢', `${e.cf === 'label' ? '레이블' : '회사'} 평판 +${Math.round(x.rep * 10) / 10}${F ? ` → ${Math.round(F.rep)}` : ''}`, 'g']); }
  }
  if (d.keep > 0) T.push(['💰', `${d.lb ? '레이블' : '회사'}에 남는 음원 매출 +${fmtWon(d.keep)}`, 'g']);
  return T;
}
// 묶음 창에서 기사로 세울 곡: 큰일 · 큰 변동이 있던 첫 곡 (없으면 null — 그달은 성적 줄만). 이달에 8주가 찬 곡의 큰일은 기사로 세우지 않고 그 곡의 성적 줄에 한 줄로 적는다 (내 곡의 최종 성적 창과 같다 — 기사는 '지금 몇 위다' 하는 글이라 활동이 끝난 곡에는 맞지 않는다)
function coChartMain(d) { return (d.L || []).find(x => (x.bz || x.nw) && !x.fin) || null; }
// 8주가 찬 곡의 성적 줄에 덧붙일 큰일 (짧게)
function coChartBigs(x) {
  const e = x.e, nw = x.nw || {}, L = [];
  if (nw.cr) L.push(`음악방송 ${e.wn}관왕`); else if (nw.fw != null) L.push(`발매 ${nw.fw + 1}주 차에 음악방송 1위`);
  if (nw.run) L.push(`음원 차트 ${nw.run}주 연속 1위`); else if (nw.c1) L.push(`발매 ${(e.wk || []).indexOf(1) + 1}주 차에 음원 차트 1위`);
  if (x.bz) L.push(`${chartBzTag(x.bz)} · ${chartBzMove(x.bz)}`);
  return L;
}
E({
  // 한 달에 회사 곡 창은 이것 하나: 위에 그래프(세 곡까지), 큰일이 있던 곡의 기사(주차별 기사와 같은 틀 — music.js chartNewsN · ui.js chartNewsHead), 그 아래 곡마다 성적 한 줄, 정산서 버튼 (ui.js coChartWinHTML)
  // 기사 본문은 사실만 (순위 · 1위 횟수 · 관계자 말). 사람들 반응은 기사 댓글과 커뮤니티 글에만. 토스트는 창을 넘긴 뒤 차례로
  id: 'co_chart', cat: '음원 성적', tag: 'career', keepPop: true,
  title: (s, d) => d.L.length === 1 ? `${d.L[0].e.who} 「${d.L[0].e.title}」 ${d.L[0].fin ? '최종 성적' : '소식'}` : `회사 음원 차트 ${d.mo}월`,
  // 기사 씨앗(nseed)과 무대 사진(pl — 그 곡의 결과 카드로 만든다)은 창이 준비될 때 한 번 정해 사건에 붙여 둔다 (다시 그려도 같은 기사)
  init(s, d) {
    if (!coOn(s) || !Array.isArray(d.L) || !d.L.length) { d.skip = true; return; }
    d.nseed = U.int(1, 2e9);
    const m = coChartMain(d), g = m ? coGroup(s, m.e.co) : null, a = g ? (g.disc || []).find(x => x && x.cid === m.e.id) : null;
    d.pl = a && a.card && typeof plioSong === 'function' ? plioSong(s, { card: a.card, sc: m.e.sc }, 'co') : null;
  },
  html: (s, d) => typeof coChartWinHTML === 'function' ? coChartWinHTML(s, d, EVENTS.co_chart.news(s, d)) : '',
  news(s, d) {
    const m = coChartMain(d);
    if (!m || typeof chartNewsHead !== 'function') return null;
    const N = chartNewsN(s, { e: m.e, bz: m.bz, nw: m.nw, nseed: d.nseed, pl: d.pl });
    N.heads = chartNewsHead(N); N.body = pick => { const P = chartNewsBody(N, pick); if ((m.bv || []).length && P.length) P[0] += ' ' + m.bv.map(v => `수록곡 「${v.t}」도 입소문을 타고 ${v.r}위까지 거꾸로 올라왔다${v.over ? ' (타이틀보다 높은 순위)' : ''}.`).join(' '); return P; }; // v374: 수록곡 역주행
    N.th = d.L.length === 1 ? `「${m.e.title}」 소식` : '회사 음원 차트 소식'; N.ts = coChartToasts(s, d);
    return N;
  },
  text: (s, d) => d.L.map(x => `${x.e.who} 「${x.e.title}」: ${[x.fin ? `${chartN(x.e)}주 성적 — ${coChartRes(x.e)}` : ''].concat(chartNwToasts(x.e, x.nw, 1).map(y => y[1]), x.bz ? [chartBzText(x.e, x.bz)] : []).filter(Boolean).join(' · ')}`).join('\n'),
  plio: (s, d) => d.L.map(x => x.bz && x.bz.pl || x.nw && x.nw.pl).find(Boolean) || null,
  toasts: (s, d) => [['🏢', d.L.length === 1 ? `「${d.L[0].e.title}」 ${d.L[0].fin ? '최종 성적' : '소식'}` : '회사 음원 차트', 'h']].concat(coChartToasts(s, d)),
  // 8주가 찬 곡은 이 창을 넘길 때 목록에서 뺀다 (창이 준비될 때 빼면 달을 넘기는 화면이 마지막 네 주를 그리기도 전에 사라진다). 기록 줄은 달마다 남기는 줄(co_chart_wk)에 이미 있다
  ch: (s, d) => [{ t: '확인', f: s => { const ids = d.L.filter(x => x.fin).map(x => x.e.id); s.cochart = coChartList(s).filter(x => !ids.includes(x.id)); return ''; } }],
});
// ───── 회사 이름 바꾸기 (v194) ─────
E({
  id: 'co_rename', cat: '회사', tag: 'career',
  title: (s, d) => `「${coFName(coT(s), d.f)}」 이름 바꾸기`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); if (!t.f[d.f]) d.skip = true; },
  text: (s, d) => { const t = coT(s), main = d.f === coMainF(t), grp = main && coFields(t).length > 1; return `새 이름을 적는다. 지금까지의 평판 · 기록은 그대로 이어진다.${grp ? '\n그룹 이름도 여기서 바꿀 수 있다.' : ''}`; },
  form: (s, d) => { const t = coT(s), main = d.f === coMainF(t); return [{ k: 'name', label: '회사 이름', value: coFName(t, d.f), max: 20 }].concat(main && coFields(t).length > 1 ? [{ k: 'gname', label: '그룹 이름', value: coGrpName(t), max: 20 }] : []); },
  submitT: () => '바꾸기',
  cancel: () => '', cancelT: () => '그만두기',
  submit(s, d, v) {
    const t = coT(s), f = d.f, main = f === coMainF(t), old = coFName(t, f), name = String(v.name || '').trim(), gn = v.gname != null ? String(v.gname).trim() : null;
    if (!name) return { err: '회사 이름을 적어 주세요' };
    if (gn != null && !gn) return { err: '그룹 이름을 적어 주세요' };
    if (coFields(t).some(x => x !== f && coFName(t, x) === name)) return { err: '우리 그룹에 같은 이름의 회사가 있어요' };
    const L = [];
    if (name !== old) { if (main) t.name = name; else t.f[f].name = name; if (!t.hire) shWorkNm(s, old, name); /* v491 */ (s.usedNames = s.usedNames || []).push(name); L.push(`「${old}」의 이름을 「${name}」${josa(name, '으로').slice(name.length)} 바꿨다.`); }
    if (gn && gn !== coGrpName(t)) { const og = coGrpName(t); t.gname = gn; L.push(`그룹 이름도 「${og}」에서 「${gn}」${josa(gn, '으로').slice(gn.length)} 바꿨다.`); }
    return { log: L.join(' ') || '이름을 그대로 두었다.' };
  },
});
// ───── CEO 결산 보고서 (v192) ─────
// CEO가 맡은 회사의 결과(앨범 성적 · 작품 공개)는 하나씩 창을 띄우지 않고 모아서 보고서 한 장으로 (기사 대신 결산서 모양)
// 사건에 ceoRep(s, d)가 있으면 init으로 결과를 다 낸 뒤 CEO 회사면 보고서 줄을 돌려준다 → 그 창은 건너뛰고 여기에 모은다 (game.js fireEvent)
// 창을 닫으면 회사에 바로 닿는 것만 토스트로: 회사에 남은 돈 · 회사 평판 · 회사 크기 · 대표 등급 (그룹 팬 같은 건 빼고)
function ceoRepAdd(s, it) { const q = s.queue.find(q => q.id === 'co_ceo_rep'); if (q) q.d.L.push(it); else queueEv(s, 'co_ceo_rep', 0, { L: [it] }, true); if (it.log) addLog(s, it.log, 'career', it.f); }
// v202: 보고서 줄의 그룹 이름 (앨범 · 콘서트). 예전 줄은 제목 앞 「그룹」에서 읽는다. 작품(영상 · 애니)은 묶지 않는다
function ceoRepG(x) { return x.gn || (x.ic === '🎤' || x.ic === '🎸' ? (String(x.t).match(/^「([^」]+)」/) || [])[1] : '') || ''; }
function ceoRepSh(x) { return x.sh || String(x.t).replace(/^「[^」]+」\s*/, ''); }
function ceoRepHTML(s, d) {
  const t = coT(s), by = {};
  for (const it of d.L) (by[it.f] = by[it.f] || []).push(it);
  const sec = Object.entries(by).map(([f, L]) => {
    const C = t.f[f] ? coCeo(t, f) : null, cn = C ? ceoName(s, t, f) : '', net = L.reduce((a, x) => a + (x.net || 0), 0), rep = L.reduce((a, x) => a + (x.rep || 0), 0);
    // v202: 한 그룹의 것(컴백 두 번 · 콘서트 등)은 한 덩어리로 묶는다: 그룹 이름 아래 한 줄씩, 정산은 건마다 한 줄 + 합계
    const G = [], gi = {};
    for (const x of L) { const k = ceoRepG(x); if (k && gi[k] != null) G[gi[k]].push(x); else { if (k) gi[k] = G.length; G.push([x]); } }
    const rk = x => x.rank ? ` · ${U.esc(String(x.rank).replace(/\.$/, ''))}` : '';
    const one = x => `<div class="rep-it"><div class="rep-t">${x.ic || '•'} ${U.esc(x.t)}</div><div class="rep-r">${U.esc(x.res)}${rk(x)}</div>${x.rows && x.rows.length ? billHTML({ t: '정산', rows: x.rows }).replace('<div class="bill">', '<div class="bill rep-bill">') : ''}</div>`;
    const grp = A => { const nt = A.reduce((a, x) => a + (x.net || 0), 0); return `<div class="rep-it rep-grp"><div class="rep-t">${A[0].ic || '•'} 「${U.esc(ceoRepG(A[0]))}」 <span class="rep-n">${A.length}건</span></div>${A.map(x => `<div class="rep-r"><b>${U.esc(ceoRepSh(x))}</b> — ${U.esc(x.res)}${rk(x)}</div>`).join('')}${billHTML({ t: '정산', rows: A.map(x => [ceoRepSh(x), Math.round(x.net || 0)]).concat(['-', [nt >= 0 ? '회사에 남는 돈' : '손해', Math.round(nt), 1]]) }).replace('<div class="bill">', '<div class="bill rep-bill">')}</div>`; };
    return `<div class="rep-co"><div class="rep-coh">${CO_FIELDS[f] ? CO_FIELDS[f].ic : '🏢'} ${U.esc(t.f[f] ? coFName(t, f) : f)}${cn ? ` <span>CEO ${U.esc(cn)}</span>` : ''}</div>`
      + G.map(A => A.length > 1 ? grp(A) : one(A[0])).join('')
      + `<div class="rep-sum">${L.length > 1 ? `이번 보고 합계 · ${net >= 0 ? '회사에 남는 돈' : '손해'} <b class="${net >= 0 ? 'pos' : 'neg'}">${net >= 0 ? '+' : '−'}${fmtWon(Math.abs(net))}</b> · ` : ''}회사 평판 <b class="${rep >= 0 ? 'pos' : 'neg'}">${rep >= 0 ? '+' : ''}${Math.round(rep * 10) / 10}</b> → ${Math.round(t.f[f] ? t.f[f].rep : 0)}</div></div>`;
  }).join('');
  return `<div class="ceo-rep"><div class="rep-doc-h">📋 경영 보고서 <span>${calY(s)}년 ${calM(s) + 1}월</span></div>${sec}</div>`;
}
E({
  id: 'co_ceo_rep', cat: 'CEO 보고', tag: 'career', keepPop: true, wide: true,
  title: (s, d) => { const fs = [...new Set(d.L.map(x => x.f))], t = coT(s); return fs.length === 1 && t.f[fs[0]] ? `「${coFName(t, fs[0])}」 CEO 보고서` : 'CEO 보고서'; },
  cond: s => coOn(s),
  text: (s, d) => d.L.map(x => `${x.t}: ${x.res}`).join('\n'),
  html: (s, d) => typeof billHTML === 'function' ? ceoRepHTML(s, d) : '',
  toasts: (s, d) => {
    const t = coT(s), by = {}, T = [['📋', 'CEO 보고서', 'h']];
    for (const it of d.L) { const o = by[it.f] = by[it.f] || { net: 0, rep: 0 }; o.net += it.net || 0; o.rep += it.rep || 0; }
    for (const [f, o] of Object.entries(by)) { const n = t.f[f] ? coFName(t, f) : f; T.push(['💰', `「${n}」 ${o.net >= 0 ? `남은 돈 +${fmtWon(o.net)}` : `손해 ${fmtWon(-o.net)}`}`, o.net >= 0 ? 'g' : 'b']); if (t.f[f]) T.push(['🏢', `「${n}」 평판 ${o.rep >= 0 ? '+' : ''}${Math.round(o.rep * 10) / 10} → ${Math.round(t.f[f].rep)}`, o.rep >= 0 ? 'g' : 'b']); }
    for (const it of d.L) if (it.up) T.push(coTierToast(it.up));
    return T;
  },
  ch: (s, d) => [{ t: '확인', f: () => '' }],
});

// ───── 그룹 한 달 ─────
// 앨범 사이에는 행사·광고·콘서트(밴드는 공연) 수입이 들어온다. 대표가 선택 활동 '영업 뛰기'를 하면 더 들어온다
// 회사 창에 보이는 제작 단계 (v153)
function coAlbStage(s, g) { return g.rel > s.t ? (g.relSz && ALB_SIZE[g.relSz] && g.relN >= 2 ? albStepW(g.relSz, g.rel - s.t) : g.rel - s.t >= (g.relN || 2) ? '편곡 · 작사 중' : '녹음 중') : /* v379: 편곡 · 연습 · 녹음 */ g.alb && g.alb.five ? g.alb.auto ? '전담 프로듀서가 곡을 고르는 중' : '데모곡 심사 중' : g.lf ? '앨범 준비 중' : '컴백 준비 중'; }
function coUnstick(s, g) {
  if (!(g.cbQ || g.nextCb >= 90)) return;
  if (g.alb && g.alb.auto) return;
  if (g.proj && g.debuted) return;
  if (['co_plan', 'co_pick', 'co_res', 'co_sig', 'song_concept', 'title_pick'].some(id => hasQ(s, id))) return;
  g.cbQ = false; g.nextCb = 2;
}
function coGroupMonth(s, t, g, sales) {
  g.months++;
  if (milTeamMon(s, g, [g, 'months', 'cEnd'])) return; // v462: 멤버들이 군 복무로 쉬는 달 (mil.js)
  qFront(s, ['co_res']);
  if (g.proj) { if (coP(s, g.members).filter(x => !(g.ml && g.ml[x.id])).length < 2 /* v462 */ || (g.debuted && g.promo <= 0 && !g.cbQ && !(g.rel > s.t))) { coProjEnd(s, t, g); return; } }
  // v210: 아이돌 · 밴드 멤버(데뷔조 포함)도 그 특기 트레이너가 있으면 없던 특기를 배운다 (달마다 20%, 버츄얼 기수와 같다)
  else for (const x of coP(s, g.members)) { if (milOn(s, x.id, x)) continue; /* v462 */ coLearnMissing(s, x, coGF(g), 0.2); for (const k of coSkillsOf(x)) practice(s, x, k, (cpOff(s, g) === 'pr' ? CBP.off.pr : 1) * /* v396: 쉬는 반기의 연습 */ (k === 'variety' ? 0.4 : 0.9) * (1 + coTeachLv(s, t, k, coGF(g), g) / 80), coTrainM(s, t, k, coGF(g), g)); if (has(x, 'variety') && coTrainer(s, 'variety', coGF(g))) persWith(s, x, (cpOff(s, g) === 'pr' ? CBP.off.pr : 1) * 0.4 * (1 + coTeachLv(s, t, 'variety', coGF(g), g) / 80), coTrainM(s, t, 'variety', coGF(g), g)); /* v458 */ } // v241: 그룹이 있는 방의 특기 · 같은 방 트레이너
  if (coProjHas(t, g) && !g.cbQ && g.nextCb <= 1) { g.nextCb = 2; g.cbRd = 0; }
  // 전담 프로듀서가 기획한 지 한 달: 곡을 고른다 (v155)
  if (g.alb && g.alb.auto && g.alb.auto <= s.t) dlRun(() => ledWrap(s, ledGT(g), '전담 프로듀서 곡 선정', () => coProdPick(s, g)));
  coUnstick(s, g);
  if (!g.debuted) { coCbTick(s, t, g); return; }
  // 다음 앨범 기획은 발매 3~5달 뒤에 시작한다 (v165, 예전엔 활동 중에)
  // v216: 대표의 현장 지원 — 활동 중인 그룹은 팬이 조금 늘고 행사 · 광고가 더 들어온다
  const sup = CO_PHV === 'promo' && g.promo > 0 && g.kind !== 'vt' && !coCeo(t, coGF(g));
  if (g.promo > 0) g.promo--;
  coCbTick(s, t, g);
  const yt = cpOff(s, g) === 'yt', fp = coRsM(s, coGF(g), 'fp'); // v396: 쉬는 반기의 유튜브 — 팬이 덜 떠나고 조금 는다 · v479: 팬 플랫폼
  MK.forEach(m => { g.f[m] = Math.round(g.f[m] * (1 - (1 - cpYtD(yt, loyDecay(g, g.promo > 0 ? 1 : (s.t - g.debutT) > 84 ? 0.993 : 0.996))) * fp)); });
  if (yt) g.f.kr = Math.min(FANCAP.kr, g.f.kr + cpYtF(g.f.kr, 1));
  if (sup) g.f.kr = Math.min(FANCAP.kr, g.f.kr + Math.round((30 + Math.sqrt(g.f.kr) * 2) * coBizF(s) * coLocM(s)));
  const ages = coP(s, g.members).map(x => pAge(s, x)), avg = ages.reduce((a, b) => a + b, 0) / Math.max(1, ages.length);
  // v192: 아이돌 그룹은 평균 30세가 넘으면 빠르게 (music.js idolAgeFade)
  //   v502: 회사의 솔로 가수는 플레이어의 솔로와 같게 45세부터 (music.js CAREERS.solo)
  if (g.solo && !g.lf) { if (avg > 45) { const f = 1 - Math.min(0.02, (avg - 45) * 0.004); MK.forEach(m => { g.f[m] = Math.round(g.f[m] * f); }); } }
  else if (avg > 28) { const f = idolAgeFade(avg, g.kind === 'idol'); MK.forEach(m => { g.f[m] = Math.round(g.f[m] * f); }); if (g.kind === 'idol' && avg > 30 && !g.old30) { g.old30 = 1; addLog(s, `「${g.name}」 멤버 평균 나이가 30세를 넘었다. 팬들이 눈에 띄게 줄고 있다.`, 'career'); } }
  // v315: 멤버의 활동 중단 · 대형 사건 (둘보다 적게 남아 해체하면 여기서 끝)
  if (!coMemMonth(s, t, g)) return;
  // v192: 가끔 멤버 · 그룹 논란 (co_gsc). 그룹마다 한 해에 8%쯤
  // v241: 그룹 대기실에 있는 그룹은 덜 지쳐서 논란이 덜 난다
  if (!g.proj && g.kind !== 'vt' && !g.lf && !hasQ(s, 'co_gsc') && U.chance(0.007 * (coWaitOn(t, g) ? CO_WAIT_M : 1))) queueEv(s, 'co_gsc', 0, { gid: g.id, lvl: U.chance(0.7) ? 'mem' : 'grp' });
  // 행사·광고·콘서트(밴드는 공연) 수입: 팬 한 명당 매달 조금씩 (작은 팬덤도 행사로 먹고산다)
  const side = (g.kind === 'band' ? g.f.kr * 150 : g.f.kr * 200 + g.f.jp * 250 + g.f.us * 150) * coSideM(g) * (cpOff(s, g) === 'so' ? CBP.off.so : 1) /* v396: 쉬는 반기의 개인활동 */ * (sales ? coSalesM(s, 1.3) : 1) * (sup ? 1.15 : 1) * (g.lf && typeof lbLiveM === 'function' ? lbLiveM(s, g.id) : 1);
  if (side > 0) { coIn(t, side, g.kind === 'band' ? '공연' : '행사·광고·콘서트', coGF(g)); coSettle(s, t, g, side); }
  if (g.months >= g.cEnd && !g.renewQ) { g.renewQ = true; queueEv(s, 'co_renew', 0, { gid: g.id }, true); }
}
// 연말 가요 시상식: 소속 그룹이 상을 받으면 회사 평판이 오른다 (그해 가장 큰 상 하나만큼: 대상 +5, 본상 +2, 신인상 +2)
//   v330: 데뷔한 팀이 있는 해에는 대표도 시상식 창을 본다 (상마다 실제 후보 · 수상자 — 내 회사 팀은 '(내 회사)'로. music.js award_show)
function coAwards(s, t) { coAwardsF(s, t, 'music'); if (t.f.label) coAwardsF(s, t, 'label'); if (typeof cereSeen === 'function' && t.groups.some(g => g.debuted && g.kind !== 'vt')) cereSeen(s, '가요'); }
function coAwardsF(s, t, f) {
  const F = t.f[f], lines = [], live = t.groups.filter(g => g.debuted && g.kind !== 'vt' && coGF(g) === f);
  if (!F) return;
  // v330: 고정 문턱(대상 90점 + 팬 100만 명 · 본상 80점 · 신인상 60점 — v270) 대신 그해 음원 성적 + 음반 판매의 실제 순위 (market.js mktAwards — 업계 가수 · 내 팀과 같은 줄에 선다)
  //   평판은 예전처럼 그해 가장 큰 상 하나만큼: 대상 +5, 다른 상 +2
  const A = typeof mktAwards === 'function' ? mktAwards(s) : null;
  let rep = 0;
  for (const g of live) {
    const got = A ? A.c.filter(c => c.w.includes('co:' + g.id)).map(c => c.t) : [];
    if (got.includes('대상')) { rep = 5; if (!t.daesang) { t.daesang = true; milestone(s, `${age(s)}세에 우리 회사 ${josa(`「${g.name}」`, '이가')} 연말 가요 시상식 대상을 받았다.`); } }
    else if (got.length) rep = Math.max(rep, 2);
    for (const n of got) { g.aw.push(`${calY(s)} ${n}`); t.awN++; }
    if (got.length) lines.push(`「${g.name}」 ${got.join('·')}`);
    g.yearBest = 0;
  }
  F.rep = Math.min(100, F.rep + rep);
  if (lines.length) addLog(s, `🏆 연말 가요 시상식에서 우리 회사 ${lines.join(', ')}을 받았다.`, 'career');
}
function coDisband(s, t, g, why, quiet) {
  if (g.lf && typeof lbRelease === 'function') return lbRelease(s, t, g, why, quiet); // v261: 레이블 음악가는 해체가 아니라 레이블을 떠난다
  const vt = g.kind === 'vt', solo = !!g.solo && g.debuted && typeof npcOn === 'function' && npcOn(s);
  if (solo) coNpcBack(s, g, '소속 없음'); // v502: 솔로 가수는 계약이 끝나면 레이블 음악가처럼 업계에서 따로 활동한다
  const v0 = !!g.v0 && coHandV0(s, g, '소속 없음'); // 0기는 업계 버튜버로 (heir.js)
  for (const x of coP(s, g.members)) { if (v0) continue; if (solo) { x.co = null; continue; } x.job = g.kind === 'band' ? '전 밴드 멤버' : vt ? '전 버츄얼 아이돌' : '전 아이돌'; x.co = null; }
  t.groups = t.groups.filter(y => y !== g);
  t.past.push({ name: g.name, kind: g.kind, lf: g.lf || undefined, solo: g.solo, lbType: g.lbType, y0: g.debutY || calY(s), y1: calY(s), best: Math.round(g.best), peakF: g.peakF, why, disc: g.disc || [] }); // v372: 앨범 기록도 남긴다 (켄고 검수)
  if (!quiet) addLog(s, `「${g.name}」 ${vt ? '졸업' : g.solo ? '계약 종료' : '해체'} (${why}).`, 'career');
  if (g.solo) return solo ? `${josa(`「${g.name}」`, '과와')}의 계약이 끝났다. 회사를 떠나 따로 활동한다.` : `${josa(`「${g.name}」`, '이가')} 데뷔하지 못하고 회사를 떠났다.`;
  return vt ? `「${g.name}」 멤버들이 모두 졸업했다.` : `「${g.name}」${josa(g.name, '이가').slice(g.name.length)} 해체했다.`;
}
E({
  id: 'co_renew', cat: '그룹', title: (s, d) => `「${(coGroup(s, d.gid) || {}).name || ''}」 계약 만료`, tag: 'career',
  cond: s => coOn(s),
  init(s, d) {
    const g = coGroup(s, d.gid); if (!g) { d.skip = true; return; } d.nc = Math.max(0.4, Math.round((g.cut - 0.15) * 100) / 100); d.bonus = Math.round(Math.max(1000e4, coGFans(g) * 120) * g.members.length / 1e6) * 1e6;
    if (g.kind === 'vt') d.nc = Math.max(0.2, Math.round((g.cut - 0.1) * 100) / 100); // v496: 플레이어가 버츄얼 아이돌일 때의 재계약과 같게 (vidol.js)
    if (g.solo) d.nc = Math.min(g.cut, Math.max(0.1, Math.round((g.cut - 0.05) * 100) / 100)); // v502: 업계 솔로 가수의 재계약과 같게 (npc.js npcCtCut)
    if (g.lf && typeof lbBonus === 'function') { d.nc = Math.max(0.1, Math.round((g.cut - 0.05) * 100) / 100); d.bonus = lbBonus(coGFans(g)); } // v261
    // v192: 아이돌 · 밴드는 멤버마다 따로 정한다 (30세가 넘으면 잘 안 남고, 그룹 안에서 실력이 낮을수록 남으려 한다. music.js idolStayP)
    if (g.lf && typeof lbStayP === 'function') d.P = Object.fromEntries(coP(s, g.members).map(x => [x.id, lbStayP(s, coT(s), g, x)]));
    //   v385: 설득 (v395: 그 본부의 본부장 — 없으면 대표)만큼 더 남으려 한다 (+15%p × 곡선). 버츄얼 기수도 멤버마다 정한다 (사용자 2026-12-21 — v192에 아이돌 · 밴드만 넣어 기수는 늘 모두 남았다)
    else if (g.kind === 'vt') d.P = Object.fromEntries(coP(s, g.members).map(x => [x.id, coVStayP(s, coT(s), g, x)]));
    else if (g.solo) d.P = Object.fromEntries(coP(s, g.members).map(x => [x.id, Math.max(lbStayP(s, coT(s), g, x), Math.round(U.clamp(idolStayP(pAge(s, x), 0, 0, coGFans(g)) + coCareB(x) + CO_PERS_STAY * coPers(s, coGF(g), g.id), 0.05, 0.97) * 100) / 100)])); // v502: 솔로 가수는 서른이 넘어도 활동한다 — 레이블 음악가의 식과 아이돌의 식 가운데 높은 쪽
    else { const P = coP(s, g.members), avgPw = P.reduce((a, x) => a + idolMemPow(x), 0) / Math.max(1, P.length); d.P = Object.fromEntries(P.map(x => [x.id, Math.round(Math.min(0.97, idolStayP(pAge(s, x), idolMemPow(x), avgPw, coGFans(g)) + cpTrP(g) + coCareB(x) + (coWaitOn(coT(s), g) ? CO_WAIT_STAY : 0) + CO_PERS_STAY * coPers(s, coGF(g), g.id)) * 100) / 100])); } // v241: 그룹 대기실에 있는 그룹은 조금 더 남으려 한다
  },
  text: (s, d) => { const g = coGroup(s, d.gid); return `「${g.name}」 전속 계약이 끝났다. ${g.solo ? '재계약 조건을 내걸었다' : '멤버들이 재계약 조건을 내걸었다'}.\n\n${coPersTxt(s, coGF(g), g.id)}\n${g.lf ? '레이블' : '회사'} 몫 ${pctN(g.cut)} → ${pctN(d.nc)} · 재계약금 ${fmtWon(d.bonus)} (멤버 ${g.members.length}명${d.P ? ', 남는 멤버 몫만' : ''}) · 5년\n${g.kind === 'vt' ? '기수 구독자' : coGW(g).fan} ${fmtFans(coGFans(g))} · 자본금 ${fmtWon(coM(coT(s), coGF(g)))}${d.P ? '\n\n' + coP(s, g.members).map(x => `· ${coVName(x)} (${pAge(s, x)}세) — ${coStayW(d.P[x.id])}`).join('\n') + (g.members.length > 1 ? (g.lf ? '\n\n멤버가 절반 넘게 남아야 계약을 이어 간다. 아니면 레이블을 떠난다.' : g.kind === 'vt' ? '\n\n멤버가 절반 넘게 남아야 기수를 이어 갈 수 있다. 아니면 모두 졸업한다.' : '\n\n멤버가 절반 넘게 남아야 그룹을 이어 갈 수 있다. 아니면 해체된다.') : '') : ''}`; },
  ch: (s, d) => { const g = coGroup(s, d.gid); return [
    { t: '재계약한다', h: `재계약금 ${d.P ? '최대 ' : ''}${fmtWon(d.bonus)}`, ok: s => coM(coT(s), coGF(g)) >= d.bonus, f: s => { const t = coT(s); if (d.P) return coRenewEach(s, t, g, d); coOut(t, d.bonus, '재계약금', coGF(g)); g.cut = d.nc; g.cEnd = g.months + 60; g.renewQ = false; return `「${g.name}」${josa(g.name, '과와').slice(g.name.length)} 5년 재계약을 했다. 회사 몫 ${pctN(d.nc)}.`; } },
    { t: g.kind === 'vt' ? '졸업시킨다' : g.lf || g.solo ? '재계약하지 않는다' : '해체한다', no: 1, f: s => coDisband(s, coT(s), g, '계약 만료', true) },
  ]; },
});
// v385: 설득이 재계약에 주는 몫 · 버츄얼 기수 멤버 하나가 남을 가능성 — 나이는 보지 않는다 (버튜버는 전성기가 길다 — music.js vtAgeFade). 바탕 80%, 기수 안에서 구독자가 많을수록 혼자 설 자신이 커서 덜 남고 (±15%p),
//   기수 구독자가 많을수록 조금 더 (±10%p), 챙겨 준 만큼 (coCareB) · 그룹 대기실 · 설득
const CO_PERS_STAY = 0.15;
function coVStayP(s, t, g, x) {
  const P = coP(s, g.members), avg = P.reduce((a, y) => a + (y.co.subs || 0), 0) / Math.max(1, P.length), r = Math.log2(Math.max(1, x.co.subs || 0) / Math.max(1, avg));
  return Math.round(U.clamp(0.8 - 0.15 * U.clamp(r, -1, 1) + U.clamp((Math.log10(1 + coVSubs(s, g)) - 5) * 0.08, -0.1, 0.1) + coCareB(x) + (coWaitOn(t, g) ? CO_WAIT_STAY : 0) + CO_PERS_STAY * coPers(s, 'vidol', g.id) + cpTrP(g), 0.05, 0.97) * 100) / 100;
}
// v192: 재계약 마음 (숫자는 안 보이고 말로만)
function coStayW(p) { return p >= 0.7 ? '남고 싶어 한다' : p >= 0.45 ? '고민 중이다' : p >= 0.2 ? '떠날 생각이 크다' : '떠나려고 마음먹었다'; }
// v208: 남는 멤버가 절반 이하면 해체한다 (예전엔 둘만 남아도 이어 갔다)
// 멤버마다 남을지 정한다: 둘 이상 남으면 줄어든 채로 이어 가고(떠난 멤버 몫만큼 팬도 조금 떠난다), 아니면 해체
function coRenewEach(s, t, g, d) {
  const f = coGF(g), P = coP(s, g.members), stay = P.filter(x => U.chance(d.P[x.id] != null ? d.P[x.id] : 0.6)), out = P.filter(x => !stay.includes(x)), sn = stay.map(coVName).join(', ');
  coPersUse(s, f, stay.length, out.length, g.id); // v385
  // v199: 솔로(혼자 데뷔한 아이돌)는 남으면 그대로 이어 간다
  if (stay.length < Math.min(2, P.length) || (P.length > 1 && stay.length * 2 <= P.length)) {
    coDisband(s, t, g, '재계약 불발', true);
    if (g.lf || g.solo && g.debuted) return g.solo ? `${josa(g.name, '은는')} 재계약하지 않았다. ${josa(coGW(g).co, '을를')} 떠나 따로 활동한다.` : `「${g.name}」 멤버 ${P.length}명 가운데 ${stay.length ? `${stay.map(x => x.name).join(', ')}만 남겠다고 했다` : '남겠다는 사람이 없었다'}. 밴드는 레이블을 떠났다.`;
    if (g.kind === 'vt') return `「${g.name}」 멤버 ${P.length}명 가운데 ${sn ? `${sn}만 남겠다고 했다` : '남겠다는 사람이 없었다'}. 기수는 모두 졸업했다.`;
    return !stay.length ? `「${g.name}」 멤버 모두 재계약하지 않았다. 그룹은 해체됐다.` : stay.length === 1 ? `「${g.name}」 멤버 가운데 ${stay[0].name}만 남겠다고 했다. 혼자서는 그룹을 이어 갈 수 없어 해체했다.` : `「${g.name}」 멤버 ${P.length}명 가운데 ${stay.map(x => x.name).join(', ')}만 남겠다고 했다. 절반이 넘게 떠나서 그룹을 해체했다.`;
  }
  const cost = Math.round(d.bonus * stay.length / Math.max(1, P.length) / 1e6) * 1e6;
  coOut(t, cost, '재계약금', f); g.cut = d.nc; g.cEnd = g.months + 60; g.renewQ = false;
  if (g.lf || g.solo) { g.f0 = coGFans(g); for (const x of stay) ernAdd(s, x, cost / stay.length); } // v261: 레이블 음악가 — 다음 재계약 때 견줄 팬 수 · 재계약금은 남는 멤버가 받는다
  if (!out.length) return g.solo ? `${josa(g.name, '과와')} 5년 재계약을 했다. ${coGW(g).co} 몫 ${pctN(d.nc)} · 재계약금 ${fmtWon(cost)}.` : `「${g.name}」 멤버 전원이 5년 재계약을 했다. ${coGW(g).co} 몫 ${pctN(d.nc)} · 재계약금 ${fmtWon(cost)}.`;
  const n0 = P.length, vn = out.map(coVName); if (g.v0) coHandV0(s, g, '소속 없음', out); // v502: 0기의 떠난 멤버는 업계 버튜버로
  for (const x of out) { if (!g.v0) x.job = g.kind === 'band' ? '전 밴드 멤버' : g.kind === 'vt' ? '전 버츄얼 아이돌' : '전 아이돌'; x.co = null; g.members = g.members.filter(id => id !== x.id); if (g.pos) delete g.pos[x.id]; }
  if (g.kind === 'vt') { // v385: 기수 구독자는 멤버 채널의 합이라 떠난 멤버의 채널만큼 준다
    const b = g.f.kr; g.f.kr = coVSubs(s, g); const nv = vn.join(', ');
    return `${josa(nv, '은는')} 재계약하지 않고 졸업했다. 「${g.name}」 ${g.members.length}명이 5년 재계약을 하고 이어 간다. 구독자 ${fmtFans(Math.max(0, b - g.f.kr))}이 함께 떠났다.\n\n회사 몫 ${pctN(d.nc)} · 재계약금 ${fmtWon(cost)} (남은 멤버 몫만)`;
  }
  const keep = 1 - 0.5 * out.length / n0;
  MK.forEach(m => { g.f[m] = Math.round(g.f[m] * keep); });
  if (g.kind === 'idol') g.pos = assignIdolPos(s, g.members.slice());
  g.tw0 = Math.max(0, (g.tw0 || 0) - 5);
  const nm = out.map(x => x.name).join(', ');
  return `${josa(nm, '은는')} 재계약하지 않고 떠났다. 「${g.name}」 ${g.members.length}명이 5년 재계약을 하고 이어 간다. ${coGW(g).fan} ${Math.round((1 - keep) * 100)}%쯤이 함께 떠났다.\n\n${coGW(g).co} 몫 ${pctN(d.nc)} · 재계약금 ${fmtWon(cost)} (남은 멤버 몫만)`;
}
// ───── v315 (14-5): 내 회사 아이돌 그룹 멤버의 활동 중단 · 대형 사건 (music.js 'v315' 구역 — 내 그룹과 같은 확률. 갈등의 상대는 내 회사라 작은 회사 배율이 없다) ─────
//   데뷔한 아이돌 그룹만 (밴드 · 버츄얼 · 솔로 · 프로젝트 그룹 · 레이블 음악가는 아직). 둘보다 적게 남으면 해체 (coDisband — 재계약 불발과 같게)
function coMemMonth(s, t, g) {
  if (g.kind !== 'idol' || g.proj || g.lf || g.solo || coP(s, g.members).length < 2) return true;
  const ok = id => g.members.includes(id) && s.people[id] && s.people[id].alive && s.people[id].co;
  if (!memHzTick(s, g, ok, x => memHzBack(s, g, x), x => coMemQuit(s, t, g, x, 'hz'))) return false;
  for (const x of coP(s, g.members)) {
    if (!ok(x.id) || gHz(g, x.id)) continue;
    if (g.ml && coP(s, g.members).length <= 2) break; // v462: 복무하는 동안 팀이 해체하지 않게
    const k = memRoll(1);
    if (k === 'hz') memHzStart(s, g, x, coP(s, g.members).length > 2 ? '남은 멤버들로' : '혼자 남은 멤버가');
    else if (k && !coMemQuit(s, t, g, x, k)) return false;
  }
  return true;
}
function coMemQuit(s, t, g, x, why) {
  const n0 = coP(s, g.members).length, ln = memOutTx(g, x, why, true);
  x.job = '전 아이돌'; x.co = null; g.members = g.members.filter(id => id !== x.id); delete g.pos[x.id]; if (g.hz) delete g.hz[x.id];
  addLog(s, ln, 'career');
  if (coP(s, g.members).length < 2) {
    coDisband(s, t, g, '멤버 탈퇴', true);
    queueEv(s, 'mem_out', 0, { co: 1, end: 1, tt: `「${g.name}」 해체`, tx: `${ln}\n\n혼자 남은 멤버로는 그룹을 이어 갈 수 없다. 「${g.name}」${josa(g.name, '을를').slice(g.name.length)} 해체했다.` }, true);
    return false;
  }
  const fr = memFanCut(g, n0, why);
  g.pos = assignIdolPos(s, g.members.slice());
  g.tw0 = Math.max(0, (g.tw0 || 0) - 5);
  queueEv(s, 'mem_out', 0, { co: 1, tt: '소속 그룹 멤버의 탈퇴', tx: `${ln}\n\n「${g.name}」 ${g.members.length}명이 계속한다. 그룹 팬 ${Math.round(fr * 100)}%쯤이 함께 떠났다. 포지션을 다시 나눴다.` }, true);
  return true;
}
// ───── 그룹 · 멤버 · 회사 논란 (v192) ─────
// 데뷔한 아이돌 · 밴드는 가끔 논란이 난다 (멤버 하나 · 그룹 · 회사). 팬 충성도가 떨어지고 팬도 조금 빠진다. 회사 논란은 우리 회사 그룹 모두에 번진다
const CO_GSC = { mem: ['열애설', '태도 논란', 'SNS 발언 논란', '사생활 논란'], grp: ['립싱크 논란', '표절 의혹', '팬 기만 논란', '무대 태도 논란'], co: ['정산 갈등 의혹', '갑질 논란', '팬 소통 소홀 논란', '부실한 운영 논란'] };
function coGscGs(s, t, d) { return d.lvl === 'co' ? t.groups.filter(g => g.kind !== 'vt' && g.debuted && !g.proj && coGF(g) === 'music') : [coGroup(s, d.gid)].filter(Boolean); }
function coGscHit(s, t, d, k, fanK, repK) {
  const G = coGscGs(s, t, d), per = d.lvl === 'co' ? 0.6 : 1, L = [];
  for (const g of G) { const ly = loyAdd(g, -d.sev * k * per), fr = Math.min(0.3, d.sev * fanK * per / 100); MK.forEach(m => { g.f[m] = Math.round(g.f[m] * (1 - fr)); }); L.push(`「${g.name}」 팬 충성도 ${ly} → ${loyTxt(g)}`); }
  if (t.f.music && repK) t.f.music.rep = U.clamp(t.f.music.rep - d.sev * repK, 0, 100);
  return L.join(' · ');
}
E({
  id: 'co_gsc', cat: '논란', tag: 'career',
  title: (s, d) => d.lvl === 'co' ? `「${coFName(coT(s), 'music')}」 ${d.what}` : `「${(coGroup(s, d.gid) || {}).name || ''}」 ${d.what}`,
  cond: s => coOn(s),
  init(s, d) {
    const t = coT(s), g = d.lvl === 'co' ? null : coGroup(s, d.gid);
    if (!t.f.music || (d.lvl !== 'co' && (!g || !g.debuted)) || !coGscGs(s, t, d).length) { d.skip = true; return; }
    d.what = U.pick(CO_GSC[d.lvl]); d.sev = U.int(1, 3);
    if (d.lvl === 'mem') { const x = U.pick(coP(s, g.members).filter(x => !milOn(s, x.id, x))); if (!x) { d.skip = true; return; } d.mid = x.id; d.mn = x.name; }
  },
  text: (s, d) => {
    const t = coT(s), w = ['', '작게', '꽤', '크게'][d.sev];
    const head = d.lvl === 'mem' ? `「${(coGroup(s, d.gid) || {}).name}」 멤버 ${d.mn}의 ${d.what}이 ${w} 퍼졌다.` : d.lvl === 'grp' ? `「${(coGroup(s, d.gid) || {}).name}」 ${d.what}이 ${w} 퍼졌다.` : `우리 회사 「${coFName(t, 'music')}」 ${d.what}이 ${w} 퍼졌다. 소속 그룹 팬들도 술렁인다.`;
    return `${head}\n\n${coGscGs(s, t, d).map(g => `「${g.name}」 팬 충성도 ${loyTxt(g)}`).join(' · ')}`;
  },
  ch: (s, d) => [
    { t: '빠르게 사과문을 낸다', h: '팬 충성도가 덜 떨어진다 · 회사 평판 조금 ↓', f: s => `${d.what}에 사과문을 냈다. ${coGscHit(s, coT(s), d, 2.5, 1.5, 0.5)}` },
    { t: '대응하지 않는다', h: '조용히 지나갈 수도, 더 커질 수도 있다', f: s => U.chance(0.5) ? `${d.what}은 조용히 지나갔다. ${coGscHit(s, coT(s), d, 1, 0.5, 0)}` : `대응하지 않자 ${d.what}이 더 커졌다. ${coGscHit(s, coT(s), d, 5, 3, 1)}` },
  ],
});

// ───── 버츄얼 아이돌 기수 (vidol 분야) ─────
// 기수를 데뷔시킬 때 아바타를 고른다 (멤버마다 자본금). 데뷔하면 멤버마다 자기 채널로 방송하고 구독자가 따로 는다 (버츄얼 아이돌 직업과 같은 눈금)
// 수입: 방송 후원·멤버십(매달) · 광고·협업(영업을 하면 더) · 굿즈 · 3D 라이브 콘서트. 3D 모델·굿즈·라이브는 대표가 정한다
const CO_VAV = [[2, 'Live2D 아바타', 300e4], [3, '고급 Live2D 아바타', 800e4], [4, '처음부터 3D 모델', 3000e4]];
//   v340: 3D 라이브 문턱 30만 (vidol.js VI_LIVE와 같이 1.5배)
const CO_V3D = { cost: 3000e4 }, CO_VGOODS = 300e4, CO_VLIVE = { cost: 2e8, min: 30e4 }, CO_VSAT = 300e4;
function coVAppeal(s, t, x) {
  // v205: 춤도 조금 본다 (가산점, 없어도 손해는 없다: 춤 60이면 +2.4)
  const C = VI_CORP, sk = talkLv(x) /* v459 */ * 0.6 + Math.max(lv(x, 'vocal'), lv(x, 'game'), lv(x, 'acting')) * 0.4 + lv(x, 'dance') * 0.04;
  // 운: 기수마다(g.mo, 같이 뜨거나 같이 묻힌다) · 멤버마다(x.co.luck) 다르다
  const g = coGroup(s, x.co.gid);
  return sk * 0.8 + C.edit + Math.min(3, x.co.av || 2) * C.av + coTier(t, 'vidol') * C.tier + (x.co.d3 ? C.d3 : 0) + coRsA(s, 'vidol', 'av') /* v480 */ + (x.tal.star - 50) * 0.3 + (g ? g.mo * 0.75 + U.clamp(g.tw0 || 0, 0, CO_SQ_MAX) / 8 : 0) + (x.co.luck || 0);
}
function coVSubs(s, g) { return coP(s, g.members).reduce((a, x) => a + (x.co.subs || 0), 0); }
function coVName(x) { return x.co.given || x.name; }
// 버츄얼 아이돌 분야 평판: 활동 기수가 많을수록 하나하나의 일로는 덜 오른다
function coVRep(s, t, v) { const n = t.groups.filter(g => g.kind === 'vt' && g.debuted).length; t.f.vidol.rep = Math.min(100, t.f.vidol.rep + v / Math.sqrt(Math.max(1, n))); }
E({
  id: 'co_vav', cat: '기수 데뷔', tag: 'career',
  title: (s, d) => `「${(coGroup(s, d.gid) || {}).name || ''}」 아바타`,
  cond: s => coOn(s),
  init(s, d) { if (!coGroup(s, d.gid)) d.skip = true; },
  text: (s, d) => { const g = coGroup(s, d.gid); return `「${g.name}」 멤버\n${coP(s, g.members).map(x => `· ${x.name} (${pAge(s, x)}세) — ${coMemberSub(s, x)}`).join('\n')}\n\n데뷔할 아바타를 정하자. 좋은 아바타일수록 시청자가 많이 모인다.\n「${coFName(coT(s), 'vidol')}」 자본금 ${fmtWon(coM(coT(s), 'vidol'))}`; },
  ch: (s, d) => { const g = coGroup(s, d.gid), m = g.members.length, t = coT(s); return CO_VAV.map(([av, n, c0]) => [av, n, coVAvC(s, c0)]).map(([av, n, c]) => ({ t: n, h: `${fmtWon(c)} × ${m}명 = ${fmtWon(c * m)}${coM(t, 'vidol') >= c * m ? '' : ` · 자본금 ${fmtWon(c * m - coM(t, 'vidol'))} 모자람`}`, f: s => coVDebut(s, coT(s), g, av, c) })); },
});
function coVAvC(s, c) { return Math.round(c * coRsM(s, 'vidol', 'av') / 1e4) * 1e4; } // v480: 아바타 기술 — 제작비
function coVDebut(s, t, g, av, c) {
  const P = coP(s, g.members), tier = coTier(t, 'vidol');
  coOut(t, c * P.length, '아바타 제작비', 'vidol'); g.debt += c * P.length;
  for (const x of P) {
    x.co.given = x.co.sn || vtRpName(x.g); (s.usedNames = s.usedNames || []).push(x.co.given);
    x.co.av = Math.min(3, av); x.co.d3 = av >= 4; x.co.subs = Math.round(tier * 2500 * U.fl(0.7, 1.3) * Math.pow(10, coRsA(s, 'vidol', 'av') / 16)); /* v480: 매력과 같은 만큼 (vidol.js viTarget) */ x.co.peak = x.co.subs; x.co.luck = U.normal(0, 2);
  }
  g.debuted = true; g.debutT = s.t; g.debutY = calY(s); g.f.kr = coVSubs(s, g);
  t.f.vidol.rep = Math.min(100, t.f.vidol.rep + 1);
  if (!t.vfirst) { t.vfirst = true; milestone(s, `${age(s)}세에 우리 회사 첫 버츄얼 아이돌 「${g.name}」${josa(g.name, '이가').slice(g.name.length)} 데뷔했다.`); }
  return `「${g.name}」 데뷔! ${P.map(coVName).join(', ')}${josa(coVName(P[P.length - 1]), '이가').slice(coVName(P[P.length - 1]).length)} 첫 방송을 했다. (아바타 ${fmtWon(c * P.length)})`;
}
function coVGenMonth(s, t, g, sales) {
  g.months++;
  if (!g.debuted) { if (!hasQ(s, 'co_vav') && ++g.nextCb >= 101) { g.nextCb = 99; queueEv(s, 'co_vav', 0, { gid: g.id }, true); } return; }
  // 한 회사 시청자층은 겹친다: 회사 전체 구독자가 많을수록 멤버 하나가 더 크기 어렵다
  const sat = 1 + t.groups.filter(y => y.kind === 'vt').reduce((a, y) => a + coVSubs(s, y) / (y === g ? 1 : coRsM(s, 'vidol', 'cb')), 0) / CO_VSAT; // v480: 합동 방송 시스템 — 다른 기수와 나뉘는 몫만
  let rev = 0; const off = vuOff(s, g.vu); // v398: 단체곡이 없는 반기의 활동
  for (const x of coP(s, g.members)) {
    if (milOn(s, x.id, x)) { x.co.subs = Math.round((x.co.subs || 0) * MILF); if (g.cEnd - g.months <= 6) g.cEnd++; continue; } // v462: 복무 중 — 채널을 쉬고, 재계약은 전역한 뒤에
    // v209: 데뷔한 기수 멤버도 그 특기 트레이너가 있으면 없던 특기를 배운다 (달마다 20%). 게임은 트레이너가 없어도 방송하며 조금씩 (6%)
    //   예전엔 연습생만 배워서, 연습생 기간이 짧은 버츄얼 아이돌은 특기가 빈 채로 데뷔해 그대로였다
    coLearnMissing(s, x, 'vidol', 0.2, k => k === 'game' ? 0.06 : 0);
    for (const k of coSkillsOf(x)) practice(s, x, k, (k === 'variety' ? 1.5 : 0.8) * (1 + coTeachLv(s, t, k, 'vidol', g) / 80) * (off === 'pr' ? CBP.off.pr : 1), coTrainM(s, t, k, 'vidol', g));
    if (has(x, 'variety')) persWith(s, x, 1.5 * (1 + coTeachLv(s, t, 'variety', 'vidol', g) / 80) * (off === 'pr' ? CBP.off.pr : 1), coTrainM(s, t, 'variety', 'vidol', g)); // v458: 방송 일
    const c = x.co, tg = viTarget(coVAppeal(s, t, x), false) / sat, before = c.subs || 0;
    // v241: 그룹 대기실에 있는 기수는 덜 지쳐서, 구독자가 빠질 때 덜 빠진다
    c.subs = before < tg ? before + Math.round((tg - before) * U.fl(0.02, 0.06) * 1.6 + U.int(3, 20)) : Math.round(before * cpYtD(off === 'yt', U.fl(1 - 0.01 * (coWaitOn(t, g) ? CO_WAIT_M : 1), 1))); if (off === 'yt') c.subs = Math.min(Math.max(c.subs, vuCap()), c.subs + cpYtF(before, 1));
    if (pAge(s, x) > 36) c.subs = Math.round(c.subs * vtAgeFade(pAge(s, x)));
    c.peak = Math.max(c.peak || 0, c.subs);
    if (c.subs >= 1000) rev += c.subs * VT_INC * U.fl(0.6, 1.4);
    if (before < 1e5 && c.subs >= 1e5) { addLog(s, `우리 회사 ${josa(coVName(x), '이가')} 구독자 10만 명을 넘었다.`, 'good'); }
    if (before < 1e6 && c.subs >= 1e6) { milestone(s, `${age(s)}세에 우리 회사 ${josa(coVName(x), '이가')} 구독자 100만 명을 넘었다.`); coVRep(s, t, 2); }
  }
  g.f.kr = coVSubs(s, g);
  // 대표 등급에는 기수 구독자의 절반만 센다 (멤버 여럿의 구독자를 더한 수라서)
  g.peakF = Math.max(g.peakF, g.f.kr); t.peakF = Math.max(t.peakF, Math.round(g.peakF * 0.5));
  // 광고·협업: 구독자가 많을수록 (영업을 하면 더)
  rev += g.f.kr * 60 * (sales ? coSalesM(s, 1.3) : 1); if (off === 'so') rev *= CBP.off.so;
  if (rev > 0) { coIn(t, rev, '방송 후원·멤버십', 'vidol'); coSettle(s, t, g, rev); }
  if (g.months >= g.cEnd && !g.renewQ) { g.renewQ = true; queueEv(s, 'co_renew', 0, { gid: g.id }, true); }
}
// 대표가 정하는 일: 3D 모델 · 굿즈 · 3D 라이브 콘서트 (회사 창 그룹 탭)
function coV3dWho(s, g) { return coP(s, g.members).filter(x => !x.co.d3); }
function coVActs(s, t, g) {
  const A = [], w3 = coV3dWho(s, g), sub = coVSubs(s, g), P = coP(s, g.members);
  if (w3.length) A.push({ t: '3D 모델 만들기', h: `${w3.map(coVName).join(', ')} · ${fmtWon(CO_V3D.cost * w3.length)} · 3D 데뷔 방송 후원이 들어오고 시청자가 는다`, ok: coM(t, 'vidol') >= CO_V3D.cost * w3.length, why: '자본금이 모자라다', btn: '만들기', run: s => {
    coOut(t, CO_V3D.cost * w3.length, '3D 모델', 'vidol'); g.debt += CO_V3D.cost * w3.length;
    let inc = 0; for (const x of w3) { x.co.d3 = true; x.co.subs = Math.round(x.co.subs * 1.1); inc += x.co.subs * U.fl(200, 400); }
    coIn(t, inc, '3D 데뷔 방송', 'vidol'); coSettle(s, t, g, inc); coVRep(s, t, 0.5);
    return `${w3.map(coVName).join(', ')} 3D 데뷔! 후원 ${fmtWon(inc)}.`;
  } });
  const gw = coVGoodsWhy(s, t, g), au = g.auto || {}, line = c => ` · 자동: 자본금 ${fmtWon(c + coFixed(s, t) * CO_AUTO_RES)} 이상일 때`;
  A.push({ t: '굿즈 내기', h: `${fmtWon(coVGoodsCost(s, g))} · 구독자가 많을수록 많이 팔린다 · 6개월에 한 번${au.goods ? line(coVGoodsCost(s, g)) : ''}`, why: gw, opts: [
    { btn: '내기', on: true, ok: !gw, run: s => coVGoods(s, t, g) }, coVAutoBtn(g, 'goods')] });
  const lw = coVLiveWhy(s, t, g);
  A.push({ t: '3D 라이브 콘서트', h: `${fmtWon(CO_VLIVE.cost)} · 멤버들의 노래·춤·예능 실력이 좋을수록 잘된다 · 무대 꾸밈 · 시청권을 정한다 · 1년에 한 번${au.live ? line(CO_VLIVE.cost) : ''}`, why: lw, opts: [
    { btn: '기획하기', on: true, ok: !lw, run: s => { fireEvent(s, 'co_vl_plan', { gid: g.id }); return ''; } }, coVAutoBtn(g, 'live')] }); // v208: 기획 창 → 실시간 방송 창
  return A;
}
// 기수 굿즈 · 3D 라이브 (피드백 31: 자동으로도 연다. 자동일 때는 창 없이 기록만)
function coVAutoBtn(g, k) { const on = !!(g.auto || {})[k]; return { btn: on ? '🔁 자동 켜짐' : '🔁 자동', on, ok: true, run: () => { (g.auto = g.auto || {})[k] = !on; return ''; } }; }
function coVGoodsCost(s, g) { return CO_VGOODS * coP(s, g.members).length; }
function coVGoodsWhy(s, t, g) { return g.goodsT > s.t ? `${g.goodsT - s.t}개월 뒤에 다시 낼 수 있다` : coM(t, 'vidol') < coVGoodsCost(s, g) ? '자본금이 모자라다' : ''; }
function coVGoods(s, t, g) { return ledWrap(s, ledGT(g), '굿즈', () => coVGoods0(s, t, g)); }
function coVGoods0(s, t, g) {
  const c = coVGoodsCost(s, g);
  g.goodsT = s.t + 6; coOut(t, c, '굿즈 제작비', 'vidol');
  const inc = coVSubs(s, g) * U.fl(300, 600) * (coSalesOn(s, t, 'vidol') ? coWithCeo(s, t, 'vidol', () => coSalesM(s, 1.3)) : 1) * (1 + 0.3 * coMkc(s, 'vidol', g.id)) * coRsM(s, 'vidol', 'gd'); // v477
  coIn(t, inc, '굿즈', 'vidol'); coSettle(s, t, g, inc);
  return ''; // v209: 굿즈는 기록 없이 결산표 숫자로만
}
function coVLiveWhy(s, t, g) {
  const P = coP(s, g.members), sub = coVSubs(s, g), all3d = P.every(x => x.co.d3);
  return g.liveT > s.t ? `${g.liveT - s.t}개월 뒤에 다시 열 수 있다` : !all3d ? '멤버 모두 3D 모델이 있어야 한다' : sub < CO_VLIVE.min ? `기수 구독자가 ${fmtFans(CO_VLIVE.min)}을 넘어야 한다` : !coMk(s, 'vidol') ? CO_MK_NO : coM(t, 'vidol') < CO_VLIVE.cost ? '자본금이 모자라다' : '';
}
function coVLive(s, t, g, quiet) { return ledWrap(s, ledGT(g), '3D 라이브 콘서트', () => coVLive0(s, t, g, quiet)); }
// v208: 3D 라이브 콘서트도 직접 기획한다 (무대 꾸밈 · 시청권) → 실시간 방송 창 → 결산. 자동을 켜 두면 열 수 있게 될 때 이 기획 창을 띄운다
//   첫 창에서 전담 프로듀서에게 맡기면 결과 기사로. CEO가 맡은 회사는 예전처럼 창 없이 (CEO가 멤버들에게 맞는 꾸밈을 고른다)
//   열기(sc) = 꾸밈에 따라 노래 · 춤 · 예능 레벨을 섞은 값 + 구독자 규모. 멤버들이 잘하는 쪽으로 꾸미면 잘된다. 시청권: 무료면 수입이 적고 구독자가 많이 는다
const CO_VL_MIX = { even: { n: '고르게', h: '노래 · 춤 · 토크를 고루 넣는다', w: [0.4, 0.2, 0.4] }, song: { n: '노래 중심', h: '라이브 노래를 길게 한다', w: [0.6, 0.15, 0.25] }, dance: { n: '춤 · 퍼포먼스 중심', h: '3D 안무와 무대 연출을 크게 한다', w: [0.25, 0.55, 0.2] }, talk: { n: '토크 · 게임 중심', h: '시청자와 이야기하고 게임을 한다', w: [0.2, 0.1, 0.7] } };
const CO_VL_PRICE = [{ n: '무료 공개', h: '누구나 볼 수 있다 · 수입은 후원 · 굿즈뿐 · 구독자가 많이 는다', inc: 0.45, gain: 1.7 }, { n: '유료 (보통)', h: '보통 값의 시청권', inc: 1, gain: 1 }, { n: '프리미엄', h: '비싼 시청권 · 수입이 크지만 보는 사람이 줄어 구독자는 덜 는다 · 무대가 아쉬우면 원성이 크다', inc: 1.35, gain: 0.55 }];
function coVlSc(s, g, mix) { const P = coP(s, g.members), w = (CO_VL_MIX[mix] || CO_VL_MIX.even).w; return P.reduce((a, x) => a + lv(x, 'vocal') * w[0] + lv(x, 'dance') * w[1] + lv(x, 'variety') * w[2], 0) / Math.max(1, P.length); }
function coVlBest(s, g) { return Object.keys(CO_VL_MIX).sort((a, b) => coVlSc(s, g, b) - coVlSc(s, g, a))[0]; }
function coVlHow(sc) { return sc >= 70 ? '무대가 끝나자 채팅창이 박수로 가득 찼다.' : sc >= 50 ? '무난하게 공연을 마쳤다.' : '멤버들이 긴장해서 실수가 잦았다.'; }
function coVlRun(s, t, g, pl) {
  const P = coP(s, g.members), sub = coVSubs(s, g), pr = CO_VL_PRICE[pl.p] || CO_VL_PRICE[1], mix = CO_VL_MIX[pl.mix] ? pl.mix : 'even';
  g.liveT = s.t + 12; coOut(t, CO_VLIVE.cost, '3D 라이브 제작비', 'vidol');
  const sc = Math.round(U.clamp(coVlSc(s, g, mix) + Math.log10(1 + sub) * 4 + U.normal(0, 7) - 5 + coRsA(s, 'vidol', 'l3'), 0, 100)), l3 = coRsM(s, 'vidol', 'l3'); // v480
  const flop = pl.p === 2 && sc < 55; // 프리미엄인데 무대가 아쉬우면 환불 요구 · 원성 (수입이 줄고 평판이 떨어진다)
  const inc = Math.round(sub * U.fl(1000, 1600) * (0.6 + sc / 100) * pr.inc * (flop ? 0.8 : 1));
  coIn(t, inc, '3D 라이브', 'vidol'); const pay = coSettle(s, t, g, inc) || 0;
  for (const x of P) x.co.subs = Math.round(x.co.subs * (1 + (sc >= 60 ? U.fl(0.04, 0.1) : U.fl(0, 0.03)) * pr.gain * l3));
  coVRep(s, t, flop ? -1 : sc >= 70 ? 2 : 0.5);
  g.lives = (g.lives || 0) + 1; g.best = Math.max(g.best || 0, sc);
  if (!t.vlive) { t.vlive = true; milestone(s, `${age(s)}세에 우리 회사 「${g.name}」 첫 3D 라이브 콘서트를 열었다.`); }
  return { sc, sub, inc, pay, cost: CO_VLIVE.cost, net: inc - pay - CO_VLIVE.cost, gain: coVSubs(s, g) - sub, mix, p: CO_VL_PRICE[pl.p] ? pl.p : 1 };
}
function coVlRows(r) { return [[`${CO_VL_PRICE[r.p].n} · 시청권 · 후원 · 굿즈`, r.inc], ['3D 라이브 제작비', -r.cost], ['멤버 몫', -r.pay], '-', [r.net >= 0 ? '회사에 남는 돈' : '손해', r.net, 1]]; }
// 실시간 방송 창 (live.js liveStream, 3D LIVE). 손님으로는 같은 회사의 다른 기수가 들어온다
function coVlSpec(s, t, g, r) {
  if (typeof liveStage !== 'function') return null;
  const mates = t.groups.filter(x => x.kind === 'vt' && x.debuted && x.id !== g.id).map(x => x.name).slice(0, 3);
  return liveStage({ k: 'stream', place: PF.live.n, t: `【3D LIVE】 ${g.name} 콘서트`, g: g.name, cn: g.name, mem: [[g.name, '']], mi: 0, key: true, sc: r.sc, z: { sk: (r.sc - 55) / 12 },
    x: { sub: 'concert', subs: r.sub, nick: g.name, co: '', mgr: true, mates, d3: true, grp: coP(s, g.members).map(x => [x.id, x.g === '남' ? 'm' : 'f']), sx: liveSx(coP(s, g.members)).slice(0, 1) } });
}
function coVlCm(sc) { return sc >= 70 ? ['\u00053D 무대 미쳤음 진짜', '\u0005다음 라이브도 무조건 봄', '\u0005멤버들 합 너무 좋았음', '\u0006중간에 렉 걸려서 아쉬웠음'] : sc >= 50 ? ['무난하게 재밌었음', '\u0005토크 파트 좋았음', '\u0006좀 짧았던 듯', '\u0005다음엔 더 잘할 듯'] : ['\u0006실수가 너무 잦았음', '\u0006기대보다 별로였음', '\u0006준비가 덜 된 느낌', '\u0005그래도 멤버들 고생했음']; }
function coGQ(s, id, gid) { return s.queue.some(q => q.id === id && q.d && q.d.gid === gid) || !!(s.pending && s.pending.id === id && s.pending.d && s.pending.d.gid === gid); }
// CEO가 맡은 회사: 창 없이 연다 (멤버들에게 가장 맞는 꾸밈 · 시청권은 v359부터 CEO 성향 — 세계 버츄얼 회사와 같은 WCO_VLP: 공격 투자형 · 유명인 영입형은 프리미엄, 그 밖은 보통)
function coVLive0(s, t, g, quiet) {
  const C = coCeo(t, 'vidol'), td = C && ceoTd(s, C), r = coVlRun(s, t, g, { mix: coVlBest(s, g), p: td && typeof WCO_VLP !== 'undefined' ? WCO_VLP[td] || 1 : 1 }), how = coVlHow(r.sc);
  if (quiet) return `「${g.name}」 3D 라이브 콘서트를 열었다. ${how} 매출 ${fmtWon(r.inc)} (제작비 ${fmtWon(CO_VLIVE.cost)}).`;
  return showResult(s, `「${g.name}」 3D 라이브 콘서트`, `${how}\n\n매출 ${fmtWon(r.inc)} (제작비 ${fmtWon(CO_VLIVE.cost)})`, `「${g.name}」 3D 라이브 콘서트. 매출 ${fmtWon(r.inc)}.`);
}
E({
  id: 'co_vl_plan', cat: '3D 라이브 콘서트', tag: 'career',
  title: (s, d) => `「${(coGroup(s, d.gid) || {}).name || ''}」 3D 라이브 콘서트 기획`,
  cond: s => coOn(s),
  init(s, d) { const g = coGroup(s, d.gid), t = coT(s); if (!g || coVLiveWhy(s, t, g) || (d.gau && (!(g.auto || {}).live || coCeo(t, 'vidol')))) d.skip = true; },
  text: (s, d) => { const g = coGroup(s, d.gid), t = coT(s); return `${d.gau ? '3D 라이브 콘서트를 열 수 있게 됐다. ' : ''}어떤 무대로 꾸밀지, 시청권을 얼마에 팔지 정한다. 멤버들이 잘하는 쪽으로 꾸밀수록 반응이 좋다.\n\n기수 구독자 ${fmtFans(coVSubs(s, g))} · 제작비 ${fmtWon(CO_VLIVE.cost)} · 자본금 ${fmtWon(coM(t, 'vidol'))}\n` + coP(s, g.members).map(x => `· ${coVName(x)} — 노래 ${lvi(x, 'vocal')} · 춤 ${lvi(x, 'dance')} · 예능 ${lvi(x, 'variety')}`).join('\n'); },
  form: (s, d) => [{ type: 'head', label: '무대 꾸밈' }].concat(Object.entries(CO_VL_MIX).map(([k, M]) => ({ k: 'mix', type: 'radio', v: k, on: k === 'even', label: M.n, sub: M.h })),
    [{ type: 'head', label: '시청권' }], CO_VL_PRICE.map((P, i) => ({ k: 'p', type: 'radio', v: String(i), on: i === 1, label: P.n, sub: P.h }))),
  submitT: () => '공연 시작',
  fbtn: (s, d) => { const g = coGroup(s, d.gid), GP = g && coGProd(s, g); return GP ? [{ t: `전담 프로듀서 ${GP.name}에게 맡기기`, h: '꾸밈 · 시청권을 알아서 정한다 · 결과는 기사로 본다', f: s => { fireEvent(s, 'co_vl_res', { gid: g.id, pl: { mix: coVlBest(s, g), p: 1 }, mode: 'prod' }); return ''; } }] : []; },
  cancel: (s, d) => { const g = coGroup(s, d.gid); if (g && d.gau) g.vlAsk = s.t + 6; return ''; }, cancelT: () => '그만두기',
  submit(s, d, v) {
    const g = coGroup(s, d.gid), t = coT(s); if (!g) return {};
    const w = coVLiveWhy(s, t, g); if (w) return { err: w };
    coTdAdd(s, coT(s), 'vidol', 'vlS', U.clamp(parseInt(v.p, 10) || 0, 0, CO_VL_PRICE.length - 1), 'vlN'); // v358: 내 경영 성향 기록 (3D 라이브 시청권)
    fireEvent(s, 'co_vl_res', { gid: g.id, pl: { mix: CO_VL_MIX[v.mix] ? v.mix : 'even', p: U.clamp(parseInt(v.p, 10) || 0, 0, CO_VL_PRICE.length - 1) }, mode: 'me' }); return {};
  },
});
E({
  id: 'co_vl_res', cat: '3D 라이브 콘서트', tag: 'career', keepPop: true, wide: true, ledA: () => '3D 라이브 콘서트',
  title: (s, d) => `「${(coGroup(s, d.gid) || {}).name || d.gn || ''}」 3D 라이브 콘서트 결산`,
  cond: s => coOn(s),
  live: (s, d) => d.mode === 'me' ? d.sp : null,
  init(s, d) {
    const t = coT(s), g = coGroup(s, d.gid);
    if (!g || coVLiveWhy(s, t, g)) { d.skip = true; return; }
    d.gn = g.name; d.r = coVlRun(s, t, g, d.pl || {}); d.sp = coVlSpec(s, t, g, d.r);
    if (d.mode !== 'me') d.card = { lines: coVlCm(d.r.sc) };
  },
  text: (s, d) => `${CO_VL_MIX[d.r.mix].n} · ${CO_VL_PRICE[d.r.p].n}. ${coVlHow(d.r.sc)}`,
  news(s, d) {
    const r = d.r, A = `「${d.gn}」`, g = coGroup(s, d.gid), GP = d.mode === 'prod' ? coGProd(s, g) : null;
    const heads = r.sc >= 70 ? [`${A} 3D 라이브 콘서트, 채팅창이 박수로 가득`, `${A}, 3D 라이브로 동시 접속 몰려`] : r.sc >= 50 ? [`${A}, 3D 라이브 콘서트 무난하게 마쳐`, `${A} 3D 라이브 콘서트 열어`] : [`${A} 3D 라이브 콘서트, 실수 잇따라`, `${A} 3D 라이브…아쉬움 남겨`];
    const body = [`버츄얼 아이돌 ${josa(A, '이가')} 3D 라이브 콘서트를 열었다. ${CO_VL_MIX[r.mix].n}으로 꾸민 무대였고, ${CO_VL_PRICE[r.p].n}로 공개했다.`, `${GP ? `기획은 전담 프로듀서 ${josa(GP.name, '이가')} 맡았다. ` : ''}${coVlHow(r.sc)}`];
    const ts = [['🎙️', `3D 라이브 · ${CO_VL_MIX[r.mix].n}`, ''], ['🔥', `반응 ${r.sc}`, r.sc >= 70 ? 'g' : r.sc < 50 ? 'b' : ''], ['💰', r.net >= 0 ? `수익 +${fmtWon(r.net)}` : `손해 ${fmtWon(-r.net)}`, r.net >= 0 ? 'g' : 'b'], ['📈', `기수 구독자 ${sgnFans(r.gain)}`, r.gain > 0 ? 'g' : '']];
    return { who: A, heads, body, sec: '방송', t: d.gn, sc: r.sc, wins: r.sc >= 65 ? 1 : 0, live: d.sp, bill: { t: '3D 라이브 정산', rows: coVlRows(r) }, ts };
  },
  html: (s, d) => d.mode !== 'me' && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.co_vl_res.news(s, d))
    : `<div class="m-text">${rich(EVENTS.co_vl_res.text(s, d))}</div>` + (typeof stResHTML === 'function' ? stResHTML(streamBoxes(d.sp, { don: d.r.inc, donK: '공연 수입', gain: d.r.gain })) : '') + billHTML({ t: '3D 라이브 정산', rows: coVlRows(d.r) }) + (d.sp && typeof liveBtnHTML === 'function' ? liveBtnHTML(d.sp, '콘서트 다시 보기') : ''),
  toasts: (s, d) => { const r = d.r; return [['🎙️', `「${d.gn}」 3D 라이브 콘서트 결산`, 'h'], ['🔥', `반응 ${r.sc} · ${coVlHow(r.sc)}`, r.sc >= 70 ? 'g' : r.sc < 50 ? 'b' : ''], ['💰', r.net >= 0 ? `수익 +${fmtWon(r.net)}` : `손해 ${fmtWon(-r.net)}`, r.net >= 0 ? 'g' : 'b'], ['📈', `기수 구독자 ${sgnFans(r.gain)}`, r.gain > 0 ? 'g' : '']]; },
  ch: (s, d) => [{ t: '확인', f: () => `「${d.gn}」 3D 라이브 콘서트 (${CO_VL_MIX[d.r.mix].n} · ${CO_VL_PRICE[d.r.p].n}). 반응 ${d.r.sc} · ${d.r.net >= 0 ? `남은 돈 ${fmtWon(d.r.net)}` : `손해 ${fmtWon(-d.r.net)}`}.` }],
});
// ───── 기획사 그룹 굿즈 · 단독 콘서트 (v179, 버츄얼 기수의 굿즈 · 3D 라이브와 같은 틀) ─────
// 굿즈: 6개월에 한 번, 멤버 한 명당 제작비, 팬이 많을수록 많이 팔린다
// 콘서트: 1년에 한 번, 그룹 팬 20만 명부터. 멤버들의 노래 · 춤(밴드는 파트 연주) · 예능 실력이 좋을수록 잘된다
// 3D 라이브와 콘서트는 나중에 '큰 행사'로 바꿀 자리다 (앞으로-할-일.md, 사용자 2026-11-13)
const CO_GGOODS = CO_VGOODS, CO_GLIVE = { cost: 2e8, min: 20e4 };
function coGActGrps(t) { return t.groups.filter(g => g.kind !== 'vt' && g.debuted && !g.proj && !g.lf); }
function coGGoodsCost(s, g) { return CO_GGOODS * coP(s, g.members).length; }
function coGGoodsWhy(s, t, g) { return g.mz != null ? milRestW(s, g) : !g.debuted ? '데뷔한 뒤에 낼 수 있다' : g.goodsT > s.t ? `${g.goodsT - s.t}개월 뒤에 다시 낼 수 있다` : coM(t, 'music') < coGGoodsCost(s, g) ? '자본금이 모자라다' : ''; }
function coGGoods(s, t, g) { return ledWrap(s, ledGT(g), '굿즈', () => coGGoods0(s, t, g)); }
function coGGoods0(s, t, g) {
  const c = coGGoodsCost(s, g);
  g.goodsT = s.t + 6; coOut(t, c, '굿즈 제작비', 'music');
  const inc = Math.round(coGFans(g) * U.fl(300, 600) * (coSalesOn(s, t, 'music') ? coWithCeo(s, t, 'music', () => coSalesM(s, 1.3)) : 1) * (1 + 0.3 * coMkc(s, 'music', g.proj ? null : g.id)) * coRsM(s, 'music', 'gd')); // v477
  coIn(t, inc, '굿즈', 'music'); coSettle(s, t, g, inc);
  return ''; // v209: 굿즈는 기록 없이 결산표 숫자로만
}
function coGLiveWhy(s, t, g) { return g.mz != null ? milRestW(s, g) : !g.debuted ? '데뷔한 뒤에 열 수 있다' : g.liveT > s.t ? `${g.liveT - s.t}개월 뒤에 다시 열 수 있다` : coGFans(g) < CO_GLIVE.min ? `그룹 팬이 ${fmtFans(CO_GLIVE.min)}을 넘어야 한다` : !coMk(s, 'music') ? CO_MK_NO : coM(t, 'music') < CO_GLIVE.cost ? '자본금이 모자라다' : ''; }
function coGLive(s, t, g, quiet) { return ledWrap(s, ledGT(g), '단독 콘서트', () => coGLive0(s, t, g, quiet)); }
function coGLive0(s, t, g, quiet) {
  const P = coP(s, g.members), fans = coGFans(g), band = g.kind === 'band';
  g.liveT = s.t + 12; coOut(t, CO_GLIVE.cost, '콘서트 제작비', 'music');
  const avg = P.reduce((a, x) => a + (band ? lv(x, x.co.part || 'vocal') * 0.7 + lv(x, 'vocal') * 0.3 : lv(x, 'vocal') * 0.4 + lv(x, 'dance') * 0.4 + lv(x, 'variety') * 0.2), 0) / Math.max(1, P.length);
  const sc = U.clamp(avg + Math.log10(1 + fans) * 4 + U.normal(0, 7) - 5 + coRsA(s, 'music', 'sg'), 0, 100); // v479: 무대 기술
  const inc = Math.round(fans * U.fl(1000, 1600) * (0.6 + sc / 100) * (1 + 0.15 * coMkc(s, 'music', g.proj ? null : g.id)) * coRsM(s, 'music', 'sg'));
  coIn(t, inc, '콘서트', 'music'); coSettle(s, t, g, inc);
  const up = sc >= 60 ? U.fl(1.04, 1.1) : U.fl(1, 1.03); for (const m in g.f) g.f[m] = Math.round(g.f[m] * up);
  coVRepF(t, 'music', sc >= 70 ? 2 : 0.5);
  g.cons = (g.cons || 0) + 1;
  if (!t.gcon) { t.gcon = true; milestone(s, `${age(s)}세에 우리 회사 「${g.name}」 첫 단독 콘서트를 열었다.`); }
  const hid = vnFor(s, inc / 77000), at = hid ? `${vnN(hid)}에서 ` : ''; vnShow(s, hid, g.name, null, null); // v424: 표값 7만 7천 원으로 어림한 크기의 공연장 (돈은 그대로)
  const how = `${at}${sc >= 70 ? '열었다. 앙코르 요청이 끝없이 이어졌다.' : sc >= 50 ? '열었다. 무난하게 공연을 마쳤다.' : '열었다. 멤버들이 긴장해서 실수가 잦았다.'}`;
  if (quiet) return `「${g.name}」 단독 콘서트를 ${how} 매출 ${fmtWon(inc)} (제작비 ${fmtWon(CO_GLIVE.cost)}).`;
  return showResult(s, `「${g.name}」 단독 콘서트`, `${how}\n\n매출 ${fmtWon(inc)} (제작비 ${fmtWon(CO_GLIVE.cost)})`, `「${g.name}」 단독 콘서트. 매출 ${fmtWon(inc)}.`);
}
// 그룹 탭의 굿즈 · 콘서트 줄 (자동 버튼은 기수와 같은 coVAutoBtn)
function coGActs(s, t, g) {
  if (g.lf) return typeof lbGActs === 'function' ? lbGActs(s, t, g) : [];
  const au = g.auto || {}, line = c => ` · 자동: 자본금 ${fmtWon(c + coFixed(s, t, 'music') * CO_AUTO_RES)} 이상일 때`, gw = coGGoodsWhy(s, t, g), lw = coGLiveWhy(s, t, g);
  return [
    { t: '굿즈 내기', h: `${fmtWon(coGGoodsCost(s, g))} · 팬이 많을수록 많이 팔린다 · 6개월에 한 번${au.goods ? line(coGGoodsCost(s, g)) : ''}`, why: gw, opts: [{ btn: '내기', on: true, ok: !gw, run: s => coGGoods(s, t, g) }, coVAutoBtn(g, 'goods')] },
    // v193: 아이돌 그룹은 단독 콘서트를 직접 기획한다 (공연장 → 부를 곡 → 순서 → 토크 → 입장료, concert.js). 밴드는 예전대로
    g.kind === 'idol' && typeof ccWhy === 'function' ? (() => { const cw = ccWhy(s, t, g); return { t: '단독 콘서트', h: `앨범 ${CC_MIN.alb}장 · 그룹 팬 ${fmtFans(CC_MIN.fans)}부터 · 비용을 다 회수한 뒤 · 공연장 → 부를 곡 → 순서(하이라이트) → 토크 → 입장료를 정한다 · 1년에 한 번${au.live ? line(ccCostMin(s, 0)) : ''}`, why: cw, opts: [{ btn: '기획하기', on: true, ok: !cw, run: s => { fireEvent(s, 'co_cc_venue', { gid: g.id }); return ''; } }, coVAutoBtn(g, 'live')] }; })()
      : { t: '단독 콘서트', h: `${fmtWon(CO_GLIVE.cost)} · 그룹 팬 ${fmtFans(CO_GLIVE.min)}부터 · 멤버들의 ${g.kind === 'band' ? '연주 · 노래' : '노래 · 춤 · 예능'} 실력이 좋을수록 잘된다 · 1년에 한 번${au.live ? line(CO_GLIVE.cost) : ''}`, why: lw, opts: [{ btn: '열기', on: true, ok: !lw, run: s => coGLive(s, t, g) }, coVAutoBtn(g, 'live')] }];
}
// 연말 결산: 버츄얼 아이돌 분야 평판은 가장 큰 기수의 구독자만큼 오른다
function coViYear(s, t) {
  const F = t.f.vidol, L = t.groups.filter(g => g.kind === 'vt' && g.debuted);
  if (!L.length) return;
  const best = Math.max(...L.map(g => coVSubs(s, g)));
  F.rep = U.clamp(F.rep + U.clamp(Math.log10(1 + best) - 4.3, -1.5, 3) * 1.3, 0, 100);
  addRes(s, `🎙️ 버츄얼 아이돌 연말 결산: 가장 큰 기수 구독자 ${fmtFans(best)}.`);
}
// 자회사 세우기: 어느 분야든 중형이 되면, 그룹 자본금으로 다른 분야의 자회사를 세운다 (새 자회사는 소형부터, 이름은 따로)
// 새 자회사 (v169): 모회사가 5억을 출자하고, 처음 평판은 그룹 등급을 따른다 (그룹 이름값은 따로 두지 않는다, 사용자 결정)
const CO_SUB_REP = [10, 10, 14, 18, 24, 30, 36];
// v264: 새 회사의 시작 평판은 경력이 아니라 그 분야에서의 인기로 정한다 (v213의 '그 분야 일을 해 본 적이 없으면 절반'을 없앴다)
//   사용자: "경력 말고 그 분야에서 인기가 압도적으로 많으면 조금 높게 시작하는 정도로 · 마케팅 팀장으로 30년 일했다고 대중이 새 회사에 관심 갖지 않잖아"
//   바탕: 첫 회사 5 (아무도 모르는 회사), 자회사는 그룹 등급 값 그대로(CO_SUB_REP, v169). 그 위에 그 분야 직업(CO_EXP)으로 모은 팬
//   (s.jf — 아이돌로 활동 중이면 그룹 팬의 20%도)이 10만을 넘으면 조금씩, 톱스타(100만)면 +5 — 갈수록 가파른 곡선. 화면에는 따로 알리지 않는다
//   v265: 1천만에서 다 받던 것을 100만으로 낮췄다 (사용자: "한국 한정으로 1천만이면 사실상 세계 최고의 유명인인데 일반인보다 겨우 2배 평판 높은 게 맞나 / 좀 줄여야 될 거 같지 않아?")
const CO_EXP = { music: ['idol', 'band', 'solo', 'player', 'composer', 'lyricist', 'producer', 'anr', 'trainer', 'dancer', 'marketer'], vidol: ['vidol', 'youtube', 'editor'], mcn: ['youtube', 'vidol', 'editor'], video: ['actor', 'director', 'writer', 'acttrainer', 'variety', 'editor', 'model'], anime: ['animator', 'adir', 'voice', 'webtoon', 'webnovel', 'illust'], label: ['band', 'solo', 'player', 'composer', 'lyricist', 'producer', 'anr', 'idol'] }; // 그 분야 인기를 셀 직업 (팬이 없는 스태프 직업은 0으로 셈)
function coFieldFans(s, f) {
  const J = s.jf || {}, L = CO_EXP[f] || [], t = s.tracks.idol;
  let n = 0; for (const id of L) n += J[id] || 0;
  if (L.includes('idol') && t && t.st === 'active' && t.g && typeof groupFans === 'function') n += groupFans(t.g) * 0.2;
  return n;
}
function coPopB(s, f) { const x = U.clamp(Math.log10(1 + coFieldFans(s, f)) - 5, 0, 1); return x * x; } // 0~1: 팬 10만 0 · 20만 0.09 · 50만 0.49 · 100만 1
const CO_POP_REP = 5;
function coStartRep(s, f, base) { return base + Math.round(CO_POP_REP * coPopB(s, f)); }
function coSubRep(t) { return CO_SUB_REP[Math.max(coRank(t), t.rankMax || 0)] || 10; }
function coAddSub(s, t, f, name) {
  const rep = coStartRep(s, f, coSubRep(t));
  t.f[f] = { rep, tier: coTierOfRep(rep, 1), name, money: 0, since: s.t, cap: 0, re: 0, L: {}, Y: {} };
  coInvest(s, t, f, CO_ADD_COST);
  (s.usedNames = s.usedNames || []).push(name);
  milestone(s, `${age(s)}세에 ${coGrpName(t)}에 자회사 「${name}」(${CO_FIELDS[f].n})을 세웠다.`);
}

// ───── MCN (mcn 분야) ─────
// 연습생 대신 이미 활동 중인 업계 스트리머·버튜버에게 영입 제안을 보낸다 (환생 없음: 채널·구독자·이름 그대로)
// 수입: 크리에이터 수익 중 회사 몫 + 광고 영업 수수료(대표가 영업을 하면 더). 편집자 직원이 크리에이터를 맡으면 더 빨리 큰다
// 계약이 끝나면 크리에이터가 남을지 정한다: 계약하는 동안 많이 컸을수록, 회사가 클수록, 회사 몫이 낮을수록 남는다
function coMcnP(s, t, x, cut) {
  const c = Math.log10(Math.max(1000, x.yt.subs));
  // v385: 설득 (v395: 본부장 — 없으면 대표)만큼 더 받아들인다 — 설득 30이면 +3%p · 50이면 +9%p · 70이면 +17%p · 90이면 +28%p (예전엔 헤드헌터의 스카우트 · 전달력)
  //   우리보다 큰 MCN에 있는 사람은 접촉이 어렵다: 크기 차이마다 −15%p × (1 − 설득 곡선) (사용자 '기획-직원개편')
  return U.clamp(0.6 + (coTier(t, 'mcn') + t.f.mcn.rep / 50 - (c - 3)) * 0.25 - (cut - 0.2) * 2 - (x.yt.mcn ? 0.15 : 0) - 0.15 * coMcnHard(t, x) * (1 - coPers(s, 'mcn')) + 0.35 * coPers(s, 'mcn') - (EDX.on && edCoRoom(s) <= 0 ? CO_CRX.ac : 0) /* v496 */, 0.03, 0.92);
}
// 지금 있는 MCN이 우리보다 몇 단계 큰가 (소속이 없거나 우리만 하면 0)
function coMcnHard(t, x) { const a = x.yt.mcn && AG[x.yt.mcn]; return a ? Math.max(0, (a.tier || 1) - coTier(t, 'mcn')) : 0; }
// ───── MCN 캐스팅 디렉터 (v196 크리에이터 발굴 팀장 → v199 헤드헌터 → v385) ─────
// 있으면: 영입 후보가 한두 명 늘고 더 나은 사람이 오며, 크리에이터의 '앞으로 1년'을 내다본다 (모두 곡선 coHHc)
function coMFind(s) { return coHH(s, 'mcn'); }
function coMFindB(s) { return coHHSc(s, 'mcn'); }
// 크리에이터의 내년 기세 배수를 미리 정해 둔다 (연말에 coMcnYear가 이 값으로 바꾼다)
function mcnNx(x) { const y = x.yt; if (y.nx == null) y.nx = Math.round(U.fl(0.75, 1.3) * 100) / 100; return y.nx; }
// 헤드헌터가 본 앞으로 1년: 지금 기세 × 내년 배수. 스카우트가 낮을수록 잘못 본다 (같은 사람은 늘 같은 답 · 헤드헌터가 크면 다시 볼 때 달라진다). 없으면 null
// v199: 흔들림 = 0.5 × (1 − 0.92 × (스카우트/100)²) — 낮을 땐 거의 그대로, 높아질수록 빠르게 정확해진다
function coMFindSee(s, x) {
  const F = coMFind(s); if (!F || !x || !x.yt) return null;
  const y = x.yt, r = y.tg * mcnNx(x) / Math.max(1, y.subs), u = (hashN(y.ch + F.id + ':mf') % 10001) / 5000 - 1, e = r * Math.exp(u * 0.5 * (1 - 0.92 * coHHc(coMFindB(s)))); // v386: 팀 스카우트
  return e >= 2 ? [4, '크게 뜰 것 같다'] : e >= 1.3 ? [3, '오를 것 같다'] : e >= 0.95 ? [2, '비슷할 것 같다'] : [1, '꺾일 것 같다'];
}
function coMcnWhy(s, t) {
  if (hasQ(s, 'co_mscout') || hasQ(s, 'co_mpick')) return '영입 후보를 보는 중';
  if (t.mscoutT > s.t) return `${t.mscoutT - s.t}개월 뒤에 다시 보낼 수 있다`;
  // v366: 크리에이터는 수 한도도 사옥 자리도 없다 (출근하지 않고 개인 방송을 MCN이 돕는다 — 사용자 2026-12-17 답 2). 편집자가 모자라지 않게 하는 것은 플레이어 · CEO 몫
  if (!coMcnPool(s, t).length) return '지금 영입을 제안할 채널이 없다';
  return '';
}
// v366: 크리에이터는 사옥 자리를 쓰지 않는다 (예전 v241 coCrSeat — 사무실 · 로비 자리)
E({
  id: 'co_mpick', cat: 'MCN', title: '영입 조건', tag: 'career',
  cond: s => coOn(s),
  text: s => `업계 스트리머·버튜버에게 영입 제안을 보낸다. 수익 중 회사 몫을 정하자. 몫이 클수록 회사가 버는 돈은 많지만, 받아들이는 크리에이터는 줄어든다.

회사와 크기 차이가 아주 큰 크리에이터는 몫을 5%씩 다르게 부른다.`,
  ch: s => CO_MCN_CUTS.map(c => ({ t: `회사 몫 ${pctN(c)}`, f: s => { fireEvent(s, 'co_mscout', { cut: c }); return ''; } })).concat([{ t: '그만둔다', no: 1, f: () => '' }]),
});
// v343: 순위표에 있는 국내 개인 채널에서 고른다. 회사를 맡을 때는 그 회사 소속을 먼저 데려온다.
function coMcnPool(s, t, own) {
  if (!wOn(s)) return [];
  const max = Math.pow(10, 4.4 + coTier(t, 'mcn') * 0.4 + 0.45 * coHHc(coMFindB(s)));
  return (s.w.yc || []).map(id => s.w.P[id]).filter(r => {
    if (!r || !r.yc || r.id === s.me || r.st === 2 || mktBMk(r) !== 'kr' || !(own && r.yc[4] === own) && milOn(s, r.id, r) /* v461 — 회사를 맡을 때 그 회사 소속은 복무 중이어도 */) return false;
    const x = s.people[r.id];
    if (x && (x.alive === false || x.co || x.coT || x.yt && (x.yt.gone || x.yt.mcn === 'me'))) return false;
    const subs = mktBSubs(s, r.id);
    return (own && r.yc[4] === own) || (subs >= 10 ** 3.3 && subs < max);
  });
}
function coMcnScout(s, t, want, own) {
  const HL = pvMcL(s, t), pool = U.shuffle(coMcnPool(s, t, own)), eye = coHHc(coMFindB(s));
  if (HL.length) { const W = new Map(pool.map(r => [r, Math.pow(Math.random(), 1 / Math.max(0.05, pvMcA(HL, mktBSubs(s, r.id) || 0)))])); pool.sort((a, b) => W.get(a) - W.get(b)); } // v397: 영입 방향 (뒤에서부터 고른다 — 무게가 큰 쪽이 뒤로)
  const picked = own ? pool.filter(r => r.yc[4] === own).slice(0, want) : [];
  const rest = pool.filter(r => !picked.includes(r));
  while (picked.length < want && rest.length) {
    // 헤드헌터가 유망한 채널을 발견하면 둘 중 성장 여력이 큰 쪽을 제안한다.
    const a = rest.pop(), b = rest[rest.length - 1];
    if (b && U.chance(0.9 * eye) && mktBCrTg(s, b) / mktBSubs(s, b.id) > mktBCrTg(s, a) / mktBSubs(s, a.id)) {
      picked.push(rest.pop()); rest.push(a);
    } else picked.push(a);
  }
  return picked.map(r => wCrPeer(s, r));
}
// 후보 화면에서 보는 전망은 영입할 때만 실제 채널에 넘긴다.
function coMcnView(s, d, x) {
  const p = d.forecast && d.forecast[x.id];
  return p ? { ...x, yt: { ...x.yt, ...p } } : x;
}
// 계약 중에는 내 회사가 구독자를 관리한다. 계약이 끝날 때에도 마지막 구독자와 새 소속이 세계에 남는다.
function coMcnMove(s, x, to) {
  x.yt.mcn = to || null;
  const r = wOn(s) && s.w.P[x.id];
  if (r && r.yc) {
    r.yc[4] = to && to !== 'me' ? to : 0; delete r.eu; delete r.ed; /* v405: 지난 회사의 편집자 */ if (to) delete r.kx; /* v475: 회사와 계약하면 보통 자리 */
    r.sb = Math.round(x.yt.subs);
    // 기존 MCN 지원은 빼고 새 회사의 지원은 coMcnMonth에서 한 번만 더한다.
    if (to === 'me') x.yt.tg = Math.round(mktBCrTg(s, r));
  }
}
// 크리에이터마다 회사 몫: 대표가 고른 기본 몫에서, 회사 크기와 열 배 넘게 차이 나면 5%씩 바뀐다 (큰 크리에이터는 낮게, 아주 작은 크리에이터는 높게)
function coMcnCut(t, x, base) { const g = mcnGap(x.yt.subs, coTier(t, 'mcn')), adj = g >= 2 ? -(g - 1) : g <= -2 ? -g - 1 : 0; return U.clamp(Math.round((base + adj * 0.05) * 100) / 100, 0.1, 0.4); }
function coCrLabel(s, x) { return `${mcnCrName(x)} · ${x.yt.mode === 'vt' ? '버튜버' : '스트리머'} · ${x.yt.cat} (${x.name} · ${pAge(s, x)}세)`; }
// v452: 크리에이터와 계약한다 (영입 창 · 접촉 — scout.js). p 영입 창에서 본 전망 { tg, nx }
function coMcnSign(s, t, x, cut, p) {
  x.co = { f: 'mcn', role: 'art', kind: 'cr', cut, left: 24, months: 24, since: s.t, subs0: x.yt.subs };
  coTdAdd(s, t, 'mcn', 'hiS', U.clamp((Math.log10(Math.max(1, x.yt.subs)) - 4) / 1.5, 0, 1), 'hiN'); // v358: 내 경영 성향 기록 (데려온 사람의 인지도 — market.js MCN 영입과 같은 눈금)
  if (p && p.nx != null) x.yt.nx = p.nx;
  coMcnMove(s, x, 'me'); x.yt.peak = Math.max(x.yt.peak || 0, x.yt.subs); t.crs.push(x.id);
  // v366: 크리에이터는 사옥 자리를 쓰지 않는다
  if (x.yt.subs >= 1e6) coVRepF(t, 'mcn', 1.5); else if (x.yt.subs >= 1e5) coVRepF(t, 'mcn', 0.5);
}
E({
  id: 'co_mscout', cat: 'MCN', title: '영입 후보', tag: 'career',
  tbl: (s, d) => {
    const t = coT(s);
    const rows = d.ids.map(id => s.people[id]).filter(Boolean).map(person => { const x = coMcnView(s, d, person), cut = coMcnCut(t, x, d.cut), p = coMcnP(s, t, x, cut), tr = mcnTrend(x); return { k: x.id, tr: (x.yt.mode === 'vt' ? '버튜버' : '캠튜버') === s.trendTV.yt, cells: {
      ch: [x.yt.ch, mcnCrName(x)], kind: [x.yt.mode, x.yt.mode === 'vt' ? '버튜버' : '스트리머'], cat: [x.yt.cat, x.yt.cat], who: [x.name, `${x.name} (${pAge(s, x)}세)`], subs: [x.yt.subs, fmtFans(x.yt.subs)], tr: [tr, `${tr >= 0 ? '+' : ''}${tr}%`],
      ag: [x.yt.mcn ? 1 : 0, x.yt.mcn ? (AG[x.yt.mcn] ? AG[x.yt.mcn].n : '다른 MCN') + (coMcnHard(t, x) ? ' · 접촉 어려움' : '') : '없음'], cut: [cut, pctN(cut)], p: [p, fmtPct(p)], nx: coMFindSee(s, x) || [0, '-'] } }; });
    // v196: 발굴 팀장이 있으면 '앞으로 1년' 칸
    return { cols: [['ch', '채널'], ['kind', '종류'], ['cat', '분야'], ['who', '이름'], ['subs', '구독자'], ['tr', '최근 1년']].concat(coMFind(s) ? [['nx', '앞으로 1년']] : [], [['ag', '소속'], ['cut', '회사 몫'], ['p', '받아들일 가능성']]), rows };
  },
  cond: s => coOn(s),
  init(s, d) {
    const F = coMFind(s), want = Math.max(2, U.int(4, 6) + (F ? (lv(F, 'scout') >= 60 ? 2 : 1) : 0) + pvMcN(pvMcL(s, coT(s)))); // v397: 신인 여럿이면 한 명 더, 큰 크리에이터면 둘 덜
    const known = new Set(Object.keys(s.people));
    d.ids = coMcnScout(s, coT(s), want).map(x => x.id);
    d.fresh = d.ids.filter(id => !known.has(id));
    d.forecast = {};
    for (const id of d.ids) {
      const p = d.forecast[id] = { tg: Math.round(mktBCrTg(s, s.w.P[id])) };
      if (F) mcnNx({ yt: p });
    }
    if (!d.ids.length) d.skip = true;
  },
  text: (s, d) => { const t = coT(s), F = coMFind(s); return `영입 제안을 보낼 크리에이터를 체크하자. 기본 회사 몫 ${pctN(d.cut)} · 계약 2년.\n\n${F ? `${CO_JOBS.cast} ${F.name} · 스카우트 ${lvi(F, 'scout')}\n` : ''}${coPersTxt(s, 'mcn')}\n크리에이터 ${coCrs(s).length}명 · 편집자 ${coStaff(s, 'edit', 'mcn').length}명`; },
  form: (s, d) => { const t = coT(s); return d.ids.map(id => s.people[id]).filter(Boolean).map(person => { const x = coMcnView(s, d, person), nx = coMFindSee(s, x); return { k: x.id, type: 'check', label: coCrLabel(s, x), tr: (x.yt.mode === 'vt' ? '버튜버' : '캠튜버') === s.trendTV.yt, sub: `구독자 ${fmtFans(x.yt.subs)} · 최근 1년 ${mcnTrend(x) >= 0 ? '+' : ''}${mcnTrend(x)}%${nx ? ` · 앞으로 1년 ${nx[1]}` : ''} · ${x.yt.mcn ? `지금 ${AG[x.yt.mcn] ? AG[x.yt.mcn].n : '다른 MCN'} 소속${coMcnHard(t, x) ? ' · 접촉 어려움' : ''}` : '소속 없음'} · 회사 몫 ${pctN(coMcnCut(t, x, d.cut))} · 받아들일 가능성 ${fmtPct(coMcnP(s, t, x, coMcnCut(t, x, d.cut)))}` }; }); },
  //   v322: 영입하지 않은 후보 (거절한 사람 포함 — 아직 만나지 않은 세계 사람)는 세계로 (npc.js wCrBack)
  cancel: (s, d) => { if (typeof wCrBack === 'function') wCrBack(s, d.fresh || d.ids); return '이번엔 영입 제안을 보내지 않았다.'; },
  submit(s, d, v) {
    const t = coT(s), pick = d.ids.filter(id => v[id] && s.people[id]); // v366: 크리에이터 수 한도 · 사옥 자리는 없다
    if (!pick.length) { if (typeof wCrBack === 'function') wCrBack(s, d.fresh || d.ids); return { log: '이번엔 영입 제안을 보내지 않았다.' }; }
    t.mscoutT = s.t + 3;
    const yes = [], no = [];
    for (const id of pick) {
      const x = s.people[id];
      const cut = coMcnCut(t, x, d.cut);
      if (!U.chance(coMcnP(s, t, x, cut))) { no.push(mcnCrName(x)); continue; }
      coMcnSign(s, t, x, cut, d.forecast && d.forecast[id]); yes.push(mcnCrName(x)); // v452
    }
    coPersUse(s, 'mcn', yes.length, no.length); // v385
    if (typeof wCrBack === 'function') wCrBack(s, d.fresh || d.ids);
    if (yes.length && !t.mfirst) { t.mfirst = true; milestone(s, `${age(s)}세에 「${t.name}」에 첫 크리에이터 ${yes[0]}${josa(yes[0], '이가').slice(yes[0].length)} 들어왔다.`); }
    return { log: (yes.length ? `${josa(yes.join(', '), '이가')} ${josa(`「${t.name}」`, '과와')} 계약했다.` : '') + (no.length ? ` ${josa(no.join(', '), '은는')} 제안을 거절했다.` : '') };
  },
});
// 분야 평판을 올린다 (그 분야에서 활동하는 사람이 많을수록 하나하나로는 덜 오른다)
function coVRepF(t, f, v) { if (t.f[f]) t.f[f].rep = Math.min(100, t.f[f].rep + v); }
// 편집 실력이 좋을수록 채널이 더 큰다
// v405: 크리에이터마다 맡은 편집자의 몫 (edteam.js edCoRows — 한 달 편수까지 · 방향 · 과중). ed: 그 몫 (EDX.on 0이면 v397: 한 명이 다섯 채널 — 편집자가 붙었나)
function coMcnBoost(s, t, ed) {
  if (EDX.on) return MCN_HELP.grow[coTier(t, 'mcn')] + (ed || 0);
  const eds = coStaff(s, 'edit', 'mcn'), n = coCrs(s).length;
  const cov = n ? Math.min(1, eds.length * CO_ED_PER / n) : 0, q = eds.length ? eds.reduce((a, x) => a + lv(x, 'edit'), 0) / eds.length : 0;
  return MCN_HELP.grow[coTier(t, 'mcn')] + (ed == null ? cov : ed ? 1 : 0) * U.clamp((q - 30) / 8, 0, 3) * coEditRm(t); // v366: 편집실이 있으면 편집 몫 1.1배
}
function coMcnMonth(s, t, sales) {
  const L = coCrs(s), EP = EDX.on ? new Map(edCoRows(s).map(q => [q.x.id, q.part])) : null, ES = EP ? null : pvEdSet(s), MU = EP ? null : [0, 1].map(i => Math.pow(10, coMcnBoost(s, t, i) / 24));
  let rev = 0, sum = 0, ads = 0; const br = coRsM(s, 'mcn', 'br'); // v480: 방송 장비
  for (const x of L) {
    if (milOn(s, x.id, x)) { x.yt.subs = Math.round(x.yt.subs * Math.pow(U.fl(MKB2.rest[0], MKB2.rest[1]), 1 / 12)); continue; } // v461: 군 복무 중 — 채널을 쉬고 계약 기간도 멈춘다
    //   v340: 개인세 버튜버 상한 225만 (market.js MKB.vcap — 기업세 한국 300만보다 낮게)
    const y = x.yt, cap = y.mode === 'vt' ? MKB.vcap.kr : 2e7, tg = Math.min(cap, y.tg * (EP ? Math.pow(10, coMcnBoost(s, t, EP.get(x.id)) / 24) : MU[ES.has(x.id) ? 1 : 0])), b = y.subs;
    y.subs = b < tg ? b + Math.round((tg - b) * U.fl(0.02, 0.05) * pvM(x.co, 'gr') * br + U.int(5, 30)) : Math.round(b * U.fl(0.985, 1));
    if (y.mode === 'vt' && pAge(s, x) > 36) y.subs = Math.round(y.subs * vtAgeFade(pAge(s, x)));
    y.peak = Math.max(y.peak || 0, y.subs); sum += y.subs; ads += y.subs * pvM(x.co, 'ad'); // v397: 광고 영업 방침
    rev += mcnCrRev(x) * x.co.cut; ernAdd(s, x, mcnCrRev(x) * (1 - x.co.cut)); // v259: 크리에이터 본인 몫을 그 사람에게 적는다 (person.js)
    if (b < 1e6 && y.subs >= 1e6) { milestone(s, `${age(s)}세에 우리 회사 크리에이터 ${josa(mcnCrName(x), '이가')} 구독자 100만 명을 넘었다.`); coVRepF(t, 'mcn', 1.5); }
    else if (b < 1e5 && y.subs >= 1e5) { addLog(s, `우리 회사 크리에이터 ${josa(mcnCrName(x), '이가')} 구독자 10만 명을 넘었다.`, 'good'); coVRepF(t, 'mcn', 0.5); }
    if (--x.co.left <= 0 && !x.co.renewQ) { x.co.renewQ = true; queueEv(s, 'co_mrenew', 0, { id: x.id }, true); }
  }
  if (rev > 0) coIn(t, rev, '크리에이터 수익 몫', 'mcn');
  // 광고 영업 수수료: 소속 크리에이터 구독자가 많을수록 (대표가 영업을 하면 더)
  if (sum > 0) coIn(t, ads * CO_MADS * (sales ? coSalesM(s, 1.5) : 1) * coRsM(s, 'mcn', 'ad') /* v480 */, '광고 영업 수수료', 'mcn');
  // 대표 등급에는 가장 큰 크리에이터 구독자의 30%와 소속 크리에이터 구독자 합의 5% 중 큰 쪽을 센다
  t.peakF = Math.max(t.peakF, Math.round(Math.max(0, ...L.map(x => x.yt.subs)) * 0.3), Math.round(sum * 0.05));
}
// 연말: 소속 크리에이터 구독자 합만큼 평판이 오른다. 크리에이터마다 기세가 조금씩 바뀐다
function coMcnYear(s, t) {
  const L = coCrs(s), sum = L.reduce((a, x) => a + x.yt.subs, 0);
  // v196: 내년 배수를 미리 정해 둔 크리에이터(mcnNx, 발굴 팀장이 내다본 것)는 그 값으로
  for (const x of L) { x.yt.tg = Math.round(U.clamp(x.yt.tg * (x.yt.nx != null ? x.yt.nx : U.fl(0.75, 1.3)), 1000, x.yt.mode === 'vt' ? MKB.vcap.kr : 2e7)); delete x.yt.nx; }
  if (!L.length) return;
  t.f.mcn.rep = U.clamp(t.f.mcn.rep + U.clamp((Math.log10(1 + sum) - 4.8) * 2.2, -2, 3.5), 0, 100);
  addRes(s, `📡 MCN 연말 결산: 크리에이터 ${L.length}명 · 구독자 합 ${fmtFans(sum)}.`);
}
// 계약 만료: 크리에이터가 남을지 정한다 (회사 몫을 낮춰 붙잡을 수 있다)
// v385: 설득이 좋으면 더 남는다 (v395: 본부장 — 없으면 대표) (설득 곡선 × 28%p — 예전엔 헤드헌터)
function coMcnStay(s, t, x, cut) { const g = x.yt.subs / Math.max(1, x.co.subs0); return U.clamp(0.35 + U.clamp((g - 1) * 0.5, -0.3, 0.35) + coTier(t, 'mcn') * 0.08 + t.f.mcn.rep / 200 - (cut - 0.2) * 1.5 - Math.max(0, Math.log10(x.yt.subs) - 5.5) * 0.35 + 0.28 * coPers(s, 'mcn') + cpTrP(x.co) - (EDX.on && !(x.co && x.co.ed) ? CO_CRX.st : 0) /* v496 */, 0.05, 0.95); } // v397: 회사와의 사이 (방침 수정 요청)
function coMcnRelease(s, t, x, to) { t.crs = t.crs.filter(id => id !== x.id); x.co = null; coMcnMove(s, x, to); }
E({
  id: 'co_mrenew', cat: 'MCN', title: (s, d) => `${mcnCrName(s.people[d.id] || { yt: { ch: '' } })} 계약 만료`, tag: 'career',
  cond: s => coOn(s),
  init(s, d) { const x = s.people[d.id]; if (!x || !x.co || x.co.kind !== 'cr') d.skip = true; },
  text: (s, d) => { const x = s.people[d.id]; return `${mcnCrName(x)} 계약이 끝났다. 계약할 때 구독자 ${fmtFans(x.co.subs0)} → 지금 ${fmtFans(x.yt.subs)}. 지금 회사 몫 ${pctN(x.co.cut)}.\n\n${coPersTxt(s, 'mcn')}\n\n다른 MCN들도 연락하고 있다고 한다.`; },
  ch: (s, d) => { const t = coT(s), x = s.people[d.id], c = x.co.cut, C = [];
    const go = nc => s => { const ok = U.chance(coMcnStay(s, t, x, nc)); coPersUse(s, 'mcn', ok ? 1 : 0, ok ? 0 : 1); if (ok) { Object.assign(x.co, { cut: nc, left: 24, months: 24, subs0: x.yt.subs, renewQ: false }); return `${josa(mcnCrName(x), '과와')} 2년 재계약했다. 회사 몫 ${pctN(nc)}.`; } const to = U.pick(mcnAgencies()); coMcnRelease(s, t, x, to.id); return `${josa(mcnCrName(x), '은는')} ${josa(to.n, '으로')} 옮기기로 했다.`; };
    C.push({ t: '같은 조건으로 재계약을 제안한다', h: `남을 가능성 ${fmtPct(coMcnStay(s, t, x, c))}`, f: go(c) });
    if (c > 0.1) { const nc = Math.round((c - 0.05) * 100) / 100; C.push({ t: `회사 몫을 ${pctN(nc)}로 낮춰 제안한다`, h: `남을 가능성 ${fmtPct(coMcnStay(s, t, x, nc))}`, f: go(nc) }); }
    C.push({ t: '계약을 끝낸다', f: s => { coMcnRelease(s, t, x); return `${josa(mcnCrName(x), '과와')}의 계약을 끝냈다.`; } });
    return C; },
});
// 대표가 정하는 일 (크리에이터 탭): 합동 콘텐츠 기획 · 굿즈 판매 · 개인 행사
// v178: 셋 다 '🔁 자동'을 켤 수 있다 (자동 탭과 같은 스위치). 합동 콘텐츠 · 굿즈는 창 없이 바로 하고 기록만, 개인 행사는 누구 것을 열지 고르는 창을 연다
function coMcnBig(s) { return coCrsOn(s).filter(x => x.yt.subs >= 5e4); }
function coCrsOn(s) { return coCrs(s).filter(x => !milOn(s, x.id, x)); } // v461: 복무 중인 크리에이터는 빼고
function coMcnCollWhy(s, t) { return t.mcollT > s.t ? `${t.mcollT - s.t}개월 뒤에 다시 할 수 있다` : coCrsOn(s).length < 2 ? '크리에이터가 두 명 이상 있어야 한다' : coM(t, 'mcn') < CO_MCOLLAB ? '자본금이 모자라다' : ''; }
function coMcnCollab(s, t) { return ledWrap(s, ledCT(t, 'mcn'), '합동 콘텐츠', () => coMcnCollab0(s, t)); }
function coMcnCollab0(s, t) {
  const L = coCrsOn(s); t.mcollT = s.t + 6; coOut(t, CO_MCOLLAB, '합동 콘텐츠', 'mcn');
  let g = 0; for (const x of L) { const b = x.yt.subs; x.yt.subs = Math.round(b * (1 + U.fl(0.03, 0.08) * pvM(x.co, 'co'))); x.yt.tg = Math.round(x.yt.tg * U.fl(1.01, 1.03)); g += x.yt.subs - b; }
  coVRepF(t, 'mcn', 0.5);
  return `「${coFName(t, 'mcn')}」 크리에이터 ${L.length}명이 함께하는 합동 콘텐츠를 냈다. 구독자 합 ${sgnFans(g)}.`;
}
// 굿즈 판매: 구독자 5만 명이 넘는 크리에이터 모두의 굿즈를 만든다. 제작비는 회사가 내고, 판 돈은 계약한 몫대로 나눈다 (1년에 한 번)
function coMcnGoodsCost(s) { return coMcnBig(s).length * CO_MGOODS; }
function coMcnGoodsWhy(s, t) { return t.mgoodsT > s.t ? `${t.mgoodsT - s.t}개월 뒤에 다시 할 수 있다` : !coMcnBig(s).length ? '구독자 5만 명이 넘는 크리에이터가 있어야 한다' : coM(t, 'mcn') < coMcnGoodsCost(s) ? '자본금이 모자라다' : ''; }
function coMcnGoods(s, t) { return ledWrap(s, ledCT(t, 'mcn'), '크리에이터 굿즈 판매', () => coMcnGoods0(s, t)); }
function coMcnGoods0(s, t) {
  const B = coMcnBig(s), cost = coMcnGoodsCost(s); t.mgoodsT = s.t + 12; coOut(t, cost, '굿즈 제작비', 'mcn');
  let u = 0, inc = 0; const mk = (1 + 0.3 * coMkc(s, 'mcn')) * coRsM(s, 'mcn', 'gd'); // v477
  for (const x of B) { const n = Math.round(mcnGoodsUnits(x.yt.subs, x.yt.mode === 'vt') * mk * pvM(x.co, 'gd')); u += n; inc += n * MCN_GOODS_PER * x.co.cut; }
  coIn(t, Math.round(inc), '굿즈 판매', 'mcn');
  return ''; // v209: 굿즈는 기록 없이 결산표 숫자로만
}
// 개인 행사: 크리에이터 한 명의 팬미팅을 연다. 대관·진행 비용을 뺀 돈을 몫대로 나누고, 손해가 나면 회사가 떠안는다 (6개월에 한 번)
function coMcnEventWhy(s, t) { return hasQ(s, 'co_mevent') ? '고르는 중' : t.meventT > s.t ? `${t.meventT - s.t}개월 뒤에 다시 할 수 있다` : !coMcnBig(s).length ? '구독자 5만 명이 넘는 크리에이터가 있어야 한다' : !coMk(s, 'mcn') ? CO_MK_NO : coM(t, 'mcn') < CO_MEVENT_MIN ? '자본금이 모자라다' : ''; }
// 자동 스위치 버튼 (오디션 줄 · 트레이너 줄과 같은 모양)
function coAutoSw(t, k) { const A = coAuto(t), on = !!A.on[k]; return { btn: on ? '🔁 자동 켜짐' : '🔁 자동', on, ok: true, run: () => { A.on[k] = !on; return ''; } }; }
function coMcnActs(s, t) {
  const A = coAuto(t), res = coFixed(s, t, 'mcn') * CO_AUTO_RES, line = (on, c) => on ? ` · 자동: 자본금 ${fmtWon(c + res)} 이상일 때` : '';
  const cw = coMcnCollWhy(s, t), gw = coMcnGoodsWhy(s, t), ew = coMcnEventWhy(s, t);
  return [
    { t: '합동 콘텐츠 기획', h: `${fmtWon(CO_MCOLLAB)} · 소속 크리에이터가 다 함께 나오는 콘텐츠 · 6개월에 한 번${line(A.on.mcoll, CO_MCOLLAB)}`, why: cw, opts: [{ btn: '기획', on: true, ok: !cw, run: s => coMcnCollab(s, t) }, coAutoSw(t, 'mcoll')] },
    { t: '굿즈 판매', h: `구독자 5만 명이 넘는 크리에이터 ${coMcnBig(s).length}명 · 제작비 한 명당 ${fmtWon(CO_MGOODS)} · 1년에 한 번${line(A.on.mgoods, coMcnGoodsCost(s))}`, why: gw, opts: [{ btn: '만들기', on: true, ok: !gw, run: s => coMcnGoods(s, t) }, coAutoSw(t, 'mgoods')] },
    { t: '개인 행사 열기', h: `크리에이터 한 명의 팬미팅을 연다 · 대관·진행 비용은 회사가 먼저 낸다 · 6개월에 한 번${A.on.mevent ? ` · 자동: 자본금 ${fmtWon(CO_MEVENT_MIN + res)} 이상이면 고르는 창을 연다` : ''}`, why: ew, opts: [{ btn: '고르기', on: true, ok: !ew, run: s => { fireEvent(s, 'co_mevent', {}); return ''; } }, coAutoSw(t, 'mevent')] }];
}
E({
  id: 'co_mevent', cat: 'MCN', title: '누구의 행사를 열까?', tag: 'career',
  cond: s => coOn(s),
  text: s => '팬미팅·토크 콘서트를 열 크리에이터를 고르자. 구독자가 많을수록 사람이 많이 온다. 표 매출에서 대관·진행 비용을 뺀 돈을 계약한 몫대로 나누고, 손해가 나면 회사가 떠안는다.',
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), [['ch', '채널'], ['kind', '종류'], ['n', '이름'], ['a', '나이'], ['subs', '구독자'], ['cut', '회사 몫']], '이 크리에이터의 행사를 연다'); },
  ch: s => { const t = coT(s); return coMcnBig(s).sort((a, b) => b.yt.subs - a.yt.subs).slice(0, 6).map(x => ({ pid: x.id, row: Object.assign(pplCells(s, x, null, []), { ch: [x.yt.ch, mcnCrName(x)], kind: [x.yt.mode, x.yt.mode === 'vt' ? '버튜버' : '스트리머'], subs: [x.yt.subs, fmtFans(x.yt.subs)], cut: [x.co.cut, pctN(x.co.cut)] }), t: `${mcnCrName(x)} · 구독자 ${fmtFans(x.yt.subs)}`, h: `회사 몫 ${pctN(x.co.cut)}`, f: s => {
    t.meventT = s.t + 6;
    const r = mcnEventRoll(x.yt.subs, pvM(x.co, 'gd')), gain = Math.round(x.yt.subs * U.fl(0.01, 0.03));
    x.yt.subs += gain; x.yt.peak = Math.max(x.yt.peak || 0, x.yt.subs); coVRepF(t, 'mcn', 0.3);
    if (r.net > 0) { const inc = Math.round(r.net * x.co.cut); coIn(t, inc, '개인 행사', 'mcn'); return `${mcnCrName(x)} 팬미팅에 ${r.n.toLocaleString()}명이 왔다. 표 매출 ${fmtWon(r.gross)} · 대관·진행 ${fmtWon(r.cost)} · 회사 몫 ${fmtWon(inc)}. 구독자 ${sgnFans(gain)}.`; }
    coOut(t, -r.net, '개인 행사', 'mcn');
    return `${mcnCrName(x)} 팬미팅에 ${r.n.toLocaleString()}명이 왔다. 표 매출 ${fmtWon(r.gross)} · 대관·진행 ${fmtWon(r.cost)} · 회사 손해 ${fmtWon(-r.net)}. 구독자 ${sgnFans(gain)}.`;
  } })).concat([{ t: '그만둔다', no: 1, f: () => '' }]); },
});

// ───── 기업 등급(소형 · 중형 · 대형, 회사마다) · 그룹 등급(갓 차린 회사 ~ 초거대기업, 그룹 전체) ─────
// v174 (사용자): 7단계는 '그룹 등급'이라 부른다. 자회사가 없으면 그 회사 이름, 있으면 '○○ 그룹'으로 쓴다
// 등급이 바뀌면 토스트로 알린다: 결과 창(co_res)은 그 창의 토스트에 넣고, 나머지는 s.rtq에 넣어 두면 화면이 꺼내 띄운다 (ui.js rtDrain). v229: 어느 쪽이든 줄 서 있는 창을 모두 넘긴 뒤에 모아서 뜬다
const CO_KIND_W = ['엔터테인먼트', '엔터', '뮤직', '레이블', '컴퍼니', '버츄얼', 'MCN', '픽처스', '애니메이션', '스튜디오', '미디어', '프로덕션', '네트워크', '크리에이티브', 'ENT'];
function coGrpName(t) { if (t.gname) return t.gname; const w = String(t.name || '').trim().split(/\s+/); if (w.length > 1 && CO_KIND_W.includes(w[w.length - 1])) w.pop(); return w.join(' ') + ' 그룹'; }
function coRankWho(t) { return coFields(t).length > 1 ? coGrpName(t) : `「${t.name}」`; }
function rtPush(s, x) { s.rtq = (s.rtq || []).concat([x]).slice(-36); }
// 토스트 한 줄: [아이콘, 글, 'g'|'b']
function coTierToast(msg) { return ['🏢', `기업 등급 ${/커졌다/.test(msg) ? '↑' : '↓'} · ${msg.replace(/!$/, '')}`, /커졌다/.test(msg) ? 'g' : 'b']; }
function coRankToast(msg) { return ['🏆', `그룹 등급 ↑ · ${msg.replace(/\.$/, '')}`, 'g']; }
// ───── 1월 평가 (v357 — 14-7 내 회사의 흥망) ─────
// 예전 (v356까지): 평판이 40 · 70을 넘으면 그달 바로 커졌다 (coTierOfRep — 지금은 처음 크기에만 쓴다). 이제 세계 회사와 같은 규칙 (worldco.js wcoEvalJ):
//   해마다 1월에 지난해 장부 · 평판 · 실체를 같은 분야 세계 회사들과 견준다 (세계 회사들의 순위는 그대로 — wcoRankMine). 분야마다 (자회사도 따로)
//   크기 구성 한도 · 대형 몫은 내가 세운 회사에 닿지 않는다 (사용자: "4. 1" — 세계 회사 자리 밖). 맡은 회사는 세계 회사 자리라 크기 구성을 지키고 세계 기록도 함께 바꾼다 (wcoTierSet)
//   빈 회사 닫기 · 파산 뒤 창업 금지는 없다 (세계에 없는 규칙을 만들지 않는다). 파산하면 남은 빚은 사라진다 (v488 — 사용자 2026-12-29: "법대로 사라진다". v357에는 내 빚이었다)
//   경영 성향 배수는 v358 전까지 1. 대표가 나면 내 사업 특기, 그 회사에 CEO가 있으면 CEO의 사업 특기 (곡선 coHHc — 세계 대표와 같은 식)
//   커지는 데 드는 돈: 지금 내 회사 고정비 (coFixed)의 buf달치 (세계 회사는 다음 크기 고정비 — 내 회사는 크기마다 고정비가 정해져 있지 않다) · 영상 · 애니는 다음 크기 작품 한 편 제작비 이상
const CO_WKD = { music: 'music', vidol: 'vtuber', mcn: 'mcn', video: 'prod', anime: 'ani', label: 'music', sf: 'sf' /* v408 */ }, CO_DEBT_INT = '빚 이자';
// 빚 한도 (세계 회사 wcoLim과 같게): 크기마다 소형 5억 · 중형 20억 · 대형 80억, 영상 · 애니 제작사는 그 크기 작품 한 편 제작비 이상
function coLim(t, f) { const k = coTier(t, f); return Math.max(WCO_FIN.debt[k], f === 'video' ? V_KIND.drama.bud[k] : f === 'anime' ? A_KIND.tv.bud[k] : 0); }
// 실체 수 (세계 wcoBody와 같은 셈): 음악 · 레이블 활동 팀 (+ 연습생 여섯 명마다 한 팀) · 버츄얼 기수 멤버 · MCN 크리에이터 · 제작사 최근 3년 작품
function coBody(s, t, f, y) {
  if (f === 'music' || f === 'label') return t.groups.filter(g => coGF(g) === f && g.debuted && !g.proj).length + (f === 'music' ? Math.floor(coTrainees(s, null, 'music').length / 6) : 0);
  if (f === 'vidol') return t.groups.filter(g => g.kind === 'vt').reduce((a, g) => a + (g.members || []).length, 0);
  if (f === 'mcn') return (t.crs || []).length;
  if (f === 'sf') return (t.f.sf.dn || {})[y - 1] || 0; // v408: 지난해 성사 (worldco.js wcoBody와 같게)
  return ((f === 'video' ? t.vdone : f === 'anime' ? t.adone : null) || []).filter(w => y - w.y <= 2).length;
}
// 회사 탭 첫 줄 (평판 · 크기 · 최근 2년 안에 크기가 바뀌었으면 그 해) · (v357) 최근 평가 줄 — v358부터 브랜드 가치 줄 (1월 평가에서 같은 분야 세계 회사들 사이 순위)
function coRepLine(s, t, f) { const F = t.f[f], tm = F.tm && calY(s) - F.tm[0] <= 2 ? ` · ${F.tm[0]}년 ${josa(TIER_N[F.tier], '으로')} ${F.tm[1] > 0 ? '커짐' : '줄어듦'}` : ''; return `평판 ${Math.round(F.rep)} · ${TIER_N[F.tier]}${tm}`; }
// v358: 손익 · 평판 상위 % 줄 대신 브랜드 가치 순위 (worldco.js wcoBrandRank — 1월 평가 값 F.ev는 그대로 남긴다)
// v358: 경영 성향 줄 (그 분야를 운영하는 사람 — 전문 CEO면 그 사람, 아니면 나. 정해지기 전에는 없다)
function coTdRow(s, t, f) { if (f === 'sf') return []; /* v408: 업계 서치펌 카드와 같게 */ const td = coFieldTd(s, t, f); return WCO_TD[td] ? [['경영 성향', WCO_TD[td]]] : []; }
function coEvRow(s, t, f) { const kd = CO_WKD[f], B = kd && typeof wcoBrandRank === 'function' ? wcoBrandRank(s, kd, t.f[f].rep || 0, coFields(t).filter(g => g !== f && CO_WKD[g] === kd).map(g => t.f[g].rep || 0)) : null; return B ? [['브랜드 가치', `${B.n}곳 중 ${B.i}위`]] : []; }
// 백과사전 (진로 — 회사 대표 칸, ui.js). 회사 창 · 자금난 창의 풀이 글을 여기로 옮겼다 (v357)
const CO_DD = [
  ['자본금', '회사마다 자본금이 따로다. 내 돈은 모회사에만 넣고, 대표 월급과 배당도 모회사에서 받는다. 자회사 돈은 출자 · 배당으로 오간다 (그룹 창)'],
  ['빚 · 빚 한도', '자본금이 모자라도 회사는 굴러간다. 그만큼이 회사 빚이 되고 매달 빚 이자가 붙는다 (그해 대출 금리). 한도는 업계 회사와 같다 (처음 물가로 소형 5억 · 중형 20억 · 대형 80억 원 — 물가를 따라 오른다 · 영상 · 애니 제작사는 그 크기 작품 한 편 제작비). 새로 돈을 쓰는 일 (오디션 · 방 · 스태프 · 작품 기획 등)은 자본금이 있어야 한다'],
  ['빚 한도 초과', '빚이 한도를 넘으면 창이 뜬다: 내 돈 · 자회사 배당 · 내 빚으로 메우거나, 한도를 넘긴 채 두거나 (한도 안으로 돌아오거나 1월 평가 뒤에 다시 묻는다), 회사를 정리한다. 처음 적힌 값은 빚을 모두 갚고 6개월 치 운영비를 더한 것'],
  ['1월 평가', '해마다 1월에 지난해 장부 · 평판 · 소속 (제작사는 최근 3년 작품)을 같은 분야 업계 회사들과 견준다. 손익 · 평판이 위쪽이고 흑자 · 자본이 넉넉하면 커질 수 있고 (대표의 사업 실력이 높을수록 잘 된다), 적자가 이어지거나 평판이 아래쪽이면 줄어들 수 있다. 크기가 바뀌면 3년 동안은 그대로. 세운 첫해는 견주지 않는다'],
  ['브랜드 가치', '같은 분야 회사 (업계 회사와 내 회사 — 음악은 한국 회사만) 가운데 지금 평판 순위'],
  ['파산', '빚이 한도를 넘고 지난해 적자면: 중형 · 대형은 한 단계 줄고 1년의 기회를 받는다 · 다음 1월에도 그러면 파산. 소형은 적자가 2년 이어지면 파산 (영상 · 애니 제작사는 3년). 만드는 작품이 있으면 다음 해로 미룬다 (중형 · 대형은 한 해만). 파산하면 사옥 보증금으로 빚을 갚고, 남은 빚은 회사와 함께 사라진다. 문 닫은 회사 목록에 남는다'],
  ['회사 정리', '소속된 사람은 모두 떠난다. 남은 돈은 주주가 지분율대로 나누고, 넣은 돈보다 많이 받으면 그만큼에 배당 세금이 붙는다. 갚지 못한 빚은 회사와 함께 사라진다 (주식회사의 주주는 넣은 돈까지만 책임진다). 자회사를 정리하면 그 회사 사람만 떠나고 남은 돈은 모회사로 간다'],
  ['자회사 · 그룹', '자회사를 세우면 그룹이 되고 그룹 이름을 정한다 (설립 비용은 모회사 자본금에서)'],
  ['법인세', '회사마다 한 해 순이익의 10~25%. 8월에 작년 몫의 절반을 미리 내고 3월에 나머지를 낸다. 손해 본 해의 손해는 다음 해들 이익에서 빼 준다'],
  ['맡은 회사 (고용 CEO)', '남의 회사라 자본금은 회장 돈이다. 주식이 없어 돈을 넣거나 배당을 받을 수 없고, 자회사도 세울 수 없다. 월급과 보너스만 받는다. 맡은 동안에는 회사가 배당을 하지 않아, 물려받은 주식이 있어도 배당이 없다. 빚이 한도를 넘으면 회장이 한 번은 메워 주지만, 두 번째에는 물러나야 한다. 회장이 세상을 떠나면 주식을 물려받은 가족이, 가족이 없으면 업계의 경영인이 새 회장이 된다. 1월 평가는 업계 회사와 똑같고 (크기 구성 한도까지), 파산하면 물러나고 회사는 문을 닫는다'],
  // v358
  ['경영 성향 (나)', '업계 회사의 운영 성향 여덟 가지 가운데 하나. 처음에는 업계 사람처럼 성격에서 나온 성향으로 시작한다. 그 뒤 내가 직접 운영한 지난 세 해의 기록 — 연습생 수 · 데뷔까지 연습한 달 · 트레이너 실력 (기획사), 작품 규모 · 홍보 · 유행 장르 · 원작 · 무명 주연 (제작사), 데려온 사람의 인지도 (MCN · 레이블), 3D 라이브 시청권 (버츄얼), 배당할 때 회사에 남긴 돈 · 정기 스태프 교육 (업계에서는 장기 성장형만 늘 한다) — 을 업계 회사가 실제로 하는 평균과 성향 차이에 견준다. 직접 운영한 지 1년이 지난 1월마다 보고, 다른 성향이 뚜렷하게 더 가까운 해가 2년 이어지면 바뀐다 (업계 사람의 경영 성향은 평생 그대로). 1월 평가에서 업계 회사와 같은 성향 차이를 받는다. 전문 CEO가 맡은 분야 · 군 복무 중은 세지 않는다'],
  ['CEO (전문 경영인)', 'CEO를 두면 그 회사의 대표 일을 CEO가 모두 맡는다 (회사 운영 · 영업 · 오디션 · 데뷔 · 앨범 · 스태프 · 작품 기획). 나는 주인으로서 경영 방향을 정하고, 해마다 1월에 지난해 성적을 보고 계속 맡길지 정한다 (보너스는 계약대로). 후보는 업계에 실제로 있는 사람이고, 그 사람의 경영 성향을 그대로 지닌다. CEO는 그 경영 성향대로 회사를 운영해 업계 회사 대표와 같은 쪽으로 기운다 (성향마다 무엇을 달리 하는지는 각 성향 항목). 내가 정한 경영 방향이 바탕이고 성향이 그 위에 곱해진다 (예: 남겨 두는 돈은 방향의 달 수 × 성향의 배수). 오디션 · 컴백은 내가 직접 운영할 때보다 잦게 하지 않는다. 장기 성장형 CEO는 본사 정기 스태프 교육이 꺼져 있으면 한 번 \'기본\'으로 켠다. 굿즈 · 공연 · 시설 · 앨범 컨셉처럼 업계 회사에 성향 차이가 없는 일은 성향과 상관없다. 사업 실력이 높을수록 판단이 꼼꼼하지만 기본급이 비싸다 (회사가 클수록 더). 정당한 이유 (목표 미달) 없이 임기 중에 해임하면 남은 임기 월급을 물어 줘야 한다'],
  ['대표 제의', '업계 회사에서 팀장급으로 5년 넘게 일하고 사업 실력이 30 이상이면, 회장 (작은 회사는 은퇴하는 창업자)이 CEO를 맡아 달라고 하기도 한다. 사업 실력이 높을수록 가파르게 잦아진다. 업계 회사가 대표를 뽑을 때처럼 내 경영 성향이 그 회사 성향과 같으면 훨씬 잦고, 다르면 드물다 (아직 회사를 운영해 본 적이 없으면 성격에서 나온 성향으로 본다). 맡은 동안에는 그 회사의 성향이 내 경영 성향이 된다 · 마케터는 기획사 · MCN · 영상 · 애니 제작사, 트레이너는 기획사에서만 제의가 온다'],
  // v360
  ['군 복무 중 회사', '입대하면 회사를 직접 운영할 수 없다. 직접 운영하던 회사마다 CEO를 맡긴다 (계약 기간 \'전역할 때까지\'를 고르면 전역하는 달에 위로금 없이 끝난다). 맡길 사람이 없으면 그 회사 스태프 가운데 사업 실력이 가장 높은 사람이 전역할 때까지 대신 맡는다. 회사 창은 보기만 한다. 맡은 회사의 CEO는 입대하면 그만둔다'],
];
// v366: 백과사전 '내 회사의 직원 · 시설' (ui.js 진로 탭 회사 대표) — 창 · 카드에서 덜어 낸 규칙 풀이를 여기에 모은다 (기획-v366.md 22-4)
// v417: 백과사전의 잠재력 별 (work.js potStars · potRef)
const POT_DD = [
  ['별의 수', `그 특기의 잠재력을 우리 회사 사람들의 평균과 견준 것이다: ${POT_GAP[0]} 이상 높으면 다섯, ${POT_GAP[1]} 이상 높으면 넷, 비슷하면 셋, ${POT_GAP[1]} 이상 낮으면 둘, ${POT_GAP[0]} 이상 낮으면 하나. 그 특기를 가진 사람이 없으면 업계 평균과 견준다`],
  ['누구와 견주나', '스태프와 스태프 지원자는 그 회사 스태프끼리 (그 회사에 없으면 그룹 전체 스태프와), 연습생 · 아티스트와 그 지원자는 연습생 · 데뷔한 멤버와 견준다'],
  ['누가 보나', `캐스팅 디렉터와 플레이어 가운데 더 잘 보는 사람이 짐작한 값이다. 사람을 보는 눈이 높을수록 실제에 가깝다 (0이면 ±20 · 40이면 ±10 · 72부터 ±2)`],
  ['표의 물음표', '그 특기의 잠재력을 모른다. 까닭은 지원자 창 오른쪽 위에 나온다'],
  ['정보가 부족하다', '스카우트 특기를 가진 사람이 없어 잠재력을 모른다'],
  ['수준이 너무 낮다', `스카우트는 있지만 사람을 보는 눈이 ${POT_LOW}보다 낮거나, 플레이어에게 그 분야 특기가 없어 잠재력을 모른다`],
];
const CO_SD = [
  ['낙하산 소문', '더 나은 지원자나 팀원이 있는데 확실히 못한 사람을 뽑거나 팀장 · 본부장으로 올리면 소문이 난다. 가족이나 가까운 사람이면 조금만 못해도 소문이 나고 더 크다. 같은 팀 스태프의 호감과 회사 평판이 떨어진다. 실력이 좋으면 가족이라도 소문이 나지 않는다'],
  ['인원 한도', '스태프 · 연습생 수는 사옥 방 자리로만 정해진다. 회사 크기 (소형 · 중형 · 대형)는 인원과 상관없이 찾아오는 지원자의 수준을 바꾼다'],
  ['회사 크기와 팬', '곡 점수는 회사 크기와 상관없다. 회사가 클수록 데뷔 때 팬이 많고 (아이돌 소형 1,200 · 중형 2,500 · 대형 5,000에서 멤버의 외모와 스타성이 좋을수록 몇 배까지 더 많다. 밴드는 그 3분의 1쯤) 앨범마다 느는 팬도 많다 (중형을 1로 소형 0.6 · 대형 2.4배). 홍보 몫으로 팬이 아닌 사람에게 닿는 정도도 조금 더 크다'],
  ['인사팀', '캐스팅 디렉터가 일한다. CEO 후보도 인사팀이 찾아 수수료가 없다'],
  ['캐스팅 디렉터', `스카우트로 일한다. 오디션 지원자 · 영입 후보 · 감독 · 배우 후보를 보는 눈이 되고, 숨은 원석과 유망한 크리에이터를 찾는다. 사람을 보는 눈은 스카우트 ${Math.round(SCOUT_W * 100)}% · 그 분야 특기 ${Math.round((1 - SCOUT_W) * 100)}%, 곡과 대본을 보는 눈은 스카우트 ${Math.round(EAR_W * 100)}% · 그 특기 ${Math.round((1 - EAR_W) * 100)}%다. 여러 명이면 가장 잘 보는 사람 100%에 나머지가 5%씩 더한다 (팀이 둘 이상이고 회의실이 있으면 1.1배 · 100까지). 디렉터가 많을수록 공개 오디션에 지원자가 더 온다 (두 명 1.14 · 세 명 1.22 · 네 명 1.27 · 다섯 명 1.3배쯤). 없으면 그 일을 플레이어의 눈으로만 보고, 플레이어가 더 잘 보면 플레이어가 본다`],
  ['심사 분야', `공개 오디션이 있는 회사의 캐스팅 디렉터는 한 사람마다 담당 분야를 하나 정한다 (전체 · 보컬 · 랩 · 댄스 · 예능 · 악기, 버츄얼은 전체 · 예능 · 보컬 · 게임 · 연기 · 댄스). 1차에서 지원자마다 가장 높은 특기를 보고 그 분야 담당이 먼저 맡고, 다음은 '전체' 담당, 그다음 나머지가 맡는다. 담당 분야를 볼 때는 그 사람의 눈이 ${CO_CAST.fd}배다 (100까지). 오디션 지원자 표의 '심사' 칸이 그 지원자를 본 사람이고, 범위 · 잠재력 · 스타성은 그 사람의 눈으로 보인다. CEO가 맡은 회사는 디렉터마다 가장 높은 심사 특기로 정한다`],
  ['화술의 효과', '높을수록 가파르게 커진다. 멤버 재계약은 최대 +15%p, 크리에이터 영입은 최대 +35%p · 재계약은 최대 +28%p, 아티스트 재계약은 최대 +10%p. 지금 우리보다 큰 MCN에 있는 크리에이터는 접촉이 어려워 잘 받아들이지 않고, 화술이 높을수록 덜하다'],
  ['여러 명 직업', '캐스팅 디렉터 · 마케터 · A&R · 기획 PD · 공연 기획자 · 트레이너 · 사내 프로듀서 · 편집자는 앉을 방 빈자리만큼 둔다. 채용 창에서 한 명을 뽑아도 지원자와 빈자리가 남아 있으면 이어서 뽑고, 창을 닫으면 나머지는 돌아간다. 방이 꽉 찼을 때 뽑으면 같은 팀 가운데 한 명을 골라 내보낸다. 자동 오디션이 켜진 회사는 1차가 넘치면 석 달마다 캐스팅 디렉터 뽑기 창이 뜬다'],
  ['팀', '캐스팅 디렉터는 인사팀 · 마케터는 마케팅 팀 · A&R은 A&R 팀 · 기획 PD는 기획 팀 · 공연 기획자는 공연 기획 팀 · 트레이너는 트레이닝 팀. 사내 프로듀서 · 편집자는 팀 없이 혼자 일한다 (개인 활동)'],
  ['1사무실 1팀', '사무실 하나가 팀 하나다. 같은 일을 하는 사무실을 둘 이상 들이면 먼저 들인 사무실부터 1팀 · 2팀이 되고, 팀장 · 팀 실력 · 업무 과중 · 회의실 효과를 팀마다 따로 셈한다. 스태프를 다른 사무실로 옮기면 그 팀으로 옮긴 것이다. 로비에 임시로 앉은 사람은 1팀에 들어간다. 마케팅 팀 · 공연 기획 팀은 그룹과 작품을 나눠 맡고, A&R 팀 · 트레이닝 팀 · 인사팀은 회사 전체 일을 한다'],
  ['맡은 그룹 · 작품', '마케팅 팀은 그룹 · 기수 · 레이블 아티스트 · 만드는 작품을, 공연 기획 팀은 레이블 아티스트를 나눠 맡는다. 맡은 팀의 실력이 그 그룹 · 작품에만 들어간다. 새로 들인 사무실에 사람이 앉으면 다음 달 초에 일이 많은 팀에서 최근 것부터 넘겨받고, 새로 생긴 그룹 · 작품은 한 사람 몫이 가장 적은 팀이 맡는다. 그 뒤로는 팀 사무실 방 창에서 직접 바꾼다. 사무실이 비면 다른 팀이 대신 봐 주다가 사람이 오면 돌려준다. 회사 평판 · 레이블 합동 공연 · MCN 행사처럼 회사 전체에 걸린 일은 팀들의 평균으로 셈한다'],
  ['팀장', '팀마다 한 명. 직접 고를 수 있고, 고르지 않으면 그때 그 일을 가장 잘하는 사람이 맡는다 (더 잘하는 사람이 새로 와도 바뀌지 않고, 팀장이 떠나면 다시 정한다). 마케팅 · 공연 기획 팀은 팀장 실력이 80%, 팀원은 한 명마다 10%씩 들어간다 (혼자여도 80% · 합쳐 100까지). A&R 팀장은 올라온 곡을 거르고 (팀장 혼자의 귀 · 회의실), 창고 밖 곡도 심사한다 (A&R 팀이 둘 이상이면 귀가 가장 좋은 팀장). 트레이닝 팀장은 효과가 더 있지 않다'],
  ['스태프 추천', `트레이너를 뽑으려 하면 그달 분야마다 우리 회사에 오고 싶어 하는 사람 (일이 없고 실력이 회사 크기에 맞는 업계 사람) 전부를 캐스팅 디렉터 (내가 더 잘 보면 내 눈)가 보고, 잘한다고 본 사람부터 소형 ${CO_TR_POOL[1]}명 · 중형 ${CO_TR_POOL[2]}명 · 대형 ${CO_TR_POOL[3]}명을 골라 명단에 올린다. 눈이 나쁘면 덜 좋은 사람을 올리기도 한다. 명단은 그달 안에는 같다. 공고를 내면 명단의 사람들이 지원한다. 추천은 트레이너가 없는 분야 → 업무 과중인 분야 → 명단이 가장 좋은 분야 차례다`],
  ['방송 운영비', '버츄얼 기획사는 방송하는 멤버 한 명마다 달마다 방송 운영비를 낸다. 채팅 관리자 · 클립 편집 · 방송 장비에 드는 돈으로, 회사가 클수록 한 명에게 더 많이 쓴다. 복무 중인 멤버는 세지 않는다. 업계의 버츄얼 기획사도 똑같이 낸다'],
  ['업무 과중', `팀원 한 사람 몫 (팀이 맡은 일 ÷ 팀원 수, 올림)이 기준을 넘으면 팀 전체 실력이 20% 깎이고, 넘은 개수마다 10%씩 더 깎인다 (0까지). 마케팅 팀은 한 사람에 둘까지 (그룹 · 기수 · 레이블 아티스트 · 만드는 작품 — 프로젝트 그룹 · MCN 크리에이터는 세지 않는다), 공연 기획 팀은 한 사람에 공연 셋까지 (레이블 아티스트 · 레이블에 있는 내 밴드). 트레이너는 같은 분야를 배우는 사람 (연습생 · 그룹 멤버 · 데뷔한 기수 멤버)을 그 분야 트레이너 수로 나눈 한 사람 몫이 ${CO_TR_OV.n}명을 넘으면 가르치는 효과가 ${Math.round(CO_TR_OV.a * 100)}% 깎이고, 한 명 늘 때마다 ${Math.round(CO_TR_OV.d * 100)}%씩 더 깎인다 (${CO_TR_OV.n + 1 + Math.round((1 - CO_TR_OV.a) / CO_TR_OV.d)}명이면 0 — 혼자 연습하는 몫은 그대로). 가르치는 건 그 분야에서 가장 잘 가르치는 트레이너다. 대표가 직접 가르치면 몇 명이든 ${Math.round((1 - CO_TR_OV.ceo) * 100)}% 깎인다. 캐스팅 디렉터는 공개 오디션 1차에서 한 사람이 ${CO_CAST.cap}명까지 보고, 넘은 한 명마다 그 사람의 눈이 ${Math.round(CO_CAST.ov * 100)}%씩 흐려진다 (${Math.round(CO_CAST.floor * 100)}%까지 — 디렉터를 더 뽑으면 풀린다. CEO가 맡은 회사는 1차가 넘치면 한 명 더 뽑는다). 교내 연합 오디션에 한 사람이 두 곳 이상을 맡아도 업무 과중이다. 세계 회사와 내가 스태프로 일하는 회사는 업무 과중이 생기지 않게 운영한다`],
  ['A&R 팀', '컴백 때만 모으지 않고 매달 한 번 외부 곡을 듣는다. 팀장을 뺀 팀원 한 사람마다 10곡을 듣고 5곡을 올리고, 팀장이 올라온 곡의 절반 (반올림)을 남긴다. 팀장 혼자면 10곡을 듣고 1곡을 남긴다 (A&R 1 · 2 · 3 · 4 · 5 · 6명이면 한 달 1 · 3 · 5 · 8 · 10 · 13곡). 새로 뽑은 사람은 다음 달부터 일한다. 팀이 둘 이상이면 팀마다 따로 듣고 남겨서 회사의 곡 창고에 함께 넣는다. 곡을 볼 때 (회의 표의 완성도 등)는 귀가 가장 좋은 사람 100%에 나머지가 5%씩 더한다'],
  ['앨범 규모', '앨범은 곡 선정 회의에서 디지털 싱글 (1곡) · 싱글 (3곡) · 미니 (5곡) · 정규 (7곡) 가운데 고른다 (후보 곡 수까지). 제작비는 싱글의 0.4 · 1 · 1.8 · 3배다. 곡을 고른 뒤 편곡 · 작사, 연습, 녹음을 거쳐 기획부터 디지털 싱글 3달 · 싱글 5달 · 미니 6달 · 정규 7달 만에 나온다 (기획 0 · 1 · 1 · 1달, 편곡 1 · 1 · 2 · 2달, 연습 1 · 2 · 2 · 2달, 녹음 1 · 1 · 1 · 2달). 활동은 1 · 2 · 2 · 3달이고, 다음 기획은 활동 중에 시작한다 (발매부터 1 · 1~3 · 2~4 · 4~7달 뒤). 디지털 싱글은 실물 음반이 없다. 규모가 클수록 하이리스크 하이리턴이다'],
  ['앨범 평가', '발매 때 타이틀곡 점수에 수록곡 평균 완성도를 섞어 (수록곡 비중 싱글 20 · 미니 35 · 정규 50%) 50 아래면 실패, 65부터 성공이다. 성공하면 실물 판매 (미니 1.35 · 정규 1.8배) · 늘어나는 팬 (디지털 싱글 0.75 · 미니 1.35 · 정규 1.8배) · 평판 (+1 · +3 · +6 · +12)이 크고, 실패하면 실물이 덜 팔리고 (미니 0.9 · 정규 0.75배) 팬이 떠나고 (0~2 · 3~5 · 6~10 · 10~15%) 평판이 깎인다 (-1 · -2 · -5 · -10). 수록곡 평균 완성도가 35 아래면 늘어나는 팬이 줄고 (미니 0.8 · 정규 0.65배) 성공 평판이 없다'],
  ['정규 간격', '정규는 막지 않지만 너무 자주 내면 손해다. 지난 정규 뒤 12달 안이면 실물 · 늘어나는 팬 0.65배 · 평판 -3, 24달 안이면 0.85배 · 성공 평판 절반, 36달 넘게 기다렸으면 실물 1.1배. 데뷔 정규는 실물 · 늘어나는 팬 0.5배 · 평판 -5. 첫 정규는 실물 · 늘어나는 팬 1.15배 · 성공 평판 +5. 정규가 성공하고 타이틀 완성도 75 · 수록곡 평균 70 이상이면 명반 (평판 +5 — 데뷔 정규 · 지난 정규 뒤 12달 안은 빼고)'],
  ['수록곡', '수록곡 평균 완성도는 앨범 평가와 함께 실물 판매도 움직인다 (평균 40에서 위아래로 싱글 ±15 · 미니 ±25 · 정규 ±35%까지). 편곡 · 작사 외주비는 제작비처럼 규모 배수를 한 번 곱한다'],
  ['맡긴 그룹의 규모', 'CEO · 전담 프로듀서는 제작비와 다른 그룹이 만들고 있는 앨범 제작비를 내고도 고정비 석 달 (정규는 여섯 달) 치가 남는 규모 가운데 고른다. 정규는 따로 굴린다 (첫 정규: 데뷔 18달 뒤 · 팬 10만, 밴드 · 레이블 3만 넘으면 35% · 그 뒤: 지난 정규에서 24달 35% · 36달 65% · 밴드 +10%p). 나머지는 회사 크기 · 팬으로 디지털 싱글 · 싱글 · 미니를 고르고, 지난번이 미니 · 정규면 가벼운 쪽을 더 자주 고른다. 회의 때 돈이 모자라면 한 단계씩 낮춘다'],
  ['수록곡 차트', '싱글 · 미니 · 정규를 내면 타이틀곡 말고 실린 곡도 음원 차트에서 겨룬다 (디지털 싱글은 한 곡). 수록곡의 대중 청취 · 팬덤 화력은 그 곡 완성도로 정해진다 — 보통 곡 (완성도 60)은 타이틀의 0.07배, 좋은 곡 (70)은 0.23배, 아주 좋은 곡 (80)은 0.59배, 가장 좋아도 0.7배. 그래서 팬이 많은 팀이라도 좋은 수록곡만 차트 위로 오른다. 곡 점수는 앨범 점수에서 그 곡 완성도가 타이틀보다 좋은 만큼 오르고 모자란 만큼 내려간다. 차트에 든 수록곡은 8주 동안 순위만큼 음원 몫을 벌고 그 앨범 정산에 합쳐진다. 음악방송 1위 · 팬 · 평판 · 유행 · 흥행 판정은 타이틀곡만 본다. 팬이 적은 그룹의 아주 좋은 수록곡은 드물게 입소문을 타 역주행한다. 타이틀 포함 세 곡 이상이 10위 안이면 줄세우기'],
  ['곡이 모자랄 때', '후보 곡이 규모의 곡 수보다 적으면 그 규모는 고를 수 없다 (곡 부족). 모자란 곡을 채우지 않는다. CEO · 전담 프로듀서는 기획 때 정한 규모를 후보가 못 채우면 낼 수 있는 가장 큰 규모로 낮춘다'],
  ['곡 창고', '팀장이 남긴 곡은 어울리는 그룹의 곡 창고에 나뉜다. 대표 컨셉 100 · 잘 어울린다 80 · 무난하다 60점에서 같은 분위기를 이어 낸 만큼 10점씩 빼고, 가장 높은 점수에서 10점 안인 그룹 가운데 창고가 3곡 안 되는 그룹 → 곡이 적은 그룹 → 컴백이 가까운 그룹이 먼저 받는다. 나이에 안 맞거나 안 어울리거나 네 번째가 될 분위기인 그룹은 받지 않는다. 그룹마다 12곡까지 12달 동안 두고, 꽉 차면 가장 낮은 곡보다 나은 곡만 바꿔 넣는다. 갈 곳이 없는 곡은 미배정 칸에 5곡까지 6달 동안 둔다. 기한이 지나거나 밀려나면 작곡가에게 돌아간다. A&R 사무실 방 창에서 곡을 옮기거나 돌려보낼 수 있다 (옮겨도 기한은 그대로 · 6달이 지난 곡은 미배정으로 옮길 수 없다). 점수 · 곡 수가 같으면 오래 쉰 그룹이 먼저 받는다'],
  ['돌아간 곡 · 놓친 곡', '떨어뜨린 곡 · 기한이 지난 곡 · 플레이어가 돌려보낸 곡은 작곡가에게 돌아가고, 작곡가는 그 가운데 좋은 곡을 다른 회사에 다시 낸다 (A&R이 듣는 곡에도 다른 회사가 돌려보낸 곡이 섞여 있다). 그달 남긴 곡 가운데 하나보다 좋았던 곡 · 회의에서 실은 곡 가운데 하나보다 좋았는데 싣지 않은 곡 · 플레이어가 돌려보낸 곡이 다른 회사 가수의 앨범에 실려 음원 차트에 들면 소식이 온다. 창고에서 기한이 지난 곡은 10위 안에 들면 온다. 작곡가는 곡을 실어 준 회사에 조금 더 보내고, 여섯 달 넘게 묵혔다 돌려보낸 회사에 조금 덜 보낸다'],
  ['CEO로 맡은 회사의 A&R 팀', '음악 기획사의 CEO가 되면 그 회사의 A&R 팀과 곡 창고를 그대로 넘겨받고, 물러나면 그대로 돌려준다'],
  ['컴백 후보', 'A&R 팀이 있으면 외부 공모가 없고, 그 그룹 창고 곡이 모두 후보가 된다 (일곱 곡이 안 되면 어울리는 미배정 곡을 빌려 온다). 기획 창에서 창고 곡을 고르면 컴백 회의에 체크된 채로 들어간다. 지명 의뢰 · 송캠프 · 사내 제작 · 멤버 자작곡 · 내 곡은 팀장이 바로 듣고, 그 그룹 창고 곡의 기준 값 (창고 곡이 8곡 이상이면 아래에서 네 번째, 7곡 이하면 가운데) 이상이고 어울리면 후보에 오른다 (빈 창고면 회사 크기마다 정한 값). 전담 프로듀서 자기 곡은 심사 없이 오른다. 회의에서 싣지 않은 창고 곡은 창고에 그대로 남는다 (회의를 미뤄 두고 여섯 달 다시 열지 않으면 회의가 접히고 곡이 풀린다). A&R 팀이 없으면 외부 공모를 열고 모든 곡이 심사 없이 오른다. 내 회사가 모으는 곡은 모두 세계에 있는 작곡가의 곡이다'],
  ['기획 팀', '기획 팀 하나가 작품 하나를 맡는다. 함께 만들 수 있는 작품은 기획 팀 수만큼이고 (촬영 준비 · 촬영 · 후반 작업 중인 것만 센다), 기획 PD가 없으면 플레이어가 직접 한 편을 만든다. 후보를 모으고 보고하는 것도 그 작품을 맡은 팀이다. 한 팀에 기획 PD가 여럿이면 저마다 지금 보여 주는 수만큼 후보를 모아 오고 (세계에 있는 사람만), 대본은 대본을 · 감독은 연출을 · 배우는 연기를 · 작화는 그림을 가장 잘 보는 PD가 원래 수만큼 추려 보고한다'],
  ['사무실', '사무실은 한 팀이 쓴다. 들일 때 쓸 팀을 고르거나 나중에 정한다 (정하기 전에는 아무도 앉지 않는다). 처음 받은 사무실은 처음 앉는 스태프의 팀이 쓴다. 팀은 방에 사람이 없을 때만 바꾼다'],
  ['앉는 방', `연습생 · 트레이너는 연습실 · 특기 연습실 · 방송 · 게임 스튜디오, 사내 프로듀서는 녹음/작업실, 편집자는 편집실, 다른 스태프는 자기 팀 사무실에 앉는다. 방이 없으면 로비에 임시로 앉는다 (캐스팅 디렉터와 첫 마케터는 로비가 꽉 차도 앉는다). 자리가 없는 동안은 자기 방의 효과를 받지 못한다`],
  ['방 크기', `1칸 ${CO_RCAP[1]}명 · 2칸 ${CO_RCAP[2]}명 · 3칸 ${CO_RCAP[3]}명 (로비는 ${CO_LOBBY_CAP}명). 그룹 대기실은 한 그룹만 쓴다`],
  ['방 효과', `로비 — 오디션 지원자 ${CO_LOBBY_AUD}명 더 · 대표실 — 대표 일 효과 ${CO_CEO_RM}배 · 녹음/작업실 — 사내 프로듀서가 쓴 곡 완성도 +${CO_WORK_Q} (그 방에 앉지 않아도) · 편집실 — 편집자 몫 ${CO_EDIT_RM}배 · 방송 · 게임 스튜디오 — 버라이어티 · 게임 연습 ${CO_STUDIO_M}배 (사옥에 있기만 하면 1.4배) · 그룹 대기실 — 논란 · 구독자 이탈 ${Math.round((1 - CO_WAIT_M) * 100)}% 줄고 재계약 때 남을 가능성 +${Math.round(CO_WAIT_STAY * 100)}%p · 특기 연습실 — 그 특기 연습 효과 (등급마다 더) · 회의실 — 2명 이상인 마케팅 · A&R · 기획 · 공연 기획 팀 효과 ${CO_MEET_M}배`],
  ['크리에이터', 'MCN 크리에이터는 회사에 나와 일하지 않아 사옥 자리를 쓰지 않고, 수 한도도 없다. 편집자 한 명이 한 달 14편까지 맡고 (작은 채널 세 곳 · 큰 채널 한두 곳), 맡은 편집자가 없는 크리에이터는 스스로 편집한다. 편집 지원을 받지 못하는 크리에이터는 재계약을 덜 하고, 남는 편집자가 없는 MCN에는 덜 들어온다. 큰 채널일수록 편집으로 더 버는 돈이 커서 편집자 월급을 메운다'],
  ['제작 의뢰', '영상 제작사에는 광고 · 뮤직비디오, 애니메이션 제작사에는 광고 · 게임 영상과 다른 제작사의 하청이 들어온다. 평판이 좋을수록 갈수록 자주 온다. 대표가 영업을 뛰면 더 온다'],
  ['방 등급', `특기 연습실은 ${CO_RLV_N[1]} · ${CO_RLV_N[2]} · ${CO_RLV_N[3]} (연습 ×${CO_EQ.mult[1]} · ×${CO_EQ.mult[2]} · ×${CO_EQ.mult[3]}, 연기 · 예능 연습실은 ×${CO_EQ.multS[1]} · ×${CO_EQ.multS[2]} · ×${CO_EQ.multS[3]}). 처음부터 ${CO_RLV_N[2]} · ${CO_RLV_N[3]}으로 들일 수도 있고, 값은 낮은 등급으로 들여 올린 것과 같다`], // v367
  ['허물기 · 이사', `방을 허물면 들인 값의 ${Math.round(CO_RAZE_BACK * 100)}%를 돌려받는다 (회사를 맡을 때 원래 있던 방은 들인 값이 없다). 사옥을 옮기면 방은 같은 자리에 그대로 옮긴다`],
  ['사옥 보증금', '사옥을 옮길 때나 맡았던 회사에서 물러날 때 그 회사가 돌려받는다. 내고 돌려받는 보증금은 영업 손익 · 법인세에 넣지 않는다'], // v367
  ['자동 증축', '켜 두면 자리가 모자랄 때 한 달에 한 번 알맞은 방을 넓히거나 들인다 (정한 자본금보다 많이 남을 때만 · 특기 연습실은 넓히지 않는다)'],
  ['회사 맡기', '회사를 맡으면 그 회사에서 일하던 트레이너 · 연습생 · 크리에이터가 모두 따라오고, 원래 있던 방도 그대로 받는다'],
];
// ───── v358 (14-7): 내 경영 성향 — 내가 직접 운영한 기록에서 거꾸로 (FM처럼) ─────
// 사용자 (2026-12-15 — 기획-v358.md ③ "1~4까지는 다 추천대로"). 숨은 게이지 없이 내가 실제로 고른 것만 적고, 세계 회사의 성향 배수 (worldco.js WCO_TDB —
//   횟수는 같은 분야 평균으로 나눈 값 wcoTdM과 같게)와 견주어 가장 가까운 성향을 고른다. 세계 사람의 경영 성향은 평생 그대로지만 내 것은 바뀐다
//   s.coTd = { L: 해마다 기록 (최근 네 해 — 200년에도 크기 그대로), m: 직접 운영한 달, td: 정해진 성향, ty: 정해진 · 바뀐 해, p: [다음 후보, 연속 해], n: 지난 판단에 쓴 축 수 }
//   적는 것 — 내가 직접 운영하는 분야만 (군 복무 중 · 전문 CEO가 맡은 분야는 빼고. '자동' 탭으로 열린 창도 내가 답하니 넣는다):
//     음악 기획사 (세계 짝 — npc.js tpSeats 연습생 자리 · TP.ag 오디션 · npcCb 컴백 (NPC_F act) · 데뷔까지 최소 달 (TP.deb · WCO_TDB.dm) · tpTrL0 트레이너 실력)
//       trS / trN 달마다 연습생 수 ÷ 세계 정원 (TP.tr) · am 달 수 · au 오디션 · cb / cbE 컴백 · 세계 기본 컴백 확률의 합 (데뷔한 팀 · 달마다)
//       dmS / dmN 데뷔한 멤버들이 연습한 달 · slS / slN 트레이너를 뽑을 때 실력 − 세계 기준 (coStaffL 기댓값)
//     영상 · 애니 제작사 (세계 짝 — market.js mktVPlan 유행 장르 0.3 · 0.4 · 무명 주연 MKV.uk.lead · worldco.js wcoSrcPick 원작 WCO_IP · 규모 WCO_LV · 영화 홍보 WCO_PP)
//       lv {'크기:규모': 수} · pp [적게, 보통, 크게] · tpH / tpB · ukH / ukB · ipH / ipB (고른 수 / 세계 기본 몫의 합)
//     MCN · 레이블 hiS / hiN 데려온 사람의 인지도 눈금 (wcoAgW · market.js MCN 영입과 같은 눈금) · 버츄얼 vlS / vlN 3D 라이브 시청권 단계 (WCO_VLP)
//     모든 회사 bfS / bfN 배당한 뒤 (v487 — 3월 결산 창) 남긴 자본 ÷ (고정비 × WCO_FIN.bufM)의 로그 · edS / edN 정기 직원교육 배수 (내가 세운 회사만 — 맡은 회사는 교육 탭이 없다)
//   v358 봇으로 잰 뒤 (사용자 "1번으로 해" — 성격에서 시작하고 기준 고치기):
//     처음 성향 = 세계 사람과 같은 식의 성격 성향 (coMyTd0 — 회사를 직접 운영한 첫 달에 적는다). 기록이 다른 성향을 뚜렷하게 가리킬 때만 바뀐다
//     기준은 세계 회사가 실제로 하는 평균: 연습생 수는 성별마다 자리 (TP.tr × 2)와 세계 기획사들이 실제로 채운 몫 (coTdFill), 데뷔까지 연습한 달은 세계 데뷔조가 실제로 연습한 달 (npc.js tpDmRec)
//     오디션 횟수는 뺐다: 나는 몇 년에 한 번 여럿을 뽑고 세계는 달마다 몇 명씩이라 횟수로는 견줄 수 없고, 세계 회사의 오디션 성향 차이는 결국 채운 연습생 수로 나타난다 (tr 축)
//   바꾸기: 직접 운영한 달이 12달을 넘은 1월마다 지난 세 해 기록으로 (축이 둘 이상일 때). 가장 가까운 성향의 점수가 지금 성향보다 CO_TD_GAP 이상 높은 해가 2년 이어지면 바뀐다
//   가까움: 축마다 '그 성향이면 내 값이 나올 가능성' (로그) — 이어진 값은 여덟 성향 값의 퍼짐으로 나눈 거리, 고르는 것 (규모 · 홍보 · 영입)은 그 성향의 무게로 고를 몫. 축마다 한 몫씩 (첫 어림 — 14-11에서 맞춤)
//     여덟 성향 값의 범위 밖에 있는 내 값은 범위 끝에서 한 퍼짐 바깥으로 본다 (한 축이 다른 축을 모두 덮지 않게 — 봇: 컴백이 업계의 0.3배라 그 축 하나로 47명 중 32명이 완성도형이었다)
//     CO_TD_GAP 2 = 한 축에서 지금 성향 값이 내 값에서 여덟 성향 퍼짐의 두 배만큼 떨어진 정도 (가능성 e² ≈ 7배)
const CO_TD_MIN = 12, CO_TD_GAP = 2;
function coTdS(s) { const T = s.coTd = s.coTd || { L: [], m: 0, td: null, ty: 0, p: null }; if (!Array.isArray(T.L)) T.L = []; return T; }
function coTdOn(s, t, f) { return !!(t && t.st === 'active' && t.f && f && t.f[f] && !s.army && !coCeo(t, f)); }
function coTdR(s) { const T = coTdS(s), y = calY(s); let r = T.L[T.L.length - 1]; if (!r || r.y !== y) { r = { y }; T.L.push(r); while (T.L.length > 4) T.L.shift(); } return r; }
function coTdAdd(s, t, f, k, v, kn) { if (!coTdOn(s, t, f) || !isFinite(v == null ? 1 : v)) return; const r = coTdR(s); r[k] = Math.round(((r[k] || 0) + (v == null ? 1 : v)) * 1000) / 1000; if (kn) r[kn] = (r[kn] || 0) + 1; }
// 세계 트레이너 실력 기준 (coStaffL의 기댓값 — 15~42 · 크기마다 12 · 드물게 스타 10~25)
function coStaffLE(tier, job) { const p = job === 'trainer' ? 0.03 + tier * 0.03 : 0.08 + tier * 0.07; return 28.5 + (tier - 1) * 12 + p * 17.5; }
// 달마다 (coMonth 끝)
function coTdMonth(s, t) {
  if (s.army || !t || t.st !== 'active') return;
  const own = coOwnFs(t); if (!own.length) return;
  const T = coTdS(s), r = coTdR(s); T.m = (T.m || 0) + 1;
  if (!T.td) { T.td = coMyTd0(s); if (T.td) { T.ty = calY(s); coTdSync(s); } } // 처음 성향 = 성격 성향 (세계 사람과 같은 식)
  if (own.includes('music')) {
    //   연습생 수 ÷ 성별마다 자리 (세계 기획사는 성별마다 TP.tr — npc.js tpSeats)
    r.trS = Math.round(((r.trS || 0) + coTrainees(s, null, 'music').length / (2 * (TP.tr[coTier(t, 'music')] || TP.tr[1]))) * 1000) / 1000; r.trN = (r.trN || 0) + 1;
    let e = 0; for (const g of t.groups) if (g.debuted && !g.proj && (g.kind === 'idol' || g.kind === 'band') && coGF(g) === 'music') e += NPC_F[g.kind === 'band' ? 'band' : 'idolg'].act;
    if (e) r.cbE = Math.round(((r.cbE || 0) + e) * 1000) / 1000;
  }
  if (!t.hire && !(coEdu(t).by === 'ceo' && coCeo(t, coMainF(t)))) { r.edS = Math.round(((r.edS || 0) + CO_EDU_PROG[coEdu(t).prog || 0][2]) * 1000) / 1000; r.edN = (r.edN || 0) + 1; } // v359: 본사 CEO가 켠 교육은 빼고 (CEO가 떠나면 다시 센다)
}
// 영상 · 애니 작품을 시작할 때 (studio.js coVStart · coAStart)
function coTdWork(s, t, f, P) {
  if (!coTdOn(s, t, f) || !P) return;
  const r = coTdR(s), an = f === 'anime', key = coTier(t, f) + ':' + U.clamp(P.lvl | 0, 0, 3), L = r.lv = r.lv || {}, x = an ? 'a' : '';
  L[key] = (L[key] || 0) + 1;
  //   무명 주연: 세계처럼 주연 자리마다 (market.js mktVPlan — 주연 한 자리마다 MKV.uk.lead). 이어지는 작품도 주연은 새로 뽑으니 센다 (Codex 검수)
  if (!an && typeof MKV !== 'undefined') { const Ld = coVCast(P).filter(c => c.role === 'lead'); if (Ld.length) { r.ukB = Math.round(((r.ukB || 0) + MKV.uk.lead * Ld.length) * 1000) / 1000; r.ukH = (r.ukH || 0) + Ld.filter(c => c.rk).length; } }
  if (P.seq) return; // 이어지는 작품은 장르 · 원작이 앞 작품대로
  //   애니는 따로 (애니 제작사 평균과 견준다 — Codex 검수)
  const tg = s.trendTV ? (an ? s.trendTV.anime : s.trendTV.drama) : null;
  r['tpB' + x] = Math.round(((r['tpB' + x] || 0) + (an ? 0.4 : 0.3)) * 1000) / 1000; if (tg && P.genre === tg) r['tpH' + x] = (r['tpH' + x] || 0) + 1;
  const ik = an ? 'anime' : P.kind; if (typeof WCO_IP !== 'undefined' && WCO_IP[ik] != null) { r['ipB' + x] = Math.round(((r['ipB' + x] || 0) + WCO_IP[ik]) * 1000) / 1000; if (P.lic) r['ipH' + x] = (r['ipH' + x] || 0) + 1; }
}
// 가장 가까운 성향 (L: 해마다 기록). { k: 가장 가까운 성향, sc: 성향마다 점수, A: 쓴 축 } 또는 null
function coTdNear(s, L) {
  if (typeof WCO_TDB === 'undefined' || !L || !L.length) return null;
  const K = Object.keys(WCO_TD), sc = Object.fromEntries(K.map(k => [k, 0])), A = [], D = {}, T = WCO_TDB, ln = Math.log;
  const sum = k => L.reduce((a, r) => a + (r[k] || 0), 0), avg = (kd, w) => typeof wcoTdAvg === 'function' ? wcoTdAvg(s, kd, w) : 1;
  const near = (name, v, f) => { const X = K.map(f), mu = X.reduce((a, b) => a + b, 0) / K.length, sd = Math.sqrt(X.reduce((a, b) => a + (b - mu) * (b - mu), 0) / K.length); if (!(sd > 0) || !isFinite(v)) return; const vc = U.clamp(v, Math.min(...X) - sd, Math.max(...X) + sd); K.forEach((k, i) => { const z = (vc - X[i]) / sd; sc[k] -= z * z / 2; }); A.push(name); D[name] = [Math.round(v * 1000) / 1000, X.map(x => Math.round(x * 1000) / 1000)]; };
  const pick = (name, n, f) => { if (!(n > 0)) return; const X = K.map(f), mu = X.reduce((a, b) => a + b, 0) / K.length; K.forEach((k, i) => { sc[k] += (X[i] - mu) / n; }); A.push(name); D[name] = X.map(x => Math.round((x - mu) * 1000) / 1000); };
  const rt = (h, b) => ln((h + 0.5) / (b + 0.5));
  // 음악 기획사 — 횟수 축은 세계처럼 같은 분야 평균으로 나눈 배수. 기준은 세계 회사가 실제로 하는 평균 (위 머리글)
  const fl = sum('trN') >= 6 ? coTdFill(s) : null;
  if (fl) near('tr', ln(Math.max(0.05, sum('trS') / sum('trN') / fl)), k => ln(T.tr[k] / avg('music', 'tr')));
  //   컴백 (cb / cbE)은 적기만 하고 견주지 않는다 (14-11까지): 봇의 컴백이 업계의 0.3배로 여덟 성향 범위 밖 (넷 중 셋째 값 −0.73 · 범위 바닥 −0.22) — 남기는 축은 봇의 퍼짐이 성향 범위를 가로지르는 것만 (조언자)
  const wd = sum('dmN') >= 1 && typeof tpDmAvg === 'function' ? tpDmAvg(s) : null;
  if (wd) { const dv = k => T.dm[k] || TP.deb.idol[1], da = coTdDmAvg(s, dv); near('dm', ln(Math.max(1, sum('dmS') / sum('dmN')) / wd), k => ln(dv(k) / da)); }
  if (sum('slN') >= 1) near('sl', sum('slS') / sum('slN'), k => T.sl[k] || 0);
  // 영상 · 애니 제작사
  if (sum('tpB') >= 0.5) near('tp', rt(sum('tpH'), sum('tpB')), k => ln(T.tp[k] / avg('prod', 'tp')));
  if (sum('ipB') >= 0.5) near('ip', rt(sum('ipH'), sum('ipB')), k => ln(T.ip[k] / avg('prod', 'ip')));
  if (sum('ukB') >= 0.3) near('uk', rt(sum('ukH'), sum('ukB')), k => ln(T.uk[k] / avg('prod', 'uk')));
  if (sum('tpBa') >= 0.5) near('tpa', rt(sum('tpHa'), sum('tpBa')), k => ln(T.tp[k] / avg('ani', 'tp'))); // 애니 제작사 (Codex 검수: 애니는 애니 회사 평균과)
  if (sum('ipBa') >= 0.5) near('ipa', rt(sum('ipHa'), sum('ipBa')), k => ln(T.ip[k] / avg('ani', 'ip')));
  { const C = {}; let n = 0; for (const r of L) for (const q in r.lv || {}) { C[q] = (C[q] || 0) + r.lv[q]; n += r.lv[q]; }
    if (n) pick('lv', 1, k => { let a = 0; for (const q in C) { const [tr, l] = q.split(':').map(Number), w = j => (WCO_LV[j] ? WCO_LV[j][tr] || 0 : 0) * T.lv[k][j], z = [0, 1, 2, 3].reduce((b, j) => b + w(j), 0); if (z > 0 && w(l) > 0) a += C[q] * ln(w(l) / z); } return a / n; }); }
  { const P = [0, 1, 2].map(i => L.reduce((a, r) => a + ((r.pp || [])[i] || 0), 0)), n = P[0] + P[1] + P[2];
    if (n) pick('pp', 1, k => { const W = T.pp[k] || WCO_PP, z = W[0] + W[1] + W[2]; return P.reduce((a, c, i) => a + c * ln(W[i] / z), 0) / n; }); }
  // MCN · 레이블 · 버츄얼 · 모든 회사
  if (sum('hiN') >= 1) { const x = sum('hiS') / sum('hiN'); pick('hi', 1, k => ln(T.lo[k] * (1 - x) + T.hi[k] * x)); }
  if (sum('vlN') >= 1) near('vl', sum('vlS') / sum('vlN'), k => WCO_VLP[k] || 1);
  if (sum('bfN') >= 1) near('bf', sum('bfS') / sum('bfN'), k => ln(T.bf[k] || 1));
  if (sum('edN') >= 6) near('ed', sum('edS') / sum('edN'), k => k === 'lg' ? CO_EDU_PROG[1][2] : 1);
  if (!A.length) return null;
  return { k: K.reduce((b, k) => sc[k] > sc[b] ? k : b, K[0]), sc, A, D };
}
// 세계 한국 기획사들이 실제로 채운 연습생 자리 몫 (연습생 수 ÷ 성별마다 자리 × 2 — 내 회사 · 문 닫은 곳은 빼고)
function coTdFill(s) {
  if (typeof tpSeats !== 'function' || !s.tp || !s.tp.L) return null;
  //   v389: 자리보다 많은 회사 (플레이어가 돌려준 회사)는 성별마다 자리만큼만 센다 (넘친 연습생이 평균을 끌어올리지 않게 — 켄고 검수: 남녀를 합쳐 자르면 한 성별의 넘침이 다른 성별 빈자리를 채운 것처럼 보였다)
  const nn = {}; for (const r of s.tp.L) if (r.ag) nn[r.ag + r.g] = (nn[r.ag + r.g] || 0) + 1;
  let a = 0, b = 0; for (const g of AGENCIES) if (g.kind === 'music' && g.mkt === 'kr' && !g.off && !tpMine(s, g)) { const q = tpSeats(s, g); a += Math.min(nn[g.id + '여'] || 0, q) + Math.min(nn[g.id + '남'] || 0, q); b += 2 * q; }
  return b > 0 && a > 0 ? a / b : null;
}
// 데뷔까지 최소 달의 세계 평균 (한국 기획사 — 회사마다 한 몫)
function coTdDmAvg(s, dv) { let a = 0, n = 0; if (wcoOn(s)) for (const g of AGENCIES) { const c = g.kind === 'music' && g.mkt === 'kr' && !g.off && !tpMine(s, g) ? s.w.C['ag:' + g.id] : null; if (c) { a += dv(c.td); n++; } } return n ? a / n : dv(null); }
function coMyTd(s) { return (s.coTd && s.coTd.td) || null; }
// 아직 정해지지 않았으면 세계 사람과 같은 식 (worldco.js wcoTdOf — 처음 무게 × 성격, 세계 번호 + 내 번호로 정한 난수) — 계산만 하고 적지 않는다
function coMyTd0(s) { const td = coMyTd(s); if (td) return td; if (typeof wcoOn !== 'function' || !wcoOn(s) || typeof wcoTdOf !== 'function') return null; return wcoTdOf(s, { id: s.me, tr: me(s).trait }); }
// 전문 CEO의 경영 성향 (세계 사람의 것 — 예전 저장의 CEO는 처음 볼 때 적는다)
function ceoTd(s, C) { if (!C) return null; if (C.td) return C.td; const r = typeof wOn === 'function' && wOn(s) && s.w.P && s.w.P[C.id]; return r && typeof wcoTdOf === 'function' ? (C.td = r.td = wcoTdOf(s, r)) : null; }
// 그 분야를 운영하는 사람의 경영 성향 (전문 CEO가 있으면 그 사람, 아니면 나)
function coFieldTd(s, t, f) { const C = coCeo(t, f); return C ? ceoTd(s, C) : coMyTd(s); }
// 맡은 회사는 세계 회사 자리다: 대표인 내 경영 성향이 그 회사의 성향 (세계 wcoSit과 같게 — 사용자 v358 ③ 답 3). 물러나면 예전 대표가 돌아올 때 (wcoBack → wcoSit) 그 사람 성향으로
function coTdSync(s, t0) {
  const t = t0 || coT(s), td = coMyTd(s);
  if (!t || !t.hire || !td || typeof wcoKeyOf !== 'function' || !wcoOn(s)) return;
  const k = wcoKeyOf(t.name), c = k && s.w.C[k]; if (!c || c.td === td) return;
  c.tc = [calY(s), c.td]; c.td = td; if (typeof WCO_TDC !== 'undefined') WCO_TDC = null;
}
// 1월 (coMonth — 장부 마감 뒤 · 1월 평가 앞) · 회사를 닫거나 물러날 때 (아직 정해지지 않았으면)
function coTdYear(s) {
  const T = s.coTd; if (!T || !T.td || !T.L.length || (T.m || 0) < CO_TD_MIN) return;
  //   Codex 검수: 기록이 있는 최근 세 해가 아니라 지난 세 해 (군 복무 · CEO · 다시 차리기로 빈 해가 있어도) · 판정이 빠진 해가 있으면 이어지지 않는다
  const y = calY(s), R = coTdNear(s, T.L.filter(r => r.y < y && r.y >= y - 3));
  if (!R || R.A.length < 2) { T.p = null; return; }
  T.n = R.A.length;
  if (R.k === T.td || !(R.sc[R.k] - (R.sc[T.td] || 0) >= CO_TD_GAP)) { T.p = null; return; }
  T.p = T.p && T.p[0] === R.k && T.p[2] === y - 1 ? [R.k, T.p[1] + 1, y] : [R.k, 1, y];
  if (T.p[1] < 2) return;
  const o = T.td; T.td = R.k; T.ty = y; T.p = null;
  addLog(s, `내 경영 성향이 '${WCO_TD[o]}'에서 ${josa(`'${WCO_TD[R.k]}'`, '으로')} 바뀌었다.`); coTdSync(s);
}
function coMaking(s, t, f) { const L = f === 'video' ? t.vw : f === 'anime' ? t.aw : null; return !!L && (L.some(x => x.stage !== 'shelf' && x.stage !== 'wait') || !t.hire && wcoOn(s) && wcoMaking(s, { n: coFName(t, f) }) /* v499: 취임하기 전부터 만들던 작품 */); }
function coEvalYear(s, t) {
  const y = calY(s), E = WCO_EV, BK = [];
  for (const f of coFields(t)) {
    const F = t.f[f], Ly = F.lastY;
    delete F.ov;
    if (F.t0 && y - F.t0 >= E.cd) delete F.t0;
    if (F.tm && y - F.tm[0] > 2) delete F.tm;
    if (!Ly || !Object.keys(Ly).length) continue;
    const hk = t.hire && f === coMainF(t) && typeof wcoKeyOf === 'function' ? wcoKeyOf(t.name) : null, hc = hk && s.w && s.w.C ? s.w.C[hk] : null, hsl = hc ? wcoSlot(hk) : null;
    //   Codex 검수: 지난해 중간에 맡은 회사는 맡기 전 세계 장부 (wcoTake 뒤 c.bi · c.be — 맡은 해 c.tk)를 더해 한 해로 본다
    const ly = Math.round(coEvLy(Ly) + (hc && hc.tk === y - 1 ? (hc.bi || 0) - (hc.be || 0) : 0)), lim = coLim(t, f), over = -(F.money || 0) > lim, tr = F.tier, pa = f === 'video' || f === 'anime';
    delete F.pf;
    if (s.t - (F.since || 0) < 12) continue; // 세운 첫해는 견주지 않고 적자도 세지 않는다 (세계 회사의 nw와 같게)
    F.dl = ly < 0 ? (F.dl || 0) + 1 : 0;
    if (F.br && (!over || ly > 0)) delete F.br;
    const fx = Math.max(1, coFixed(s, t, f)), K = typeof wcoRankMine === 'function' ? wcoRankMine(s, CO_WKD[f], ly / fx, F.rep - WCO.r0[tr], tr) : null;
    const M = hsl ? wcoMPend(s, wcoTierCnt(s)) : null, C = coCeo(t, f);
    const mkg = pa && coMaking(s, t, f), r = wcoEvalJ({ t: tr, pa, over, mk: mkg, ly, dl: F.dl, br: F.br, df: F.df, em: null, old: Math.floor((s.t - (F.since || 0)) / 12), t0: F.t0, prR: K ? K.pr : 0.5, puR: K ? K.pu : 0.5, rrR: K ? K.rr : 0.5, r: F.rep, m: F.money || 0, lim,
      nb: coBody(s, t, f, y), kd: CO_WKD[f], td: coFieldTd(s, t, f), biz: coHHc(C ? ceoLv(s, C) : lv(me(s), 'biz')), ok: tt => !hsl || wcoTierOK(M, hsl, tt), big: () => { const G = hsl && tr >= 2 && M[hsl.kd + ':' + hsl.mk]; return !G || G.n[3] + 1 <= Math.ceil(G.all * E.big); },
      need: () => Math.max(E.buf * (tr < 3 ? coFixedNx(s, t, f, tr + 1) : fx) /* v495: 세계 회사와 같이 커진 뒤의 고정비로 */, f === 'video' ? V_KIND.drama.bud[tr + 1] : f === 'anime' ? A_KIND.tv.bud[tr + 1] : 0) });
    if (over && mkg && ly < 0 && !F.df) F.df = 1; else delete F.df; // v498: 세계의 제작사와 같게 — 중형 · 대형은 한 해만 미룬다
    if (K) F.ev = { y, pr: K.pr, pu: K.pu, rr: K.rr }; else delete F.ev;
    if (r === 'bk') BK.push(f);
    else if (r === 'cut') { coTierGo(s, t, f, tr - 1, M); F.br = y; }
    else if (r === 'pf') F.pf = 1; // 맡은 회사가 크기 구성 때문에 못 줄면 세계 회사처럼 빚 이자는 한도까지 (Codex 검수)
    else if (r === 'down' || r === 'up') coTierGo(s, t, f, tr + (r === 'up' ? 1 : -1), M);
  }
  //   파산: 모회사면 회사 전체 (맡은 회사면 물러나고 세계 회사가 문을 닫는다), 자회사면 그 회사만. 결과 창은 문을 닫은 뒤의 실제 값으로
  const m = coMainF(t);
  for (const f of BK.includes(m) ? [m] : BK) {
    const F = t.f[f], d = { y, n: coFName(t, f), dl: F.dl || 0, debt: Math.max(0, -(F.money || 0)), lim: coLim(t, f) };
    if (t.hire) {
      const k = typeof wcoKeyOf === 'function' ? wcoKeyOf(t.name) : null, on = hireOwnerN(s, t), ot = hireOwnT(t);
      hireEnd(s, '파산');
      const sl = k && wcoSlot(k);
      if (sl && s.w && s.w.C && s.w.C[k]) { s.w.cq = s.w.cq || []; wcoQPush(wcoMPend(s, wcoTierCnt(s)), s.w.cq, k, sl, sl.t, 'bk', y); }
      d.x = `${ot} ${josa(on, '이가')} 회사를 닫기로 했다. CEO 자리에서 물러났다.`;
    } else if (f === m) {
      const dep = coBlds(t).reduce((a, b) => { const B = coBldB(t, b); return a + (B && B.dep > 0 ? B.dep : 0); }, 0);
      delete t.lostD; coClose(s, '파산'); const rest = t.lostD || 0;
      d.x = `${dep > 0 ? `사옥 보증금 ${fmtWon(dep)}으로 빚을 갚았다. ` : ''}${rest > 0 ? `남은 빚 ${fmtWon(rest)}은 회사와 함께 사라졌다.` : '빚을 모두 갚았다.'}`;
    } else {
      const B = F.own && F.bld, rest = -((F.money || 0) + (B && B.dep > 0 ? B.dep : 0));
      coCloseSub(s, f, '파산');
      d.x = rest > 0 ? `남은 빚 ${fmtWon(rest)}은 회사와 함께 사라졌다.` : '빚을 모두 갚았다.';
    }
    queueEv(s, 'co_bk', 0, d);
  }
}
// 크기를 바꾼다 (1월 평가): 알림 · 기록 · 맡은 회사면 세계 기록도 함께 (wcoTierSet — 크기 구성 · 저장 s.coMod · 크기에 따라 바뀌는 값)
function coTierGo(s, t, f, nt, M) {
  const F = t.f[f], up = nt > F.tier, n = coFName(t, f), y = calY(s);
  if (t.hire && f === coMainF(t) && typeof wcoKeyOf === 'function') { const k = wcoKeyOf(t.name); if (k && s.w && s.w.C && s.w.C[k]) wcoTierSet(s, k, nt, M); }
  F.tier = nt; F.t0 = y; F.tm = [y, up ? 1 : -1];
  const out = up ? `「${n}」${josa(n, '이가').slice(n.length)} ${TIER_N[nt]} ${josa(CO_FIELDS[f].n, '으로')} 커졌다!` : `「${n}」${josa(n, '이가').slice(n.length)} ${TIER_N[nt]} ${josa(CO_FIELDS[f].n, '으로')} 작아졌다.`;
  if (up) milestone(s, `${age(s)}세에 「${n}」${josa(n, '을를').slice(n.length)} ${TIER_N[nt]} ${josa(CO_FIELDS[f].n, '으로')} 키웠다.`);
  addRes(s, out, up ? 'good' : 'career');
  rtPush(s, coTierToast(out));
  return out;
}
E({
  id: 'co_bk', cat: '회사', tag: 'career', keepPop: true,
  title: (s, d) => `「${d.n}」 파산`,
  text: (s, d) => `${d.y}년 1월 평가 · ${d.dl >= 2 ? `${d.dl}년 연속 적자` : '적자'}\n빚 ${fmtWon(d.debt)} · 한도 ${fmtWon(d.lim)}\n\n${d.x || ''}`,
  ch: () => [{ t: '확인' }],
});
// 문 닫은 회사 목록 (worldco.js wcoChMine): 내가 세운 회사가 문을 닫을 때 (파산 · 정리 · 자금난). 맡은 회사는 세계 회사로 돌아가 세계에서 닫는다
function coChMine(s, t, f, why) {
  if (typeof wcoChMine !== 'function' || t.hire) return;
  const F = t.f[f], y = calY(s), p = me(s), C = coCeo(t, f), cp = C && ceoP(s, C), e = { k: 'me', n: coFName(t, f), kd: CO_WKD[f], fn: CO_FIELDS[f].n, mk: 'kr', t: F.tier, y0: f === coMainF(t) && t.founded ? t.founded : s.birthYear + Math.floor((s.birthMonth + (F.since != null ? F.since : s.t)) / 12), y1: y, r: Math.round(F.rep) };
  if (why === '파산') e.why = 'bk';
  e.m = Math.round(F.money || 0);
  if (F.lastY && Object.keys(F.lastY).length) e.ly = Math.round(coEvLy(F.lastY));
  if (cp) { e.cn = cp.name; if (s.w && s.w.P && s.w.P[cp.id]) e.ceo = cp.id; } else if (p) e.cn = p.name; // 마지막 대표: 그 회사에 CEO가 있으면 CEO (Codex 검수)
  const sub = { tp: coTrainees(s, null, f).length, st: coStaff(s, null, f).length };
  for (const x in sub) if (sub[x]) (e.sub = e.sub || {})[x] = sub[x];
  wcoChMine(s, e);
}
function coRank(t) {
  const fs = Object.values(t.f), size = fs.reduce((a, F) => a + F.tier, 0), rep = Math.max(...fs.map(F => F.rep)), U2 = CO_RANK_UP;
  for (let k = 6; k >= 1; k--) if ((t.peakF || 0) >= U2.fans[k] && rep >= U2.rep[k] && size >= U2.size[k]) return k;
  return 0;
}
function coRankName(t, k) { return CO_RANK[k]; }
function coRankCheck(s, t) {
  const k = coRank(t);
  if (k <= (t.rankMax || 0)) return '';
  t.rankMax = k;
  if (k < 2) return '';
  const n = coRankName(t, k), o = josa(coRankWho(t), '을를');
  if (k >= 4) milestone(s, `${age(s)}세에 ${o} ${josa(n, '으로')} 키웠다.`);
  return `업계에서 ${o} ${josa(n, '으로')} 본다.`;
}

// ───── 대표의 한 달 ─────
// 예전 세이브(6-1) 정리: 오디션 쿨타임은 분야별, 사람마다 분야 표시
function coFix(s, t) {
  // v194: v186~v193에 뽑은 연기 트레이너는 연기 대신 연출을 배워 왔다 → 한 번만 연출 레벨만큼 연기를 준다
  if (!t.actFix) { t.actFix = 1; for (const id of (t.staff || []).concat(t.cands || [])) { const x = s.people[id]; if (x && x.co && x.co.job === 'trainer' && x.co.k === 'acting' && lv(x, 'acting') < lv(x, 'direct')) { const L = Math.round(lv(x, 'direct')); if (!learnSkill(s, x, 'acting', L)) { const k = x.sk.acting; k.lv = k.best = Math.max(k.lv, L); k.pot = Math.max(k.pot, L); } } } }
  // v199: 크리에이터 발굴 팀장(mfind)은 헤드헌터(cast)가 됐다
  for (const id of t.staff || []) { const x = s.people[id]; if (x && x.co && x.co.job === 'mfind') { x.co.job = 'cast'; x.co.f = 'mcn'; x.job = CO_JOBS.cast; } }
  // v395: 하던 저장의 섭외 매니저는 회사를 나와 업계에 남는다 (본부장으로 일하던 사람은 본부장 그대로 — 내려오면 마케터)
  for (const x of coP(s, t.staff || [])) if (x.co && x.co.job === 'sign') {
    if (x.co.hdv) { x.co.job = 'mkt'; if (!has(x, 'biz')) learnSkill(s, x, 'biz', U.int(10, 22)); continue; }
    const y = calY(s), y0 = y - Math.max(0, Math.floor((s.t - (x.co.since != null ? x.co.since : s.t)) / 12)), r = typeof wOn === 'function' && wOn(s) ? wReg(s, x) : null;
    t.staff = t.staff.filter(id => id !== x.id); x.co = null; x.job = '전 섭외 매니저';
    if (r) { (r.th = r.th || []).push([y0, y, '', 'pers', `${t.name} 섭외 매니저`]); if (r.st !== 2) r.st = 1; }
  }
  if (t.hireCd && t.hireCd['mfind:mcn']) { t.hireCd['cast:mcn'] = Math.max(t.hireCd['cast:mcn'] || 0, t.hireCd['mfind:mcn']); delete t.hireCd['mfind:mcn']; }
  // v195: 예전에 뽑은 직원은 지금 레벨이 곧 끝이었다 → 한 번만 나이만큼 더 클 여지를 준다
  for (const id of t.staff || []) { const x = s.people[id]; if (!x || !x.co || x.co.room) continue; x.co.room = 1; const r = coStaffRoom(pAge(s, x)); for (const k of coStKs(x)) { const sk = x.sk[k]; sk.pot = Math.max(sk.pot || 0, Math.min(100, Math.round(sk.lv + r * U.fl(0.7, 1.3)))); } }
  if (typeof t.audCd !== 'object' || !t.audCd) t.audCd = { music: t.audCd || 0 };
  // v166: 예전 연습실 하나(t.eq)는 용도마다 같은 단계로 나눈다
  // v241: 그 연습실 단계는 사옥의 특기 연습실로 옮긴다 (아래 coBldEnsure). 사옥이 이미 있으면 건드리지 않는다
  if (!t.bld && !t.rooms) { const e = t.eq || 0; t.rooms = {}; for (const r of CO_ROOMS) t.rooms[r.id] = e; delete t.eq; }
  t.gen = t.gen || {}; t.crs = t.crs || []; t.vw = t.vw || []; t.vdone = t.vdone || []; t.aw = t.aw || []; t.adone = t.adone || []; t.main = t.main || coFields(t)[0] || 'music';
  for (const x of coP(s, t.tr.concat(...t.groups.map(g => g.members)))) if (!x.co.f) x.co.f = coXF(x);
  // v385: 예전 저장의 전문 CEO는 설득 특기가 없다 — 한 번 사업에 맞춰 (npc.js msPersUp — 이미 있으면 그대로)
  if (typeof wOn === 'function' && wOn(s)) for (const f in t.f) { const C = t.f[f].ceo; if (C && C.id && s.w.P[C.id]) msPersUp(s, s.w.P[C.id]); }
  // v170: 캐스팅 담당자 → 헤드헌터 → v385: 캐스팅 디렉터
  for (const x of coP(s, t.staff || [])) if (x.job && x.job.includes('캐스팅 담당자')) x.job = x.job.replace('캐스팅 담당자', CO_JOBS.cast); else if (x.co && x.co.job === 'cast' && x.job && x.job.includes('헤드헌터')) x.job = x.job.replace('헤드헌터', CO_JOBS.cast); // v385: 이름을 바꿨다
  // v241: 사옥이 없는 예전 세이브는 사옥을 만들어 주고 (돈은 받지 않는다), 자리가 없는 사람을 방에 넣는다
  coBldEnsure(s, t);
  // v169: 예전 세이브 (그룹 자본금 하나) → 회사마다 자본금. 자회사에는 1년 치 꼭 나가는 돈만큼(모회사 돈의 절반까지) 나눠 주고 나머지는 모회사
  if (coFields(t).some(f => t.f[f].money == null)) {
    const m = coMainF(t); let left = t.money || 0;
    for (const f of coFields(t)) { const F = t.f[f]; F.L = F.L || {}; F.Y = F.Y || {}; F.re = F.re || 0; F.money = 0; if (F.since == null) F.since = s.t - Math.max(0, calY(s) - (t.founded || calY(s))) * 12; }
    for (const f of coFields(t)) if (f !== m) { const give = Math.round(Math.max(0, Math.min(left * 0.5, coFixed(s, t, f) * 12))); t.f[f].money = give; left -= give; }
    t.f[m].money = Math.round(left); coSync(t);
  }
  shFix(s, t); // v487: 주식
}
// ───── 옛 저장 옮기기 (v241): 사옥이 없는 회사에 사옥을 만들어 준다 ─────
// 규모는 그 사옥에 있는 회사 가운데 가장 큰 회사 규모에 맞춘다 (소형 2층 · 중형 4층 · 대형 6층). 지금 사람이 다 들어가지 않으면 층을 더 준다
// 방: 로비 + 예전 연습실 장비(1단계 이상 · 그 사옥의 회사가 쓰는 것)는 그 등급의 특기 연습실 + 연습실(연습생을 두는 회사) + 사무실(직원 · 크리에이터가 있거나 연습생을 안 두는 회사)
//   그룹 대기실 · 대표실 · 회의실 · 작업실은 주지 않는다. 사람은 모두 알맞은 방에 넣고, 들어갈 자리가 모자라면 연습실 · 사무실을 넓히거나 더 준다
// 돈은 받지 않는다. 보증금은 0원으로 적어 둔다 (낸 적이 없으니 이사하거나 정리할 때 돌려받을 것도 없다). 두 번 불러도 한 번만 만든다 (남의 회사를 맡을 때 hireMake도 이 길로 만든다)
function coBldEnsure(s, t) {
  if (!t || !t.f || t.st === 'ended' || !coMainF(t)) return;
  for (const b of coBlds(t)) if (!coBldB(t, b)) coBldMigrate(s, t, b);
  coSeatFix(s, t);
}
function coBldMigrate(s, t, b) {
  const m = coMainF(t), F = t.f[b], old = (b === m ? t.rooms : F.rooms) || {}, fs = coBldFs(t, b), trF = fs.some(f => CO_ROOM_FS.includes(f)), L = coBldUnits(s, t, b);
  const R0 = [{ k: 'lobby', w: 1 }];
  for (const r of CO_ROOMS) { const l = Math.min(3, Math.round(old[r.id] || 0)); if (l >= 1 && r.fs.some(f => fs.includes(f))) R0.push({ k: r.id, w: 1, lv: l }); }
  if (trF) R0.push({ k: 'prac', w: 1 });
  R0.push(...coRsRooms(t, fs)); // v482: 그 회사의 연구실
  if (!trF) R0.push({ k: 'office', w: 1, tbd: 1 }); // v366: 직원은 팀 사무실 · 로비에 (모자라면 아래 coBldPlan이 그 팀 사무실을 짓는다)
  //   v353: MCN만 있는 사옥은 오피스 몇 층 (세계 MCN과 같게 — worldco.js WCO_FIN.flo. 맡을 때 · 물러날 때 고정비가 튀지 않게)
  //   v366: 가장 큰 사옥 (6층)을 넘는 방은 두지 않는다 — 넘친 사람은 로비 임시 자리 · 자리 없음으로 (자동 증축 · 방을 넓혀 들인다). 사람을 모두 데려와도 사옥이 끝없이 커지지 않게
  const P = coBldPlan(s, L, R0, true), MX = Math.max(...CO_BLD_SIZES.map(z => z.fl)); let hi = coBldLayout(P.rooms); while (hi > MX && P.rooms.some(R => R.k === 'lab')) { const Q = P.rooms.splice(P.rooms.map(R => R.k).lastIndexOf('lab'), 1)[0], q = Q.rs || {}, H = t.f[Q.tf]; if (H) (H.rsK = H.rsK || []).unshift({ w: Q.w, g: Q.lv, cur: q.cur || null, t: (q.t || []).slice(), bd: q.bd || 0, nx: (q.nx || []).slice() }); hi = coBldLayout(P.rooms); } /* v482: 사람 자리가 연구실보다 먼저 — 못 들인 연구실은 적어 두었다가 돌려줄 때 함께 (coRsPack) */ const need = Math.min(MX, hi), base = (fs.every(f => f === 'mcn') ? [0, 2, 3, 4] : [0, 2, 4, 6])[Math.max(1, ...fs.map(f => coTier(t, f)))] || 2;
  const RS = P.rooms.filter(R => R.fl < MX), B = { fl: need <= base ? base : (CO_BLD_SIZES.find(z => z.fl >= need) || { fl: need }).fl, dep: 0, mig: 1, rooms: RS.map(R => coRoomCopy(R, { paid: 0 })) }; // v366: 원래 있던 방 (맡을 때 · 예전 저장) — 들인 값 0원 (허물어 돈으로 바꾸지 못하게)
  if (b === m) { t.bld = B; delete t.rooms; delete t.eq; } else { F.bld = B; delete F.rooms; }
  for (const [u, R] of P.seat) if (RS.includes(R)) coSeatSet(u, R.id);
  if (RS.length < P.rooms.length) for (const u of L) if (!coIsGrpU(u) && !coSeatOf(u)) coSeatAuto(s, t, u);
}
// 방 목록(R0: [{ k, w, lv }])에서 시작해 사람(units)이 다 들어가게 짠다: 자리가 없으면 연습실 · 사무실을 넓히거나(덜 넓혀도 되는 방 · 등급이 낮은 방부터) 새로 둔다
// 칸 자리는 아직 정하지 않는다 (coBldLayout). 돌려주는 값: { rooms: [{ id, k, w, lv }], seat: [[사람 · 그룹, 방]] }
//   home: 직원은 로비 대신 자기 팀 방을 둔다 (회사 맡기 · 예전 저장 — coBldMigrate. 자회사가 사옥을 따로 얻을 때는 예전처럼 로비도 쓴다 — 방 값을 플레이어가 낸다)
//   v384: from — 예전 사무실에서 같은 팀이 그대로 옮겨 오는 방 (그 방 사람이 먼저 앉는다)
function coSizeW(n) { return n <= CO_RCAP[1] ? 1 : n <= CO_RCAP[2] ? 2 : 3; }
function coBldPlan(s, units, R0, home) {
  const rooms = R0.map(r => Object.assign({ id: 'r' + U.uid(), k: r.k, w: r.w || 1, lv: r.lv || 1 }, r.tbd ? { tbd: 1 } : {}, r.from ? { team: r.team, tf: r.tf, from: r.from } : {}, r.rs ? { tf: r.tf, rs: r.rs } : {})), occ = {}, seat = [];
  for (const u of units.slice().sort((a, c) => coUnitRank(c) - coUnitRank(a) || coUnitN(s, c) - coUnitN(s, a))) {
    const n = coUnitN(s, u);
    //   켄고 검수: 로비에 있던 직원은 1팀 — 그 팀의 첫 사무실로 (트레이너는 연습실이 먼저)
    const X0 = !coIsGrpU(u) && coSeatOf(u) && (rooms.find(X => X.from === coSeatOf(u)) || (u.co.job && coTeamOf(u.co.job) !== 'trainer' && rooms.find(X => X.from && X.team === u.co.job && X.tf === u.co.f)));
    let R = X0 && coSeatFit(s, u, X0, occ[X0.id] || 0) ? X0 : coSeatPickIn(s, u, rooms, occ);
    if (home && R && R.k === 'lobby' && !coIsGrpU(u)) R = null; // v366: 직원은 로비 대신 자기 팀 방을 둔다 (로비 임시 자리는 6층이 넘쳐 방을 못 둘 때만 — coBldMigrate · 기획-v366.md 17-4)
    if (!R) {
      //   v366: 그 사람이 원래 앉을 방 (coUnitHome — 팀 사무실 · 녹음/작업실 · 편집실 · 연습실)을 넓히거나 새로 둔다
      const hk = coUnitHome(u), kinds = hk === 'prac' ? CO_PRAC_K : [hk], team = hk === 'office' ? u.co.job : null, tf = team ? u.co.f || null : null, nw = coSizeW(n);
      let bw = null, bd = 99;
      for (const X of rooms) { if (!kinds.includes(X.k) || (hk === 'office' && (X.team !== team || (X.tf || null) !== tf))) continue; for (let w = X.w + 1; w <= 3; w++) if (CO_RCAP[w] - (occ[X.id] || 0) >= n) { const dd = w - X.w + (X.lv - 1) * 0.1; if (dd < bd) { bd = dd; bw = [X, w]; } break; } }
      if (bw && bw[1] - bw[0].w <= nw) { bw[0].w = bw[1]; R = bw[0]; }
      else { R = { id: 'r' + U.uid(), k: hk, w: nw, lv: 1 }; if (team) { R.team = team; if (tf) R.tf = tf; } rooms.push(R); }
    }
    if (!coSeatFit(s, u, R, occ[R.id] || 0)) continue;
    coSeatTake(u, R); occ[R.id] = (occ[R.id] || 0) + n; seat.push([u, R]);
  }
  return { rooms, seat };
}
// 방들을 층마다 4칸에 채운다 (로비는 1층 맨 왼쪽, 큰 방부터 들어갈 수 있는 가장 아래층에). 방마다 fl · x를 적고, 쓴 층수를 돌려준다
function coBldLayout(rooms) {
  const used = [], put = R => { for (let f = 0; ; f++) { if (used[f] == null) used[f] = 0; if (used[f] + R.w <= CO_BLD_W) { R.fl = f; R.x = used[f]; used[f] += R.w; return; } } };
  const lob = rooms.find(R => R.k === 'lobby'); if (lob) put(lob);
  for (const R of rooms.filter(R => R !== lob).sort((a, c) => c.w - a.w)) put(R);
  return used.length;
}
// 사업 · 학업 (v95): 회사 운영으로 오르는 평판과 영업으로 느는 수입이 사업 · 학업(모두 강함)에 따라 커진다 (둘의 평균이 0이면 0.8배, 20이면 지금과 같고, 50이면 1.3배)
// CEO가 맡은 회사(v169)는 내 실력 대신 그 CEO의 실력으로 센다 (CO_BIZ_OV: 그 회사 일을 처리하는 동안만)
let CO_BIZ_OV = null;
function coBizF(s) { if (CO_BIZ_OV != null) return CO_BIZ_OV; const p = me(s); return U.clamp(0.8 + jobMix([[lv(p, 'biz'), JS_], [lv(p, 'study'), JS_]]) / 100, 0.8, 1.8); }
// v241: 내가 뛰는 영업(선택 활동)은 대표실이 있으면 효과가 조금 커진다 (coCeoRm)
function coSalesM(s, base) { return 1 + (base - 1) * coBizF(s) * coLocM(s, CO_BIZ_OV == null) * (CO_BIZ_OV == null ? coCeoRm(coT(s)) : 1); }
// 그 회사에 영업이 붙는가: CEO가 있으면 늘 (힘은 경영 방향에 따라 ceoW), 없으면 내가 회사 경영 칸에서 영업을 할 때
function coSalesOn(s, t, f) { const C = coCeo(t, f); return C ? true : coWaysOn(s, t).includes('sales'); }
function coWithCeo(s, t, f, fn) { const C = coCeo(t, f), o = CO_BIZ_OV; CO_BIZ_OV = C ? ceoBizF(s, C) * ceoW(s, C, 'profit') : null; try { return logIn(f, fn); } finally { CO_BIZ_OV = o; } }
// 도심지 효과 (v166): 일감이 잘 들어오는 곳(서울 강남권 · 서울 · 경기·인천)에 살면 대표의 회사 일(회사 경영 칸)도 잘 풀린다
// 강남권 +32% · 서울 +20% · 경기·인천 +10% (광역시 이하는 그대로). 대표가 직접 하는 일(자동 활동 · 선택 활동)에 붙는다
// v187: 내가 사는 곳 대신 회사 입지로 치고, 내가 직접 하는 일(mine, 기본)은 집과 회사 사이 거리만큼 떨어진다
function coLocM(s, mine) { const t = coT(s); return coLocB(s, t) * (mine === false ? 1 : CO_DIST_M[coDist(s, t)]); }
// ───── v216: 대표의 자동 활동 · 선택 활동 (아이돌 · 밴드 기획사부터. 다른 분야 회사는 늘 '회사 운영'이고 선택 활동은 영업 · 가르치기 · 신인 발굴만) ─────
// 자동 활동: 회사 경영 칸을 넣어 두면 내가 직접 맡은 음악 기획사의 그룹 상황에 따라 저절로 바뀐다 (아이돌의 활동 → 준비 → 개인 연습과 같은 틀)
//   현장 지원(발매 뒤 활동 중인 그룹이 있다) → 앨범 제작 총괄(앨범을 준비하는 그룹이 있다) → 회사 운영(둘 다 없다)
//   회사 운영: 평판이 가장 잘 오른다 · 제작 총괄: 준비 중인 앨범 성적에 보탬(g.ceoB, 발매 때 쓴다) · 현장 지원: 활동 중인 그룹 팬 · 행사 수입. 제작 총괄 · 현장 지원 중에는 평판이 0.4배로 오른다
const CO_PH = {
  run: { n: '회사 운영', ic: '🏢', h: '회사 평판 ↑↑ · 사업 ↑ · 스트레스 ↑' },
  prep: { n: '앨범 제작 총괄', ic: '🎬', h: '준비 중인 앨범 성적 ↑ · 회사 평판 ↑ · 사업 ↑ · 스트레스 ↑' },
  promo: { n: '현장 지원 (음악방송 · 행사)', ic: '🎤', h: '활동 중인 그룹 팬 ↑ · 행사 · 광고 수입 ↑ · 회사 평판 ↑ · 사업 ↑ · 스트레스 ↑' },
  ceo: { n: 'CEO에게 맡김', ic: '👔', h: '모든 회사를 CEO가 맡고 있어 내가 할 일은 없다' },
};
// 지금 보여 줄 자동 활동 (직업 배너 · 일정 칸 · 직업 창이 같이 쓴다)
function coPhNow(s, t) { return !t || t.st !== 'active' || !t.f ? 'run' : !coOwnFs(t).length ? 'ceo' : coPhase(s, t); }
const CO_CEOB_MAX = 4;
let CO_PHV = null; // 이번 달 자동 활동 (coMonth가 정한다. 내가 회사 경영 칸을 넣었을 때만)
function coOwnFs(t) { return coFields(t).filter(f => !coCeo(t, f)); }
function coMyMusic(t) { return !!t.f.music && !coCeo(t, 'music'); }
function coPhGrps(t) { return coMyMusic(t) ? t.groups.filter(g => g.kind !== 'vt' && !g.lf) : []; }
function coPrepOn(s, g) { return !!g.cbQ || g.rel > s.t; }
function coPhase(s, t) {
  const G = coPhGrps(t);
  return G.some(g => g.debuted && g.promo > 0) ? 'promo' : G.some(g => coPrepOn(s, g)) ? 'prep' : 'run';
}
// 선택 활동: 매달 꾸준히 하는 일 (두 가지까지, 언제든 바꿀 수 있다). vis: 목록에 보이나 · can: 지금 할 수 있나 · no: 못 하는 까닭
const CO_WAY_MAX = 2;
const coTrOwn = (s, t) => coTrFields(t).some(f => !coCeo(t, f));
const coCareM = (s, t) => [...new Set(coPhGrps(t).flatMap(g => g.members))].map(id => s.people[id]).filter(Boolean); // 프로젝트 그룹 멤버는 원래 그룹에도 있어 한 번만 센다
const CO_WAYS = [
  { id: 'teach', ic: '🏋️', n: '연습생 직접 가르치기', vis: coTrOwn, h: () => '연습생 실력 ↑ (내가 가진 특기만) · 교육 ↑ · 스트레스 조금 ↑' },
  { id: 'sales', ic: '🤝', n: '영업 뛰기', vis: () => true, h: (s, t) => coOwnFs(t).some(f => f === 'music' || f === 'vidol') ? '행사 · 광고를 따 온다 · 행사 · 광고 수입 ↑ · 스트레스 ↑' : coOwnFs(t).length && coOwnFs(t).every(f => f === 'sf') ? '의뢰가 더 들어온다 · 스트레스 ↑' : '광고 · 제작 의뢰를 따 온다 · 수입 ↑ · 스트레스 ↑' },
  { id: 'care', ic: '🍚', n: '소속 가수 챙기기', vis: (s, t) => coMyMusic(t), can: (s, t) => coCareM(s, t).length > 0, no: () => '소속 가수가 없다', h: (s, t) => `💸 매달 밥값 ${fmtWon(10e4 * Math.max(1, coCareM(s, t).length))}이 자본금에서 나간다 (한 사람에 ${fmtWon(10e4)}) · 멤버와 사이 ↑ · 오래 챙길수록 재계약 때 남으려 한다 · 스트레스 ↓` },
  { id: 'scout', ic: '🔍', n: '신인 발굴 다니기', sk: 'scout', vis: coTrOwn, h: () => '스카우트 ↑ · 오디션에 재능 있는 지원자가 더 온다 (여섯 달 꾸준히 다니면 가장 크다) · 스트레스 조금 ↑' },
  { id: 'fan', ic: '💗', n: '팬 반응 챙기기', vis: (s, t) => coMyMusic(t), can: (s, t) => coPhGrps(t).some(g => g.debuted && !g.proj), no: () => '데뷔한 그룹이 없다', h: () => '소속 그룹 팬 충성도 ↑ (그룹이 많으면 나눠서) · 스트레스 조금 ↑' },
  { id: 'rsch', ic: '🔬', n: '연구 참여', vis: (s, t) => coRsWayVis(s, t), can: (s, t) => coRsWayCan(s, t), no: (s, t) => coWayHas(t, 'rsch') ? '하고 있는 연구가 없다' : '앉을 연구실 자리가 없다', h: () => '연구 담당 한 자리에 앉는다 · 스트레스 조금 ↑' }, // v477 (cors.js)
];
function coWayCan(s, t, w) { return w.vis(s, t) && (!w.can || w.can(s, t)); }
function coWayHas(t, id) { return (t.ways || []).includes(id); }
// 목록에서 사라진 선택 활동(그 회사에 CEO를 붙였다 등)은 켜 둔 것에서 지운다
function coWayClean(s, t) { if (t.ways && t.ways.length) t.ways = t.ways.filter(id => { const w = CO_WAYS.find(x => x.id === id); return !!w && w.vis(s, t); }); }
// 이번 달 하고 있는 선택 활동 (회사 경영 칸을 넣었을 때만)
function coWaysOn(s, t) { return s.army || !coOwnFs(t).length || !slotsOn(s, 'c_agency') ? [] : CO_WAYS.filter(w => coWayHas(t, w.id) && coWayCan(s, t, w)).map(w => w.id); }
function coWaySet(s, t, w, v) {
  if (v && w.id === 'rsch' && coRsMeFree(s, t).length > 1) { fireEvent(s, 'co_rs_me', {}); return ''; } // v477: 앉을 연구실 고르기
  t.ways = (t.ways || []).filter(x => x !== w.id); if (w.id === 'rsch') coRsWaySet(s, t, v); if (v) t.ways.push(w.id);
  const x = v && w.sk && !has(me(s), w.sk) ? learnMe(s, w.sk, 1) : '';
  return v ? `${josa(w.n, '을를')} 꾸준히 하기로 했다.${x}` : `${josa(w.n, '은는')} 그만하기로 했다.`;
}
function coPicks(s, t) {
  if (s.army || t.st !== 'active' || !coOwnFs(t).length) return [];
  coWayClean(s, t);
  const V = CO_WAYS.filter(w => w.vis(s, t)), n = V.filter(w => coWayHas(t, w.id)).length;
  return V.map((w, i) => {
    const can = coWayCan(s, t, w), on = coWayHas(t, w.id);
    return { wid: w.id, sw: true, on, sec: i === 0 ? `매달 꾸준히 한다 · ${CO_WAY_MAX}가지까지 (지금 ${n}가지)` : '', t: `${w.ic} ${w.n}`, tag: on ? (can ? '켜 둠' : `켜 둠 · 쉬는 중 (${w.no(s, t)})`) : '', h: w.h(s, t), btn: on ? '끄기' : '켜기', ok: on || (can && n < CO_WAY_MAX), why: !can ? w.no(s, t) : `${CO_WAY_MAX}가지까지만 켜 둘 수 있다 · 하나를 먼저 끈다`, run: s => coWaySet(s, t, w, !on) };
  });
}
// 오래 챙긴 멤버는 재계약 때 남으려 한다 (30달이면 +18%p, 갈수록 가파르게)
function coCareB(x) { return x && x.co ? 0.18 * Math.pow(Math.min(30, x.co.care || 0) / 30, 1.5) : 0; }
// 매달: 자동 활동(제작 총괄)과 선택 활동의 효과. 영업은 coSalesOn, 가르치기는 coTrainMonth가 본다
function coWaysMonth(s, t, W, ph) {
  const p = me(s);
  if (ph === 'prep') { const x = U.clamp(coBizF(s) - 0.8, 0, 1), inc = (0.2 + 1.2 * x * x) * coLocM(s); for (const g of coPhGrps(t)) if (coPrepOn(s, g)) g.ceoB = Math.min(CO_CEOB_MAX, (g.ceoB || 0) + inc); }
  if (W.includes('teach')) addStress(s, 0.8);
  if (W.includes('rsch')) addStress(s, CORS.st);
  if (W.includes('sales')) addStress(s, 1);
  if (W.includes('care')) {
    const M = coCareM(s, t), cost = 10e4 * M.length;
    if (M.length && coM(t, 'music') >= cost) { coOut(t, cost, '소속 가수 식사', 'music'); for (const x of M) { bond(s, x, 0.5 * coCeoRm(t)); if (x.co) x.co.care = Math.min(30, (x.co.care || 0) + coCeoRm(t)); } addStress(s, -1.5); } // v241: 대표실이 있으면 조금 더 (coCeoRm)
  }
  if (W.includes('scout')) { if (has(p, 'scout')) practice(s, p, 'scout', 1.5); t.sct = Math.min(6, (t.sct || 0) + 1); addStress(s, 0.8); }
  else if (t.sct > 0) t.sct--;
  if (W.includes('fan')) { const G = coPhGrps(t).filter(g => g.debuted && !g.proj); for (const g of G) loyAdd(g, 0.4 * coCeoRm(t) / Math.sqrt(G.length)); if (G.length) addStress(s, 0.8); }
}
// 내가 발굴을 다닌 만큼 (0~1): 다닌 달(여섯 달이면 다 참) × 내 스카우트 실력 곡선
function coMyEye(s, t, f) { return t.sct > 0 && !coCeo(t, f) ? Math.min(1, Math.min(1, t.sct / 6) * coHHc(lv(me(s), 'scout')) * coCeoRm(t)) : 0; }
function coMonth(s, t) { try { return logIn(coFields(t).length === 1 ? coFields(t)[0] : 'x', () => coMonth0(s, t)); } finally { CORS_MO = null; } } // v420: 이 달 처리에서 남는 기록은 회사 일 (game.js addLog의 f)
function coMonth0(s, t) {
  if (t.st !== 'active') return;
  coFix(s, t);
  for (const f of coFields(t)) dvFix(s, t, f); // v394: 본부 (lead.js)
  for (const f of coFields(t)) coTmSync(s, t, f); // v384: 팀마다 맡은 일 · 팀장
  t.lastL = t.L || {}; t.L = {};
  for (const f of coFields(t)) { const F = t.f[f]; F.lastL = F.L || {}; F.L = {}; }
  if (calM(s) === 0) {
    t.lastY = t.Y || {}; t.lastYY = calY(s) - 1; t.Y = {};
    for (const f of coFields(t)) { const F = t.f[f]; F.lastY = F.Y || {}; F.Y = {}; }
    coTaxYear(s, t);
    coTdYear(s); // v358: 내 경영 성향 (지난 세 해 기록 — 1월 평가 앞이라 바로 닿는다)
    coEvalYear(s, t); // v357: 1월 평가 (세계 회사와 같은 규칙 — 크기 · 파산)
    if (t.st !== 'active') return;
  }
  if (calM(s) === 2) coTaxPay(s, t);
  if (calM(s) === 7) coTaxMid(s, t);
  t.months++;
  // v169: CEO가 맡은 회사에는 내 회사 경영 칸이 닿지 않는다 (CEO가 경영 방향대로 한다)
  const own = coFields(t).filter(f => !coCeo(t, f)), p = me(s), n = s.army || !own.length ? 0 : slotsOn(s, 'c_agency'), nf = Math.max(1, own.length);
  // v216: 자동 활동(ph)과 선택 활동(W)
  coWayClean(s, t);
  const ph = n ? coPhase(s, t) : null, W = n ? coWaysOn(s, t) : [], tch = W.includes('teach');
  CO_PHV = ph;
  if (n) addStress(s, 1.5);
  // 사업 특기: 회사를 차리면 생긴다 (예전 세이브도 여기서 준다). 회사 경영 칸을 넣으면 는다
  if (!has(p, 'biz')) learnSkill(s, p, 'biz');
  if (n) practice(s, p, 'biz', 0.6 * n);
  // 평판은 가만두면 조금씩 잊힌다. 회사 운영을 하면 오른다 (분야가 여럿이면 나눠서). CEO는 늘 챙긴다 (경영 방향이 '회사 키우기'면 가장 힘써서)
  for (const f of coFields(t)) {
    const F = t.f[f], C = coCeo(t, f);
    // v203: 마케터가 있으면 평판이 덜 잊히고 매달 조금씩 오른다 (곡선)
    const mc = f === 'sf' ? coSfMc(s) : coMkc(s, f); // v408: 서치펌은 헤드헌터 팀의 실력
    if (F.rep > 20) F.rep -= 0.12 * (1 - 0.5 * mc);
    if (mc) F.rep = Math.min(100, F.rep + 0.3 * mc);
    if (C || n) F.rep = Math.min(100, F.rep + 0.25 * (C ? ceoBizF(s, C) * ceoW(s, C, 'grow') : coBizF(s) * (ph === 'run' || f !== 'music' ? 1 : 0.4)) * coLocM(s, !C) / (C ? 1 : Math.sqrt(nf)));
  }
  if (tch) { if (!has(p, 'edu')) addLog(s, '연습생들을 직접 가르치다 보니 가르치는 요령이 생겼다.' + learnMe(s, 'edu'), 'career'); teach(s, p, 1.2); }
  // 매달 꼭 나가는 돈은 회사마다 (v169): 연습생 비용 · 직원 월급은 그 회사, 사옥 임대료 · 방 유지비는 사옥 주인 회사
  // v241: 운영비 = 사옥 임대료 (사옥 주인 회사만 낸다 · 사옥 규모 × 입지)
  for (const f of coFields(t)) coOut(t, coOfficeF(t, f), '사옥 임대료', f);
  // 연습생 비용: 한 명마다 쌓아 두었다가 데뷔하면 그룹이 갚을 비용(g.debt)이 된다
  for (const x of coTrainees(s)) { if (milOn(s, x.id, x)) continue; /* v461 */ const c = coTrCost(t, x.co.f); coOut(t, c, '연습생 비용', x.co.f); x.co.cost = (x.co.cost || 0) + c; }
  for (const x of coStaff(s)) { if (milOn(s, x.id, x)) continue; /* v461 */ coOut(t, x.co.sal || 0, '스태프 월급', coStaffF(t, x)); ernAdd(s, x, x.co.sal || 0); } // v259: 받은 월급을 그 사람에게 적는다
  // v195: 정기 교육 프로그램 (한 명마다 그 직원이 있는 회사 자본금에서)
  const EP = CO_EDU_PROG[coEdu(t).prog || 0];
  if (EP[1]) for (const x of coStaff(s)) coOut(t, EP[1], '스태프 교육', coStaffF(t, x));
  for (const b of coBlds(t)) coOut(t, coRoomUpB(t, b), '방 유지비', b);
  for (const f of coFields(t)) if (coRsUp(t, f)) coOut(t, coRsUp(t, f), '연구 운영비', f); // v478
  { const v = coVRun(s, t); if (v) coOut(t, v, '방송 운영비', 'vidol'); } // v496
  coCeoMonth(s, t);
  if (t.hire) hireMonth(s, t); else shPayMonth(s, t); // v487: 대표 월급
  coRsBegin(s, t); // v478: 이달 연구하는 사람을 정한다 (cors.js)
  cuCMonth(s, t); // v402
  tqCo(s, t); // v403: 월말평가 (monthly.js)
  CO_TRN = coTrLearnMap(s, t); // v387: 이달 배우는 사람 수 (업무 과중 — 아래 그룹 연습까지)
  coTrainMonth(s, t, tch);
  coStkMonth(s, t); // v371: A&R 팀이 매달 곡을 듣고 곡 창고에 나눈다
  coWaysMonth(s, t, W, ph);
  coRsMonth(s, t); // v477: 연구 (cors.js)
  for (const g of t.groups.slice()) { const f = coGF(g); coWithCeo(s, t, f, () => ledGM(g, () => (g.kind === 'vt' ? coVGenMonth : coGroupMonth)(s, t, g, coSalesOn(s, t, f)))); }
  CO_TRN = null;
  // v192: 회사 논란 (드물게). 우리 회사 아이돌 · 밴드 모두의 팬 충성도가 흔들린다
  if (t.f.music && !hasQ(s, 'co_gsc') && t.groups.some(g => g.kind !== 'vt' && g.debuted && !g.proj) && U.chance(0.002)) coWithCeo(s, t, 'music', () => queueEv(s, 'co_gsc', 0, { lvl: 'co' }));
  if (t.f.mcn) coWithCeo(s, t, 'mcn', () => coMcnMonth(s, t, coSalesOn(s, t, 'mcn')));
  if (t.f.video) coWithCeo(s, t, 'video', () => coVidMonth(s, t, coSalesOn(s, t, 'video')));
  if (t.f.anime) coWithCeo(s, t, 'anime', () => coAniMonth(s, t, coSalesOn(s, t, 'anime')));
  if (t.f.sf) coWithCeo(s, t, 'sf', () => coSfMonth(s, t)); // v408 (sfco.js)
  if (calM(s) === 11) { logIn(t.f.music ? 'music' : t.f.label ? 'label' : 'x', () => coAwards(s, t)); for (const [f, fn] of [['vidol', coViYear], ['mcn', coMcnYear], ['video', coVidYear], ['anime', coAniYear]]) if (t.f[f]) logIn(f, () => fn(s, t)); rvCoYear(s, t); /* v400: 업무 평가 (review.js) */ }
  rvCoMonth(s, t); // v400: 떠나려는 직원
  const rk = coRankCheck(s, t); if (rk) { addLog(s, rk, 'good'); rtPush(s, coRankToast(rk)); }
  coAutoMonth(s, t);
  coEduAuto(s, t);
  CO_PHV = null;
  if (calM(s) === 2) shMarch(s, t); // v487: 3월 결산 · 배당 · 주가 (shares.js)
  shFundMonth(s, t); // v490: 투자 제안 · 팬 성장 기록
  if (coShortF(t) && !hasQ(s, 'co_short') && !hasQ(s, 'hire_short')) queueEv(s, t.hire ? 'hire_short' : 'co_short', 0);
  coTdMonth(s, t); // v358: 내 경영 성향 기록 (달마다)
}
// ───── 법인세 (v169) ─────
// 1월: 작년 장부로 회사마다 법인세를 정한다 (손해 본 해의 손해는 다음 해들 이익에서 뺀다). 쌓인 이익(F.re)에 작년 순이익을 더한다
function coTaxYear(s, t) {
  for (const f of coFields(t)) {
    const F = t.f[f], base = coTaxBase(F.lastY);
    F.re = (F.re || 0) + coSum(F.lastY).net;
    let tx = base;
    if (base < 0) { F.loss = (F.loss || 0) - base; tx = 0; }
    else { const use = Math.min(F.loss || 0, base); F.loss = (F.loss || 0) - use; tx = base - use; }
    F.tax = { y: calY(s) - 1, net: base, base: tx, due: coTaxOf(tx), mid: F.taxMid || 0 }; // v487: net — 결손금을 빼기 전 순이익 (3월 결산 shares.js)
    F.taxMid = 0;
  }
  shJan(s, t); // v487: 3월 결산에서 나눌 지난해 몫 (shares.js)
}
// 3월: 작년 법인세에서 8월에 미리 낸 중간예납을 뺀 나머지를 낸다 (더 냈으면 돌려받는다)
function coTaxPay(s, t) {
  const L = [];
  for (const f of coFields(t)) {
    const F = t.f[f], T = F.tax;
    if (!T || T.paid) continue;
    const pay = T.due - (T.mid || 0);
    if (pay > 0) coOut(t, pay, '법인세', f); else if (pay < 0) coIn(t, -pay, '법인세 환급', f);
    T.paid = true; F.lastTax = T.due;
    if (T.due || T.mid) L.push(`「${coFName(t, f)}」 ${T.y}년 법인세 ${fmtWon(T.due)}${T.mid ? ` (8월에 미리 낸 ${fmtWon(T.mid)}을 빼고 ${pay >= 0 ? `${fmtWon(pay)}을 냈다` : `${fmtWon(-pay)}을 돌려받았다`})` : '을 냈다'}`);
  }
  if (L.length) addLog(s, L.join('\n'), 'career');
}
// 8월: 작년 법인세의 절반을 중간예납으로 미리 낸다
function coTaxMid(s, t) {
  for (const f of coFields(t)) {
    const F = t.f[f], mid = Math.round((F.lastTax || 0) / 2 / 1e4) * 1e4;
    if (mid > 0) { coOut(t, mid, '법인세', f); F.taxMid = (F.taxMid || 0) + mid; }
  }
}
// 군 복무 중에도 회사는 돌아간다 (대표의 할 일은 못 한다)
function coArmy(s) { if (coOn(s)) { coMonth(s, coT(s)); coArmyCeoQ(s); } }
// ── v360: 군 복무와 회사 (사용자 2026-12-16: "군복무 중에 회사 운영이 가능함? 못 하게 바꿔줘. ceo한테 강제로 맡기게 하든가" — 기획-v360.md ③-2) ──
//   입대: 맡은 세계 회사의 대표는 그만둔다 (위로금 없음 — 회사는 회장에게) · 내가 세운 회사는 직접 운영하던 분야마다 CEO를 맡긴다 (그만두기가 없는 후보 · 계약 창)
//   계약 기간에 '전역할 때까지' (C.army — 전역하는 달에 위로금 없이 끝나고 다시 직접 운영한다). 1 · 2 · 3년을 고르면 전역 뒤에도 맡겨 둔다
//   후보가 없으면 그 분야 직원 가운데 사업 실력이 가장 높은 사람이 전역할 때까지 대신 맡는다 (C.act — 직원 자리 그대로 · 기본급은 그 사람이 원하는 값 — 직원 월급에 얹어 그 값까지 · 보너스 없음). 직원도 없으면 그 분야는 새 일 없이 쉬고 CEO_CD달 뒤에 다시 찾는다 (F.armyCd)
//   Codex 검수: 입대 전에 후보를 보고 뽑지 않아 생긴 대기 (F.ceoCd)는 보지 않는다 — 군 복무 CEO 창은 그 대기를 건드리지 않는다
//   군 복무 중 빚 한도를 넘으면 창 없이 '한도 넘긴 채 둔다' (co_short — 1월 평가에서 세계 회사처럼)
//   군 복무 중 CEO가 떠나면 (계약 끝 · 해임 · 세상을 떠남) 다음 달에 다시 맡긴다 (coArmyCeoQ — 달마다)
//   회사 · 그룹 · 방 창은 보기만 한다 (coArmyLock · panel_company)
function coArmyIn(s) {
  if (!coOn(s)) return '';
  const t = coT(s);
  if (t.st !== 'active') return '';
  if (t.hire) return hireEnd(s, '입대');
  coArmyCeoQ(s);
  return '';
}
//   v411: 교사로 일하는 동안에도 같은 식 (teacher.js monthly — CEO가 떠나면 다시 맡긴다. '교사로 일하는 동안' 맡긴 CEO는 학교를 떠날 때 끝난다)
function coAway(s) { return !!s.army || typeof tcOn === 'function' && tcOn(s); }
function coAwayN(s) { return s.army ? '전역할 때까지' : '교사로 일하는 동안'; }
function coArmyCeoQ(s) {
  if (!coAway(s) || !coOn(s)) return;
  const t = coT(s);
  if (t.st !== 'active' || t.hire) return;
  for (const f of coFields(t)) {
    const F = t.f[f], Ca = coCeo(t, f);
    //   대신 맡던 직원이 회사를 떠났으면 (퇴사 · 영입 · 세상을 떠남) 그 자리를 비우고 다시 맡긴다 (조언자)
    if (Ca && Ca.act) { const x = ceoP(s, Ca); if (!x || !x.co || !t.staff.includes(x.id)) { delete F.ceo; addLog(s, `「${coFName(t, f)}」${jo(coFName(t, f), '을를')} 대신 맡던 ${x ? josa(x.name, '이가') : '스태프가'} 회사를 떠났다.`, 'career', f); } }
    if (coCeo(t, f) || (F.armyCd || 0) > s.t || s.queue.some(q => q.id === 'co_army_ceo' && q.d && q.d.f === f) || (s.pending && s.pending.id === 'co_army_ceo' && s.pending.d && s.pending.d.f === f)) continue;
    queueEv(s, 'co_army_ceo', 0, { f }, true);
  }
}
// 전역할 때까지 맡을 CEO 계약 (C.end는 전역 뒤 — 전역 때 coArmyOut이 끝낸다)
function coArmyEnd(s) { return s.t + (s.army ? s.army.left : coAway(s) ? 600 : 18) + 2; }
// 후보가 없을 때: 그 분야 직원 가운데 사업 실력이 가장 높은 사람이 대신 맡는다
function coArmyAct(s, t, f) {
  const x = coStaff(s, null, f).filter(x => !milOn(s, x.id, x)).sort((a, b) => lv(b, 'biz') - lv(a, 'biz'))[0];
  if (!x) { t.f[f].armyCd = s.t + CEO_CD; addLog(s, `「${coFName(t, f)}」${jo(coFName(t, f), '은는')} 맡길 사람이 없어 ${s.army ? '군 복무 동안' : coAwayN(s)} 새 일 없이 쉰다.`, 'career', f); return; }
  const r = typeof wOn === 'function' && wOn(s) && s.w.P ? s.w.P[x.id] : null, want = ceoPay(coGrpTier(t, f), lv(x, 'biz'), f), sal = Math.max(0, Math.round((want - (x.co.sal || 0)) / 10e4) * 10e4);
  t.f[f].ceo = { id: x.id, sal, full: want, plan: 'none', yr: 0, dir: 'grow', goal: 0, end: coArmyEnd(s), since: s.t, m: 0, mood: 60, td: r && typeof wcoTdOf === 'function' ? wcoTdOf(s, r) : null, rep0: t.f[f].rep, army: 1, act: 1 };
  addLog(s, `CEO를 맡을 사람을 찾지 못해 ${CO_JOBS[x.co.job] || '스태프'} ${josa(x.name, '이가')} ${coAwayN(s)} 「${coFName(t, f)}」${jo(coFName(t, f), '을를')} 대신 맡는다. 기본급 월 ${fmtWon(want)} (스태프 월급 포함).`, 'career', f);
}
// 전역: '전역할 때까지' 맡긴 CEO는 위로금 없이 끝나고 다시 직접 운영한다 (대신 맡은 직원은 원래 자리로)
function coArmyOut(s, w) {
  if (!coOn(s) || coAway(s)) return; // v411: 전역했어도 교사면 그대로 맡겨 둔다
  w = w || '전역해서';
  const t = coT(s);
  for (const f of coFields(t)) {
    const C = coCeo(t, f);
    delete t.f[f].armyCd;
    if (!C || !C.army) continue;
    const x = ceoP(s, C), n = coFName(t, f);
    if (C.act) { delete t.f[f].ceo; addLog(s, `${w} 「${n}」${jo(n, '을를')} 다시 직접 운영한다.${x ? ` 대신 맡던 ${josa(x.name, '은는')} 원래 자리로 돌아갔다.` : ''}`, 'career', f); }
    else { coCeoGone(s, t, true, f); addLog(s, `${w} 「${n}」${jo(n, '을를')} 다시 직접 운영한다. CEO ${x ? josa(x.name, '과와') : 'CEO와'} 맺은 계약이 끝났다.`, 'career', f); }
  }
}
// 회사 · 그룹 · 방 창에서 군 복무 중 막는 버튼 (보기 · 탭 옮기기는 된다)
function coArmyLock(el) { const d = el.dataset, o = UI.overlay; return ((d.act != null || d.lact != null) && ['company', 'group', 'coroom'].includes(o)) || d.cract != null || d.crto != null || d.crin != null || d.cbk != null || d.cblv != null || d.btodo != null || d.coren != null || d.bldren != null || d.cofound != null; }

// ───── 직업 정의 ─────
// v216: 할 일을 고르던 것(운영 · 가르치기 · 영업 중 하나)을 자동 활동 하나로. 이름은 지금 시기를 따른다 (직업 배너 · 일정 칸 아래 글)
Object.defineProperty(JOB_TASKS, 'agency', { configurable: true, enumerable: true, get() {
  const s = typeof S !== 'undefined' ? S : null, t = s && s.tracks && s.tracks.agency, x = CO_PH[coPhNow(s, t)];
  return [{ id: 'run', n: x.n, ic: x.ic, eff: x.h }];
} });
CAREERS.agency = {
  n: '회사 대표', ic: '🏢', auto: true,
  autoList(s, t) { if (t.st !== 'active') return []; const x = CO_PH[coPhNow(s, t)]; return [{ ic: x.ic, n: x.n, eff: x.h, on: true }]; },
  picks(s, t) { return coPicks(s, t); },
  desc: '내 회사를 차려 운영한다. 기획사는 연습생을 뽑아 아이돌 그룹이나 밴드로, 버츄얼 아이돌 기획사는 기수로 데뷔시킨다. MCN은 활동 중인 스트리머·버튜버를 영입한다. 영상 제작사는 드라마·영화를, 애니메이션 제작사는 애니메이션을 기획해 만든다. 어느 분야든 중형이 되면 다른 분야를 더할 수 있다. 자본금은 내 돈과 따로다. 회사마다 CEO를 두면 그 회사 일은 CEO가 맡고, 나는 경영 방향을 정하고 성적을 본다. 회사 스태프(A&R · 트레이너 · 마케터 · 편집자 · 애니메이터)으로 한 회사에서 5년 넘게 일해 팀장급까지 오르고 사업 실력이 있으면, 그 회사 회장(작은 회사는 은퇴하는 창업자)이 CEO를 맡아 달라고 하기도 한다 (남의 회사라 자본금은 회장 돈이고, 나는 월급과 보너스를 받는다).',
  act: { n: '회사 경영', ic: '🏢', g: '직업 활동', eff: [['회사 평판', '↑', 1], ['사업', '↑', 1], ['스트레스', '↑', 0]] },
  panel: 'company', panelN: '🏢 회사 창 열기',
  status(s, t) { if (t.st !== 'active') return t.endNote || ''; return [t.hire ? `${t.name} CEO` : t.name, coSizesN(t), coTrFields(t).length ? `연습생 ${coTrainees(s).length}명` : '', coGrpCount(t), `${coFields(t).length > 1 ? '그룹 자본금' : '자본금'} ${fmtWon(t.money)}`, t.hire ? `월급 ${fmtWon(t.hire.sal)}` : ''].filter(Boolean).join(' · '); },
  // v170: 고용 CEO (t.hire)는 'CEO'
  short(s, t) { return `${t.name} ${t.hire ? 'CEO' : '대표'}`; },
  seg(s, t) { return `${t.name} ${t.hire ? 'CEO' : '대표'}`; },
  title(s, t) { const k = Math.max(t.rankMax || 0, t.st === 'active' ? coRank(t) : 0); return k >= 1 ? coRankName(t, k) + (t.hire ? ' CEO' : ' 대표') : null; },
  contract(s, t) { return t.st !== 'active' ? '' : t.hire ? `${t.name} (CEO 계약 · ${Math.max(0, t.hire.end - s.t)}개월 남음)` : `${t.name} (내 회사)`; },
  emp: true,
  mainSk() { return 'scout'; },
  // 대표의 할 일을 손 놓으면 분야 평판이 떨어진다 (jobIdleMonth)
  // v169: CEO가 맡은 회사는 내 경영 칸과 상관없다
  idleHit(s, t, v) { for (const f in t.f) if (!coCeo(t, f)) t.f[f].rep = Math.max(0, t.f[f].rep - v); },
  info(s, t) {
    const k = coRank(t);
    const R = [['회사', `${t.name} · ${t.founded}년 설립`], ...coFieldRows(t, s), [coFields(t).length > 1 ? '그룹 자본금' : '자본금', fmtWon(t.money)], ['그룹 등급', coRankName(t, Math.max(k, t.rankMax || 0))], ['내 실력', ['biz', 'pers', 'scout'].filter(x => has(me(s), x)).map(x => `${SKILLS[x].n} ${lvi(me(s), x)}`).join(' · ') || '-'], ['지난달', coSumText(t.lastL)]];
    if (t.hire) R.splice(1, 0, ['내 자리', `CEO · 회장 ${hireOwnerN(s, t)} · 월급 ${fmtWon(t.hire.sal)} · 계약 ${Math.max(0, t.hire.end - s.t)}개월 남음`], ['이번 목표', hireGoalText(s, t)]);
    if (coFields(t).every(f => coCeo(t, f))) R.push(['회사 경영 칸', '모든 회사를 CEO가 맡고 있어 비워 둬도 된다']);
    if (coTrFields(t).length) R.push(['연습생', `${coTrainees(s).length}명`], { h: coGrpWord(t), items: t.groups.map(coGrpLine) });
    else if (t.f.label) R.push({ h: '소속 아티스트', items: t.groups.map(coGrpLine) });
    if (t.f.mcn) R.push({ h: '크리에이터', items: coCrs(s).map(x => `${mcnCrName(x)} · 구독자 ${fmtFans(x.yt.subs)}`) });
    if (t.f.anime) R.push({ h: '애니', items: (t.aw || []).map(pj => `「${pj.title}」 ${aKindN(pj.kind)} · ${A_STAGE[pj.stage]} · ${coRelS(s, pj, A_KIND)}`).concat((t.adone || []).slice(-4).reverse().map(w => `${w.y} 「${w.title}」 ${aKindN(w.kind)} · ${w.res}`)) });
    if (t.f.video) R.push({ h: '작품', items: (t.vw || []).map(pj => `「${pj.title}」 ${vKindN(pj.kind)} · ${V_STAGE[pj.stage]} · ${coRelS(s, pj, V_KIND)}`).concat((t.vdone || []).slice(-4).reverse().map(w => `${w.y} 「${w.title}」 ${vKindN(w.kind)} · ${w.res}`)) });
    return R;
  },
  actions(s, t) { return []; },
  monthly(s, t) { coMonth(s, t); },
};

// 분야별 줄·그룹을 부르는 말: 기획사만 있으면 '그룹', 버츄얼 아이돌 기획사만 있으면 '기수', 둘 다 있으면 '그룹·기수'
function coFieldRows(t, s) { return coFields(t).map(f => [`${CO_FIELDS[f].ic} ${CO_FIELDS[f].n}`, `평판 ${Math.round(t.f[f].rep)} · ${TIER_N[t.f[f].tier]}${coCeo(t, f) && s ? ` · CEO ${ceoName(s, t, f)}` : ''}`]); }
function coGrpWord(t) { const m = !!t.f.music, v = !!t.f.vidol; return m && v ? '그룹·기수' : v ? '기수' : !m && t.f.label ? '소속 아티스트' : '그룹'; }
function coGrpCount(t) { const v = t.groups.filter(g => g.kind === 'vt').length, lb = t.groups.filter(g => g.lf).length, m = t.groups.length - v - lb; return [t.f.music ? `그룹 ${m}팀` : '', t.f.label ? `아티스트 ${lb}팀` : '', t.f.vidol ? `기수 ${v}개` : '', t.f.mcn ? `크리에이터 ${(t.crs || []).length}명` : '', t.f.video ? `작품 ${(t.vdone || []).length}편${(t.vw || []).length ? ` (만드는 중 ${t.vw.length})` : ''}` : '', t.f.anime ? `애니 ${(t.adone || []).length}편${(t.aw || []).length ? ` (만드는 중 ${t.aw.length})` : ''}` : '', t.f.sf ? `의뢰 ${sfQs(S, SFK).length}건` : ''].filter(Boolean).join(' · '); }
function coGrpLine(g) { return `「${g.name}」 (${coGrpKN(g)}) · ${g.debuted ? `${g.kind === 'vt' ? '구독자' : '팬'} ${fmtFans(coGFans(g))}` : '데뷔 준비 중'}`; }

// ───── 회사 창 (메인 화면 회사 박스의 회사 배너) ─────
// UI 개편 시안: 회사(분야)마다 창이 따로다 (UI.coF). 아이돌 기획사 창에는 아이돌만, 버츄얼 아이돌 기획사 창에는 버튜버만 보인다
// 자본금 · 회사 등급 · 연습실 장비는 그룹이 같이 쓴다. 직원은 그 회사에 맞는 자리만 보인다 (일은 그룹 전체를 맡는다)
const CO_TYPE_N = { music: '아이돌 · 밴드 기획사', vidol: '버츄얼 아이돌 기획사', mcn: 'MCN (스트리머 · 버튜버)', video: '영상 제작사 (드라마 · 영화)', anime: '애니메이션 제작사', label: '레이블 (인디 밴드 · 싱어송라이터)', sf: '서치펌' };
function coMainF(t) { return t.main && t.f[t.main] ? t.main : coFields(t)[0]; }
function coCurF(t) { return UI.coF && t.f[UI.coF] ? UI.coF : coMainF(t); }
function coTabs(t, f) {
  const tr = coTrFields(t).includes(f);
  // v169: CEO 탭은 회사마다. CEO가 있으면 자동 탭은 없다 (CEO가 직접 한다)
  return [['home', '🏢 회사'], ['fin', '💰 재정']].concat(f === coMainF(t) && !t.hire ? [['sh', '📈 주주']] : [], [['ceo', t.hire ? '📋 내 계약' : '👔 CEO']], tr ? [['tr', '🌱 연습생'], ['grp', f === 'music' ? '🎤 그룹' : '🎙️ 기수']] : [], f === 'mcn' ? [['cr', '📡 크리에이터']] : [], f === 'video' ? [['vw', '🎬 작품']] : [], f === 'anime' ? [['aw', '🎨 애니']] : [], f === 'label' ? [['grp', '🎸 아티스트']] : [], f === 'sf' ? [['sf', '🔎 의뢰']] : [], [['room', '🏢 사옥'], ['staff', '🧑‍💼 스태프']], coRsKs(f).length ? [['res', '🔬 연구']] : [], dvOpen(t, f) ? [['dv', '🏛️ 본부']] : [], !coIsGrp(t) && !t.hire ? [['edu', '📚 스태프 교육']] : [], !coCeo(t, f) && (tr || f === 'video' || f === 'anime' || f === 'mcn') ? [['auto', '🔁 자동']] : []);
}
function panel_company() {
  const s = S;
  if (!coOn(s)) return '<div class="empty">운영 중인 회사가 없다.</div>';
  const t = coT(s); coFix(s, t); coAutoPrune(s);
  const f = coCurF(t), main = f === coMainF(t);
  const CO_TABS = coTabs(t, f), tab = CO_TABS.some(x => x[0] === UI.coTab) ? UI.coTab : 'home';
  const GS = t.groups.filter(g => coGF(g) === f);
  const cnt = { tr: coTrainees(s, null, f).length, grp: GS.length, cr: f === 'mcn' ? t.crs.length : 0, vw: f === 'video' ? t.vw.length : 0, aw: f === 'anime' ? t.aw.length : 0, sf: f === 'sf' ? sfQs(s, SFK).length : 0, staff: coStaffOfF(s, f).length, auto: coAutoNF(t, f) };
  let h = `${coIsGrp(t) ? `<button class="btn sm ghost back-btn" data-panel="group">← ${U.esc(coGrpName(t))}</button>` : ''}<h2>${CO_FIELDS[f].ic} ${U.esc(coFName(t, f))} <span class="muted" style="font-size:var(--fs-3)">${TIER_N[t.f[f].tier]} ${CO_TYPE_N[f]}</span>${t.hire ? '' : ` <button type="button" class="btn sm ghost ren-btn" data-coren="${f}">✏️ 이름 바꾸기</button>`}${main ? '' : ` <span class="muted" style="font-size:var(--fs-3)">모회사 「${U.esc(t.name)}」</span>`}</h2><div class="ap-row pf-tabs">${CO_TABS.map(([k, n]) => `<button class="ap-tab ${tab === k ? 'on' : ''}" data-cotab="${k}">${n}${cnt[k] ? ` <span class="ap-n">${cnt[k]}</span>` : ''}${k === 'grp' && tab !== 'grp' && GS.some(g => g.cbRd === 1 && coCbManual(s, t, g)) || k === 'res' && tab !== 'res' && coRsDot(s, t, f) ? '<i class="rdot in"></i>' : ''}</button>`).join('')}</div>`;
  const body = () => {
    if (tab === 'tr') return coTabTr(s, t, f);
    if (tab === 'grp') return coTabGrp(s, t, f);
    if (tab === 'cr') return coTabCr(s, t);
    if (tab === 'vw') return coTabVw(s, t);
    if (tab === 'aw') return coTabAw(s, t);
    if (tab === 'sf') return coTabSf(s, t); // v408
    if (tab === 'staff') return coTabStaff(s, t, f);
    if (tab === 'dv') return dvTab(s, t, f);
    if (tab === 'res') return coTabRs(s, t, f); // v477
    if (tab === 'edu') return coTabEdu(s, t);
    if (tab === 'fin') return coTabFin(s, t, f);
    if (tab === 'sh') return coTabSh(s, t); // v487 (shares.js)
    if (tab === 'room') return coTabRoom(s, t, f);
    if (tab === 'auto') return coTabAuto(s, t, f);
    if (tab === 'ceo') return coTabCeo(s, t, f);
    return coTabHome(s, t, f);
  };
  //   v360: 군 복무 중에는 모든 탭을 보기만 (coArmyLock이 버튼도 막는다)
  if (s.army) { const a0 = actRow; actRow = a => a0(coRO(a, '군 복무 중')); try { return h + body(); } finally { actRow = a0; } }
  // CEO가 맡은 회사 (v169): 회사 · 재정 · CEO 탭 말고는 보기만 한다 (일은 CEO가 한다)
  const C = coCoRO(t, f, tab);
  if (!C) return h + body();
  const nm = (ceoP(s, C) || {}).name || 'CEO', a0 = actRow;
  actRow = a => a0(coCeoRO(a, nm));
  try { return h + `<p class="hint">이 회사 일은 CEO ${josa(nm, '이가')} 맡고 있다. 경영 방향은 👔 CEO 탭에서 정한다.</p>` + body(); } finally { actRow = a0; }
}
// 직원교육 탭(v195)은 그룹 일이라 CEO가 있어도 내가 한다
function coCoRO(t, f, tab) { return ['home', 'fin', 'sh', 'ceo', 'edu'].includes(tab) ? null : coCeo(t, f); }
// ───── 그룹 창 (v187) ─────
// 자회사가 생기면 메인 화면 박스가 '그룹'이 되고, 누르면 이 창: 그룹 이름 · 등급 · 소속 회사 · 그룹 전체 자본금 · 출자 · 배당 · 자회사 세우기
// 회사 창에서는 이것들을 뺐다 (겹치지 않게). 회사 배너를 누르면 그 회사 창, 회사 창 위 '← 그룹'으로 돌아온다
function coIsGrp(t) { return !!t && !t.hire && coFields(t).length > 1; }
// 회사 탭 '시설' 줄 (v189 · v358): 연습실 정원
//   v358: 줄 이름 '시설' · 사옥 이름 · 같이 쓰는 회사는 빼고 연습실 자리만 (사용자: "차라리 '시설'로 바꾸고 본사 사옥은 빼고 연습실 13/14만 남기든지 해" — 사옥 이름 · 같이 씀은 사옥 탭에)
function coBldRow(s, t, f) {
  const rt = coRoomTxt(s, t, coBld(t, f));
  return rt ? ['시설', rt] : null;
}
// 사옥 독립 (v189): 자회사가 본사 사옥에서 나와 건물을 따로 얻는다 (입지는 그룹과 같다). 돈은 자회사 자본금에서
// v198: '사옥 옮기기' — 새 사옥 얻기(독립) · 다른 자회사 사옥에 들어가기 · 본사로 돌아가기. 사옥 주인 회사는 같이 쓰는 회사가 있으면 못 나간다
// v241: 새 사옥은 사옥 고르기 표에서 규모를 고른다 (보증금 + 이사비). 로비와 처음 방 1칸이 있고, 지금 그 회사 사람이 다 들어가게 연습실 · 사무실을 넓히거나 더 들인 값도 같이 낸다
//   사람이 다 안 들어가는 작은 사옥은 못 고른다. 있는 사옥으로 들어갈 때는 이사비(회사 규모만큼)만 내고, 그 사옥 빈자리에 사람이 다 들어가야 한다
//   사옥 주인이 나가면 그 사옥은 내놓는다: 낸 보증금과 방 값의 30%를 돌려받는다 (사옥 이름은 없어진다)
const CO_MOVE_IN = 0.2;
// 이사비: 새 사옥 보증금의 10% (적어도 500만 원)
function coBldMoveFee(dep) { return Math.max(500e4, Math.round(dep * 0.1 / 1e6) * 1e6); }
// 있는 사옥으로 들어갈 때 이사비
function coMoveCost(t, f, b) { return Math.round(CO_MOVE_COST[coTier(t, f)] * CO_MOVE_IN / 1e6) * 1e6; }
// 그 회사(f) 사람 · 그룹
function coUnitsOfF(s, t, f) { return coBldUnits(s, t, coBld(t, f)).filter(u => coUnitF(t, u) === f); }
// 그 회사 사람이 사옥 b의 빈자리에 다 들어가나: 못 들어가는 사람 수
function coMoveFitN(s, t, f, b) {
  const B = coBldB(t, b); if (!B) return 0;
  const occ = coBldOcc(s, t, b), rooms = B.rooms.map(R => Object.assign({}, R)); let bad = 0; // v366: 사본 방으로 (팀 없는 처음 사무실을 쓰는 것까지 미리 본다)
  for (const u of coUnitsOfF(s, t, f).sort((a, c) => coUnitRank(c) - coUnitRank(a) || coUnitN(s, c) - coUnitN(s, a))) { const R = coSeatPickIn(s, u, rooms, occ); if (R) { coSeatTake(u, R); occ[R.id] = (occ[R.id] || 0) + coUnitN(s, u); } else bad += coUnitN(s, u); }
  return bad;
}
function coMoveWhy(s, t, f, b) {
  const m = coMainF(t), cur = coBld(t, f);
  if (f === m) return '모회사는 본사 사옥에 있다';
  if (b == null ? cur === f : b === cur) return b == null ? '이미 사옥이 따로 있다' : '지금 있는 사옥이다';
  if (cur === f) { const g = coBldFs(t, f).filter(x => x !== f); if (g.length) return `${josa(g.map(x => `「${coFName(t, x)}」`).join(' · '), '이가')} 이 사옥을 같이 쓰고 있다`; }
  if (b == null) return '';
  const c = coMoveCost(t, f, b); if (coM(t, f) < c) return `「${coFName(t, f)}」 자본금이 모자라다 (${fmtWon(c)} 필요)`;
  const n = coMoveFitN(s, t, f, b); if (n) return `${coBldN(t, b)}에 자리가 모자라다 (${n}명이 들어갈 방이 없다)`;
  return '';
}
function coOwnWhy(s, t, f) { return coMoveWhy(s, t, f, null); }
// 새 사옥의 처음 모습: 로비 + 처음 방에서 시작해 지금 그 회사 사람이 다 들어가게 짠다. { rooms, seat, fl: 필요한 층수, cost: 처음 방 말고 더 드는 방 값 }
function coOwnPlan(s, t, f) {
  //   v384: 팀이 둘 이상인 직업은 사무실도 팀마다 따로 (from = 예전 사무실 — 팀장 · 맡은 일이 그대로 따라간다: coMoveDo)
  const TR = []; for (const job of CO_TEAM_ORD) { const T = coTms(s, t, f, job).filter(y => y.R && y.L.length); if (T.length > 1) for (const y of T) TR.push({ k: 'office', w: coSizeW(y.L.length), team: job, tf: f, from: y.rid }); }
  const P = coBldPlan(s, coUnitsOfF(s, t, f), [{ k: 'lobby', w: 1 }, { k: coBldFirstK(f), w: 1, tbd: coBldFirstK(f) === 'office' ? 1 : 0 }].concat(TR));
  P.fl = coBldLayout(P.rooms);
  for (const [i, R] of P.rooms.entries()) R.paid = coRoomVal(R.k, R.w, 1) - (i === 1 ? coRoomVal(R.k, 1, 1) : 0);
  P.cost = P.rooms.reduce((a, R) => a + R.paid, 0);
  return P;
}
// 새 사옥 얻기 선택지 (사옥 고르기 표와 같은 규모): { fl, n, cells, loc, dep, fee, rooms: 더 드는 방 값, cost, rent, ok, why }
function coOwnOpts(s, t, f) {
  const rid = coLocRid(t), P = coOwnPlan(s, t, f), base = coMoveWhy(s, t, f, null);
  return CO_BLD_SIZES.map(z => {
    const dep = coBldDepOf(z.fl, rid), fee = coBldMoveFee(dep), cost = dep + fee + P.cost;
    const why = base || (z.fl < P.fl ? '지금 이 회사 사람이 다 들어가지 않는다' : coM(t, f) < cost ? `「${coFName(t, f)}」 자본금이 모자라다 (${fmtWon(cost)} 필요)` : '');
    return { fl: z.fl, n: z.n, cells: z.fl * CO_BLD_W, loc: rid, dep, fee, rooms: P.cost, cost, rent: coBldRentOf(z.fl, rid, f), ok: !why, why };
  });
}
// b: 옮겨 갈 사옥 (null이면 새 사옥을 얻는다 — fl층)
function coMoveDo(s, t, f, b, fl) {
  const F = t.f[f], m = coMainF(t), old = coBld(t, f), oldN = coBldN(t, old), n = coFName(t, f), L = coUnitsOfF(s, t, f);
  let o = null, P = null, c = 0, back = 0;
  if (b == null) { o = coOwnOpts(s, t, f).find(x => x.fl === fl); if (!o || !o.ok) return ''; P = coOwnPlan(s, t, f); c = o.cost; coOut(t, o.dep, '사옥 보증금', f); coOut(t, o.fee, '사옥 이사', f); coOut(t, o.rooms, '사옥 증축', f); }
  else { if (coMoveWhy(s, t, f, b)) return ''; c = coMoveCost(t, f, b); coOut(t, c, '사옥 이사', f); }
  const TM = CO_TEAM_ORD.flatMap(job => coTms(s, t, f, job).filter(y => y.R && y.H).map(y => ({ job, rid: y.rid, h: y.H }))), mv = {}; // v384: 옮기기 전의 팀 (팀장이 앉은 새 사무실이 그 팀)
  const OR = {}; { const B0 = coBldB(t, old); for (const R of (B0 && B0.rooms) || []) if (R.k === 'office') OR[R.id] = { hd: R.hd, tw1: R.tw1, dv: R.dv }; for (const R of (B0 && B0.rooms) || []) if (R.k === 'office' && R.tf === f) { delete R.hd; delete R.tw1; delete R.dv; } } coRsLeave(s, t, f); /* v477 */ // v384: 두고 가는 사무실에는 팀장 · 나눠 받은 표시를 남기지 않는다
  if (old === f) {
    //   v367: 보증금 (손익에서 뺀다 — CO_CAP_IO)과 방 처분 (허물기와 같이 수입)을 나눠 적는다 (켄고 검수)
    if (F.bld) { const dep = F.bld.dep || 0, rz = F.bld.rooms.reduce((a, R) => a + coRazeBack(R), 0); back = dep + rz; coIn(t, dep, '사옥 보증금 돌려받음', f); coIn(t, rz, '방 처분', f); }
    delete F.own; delete F.bld; delete F.rooms; if (t.bldN) delete t.bldN[f];
  }
  delete F.in;
  for (const u of L) coSeatSet(u, null);
  if (b == null) {
    F.own = 1; F.bld = { fl, dep: o.dep, rooms: P.rooms.map(R => coRoomCopy(R, { lv: 1 })) }; for (const [u, R] of P.seat) coSeatSet(u, R.id);
    //   v384: 팀마다 옮긴 사무실은 팀장 · 맡은 일 · 만드는 작품도 새 방 번호로
    for (const R of P.rooms) if (R.from) { mv[R.from] = R.id; const X = F.bld.rooms.find(x => x.id === R.id), q = OR[R.from]; if (X && q) { if (q.hd) X.hd = q.hd; if (q.tw1) X.tw1 = 1; if (q.dv) X.dv = q.dv; } } // v394: 본부도
  }
  else if (b !== m) F.in = b;
  coSeatFix(s, t); coRsSync(s, t); // v477
  //   켄고 검수: 사무실이 하나뿐이던 팀 · 있던 사옥으로 들어간 팀도 이어 준다 (팀장이 앉은 사무실 · 자리가 로비면 그 팀의 첫 사무실)
  for (const z of TM) if (!mv[z.rid]) { const L2 = coTmRooms(t, f, z.job), X = L2.find(R => R.id === coSeatOf(z.h)) || L2[0]; if (!X) continue; mv[z.rid] = X.id; if (!X.hd && coSeatOf(z.h) === X.id) X.hd = z.h.id; if ((OR[z.rid] || {}).tw1) X.tw1 = 1; if ((OR[z.rid] || {}).dv && !X.dv) X.dv = OR[z.rid].dv; }
  coTmMove(s, t, f, mv);
  const to = b == null ? '새 사옥' : coBldN(t, b), toJ = to + josa(to, '으로').slice(to.length), nJ = josa(`「${n}」`, '이가');
  addLog(s, `${nJ} ${oldN}에서 ${toJ} 옮겼다. (${b == null ? `보증금 ${fmtWon(o.dep)} · 이사비 ${fmtWon(o.fee)}${o.rooms ? ` · 방 ${fmtWon(o.rooms)}` : ''}` : `이사비 ${fmtWon(c)}`}${back ? ` · 예전 사옥에서 돌려받은 돈 ${fmtWon(back)}` : ''})`, 'career');
  return b == null ? `「${n}」 사옥을 따로 얻었다 (${coBldSizeN(fl)} ${fl}층). 방은 그 회사 🏢 사옥 탭에서 더 들일 수 있다.` : `${nJ} ${toJ} 옮겼다.${old === f ? ' 예전 사옥은 내놓았다.' : ''}`;
}
E({
  id: 'co_own', cat: '회사', title: (s, d) => `「${coFName(coT(s), d.f)}」 사옥 옮기기`, tag: 'career',
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); if (!t.f[d.f] || d.f === coMainF(t)) d.skip = true; },
  text: (s, d) => {
    const t = coT(s), f = d.f, cur = coBld(t, f), n = coFName(t, f), w = coBldFs(t, cur).filter(x => x !== f);
    return `${josa(`「${n}」`, '은는')} 지금 ${coBldN(t, cur)}에 있다${w.length ? ` (같이 씀: ${w.map(x => `「${coFName(t, x)}」`).join(' · ')})` : ''}. 돈은 「${n}」 자본금 ${fmtWon(coM(t, f))}에서 낸다.

• 새 사옥을 얻으면: 규모를 고른다 · 보증금과 이사비를 내고, 매달 임대료를 이 회사가 낸다 · 로비와 처음 방 1칸이 있고, 지금 사람이 다 들어가게 방을 더 들인다
• 있는 사옥으로 옮기면: 이사비 ${fmtWon(coMoveCost(t, f, coMainF(t)))} · 그 사옥의 방을 같이 쓴다 (빈자리에 사람이 다 들어가야 한다)${cur === f ? `\n• 지금 사옥은 「${n}」${josa(n, '이가').slice(-1)} 얻은 사옥이라, 나가면 내놓는다 (낸 보증금과 방 값 일부를 돌려받는다 · 사옥 이름은 없어진다)` : ''}`;
  },
  // 선택지 데이터 — 새 사옥 줄: c.bld = coOwnOpts 한 줄 · 있는 사옥 줄: c.to = 그 사옥
  ch: (s, d) => {
    const t = coT(s), f = d.f, cur = coBld(t, f), C = [];
    if (cur !== f) for (const o of coOwnOpts(s, t, f)) C.push({ bld: o, t: `🏢 새 사옥: ${o.n} · ${o.fl}층`, ok: () => o.ok, h: `${o.cells}칸 · 보증금 ${fmtWon(o.dep)} + 이사비 ${fmtWon(o.fee)}${o.rooms ? ` + 방 ${fmtWon(o.rooms)}` : ''} = ${fmtWon(o.cost)} · 매달 임대료 ${fmtWon(o.rent)}${o.ok ? '' : ` · ${o.why}`}`, f: s => coMoveDo(s, coT(s), f, null, o.fl) });
    for (const b of coBlds(t)) {
      if (b === cur) continue;
      const w = coMoveWhy(s, t, f, b), bn = coBldN(t, b), rt = coRoomTxt(s, t, b);
      C.push({ to: b, t: `${bn}${josa(bn, '으로').slice(bn.length)} 옮긴다`, ok: s => !coMoveWhy(s, coT(s), f, b), h: w || `이사비 ${fmtWon(coMoveCost(t, f, b))} · ${coBldFs(t, b).map(x => `${CO_FIELDS[x].ic} ${coFName(t, x)}`).join(' · ')}${rt ? ` · ${rt}` : ''}`, f: s => coMoveDo(s, coT(s), f, b) });
    }
    return C.concat([{ t: '그만둔다', no: 1, f: () => '' }]);
  },
});
// ───── 사옥 이사 (v241): 사옥 주인 회사가 다른 규모의 사옥으로 옮긴다 (대표실의 일 — 대표실이 없으면 로비) ─────
// 사옥 고르기와 같은 표에서 고른다. 방은 같은 자리(층 · 칸)에 그대로 옮긴다. 방이 다 안 들어가는 작은 사옥으로는 못 간다
// 돈: 새 보증금 + 이사비 − 지금 사옥에 낸 보증금 (사옥 주인 회사 자본금에서). 본사는 입지도 바꿀 수 있다 (그룹 입지 t.loc이 바뀐다). 남의 회사(고용 CEO)는 입지를 못 바꾼다
function coBldLocFree(t, b) { return b === coMainF(t) && !t.hire; }
// 선택지: 입지 rid에서 규모마다 { fl, n, cells, loc, dep, fee, back: 돌려받는 보증금, cost, rent, cur: 지금 사옥, ok, why }
function coBldMoveOpts(s, t, b, rid) {
  const B = coBldB(t, b), now = coLocRid(t), top = Math.max(1, ...B.rooms.map(R => R.fl + 1));
  return CO_BLD_SIZES.map(z => {
    const dep = coBldDepOf(z.fl, rid), fee = coBldMoveFee(dep), cost = dep + fee - (B.dep || 0), cur = z.fl === B.fl && rid === now;
    //   v367: 보증금을 돌려받아 낼 돈이 0 아래면 (작은 사옥으로) 빚이 있어도 옮긴다
    const why = cur ? '지금 사옥이다' : z.fl < top ? `${top}층에 방이 있어 다 들어가지 않는다` : cost > 0 && coM(t, b) < cost ? `자본금이 모자라다 (${fmtWon(cost)} 필요)` : '';
    return { fl: z.fl, n: z.n, cells: z.fl * CO_BLD_W, loc: rid, dep, fee, back: B.dep || 0, cost, rent: coBldRentOf(z.fl, rid, b), cur, ok: !why, why };
  });
}
function coBldMove(s, t, b, fl, rid) {
  rid = coBldLocFree(t, b) && CO_LOC[rid] ? rid : coLocRid(t);
  const o = coBldMoveOpts(s, t, b, rid).find(x => x.fl === fl); if (!o || !o.ok) return '';
  const B = coBldB(t, b), n0 = coBldN(t, b);
  if (o.back > 0) coIn(t, o.back, '사옥 보증금 돌려받음', b);
  coOut(t, o.dep, '사옥 보증금', b); coOut(t, o.fee, '사옥 이사', b);
  B.fl = fl; B.dep = o.dep;
  if (coBldLocFree(t, b)) t.loc = rid;
  return `${josa(n0, '을를')} ${REGION_BY[rid].n}의 ${o.n}(${fl}층 · ${o.cells}칸)${josa(o.n, '으로').slice(o.n.length)} 옮겼다. 방은 같은 자리에 그대로 옮겼다. (보증금 ${fmtWon(o.dep)} · 이사비 ${fmtWon(o.fee)}${o.back ? ` · 돌려받은 보증금 ${fmtWon(o.back)}` : ''})`;
}
E({
  id: 'co_bld_move', cat: '회사', tag: 'career',
  title: (s, d) => `${icKeep(coBldN(coT(s), d.b))} 이사 · 사옥 고르기`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); d.b = d.b || coMainF(t); if (!coBldB(t, d.b) || coBld(t, d.b) !== d.b) { d.skip = true; return; } if (!CO_LOC[d.loc] || !coBldLocFree(t, d.b)) d.loc = coLocRid(t); },
  text: (s, d) => {
    const t = coT(s), B = coBldB(t, d.b);
    return `${josa(coBldN(t, d.b), '은는')} 지금 ${REGION_BY[coLocRid(t)].n}의 ${coBldSizeN(B.fl)} ${B.fl}층이다 (${B.fl * CO_BLD_W}칸 · 빈 칸 ${coBldFreeN(B)}칸 · 매달 임대료 ${fmtWon(coBldRent(t, d.b))}).\n\n다른 사옥으로 옮기면 방은 같은 자리에 그대로 옮긴다. 방이 다 들어가지 않는 작은 사옥으로는 갈 수 없다. 새 보증금과 이사비를 내고, 지금 사옥에 낸 보증금은 돌려받는다.${coBldLocFree(t, d.b) ? `\n\n지금 보는 곳은 ${REGION_BY[d.loc].n} (${coLocSub(s, d.loc)}).` : ''}\n\n「${coFName(t, d.b)}」 자본금 ${fmtWon(coM(t, d.b))}`;
  },
  // 선택지 데이터 — 규모 줄: c.bld = coBldMoveOpts 한 줄 · 입지 줄: c.locTab = 입지 id
  ch: (s, d) => {
    const t = coT(s), C = coBldMoveOpts(s, t, d.b, d.loc).map(o => ({ bld: o, t: `🏢 ${o.n} · ${o.fl}층${o.cur ? ' (지금 사옥)' : ''}`, ok: () => o.ok, h: o.cur ? `${o.cells}칸 · 매달 임대료 ${fmtWon(o.rent)}` : `${o.cells}칸 · 보증금 ${fmtWon(o.dep)} + 이사비 ${fmtWon(o.fee)}${o.back ? ` − 돌려받는 보증금 ${fmtWon(o.back)}` : ''} = ${o.cost >= 0 ? fmtWon(o.cost) : `${fmtWon(-o.cost)} 돌려받는다`} · 매달 임대료 ${fmtWon(o.rent)}${o.ok ? '' : ` · ${o.why}`}`, f: s => coBldMove(s, coT(s), d.b, o.fl, d.loc) }));
    if (coBldLocFree(t, d.b)) for (const rid of CO_LOC_ORD) if (rid !== d.loc) C.push({ locTab: rid, t: `📍 ${REGION_BY[rid].n}에서 찾는다`, h: coLocSub(s, rid), f: s => { fireEvent(s, 'co_bld_move', { b: d.b, loc: rid }); return ''; } });
    return C.concat([{ t: '그만둔다', no: 1, f: () => '' }]);
  },
});
// ───── 증축 창 · 방 창 · 옮기기 창 (v241) — 2단계에서 사옥 화면으로 바뀌기 전까지 회사 창 🏢 사옥 탭이 쓴다 ─────
// 증축: 크기(d.w)를 바꿔 가며 들일 방을 고른다. d.fl · d.x가 있으면 그 칸에, 없으면 아래층 왼쪽부터 빈자리에
//   선택지 데이터 — 방 줄: c.rk = coBuildList 한 줄 { k, n, ic, w, price, up, cap, eff, ok, why } · 크기 줄: c.sizeTab = 칸 수
E({
  id: 'co_build', cat: '사옥', tag: 'career',
  title: (s, d) => `증축 · ${coBldN(coT(s), d.b)}${d.fl != null ? ` ${d.fl + 1}층` : ''}`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); d.b = d.b || coMainF(t); if (!coBldB(t, d.b)) { d.skip = true; return; } d.w = U.clamp(d.w || 1, 1, 3); },
  text: (s, d) => { const t = coT(s), B = coBldB(t, d.b); return `${d.w}칸짜리 방을 들인다. 큰 방일수록 한 칸에 들어가는 사람이 많다 (1칸 ${CO_RCAP[1]}명 · 2칸 ${CO_RCAP[2]}명 · 3칸 ${CO_RCAP[3]}명). 로비 · 대표실 · 회의실은 한 칸짜리 하나만 둔다.\n\n빈 칸 ${coBldFreeN(B)}칸 · 「${coFName(t, d.b)}」 자본금 ${fmtWon(coM(t, d.b))}`; },
  ch: (s, d) => {
    const t = coT(s), C = coBuildList(s, t, d.b, d.w, d.fl, d.x).filter(o => o.k !== 'lobby').map(o => ({ rk: o, t: `${o.ic} ${o.n}${o.w !== d.w ? ' (1칸)' : ''}`, ok: () => o.ok, h: `${fmtWon(o.price)}${o.sp ? '~' : ''} · 매달 유지비 ${fmtWon(o.up)}${o.sp ? '~' : ''}${o.eff ? ` · ${o.eff}` : ''}${o.sz ? ` · ${o.sz}` : ''}${o.ok ? '' : ` · ${o.why}`}`, f: s => { if (o.sp) { fireEvent(s, 'co_build_lv', { b: d.b, k: o.k, w: o.w, fl: d.fl, x: d.x }); return ''; } const r = coBuild(s, coT(s), d.b, o.k, o.w, d.fl, d.x, o.k === 'office' ? null : undefined); if (r && o.k === 'office') { const B = coBldB(coT(s), d.b); fireEvent(s, 'co_office_team', { b: d.b, rid: B.rooms[B.rooms.length - 1].id }); } return r; } })); // v366: 사무실은 들인 뒤 쓸 팀을 고른다 (대표 화면 증축 창과 같게 — 나중에 정하기도)
    for (const w of [1, 2, 3]) if (w !== d.w) C.push({ sizeTab: w, t: `${w}칸짜리로 본다`, f: s => { fireEvent(s, 'co_build', { b: d.b, w, fl: d.fl, x: d.x }); return ''; } });
    return C.concat([{ t: '그만둔다', no: 1, f: () => '' }]);
  },
});
// v367: 특기 연습실 등급 고르기 (회사 창 사옥 탭 증축 — 대표 화면 증축 팝업은 ui.js g2LvHTML). 마지막 줄 '그만둔다'
E({
  id: 'co_build_lv', cat: '사옥', tag: 'career',
  title: (s, d) => `증축 · ${coRK(d.k).n} ${d.w}칸`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); d.b = d.b || coMainF(t); d.w = U.clamp(d.w || 1, 1, 3); if (!coBldB(t, d.b) || !coRLv(d.k)) d.skip = true; if (d.k === 'lab' && !coRsFs(t, d.b).includes(d.f)) d.f = coRsFs(t, d.b)[0]; },
  text: (s, d) => { const t = coT(s); return `${coBldN(t, d.b)}${d.fl != null ? ` ${d.fl + 1}층` : ''} · 자본금 ${fmtWon(coM(t, d.b))}${d.k === 'lab' && coRsFs(t, d.b).length > 1 ? ` · 「${coFName(t, d.f)}」 연구실` : ''}`; },
  ch: (s, d) => coBuildLvOpts(s, coT(s), d.b, d.k, d.w, d.fl, d.x).map(o => ({ t: o.n, ok: () => o.ok, h: `${fmtWon(o.price)} · 매달 유지비 ${fmtWon(o.up)} · ${d.k === 'lab' ? `${o.lv}단계까지 연구` : `연습 ×${o.mult}`}${o.ok ? '' : ` · ${o.why}`}`, f: s => coBuild(s, coT(s), d.b, d.k, d.w, d.fl, d.x, undefined, d.k === 'lab' ? d.f : undefined, o.lv) })).concat(d.k === 'lab' ? coRsFs(coT(s), d.b).filter(f => f !== d.f).map(f => ({ t: `「${coFName(coT(s), f)}」 연구실로 짓기`, f: s => { fireEvent(s, 'co_build_lv', Object.assign({}, d, { f })); return ''; } })) : []).concat([{ t: '그만둔다', no: 1, f: () => '' }]),
});
// v366: 사무실을 쓸 팀 (회사 창 사옥 탭에서 사무실을 들인 뒤 — 대표 화면 증축 창은 ui.js g2TeamHTML). 마지막 줄 '나중에 정하기' = 팀 없는 사무실 그대로
E({
  id: 'co_office_team', cat: '사옥', tag: 'career', title: '사무실을 쓸 팀',
  cond: s => coOn(s),
  init(s, d) { const t = coT(s), R = coRoomById(t, d.b, d.rid); if (!R || R.k !== 'office' || coOfficeSetWhy(s, t, d.b, R)) d.skip = true; },
  text: (s, d) => { const t = coT(s), R = coRoomById(t, d.b, d.rid); return R ? `${coBldN(t, d.b)} ${R.fl + 1}층 · 사무실 ${R.w}칸` : ''; },
  ch: (s, d) => coOfficeTeams(s, coT(s), d.b).map(o => ({ t: o.n, h: `${coStaff(s, o.job, o.f).length}명`, f: s => { const T = coT(s), R = coRoomById(T, d.b, d.rid); return R ? coOfficeSet(s, T, d.b, R, o.job, o.f) : ''; } })).concat([{ t: '나중에 정하기', no: 1, f: () => '' }]),
});
// 방 창: 그 방에 있는 사람 · 그룹 (누르면 옮기기 창). 선택지 데이터 — c.uk = 자리 키 (coUnitByKey)
E({
  id: 'co_room', cat: '사옥', tag: 'career',
  title: (s, d) => { const t = coT(s), R = coRoomById(t, d.b, d.rid); return R ? `${coRK(R.k).ic} ${coRoomName(t, d.b, R)}` : '방'; },
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); d.b = d.b || coMainF(t); if (!coRoomById(t, d.b, d.rid)) d.skip = true; },
  text: (s, d) => { const t = coT(s), V = coRoomView(s, t, d.b, coRoomById(t, d.b, d.rid)); return `${V.w}칸${V.lvN ? ` · ${V.lvN}` : ''}${V.cap ? ` · ${V.n}/${V.cap}명` : ''} · ${V.eff}${V.up ? ` · 매달 유지비 ${fmtWon(V.up)}` : ''}\n\n다른 방으로 옮길 사람을 고른다. 그룹은 통째로만 옮긴다.`; },
  ch: (s, d) => { const t = coT(s), R = coRoomById(t, d.b, d.rid); return coRoomUnits(s, t, d.b, R).map(u => ({ uk: coUnitKey(u), t: `${coUnitName(u)} 옮기기`, h: coUnitWhat(s, u), f: s => { fireEvent(s, 'co_seat', { uk: coUnitKey(u) }); return ''; } })).concat([{ t: '닫는다', no: 1, f: () => '' }]); },
});
// 옮기기 창: 그 사람 · 그룹이 들어갈 수 있는 방들. 선택지 데이터 — c.to = coSeatTargets 한 줄 { R, name, n, cap, ok, why }
E({
  id: 'co_seat', cat: '사옥', tag: 'career',
  title: (s, d) => { const u = coUnitByKey(s, d.uk); return u ? `${coUnitName(u)} 옮기기` : '옮기기'; },
  cond: s => coOn(s),
  init(s, d) { const t = coT(s), u = coUnitByKey(s, d.uk); if (!u || !coBldB(t, coUnitB(t, u))) d.skip = true; },
  text: (s, d) => { const t = coT(s), u = coUnitByKey(s, d.uk), b = coUnitB(t, u), R = coRoomById(t, b, coSeatOf(u)); return `${coUnitName(u)} (${coUnitWhat(s, u)}) · 지금 ${R ? coRoomName(t, b, R) : '자리 없음'}\n\n어느 방으로 옮길까?`; },
  ch: (s, d) => { const t = coT(s), u = coUnitByKey(s, d.uk); return coSeatTargets(s, t, u).filter(o => coUnitKinds(u).includes(o.R.k)).map(o => ({ to: o, t: `${coRK(o.R.k).ic} ${o.name} · ${o.n}/${o.cap}명`, ok: () => o.ok, h: o.why || coRK(o.R.k).eff, f: s => coSeatMove(s, coT(s), u, o.R) })).concat([{ t: '그만둔다', no: 1, f: () => '' }]); },
});
// ───── 2단계 화면이 쓰는 보기 데이터 (v241) ─────
// 자리 하나: { key, grp: 그룹인가, n, name, what, ids: 사람 id들 (그룹은 멤버 모두 — 묶어서 보여 준다), u }
function coUnitView(s, t, u) { return { key: coUnitKey(u), grp: coIsGrpU(u), n: coUnitN(s, u), name: coUnitName(u), what: coUnitWhat(s, u), ids: coIsGrpU(u) ? coP(s, u.members).map(x => x.id) : [u.id], u }; }
// 방 하나: { id, k, name, ic, fl, x, w, lv (특기 연습실만 1~3, 그 밖엔 0), lvN, cap, n, eff, up, units: [coUnitView] }
function coRoomView(s, t, b, R, occ) {
  const D = coRK(R.k); occ = occ || coBldOcc(s, t, b);
  return { id: R.id, k: R.k, name: coRoomName(t, b, R), ic: D.ic, fl: R.fl, x: R.x, w: R.w, lv: coRLv(R.k) ? R.lv : 0, lvN: coRoomLvN(R), cap: coRoomCap(R), n: occ[R.id] || 0, eff: D.eff, up: coRoomUp1(R), units: coRoomUnits(s, t, b, R).map(u => coUnitView(s, t, u)) };
}
// 사옥 한 채: { b, name, sizeN, fl, cells, free, loc, rent, up, dep, fs: 같이 쓰는 회사, grid: [층][칸] = 방 id | null (아래층부터), rooms: [coRoomView], unseated: [자리 없는 사람 · 그룹] }
function coBldView(s, t, b) {
  const B = coBldB(t, b); if (!B) return null;
  const occ = coBldOcc(s, t, b);
  return { b, name: coBldN(t, b), sizeN: coBldSizeN(B.fl), fl: B.fl, cells: B.fl * CO_BLD_W, free: coBldFreeN(B), loc: coLocRid(t), rent: coBldRent(t, b), up: coRoomUpB(t, b), dep: B.dep || 0, fs: coBldFs(t, b),
    grid: coBldGrid(B).map(row => row.map(R => R ? R.id : null)), rooms: B.rooms.map(R => coRoomView(s, t, b, R, occ)), unseated: coBldUnseated(s, t, b).map(u => coUnitView(s, t, u)) };
}
// 방 관리 줄 (등급 올리기 · 넓히기 · 허물기): 회사 창 actRow 모양
function coRoomMgmt(s, t, b, R) {
  const A = [], D = coRK(R.k), nm = coRoomName(t, b, R);
  if (coRLv(R.k)) { const w = coUpgWhy(s, t, b, R); A.push({ emo: '⬆️', t: '등급 올리기', h: R.lv >= 3 ? `지금 '${CO_RLV_N[3]}'` : `'${CO_RLV_N[R.lv]}' → '${CO_RLV_N[R.lv + 1]}' · ${fmtWon(coUpgCost(R))} · 매달 유지비 ${fmtWon(coRoomUp1(R))} → ${fmtWon(coRoomUpOf(R.k, R.w, R.lv + 1))}`, ok: !w, why: w, btn: '올리기', run: s => coUpg(s, coT(s), b, R) }); }
  if (!D.fix) { const w = coWidenWhy(s, t, b, R); A.push({ emo: '🔨', t: '방 넓히기', h: R.w >= 3 ? '지금 3칸' : `${R.w + 1}칸 · ${coRoomSzN(R.k, R.w + 1)} · ${fmtWon(coWidenCost(R))} · 매달 유지비 ${fmtWon(coRoomUp1(R))} → ${fmtWon(coRoomUpOf(R.k, R.w + 1, R.lv))}`, ok: !w, why: w, btn: '넓히기', run: s => coWiden(s, coT(s), b, R) }); }
  if (R.k !== 'lobby') { const w = coRazeWhy(s, t, b, R); A.push({ emo: '🧱', t: '허물기', h: `돌려받는 돈 ${fmtWon(coRazeBack(R))}`, ok: !w, why: w, danger: true, btn: '허물기', confirm: `${josa(nm, '을를')} 허물까요?`, run: s => coRaze(s, coT(s), b, R) }); }
  return A;
}
// 사옥 이름 짓기 (v198): 메인 화면 사옥 상자 · 그룹 창 사옥 줄의 ✏️. 이름만 바뀐다 (회사 이름 · 다른 것은 그대로)
E({
  id: 'co_bld_name', cat: '회사', tag: 'career',
  title: (s, d) => `${icKeep(coBldN(coT(s), d.b))} 이름 짓기`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); if (!coBlds(t).includes(d.b)) d.skip = true; },
  text: (s, d) => { const t = coT(s); return `이 사옥에 있는 회사: ${coBldFs(t, d.b).map(x => `${CO_FIELDS[x].ic} ${coFName(t, x)}`).join(' · ')}\n사옥 이름만 바뀌고, 회사 이름은 그대로다. 비워 두면 원래 이름(${coBldN0(t, d.b)})으로 돌아간다.`; },
  form: (s, d) => [{ k: 'name', label: '사옥 이름', value: (coT(s).bldN || {})[d.b] || '', max: 16, ph: coBldN0(coT(s), d.b) }],
  submitT: () => '바꾸기',
  cancel: () => '', cancelT: () => '그만두기',
  submit(s, d, v) {
    const t = coT(s), o = coBldN(t, d.b), nm = String(v.name || '').trim();
    if (nm && coBlds(t).some(b => b !== d.b && coBldN(t, b) === nm)) return { err: '같은 이름의 사옥이 있어요' };
    t.bldN = t.bldN || {};
    if (nm) t.bldN[d.b] = nm; else delete t.bldN[d.b];
    const nn = coBldN(t, d.b);
    return { log: nn === o ? '사옥 이름을 그대로 두었다.' : nm ? `${o} 이름을 「${nn}」${josa(nn, '으로').slice(nn.length)} 지었다.` : `사옥 이름을 원래대로(${nn}) 돌렸다.` };
  },
});
let PG_RO = 0;
function panel_group() {
  const s = S;
  if (s && s.army && !PG_RO) { const a0 = actRow; actRow = a => a0(coRO(a, '군 복무 중')); PG_RO = 1; try { return panel_group(); } finally { actRow = a0; PG_RO = 0; } } // v360: 군 복무 중에는 보기만
  if (!coOn(s)) return '<div class="empty">운영 중인 회사가 없다.</div>';
  const t = coT(s); coFix(s, t);
  if (!coIsGrp(t)) { UI.overlay = 'company'; return panel_company(); }
  const m = coMainF(t), fs = [m].concat(coFields(t).filter(f => f !== m)), subs = fs.slice(1), rk = Math.max(coRank(t), t.rankMax || 0);
  const net = coSum(t.lastL).net, lb = coLocB(s, t); // v487: 넣은 돈 · 배당 · 보증금은 순수익이 아니다
  // v195: 탭 둘 — 그룹 · 정기 직원교육
  const GT = [['home', '🏛️ 그룹'], ['edu', '📚 스태프 교육']], gt = GT.some(x => x[0] === UI.grpTab) ? UI.grpTab : 'home';
  let h = `<h2>🏛️ ${U.esc(coGrpName(t))} <span class="muted" style="font-size:var(--fs-3)">${coRankName(t, rk)} · 회사 ${fs.length}곳</span></h2><div class="ap-row pf-tabs">${GT.map(([k, n]) => `<button class="ap-tab ${gt === k ? 'on' : ''}" data-grptab="${k}">${n}</button>`).join('')}</div>`;
  if (gt === 'edu') return h + coTabEdu(s, t);
  h += infoTable([['그룹 등급', coRankName(t, rk)], ['그룹 전체 자본금', fmtWon(t.money)], ['지난달 그룹 순수익', `${net >= 0 ? '+' : '-'}${fmtWon(Math.abs(net))}`], ['모회사', `「${t.name}」`], ['입지', `${REGION_BY[coLocR(s, t)].n}${lb > 1 ? ` · 회사 일 +${Math.round((lb - 1) * 100)}%` : ''} · 집에서 ${coDistTxt(coDist(s, t))}`]]);
  // v205: 제목마다 접고 펼친다 (트리 뷰). 처음에는 소속 회사만 펼쳐 둔다
  h += treeSec('grp:cos', '🏢 소속 회사', `${fs.length}곳 · 누르면 그 회사 창`, `<div class="grp-cos">${fs.map(f => coBannerHTML(s, t, f, false, true)).join('')}</div>`, true);
  // v189: 사옥마다 든 회사 · 연습실 정원 (v198: ✏️ 사옥 이름 짓기), 자회사마다 사옥 옮기기 (새 사옥 얻기 · 다른 사옥으로 · 본사로)
  const blds = coBlds(t), full = blds.filter(b => { const cap = coBldCap(t, b); return cap && coBldPpl(s, t, b).length >= cap; }).length;
  h += treeSec('grp:bld', '🏠 사옥', `${blds.length}곳${full ? ` · 연습실 꽉 참 ${full}곳` : ''}`, blds.map(b => { const cap = coBldCap(t, b), n = cap ? coBldPpl(s, t, b).length : 0; return actRow({ emo: '🏢', t: coBldN(t, b), tag: cap && n >= cap ? '연습실 꽉 참' : '', h: `${coBldFs(t, b).map(x => `${CO_FIELDS[x].ic} ${coFName(t, x)}`).join(' · ')}${cap ? ` · ${coRoomTxt(s, t, b)}` : ''}`, ok: true, btn: '✏️ 이름', run: s => { fireEvent(s, 'co_bld_name', { b }); return ''; } }); }).join(''));
  h += treeSec('grp:move', '🚚 사옥 옮기기', '새 사옥을 얻거나 다른 사옥으로', subs.map(x => { const cur = coBld(t, x); return actRow({ emo: CO_FIELDS[x].ic, t: `「${coFName(t, x)}」`, h: `지금 ${coBldN(t, cur)}${cur === x ? ' (이 회사가 얻은 사옥)' : ''} · 새 사옥은 규모를 골라 얻는다 (보증금 ${fmtWon(coBldDepOf(CO_BLD_SIZES[0].fl, coLocRid(t)))}부터) · 있는 사옥으로 이사비 ${fmtWon(coMoveCost(t, x, m))}`, ok: true, btn: '옮기기', run: s => { fireEvent(s, 'co_own', { f: x }); return ''; } }); }).join(''));
  h += treeSec('grp:xfer', '💸 출자 · 배당', `모회사 자본금 ${fmtWon(coM(t, m))}`, `<p class="hint">출자: 모회사(${U.esc(t.name)}) → 자회사<br>배당: 자회사 → 모회사(${U.esc(t.name)})</p>` + subs.map(x => actRow({ emo: CO_FIELDS[x].ic, t: `「${coFName(t, x)}」`, h: `자본금 ${fmtWon(coM(t, x))} · 배당할 수 있는 돈 ${fmtWon(coDivMax(t, x))} · 모회사 자본금 ${fmtWon(coM(t, m))}`, opts: [
    { btn: '출자', on: true, ok: coM(t, m) > 0, run: s => { fireEvent(s, 'co_xfer', { dir: 'inv', f: x }); return ''; } },
    { btn: '배당', on: true, ok: coDivMax(t, x) > 0, run: s => { fireEvent(s, 'co_xfer', { dir: 'div', f: x }); return ''; } }] })).join(''));
  if (coSubLeft(t).length) h += treeSec('grp:new', '🏗️ 자회사 세우기', `${coSubLeft(t).length}가지 더 세울 수 있다`, coNewBannerHTML(true, coSubWhy(s, t)));
  return h;
}
// ───── 정기 직원교육 (v195) ─────
// 그룹 창의 '📚 직원교육' 탭 (자회사가 없으면 회사 창의 탭). 그룹 모든 회사의 직원을 같이 가르친다. 비용은 그 직원이 있는 회사 자본금에서
// 정기 교육 프로그램 [이름, 한 명당 월 비용, 달마다 느는 배수] · 사내 워크숍(모두 · 3개월) · 전문 세미나(한 직무 · 6개월) · 해외 연수(한 명 · 1년 · 성장 가능성도 조금 넓어진다) · 멘토링(같은 일을 하는 선배가 가르친다 · 6개월)
const CO_EDU_PROG = [['안 함', 0, 1], ['기본', 50e4, 1.5], ['집중', 150e4, 2.2]];
const CO_EDU = { ws: { cd: 3, per: 300e4, base: 20 }, sem: { cd: 6, per: 1000e4, base: 45 }, abr: { cd: 12, per: 5000e4, base: 80, pot: [3, 6] }, men: { cd: 6, base: 30 } };
function coEdu(t) { return t.edu = t.edu || { prog: 0 }; }
function coEduCdWhy(s, t, k) { const n = coEdu(t)[k] || 0; return n > s.t ? `${n - s.t}개월 뒤에 다시 할 수 있다` : ''; }
// 회사마다 낼 돈: 모자란 회사가 있으면 그 이유
function coEduPayWhy(t, L, per) { const N = {}; for (const x of L) { const f = coStaffF(t, x); N[f] = (N[f] || 0) + per; } const f = Object.keys(N).find(f => coM(t, f) < N[f]); return f ? `「${coFName(t, f)}」 자본금이 모자라다 (${fmtWon(N[f])} 필요)` : ''; }
function coEduPay(t, L, per) { for (const x of L) coOut(t, per, '스태프 교육', coStaffF(t, x)); }
// 직무마다 묶은 직원 [이름, 사람들]
function coEduJobs(s) { return ['trainer', 'tmgr', 'cast', 'mkt', 'anr', 'pd', 'prod', 'edit', 'live'].map(j => [j, CO_JOBS[j], coStaff(s, j)]).filter(g => g[2].length); }
// 교육 결과: 레벨이 오른 사람 · 이미 다 큰 사람
function coEduRes(s, head, L, fn) {
  const up = [], full = [];
  for (const x of L) {
    const ks = coStKs(x), b = ks.map(k => lvi(x, k));
    fn(x);
    const ch = ks.map((k, i) => lvi(x, k) > b[i] ? `${SKILLS[k].n} ${b[i]}→${lvi(x, k)}` : '').filter(Boolean);
    if (ch.length) up.push(`${x.name} ${ch.join(' · ')}`); else if (ks.every(k => x.sk[k].pot - x.sk[k].lv < 0.5)) full.push(x.name);
  }
  return [head, up.length ? `오른 사람: ${up.join(', ')}` : full.length < L.length ? '레벨이 오른 사람은 아직 없지만 다들 조금씩 늘었다.' : '', full.length ? `${full.join(', ')}: 이미 다 커서 더 늘지 않았다.` : ''].filter(Boolean).join('\n');
}
// 멘토링: 같은 일을 하는 직원 중 그 특기를 5 넘게 더 잘하는 사람이 있으면 가르친다. [[후배, 특기, 선배]]
function coMentorPairs(s) {
  const L = coStaff(s), P = [];
  for (const x of L) for (const k of coStKs(x)) { const m = L.filter(y => y !== x && y.co.job === x.co.job && lv(y, k) >= lv(x, k) + 5).sort((a, b) => lv(b, k) - lv(a, k))[0]; if (m) P.push([x, k, m]); }
  return P;
}
function coMentorRun(s, t) {
  const P = coMentorPairs(s), J = [...new Set(P.map(p => p[0]))], M = [...new Set(P.map(p => p[2]))];
  coEdu(t).men = s.t + CO_EDU.men.cd;
  const r = coEduRes(s, `멘토링을 했다. 가르친 사람: ${M.map(x => `${coStJobN(x)} ${x.name}`).join(', ')}`, J, x => { for (const [y, k, m] of P) if (y === x) practice(s, x, k, CO_EDU.men.base * Math.min(1, (lv(m, k) - lv(x, k)) / 20)); });
  for (const m of M) teach(s, m, 2);
  return r;
}
// v198: 워크숍 · 세미나 · 연수 · 멘토링을 하는 함수 (버튼 · 창 · 🔁 자동이 같이 쓴다)
function coEduWs(s, t) { const W = CO_EDU.ws, L = coStaff(s); coEduPay(t, L, W.per); coEdu(t).ws = s.t + W.cd; return coEduRes(s, `사내 워크숍을 열었다. 스태프 ${L.length}명 · ${fmtWon(W.per * L.length)}.`, L, x => coStTrain(s, x, W.base)); }
function coEduSem(s, t, j) { const L = coStaff(s, j), n = CO_JOBS[j]; coEduPay(t, L, CO_EDU.sem.per); coEdu(t).sem = s.t + CO_EDU.sem.cd; return coEduRes(s, `${n} ${L.length}명을 전문 세미나에 보냈다 (${fmtWon(L.length * CO_EDU.sem.per)}).`, L, x => coStTrain(s, x, CO_EDU.sem.base)); }
function coEduAbr(s, t, x) {
  const f = coStaffF(t, x); coOut(t, CO_EDU.abr.per, '스태프 교육', f); coEdu(t).abr = s.t + CO_EDU.abr.cd;
  for (const k of coStKs(x)) { const sk = x.sk[k]; sk.pot = Math.min(100, Math.max(sk.pot, sk.lv) + U.int(...CO_EDU.abr.pot)); }
  return coEduRes(s, `${coStJobN(x)} ${josa(x.name, '을를')} 해외 연수에 보냈다 (${fmtWon(CO_EDU.abr.per)}).`, [x], x => coStTrain(s, x, CO_EDU.abr.base));
}
// 🔁 자동 (v198): 3 · 6 · 12개월마다 하는 교육은 켜 두면 할 수 있게 될 때 저절로 한다
//   돈은 그 직원이 있는 회사마다 비용 + 꼭 나가는 돈 6개월치(CO_AUTO_RES)가 있을 때만. 세미나는 더 클 여지가 가장 많은 직무, 연수는 더 클 여지가 가장 많은 사람
function coEduAutoOn(t) { const E0 = coEdu(t); return E0.auto = E0.auto || {}; }
function coEduSw(t, k) { const A = coEduAutoOn(t), on = !!A[k]; return { btn: on ? '🔁 자동 켜짐' : '🔁 자동', on, ok: true, run: () => { A[k] = !on; return ''; } }; }
function coEduResOK(s, t, L, per) { const N = {}; for (const x of L) { const f = coStaffF(t, x); N[f] = (N[f] || 0) + per; } return Object.keys(N).every(f => coM(t, f) >= N[f] + coFixed(s, t, f) * CO_AUTO_RES); }
function coStRoom(x) { return coStKs(x).reduce((a, k) => a + Math.max(0, x.sk[k].pot - x.sk[k].lv), 0); }
function coEduAuto(s, t) {
  if (t.hire) return;
  const A = coEduAutoOn(t), L = coStaff(s);
  if (!L.length) return;
  const go = r => { if (r) addRes(s, '🔁 ' + r); };
  if (A.ws && !coEduCdWhy(s, t, 'ws') && coEduResOK(s, t, L, CO_EDU.ws.per)) go(coEduWs(s, t));
  if (A.sem && !coEduCdWhy(s, t, 'sem')) { const J = coEduJobs(s).filter(g => coEduResOK(s, t, g[2], CO_EDU.sem.per)).sort((a, b) => b[2].reduce((n, x) => n + coStRoom(x), 0) - a[2].reduce((n, x) => n + coStRoom(x), 0))[0]; if (J) go(coEduSem(s, t, J[0])); }
  if (A.abr && !coEduCdWhy(s, t, 'abr')) { const x = coStaff(s).filter(x => coEduResOK(s, t, [x], CO_EDU.abr.per)).sort((a, b) => coStRoom(b) - coStRoom(a))[0]; if (x) go(coEduAbr(s, t, x)); }
  if (A.men && !coEduCdWhy(s, t, 'men') && coMentorPairs(s).length) go(coMentorRun(s, t));
}
function coTabEdu(s, t) {
  const E0 = coEdu(t), L = coStaff(s), n = L.length, grp = coIsGrp(t), none = n ? '' : '스태프가 없다', p = E0.prog || 0;
  let h = `<p class="hint">스태프는 일하면서 조금씩 는다. 별은 잠재력이다. 교육을 하면 더 빨리 큰다.${grp ? ' 그룹 모든 회사의 스태프를 같이 가르치고, 비용은 그 스태프가 있는 회사 자본금에서 나간다.' : ''}</p>`;
  const A = [];
  A.push({ emo: '📅', t: '정기 교육 프로그램', tag: p ? CO_EDU_PROG[p][0] : '', h: `달마다 한 명당 기본 ${fmtWon(CO_EDU_PROG[1][1])} · 집중 ${fmtWon(CO_EDU_PROG[2][1])}${n && p ? ` · 지금 스태프 ${n}명 월 ${fmtWon(n * CO_EDU_PROG[p][1])}` : ''} · 기본은 더 빨리, 집중은 훨씬 빨리 는다`, opts: CO_EDU_PROG.map((P, i) => ({ btn: P[0], on: p === i, ok: true, run: s => { if ((coEdu(coT(s)).prog || 0) === i) return ''; coEdu(coT(s)).prog = i; delete coEdu(coT(s)).by; return i ? `정기 교육 프로그램을 '${P[0]}'으로 정했다. 다음 달부터 스태프 한 명당 월 ${fmtWon(P[1])}.` : '정기 교육 프로그램을 그만뒀다.'; } })) });
  // v198: 몇 개월에 한 번 하는 교육은 🔁 자동을 켤 수 있다
  const AU = coEduAutoOn(t), au = k => AU[k] ? ` · 🔁 자동: 할 수 있게 되면 저절로 (회사마다 비용 + 꼭 나가는 돈 ${CO_AUTO_RES}개월치가 있을 때)` : '';
  const W = CO_EDU.ws, ww = none || coEduCdWhy(s, t, 'ws') || coEduPayWhy(t, L, W.per);
  A.push({ emo: '🧑‍🏫', t: '사내 워크숍', price: n ? `${fmtWon(W.per * n)} (자본금)` : '', eff: '모든 스태프 · 일에 쓰는 특기 ↑', note: `3개월에 한 번 · 한 명당 ${fmtWon(W.per)}${au('ws')}`, why: ww, opts: [{ btn: '열기', on: true, ok: !ww, run: s => coEduWs(s, coT(s)) }, coEduSw(t, 'ws')] });
  const sw = none || coEduCdWhy(s, t, 'sem');
  A.push({ emo: '🎓', t: '전문 세미나', price: `한 명당 ${fmtWon(CO_EDU.sem.per)} (자본금)`, eff: '한 직무 스태프 모두 · 일에 쓰는 특기 크게 ↑', note: `6개월에 한 번 · 직무를 고른다${AU.sem ? ' · 🔁 자동이면 더 클 여지가 가장 많은 직무로' : ''}${au('sem')}`, why: sw, opts: [{ btn: '고르기', on: true, ok: !sw, run: s => { fireEvent(s, 'co_edu_sem', {}); return ''; } }, coEduSw(t, 'sem')] });
  const aw = none || coEduCdWhy(s, t, 'abr');
  A.push({ emo: '✈️', t: '해외 연수', price: `${fmtWon(CO_EDU.abr.per)} (자본금)`, eff: '한 명 · 일에 쓰는 특기 아주 크게 ↑ · 잠재력도 조금 넓어진다', note: `1년에 한 번 · 보낼 사람을 고른다${AU.abr ? ' · 🔁 자동이면 더 클 여지가 가장 많은 사람으로' : ''}${au('abr')}`, why: aw, opts: [{ btn: '고르기', on: true, ok: !aw, run: s => { fireEvent(s, 'co_edu_abr', {}); return ''; } }, coEduSw(t, 'abr')] });
  const mw = none || coEduCdWhy(s, t, 'men') || (coMentorPairs(s).length ? '' : '같은 일을 하는 스태프 중 더 잘하는 선배가 있어야 한다');
  A.push({ emo: '🤝', t: '멘토링', eff: '같은 일을 하는 스태프끼리 · 잘하는 선배가 후배를 가르친다 · 선배는 교육 ↑', note: `6개월에 한 번${AU.men ? ' · 🔁 자동: 가르칠 선배가 있으면 저절로' : ''}`, why: mw, opts: [{ btn: '하기', on: true, ok: !mw, run: s => coMentorRun(s, coT(s)) }, coEduSw(t, 'men')] });
  h += `<div class="sec-h">교육</div>` + A.map(actRow).join('');
  h += `<div class="sec-h">스태프 <span class="n">${n}명</span></div>`;
  if (!n) return h + `<div class="muted">아직 스태프가 없다. 회사 창의 스태프 탭에서 뽑는다.</div>`;
  return h + L.map(x => { const f = coStaffF(t, x); return actRow({ who: x.id, t: `${coStJobN(x)} ${x.name} (${gNn(x)} · ${pAge(s, x)}세)${grp ? ` · ${CO_FIELDS[f].ic} ${coFName(t, f)}` : ''}`, h: coStSkTxt(x), noBtn: true }); }).join('');
}
E({
  id: 'co_edu_sem', cat: '스태프 교육', title: '어느 스태프들을 세미나에 보낼까?', tag: 'career',
  cond: s => coOn(s),
  text: () => `직무마다 전문 세미나가 열린다. 고른 직무의 스태프를 모두 보낸다. 한 명당 ${fmtWon(CO_EDU.sem.per)} (그 스태프가 있는 회사 자본금에서).`,
  ch: s => coEduJobs(s).map(([j, n, L]) => { const why = coEduPayWhy(coT(s), L, CO_EDU.sem.per); return { t: `${n} ${L.length}명`, h: `${fmtWon(L.length * CO_EDU.sem.per)} · ${L.map(x => x.name).join(', ')}${why ? ` · ${why}` : ''}`, ok: s => !coEduPayWhy(coT(s), coStaff(s, j), CO_EDU.sem.per), f: s => coEduSem(s, coT(s), j) }; }).concat([{ t: '그만둔다', no: 1, f: () => '' }]),
});
E({
  id: 'co_edu_abr', cat: '스태프 교육', title: '누구를 해외 연수에 보낼까?', tag: 'career',
  cond: s => coOn(s),
  text: () => `해외의 큰 회사에서 몇 주 동안 배우고 온다. ${fmtWon(CO_EDU.abr.per)} (그 스태프가 있는 회사 자본금에서). 일에 쓰는 특기가 아주 크게 늘고, 잠재력도 조금 넓어진다.`,
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), PPL_COLS.concat([['job', '하는 일'], ['sk', '특기'], ['co', '회사']]), '보내기'); },
  ch: s => { const t = coT(s), grp = coIsGrp(t); return coStaff(s).map(x => { const f = coStaffF(t, x); return { pid: x.id, by: coByKs(s, coStKs(x)), ok: s => coM(coT(s), f) >= CO_EDU.abr.per, row: Object.assign(pplCells(s, x, null, []), { job: [coStJobN(x), coStJobN(x)], sk: [coStKs(x).reduce((a, k) => a + lv(x, k), 0), coStSkTxt(x)], co: [f, grp ? coFName(t, f) : ''] }), t: `${coStJobN(x)} ${x.name} (${gNn(x)} · ${pAge(s, x)}세)`, h: coStSkTxt(x), f: s => coEduAbr(s, coT(s), x) }; }).concat([{ t: '그만둔다', no: 1, f: () => '' }]); },
});
// 그 회사에 맞는 직원 자리 (CO_NEW_JOBS) 에 있는 사람
function coStaffOfF(s, f) { return coStaff(s, null, f); }
function coLedItems(L) { return Object.entries(L || {}).filter(([k, v]) => v && !CO_IO.includes(k)).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v > 0 ? '+' : '-'}${fmtWon(Math.abs(v))}`); }
// 돈 넣기 (주식 매입) · 대표 월급 줄 (v241: 대표실 할 일에서도 쓴다 · v487 shares.js)
function coMoneyActs(s, t) {
  return shActs(s, t);
}
function coTabHome(s, t, f) {
  f = f || coMainF(t);
  if (t.hire) return hireTabHome(s, t, f);
  const rk = Math.max(coRank(t), t.rankMax || 0), main = f === coMainF(t), subs = coFields(t).filter(x => x !== f);
  // 내 회사 소속으로 하는 내 활동 (v105): 비용은 회사가 내고, 수익은 다른 아티스트처럼 나눈다 (v488 — 모회사 창에만)
  const ownIds = Object.keys(OWN_CO_N).filter(j => ownCo(s, j) && (main || (f === 'label' && ownCoF(s, j) === 'label'))), own = ownIds.map(j => CAREERS[j].n);
  // v187: 입지 · 집에서의 거리 (v358부터 입지 괄호). 그룹이면 등급 · 자회사 · 모회사는 그룹 창에 (겹치지 않게)
  const lb = coLocB(s, t), grp = subs.length > 0 || !main;
  //   v358: 첫 줄 이름은 '규모' (사용자: "'아이돌/밴드 기획사'는 너무 길다 … 그냥 저 줄 이름은 '규모'로 바꿔") · '집에서' 줄은 입지 괄호로
  let h = infoTable([['규모', coRepLine(s, t, f)], ...coEvRow(s, t, f), ...coTdRow(s, t, f), ...(typeof schPaCoRow === 'function' ? schPaCoRow(s, t, f) : []), ['입지', `${REGION_BY[coLocR(s, t)].n}${coDistIn(coDist(s, t))} · ${coBld(t, f) === f ? `사옥 임대료 월 ${fmtWon(coOfficeF(t, f))}` : `사옥 임대료는 ${josa(`「${coFName(t, coBld(t, f))}」`, '이가')} 낸다`}${lb > 1 ? ` · 대표가 직접 하는 회사 일 +${Math.round((lb - 1) * 100)}%` : ''}`], coBldRow(s, t, f), own.length ? (typeof bandLb === 'function' && bandLb(s) && ownIds.includes('band') ? ['내 레이블 소속 내 활동', `${own.join(' · ')} (${ownIds.length > 1 ? '밴드는 ' : ''}레이블 몫 ${pctN(LB_CUT_MY)} · 공연 · 투어 비용은 레이블)`] : ['내 회사 소속 내 활동', `${own.join(' · ')}`]) : null, grp ? null : ['등급', coRankName(t, rk)], t.f.music || t.f.label ? ['받은 상', `${t.awN}개`] : null]);
  // 내 회사 소속 내 활동은 눌러서 그 직업 창으로 간다 (v116 버그 11)
  if (ownIds.length) h += `<div class="ap-row">${ownIds.map(j => `<button class="btn sm" data-job="${j}" data-from="company">${jobIc(j)} ${U.esc(jobName(j))} 창 열기</button>`).join('')}</div>`;
  // v169: 내 돈은 모회사에만 넣는다. 자회사 창에는 모회사로 배당 · 이 자회사 정리
  const A = main ? coMoneyActs(s, t) : [
    { t: '이 자회사 정리', ok: true, danger: true, btn: '정리하기', confirm: `정말 「${coFName(t, f)}」을 정리할까요?\n이 회사 사람이 모두 떠나요.`, run: s => coCloseSub(s, f) },
  ];
  // 자회사 세우기 (v187: 메인 화면 회사 박스에서 옮겨 옴). 그룹이 되면 그룹 창에서
  if (main && !subs.length && coSubLeft(t).length) { const w = coSubWhy(s, t); A.push({ emo: '＋', t: '자회사 세우기', h: `설립 비용 ${fmtWon(CO_ADD_COST)}`, ok: !w, why: w, btn: '세우기', run: s => { fireEvent(s, 'co_new', { sub: true }); return ''; } }); }
  if (main) A.push({ t: '회사 정리', ok: true, danger: true, btn: '정리하기', confirm: `정말 「${t.name}」을 정리할까요?${subs.length ? '\n자회사도 모두 정리돼요.' : ''}\n소속된 사람이 모두 떠나요.`, run: s => coClose(s, '정리') });
  return h + `<div class="sec-h">할 수 있는 일</div>` + A.map(actRow).join('') + (main && t.hist && t.hist.length ? `<div class="sec-h">예전에 운영한 회사</div>${t.hist.map(x => `<div class="ms">· ${U.esc(x)}</div>`).join('')}` : '');
}
// 사옥 탭 (v241, 예전 연습실 탭): 그 회사가 든 사옥의 층 · 방 · 사람. 증축 · 넓히기 · 등급 올리기 · 허물기 · 사람 옮기기 · 사옥 이사
// 본사면 같이 쓰는 회사들과 칸을 나눠 쓴다. 방 값 · 유지비 · 임대료는 사옥 주인 회사 자본금에서
// 2단계에서 사옥 화면(층 단면)으로 바뀌기 전까지 쓰는 최소한의 줄이다. 방마다 할 일은 coRoomActs
//   v366: 사옥 줄 (증축 · 이사 · 자동 증축)만 — 층마다 방 줄은 대표 메인 화면 사옥에서 방을 눌러 (사용자 2026-12-17 답 7). 풀이 글은 백과사전으로
function coTabRoom(s, t, f) {
  const b = coBld(t, f), V = coBldView(s, t, b);
  if (!V) return '<div class="empty">사옥이 없다.</div>';
  const who = V.fs.length > 1 ? ` · ${V.fs.map(x => `「${coFName(t, x)}」`).join(' · ')}이 같이 쓴다` : '', pay = b !== f ? ` · 방 값 · 유지비 · 임대료는 「${coFName(t, b)}」 자본금에서` : '';
  let h = `<div class="lnote">🏢 <b>${U.esc(V.name)}</b> · ${V.sizeN} ${V.fl}층 (${V.cells}칸 · 빈 칸 ${V.free}칸)${U.esc(who + pay)} · 임대료 <b>월 ${fmtWon(V.rent)}</b> · 방 유지비 <b>월 ${fmtWon(V.up)}</b></div>`;
  if (V.unseated.length) h += `<div class="lnote warn">자리가 없는 사람 <b>${V.unseated.reduce((a, u) => a + u.n, 0)}명</b>: ${U.esc(V.unseated.map(u => u.name).join(', '))}</div>`;
  const A = [{ emo: '🔨', t: '증축', h: V.free ? `빈 칸 ${V.free}칸` : '빈 칸이 없다', why: V.free ? '' : '빈 칸이 없다', opts: [1, 2, 3].map(w => ({ btn: `${w}칸`, on: true, ok: !!coBldSpot(coBldB(t, b), w), run: s => { fireEvent(s, 'co_build', { b, w }); return ''; } })) }];
  A.push({ emo: '🚚', t: '사옥 이사', h: `지금 ${V.sizeN} ${V.fl}층`, ok: true, btn: '사옥 고르기', run: s => { fireEvent(s, 'co_bld_move', { b }); return ''; } });
  if (!coCeo(t, b)) A.push({ emo: '🔁', t: '자동 증축', h: `자본금 ${fmtWon(coBldKeep(s, t, b))} 넘게 남을 때만`, opts: [coAutoSw(t, 'bld_' + b)] });
  h += `<div class="sec-h">사옥</div>` + A.map(actRow).join('');
  for (const u of V.unseated) h += actRow({ emo: '⚠️', t: u.name, h: `${u.what} · 자리 없음`, ok: true, btn: '방에 넣기', run: s => { fireEvent(s, 'co_seat', { uk: u.key }); return ''; } });
  return h;
}
// ───── 방마다 할 일 (v241 · 2단계 방 창의 '할 일') ─────
// 회사 창 actRow 모양의 줄들을 돌려준다. 대표실 · 회의실 · 사무실이 없으면 그 방의 일은 로비에 모인다 (일을 방 뒤에 잠그지 않는다)
//   로비: 오디션 열기
//   대표실: 돈 넣기 · 대표 월급 · 사옥 이사 · 자회사 세우기 · 대표가 꾸준히 하는 일(선택 활동)
//   회의실: 그룹마다 컴백 · 데뷔 준비 · 프로젝트 그룹 만들기 · 작품 · 애니 기획 회의
//   사무실: 직원 뽑기 · 크리에이터 영입 제안과 활동
//   연습실 · 특기 연습실: 데뷔조 편성 · 밴드 만들기 · 데뷔조 · 사내 데뷔평가 · 연습생 직접 가르치기
//   그룹 대기실: 거기 있는 그룹 · 기수의 굿즈 · 콘서트 · 3D 라이브 / 작업실: 사내 프로듀서 뽑기 · 그룹마다 전담 프로듀서
// CEO가 맡은 회사의 일은 넣지 않는다. 방 자체를 손보는 줄(등급 올리기 · 넓히기 · 허물기)은 coRoomMgmt
// v242: 줄의 now = 지금 할 수 있는 때맞춘 일 (오디션 · 컴백/데뷔 준비 · 합이 맞은 데뷔조 · 영입 제안 · 만드는 작품이 없을 때 기획 회의) — 대표 화면의 '이번 달 회사 일' · 방의 '!'가 본다. chip = 방 카드에 띄울 짧은 글
//   그룹마다 나오는 줄(컴백 · 데뷔 준비, 전담 프로듀서)에는 그룹 이름을 붙인다 (한 방에 여러 그룹 줄이 섞인다)
function coRoomActs(s, t, b, R) {
  const fs = coBldFs(t, b).filter(f => !coCeo(t, f)), m = coMainF(t), A = [];
  const K = [R.k].concat(R.k === 'lobby' ? ['ceo', 'meet'].filter(k => !coRoomHas(t, b, k)).concat(['office']) : []), on = k => K.includes(k);
  const trF = fs.filter(f => CO_ROOM_FS.includes(f)), GS = t.groups.filter(g => fs.includes(coGF(g)));
  if (R.k === 'lobby') for (const f of trF) A.push(coAudAct(s, t, f, trF.length > 1));
  if (on('ceo') && b === m && !coCeo(t, m)) {
    if (!t.hire) A.push(...coMoneyActs(s, t));
    A.push({ emo: '🚚', t: '사옥 이사', h: '더 큰 사옥으로 옮긴다 · 방은 같은 자리에 그대로 옮긴다', ok: true, btn: '사옥 고르기', run: s => { fireEvent(s, 'co_bld_move', { b }); return ''; } });
    if (!t.hire && coSubLeft(t).length) { const w = coSubWhy(s, t); A.push({ emo: '＋', t: '자회사 세우기', h: `설립 비용 ${fmtWon(CO_ADD_COST)} (자본금)`, ok: !w, why: w, btn: '세우기', run: s => { fireEvent(s, 'co_new', { sub: true }); return ''; } }); }
    A.push(...coPicks(s, t));
  } else if (on('ceo') && coBld(t, b) === b && !coCeo(t, b)) A.push({ emo: '🚚', t: '사옥 이사', h: '다른 규모의 사옥으로 옮긴다 · 방은 같은 자리에 그대로 옮긴다', ok: true, btn: '사옥 고르기', run: s => { fireEvent(s, 'co_bld_move', { b }); return ''; } });
  if (on('meet')) {
    for (const f of fs) { const r = cbCoRow(s, t, f) || pvCoRow(s, t, f); if (r) A.push(r); } // v396: 활동 계획표
    for (const g of GS) if (g.kind !== 'vt' && coCbManual(s, t, g) && !(cpGOn(g) && g.cp)) { const a = coCbAct(s, t, g); A.push(Object.assign({}, a, { t: `「${g.name}」 ${a.t}` })); }
    if (fs.includes('music')) A.push(coProjAct(s, t));
    if (fs.includes('video') && typeof coVWhy === 'function') { const w = coVWhy(s, t); A.push({ now: !w && !coBusy(t.vw), emo: '🎬', t: '작품 기획 회의', h: '새 작품을 기획한다', ok: !w, why: w, btn: '열기', run: s => { fireEvent(s, 'co_vplan', {}); return ''; } }); }
    if (fs.includes('anime') && typeof coAWhy === 'function') { const w = coAWhy(s, t); A.push({ now: !w && !coBusy(t.aw), emo: '🎨', t: '애니 기획 회의', h: '새 애니를 기획한다', ok: !w, why: w, btn: '열기', run: s => { fireEvent(s, 'co_aplan', {}); return ''; } }); }
  }
  //   v366: 팀 사무실은 그 팀 일만. 팀을 정하지 않은 사무실은 모든 직원 일, 로비는 그런 사무실이 없을 때 자기 사무실이 없는 팀의 일 (일을 방 뒤에 잠그지 않는다)
  //     사내 프로듀서 · 편집자 뽑기는 녹음/작업실 · 편집실이 있으면 그 방에. MCN 크리에이터 일은 MCN 인사팀 몫
  if (on('office')) {
    const offs = coBldB(t, b).rooms.filter(x => x.k === 'office'), loose = offs.some(x => !x.team), OF = R.k === 'office' ? R : null;
    const home = job => (job === 'prod' && coRoomHas(t, b, 'work')) || (job === 'edit' && coRoomHas(t, b, 'edit'));
    const keep = (j, f) => { const job = j; return OF ? !OF.team || (OF.team === coTeamOf(job) && (!OF.tf || OF.tf === f)) : !loose && !home(job) && !offs.some(x => x.team === coTeamOf(job) && (!x.tf || x.tf === f)); };
    for (const f of fs) if (CO_ANR_FS.includes(f) && keep('anr', f) && !(OF && OF.team === 'anr')) { const a = coStkAct(s, t, f, fs.length > 1); if (a) A.push(a); } // v371: A&R 팀 곡 창고
    //   v384: 팀 사무실에는 그 팀의 일 (coTmActs) · 트레이닝 팀은 팀장 줄과 예전 뽑기 줄
    const tm = OF && OF.team && CO_MULTI.includes(OF.team) ? OF.team : null, tfs = tm ? fs.filter(f => keep(tm, f) && (CO_NEW_JOBS[f] || []).includes(tm)) : [];
    for (const f of tfs) A.unshift(...coTmActs(s, t, f, tm, R));
    for (const f of fs) A.push(...coStaffActs(s, t, f).filter(a => keep(a.job, f) && !(tm && tm !== 'trainer' && tfs.includes(f) && a.job === tm)).map(a => tm === 'trainer' && a.job === 'trainer' ? coTrHireAt(s, t, tfs.includes(f) ? f : null, R.id, a) : a).map(a => fs.length > 1 ? Object.assign({}, a, { t: `${a.t} · 「${coFName(t, f)}」` }) : a));
    if (fs.includes('mcn') && keep('cast', 'mcn')) A.push(...coCrActs(s, t));
  }
  if (R.k === 'lab') A.push(...coRsActs(s, t, b, R)); // v477
  if (R.k === 'edit' && fs.includes('mcn')) A.push(...coStaffActs(s, t, 'mcn').filter(a => a.job === 'edit'));
  if (CO_PRAC_K.includes(R.k)) {
    for (const f of trF) A.push(...coTrActs(s, t, f));
    A.push(...coPicks(s, t).filter(a => a.wid === 'teach'));
  }
  if (R.k === 'wait') for (const g of coRoomUnits(s, t, b, R).filter(coIsGrpU)) if (g.debuted && !coCeo(t, coGF(g))) A.push(...(g.kind === 'vt' ? coVActs(s, t, g) : coGActs(s, t, g)).map(a => Object.assign({}, a, { t: `「${g.name}」 ${a.t}` })));
  if (R.k === 'work' && fs.includes('music')) {
    A.push(...coStaffActs(s, t, 'music').filter(a => a.job === 'prod'));
    for (const g of GS) if (g.kind !== 'vt') { const a = coProdAct(s, t, g); A.push(Object.assign({}, a, { t: `「${g.name}」 ${a.t}` })); }
  }
  return A;
}
// 재정 탭 (v165): 회사 탭에 있던 돈 이야기 (돈 넣기는 회사 탭에 그대로)
// v169: 회사마다 자본금 · 장부 · 법인세. 모회사 창에는 자회사 출자 버튼, 자회사 창에는 모회사로 배당 버튼
function coTaxLine(t, f) {
  const F = t.f[f], T = F.tax;
  if (T && !T.paid) return `${T.y}년 몫 ${fmtWon(T.due)}${T.mid ? ` (8월에 미리 낸 ${fmtWon(T.mid)}을 빼고)` : ''} · 3월에 낸다`;
  const est = coTaxOf(Math.max(0, coTaxBase(F.Y) - (F.loss || 0)));
  return `${F.lastTax ? `작년 몫 ${fmtWon(F.lastTax)}을 냈다 · ` : ''}올해 ${fmtWon(est)}쯤${F.loss ? ` · 지난 손해 ${fmtWon(F.loss)}` : ''}`;
}
function coTabFin(s, t, f) {
  const subs = coFields(t).length > 1, F = t.f[f], m = coMainF(t), main = f === m;
  const Ly = F.lastY && Object.keys(F.lastY).length ? F.lastY : null;
  //   v357: 빚이면 빚과 한도 (coLim), 지난해 줄에 연속 적자 (1월 평가 F.dl)
  const R = [['자본금', (F.money || 0) < 0 ? `빚 ${fmtWon(-F.money)} (한도 ${fmtWon(coLim(t, f))})` : fmtWon(F.money || 0)], ['지난달', coSumText(F.lastL)], [Ly && t.lastYY ? `${t.lastYY}년` : '올해', coSumText(Ly || F.Y, Ly && t.lastYY ? econPy(s, t.lastYY) : 0) + (Ly && F.dl >= 2 ? ` · ${F.dl}년 연속 적자` : '')], ['매달 꼭 나가는 돈', fmtWon(coFixed(s, t, f))], ['쌓인 이익', fmtWon(Math.max(0, F.re || 0))], ['법인세', coTaxLine(t, f)]];
  if (main && !t.hire) R.push(['내 주식에 넣은 돈 · 받은 돈', `${fmtWon(t.inv)} · ${fmtWon(t.out)}`]);
  R.push({ h: '지난달 돈 흐름', items: coLedItems(F.lastL) });
  // v187: 그룹 전체 자본금 · 출자 · 배당은 그룹 창으로 옮겼다
  return infoTable(R) + (subs ? `<div class="ap-row"><button class="btn sm" data-panel="group">🏛️ 그룹 창에서 출자 · 배당</button></div>` : ''); // v357: 풀이 글은 백과사전 (CO_DD)
}
// v241: 연습생 탭의 줄을 방마다 할 일(coRoomActs)에서도 쓰게 나눴다. coAudAct = 오디션 줄 (로비), coTrActs = 데뷔조 편성 · 밴드 · 데뷔조 · 사내 데뷔평가 (연습실)
function coAudAct(s, t, f, multi) {
  const k = coTier(t, f), aw = coAudWhy(s, f);
  // 오디션 줄에서 바로 자동을 켜고 끈다 (🔁 자동 탭과 같은 스위치, 피드백 30)
  const AU = coAuto(t), au = !!AU.on[f];
  return { now: !aw, t: multi ? `${CO_FIELDS[f].n} 오디션` : '오디션 열기', h: `${fmtWon(CO_AUD_COST[k])} · ${CO_AUD_CD}개월에 한 번 · 연습생 ${coTrainees(s, null, f).length}명 · 빈자리 ${coTrSeat(s, t, f)}명${au ? ` · 자동: 자본금 ${fmtWon(coAutoAudLine(s, t, f))} 이상일 때` : ''}`, why: aw, opts: [
    { btn: '열기', on: true, ok: !aw, run: s => { fireEvent(s, 'co_aud_pick', { f }); return ''; } },
    { btn: au ? '🔁 자동 켜짐' : '🔁 자동', on: au, ok: true, run: () => { AU.on[f] = !au; return ''; } }] };
}
function coTrActs(s, t, f) {
  const k = coTier(t, f), gs = coGroupsF(t, f).filter(coCapG).length, A = [];
  { const r = cuCRow(s, t, f); if (r) A.push(r); } // v402
  {
    if (f === 'music') {
      const iw = coMakeWhy(s, 'idol'), bw = coMakeWhy(s, 'band');
      A.push({ t: '데뷔조 편성', h: `아이돌 연습생 ${coTrainees(s, 'idol').length}명 · 그룹 ${coCapN(gs, CO_GRP_CAP[k], '팀')}`, ok: !iw, why: iw, btn: '편성하기', run: s => { fireEvent(s, 'co_make', { kind: 'idol' }); return ''; } });
      A.push({ t: '밴드 만들기', h: `밴드 연습생 ${coTrainees(s, 'band').length}명`, ok: !bw, why: bw, btn: '만들기', run: s => { fireEvent(s, 'co_make', { kind: 'band' }); return ''; } });
      // 데뷔조 (v131): 같이 연습하며 합을 맞추는 중인 멤버들. 준비되면 여기서 데뷔 확인 창으로 간다
      for (const q of (t.squads || []).filter(q => q.kind !== 'vt')) A.push({ now: (q.tw || 0) >= 30 && !coMakeWhy(s, q.kind), chip: '데뷔시킬 수 있음', ppl: q.ids, t: `${coKindN(q.kind)} 데뷔조 「${q.name}」 · ${q.ids.length}명`, h: `같이 연습한 지 ${s.t - q.t0}개월 · ${coTwWord(q.tw || 0)}`, opts: [
        { btn: '데뷔시키기', on: true, ok: !coMakeWhy(s, q.kind), run: s => { fireEvent(s, 'co_make_ok', { kind: q.kind, name: q.name, fandom: q.fandom, ids: q.ids.slice() }); return ''; } },
        { btn: '무산', ok: true, confirm: `데뷔조 「${q.name}」의 데뷔를 무산시킬까요?\n맞춰 온 합은 사라져요.`, run: s => { t.squads = t.squads.filter(x => x !== q); return `데뷔조 「${q.name}」의 데뷔가 무산됐다.`; } }] });
      // v118 UI D3: 사내 데뷔평가 (테스트 무대 → 객석 반응 3줄)
      const EK = ['idol', 'band'].filter(k => coTrainees(s, k).length);
      if (EK.length) A.push({ t: '사내 데뷔평가', h: `${fmtWon(coEvalCost(t))} (자본금) · 테스트 무대로 데뷔할 실력인지 본다`, why: EK.every(k => coEvalWhy(s, k)) ? coEvalWhy(s, EK[0]) : '', opts: EK.map(k => ({ btn: coKindN(k), on: !coEvalWhy(s, k), ok: !coEvalWhy(s, k), run: s => { fireEvent(s, 'co_eval', { kind: k }); return ''; } })) });
    } else if (f === 'vidol') {
      const vw = coMakeWhy(s, 'vt');
      for (const q of (t.squads || []).filter(q => q.kind === 'vt')) A.push({ now: (q.tw || 0) >= 30 && !coMakeWhy(s, 'vt'), chip: '데뷔시킬 수 있음', ppl: q.ids, t: `버츄얼 아이돌 데뷔조 「${q.name}」 · ${q.ids.length}명`, h: `같이 연습한 지 ${s.t - q.t0}개월 · ${coTwWord(q.tw || 0)}`, opts: [
        { btn: '데뷔시키기', on: true, ok: !coMakeWhy(s, 'vt'), run: s => { fireEvent(s, 'co_make_ok', { kind: 'vt', name: q.name, fandom: q.fandom, ids: q.ids.slice() }); return ''; } },
        { btn: '무산', ok: true, confirm: `데뷔조 「${q.name}」의 데뷔를 무산시킬까요?\n맞춰 온 합은 사라져요.`, run: s => { t.squads = t.squads.filter(x => x !== q); return `데뷔조 「${q.name}」의 데뷔가 무산됐다.`; } }] });
      A.push({ t: '데뷔조 편성', h: `${coNextGen(t)}기 · 버츄얼 아이돌 연습생 ${coTrainees(s, 'vt').length}명 · 활동 기수 ${coCapN(gs, CO_VGEN_CAP[k], '개')} · 아바타 제작비가 든다`, ok: !vw, why: vw, btn: '편성하기', run: s => { fireEvent(s, 'co_make', { kind: 'vt' }); return ''; } });
    }
  }
  return A;
}
function coTabTr(s, t, f0) {
  const fs = f0 ? [f0] : coTrFields(t), multi = fs.length > 1, A = [];
  for (const f of fs) { A.push(coAudAct(s, t, f, multi)); A.push(...coTrActs(s, t, f)); }
  let h = `<div class="sec-h">할 수 있는 일</div>` + A.map(actRow).join('');
  const L = f0 ? coTrainees(s, null, f0) : coTrainees(s);
  h += `<div class="sec-h">연습생 ${L.length}명 <span class="n">한 명당 매달 ${fs.map(f => `${multi ? CO_FIELDS[f].n + ' ' : ''}${fmtWon(coTrCost(t, f))}`).join(' · ')}</span></div>`;
  if (!L.length) return h + `<div class="muted">아직 연습생이 없다.</div>`;
  return h + L.map(x => actRow({ who: x.id, t: `${coCandLabel(s, x)} · ${coKindN(x.co.kind)}`, tag: milTxt(s, x.id, x) || (x.co.worry ? '⚠️ 그만둘까 고민 중' : ''), h: `${coMemberSub(s, x)} · 연습 ${s.t - x.co.since}개월${tqTx(s, x)}`, ok: true, danger: true, btn: '내보내기', confirm: `연습생 ${josa(x.name, '을를')} 내보낼까요?`, run: s => coRelease(s, x) })).join('');
}
// 그룹 탭 (피드백 31): 그룹 · 밴드 · 기수마다 작은 탭으로 나눈다. 해체·졸업한 그룹은 맨 끝 탭
function coGrpTabN(g) { return `${g.proj ? '🔀' : g.solo ? '🎤' : g.kind === 'band' ? '🎸' : g.kind === 'vt' ? '🎙️' : '🎤'} ${g.kind === 'vt' && g.gen && !g.name.includes(`${g.gen}기`) ? `${g.gen}기 ` : ''}${g.name}`; }
// v241: 그룹 탭의 줄을 방마다 할 일(coRoomActs)에서도 쓰게 나눴다. 프로젝트 그룹 · 컴백/데뷔 준비 (회의실), 전담 프로듀서 (작업실)
function coProjAct(s, t) { const pw = coProjWhy(s, t); return { t: '🔀 프로젝트 그룹 만들기', h: `여러 그룹에서 멤버를 뽑아 앨범 한 장 · 활동 두 달 · 원래 그룹 팬도 늘 수 있다 · 1년에 한 번${coAuto(t).on.proj ? ' · 자동: 만들 수 있게 되면 고르는 창을 연다' : ''}`, why: pw, opts: [{ btn: '만들기', on: true, ok: !pw, run: s => { fireEvent(s, 'co_proj', {}); return ''; } }, coAutoSw(t, 'proj')] }; }
function coCbAct(s, t, g) { const w = coCbWhy(s, t, g), cbW = g.lf ? '앨범' : g.debuted ? '컴백' : '데뷔'; return { now: !w, t: `${cbW} 준비`, h: `앨범 기획 회의를 연다 · 회의 → 한 달 뒤 곡 선정 → 앨범 규모마다 2~6달 뒤 발매 · 데뷔 준비는 회사마다 한 달에 한 팀`, ok: !w, why: w, btn: '시작', run: s => { if (!coCbWhy(s, coT(s), g)) coCbStart(s, g); return ''; } }; }
function coProdAct(s, t, g) { const GP = coGProd(s, g), nP = coStaff(s, 'prod', 'music').length; return { t: '전담 프로듀서', h: GP ? `${GP.name}${pdCoOv(s, t, GP) < 1 ? ' · 과중' : ''}` : nP ? '' : '사내 프로듀서가 없다 · 스태프 탭에서 뽑는다', ok: nP > 0, why: '사내 프로듀서가 없다', btn: GP ? '바꾸기' : '붙이기', run: s => { fireEvent(s, 'co_prod_set', { gid: g.id }); return ''; } }; }
function coTabGrp(s, t, f) {
  // 회사마다 따로 (UI 개편 시안): 그 회사의 그룹 · 기수만 (GS · PS)
  const GS = t.groups.filter(g => !f || coGF(g) === f), PS = t.past.filter(x => !f || coGF(x) === f), word = f === 'music' ? '그룹' : f === 'vidol' ? '기수' : f === 'label' ? '아티스트' : coGrpWord(t);
  // 내 회사 소속 내 밴드 (v116 버그 11): 회사가 만든 그룹이 아니라 내 밴드 활동(s.tracks.band)이라 맨 앞 '내 밴드' 탭으로 따로 보여 준다
  const myB = ownCo(s, 'band') && (!f || f === ownCoF(s, 'band')) ? s.tracks.band : null;
  const ids = (myB ? ['mine'] : []).concat(GS.map(g => g.id)).concat(PS.length ? ['past'] : []), sel = ids.includes(UI.coGrp) ? UI.coGrp : ids[0];
  const hasV = PS.some(x => x.kind === 'vt'), hasM = PS.some(x => x.kind !== 'vt'), pastN = hasV && hasM ? '해체·졸업' : hasV ? '졸업한 기수' : '해체한 그룹';
  let h = ids.length > 1 ? `<div class="ap-row">` + (myB ? `<button class="ap-tab ${sel === 'mine' ? 'on' : ''}" data-cogrp="mine">🎸 ${U.esc(myB.b.name)} · 내 밴드</button>` : '') + GS.map(g => `<button class="ap-tab ${sel === g.id ? 'on' : ''}" data-cogrp="${g.id}">${U.esc(coGrpTabN(g))}${g.cbRd === 1 && sel !== g.id && coCbManual(s, t, g) ? '<i class="rdot in"></i>' : ''}</button>`).join('') + (PS.length ? `<button class="ap-tab ${sel === 'past' ? 'on' : ''}" data-cogrp="past">${pastN}<span class="ap-n">${t.past.length}</span></button>` : '') + `</div>` : '';
  if (myB && sel === 'mine') {
    h += `<div class="sec-h"><span>${U.esc(myB.b.name)}</span> <span class="n">${typeof bandLb === 'function' && bandLb(s) ? `내 밴드 · 레이블 몫 ${pctN(LB_CUT_MY)} · 공연 · 투어 비용은 레이블` : `내 밴드 · 회사 몫 ${pctN(CO_CUT)}`}</span></div>`;
    h += infoTable([['지금', careerStatus(s, 'band')], ...(f === 'label' ? coTwTeams(s, t, f, 'me:band') : []),
      { h: '멤버', items: [{ who: s.me, t: `${me(s).name} (나)`, sub: partN(myB.b.my) }].concat(bandAll(s, myB).map(x => ({ who: x.id, t: x.name, sub: `${pAge(s, x)}세 · ${partN(myB.b.part[x.id])}${milSub(s, x)}` }))) },
      { h: '최근 곡', items: s.works.filter(w => w.type === '밴드 싱글').slice(-5).reverse().map(w => `${w.y} 「${w.title}」${w.note ? ' · ' + w.note : ''}`) }]);
    h += `<div class="ap-row"><button class="btn sm" data-job="band" data-from="company">🎸 밴드 창 열기</button></div>`;
  }
  { const r = cbCoRow(s, t, f || 'music') || pvCoRow(s, t, f); if (r) h += actRow(r); } // v396: 활동 계획표
  if (t.f.music && (!f || f === 'music')) h += actRow(coProjAct(s, t));
  { const g = GS.find(g => g.id === sel), a = g && milCoAct(s, g); if (a) h += actRow(a); } // v462: 멤버 입대 — 따로 · 함께 (mil.js)
  // v261: 레이블 — 영입 후보 · 합동 공연 (label.js)
  if (f === 'label' && typeof lbTabActs === 'function') h += lbTabActs(s, t).map(actRow).join('');
  if (!GS.length && !myB && f === 'label') h += `<div class="empty">아직 계약한 아티스트가 없다. 영입 후보를 보고 제안을 보낸다.</div>`;
  else if (!GS.length && !myB) h += `<div class="empty">아직 ${word === '기수' ? '데뷔한 기수가 없다. 연습생 탭에서 데뷔시킨다.' : `${word}${word === '그룹' ? '이' : '가'} 없다. 연습생 탭에서 만든다.`}</div>`;
  for (const g of GS) {
    if (g.id !== sel) continue;
    const left = g.cEnd - g.months;
    if (g.kind === 'vt') {
      h += `<div class="sec-h"><span>${U.esc(g.name)}</span> <span class="n">버츄얼 아이돌 · ${g.debuted ? `${g.debutY}년 데뷔` : '데뷔 전'}</span></div>`;
      h += infoTable([['구독자', `${fmtFans(coVSubs(s, g))} (멤버 합)`], ['지금', g.debuted ? `방송 중${g.lives ? ` · 3D 라이브 ${g.lives}번` : ''}` : '아바타 정하는 중'], ...vuRows(s, g).filter(Array.isArray), ...coTwTeams(s, t, f || coGF(g), g.id), ['계약', `${Math.max(0, left)}개월 남음 · 회사 몫 ${pctN(g.cut)}`], ['정산', g.debt > 0 ? `연습생·아바타·단체곡 비용 회수 중 · 남은 ${fmtWon(g.debt)}` : `멤버 정산 누적 ${fmtWon(g.paid)}`],
        { h: '멤버', items: coP(s, g.members).map(x => ({ who: x.id, t: g.debuted ? `${coVName(x)} (${x.name})` : x.name, sub: `${gNn(x)} · ${pAge(s, x)}세${g.debuted ? ` · 구독자 ${fmtFans(x.co.subs || 0)}${x.co.d3 ? ' · 3D' : ''}` : ''}${milSub(s, x)} · ${coMemberSub(s, x)}` })) }, ...vuRows(s, g).filter(z => !Array.isArray(z))]);
      if (g.debuted) h += coVActs(s, t, g).map(actRow).join('');
      h += actRow({ t: '졸업시키기', h: '멤버들은 회사를 떠난다', ok: true, danger: true, btn: '졸업', confirm: `정말 「${g.name}」 멤버들을 졸업시킬까요?`, run: s => coDisband(s, coT(s), g, '회사 결정', true) });
      continue;
    }
    // v211: 직접 하는 그룹은 '시작할 수 있다' · '쉬는 중'으로 (주기로 돌지 않는다)
    const cbMan = coCbManual(s, t, g), cbW = g.lf ? '앨범' : g.debuted ? '컴백' : '데뷔', cbBusy = coCbBusy(s, g);
    if (g.cbRd === 1 && sel === g.id) g.cbRd = 2; // 봤다 (빨간 점 끔)
    const st = g.mz != null ? milRestW(s, g) : cbBusy ? (!g.debuted && !(g.rel > s.t) && !(g.alb && g.alb.five) ? '데뷔 준비 중' : coAlbStage(s, g)) : (g.promo > 0 ? '앨범 활동 중 · ' : '') + (cpGOn(g) && g.cp ? cbNextTxt(s, g) : cbMan ? (g.nextCb > 0 ? `${g.nextCb}개월 뒤부터 ${cbW} 준비를 시작할 수 있다` : `${cbW} 준비를 시작할 수 있다`) : `${g.lf ? '다음 앨범' : g.debuted ? '다음 컴백' : '데뷔'}까지 ${Math.max(1, g.nextCb)}개월`);
    h += `<div class="sec-h"><span>${U.esc(g.name)}</span> <span class="n">${g.proj ? '프로젝트 그룹' : coGrpKN(g)} · ${g.debuted ? `${g.debutY}년 ${g.proj ? '발매' : '데뷔'}` : g.proj ? '앨범 준비 중' : '데뷔 전'}</span></div>`;
    // v211: 컴백 · 데뷔 준비 버튼은 그룹 이름 바로 아래 (가장 자주 누르는 줄)
    if (cbMan && !(cpGOn(g) && g.cp)) h += actRow(coCbAct(s, t, g));
    const GP = coGProd(s, g);
    h += infoTable([['팬', `${fmtFans(coGFans(g))}${g.fandom && g.kind !== 'band' ? ` · 팬덤 '${g.fandom}'` : ''}`], ['지금', st], ...(g.proj ? [] : coTwTeams(s, t, f || coGF(g), g.id)), ['대표 컨셉', g.sig || '-'], g.lf && g.cb0 != null ? ['낸 앨범', `우리 레이블에서 ${Math.max(0, (g.cbCount || 0) - g.cb0)}장 · 계약 전에 낸 곡 ${g.cb0}곡`] : ['낸 앨범', `${g.cbCount || 0}장`], ...(g.debuted && !g.proj ? [['팬 충성도', loyTxt(g)]] : []), ...(g.lf ? [] : [['전담 프로듀서', GP ? `${GP.name} · ${coTopCm(GP)} · 앨범 기획 · 선정을 맡는다` : '없음 · 앨범마다 내가 정한다']]), g.proj ? ['프로젝트 그룹', `앨범 한 장 · 활동 두 달 뒤 흩어진다 · 원래 그룹 ${g.proj.src.map(id => coGroup(s, id)).filter(Boolean).map(o => `「${o.name}」`).join(' · ')}`] : ['계약', `${Math.max(0, left)}개월 남음 · ${g.lf ? '레이블' : '회사'} 몫 ${pctN(g.cut)}`], ['정산', g.debt > 0 ? `${g.lf ? '계약금 · 제작' : '연습생·제작'} 비용 회수 중 · 남은 ${fmtWon(g.debt)}` : `멤버 정산 누적 ${fmtWon(g.paid)}`],
      { h: '멤버', items: coP(s, g.members).map(x => ({ who: x.id, t: `${coSNLabel(x)}${g.pos[x.id] ? ` · ${g.pos[x.id]}` : ''}`, sub: `${gNn(x)} · ${pAge(s, x)}세${g.proj && coProjOf(t, x) ? ` · 「${coProjOf(t, x).name}」` : ''}${milSub(s, x)} · ${coMemberSub(s, x)}` })) },
    ]);
    // 앨범 줄 (v119): 결과 카드가 있는 앨범은 🎧 · 누르면 카드를 다시 본다
    h += `<div class="sec-h">앨범</div>` + (g.disc.length ? g.disc.slice(-5).reverse().map(a => `<div class="ms${waCard(a) ? ' has-card' : ''}"${waCard(a) ? ` data-song="${U.esc(`co|${g.id}|${a.title}`)}"` : ''}>· ${U.esc(`${a.y} ${coDiscTag(a)}「${a.title}」 '${a.c}' · ${chartText(a.peak)}${a.mine ? ' · 내가 쓴 곡' : ''}`)}${waCard(a) ? ' 🎧' : ''}</div>`).join('') : '<div class="muted">없음</div>');
    if (g.aw.length) h += infoTable([{ h: '받은 상', items: g.aw.slice(-6).reverse() }]);
    const nP = coStaff(s, 'prod', 'music').length;
    // 대표 컨셉 바꾸기 (v165)
    // 굿즈 · 단독 콘서트 (v179): 기수 굿즈 · 3D 라이브와 같은 줄
    if (!g.proj && g.debuted) h += coGActs(s, t, g).map(actRow).join('');
    if (!g.proj && g.sig) h += actRow({ t: '대표 컨셉 바꾸기', h: `지금 '${g.sig}' · 바꾸면 다음 앨범부터 새 컨셉이 그룹다운 컨셉이 된다`, ok: true, btn: '바꾸기', run: s => { fireEvent(s, 'co_sig', { gid: g.id, change: true }); return ''; } });
    if (!g.lf) h += actRow(coProdAct(s, t, g));
    h += g.proj ? actRow({ t: '활동 끝내기', h: '멤버들은 원래 그룹으로 돌아간다', ok: true, danger: true, btn: '끝내기', confirm: `「${g.name}」 활동을 지금 끝낼까요?`, run: s => coProjEnd(s, coT(s), g, '일찍 끝냄', true) })
      : g.lf ? actRow({ t: '계약 끝내기', h: '레이블을 떠나 다시 따로 활동한다', ok: true, danger: true, btn: '끝내기', confirm: `정말 ${josa(`「${g.name}」`, '과와')}의 계약을 끝낼까요?`, run: s => lbRelease(s, coT(s), g, '계약 해지') })
      : g.solo && !g.lf ? actRow({ t: '계약 끝내기', h: g.debuted ? '회사를 떠나 따로 활동한다' : '데뷔하지 못하고 회사를 떠난다', ok: true, danger: true, btn: '해지', confirm: `정말 ${josa(`「${g.name}」`, '과와')}의 계약을 끝낼까요?`, run: s => coDisband(s, coT(s), g, '회사 결정', true) })
      : actRow({ t: '해체하기', h: '멤버들은 회사를 떠난다', ok: true, danger: true, btn: '해체', confirm: `정말 「${g.name}」을 해체할까요?`, run: s => coDisband(s, coT(s), g, '회사 결정', true) });
  }
  if (PS.length && sel === 'past') { h += `<div class="sec-h">${hasV && hasM ? '해체·졸업한 그룹' : hasV ? '졸업한 기수' : '해체한 그룹'}</div>` + PS.slice().reverse().map(x => `<div class="ms">· 「${U.esc(x.name)}」 ${x.lbType ? lbKindN(x) : coKindN(x.kind)} · ${x.y0}~${x.y1} · 가장 많을 때 ${x.kind === 'vt' ? '구독자' : '팬'} ${fmtFans(x.peakF || 0)} · ${U.esc(x.why)}</div>`).join(''); }
  return h;
}
// 직원 뽑기 줄 (v241: 사무실 · 작업실 할 일에서도 쓴다). 줄마다 job = 그 자리
function coStaffActs(s, t, f0) {
  // 회사마다 따로 (UI 개편 시안): has(분야)는 그 회사 분야일 때만 참. 직원은 그룹 전체 일을 맡지만 창에는 그 회사에 맞는 자리만 보인다
  const has = x => f0 ? f0 === x : !!t.f[x], f = f0 || coMainF(t);
  const rows = [], tr = coTrFields(t).includes(f) || f === 'label', trFull = coStaffSeat(s, t, f, 'trainer') <= 0;
  // v199: 헤드헌터는 모든 회사에 (MCN의 크리에이터 발굴 팀장도 헤드헌터가 됐다)
  // v203: 마케터도 모든 회사에
  for (const job of f === 'sf' ? ['hf'] : ['cast', 'mkt', has('music') || has('label') ? 'anr' : '', has('video') || has('anime') ? 'pd' : '', has('label') ? 'live' : ''].filter(Boolean)) {
    //   v368: 여러 명 팀 (마케팅 · A&R · 기획 · 공연 기획)은 트레이닝 팀처럼 뽑기 줄 하나 (방이 꽉 찼으면 바꿔 뽑기) — 사람 줄은 coTabStaff
    if (CO_MULTI.includes(job)) { const n = coStaff(s, job, f).length, w = coHireOK(s, job, f); rows.push({ job, t: `${CO_JOBS[job]} 뽑기`, h: '', why: w, ok: !w, btn: n && coStaffSeat(s, t, f, job) <= 0 ? '바꿔 뽑기' : '뽑기', run: s => { fireEvent(s, 'co_hire', { job, f }); return ''; } }); continue; }
    const cur = coStaff(s, job, f)[0], why = coHireOK(s, job, f), hire = { btn: cur ? '바꾸기' : '뽑기', ok: !why, run: s => { fireEvent(s, 'co_hire', { job, f }); return ''; } };
    // 지금 직원이 있으면 한 줄에 '바꾸기'·'내보내기' 두 버튼
    if (cur) rows.push({ job, who: cur.id, t: `${CO_JOBS[job]} · ${cur.name} (${gNn(cur)} · ${pAge(s, cur)}세)`, h: coStaffLine(cur), why, opts: [hire, { btn: '내보내기', ok: true, confirm: `${josa(cur.name, '을를')} 내보낼까요?`, run: s => coFire(s, cur) }] });
    else rows.push(Object.assign({ job, t: CO_JOBS[job], h: '없음', why }, hire)); // v366: 없을 때의 풀이 글은 백과사전으로
  }
  const trs = coStaff(s, 'trainer', f), tw = coHireOK(s, 'trainer', f), eds = coStaff(s, 'edit', f);
  // 트레이너 줄에서 바로 자동을 켜고 끈다 (오디션 줄처럼, v131)
  const TA = coAuto(t), ta = coTrAutoOn(TA, f);
  if (tr) rows.push({ job: 'trainer', t: '트레이너 뽑기', h: `트레이너 ${trs.length}명${trFull ? ' · 방이 꽉 찼다 (뽑은 뒤 내보낼 사람을 고른다)' : ''}`, why: tw, opts: [
    { btn: trFull && trs.length ? '바꿔 뽑기' : '뽑기', on: true, ok: !tw, run: s => { fireEvent(s, 'co_hire_tf', { f }); return ''; } }].concat(f === 'label' ? [] : [ // v366: 방이 꽉 찼으면 바꿔 뽑기 // v261: 레이블에는 자동 탭이 없다 (트레이너 자동 뽑기는 연습생이 있는 회사만 — coAutoRun)
    { btn: ta ? '🔁 자동 켜짐' : '🔁 자동', on: ta, ok: true, run: () => { TA.on['trainer_' + f] = !ta; return ''; } }]) });
  if (tr && f !== 'label') { const mw = coHireOK(s, 'tmgr', f), ms = coStaff(s, 'tmgr', f); rows.push({ job: 'tmgr', t: '트레이닝 매니저 뽑기', h: `트레이닝 매니저 ${ms.length}명 · 연습생 ${coTrainees(s, null, f).length}명`, why: mw, ok: !mw, btn: ms.length && coStaffSeat(s, t, f, 'tmgr') <= 0 ? '바꿔 뽑기' : '뽑기', run: s => { fireEvent(s, 'co_hire', { job: 'tmgr', f }); return ''; } }); } // v402
  const pds = coStaff(s, 'prod', f);
  if (has('music')) { const pw = coHireOK(s, 'prod', f); rows.push({ job: 'prod', t: '사내 프로듀서 뽑기', h: `사내 프로듀서 ${pds.length}명`, ok: !pw, why: pw, btn: pds.length && coStaffSeat(s, t, f, 'prod') <= 0 ? '바꿔 뽑기' : '뽑기', run: s => { fireEvent(s, 'co_hire', { job: 'prod', f }); return ''; } }); }
  if (has('mcn')) { const ew = coHireOK(s, 'edit', f), ea = coAuto(t).on.edit; rows.push({ job: 'edit', t: '편집자 뽑기', h: `편집자 ${eds.length}명 · 크리에이터 ${coCrs(s).length}명${ea ? ' · 자동' : ''}`, why: ew, opts: [{ btn: eds.length && coStaffSeat(s, t, f, 'edit') <= 0 ? '바꿔 뽑기' : '뽑기', on: true, ok: !ew, run: s => { fireEvent(s, 'co_hire', { job: 'edit', f }); return ''; } }, coAutoSw(t, 'edit')] }); }
  return rows;
}
//   v366: 팀마다 접고 펼치는 묶음 (팀 이름 · 사람 수 · 여러 명 팀은 빈자리) · 팀으로 일하지 않는 직업 (사내 프로듀서 · 편집자)은 '개인 활동' (사용자 2026-12-17 답 6)
//     묶음은 처음엔 펼쳐 있다 (UI.openGroups — 키에 ':'가 있으면 값이 없을 때 펼침). 트레이너는 팀장 아래에 특기마다 접는 트리 (v201 · 처음엔 접힘)
// v384: 트레이닝 팀 사무실이 둘 이상이면 그 사무실로 뽑는다 (하나뿐이면 예전처럼 맞는 연습실부터)
function coTrHireAt(s, t, f, rid, a) { return f && rid && coTmRooms(t, f, 'trainer').length > 1 ? Object.assign({}, a, { t: '이 팀에 트레이너 뽑기', opts: a.opts.map((o, i) => i ? o : Object.assign({}, o, { btn: coHireFull(s, t, f, 'trainer', rid) ? '바꿔 뽑기' : '뽑기', run: s => { fireEvent(s, 'co_hire_tf', { f, rid }); return ''; } })) }) : a; }
// v384: 그 그룹 · 음악가를 맡은 팀 이름 (같은 일을 하는 팀이 둘 이상일 때만) — 그룹 탭의 '맡은 팀' 줄
function coTwTeams(s, t, f, key) { const L = ['mkt', 'live'].filter(j => coTwHas(f, j)).map(j => { const P = coTmPlan(s, t, f, j), y = P.T.length > 1 && P.by[key]; return y && y.rid ? coTmN(t, f, j, y.rid) : ''; }).filter(Boolean); return L.length ? [['맡은 팀', L.join(' · ')]] : []; }
// v386: 'OO 뽑기' 줄 — 팀 안의 점선 상자 (＋ · 이름 · 빈자리), 상자 전체가 버튼 (사용자 2026-12-21: 오른쪽에 뽑기 버튼을 또 두지 않는다). opts가 있으면 첫째가 뽑기, 나머지 (자동)는 오른쪽 버튼
function coHireBox(a, sub) {
  const o = a.opts ? a.opts[0] : a, X = a.opts ? a.opts.slice(1) : [], reg = UI.rowReg || UI.acts, at = UI.rowReg ? 'lact' : 'act', why = o.why || a.why;
  const T = String(a.t).replace(/(바꿔 )?뽑기$/, o.btn === '바꿔 뽑기' ? '바꿔 뽑기' : '뽑기');
  const xb = X.map(z => `<button class="btn sm ${z.on ? 'primary sel' : ''}" data-${at}="${reg.push(z) - 1}" ${z.ok ? '' : 'disabled'}>${U.esc(z.btn)}</button>`).join('');
  return `<div class="act act-who co-hire"><button type="button" class="pbn-in co-hire-box" data-${at}="${reg.push(o) - 1}" ${o.ok ? '' : 'disabled'}><span class="pav co-hire-plus">＋</span><span class="pbn-b"><div class="a-t">${U.esc(T)}</div>${sub ? `<div class="a-h">${U.esc(sub)}</div>` : ''}${!o.ok && why ? `<div class="a-why">${U.esc(why)}</div>` : ''}</span></button>${xb ? `<div class="act-opts">${xb}</div>` : ''}</div>`;
}
// v386: 직원 탭에서 담당 분야를 바꿀 때 (ui.js data-cofd)
function coFdPick(id, fd) {
  if (!S || S.ended || !coOn(S)) return; const t = coT(S), x = S.people[id];
  if (!x || !x.co || x.co.job !== 'cast' || !(t.staff || []).includes(id)) return; const f = coStaffF(t, x);
  if (coCeo(t, f) || !(coFdKs(f) || []).includes(fd)) return;
  coFdSet(S, x, fd); save(S); renderPanel();
}
function coTabStaff(s, t, f) {
  f = f || coMainF(t);
  const rows = coStaffActs(s, t, f), all = coStaff(s, null, f), who = x => `${x.name} (${gNn(x)} · ${pAge(s, x)}세)`;
  const fire = x => ({ btn: '내보내기', ok: true, confirm: `${josa(x.name, '을를')} 내보낼까요?`, run: s => coFire(s, x) });
  const sec = (k, n, sub, tag) => { const op = UI.openGroups[k] !== false; return [`<div class="sec-h tog" data-grp="${k}">${op ? '▾' : '▸'} ${n} <span class="n">${sub}</span>${tag ? `<span class="tag neg">${tag}</span>` : ''}</div>`, op]; };
  let h = sfBox(s, t, f, coCeo(t, f) ? 'CEO가 맡고 있다' : s.army ? '군 복무 중' : '') + `<div class="sec-h">스태프 <span class="n">${all.length}명 · 월급 합계 ${fmtWon(all.reduce((a, x) => a + (milOn(s, x.id) ? 0 : x.co.sal), 0))}</span></div>`;
  { const ML = all.filter(x => milOn(s, x.id)); if (ML.length) { const [hd, op] = sec(`st:${f}:mil`, '휴직', `${ML.length}명`); h += hd; if (op) for (const x of ML) h += actRow({ who: x.id, t: who(x), h: `${coStJobN(x)} · ${milTxt(s, x.id)}`, opts: [] }); } } // v461
  { const HL = all.filter(x => x.co.hdv); if (HL.length) { const [hd, op] = sec(`st:${f}:hd`, '본부장', `${HL.length}명`); h += hd; if (op) for (const x of HL) h += actRow({ who: x.id, t: `${(dvBy(t, f, x.co.hdv) || {}).n || ''} 본부장 · ${who(x)}`, ntag: rvCTag(s, x), h: `${dvHdLine(s, x)}${rvCTx(s, x)}`, opts: [fire(x)] }); } } // v394
  for (const a of rows.filter(a => CO_TEAM_N[a.job] && a.job !== 'trainer')) {
    //   인사팀 — 사무실마다 팀장 · 팀원 (담당 분야를 고르는 칸이 있어 따로) · 뽑기 줄 (v386: 캐스팅 디렉터도 여러 명)
    if (a.job === 'cast') {
      const T = coTms(s, t, f, a.job), many = T.length > 1;
      for (const y of T) {
        const L = y.L, H = y.H, sn = y.R ? Math.max(0, coRoomCap(y.R) - (coBldOcc(s, t, coBld(t, f))[y.rid] || 0)) : coStaffSeat(s, t, f, 'cast'), rid = many ? y.rid : undefined;
        const [hd, op] = sec(`st:${f}:${a.job}${many ? ':' + y.rid : ''}`, U.esc(coTmN(t, f, a.job, y.rid)), `${L.length}명${sn < 99 ? ` · 빈자리 ${sn}명` : ''}`);
        h += hd;
        if (!op) continue;
        //   v386: 캐스팅 디렉터는 버튼 맨 왼쪽에 담당 분야 (고르는 칸 — 사용자 2026-12-21: '팀장으로' 왼쪽) · 바꾸기 없음 (여러 명)
        const fdK = coFdKs(f), fdS = x => fdK ? [{ sel: 'cofd', id: x.id, L: fdK.map(k => [k, `${CO_FD_N[k]} 담당`]), cur: x.co.fd || '', ok: !coCeo(t, f) }] : [];
        const ps = x => ({ who: x.id, t: who(x), tag: x === H ? '팀장' : '', ntag: rvCTag(s, x), h: coStaffLine(x), opts: fdS(x).concat(x === H ? [] : [{ btn: '팀장으로', ok: true, run: s => coHeadSet(s, coT(s), f, a.job, x) }], [fire(x)]) });
        for (const x of (H ? [H] : []).concat(L.filter(z => z !== H).sort((p, q) => coHeadLv(q) - coHeadLv(p)))) h += actRow(ps(x));
        { const w = coHireOK(s, a.job, f); h += coHireBox({ job: a.job, t: `${CO_JOBS[a.job]} 뽑기`, ok: !w, why: w, btn: coHireFull(s, t, f, a.job, rid) ? '바꿔 뽑기' : '뽑기', run: s => { fireEvent(s, 'co_hire', { job: a.job, f, rid }); return ''; } }, sn < 99 ? `빈자리 ${sn}명` : ''); }
      }
      continue;
    }
    //   v368: 여러 명 팀 — 팀장 · 팀원 (팀장으로 · 내보내기) · 뽑기 줄. 맡은 일이 많으면 묶음 제목에 '업무 과중' (숫자 없이 — 사용자 2026-12-17 답 4)
    if (CO_MULTI.includes(a.job)) {
      //   v384: 사무실마다 팀 하나 — 맡은 그룹 · 작품 줄 → 팀장 → 팀원 → 이 팀에 뽑기
      const P = coTmPlan(s, t, f, a.job), many = P.T.length > 1;
      for (const y of P.T) {
        const L = y.L, H = y.H, sn = coTmFree(s, t, f, a.job, P.T, y), rid = many ? y.rid : undefined;
        const [hd, op] = sec(`st:${f}:${a.job}${many ? ':' + y.rid : ''}`, U.esc(coTmN(t, f, a.job, y.rid)), `${L.length}명${sn < 99 ? ` · 빈자리 ${sn}명` : ''}`, coTmOver(a.job, y) ? CO_OV_W : '');
        h += hd;
        if (!op) continue;
        if (a.job === 'pd' ? y.R : coTwHas(f, a.job) && L.length) { const v = a.job === 'pd' ? coPdAct(s, t, f, y) : coTwAct(s, t, f, a.job, y); h += actRow({ emo: v.emo, t: v.t, h: v.h, opts: [{ btn: v.btn, ok: true, ui: v.ui }] }); }
        if (H) h += actRow({ who: H.id, t: who(H), tag: '팀장', ntag: rvCTag(s, H), h: coStaffLine(H), opts: [fire(H)] });
        for (const x of L.filter(z => z !== H).sort((p, q) => coHeadLv(q) - coHeadLv(p))) h += actRow({ who: x.id, t: who(x), ntag: rvCTag(s, x), h: coStaffLine(x), opts: [{ btn: '팀장으로', ok: true, run: s => coHeadSet(s, coT(s), f, a.job, x) }, fire(x)] });
        h += coHireBox(many ? Object.assign({}, a, { btn: coHireFull(s, t, f, a.job, rid) ? '바꿔 뽑기' : '뽑기', run: s => { fireEvent(s, 'co_hire', { job: a.job, f, rid }); return ''; } }) : a, sn < 99 ? `빈자리 ${sn}명` : ''); // v386: 뽑기 줄은 팀 안의 점선 상자
      }
      continue;
    }
    const [hd, op] = sec(`st:${f}:${a.job}`, CO_TEAM_N[a.job], `${coStaff(s, a.job, f).length}명`);
    h += hd + (op ? actRow(a.who ? Object.assign({}, a, { tag: '팀장' }) : a) : '');
  }
  const tr = rows.find(a => a.job === 'trainer');
  const TT = tr ? coTms(s, t, f, 'trainer') : [];
  for (const y of TT) {
    //   v387: 업무 과중인 분야 (그 분야 트레이너 한 사람 몫이 20명을 넘음)는 묶음 제목 · 분야 제목 · 그 트레이너 줄에 '업무 과중' · 줄 끝에 그 분야 배우는 사람 수
    //   v402: 커리큘럼이 있으면 사람마다 다르다 (ovx)
    const ovx = x => coTrOver(s, t, f, x.co.k, x), ovk = {}; for (const x of y.L) if (x.co.job === 'trainer') ovk[x.co.k] = ovk[x.co.k] || ovx(x);
    const many = TT.length > 1, k1 = many ? ':' + y.rid : '', L = y.L, hd0 = y.H, [hd, op] = sec(`st:${f}:trainer${k1}`, U.esc(coTmN(t, f, 'trainer', y.rid)), `${L.length}명 · 빈자리 ${coTmFree(s, t, f, 'trainer', TT, y)}명`, Object.values(ovk).some(Boolean) ? CO_OV_W : '');
    h += hd;
    if (op) {
      { const r = cuCRow(s, t, f); if (r) h += actRow(r); } // v402
      const mg = x => x.co.job === 'tmgr', mL = L.filter(mg), mo = mL.length && cuCPer(s, t, f) > CU.m, lnX = x => mg(x) ? coStaffLine(x) : coTrLine(s, t, f, x), ntX = x => (mg(x) ? mo : ovx(x)) ? CO_OV_W : rvCTag(s, x);
      if (hd0) h += actRow({ who: hd0.id, t: `${coStaffN(hd0)} · ${who(hd0)}`, tag: '팀장', ntag: ntX(hd0), h: lnX(hd0), opts: [fire(hd0)] });
      for (const x of mL) if (x !== hd0) h += actRow({ who: x.id, t: `${coStaffN(x)} · ${who(x)}`, ntag: ntX(x), h: lnX(x), opts: [{ btn: '팀장으로', ok: true, run: s => coHeadSet(s, coT(s), f, 'trainer', x) }, fire(x)] });
      for (const k of CO_TR_FIELDS.concat([...new Set(L.map(x => x.co.k))].filter(k => k && !CO_TR_FIELDS.includes(k)))) {
        const T = L.filter(x => x.co.job === 'trainer' && x.co.k === k && x !== hd0).sort((a, b) => teachLv(b, k) - teachLv(a, k)); if (!T.length) continue;
        const gk = `trf-${f}-${k}${k1}`, o2 = !!UI.openGroups[gk];
        h += `<div class="sec-h tog dict-sub" data-grp="${gk}">${o2 ? '▾' : '▸'} ${trFieldN(k)} (${T.length}명)${ovk[k] ? ` <span class="tag neg">${CO_OV_W}</span>` : ''}</div>`;
        if (o2) h += `<div class="dict-subb">` + T.map(x => actRow({ who: x.id, t: who(x), ntag: ovx(x) ? CO_OV_W : rvCTag(s, x), h: coTrLine(s, t, f, x), opts: [{ btn: '팀장으로', ok: true, run: s => coHeadSet(s, coT(s), f, 'trainer', x) }, fire(x)] })).join('') + `</div>`;
      }
      h += coHireBox(many ? coTrHireAt(s, t, f, y.rid, tr) : tr, `빈자리 ${coTmFree(s, t, f, 'trainer', TT, y)}명`);
      { const r = rows.find(a => a.job === 'tmgr'); if (r) h += coHireBox(many ? Object.assign({}, r, { run: s => { fireEvent(s, 'co_hire', { job: 'tmgr', f, rid: y.rid }); return ''; } }) : r, r.h); }
    }
  }
  const P = rows.filter(a => a.job === 'prod' || a.job === 'edit');
  if (P.length) {
    const PL = P.flatMap(a => coStaff(s, a.job, f)), [hd, op] = sec(`st:${f}:solo`, '개인 활동', `${PL.length}명`);
    h += hd;
    if (op) for (const a of P) {
      const ER = a.job === 'edit' && f === 'mcn' ? edCoRows(s) : [], no = ER.filter(q => !q.e).map(q => `「${q.x.n}」`); // v405
      h += coStaff(s, a.job, f).map(x => { const G = a.job === 'prod' ? pdCoG(t, x) : [], R = ER.filter(q => q.e && q.e.id === x.id), N = G.map(g => g.name), ov = a.job === 'prod' && pdCoOv(s, t, x) < 1 || R.length && R[0].ov < 1; return actRow({ who: x.id, t: `${CO_JOBS[a.job]} · ${who(x)}${N.length ? ` · ${N.map(n => `「${n}」`).join(' ')} 전담` : ''}`, ntag: ov ? CO_OV_W : rvCTag(s, x), h: coStaffLine(x) + (R.length ? ` · ${edCoTx(R)}` : ''), opts: [fire(x)] }); }).join('');
      h += coHireBox(a, `빈자리 ${coStaffSeat(s, t, f, a.job)}명${a.job === 'edit' ? ` · 크리에이터 ${coCrs(s).length}명${no.length ? ` · 편집자 없음 ${no.join(' ')}` : ''}` : ''}`);
    }
  }
  return h;
}
// v366: 팀장 — 플레이어가 고른 사람 (t.f[f].heads), 고르지 않았거나 떠났으면 그 일 실력이 가장 높은 사람 (같으면 오래 일한 사람). v366엔 효과가 없었다 (표시만 — 기획-v366.md 18)
//   v368: 팀마다 그 일의 실력 (마케팅 사업 · A&R 곡 보는 눈 · 기획 PD 가장 잘 보는 눈 · 공연 기획 연출 · 캐스팅 디렉터 스카우트)
//   v402: 트레이닝 팀장은 트레이너 · 매니저 모두 스카우트로 (사용자 2026-12-23: "평가 높음+스카우트 특기 레벨을 기준으로" — 세계 회사는 v401부터 lead.js ldTopSk)
function coHeadLv(x) { const c = x.co, j = c.job; return coTeamOf(j) === 'trainer' ? lv(x, 'scout') : j === 'mkt' ? lv(x, 'biz') : j === 'anr' ? earLv(x, 'compose') : j === 'pd' ? Math.max(...CO_PD_KS.map(k => coEyeFn('pd', k)(x, k))) : j === 'live' ? lv(x, 'direct') : j === 'cast' || j === 'hf' ? lv(x, 'scout') : 0; }
//   자동으로 정한 팀장도 적어 둔다 (더 잘 가르치는 사람이 새로 와도 팀장이 바뀌지 않게 — 그 사람이 떠나면 다시 고른다)
//   v384: 팀장은 사무실마다 한 명 — 그 사람이 앉은 팀 (coTms)의 팀장이 된다. 자동으로 정한 팀장은 달마다 한 번 적는다 (coTmSync)
function coHeadSet(s, t, f, job, x, au) { // au: 평가로 저절로 바뀐 것 (review.js) — 소문이 나지 않는다
  const F = t.f[f], T = F && x.co && coTeamOf(x.co.job) === job ? coTms(s, t, f, job) : [], y = T.find(z => z.L.includes(x)); if (!y) return '';
  const np = au ? '' : npCoUp(s, t, f, job, y.L.filter(z => !z.co.hdv), x, coHeadLv); // v430 (nepo.js)
  if (y.R) y.R.hd = x.id;
  if (y === T[0] || !y.R) (F.heads = F.heads || {})[job] = x.id;
  return `${josa(x.name, '이가')} ${coTmN(t, f, job, y.rid)} 팀장을 맡는다.${np}`;
}
// 크리에이터 탭 (MCN): 영입 제안 · 합동 콘텐츠 · 소속 크리에이터 목록
// 영입 제안 · 크리에이터 활동 줄 (v241: 사무실 할 일에서도 쓴다)
function coCrActs(s, t) {
  const L = coCrs(s), w = coMcnWhy(s, t);
  // 영입 제안 줄에서 바로 자동을 켜고 끈다 (v178, 오디션 줄처럼). 켜면 회사 몫은 25%로 시작하고, 자동 탭에서 바꾼다
  const AU = coAuto(t), au = AU.on.mcn;
  return [{ now: !w, chip: '영입 제안 가능', t: '영입 제안 보내기', h: `크리에이터 ${L.length}명 · 3개월에 한 번${au ? ` · 자동: 회사 몫 ${pctN(au)}로 제안` : ''}`, why: w, opts: [
    { btn: '보내기', on: true, ok: !w, run: s => { fireEvent(s, 'co_mpick', {}); return ''; } },
    { btn: au ? '🔁 자동 켜짐' : '🔁 자동', on: !!au, ok: true, run: () => { AU.on.mcn = au ? 0 : CO_MCN_CUTS[1]; return ''; } }] }].concat(pvCoRow(s, t, 'mcn') || [], coMcnActs(s, t)); // v397: 활동 방침
}
function coTabCr(s, t) {
  const L = coCrs(s), A = coCrActs(s, t);
  let h =`<div class="sec-h">할 수 있는 일</div>` + A.map(actRow).join('');
  h += `<div class="sec-h">크리에이터 ${L.length}명 <span class="n">구독자 합 ${fmtFans(L.reduce((a, x) => a + x.yt.subs, 0))}</span></div>`;
  if (!L.length) return h + `<div class="muted">아직 소속 크리에이터가 없다.</div>`;
  return h + L.slice().sort((a, b) => b.yt.subs - a.yt.subs).map(x => actRow({ who: x.id, t: coCrLabel(s, x), tag: milTxt(s, x.id, x) /* v461 */, h: `구독자 ${fmtFans(x.yt.subs)} (계약 뒤 ${sgnFans(x.yt.subs - x.co.subs0)})${coMFind(s) ? ` · 앞으로 1년 ${coMFindSee(s, x)[1]}` : ""} · 회사 몫 ${pctN(x.co.cut)} · ${x.co.left > 0 ? `계약 ${x.co.left}개월 남음` : "재계약 이야기 중"}`, ok: true, danger: true, btn: '계약 끝내기', confirm: `${josa(mcnCrName(x), '과와')}의 계약을 끝낼까요?`, run: s => { coMcnRelease(s, t, x); return `${josa(mcnCrName(x), '과와')}의 계약을 끝냈다.`; } })).join('');
}

// ───── 자동 (회사 창 🔁 자동 탭) ─────
// 시작만 대신 한다: 오디션 창·기획 회의·영입 후보 창을 열어 줄 뿐, 누구를 뽑고 무엇을 만들지는 언제나 내가 고른다
// t.auto = { on: { music, vidol, video, anime: 켬/끔, mcn: 고른 회사 몫(0이면 끔) }, nx: { 분야: 다음에 열 수 있는 달 }, want: { video, anime: 작품이 끝나서 기획 회의를 열 차례 }, q: { 분야: 자동으로 열어 둔 창 } }
// 오디션: 3개월마다, 자본금이 오디션 비용 + 꼭 나가는 돈 6개월치 이상일 때 · 기획 회의: 작품이 끝날 때마다, 만드는 작품이 없으면 3개월마다 · 영입 후보: 3개월마다
const CO_AUTO_RES = 6;
function coAuto(t) { const A = t.auto = t.auto || {}; A.on = A.on || {}; A.nx = A.nx || {}; A.want = A.want || {}; A.q = A.q || {}; return A; }
function coAutoAudLine(s, t, f) { return CO_AUD_COST[coTier(t, f)] + coFixed(s, t, f) * CO_AUTO_RES; }
function coVAutoGens(t) { return t.groups.filter(g => g.kind === 'vt' && g.debuted); }
// 그 회사 자동 탭에서 켜져 있는 것 수
// v178: 분야 이름이 아닌 자동 스위치가 어느 회사 것인지 (MCN 합동 콘텐츠 · 굿즈 · 개인 행사, 기획사 프로젝트 그룹)
const CO_AUTO_KF = { mcoll: 'mcn', mgoods: 'mcn', mevent: 'mcn', edit: 'mcn', proj: 'music' };
// 편집자가 모자란가: 맡은 편집자가 없는 채널을 한 달 14편씩 나눠 맡을 사람 수 (v501 edteam.js edCoNeed — EDX.on 0이면 다섯 명마다)
// v366: CEO가 더 데려올 크리에이터 수 (크리에이터 ≤ 편집자 × 5 — 편집자가 없거나 꽉 차면 먼저 편집자를 뽑는다: ceoEdWant)
// v496: 편집자가 맡을 수 있는 채널 수를 넘어도 데려온다 — 넘친 채널은 스스로 편집하고 (맡은 편집자는 한도까지만 — 과중이 아니다), 편집자는 제 월급을 벌어 줄 때 뽑는다
//   편집 지원이 없으면 크리에이터가 덜 온다 (ac — 남는 편집자 자리가 없을 때) · 재계약을 덜 한다 (st — 맡은 편집자가 없는 채널)
const CO_CRX = { room: 6, pay: 1, ac: 0.1, st: 0.2 };
function coCeoCrRoom(s, t) { if (EDX.on) return CO_CRX.room; return coStaff(s, 'edit', 'mcn').length * CO_ED_PER - coCrs(s).length; }
// 편집자 한 명이 더 벌어 줄 달마다의 회사 몫: 아직 편집자가 없는 채널 가운데 많이 벌어 주는 순서로 한 달 편수가 찰 때까지
//   편집으로 더 자라는 만큼 (광고 · 후원 몫 + 광고 영업 수수료) + v501: 맡은 편집자가 있어 재계약을 더 하는 만큼 (CO_CRX.st × 그 채널에서 버는 돈)
//   빠른 영상 업로드 채널이 기다리면 새 편집자는 그 채널 하나만 맡는다 (edteam.js edPlan) · 복무 중인 채널은 세지 않는다
function coEdWorth(s, t, lvl) {
  const g = Math.pow(10, edPart(lvl, null, 1, coEditRm(t)) / 24) - 1; let room = Math.floor(EDX.cap * edCoMul(s) + 1e-9), a = 0;
  const Q = edCoRows(s).filter(q => !q.e && s.people[q.x.id] && !milOn(s, q.x.id, s.people[q.x.id])), GR = Q.filter(q => q.x.gr);
  const V = (GR.length ? GR : Q).map(q => [q.x.u, s.people[q.x.id]]).filter(([, x]) => x.yt && x.co).map(([u, x]) => [u, (Math.max(x.yt.subs, x.yt.tg || 0) * g + x.yt.subs * CO_CRX.st) * ((x.yt.mode === 'vt' ? VT_INC : 4 * YT_INC) * x.co.cut + CO_MADS)]).sort((p, q) => q[1] - p[1]);
  for (const [u, v] of V) if (u <= room) { room -= u; a += v; } return a;
}
//   CEO가 편집자를 더 뽑을 때: 모자라거나 · 하나도 없거나 · 크리에이터가 꽉 차 더 데려올 수 없을 때 (조언자 확인 — 편집자 × 5에서 영영 멈추지 않게)
function ceoEdWant(s, t) { if (EDX.on) { const L = coStaff(s, 'edit', 'mcn'), v = L.length ? L.reduce((a, x) => a + lv(x, 'edit'), 0) / L.length : 45 + 5 * coTier(t, 'mcn'); return coEdNeed(s, t) > 0 && coEdWorth(s, t, v) >= coStaffSal('edit', 'mcn', v) * CO_CRX.pay; } return coEdNeed(s, t) > 0 || !coStaff(s, 'edit', 'mcn').length || coCeoCrRoom(s, t) <= 0; }
// v366: 등급별 편집자 수 상한은 없앴다 — 크리에이터 5명에 한 명 (CO_ED_PER)
function coEdNeed(s, t) { if (EDX.on) return edCoNeed(s); return Math.ceil(coCrs(s).length / CO_ED_PER) - coStaff(s, 'edit', 'mcn').length; }
function coAutoXN(A, f) { return Object.keys(CO_AUTO_KF).filter(k => A.on[k] && (f ? CO_AUTO_KF[k] === f : true)).length + (f && A.on['bld_' + f] ? 1 : 0); } // v241: 자동 증축 스위치는 사옥 주인 회사 것
function coGAutoN(L) { return L.reduce((a, g) => a + (g.auto && g.auto.goods ? 1 : 0) + (g.auto && g.auto.live ? 1 : 0), 0); }
function coAutoNF(t, f) { const A = coAuto(t); return (f === 'music' ? coGAutoN(coGActGrps(t)) : 0) + (A.on[f] ? 1 : 0) + ((f === 'music' || f === 'vidol') && coTrAutoOn(A, f) ? 1 : 0) + (f === 'vidol' ? coVAutoGens(t).reduce((a, g) => a + (g.auto && g.auto.goods ? 1 : 0) + (g.auto && g.auto.live ? 1 : 0), 0) : 0) + coAutoXN(A, f); }
function coAutoN(t) { const A = coAuto(t); return coGAutoN(coGActGrps(t)) + Object.keys(A.on).filter(k => A.on[k] && t.f[k]).length + coVAutoGens(t).reduce((a, g) => a + (g.auto && g.auto.goods ? 1 : 0) + (g.auto && g.auto.live ? 1 : 0), 0) + Object.keys(CO_AUTO_KF).filter(k => A.on[k] && t.f[CO_AUTO_KF[k]]).length + coBlds(t).filter(b => A.on['bld_' + b]).length; }
// 자동으로 연 창은 내가 답한 달부터 3개월을 센다 (다른 창이 먼저 떠서 늦게 열려도 곧바로 또 열리지 않게)
function coTrAutoOn(A, f) { const v = A.on['trainer_' + f]; return v == null ? !!A.on.trainer : !!v; }
function coAutoQ(s, A, f, id, d) { A.q[f] = id; A.nx[f] = s.t + 3; queueEv(s, id, 0, Object.assign({}, d, { au: f }), true); }
// v181: 자동으로 열어 둔 창(d.au = 자동 스위치)이 아직 뜨기 전에 그 자동을 끄면 띄우지 않고 버린다
// 예전엔 자동이 미리 줄 세워 둔 '영입 후보' 창이, 자동을 끈 다음 달에도 그대로 떴다
function coAutoLive(s, k) { if (!coOn(s)) return false; const A = coAuto(coT(s)); return /^trainer_/.test(k) ? coTrAutoOn(A, k.slice(8)) : /^cast_/.test(k) ? !!A.on[k.slice(5)] : !!A.on[k]; } // v386: cast_ — 그 분야 자동 오디션을 따라간다
function coAutoStale(s, q) { return !!(q && q.d && q.d.au && !coAutoLive(s, q.d.au)); }
function coAutoPrune(s) {
  if (!coOn(s)) return;
  const A = coAuto(coT(s)), n0 = s.queue.length;
  s.queue = s.queue.filter(q => { if (!coAutoStale(s, q)) return true; if (A.q[q.d.au] === q.id) delete A.q[q.d.au]; return false; });
  return s.queue.length !== n0;
}
function coAutoMonth(s, t) {
  const A = coAuto(t);
  coAutoPrune(s);
  for (const f in A.q) { if (A.q[f] === 'co_aud_pick' ? coAudBusy(s, f) : hasQ(s, A.q[f])) A.nx[f] = s.t + 3; else delete A.q[f]; }
  // v188: 자본금이 바닥난 회사만 자동을 쉰다 (예전엔 회사 하나만 바닥나도 그룹 전체 자동이 멈췄다)
  const neg = f => coM(t, f) < 0;
  // 자리가 꽉 찼으면 자동을 끌지 한 번 묻는다 (v131). 자리가 다시 나면 다음에 꽉 찰 때 또 묻는다
  A.full = A.full || {};
  // v169: CEO가 맡은 회사는 자동을 쓰지 않는다 (CEO가 직접 한다). CEO가 떠나면 예전 자동 설정이 다시 돈다
  const TF = coTrFields(t).filter(f => !coCeo(t, f) && !neg(f));
  // v241: 자동 증축 — 스위치를 켠 사옥은 자리가 모자라면 한 달에 한 번 알맞은 방을 넓히거나 들인다 (CEO가 맡은 사옥은 ceoManage가 한다)
  for (const b of coBlds(t)) if (A.on['bld_' + b] && !coCeo(t, b) && !neg(b)) coBldAutoGrow(s, t, b, coBldKeep(s, t, b));
  const fullAsk =(k, full, x) => { if (!A.on[k] || !full) { A.full[k] = false; return; } if (!A.full[k] && !hasQ(s, 'co_auto_full')) { A.full[k] = true; queueEv(s, 'co_auto_full', 0, Object.assign({ k }, x || {})); } };
  // v189: 연습실 정원이 차도 자동 오디션을 끌지 묻는다 (대형은 연습생 자리 제한이 없다)
  //   v366: 연습생 · 트레이너 수 한도는 방 자리뿐 — 연습실 · 트레이너가 앉을 방이 꽉 찼을 때만 묻는다
  for (const f of TF) fullAsk(f, coBldFull(s, t, f), { room: 1 });
  for (const f of TF) { const k = 'trainer_' + f; if (A.on[k] == null && A.on.trainer) A.on[k] = true; fullAsk(k, coStaffSeat(s, t, f, 'trainer') <= 0, { f }); }
  for (const f of TF) if (A.on[f] && (A.nx[f] || 0) <= s.t && !coAudWhy(s, f) && !coBldFull(s, t, f) && coM(t, f) >= coAutoAudLine(s, t, f)) coAutoQ(s, A, f, 'co_aud_pick', { f });
  // 트레이너 뽑기 (v131): 자리가 비어 있고, 자본금이 꼭 나가는 돈 6개월치 이상일 때 3개월마다 '어떤 트레이너를 뽑을까?' 창을 연다
  //   v366: 방이 꽉 찼으면 자동으로 열지 않는다 (바꿔 뽑기 창이 석 달마다 뜨지 않게)
  for (const f of TF) { const k = 'trainer_' + f; if (coTrAutoOn(A, f) && (A.nx[k] || 0) <= s.t && !coHireOK(s, 'trainer', f) && coStaffSeat(s, t, f, 'trainer') > 0 && coM(t, f) >= coFixed(s, t, f) * CO_AUTO_RES) coAutoQ(s, A, k, 'co_hire_tf', { f }); }
  //   v386: 자동 오디션이 켜진 분야는 지난 공개 오디션 1차 (a1)가 디렉터 수 × 30을 넘으면 석 달마다 '캐스팅 디렉터 뽑기' 창을 연다 (CEO의 한 명 더와 같은 조건)
  for (const f of TF) { const k = 'cast_' + f, n = coStaff(s, 'cast', f); if (A.on[f] && coFdKs(f) && n.length && (t.f[f].a1 || 0) > coCastCap(s, f, n) && (A.nx[k] || 0) <= s.t && !coHireOK(s, 'cast', f) && coStaffSeat(s, t, f, 'cast') > 0 && coM(t, f) >= coFixed(s, t, f) * CO_AUTO_RES && coStaffHas(s, 'cast')) coAutoQ(s, A, k, 'co_hire', { job: 'cast', f }); }
  for (const [f, L, why, ev] of [['video', t.vw, coVWhy, 'co_vplan'], ['anime', t.aw, coAWhy, 'co_aplan']]) {
    if (!t.f[f] || !A.on[f] || coCeo(t, f) || neg(f) || why(s, t)) continue;
    //   v349: 공개를 기다리거나 창고에 있는 작품은 만드는 중으로 세지 않는다 (studio.js coBusy)
    //   v384: 일이 없는 기획 팀이 있으면 (없으면 위 why에서 걸린다)
    if (A.want[f] || (A.nx[f] || 0) <= s.t) { A.want[f] = false; coAutoQ(s, A, f, ev, {}); }
  }
  // v366: 크리에이터는 수 한도가 없어 '자리가 꽉 찼다'를 묻지 않는다
  if (t.f.mcn && A.on.mcn && !coCeo(t, 'mcn') && !neg('mcn') && (A.nx.mcn || 0) <= s.t && !coMcnWhy(s, t)) coAutoQ(s, A, 'mcn', 'co_mscout', { cut: A.on.mcn });
  // MCN 행동 (v178): 합동 콘텐츠 · 굿즈 판매는 창 없이 바로 (기록만), 개인 행사는 누구 것을 열지 고르는 창을 연다
  if (t.f.mcn && !coCeo(t, 'mcn') && !neg('mcn')) {
    const res = coFixed(s, t, 'mcn') * CO_AUTO_RES, mo = coM(t, 'mcn');
    if (A.on.mcoll && !coMcnCollWhy(s, t) && mo >= CO_MCOLLAB + res) addRes(s, coMcnCollab(s, t), '', 'mcn');
    if (A.on.mgoods && !coMcnGoodsWhy(s, t) && coM(t, 'mcn') >= coMcnGoodsCost(s) + res) addRes(s, coMcnGoods(s, t), '', 'mcn');
    if (A.on.mevent && (A.nx.mevent || 0) <= s.t && !coMcnEventWhy(s, t) && coM(t, 'mcn') >= CO_MEVENT_MIN + res) coAutoQ(s, A, 'mevent', 'co_mevent', {});
  }
  // 편집자 뽑기 (v178, 트레이너 뽑기처럼): 월급만큼 벌어 줄 채널이 남아 있고 (v501 — CEO와 같은 ceoEdWant) 자본금이 꼭 나가는 돈 6개월치 이상이면 3개월마다 지원자 창을 연다
  if (t.f.mcn && A.on.edit && !coCeo(t, 'mcn') && (A.nx.edit || 0) <= s.t && ceoEdWant(s, t) && coStaffSeat(s, t, 'mcn', 'edit') > 0 && !coHireOK(s, 'edit', 'mcn') && coM(t, 'mcn') >= coFixed(s, t, 'mcn') * CO_AUTO_RES) coAutoQ(s, A, 'edit', 'co_hire', { job: 'edit', f: 'mcn' });
  // 프로젝트 그룹 (v178): 만들 수 있게 되면 멤버를 고르는 창을 연다 (고르지 않고 닫아도 된다)
  if (t.f.music && A.on.proj && !coCeo(t, 'music') && (A.nx.proj || 0) <= s.t && !coProjWhy(s, t) && coM(t, 'music') >= coFixed(s, t, 'music') * CO_AUTO_RES) coAutoQ(s, A, 'proj', 'co_proj', {});
  // 기수 굿즈 · 3D 라이브 (피드백 31): 할 수 있게 되고, 자본금이 비용 + 꼭 나가는 돈 6개월치 이상이면 바로 한다 (창 없이 기록만)
  for (const g of coCeo(t, 'vidol') ? [] : coVAutoGens(t)) {
    const au = g.auto || {}, res = coFixed(s, t, 'vidol') * CO_AUTO_RES;
    if (au.goods && !coVGoodsWhy(s, t, g) && coM(t, 'vidol') >= coVGoodsCost(s, g) + res) addRes(s, coVGoods(s, t, g), '', 'vidol');
    // v208: 3D 라이브는 창 없이 열지 않고 기획 창을 띄운다 (고르는 건 대표가 직접). 그만두면 6개월 동안 다시 띄우지 않는다
    if (au.live && !coVLiveWhy(s, t, g) && coM(t, 'vidol') >= CO_VLIVE.cost + res && !(g.vlAsk > s.t) && !coGQ(s, 'co_vl_plan', g.id)) { g.vlAsk = s.t + 3; queueEv(s, 'co_vl_plan', 0, { gid: g.id, gau: 1 }, true); }
  }
  // 기획사 그룹 굿즈 · 단독 콘서트 (v179): 기수 굿즈 · 3D 라이브와 같다 (창 없이 기록만)
  for (const g of coCeo(t, 'music') ? [] : coGActGrps(t)) {
    const au = g.auto || {}, res = coFixed(s, t, 'music') * CO_AUTO_RES;
    if (au.goods && !coGGoodsWhy(s, t, g) && coM(t, 'music') >= coGGoodsCost(s, g) + res) addRes(s, coGGoods(s, t, g), '', 'music');
    // v208: 아이돌 단독 콘서트도 기획 창(공연장부터)을 띄운다 (고르는 건 대표가 직접)
    if (au.live && g.kind === 'idol' && typeof ccWhy === 'function') { if (!ccWhy(s, t, g) && coM(t, 'music') >= ccCostMin(s, 0) + res && !(g.ccAsk > s.t) && !coGQ(s, 'co_cc_venue', g.id)) { g.ccAsk = s.t + 3; queueEv(s, 'co_cc_venue', 0, { gid: g.id, gau: 1 }, true); } }
    else if (au.live && !coGLiveWhy(s, t, g) && coM(t, 'music') >= CO_GLIVE.cost + res) addRes(s, coGLive(s, t, g, true), '', 'music');
  }
}
function coTabAuto(s, t, f) {
  const has = x => f ? f === x : !!t.f[x];
  const A = coAuto(t), R = [], fs = coTrFields(t).filter(x => !f || x === f), multi = fs.length > 1;
  const sw = (k, n, h) => ({ t: n, h, opts: [
    { btn: '켜기', on: !!A.on[k], ok: true, run: () => { A.on[k] = true; return ''; } },
    { btn: '끄기', on: !A.on[k], ok: true, run: () => { A.on[k] = false; return ''; } }] });
  for (const f of fs) R.push(sw(f, `${multi ? CO_FIELDS[f].n + ' ' : ''}오디션`, `${CO_AUD_CD}개월마다 · 자본금 ${fmtWon(coAutoAudLine(s, t, f))} 이상일 때`));
  for (const f2 of fs) R.push(sw('trainer_' + f2, `${multi ? CO_FIELDS[f2].n + ' ' : ''}트레이너 뽑기`, `3개월마다 (자리가 꽉 차 있어도 면접은 본다) · 자본금 ${fmtWon(coFixed(s, t) * CO_AUTO_RES)} 이상일 때`));
  if (has('video')) R.push(sw('video', '작품 기획 회의', '작품이 끝날 때마다 · 만드는 작품이 없으면 3개월마다'));
  if (has('anime')) R.push(sw('anime', '애니 기획 회의', '애니가 끝날 때마다 · 만드는 애니가 없으면 3개월마다'));
  if (has('mcn')) R.push({ t: '영입 후보', h: '3개월마다 · 고른 회사 몫으로 제안', cls: 'act-wrap', opts: [{ btn: '끄기', on: !A.on.mcn, ok: true, run: () => { A.on.mcn = 0; return ''; } }].concat(CO_MCN_CUTS.map(c => ({ btn: `몫 ${pctN(c)}`, on: A.on.mcn === c, ok: true, run: () => { A.on.mcn = c; return ''; } }))) });
  if (has('music')) R.push(sw('proj', '🔀 프로젝트 그룹', '만들 수 있게 되면 (1년에 한 번) 멤버를 고르는 창을 연다'));
  if (has('mcn')) R.push(sw('mevent', '개인 행사', '6개월마다 · 누구 행사를 열지 고르는 창을 연다'));
  if (has('mcn')) R.push(sw('edit', '편집자 뽑기', `3개월마다 · 편집자 없는 채널이 월급보다 더 벌어 줄 때 · 자본금 ${fmtWon(coFixed(s, t, 'mcn') * CO_AUTO_RES)} 이상일 때`));
  if (!f || f === coMainF(t)) R.push(sw('rv', '업무 평가', '해마다 12월 · 창 없이 올해 실적대로 등급을 주고 월급을 올린다')); // v400
  let h = `<div class="sec-h">자동으로 열기</div>` + R.map(actRow).join('');
  // v241: 자동 증축 (사옥 주인 회사 창에만). 창 없이 바로 하고 기록만 남긴다
  { const b = f || coMainF(t); if (coBld(t, b) === b && coBldB(t, b)) h += `<div class="sec-h">사옥 자동</div>` + actRow(sw('bld_' + b, '자동 증축', `자리가 모자라면 알맞은 방을 넓히거나 들인다 · 한 달에 한 번 · 자본금 ${fmtWon(coBldKeep(s, t, b))} 넘게 남을 때만`)); }
  // MCN 활동 자동 (v178): 창 없이 바로 하고 기록만 남긴다
  if (has('mcn')) { const res = coFixed(s, t, 'mcn') * CO_AUTO_RES; h += `<div class="sec-h">크리에이터 활동 자동</div>` + actRow(sw('mcoll', '합동 콘텐츠', `6개월마다 · 크리에이터 두 명 이상 · 자본금 ${fmtWon(CO_MCOLLAB + res)} 이상일 때`)) + actRow(sw('mgoods', '굿즈 판매', `1년마다 · 구독자 5만 명이 넘는 크리에이터가 있으면 · 자본금 ${fmtWon(coMcnGoodsCost(s) + res)} 이상일 때`)); }
  // 기수마다 굿즈 · 3D 라이브 (데뷔한 기수만)
  const G = has('vidol') ? coVAutoGens(t) : [];
  if (G.length) {
    const gsw = (g, k, n, h) => ({ t: n, h, opts: [
      { btn: '켜기', on: !!(g.auto || {})[k], ok: true, run: () => { (g.auto = g.auto || {})[k] = true; return ''; } },
      { btn: '끄기', on: !(g.auto || {})[k], ok: true, run: () => { (g.auto = g.auto || {})[k] = false; return ''; } }] });
    const res = coFixed(s, t) * CO_AUTO_RES;
    h += `<div class="sec-h">기수 활동 자동</div>` + G.map(g => actRow(gsw(g, 'goods', `「${g.name}」 굿즈`, `6개월마다 · 자본금 ${fmtWon(coVGoodsCost(s, g) + res)} 이상일 때`)) + actRow(gsw(g, 'live', `「${g.name}」 3D 라이브 콘서트`, `1년마다 기획 창을 띄운다 · 멤버 모두 3D · 기수 구독자 ${fmtFans(CO_VLIVE.min)} 이상 · 자본금 ${fmtWon(CO_VLIVE.cost + res)} 이상일 때`))).join('');
  }
  // 그룹마다 굿즈 · 단독 콘서트 (v179, 데뷔한 그룹 · 밴드만)
  const GG = has('music') ? coGActGrps(t) : [];
  if (GG.length) {
    const gsw2 = (g, k, n, h) => ({ t: n, h, opts: [
      { btn: '켜기', on: !!(g.auto || {})[k], ok: true, run: () => { (g.auto = g.auto || {})[k] = true; return ''; } },
      { btn: '끄기', on: !(g.auto || {})[k], ok: true, run: () => { (g.auto = g.auto || {})[k] = false; return ''; } }] });
    const res = coFixed(s, t, 'music') * CO_AUTO_RES;
    h += `<div class="sec-h">그룹 활동 자동</div>` + GG.map(g => actRow(gsw2(g, 'goods', `「${g.name}」 굿즈`, `6개월마다 · 자본금 ${fmtWon(coGGoodsCost(s, g) + res)} 이상일 때`)) + actRow(gsw2(g, 'live', `「${g.name}」 단독 콘서트`, g.kind === 'idol' && typeof ccWhy === 'function' ? `1년마다 기획 창을 띄운다 · 앨범 ${CC_MIN.alb}장 · 그룹 팬 ${fmtFans(CC_MIN.fans)} 이상 · 자본금 ${fmtWon(ccCostMin(s, 0) + res)} 이상일 때` : `1년마다 · 그룹 팬 ${fmtFans(CO_GLIVE.min)} 이상 · 자본금 ${fmtWon(CO_GLIVE.cost + res)} 이상일 때`))).join('');
  }
  return h;
}

// ───── CEO (전문 경영인, v169) ─────
// 회사(모회사 · 자회사)마다 CEO를 한 명 둘 수 있다. CEO가 있으면 그 회사의 대표 일(회사 운영 · 영업 · 오디션 · 데뷔 · 앨범 · 직원 · 작품 기획 · 크리에이터 영입)은 CEO가 한다
// 나는 1인 주주(= 이사회)로서 경영 방향을 정하고, 해마다 1월에 성적을 보고 계속 맡길지 해임할지 정한다. 3월 결산 (배당)도 내가 정한다 (v487 shares.js)
// 기본급은 회사 크기와 사업 실력에 따라 오른다 (ceoPay). 계약할 때 보너스 방식(없음 · 목표 달성 · 이익 나눔)을 고른다
// CEO의 판단은 실력에 따라 꼼꼼해진다 (ceoEye: 판단마다 이 확률로 화면에 보이는 정보를 따져서 고르고, 아니면 대충 고른다)
const CEO_DIR = {
  grow: ['회사 키우기', '회사 운영에 가장 힘쓴다 (평판 ↑) · 꼭 나가는 돈 6개월치를 남기고 쓴다'],
  profit: ['돈 벌기', '행사 · 광고 영업에 가장 힘쓴다 (수입 ↑) · 꼭 나가는 돈 12개월치를 남기고 아껴 쓴다'],
  rookie: ['신인 키우기', '연습생 교육에 가장 힘쓴다 (연습생 성장 ↑) · 오디션을 자주 연다'],
};
const CEO_PLAN = { none: ['보너스 없음', 1, '원하는 기본급을 그대로 준다'], goal: ['목표 달성 보너스', 0.85, '기본급을 15% 깎는 대신, 한 해 순이익이 목표를 넘으면 원래 기본급 6개월치'], share: ['이익 나눔', 0.7, '기본급을 30% 깎는 대신, 한 해 순이익의 5%'] };
const CEO_SHARE = 0.05, CEO_GOAL_M = 6, CEO_CD = 6; // v406: 헤드헌팅 회사 수수료 (CEO_FEE)는 실제 서치펌으로 (searchfirm.js)
const CEO_CV = ['대형 기획사 본부장 출신', '음반 유통사 임원 출신', '광고 회사 대표 출신', '방송국 PD 출신', '경영 컨설턴트 출신', '중소 기획사 대표 출신', '게임 회사 사업 본부장 출신', '외국계 엔터 회사 지사장 출신', '공연 기획사 대표 출신', '투자 회사 심사역 출신'];
function coCeo(t, f) { const F = t && t.f && f && t.f[f]; return F && F.ceo ? F.ceo : null; }
function ceoP(s, C) { const x = C && s.people[C.id]; return x && x.alive !== false ? x : null; }
function ceoLv(s, C) { const x = ceoP(s, C); return x ? lv(x, 'biz') : 0; }
function ceoName(s, t, f) { const x = ceoP(s, coCeo(t, f)); return x ? x.name : 'CEO'; }
// v170: 회사 크기 × 실력. 같은 실력이라도 작은 회사는 많이 못 준다 (소형 300만 · 중형 600만 · 대형 1,500만이 실력 30 기준, 실력 60이면 2.2배 · 90이면 4.2배)
//   v353 (14-7): 분야 배율 (f — 배우 · CP · MCN은 수수료 회사라 음악 기획사보다 훨씬 적게 받는다. 바닥 180만). 세계 회사 (worldco.js wcoFixed)와 내 MCN · 내가 맡는 회사 같은 식. 첫 어림 — 14-11에서 맞춤
const CEO_PAY_S = [0, 300e4, 600e4, 1500e4], CEO_PAY_F = { actor: 0.2, cp: 0.2, mcn: 0.25, sf: 0.1 }, CEO_PAY_MIN = 180e4;
function ceoPay(tier, L, f) { const v = CEO_PAY_S[U.clamp(tier || 1, 1, 3)] * (0.6 + 0.4 * Math.pow(L / 30, 2)), m = f && CEO_PAY_F[f]; return Math.round((m ? Math.max(CEO_PAY_MIN, v * m) : v) / 10e4) * 10e4; }
function coCeoSal(t, f) { if (!t || !t.f) return 0; if (f) { const C = coCeo(t, f); return (C ? C.sal : 0) + (t.hire && f === coMainF(t) ? t.hire.sal : 0); } return coFields(t).reduce((a, k) => a + coCeoSal(t, k), 0); }
function ceoBizF(s, C) { return U.clamp(0.8 + ceoLv(s, C) / 100, 0.8, 1.8); }
function ceoEye(s, C) { return U.clamp((ceoLv(s, C) - 15) / 70 - ((C.mood == null ? 60 : C.mood) < 30 ? 0.1 : 0), 0.05, 0.95); }
// 경영 방향에 맞는 일은 온 힘(1), 나머지 일은 실력만큼 (0.37~0.68)
function ceoW(s, C, k) { return C.dir === k ? 1 : 0.35 + 0.35 * ceoEye(s, C); }
// v359 (14-7): 전문 CEO가 자기 경영 성향대로 움직인다 — 세계 회사 대표와 같은 배수 (worldco.js WCO_TDB). 새 숫자는 짓지 않는다 (첫 어림 — 14-11에서 맞춤)
//   성향 무게는 꼼꼼할 때 · 아닐 때 모두 걸고, 꼼꼼함 (ceoEye)은 정보가 정확한지만 가른다. 경영 방향 (C.dir)이 바탕이고 성향이 곱해진다 (사용자 v359 ③ 답 1 "추천대로 해")
//   ceoTdM 횟수 배수: 그 성향 ÷ 같은 분야 세계 회사들의 평균 (세계 wcoTdM과 같은 나눔) · ceoTdV 값: 그 성향의 값 (세계 wcoTdV와 같다). 성향이 없거나 세계 기록이 꺼져 있으면 1 · d (예전 그대로)
function ceoTdM(s, C, f, what) {
  const td = ceoTd(s, C), T = typeof WCO_TDB !== 'undefined' ? WCO_TDB[what] : null;
  if (!td || !T || typeof wcoOn !== 'function' || !wcoOn(s) || !CO_WKD[f]) return 1;
  return (T[td] != null ? T[td] : 1) / wcoTdAvg(s, CO_WKD[f], what);
}
function ceoTdV(s, C, what, d) { const td = ceoTd(s, C), T = typeof WCO_TDB !== 'undefined' ? WCO_TDB[what] : null; return td && T && T[td] != null ? T[td] : d; }
// 꼭 나가는 돈을 몇 달 치 남기나: 경영 방향 (돈 벌기 12 · 그 밖 6) × 성향 (세계 회사가 배당 전에 남기는 돈의 배수 WCO_TDB.bf — 안정형 · 저비용형 1.25 · 공격 투자형 0.75)
function ceoResM(td, dir) { const B = typeof WCO_TDB !== 'undefined' ? WCO_TDB.bf : null; return Math.round((dir === 'profit' ? 12 : 6) * (td && B && B[td] ? B[td] : 1) * 10) / 10; }
function ceoRes(s, C) { return ceoResM(ceoTd(s, C), C.dir); }
// 경영 방향 글 (그 CEO의 실제 달로 — '꼭 나가는 돈 N개월치')
function ceoDirH(k, td, f) { return (f === 'sf' && k === 'profit' ? CEO_DIR[k][1].replace('행사 · 광고 영업', '의뢰 영업') : CEO_DIR[k][1]).replace(/\d+개월치/, () => `${String(ceoResM(td, k)).replace(/\.0$/, '')}개월치`); }
function ceoDirs(t, f) { return Object.keys(CEO_DIR).filter(k => k !== 'rookie' || coTrFields(t).includes(f)); }
function ceoMoodW(m) { return m >= 70 ? '의욕이 넘친다' : m >= 45 ? '무난하다' : m >= 25 ? '불만이 쌓였다' : '마음이 떠났다'; }
function ceoPlanText(C) { return C.plan === 'goal' ? `목표 달성 보너스 (한 해 순이익 ${fmtWon(C.goal || 0)} 이상이면 ${fmtWon(C.full * CEO_GOAL_M)})` : C.plan === 'share' ? `이익 나눔 (한 해 순이익의 ${pctN(CEO_SHARE)})` : '없음'; }
// 목표 순이익: 작년 순이익의 1.1배, 적어도 꼭 나가는 돈(CEO 월급 포함) 3개월치
function ceoGoal(s, t, f, add) { const F = t.f[f], net = F.lastY ? coBizNet(F.lastY) : 0; return Math.round(Math.max((coFixed(s, t, f) + (add || 0)) * 3, net * 1.1) / 1e6) * 1e6; }
// 해임 위로금 (상법 385조): 정당한 이유(지난 평가에서 목표 미달) 없이 임기 중에 해임하면 남은 임기 월급을 물어 준다. 이유가 있으면 3개월치
function ceoFireCost(s, t, f) {
  const C = coCeo(t, f), left = Math.max(1, C.end - s.t), bad = C.last && !C.last.hit;
  if (bad || left <= 3) return { v: C.sal * Math.min(3, left), why: bad ? '지난해 목표에 못 미쳐 해임할 이유가 있다 · 월급 3개월치' : '남은 계약 기간 월급' };
  return { v: C.sal * left, why: `목표를 지켰는데 임기 중에 해임하면 남은 ${left}개월치 월급을 물어 줘야 한다` };
}
function ceoFire(s, t, f) {
  const c = ceoFireCost(s, t, f), n = ceoName(s, t, f);
  coOut(t, c.v, 'CEO 해임 위로금', f); coCeoGone(s, t, true, f);
  return `「${coFName(t, f)}」 CEO ${josa(n, '을를')} 해임했다. 위로금 ${fmtWon(c.v)}.`;
}
function coCeoGone(s, t, quiet, f) {
  if (!t || !t.f) return '';
  if (!f) { for (const k of coFields(t)) coCeoGone(s, t, quiet, k); return ''; }
  const C = coCeo(t, f); if (!C) return '';
  const x = ceoP(s, C); delete t.f[f].ceo;
  if (x) x.job = '전 CEO';
  const tx = `${josa(x ? x.name : 'CEO', '이가')} 「${coFName(t, f)}」 CEO 자리에서 물러났다.`;
  if (!quiet) addLog(s, tx, 'career');
  return tx;
}
// CEO 후보: 회사가 클수록 실력 있는 사람이 온다. 원하는 기본급은 실력에 따라 (조금씩 다르게)
function ceoCand(s, t, f) {
  const k = coGrpTier(t, f), star = U.chance(0.04 + k * 0.04);
  const L = Math.round(U.clamp(U.int(16, 44) + (k - 1) * 13 + (star ? U.int(12, 25) : 0), 10, 95));
  //   v324: 사업 특기가 이 눈금에 가까운 일 없는 세계 사람 (npc.js wPosCeo — 실제 값 그대로). 없으면 예전처럼
  //   v358: 세계 사람이 없으면 후보도 없다 (예전에는 즉석에서 사람을 만들었다 — 사용자 규칙: 이름 없는 · 즉석 인물 금지)
  const x = typeof wPosCeo === 'function' ? wPosCeo(s, L) : null;
  if (!x) return null;
  for (const kk of learnedSkills(x)) { const sk = x.sk[kk]; sk.lv = Math.min(sk.lv, 100); sk.best = sk.lv; sk.pot = Math.max(sk.pot, sk.lv); }
  //   v358: 지어낸 출신 ('스타일' CEO_CV) 대신 그 사람의 실제 경영 성향 (worldco.js wcoTdOf — 사용자 v358 ③ 답 4)
  const r = typeof wOn === 'function' && wOn(s) && s.w.P ? s.w.P[x.id] : null;
  x.co = { role: 'cand', job: 'ceo', f, ask: Math.round(ceoPay(coGrpTier(t, f), lv(x, 'biz'), f) * U.fl(0.85, 1.2) / 10e4) * 10e4, td: r && typeof wcoTdOf === 'function' ? wcoTdOf(s, r) : null };
  return x;
}
// 인사팀 (캐스팅 디렉터): 그 회사나 모회사에 있으면 CEO도 찾아 준다 (수수료 없음)
//   v408: 서치펌은 자기 헤드헌터 가운데 가장 잘 보는 사람이
function ceoInHH(s, t, f) { if (f === 'sf') return coStaff(s, 'hf', 'sf').sort((a, b) => lv(b, 'scout') - lv(a, 'scout'))[0] || null; const one = x => coStaff(s, 'cast', x)[0]; return one(f) || one(coMainF(t)) || null; }
function ceoHireWhy(s, t, f) { const F = t.f[f]; if (coCeo(t, f)) return '이미 CEO가 있다'; if ((F.ceoCd || 0) > s.t) return `${F.ceoCd - s.t}개월 뒤에 다시 찾을 수 있다`; if (coM(t, f) <= 0) return '자본금이 없다'; return ''; }
E({
  id: 'co_ceo_pick', cat: 'CEO', tag: 'career',
  title: (s, d) => `「${coFName(coT(s), d.f)}」 CEO 후보`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); if (!t.f[d.f] || coCeo(t, d.f)) { d.skip = true; return; } d.ids = [0, 1, 2].map(() => ceoCand(s, t, d.f)).filter(Boolean).map(x => x.id).filter((id, i, a) => a.indexOf(id) === i); if (!d.ids.length) { d.skip = true; addLog(s, `「${coFName(t, d.f)}」 CEO를 맡을 만한 사람을 찾지 못했다.`); } t.f[d.f].ceoCd = s.t + CEO_CD; },
  text: (s, d) => { const h = ceoInHH(s, coT(s), d.f); return `${h ? `우리 회사 ${CO_JOBS[h.co.job]} ${josa(h.name, '이가')} CEO 후보 ${d.ids.length}명을 찾아왔다.` : `CEO 후보 ${d.ids.length}명이 나섰다.`}`; },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), coJobCols('ceo').concat([['td', '경영 성향'], ['ask', '원하는 기본급']]), '계약 이야기', coHw(s, d.f, 'CEO 후보', coJobKs('ceo'))); },
  ch: (s, d) => d.ids.map(id => s.people[id]).filter(x => x && x.co).map(x => ({ pid: x.id, row: Object.assign(coJobRow(s, x, 'ceo'), { td: [x.co.td || '', WCO_TD[x.co.td] || '-'], ask: [x.co.ask, `월 ${fmtWon(x.co.ask)}`] }), t: `${x.name} (${gNn(x)} · ${pAge(s, x)}세)`, h: `사업 ${lvi(x, 'biz')}${WCO_TD[x.co.td] ? ` · ${WCO_TD[x.co.td]}` : ''} · 원하는 기본급 월 ${fmtWon(x.co.ask)}`, f: s => { coClean(s, d.ids, [x.id]); fireEvent(s, 'co_ceo_deal', { f: d.f, id: x.id }); return ''; } })).concat([{ t: '뽑지 않는다', no: 1, f: s => { coClean(s, d.ids, []); return ''; } }]),
});
E({
  id: 'co_ceo_deal', cat: 'CEO', tag: 'career',
  title: (s, d) => `${josa(s.people[d.id] ? s.people[d.id].name : 'CEO', '과와')} 계약하기`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s), x = d.sf ? sfCeoMk(s, d) : s.people[d.id]; /* v406: 서치펌이 찾은 사람 */ if (!t.f[d.f] || !x || !x.co) d.skip = true; else d.goal = ceoGoal(s, t, d.f, Math.round(x.co.ask * CEO_PLAN.goal[1])); },
  text: (s, d) => { const x = s.people[d.id]; return `${x.name} · 사업 ${lvi(x, 'biz')}${WCO_TD[x.co.td] ? ` · ${WCO_TD[x.co.td]}` : ''}\n원하는 기본급 월 ${fmtWon(x.co.ask)}`; },
  form: (s, d) => {
    const t = coT(s), x = s.people[d.id], a = x.co.ask, sal = k => Math.round(a * CEO_PLAN[k][1] / 10e4) * 10e4;
    return [{ type: 'head', label: '계약 기간' }, ...[1, 2, 3].map(y => ({ k: 'yr', type: 'radio', v: String(y), on: y === 2, label: `${y}년` })),
      { type: 'head', label: '보너스 방식' }, ...Object.keys(CEO_PLAN).map(k => ({ k: 'plan', type: 'radio', v: k, on: k === 'goal', label: `${CEO_PLAN[k][0]} · 기본급 월 ${fmtWon(sal(k))}`, sub: k === 'goal' ? `한 해 순이익이 목표(올해 ${fmtWon(d.goal)})를 넘으면 ${fmtWon(a * CEO_GOAL_M)}` : CEO_PLAN[k][2] })),
      { type: 'head', label: '경영 방향' }, ...ceoDirs(t, d.f).map(k => ({ k: 'dir', type: 'radio', v: k, on: k === 'grow', label: CEO_DIR[k][0], sub: ceoDirH(k, x.co.td, d.f) }))];
  },
  cancel: (s, d) => { coClean(s, [d.id], []); return ''; },
  submit(s, d, v) {
    const t = coT(s), x = s.people[d.id], f = d.f;
    if (!x || !x.co || !t.f[f]) return { log: '' };
    const plan = CEO_PLAN[v.plan] ? v.plan : 'goal', yr = U.clamp(parseInt(v.yr, 10) || 2, 1, 3), dir = ceoDirs(t, f).includes(v.dir) ? v.dir : 'grow';
    const full = x.co.ask, sal = Math.round(full * CEO_PLAN[plan][1] / 10e4) * 10e4, td = x.co.td || null, fee = d.sf ? sfCeoSign(s, t, d, x, sal) : ''; if (fee == null) return { log: `${josa(x.name, '은는')} 그 사이 다른 회사로 갔다.` }; // v406
    x.co = null; x.job = `「${coFName(t, f)}」 CEO`;
    //   v324: 세계 사람이면 일하는 사람으로 (직원 채용과 같게)
    coWHired(s, x);
    if (typeof wOn === 'function' && wOn(s) && s.w.P[x.id]) msPersUp(s, s.w.P[x.id]); // v385
    t.f[f].ceo = { id: x.id, sal, full, plan, yr, dir, goal: d.goal, end: s.t + yr * 12, since: s.t, m: 0, mood: 60, td, rep0: t.f[f].rep };
    if (td && typeof wOn === 'function' && wOn(s) && s.w.P[x.id]) s.w.P[x.id].td = td; // v358: 세계 사람 카드의 경영 성향과 같게
    return { log: `${josa(x.name, '을를')} 「${coFName(t, f)}」 CEO로 뽑았다. ${yr}년 계약 · 기본급 월 ${fmtWon(sal)} · 보너스 ${CEO_PLAN[plan][0]} · 경영 방향 '${CEO_DIR[dir][0]}'.${fee}` };
  },
});
// v360: 입대할 때 · 군 복무 중 CEO가 떠났을 때 (coArmyCeoQ) — 'CEO 후보' · 'CEO와 계약하기'와 같고 그만두기가 없다. 후보가 없으면 직원이 대신 맡는다 (coArmyAct)
E({
  id: 'co_army_ceo', cat: 'CEO', tag: 'career',
  title: (s, d) => `「${coFName(coT(s), d.f)}」 CEO 후보${s.army ? ' (입대)' : ''}`,
  cond: s => coOn(s) && coAway(s),
  init(s, d) {
    const t = coT(s);
    if (!t.f[d.f] || coCeo(t, d.f) || t.hire) { d.skip = true; return; }
    const cd = t.f[d.f].ceoCd;
    EVENTS.co_ceo_pick.init(s, d);
    if (cd == null) delete t.f[d.f].ceoCd; else t.f[d.f].ceoCd = cd;
    if (d.skip && !coCeo(t, d.f)) coArmyAct(s, t, d.f);
  },
  text: (s, d) => EVENTS.co_ceo_pick.text(s, d),
  tbl(s, d) { return EVENTS.co_ceo_pick.tbl.call(this, s, d); },
  ch: (s, d) => EVENTS.co_ceo_pick.ch(s, d).filter(c => c.pid).map(c => Object.assign({}, c, { f: s => { coClean(s, d.ids, [c.pid]); fireEvent(s, 'co_army_deal', { f: d.f, id: c.pid }); return ''; } })),
});
E(Object.assign({}, EVENTS.co_ceo_deal, {
  id: 'co_army_deal',
  cancel: undefined,
  sim: () => ({ yr: 'army', plan: 'goal', dir: 'grow' }), // 봇: 전역할 때까지
  //   계약 기간 맨 앞에 '전역할 때까지' (처음 골라 둔다)
  form(s, d) {
    const F = EVENTS.co_ceo_deal.form(s, d), i = F.findIndex(x => x.k === 'yr');
    const o = F.map(x => x.k === 'yr' ? Object.assign({}, x, { on: false }) : x);
    o.splice(i, 0, { k: 'yr', type: 'radio', v: 'army', on: true, label: coAwayN(s) });
    return o;
  },
  submit(s, d, v) {
    const ar = v.yr === 'army', r = EVENTS.co_ceo_deal.submit(s, d, Object.assign({}, v, { yr: ar ? '1' : v.yr })) || {}, C = coCeo(coT(s), d.f);
    if (ar && C && C.id === d.id) { C.army = 1; C.yr = 0; C.end = coArmyEnd(s); if (r.log) r.log = r.log.replace('1년 계약', `${coAwayN(s)} 계약`); }
    return r;
  },
}));
// 1월: 지난해 성적 (보너스는 계약대로 먼저 준다) → 계속 맡길지 정한다
//   v360: 군 복무 중에는 계속 맡긴다 (회사 일을 할 수 없다)
E({
  id: 'co_ceo_eval', cat: 'CEO', tag: 'career',
  title: (s, d) => `「${coFName(coT(s), d.f)}」 CEO ${ceoName(s, coT(s), d.f)} · ${d.y}년 성적`,
  cond: s => coOn(s),
  init(s, d) { if (!coCeo(coT(s), d.f)) d.skip = true; },
  text: (s, d) => {
    const t = coT(s), C = coCeo(t, d.f);
    return [`순이익 ${fmtWon(d.net)} · 목표 ${fmtWon(d.goal || 0)} ${d.hit ? '달성' : '미달'}`, `평판 ${Math.round(d.rep0)} → ${Math.round(d.rep1)}`, d.bonus ? `계약대로 보너스 ${fmtWon(d.bonus)}을 줬다` : '', `올해 목표 ${fmtWon(C.goal || 0)} · 계약 ${Math.max(0, C.end - s.t)}개월 남음 · ${ceoMoodW(C.mood)}`].filter(Boolean).join('\n');
  },
  ch: (s, d) => {
    const t = coT(s), C = coCeo(t, d.f); if (!C) return [{ t: '확인', f: () => '' }];
    if (coAway(s)) return [{ t: '계속 맡긴다', f: () => '' }];
    const fc = ceoFireCost(s, t, d.f);
    return [{ t: '계속 맡긴다', f: () => '' },
      { t: '경영 방향을 바꾼다', h: `지금은 '${CEO_DIR[C.dir][0]}'`, f: s => { fireEvent(s, 'co_ceo_dir', { f: d.f }); return ''; } },
      { t: '해임한다', h: `위로금 ${fmtWon(fc.v)} · ${fc.why}`, f: s => ceoFire(s, coT(s), d.f) }];
  },
});
E({
  id: 'co_ceo_dir', cat: 'CEO', tag: 'career',
  title: (s, d) => `「${coFName(coT(s), d.f)}」 경영 방향`,
  cond: s => coOn(s),
  init(s, d) { if (!coCeo(coT(s), d.f)) d.skip = true; },
  text: (s, d) => `CEO ${ceoName(s, coT(s), d.f)}에게 어떤 방향으로 회사를 운영해 달라고 할까?`,
  ch: (s, d) => { const t = coT(s), C = coCeo(t, d.f); return ceoDirs(t, d.f).map(k => ({ t: CEO_DIR[k][0] + (C && C.dir === k ? ' (지금)' : ''), h: ceoDirH(k, C && ceoTd(s, C), d.f), f: s => { const C2 = coCeo(coT(s), d.f); if (!C2 || C2.dir === k) return ''; C2.dir = k; return `「${coFName(coT(s), d.f)}」 CEO에게 경영 방향을 '${CEO_DIR[k][0]}'로 정해 주었다.`; } })); },
});
E({
  id: 'co_ceo_end', cat: 'CEO', tag: 'career',
  title: (s, d) => `「${coFName(coT(s), d.f)}」 CEO 계약 만료`,
  cond: s => coOn(s),
  init(s, d) {
    const t = coT(s), C = coCeo(t, d.f); if (!C) { d.skip = true; return; }
    d.no = (C.mood == null ? 60 : C.mood) < 25;
    d.ask = Math.round(ceoPay(coGrpTier(t, d.f), ceoLv(s, C), d.f) * (C.last && C.last.hit ? 1.1 : 1) * U.fl(0.95, 1.1) / 10e4) * 10e4;
  },
  text: (s, d) => { const t = coT(s), C = coCeo(t, d.f), n = ceoName(s, t, d.f); return d.no ? `${josa(n, '은는')} 재계약하지 않겠다고 한다. (${ceoMoodW(C.mood)})` : `${n} · 사업 ${lvi(ceoP(s, C), 'biz')} · 맡은 지 ${C.m || 0}개월\n재계약하려면 기본급 월 ${fmtWon(d.ask)}을 원한다 (보너스 방식 '${CEO_PLAN[C.plan][0]}' 그대로면 월 ${fmtWon(Math.round(d.ask * CEO_PLAN[C.plan][1] / 10e4) * 10e4)}).`; },
  ch: (s, d) => {
    const go = s => { const x = coCeoGone(s, coT(s), true, d.f); if (!s.army) coArmyCeoQ(s); return x; }; // v411: 교사로 일하는 동안이면 곧바로 다음 CEO 후보
    if (d.no) return [{ t: '확인', f: s => go(s) }];
    const C = coCeo(coT(s), d.f), yr = (C && C.yr) || 2;
    //   v360: 군 복무 중에는 재계약만 (내보내면 맡길 사람이 없다 — 재계약하지 않겠다는 CEO는 떠나고 다음 달에 새 CEO를 맡긴다)
    if (coAway(s)) return [{ t: `${yr}년 더 맡긴다`, f: s => { const C2 = coCeo(coT(s), d.f); if (!C2) return ''; C2.full = d.ask; C2.sal = Math.round(d.ask * CEO_PLAN[C2.plan][1] / 10e4) * 10e4; C2.end = s.t + yr * 12; C2.endQ = 0; return `「${coFName(coT(s), d.f)}」 CEO와 ${yr}년 재계약했다. 기본급 월 ${fmtWon(C2.sal)}.`; } }];
    return [{ t: `${yr}년 더 맡긴다`, f: s => { const C2 = coCeo(coT(s), d.f); if (!C2) return ''; C2.full = d.ask; C2.sal = Math.round(d.ask * CEO_PLAN[C2.plan][1] / 10e4) * 10e4; C2.end = s.t + yr * 12; C2.endQ = 0; C2.mood = Math.min(100, (C2.mood || 60) + 5); return `「${coFName(coT(s), d.f)}」 CEO와 ${yr}년 재계약했다. 기본급 월 ${fmtWon(C2.sal)}.`; } },
      { t: '내보낸다', f: s => go(s) }];
  },
});
// 이익을 크게 낸 해에는 CEO가 보너스를 따로 달라고 하기도 했다 (지분 대신)
// v196: 없앴다. 예전 세이브에 쌓여 있던 창은 뜨지 않고 지나간다
E({
  id: 'co_ceo_ask', cat: 'CEO', tag: 'career',
  title: (s, d) => `CEO ${ceoName(s, coT(s), d.f)}의 부탁`,
  cond: s => coOn(s),
  init(s, d) { d.skip = true; },
  text: (s, d) => `"작년에 「${coFName(coT(s), d.f)}」에서 순이익 ${fmtWon(d.net)}을 냈습니다. 그만큼 애쓴 사람들 몫으로 보너스 ${fmtWon(d.v)}을 주셨으면 합니다."`,
  ch: (s, d) => {
    const pay = (k, dm, x) => s => { const t = coT(s), C = coCeo(t, d.f); if (!C) return ''; const v = Math.round(d.v * k / 1e4) * 1e4; if (v) { coOut(t, v, 'CEO 보너스', d.f); ernAdd(s, ceoP(s, C), v); } C.mood = U.clamp((C.mood || 60) + dm, 0, 100); return x(v); };
    return [{ t: '준다', h: `회사가 ${fmtWon(d.v)}을 낸다`, f: pay(1, 20, v => `CEO에게 보너스 ${fmtWon(v)}을 줬다. 무척 고마워한다.`) },
      { t: '반만 준다', h: `회사가 ${fmtWon(Math.round(d.v / 2 / 1e4) * 1e4)}을 낸다`, f: pay(0.5, -5, v => `CEO에게 보너스 ${fmtWon(v)}을 줬다. 조금 아쉬워한다.`) },
      { t: '거절한다', no: 1, f: pay(0, -25, () => 'CEO의 보너스 부탁을 거절했다. 서운한 눈치다.') }];
  },
});
// 매달: 월급 · 실력이 조금씩 는다 · 1월 평가 · 계약 만료 · 그 회사 일
function coCeoMonth(s, t) {
  for (const f of coFields(t)) logIn(f, () => {
    const C = coCeo(t, f); if (!C) return;
    const x = ceoP(s, C);
    if (!x) { coCeoGone(s, t, false, f); return; }
    coOut(t, C.sal, 'CEO 월급', f); ernAdd(s, x, C.sal); // v259
    C.m = (C.m || 0) + 1;
    if (lv(x, 'biz') < 90) practice(s, x, 'biz', 0.4);
    if (has(x, 'pers') && lv(x, 'pers') < 90) practice(s, x, 'pers', 0.4); // v385
    if (calM(s) === 0 && C.m >= 6) ceoYear(s, t, f, C);
    if (s.t >= C.end && !C.endQ) { C.endQ = 1; queueEv(s, 'co_ceo_end', 0, { f }); }
    // 제작 의뢰 메시지(광고 · 뮤직비디오)는 CEO가 받는다
    dlRun(() => { for (const m of s.inbox.filter(m => (f === 'video' && m.kind === 'co_vad') || (f === 'anime' && m.kind === 'co_aad'))) { const r = answerMsg(s, m.id, 0); if (r) addLog(s, r, 'career'); } });
    dlRun(() => ceoManage(s, t, f, C));
    coRsCeo(s, t, f, C); // v482: 연구 (cors.js)
  });
  //   v359: 본사 CEO가 장기 성장형이고 정기 직원교육이 '안 함'이면 '기본'으로 켠다 (세계 장기 성장형은 늘 기본 교육 — 사용자 v359 ③ 답 3 "1").
  //     CEO 한 사람마다 한 번만 (그 뒤 내가 끄면 그대로 둔다). CEO가 켠 교육은 내 경영 성향 기록 (edS)에 넣지 않는다 (edu.by — 내가 바꾸면 지운다)
  const fm = coMainF(t), Cm = !t.hire && coCeo(t, fm);
  if (Cm && !Cm.edu && ceoP(s, Cm) && ceoTd(s, Cm) === 'lg' && !(coEdu(t).prog || 0)) { Cm.edu = 1; coEdu(t).prog = 1; coEdu(t).by = 'ceo'; addLog(s, `「${coFName(t, fm)}」 CEO ${josa(ceoName(s, t, fm), '이가')} 정기 스태프 교육을 '${CO_EDU_PROG[1][0]}'으로 시작했다.`, 'career', fm); }
}
function ceoYear(s, t, f, C) {
  const F = t.f[f], net = coBizNet(F.lastY || {}), hit = net > 0 && net >= (C.goal || 0); // v257: 예금 이자는 뺀다
  let bonus = 0;
  if (C.plan === 'goal' && hit) bonus = C.full * CEO_GOAL_M;
  if (C.plan === 'share' && net > 0) bonus = Math.round(net * CEO_SHARE / 1e4) * 1e4;
  if (bonus) { coOut(t, bonus, 'CEO 보너스', f); ernAdd(s, ceoP(s, C), bonus); } // v259
  C.mood = U.clamp((C.mood == null ? 60 : C.mood) + (hit ? 8 : -4) + (bonus ? 6 : 0), 0, 100);
  const d = { f, y: calY(s) - 1, net, goal: C.goal || 0, hit, bonus, rep0: C.rep0 != null ? C.rep0 : F.rep, rep1: F.rep };
  C.last = { y: d.y, net, hit, bonus }; C.rep0 = F.rep; C.goal = ceoGoal(s, t, f);
  queueEv(s, 'co_ceo_eval', 0, d);
  // v196: CEO가 보너스를 따로 달라는 창(co_ceo_ask)은 없앴다
}

// ───── CEO의 판단 ─────
// 보이는 점수 (잘하는 사람처럼): 특기 레벨(지원자는 범위의 가운데, 연습생은 정확히) + 성장성 등급 + 외모 · 스타성
//   v361: V — 보는 사람을 정해 준다 (교내 오디션: 그 학교에 보낸 사람의 눈 — 다른 직원의 눈을 빌리지 않는다)
function ceoVis(s, x, exact, V) {
  const ks = coSkillsOf(x).filter(k => k !== 'variety'); let a = 0;
  //   v386 (켄고 검수): 공개 오디션 지원자는 심사한 사람의 눈 (coRvV)
  for (const k of ks) { const v = V || coRvV(s, x, k) || coViewer(s, 'cast', k, x.co.f || 'music'), r = exact ? [lv(x, k), lv(x, k)] : lvRange(v, x, k); a += (r[0] + r[1]) / 2 + GRADE_W.pot.indexOf(potGrade(v, x, k)) * 9; }
  a = a / Math.max(1, ks.length);
  const looks = ['부족', '보통', '괜찮음', '뛰어남', '타고남'].indexOf(talentWord(x.tal.looks)), star = GRADE_W.pot.indexOf(grade5(V || coRvV(s, x, null) || coViewer(s, 'cast', null), x.tal.star, 'pot'));
  return a + looks * 5 + star * 6 - Math.max(0, pAge(s, x) - 19) * 2;
}
// 대충 보는 점수: 외모 위주
function ceoLooks(x) { return ['부족', '보통', '괜찮음', '뛰어남', '타고남'].indexOf(talentWord(x.tal.looks)) + U.fl(0, 3); }
// 데뷔 멤버: 보이는 실력으로 그룹 실력이 가장 높은 4~7명 (한 명씩 더해 보고, 빼 본다)
function ceoBestSet(s, kind, f) {
  const L = coTrDeb(s, kind).filter(x => !f || (x.co.f || coXF(x)) === f), min = kind === 'vt' ? 3 : 4; if (L.length < min) return null;
  let ids = L.slice().sort((a, b) => ceoVis(s, b, true) - ceoVis(s, a, true)).slice(0, min).map(x => x.id), pw = coTryPower(s, kind, ids);
  for (let n = 0; n < 3; n++) { let best = null, bp = pw; for (const x of L) if (!ids.includes(x.id)) { const p = coTryPower(s, kind, ids.concat([x.id])); if (p > bp + 0.3) { bp = p; best = x.id; } } if (!best) break; ids.push(best); pw = bp; }
  for (const id of ids.slice()) { if (ids.length <= min) break; const o = ids.filter(y => y !== id), p = coTryPower(s, kind, o); if (p > pw + 0.3) { ids = o; pw = p; } }
  return { ids, pw };
}
// CEO가 사건을 맡는 회사: 사건마다 어느 회사 일인지
function coEvF(s, id, d) {
  const t = coT(s);
  // v180: 배우 섭외 · 제작비 · 거는 곳 · IP · 작품 고르기는 영상 · 애니가 같이 쓴다 (계획 P의 분야로)
  if (/^co_[va]/.test(id) && d.P) return coPF(d.P);
  if (/^co_v(plan|script|cast|dir|bud|dist|res|ip|pick)$/.test(id)) return 'video';
  if (/^co_a(plan|src|key|dir|team|res)$/.test(id)) return 'anime';
  if (/^co_m(scout|pick|renew|event)$/.test(id)) return 'mcn';
  if (/^co_l(scout|night)$/.test(id)) return 'label'; // v261 (label.js)
  if (/^co_sf(half|back)$/.test(id)) return 'sf'; // v408 (sfco.js)
  if (id === 'co_proj' || id === 'co_lost') return 'music';
  if (d.f && t.f[d.f]) return d.f;
  if (d.kind) return coFOfKind(d.kind);
  if (d.gid != null) { const g = coGroup(s, d.gid); if (g) return coGF(g); }
  if (d.k && t.f[d.k]) return d.k;
  return null;
}
// 주인(나)이 정할 일: 돈 · 회사 설립 · CEO 일
const CEO_KEEP = new Set(['co_army_ceo', 'co_army_deal', 'co_vl_plan', 'co_short', 'co_bk', 'co_xfer', 'co_money', 'co_pay', 'co_agm', 'co_fund', 'co_fund_pick', 'co_fund_ok', 'co_lose', 'co_gift', 'co_new', 'co_found', 'co_new_staff', 'co_bld_pick', 'co_bld_move', 'co_bld_name', 'co_build', 'co_build_lv', 'co_office_team', 'co_room', 'co_seat', 'co_own', 'co_ceo_pick', 'co_ceo_deal', 'co_ceo_eval', 'co_ceo_dir', 'co_ceo_end', 'co_ceo_ask']);
let CEO_N = 0;
// 지금 떠 있는 창이 CEO가 맡은 회사 일이면 CEO가 고른다 (game.js autoEvs). 처리했으면 true
function ceoTake(s) {
  // v179: 결과 기사(ev.news)는 CEO가 대신 닫지 않는다 (맡긴 회사도 결과 기사는 창으로 본다)
  const p = s.pending; if (!p || CEO_N > 30 || !/^co_/.test(p.id) || CEO_KEEP.has(p.id) || !coOn(s) || (EVENTS[p.id] && EVENTS[p.id].news)) return false;
  const t = coT(s), f = coEvF(s, p.id, p.d || {}), C = f && coCeo(t, f);
  if (!C) return false;
  CEO_N++;
  DL_N++; try { ceoChoose(s, t, f, C); } catch (e) { console.error('CEO 판단 오류', p.id, e); } finally { CEO_N--; DL_N--; }
  return s.pending !== p;
}
// CEO가 직접 여는 창: 열고 바로 처리한다 (다른 창이 떠 있으면 다음 달로)
function ceoOpen(s, id, d) { if (s.pending) return false; fireEvent(s, id, d); for (let n = 0; n < 12 && s.pending && ceoTake(s); n++); return true; }
function ceoFormDef(s, ev, d) { const v = {}; for (const x of ev.form(s, d)) { if (!x.k) continue; if (x.type === 'check') { if (x.on) v[x.k] = true; } else if (x.type === 'radio') { if (x.on) v[x.k] = x.v; } else v[x.k] = x.value; } return v; }
function ceoSubmit(s, v) { if (submitForm(s, v) && s.pending) cancelForm(s); }
// v182: 기획 창의 '← 뒤로'(back)는 CEO가 누르지 않는다
function ceoPickI(s, i) { const C = evChoices(s); if (C[i] && !C[i].back && (!C[i].ok || C[i].ok(s))) { choose(s, i); return true; } return false; }
function ceoFirstOk(s) { const C = evChoices(s), i = C.findIndex(c => !c.back && (!c.ok || c.ok(s))); if (i >= 0) choose(s, i); }
function ceoChoose(s, t, f, C) {
  const id = s.pending.id, d = s.pending.d || {}, ev = EVENTS[id], sm = U.chance(ceoEye(s, C)), mo = coM(t, f) - (CO_V_CHAIN.includes(id) ? coVOwe(t, f) : 0), ch = ev.form ? [] : evChoices(s);
  const idx = tx => ch.findIndex(c => c.t === tx);
  if (id === 'co_hire') {
    const L = (d.ids || []).map(i => s.people[i]).filter(Boolean);
    const sc = x => (x.co.job === 'trainer' ? teachLv(x, x.co.k) : x.co.job === 'anr' ? earLv(x, 'compose') : x.co.job === 'edit' ? lv(x, 'edit') : x.co.job === 'prod' ? lv(x, 'compose') : x.co.job === 'live' ? lv(x, 'direct') : x.co.job === 'tmgr' ? cuPV(x) : x.co.job === 'mkt' ? lv(x, 'biz') : x.co.job === 'pd' ? Math.max(...CO_PD_KS.map(k => coEyeFn('pd', k)(x, k))) : lv(x, 'scout')) - x.co.sal / 1e6 * (C.dir === 'profit' ? 0.8 : 0.4);
    let bi = 0; if (sm) L.forEach((x, i) => { if (sc(x) > sc(L[bi])) bi = i; }); else bi = U.int(0, Math.max(0, L.length - 1));
    if (!ceoPickI(s, bi)) ceoFirstOk(s); return;
  }
  if (id === 'co_dv_hire') { if (!ceoPickI(s, sm ? 0 : U.int(0, Math.max(0, (d.ids || []).length - 1)))) ceoFirstOk(s); return; } // v395: 지원자는 나은 차례
  if (id === 'co_hire_tf') { const a = coTrRec(s, t, f, true) || coTrRec(s, t, f), want = a ? a.k : ['vocal', 'dance', 'rap'].find(k => !coTrainer(s, k, f)) || 'vocal', i = ch.findIndex(c => c.t === trFieldN(want)); if (!ceoPickI(s, i < 0 ? 0 : i)) ceoFirstOk(s); return; } // v387: 추천 분야 (트레이너 없는 분야 → 업무 과중 → 명단이 좋은 분야)
  if (id === 'co_aud_pick') {
    const TR = coTrainees(s, null, f), fem = TR.filter(x => x.g === '여').length, g0 = TR.length ? (fem * 2 >= TR.length ? '여' : '남') : U.pick(['여', '남']);
    const i = ch.findIndex(c => c.t.includes(`(${g0})`)); if (!ceoPickI(s, i < 0 ? 0 : i)) ceoFirstOk(s); return;
  }
  if (id === 'co_aud') {
    const ff = coFOfKind(d.kind), room = Math.min(3, coTrFree(s, t, ff)), vals = {}, L = (d.ids || []).map(i => s.people[i]).filter(Boolean);
    if (sm) {
      const months = s.t - (t.f[ff].since || 0), bar = Math.max(45, 62 - months / 3), n0 = coTrainees(s, d.kind).length;
      const P = L.map(x => [x, ceoVis(s, x)]).sort((a, b) => b[1] - a[1]), Q = P.filter(([, v]) => v >= bar).slice(0, Math.max(0, room));
      if (!Q.length && n0 < 4 && months >= 12 && P.length && room > 0) Q.push(P[0]);
      Q.forEach(([x]) => vals[x.id] = true);
    } else L.sort((a, b) => ceoLooks(b) - ceoLooks(a)).slice(0, Math.max(0, room)).forEach(x => vals[x.id] = true);
    ceoSubmit(s, vals); return;
  }
  if (id === 'co_make') {
    const vals = {}; for (const x of ev.form(s, d)) if (x.type !== 'check' && x.k) vals[x.k] = x.value;
    let ids = d.ids && d.ids.length ? d.ids : null;
    if (!ids && d.kind === 'band') { const L = coTrainees(s, 'band'); ids = []; for (const k of BAND_NEED) { const x = L.find(y => y.co.part === k && !ids.includes(y.id)); if (x) ids.push(x.id); } }
    if (!ids) { const B = sm ? ceoBestSet(s, d.kind, f) : null; ids = B ? B.ids : U.shuffle(coTrDeb(s, d.kind)).slice(0, d.kind === 'vt' ? U.int(3, 5) : U.int(4, 7)).map(x => x.id); }
    ids.forEach(i => vals[i] = true);
    ceoSubmit(s, vals); return;
  }
  if (id === 'co_make_ok') { const i = idx('이대로 데뷔시킨다'); if (!ceoPickI(s, i < 0 ? 0 : i)) ceoFirstOk(s); return; }
  if (id === 'co_sig') {
    let i = -1;
    if (sm) { i = ch.findIndex(c => c.tr && c.h === '잘 어울린다'); if (i < 0) i = ch.findIndex(c => c.h === '잘 어울린다'); if (i < 0) i = ch.findIndex(c => c.h === '무난하다'); }
    if (!ceoPickI(s, i < 0 ? U.int(0, Math.max(0, ch.length - 1)) : i)) ceoFirstOk(s); return;
  }
  if (id === 'co_plan') {
    const g = coGroup(s, d.gid); if (!g) { if (ev.cancel) cancelForm(s); return; }
    const x = coAlbX(s, g), v = { s_open: true }, fit = c => coFitWord(s, g, c), ok = c => fit(c) !== '안 어울린다' && fit(c) !== '나이에 안 맞는다';
    // v269: 같은 분위기를 네 번째 이어 내면 팬이 빠져서, CEO도 그 앞에서 대표 컨셉 대신 어울리는 다른 분위기를 고른다 (coFreshC)
    const it = cpNow(g), c0 = (it && it.c) || coFreshC(s, g, g.sig); // v396: 반기 계획대로
    v['c_' + c0] = true;
    v.size = it ? it.z : coSizeAuto(s, g, x); // v372: 앨범 규모 (기획-v372.md 17절)
    if (x.anrJ && coStkCands(s, coT(s), g, albSz(v.size).n).length < albSz(v.size).n) { v.s_in = true; v.s_mem = true; } // v371: 곡 창고가 모자라면 돈 안 드는 곳도 (외부 공모는 A&R 팀이 있으면 없다)
    if (sm) {
      if (!it && s.trend !== c0 && !coStaleC(g, s.trend) && ok(s.trend)) v['c_' + s.trend] = true;
      if (mo > ALB_SRC[1].cost[x.tier] * (C.dir === 'profit' ? 30 : 15)) v.s_name = true;
      if (mo > ALB_SRC[2].cost[x.tier] * (C.dir === 'profit' ? 80 : 40)) v.s_camp = true;
    }
    if (submitForm(s, v) && s.pending) ceoSubmit(s, { s_open: true, s_in: true, s_mem: true, size: albSzFit(coStkCands(s, coT(s), g, albSz(v.size).n).length, v.size) || 'ds', ['c_' + c0]: true }); // 조언자: 창고로 낼 수 있는 가장 큰 규모로 낮춘다
    return;
  }
  if (id === 'co_pick') {
    const g = coGroup(s, d.gid); if (!g || !g.alb || !g.alb.five) { ceoSubmit(s, {}); return; }
    const F = g.alb.five, sz = coPickSz(g.alb) && coSizeDown(s, g, coAlbX(s, g), coPickSz(g.alb), 0), need = sz ? albSz(sz).n : 0, I = F.map((y, i) => i), byP = L => L.slice().sort((a, b) => F[a].price - F[b].price); // v372: 규모만큼 (모자라면 낼 수 있는 규모로)
    if (!need) { ceoSubmit(s, {}); return; }
    const cap = Math.max(1500e4, mo * (C.dir === 'profit' ? 0.08 : 0.12)), ok = I.filter(i => F[i].price <= cap);
    let P;
    if (sm) {
      const vw = coViewer(s, 'anr', 'compose', coGF(g)), fw = c => coFitWord(s, g, c); // v371: 그 회사 (레이블이면 레이블) A&R 눈
      const qv = i => GRADE_W.q.indexOf(grade5(vw, F[i].q, 'q', 'compose')) * 10 + (F[i].c === s.trend ? 3 : 0) + (fw(F[i].c) === '잘 어울린다' ? 3 : fw(F[i].c) === '안 어울린다' ? -8 : 0), qt = i => qv(i) - (coStaleC(g, F[i].c) ? 99 : 0); // v269 qt: 네 번째가 될 분위기 곡은 타이틀로 안 찍는다 (수록곡은 qv 그대로)
      const pool = (ok.length ? ok : byP(I).slice(0, 1)).sort((a, b) => qt(b) - qt(a)), ti = pool[0];
      P = [ti].concat(I.filter(i => i !== ti).sort((a, b) => qv(b) - qv(a)).slice(0, need - 1));
    } else { const pool0 = ok.length ? ok : byP(I).slice(0, 2), pool1 = pool0.filter(i => !coStaleC(g, F[i].c)), pool = pool1.length ? pool1 : pool0, ti = U.pick(pool); P = [ti].concat(U.shuffle(I.filter(i => i !== ti && F[i].price <= cap * 2)).slice(0, need - 1)); for (const i of byP(I)) if (P.length < need && !P.includes(i)) P.push(i); } // v269: 덜 꼼꼼한 CEO도 네 번째가 될 분위기 곡은 타이틀로 안 찍는다
    const v = { ti: 'p' + P[0], size: sz }; P.forEach(i => v['p' + i] = true);
    // v173: '회사에서 편곡 · 작사'가 없어져, 일 없는 사내 프로듀서를 직접 찍는다 (꼼꼼한 CEO는 그 사람과 밖의 편곡자 · 작사가 중 나은 쪽, 덜 꼼꼼하면 아무나 한 명)
    const IN = coProdIdle(s);
    for (const [k, sk] of [['arr', 'compose'], ['lyr', 'lyric']]) {
      const H = IN.filter(P => has(P, sk));
      if (!sm) { v[k] = H.length ? 'in:' + U.pick(H).id : ''; continue; }
      const PC = coPolC(s, g), vw = coViewer(s, 'anr', sk, coGF(g)), lvAt = p => { const r = lvRange(vw, p, sk); return (r[0] + r[1]) / 2; };
      let b = '', bl = 0;
      for (const P of H) { const L = lvAt(P); if (L > bl) { b = 'in:' + P.id; bl = L; } }
      for (const pid of PC[k] || []) { const p = s.people[pid]; if (!p) continue; const fee = albPolFee(coPolX(coAlbX(s, g), sz), p, k), L = lvAt(p); if (fee <= mo * 0.03 && L > bl + 5 && L >= 45) { b = pid; bl = L; } }
      v[k] = b;
    }
    if (submitForm(s, v) && s.pending) { const k2 = albSzFit(Math.min(need, F.length)) || sz, C2 = byP(I).slice(0, albSz(k2).n), v2 = { ti: 'p' + C2[0], size: k2 }; C2.forEach(i => v2['p' + i] = true); if (submitForm(s, v2) && s.pending) { const v3 = { ti: 'p' + byP(I)[0], size: 'ds' }; v3['p' + byP(I)[0]] = true; ceoSubmit(s, v3); } }
    return;

  }
  //   v359: 아이돌 그룹은 재계약 문턱에 성향 (세계 부진 팀 정리 WCO_TDB.cut ÷ 세계 기획사 평균 — 저비용형은 빨리 · 안정형은 오래)
  if (id === 'co_renew') { const g = coGroup(s, d.gid), bar = (sm ? 15000 : 5000) * (g && g.kind === 'idol' && !g.lf && coGF(g) === 'music' ? ceoTdM(s, C, 'music', 'cut') : 1); if (!ceoPickI(s, g && coGFans(g) >= bar ? 0 : 1)) ceoFirstOk(s); return; }
  if (id === 'co_proj') { if (ev.cancel) cancelForm(s); else ceoSubmit(s, {}); return; }
  if (id === 'co_eval') { const vals = {}; (d.on || []).forEach(i => vals[i] = true); ceoSubmit(s, vals); return; }
  if (id === 'co_vav') { const g = coGroup(s, d.gid), m = g ? g.members.length : 4, i = mo > coVAvC(s, 3000e4) * m * 3 && C.dir !== 'profit' ? 2 : mo > coVAvC(s, 800e4) * m * 3 ? 1 : 0; if (!ceoPickI(s, i)) ceoFirstOk(s); return; }
  if (id === 'co_prod_set') { const i = idx('그대로 둔다'); if (!ceoPickI(s, i < 0 ? 0 : i)) ceoFirstOk(s); return; }
  if (id === 'co_mpick') { if (!ceoPickI(s, U.pick([0, 0, 1, 2]))) ceoFirstOk(s); return; }
  if (id === 'co_lscout' && typeof lbCeoPick === 'function') { ceoSubmit(s, lbCeoPick(s, t, d, sm)); return; } // v261
  if (id === 'co_mscout') {
    //   v366: 크리에이터 수 한도 대신 편집자가 모자라지 않게 — 편집자 한 명이 맡는 5명까지 (사용자 2026-12-17 답 2 '편집자 과부하만 안 걸리는 선에서')
    const room = EDX.on ? CO_CRX.room : Math.min(3, coCeoCrRoom(s, t)), vals = {}, L = (d.ids || []).map(i => s.people[i]).filter(Boolean);
    //   v359: 성향 무게 (세계 회사가 업계 인물을 데려가는 무게 worldco.js wcoAgW — 인기 30 이하 lo · 50 이상 hi · 사이는 섞어서. 구독자 → 인기는 market.js MCN 영입과 같은 눈금)
    const hw = x => ceoHiW(s, C, U.clamp((Math.log10(Math.max(1, x.yt.subs)) - 4) / 1.5, 0, 1)), sc = x => coMcnP(s, t, x, coMcnCut(t, x, d.cut)) * Math.log10(x.yt.subs) * hw(x);
    (sm ? L.sort((a, b) => sc(b) - sc(a)) : ceoWShuffle(L, hw)).slice(0, Math.max(0, room)).forEach(x => vals[x.id] = true);
    ceoSubmit(s, vals); return;
  }
  if (id === 'co_mrenew') { const x = s.people[d.id]; if (!ceoPickI(s, ch.length > 2 && x && x.co && x.co.cut > 0.15 && coMcnStay(s, t, x, x.co.cut) < 0.45 ? 1 : 0)) ceoFirstOk(s); return; }
  // 영상 · 애니: 돈에 맞는 종류 (크게 키우기면 큰 쪽, 돈 벌기면 작은 쪽). 잘된 작품은 반쯤 후속작
  if (id === 'co_vplan' || id === 'co_aplan') {
    const vid = id === 'co_vplan', KS = vid ? V_KIND : A_KIND, ks = Object.keys(KS), ips = vid ? coVIps(t) : coAIps(t);
    const pc = b => coRsPay(s, { f }, b) /* v481: 정말 내는 제작비 */, need = K => vid ? pc(K.bud[0]) + K.cast * 1.5 + K.dir * 1.2 + K.script : pc(K.bud[0]) + K.cast * 2 + K.dir * 1.2 + K.key + K.anim * 3 + K.rights;
    // v180: 종류를 적는 창 (v182: 장르는 작품 표에서). 잘된 작품(68점 이상)이 있으면 반쯤 그 종류의 후속작 (ceoIp는 다음 'IP' 창에서 쓴다)
    const okK = ks.filter(k => mo > need(KS[k]) * (C.dir === 'profit' ? 1.5 : 1));
    if (!okK.length) { cancelForm(s); return; }
    const good = ips.filter(w => (vid ? w.sc : w.from.sc) >= 68 && okK.includes(w.kind));
    let k = sm ? (C.dir === 'profit' ? okK[0] : U.wpick(okK, k => ks.indexOf(k) + 1)) : U.pick(okK), ip = '';
    if (sm && good.length && U.chance(0.6)) { k = U.pick(good).kind; ip = 'seq'; }
    ceoSubmit(s, { kind: k, ceoIp: ip }); return;
  }
  // IP: 후속작을 노렸으면 후속작, 아니면 대개 오리지널 (가끔 웹툰 · 웹소설 원작)
  //   v359: 원작 몫은 세계 제작사와 같은 바탕 (WCO_IP — 드라마 · OTT · 영화는 작품 종류마다, 애니는 종류와 상관없이 anime) × 성향 (WCO_TDB.ip ÷ 세계 평균). 성향을 모르면 예전처럼 (꼼꼼하면 0.3 · 아니면 0.15)
  if (id === 'co_vip') { const ik = d.P.f === 'anime' ? 'anime' : d.P.kind, okc = i => ch[i] && (!ch[i].ok || ch[i].ok(s)), pr = ceoTd(s, C) && typeof WCO_IP !== 'undefined' && WCO_IP[ik] != null ? Math.min(0.9, WCO_IP[ik] * ceoTdM(s, C, f, 'ip')) : sm ? 0.3 : 0.15, i = d.P.ceoIp === 'seq' && okc(1) ? 1 : U.chance(pr) ? U.pick([2, 3]) : 0; if (!ceoPickI(s, i)) ceoFirstOk(s); return; }
  //   v359: 고를 원고를 먼저 좁힌다 (세계 작품 기획 market.js mktVPlan · worldco.js wcoSrcPick과 같은 몫) — 후속작이면 그대로
  //     애니 (co_asrc): 원작 몫 WCO_IP.anime × 성향 (WCO_TDB.ip)으로 웹툰 · 웹소설 원작, 아니면 오리지널 기획안 → 유행 장르 몫 (드라마 0.3 · 애니 0.4) × 성향 (WCO_TDB.tp)으로 유행 장르 원고.
  //     좁힐 원고가 없으면 좁히지 않는다. 그 안에서 고르는 것은 예전대로 (꼼꼼하면 보이는 완성도)
  if (id === 'co_vscript' || id === 'co_asrc' || id === 'co_vpick') {
    const v = coVView(s, 'script', d.P || f), an = f === 'anime', P = d.P || {}, ms = d.ms || []; let bi = 0, bs = -1e9, I = ms.map((m, i) => i);
    if (ceoTd(s, C) && !P.seq && !(P.ip === 'seq')) {
      const nar = ok => { const J = I.filter(i => ok(ms[i])); if (J.length) I = J; };
      if (id === 'co_asrc' && typeof WCO_IP !== 'undefined') { const lic = U.chance(Math.min(0.9, WCO_IP.anime * ceoTdM(s, C, f, 'ip'))); nar(m => !!m.src === lic); }
      const tg = s.trendTV ? (an ? s.trendTV.anime : s.trendTV.drama) : null;
      //   v397: 그 본부의 올해 장르 방침 (policy.js) — 유행을 더 자주 · 유행은 빼고 · 고정한 장르
      const gv = pvV(pvPjH(s, P), 'g'); if (gv === 'fx') nar(m => m.genre === pvPjH(s, P).plc.v.fg); else if (gv === 'nw') nar(m => m.genre !== tg);
      else if (tg && U.chance(Math.min(0.9, (an ? 0.4 : 0.3) * ceoTdM(s, C, f, 'tp') * (gv === 'td' ? PV.pd.td : 1)))) nar(m => m.genre === tg);
    }
    I.forEach(i => { const m = ms[i], g = GRADE_W.q.indexOf(grade5(v, m.q, 'q', 'script')), x = (sm ? g * 10 : 0) + (id !== 'co_vscript' && m.fans ? coASrcHype({ src: { fans: m.fans } }) * 5 : 0) - (m.price > mo * 0.15 ? 50 : 0) + U.fl(0, sm ? 3 : 30); if (x > bs) { bs = x; bi = i; } });
    if (!ceoPickI(s, bi)) ceoFirstOk(s); return;
  }
  // v180: 주연 → 조연을 한꺼번에 제안하는 창. 성별 조건을 먼저 채우고(맞는 후보가 없으면 신인), 조연은 목표 인원까지 더 쓴다
  // v182: 신인도 후보 표에 처음부터 있다 (c.rk, 꼭 해 준다). 거절한 사람(P.no)은 다시 묻지 않는다
  if (id === 'co_vcast') {
    const v = coVView(s, 'acting', d.P), P = d.P, role = d.role, n0 = coVCast(P).length, leads = coVCast(P).filter(c => c.role === 'lead').length, used = coVCast(P).map(c => c.id);
    const goal = P.ceoGoal || (P.ceoGoal = CO_V_CAST.min + (U.chance(0.5) ? U.int(1, 3) : 0));
    P.ceoR = (P.ceoR || 0) + 1;
    if (role === 'sup' && coCastMet(s, P) && (n0 >= goal || P.ceoR > 6)) { fbtnRun(s, 0); return; }
    const lk = coCastLack(s, P, role), vals = {};
    const A = (d.c || []).filter(c => s.people[c.id] && !used.includes(c.id) && !coNoIs(P, c.id)).map(c => { const x = s.people[c.id], r = lvRange(v, x, 'acting'); return Object.assign({ g: gNn(x) === '여' ? 'f' : 'm', q: sm ? ((r[0] + r[1]) / 2 + Math.log10(1 + (x.fame || 0)) * 4) * (c.p == null ? 0.8 : c.p) : U.fl(1, 50) }, c); });
    //   v359: 영상 (실사)만 — 이번 창에서 뽑을 주연 자리마다 세계 제작사와 같은 몫 (MKV.uk.lead × 성향 WCO_TDB.uk ÷ 세계 평균 — market.js mktVCast)으로 신인을 먼저 (후보 표의 신인 c.rk).
    //     성별이 모자란 자리면 그 성별의 신인 (모자란 자리가 없으면 한 자리 — 아래에서 주연을 Math.max(1, n)명 뽑는다)
    if (role === 'lead' && f !== 'anime' && P.f !== 'anime' && ceoTd(s, C) && typeof MKV !== 'undefined') {
      const G = []; for (const g of ['m', 'f']) for (let i = 0; i < (lk[g] || 0); i++) G.push(g);
      for (const g of (G.length ? G : [null]).slice(0, Math.max(0, CO_V_CAST.leads - leads))) if (U.chance(Math.min(0.5, MKV.uk.lead * ceoTdM(s, C, f, 'uk')))) { const R = U.shuffle(A.filter(c => c.rk && c.q < 1e6 && (!g || c.g === g))); if (R.length) R[0].q += 1e6; }
    }
    const L = A.filter(c => c.rk || c.fee <= mo * 0.1).sort((a, b) => b.q - a.q), RK = A.filter(c => c.rk);
    let n = 0;
    for (const g of ['m', 'f']) for (let i = 0; i < lk[g]; i++) { const c = L.find(c => c.g === g && !vals[c.id]); if (c) { vals[c.id] = true; n++; } }
    const room = role === 'lead' ? Math.max(1, n) : Math.max(n, goal - n0);
    for (const c of L) { if (n >= room || (role === 'lead' && leads + n >= CO_V_CAST.leads)) break; if (!vals[c.id]) { vals[c.id] = true; n++; } }
    // 돈이 모자라 안 되면 꼭 필요한 만큼만 신인으로, 그것도 필요 없으면 섭외를 마친다
    if (submitForm(s, vals) && s.pending) {
      const v2 = {}; for (const g of ['m', 'f']) RK.filter(c => c.g === g).slice(0, lk[g]).forEach(c => v2[c.id] = true);
      if (!Object.keys(v2).length && role === 'lead' && !leads && RK.length) v2[RK[0].id] = true;
      if (Object.keys(v2).length) ceoSubmit(s, v2); else if (role === 'sup' && coCastMet(s, P)) fbtnRun(s, 0); else cancelForm(s);
    }
    return;
  }
  if (id === 'co_vdir' || id === 'co_adir' || id === 'co_akey') {
    const k = id === 'co_akey' ? 'art' : 'direct', v = coVView(s, k, d.P), P = d.P, L = (d.c || []).filter(c => s.people[c.id]); let bi = -1, bs = -1e9;
    L.forEach((c, i) => { if (coNoIs(P, c.id)) return; const x = s.people[c.id], r = lvRange(v, x, k), q = sm ? ((r[0] + r[1]) / 2 + (k === 'art' ? 0 : Math.log10(1 + (x.fame || 0)) * 4)) * c.p : U.fl(1, 50); const y = q - (c.fee > mo * 0.1 ? 60 : 0); if (y > bs) { bs = y; bi = i; } });
    if (bi >= 0 && bs > 0 && ceoPickI(s, bi)) return;
    if (!ceoPickI(s, L.length)) ceoFirstOk(s); return;
  }
  //   v359: 낼 수 있는 규모 가운데 세계 제작사와 같은 무게 (규모와 회사 크기의 궁합 WCO_LV × 성향 WCO_TDB.lv — worldco.js wcoProdPick)로 고른다. 성향을 모르면 예전처럼
  if (id === 'co_vbud') {
    const P = d.P, V = coPK(P), up = coVUpfront(P), tr = coTier(t, coPF(P)), T = ceoTd(s, C) && WCO_TDB.lv[ceoTd(s, C)], H = pvPjH(s, P); let l = 0; // v397: 올해 제작비 방침도 (policy.js pvLvW)
    for (let k = 0; k <= tr; k++) if (mo > up + coRsPay(s, d.P, V.bud[k]) * (C.dir === 'profit' ? 1.2 : 0.7)) l = k;
    if (T) { const O = []; for (let k = 0; k <= l; k++) O.push(k); l = U.wpick(O, k => (WCO_LV[k] ? WCO_LV[k][tr] || 0.05 : 0.05) * T[k] * pvLvW(H, k)); } else if (!sm) l = U.int(0, l);
    if (!ceoPickI(s, l)) ceoFirstOk(s); return;
  }
  //   v349: 그때 자리가 다 찬 곳 · 막힌 곳 (거절 · 마케터 · 자본금)은 빼고 고른다 (ok). 고를 곳이 없으면 공개를 미루고, 그래도 없으면 접는다 (먼저 만들기는 고르지 않는다 — 예전처럼 다 거절당하면 접는다)
  if (id === 'co_vdist') { const P = d.P; let bi = -1, bs = -1; (d.ids || []).map(i => DIST[i]).forEach((D, i) => { const c = ch[i]; if (!c || (c.ok && !c.ok(s))) return; const x = sm ? coVDistP(s, t, P, D) * (0.8 + D.tier * 0.15) : U.fl(0, 1); if (x > bs) { bs = x; bi = i; } }); if (bi >= 0 && ceoPickI(s, bi)) return; const k = ch.findIndex(c => c.defer); if (k >= 0 && ceoPickI(s, k)) return; const q = ch.findIndex(c => c.quit); if (q >= 0) choose(s, q); else ceoFirstOk(s); return; }
  if (id === 'co_ateam') {
    const v = coVView(s, 'art', d.P), P = d.P, L = (d.c || []).filter(c => s.people[c.id]).map(c => { const r = lvRange(v, s.people[c.id], 'art'); return Object.assign({ m: sm ? (r[0] + r[1]) / 2 : U.fl(0, 50) }, c); }).sort((a, b) => b.m - a.m);
    let n = 3 + (U.chance(0.5) ? U.int(1, 2) : 0);
    while (n > 3 && mo < coVUpfront(P) + L.slice(0, n).reduce((a, c) => a + c.fee, 0)) n--;
    const vals = {}; for (const c of L.slice(0, n)) vals[c.id] = true;
    ceoSubmit(s, vals); return;
  }
  // 나머지: 기본으로 정해진 대로 (창이 적는 칸이면 기본값, 고르는 창이면 할 수 있는 첫째)
  if (ev.form) { ceoSubmit(s, ceoFormDef(s, ev, d)); return; }
  ceoFirstOk(s);
}
// CEO가 매달 하는 일: 꼭 필요한 직원 → 트레이너 → 데뷔 → 오디션 → 연습실 장비 / 영상 · 애니 기획 / 크리에이터 영입 / 기수 굿즈 · 라이브 (한 달에 하나)
function ceoManage(s, t, f, C) {
  if (s.pending || coShortF(t) === f) return;
  const sm = U.chance(ceoEye(s, C)), fixed = coFixed(s, t, f), mo = coM(t, f), R = ceoRes(s, C), can = c => mo >= c + fixed * R;
  const need = { music: ['cast', 'anr', 'mkt'], vidol: ['cast', 'mkt'], mcn: ['cast', 'mkt'], video: ['pd', 'cast', 'mkt'], anime: ['pd', 'cast', 'mkt'], label: ['cast', 'anr', 'mkt', 'live'] }[f] || []; // v368: 레이블은 공연 기획자도
  // v241: 사옥 주인 회사 CEO는 자리가 모자라면 알맞은 방을 넓히거나 들인다 (꼭 나가는 돈 R개월치는 남기고)
  //       빈 칸이 없으면 한 단계 큰 사옥으로 이사한다
  if (coBld(t, f) === f) { if (coBldAutoGrow(s, t, f, fixed * R)) return; const mv = coBldUpsize(s, t, f, fixed * R); if (mv) { addLog(s, `「${coFName(t, f)}」 CEO가 ${mv}`, 'career'); return; } }
  //   v320: 세계에 지원할 사람이 없는 자리는 열지 않는다 (coStaffHas — 켄고 검수: 마케터 · 편집자가 드물어 석 달마다 그달 할 일을 버리고 '지원한 사람이 없었다'만 쌓였다)
  if (dvCeo(s, t, f, can(fixed * 6))) return; // v395: 빈 본부장 자리 (lead.js)
  { const r = coRsCeoLab(s, t, f); if (r) { addLog(s, `「${coFName(t, f)}」 CEO가 ${r}`, 'career'); return; } } // v482: 연구실 (cors.js)
  if (f === 'sf') { sfCeoManage(s, t, can(fixed * 6)); return; } // v408: 헤드헌터 (sfco.js)
  for (const job of need) if (!coStaff(s, job, f).length && !coHireOK(s, job, f) && can(fixed * 6) && (job !== 'anr' || t.groups.some(g => coGF(g) === f) || coTrainees(s, null, f).length >= 4) && coStaffHas(s, job)) { ceoOpen(s, 'co_hire', { job, f }); return; }
  //   v368: 업무 과중인 팀 (마케팅 · 공연 기획)은 자리 · 돈이 되면 한 명 더 뽑는다. 못 뽑아도 데뷔 · 기획 · 영입은 그대로 한다
  //   v371: A&R 팀이 한 달에 남기는 곡 (stkYield)이 그룹 수보다 적고 창고가 3곡 안 되는 그룹이 있으면 한 명 더 (기획-v371.md 19)
  if (CO_ANR_FS.includes(f)) { const n = coTms(s, t, f, 'anr').filter(y => y.L.length), G = coStkGs(t, f, s); if (n.length && G.length && n.reduce((a, y) => a + coStkYd(s, f, y.L), 0) < G.length && G.some(g => coStkOf(t, f, g.id).length < ALB_PICK) && coStaffSeat(s, t, f, 'anr') > 0 && !coHireOK(s, 'anr', f) && can(fixed * 6) && coStaffHas(s, 'anr')) { ceoOpen(s, 'co_hire', { job: 'anr', f }); return; } }
  //   v384: 팀이 여럿이면 가장 바쁜 팀의 사무실부터, 그 방이 꽉 찼으면 새로 들인 빈 사무실에 (첫 사람이 들어오면 그 팀이 일을 넘겨받는다 — coTmSync)
  for (const job of f === 'label' ? ['mkt', 'live'] : ['mkt']) {
    const P = coTmPlan(s, t, f, job), O = P.on.filter(y => coTmOver(job, y)).sort((a, b) => coTmPer(b) - coTmPer(a)); if (!O.length) continue;
    const y = O.concat(P.T.filter(z => !z.L.length)).find(z => coTmFree(s, t, f, job, P.T, z) > 0);
    if (y && sfCeoAsk(s, t, f, job, can)) return; // v406: 넉넉하면 서치펌에
    if (y && !sfMeQ(s, f, job) && !coHireOK(s, job, f) && can(fixed * 6) && coStaffHas(s, job)) { ceoOpen(s, 'co_hire', P.T.length > 1 ? { job, f, rid: y.rid } : { job, f }); return; }
  }
  //   v386: 캐스팅 디렉터 — 담당 분야는 저마다 가장 높은 심사 특기로. 지난 공개 오디션 1차 (t.f[f].a1)가 디렉터 수 × 30을 넘었으면 한 명 더
  if (coFdKs(f)) {
    const D = coStaff(s, 'cast', f);
    for (const x of D) { const fd = coFdAuto(x, f); if ((x.co.fd || '') !== fd) coFdSet(s, x, fd); }
    if (D.length && (t.f[f].a1 || 0) > coCastCap(s, f, D) && coStaffSeat(s, t, f, 'cast') > 0 && sfCeoAsk(s, t, f, 'cast', can)) return; // v406
    if (D.length && (t.f[f].a1 || 0) > coCastCap(s, f, D) && coStaffSeat(s, t, f, 'cast') > 0 && !sfMeQ(s, f, 'cast') && !coHireOK(s, 'cast', f) && can(fixed * 6) && coStaffHas(s, 'cast')) { ceoOpen(s, 'co_hire', { job: 'cast', f }); return; }
  }
  if (f === 'mcn' && ceoEdWant(s, t) && coStaffSeat(s, t, 'mcn', 'edit') > 0 && !coHireOK(s, 'edit', 'mcn') && can(fixed * 6) && coStaffHas(s, 'edit')) { ceoOpen(s, 'co_hire', { job: 'edit', f }); return; }
  if (coTrFields(t).includes(f)) {
    const k = coTier(t, f), kind = f === 'vidol' ? 'vt' : 'idol', nTr = coTrainees(s, null, f).length, deb = coGroupsF(t, f).filter(g => g.debuted);
    //   v387: 트레이너가 없는 분야 (배우는 사람 2명 이상)나 업무 과중인 분야가 있으면 자리 · 돈 · 명단이 될 때 더 뽑는다
    const tra = coStaffSeat(s, t, f, 'trainer') > 0 && !coHireOK(s, 'trainer', f) && can(fixed * 6) && coTrNeed(s, t, f) ? coTrRec(s, t, f, true) : null;
    if (coStaff(s, 'trainer', f).length < (f === 'music' && (C.dir !== 'profit' || deb.length) ? 2 : 1) && coStaffSeat(s, t, f, 'trainer') > 0 && nTr >= 2 && !coHireOK(s, 'trainer', f) && can(fixed * 6) || tra && (tra.why === 'ov' || tra.why === 'none' && tra.n >= 2)) { ceoOpen(s, 'co_hire_tf', { f }); return; }
    //   v402: 트레이닝 매니저 — 트레이너가 있고 연습생이 있으면 10명에 한 명
    if (coStaff(s, 'trainer', f).length && (coStaff(s, 'tmgr', f).length ? cuCPer(s, t, f) > CU.m : nTr > 0) && coStaffSeat(s, t, f, 'tmgr') > 0 && !coHireOK(s, 'tmgr', f) && can(fixed * 6) && coStaffHas(s, 'tmgr')) { ceoOpen(s, 'co_hire', { job: 'tmgr', f }); return; }
    if (!coMakeWhy(s, kind) && ceoDebut(s, t, f, kind, C, sm)) return;
    //   v359: 음악 기획사 CEO — 데뷔 팀 수 상한 6에 성향 (세계 데뷔할 팀 무게 WCO_TDB.db ÷ 세계 평균 · 회사 크기의 그룹 수 안) · 채울 연습생 수는 세계 기획사와 같은 식
    //     (성별마다 자리 TP.tr[크기] × 둘 × 세계 기획사들이 실제로 채운 몫 coTdFill × 성향 WCO_TDB.tr — 넷 아래로는 안 줄임. 경영 방향은 오디션을 여는 조건 want0으로 걸린다)
    const gcap = f === 'vidol' ? 10 : Math.max(1, Math.round(6 * ceoTdM(s, C, f, 'db')));
    const dc = deb.filter(coCapG), want0 = !dc.length || C.dir === 'rookie' ? 7 : dc.length < Math.min(coGrpCap(t, f), gcap) && deb.every(g => coGFans(g) >= 15000) && C.dir !== 'profit' ? 6 : 0;
    const fl = want0 && f === 'music' && ceoTd(s, C) && typeof coTdFill === 'function' ? coTdFill(s) : null;
    const want = fl ? Math.max(4, Math.round(2 * (TP.tr[k] || TP.tr[1]) * fl * ceoTdM(s, C, f, 'tr'))) : want0;
    if (want && coTrainees(s, kind).length < want && coTrFree(s, t, f) > 0 && !coAudWhy(s, f) && can(CO_AUD_COST[k])) { ceoOpen(s, 'co_aud_pick', { f }); return; }
    // 특기 연습실 (v241, 예전 연습실 장비): 사옥 주인 회사 CEO가 흑자일 때 노래 · 춤부터. 없으면 1칸을 들이고, 있으면 등급이 가장 낮은 방을 올린다
    if (coBld(t, f) === f && deb.length && F_net(t.f[f]) > 0 && C.dir !== 'profit') {
      const B = coBldB(t, f), lvOf = r => Math.max(0, ...B.rooms.filter(R => R.k === r.id).map(R => R.lv));
      const RM = CO_ROOMS.filter(r => r.fs.includes(f) && lvOf(r) < 3 && (r.k.includes('vocal') || r.k.includes('dance'))).sort((a, b) => lvOf(a) - lvOf(b))[0];
      if (RM) {
        const R0 = B.rooms.filter(R => R.k === RM.id).sort((a, b) => b.lv - a.lv)[0], c = R0 ? coUpgCost(R0) : coRoomVal(RM.id, 1, 1);
        const r = mo > c * 3 + fixed * 24 ? (R0 ? coUpg(s, t, f, R0) : coBuild(s, t, f, RM.id, 1)) : '';
        if (r) { addLog(s, `「${coFName(t, f)}」 CEO가 ${r}`, 'career'); return; }
      }
    }
  }
  if (f === 'vidol') for (const g of coVAutoGens(t)) {
    if (!coVGoodsWhy(s, t, g) && can(coVGoodsCost(s, g))) { addRes(s, coVGoods(s, t, g)); return; }
    if (!coVLiveWhy(s, t, g) && can(CO_VLIVE.cost) && C.dir !== 'profit') { addRes(s, coVLive(s, t, g, true)); return; }
  }
  // v179: 기획사 CEO도 그룹 굿즈 · 단독 콘서트를 연다 (기수 굿즈 · 라이브처럼)
  if (f === 'music') for (const g of coGActGrps(t)) {
    if (!coGGoodsWhy(s, t, g) && can(coGGoodsCost(s, g))) { addRes(s, coGGoods(s, t, g)); return; }
    // v193: 아이돌 그룹은 단독 콘서트를 처음부터 끝까지 알아서 기획한다 (concert.js, 공연 결과는 CEO 보고서에)
    if (g.kind === 'idol' && typeof ccWhy === 'function') { if (!ccWhy(s, t, g) && can(ccCostMin(s, 0)) && C.dir !== 'profit') { const x = ccAutoRun(s, t, g, 'ceo'); if (x) { addRes(s, x); return; } } }
    else if (!coGLiveWhy(s, t, g) && can(CO_GLIVE.cost) && C.dir !== 'profit') { addRes(s, coGLive(s, t, g, true)); return; }
  }
  if (f === 'mcn' && (C.mx || 0) <= s.t && !coMcnWhy(s, t) && coCeoCrRoom(s, t) > 0 && can(0)) { C.mx = s.t + 3; ceoOpen(s, 'co_mscout', { cut: C.dir === 'profit' ? 0.3 : 0.25 }); return; }
  // v178: MCN CEO도 기수 굿즈 · 라이브처럼 합동 콘텐츠 · 굿즈 판매 · 개인 행사를 한다 (개인 행사는 구독자가 가장 많은 크리에이터)
  if (f === 'mcn') {
    if (!coMcnGoodsWhy(s, t) && can(coMcnGoodsCost(s))) { addRes(s, coMcnGoods(s, t)); return; }
    if (!coMcnCollWhy(s, t) && can(CO_MCOLLAB) && C.dir !== 'profit') { addRes(s, coMcnCollab(s, t)); return; }
    if (!coMcnEventWhy(s, t) && can(CO_MEVENT_MIN) && coMcnBig(s).some(x => x.yt.subs >= 3e5)) { ceoOpen(s, 'co_mevent', {}); return; }
  }
  if (f === 'label' && typeof lbCeoManage === 'function' && lbCeoManage(s, t, C, can)) return; // v261
  //   v384: 일이 없는 기획 팀이 있으면 기획한다 — 만드는 작품에 아직 낼 제작비는 빼고 (coVOwe)
  if (f === 'video' && !coVWhy(s, t) && can(coVOwe(t, f))) { ceoOpen(s, 'co_vplan', {}); return; }
  if (f === 'anime' && !coAWhy(s, t) && can(coVOwe(t, f))) { ceoOpen(s, 'co_aplan', {}); return; }
}
function F_net(F) { return F.lastY ? coBizNet(F.lastY) : 0; }
// v359: 영입 후보의 성향 무게 (x — 인기 눈금 0~1: 30 이하 0 · 50 이상 1) · 무게를 둔 섞기 (대충 고를 때도 성향은 걸린다)
function ceoHiW(s, C, x) { const td = ceoTd(s, C); return td ? WCO_TDB.lo[td] * (1 - x) + WCO_TDB.hi[td] * x : 1; }
function ceoWShuffle(L, w) { return L.map(x => [x, Math.pow(U.fl(0, 1), 1 / Math.max(1e-6, w(x)))]).sort((a, b) => b[1] - a[1]).map(e => e[0]); }
// 데뷔: 꼼꼼하면 보이는 실력으로 고른 멤버가 신인 기준을 넘을 때 (오래 기다렸으면 그냥), 대충이면 1년쯤 지나서 아무나
//   v359: 음악 기획사 CEO는 기다림 (10 · 20달 · 대충이면 12달)에 성향을 곱한다 — 세계 데뷔까지 최소 달 (WCO_TDB.dm — 완성도형 14 · 장기 성장형 9 · 그 밖 TP.deb.idol[1]) ÷ 세계 기획사 평균.
//     세계처럼 데뷔한 그룹이 있을 때만 (npc.js). 안전장치 (돈이 모자라면 8달 · 32달이면 그냥)는 곱하지 않는다
function ceoDmM(s, t, f, C) {
  if (f !== 'music' || !ceoTd(s, C) || !coGroupsF(t, f).some(g => g.debuted) || typeof coTdDmAvg !== 'function') return 1;
  const dv = k => (WCO_TDB.dm[k] || TP.deb.idol[1]);
  return dv(ceoTd(s, C)) / coTdDmAvg(s, dv);
}
function ceoDebut(s, t, f, kind, C, sm) {
  if (kind === 'idol' && auMineY(s)) return false; // v404: 데뷔 오디션을 하는 해에는 다른 아이돌을 데뷔시키지 않는다 (업계 기획사와 같게)
  const L = coTrDeb(s, kind), min = kind === 'vt' ? 3 : 4;
  if (L.length < min) return false;
  const dm = ceoDmM(s, t, f, C);
  let ids;
  if (sm) {
    const B = ceoBestSet(s, kind, f); if (!B) return false;
    const wait = Math.min(...B.ids.map(i => s.t - s.people[i].co.since)), bar = coRookieBar(s, kind), poor = coM(t, f) < coFixed(s, t, f) * 18;
    if (!((B.pw >= bar + 7 && wait >= Math.round(10 * dm)) || (B.pw >= bar && wait >= Math.round(20 * dm)) || (poor && wait >= 8) || wait >= 32)) return false;
    ids = B.ids;
  } else {
    const W = L.filter(x => s.t - x.co.since >= Math.min(32, Math.round(12 * dm))); if (W.length < min) return false;
    ids = U.shuffle(W).slice(0, kind === 'vt' ? U.int(3, 5) : U.int(4, 7)).map(x => x.id);
  }
  // v241: 그 멤버가 함께 들어갈 방이 없으면 미룬다 (CEO가 맡은 사옥이면 여기서 방을 늘려 본다)
  if (coGrpFitTry(s, t, kind, ids)) return false;
  return ceoOpen(s, 'co_make', { kind, ids });
}
// CEO가 맡은 회사 창: 일을 하는 버튼은 막아 둔다 (회사 · 재정 · CEO 탭은 그대로)
function coCeoRO(a, nm) { return coRO(a, `CEO ${josa(nm, '이가')} 맡고 있다`); }
function coRO(a, why) {
  const vw = x => x.ui && x.btn === '보기'; if (vw(a)) return a; // v384: 보기만 하는 줄은 CEO가 맡은 회사에서도 열린다
  const o = Object.assign({}, a, { ok: false, why });
  if (a.opts) { if (a.opts.every(vw)) return a; o.opts = a.opts.map(x => Object.assign({}, x, { ok: false })); }
  if (a.lines) o.lines = a.lines.map(x => Object.assign({}, x, { ok: false, why }));
  return o;
}
function coTabCeo(s, t, f) {
  if (t.hire) return hireTabCeo(s, t, f);
  const C = coCeo(t, f), F = t.f[f];
  if (!C) {
    const why = ceoHireWhy(s, t, f);
    return '' +
      (ceoInHH(s, t, f) || !sfOn(s) ? actRow({ t: '인사팀이 찾기', h: '후보 셋', ok: !why, why, btn: '찾기', run: s => { fireEvent(s, 'co_ceo_pick', { f }); return ''; } }).replace('인사팀이 찾기', f === 'sf' ? '헤드헌터가 찾기' : '인사팀이 찾기') : f === 'sf' ? actRow({ t: '헤드헌터가 찾기', h: '후보 셋', ok: false, why: '헤드헌터가 없다', btn: '찾기' }) : '') + sfCeoRow(s, t, f, coM(t, f) <= 0 ? '자본금이 없다' : ''); // v406: 인사팀이 없으면 서치펌으로만
  }
  const x = ceoP(s, C), left = Math.max(0, C.end - s.t), fc = ceoFireCost(s, t, f);
  const ctd = ceoTd(s, C), R = [['CEO', `${x.name} (${gNn(x)} · ${pAge(s, x)}세)`], ['경영 성향', WCO_TD[ctd] || '-'], ['사업 실력', String(lvi(x, 'biz'))], ['기본급', `월 ${fmtWon(C.sal)}`], ['보너스', ceoPlanText(C)], ['계약', `${left}개월 남음 · 맡은 지 ${C.m || 0}개월`], ['올해 순이익', `${fmtWon(coBizNet(F.Y))}${C.goal ? ` · 목표 ${fmtWon(C.goal)}` : ''}`], ['분위기', ceoMoodW(C.mood == null ? 60 : C.mood)]];
  if (C.last) R.push(['지난 평가', `${C.last.y}년 순이익 ${fmtWonY(s, C.last.net, C.last.y)} · ${C.last.hit ? '목표 달성' : '목표 미달'}${C.last.bonus ? ` · 보너스 ${fmtWonY(s, C.last.bonus, C.last.y)}` : ''}`]); // v257: 그해 물가로
  const A = [{ t: '경영 방향', h: ceoDirH(C.dir, ctd, f), opts: ceoDirs(t, f).map(k => ({ btn: CEO_DIR[k][0], on: C.dir === k, ok: true, run: () => { if (C.dir === k) return ''; C.dir = k; return `「${coFName(t, f)}」 CEO ${x.name}에게 경영 방향을 '${CEO_DIR[k][0]}'로 정해 주었다.`; } })) },
    { t: 'CEO 해임', h: `위로금 ${fmtWon(fc.v)} · ${fc.why}`, ok: !coAway(s), why: s.army ? '군 복무 중' : '교사로 일하는 동안에는 직접 운영할 수 없다', danger: true, btn: '해임하기', confirm: `CEO ${josa(x.name, '을를')} 해임할까요?\n위로금 ${fmtWon(fc.v)}을 회사가 낸다.`, run: s => ceoFire(s, coT(s), f) }];
  return `<div class="pbn-list">${pbnHTML(x, `CEO ${x.name}`, `${gNn(x)} · ${pAge(s, x)}세${WCO_TD[ctd] ? ` · ${WCO_TD[ctd]}` : ''}`)}</div>` + infoTable(R) + A.map(actRow).join('');
}

// ───── 고용 CEO (v170): 남의 회사를 CEO로 맡는다 ─────
// 회사 직원(A&R · 트레이너 · 마케터 · 편집자 · 애니메이터)으로 일하면서 팀장급이고 사업이 30 이상이면, 가끔 그 회사 회장이 CEO를 맡아 달라고 한다
// 회사 일은 내 회사처럼 모두 내가 정하지만 자본금은 회장 돈이다: 주식이 없어 내 돈을 넣거나 배당을 받을 수 없고, 월급과 보너스만 받는다
// 해마다 1월에 회장이 정한 목표(경영 방향)를 보고, 이루면 월급 6개월치 보너스 · 두 해 연속 못 미치면 물러난다. 3년 계약, 목표를 이룬 해가 절반을 넘으면 재계약
// 연기 트레이너는 음악 기획사에서만 (v401 — 배우 소속사는 회사 분야에 없다). 사내 프로듀서는 팀장 자리가 없어 빠진다
const HIRE_JOBS = { anr: 'music', trainer: 'music', acttrainer: 'music', marketer: 'music', editor: 'mcn', animator: 'anime', headhunter: 'sf' /* v408 */ };
const HIRE_ROLE = { marketer: '마케팅 팀장', anr: 'A&R 팀장', trainer: '트레이닝 팀장', acttrainer: '트레이닝 팀장', editor: '편집 팀장', animator: '작화 팀장', headhunter: '헤드헌터 팀장' };
const HIRE_TERM = 36, HIRE_CD = 24, HIRE_BONUS_M = 6, HIRE_REP_UP = 6, HIRE_BAIL_M = 12, HIRE_FAN_UP = 0.25, HIRE_STEP = 1;
// v171: 그 회사에서 5년 이상 일했어야 제의가 온다 (재계약해도 근속은 이어진다)
const HIRE_YRS = 5;
// v171: 같은 사업 실력이면 회사 크기마다 제의 확률이 다르다. 소형은 창업자가 은퇴할 때만(드물게), 대형은 데려올 사람이 많아 까다롭다
const HIRE_TIER_P = [0, 0.4, 1, 0.5];
// v171: 소형 회사는 창업자가 일선에서 물러나며 대신 맡기는 것 (keep: 목표가 해마다 오르지 않는다 · 회사 키우기는 팬 +10% · 평판 +3)
const HIRE_KEEP_FAN = 0.1, HIRE_KEEP_REP = 3;
// 기획사가 아닌 회사(MCN · 영상 · 애니)의 돈 벌기 목표: 꼭 나가는 돈 몇 달 치 (음수면 그만큼 적자까지는 봐준다)
const HIRE_FLOOR_M = { bad: -6, flat: 0, ok: 3 };
const HIRE_COND = { bad: '몇 해째 적자가 이어지고 있다. 자본금도 넉넉하지 않다.', flat: '크게 망하지도 크게 크지도 않고 몇 해째 제자리다.', ok: '잘 돌아가고 있지만, 회장은 회사를 더 키울 사람을 찾고 있다.' };
const HIRE_COND_KEEP = { bad: '몇 해째 적자가 이어지고 있다. 창업자도 지쳤다.', flat: '크게 망하지도 크게 크지도 않고 몇 해째 제자리다.', ok: '그럭저럭 잘 돌아가고 있다. 창업자는 이제 쉬고 싶을 뿐이다.' };
// v345: 소형 회사를 맡긴 대표가 그 회사를 세운 사람이 아니면 (worldco.js wcoFounder — hire.nf) '전 대표' (Codex 검수: 제의 첫 문장만 바뀌고 계약 화면 · 결과 글은 창업자였다)
function hireOwnT(t) { return t && t.hire && t.hire.keep ? (t.hire.nf ? '전 대표' : '창업자') : '회장'; }
function hireMonthsAt(s, job) { return (s.tracks[job] || {}).months || 0; }
function hireOK(s, job) { return hireLead(s, job) && hireMonthsAt(s, job) >= HIRE_YRS * 12; }
// v389: 마케터 · 트레이너는 그 회사 종류대로 (예전엔 늘 '기획사' — 버츄얼 기획사 트레이너 · 배우 소속사 마케터가 맡으면 이름만 그 회사인 음악 기획사가 생겼다)
//   마케터: 음악 기획사 → 기획사 · MCN → MCN · 영상 제작사 → 영상 제작사 · 애니 제작사 → 애니메이션 제작사. 그 밖 (배우 소속사 · 버츄얼 기획사 · CP사 · 학원 · 인강 회사)은 CEO 제의 없음 (null)
//   트레이너: 음악 기획사만 (버츄얼 기획사는 기수 멤버를 맡고 돌려주는 길이 아직 없다)
const HIRE_MK_F = { music: 'music', mcn: 'mcn', prod: 'video', ani: 'anime' };
function hireJobF(s, job) { const t = s.tracks[job]; return job === 'editor' ? (t.mcn ? 'mcn' : 'video') : job === 'marketer' ? (typeof mkKind === 'function' && HIRE_MK_F[mkKind(t)]) || null : job === 'trainer' || job === 'acttrainer' ? (AG[t.ag] && AG[t.ag].kind === 'music' ? 'music' : null) : job === 'headhunter' ? (AG[t.ag] && AG[t.ag].kind === 'sf' ? 'sf' : null) : HIRE_JOBS[job]; }
function hireLead(s, job) {
  const t = s.tracks[job]; if (!t || !trackOn(s, job) || !t.agN) return false;
  //   v348: 방송사 · OTT · 배급사 (마케터가 일하는 방송사)는 CEO로 맡지 않는다 — 돈이 없는 세계 회사 기록 (worldco.js 'dist:')
  if (typeof wcoKeyOf === 'function' && /^dist:/.test(wcoKeyOf(t.agN) || '')) return false;
  if (!hireJobF(s, job)) return false; // v389: 맡을 수 없는 회사 종류
  //   v391: 팀장 자리가 비기를 기다리는 사람 (자격은 갖췄다 — lead.js)도 팀장급으로 본다
  const rd = typeof ldReady === 'function' && ldReady(s, job);
  if (job === 'editor' || job === 'animator') return t.mode === 'emp' && (!!t.lead || !!t.hd || rd);
  return !!t.lead || !!t.hd || rd;
}
function hireRoleN(s, job) { const t = s.tracks[job]; return t.hd ? '본부장' : t.lead ? HIRE_ROLE[job] : { marketer: MK_TIERS[t.tier], anr: 'A&R 담당자', trainer: '트레이너', acttrainer: '연기 트레이너', editor: '편집자', animator: '애니메이터', headhunter: '헤드헌터' }[job]; }
function hireTier(s, job) { const t = s.tracks[job]; return U.clamp((job === 'marketer' ? t.agT : job === 'animator' ? t.coTier : t.tier) || 1, 1, 3); }
function hireJobOf(s) { return Object.keys(HIRE_JOBS).find(j => hireOK(s, j)) || null; }
function hireOwnerN(s, t) { const o = t && t.hire && s.people[t.hire.owner]; return o ? o.name : '회장'; }
// 겸직 규칙: 지금 하는 직원 일은 그만두니 빼고 본다. 고용 CEO는 회사 대표(ceo)이면서 회사에 다니는 사람(emp)
function hireBlock(s, job) {
  const A = new Set(['agency', 'ceo', 'emp']);
  for (const o of CAREER_IDS) {
    if (o === job || o === 'agency' || !CAREERS[o] || !trackOn(s, o)) continue;
    const B = jobTags(s, o);
    for (const [a, b, why] of JOB_RULES) if ((a(A) && b(B)) || (a(B) && b(A))) return why;
  }
  return '';
}
// 매달: 그 회사에서 5년 넘게 일한 사업 30 이상 팀장급 직원에게 드물게. 중형 회사 기준 사업 30이면 한 해에 13%쯤, 60이면 25%쯤
// 소형은 0.4배(창업자가 은퇴할 때), 대형은 0.5배(데려올 사람이 많아 까다롭다). 한 번 오면 2년은 다시 안 온다
// v358: 대표 제의 궁합 — 내 경영 성향 (아직 없으면 세계 사람과 같게 성격에서 — coMyTd0)이 그 회사 성향 (지금 대표의 경영 성향)과 얼마나 맞나 (worldco.js wcoCeoFit)
function ceoOfferFit(s, job, tier) {
  const n = (s.tracks[job] || {}).agN, k = n && typeof wcoKeyOf === 'function' ? wcoKeyOf(n) : null, c = k && typeof wcoOn === 'function' && wcoOn(s) ? s.w.C[k] : null;
  return c && c.td && typeof wcoCeoFit === 'function' ? wcoCeoFit(coMyTd0(s), c.td, tier) : 1;
}
function ceoOfferMonth(s) {
  if (coAway(s) || trackOn(s, 'agency') || (s.cd.ceoOffer || 0) > s.t || hasQ(s, 'ceo_offer') || hasQ(s, 'sf_ceo')) return;
  const L = lv(me(s), 'biz'); if (L < 30) return;
  const job = hireJobOf(s); if (!job) return;
  if (wcoOn(s) && shMineTop(s, wcoKeyOf(s.tracks[job].agN))) return; // v499: 내가 가장 많은 주주인 회사는 고용 CEO가 아니라 취임한다 (shtop.js)
  //   v358: 볼록 곡선 (예전 일직선과 양 끝은 같게 — 사업 30이면 달마다 1.2%, 100이면 4%) × 성향 궁합 (세계 대표 뽑기와 같은 식 — 사용자 v358 ③ 답 2)
  const x = (L - 30) / 70, tier = hireTier(s, job);
  if (!U.chance((0.012 + 0.028 * x * x) * HIRE_TIER_P[tier] * ceoOfferFit(s, job, tier) * (s.tracks[job].hd ? LD.hd.ceo : 1))) return;
  s.cd.ceoOffer = s.t + HIRE_CD;
  queueEv(s, 'ceo_offer', 0, { job });
}
// 회장(창업자)이 바라는 것 (제의 글): 그 회사에 맞는 잣대만 보인다 (기획사는 그룹 팬, MCN은 구독자, 영상 · 애니 제작사는 평판)
function hireDirGoalN(dir, keep, f) {
  if (dir === 'rookie') return '해마다 새 그룹 하나 이상 데뷔';
  if (dir === 'profit') return keep ? '회사를 지금 형편만큼 지켜 주기 (해마다 같은 순이익 목표 · 적자 회사는 적자를 지금의 절반 이하로)' : '해마다 순이익 목표 (첫해는 회사 형편만큼, 해마다 조금씩 오른다 · 적자 회사는 3년 안에 흑자로)';
  const what = f === 'music' ? '소속 그룹 팬' : f === 'mcn' ? '소속 크리에이터 구독자' : null;
  return what ? `${what}을 해마다 +${Math.round((keep ? HIRE_KEEP_FAN : HIRE_FAN_UP) * 100)}%씩` : `회사 평판을 해마다 +${keep ? HIRE_KEEP_REP : HIRE_REP_UP}씩`;
}
// 제의 내용 (회사 사정 · 바라는 것 · 회장 · 월급). jt: { agN 회사 이름, ag, mcn } — 지금 직장이거나 서치펌이 부른 회사 (searchfirm.js sf_ceo)
function ceoOfferFill(s, d, jt) {
  const job = d.job;
  // 소형 회사 (v171): 창업자가 일선에서 물러나며 대신 맡긴다. 망해서라기보다 쉬고 싶어서라 사정이 덜 나쁘다
  if (d.keep == null) d.keep = d.tier === 1; // v406: 서치펌을 거친 제의는 빈 자리라 물려받는 것이 아니다 (searchfirm.js sf_ceo)
  //   v347: 세계 회사의 실제 돈이 있으면 회사 사정은 그 기록대로 (worldco.js — 연속 적자 · 지난해 손익 · 자본금이 고정비 몇 달치인가. 첫 어림), 없으면 예전처럼
  const wk0 = typeof wcoKeyOf === 'function' ? wcoKeyOf(d.n) : null, wc = wk0 && wcoMoneyOn(s, wk0) ? s.w.C[wk0] : null;
  d.ctd = wk0 && wcoOn(s) && s.w.C[wk0] ? s.w.C[wk0].td || null : null; // v358: 그 회사의 운영 성향 (이름만 — 궁합은 백과사전)
  if (wc) { const fx = wcoFixed(s, wk0); d.cond = wc.dl >= 2 || wc.m < fx * 6 || (wc.ly < 0 && wc.m < fx * 12) ? 'bad' : !wc.dl && wc.ly > 0 && wc.m >= fx * 18 ? 'ok' : 'flat'; }
  else { const r = Math.random(); d.cond = d.keep ? (r < 0.3 ? 'bad' : r < 0.8 ? 'flat' : 'ok') : (r < 0.55 ? 'bad' : r < 0.85 ? 'flat' : 'ok'); }
  d.dir = d.cond === 'bad' ? 'profit' : d.cond === 'flat' ? U.pick(['grow', 'profit']) : U.pick(['grow', 'profit'].concat(d.f === 'music' ? ['rookie'] : []));
  // 큰 회사는 평판이 이미 높아 '회사 키우기'보다 '돈 벌기'를 바란다
  if (d.tier >= 3 && d.dir === 'grow') d.dir = 'profit';
  //   v324: 그 회사의 회장이 이미 있으면 그 사람, 아니면 그 나이대의 경영인 · 일 없는 세계 사람 가운데 사업 특기가 좋은 사람 (npc.js wPosOwner — 해외 회사는 그 나라 사람). 없으면 예전처럼
  const ow = `${d.n} ${d.keep ? '창업자' : '회장'}`, oa = d.keep ? [62, 76] : [52, 72], mk = jt.ag && AG[jt.ag] ? AG[jt.ag].mkt || 'kr' : 'kr';
  //   v345: 소형 회사의 창업자는 그 회사의 대표 (worldco.js wcoHead — 한 회사에 대표는 한 사람). 대표가 회사를 세운 사람이 아니면 글이 '대표' (d.fd)
  const wk = d.keep && typeof wcoKeyOf === 'function' ? wcoKeyOf(d.n) : null, wb = wk ? wcoHead(s, wk) : null;
  if (wb) d.fd = wcoFounder(s, wk);
  d.owner = (wb || (typeof wPosOwner === 'function' && wPosOwner(s, oa[0], oa[1], ow, d.n, mk)) || makePerson(s, { age: U.int(oa[0], oa[1]), rel: '업계', job: ow, aff: 50, mkt: mk })).id;
  d.sal = ceoPay(d.tier, lv(me(s), 'biz'), d.f);
  d.mcn = d.sfk ? jt.mcn : job === 'editor' ? jt.mcn || null : job === 'marketer' && d.f === 'mcn' ? jt.ag || null : null; // v389: MCN 마케터가 맡으면 그 MCN 소속 크리에이터를 (편집자처럼)
}
E({
  id: 'ceo_offer', cat: 'CEO', tag: 'career', bg: 'meeting',
  title: (s, d) => `「${d.n}」 CEO 제의`,
  init(s, d) {
    const job = d.job;
    if (trackOn(s, 'agency') || !hireOK(s, job)) { d.skip = true; if (d.hd) ldCeoNo(s, (s.tracks[job] || {}).agN); return; } // v393: 대표가 비어 온 제의 (lead.js ldCeoMe)
    const jt = s.tracks[job];
    d.f = hireJobF(s, job); d.n = jt.agN; d.tier = hireTier(s, job); d.role = hireRoleN(s, job); d.yrs = Math.floor(hireMonthsAt(s, job) / 12);
    ceoOfferFill(s, d, jt);
  },
  text: (s, d) => {
    const o = s.people[d.owner], on = o ? o.name : '회장', ow = d.keep ? (d.fd === false ? '대표' : '창업자') : '회장';
    const head = d.keep ? `${d.fd === false ? `「${d.n}」 ` : `${josa(`「${d.n}」`, '을를')} 세운 `}${on} 대표가 따로 보자고 했다.\n"이제 일선에서 물러나 좀 쉬려고 하네. 회사를 자네가 대신 맡아 주게. ${d.yrs}년 동안 지켜봤는데 믿을 만하더군."`
      : `「${d.n}」 회장 ${josa(on, '이가')} 따로 보자고 했다.\n"${typeof d.hd === 'string' ? `${d.hd} 대표가 물러났네. ` : ''}우리 회사 CEO를 맡아 주게. ${d.yrs}년 동안 ${josa(d.role, '으로')} 일하는 걸 쭉 지켜봤네."`;
    return `${head}\n\n${TIER_N[d.tier]} ${CO_TYPE_N[d.f]}${WCO_TD[d.ctd] ? ` · ${WCO_TD[d.ctd]}` : ''} · ${(d.keep ? HIRE_COND_KEEP : HIRE_COND)[d.cond].replace('창업자', ow)}\n\n· 회사 일(${d.f === 'sf' ? '의뢰 · 스태프 · 영업' : '오디션 · 데뷔 · 앨범 · 스태프 · 영업 · 작품 기획'})은 내 회사처럼 모두 내가 정한다\n· ${d.keep ? `회사는 여전히 ${ow} 것이라 자본금도 ${ow} 돈이다` : '자본금은 회장 돈이다'}. ${wcoOn(s) && (k => !!k && !!s.w.C[k] && shN(s.w.C[k], s.me) > 0)(wcoKeyOf(d.n)) ? '맡은 동안에는 배당이 없고, 돈을 넣거나' : '주식이 없어 돈을 넣거나 배당을 받을 수 없고,'} 자회사도 세울 수 없다\n· 월급 ${fmtWon(d.sal)} · 3년 계약\n· ${josa(ow, '이가')} 바라는 것: ${hireDirGoalN(d.dir, d.keep, d.f)}\n· 해마다 1월에 목표를 이루면 월급 ${HIRE_BONUS_M}개월치 보너스, 두 해 연속 못 미치면 물러나야 한다\n· 3년 동안 목표를 이룬 해가 절반을 넘으면 재계약을 제안받는다\n· 맡으면 지금 하는 ${d.role} 일은 그만둔다`;
  },
  ch: (s, d) => {
    const w = hireBlock(s, d.job);
    return [{ t: 'CEO를 맡는다', ok: () => !w && !trackOn(s, 'agency') && hireLead(s, d.job), h: w || `지금 하는 ${d.role} 일은 그만둔다`, f: s => hireStart(s, d) },
      { t: '거절한다', no: 1, f: s => { if (d.hd) ldCeoNo(s, d.n); return `「${d.n}」 CEO 제의를 거절했다.`; } }];
  },
});
function hireLeaveJob(s, job) {
  const t = s.tracks[job], n = t.agN;
  if (job === 'editor' || job === 'animator') {
    const role = hireRoleN(s, job); t.hist = (t.hist || []).concat(`${n} ${job === 'editor' ? '편집팀' : '작화팀'} (CEO로)`);
    t.mode = 'free'; t.lead = false; delete t.hd; t.sal = 0; t.agN = ''; rvEnd(t); if (job === 'editor') { edOff(s); t.mcn = null; }
    t.st = 'ended'; t.endNote = `${n} ${role} (CEO로)`;
    return;
  }
  leaveEmp(s, job, 'CEO로');
}
function hireStart(s, d) {
  if (trackOn(s, 'agency') || !hireLead(s, d.job)) return '';
  const c0 = d.job === 'headhunter' && s.w && s.w.C && s.w.C['ag:' + s.tracks.headhunter.ag], dir0 = c0 && c0.sfd; // v408 (켄고 검수): 본부장으로 정해 둔 방침을 이어서
  hireLeaveJob(s, d.job); if (dir0) c0.sfd = dir0;
  const t = hireMake(s, d);
  milestone(s, `${age(s)}세에 「${t.name}」 CEO가 되었다.`);
  if (d.keep) { const o = s.people[d.owner]; if (o) { o.job = d.fd === false ? `전 ${t.name} 대표` : `${t.name} 창업자 (은퇴)`; if (typeof wPosEnd === 'function') wPosEnd(s, o); } }
  return `${d.sfk ? '' : `${josa(d.role, '으로')} 일하던 `}「${t.name}」의 CEO가 되었다!${d.keep ? ` ${d.fd === false ? '대표' : '창업자'}는 일선에서 물러나 쉬기로 했다.` : ''} 월급 ${fmtWon(t.hire.sal)} · 3년 계약. 첫 목표는 ${hireGoalText(s, t)}. 메인 화면 왼쪽의 「회사 대표」를 누르면 회사를 운영할 수 있다.`;
}
// 회사 만들기: 크기 · 사정에 맞게 이미 데뷔한 그룹 · 연습생 · 직원 · 크리에이터를 채운다. 자본금은 꼭 나가는 돈 몇 달 치 (사정이 나쁠수록 적게)
//   v366: 세계 기록이 없는 회사를 맡을 때 처음 두는 트레이너 수 (한도가 아니다 — 예전 CO_TRAINER_CAP에서 하나 뺀 수)
const HIRE_TR_N = [0, 2, 3, 7];
// v384: 맡은 제작사의 기획 PD를 한 사람씩 자기 사무실 (기획 팀)에 앉힌다. 빈 칸이 없으면 한 단계 큰 사옥으로 본다
function hirePdRooms(s, t, f) {
  const L = f === 'video' || f === 'anime' ? coStaff(s, 'pd', f) : [], b = coBld(t, f), B = coBldB(t, b); if (L.length < 2 || !B) return;
  while (coTmRooms(t, f, 'pd').length < L.length) { const p = coBldSpot(B, 1); if (!p) { const z = CO_BLD_SIZES.find(y => y.fl > B.fl); if (!z) break; B.fl = z.fl; continue; } coRoomNew(B, 'office', 1, p.fl, p.x, 1, 0, 'pd', f); }
  coTmRooms(t, f, 'pd').forEach((R, i) => { if (L[i]) { coSeatSet(L[i], R.id); R.hd = L[i].id; } });
}
function hireMake(s, d) {
  // v295: 트레이너가 아직 없는 저장(v294까지)이면 맡는 회사까지 먼저 데려오고, 기획사 연습생도 배웠을 만큼 따라잡는다 (npc.js tpTrEnsure)
  //   내 회사 이름을 넣기 전에 한다 — 넣은 뒤면 맡는 회사가 '내 회사'로 빠진다 (켄고 검수)
  if (d.f === 'music' && typeof tpTrEnsure === 'function') tpTrEnsure(s);
  // v345: 세계의 그 회사 기록 (worldco.js wcoTake — 이름을 넣기 전에): 대표는 물러나고, 헤드헌터 · 마케터는 내 회사 직원으로 (아래 staff), 평판은 그 회사의 평판 그대로
  //   (그 크기가 바로 바뀌지 않게 그 크기의 폭 안으로 — coTierOfRep: 소형 40 아래 · 중형 32~69 · 대형 62 위)
  //   헤드헌터 · 마케터는 뽑을 차례에 자리에서 내린다 (wcoMoveOut — Codex 검수: 먼저 내리면 앞서 뽑는 트레이너 지원자로 같은 사람이 뽑혀 직원 명단에 둘이 됐다). 세운 해도 그 회사 그대로
  if (typeof waStkInit === 'function' && s.npc && s.npc.L) waStkInit(s); // v382: 첫 달이 가기 전에 맡아도 곡 창고가 있게 (walbum.js — 한 번만)
  const ws = (typeof wcoTake === 'function' && wcoTake(s, d.n)) || {}, wsOut = job => typeof wcoMoveOut === 'function' ? wcoMoveOut(s, ws, job) : null;
  const old = s.tracks.agency || {}; if (old.out) s.shOut = (s.shOut || 0) + old.out; /* v499: 앞 회사에서 받은 월급 · 배당 (인생 결산) */
  const f = d.f, k = d.tier, band = [null, [5, 39], [32, 69], [62, 98]][k], rj = U.int(-4, 4);
  const rep = ws.r != null ? U.clamp(Math.round(ws.r), band[0], band[1]) : U.clamp([0, 24, 52, 78][k] + (d.cond === 'bad' ? -5 : d.cond === 'ok' ? 5 : 0) + rj, 5, 95);
  const yj = U.int(4, 18), y0 = ws.y0 != null ? ws.y0 : calY(s) - yj, rooms = {};
  for (const r of CO_ROOMS) rooms[r.id] = r.fs.includes(f) ? k - 1 : 0;
  const t = s.tracks.agency = { st: 'active', name: d.n, main: f, founded: y0, months: 0, money: 0, inv: 0, out: 0, f: { [f]: { rep, tier: k, money: 0, since: s.t - (calY(s) - y0) * 12, cap: 0, re: 0, L: {}, Y: {} } }, tr: [], groups: [], staff: [], crs: [], vw: [], vdone: [], aw: [], adone: [], past: [], rooms, audCd: {}, gen: {}, L: {}, lastL: {}, Y: {}, lastY: {}, peakF: 0, rankMax: 0, awN: 0,
    hist: (old.hist || []).concat(old.name ? [coHistLine(old)] : []),
    hire: { owner: d.owner, own: d.own ? 1 : 0, keep: !!d.keep, nf: d.fd === false ? 1 : 0, job: d.job, dir: d.dir, cond: d.cond, sal: d.sal, since: s.t, y0: calY(s), c0: calM(s), end: s.t + HIRE_TERM, m: 0, miss: 0, hits: 0, bail: 0, deb: 0, goal: 0, mcn: d.mcn || null, log: [] } };
  for (const x of ['dl', 'br', 't0', 'tm', 'df']) if (ws[x] != null) t.f[f][x] = ws[x]; coRsUnpack(t, f, ws.rs); /* v482: 그 회사의 연구 */ // v357: 그 회사의 1월 평가 기록 (연속 적자 · 1년 기회 · 크기가 바뀐 해 — worldco.js wcoTake)
  // v295: 업계 기획사를 맡으면 그 회사에서 일하던 트레이너(세계의 사람)가 그대로 내 회사 트레이너가 된다 — 분야마다 잘 가르치는 사람부터 내 회사 자리만큼 (v296: 연습생 출신 막내 트레이너까지), 모자라면 예전처럼 새 지원자
  //   일한 달은 그 회사에서 일한 해부터. 자리가 없어 남는 트레이너는 일을 그만두고 세계에 남는다 (npc.js tpTrOut)
  //   v388: 버츄얼 기획사도 그 회사 세계 트레이너를 모두 (npc.js tpTrMonth — 방송 특기)
  const ag0 = (f === 'music' || f === 'vidol') && typeof tpTrOut === 'function' && tpOn(s) ? AGENCIES.find(a => a.kind === (f === 'vidol' ? 'vtuber' : 'music') && (a.mkt || 'kr') === 'kr' && a.n === d.n) : null, wt = ag0 ? rvKeep(() => tpTrOut(s, ag0.id)) : {}; // v400: 받던 평가 · 월급을 이어서
  const staff = (job, kk, n) => { for (let i = 0; i < n; i++) { const w = job === 'trainer' ? wt[kk] && wt[kk].shift() : wsOut(job); if (d.own && !w) continue; /* v491 */ const x = w ? (job === 'trainer' ? coStaffOfW(s, t, w[0], kk, f) : coStaffFromW(s, t, w[0], job, kk, f)) : coStaffCand(s, t, job, kk, 0, f, true); coWHired(s, x); x.co.role = 'staff'; x.co.since = w && w[1] != null ? s.t - Math.max(1, (calY(s) - w[1]) * 12) : s.t - U.int(6, 60); x.co.f = f; x.job = job === 'trainer' ? trFieldN(kk) : CO_JOBS[job]; t.staff.push(x.id); rvC(s, x); /* v400 */ } };
  //   v328: 트레이너를 먼저 (그 회사에서 일하던 트레이너 — 켄고 · 봇: 마케터 · 헤드헌터를 먼저 세계에서 뽑으면 막 일을 그만둔 그 회사 트레이너가 뽑혀, 같은 사람이 트레이너 자리에도 들 수 있었다.
  //     자리가 없어 남은 트레이너는 마케터 · 헤드헌터로 뽑힐 수 있다)
  //   v366: 그 회사에서 일하던 세계 트레이너를 모두 데려온다 (분야 · 사람 수를 등급으로 자르지 않는다 — 기획-v366.md 17-2). 세계 트레이너 기록이 없는 회사만 예전처럼 기본 분야 몇 명을 지원자로
  if (f === 'music') {
    const ks = Object.keys(wt).filter(kk => wt[kk] && wt[kk].length);
    if (ks.length) { for (const kk of ks) while (wt[kk].length) staff('trainer', kk, 1); }
    else for (const kk of ['vocal', 'dance', 'rap', 'vocal', 'dance', 'variety'].slice(0, HIRE_TR_N[k])) staff('trainer', kk, 1);
  }
  if (f === 'vidol') for (const kk of Object.keys(wt)) while (wt[kk] && wt[kk].length) staff('trainer', kk, 1); // v388
  //   v402: 그 회사 트레이닝 매니저 (아래 wsX와 같게)
  while (ws.tmgrX && ws.tmgrX.length) { if (wcoAlive(s, ws.tmgrX[0][0].id)) staff('tmgr', null, 1); else ws.tmgrX.shift(); }
  //   v388: 세계 회사의 팀원 (마케터 · 캐스팅 디렉터)도 모두 (worldco.js wcoTake — 팀장 다음에 한 사람씩)
  const wsX = j => { while (ws[j + 'X'] && ws[j + 'X'].length) { if (wcoAlive(s, ws[j + 'X'][0][0].id)) staff(j, null, 1); else ws[j + 'X'].shift(); } };
  if (f !== 'sf') { staff('mkt', null, 1); wsX('mkt'); } // v203: 마케터는 어느 회사에나 (v408: 서치펌에는 없다)
  if (f !== 'music' && ws.cast) staff('cast', null, 1); // v345: 그 회사에서 일하던 캐스팅 디렉터도 내 회사로 (음악 기획사는 아래에서)
  if (f !== 'music') wsX('cast'); // v388
  if (f === 'music') {
    staff('cast', null, 1); wsX('cast'); // v388
    //   v382: 그 회사의 실제 A&R 팀 모두 (팀장부터). 세계 기록이 없는 회사만 예전처럼 한 명
    if (ws.k) { const n0 = t.staff.length; for (let n = (ws.anr || []).length; n > 0 && ws.anr.length; n--) if (wcoAlive(s, ws.anr[0][0].id)) staff('anr', null, 1); else ws.anr.shift(); if (t.staff.length > n0) (t.f.music.heads = t.f.music.heads || {}).anr = t.staff[n0]; } else if (k >= 2) staff('anr', null, 1);
    wsX('prod'); // v389: 예전에 돌려준 사내 프로듀서 (c.xp)
    hireSeedNpc(s, t, k, d.cond);
    // v284: 연습생은 세계에 늘 있는 지망생 가운데 이 회사가 데려온 사람들이다 (npc.js tpAud — 회사 크기 · 헤드헌터만큼 좋은 사람을 데려온다). 데려온 사람은 풀을 떠난다
    // v286: 먼저 이 회사에 있던 연습생 (풀에서 이 기획사 소속 — r.ag. 들어온 달도 그대로), 모자라면 예전처럼 오디션으로. 인원은 예전 그대로 (소형 3~5 · 중형 5~9 · 대형 8~13명)
    //   못 데려온 이 회사 연습생은 예전처럼 지망생으로 돌아간다 (npc.js tpAgMonth)
    //   연습생 비용(데뷔하면 그룹이 갚는 돈)은 예전처럼 30달 치까지 — 그 회사에 몇 해씩 있던 연습생도 있어서 (기획사 연습생은 23세까지 남는다), 다 셈하면 빚이 예전보다 몇 배로 커진다
    const ag = AGENCIES.find(a => a.kind === 'music' && a.mkt === 'kr' && a.n === t.name), want = [0, U.int(3, 5), U.int(5, 9), U.int(8, 13)][k];
    //   v366: 그 회사 연습생은 모두 데려온다 (등급별 인원으로 자르지 않는다). 모자라면 예전 인원까지만 오디션으로
    //   v389: 돌려준 뒤 그 회사에 남은 연습생 (진짜 사람 — npc.js tpRetOk)도 그 사람 그대로 (tpPerson)
    const own = ag && tpOn(s) ? U.shuffle(s.tp.L.filter(r => r.ag === ag.id && r.k === 'idol' && tpRetOk(s, r) /* v461: 군 복무 중인 연습생도 그 회사 사람 */)) : [], am = {};
    const cu0 = {}; for (const r of own) { am[r.id] = Math.max(1, s.t - (r.am != null ? r.am : s.t - U.int(3, 30))); if (r.cu) cu0[r.id] = { cu: r.cu, ta: r.ta, tdm: r.tdm }; if (r.ep) (cu0[r.id] = cu0[r.id] || {}).ep = r.ep; } // v402: 커리큘럼 · 담당과 함께한 달도 그대로
    const TR = own.map(r => tpPerson(s, r, t, `${t.name} 연습생`)).concat(!d.own && want > own.length ? tpAud(s, t, 'idol', null, want - own.length, `${t.name} 오디션`) : []);
    tpTake(s, TR.map(x => x.id));
    for (const x of TR) { const m = am[x.id] || U.int(3, 30); x.job = '연습생'; x.co.role = 'tr'; x.co.since = s.t - m; x.co.cost = coTrCost(t, f) * Math.min(m, 30); delete x.co.re; delete x.co.rv; Object.assign(x.co, cu0[x.id]); t.tr.push(x.id); } // v386: 심사 기록 (지원자일 때만)
  } else if (f === 'mcn') {
    if (!(EDX.on && ws.editX && ws.editX.length)) staff('edit', null, k); /* v405: 그 MCN의 실제 편집자가 있으면 그 사람들만 */ wsX('edit'); // v389: 예전에 돌려준 편집자 (c.xe)가 크기보다 많으면 모두
    //   v366: 그 MCN 소속 크리에이터는 모두 데려온다 (모자라면 예전 인원까지만 다른 크리에이터로)
    const want = [0, U.int(3, 5), U.int(6, 10), U.int(10, 16)][k], ownN = d.mcn ? coMcnPool(s, t, d.mcn).filter(r => r.yc[4] === d.mcn).length : 0, L = coMcnScout(s, t, d.own ? ownN : Math.max(want, ownN), d.mcn);
    for (const x of L) { const cut = coMcnCut(t, x, 0.25); x.co = { f: 'mcn', role: 'art', kind: 'cr', cut, left: U.int(4, 24), months: 24, since: s.t - U.int(1, 20), subs0: x.yt.subs }; coMcnMove(s, x, 'me'); x.yt.peak = Math.max(x.yt.peak || 0, x.yt.subs); t.crs.push(x.id); }
  } else if (f === 'sf') { if (!ws.k || [ws.hf].concat(ws.hfX || []).some(e => e && wcoAlive(s, e[0].id))) staff('hf', null, 1); /* 헤드헌터가 없는 회사는 없는 그대로 (켄고 검수) */ wsX('hf'); /* v408: 그 서치펌의 헤드헌터 모두 (팀장부터) */ if (ws.k && t.staff.length) (t.f.sf.heads = t.f.sf.heads || {}).hf = t.staff[0];
  } else { staff('pd', null, f === 'video' || f === 'anime' ? k : 1); wsX('pd'); } // v384: 제작사는 크기만큼 기획 팀 (소형 1 · 중형 2 · 대형 3 — 팀마다 PD 한 명, 사무실은 아래 hirePdRooms) · v389: 예전에 돌려준 기획 PD (c.xd)가 더 있으면 모두
  // v345: 쓰지 않은 그 회사 직원은 자리에서 내린다 (일 없는 세계 사람으로 — worldco.js)
  for (const j of ['cast', 'mkt', 'prod', 'edit', 'pd', 'tmgr', 'hf']) while (wsOut(j)) {} // v388: 팀원까지 · v389: 자리 없는 직원도
  t.peakF = Math.max(0, ...t.groups.map(g => g.peakF || 0));
  // v241: 회사 규모 · 사람에 맞는 사옥을 만든다 (위의 rooms = 예전 연습실 단계는 그 등급의 특기 연습실이 된다). 임대료 · 방 유지비가 꼭 나가는 돈에 들어가게 자본금 계산보다 먼저
  dvTake(s, t, f, ws, 0); // v394: 그 회사 본부장 (사옥 자리를 잡기 전에)
  coBldEnsure(s, t); hirePdRooms(s, t, f);
  dvTake(s, t, f, ws, 1); // 본부 · 그룹 · 사무실
  if (f === 'sf') sfMyIn(s, t, ws.k); // v408: 그 서치펌의 의뢰 · 보증 · 방침 · 성사 기록 (sfco.js)
  if (ws.pg) for (const g of t.groups) if (g.wo && t.staff.includes(ws.pg[g.wo]) && (s.people[ws.pg[g.wo]].co || {}).job === 'prod') g.prod = ws.pg[g.wo]; // v405: 전담 프로듀서 그대로
  const F = t.f[f], fx = coFixed(s, t, f);
  //   v347: 세계 회사의 실제 돈 · 이월결손금 그대로 (worldco.js wcoTake). 운영 자금이 모자라면 회장이 고정비 WCO_FIN.ceo달치 (제작사는 더 길게)까지 채워 준다 (t.hire.seed — 긴급 지원 한 번은 그대로)
  if (ws.m != null) {
    const mn = Math.round(fx * WCO_FIN.ceo[f === 'video' || f === 'anime' ? 1 : 0] / 1e6) * 1e6;
    F.money = Math.max(Math.round(ws.m / 1e4) * 1e4, mn); F.cap = F.money; t.hire.seed = Math.max(0, F.money - Math.round(ws.m / 1e4) * 1e4);
    if (ws.ls > 0) F.loss = ws.ls;
  } else {
    F.money = Math.round(fx * (d.cond === 'bad' ? U.int(8, 12) : d.cond === 'flat' ? U.int(12, 18) : U.int(20, 30)) / 1e6) * 1e6; F.cap = F.money;
    if (d.cond === 'bad') F.loss = Math.round(fx * U.int(6, 18) / 1e6) * 1e6;
  }
  coSync(t); t.rankMax = coRank(t);
  coTdSync(s, t); // v358: 맡은 회사의 성향 = 대표인 내 경영 성향 (정해져 있으면)
  hireGoalSet(s, t, true);
  coStkTake(s, t, ws.stk); // v382: 그 회사의 실제 곡 창고 (그룹을 다 받은 뒤)
  return t;
}
// v286: 회사를 맡을 때 이미 데뷔해 있던 그룹 · 밴드는 업계 목록에서 이 회사 소속으로 활동하던 팀이다 (이름 · 멤버 · 팬 그대로. 데려온 팀은 업계 목록에서 빠진다)
//   사용자: (그 자리에서 새로 만들던 그룹을 업계 목록에서 데려올까 묻자) "업계 목록에서 데려온다" — 소형은 2팀 · 중형은 3팀까지 (CO_GRP_CAP), 넘는 팀은 다른 회사로 옮긴다
//   대형은 처음에 다 받았는데 봇에서 6~13팀이 되자 사용자: "대형도 8팀 정도로 제한하는 게 나을 거 같은데" — 대형도 8팀까지
//   쉬는 중이 아닌 팀부터, 그 안에서는 최근에 데뷔한 팀부터 받는다. 고용 CEO로 맡을 때는 이 회사 소속 솔로 가수도 다른 회사로 옮긴다
//   v502 (사용자 2026-12-31 "이건 왜 이런 거야? 인수합병처럼 구현은 불가능함?"): 주인으로 취임하면 (own) 솔로 가수도 모두 이어받는다 (회사 모드에 솔로가 없던 때의 규칙이 남아 있었다)
//   사용자: (회사에 아이돌 그룹이 있으면 하나는 꼭 받게 할까 묻자) "그냥 최근 데뷔순으로 ㄱㄱ" — 밴드가 더 최근이면 아이돌 그룹이 다른 회사로 옮겨 갈 수 있다 (봇: 소형 12번 가운데 2번)
//   예전에는 소형 1~2팀 · 중형 2~3팀 · 대형 3~4팀을 그 자리에서 만들었다 (팬은 회사 크기만큼). 이 회사 소속 팀이 없으면 데뷔한 그룹 없이 시작한다
//   '신인 키우기'(한 해에 새 그룹 1팀 데뷔) 목표로 맡으면 한 자리를 비워 두고 받는다 (대형 7 · 중형 2 · 소형 1팀). 꽉 찬 채 시작하면 새 그룹을 못 내서 두 해 연달아 목표를 못 채우고 물러나게 된다 (켄고 검수)
//   사용자: (꽉 찬 채 시작하는 것을 어떻게 할까 묻자) "한 자리 비워 두고 받기"
function hireSeedNpc(s, t, k, cond) {
  if (!npcOn(s)) npcInit(s);
  //   v327: 부모님 (예전 주인공)의 그룹은 회사 그룹으로 데려오지 않는다 (진짜 사람인 부모님이 회사 멤버가 되지 않게 — 아래에서 다른 회사로 옮긴다)
  const own = !!(t.hire && t.hire.own), L = s.npc.L.filter(n => n.ag === t.name && (n.f === 'idolg' || n.f === 'band' || own && n.f === 'solo') && !n.me0).sort((a, b) => (a.f === 'solo') - (b.f === 'solo') || (a.ph === 'rest') - (b.ph === 'rest') || b.by - a.by);
  L.slice(0, own ? L.length : CO_GRP_CAP[k] - (t.hire && t.hire.dir === 'rookie' ? 1 : 0)).forEach((n, i) => hireSeedGroup(s, t, k, cond, i === 0 && cond === 'bad', n));
  for (const n of s.npc.L) if (n.ag === t.name && NPC_AGK[n.f] === 'music') { n.ag = npcAgPick(s, n.f, t.name); npcCtMove(s, n); npcNews(s, n, 'move', npcMoveLine(n)); }
}
// 업계 팀 하나를 회사 그룹으로: 멤버는 기록에 있는 이름 그대로 (밴드는 파트 차례 — npc.js NPC_PARTS). 예전에 내 회사 · 레이블에 있다가 업계로 돌아간 팀이면 그 사람들 그대로 (n.pi)
//   멤버 나이: 아이돌은 15~20세, 밴드는 17~24세에 데뷔한 것으로 (v290: 세계의 그 사람이면 그 사람의 태어난 해 — 연습생 풀에서 데뷔한 사람은 실제로 데뷔한 나이). 실력은 예전처럼 회사 눈금의 지원자(coCand)가 데뷔한 햇수만큼 자란 것에 그 팀의 실력 순위(npc.js npcZ — ±2.5)만큼 ±4씩 더한다
//   v298: 실제 특기를 아는 멤버(세계 기록의 sk)는 그 값 그대로 (업계에서 활동하는 동안 그 회사 트레이너만큼 자란 값 — npc.js wSingY). 예전 눈금은 특기를 모르는 멤버(처음 세계의 업계 기록)만
//   팬은 업계에서 모은 그대로. 계약: 데뷔 7년(CO_TERM)에 첫 계약이 끝나고 그 뒤로는 5년마다 재계약한 것으로 (co_renew와 같게). 사정이 나쁜 회사의 첫 팀은 계약이 곧 끝난다 (4~14개월)
//   v502: 솔로 가수 (주인으로 취임할 때) — 한 명짜리 그룹 (g.solo). 악기를 다루는 가수는 싱어송라이터 (kind 'band' — 업계 실력의 식과 같게 npc.js wPowF). 활동 이름 · 데뷔한 달 · 계약 (끝나는 달 · 회사 몫)은 업계 기록 그대로
//   특기를 모르는 팀 · 가수 (처음 세계의 업계 기록 — 실력 n.sk 하나뿐이다)에 취임하면 멤버들의 특기를 같은 비율로 늘이거나 줄여 그 업계 실력이 나오게 한다 (v502). 회사 눈금의 지원자 그대로면 이름난 팀의 실력이 취임하자마자 20~40 떨어졌다
function coSkFit(s, g, sk, met) { // met: 이미 만난 사람 — 화면에 보이던 특기 그대로 둔다
  const P = coP(s, g.members).filter(x => !met.includes(x.id)); if (!P.length) return;
  if (g.solo && g.kind === 'idol') { // 노래하는 가수로 (업계의 솔로 실력은 노래 식이다 — npc.js tpPowQ)
    const x = P[0]; if (!has(x, 'vocal')) learnSkill(s, x, 'vocal', 20); const K = learnedSkills(x), top = Math.max(...K.map(k => x.sk[k].lv)); for (const k of K) x.sk[k].lv = k === 'vocal' ? top : Math.min(x.sk[k].lv, Math.round(top * 0.7));
  }
  const L = P.flatMap(x => learnedSkills(x).map(k => [x.sk[k], x.sk[k].lv])), set = m => { for (const [q, l] of L) q.lv = U.clamp(Math.round(l * m), 1, 98); }; let b = null;
  for (let m = 0.3; m <= 4; m += 0.05) { set(m); const d = Math.abs(coPower(s, g) - sk); if (!b || d < b[1]) b = [m, d]; }
  set(b[0]); for (const [q] of L) { q.best = q.lv; q.pot = Math.max(q.pot || 0, q.lv); }
}
function hireSeedGroup(s, t, k, cond, ending, n) {
  const solo = n.f === 'solo', ssw = solo && wPowF(n, n.pi && wOn(s) ? s.w.P[n.pi[0]] : null) === 'band', band = n.f === 'band' || ssw, kind = band ? 'band' : 'idol', mb = solo ? [n.n] : npcMb(s, n).slice(0, band ? NPC_PARTS.length : 7), y = calY(s), cm = calM(s);
  // 데뷔한 지 몇 달: 기록에는 데뷔한 해만 있다 — 그해 안의 달은 고르게 (올해 데뷔했으면 이달까지)
  const dm = Math.max(1, solo ? s.t - npcD0(s, n) : (y - n.by) * 12 + cm - U.int(0, y > n.by ? 11 : cm)), dy = solo ? Math.floor((y * 12 + cm - dm) / 12) : n.by, gm = dm + 4, yrs = Math.floor(dm / 12), z = npcZ(n), gg = solo ? n.g : band ? null : npcTeamG(mb), ids = [], met = []; let known = 0; // 실제 특기를 아는 멤버가 있다
  mb.forEach((nm, i) => {
    const o = n.pi && s.people[n.pi[i]];
    // v290: 업계 기록의 그 사람 (세계의 가벼운 기록 — npc.js wPpl). 이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 밴드 파트는 그 사람 그대로, 실력은 실제 특기를 아는 사람이면 그 값 (v298 — npc.js wRealSk), 모르면 예전 눈금
    const r = !o && n.pi && wOn(s) ? s.w.P[n.pi[i]] : null, part = band ? (r || (n.pi && wOn(s) && s.w.P[n.pi[i]]) || {}).pt || NPC_PARTS[i] : null;
    let x;
    if (o && !o.alive || r && r.st === 2) return;
    { const q = n.pi && wOn(s) ? s.w.P[n.pi[i]] : null; if (q && q.sk && Object.keys(q.sk).length) known = 1; } // 이미 만난 사람 (o)도 특기 기록이 있으면 실제로 자란 값 그대로
    if (o && (!o.co || o.co.role === 'cand')) { x = o; met.push(o.id); x.co = { f: 'music', role: 'cand', kind, part: band ? (o.sk[part] ? part : NPC_PARTS.find(p => o.sk[p]) || part) : null }; }
    else {
      const da = solo ? U.clamp(dy - n.by, 14, 40) : band ? U.int(17, 24) : U.int(15, 20);
      x = coCand(s, t, kind, r ? r.g : band && !solo ? npcNameG(nm) || (U.chance(0.5) ? '여' : '남') : gg, { id: n.pi && !o ? n.pi[i] : null, name: r ? r.n : nm, a: (r ? U.clamp((r.ys != null ? r.ys : dy) - r.by, 14, 30) : da) - 1, part });
      if (r) wApply(s, x, r); else x.by = solo ? n.by : n.by - da;
      // v298: 실제 특기를 아는 사람(풀에서 데뷔한 사람 — 업계에서 활동하며 자란 값)이면 그대로 (npc.js wRealSk). 모르면 예전 눈금
      if (!wRealSk(s, x, r, part)) for (const kk of learnedSkills(x)) { const sk = x.sk[kk]; sk.lv = U.clamp(Math.round(Math.min(sk.pot, sk.lv + U.int(8, 18) + yrs * 2) + 4 * z), 1, 100); sk.pot = Math.max(sk.pot, sk.lv); sk.best = sk.lv; }
    }
    x.co.role = 'tr'; x.co.since = s.t - gm - 12; x.co.cost = 0; t.tr.push(x.id); ids.push(x.id);
  });
  if (!ids.length) return null;
  const g = coMakeGroup(s, t, kind, n.n, ids), fans = npcFans(n);
  if (solo) { const x = s.people[ids[0]]; Object.assign(g, { solo: 1, lbType: ssw ? 'ssw' : 'idol', f0: fans }); if (n.io) g.io = 1; x.job = lbKindN(g); if (n.n !== x.name) x.co.sn = n.n; if (n.cc != null) g.cut = n.cc / 100; }
  if (!known && n.sk != null && t.hire && t.hire.own) coSkFit(s, g, n.sk, met);
  // v296: 업계 목록에 스타성이 있으면 그대로 (npc.js tpStar · coNpcBack)
  if (n.st != null) g.star = n.st;
  g.f = { kr: fans, jp: Math.round(fans * U.fl(0.02, 0.08)), us: Math.round(fans * U.fl(0.01, 0.04)) };
  g.months = gm; g.debuted = true; g.debutT = s.t - dm; g.debutY = dy; g.t0 = s.t - gm; g.nsk = n.sk;
  if (ending) g.cEnd = gm + U.int(4, 14); else if (solo && n.ce != null) g.cEnd = gm + Math.max(1, n.ce - s.t); else while (g.cEnd <= gm) g.cEnd += 60;
  g.cbCount = Math.max(1, Math.floor(dm / 7)); g.nextCb = U.int(1, 5); g.promo = 0; g.sig = typeof lbSigPick === 'function' ? lbSigPick(s, coP(s, ids), kind) : U.pick(TRENDS);
  g.best = U.int(45, 62) + k * 3 + Math.round(3 * z); g.peakF = Math.round(coGFans(g) * U.fl(1, 1.5));
  //   v347: 세계 회사의 돈이 있으면 그 팀이 실제로 갚을 앨범 제작비 (worldco.js n.db), 없으면 예전처럼
  const wdb = typeof wcoNpcDebt === 'function' ? wcoNpcDebt(s, n) : null;
  g.debt = wdb != null ? wdb : cond === 'bad' && U.chance(0.6) ? Math.round(U.fl(0.3, 1.5) * k * 1e8 / 1e6) * 1e6 : 0; g.paidOnce = g.debt <= 0;
  // v290: 업계 목록에서 빠진 기록은 세계의 끝난 활동으로 남는다 (멤버는 내 회사에서 활동한다)
  //   v381: 낸 앨범 · 만들던 앨범 · 차트에 남은 곡도 그대로 (walbum.js)
  waJoin(s, n, g);
  const i = s.npc.L.indexOf(n); if (i >= 0) { s.npc.L.splice(i, 1); wEnd(s, n, 'co'); }
  return g;
}
// v286: 회사 · 레이블을 떠나는 데뷔한 팀을 업계 목록 기록으로 (npc.js npcBack). 멤버는 사람으로 남고 기록에 그 사람들을 적어 둔다 (n.pi — 다시 만나면 같은 사람)
//   밴드 멤버는 파트 차례로 (보컬 · 기타 · 베이스 · 드럼 · 키보드). 실력: v298부터 멤버의 지금 실력으로 업계 신인과 같은 식 (npc.js tpPowQ — 예전에는 업계 눈금으로 어림: 업계에서 데려온 팀은 그때 실력, 우리 회사에서 곡을 더 잘 냈으면 그만큼)
//   co: 같은 회사에 남는다 (CEO에서 물러남 — 만들던 앨범도 그대로. v381 walbum.js waLeave)
function coNpcBack(s, g, ag, co) {
  const P = coP(s, g.members).filter(x => x.alive);
  if (!P.length || typeof npcBack !== 'function') return null;
  const solo = g.solo || P.length === 1 && g.lf, band = g.kind === 'band' && !solo;
  if (band) P.sort((a, b) => NPC_PARTS.indexOf(a.co && a.co.part) - NPC_PARTS.indexOf(b.co && b.co.part));
  // v298: 업계 실력은 멤버의 지금 실력으로 업계 신인과 같은 식 (npc.js tpPowQ — 예전에는 우리 회사에서 낸 곡 점수로 거꾸로 어림했다: (가장 좋은 곡 − 46) / 0.45, 업계에서 데려온 팀은 그때 실력 아래로는 안 내려감)
  //   싱어송라이터 · 멤버 한 명만 남은 레이블 밴드는 혼자 하는 밴드 식 (npc.js npcIndie와 같게 — 켄고 검수: 보컬 솔로 식으로 세어 업계 실력이 절반 아래로 떨어졌다). 기록의 f는 'solo' 그대로
  //   v502: 회사의 솔로 가수 · 싱어송라이터 (g.solo)도 솔로로 돌아간다 (예전에는 한 명짜리 아이돌 그룹이 됐다). 랩을 더 잘하면 랩 식 (npc.js wPowF · 그 사람 기록의 rap)
  const ib = band || solo && (g.lbType ? g.lbType !== 'idol' : g.lf === 'label'), rap = solo && !ib && lv(P[0], 'rap') > lv(P[0], 'vocal');
  const f = solo ? 'solo' : band ? 'band' : 'idolg', sk = Math.round(U.clamp(tpPowQ(ib ? 'band' : rap ? 'srap' : f, P.map(x => ({ sk: x.sk, tal: x.tal, pt: ib ? x.co && x.co.part : null }))), 1, 100));
  const n = npcBack(s, { f, n: solo && !g.solo ? P[0].name : g.name, g: solo ? P[0].g : '', by: solo ? P[0].by : g.debutY || calY(s), mb: solo ? null : P.map(x => x.name), pi: P.map(x => x.id), ag, fans: coGFans(g), sk, st: g.star, dy: g.debutY || calY(s), io: g.lf ? g.lbType === 'idol' : !!g.io });
  if (n && solo && wOn(s)) { const r = s.w.P[P[0].id]; if (r) { if (rap) r.rap = 1; else delete r.rap; if (ib && P[0].co && P[0].co.part) r.pt = P[0].co.part; } }
  if (n) waLeave(s, g, n, co);
  return n;
}
function coHistLine(o) { return o.hire ? `${o.name} CEO (${o.hire.y0}~${o.closed || ''})` : `${o.name} (${o.founded}~${o.closed || ''})`; }
// 목표 (v170 실험으로 맞춤): 계약할 때의 회사 형편(b0)을 기준으로 해마다 정해진 만큼 오른다 (전해 성적을 따라 오르지 않는다 → 잘할수록 넉넉히 넘는다)
// 돈 벌기: 첫해는 회사가 그냥 굴러가면 낼 순이익(기획사는 데뷔한 그룹 수입으로 어림, 다른 회사는 꼭 나가는 돈 몇 달 치). 해마다 꼭 나가는 돈 1년 치씩 더.
//   적자가 날 회사는 첫해에 적자를 절반으로, 둘째 해에 4분의 1로, 셋째 해에 흑자로
// 회사 키우기: 기획사 · MCN은 팬(구독자)을 해마다 +25%씩, 영상 · 애니 제작사는 평판을 해마다 +6씩 (97까지). 신인 키우기: 한 해 데뷔 1팀
function hireEstNet(s, t) {
  const f = coMainF(t); let v = 0;
  if (f !== 'music') return (HIRE_FLOOR_M[t.hire.cond] || 0) * coFixed(s, t, f);
  for (const g of t.groups.filter(g => g.debuted && coGF(g) === f)) {
    // v255: 밴드는 앨범을 팬의 4~7%만 산다 (coAlbum과 같게). 예전에는 밴드도 아이돌처럼 어림해서 앨범 어림이 열 배 넘게 높았다
    const side = (g.f.kr * 200 + g.f.jp * 250 + g.f.us * 150) * coSideM(g) * 12, alb = 1.7 * (g.f.kr * (g.kind === 'band' ? (BAND_SALE.lo + BAND_SALE.hi) / 2 : 0.35 * IDOL_ALBUM_MULT) * 14000 + 2000e4);
    v += (side + alb) * CO_CUT - 1.7 * coProdCost(t, g);
  }
  v -= coFixed(s, t, f) * 12;
  return v >= 0 ? v : v * 0.5;
}
// 회사 키우기 목표로 보는 팬: 기획사는 소속 그룹 팬 합계, MCN은 크리에이터 구독자 합계 (영상 · 애니 제작사는 없어서 평판으로)
function hireFans(s, t) { const f = coMainF(t); return f === 'music' ? t.groups.filter(g => coGF(g) === 'music').reduce((a, g) => a + coGFans(g), 0) : f === 'mcn' ? coCrs(s).reduce((a, x) => a + (x.yt.subs || 0), 0) : null; }
function hireGoalSet(s, t, first) {
  const H = t.hire, f = coMainF(t), F = t.f[f];
  H.deb = 0; H.gn = first ? 12 - calM(s) : 12;
  // 기준: 계약(재계약)한 뒤 처음 목표를 정할 때의 회사 형편
  if (first || H.b0 == null) {
    const n = hireFans(s, t);
    H.gk = H.dir === 'grow' && n ? 'fans' : 'rep';
    H.b0 = H.dir === 'profit' ? hireEstNet(s, t) : H.dir === 'grow' ? (H.gk === 'fans' ? n : F.rep) : 0;
    H.fx0 = coFixed(s, t, f) * 12; H.span = 0;
  }
  H.span += H.gn / 12;
  const y = H.span, up = Math.max(0, y - 1);
  // 창업자가 맡긴 소형 회사(keep)는 목표가 해마다 오르지 않는다
  if (H.dir === 'profit') { const R = H.keep ? H.b0 : H.b0 >= 0 ? H.b0 + HIRE_STEP * H.fx0 * up : H.b0 * Math.max(0, 1 - up / 2); H.goal = Math.round(R * H.gn / 12 / 1e6) * 1e6; }
  else if (H.dir === 'grow') H.goal = H.gk === 'fans' ? Math.round(H.b0 * (1 + (H.keep ? HIRE_KEEP_FAN : HIRE_FAN_UP) * y) / 100) * 100 : Math.min(97, Math.round(H.b0 + (H.keep ? HIRE_KEEP_REP : HIRE_REP_UP) * y));
  else H.goal = 1;
}
function hireGoalText(s, t) {
  const H = t.hire, F = t.f[coMainF(t)], yr = H.gn && H.gn < 12 ? `올해 남은 ${H.gn}달` : '한 해';
  if (H.dir === 'profit') return H.goal < 0 ? `${yr} 적자 ${fmtWon(-H.goal)} 이하` : H.goal > 0 ? `${yr} 순이익 ${fmtWon(H.goal)} 이상` : `${yr} 흑자`;
  if (H.dir === 'grow') return H.gk === 'fans' ? `${coMainF(t) === 'mcn' ? '소속 크리에이터 구독자 합계' : '소속 그룹 팬 합계'} ${fmtFans(H.goal)} 이상 (지금 ${fmtFans(hireFans(s, t))})` : `회사 평판 ${H.goal} 이상 (지금 ${Math.round(F.rep)})`;
  return `한 해에 새 그룹 ${H.goal}팀 이상 데뷔 (올해 ${H.deb || 0}팀)`;
}
function hireKPI(s, t) {
  const H = t.hire, F = t.f[coMainF(t)];
  if (H.dir === 'profit') { const v = coBizNet(F.lastY || {}); return { v, hit: H.goal === 0 ? v > 0 : v >= H.goal, txt: `순이익 ${v < 0 ? '-' : ''}${fmtWon(Math.abs(v))}` }; }
  if (H.dir === 'grow') { if (H.gk === 'fans') { const n = hireFans(s, t); return { v: n, hit: n >= H.goal, txt: `${coMainF(t) === 'mcn' ? '구독자' : '팬'} ${fmtFans(n)}` }; } return { v: F.rep, hit: Math.round(F.rep) >= H.goal, txt: `평판 ${Math.round(F.rep)}` }; }
  return { v: H.deb || 0, hit: (H.deb || 0) >= H.goal, txt: `데뷔 ${H.deb || 0}팀` };
}
// 매달: 월급(회사가 낸다) · 1월 평가 · 계약 만료
// v498: 회장이 세상을 떠났을 때 — 가장 많은 주주 (가족이 물려받는다 — shares.js)가 새 회장. 회장으로 앉을 수 없으면 (미성년 · 다른 자리) 세계의 경영인 (npc.js wPosOwner). 소형의 물러난 창업자 · 전 대표도 같다
function hireOwnFix(s, t) {
  const H = t.hire, o = H && s.people[H.owner]; if (!o || o.alive !== false || !wOn(s)) return;
  wPosEnd(s, o); if (typeof shDeadChk === 'function') shDeadChk(s);
  const k = wcoOn(s) ? wcoKeyOf(t.name) : null, h = k && s.w.C[k] ? shTopS(s, wcoSh(s, k), '') : null, r = h && h !== s.me ? s.w.P[h] : null, job = `${t.name} 회장`, W = s.w.wo = s.w.wo || {}, mk = (k && (wcoSlot(k) || {}).mk) || 'kr';
  let x = null;
  if (r && r.st !== 2 && calY(s) - r.by >= 19 && !['ps', 'sj', 'tm', 'ag', 'sct', 'va', 'yc', 'vc'].some(q => r[q]) && r.ij == null && !milOn(s, r.id, r)) { W[t.name] = r.id; x = wPosMake(s, r, job, { aff: 50 }, [job, 'biz', 'own', t.name], false); }
  if (!x) x = wPosOwner(s, 52, 72, job, t.name, mk); if (!x) return;
  H.owner = x.id; H.keep = false; addLog(s, `「${t.name}」 ${josa(o.name, '이가')} 세상을 떠나 ${josa(x.name, '이가')} 새 회장이 됐다.`, 'career');
}
function hireMonth(s, t) {
  hireOwnFix(s, t); const H = t.hire, f = coMainF(t);
  H.m = (H.m || 0) + 1;
  coOut(t, H.sal, 'CEO 월급', f); earn(s, H.sal, 'CEO 월급', 'agency');
  if (calM(s) === 0) { if (H.m >= 6) hireYear(s, t); else hireGoalSet(s, t, false); }
  if (t.st === 'active' && s.t >= H.end && !H.endQ) { H.endQ = 1; queueEv(s, 'hire_end', 0, {}); }
}
function hireYear(s, t) {
  const H = t.hire, f = coMainF(t), r = hireKPI(s, t), goalT = hireGoalText(s, t), gd = rvHireG(H, r); // v400: 다섯 단계 말
  let bonus = 0;
  if (r.hit) { bonus = H.sal * HIRE_BONUS_M; coOut(t, bonus, 'CEO 보너스', f); earn(s, bonus, 'CEO 보너스', 'agency'); H.miss = 0; H.hits = (H.hits || 0) + 1; }
  else H.miss = (H.miss || 0) + 1;
  H.cEv = (H.cEv || 0) + 1; if (r.hit) H.cHit = (H.cHit || 0) + 1;
  H.last = { y: calY(s) - 1, hit: r.hit, txt: r.txt, bonus };
  (H.log = H.log || []).push(`${H.last.y}년 ${r.txt} · ${r.hit ? '목표 달성' : '목표 미달'} · 평가 ${RV.g[gd]}${bonus ? ` · 보너스 ${fmtWon(bonus)}` : ''}`);
  const fired = H.miss >= 2;
  if (!fired) hireGoalSet(s, t, false);
  queueEv(s, 'hire_eval', 0, { y: H.last.y, goalT, resT: r.txt, hit: r.hit, bonus, fired, gd });
}
E({
  id: 'hire_eval', cat: 'CEO', tag: 'career', bg: 'meeting', keepPop: true,
  title: (s, d) => `「${coT(s).name}」 ${d.y}년 평가`,
  init(s, d) { if (!coOn(s) || !coT(s).hire) d.skip = true; },
  text: (s, d) => {
    const t = coT(s), H = t.hire, on = hireOwnerN(s, t), L = [`목표: ${d.goalT}`, `결과: ${d.resT} · ${d.hit ? '달성' : '미달'}`].concat(d.gd != null ? [`평가: ${RV.g[d.gd]}`] : [], ''); // v400
    if (d.hit) L.push(`${hireOwnT(t)} ${josa(on, '이가')} 약속대로 보너스 ${fmtWon(d.bonus)}을 줬다.`);
    else if (d.fired) L.push(`두 해 연속 목표에 못 미쳤다. ${hireOwnT(t)} ${josa(on, '은는')} CEO를 바꾸겠다고 한다.`);
    else L.push(`"내년에도 이러면 곤란하네." 한 해 더 못 미치면 물러나야 한다.`);
    if (!d.fired) L.push(`\n올해 목표: ${hireGoalText(s, t)} · 계약 ${Math.max(0, H.end - s.t)}개월 남음`);
    return L.join('\n');
  },
  ch: (s, d) => [{ t: '확인', f: s => d.fired ? hireEnd(s, '경질') : '' }],
});
E({
  id: 'hire_end', cat: 'CEO', tag: 'career', bg: 'meeting', keepPop: true,
  title: s => `「${coT(s).name}」 CEO 계약 만료`,
  init(s, d) {
    const t = coOn(s) && coT(s); if (!t || !t.hire) { d.skip = true; return; }
    const H = t.hire; d.ev = H.cEv || 0; d.hit = H.cHit || 0; d.ok = d.hit * 2 > d.ev;
    if (d.ok) d.sal = Math.max(H.sal, Math.round(ceoPay(coTier(t, coMainF(t)), lv(me(s), 'biz'), coMainF(t)) * 1.1 / 10e4) * 10e4);
  },
  text: (s, d) => { const t = coT(s), on = hireOwnerN(s, t); return d.ok ? `3년 계약이 끝났다. ${hireOwnT(t)} ${josa(on, '이가')} 말했다. "자네 덕에 회사가 제대로 굴러가네. 3년 더 맡아 주게."\n\n재계약하면 월급 ${fmtWon(d.sal)} (지금 ${fmtWon(t.hire.sal)})` : `3년 계약이 끝났다. 평가 ${d.ev}번 중 목표를 이룬 해가 ${d.hit}번뿐이라, ${hireOwnT(t)} ${josa(on, '은는')} 재계약하지 않겠다고 한다.`; },
  ch: (s, d) => d.ok ? [{ t: '3년 더 맡는다', f: s => { const t = coT(s), H = t.hire; if (!H) return ''; H.sal = d.sal; H.end = s.t + HIRE_TERM; H.endQ = 0; H.renew = (H.renew || 0) + 1; H.cEv = 0; H.cHit = 0; H.b0 = null; return `「${t.name}」 CEO로 3년 재계약했다. 월급 ${fmtWon(d.sal)}.`; } },
    { t: '그만둔다', no: 1, f: s => hireEnd(s, '계약 만료') }] : [{ t: '확인', f: s => hireEnd(s, '계약 만료') }],
});
// 자본금이 바닥나면: 회장이 한 번은 메워 준다 (모자란 돈 + 꼭 나가는 돈 1년 치). 두 번째에는 물러나야 한다
E({
  id: 'hire_short', cat: '자본금', title: '빚 한도 초과', tag: 'career', keepPop: true,
  //   v357: 빚이 한도를 넘을 때만 (세계 회사와 같은 한도 coLim)
  init(s, d) { const t = coOn(s) && coT(s); if (!t || !t.hire || -coM(t) <= coLim(t, coMainF(t))) { d.skip = true; return; } d.last = (t.hire.bail || 0) >= 1; d.need = Math.ceil((-coM(t) + coFixed(s, t, coMainF(t)) * HIRE_BAIL_M) / 1e6) * 1e6; },
  text: (s, d) => { const t = coT(s), on = hireOwnerN(s, t), ln = `빚 ${fmtWon(-coM(t))} · 한도 ${fmtWon(coLim(t, coMainF(t)))}`; return d.last ? `${ln}\n\n빚이 또 한도를 넘었다. ${hireOwnT(t)} ${josa(on, '은는')} 더는 돈을 넣지 않겠다며 CEO 자리에서 물러나라고 한다.` : `${ln}\n\n${hireOwnT(t)} ${on}에게 사정을 말했다.\n\n"이번 한 번은 메워 주지. 다음엔 없네." ${josa(hireOwnT(t), '이가')} ${fmtWon(d.need)}을 넣어 주었다.`; },
  ch: (s, d) => d.last ? [{ t: '확인', f: s => hireEnd(s, '자금난') }] : [{ t: '확인', f: s => { const t = coT(s); if (!t.hire) return ''; coIn(t, d.need, '출자 받음', coMainF(t)); t.hire.bail = (t.hire.bail || 0) + 1; return `${josa(hireOwnT(t), '이가')} ${fmtWon(d.need)}을 넣어 급한 불을 껐다.`; } }],
});
// 맡은 회사의 사람들을 업계로 (물러날 때 hireEnd · 자녀에게 넘길 때 npc.js npcCarry)
// v286: 데뷔한 그룹 · 밴드는 이 회사 소속 그대로 업계 목록으로 돌아간다 (회사는 회장에게 돌아간다). 프로젝트 그룹은 흩어진다
//   음악 기획사 목록에 없는 이름이면(다른 분야 회사의 마케터가 맡은 회사 — 예전부터) 다른 음악 기획사 소속으로 (불러올 때 npcAgFix가 하던 것을 바로 — 켄고 검수)
//   v347: 남은 앨범 제작비는 업계 팀이 그대로 갚는다 (worldco.js n.db)
function hireGive(s, t) {
  const nag = typeof npcAgs !== 'function' || npcAgs('idolg').some(a => a.n === t.name) ? t.name : npcAgPick(s, 'idolg', '소속 없음');
  const gw = t.gw = {}; // v382: 그룹 번호 → 업계 기록 번호 (곡 창고를 돌려줄 때 — worldco.js warGive)
  const pg = t.gpd = {}; // v405: 업계 기록 번호 → 전담 프로듀서 (worldco.js wcoGive)
  for (const g of t.groups) if (g.debuted && !g.proj && coGF(g) === 'music') { const GP = coGProd(s, g), n = coNpcBack(s, g, nag, nag === t.name); if (n && nag === t.name) { gw[g.id] = n.id; if (GP) pg[n.id] = GP.id; } if (n && g.debt > 0 && typeof wcoNpcDebtSet === 'function') wcoNpcDebtSet(n, nag, g.debt); }
  hireTrBack(s, t);
  for (const x of coP(s, t.tr.concat(...t.groups.map(g => g.members)))) x.co = null;
}
// v389: 연습생 · 데뷔 전 그룹 멤버 · 데뷔조는 그 회사 연습생으로 세계 연습생 풀에 (npc.js tpFromP — 진짜 사람 그대로 r.ret · 들어온 달 그대로 · 사용자 2026-12-22 "좋아, 시작")
//   그 회사 트레이너에게 배우며 자라고, 그 회사에서 데뷔하거나 나이가 차면 '전 연습생'으로 세계에 남는다 (npc.js tpLeave). 예전에는 연결만 끊겨 소속 없는 '연습생'으로 멈춰 있었다
//   밴드 연습생은 회사 밖 밴드 지망생으로 (세계 기획사는 밴드를 내지 않는다 — 소속 없이 데뷔하는 밴드 npc.js tpDebut). 그 회사가 세계 음악 기획사가 아니면 (예전 저장) 모두 회사 밖 지망생으로
//   버츄얼 연습생은 예전처럼 (세계 버츄얼 기획사는 기수 명단이라 — 버츄얼 기획사는 v389부터 맡지 않는다)
function hireTrBack(s, t) {
  if (typeof tpFromP !== 'function' || typeof tpOn !== 'function' || !tpOn(s)) return;
  const ag = AGENCIES.find(a => a.kind === 'music' && (a.mkt || 'kr') === 'kr' && !a.off && a.n === t.name) || null, G = t.groups.filter(g => !g.debuted && !g.proj && coGF(g) === 'music');
  const ids = [...new Set(t.tr.concat(...G.map(g => g.members), ...(t.squads || []).map(q => q.ids || [])))];
  for (const x of coP(s, ids)) {
    if (x.alive === false || !x.co || x.co.role === 'cand' || x.co.kind === 'vt') continue;
    const g = G.find(z => z.members.includes(x.id)), band = x.co.kind === 'band' || !!(g && g.kind === 'band');
    const r = tpFromP(s, x, band ? 'band' : 'idol', band ? null : ag, x.co.since != null ? x.co.since : s.t, band ? x.co.part || null : null);
    if (band && ag && kidOwn(x)) r.hb = [ag.id, x.co.since != null ? x.co.since : s.t]; /* v471: 밴드 연습생은 세계 기록에 회사가 남지 않는다 — 그 자녀로 이어 하면 그 회사의 연습생으로 (heir.js heirTr) */ cuDel(r); if (r.ag && x.co.cu) Object.assign(r, { cu: x.co.cu, ta: x.co.ta || {}, tdm: x.co.tdm || {} }); if (r.ag && x.co.ep) r.ep = x.co.ep; else delete r.ep; // v402 · v403
    x.co = null; x.job = band ? '밴드 지망생' : '연습생';
  }
}
// v389: 맡은 회사를 돌려준다 (물러날 때 hireEnd · 자녀에게 넘길 때 npc.js npcCarry — 같은 순서. 기획-v389.md 후반부 4)
//   사람을 세계 기록에 먼저 앉히고 (데뷔한 그룹 → 업계 · 연습생 → 그 회사 연습생 · 직원 · 트레이너 → 그 회사 기록), 마지막에 내 회사와의 연결을 끊는다. 예전 npcCarry는 사옥 보증금 · 크리에이터 소속을 빠뜨렸다
//   v466: mcn — 부모가 세운 회사를 넘길 때 크리에이터가 남는 회사 (heir.js coHandover. 맡은 회사는 t.hire.mcn)
function hireReturn(s, t, mcn) {
  const H = t.hire || { mcn }, WK = coHandPj(s, t); // v467: 만들던 작품은 그 회사가 이어서 (heir.js)
  hireGive(s, t);
  // v345: 세계의 그 회사 기록 (worldco.js wcoGive — 직원과의 연결을 끊기 전에): 평판은 내 회사 그대로, 헤드헌터 · 마케터는 그 회사에 남고, 대표는 물러났던 사람이 (없으면 세계에서)
  //   v367: 맡은 동안 이사하며 낸 사옥 보증금은 돌려받아 세계 회사에 넘긴다 (맡을 때 받은 사옥은 보증금 0 — coBldMigrate). wcoGive는 모회사 돈만 넘기니 모회사로
  for (const b of coBlds(t)) { const B = coBldB(t, b); if (B && B.dep > 0) { coIn(t, B.dep, '사옥 보증금 돌려받음', coMainF(t)); B.dep = 0; } }
  CO_LV = true; try { wcoGive(s, t); } finally { CO_LV = false; }
  if (t.f.sf) sfMyOut(s, t); // v408
  for (const x of coStaff(s)) x.co = null;
  for (const x of coCrs(s)) { x.co = null; coMcnMove(s, x, H.mcn); } coHandWork(s, t.name, WK);
  t.tr = []; t.groups = []; t.staff = []; t.crs = []; t.vw = []; t.aw = []; t.squads = []; if (typeof scEnd === 'function') scEnd(t); /* v451 */ if (typeof rcEnd === 'function') rcEnd(s, t); // v452
}
// 물러나기: 회사는 회장에게 돌아간다. 사람들은 그 회사에 남고 나와의 연결만 끊긴다
function hireEnd(s, why) {
  const t = coT(s), H = t && t.hire;
  if (!H || t.st !== 'active') return '';
  hireReturn(s, t); if (s.aud && s.aud.nw) auNwGive(s); // v405: 이름을 정하기 전이던 방송 그룹은 바로 그 회사에서 데뷔한다 (다음 달까지 기다리면 그 연습생들이 다른 새 그룹으로 먼저 데뷔했다)
  t.st = 'ended'; t.closed = calY(s); t.endNote = `${t.name} CEO (${why})`;
  s.cd.ceoOffer = s.t + HIRE_CD;
  milestone(s, `${age(s)}세에 「${t.name}」 CEO 자리에서 물러났다. (${why})`);
  return `「${t.name}」 CEO 자리에서 물러났다.${why === '사임' ? '' : ` (${why})`}`;
}
// 회사 창 (고용 CEO): 회사 탭에는 돈 넣기 · 대표 월급 · 정리 대신 사임, CEO 탭은 내 계약
function hireTabHome(s, t, f) {
  const H = t.hire, lm = coLocM(s), rk = Math.max(coRank(t), t.rankMax || 0);
  let h = infoTable([['규모', coRepLine(s, t, f)], ...coEvRow(s, t, f), ...coTdRow(s, t, f), ...(typeof schPaCoRow === 'function' ? schPaCoRow(s, t, f) : []), [hireOwnT(t), hireOwnerN(s, t)], ['내 자리', `CEO · 월급 ${fmtWon(H.sal)} · 계약 ${Math.max(0, H.end - s.t)}개월 남음`], ['이번 목표', hireGoalText(s, t)], lm > 1 ? ['사는 곳 효과', `${REGION_BY[s.region].n} · 대표가 직접 하는 회사 일 효율 +${Math.round((lm - 1) * 100)}%`] : null, ['그룹 등급', coRankName(t, rk)], t.f.music ? ['받은 상', `${t.awN}개`] : null]);
  const A = [{ t: 'CEO 사임', h: '계약 중에 그만두면 남은 보너스는 없다', ok: true, danger: true, btn: '사임하기', confirm: `정말 「${t.name}」 CEO를 그만둘까요?`, run: s => hireEnd(s, '사임') }];
  return h + `<div class="sec-h">할 수 있는 일</div>` + A.map(actRow).join('') + (t.hist && t.hist.length ? `<div class="sec-h">예전에 운영한 회사</div>${t.hist.map(x => `<div class="ms">· ${U.esc(x)}</div>`).join('')}` : '');
}
function hireTabCeo(s, t, f) {
  const H = t.hire, R = [[hireOwnT(t), hireOwnerN(s, t)], [`${josa(hireOwnT(t), '이가')} 바라는 것`, CEO_DIR[H.dir][0]], ['이번 목표', hireGoalText(s, t)], ['월급', fmtWon(H.sal)], ['보너스', `목표를 이루면 월급 ${HIRE_BONUS_M}개월치 (${fmtWon(H.sal * HIRE_BONUS_M)})`], ['계약', `${Math.max(0, H.end - s.t)}개월 남음 · 맡은 지 ${H.m || 0}개월${H.renew ? ` · 재계약 ${H.renew}번` : ''}`], ['자본금 지원', H.bail ? '이미 한 번 받았다 (다음엔 없다)' : `바닥나면 한 번은 ${josa(hireOwnT(t), '이가')} 메워 준다`]];
  if (H.miss) R.push(['경고', '지난해 목표에 못 미쳤다 · 올해도 못 미치면 물러난다']);
  if ((H.log || []).length) R.push({ h: '지난 평가', items: H.log.slice().reverse() });
  return infoTable(R) + `<p class="hint" style="margin-top:var(--sp-2)">해마다 1월에 ${josa(hireOwnT(t), '이가')} 지난해 성적을 본다. 목표를 이루면 보너스, 두 해 연속 못 미치면 물러난다. 3년 계약이 끝날 때 목표를 이룬 해가 절반을 넘으면 재계약을 제안받는다.</p>`;
}
