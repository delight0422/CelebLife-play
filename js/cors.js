// ───── v477 (16): 회사 연구 개발 (기획-v477~485-계획서.md) ─────
// 사용자 (2026-12-25): "연구 개념은 다른 회사들에도 도입하면 좋을 거 같음. 원본 특기+지능+성실성 정도에 영향을 받도록" · "한번에 하는 과제는 연구실 수만큼 … 연구하는 사람 수+질에 따라 속도는 당연히 연구마다 차등을"
// 사용자 (2026-12-28): "예산에 따라 담당자를 더 많이 쓸 수 있고 연구 속도는 담당자 수치 합에 영향을 크게 받도록" · "기술적인 연구 위주로"
//   방: R = { k: 'lab', tf 쓰는 회사, lv 설비 1~3 (연구할 수 있는 단계), rs { cur 지금 과제, t [담당 번호 — 플레이어는 s.me], bd 예산 단계 0~4, nx [다음 과제 — 둘까지] } }
//   회사: t.f[f].rs = { lv { 과제: 끝낸 단계 }, p { 과제 + 단계 (gd2): 쌓은 양 } } — 방을 허물거나 과제를 바꿔도 남는다
//     v478: mt { 낡는 과제: 낡는 달 (달력 달 — lead.js ldCal) } · on { 켜고 끄는 과제: 1 }
//   담당은 늘 coRsT로 읽는다 (떠난 사람 · 본부장 · 휴직한 사람을 읽을 때 거른다 — 나가는 길이 많아 나갈 때마다 빼지 않는다)
// CORS: seat 크기마다 자리 · n 예산 단계마다 쓸 수 있는 담당 · w 한 달 예산 (만 원 — 연구실마다) · nd 단계마다 드는 양 · sp 한 사람이 한 달에 쌓는 양 [바탕, 더, 곡선] · sk 특기의 몫 (나머지는 지능 · 성실성 반씩) · fit [안 맞는 직무, 맞는 직무, 플레이어 · 누구나] · tal 재능을 모를 때 · nx 예약 수 · st 플레이어가 받는 스트레스 · wk 담당이 본업에서 맡는 양 (v478) · re 낡는 과제를 다시 연구할 때 드는 양 · rw 낡기 몇 달 전부터 다시 연구하나
const CORS = { seat: [0, 2, 4, 6], n: [0, 1, 2, 4, 6], w: [0, 150, 400, 1000, 1800], nd: [0, 45, 90, 180], sp: [1, 5, 1.6], sk: 0.5, fit: [0.8, 1.2, 1], tal: 45, nx: 2, st: 0.8, wk: 2 / 3, re: 30, rw: 12, mv: [0.15, 24] };
//   v484: mv 연구 담당이 옮긴 회사가 얻는 진도 (그 과제 한 단계의 몫) · 떠난 뒤 이만큼 (달) 안에 자리를 잡을 때
const CORS_BN = ['없음', '최소', '보통', '넉넉', '집중'], CORS_R0 = Object.freeze({ cur: null, t: Object.freeze([]), bd: 0, nx: Object.freeze([]) });
// 과제: n 이름 · e 무엇이 좋아지나 · fs 회사 · cm 같은 사옥이면 함께 쓴다 · j 맞는 직무 (비면 누구나) · k 플레이어가 쓰는 특기 (가장 잘하는 것) · m 단계마다 배수 (mx · cg · cc는 더하는 값) · a 단계마다 더하는 점수
//   v478: yr 낡는 과제 (몇 해 뒤 효과가 사라지나) · up 켜고 끄는 과제 (켜 둔 동안 달마다 드는 만 원) — 둘은 한 단계뿐이다
const CORS_K = {
  wk: { n: '업무 시스템', e: '스태프가 맡는 양 ↑', fs: ['music', 'vidol', 'mcn', 'video', 'anime', 'label', 'sf'], cm: 1, j: [], k: ['biz'], m: [1, 1.05, 1.11, 1.2] },
  gd: { n: '굿즈 개발', e: '굿즈 수입 ↑', fs: ['music', 'vidol', 'mcn', 'anime'], cm: 1, j: ['mkt'], k: ['biz'], m: [1, 1.04, 1.09, 1.16] },
  // v479: 기획사
  cp: { n: '작곡 도구', e: 'A&R이 모으는 곡 · 프로듀서가 맡는 팀 ↑', ef: { label: 'A&R이 모으는 곡 ↑' }, fs: ['music', 'label'], j: ['prod', 'anr'], k: ['compose'], m: [1, 1.05, 1.12, 1.25] },
  sg: { n: '무대 기술', e: '콘서트 관객 · 열기 ↑', fs: ['music'], j: ['live', 'trainer'], k: ['direct', 'vocal'], m: [1, 1.04, 1.09, 1.16], a: [0, 1, 2, 4] },
  mx: { n: '녹음 · 믹싱 기술', e: '앨범 완성도 ↑', fs: ['music', 'label'], j: ['prod', 'anr'], k: ['compose'], yr: 4, m: [0, 2] },
  fp: { n: '팬 플랫폼', e: '공백기에 떠나는 팬 ↓', fs: ['music'], j: ['mkt'], k: ['biz'], up: 100, m: [1, 0.85] },
  // v480: 버츄얼 아이돌 · 레이블 · MCN
  l3: { n: '3D 라이브', e: '라이브 성적 · 새 구독자 ↑', fs: ['vidol'], j: ['trainer', 'tmgr'], k: ['dance', 'direct'], m: [1, 1.04, 1.09, 1.16], a: [0, 1, 2, 4] },
  cb: { n: '합동 방송 시스템', e: '기수끼리 나뉘는 시청자 ↓', fs: ['vidol'], j: ['trainer', 'tmgr'], k: ['variety', 'biz'], m: [1, 1.08, 1.18, 1.32] },
  av: { n: '아바타 기술', e: '아바타 제작비 ↓ · 시청자 ↑', fs: ['vidol'], j: ['trainer', 'tmgr'], k: ['art', 'edit'], yr: 3, m: [1, 0.91], a: [0, 0.6] },
  ps: { n: '공연 음향', e: '공연 관객 ↑', fs: ['label'], j: ['live', 'trainer'], k: ['direct', 'vocal'], m: [1, 1.04, 1.09, 1.16] },
  et: { n: '편집 도구', e: '편집자가 맡는 편수 ↑', fs: ['mcn'], j: ['edit'], k: ['edit'], m: [1, 1.05, 1.12, 1.25] },
  ad: { n: '광고 매칭 시스템', e: '광고 수익 ↑', fs: ['mcn'], j: ['mkt'], k: ['biz'], m: [1, 1.04, 1.09, 1.16] },
  br: { n: '방송 장비', e: '채널이 크는 속도 ↑', fs: ['mcn'], j: ['edit'], k: ['edit'], yr: 3, m: [1, 1.09] },
  // v481: 영상 제작사 · 애니메이션 제작사 · 서치펌
  cg: { n: 'CG와 시각 효과', e: '작품 완성도 ↑', fs: ['video'], j: ['pd'], k: ['direct', 'art'], m: [0, 1, 2, 3] },
  pp: { n: '후반 작업', e: '제작비 ↓', fs: ['video'], j: ['pd'], k: ['edit', 'direct'], m: [1, 0.98, 0.96, 0.93] },
  cm: { n: '촬영 장비', e: '촬영 기간 ↓', fs: ['video'], j: ['pd'], k: ['direct'], yr: 4, m: [1, 0.91] },
  dr: { n: '작화 도구', e: '작화 기간 ↓', fs: ['anime'], j: ['pd'], k: ['art'], m: [1, 0.96, 0.91, 0.84] },
  pm: { n: '제작 관리 시스템', e: '제작비 ↓', fs: ['anime'], j: ['pd'], k: ['biz', 'direct'], m: [1, 0.98, 0.96, 0.93] },
  cc: { n: 'CG 합성', e: '작품 완성도 ↑', fs: ['anime'], j: ['pd'], k: ['art'], yr: 4, m: [0, 2] },
  db: { n: '인재 데이터베이스', e: '살펴보는 후보 ↑', fs: ['sf'], j: ['hf'], k: ['scout'], m: [1, 1.1, 1.25, 1.5] },
  tt: { n: '역량 검사 도구', e: '후보 실력을 보는 오차 ↓', fs: ['sf'], j: ['hf'], k: ['scout'], m: [1, 0.9, 0.78, 0.65] },
  ex: { n: '임원 인재 풀', e: '대표 · 본부장 의뢰 ↑', fs: ['sf'], j: ['hf'], k: ['scout', 'biz'], m: [1, 1.1, 1.25, 1.45] },
  // v484: 세계의 배우 소속사 · CP사 (내 회사에는 없는 분야)
  pf: { n: '프로필 영상 스튜디오', e: '소속 배우가 배역을 따는 힘 ↑', fs: ['actor'], j: ['mkt', 'cast'], k: ['direct'], m: [1, 1.06, 1.14, 1.25] },
  aa: { n: '연기 분석 장비', e: '소속 배우의 연기가 느는 속도 ↑', fs: ['actor'], j: ['trainer', 'tmgr'], k: ['acting'], yr: 4, m: [1, 1.09] },
  tn: { n: '번역 도구', e: '해외 연재 판권 수입 ↑', fs: ['cp'], j: ['mkt'], k: ['biz'], m: [1, 1.05, 1.12, 1.25] },
  wt: { n: '제작 도구', e: '연재 성적 ↑', fs: ['cp'], j: ['cast', 'mkt'], k: ['art'], yr: 3, m: [1, 1], a: [0, 0.6] },
};
const CORS_TL = { prod: 'cp', anr: 'cp', edit: 'et' }; // v479: 그 직무가 맡는 양을 늘리는 도구 (coRsE)

// ── 어느 회사의 연구실인가 · 끝낸 연구 ──
function coRsKs(f) { return Object.keys(CORS_K).filter(k => CORS_K[k].fs.includes(f)); }
function coRsFs(t, b) { return coBldFs(t, b).filter(f => coRsKs(f).length); }
function coRsF(t, b, R) { const L = coRsFs(t, b); return L.includes(R.tf) ? R.tf : L[0] || null; }
function coLabs(t, f) { const b = coBld(t, f), B = coBldB(t, b); return B ? B.rooms.filter(R => R.k === 'lab' && coRsF(t, b, R) === f) : []; }
function coRsR(R) { return R.rs || CORS_R0; }
function coRsRW(R) { return R.rs = R.rs || { cur: null, t: [], bd: 2, nx: [] }; }
function coRsEf(f, k) { const K = CORS_K[k]; return K.ef && K.ef[f] || K.e; } // v480: 회사마다 다른 효과 글 (레이블에는 사내 프로듀서가 없다 — 켄고 검수)
function coRsMx(k) { return CORS_K[k].m.length - 1; }
// 끝낸 단계 (공통 과제는 같은 사옥 회사들 가운데 가장 높은 것) · 그 단계의 배수
function coRs(s, f, k) {
  const t = coOn(s) ? coT(s) : null, K = CORS_K[k]; if (!t || !K || !t.f[f] || !K.fs.includes(f)) return 0;
  const v = g => { const A = t.f[g].rs, l = A && A.lv[k] || 0; return l && (K.yr ? ldCal(s) >= (A.mt || {})[k] : K.up && !(A.on || {})[k]) ? 0 : l; }; // v478: 낡은 것 · 꺼 둔 것은 0
  return K.cm ? Math.max(...coBldFs(t, coBld(t, f)).filter(g => K.fs.includes(g)).map(v)) : v(f);
}
// v478: 다시 연구할 수 없는 단계 (낡는 과제는 낡기 1년 전부터 다시, 켜고 끄는 과제는 꺼 두어도 끝낸 것)
function coRsDn(s, f, k) { const K = CORS_K[k], A = coT(s).f[f].rs; return K.yr ? A && A.lv[k] && A.mt[k] - ldCal(s) > CORS.rw ? 1 : 0 : K.up ? A && A.lv[k] || 0 : coRs(s, f, k); }
function coRsM(s, f, k) { return CORS_K[k].m[coRs(s, f, k)]; }
// v481: 영상 · 애니 — 완성도에 더하는 점수 · 기간의 배수 · 내는 제작비의 배수 (예산은 그대로 — 수입의 바탕이라) / 서치펌 (내 서치펌이 맡은 의뢰만 — searchfirm.js SFK)
function coRsPq(s, P) { return coRsM(s, coPF(P), coPF(P) === 'anime' ? 'cc' : 'cg'); }
function coRsPt(s, P) { return coRsM(s, coPF(P), coPF(P) === 'anime' ? 'dr' : 'cm'); }
function coRsPay(s, P, b) { return Math.round((b != null ? b : P.bud || 0) * coRsM(s, coPF(P), coPF(P) === 'anime' ? 'pm' : 'pp') / 1e4) * 1e4; }
function coRsSf(s, k, x) { return k === SFK ? coRsM(s, 'sf', x) : CORS_K[x].m[wcoRs(s, k, x)]; }
function coRsA(s, f, k) { return CORS_K[k].a[coRs(s, f, k)]; } // v479
function coRsN(k, lv) { return CORS_K[k].yr || CORS_K[k].up ? CORS_K[k].n : `${CORS_K[k].n} ${lv}단계`; }

// ── 담당 ──
function coRsCap(R) { return Math.min(CORS.seat[R.w] || 0, CORS.n[coRsR(R).bd] || 0); }
function coRsMeOn(s, t) { return !coAway(s) && coWayHas(t, 'rsch') && slotsOn(s, 'c_agency') > 0; }
function coRsOk(s, t, f, id) {
  if (id === s.me) return !coCeo(t, f) && coRsMeOn(s, t) ? me(s) : null;
  const x = s.people[id], C = coCeo(t, f); return x && x.alive !== false && x.co && x.co.role === 'staff' && x.co.job && !x.co.hdv && t.staff.includes(id) && coStaffF(t, x) === f && !(C && C.id === id) && !milOn(s, id, x) ? x : null;
}
// 담당 (앉은 차례대로). all이 아니면 예산과 자리가 허락하는 사람까지만 — 넘치면 뒤에 앉은 사람부터 쉰다
function coRsT(s, t, f, R, all) { const L = coRsR(R).t.map(id => coRsOk(s, t, f, id)).filter(Boolean); return all ? L : L.slice(0, coRsCap(R)); }
function coRsSk(s, x, k) { if (x.id === s.me) return Math.max(...CORS_K[k].k.map(z => lv(x, z))); const c = x.co, j = c.job; return j === 'trainer' ? teachLv(x, c.k) : j === 'tmgr' ? cuPV(x) : j === 'edit' ? lv(x, 'edit') : j === 'prod' ? lv(x, 'compose') : coHeadLv(x); }
// 한 사람이 한 달에 쌓는 양 (과제를 안 주면 직무와 상관없이)
function coRsQ(s, x, k) {
  const T = x.tal || {}, g = v => v == null ? CORS.tal : v, K = k && CORS_K[k], a = K ? coRsSk(s, x, k) : x.id === s.me ? lv(x, 'biz') : coRsSk(s, x, k), u = U.clamp((a * CORS.sk + (g(T.intel) + g(T.grit)) / 2 * (1 - CORS.sk)) / 100, 0, 1);
  return (CORS.sp[0] + CORS.sp[1] * Math.pow(u, CORS.sp[2])) * (!K || x.id === s.me || !K.j.length ? CORS.fit[2] : K.j.includes(x.co.job) ? CORS.fit[1] : CORS.fit[0]);
}
function coRsWhat(s, t, f, id) { const R = coLabs(t, f).find(R => coRsT(s, t, f, R, true).some(x => x.id === id)), k = R && coRsR(R).cur; return k ? coRsN(k, coRsTo(s, f, R, k, 0)) : R ? coRoomName(t, coBld(t, f), R) : ''; } // v485: 그 사람이 하는 연구 (과제를 기다리거나 예산이 줄어 쉬면 연구실 이름)
function coRsRate(s, t, f, R, k) { return Math.round(coRsT(s, t, f, R).reduce((a, x) => a + coRsV(s, x, k), 0) * 100) / 100; } // 쌓은 양과 같은 자리까지 (남은 달이 어긋나지 않게 — 켄고 검수)
function coRsLeft(v, rate) { return rate > 0 ? Math.max(1, Math.ceil(v / rate - 1e-6)) : null; }
function coRsLeftN(n) { return n == null ? '-' : `${n}개월`; }

// ── 담당의 본업 (v478) ──
// 담당은 하던 일을 계속하고, 맡을 수 있는 양만 3분의 2로 준다 (연구가 도는 연구실에서 셈에 드는 사람만 — 과제가 없거나 예산 · 자본금이 모자라 쉬는 달은 그대로). 업무 시스템은 모든 스태프가 맡는 양을 늘린다
//   한도가 사람 수로 정해지는 곳은 모두 coRsE (유효 인원)로 나눈다. 연구도 업무 시스템도 없으면 사람 수와 같다
let CORS_IF = null; // 이 사람을 앉히면 본업이 어떻게 되나 볼 때 (담당 고르는 창)
function coRsIf(id, fn) { const p = CORS_IF; CORS_IF = id; try { return fn(); } finally { CORS_IF = p; } }
//   연구비는 앞 연구실부터 낸다 — 자본금이 한 곳 몫뿐이면 뒤 연구실은 쉰다. 달 처리하는 동안 (CORS_MO)은 그달 시작할 때 정한 연구실 그대로 (연구비를 내거나 과제를 마친 뒤에도 그달 본업은 줄어 있다 — 켄고 검수)
let CORS_MO = null;
function coRsGo(s, t, f) { const L = coLabs(t, f); if (CORS_MO) return L.filter(R => CORS_MO.has(R)); let m = L.length ? coM(t, f) : 0; return L.filter(R => { const Z = coRsR(R), c = coRsCost(R); if (!Z.cur || !Z.bd || m < c || !coRsT(s, t, f, R).length) return false; m -= c; return true; }); }
function coRsOn(s, t, f) { return coRsGo(s, t, f).flatMap(R => coRsT(s, t, f, R).map(x => x.id)); }
function coRsE(s, f, L) { const t = coT(s), on = coRsOn(s, t, f), tl = L.length && CORS_TL[(L[0].co || {}).job], m = coRsM(s, f, 'wk') * (tl ? coRsM(s, f, tl) : 1) /* v479 */, n = L.filter(x => x.id === CORS_IF || on.includes(x.id)).length; return n || m !== 1 ? (L.length - n + n * CORS.wk) * m : L.length; }
function coRsW(s, x) { return coRsE(s, coStaffF(coT(s), x), [x]); }
// 한 사람 몫: raw 사람 수로 나눈 값 · eff 유효 인원으로 나눈 값. 연구가 없으면 예전처럼 올림, 맡을 양이 줄면 올림보다 작아지지 않게, 늘면 그만큼 낮게
function coLoad(raw, eff) { return Math.abs(eff - raw) < 1e-9 ? Math.ceil(raw) : eff > raw ? Math.max(Math.ceil(raw), eff) : eff; }
// 그 사람 본업의 업무 과중 배수 (직무마다 쓰는 식 그대로 — A&R · 헤드헌터 · 기획 PD는 과중이 없다)
function coRsOv(s, x) {
  if (x.id === s.me) return 1; const t = coT(s), f = coStaffF(t, x), j = x.co.job;
  if (CO_OV_THR[j] != null) { const y = coTmPlan(s, t, f, j).T.find(z => z.L.includes(x)); return y ? coOverload(coTmPer(y), CO_OV_THR[j]) : 1; }
  if (j === 'trainer') return coTrOv(coTrTeamN(s, t, f, x.co.k, x));
  if (j === 'tmgr') return cuOv(cuCPer(s, t, f));
  if (j === 'cast') { const L = coStaff(s, 'cast', f), C = L.map(z => coCastCap(s, f, [z])), c = C.slice(); for (let a = (t.f[f].a1 || 0) - C.reduce((p, v) => p + v, 0); a > 0; a--) c[c.indexOf(Math.min(...c))]++; const i = L.indexOf(x); return i < 0 ? 1 : Math.max(CO_CAST.floor, 1 - CO_CAST.ov * (c[i] - C[i])); } // coAudSplit와 같은 차례 (다 차면 가장 적게 맡은 사람)
  if (j === 'edit' && EDX.on) { return coCrs(s).some(c => c.co && c.co.ed && c.co.ed[0] === x.id && pvV(c.co, 'm') === 'gr') ? edOv(EDX.cap, coRsW(s, x)) : 1; } // v501: 빠른 영상 업로드 채널 하나로 한 달 편수가 찬다
  return j === 'prod' ? pdCoOv(s, t, x) : 1;
}
function coRsV(s, x, k) { return coRsQ(s, x, k) * coRsOv(s, x); } // 한 달에 정말 쌓는 양
function coRsTx(s, x) { return coOn(s) && x.co && x.co.role === 'staff' && coRsOn(s, coT(s), coStaffF(coT(s), x)).includes(x.id) ? ' · 연구 담당' : ''; } // 스태프 줄

// ── 과제 고르기 ──
// 이 연구실에서 할 때의 단계: 끝낸 단계 + 앞에 있는 같은 과제 (지금 과제 · 앞선 예약) + 1
function coRsTo(s, f, R, k, i) { const Z = coRsR(R); return coRsDn(s, f, k) + 1 + (i > 0 ? [Z.cur].concat(Z.nx).slice(0, i).filter(x => x === k).length : 0); }
function coRsNd(t, f, k, lv) { return CORS_K[k].yr && ((t.f[f].rs || {}).mt || {})[k] != null ? CORS.re : CORS.nd[lv]; } // v478: 낡는 과제를 다시 할 때는 3분의 2
function coRsNeed(t, f, k, lv, first) { return coRsNd(t, f, k, lv) - (first ? ((t.f[f].rs || {}).p || {})[k + lv] || 0 : 0); } // 단계마다 따로 쌓는다 (함께 쓰던 회사가 떠나 단계가 내려가도 3단계 몫이 1단계로 바뀌지 않게 — 켄고 검수)
// 그 과제를 이미 하고 있는 다른 연구실 (공통 과제는 같은 사옥의 다른 회사 연구실까지)
function coRsAt(t, f, R, k) { return (CORS_K[k].cm ? coRsFs(t, coBld(t, f)) : [f]).flatMap(g => coLabs(t, g)).find(Q => Q !== R && [coRsR(Q).cur].concat(coRsR(Q).nx).includes(k)) || null; }
function coRsList(s, t, f, R, q) {
  const Z = coRsR(R), n = q ? 1 + Z.nx.length : 0, rate = {};
  return coRsKs(f).map(k => {
    const to = coRsTo(s, f, R, k, n), Q = coRsAt(t, f, R, k); if (to > coRsMx(k)) return null;
    const why = Q ? `${coRoomName(t, coBld(t, f), Q)}에서 연구하는 중` : !q && Z.cur === k ? '지금 연구하는 중' : to > R.lv ? `${CO_RLV_N[to]} 설비가 있어야 한다` : q && Z.nx.length >= CORS.nx ? `${CORS.nx}개까지 예약한다` : '';
    const first = to === coRsDn(s, f, k) + 1, nd = coRsNd(t, f, k, to), need = coRsNeed(t, f, k, to, first); rate[k] = coRsRate(s, t, f, R, k);
    return { k, to, nd, p: nd - need, left: coRsLeft(need, rate[k]), ok: !why, why };
  }).filter(Boolean);
}
function coRsPickable(s, t, f, R) { return coRsList(s, t, f, R).some(o => o.ok); }
// 예약한 것 가운데 이제 할 수 없는 것 (끝난 과제 · 설비가 모자란 단계)을 뺀다
function coRsCl(s, t, f, R) { const Z = R.rs; if (!Z) return; const L = Z.nx.slice(); Z.nx = []; for (const k of L) if (CORS_K[k] && CORS_K[k].fs.includes(f) && Z.nx.length < CORS.nx && coRsTo(s, f, R, k, 1 + Z.nx.length) <= Math.min(coRsMx(k), R.lv)) Z.nx.push(k); }
function coRsSet(s, t, f, R, k) { const o = coRsList(s, t, f, R).find(x => x.k === k); if (!o || !o.ok) return ''; const Z = coRsRW(R); Z.cur = k; const i = Z.nx.indexOf(k); if (i >= 0) Z.nx.splice(i, 1); coRsCl(s, t, f, R); return `${coRoomName(t, coBld(t, f), R)}에서 '${coRsN(k, o.to)}' 연구를 시작했다.`; }
function coRsAdd(s, t, f, R, k) { const o = coRsList(s, t, f, R, 1).find(x => x.k === k); if (!o || !o.ok) return ''; coRsRW(R).nx.push(k); return ''; }
function coRsBd(s, t, f, R, n) { coRsRW(R).bd = U.clamp(n, 0, Math.max(...CORS.n.map((v, i) => v <= CORS.seat[R.w] ? i : 0))); return ''; }
// ── v484: 연구 담당이 옮기면 ──
//   하던 과제를 적어 두고 (s.w.rq { 사람: [과제, 떠난 달, 떠난 회사, 그 분야] }), 같은 분야의 다른 회사에 자리를 잡으면 그 회사가 한 단계의 15%를 한 번 얻는다. 이미 끝낸 과제면 없다
function coRsLeft1(s, id, q, from) { const r = wOn(s) && s.w.P[id]; if (r && q && r.st !== 2 && id !== s.me) (s.w.rq = s.w.rq || {})[id] = [q, ldCal(s), from, from.startsWith('my:') ? from.slice(3) : WCO_MF[(wcoSlot(from) || {}).kd] || '']; }
function coRsQuit(s, t, id) { for (const f of coFields(t)) for (const R of coLabs(t, f)) if (R.rs && R.rs.t.includes(id)) { coRsLeft1(s, id, R.rs.cur, 'my:' + f); R.rs.t = R.rs.t.filter(z => z !== id); } } // 그만둔 바로 그때 (company.js coFire)
function coRsGive(s, A, q, to, nd) { const k = q + to; if (to >= CORS_K[q].m.length || !((A.p[k] || 0) < nd)) return false; A.p[k] = Math.min(nd - 0.01 /* 마무리는 연구실에서 */, Math.round(((A.p[k] || 0) + nd * CORS.mv[0]) * 100) / 100); return true; }
//   내 회사로 온 사람 (달마다 — coRsBegin)
function coRsCome(s, t) {
  const Q = wOn(s) && s.w.rq; if (!Q) return;
  for (const id of t.staff) { const e = Q[id], x = e && s.people[id], f = x && x.co && coStaffF(t, x), F = f && t.f[f]; if (!F) continue; delete Q[id]; if (e[2] === 'my:' + f || e[3] !== f || ldCal(s) - e[1] > CORS.mv[1] || !coRsKs(f).includes(e[0])) continue; const A = F.rs = F.rs || { lv: {}, p: {} }, to = coRsDn(s, f, e[0]) + 1; if (coRsGive(s, A, e[0], to, coRsNd(t, f, e[0], to))) addLog(s, `🔬 ${josa(x.name, '이가')} 전에 있던 회사에서 하던 '${CORS_K[e[0]].n}' 연구의 경험을 「${coFName(t, f)}」에 가져왔다.`, 'good', f); }
}
//   세계 회사가 그 과제에서 다음에 쌓을 단계 [단계, 드는 양] — 다 했거나 아직 낡지 않았으면 null · 진도 한 번
function wcoRsNx(s, c, q) { const A = c.rs || {}, K = CORS_K[q], l = (A.lv || {})[q] || 0, m = (A.mt || {})[q], to = K.yr ? (l && m - ldCal(s) > CORS.rw ? 9 : 1) : l + 1; return to < K.m.length ? [to, K.yr && m != null ? CORS.re : CORS.nd[to]] : null; }
function wcoRsPut(s, c, q) { const n = wcoRsNx(s, c, q); return !!n && coRsGive(s, c.rs = c.rs || { lv: {}, p: {}, mt: {}, on: {}, L: [] }, q, n[0], n[1]); }
//   세계 회사로 간 사람 (달마다 — wcoRsMonth)
function wcoRsCome(s, C) {
  const Q = s.w.rq; if (!Q) return; const c0 = ldCal(s);
  for (const id in Q) { const e = Q[id], r = s.w.P[id], x = s.people[id]; if (!r || r.st === 2 || c0 - e[1] > CORS.mv[1]) { delete Q[id]; continue; } if (x && x.co && x.co.role === 'staff') continue; // 내 회사로 온 사람은 위에서
    const k = r.ps && r.ps[4] || r.ag && r.tk && 'ag:' + r.ag, c = k && C[k]; if (!c || wcoMine(s, k)) continue; delete Q[id]; const f = wcoRsF(wcoSlot(k)), q = e[0]; if (k === e[2] || !f || e[3] !== f || !CORS_WF[f].includes(q)) continue;
    wcoRsPut(s, c, q); const F = e[2].startsWith('my:') && coOn(s) && coT(s).f[e[2].slice(3)]; if (F) F.rsx = [id, k, q, c0]; /* v485: 우리 연구를 하던 사람이 경쟁사에 (coRsEv) */ }
  if (!Object.keys(Q).length) delete s.w.rq;
}
// 하던 과제 · 예약이 아직 맞나 (켄고 검수): 사옥을 합치거나 나눠 함께 쓰는 단계가 바뀌면 끝난 과제 · 설비가 모자란 단계 · 다른 연구실이 하는 과제는 내려놓고 다음 예약으로 (달마다 · 이사 · 자회사 정리 뒤)
function coRsSync(s, t) {
  for (const b of coBlds(t)) {
    const D = [], dup = (f, k) => D.some(([g, z]) => z === k && (g === f || CORS_K[k].cm));
    for (const f of coRsFs(t, b)) for (const R of coLabs(t, f)) {
      const Z = R.rs; if (!Z) continue; Z.t = Z.t.filter(id => { if (id === s.me || t.staff.includes(id)) return true; coRsLeft1(s, id, Z.cur, 'my:' + f); return false; }); Z.nx = Z.nx.filter(k => !dup(f, k)); // v484: 회사를 떠난 담당
      if (Z.cur && (dup(f, Z.cur) || coRsTo(s, f, R, Z.cur, 0) > Math.min(coRsMx(Z.cur), R.lv))) Z.cur = null;
      coRsCl(s, t, f, R); if (!Z.cur && Z.nx.length) { Z.cur = Z.nx.shift(); coRsCl(s, t, f, R); }
      for (const k of new Set([Z.cur].concat(Z.nx))) if (k) D.push([f, k]);
    }
  }
}
// 그 회사가 사옥을 떠날 때 (이사 · 자회사 정리): 두고 가는 연구실에는 과제 · 담당을 남기지 않는다
function coRsLeave(s, t, f) { for (const R of coLabs(t, f)) { coRsDrop(s, t, R); delete R.tf; delete R.rs; } }
// 담당 앉히기: 다른 연구실에 있던 사람은 거기서 빠진다. 앉은 차례대로 셈한다 (예산을 줄이면 나중에 앉은 사람부터 쉰다 — 플레이어도 같다). 플레이어를 앉히면 선택 활동 '연구 참여'도 함께 켜지고, 빼면 꺼진다
function coRsPut(s, t, f, R, ids) {
  const Z = coRsRW(R), had = Z.t.includes(s.me), on = ids.includes(s.me); Z.t = [];
  for (const g of coFields(t)) for (const Q of coLabs(t, g)) if (Q.rs) Q.rs.t = Q.rs.t.filter(id => !ids.includes(id));
  Z.t = ids.slice();
  if (on !== coWayHas(t, 'rsch') && (on || had)) { t.ways = (t.ways || []).filter(x => x !== 'rsch'); if (on) t.ways.push('rsch'); }
}
function coRsMeR(s, t) { for (const f of coOwnFs(t)) for (const R of coLabs(t, f)) if (coRsR(R).t.includes(s.me)) return { f, R }; return null; }
function coRsMeFree(s, t) { return coOwnFs(t).flatMap(f => coLabs(t, f).filter(R => coRsR(R).cur && coRsT(s, t, f, R).length < coRsCap(R)).map(R => ({ f, R }))); }
function coRsMeBusy(s, t) { const o = coRsMeR(s, t); return !!o && coRsRun(s, t, o.f, o.R) && coRsT(s, t, o.f, o.R).some(x => x.id === s.me); } // 이번 달 플레이어가 정말 연구하나 (예산이 없거나 돈이 모자라 쉬는 달에는 스트레스도 없다)
// 선택 활동 (company.js CO_WAYS 'rsch')
function coRsWayVis(s, t) { return coOwnFs(t).some(f => coLabs(t, f).length > 0); }
function coRsWayCan(s, t) { return coWayHas(t, 'rsch') ? coRsMeBusy(s, t) : coRsMeFree(s, t).length > 0; }
function coRsWaySet(s, t, v) { const o = v ? coRsMeFree(s, t)[0] : null; for (const g of coFields(t)) for (const R of coLabs(t, g)) if (R.rs) R.rs.t = R.rs.t.filter(id => id !== s.me); if (o) coRsRW(o.R).t = coRsT(s, t, o.f, o.R).map(x => x.id).concat(s.me); }
// 방을 허물 때: 쌓은 양은 회사에 남고, 거기 앉아 있던 플레이어는 쉰다
function coRsDrop(s, t, R) { if (R.k === 'lab' && coRsR(R).t.includes(s.me)) t.ways = (t.ways || []).filter(x => x !== 'rsch'); }

// ── 달마다 (company.js coMonth0) ──
function coRsCost(R) { return CORS.w[coRsR(R).bd] * 1e4; }
function coRsRun(s, t, f, R) { return coRsGo(s, t, f).includes(R) && (!!CORS_MO || coRsRate(s, t, f, R, coRsR(R).cur) > 0); } // 이번 달 연구가 도는가 (담당이 없거나 돈이 모자라면 쉰다 — 돈도 나가지 않는다)
//   v478: 달 처리 앞쪽 (스태프 월급을 낸 뒤 · 본업을 나누기 전)에 이달 도는 연구실을 정하고 연구비를 낸다 → 연구는 coRsMonth에서
function coRsBegin(s, t) {
  for (const f of coFields(t)) for (const k in (t.f[f].rs || {}).mt || {}) if (t.f[f].rs.mt[k] === ldCal(s)) addLog(s, `🔬 「${coFName(t, f)}」의 '${CORS_K[k].n}' 연구가 낡아 효과가 사라졌다.`, 'bad', f); // v478
  coRsCome(s, t); coRsSync(s, t); const M = new Set();
  for (const f of coFields(t)) { const L = coLabs(t, f).filter(R => coRsRun(s, t, f, R)); for (const R of L) { M.add(R); coOut(t, coRsCost(R), '연구비', f); } }
  CORS_MO = M;
}
function coRsMonth(s, t) {
  const o = !CORS_MO; if (o) coRsBegin(s, t);
  for (const f of coFields(t)) for (const R of coLabs(t, f)) {
    if (!CORS_MO.has(R) || !coRsR(R).cur) continue;
    const Z = R.rs, k = Z.cur, F = t.f[f], v = coRsRate(s, t, f, R, k), A = F.rs = F.rs || { lv: {}, p: {} };
    const to = coRsDn(s, f, k) + 1, q = k + to; A.p[q] = Math.round(((A.p[q] || 0) + v) * 100) / 100; if (A.p[q] >= coRsNd(t, f, k, to)) coRsDone(s, t, f, R);
  }
  coRsEv(s, t); if (o) CORS_MO = null; // v485: 연구실에서 생기는 일
}
function coRsDone(s, t, f, R) {
  const Z = R.rs, k = Z.cur, A = t.f[f].rs, K = CORS_K[k], to = coRsDn(s, f, k) + 1, nm = coRoomName(t, coBld(t, f), R); delete A.p[k + to]; A.lv[k] = to; Z.cur = null;
  if (K.yr) { A.mt = A.mt || {}; A.mt[k] = Math.max(ldCal(s), A.mt[k] || 0) + K.yr * 12; } // v478: 낡기 전에 다시 하면 남은 달 위에 잇는다
  coRsCl(s, t, f, R); const nk = Z.nx.shift(); if (nk) Z.cur = nk;
  addLog(s, `🔬 「${coFName(t, f)}」 ${nm}에서 '${coRsN(k, to)}' 연구를 마쳤다.${nk ? ` 이어서 '${coRsN(nk, coRsTo(s, f, R, nk, 0))}' 연구를 시작한다.` : ''}`, 'good', f);
}
// v478: 켜 둔 연구의 한 달 운영비 (company.js coFixed · coMonth0) · 켜고 끄기
function coRsUp(t, f) { const A = t.f[f] && t.f[f].rs; return A && A.on ? Object.keys(A.on).reduce((a, k) => a + (CORS_K[k] && CORS_K[k].up || 0) * 1e4, 0) : 0; }
function coRsSw(s, t, f, k, v) { const A = t.f[f].rs; if (!A || !A.lv[k] || !CORS_K[k].up) return ''; A.on = A.on || {}; if (v) A.on[k] = 1; else delete A.on[k]; return ''; }
// ── v482: 연구를 고르는 성향 (전문 CEO — v483부터 세계 회사도) ──
//   bd 새 과제에 쓰는 예산 단계 · w 과제 무게 (없으면 1) · hi 높은 단계일수록 · yr 낡는 과제 배수. 성향은 worldco.js WCO_TD
const CORS_TD = {
  tr: { bd: 2, w: { cp: 3, br: 3, aa: 3, av: 2 } }, st: { bd: 3, w: { gd: 3, ad: 3, sg: 3, pf: 3, tn: 3, ps: 2, l3: 2 } }, lo: { bd: 1, w: { wk: 3, pp: 3, pm: 3 } }, ag: { bd: 4, w: {}, hi: 1 },
  ql: { bd: 3, w: { mx: 3, cg: 3, cc: 3, aa: 3, wt: 3, l3: 2 } }, td: { bd: 2, w: {}, yr: 3 }, sf: { bd: 1, w: { wk: 4 } }, lg: { bd: 2, w: {} },
}, CORS_CEO = { ln: [0, 1, 2, 3], c: 3, m: 24, solo: ['pd', 'anr', 'hf'] }; // 전문 CEO: ln 크기마다 연구실 수 · 방 값의 c배 + 꼭 나가는 돈 m달치가 있을 때만 짓는다 · solo 혼자뿐이면 되도록 연구에 앉히지 않는 직무 (과중 대신 맡는 양이 주는 직무)
function coRsTdW(td, k, to) { const T = CORS_TD[td] || CORS_TD.lg; return (T.w[k] || 1) * (T.hi ? to : 1) * (T.yr && CORS_K[k].yr ? T.yr : 1); }
// 담당 고르기: 앉아 있던 사람은 본업이 과중이면 내려놓고, 남은 자리에 그 과제를 잘하는 사람부터 — 앉혀도 그 연구실 사람들의 본업이 과중이 아닐 때만
function coRsCeoT(s, t, f, R) {
  const Z = R.rs, k = Z.cur, n = coRsCap(R), p = id => coRsOk(s, t, f, id), busy = new Set(coLabs(t, f).filter(Q => Q !== R).flatMap(Q => coRsR(Q).t));
  Z.t = Z.t.filter(id => id !== s.me && p(id)).slice(0, n); for (const id of Z.t.slice()) if (coRsOv(s, p(id)) < 1) Z.t = Z.t.filter(q => q !== id);
  const solo = x => CORS_CEO.solo.includes(x.co.job) && coStaff(s, x.co.job, f).length < 2, L = t.staff.filter(id => !busy.has(id) && !Z.t.includes(id)).map(p).filter(Boolean).map(x => ({ x, q: coRsQ(s, x, k) })).sort((a, b) => b.q - a.q).map(o => o.x);
  for (const last of [false, true]) { if (last && Z.t.length) break; for (const x of L) { if (Z.t.length >= n) break; if (solo(x) !== last || !coRsIf(x.id, () => Z.t.map(p).concat(x).every(y => coRsOv(s, y) >= 1))) continue; Z.t.push(x.id); if (last) break; } }
}
// 전문 CEO의 한 달 (company.js coCeoMonth): 꼭 나가는 돈 몇 달치 (ceoRes)를 남기고, 남는 돈의 열두 달치 안에서 예산을 정한다. 모자라면 쉰다 (쌓은 양은 남는다). 하던 과제와 담당은 이어 간다
function coRsCeo(s, t, f, C) {
  const L = coLabs(t, f), A = t.f[f].rs, td = ceoTd(s, C) || 'lg', T = CORS_TD[td] || CORS_TD.lg; if (!L.length && !(A && A.lv)) return;
  for (const R of L) if (coRsR(R).t.includes(s.me)) { coRsDrop(s, t, R); R.rs.t = R.rs.t.filter(id => id !== s.me); } // CEO에게 맡기면 플레이어는 '연구 참여'에서 빠진다 (켄고 검수)
  let m = coShortF(t) === f ? 0 : (coM(t, f) - coFixed(s, t, f) * ceoRes(s, C)) / 12;
  if (A) for (const k in A.lv) if (CORS_K[k] && CORS_K[k].up && A.lv[k]) { const c = CORS_K[k].up * 1e4, on = (A.on || {})[k]; if (on && m <= 0) coRsSw(s, t, f, k, 0); else if (!on && m >= c && coGroupsF(t, f).some(g => g.debuted)) { coRsSw(s, t, f, k, 1); m -= c; } }
  for (const R of L) {
    const Z = coRsRW(R), c = n => CORS.w[n] * 1e4; let bd = 0; for (let i = 1; i <= T.bd; i++) if (CORS.n[i] <= CORS.seat[R.w] && c(i) <= m) bd = i;
    if (!Z.cur || !Z.bd || c(Z.bd) > m) Z.bd = bd; if (!Z.bd) continue;
    if (!Z.cur) {
      const O = coRsList(s, t, f, R).filter(o => o.ok); if (!O.length) { Z.t = []; continue; } const o = U.wpick(O, o => coRsTdW(td, o.k, o.to));
      Z.t = []; coRsSet(s, t, f, R, o.k); coRsCeoT(s, t, f, R); if (!Z.t.length) { Z.cur = null; continue; }
      const nm = coRsN(o.k, o.to), w = `담당 ${Z.t.length}명 · 한 달 연구비 ${fmtWon(coRsCost(R))}`; ceoRepAdd(s, { f, ic: '🔬', t: `'${nm}' 연구 시작`, res: w, rows: [], net: 0, rep: 0, log: `CEO가 '${nm}' 연구를 시작했다. (${w})` });
    } else { if (calM(s) === 0) Z.t = []; coRsCeoT(s, t, f, R); }
    if (Z.t.length) m -= coRsCost(R);
  }
}
// 전문 CEO가 연구실을 짓거나 설비를 올린다 (company.js ceoManage — 사옥 주인 회사만)
function coRsCeoLab(s, t, f) {
  if (coBld(t, f) !== f || !coRsKs(f).length) return ''; const L = coLabs(t, f), ok = c => coM(t, f) > c * CORS_CEO.c + coFixed(s, t, f) * CORS_CEO.m;
  const Q = L.find(R => !coRsR(R).cur && R.lv < 3 && !coRsPickable(s, t, f, R) && coRsList(s, t, f, R).some(o => o.to > R.lv)); if (Q) return ok(coUpgCost(Q)) ? coUpg(s, t, f, Q) : '';
  if (L.length >= CORS_CEO.ln[coTier(t, f)] || L.some(R => !coRsR(R).cur)) return '';
  const on = new Set(L.flatMap(R => coRsR(R).t)), n = t.staff.filter(id => !on.has(id) && coRsOk(s, t, f, id) && coRsIf(id, () => coRsOv(s, s.people[id])) >= 1).length; if (n < CORS.n[2] || !coRsPickable(s, t, f, { k: 'lab', w: 1, lv: 3 }) /* 남은 과제가 없으면 */) return '';
  for (let w = coTier(t, f) > 2 && n >= 4 ? 2 : 1; w > 0; w--) if (coBldSpot(coBldB(t, f), w) && ok(coRoomVal('lab', w, 1))) return coBuild(s, t, f, 'lab', w, undefined, undefined, undefined, f);
  return '';
}
// ── v482: 회사의 연구를 넘기고 받는 꼴 (CEO로 맡을 때 · 돌려줄 때 · 자녀에게 넘길 때 — worldco.js wcoTake · wcoGive) ──
//   세계 회사의 연구 s.w.C[k].rs = { lv, p, mt, on (회사의 기록 그대로), L 연구실마다 { w 칸, g 설비, cur, t, bd, nx } }. 낡는 달은 달력 달이라 다음 세대에도 그대로
function coRsPack(s, t, f) {
  const A = t.f[f].rs || {}, c = o => Object.assign({}, o), L = coLabs(t, f).map(R => { const Z = coRsR(R); return { w: R.w, g: R.lv, cur: Z.cur, t: coRsT(s, t, f, R, true).map(x => x.id).filter(id => id !== s.me), bd: Z.bd, nx: Z.nx.slice() }; }).concat((t.f[f].rsK || []).map(z => Object.assign({}, z, { t: z.t.filter(id => id !== s.me && coRsOk(s, t, f, id)) })) /* v484: 그동안 떠난 담당은 빼고 (켄고 검수) */); // rsK: 사옥이 좁아 못 들인 연구실 (coBldMigrate — 켄고 검수)
  return L.length || Object.keys(A.lv || {}).length || Object.keys(A.p || {}).length ? { lv: c(A.lv), p: c(A.p), mt: c(A.mt), on: c(A.on), L } : null;
}
function coRsUnpack(t, f, o) { if (!o) return; t.f[f].rs = { lv: o.lv || {}, p: o.p || {}, mt: o.mt || {}, on: o.on || {} }; if (o.L && o.L.length) t.f[f].rsL = o.L; } // 연구실은 사옥을 만들 때 (coBldMigrate)
function coRsRooms(t, fs) { const O = []; for (const f of fs) { for (const z of t.f[f].rsL || []) O.push({ k: 'lab', w: z.w, lv: z.g, tf: f, rs: { cur: z.cur || null, t: z.t.slice(), bd: z.bd, nx: (z.nx || []).slice() } }); delete t.f[f].rsL; } return O; }

// 빨간 점: 과제가 없는 연구실이 있고 고를 과제가 있을 때
function coRsDot(s, t, f) { return !coCeo(t, f) && coLabs(t, f).some(R => !coRsR(R).cur && coRsPickable(s, t, f, R)); }

// ── '연구' 탭 ──
function coRsJobN(s, x) { return x.id === s.me ? '플레이어' : coStaffN(x); }
function coRsBtn(o, ro, c) { return `<button type="button" class="${c || 'btn sm'}" data-act="${UI.acts.push(o) - 1}"${o.ok && !ro ? '' : ' disabled'}>${U.esc(o.n)}</button>`; }
function coRsBuildOpts(s, t, f) { const b = coBld(t, f); return [1, 2, 3].map(w => ({ btn: `${w}칸`, on: true, ok: !!coBldSpot(coBldB(t, b), w), run: s => { fireEvent(s, 'co_build_lv', { b, k: 'lab', w, f }); return ''; } })); }
function coTabRs(s, t, f) {
  const b = coBld(t, f), L = coLabs(t, f), ro = coAway(s) || !!coCeo(t, f), bc = !!coCeo(t, b), A = t.f[f].rs || { lv: {} }, D = coRsKs(f).map(k => [k, CORS_K[k].yr || CORS_K[k].up ? A.lv[k] || 0 : coRs(s, f, k)]).filter(x => x[1] > 0), cost = L.filter(R => coRsRun(s, t, f, R)).reduce((a, R) => a + coRsCost(R), 0);
  let h = `<div class="sp-k four">${[['연구실', `${L.length}곳`], ['연구 중', `${L.filter(R => coRsRun(s, t, f, R)).length}건`], ['끝낸 연구', `${D.length}개`], ['한 달 연구비', fmtWon(cost + coRsUp(t, f))]].map(([a, v]) => `<div><i>${a}</i><b>${v}</b></div>`).join('')}</div>`;
  for (const R of L) {
    const Z = coRsR(R), T = coRsT(s, t, f, R, true), n = coRsCap(R), k = Z.cur, to = k ? coRsTo(s, f, R, k, 0) : 0, nd = k ? coRsNd(t, f, k, to) : 0, p = k ? nd - coRsNeed(t, f, k, to, 1) : 0, rate = k ? coRsRate(s, t, f, R, k) : 0, left = k ? coRsLeft(nd - p, rate) : null, poor = k && rate > 0 && coM(t, f) < coRsCost(R), pick = coRsPickable(s, t, f, R), q = coRsList(s, t, f, R, 1).some(o => o.ok), go = (ev, d) => s => { fireEvent(s, ev, Object.assign({ f, rid: R.id }, d)); return ''; };
    h += `<div class="rs-lab"><div class="rs-h"><b>${U.esc(coRoomName(t, b, R))}</b><span>${R.w}칸 · ${CO_RLV_N[R.lv]} 설비</span></div>`
      + `<div class="rs-now"><b>${k ? U.esc(coRsN(k, to)) : '과제 없음'}</b>${k ? `<span>${Math.floor(p)} / ${nd} · ${poor ? '자본금이 모자라 멈춤' : left == null ? '담당이 없어 멈춤' : `${left}개월 남음`}</span>` : ''}${coRsBtn({ n: k ? '과제 바꾸기' : '과제 고르기', t: '과제 고르기', ok: pick, run: go('co_rs_pick') }, ro, k ? 'btn sm' : 'btn sm primary')}</div>${k ? `<div class="bar"><i style="width:${U.clamp(Math.round(p / nd * 100), 0, 100)}%"></i></div>` : ''}`
      + `<div class="tt-bar rs-bd"><b>예산</b><span class="tt-sg">${CORS_BN.map((w, i) => coRsBtn({ n: w, t: '연구 예산', ok: CORS.n[i] <= CORS.seat[R.w], run: s => coRsBd(s, coT(s), f, R, i) }, ro, `ap-tab${Z.bd === i ? ' on' : ''}`)).join('')}</span><span>한 달 ${fmtWon(coRsCost(R))}</span></div>`
      + `<table class="hsa-t rs-t"><tr><th>담당 ${Math.min(T.length, n)} / ${n}명</th><th>직무</th><th>한 달에 쌓는 양</th><th class="hsa-bt">${coRsBtn({ n: '담당 고르기', t: '담당 고르기', ok: n > 0, run: go('co_rs_team') }, ro)}</th></tr>${T.map((x, i) => `<tr${i >= n ? ' class="rs-off"' : ''}><td><button type="button" class="tt-tn" data-pinfo="${x.id}">${U.esc(x.name)}</button></td><td>${U.esc(coRsJobN(s, x))}</td><td>${i >= n ? '쉬는 중' : coRsV(s, x, k).toFixed(1)}</td><td>${i < n && coRsOv(s, x) < 1 ? `<span class="tag neg">${CO_OV_W}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="4">아직 없음</td></tr>'}</table>`
      + `<div class="tt-bar rs-nx"><b>다음 과제</b>${Z.nx.map((z, i) => `<span class="rs-c">${U.esc(coRsN(z, coRsTo(s, f, R, z, i + 1)))}${coRsBtn({ n: '빼기', t: '예약 빼기', ok: true, run: s => { const Q = coRsRW(R); Q.nx.splice(i, 1); coRsCl(s, coT(s), f, R); return ''; } }, ro, 'rs-x')}</span>`).join('') || '<span>없음</span>'}${k ? coRsBtn({ n: '예약하기', t: '다음 과제 예약', ok: q, run: go('co_rs_pick', { q: 1 }) }, ro) : ''}</div></div>`;
  }
  if (!L.length) h += '<div class="empty">연구실이 없다.</div>';
  if (!bc && !ro) h += actRow({ emo: '🔬', t: '연구실 짓기', h: '', ok: true, opts: coRsBuildOpts(s, t, f) });
  if (D.length) h += `<div class="sec-h">끝낸 연구</div><table class="hsa-t"><tr><th>과제</th><th>단계</th><th>효과</th></tr>${D.map(([k, v]) => `<tr><td><b>${U.esc(CORS_K[k].n)}</b>${A.lv[k] === v ? '' : ' · 같은 사옥 회사의 연구'}</td><td>${coRsStTx(s, t, f, k, v, ro)}</td><td>${U.esc(coRsEf(f, k))}</td></tr>`).join('')}</table>`;
  return h;
}
// v478: 끝낸 연구의 '단계' 칸 — 단계 과제 2 / 3 · 낡는 과제 낡는 달 · 켜고 끄는 과제 단추와 한 달 운영비
function coRsStTx(s, t, f, k, v, ro) {
  const K = CORS_K[k], A = t.f[f].rs || {}; if (!K.yr && !K.up) return `${v} / ${coRsMx(k)}`;
  if (K.yr) { const m = A.mt[k] - ldCal(s), c = A.mt[k] - 1; /* 효과가 있는 마지막 달 */ return m > 0 ? `${Math.floor(c / 12)}년 ${c % 12 + 1}월까지` : '낡음'; }
  const on = !!(A.on || {})[k]; return `${coRsBtn({ n: '켜기', t: K.n, ok: true, run: s => coRsSw(s, coT(s), f, k, 1) }, ro, `ap-tab${on ? ' on' : ''}`)} ${coRsBtn({ n: '끄기', t: K.n, ok: true, run: s => coRsSw(s, coT(s), f, k, 0) }, ro, `ap-tab${on ? '' : ' on'}`)} 한 달 ${fmtWon(K.up * 1e4)}`;
}
// 연구실 방에서 할 일 (company.js coRoomActs)
function coRsActs(s, t, b, R) {
  const f = coRsF(t, b, R); if (!f || coCeo(t, f)) return []; const Z = coRsR(R), k = Z.cur, pick = coRsPickable(s, t, f, R), n = coRsCap(R);
  return [{ now: !k && pick, emo: '🔬', t: k ? '과제 바꾸기' : '과제 고르기', h: '', sub: k ? coRsN(k, coRsTo(s, f, R, k, 0)) : '', ok: pick, why: pick ? '' : '지금 고를 과제가 없다', btn: '고르기', run: s => { fireEvent(s, 'co_rs_pick', { f, rid: R.id }); return ''; } },
    { emo: '👥', t: '담당 고르기', h: '', sub: `${coRsT(s, t, f, R).length} / ${n}명`, ok: n > 0, why: n > 0 ? '' : '예산이 없다', btn: '고르기', run: s => { fireEvent(s, 'co_rs_team', { f, rid: R.id }); return ''; } },
    { emo: '📋', t: '연구 탭 열기', h: '', sub: '', ok: true, btn: '열기', ui: () => { UI.coF = f; UI.coTab = 'res'; UI.coGrp = null; openPanel('company'); } }];
}
function coRsD(s, d) { const t = coT(s), R = t.f[d.f] && coRoomById(t, coBld(t, d.f), d.rid); return R && R.k === 'lab' && coRsF(t, coBld(t, d.f), R) === d.f && !coCeo(t, d.f) ? { t, R } : null; }
E({
  id: 'co_rs_pick', cat: '연구', tag: 'career',
  title: (s, d) => { const o = coRsD(s, d); return `${d.q ? '다음 과제' : '연구할 과제'}${o ? ` · ${coRoomName(o.t, coBld(o.t, d.f), o.R)}` : ''}`; },
  cond: s => coOn(s),
  init(s, d) { const o = coRsD(s, d); if (!o || !coRsList(s, o.t, d.f, o.R, d.q).length) d.skip = true; },
  text: () => '',
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), [['n', '과제'], ['to', '단계'], ['e', '효과'], ['nd', '드는 양'], ['left', '지금 담당으로'], ['why', '']], d.q ? '예약하기' : '연구하기'); },
  ch: (s, d) => { const o = coRsD(s, d); return (o ? coRsList(s, o.t, d.f, o.R, d.q) : []).map(z => ({ t: coRsN(z.k, z.to), ok: () => z.ok, row: { n: [CORS_K[z.k].n, CORS_K[z.k].n], to: [z.to, CORS_K[z.k].yr || CORS_K[z.k].up ? '-' : `${z.to}단계`], e: [coRsEf(d.f, z.k), coRsEf(d.f, z.k)], nd: [z.nd, z.p > 0 ? `${Math.floor(z.p)} / ${z.nd}` : String(z.nd)], left: [z.left == null ? 999 : z.left, coRsLeftN(z.left)], why: [z.why, z.why] }, f: s => { const q = coRsD(s, d); return q ? (d.q ? coRsAdd : coRsSet)(s, q.t, d.f, q.R, z.k) : ''; } })).concat([{ t: '닫기', no: 1, f: () => '' }]); },
});
// 선택 활동 '연구 참여'를 켤 때 앉을 연구실이 여럿이면 고른다
E({
  id: 'co_rs_me', cat: '연구', tag: 'career', title: () => '연구 참여',
  cond: s => coOn(s),
  init(s, d) { if (!coRsMeFree(s, coT(s)).length) d.skip = true; },
  text: () => '',
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), [['n', '연구실'], ['k', '과제'], ['m', '담당']], '이 연구실에 앉기'); },
  ch: s => { const t = coT(s), many = coOwnFs(t).length > 1; return coRsMeFree(s, t).map(({ f, R }) => { const n = `${many ? `「${coFName(t, f)}」 ` : ''}${coRoomName(t, coBld(t, f), R)}`, k = coRsN(R.rs.cur, coRsTo(s, f, R, R.rs.cur, 0)), m = coRsT(s, t, f, R).length; return { t: n, row: { n: [n, n], k: [k, k], m: [m, `${m} / ${coRsCap(R)}명`] }, f: s => { coRsPut(s, t, f, R, coRsT(s, t, f, R).map(x => x.id).concat(s.me)); return ''; } }; }).concat([{ t: '닫기', no: 1, f: () => '' }]); },
});
// 담당이 될 수 있는 사람 (플레이어는 선택 활동 '연구 참여' 자리가 있을 때)
function coRsPool(s, t, f) { const L = coStaff(s, null, f).filter(x => coRsOk(s, t, f, x.id)); return coAway(s) || coCeo(t, f) ? L : [me(s)].concat(L); }
function coRsWhere(t, f, id) { const b = coBld(t, f), R = coLabs(t, f).find(R => coRsR(R).t.includes(id)); return R ? coRoomName(t, b, R) : ''; }
E({
  id: 'co_rs_team', cat: '연구', tag: 'career',
  title: (s, d) => { const o = coRsD(s, d); return `연구 담당${o ? ` · ${coRoomName(o.t, coBld(o.t, d.f), o.R)}` : ''}`; },
  cond: s => coOn(s),
  init(s, d) { const o = coRsD(s, d); if (!o || !coRsCap(o.R)) d.skip = true; },
  text: () => '',
  form: (s, d) => { const o = coRsD(s, d), on = coRsT(s, o.t, d.f, o.R).map(x => x.id); return coRsPool(s, o.t, d.f).map(x => ({ k: x.id, type: 'check', on: on.includes(x.id), label: x.name })); },
  tbl(s, d) {
    const o = coRsD(s, d), t = o.t, on = coRsT(s, t, d.f, o.R).map(x => x.id), k = coRsR(o.R).cur, wn = coPicks(s, t).filter(a => a.on).length, wy = coWayHas(t, 'rsch');
    return { cols: [['n', '이름'], ['j', '직무'], ['q', '한 달에 쌓는 양'], ['w', '본업'], ['at', '맡은 연구실']], rows: coRsPool(s, t, d.f).map(x => { const ov = coRsIf(x.id, () => coRsOv(s, x)), q = coRsQ(s, x, k) * ov, at = coRsWhere(t, d.f, x.id), no = x.id === s.me && (!slotsOn(s, 'c_agency') || !wy && wn >= CO_WAY_MAX); return { k: x.id, on: on.includes(x.id), ok: no ? false : undefined, cells: { n: [x.name, x.name], j: [coRsJobN(s, x), coRsJobN(s, x)], q: [q, q.toFixed(1)], w: [ov, ov < 1 ? CO_OV_W : '-'], at: [at, no ? (slotsOn(s, 'c_agency') ? `선택 활동 ${CO_WAY_MAX}가지를 이미 하는 중` : '회사 경영을 쉬는 중') : at || '-'] } }; }), sort: ['q', -1], cnt: { n: '고른 담당', u: '명', min: 0, max: coRsCap(o.R) }, hw: { tag: CO_FIELDS[d.f].n, t: `${coRoomName(t, coBld(t, d.f), o.R)}${k ? ` · ${coRsN(k, coRsTo(s, d.f, o.R, k, 0))}` : ''}`, cos: 'mature' } };
  },
  submitT: () => '이 사람들로 정하기', cancelT: () => '닫기', cancel: () => '',
  submit(s, d, v) {
    const o = coRsD(s, d); if (!o) return {}; const t = o.t, n = coRsCap(o.R), old = coRsR(o.R).t, ids = coRsPool(s, t, d.f).map(x => x.id).filter(id => v[id] && v[id] !== 'false');
    if (ids.length > n) return { err: `지금 예산과 자리로는 ${n}명까지예요` };
    if (ids.includes(s.me) && !coWayHas(t, 'rsch') && (!slotsOn(s, 'c_agency') || coPicks(s, t).filter(a => a.on).length >= CO_WAY_MAX)) return { err: `선택 활동은 ${CO_WAY_MAX}가지까지예요` };
    coRsPut(s, t, d.f, o.R, ids.sort((a, b) => (old.includes(a) ? old.indexOf(a) : 99) - (old.includes(b) ? old.indexOf(b) : 99))); return {};
  },
});
// 백과사전 (ui.js — 회사 대표 글)
const CORS_SD = [
  ['연구실', '사옥에 짓는 방. 빈 칸이 있으면 여러 개 지을 수 있다. 한 칸 2명 · 두 칸 4명 · 세 칸 6명까지 담당을 앉힌다. 설비가 기본이면 1단계, 좋은이면 2단계, 최고급이면 3단계까지 연구한다'],
  ['과제', '연구실마다 하나씩 연구한다. 같은 과제를 두 연구실에서 함께 하지는 못한다. 끝낸 단계의 효과는 계속 남고, 단계가 오를수록 효과가 더 크게 는다. 과제를 바꾸거나 연구실을 허물어도 쌓은 양은 회사에 남는다. 다음 과제는 둘까지 예약해 둘 수 있다'],
  ['연구 예산', () => `연구실마다 달마다 쓰는 돈이다. 장비와 프로그램 · 재료와 시험 제작 · 바깥에 맡기는 일에 쓴다. 예산이 클수록 함께 연구할 수 있는 담당이 는다 (${CORS_BN.map((n, i) => i ? `${n} ${CORS.n[i]}명 · ${fmtWon(CORS.w[i] * 1e4)}` : '').filter(Boolean).join(' / ')}). 과제가 없거나 담당이 없거나 자본금이 모자라면 그달은 쉬고 돈도 나가지 않는다`],
  ['연구 속도', '담당이 한 달에 쌓는 양을 모두 더한 만큼 나아간다. 한 사람이 쌓는 양은 원래 하는 일의 특기가 절반, 지능과 성실성이 나머지 절반이고, 높을수록 가파르게 는다. 과제에 맞는 직무면 더 빠르고 아니면 느리다'],
  ['연구 담당', '그 회사의 스태프가 맡는다. 본부장 · CEO · 군 복무로 쉬는 사람은 맡을 수 없다. 한 사람은 한 연구실에만 앉는다. 예산을 줄여 담당이 넘치면 나중에 앉은 사람부터 쉰다. 대표는 선택 활동 \'연구 참여\'로 직접 앉는다'],
  ['담당의 본업', '담당은 하던 일을 계속하고, 맡을 수 있는 양만 3분의 2로 준다 (마케터 · 공연 기획자는 맡는 일, 트레이너는 가르치는 사람, 트레이닝 매니저는 맡는 연습생, 캐스팅 디렉터는 1차에서 보는 지원자, 편집자는 맡는 편수, 사내 프로듀서는 맡는 팀, A&R은 듣고 올리는 곡, 헤드헌터는 맡는 의뢰). 기획 PD가 담당이면 그때 시작하는 작품의 촬영 · 작화 기간이 길어진다. 본업이 업무 과중에 걸리면 연구도 같은 만큼 느려진다. 연구가 쉬는 달에는 본업도 줄지 않는다'],
  ['연구실에서 생기는 일', '여러 회사를 모두 합쳐 반 년에 한 번까지 생긴다. 지능과 성실성이 높은 담당이 둘 이상이면 진도가 한 번에 오르기도 하고, 담당의 절반 이상이 본업 과중이면 깎이기도 한다. 연구하던 사람이 경쟁사로 옮겼거나 불만이 큰 담당이 있으면 자료가 새어 나갔다는 의혹이 생긴다. 정말 새어 나갔으면 그 회사의 같은 연구가 빨라진다'],
  ['연구 담당이 옮기면', '같은 분야의 다른 회사로 옮기면 그 회사가 그 과제 한 단계의 15%만큼 진도를 한 번 얻는다. 내 회사로 온 스태프도 같다. 이미 끝낸 과제면 얻지 않는다'],
  ['공통 과제', '같은 사옥을 쓰는 회사들은 업무 시스템과 굿즈 개발을 함께 쓴다. 사옥을 나가면 자기 회사가 끝낸 것만 남는다'],
  ['업무 시스템', '사내 전산과 일정 · 자료 관리. 스태프 한 명이 맡을 수 있는 양이 는다. 어느 회사나 연구할 수 있고, 맞는 직무가 따로 없어 누구나 같은 빠르기로 연구한다'],
  ['굿즈 개발', '응원봉 같은 상품의 설계와 제작 기술. 굿즈로 버는 돈이 는다. 맞는 직무는 마케터다'],
];
function coRsSD() { return CORS_SD.map(([n, x]) => [n, typeof x === 'function' ? x() : x]); }

// ───── v483: 세계 회사의 연구 ─────
// 플레이어에게는 보이지 않는다 (사용자 2026-12-28: "보여줄 이유도 없는 거 같고 안 보이는 게 더 현실적"). 기록 s.w.C[k].rs는 coRsPack과 같은 꼴 — CEO로 맡으면 그대로 내 회사로
//   담당은 그 회사의 실제 스태프 가운데 팀 일에 여유가 있는 사람만 (팀이 바빠지면 본업으로 돌아간다 — 그래서 뽑는 기준은 그대로). 대표 · 본부장 · 플레이어는 하지 않는다. 본업은 내 회사처럼 3분의 2
//   효과를 이을 세계 쪽 식이 있는 과제만 (CORS_WF): 음악 기획사의 굿즈 개발은 세계에 따로 셈하는 굿즈 수입이 없어 고르지 않는다. 합동 방송 시스템은 단체곡이 겹칠 때 나뉘는 구독자에
//   CORS_W: ln 크기마다 연구실 한도 · lo 이만큼 (고정비 달치 · 제작사는 한 단계 작은 작품 제작비)은 남긴다 · hi 이보다 많은 돈과 지난해 영업이익을 yr달에 나눠 쓴다 (유지비 · 운영비 · 연구비 모두) · c 짓는 값의 몇 배가 있어야 짓나
const CORS_W = { ln: [0, 1, 2, 3], lo: 12, hi: 24, yr: 36, c: CORS_CEO.c };
const CORS_WF = { music: ['wk', 'cp', 'sg', 'mx', 'fp'], vidol: ['wk', 'gd', 'l3', 'cb', 'av'], mcn: ['wk', 'gd', 'et', 'ad', 'br'], video: ['wk', 'cg', 'pp', 'cm'], anime: ['wk', 'gd', 'dr', 'pm', 'cc'], sf: ['wk', 'db', 'tt', 'ex'], actor: ['wk', 'pf', 'aa'], cp: ['wk', 'tn', 'wt'] }; // v484: actor · cp
function wcoRsF(sl) { const f = sl && !sl.o.off && wcoMoneyOK(sl) ? WCO_MF[sl.kd] : null; return f && CORS_WF[f] ? f : null; }
// 끝낸 단계 · 그 단계의 값 (연구가 없는 회사 · 내가 맡은 회사 · 모르는 이름은 0단계 값). key는 회사 이름이나 자리 열쇠
function wcoRsC(s, k) { return k && s.w && s.w.C ? s.w.C[k] : null; } // 새 세계를 만드는 동안에는 회사 명단이 아직 없다
function wcoRs(s, k, q) { const c = wcoOn(s) && wcoRsC(s, k), A = c && c.rs, l = A && A.lv[q] || 0, K = CORS_K[q]; return !l || (K.yr ? ldCal(s) >= (A.mt || {})[q] : K.up && !(A.on || {})[q]) ? 0 : l; }
function wcoRsM(s, key, q) { return CORS_K[q].m[key && wcoOn(s) ? wcoRs(s, wcoKeyC(s, key), q) : 0]; }
function wcoRsA(s, key, q) { return (CORS_K[q].a || [])[key && wcoOn(s) ? wcoRs(s, wcoKeyC(s, key), q) : 0] || 0; }
// ── 본업: 한 사람이 맡는 일 · 유효 인원 ──
function wcoRsWk(s, k, tl) { return wcoRsM(s, k, 'wk') * (tl ? wcoRsM(s, k, tl) : 1); }
function wcoRsOn(c, id) { return !!(c && c.rs && c.rs.L && c.rs.L.some(z => z.cur && z.bd && z.t.includes(id))); }
function wcoRsLo(c, ids) { return c && c.rs ? ids.filter(id => wcoRsOn(c, id)).length * (1 - CORS.wk) : 0; } // 연구하느라 본업에서 빠진 일손
function wcoRsE(s, k, n, ids, tl) { return (n - wcoRsLo(wcoRsC(s, k), ids)) * wcoRsWk(s, k, tl); } // n 일손 (플레이어까지) · ids 그 가운데 세계 사람
function wcoRsTr(s, id, tk) { return tpTrIds(s.tp.at && s.tp.at[id], tk).filter(i => { const r = s.w.P[i]; return r && r.ag === id && r.tk === tk && r.st !== 2; }); }
// 사람마다 맡는 수: 팀이 맡는 수 (n × 유효 인원, 소수는 버림)를 앞사람부터 (연구하지 않는 사람 · 잘하는 사람 차례)
function wcoRsCap(n, N, E) { if (Math.abs(E - N) < 1e-9 || !N) return () => n; const T = Math.max(N, Math.floor(E * n + 1e-9)); return i => Math.floor(T / N) + (i < T % N ? 1 : 0); }
function wcoRsGi(s, k, c, sl, g) { return g.startsWith('tr:') ? wcoRsTr(s, sl.o.id, g.slice(3)) : g === 'xt' ? cuWIds(s, k) : g === 'xp' ? pdWIds(s, k) : g === 'xe' ? edWIds(s, k) : wcoTeam(s, c, g); } // 그 팀의 세계 사람 모두 (worldco.js wcoStLoose)
function wcoRsSort(c, ids, sk) { const on = id => wcoRsOn(c, id) ? 1 : 0; return ids.slice().sort((a, b) => on(a) - on(b) || sk(b) - sk(a)); }
// A&R 팀이 이달 남기는 곡 (내 회사 coStkKeep과 같은 식 — 소수는 달마다 정해 둔 값으로). 연구도 도구도 없으면 null (예전 식)
function wcoRsKeep(s, k, ids, up, me) { const n = ids.length + (me ? 1 : 0) /* 플레이어도 함께 고르면 */, m = n ? wcoRsE(s, k, n, ids, 'cp') / n : 1; return Math.abs(m - 1) < 1e-9 ? null : Math.floor((n > 1 ? Math.max(1, Math.round(up / 2)) : 1) * m + hashN(`${k}:${s.t}`) % 100 / 100); }
// 기획 PD (플레이어가 맡았다 돌려준 사람만 있다)가 연구하면 만드는 기간이 길어진다
function wcoRsPd(s, k) { const c = wcoRsC(s, k), L = c && c.xd && c.rs ? wcoXIds(s, k, c).filter(e => e[0] === 'xd').map(e => e[1]) : []; return L.length ? L.length / (L.length - wcoRsLo(c, L)) : 1; }
// ── 돈 ──
function wcoRsUp(c) { return c.rs ? c.rs.L.reduce((a, z) => a + coRoomUpOf('lab', z.w, z.g), 0) + Object.keys(c.rs.on || {}).reduce((a, q) => a + (c.rs.on[q] ? (CORS_K[q].up || 0) * 1e4 : 0), 0) : 0; } // 연구실 유지비 · 켜 둔 과제의 운영비 (worldco.js wcoFixed)
// 한 달에 연구에 쓸 수 있는 돈 (유지비 · 운영비까지). 0이면 쉰다: 빚 · 긴축 · 파산 위기 · 적자가 이어질 때 · 남길 돈이 모자랄 때
function wcoRsLim(s, k, c, sl) {
  if (wcoStFw(s, k, c, sl) == null || c.pf || (s.w.cq || []).some(q => q[0] === k)) return 0;
  const F = Math.max(1, wcoFixed(s, k) - wcoRsUp(c)), M = c.m - (c.tx || 0), B = sl.kd === 'prod' ? V_KIND.drama.bud[sl.t - 1] : sl.kd === 'ani' ? A_KIND.tv.bud[sl.t - 1] : 0, lo = Math.max(CORS_W.lo * F, B), hi = Math.max(CORS_W.hi * F, B);
  return M < ((c.dl || 0) >= 2 ? hi : lo) ? 0 : Math.max(0, Math.min((M - lo) / 12, (Math.max(0, c.ly || 0) + Math.max(0, M - hi)) / CORS_W.yr));
}
// ── 담당 ──
// 연구할 수 있는 스태프: 팀마다 { g 칸, job 직무, L 사람들, n 일손 (플레이어까지), need 일의 양 (몇 사람 몫) }
function wcoRsTm(s, k, c, sl) {
  const O = [], seats = wcoSeatsOf(sl), wk = wcoRsWk(s, k), add = (g, job, L, need, n) => { if (L.length) O.push({ g, job, L, n: n == null ? L.length : n, need }); };
  if (seats.includes('mk')) { const L = wcoTeam(s, c, 'mk'); add('mk', 'mkt', L, wcoMkItems(s, k) / (CO_OV_THR.mkt * wk), wcoMkN(s, k, L)); }
  if (seats.includes('hh')) add('hh', 'cast', wcoTeam(s, c, 'hh'), wcoCsLoad(s, k) / (CO_CAST.cap * wk));
  if (sl.kd === 'sf') add('hf', 'hf', wcoTeam(s, c, 'hf'), sfQs(s, k).length / (SF.cap * wk), sfHn(s, k));
  if (warOn(sl)) { const L = warHr(s, k); add('al', 'anr', L, L.length - Math.floor(L.length / 2) * (1 - CORS.wk)); } // A&R은 과중이 없다 — 팀의 절반까지 (그만큼 남기는 곡이 준다)
  if (c.xt) add('xt', 'tmgr', cuWIds(s, k), cuWNeed(s, k, null, true));
  if (c.xp) add('xp', 'prod', pdWIds(s, k), ldGrps(s, k).length / (PDX.n * wcoRsWk(s, k, 'cp')));
  if (c.xe && edKd(s, k)) { const R = edCRs(s, k), gr = R.filter(x => x.gr), H = new Set(gr.map(x => x.H.ed && x.H.ed[0])), L = edWIds(s, k), lo = Math.floor(EDX.cap * wcoRsWk(s, k, 'et') * CORS.wk + 1e-9); add('xe', 'edit', L.filter(id => !H.has(id) && edLoad(R.filter(x => x.H.ed && x.H.ed[0] === id)) <= lo /* v501: 연구를 해도 지금 맡은 채널이 그대로 들어가는 사람만 */), gr.length + edLoad(R.filter(x => !x.gr)) / (EDX.cap * wcoRsWk(s, k, 'et')), edWN(s, k)); } // 빠른 영상 업로드를 맡은 편집자는 빼고
  if (c.xd) { const L = wcoXIds(s, k, c).filter(e => e[0] === 'xd' && !milOn(s, e[1])).map(e => e[1]); add('xd', 'pd', L, 0); }
  if (trKd(sl.kd) && k.startsWith('ag:') && tpOn(s) && s.tp.at && s.tp.at[sl.o.id]) { const LN = tpLearnN(s, sl.o), id = sl.o.id; for (const tk of Object.keys(s.tp.at[id])) add('tr:' + tk, 'trainer', wcoRsTr(s, id, tk).filter(i => tpTrOk(s, s.w.P[i]) && !milOn(s, i, s.w.P[i])), (LN[tk] || 0) / (CO_TR_OV.n * wk), tpTrN(s, id, tk)); }
  return O;
}
// 한 사람이 한 달에 쌓는 양 (내 회사 coRsQ와 같은 식 — 세계 기록으로)
function wcoRsSk(s, id, e, kd) {
  const v = z => wcoLv(s, id, z), j = e.job; if (j === 'pd') return Math.max(...CO_PD_KS.map(z => z === 'script' ? v('scout') * EAR_W + v(z) * (1 - EAR_W) : v('scout') * 0.8 + v(z) * 0.2));
  return j === 'trainer' ? tpTeach(s.w.P[id], e.g.slice(3)) : j === 'tmgr' ? cuWMgV(s, id, kd) : j === 'anr' ? warLv(s, id) : v(j === 'edit' ? 'edit' : j === 'prod' ? 'compose' : j === 'mkt' ? 'biz' : 'scout');
}
function wcoRsQ(s, id, e, q, kd) {
  const r = s.w.P[id], x = s.people[id], K = CORS_K[q], T = x && x.tal || r.tl && wTalR(s, r) || {}, g = v => v == null ? CORS.tal : v, u = U.clamp((wcoRsSk(s, id, e, kd) * CORS.sk + (g(T.intel) + g(T.grit)) / 2 * (1 - CORS.sk)) / 100, 0, 1);
  return (CORS.sp[0] + CORS.sp[1] * Math.pow(u, CORS.sp[2])) * (!K.j.length ? CORS.fit[2] : K.j.includes(e.job) ? CORS.fit[1] : CORS.fit[0]);
}
// 담당: 하던 사람은 팀이 바쁘지 않으면 그대로, 빈자리에 그 과제를 잘하는 사람부터. 돌려주는 값: 사람 번호 → 그 사람의 팀
function wcoRsTeam(s, k, c, sl, z, M) {
  const by = new Map(), on = {}, busy = new Set(); for (const e of M) for (const id of e.L) if (!by.has(id)) by.set(id, e); const n = Math.min(CORS.seat[z.w], CORS.n[z.bd]);
  for (const y of c.rs.L) if (y !== z) for (const id of y.t) { const e = by.get(id); if (!e) continue; busy.add(id); if (y.cur && y.bd) on[e.g] = (on[e.g] || 0) + 1; }
  const T = [], put = id => { const e = by.get(id); if (!e || busy.has(id) || T.length >= n || T.includes(id)) return; const u = (on[e.g] || 0) + 1; if (e.n - u * (1 - CORS.wk) < e.need - 1e-9) return; on[e.g] = u; T.push(id); };
  z.t.forEach(put); if (T.length < n) [...by.keys()].filter(id => !T.includes(id)).map(id => [id, wcoRsQ(s, id, by.get(id), z.cur, sl.kd)]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).forEach(e => put(e[0]));
  z.t = T; return by;
}
// 고를 수 있는 과제 [과제, 단계]: 다른 연구실이 하지 않는 것 (낡는 과제는 낡기 1년 전부터 다시)
function wcoRsOpt(s, c, f, z) {
  const A = c.rs, o = []; for (const q of CORS_WF[f]) { if (A.L.some(y => y !== z && y.cur === q)) continue; const K = CORS_K[q], l = A.lv[q] || 0, to = K.yr ? (l && A.mt[q] - ldCal(s) > CORS.rw ? 9 : 1) : l + 1; if (to < K.m.length) o.push([q, to]); }
  return o;
}
// ── 달마다 (worldco.js wcoMonth — 회사 돈 뒤) ── 세계 번호 · 달로 정한 난수 (게임 난수의 차례를 밀지 않는다)
function wcoRsMonth(s, C) {
  for (const k in C) if (C[k].rs && !wcoMine(s, k)) for (const z of C[k].rs.L) z.t = z.t.filter(id => { const r = s.w.P[id]; if (r && r.st !== 2 && (r.ps && r.ps[4] === k || r.ag && 'ag:' + r.ag === k)) return true; coRsLeft1(s, id, z.cur, k); return false; }); // v484: 회사를 떠난 담당
  wcoRsCome(s, C);
  npcSeeded(`${s.w.id}:rs:${ldCal(s)}`, () => { for (const k in C) { const sl = wcoSlot(k), f = wcoRsF(sl); if (f && !wcoMine(s, k) && C[k].m != null && !C[k].nw && (C[k].rs || calM(s) === 0)) wcoRsM1(s, k, C[k], sl, f); } });
}
function wcoRsM1(s, k, c, sl, f) {
  const jan = calM(s) === 0, lim = wcoRsLim(s, k, c, sl); if (jan) wcoRsLab(s, k, c, sl, f, lim);
  const A = c.rs, T = CORS_TD[c.td] || CORS_TD.lg; if (!A) return; A.on = A.on || {}; A.mt = A.mt || {};
  for (const q in A.lv) if (CORS_K[q].up && A.lv[q]) { if (!lim) delete A.on[q]; else if (jan && lim >= wcoRsUp(c) + CORS_K[q].up * 1e4) A.on[q] = 1; } // 켜고 끄는 과제 (운영비는 고정비에)
  let m = lim - wcoRsUp(c), M = null;
  for (const z of A.L) {
    if (!lim) { z.bd = 0; continue; } // 쉰다 (쌓은 양 · 담당은 남는다)
    if (z.cur && (!CORS_WF[f].includes(z.cur) || !wcoRsOpt(s, c, f, z).some(e => e[0] === z.cur && e[1] <= z.g))) z.cur = null; // 플레이어가 돌려준 회사의 과제 가운데 세계에 효과가 없는 것 · 설비가 모자란 것
    z.bd = 0; for (let i = 1; i <= T.bd; i++) if (CORS.n[i] <= CORS.seat[z.w] && CORS.w[i] * 1e4 <= m) z.bd = i; if (!z.bd) continue;
    if (!z.cur) { const O = wcoRsOpt(s, c, f, z).filter(e => e[1] <= z.g), nx = z.nx || []; while (nx.length && !z.cur) { const q = nx.shift(); if (O.some(e => e[0] === q)) z.cur = q; } if (!z.cur && O.length) z.cur = U.wpick(O, e => coRsTdW(c.td, e[0], e[1]))[0]; z.t = []; if (!z.cur) { z.bd = 0; continue; } }
    M = M || wcoRsTm(s, k, c, sl); const by = wcoRsTeam(s, k, c, sl, z, M); if (!z.t.length) { z.bd = 0; continue; } while (z.bd > 1 && CORS.n[z.bd - 1] >= z.t.length) z.bd--; // 앉힐 사람만큼만 낸다
    const q = z.cur, K = CORS_K[q], to = K.yr ? 1 : (A.lv[q] || 0) + 1, w = CORS.w[z.bd] * 1e4; wcoPay(c, w, true); m -= w;
    A.p[q + to] = Math.round(((A.p[q + to] || 0) + z.t.reduce((a, id) => a + wcoRsQ(s, id, by.get(id), q, sl.kd), 0)) * 100) / 100; if (A.p[q + to] < (K.yr && A.mt[q] != null ? CORS.re : CORS.nd[to])) continue;
    delete A.p[q + to]; A.lv[q] = to; if (K.yr) A.mt[q] = Math.max(ldCal(s), A.mt[q] || 0) + K.yr * 12; if (K.up) A.on[q] = 1; z.cur = null;
  }
}
// 1월: 연구실을 하나 두거나 설비를 올린다. 쓸 돈이 없거나 할 연구가 남지 않으면 하나 닫는다 (쌓은 양 · 끝낸 연구는 남는다)
function wcoRsLab(s, k, c, sl, f, lim) {
  const L = c.rs ? c.rs.L : [], T = CORS_TD[c.td] || CORS_TD.lg, up = wcoRsUp(c), one = CORS.w[1] * 1e4, V = (w, g) => coRoomVal('lab', w, g), Up = (w, g) => coRoomUpOf('lab', w, g);
  while (L.length > CORS_W.ln[sl.t]) L.pop(); if (!lim) { L.pop(); return; }
  { const i = L.length > 1 || !CORS_WF[f].some(q => CORS_K[q].yr) ? L.findIndex(z => !z.cur && !wcoRsOpt(s, c, f, z).length) : -1; if (i >= 0) { L.splice(i, 1); return; } } // 낡는 과제를 다시 할 하나는 둔다
  const F = wcoFixed(s, k), ok = (v, u) => c.m > v * CORS_W.c + F * CORS_W.hi && up + u + one * (L.length + 1) <= lim, z = L.find(z => { const O = z.cur || z.g > 2 ? [] : wcoRsOpt(s, c, f, z); return O.length && !O.some(e => e[1] <= z.g); }); // 설비가 모자라 할 과제가 없다
  if (z) { const v = V(z.w, z.g + 1) - V(z.w, z.g); if (z.g < sl.t && ok(v, Up(z.w, z.g + 1) - Up(z.w, z.g))) { wcoPay(c, v, true); z.g++; } return; }
  if (L.length >= CORS_W.ln[sl.t] || (c.dl || 0) >= 2 || L.some(z => !z.cur) || c.rs && !wcoRsOpt(s, c, f, null).some(e => !L.length || e[1] <= 1)) return; // 할 연구가 남았을 때만
  for (let w = Math.min(sl.t, Math.max(1, T.bd - 1)); w > 0; w--) if (ok(V(w, 1), Up(w, 1))) { wcoPay(c, V(w, 1), true); c.rs = c.rs || { lv: {}, p: {}, mt: {}, on: {}, L: [] }; c.rs.L.push({ w, g: 1, cur: null, t: [], bd: 0, nx: [] }); return; }
}

// ───── v485: 연구실에서 생기는 일 ─────
//   실제 사람과 회사로만 · 여러 회사를 운영해도 모두 합쳐 반 년에 한 번까지 (t.rse 다음에 생길 수 있는 달력 달). 연구 담당에게 온 이직 제의는 원래 있는 창 (review.js rv_keep)에
//   lk 자료 유출 의혹의 한 달 확률 [우리 연구를 하던 사람이 경쟁사에 있을 때 (옮긴 지 mv달 안), 불만이 큰 담당이 있을 때] · rl 정말 새어 나갔을 가능성 [옮긴 사람, 불만이 큰 담당 (+ 불만만큼)] · fee 조사 비용 (그 연구실 한 달 예산의 몇 배) · pay 합의금 (몇 배) · fd 밝혀낼 가능성 [바탕, 지능] · rd 설계를 바꾸면 잃는 진도 (그 단계의 몫) · tk 면담이 통할 가능성 [바탕, 설득, 사이]
//   br 뜻밖의 돌파구 [한 달 확률, 지능 · 성실성이 모두 이만큼인 담당이, 이만큼 있을 때, 오르는 진도] · er 시행착오 [한 달 확률, 본업이 과중인 담당의 몫, 깎이는 진도, 이만큼은 나아간 뒤]
const CORS_E = { cd: 6, lk: [0.3, 0.05], mv: 12, rl: [0.6, 0.25, 0.5], fee: 3, pay: 12, fd: [0.35, 0.5], rd: 0.2, tk: [0.4, 0.35, 0.3], br: [0.06, 70, 2, 0.25], er: [0.08, 0.5, 0.15, 0.3] };
function coRsPz(A, k, v) { A.p[k] = Math.round(Math.max(0, v) * 100) / 100; if (!A.p[k]) delete A.p[k]; }
function coRsAt1(s, t, f, R) { const q = coRsR(R).cur, to = q ? coRsDn(s, f, q) + 1 : 0, A = t.f[f].rs; return q && to < CORS_K[q].m.length && A ? { q, to, key: q + to, nd: coRsNd(t, f, q, to), p: A.p[q + to] || 0, A } : null; }
// 그 과제를 연구할 수 있는 같은 분야의 세계 회사 가운데 하나 (큰 회사일수록) — 없으면 의혹도 없다
function coRsRiv(s, f, q) {
  if (!wcoOn(s)) return null; const O = []; for (const k in s.w.C) { const sl = wcoSlot(k), g = wcoRsF(sl); if (g === f && (sl.mk || 'kr') === 'kr' && !wcoMine(s, k) && CORS_WF[g].includes(q) && wcoRsNx(s, s.w.C[k], q)) O.push([k, sl.t]); }
  return O.length ? U.wpick(O, e => e[1])[0] : null;
}
function coRsEv(s, t) {
  if (t.rse > ldCal(s)) return; const go = (id, d) => { t.rse = ldCal(s) + CORS_E.cd; const C = coCeo(t, d.f); if (!C && !coAway(s)) queueEv(s, id, 0, d, true); else if (id !== 'co_rs_leak') addLog(s, coRsNt(s, t, d), d.v > 0 ? 'good' : 'bad', d.f); else addLog(s, coRsLk(s, d, coM(t, d.f) >= d.fee ? 0 : 1), 'career', d.f); }; // CEO · 군 복무 중에는 창 없이
  for (const f of coFields(t)) for (const R of coLabs(t, f)) {
    if (!CORS_MO.has(R)) continue; const o = coRsAt1(s, t, f, R), T = o ? coRsT(s, t, f, R) : []; if (!T.length) continue; const E = CORS_E, d = { f, rid: R.id, q: o.q, to: o.to };
    // 자료 유출 의혹
    if (o.p > 0) {
      const X = t.f[f].rsx, xr = X && X[2] === o.q && ldCal(s) - X[3] <= E.mv && s.w.P[X[0]], in1 = xr && (xr.ps && xr.ps[4] === X[1] || xr.ag && 'ag:' + xr.ag === X[1]) && s.w.C[X[1]] && !wcoMine(s, X[1]);
      const bad = T.filter(x => x.id !== s.me && (rvC(s, x).d || 0) >= RV.gr.q[0]).sort((a, b) => rvC(s, b).d - rvC(s, a).d)[0], c = coRsCost(R);
      let k = null, x = null, rl = 0; if (in1 && U.chance(E.lk[0])) { k = X[1]; x = X[0]; rl = E.rl[0]; delete t.f[f].rsx; } else if (bad && U.chance(E.lk[1]) && (k = coRsRiv(s, f, o.q))) { x = bad.id; rl = E.rl[1] + E.rl[2] * rvCGr(s, bad); }
      if (k) { const p = me(s), I = p.tal && p.tal.intel; Object.assign(d, { k, x, ex: in1 && x === X[0] ? X[3] : null, rl: U.chance(rl), fee: c * E.fee, pay: c * E.pay, fd: U.clamp(E.fd[0] + E.fd[1] * (I == null ? CORS.tal : I) / 100, 0.05, 0.95), cut: Math.min(o.p, o.nd * E.rd) }); if (d.ex == null) d.tk = U.clamp(E.tk[0] + E.tk[1] * coPers(s, f) + E.tk[2] * ((bad.aff || 0) - 50) / 50, 0.05, 0.95); go('co_rs_leak', d); return; }
    }
    // 뜻밖의 돌파구
    const G = T.filter(x => x.tal && Math.min(x.tal.intel || 0, x.tal.grit || 0) >= E.br[1]); if (G.length >= E.br[2] && o.p < o.nd * (1 - E.br[3]) && U.chance(E.br[0])) { d.L = G.slice(0, 2).map(x => x.id); d.p = o.p; d.v = o.nd * E.br[3]; coRsPz(o.A, o.key, o.p + d.v); go('co_rs_note', d); return; }
    // 시행착오
    const V = T.filter(x => coRsOv(s, x) < 1); if (V.length && V.length >= T.length * E.er[1] && o.p >= o.nd * E.er[3] && U.chance(E.er[0])) { d.L = V.slice(0, 2).map(x => x.id); d.p = o.p; d.v = -Math.min(o.p, o.nd * E.er[2]); coRsPz(o.A, o.key, o.p + d.v); go('co_rs_note', d); return; }
  }
}
function coRsNt(s, t, d) { const n = d.L.map(id => id === s.me ? '플레이어' : (s.people[id] || {}).name).filter(Boolean).join(' · '), w = `'${coRsN(d.q, d.to)}' 연구`; return d.v > 0 ? `${josa(n, '이가')} ${w}에서 막혀 있던 문제를 풀었다.` : `${josa(n, '이가')} 본업에 쫓겨 ${w}에서 시험을 다시 하게 됐다.`; }
// 고른 대로: 0 조사 · 1 설계 바꾸기 · 2 면담 (담당) · 그대로 둔다 (옮긴 사람). 정말 새어 나갔으면 (d.rl) 막지 못한 자료만큼 그 회사의 진도가 오른다
function coRsLk(s, d, w) {
  const t = coT(s), F = t && t.f[d.f], A = F && F.rs, x = s.people[d.x], r = s.w.P[d.x], c = s.w.C[d.k], nm = x && x.name || r && r.n || '', kn = (wcoSlot(d.k) || {}).n || '', cur = d.ex == null && x && x.co && x.co.role === 'staff' && t.staff.includes(d.x) ? x : null, out = () => { if (d.rl && c) wcoRsPut(s, c, d.q); }; if (!A) return '';
  const mad = v => { if (cur) { const z = rvC(s, cur); z.d = U.clamp(Math.round((z.d || 0) + v), 0, 100); if (!z.d) delete z.d; } };
  if (w === 1) { const k = d.q + d.to, p = A.p[k] || 0, v = Math.min(p, d.cut); if (v > 0) coRsPz(A, k, p - v); return `'${coRsN(d.q, d.to)}' 연구의 설계를 바꿨다. 진도 ${Math.floor(p)} → ${Math.floor(p - v)}`; }
  if (w === 0) {
    coOut(t, d.fee, '연구비', d.f); if (!d.rl || !U.chance(d.fd)) { out(); mad(10); return '조사했지만 자료가 새어 나갔다는 증거를 찾지 못했다.'; }
    if (cur) { rvC(s, cur).c = 1; for (const R of coLabs(t, d.f)) if (R.rs) R.rs.t = R.rs.t.filter(id => id !== d.x); return `조사해 보니 ${josa(nm, '이가')} 「${kn}」에 자료를 넘기고 있었다. 담당에서 빼고 정리해고 대상에 올렸다.`; }
    const v = c ? Math.min(d.pay, Math.floor(Math.max(0, (c.m || 0) - (c.tx || 0)) / 1e4) * 1e4) : 0; if (v > 0) { wcoPay(c, v, true); coIn(t, v, '합의금', d.f); } return `조사해 보니 ${josa(nm, '이가')} 「${kn}」에 자료를 가져간 것이 밝혀졌다. ${v > 0 ? `「${kn}」에서 합의금 ${josa(fmtWon(v), '을를')} 받았다.` : `「${kn}」에서 자료를 돌려받았다.`}`;
  }
  if (!cur) { out(); return ''; }
  const ok = U.chance(d.tk); coPersUse(s, d.f, ok ? 1 : 0, ok ? 0 : 1); if (ok) { mad(-(rvC(s, cur).d || 0) / 2); return `${josa(nm, '이가')} 그동안 서운했던 일을 털어놓았다. 불만이 줄었다.`; } out(); mad(5); return `${josa(nm, '이가')} 말을 아꼈다.`;
}
function coRsEvOk(s, d) { const t = coOn(s) && coT(s), R = t && t.f[d.f] && coRoomById(t, coBld(t, d.f), d.rid); return !!(R && R.k === 'lab' && t.f[d.f].rs && !coCeo(t, d.f)); }
E({
  id: 'co_rs_leak', cat: '연구', tag: 'career', bg: 'meeting', title: '연구 자료 유출 의혹', cond: s => coOn(s),
  init(s, d) { const o = coRsEvOk(s, d) && s.w.C[d.k] && s.w.P[d.x]; if (!o || d.ex == null && !(s.people[d.x] && s.people[d.x].co && coT(s).staff.includes(d.x))) d.skip = true; },
  text(s, d) { const n = (s.people[d.x] || {}).name || s.w.P[d.x].n, kn = wcoSlot(d.k).n; return d.ex != null ? `「${josa(`${kn}」`, '이가')} 우리 회사의 '${coRsN(d.q, d.to)}' 연구 자료를 가지고 있다는 말이 돈다. 이 연구를 하던 ${josa(n, '이가')} 「${kn}」에 있다.` : `'${coRsN(d.q, d.to)}' 연구 자료가 「${kn}」에 새어 나갔다는 말이 돈다. 담당 ${josa(n, '은는')} 요즘 회사에 불만이 크다.`; },
  html(s, d) { const t = coT(s), x = s.people[d.x], A = t.f[d.f].rs, nd = coRsNd(t, d.f, d.q, d.to); return `<div class="m-text">${U.esc(this.text(s, d))}</div>` + infoTable([['연구', `${coRsN(d.q, d.to)} · ${Math.floor(A.p[d.q + d.to] || 0)} / ${nd}`], d.ex != null ? ['옮긴 때', `${Math.floor(d.ex / 12)}년 ${d.ex % 12 + 1}월`] : ['담당', `${x.name} · ${coStaffN(x)}`]]); },
  ch: (s, d) => [{ t: `조사한다 (${fmtWon(d.fee)})`, ok: s => coM(coT(s), d.f) >= d.fee, why: '자본금이 모자란다', h: `밝혀낼 가능성 ${fmtPct(d.fd)}`, f: s => coRsLk(s, d, 0) }, { t: '설계를 바꾼다', h: `진도 −${Math.ceil(d.cut)}`, f: s => coRsLk(s, d, 1) }, d.ex == null ? { t: `${josa((s.people[d.x] || {}).name || '', '과와')} 면담한다`, h: `마음을 돌릴 가능성 ${fmtPct(d.tk)}`, f: s => coRsLk(s, d, 2) } : { t: '그대로 둔다', no: 1, f: s => coRsLk(s, d, 2) }],
});
E({
  id: 'co_rs_note', cat: '연구', tag: 'career', bg: 'meeting', title: (s, d) => d.v > 0 ? '뜻밖의 돌파구' : '시행착오', cond: s => coOn(s),
  init(s, d) { if (!coRsEvOk(s, d) || !d.L.every(id => id === s.me || s.people[id])) d.skip = true; },
  text: (s, d) => coRsNt(s, coT(s), d),
  html(s, d) { return `<div class="m-text">${U.esc(this.text(s, d))}</div>` + infoTable([['연구', coRsN(d.q, d.to)], ['진도', `${Math.floor(d.p)} → ${Math.floor(d.p + d.v)} / ${coRsNd(coT(s), d.f, d.q, d.to)}`]]); },
  ch: () => [{ t: '확인', f: () => '' }],
});
