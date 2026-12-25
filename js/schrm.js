// ───── v425 (14-9): 학교 교실 · 과목 · 아트홀 대관 (기획-v425.md) ─────
// 사용자 (2026-12-24): "시간표 짤 때 어느 교실에서 해야 되는지도 정해야 돼서 (EX. 물리2-과학실, 음악-음악실 등) 표로 만들더라도 좀 많이 디테일하게" → 교실 하나하나 (수준이 따로)
// 사용자 (2026-12-25): "인터넷에서 실제 과목부터 자세히 찾아보고 과목에 맞춰서 교실을 만들어줘" · 수준 이름은 '고급' · "교무실/교장실은 처음부터 기본으로 있고 업그레이드하면 수준만 달라지도록 (철거는 불가)"
//   "열 때 그 학과에 필요한 모든 실습실이 하나씩은 있어야 열리도록" · "아트홀로 바꾸고 규모는 좀 줄이자. 아니면 대여하든지"
// 학교 기록 (s.w.S[id])의 새 칸 (예전의 시설 한 칸 fc는 없앴다):
//   rm 교실 [[종류, 수준 1 기본 · 2 고급 · 3 최고급, v432 닳은 정도 (없으면 0 — schlf.js)], …] · hl 빌린 공연장 번호 (venue.js — 자기 아트홀이 없는 학교)
// SCH_RM 교실 종류 → n 이름 · c 짓는 값 (만 원 — 교무실 · 교장실은 처음부터 있어 짓지 않는다) · u 수준을 올리는 값 [고급으로, 최고급으로] · k 한 해 유지비 (기본 수준 — 수준마다 SCH_RMC.k배)
//   개인 연습실 한 칸은 한 반이 흩어져 쓰는 작은 방 여덟 개 묶음
const SCH_RM = {
  of: { n: '교무실', fix: 1, u: [4000, 7000], k: 230 }, po: { n: '교장실', fix: 1, u: [3000, 5000], k: 150 },
  cr: { n: '일반 교실', c: 3500, u: [2500, 4000], k: 110 }, sci: { n: '과학실', c: 5000, u: [4000, 6500], k: 190 }, gym: { n: '체육관', c: 9000, u: [7000, 11000], k: 300 },
  lan: { n: '어학실', c: 4500, u: [3500, 5500], k: 170 }, pc: { n: '컴퓨터실', c: 6000, u: [5000, 8000], k: 230 },
  prc: { n: '개인 연습실', c: 7500, u: [6000, 9500], k: 270 }, mu: { n: '음악실', c: 4500, u: [3500, 5500], k: 170 }, ens: { n: '합주실', c: 6000, u: [4500, 7500], k: 220 }, mid: { n: '미디실', c: 6500, u: [5000, 8000], k: 230 }, rec: { n: '녹음실', c: 8000, u: [6500, 10000], k: 270 },
  dn: { n: '무용실', c: 5000, u: [4000, 6500], k: 180 }, ac: { n: '연기 실습실', c: 4500, u: [3500, 5500], k: 170 }, wk: { n: '워킹실', c: 4500, u: [3500, 5500], k: 170 },
  cam: { n: '촬영 스튜디오', c: 8000, u: [6500, 10000], k: 270 }, bs: { n: '방송 스튜디오', c: 9500, u: [7500, 12000], k: 300 }, ed: { n: '편집실', c: 6000, u: [5000, 8000], k: 230 },
  art: { n: '미술실', c: 5000, u: [4000, 6500], k: 180 }, fin: { n: '금융 실습실', c: 5000, u: [4000, 6500], k: 180 }, sal: { n: '판매 실습실', c: 5000, u: [4000, 6500], k: 180 }, tur: { n: '관광 실습실', c: 5500, u: [4500, 7000], k: 200 },
  ah: { n: '아트홀', c: 10000, u: [9000, 15000], k: 300 },
};
const SCH_RMO = Object.keys(SCH_RM), SCH_RML = ['', '기본', '고급', '최고급'];
// SCH_RMC: k 유지비의 수준 배수 · b 건물 유지비 (교실 말고 복도 · 운동장 — 학생 자리 하나에) · w 한 주 시간 · fl 처음 교실은 한 주의 이만큼까지 찬다 · hf 처음 명성이 이 위인 중위 학교는 자기 아트홀 (상위는 모두 · 하위는 대관)
//   (교실 유지비 + 건물 유지비 + 대관료는 v423의 시설 유지비 — 하위 5,040 · 중위 9,990 · 상위 19,800만 원과 비슷하게)
//   v427: of 교무실 수준마다 선생님 자리 (교장 · 교감은 빼고) · del 없애는 값 (짓는 값의 몫)
const SCH_RMC = { k: [0, 1, 1.85, 3], b: 8, w: 32, fl: 0.8, hf: 56, of: [0, 20, 30, 45], del: 0.1 };
// 과목 — 실제 고등학교의 과목 (조사: 기획-14-9-조사.md). all 보통 과목 (모든 학과가 같다 — 열네 시간) + 학과마다 전공 열여덟 시간 = 한 주 서른두 시간
//   [이름, 가르치는 선생님의 특기, 느는 특기와 몫, 교실, 기본 시간] — major는 실용음악과 학생마다 자기 전공. 시간과 선생님은 시간표 (v426)부터 쓴다
const SCH_SJT = {
  all: [['국어', 'study', { study: 1 }, 'cr', 3], ['수학', 'study', { study: 1 }, 'cr', 3], ['영어', 'study', { study: 0.8, en: 0.2 }, 'cr', 3], ['사회', 'study', { study: 1 }, 'cr', 2], ['과학', 'study', { study: 1 }, 'sci', 2], ['체육', 'study', { study: 1 }, 'gym', 1]],
  pm: [['음악 전공 실기', 'major', { major: 1 }, 'prc', 5], ['부전공 실기', 'major', { major: 1 }, 'prc', 2], ['시창 · 청음', 'vocal', { vocal: 0.7, compose: 0.3 }, 'mu', 2], ['음악 이론', 'compose', { compose: 0.8, study: 0.2 }, 'mu', 2], ['합창 · 합주', 'vocal', { vocal: 0.6, compose: 0.4 }, 'ens', 2], ['컴퓨터 음악', 'compose', { compose: 1 }, 'mid', 2], ['레코딩', 'compose', { compose: 0.7, vocal: 0.3 }, 'rec', 1], ['음악 공연 실습', 'vocal', { vocal: 0.5, compose: 0.3, variety: 0.2 }, 'ah', 2]],
  pd: [['무용 전공 실기', 'dance', { dance: 1 }, 'dn', 5], ['무용 기초 실기', 'dance', { dance: 1 }, 'dn', 4], ['안무', 'dance', { dance: 0.8, direct: 0.2 }, 'dn', 3], ['무용과 몸', 'dance', { dance: 0.9, study: 0.1 }, 'dn', 2], ['무용과 매체', 'dance', { dance: 0.6, edit: 0.4 }, 'ed', 2], ['무용 제작 실습', 'dance', { dance: 0.8, variety: 0.2 }, 'ah', 2]],
  th: [['연기', 'acting', { acting: 1 }, 'ac', 3], ['연극과 몸', 'acting', { acting: 0.8, dance: 0.2 }, 'ac', 2], ['연극과 말', 'acting', { acting: 0.8, variety: 0.2 }, 'ac', 2], ['극 창작', 'script', { script: 1 }, 'cr', 2], ['촬영 · 조명', 'direct', { direct: 1 }, 'cam', 2], ['영화 제작 실습', 'direct', { direct: 0.7, script: 0.3 }, 'cam', 3], ['편집 · 사운드', 'direct', { direct: 0.6, edit: 0.4 }, 'ed', 2], ['연극 제작 실습', 'acting', { acting: 0.7, direct: 0.3 }, 'ah', 2]],
  md: [['워킹', 'acting', { acting: 0.8, dance: 0.2 }, 'wk', 3], ['포즈', 'acting', { acting: 1 }, 'wk', 3], ['모델 화보', 'acting', { acting: 0.8, direct: 0.2 }, 'cam', 3], ['연기', 'acting', { acting: 1 }, 'ac', 3], ['화술', 'acting', { acting: 0.7, variety: 0.3 }, 'ac', 2], ['바디라인', 'acting', { acting: 0.7, dance: 0.3 }, 'dn', 2], ['패션쇼 기획과 연출', 'acting', { acting: 0.7, direct: 0.3 }, 'ah', 2]],
  bv: [['영상 제작 기초', 'direct', { direct: 0.7, edit: 0.3 }, 'cam', 2], ['촬영 · 조명', 'direct', { direct: 0.8, art: 0.2 }, 'cam', 3], ['편집 · 사운드', 'edit', { edit: 1 }, 'ed', 3], ['컴퓨터 그래픽', 'art', { art: 0.7, edit: 0.3 }, 'pc', 3], ['시나리오', 'direct', { direct: 0.6, script: 0.4 }, 'cr', 2], ['방송 콘텐츠 제작', 'direct', { direct: 0.6, edit: 0.4 }, 'bs', 3], ['방송 제작 시스템 운용', 'edit', { edit: 0.7, direct: 0.3 }, 'bs', 2]],
  be: [['무대 연기', 'acting', { acting: 1 }, 'ac', 3], ['화술', 'variety', { variety: 0.7, acting: 0.3 }, 'ac', 3], ['오디션 테크닉', 'variety', { variety: 0.6, acting: 0.4 }, 'ac', 3], ['카메라 연기', 'acting', { acting: 0.8, variety: 0.2 }, 'bs', 3], ['방송 콘텐츠 제작', 'variety', { variety: 0.8, direct: 0.2 }, 'bs', 3], ['퍼포먼스', 'variety', { variety: 0.5, acting: 0.3, dance: 0.2 }, 'dn', 3]],
  bm: [['음악 콘텐츠 제작 기초', 'compose', { compose: 0.7, lyric: 0.3 }, 'mid', 3], ['음악 콘텐츠 제작', 'compose', { compose: 0.8, edit: 0.2 }, 'mid', 3], ['컴퓨터 음악', 'compose', { compose: 1 }, 'mid', 3], ['송라이팅', 'lyric', { lyric: 0.7, compose: 0.3 }, 'mu', 3], ['시창 · 청음', 'vocal', { vocal: 1 }, 'mu', 3], ['레코딩', 'vocal', { vocal: 0.6, compose: 0.4 }, 'rec', 3]],
  cm: [['드로잉', 'art', { art: 1 }, 'art', 3], ['조형', 'art', { art: 1 }, 'art', 2], ['미술 전공 실기', 'art', { art: 1 }, 'art', 2], ['컴퓨터 그래픽', 'art', { art: 1 }, 'pc', 2], ['만화 콘텐츠 제작', 'art', { art: 0.5, script: 0.5 }, 'pc', 4], ['시각 디자인', 'art', { art: 0.8, direct: 0.2 }, 'pc', 2], ['미디어 스토리텔링', 'script', { script: 1 }, 'cr', 3]],
  an: [['드로잉', 'art', { art: 1 }, 'art', 2], ['조형', 'art', { art: 1 }, 'art', 2], ['컴퓨터 그래픽', 'art', { art: 1 }, 'pc', 2], ['디지털 디자인', 'art', { art: 0.8, direct: 0.2 }, 'pc', 3], ['애니메이션 콘텐츠 제작', 'direct', { direct: 0.6, art: 0.4 }, 'pc', 4], ['애니메이션 3D 콘텐츠 제작', 'direct', { direct: 0.5, art: 0.5 }, 'pc', 3], ['영상 제작 기초', 'direct', { direct: 0.7, edit: 0.3 }, 'ed', 2]],
  fn: [['상업 경제', 'biz', { biz: 0.6, study: 0.4 }, 'cr', 3], ['회계 원리', 'study', { study: 0.6, biz: 0.4 }, 'cr', 3], ['금융 일반', 'biz', { biz: 0.7, study: 0.3 }, 'cr', 3], ['기업과 경영', 'biz', { biz: 0.8, study: 0.2 }, 'cr', 3], ['회계 실무', 'biz', { biz: 0.7, study: 0.3 }, 'pc', 3], ['창구 사무', 'biz', { biz: 0.8, pers: 0.2 }, 'fin', 3]],
  mk: [['상업 경제', 'biz', { biz: 0.7, study: 0.3 }, 'cr', 3], ['마케팅과 광고', 'script', { script: 0.6, biz: 0.4 }, 'cr', 3], ['유통 일반', 'biz', { biz: 1 }, 'cr', 3], ['비즈니스 커뮤니케이션', 'script', { script: 0.7, pers: 0.3 }, 'cr', 3], ['전자 상거래 실무', 'biz', { biz: 0.7, script: 0.3 }, 'pc', 3], ['매장 판매', 'biz', { biz: 0.7, pers: 0.3 }, 'sal', 3]],
  tb: [['관광 일반', 'biz', { biz: 0.8, study: 0.2 }, 'cr', 3], ['관광 서비스', 'biz', { biz: 0.7, pers: 0.3 }, 'cr', 3], ['관광 영어', 'en', { en: 0.8, biz: 0.2 }, 'lan', 3], ['관광 일본어', 'jp', { jp: 0.8, biz: 0.2 }, 'lan', 3], ['호텔 객실 서비스 실무', 'biz', { biz: 0.7, en: 0.3 }, 'tur', 3], ['국외 여행 서비스 실무', 'biz', { biz: 0.6, en: 0.2, jp: 0.2 }, 'tur', 3]],
  ef: [['심화 영어', 'en', { en: 0.8, study: 0.2 }, 'cr', 4], ['심화 영어 독해', 'en', { en: 0.8, study: 0.2 }, 'cr', 4], ['심화 영어 작문', 'en', { en: 0.8, script: 0.2 }, 'cr', 3], ['심화 영어 회화', 'en', { en: 1 }, 'lan', 5], ['일본어 회화', 'jp', { jp: 1 }, 'lan', 2]],
  jf: [['전공 기초 일본어', 'jp', { jp: 1 }, 'cr', 4], ['일본어 독해와 작문', 'jp', { jp: 0.8, study: 0.2 }, 'cr', 4], ['일본 문화', 'jp', { jp: 0.7, study: 0.3 }, 'cr', 2], ['심화 영어', 'en', { en: 0.8, study: 0.2 }, 'cr', 3], ['일본어 회화', 'jp', { jp: 1 }, 'lan', 5]],
};
// 학교가 빌리는 공연장 (venue.js의 작은 네 크기) → [한 해 대관료 (만 원 — 공연장의 지역 배율을 곱한다), 수업에서의 수준]
const SCH_HL = { s0: [900, 1], s1: [1600, 2], c0: [2200, 2], s2: [3000, 3] };

// ── 무엇이 필요한가 ──
function schSbL(d) { return SCH_SJT.all.concat(SCH_SJT[d.id] || []); }
// 그 과목에서 특기 k가 느는 몫
function schSbM(x, d, k) { return (x[2][k] || 0) + (x[2].major && d.k.includes(k) ? x[2].major : 0); }
// 그 학과의 과목에 필요한 교실 종류
function schDpRm(d) { return [...new Set(schSbL(d).map(x => x[3]))]; }
// 학과 d를 여는 데 모자란 교실 종류 (아트홀은 대관으로도 된다) — 처음 교실 · 학과 열기 (v436)가 함께 쓴다
function schDpLack(s, sc, d) { return schDpRm(d).filter(k => !sc.rm.some(e => e[0] === k) && !(k === 'ah' && schHlOn(s, sc))); }
function schHlNeed(sc) { return schDpL(sc).some(d => schDpRm(d).includes('ah')) && !sc.rm.some(e => e[0] === 'ah'); }

// ── 처음 교실 ──
//   일반 교실은 반마다 하나, 나머지는 과목 시간을 한 주로 나눠서. 종류마다 그 학교 등급의 수준이고, 둘 이상이면 마지막 하나는 한 단계 낮다 (일반 교실은 모두 같게)
function schRmStart(sc) {
  const T = sc.fc || sc.t || schTier(sc), H = {}, C = SCH_RMC, L = [['of', T], ['po', T]], own = T > 2 || T === 2 && sc.fm >= C.hf;
  for (const d of schDpL(sc)) { const n = 3 * schNC(schSeats(sc, d), sc.cs); for (const x of schSbL(d)) H[x[3]] = (H[x[3]] || 0) + x[4] * n; }
  for (const k of SCH_RMO) {
    if (!H[k] || k === 'ah' && !own) continue; const n = k === 'cr' ? tcClsN(sc) : Math.max(1, Math.ceil(H[k] / (C.w * C.fl)));
    for (let i = 0; i < n; i++) L.push([k, k !== 'cr' && i && i === n - 1 ? Math.max(1, T - 1) : T]);
  }
  return L;
}

// ── 교실의 수준 ──
function schRmN(sc, k) { return sc.rm.filter(e => e[0] === k).length; }
function schRmLv(sc, k) { return sc.rm.reduce((a, e) => e[0] === k ? Math.max(a, e[1]) : a, 0); }
// 그 종류의 과목을 하는 곳의 수준: 가장 좋은 교실 · 빌린 아트홀. 없으면 일반 교실에서 하니 기본
function schRmLvS(s, sc, k) { return schRmLv(sc, k) || (k === 'ah' && schHlOn(s, sc) ? SCH_HL[vnK(sc.hl)][1] : 1); }
// 특기 k의 수업에서 시설 몫 (school.js schLm): 그 특기가 느는 과목들의 교실 — 시간 × 몫만큼
function schRmF(s, sc, k) {
  const F = SCH_LS.f; let w = 0, v = 0, a = 9, b = 0, bad = 0;
  for (const d of schDpL(sc)) for (const x of schSbL(d)) { const m = x[4] * schSbM(x, d, k); if (!m) continue; const l = schRmLvS(s, sc, x[3]), z = l === 1 && sc.rm.some(e => e[2] >= 100) && sc.rm.filter(e => e[0] === x[3]).every(e => e[2] >= 100) && schRmN(sc, x[3]) ? WR.bad : 1; /* v432: 못 쓰게 됐는데 고칠 돈이 없는 교실 */ if (z < 1) bad = 1; w += m; v += m * F[l] * z; a = Math.min(a, l); b = Math.max(b, l); }
  return !w ? 1 : a === b && !bad ? F[a] : v / w;
}
// 학교 시설을 한마디로 (종류마다 가장 좋은 교실의 가운데)
function schFcLv(sc) { const K = [...new Set(sc.rm.map(e => e[0]))]; return Math.max(1, Math.min(3, Math.round(K.reduce((a, k) => a + schRmLv(sc, k), 0) / Math.max(1, K.length)))); }
function schFcT(sc) { return `${SR_FC[schFcLv(sc)]} · ${sc.rm.length}실`; }
// 한 해 시설 유지 (만 원): 건물 + 교실 + 대관료
function schUp(s, sc) { return Math.round(schSz3(sc, schYr(s)) * SCH_RMC.b + sc.rm.reduce((a, e) => a + SCH_RM[e[0]].k * SCH_RMC.k[e[1]], 0) + (schHlOn(s, sc) ? schHlWon(s, sc.hl) : 0) + schDmUp(sc)); } // v433: 기숙사 건물

// ── 짓기 · 올리기 · 없애기 (교장 — 화면은 schui.js, 세계 교장은 v428) ──
//   바뀌면 수업 배율을 다시 센다
function schRmNew(s) { SCH_LM.delete(s.w); }
function schRmAdd(s, sc, k) { if (!SCH_RM[k] || SCH_RM[k].fix || k === 'ah' && schRmN(sc, 'ah')) return false; sc.rm.push([k, 1]); if (k === 'ah') delete sc.hl; schRmNew(s); return true; } // v427: 아트홀은 하나, 지으면 대관은 끝
function schRmUp(s, sc, i) { const e = sc.rm[i]; if (!e || e[1] >= 3) return false; e[1]++; e.length = 2; /* v432: 닳은 정도도 처음부터 */ schRmNew(s); return true; }
// 없앨 수 없는 까닭 (없앨 수 있으면 빈 글): 교무실 · 교장실 · 반마다 하나인 일반 교실 · 연 학과에 필요한 마지막 하나 (아트홀은 빌린 곳이 있으면 없앨 수 있다)
function schRmFix(s, sc, i) {
  const e = sc.rm[i], k = e && e[0]; if (!e) return '없는 교실'; if (SCH_RM[k].fix) return `${SCH_RM[k].n}은 없앨 수 없다`;
  if (k === 'cr') return schRmN(sc, 'cr') > Math.max(tcClsN(sc), schGrX(sc, 1) * schPl(sc).n, schGrX(sc, 1) * schPl(sc, 1).n) ? '' : '반마다 하나씩 있어야 한다'; // v428: 다음 요강의 반까지
  return schRmN(sc, k) > 1 || k === 'ah' && schHlOn(s, sc) || !schDpL(sc).some(d => schDpRm(d).includes(k)) ? '' : `${schDpL(sc).filter(d => schDpRm(d).includes(k)).map(d => d.n).join(' · ')}에 꼭 필요하다`;
}
function schRmDel(s, sc, i) { if (schRmFix(s, sc, i)) return false; sc.rm.splice(i, 1); schRmNew(s); return true; }

// ── v427: 교장이 학교 돈으로 (기획-v427.md) ──
// 선생님 수 (기간제까지)와 교무실 자리
function schTCnt(sc) { let n = sc.gt ? 1 : 0; for (const k in sc.T) n += sc.T[k].filter(Boolean).length; return n; }
function schOfCap(sc) { return SCH_RMC.of[schRmLv(sc, 'of') || 1]; }
function tcOfFull(sc) { return schTCnt(sc) >= schOfCap(sc); }
// 값 (만 원): l 1 짓기 · 2 · 3 그 수준으로 올리기 · 0 없애기
function schRmWon(k, l) { const R = SCH_RM[k]; return !l ? Math.round(R.c * SCH_RMC.del) : l === 1 ? R.c : R.u[l - 2]; }
function schRmWhy(sc, w, rp) { return sc.cls && !rp ? '문을 닫는 학교다' /* v437: 고치는 것만 */ : sc.br ? '학교 돈이 바닥났다' : schFcLeft(sc) < w ? '올해 시설 예산이 모자란다' : !sc.mo || sc.mo[0] < w ? '학교 돈이 모자란다' : ''; }
function schRmPay(sc, w) { sc.mo[0] -= w; sc.rc = (sc.rc || 0) + w; }
// op 'add' (x 종류) · 'up' · 'del' (x 자리) → 못 하면 까닭, 했으면 빈 글
function schRmBuy(s, sc, op, x) {
  const e = op === 'add' ? null : sc.rm[x], k = e ? e[0] : x; if (!SCH_RM[k] || op !== 'add' && !e) return '없는 교실'; const w = schRmWon(k, op === 'add' ? 1 : op === 'up' ? e[1] + 1 : 0);
  if (op === 'up' && e[1] >= 3) return '이미 최고급이다'; const y = op === 'del' ? schRmFix(s, sc, x) : schRmWhy(sc, w); if (y) return y;
  if (!(op === 'add' ? schRmAdd(s, sc, k) : op === 'up' ? schRmUp(s, sc, x) : schRmDel(s, sc, x))) return '할 수 없다'; schRmPay(sc, w); ttMoved(s); return '';
}
// 빌릴 곳을 고른다 (id가 없으면 빌리지 않는다)
function schHlSet(s, sc, id) { if (id) sc.hl = id; else delete sc.hl; schRmNew(s); ttMoved(s); }

// ── 아트홀 대관 ──
function schHlOn(s, sc) { return !!sc.hl && vnIs(s, sc.hl); }
function schHlWon(s, id) { return Math.round(SCH_HL[vnK(id)][0] * vnRM(s, id)); }
// 빌릴 수 있는 곳: 작은 네 크기 가운데 다닐 수 있는 거리 (company.js coDistAB — 같은 지역 · 서울과 경기 인천)
function schHlL(s, sc) { return Object.keys(SCH_HL).flatMap(k => vnLK(s, k)).filter(id => coDistAB(sc.rg, s.w.vn[id][0]) <= 1); }
//   세계 학교: 학교 등급에 맞는 수준이 되는 곳 가운데 가장 싼 곳 (돈이 바닥난 학교는 아무 데나 싼 곳). 그런 곳이 없으면 수준이 가장 높은 곳
function schHlPick(s, sc) {
  const T = sc.br ? 1 : schTier(sc), v = id => SCH_HL[vnK(id)][1], L = schHlL(s, sc); if (!L.length) return null;
  const m = Math.min(T, Math.max(...L.map(v))); return L.filter(id => v(id) >= m).sort((a, b) => schHlWon(s, a) - schHlWon(s, b) || (a < b ? -1 : 1))[0];
}
// 처음 · 해마다 1월 (npc.js wYear — 공연장이 닫히고 생긴 뒤): 아트홀이 있어야 하는데 자기 것도 빌린 것도 없는 학교가 빌린다. 빌린 곳이 문을 닫았으면 다른 곳을, 없으면 그해는 일반 교실에서
function schHlY(s) {
  if (!schOn(s)) return; let ch = 0;
  for (const sc of Object.values(s.w.S)) {
    if (!sc.rm) continue; if (!schHlNeed(sc)) { if (sc.hl) { delete sc.hl; ch = 1; } continue; } if (schHlOn(s, sc)) continue;
    if (!sc.hl && sc.pr && sc.pr[0] === s.me) continue; // v427: 플레이어 교장이 그만뒀다
    const was = sc.hl, id = schHlPick(s, sc); if (id) sc.hl = id; else delete sc.hl; if (was || id) ch = 1;
    if (was) schOpNews(s, sc, `빌려 쓰던 ${josa(vnN(was), '이가')} 문을 닫았다. ${id ? `공연 수업은 ${vnN(id)}에서 한다` : '빌릴 곳을 찾을 때까지 공연 수업은 일반 교실에서 한다'}.`);
  }
  if (ch) schRmNew(s);
}

// ── 화면 (검색 창의 학교 카드 · 학교 고르는 창 · 다니는 학교 창) ──
// [이름, '최고급 1 · 고급 2'] — 종류마다 한 줄
function schRmRows(s, sc) {
  const O = SCH_RMO.filter(k => sc.rm.some(e => e[0] === k)).map(k => [SCH_RM[k].n, [3, 2, 1].map(l => [l, sc.rm.filter(e => e[0] === k && e[1] === l).length]).filter(x => x[1]).map(x => `${SCH_RML[x[0]]} ${x[1]}`).join(' · ')]);
  if (schHlNeed(sc)) O.push([SCH_RM.ah.n, schHlOn(s, sc) ? `${vnN(sc.hl)} 대관 (${vnT(vnK(sc.hl)).seat.toLocaleString()}석)` : '없음']);
  return O;
}
function schRmChips(s, sc) { return `<div class="hsa-chips">${schRmRows(s, sc).map(([n, v]) => `<span class="hsa-chip"><i>${U.esc(n)}</i>${U.esc(v)}</span>`).join('')}</div>`; }
// 공연장 카드 (venue.js vnHTML)에: 그곳을 빌려 쓰는 학교
function schHlOf(s, id) { return schOn(s) ? Object.values(s.w.S).filter(sc => sc.hl === id) : []; }
