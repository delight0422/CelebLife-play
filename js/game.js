'use strict';
// 게임의 뼈대: 상태 만들기, 한 달 진행, 일정, 사건 고르기, 저장, 인생 결산

let S = null;
const SAVE_KEY = 'celebLife.save.v4';
const HALL_KEY = 'celebLife.hall.v4';
const MK = ['kr', 'jp', 'us'];
const MK_N = { kr: '한국', jp: '일본', us: '미국' };
const EVENTS = {};
function E(def) { EVENTS[def.id] = def; }
// 직업. 단계별로 careers/*.js 에서 채운다. CAREER_PLAN은 진로 창에 보여 줄 전체 목록
const CAREERS = {};
const CAREER_GROUPS = [
  { id: 'artist', n: '🌟 아티스트', subs: [['music', '음악'], ['video', '방송·영상']] },
  // v196: 스태프에 사무직 (A&R 담당자 · 마케터). 백과사전에서 하위 분류도 접고 펼친다
  { id: 'staff', n: '🛠 스태프', subs: [['music', '음악'], ['video', '방송·영상'], ['office', '사무직']] },
  { id: 'biz', n: '🏢 회사 경영', subs: [['biz', '']] },
];
const CAREER_PLAN = [
  { id: 'idol', n: '아이돌', g: 'artist', sub: 'music' },
  { id: 'band', n: '밴드 멤버', g: 'artist', sub: 'music' },
  { id: 'solo', n: '솔로 가수 (보컬형·래퍼형·퍼포먼스형)', g: 'artist', sub: 'music' },
  { id: 'player', n: '솔로 뮤지션 (연주가)', g: 'artist', sub: 'music' },
  // 댄서 (피드백 29): 백댄서와 안무 창작 (js/dancer.js)
  { id: 'dancer', n: '댄서', g: 'artist', sub: 'music' },
  { id: 'actor', n: '배우', g: 'artist', sub: 'video' },
  { id: 'variety', n: '예능인', g: 'artist', sub: 'video' },
  { id: 'youtube', n: '스트리머 (개인세 버튜버 포함)', g: 'artist', sub: 'video' },
  { id: 'vidol', n: '버츄얼 아이돌 (회사 소속 버튜버)', g: 'artist', sub: 'video' },
  // 모델: 특기가 아니라 직업 (5단계). 지원·활동 결과는 외모·운동신경 재능과 연기 특기를 본다
  { id: 'model', n: '모델', g: 'artist', sub: 'video' },
  // 7-1단계 (js/anime.js): 성우 · 애니메이터 · 애니메이션 감독
  { id: 'voice', n: '성우', g: 'artist', sub: 'video' },
  { id: 'composer', n: '작곡가', g: 'staff', sub: 'music' },
  { id: 'lyricist', n: '작사가', g: 'staff', sub: 'music' },
  { id: 'producer', n: '프로듀서', g: 'staff', sub: 'music' },
  { id: 'anr', n: 'A&R 담당자', g: 'staff', sub: 'office' },
  { id: 'trainer', n: '트레이너 (보컬·악기·댄스)', g: 'staff', sub: 'music' },
  // 7-4단계 (js/marketer.js): 기획사 마케팅팀
  { id: 'marketer', n: '마케터', g: 'staff', sub: 'office' },
  // v250 (js/translator.js): 번역가 — 회사 직원으로 들어가거나 프리랜서로 의뢰를 하나씩 받는다
  { id: 'translator', n: '번역가', g: 'staff', sub: 'office' },
  // v407 (js/headhunter.js): 서치펌 직원
  { id: 'headhunter', n: '헤드헌터', g: 'staff', sub: 'office' },
  // v411 (js/teacher.js): 학교 교사 — 교원자격증 · 임용고시 뒤에
  { id: 'teacher', n: '교사', g: 'staff', sub: 'office' },
  // v436 (js/schow.js): 학교를 세운 이사장 — 직업 세 개 한도에 넣지 않는다
  { id: 'schown', n: '이사장', g: 'biz', sub: 'biz' },
  { id: 'director', n: '연출감독', g: 'staff', sub: 'video' },
  { id: 'writer', n: '시나리오 작가', g: 'staff', sub: 'video' },
  // 7-2단계 (js/webnovel.js): 웹툰 작가 · 웹소설 작가
  { id: 'webtoon', n: '웹툰 작가', g: 'staff', sub: 'video' },
  { id: 'webnovel', n: '웹소설 작가', g: 'staff', sub: 'video' },
  // 7-3단계 (js/illust.js): 일러스트레이터
  { id: 'illust', n: '일러스트레이터', g: 'staff', sub: 'video' },
  // 7-3단계 (js/prof.js): 교수 (현장 경력 길 · 대학원 길)
  { id: 'prof', n: '교수', g: 'staff', sub: 'office' },
  // 7-4단계 (js/tutor.js): 학원 강사 → 인강 강사 → 1타 강사
  { id: 'tutor', n: '강사 (1타 강사)', g: 'staff', sub: 'office' },
  { id: 'editor', n: '편집자', g: 'staff', sub: 'video' },
  { id: 'acttrainer', n: '연기 트레이너', g: 'staff', sub: 'video' },
  { id: 'animator', n: '애니메이터', g: 'staff', sub: 'video' },
  { id: 'adir', n: '애니메이션 감독', g: 'staff', sub: 'video' },
  // 회사는 하나만: 기획사·버츄얼 아이돌 기획사·MCN·영상 제작사·애니메이션 제작사는 모두 이 회사의 분야다 (js/company.js)
  { id: 'agency', n: '회사 대표', g: 'biz', sub: 'biz' },
];
const CAREER_IDS = CAREER_PLAN.map(c => c.id);

// ───── 기본 조회 ─────
function age(s) { return Math.floor(s.t / 12); }
function calY(s) { return s.birthYear + Math.floor((s.birthMonth + s.t) / 12); }
function calM(s) { return (s.birthMonth + s.t) % 12; }
// 학년 (v117): 3월에 한 학년 오른다. 초1 = 1 … 고3 = 12 (0 이하는 입학 전, 13부터는 졸업한 뒤). 생일이 아니라 태어난 해로 정한다
function schoolYear(s) { return calY(s) - s.birthYear - 6 - (calM(s) < 2 ? 1 : 0); }
// 대학 다니는 중 (3월 입학 전 합격 기간은 빼고)
function inUni(s) { const u = s.edu && s.edu.uni; return !!u && s.t >= (u.st || 0) && s.t < u.end; }
function per(s) { return PERSONA_BY[s.persona]; }
function pm(s, k, def = 1) { const v = per(s).mods[k]; return v == null ? def : v; }
function totalFans(s) { return s.fans.kr + s.fans.jp + s.fans.us; }
// v252: 팬이 얼마나 느는지 (내 팬의 몇 %인지) 말로. '팬이 ○○ 늘' 앞에 붙인다
function fanGrowW(s, v) { const r = v / Math.max(1, totalFans(s)); return r >= 1 ? '두 배 넘게' : r >= 0.4 ? '크게' : r >= 0.15 ? '많이' : r >= 0.05 ? '꽤' : r >= 0.01 ? '조금' : '아주 조금'; }
// v219: 한 번이라도 일(연습생 포함)을 가져 본 적이 있는가 — 업계 소식은 그 뒤부터 들린다
function everWorked(s) { return Object.keys(s.tracks || {}).some(id => { const t = s.tracks[id]; return !!t && !!t.st && t.st !== 'none'; }); }
function trackOn(s, id) { const t = s.tracks[id]; return !!t && t.st !== 'none' && t.st !== 'ended'; }
function anyTrackActive(s) { return CAREER_IDS.some(id => CAREERS[id] && trackOn(s, id)); }

// ───── v365: 장래희망 · 진로 가이드 (기획-v365.md) ─────
// 사용자 (2026-12-16): "뭘 해야 할 지 감도 안 오는 사람들을 위해 가이드성 이벤트(고등학교 졸업 후에 무직이면 대학교 VS 취업을 선택시키고 취업 선택 시 특기에 맞춰서 취직처 3개 정도를 난이도 상/중/하로 보여준다든지)가 좀 많이 필요할 거 같음"
//   · "고등학교 입학 직후에 장래희망 한 3개쯤 선택하게 해줘야 될 거 같음. 그거 기반으로 추천하게"
// s.guide (플레이어만 — 세계 사람에게는 없다. 자녀로 이어 하면 새로):
//   wish 1~3지망 (CAREER_PLAN id) · set 장래희망 창에 답했는지 ('나중에 정하기'도) · ms 처음 정한 것을 인생 기록에 남겼는지 · exp 중학교 진로 체험실
//   route 고3 '졸업 후 진로'에서 고른 길 (uni 대학 합격 · fail 떨어짐 · work 취업 도전 · self 대학은 안 감 · stay 지금 일 계속)
//   post 졸업 안내를 기다림 ('hs' · 'uni' — 결과를 기다리는 동안은 남겨 두고, 직업 · 대학이 생기거나 '취직' 창을 띄우면 비운다)
//   idle · idleT 연속 무직 달 · 마지막으로 센 달 · idleDone 이번 무직에 '취직' 창을 띄웠는지 (일을 가지면 다시) · off 오래 쉴 때 띄우지 않기
// 장래희망은 추천에만 쓴다: 특기 · 재능 · 합격 가능성 · 돈은 바뀌지 않는다
function guideNew() { return { wish: [], set: 0, ms: 0, exp: '', route: '', post: '', idle: 0, idleT: -1, idleDone: 0, off: false }; }
function guideSt(s) { const g = s.guide || (s.guide = guideNew()), d = guideNew(); for (const k in d) if (g[k] == null) g[k] = d[k]; if (!Array.isArray(g.wish)) g.wish = []; return g; }
// 직업마다 추천에 보는 특기 (실제 지원 조건 · 합격 식은 직업 파일 그대로 — 여기는 '어느 직업이 내 특기와 맞나'만)
const GUIDE_JOB = {
  idol: ['vocal', 'dance', 'rap'], band: ['guitar', 'bass', 'drum', 'keyboard', 'vocal'], solo: ['vocal', 'rap', 'dance'], player: ['guitar', 'bass', 'piano', 'keyboard', 'drum'],
  dancer: ['dance'], actor: ['acting'], variety: ['variety'], youtube: ['variety', 'game', 'edit'], vidol: ['vocal', 'variety', 'game'], model: ['acting'], voice: ['acting', 'vocal'],
  composer: ['compose', 'piano'], lyricist: ['lyric'], producer: ['compose', 'vocal'], anr: ['scout', 'compose'], trainer: ['vocal', 'dance', 'guitar', 'piano', 'edu'],
  marketer: ['variety', 'edit', 'study'], translator: ['en', 'jp'], director: ['direct', 'script'], writer: ['script'], webtoon: ['art', 'script'], webnovel: ['script', 'lyric'],
  illust: ['art'], prof: ['study', 'edu'], tutor: ['study', 'edu', 'en', 'jp'], editor: ['edit'], acttrainer: ['acting', 'edu'], animator: ['art'], adir: ['direct', 'art'], agency: ['biz', 'scout', 'pers'], headhunter: ['scout', 'pers', 'biz'], teacher: ['edu', 'study', 'vocal', 'acting', 'dance', 'art'], schown: ['biz', 'edu', 'pers'],
};
// 초등학교 '장래희망 발표'에 적은 말 → 직업 (딱 맞는 말만 — '작가' · '감독'처럼 여럿을 가리키는 말은 고르지 않는다)
const GUIDE_ALIAS = {
  '가수': 'solo', '솔로 가수': 'solo', '아이돌': 'idol', '밴드': 'band', '배우': 'actor', '탤런트': 'actor', '영화배우': 'actor', '개그맨': 'variety', '개그우먼': 'variety', '코미디언': 'variety', '예능인': 'variety',
  '유튜버': 'youtube', '스트리머': 'youtube', '버튜버': 'youtube', '모델': 'model', '성우': 'voice', '댄서': 'dancer', '안무가': 'dancer', '작곡가': 'composer', '작사가': 'lyricist', '프로듀서': 'producer',
  '피아니스트': 'player', '기타리스트': 'player', '드러머': 'player', '영화감독': 'director', '드라마 감독': 'director', '시나리오 작가': 'writer', '드라마 작가': 'writer', '웹툰 작가': 'webtoon', '만화가': 'webtoon',
  '웹소설 작가': 'webnovel', '소설가': 'webnovel', '일러스트레이터': 'illust', '교수': 'prof', '선생님': 'teacher', '교사': 'teacher', '학교 선생님': 'teacher', '강사': 'tutor', '번역가': 'translator', '통역사': 'translator', '편집자': 'editor',
  '애니메이터': 'animator', '마케터': 'marketer', '헤드헌터': 'headhunter', '사장': 'agency', '사업가': 'agency', 'CEO': 'agency', '기획사 사장': 'agency',
};
// 고3 '졸업 후 진로'의 학과 → 이어지는 직업 (추천 꼬리표만 — 합격 가능성 · 순서는 그대로)
const GUIDE_DEPT = {
  '실용음악과': ['idol', 'band', 'solo', 'player', 'composer', 'producer', 'trainer'], '연극영화과': ['actor', 'model', 'acttrainer', 'director'], '방송연예과': ['variety', 'voice', 'youtube', 'vidol'],
  '영상학과': ['editor', 'director', 'adir'], '문예창작과': ['writer', 'lyricist', 'webnovel', 'webtoon'], '경영학과': ['agency', 'anr', 'marketer', 'headhunter'], '일반 대학': ['translator', 'teacher', 'tutor', 'prof'],
};
function guideNm(id) { const c = CAREER_PLAN.find(x => x.id === id); return c ? c.n.replace(/ \(.*\)$/, '') : id; }
function guideWishes(s) { const W = []; for (const id of guideSt(s).wish) if (CAREERS[id] && !W.includes(id)) W.push(id); return W.slice(0, 3); }
function guideRank(s, id) { return guideWishes(s).indexOf(id) + 1; }
//   정하기 (처음 정한 것만 인생 기록에 — 바꿀 때는 지금 값만)
function guideSetWish(s, W) {
  const g = guideSt(s), L = []; for (const id of W || []) if (CAREERS[id] && !L.includes(id)) L.push(id);
  g.wish = L.slice(0, 3); g.set = 1;
  if (g.wish.length && !g.ms) { g.ms = 1; milestone(s, `장래희망을 ${g.wish.map((id, i) => `${i + 1}지망 ${guideNm(id)}`).join(' · ')}로 정했다.`); }
}
//   지금 하는 직업 (연습생은 그 목표 — 밴드 · 솔로 연습생은 band · solo)
function guideActive(s) { return CAREER_IDS.filter(id => CAREERS[id] && trackOn(s, id)).map(id => id === 'idol' && typeof idolIsBand === 'function' && idolIsBand(s) ? 'band' : id === 'idol' && typeof idolIsSoloTr === 'function' && idolIsSoloTr(s) ? 'solo' : id); }
//   처음 고를 때 미리 짚어 둘 것: 정해 둔 것 → 지금 하는 직업 → 초등학교 때 적은 꿈 (딱 맞는 말만)
function guidePreset(s) {
  const W = guideWishes(s); if (W.length) return W;
  const A = guideActive(s); if (A.length) return [A[0]];
  const dr = String(s.flags.dream || '').trim().replace(/\s+/g, ' '), c = GUIDE_ALIAS[dr] || (CAREER_PLAN.find(x => guideNm(x.id) === dr) || {}).id;
  return c && CAREERS[c] ? [c] : [];
}
//   고등학생 (자녀로 이어 할 때는 hsIn이 없고 학교 이름 edu.hs만 있다 — 켄고 검수)
function guideInHs(s) { const y = schoolYear(s); return !s.edu.graduated && y >= 10 && y <= 12 && (!!s.edu.hsIn || !!s.edu.hs); }
//   대학에 붙어 입학을 기다리거나 다니는 중
function guideUni(s) { const u = s.edu && s.edu.uni; return !!u && !u.done && s.t < (u.end || 0); }
//   지원 결과를 기다리는지: 구직 지원 (JOB_APPLY)이 줄 세운 사건 · 띄운 창 (d.jr — gateApplies가 단다) · 살아 있는 예약
function guideWaiting(s) { const jr = q => !!(q && q.d && q.d.jr); return s.queue.some(jr) || jr(s.pending) || (s.apBook || []).some(b => b.at >= s.t && apBookLive(b)); }
//   한 달에 한 번 (pickEvent 앞): 졸업 안내 · 오래 쉴 때 '취직' 창을 줄 세운다
//   jr가 붙은 창에서 고른 것이 새로 줄 세운 사건 · 띄운 창에 jr를 잇는다 (choose · autoEvs)
//   일을 갖게 됐으면 잇지 않는다 (기다림은 무직일 때만 뜻이 있다 — 붙은 뒤 경력 내내 이어지지 않게) · 밀려난 창 (re)은 빼고 (조언자)
function guideJrKeep(s, Q0) { if (guideActive(s).length) return; for (const q of s.queue) if (!Q0.has(q) && !q.re && q.d && typeof q.d === 'object') q.d.jr = 1; if (s.pending && s.pending.d && typeof s.pending.d === 'object') s.pending.d.jr = 1; }
function guideMonth(s) {
  const g = guideSt(s);
  if (g.idleT === s.t) return; g.idleT = s.t;
  const act = guideActive(s).length > 0, uni = guideUni(s), wait = guideWaiting(s);
  if (act) g.idleDone = 0;
  if (g.post && (act || uni)) g.post = '';
  //   고교 졸업 안내는 '졸업 후 진로' (college)에 답한 뒤에 (2월로 밀린 college보다 먼저 뜨지 않게 — 이달 아직 뜰 수 있거나 줄 · 창에 있으면 기다린다. 못 뜨고 지나갔으면 그냥)
  const colOk = g.post !== 'hs' || !!g.route || !EVENTS.college || !(hasQ(s, 'college') || (!s.done.college && evAvail(s, EVENTS.college)));
  if (g.post && !s.army && !wait && colOk) queueEv(s, 'guide_job', 0, { k: g.post });
  const idle = !act && !uni && !wait && !s.army && age(s) >= 19 && !!s.edu.graduated;
  g.idle = idle ? g.idle + 1 : 0;
  if (idle && g.idle >= 6 && !g.idleDone && !g.off && !g.post) queueEv(s, 'guide_job', 0, { k: 'idle' });
}
// v433: 숙소는 둘 — 기획사 숙소 (agDorm) · 다니는 고등학교의 기숙사 (schdm.js meSchDorm)
function isDorm(s) { return agDorm(s) || !!meSchDorm(s); }
function agDorm(s) { return CAREER_IDS.some(id => CAREERS[id] && CAREERS[id].dorm && CAREERS[id].dorm(s, s.tracks[id])); }
function access(s) { if (agDorm(s)) return 1; const a = REGION_BY[s.region].access, sc = meSchDorm(s); return sc ? Math.max(a, REGION_BY[sc.rg].access) : a; }
function mom(s) { return s.family.mom ? s.people[s.family.mom] : null; }
function dad(s) { return s.family.dad ? s.people[s.family.dad] : null; }
function parentsAlive(s) { return [mom(s), dad(s)].filter(p => p && p.alive); }
function graduated(s) { return age(s) >= 19 || !!s.edu.graduated; }
// 지금 맺고 있는 소속 계약. 소속 계약은 한 곳하고만 할 수 있다 (직업 파일에서 contract()를 채운다)
// 사람을 뽑는 직업(프로듀서·감독·영화감독·회사 대표)은 스카우트가 없으면 일하면서 생긴다 (한 달 5%)
//   v401: 트레이너 둘은 일을 시작할 때 배운다 (actteam.js trScout — 트레이닝 팀장은 스카우트로 겨룬다)
const SCOUT_JOBS = { producer: '가수들을 고르다 보니', director: '배우 오디션을 보다 보니', agency: '지원자들을 보다 보니' };
// v101 (8-6): 저절로 생기지 않고 '사람 보는 눈' 사건으로 고른다. 거절했으면 묻지 않는다
function scoutByWork(s) {
  if (has(me(s), 'scout') || !skAsk(s, 'scout') || hasQ(s, 'scout_work')) return;
  const id = Object.keys(SCOUT_JOBS).find(k => trackOn(s, k) && slotsOn(s, 'c_' + k));
  if (id && U.chance(0.05)) queueEv(s, 'scout_work', 0, { id });
}
function agencyContract(s, no) { // no: 그만둘 직업 (v499)
  for (const id of CAREER_IDS) { const c = CAREERS[id]; if (c && c.contract && trackOn(s, id) && !(no && no.includes(id))) { const n = c.contract(s, s.tracks[id]); if (n) return n; } }
  return '';
}
function contractWhy(s) { if (trackOn(s, 'agency')) return '내 회사를 운영하는 동안에는 다른 회사와 계약할 수 없다'; const c = agencyContract(s); return c ? `지금 ${josa(c, '과와')} 계약 중이라 다른 곳과는 계약할 수 없다` : ''; }
// 아티스트 전속 계약만 (회사 직원 계약은 인디 밴드·인디 가수처럼 혼자 하는 활동을 막지 않는다)
function artistContract(s) {
  for (const id of CAREER_IDS) { const c = CAREERS[id]; if (c && c.contract && !c.emp && trackOn(s, id)) { const n = c.contract(s, s.tracks[id]); if (n) return n; } }
  return '';
}
function artistContractWhy(s) { const c = artistContract(s); return c ? `지금 ${josa(c, '과와')} 전속 계약 중이라 따로 활동할 수 없다` : ''; }

// ───── 겸직 (9단계, v104) ─────
// 직업은 세 개까지 같이 할 수 있다. 기본은 겸직이 되고, 어색한 조합(JOB_RULES)만 막는다
// 이미 하고 있던 조합(예전 세이브)은 그대로 두고, 새로 시작하거나 자리를 바꿀 때만 본다
const JOB_CAP = 3;
const FACE_JOBS = ['idol', 'band', 'solo', 'player', 'dancer', 'actor', 'variety', 'model', 'youtube'];
function jobCount(s) { return CAREER_IDS.filter(id => id !== 'schown' && CAREERS[id] && trackOn(s, id)).length; }
// 직업 하나의 성격 (꼬리표). 지금 하는 직업은 상태에서 읽고, 새로 시작하는 직업은 extra로 성격을 붙인다 (회사 오디션이면 'artist')
//  trainee 연습생 · artist 전속 계약 중인 아티스트 (아이돌 · 회사 밴드 · 회사 솔로 · 소속사 배우 · 에이전시 모델) · face 얼굴이 나오는 일 · vt 개인세 버튜버
//  gong 공채 개그맨 (공채 1년) · grad 대학원 길 · prof2 시간강사 이상 · fullprof 전임교수 (현장 경력 전임 · 대학원 길 조교수 이상)
//  emp 월급 받는 회사 직원 · bcvoice 방송사 전속 성우 · ceo 회사 대표 · cl 작곡 · 작사
function jobTags(s, id, extra) {
  const T = new Set([id]), t = trackOn(s, id) ? s.tracks[id] : null, c = CAREERS[id];
  if (FACE_JOBS.includes(id)) T.add('face');
  if (id === 'composer' || id === 'lyricist') T.add('cl');
  if (id === 'agency') T.add('ceo');
  for (const x of extra || []) T.add(x);
  if (t) {
    if (id === 'agency' && t.hire) T.add('emp');
    if (id === 'agency' && !t.hire && t.st === 'active' && t.f && coFields(t).every(f => coCeo(t, f))) T.add('ceoall'); // v411: 직접 세운 회사의 모든 분야를 CEO에게 맡겼다
    if (id === 'idol') T.add(t.st === 'trainee' ? 'trainee' : 'artist');
    if ((id === 'band' || id === 'solo') && t.st === 'signed') T.add('artist');
    if (id === 'actor' && (t.via === 'agency' || t.via === 'music')) T.add('artist');
    if (id === 'model' && t.ag) T.add('artist');
    if (id === 'youtube' && t.mode === 'vt') T.add('vt');
    if (id === 'variety' && t.gongM > 0) T.add('gong');
    if (id === 'voice' && t.mode === 'bc') T.add('bcvoice');
    if (id === 'prof') {
      const g = t.route === 'grad';
      if (g) T.add('grad');
      if ((g && t.tier >= 2) || t.type === 'full') T.add('prof2');
      if ((g && t.tier >= 3) || t.type === 'full') T.add('fullprof');
    }
    if (id !== 'agency' && c && c.emp && c.contract && c.contract(s, t) && t.sal > 0) T.add('emp');
  }
  if (T.has('vt')) T.delete('face');
  return T;
}
const isArtistT = T => T.has('artist');
// [한쪽, 다른 쪽, 막는 이유] — 어느 쪽이 먼저든 같이 할 수 없다
const JOB_RULES = [
  [T => T.has('trainee'), T => !T.has('cl'), '연습생은 작곡 · 작사 말고는 다른 직업을 같이 할 수 없다'],
  [isArtistT, T => T.has('gong'), '전속 계약 중인 아티스트는 공채 개그맨을 같이 할 수 없다'],
  [isArtistT, T => T.has('tutor'), '전속 계약 중인 아티스트는 학원 강사를 같이 할 수 없다'],
  [isArtistT, T => T.has('grad') || T.has('fullprof'), '전속 계약 중인 아티스트는 대학원 · 전임교수를 같이 할 수 없다 (겸임 · 초빙교수는 된다)'],
  [isArtistT, T => T.has('editor') || T.has('animator') || T.has('illust'), '전속 계약 중인 아티스트는 영상 편집 · 애니메이터 · 일러스트 일을 따로 할 수 없다'],
  [isArtistT, T => T.has('producer'), '전속 계약 중인 아티스트는 프로듀서 일을 따로 할 수 없다 (회사가 허락한 프로듀싱 의뢰는 맡을 수 있다)'],
  [isArtistT, T => T.has('translator'), '전속 계약 중인 아티스트는 번역 일을 따로 할 수 없다'], // v250
  [T => T.has('vidol'), T => T.has('face') || T.has('voice'), '버츄얼 아이돌은 얼굴이 나오는 일이나 성우 일을 같이 할 수 없다'],
  [T => T.has('fullprof'), T => T.has('tutor'), '전임교수는 학원 강의를 같이 할 수 없다'],
  [T => T.has('emp'), T => T.has('prof2'), '회사에 다니면서 시간강사 · 전임교수를 같이 할 수 없다 (대학원 · 겸임 · 초빙교수는 된다)'],
  [T => T.has('emp'), T => T.has('tutor'), '회사에 다니면서 학원 강사를 같이 할 수 없다'],
  [T => T.has('ceo'), T => T.has('dancer'), '회사 대표는 백댄서 일을 같이 할 수 없다'],
  [T => T.has('bcvoice'), T => T.has('variety') || T.has('actor'), '방송사 전속 성우는 예능 · 배우 일을 같이 할 수 없다'],
  [T => T.has('teacher'), T => !T.has('ceoall'), '교사는 다른 직업을 같이 할 수 없다'], // v411 (직접 세운 회사는 모든 분야를 CEO에게 맡겼으면)
];
// 직업 id를 새로 시작하거나(지금 하고 있으면 extra 성격으로 자리를 바꾸거나) 할 수 있는지. 막히면 이유, 되면 ''
function jobBlock(s, id, extra, no) { // no: 그만둘 직업 (v499)
  if (id !== 'schown' && !trackOn(s, id) && jobCount(s) - (no ? no.length : 0) >= JOB_CAP) return `직업은 ${JOB_CAP}개까지라 하나를 그만둬야 새로 할 수 있다`;
  if (id !== 'teacher' && id !== 'schown' && !trackOn(s, id) && tcSoon(s)) return '3월에 선생님으로 부임한다'; // v505 (tcpick.js)
  const A = jobTags(s, id, extra);
  for (const o of CAREER_IDS) {
    if (o === id || !CAREERS[o] || !trackOn(s, o) || no && no.includes(o)) continue;
    const B = jobTags(s, o);
    for (const [a, b, why] of JOB_RULES) if ((a(A) && b(B)) || (a(B) && b(A))) return why;
  }
  return '';
}
// 사건 · 메시지 선택지에 nj(이 선택지로 시작하는 직업)가 있으면 겸직 규칙을 본다. nm은 그 자리의 성격 꼬리표
// 막히면 그 선택지만 못 누르게 하고 이유를 보여 준다 (거절 같은 다른 선택지가 늘 같이 있는 곳에만 붙인다)
function njGate(s, L) {
  return L.map(c => { if (!c || !c.nj) return c; const w = jobBlock(s, c.nj, c.nm); return w ? Object.assign({}, c, { ok: () => false, h: w }) : c; });
}
// 직업 지원 창의 지원 하나가 어떤 자리인지 (id로 정한다)
const JA_TAGS = [
  [/^(idol_|bandtr_)/, ['trainee']],
  [/^(bandsign_|solo_(?!indie$)|model_(?!free$)|actor_(?!music$|indie$))/, ['artist']],
  [/^(marketer_|headhunter_|anr_|tr_|acttrainer_|pin_|editor_\d|editor_mcn_|animator_\d|adir_ep$|director_ad$|voice_bc_|translator_(?!free$))/, ['emp']], // v250: 회사 번역가 채용 (translator_회사 열쇠. translator_free는 프리랜서)
  [/^voice_bc_/, ['bcvoice']],
  [/^variety_gong$/, ['gong']],
  [/^prof_grad/, ['grad']],
  [/^prof_hire/, ['grad', 'prof2', 'fullprof']],
  [/^prof_full$/, ['prof2', 'fullprof']],
  [/^youtube_vt/, ['vt']],
];
function jaTags(id) { const x = []; for (const [re, tg] of JA_TAGS) if (re.test(id)) x.push(...tg); return x; }
// 한 번 하는 지원(ACT_APPLY) 중 붙으면 직업이 생기는 것 (그 직업을 아직 안 할 때만 본다)
const AA_JOB = { drama_aud: 'actor' };
// v238: '활동 지원' 창을 없앴다. 한 번 하는 지원은 항목마다 주인이 있고, 주인의 창 '지원' 탭에서 한다 (ui.js jobApplyTab)
//   none: 하는 직업이 하나도 없을 때 (직업 활동 칸의 '무직' · '학생' 배너). 직업 id: 그 직업을 하고 있을 때 그 직업 창
//   하는 직업이 없으면 none 항목만, 직업이 있으면 그 직업이 주인인 항목만 지원할 수 있다 (자동 지원도 같다 — actAutoMonth가 a.ok를 본다)
//   새 항목을 만들면 여기에 주인을 적는다. 적지 않으면 none
const AA_OWN = { drama_aud: ['none', 'actor'], musical: ['none', 'actor'], var_guest: ['none', 'variety'], mask: ['none', 'solo'], tv_aud_vocal: ['none'], tv_aud_rap: ['none'],
  vi_collab_ask: ['vidol'], yt_collab_ask: ['youtube'], mcn_goods: ['youtube'], // v340: 합방 제안하기 (MCN 합작 영상은 없앴다)
  mcn_event: ['youtube'], vi_cover: ['vidol'], vi_endure: ['vidol'], band_lesson: ['band'], player_rc: ['player'], player_ct: ['player'], // v245: 밴드 멤버 외부 레슨 (music.js) · v520 · v522: 연주가 (playerev.js)
  var_kid: ['variety'], song_kid: ['composer', 'lyricist'], cmp_give: ['composer'], // v473 (kid.js)
  tl_find: ['translator'] }; // v250: 프리랜서 번역가의 번역 공고 지원 (translator.js)
function aaOwners(a) { return AA_OWN[a.id] || ['none']; }
function aaOwnWhy(s, a) {
  const O = aaOwners(a);
  if (jobCount(s) === 0 ? O.includes('none') : O.some(id => id !== 'none' && trackOn(s, id))) return '';
  return O.map(id => id === 'none' ? '직업이 없을 때' : `${evJobN(id)}일 때`).join(' · ') + '만';
}
function aaBlock(s, a) {
  if (s.army) return '군 복무 중'; // v238: 군 복무 중에는 한 번 하는 지원을 하나도 못 한다 (뮤지컬처럼 군 복무 조건이 없던 항목도)
  const ow = aaOwnWhy(s, a);
  if (ow) return ow;
  const trk = AA_JOB[a.id];
  if (trk) return trackOn(s, trk) ? '' : jobBlock(s, trk);
  if (a.id === 'var_guest' && trackOn(s, 'vidol')) return '버츄얼 아이돌은 얼굴이 나오는 방송에 나갈 수 없다';
  return '';
}
// ── v362: 공개 오디션 달 (14-7) ──
// 사용자 (2026-12-16): 회사마다 오디션을 여는 달을 정하고, 다시 지원하는 기다림은 없앤다 — "대신 매달 지원 가능한 곳을 한 곳으로 줄여줘. 다른 실제 사람들한테도 적용해서 대형이 많은 달에는 사리는 식의 전략적 플레이도 필요하도록"
//   AUD_PM: 상반기 달 (하반기는 +6). 5 · 11월은 교내 연합 오디션 달이라 뺀다 (school.js SCH_AU)
//   음악 · 버츄얼 · 배우(모델) 소속사 · 댄스팀마다 하나. 같은 나라 · 분야 · 크기 안에서 고르게 (가장 적은 짝부터, 같으면 세계마다 정한 난수 — 켄고 기획)
//   s.w.aum: { 회사 번호: [달, 회사 이름] } — 회사가 생길 때가 아니라 처음 쓸 때 정한다 (새로 생긴 회사 · 같은 자리에 이름이 다른 새 회사도 여기서 한 번에)
const AUD_PM = [1, 2, 3, 4, 6], AUD_KD = new Set(['music', 'vtuber', 'actor', 'dance']);
function audMap(s) {
  if (typeof wOn !== 'function' || !wOn(s)) return null;
  const M = s.w.aum = s.w.aum || {};
  if (AGENCIES.every(a => !AUD_KD.has(a.kind) || a.off || (M[a.id] && M[a.id][1] === a.n))) return M;
  for (const id in M) { const a = AG[id]; if (!a || a.off || M[id][1] !== a.n) delete M[id]; }
  const grp = a => `${a.mkt}|${a.kind}|${a.tier}`, cnt = {}, C0 = () => AUD_PM.map(() => 0);
  for (const id in M) (cnt[grp(AG[id])] = cnt[grp(AG[id])] || C0())[AUD_PM.indexOf(M[id][0])]++;
  const add = AGENCIES.filter(a => AUD_KD.has(a.kind) && !a.off && !M[a.id]).sort((p, q) => q.tier - p.tier || (p.id < q.id ? -1 : 1));
  npcSeeded(`${s.w.id}:aum:${add.map(a => a.id).join(',')}`, () => {
    for (const a of add) { const C = cnt[grp(a)] = cnt[grp(a)] || C0(), lo = Math.min(...C), i = U.pick(AUD_PM.map((m, j) => j).filter(j => C[j] === lo)); C[i]++; M[a.id] = [AUD_PM[i], a.n]; }
  });
  return M;
}
//   세계가 없는 저장 (시험 등): 회사 번호로 정한 달
function audM(s, a) { const M = audMap(s), e = M && M[a.id]; if (e) return e[0]; let h = 0; for (const c of String(a.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return AUD_PM[h % AUD_PM.length]; }
function audOpen(s, a) { const m = audM(s, a), c = calM(s) + 1; return c === m || c === m + 6; }
function audNext(s, a) { const m = audM(s, a), c = calM(s) + 1; return c < m ? m : c < m + 6 ? m + 6 : m; } // 이달이 아닌 다음 오디션 달
function audMonTxt(s, a) { const m = audM(s, a); return `${m}·${m + 6}월`; }
// 주인공: 그 회사의 달이 아니면 · 이달 다른 공개 오디션에 이미 지원했으면 (7종 통틀어 한 곳 — s.audLast: 마지막으로 지원한 달 · 회사)
function audWhy(s, a) { if (!audOpen(s, a)) return `다음 오디션: ${audNext(s, a)}월`; const L = s.audLast; return L && L.t === s.t ? `이달은 ${L.n}에 지원했다` : ''; }
function audMark(s, a) { s.audLast = { t: s.t, id: a.id, n: a.n }; apBookUse(s); } // v363: 이달 예약은 끝난다
// ── v364: 공채 달 (14-7 — 기획-v364.md) ──
// 사용자 (2026-12-16): "개그맨/성우 공채랑 교수 임용만 1년에 한 번으로 달 정해서 하고 나머지는 수시로 해. 1년에 한 번 하는 것만 예약 가능하도록 해놓고 수시채용은 같은 곳에 넣으려면 6개월 기다리도록"
//   · v364 물음에: "1. 추천대로 (개그맨 3월 · 교수 임용 10월 · 성우는 방송사마다 다른 달) 2. ㅇㅋ (같은 달 여러 공채) 3. 실제 세계 신인도 공채 달에만 들어오는 게 몰입감이 좋을 거 같음"
// a.gong: { k: 'gag' 개그맨 (video.js) · 'pf' 교수 임용 (prof.js — 대학마다 조교수 · 겸임 · 산학 · 전임) · 'vo' 전속 성우 (anime.js — x: 그 방송사) }
//   예전 12개월 기다림은 없다. 같은 자리는 결과를 기다리는 동안만 못 낸다 (결과는 다음 회차 전에 나온다). 다른 공채끼리는 같은 달에 각각 낼 수 있다
//   공개 오디션의 한 달 한 곳 (audWhy)은 공채에 걸리지 않는다
// s.w.gongM: { 방송사 번호: [달, 이름] } — 방송사마다 다른 달 (처음 쓸 때 정한다 · 가장 적게 쓰인 달부터, 같으면 세계마다 정한 난수). 세계 신인 성우도 이 달에 (npc.js npcGongMonth)
const GONG_GAG = 3, GONG_PF = 10;
function gongMap(s) {
  if (typeof wOn !== 'function' || !wOn(s) || typeof VO_BCS === 'undefined') return null;
  const M = s.w.gongM = s.w.gongM || {}, L = VO_BCS.filter(x => x && !x.off);
  if (L.every(x => M[x.id] && M[x.id][1] === x.n)) return M;
  for (const id in M) { const x = DIST[id]; if (!x || x.off || M[id][1] !== x.n) delete M[id]; }
  const cnt = Array(12).fill(0); for (const id in M) cnt[M[id][0] - 1]++;
  const add = L.filter(x => !M[x.id]);
  npcSeeded(`${s.w.id}:gongM:${add.map(x => x.id).join(',')}`, () => {
    for (const x of add) { const lo = Math.min(...cnt), j = U.pick(cnt.map((c, i) => i).filter(i => cnt[i] === lo)); cnt[j]++; M[x.id] = [j + 1, x.n]; }
  });
  return M;
}
//   세계가 없는 저장 (시험 등): 방송사 번호로 정한 달
function gongBcM(s, x) { const M = gongMap(s), e = M && M[x.id]; if (e) return e[0]; let h = 0; for (const c of String(x.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 12 + 1; }
function gongM(s, a) { const g = a.gong; return g.k === 'gag' ? GONG_GAG : g.k === 'pf' ? GONG_PF : g.k === 'tj' ? TCJ.jm /* v411: 학교 채용 */ : gongBcM(s, g.x); }
function gongOpen(s, a) { return a.gong.k === 'tj' ? tcApW(s) /* v507: 9 · 10월 */ : calM(s) + 1 === gongM(s, a); }
// 다음 회차가 열리는 때 (s.t) — 이달이 공채 달이면 내년 그달
function gongNextT(s, a) { return s.t + ((gongM(s, a) - (calM(s) + 1) + 11) % 12 + 1); }
function gongWhy(s, a) { return gongOpen(s, a) ? '' : `다음 ${a.gong.k === 'tj' ? '채용' : '공채'}: ${gongM(s, a)}월`; }
// ───── v363: 공개 오디션 예약 (기획-v363.md — 사용자: "오디션 예약을 걸어놓을 수 있도록 해줘. 지금 시스템이면 스페이스 한 번 눌렀다가 내가 가려던 기획사 자동스킵될 거 같다")
// s.apBook: [{ k 회사 열쇠 ('ag:회사 번호'), n 회사 이름, id 지원 행동 번호, at 열리는 달 (s.t) }] — 주인공 것 (자녀로 이어 하면 새 상태라 비어 있다). 한 회차만 (지원하거나 '이번엔 안 함'이면 끝)
//   예약할 수 있는 것: 공개 오디션 (a.aud) 가운데 달 · 한 달 한 곳만 빼면 지원할 수 있고 (a.ok0), 지금 닫혀 있거나 이달은 이미 공개 오디션을 냈을 때 (그러면 다음 회차 — 6개월 뒤)
//   같은 회사 · 같은 회차는 한 건 (다른 자리를 고르면 바뀐다). 개수 한도는 없다 (같은 달 예약은 창 하나에 모인다)
//   v364: 공채 (a.gong)도 — 닫힌 달에만 (열렸으면 바로 지원), 다음 회차 하나. 자리마다 한 건 (다른 대학 · 방송사 · 교수 자리는 따로). kind: 'gong' (없으면 공개 오디션 — v363 예약)
//     k: 구직활동 회사 열쇠 (ui.js apKey — 'dist:방송사' · 'uni:대학' · 'direct:행동'), n: 예약할 때의 기관 이름 (문을 닫았거나 이름이 바뀌면 풀린다)
function apBookKind(b) { return b.kind || 'aud'; }
function apBookAt(s, a) {
  if (!a || !a.ok0 || !a.ok0(s) || (a.show && !a.show(s))) return 0; // v364: 나이 · 학위 단계처럼 보이기 조건 (show)도 (켄고 기획)
  if (a.aud) { if (audOpen(s, a.aud)) return s.audLast && s.audLast.t === s.t ? s.t + 6 : 0; return s.t + (audNext(s, a.aud) - (calM(s) + 1) + 12) % 12; }
  if (a.gong) return gongOpen(s, a) ? 0 : gongNextT(s, a);
  return 0;
}
function apBookSet(s, a) {
  const at = apBookAt(s, a); if (!at) return false;
  if (a.aud) { const k = 'ag:' + a.aud.id; s.apBook = (s.apBook || []).filter(b => !(b.k === k && b.at === at)); s.apBook.push({ k, n: a.aud.n, id: a.id, at }); return true; }
  const c = apCoOf(a), k = apKey(a, c);
  s.apBook = (s.apBook || []).filter(b => !(b.id === a.id && b.at === at));
  s.apBook.push({ kind: 'gong', k, n: c.co || a.n, id: a.id, at }); return true;
}
function apBookDel(s, k, id) { if (s.apBook) s.apBook = s.apBook.filter(b => !(b.k === k && b.id === id)); }
function apBookNow(s, kind) { return (s.apBook || []).filter(b => b.at === s.t && (!kind || apBookKind(b) === kind)); }
// 이달 공개 오디션 예약은 끝난다 (공개 오디션에 지원했거나 '이번엔 안 함') — v364: 공채 예약은 그대로
function apBookUse(s) {
  if (s.apBook && s.apBook.length) s.apBook = s.apBook.filter(b => !(b.at === s.t && apBookKind(b) === 'aud'));
  //   조언자 검토: 예약 창을 내려 두고 구직활동에서 바로 지원하면 빈 예약 창이 남았다 — 이달 예약이 끝나면 줄 선 · 떠 있는 예약 창도 치운다 (그 창의 고르기 안에서는 choose가 이미 pending을 비웠다)
  s.queue = s.queue.filter(q => q.id !== 'ap_book_due');
  if (s.pending && s.pending.id === 'ap_book_due') s.pending = null;
}
// v364: 공채 예약 하나 (id — 그 자리에 지원했다) 또는 이달 공채 예약 전부 (id 없음 — '이번엔 안 함')를 끝낸다. 이달 공채 예약이 다 끝나면 줄 선 · 떠 있는 공채 예약 창도 치운다
function apGongUse(s, id) {
  if (s.apBook && s.apBook.length) s.apBook = s.apBook.filter(b => !(b.at === s.t && apBookKind(b) === 'gong' && (!id || b.id === id)));
  if (apBookNow(s, 'gong').length) return;
  s.queue = s.queue.filter(q => q.id !== 'ap_gong_due');
  if (s.pending && s.pending.id === 'ap_gong_due') s.pending = null;
}
// 예약한 기관이 아직 있는지 (같은 번호에 이름이 다른 새 회사가 섰으면 풀린다)
function apBookLive(b) {
  const i = b.k.indexOf(':'), t = b.k.slice(0, i), v = b.k.slice(i + 1);
  if (t === 'ag') { const g = AG[v]; return !!g && !g.off && g.n === b.n; }
  if (t === 'dist') { const x = DIST[v]; return !!x && !x.off && x.n === b.n; }
  if (t === 'uni') { const u = typeof UNIS !== 'undefined' && UNIS[+v]; return !!u && u.n === b.n; }
  return JOB_APPLY.some(a => a.id === b.id);
}
// 달마다 (한 달 처리 끝 — pickEvent 뒤): 지난 예약 · 문을 닫았거나 같은 번호에 다른 회사가 선 예약은 지우고, 이달 예약이 있으면 묻는 창을 줄 세운다
//   조건이 안 맞게 된 예약은 지우지 않는다 (예약 창에서 이유와 함께 막힌다 — 그달 첫머리엔 지난달 지원 결과가 아직 줄에 있어서 — 조언자 검토 v364)
function apBookMonth(s) {
  const B = s.apBook; if (!B || !B.length) return;
  const gone = [];
  s.apBook = B.filter(b => { if (b.at < s.t) return false; if (!apBookLive(b)) { gone.push(b); return false; } return true; });
  for (const kd of ['aud', 'gong']) { const G = gone.filter(b => apBookKind(b) === kd); if (G.length) addLog(s, `${[...new Set(G.map(b => b.n))].join(' · ')} ${kd === 'aud' ? '공개 오디션' : '공채'} 예약이 풀렸다 (${kd === 'aud' ? '회사가 문을 닫았다' : '모집하던 곳이 없어졌다'}).`, 'career'); }
  apBookDue(s);
}
// 이달 예약이 남았으면 묻는 창 — 공개 오디션 창 (이달 이미 공개 오디션을 냈으면 이달 공개 오디션 예약은 끝낸다) 다음에 공채 창
//   v364: 바로 뜨는 창 (NOW_EVS)이 아니다 — 줄 선 차례대로 (지난달 지원 결과가 먼저. v363에는 예약 창이 결과보다 먼저 떠서 예약한 곳이 '결과를 기다리는 중'으로 막혔다 — 조언자 검토)
function apBookDue(s) {
  let on = false;
  if (apBookNow(s, 'aud').length) { if (s.audLast && s.audLast.t === s.t) apBookUse(s); else { queueEv(s, 'ap_book_due', 0, {}); on = true; } }
  if (apBookNow(s, 'gong').length) { queueEv(s, 'ap_gong_due', 0, {}); on = true; }
  return on;
}
// 달을 넘기기 전 (tick 첫머리 · 진행 단추): 이달 예약에 아직 답하지 않았으면 달을 넘기지 않고 창을 다시 띄운다 (창을 내렸거나 · 다른 창에 밀렸거나 · 밴드 · 솔로 중간 창에서 '그만둔다'를 골랐거나 · 불러온 뒤)
function apBookHold(s) {
  if (s.pending || !apBookDue(s)) return false;
  pullNow(s); if (!s.pending) { pullBack(s); if (!s.pending && apBookDue(s)) pullNow(s); } // 돌려 둔 창이 먼저 (inbox.js apBookWait) — 그 창이 사라졌으면 다시
  return !!s.pending;
}
// 내 회사 아이돌 오디션인데 아직 그달 지원자를 배정받지 않은 것 (npc.js tpAudRound가 d.pre를 적는다 · 한 번 뜬 창 (re · ids)은 빼고)
function audUnassigned(q) { return q.id === 'co_aud' && !q.re && !!q.d && q.d.kind === 'idol' && !q.d.pre && !q.d.ids; }
// 모든 직업 지원 · 한 번 하는 지원에 자숙과 겸직 규칙(한 번 하는 지원은 주인 조건도)을 씌운다. 모든 직업 파일이 JOB_APPLY · ACT_APPLY를 채운 뒤 ui.js가 한 번 부른다
// (자숙은 원래 scandal.js에서 씌웠는데, scandal.js보다 뒤에 읽는 직업 파일의 지원은 빠져 있었다)
function gateApplies() {
  if (gateApplies.done) return;
  gateApplies.done = true;
  for (const a of JOB_APPLY.concat(ACT_APPLY)) gateApply(a, JOB_APPLY.includes(a));
}
// v423: 지원 하나 (job: 구직 지원 — 아니면 한 번 하는 지원). 새로 생긴 학교의 지원 (teacher.js tcApAdd)도 이것으로
function gateApply(a, job) {
    const ok = a.ok, why = a.why, ex = jaTags(a.id);
    //   v354: 회사마다 있는 지원 (등록할 때 co: 회사 · coKey: 회사 열쇠)은 그 회사가 빈 자리면 보이지도 않고 지원할 수도 없다 (예비 자리까지 등록해 두어 새 회사가 생기면 바로 보인다)
    const co = a.co || (a.coKey && typeof coByKey === 'function' ? (coByKey(a.coKey) || {}).o : null), off = () => !!(co && co.off);
    if (co) { const sh = a.show; a.show = s => !off() && (!sh || sh(s)); }
    const jb = s => job ? (a.trk && !a.sw /* v411: 붙으면 하던 일을 모두 그만두는 자리 (교사) */ ? jobBlock(s, a.trk, ex) : '') : aaBlock(s, a);
    const pg = s => matRest(s); // v258: 산후조리 중에도
    // v237: 업계 냉대가 걸린 직업의 지원은 막지 않고, 합격 점수만 깎는다 (설명 글의 합격 가능성 · 지원할 때 굴리는 가능성 모두. COLD_AUD → music.js audP)
    if (job && a.trk) { const h = a.h, run = a.run, cw = f => function (s) { const c = coldSc(s, a.trk, 1.5); if (!c) return f.call(a, s); const p0 = COLD_AUD; COLD_AUD = c; try { return f.call(a, s); } finally { COLD_AUD = p0; } }; if (typeof h === 'function') { const h2 = cw(h); a.h = s => { const x = h2(s); return coldK(s, a.trk) ? `${x ? x + ' · ' : ''}업계 분위기가 싸늘하다` : x; }; } if (typeof run === 'function') a.run = cw(run); }
    //   v362: 공개 오디션 (aud: 그 회사 — 아이돌 · 밴드 연습생 · 솔로 · 버츄얼 · 댄스팀 입단 · 배우 · 모델)은 그 회사의 달에만, 한 달에 한 곳 (audWhy)
    //     ok0: 달 · 한 곳을 빼고 본 것 (구직활동에 닫힌 공개 오디션도 '다음 오디션: N월'로 보이게 · 새로 지원할 수 있게 된 곳 알림)
    //   v364: 공채 (gong: 개그맨 · 전속 성우 · 교수 임용)는 그 달에만 (gongWhy — 한 달 한 곳은 없다). ok0는 공개 오디션과 같다 (예약 · 알림)
    //   v364: 수시 (cdk: 같은 회사 같은 자리에 다시 지원할 수 있는 날을 적는 s.cd 열쇠 — 지원한 달 + 6). 그날만 남았으면 (나머지 조건은 맞으면 — 잠깐 빼고 본다) '다시 지원: N월'
    //     okWait: 구직활동에 남길지 (그날만 남았거나 · 지원한 바로 그 자리 — 결과를 기다리는 달까지)
    const au = a.aud, gg = a.gong, ck = a.cdk, ok0 = s => !off() && !s.hiatus && !pg(s) && !jb(s) && (!ok || ok(s));
    if (au || gg) a.ok0 = ok0;
    //     켄고 검수: 같은 직무 다른 회사의 결과를 기다리는 동안에도 남게 — 아직 오지 않은 결과 (줄의 앞날 사건)도 잠깐 빼고 본다
    const ckOnly = s => { if (!ck || !(s.cd[ck] > s.t)) return false; const v = s.cd[ck], Q = s.queue; delete s.cd[ck]; s.queue = Q.filter(q => q.at <= s.t); try { return !!ok0(s); } finally { s.cd[ck] = v; s.queue = Q; } };
    if (ck) a.okWait = s => s.cd[ck] > s.t && (s.cd[ck] - s.t >= 5 || ckOnly(s));
    a.ok = s => ok0(s) && !(au && audWhy(s, au)) && !(gg && gongWhy(s, a));
    a.why = s => s.hiatus ? `자숙 중이다 (${s.hiatus.left}개월 남음)` : pg(s) ? matWhy(s) : jb(s) || (au && (!ok || ok(s)) ? audWhy(s, au) : gg && (!ok || ok(s)) ? gongWhy(s, a) : ckOnly(s) ? `다시 지원: ${ymOfT(s, s.cd[ck]).m}월` : why ? why(s) : '');
    //   v364: 공채에 지원하면 (구직활동 · 예약 창 어디서든) 그 자리 예약은 끝난다
    if (gg) { const run = a.run; a.run = function (s) { const r = run.call(a, s); apGongUse(s, a.id); return r; }; }
    //   v365: 구직 지원이 줄 세운 사건 · 띄운 창에 jr (지원 결과를 기다리는 중 — guideWaiting: 졸업 · 오래 쉴 때 '취직' 창을 결과가 나올 때까지 미룬다)
    if (job) { const run = a.run; a.run = function (s) { const Q0 = new Set(s.queue), p0 = s.pending, r = run.call(a, s); for (const q of s.queue) if (!Q0.has(q) && !q.re && q.d && typeof q.d === 'object') q.d.jr = 1; if (s.pending && s.pending !== p0 && s.pending.d && typeof s.pending.d === 'object') s.pending.d.jr = 1; return r; }; }
}
// 지금부터 m개월 뒤가 몇 년 몇 월인지
function ymLater(s, m) { const tt = s.t + m; return `${s.birthYear + Math.floor((s.birthMonth + tt) / 12)}년 ${(s.birthMonth + tt) % 12 + 1}월`; }
// 계약이 있는 직업만: "계약 2031년 5월까지"
function contractLine(s, id) { const c = CAREERS[id]; if (!c || !c.cLeft || !trackOn(s, id)) return ''; const m = c.cLeft(s, s.tracks[id]); return m == null ? '' : `계약 ${ymLater(s, Math.max(0, m))}까지`; }
function careerStatus(s, id) { const c = CAREERS[id], st = c.status ? c.status(s, s.tracks[id]) : '', cl = contractLine(s, id); return st + (st && cl ? ' · ' : '') + cl; }
// 그 직업 활동과 가장 가까운 특기 하나 ("보컬 34레벨")
function careerSkill(s, id) {
  const c = CAREERS[id];
  if (!c || !c.mainSk || !trackOn(s, id)) return '';
  const k = c.mainSk(s, s.tracks[id]);
  if (!k) return '';
  return has(me(s), k) ? `${SKILLS[k].n} ${lvi(me(s), k)}레벨` : '';
}
// v219: 인기가 오르내린 만큼은 화살표로만 (숫자는 보여 주지 않는다)
function popArrow(d) { return d >= 5 ? '↑↑' : d > 0 ? '↑' : d <= -5 ? '↓↓' : '↓'; }
// v226: 화면 이름은 '대중 호감도' (코드에서는 그대로 pop · jpop)
// v225: 인기(그 직업으로서 대중이 나를 얼마나 좋게 보는지, 처음 50)의 단계 글. 아직 대중이 나를 모르면(popUnknown) 단계 대신 '아직 알려지지 않음'
function popWord(v) { return v >= 80 ? '사랑받는 중' : v >= 62 ? '좋게 보는 편' : v >= 42 ? '무난함' : v >= 25 ? '시선이 곱지 않음' : '미움받는 중'; }
function popUnknown(s) { return (s.fame || 0) < 8 && totalFans(s) < 1000; }
function repWord(v) { return v >= 80 ? '모두가 칭찬' : v >= 62 ? '좋은 사람' : v >= 42 ? '무난' : v >= 25 ? '뒷말 있음' : '적이 많음'; }
function wealthWord(w) { return w <= 1 ? '가장 가난한' : w <= 3 ? '형편이 빠듯한' : w <= 6 ? '평범한' : w <= 8 ? '형편이 넉넉한' : '아주 부유한'; }
// ───── 업계 냉대 (v237) ─────
// 하던 일을 갑자기 그만두고 다른 제안을 받으면(inbox.js walkTake) 그 직업 업계가 5년 동안 나를 차갑게 대한다. 막지는 않아서 그 일을 다시 시작할 수는 있다
// s.jobCold[직업] = { t0, until }. 세기 k = 남은 달 ÷ 60 (처음 1, 달마다 줄어 0). 화면에는 기간 · 숫자를 드러내지 않는다 ('업계 분위기가 싸늘하다'만)
//  · 섭외 · 제안: 올 가능성 × (1 − 0.9k) — 제안 창(inbox.js sendMsg) · 그 직업의 매달 섭외
//  · 반응: 그 직업의 작품 · 무대 · 방송 · 곡 점수 − 20k. 대중 호감도는 덜 오르고 더 내린다 (jpopAdd)
//    재 보고 자리마다 무게를 달리했다: 배우의 연기 평 − 30k · 작품 성적 − 10k, 모델 · 댄서 일감이 잘 나올 가능성 − 40k (다시 시작하면 쉬운 일부터라 20으로는 보통 실력도 거의 다 잘 나왔다)
//    목표: 주특기 50~60레벨은 처음 2년쯤 거의 잘되지 못하고, 85레벨부터는 잘될 수 있게
//  · 수입: 그 직업으로 버는 돈 × (1 − 0.5k) — 얼굴이 나오는 직업은 일감 값 · 정산에서 미리 깎고(창에 보이는 돈과 같게), 그 밖의 직업은 earn에서 깎는다
//  · 구직활동 오디션: 합격 점수 − 30k (gateApplies → COLD_AUD → music.js audP)
const COLD_M = 60, COLD_SC = 20, COLD_OFFER = 0.9, COLD_PAY = 0.5, COLD_POP = 0.6;
function coldK(s, id) { const c = id && s && s.jobCold && s.jobCold[id]; return c && c.until > s.t ? U.clamp((c.until - s.t) / COLD_M, 0, 1) : 0; }
function coldSc(s, id, w = 1) { return COLD_SC * coldK(s, id) * w; }
function coldOfferM(s, id) { return 1 - COLD_OFFER * coldK(s, id); }
function coldPayM(s, id) { return 1 - COLD_PAY * coldK(s, id); }
let COLD_AUD = 0; // 구직활동 지원 하나를 보는 동안 그 직업의 냉대 점수 (music.js audP가 뺀다)
// 업계를 부르는 말 ('가요 업계에서 …'). 없으면 직업 이름 그대로
const COLD_FIELD = { band: '밴드', solo: '가요', player: '연주', dancer: '댄스', variety: '예능', youtube: '인터넷 방송', voice: '성우', director: '영상 연출', writer: '시나리오', adir: '애니메이션', animator: '애니메이션', illust: '일러스트', tutor: '학원', prof: '대학', anr: '음악 기획', marketer: '마케팅', editor: '영상 편집', translator: '번역', headhunter: '인재 채용', teacher: '교육' };
function coldField(id) { return COLD_FIELD[id] || evJobN(id); }

// ───── 기록 ─────
// v179: 맡긴 일(CEO · 전담 프로듀서)이 남기는 기록은 dl 표시를 붙여 요약 창의 '특별한 일'에 넣지 않는다 (DL_N > 0인 동안)
let DL_N = 0;
// v420: 회사 일로 남는 기록에는 그 회사 종류 f를 붙인다 — 한 달 결과의 회사 칸 (LOG_F: 회사의 달 처리 coMonth · coWithCeo · 회사 사건 ledPush가 도는 동안. 'x' 여럿이라 모름 → 모회사 칸)
let LOG_F = '';
function logIn(f, fn) { const o = LOG_F; LOG_F = f; try { return fn(); } finally { LOG_F = o; } }
function dlRun(fn) { DL_N++; try { return fn(); } finally { DL_N--; } }
function addLog(s, x, k, f) {
  const o = { t: s.t, a: age(s), x, k: k || '' }; if (DL_N > 0) o.dl = 1; if (f == null) f = LOG_F; if (f) o.f = f; s.log.push(o);
  if (s.log.length > 4000) s.log.splice(0, s.log.length - 4000);
}
function milestone(s, x) { s.ms.push({ a: age(s), x }); }
function msText(m) { return /^(\d+세|\d{4}년|타고난)/.test(m.x) ? m.x : `${m.a}세에 ${m.x}`; }
function award(s, n) { s.awards.push({ n, y: calY(s), a: age(s) }); milestone(s, `${age(s)}세에 ${josa(n, '을를')} 받았다.`); }
// 작품별 수입(w.pay): 출연료·연출료·원고료·정산금·상금·저작권료 등을 모두 '수입'으로 그 작품에 모은다
// 공개 전에 받은 돈은 s.payPend[제목]에 두었다가 작품이 기록될 때 합치고, 공개 뒤에 들어오는 돈(저작권료·판권 등)은 workPay로 더한다
function payPend(s, title, v) { if (!(v > 0) || !title) return; s.payPend = s.payPend || {}; s.payPend[title] = (s.payPend[title] || 0) + Math.round(v); }
function workPay(s, title, v) { if (!(v > 0) || !title) return; for (let i = s.works.length - 1; i >= 0; i--) if (s.works[i].title === title) { s.works[i].pay = (s.works[i].pay || 0) + Math.round(v); return; } }
function addWork(s, w) {
  const pend = (s.payPend || {})[w.title] || 0; if (pend) delete s.payPend[w.title];
  const pay = Math.round((w.pay || 0) + pend);
  s.works.push(Object.assign({ y: calY(s), a: age(s) }, w, { pay: pay || undefined }));
}

// v224: 선택 결과 한 줄에 같은 특기가 두 번 적히지 않게 합친다 — "(보컬 +1 · 스트레스 -4) [보컬 +2]" → "(보컬 +3 · 스트레스 -4)"
// 괄호는 결과로 오른 만큼(fx), 대괄호는 이미 가진 특기를 사건에서 또 골라 오른 만큼(learnMe)이다
function skMerge(x) {
  if (typeof x !== 'string' || x.indexOf(' [') < 0) return x;
  const rx = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), at = n => new RegExp('((?:\\(|· )' + rx(n) + ' \\+)(\\d+)(?= ·|\\))'), add = {};
  const x0 = x.replace(/ \[[^\[\]]+\]/g, '');
  let y = x.replace(/ \[([^\[\]]+)\]/g, (m, body) => {
    const its = body.split(' · '); if (!its.every(it => /^.+ \+\d+$/.test(it))) return m;
    const keep = its.filter(it => { const mm = /^(.+) \+(\d+)$/.exec(it); if (!at(mm[1]).test(x0)) return true; add[mm[1]] = (add[mm[1]] || 0) + +mm[2]; return false; });
    return keep.length ? ` [${keep.join(' · ')}]` : '';
  });
  for (const n in add) y = y.replace(at(n), (m, a, b) => a + (+b + add[n]));
  return y;
}
// 수치를 바꾸고 "(보컬 +2 · 돈 -3만 원)" 같은 꼬리말을 돌려준다. sk: { 특기: 양 } 은 배운 특기만 오른다
function fx(s, o) {
  const parts = [];
  for (const k in o) {
    const v = o[k];
    if (!v) continue;
    if (k === 'sk') { for (const x in v) { const t = bumpSkill(s, x, v[x]); if (t) parts.push(t); } }
    else if (k === 'pop') { const L = popJobsOn(s); if (L.length) { const d = Math.round(jpopAll(s, v)); if (d) parts.push('대중 호감도 ' + popArrow(d)); } }
    else if (k === 'jp') { for (const id in v) { const d = Math.round(jpopAdd(s, id, v[id])); if (d) parts.push(`${jobName(id)} 대중 호감도 ${popArrow(d)}`); } }
    else if (k === 'fame') { const b = s.fame || 0; addFame(s, v); const d = Math.round(s.fame) - Math.round(b); if (d) parts.push('인지도 ' + sgn(d)); }
    else if (k === 'stress' || k === 'rep') {
      let vv = v;
      // 사건으로 오르는 스트레스: 노력파는 더(stressGain), 예민함은 감정 기복이 커서 더(swing)
      if (k === 'stress' && v > 0) vv = v * pm(s, 'stressGain') * pm(s, 'swing');
      const b = s[k]; s[k] = U.clamp(b + vv, 0, 100);
      const d = Math.round(s[k]) - Math.round(b);
      if (d) parts.push({ stress: '스트레스', rep: '평판' }[k] + ' ' + sgn(d));
    } else if (k === 'money') {
      // 고등학교 졸업 전 자잘한 지출은 가족이 낸다 (내 돈은 그대로)
      const fam = v < 0 && !graduated(s) && parentsAlive(s).length;
      addMoney(s, v, v > 0 ? '기타 수입' : '기타 지출');
      parts.push(fam ? '가족이 낸 돈 ' + fmtWon(-v) : '돈 ' + (v > 0 ? '+' : '') + fmtWon(v));
    } else if (k === 'fkr' || k === 'fjp' || k === 'fus') {
      const m = k.slice(1); const b = s.fans[m];
      s.fans[m] = Math.max(0, Math.round(b + v));
      const d = s.fans[m] - b;
      if (d) parts.push(MK_N[m] + ' 팬 ' + (d > 0 ? '+' : '-') + fmtFans(Math.abs(d)));
    } else if (k === 'tal') { for (const t in v) { const p = me(s); const b = p.tal[t]; p.tal[t] = U.clamp(b + v[t], 0, 100); const d = p.tal[t] - b; if (d && !TALENT_BY[t].hidden) parts.push(`${TALENT_BY[t].n} 재능 ${sgn(d)}`); } }
  }
  return parts.length ? ' (' + parts.join(' · ') + ')' : '';
}

let MONEY_TAP = null;
// ───── 결산표 장부 (v204) ─────
// 사건(창) 하나가 준비(init)하고 고르는 동안 바뀐 돈 · 팬 · 평가를 그 사건 줄(s.led)에 모은다. 요약 창 '🧾 결산표'가 대상(나 · 그룹 · 회사)마다 표로 보여 준다 (ui.js tsLed)
// 돈은 쌓이기만 하는 합계(s.ledA: 내 돈 들어옴 · 나감, 회사마다 들어옴 · 나감)를 사건 앞뒤로 견준다. 사건 안에서 또 열린 사건은 그 줄로 가고 바깥 줄에서는 뺀다
// 굿즈 · 콘서트처럼 사건이 아닌 일은 ledWrap으로 감싼다 (company.js)
const LED_ST = [];
function ledA(s) { return s.ledA || (s.ledA = { pi: 0, po: 0, c: {} }); }
// v210: 그룹 달 처리(매달 방송 수익 · 음원 · 정산 등) 중에 오간 회사 돈은 그 그룹 몫으로 따로 센다 (A.g[그룹][회사]) → 결산표에서 회사 '기타'가 아니라 그 그룹 줄로
//   그 사이 사건 줄(ledWrap 등)이 열리면 그 줄 몫이니 세지 않는다 (LED_GMD: 그룹 달 처리를 시작할 때 사건 줄 깊이)
let LED_GM = null, LED_GMD = 0, LED_GT = null;
function ledGM(g, fn) { const p = LED_GM, pd = LED_GMD, pt = LED_GT; LED_GM = g.id; LED_GMD = LED_ST.length; LED_GT = ledGT(g); try { return fn(); } finally { LED_GM = p; LED_GMD = pd; LED_GT = pt; } }
function ledCo(s, f, v) {
  if (!s || !v) return; const A = ledA(s), o = A.c[f] || (A.c[f] = { i: 0, o: 0 }); if (v > 0) o.i += v; else o.o -= v;
  if (LED_GM != null && LED_ST.length === LED_GMD) { const G = A.g || (A.g = {}), x = G[LED_GM] || (G[LED_GM] = {}), y = x[f] || (x[f] = { i: 0, o: 0 }); if (v > 0) y.i += v; else y.o -= v; if (LED_GT) (A.gt || (A.gt = {}))[LED_GM] = LED_GT; }
}
function ledSnapA(s) { const A = ledA(s), c = {}, g = {}; for (const f in A.c) c[f] = { i: A.c[f].i, o: A.c[f].o }; for (const id in A.g || {}) { g[id] = {}; for (const f in A.g[id]) g[id][f] = { i: A.g[id][f].i, o: A.g[id][f].o }; } return { pi: A.pi, po: A.po, c, g }; }
function ledCoOn(s) { return typeof coOn === 'function' && coOn(s); }
function ledGF(s) { const o = {}; if (ledCoOn(s)) for (const g of coT(s).groups || []) o[g.id] = coGFans(g); return o; }
function ledRep(s) { const o = {}; if (ledCoOn(s)) { const t = coT(s); for (const f in t.f) o[f] = t.f[f].rep || 0; } return o; }
function ledGT(g) { return { k: 'g:' + g.id, n: g.name, kd: g.solo ? coGrpKN(g) : g.kind === 'band' ? '밴드' : g.kind === 'vt' ? '버츄얼 아이돌' : g.members.length === 1 ? '솔로' : '아이돌 그룹', f: coGF(g), g: g.id, ic: g.kind === 'band' ? '🎸' : g.kind === 'vt' ? '🎙️' : '🎤' }; }
function ledCT(t, f) { return { k: 'c:' + f, n: coFName(t, f), kd: CO_FIELDS[f] ? CO_FIELDS[f].n : '회사', f, ic: CO_FIELDS[f] ? CO_FIELDS[f].ic : '🏢' }; }
// 사건의 대상: 그룹(d.gid) → 그 그룹, 회사 일(co_) → 그 회사, 내 직업 일 → 나. 직업과 상관없는 생활 일은 줄을 만들지 않는다 ('그 밖에'로 간다)
function ledTgt(s, id, d) {
  const ev = EVENTS[id] || {}; d = d || {};
  if (/^co_/.test(id) && ledCoOn(s)) {
    const t = coT(s), g = d.gid != null ? coGroup(s, d.gid) : null;
    if (g) return ledGT(g);
    let f = null; try { f = coEvF(s, id, d); } catch (e) { }
    return ledCT(t, f && t.f[f] ? f : d.f && t.f[d.f] ? d.f : coMainF(t));
  }
  const j = evJobOf(s, id, d);
  return j || ev.tag === 'career' ? { k: 'me', n: me(s).name, kd: '나', j, ic: '👤' } : null;
}
function ledAct(s, id, d, T) {
  const ev = EVENTS[id] || {};
  if (ev.ledA) { try { return ev.ledA(s, d); } catch (e) { } }
  let ti = ''; try { ti = typeof ev.title === 'function' ? ev.title(s, d) : ev.title; } catch (e) { }
  ti = String(ti || evCat(ev, s, d) || '').replace(/\s+/g, ' ');
  return T && T.n ? ti.replace(`「${T.n}」의 `, '').replace(`「${T.n}」 `, '') : ti;
}
function ledZ() { return { pi: 0, po: 0, c: {}, fans: 0, gf: {}, rep: {}, dv: [] }; }
function ledAddTo(a, b, sg) {
  sg = sg || 1; a.pi += sg * b.pi; a.po += sg * b.po; a.fans += sg * b.fans;
  for (const f in b.c) { const o = a.c[f] || (a.c[f] = { i: 0, o: 0 }); o.i += sg * b.c[f].i; o.o += sg * b.c[f].o; }
  for (const k in b.gf) a.gf[k] = (a.gf[k] || 0) + sg * b.gf[k];
  for (const k in b.rep) a.rep[k] = (a.rep[k] || 0) + sg * b.rep[k];
  a.dv = dvAdd(a.dv, sg > 0 ? b.dv : b.dv.map(([k, v]) => [k, -v]));
  return a;
}
function ledPush(s, id, d, tgt) { const lf = LOG_F; LOG_F = id ? evCoF(s, id, d) : tgt && tgt.f ? tgt.f : lf; LED_ST.push({ lf, id, d, tgt, a: ledSnapA(s), fans: totalFans(s), gf: ledGF(s), rep: ledRep(s), e0: evalSnap(s), ch: ledZ() }); }
function ledPop(s, tok, x) {
  const fr = LED_ST.pop(); if (!fr) return; LOG_F = fr.lf;
  const A = ledSnapA(s), gf = ledGF(s), rep = ledRep(s), tot = ledZ();
  tot.pi = A.pi - fr.a.pi; tot.po = A.po - fr.a.po; tot.fans = totalFans(s) - fr.fans; tot.dv = evalDiff(fr.e0, evalSnap(s));
  for (const f in A.c) { const o = fr.a.c[f] || { i: 0, o: 0 }, di = A.c[f].i - o.i, dO = A.c[f].o - o.o; if (di || dO) tot.c[f] = { i: di, o: dO }; }
  for (const k in gf) if (fr.gf[k] != null && gf[k] !== fr.gf[k]) tot.gf[k] = gf[k] - fr.gf[k];
  for (const f in rep) if (fr.rep[f] != null && Math.abs(rep[f] - fr.rep[f]) > 1e-6) tot.rep[f] = rep[f] - fr.rep[f];
  const up = LED_ST[LED_ST.length - 1]; if (up) ledAddTo(up.ch, tot);
  const own = ledAddTo(ledAddTo(ledZ(), tot), fr.ch, -1);
  let T = fr.tgt; if (!T) { try { T = ledTgt(s, fr.id, fr.d); } catch (e) { T = null; } }
  if (T) ledRowAdd(s, tok, T, fr.id, fr.d, own, x);
}
function ledRowAdd(s, tok, T, id, d, o, x) {
  const fans = T.g != null ? Math.round(o.gf[T.g] || 0) : T.k === 'me' ? Math.round(o.fans) : 0, rep = T.f && T.k !== 'me' ? o.rep[T.f] || 0 : 0, dv = T.k === 'me' ? o.dv : [];
  const cs = Object.keys(o.c).filter(f => o.c[f].i || o.c[f].o), L = s.led = s.led || [];
  let r = null; for (let i = L.length - 1; i >= Math.max(0, L.length - 60); i--) if (L[i].tok === tok) { r = L[i]; break; }
  // 바뀐 게 없으면 줄을 새로 만들지 않는다 (준비 때 이미 만든 줄이면 결과 글만 붙인다)
  if (!o.pi && !o.po && !cs.length && !fans && Math.abs(rep) < 0.05 && !dv.length) { if (r && x && !r.x) r.x = ledX(x); return; }
  if (!r) { r = { t: s.t, tok, k: T.k, n: T.n, kd: T.kd, ic: T.ic, f: T.f || null, g: T.g != null ? T.g : null, j: T.j || null, a: T.act || ledAct(s, id, d, T), pi: 0, po: 0, c: {}, fans: 0, rep: 0, dv: [] }; L.push(r); if (L.length > 600) L.splice(0, L.length - 600); }
  r.pi += o.pi; r.po += o.po; r.fans += fans; r.rep += rep; r.dv = dvAdd(r.dv, dv);
  for (const f of cs) { const c = r.c[f] || (r.c[f] = { i: 0, o: 0 }); c.i += o.c[f].i; c.o += o.c[f].o; }
  if (x && !r.x) r.x = ledX(x);
}
// 결과 글 첫 줄 (결산표 활동 아래 작게)
function ledX(x) { return String(x).replace(/<[^>]+>/g, '').split('\n')[0].slice(0, 160);
}
// 사건이 아닌 일(굿즈 · 콘서트 · 합동 콘텐츠)을 한 줄로: T 대상, act 활동 이름
function ledWrap(s, T, act, fn) { const tok = U.uid(); ledPush(s, null, null, Object.assign({}, T, { act })); let r; try { r = fn(); } finally { ledPop(s, tok, typeof r === 'string' ? r : ''); } return r; }
function addMoney(s, v, label, ent) {
  v = Math.round(v);
  // 고등학교 졸업 전 일상 지출은 가족 생활비로 처리한다
  if (v < 0 && !graduated(s) && parentsAlive(s).length && ['기타 지출', '군것질·용품'].includes(label)) { s.mon.familyPaid = (s.mon.familyPaid || 0) - v; return; }
  s.money += v;
  { const LA = ledA(s); if (v > 0) LA.pi += v; else LA.po -= v; } // v204 결산표 장부
  if (v > 0) { s.mon.inc += v; if (ent) { s.mon.ent += v; s.earned += v; s.lastEntT = s.t; } }
  else s.mon.exp += -v;
  if (label) { s.mon.items[label] = (s.mon.items[label] || 0) + v; s.yinc[label] = (s.yinc[label] || 0) + v; }
  // 요약 창의 큰 정산 한 줄 (v118 UI A4): 넘어가는 동안 들어온 돈을 이름별로 모은다. 지난달에도 들어온 돈(월급 · 매달 공연 수입)은 늘 들어오는 돈으로 친다
  if (label && v > 0) { const seen = s.incSeen = s.incSeen || {}, prev = seen[label]; seen[label] = s.t; if (MONEY_TAP) { const o = MONEY_TAP[label] = MONEY_TAP[label] || { v: 0, big: 0, reg: false }; o.v += v; o.big = Math.max(o.big, v); if (prev === s.t - 1) o.reg = true; } }
}
// 직업별 번 돈 (피드백 20): 업계에서 번 돈이 들어올 때 어느 직업으로 번 돈인지도 적는다 (s.jobEarn[직업])
// 직업은 ① earn에 직접 넘긴 것 ② 그 직업에서만 쓰는 돈 이름(EARN_LABEL) ③ 그 직업의 매달 처리 중이면 그 직업(EARN_JOB) 순서로 정한다
// 어느 직업도 아닌 돈(시상식 상금·아르바이트 등)은 '그 밖에'로 보인다. brand·musical은 직업이 아닌 활동 묶음이다
let EARN_JOB = null;
const EARN_LABEL = {
  '단편 상영권 판매': 'director', '부가 판권': 'director', '뮤직비디오 연출': 'director', '광고 연출': 'director',
  '전속 계약금': 'director',
  '원고료': 'writer', '공모전 상금': 'writer', '각본 수정료': 'writer', '2차 판권·굿즈': 'writer',
  '유료 광고 영상': 'youtube', '굿즈 판매': 'youtube', '개인 행사': 'youtube', '라이브온 광고비': 'youtube', '라이브온 광고 수익': 'youtube',
  '페스티벌 출연료': 'band', '공연 정산': 'band', '공연 수입': 'band',
  '음반·음원 정산': 'solo', '일본 공연': 'solo', '오디션 우승 상금': 'solo', '공연·행사': 'solo',
  '세션 연주비': 'player', '독주회 출연료': 'player', '공연·레슨': 'player',
  '곡값': 'composer', '작사 계약금': 'lyricist',
  '프로듀싱 비용': 'producer', '성과급': 'producer', 'A&R 성과급': 'anr', '데뷔 성과급': 'trainer', '안무비': 'trainer', '캐스팅 성과급': 'acttrainer',
  '예능 출연료': 'variety', '방송사 공채 월급': 'variety', '출연료': 'actor', '편집비': 'editor', '전담 편집 월급': 'editor', '모델 출연료': 'model', '댄서 출연료': 'dancer', '안무 창작료': 'dancer', '작화비': 'animator', '일러스트 작업비': 'illust', '교수 월급': 'prof', '교사 월급': 'teacher', '강의료': 'prof', '학원 강의료': 'tutor', '인강 수익': 'tutor', '교재 인세': 'tutor', '마케팅 월급': 'marketer', '마케팅 성과급': 'marketer', '헤드헌터 인센티브': 'headhunter', '번역 월급': 'translator', '번역료': 'translator', '이모티콘 판매 수익': 'illust', '웹툰 원고료': 'webtoon', '웹툰 유료 결제': 'webtoon', '웹툰 판권료': 'webtoon', '웹툰 공모전 상금': 'webtoon', '웹소설 원고료': 'webnovel', '웹소설 유료 결제': 'webnovel', '웹소설 판권료': 'webnovel', '웹소설 공모전 상금': 'webnovel', '애니 연출료': 'adir', '성우 출연료': 'voice',
  '3D 데뷔 방송 후원': 'vidol', '굿즈': 'vidol', '3D 라이브': 'vidol', '이적 계약금': 'vidol',
  '광고 모델료': 'brand', '뮤지컬 출연료': 'musical',
};
const EARN_EXTRA = { brand: '📺 광고 모델', musical: '🎭 뮤지컬' };
// 최근 12달 수입 기록 (직업 창 '수입'의 '최근 1년 평균', 피드백 24)
function incPush(t, v) { (t.incH = t.incH || []).push(Math.round(v || 0)); if (t.incH.length > 12) t.incH.shift(); }
function incAvg(t) { const H = t.incH || []; return H.length ? Math.round(H.reduce((a, b) => a + b, 0) / H.length / 1e4) * 1e4 : 0; }
function jobEarnAdd(s, j, v) { if (!j || !(v > 0)) return; const E = s.jobEarn = s.jobEarn || {}; E[j] = (E[j] || 0) + Math.round(v); }
function earn(s, v, label, job) {
  if (!(v > 0)) return;
  const j = job || EARN_LABEL[label] || EARN_JOB, co = txKind(label, j) === 'o' ? null : ownCo(s, j); // v504: 상금은 내 회사 소속이어도 내가 받는다 (다른 회사 소속일 때와 같게)
  // v237: 업계 냉대 — 얼굴이 나오는 직업은 일감 값 · 정산에서 이미 깎았다. 그 밖의 직업은 여기서 깎는다
  if (j && !FACE_JOBS.includes(j) && coldK(s, j)) v = Math.round(v * coldPayM(s, j));
  // 내 회사 소속 활동이면 수익은 자본금으로 (대표 월급 · 배당으로 받을 때 '업계에서 번 돈'이 된다 — v487)
  // v488: 그 회사의 다른 아티스트처럼 회사 몫을 뗀 나머지를 바로 받는다 (shares.js ownPay)
  if (co) { const f = ownCoF(s, j); coIn(co, v, OWN_CO_N[j] + ' 수입', f); return ownPay(s, co, f, j, v); }
  addMoney(s, v, label, true); jobEarnAdd(s, j, v); txIn(s, v, label, j); // v503: 미리 떼는 세금 (tax.js)
}
// ───── 내 회사 소속 활동 (v105, 9-2) ─────
// 회사 대표가 회사 분야와 같은 아티스트 일을 하면 내 회사 소속으로 친다
//  기획사 → 솔로 가수 · 밴드 · 연주가 / 버츄얼 아이돌 기획사 → 개인세 버튜버 / MCN → 스트리머 · 버튜버
// 그 일의 비용과 수익은 모두 자본금에서 나가고 자본금으로 들어온다. 회사 그룹 · 기수 · 크리에이터 명단에 나를 넣지는 않는다
const OWN_CO_N = { solo: '대표 솔로 활동', band: '대표 밴드 활동', player: '대표 연주 활동', youtube: '대표 채널 활동' };
function ownCoFit(t, job, vt) { if (t.hire) return false; const f = t.f || {}; return job === 'youtube' ? !!(f.mcn || (vt && f.vidol)) : !!OWN_CO_N[job] && !!(f.music || f.label); } // v261: 레이블도 (js/label.js)
// 지금 그 일을 내 회사 소속으로 하고 있으면 회사(s.tracks.agency), 아니면 null
function ownCo(s, job) {
  if (!job || !OWN_CO_N[job] || !trackOn(s, 'agency') || !trackOn(s, job)) return null;
  const j = s.tracks[job];
  if (j.st === 'signed' || (job === 'youtube' && (j.mcn || j.corp))) return null;
  return ownCoFit(s.tracks.agency, job, j.mode === 'vt') ? s.tracks.agency : null;
}
// 아직 시작하지 않은 일을 시작할 때 (버튜버 아바타 맞추기)
function ownCoNew(s, job, vt) { return trackOn(s, 'agency') && ownCoFit(s.tracks.agency, job, vt) ? s.tracks.agency : null; }
function ownCoTag(s, job) { const t = ownCo(s, job); return !t ? '' : ownCoF(s, job) === 'label' ? `내 레이블 「${coFName(t, 'label')}」 소속` : `내 회사 「${t.name}」 소속`; }
// 그 일에 쓸 수 있는 돈 · 그 일의 비용 내기 (내 회사 소속이면 자본금에서)
// 내 회사 소속 활동은 그 분야 회사 돈으로 (v169: 회사마다 자본금): 솔로 · 밴드 · 연주는 기획사, 채널은 MCN (버튜버는 버츄얼 아이돌 기획사가 있으면 거기)
// v261: 레이블이 있으면 솔로 · 밴드 · 연주는 레이블 돈으로 (기획사와 레이블이 다 있어도 레이블)
function ownCoF(s, job) { const t = s.tracks.agency || {}, f = t.f || {}; return job === 'youtube' ? (f.vidol && (!f.mcn || (s.tracks.youtube || {}).mode === 'vt') ? 'vidol' : 'mcn') : f.label ? 'label' : 'music'; }
function jobMoney(s, job) { const t = ownCo(s, job); return t ? coM(t, ownCoF(s, job)) : s.money; }
function jobPay(s, v, label, job) { const t = ownCo(s, job); if (t) { coOut(t, v, OWN_CO_N[job] + ' 비용', ownCoF(s, job)); ownOwe(t, job, v, label); } else { addMoney(s, -v, label); txCost(s, v, job); /* v503: 일하는 데 쓴 돈 */ } }
function addStress(s, v) { if (v > 0) v *= pm(s, 'stressGain'); s.stress = U.clamp(s.stress + v, 0, 100); }
function schoolBonus(s, k) {
  const a = age(s), e = s.edu;
  // 예술고 · 특성화고 학과(1.25)와 고등학교 동아리(1.2)는 서로, 그리고 장비와 곱한다 (v117 동아리)
  // v308: 학교 24곳에 다니면 (학교 기록 hs) 학과 특기는 연습마다 곱하지 않고 달마다 따로 학교 수업을 받는다 (school.js meSchLesson — NPC schLesM · schLesson과 같게)
  //   예전 학과 이름표(hsBonus 1.25)는 학교 기록이 없는 예전 저장 학생만 (v312에서 맞는 학교로 옮긴다)
  const hs = schoolYear(s) >= 10 && !e.graduated;
  let b = 1;
  if (e.hsBonus && hs && !me(s).hs && e.hsBonus.includes(k)) b *= 1.25;
  if (e.club === k && hs) b *= CLUB_MULT;
  if (b > 1) return b;
  if (inUni(s) && e.uni.bonus.includes(k)) return 1.25;
  if (tcMeBonus(s, k)) return 1.25; // v410: 교직 과정 · 교육대학원 (교육 · 고른 과목)
  return 1;
}

// ───── 이름·제목 ─────
// 지어낸 이름(그룹명·곡 제목·작품 제목)이 이번 인생에서 이미 나온 이름(내 그룹·밴드, 내 작품, 함께 일한 가수)과 겹치지 않게 한다
// 지금 진행 중인 인생은 tick이 기억해 둔다 (NAME_S)
let NAME_S = null;
// v283: 업계 인물(npc.js s.npc.L)의 이름도 쓴 이름으로 본다 — 업계 가수가 크게 늘어서(밴드 26팀) 내 밴드 · 새로 만드는 이름이 업계 인물과 겹치기 쉬워졌다
function npcNameUsed(s, n) { return !!(s && s.npc && Array.isArray(s.npc.L) && s.npc.L.some(x => x.n === n)); }
function usedNameSet(s) { return new Set((s.usedNames || []).concat(s.npc && Array.isArray(s.npc.L) ? s.npc.L.map(x => x.n) : [])); }
function nameTaken(n) { const s = NAME_S; return !!s && ((s.usedNames || []).includes(n) || (s.works || []).some(w => w.title === n || w.by === n) || npcNameUsed(s, n)); }
function freshName(gen) { let n; for (let i = 0; i < 40; i++) { n = gen(); if (!nameTaken(n)) return n; } return n; }
// 꾸밈말과 낱말이 같은 말을 품거나(새벽 새벽 · Moonlight Moon), 계절이 둘 다 들어가거나(한여름 겨울), 유명한 곡과 같으면 다시 뽑는다
function songPair(A, B) { let a, b, t; for (let i = 0; i < 50; i++) { a = U.pick(A); b = U.pick(B); t = a + ' ' + b; if (!a.includes(b) && !b.includes(a) && !(/봄|여름|가을|겨울/.test(a) && /봄|여름|가을|겨울/.test(b)) && !SONG_BAN.includes(t)) break; } return t; }
// 그룹 이름 + 뒤 글자: JUKEBOXS · MYTHOSS · FIREFLYS · HI-FIS처럼 읽기 어려운 짝은 빼고 고른다
// 뒤에 붙는 숫자는 그룹 인원수와 같고, 앞에 띄어쓰기나 _를 둔다 (STARFALL 5 · STARFALL_5). size 0 = 인원을 아직 모름(숫자 안 붙임), 안 주면 인원이 화면에 안 나오는 다른 회사 그룹이라 4~9명 중 하나
function groupNameRaw(size = U.int(4, 9)) { const b = U.pick(GROUP_NAMES), x = U.pick(GROUP_SUFFIX.filter(x => !(x === 'N' && !size) && !(x === 'S' && /[SXZHYI]$/.test(b)) && !(x === 'X' && /[SX]$/.test(b)))); return b + (x === 'N' ? U.pick([' ', '_']) + size : x); }
// v228: 곡 제목 다듬기 — ① 나올 때 계절과 어긋나는 제목(한겨울에 나오는 '여름' 곡 · 한여름의 '겨울' 곡)을 피한다 (곡은 지은 지 석 달 안에 나온다)
//   ② 내 지난 곡과 뒷말이 같은 제목(Vintage Drive 다음에 Golden Drive)을 피한다 ③ '강렬' · '힙합'은 늘 그 컨셉 낱말로 짓는다 (잔잔한 제목이 섞이지 않게)
function songSeasonOff(n) { const s = NAME_S; if (!s || s.birthMonth == null) return false; const M = [0, 1, 2, 3].map(i => (calM(s) + i) % 12); return (/여름|Summer/.test(n) && M.some(m => m === 11 || m <= 1)) || (/겨울|눈송이|Winter/.test(n) && M.some(m => m >= 5 && m <= 7)); }
// v231: 뒷말뿐 아니라 앞말이 같은 제목(희미한 호수 다음에 희미한 미로)도 피한다. 앞말 = 마지막 띄어쓰기 앞 전부
function songWordUsed(n) { const s = NAME_S, i = n.lastIndexOf(' '); if (!s || i < 0) return false; const a = n.slice(0, i), w = n.slice(i + 1); return (s.works || []).filter(x => /싱글|앨범|OST|피처링|곡$/.test(x.type || '')).slice(-14).some(x => { if (typeof x.title !== 'string' || x.title === n) return false; const j = x.title.lastIndexOf(' '); return j >= 0 && (x.title.slice(j + 1) === w || x.title.slice(0, j) === a); }); }
// 마흔 번 안에 못 찾으면 계절 · 뒷말은 접고, 이미 쓴 제목만 아닌 것으로 (예전 freshName과 같게)
function songFresh(gen) { let n, alt = null; for (let i = 0; i < 40; i++) { n = gen(); if (nameTaken(n)) continue; if (!songSeasonOff(n) && !songWordUsed(n)) return n; alt = alt || n; } return alt || n; }
function songTitleEn() { return songFresh(() => songPair(SONG_EA, SONG_EB)); }
// v219: 컨셉(c)을 알면 그 컨셉에 어울리는 낱말로 짓는다 (data.js SONG_C). 열에 한두 번은 예전처럼 아무 제목
function songTitle(c) {
  const T = c && typeof SONG_C !== 'undefined' ? SONG_C[c] : null;
  if (T && U.chance(c === '강렬' || c === '힙합' ? 1 : 0.95)) return songFresh(() => T.K && U.chance(0.12) ? U.pick(T.K) : U.chance(0.5) ? songPair(T.kA, T.kB) : songPair(T.eA, T.eB));
  return songFresh(() => U.chance(0.15) ? U.pick(SONG_K) : U.chance(0.47) ? songPair(SONG_A, SONG_B) : songPair(SONG_EA, SONG_EB));
}
// v230: 드라마 OST 제목 — 드라마 장르에 맞는 낱말로 짓는다 (data.js OST_G). x가 있는 장르(로맨스 · 스릴러 · 액션 · 판타지 · 학원물)는 가끔 그 곡 분위기(c)의 낱말로
function ostTitle(genre, c) { const G = typeof OST_G !== 'undefined' ? OST_G[genre] : null; if (!G) return songTitle(c); if (c && G.x && U.chance(G.x)) return songTitle(c); return songFresh(() => songPair(G.a, G.b)); }
// 채널 · 버튜버 이름 (10-5)
function hasBatchim(w) { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
// 스트리머 별명: '이'는 받침 있는 말 뒤에만(별이 · 달이), 앞말 끝 글자와 같은 글자는 안 붙인다(토끼토)
function ytNick() { for (let i = 0; i < 30; i++) { const a = U.pick(CH_A), b = U.pick(CH_B), n = a + b; if ((b === '이' && !hasBatchim(a)) || a.endsWith(b) || CH_BAN.includes(n)) continue; return n; } return U.pick(CH_A) + '맨'; }
// 스트리머 채널: 분야를 알면 40%는 분야에 맞는 이름, 나머지는 별명 + TV · 로그 · 채널 · 하우스 · 랩
function ytChName(cat) { return freshName(() => CH_CAT[cat] && U.chance(0.4) ? U.pick(CH_CAT[cat]) : ytNick() + U.pick(CH_SUF)); }
// 버튜버 RP 이름: 일본식 성 + 이름 90%, 한 단어 이름 10%. g('여' · '남')에 맞는 이름을 고른다 (모르면 아무거나)
// 성 + 이름이 통째로 이름난 이름과 같거나, 앞 두 글자가 같으면(하루노 하루 · 히나타 히나) 다시 뽑는다
function vtPool(L, g) { return g === '여' ? L.f.concat(L.u) : g === '남' ? L.m.concat(L.u) : L.f.concat(L.m, L.u); }
function vtRpRaw(g) { const solo = vtPool(VT_SOLO, g), given = vtPool(VT_GIVEN, g); if (U.chance(0.1)) return U.pick(solo); for (let i = 0; i < 30; i++) { const a = U.pick(VT_SUR), b = U.pick(given), n = a + ' ' + b; if (!VT_BAN.includes(n) && a.slice(0, 2) !== b.slice(0, 2)) return n; } return U.pick(solo); }
function vtGiven(n) { return String(n).split(' ').pop(); }
function vtRpName(g) { return freshName(() => vtRpRaw(g)); }
// ───── 회사 이름 (10-7) ─────
// v206: 처음부터 있는 회사의 이름 · 특징은 늘 같다 (예전엔 인생마다 이름을 CO_POOL에서 새로 뽑았다: 그 세이브는 s.coNames 그대로)
// 회사가 문을 닫고 새 회사가 생기면(coBust) 그 자리의 이름은 s.coNames, 특징 · 기획력은 s.coMod에 남는다
// 예전 세이브(s.coNames 없음)는 처음 이름 그대로
// v348: 방송사 · 성우 공채 채널 · 배급사는 한 목록 (data.js DISTRIBUTORS — 'dist:' 자리 하나). 예능 방송사 (BROADCASTERS)는 이름을 정한 뒤 그 목록에서 다시 만든다 (applyCoNames)
function coSlots() {
  const S = [], add = (k, pool, o, after, bust) => S.push({ k, pool, o, bust, get: () => o.n, set: n => { o.n = n; if (after) after(n); } });
  for (const a of AGENCIES) add('ag:' + a.id, 'ag_' + a.kind + (a.mkt === 'kr' ? '' : '_' + a.mkt), a, null, true);
  PROD_COS.forEach((x, i) => add('prod:' + i, 'prod', x, coProdCo, true)); // v354: PROD_CO는 문을 연 제작사 이름만
  ANIME_COS.forEach((x, i) => add('ani:' + i, 'ani', x, null, true));
  for (const d of DISTRIBUTORS) add('dist:' + d.id, d.pool || 'dist_' + d.ch, d);
  for (const id of Object.keys(WB_PLATS)) WB_PLATS[id].forEach((x, i) => add(`plat:${id}:${i}`, 'plat_' + id, x));
  TU_COS.forEach((x, i) => add('tu:' + i, `tu_${x.kind}_${x.tier}`, x, null, true));
  // 광고 브랜드 · 대학 (v115). 둘 다 뒤에 읽히는 파일(video.js · prof.js)에 있지만, 이 함수는 게임을 시작하거나 불러올 때만 불린다
  const BC = { 화장품: 'cos', 음료: 'drk', 게임: 'gam', 패션: 'fas', 식품: 'fod', 통신: 'tel' };
  for (const b of BRANDS) add('br:' + b.id, 'br_' + BC[b.cat] + (b.img === '고급' ? '_lux' : ''), b);
  UNIS.forEach((x, i) => add('uni:' + i, ['예술 특성화', '방송·공연'].includes(x.con) ? 'uni_art' : 'uni', x));
  return S;
}
let CO_DEF = null;
// 처음 이름을 한 번만 담아 둔다
//   v353: tv — 처음 크기와 크기에 따라 바뀌는 값 (coTierApply)
//   v354: res — 예비 자리 (data.js CO_RES — 처음엔 비어 있다)
function coDefaults() { if (!CO_DEF) { const D = { mod: {}, tv: {}, res: {} }; for (const x of coSlots()) { D[x.k] = x.get(); if (x.o && x.o.res) D.res[x.k] = 1; if (x.o && x.o.con) D.mod[x.k] = { con: x.o.con, plan: x.o.plan }; if (x.bust && x.o && x.o.tier) D.tv[x.k] = { tier: x.o.tier, eq: x.o.eq, thr: x.o.thr, cut: x.o.cut, min: x.o.min }; } CO_DEF = D; } return CO_DEF; }
// v353 (14-7): 크기에 따라 바뀌는 값 (오디션 문턱 thr · 기본 계약 몫 cut · 연습실 장비 eq · MCN 가입 문턱 min) — 처음 크기면 처음 값,
//   바뀌었으면 그 크기의 표 값에 처음 값이 처음 크기의 표 값에서 떨어진 만큼을 더한다 (회사마다 다른 문턱 · 몫을 그대로). 이미 맺은 계약은 그대로 (새 계약부터). 첫 어림 — 14-11에서 맞춤
//   버츄얼 기본 몫은 바꾸지 않는다 (Codex 검수: 세계 기수 정산이 지금 몫 sl.o.cut을 써서 이미 데뷔한 기수의 몫까지 바뀌었다)
const CO_TV = { thr: { music: [0, 20, 28, 38], actor: [0, 15, 24, 34], vtuber: [0, 18, 26, 34] }, cut: { music: [0, 0.48, 0.53, 0.62], actor: [0, 0.2, 0.25, 0.3], cp: [0, 0.3, 0.35, 0.4] }, min: { mcn: [0, 2000, 1e4, 5e4] } };
function coTierApply(k, o, nt) {
  const d = coDefaults().tv[k];
  if (!d || !o || !nt) return;
  o.tier = nt;
  if (d.eq != null) o.eq = nt === d.tier ? d.eq : nt;
  for (const f of ['thr', 'cut', 'min']) {
    if (d[f] == null) continue;
    const T = CO_TV[f][o.kind];
    o[f] = nt === d.tier || !T ? d[f] : f === 'min' ? T[nt] : f === 'cut' ? Math.round((T[nt] + d[f] - T[d.tier]) * 100) / 100 : Math.round(T[nt] + d[f] - T[d.tier]);
  }
}
function rollCoNames(s) {
  coDefaults();
  const by = {}, out = {};
  for (const x of coSlots()) (by[x.pool] = by[x.pool] || []).push(x);
  for (const [p, L] of Object.entries(by)) { const names = U.shuffle((CO_POOL[p] || []).slice()); L.forEach((x, i) => { out[x.k] = names[i] || CO_DEF[x.k]; }); }
  s.coNames = out;
}
// v354 (14-7): 빈 자리 (문을 닫고 아직 새 회사가 없는 자리 · 아직 열지 않은 예비 자리) — s.coOff { 자리 열쇠: 1 }. 새 인생 · 예전 저장은 예비 자리만
//   빈 자리는 o.off = 1, 이름은 빈 자리 표시 (∅ + 자리 열쇠 — 문 닫은 회사의 옛 이름으로 찾히지 않게 · 서로 겹치지 않게). 회사 목록을 쓰는 곳은 모두 빈 자리를 건너뛴다
function coOffMap(s) { if (!s) return coDefaults().res; if (!s.coOff) s.coOff = Object.assign({}, coDefaults().res); return s.coOff; }
function coIsOff(s, k) { return !!coOffMap(s)[k]; }
const CO_OFF_N = k => '∅' + k;
// 문을 연 영상 제작사 이름 (작품을 맡길 때 고르는 목록 — video.js PROD_CO)
function coProdCo() { if (typeof PROD_CO !== 'undefined') PROD_CO.splice(0, PROD_CO.length, ...PROD_COS.filter(x => !x.off).map(x => x.n)); }
function applyCoNames(s) {
  const D = coDefaults(), N = (s && s.coNames) || {}, cur = {}, F = coOffMap(s);
  const M = (s && s.coMod) || {};
  for (const x of coSlots()) {
    if (x.bust) x.o.off = F[x.k] ? 1 : 0;
    if (x.o.off) { x.set(CO_OFF_N(x.k)); cur[x.k] = x.o.n; continue; }
    const n = N[x.k] || D[x.k]; x.set(n); cur[x.k] = n;
    const d = D.mod[x.k], m = M[x.k];
    if (D.tv[x.k]) coTierApply(x.k, x.o, (m && m.tier) || D.tv[x.k].tier); // v353: 1월 평가 · 새 회사로 바뀐 크기 (없으면 처음 크기)
    if (!d) continue;
    x.o.con = (m && m.con) || d.con; if (d.plan != null) x.o.plan = m && m.plan != null ? m.plan : d.plan;
  }
  if (typeof BROADCASTERS !== 'undefined') BROADCASTERS.splice(0, BROADCASTERS.length, ...DISTRIBUTORS.filter(d => d.sl && d.sl.var).map(d => d.n));
}
// v206: 가끔 회사가 문을 닫고 그 자리에 새 회사가 생긴다 (요약의 특별한 일 · 소식에 한 줄)
// 1년에 문 닫을 확률: 소형 1% >> 중형 0.2% >>>>>> 대형 0.01% (모두 합쳐 3년에 한 곳쯤). 한 달에 한 곳까지
// 기획사 · 배우 · 모델 소속사 (v347: 모델 에이전시를 합쳤다) · 버츄얼 아이돌 기획사 · MCN · 댄스팀(해체 — v347부터 회사가 아니지만 팀 해체는 그대로) · CP사 · 영상 제작사 · 애니 제작사 · 학원 · 인강 회사 (방송사 · 대학 · 플랫폼은 닫지 않는다)
// v207: 내가 소속된 회사도 닫힐 수 있다. 그러면 그 회사와의 일이 위약금 없이 끝나고 실직 창이 뜬다 (co_closed)
//   지원 결과를 기다리거나 · 메시지 · 하는 작품에 얽힌 회사는 그동안 닫지 않는다
// 새 회사는 크기가 같고, 이름은 아직 안 쓴 이름, 특징은 같은 종류 · 같은 크기 회사의 특징 가운데 하나
const CO_BUST = [0, 0.01, 0.002, 0.0001];
// 회사 종류 이름 (coByKey의 kind)
const CO_KIND_N = { music: '기획사', vtuber: '버츄얼 아이돌 기획사', actor: '배우 · 모델 소속사', model: '모델 에이전시', mcn: 'MCN', dance: '댄스팀', cp: 'CP사', sf: '서치펌', prod: '영상 제작사', ani: '애니 제작사', bc: '방송사', uni: '대학', acad: '학원', ol: '인강 회사' };
const CO_PLAN = [null, [30, 65], [45, 70], [75, 95]];
function coBustKind(x) { const k = x.k.split(':')[0]; return k === 'ag' ? CO_KIND_N[x.o.kind] || '회사' : k === 'prod' ? '영상 제작사' : k === 'ani' ? '애니 제작사' : k === 'tu' ? (x.o.kind === 'ol' ? '인강 회사' : '학원') : '회사'; }
function jo(n, j) { return josa(n, j).slice(String(n).length); }
//   v353 (14-7): 돈이 붙는 세계 회사 (한국 음악 · 버츄얼 · MCN · 배우 · CP · 영상 · 애니 제작사)는 1월 평가 (worldco.js wcoEvalYear)가 정한 대로만 문을 닫는다 (파산 · 빈 회사 — s.w.cq).
//     그 자리에는 세계에 사는 사람이 새 회사를 세운다 (wcoFoundPick — 크기는 보통 소형). 얽힌 일이 있거나 세울 사람이 없으면 다음 달에 다시. 한 달에 한 곳까지
//   그 밖 (댄스팀 · 학원 · 인강 · 해외 음악 기획사)은 예전처럼 드물게 (CO_BUST) 같은 크기 새 회사
function coBust(s) {
  coDefaults();
  const all = coSlots(), L = all.filter(x => x.bust && x.o && x.o.tier && !x.o.off), wq = typeof wcoOn === 'function' && wcoOn(s); // v354: 빈 자리 빼고
  let tied = null;
  const isTied = x => {
    if (tied == null) tied = JSON.stringify([s.queue, s.pending, s.projects, s.inbox, s.co || null]);
    const [pf, ix] = x.k.split(':'), id = pf === 'ag' ? ix : null, key = id || `${pf}.${ix}`;
    return (id && tied.includes(`"${id}"`)) || tied.includes(`"${key}"`) || tied.includes(x.o.n);
  };
  const Q = wq && s.w.cq;
  if (Q && Q.length) for (const q of Q.slice()) {
    const x = L.find(z => z.k === q[0]);
    if (!x || !wcoMoneyOK(wcoSlot(x.k)) || wcoMine(s, x.k)) { Q.splice(Q.indexOf(q), 1); continue; }
    if (isTied(x)) continue;
    //   Codex 검수: 1월 뒤 맡은 작품이 있는 제작사는 다 만들어 공개할 때까지 (wcoProdPick은 차례인 곳에 새 작품을 주지 않는다)
    { const sl = wcoSlot(x.k); if (wcoPA(sl) && wcoMaking(s, sl)) continue; }
    //   v354: 자리를 비우기로 한 회사 (q[3] 0 — worldco.js wcoQPush)는 문만 닫는다. 그 밖 (1 · 예전 저장)은 v353처럼 그 자리에 바로 새 회사
    const fd = q[3] === 0 ? null : wcoFoundPick(s, x.k), r = q[3] === 0 ? coCloseOnly(s, x, q[1]) : fd && coClose1(s, x, L, q[1], fd);
    if (!r) continue;
    Q.splice(Q.indexOf(q), 1);
    return r;
  }
  //   v354: 빈 자리에 새 회사 (worldco.js wcoOpenEval이 정한 차례 s.w.oq — 한 달에 한 곳. 세울 사람이 없으면 다음 달에, 해가 바뀌면 버린다 (아래 한도 채우기 fl은 그대로))
  const OQ = wq && s.w.oq;
  if (OQ && OQ.length) for (const q of OQ.slice()) {
    const x = all.find(z => z.k === q[0]);
    if (!x || !x.o.off || (q[1] !== 'fl' && calY(s) > q[2])) { OQ.splice(OQ.indexOf(q), 1); continue; }
    const r = npcSeeded(s.w.id + ':wcoop:' + s.t + ':' + x.k, () => { const fd = wcoFoundPick(s, x.k, true); return fd ? coOpen1(s, x, L, q[1], fd) : null; });
    if (!r) continue;
    OQ.splice(OQ.indexOf(q), 1);
    return r;
  }
  for (const x of U.shuffle(L.slice())) {
    if (wq && wcoMoneyOK(wcoSlot(x.k))) continue;
    if (!U.chance((CO_BUST[x.o.tier] || 0) / 12)) continue;
    //   v345: 내가 CEO로 맡은 회사는 닫지 않는다 (worldco.js wcoMine — Codex 검수: 세계에는 새 회사가 생기는데 나는 닫힌 회사를 계속 운영했다. 내 회사의 흥망은 14-7 v350)
    if (typeof wcoMine === 'function' && wcoMine(s, x.k)) continue;
    if (isTied(x)) continue;
    const r = coClose1(s, x, L, null, null);
    if (r) return r;
  }
  return null;
}
// 한 곳이 문을 닫고 그 자리에 새 회사 (why: 'bk' 파산 · 'em' 빈 회사 · null 드문 폐업 · fd: 새 회사를 세운 사람 { r, t 크기, lb 이력 } — 없으면 같은 크기, 대표는 wcoFill)
function coClose1(s, x, L, why, fd) {
  const [pf, ix] = x.k.split(':'), id = pf === 'ag' ? ix : null, key = id || `${pf}.${ix}`;
  const nn = coNewName(s, x);
  if (!nn) return null;
  const kn = coBustKind(x), old = x.o.n, t = x.o.tier, nt = fd ? fd.t : t, dance = x.o.kind === 'dance';
  if (typeof wcoChPush === 'function') wcoChPush(s, x.k, why); // v354: 문 닫은 회사 목록 (이름 · 기록이 바뀌기 전에)
  if (typeof schPaGone === 'function') schPaGone(s, x.k, old); // v355: 학교 제휴도 끝난다 — 그 자리의 새 회사는 1월에 다시 겨룬다 (사용자 답 3)
  // 소속된 일 (이름이 바뀌기 전에 찾는다)
  const c = { id, key, n: old, p: pf }, aff = CAREER_IDS.filter(j => CO_AFF[j] && trackOn(s, j) && CO_AFF[j](s.tracks[j], c));
  // 특징은 같은 종류 · 새 크기 회사의 특징에서 (없으면 같은 종류 아무 크기)
  // v227: 한국 대형 음악 기획사는 그 자리의 특징을 그대로 잇는다 (보컬 · 춤 · 랩이 한 곳씩 남게)
  const conOf = M => [...new Set(M.map(y => y.o.con).filter(v => v && v !== x.o.con))], K = L.filter(y => coBustKind(y) === kn && (!x.o.mkt || y.o.mkt === x.o.mkt));
  let cons = conOf(K.filter(y => y.o.tier === nt)); if (!cons.length) cons = conOf(K);
  const con = cons.length && !(pf === 'ag' && (x.o.kind === 'music' && t === 3 && nt === 3 && x.o.mkt === 'kr' || x.o.kind === 'sf' /* v406: 서치펌은 그 자리의 특색을 잇는다 */)) ? U.pick(cons) : x.o.con, pr = x.o.plan != null && CO_PLAN[nt], plan = pr ? U.int(pr[0], pr[1]) : null;
  const lines = aff.map(j => `· ${jobName(j)}: ${CO_CLOSE[j](s, s.tracks[j], old, j)}`);
  (s.coGone = s.coGone || []).push(old);
  const md = { con };
  if (plan != null) md.plan = plan;
  if (fd) md.tier = nt; // v353: 새 회사의 크기 (applyCoNames · coTierApply)
  (s.coNames = s.coNames || {})[x.k] = nn; (s.coMod = s.coMod || {})[x.k] = md;
  x.set(nn); x.o.con = con; if (plan != null) x.o.plan = plan;
  if (fd) coTierApply(x.k, x.o, nt);
  // v285: 기획사가 문을 닫으면 그 회사의 연습생은 다시 지망생이 되고, 그 회사 소속이던 업계 인물은 다른 곳으로 옮긴다 (npc.js tpAgGone)
  if (pf === 'ag' && typeof tpAgGone === 'function') tpAgGone(s, id, old);
  //   v353: MCN 소속 크리에이터도 소속이 없어진다 (worldco.js wcoMcnFree — 예전엔 같은 자리의 새 MCN으로 조용히 넘어갔다)
  if (id && x.o.kind === 'mcn' && typeof wcoMcnFree === 'function') wcoMcnFree(s, id);
  // v345: 대표 · 직원은 일자리를 잃고 (사라지지 않는다), 새 회사의 기록 · 대표 · 직원 (worldco.js — v353: 세운 사람이 대표)
  if (typeof wcoGone === 'function') wcoGone(s, x.k, old, fd && fd.r, fd && fd.sp);
  if (id && s.mcnCo && s.mcnCo[id]) delete s.mcnCo[id];
  if (everWorked(s)) {
    const head = why === 'bk' ? `🏚️ ${TIER_N[t]} ${kn} 「${old}」${jo(old, '이가')} 빚을 감당하지 못해 파산했다.` : `🏚️ ${fd ? TIER_N[t] + ' ' : ''}${kn} 「${old}」${jo(old, '이가')} 문을 닫았다.`;
    addLog(s, dance ? `🏚️ 댄스팀 「${old}」${jo(old, '이가')} 해체했다. 새 댄스팀 「${nn}」(${con})${jo(nn, '이가')} 생겼다.`
      : fd ? `${head} 그 자리에 ${fd.lb} ${fd.r.n}${jo(fd.r.n, '이가')} ${fd.sp ? '독립해 ' : ''}${TIER_N[nt]} ${kn} 「${nn}」(${con})${jo(nn, '을를')} 세웠다.` : `${head} 그 자리에 ${TIER_N[nt]} ${kn} 「${nn}」(${con})${jo(nn, '이가')} 새로 생겼다.`, 'news');
  }
  if (aff.length) queueEv(s, 'co_closed', 0, { old, kn, dance, lines, bk: why === 'bk' });
  // v261: 밴드는 폐업 창에 이어 멤버 회의 (music.js band_closed — bandCloseSet이 멤버들의 마음을 t.clW에 담아 뒀다)
  if (aff.includes('band') && s.tracks.band && s.tracks.band.clW) queueEv(s, 'band_closed', 0, {});
  return x.k;
}
// v354 (14-7): 문만 닫고 자리를 비운다 (1월 평가 — worldco.js wcoQPush가 비워도 된다고 정한 회사). 소속 정리 · 실직 창은 coClose1과 같다
//   빈 자리 표시를 먼저 (o.off — 연습생 · 업계 인물이 옮겨 갈 곳 · 목록에서 빠지게), 이름은 소속을 정리한 뒤 (옛 이름으로 찾는 곳이 있다)
function coCloseOnly(s, x, why) {
  const [pf, ix] = x.k.split(':'), id = pf === 'ag' ? ix : null, key = id || `${pf}.${ix}`;
  const kn = coBustKind(x), old = x.o.n, t = x.o.tier;
  const c = { id, key, n: old, p: pf }, aff = CAREER_IDS.filter(j => CO_AFF[j] && trackOn(s, j) && CO_AFF[j](s.tracks[j], c));
  if (typeof wcoChPush === 'function') wcoChPush(s, x.k, why);
  coOffMap(s)[x.k] = 1; x.o.off = 1;
  const lines = aff.map(j => `· ${jobName(j)}: ${CO_CLOSE[j](s, s.tracks[j], old, j)}`);
  (s.coGone = s.coGone || []).push(old);
  if (pf === 'ag' && typeof tpAgGone === 'function') tpAgGone(s, id, old);
  if (id && x.o.kind === 'mcn' && typeof wcoMcnFree === 'function') wcoMcnFree(s, id);
  if (typeof wcoClose === 'function') wcoClose(s, x.k);
  if (id) {
    if (s.mcnCo && s.mcnCo[id]) delete s.mcnCo[id];
    if (s.cutAg) delete s.cutAg[id]; // 나를 내보낸 회사 기록 (다른 회사가 이 자리에 열리면 이어지지 않게)
    if (s.w && s.w.vc) delete s.w.vc[id]; // 버츄얼 기수 셈 (열 때 다시 — worldco.js wcoOpen)
  }
  if (typeof schPaGone === 'function') schPaGone(s, x.k, old); // 학교 제휴 (v355: 지난 제휴에 남기고 내 학교면 알린다 — 빈 자리는 1월에 다른 회사가 겨룬다)
  if (s.coNames) delete s.coNames[x.k];
  if (s.coMod) delete s.coMod[x.k];
  x.set(CO_OFF_N(x.k));
  coProdCo();
  if (everWorked(s)) addLog(s, why === 'bk' ? `🏚️ ${TIER_N[t]} ${kn} 「${old}」${jo(old, '이가')} 빚을 감당하지 못해 파산했다.` : `🏚️ ${TIER_N[t]} ${kn} 「${old}」${jo(old, '이가')} 문을 닫았다.`, 'news');
  if (aff.length) queueEv(s, 'co_closed', 0, { old, kn, dance: false, lines, bk: why === 'bk' });
  if (aff.includes('band') && s.tracks.band && s.tracks.band.clW) queueEv(s, 'band_closed', 0, {});
  return x.k;
}
// v354: 빈 자리에 새 회사 (fd: 세운 사람 { r, t 크기, lb 이력, sp 현직 독립 } — worldco.js wcoFoundPick). 이름은 아직 안 쓴 이름, 특징은 같은 종류 · 같은 크기 회사의 특징 가운데 하나
function coOpen1(s, x, L, why, fd) {
  x.o.off = 0;
  const nn = coNewName(s, x);
  if (!nn) { x.o.off = 1; return null; }
  const kn = coBustKind(x), nt = fd.t, K = L.filter(y => y !== x && coBustKind(y) === kn && (!x.o.mkt || y.o.mkt === x.o.mkt));
  const conOf = M => [...new Set(M.map(y => y.o.con).filter(Boolean))];
  let cons = conOf(K.filter(y => y.o.tier === nt)); if (!cons.length) cons = conOf(K);
  const con = x.o.kind === 'sf' ? sfConPick(L.filter(y => y !== x)) : cons.length ? U.pick(cons) : x.o.con, pr = x.o.plan != null && CO_PLAN[nt], plan = pr ? U.int(pr[0], pr[1]) : null; // v406: 서치펌은 가장 드문 특색으로
  delete coOffMap(s)[x.k];
  const md = { con, tier: nt };
  if (plan != null) md.plan = plan;
  (s.coNames = s.coNames || {})[x.k] = nn; (s.coMod = s.coMod || {})[x.k] = md;
  x.set(nn); x.o.con = con; if (plan != null) x.o.plan = plan;
  coTierApply(x.k, x.o, nt);
  coProdCo();
  if (typeof wcoOpen === 'function') wcoOpen(s, x.k, fd);
  if (everWorked(s)) addLog(s, `🏢 ${fd.lb} ${fd.r.n}${jo(fd.r.n, '이가')} ${fd.sp ? '독립해 ' : ''}${TIER_N[nt]} ${kn} 「${nn}」(${con})${jo(nn, '을를')} 세웠다.`, 'news');
  return x.k;
}
// v353: 새 회사 이름 — CO_POOL에서 아직 안 쓴 이름, 다 쓰면 낱말 + 분야 꼬리 (200년 — 지금 있는 회사의 첫 낱말과 겹치지 않게 · 문 닫은 회사 이름은 다시 쓰지 않는다). 돈이 붙는 분야만 (그 밖은 드물어 목록이면 된다)
const CO_NW = ['가온', '나래', '다온', '바름', '아라', '자람', '하람', '한결', '늘봄', '단비', '들꽃', '맑음', '보람', '새봄', '솔빛', '시나브로', '아름드리', '윤슬', '은결', '이랑', '초롱', '푸름', '해솔', '햇살',
  '별빛', '달무리', '물결', '바람꽃', '산들', '구름결', '하늬', '마중', '나들목', '꽃내음', '다솜', '가람', '벼리', '슬기', '온새미로', '그루', '모래알', '징검다리', '느티나무', '해바라기', '민들레', '코스모스',
  '포레스트', '오션', '스카이', '스텔라', '루나', '노바', '아스트로', '베가', '시리우스', '오리온', '메리디안', '호라이즌', '에코', '모멘텀', '프리즘', '스펙트럼', '팔레트', '캔버스', '에버그린', '블루밍',
  '라이트하우스', '하버', '게이트웨이', '써클', '큐브', '서밋', '시그널', '앵커', '셔터', '리플', '플레어', '코랄', '앰버', '제이드', '오닉스', '사파이어', '토파즈', '실버라인', '골드문', '새싹', '꿈길',
  '한빛나래', '초록별', '파란달', '하얀새', '푸른숲', '봄날', '여름밤', '가을빛', '겨울잠', '아침해', '저녁놀', '새벽녘', '한낮', '첫눈', '단풍', '이슬', '무지개', '반달', '보름달', '샛별'];
const CO_NWJ = ['사쿠라', '아사히', '소라', '유키', '카제', '히카리', '미나미', '코하루', '아카네', '시즈쿠', '하루', '나츠', '아키', '후유', '이로하', '사쿠야', '미즈키', '렌게', '모미지', '츠바사'];
const CO_NWS = { ag_music: ['엔터', '엔터테인먼트', '뮤직', '레코드'], ag_actor: ['액터스', '아티스트', '매니지먼트'], ag_vtuber: ['라이브', '스튜디오', '버스'], ag_vtuber_jp: ['라이브 (일본)', '프로덕션 (일본)', '커넥트 (일본)'],
  ag_mcn: ['네트워크', '미디어', '크리에이터스'], ag_cp: ['스토리', '콘텐츠', '스튜디오'], ag_sf: ['서치', '서치파트너스'], prod: ['픽처스', '필름', '제작소'], ani: ['애니메이션', '애니웍스', '스튜디오'] };
function coNewName(s, x) {
  const all = coSlots(), used = new Set(all.map(y => y.get()).concat(s.coGone || [])), names = (CO_POOL[x.pool] || []).filter(n => !used.has(n));
  if (names.length) return U.pick(names);
  const S = CO_NWS[x.pool];
  if (!S) return null;
  const w0 = new Set(all.map(y => String(y.get()).split(' ')[0])), C = [];
  for (const w of /_jp$/.test(x.pool) ? CO_NWJ : CO_NW) if (!w0.has(w)) for (const sf of S) { const n = w + ' ' + sf; if (!used.has(n)) C.push(n); }
  return C.length ? U.pick(C) : null;
}
// v353: 크기가 바뀐 소식 — 대형이 되거나 대형에서 줄면, 아니면 내가 그 회사 소속일 때만 (도배하지 않게)
function coTierNews(s, k, t, nt) {
  if (!everWorked(s)) return;
  const x = coSlots().find(z => z.k === k);
  if (!x) return;
  const [pf, ix] = k.split(':'), id = pf === 'ag' ? ix : null, c = { id, key: id || `${pf}.${ix}`, n: x.o.n, p: pf };
  if (t !== 3 && nt !== 3 && !CAREER_IDS.some(j => CO_AFF[j] && trackOn(s, j) && CO_AFF[j](s.tracks[j], c))) return;
  const kn = coBustKind(x), n = x.o.n;
  addLog(s, `${nt > t ? '📈' : '📉'} ${kn} 「${n}」${jo(n, '이가')} ${TIER_N[nt]}으로 ${nt > t ? '커졌다' : '줄었다'}.`, 'news');
}
// ───── v207: 소속 회사가 문을 닫으면 ─────
// 어느 일이 그 회사 소속인가. c: { id AGENCIES id(아니면 null), key 회사 열쇠(coByKey), n 이름, p 'ag' · 'prod' · 'ani' · 'tu' }
const CO_AFF = {
  idol: (t, c) => !!c.id && t.ag === c.id, band: (t, c) => !!c.id && t.st === 'signed' && t.ag === c.id, solo: (t, c) => !!c.id && t.st === 'signed' && !t.withGroup && t.ag === c.id,
  actor: (t, c) => !!c.id && t.via === 'agency' && t.ag === c.id, model: (t, c) => !!c.id && t.ag === c.id, vidol: (t, c) => !!c.id && t.corp === c.id,
  youtube: (t, c) => !!c.id && !!t.mcn && t.mcn.id === c.id, dancer: (t, c) => !!c.id && t.crew === c.id, webtoon: (t, c) => !!c.id && t.cp === c.id, webnovel: (t, c) => !!c.id && t.cp === c.id,
  headhunter: (t, c) => !!c.id && t.ag === c.id, trainer: (t, c) => !!c.id && t.ag === c.id, anr: (t, c) => !!c.id && t.ag === c.id, acttrainer: (t, c) => !!c.id && t.ag === c.id, producer: (t, c) => !!c.id && t.mode === 'in' && t.ag === c.id,
  marketer: (t, c) => t.ag === c.key,
  translator: (t, c) => t.mode === 'emp' && t.ag === c.key, // v250: 회사 번역가 (프리랜서는 소속이 없다)
  editor: (t, c) => t.mode === 'emp' && (t.mcn ? !!c.id && t.mcn === c.id : c.p === 'prod' && t.agN === c.n),
  director: (t, c) => c.p === 'prod' && (t.mode === 'excl' || t.mode === 'ad') && t.co === c.n,
  animator: (t, c) => c.p === 'ani' && t.mode === 'emp' && t.agN === c.n,
  adir: (t, c) => c.p === 'ani' && t.mode === 'ep' && t.co === c.n,
  tutor: (t, c) => c.p === 'tu' && t.co === c.n,
};
// 그 회사와의 일이 끝난다 (위약금 · 평판 손해 없이). 돌려주는 말은 실직 창에 한 줄로
const coLeaveHist = (t, n, w) => { (t.hist = t.hist || []).push(`${n} (${w})`); };
const CO_CLOSE = {
  idol: (s, t) => { if (t.st === 'trainee') { quitTrainee(s, '회사 폐업'); return '연습생 생활이 여기서 끝났다.'; } endGroup(s, '회사 폐업'); return '그룹도 함께 해체됐다.'; },
  band: (s, t, n) => { const meet = typeof bandCloseSet === 'function' && bandCloseSet(s, t, n); coLeaveHist(t, n, '회사 폐업'); Object.assign(t, { exAg: t.ag, st: 'indie', ag: null, agN: '', tier: 0, cut: 0, debt: 0, nextRel: U.int(3, 6), subSong: false, subLyr: false, spec: null, rn: null, rnw: null, rnW: null, c0: null }); return meet ? '밴드는 소속을 잃었다. 멤버들과 앞날을 정해야 한다.' : '밴드는 다시 인디가 됐다.'; }, // v252: 재계약 값(music.js)도 지운다
  solo: (s, t, n) => { coLeaveHist(t, n, '회사 폐업'); Object.assign(t, { exAg: t.ag, st: 'indie', ag: null, agN: '', cut: 0, tier: 0, debt: 0, nextRel: 3, subSong: false, subLyr: false }); return '이제 인디로 활동한다.'; },
  actor: (s, t, n) => { coLeaveHist(t, n, '회사 폐업'); Object.assign(t, { via: 'indie', ag: null, agN: '', cut: 0, contract: 0 }); return '이제 무소속으로 활동한다.'; },
  model: (s, t, n) => { coLeaveHist(t, n, '회사 폐업'); Object.assign(t, { ag: null, agN: '', cut: 0, contract: 0 }); return '이제 프리랜서로 활동한다.'; },
  vidol: (s, t) => { viEnd(s, t, '회사 폐업'); return '아바타가 회사 것이라 버츄얼 아이돌 활동도 끝났다.'; },
  youtube: s => { mcnLeave(s, '회사 폐업'); return '채널은 그대로 혼자 이어 간다.'; },
  dancer: (s, t, n) => { coLeaveHist(t, n, '팀 해체'); dcLeave(t); return '이제 프리랜서로 일한다.'; },
  webtoon: (s, t, n) => { coLeaveHist(t, n, '회사 폐업'); wbLeaveCp(t); return '이제 혼자 연재한다.'; },
  webnovel: (s, t, n) => { coLeaveHist(t, n, '회사 폐업'); wbLeaveCp(t); return '이제 혼자 연재한다.'; },
  trainer: (s, t, n, j) => { leaveEmp(s, j, '회사 폐업'); return '일자리를 잃었다.'; },
  anr: (s, t, n, j) => { leaveEmp(s, j, '회사 폐업'); return '일자리를 잃었다.'; },
  headhunter: (s, t, n, j) => { leaveEmp(s, j, '회사 폐업'); return '일자리를 잃었다.'; }, // v407
  acttrainer: (s, t, n, j) => { leaveEmp(s, j, '회사 폐업'); return '일자리를 잃었다.'; },
  marketer: (s, t, n, j) => { leaveEmp(s, j, '회사 폐업'); return '일자리를 잃었다.'; }, // v390: 경력은 leaveEmp가 적는다
  translator: (s, t, n, j) => { leaveEmp(s, j, '회사 폐업'); return '프리랜서 번역가로 돌아갔다.'; }, // v250 (leaveEmp → translator.js tlLeave)
  producer: (s, t, n, j) => { leaveEmp(s, j, '회사 폐업'); return '프리랜서 프로듀서로 일을 이어 간다.'; },
  editor: (s, t, n) => { edOff(s); /* v405 */ t.hist = (t.hist || []).concat(`${n} 편집팀 (회사 폐업)`); Object.assign(t, { mode: 'free', agN: '', lead: false, mcn: null }); delete t.hd; return '프리랜서 편집자로 돌아갔다.'; },
  director: (s, t, n) => { if (t.mode === 'excl') { dirGoFree(s, '회사 폐업'); return '프리랜서 감독이 됐다.'; } coLeaveHist(t, `${n} 연출부`, '회사 폐업'); Object.assign(t, { mode: 'indie', co: '', sal: 0 }); return '혼자 단편영화부터 다시 시작한다.'; },
  animator: s => { anLeave(s, '회사 폐업'); return '프리랜서 애니메이터로 돌아갔다.'; },
  adir: (s, t, n) => { coLeaveHist(t, `${n} 연출부`, '회사 폐업'); Object.assign(t, { mode: 'indie', co: '', sal: 0 }); return '혼자 단편 애니부터 다시 시작한다.'; },
  tutor: (s, t) => { tuEnd(s, t, '학원 폐업'); return '강사 일도 끝났다.'; },
};
E({
  id: 'co_closed', cat: '실직', title: (s, d) => d.dance ? '댄스팀 해체' : '회사 폐업', tag: 'career',
  text: (s, d) => `${d.dance ? `댄스팀 「${d.old}」${jo(d.old, '이가')} 해체했다.` : `${d.kn} 「${d.old}」${jo(d.old, '이가')} ${d.bk ? '빚을 감당하지 못해 파산했다' : '문을 닫았다'}.`} 하루아침에 소속이 사라졌다.\n\n${d.lines.join('\n')}`,
  ch: (s, d) => [{ t: '받아들인다', f: s => `「${d.old}」${jo(d.old, '이가')} ${d.dance ? '해체해' : '문을 닫아'} 소속을 잃었다.` + fx(s, { stress: 6 }) }],
});
// ───── v207: 회사 하나를 바뀌지 않는 열쇠로 ─────
// 기획사 · 소속사 · MCN · 댄스팀 · CP사는 AGENCIES id. 나머지는 '종류.차례': prod.0 영상 제작사 · ani.0 애니 제작사 · vo.0 방송사 · tu.0 학원 · 인강 회사 · uni.0 대학
// team: 그 회사 팀 열쇠의 앞부분 (js/work.js: AGENCIES는 id, 나머지는 'prod:이름'처럼)
function coLists() { return { prod: PROD_COS, ani: ANIME_COS, vo: VO_BCS, tu: TU_COS, uni: UNIS }; }
function coKeysOf(p) { return coLists()[p].map((x, i) => `${p}.${i}`); }
function coByKey(k) {
  if (AG[k]) { const a = AG[k]; return { key: k, o: a, n: a.n, tier: a.tier, con: a.con, kind: a.kind, team: k }; }
  const m = String(k || '').match(/^(prod|ani|vo|tu|uni)\.(\d+)$/), o = m && coLists()[m[1]][+m[2]];
  if (!o) return null;
  const kind = m[1] === 'tu' ? (o.kind === 'ol' ? 'ol' : 'acad') : m[1] === 'vo' ? 'bc' : m[1];
  return { key: k, o, n: o.n, tier: o.tier, con: o.con, kind, team: `${kind}:${o.n}` };
}
// ───── v207: 회사 특징 → 지원할 때 더 보는 능력치 ─────
// 'XX 특화' 회사는 그쪽 능력치를 크게 본다: 원래 점수 60% + 그 능력치 40%. 같은 크기라도 나에게 맞는 회사가 붙기 쉽다
// 능력치는 0~100 (특기 레벨 · 재능). 외국어처럼 없는 사람이 많은 것은 50에서 시작한다 (없어도 크게 깎이지 않고, 잘하면 오른다)
// 화면에는 회사 특징 이름만 보이고, 차이는 합격 가능성 %에만 나온다
const CO_FOCUS_W = 0.4;
// 센 인상 · 순한 인상 (얼굴 인상: LOOKS_F · LOOKS_M)
const LOOKS_STRONG = ['고양이상', '여우상', '또렷하고 도도한 인상', '날카롭고 차가운 인상', '선이 굵은 인상'];
const LOOKS_SOFT = ['강아지상', '토끼상', '곰돌이상', '맑고 청순한 인상', '부드럽고 순한 인상', '앳된 인상', '소년 같은 인상'];
const fAvg = (...v) => v.reduce((a, x) => a + x, 0) / v.length;
const fLang = p => 50 + Math.max(lv(p, 'en'), lv(p, 'jp')) * 0.5;
const fInst = p => Math.max(...['guitar', 'bass', 'piano', 'keyboard', 'drum'].map(k => lv(p, k)));
const fTal = (p, ks) => fAvg(...ks.map(k => p.tal[k] || 0));
const fSk = k => (s, p) => lv(p, k);
const fGenre = (...gs) => (s, p, x) => Math.max(...gs.map(g => aniMGet(s, WB[x.id || 'webnovel'].mkey, g)));
const fPrac = s => Math.max(0, ...Object.keys(PF_DEPTS).map(d => pfDeptSk(s, d)));
const CO_FOCUS = {
  music: {
    // v219: 재능 · 외국어를 보는 특징은 실력 점수(b)에 더하고 빼는 값으로 (예전엔 재능 70 · 외국어 50이 실력 30과 그대로 섞여 실력이 낮을수록 크게 유리했다)
    '글로벌 기획': (s, p, x, b) => b + (Math.max(lv(p, 'en'), lv(p, 'jp')) - 15) * 0.5, '퍼포먼스 명가': fSk('dance'), '청량 컨셉': (s, p, x, b) => b + (p.tal.looks - 50) * 0.6, '보컬 그룹': fSk('vocal'),
    // v227: 대형 세 곳은 보컬 명가 · 퍼포먼스 명가 · 힙합 명가 ('글로벌 기획' · '청량 컨셉'은 이제 처음 회사에는 없고, 예전 저장에서 새로 생긴 회사에만 남아 있을 수 있다)
    '보컬 명가': fSk('vocal'), '힙합 명가': fSk('rap'), '감성 발라드': fSk('vocal'),
    '걸크러시': (s, p) => fAvg(lv(p, 'rap'), lv(p, 'dance')), '밴드 사운드': (s, p) => fInst(p), '신인 발굴': (s, p, x, b) => b + (fTal(p, ['music', 'rhythm', 'voice', 'looks']) - 50) * 0.6,
    '자체 제작': (s, p) => Math.max(lv(p, 'compose'), lv(p, 'lyric')), '힙합': fSk('rap'), '애니송': fSk('vocal'), '팝 솔로': fSk('vocal'),
  },
  vtuber: {
    '아이돌형': (s, p) => fAvg(lv(p, 'vocal'), lv(p, 'dance'), lv(p, 'variety')), '3D 라이브': fSk('dance'), '음악 중심': fSk('vocal'), '힐링·잡담': fSk('variety'),
    '노래·음악': (s, p) => Math.max(lv(p, 'vocal'), fInst(p)), '게임 방송': fSk('game'), '노래 방송': fSk('vocal'), '버라이어티': fSk('variety'), '일본 활동': (s, p) => 50 + lv(p, 'jp') * 0.5,
  },
  actor: {
    '톱스타 관리': (s, p) => fAvg(p.tal.looks, p.tal.star), '해외 진출': (s, p) => fLang(p), '연기파 배우': fSk('acting'), '영화 전문': fSk('acting'), '예능형 배우': fSk('variety'),
    '신인 육성': (s, p) => fTal(p, ['express', 'looks', 'verbal']), '연극 출신': fSk('acting'), '아역 전문': (s, p) => lv(p, 'acting') + (age(s) <= 15 ? 25 : age(s) >= 20 ? -25 : 0),
  },
  // 힙합 댄스팀은 랩이 아니라 얼굴 인상을 본다 (센 인상이 유리)
  dance: {
    '대형 무대': (s, p) => fAvg(lv(p, 'dance'), p.tal.athletic), '코레오그래피': (s, p) => fAvg(lv(p, 'dance'), p.tal.creative), '해외 투어': (s, p) => fLang(p),
    '아이돌 안무': (s, p) => fAvg(lv(p, 'dance'), p.tal.creative), '걸리시': (s, p) => p.tal.looks, '힙합': (s, p) => LOOKS_STRONG.includes(p.look) ? 85 : LOOKS_SOFT.includes(p.look) ? 25 : 55,
    '스트릿': fSk('dance'), '챌린지 영상': (s, p) => fAvg(p.tal.star, lv(p, 'variety')),
  },
  // CP사: x.id 웹툰 · 웹소설. 장르 특화는 그 장르 숙련도
  cp: {
    '영상화 기획': fSk('script'), '로맨스 판타지': fGenre('로맨스', '판타지'), '웹툰 스튜디오': (s, p, x) => x.id === 'webtoon' ? lv(p, 'art') : 20, '웹소설의 웹툰화': (s, p, x) => lv(p, x.id === 'webtoon' ? 'art' : 'script'),
    '무협·판타지': fGenre('액션', '판타지'), '해외 번역': (s, p) => fLang(p), '신인 발굴': (s, p) => fTal(p, ['creative', 'aesth']), '로맨스': fGenre('로맨스'), '웹소설 전문': (s, p, x) => x.id === 'webnovel' ? lv(p, 'script') : 20,
  },
  prod: { '장르물': fSk('direct'), '작가주의 영화': (s, p) => fAvg(lv(p, 'direct'), p.tal.aesth), '웹드라마': (s, p) => fAvg(lv(p, 'edit'), p.tal.humor), '단편·광고': (s, p) => fAvg(lv(p, 'edit'), p.tal.creative) },
  ani: { '극장판': fSk('art'), 'TV 시리즈': (s, p) => fAvg(lv(p, 'art'), p.tal.grit), '해외 합작': (s, p) => fLang(p), '판타지 액션': fSk('art'), '일상·코미디': (s, p) => p.tal.humor, 'SF': (s, p) => fAvg(lv(p, 'art'), lv(p, 'edit')), '광고·게임 영상': (s, p) => fAvg(lv(p, 'art'), p.tal.creative), '숏폼 애니': (s, p) => p.tal.creative },
  // 방송사 성우 공채: 내레이션 · 발성은 따로 특기가 없어서 목소리 재능으로 본다
  bc: { '외화 더빙': (s, p) => fLang(p), '다큐멘터리': (s, p) => p.tal.voice, '드라마 더빙': fSk('acting'), '애니 전문': (s, p) => fAvg(lv(p, 'acting'), p.tal.express), '영화 채널': fSk('acting'), '키즈': (s, p) => fAvg(p.tal.voice, p.tal.humor), '유아 애니': (s, p) => fAvg(p.tal.voice, p.tal.humor), '교육 애니': (s, p) => fAvg(p.tal.voice, p.tal.verbal) },
  uni: { '연구 중심': fSk('study'), '실기 중심': fPrac, '예술 특성화': fPrac, '전문 실기': fPrac, '방송·공연': fPrac, '산학 협력': fSk('biz') },
  acad: { '최상위권 입시': fSk('study'), '재수 종합반': fSk('study'), '동네 보습': fSk('edu'), '소수 정예': fSk('edu') },
  ol: { '수능 전 과목': fSk('study'), '무제한 패스': (s, p) => p.tal.star, '모바일 인강': (s, p) => p.tal.star },
  // 배우 소속사 연기 트레이너 채용
  actTr: { '연기파 배우': fSk('acting'), '연극 출신': fSk('acting'), '영화 전문': fSk('acting'), '신인 육성': fSk('edu'), '아역 전문': fSk('edu'), '예능형 배우': fSk('variety') },
  // 기획사 사내 프로듀서 채용
  pin: { '자체 제작': (s, p) => Math.max(lv(p, 'compose'), lv(p, 'lyric')), '밴드 사운드': (s, p) => fInst(p), '힙합': fSk('rap'), '힙합 명가': fSk('rap'), '감성 발라드': fSk('compose') },
  // 마케팅팀 채용: 해외 쪽 회사는 외국어
  mk: Object.fromEntries(['글로벌 기획', '해외 진출', '해외 컬렉션', '해외 번역', '해외 투어', '외화 더빙', '해외 합작'].map(c => [c, (s, p) => fLang(p)])),
};
function coFocus(s, kind, con, base, x) { const f = (CO_FOCUS[kind] || {})[con]; return f ? base * (1 - CO_FOCUS_W) + f(s, me(s), x || {}, base) * CO_FOCUS_W : base; }
// v235 유형을 가려 뽑는 회사 (사용자 규칙 — 앞으로 만드는 회사 · 직업에도 똑같이 적용한다):
//   회사 특징이 '어떤 유형을 주로 뽑는가'일 때, 그 유형이 아닌 지원자는 특징 점수를 섞지 않고 합격 문턱을 올린다 (그 유형을 잘 안 뽑으니 합격선이 높다).
//   CO_FIT[종류][회사 특징] = 맞는 유형들. 유형: 아이돌 연습생 idol, 솔로 가수 vocal · rap · perf, 밴드 연습생 band, CP사 webtoon · webnovel.
//   표에 없는 특징(재능 · 외국어 · 자작곡 등)과 유형이 없는 지원은 예전 그대로 coFocus. 아이돌 지원은 밴드를 주로 뽑는 회사에서만 안 맞는다. 새 회사 특징 · 새 유형을 만들면 이 표에 넣는다
const CO_FIT = {
  music: { '보컬 그룹': ['idol', 'vocal'], '보컬 명가': ['idol', 'vocal'], '감성 발라드': ['idol', 'vocal'], '애니송': ['idol', 'vocal'], '팝 솔로': ['vocal'], '힙합 명가': ['idol', 'rap'], '힙합': ['idol', 'rap'], '퍼포먼스 명가': ['idol', 'perf'], '걸크러시': ['idol', 'rap', 'perf'], '밴드 사운드': ['band'] },
  cp: { '웹툰 스튜디오': ['webtoon'], '웹소설 전문': ['webnovel'] },
  // v261 내 레이블 (js/label.js lbSignP): 밴드 · 싱어송라이터를 주로 받는다. 아이돌로 활동하던 가수 · 배우를 하다 온 가수는 영입 문턱이 오른다
  label: { '레이블': ['band', 'ssw'] },
};
const CO_MISFIT = 10; // audP는 5점에 한 단계라 10점이면 합격 가능성 50% → 12%, 90% → 55%쯤. 재 본 것(17세 보컬형 · 대형 평균): 보컬 60 맞는 회사 76% · 안 맞는 회사 11%, 보컬 70 95% · 42%, 보컬 80 97% · 84%
function coMisfit(kind, con, type) { const F = (CO_FIT[kind] || {})[con]; return !!F && !!type && !F.includes(type); }
function coFocusT(s, kind, con, base, type, x) { return coMisfit(kind, con, type) ? base : coFocus(s, kind, con, base, x); }
function coCutT(kind, con, type) { return coMisfit(kind, con, type) ? CO_MISFIT : 0; }
// 트레이너 채용: 그 회사가 특화한 분야의 트레이너를 더 뽑는다 (맞으면 +6, 다른 분야면 -2)
const CO_TR_FOCUS = { '퍼포먼스 명가': 'dance', '보컬 명가': 'vocal', '힙합 명가': 'rap', '보컬 그룹': 'vocal', '감성 발라드': 'vocal', '애니송': 'vocal', '팝 솔로': 'vocal', '힙합': 'rap', '걸크러시': 'rap', '3D 라이브': 'dance', '음악 중심': 'vocal', '노래 방송': 'vocal', '노래·음악': 'vocal', '힐링·잡담': 'variety', '버라이어티': 'variety', '아이돌형': 'variety', '밴드 사운드': 'inst' };
function coTrFocusB(ag, k) { const f = ag && CO_TR_FOCUS[ag.con]; if (!f) return 0; return (f === 'inst' ? ['guitar', 'bass', 'piano', 'keyboard', 'drum'].includes(k) : f === k) ? 6 : -2; }
// 신인 육성 · 신인 발굴 회사는 계약을 1~2년 더 길게 제안한다
function coLongC(ag) { return ag && ['신인 육성', '신인 발굴'].includes(ag.con) ? 12 * U.int(1, 2) : 0; }
// 예능 제목: 예능 종류(SHOW_TRENDS · 연애 프로그램 · 공부 예능)에 맞는 낱말로. 종류를 모르면 아무 종류나
function tvShowTitle(genre) { const W = SHOW_WORDS[genre] || SHOW_WORDS[U.pick(SHOW_TRENDS)]; return freshName(() => dramaPick(W, SHOW_BAN)); }

// ───── 팬과 인기 ─────
const FANCAP = { kr: 2.5e7, jp: 3e7, us: 6e7 };
// 스타성은 아티스트로 활동할 때 팬이 느는 속도에 영향을 준다 (외모는 얼굴이 보이는 일의 점수에 바로 들어간다: visB)
function popSpeed(s) { return 0.4 + me(s).tal.star / 70; }
// v228 soft: 이 점수부터는 팬이 아무리 많아도 팬이 줄지 않는다 (솔로 신곡은 58). 팬이 많을수록 올라가던 기준선을 soft에서 멈추고, 그 위로는 조금씩(예전 기울기의 0.2배) 는다. 0이면 예전 그대로
//   soft보다 10점 넘게 낮은 곡은 예전만큼 잃는다. 그 사이 10점은 예전 값에서 0까지 곧게 잇는다 (망한 곡의 손실까지 줄이지는 않는다)
function fanGain(s, sc, mk = 'kr', mult = 1, soft = 0) {
  sc = U.clamp(sc, 0, 100);
  const cur = s.fans[mk], cap = FANCAP[mk], thr = 45 + Math.log10(1 + cur) * 4, T = soft ? Math.min(thr, soft) : thr;
  const k = sc >= T ? Math.max((sc - thr) / 300, soft ? (sc - T) / 300 * 0.2 : 0) : soft && T < thr && sc > T - 10 ? (sc - T) * (thr - T + 10) / 3000 : (sc - thr) / 300;
  const raw = Math.pow(10, sc / 18) * mult * popSpeed(s) + cur * k;
  return Math.round(raw > 0 ? raw * Math.max(0, 1 - cur / cap) : raw);
}
function fanWord(n) { return n < 1000 ? '무명' : n < 1e4 ? '아는 사람만 아는' : n < 1e5 ? '떠오르는' : n < 1e6 ? '인기 있는' : n < 5e6 ? '톱스타' : '국민 스타'; }
// ───── 인지도와 직업별 인기 (피드백 23) ─────
// 인지도(s.fame 0~100): 대중이 나를 얼마나 아는지. 팬 수(아이돌이면 그룹 팬의 20%까지)로 정해지는 바탕에,
// 화제(s.buzz: 논란·예능·큰 흥행·광고 등)가 잠깐 더해진다. 알려질 때는 빠르고 잊힐 때는 천천히 (한 번 알려지면 사람들이 오래 기억한다)
const FAME_PTS = [[2, 0], [3, 5], [4, 15], [5, 35], [6, 60], [6.7, 78], [7.4, 95]];
function fameFans(s) { const t = s.tracks.idol; return totalFans(s) + (t && t.st === 'active' && t.g ? groupFans(t.g) * 0.2 : 0); }
function fameBase(s) {
  const x = Math.log10(1 + fameFans(s)), P = FAME_PTS;
  if (x <= P[0][0]) return 0;
  for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
  return 100;
}
// v212: 회사 대표는 인기 · 팬이 줄어도 인지도가 내려가지 않고, 회사가 크고 평판이 좋을수록 높은 곳까지 천천히 계속 오른다 (대표로 이름이 알려진다)
const FAME_CO = [0, 20, 45, 75];
function fameCo(s) { if (typeof coOn !== 'function' || !coOn(s)) return -1; const t = coT(s); let v = 0; for (const f in t.f || {}) v = Math.max(v, (FAME_CO[t.f[f].tier] || 0) + (t.f[f].rep || 0) * 0.2); return U.clamp(v, 0, 100); }
function fameMonth(s) {
  s.buzz = (s.buzz || 0) * 0.9;
  const tg = U.clamp(fameBase(s) + s.buzz, 0, 100), f = s.fame || 0, co = fameCo(s);
  let n = f + (tg - f) * (tg > f ? 0.3 : co >= 0 ? 0 : 0.03);
  if (co >= 0) n += co > n ? Math.max(0.05, (co - n) * 0.02) : 0.05; // 회사 크기만큼은 빨리, 그 위로도 아주 조금씩 계속
  s.fame = U.clamp(n, 0, 100);
}
function addFame(s, v) { if (!v) return 0; const b = s.fame || 0; s.fame = U.clamp(b + v, 0, 100); s.buzz = U.clamp((s.buzz || 0) + v, 0, 40); return s.fame - b; }
function fameWord(v) { return v >= 85 ? '모르는 사람 없음' : v >= 65 ? '유명함' : v >= 45 ? '꽤 알려짐' : v >= 25 ? '조금 알려짐' : v >= 8 ? '아는 사람만 앎' : '무명'; }
// 직업별 인기(s.jpop[직업] 0~100, 처음 50): 그 직업으로서 대중이 나를 얼마나 좋아하는지. 배우로는 호감인데 영화감독으로는 비호감일 수도 있다
// 대중 앞에 이름을 걸고 하는 직업만 인기가 있다 (스태프 직업은 업계 평판·업무 평가로 본다)
const POP_JOBS = ['idol', 'band', 'solo', 'player', 'dancer', 'actor', 'variety', 'youtube', 'model', 'vidol', 'director', 'writer', 'voice', 'adir', 'webtoon', 'webnovel'];
function jpop(s, id) { const v = (s.jpop || {})[id]; return v == null ? 50 : v; }
function jpopAdd(s, id, v) { if (!v || !POP_JOBS.includes(id)) return 0; { const k = coldK(s, id); if (k) v *= v > 0 ? 1 - COLD_POP * k : 1 + COLD_POP * k; } /* v237: 업계 냉대 — 덜 오르고 더 내린다 */ s.jpop = s.jpop || {}; const b = jpop(s, id); s.jpop[id] = U.clamp(b + v, 0, 100); return s.jpop[id] - b; }
function popJobsOn(s) { return POP_JOBS.filter(id => trackOn(s, id)); }
// 지금 하는 모든 직업의 인기 (내 이미지 전체가 걸린 일: 논란, 사생활 기사, 광고 사고 등)
function jpopAll(s, v) { let sum = 0; const L = popJobsOn(s); for (const id of L) sum += jpopAdd(s, id, v); return L.length ? sum / L.length : 0; }
// 작품(앨범·싱글·각본 등) 성적이 그 직업의 인기를 바꾼다: 점수 85면 +2.5, 40이면 −1.25
function jpopWork(s, id, sc) { return jpopAdd(s, id, (sc - 55) / 12); }
function jpopAvg(s) { const L = popJobsOn(s); return L.length ? L.reduce((a, id) => a + jpop(s, id), 0) / L.length : 50; }
// v228: 대중 호감도가 높을수록 밖에서 오는 제안(광고 · OST · 피처링 · 배역 · 예능 고정 · 뮤지컬 · 페스티벌)이 잦다. 보통(50)이면 그대로, 낮으면 가파르게 줄고(30이면 절반 아래) 높으면 는다(70부터 1.6배)
//   id: 그 직업의 호감도로 본다 (그 일을 하고 있을 때). 없으면 지금 하는 일 전체의 평균
function offerPopM(s, id) { const v = id && trackOn(s, id) ? jpop(s, id) : jpopAvg(s); return U.clamp(Math.pow(v / 50, 1.5), 0.2, 1.6); }
// 하는 일의 인기는 매달 조금씩 보통(50)으로 돌아간다
function jpopMonth(s) { for (const id of popJobsOn(s)) { const v = jpop(s, id); s.jpop = s.jpop || {}; s.jpop[id] = v + (50 - v) * 0.008; } }

// ───── 사건 처리 ─────
// 그달에 와 있는 사건 중 이것들을 맨 앞에 세운다 (다른 창이 먼저 떠서 한 달씩 밀리지 않게)
function qFront(s, ids) { for (const id of ids.slice().reverse()) { const i = s.queue.findIndex(q => q.id === id && q.at <= s.t); if (i > 0) s.queue.unshift(s.queue.splice(i, 1)[0]); } }
function queueEv(s, id, delay = 0, d = {}, dup) {
  if (!dup && hasQ(s, id)) return false;
  s.queue.push({ id, at: s.t + delay, d });
  return true;
}
// 창 왼쪽 위 분류 글자 (v186: 함수도 된다, 예: '작품 기획 - 드라마')
// 회사 사건이면 그 회사 종류 (CO_FIELDS의 열쇠 · 여럿이라 모르면 'x'), 내 일이면 '' (v420)
//   co_ · sf_ · vu_ (버츄얼 아이돌 회사의 단체곡)는 늘 내 회사 일. 회의 · 방침 · 커리큘럼 · 평가 (cb_ · pv_ · cu_ · rv_)는 다니는 회사나 내 활동의 일이기도 해서, 어느 회사인지 적혀 있을 때 (d.f)와 내 회사 평가 (rv_ — d.m 'w'는 다니는 회사)만
//   어느 회사인지는 CEO가 쓰는 분류 (company.js coEvF)와 같게
function evCoF(s, id, d) {
  const o = d || {}, vg = id === 's_chart' && Array.isArray(o.L) && o.L.length > 0 && o.L.every(x => x.e && x.e.vg); // 곁가지 곡 차트: 내 회사 기수의 단체곡뿐이면 그 회사 일 (music.js 기록과 같게)
  if (!id || !coOn(s) || !(vg || /^(co_|sf_|vu_)/.test(id) || (/^(cb_|pv_|cu_)/.test(id) && o.f) || (/^rv_(team|keep)$/.test(id) && o.m !== 'w'))) return '';
  const t = coT(s), F = coFields(t), q = o.q || o.then || {}, K = !o.kind || ['idol', 'band', 'vt', 'solo'].includes(o.kind), pj = o.pj || (/^co_v(promo|shelf)$/.test(id) && coShelfPj(t, o.id));
  return [pj && coPF(pj), id === 'co_chart' ? (o.lb ? 'label' : 'music') : '', coEvF(s, id, K ? o : Object.assign({}, o, { kind: '' })), o.f, o.cf, q.cf, q.f, o.b, vg || /^vu_/.test(id) ? 'vidol' : ''].find(f => f && t.f[f]) || (F.length === 1 ? F[0] : 'x');
}
function evCat(ev, s, d) { try { return (typeof ev.cat === 'function' ? ev.cat(s, d || {}) : ev.cat) || ''; } catch (e) { return ''; } }
function hasQ(s, id) { return s.queue.some(q => q.id === id) || (s.pending && s.pending.id === id); }
// v364: 같은 사건 가운데 자료가 맞는 것만 (공채 결과를 자리마다 — 성우 방송사 · 교수 대학 · 교수 자리 종류)
function hasQd(s, id, f) { return s.queue.some(q => q.id === id && f(q.d || {})) || !!(s.pending && s.pending.id === id && f(s.pending.d || {})); }
function evAvail(s, ev) {
  // 길거리 캐스팅(ev.cast)은 광역시 이상에서만
  if (ev.cast && !(REGION_BY[s.region] && REGION_BY[s.region].cast)) return false;
  if (ev.once && s.done[ev.id]) return false;
  if (s.cd[ev.id] && s.cd[ev.id] > s.t) return false;
  if (s.army && !ev.army) return false;
  if (matEvOff(s, ev)) return false; // v258: 임신 · 산후조리 중에는 몸으로 하는 일이 오지 않는다
  if (s.ill && s.ill.wander && evCat(ev, s) === '배움') return false; // v224: 사춘기 방황 중에는 새로 배워 보자는 사건이 뜨지 않는다
  try { return !ev.cond || ev.cond(s); } catch (e) { console.error(ev.id, e); return false; }
}
// ───── 성과의 평가 변화 (턴제 요약 '성과' 칸) ─────
// 평판 · 인지도 · 직업별 인기 · 지금 하는 직업의 평가(업무 평가 · 업계 평판 · 강의 평가)를 결과 앞뒤로 재서 얼마나 바뀌었는지 남긴다 (L.dv)
function evJobN(id) { return id === 'player' ? '연주가' : CAREERS[id].n; }
function evalSnap(s) {
  const o = { 평판: s.rep, 인지도: s.fame || 0 };
  for (const id in (s.jpop || {})) if (CAREERS[id]) o[`${evJobN(id)} 대중 호감도`] = s.jpop[id];
  for (const id of CAREER_IDS) { const t = s.tracks[id]; if (!CAREERS[id] || !trackOn(s, id)) continue; if (rvOn(s, id)) o[`${evJobN(id)} 업무 평가`] = rvEv(t); if (typeof t.rep === 'number') o[`${evJobN(id)} ${rvOn(s, id) ? '평판' : '평가'}`] = t.rep; }
  return o;
}
function evalDiff(a, b, noJob) { const out = []; for (const k in b) { if (noJob && / (평가|평판)$/.test(k)) continue; const d = Math.round(b[k]) - Math.round(a[k] == null ? b[k] : a[k]); if (d) out.push([k, d]); } return out; }
// 사건이 뜰 때 init이 결과를 정하며 바꾼 평가 (뜬 뒤 처리될 때까지 그달의 다른 변화는 넣지 않는다)
let EV_E0 = null;
function dvAdd(A, B) { const m = new Map(A); for (const [k, d] of B) m.set(k, (m.get(k) || 0) + d); return [...m].filter(([, d]) => d); }
// 결과 기록: 직업 활동으로 나온 결과(작화 반응 · 편집 결과 · 연구 실적 등)는 요약에서 '성과' 칸에 들어간다
function addRes(s, x, k, f) { if (!x) return; addLog(s, x, k || 'career', f); s.log[s.log.length - 1].r = 1; } // v209: 빈 글(굿즈 등)은 남기지 않는다
// 직업 한 달 처리 앞뒤로 잰 평가 변화를, 그동안 나온 마지막 결과 기록에 붙인다 (글에 이미 '→'로 적힌 직업 평가는 빼고)
function resDv(s, L0, e0) {
  const i0 = L0 ? s.log.lastIndexOf(L0) + 1 : 0;
  for (let i = s.log.length - 1; i >= i0; i--) {
    const L = s.log[i];
    if (!(L.r || L.k === 'good') || L.dv) continue;
    const dv = evalDiff(e0, evalSnap(s), /→/.test(L.x));
    if (dv.length) L.dv = dv;
    return;
  }
}
// ───── 직업별 팬 (v149) ─────
// 팬은 나라별(s.fans)로 세고, 그 팬을 어느 직업으로 모았는지를 s.jf에 따로 적는다. 합은 늘 전체 팬과 같다 (jfSync)
// 직업의 한 달 일 · 그 직업 사건 · 직업 창에서 누른 일로 바뀐 팬은 그 직업 몫, 어느 직업인지 알 수 없는 것(논란 · 일상 · 인물과의 일)은 '그 밖'(_etc) 몫
// 팬이 저절로 빠질 때(해마다 조금씩 · 나라별 한도)는 모든 몫이 같은 비율로 줄어든다
function jfAdd(s, id, d) { if (!id || !d) return; const J = s.jf = s.jf || {}; J[id] = Math.max(0, (J[id] || 0) + d); }
function jfSync(s) {
  const J = s.jf = s.jf || {}, T = totalFans(s);
  let S = 0; for (const k in J) S += J[k];
  if (S < T) J._etc = (J._etc || 0) + (T - S);
  else if (S > T && S > 0) { const r = T / S; for (const k in J) J[k] *= r; }
}
// 사건이 어느 직업의 일인가: 사건 이름의 앞머리로 가린다. 모르는 직업 사건은, 하는 일이 하나뿐이면 그 일로 본다
const EV_JOB_PRE = [['idol_', 'idol'], ['solo_', 'solo'], ['band_', 'band'], ['player_', 'player'], ['actor_', 'actor'], ['drama_', 'actor'], ['var_', 'variety'], ['tv_', 'variety'], ['model_', 'model'], ['vo_', 'voice'], ['voice_', 'voice'], ['dc_', 'dancer'], ['dancer_', 'dancer'], ['yt_', 'youtube'], ['tc_', 'teacher'], ['so_', 'schown'], ['youtube_', 'youtube'], ['mcn_', 'youtube'], ['vi_', 'vidol'], ['dir_', 'director'], ['script_', 'writer'], ['anr_', 'anr'], ['tr_', 'trainer'], ['atr_', 'acttrainer'], ['prod_', 'producer'], ['pd_', 'producer'], ['il_', 'illust'], ['mk_', 'marketer'], ['tl_', 'translator'], ['hf_', 'headhunter'], ['pf_', 'prof'], ['prof_', 'prof'], ['tu_', 'tutor'], ['an_', 'animator'], ['adir_', 'adir'], ['co_', 'agency'], ['ded_', 'editor'], ['edit', 'editor']];
function evJobOf(s, id, d) {
  if (/^w_/.test(id)) return d && CAREERS[d.kind] ? d.kind : null;
  if (/^wb_/.test(id)) return d && CAREERS[d.id] ? d.id : null;
  if (/^tq_/.test(id) || id === 'fest_play' /* v529 (fest.js) */) return d && CAREERS[d.j] ? d.j : null; // v403 (monthly.js)
  for (const [p, j] of EV_JOB_PRE) if (id.indexOf(p) === 0) return j;
  const ev = EVENTS[id];
  if (ev && ev.tag === 'career') { const on = CAREER_IDS.filter(k => CAREERS[k] && trackOn(s, k)); if (on.length === 1) return on[0]; }
  return null;
}
function fireEvent(s, id, d = {}) {
  const ev = EVENTS[id];
  if (!ev) { console.warn('없는 사건', id); return; }
  const e0 = evalSnap(s);
  // 창이 준비(init)하며 바꾼 것을 따로 적어 둔다 (v129): 그 창을 보기 전에 요약 창에 결과가 새어 나가지 않게 (ui.js turnSumHTML)
  const n0 = s.log.length, tok = U.uid(), ag = s.tracks && s.tracks.agency;
  const pre = { money: s.money, fans: totalFans(s), stress: s.stress, co: ag && typeof ag.money === 'number' ? ag.money : null, grow: typeof growSnap === 'function' ? growSnap(s) : null, acc: ledSnapA(s), gf: ledGF(s) };
  d._lt = tok; // v204: 다시 띄워도 같은 결산표 줄로
  const tap0 = MONEY_TAP ? Object.fromEntries(Object.entries(MONEY_TAP).map(([k, o]) => [k, o.v])) : null;
  if (ev.init) { ledPush(s, id, d); try { ev.init(s, d); } finally { ledPop(s, tok); } jfAdd(s, evJobOf(s, id, d), totalFans(s) - pre.fans); }
  // v202: 표시는 tk에 (예전엔 sp에 넣어 결과 창 제목 자리에 알 수 없는 글자가 뜰 수 있었다)
  for (let i = n0; i < s.log.length; i++) s.log[i].tk = tok;
  if (tap0) { pre.tap = {}; for (const k in MONEY_TAP) if (MONEY_TAP[k].v !== (tap0[k] || 0)) pre.tap[k] = 1; }
  EV_E0 = { id, dv: evalDiff(e0, evalSnap(s)) };
  // v192: CEO가 맡은 회사의 결과 창(ev.ceoRep)은 띄우지 않고 CEO 보고서에 모은다 (company.js ceoRepAdd)
  if (!d.skip && ev.ceoRep && typeof ceoRepAdd === 'function') { let it = null; try { it = ev.ceoRep(s, d); } catch (e) { console.error('CEO 보고', e); } if (it) { ceoRepAdd(s, it); d.skip = true; } }
  //   v411: 교사인 동안에는 다른 직업을 시작하는 선택지가 있는 창 (제의)은 뜨지 않는다
  if (!d.skip && ev.ch && typeof tcOn === 'function' && tcOn(s)) { try { if ((ev.ch(s, d) || []).some(c => c && c.nj && c.nj !== 'teacher' && jobBlock(s, c.nj, c.nm))) d.skip = true; } catch (e) { } }
  if (d.skip) return;
  // 창을 내려 둔 채 다른 창을 열면(자본금 꺼내기 등), 기다리던 선택을 버리지 않고 대기열 맨 앞에 돌려 둔다 (v116 버그 1: 밴드 '새 곡 준비'가 사라져 곡이 영영 안 나왔다)
  // re: 이미 한 번 뜬 창이라 다시 띄울 때 init을 또 돌리지 않는다 (fireQ · pullBack)
  if (s.pending && s.pending.id !== id) s.queue.unshift({ id: s.pending.id, at: s.t, d: s.pending.d, re: 1 });
  s.pending = { id, d, tok, pre };
  s.done[id] = (s.done[id] || 0) + 1;
  if (ev.cd) s.cd[id] = s.t + ev.cd;
}
let EV_FIXED = null, EV_RAND = null;
function buildEventLists() {
  const all = Object.values(EVENTS);
  EV_FIXED = all.filter(e => e.fixed);
  EV_RAND = all.filter(e => e.p && !e.fixed);
}
// 재능이 높을수록 관련 사건이 자주 일어난다
function talMult(s, ev) {
  if (!ev.tal) return 1;
  const ts = Array.isArray(ev.tal) ? ev.tal : [ev.tal];
  const v = Math.max(...ts.map(t => me(s).tal[t] || 40));
  return Math.pow(v / 50, 2.2);
}
// v252: 고정 사건(ev.fixed — 때가 되면 꼭 뜨는 것: 입학 · 체험 · 수능과 대학 · 입대 · 은퇴 권유 등)은 다른 창에 밀리지 않는다
//   예전엔 줄 선 창이 하나도 없는 달에만 살펴서, 바쁜 사람은 공연 · 시상식 · 제안 창이 매달 있으면 때(고3 12~2월, 생일 달 등)를 놓쳤다
//   이제 매달, 그달에 줄 선 창을 다 본 뒤 남은 고정 사건을 이어서 띄운다 (여러 개면 모두). 줄 선 창이 먼저인 까닭: 입대 같은 사건 뒤에 공연 결과가 뜨지 않게
//   s.fx: 이번 달에 살핀 자리 { t, ids: 이번 달에 띄운 것(같은 달에 두 번 띄우지 않게), end: 다 살폈다 }
const FIX_BIG = ['reality_wall', 'last_wall', 'bankrupt', 'forgotten', 'retire_ask'];
function fixedNext(s) {
  if (!EV_FIXED) buildEventLists();
  if (PULL_MID || s.pending || s.ended) return false;
  if (!s.fx || s.fx.t !== s.t) s.fx = { t: s.t, ids: [] };
  if (s.fx.end) return false;
  successCheck(s); // 그달 창에서 막 성공했으면(앨범 결과 등) '성과가 없다' 같은 창이 뜨지 않게 다시 본다
  // 인생을 정하는 창(꿈을 접을지 · 빚더미 · 은퇴)은 한 달에 하나만
  const big = s.fx.ids.some(x => FIX_BIG.includes(x));
  const ev = EV_FIXED.find(e => !s.fx.ids.includes(e.id) && !(big && FIX_BIG.includes(e.id)) && evAvail(s, e));
  if (!ev) { s.fx.end = 1; return false; }
  s.fx.ids.push(ev.id);
  fireEvent(s, ev.id, {});
  return true;
}
function pickEvent(s) {
  if (!EV_FIXED) buildEventLists();
  // 스트레스 경고는 줄 선 다른 창보다 먼저 띄운다 (v139: 번아웃이 오기 전에 바로 알게)
  if (EVENTS.stress_warn && evAvail(s, EVENTS.stress_warn)) { fireEvent(s, 'stress_warn', {}); if (s.pending) return true; }
  // 차례가 된 창 가운데 가장 오래 기다린 것부터 띄운다 (v133). 예전에는 줄 맨 앞부터라, 앞으로 끼어드는 창(컴백 회의 · 앨범 성적)이 매달 있으면
  // 뒤에 선 창(오디션 · 재계약)이 영영 차례를 못 받았다. 같은 달에 선 창끼리는 줄 순서 그대로다
  const due = () => { let bi = -1; for (let i = 0; i < s.queue.length; i++) if (s.queue[i].at <= s.t && (bi < 0 || s.queue[i].at < s.queue[bi].at)) bi = i; return bi; };
  for (let qi = due(); qi >= 0; qi = due()) {
    const q = s.queue.splice(qi, 1)[0], ev = EVENTS[q.id];
    let ok = !!ev && !(typeof coAutoStale === 'function' && coAutoStale(s, q)); // v181: 자동을 꺼 둔 창은 버린다
    if (ok && ev.cond) { try { ok = ev.cond(s, q.d || {}); } catch (e) { ok = false; console.warn('창의 조건에서 멈췄다', q.id, e); } } // v402: 자료도 넘긴다 (예전에는 자료를 보는 조건이 늘 거짓이라 그 창이 뜨지 않았다)
    if (ok && !q.re && matEvOff(s, ev)) ok = false; // v258: 임신 · 산후조리 중에는 몸으로 하는 일(줄 서 있던 것도)이 없던 일이 된다
    if (!ok) continue;
    fireQ(s, q);
    if (s.pending) return true;
  }
  while (fixedNext(s)) if (s.pending) return true;
  for (const ev of U.shuffle(EV_RAND)) {
    if (!evAvail(s, ev)) continue;
    const p = (typeof ev.p === 'function' ? ev.p(s) : ev.p) * talMult(s, ev);
    if (p > 0 && U.chance(p)) { fireEvent(s, ev.id, {}); if (s.pending) return true; }
  }
  return false;
}
function evChoices(s) { const p = s.pending; if (!p) return []; const ev = EVENTS[p.id]; return ev.ch ? njGate(s, ev.ch(s, p.d) || []) : []; }
// v202: 고른 결과의 끝 (ui.js resAfter · actDone). 고른 일 · 그 일로 바로 이어진 사건(창 없이 처리)까지가 '고른 결과'이고,
// 그 뒤 줄 서 있다 끼어든 사건(pullNow · pullBack)의 기록은 '그사이 생긴 일'로 따로 보여 준다
let CH_END;
function chMark(s) { CH_END = s.log[s.log.length - 1] || null; }
function submitForm(s, vals) {
  const p = s.pending;
  if (!p) return '';
  const ev = EVENTS[p.id];
  s.pending = null;
  const jf0 = totalFans(s), lt = p.tok || p.d._lt || U.uid();
  const cf = evCoF(s, p.id, p.d); let r; CH_RAND = 0; ledPush(s, p.id, p.d); try { r = ev.submit(s, p.d, vals) || {}; } finally { ledPop(s, lt, r && r.log); }
  const uncF = CH_RAND > 0;
  jfAdd(s, evJobOf(s, p.id, p.d), totalFans(s) - jf0);
  applyLocks(s);
  if (r.err) { if (!s.pending) s.pending = p; return r.err; }
  if (r.log) addLog(s, r.log, ev.tag || 'ev', cf);
  autoEvs(s); chMark(s); pullNow(s); pullBack(s); autoEvs(s);
  CH_UNC = uncF;
  save(s);
  return '';
}
function cancelForm(s) {
  const p = s.pending;
  if (!p || !EVENTS[p.id].cancel) return;
  s.pending = null;
  const cf = evCoF(s, p.id, p.d); let r; ledPush(s, p.id, p.d); try { r = EVENTS[p.id].cancel(s, p.d); } finally { ledPop(s, p.tok || p.d._lt || U.uid(), r); }
  if (r) addLog(s, r, 'ev', cf);
  autoEvs(s); pullNow(s); pullBack(s); autoEvs(s); // v208: 그만둬도 이번 달 차례가 된 다음 창이 이어서 뜬다
  save(s);
}
// 적는 창 아래 다른 버튼 (v180, ev.fbtn): 확인 · 그만두기 말고 따로 할 일 (배우 섭외 창의 '섭외를 마친다' 등). b.ok === false면 못 누른다
function fbtnRun(s, i) {
  CH_UNC = false;
  const p = s.pending;
  if (!p) return;
  const ev = EVENTS[p.id], b = (ev.fbtn ? ev.fbtn(s, p.d) || [] : [])[i];
  if (!b || b.ok === false) return;
  s.pending = null;
  const cf = evCoF(s, p.id, p.d); let r; ledPush(s, p.id, p.d); try { r = skMerge(b.f ? b.f(s, p.d) : ''); } finally { ledPop(s, p.tok || p.d._lt || U.uid(), r); }
  applyLocks(s);
  if (r) addLog(s, r, ev.tag || 'ev', cf);
  autoEvs(s); chMark(s); pullNow(s); pullBack(s); autoEvs(s);
  save(s);
}
// v214: 고른 선택지가 확률(U.chance)을 굴렸는지 센다 → 굴렸으면 결과가 정해져 있지 않던 선택이라 성공 · 실패 낱말이 없어도 토스트로 알린다 (ui.js resAfter · actDone)
let CH_RAND = 0, CH_UNC = false;
{ const c0 = U.chance; U.chance = p => { CH_RAND++; return c0(p); }; }
function choose(s, i) {
  const p = s.pending;
  if (!p) return;
  const ev = EVENTS[p.id];
  const c = evChoices(s)[i];
  if (!c || (c.ok && !c.ok(s))) return;
  s.pending = null;
  const jf0 = totalFans(s), lt = p.tok || (p.d && p.d._lt) || U.uid();
  const jr = !!(p.d && p.d.jr), Q0 = jr ? new Set(s.queue) : null;
  const cf = evCoF(s, p.id, p.d); // 고른 뒤에는 그룹이 없어졌을 수 있어 먼저 (켄고 검수)
  let r; CH_RAND = 0; ledPush(s, p.id, p.d); try { r = skMerge(c.f ? c.f(s, p.d) : ''); } finally { ledPop(s, lt, r); }
  if (jr) guideJrKeep(s, Q0); // v365
  const unc = CH_RAND > 0;
  jfAdd(s, evJobOf(s, p.id, p.d), totalFans(s) - jf0);
  applyLocks(s);
  if (r) {
    addLog(s, r, ev.tag || 'ev', cf); s.log[s.log.length - 1].e = ev.id; s.log[s.log.length - 1].lt = lt;
    // 실시간 창이 있던 사건은 기록에 장면(spec)을 남긴다: 요약 창의 '▶ 무대 보기' (12-1)
    if (ev.live) { try { const sp = ev.live(s, p.d); if (sp) s.log[s.log.length - 1].lv = sp; } catch (e) { } }
    // 공개 뒤 반응(라이브온)도 기록에 남긴다: 요약 창 · 걸어온 길의 배너 (12-3)
    if (ev.plio) { try { const pl = ev.plio(s, p.d); if (pl) s.log[s.log.length - 1].pl = pl; } catch (e) { } }
  }
  // 고른 뒤 이어서 생긴 사건도 고를 게 없으면 창 없이 처리한다
  autoEvs(s); chMark(s); pullNow(s); pullBack(s); autoEvs(s);
  CH_UNC = unc; // 이어서 저절로 처리된 사건들이 덮어쓰지 않게 맨 끝에
  save(s);
}
// 턴제 (turn-test): 창을 띄우지 않고 바로 처리하는 사건
// ① 고를 게 하나뿐인 사건 (돌잡이, 입학식, 오디션 결과처럼 무엇을 눌러도 같은 것) ② ev.auto: 답이 정해진 사건 (그 선택지를 고른다)
// ③ ev.noCh: 선택지가 여럿이어도 상황이 바뀌지 않는 알림 (새로 지원할 수 있는 곳)
// 결과는 인생 기록에 남고 진행 요약 창의 '특별한 일'에 제목과 함께 강조된다. ev.autoK가 'flavor'면 '일상'으로 (새 특기를 배웠으면 늘 특별한 일)
// ev.keepPop: 고를 게 없어도 창으로 보여 준다 (시상식 발표처럼 보는 맛이 있는 것). 함수면 그때그때 정한다
const LOG_HTML = new WeakMap();
// 내가 무언가를 정한 바로 그때 띄울 창 (제목 정하기 · 활동명 정하기 · 컨셉 고르기)
// 다른 창이 떠 있어 줄을 섰으면, 다음 달까지 기다리지 않고 앞의 창을 닫자마자 띄운다
// 예: 작곡가로 처음 곡을 팔면 활동명 창이 먼저 뜨고, 제목 창은 그 다음 달로 밀렸다
// 컴백 회의 · 앨범 발매(내 그룹 · 회사 그룹)도 그달에 와 있으면 앞 창에 답하자마자 이어서 뜬다 (그룹이 여럿이어도 한 달씩 밀리지 않게, 턴제 실험 6차)
const NOW_EVS = new Set(['sc_pa_pr', 'sch_cast_me', 'sch_cast_pick', 'sch_cast_res', 'sch_aud_send', 'sch_aud_pick', 'sch_aud_res', 'co_aud_pick', 'co_aud', 'co_tr_out', 'co_hire_tf', 'co_renew', 'co_auto_full', 'co_sq_ready', 'dorm_out', 'slot_up', 'school_start', 'title_pick', 'stage_name', 'song_concept', 'idol_cb', 'idol_cbres', 'co_cb', 'co_song', 'co_res', 'band_fest_play', 'fest_play', 'band_arr']);
// 숙소를 나오게 되면 바로 '숙소를 나와야 한다' 창을 띄운다 (v130: 예전엔 다음 달로 넘어가야 떴다). 한 달 진행과 선택 · 행동 뒤에 본다
function dormCheck(s) { const dorm = agDorm(s); if (s.dormWas && !dorm && age(s) >= 19 && !s.army && s.home.mode !== 'alone' && !hasQ(s, 'dorm_out') && !(s.pending && s.pending.id === 'dorm_out')) queueEv(s, 'dorm_out', 0); s.dormWas = dorm; }
// v208: NOW_EVS가 아니어도 이번 달 차례가 된 창(자동으로 연 기획 · 오디션 · 결과 등)은 모두 앞 창에 답하자마자 이어서 띄운다
//   예전엔 진행할 때 한 달에 하나씩만 떠서, 후반에 회사 일이 많아지면 몇 달씩 밀렸다. NOW_EVS를 먼저, 그다음 가장 오래 기다린 것부터
let PULL_MID = false; // 한 달 처리 중 (tick 시작 ~ pickEvent 앞)
function pullDue(s) { let bi = -1; for (let i = 0; i < s.queue.length; i++) { const q = s.queue[i]; if (q.at <= s.t && !q.re && (bi < 0 || q.at < s.queue[bi].at)) bi = i; } return bi; }
function pullNow(s) {
  if (s.dormWas != null) dormCheck(s);
  if (s.cpq && !PULL_MID && !s.pending) cpFlush(s); // v396: 발매한 달 · 회의한 달에 바로 시작하는 다음 앨범 (cbplan.js)
  for (let n = 0; n < 40 && !s.pending && !s.ended; n++) {
    //   v362: 한 달 처리 중 (PULL_MID — 전문 CEO가 창을 고를 때 등)에는 아직 지원자를 배정받지 않은 내 회사 아이돌 오디션 (co_aud)을 꺼내지 않는다 — 풀 (tpMonth — npc.js tpAudRound) 뒤에 (조언자)
    let i = s.queue.findIndex(q => NOW_EVS.has(q.id) && q.at <= s.t && !(PULL_MID && audUnassigned(q)));
    if (i < 0 && !PULL_MID) i = pullDue(s);
    // v252: 줄 선 창을 다 봤으면 이번 달 고정 사건 (돌려 둔 창(re)이 있으면 그것부터 — pullBack)
    if (i < 0 && !PULL_MID && !s.queue.some(q => q.re && q.at <= s.t) && fixedNext(s)) { autoEvs(s); continue; }
    if (i < 0) { if (!PULL_MID && tcPickCk(s)) continue; return; } // v505: 기다리던 학교 창이 사라졌으면 채용을 이어서 (tcpick.js)
    const q = s.queue.splice(i, 1)[0], ev = EVENTS[q.id];
    if (typeof coAutoStale === 'function' && coAutoStale(s, q)) continue;
    if (!ev) continue;
    if (ev.cond) { let ok = false; try { ok = ev.cond(s, q.d || {}); } catch (e) { console.warn('창의 조건에서 멈췄다', q.id, e); } if (!ok) continue; } // v402
    if (!q.re && matEvOff(s, ev)) continue; // v258
    fireQ(s, q);
    autoEvs(s);
  }
}
// 대기열 항목 띄우기: 돌려 둔 창(re)은 init 없이 그대로 다시 띄운다
function fireQ(s, q) { if (q.re) s.pending = { id: q.id, d: q.d }; else fireEvent(s, q.id, q.d); }
// 다른 창 때문에 돌려 둔 창은 그 창을 마치자마자 다시 띄운다 (다음 달까지 기다리지 않게)
function pullBack(s) {
  if (s.pending || s.ended) return;
  const i = s.queue.findIndex(q => q.re && q.at <= s.t);
  if (i < 0) return;
  const q = s.queue.splice(i, 1)[0], ev = EVENTS[q.id];
  if (!ev) return;
  if (ev.cond) { let ok = false; try { ok = ev.cond(s, q.d || {}); } catch (e) { console.warn('창의 조건에서 멈췄다', q.id, e); } if (!ok) return; } // v402
  fireQ(s, q);
}
function autoPick(s, ev, d, C) {
  // v179: 결과 기사(ev.news)는 어떤 경우든 따로 창으로 띄운다
  if (ev.form || ev.news || (typeof ev.keepPop === 'function' ? ev.keepPop(s, d) : ev.keepPop)) return -1;
  if (ev.noCh) return C.length - 1;
  if (ev.auto != null) return typeof ev.auto === 'function' ? ev.auto(s, d) : ev.auto;
  return C.length === 1 ? 0 : -1;
}
function autoEvs(s) {
  for (let n = 0; n < 5 && s.pending && !s.ended; n++) {
    // CEO가 맡은 회사 일이면 창 없이 CEO가 고른다 (v169, company.js ceoTake)
    if (typeof ceoTake === 'function' && ceoTake(s)) continue;
    const p = s.pending, ev = EVENTS[p.id], d = p.d;
    if (!ev) return;
    const C = evChoices(s), i = autoPick(s, ev, d, C), c = C[i];
    if (!c || (c.ok && !c.ok(s))) return;
    const ti = typeof ev.title === 'function' ? ev.title(s, d) : ev.title;
    let tx = '', hh = '';
    try { tx = ev.text ? ev.text(s, d) : ''; hh = ev.html && !ev.autoNoHtml ? ev.html(s, d) : ''; } catch (e) { }
    const k0 = learnedSkills(me(s)).length, e0 = evalSnap(s), dv0 = EV_E0 && EV_E0.id === p.id ? EV_E0.dv : [];
    s.pending = null;
    const jf0 = totalFans(s), lt = p.tok || (d && d._lt) || U.uid(), jr = !!(d && d.jr), Q0 = jr ? new Set(s.queue) : null;
    const lf = evCoF(s, p.id, d); let r; ledPush(s, p.id, d); try { r = skMerge(c.f ? c.f(s, d) : ''); } finally { ledPop(s, lt, r || (ev.noCh ? tx : '')); }
    if (jr) guideJrKeep(s, Q0); // v365
    jfAdd(s, evJobOf(s, p.id, d), totalFans(s) - jf0);
    const dv = dvAdd(dv0, evalDiff(e0, evalSnap(s))).filter(([k]) => !(/→/.test(r || '') && / (평가|평판)$/.test(k)));
    applyLocks(s);
    const fresh = learnedSkills(me(s)).length > k0;
    const k = fresh ? '' : typeof ev.autoK === 'function' ? ev.autoK(s, d) : ev.autoK;
    // ev.autoQuiet: 고른 결과가 따로 남는 사건(예능 게스트 → 방송 결과)은 사건 글을 또 남기지 않는다
    const x = ev.noCh ? tx : r || (ev.autoQuiet ? '' : tx);
    if (!x) continue;
    if (k === 'flavor') { addLog(s, x, 'flavor', lf); continue; }
    addLog(s, x, ev.tag || 'ev', lf);
    const L = s.log[s.log.length - 1];
    const cat = evCat(ev, s, d); L.sp = ti || cat || '알림'; L.c = cat; L.e = ev.id; L.lt = lt;
    // 창 없이 처리된 결과도 요약 창에서 장면(▶ 무대 보기)과 라이브온 반응을 볼 수 있게 남긴다 (12-3)
    if (ev.live) { try { const sp = ev.live(s, d); if (sp) L.lv = sp; } catch (e) { } }
    if (ev.plio) { try { const pl = ev.plio(s, d); if (pl) L.pl = pl; } catch (e) { } }
    // ev.sub: 기록 아래 작게 덧붙이는 말 (아이돌 정산이 빚 갚는 데 들어갔을 때 남은 비용 등)
    if (ev.sub) { try { const sb = ev.sub(s, d); if (sb) L.sub = sb; } catch (e) { } }
    if (dv.length) L.dv = dv;
    if (hh) LOG_HTML.set(L, hh);
  }
}

// ───── 일정 칸 ─────
// 활동 id: 생활 활동(play rest job), 'p_'+특기(혼자 연습), 'c_'+직업(직업 활동), 시스템(army sick)
// 성인은 세 칸. 전용 밴(생활 → 장비)이 있으면 한 칸 더
// 초1 3월부터 한 칸, 중1 3월부터 두 칸 (v117 학사 일정), 성인(19세)부터 세 칸
function slotCount(s) { const a = age(s), y = schoolYear(s); return a >= 19 ? 3 + (typeof vanOn === 'function' && vanOn(s) ? 1 : 0) : y >= 7 ? 2 : y >= 1 ? 1 : 0; }
function defaultAct(s, i) { const a = age(s); if (a < 19 && i === 0 && has(me(s), 'study')) return 'p_study'; return a < 19 ? 'play' : 'rest'; }
function refreshSlots(s) {
  const n = slotCount(s), n0 = s.slots.length;
  while (s.slots.length < n) s.slots.push({ act: defaultAct(s, s.slots.length), lesson: false, payer: 'family', lock: null, dflt: true });
  // 일정 칸이 늘면(13세 · 19세 · 전용 밴) 알림 창 (v89). 일곱 살에 처음 생길 때는 '이제 일정을 정할 수 있어요' 창이 따로 뜬다
  if (n0 > 0 && n0 < 3 && s.slots.length > n0) queueEv(s, 'slot_up', 0, { a: n0, b: s.slots.length }); // v216: 전용 밴으로 는 칸은 창 없이 (들여놓은 결과 토스트가 알려 준다)
  // 밴을 처분하면 늘어난 칸을 뺀다 (맨 뒤 칸부터)
  while (s.slots.length > n && n >= 3) s.slots.pop();
}
function actInfo(id) {
  if (LIFE_ACTS[id]) return LIFE_ACTS[id];
  if (SYS_ACTS[id]) return Object.assign({ sys: true }, SYS_ACTS[id]);
  if (id.startsWith('p_')) {
    const k = id.slice(2), sk = SKILLS[k];
    return { n: sk.p, ic: sk.ic, g: SKILL_CATS.find(c => c.id === sk.cat).n, skill: k, les: sk.les, eff: [[sk.n, '↑', 1], ['스트레스', sk.fun ? '↓' : '↑', sk.fun ? 1 : 0]] };
  }
  if (id.startsWith('c_')) { const c = CAREERS[id.slice(2)]; return c && c.act ? Object.assign({ trk: id.slice(2) }, c.act) : { n: id, ic: '❔' }; }
  return { n: id, ic: '❔' };
}
// ───── 직업 활동 ─────
// 일정에 '직업 활동' 칸(c_직업)을 넣으면 직업 활동 박스의 그 직업 배너에 할 일이 보인다
// 배너 팝업에서 할 일을 골라야 그 칸이 일을 한다 (s.jobDo[직업] = 할 일 id). 할 일은 나중에 직업마다 늘린다 (JOB_TASKS)
// 회사·촬영이 정해 둔 칸(c_직업으로 잠긴 칸)이 있으면 그 일(첫 번째 할 일)을 이미 하고 있는 것이고, 그만둘 수 없다
// 할 일을 안 하면(칸이 없거나, 칸만 있고 할 일을 안 골랐으면) 평가가 크게 떨어진다 (jobIdleMonth)
const JOB_TASKS = {};
function jobTasks(id) { const c = CAREERS[id]; return JOB_TASKS[id] || (c && c.act ? [{ id: 'main', n: c.act.n, ic: c.act.ic, eff: c.act.eff || [] }] : []); }
// 직업 활동 두 갈래 (2026-11-08, 7-4단계부터): auto 직업은 칸만 넣어 두면 자동으로 하는 일(첫 할 일)을 한다. 골라서 하는 일은 그 직업의 picks
// v118 UI B4: 할 일이 하나뿐인 직업은 칸만 넣어 두면 저절로 그 일을 한다 (고를 게 하나뿐인데 '하기'를 눌러야 해서 몇 달씩 놓치던 것)
function jobTask(s, id) {
  const k = (s.jobDo || {})[id], L = jobTasks(id), c = CAREERS[id];
  const x = k && L.find(x => x.id === k);
  if (x) return x;
  if (jobForced(s, id) || (c && c.auto && jobSlots(s, id))) return L[0] || null;
  const V = L.filter(x => !x.show || x.show(s));
  return jobSlots(s, id) && V.length === 1 ? V[0] : null;
}
function jobSlots(s, id) { return s.slots.filter(sl => sl.act === 'c_' + id).length; }
function jobForced(s, id) { return s.slots.filter(sl => sl.act === 'c_' + id && sl.lock === 'c_' + id).length; }
// 같은 직업 활동은 일정에 한 칸만 넣을 수 있다 (0단계). 회사·촬영이 정한 고정 칸은 예외로 지금처럼 두 칸까지 묶인다
// 내가 고른 한 칸은 예전 두 칸만큼 일한다 (JOB_ONE). 고정 칸이 있으면 고정 칸 수 그대로 계산한다
const JOB_ONE = 2;
function jobN(s, id) { const f = jobForced(s, id); if (f) return f; return jobTask(s, id) && jobSlots(s, id) ? JOB_ONE : 0; }
// 같은 직업 활동이 여러 칸에 있으면(고정 칸이 생겼거나 예전 세이브) 하나만 남기고 나머지 칸은 쉬기로 돌린다
function dedupeJobSlots(s) {
  const seen = new Set(s.slots.filter(sl => sl.lock && sl.act.startsWith('c_')).map(sl => sl.act));
  s.slots.forEach((sl, i) => {
    if (sl.lock || !sl.act || !sl.act.startsWith('c_')) return;
    if (seen.has(sl.act)) { sl.act = defaultAct(s, i); sl.lesson = false; } else seen.add(sl.act);
  });
}
// 이 칸(i)에 넣으려는 직업 활동을 다른 칸이 이미 쓰고 있는지
function jobTakenElse(s, i, act) { return act.startsWith('c_') && s.slots.some((sl, j) => j !== i && sl.act === act); }
// 평판(rep)이 있는 직업은 평판이, 없는 직업(배우·가수 등)은 그 직업의 인기가 떨어진다. 첫 달은 봐주고, 손 놓은 달이 길수록 더 떨어진다
const JOB_IDLE = { rep: 2, step: 0.5, max: 4.5, pop: 1.2 };
// 매달 알아서 지원 (피드백 24): 직업 창 · 무직 창 '행동' 탭에서 켠 지원은 다시 지원할 수 있게 되면(기다리는 기간이 끝나면) 저절로 지원한다 (v238: 주인 조건은 a.ok가 본다)
function actAutoMonth(s) {
  const A = s.actAuto;
  if (!A || s.pending || typeof ACT_APPLY === 'undefined') return;
  for (const id in A) {
    if (!A[id]) continue;
    const a = ACT_APPLY.find(x => x.id === id);
    //   v340: noAuto — 창을 여는 지원 (합방 제안하기)은 맡겨 둘 수 없다 (석 달마다 창이 저절로 뜨지 않게)
    if (!a || a.noAuto || (a.show && !a.show(s)) || !a.ok(s)) continue;
    const r = a.run(s);
    if (r) addLog(s, '🔁 ' + r, 'career');
    if (s.pending) break;
  }
}
function jobIdleMonth(s) {
  for (const id of CAREER_IDS) {
    const c = CAREERS[id], t = s.tracks[id];
    if (!c || !c.act || !trackOn(s, id)) continue;
    // 일을 했거나, 칸을 받지 못했으면(자숙 · 군 복무 · 고정 일정이 꽉 참) 봐준다. 칸은 있는데 할 일을 안 골랐으면 평가가 떨어진다
    if (jobN(s, id) > 0 || !jobSlots(s, id)) { t.jobIdle = 0; continue; }
    t.jobIdle = (t.jobIdle || 0) + 1;
    if (t.jobIdle < 2) continue;
    const v = Math.min(JOB_IDLE.max, JOB_IDLE.rep + (t.jobIdle - 2) * JOB_IDLE.step);
    if (c.idleHit) c.idleHit(s, t, v);
    else if (rvOn(s, id)) empRep(s, id, t, -v);
    else if (typeof t.rep === 'number') t.rep = Math.max(0, t.rep - v);
    else jpopAdd(s, id, -JOB_IDLE.pop);
    if (t.jobIdle === 2) addLog(s, `${c.n} 일을 손 놓고 있다는 말이 돈다. 평가가 떨어지기 시작했다.`, 'career');
  }
}
// v214: 임신은 상태다 (s.preg = { left: 태어날 때까지 남은 달, me: 내가 임신했나 }). 아이가 생긴 것을 안 때부터 태어날 때까지
//   내가 임신했으면 직업 활동(모든 직업의 일정 칸 · 지원)을 쉰다. 군대와 달리 일정 칸 자체는 비어 있어 연습 · 생활은 그대로 한다
function pregMe(s) { return !!s.preg && s.preg.me !== false; }
// v258: 산후조리 — 내가 낳았으면 아이가 태어난 달부터 MAT_POST_M달 동안 쉰다 (s.postp = { end: 쉬는 마지막 달 }. 배우자가 낳았으면 없다. 예전 세이브에는 없다 — 없으면 쉬지 않는다)
//   일을 막는 곳은 모두 matRest(임신 중이거나 산후조리 중)를 본다. 입덧 · 태교 같은 임신 이야기는 pregMe 그대로다
//   matLate: 만삭(낳기 전 마지막 MAT_LATE_M달)부터 산후조리 끝까지 — 임신한 뒤에도 이어 가던 일(찍고 있던 작품 · 뮤지컬 · 고정 출연)까지 멈춘다. 자리는 그대로 두고 그만큼 뒤로 밀린다
//   아이가 태어나는 달(M)의 다음 달 · 그다음 달이 통째로 쉬는 달이다 (그달들에 뜰 사건 · 무대도 막힌다). M+3달째 한 달을 시작할 때 끝난다 (matTick)
const MAT_POST_M = 2, MAT_LATE_M = 2;
function matPost(s) { return !!s.postp && s.t <= s.postp.end; }
function matRest(s) { return pregMe(s) || matPost(s); }
function matLate(s) { return (pregMe(s) && s.preg.left <= MAT_LATE_M) || matPost(s); }
function matEndM(s) { return s.postp ? (s.birthMonth + s.postp.end) % 12 + 1 : 0; }
// 지원 · 제의를 못 받는 까닭
function matWhy(s) { return pregMe(s) ? `임신 중이다 (${s.preg.left > 0 ? `${s.preg.left}개월 뒤 출산` : '곧 출산'})` : matPost(s) ? `산후조리 중이다 (${matEndM(s)}월까지)` : ''; }
// 출산 창이 임신 상태(s.preg)를 지우기 바로 전에 부른다 (family.js baby · events.js oops_birth). 돌려주는 값: 출산 기록 뒤에 붙일 말 (내가 낳지 않았으면 빈 글)
function matStart(s) {
  if (!pregMe(s)) return '';
  s.postp = { end: s.t + MAT_POST_M };
  return ` 산후조리에 들어갔다. ${matEndM(s)}월까지 직업 활동을 쉬며 몸을 추스른다.`;
}
// 매달 한 달을 시작할 때 (tick): 산후조리가 끝났으면 알린다
function matTick(s) { if (s.postp && s.t > s.postp.end) { s.postp = null; addLog(s, '산후조리를 마쳤다. 다시 일을 시작할 수 있다.'); } }
// 몸으로 하는 일 · 사람 앞에 서는 일 (무대 · 촬영 · 행사 · 방송 출연): 임신 · 산후조리 중(matRest)에는 새로 오지 않고, 줄 서 있던 것도 없던 일이 된다
//   무작위 사건(evAvail) · 줄 선 사건(pickEvent · pullNow · pullBack) 모두 여기서 한 번에 막는다. 새 사건을 만들 때는 사건에 body: 1을 달아도 된다
//   취소 글 · 환불이 필요한 무대(밴드 · 솔로 단독 공연 · 투어 · 오프닝 · 페스티벌)는 여기에 넣지 않고 그 사건이 스스로 처리한다 (idolev.js bandLiveNo 등)
const MAT_EVS = new Set([
  'idol_side', 'idol_jp', 'idol_us', 'idol_choreo', 'idol_ending', 'idol_var_fix', 'idol_senior', 'idol_fancam', 'idol_year_stage', 'idol_fansign', 'idol_act_offer', // 아이돌: 스케줄 · 해외 활동 · 무대 · 팬사인회 · 예능 · 연기 제안
  'team_stay', 'team_camp', 'team_open', // 팀: 남아서 연습 · 합숙 · 오프닝과 특별 게스트
  'solo_jp', 'solo_us', // 솔로: 해외 투어 · 싱글
  'var_offer', 'var_fixed_gen', 'model_job', 'brand_offer_gen', 'musical_offer_gen', // 예능 섭외 · 모델 촬영 · 광고 · 뮤지컬 제안
  'dc_inj', 'dc_turn', 'dc_fr', 'dc_jr', 'player_hand', 'player_regrest', 'player_rv', // 댄서 · 연주가의 연습실 (v521 · v527)
  'tu_tv', 'tu_fix', 'tu_cameo', 'dc_job', 'dc_var', 'vo_job', 'dir_debut', 'vi_live', // 강사 방송 · 댄서 일감 · 성우 녹음 · 감독 데뷔작 · 3D 라이브
]);
// 이미 하던 작품 안에서 생기는 일: 임신 초 · 중기에는 그대로, 만삭부터 산후조리 끝까지(matLate)만 막는다
const MAT_LATE_EVS = new Set(['dir_set']);
function matEvOff(s, ev) { return !!ev && (((ev.body || MAT_EVS.has(ev.id)) && matRest(s)) || (MAT_LATE_EVS.has(ev.id) && matLate(s))); }
// 받은 제의(INBOX) 가운데 몸으로 하는 일 (inbox.js sendMsg · offer 창이 본다). 새 제의를 만들 때는 INBOX 항목에 body: 1을 달아도 된다
const MAT_MSG = new Set(['band_fest', 'fest_inv', 'session', 'glive', 'plcol', 'recital', 'cast_offer', 'var_fixed', 'musical_offer', 'brand_offer', 'choreo', 'dir_side']);
function matMsgOff(s, kind) { return (MAT_MSG.has(kind) || !!(typeof INBOX !== 'undefined' && INBOX[kind] && INBOX[kind].body)) && matRest(s); }
function pregBlock(s, trk) { return matRest(s); }
// v517: 이달 무대에 설 수 없다 (임신 · 산후조리 · 자숙 · 모든 일정을 멈춘 병 · 군 복무) — 직업 칸이 빠지는 것과 같은 조건 (actOK · wantedLocks)
function stageOff(s) { return !!(s.army || s.hiatus || s.ill && s.ill.all && !s.ill.wander || matRest(s)); }
function actOK(s, id) {
  const a = actInfo(id);
  if (a.sys) return false;
  // 특기 연습은 일정 칸이 생기면(초등학교 입학) 바로 (v121: 예전엔 만 7세부터라 생일이 늦으면 입학하고도 몇 달 연습을 못 했다)
  if (a.skill) return has(me(s), a.skill) && slotCount(s) > 0 && !(matRest(s) && PREG_NO_SK.includes(a.skill)); // v215: 임신 중에는 댄스 · 연기 연습도 쉰다 (v258: 산후조리 중에도)
  // 자숙 중에는 직업 활동을 못 한다
  if (a.trk) { const c = CAREERS[a.trk]; return trackOn(s, a.trk) && !s.hiatus && !pregBlock(s, a.trk) && !(c.slotOK && !c.slotOK(s, s.tracks[a.trk])); }
  return age(s) >= (a.min || 0);
}
function availableActs(s) {
  const ids = Object.keys(LIFE_ACTS).concat(SKILL_IDS.map(k => 'p_' + k)).concat(CAREER_IDS.filter(id => CAREERS[id] && CAREERS[id].act).map(id => 'c_' + id));
  return ids.filter(id => actOK(s, id));
}
function wantedLocks(s) {
  if (s.army) return s.slots.map(() => 'army');
  if (s.ill && s.ill.all && !s.ill.wander) return s.slots.map(() => 'sick');
  const L = [];
  for (const id of CAREER_IDS) { const c = CAREERS[id]; if (c && c.locks && trackOn(s, id) && (!pregBlock(s, id) || (s.tracks[id].proj && !matLate(s)))) L.push(...c.locks(s, s.tracks[id])); } // 임신 중에도 이미 찍고 있던 작품(proj)의 고정 칸은 남는다 (v258: 만삭부터 산후조리 끝까지는 그 칸도 쉰다)
  if (s.projects.some(w => w.slot) && !matLate(s)) L.push('proj');
  if (s.kidTeach) L.push('kidteach');
  if (pregMe(s)) L.push('taegyo'); // v215: 임신 중 고정 일정
  if (matPost(s)) L.push('postp'); // v258: 산후조리 고정 일정
  if (s.ill && s.ill.rest && !s.ill.wander) L.push('sick');
  // 직업 활동은 늘 고정 (턴제 실험 6차): 하는 직업마다 한 칸. 회사 · 촬영이 이미 그 직업 칸을 잡아 두었으면 더 넣지 않는다 ('+c_직업')
  for (const id of CAREER_IDS) { const c = CAREERS[id]; if (c && c.act && actOK(s, 'c_' + id) && !L.includes('c_' + id)) L.push('+c_' + id); }
  // v224 사춘기 방황: 회사 연습시간 · 촬영 · 직업 활동처럼 정해진 일은 그대로 두고, 남는 칸만 모두 치료·요양으로 묶는다 (예전엔 모든 칸이 묶이고 직업도 멈췄다)
  if (s.ill && s.ill.wander) while (L.length < s.slots.length) L.push('sick');
  return L;
}
// 학원: 실력이 오를수록 비싸지고(고급 레슨), 일정 수준을 넘으면 학원에서는 더 배울 게 없다
// 학원 등급: 1 일반 학원, 2 명문 학원 (학원비 2.2배, 더 빨리 늘고 더 높은 수준까지 가르친다)
const LES_LV = { 1: { n: '일반 학원', c: 1, mult: 1.5, max: 65 }, 2: { n: '명문 학원', c: 2.2, mult: 1.95, max: 78 } };
const LES_MAX = LES_LV[1].max;
function lesLv(sl) { return sl && sl.lesLv === 2 ? 2 : 1; }
function lesCost(p, k, lvl = 1) { const L = SKILLS[k].les; return L ? Math.round(L.c * (1 + lv(p, k) / 50) * LES_LV[lvl].c / 5) * 5 : 0; }
function lesOK(p, k, lvl = 1) { return !!SKILLS[k].les && lv(p, k) < LES_LV[lvl].max; }
// 고정 일정 (턴제 실험 6차): 군 복무 · 치료 · 회사 연습시간 · 촬영 · 작품 · 아이 가르치기 · 직업 활동이 위 칸부터 들어간다
// 내가 넣어 둔 일정은 덮어쓰지 않고 아래로 밀린다. 칸 밖으로 밀려난 일정(s.slotOver)은 고정 일정이 끝나면 다시 올라온다
// 빈 칸은 기본 일정(어릴 때 놀기 · 성인 쉬기, dflt)으로 채운다. 기본 일정은 밀려난 일정보다 뒤에 선다 (밀려난 일정이 먼저 돌아온다)
// v219: 칸의 할 일을 바꿨다가 돌아와도 학원 설정(다니기 · 일반/명문)이 그대로 남는다 (연습마다 기억: s.lesMem)
function lesKeep(s, sl) { if (sl && sl.act && sl.act.startsWith('p_')) (s.lesMem = s.lesMem || {})[sl.act] = { on: !!sl.lesson, lv: lesLv(sl) }; }
// v252: 부모님이 내 주던 학원은 졸업하면 기억에서도 지운다 (예전엔 칸을 바꿨다가 돌아오면 명문 학원이 내 돈으로 저절로 켜졌다). 다시 다니려면 직접 켠다
function lesForget(s) { s.flags.lesGr = 1; for (const k in (s.lesMem || {})) s.lesMem[k].on = false; for (const e of s.slotOver || []) if (e.lesson && e.payer === 'family') e.lesson = false; }
function lesBack(s, sl) {
  const m = (s.lesMem || {})[sl.act], k = sl.act && sl.act.startsWith('p_') ? sl.act.slice(2) : '';
  sl.lesson = !!(m && m.on && k && SKILLS[k] && SKILLS[k].les && lesOK(me(s), k, 2));
  if (m && m.lv === 2) sl.lesLv = 2; else delete sl.lesLv;
  if (sl.lesson && graduated(s)) sl.payer = 'me';
}
function slotMine(sl) { const e = { act: sl.act, lesson: !!sl.lesson, payer: sl.payer || 'family' }; if (sl.lesLv) e.lesLv = sl.lesLv; if (sl.dflt) e.dflt = true; return e; }
function applyLocks(s) {
  const n = s.slots.length, L = wantedLocks(s).slice(0, n), room = n - L.length;
  const mine = [], dflt = [];
  for (const sl of s.slots) {
    // 예전 세이브: 고정 일정에 덮였던 일정(prev)도 내 일정으로 되살린다
    const e = !sl.lock ? slotMine(sl) : sl.prev ? { act: sl.prev, lesson: !!sl.prevLesson, payer: sl.payer || 'family' } : null;
    if (e) (e.dflt ? dflt : mine).push(e);
  }
  // v215: 임신 때문에 쉬는 연습 칸(댄스 · 연기, 학원 설정째)은 따로 두었다가(s.pregHold) 출산 뒤 되돌린다
  { const held = e => !!e.act && e.act.startsWith('p_') && PREG_NO_SK.includes(e.act.slice(2));
    if (matRest(s)) { for (const e of mine.concat(s.slotOver || [])) if (held(e)) (s.pregHold = s.pregHold || []).push(Object.assign({}, e, { dflt: false })); }
    else if (s.pregHold && s.pregHold.length) { mine.push(...s.pregHold); s.pregHold = null; } }
  // 직업 활동은 늘 고정이라 내 일정에서는 뺀다
  const ok = e => !!e.act && !e.act.startsWith('c_') && actOK(s, e.act);
  const all = mine.concat(s.slotOver || []).filter(ok), show = all.slice(0, room);
  for (const e of dflt) if (show.length < room && ok(e)) show.push(e);
  while (show.length < room) show.push({ act: defaultAct(s, L.length + show.length), lesson: false, payer: 'family', dflt: true });
  s.slotOver = all.slice(room, room + n);
  s.slots = L.map(w => ({ act: w[0] === '+' ? w.slice(1) : w, lock: w, lesson: false, payer: 'family' })).concat(show.map(e => Object.assign(e, { lock: null })));
  dedupeJobSlots(s);
}
// 직업 활동 고정 칸('+c_직업')의 직업 id
function fixedJob(sl) { return sl && sl.lock && sl.lock[0] === '+' ? sl.lock.slice(3) : null; }
// v234: 성인이 되기 전(고등학교 졸업 전)에는 학원비를 늘 부모님이 낸다 (집안 형편 · 학원 수 · 일반/명문과 상관없이). 부모님이 안 계시면 내 돈으로 낸다
//   (예전: 형편 4~6단계 일반 1곳 · 7~8단계 일반 2곳 또는 명문 1곳 · 9~10단계 명문 2곳까지만 가족이 내고, 넘는 학원은 내 돈으로 냈다. 아래 30%는 못 보냈다)
function familyCanPay(s) { return !graduated(s) && parentsAlive(s).length > 0; }
function doActivity(s, sl, i) {
  const a = actInfo(sl.act);
  if (!a || a.trk) return;
  const p = me(s);
  if (sl.act === 'army' || sl.act === 'proj') return;
  if (sl.act === 'sick') { addStress(s, -6); return; }
  if (sl.act === 'kidteach') { kidTeachMonth(s); return; }
  if (sl.act === 'taegyo' || sl.act === 'postp') { addStress(s, -3); return; } // v258: 산후조리
  if (a.skill) {
    const k = a.skill, sk = SKILLS[k];
    let lesson = !!(sl.lesson && sk.les);
    // 명문 학원은 일반 학원보다 높은 수준까지 가르친다. 일반 학원을 넘어서면 명문 학원으로만 다닐 수 있다
    let ll = lesLv(sl);
    if (lesson && !lesOK(p, k, ll) && lesOK(p, k, 2)) { sl.lesLv = ll = 2; addLog(s, `${SKILLS[k].n} 실력이 일반 학원 수준을 넘어서 명문 학원으로 옮겼다.`); }
    if (lesson && !lesOK(p, k, ll)) { sl.lesson = false; lesson = false; addLog(s, `${SKILLS[k].n} 실력이 학원에서 배울 수준을 넘어서 ${josa(lesN(k), '을를')} 그만뒀다. 이제부터는 혼자 연습한다.`); }
    if (lesson) {
      const cost = lesCost(p, k, ll) * 1e4;
      const fam = !graduated(s) && familyCanPay(s, i, ll);
      // v252: 부모님이 내 주던 학원은 어른이 되면 끊긴다 (내 돈으로 저절로 이어지지 않는다 — 1월생 · 고정 일정에 밀려나 있던 칸)
      const cut = !fam && sl.payer === 'family' && graduated(s);
      sl.payer = fam ? 'family' : 'me';
      if (cut) { sl.lesson = false; lesson = false; addLog(s, `부모님이 이제 학원비는 알아서 내라고 하셨다. ${josa(lesN(k), '을를')} 그만뒀다.`); }
      else if (fam) s.mon.familyPaid = (s.mon.familyPaid || 0) + cost;
      else if (s.money >= cost) addMoney(s, -cost, '학원비');
      else { sl.lesson = false; lesson = false; addLog(s, `돈이 모자라 ${josa(lesN(k), '을를')} 그만뒀다.`); }
    }
    const mult = lesson ? LES_LV[ll].mult * REGION_BY[s.region].lessonMult : 1;
    practice(s, p, k, 1, mult);
    (s.mon.pk = s.mon.pk || {})[k] = 1; // v308: 이달 일정 칸에서 스스로 연습한 특기 (학교 수업 meSchLesson)
    addStress(s, sk.fun ? -1 : 1.5 + (lesson ? 0.5 : 0));
    return;
  }
  if (a.stress) addStress(s, a.stress);
  if (sl.act === 'job') {
    // 알바를 여러 칸에 넣을수록 한 칸당 버는 돈은 줄고 더 지친다 (세 칸을 다 채워도 최저임금 풀타임 정도)
    const nth = s.slots.slice(0, i).filter(x => x.act === 'job' && !x.lock).length;
    const pay = (age(s) >= 19 ? [100, 70, 50] : [50, 35, 25])[Math.min(nth, 2)] * 1e4;
    const tutor = lv(p, 'study') >= 60;
    addMoney(s, pay * (tutor ? 1.3 : 1), tutor ? '과외 아르바이트' : '아르바이트');
    s.mon.job = (s.mon.job || 0) + pay * (tutor ? 1.3 : 1);
    if (nth) addStress(s, 2 * nth);
  }
  if (sl.act === 'play') { const fr = people(s, n => n.rel === '친구' && !(n.far && age(s) < 19)); if (fr.length) { const n = U.pick(fr); aff(n, 1); n.contactT = s.t; } }
}

// ───── 한 달 진행 ─────
// 직업 일 하나를 그 직업의 수입 · 팬 · 평가로 적으며 돌린다
function jobRun(s, id, fn) { EARN_JOB = id; const L0 = s.log[s.log.length - 1], e0 = evalSnap(s), jf0 = totalFans(s); try { fn.call(CAREERS[id], s, s.tracks[id]); } finally { EARN_JOB = null; } jfAdd(s, id, totalFans(s) - jf0); resDv(s, L0, e0); }
function tick(s) {
  NAME_S = s;
  econSync(s); // v257: 화면 금액에 곱할 물가 지수
  PULL_MID = false;
  if (s.pending || s.ended) return;
  if (apBookHold(s)) return; // v363: 이달 예약에 답하기 전에는 달을 넘기지 않는다
  PULL_MID = true;
  s.t++;
  if (typeof milTick === 'function') { try { milTick(s); } catch (e) { console.warn('군대를 건너뛴다', e); } } // v461: 이달 입대하고 전역하는 사람 (mil.js — 그달의 모든 일보다 먼저)
  // v347: 새해 첫 달 — 세계 회사의 지난해 결산 (worldco.js wcoNewYear — 그달 작품 · 컴백 돈보다 먼저)
  if (calM(s) === 0 && typeof wcoNewYear === 'function') { try { wcoNewYear(s); } catch (e) { console.warn('회사 결산을 건너뛴다', e); } }
  s.mon = { inc: 0, exp: 0, ent: 0, items: {}, familyPaid: 0 };
  if (typeof cpOpen === 'function') { try { cpOpen(s); } catch (e) { console.warn('반기 계획을 건너뛴다', e); } } // v396: 가수의 계획표를 맞추고, 1월 · 7월이면 회의 (cbplan.js — 직업 · 회사 · 업계의 한 달보다 먼저)
  if (s.t % 12 === 0) onBirthday(s);
  if (calM(s) === 8 && typeof ttSem2 === 'function') { try { ttSem2(s); } catch (e) { console.warn('2학기 시간표를 건너뛴다', e); } } // v426: 그달 수업보다 먼저 (schtt.js)
  onSchoolMonth(s);
  if (calM(s) === 0) onNewYear(s);
  if (typeof pvOpen === 'function') { try { pvOpen(s); } catch (e) { console.warn('활동 방침을 건너뛴다', e); } } // v397: 배우 · 크리에이터 · 작가 · 제작사의 방침 (policy.js — 새해의 유행 · 명단이 바뀐 뒤, 직업 · 회사 · 업계의 한 달보다 먼저)
  if (typeof vuOpen === 'function') { try { vuOpen(s); } catch (e) { console.warn('버츄얼 기수의 계획을 건너뛴다', e); } } // v398: 버츄얼 기수의 단체곡 (vtunit.js)
  econStep(s); // v257: 물가 · 금리 — 물가 지수를 한 달 치 올리고, 숫자가 굳어 있는 돈의 실질 값을 그만큼 줄인다
  matTick(s); // v258: 산후조리가 끝났는지
  if (typeof artTick === 'function') artTick(s); // v522: 예술요원의 군사교육 (playerev.js — 그달의 일정이 모두 비게 칸을 잠그기 전에)
  refreshSlots(s);
  applyLocks(s);
  s.slots.forEach((sl, i) => doActivity(s, sl, i));
  // 학교 수업은 학업을 조금씩 올려 준다. 귀가부는 집에서 공부하는 시간이 있어 더 빨리 오른다
  if (schoolYear(s) >= 1 && !s.edu.graduated && !s.army && has(me(s), 'study')) practice(s, me(s), 'study', 0.25 * ttStQ(s, me(s).hs) + (s.flags.homeClub ? 0.25 : 0)); // v426: 다니는 학교 시간표의 보통 과목만큼 (schtt.js)
  if (!s.army) scoutByWork(s);
  if (!s.army) { for (const id of CAREER_IDS) { const c = CAREERS[id]; if (c && trackOn(s, id) && c.monthly) { (s.carM = s.carM || {})[id] = (s.carM[id] || 0) + 1; jobRun(s, id, c.monthly); } } worksMonth(s); jobIdleMonth(s); lateMonth(s); stageMonth(s); }
  // 군 복무 중에도 내 회사는 돌아간다 (대표의 할 일은 못 한다)
  else { milMyMonth(s); /* v462: 남은 멤버들의 활동 (mil.js) */ armyMonth(s); if (typeof coArmy === 'function') coArmy(s); }
  familyMonth(s);
  tcMeMonth(s); // v410: 교직 과정 · 교육대학원 (teacher.js)
  uniMonth(s);
  livingMoney(s);
  // v380: 네 목록 (내 곡 · 내 회사 곡 · 참여곡 · 곁가지 곡)과 수록곡의 이달 치 화력을 먼저 모두 굴려 시장 차트에 적는다 — 같은 주에 겹친 곡끼리 실제 값으로 겨룬다 (music.js chartPreOpen)
  if (typeof waVz === 'function') waVz(s); // v381: 세계 수록곡의 역주행도 순위를 매기기 전에 (walbum.js)
  const chPre = typeof chartPreOpen === 'function' && chartPreOpen(s, [s.chart, typeof coOn === 'function' && coOn(s) ? s.cochart : null, s.wchart, s.schart]);
  try {
  if (typeof chartMonth === 'function') chartMonth(s); // v271: 진행 중인 내 곡의 주별 음원 차트 · 음원 몫 (music.js — 군 복무 중에도 돈다)
  // v278: 진행 중인 내 회사 곡(회사 그룹 · 레이블 음악가)의 주별 음원 차트 · 음원 몫 (company.js — 회사는 군 복무 중에도 돌아간다)
  if (typeof coChartMonth === 'function') coChartMonth(s);
  // v279: 진행 중인 참여곡(작곡 · 작사 · 프로듀싱 · A&R · 홍보로 참여한 남의 곡)의 주별 음원 차트 (musicstaff.js)
  if (typeof wChartMonth === 'function') wChartMonth(s);
  // v280: 진행 중인 곁가지 곡(OST · 피처링 · 연주 앨범 · 버츄얼 아이돌 곡)의 주별 음원 차트 (music.js)
  if (typeof sChartMonth === 'function') sChartMonth(s);
  } finally { if (chPre) chartPreEnd(); }
  // v329: 음원 차트의 지난달 네 주 — 실제 곡들의 순위를 적고 식은 곡을 뺀다 (market.js — 내 쪽 곡의 지난달 주들을 셈한 뒤, 업계 인물의 한 달 앞)
  if (typeof mktMonth === 'function') { try { mktMonth(s); } catch (e) { console.warn('음원 차트의 한 달을 건너뛴다', e); } }
  if (typeof gigMonth === 'function') { try { gigMonth(s); } catch (e) { console.warn('맡은 곡의 성적을 건너뛴다', e); } } // v515 (gig.js)
  if (typeof cmpMonth === 'function') { try { cmpMonth(s); } catch (e) { console.warn('써 둔 곡의 한 달을 건너뛴다', e); } } // v530: 작곡가로 보낸 곡의 자리와 실제 성적 (cmp.js — 군 복무 중 · 그만둔 뒤에도)
  if (typeof anrMonth === 'function') { try { anrMonth(s); } catch (e) { console.warn('A&R 성적을 건너뛴다', e); } } // v383: 플레이어가 A&R 직원으로 고른 곡의 실제 앨범 성적 (musicstaff.js — 지난달 순위를 적은 뒤)
  if (typeof pdMonth === 'function') { try { pdMonth(s); } catch (e) { console.warn('프로듀서 성적을 건너뛴다', e); } } // v405: 플레이어가 프로듀싱한 앨범의 실제 성적 (pdteam.js)
  // v333: 업계가 만드는 영상 작품의 한 달 (공개 · 새 기획 — market.js)
  if (typeof mktProdMonth === 'function') { try { mktProdMonth(s); } catch (e) { console.warn('업계 작품의 한 달을 건너뛴다', e); } }
  // v308: 학교 실기 수업 (school.js — 회사 연습 · 일이 끝난 뒤에 본다: 이달 회사에서 배우거나 일에 쓴 특기는 수업을 받지 않는다)
  if (!s.army && typeof meSchLesson === 'function') { try { meSchLesson(s); } catch (e) { console.warn('학교 수업을 건너뛴다', e); } }
  royalties(s);
  bodyMonth(s);
  decayMonth(s, me(s));
  flavor(s);
  successCheck(s);
  inboxMonth(s);
  if (typeof kidMonth === 'function') kidMonth(s); // v221: 사춘기 · 학창 시절 놀기 (events.js)
  scandalMonth(s);
  npcMonth(s); // 업계 인물이 스스로 움직인다 (12-2)
  if (typeof vnWMonth === 'function') { try { vnWMonth(s); } catch (e) { console.warn('공연장의 한 달을 건너뛴다', e); } } // v424: 업계 가수의 단독 공연 (venue.js)
  if (typeof festWMonth === 'function') { try { festWMonth(s); } catch (e) { console.warn('페스티벌의 한 달을 건너뛴다', e); } } // v514 (fest.js)
  if (typeof plCtWMonth === 'function') { try { plCtWMonth(s); } catch (e) { console.warn('경연의 한 달을 건너뛴다', e); } } // v522 (playerev.js)
  if (typeof dcShowMonth === 'function') { try { dcShowMonth(s); } catch (e) { console.warn('댄스 경연의 한 달을 건너뛴다', e); } } // v527 (dancerev.js)
  if (typeof gigLate === 'function') { try { gigLate(s); } catch (e) { console.warn('이달의 무대 일을 건너뛴다', e); } } // v528: 이달의 발매 · 공연 · 페스티벌 · 시상식 후보가 모두 정해진 뒤 (gig.js)
  // v284: 연습생 풀의 지망생이 보이지 않게 자란다 (npc.js — 풀을 쓰기 시작한 저장만)
  // v285: 이제 모든 저장에 풀이 있다. 풀에서 오류가 나도 그달의 다른 일(회사 문 닫기 · 자동 행동 등)은 이어서 하게 따로 감싼다 (켄고 검수)
  if (typeof tpMonth === 'function') { try { tpMonth(s); } catch (e) { console.warn('연습생 풀의 한 달을 건너뛴다', e); } }
  if (typeof auMonth === 'function') { try { auMonth(s); } catch (e) { console.warn('오디션 프로그램의 한 달을 건너뛴다', e); } } // v404 (audition.js)
  // v300: 학교 (school.js — 없으면 세우고, 3월마다 선생님을 챙긴다). 풀과 같이 따로 감싼다
  if (typeof schMonth === 'function') { try { schMonth(s); } catch (e) { console.warn('학교의 한 달을 건너뛴다', e); } }
  //   v311: 세계의 아이인 채로 진짜 사람이 된 친구는 그달 풀 기록대로 (school.js kidFrSync)
  if (typeof kidFrSync === 'function') { try { kidFrSync(s); } catch (e) { console.warn('친구 맞추기를 건너뛴다', e); } }
  if (typeof nearMonth === 'function') { try { nearMonth(s); } catch (e) { console.warn('가까이 지내기를 건너뛴다', e); } } // v442: 함께 지내는 사람과 가까워지고 떨어진 사람과 멀어진다 (rel.js)
  if (typeof lossMonth === 'function') { try { lossMonth(s); shDeadChk(s); /* v489 */ } catch (e) { console.warn('부고를 건너뛴다', e); } } // v443 (rel.js)
  if (typeof wKnM === 'function') { try { wKnM(s); kidJobM(s); /* v468 (kid.js) */ } catch (e) { console.warn('만난 사람의 업계 일을 건너뛴다', e); } } // v445 (rel.js)
  if (typeof plainYear === 'function') { try { plainYear(s); } catch (e) { console.warn('만난 사람의 일을 건너뛴다', e); } } // v444: 3월마다 (rel.js)
  // v345: 세계 회사의 평판이 그 회사의 기준으로 조금씩 (worldco.js — 이달 성적은 생길 때 바로 적었다)
  if (typeof wcoMonth === 'function') { try { wcoMonth(s); } catch (e) { console.warn('회사 기록의 한 달을 건너뛴다', e); } }
  coBust(s); // v206: 가끔 회사가 문을 닫고 새 회사가 생긴다
  applyOpenMonth(s);
  if (typeof itvMonth === 'function') itvMonth(s); // v252: 인터뷰 요청 (interview.js)
  careerLogMonth(s);
  if (typeof coExpMonth === 'function') coExpMonth(s); // v263: 분야별 경력 달 수 (company.js — 회사를 차릴 때 본다. 군 복무 중에는 세지 않는다)
  // 기획사 숙소 생활이 끝나면(그룹 해체·숙소 졸업 등) 어디서 살지 고른다
  // 내 집(월세·전세·자가)이 이미 있으면 묻지 않고 그 집에서 지낸다 (v89)
  dormCheck(s);
  parEquipMonth(s);
  if (!s.army) { actAutoMonth(s); lifeAutoMonth(s); coMeetMonth(s); if (typeof ceoOfferMonth === 'function') ceoOfferMonth(s); if (typeof pfInvMaybe === 'function') pfInvMaybe(s); }
  if (typeof pdgMonth === 'function') { try { pdgMonth(s); } catch (e) { console.warn('영재의 한 달을 건너뛴다', e); } } // v454 (prodigy.js)
  if (typeof relNewsOut === 'function') { try { nwCoM(s); relNewsOut(s); srFlMonth(s); /* v449 */ scTick(s); /* v451 */ rcTick(s); /* v452 */ pdgCast(s); /* v455 */ pdgInv(s); /* v456 */ pdgMyMonth(s); /* v457 */ } catch (e) { console.warn('사람 소식을 건너뛴다', e); } } // v448: 그달 소식 가운데 큰 것 넷까지 (rel.js)
  try { guideMonth(s); } catch (e) { console.warn('진로 안내를 건너뛴다', e); } // v365: 졸업 · 오래 쉴 때 '취직' 창 (pickEvent가 이달 줄에서 꺼낸다)
  PULL_MID = false;
  pickEvent(s);
  apBookMonth(s); // v363: 공개 오디션 예약 (v364: 공채도 — 지난 것 · 문 닫은 곳 지우기 · 이달 예약이면 묻는 창) — pickEvent 뒤 (그달 무작위 사건을 건너뛰지 않게 · 줄 선 차례대로 pullNow가 그달 안에 꺼낸다)
  autoEvs(s); pullNow(s);
  s.lastMon = s.mon;
  // 돈 흐름 창의 '1년': 최근 12달의 항목별 수입·지출을 남겨 둔다
  s.monHist = (s.monHist || []).concat([{ t: s.t, items: s.mon.items, fam: s.mon.familyPaid || 0, loan: s.mon.loanPaid || 0 }]).slice(-12);
  const fade = age(s) >= 50 ? 0.99 : age(s) >= 35 ? 0.993 : 0.996;
  MK.forEach(m => { s.fans[m] = Math.round(s.fans[m] * fade); });
  jfSync(s);
  s.peak.fans = Math.max(s.peak.fans, totalFans(s));
  s.peak.money = Math.max(s.peak.money, s.money);
}

// 학사 일정 (v117): 생일이 아니라 태어난 해 기준으로 3월에 입학 · 진급하고 2월에 졸업한다
// 초1 3월 = 태어난 해 + 7년, 중1 = +13년, 고1 = +16년, 수능 = +18년 11월, 고교 졸업 = +19년 2월, 대학 입학 = +19년 3월
function onSchoolMonth(s) {
  const m = calM(s), y = schoolYear(s), e = s.edu;
  if (m === 2 && y === 7 && !e.midIn) { e.midIn = true; addLog(s, '중학교에 입학했다.'); }
  if (m === 2 && y === 10 && !e.hsIn) { e.hsIn = true; if (!e.hs) e.hs = '일반고'; addLog(s, `${e.hs === '일반고' ? '고등학교' : e.hs}에 입학했다.`); }
  if (m === 10 && y === 12 && !e.graduated) addLog(s, '수능을 봤다.');
  // 고교 졸업 (예전 세이브에서 이미 지난 경우도 여기서 한 번에)
  if (!e.graduated && (y > 12 || (y === 12 && m === 1))) {
    //   v310: 학교 기록이 있으면 학교 · 학과 이름으로 (school.js 졸업 소식은 졸업 수석만)
    const gx = typeof meSchNow === 'function' ? meSchNow(s) : null;
    e.graduated = true; guideSt(s).post = 'hs'; addLog(s, gx ? `${josa(`${gx.sc.n} ${gx.D.d.n}`, '을를')} 졸업했다.` : '고등학교를 졸업했다.');
    // 부모님 돈으로 다니던 학원은 끊긴다 (피드백 24). 다시 다니려면 내 돈으로
    const cut = s.slots.filter(sl => sl.lesson && sl.payer === 'family' && actInfo(sl.act).les).map(sl => { sl.lesson = false; return actInfo(sl.act).les.n.split(' (')[0]; });
    if (cut.length) addLog(s, `부모님이 이제 학원비는 알아서 내라고 하셨다. ${josa([...new Set(cut)].join('·'), '을를')} 그만뒀다.`);
    for (const sl of s.slots) sl.payer = 'me';
    lesForget(s);
  }
  if (e.uni && e.uni.st != null && s.t === e.uni.st) addLog(s, `${e.uni.n}에 입학했다.`);
}
// v235: 일흔 전에도 드물게 돌아가신다 (한 해 0.08%부터, 마흔을 넘으면 한 살마다 0.02%p씩 더: 50세 0.28% · 65세 0.58%). 예전에는 일흔부터라 내가 성인이 되기 전에는 부모님을 잃을 일이 없었다
//   다만 내가 성인이 되기 전에는 마지막 남은 한 분까지 일찍 떠나지는 않는다 (돌봐 줄 분이 한 분은 남는다)
function onBirthday(s) {
  let left = parentsAlive(s).length;
  for (const p of parentsAlive(s)) { const a = pAge(s, p); if (a >= 70 ? U.chance((a - 68) * 0.02) : (age(s) >= 19 || left > 1) && U.chance(0.0008 + Math.max(0, a - 40) * 0.0002)) { left--; queueEv(s, 'parent_loss', 0, { id: p.id }, true); } }
}
// 라이브온 유행 (피드백 24): 버튜버냐 캠튜버냐. 3~5년에 한 번 바뀐다. 예전 세이브(채널 컨셉 유행)는 둘 중 하나로 바꾼다
function ytTrendCheck(s, flip) {
  const tv = s.trendTV;
  if (!YT_KINDS.includes(tv.yt)) { tv.yt = U.pick(YT_KINDS); tv.ytT = s.t + U.int(36, 60); return; }
  if (tv.ytT == null) tv.ytT = s.t + U.int(36, 60);
  if (flip && s.t >= tv.ytT) {
    tv.yt = YT_KINDS.find(x => x !== tv.yt); tv.ytT = s.t + U.int(36, 60);
    if (trackOn(s, 'youtube') || trackOn(s, 'vidol')) addLog(s, `라이브온 판도가 바뀌었다. 요즘은 ${josa(tv.yt, '이가')} 대세다.`, 'career');
  }
}
function onNewYear(s) {
  if (s.tx) txNow(s); // v503: 지난해 세금을 셈해 둔다 (5월에 낸다 — tax.js)
  // 인생 결산 그래프(12-5): 해마다 [지난해, 그해 끝의 팬, 그때까지 번 돈]을 남긴다. 예전 세이브는 이때부터 쌓인다
  (s.yr = s.yr || []).push([calY(s) - 1, Math.round(totalFans(s)), Math.round(s.earned || 0)]);
  // v165: 내 곡이 바꾼 유행은 한동안 그대로 간다 (music.js hitTrendGo)
  if (U.chance(0.6) && !(s.trendLock > s.t)) s.trend = U.pick(TRENDS.filter(x => x !== s.trend));
  if (!s.trendTV) rollTV(s);
  if (U.chance(0.5)) s.trendTV.drama = U.pick(DRAMA_TRENDS.filter(x => x !== s.trendTV.drama));
  if (U.chance(0.5)) s.trendTV.show = U.pick(SHOW_TRENDS.filter(x => x !== s.trendTV.show));
  ytTrendCheck(s, true);
  // v292: 세계 사람의 나이 듦과 죽음 (npc.js wYear — 정한 난수라 아래 유행 난수의 차례를 바꾸지 않는다)
  //   오류가 나도 새해의 다른 일이 멈추지 않게 따로 감싼다 (켄고 검수)
  if (typeof wYear === 'function') { try { wYear(s); } catch (e) { console.warn('세계의 한 해를 건너뛴다', e); } }
  if (!s.trendTV.anime || U.chance(0.5)) s.trendTV.anime = U.pick(ANIME_TRENDS.filter(x => x !== s.trendTV.anime));
  if (!s.trendTV.web || U.chance(0.5)) s.trendTV.web = U.pick(ANIME_TRENDS.filter(x => x !== s.trendTV.web));
  // 해마다 순수익을 적어 둔다 (재정 창 연도별 탭, UI 개편 시안)
  (s.yNet = s.yNet || {})[calY(s) - 1] = Object.values(s.yinc || {}).reduce((a, v) => a + v, 0);
  s.lastYinc = s.yinc || {}; s.lastYincY = calY(s) - 1; s.yinc = {};
  econYear(s); // v257: 물가 · 금리 — 그해 물가 상승률 · 기준금리 · 집값 · 주식 시장
  // v258: 소속된 회사의 대표가 은퇴할 나이가 됐으면 해가 바뀔 때 바로 바뀐다 (agBoss가 기록을 남긴다 — 예전에는 그 회사 일이 생길 때에야 바뀌어 늦게 알았다)
  if (typeof agBoss === 'function') for (const id in s.tracks || {}) { const t = s.tracks[id]; if (trackOn(s, id) && t.ag && AG[t.ag] && s.agBoss && s.agBoss[t.ag]) agBoss(s, t.ag); }
  peopleYear(s);
  familyYear(s);
  elderYear(s);
  if (typeof mcnYear === 'function') mcnYear(s);
  coTeamYear(s);
}
// 결혼했고 30세가 넘었는데 일이 없거나(구직 중·무직) 아직 학생이면 전업주부로 본다 (피드백 17, 20)
// 무언가를 준비하던 사람(○○ 준비생·지망생)은 대개 다른 일을 찾고, 넷 중 하나만 전업주부가 된다 (피드백 20: 배우자가 전업주부인 경우가 너무 많았다)
const JOBLESS_RE = /구직|무직/, STUDENT_RE = /^(학생|대학생)$/, ASPIRE_RE = /준비생|지망생|취업 준비/;
const SETTLE_JOBS = ['회사원', '공무원', '간호사', '교사', '은행원', '개발자', '카페 사장', '강사', '자영업'];
function homemakerFix(s, n) {
  if (!n || n.id === s.me || n.alive === false) return;
  const wed = n.married || n.rel === '배우자' || ((n.rel === '엄마' || n.rel === '아빠') && !s.family.single);
  if (!wed || pAge(s, n) < 30) return;
  const j = n.job || '';
  if ((JOBLESS_RE.test(j) || STUDENT_RE.test(j)) && n.rel !== '자녀' /* v464: 자녀는 다시 일을 찾는다 */) n.job = '전업주부';
  else if (ASPIRE_RE.test(j)) n.job = U.chance(0.25) ? '전업주부' : U.pick(SETTLE_JOBS);
}
// 아이돌 그룹 멤버 · 아이돌 연습생 동기 (밴드는 빼고)
function idolMate(n) { return ['멤버', '전 멤버', '동기'].includes(n.rel) && /아이돌|연습생/.test(n.job || '') && !/밴드/.test((n.job || '') + (n.met || '')); }
// 가족을 부르는 말: 딸 · 아들 · 언니 · 오빠 · 누나 · 형 · 동생
function famCall(s, n) {
  if (n.rel === '자녀') return n.g === '여' ? '딸' : '아들';
  if (pAge(s, n) <= age(s)) return '동생';
  return myGender(s) === '여' ? (n.g === '여' ? '언니' : '오빠') : (n.g === '여' ? '누나' : '형');
}
function peopleYear(s) {
  for (const n of people(s)) {
    const na = pAge(s, n);
    // 직업은 3월마다 자기 공부 · 재능대로 (v444 rel.js plainYear — 예전에는 여기서 무작위로)
    // 결혼: 가족(형제자매 · 자녀)이면 결혼식에 참석하고, 남이면 청첩장이 온다 (미성년자인 나에게는 어른 동료의 청첩장이 오지 않는다)
    // 아이돌 그룹 멤버 · 연습생 동기는 30세 전에 대놓고 결혼하지 않는다. 몰래 결혼했다가 기사로 알려질 수는 있다
    if (!n.married && na >= 27 && !['연인', '배우자', '엄마', '아빠'].includes(n.rel) && U.chance(0.07)) {
      if (idolMate(n) && na < 30) {
        if (U.chance(0.15)) { n.married = true; relNews(s, 'wed', `${n.rel === '멤버' ? '같은 그룹 멤버 ' : ''}${n.name}의 비밀 결혼이 기사로 알려졌다.`, { who: [n.id] }); }
      } else {
        n.married = true;
        if (['형제자매', '자녀'].includes(n.rel)) relNews(s, 'wed', `${famCall(s, n)} ${n.name}의 결혼식에 참석했다.`, { who: [n.id] });
        else if (age(s) >= 19) relNews(s, 'wed', `${n.name}에게서 청첩장이 왔다.`, { who: [n.id] }); // v448: 가까운 사람만 (rel.js relTier)
      }
    }
    homemakerFix(s, n);
  }
}

// 명절 용돈 (만 원, 집안 형편 1~10단계): 어릴수록 적고(4~7세 절반) 중고등학생은 1.5배. 조금씩 오르내린다
const HOLIDAY_MONEY = [0, 1, 2, 3, 5, 7, 10, 15, 20, 35, 50];
// 나이에 따라 조금씩 늘어난다 (피드백 29): (나이-1)^1.2에 비례한다 (4세는 기준의 0.25배, 12세 1.2배, 18세 2배쯤)
// 4~18세에 받는 돈을 다 더하면 예전(4~7세 절반 · 8~12세 그대로 · 13~18세 1.5배)과 같다
const HOL_K = (() => { let t = 0; for (let a = 4; a <= 18; a++) t += Math.pow(a - 1, 1.2); return 16 / t; })();
function holidayMoney(s) {
  const a = age(s), w = U.clamp(s.wealth || 5, 1, 10), k = HOL_K * Math.pow(Math.max(3, a - 1), 1.2);
  return Math.max(1, Math.round(HOLIDAY_MONEY[w] * k * U.fl(0.8, 1.2) * (parentsAlive(s).length ? 1 : 0.5))) * 1e4;
}
// 명절에 받은 돈은 내 이름으로 된 통장에 모인다 (피드백 30: 어린아이가 큰돈을 들고 다니는 게 아니다)
// 처음 받을 때 통장을 만들고, 그 뒤로는 부모님이 넣어 두신다. 14세부터는 내가 넣는다
function holBankNote(s) {
  const m = mom(s), d = dad(s), who = m && m.alive ? '엄마' : d && d.alive ? '아빠' : '';
  if (!s.flags.bankbook) { s.flags.bankbook = true; return who ? ` ${who}가 내 이름으로 통장을 만들어 주셨다. 명절에 받는 돈은 여기에 모아 두기로 했다.` : ' 내 이름으로 된 통장에 모아 두기로 했다.'; }
  return who && age(s) < 14 ? ` ${who}가 내 통장에 넣어 두셨다.` : ' 내 통장에 넣어 두었다.';
}
// v256: 명절에 바빠서 가족과 못 보낸 까닭은 하는 일에 맞게 — 방송에 나오는 일(아이돌 · 솔로 · 예능 · 배우)은 특집 촬영, 인터넷 방송(스트리머 · 버츄얼 아이돌)은 특집 방송, 밴드 · 연주가는 명절 공연, 그 밖은 밀린 일.
//   부모님과 같이 살면 '본가에 못 갔다'가 아니라 집에서도 바빴다는 말로 (예전엔 누구에게나 '특집 촬영 때문에 본가에 못 갔다')
//   데뷔 전(연습생 · 준비 · 결성 중)인 일은 세지 않는다 (trackOn은 데뷔 전도 켜져 있다고 본다)
function holBusyLog(s, hol) {
  const on = id => trackOn(s, id) && !['trainee', 'prep', 'forming'].includes(s.tracks[id].st);
  const net = ['youtube', 'vidol'].some(on), why = ['idol', 'solo', 'variety', 'actor'].some(on) ? `${hol} 특집 촬영` : net ? `${hol} 특집 방송` : ['band', 'player'].some(on) ? `${hol} 공연` : '';
  // 숙소에 사는 사람은 home.mode가 'parents'로 남아 있다 (isDorm — ui.js withParents와 같은 조건)
  if (s.home.mode === 'parents' && !isDorm(s)) return !why ? `밀린 일 때문에 ${hol} 연휴에도 방에서 일만 했다.` : net && why.endsWith('방송') ? `${why} 때문에 연휴 내내 방에서 거의 못 나왔다.` : `${why} 때문에 연휴 내내 아침 일찍 나가 밤늦게 들어왔다.`;
  return why ? `${why} 때문에 본가에 못 갔다.` : `밀린 일 때문에 ${hol}에 본가에 못 갔다.`;
}
// ───── v257: 물가 · 금리 · 내 돈 굴리기 ─────
// 게임 안의 돈(값 · 월급 · 제작비 · 가진 돈)은 모두 '기준 해(s.econ.y0)의 돈'으로 셈한다. 화면에는 지금 물가 지수(s.econ.P → util.js PX)를 곱한 금액이 보인다
//   그래서 값 · 임금은 해마다 물가만큼 저절로 오르는 셈이고, 숫자가 굳어 있는 돈(현금 · 빚 · 보증금 · 대출 · 빌린 돈 · 회사 돈)은 달마다 물가만큼 실질 값이 줄어든다 (econStep)
//   해마다 1월에 그해 물가 상승률 · 기준금리 · 집값 · 주식 시장을 정한다 (econYear → econRoll). 물가 지수는 연도에 묶여 있고, 자녀로 이어 하면 그대로 물려받는다 (family.js continueAs)
//   예전 세이브는 불러온 해를 기준 해(지수 1)로 삼는다 (migrate → econOf). 그 전 해의 기록은 지수 1로 본다
//   s.econ = { y0 기준 해, y 마지막으로 정한 해, P 지금 지수, pi 올해 물가 상승률, r 올해 기준금리, hv 올해 내 집 값 실질 상승률,
//              Py · piY · rY · stY {연도: 그해 지수(한 해 가운데쯤) · 물가 상승률 · 기준금리 · 주식 시장 수익률}, st [올해 달마다 주식 수익률 12개], stR 올해 주식 수익률, stC 폭락한 달(없으면 -1),
//              inv 'dep'(예금) | 'stock'(주식), myR 올해 내가 주식에 넣어 둔 동안의 누적 배수, myM 그 달 수, sd 난수 씨앗 }
const ECON = {
  piAvg: 0.023, piKeep: 0.5, piSd: 0.008,               // 물가 상승률: 평균 · 전년 값이 이어지는 정도 · 해마다 흔들림
  piShockP: 0.04, piShock: [0.03, 0.06],                // 물가 충격: 한 해에 일어날 확률 · 더해지는 폭
  piMin: -0.005, piMax: 0.09,
  rGap: 0.005, rKeep: 0.5, rSd: 0.002, rMin: 0.005, rMax: 0.08, // 기준금리: (물가 + rGap)을 해마다 반쯤씩 따라간다
  depAdd: 0.003, depTax: 0.154,                         // 예금 금리 = 기준금리 + depAdd · 이자에서 떼는 이자소득세
  debtAdd: 0.045, loanAdd: 0.015,                       // 빚 · 주택(전세) 대출 금리 = 기준금리 + 이만큼
  stPrem: 0.05, stSd: 0.13,                             // 주식: 한 해 수익률 평균 = 물가 + stPrem (폭락 해까지 넣은 평균) · 보통 해의 흔들림 (폭락 해까지 넣으면 약 16%)
  stCrashP: 0.05, stCrash: [-0.45, -0.25],              // 폭락 해: 확률 · 그해 수익률
  stMin: -0.5, stMax: 0.7, stMoSd: 0.035,               // 한 해 수익률 범위 · 달마다 흔들림
  stCrashMo: [0.55, 0.75],                              // 폭락 해에 한 달에 몰리는 몫
  hvAvg: 0.015, hvSd: 0.03, hvMin: -0.08, hvMax: 0.10,  // 내 집 값: 물가보다 한 해에 이만큼 더 오른다 (평균 · 흔들림 · 범위)
  invAge: 19,                                           // 이 나이부터 예금 / 주식을 고른다 (그 전에는 부모님이 만들어 준 통장 = 예금)
};
// 내 돈 굴리기로 생긴 돈 항목 이름 (addMoney). 형편 눈금의 '최근 1년 수입'에서는 뺀다 (life.js homeWealth — 재산은 순자산으로 이미 센다)
const ECON_LABELS = ['예금 이자', '주식 수익', '주식 손실'];
// 물가 · 금리는 제 난수(e.sd)로 굴린다 — 인생의 다른 운(Math.random)과 섞이지 않게 (같은 씨앗으로 돌린 시험에서 경제 말고는 그대로)
function econRnd(e) { let a = e.sd = (e.sd + 0x6D2B79F5) | 0, t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function econNorm(e, mean, sd) { let u = 0; while (!u) u = econRnd(e); return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * econRnd(e)); }
function econFl(e, a, b) { return a + econRnd(e) * (b - a); }
function econSeed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h | 0; }
// 그해 값 정하기. first: 기준 해 (전년 값이 없어 평균에서 시작하고, 물가 충격 · 주식 폭락은 없다)
function econRoll(e, y, first) {
  const C = ECON, r3 = v => Math.round(v * 1000) / 1000;
  let pi = C.piKeep * (first ? C.piAvg : e.pi) + (1 - C.piKeep) * C.piAvg + econNorm(e, 0, C.piSd);
  if (econRnd(e) < C.piShockP && !first) pi += econFl(e, C.piShock[0], C.piShock[1]);
  pi = r3(U.clamp(pi, C.piMin, C.piMax));
  const r = r3(U.clamp(C.rKeep * (first ? C.piAvg + C.rGap : e.r) + (1 - C.rKeep) * (pi + C.rGap) + econNorm(e, 0, C.rSd), C.rMin, C.rMax));
  const hv = r3(U.clamp(econNorm(e, C.hvAvg, C.hvSd), C.hvMin, C.hvMax));
  // 주식: 폭락 해가 아니면 평균을 조금 높여서, 폭락 해까지 넣은 평균이 물가 + stPrem이 되게 한다
  const crash = econRnd(e) < C.stCrashP && !first, cMid = (C.stCrash[0] + C.stCrash[1]) / 2;
  const R = r3(U.clamp(crash ? econFl(e, C.stCrash[0], C.stCrash[1]) : econNorm(e, (pi + C.stPrem - C.stCrashP * cMid) / (1 - C.stCrashP), C.stSd), C.stMin, C.stMax));
  // 달마다: 한 해 수익률(로그)을 열두 달에 나누고 달마다 흔든다 (열두 달을 곱하면 그해 수익률). 폭락 해는 한 달에 크게 빠진다
  const L = Math.log(1 + R), cM = crash ? Math.floor(econRnd(e) * 12) : -1, big = crash ? L * econFl(e, C.stCrashMo[0], C.stCrashMo[1]) : 0;
  const nz = Array.from({ length: 12 }, (_, i) => i === cM ? 0 : econNorm(e, 0, C.stMoSd)), k = crash ? 11 : 12, nm = nz.reduce((a, b) => a + b, 0) / k;
  e.st = nz.map((x, i) => Math.round((Math.exp(i === cM ? big : (L - big) / k + x - nm) - 1) * 1e5) / 1e5);
  e.stR = R; e.stC = cM; e.myR = 1; e.myM = 0;
  // 그해 지수: 한 해 가운데쯤의 값 (그해 기록을 그때 돈으로 보여 줄 때 쓴다 — econPy)
  e.Py[y] = first ? e.P : Math.round(e.P * Math.sqrt(1 + pi) * 1e4) / 1e4;
  e.pi = pi; e.r = r; e.hv = hv; e.y = y;
  e.piY[y] = pi; e.rY[y] = r; e.stY[y] = R;
}
function econNew(y, seed) {
  const e = { y0: y, y, P: 1, pi: 0, r: 0, hv: 0, Py: {}, piY: {}, rY: {}, stY: {}, st: [], stR: 0, stC: -1, inv: 'dep', myR: 1, myM: 0, sd: econSeed(String(seed) + ':' + y) };
  econRoll(e, y, true);
  return e;
}
// 예전 세이브 · 시험용 상태에는 없을 수 있다: 지금 해를 기준 해(지수 1)로 만든다
function econOf(s) { return s.econ || (s.econ = econNew(calY(s), s.id + ':' + s.t)); }
function econSync(s) { PX = econOf(s).P; }
// 그해 지수 · 그 달(t)이 든 해의 지수: 기준 해보다 앞선 해는 1, 올해는 지금 지수
function econPy(s, y) { const e = s && s.econ; if (!e) return 1; if (y == null || y >= calY(s)) return e.P; const v = e.Py[y]; return v > 0 ? v : y < e.y0 ? 1 : e.P; }
function econPt(s, t) { return econPy(s, s.birthYear + Math.floor((s.birthMonth + t) / 12)); }
// 지난 해(y) · 지난 달(t)의 돈을 그때 금액으로
function fmtWonY(s, n, y) { return fmtWonP(n, econPy(s, y)); }
function fmtWonT(s, n, t) { return fmtWonP(n, econPt(s, t)); }
// 금리 (한 해, 명목)
function econDepRate(s) { return econOf(s).r + ECON.depAdd; }
function econDebtRate(s) { return econOf(s).r + ECON.debtAdd; }
function econLoanRate(s) { return econOf(s).r + ECON.loanAdd; }
function econPct(v) { return (Math.round(Math.abs(v) * 1000) / 10).toFixed(1) + '%'; }
function econPctS(v) { return (v < 0 ? '-' : '+') + econPct(v); }
function econMove(v) { return Math.abs(v) < 0.0005 ? '제자리였다' : `${econPct(v)} ${v > 0 ? '올랐다' : '내렸다'}`; }
// 내 돈이 들어 있는 곳: 19세 전에는 늘 예금 (부모님이 만들어 준 통장 — holBankNote)
function econInv(s) { return age(s) >= ECON.invAge && econOf(s).inv === 'stock' ? 'stock' : 'dep'; }
// 해마다 1월 (onNewYear): 그해 값을 정하고 기록 한 줄. 자녀로 이어 한 첫해처럼 이미 정한 해면 넘어간다
function econYear(s) {
  const e = econOf(s), y = calY(s);
  if (y <= e.y) return;
  const pi0 = e.pi, R0 = e.stR;
  econRoll(e, y);
  if (age(s) >= ECON.invAge) addLog(s, `📰 작년 물가는 ${econMove(pi0)}. 올해 기준금리는 ${econPct(e.r)}다.` + (econInv(s) === 'stock' ? ` 작년 주식 시장은 한 해 동안 ${econMove(R0)}.` : ''), 'news');
}
// 달마다 (tick, 1월이면 econYear 다음): 물가 지수를 한 달 치 올리고, 숫자가 굳어 있는 돈의 실질 값을 그만큼 줄인다
//   현금 · 빚 · 보증금(전세금) · 주택 대출 · 가족과 친구에게 빌린 돈 · 회사 분야별 돈. 화면 금액(실질 × 지수)은 그대로다
//   수입 · 지출이 아니라서 addMoney · coOut을 거치지 않는다 (통계에 잡히지 않는다)
//   연습생 · 제작 비용(갚을 비용)과 회사 장부에 쌓인 숫자(넣은 돈 · 꺼낸 돈 · 쌓인 이익 · 자본금 · 이월 손해 · 낼 법인세)도 숫자가 굳은 돈이라 같이 줄인다
//   여러 해 고정 계약(CEO 기본급 · 고용 CEO 월급 · 전담 편집자 월급 · 전속 감독 계약금 · 광고 모델료)은 계약할 때 금액으로 굳는다:
//     달마다 물가만큼 줄이면 '실질 = 금액 × 계약 때 지수 ÷ 지금 지수'와 같아서, 화면 금액은 계약 동안 그대로다. 다시 계약하면 그때 금액으로 새로 적힌다
//     고용 CEO의 순이익 목표(계약 때 회사 형편 b0 · fx0에서 나온다)도 계약 때 금액이라 같이 줄인다. 팬 · 평판 · 데뷔 목표는 돈이 아니라서 그대로다
//     일반 직원 월급은 줄이지 않는다 (해마다 물가만큼 연봉이 오르는 셈). 내 회사 CEO의 목표(C.goal)는 해마다 다시 정해서 그대로 둔다
function econStep(s) {
  const e = econOf(s), g = Math.pow(1 + e.pi, 1 / 12), d = v => Math.round(v / g);
  const dk = (o, ks) => { if (o) for (const k of ks) if (typeof o[k] === 'number' && o[k]) o[k] = d(o[k]); };
  e.P *= g; PX = e.P;
  if (g === 1) return;
  s.money = d(s.money);
  if (s.debt > 0) s.debt = d(s.debt);
  txStep(s, d); // v503: 올해 번 돈의 세금 기록 (tax.js)
  dk(s.home, ['deposit', 'loan']);
  for (const k of ['sibLoan', 'friendLoan']) dk(s[k], ['left', 'pay']);
  const T = s.tracks || {};
  for (const id of ['idol', 'solo', 'band']) dk(T[id], ['debt']);
  if (T.editor && T.editor.mode === 'ded') dk(T.editor, ['sal']);
  if (T.director && T.director.mode === 'excl') dk(T.director, ['bonus']);
  if (T.adir) dk(T.adir.pj, ['fee']); // 애니 감독 연출료: 계약 때 절반, 끝날 때 나머지를 받는다
  for (const b of s.brands || []) dk(b, ['fee']);
  const t = T.agency; dk(s, ['shOut']); if (t && !trackOn(s, 'agency')) dk(t, ['out']); /* v499: 인생 결산의 받은 돈도 받은 때 금액 그대로 보이게 */
  if (t && t.f && trackOn(s, 'agency')) {
    dk(t, ['inv', 'out']); dk(t.ag, ['net', 'tax']); if (t.owe) dk(t.owe, Object.keys(t.owe)); if (t.px > 0) t.px /= g; if (t.pxT) t.pxT[0] /= g; if (t.shC) dk(t.shC, Object.keys(t.shC)); /* v490 */ /* v487: 주가 — 다음 결산까지 화면 금액 그대로 (작은 값이라 반올림하지 않는다) */ dk(t.hire, ['sal', 'fx0']); if (t.hire && t.hire.dir === 'profit') dk(t.hire, ['b0', 'goal']);
    for (const f in t.f) { const F = t.f[f]; dk(F, ['money', 're', 'cap', 'loss', 'lastTax', 'taxMid']); if (F.tax && !F.tax.paid) dk(F.tax, ['net', 'base', 'due', 'mid']); dk(F.ceo, ['sal', 'full']); }
    for (const G of t.groups || []) dk(G, ['debt']);
    if (typeof coSync === 'function') coSync(t);
  }
}
// 달마다 (livingMoney): 내 돈 굴리기 — 0보다 많은 내 돈 전부가 고른 쪽에 들어 있다고 본다
//   예금: 이자소득세를 뗀 이자 · 주식: 그달 시장 수익률만큼 (세금 없음). 업계에서 번 돈(s.earned) · 직업 수입에는 넣지 않는다 (addMoney의 ent 없이)
//   회사 분야별 돈은 법인 예금처럼 예금 금리를 받는다 (이자소득세 없이 회사 수입으로 잡혀 법인세를 낸다)
function econMoneyMonth(s) {
  const e = econOf(s), m = calM(s), stock = econInv(s) === 'stock';
  if (s.money > 0) {
    if (stock) { const k = e.st[m] || 0, v = Math.round(s.money * k); if (v) addMoney(s, v, ECON_LABELS[v > 0 ? 1 : 2]); e.myR = (e.myR || 1) * (1 + k); e.myM = (e.myM || 0) + 1; }
    else { const v = Math.round(s.money * econDepRate(s) / 12 * (1 - ECON.depTax)); if (v > 0) { addMoney(s, v, ECON_LABELS[0]); txInt(s, v); } }
  }
  if (e.stC === m && age(s) >= ECON.invAge) addLog(s, `📰 주식 시장이 크게 무너졌다. 이번 달에만 ${econPct(e.st[m])} 떨어졌다.` + (stock && s.money > 0 ? ' 주식에 넣어 둔 내 돈도 그만큼 줄었다.' : ''), 'news');
  const t = s.tracks && s.tracks.agency;
  //   v357: 회사 빚에는 빚 이자 (세계 회사와 같게 빚 모두에 — worldco.js wcoMoneyMonth)
  if (t && t.f && trackOn(s, 'agency') && t.st === 'active' && typeof coIn === 'function') for (const f in t.f) { const v = t.f[f].money || 0; if (v > 0) coIn(t, v * econDepRate(s) / 12, '예금 이자', f); else if (v < 0) coOut(t, (t.f[f].pf ? Math.min(-v, coLim(t, f)) : -v) * econLoanRate(s) / 12, CO_DEBT_INT, f); } // 맡은 회사가 크기 구성 때문에 못 줄면 (pf) 한도까지만
}
function livingMoney(s) {
  const a = age(s), m = calM(s);
  if ((m === 1 || m === 8) && !s.army) {
    const hol = m === 1 ? '설날' : '추석';
    // 명절 용돈 (피드백 26): 4~18세는 설날·추석에 집안 형편만큼 용돈을 받는다. 매달 받는 용돈은 없다
    if (a < 19) { if (a >= 4) { const v = holidayMoney(s); addMoney(s, v, '명절 용돈'); addLog(s, `${hol}에 가족과 시간을 보냈다. ${hol === '설날' ? '세뱃돈' : '용돈'}으로 ${fmtWon(v)}을 받았다.` + holBankNote(s), 'flavor'); } }
    else if (anyTrackActive(s) && totalFans(s) >= 1e5 && parentsAlive(s).length && U.chance(0.6)) addLog(s, holBusyLog(s, hol)); // v233: 부모님이 살아 계실 때만
    else if (s.home.mode === 'alone' && parentsAlive(s).length && U.chance(0.5)) addLog(s, `${hol}에 본가에 다녀왔다.` + fx(s, { money: -20e4, stress: -4 }));
  }
  // v252: 고등학교 학비 · 레슨비는 부모님이 낸다 (사용자). 부모님이 안 계실 때만 내 돈 (familyCanPay와 같다)
  if (s.flags.artFee && schoolYear(s) >= 10 && !s.edu.graduated) { if (parentsAlive(s).length) s.mon.familyPaid = (s.mon.familyPaid || 0) + 20e4; else addMoney(s, -20e4, '예술고 레슨비'); }
  // 등록금: 대학은 3월에 들어가서 생일과 상관없다 (v117 학사 일정)
  if (inUni(s) && !s.army) {
    if (s.wealth >= 5 && parentsAlive(s).length) s.mon.familyPaid = (s.mon.familyPaid || 0) + 70e4;
    else { s.debt += 70e4; s.mon.loanPaid = (s.mon.loanPaid || 0) + 70e4; } // v224: 현금이 나가는 게 아니라 빚이 느는 것이라 지출 내역에는 넣지 않고 따로 적는다 (loanPaid)
  }
  if (a >= 19 && !s.army) {
    if (!isDorm(s)) housingMonth(s);
  }
  econMoneyMonth(s); // v257: 내 돈 굴리기 (예금 이자 · 주식 수익) · 회사 돈 예금 이자
  if (s.debt > 0) s.debt += Math.round(s.debt * econDebtRate(s) / 12); // v257: 빚 이자는 기준금리를 따라간다 (예전엔 늘 월 0.5%)
  if (s.money < 0) { s.debt += -s.money; s.money = 0; }
  if (s.debt > 0 && s.money > 0) {
    const reserve = a >= 19 ? REGION_BY[s.region].rent * 2e4 : 0;
    const pay = Math.min(s.debt, Math.max(0, s.money - reserve));
    if (pay > 0) { s.debt -= pay; s.money -= pay; s.mon.exp += pay; s.mon.items['빚 갚기'] = (s.mon.items['빚 갚기'] || 0) - pay; } // v224: 메인 화면 '지난달 나간 돈'에도 잡힌다 (예전엔 재정 창에만 보였다)
  }
  s.debtM = s.debt > 3000e4 ? (s.debtM || 0) + 1 : 0;
}
function royalties(s) {
  let sum = 0;
  const by = {};
  // 내 회사 소속으로 낸 곡(c.co)은 회사가 있는 동안 자본금으로 들어간다 (v105)
  const co = trackOn(s, 'agency') ? s.tracks.agency : null;
  const toCo = {};
  for (const c of s.catalog) {
    workPay(s, c.title, c.m);
    const cj = c.job || 'solo'; if (c.co && co && ownCoFit(co, cj, (s.tracks[cj] || {}).mode === 'vt')) toCo[cj] = (toCo[cj] || 0) + c.m;
    else { sum += c.m; if (c.job) by[c.job] = (by[c.job] || 0) + c.m; if (c.cu) cmpRoy(s, c); /* v530 */ }
    c.m = Math.max(c.floor, Math.round(c.m * 0.95));
  }
  for (const j in toCo) { const f = ownCoF(s, j); coIn(co, toCo[j], '대표 음원 · 저작권 수익', f); ownPay(s, co, f, j, toCo[j], f === 'label' ? LB_CUT_MY : null); } // v488: 그 활동의 회사로 들어오고, 그 활동의 제작비를 갚는다 (레이블 밴드도 저작권료는 아직 레이블 몫을 떼지 않았다)
  if (sum > 0) { addMoney(s, sum, '저작권료·음원 수익', true); let rest = sum; for (const j in by) { jobEarnAdd(s, j, by[j]); txIn(s, by[j], '저작권료', j); rest -= by[j]; } txIn(s, rest, '저작권료'); }
}
function bodyMonth(s) {
  // 스트레스는 매달 저절로 조금 풀린다 (밝은 성격은 더 빨리)
  // 집이 좁으면 더디게, 넓으면 빨리 풀린다 (v151, life.js homeRest)
  addStress(s, -3 * pm(s, 'stressRegen') * (typeof homeRest === 'function' ? homeRest(s) : 1));
  if (s.stress >= 80) s.hiStressM = (s.hiStressM || 0) + 1;
  else { s.hiStressM = Math.max(0, (s.hiStressM || 0) - 1); s.stressWarned = false; }
  if (s.stress >= 70) s.longStress = (s.longStress || 0) + 1;
  if (s.ill && !s.ill.mil /* 군사교육은 playerev.js artTick */) { s.ill.left--; if (s.ill.left <= 0) { addLog(s, s.ill.wander ? '긴 방황이 끝났다. 다시 마음을 잡았다.' : `${s.ill.n}에서 회복했다.`); s.ill = null; } }
  jpopMonth(s); fameMonth(s);
  if (s.stress >= 85 && anyTrackActive(s)) s.rep = U.clamp(s.rep - 0.4, 0, 100);
  else s.rep = U.clamp(s.rep + (60 - s.rep) * 0.004, 0, 100);
  subsMonth(s);
  const p = partner(s);
  // 연인·배우자: 반년 안에 한 번은 데이트하면 가까워지고, 그보다 오래 안 만나면 멀어진다. 결혼하면 배우자 수입이 들어온다
  if (p) {
    const since = s.t - Math.max(p.callT != null ? p.callT : -1, p.dateT != null ? p.dateT : -1, p.callT == null && p.dateT == null ? s.t : -1); // v442: 사귀기 전 데이트보다 사귀기 시작한 달이 뒤면 그 달부터
    const ml = milOn(s, p.id); // v461: 복무 중에는 못 만나도 식지 않는다
    aff(p, ml ? 0 : (since <= 6 ? 0.4 : since <= 12 ? -0.4 : -1) - (p.trait === 'sensitive' && s.stress > 70 ? 1 : 0));
    p.contactT = s.t;
    // v259: 실제 정산 · 월급이 없는 배우자는 이달 공식 월급을 그 사람에게 적는다 (person.js p.ern). 집에는 그 사람 한 달 벌이의 절반이 들어온다 (events.js spousePay)
    if (isSpouse(p)) { if (!ernReal(s, p)) ernAdd(s, p, payForm(s, p), true); const v = spousePay(s, p); if (v > 0) addMoney(s, v, '배우자 수입'); }
  }
  txMay(s); // v503: 5월 종합소득세 (tax.js)
}
// 대학 졸업: 4년이 지나면 알려 준다
function uniMonth(s) { const u = s.edu.uni; if (u && !u.done && s.t >= u.end) { u.done = true; tcMeUni(s); guideSt(s).post = 'uni'; queueEv(s, 'uni_grad', 0, {}, true); } }
function armyMonth(s) {
  // 입대할 때 끊기는 지속 관리 (v129). 이미 복무 중이던 예전 세이브도 여기서 끊는다 (v130)
  for (const id in s.subs || {}) if (s.subs[id] && SUBS[id] && !SUBS[id].kids) delete s.subs[id];
  addMoney(s, 100e4, '군 복무 월급');
  s.army.pay = (s.army.pay || 0) + 100e4;
  s.army.left--;
  // 대학을 다니다 입대하면 휴학한다: 복무하는 동안 졸업이 그만큼 늦춰진다 (예전엔 군대에 있는 동안에도 학기가 흘러 22세쯤 졸업해 있었다)
  const u = s.edu.uni;
  if (u && !u.done && s.t < u.end) u.end++;
  if (s.edu.tc) { s.edu.tc.sk = s.t; if (s.edu.tc.g) s.edu.tc.g.end++; } // v410: 교직 과정 · 교육대학원도 휴학 (전역하는 달까지)
  s.fans.kr = Math.round(s.fans.kr * 0.993);
  addStress(s, 1);
  // 전역: 들어갈 때와 비교한 상태 창을 띄운다
  if (s.army.left <= 0) { const a = s.army; s.army = null; s.armyDone = true; milestone(s, `${age(s)}세에 군 복무를 마쳤다.`); tcArmyOut(s); /* v411: 복직 */ if (typeof coArmyOut === 'function') coArmyOut(s); queueEv(s, 'army_end', 0, { from: a.from || null, pay: a.pay || 0 }, true); } // v360: 전역할 때까지 맡긴 CEO는 계약이 끝난다
}
function flavor(s) {
  if (!U.chance(0.28) || s.army) return;
  const all = FLAVOR.map((f, i) => ({ f, i })).filter(({ f }) => { try { return f.c(s) && (!f.w || f.w(s) > 0); } catch (e) { return false; } });
  if (!all.length) return;
  // v224: 같은 말이 자꾸 되풀이되지 않게, 한번 나온 줄은 2년(줄에 cd가 있으면 그만큼) 동안 다시 고르지 않는다. 남는 줄이 없으면 가장 오래전에 나온 줄을 고른다
  const T = s.flvT = s.flvT || {}, fresh = all.filter(({ f, i }) => !(T[i] > s.t - (f.cd || 24)));
  const pk = fresh.length ? U.wpick(fresh, x => x.f.w ? x.f.w(s) : 1) : all.slice().sort((a, b) => (T[a.i] || 0) - (T[b.i] || 0))[0];
  T[pk.i] = s.t;
  const f = pk.f;
  addLog(s, f.x + fx(s, f.f || {}), 'flavor');
}
function successCheck(s) {
  if (!s.everSuccess && (s.earned >= 2000e4 || totalFans(s) >= 20000 || s.works.length >= 5 || (s.tracks.agency && (s.tracks.agency.peakF || 0) >= 20000))) {
    s.everSuccess = true;
    milestone(s, `${age(s)}세 무렵, 업계에서 이름이 알려지기 시작했다.`);
  }
  if (s.everSuccess && age(s) >= 19) s.noIncM = s.t - (s.lastEntT != null ? s.lastEntT : s.t);
}

// ───── 새 인생 ─────
function blankState() {
  return {
    v: 4, id: U.uid(), t: 0, birthYear: new Date().getFullYear(), birthMonth: U.int(0, 11),
    people: {}, me: null, family: {}, fans: { kr: 0, jp: 0, us: 0 }, tracks: {}, slots: [],
    log: [], ms: [], works: [], catalog: [], awards: [], flags: {}, cd: {}, queue: [], done: {},
    home: { mode: 'parents', type: null }, edu: { hs: null, hsBonus: null, uni: null, graduated: false }, subs: {}, equip: {},
    money: 0, debt: 0, earned: 0, jobEarn: {}, jobEarn0: 0, everSuccess: false, peak: { fans: 0, money: 0 }, yinc: {},
    mon: { inc: 0, exp: 0, ent: 0, items: {} }, lastMon: null, pending: null, ended: null, gen: 1, inbox: [], projects: [],
    apSeen: {}, careerLog: [], carOn: {}, cmast: {}, clTr: 1, tier7: true, jobCold: {}, v258: 1, v259: 1, expM: {}, v263: 1,
    guide: guideNew(), // v365: 장래희망 · 진로 가이드 (guideSt)
  };
}
function newLife() {
  const s = blankState();
  s.coNames = {}; applyCoNames(s); // v206: 처음부터 있는 회사는 늘 같은 이름 · 특징
  s.bigCon = 1; // v353 Codex 검수: 새 인생은 v227 옮기기가 필요 없다 (첫 불러오기에서 줄어 문 닫은 대형 자리의 새 특징을 지우지 않게)
  const r = U.wpick(REGIONS, x => x.w);
  s.region = r.id; s.birthRegion = r.id; s.place = U.pick(r.places); s.birthPlace = s.place;
  s.wealth = U.int(1, 10);
  const jobs = s.wealth <= 3 ? JOBS_LOW : s.wealth <= 7 ? JOBS_MID : JOBS_HIGH;
  const momAge = U.int(26, 38);
  const single = U.chance(0.1);
  const m = makePerson(s, { g: '여', age: momAge, rel: '엄마', aff: 80, job: jobPick(jobs, momAge), orient: 's' });
  s.family.mom = m.id; giveHobbies(s, m);
  if (!single) { const dadAge = momAge + U.int(-2, 5), d = makePerson(s, { g: '남', age: dadAge, rel: '아빠', aff: 80, job: jobPick(jobs.filter(j => j !== '전업주부'), dadAge), orient: 's' }); s.family.dad = d.id; giveHobbies(s, d); }
  s.family.single = single;
  s.olderSib = U.wpick([0, 1, 2], x => [45, 40, 15][x]);
  s.youngerSib = 0;
  const g = U.chance(0.5) ? '여' : '남';
  // 나는 아빠 성을 따른다 (엄마 혼자 키우면 엄마 성)
  const p = makePerson(s, { g, name: (dad(s) || m).name.slice(0, 1) + U.pick(g === '여' ? NAMES_F : NAMES_M), age: 0, rel: '나', aff: 100, job: '아기', tal: ensureGift(inheritTalents(m, dad(s), momAge)) });
  s.me = p.id;
  // 위로 형제가 있으면 사람으로 만든다 (친밀도가 있고, 돈을 빌릴 수도 있다)
  { let a = 0; for (let i = 0; i < s.olderSib; i++) { a += U.int(1, 4); makeSib(s, a); } }
  s.persona = pickPersona(p);
  s.health = U.wpick(HEALTHS, h => h.w).id;
  s.stress = 5; s.rep = 60; s.fame = 0; s.buzz = 0; s.jpop = {};
  for (const id of CAREER_IDS) s.tracks[id] = { st: 'none' };
  s.trend = U.pick(TRENDS); rollTV(s);
  s.awPremCut = true;
  s.econ = econNew(s.birthYear, s.id); econSync(s); // v257: 물가 · 금리 — 태어난 해가 기준 해 (지수 1)
  return s;
}
// 이름은 주인공 사람 객체에 있다
function myName(s) { return me(s).name; }
function myGender(s) { return me(s).g; }
function startLife(s) {
  NAME_S = s; // v228: 첫 달이 지나기 전에도 이번 인생을 기억한다
  econSync(s); // v257
  const r = REGION_BY[s.region], p = me(s);
  addLog(s, `${s.birthYear}년 ${s.birthMonth + 1}월, ${s.place}의 ${wealthWord(s.wealth)} 집에서 ${p.g === '여' ? '딸' : '아들'}로 태어났다. 이름은 ${p.name}.`, 'birth');
  const sib = s.olderSib ? `위로 ${p.g === '여' ? '언니·오빠' : '형·누나'}가 ${s.olderSib}명 있다. ` : '';
  if (s.family.single || sib) addLog(s, `${s.family.single ? '엄마 혼자 키우는 집이다. ' : ''}${sib}`.trim(), 'birth');
  milestone(s, `${s.birthYear}년, ${s.place}의 ${wealthWord(s.wealth)} 집에서 ${p.g === '여' ? '딸' : '아들'}로 태어났다.`);
  const gf = gifts(p).filter(k => k !== 'looks' && k !== 'star');
  if (gf.length) { const w = gf.map(k => TALENT_BY[k].n).join('·'); milestone(s, `타고난 재능은 ${w}${josa(w, '이').endsWith('이') && josa(w, '이') !== w ? '이었다' : '였다'}.`); }
}

// ───── 저장 ─────
// v288: 저장은 브라우저의 큰 저장소(IndexedDB — 컴퓨터 남은 공간만큼, 수백 MB 넘게)에 둔다. 예전 저장 칸(localStorage — 5MB쯤)은 큰 저장소를 못 쓰는 브라우저에서만 쓴다
//   사용자: (저장 칸이 넘치면 알리지 않고 저장이 멈춘다고 하자) "저장이 실패했다고 화면에 알리면 내 입장에선 뭘 할 수 있음? 다른 방식으로 저장할 방법 있어?" → "저장부터"
//   처음 열 때(storeInit) 저장을 읽어 SAVE_J에 둔다 (loadSave는 바로 돌려줘야 해서). 다 읽기 전에는 쓰지 않고(STORE_READY) 첫 화면 버튼도 막는다 (ui.js)
//   예전 저장 칸에 있던 저장(v287까지)은 큰 저장소로 옮기고 지운다. 다른 인생이면 지우지 않고 백업으로 넣는다
//   비상용: 탭을 닫을 때 다 못 쓴 저장은 예전 저장 칸의 따로 된 열쇠(RESCUE_KEY)에 차례 번호와 함께 남긴다. 큰 저장소의 번호(seq)보다 크면 다음에 열 때 그대로 받는다
//   백업: 나이마다 그 나이에 처음 저장한 것 — 인생 BAK_LIFE개까지(최근에 저장한 차례, 새로 태어나도 앞 인생을 되돌릴 수 있게) · 인생마다 BAK_AGE개 나이. 목록은 BAK
//     되돌리거나 예전 파일을 불러와 더 어린 나이로 가면, 같은 인생의 더 높은 나이 백업은 '버린 흐름'(st)이 된다 — 그 나이가 되면 새 저장으로 바뀌고, 넘치면 먼저 지운다
//   되돌리기 바로 전: 백업으로 되돌리거나 세이브 파일 · 코드를 불러오기 바로 전의 저장 하나 (UNDO — 하던 진행을 잃지 않게)
//   저장이 안 되면 창을 띄워 세이브 파일 · 세이브 코드로 받게 한다 (saveFailUI — ui.js)
//   CL_HOOK: 시험용 서버(dev/serve.py)가 저장을 파일로도 남기는 자리 (공개 사이트에는 없다)
// v289: 큰 저장소에 넣는 저장 · 백업 · 되돌리기 바로 전 · 비상용은 압축해서 둔다 (브라우저 gzip — 4분의 1쯤으로 준다. 못 쓰는 브라우저는 글 그대로)
//   읽을 때는 압축본과 글을 다 읽는다 (v288까지의 저장은 글이다). 메모리(SAVE_J)와 시험용 서버(CL_HOOK)에는 글 그대로 둔다
//   비상용은 탭을 닫는 순간에 압축할 수 없어서, 쓰고 있던 저장의 압축본(RESCUE_Z)을 미리 들고 있다가 글이 예전 저장 칸에 안 들어가면 그것을 남긴다
//   v288까지의 코드는 압축본을 '저장 없음'으로 읽는다. 그래서 공개 코드를 v288 이하로 되돌리지 않는다 (문제가 생기면 고쳐서 올린다)
//   v299: 예전 저장 칸에도 압축본을 넣어서 v298까지의 코드는 그 칸을 '저장 없음'으로 읽는다. 그래서 v298 이하로도 되돌리지 않는다 (켄고 검수)
//   v300: 풀에 다른 꿈을 가진 아이가 생겨서 v299까지의 코드는 그 저장의 연습생 풀이 달마다 멈춘다 (그 꿈의 나이 값이 없다). 그래서 v299 이하로도 되돌리지 않는다 (켄고 검수)
//   값은 있는데 읽지 못한 저장(압축이 깨짐 등)은 새 인생이 덮기 전에 'lost'에 따로 둔다 (storeInit)
const DB_NAME = 'celebLife', DB_ST = 'kv', BAK_LIFE = 2, BAK_AGE = 5, DB_WAIT = 5000, RESCUE_KEY = 'celebLife.save.rescue';
let DB = null, SAVE_J = null, BAK = [], UNDO = null, SAVE_Q = null, SAVE_BUSY = false, SAVE_BAD = false, SAVE_PERSIST = false, SAVE_GEN = 0, SAVE_N = 0, STORE_READY = false, STORE_OLD = false, RESCUE_N = 0, RESCUE_Z = null;
const GZ = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
// 글 → 압축본 (ArrayBuffer). 압축을 못 쓰거나 실패하면 글 그대로 돌려준다
async function gzPack(j) {
  if (!GZ || typeof j !== 'string') return j;
  try { return await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); } catch (e) { console.warn('[저장] 압축하지 못해 글 그대로 둔다', e); return j; }
}
// 저장소에서 읽은 값 → 글 (압축본이면 풀고, 글이면 그대로). 없거나 못 풀면 null
async function gzOpen(v) {
  if (v == null) return null;
  if (typeof v === 'string') return v;
  if (!GZ) return null;
  try { return await new Response(new Blob([v]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); } catch (e) { console.warn('[저장] 압축을 풀지 못했다', e); return null; }
}
// 압축본 ↔ 예전 저장 칸에 넣을 수 있는 글 (base64)
function b64Of(buf) { const u = new Uint8Array(buf); let x = ''; for (let i = 0; i < u.length; i += 0x8000) x += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(x); }
// v299: 예전 저장 칸(큰 저장소를 못 쓰는 브라우저)에도 압축본을 넣는다 — 글 그대로는 2.5MB쯤을 넘으면 넣지 못한다 (켄고 검수 — 14-2에서 본 저장이 200년에 3MB)
//   압축본은 앞에 OLD_Z를 붙인 base64 글 (저장 글은 '{'로 시작해 섞이지 않는다). 압축을 못 쓰면 글 그대로 (예전처럼)
const OLD_Z = '~gz~';
async function oldPack(j) { const z = await gzPack(j); return z === j ? j : OLD_Z + b64Of(z); }
//   읽기: 압축본이면 풀고 글이면 그대로. 못 풀면 null
async function oldOpen(v) { if (typeof v !== 'string' || !v.startsWith(OLD_Z)) return v; try { return await gzOpen(bufOf(v.slice(OLD_Z.length))); } catch (e) { return null; } }
function bufOf(b) { const x = atob(b), u = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) u[i] = x.charCodeAt(i); return u; }
function dbReq(r) { return new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
// 열기가 DB_WAIT 넘게 걸리면 못 쓰는 것으로 본다 (예전 일부 브라우저는 열기가 끝나지 않았다)
function dbOpen() {
  return new Promise((ok, no) => {
    const tm = setTimeout(() => no(new Error('timeout')), DB_WAIT);
    try {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(DB_ST);
      r.onsuccess = () => { clearTimeout(tm); ok(r.result); }; r.onerror = () => { clearTimeout(tm); no(r.error); }; r.onblocked = () => { clearTimeout(tm); no(new Error('blocked')); };
    } catch (e) { clearTimeout(tm); no(e); }
  });
}
// put: 넣을 것 {열쇠: 값} · del: 지울 열쇠들 — 한 번에 (중간에 끊기면 아무것도 바뀌지 않는다)
function dbPut(put, del) {
  return new Promise((ok, no) => {
    const tx = DB.transaction(DB_ST, 'readwrite'), st = tx.objectStore(DB_ST);
    for (const k in put) st.put(put[k], k);
    for (const k of del || []) st.delete(k);
    tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error || new Error('abort'));
  });
}
function saveOk(j) { try { const s = typeof j === 'string' && JSON.parse(j); return !!(s && s.v === 4 && s.people && s.people[s.me]); } catch (e) { return false; } }
// 백업 이름표 (인생 id · 이름 · 나이 · 그때 연월)
//   v293: 세계 번호(w)도 — 보관함 정리(arcGc)가 백업이 쓰는 세계의 묶음을 남기게
function bakTag(s) {
  if (!(s && s.id != null && s.people && s.people[s.me])) return null;
  const t = { id: String(s.id), n: s.people[s.me].name, a: age(s), y: calY(s), m: calM(s) + 1 };
  if (s.w && s.w.id) { t.w = s.w.id; t.ar = (s.w.ar || []).slice(); } // v450: 그 저장이 쓰는 보관함 묶음 (arcGc)
  return t;
}
// 백업 목록 L을 지금 저장의 이름표 b에 맞춘다. 돌려주는 것: keep 새 목록 · put 새로 남길 열쇠(없으면 null) · del 지울 열쇠들 · ch 목록이 바뀌었는지
function bakPlan(L, b) {
  let ch = false, put = null;
  // 같은 인생의 더 높은 나이는 버린 흐름
  const B = L.map(e => { if (e.id === b.id && e.a > b.a && !e.st) { ch = true; return Object.assign({}, e, { st: 1 }); } return e; });
  const i = B.findIndex(e => e.id === b.id && e.a === b.a);
  if (i < 0 || B[i].st) { if (i >= 0) B.splice(i, 1); B.unshift(Object.assign({ at: Date.now() }, b)); put = `bak:${b.id}:${b.a}`; ch = true; }
  // 지금 인생을 맨 앞으로 (인생 BAK_LIFE개는 최근에 저장한 차례)
  const C = B.filter(e => e.id === b.id).concat(B.filter(e => e.id !== b.id));
  if (C.some((e, k) => e !== L[k])) ch = true;
  const ids = []; for (const e of C) if (!ids.includes(e.id)) ids.push(e.id);
  // 인생마다 BAK_AGE개: 버린 흐름이 아닌 것부터, 나이가 높은 차례
  const rank = e => C.filter(x => x.id === e.id && ((x.st ? 1 : 0) < (e.st ? 1 : 0) || !x.st === !e.st && x.a > e.a)).length;
  const keep = C.filter(e => ids.indexOf(e.id) < BAK_LIFE && rank(e) < BAK_AGE), del = C.filter(e => !keep.includes(e)).map(e => `bak:${e.id}:${e.a}`);
  if (put && del.includes(put)) put = null;
  return { keep, put, del, ch: ch || del.length > 0 };
}
async function storeInit() {
  try {
    DB = await dbOpen();
    const st = DB.transaction(DB_ST, 'readonly').objectStore(DB_ST);
    const [j, b, u, n] = await Promise.all([dbReq(st.get('save')), dbReq(st.get('bakIdx')), dbReq(st.get('undoIdx')), dbReq(st.get('seq'))]);
    SAVE_J = await gzOpen(j); BAK = Array.isArray(b) ? b : []; UNDO = u && u.id != null ? u : null; SAVE_N = typeof n === 'number' ? n : 0;
    if (j != null && !saveOk(SAVE_J)) { console.warn('[저장] 저장을 읽지 못해 따로 둔다 (lost)'); SAVE_J = null; await dbPut({ lost: j }).catch(() => { }); }
    // 예전 저장 칸에 있던 저장 (v287까지 · 큰 저장소를 못 쓰던 때): 큰 저장소에 없거나 같은 인생인데 같거나 더 나아가 있으면 옮기고, 다른 인생이면 백업으로 넣는다
    //   v299: 압축본이면 풀어서 본다 (oldOpen — 못 풀면 지우지 않고 둔다)
    let old = null; try { old = await oldOpen(localStorage.getItem(SAVE_KEY)); } catch (e) { }
    if (old != null) {
      if (saveOk(old)) {
        const a = saveOk(SAVE_J) ? JSON.parse(SAVE_J) : null, o = JSON.parse(old);
        if (!a || a.id === o.id && o.t >= a.t) { await dbPut({ save: old }); SAVE_J = old; }
        else if (a.id !== o.id && bakTag(o)) { const P = bakPlan(BAK, bakTag(o)), put = { bakIdx: P.keep }; if (P.put) put[P.put] = old; await dbPut(put, P.del); BAK = P.keep; }
      }
      try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
    }
    // 비상용: 큰 저장소에 마지막으로 다 쓴 것보다 뒤의 저장이면 인생 · 나이를 따지지 않고 받는다 (늘 마지막으로 저장한 것이라서)
    //   v289: 글(j)이 아니면 압축본(z — base64)이다. 받은 비상용은 큰 저장소에 다 쓴 뒤에 지운다 (RESCUE_N — 다 쓰기 전에 탭을 또 닫아도 남게)
    let rs = null, rj = null; try { rs = JSON.parse(localStorage.getItem(RESCUE_KEY) || 'null'); } catch (e) { }
    if (rs && rs.n > SAVE_N) { rj = rs.j != null ? rs.j : null; if (rj == null && rs.z) { try { rj = await gzOpen(bufOf(rs.z)); } catch (e) { rj = null; } } }
    if (saveOk(rj)) { SAVE_J = rj; SAVE_N = rs.n; SAVE_Q = { j: rj, b: bakTag(JSON.parse(rj)), n: rs.n }; RESCUE_N = rs.n; if (rs.z) RESCUE_Z = { n: rs.n, z: bufOf(rs.z) }; }
    else try { localStorage.removeItem(RESCUE_KEY); } catch (e) { }
  } catch (e) {
    console.warn('[저장] 큰 저장소를 못 써서 예전 저장 칸을 쓴다', e);
    DB = null; BAK = []; UNDO = null; STORE_OLD = true;
    try { SAVE_J = await oldOpen(localStorage.getItem(SAVE_KEY)); } catch (e2) { SAVE_J = null; }
  }
  const H = window.CL_HOOK;
  if (H && H.open) { const j = H.open(saveOk(SAVE_J) ? SAVE_J : null); if (j !== SAVE_J && saveOk(j)) { SAVE_J = j; SAVE_Q = { j, b: null, quiet: true, n: ++SAVE_N }; } }
  STORE_READY = true; storeFlush();
}
// v293: 기록 보관함 (npc.js wArc — 오래된 세계 기록을 해마다 한 묶음씩). 묶음은 본 저장과 같은 거래에서 보관함 칸 'arc:세계 번호:묶음 이름'에 쓰고(dbSave),
//   다 쓴 묶음(ARC_OK)은 다음 저장 때 본 저장에서 뺀다(arcPrune). 다 쓰기 전에 탭을 닫아도 본 저장(비상용 포함)에 묶음이 그대로 있어 잃지 않는다
//   시험용 서버(CL_HOOK — 파일에는 본 저장만 남긴다)와 예전 저장 칸에서는 쓰지 않고 본 저장에 둔다 (시험용 서버가 묶음을 받는 것은 기록이 많아지는 14-2에서)
//   v294: 시험용 서버도 묶음을 파일로 받는다 (CL_HOOK.arc — dev/serve.py). 서버가 받았다고 답한 묶음만 다 쓴 것으로 본다 (브라우저 저장이 비워져도 남는 쪽이 파일이라)
//     CL_HOOK.arc가 없는 예전 서버(다시 켜기 전)는 예전처럼 본 저장에 둔다. v294부터 묶음이 한 해 100KB쯤이라 본 저장에 쌓아 두면 저장이 계속 커진다 (켄고 검수)
const ARC_OK = new Set();
// v294: 시험용 서버(CL_HOOK.arc)에서는 서버가 받았고(sv) 큰 저장소에도 들어간 묶음만 다 쓴 것으로 본다 (켄고 검수 — 한쪽만이면 세이브 파일 받기에서 묶음이 빠지거나, 잠깐 어디에도 없는 틈이 생긴다)
//   큰 저장소를 못 쓰는 브라우저(예전 저장 칸)는 예전처럼 본 저장에 둔다 (본 저장이 서버 파일에 가므로 묶음도 거기 남는다 — 따로 보내지 않는다). hk가 아니면 큰 저장소에 들어간 것만으로
const ARC_SV = new Set(), ARC_DB = new Set();
function arcDone(k, sv, hk) { (sv ? ARC_SV : ARC_DB).add(k); if (!hk || ARC_SV.has(k) && ARC_DB.has(k)) ARC_OK.add(k); }
let ARC_GC = false;
function arcKey(s, k) { return 'arc:' + s.w.id + ':' + k; }
function arcPrune(s) {
  const q = wOn(s) && s.w.aq;
  if (!q) return;
  for (const k in q) if (ARC_OK.has(arcKey(s, k))) delete q[k];
  if (!Object.keys(q).length) delete s.w.aq;
}
function arcOut(s) {
  const q = wOn(s) && s.w.aq;
  if (!q || window.CL_HOOK && !CL_HOOK.arc) return null;
  const o = {};
  for (const k in q) o[arcKey(s, k)] = q[k];
  return o;
}
// 보관함 정리 (이번에 처음 저장한 뒤 한 번): 지금 저장 · 백업 · 되돌리기 바로 전 어디에도 없는 세계의 묶음 가운데 만든 지 ARC_KEEP이 지난 것을 지운다. 못 읽은 저장(lost)이 있으면 지우지 않는다
//   백업 이름표에 세계 번호가 없는 것(v292까지)은 보관함을 쓰기 전의 저장이라 묶음을 가리키지 않는다
//   v450: 같은 세계라도 지금 저장 · 모든 백업 · 되돌리기 바로 전이 쓰지 않는 묶음 (백업으로 되돌린 뒤 버려진 해)은 30일이 지나면 치운다. 이름표에 묶음 목록 (ar)이 없는 예전 백업이 하나라도 있으면 그 세계는 건드리지 않는다. 묶음이 없어진 색인 (ari — past.js)도
//   만든 때(묶음 이름의 표 — npc.js wArc)를 보는 것은 다른 탭에서 하던 인생 · 되돌리기와 겹치는 동안 지우지 않으려고 (켄고 검수). 만든 때를 못 읽으면 남긴다
const ARC_KEEP = 30 * 864e5;
//   z: 방금 쓴 본 저장. 그사이 다른 탭이 본 저장을 바꿨으면 (글이 다르면) 이번에는 치우지 않는다 (v450 검수)
function arcSame(a, b) { if (typeof a === 'string' || typeof b === 'string' || !a || !b) return a === b; const p = new Uint8Array(a), q = new Uint8Array(b); if (p.length !== q.length) return false; for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) return false; return true; }
function arcGc(wid, ar, z) {
  return new Promise(ok => {
    const tx = DB.transaction(DB_ST, 'readwrite'), st = tx.objectStore(DB_ST), now = Date.now();
    const rs = st.get('save'), rb = st.get('bakIdx'), ru = st.get('undoIdx'), rl = st.count('lost'), rk = st.getAllKeys(IDBKeyRange.bound('arc:', 'arc:￿')), ri = st.getAllKeys(IDBKeyRange.bound('ari:', 'ari:￿'));
    ri.onsuccess = () => {
      if (rl.result || !arcSame(rs.result, z)) return;
      const use = new Map(), have = new Set(), add = (w, L) => { const o = use.get(w); if (!Array.isArray(L) || o === null) use.set(w, null); else use.set(w, new Set([...(o || []), ...L])); }; // 세계 → 쓰는 묶음 (null: 목록을 모르는 세계)
      add(wid, ar);
      for (const e of (Array.isArray(rb.result) ? rb.result : []).concat([ru.result])) if (e && e.w) add(e.w, e.ar);
      for (const k of rk.result) {
        const p = String(k).split(':'), tk = p[3] || '', at = tk.includes('.') ? parseInt(tk.split('.')[0], 36) : NaN;
        const u = use.get(p[1]);
        if ((u === undefined || u && !u.has(p.slice(2).join(':'))) && at > 0 && now - at > ARC_KEEP) st.delete(k); else have.add(String(k).slice(4));
      }
      for (const k of ri.result) if (!have.has(String(k).slice(4))) st.delete(k);
    };
    tx.oncomplete = () => ok(); tx.onerror = () => ok(); tx.onabort = () => ok();
  });
}
// 이 세계의 보관함 묶음 (세이브 파일에 함께 넣는다 — ui.js exportSave): skip(아직 본 저장에 있는 묶음 이름)은 빼고, 한 거래에서 읽는다 (켄고 검수)
//   돌려주는 것: { o 묶음 이름 → 묶음 (없으면 null), miss 읽지 못한 묶음 수 }
async function arcAll(s, skip) {
  const want = wOn(s) && Array.isArray(s.w.ar) ? s.w.ar.filter(k => !(skip && skip.has(k))) : [];
  if (!want.length) return { o: null, miss: 0 };
  if (!DB) return { o: null, miss: want.length };
  const pre = 'arc:' + s.w.id + ':', rg = IDBKeyRange.bound(pre, pre + '￿'), st = DB.transaction(DB_ST, 'readonly').objectStore(DB_ST);
  const [ks, vs] = await Promise.all([dbReq(st.getAllKeys(rg)), dbReq(st.getAll(rg))]);
  const at = {}, o = {};
  ks.forEach((k, i) => { at[String(k).slice(pre.length)] = vs[i]; });
  let miss = 0;
  await Promise.all(want.map(async k => {
    try { const j = at[k] != null ? await gzOpen(at[k]) : null; if (j) o[k] = JSON.parse(j); else miss++; } catch (e) { miss++; console.warn('[보관함] 묶음을 읽지 못했다', k, e); }
  }));
  return { o: Object.keys(o).length ? o : null, miss };
}
// 세이브 파일에 함께 온 묶음(_arc)은 '아직 다 쓰지 못한 묶음'으로 넣는다 (다음 저장 때 이 기기의 보관함에 쓴다)
function arcIn(s) {
  if (!s || !s._arc) return;
  if (s.w && s.w.P) s.w.aq = Object.assign({}, s._arc, s.w.aq || {});
  delete s._arc;
}
function save(s) {
  if (!s || window.CL_HOOK && CL_HOOK.block && CL_HOOK.block()) return;
  arcPrune(s);
  let j; try { j = JSON.stringify(s); } catch (e) { saveFail(e); return; }
  SAVE_J = j; SAVE_Q = { j, b: bakTag(s), n: ++SAVE_N, a: arcOut(s), w: wOn(s) ? s.w.id : null, r: wOn(s) ? (s.w.ar || []).slice() : null }; storeFlush();
}
// 쓰기는 하나씩 차례로 (쓰는 동안 또 저장하면 마지막 것만 이어서 쓴다). 다 읽기 전(storeInit)에는 기다린다
//   시험용 서버에는 쓰기 전에 보낸다 (브라우저 저장이 실패해도 파일에는 남게). 새 인생으로 지운 뒤(SAVE_GEN이 바뀜)에는 다시 쓰지 않는다
async function storeFlush() {
  if (!STORE_READY || SAVE_BUSY || !SAVE_Q) return;
  const q = SAVE_Q, g = SAVE_GEN; SAVE_Q = null; SAVE_BUSY = true;
  if (!q.quiet && window.CL_HOOK && CL_HOOK.put) CL_HOOK.put(q.j);
  // v294: 시험용 서버는 보관함 묶음도 파일로 받는다 — 서버가 받았고 큰 저장소에도 들어간 묶음만 다 쓴 것으로 (arcDone). 큰 저장소에도 넣는다 (세이브 파일 받기가 거기서 묶음을 읽는다)
  const hk = !!(window.CL_HOOK && CL_HOOK.arc);
  if (hk && DB && q.a && !q.quiet) CL_HOOK.arc(q.a, ks => { for (const k of ks) if (q.a[k]) arcDone(k, true, true); });
  try {
    if (DB) {
      // v289: 압축해서 쓴다 (압축본은 비상용으로도 들고 있는다). 압축하는 사이에 새 인생으로 지웠으면 쓰지 않는다 (지운 뒤에 앞 인생이 다시 써지지 않게)
      const z = await gzPack(q.j);
      if (g !== SAVE_GEN) return;
      if (z !== q.j) RESCUE_Z = { n: q.n, z };
      // v293: 보관함 묶음도 압축해서 같은 거래에 넣는다
      let A = null;
      if (q.a) { A = {}; for (const k in q.a) { A[k] = await gzPack(JSON.stringify(q.a[k])); try { A['ari:' + k.slice(4)] = await gzPack(pastIx(q.a[k])); } catch (e) { console.warn('[지난 기록] 색인을 만들지 못했다', k, e); } /* 색인은 나중에 다시 만든다 — 저장은 그대로 */ } if (g !== SAVE_GEN) return; } // v450: 이름 색인도 (past.js)
      // 백업 · 보관함까지 넣다가 자리가 모자라면 저장만이라도 한다 (묶음은 본 저장에 그대로 있다)
      try { BAK = await dbSave(z, q.b, q.n, A); if (A) for (const k in q.a) arcDone(k, false, hk); } catch (e) { if (!q.b && !A || g !== SAVE_GEN) throw e; await dbPut({ save: z, seq: q.n }); }
      if (!ARC_GC && q.w) { ARC_GC = true; arcGc(q.w, q.r, z); }
      if (RESCUE_N && q.n >= RESCUE_N) { RESCUE_N = 0; try { localStorage.removeItem(RESCUE_KEY); } catch (e) { } }
      if (!SAVE_PERSIST) { SAVE_PERSIST = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { } }
    } else {
      // v299: 예전 저장 칸에도 압축본 (oldPack). 압축하는 사이에 새 인생으로 지웠으면 쓰지 않는다
      const v = await oldPack(q.j);
      if (g !== SAVE_GEN) return;
      localStorage.setItem(SAVE_KEY, v);
    }
    SAVE_BAD = false;
  } catch (e) { if (g === SAVE_GEN) saveFail(e); }
  finally { SAVE_BUSY = false; storeFlush(); }
}
// 저장과 백업을 한 번에 (백업 목록은 같은 거래 안에서 읽어 맞춘다 — 탭이 둘이어도 어긋나지 않게). 돌려주는 것: 새 백업 목록
//   v293: A 보관함 묶음 {열쇠: 압축본}도 같은 거래에
function dbSave(j, b, n, A) {
  return new Promise((ok, no) => {
    const tx = DB.transaction(DB_ST, 'readwrite'), st = tx.objectStore(DB_ST);
    let keep = null;
    st.put(j, 'save'); st.put(n || 0, 'seq');
    for (const k in A || {}) st.put(A[k], k);
    if (b) {
      const r = st.get('bakIdx');
      r.onsuccess = () => {
        const P = bakPlan(Array.isArray(r.result) ? r.result : [], b); keep = P.keep;
        if (P.put) st.put(j, P.put);
        for (const k of P.del) st.delete(k);
        if (P.ch) st.put(P.keep, 'bakIdx');
      };
    }
    tx.oncomplete = () => ok(keep || BAK); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error || new Error('abort'));
  });
}
// 탭을 닫거나 가릴 때 아직 다 못 쓴 저장이 있으면 예전 저장 칸에 비상용으로 남긴다 (다음에 열 때 storeInit이 받는다). 예전 저장 칸(5MB쯤)에 들어가는 크기일 때만 된다
//   v289: 마지막 저장의 글이 안 들어가면 미리 들고 있던 압축본(쓰고 있던 저장 — 마지막 것보다 한 번 앞설 수 있다)을 남긴다
function storeRescue() {
  // v299: 예전 저장 칸 모드는 쓰기가 비동기(압축)라, 밀려 있으면 마지막 저장을 글 그대로 넣어 본다 (안 들어가면 앞 저장이 그대로 남는다 — 켄고 검수)
  if (!DB && STORE_OLD && (SAVE_BUSY || SAVE_Q) && SAVE_J) { try { localStorage.setItem(SAVE_KEY, SAVE_J); } catch (e) { } return; }
  if (!(DB && (SAVE_BUSY || SAVE_Q) && SAVE_J)) return;
  try { localStorage.setItem(RESCUE_KEY, JSON.stringify({ n: SAVE_N, j: SAVE_J })); RESCUE_N = SAVE_N; return; } catch (e) { }
  if (RESCUE_Z && RESCUE_Z.n > RESCUE_N) { try { localStorage.setItem(RESCUE_KEY, JSON.stringify({ n: RESCUE_Z.n, z: b64Of(RESCUE_Z.z) })); RESCUE_N = RESCUE_Z.n; } catch (e) { } }
}
//   v499: 본 저장은 12MB쯤이라 글 그대로는 비상용 칸에 들어가지 않고, 압축이 끝나기 전 (1초 안쪽)에 닫으면 마지막 달을 잃었다. 그동안 창을 닫으려 하면 브라우저가 '나가시겠습니까'를 묻는다 (머무르면 그사이 다 쓴다)
function storeLeave() { return !!((DB || STORE_OLD) && (SAVE_BUSY || SAVE_Q) && SAVE_J && SAVE_J.length > 2.4e6); }
if (typeof window !== 'undefined') { window.addEventListener('beforeunload', e => { if (!storeLeave()) return; storeRescue(); e.preventDefault(); e.returnValue = ''; }); window.addEventListener('pagehide', storeRescue); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') storeRescue(); }); }
// 저장이 안 되면 한 번 알린다 (다시 저장되면 그다음 실패 때 또 알린다)
function saveFail(e) {
  console.warn('[저장] 저장하지 못했다', e);
  if (SAVE_BAD) return;
  SAVE_BAD = true;
  if (typeof saveFailUI === 'function') saveFailUI();
}
// 백업 하나를 읽는다 (id '__undo'는 되돌리기 바로 전). 없거나 깨졌으면 null
async function bakLoad(id, a) {
  if (!DB) return null;
  const j = await gzOpen(await dbReq(DB.transaction(DB_ST, 'readonly').objectStore(DB_ST).get(id === '__undo' ? 'undo' : `bak:${id}:${a}`)));
  return saveOk(j) ? j : null;
}
// 지금 저장을 '되돌리기 바로 전'으로 남긴다 (백업으로 되돌리기 · 세이브 파일 · 코드 불러오기 바로 전). 지금 저장을 곧바로 읽어 두므로 뒤이어 저장해도 된다
//   돌려주는 것: 남겼거나 남길 것이 없으면 true, 남기지 못했으면 false (그러면 덮지 않는다 — ui.js)
function keepUndo() {
  const j = SAVE_J, u = saveOk(j) ? bakTag(JSON.parse(j)) : null;
  if (!DB || !u) return Promise.resolve(true);
  return gzPack(j).then(z => dbPut({ undo: z, undoIdx: u })).then(() => { UNDO = u; return true; }).catch(e => { console.warn('[저장] 되돌리기 바로 전을 남기지 못했다', e); return false; });
}
function loadSave() {
  try { const j = SAVE_J; if (!j) return null; const s = JSON.parse(j); return s && s.v === 4 ? migrate(s) : null; } catch (e) { return null; }
}
// v144: 영상 플랫폼 이름을 지어낸 '라이브온'로, 직업 이름을 '스트리머'로 바꿨다. 예전 세이브에 남은 글 · 직업 이름 · 돈 항목 이름도 한 번에 바꾼다 (값과 열쇠 모두)
function pfRename(o) {
  const A = '유튜브', B = '유튜버', H = '유튜';
  const fix = x => x.split(A).join('라이브온').split(B).join('스트리머');
  const walk = v => {
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) { const x = v[i]; if (typeof x === 'string') { if (x.includes(H)) v[i] = fix(x); } else if (x && typeof x === 'object') walk(x); } return; }
    for (const k of Object.keys(v)) {
      const x = v[k];
      if (typeof x === 'string') { if (x.includes(H)) v[k] = fix(x); } else if (x && typeof x === 'object') walk(x);
      if (k.includes(H)) { v[fix(k)] = v[k]; delete v[k]; }
    }
  };
  if (o && typeof o === 'object') walk(o);
  return o;
}
function migrate(s) {
  delete s.contactH; delete s.contactN; delete s.pplSeenT; // v442: '연락하기'가 없어졌다 (rel.js)
  if (typeof wcoSgOff === 'function') wcoSgOff(s); // v395: 없어진 섭외 매니저 자리 · 명단 (worldco.js — 업계 명단을 읽는 코드보다 먼저)
  if (!Array.isArray(s.chart)) s.chart = []; // v271: 주별 음원 차트에 올라 있는 곡 (music.js chartMonth) — 예전 저장의 곡은 모두 끝난 곡으로 친다
  twinFix(s); // v248: 피아노 · 키보드는 같이 배운다 — 하나만 가진 사람(예전 저장)에게 다른 쪽을 채운다
  // v230: 같은 회사와 재계약해 활동 개월이 0으로 돌아갔던 솔로 가수 (예전 저장) — 그 전 활동(4년 넘음)을 돌려줘서 신곡 회의에서 다시 의견을 낼 수 있게
  for (const k of ['solo', 'band']) { const t = s.tracks && s.tracks[k]; if (t && t.st === 'indie' && t.exAg == null && t.hist && t.hist.length && typeof AG !== 'undefined') { const n = String(t.hist[t.hist.length - 1]).replace(/ \([^)]*\)$/, ''), a = Object.values(AG).find(x => x && x.n === n); if (a) t.exAg = a.id; } } // v233: 직전 소속사
  { const t = s.tracks && s.tracks.solo; if (t && t.st === 'signed' && t.sayM == null) t.sayM = (s.log || []).some(l => l.e === 'solo_contract' && l.t >= s.t - (t.months || 0) - 1 && /재계약했다/.test(l.x || '')) ? 48 : 0; }
  NAME_S = s; // v228: 저장을 불러온 직후(첫 달이 지나기 전)에도 제목이 겹치는지 · 계절에 맞는지 볼 수 있게 (예전엔 한 달이 지나야 기억했다)
  // v283: 예전 저장의 업계 가수 — 불러올 때 한꺼번에 팬 수(n.fans)를 이어받고(인기가 새 눈금으로 바뀌는 때가 가수마다 달라 첫 달에 섞이지 않게 — npc.js npcFans), 크게 늘린 인원을 채운다 (npcFill3)
  //   저장된 달은 업계 인물의 그달이 이미 끝난 달이다 (tick — 달을 올린 뒤 npcMonth). mt를 적어 두어야 그달 음악방송 판을 만들 때 npcPre가 끝난 달의 컴백을 다시 굴리지 않는다
  //   여기서 오류가 나도 저장을 잃지 않게 따로 감싼다 (못 채웠으면 다음 달 npcMonth가 채운다)
  if (s.npc && Array.isArray(s.npc.L) && typeof npcFill3 === 'function') {
    try {
      if (s.npc.mt == null) s.npc.mt = s.t;
      for (const n of s.npc.L) if (npcMus(n)) npcFans(n);
      npcFill3(s);
    } catch (e) { s.npc.c4 = 0; console.warn('업계 인물 채우기를 다음 달로 미룬다', e); }
  }
  // v257: 물가 · 금리 — 예전 세이브는 불러온 해를 기준 해(지수 1)로 삼는다. 금액이 갑자기 달라지지 않고, 그 전 해의 기록도 그대로 보인다
  //   이미 남아 있는 정산서 · 곡 카드에는 지수 1을 적어 둔다 (앞으로 물가가 올라도 그때 금액 그대로 보이게)
  if (!s.econ) { const seen = new WeakSet(), walk = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (Array.isArray(o)) { for (const x of o) walk(x); return; } if (o.px == null && ((Array.isArray(o.rows) && 'note' in o) || (Array.isArray(o.lines) && 'peak' in o && 'pay' in o))) o.px = 1; for (const k in o) walk(o[k]); }; for (const k of ['works', 'bills', 'tracks', 'queue', 'pending', 'inbox', 'projects']) walk(s[k]); }
  { const e = econOf(s); for (const k of ['Py', 'piY', 'rY', 'stY']) e[k] = e[k] || {}; if (!(e.P > 0)) e.P = 1; if (!Array.isArray(e.st)) e.st = []; if (e.inv !== 'stock') e.inv = 'dep'; econSync(s); }
  // v153: 컴백 회의 · 타이틀곡 고르기 창이 기획 창으로 바뀌었다 (줄 서 있던 것 · 떠 있던 것을 옮긴다)
  for (const q of (s.queue || []).concat(s.pending ? [s.pending] : [])) if (q.id === 'co_cb' || q.id === 'co_song') { q.id = 'co_plan'; q.d = { gid: q.d && q.d.gid, debut: !!(q.d && q.d.debut) }; }
  if (!s.pfRen) { pfRename(s); s.pfRen = 1; }
  cuMig(s); // v404 (curri.js)
  rvMig(s); // v400: 직원 점수를 프리랜서 평판과 떼고 계약 기간을 없앤다 (review.js)
  { const t = s.tracks && s.tracks.marketer; if (t && t.tier === 4 && t.lead == null) { t.tier = 3; t.lead = t.st === 'active'; t.everLead = true; } } // v392: 마케팅 팀장이 등급에서 직급으로 (lead.js)
  // v151: 지명을 실제 이름으로 (수원 → 수원시 장안구)
  if (typeof PLACE_OLD !== 'undefined') { if (PLACE_OLD[s.place]) s.place = PLACE_OLD[s.place]; if (PLACE_OLD[s.birthPlace]) s.birthPlace = PLACE_OLD[s.birthPlace]; if (!s.birthPlace && s.birthRegion === s.region) s.birthPlace = s.place; }
  // v149: 직업별 팬. 예전 세이브는 지금 팬을 직업마다 번 돈의 비율로 나눠서 시작한다 (번 돈 기록이 없으면 모두 '그 밖')
  if (!s.jf && s.fans && s.tracks) { s.jf = {}; const T = totalFans(s), E = s.jobEarn || {}, ks = Object.keys(E).filter(k => E[k] > 0 && s.tracks[k]); const sum = ks.reduce((a, k) => a + E[k], 0); if (T > 0 && sum > 0) for (const k of ks) s.jf[k] = T * E[k] / sum; jfSync(s); }
  // 피드백 22: 예전 '영화감독(내 영화 만들기)'을 없앴다. 하던 사람은 영화감독(예전 연출감독) 일로 옮기고, 하던 기획은 접는다
  { const fm = s.tracks.filmmaker;
    if (fm && fm.st !== 'none' && fm.st !== 'ended') {
      const d = s.tracks.director, on = d && d.st !== 'none' && d.st !== 'ended';
      if (on) { d.tier = Math.max(d.tier || 0, fm.tier || 0); d.works = (d.works || 0) + (fm.works || 0); d.rep = Math.max(d.rep || 0, fm.rep || 0); d.pro = true; }
      else s.tracks.director = { st: 'active', mode: 'indie', tier: Math.max(fm.tier || 0, (d && d.tier) || 0), works: (fm.works || 0) + ((d && d.works) || 0), rep: Math.max(fm.rep || 0, (d && d.rep) || 0), hist: (d && d.hist) || [], proj: null, adM: 0, months: 0, co: '', sal: 0, pro: true };
      const pj = fm.pj; fm.st = 'ended'; fm.endNote = '영화감독 (연출감독 일로 옮김)'; fm.pj = null;
      (s.careerLog = s.careerLog || []);
      addLog(s, `'영화감독(내 영화 만들기)' 일이 없어져서 프리랜서 연출감독 일로 옮겼다.${pj && pj.title ? ` 준비하던 「${pj.title}」 기획은 접었다.` : ''}`, 'career');
    }
    for (const sl of s.slots || []) if (sl.act === 'c_filmmaker') { sl.act = trackOn(s, 'director') ? 'c_director' : 'rest'; if (sl.lock) sl.lock = null; }
    if (s.jobDo && s.jobDo.filmmaker) { if (!s.jobDo.director) s.jobDo.director = 'main'; delete s.jobDo.filmmaker; }
    s.queue = (s.queue || []).filter(q => !/^fm_/.test(q.id));
    if (s.pending && /^fm_/.test(s.pending.id)) s.pending = null;
    if (s.jobEarn && s.jobEarn.filmmaker) { s.jobEarn.director = (s.jobEarn.director || 0) + s.jobEarn.filmmaker; delete s.jobEarn.filmmaker; }
  }
  // 피드백 26: 인간관계 트리 뷰. 예전 동료는 만난 곳 글자로 어느 직업이었는지 짐작해 둔다
  for (const id in s.people) { const n = s.people[id]; if (!n.metJob && typeof pplTop === 'function' && pplTop(n) === 'work') n.metJob = metJobGuess(s, n); }
  // 피드백 27: 동료는 그때 내 소속으로 묶는다. 예전 동료는 만난 곳 글자로 알 수 있을 때만 채운다
  for (const id in s.people) { const n = s.people[id]; if (!n.metOrg && typeof pplTop === 'function' && pplTop(n) === 'work') { const o = orgGuess(s, n, n.metJob); if (o) n.metOrg = o; } }
  // 피드백 25: 수상 프리미엄을 60%로 줄였다. 이미 쌓인 것도 한 번만 같은 비율로
  if (!s.awPremCut) { for (const j in (s.awPrem || {})) s.awPrem[j] = Math.round(s.awPrem[j] * 0.6 * 1000) / 1000; s.awPremCut = true; }
  // 피드백 25: MCN 편집팀 사람들 (예전 세이브에서 이미 MCN에 있으면 담당 편집자·팀 동료를 만난 것으로)
  if (typeof mcnMeetOld === 'function') mcnMeetOld(s);
  coMigrateKeys(s);
  if (typeof lbSigFix === 'function') lbSigFix(s); // v270: 레이블 음악가의 나이에 안 맞는 대표 컨셉 (label.js)
  // v83: 강사 회사를 학원 · 인강 9곳으로 합쳤다. 없어진 회사에 있던 강사는 같은 종류에서 크기가 가장 가까운 곳으로
  if (typeof tuMigrate === 'function') tuMigrate(s);
  // 피드백 24: 업계 감독의 직업 이름 '영화감독' → '연출감독'
  for (const id in s.people) if (s.people[id].job === '영화감독') s.people[id].job = '연출감독';
  // 피드백 24: 연예대상 프리미엄(varPrem)을 모든 시상식 공통 수상 프리미엄(awPrem)으로
  if (s.varPrem) { s.awPrem = Object.assign({}, s.awPrem, { variety: ((s.awPrem || {}).variety || 0) + s.varPrem }); s.awN = Object.assign({}, s.awN, { variety: s.varAwN || 1 }); }
  delete s.varPrem; delete s.varAwN;
  if (s.trendTV) ytTrendCheck(s, false);
  delete s.fameMin; // v213: 물려받은 인지도 바닥은 없앴다
  // v215: 이미 임신 중인 세이브는 태교를 고르는 창부터 · v216: 배우자가 임신했으면 배우자가 정한다
  if (s.preg && !s.preg.tae) { if (!pregMe(s)) { if (typeof taeSpouse === 'function') taeSpouse(s); } else if (typeof hasQ === 'function' && !hasQ(s, 'taegyo')) queueEv(s, 'taegyo', 0, {}, true); }
  if (s.queue) s.queue = s.queue.filter(q => q.id !== 'taegyo' || pregMe(s));
  if (s.pending && s.pending.id === 'taegyo' && !pregMe(s)) s.pending = null;
  // v216: 대표의 할 일(운영 · 가르치기 · 영업 중 하나)이 자동 활동 + 선택 활동으로. 고르던 가르치기 · 영업은 선택 활동으로 옮긴다
  if (s.jobDo && s.jobDo.agency) { const k = s.jobDo.agency, ta = s.tracks && s.tracks.agency; if (ta && (k === 'teach' || k === 'sales') && !(ta.ways || []).length) ta.ways = [k]; delete s.jobDo.agency; }
  // v212: 이미 자녀로 이어받은 세이브 — 부모에게서 넘어온 지인 정리 (부모님 지인은 셋까지, 나보다 열두 살 넘게 많은 '후배'는 부모의 후배였으니 모르는 사이로)
  if ((s.gen || 1) > 1 && !s.pkFix) {
    s.pkFix = 1; const my = me(s);
    Object.values(s.people).filter(p => p.rel === '부모님 지인').sort((a, b) => (b.aff || 0) - (a.aff || 0)).slice(3).forEach(p => { p.rel = '업계'; p.hidden = !p.ind; });
    for (const p of Object.values(s.people)) if (p.rel === '후배' && my && p.by < my.by) { p.rel = '업계'; p.hidden = !p.ind; }
  }
  // 피드백 23: 하나뿐이던 '인기'를 직업별 인기로 나눴다. 하던(했던) 직업은 예전 인기 값에서 시작하고, 인지도는 팬 수로 다시 셈한다
  if (s.fame == null) {
    const old = typeof s.pop === 'number' ? s.pop : 50;
    s.jpop = {}; for (const id of POP_JOBS) { const t = s.tracks[id]; if (t && t.st && t.st !== 'none') s.jpop[id] = old; }
    s.buzz = 0; s.fame = fameBase(s); delete s.pop;
  }
  // 피드백 23: 소속 감독(월급)을 전속 계약(계약금 + 작품마다 연출료)으로 바꿨다. 예전 소속 감독은 남은 계약을 연출료 절반으로 이어 간다
  { const dt = s.tracks.director;
    if (dt && dt.mode === 'staff') { dt.mode = 'excl'; dt.feeR = 0.5; dt.cMonths = 36; dt.bonus = 0; dt.sal = 0; }
    s.queue = (s.queue || []).filter(q => q.id !== 'dir_staff_end');
    if (s.pending && s.pending.id === 'dir_staff_end') s.pending = null;
  }
  // 직업별 번 돈(피드백 20): 예전 세이브는 지금까지 번 돈을 '예전에 번 돈'으로 두고 이제부터 나눠 적는다
  if (!s.jobEarn) { s.jobEarn = {}; s.jobEarn0 = s.earned || 0; }
  // 성적 지향은 모두 이성애 (예전 세이브도)
  for (const id in s.people) s.people[id].orient = 's';
  for (const id in s.people) homemakerFix(s, s.people[id]);
  for (const id of CAREER_IDS) if (!s.tracks[id]) s.tracks[id] = { st: 'none' };
  // 예전 세이브: 스트리머 직업의 회사 소속 버튜버 → 버츄얼 아이돌 (6-2단계)
  if (typeof viMigrate === 'function') viMigrate(s);
  s.subs = s.subs || {}; s.equip = s.equip || {}; s.yinc = s.yinc || {}; s.inbox = s.inbox || []; s.projects = s.projects || [];
  // v237: 메시지함을 없앴다. 줄 서 있던 · 떠 있던 '답장 기한' 창은 제안 창으로 옮긴다. 메시지함에 남아 있던 제안은 다음 달에 차례로 제안 창으로 뜬다 (inbox.js inboxMonth)
  for (const q of (s.queue || []).concat(s.pending ? [s.pending] : [])) if (q.id === 'inbox_due') q.id = 'offer';
  s.jobCold = s.jobCold || {};
  s.cmast = s.cmast || {};
  // v258: 한 번만 하는 옮기기 (s.v258)
  if (!s.v258) {
    s.v258 = 1;
    // 페스티벌: 이미 와 있는 올해 섭외(예전 방식 — 한 곳)에, 다른 페스티벌들이 새 규칙으로 부를지를 더한다 (music.js)
    if (typeof bandFestMig === 'function') bandFestMig(s);
    // 공연장: 체육관과 돔 사이에 두 단계가 생겨 돔의 번호가 바뀌었다 (idolev.js SOLO_VENUE)
    if (typeof venueMig === 'function') venueMig(s);
  }
  // v259: 한 번만 — 지난 12달 내 정산 기록에서 지금 밴드 · 그룹 멤버들의 번 돈을 채운다 (person.js ernMig). 숨은 마음(포부 · 충성)은 처음 물을 때 id로 채워진다 (drvOf)
  if (!s.v259) { s.v259 = 1; if (typeof ernMig === 'function') ernMig(s); }
  // v260: 한 번만 — 가까운 사람과 이름이 같은 업계 인물에게 새 이름 (person.js nameClashFix)
  if (!s.v260) { s.v260 = 1; if (typeof nameClashFix === 'function') nameClashFix(s); }
  // 같은 직업 활동은 한 칸만 (0단계): 예전 세이브에 두 칸 이상 들어 있으면 하나만 남긴다
  if (s.slots) dedupeJobSlots(s);
  if (!s.trendTV) rollTV(s);
  // 예전 세이브: 5단계 등급(0~4)을 7단계의 같은 자리로 옮긴다 (예: 예전 '주연 배우' → 지금 '주연 배우')
  if (!s.tier7) {
    s.tier7 = true;
    const M = { actor: [0, 2, 3, 4, 6], variety: [0, 1, 3, 4, 6], model: [0, 1, 3, 4, 6], director: [0, 2, 3, 5, 6], writer: [0, 1, 3, 5, 6] };
    for (const id in M) { const t = s.tracks[id]; if (t && t.tier != null && t.tier >= 0 && t.tier <= 4) t.tier = M[id][t.tier]; }
  }
  // 예전 세이브: 성인이 된 뒤 출연작 수(신인상 기준)가 없으면, 지금 성인이면 출연작 전부를 성인 작품으로 본다
  { const t = s.tracks.actor; if (t && t.works && t.adultWorks == null) t.adultWorks = age(s) >= 19 ? t.works : 0; }
  // 소속을 옮길 때 성인 출연작 수가 지워지던 문제(35세에 신인상): 작품 기록에서 다시 센다
  { const t = s.tracks.actor; if (t && t.works && typeof adultActWorks === 'function') t.adultWorks = Math.max(t.adultWorks || 0, adultActWorks(s)); }
  // 예전 세이브: 신인감독상은 첫 큰 연출작(드라마·OTT·영화)이 나온 뒤 1년만. 작품 기록에서 그때를 찾는다
  { const t = s.tracks.director; if (t && t.works && t.debutT == null) { const w = (s.works || []).find(x => /^(드라마|OTT 시리즈|영화) 연출$/.test(x.type)); if (w) t.debutT = w.a * 12; } }
  // 예전 세이브: 가수 신인상은 처음 데뷔한 해에만. 이미 데뷔했으면 그해를 찾아 둔다 (아이돌은 데뷔 뒤 개월 수로, 솔로·밴드는 첫 싱글 기록으로)
  if (!s.flags.musicDebutY) { const ti = s.tracks.idol, so = s.tracks.solo, b = s.tracks.band, w = (s.works || []).find(x => x.type === '싱글' || x.type === '밴드 싱글'); let y = null; if (ti && ti.g && ti.months != null) y = s.birthYear + Math.floor((s.birthMonth + s.t - ti.months) / 12); if (w && (y == null || w.y < y)) y = w.y; if (y == null && ((so && so.rel) || (b && b.rel))) y = calY(s) - 1; if (y != null) s.flags.musicDebutY = y; }
  // 예전 세이브 (v92): 센스 → 유머 감각 · 통찰력 (각각 센스 ±8), 끈기는 새로 굴린다 (평균 45). 성격 조건 맞추기보다 먼저 한다
  for (const p of Object.values(s.people)) {
    const t = p.tal;
    if (!t) continue;
    const r = v => Math.round(U.clamp(v, 3, 97));
    if (t.sense != null) { if (t.humor == null) t.humor = r(t.sense + U.normal(0, 8)); if (t.insight == null) t.insight = r(t.sense + U.normal(0, 8)); delete t.sense; }
    if (t.grit == null) t.grit = r(U.normal(45, 16));
  }
  // 예전 세이브: 성격과 맞지 않는 재능은 성격에 맞게 올린다 (예민함인데 창의력이 낮았던 경우 등)
  { const P = PERSONA_BY[s.persona], mp = s.people[s.me]; if (P && P.need && mp) for (const [k, v] of Object.entries(P.need)) if ((mp.tal[k] || 0) < v) mp.tal[k] = v; }
  // 예전 세이브: 특기마다 따로 있던 지도 실력(○○ 트레이닝)은 '교육' 특기 하나로 합친다 (가장 높던 레벨로)
  for (const p of Object.values(s.people)) {
    let top = 0;
    for (const k in p.sk) { const x = p.sk[k]; if (x && x.tr) { top = Math.max(top, x.tr.lv || 0); delete x.tr; } }
    if (top >= 1 && !has(p, 'edu')) { learnSkill(s, p, 'edu', Math.round(top)); p.sk.edu.best = p.sk.edu.lv; }
  }
  // 예전 세이브: 경력 기록을 지금까지 남은 기록에서 만든다 (날짜를 모르는 건 '예전 기록'으로)
  if (!s.careerLog) {
    s.careerLog = [];
    for (const id of CAREER_IDS) {
      const t = s.tracks[id], C = CAREERS[id];
      if (!C || !t) continue;
      const notes = (t.hist || []).slice();
      if (t.st === 'ended' && t.endNote && !notes.includes(t.endNote)) notes.push(t.endNote);
      for (const n of notes) s.careerLog.push({ id, ic: C.ic, n, from: null, to: null, end: '' });
    }
  }
  if (!s.carOn) { s.carOn = {}; for (const id of CAREER_IDS) if (CAREERS[id] && trackOn(s, id)) s.carOn[id] = { n: careerSeg(s, id), from: Math.max(0, s.t - (s.tracks[id].months || 0)) }; }
  // 예전 세이브: 경력에 빠진 연습생 시절을 '걸어온 길'에서 찾아 넣는다 (N세에 OO 연습생이 되었다 ~ 데뷔했다)
  if (!s.clTr) {
    s.clTr = 1;
    if (!s.careerLog.some(c => /연습생/.test(c.n) && c.from != null)) {
      const add = []; let open = null;
      for (const m of s.ms) {
        const x = msText(m), a = x.match(/^(\d+)세에 (.+?) (밴드 )?연습생이 되었다/);
        if (a) { if (open) { open.to = +a[1] * 12; add.push(open); } open = { id: 'idol', ic: '💫', n: `${a[2]} ${a[3] ? '밴드 ' : ''}연습생`, from: +a[1] * 12, to: null, end: '' }; continue; }
        if (open && /데뷔했다/.test(x)) { open.to = m.a * 12; open.end = '데뷔'; add.push(open); open = null; }
      }
      if (open && s.tracks.idol.st !== 'trainee') add.push(open);
      // 날짜 없이 남아 있던 같은 회사 연습생 줄은 날짜 있는 줄로 바꾼다
      for (const c of add) { const i = s.careerLog.findIndex(x => x.from == null && x.n.startsWith(c.n)); if (i >= 0) { const r = s.careerLog[i].n.match(/\(([^()]*)\)\s*$/); if (r && !c.end) c.end = r[1]; s.careerLog.splice(i, 1); } }
      if (add.length) s.careerLog = s.careerLog.filter(c => c.from == null).concat(s.careerLog.filter(c => c.from != null).concat(add).sort((a, b) => a.from - b.from));
    }
  }
  // v263: 한 번만 — 분야별 경력 달 수(s.expM, 회사를 차릴 때 본다)를 위에서 갖춘 경력 기록으로 어림해 채운다 (company.js coExpMig). 여기서 오류가 나도 저장은 그대로 불러온다
  if (!s.v263) { s.v263 = 1; if (!s.expM) { s.expM = {}; if (typeof coExpMig === 'function') { try { s.expM = coExpMig(s); } catch (e) { console.error('경력 달 수 어림 오류', e); } } } }
  if (!s.apSeen) applySeenInit(s);
  // 예전 세이브: 집 전체로 정하던 자녀 교육비 단계를 지금 교육받을 나이의 아이마다 똑같이 나눠 준다
  if (s.subs.kidedu != null) {
    const lvOld = s.subs.kidedu === true ? 2 : (+s.subs.kidedu || 0);
    delete s.subs.kidedu;
    s.kidEdu = s.kidEdu || {};
    if (lvOld) for (const k of kidsInEdu(s)) s.kidEdu[k.id] = lvOld;
  }
  // 예전 세이브: '연기대상 대상' → '연기대상' (연예대상도 같다)
  for (const a of s.awards) a.n = a.n.replace(/^(연기대상|연예대상) 대상$/, '$1');
  for (const m of s.ms) if (typeof m.x === 'string') m.x = m.x.replace(/(연기대상|연예대상) 대상을/, '$1을');
  // 예전 세이브: 혼자 시작하는 일도 알리게 됐다. 지금 이미 할 수 있는 것은 알린 것으로 친다
  if (s.apSeen && !s.flags.apNotify2 && typeof AP_NOTIFY !== 'undefined') { for (const a of jobApplies(s)) if (AP_NOTIFY.has(a.id) && applyOKNow(s, a)) s.apSeen[a.id] = 1; s.flags.apNotify2 = true; }
  // 예전 세이브: 체력을 없앴다. 체력만 올리던 '운동·자기관리' 칸은 '푹 쉬기'로, '식단 관리'는 그만둔다
  delete s.hp; delete s.hpMax;
  if (s.subs) delete s.subs.diet;
  for (const sl of s.slots || []) if (sl.act === 'care') sl.act = 'rest';
  // 예전 세이브: 심리 상담 정기권(켜기·끄기) → 1단계
  if (s.subs.counsel === true) s.subs.counsel = 1;
  // 예전 세이브: 멘탈은 스트레스로 합쳐서 없앴다
  delete s.mental;
  // 예전 세이브: 재능 10개 → 13개. 연기 → 표현력, 필력 → 언어 감각. 새 재능(목소리·손재주·예술 감각)은 비슷한 옛 재능 둘의 평균에 운을 더한다
  // 모델 특기는 직업으로 바뀌어 없앤다
  for (const p of Object.values(s.people)) {
    const t = p.tal || (p.tal = {});
    if (t.express == null) t.express = t.acting != null ? t.acting : 45;
    if (t.verbal == null) t.verbal = t.writing != null ? t.writing : 45;
    const mix = (a, b) => Math.round(U.clamp(((t[a] != null ? t[a] : 45) + (t[b] != null ? t[b] : 45)) / 2 + U.normal(0, 8), 3, 97));
    if (t.voice == null) t.voice = mix('music', 'star');
    if (t.hands == null) t.hands = mix('rhythm', 'intel');
    if (t.aesth == null) t.aesth = mix('creative', 'looks');
    delete t.acting; delete t.writing;
    for (const k of TALENT_IDS) if (t[k] == null) t[k] = 45;
    if (p.sk && p.sk.model) delete p.sk.model;
    if (p.lessons && p.lessons.model) delete p.lessons.model;
  }
  if (s.kidTeach && s.kidTeach.sk === 'model') s.kidTeach = null;
  // 예전 세이브: 형제자매가 숫자로만 있었으면 사람으로 만든다 (위로는 나보다 1~6살 많게, 아래로는 1~6살 어리게)
  if (!people(s, p => p.rel === '형제자매').length && (s.olderSib || s.youngerSib)) {
    const a0 = age(s), g = (s.sibG || []).slice();
    let a = a0; for (let i = 0; i < (s.olderSib || 0); i++) { a += U.int(1, 4); makeSib(s, a); }
    a = a0; for (let i = 0; i < (s.youngerSib || 0); i++) { a -= U.int(1, 4); makeSib(s, Math.max(0, a), g[i]); }
  }
  // 예전 세이브: 성이 다른 형제자매·아빠를 내 성으로 맞춘다 (한 번만)
  // 예전 세이브: 일정에 이미 넣어 둔 직업 활동은 할 일을 고른 것으로 친다
  if (!s.jobDo) { s.jobDo = {}; for (const sl of s.slots || []) if (sl.act && sl.act.startsWith('c_')) s.jobDo[sl.act.slice(2)] = 'main'; }
  if (!s.flags.surFix) { s.flags.surFix = true; const sur = me(s).name.slice(0, 1); for (const p of people(s, x => x.rel === '형제자매' || x.rel === '아빠')) if (p.name.slice(0, 1) !== sur) p.name = sur + p.name.slice(1); }
  // 예전 세이브: 직원 월급 한도의 기준(그 자리를 시작할 때 월급)이 없으면 지금 월급으로
  for (const id of ['anr', 'trainer']) { const t = s.tracks[id]; if (t && t.st === 'active' && !t.salBase) t.salBase = t.sal; }
  // v383: 예전 저장에서 A&R로 따로 셈하던 곡은 차트에서 뺀다 (이제 실제 앨범의 성적을 본다 — musicstaff.js anrMonth)
  if (Array.isArray(s.wchart)) s.wchart = s.wchart.filter(e => e && e.wj !== 'anr');
  (s.slots || []).forEach((sl, i) => { if (sl.prev === 'p_model') sl.prev = null; if (sl.act === 'p_model') { sl.act = defaultAct(s, i); sl.lesson = false; } });
  // 예전 세이브: 이미 네 살이 넘은 아이에게는 자녀 교육비 알림을 다시 띄우지 않는다
  //   v205: 한 번만 (예전엔 불러올 때마다 했다)
  if (!s.flags.eduOld) { s.flags.eduOld = 1; for (const k of (typeof kids === 'function' ? kids(s) : [])) if (kidAge(s, k) >= 4) k.eduTold = true; }
  // v205: 자녀 교육비 창을 못 보고 지나간 아이 (기록에 그 아이의 자녀 교육비를 정한 줄이 없으면)는 다음 달에 창을 띄운다 (4~17세 · 아직 안 정한 아이만)
  if (!s.flags.eduFix205) {
    s.flags.eduFix205 = 1;
    const K = (typeof kids === 'function' ? kids(s) : []).filter(k => k.alive !== false && kidAge(s, k) >= 4), told = n => s.log.some(x => String(x.x || '').includes(`${n}의 자녀 교육비`));
    if ((s.done.kid_edu_open || 0) < K.length) for (const k of K) if (kidAge(s, k) <= 17 && !((s.kidEdu || {})[k.id]) && !told(k.name)) k.eduTold = false;
  }
  // v206: 기획사 직원 자리(사내 프로듀서 · A&R · 트레이너 · 마케팅팀)가 회사마다 따로가 됐다. 예전에 알린 크기의 자리는 그 크기 회사들도 알린 것으로 (알림이 한꺼번에 쏟아지지 않게)
  if (!s.flags.ap206) {
    s.flags.ap206 = 1;
    if (s.apSeen) for (const a of JOB_APPLY) { const m = a.id.match(/^(pin|anr|tr|marketer)_(.+)$/), ag = m && AG[m[2]]; if (ag && ag.kind === 'music' && s.apSeen[`${m[1]}_${ag.tier}`]) s.apSeen[a.id] = 1; }
    // 트레이너 지원 창이 떠 있던 세이브: 그 크기의 기획사 한 곳으로
    if (s.pending && s.pending.id === 'tr_pick' && s.pending.d && !s.pending.d.ag) EVENTS.tr_pick.init(s, s.pending.d);
  }
  // v207: 연기 트레이너 · 편집팀 · 연출부 · 작화팀 · CP 투고 · 대학원 · 교수 임용 · 학원 강사가 회사마다 따로가 됐고, 마케팅팀이 모든 회사에 생겼다
  // 예전에 알린 크기의 자리는 그 크기 회사들도 알린 것으로, 마케팅팀을 하나라도 알렸으면 모든 마케팅팀을 알린 것으로 (알림이 한꺼번에 쏟아지지 않게)
  // 댄스팀 이름에서 '컴퍼니'를 뺐다
  if (!s.flags.ap207) {
    s.flags.ap207 = 1;
    const DN = { '크라운 댄스 컴퍼니': '크라운 크루', '무빙 컴퍼니': '무빙 크루', '스핀 댄스 컴퍼니': '스핀 크루', '바운스 컴퍼니': '바운스 크루' };
    for (const k in s.coNames || {}) if (DN[s.coNames[k]]) s.coNames[k] = DN[s.coNames[k]];
    const dt = s.tracks && s.tracks.dancer; if (dt && DN[dt.crewN]) dt.crewN = DN[dt.crewN];
    if (s.apSeen) {
      const mk = Object.keys(s.apSeen).some(k => /^marketer_/.test(k));
      for (const a of JOB_APPLY) {
        const c = a.coKey && coByKey(a.coKey); if (!c) continue;
        const T = c.tier, id = a.id;
        const old = /^acttrainer_/.test(id) ? 'acttrainer_' + T : /^editor_p\d/.test(id) ? 'editor_' + T : /^director_ad_p/.test(id) ? 'director_ad' : /^animator_a\d/.test(id) ? 'animator_' + T : /^adir_ep_a/.test(id) ? 'adir_ep'
          : /_cp_/.test(id) ? id.replace(/_cp_.+$/, '_cp' + T) : /^prof_grad_u/.test(id) ? 'prof_grad' + T : /^prof_hire_u/.test(id) ? 'prof_hire' + T : /^tutor_t\d/.test(id) ? (c.kind === 'ol' ? 'tutor_ol' : 'tutor_') + T : '';
        if ((old && s.apSeen[old]) || (mk && /^marketer_/.test(id))) s.apSeen[id] = 1;
      }
    }
  }
  // 회사 이름 (10-7): 이 인생의 회사 이름을 다시 붙인다. 예전 세이브는 처음 이름 그대로
  // v117 장비 정책: 아직 본가에 사는 예전 세이브의 장비는 부모님이 사 주신 장비로 본다 (유지비도 부모님이)
  if (s.eqPar == null) { s.eqPar = {}; if (s.home && s.home.mode !== 'alone') for (const id in s.equip || {}) if (eqLv(s, id) && EQUIP[id] && !EQUIP[id].slot) s.eqPar[id] = true; }
  // v117 학사 일정: 예전 세이브는 생일 때 이미 중 · 고 입학 기록을 남겼다 (3월에 또 남기지 않게)
  if (s.edu && s.edu.midIn == null && s.me && s.people[s.me]) { s.edu.midIn = age(s) >= 13; s.edu.hsIn = age(s) >= 16; }
  // v250: v249의 직업 체험 '분야 먼저 고르기'를 되돌렸다. 그때 떠 있던(또는 기다리던) 체험 창은 v248 모양으로 다시 준비한다
  //   둘째 창(job_exp_pick)은 첫 창으로 바꾸고, 선택지(d.o)가 없는 첫 창은 init을 다시 부른다 (안 그러면 once라 체험을 잃는다)
  for (const q of (s.queue || []).concat(s.pending ? [s.pending] : [])) {
    if (q.id === 'job_exp_pick') { q.id = q.d && q.d.kid ? 'job_exp_kid' : 'job_exp'; q.d = {}; }
    if ((q.id === 'job_exp_kid' || q.id === 'job_exp') && (!q.d || !q.d.o)) { q.d = q.d || {}; delete q.d.skip; try { EVENTS[q.id].init(s, q.d); } catch (e) { q.d.skip = true; } }
  }
  // v252: 이미 졸업한 예전 저장 — 부모님이 내 주던 학원 기억을 한 번 지운다 (지금 다니는 학원은 그대로)
  if (s.edu && s.edu.graduated && !s.flags.lesGr) lesForget(s);
  // v252: 예전 저장은 이번 달 고정 사건을 이미 본 것으로 친다 (입대 시기 등이 같은 달에 두 번 뜨지 않게)
  if (!s.fx) s.fx = { t: s.t, ids: [], end: 1 };
  // v251: 직업 체험이 '특기를 바로 배운다'에서 '나중에 배울 기회가 더 자주 온다'로 바뀌었다 (events.js JOB_EXPS). 떠 있던 · 기다리던 옛 모양 창(d.o가 [글, 특기] 짝)은 새 모양(체험실 이름)으로 다시 준비한다
  //   중학교 체험(job_exp)은 이제 13세가 된 중학생에게만 뜬다. 아직 아닌 사람(초등학교 5 · 6학년, 12세 중학생)의 창은 내리고 했다는 표시(s.done)를 지워, 때가 되면 다시 뜨게 한다
  for (const q of (s.queue || []).concat(s.pending ? [s.pending] : [])) {
    if (q.id !== 'job_exp_kid' && q.id !== 'job_exp') continue;
    q.d = q.d || {};
    if (q.id === 'job_exp' && !EVENTS.job_exp.cond(s)) { q.d.skip = true; if (s.done) delete s.done.job_exp; continue; }
    if (q.d.skip || !Array.isArray(q.d.o) || !Array.isArray(q.d.o[0])) continue;
    delete q.d.o; try { EVENTS[q.id].init(s, q.d); } catch (e) { q.d.skip = true; }
  }
  if (s.pending && s.pending.d && s.pending.d.skip && (s.pending.id === 'job_exp_kid' || s.pending.id === 'job_exp')) s.pending = null;
  s.queue = (s.queue || []).filter(q => !(q.d && q.d.skip && (q.id === 'job_exp_kid' || q.id === 'job_exp')));
  // 없앤 사건(v117: 수상한 투자 권유 scam)이 기다리던 세이브는 그 창 · 대기열을 지운다
  if (s.pending && !EVENTS[s.pending.id]) s.pending = null;
  if (s.pending && s.pending.d && s.pending.d.job === 'sign') s.pending = null; // v395
  s.queue = (s.queue || []).filter(q => EVENTS[q.id] && !(q.d && q.d.job === 'sign'));
  // v116 버그 1 복구: '새 곡 준비' 창이 다른 창에 덮여 사라진 세이브는 곡 일정이 '대기 중'(99에서 줄어드는 값)에 멈춰 있다. 다음 달에 다시 뜨게 한다
  for (const [id, ev, res] of [['band', 'band_rel', 'band_relres'], ['solo', 'solo_rel', 'solo_relres']]) {
    const t = s.tracks && s.tracks[id];
    if (t && ['indie', 'signed'].includes(t.st) && t.nextRel > 12 && !hasQ(s, ev) && !hasQ(s, res) && !hasQ(s, 'band_arr')) t.nextRel = 1;
  }
  // v117 팀워크: 예전 세이브의 밴드 · 그룹은 같이 활동한 개월 수만큼(60까지) 팀워크를 안고 시작한다
  { const b = s.tracks && s.tracks.band, i = s.tracks && s.tracks.idol;
    if (b && b.b && typeof b.b.tw !== 'number') b.b.tw = Math.min(60, b.months || 0);
    if (i && i.g && typeof i.g.tw !== 'number') i.g.tw = Math.min(60, i.months || 0); }
  // v227: 대형 음악 기획사 세 곳은 보컬 · 춤 · 랩으로 나뉜다. 예전 저장에서 문을 닫고 새로 생긴 대형의 특징도 그 자리의 것으로 되돌린다
  if (!s.bigCon) { for (const k of ['ag:lum', 'ag:apex', 'ag:bw']) { const m = s.coMod && s.coMod[k]; if (m && m.con) delete m.con; } s.bigCon = 1; }
  applyCoNames(s);
  // v290: 세계 (14-1 세계 바탕 — npc.js wFix). 예전 저장은 세계를 만들고 업계 기록마다 그 사람들을 둔다. 오류가 나도 저장을 잃지 않게 따로 감싼다 (못 했으면 다음에 열 때 다시 한다)
  //   v294: 세계를 풀 채우기(tpUp)보다 먼저 만든다 — 풀 아이 수천 명의 이름이 세계 사람의 이름 짓기(정한 난수 — 저장 전에 다시 열어도 같은 멤버)를 흔들지 않게 (켄고 검수)
  if (typeof wFix === 'function') { try { wFix(s); } catch (e) { console.warn('세계 만들기를 다음에 한다', e); } }
  // v329: 음원 차트 (market.js) — 예전 저장은 불러올 때 지난 열두 달의 업계 곡으로 차트를 채운다 (달을 넘기기 전에 '이번 주 차트'를 열어도 화면을 그리다 채우지 않게 — 켄고 검수)
  if (typeof mktEnsure === 'function') { try { mktEnsure(s); } catch (e) { console.warn('음원 차트 채우기를 다음에 한다', e); } }
  // v285: 연습생 풀을 모든 저장에 둔다 (v284는 처음 오디션 · 회사 맡기 때만 만들었다) — 없으면 만들고, v284에 생긴 풀은 기획사 연습생 자리를 채운다 (npc.js tpEnsure · tpUp — 회사 이름을 이 저장의 것으로 맞춘 뒤에)
  //   업계 인물의 예전 소속 이름(지어 붙인 이름)은 같은 분야의 실제 회사로 바꾼다 (npcAgFix). 오류가 나도 저장을 잃지 않게 따로 감싼다 (풀은 다음 달 tpMonth가 만든다)
  if (typeof tpEnsure === 'function') {
    try { tpEnsure(s); tpUp(s); } catch (e) { console.warn('연습생 풀 만들기를 다음 달로 미룬다', e); }
    try { npcAgFix(s); } catch (e) { console.warn('업계 인물 소속 바꾸기를 미룬다', e); }
  }
  // v300: 학교 24곳 (14-3 — school.js). 없으면 세우고 선생님을 채운다. 오류가 나도 저장을 잃지 않게 따로 감싼다 (못 했으면 다음 달 schMonth가 다시 한다)
  if (typeof schEnsure === 'function') { try { schEnsure(s); schOpEnsure(s); tcApSync(s); } catch (e) { console.warn('학교 세우기를 다음 달로 미룬다', e); } }
    if (typeof vnEnsure === 'function') vnEnsure(s); // v424: 세계의 공연장 (venue.js)
  // v345: 세계의 회사 기록 · 대표 · 직원 (worldco.js — 없으면 만들고 자리를 채운다). 못 했으면 다음 달 wcoMonth가 다시 한다
  if (typeof wcoEnsure === 'function') { try { wcoEnsure(s); } catch (e) { console.warn('회사 기록 만들기를 다음 달로 미룬다', e); } }
  // v356: 트레이너 · 선생님을 그만두고 상태가 빈 채 남은 세계 사람을 일 없는 사람으로 (npc.js wStFix — 한 번)
  if (typeof wStFix === 'function') { try { wStFix(s); } catch (e) { console.warn('세계 사람 상태 고치기를 다음에 한다', e); } }
  // v355: 학교 제휴 (school.js — 회사 기록이 있어야 짝짓는다. 예전 저장은 기간만 나눠 준다). 못 했으면 다음 달 schMonth가 다시 한다
  if (typeof schPaEnsure === 'function') { try { schPaEnsure(s); } catch (e) { console.warn('학교 제휴 정리를 다음 달로 미룬다', e); } }
  // v226: '인기'의 화면 이름이 '대중 호감도'로 바뀌었다. 지난 기록 · 결산 줄에 남은 '○○ 인기 +2' · '인기 ↑' 표기도 옮긴다
  if (!s.popRen) {
    const ren = A => { if (Array.isArray(A)) for (const x of A) if (Array.isArray(x) && typeof x[0] === 'string') x[0] = x[0].replace(/ 인기$/, ' 대중 호감도'); };
    const txt = (o, k) => { if (typeof o[k] === 'string' && o[k].includes('인기 ')) o[k] = o[k].replace(/인기 (?=[↑↓])/g, '대중 호감도 '); };
    for (const L of s.log || []) if (L) { ren(L.dv); txt(L, 'x'); txt(L, 'sub'); }
    for (const r of s.led || []) if (r) { ren(r.dv); txt(r, 'x'); }
    s.popRen = 1;
  }
  // v242: 회사가 있으면 불러온 자리에서 바로 회사 데이터를 맞춘다 (사옥이 없는 옛 저장에 사옥을 만들어, 첫 달이 지나기 전에도 꼭 나가는 돈에 임대료가 보이고 대표 화면에 사옥이 뜬다)
  //   coFix는 달마다 · 회사 창을 열 때마다 도는 것이라 여러 번 불러도 한 번만 고친다. 여기서 오류가 나도 저장은 그대로 불러온다
  if (typeof coFix === 'function' && s.tracks.agency && s.tracks.agency.st === 'active' && s.tracks.agency.f) { try { coFix(s, s.tracks.agency); } catch (e) { console.error('회사 데이터 맞추기 오류', e); } }
  return s;
}
// ───── 경력: 예전에 했던 일을 기간과 함께 남긴다 ─────
// 매달 직업마다 지금 하는 일의 이름(seg)을 보고, 이름이 바뀌거나(연습생 → 데뷔, 인디 → 소속) 끝나면 지난 경력으로 옮긴다
function careerSeg(s, id) { const C = CAREERS[id], t = s.tracks[id]; return C.seg ? C.seg(s, t) : C.short ? C.short(s, t) : C.n; }
function careerLogMonth(s) {
  s.carOn = s.carOn || {}; s.careerLog = s.careerLog || [];
  for (const id of CAREER_IDS) {
    const C = CAREERS[id];
    if (!C) continue;
    const on = trackOn(s, id), cur = s.carOn[id], seg = on ? careerSeg(s, id) : '';
    if (cur && (!on || cur.n !== seg)) {
      const note = on ? '' : (s.tracks[id].endNote || ''), m = note.match(/\(([^()]*)\)\s*$/);
      // 연습생에서 이름이 바뀌었거나(데뷔) 끝난 메모에 데뷔가 있으면 끝난 까닭은 '데뷔'
      const end = m ? m[1] : (/연습생$/.test(cur.n) && (on || /데뷔/.test(note))) ? '데뷔' : '';
      s.careerLog.push({ id, ic: C.ic, n: cur.n, from: cur.from, to: s.t, end });
      delete s.carOn[id];
    }
    if (on && !s.carOn[id]) s.carOn[id] = { n: seg, from: s.t };
  }
}
// v288: 백업은 남긴다 (새로 태어난 뒤에도 앞 인생으로 되돌릴 수 있게 — 인생 BAK_LIFE개까지)
function clearSave() {
  if (window.CL_HOOK && CL_HOOK.block && CL_HOOK.block()) return;
  SAVE_GEN++; SAVE_J = null; SAVE_Q = null; RESCUE_N = 0; RESCUE_Z = null;
  if (DB) dbPut({}, ['save']).catch(e => console.warn('[저장] 지우지 못했다', e));
  try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(RESCUE_KEY); } catch (e) { }
  if (window.CL_HOOK && CL_HOOK.del) CL_HOOK.del();
}
function getHall() { try { return pfRename(JSON.parse(localStorage.getItem(HALL_KEY) || '[]')); } catch (e) { return []; } }
function addHall(s, ep) {
  try {
    // v288: 백업으로 되돌려 같은 인생을 다시 끝내면 앞의 것을 뺀다 (같은 인생 · 같은 세대가 두 번 남지 않게)
    const h = getHall().filter(e => !(e.id === s.id && e.gen === s.gen)), p = me(s);
    h.unshift({ id: s.id, name: p.name, g: p.g, by: s.birthYear, gen: s.gen, kind: ep.kind, retireAge: ep.retireAge, deathAge: ep.deathAge, title: ep.title, summary: ep.summary, lines: ep.lines, peakFans: s.peak.fans, earned: s.earned, px: econOf(s).P, awards: s.awards.length, at: Date.now(), soul: soulCard(s, ep) }); // v257: px — 번 돈을 그때 금액으로 보여 줄 물가 지수
    localStorage.setItem(HALL_KEY, JSON.stringify(h.slice(0, 60)));
  } catch (e) { }
  SOULS = null;
}
// 환생 (v91): 인생이 끝날 때 주인공의 영혼 카드를 지난 인생 목록에 함께 남긴다 (다른 세이브에서도, 같은 세이브의 다음 세대에서도 쓴다)
// R: 다시 태어나는 해. 설정상 세상을 떠난 해(은퇴가 아니라 사망) 뒤의 어느 한 해 (1~20년 뒤)
// 남기는 것: 성별 · 외모 · 성격 · 가장 높은 재능 셋 · 가장 잘하던 특기 하나. 이름은 남기지 않는다 (새 이름으로 태어난다)
function soulCard(s, ep) {
  const p = me(s), tal = {};
  for (const x of TALENTS_SHOWN.slice().sort((a, b) => (p.tal[b.id] || 0) - (p.tal[a.id] || 0)).slice(0, 3)) tal[x.id] = p.tal[x.id];
  const k = learnedSkills(p).sort((a, b) => lv(p, b) - lv(p, a))[0];
  return { g: p.g, look: p.look, trait: p.trait, tal, sk: k || null, lv: k ? lvi(p, k) : 0, R: s.birthYear + ep.deathAge + U.int(1, 20) };
}
// 영혼 카드가 있는 지난 인생들 (인생이 끝날 때마다 다시 읽는다)
let SOULS = null;
function soulList() { if (!SOULS) SOULS = getHall().filter(e => e.soul && e.soul.R); return SOULS; }

// ───── 인생 결산 ─────
// 인생 결산의 한줄평 "~한 (직업)" (은퇴·아이에게 넘기기): 지금 하는 일을 먼저 보고, 없으면 해 본 일, 그것도 없으면 회사원
// 직업 칭호가 이미 '~한 무엇'(히트곡을 남긴 보컬, 스타를 길러 낸 트레이너)이면 그대로 쓴다
function lifeTitle(s) {
  const f = Math.max(s.peak.fans || 0, totalFans(s));
  const mod = f >= 1e6 ? '모두가 아는' : f >= 1e5 ? '이름을 알린' : f >= 1e4 ? '조금씩 이름을 알리던' : s.everSuccess ? '묵묵히 일하던' : '꿈을 좇던';
  const on = CAREER_IDS.filter(id => CAREERS[id] && trackOn(s, id));
  const ids = on.length ? on : CAREER_IDS.filter(id => CAREERS[id] && s.tracks[id] && s.tracks[id].st !== 'none');
  const best = on.length && CAREERS[on[0]].title ? CAREERS[on[0]].title(s, s.tracks[on[0]]) : null;
  if (best && /^(히트곡을|스타를|히트곡을 찾아낸) /.test(best)) return best;
  return `${mod} ${ids.length ? CAREERS[ids[0]].n.replace(/ \(.*\)$/, '') : '회사원'}`;
}
// ───── 인생 결산의 칭호 (12-5) ─────
// 주 직업: 등급이 가장 높고 오래 한 일. 칭호는 그 직업의 등급으로 정한다 (맨 위 등급이면 직업마다 다른 이름)
const END_CAT = { idol: 'music', solo: 'music', band: 'music', player: 'music', dancer: 'music', actor: 'screen', variety: 'screen', model: 'screen', voice: 'screen', director: 'screen', writer: 'screen', adir: 'screen', animator: 'screen', youtube: 'stream', vidol: 'stream', webtoon: 'ink', webnovel: 'ink', illust: 'ink', prof: 'teach', tutor: 'teach', trainer: 'teach', acttrainer: 'teach', composer: 'staff', lyricist: 'staff', producer: 'staff', anr: 'staff', editor: 'staff', marketer: 'staff', translator: 'staff', headhunter: 'staff', teacher: 'teach', agency: 'biz', schown: 'biz' };
const END_TOP = { idol: '시대의 아이콘', solo: '국민 가수', band: '전설의 밴드', player: '연주의 거장', dancer: '춤의 전설', actor: '국민 배우', variety: '국민 MC', model: '런웨이의 전설', voice: '목소리의 장인', director: '거장 감독', writer: '믿고 보는 작가', adir: '애니메이션의 거장', animator: '작화의 신', youtube: '라이브온의 얼굴', vidol: '버츄얼의 전설', webtoon: '웹툰의 신', webnovel: '웹소설의 신', illust: '그림의 장인', prof: '시대의 석학', teacher: '시대의 스승', schown: '명문의 설립자', tutor: '전설의 일타 강사', trainer: '스타 메이커', acttrainer: '배우들의 스승', composer: '히트곡 제조기', lyricist: '노랫말의 장인', producer: '미다스의 손', anr: '히트곡 사냥꾼', editor: '편집의 장인', marketer: '홍보의 귀재', translator: '말과 말을 잇는 거장', headhunter: '사람을 잇는 거장', agency: '엔터 업계의 큰손' };
// 마지막 한 줄: 분야와 올라간 높이(hi 4등급 이상 · mid 2~3 · low)에 따라
const END_LINE = {
  music: { hi: '마지막 무대의 조명이 꺼질 때까지 객석의 떼창이 이어졌다.', mid: '작은 공연장에서 마지막 곡을 부르고 마이크를 내려놓았다.', low: '무대에 선 날은 길지 않았지만, 그때 들은 박수는 평생 잊지 않았다.' },
  screen: { hi: '마지막 촬영 날, 스태프 모두가 일어나 박수를 쳤다.', mid: '마지막 작품의 이름 자막이 올라가는 걸 조용히 지켜봤다.', low: '화면에 이름이 크게 걸린 적은 없어도, 현장을 떠나는 발걸음은 가벼웠다.' },
  stream: { hi: '마지막 방송의 채팅창은 고맙다는 말로 끝없이 올라갔다.', mid: '마지막 영상에 오래된 구독자들이 하나둘 댓글을 남겼다.', low: '채널은 조용히 닫았지만, 끝까지 봐 준 몇 사람의 이름은 기억했다.' },
  ink: { hi: '마지막 화가 올라온 날, 독자들은 첫 화부터 다시 읽기 시작했다.', mid: '마지막 원고를 보내고 오랜만에 늦잠을 잤다.', low: '많이 읽히지는 않았어도, 끝까지 쓴 이야기가 서랍에 남았다.' },
  teach: { hi: '마지막 수업이 끝나자 제자들이 강의실을 가득 채웠다.', mid: '마지막 수업을 마치고 칠판을 천천히 지웠다.', low: '가르친 사람은 많지 않았지만, 그중 누군가는 지금도 가끔 안부를 묻는다.' },
  staff: { hi: '이름이 앞에 나선 적은 없어도, 업계 사람들은 누구의 손을 거쳤는지 다 알았다.', mid: '마지막 일을 넘기고 책상을 정리했다.', low: '빛나는 자리는 아니었지만, 맡은 일을 끝까지 해냈다.' },
  biz: { hi: '회사 로비에는 지금도 그 이름이 걸려 있다.', mid: '회사를 다음 사람에게 맡기고 조용히 물러났다.', low: '회사는 크지 못했지만, 함께한 사람들과의 시간은 남았다.' },
};
function endMain(s) {
  let best = null;
  for (const id of CAREER_IDS) {
    const c = CAREERS[id], t = s.tracks[id];
    if (!c || !t || t.st === 'none') continue;
    const k = typeof jobTier === 'function' ? jobTier(s, id) : (t.tier || 0), m = typeof jobMonths === 'function' ? jobMonths(s, id) : (t.months || 0);
    const v = k * 100 + m / 12 + (trackOn(s, id) ? 5 : 0);
    if (!best || v > best.v) best = { id, k, m, v, n: c.n.replace(/ \(.*\)$/, ''), ic: c.ic || '', cat: END_CAT[id] || 'staff' };
  }
  return best;
}
function endTitle(s) {
  if (age(s) < 19) return '꿈을 좇던 아이'; // v185: 성인이 되기 전에 끝나면 (결산 미리 보기 포함)
  const M = endMain(s);
  if (!M) return lifeTitle(s);
  return M.k >= 6 ? (END_TOP[M.id] || `전설의 ${M.n}`) : M.k >= 4 ? `이름을 날린 ${M.n}` : M.k >= 2 ? `자리를 잡은 ${M.n}` : lifeTitle(s);
}
function endLastLine(s, kind, heir) {
  if (kind === 'handoff') return ''; // 아이에게 넘길 때는 아무 말도 쓰지 않는다 (v151, 사용자 결정)
  if (kind === 'fail') { const k = topSkill(s); return (k && FAIL_SKILL_LINE[k]) || '꿈은 접었지만, 무대 뒤에서 누군가의 꿈을 지켰다.'; }
  const M = endMain(s);
  if (!M) return '';
  return END_LINE[M.cat][M.k >= 4 ? 'hi' : M.k >= 2 ? 'mid' : 'low'];
}
// 곁들이는 칭호 (많아야 넷): 숫자로 드러나는 것만
function endBadges(s) {
  const B = [], f = Math.max(s.peak.fans || 0, totalFans(s)), jobs = new Set((s.careerLog || []).map(c => c.id).concat(Object.keys(s.carOn || {}))).size;
  if (f >= 1e6) B.push(['⭐', '밀리언 스타']); else if (f >= 1e5) B.push(['⭐', '이름난 얼굴']);
  if (s.awards.length >= 10) B.push(['🏆', '트로피 수집가']); else if (s.awards.length >= 1) B.push(['🏆', '수상자']);
  { const en = s.earned * econOf(s).P; if (en >= 1e10) B.push(['💰', '백억 클럽']); else if (en >= 1e9) B.push(['💰', '십억 클럽']); } // v257: 화면에 보이는 금액 기준
  if (jobs >= 5) B.push(['🎭', '팔방미인']);
  if (s.works.length >= 100) B.push(['📚', '다작왕']);
  if (kids(s).length >= 3) B.push(['👶', '다둥이 부모']);
  if (age(s) >= 65) B.push(['⏳', '평생 현역']);
  return B.slice(0, 4);
}
function bestTitle(s) {
  for (const id of CAREER_IDS) { const c = CAREERS[id], t = s.tracks[id]; if (c && c.title && t.st !== 'none') { const x = c.title(s, t); if (x) return x; } }
  return '';
}
function topSkill(s) { const p = me(s); return learnedSkills(p).sort((a, b) => lv(p, b) - lv(p, a))[0]; }
// v233: 대표작 세 편 (결산 창 · 걸어온 길). 점수가 높은 순서이고, 남의 곡에 참여한 피처링은 뺀다 (OST는 내 노래라 넣는다)
function bestWorks(s) { return s.works.filter(w => w.sc != null && w.type !== '피처링').sort((a, b) => b.sc - a.sc).slice(0, 3); }
function lifeSummary(s) {
  const out = s.ms.map(msText);
  { const bw = bestWorks(s); if (bw.length) out.push('대표작은 ' + bw.map(w => `「${w.title}」`).join(', ') + '.'); }
  if (s.awards.length) out.push(`상은 모두 ${s.awards.length}개를 받았다.`);
  const p = partner(s);
  if (p) out.push(`${p.rel === '배우자' ? '배우자' : '연인'} ${josa(p.name, '과와')} 함께였다.`);
  const ks = kids(s);
  if (ks.length) out.push(`자녀: ${ks.map(k => k.name).join(', ')}.`);
  const k = topSkill(s);
  if (k) out.push(`가장 잘했던 건 ${SKILLS[k].n}(${lvi(me(s), k)}레벨)이었다.`);
  out.push(`업계에서 번 돈은 모두 ${fmtWon(s.earned)}, 가장 많을 때 팬은 ${fmtFans(s.peak.fans)}이었다.`);
  return out;
}
// 꿈을 접은 뒤에도 남아 있던 실력 (가장 잘하던 특기 하나)
const FAIL_SKILL_LINE = {
  vocal: '회식 자리 노래방에서 마이크를 잡으면 다들 하던 말을 멈추고 들었다.',
  rap: '운전하다 신호에 걸리면 옛날에 써 둔 가사를 혼자 중얼중얼 뱉어 보곤 했다.',
  dance: '회사 송년회 장기자랑에서 춤을 한 번 췄다가 그 뒤로 몇 년 동안 불려 나갔다.',
  guitar: '주말이면 먼지 쌓인 기타를 꺼내 아무도 없는 거실에서 한 곡씩 쳤다.',
  bass: '동네 직장인 밴드에서 베이스를 맡아 일 년에 한 번 작은 공연을 했다.',
  piano: '명절마다 조카들이 피아노 한 곡만 쳐 달라고 졸랐다.',
  keyboard: '동네 교회 반주를 오래 맡았다.',
  drum: '스트레스가 쌓이면 합주실을 한 시간 빌려 혼자 드럼을 두드렸다.',
  compose: '아무에게도 들려주지 않을 곡을 노트북에 몇백 개나 쌓아 두었다.',
  lyric: '휴대폰 메모장에는 쓰다 만 가사가 계속 쌓여 갔다.',
  script: '서랍 속에는 끝내 아무에게도 보여 주지 않은 시나리오가 몇 편 있었다.',
  direct: '가족 행사가 있을 때마다 카메라를 들고 작은 다큐멘터리를 찍었다.',
  edit: '담당 연예인의 개인 채널 영상은 늘 직접 편집해 줬다.',
  acting: '신인들이 대본 연습을 할 때면 옆에서 상대역을 맞춰 주곤 했다.',
  variety: '어느 자리에 가든 분위기를 띄우는 사람이었다.',
  model: '현장에서 신인들에게 카메라 앞에 서는 법을 몰래 알려 주곤 했다.',
  game: '퇴근하면 게임 한 판으로 하루를 풀었다.',
  study: '꼼꼼한 일정 관리로 회사에서 믿고 맡기는 사람이 되었다.',
  jp: '일본 일정이 잡히면 통역은 늘 내 몫이었다.',
  en: '해외 일정이 잡히면 통역은 늘 내 몫이었다.',
  art: '담당 연예인의 팬 사인회 굿즈 그림을 몰래 그려 주기도 했다.',
  scout: '눈여겨봤던 연습생이 몇 년 뒤 크게 떴을 때, 혼자 조용히 웃었다.',
  pers: '틀어진 계약 자리마다 불려 가 양쪽을 다시 마주 앉혔다.',
};
// kind: 'fail' (이룬 것 없이 은퇴 → 매니저로 살다 은퇴), 'retire' (은퇴), 'handoff' (아이가 태어난 때나 열여덟 살이 된 때 아이의 인생으로 넘어감. heir: 그 아이)
function endLife(s, kind, why, heir) {
  if (s.ended) return;
  txEnd(s); // v503: 그때까지의 세금
  const a = age(s), pme = me(s);
  const life = (pme.g === '여' ? 86 : 80) + U.normal(0, 6) - (s.longStress || 0) / 40 + (s.health === 'weak' ? -3 : 0);
  const deathAge = Math.round(U.clamp(life, a + 1, 101));
  const cause = deathAge < 60 ? U.pick(['교통사고', '암', '심근경색']) : deathAge < 75 ? U.pick(['암', '심근경색', '뇌졸중']) : U.pick(['노환', '폐렴', '암', '심부전', '치매 합병증']);
  const lines = [];
  const p = partner(s);
  const cur = CAREER_IDS.filter(id => CAREERS[id] && trackOn(s, id)).map(id => CAREERS[id].n.replace(/ \(.*\)$/, '')).join('·');
  // 결산에는 긴 이야기 없이 한줄평(title)만 남긴다 (은퇴·꿈 접기·아이에게 넘기기 모두)
  // 해마다 기록에 마지막 해를 더한다 (그래프의 끝점)
  (s.yr = s.yr || []).push([calY(s), Math.round(totalFans(s)), Math.round(s.earned || 0)]);
  const ep = { kind, retireAge: a, deathAge, cause, lines, title: kind === 'fail' ? '무대 뒤를 지킨 매니저' : endTitle(s), last: endLastLine(s, kind, heir), summary: lifeSummary(s) };
  if (kind === 'handoff') { ep.heir = heir; ep.job = cur || '회사원'; }
  s.ended = ep;
  s.pending = null;
  addLog(s, kind === 'fail' ? '꿈을 접었다.' : kind === 'handoff' ? '이야기를 아이에게 넘겼다.' : '은퇴했다.', 'end');
  addHall(s, ep);
  save(s);
}
