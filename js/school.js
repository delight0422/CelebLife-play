// ───── v300: 학교 24곳 (14 세계 · 교육 개편 — 14-3) ─────
// 사용자 (2026-12-07 기획서 4~5장): 아이돌 예고 6 · 배우 예고 6 · 방송영상고 3 · 만화애니메이션고 3 · 상업고 3 · 외고 3곳 (상위 · 중위 · 하위). 일반고는 지금처럼 둔다
//   학교마다 이름 · 지역 · 명성 · 특색 · 선생님 · 시설 · 반 크기 · 제휴 회사가 있다. 학교 크기는 '크게' — 학년마다 상위 120명 · 중위 90명 · 하위 60명, 한 반 15~30명
//   사용자 (2026-12-08 — 학교의 '아직 정할 것'을 여쭙자): 선생님 · 시설 · 반 크기는 상위 대형 · 중위 중형 · 하위 소형 기획사 트레이너만큼 (39~66 · 27~54 · 15~42) · 최고급 · 좋은 · 기본 · 20 · 25 · 30명쯤
//     학교 실기 수업으로 느는 빠르기는 하위 = 일반 학원 · 상위 = 명문 학원 · 중위 = 그 가운데 (v302 — schLm · schLesM · schLesson)
//   학교 이름은 'xx예고'처럼 간결하게, 직업 이름(배우 · 아이돌 · 모델 등)은 어느 학교에도 넣지 않는다
//     (사용자: "서울공연예술고등학교처럼 활동 이름이 들어가는 건 괜찮은데 직업 이름이 들어가면 좀 이상해짐. 예고뿐만 아니라 다른 학교들도 다 포함이야")
//   v300 (학교 바탕): 학교와 선생님이 세계에 생기고, 해마다 3월에 선생님이 바뀐다. 입시 · 수업 · 시험 · 대회 · 장학금 · 졸업 · 검색 창은 다음 버전들 (세계-설계.md 9장)
//   v301 (입시 · 반 배정): 11월에 그해 15살인 한국 아이가 두 곳까지 지원하고, 3월에 들어가 반을 나눈다 (아래 v301)
//   v302 (수업 · 시험 · 석차): 학과 특기는 학원과 학교 실기 수업으로 늘고 (schLesM — v307부터 둘을 더한다), 7월 · 12월에 시험을 봐 학교 · 학년 · 학과 안 석차를 적는다 (schExam — 아래 v302)
//   v303 (대회 · 공연): 해마다 전국 청소년 대회 8개에 13~18살 아이가 나가 상을 받고 (schContest — 사람 기록 aw · 학교 pc · pl), 학기 끝 · 2월에 학과마다 교내 공연 · 작품 발표 (schShow — 결과만, 학교 sh)
//   v304 (장학금 · 교내 오디션 · 캐스팅): 해마다 3월에 2 · 3학년 장학금을 지난 성적으로 다시 정하고 (schSchY — 학교마다 규모 sj), 4월에 예고의 제휴 음악 기획사가 교내 오디션 (schAud), 대회 · 공연 · 시험 뒤에 기획사가 회사 밖 아이돌 지망생을 캐스팅 (schCast), 재학생이 연습생이 된 길은 학교 au에 (기획사 오디션도 — schAgIn. 내 회사(대표)가 뽑은 재학생 · 밴드 · 버츄얼 동기는 14-4 · 14-10에서)
//   v305 (졸업 · 진로 · 학교 명성): 2월에 3학년이 졸업하며 진로를 정하고 (schGrad · schCareer — hs[9] 진로 · hs[10] 졸업 수석, 학교 gn · gd), 해마다 학교 명성이 같은 종류 안에서 실적 차례로 오르내린다 (schFmY — 학교 yp · fa)
// s.w.S[학교 id]: { id, n 이름, ty 종류(SCH_TY), t 처음 등급(1 하위 · 2 중위 · 3 상위), rg 지역(REGIONS id), ft 특색 특기(그 과목 선생님이 한 명 더), fd 특색 학과(없으면 없음 — v301: 정원 1.5배, schSeats),
//   pa 제휴 회사 자리 (회사 이름이 아니라 자리 — 인생마다 회사 이름이 다시 뽑히고 문을 닫으면 그 자리에 새 회사가 생긴다: 'ag:기획사 id' · 'prod:영상 제작사 차례(video.js PROD_COS)' · 'ani:애니 제작사 차례(anime.js ANIME_COS)'),
//   fm 명성 0~100 (등급은 명성으로 — schTier), rm 교실 · hl 빌린 공연장 (v425 — schrm.js. 예전의 시설 한 칸 fc는 없앴다), cs 한 반 인원, sz 학년마다 뽑는 인원, y0 세운 해, T { 과목(특기): [선생님 번호, …] } }
//   선생님은 세계의 사람(s.w.P)이다: sct 일하는 학교 id · sck 가르치는 과목 · scy 그 학교에서 일하기 시작한 해
//     그만두면 지난 일(th — 트레이너 · 학원 강사와 같은 줄)에 [시작한 해, 끝난 해, 학교 이름, 과목, 학교 id]
//   v304: sj 장학금 규모 (0 없음 · 1 낮음 · 2 보통 · 3 높음 · 4 매우 높음 — 없으면 기본값 schSj) · au [[해, 길 (0 교내 오디션 · 1 대회 · 2 공연 · 3 시험 캐스팅 · 4 기획사 오디션), 기획사 id, 번호, 그때 회사 이름]] 기획사 연습생이 된 재학생 (최근 20년)
//     회사 이름도 적는다 — 회사가 문을 닫으면 같은 자리(id)에 이름이 다른 새 회사가 생긴다 (game.js coBust — 켄고 검수: 지난 줄이 새 회사로 보였다. 트레이너 · 선생님의 지난 일 th처럼)
//   v423: ow 이사장 · fo 설립자 · mo 돈 · bk 해마다의 수입 · 지출 · br 바닥남 (schop.js) · od 연 학과 (schDpL)
//   v305: gn 누적 졸업생 · gd [[해, 졸업생 수, 졸업 수석 번호]] (최근 20년) · yp 이번 해 실적 · fa 지난 해들과 섞은 실적 (학교 명성 schFmY)
//   s.w.sm: 학교의 한 달을 마친 달 (schMonth) · s.w.tf: 처음 선생님 채우기를 마쳤다 (없으면 다음 달에 마저 채운다 — 켄고 검수)
// 학교 종류: n 종류 이름 · fee 학비가 있는 학교 (형편으로 지원할 수 있는 등급이 정해진다 — 입시 버전) · d 학과 { id, n 이름, k 그 학과에서 빨리 느는 특기, w 정원 몫, sel 입시에서 크게 보는 재능 }
//   학과 · 특기는 지금 고등학교(events.js hs_choice)와 같은 갈래에 기획서 4장의 학과를 더했다
const SCH_TY = {
  mus: { n: '예술고 (실용음악 · 실용무용)', fee: 1, d: [{ id: 'pm', n: '실용음악과', k: ['vocal', 'rap', 'guitar', 'bass', 'piano', 'keyboard', 'drum', 'compose'], w: 0.6 }, { id: 'pd', n: '실용무용과', k: ['dance'], w: 0.4 }] },
  act: { n: '예술고 (연극영화 · 모델)', fee: 1, d: [{ id: 'th', n: '연극영화과', k: ['acting', 'direct', 'script'], w: 0.7 }, { id: 'md', n: '모델과', k: ['acting'], w: 0.3, sel: ['looks', 'athletic'] }] },
  brd: { n: '방송영상고', d: [{ id: 'bv', n: '방송영상과', k: ['direct', 'edit', 'art'], w: 0.4 }, { id: 'be', n: '방송연예과', k: ['variety', 'acting'], w: 0.3 }, { id: 'bm', n: '방송음악과', k: ['compose', 'lyric', 'vocal'], w: 0.3 }] },
  ani: { n: '만화애니메이션고', d: [{ id: 'cm', n: '만화창작과', k: ['art', 'script'], w: 0.5 }, { id: 'an', n: '애니메이션과', k: ['art', 'direct'], w: 0.5 }] },
  com: { n: '상업고', d: [{ id: 'fn', n: '금융경영과', k: ['biz', 'study'], w: 0.4 }, { id: 'mk', n: '마케팅과', k: ['biz', 'script'], w: 0.3 }, { id: 'tb', n: '관광비즈니스과', k: ['biz', 'en', 'jp'], w: 0.3 }] },
  fl: { n: '외고', fee: 1, d: [{ id: 'ef', n: '영어과', k: ['en'], w: 0.6 }, { id: 'jf', n: '일본어과', k: ['jp'], w: 0.4 }] },
};
// 처음 학교 24곳 — [id, 이름, 종류, 처음 등급, 지역, 특색 특기, 특색 학과, 제휴 회사 자리, 처음 명성, 세운 지 몇 해]
//   이름은 실제 학교 · 게임 속 회사 · 방송사 이름과 겹치지 않는 말로 지었다 (2026-12-08 — js 전체에서 찾아 없는 말만)
//   제휴는 학교 등급과 같은 크기의 회사 (아이돌 예고는 음악 기획사, 배우 예고는 배우 · 모델 소속사 (v347: 모델 에이전시를 배우 소속사로 합쳤다), 방송영상고는 영상 제작사, 만화애니메이션고는 애니 제작사). 상업고 · 외고는 없다
//   특색은 제휴 회사를 따른다 (예: 보컬 명가 · 힙합 명가와 제휴한 선율예고는 보컬 · 랩)
const SCH0 = [
  ['m1', '선율예고', 'mus', 3, 'seoul', ['vocal', 'rap'], null, ['ag:lum', 'ag:bw'], 82, 41],
  ['m2', '청람공연예술고', 'mus', 3, 'gangnam', ['dance'], 'pd', ['ag:apex'], 78, 33],
  ['m3', '예솔예고', 'mus', 2, 'seoul', ['vocal'], null, ['ag:hn', 'ag:mo'], 58, 37],
  ['m4', '새솔예고', 'mus', 2, 'metro', ['dance', 'guitar'], null, ['ag:sb', 'ag:ot'], 54, 26],
  ['m5', '해람예고', 'mus', 1, 'metro', ['compose'], null, ['ag:dt', 'ag:jb'], 32, 18],
  ['m6', '도람예고', 'mus', 1, 'city', ['rap'], null, ['ag:bd'], 28, 14],
  ['a1', '서담예고', 'act', 3, 'seoul', ['acting'], null, ['ag:prime', 'ag:signa'], 80, 45],
  ['a2', '예담예고', 'act', 3, 'gangnam', ['acting'], 'md', ['ag:grand'], 77, 29],
  ['a3', '온결예고', 'act', 2, 'metro', ['acting'], null, ['ag:raon', 'ag:ondam'], 56, 31],
  ['a4', '서온예고', 'act', 2, 'seoul', ['direct'], null, ['ag:move'], 55, 24],
  ['a5', '은결예고', 'act', 1, 'metro', ['acting'], null, ['ag:ssi', 'ag:hanbit'], 31, 16],
  ['a6', '담솔예고', 'act', 1, 'city', ['script'], null, ['ag:dodam'], 27, 21],
  ['b1', '늘품방송고', 'brd', 3, 'seoul', ['direct'], null, ['prod:0', 'prod:1', 'prod:2'], 76, 38],
  ['b2', '새온방송고', 'brd', 2, 'metro', ['variety'], 'be', ['prod:3', 'prod:4', 'prod:5'], 52, 27],
  ['b3', '해담방송고', 'brd', 1, 'city', ['edit'], null, ['prod:6', 'prod:7', 'prod:8'], 30, 19],
  ['n1', '별가람애니고', 'ani', 3, 'metro', ['art'], null, ['ani:0', 'ani:1', 'ani:2'], 74, 30],
  ['n2', '예빛애니고', 'ani', 2, 'seoul', ['direct'], 'an', ['ani:3', 'ani:4', 'ani:5'], 51, 22],
  ['n3', '동솔애니고', 'ani', 1, 'city', ['script'], 'cm', ['ani:6', 'ani:7', 'ani:8'], 29, 13],
  ['c1', '이랑상고', 'com', 3, 'seoul', ['biz'], 'fn', [], 70, 62],
  ['c2', '들샘상고', 'com', 2, 'metro', ['en'], 'tb', [], 50, 48],
  ['c3', '푸름상고', 'com', 1, 'town', ['biz'], 'mk', [], 28, 55],
  ['f1', '빛누리외고', 'fl', 3, 'seoul', ['en'], 'ef', [], 84, 36],
  ['f2', '해윰외고', 'fl', 2, 'metro', ['jp'], 'jf', [], 57, 28],
  ['f3', '차오름외고', 'fl', 1, 'city', ['en'], null, [], 33, 17],
];
// 등급(1 하위 · 2 중위 · 3 상위)마다: cs 한 반 인원 · sz 학년마다 뽑는 인원 (사용자 2026-12-07 '크게')
//   tier: 명성 → 등급 문턱 (중위 · 상위) · ta: 선생님이 일하는 나이 [처음, 정년 — 우리나라 교사 정년 62살] · th: 새로 데려올 수 있는 나이 끝 (5년은 일하게)
//   ts: 처음 세계의 선생님이 그 학교에서 일한 햇수 끝 (그 안에서 고르게 — 지난 일이 비지 않게)
const SCH = { cs: [0, 30, 25, 20], sz: [0, 60, 90, 120], tier: [42, 67], ta: [25, 62], th: 57, ts: 20 };
function schOn(s) { return !!(wOn(s) && s.w.S); }
// v437: 지난 일을 번호로 읽을 때 — 문 닫은 학교 (s.w.SX — schnw.js)까지. 지금 있는 학교를 도는 곳은 s.w.S 그대로
function schRec(s, id) { return s.w.S[id] || (s.w.SX || {})[id] || null; }
// 명성으로 보는 등급 (선생님을 데려올 때 실력 — 같은 크기의 기획사 트레이너와 같게, company.js coStaffL)
function schTier(sc) { return sc.fm >= SCH.tier[1] ? 3 : sc.fm >= SCH.tier[0] ? 2 : 1; }
// v506: 공립 학교 (sc.pu 1) — 교육청이 운영하고 이사장이 없다 (schop.js schPubEnsure). 처음 학교 가운데 이 열 곳이고, 그 뒤에 세우는 학교는 모두 사립이다 (사용자 2027-01-01: '10곳을 공립으로')
//   학비는 사립 예고 · 외고에만 있다 (SCH_TY의 fee를 바로 읽지 않고 schFee로)
const SCH_PU = ['m4', 'm6', 'a3', 'a6', 'b2', 'b3', 'n1', 'n3', 'c3', 'f3'];
function schFee(sc) { return !sc.pu && !!SCH_TY[sc.ty].fee; }
function schPuN(sc) { return sc.pu ? '공립' : '사립'; }
function schMake(o, y) {
  const [id, n, ty, t, rg, ft, fd, pa, fm, ya] = o, sc = { id, n, ty, t, rg, ft: ft.slice(), pa: pa.slice(), fm, cs: SCH.cs[t], sz: SCH.sz[t], y0: y - ya, T: {} };
  if (fd) sc.fd = fd;
  sc.rm = schRmStart(sc); // v425 (schrm.js)
  return sc;
}
// v423: 그 학교가 연 학과 (sc.od — 학과 id 목록. 없으면 그 종류의 학과 모두). 학과를 읽는 곳은 모두 이것으로 — 학교 종류 전체를 보는 곳 (SCH_D · teacher.js tcKs · npc.js wJobScK)만 SCH_TY를 바로 본다
//   학과마다 정원은 연 학과끼리 다시 나눈다 (schSeats). 어느 학과를 열지는 이사장이 정한다 (v436 — 그 전에는 아무도 od를 적지 않는다)
function schDpL(sc) { const D = SCH_TY[sc.ty].d; return sc.od ? D.filter(d => sc.od.includes(d.id)) : D; }
function schDpOn(sc, did) { return !sc.od || sc.od.includes(did); }
// 그 학교의 과목 (학과에서 빨리 느는 특기를 모두 + 학업 — 국어 · 수학 같은 일반 교과)
//   v426: 학과 특기가 아니어도 그 학과의 과목을 가르치는 선생님 (외고 두 학과의 영어 · 일본어 등)
function schTKs(sc) { const o = new Set(); for (const d of schDpL(sc)) { for (const k of d.k) o.add(k); for (const x of SCH_SJT[d.id] || []) if (x[1] !== 'major') o.add(x[1]); } o.add('study'); return [...o]; }
// 과목마다 선생님 수 (v426): 시간표가 돌아가는 만큼 — 한 사람에 한 주 스물한 시간, 특색 과목은 한 명 더 (schtt.js ttTN. 예전에는 과목마다 한두 명 + 학년의 반 수라 무용 선생님 한 명이 한 주 100시간을 맡는 셈이었다)
function schTN(sc, k) { return ttTN(sc, k); }
// 처음 세계 · 예전 저장: 학교 24곳을 세우고 선생님을 채운다
function schEnsure(s) {
  if (schOn(s)) return s.w.S;
  wEnsure(s);
  const y = calY(s), S = {};
  for (const o of SCH0) S[o[0]] = schMake(o, y);
  s.w.S = S; s.w.fs = calY(s) * 12 + calM(s); s.w.dmv = 1; // v433
  schPubEnsure(s); // v506: 학생을 채우기 앞에 (형편 제한이 학비를 본다)
  schHlY(s); // v425: 아트홀이 없는 학교가 빌릴 곳 (schrm.js)
  s.w.pa0 = 0; // v355: 새 세계 — 제휴는 회사 기록이 생기면 처음부터 새 규칙으로 짝짓는다 (schPaEnsure — 그때까지 SCH0 그대로)
  schTeachY(s, y, true);
  s.w.tf = 1;
  tcStart(s); // v409: 교장 · 교감 · 학과장 (teacher.js)
  tcLicStart(s); // v410: 교원자격증이 있는 사람
  schFill(s);
  try { schOpEnsure(s); } catch (e) { console.warn('[학교] 처음 이사장 · 학교 돈을 다음 달로 미룬다', e); } // v423 (schop.js)
  try { schPaEnsure(s); } catch (e) { console.warn('[학교] 처음 제휴 짝짓기를 다음 달로 미룬다', e); }
  return S;
}
// 그 학교 그 과목에 선생님을 데려온다
//   v410: 교원자격증이 있는 사람 · 그 과목을 가르친 적이 있는 사람 가운데 가장 나은 사람 (v508: 지원과 임용고시 tcexam.js — 이름난 학교부터 고른다). 예전에는 학교 수준에 맞는 일 없는 사람 가운데 아무나 (v300 schTPool · schTFind)
//   아무도 없으면 명성만큼의 실력(coStaffL — 상위 39~66 · 중위 27~54 · 하위 15~42, 가끔 10~25 더)으로 새로 만든다 (기획사 트레이너를 새로 만들 때와 같게 — npc.js tpTrNew: 26~52살, 가르치는 특기 L + 0~10 · 교육 L − 0~8)
//   학원 강사였으면 강사 일을 끝내고, 꿈을 접었던 사람이면 이제 일하는 사람이다 (트레이너로 데려갈 때와 같게 — tpTrHire)
//   y0: 일하기 시작한 해 (처음 세계는 지난 몇 해 사이 — init)
//   처음 세계에서 일하기 시작한 해는 그 사람의 마지막 일(꿈을 접은 해 · 활동 · 트레이너 · 강사 — wLastY)이 끝난 해부터 (켄고 검수: 지난 기록과 겹쳤다)
//   v411: pk — 미리 고른 사람 (teacher.js tcFillY: 플레이어와 겨룬 뒤. null이면 새로 만든다)
function schTHire(s, sc, k, y, P, init, pk) {
  const L = coStaffL(schTier(sc), 'trainer');
  let r = pk !== undefined ? pk : P ? tcPick(s, P, k) : null, e = 0; const sg = k !== 'study' ? null : r ? tcCG(r, k) : tcSgLow(sc, tcSgC(tcSgL(s, sc))); // v415: 학업 선생님의 교과 — 붙은 교과, 새 사람이면 그 학교에 가장 적은 교과 (teacher.js)
  if (r) { delete r.lc; e = r.ij != null ? y : Math.min(y, wLastY(r)); if (!r.sk.edu) r.sk.edu = [1, Math.max(1, rollPot({ tal: wTalR(s, r) }, 'edu'))]; wInstEnd(r, y); delete r.st; delete r.ly; delete r.wj; delete r.wjy; delete r.wjf; delete r.wjr; }
  else r = tpTrNew(s, k, L);
  r.sct = sc.id; r.sck = k; if (sg && tcSg(r) !== sg) r.sg = sg;
  r.scy = init ? Math.max(e, y - U.int(0, Math.max(0, Math.min(SCH.ts, y - r.by - SCH.ta[0])))) : y;
  tcSyn(s, r); tcKnJ(s, r); // v439: 아는 사람 (tckn.js)
  if (!init) kidSchNews(s, r.id, `${sc.n} 선생님이 됐다. (${tcSN(k, r)})`); // v465
  return r;
}
// 선생님 일을 끝낸다 (끝난 해 y). ret이면 은퇴한 사람이 된다. v409: role 4 교감 · 5 교장 (지난 일의 여섯째 칸 — teacher.js)
function schTEnd(s, r, y, ret, role) {
  if (r.ls) milSubEnd(s, r); // v461: 군 휴직 중에 학교를 떠나면 (세상을 떠났거나 그만두면) 대신 맡은 사람의 계약도 끝난다 (mil.js)
  const sc = s.w.S && s.w.S[r.sct];
  if (r.tp) { role = 1; delete r.tp; } // v507: 공고 뒤에 빈 자리의 기간제 (tcopen.js)
  (r.th = r.th || []).push([r.scy != null ? r.scy : y, y, sc ? sc.n : '', r.sck, r.sct].concat(role ? [role] : []));
  delete r.sct; delete r.sck; delete r.scy; tcKnOut(s, r, ret);
  if (ret) r.st = 1;
}
// 한 해 (3월 — 새 학년): 학교마다 과목마다 선생님을 챙긴다
//   세상을 떠났거나 플레이어 회사로 간 (tckn.js tcPp — v439: 아는 사이가 된 것만으로는 끝나지 않는다) 선생님은 일을 끝내고, 정년(ta[1])이면 은퇴한다. 남은 선생님은 지난 한 해 가르치며 는다 (교육 · 그 과목 — 기획사 트레이너처럼 CO_ST_GROW, 열두 달)
//   모자라면 새로 데려온다 (schTHire). init: 처음 세계 — 늘지 않고 채우기만
//   한 해 자라기 (v411: 기간제 · 플레이어를 대신하는 사람도 — teacher.js)
function schTGrow(s, r) { tcSyn(s, r); const p = { tal: wTalR(s, r), by: r.by }; for (const kk of [teachSk(r.sck), 'edu']) if (r.sk[kk]) for (let m = 0; m < 12; m++) wGrow(s, r.sk[kk], kk, CO_ST_GROW, 1, p); wScout(s, r, p, 12); tcSyn(s, r); }
function schTeachY(s, y, init) {
  const w = s.w;
  //   v302: 선생님이 바뀌고 늘 테니 수업 배율(schLm)을 먼저 지운다 — 3월 연습생 풀(tpMonth)이 이 앞에서 지난해 선생님으로 센 값
  //   (켄고 검수: 끝에서만 지우면 도중에 오류로 멈춘 해에는 한 해 내내 지난해 선생님으로 셌다. 지금은 그다음 부를 때 그때 선생님으로 다시 센다)
  SCH_LM.delete(w);
  //   v409: 떠난 선생님을 모두 정리한 뒤 교장 · 교감을 정하고 (선생님 가운데서 오르면 그 과목 자리가 빈다), 빈 과목을 채운 뒤 학과장을 (teacher.js). 처음 세계의 자리는 tcStart
  for (const id in w.S) {
    const sc = w.S[id], K = schTKs(sc);
    for (const k of new Set(K.concat(Object.keys(sc.T)))) {
      //   v409: 떠난 사람의 자리는 null로 비워 두고 새 선생님이 그 자리를 잇는다 (남은 선생님이 맡은 반이 밀리지 않게 — teacher.js tcOf)
      const L = [], A = (sc.T[k] || []).map(i => {
        if (i && i === s.me) return tcMeKeep(s, sc, k, K.includes(k), y) ? i : null; // v411: 플레이어의 자리
        const r = w.P[i];
        if (!r || r.sct !== sc.id || r.sck !== k) return null;
        if (r.st === 2 || !tcPp(s, i)) { schTEnd(s, r, r.st === 2 && r.dy ? r.dy : y); return null; }
        if (r.tp) { schTGrow(s, r); tcTpEnd(s, r, y); return null; } // v507: 한 해 계약이 끝난다 (tcopen.js — 2월에 정교사로 정해졌으면 곧 부임한다)
        if (!K.includes(k) || y - r.by >= SCH.ta[1]) { schTEnd(s, r, y, true); return null; } // v356: 학과가 없어져 그만둬도 일 없는 사람 (st 1 — 예전에는 상태가 비었다)
        if (!milOn(s, i, r)) /* v461: 휴직 */ L.push(r); return i;
      });
      //   자리는 남은 사람으로 먼저 적고, 새로 데려오는 사람은 한 명씩 바로 더한다 (켄고 검수: 다 데려온 뒤에 적어서, 채우다 멈추면 일하는 학교는 있는데 어느 자리에도 없는 선생님이 생겼다)
      if (K.includes(k)) sc.T[k] = A; else delete sc.T[k];
      //   v320: 학생을 가려 보는 눈(스카우트)도 (npc.js wScout)
      if (!init) for (const r of L) schTGrow(s, r);
    }
  }
  //   처음 세계는 새 사람으로 채운다 (적힌 차례대로)
  if (init) { for (const sc of Object.values(w.S)) for (const k of schTKs(sc)) { const n = schTN(sc, k), A = sc.T[k] = sc.T[k] || []; tcTrim(A, n); for (let i = 0; i < Math.max(n, A.length); i++) if (!A[i]) A[i] = schTHire(s, sc, k, y, null, true).id; } return; }
  if (w.tcv) { tcPosts(s, y); ttYear(s); } // v426: 새 교장의 교육 방침 (schtt.js — 필요한 선생님 수가 여기서 정해진다)
  //   v410: 이름난 학교부터 합격자를 고른다. v411: 기간제 (전환 · 만료) → 빈 과목 · 기간제 채우기 — 플레이어도 함께 겨룬다 (teacher.js)
  //   v505: 2월에 정해진 사람이 부임한다 (tcpick.js) → 기간제 → 3월에 새로 빈 자리
  const G = tcHqIn(s, y); tcGtY(s, y); tcHqGt(s, G, y); tcFillY(s, y); tcHrEnd(s); tcSubGo(s);
  if (w.tcv) { tcHeads(s, y); ttHeads(s); } // v426: 학과장의 시간표 (schtt.js)
}
// 한 달 (game.js tick — 연습생 풀의 한 달 뒤): 학교가 없으면 세우고, 3월이면 선생님을 챙긴다
//   처음 선생님 채우기가 도중에 멈췄으면 (tf가 없다) 다음 달에 마저 채운다 (켄고 검수: 3월까지 자리가 비어 있었다)
// v301: 처음 학생 채우기 (sf — 못 마쳤으면 다음 달에 다시), 3월에 새 학생의 반을 나누고 (schEnter), 11월에 입시 (schAdmitY — 풀의 한 달 뒤라 다른 꿈 아이도 그달까지 자란 값)
//   반 나누기 · 입시는 못 마쳤으면 다음 달에 다시 (켄고 검수: 오류가 나면 한 학년이 통째로 비거나 반이 없었다) — 반 나누기는 3~12월 (ey 나눈 해), 입시는 11~2월 (ay — 두 번 치르지 않는다)
//   처음 선생님 · 학생 채우기와 3월 선생님 챙기기는 따로 감싼다 (하나가 오류를 내도 나머지는 하게 — 켄고 다시 검수: 3월에 채우기가 멈추면 그해 선생님 챙기기가 통째로 빠졌다)
//   반 나누기도 따로 (켄고 세 번째 검수: 반 나누기가 계속 오류를 내면 11 · 12월 입시까지 건너뛰었다)
// v302: 7월 · 12월 (학기 끝)에 시험 (schExam — 따로 감싼다. 못 치르면 그 학기는 건너뛴다)
// v303: 시험 뒤에 교내 공연 · 작품 발표 (7월 1학기 · 12월 2학기, 2월 졸업 — schShow), 대회는 그 대회의 달에 (schContest — 대회마다 따로 감싼다. 못 하면 그해는 건너뛴다)
// v304: 반을 나눈 뒤 장학금 (3월 — schSchY, jy) — 못 했으면 다음 달에 (그해 한 번). v361: 교내 연합 오디션은 5월 · 11월 (schAudGo, ur — 못 했으면 다음 달까지). 대회 · 공연 · 시험 뒤의 캐스팅은 그 안에서 따로 감싼다 (schCastT)
// v305: 2월 졸업 공연 뒤에 졸업 (schGrad — 못 했으면 3월에 한 번 더, gy), 졸업을 마친 뒤 학교 명성 (schFmY — fy, 못 했으면 3월에 한 번 더)
function schMonth(s) {
  if (!wOn(s) || s.w.sm === s.t) return;
  s.w.sm = s.t;
  if (!schOn(s)) { schEnsure(s); return; }
  try { tcKnM(s); } catch (e) { console.warn('[학교] 아는 사람의 기록 맞추기를 건너뛴다', e); } // v439 (tckn.js)
  try { ttMoved(s); } catch (e) { console.warn('[학교] 바뀐 시간표를 건너뛴다', e); } // v426: 지난달에 달라진 시간표 (schtt.js)
  try { tcMeSch(s); } catch (e) { console.warn('[학교] 비워 둔 자리를 다음 달로 미룬다', e); } // v411
  if (!s.w.tf) { try { schTeachY(s, calY(s), true); s.w.tf = 1; } catch (e) { console.warn('[학교] 처음 선생님 채우기를 다음 달로 미룬다', e); } }
  if (!s.w.sf) { try { schFill(s); } catch (e) { console.warn('[학교] 처음 학생 채우기를 다음 달로 미룬다', e); } }
  const m = calM(s), y = calY(s);
  if (s.w.tf && !s.w.tcv) { try { tcStart(s); } catch (e) { console.warn('[학교] 처음 학교 자리를 다음 달로 미룬다', e); } }
  if (s.w.tcv && !s.w.tcq) { try { tcLicStart(s); } catch (e) { console.warn('[학교] 처음 임용 준비생을 다음 달로 미룬다', e); } }
  try { schOpEnsure(s); schRsEnsure(s); /* v431 */ } catch (e) { console.warn('[학교] 이사장 · 학교 돈을 다음 달로 미룬다', e); } // v423 (schop.js — 칸이 없는 학교만)
  if (m === 2) { try { npcSeeded(`${s.w.id}:thq:${y}`, () => tcPickGo(s, 1)); } catch (e) { console.warn('[학교] 못 마친 채용은 3월에 빈 자리로 채운다', e); } } // v505: 2월에 마치지 못한 채용을 창 없이 끝낸다 (tcpick.js). v508: 임용 준비를 정리하기 앞 — 마지막 해의 지원자도 다음 차례가 될 수 있게 (워즈 검수)
  if (m === 2) { try { tcLicY(s, y); } catch (e) { console.warn('[학교] 교직 과정 · 교육대학원을 건너뛴다', e); } } // v410
  //   v409: 선생님을 챙기는 난수를 세계 번호 · 해로 정한다 (사람이 몇 명 바뀌든 게임 난수의 차례를 밀지 않게)
  if (m === 2) { try { const B = tcStSnap(s); for (const sc of Object.values(s.w.S)) if (sc.ck) { for (const e in sc.ck) if (+e < y - 2) delete sc.ck[e]; if (!sc.ck[y]) sc.ck[y] = 0; } /* v428: 졸업한 학년을 빼고 새 학년은 요강대로 센다 */ schGrowY(s, y); /* v436 (schow.js) */ schRmAutoY(s, y); schDmAutoY(s, y); /* v433 (schdm.js) */ npcSeeded(`${s.w.id}:sct:${y}`, () => schTeachY(s, y)); tcNewsSt(s, B); } catch (e) { console.warn('[학교] 선생님 챙기기를 건너뛴다', e); } }
  if (m === 2 && s.w.nwy !== y) { try { schNewY(s, y); } catch (e) { console.warn('[학교] 새 학교를 건너뛴다', e); } s.w.nwy = y; } // v437 (schnw.js)
  if (!s.w.sf) return;
  if (m >= 2 && s.w.ey !== y) { try { schEnter(s, y); s.w.ey = y; } catch (e) { console.warn('[학교] 반 나누기를 다음 달로 미룬다', e); } }
  //   v409: 반을 나눈 뒤 담임 (그 학년도에 한 번) · 학년 도중에 빈 담임
  if (s.w.tcv && s.w.ey === schYr(s)) { try { if (s.w.tch !== schYr(s)) { tcHomes(s); s.w.tch = schYr(s); if (m === 2) tcNewsY(s); tcHrAsk(s); } else tcFix(s); } catch (e) { console.warn('[학교] 담임을 다음 달로 미룬다', e); } }
  if (m === 2 && s.w.ey === y) { try { schRsTerm(s); } catch (e) { console.warn('[학교] 새 학기 연구를 건너뛴다', e); } } // v431 (schrs.js — 9월은 schtt.js ttSem2에서)
  //   v312: 예전 저장의 고등학생(이름뿐인 예전 고등학교)을 학교 24곳으로 (meSchOld — 한 번)
  try { meSchOld(s); } catch (e) { console.warn('[학교] 예전 고등학생 옮기기를 다음 달로 미룬다', e); }
  //   v304 (켄고 검수): 예전 저장 · 새 세계를 처음 열 때 한 번 — 장학금은 7월 시험이 지났으면 (m > 5) 그해를 건너뛰고 (4~6월은 성적이 3월과 같아 그해 것을 한다),
  //     (v361 전) 교내 오디션은 4월이 지났으면 그해를 건너뛴다 (지난 달 일을 연 달에 하지 않게). 아니면 지난해로 적어 그해 3월 · 4월에 한다 — 그 뒤로는 못 했으면 다음 달에 다시 (켄고 다시 검수: 그해로만 적으면 첫해에 오류가 한 번 나면 그해를 건너뛸 수 있었다)
  if (s.w.jy == null) s.w.jy = m > 5 ? y : y - 1;
  if (m >= 2 && s.w.ey === y && s.w.jy !== y) { try { schSchY(s); s.w.jy = y; tcNewsSj(s); } catch (e) { console.warn('[학교] 장학금을 다음 달로 미룬다', e); } }
  //   v428: 9월에 다음 입학 요강 (schpl.js — 못 했으면 11월 입시 앞까지 다음 달에)
  if (m >= 8 && s.w.pgy !== y) { try { schPolY(s, y); s.w.pgy = y; } catch (e) { console.warn('[학교] 입학 요강을 다음 달로 미룬다', e); } }
  if ((m === 8 || m === 9) && s.w.tcq) { try { tcOpenM(s); } catch (e) { console.warn('[학교] 채용 공고를 미룬다', e); } } // v507 (tcopen.js — 못 한 학교는 2월에)
  if (m === 10 && s.w.tcq) { try { tcApplyY(s, y + 1); } catch (e) { console.warn('[학교] 채용 지원을 2월로 미룬다', e); } }
  if (m >= 10 || m < 2) schAdmitY(s, m >= 10 ? y : y - 1);
  if (m === 11) { try { tcExamY(s, y); } catch (e) { console.warn('[학교] 임용고시를 2월로 미룬다', e); } } // v508 (tcexam.js)
  if (m === 0) { try { tcXJan(s); } catch (e) { console.warn('[학교] 수업 실연을 건너뛴다', e); } }
  //   v426: 앞 학기의 수업 양을 적어 둔다 (2월 · 8월 — schtt.js. 9월의 2학기 시간표는 game.js tick의 맨 앞에서)
  try { if (m === 1 || m === 7) { ttSnap(s); schRsEnd(s); /* v431: 연구가 쌓인다 */ } } catch (e) { console.warn('[학교] 학기 시간표를 건너뛴다', e); }
  if ((m === 0 || m === 7) && s.w.tcv) { try { schSmRun(s); } catch (e) { console.warn('[학교] 방학 연수를 건너뛴다', e); } } // v432 (schlf.js)
  try { schCastSafe(s); } catch (e) { console.warn('[학교] 캐스팅을 마감하지 못했다', e); } // v434 (schpa.js — 창이 버려졌을 때)
  if (m === 6 || m === 11 || m === 1) schCastAll(s, () => { // v434: 시험과 공연의 캐스팅을 한 번에
  if (m === 6 || m === 11) { try { schExam(s); tcNewsEx(s); } catch (e) { console.warn('[학교] 시험을 건너뛴다', e); } }
  if (m === 6 || m === 11 || m === 1) { try { schShow(s, m === 6 ? 0 : m === 11 ? 1 : 2); tcNewsSh(s, m === 6 ? 0 : m === 11 ? 1 : 2); } catch (e) { console.warn('[학교] 교내 공연을 건너뛴다', e); } }
  });
  if (m === 1 && s.w.tcv) { try { tcFamY(s); tcEval(s); tcNewsEv(s); } catch (e) { console.warn('[학교] 학년 말 평가를 건너뛴다', e); } } // v409: 졸업 앞에
  if ((m === 1 || m === 2) && s.w.gy !== y) { try { schGrad(s); s.w.gy = y; if (m === 1) { tcNewsGr(s); tcGradMe(s); } } catch (e) { console.warn('[학교] 졸업을 다음 달로 미룬다', e); } }
  if ((m === 1 && s.w.gy === y || m === 2) && s.w.fy !== y) { try { schFmY(s); s.w.fy = y; if (m === 1) tcScoutMe(s); } catch (e) { console.warn('[학교] 학교 명성을 다음 달로 미룬다', e); } }
  if ((m === 1 || m === 2) && s.w.fy === y && s.w.my !== y) { try { schLfY(s); /* v432: 지난 학년도 (schlf.js) */ schMoY(s); s.w.my = y; } catch (e) { console.warn('[학교] 학교 돈 셈을 다음 달로 미룬다', e); } } // v423 (schop.js — 지난 학년도)
  //   v437: 오래 바닥난 학교는 신입생을 그만 뽑고, 닫을 해가 된 학교는 문을 닫는다 (schnw.js — 3월에도 안 되면 그해는 건너뛴다. 예산이 막히지 않게)
  if ((m === 1 || m === 2) && s.w.my === y && s.w.cly !== y) { try { schShutY(s, y); s.w.cly = y; } catch (e) { console.warn('[학교] 문 닫기를 다음 달로 미룬다', e); if (m === 2) s.w.cly = y; } }
  if (m === 1 && s.w.cly === y && s.w.goy !== y) { try { schGoY(s, y); s.w.goy = y; } catch (e) { console.warn('[학교] 교장의 임기 평가를 건너뛴다', e); } } // v435 (schev.js — 예산 앞. 자리는 3월 tcPosts에서)
  if ((m === 1 || m === 2) && s.w.cly === y && s.w.bdy !== y) { try { schBdY(s, y); s.w.bdy = y; } catch (e) { console.warn('[학교] 예산을 다음 달로 미룬다', e); } } // v428 (schpl.js)
  if ((m === 1 || m === 2) && s.w.bdy === y && s.w.sty !== y) { try { schStY(s, y); s.w.sty = y; } catch (e) { console.warn('[학교] 교사 만족도 · 채용을 다음 달로 미룬다', e); } } // v429 (schst.js)
  if (m === 1 && s.w.sty === y) { try { tcPickGo(s); } catch (e) { console.warn('[학교] 2월의 교사 채용을 3월로 미룬다', e); } } // v505 (tcpick.js — v436 이사장의 2월 결재 schow.js soFebQ도 여기서)
  //   v355: 학교 제휴 — 처음 짝짓기 (새 세계) · 예전 저장 고치기 → 곧바로 끝낼 제휴 → 1월 짝짓기 (사용자: "1월(직전 학년 끝)로" — 못 했으면 5월 교내 오디션 전까지 다음 달에 — v361)
  try { schPaEnsure(s); schPaFix(s); } catch (e) { console.warn('[학교] 제휴 정리를 다음 달로 미룬다', e); }
  //   v360: 직접 운영하는 내 회사가 신청할 수 있으면 신청 창부터 (sch_pa_apply — 창을 다 마치면 그때 짝짓기 schPaDone)
  if (s.w.pa0 === 1 && s.w.pay !== y && m < SCH_AU.m[0]) { try { if (!schPaAsk(s, y) && !schPaPrAsk(s, y) /* v434: 플레이어 교장의 심사 (schpa.js) */) schPaFinY(s, y); } catch (e) { console.warn('[학교] 제휴 짝짓기를 다음 달로 미룬다', e); } }
  //   v361: 교내 연합 오디션 (5월 · 11월 — 제휴 정리 뒤에. 직접 고르는 내 회사가 있으면 창을 다 마친 뒤 마감 — schAudGo · 안전망 schAudSafe). 처음 여는 세계는 회차 달이 지났으면 그 회차를 건너뛴다
  if (s.w.ur == null) { const R0 = schAudR(s); s.w.ur = R0 != null && !SCH_AU.m.includes(m) ? R0 : -1; }
  try { schAudSafe(s); const R = schAudR(s); if (R != null && s.w.ur !== R) schAudGo(s, R); } catch (e) { console.warn('[학교] 교내 오디션을 다음 달로 미룬다', e); }
  for (let i = 0; i < SCH_CT.length; i++) if (SCH_CT[i].m === m) { try { schContest(s, i); tcNewsCt(s, i); } catch (e) { console.warn('[학교] 대회를 건너뛴다', SCH_CT[i].n, e); } }
  //   v412: 학생 사건 (stuev.js) — 플레이어의 사건을 먼저 잡고, 세계 선생님은 나머지 학생과
  if (s.w.tcv) { try { const o = tcMeEv(s); tcWorldAdm(s, o); tcWorldEv(s, o); } catch (e) { console.warn('[학교] 학생 사건을 건너뛴다', e); } }
  if (s.w.tcv) { try { schEvTick(s); } catch (e) { console.warn('[학교] 큰일을 건너뛴다', e); } } // v435 (schev.js)
  try { snMonth(s); soMonth(s); } catch (e) { console.warn('[학교] 이사장의 달을 건너뛴다', e); } // v436 (schow.js) · v437 (schnw.js)
  try { tcFamM(s); tcAlMonth(s); } catch (e) { console.warn('[학교] 옛 제자 소식을 건너뛴다', e); } // v414 (tcalum.js — 학교를 떠난 뒤에도)
}
// 그 학교 선생님들 (과목마다 — 기록 목록). 검색 창 · 봇이 본다
function schTeachers(s, sc) { const o = {}; for (const k in sc.T) o[k] = sc.T[k].concat(sc.gt && sc.gt[1] === k ? [sc.gt[0]] : []).map(i => tcR(s, i)).filter(Boolean); return o; } // v411: 기간제 · 플레이어도
// ───── v301: 입시 · 반 배정 (14-3) ─────
// 사용자 (2026-12-08 — 학교의 '아직 정할 것'을 여쭙자):
//   "정원 경쟁 좋은데 지원은 딱 2개까지만 할 수 있도록" — 학과마다 그 학교의 선발 규정으로 지원자를 줄 세워 정원만큼 뽑는다. 둘 다 떨어지면 일반고
//   처음 선발 규정 (추천대로): 상위 학교는 지금 실력 · 중위는 종합 (실력 · 재능 · 한계) · 하위는 재능, 외고 · 상업고는 학업, 모델과는 외모 · 운동신경을 크게
//   학비 대신 형편 (부모 돈은 따로 셈하지 않아 학비 액수는 두지 않는다 — "아니면 그냥 형편에 맞춰서 상위 3/중위 4/하위 3분위로 가되 장학금을 받을 정도 능력이 되는 애들은 위쪽에 입학 가능하도록 해줘"):
//     학비가 있는 학교(예고 · 외고 — SCH_TY fee)는 형편 상위 30%는 상위 학교까지 · 중위 40%는 중위까지 · 하위 30%는 하위까지 다닐 수 있다
//     장학금감이면 위로: 그 학과 합격자 가운데 반액감(상위 15%)이면 한 단계 위, 전액감(상위 5% — 형편이 어려운 학생은 반액감이면 형편 장학금으로 전액)이면 어디든
//     특성화고(방송영상고 · 만화애니메이션고 · 상업고) · 일반고는 형편과 상관없다
//   11월(calM 10)에 그해 15살(중3)인 한국 아이가 지원하고 합격이 정해진다. 3월(calM 2)에 입학하며 학과마다 반을 나눈다 (학교마다 1반부터 학과 차례로)
//   기록 hs (풀 · 세계의 사람 · 진짜 사람): [학교 id, 학과 id, 입학한 해, 장학금 0 없음 · 1 반액 · 2 전액 (입학 때 — v304부터 2 · 3학년은 해마다 3월에 지난 성적으로 다시, 특성화고도), 반 (3월에 붙는다),
//     v302 시험 뒤: 이번 석차, 그 인원, 시험 백분위 평균 ×10, 치른 시험 수, v305 졸업할 때: 진로 (SCH_CRC 차례 + 1 — schCrN · schCrOf), 졸업 수석이면 1] — 없으면 일반고 (또는 아직 중학생)
//   학교마다 지난 입시 ad: { y 입시를 치른 해, 학과 id: [합격선 (정원보다 적게 붙었으면 null — 미달), 반액감 점수, 전액감 점수, 지원자 수, 합격자 수] } — 다음 해 아이들이 지원할 곳을 고를 때 본다
//   s.w.ay: 입시를 마친 해 (그해 두 번 치르지 않게 — 없으면 아직 진짜 입시를 치르지 않았다) · s.w.sf: 처음 세계 · 예전 저장의 학생을 채웠다 (schFill) · s.w.ey: 반을 나눈 해 (schEnter — 못 했으면 다음 달에)
//   s.w.fa · fe: 처음 채우기를 하는 동안만 — 입시 · 반 나누기를 마친 입학한 해 (도중에 멈췄다 다시 할 때 건너뛰게)
//   v304: s.w.jy 장학금을 다시 정한 학년도 · s.w.ur 교내 연합 오디션을 마친 회차 (v361 — 예전 s.w.uy) · s.w.ua 직접 고르는 내 회사 창을 기다리는 회차
//   v305: s.w.gy 졸업을 마친 해 · s.w.fy 학교 명성을 마친 해 (2월 — 못 했으면 3월에 한 번 더. 켄고 검수: 명성이 오류로 멈춰도 3월에 다시 하게 졸업과 따로)
//       명성은 2월엔 졸업을 마쳤을 때, 3월엔 졸업이 또 멈췄어도 한다 (켄고 다시 검수 — 실적이 두 해치로 쌓이지 않게)
//     s.w.g0 이 세계의 첫 졸업 해 (누적 졸업생 gn은 그때부터 — 검색 창) · s.w.fs 학교가 생긴 달 (schEnsure — 첫 명성: 열두 달이 안 된 해는 옮기지 않는다)
//       fs는 달력 달 (calY × 12 + calM)로 적는다 — 켄고 다시 검수: 주인공의 달 s.t로 적으면 자녀로 넘긴 뒤(s.t가 자녀 나이로 다시 시작) 수십 년 명성이 멈췄다
//   한 사람의 기록이 여럿이면 (풀 · 세계의 기록 · 진짜 사람 — 오디션 후보는 풀과 진짜 사람에 같이 있다) hs를 모두 같게 적는다 (schHsAll · schEach — 켄고 검수)
// SCH_DR: 꿈 → 지원할 만한 학과 (앞이 그 꿈의 중심 학과 — 아이마다 잘하는 특기로 차례를 바꾼다, schWish). '그 밖'은 대부분 일반고
const SCH_DR = { idol: ['pm', 'pd', 'bm'], band: ['pm', 'bm'], vt: ['be', 'pm'], act: ['th', 'be'], mdl: ['md', 'th'], dnc: ['pd'], cmp: ['pm', 'bm'], brd: ['bv', 'be'], drw: ['cm', 'an', 'bv'], bsn: ['fn', 'mk', 'tb'], lng: ['ef', 'jf', 'tb'], etc: [] };
// 학과 id → { ty 학교 종류, d 학과 }
const SCH_D = {};
for (const ty in SCH_TY) for (const d of SCH_TY[ty].d) SCH_D[d.id] = { ty, d };
// SCH_IN — 입시의 손잡이 (14-11에서 다시 본다)
//   ap: 꿈과 맞는 학과가 있는 아이가 지원하는 몫 (나머지는 일반고에 다니며 학원 · 기획사에서 배운다) · et: 그 밖의 꿈을 가진 아이가 상업고에 지원하는 몫
//   fl: [학업이 그해 아이들 가운데 상위 몇이면, 그 가운데 꿈과 상관없이 외고에도 지원하는 몫]
//   rw: 등급마다 점수 = 특기 레벨 × [0] + 그 특기의 재능 × [1] + 한계 × [2] (하위 재능 · 중위 종합 · 상위 지금 실력) · ac: 학업 점수 = 학업 × [0] + 학과 특기(외국어 · 사업 등) × [1]
//   sel: 모델과의 외모 · 운동신경 몫 · nz: 시험 날 운 (점수에 더하는 잡음) · pr: 학과 차례마다 더하는 마음 (학교 명성에 — 1지망 학과가 가장 크다) · nz2: 아이마다 학교를 보는 눈의 잡음
//   reach: 1지망은 작년 합격선보다 이만큼 낮아도 넣는다 (아이마다 0.5~1.5배 — 조금 높게) · safe: 2지망은 합격선보다 이만큼 높은 곳 (안전하게)
//   su: 2지망에 넣는 '장학금이 있어야 다니는 곳'은 반액감 점수보다 이만큼 높아야 (v301 — 시험 날 운 nz의 두 배 남짓)
//   j: 장학금 — 그 학과 합격자 가운데 [전액 상위, 반액까지 상위] · w: 형편 백분위 문턱 [중위, 상위] · fd: 특색 학과의 정원 몫 배수 · cx: 한 반이 반 크기의 이만큼을 넘으면 반을 하나 더
const SCH_IN = { ap: 0.85, et: 0.15, fl: [0.15, 0.75, 0.3], ad: 0.7, /* v498: ad 떨어진 아이가 추가 모집에 지원할 확률 · et 0.1 · fl 0.5였다 (14-11 — 일본어과 65% · 애니메이션과 74%만 찼다). fl 셋째: 어느 외국어도 배우지 않은 아이가 일본어과를 고르는 몫 */ rw: [null, [0.15, 0.5, 0.35], [0.5, 0.3, 0.2], [1, 0, 0]], ac: [0.7, 0.3], at: { sk: [0.3, 0.7], mx: [0.5, 0.5] } /* v428: 외고 · 상업고가 지금 실력 · 종합을 볼 때 */, sel: 0.6, nz: 2.5, pr: 6, nz2: 4, reach: 4, safe: 3, su: 6, j: [0.05, 0.15], w: [30, 70], fd: 1.5, cx: 1.3 };
// 학교의 학년도 (3월에 바뀐다) · 그 사람의 학년 (1~3 다니는 중 · 0 아래 합격하고 기다림 · 4 위 졸업)
function schYr(s) { return calM(s) >= 2 ? calY(s) : calY(s) - 1; }
function schGr(s, r) { return r.hs ? schYr(s) - r.hs[2] + 1 : 0; }
// 형편으로 다닐 수 있는 등급 (학비가 있는 학교 — 하위 30% 하위 · 중위 40% 중위 · 상위 30% 상위). 형편 백분위가 없는 예전 기록은 학원 몫(tpWl)으로
function schWealthT(r) { if (r.wp == null) return tpWl(r) + 1; return r.wp >= SCH_IN.w[1] ? 3 : r.wp >= SCH_IN.w[0] ? 2 : 1; }
// 학과마다 정원 (학년마다 뽑는 인원을 정원 몫대로 — 특색 학과는 fd배)
function schSeats(sc, d) {
  const D = schDpL(sc), w = x => x.w * (sc.fd === x.id ? SCH_IN.fd : 1);
  if (!D.includes(d) || sc.oc && sc.oc[d.id]) return 0; // v423: 열지 않은 학과 · v436: 닫는 학과
  if (sc.ds && sc.ds[d.id] != null) return sc.ds[d.id]; // v428: 요강의 모집 인원 (schpl.js)
  let t = 0;
  for (const x of D) t += w(x);
  return Math.round(sc.sz * w(d) / t);
}
// 반 수: 반 크기(cs)로 나눠 반올림, 한 반이 cs × cx를 넘으면 하나 더
function schNC(n, cs) { let c = Math.max(1, Math.round(n / cs)); if (n / c > cs * SCH_IN.cx) c++; return c; }
// 장학금 몫 (n명의 전액 · 반액까지 몇 자리). 입학은 정원 n명으로 세고 적어도 한 자리는 전액 — 합격자 가운데 점수 차례로 준다
//   입학을 정원으로 세는 까닭: 학교가 쓰는 장학금 크기라 합격자가 적어도 줄지 않는다 (합격자 수로 세면 형편 때문에 빠지는 아이가 생길수록 장학금도 줄어 상위 학교 학과가 연달아 비었다)
//   v304: 학교의 장학금 규모만큼 (SCH_SJ 배수 — 없음이면 0). 해마다(yr — schSchY)는 그 무리의 실제 학생 수로 반올림만 한다 (사용자 '학과 석차 상위 5%'.
//     켄고 검수: 한 자리 하한이 작은 무리에 걸려 3명 무리에서 한 명(33%)이 늘 전액이었다 — 9명이면 0.45 → 전액 없이 반액 한 자리)
// v304 장학금 규모 (기획서 14-7 — 교장이 해마다 고른다, 14-9): n 이름 · m 장학금 자리 배수 · hi 처음에 '높음'인 학교 (도시의 새 하위 학교 — 인재를 데려오려고) · won 특성화고 장학금 (만 원 — 돈은 14-4 내 학교생활에서)
//   사용자 (2026-12-08 "장학금 그대로"): 학교마다 규모가 다르다 — 처음엔 대부분 '보통', 하위 몇 곳은 '높음'
const SCH_SJ = { n: ['없음', '낮음', '보통', '높음', '매우 높음'], m: [0, 0.5, 1, 1.5, 2], hi: ['m6', 'a6', 'n3'], won: 100 };
//   v423: 돈이 바닥난 학교는 '낮음'까지 (schop.js)
function schSj(sc) { const v = schBd(sc).sj; /* v428: 승인된 예산 (schpl.js) */ return sc.br ? Math.min(1, v) : v; }
function schJN(n, sc, yr) { const m = SCH_SJ.m[schSj(sc)]; if (!m) return [0, 0]; const r = Math.round(n * SCH_IN.j[0] * m), f = yr ? r : Math.max(1, r); return [f, Math.max(f, Math.round(n * SCH_IN.j[1] * m))]; }
// 그 학교 그 학과의 입시 점수 (잡음 없이 — 아이가 스스로 어림할 때도 이것). 학과 특기를 하나도 배우지 않았으면 0
//   v428: 학과마다 선발 규정 (schpl.js schSr — 정하지 않았으면 예전처럼 등급대로 · 외고와 상업고는 학업). 외고 · 상업고에서 재능을 보면 배우지 않은 특기도 (레벨 0 · 한계 50)
function schScore(s, r, sc, d) {
  const sk = r.sk || {}, lv = k => sk[k] ? sk[k][0] : 0, ru = schSr(sc, d.id), at = sc.ty === 'fl' || sc.ty === 'com', X = ru === 'ac' ? SCH_IN.ac : at && SCH_IN.at[ru], sel = b => { if (!d.sel) return b; const tl = r.tal || tpTalR(s, r); return d.sel.reduce((a, x) => a + tl[x], 0) / d.sel.length * SCH_IN.sel + b * (1 - SCH_IN.sel); };
  if (X) { let o = 0; for (const k of d.k) if (k !== 'study') o = Math.max(o, lv(k)); return sel(lv('study') * X[0] + o * X[1]); }
  const tal = r.tal || tpTalR(s, r), W = SCH_IN.rw[{ tl: 1, mx: 2, sk: 3 }[ru]], p = { tal }; // v308: 주인공(meSchRec)은 재능을 그대로 (r.tal)
  let b = 0;
  for (const k of d.k) { const v = sk[k] || (at && k !== 'study' ? [0, 50] : null); if (v && !(at && k === 'study')) b = Math.max(b, v[0] * W[0] + (W[1] ? talFactor(p, k) * W[1] : 0) + v[1] * W[2]); }
  return sel(b);
}
// 지원할 학과 (차례대로 — 앞이 더 가고 싶은 곳). 꿈과 맞는 학과가 없거나 지원하지 않으면 빈 목록 (일반고)
//   잘하는 특기로 차례를 바꾼다: 아이돌은 춤이 노래 · 랩보다 나으면 실용무용과 먼저, 배우는 예능이 연기보다 나으면 방송연예과 먼저, 방송은 예능 · 연기가 연출 · 편집보다 나으면 방송연예과 먼저,
//   그림은 연출이 그림만큼이면 애니메이션과 먼저, 외국어는 일본어가 영어보다 나으면 일본어과 먼저
//   학업이 그해 상위(st 이상)인 아이는 꿈과 상관없이 외고도 넣는다 (fl — 외국어가 꿈이면 이미 있다)
function schWish(s, r, st) {
  const lv = k => r.sk[k] ? r.sk[k][0] : 0, D = (SCH_DR[r.k] || []).slice();
  const sw = (a, b) => { const i = D.indexOf(a), j = D.indexOf(b); if (i > j && j >= 0) { D[j] = a; D[i] = b; } };
  if (r.k === 'idol' && lv('dance') > Math.max(lv('vocal'), lv('rap'))) sw('pd', 'pm');
  else if (r.k === 'act' && lv('variety') > lv('acting')) sw('be', 'th');
  else if (r.k === 'brd' && Math.max(lv('variety'), lv('acting')) > Math.max(lv('direct'), lv('edit'))) sw('be', 'bv');
  else if (r.k === 'drw' && lv('direct') >= lv('art') * 0.8) sw('an', 'cm'); // v498: 연출이 그림만큼이 아니어도
  else if (r.k === 'lng' && lv('jp') > lv('en')) sw('jf', 'ef');
  let o = D.length && U.chance(SCH_IN.ap) ? D : [];
  if (r.k === 'etc' && U.chance(SCH_IN.et)) o = U.shuffle(SCH_DR.bsn.slice());
  if (st != null && lv('study') >= st && !o.some(x => SCH_D[x].ty === 'fl') && U.chance(SCH_IN.fl[1])) o.push(lv('jp') > lv('en') || !lv('jp') && !lv('en') && U.chance(SCH_IN.fl[2]) ? 'jf' : 'ef');
  return o;
}
// 갈 만한 곳 (지원할 학과마다 그 종류의 학교 모두): k 열쇠 · S 점수 (잡음 없이) · a 가고 싶은 마음 (명성 + 학과 차례 · 내가 잘하는 특기가 그 학교 특색 · 특색 학과 · 아이마다 잡음)
//   v433: dq 학과마다 새로 들어올 수 있는 기숙사 방 (schdm.js schDmQ) — 다닐 수 없는 거리의 학교는 방이 있어야 지원한다. 입학 홍보도 가고 싶은 마음에
function schOpts(s, r, D, dq, ye) {
  const O = [], rg = dq ? schRgOf(s, r) : ''; let tp = null; const tl = d => () => schPbTl(tp = tp || { tal: r.tal || tpTalR(s, r) }, d);
  D.forEach((did, i) => {
    const { ty, d } = SCH_D[did], ks = d.k.filter(k => r.sk[k]).sort((p, q) => r.sk[q][0] - r.sk[p][0]), top = ks[0];
    for (const id in s.w.S) {
      const sc = s.w.S[id];
      if (sc.ty !== ty || !schDpTk(sc, did) || sc.op && ye < sc.op) continue; // v436
      const far = !!dq && schFar(rg, sc); if (far && !(dq[id + '.' + did] > 0)) continue;
      const S = schScore(s, r, sc, d);
      O.push({ sc, d, far, k: id + '.' + did, S, a: sc.fm + (D.length - i) * SCH_IN.pr + (top && sc.ft.includes(top) ? 4 : 0) + (sc.fd === did ? 3 : 0) + schSjA(r, sc, did, S) + schStuA(sc) /* v432: 학생 만족도 */ + schPbA(sc, far, tl(d)) /* v433: 입학 홍보 */ + (sc.ab && calY(s) * 12 + calM(s) - sc.ab[0] * 12 - 8 < 6 ? sc.ab[1] : 0) /* v435: 입학 설명회 */ + U.normal(0, SCH_IN.nz2) });
    }
  });
  return O;
}
// v304 (기획서 14-7 '규모가 클수록 재능 있는 학생과 형편이 어려운 학생이 더 많이 들어온다' — 켄고 검수: 규모가 학교 고르기에 닿지 않았다): 작년 입시에서 장학금감이었을 점수면 그 학교가 더 가고 싶다
//   반액감 sb[0] · 전액감 sb[1] (형편 하위 30%는 반액감이면 전액 — 입학과 같게) × 형편 등급 sw (어려울수록 크게) × 학비가 없는 학교면 sn (1년에 100만 원뿐이라)
//   규모가 클수록 장학금 자리가 많아 문턱(학교 ad의 반액감 · 전액감 점수)이 낮아져 장학금감 아이가 더 지원한다. 규모가 없거나 처음 입시(ad가 없다)면 0
const SCH_SB = { sb: [4, 8], sw: [0, 1.5, 1, 0.5], sn: 0.5 };
function schSjA(r, sc, did, S) {
  const q = schAdQ(sc, did); // v428: 선발 규정이 바뀌었으면 작년 점수를 쓰지 않는다
  if (!q || q[1] == null) return 0;
  const wt = schWealthT(r), half = S >= q[1], full = q[2] != null && S >= q[2] || half && wt === 1;
  return (full ? SCH_SB.sb[1] : half ? SCH_SB.sb[0] : 0) * SCH_SB.sw[wt] * (schFee(sc) ? 1 : SCH_SB.sn);
}
// 지원할 곳 고르기 (지원자 a: { r, O 갈 만한 곳, rc 1지망 욕심 }): 다닐 수 있는 곳 가운데 (학비가 있는 학교는 형편 등급까지 — 장학금감이면 위로, 작년 입시 A로 어림)
//   1지망 = 가장 가고 싶은 곳 가운데 작년 합격선에 닿을 만한 곳 (reach만큼 낮아도 — 조금 높게), 2지망 = 그다음으로 가고 싶은 다른 학교 가운데 합격선보다 safe만큼 높은 곳 (안전하게 — 없으면 합격선에 가장 가까운 곳)
//   닿을 만한 곳이 없으면 합격선에 가장 가까운 두 곳. A: 학교 id → 지난 입시 (없으면 — 처음 해의 첫 어림 — 형편 등급까지만 넣고 합격선은 모른다)
//   형편보다 높은 학비 학교(up — 장학금이 있어야 다닌다)는 여유를 장학금 문턱(반액감 — 형편 하위 30%는 반액감이면 전액)으로 세고, 2지망은 형편 안(학비 없는 곳 · 형편 등급까지)이나 장학금이 아주 안전한(su 이상) 위 학교에서 고른다
//     (켄고 검수: 합격선만 보면 장학금 순위 밖인데도 '안전'으로 보여, 장학금감 아이가 상위 학교 두 곳에 넣었다가 둘 다 빠져 일반고로 갔다.
//      다시 검수: 위 학교를 2지망에서 아예 빼면 다른 위 학교에서는 장학금이 거의 확실한 아이도 형편 안으로 내려가 '장학금감은 위로'가 줄었다.
//      그런데 safe(3)만큼으로 남기니 장학금 때문에 아무 데도 못 간 아이가 해마다 0~5명에서 11~12명으로 늘어 — 장학금 문턱은 해마다 더 흔들려서 — su로 잰다.
//      세 번째 검수: 1지망이 형편 안이어도 거기서 떨어지면 2지망 위 학교의 장학금에 기대게 된다 — 1지망과 상관없이 su로)
function schChoose(a, A) {
  const cap = schWealthT(a.r), Q = o => A && A[o.sc.id] && A[o.sc.id][o.d.id], up = o => schFee(o.sc) && schTier(o.sc) > cap;
  const ok = o => {
    if (!up(o)) return true;
    const t = schTier(o.sc), q = Q(o);
    if (!q) return false;
    const half = q[1] != null && o.S >= q[1], full = q[2] != null && o.S >= q[2] || half && cap === 1;
    return full || half && t === cap + 1;
  };
  //   v433: 먼 학교는 기숙사 합격선도 (둘 가운데 높은 쪽)
  const m = o => { const q = Q(o); if (!q) return 99; const b = o.far && q[7] != null ? o.S - q[7] : 99; if (up(o)) return q[1] != null ? Math.min(b, o.S - q[1]) : -99; return q[0] == null ? b : Math.min(b, o.S - q[0]); };
  const C = a.O.filter(ok).sort((p, q) => q.a - p.a);
  const p1 = C.find(o => m(o) >= -SCH_IN.reach * a.rc);
  if (!p1) { const B = C.slice().sort((p, q) => m(q) - m(p)); return B.length > 1 && B[1].sc === B[0].sc ? [B[0]].concat(B.filter(o => o.sc !== B[0].sc).slice(0, 1)) : B.slice(0, 2); }
  let R = C.filter(o => o.sc !== p1.sc);
  const R2 = R.filter(o => !up(o) || m(o) >= SCH_IN.su);
  if (R2.length) R = R2;
  const p2 = R.find(o => m(o) >= SCH_IN.safe) || R.sort((p, q) => m(q) - m(p))[0];
  return p2 ? [p1, p2] : [p1];
}
// 학생 제안 차례 맞추기 (deferred acceptance): 지원자가 1지망부터 넣고, 학과마다 점수가 높은 사람부터 정원만큼 붙잡는다. 밀려난 사람은 다음 지망으로
//   v433: dq가 있으면 먼 곳에서 온 사람은 학과마다 기숙사 방만큼만 (방이 모자라면 그 가운데 점수가 낮은 사람부터 밀려난다 — 지망의 dm에 적는다)
function schDA(L, cap, dq) {
  const H = {}, Q = L.slice(), v = a => a.P[a.i].S, far = a => !!a.P[a.i].o.far; if (dq) for (const a of L) for (const p of a.P) p.dm = 0;
  while (Q.length) {
    const a = Q.pop();
    if (a.i >= a.P.length) continue;
    const k = a.P[a.i].k, h = H[k] || (H[k] = []);
    h.push(a);
    if (dq && far(a)) { let n = 0, j = -1; for (let x = 0; x < h.length; x++) if (far(h[x])) { n++; if (j < 0 || v(h[x]) < v(h[j])) j = x; } if (n > (dq[k] || 0)) { const b = h.splice(j, 1)[0]; b.P[b.i].dm = 1; b.i++; Q.push(b); continue; } }
    if (h.length > (cap[k] || 0)) { let j = 0; for (let x = 1; x < h.length; x++) if (v(h[x]) < v(h[j])) j = x; const b = h.splice(j, 1)[0]; b.i++; Q.push(b); }
  }
  return H;
}
// 한 번의 입시: 지망을 고르고 (A — 지난 입시로 어림), 시험 날 운을 더해 차례 맞추기로 뽑는다
//   학비가 있는 학교에 형편 등급보다 높게 붙었는데 장학금감(합격자 가운데 순위로)이 아니면 그곳을 빼고 다시 뽑는다 (장학금을 못 받아 못 가는 아이 — 그 자리는 다음 사람에게)
//   돌려주는 것: H { 학교 id.학과 id: [붙은 지원자 — 점수 차례] } · ap 그 학과를 넣은 지원자 수 · lost 장학금 때문에 빠져 아무 데도 못 간 아이 수 (봇이 본다). 붙은 지원자의 j는 입학 장학금
//   v304: 학비가 없는 특성화고도 같은 학생에게 장학금 (사용자 "장학금 그대로" — 1년에 100만 원, 돈은 14-4). 형편 문턱은 학비가 있는 학교만 그대로
function schRound(L, A, cap, dq) {
  //   v308: 주인공은 지원서에 적은 곳 그대로 (a.fix — 지망을 고르는 것만 다르고 점수 · 시험 날 운 · 형편 · 장학금은 같다)
  for (const a of L) { a.P = (a.fix || schChoose(a, A)).map(o => ({ k: o.k, S: o.S + U.normal(0, SCH_IN.nz), o })); a.i = 0; a.j = 0; a.dr = 0; }
  const ap = {}, af = {}; // af: v433 멀리서 지원한 사람
  for (const a of L) for (const p of a.P) { ap[p.k] = (ap[p.k] || 0) + 1; if (p.o.far) af[p.k] = (af[p.k] || 0) + 1; }
  for (let it = 0; ; it++) {
    const H = schDA(L, cap, dq);
    let drop = 0;
    for (const k in H) {
      if (!H[k].length) continue;
      const h = H[k].sort((p, q) => q.P[q.i].S - p.P[p.i].S), sc = h[0].P[h[0].i].o.sc, fee = schFee(sc), t = schTier(sc), [nf, nh] = schJN(cap[k], sc);
      for (let x = h.length - 1; x >= 0; x--) {
        const a = h[x], c = schWealthT(a.r), half = x < nh, full = x < nf || half && c === 1;
        a.j = full ? 2 : half ? 1 : 0;
        if (fee && t > c && !full && !(half && t === c + 1)) { a.P.splice(a.i, 1); a.dr = 1; drop++; if (it >= 9) h.splice(x, 1); }
      }
    }
    if (!drop || it >= 9) {
      const inH = new Set();
      for (const k in H) for (const a of H[k]) inH.add(a);
      let lost = 0;
      for (const a of L) if (a.dr && !inH.has(a)) lost++;
      //   v433: 학과에는 붙을 점수인데 기숙사 방이 모자라 밀린 지망이 있었다 (주인공 — meSchRes)
      for (const a of L) if (a.me) a.dm = a.P.some(p => { const h = H[p.k] || []; return p.dm && (h.length < (cap[p.k] || 0) || p.S >= Math.min(...h.map(x => x.P[x.i].S))); }) ? 1 : 0;
      return { H, ap, lost, af, dq };
    }
    for (const a of L) a.i = 0;
  }
}
// v498: 추가 모집 — 정원이 남은 학과를, 아무 데도 붙지 못한 아이 가운데 ad만큼이 한 번 더 지원한다 (실제 고등학교처럼. 예전에는 떨어진 아이가 남는데도 자리가 비었다). 가고 싶은 차례로 두 곳
//   형편 안에서만 (학비가 있으면 자기 등급까지 — 추가 모집에는 장학금이 없다) · 먼 학교는 남은 기숙사 방만큼. 합격선 · 장학금 문턱 (schAdOf)은 첫 모집 것만 (x.mo). 플레이어는 지원서에 적은 곳뿐
function schMore(L, R, cap, dq) {
  const on = new Set(), c2 = {}, d2 = dq ? {} : null;
  for (const k in R.H) for (const a of R.H[k]) on.add(a);
  for (const k in cap) { const h = R.H[k] || []; c2[k] = Math.max(0, cap[k] - h.length); if (d2) d2[k] = Math.max(0, (dq[k] || 0) - h.filter(a => a.P[a.i].o.far).length); }
  const X = L.filter(a => !a.me && !on.has(a) && U.chance(SCH_IN.ad));
  for (const a of X) {
    const w = schWealthT(a.r); a.i = 0; a.j = 0; a.dr = 0; a.mo = 1;
    a.P = a.O.filter(o => c2[o.k] > 0 && !(o.far && !(d2 && d2[o.k] > 0)) && !(schFee(o.sc) && schTier(o.sc) > w)).sort((p, q) => q.a - p.a).filter((o, i, A) => A.findIndex(q => q.sc === o.sc) === i /* 서로 다른 학교 */).slice(0, 2).map(o => ({ k: o.k, S: o.S + U.normal(0, SCH_IN.nz), o }));
    for (const p of a.P) { if (R.ap) R.ap[p.k] = (R.ap[p.k] || 0) + 1; if (R.af && p.o.far) R.af[p.k] = (R.af[p.k] || 0) + 1; }
  }
  const H = schDA(X.filter(a => a.P.length), c2, d2); R.more = {};
  for (const k in H) if (H[k].length) { R.H[k] = (R.H[k] || []).concat(H[k]); R.more[k] = H[k].length; }
}
// 입시 결과 → 학교마다 { y, 학과: [합격선 (미달이면 null), 반액감 점수, 전액감 점수, 지원자 수, 합격자 수] } (점수는 소수 한 자리)
function schAdOf(s, R, y) {
  const o = {}, r1 = v => Math.round(v * 10) / 10;
  for (const id in s.w.S) {
    const sc = s.w.S[id]; if (sc.op && y + 1 < sc.op || sc.cls) continue; /* v436: 아직 뽑지 않는 학교 · v437: 문을 닫는 학교 */ const a = o[id] = { y };
    for (const d of schDpNew(sc)) {
      const k = id + '.' + d.id, h = R.H[k] || [], n = h.length, n1 = n - h.filter(x => x.mo).length, hp = h.filter(x => !x.pd && !x.mo) /* v456: 약속으로 들어온 영재는 합격선에 넣지 않는다 · v498: 추가 모집도 */, m = hp.length, v = x => r1(hp[x].P[hp[x].i].S), [nf, nh] = schJN(schSeats(sc, d), sc);
      a[d.id] = m ? [n1 >= schSeats(sc, d) ? v(m - 1) : null, nh ? v(Math.min(m, nh) - 1) : null, nf ? v(Math.min(m, nf) - 1) : null, R.ap[k] || 0, n, schSr(sc, d.id), schSeats(sc, d)] : [null, null, null, R.ap[k] || 0, n, schSr(sc, d.id), schSeats(sc, d)]; // v428: 여섯째 칸은 선발 규정 · 일곱째는 그때의 모집 인원
      if (sc.dm && R.dq) { const F = hp.filter(x => x.P[x.i].o.far), q = R.dq[k] || 0; a[d.id].push(F.length && F.length >= q ? r1(Math.min(...F.map(x => x.P[x.i].S))) : null, R.af[k] || 0, h.filter(x => x.P[x.i].o.far).length); } // v433: 기숙사 합격선 · 멀리서 지원 · 기숙사에 들어감
    }
  }
  return o;
}
//   v499: 미달 — 추가 모집까지 뽑고도 모집 인원보다 적게 들어왔다 (합격선 a[0]은 첫 모집의 것이라 다 찬 학과도 비어 있을 수 있다). st: 모집 인원 기록이 없을 때
function schShort(a, st) { return (a[4] || 0) < (a[6] || st || 0); }
// 학업이 그해 아이들 가운데 상위 fl[0]인 문턱
function schStCut(K) { const V = K.map(r => r.sk.study ? r.sk.study[0] : 0).sort((p, q) => q - p); return V.length ? V[Math.floor(V.length * SCH_IN.fl[0])] : null; }
// 입시 (그해 15살 아이들 K — 3월 ye에 입학): 지원할 학과를 정하고 (schWish · schOpts), 지망을 골라 뽑는다 (schRound)
//   first: 진짜 입시를 처음 치르는 세계 (지난 입시가 없다 — 처음 세계 · 예전 저장): 두 번 어림해 보고 (합격선을 모르는 첫 어림 → 그 결과로 다시 어림) 그 합격선으로 진짜 입시를 치른다
//   합격한 아이의 기록에 hs (반은 3월에), 학교마다 이번 입시를 ad에
//   정원은 그해 입학으로 이미 붙은 사람만큼 뺀다 (지킴 — 처음 채우기 · 11월 입시는 그 입학 해로 붙은 아이가 있으면 다시 치르지 않아서 (켄고 세 번째 검수) 지금은 늘 0이다)
//     풀을 떠난 사람(데뷔한 아이 · 뽑힌 후보)도 자리를 차지한다 (schEach — 켄고 다시 검수). 세상을 떠난 사람은 빼고
function schAdmit(s, K, ye, first) {
  const S = s.w.S, cap = {}, st = schStCut(K), L = [], E = {}, dq = schDmQ(s, ye); // v433
  schEach(s, r => { if (r.hs[2] === ye && r.st !== 2) { const k = r.hs[0] + '.' + r.hs[1]; E[k] = (E[k] || 0) + 1; } });
  for (const id in S) for (const d of schDpL(S[id])) { const k = id + '.' + d.id; cap[k] = S[id].cls ? 0 : Math.max(0, schSeats(S[id], d) - (E[k] || 0)); }
  const pW = pdgAdmit(s, K, ye, cap, dq), pI = new Set(pW.map(e => e.r)); // v456: 입학을 약속한 영재 (prodigy.js)
  for (const r of K) { if (pI.has(r)) continue; const D = schWish(s, r, st); if (D.length) L.push({ r, O: schOpts(s, r, D, dq, ye), rc: U.fl(0.5, 1.5) }); }
  const mE = meSchEntry(s, ye); // v308: 그해 지원서를 낸 주인공
  if (mE && !pdgMyIn(s, mE, cap, dq, pW)) L.push(mE); // v457: 입학을 약속한 플레이어 (prodigy.js)
  let A = null;
  if (first) for (let n = 0; n < 2; n++) A = schAdOf(s, schRound(L, A, cap, dq), ye - 1);
  else {
    A = {}; const X = []; for (const id in S) if (S[id].ad) { A[id] = Object.assign({}, S[id].ad); for (const d of schDpNew(S[id])) if (S[id].ad[d.id] ? !schAdQ(S[id], d.id) : S[id].od) { delete A[id][d.id]; X.push([id, d.id]); } } else if (S[id].op && ye >= S[id].op) { A[id] = {}; for (const d of schDpNew(S[id])) X.push([id, d.id]); } // v436: 새 학교 · 새 학과도 한 번 어림한다
    if (X.length) { const N0 = schAdOf(s, schRound(L, A, cap, dq), ye - 1); for (const [id, d] of X) A[id][d] = N0[id][d]; } // v428: 선발 규정이 바뀐 학과는 새 눈금의 합격선을 한 번 어림한다
  }
  const R = schRound(L, A, cap, dq); schMore(L, R, cap, dq); /* v498: 추가 모집 */ pdgAdmitIn(s, pW, R, ye); // v456
  for (const k in R.H) for (const a of R.H[k]) { const o = a.P[a.i].o; a.r.hs = [o.sc.id, o.d.id, ye, a.j || 0]; schHsAll(s, a.r.id, a.r.hs); }
  if (mE) meSchRes(s, mE);
  const N = schAdOf(s, R, ye - 1);
  for (const id in N) { S[id].ad = N[id]; const p = schPl(S[id]); schCoSet(S[id], ye, [p.sz, p.n]); } // v428: 그 학년의 모집 인원 · 반 수
  return R;
}
// 11월: 그해 15살(중3)인 한국 아이의 입시 (풀 — 일본 · 미국 아이는 그 나라 학교에 다닌다). 진짜 입시를 처음 치르면 (ay가 없다) 어림부터
//   처음 학생 채우기(sf)를 마친 세계에서만 (켄고 검수: 채우기 전에 치르면, 그 뒤 채우기가 떨어진 아이에게 입시를 한 번 더 치르게 했다 — 그해 몫은 채우기가 맡는다)
//   그해 입학으로 이미 붙은 아이가 있으면 (지난달 입시가 합격을 적은 뒤 멈췄다) 다시 치르지 않고 마친 것으로 한다 — 떨어진 아이가 입시를 두 번 치르지 않게 (켄고 다시 검수)
function schAdmitY(s, y) {
  if (!s.w.sf || s.w.ay >= y || !tpOn(s)) return;
  if (!s.tp.L.some(r => r.hs && r.hs[2] === y + 1)) schAdmit(s, s.tp.L.filter(r => !r.m && !r.hs && y - r.by === 15).concat(schPNew(s, y)) /* v446 */, y + 1, s.w.ay == null);
  s.w.ay = y; kidAdm(s, y + 1); // v463 (kid.js)
}
// 한 사람의 hs를 그 사람의 모든 기록에 같게 (풀 기록 r · 진짜 사람 · 세계의 기록 — 켄고 검수: 오디션 후보 · 뽑힌 후보 · 동기 · 데뷔한 아이의 합격 · 반이 빠지거나 낡았다)
function schHsAll(s, id, h, r) {
  const p = s.people[id], w = wOn(s) ? s.w.P[id] : null;
  for (const x of [r, p, w]) if (x && x.hs !== h) x.hs = h.slice();
}
// 고등학교(hs)가 있는 사람마다 한 번 (진짜 사람 → 세계의 기록 → 풀 차례). f(기록, 번호)
//   v311: 세계의 아이인 채로 진짜 사람이 된 친구(kp — kidFrMk)는 풀 기록으로 본다 (NPC 학교 일을 그대로 — 진짜 사람은 kidFrSync가 따라 맞춘다)
function schEach(s, f) {
  const seen = new Set(), g = (r, id) => { if (!r || !r.hs || seen.has(id)) return; seen.add(id); f(r, id); };
  if (tpOn(s)) for (const r of s.tp.L) if (!schPpl(s, r.id)) g(r, r.id); // v446: 풀 기록이 먼저 (만난 아이도 풀에서 자란다)
  for (const id in s.people) if (schPpl(s, id)) seen.add(id); else g(s.people[id], id);
  if (wOn(s)) for (const id in s.w.P) g(s.w.P[id], id);
}
// 3월: 그해 들어오는 학생(입학한 해가 y, 반이 없는 사람)의 반을 나눈다 — 학교마다 학과 차례로, 학과 안에서는 섞어서 고르게
//   풀만이 아니라 세계의 기록(합격한 뒤 3월 전에 데뷔한 아이) · 진짜 사람(뽑힌 오디션 후보 · 동기)도 (켄고 검수)
//   반 번호는 그 학교 그해에 이미 쓴 번호 다음부터 (켄고 검수: 처음 채우기를 도중에 멈췄다 다시 하면 이미 반이 있는 학생이 있다 — 1부터 다시 매겨 학과가 섞였다)
//   세상을 떠난 사람(합격한 뒤 3월 전에 데뷔했다가 세상을 떠난 10대)은 빼고 (켄고 다시 검수)
function schEnter(s, y) {
  if (!tpOn(s)) return;
  const T = {}, G = {}, mx = {};
  for (const r of s.tp.L) if (r.hs && r.hs[2] === y) T[r.id] = r;
  schEach(s, (r, id) => {
    const h = r.hs;
    if (h[2] !== y || r.st === 2) return;
    if (h[4] != null) mx[h[0]] = Math.max(mx[h[0]] || 0, h[4]);
    else (G[h[0]] = G[h[0]] || []).push([r, id]);
  });
  for (const sid in G) {
    const sc = s.w.S[sid];
    if (!sc) continue;
    let c = mx[sid] || 0;
    for (const d of schDpL(sc)) {
      const L = U.shuffle(G[sid].filter(x => x[0].hs[1] === d.id));
      if (!L.length) continue;
      const nc = schNC(L.length, sc.cs);
      L.forEach(([r, id], i) => { r.hs[4] = c + 1 + i % nc; schHsAll(s, id, r.hs, T[id]); });
      c += nc;
    }
  }
}
// 처음 세계 · 예전 저장 (한 번 — sf): 지금 고등학생(1~3학년)과 이미 입시를 치른 중3(11월 ~ 2월)을 그해 입시처럼 뽑는다 (지금 실력으로 — 학년마다 따로, 어림부터)
//   3~12월이면 지난 2월에 졸업한 19살(다음 1월까지 풀에 남는다)도 (켄고 검수: 만든 달에 따라 그 학년만 모두 일반고 출신이 됐다)
//   이미 들어간 학년은 반도 나눈다 (ey). 이미 치른 입시의 해를 ay에 (그해 11월에 두 번 치르지 않게)
//   풀 고치기(tpUp — 형편 · 학업)를 마친 뒤에만 (예전 저장을 불러올 때 멈췄으면 다음 달에)
//   해마다 마친 표시 (fa 입시 · fe 반 나누기 — 입학한 해, 차례대로라 마친 가장 늦은 해): 도중에 멈췄다 다시 하면 끝난 해는 건너뛴다 (켄고 다시 검수: 끝난 해의 입시를 한 번 더 치러 지원하지 않았던 · 떨어졌던 아이가 다시 붙었다). 다 마치면 지운다
//   그 입학 해로 붙은 아이가 이미 있으면 (입시가 합격을 적은 뒤 멈췄다) 그해 입시는 다시 치르지 않는다 — schAdmitY와 같은 규칙 (켄고 세 번째 검수)
//   알고 둔 것: 합격을 적는 도중에 멈추면 남은 합격자는 일반고로 간다 (적는 것은 한 사람씩 값을 넣을 뿐이라 거기서 멈출 일이 거의 없다).
//     12월에 멈추고 1월에 다시 하면 지난 2월 졸업생(sy − 3)은 건너뛴다 — 다른 꿈 · 아이돌 지망 아이는 1월에 20살이 되어 풀을 떠났고, 남은 밴드 · 버츄얼 지망생과 기획사 연습생은 학교 기록이 없다
function schFill(s) {
  if (s.w.sf || !tpOn(s) || !(s.tp.v >= 8)) return;
  const w = s.w, m = calM(s), sy = schYr(s), E = [sy - 2, sy - 1, sy], pend = m >= 10 || m < 2;
  if (m >= 2) E.unshift(sy - 3);
  if (pend) E.push(sy + 1);
  for (const e of E) {
    if (!(w.fa >= e)) { if (!s.tp.L.some(r => r.hs && r.hs[2] === e)) schAdmit(s, s.tp.L.filter(r => !r.m && !r.hs && r.by === e - 16), e, true); w.fa = e; }
    if (e <= sy && !(w.fe >= e)) { schEnter(s, e); w.fe = e; }
  }
  if (pend) w.ay = sy;
  w.ey = sy;
  delete w.fa; delete w.fe;
  w.sf = 1;
}
// 그 학교 지금 학생 (학년마다 — 기록 목록, 세상을 떠난 사람은 빼고). 검색 창 · 봇이 본다
// v311: 학교 일에서 따로 사는 진짜 사람 (주인공 · 세계의 아이인 채인 친구 kp는 아니다 — 다른 진짜 사람은 14-10)
function schPpl(s, id) { const p = s.people[id]; return !!p && id !== s.me && p.alive === false; } // v446: 세상을 떠난 사람만 (예전에는 만난 사람 모두)
function schStudents(s, sc) {
  const o = { 1: [], 2: [], 3: [] };
  schEach(s, r => { if (r.hs[0] !== sc.id || r.st === 2) return; const g = schGr(s, r); if (o[g]) o[g].push(r); });
  return o;
}
// 지금 다니는 학생 수 (1~3학년 — 세상을 떠난 사람은 빼고). wStat · 봇이 본다
function schStuN(s) { let n = 0; schEach(s, r => { const g = schGr(s, r); if (g >= 1 && g <= 3 && r.st !== 2) n++; }); return n; }
// ───── v302: 수업 · 시험 · 석차 (14-3) ─────
// 사용자 (2026-12-08): "학교 실기 수업으로 느는 속도는 하위 일반/상위 명문/중위 그 가운데 정도로 해줘. 나중에 부족하면 다시 하자"
//   사용자 (2026-12-08 — 추천대로): 선생님 · 시설 · 반 크기는 상위 대형 기획사 트레이너만큼 · 최고급 · 20명쯤, 중위 중형만큼 · 좋은 · 25명쯤, 하위 소형만큼 · 기본 · 30명쯤 — "이 셋으로 위 빠르기가 나오게"
//   학교 실기 수업 배율 = 선생님 × 시설 × 반 크기. 선생님은 그 학교 그 과목 선생님들의 가르치는 실력 평균(tpTeach — 교육 반 + 그 특기 반)으로 (선생님이 바뀌거나 늘면 수업도 달라진다)
//     선생님 몫은 볼록한 곡선 — 실력 T의 (T/100)²로 두 기준점을 지난다 (schLsF. 사용자 2026-11-13: 레벨 → 효과는 일직선 말고 갈수록 기울기가 커지게 — 켄고 다시 검수)
//     등급마다 평균일 때 (v300 처음 세계 선생님 하위 29.3 · 중위 42.2 · 상위 55.4): 하위 1.5 × 1 × 1 = 1.5 (일반 학원) · 중위 1.572 × 1.05 × 1.03 ≈ 1.70 · 상위 1.672 × 1.1 × 1.06 ≈ 1.95 (명문 학원)
//     선생님 실력 20이면 1.464 · 70이면 1.814 (일직선이었으면 1.439 · 1.768)
//     상한 레벨도 같은 곡선으로 선생님만큼 — 하위 평균 65 (일반 학원) · 상위 평균 78 (명문 학원)
//   SCH_LS: t 선생님 실력 기준 [하위, 상위] · mt 그때 선생님 몫 · f 교실 수준(1 기본 · 2 고급 · 3 최고급) 몫 — v425부터 그 특기를 배우는 교실들의 수준으로 (schrm.js schRmF) · c 반이 30명보다 한 명 작을 때마다 더하는 몫 · x 상한 레벨 [하위, 상위] · mr 배율 끝 [아래, 위] · xr 상한 끝
//     cl: 수업 시간 — 학과 특기를 수업으로 배우는 양 (스스로 연습하는 양 tpBase의 몇 배 — 연습하지 않는 특기는 schLesson, 연습하는 특기는 학원에 더해 schLesM (v307), 14-11 손잡이)
const SCH_LS = { t: [29.3, 55.4], mt: [1.5, 1.672], f: [1, 1, 1.05, 1.1], c: 0.006, x: [65, 78], mr: [1.2, 2.2], xr: [55, 85], cl: 0.5 };
// 선생님 실력 T(가르치는 실력 평균) → 두 기준점 사이 자리 (하위 기준 0 · 상위 기준 1, (T/100)²로 볼록하게 — 기준 밖도 같은 곡선)
function schLsF(T) { const q = v => (v / 100) * (v / 100); return (q(T) - q(SCH_LS.t[0])) / (q(SCH_LS.t[1]) - q(SCH_LS.t[0])); }
//   학교 · 과목마다 [배율, 상한] (학년도마다 한 번 — 3월 선생님 챙기기 schTeachY가 지운다. 저장하지 않는다)
//     해가 바뀌어도 다시 센다 (1월 wYear에 세상을 떠난 선생님을 곧바로 빼게 — 켄고 세 번째 검수: 저장했다 불러온 게임만 1~2월에 빼서 값이 달랐다)
const SCH_LM = new WeakMap();
function schLm(s, sc, k) {
  const y = schYr(s), cy = calY(s);
  let c = SCH_LM.get(s.w);
  if (!c || c.y !== y || c.cy !== cy) SCH_LM.set(s.w, c = { y, cy, M: {} });
  const key = sc.id + '.' + k;
  if (c.M[key]) return c.M[key];
  const v = tcKAvg(s, sc, k, 0); // v411: 기간제 · 플레이어 (수업 방식)도 — teacher.js
  let o = [1, 0];
  if (v != null) {
    const f = schLsF(v);
    const mt = SCH_LS.mt[0] + f * (SCH_LS.mt[1] - SCH_LS.mt[0]), mf = schRmF(s, sc, k), mc = schMcA(sc, y) * SCH_BD.op.m[schBd(sc).op]; // v428: 실제 반 크기 (세 학년 평균 — 학년마다는 ttLm) · 운영 예산
    o = [U.clamp(mt * mf * mc, SCH_LS.mr[0], SCH_LS.mr[1]), U.clamp(SCH_LS.x[0] + f * (SCH_LS.x[1] - SCH_LS.x[0]), SCH_LS.xr[0], SCH_LS.xr[1])];
  }
  return (c.M[key] = o);
}
// 그 아이의 그 특기가 받는 수업 배율: 학원(형편 — tpLesM) + 학교 실기 수업 시간 (v307 — 사용자 2026-12-09: "학교랑 학원 중에 하나만 받는 건 이상하지 않아? 일정은 2칸 쓰잖아")
//   학원은 스스로 연습의 배율 그대로, 학교 수업은 따로 수업 시간(스스로 연습의 SCH_LS.cl배)을 학교 배율로 받아 더한다 (v302는 둘 가운데 큰 쪽이었다)
//   m: 그 특기의 연습 보강 배수 (tpPracM — 밴드 · 버츄얼 지망생의 파트 · 방송 특기). 학교 수업 시간은 보강과 상관없이 같아 학교 몫을 m으로 나눈다 (켄고 검수: 보강 ×11에 학교 몫까지 곱해 밴드 지망생이 학교 덕에 50% 빨라졌다)
//   학교는 지금 1~3학년이고 그 특기가 학과 특기일 때만 (금융경영과는 학업도). 꿈의 특기는 회사 밖 아이 · 지망생만 여기 온다 — 기획사 연습생은 회사 연습실 · 트레이너로 배운다 (tpAgGrow)
//     학업은 반년마다 모두 여기 온다 (tpStudyY — 기획사 연습생 · 업계에서 활동하는 10대 가수도. 학업이 학과 특기인 곳은 금융경영과뿐)
//   예: 명문 학원 + 상위 예고 1.95 + 0.5 × 1.95 ≈ 2.93배 · 일반 학원 + 하위 예고 1.5 + 0.75 = 2.25배 · 학원 없음 + 상위 예고 1 + 0.98 ≈ 1.98배 (업계 신인이 세지는 것은 14-11)
//   진짜 사람(내 회사 연습생 등)의 학교는 14-10 (진짜 사람의 한 해)에서
function schLesM(s, r, k, v, m) {
  const a = tpLesM(r, v), h = r.hs;
  if (!h || !schOn(s)) return a;
  const g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]];
  if (g < 1 || g > 3 || !sc || !D) return a;
  const w = ttOwnW(D.d, k); if (!w) return a; // v426: 과목에 들어 있는 다른 특기도 그 시간만큼 (schtt.js)
  const o = ttLm(s, sc, D.d, k, h[2]);
  return v[0] < o[1] ? a + SCH_LS.cl * o[0] * tcDpM(s, sc, h[1]) * schDmM(s, r, sc) /* v433: 기숙사의 밤 연습 */ * w * ttQ(s, sc, h, k, w < 1) / (m || 1) : a; // v413: 교감이 힘을 실은 학과 (tcadm.js) · v426: 시간표의 수업 양
}
// 학교 수업 시간 — 반년마다 (tpKidsH). 켄고 검수: 수업이 '스스로 연습 × 배율'뿐이면 스스로 연습하지 않는 학과 특기는 3년 내내 학교에서 늘지 않았다
//   학과 특기가 하나도 없으면 그 학과의 첫 특기를 1레벨부터 배우기 시작한다 (외고에 학업으로 붙은 아이의 외국어 등)
//     밴드 · 버츄얼 지망생의 연습 보강(파트 · 보컬 · 작곡 · 방송 특기 — tpPracK)에 드는 특기는 첫 특기로 주지 않는다 (schFirstK — 켄고 다시 검수: 1레벨을 받았다고 곡을 쓰는 밴드가 되어 ×11로 연습했다)
//   스스로(또는 회사에서) 연습하지 않는 학과 특기가 있으면 그 가운데 가장 잘하는 것 하나를 수업 시간만큼 배운다 — 학원 없이 학교 배율만 (상한을 넘으면 1)
//     수업 시간 = 스스로 연습하는 양(tpBase)의 SCH_LS.cl배 (켄고 다시 검수: 같은 양이면 같은 반에서 스스로 연습하는 아이와 똑같이 늘어, 스스로 하는 연습이 그 특기에는 0인 셈이었다)
//     연습하지 않는 것: '그 밖'의 꿈을 가진 학생(꿈을 접은 가수 지망 아이도)은 학과 특기 모두, 기획사 연습생은 회사에서 배우지 않는 학과 특기 (tpAgKs 밖 — 외고에 다니는 아이돌 연습생의 외국어 등)
//       (늦깎이는 13~16살에 연습을 시작해 1~3학년이면 이미 스스로 연습한다 — 아래 나이 확인은 지킴으로만)
//     알고 둔 것 (켄고 세 번째 검수 — 드묾): 연습생이 반년 도중에 회사에 들어가거나 꿈을 접으면 회사 밖 학과 특기는 그 반년의 수업이 몇 달 겹치거나 빠진다 (qt는 꿈을 접은 달만 센다)
//     꿈을 가진 아이가 스스로 연습하는 특기의 빠르기(학원 배율 + 학교 수업 시간 — schLesM, v307)는 사용자가 정한 그대로
//   그 반년 도중에 꿈을 접었으면 접은 뒤 달만 (r.qt 접은 달 — tpOdTurn. 접기 전 달은 꿈의 특기로 이미 연습했다 — 켄고 다시 검수). 반년이 지나면 qt를 지운다
//   1~3학년 한국 아이 (풀). 업계에서 활동하는 10대 가수 · 진짜 사람은 아니다. a: 그 반년의 나이
//   v426: 시간표에 있는 과목은 모두 는다 — 위의 특기 하나 말고도 과목에 들어 있는 특기마다 그 시간의 몫 (schtt.js ttShare)만큼. 없던 특기는 몫이 TT.mn 이상이면 1레벨부터 배우기 시작한다 (수업으로만 배운 특기 — 셋째 칸 1)
function schLesson(s, r, a, gw) { // gw: v412 그 반년의 빠르기 (stuev.js)
  const h = r.hs;
  if (!h || r.m || !schOn(s)) return;
  const g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]];
  if (g < 1 || g > 3 || !sc || !D) return;
  const K = D.d.k.filter(x => x !== 'study');
  if (!K.length) return;
  const tal = r.tal || tpTalR(s, r), p = { tal, by: calY(s) - a, kd: r.kd };
  if (!K.some(x => r.sk[x])) { const k0 = schFirstK(r, K); r.sk[k0] = [1, Math.max(1, rollPot(p, k0))]; }
  const pr = !r.ag && r.k !== 'etc' && a >= (r.sa || TP.kid.a), ks = r.ag ? tpAgKs(r) : null, own = x => pr ? !!r.sk[x] && !r.sk[x][2] : !!ks && ks.includes(x); // own: 스스로 연습하거나 회사에서 배우는 특기
  let k = null;
  if (!pr) for (const x of K) if (r.sk[x] && !own(x) && (!k || r.sk[x][0] > r.sk[k][0])) k = x;
  let n = 6;
  if (!pr && r.qt != null) { const d = calY(s) * 12 + calM(s) - r.qt; n = U.clamp(d, 0, 6); if (d >= 6) delete r.qt; }
  if (!(n > 0)) return;
  const b = tpBase(tal) * n * SCH_LS.cl * tcDpM(s, sc, h[1]) * schDmM(s, r, sc) * (gw == null ? 1 : gw), up = (x, w) => { const v = r.sk[x], o = ttLm(s, sc, D.d, x, h[2]); wGrow(s, v, x, b * w, v[0] < o[1] ? o[0] : 1, p); };
  const v0 = r.sk.variety ? r.sk.variety[0] : 0; if (k) up(k, ttQ(s, sc, h, k));
  //   v458: 예능 수업 (방송영상고 · 예술고)에서는 화술도 함께 (트레이너의 예능 수업과 같은 몫)
  const vw = r.sk.variety ? ttOwnW(D.d, 'variety') : 0; if (vw && !ttOwnW(D.d, 'pers')) { const o = ttLm(s, sc, D.d, 'variety', h[2]), up1 = v0 < o[1]; if (up1 || !own('variety')) persW(s, r, b * vw * ttQ(s, sc, h, 'variety', vw < 1), up1 ? o[0] : 1, p, 1, 1); } // 스스로 연습하는 아이는 수업이 도와줄 수 있는 레벨까지만
  if (!TT.on) return;
  for (const x of ttKs(D.d)) {
    if (x === k || own(x)) continue; const w = ttShare(D.d, x); if (!w) continue;
    if (!r.sk[x]) { if (w < TT.mn || ttNo(r).includes(x)) continue; r.sk[x] = [1, Math.max(1, rollPot(p, x)), 1]; }
    up(x, w * ttQ(s, sc, h, x, true));
  }
}
// 학과 특기가 없는 학생에게 처음 줄 특기: 학과 특기 차례로, 연습 보강에 드는 것(밴드 — 보컬 · 작곡 · 자기 파트, 버츄얼 — 방송 특기 TP.sk.vt)은 건너뛴다 (모두 들면 첫째)
function schFirstK(r, K) { const X = r.k === 'band' ? ['vocal', 'compose', r.pt] : r.k === 'vt' ? TP.sk.vt : []; return K.find(x => !X.includes(x)) || K[0]; }
// 시험 (7월 1학기 · 12월 2학기): 1~3학년 학생 모두 (풀 · 세계의 기록 — 진짜 사람은 14-10, 세상을 떠난 사람은 빼고)
//   점수: 예고 · 방송고 · 애니고는 학과 특기 가운데 가장 잘하는 것 × w[0] + 학업 × w[1], 상업고 · 외고는 학업 × w[0] + 학과 특기(학업 말고) × w[1]. 시험 날 운 (nz)
//   석차는 학교 · 학년 · 학과 안에서 1등부터. hs[5] 이번 석차 · hs[6] 그 인원 · hs[7] 지금까지 시험 백분위 평균 (×10 — 1000에 가까울수록 위) · hs[8] 치른 시험 수
//   석차는 장학금 (v304 — 백분위 평균), 졸업 · 진로 (v305)에서 본다. v304: 실용음악과 · 실용무용과 · 방송음악과 1등은 기획사가 캐스팅할지 본다 (schCast)
//   점수는 석차(차례)를 매기는 데만 쓴다 — 효과(장학금 v304)는 시험 백분위 평균으로 정하므로 곡선을 쓰지 않는다
const SCH_EX = { nz: 2.5, w: [0.7, 0.3], ac: ['com', 'fl'] };
function schExam(s) {
  const y = schYr(s), G = {}, T = {}, X = [], F = []; // F: v412 석차가 크게 떨어지거나 오른 학생 (stuev.js)
  if (tpOn(s)) for (const r of s.tp.L) if (r.hs) T[r.id] = r;
  //   v310: 주인공도 같은 식으로 본다 (다른 진짜 사람은 14-10). 특기 모양이 달라 schSkV로 읽는다
  schEach(s, (r, id) => {
    const h = r.hs, g = y - h[2] + 1;
    if (g < 1 || g > 3 || r.st === 2 || schPpl(s, id) || !r.sk) return;
    const sc = s.w.S[h[0]], D = SCH_D[h[1]];
    if (!sc || !D) return;
    let b = 0;
    for (const k of D.d.k) if (k !== 'study') b = Math.max(b, schSkV(r, k));
    const st = schSkV(r, 'study'), ac = SCH_EX.ac.includes(sc.ty), key = h[0] + '.' + g + '.' + h[1];
    (G[key] = G[key] || []).push([(ac ? st : b) * SCH_EX.w[0] + (ac ? b : st) * SCH_EX.w[1] + U.normal(0, SCH_EX.nz), r, id]);
  });
  for (const key in G) {
    const L = G[key].sort((p, q) => q[0] - p[0]), n = L.length;
    L.forEach(([, r, id], i) => {
      const h = r.hs, c = h[8] || 0, pc = Math.round((n - i - 0.5) / n * 1000);
      if (h[4] === undefined) h[4] = null;
      if (c && T[id] === r && Math.abs(pc - h[7]) >= TCE.sl.d) F.push([r, pc > h[7] ? 1 : 0]);
      h[5] = i + 1; h[6] = n; h[7] = Math.round(((h[7] || 0) * c + pc) / (c + 1)); h[8] = c + 1;
      schHsAll(s, id, h, T[id]);
      if (id === s.me) meSchExRes(s, h);
      if (!i && SCH_CS.d.includes(h[1]) && T[id]) X.push([T[id], 'ex']);
      if (!i && SCH_CS.d.includes(h[1]) && id === s.me) schMeCs(s, 'ex', 3); // v446
    });
  }
  schCastT(s, X, 3);
  tcFall(s, 1, F);
}
// ───── v303: 대회 · 공연 (14-3) ─────
// 사용자 (2026-12-08 — 학교의 '아직 정할 것'을 여쭙자 "그대로"): 분야마다 전국 대회 1년에 1번 — 청소년 가요제 · 댄스 대회 · 연극제 · 영화 · 영상제 · 모델 선발대회 · 만화 · 애니메이션 공모전 · 상업 경진대회 · 외국어 말하기 대회
//   대상 1 · 금상 2 · 은상 3 · 동상 5 · 장려상 10, 상금 대상 100만 · 금상 50만 · 은상 30만 · 동상 20만. 교내 공연 · 작품 발표는 학기마다 1번 + 졸업 공연 (결과만)
//   기획서 6-3: 실력과 재능으로 결과가 나고, 수상하면 인지도와 학교 명성이 오른다 (명성은 v305 — 지금은 학교에 모아 둔다). 9장: 학생 실력과 선생님 지도력으로 결과가 난다
//   내 어린이 · 청소년 대회(events.js — 나 혼자 나가는 일)는 14-4에서 이 대회와 합친다 (13살 아래는 어린이 대회)
// 대회: id · n 이름 · m 여는 달 (calM) · k 보는 특기 (그 가운데 가장 잘하는 것) · t 보는 재능 (평균) · w 특기 무게 (나머지는 재능) · dr 주로 나가는 꿈 · d 학교가 내보내는 학과
//   상 기록 aw의 대회 번호는 이 차례다 — 차례를 바꾸지 말고 뒤에 더할 것. 달은 3~11월에 고르게 (시험 · 입시 달과 겹쳐도 따로 셈한다)
//   1 · 2월에는 열지 않는다 — 나이를 해(calY)로 세는데 학년도는 3월에 바뀌어서 (켄고 검수: 1월 대회에서는 졸업 전 3학년이 19살로 빠지고 초등학생 13살이 들어갔다)
//   모델 선발대회는 외모 · 운동신경 · 스타성을 크게 (모델과 입시처럼), 특기는 연기 (포즈 · 워킹 — 모델과의 학과 특기)
const SCH_CT = [
  { id: 'fl', n: '청소년 외국어 말하기 대회', m: 3, k: ['en', 'jp'], t: ['verbal', 'intel'], w: 0.7, dr: ['lng'], d: ['ef', 'jf', 'tb'] },
  { id: 'md', n: '청소년 모델 선발대회', m: 4, k: ['acting'], t: ['looks', 'athletic', 'star'], w: 0.3, dr: ['mdl'], d: ['md'] },
  { id: 'bz', n: '전국 청소년 상업 경진대회', m: 5, k: ['biz'], t: ['insight', 'intel', 'creative'], w: 0.7, dr: ['bsn'], d: ['fn', 'mk', 'tb'] },
  { id: 'dc', n: '전국 청소년 댄스 대회', m: 7, k: ['dance'], t: ['rhythm', 'athletic', 'express'], w: 0.7, dr: ['idol', 'dnc'], d: ['pd'] },
  { id: 'sg', n: '전국 청소년 가요제', m: 8, k: ['vocal'], t: ['voice', 'music', 'express'], w: 0.7, dr: ['idol', 'band', 'vt'], d: ['pm', 'bm'] },
  { id: 'th', n: '전국 청소년 연극제', m: 9, k: ['acting'], t: ['express', 'verbal', 'voice'], w: 0.7, dr: ['act', 'brd'], d: ['th', 'be'] },
  { id: 'fm', n: '청소년 영화 · 영상제', m: 10, k: ['direct', 'edit', 'script'], t: ['creative', 'aesth'], w: 0.7, dr: ['brd'], d: ['th', 'bv', 'an'] },
  { id: 'cm', n: '청소년 만화 · 애니메이션 공모전', m: 2, k: ['art', 'script'], t: ['aesth', 'hands', 'creative'], w: 0.7, dr: ['drw'], d: ['cm', 'an'] },
];
// 상: 이름 · 사람 수 · 상금 (만 원 — 다른 사람(풀 아이)은 돈을 셈하지 않아 쓰지 않는다. 14-4 내 대회에서)
const SCH_PZ = { n: ['대상', '금상', '은상', '동상', '장려상'], c: [1, 2, 3, 5, 10], won: [100, 50, 30, 20, 0] };
// 나가는 사람: a 나이 (청소년 — 13살 아래는 14-4 어린이 대회) · mn 그 특기가 이만큼은 있어야 · 나갈 확률 — pS 학교가 내보내는 학과의 1~3학년 · pD 꿈이 맞는 아이 · pO 그 특기가 o 이상인 아이 (겹치면 하나라도 되면 나간다)
//   풀의 한국 아이만 (일본 · 미국 아이 · 기획사 연습생은 아니다 — 회사가 데뷔 전에 내보내지 않는다. 업계에서 활동하는 10대 · 진짜 사람(내 오디션 후보 등 — 켄고 검수)은 14-4 · 14-10)
//   점수 = w × 특기 + (1 − w) × 재능 평균 + 학교 학생(1~3학년 — 학과와 상관없이, 켄고 검수)은 그 학교 그 과목 선생님 지도 (가르치는 실력 평균 × co — 하위 평균 29 → 1.5 · 상위 55 → 2.8, 그 과목 선생님이 없으면 0) + 그날 운 (nz)
//   ar: 학교 pl에 남기는 대상 · 금상 · 은상의 햇수
const SCH_CE = { a: [13, 18], mn: 3, pS: 0.4, pD: 0.3, pO: 0.05, o: 20, nz: 4, co: 0.05, ar: 20 };
// 그 학교 그 과목 선생님(살아 있는)의 가르치는 실력 평균 (없으면 0). M: 한 번 셈한 것을 담아 둔다
function schCoach(s, sc, k, M) {
  const key = sc.id + '.' + k;
  if (M.has(key)) return M.get(key);
  const v = tcKAvg(s, sc, k, 1) || 0;
  M.set(key, v);
  return v;
}
// 대회 하나 (그 달 — schMonth). 위에서부터 대상 1 · 금상 2 · 은상 3 · 동상 5 · 장려상 10
//   기록: 사람 aw [해 × 100 + 대회 차례 × 10 + 상 (0 대상 ~ 4 장려상)] · s.w.ct { 대회 id: [해, 나간 사람 수, [상 차례로 번호]] } (지난 한 번만 — 그해 두 번 열지 않는다)
//   대회 차례는 한 자리 (10개까지 — 더 늘리면 aw 코드 모양을 바꿀 것)
function schContest(s, i) {
  const C = SCH_CT[i], y = calY(s), ys = schYr(s), E = [], M = new Map(), ct = s.w.ct || (s.w.ct = {});
  if (ct[C.id] && ct[C.id][0] === y) return;
  //   학교마다 ar년이 지난 대상 ~ 은상 줄을 먼저 뺀다 (상을 오래 못 받은 학교에도 남지 않게 — 봇 v303)
  for (const id in s.w.S) { const sc = s.w.S[id]; if (sc.pl && sc.pl.length && sc.pl[0][0] <= y - SCH_CE.ar) sc.pl = sc.pl.filter(e => e[0] > y - SCH_CE.ar); }
  for (const r of s.tp.L.concat(schPCt(s))) { // v446
    const a = y - r.by;
    if (r.m || r.ag || schPpl(s, r.id) || a < SCH_CE.a[0] || a > SCH_CE.a[1] || !r.sk) continue;
    let b = 0, kb = null;
    for (const k of C.k) if (r.sk[k] && r.sk[k][0] > b) { b = r.sk[k][0]; kb = k; }
    if (b < SCH_CE.mn) continue;
    const h = r.hs, g = h ? ys - h[2] + 1 : 0, sc = g >= 1 && g <= 3 ? s.w.S[h[0]] : null, st = !!(sc && C.d.includes(h[1]));
    let q = 1;
    if (st) q *= 1 - SCH_CE.pS - (schPgOn(sc, 'ct') ? RS.ps : 0); // v431: 대회반
    if (C.dr.includes(r.k)) q *= 1 - SCH_CE.pD;
    if (b >= SCH_CE.o) q *= 1 - SCH_CE.pO;
    const ck = r.tc && r.tc.k && r.tc.k[0] === i && r.tc.k[2] === y ? r.tc.k[1] / 10 : null; // v412: 선생님이 한 달 지도한 학교 대표 (stuev.js) — 꼭 나간다
    if ((q >= 1 || !U.chance(1 - q)) && ck == null) continue;
    const tal = r.tal || tpTalR(s, r);
    let tv = 0;
    for (const x of C.t) tv += tal[x] || 0;
    E.push([C.w * b + (1 - C.w) * tv / C.t.length + (sc ? schCoach(s, sc, kb, M) * SCH_CE.co + ttCt(s, sc, h) : 0) + (ck || 0) + U.normal(0, SCH_CE.nz), r]);
  }
  //   v310: 주인공 (학교 대표 · 참가 신청 — meSchCtE)
  const mE = meSchCtE(s, C, M);
  if (mE) E.push(mE);
  E.sort((p, q) => q[0] - p[0]);
  const W = [];
  let j = 0;
  const X = [];
  SCH_PZ.c.forEach((c, pz) => { for (let n = 0; n < c && j < E.length; n++) { const r = E[j++][1]; W.push(r.id); schAward(s, r, y * 100 + i * 10 + pz, ys); if (pz <= 3) X.push([r, pz]); } });
  ct[C.id] = [y, E.length, W];
  for (const r of s.tp.L) if (r.tc && r.tc.k && r.tc.k[0] === i) { delete r.tc.k; tcTidy(r); } // v412
  tcFall(s, 2, E.slice(j).map(e => [e[1]]).filter(e => !e[0].out), C.id + y);
  if (mE) meSchCtRes(s, C, W, E.length);
  //   v304: 가요제 · 댄스 대회의 동상 이상은 기획사가 캐스팅할지 본다 (schCast)
  if (SCH_CS.ct.includes(C.id)) schCastT(s, X, 1);
}
// 상을 받은 사람: 그 사람의 모든 기록(풀 · 진짜 사람 · 세계의 기록)에 aw를 같게 (schHsAll처럼). 재학생이면 그 학교에도 — pc [대상, 금상, 은상, 동상, 장려상] 누적 · pl [[해, 대회, 상, 번호]] 대상 ~ 은상 최근 ar년 (사람의 aw와 이름을 다르게 — 켄고 검수)
//   학교 명성(v305) · 검색 창(v306)이 본다 (캐스팅 v304는 대회가 넘기는 수상자 목록을 본다)
function schAward(s, r, code, ys) {
  const aw = (r.aw || []).concat(code), pz = code % 10, y = Math.floor(code / 100);
  for (const x of [r, s.people[r.id], wOn(s) ? s.w.P[r.id] : null]) if (x) x.aw = aw.slice();
  const h = r.hs, g = h ? ys - h[2] + 1 : 0, sc = g >= 1 && g <= 3 ? s.w.S[h[0]] : null;
  if (!sc) return;
  (sc.pc = sc.pc || [0, 0, 0, 0, 0])[pz]++;
  sc.yp = (sc.yp || 0) + SCH_FM.p.aw[pz];
  if (pz <= 2) (sc.pl = sc.pl || []).push([y, Math.floor(code / 10) % 10, pz, r.id]);
  tcAward(s, sc, r, code); // v409: 그 과목 선생님의 교육 실적
}
// 교내 공연 · 작품 발표 (결과만 — 사용자 "학기마다 1번 + 졸업 공연"): 예고 · 방송고 · 애니고의 학과마다. kind 0 1학기 끝(7월) · 1 2학기 끝(12월) — 1~3학년, 2 졸업 공연 · 졸업 작품(2월) — 3학년
//   기획서 6-3: 실용음악과 · 실용무용과 공연, 연극영화과 연극 · 영상 작품, 모델과 패션쇼, 방송영상고 영상 작품 · 방송음악과 공연, 만화애니메이션고 작품 발표. 상업고 · 외고는 없다
//   점수 = 나온 학생의 학과 특기(학업 말고 가장 잘하는 것) 평균 + 그 학과 선생님 지도 (과목마다 가르치는 실력 평균의 평균 × SCH_CE.co) + 그날 운 (nz)
//   주목받은 학생 = 학과 특기 + 스타성 × st + 운 (snz)이 가장 높은 학생. 세상을 떠난 사람은 빼고 (v446: 만난 사람도)
//   학교 기록 sh { 학과 id: [해, kind, 점수 (소수 한 자리), 주목받은 학생 번호] } — 학과마다 마지막 하나 (검색 창 v306이 본다 — 캐스팅 v304는 공연이 넘기는 주목받은 학생을 본다)
const SCH_SH = { ty: ['mus', 'act', 'brd', 'ani'], nz: 2, st: 0.2, snz: 3 };
function schShow(s, kind) {
  const y = calY(s), ys = schYr(s), G = {}, M = new Map(), X = [];
  let mk = null;
  schEach(s, (r, id) => {
    const h = r.hs, g = ys - h[2] + 1;
    if (g < 1 || g > 3 || (kind === 2 && g !== 3) || r.st === 2 || schPpl(s, id) || !r.sk) return;
    const sc = s.w.S[h[0]], D = SCH_D[h[1]];
    if (!sc || !D || !SCH_SH.ty.includes(sc.ty)) return;
    let b = 0;
    for (const k of D.d.k) if (k !== 'study') b = Math.max(b, schSkV(r, k));
    const key = h[0] + '.' + h[1];
    if (id === s.me) mk = key;
    (G[key] = G[key] || []).push([b, r, id]);
  });
  for (const key in G) {
    const L = G[key], [sid, did] = key.split('.'), sc = s.w.S[sid], K = SCH_D[did].d.k.filter(k => k !== 'study');
    let co = 0;
    for (const k of K) co += schCoach(s, sc, k, M);
    const v = L.reduce((a, x) => a + x[0], 0) / L.length + co / K.length * SCH_CE.co + ttCtD(sc, did, kind) + U.normal(0, SCH_SH.nz);
    let best = null, br = null, bz = -Infinity;
    for (const [b, r, id] of L) { const tal = r.tal || (s.w.P[id] === r ? wTalR(s, r) : tpTalR(s, r)), z = b + (tal.star || 0) * SCH_SH.st + U.normal(0, SCH_SH.snz); if (z > bz) { bz = z; best = id; br = r; } }
    (sc.sh = sc.sh || {})[did] = [y, kind, Math.round(v * 10) / 10, best];
    if (key === mk) { meSchShRes(s, sc, did, kind, best === s.me); if (best === s.me && SCH_CS.d.includes(did)) schMeCs(s, 'sh', 2, sc); } // v446
    //   v304: 실용음악과 · 실용무용과 · 방송음악과에서 주목받은 학생은 기획사가 캐스팅할지 본다 (schCast — 풀 기록만: 아이돌 지망생)
    if (SCH_CS.d.includes(did) && br && br.k && best !== s.me) X.push([br, 'sh']);
  }
  for (const sc of Object.values(s.w.S)) if (sc.sh && schPgOn(sc, 'sh')) sc.yp = (sc.yp || 0) + RS.yp; // v431: 정기 공연
  schCastT(s, X, 2);
}
// ───── v304: 장학금 · 교내 오디션 · 캐스팅 (14-3) ─────
// 사용자 (2026-12-08 — 학교의 '아직 정할 것'을 여쭙자 "그대로"): 성적 장학금 — 학과 석차 상위 5% 학비 전액 · 다음 10% 반액. 형편 장학금 — 형편이 어려운 학생 가운데 재능 있는 5%쯤 전액
//   학비가 없는 특성화고는 같은 학생에게 1년에 100만 원 (실제 돈은 이것뿐 — 다른 사람(풀 아이)은 돈을 셈하지 않는다. 14-4 내 학교생활에서). 학교마다 규모가 다르다 (SCH_SJ)
//   기획서 6-3: 장학금 선정은 결과만 알린다 · 전학은 없다. 5-3: 제휴로 생기는 것 — 교내 오디션 · 재학생 캐스팅 기회 (입사 보장은 아니다)
// 해마다 3월 (반을 나눈 뒤): 2 · 3학년 장학금을 지금까지 시험 백분위 평균(hs[7])으로 다시 정한다 — 학교 · 학년 · 학과마다 줄 세워 schJN 몫 (그 무리 실제 학생 수로. 입학과 같은 규칙: 위 몫 전액 · 다음 몫까지 반액, 반액감 안의 형편 하위 30%는 전액 — 형편 장학금)
//   시험을 한 번도 안 본 무리(처음 채우기 뒤의 첫 3월)는 그대로 둔다. 시험을 안 본 학생은 무리의 맨 뒤. 1학년은 입학 장학금 그대로
//   장학금을 잃어도 학교는 그대로 다닌다 (전학 없음). 세상을 떠난 사람은 빼고 (v446: 만난 사람도). 세계의 기록(업계 10대)은 형편이 없어 중위로 본다 (schWealthT)
function schSchY(s) {
  const y = schYr(s), G = {}, T = {}, mh = me(s) && me(s).hs, j0 = mh ? mh[3] : null;
  if (tpOn(s)) for (const r of s.tp.L) if (r.hs) T[r.id] = r;
  schEach(s, (r, id) => {
    const h = r.hs, g = y - h[2] + 1;
    //   v312: 시험을 한 번도 보지 않은 주인공(예전 저장에서 옮겨 온 학생 — meSchOld)은 옮길 때 받은 장학금을 그대로 (켄고 검수: 같은 달에 맨 뒤로 밀려 끊겼다)
    if (g < 2 || g > 3 || r.st === 2 || schPpl(s, id) || (id === s.me && !r.hs[8])) return;
    const key = h[0] + '.' + g + '.' + h[1];
    (G[key] = G[key] || []).push([h[8] ? h[7] + (r.tc && r.tc.j ? TCE.j : 0) : -1, r, id]); // v412: 선생님의 추천서 (stuev.js)
  });
  for (const key in G) {
    const Lg = G[key], sc = s.w.S[key.split('.')[0]];
    if (!sc || !Lg.some(x => x[0] >= 0)) continue;
    Lg.sort((p, q) => q[0] - p[0]);
    const [nf, nh] = schJN(Lg.length, sc, 1);
    Lg.forEach(([, r, id], i) => {
      const j = pdgSj(r, sc) /* v456 */ || i < nf ? 2 : i < nh ? (schWealthT(id === s.me ? { wp: meWp(s) } : T[id] || (s.w.P[id] && (s.w.P[id].wp != null || r.wp == null) ? s.w.P[id] : r)) === 1 ? 2 : 1) : 0;
      if (r.hs[3] !== j) { r.hs[3] = j; schHsAll(s, id, r.hs, T[id]); }
    });
  }
  for (const r of s.tp.L) if (r.tc && r.tc.j) { delete r.tc.j; tcTidy(r); } // v412
  //   v310: 주인공의 장학금 (바뀌었으면 알리고, 학비가 없는 특성화고는 장학금을 돈으로 — 1학년은 입학 장학금)
  if (mh) meSchSjRes(s, j0);
}
// ───── v361: 교내 연합 오디션 (5월 · 11월 — 예전 4월 한 번) ─────
// 사용자 (2026-12-16 — 기획-v360 ③ · 기획-v361 ③): 5월 · 11월 두 번 (세계도) · 제휴 학교를 한 창에서 · 학교마다 대표나 헤드헌터를 보내 그 사람의 스카우트로 정확도 ·
//   한 사람이 두 곳 이상이면 그 사람 능력을 깎음 · 성별 제한 없앰 · 자동 없음 · 같은 날 차례 없이 (겹치면 학생이 회사 크기 · 평판으로 고름) · 전문 CEO가 맡은 분야와 군 복무 중은 CEO가
//   "8~10명쯤으로 하자" — 보낸 사람이 학교마다 무대에 선 학생 모두를 보고 최종 후보를 골라 온다 (지원 문턱 없음 — 모두 무대에 섰다). 세계 회사도 같은 식
//   무대: 실용음악 예고 1~3학년의 한국 아이돌 지망생 (기획사 밖 · 아직 사람이 아님 · 나이 TP.age.idol). 줄 세우기는 학교 안이 아니라 전국과 견준다 (예전 tpPick za와 같게 — 켄고 검수)
//   성별 제한은 좁은 뜻으로 없앤다 (조언자): '학교 · 회사 · 성별마다 한 해 2명'은 없애고, 세계 회사는 지금처럼 성별마다 빈자리 (tpSeats) 안에서 지목한다. 내 회사는 원래 성별 구분이 없다
//   학생이 고름 (세계 캐스팅의 받아들이는 식 SCH_CS.ac — 세계 · CEO · 내 회사 모두): 한 곳만 고르면 소형은 반만 받아들이고 중 · 대형은 들어간다. 둘 이상이면 크기 · 평판 무게로 한 곳
//   마감 (schAudFin)은 한 번만: 직접 운영하는 내 회사가 있으면 창을 마칠 때까지 세계도 기다린다 (회사의 빈자리가 어느 학교부터 줄어드느냐에 따라 결과가 바뀌지 않게 — 기획서 3-6)
// m: 여는 달 (0부터 — 5월 · 11월. 회차 = 달력 해 × 12 + 달 — s.w.ur 마친 회차. 못 했으면 다음 달까지만 다시) · ar: 학교 au에 남기는 햇수
// fin: 학교마다 최종 후보 수 · mul: 한 사람이 맡은 학교 수마다 스카우트 배수 (1곳 1 · 2곳 0.7 · 3곳 0.6 — v386, 예전 0.8 · 0.65. 14-11에서 다시) · unk: 발휘 스카우트가 이보다 낮으면 성장성 '?'
// w: 겹친 학생이 회사를 고르는 크기 무게 (소형 0.3 = 캐스팅 0.6 × 받아들일 몫 0.5 · 중형 0.8 · 대형 1) × (0.5 + 1.5 × (평판 ÷ 100)²)
const SCH_AU = { m: [4, 10], ar: 20, fin: [8, 10], mul: [1, 1, 0.7, 0.6], unk: 30, w: [0, 0.3, 0.8, 1] };
function schAudR(s) { const m = calM(s), y = calY(s); for (const a of SCH_AU.m) if (m === a || m === a + 1) return y * 12 + a; return null; }
function schAudRN(R) { return `${Math.floor(R / 12)}년 ${R % 12 + 1}월`; }
// 무대에 서는 학생 { 학교 id: [풀 기록] }
function schAudOn(s) {
  const y = calY(s), A = TP.age.idol, O = {};
  for (const r of s.tp.L) {
    if (r.k !== 'idol' || r.ag || r.pw || r.m || !wPick(s, r.id, r, 'tr') || auIn(s, r.id) || y - r.by < A[0] || y - r.by > A[1]) continue;
    const sc = schCur(s, r, 0);
    if (sc && sc.ty === 'mus') (O[sc.id] = O[sc.id] || []).push(r);
  }
  return O;
}
// 전국 기준: 한국 아이돌 지망생 모두의 [실력, 재능, 성장성] 평균 · 표준편차 (npc.js tpView)
function schAudZ(s) {
  const y = calY(s), A = TP.age.idol, V = s.tp.L.filter(r => r.k === 'idol' && !r.ag && !r.m && wPick(s, r.id, r, 'tr') && y - r.by >= A[0] && y - r.by <= A[1]).map(r => tpView(s, r, y));
  const M = [0, 1, 2].map(j => V.reduce((p, v) => p + v[j], 0) / Math.max(1, V.length));
  return { M, D: [0, 1, 2].map(j => Math.sqrt(V.reduce((p, v) => p + (v[j] - M[j]) * (v[j] - M[j]), 0) / Math.max(1, V.length)) || 1) };
}
// 보낸 사람이 발휘하는 스카우트 (원래 레벨 × 맡은 학교 수 배수) — 정확도는 (E ÷ 100)² (회사 헤드헌터 곡선 coHHc와 같은 볼록 곡선)
function schAudE(L, n) { return Math.round(U.clamp((L || 0) * SCH_AU.mul[Math.min(Math.max(1, n || 1), SCH_AU.mul.length - 1)], 0, 100)); }
function schAudA(E) { return Math.pow(U.clamp(E || 0, 0, 100) / 100, 2); }
// 표에서 보는 사람 (사람이 아님): 스카우트와 볼 특기가 모두 100A → 레벨 범위 40 − 39A · 성장성 오차 max(2, 20 − 25A) · 스타성 '보통' 50 ± (30 − 25A) (work.js 그대로 — 다른 직원의 눈을 빌리지 않는다)
function schAudV(id, E) { const a = 100 * schAudA(E), sk = {}; for (const k of ['scout', 'vocal', 'rap', 'dance', 'variety']) sk[k] = { lv: a }; return { id: String(id), sk, E }; }
// 최종 후보: 무대에 선 학생 L을 보낸 사람의 정확도 A로 줄 세워 위에서 n명 [[기록, 점수]] (npc.js tpPick의 마지막 줄 세우기 — 실력 · 재능 · 성장성에 눈만큼 무게 · 잘못 보는 정도)
function schAudTop(s, L, A, Z, n) {
  const y = calY(s), W = TP.w;
  return (L || []).map(r => { const v = tpView(s, r, y), z = j => (v[j] - Z.M[j]) / Z.D[j]; return [r, W.s * z(0) + (W.t + W.te * A) * z(1) + (W.p + W.pe * A) * z(2) + U.normal(0, W.nz)]; }).sort((p, q) => q[1] - p[1]).slice(0, n);
}
function schAudN() { return U.int(SCH_AU.fin[0], SCH_AU.fin[1]); }
// 풀 기록을 표 · CEO 판단에 쓰는 모양으로 (사람으로 만들지 않는다 — 기획서 3-5: 표를 연 순간 세계 회사 후보에서 빠지지 않게)
// 세계 · 풀의 기록을 사람 꼴로 (보는 식이 읽는 칸만). 교내 오디션 · 학교 캐스팅은 음악 기획사 지원자로 (팀 눈으로 보게 co), 검색 카드는 그대로 (search.js srEye — v449)
function recP(s, r) {
  const sk = {};
  for (const k in r.sk) sk[k] = { lv: r.sk[k][0], pot: r.sk[k][1] };
  return { id: r.id, name: r.n, g: r.g, by: r.by, tal: tpTalR(s, r), look: tpLook(r), sk, soul: r.so || 0, alive: r.st !== 2 };
}
function schAudX(s, r) { return Object.assign(recP(s, r), { alive: true, co: { f: 'music', kind: 'idol', role: 'cand' } }); }
// 저절로 보내기 (세계 회사 · CEO — 직접 운영하는 내 회사는 플레이어가 정한다): 정확도 합이 가장 큰 나눔 (사람 셋 · 학교 셋까지라 모두 따져 본다)
//   P: [{ id, lv }] · L: 학교들 → { 학교 id: { id, E } }
//   v386: On (무대에 선 학생 { 학교 id: [...] })을 주면 한 사람에 한 곳 (세계 회사 · CEO) — 스카우트가 높은 사람부터 학생이 많은 학교에, 남는 학교는 그 회차에 안 간다 (결과에 없음)
function schAudBest(P, L, On) {
  const Q = P.filter(Boolean), o = {};
  if (!L.length) return o;
  if (On) { const Ps = Q.slice().sort((a, b) => b.lv - a.lv), Ls = L.slice().sort((a, b) => (On[b.id] || []).length - (On[a.id] || []).length); Ls.forEach((sc, j) => { if (Ps[j]) o[sc.id] = { id: Ps[j].id, E: schAudE(Ps[j].lv, 1) }; }); return o; }
  if (!Q.length) { for (const sc of L) o[sc.id] = { id: '', E: 0 }; return o; }
  let best = null, bv = -1;
  const pick = new Array(L.length).fill(0);
  for (let n = 0; n < Math.pow(Q.length, L.length); n++) {
    let m = n; for (let i = 0; i < L.length; i++) { pick[i] = m % Q.length; m = Math.floor(m / Q.length); }
    const c = {}; for (const i of pick) c[i] = (c[i] || 0) + 1;
    let v = 0; for (const i of pick) v += schAudA(schAudE(Q[i].lv, c[i]));
    if (v > bv + 1e-9) { bv = v; best = pick.slice(); }
  }
  const c = {}; for (const i of best) c[i] = (c[i] || 0) + 1;
  L.forEach((sc, j) => { const x = Q[best[j]]; o[sc.id] = { id: x.id, E: schAudE(x.lv, c[best[j]]) }; });
  return o;
}
// 세계 회사가 보낼 수 있는 사람 (대표 · 캐스팅 디렉터 — 살아 있는 사람만)
function schAudWP(s, k) {
  const c = s.w.C && s.w.C[k];
  if (!c) return [];
  return [c.ceo, c.hh].filter((id, i, L) => id && L.indexOf(id) === i && (typeof wcoAlive !== 'function' || wcoAlive(s, id))).map(id => ({ id, lv: wcoLv(s, id, 'scout') }));
}
// 내 회사가 보낼 수 있는 사람: 대표 (플레이어 — 전문 CEO가 맡았으면 CEO)와 그 분야 캐스팅 디렉터 모두 (v362에서 여러 명 — 지금도 여러 명이어도 되게)
function schAudMP(s, M) {
  const C = coCeo(M.t, M.f), x = C ? ceoP(s, C) : me(s), o = [];
  if (x) o.push({ id: x.id, n: `${x.name}(${C ? 'CEO' : '대표'})`, lv: lv(x, 'scout') });
  for (const h of coStaff(s, 'cast', M.f)) if (!x || h.id !== x.id) o.push({ id: h.id, n: `${h.name}(${CO_JOBS.cast})`, lv: lv(h, 'scout') });
  return o;
}
// 이번 회차 영입 전 빈자리 (null: 참가하지 않는 열쇠). 내 회사 (세운 회사 · 맡은 회사)는 연습생 자리 coTrFree · 세계 회사는 성별마다 빈자리 가운데 큰 쪽
function schAudFree(s, k, H) {
  const M = typeof schPaMeOf === 'function' ? schPaMeOf(s, k) : null;
  if (M) return M.f === 'music' ? Math.max(0, coTrFree(s, M.t, M.f)) : null;
  if (!String(k).startsWith('ag:')) return null;
  const a = AG[k.slice(3)];
  if (!a || a.off || a.kind !== 'music' || a.mkt !== 'kr' || tpMine(s, a)) return null;
  return Math.max(0, ...['여', '남'].map(g => tpSeats(s, a) - (H[a.id + '.' + g] || 0)));
}
// 교내 연합 오디션이 열리는 학교: 제휴한 한국 음악 기획사 (세계 — schPaAud) 또는 내가 세운 음악 기획사 ('me:')가 있는 실용음악 예고 (기업 오디션 나이 몫 — npc.js tpAgeW. Codex 검수)
function schAudHas(sc) { return !!sc && sc.ty === 'mus' && (schPaAud(sc) || (sc.pa || []).some(k => String(k).startsWith('me:'))); }
// 그 회사와 제휴한 실용음악 예고 (명성 높은 차례)
function schAudSch(s, k) { return Object.values(s.w.S).filter(sc => sc.ty === 'mus' && (sc.pa || []).includes(k)).sort((a, b) => b.fm - a.fm); }
// 그 학교에 함께 온 다른 제휴 회사 이름
function schAudWith(s, sc, k) { return (sc.pa || []).filter(x => x !== k).map(x => schPaCoN(s, x)).filter(Boolean); }
// 직접 고르는 내 회사 열쇠 (창을 띄울 곳): 음악 분야 · 전문 CEO 없음 · 군 복무 중 아님 · 빈자리 · 무대에 선 학생이 있는 제휴 학교
function schAudDirK(s, On) {
  if (s.army || typeof schPaMe !== 'function') return [];
  return schPaMe(s).filter(M => M.f === 'music' && schPaDirK(M) && coTrFree(s, M.t, M.f) > 0 && schAudSch(s, M.k).some(sc => (On[sc.id] || []).length)).map(M => M.k);
}
// 회차 시작 (schMonth): 직접 고를 내 회사가 없으면 바로 마감, 있으면 창부터 (마감은 창을 다 마친 뒤 — schAudNext)
function schAudGo(s, R) {
  if (s.w.ur === R) return; // 마친 회차는 다시 열지 않는다
  if (!tpOn(s)) { s.w.ur = R; return; }
  if (s.w.ua && s.w.ua.r === R) return;
  if (s.w.ua) schAudFin(s);
  const D = schAudDirK(s, schAudOn(s));
  if (!D.length) { schAudFin(s, R); return; }
  s.w.ua = { r: R, q: D, p: {} };
  queueEv(s, 'sch_aud_send', 0, { r: R, k: D[0] }, true);
}
// 안전망 (schMonth — 다음 달): 창이 버려졌거나 회차 달이 지났으면 모은 것으로 마감한다 (늦게 뜬 창은 ua가 없어 아무것도 하지 않는다)
function schAudSafe(s) {
  const ua = s.w.ua;
  if (ua && (ua.r !== schAudR(s) || (!hasQ(s, 'sch_aud_send') && !hasQ(s, 'sch_aud_pick')))) schAudFin(s);
}
// 내 회사 하나를 마쳤다 (p: { s 보낸 사람, f 후보, pick 고른 학생 } · null 참가 안 함): 다음 회사가 있으면 그 창, 없으면 마감
function schAudNext(s, k, p, R) {
  const ua = s.w.ua;
  if (!ua || (R != null && ua.r !== R)) return;
  if (p !== undefined) ua.p[k] = p;
  const n = ua.q.find(x => !(x in ua.p));
  if (n) { queueEv(s, 'sch_aud_send', 0, { r: ua.r, k: n }, true); return; }
  schAudFin(s);
}
// 마감 (한 번만): 마친 회차를 영입 전에 적는다 (도중 오류로 다시 돌면 두 번 영입하지 않게 — 조언자)
function schAudFin(s, R0) {
  const ua = s.w.ua, R = ua ? ua.r : R0;
  delete s.w.ua;
  if (R == null || s.w.ur === R) return;
  s.w.ur = R;
  //   세계 번호 · 회차로 정한 난수 (언제 눌러도 같은 지목이면 결과가 같다 — Codex 검수). 오류가 나도 창 흐름은 이어 간다
  let out = {};
  try { out = npcSeeded(s.w.id + ':sau:' + R, () => schAudRun(s, R, ua ? ua.p : {})) || {}; } catch (e) { console.warn('[학교] 교내 오디션 판정을 건너뛴다', e); }
  for (const k in out) if (out[k].length) queueEv(s, 'sch_aud_res', 0, { r: R, k, L: out[k] }, true);
}
// 회차 판정: 모든 회사가 같은 무대를 보고 지목 → 학생이 한 곳을 고름 → 들어감. P: 직접 운영하는 내 회사가 고른 것 { 열쇠: { s, f: { 학생 id: 학교 id }, pick } }
//   돌려주는 것: 직접 고른 내 회사의 결과 { 열쇠: [{ n 이름, sc 학교, o 'in' · 'no' · 고른 회사 이름, lv 들어온 사람의 특기 }] }
function schAudRun(s, R, P) {
  const y = calY(s), On = schAudOn(s), Z = schAudZ(s), H = schAgHave(s), pick = {}, out = {}, C = {};
  //   학교마다 ar년이 지난 au 줄을 뺀다 (참가 회사가 없어도)
  for (const id in s.w.S) { const sc = s.w.S[id]; if (sc.au && sc.au.length && sc.au[0][0] <= y - SCH_AU.ar) sc.au = sc.au.filter(e => e[0] > y - SCH_AU.ar); }
  for (const id in s.w.S) {
    const sc = s.w.S[id];
    if (sc.ty !== 'mus') continue;
    for (const k of sc.pa || []) {
      const fr = schAudFree(s, k, H);
      if (fr == null) continue;
      //   제휴 성과 (schPaRun '성과 없음'): 이번 회차 영입 전에 자리가 있으면 그해 한 번 센다 (회차가 둘이라도 — [4] 마지막으로 센 해 · 내 회사 열쇠도 세계와 같게)
      const p = sc.pm && sc.pm[k];
      if (p && fr > 0 && p[4] !== y) { p[3] = (p[3] || 0) + 1; p[4] = y; }
      if (fr > 0 && (On[id] || []).length) (C[k] = C[k] || []).push(sc);
    }
  }
  const add = (r, k, sc) => (pick[r.id] = pick[r.id] || { r, L: [] }).L.push([k, sc]);
  for (const k in C) {
    const L = C[k].sort((a, b) => b.fm - a.fm), M = schPaMeOf(s, k);
    if (!M) { for (const [r, sc] of schAudAg(s, k, L, On, Z, H)) add(r, k, sc); continue; }
    if (schPaDirK(M)) {
      //   직접 운영: 플레이어가 고른 학생만 (마감 때 다시 확인 — 그사이 풀을 떠났거나 사람이 됐으면 뺀다 · 자리만큼만. 조언자)
      const p = P && P[k];
      if (!p || s.army) continue;
      out[k] = [];
      const ids = new Set(p.pick || []), ok = s.tp.L.filter(r => ids.has(r.id) && !r.ag && wPick(s, r.id, r, 'tr') && p.f && p.f[r.id] && s.w.S[p.f[r.id]]);
      for (const r of ok.slice(0, Math.max(0, coTrFree(s, M.t, M.f)))) add(r, k, s.w.S[p.f[r.id]]);
      continue;
    }
    for (const [r, sc] of schAudCeo(s, M, L, On, Z)) add(r, k, sc);
  }
  //   학생이 고른다 (차례 없이 — 학생마다)
  const W = {}, wt = k => k in W ? W[k] : (W[k] = schAudW(s, k)), nm = k => schPaCoN(s, k) || '다른 회사', took = {};
  for (const id of U.shuffle(Object.keys(pick))) {
    const { r, L } = pick[id];
    if (r.ag || r.pw || !wPick(s, r.id, r, 'tr') || auIn(s, r.id)) continue;
    let w = null;
    if (L.length === 1) { if (wt(L[0][0]).t > 1 || U.chance(SCH_CS.ac)) w = L[0]; }
    else w = U.wpick(L, z => wt(z[0]).w);
    let o = 'no', lvT = '';
    if (w && kidAskCo(s, r, w[0], schPaMeOf(s, w[0]), H, w[1], 0)) w = null; // v471: 자녀의 첫 계약은 동의부터 (kid.js)
    if (w) {
      const [k, sc] = w, M = schPaMeOf(s, k);
      if (M) { const x = (schPaDirK(M) ? coTrFree(s, M.t, M.f) : kidTrFree(s, M)) > 0 ? schAudTake(s, M, r, sc) : null; if (x) { o = 'in'; lvT = coSkillsOf(x).map(q => `${SKILLS[q].n} ${lvi(x, q)}`).join(' · '); (took[k] = took[k] || []).push(x.name); } else w = null; }
      else { const a = AG[k.slice(3)]; if (a) schJoin(s, r, a, 0, sc, H); else w = null; }
    }
    for (const [k, sc] of L) if (out[k]) out[k].push({ n: r.n, sc: sc.n, o: !w ? 'no' : w[0] === k ? o : nm(w[0]), lv: w && w[0] === k ? lvT : '' });
  }
  //   v412: 무대에 섰는데 아무도 부르지 않은 학생 (슬럼프 — stuev.js)
  { const LS = [], on = new Set(); for (const k in C) for (const sc of C[k]) if (!on.has(sc.id)) { on.add(sc.id); for (const r of On[sc.id] || []) if (!pick[r.id]) LS.push([r]); } tcFall(s, 3, LS, 'u' + R); }
  //   CEO가 맡은 분야 · 맡은 회사의 CEO 몫은 기록에 한 줄 (직접 고른 회사는 결과 창)
  for (const k in took) if (!out[k]) { const M = schPaMeOf(s, k), C0 = M && coCeo(M.t, M.f), cx = C0 && ceoP(s, C0), n = M ? coFName(M.t, M.f) : ''; if (n) addLog(s, `「${n}」${jo(n, '이가')} ${schAudRN(R)} 교내 연합 오디션에서 ${josa(took[k].join(', '), '과와')} 연습생 계약을 했다${cx ? ` (CEO ${cx.name})` : ''}.`, 'career'); }
  return out;
}
// 겹친 학생이 회사를 고르는 무게 · 크기 (세계 · 내 회사 같은 식 — 제휴 줄 schPaV의 크기 · 평판)
function schAudW(s, k) {
  const V = typeof schPaV === 'function' ? schPaV(s, k) : null, sl = V ? V.sl : wcoSlot(k), t = U.clamp(sl ? sl.t || 1 : 1, 1, 3), r = U.clamp(V ? V.c.r || 0 : 0, 0, 100);
  return { t, w: SCH_AU.w[t] * (0.5 + 1.5 * Math.pow(r / 100, 2)) };
}
// 세계 회사의 지목: 보낸 사람이 학교마다 골라 온 최종 후보를 점수 차례로, 성별마다 빈자리만큼 [[기록, 학교]]
function schAudAg(s, k, L, On, Z, H) {
  const a = AG[k.slice(3)], B = schAudBest(schAudWP(s, k), L, On), F = new Map(), o = [];
  for (const sc of L) { if (!B[sc.id]) continue; for (const [r, v] of schAudTop(s, On[sc.id], schAudA(B[sc.id].E), Z, schAudN())) if (!F.has(r) || F.get(r)[1] < v) F.set(r, [sc, v]); } // v386: 보낸 사람이 없는 학교는 안 간다
  for (const g of ['여', '남']) {
    let need = tpSeats(s, a) - (H[a.id + '.' + g] || 0);
    for (const [r, [sc]] of [...F].filter(([r]) => r.g === g).sort((p, q) => q[1][1] - p[1][1])) { if (need-- <= 0) break; o.push([r, sc]); }
  }
  return o;
}
// 전문 CEO (군 복무 중 대신 맡은 직원도)의 지목: CEO · 헤드헌터를 저절로 보내고, 일반 오디션 CEO와 같은 식 (company.js ceoChoose 'co_aud' — 꼼꼼하면 보이는 점수가 문턱을 넘는 사람 · 아니면 외모 차례, 세 명까지)
function schAudCeo(s, M, L, On, Z) {
  const { t, f } = M, C = coCeo(t, f), room = Math.min(3, coTrFree(s, t, f)), B = schAudBest(schAudMP(s, M), L, On), F = [];
  if (room <= 0) return [];
  for (const sc of L) { const b = B[sc.id]; if (!b) continue; const V = schAudV(b.id || 'sa', b.E); for (const [r] of schAudTop(s, On[sc.id], schAudA(b.E), Z, schAudN())) if (!F.some(z => z[0] === r)) F.push([r, sc, V]); }
  if (!F.length) return [];
  let Q;
  if (C && U.chance(ceoEye(s, C))) {
    const months = s.t - (t.f[f].since || 0), bar = Math.max(45, 62 - months / 3), n0 = coTrainees(s, 'idol').length;
    const X = F.map(([r, sc, V]) => [r, sc, ceoVis(s, schAudX(s, r), false, V)]).sort((a, b) => b[2] - a[2]);
    Q = X.filter(z => z[2] >= bar).slice(0, room);
    if (!Q.length && n0 < 4 && months >= 12) Q = [X[0]];
  } else Q = F.map(([r, sc]) => [r, sc, ceoLooks(schAudX(s, r))]).sort((a, b) => b[2] - a[2]).slice(0, room);
  return Q.map(([r, sc]) => [r, sc]);
}
// 내 회사로 들어온다 (일반 오디션 co_aud와 같은 차례 — 이 학생만 사람이 된다): 학교 영입 기록 (길 0) → 풀을 떠남 → 연습생 · 연습실
//   v434: 재학생 캐스팅도 (how 길 · w 글)
function schAudTake(s, M, r, sc, how = 0, w = '교내 오디션') {
  const { t, f } = M, x = tpPerson(s, r, t, `${sc.n} ${w}`);
  if (typeof schMeIn === 'function') schMeIn(s, t, f, [x.id], how);
  tpTake(s, [x.id]); if (kidOwn(x)) x.kok = 1; // v471
  x.job = '연습생'; x.co.role = 'tr'; x.co.since = s.t; delete x.co.re;
  t.tr.push(x.id); coSeatAuto(s, t, x);
  return x;
}
// 기획사 · 성별마다 지금 연습생 수 { '회사 id.성별': 수 } (풀 — tpAgTake가 세는 것과 같게)
function schAgHave(s) { const R = {}; for (const r of s.tp.L) if (r.ag) { const k = r.ag + '.' + r.g; R[k] = (R[k] || 0) + 1; } for (const x of people(s, q => q.kq && q.kq[0].startsWith('ag:'))) { const k = x.kq[0].slice(3) + '.' + x.g; R[k] = (R[k] || 0) + 1; } return R; } // v471: 동의를 기다리는 자녀의 자리도
// 연습생으로 들어간다 (tpAgTake와 같게 r.ag · r.am). 재학생이면 학교 au에 [해, 길, 회사 id, 번호, 그때 회사 이름] (오래된 줄은 해마다 schAud가 뺀다). R: schAgHave (센 수를 함께 고친다)
function schJoin(s, r, a, how, sc, R) {
  r.ag = a.id; r.am = s.t;
  if (R) { const k = a.id + '.' + r.g; R[k] = (R[k] || 0) + 1; }
  if (sc) (sc.au = sc.au || []).push([calY(s), how, a.id, r.id, a.n]);
  schAgPt(s, r);
}
// 기획사 오디션(npc.js tpAgTake · 데뷔조를 채우는 tpAgTrs — 학교 방문 오디션도 이것)으로 연습생이 된 재학생도 학교 au에 (길 4 — 켄고 검수: 새 연습생의 60%가 이 길인데 학교 기록에 남지 않았다)
function schAgIn(s, r, a) { const sc = schCur(s, r, 0); if (sc) (sc.au = sc.au || []).push([calY(s), 4, a.id, r.id, a.n]); schAgPt(s, r); }
// 그 사람이 다니는 학교 (1~3학년 — x: 졸업한 뒤 몇 해까지 더). 없으면 null
function schCur(s, r, x) { const h = r && r.hs; if (!h || !schOn(s)) return null; const g = schYr(s) - h[2] + 1; return g >= 1 && g <= 3 + x ? s.w.S[h[0]] || null : null; }
// 캐스팅 (기획서 6-3 '실기 성적이나 공연을 보고 하는 캐스팅'): 가요제 · 댄스 대회 동상 이상 (schContest) · 교내 공연에서 주목받은 학생 (schShow) · 시험 학과 1등 (schExam — 실용음악과 · 실용무용과 · 방송음악과) 가운데
//   회사 밖 한국 아이돌 지망생 (나이 TP.age.idol 안 — 진짜 사람 · 기획사 연습생은 아니다)에게, 빈 자리가 있는 한국 음악 기획사가 큰 회사부터 (같은 크기는 섞어서) 연락할지 정한다
//   몫 = p[상] · sh 주목 · ex 1등 × t[회사 크기] (재학생이 그 학교 제휴 회사면 × pa — 1을 넘지 않게). 아이는 큰 · 중간 회사 제안은 받고 작은 회사 제안은 ac만큼 받는다 (더 큰 곳을 기다린다). 처음 받은 곳에 들어간다
//   L: [[풀 기록, 까닭 (0~3 대상 ~ 동상 · 'sh' · 'ex')]] · how: 학교 au의 길 (1 대회 · 2 공연 · 3 시험)
//   배우 · 모델 · 영상 · 애니 쪽 캐스팅은 14-5 (그 업계가 사람으로 움직일 때). 댄서 · 작곡 · 밴드 · 버츄얼 지망 아이는 아직 캐스팅하지 않는다 (업계 기획사 연습생 자리는 아이돌뿐 — 14-5)
//   ct: 캐스팅을 보는 대회 · d: 공연 · 시험 1등을 보는 학과
const SCH_CS = { p: [0.6, 0.45, 0.3, 0.2], sh: 0.15, ex: 0.1, t: [0, 0.6, 0.8, 1], pa: 2, ac: 0.5, ct: ['sg', 'dc'], d: ['pm', 'pd', 'bm'] };
//   v434: 판정은 schpa.js (schCastT · schCastGo · schCastRun — 플레이어 회사도)
// ───── v305: 졸업 · 진로 · 학교 명성 (14-3) ─────
// 기획서 6-3: 졸업 수석 · 졸업 공연 (v303). 7장 진로: NPC가 스스로 정한다 — 모두가 연예계로 가지는 않고, 재능이 있어도 다른 길을 가거나 실패할 수 있다
//   15장 학교 명성: 재학생 대회 수상 · 재학생 업계 진출 · 재학생 · 졸업생 데뷔 · 유명인 · 흥행 · 시상식이 올리고 (보통 졸업생은 영향 없음), 큰 논란 · 운영 문제가 떨어뜨린다 (14-9 · 14-10)
//   학교마다 저절로 쌓이는 기록: 누적 졸업생 · 데뷔 인원 · 유명인 · 주요 수상 · 주요 재학생과 졸업생 (검색 창 v306 — 누적 졸업생은 gn (이 세계의 첫 졸업 s.w.g0부터), 데뷔 인원은 그때그때 세계의 기록 hs로 센다)
// 졸업 (2월 졸업 공연 뒤 — 못 했으면 3월에 한 번 더, s.w.gy): 입학한 해가 그해 − 3인 사람 (그 학년도 3학년)이 졸업한다. 3월부터는 4학년 = 졸업생
//   학교마다 누적 졸업생 gn · 졸업 기록 gd [[해, 졸업생 수, 졸업 수석 번호 (없으면 null)]] (최근 ar년 — 해마다 모든 학교에서 지난 줄을 뺀다)
//   졸업 수석: 지금까지 시험 백분위 평균(hs[7] — 학과 크기와 상관없게 고친 값 schTopV)이 가장 높은 졸업생 (시험을 본 사람 가운데 — 진짜 사람은 빼고, 시험처럼). 그 사람 hs[10] = 1
//   진로 hs[9] (SCH_CRC 차례 + 1): 풀 기록은 schCareer, 세계의 기록은 지금 업계에서 활동 중(tm)이면 'ind', 아니면 대학 · 일반 취업 (schCrUW — 꿈을 접은 사람 · 데뷔했다가 은퇴한 10대, 켄고 검수)
//     진짜 사람은 졸업생 수에만 세고 진로는 적지 않는다 (14-10). 연습생 · 가수 지망생으로 졸업한 사람이 나중에 꿈을 접고 풀을 떠나면 대학 · 일반 취업으로 다시 (schCrLeave — npc.js tpLeave)
//     알고 둔 것 (켄고 검수): 풀에 있으면서 진짜 사람이기도 한 오디션 후보가 졸업 뒤 뽑히지 않아 진짜 사람 기록이 지워지면 (company.js coClean) 그 사람은 진로가 없다 (드묾 — 14-10)
//     알고 둔 것 (켄고 다시 검수): 가수 지망 졸업생이 내 오디션 후보(진짜 사람)인 채로 풀을 떠나면 진로가 '가수 지망'으로 남고 (coClean — schCrLeave를 거치지 않음),
//       연습생 졸업생이 그 회사 트레이너가 되면 '연습생'으로 남는다 (둘 다 드묾 — 14-5 · 14-10에서 진로를 업계와 함께 다시 본다)
//   켄고 검수: 도중에 멈췄다 3월에 다시 하면 그해 gd 줄이 있는 학교(마친 학교)는 건너뛰고, 이미 정한 진로는 그대로 둔다 (gn · gd를 두 번 적지 않고 진로를 다시 굴리지 않게)
//   일반고 아이(hs가 없다)의 진로는 적지 않는다 — 업계에 들어가는 길은 14-5에서 모두에게
//   hs를 늘릴 때 반 · 시험 칸(4~8)이 없으면 null로 채운다 (처음 채운 학생은 시험 전에 졸업한다)
const SCH_GR = { ar: 20 };
function schGrad(s) {
  const y = calY(s), G = {}, T = {};
  if (s.w.g0 == null) s.w.g0 = y;
  if (tpOn(s)) for (const r of s.tp.L) if (r.hs) T[r.id] = r;
  schEach(s, (r, id) => { if (r.hs[2] === y - 3 && r.st !== 2) (G[r.hs[0]] = G[r.hs[0]] || []).push([r, id]); });
  const C = schCrPct(s, G);
  for (const sid in s.w.S) {
    const sc = s.w.S[sid], Lg = G[sid] || [];
    if (sc.gd) sc.gd = sc.gd.filter(e => e[0] > y - SCH_GR.ar);
    if (!Lg.length || (sc.gd || []).some(e => e[0] === y)) continue;
    let v = null;
    //   v310: 주인공도 졸업 수석 후보 · 진로 (meSchCr — 졸업할 때 하고 있는 일)
    for (const [r, id] of Lg) if (!schPpl(s, id) && r.hs[8] && (!v || schTopB(r.hs, v[0].hs))) v = [r, id];
    for (const [r, id] of Lg) {
      if (schPpl(s, id)) continue;
      const h = r.hs;
      for (let i = 4; i < 9; i++) if (h[i] === undefined) h[i] = null;
      if (h[9] == null) h[9] = schCrN(id === s.me ? meSchCr(s) : schCrWho(s, r, id, T, C)); // v446 (schpa.js)
      if (v && v[1] === id) h[10] = 1;
      schHsAll(s, id, h, T[id]);
      if (r.tc) { delete r.tc.c; delete r.tc.j; delete r.tc.k; tcTidy(r); } // v412: 진로 상담은 여기까지
      if (id === s.me) meSchGrRes(s, sc, h);
    }
    sc.gn = (sc.gn || 0) + Lg.length;
    (sc.gd = sc.gd || []).push([y, Lg.length, v ? v[1] : null, Lg.filter(([r]) => schGoInd(r.hs)).length]); // v435: 넷째 칸 — 업계로 간 졸업생 (schev.js)
  }
}
// 졸업 수석을 견주는 값 (켄고 검수): hs[7]은 학과 안 (n − i − 0.5)/n의 평균이라 작은 학과의 1등이 큰 학과 6~7등과 같았다 — 학과 크기 n(hs[6])과 상관없게 (n − 1 − i)/(n − 1)로 고친 천분율
//   같으면 시험을 더 많이 본 사람 · 고치기 전 값이 큰 사람 (큰 학과의 1등)
//   켄고 다시 검수: 아주 작은 무리(마지막 시험 때 n명)는 가운데(500) 쪽으로 당긴다 — n − 1이 4보다 작으면 (n − 1)/4만큼만 (혼자 남은 학생이 늘 만점이 되거나 2~3명 무리의 1등이 큰 학과 1등을 이기지 않게). 값은 0~1000
function schTopV(h) { const n = h[6] || 1, v = n > 1 ? U.clamp((h[7] / 1000 * n - 0.5) / (n - 1), 0, 1) : 0.5, c = Math.min(1, (n - 1) / 4); return Math.round((0.5 + (v - 0.5) * c) * 1000); }
function schTopB(a, b) { const x = schTopV(a), z = schTopV(b); return x !== z ? x > z : a[8] !== b[8] ? a[8] > b[8] : a[7] > b[7]; }
// 진로 (졸업할 때 — 풀 기록): 기획사 연습생 'tr' (데뷔 준비) · 가수 지망생 'asp' (오디션 · 연습을 이어 간다 — 지금처럼 풀에서)
//   다른 꿈은 업계 직업 지망 (꿈의 직업 — schCrJob) 몫 ind[0] + ind[1] × 같은 꿈 졸업생 가운데 그 꿈 특기 차례 (0 아래 ~ 1 위 — 위일수록, 재능이 있어도 다른 길을 가는 아이가 늘 있게)
//   업계에 가지 않으면 대학 'uni' 몫 = uni[0] + uni[1] × (형편 백분위 − 0.5) + uni[2] × (시험 백분위 평균 − 0.5) (ur 안), 아니면 일반 취업 'work'. '그 밖'은 대학 · 일반 취업만
//   지금은 기록만 — 업계 직업은 그 업계가 사람으로 움직이는 14-5에서 이 기록을 보고 시작한다 (풀을 떠나는 나이 · 데뷔 · 오디션은 그대로). 대학은 대학이 생길 때
//   SCH_CRC: 진로 코드 (게임의 직업 이름 — 'biz'는 사업, 'player'는 연주가). hs[9]에 적는 것은 이 차례 + 1이다 — 차례를 바꾸지 말고 뒤에 더할 것 (켄고 다시 검수)
const SCH_CR = { ind: [0.15, 0.65], uni: [0.45, 0.4, 0.3], ur: [0.1, 0.9] };
const SCH_CRC = ['tr', 'asp', 'ind', 'uni', 'work', 'actor', 'model', 'dancer', 'composer', 'player', 'variety', 'director', 'editor', 'voice', 'webtoon', 'animator', 'illust', 'marketer', 'biz', 'translator', 'sign'];
// hs[9]에는 숫자로 (SCH_CRC 차례 + 1 — 켄고 검수: 글자로 적으면 졸업생마다 6~12바이트가 세계 · 보관함에 200년 남는다). 읽을 때는 schCrOf
function schCrN(c) { return SCH_CRC.indexOf(c) + 1 || null; }
function schCrOf(h) { return h && h[9] ? SCH_CRC[h[9] - 1] || '' : ''; }
// 꿈을 접고 풀을 떠나는 사람 (npc.js tpLeave — r 풀 기록, x 새 세계의 기록): 연습생 · 가수 지망생으로 졸업했으면 대학 · 일반 취업으로 다시
//   켄고 검수: 오디션을 이어 가던 졸업생이 20살에 풀을 떠나도 '가수 지망'으로 남았다 (기획서 7장 — 연습생이 아닌 학생은 대학 · 일반 취업)
function schCrLeave(r, x) { const c = schCrOf(x.hs); if (c === 'tr' || c === 'asp') x.hs[9] = schCrN(schCrUW(r)); }
function schCareer(s, r, C) {
  if (r.ag) return 'tr';
  if (!TP_OD[r.k]) return 'asp';
  const c = r.tc && r.tc.c, q = c === 1 ? TCE.cr[0] : c >= 2 ? -TCE.cr[2] : 0; // v412: 선생님과 정한 진로 (stuev.js)
  if (r.k !== 'etc' && C[r.id] != null && U.chance(SCH_CR.ind[0] + SCH_CR.ind[1] * C[r.id] + q + (r.hs && s.w.S[r.hs[0]] && schPgOn(s.w.S[r.hs[0]], 'in') ? RS.in[2] : 0) /* v431 */)) return schCrJob(s, r);
  return schCrUW(r);
}
// 대학 · 일반 취업 (형편 백분위 wp — 없으면 가운데, 시험 백분위 평균 — 시험을 안 봤으면 가운데)
function schCrUW(r) {
  const h = r.hs, ex = h[8] ? h[7] / 1000 : 0.5, wp = r.wp != null ? r.wp / 100 : 0.5, c = r.tc && r.tc.c, q = c === 2 ? TCE.cr[1] : c === 3 ? -TCE.cr[1] : 0;
  return U.chance(U.clamp(SCH_CR.uni[0] + SCH_CR.uni[1] * (wp - 0.5) + SCH_CR.uni[2] * (ex - 0.5) + q, SCH_CR.ur[0], SCH_CR.ur[1])) ? 'uni' : 'work';
}
// 같은 꿈 풀 졸업생 가운데 그 꿈 실력 차례 { 번호: 0 아래 ~ 1 위 } ('그 밖' · 가수 지망생 · 연습생은 빼고)
function schCrPct(s, G) {
  const D = {}, o = {};
  for (const sid in G) for (const [r, id] of G[sid]) if (!schPpl(s, id) && TP_OD[r.k] && r.k !== 'etc' && !r.ag) (D[r.k] = D[r.k] || []).push([schCrLv(s, r), id]);
  for (const k in D) { const Lk = D[k].sort((p, q) => p[0] - q[0]); Lk.forEach(([, id], i) => { o[id] = Lk.length > 1 ? i / (Lk.length - 1) : 0.5; }); }
  return o;
}
// 그 꿈의 실력: 그 꿈 특기 가운데 가장 잘하는 것 (tpOdSk와 같은 갈래). 모델은 연기 0.3 · 외모와 운동신경 평균 0.7 (모델 선발대회 · 모델과 입시처럼)
const SCH_CRK = { act: ['acting', 'variety', 'direct'], mdl: ['acting'], dnc: ['dance'], cmp: ['compose', 'piano', 'guitar', 'keyboard', 'drum', 'bass'], brd: ['variety', 'direct', 'edit', 'acting'], drw: ['art', 'script', 'direct'], bsn: ['biz', 'pers'], lng: ['en', 'jp'] };
function schCrLv(s, r) {
  let b = 0;
  for (const k of SCH_CRK[r.k] || []) if (r.sk && r.sk[k]) b = Math.max(b, r.sk[k][0]);
  if (r.k !== 'mdl') return b;
  const tal = tpTalR(s, r);
  return b * 0.3 + (tal.looks + tal.athletic) / 2 * 0.7;
}
// 꿈마다 업계 직업 (기획서 7장 — 게임의 직업 이름): 배우 actor (예능 · 연출이 연기보다 나으면 예능인 variety · 연출 director — 켄고 검수: 연극영화과 진로) · 모델 model (연기가 30을 넘으면 가끔 배우) · 댄서 dancer · 작곡 composer / 연주가 player (악기가 작곡보다 나으면)
//   방송은 가장 잘하는 것으로 예능 variety · 연출 director · 영상 편집 editor · 연기 voice (성우), 그림은 작문이 되면 webtoon · 연출이 되면 animator · 아니면 illust,
//   사업은 마케터 marketer · 사업 biz (나중에 회사 경영) 반반 (v385~v394 졸업생 가운데는 섭외 매니저 sign도 있다), 외국어는 번역가 translator
const SCH_CRJ = { brd: { variety: 'variety', direct: 'director', edit: 'editor', acting: 'voice' }, cmp: ['piano', 'guitar', 'keyboard', 'drum', 'bass'] };
function schCrJob(s, r) {
  const sk = r.sk || {}, lv = k => sk[k] ? sk[k][0] : 0;
  if (r.k === 'act') { const b = ['variety', 'direct'].reduce((p, k) => lv(k) > lv(p) ? k : p, 'acting'); return b === 'variety' ? 'variety' : b === 'direct' ? 'director' : 'actor'; }
  if (r.k === 'mdl') return lv('acting') >= 30 && U.chance(0.2) ? 'actor' : 'model';
  if (r.k === 'dnc') return 'dancer';
  if (r.k === 'cmp') return lv('compose') >= Math.max(...SCH_CRJ.cmp.map(lv)) ? 'composer' : 'player';
  if (r.k === 'brd') { let b = 'edit'; for (const k in SCH_CRJ.brd) if (lv(k) > lv(b)) b = k; return SCH_CRJ.brd[b]; }
  if (r.k === 'drw') return lv('script') >= 10 ? 'webtoon' : lv('direct') >= 10 ? 'animator' : 'illust';
  if (r.k === 'bsn') return U.chance(0.5) ? 'marketer' : 'biz';
  if (r.k === 'lng') return 'translator';
  return 'work';
}
// 학교 명성 (해마다 졸업 뒤 — schFmY): 한 해 실적 yp를 학생 자리 수(학년마다 뽑는 인원 sz × 3)로 나눠 지난 해들과 섞고 (fa ← fa × (1 − a) + 올해 × a — 처음은 올해 그대로),
//   같은 종류 학교끼리 fa 차례대로 (같으면 지금 명성 차례) 목표 명성 (처음 24곳의 명성 SCH0를 큰 차례로)을 주어 해마다 그 쪽으로 k만큼 간다 — 같은 종류의 명성 모양은 그대로, 학교가 자리를 바꿀 수 있다
//   종류 안에서만 견주는 까닭: 배우 · 모델 · 영상 · 애니 업계가 아직 사람으로 움직이지 않아 (14-5) 업계 진출 · 데뷔는 음악 쪽만 셈했다 — 종류끼리 견주면 예고(음악)만 오른다.
//     v319부터 배우 · 예능인 · 모델 · 성우 · 웹툰 · 웹소설 작가 · 버튜버 데뷔도 셈한다 (npc.js npcWDebut → schDebut). 종류끼리 견주는 것은 14-11에서 다시
//   실적 p: 재학생 대회 상 aw (대상 ~ 장려상 — schAward) · 재학생이 기획사 연습생이 됨 ag (교내 오디션 · 캐스팅 · 기획사 오디션 — schAgPt) · 재학생 · 졸업한 지 dy년 안 졸업생의 데뷔 db (schDebut)
//   명성이 바꾸는 것: 등급 (schTier — 입시 선발 규정 · 형편 문턱 · 지원하는 마음 · 새 선생님 실력 범위). 시설 · 반 크기는 처음 등급 그대로 (14-9 운영)
//   v423: 학교 수가 처음과 달라져도 (새 학교 · 문 닫은 학교) 옮긴다 (schFmAt — 예전에는 수가 다르면 그 종류 전체가 멈췄다)
//   켄고 검수: 학교가 생긴 지 열두 달이 안 된 해 (새 세계 · 예전 저장을 연 첫해 — s.w.fs)는 실적을 버리고 명성을 옮기지 않는다 (예전 저장을 1월에 열면 2월 한 달치로 첫 차례를 정했다)
//   v307 (사용자 2026-12-09: "데뷔 실패가 일정 수준 이상이면(규모에 따라 차등) 학교 명성이 떨어지도록 해"): 그해 데뷔 실패 yf (schFail)를 학생 자리 수(sz × 3)로 나눈 비율이
//     기준 — 같은 종류 학교들의 그해 비율(모두 더한 실패 ÷ 모두 더한 자리)의 f[3]배, 적어도 자리의 f[0] — 을 넘으면
//     넘은 만큼 자리 1%마다 f[1]점 떨어진다 (한 해 f[2]점까지 — 차례 옮기기 뒤에, 명성을 옮기지 않는 새 종류는 깎지도 않는다). 학교가 클수록 더 많이 견딘다. 큰 논란 · 운영 문제로 떨어지는 것은 14-5
//     기준을 같은 종류 학교에 맞춘 까닭: 예고에는 아이돌 지망생이 많아 꿈을 접는 아이가 해마다 자리의 10%를 넘는다 (봇) — 정해 둔 한 값이면 예고 모두가 해마다 떨어진다
const SCH_FM = { p: { aw: [10, 6, 4, 2, 1], ag: 3, db: 8 }, a: 0.3, k: 0.1, dy: 5, f: [0.05, 0.5, 3, 1.5] };
function schFmY(s) {
  const yp = calY(s) - 1, T = {}, Y = {}, Q = {}, part = s.w.fs != null && calY(s) * 12 + calM(s) - s.w.fs < 12;
  for (const id in s.w.S) {
    const sc = s.w.S[id]; if (sc.op && yp < sc.op) { sc.f0 = sc.fm; continue; } /* v436: 아직 문을 열지 않은 학교 */ const v = (sc.yp || 0) / schSz3(sc, yp); sc.f0 = sc.fm; // v428: 자리 수는 그때 학년마다 뽑은 인원 · f0 지난 명성
    if (!part) sc.fa = Math.round((sc.fa == null ? v : sc.fa * (1 - SCH_FM.a) + v * SCH_FM.a) * 1e4) / 1e4;
    sc.yp = 0; Y[id] = sc.yf || 0; delete sc.yf;
    const q = Q[sc.ty] = Q[sc.ty] || [0, 0]; q[0] += Y[id]; q[1] += schSz3(sc, yp);
    (T[sc.ty] = T[sc.ty] || []).push(sc);
  }
  if (part) return;
  const M = {};
  for (const ty in T) {
    const Lt = T[ty].slice().sort((p, q) => q.fa - p.fa || q.fm - p.fm), F = SCH0.filter(o => o[2] === ty).map(o => o[8]).sort((p, q) => q - p);
    if (F.length) M[ty] = 1;
    if (M[ty]) Lt.forEach((sc, i) => { sc.fm = Math.round((sc.fm + (schFmAt(F, i, Lt.length) - sc.fm) * SCH_FM.k) * 10) / 10; });
  }
  for (const id in Y) { const sc = s.w.S[id], q = Q[sc.ty]; if (!M[sc.ty]) continue; const dr = schFailDrop(sc, Y[id], q[1] ? q[0] / q[1] : 0, schSz3(sc, yp)); if (dr > 0) sc.fm = Math.round(Math.max(0, sc.fm - dr) * 10) / 10; }
}
// v423: 학교 n곳 가운데 i번째 (0부터 — 실적 차례)의 목표 명성. F: 그 종류의 처음 명성 (큰 차례). 처음과 수가 같으면 그 값 그대로, 다르면 F를 고르게 펴서 사이를 이어 읽는다 (1등은 늘 F의 맨 위 · 꼴찌는 맨 아래). 한 곳뿐이면 가운데
function schFmAt(F, i, n) {
  if (n === F.length) return F[i];
  const x = n > 1 ? i * (F.length - 1) / (n - 1) : (F.length - 1) / 2, a = Math.floor(x), b = Math.min(F.length - 1, a + 1);
  return F[a] + (F[b] - F[a]) * (x - a);
}
function schFailDrop(sc, n, av, st) { st = st || sc.sz * 3; const lim = Math.max(SCH_FM.f[0], av * SCH_FM.f[3]); return Math.min(SCH_FM.f[2], Math.max(0, n / st - lim) * 100 * SCH_FM.f[1]); }
// 실적: 재학생이 기획사 연습생이 됨 (schJoin 교내 오디션 · 캐스팅, schAgIn 기획사 오디션 — 길마다 한 번. schCur는 v304)
//   한 사람은 한 해에 한 번 (켄고 검수: 기획사가 문을 닫거나 내가 맡아 지망생으로 돌아간 뒤 다른 기획사가 데려가면 또 셌다 — 방금 적은 au 줄 말고 그해 줄이 또 있으면 빼기)
function schAgPt(s, r) { const sc = schCur(s, r, 0), y = calY(s); if (sc && (sc.au || []).filter(e => e[0] === y && e[3] === r.id).length <= 1) { sc.yp = (sc.yp || 0) + SCH_FM.p.ag; tcHrAdd(s, r, 2); } }
// 실적: 데뷔 (npc.js tpDebut · npcIndie) — 재학생이나 졸업한 지 dy년 안
function schDebut(s, r) { const sc = schCur(s, r, SCH_FM.dy); if (sc) sc.yp = (sc.yp || 0) + SCH_FM.p.db; if (r && r.hs) tcHrAdd(s, r, 3); }
// 데뷔 실패 (v307 — npc.js tpOdTurn · tpLeave): 데뷔하는 길이 있는 꿈(아이돌 · 밴드 · 버츄얼)의 지망생 · 연습생이 데뷔 못 하고 꿈을 접음 — 재학생이나 졸업한 지 dy년 안
const SCH_FL = ['idol', 'band', 'vt'];
function schFail(s, r) { if (!SCH_FL.includes(r.k)) return; const sc = schCur(s, r, SCH_FM.dy); if (sc) sc.yf = (sc.yf || 0) + 1; }

// ───── v308: 내 고등학교 진학 (14-4 내 학교생활) ─────
// 사용자 (2026-12-09 — 화면 시안을 보고 "정할 것은 추천대로"): 중3 9~10월에 지원서를 두 곳까지 내고, 11월에 NPC와 같은 점수 · 정원 경쟁으로 뽑는다. 둘 다 떨어지면 일반고
//   지원서 창 아래 '우리 집 형편'은 등급만 (사용자: "중위/하위 학교까지 이건 지우고 그냥 형편만 남겨줘")
//   같은 처지는 같은 계산식 (계획서 '지키는 것'): 점수(schScore) · 시험 날 운 · 형편(학비가 있는 학교) · 장학금은 NPC와 같고, 지망만 내가 고른다 (schRound의 a.fix)
//   s.edu.app: { ye 입학할 해, P [[학교 id, 학과 id], …] 1지망부터 두 곳까지, ok 지원서를 냈다 (창의 '지원서 내기'), r 결과 (null 아직 · 0 떨어짐 · [학교 id, 학과 id, 장학금, 몇 지망 0 · 1]), dr 형편 때문에 빠진 적이 있다, told 결과 창을 봤다 }
//   합격하면 주인공 기록(me(s))에 NPC와 같은 hs — 3월 반 나누기(schEnter) · 학교 학생 수는 NPC와 같이 따라온다. 시험 · 대회 · 장학금 · 졸업은 진짜 사람을 건너뛰어 v310에서
//   s.edu.hs는 '학교 이름 학과 이름' (예전 화면 글 · 백과사전이 쓰는 글) · s.edu.hsBonus는 학과 특기 (정보 창 '빨리 느는 특기')
// SCH_ME: sd 합격 가능성을 어림하는 흔들림 (시험 날 운 nz 2.5에 해마다 합격선이 움직이는 몫을 더한 폭) · p 가능성 끝 [아래, 위]
const SCH_ME = { sd: 4, p: [0.02, 0.98] };
// 형편 백분위: 집 형편 1~10 (game.js newLife — 고르게)을 백분위로. 1~3 하위 30% · 4~7 중위 40% · 8~10 상위 30% (schWealthT 문턱 30 · 70과 같게)
function meWp(s) { return U.clamp(Math.round((U.clamp(s.wealth || 5, 1, 10) - 0.5) * 10), 0, 99); }
// 주인공을 입시 기록 꼴로 (특기 [레벨, 한계] · 재능 · 형편) — 점수는 NPC와 같은 schScore로
function meSchRec(s) {
  const p = me(s), sk = {};
  for (const k in p.sk) if (has(p, k)) sk[k] = [p.sk[k].lv, p.sk[k].pot];
  return { id: s.me, sk, tal: p.tal, wp: meWp(s), k: 'me' };
}
// 표준 정규 분포의 누적 (합격 가능성 어림)
function schPhi(z) { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; }
// 그 학교 그 학과의 내 점수 · 합격 가능성 (지난 입시로 어림 — 학비 학교가 형편보다 위면 장학금 문턱으로, NPC가 지망을 고를 때와 같은 문턱 schChoose)
//   p: null 지난 입시가 없다. nk: 학과 특기가 하나도 없다 (점수 0 — 미달 학과면 그래도 붙는다)
function meSchP(s, sc, d, r) {
  r = r || meSchRec(s); if (!schDpTk(sc, d.id) || sc.op && schDmYe(s) < sc.op) return { S: 0, p: null, nk: false, no: 3 }; // v436: 아직 뽑지 않는 학교 · 닫는 학과
  //   실기 특기가 없어도 (점수 0) 미달 학과는 정원 안에서 붙는다 (schDA — NPC와 같다, 켄고 검수) — 가능성은 그대로 어림하고 nk로 알린다
  const S = schScore(s, r, sc, d), nk = !(S > 0), far = meSchFar(s, sc); if (far && (!sc.dm || !schDmQc(s)[sc.id + '.' + d.id])) return { S, p: null, nk, no: sc.dm ? 2 : 1 }; // v433: 다닐 수 없다 · 새로 들어갈 방이 없다
  const q = schAdQ(sc, d.id);
  if (!q) return { S, p: null, nk, ch: !!(sc.ad && sc.ad[d.id]) }; // v428: ch 선발 규정이 바뀐 첫해
  const cap = schWealthT(r), t = schTier(sc), up = schFee(sc) && t > cap;
  let need = up ? (t === cap + 1 || cap === 1 ? q[1] : q[2]) : q[0]; if (far && q[7] != null && !(up && need == null)) need = need == null ? q[7] : Math.max(need, q[7]); // v433: 기숙사 합격선
  if (need == null) return { S, p: up ? SCH_ME.p[0] : SCH_ME.p[1], up, nk };
  return { S, p: U.clamp(schPhi(((S > 0 ? S : 0) - need) / SCH_ME.sd), SCH_ME.p[0], SCH_ME.p[1]), up, nk };
}
// 형편 밖 학교 (학비가 있는데 형편 등급보다 위 — 장학금감이어야 다닌다)
function meSchUp(s, sc) { return schFee(sc) && schTier(sc) > schWealthT({ wp: meWp(s) }); }
// 지원서를 처음 쓸 때 미리 적어 두는 두 곳: 학과 특기를 배운 학과 가운데 1지망은 붙을 만한(50% 이상) 곳 중 점수 · 명성이 높은 곳, 2지망은 다른 학교 가운데 안전한(80% 이상) 곳
//   (그 학과 특기 가운데 내가 가장 잘하는 레벨이 높은 학과 = 내가 잘하는 쪽. 점수로 고르면 외모를 크게 보는 모델과가 노래하는 아이에게도 앞에 왔다. 명성은 비슷할 때 가르는 몫) — 창에서 바꿀 수 있다
function meSchAuto(s) {
  if (!schOn(s)) return [];
  const r = meSchRec(s), O = [];
  for (const id in s.w.S) {
    const sc = s.w.S[id];
    for (const d of schDpL(sc)) {
      const bk = Math.max(0, ...d.k.filter(k => k !== 'study' && r.sk[k]).map(k => r.sk[k][0]));
      if (!bk) continue;
      const x = meSchP(s, sc, d, r);
      if (x.p) O.push({ sc, d, p: x.p, v: bk + sc.fm * 0.3 });
    }
  }
  if (!O.length) return [];
  const by = (a, b) => b.v - a.v, p1 = O.filter(o => o.p >= 0.5).sort(by)[0] || O.slice().sort((a, b) => b.p - a.p)[0];
  const R = O.filter(o => o.sc !== p1.sc), p2 = R.filter(o => o.p >= 0.8).sort(by)[0] || R.sort((a, b) => b.p - a.p)[0];
  return [p1, p2].filter(Boolean).map(o => [o.sc.id, o.d.id]);
}
// 지원서를 쓰기 시작한다 (hs_choice '지원서를 쓴다'): 그해 11월 입시 → 다음 해 3월 입학
function meSchStart(s) { s.edu.app = { ye: calY(s) + 1, P: meSchAuto(s) }; return s.edu.app; }
// 올해 입시가 이미 끝났다 (hs_choice가 다른 창에 밀려 12월에 떴다)
function meSchLate(s) { return !!(schOn(s) && s.w.ay != null && s.w.ay >= calY(s) && calM(s) >= 10); }
// 지원서를 고칠 수 있다 (낸 뒤에도 입시 전까지는)
function meSchOpen(s) { const a = s.edu && s.edu.app; return !!(a && !a.pl && a.r == null && schOn(s) && !(s.w.ay != null && s.w.ay >= a.ye - 1)); }
// 지망 넣기 · 빼기: n 0 · 1지망. 같은 곳을 다시 누르면 뺀다. 다른 지망과 같은 학교면 그쪽을 비운다 (두 곳은 서로 다른 학교 — NPC와 같게)
function meSchSet(s, sid, did, n) {
  const a = s.edu.app, P = [a.P[0] || null, a.P[1] || null];
  if (P[n] && P[n][0] === sid && P[n][1] === did) P[n] = null;
  else { P[n] = [sid, did]; if (P[1 - n] && P[1 - n][0] === sid) P[1 - n] = null; }
  a.P = P[1] ? P : P[0] ? [P[0]] : []; // 1지망을 비우고 2지망만 두면 자리를 지킨다 (빈 1지망은 null)
}
// 지원서에 적은 곳 (빈 자리 빼고 — 지망 차례대로)
function meSchL(a) { return ((a && a.P) || []).filter(Boolean); }
// 입시에 넣을 주인공 (schAdmit): 그해 입학으로 지원서를 냈고 아직 결과가 없으면. 적은 곳은 지금 있는 학교 · 학과만
function meSchEntry(s, ye) {
  const a = s.edu && s.edu.app, p = me(s);
  //   이미 고등학교에 들어갔으면 (처음 학생 채우기가 3월을 넘겨 늦은 아주 드문 경우 — game.js 3월 입학이 일반고로 적었다) 넣지 않는다 (켄고 검수)
  if (!a || a.ye !== ye || a.r != null || !meSchL(a).length || !p || p.hs || s.edu.hsIn) return null;
  const r = meSchRec(s), fix = [];
  for (const [sid, did] of meSchL(a)) { const sc = s.w.S[sid], D = SCH_D[did]; if (sc && D && D.ty === sc.ty && schDpTk(sc, did) && !(sc.op && ye < sc.op) && !meSchNoGo(s, sc)) fix.push({ sc, d: D.d, far: meSchFar(s, sc), k: sid + '.' + did, S: schScore(s, r, sc, D.d) }); }
  return fix.length ? { r, O: fix, fix, rc: 1, me: 1 } : null;
}
// 입시 결과를 주인공에게 (schAdmit 끝): 합격이면 hs는 schAdmit이 이미 진짜 사람 기록에 적었다
function meSchRes(s, e) {
  const a = s.edu.app, h = e.r.hs;
  if (!a) return;
  if (e.dr) a.dr = 1; if (e.dm) a.dm = 1; // v433
  if (h) {
    const sc = s.w.S[h[0]], D = SCH_D[h[1]];
    a.r = [h[0], h[1], h[3] || 0, a.P.findIndex(x => x && x[0] === h[0] && x[1] === h[1])];
    s.edu.hs = `${sc.n} ${D.d.n}`; s.edu.hsBonus = D.d.k.filter(k => k !== 'study');
    delete s.flags.artFee;
  } else { a.r = 0; s.edu.hs = '일반고'; s.edu.hsBonus = null; }
}
// 주인공의 그 특기 학교 배율 (봇 시험이 본다 — 수업은 meSchLesson): 지금 1~3학년이고 그 특기가 학과 특기이며 학교 상한 아래일 때 그 학교 그 과목 배율, 아니면 0
//   NPC는 학원 배율 + 수업 시간(SCH_LS.cl) × 학교 배율 — 주인공도 연습 배율(학원 · 혼자)에 같은 몫을 더한다 (schoolBonus)
function meSchM(s, k) {
  const p = me(s), h = p && p.hs;
  if (!h || !schOn(s) || !p.sk[k] || s.edu.graduated || h[9] != null) return 0;
  const g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]];
  if (g < 1 || g > 3 || !sc || !D || !ttOwnW(D.d, k)) return 0;
  const o = ttLm(s, sc, D.d, k, h[2], 1);
  return p.sk[k].lv < o[1] ? o[0] : 0;
}
// 주인공의 학교 실기 수업 — 달마다 한 번 (game.js tick, 회사 연습 · 일 뒤). NPC와 같게 (schLesM · schLesson)
//   이달 일정 칸에서 스스로 연습한 학과 특기(s.mon.pk)는 하나하나 수업 시간(SCH_LS.cl — 연습 한 칸의 절반)만큼 학교 배율로 더 배운다 (NPC: 학원 배율 + 수업 시간 × 학교 배율)
//   스스로 연습하지 않은 학과 특기는 가장 잘하는 것 하나만 수업 시간만큼 (NPC schLesson)
//   이달 회사에서 배우거나 일에 쓴 특기(칸 밖에서 쓴 특기 — sk.last가 이달)는 받지 않는다 (NPC: 회사가 가르치는 특기 · 업계에 나간 사람은 학교 수업 없음)
//   학교 상한 레벨을 넘으면 배율 1 (NPC와 같다). 학과 특기를 하나도 배우지 않았으면 수업이 없다 (붙을 때 hs_result가 첫 학과 특기를 준다)
//   학업이 학과 특기인 곳(금융경영과)은 학업도 달마다 수업 시간만큼 학교 배율로 (켄고 다시 검수 — NPC는 모든 학생의 학업이 schLesM을 거친다. 모두가 받는 학교 학업 수업 game.js는 그대로)
//   알고 둔 것 (켄고 다시 검수 — 작아서 14-11): 수업도 practice를 거쳐 meStack · 장비 · 동아리가 곱해진다 (NPC보다 몇 % 다르다). 연습생 주인공이 회사에서 배우는 특기를 일정 칸에서도 연습하면 수업을 받는다
function meSchLesson(s) {
  const p = me(s), h = p && p.hs;
  if (!h || !schOn(s) || s.edu.graduated) return;
  const g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]];
  if (g < 1 || g > 3 || !sc || !D) return;
  const pk = (s.mon && s.mon.pk) || {}, on = {}, nw = [];
  let b = null;
  for (const k of D.d.k) {
    if (!has(p, k)) continue;
    if (pk[k] || k === 'study') { on[k] = 1; meSchLes1(s, p, sc, k, ttQ(s, sc, h, k)); continue; }
    if (p.sk[k].last === s.t) { on[k] = 1; continue; }
    if (!b || p.sk[k].lv > p.sk[b].lv) b = k;
  }
  if (b) { on[b] = 1; meSchLes1(s, p, sc, b, ttQ(s, sc, h, b)); }
  //   v426: 시간표의 나머지 특기도 그 시간만큼 (NPC schLesson과 같게)
  if (!TT.on || !b && !Object.keys(on).length) return;
  for (const x of ttKs(D.d)) {
    if (on[x] || has(p, x) && p.sk[x].last === s.t && !pk[x]) continue; const w = ttShare(D.d, x); if (!w) continue;
    if (!has(p, x)) { if (w < TT.mn) continue; learnSkill(s, p, x, 1); nw.push(SKILLS[x].n); }
    meSchLes1(s, p, sc, x, w * ttQ(s, sc, h, x, true));
  }
  if (nw.length) addLog(s, `🏫 ${sc.n} 수업에서 ${josa(nw.join(' · '), '을를')} 새로 배우기 시작했다.`, 'school');
}
function meSchLes1(s, p, sc, k, w) { const d = SCH_D[p.hs[1]].d, o = ttLm(s, sc, d, k, p.hs[2], 1), b = SCH_LS.cl * tcDpM(s, sc, p.hs[1]) * schDmM(s, p, sc) * (w == null ? 1 : w), m = p.sk[k].lv < o[1] ? o[0] : 1; practice(s, p, k, b, m); if (k === 'variety' && !ttOwnW(d, 'pers')) persWith(s, p, b, m, '예능 수업을 받으면서'); /* v458 */ }

// ── 지원서 창 (panel_hsapp — 왼쪽 '🏫 고등학교 지원서') ──
const SCH_TYO = ['mus', 'act', 'brd', 'ani', 'com', 'fl'];
function meSchPTxt(x) { return x.no ? `<span class="hsa-pp lo">${x.no > 2 ? '모집 안 함' : x.no > 1 ? '기숙사 방 없음' : '통학 불가'}</span>` : x.p == null ? `<span class="hsa-pp">${x.ch ? '선발 규정이 바뀜' : '모름'}</span>` : x.nk && x.p < 0.5 ? '<span class="hsa-pp lo">실기 특기 없음</span>' : `<span class="hsa-pp ${x.p >= 0.5 ? 'hi' : x.p < 0.2 ? 'lo' : ''}">${pct(x.p)}</span>`; }
// v438: 학과마다 1학년의 한 주 (schtt.js) — 보통 과목 · 전공 과목 · 대회 준비의 시간과 전공 과목의 이름
function meSchTtHTML(s, sc) {
  const row = d => { const B = ttSb(d), H = ttH(sc, d, 1), z = B.length - 1, a = H.slice(0, TT_NA).reduce((p, q) => p + q, 0), m = B.map((x, i) => [x[0], H[i], i]).filter(e => e[2] >= TT_NA && e[2] < z && e[1]); return `<tr><td><b>${U.esc(d.n)}</b></td><td>${a}</td><td>${m.reduce((p, e) => p + e[1], 0)}</td><td>${H[z] || '-'}</td><td>${U.esc(m.sort((p, q) => q[1] - p[1] || p[2] - q[2]).map(e => `${e[0]} ${e[1]}`).join(', '))}</td></tr>`; };
  return `<div class="sec-h">시간표 <span class="n">1학년 · 한 주</span></div><table class="hsa-t hsa-tt"><tr><th>학과</th><th>보통 과목</th><th>전공 과목</th><th>대회 준비</th><th>전공 과목의 시간</th></tr>${schDpL(sc).map(row).join('')}</table><div class="tt-bar tt-org"><button type="button" class="btn sm" data-ttopen="${sc.id}">🗓️ 시간표</button></div>`;
}
function panel_hsapp() {
  const s = S, a = s.edu && s.edu.app;
  let h = `<h2>🏫 고등학교 진학</h2>`;
  if (!schOn(s) || !a) return h + `<p class="empty">지금은 지원서를 쓸 때가 아니다.</p>`;
  const open = meSchOpen(s), r = meSchRec(s), P = a.P || [];
  if (!open) h += `<div class="hsa-sub">입시가 끝났다.</div>`; // v355: 설명 글은 백과사전에만
  const P0 = meSchL(a)[0];
  let ty = UI.hsTy || (P0 && s.w.S[P0[0]] ? s.w.S[P0[0]].ty : 'mus');
  if (ty !== 'gen' && !SCH_TY[ty]) ty = 'mus';
  h += `<div class="hsa-tabs">${SCH_TYO.map(t => `<button type="button" class="ap-tab${t === ty ? ' on' : ''}" data-hsty="${t}">${U.esc(SCH_TY[t].n)}</button>`).join('')}<button type="button" class="ap-tab${ty === 'gen' ? ' on' : ''}" data-hsty="gen">일반고</button></div>`;
  const wi = (sid, did) => P.findIndex(x => x && x[0] === sid && (did == null || x[1] === did));
  if (ty === 'gen') {
    h += `<div class="hsa-d"><div class="hsa-dh"><span class="pav big sr-ic">🏫</span><div><b>일반고</b><div class="hsa-sub" style="margin:0">집 근처 · 입시 없음 · 학비 없음</div></div></div>${open ? `<button type="button" class="btn sm${P.length ? '' : ' primary'}" data-hsgen>${P.length ? '지원서를 비우고 일반고로' : '일반고로 정했다 ✓'}</button>` : ''}</div>`;
  } else {
    const L = Object.values(s.w.S).filter(sc => sc.ty === ty).sort((p, q) => q.fm - p.fm);
    const sel = L.find(sc => sc.id === UI.hsSc) || L.find(sc => wi(sc.id) >= 0) || L.find(sc => !meSchUp(s, sc) && !meSchNoGo(s, sc)) || L.find(sc => !meSchNoGo(s, sc)) || L[0], dq = schDmQc(s); // v433: 기숙사 방
    const list = L.map(sc => { const i = wi(sc.id), up = meSchUp(s, sc), ng = meSchNoGo(s, sc); return `<button type="button" class="hsa-sc${sc === sel ? ' on' : ''}${up || ng ? ' off' : ''}" data-hssc="${sc.id}"><span class="ic">🏫</span><span><b>${U.esc(sc.n)}</b><small>${schPuN(sc)} · ${SR_TIER[schTier(sc)]} · 명성 ${Math.round(sc.fm)} · ${U.esc(srRg(sc.rg))}</small></span>${i >= 0 ? `<span class="tg w${i + 1}">${i + 1}지망</span>` : ng ? '<span class="tg no">통학 불가</span>' : up ? '<span class="tg no">형편 밖</span>' : meSchFar(s, sc) ? '<span class="tg">기숙사</span>' : ''}</button>`; }).join('');
    let det = '';
    if (sel) {
      const T = schTeachers(s, sel), tv = [];
      for (const k in T) for (const x of T[k]) tv.push(tpTeach(x, k));
      const ta = tv.length ? tv.reduce((p, q) => p + q, 0) / tv.length : 0, ad = sel.ad || {};
      const chips = [['명성', Math.round(sel.fm)], ['특색', (sel.ft || []).map(srSkN).join(' · ')], ['선생님', `${tv.length}명 · ${srTeachW(ta)}`], ['시설', schFcT(sel)], ['한 반', `${schAvN(sel)}명쯤`], ['장학금', SCH_SJ.n[schSj(sel)]], ['학생 만족도', schStuW(schStu(s, sel))], ['교육 방침', TT_EP[ttEp(sel)]], ['급식', schBdLv('ml', schBd(sel).ml)]]; // v432 (schlf.js) · v438
      chips.push(['통학', meSchFar(s, sel) ? (sel.dm ? '기숙사에서' : '불가') : '가능'], ['기숙사', schDmN(sel)]); if (sel.dm) chips.push(['기숙사 운영', schBdLv('dm', schBd(sel).dm)], ['밤 연습', `+${Math.round(schDmB(sel) * 100)}%`]); // v433 (schdm.js) · v438
      chips.push(['학비', meSchUp(s, sel) ? '형편 밖' : schFee(sel) ? '있음' : '없음']); /* v506: 학교마다 */ // v355: 설명 글은 백과사전에만
      const rows = schDpL(sel).map(d => {
        const x = meSchP(s, sel, d, r), q = ad[d.id], st = schSeats(sel, d), i = wi(sel.id, d.id);
        const past = q ? `${q[3]}명 지원 · ${schShort(q, st) ? '미달' : `${(q[3] / Math.max(1, q[6] || st)).toFixed(1)} 대 1`}` : '-';
        const btn = n => `<button type="button" class="btn sm${i === n ? ' primary sel' : ''}" data-hsw="${sel.id}:${d.id}:${n}"${open && !x.no ? '' : ' disabled'}>${n + 1}지망${i === n ? ' ✓' : ''}</button>`;
        return `<tr><td><b>${U.esc(d.n)}</b></td><td>${SCH_SR[schSr(sel, d.id)]}</td><td>${st}명${meSchFar(s, sel) && sel.dm ? ` · 방 ${dq[sel.id + '.' + d.id] || 0}` : ''}</td><td>${past}</td><td>${d.k.map(srSkN).join(' · ')}</td><td>${meSchPTxt(x)}</td><td class="hsa-bt">${btn(0)}${btn(1)}</td></tr>`;
      }).join('');
      const cos = (sel.pa || []).map(srCo).filter(Boolean);
      const St = schStudents(s, sel), gd = (sel.gd || []).slice(-1)[0];
      det = `<div class="hsa-d"><div class="hsa-dh"><span class="pav big sr-ic">🏫</span><div><b>${U.esc(sel.n)}</b><div class="hsa-sub" style="margin:0">${U.esc(`${schPuN(sel)} · ${SCH_TY[sel.ty].n} · ${SR_TIER[schTier(sel)]} · ${srRg(sel.rg)} · ${sel.y0}년에 세움`)}</div></div></div>`
        + `<div class="hsa-chips">${chips.map(([k, v]) => `<span class="hsa-chip"><i>${k}</i>${U.esc(String(v))}</span>`).join('')}</div>`
        + `<table class="hsa-t"><tr><th>학과</th><th>선발</th><th>정원</th><th>지난 입시</th><th>빨리 느는 특기</th><th>내 합격 가능성</th><th></th></tr>${rows}</table>`
        + meSchTtHTML(s, sel) // v438
        + `<div class="sec-h">교실 <span class="n">${sel.rm.length}</span></div>` + schRmChips(s, sel) // v425 (schrm.js)
        //   v355: 제휴 회사 수 / 한도 ('5 · 11월 교내 오디션'은 교내 오디션이 열리는 학교만 — v361)
        + (schPaLim(sel) ? `<div class="sec-h">제휴 회사 <span class="n">${schAudHas(sel) ? '5 · 11월 교내 오디션 · ' : ''}${cos.length} / ${schPaLim(sel)}</span></div>` + (cos.length ? `<div class="hsa-co">${cos.map(c => `<span class="hsa-chip"><i>🏢</i>${U.esc(c.n)}${c.con ? ` · ${U.esc(c.con)}` : ''}</span>`).join('')}</div>` : '') : '')
        + `<div class="sec-h">학생 <span class="n">${St[1].length + St[2].length + St[3].length}명</span></div><div class="hsa-chips"><span class="hsa-chip"><i>누적 졸업생</i>${sel.gn || 0}명</span>${gd ? `<span class="hsa-chip"><i>${gd[0]}년 졸업생</i>${gd[1]}명</span>` : ''}<span class="hsa-chip"><i>연습생이 된 재학생</i>${(sel.au || []).length}명</span></div></div>`;
    }
    h += `<div class="hsa-grid"><div class="hsa-list">${list}</div>${det}</div>`;
  }
  const box = (n) => { const x = P[n], sc = x && s.w.S[x[0]], D = x && SCH_D[x[1]]; if (!sc || !D) return `<div class="hsa-w"><small>${n + 1}지망</small>비어 있음</div>`; return `<div class="hsa-w"><small>${n + 1}지망</small><b>${U.esc(sc.n)} ${U.esc(D.d.n)}</b> · 합격 가능성 ${meSchPTxt(meSchP(s, sc, D.d, r))}</div>`; };
  const wt = schWealthT(r);
  h += `<div class="hsa-bar">${box(0)}${box(1)}<div class="hsa-w hsa-wt"><small>우리 집 형편</small><b>${SR_TIER[wt]}</b></div><div class="hsa-w hsa-wt"><small>사는 곳</small><b>${U.esc(srRg(s.region))}</b></div>${open ? `<button type="button" class="btn primary" data-hsok>${a.ok ? '닫기' : '지원서 내기'}</button>` : ''}</div>`;
  return h;
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-hsty],[data-hssc],[data-hsw],[data-hsok],[data-hsgen]') : null;
  if (!t || UI.overlay !== 'hsapp' || !S) return;
  const d = t.dataset, a = S.edu && S.edu.app;
  if (d.hsty) { UI.hsTy = d.hsty; UI.hsSc = null; }
  else if (d.hssc) UI.hsSc = d.hssc;
  else if (d.hsw && a && meSchOpen(S)) { const [sid, did, n] = d.hsw.split(':'); if (!S.w.S[sid] || meSchNoGo(S, S.w.S[sid])) return; meSchSet(S, sid, did, +n); save(S); }
  else if (d.hsgen != null && a && meSchOpen(S)) { a.P = []; save(S); }
  else if (d.hsok != null) { if (a && meSchOpen(S) && !a.ok) { a.ok = 1; addLog(S, meSchL(a).length ? `고등학교 지원서를 냈다 (${meSchL(a).map(x => S.w.S[x[0]].n + ' ' + SCH_D[x[1]].d.n).join(' · ')}).` : '고등학교는 집 근처 일반고에 가기로 했다.'); save(S); } closePanel(); return; }
  renderPanel();
});

// ───── v309: 내 학교 화면 (14-4) ─────
// 사용자 (2026-12-09 — 화면 시안 3장을 보고 "정할 것은 추천대로"): 학교에 다니면 왼쪽 직업 자리 맨 위에 학교 배지, 누르면 학교 창 (학교 · 행동 · 지원 탭 — 내 학교생활 · 시험 · 상 · 학교 일정 · 선생님 · 같은 반)
//   메인 화면 배경은 교실 (직업을 고르면 그 직업 장면), 옷은 하이틴 의상 도트에 학교마다 색 (교복), 학교 수업을 받는 특기에 🏫
//   지금 다니는 학교: 학교 기록(hs)이 있고 1~3학년 (2월 졸업 뒤 3월 전 · 진로가 정해진 뒤는 아님)
function meSchNow(s) {
  const p = me(s), h = p && p.hs;
  if (!h || !schOn(s) || s.edu.graduated || h[9] != null) return null;
  const g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]], D = SCH_D[h[1]];
  if (g < 1 || g > 3 || !sc || !D) return null;
  return { h, g, sc, D };
}
// 교실 배경 · 교복: 고등학생 (일반고도 — 학교 기록이 없어도), 군 복무 아님
function meSchBg(s) { const y = schoolYear(s); return y >= 10 && y <= 12 && !s.edu.graduated && !s.army; }
// 학교 색 (교복): 학교마다 정해진 색 (갈색 언저리는 물들지 않아 비킨다). 일반고는 남색
//   옷 물들이기(live.js chFit)는 묶음 이름마다 흰 옷 · 검은 옷 · 색 옷을 고른다 — 교복은 늘 학교 색이 되게 색 옷이 나오는 묶음 이름을 찾는다
function meSchHue(sc) { let h = sc ? hashN('schc' + sc.id) % 360 : 222; if (typeof chBrown === 'function' && chBrown(h)) h = (h + 60) % 360; return h; }
function meSchGk(sc, hue) { const b = 'sch/' + (sc ? sc.id : 'gen'); if (typeof chFit !== 'function') return b; for (let i = 0; i < 40; i++) { const k = i ? b + '/' + i : b; if (chFit(k, 'teen', hue) === 'c') return k; } return b; }
function meSchCos(s) { if (!meSchBg(s)) return null; const x = meSchNow(s), sc = x && x.sc, hue = meSchHue(sc); return { cos: 'teen', hue, gk: meSchGk(sc, hue) }; }
// 담임 (v409: 정해진 담임 — teacher.js tcHomes. 아직 없으면 예전처럼 그 학과 선생님 가운데 반 번호대로)
function meSchTeachL(s, sc, k) { return (schTeachers(s, sc)[k] || []).filter(r => r.sct === sc.id && r.st !== 2); }
function meSchHr(s, x) {
  const t = tcLive(s, x.sc, tcHrId(s, x.h)); if (t) return t;
  const L = [];
  for (const k of x.D.d.k) for (const r of meSchTeachL(s, x.sc, k)) if (!L.includes(r)) L.push(r);
  return L.length ? L[((x.h[4] || 1) - 1 + x.g - 1) % L.length] : null;
}
// 학교 일정 (이 학년도 3월 ~ 2월): [달(0~11), 글]
function meSchCal(s, x) {
  const sc = x.sc, d = x.D.d, sh = SCH_SH.ty.includes(sc.ty) ? (sc.ty === 'ani' ? '작품 발표' : '교내 공연') : '', o = [];
  o.push([2, x.g === 1 ? '입학 · 반 배정' : '반 배정 · 장학금 심사']);
  if (schAudHas(sc)) for (const m of SCH_AU.m) o.push([m, '교내 연합 오디션']); // v355: 교내 오디션이 열리는 학교만 (예전엔 배우 예고 · 방송고 · 애니고에도 떴다) · v361: 5월 · 11월
  for (const c of SCH_CT) if (c.d.includes(d.id)) o.push([c.m, c.n]);
  o.push([6, '1학기 기말 시험' + (sh ? ' · ' + sh : '')]);
  o.push([11, '2학기 기말 시험' + (sh ? ' · ' + sh : '')]);
  if (x.g === 3) o.push([1, (sh ? '졸업 공연 · ' : '') + '졸업식']);
  const ix = m => (m + 10) % 12;
  return o.sort((a, b) => ix(a[0]) - ix(b[0]));
}
// 선생님 실력 별 (가르치는 실력 tpTeach — 학교 선생님 전체에서 대충 다섯 몫으로: 새 세계 선생님 400명쯤이 14~93, 가운데 55쯤)
function meSchStar(t) { const n = t >= 66 ? 5 : t >= 58 ? 4 : t >= 50 ? 3 : t >= 40 ? 2 : 1; return '★'.repeat(n) + '☆'.repeat(5 - n); }
// 같은 반 사람의 꿈 · 잘하는 특기 (풀 기록 [레벨, 한계] · 진짜 사람 { lv })
function meSchLv(x, k) { const v = x.sk && x.sk[k]; return v == null ? 0 : Array.isArray(v) ? v[0] : v.lv || 0; }
// v365: 같은 반 친구의 꿈 (세계 지망생 r.k)이 내 장래희망과 같으면 '같은 꿈' · 넓은 꿈 (방송 · 그림)이면 '같은 분야'
const SCH_DREAM_JOB = { idol: ['idol', 'solo'], band: ['band'], vt: ['vidol'], act: ['actor'], mdl: ['model'], dnc: ['dancer'], cmp: ['composer', 'player'], lng: ['translator'], bsn: ['agency'] };
const SCH_DREAM_WIDE = { brd: ['variety', 'voice', 'director', 'editor', 'youtube', 'writer'], drw: ['webtoon', 'illust', 'animator', 'adir'] };
function schSameDream(s) { const W = guideWishes(s); return r => !r || !W.length ? '' : (SCH_DREAM_JOB[r.k] || []).some(id => W.includes(id)) ? '같은 꿈' : (SCH_DREAM_WIDE[r.k] || []).some(id => W.includes(id)) ? '같은 분야' : ''; }
function meSchDream(s, r, o) { // o 1이면 연습생이어도 꿈을 (v427 schui.js — 회사는 옆 칸에)
  if (!o && r.ag && AG[r.ag]) return `${AG[r.ag].n} 연습생`;
  const t = { idol: '가수', band: '밴드', vt: '버츄얼' }[r.k] || (TP_OD[r.k] ? TP_OD[r.k].n : '');
  return t === '그 밖' ? '' : t;
}
function meSchTop(x, n) { return Object.keys(x.sk || {}).filter(k => k !== 'study' && k !== 'edu' && SKILLS[k] && meSchLv(x, k) >= 1).sort((a, b) => meSchLv(x, b) - meSchLv(x, a)).slice(0, n); }
function meSchRow(a, b, c) { return `<div class="sch-row${c ? ' ' + c : ''}"><span>${a}</span><span>${b}</span></div>`; }
function panel_school() {
  const s = S, x = meSchNow(s), solo = !g2Jobs(s).length;
  if (!x) return `<h2>🏫 학교</h2><p class="empty">지금 다니는 학교가 없다.</p>`;
  const { h, g, sc, D } = x, ty = SCH_TY[sc.ty], tab = solo && (UI.jobTab === 'act' || UI.jobTab === 'apply') ? UI.jobTab : 'sch';
  let o = `<h2>🏫 ${U.esc(sc.n)}</h2><div class="hsa-sub">${U.esc(`${schPuN(sc)} · ${ty.n} · ${SR_TIER[schTier(sc)]} · 명성 ${Math.round(sc.fm)} · ${srRg(sc.rg)}`)}</div>`;
  if (solo) {
    const fresh = tab !== 'apply' && aaFresh(s, 'none').length > 0;
    o += `<div class="ap-row pf-tabs">${[['sch', '🏫 학교'], ['act', '🎬 행동'], ['apply', '📝 지원']].map(([k, n]) => `<button class="ap-tab ${tab === k ? 'on' : ''}" data-jobtab="${k}">${n}${k === 'apply' && fresh ? '<i class="rdot in"></i>' : ''}</button>`).join('')}</div>`;
    if (tab === 'act') return o + (jobAutoApplyHTML(s, 'none') || `<div class="empty">지금 할 수 있는 일이 없다.</div>`);
    if (tab === 'apply') return o + jobApplyTab(s, 'none');
  }
  const p = me(s), hr = meSchHr(s, x), ix = m => (m + 10) % 12, cm = ix(calM(s));
  // ① 내 학교생활
  //   선생님이 없는 과목(schLm 상한 0 — 3월에 새로 온다)은 '선생님 없음' (켄고 검수: '다 배움'으로 나왔다)
  const les = D.d.k.concat(ttKs(D.d).filter(k => !D.d.k.includes(k))).filter(k => has(p, k)).map(k => meSchM(s, k) ? SKILLS[k].n : `${SKILLS[k].n} (${ttLm(s, sc, D.d, k)[1] ? '학교에서 배울 만큼 다 배움' : '지금 선생님이 없음'})`);
  let c1 = `<div class="sch-box"><h4>📋 내 학교생활</h4>`
    + meSchRow('학교', U.esc(`${D.d.n} ${g}학년${h[4] ? ` ${h[4]}반` : ''}`))
    + meSchRow('담임', hr ? U.esc(`${srNm(hr)} 선생님 (${tcTN(hr)})`) : '-')
    + (sc.pr && tcLive(s, sc, sc.pr[0]) ? meSchRow('교장', U.esc(srNm(tcR(s, sc.pr[0])))) : '')
    + meSchRow('장학금', h[3] ? `${h[3] === 2 ? '전액' : '반액'}${g === 1 ? ' (입학 장학금)' : ''}` : '없음')
    + meSchRow('졸업', `${h[2] + 3}년 2월`)
    + meSchRow('시설', U.esc(schFcT(sc))) // v425 (schrm.js)
    + meSchRow('교육 방침', `${TT_EP[ttEp(sc)]} <button type="button" class="btn sm ghost" data-ttopen="${sc.id}">시간표 보기</button>`) // v426 (schtt.js)
    + meSchRow('학생 만족도', schStuW(schStu(s, sc))) // v432 (schlf.js)
    + (meSchDorm(s) ? meSchRow('기숙사', `${SCH_RML[sc.dm[1]]} · 밤 연습 +${Math.round(schDmB(sc) * 100)}%`) : '') // v433 (schdm.js)
    + (sc.rs ? meSchRow('과정', schLvN(sc, D.d.id)) + (schPgTxt(sc) ? meSchRow('프로그램', U.esc(schPgTxt(sc))) : '') + (sc.rs.gl && schPgOn(sc, 'gl') ? meSchRow('이번 학기 특강', U.esc(schGlN(s, sc.rs.gl[0]))) : '') : '') // v431 (schrs.js)
    + (schPaLim(sc) ? meSchRow('제휴 회사', U.esc((sc.pa || []).map(k => schPaCoN(s, k)).filter(Boolean).join(' · ') || '없음')) : '') // v355 · v434: 내가 세운 회사도
    + meSchRow('학교 수업', les.length ? U.esc(les.join(' · ')) : '아직 배우는 학과 특기가 없다')
    + meSchRow('장래희망', `${U.esc(guideWishes(s).map((id, i) => `${i + 1}. ${guideNm(id)}`).join(' · ') || '없음')} <button type="button" class="btn sm ghost" data-gwopen="job">${guideWishes(s).length ? '바꾸기' : '정하기'}</button>`); // v365
  c1 += `<div class="sec-h">📝 시험</div>` + (h[5] && h[6] ? `<div class="sch-big"><div><small>지난 시험 석차</small><b>${h[5]} / ${h[6]}</b><small>${U.esc(D.d.n)}</small></div></div>` : `<p class="hint">아직 본 시험이 없다.</p>`);
  const aw = (p.aw || []).slice().sort((a, b) => b - a);
  c1 += `<div class="sec-h">🏆 상</div>` + (aw.length ? aw.map(c => meSchRow(`${Math.floor(c / 100)}년`, U.esc(srAwLine(c).replace(/^\d+년 /, '')))).join('') : `<p class="hint">아직 받은 상이 없다.</p>`);
  c1 += `<div class="sec-h">🗓️ 학교 일정</div>` + meSchCal(s, x).map(([m, t]) => meSchRow(`${m + 1}월`, U.esc(t), ix(m) < cm ? 'done' : ix(m) === cm ? 'now' : '')).join('') + `</div>`;
  // ② 선생님 (학과 특기 · 학업)
  const ks = D.d.k.concat(D.d.k.includes('study') ? [] : ['study']);
  let c2 = `<div class="sch-box"><h4>🧑‍🏫 선생님 <span class="n">${U.esc(D.d.n)}</span></h4>`, tn = 0;
  for (const k of ks) {
    const L = meSchTeachL(s, sc, k).sort((a, b) => tpTeach(b, k) - tpTeach(a, k));
    if (!L.length) continue;
    const st = k === 'study' ? L.filter(r => r === hr || sc.dh && sc.dh[h[1]] && sc.dh[h[1]][0] === r.id) : L, show = st.length ? st : L.slice(0, 1); // 학업은 한 명만 (담임이 학업 선생님이면 담임을 — 켄고 검수)
    for (const r of show) { tn++; c2 += `<div class="sch-te"><span class="k">${U.esc(tcSM(k))}</span><b>${U.esc(srNm(r))}${k === 'study' ? ` (${tcTN(r)})${L.length > 1 ? ` 외 ${L.length - 1}명` : ''}` : ''}</b>${r === hr ? '<span class="hr">담임</span>' : ''}${sc.dh && sc.dh[h[1]] && sc.dh[h[1]][0] === r.id ? '<span class="hr">학과장</span>' : ''}<small>${calY(s) - r.by}세</small><span class="st">${meSchStar(tpTeach(r, k))}</span></div>`; }
  }
  if (!tn) c2 += `<p class="hint">선생님 기록이 없다.</p>`;
  c2 = `<div class="sch-col">${c2}</div><div class="sch-box"><h4>🚪 교실 <span class="n">${sc.rm.length}</span></h4>${schRmChips(s, sc)}</div></div>`; // v425 (schrm.js)
  // ③ 같은 반
  const St = schStudents(s, sc)[g] || [], cl = St.filter(r => r.hs[1] === h[1] && r.hs[4] === h[4] && r !== p);
  cl.sort((a, b) => { const ta = meSchTop(a, 1)[0], tb = meSchTop(b, 1)[0]; return (tb ? meSchLv(b, tb) : 0) - (ta ? meSchLv(a, ta) : 0); });
  const sd = schSameDream(s), fx = (z, me1) => { const T = meSchTop(z, 2), dr = me1 ? '나' : meSchDream(s, z), sm = me1 ? '' : sd(z); return `<div class="sch-f${me1 ? ' me' : ''}"><b>${U.esc(srNm(z))}</b>${dr ? ` · ${U.esc(dr)}` : ''}${sm ? `<span class="gw-same">${sm}</span>` : ''}<small>${T.length ? U.esc(T.map(k => `${SKILLS[k].n} ${Math.floor(meSchLv(z, k))}`).join(' · ')) : '&nbsp;'}</small></div>`; };
  const c3 = `<div class="sch-box"><h4>👥 같은 반 <span class="n">${cl.length + 1}명</span></h4><div class="sch-fr">${fx(p, true)}${cl.map(z => fx(z)).join('')}</div></div>`;
  return o + `<div class="sch3">${c1}${c2}${c3}</div>`;
}

// ───── v310: 내 학교 일 결과 (14-4) ─────
// 사용자 (2026-12-09 — 화면 시안을 보고 "정할 것은 추천대로"): 시험 석차 · 장학금 · 대회 · 교내 공연 · 졸업은 NPC와 같은 식으로 결과만 '🏫 학교' 소식으로 (요약 창 학교 칸 — addLog 종류 'school')
//   대회는 학과에 맞으면 학교 대표로 저절로 나간다. 어린이 · 청소년 대회 사건(events.js kid_contest)은 13살부터 이 대회에 참가 신청을 하는 길로 합친다 (13살 아래는 어린이 대회)
//   교내 오디션은 나갈지만 고른다 (사건 sch_aud — 붙으면 그 회사 연습생 제안: 아이돌 오디션 결과 창 idol_aud 그대로)
// 특기 레벨 (풀 · 세계의 기록 [레벨, 한계] · 진짜 사람 { lv }) — 없으면 0
function schSkV(r, k) { const v = r && r.sk && r.sk[k]; return !v ? 0 : Array.isArray(v) ? v[0] : v.lv || 0; }
function meSchNews(s, t) { addLog(s, '🏫 ' + t, 'school'); }
const SCH_TERM = ['1학기', '2학기'];
// 시험 (7월 · 12월 — schExam이 석차를 적은 뒤)
function meSchExRes(s, h) {
  const D = SCH_D[h[1]], tm = calM(s) === 11 ? 1 : 0, top = h[5] <= Math.max(1, Math.round(h[6] * 0.1));
  meSchNews(s, `${SCH_TERM[tm]} 기말 시험 — ${D ? D.d.n : '학과'} ${h[6]}명 가운데 ${h[5]}등.${h[5] === 1 ? ' 학과 1등이다!' : top ? ' 학과 상위 10% 안이다.' : ''}` + (h[5] === 1 ? fx(s, { stress: -5 }) : top ? fx(s, { stress: -2 }) : h[5] > h[6] * 0.8 ? fx(s, { stress: 2 * pm(s, 'loseStress') }) : ''));
}
// 대회에 나가는지 (schContest): 그 대회를 내보내는 학과의 1~3학년이면 학교 대표로, 아니면 그해 참가 신청을 했으면 (kid_contest — s.edu.ct { 대회 id: 해 })
//   점수는 NPC와 같다 (특기 · 재능 · 학교 선생님 지도 · 그날 운). 연습생 · 계약한 사람은 나가지 않는다 (NPC: 회사가 데뷔 전에 내보내지 않는다)
function meSchCtE(s, C, M) {
  const p = me(s), a = age(s), x = meSchNow(s), rep = !!(x && C.d.includes(x.D.d.id)), ap = !!(s.edu.ct && s.edu.ct[C.id] === calY(s));
  if (!p || (!rep && !ap) || a < SCH_CE.a[0] || a > SCH_CE.a[1]) return null;
  if (s.army || trackOn(s, 'idol') || (typeof agencyContract === 'function' && agencyContract(s))) { if (ap) meSchNews(s, `「${C.n}」에 신청했지만 ${s.army ? '군 복무 중이라' : '회사와 계약한 몸이라'} 나가지 못했다.`); return null; }
  let b = 0, kb = null;
  for (const k of C.k) if (has(p, k) && p.sk[k].lv > b) { b = p.sk[k].lv; kb = k; }
  if (b < SCH_CE.mn) { if (ap) meSchNews(s, `「${C.n}」에 신청했지만 실력이 모자라 예선에 나가지 못했다.`); return null; }
  let tv = 0;
  for (const t of C.t) tv += p.tal[t] || 0;
  const sc = x ? x.sc : null;
  return [C.w * b + (1 - C.w) * tv / C.t.length + (sc ? schCoach(s, sc, kb, M) * SCH_CE.co + ttCt(s, sc, p.hs) : 0) + U.normal(0, SCH_CE.nz), p, rep];
}
// 대회 결과 (W: 상 받은 사람 번호 — 대상부터 차례로). 상금 · 팬 · 스트레스는 예전 어린이 대회 사건만큼 (대상 상금은 대회 상금 표 SCH_PZ.won)
const SCH_MEPZ = { f: [1000, 600, 400, 250, 100], st: [8, 6, 5, 4, 3] };
function meSchCtRes(s, C, W, n) {
  const p = me(s), j = W.indexOf(p.id), x = meSchNow(s), how = x && C.d.includes(x.D.d.id) ? '학교 대표로' : '';
  let pz = -1;
  if (j >= 0) { let c = 0; for (pz = 0; pz < SCH_PZ.c.length - 1; pz++) { c += SCH_PZ.c[pz]; if (j < c) break; } }
  if (pz < 0) { meSchNews(s, `「${C.n}」에 ${how ? how + ' ' : ''}나갔지만 상을 받지 못했다 (${n}명 참가).` + fx(s, { stress: 3 * pm(s, 'loseStress') })); return; }
  const nm = SCH_PZ.n[pz], won = SCH_PZ.won[pz];
  if (won) earn(s, won * 1e4, '대회 상금');
  if (pz <= 2) award(s, `${C.n} ${nm}`);
  if (pz <= 3 && SCH_CS.ct.includes(C.id)) schMeCs(s, pz, 1); // v446
  meSchNews(s, `「${C.n}」에 ${how ? how + ' ' : ''}나가 ${josa(nm, '을를')} 받았다!${won ? ` 상금 ${fmtWon(won * 1e4)}.` : ''}` + fx(s, { fkr: SCH_MEPZ.f[pz], stress: -SCH_MEPZ.st[pz] }));
}
// 교내 공연 · 작품 발표 (schShow — 내 학과 무대가 끝난 뒤). 주목받은 학생이면 팬이 조금 는다
function meSchShRes(s, sc, did, kind, star) {
  const nm = kind === 2 ? (sc.ty === 'ani' ? '졸업 작품 발표' : '졸업 공연') : `${SCH_TERM[kind]} ${sc.ty === 'ani' ? '작품 발표' : '교내 공연'}`, D = SCH_D[did];
  meSchNews(s, `${D ? D.d.n + ' ' : ''}${josa(nm, '을를')} 마쳤다.${star ? ' 가장 주목받은 학생으로 꼽혔다!' + fx(s, { fkr: 200, stress: -3 }) : ''}`);
}
// 장학금 (3월 — schSchY 뒤). 1학년은 입학 장학금. 학비가 있는 학교는 학비를 내 주고 (따로 돈이 오가지 않는다), 특성화고는 1년에 SCH_SJ.won만 원
function meSchSjRes(s, j0) {
  const x = meSchNow(s);
  if (!x) return;
  const j = x.h[3] || 0, fee = schFee(x.sc), nm = ['없음', '반액', '전액'];
  if (x.g >= 2 && j !== (j0 || 0)) meSchNews(s, j > (j0 || 0) ? `성적이 올라 ${x.g}학년 장학금을 받는다 (${nm[j0 || 0]} → ${nm[j]}).` : `${x.g}학년 장학금이 ${j ? nm[j] + '으로 줄었다' : '끊겼다'} (지금까지 시험 성적으로 다시 정한다).`);
  if (j && !fee) { earn(s, SCH_SJ.won * 1e4, '장학금'); meSchNews(s, `${x.sc.n} 장학생으로 장학금 ${fmtWon(SCH_SJ.won * 1e4)}을 받았다.`); }
}
// 졸업할 때 하고 있는 일 (진로 — SCH_CRC): 연습생 · 업계 일 · 대학 (수능으로 붙었으면). 아무것도 아니면 적지 않는다 (null)
function meSchCr(s) {
  if (trackOn(s, 'idol') && s.tracks.idol.st === 'trainee') return 'tr';
  if (typeof anyTrackActive === 'function' && anyTrackActive(s)) return 'ind';
  if (s.edu.uni) return 'uni';
  return null;
}
//   졸업 줄은 game.js onSchoolMonth가 학교 이름으로 남긴다 (켄고 검수: 두 번 알렸다) — 여기서는 졸업 수석만. 졸업이 3월로 미뤄져 다시 돌아도 한 번만 (s.edu.grY)
function meSchGrRes(s, sc, h) {
  const D = SCH_D[h[1]];
  if (h[10] !== 1 || s.edu.grY === calY(s)) return;
  s.edu.grY = calY(s);
  award(s, `${sc.n} 졸업 수석`);
  meSchNews(s, `${sc.n}${D ? ' ' + D.d.n : ''} 졸업생 가운데 졸업 수석이다!` + fx(s, { stress: -6 }));
}
// 교내 연합 오디션 (v361 — 5월 · 11월, 회차마다 한 번): 내 학교와 제휴한 한국 음악 기획사 모두가 본다 (내가 대표인 회사 · 나를 내보낸 회사는 빼고)
//   사용자 (2026-12-16): "교내 오디션에 나갈 때는 특정 회사 오디션에 나가는 게 아니잖아" → 회사마다 '1년 안에 오디션 본 회사'는 보지도 적지도 않는다 (일반 오디션도 막지 않는다)
//   한국 기획사만 오니 말 (langOK — 일본 · 미국 기획사의 일본어 · 영어)은 보지 않는다
function meSchAudL(s) {
  const x = meSchNow(s);
  if (!x || !tpOn(s)) return [];
  return (x.sc.pa || []).map(p => p.startsWith('ag:') ? AG[p.slice(3)] : null).filter(a => a && !a.off && a.kind === 'music' && a.mkt === 'kr' && !tpMine(s, a) && !agCut(s, a.id)).sort((a, b) => b.tier - a.tier);
}
// 붙을 가능성 (한 곳이라도): 회사마다 아이돌 오디션과 같은 식 (idolAudP) — v361: 회사마다 따로 판정해 붙은 곳 모두에서 연락이 온다 (둘 이상이면 고른다 — music.js idol_aud)
function meSchAudP(s, L) { let q = 1; for (const a of L) q *= 1 - U.clamp(idolAudP(s, a), 0, 1); return 1 - q; }
E({
  id: 'sch_aud', fixed: true, cat: '학교', title: '교내 연합 오디션', bg: 'auditorium', keepPop: true,
  cond: s => SCH_AU.m.includes(calM(s)) && s.edu.audR !== schAudR(s) && !trackOn(s, 'idol') && !idolBlock(s) && meSchAudL(s).length > 0,
  text: s => { const L = meSchAudL(s); return `학교와 제휴한 ${L.map(a => a.n).join(' · ')}에서 교내 연합 오디션을 보러 왔다. 1~3학년 누구나 나갈 수 있다.\n\n붙은 회사마다 연습생 제안이 온다.`; },
  ch: s => {
    const L = meSchAudL(s), R = schAudR(s);
    return [
      { t: '나간다', h: `붙을 가능성 ${pct(meSchAudP(s, L))} · 결과는 다음 달`, f: s => {
        s.edu.audR = R;
        const pL = {};
        for (const a of L) pL[a.id] = U.clamp(idolAudP(s, a), 0, 1);
        const ok = L.filter(a => U.chance(pL[a.id])), a0 = ok[0] || L[0];
        queueEv(s, 'idol_aud', 1, ok.length ? { ag: a0.id, p: pL[a0.id], pass: true, agL: ok.map(a => a.id), pL, schH: 0, schI: (meSchNow(s) || { sc: {} }).sc.id } : { ag: a0.id, p: pL[a0.id], pass: false, schN: L.map(a => a.n).join(' · ') });
        return '교내 연합 오디션 무대에 섰다. 결과는 다음 달에 나온다.';
      } },
      { t: '안 나간다', no: 1, f: s => { s.edu.audR = R; return '교내 연합 오디션에는 나가지 않았다.'; } },
    ];
  },
});
// ───── v361: 직접 운영하는 내 음악 기획사의 교내 연합 오디션 창 (파견 → 지원자 → 결과) ─────
// 사용자 (기획-v361 ③): 파견을 확정해야 지원자 표가 열리고, 확정한 뒤엔 바꿀 수 없음 · 이름은 'xxx(대표)' · 'xxx(헤드헌터)' · 발휘 스카우트 숫자는 보이지 않음 ·
//   한 사람이 두 학교 이상이면 그때만 노란 줄 ("찐찐막으로 노란줄 문구 끝 '떨어진다'로 변경. 온점 찍지 말고") · 표는 거르기 (성별 · 외모 · 스타성 — 찾기 칸 없음)
// 창이 아직 유효한가 (회차 · 회사 · 빈자리 · 무대에 선 학생): { M, L 제휴 학교, On 무대, P 보낼 수 있는 사람 }
function schAudOpen(s, d) {
  const ua = s.w && s.w.ua;
  if (!ua || ua.r !== d.r || !schOn(s) || !tpOn(s) || s.army) return null;
  const M = schPaMeOf(s, d.k);
  if (!M || M.f !== 'music' || !schPaDirK(M) || coTrFree(s, M.t, M.f) <= 0) return null;
  const On = schAudOn(s), L = schAudSch(s, d.k);
  if (!L.some(sc => (On[sc.id] || []).length)) return null;
  return { M, L, On, P: schAudMP(s, M) };
}
E({
  id: 'sch_aud_send', cat: '교내 오디션', tag: 'career', wide: true,
  title: (s, d) => `${schAudRN(d.r)} 교내 연합 오디션`,
  cond: s => !!(s.w && schOn(s)),
  init(s, d) { if (!schAudOpen(s, d)) { d.skip = true; schAudNext(s, d.k, null, d.r); } },
  html(s, d) { const o = schAudOpen(s, d); return o ? infoTable([['회사', `${coFName(o.M.t, o.M.f)} · ${SR_SIZE[coTier(o.M.t, o.M.f)]}`], ['남은 연습생 자리', `${coTrFree(s, o.M.t, o.M.f)}명`]]) : ''; },
  // 학교마다: 학교 · 등급 · 지원자 (무대에 선 학생 수) · 함께 온 회사 → 보낼 사람 (이름 아래 원래 스카우트) · 참가 안 함. 처음엔 아무것도 찍지 않는다 (모든 학교를 골라야 확정)
  form(s, d) {
    const o = schAudOpen(s, d), F = [];
    if (!o) return F;
    for (const sc of o.L) {
      const n = (o.On[sc.id] || []).length, w = schAudWith(s, sc, d.k);
      F.push({ type: 'head', grid: 'w', label: `${sc.n} · ${SR_TIER[schTier(sc)]} · ${n ? `지원자 ${n}명` : '지원자 없음'}${w.length ? ` · 함께 ${w.join(' · ')}` : ''}` });
      if (!n) continue;
      for (const x of o.P) F.push({ k: 'sc_' + sc.id, type: 'radio', v: x.id, label: x.n, sub: `스카우트 ${Math.floor(x.lv)}` });
      F.push({ k: 'sc_' + sc.id, type: 'radio', v: '-', label: '참가 안 함' });
    }
    return F;
  },
  //   v386: 한 사람이 두 곳 이상이면 '업무 과중 · 이름' (풀이는 백과사전 — v385 시안 8)
  sum: (s, d, v) => { const c = {}; for (const k in v) if (k.startsWith('sc_') && v[k] && v[k] !== '-') c[v[k]] = (c[v[k]] || 0) + 1; const N = Object.keys(c).filter(id => c[id] >= 2).map(id => (s.people[id] || {}).name).filter(Boolean); return Object.values(c).some(n => n >= 2) ? [CO_OV_W].concat(N).join(' · ') : ''; },
  sumWarn: true,
  submitT: () => '파견 확정',
  fbtn: (s, d) => [{ t: '이번 회차 참가 안 함', no: 1, f: s => { schAudNext(s, d.k, null, d.r); return `${schAudRN(d.r)} 교내 연합 오디션에 참가하지 않았다.`; } }],
  //   봇: 정확도 합이 가장 큰 나눔 (플레이어처럼 한 사람을 여러 곳에도 — 세계 회사 · CEO는 v386부터 한 사람 한 곳)
  sim(s, d) { const o = schAudOpen(s, d), v = {}; if (!o) return v; const L = o.L.filter(sc => (o.On[sc.id] || []).length), B = schAudBest(o.P, L); for (const sc of L) v['sc_' + sc.id] = (B[sc.id] && B[sc.id].id) || '-'; return v; },
  // 확정: 보낸 사람이 학교마다 최종 후보를 골라 온다 (그 사람의 눈 — 한 사람이 여러 곳이면 깎인 눈). 후보만 환생을 미리 정한다 (표에서 본 값 = 들어온 사람의 값)
  submit(s, d, v) {
    const o = schAudOpen(s, d);
    if (!o) { schAudNext(s, d.k, null, d.r); return {}; }
    const send = {};
    for (const sc of o.L) {
      if (!(o.On[sc.id] || []).length) continue;
      const x = v['sc_' + sc.id];
      if (!x) return { err: `${sc.n}에 보낼 사람을 골라 주세요` };
      if (x !== '-' && o.P.some(z => z.id === x)) send[sc.id] = x;
    }
    const ids = Object.keys(send);
    if (!ids.length) { schAudNext(s, d.k, null, d.r); return { log: `${schAudRN(d.r)} 교내 연합 오디션에 참가하지 않았다.` }; }
    const c = {}, Z = schAudZ(s), y = calY(s), A = TP.age.idol, p = { s: {}, f: {}, pick: [] };
    for (const sid of ids) c[send[sid]] = (c[send[sid]] || 0) + 1;
    for (const sid of ids) {
      const x = o.P.find(z => z.id === send[sid]), E = schAudE(x.lv, c[x.id]);
      p.s[sid] = [x.id, E];
      //   회차 · 회사 · 학교 · 보낸 사람의 눈으로 정한 난수 (확정 전 저장을 불러와 같게 보내면 같은 후보 · 같은 환생 — Codex 검수)
      const T = npcSeeded(`${s.w.id}:sauf:${d.r}:${d.k}:${sid}:${E}`, () => { const L = schAudTop(s, o.On[sid], schAudA(E), Z, schAudN()); for (const [r] of L) tpSoulPre(s, r); return L; });
      for (const [r] of T) if (y - r.by >= A[0] && y - r.by <= A[1] && schCur(s, r, 0) === s.w.S[sid]) p.f[r.id] = sid;
    }
    s.w.ua.p[d.k] = p;
    queueEv(s, 'sch_aud_pick', 0, { r: d.r, k: d.k }, true);
    return { log: `「${coFName(o.M.t, o.M.f)}」 ${schAudRN(d.r)} 교내 연합 오디션에 ${ids.map(sid => `${s.w.S[sid].n} ${o.P.find(z => z.id === send[sid]).n}`).join(' · ')}을 보냈다.` };
  },
});
// 지원자 창이 유효한가: { M, p 파견 기록, R 후보 (아직 풀에 있고 기획사 밖), free 남은 자리 }
function schAudPk(s, d) {
  const ua = s.w && s.w.ua, p = ua && ua.r === d.r ? ua.p[d.k] : null, M = p ? schPaMeOf(s, d.k) : null;
  if (!M || !p || s.army || !schPaDirK(M)) return null;
  const R = s.tp.L.filter(r => p.f[r.id] && !r.ag && wPick(s, r.id, r, 'tr'));
  return R.length ? { M, p, R, free: Math.max(0, coTrFree(s, M.t, M.f)) } : null;
}
E({
  id: 'sch_aud_pick', cat: '교내 오디션', tag: 'career', wide: true,
  title: (s, d) => `${schAudRN(d.r)} 교내 연합 오디션`,
  cond: s => !!(s.w && schOn(s)),
  init(s, d) { if (!schAudPk(s, d)) { d.skip = true; schAudNext(s, d.k, undefined, d.r); } },
  html(s, d) {
    const o = schAudPk(s, d);
    if (!o) return '';
    const On = schAudOn(s), P = schAudMP(s, o.M);
    return infoTable(Object.keys(o.p.s).map(sid => { const sc = s.w.S[sid], x = P.find(z => z.id === o.p.s[sid][0]), w = schAudWith(s, sc, d.k); return [sc.n, `${x ? x.n : '보낸 사람'} · 지원자 ${(On[sid] || []).length}명${w.length ? ` · 함께 ${w.join(' · ')}` : ''}`]; }).concat([['남은 연습생 자리', `${o.free}명`]]));
  },
  // 표: 학교 탭 (전체 · 학교마다) · 그 학교에 보낸 사람의 눈으로 본 레벨 범위 · 성장성 (발휘 스카우트가 낮으면 '수준이 너무 낮다') · 외모 · 스타성 · 기록 (대회 상)
  tbl(s, d) {
    const o = schAudPk(s, d);
    if (!o) return { cols: [], rows: [] };
    const ys = schYr(s), MP = schAudMP(s, o.M), V = {}, vw = sid => V[sid] || (V[sid] = schAudV(o.p.s[sid][0], o.p.s[sid][1])), n = {}, ks = ['vocal', 'rap', 'dance', 'variety'];
    const cols = [['n', '이름'], ['g', '성별'], ['a', '나이'], ['sc', '학교'], ['gr', '학년'], ['dp', '학과']].concat(ks.map(k => [k, SKILLS[k].n, 1]), [['lk', '외모'], ['st', '스타성'], ['aw', '기록']]);
    const rows = o.R.map(r => {
      const sid = o.p.f[r.id], sc = s.w.S[sid], v = vw(sid), x = schAudX(s, r), gr = ys - r.hs[2] + 1, dn = SCH_D[r.hs[1]] ? SCH_D[r.hs[1]].d.n : '-', aw = (r.aw || []).slice().sort((a, b) => a % 10 - b % 10 || b - a);
      n[sid] = (n[sid] || 0) + 1;
      const c = { n: [x.name, x.name + soulTag(x)], g: [gNn(x), gNn(x)], a: [pAge(s, x), `${pAge(s, x)}세`], sc: [sc.n, sc.n], gr: [gr, `${gr}학년`], dp: [dn, dn], lk: coCellTal(x.tal.looks), st: coCellG(grade5(v, x.tal.star, 'pot')), aw: [aw.length ? 10 - aw[0] % 10 : 0, aw.length ? srAwLine(aw[0]) + (aw.length > 1 ? ` 외 ${aw.length - 1}` : '') : '-'] };
      for (const k of ks) { const l = coCellLv(v, x, k, false); potPair(c, k, l[0], l[1], potTok(v, x, k, false, v.E < SCH_AU.unk)); }
      const by = MP.find(z => z.id === o.p.s[sid][0]);
      return { k: r.id, tab: sid, by: by ? [by.n] : [], on: (o.p.pick || []).includes(r.id), cells: c };
    });
    const tabs = [['', `전체 ${rows.length}`]].concat(Object.keys(o.p.s).filter(sid => n[sid]).map(sid => [sid, `${s.w.S[sid].n} ${n[sid]}`]));
    return { cols, rows, sort: ['a', 1], flt: true, tabs, cnt: { n: '선택', max: o.free, u: '명' } };
  },
  form: (s, d) => { const o = schAudPk(s, d); return (o ? o.R : []).map(r => ({ k: r.id, type: 'check', label: r.n })); },
  submitT: () => '선발 확정',
  fbtn: (s, d) => [{ t: '아무도 뽑지 않음', f: s => { const o = schAudPk(s, d); addLog(s, `${schAudRN(d.r)} 교내 연합 오디션에서 아무도 지목하지 않았다.`, 'career'); schAudNext(s, d.k, o ? Object.assign(o.p, { pick: [] }) : undefined, d.r); return ''; } }],
  //   봇: 그 학교에 보낸 사람의 눈으로 보이는 점수가 높은 차례로 세 명까지 (CEO와 같게)
  sim(s, d) { const o = schAudPk(s, d), v = {}; if (!o) return v; for (const [r] of o.R.map(r => { const q = o.p.s[o.p.f[r.id]]; return [r, ceoVis(s, schAudX(s, r), false, schAudV(q[0], q[1]))]; }).sort((a, b) => b[1] - a[1]).slice(0, Math.min(3, o.free))) v[r.id] = true; return v; },
  // 확정: 자리만큼만 (경합에서 놓칠 것을 어림해 넘겨 고르지 못한다). 지목한 줄을 먼저 남기고 마감 (결과 소식이 그 뒤에)
  submit(s, d, v) {
    const o = schAudPk(s, d);
    if (!o) { schAudNext(s, d.k, undefined, d.r); return {}; }
    const L = o.R.filter(r => v[r.id] && v[r.id] !== 'false');
    if (L.length > o.free) return { err: `남은 연습생 자리가 ${o.free}명뿐이에요` };
    addLog(s, L.length ? `${schAudRN(d.r)} 교내 연합 오디션에서 ${josa(L.map(r => r.n).join(', '), '을를')} 지목했다.` : `${schAudRN(d.r)} 교내 연합 오디션에서 아무도 지목하지 않았다.`, 'career');
    o.p.pick = L.map(r => r.id);
    schAudNext(s, d.k, o.p, d.r);
    return {};
  },
});
// 결과: 들어온 학생 (정확한 지금 레벨) · 다른 회사를 고른 학생 (고른 회사) · 제의를 받아들이지 않은 학생
E({
  id: 'sch_aud_res', cat: '교내 오디션', tag: 'career', wide: true, keepPop: true,
  title: (s, d) => `${schAudRN(d.r)} 교내 연합 오디션 결과`,
  html(s, d) {
    const L = d.L || [], M = schPaMeOf(s, d.k), nIn = L.filter(z => z.o === 'in').length, nNo = L.filter(z => z.o === 'no').length;
    return infoTable([['들어옴', `${nIn}명`], ['다른 회사로', `${L.length - nIn - nNo}명`], ['제의를 받아들이지 않음', `${nNo}명`]].concat(M ? [['남은 연습생 자리', `${Math.max(0, coTrFree(s, M.t, M.f))}명`]] : []))
      + infoTable(L.map(z => [z.n, `${z.sc} · ${z.o === 'in' ? `연습생으로 들어옴${z.lv ? ' · ' + z.lv : ''}` : z.o === 'no' ? '제의를 받아들이지 않았다' : `${z.o}${jo(z.o, '을를')} 골랐다`}`]));
  },
  ch: () => [{ t: '확인', f: () => '' }],
});


// ───── v311: 학교 사건의 친구는 세계에 실제로 있는 같은 반 · 같은 나이 아이 (14-4) ─────
// 사용자 (14-4 계획 — "친구와 선생님이 실제 사람이에요"): 단짝 · 전학 간 학교 친구 · 학원 친구 · 첫사랑 · 고백해 온 학생을 즉석으로 만들지 않고, 같은 반 · 같은 나이의 실제 사람으로
//   후보는 풀(s.tp.L)의 한국 아이 (기획사 연습생 · 이미 진짜 사람인 아이 · 세상을 떠난 사람은 빼고). 고르는 곳 w:
//     'cls' 같은 반 (고등학생 — 학교 · 학과 · 학년 · 반이 같은 아이) → 옆 반 → 같은 나이 · 'grd' 옆 반 (같은 학교 같은 학년) → 같은 반 → 같은 나이
//     'acad' 학원 친구 (같은 나이 가운데 그 특기 k를 배우는 아이) → 같은 나이 · 그 밖은 같은 나이 (나와 같은 해에 태어난 아이)
//   같은 나이 아이가 풀에 없으면 (10살 아래 — 풀은 10살부터) 그 해에 태어난 아이를 세계에 새로 들인다 (tpKid — 꿈은 해마다 들어오는 아이와 같은 몫. 고르지 않은 아이는 세계에 그대로 남아 자란다)
//   후보 { id, g, name, trait, look, w(고른 곳) }. 풀이 없는 예전 세계는 예전처럼 이름만 지어 둔다 (id 없음)
//   일반고 학생(학교 기록이 없다)의 같은 반 · 옆 반은 지금 24곳 학교에 다니지 않는 같은 나이 아이 (켄고 검수: 예고 학생이 '같은 반'으로 왔다)
function kidFrPool(s) { return s.tp.L.filter(r => !r.m && !r.ag && r.st !== 2 && !s.people[r.id]); }
function kidFrC(s, gs, o) {
  o = o || {};
  if (!tpOn(s)) return gs.map(g => ({ g, name: genName(g), trait: U.pick(TRAITS).id, look: U.pick(g === '여' ? LOOKS_F : LOOKS_M) }));
  const p = me(s), x = meSchNow(s), h = x && x.h, P = kidFrPool(s), ex = new Set(), gen = !h && s.edu.hsIn && !s.edu.graduated && (o.w === 'cls' || o.w === 'grd');
  const age0 = P.filter(r => r.by === p.by && !(gen && r.hs && schGr(s, r) >= 1 && schGr(s, r) <= 3));
  const cls = h ? P.filter(r => r.hs && r.hs[0] === h[0] && schGr(s, r) === x.g) : [], inC = r => r.hs[1] === h[1] && r.hs[4] === h[4];
  const T = { cls: () => cls.filter(inC), grd: () => cls.filter(r => !inC(r)), acad: () => age0.filter(r => r.sk[o.k]), age: () => age0 };
  const order = o.w === 'cls' ? ['cls', 'grd', 'age'] : o.w === 'grd' ? ['grd', 'cls', 'age'] : o.w === 'acad' && o.k ? ['acad', 'age'] : ['age'];
  return gs.map(g => {
    let r = null, w = 'new';
    for (const t of order) { if (t !== 'acad' && t !== 'age' && !h) continue; const L = T[t]().filter(z => z.g === g && !ex.has(z.id)); if (L.length) { r = U.pick(L); w = t; break; } }
    if (!r) { const K = tpMk()[0][1]; r = tpKid(s, U.wpick(K, k => tpKidN(k, null)), g, calY(s) - p.by, null); }
    ex.add(r.id);
    return { id: r.id, g: r.g, name: r.n, trait: r.tr, look: tpLook(r), w };
  });
}
// 고른 후보를 진짜 사람으로 (풀 기록 그대로 — 이름 · 얼굴 · 성격 · 재능 · 특기 · 학교 · 상)
//   켄고 검수: 풀을 떠나면(tpMate처럼) 그 뒤로 자라지 않고 학교 일(시험 · 장학금 · 졸업 · 입시)에서도 빠졌다 → 세계의 아이로 풀에 그대로 두고 (kp),
//     풀 · 학교는 그 기록을 예전처럼 키우고 (schEach · schPpl), 진짜 사람은 달마다 그 기록대로 맞춘다 (kidFrSync). 풀을 떠날 때(19살 — tpLeave) 진짜 사람으로만 남는다
//     기획사 오디션 · 캐스팅 · 데뷔는 지금처럼 진짜 사람을 데려가지 않는다 (14-10)
//   환생은 정하지 않는다 (이름 · 성격을 먼저 보여 주므로 — 예전에도 이름이 정해진 사람은 환생으로 보지 않았다, person.js soulMaybe)
//   그사이 이미 진짜 사람이 됐으면 그 사람을 (켄고 검수: 같은 아이가 둘 생겼다). 풀에서 이미 떠났거나 예전 저장의 후보(id 없음)면 예전처럼 그 이름 · 성격 · 얼굴로 만든다
function kidFrMk(s, c, o) {
  if (c.id && s.people[c.id]) return s.people[c.id];
  const r = c.id && tpOn(s) ? s.tp.L.find(z => z.id === c.id) : null;
  if (!r) return makePerson(s, Object.assign({ g: c.g, name: c.name, trait: c.trait, look: c.look, age: age(s) }, o));
  if (r.so == null) r.so = 0;
  const n = tpMakeP(s, r, o);
  tpReal(s, n, r);
  n.kp = 1; r.ret = 1; // v445: 친구가 돼도 그 아이의 길을 간다 (rel.js wLive)
  return n;
}
// 진짜 사람을 풀 기록대로 (특기 [레벨, 한계] · 학교 · 상). 가장 높았던 레벨(best)은 내려가지 않게
function kidFrSet(n, r) {
  for (const k in r.sk) { const v = r.sk[k]; if (!n.sk[k]) n.sk[k] = { lv: v[0], best: v[0], pot: v[1], potUp: 1 }; else Object.assign(n.sk[k], { lv: v[0], best: Math.max(n.sk[k].best || 0, v[0]), pot: v[1] }); }
  if (r.hs) n.hs = r.hs.slice();
  if (r.aw) n.aw = r.aw.slice();
}
// 달마다 (game.js tick — 풀 · 학교 다음): 세계의 아이인 친구를 그 기록대로. 기록이 풀에 없으면 (다른 길로 떠남) 진짜 사람으로만 남는다
function kidFrSync(s) {
  if (!tpOn(s)) return;
  let K = null;
  for (const id in s.people) if (s.people[id].kp) (K = K || []).push(s.people[id]);
  if (!K) return;
  const M = new Map(s.tp.L.map(r => [r.id, r]));
  for (const n of K) { const r = M.get(n.id); if (r) kidFrSet(n, r); else delete n.kp; }
}

// ───── v312: 예전 저장의 고등학생을 학교 24곳으로 (14-4) ─────
// 사용자 (14-4 계획): 예전 저장의 학생을 맞는 학교로 (미술과 → 만화애니메이션고 만화창작과)
//   v308 전 고등학교(예전 events.js hs_choice — 이름뿐인 '예술고 ○○과' · '특성화고 방송영상과')에 다니거나 붙은 주인공을 그 학과가 있는 학교로 옮긴다 (학교 세계가 선 뒤 한 번 — 학교 기록 hs가 생기면 다시 하지 않는다)
//   학교: 그 종류 학교 가운데 지금 실력으로 붙을 만한 곳(meSchP 50% 이상 — 작년 합격선 · 형편 밖 학교는 장학금 문턱으로, NPC 입시와 같은 문턱) 중 명성이 가장 높은 곳.
//     붙을 만한 곳이 없으면 가능성이 가장 높은 곳 (이미 붙어서 다니던 학생이라 어디든 간다). 장학금은 입학처럼 작년 장학금 문턱으로 (형편 하위는 반액감이면 전액)
//   반: 그해 반 나누기를 이미 했으면 같은 학과 반 가운데 하나 (없으면 새 반), 아직이면 3월 반 나누기(schEnter)가 나눈다
//   예전 학과 배율(hsBonus 1.25) · 예술고 레슨비(artFee)는 v308 규칙(학교 수업 · 형편)으로 바뀐다
const SCH_OLD = { '예술고 실용음악과': ['mus', 'pm'], '예술고 연극영화과': ['act', 'th'], '예술고 무용과': ['mus', 'pd'], '예술고 미술과': ['ani', 'cm'], '특성화고 방송영상과': ['brd', 'bv'] };
function meSchOld(s) {
  const e = s.edu, p = me(s), o = e && SCH_OLD[e.hs];
  if (!o || !p || p.hs || e.graduated || !s.w.sf) return;
  //   입학 전인지는 학년으로 (켄고 검수: 아주 예전 저장은 15살 고1의 hsIn이 꺼져 있다)
  const sy = schoolYear(s), pre = sy === 9;
  if (!pre && (sy < 10 || sy > 12)) return;
  const ye = pre ? schYr(s) + 1 : schYr(s) - (sy - 10), D = SCH_D[o[1]], r = meSchRec(s);
  const O = Object.values(s.w.S).filter(sc => sc.ty === o[0]).map(sc => ({ sc, q: meSchP(s, sc, D.d, r) }));
  if (!O.length) return;
  const ok = O.filter(x => x.q.p == null || x.q.p >= 0.5);
  const b = ok.length ? ok.sort((x, y) => y.sc.fm - x.sc.fm)[0] : O.sort((x, y) => (y.q.p || 0) - (x.q.p || 0) || x.sc.fm - y.sc.fm)[0];
  const sc = b.sc, q = schAdQ(sc, o[1]), S = b.q.S, wt = schWealthT(r);
  const j = q && q[2] != null && S >= q[2] ? 2 : q && q[1] != null && S >= q[1] ? (wt === 1 ? 2 : 1) : 0;
  const h = [sc.id, o[1], ye, j];
  if (!pre && s.w.ey >= ye) {
    const C = {};
    let mx = 0;
    schEach(s, (z, id) => { if (z.hs[0] !== sc.id || z.hs[2] !== ye || z.hs[4] == null || z.st === 2 || id === s.me) return; mx = Math.max(mx, z.hs[4]); if (z.hs[1] === o[1]) C[z.hs[4]] = (C[z.hs[4]] || 0) + 1; });
    const K = Object.keys(C).map(Number).sort((x, y) => C[x] - C[y]);
    h[4] = K.length ? K[0] : mx + 1;
  }
  const old = e.hs;
  p.hs = h;
  e.hs = `${sc.n} ${D.d.n}`; e.hsBonus = D.d.k.filter(k => k !== 'study');
  delete s.flags.artFee;
  meSchNews(s, `다니${pre ? '게 될' : '던'} ${josa(old, '은는')} 이제 ${sc.n} ${D.d.n}${pre ? '' : ` ${sy - 9}학년${h[4] ? ` ${h[4]}반` : ''}`}이다.${j ? ` ${j === 2 ? '전액' : '반액'} 장학생이다.` : ''}`);
}
// v312: 방송사 공채 가산점 (앞으로-할-일 14-3 '사용자가 정한 것' — 사용자: "성우 추가"): 방송영상고 방송연예과 졸업생은 개그맨 공채 +3점, 연극영화과 · 방송연예과 졸업생은 성우 공채 +3점
//   졸업한 고등학교 기록(hs — 학과)으로. 합격 가능성의 점수(audP)에 더한다 (video.js variety_gong · anime.js voAudP)
const SCH_GB = { n: 3, gong: ['be'], vo: ['th', 'be'] };
function schGradB(s, k) { const p = me(s), h = p && p.hs; return h && s.edu.graduated && SCH_GB[k].includes(h[1]) ? SCH_GB.n : 0; }
function schGradBH(s, k) { const b = schGradB(s, k); return b ? ` · ${SCH_D[me(s).hs[1]].d.n} 졸업 가산점 +${b}점` : ''; }
// ───── v355: 학교 제휴 빈자리 경쟁 · 제휴 수 한도 (14-7 여섯째) ─────
// 사용자 (2026-12-14 — 기획-v355.md · 시안 3장을 보고): "1. 1 2. 1 3. 1 4. 1 5. 1 6. 2 … 8. 제휴 찾는 건 3월(새 학년 시작)이 아니고 1월(직전 학년 끝)로 바꿔줘"
//   학교 · 회사마다 제휴 수 한도 (sch: 학교 종류 × 등급 schTier · co: 회사 크기 — 첫 어림, 14-11에서 맞춤)
//   해마다 1월 (1월 회사 평가 뒤 — game.js wcoNewYear가 먼저): 빈 자리와 기간이 끝난 제휴를 두고 서로 원하는 짝 (입시 schDA와 같은 차례 맞추기 — 회사가 바라는 차례로 제안하고, 학교는 남은 자리만큼 마음에 드는 회사를 붙잡는다)
//   크기는 한 단계 차이까지 (같은 크기가 유리) · yr년마다 다시 살핀다 (지금 제휴는 덤을 안고 다시 겨룬다 — 그대로 뽑히면 조용히 이어 간다)
//   끝나는 까닭 (why): 0 문 닫음 (그 자리에 바로 새 회사가 서도 — 새 회사는 다시 겨룬다) · 1 기간 만료 (다른 회사에 밀림) · 2 성과 없음 (음악만 — 기간 동안 그 학교에서 연습생을 한 명도 못 데려감. 연습생 자리가 꽉 찬 해는 세지 않는다)
//     · 3 크기 두 단계 어긋남 (곧바로) · 4 한도 (학교 등급이 내려가거나 회사가 줄어 자리가 모자람 — 기간이 끝날 때)
//   내가 대표로 맡은 회사 (wcoMine)는 겨루지도 끝나지도 않는다 (내 회사가 겨루는 것은 v357). 소식은 내 학교 (🏫)와 내가 소속된 회사 (📰)만 (사용자 답 6)
//   배우 · 영상 · 애니 제휴는 아직 화면에만 (실제 효과는 따로 한 버전에서 세계와 나 같은 식으로 — 사용자 답 2)
//   새 칸: sc.pm { 열쇠: [시작 해, 끝 해, 지난 기간 성과 없음 1, 이번 기간에 연습생 자리가 있던 해 수 (음악 — schAud)] } · sc.ph 지난 제휴 [[시작 해, 끝난 해, 열쇠, 그때 이름, why]] (최근 h줄)
//     · s.w.pay 짝짓기를 마친 해 · s.w.pa0 (0 새 세계 — 처음 짝짓기 남음 · 1 끝. 없으면 예전 저장)
// v360 (사용자 2026-12-16 — 기획-v360.md ③): 회사 한도 대형 3곳 ("제휴 한도를 대형 3곳으로 변경 ㄱㄱ" — 세계 회사도) · 내가 세운 회사 · 맡은 회사도 1월에 겨룬다 (schPaMe · schPaV)
//   직접 운영하는 분야는 1월 신청 창 (sch_pa_apply — 자동 없음: "제휴 신청은 자동 없이 고정 이벤트로") · 전문 CEO가 맡은 분야는 CEO가 세계 회사와 같은 식으로
//   s.w.paPick { y 해, k { 열쇠: [학교 id … 지망 차례] } } — 신청 창을 다 마치면 짝짓기를 한 번 돌리고 지운다 · s.w.meCoN 내가 세운 회사에 준 마지막 번호 (F.meId)
const SCH_PA = {
  sch: { mus: [0, 1, 2, 3], act: [0, 1, 2, 3], brd: [0, 2, 3, 4], ani: [0, 2, 3, 4] }, co: [0, 1, 2, 3], yr: 3, h: 6, nr: [0.55, 0.9], hy: 5, pick: 3,
  why: ['문 닫음', '기간 만료', '성과 없음', '크기 어긋남', '한도', '학교 폐교'], // v437: 5
  //   운영 성향마다 (td: 회사가 새 학교를 찾을 가능성 — 기조도 곱함 · tdS: 학교가 보는 눈)
  td: { tr: 1.25, lg: 1.15, ag: 1.05, st: 0.75, lo: 0.85 }, tdS: { tr: 1.1, lg: 1.1, st: 0.85 },
  //   회사 특징 → 맞는 학교 특색 (특기)
  con: {
    '보컬 명가': ['vocal'], '보컬 그룹': ['vocal'], '감성 발라드': ['vocal'], '퍼포먼스 명가': ['dance'], '걸크러시': ['dance'], '힙합 명가': ['rap'], '힙합': ['rap'], '밴드 사운드': ['guitar'], '자체 제작': ['compose'],
    '연기파 배우': ['acting'], '드라마 전문': ['acting'], '아역 전문': ['acting'], '톱스타 관리': ['acting'], '연극 출신': ['acting', 'script'], '영화 전문': ['acting', 'direct'],
    '대작 드라마': ['direct'], '상업 영화': ['direct'], '장르물': ['direct'], '작가주의 영화': ['direct'], '웹드라마': ['edit'], '단편·광고': ['edit'], 'OTT 시리즈': ['edit'],
    '극장판': ['art'], 'TV 시리즈': ['art'], '판타지 액션': ['art'], '광고·게임 영상': ['art'], '해외 합작': ['art'], 'SF': ['direct'], '일상·코미디': ['script'], '숏폼 애니': ['script'], '웹 애니': ['script'],
  },
};
// 회사 자리 → 제휴하는 학교 종류 (한국 음악 기획사 · 배우 · 모델 소속사 · 영상 · 애니 제작사만)
function schPaTyOf(sl) { return !sl || sl.mk !== 'kr' ? null : { music: 'mus', actor: 'act', prod: 'brd', ani: 'ani' }[sl.kd] || null; }
function schPaLim(sc) { const L = SCH_PA.sch[sc.ty]; return L ? L[schTier(sc)] + (sc.owCo ? 1 : 0) /* v436: 이사장의 회사 몫 */ : 0; }
function schPaCoLim(sl) { return schPaTyOf(sl) ? SCH_PA.co[sl.t] || 0 : 0; }
// 새로 맺거나 이어 갈 수 있는 회사: 기록이 있고, 문 닫을 차례 (s.w.cq)가 아니고, 파산 고비 (c.br · 빚이 한도를 넘음)가 아님
function schPaCoOK(s, k, sl, c) { return !!(sl && c && !sl.o.off && !c.br && !(c.m != null && wcoMoneyOK(sl) && -c.m > wcoLim(sl)) && !(s.w.cq || []).some(q => q[0] === k)); }
// ── v360: 내 회사 (기획서 후반부 2절) ──
//   제휴하는 분야: 기획사 → 실용음악 · 실용무용 예고 · 영상 제작사 → 방송영상고 · 애니 제작사 → 만화애니메이션고 (레이블 · 버츄얼 · MCN은 없다)
const SCH_PA_ME = { music: 'mus', video: 'brd', anime: 'ani' };
// 내가 세운 회사 (본사 · 자회사)의 번호: 처음 읽을 때 준다. 다시 쓰지 않는다 (정리하고 다시 차리면 새 번호 — 옛 회사의 제휴 · 영입 기록이 넘어오지 않게)
//   번호는 세계에 센다 (s.w.meCoN — 자녀로 이어 해도 세계가 이어지니 부모 회사 번호와 겹치지 않게. 조언자)
function coMeId(s, t, f) { const F = t && t.f && t.f[f]; if (!F) return 0; if (!F.meId) { const W = s.w || s; F.meId = W.meCoN = (W.meCoN || 0) + 1; } return F.meId; }
// v466: 자녀로 이어 할 때는 heir.js coHandover가 새 자리 열쇠로 옮긴다 (schPaRekey. 세계에 빈자리가 없어 문을 닫을 때만 끝난다)
// 열쇠: 내가 세운 회사 'me:번호' · 내가 대표로 맡은 세계 회사는 원래 열쇠 (본사만 — 맡은 회사는 자회사를 세우지 못한다)
function schMeKey(s, t, f) {
  if (!t || !t.f || !t.f[f]) return null;
  if (t.hire) return f === coMainF(t) && typeof wcoKeyOf === 'function' ? wcoKeyOf(t.name) : null;
  return 'me:' + coMeId(s, t, f);
}
// 지금 운영 중인 내 회사 가운데 학교 제휴를 하는 분야 [{ k, t, f, ty }]
function schPaMe(s) {
  if (typeof coOn !== 'function' || !s.tracks || !coOn(s)) return [];
  const t = coT(s), o = [];
  if (!t || t.st !== 'active') return o;
  for (const f of coFields(t)) {
    const ty = SCH_PA_ME[f], k = ty ? schMeKey(s, t, f) : null;
    if (!k || (t.hire && !(wcoMine(s, k) && schPaTyOf(wcoSlot(k)) === ty))) continue; // 맡은 회사: 실제 세계 자리와 분야가 맞을 때만 (기획서 후반부 3-2)
    o.push({ k, t, f, ty });
  }
  return o;
}
function schPaMeOf(s, k) { return k ? schPaMe(s).find(x => x.k === k) || null : null; }
// 직접 운영하는 분야 (전문 CEO가 없음)
function schPaDirK(M) { return !!M && !coCeo(M.t, M.f); }
// 회사 이름 (세계 · 내 회사 · 문 닫은 내 회사는 빈 글)
function schPaCoN(s, k) { const M = schPaMeOf(s, k); if (M) return coFName(M.t, M.f); if (String(k).startsWith('me:')) return ''; const sl = wcoSlot(k); return sl && !sl.o.off ? sl.n : ''; }
// 설득력 (v395): 본부장과 대표 (전문 CEO면 CEO) 가운데 더 높은 쪽 (company.js coPers) — 세계 회사 (worldco.js wcoPers)와 같은 식
function schPaMePers(s, t, f) { return coPers(s, f); }
// 제휴를 겨루는 회사의 값 { sl 자리 (n · t 크기 · kd · mk · o.con), c (r 평판 · td 성향 · st 기조 · ly 지난해 영업 손익), ok 신청할 수 있음, ps 설득력, me 내 회사 분야 }
//   세계 회사는 세계 기록 그대로 · 내 회사는 지금 회사 값 (맡은 회사의 특징은 원래 세계 자리 것 · 지난해 손익은 맡기 전 세계 장부까지 — coEvalYear와 같게)
function schPaV(s, k) {
  const M = schPaMeOf(s, k);
  if (!M) { if (String(k).startsWith('me:')) return null; const sl = wcoSlot(k), c = s.w.C[k]; return sl && c ? { sl, c, ok: schPaCoOK(s, k, sl, c), ps: typeof wcoPers === 'function' ? wcoPers(s, k) : 0, me: null } : null; }
  const { t, f } = M, F = t.f[f], s0 = t.hire ? wcoSlot(k) : null, hc = t.hire ? s.w.C[k] : null, y = calY(s), Ly = F.lastY;
  const ly = Ly && Object.keys(Ly).length ? coEvLy(Ly) + (hc && hc.tk === y - 1 ? (hc.bi || 0) - (hc.be || 0) : 0) : null;
  const sl = { n: coFName(t, f), t: F.tier, kd: s0 ? s0.kd : CO_WKD[f], mk: 'kr', o: { con: s0 ? s0.o.con : null, off: false } };
  const c = { r: F.rep || 0, td: coFieldTd(s, t, f), st: 0, ly, y0: hc && hc.y0 != null ? hc.y0 : null };
  const ok = !F.br && !(-(F.money || 0) > coLim(t, f)) && !(t.hire && (s.w.cq || []).some(q => q[0] === k));
  return { sl, c, ok, ps: schPaMePers(s, t, f), me: M };
}
// 내 회사의 영입 기록 (학교 au의 세 번째 칸): 세운 회사는 열쇠 그대로 · 맡은 회사는 세계 기획사 번호 (세계 기록과 이어지게)
function schPaAuId(k) { return String(k).startsWith('ag:') ? k.slice(3) : k; }
// 내 회사 오디션으로 연습생이 된 재학생도 학교 au에 (길 4 — 기획사 오디션 · 실적: schPaHit). ids: 뽑힌 사람 번호 (풀을 떠나기 전에 부른다)
// v361: how — 학교 au의 길 (일반 오디션 4 · 교내 연합 오디션 0)
function schMeIn(s, t, f, ids, how = 4) {
  if (!schOn(s) || !tpOn(s) || !SCH_PA_ME[f]) return;
  const k = schMeKey(s, t, f), nm = coFName(t, f);
  if (!k) return;
  //   Codex 검수: 세계 기획사 오디션 (schAgIn)처럼 학교 명성 실적도 (schAgPt — 한 사람 한 해 한 번)
  for (const id of ids) { const r = s.tp.L.find(x => x.id === id), sc = r ? schCur(s, r, 0) : null; if (sc) { (sc.au = sc.au || []).push([calY(s), how, schPaAuId(k), id, nm]); schAgPt(s, r); } }
}
// 실적: [y0, y1) 동안 그 학교에서 이 기획사로 간 연습생 수 (au — 교내 오디션 · 캐스팅 · 기획사 오디션 모두). 같은 자리의 옛 회사 몫은 빼고 — 지금 회사가 선 해부터 (조언자)
//   v360: 내가 세운 회사는 열쇠로 (번호를 다시 쓰지 않아 옛 회사 몫이 섞이지 않는다)
function schPaHit(s, sc, k, y0, y1) {
  if (k.startsWith('me:')) { let n = 0; for (const e of sc.au || []) if (e[2] === k && e[0] >= y0 && e[0] < y1) n++; return n; }
  if (!k.startsWith('ag:')) return 0;
  const id = k.slice(3), c = s.w.C && s.w.C[k], f = Math.max(y0, c && c.y0 != null ? c.y0 : y0), nm = wcoSlot(k) ? wcoSlot(k).n : null;
  let n = 0;
  //   Codex 검수: 같은 해에 문을 닫고 같은 자리에 새 회사가 서면 그해 옛 회사 몫이 넘어왔다 — 그때 이름 (au e[4])도 본다
  for (const e of sc.au || []) if (e[2] === id && e[0] >= f && e[0] < y1 && (e[4] == null || e[4] === nm)) n++;
  return n;
}
function schPaFit(sc, sl) { const F = SCH_PA.con[sl.o.con]; return !!F && F.some(k => (sc.ft || []).includes(k)); }
// 회사가 학교를 보는 점수: 명성 · 지난 실적 (음악) · 특색 · 크기 (같은 크기가 유리) · 이미 제휴가 있으면 덜 (큰 회사가 아래 학교 자리를 다 가져가지 않게) · 지금 제휴 덤 · 흔들림 (볼록 곡선 — 첫 어림)
function schPaCoP(s, k, sl, c, sc, hv, inc, y) {
  const st = schTier(sc), ct = sl.t, h = sl.kd === 'music' ? schPaHit(s, sc, k, y - SCH_PA.hy, y) : 0;
  let v = (0.25 + 0.75 * Math.pow(sc.fm / 100, 2)) * (1 + 0.5 * Math.pow(Math.min(h, 4) / 4, 2)) * (schPaFit(sc, sl) ? 1.25 : 1);
  v *= st === ct ? 1 : st > ct ? 0.85 : 0.6; // 같은 크기가 유리 (사용자 답 1)
  if (schPgOn(sc, 'in')) v *= RS.in[3]; // v431: 산학 실습
  if (hv) v *= st < ct ? 0.45 : 0.75;
  if (inc != null) v *= 1.2 + 0.25 * Math.pow(Math.min(inc, 3) / 3, 2);
  return v * PAR.po[schRmLv(sc, 'po') || 1] * (sc.br ? PAR.br : 1) * schPaNz(s, y, k, sc.id); // v434: 교장실 · 바닥난 학교 (schpa.js)
}
// 학교가 회사를 보는 점수: 평판 · 헤드헌터 (없으면 대표) 설득력 · 크기 (같은 크기가 유리) · 지난해 적자 · 성향 · 특색 · 지난 실적 (음악) · 이미 제휴가 있으면 덜 · 지금 제휴 덤 · 흔들림
function schPaScP(s, sc, k, sl, c, hv, inc, y, ps) {
  const st = schTier(sc), ct = sl.t, h = sl.kd === 'music' ? schPaHit(s, sc, k, y - SCH_PA.hy, y) : 0;
  const T = PAR.td[schPaTd(s, sc)] || PAR.n0; // v434: 교장의 성향 (schpa.js)
  let v = Math.pow(0.2 + 0.8 * Math.pow(c.r / 100, 2), T.r) * (0.85 + 0.35 * Math.min(1.5, ps != null ? ps : typeof wcoPers === 'function' ? wcoPers(s, k) : 0));
  v *= ct === st ? 1 : ct > st ? Math.pow(0.5, T.z) : 0.45; // 같은 크기가 유리 — 평판 곡선이 크기마다 1.7배쯤 벌어져서 (WCO.r0) 그보다 크게 (봇: 0.85면 하위 예고 자리를 중형 기획사가 다 가져갔다)
  v *= (c.ly != null && c.ly < 0 ? Math.pow(0.7, T.l) : 1) * (SCH_PA.tdS[c.td] || 1) * (schPaFit(sc, sl) ? Math.pow(1.2, T.f) : 1) * (1 + 0.4 * T.h * Math.pow(Math.min(h, 4) / 4, 2));
  if (hv) v *= 0.8;
  if (inc != null) v *= 1 + (0.2 + 0.2 * Math.pow(Math.min(inc, 3) / 3, 2)) * T.i;
  return v * schPaNz(s, y, sc.id, k);
}
// 제휴가 끝난다 (nm: 그때 회사 이름 — 문을 닫을 때는 바뀌기 전 이름 · quiet: 소식 없이)
function schPaEnd(s, sc, k, why, y, nm, quiet) {
  const p = sc.pm && sc.pm[k], co = nm || schPaCoN(s, k);
  sc.pa = sc.pa.filter(x => x !== k);
  if (sc.pm) delete sc.pm[k];
  const L = sc.ph = sc.ph || [];
  L.push([p ? p[0] : y, y, k, co, why]);
  if (L.length > SCH_PA.h) L.splice(0, L.length - SCH_PA.h);
  if (!quiet) schPaNews(s, sc, k, why, co);
}
// 소식 (why −1: 새로 맺음 · −2: 이어 감 (직접 운영하는 내 회사만)): 내 학교면 🏫, 내 회사 (세운 회사 · 맡은 회사)면 회사 기록, 아니면 내가 소속된 회사의 일일 때 📰 (문 닫음은 회사 소식이 따로 있다)
function schPaNews(s, sc, k, why, nm) {
  const M = schPaMeOf(s, k), sl = M || String(k).startsWith('me:') ? null : wcoSlot(k), co = nm || schPaCoN(s, k);
  if (!co) return;
  if (tcOn(s) && tcMySc(s) === sc && !s.army) { tcNews(s, why === -1 ? `${co}${jo(co, '이가')} ${sc.n}${jo(sc.n, '과와')} 제휴를 맺었다 (${SCH_PA.yr}년).` : why === -2 ? `${co}${jo(co, '이가')} ${sc.n}${jo(sc.n, '과와')} 맺은 제휴를 ${SCH_PA.yr}년 더 이어 간다.` : `${co}${jo(co, '과와')} ${sc.n}의 제휴가 끝났다 (${SCH_PA.why[why]}).`); return; } // v434: 플레이어가 일하는 학교
  const x = typeof meSchNow === 'function' ? meSchNow(s) : null;
  if (x && x.sc === sc) { if (why !== -2) meSchNews(s, why < 0 ? `${co}${jo(co, '이가')} 우리 학교와 제휴를 맺었다.` : `${co}${jo(co, '과와')} 맺은 제휴가 끝났다 (${SCH_PA.why[why]}).`); }
  else if (M) { const c = `「${co}」`; if (why) addLog(s, why === -1 ? `🤝 ${c}${jo(co, '이가')} ${sc.n}${jo(sc.n, '과와')} 제휴를 맺었다 (${SCH_PA.yr}년).` : why === -2 ? `🤝 ${c}${jo(co, '이가')} ${sc.n}${jo(sc.n, '과와')} 맺은 제휴를 ${SCH_PA.yr}년 더 이어 간다.` : `🤝 ${c}${jo(co, '과와')} ${sc.n}의 제휴가 끝났다 (${SCH_PA.why[why]}).`, 'career'); }
  else if (why && why !== -2 && sl && !sl.o.off && typeof wcoMeIn === 'function' && wcoMeIn(s, k)) addLog(s, why < 0 ? `🤝 ${co}${jo(co, '이가')} ${sc.n}${jo(sc.n, '과와')} 제휴를 맺었다.` : `🤝 ${co}${jo(co, '과와')} ${sc.n}의 제휴가 끝났다 (${SCH_PA.why[why]}).`, 'news');
}
// 회사가 문을 닫으면 (game.js coClose1 · coCloseOnly — 이름이 바뀌기 전에) 그 회사와 맺은 제휴가 모두 끝난다
function schPaGone(s, k, old) {
  if (!schOn(s)) return;
  for (const id in s.w.S) { const sc = s.w.S[id]; if ((sc.pa || []).includes(k)) schPaEnd(s, sc, k, 0, calY(s), old); }
}
// 한 종류의 학교와 그 분야 회사의 짝짓기 (init: 새 세계 처음 — 모두 새로, 소식 없이)
//   v360: 내 회사 (schPaMe)도 겨룬다 — 직접 운영하는 분야는 신청 창에서 고른 학교만 고른 차례로 (s.w.paPick), 전문 CEO가 맡은 분야는 세계 회사와 같은 식 (CEO 성향)
//     내 회사 열쇠는 세계 회사 뒤에 붙인다 (플레이어 회사가 없는 세계는 예전과 같은 난수 차례 — 맡은 세계 회사는 원래 자리 그대로)
//     맡은 세계 회사도 이제 기간이 끝나면 다시 겨룬다 (예전에는 맡는 동안 멈춰 있었다 — 기획서 후반부 3-1)
//   v434: pb — 플레이어 교장의 심사 표를 만들려고 소식 없이 미리 돌려 본다 (우리 학교를 지망에 넣은 회사를 적는다 — schpa.js schPaApp) · s.w.paPr — 플레이어 교장이 정한 받을 차례 (표에 없는 회사는 받지 않는다)
//     우리 학교는 첫 번째 짝짓기에서 받은 회사도 두 번째에서 더 앞 차례의 회사가 오면 밀어낸다 (밀려난 회사는 다음 지망으로)
function schPaRun(s, y, ty, init, pb) {
  const L = Object.values(s.w.S).filter(sc => sc.ty === ty), K = wcoKeys().filter(k => s.w.C[k] && schPaTyOf(wcoSlot(k)) === ty);
  if (!init) for (const x of schPaMe(s)) if (x.ty === ty && !K.includes(x.k)) K.push(x.k);
  const hv = {}, inc = {}, ban = {}, V = {}, PK = s.w.paPick && s.w.paPick.y === y ? s.w.paPick.k || {} : {}, v = k => k in V ? V[k] : (V[k] = schPaV(s, k));
  //   ① 기간이 남은 제휴는 그대로. 기간이 끝난 제휴는 다시 겨루러 (이어 갈 수 없는 회사 · 성과 없는 기획사는 여기서 끝)
  for (const sc of L) {
    const pm = sc.pm = sc.pm || {};
    for (const k of sc.pa.slice()) {
      const p = pm[k] || (pm[k] = [y - SCH_PA.yr, y, 0]);
      if (y < p[1]) { hv[k] = (hv[k] || 0) + 1; continue; }
      if (!v(k) || !v(k).ok) { if (pb && pb.id === sc.id) pb.out.push(k); schPaEnd(s, sc, k, 1, y, null, !!pb); continue; }
      if (k in PK && !PK[k].includes(sc.id)) { if (pb && pb.id === sc.id) pb.out.push(k); schPaEnd(s, sc, k, 1, y, null, !!pb); continue; } // 신청 창에서 연장하지 않은 학교는 기간 만료 (Codex 검수: 성과 없음을 먼저 굴리지 않는다)
      const h = schPaHit(s, sc, k, Math.max(p[0], p[1] - SCH_PA.yr), y); // 이번 기간만 (Codex 검수: 처음 맺은 해부터 세면 첫 기간 실적으로 성과 없음을 계속 피했다)
      if (ty === 'mus' && !h && p[3] && U.chance(SCH_PA.nr[p[2] ? 1 : 0])) { if (pb && pb.id === sc.id) pb.out.push(k); schPaEnd(s, sc, k, 2, y, null, !!pb); ban[sc.id + '|' + k] = 1; continue; }
      (inc[sc.id] = inc[sc.id] || {})[k] = h;
      sc.pa = sc.pa.filter(x => x !== k);
    }
  }
  //   ② 두 번 짝짓는다 — 먼저 제휴가 하나도 없는 회사가 한 곳씩, 그다음 남은 자리를 자리가 남은 회사가 (이미 제휴가 있으면 덜 — 큰 회사 몇 곳이 자리를 다 가져가지 않게. 봇: 한 번에 하면 대형 기획사 6곳이 상위 · 중위 예고 자리를 다 가져갔다)
  //     차례 맞추기: 회사가 바라는 차례로 다음 학교에 제안 → 학교는 남은 자리만큼 점수가 높은 회사를 붙잡고, 넘치면 가장 낮은 회사를 돌려보낸다 (돌아간 회사는 다음 학교로)
  const cs = {}, H = {}, c0 = {}, got = {}, KS = U.shuffle(K.slice()), I = (sc, k) => inc[sc.id] && k in inc[sc.id] ? inc[sc.id][k] : null;
  for (const sc of L) { cs[sc.id] = sc.cls ? 0 : Math.max(0, schPaLim(sc) - sc.pa.length); H[sc.id] = []; } // v437: 문을 닫는 학교는 새 제휴가 없다
  for (const k of KS) c0[k] = !v(k) || !v(k).ok ? 0 : Math.max(0, schPaCoLim(v(k).sl) - (hv[k] || 0));
  //   직접 운영하는 내 회사: 신청 창에서 고른 학교만 (dir 열쇠 → [학교 id …] 지망 차례). 창이 없었으면 (군 복무 중 CEO가 없는 분야 등) 새로 신청하지 않는다
  const dir = {}; for (const k of KS) if (v(k) && v(k).me && schPaDirK(v(k).me)) dir[k] = (PK[k] || []).slice(0, SCH_PA.pick);
  //   새 학교를 찾을지: 운영 성향 × 기조 (신인 육성형 · 확장 중이면 늘, 유명인 영입형 · 저비용형 · 긴축 중이면 가끔 — 지금 제휴를 이어 가려 다시 겨루는 것은 늘. Codex 검수: 점수에 곱하면 한 회사의 학교 순위가 그대로라 아무 일도 안 했다)
  const want = {}; for (const k of KS) { if (dir[k]) { want[k] = false; continue; } const c = v(k) && v(k).c; want[k] = !!c && (init || U.chance(Math.min(1, (SCH_PA.td[c.td] || 1) * (c.st < 0 ? 0.75 : c.st > 0 ? 1.15 : 1)))); } // 새 세계 처음은 모두 (자리가 비지 않게)
  const MY = !pb && !init && s.w.paPr && s.w.paPr.y === y && s.w.paPr.id in cs ? s.w.paPr : null, mid = pb ? pb.id : MY ? MY.id : null, SP = {}; if (pb) pb.room = cs[mid] || 0;
  for (const rd of [0, 1]) {
    const cc = {}, cr = {}, Hr = {}, P = {}, nx = {}, Q = [];
    for (const sc of L) { const my = rd && sc.id === mid; cr[sc.id] = cs[sc.id] - (my ? 0 : H[sc.id].length); Hr[sc.id] = my ? H[sc.id].slice() : []; }
    for (const k of KS) {
      if (!v(k)) continue;
      const h0 = (hv[k] || 0) + (got[k] || 0), { sl, c, ps } = v(k), D = dir[k];
      //   첫 번째: 제휴가 없는 회사 한 곳씩 + 다른 제휴가 있는 회사는 기간이 끝난 자기 학교에만 (덤을 안고 — 조언자: 아니면 제휴 없는 회사가 덤과 겨루기 전에 그 자리를 가져갔다)
      cc[k] = rd ? c0[k] - (got[k] || 0) : Math.min(1, c0[k]);
      if (cc[k] <= 0 && !(mid && rd && (pb || H[mid].includes(k)))) continue; // 심사 표에는 다른 학교에서 밀려나면 올 회사도 (켄고 검수)
      const A = L.filter(sc => cr[sc.id] > 0 && !sc.pa.includes(k) && !H[sc.id].includes(k) && !ban[sc.id + '|' + k] && Math.abs(schTier(sc) - sl.t) <= 1 && (D ? D.includes(sc.id) : want[k] || I(sc, k) != null) && (rd || !h0 || I(sc, k) != null));
      if (!A.length) continue;
      //   직접 운영하면 플레이어가 고른 차례 그대로 (점수로 다시 세우지 않는다 — 기획서 후반부 2-5)
      P[k] = D ? D.filter(id => A.some(sc => sc.id === id)) : A.map(sc => [sc.id, schPaCoP(s, k, sl, c, sc, h0, I(sc, k), y)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
      for (const sc of A) SP[sc.id + '|' + k] = MY && sc.id === mid ? (MY.k.includes(k) ? 1e6 - MY.k.indexOf(k) : -1) : schPaScP(s, sc, k, sl, c, h0, I(sc, k), y, ps);
      if (pb && P[k].includes(mid) && !pb.L.some(e => e[0] === k)) pb.L.push([k, P[k].indexOf(mid) + 1, inc[mid] && k in inc[mid] ? 1 : 0]);
      if (cc[k] > 0) Q.push(k);
    }
    while (Q.length) {
      const k = Q.shift(), Lk = P[k] || [];
      nx[k] = nx[k] || 0;
      if (!cc[k] || nx[k] >= Lk.length) continue;
      const sid = Lk[nx[k]++], Hs = Hr[sid];
      if (MY && sid === mid && SP[sid + '|' + k] < 0) { if (!Q.includes(k)) Q.push(k); continue; } // 받지 않기로 한 회사
      Hs.push(k); cc[k]--;
      Hs.sort((a, b) => SP[sid + '|' + b] - SP[sid + '|' + a]);
      if (Hs.length > cr[sid]) { const r = Hs.pop(); cc[r]++; if (!Q.includes(r)) Q.push(r); }
      if (cc[k] > 0 && !Q.includes(k)) Q.push(k);
    }
    if (mid && rd) { for (const k of H[mid]) got[k]--; H[mid] = []; } // 두 번째에서 밀려났을 수 있다
    for (const sid in Hr) for (const k of Hr[sid]) { H[sid].push(k); got[k] = (got[k] || 0) + 1; }
  }
  //   ③ 결과: 다시 뽑힌 제휴는 시작 해 그대로 yr년 더 · 새 제휴 · 밀려난 제휴는 끝 (학교나 회사에 자리가 없었으면 '한도')
  for (const sc of L) {
    const J = inc[sc.id] || {};
    for (const k of H[sc.id]) {
      sc.pa.push(k);
      if (k in J) { const p = sc.pm[k]; p[1] = y + SCH_PA.yr; p[2] = !J[k] && p[3] ? 1 : 0; p.length = 3; if (!pb && (dir[k] || tcOn(s) && tcMySc(s) === sc)) schPaNews(s, sc, k, -2); }
      else { sc.pm[k] = [y, y + SCH_PA.yr, 0]; if (!init && !pb) schPaNews(s, sc, k, -1); }
    }
    for (const k in J) if (!H[sc.id].includes(k)) schPaEnd(s, sc, k, !cs[sc.id] || !c0[k] ? 4 : 1, y, null, !!pb);
  }
  //   직접 신청했는데 한 곳도 맺지 못했으면 한 줄 (기획서 후반부 4-9)
  if (!pb) for (const k in dir) if (dir[k].length && !got[k]) { const co = schPaCoN(s, k); if (co) addLog(s, `🤝 「${co}」${jo(co, '은는')} 올해 신청한 학교와 제휴를 맺지 못했다.`, 'career'); }
}
// ── v360: 1월 신청 창 (직접 운영하는 내 회사 — sch_pa_apply) ──
//   후보는 난수 없이 센다: 같은 종류 · 크기 한 단계 안의 학교 가운데 남은 자리가 있는 곳 (학교 한도 − 올해 뒤까지 남은 제휴) + 올해 끝나는 내 제휴 (연장)
//   회사에 남은 자리 (회사 한도 − 올해 뒤까지 남은 제휴)가 없거나 빚 · 파산 고비로 신청할 수 없으면 창을 띄우지 않는다
function schPaLeft(sc, y) { return sc.cls ? 0 /* v437 */ : Math.max(0, schPaLim(sc) - (sc.pa || []).filter(p => sc.pm && sc.pm[p] && sc.pm[p][1] > y).length); }
function schPaOpts(s, k, y) {
  const V = schPaV(s, k);
  if (!V || !V.me || !V.ok) return null;
  const ty = SCH_PA_ME[V.me.f], L = Object.values(s.w.S).filter(sc => sc.ty === ty), run = L.filter(sc => (sc.pa || []).includes(k) && sc.pm && sc.pm[k] && sc.pm[k][1] > y);
  const room = schPaCoLim(V.sl) - run.length;
  if (room <= 0) return null;
  const O = L.filter(sc => !sc.cls && !run.includes(sc) && Math.abs(schTier(sc) - V.sl.t) <= 1 && ((sc.pa || []).includes(k) || schPaLeft(sc, y) > 0)).sort((a, b) => b.fm - a.fm);
  return O.length ? { V, room, run, O } : null;
}
// 회사 탭 (company.js coTabHome · hireTabHome) 줄: 제휴 학교 n / 한도 · 학교마다 등급 · 명성 · 끝나는 해
function schPaCoRow(s, t, f) {
  if (!SCH_PA_ME[f] || !schOn(s)) return [];
  const k = schMeKey(s, t, f), V = k ? schPaV(s, k) : null;
  if (!V || !V.me) return [];
  const L = Object.values(s.w.S).filter(sc => (sc.pa || []).includes(k)).sort((a, b) => b.fm - a.fm);
  return [['제휴 학교', `${L.length} / ${schPaCoLim(V.sl)}${L.length ? ' · ' + L.map(sc => `${sc.n} (${SR_TIER[schTier(sc)]} · 명성 ${Math.round(sc.fm)}${sc.pm && sc.pm[k] ? ` · ${sc.pm[k][1]}년까지` : ''})`).join(' · ') : ''}`]];
}
// 아직 신청 창을 거치지 않은 직접 운영하는 내 회사 (본사부터 · 군 복무 중에는 없다 — 모든 분야를 CEO가 맡는다)
function schPaAskK(s, y) {
  if (s.army) return null;
  const P = s.w.paPick && s.w.paPick.y === y ? s.w.paPick.k || {} : {};
  const L = schPaMe(s).filter(x => schPaDirK(x) && !(x.k in P)), m = L.length ? coMainF(L[0].t) : null;
  L.sort((a, b) => (a.f === m ? 0 : 1) - (b.f === m ? 0 : 1));
  for (const x of L) if (schPaOpts(s, x.k, y)) return x.k;
  return null;
}
// 1월 짝짓기 앞 (schMonth): 신청할 내 회사가 있으면 창만 띄운다 (참 — 짝짓기는 창을 다 마친 뒤 schPaDone). 창이 떠 있거나 줄 서 있어도 참
function schPaAsk(s, y) {
  if (hasQ(s, 'sch_pa_apply')) return true;
  const k = schPaAskK(s, y);
  if (!k) return false;
  queueEv(s, 'sch_pa_apply', 0, { y, k }, true);
  return true;
}
// 창 하나를 마쳤다: 다음 회사가 있으면 그 창, 없으면 그해 짝짓기를 한 번 돌린다 (세계 번호 · 해로 정한 난수 — 언제 눌러도 결과가 같다)
function schPaDone(s, y, k, ids) {
  const P = s.w.paPick = s.w.paPick && s.w.paPick.y === y ? s.w.paPick : { y, k: {} };
  P.k[k] = ids;
  if (schPaAsk(s, y) || schPaPrAsk(s, y)) return;
  schPaFinY(s, y); // v434 (schpa.js — 설득한 결과도 거기서)
}
E({
  id: 'sch_pa_apply', cat: '학교 제휴', tag: 'career', wide: true,
  title: (s, d) => { const M = schPaMeOf(s, d.k); return M ? `「${coFName(M.t, M.f)}」 학교 제휴 신청` : '학교 제휴 신청'; },
  cond: s => !!(s.w && schOn(s)),
  init(s, d) { if (!schPaOpts(s, d.k, d.y)) { d.skip = true; schPaDone(s, d.y, d.k, []); } },
  html(s, d) {
    const o = schPaOpts(s, d.k, d.y);
    if (!o) return '';
    const { V, room, run } = o, ex = o.O.filter(sc => (sc.pa || []).includes(d.k));
    return infoTable([['회사', `${V.sl.n} · ${CO_FIELDS[V.me.f].n} · ${SR_SIZE[V.sl.t]}`], ['제휴 학교', `${run.length + ex.length} / ${schPaCoLim(V.sl)}`], ['올해 끝나는 제휴', ex.length ? ex.map(sc => sc.n).join(' · ') : '없음'], ['맺을 수 있는 곳', `${room}곳까지`]]);
  },
  tbl(s, d) {
    const o = schPaOpts(s, d.k, d.y);
    if (!o) return { cols: [], rows: [] };
    const mus = o.V.me.f === 'music', ft = sc => (sc.ft || []).map(srSkN).join(' · ') || '-';
    const cols = [['n', '학교'], ['tr', '등급'], ['fm', '명성'], ['ft', '특색']].concat(o.O.some(sc => (sc.pa || []).includes(d.k)) ? [['ex', '지금']] : [], [['op', '남은 자리']], mus ? [['au', '최근 5년 영입']] : [], [['rk', '지망']]);
    return { ckN: '신청', rank: 'rk', cnt: { n: '지망', max: SCH_PA.pick, u: '곳' }, cols, sort: ['fm', -1], rows: o.O.map(sc => { const inc = (sc.pa || []).includes(d.k), op = schPaLeft(sc, d.y), au = mus ? schPaHit(s, sc, d.k, d.y - SCH_PA.hy, d.y) : 0; return { k: sc.id, cells: { n: [sc.n, sc.n], tr: [schTier(sc), SR_TIER[schTier(sc)]], fm: [sc.fm, String(Math.round(sc.fm))], ft: [ft(sc), ft(sc)], ex: [inc ? 1 : 0, inc ? '제휴 중 · 올해 끝남' : ''], op: [op, `${op} / ${schPaLim(sc)}`], au: [au, `${au}명`], rk: [0, ''] } }; }) };
  },
  form: (s, d) => { const o = schPaOpts(s, d.k, d.y); return (o ? o.O : []).map(sc => ({ k: sc.id, type: 'check', label: sc.n })); },
  submitT: () => '신청하기',
  fbtn: (s, d) => [{ t: '올해는 신청 안 함', no: 1, f: s => { const n = schPaCoN(s, d.k); if (n) addLog(s, `「${n}」${jo(n, '은는')} 올해 학교 제휴를 신청하지 않았다.`, 'career'); schPaDone(s, d.y, d.k, []); return ''; } }],
  //   봇: 명성이 높은 곳부터 맺을 수 있는 만큼 (지금 제휴는 앞에)
  sim(s, d) { const o = schPaOpts(s, d.k, d.y), v = {}; if (o) { const L = o.O.slice().sort((a, b) => ((b.pa || []).includes(d.k) ? 1 : 0) - ((a.pa || []).includes(d.k) ? 1 : 0)).slice(0, SCH_PA.pick); for (const sc of L) v[sc.id] = true; v._rk = L.map(sc => sc.id).join(','); } return v; },
  submit(s, d, v) {
    const o = schPaOpts(s, d.k, d.y), ok = o ? o.O.map(sc => sc.id) : [];
    const R = String(v._rk || '').split(',').filter(id => id && v[id] && ok.includes(id));
    for (const id of ok) if (v[id] && !R.includes(id)) R.push(id); // 차례 칸이 비었으면 체크한 차례 (표 차례)
    if (R.length > SCH_PA.pick) return { err: `${SCH_PA.pick}곳까지 고를 수 있어요` };
    const n = schPaCoN(s, d.k); // 신청한 줄을 먼저 남기고 짝짓기 (결과 소식이 그 뒤에)
    if (n) addLog(s, R.length ? `「${n}」${jo(n, '이가')} 학교 제휴를 신청했다 (${R.map((id, i) => `${i + 1}지망 ${s.w.S[id].n}`).join(' · ')}).` : `「${n}」${jo(n, '은는')} 올해 학교 제휴를 신청하지 않았다.`, 'career');
    schPaDone(s, d.y, d.k, R);
    return {};
  },
});
// 해마다 1월 (못 했으면 5월 교내 오디션 전까지 다음 달에 다시 — schMonth · v361). 세계 번호 · 그해로 정한 난수 (게임 난수를 쓰지 않는다)
//   v434: 종류마다 따로 (플레이어 교장의 심사 표를 미리 돌려 볼 때와 같은 난수 — schpa.js schPaSeed)
function schPaYear(s, y) { for (const ty in SCH_PA.sch) npcSeeded(schPaSeed(s, y, ty), () => schPaRun(s, y, ty, false)); }
// 새 세계 (사용자 답 4 — 처음부터 새 규칙으로): 손으로 정해 둔 제휴 (SCH0)를 비우고 짝짓는다. 처음 기간은 1~yr년 뒤에 고르게 끝나게 (한꺼번에 다시 겨루지 않게)
// 예전 저장 (v354까지): 없는 회사 · 다른 분야 · 겹친 열쇠만 빼고 그대로 두고 기간만 1~yr년 뒤로 고르게 나눠 준다 (한도를 넘는 것은 기간이 끝날 때 정리 — 연 달에 한꺼번에 바뀌지 않게)
function schPaEnsure(s) {
  if (!schOn(s) || s.w.pa0 === 1 || typeof wcoOn !== 'function' || !wcoOn(s)) return;
  const y = calY(s), y0 = (sc, k) => { const c = s.w.C[k]; return Math.max(sc.y0 || -1e9, c && c.y0 != null ? c.y0 : -1e9); };
  npcSeeded(s.w.id + ':schpa0', () => {
    const fresh = s.w.pa0 === 0;
    for (const id in s.w.S) {
      const sc = s.w.S[id], seen = new Set();
      sc.pa = fresh ? [] : (sc.pa || []).filter(k => { const sl = wcoSlot(k), ok = !seen.has(k) && !!sl && !sl.o.off && !!s.w.C[k] && schPaTyOf(sl) === sc.ty; seen.add(k); return ok; });
      if (fresh) delete sc.pm;
    }
    if (fresh) for (const ty in SCH_PA.sch) schPaRun(s, y, ty, true);
    for (const id in s.w.S) {
      const sc = s.w.S[id];
      if (!sc.pa.length) continue;
      sc.pm = sc.pm || {};
      for (const k of sc.pa) if (fresh || !sc.pm[k]) { const y1 = y + U.int(1, SCH_PA.yr); sc.pm[k] = [Math.min(y, Math.max(y1 - SCH_PA.yr, y0(sc, k))), y1, 0]; }
    }
    s.w.pay = fresh || calM(s) > 0 ? y : y - 1;
    s.w.pa0 = 1;
  });
}
// 달마다 (schMonth — 1월 회사 평가 · 2월 학교 명성 뒤): 빈 자리가 된 회사 (만일을 위해)와 크기가 두 단계 어긋난 제휴는 곧바로 끝
function schPaFix(s) {
  if (s.w.pa0 !== 1) return;
  const y = calY(s);
  for (const id in s.w.S) {
    const sc = s.w.S[id];
    for (const k of (sc.pa || []).slice()) {
      //   v360: 내가 세운 회사 ('me:') · 맡은 회사는 지금 회사 크기로 (문을 닫았으면 — 정리 때 schPaGone이 끝내지만 만일을 위해 — 조용히 끝)
      const M = schPaMeOf(s, k), sl = M ? null : String(k).startsWith('me:') ? null : wcoSlot(k), t = M ? M.t.f[M.f].tier : sl && !sl.o.off ? sl.t : 0;
      if (!t) schPaEnd(s, sc, k, 0, y, null, true);
      else if (k !== sc.owCo && Math.abs(schTier(sc) - t) >= 2) schPaEnd(s, sc, k, 3, y);
    }
  }
}
// 교내 오디션 (5월 · 11월 — v361)이 열리는 학교 (제휴한 한국 음악 기획사가 있을 때 — meSchCal · 고등학교 지원서. 내가 세운 회사만 제휴한 학교는 schAudHas)
function schPaAud(sc) { return (sc.pa || []).some(p => { const a = p.startsWith('ag:') && AG[p.slice(3)]; return !!a && !a.off && a.kind === 'music' && a.mkt === 'kr'; }); }
