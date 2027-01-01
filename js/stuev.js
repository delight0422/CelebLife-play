'use strict';
// ───── v412 (14-8): 담임 · 학생 사건 (기획-v412.md) ─────
// 사용자 (세계-교육-개편-기획서.txt 13장): "판단이 필요한 일에만 선택지가 나오고, 시험 · 성장 · 데뷔 · 수상은 결과만 알린다" · 2026-12-24: 학생 사건은 두세 달에 한 번 (한 해 4~6번), 담임이면 조금 더
//   학생은 세계의 실제 학생이고 그 형편이 정말일 때만 사건이 난다. 조언과 자기 사정을 함께 보고 스스로 정한다. 세계 선생님도 같은 표 (TCEV) · 같은 셈으로 창 없이 (tcWorldEv)
// 학생 기록 (풀 s.tp.L의 r — 풀을 떠나면 남지 않는다): r.tc { w 느는 빠르기 [[퍼센트, 시작 달, 끝나는 달, 까닭]…], c 졸업 진로 0 상담만 · 1 업계 · 2 대학 · 3 취업, j 1 장학금 추천, k 대회 지도 [대회 차례, 점수 × 10, 해] }
//   달은 해 × 12 + 달 (tcCal). 까닭: 슬럼프 1 시험 · 2 대회 · 3 오디션 · 4 다툼 (없으면 선생님의 도움 · 시험이 부쩍 오른 때)
// 플레이어 s.tracks.teacher: ev 다음 사건 달 (s.t) · el 지난 종류 둘 · es 지난 학생 넷 (다툰 둘은 모두) · rel { 학생: 사건으로 쌓은 관계 } · al { 졸업한 제자: 관계 } · hr 지금 담임 반 '학년도.입학한 해.반' · hm 담임을 처음 맡았다 · hn 담임을 사양한 학년도 · ck 대회 지도한 학생 [번호, 대회, 해] · sj 장학금을 추천한 학생들
// 차례 (school.js schMonth 끝): 플레이어의 사건 (tcMeEv) → 세계 선생님 (tcWorldEv). 한 학생은 한 달에 사건 하나만. 난수는 npcSeeded
// TCE: on 세계 선생님의 사건 (0이면 없음 — 재기) · hr 담임 수당 · gap 플레이어의 사건 사이 [과목만, 담임] · wp 세계 선생님의 한 달 확률 · rel 바탕 관계 [1학년, 한 학년마다, 담임]
//   p 받아들일 가능성 [바탕, 가르치는 실력, 그 휘는 정도, 관계, 그 휘는 정도, 아래, 위] · sl 슬럼프 { ch 까닭마다 가능성, d 시험 백분위 차이 (천분율), m 빠르기, up 오른 때, n 달 수, tr 성격마다 }
//   tal 재능 발견 [그 분야 재능 평균, 지금 꿈보다 이만큼] · low 석차 아래쪽 · cap 한계의 몇 할 · trn 연습생 [석차, 달] · won 교재 · 연습비 · cr 진로에 더하는 몫 [업계, 대학, 다른 길이면 업계에서 빼는 몫] · j 장학금 추천 (백분위 천분율) · al [졸업 뒤에 남기는 관계, 사람 수]
const TCE = {
  on: 1, hr: 15e4, gap: [[2, 4], [1, 3]], wp: [1 / 3, 1 / 2], rel: [30, 5, 10],
  p: [0.3, 0.35, 1.4, 0.25, 1.5, 0.05, 0.95],
  sl: { ch: { 1: 0.3, 2: 0.08, 3: 0.1, 4: 1 }, d: 250, m: 75, up: 125, n: [2, 4], tr: { sensitive: 1.5, perfect: 1.5, calm: 0.6, cool: 0.6 } },
  tal: [68, 8], low: 0.8, cap: 0.88, trn: [0.7, 24], won: 30e4, cr: [0.2, 0.3, 0.15], j: 100, al: [55, 60],
};
const TC_SLW = { 1: '기말 시험 석차가 크게 떨어진', 2: '전국 대회에서 상을 받지 못한', 3: '오디션에서 떨어진', 4: '친구와 다툰' };
// 가르치는 과목 → 알아볼 수 있는 꿈 (담임은 모든 꿈)
const TC_DR = { vocal: ['idol'], rap: ['idol'], dance: ['dnc', 'idol'], acting: ['act', 'mdl'], compose: ['cmp'], lyric: ['cmp'], guitar: ['cmp'], bass: ['cmp'], piano: ['cmp'], keyboard: ['cmp'], drum: ['cmp'], variety: ['brd'], direct: ['brd'], edit: ['brd'], art: ['drw'], script: ['drw', 'brd'], biz: ['bsn'], en: ['lng'], jp: ['lng'], study: ['lng', 'bsn'] };
// 꿈 → 그 꿈의 특기 (첫 칸이 처음 배우는 것)
const TC_DS = { idol: ['vocal', 'dance'], act: ['acting'], mdl: ['acting'], dnc: ['dance'], cmp: ['compose', 'piano', 'guitar', 'keyboard', 'drum', 'bass'], brd: ['variety', 'direct', 'edit'], drw: ['art'], bsn: ['biz'], lng: ['en', 'jp'] };
const TC_FN = { vocal: '노래', dance: '춤', acting: '연기', compose: '작곡', variety: '예능', direct: '연출', edit: '영상 편집', art: '그림', biz: '사업', en: '영어', jp: '일본어' };
function tcFn(k, sk) { return k === 'mdl' ? '모델' : TC_FN[sk] || '연주'; }

// ── 느는 빠르기 ──
function tcCal(s) { return calY(s) * 12 + calM(s); }
function tcTidy(r) { const c = r.tc; if (!c) return; if (c.w && !c.w.length) delete c.w; for (const k in c) return; delete r.tc; }
function tcWin(r, pc, a, n, why) { const c = r.tc = r.tc || {}, e = [pc, a, a + n]; if (why) e.push(why); (c.w = c.w || []).push(e); }
function tcGwAt(r, c) { let m = 1; for (const e of r.tc.w) if (c >= e[1] && c < e[2]) m *= e[0] / 100; return m; }
// 이달 (npc.js tpMonth · tpAgGrow)
function tcGw(s, r) { return r.tc && r.tc.w ? tcGwAt(r, tcCal(s)) : 1; }
// 그 반년 kh (npc.js tpKidsH — 해 × 2 + 0 5월 · 1 11월)의 여섯 달 평균 (qt — 이 달 뒤의 달만 센다: 도중에 꿈을 바꾼 학생)
function tcKhE(kh) { return Math.floor(kh / 2) * 12 + (kh % 2 ? 10 : 4); }
function tcGwH(r, kh, qt) { const w = r.tc && r.tc.w; if (!w && qt == null) return 1; const z = tcKhE(kh); let t = 0; for (let c = z - 5; c <= z; c++) if (qt == null || c > qt) t += w ? tcGwAt(r, c) : 1; return t / 6; }
function tcWinCut(r, kh) { const c = r.tc; if (!c) return; if (c.w) { const z = tcKhE(kh); c.w = c.w.filter(e => e[2] > z + 1); } tcTidy(r); }
function tcSlump(s, r) { const c = tcCal(s); return r.tc && r.tc.w && r.tc.w.find(e => e[0] < 100 && e[3] && e[2] > c) || null; }
// 슬럼프 (why 까닭 · L [[기록, 1 오른 때]…]) — 그 일이 다 끝난 뒤 한 번에. 풀의 한국 아이 모두 (학교에 다니든 아니든 — 조언자)
function tcFall(s, why, L, key) {
  if (!L.length || !wOn(s)) return;
  const c = tcCal(s) + 1, S = TCE.sl;
  npcSeeded(`${s.w.id}:tcsl:${why}:${key != null ? key : s.t}`, () => {
    for (const [r, up] of L) {
      if (r.m || schPpl(s, r.id) /* v446 */ || !U.chance(up ? S.ch[why] : S.ch[why] * (S.tr[r.tr] || 1))) continue;
      const n = U.int(S.n[0], S.n[1]); if (!up && tcSlump(s, r)) continue;
      if (up) tcWin(r, S.up, c, n); else tcWin(r, S.m, c, n, why);
    }
  });
}

// ── 학생 읽기 ──
// 사건이 날 수 있는 학생: 풀의 한국 재학생 (졸업식을 마친 3학년 · 세상을 떠난 사람은 빼고 — v446: 만난 아이도)
function tcEvStu(s, r) { const h = r.hs; if (!h || r.m || r.st === 2 || !h[4] || h[9] != null || r.kd === 1 /* v463: 플레이어의 자녀는 플레이어가 상담하지 않는다 */ || schPpl(s, r.id) /* v446 */) return 0; const g = schYr(s) - h[2] + 1; return g >= 1 && g <= 3 ? g : 0; }
function tcTopV(r) { const v = r.sk[tcTopSk(r)]; return v ? v[0] : 0; }
function tcTopSk(r) { let b = null; for (const k in r.sk) if (k !== 'study' && k !== 'edu' && (!b || r.sk[k][0] > r.sk[b][0])) b = k; return b || 'study'; }
function tcTalV(s, r, k) { const B = k === 'idol' ? TP.boost.idol : (TP_OD[k] || { b: [] }).b, t = tpTalR(s, r); return B.length ? B.reduce((a, x) => a + (t[x] || 0), 0) / B.length : 0; }
function tcDrNow(r) { return TP_OD[r.k] ? r.k : r.k === 'etc' ? null : 'idol'; }
// 지금 꿈 말고 재능이 가장 뚜렷한 꿈 { k 꿈, v 재능 평균, d 지금 꿈과 차이, sk 첫 특기 }. D 볼 수 있는 꿈들
function tcBest(s, r, D) {
  const a = calY(s) - r.by, now = tcDrNow(r), c0 = r.k === 'etc' ? 50 : tcTalV(s, r, now); let b = null;
  for (const k of D) { if (k === r.k || k === now || k === 'idol' && (r.k === 'band' || r.k === 'vt' || a > 17)) continue; const v = tcTalV(s, r, k); if (!b || v > b.v) b = { k, v, d: v - c0 }; }
  if (b) b.sk = tcDrSk(s, r, b.k);
  return b;
}
function tcDrSk(s, r, k) { const L = TC_DS[k] || (k === 'band' ? [r.pt || 'vocal'] : TP.sk[k]) /* v455: 영재 캐스팅의 밴드 · 버츄얼 */, h = L.filter(x => r.sk[x]).sort((a, b) => r.sk[b][0] - r.sk[a][0])[0]; if (h) return h; if (k !== 'cmp' && k !== 'lng') return L[0]; const p = { tal: tpTalR(s, r) }; return L.reduce((a, x) => talFactor(p, x) > talFactor(p, a) ? x : a); }
// 꿈을 바꾼다. 가수 꿈에서 나가면 그 정리부터 (npc.js tpOdOut — 선생님의 권유는 학교의 '데뷔 실패'로 세지 않는다)
//   달마다 → 반년마다 자라게 되면 첫 반년은 바뀐 뒤 달만 (qt — tpKidsH), 반년마다 → 달마다면 지난 반년 뒤로 밀린 달을 먼저 자란다
function tcDream(s, r, k) {
  const a = calY(s) - r.by, od = !!TP_OD[r.k];
  if (!od) tpOdOut(s, r);
  else if (r.k !== 'etc' && !TP_OD[k]) { let m = 0; for (let c = Math.max(tcKhE(s.tp.kh), r.qt != null ? r.qt : 0) + 1; c <= tcCal(s); c++) m += r.tc && r.tc.w ? tcGwAt(r, c) : 1; if (m > 0) tpGrowY(s, r, a, 1, m / 6); }
  const etc = r.k === 'etc'; r.k = k; if (k === 'etc') return;
  if (!TP_OD[k]) delete r.qt; else if (etc) r.qt = tcCal(s); if (r.sa > a) r.sa = a;
  const x = tcDrSk(s, r, k); if (!r.sk[x]) r.sk[x] = [1, Math.max(5, rollPot({ tal: tpTalR(s, r) }, x))];
  for (const z of ttNo(r).concat(x)) if (r.sk[z] && r.sk[z][2]) r.sk[z].length = 2; // v426: 수업으로만 배우던 특기도 이제 스스로 연습한다
  if (k === 'idol' && !r.sk.dance) r.sk.dance = [1, Math.max(5, rollPot({ tal: tpTalR(s, r) }, 'dance'))];
}
// 바로 조금 는다 (n달치)
function tcGrowB(s, r, k, n) { const v = r.sk[k]; if (v) { const p = { tal: tpTalR(s, r), by: r.by }; wGrow(s, v, k, tpBase(p.tal) * n, 1, p); } }
// 관계: 바탕 (학년 · 담임)은 세계 선생님도 같다. 플레이어만 사건으로 쌓은 몫이 더해진다
function tcRel(s, r, hr, me) { const g = schYr(s) - r.hs[2]; return U.clamp(TCE.rel[0] + U.clamp(g, 0, 2) * TCE.rel[1] + (hr ? TCE.rel[2] : 0) + (me ? (s.tracks.teacher.rel || {})[r.id] || 0 : 0), 0, 100); }
function tcRelAdd(s, id, n) { const t = s.tracks.teacher, R = t.rel = t.rel || {}; R[id] = U.clamp(Math.round((R[id] || 0) + n), -30, 70); }
const TC_TR = (r, L, v) => L.includes(r.tr) ? v : 0;
function tcGrit(s, r) { return (tpTalR(s, r).grit || 45) - 50; }
function tcSing(r) { return !TP_OD[r.k]; }

// ── 사건 표 ──
// c(s, r, T) 그 형편이 정말인지 (맞으면 자료, 아니면 null) · T { me, id, k 과목 (담임 반 학생이라 과목을 안 가르치면 null), hr 담임 반 학생 } · w 무게
// t 제목 · x 본문 · o 선택지 [{ t 글, ok 고를 수 있는지, me 1 플레이어만, st 스트레스, won 돈, f 맞음, y 받아들임 → 글, n 받아들이지 않음 → 글, r [관계 오름, 내림] }]
const TCEV = {
  tal: {
    w: 1.2, t: '눈에 띄는 재능',
    c(s, r, T) { if (r.ag || r.pw || auIn(s, r.id)) return null; const b = tcBest(s, r, T.hr ? Object.keys(TC_DS) : TC_DR[T.k] || []); return b && b.v >= TCE.tal[0] && b.d >= TCE.tal[1] ? b : null; },
    x: (s, r, d, n) => `수업 중 ${n}에게서 ${tcFn(d.k, d.sk)} 쪽의 남다른 감각이 보였다. ${meSchDream(s, r) ? `지금 꿈은 ${meSchDream(s, r)}.` : '아직 정한 꿈은 없다.'}`,
    o: [
      { t: (s, r, d) => `${tcFn(d.k, d.sk)} 쪽으로 가 보라고 권한다`, f: (s, r, d) => d.d / 120 + (r.k === 'etc' ? 0.12 : 0) - (tcTopV(r) >= 25 ? 0.2 : 0) + TC_TR(r, ['ambition', 'quirky', 'prank'], 0.07) - TC_TR(r, ['perfect', 'calm'], 0.07), r: [6, -2],
        y: (s, r, d, n) => { const f = tcFn(d.k, d.sk); tcDream(s, r, d.k); tcWin(r, 115, tcCal(s) + 1, 4); return `${josa(n, '은는')} 한참 생각하더니 ${f} 쪽을 해 보겠다고 했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 고맙다면서도 지금 길을 그대로 가겠다고 했다.` },
      { t: (s, r, d) => `지금 꿈과 함께 ${tcFn(d.k, d.sk)}도 배워 보게 한다`, ok: (s, r, d) => r.k !== 'etc' && !r.sk[d.sk], f: (s, r) => 0.05 + tcGrit(s, r) / 250 + TC_TR(r, ['ambition', 'leader', 'chatty'], 0.06), r: [5, -1],
        y: (s, r, d, n) => { r.sk[d.sk] = [1, Math.max(5, rollPot({ tal: tpTalR(s, r) }, d.sk))]; tcWin(r, 108, tcCal(s) + 1, 3); return `${josa(n, '은는')} ${tcFn(d.k, d.sk)}도 같이 배워 보기로 했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 둘을 같이 할 자신은 없다고 했다.` },
      { t: (s, r) => r.k === 'etc' ? '서두르지 말고 더 찾아보게 한다' : '지금 꿈에 집중하게 한다', f: (s, r) => 0.08 + (r.k !== 'etc' && tcTopV(r) >= 25 ? 0.12 : 0) + TC_TR(r, ['perfect', 'calm', 'sensitive'], 0.07), r: [4, 0],
        y: (s, r, d, n) => { tcWin(r, 112, tcCal(s) + 1, 3); return r.k === 'etc' ? `${josa(n, '은는')} 천천히 찾아보겠다며 마음 편히 돌아갔다.` : `${josa(n, '은는')} 지금 하는 것부터 끝까지 해 보겠다고 했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 고개를 끄덕였지만 생각이 많아 보였다.` },
    ],
  },
  lag: {
    w: 1, t: '수업을 버거워하는 학생',
    c(s, r) { const h = r.hs; return h[8] && h[6] >= 5 && h[5] / h[6] > TCE.low ? { a: h[5], b: h[6] } : null; },
    x: (s, r, d, n) => `${josa(n, '이가')} 수업을 못 따라오고 있다. 지난 시험은 학과 ${d.b}명 가운데 ${d.a}등이었다.`,
    o: [
      { t: '방과 후에 따로 가르친다', st: 3, f: (s, r) => 0.1 + TC_TR(r, ['kind', 'chatty', 'leader'], 0.06) - TC_TR(r, ['blunt', 'cool'], 0.1), r: [8, -1],
        y: (s, r, d, n) => { tcGrowB(s, r, tcTopSk(r), 1.5); tcGrowB(s, r, 'study', 1.5); tcWin(r, 125, tcCal(s) + 1, 4); return `막히던 곳이 풀리자 ${n}의 표정이 밝아졌다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 몇 번 남더니 더는 오지 않았다.` },
      { t: '연습 과제를 내 준다', f: (s, r) => tcGrit(s, r) / 130 + TC_TR(r, ['perfect', 'ambition', 'calm'], 0.1), r: [4, -1],
        y: (s, r, d, n) => { tcWin(r, 120, tcCal(s) + 1, 4); return `${josa(n, '은는')} 과제를 하나씩 해 오며 진도를 따라잡기 시작했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 과제를 두 번쯤 해 오고는 흐지부지됐다.` },
      { t: '잘하는 것부터 살려 준다', f: (s, r) => 0.04 + TC_TR(r, ['sensitive', 'clumsy', 'kind', 'quirky'], 0.14), r: [10, 0],
        y: (s, r, d, n) => { tcWin(r, 112, tcCal(s) + 1, 4); return `자신 있는 것부터 칭찬하자 ${josa(n, '이가')} 다시 손을 들기 시작했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 멋쩍게 웃기만 했다. 수업은 여전히 버거워했다.` },
    ],
  },
  cap: {
    w: 1, t: '벽에 부딪힌 연습',
    c(s, r) { if (r.ag || r.pw || auIn(s, r.id)) return null; const k = tcTopSk(r), v = r.sk[k]; if (k === 'study' || !v || v[0] < 20 || v[1] >= 80 || v[0] < v[1] * TCE.cap) return null; return { sk: k, b: tcBest(s, r, Object.keys(TC_DS)) }; },
    x: (s, r, d, n) => `${n}의 ${SKILLS[d.sk].n} 실력이 몇 달째 제자리다. 연습은 누구보다 열심히 한다.`,
    o: [
      { t: '끝까지 해 보자고 한다', f: (s, r) => 0.08 + tcGrit(s, r) / 200 + TC_TR(r, ['ambition', 'perfect', 'leader'], 0.1), r: [6, -1],
        y: (s, r, d, n) => { tcWin(r, 112, tcCal(s) + 1, 4); return `${josa(n, '은는')} 조금 더 버텨 보겠다며 연습실로 돌아갔다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 힘없이 고개만 끄덕였다.` },
      { t: (s, r, d) => `${tcFn(d.b.k, d.b.sk)} 쪽을 함께 찾아본다`, ok: (s, r, d) => !!d.b && d.b.d > -5, f: (s, r, d) => U.clamp(d.b.d / 80, -0.1, 0.2) + TC_TR(r, ['calm', 'quirky', 'prank', 'chatty'], 0.07), r: [6, -2],
        y: (s, r, d, n) => { const f = tcFn(d.b.k, d.b.sk); tcDream(s, r, d.b.k); tcWin(r, 115, tcCal(s) + 1, 4); return `${josa(n, '은는')} 아쉬워하면서도 ${f} 쪽을 새로 시작해 보기로 했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 아직은 놓을 수 없다고 했다.` },
      { t: '대학이나 취업을 준비하게 한다', f: (s, r) => (r.hs[2] === schYr(s) - 2 ? 0.08 : -0.08) + (schWealthT(r) === 1 ? 0.07 : 0) - TC_TR(r, ['ambition', 'perfect'], 0.1), r: [3, -4],
        y: (s, r, d, n) => { if (tcSing(r)) tcDream(s, r, 'etc'); (r.tc = r.tc || {}).c = (r.wp != null ? r.wp : 50) >= 45 ? 2 : 3; tcGrowB(s, r, 'study', 1.5); return `${josa(n, '은는')} 오래 말이 없다가, ${r.tc.c === 2 ? '대학' : '취업'} 준비를 해 보겠다고 했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 서운한 얼굴로 상담실을 나갔다.` },
    ],
  },
  car: {
    w: 1.2, t: '3학년 진로 상담',
    c(s, r) { return r.hs[2] === schYr(s) - 2 && calM(s) >= 2 && !r.ag && !auIn(s, r.id) && !(r.tc && r.tc.c != null) ? {} : null; },
    x: (s, r, d, n) => `졸업을 앞둔 ${josa(n, '과와')} 상담실에 마주 앉았다. ${meSchDream(s, r) ? `꿈은 ${meSchDream(s, r)}, ` : ''}${tcTopSk(r) === 'study' ? '' : `${SKILLS[tcTopSk(r)].n} ${Math.floor(tcTopV(r))}, `}시험은 ${r.hs[8] ? `학과 ${r.hs[6]}명 가운데 ${r.hs[5]}등` : '아직 보지 않았다'}.`,
    o: [
      { t: (s, r) => tcSing(r) ? '오디션에 더 도전해 보라고 한다' : '업계에 바로 도전해 보라고 한다', ok: (s, r) => r.k !== 'etc', f: (s, r) => U.clamp((tcTopV(r) - 25) / 100, -0.15, 0.2) + TC_TR(r, ['ambition', 'leader', 'quirky'], 0.07), r: [5, -1],
        y: (s, r, d, n) => { (r.tc = r.tc || {}).c = 1; tcWin(r, 115, tcCal(s) + 1, 4); return `${josa(n, '은는')} 졸업하면 곧바로 부딪혀 보겠다고 했다.`; }, n: (s, r, d, n) => { (r.tc = r.tc || {}).c = 0; return `${josa(n, '은는')} 조금 더 생각해 보겠다고 했다.`; } },
      { t: '대학에 가라고 한다', f: (s, r) => ((r.wp != null ? r.wp : 50) - 50) / 300 + ((r.hs[8] ? r.hs[7] : 500) - 500) / 2500 - (tcSing(r) ? 0.15 : 0) + TC_TR(r, ['perfect', 'calm'], 0.06), r: [4, -1],
        y: (s, r, d, n) => { if (tcSing(r)) tcDream(s, r, 'etc'); (r.tc = r.tc || {}).c = 2; tcGrowB(s, r, 'study', 1.5); return `${josa(n, '은는')} 대학에 가서 더 배우겠다고 했다.`; }, n: (s, r, d, n) => { (r.tc = r.tc || {}).c = 0; return `${josa(n, '은는')} 대학은 아직 잘 모르겠다고 했다.`; } },
      { t: '취업을 준비하라고 한다', f: (s, r) => (50 - (r.wp != null ? r.wp : 50)) / 300 + (500 - (r.hs[8] ? r.hs[7] : 500)) / 2500 - (tcSing(r) ? 0.15 : 0) + TC_TR(r, ['blunt', 'cool', 'kind'], 0.05), r: [4, -1],
        y: (s, r, d, n) => { if (tcSing(r)) tcDream(s, r, 'etc'); (r.tc = r.tc || {}).c = 3; return `${josa(n, '은는')} 졸업하면 바로 일을 시작하겠다고 했다.`; }, n: (s, r, d, n) => { (r.tc = r.tc || {}).c = 0; return `${josa(n, '은는')} 취업은 아직 생각해 보지 않았다고 했다.`; } },
    ],
  },
  sch: {
    w: 0.9, t: '형편이 어려운 학생',
    c(s, r) { return schYr(s) - r.hs[2] < 2 && calM(s) !== 1 && schWealthT(r) === 1 && (r.hs[3] || 0) < 2 && !(r.tc && r.tc.j) ? { f: s.w.S[r.hs[0]] && schFee(s.w.S[r.hs[0]]) ? 1 : 0 } : null; },
    x: (s, r, d, n) => `${josa(n, '이가')} ${d.f ? '학비' : '실기 재료비와 연습비'} 때문에 걱정이 많다. 지금 장학금은 ${r.hs[3] ? '반액' : '없다'}.`,
    o: [
      { t: '장학금 추천서를 써 준다', f: (s, r) => 0.12 - TC_TR(r, ['blunt', 'leader', 'cool'], 0.12), r: [7, -1],
        y: (s, r, d, n, me) => { (r.tc = r.tc || {}).j = 1; if (me) { const t = s.tracks.teacher; (t.sj = t.sj || []).push(r.id); } return `${n}의 추천서를 냈다. 결과는 3월에 나온다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 괜찮다며 추천서를 사양했다.` },
      { t: '성적 장학금을 노리게 공부를 봐 준다', st: 2, f: (s, r) => ((r.hs[8] ? r.hs[7] : 500) - 500) / 1800 + tcGrit(s, r) / 250, r: [6, -1],
        y: (s, r, d, n) => { tcWin(r, 120, tcCal(s) + 1, 5); return `${josa(n, '은는')} 다음 시험까지 해 볼 만하다며 계획표를 받아 갔다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 성적으로는 자신이 없다고 했다.` },
      { t: '교재와 연습비를 대 준다', me: 1, won: 30e4, f: () => 0.18, r: [12, 0],
        y: (s, r, d, n) => { tcWin(r, 112, tcCal(s) + 1, 4); return `${josa(n, '은는')} 몇 번이나 고개를 숙이고 새 교재를 안고 갔다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 끝내 받지 않았다. 마음만 받겠다고 했다.`, back: 1 },
    ],
  },
  slm: {
    w: 1.6, t: '기운을 잃은 학생',
    c(s, r) { const e = tcSlump(s, r); return e ? { y: e[3] } : null; },
    x: (s, r, d, n) => `${TC_SLW[d.y]} 뒤로 ${n}의 기운이 눈에 띄게 없다. 연습도 손에 잡히지 않는 모양이다.`,
    o: [
      { t: '며칠 쉬게 한다', f: (s, r) => 0.05 + TC_TR(r, ['sensitive', 'clumsy', 'kind', 'calm'], 0.15) - TC_TR(r, ['ambition', 'perfect'], 0.1), r: [7, 0], y: tcRise, n: (s, r, d, n) => `${josa(n, '은는')} 쉬고 와서도 말수가 적었다.` },
      { t: '까닭을 함께 짚어 본다', f: (s, r) => 0.03 + TC_TR(r, ['perfect', 'blunt', 'cool', 'leader'], 0.15) - TC_TR(r, ['sensitive'], 0.08), r: [7, -2], y: tcRise, n: tcSink },
      { t: '다음 목표를 잡아 준다', f: (s, r) => 0.03 + TC_TR(r, ['ambition', 'prank', 'chatty', 'quirky'], 0.15) - TC_TR(r, ['sensitive', 'calm'], 0.08), r: [6, -2], y: tcRise, n: tcSink },
    ],
  },
  trn: {
    w: 1, t: '연습실과 교실 사이',
    c(s, r) { if (!r.ag || !AG[r.ag] || auIn(s, r.id)) return null; const h = r.hs, m = r.am != null ? s.t - r.am : 0, lo = !!h[8] && h[6] >= 5 && h[5] / h[6] >= TCE.trn[0]; return lo || m >= TCE.trn[1] ? { ag: r.ag, m, lo: lo ? 1 : 0 } : null; },
    x: (s, r, d, n) => `${AG[d.ag].n} 연습생인 ${josa(n, '이가')} 밤늦은 연습과 학교를 함께 버티느라 지쳐 있다. ${d.lo ? `지난 시험은 학과 ${r.hs[6]}명 가운데 ${r.hs[5]}등이었다.` : `연습생이 된 지 ${Math.floor(d.m / 12)}년이 넘었다.`}`,
    o: [
      { t: '학교 일을 줄여 준다', st: 1, f: () => 0.15, r: [7, 0], y: (s, r, d, n) => { tcWin(r, 110, tcCal(s) + 1, 4); return `과제와 청소 당번을 덜어 주자 ${josa(n, '이가')} 한숨 돌렸다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 혼자만 빠지기는 싫다고 했다.` },
      { t: '회사를 나와 다시 준비하라고 한다', f: (s, r, d) => -0.12 + (d.m >= 24 ? 0.12 : 0) + (AG[d.ag].tier === 3 ? -0.2 : AG[d.ag].tier === 1 ? 0.08 : 0) + (r.ep != null && tqN(r.ep) <= 2 ? 0.12 : 0), r: [2, -6],
        y: (s, r, d, n) => { const a = AG[d.ag].n; tpAgOut(r); if (r.k === 'act') r.qt = tcCal(s); tcWin(r, 112, tcCal(s) + 1, 3); return `며칠 뒤 ${josa(n, '이가')} ${josa(a, '을를')} 나왔다고 알려 왔다. 처음부터 다시 준비하겠다고 했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 여기까지 와서 그만둘 수는 없다고 했다.` },
      { t: '다른 길을 찾아보라고 한다', f: (s, r, d) => -0.18 + (d.m >= 36 ? 0.18 : 0) + (AG[d.ag].tier === 3 ? -0.12 : 0) + (r.ep != null && tqN(r.ep) <= 2 ? 0.1 : 0), r: [1, -8],
        y: (s, r, d, n) => { if (tcSing(r)) tcDream(s, r, 'etc'); else { tpAgOut(r); tcDream(s, r, 'etc'); } return `${josa(n, '은는')} 길게 고민한 끝에 연습생 생활을 정리했다.`; }, n: (s, r, d, n) => `${josa(n, '은는')} 굳은 얼굴로 연습하러 가야 한다며 일어섰다.` },
    ],
  },
  fgt: {
    w: 0.4, t: '반 안의 다툼',
    c(s, r, T) { return T.hr ? tcFgt(s, r, T) : null; },
    x: (s, r, d, n) => `담임 반의 ${josa(n, '과와')} ${josa(d.n2, '이가')} ${d.y === 1 ? '성격 차이로 자꾸 부딪히더니 크게 다퉜다' : '학과 석차를 두고 날을 세우더니 크게 다퉜다'}. 반 분위기가 얼어붙었다.`,
    o: [
      { t: '따로 불러 사정을 듣는다', f: (s, r, d) => 0.05 + tcTr2(s, r, d, ['sensitive', 'kind', 'clumsy', 'calm'], 0.08), r: [6, -2], y: tcPeace, n: tcWar },
      { t: '마주 앉아 풀게 한다', f: (s, r, d) => 0.03 + tcTr2(s, r, d, ['blunt', 'leader', 'chatty', 'ambition'], 0.09), r: [6, -3], y: tcPeace, n: tcWar },
      { t: '반 규칙을 분명히 한다', f: (s, r, d) => 0.03 + tcTr2(s, r, d, ['prank', 'cool', 'perfect', 'quirky'], 0.09), r: [3, -3], y: tcPeace, n: tcWar },
    ],
  },
  cnt: {
    w: 3, t: (s, r, d) => `${SCH_CT[d.i].n} 지도`,
    c(s, r, T) {
      if (r.ag || r.tc && r.tc.k) return null; const m = calM(s), i = SCH_CT.findIndex(C => C.m === (m + 1) % 12), C = SCH_CT[i]; if (!C || !(T.hr || C.k.includes(T.k))) return null;
      const y = m === 11 ? calY(s) + 1 : calY(s), a = y - r.by, g = schYr(s) - r.hs[2] + 1; if (a < SCH_CE.a[0] || a > SCH_CE.a[1] || m === 1 && g > 2) return null;
      let b = 0; for (const k of C.k) if (r.sk[k]) b = Math.max(b, r.sk[k][0]); const tal = tpTalR(s, r), tv = C.t.reduce((p, x) => p + (tal[x] || 0), 0) / C.t.length;
      return b >= SCH_CE.mn && (C.d.includes(r.hs[1]) || C.dr.includes(r.k)) ? { i, y, b: Math.round(b), tv: Math.round(tv) } : null;
    },
    x: (s, r, d, n) => `다음 달 ${SCH_CT[d.i].n}에 ${josa(n, '이가')} 학교 대표로 나간다. 남은 한 달의 방향을 정해야 한다.`,
    o: [
      { t: '기본기를 다지게 한다', st: 2, f: (s, r, d) => U.clamp((d.tv - d.b) / 150, -0.1, 0.22), r: [6, 0], y: tcCoach(4, (n) => `한 달 동안 ${n}의 빈틈이 눈에 띄게 줄었다.`), n: tcCoach(1, (n) => `${josa(n, '은는')} 기본기 연습을 지루해했다.`) },
      { t: '표현을 살리게 한다', st: 2, f: (s, r, d) => U.clamp((d.b - 25) / 150, -0.1, 0.18) + TC_TR(r, ['quirky', 'chatty', 'prank', 'ambition'], 0.07), r: [6, 0], y: tcCoach(4, (n) => `${josa(n, '은는')} 자기만의 색을 찾아 갔다.`), n: tcCoach(1, (n) => `${josa(n, '은는')} 어색해하며 자꾸 원래대로 돌아갔다.`) },
      { t: '스스로 준비하게 한다', f: (s, r) => 0.05 + tcGrit(s, r) / 200 + TC_TR(r, ['calm', 'cool', 'leader', 'perfect'], 0.09), r: [4, 0], y: tcCoach(2.5, (n) => `${josa(n, '은는')} 계획을 짜서 차근차근 준비했다.`), n: tcCoach(0, (n) => `${josa(n, '은는')} 무엇부터 할지 몰라 시간을 흘려보냈다.`) },
    ],
  },
};
function tcRise(s, r, d, n) { const e = tcSlump(s, r), c = tcCal(s) + 1; if (e) { e[2] = Math.max(e[1], c); if (e[2] <= e[1]) r.tc.w = r.tc.w.filter(x => x !== e); } tcWin(r, 112, c, 2); return `며칠 뒤 ${n}의 표정이 한결 가벼워졌다. 다시 제 속도를 찾아 갔다.`; }
function tcSink(s, r, d, n) { const e = tcSlump(s, r); if (e) e[2]++; return `${josa(n, '은는')} 듣는 둥 마는 둥 하더니 더 말수가 줄었다.`; }
function tcCoach(v, tx) { return (s, r, d, n) => { (r.tc = r.tc || {}).k = [d.i, Math.round(v * 10), d.y]; return tx(n); }; }
// 다툼: 부딪히는 성격이거나 같은 학과 상위권 (다섯 등 안) 경쟁자
const TC_CL = { blunt: ['sensitive', 'chatty', 'prank'], sensitive: ['blunt', 'prank'], clumsy: ['perfect'], perfect: ['clumsy', 'prank', 'quirky'], prank: ['perfect', 'sensitive', 'blunt'], chatty: ['cool', 'blunt'], cool: ['chatty', 'kind'], ambition: ['leader', 'ambition'], leader: ['ambition', 'leader'], quirky: ['perfect'], kind: ['cool'] };
function tcFgt(s, r, T) {
  const L = T.H || []; if (L.length < 2 || tcSlump(s, r)) return null;
  const h = r.hs, C = TC_CL[r.tr] || [], c = x => x !== r && !tcSlump(s, x), o = L.find(x => C.includes(x.tr) && c(x)); if (o) return { o: o.id, n2: o.n, y: 1 };
  const q = h[5] && h[5] <= 5 ? L.find(x => c(x) && x.hs[1] === h[1] && x.hs[5] && x.hs[5] <= 5 && Math.abs(x.hs[5] - h[5]) === 1) : null; return q ? { o: q.id, n2: q.n, y: 2 } : null;
}
function tcPoolBy(s, id) { return s.tp.L.find(r => r.id === id) || null; }
function tcTr2(s, r, d, L, v) { const o = d.r2 || tcPoolBy(s, d.o); return TC_TR(r, L, v) + (o ? TC_TR(o, L, v) : 0); }
function tcPeace(s, r, d, n, me) { const o = d.r2 || tcPoolBy(s, d.o); for (const x of [r, o]) if (x) tcWin(x, 108, tcCal(s) + 1, 3); if (me && o) tcRelAdd(s, o.id, 5); return `두 학생이 어색하게나마 먼저 사과를 건넸다. 반 분위기도 곧 돌아왔다.`; }
function tcWar(s, r, d, n, me) { const o = d.r2 || tcPoolBy(s, d.o); for (const x of [r, o]) if (x && !tcSlump(s, x)) tcWin(x, TCE.sl.m, tcCal(s) + 1, 2, 4); if (me && o) tcRelAdd(s, o.id, -2); return `둘은 겉으로만 고개를 숙이고 서로 눈을 피했다.`; }

// 학생이 하는 말 (성격마다 — 워즈 초안을 이즈가 고름)
const TC_SAY = {
  tal: {
    kind: '저도 몰랐던 걸 봐 주셔서 감사해요. {분야} 쪽도 꼭 알아볼게요.',
    blunt: '{분야} 쪽은 생각해 본 적 없습니다. 정말 가능성이 있다고 보십니까?',
    prank: '선생님, 저 놀리시는 거 아니죠? 진짜면 {분야}도 슬쩍 해 볼까요?',
    perfect: '지금 것도 완벽하지 않은데요. {분야}까지 건드리면 둘 다 어설퍼질까 봐요.',
    ambition: '{분야} 쪽이 더 크게 될 길인가요? 이왕이면 둘 다 잡고 싶은데요.',
    calm: '음… {분야} 쪽은 의외네요. 급할 건 없으니까 천천히 생각해 볼게요.',
    sensitive: '혹시 지금 꿈은 안 될 것 같아서 {분야} 쪽을 말씀하시는 건 아니죠?',
    quirky: '신기하네요. 전생에 {분야} 쪽 일을 했나 봐요. 기억은 안 나지만요.',
    leader: '같이 준비하는 애들도 있어서요. 당장 바꾸진 못해도 {분야}도 살려 볼게요.',
    clumsy: '그냥 얼결에 해 본 건데 {분야}에 재능이 있다고요? 갑자기 헷갈리네요.',
    cool: '{분야} 쪽은 딱히 관심 없었는데요. 뭐, 선택지가 늘어서 나쁠 건 없죠.',
    chatty: '진짜요? 저번에 좀 재밌다 싶었거든요, {분야} 쪽은 뭐부터 시작하면 돼요?',
  },
  lag: {
    kind: '저 때문에 수업 흐름 끊길까 봐 죄송해요. 쉬는 시간에 잠깐 여쭤봐도 될까요?',
    blunt: '솔직히 오늘 진도는 거의 못 알아들었습니다. 기초 자료만 좀 주실 수 있나요?',
    prank: '선생님, 진도가 너무 빨라서 머리가 멈췄어요. 한 번만 쉽게 풀어 주세요!',
    perfect: '앞부분이 깔끔하게 안 잡히니까 뒤가 다 꼬여요. 어디부터 다시 정리할까요?',
    ambition: '저만 뒤처질 수는 없어요. 빨리 따라잡게 추가 과제라도 내 주세요.',
    calm: '제가 좀 느린 편이라 수업이 벅차네요. 차근차근 복습하면 따라잡겠죠?',
    sensitive: '다들 알아듣는 표정인데 저만 못 따라가서 위축돼요. 질문하기도 눈치 보여요.',
    quirky: '설명이 왼쪽 귀로 들어가서 바로 퇴근해 버려요. 붙잡는 법 없나요?',
    leader: '모둠 활동 때도 제가 이끌어야 하는데 수업을 못 따라가니 면이 안 서네요.',
    clumsy: '열심히 따라 했는데 알고 보니 지난주 내용을 하고 있었어요… 어떡하죠?',
    cool: '수업이 좀 빠르긴 하네요. 핵심만 짚어 주시면 나머지는 혼자 해 볼게요.',
    chatty: '어제 예습도 했는데 중간부터 훅 놓쳤거든요, 애들도 바빠서 못 물어봤어요!',
  },
  cap: {
    kind: '선생님이 계속 정성껏 봐 주시는데 몇 달째 제자리라 너무 죄송해요.',
    blunt: '몇 달째 똑같습니다. 제 연습 방식이 잘못된 건지 말씀해 주세요.',
    prank: '제 실력이 몇 달째 고장 난 것 같아요. 어디를 툭 치면 다시 늘까요?',
    perfect: '매일 빠짐없이 연습했는데 그대로예요. 제가 못 본 작은 버릇이 있는 걸까요?',
    ambition: '애들은 치고 올라오는데 저만 멈춰 있어요. 이 벽을 깰 방법을 알려 주세요.',
    calm: '안 느는 게 좀 아쉽긴 한데… 원래 이렇게 버티다 보면 늘겠죠?',
    sensitive: '몇 달째 제자리인 거 보니 제 한계가 여기까지인가 봐요… 불안해요.',
    quirky: '제 실력이 몇 달째 낮잠 자는 중인가 봐요. 슬슬 깨울 방법 없을까요?',
    leader: '애들한테는 꾸준히 하라고 말해 놓고 정작 제가 제자리라 부끄럽네요.',
    clumsy: '열심히는 하는데 왜 그대로죠? 혹시 저 여태 엉뚱한 걸 연습한 건 아니죠?',
    cool: '혼자 아무리 파고들어도 답이 안 나오네요. 선생님 눈엔 뭐가 막혀 보이세요?',
    chatty: '시간도 늘리고 방법도 바꿔 봤거든요, 근데 두 달 전이랑 똑같아서 답답해요!',
  },
  car: {
    kind: '부모님 걱정도 덜어 드리고 싶고 꿈도 포기 못 하겠어요. 어쩌면 좋을까요?',
    blunt: '대학이든 취업이든 업계 도전이든 정해야 합니다. 냉정하게 뭐가 맞습니까?',
    prank: '대학, 취업, 도전 중에 제비뽑기하면 안 되겠죠? 하나만 찍어 주세요!',
    perfect: '한 번 정하면 되돌리기 어렵잖아요. 후회 없는 길을 고르려니 결정이 안 돼요.',
    ambition: '평범하게 취업하기엔 아까워요. 크게 가려면 바로 부딪히는 게 낫겠죠?',
    calm: '벌써 3학년인데 아직도 잘 모르겠네요. 졸업쯤 되면 알아서 정해지나요?',
    sensitive: '애들은 다 진로를 정했는데 저만 빈손인 기분이에요. 요즘 잠이 안 와요.',
    quirky: '몸이 세 개면 대학도 가고 취업도 하고 도전도 다 해 볼 텐데요. 아쉽네요.',
    leader: '반 애들 진로 고민은 잘 들어주면서 정작 제 앞길을 못 정하겠어요.',
    clumsy: '대학이랑 취업이랑 같이 알아보다 서류도 날짜도 다 헷갈려 버렸어요.',
    cool: '대학이든 취업이든 정해진 답은 없잖아요. 제일 실속 있는 길이 뭘까요?',
    chatty: '아침엔 대학, 점심엔 취업, 밤엔 도전하고 싶거든요, 자꾸 맘이 바뀌어요!',
  },
  sch: {
    kind: '부모님이 저 때문에 무리하시는 걸 보니 실기 준비를 계속 못 하겠어요.',
    blunt: '집 사정이 어려워 실기 비용이 버겁습니다. 학교 지원이나 장학금이 있나요?',
    prank: '집이 좀 빠듯해서요. 혹시 공짜로 실기 준비하는 비법 같은 건 없나요?',
    perfect: '형편 때문에 대충 준비하긴 싫어요. 비용을 줄여도 빈틈없이 할 법 없나요?',
    ambition: '돈 때문에 꿈을 접을 순 없어요. 일을 해서라도 실기는 끝까지 할 거예요.',
    calm: '집 사정이 좀 빠듯해졌어요. 학원은 못 다녀도 학교에서 혼자 해 볼까 해요.',
    sensitive: '애들한테 티 나기 싫은데요… 집이 어려워서 실기 준비가 버거워요.',
    quirky: '집이 어려워 비용이 빠듯해요. 머릿속으로만 연습해도 늘면 좋겠어요.',
    leader: '집에 손 벌리긴 싫습니다. 제 힘으로 실기 준비를 이어 갈 길이 있을까요?',
    clumsy: '집 형편 때문에 학원 끊고 혼자 해 봤는데 영 엉망이에요… 큰일이네요.',
    cool: '집 사정이 어려워졌네요. 동정은 괜찮고, 돈 덜 드는 방법만 알려 주세요.',
    chatty: '집이 어려워져서 용돈까지 다 모아 봤거든요, 근데도 실기 비용이 모자라요!',
  },
  slm: {
    kind: '응원해 주셨는데 기대에 못 미쳐서 죄송해요. 오늘은 좀 기운이 없네요.',
    blunt: '제가 모자라서 떨어진 겁니다. 부족한 점만 딱 말씀해 주세요.',
    prank: '에이, 이번엔 양보한 셈 치려고요… 근데 웃으려니 입꼬리가 안 올라가네요.',
    perfect: '그때 작은 실수 하나만 안 했어도 붙었을 텐데요. 자꾸 그 순간만 떠올라요.',
    ambition: '솔직히 힘은 빠지는데요, 여기서 끝낼 순 없어요. 다음엔 꼭 붙을 거예요.',
    calm: '떨어지고 나니까 좀 허무하네요… 오늘은 아무 생각 없이 쉬고 싶어요.',
    sensitive: '결과 보자마자 가슴이 철렁했어요. 저 앞으로 뭘 해도 안 될 것 같아요.',
    quirky: '떨어졌더니 기운이 어디 도망간 것 같아요. 오늘은 말도 느리게 나오네요.',
    leader: '제가 중심을 잡아야 하는데 떨어지고 나니 애들 볼 낯이 없네요.',
    clumsy: '순서까지 헷갈려서 망쳤거든요… 결과 보고 나니 기운이 안 나요.',
    cool: '뭐, 이번엔 운이 없었나 보죠. 괜찮긴 한데 생각보다 기운이 빠지네요.',
    chatty: '아까까지 애들한테 괜찮다고 떠들었는데요, 막상 혼자 되니 힘이 빠져요.',
  },
  trn: {
    kind: '수업 시간에 자꾸 졸아서 정말 죄송해요. 회사 연습이 너무 늦게 끝났어요.',
    blunt: '회사랑 학교를 같이 하려니 체력이 한계입니다. 출석은 문제없을까요?',
    prank: '요즘 눈 뜨고 자는 재주가 생겼어요. 학교랑 회사 같이 다니기 버겁네요…',
    perfect: '학교 과제도 회사 연습도 대충 하기 싫은데요. 몸이 하나라 지치네요.',
    ambition: '새벽 연습 뒤에 등교하느라 지쳤어요. 그래도 앞서가려면 이 정도는 버텨야죠.',
    calm: '학교 갔다가 회사 가기를 반복하니 피곤하네요. 하루만 푹 자고 싶어요.',
    sensitive: '학교에선 연습생이라, 회사에선 학생이라 눈치 보여서 너무 지쳐요.',
    quirky: '연습실이랑 학교를 오가다 보니 지금 꿈속 같아요. 잠이 너무 부족해요.',
    leader: '연습생이라고 학교 일을 빠지긴 싫습니다. 다만 요즘 체력이 달리네요.',
    clumsy: '너무 피곤해서 책가방 대신 회사 가방을 들고 왔어요… 정신이 없네요.',
    cool: '학교랑 회사 같이 다니려니 좀 고되네요. 뭐, 쓰러지기 전엔 쉴게요.',
    chatty: '회사 연습이 밤늦게 끝나서 새벽에 잤거든요, 오다가도 내내 졸았어요!',
  },
  cnt: {
    kind: '선생님 덕분에 전국 대회에 나가요! 남은 한 달 뭐에 집중할까요?',
    blunt: '전국 대회까지 한 달 남았습니다. 약점을 메울까요, 강점을 밀까요?',
    prank: '선생님, 전국 대회 상장 자리 비워 두세요! 한 달 동안 뭘 갈고닦을까요?',
    perfect: '다음 달 대회까지 빈틈없이 맞추고 싶어요. 어느 순서로 다듬을까요?',
    ambition: '전국 대회 나가는 김에 1등 노리고 싶어요. 확 눈에 띌 방향을 알려 주세요.',
    calm: '다음 달 대회라니 슬슬 준비해야죠. 무리 안 하고 챙길 것만 알려 주세요.',
    sensitive: '전국에서 잘하는 애들 다 올 텐데 떨려요. 뭐부터 다져야 덜 불안할까요?',
    quirky: '남들 다 하는 평범한 건 재미없잖아요. 대회에서 좀 엉뚱하게 가 볼까요?',
    leader: '우리 학교 이름 걸고 나가는 거니 제대로 하고 싶습니다. 방향을 잡아 주세요.',
    clumsy: '대회가 다음 주인 줄 알고 놀랐어요… 남은 한 달 뭐부터 챙길까요?',
    cool: '시간이 한 달뿐이니까 욕심부려 봤자겠죠. 가장 효과 큰 쪽으로 갈까요?',
    chatty: '전국 대회라니 벌써 설레거든요, 기본기를 다질지 새 걸 할지 고민돼요!',
  },
};

// ── 고르기 · 받아들임 ──
function tcEvP(tv, rel, fit) { const P = TCE.p; return U.clamp(P[0] + P[1] * Math.pow(U.clamp(tv, 0, 100) / 100, P[2]) + P[3] * Math.pow(rel / 100, P[4]) + U.clamp(fit, -0.25, 0.25), P[5], P[6]); }
// 선생님 T { me, id, k, tv, S 과목 학생들, H 담임 반 학생들 }에게 이달 생길 사건: 종류를 무게대로 섞어 보고, 맞는 학생이 있는 첫 종류. no 뺄 종류 · bad 뺄 학생
function tcEvFind(s, T, no, bad) {
  const K = Object.keys(TCEV).filter(k => !no.includes(k) && (k !== 'fgt' || T.H.length > 1)), HS = new Set(T.H), SS = new Set(T.S), A = U.shuffle(T.H.concat(T.S.filter(r => !HS.has(r))));
  while (K.length) {
    const k = U.wpick(K, x => TCEV[x].w); K.splice(K.indexOf(k), 1);
    for (const r of A) { if (bad.has(r.id)) continue; const hr = HS.has(r), d = TCEV[k].c(s, r, { me: T.me, k: SS.has(r) ? T.k : null, hr, H: T.H }); if (d && !(d.o && bad.has(d.o))) return { e: k, r, hr, d }; }
  }
  return null;
}
function tcEvO(s, x) { return TCEV[x.e].o.filter(o => !o.ok || o.ok(s, x.r, x.d)); }
// 받아들였는지 정하고 그 결과를 학생에게 (돌려주는 값: 결과 글)
function tcEvDo(s, x, o, p, me) { const yes = U.chance(p), n = x.r.n; if (me) tcRelAdd(s, x.r.id, o.r[yes ? 0 : 1]); return { yes, t: (yes ? o.y : o.n)(s, x.r, x.d, n, me) }; }

// ── 세계 선생님 ──
function tcWorldEv(s, skip) {
  if (!TCE.on || !tpOn(s) || !s.w.tcv) return;
  npcSeeded(`${s.w.id}:tcev:${s.t}`, () => {
    const y = schYr(s), T = {}, bad = new Set(skip);
    for (const id in s.w.S) { const sc = s.w.S[id], hr = new Set(); for (let e = y - 2; e <= y; e++) for (const i of (sc.hr || {})[e] || []) if (i) hr.add(i); for (const [i, r] of tcAT(s, sc)) if (i !== s.me && U.chance(TCE.wp[hr.has(i) ? 1 : 0])) T[i] = { id: i, k: r.sck, tv: tpTeach(r, r.sck), S: [], H: [] }; }
    //   반마다 한 번만 찾는다 { q 담임, K 과목 선생님들 } (이달 움직일 선생님만)
    const C = {}, cls = (sc, D, h) => ({ q: T[tcHrId(s, h)], K: (TT.on ? ttTeAll(s, sc, h) : D.d.k.concat(D.d.k.includes('study') ? [] : 'study').map(k => tcOf(sc, k, h))).map(i => T[i]).filter((t, i, A) => t && t.k && A.indexOf(t) === i) });
    for (const r of s.tp.L) {
      const h = r.hs; if (!h || !tcEvStu(s, r)) continue; const sc = s.w.S[h[0]], D = SCH_D[h[1]]; if (!sc || !D) continue;
      const key = h[0] + '.' + h[1] + '.' + h[2] + '.' + h[4], c = C[key] || (C[key] = cls(sc, D, h)); if (c.q) c.q.H.push(r); for (const t of c.K) if (r.sk[t.k]) t.S.push(r);
    }
    for (const i in T) {
      const t = T[i], x = t.S.length || t.H.length ? tcEvFind(s, t, [], bad) : null; if (!x) continue;
      if (x.d.o) x.d.r2 = t.H.find(r => r.id === x.d.o); const rel = tcRel(s, x.r, x.hr, false), O = tcEvO(s, x).filter(o => !o.me).map(o => [o, tcEvP(t.tv, rel, o.f(s, x.r, x.d))]); if (!O.length) continue;
      const [o, p] = U.wpick(O, e => Math.pow(e[1], 1 + t.tv / 25)); bad.add(x.r.id); if (x.d.o) bad.add(x.d.o); tcEvDo(s, x, o, p, false);
    }
  });
}

// ── 플레이어 ──
function tcHrMy(s) { const sc = tcOn(s) ? tcMySc(s) : null, y = schYr(s); if (sc && !s.army) for (let e = y - 2; e <= y; e++) { const i = ((sc.hr || {})[e] || []).indexOf(s.me); if (i >= 0) return { e, i, g: y - e + 1, c: i + 1, sc }; } return null; }
// 담임 반 학생 [[기록, 번호] …] (진짜 사람이 된 학생도 — 표에)
function tcHrStu(s) { const m = tcHrMy(s), o = []; if (!m) return o; schEach(s, (x, id) => { const h = x.hs; if (h[0] === m.sc.id && h[2] === m.e && h[4] === m.c && x.st !== 2 && x.sk) o.push([x, id]); }); return o.sort((a, b) => (a[0].hs[5] || 999) - (b[0].hs[5] || 999) || srNm(a[0]).localeCompare(srNm(b[0]))); }
function tcMeT(s) { const P = new Set(s.tp.L), f = L => L.map(e => e[0]).filter(r => P.has(r) && tcEvStu(s, r)); return { me: 1, id: s.me, k: tcMeR(s).sck, tv: tpTeach(tcMeR(s), tcMeR(s).sck), S: f(tcMyStu(s)), H: f(tcHrStu(s)) }; }
// 달마다: 다음 사건 달이 됐으면 하나 (맞는 학생이 없으면 다음 달에 다시). 돌려주는 값: 이달 세계 선생님이 건드리지 않을 학생들
function tcMeEv(s) {
  const t = s.tracks && s.tracks.teacher, o = []; if (!tcOn(s) || s.army || !tcMySc(s) || !tpOn(s) || tcPrMe(s) /* v427: 교장의 사건은 v435 */) return o; if (tcVpMe(s)) return tcVpEv(s); // v413: 교감은 커진 일을 (tcadm.js)
  const gap = () => U.int(...TCE.gap[tcHrMy(s) ? 1 : 0]);
  npcSeeded(`${s.w.id}:tcme:${s.t}`, () => {
    if (t.ev == null) t.ev = s.t + gap();
    if (s.t < t.ev || !slotsOn(s, 'c_teacher') || hasQ(s, 'tc_ev') || hasQ(s, 'tc_hr_ask')) return;
    const x = tcEvFind(s, tcMeT(s), t.el || [], new Set(t.es || [])); if (!x) return;
    t.ev = s.t + gap(); t.el = [x.e].concat(t.el || []).slice(0, 2); t.es = [x.r.id].concat(x.d.o || [], t.es || []).slice(0, 4);
    o.push(x.r.id); if (x.d.o) o.push(x.d.o); const d = { e: x.e, id: x.r.id, at: s.t }; if (x.d.i != null) d.i = x.d.i; queueEv(s, 'tc_ev', 0, d, true); // i: 지도할 대회 (창이 늦게 뜨면 그다음 대회가 되지 않게)
  });
  return o;
}
// 창이 뜰 때 다시 본다 (그사이 연습생이 됐거나 · 풀을 떠났거나 · 졸업했거나 · 대회가 끝났으면 null)
function tcEvX(s, d) {
  if (!d || !TCEV[d.e] || !tcOn(s) || s.army || !tpOn(s) || !tcMySc(s) || s.t > d.at + 1) return null; const r = tcPoolBy(s, d.id); if (!r || !tcEvStu(s, r)) return null;
  const T = tcMeT(s), hr = T.H.includes(r), S = T.S.includes(r); if (!hr && !S) return null; const c = TCEV[d.e].c(s, r, { me: 1, k: S ? T.k : null, hr, H: T.H }); return c && (d.i == null || c.i === d.i) ? { e: d.e, r, hr, d: c, tv: T.tv } : null;
}
E({
  id: 'tc_ev', cat: '학교', tag: 'career', keepPop: true, bg: (s, d) => d.e === 'cnt' ? 'auditorium' : 'counsel', cond: (s, d) => !!tcEvX(s, d),
  title: (s, d) => { const x = tcEvX(s, d), t = TCEV[d.e].t; return typeof t === 'function' ? (x ? t(s, x.r, x.d) : '대회 지도') : t; },
  text: (s, d) => { const x = tcEvX(s, d); if (!x) return ''; const q = (d.e !== 'slm' || x.d.y === 3 /* 오디션에서 떨어졌을 때의 말 */) && TC_SAY[d.e] && (TC_SAY[d.e][x.r.tr] || TC_SAY[d.e].kind); return TCEV[d.e].x(s, x.r, x.d, x.r.n) + (q ? `\n\n"${q.replace('{분야}', x.d.sk ? tcFn(x.d.k, x.d.sk) : '')}"` : ''); },
  ch: (s, d) => {
    const x = tcEvX(s, d); if (!x) return [{ t: '확인', f: () => '' }]; const rel = tcRel(s, x.r, x.hr, true);
    return tcEvO(s, x).map(o => {
      const p = tcEvP(x.tv, rel, o.f(s, x.r, x.d)), no = o.won && s.money < o.won;
      return { t: typeof o.t === 'function' ? o.t(s, x.r, x.d) : o.t, h: no ? '돈이 모자라다' : `받아들일 가능성 ${fmtPct(p)}${o.won ? ` · ${fmtWon(o.won)}` : ''}`, ok: () => !no,
        f: s => { const z = tcEvX(s, d); if (!z) return ''; const e = tcEvDo(s, z, o, p, true), c = {}; if (o.st) c.stress = o.st; if (o.won && (e.yes || !o.back)) c.money = -o.won; if (z.e === 'cnt') s.tracks.teacher.ck = [z.r.id, z.d.i, z.d.y]; teach(s, me(s), 0.5); return e.t + fx(s, c); } };
    });
  },
});

// ── 담임 ──
// 3월에 새로 맡을 수 있는지 (정교사 · 교직 TC.y[0]년 · 그해 사양하지 않음)
function tcHrCan(s, y) { const t = s.tracks.teacher; return tcOn(s) && !s.army && !t.gt && t.hn !== y && !tcUpMe(s) && !tcGoing(s, y) && tcYrs(s, tcMeR(s)) >= TC.y[0]; }
// 올해 담임이면 창 (tcHomes 뒤 — school.js schMonth). v509: 해마다 묻는다 (re 지난해에 이어 같은 반)
function tcHrKey(s) { const m = tcHrMy(s); return m ? `${schYr(s)}.${m.e}.${m.i}` : ''; }
function tcHrAsk(s) { const t = s.tracks && s.tracks.teacher; if (!t || !tcOn(s)) return; const k = tcHrKey(s), p = (t.hr || '').split('.'); if (!k) { delete t.hr; return; } if (t.hr === k) return; t.hr = k; queueEv(s, 'tc_hr_ask', 0, { k, re: p.length === 3 && +p[0] === schYr(s) - 1 && k.endsWith(`.${p[1]}.${p[2]}`) ? 1 : 0 }, true); }
// 지금 1~3학년 담임 자리를 다른 선생님에게 (사양 · 입대 · 학교를 떠남). 졸업한 반의 기록은 남는다
function tcHrOut(s) {
  const r = tcMeR(s), sc = r && r.sct ? s.w.S[r.sct] : null; delete s.tracks.teacher.hr; if (sc) tcHrOff(s, sc, s.me);
}
// 그 사람의 담임 반을 다른 선생님에게 (v413: 학년 도중에 교감이 된 세계 선생님도 — tcadm.js)
function tcHrOff(s, sc, x0) {
  const y = schYr(s), H = sc.hr; if (!H) return; SCH_LM.delete(s.w);
  npcSeeded(`${s.w.id}:tch:${s.t}:${x0 === s.me ? 'me' : x0}`, () => { for (let e = y - 2 + (calM(s) === 1 && s.w.gy === calY(s) ? 1 : 0) /* v511: 이달에 졸업한 반의 담임은 그대로 남는다 */; e <= y; e++) (H[e] || []).forEach((id, i) => { if (id !== x0) return; const on = {}, T = tcTL(s, sc); for (let q = y - 2; q <= y; q++) for (const x of H[q] || []) if (x) on[x] = (on[x] || 0) + 1; const z = tcHrPick(s, sc, T, null, on, new Set(Object.values(sc.dh || {}).map(v => v[0]))); H[e][i] = z ? z.id : null; }); });
}
function tcPayM(s) { return tcPay(s, tcMeR(s).sck) + tcAddL(s).reduce((n, e) => n + e[1], 0); } // v413: 담임 · 학과장 · 교감 수당
function tcHrTx(m) { return `${m.g}학년 ${m.c}반`; }
E({
  id: 'tc_hr_ask', cat: '학교', title: '담임 제안', tag: 'career', keepPop: true, cond: (s, d) => tcOn(s) && !!d.k && tcHrKey(s) === d.k,
  text: (s, d) => { const m = tcHrMy(s), L = tcHrStu(s), p = m.sc.pr && tcLive(s, m.sc, m.sc.pr[0]), D = L.length ? SCH_D[L[0][0].hs[1]].d.n : ''; return `${p ? `${srNm(p)} 교장이` : '학교에서'} 올해 ${tcHrTx(m)} 담임을 ${d.re ? '이어서 ' : ''}맡아 달라고 했다. ${D ? `${D} ` : ''}학생 ${L.length}명이다.`; },
  ch: s => [
    { t: '맡는다', h: `담임 수당 월 ${fmtWon(TCE.hr)}`, f: s => { const m = tcHrMy(s); if (!m) return ''; const t = s.tracks.teacher; if (!t.hm) { t.hm = 1; milestone(s, `${age(s)}세에 ${m.sc.n} ${tcHrTx(m)} 담임이 되었다.`); } return `${m.sc.n} ${tcHrTx(m)} 담임을 맡았다. 학생 ${tcHrStu(s).length}명.`; } },
    { t: '이번엔 사양한다', no: 1, f: s => { const m = tcHrMy(s); s.tracks.teacher.hn = schYr(s); tcHrOut(s); return m ? `${tcHrTx(m)} 담임은 다른 선생님이 맡기로 했다.` : ''; } },
  ],
});

// ── 소식 · 표 ──
// 대회가 끝난 뒤: 지도한 학생의 결과
function tcNewsCt(s, i) {
  const t = s.tracks && s.tracks.teacher, c = t && t.ck; if (!c || c[1] !== i) return; delete t.ck; if (!tcOn(s) || s.army) return;
  const W = ((s.w.ct || {})[SCH_CT[i].id] || [])[2] || [], j = W.indexOf(c[0]), r = tcPoolBy(s, c[0]) || s.w.P[c[0]] || s.people[c[0]]; if (!r) return;
  let q = j; const z = j < 0 ? -1 : SCH_PZ.c.findIndex(n => (q -= n) < 0); tcNews(s, z < 0 ? `${SCH_CT[i].n} — 지도한 ${josa(srNm(r), '은는')} 상을 받지 못했다.` : `${SCH_CT[i].n} — 지도한 ${josa(srNm(r), '이가')} ${josa(SCH_PZ.n[z], '을를')} 받았다.`);
  tcRelAdd(s, c[0], z < 0 ? 2 : 6);
}
// 3월 장학금 심사 뒤 (school.js schSchY — 추천한 학생. J0 심사 앞의 장학금)
function tcNewsSj(s) { const t = s.tracks && s.tracks.teacher, L = t && t.sj; if (!L) return; delete t.sj; if (!tcOn(s) || s.army) return; for (const id of L) { const r = tcPoolBy(s, id); if (!r || !r.hs) continue; tcNews(s, r.hs[3] ? `추천서를 쓴 ${josa(r.n, '이가')} ${r.hs[3] === 2 ? '전액' : '반액'} 장학금을 받게 됐다.` : `추천서를 쓴 ${josa(r.n, '은는')} 이번 장학금에 들지 못했다.`); tcRelAdd(s, id, r.hs[3] ? 6 : 1); } }
// 2월 졸업 뒤: 담임 반 · 졸업한 제자의 관계만 남긴다
function tcGradMe(s) {
  const t = s.tracks && s.tracks.teacher; if (!t || !tcOn(s)) return; const m = tcHrMy(s), y = calY(s);
  if (m && m.e === y - 3) { const L = tcHrStu(s), n = {}; for (const [x] of L) { const c = schCrOf(x.hs), k = c === 'uni' ? '대학' : c === 'work' ? '취업' : c === 'tr' ? '연습생' : c === 'asp' ? '가수 지망' : c ? '업계' : ''; if (k) n[k] = (n[k] || 0) + 1; } if (L.length) tcNews(s, `담임을 맡은 3학년 ${m.c}반 ${L.length}명이 졸업했다. (${['업계', '연습생', '가수 지망', '대학', '취업'].filter(k => n[k]).map(k => `${k} ${n[k]}명`).join(' · ')})`); }
  tcAlKeep(s, y);
}
// 사건으로 쌓은 관계 → 옛 제자 (v414가 본다): 졸업한 학생 (y 그해 — 없으면 학교를 떠나는 것이라 모두)
function tcAlKeep(s, y) {
  const t = s.tracks.teacher; if (!t.rel) return; const H = new Set(tcHrStu(s).map(e => e[1])), P = new Map(s.tp.L.map(r => [r.id, r]));
  for (const id in t.rel) { const r = P.get(id) || s.w.P[id] || s.people[id], h = r && r.hs; if (h && y != null && h[2] > y - 3) continue; if (h) { const v = Math.round(tcRel(s, r, H.has(id), true)); if (v >= TCE.al[0]) tcAlPut(s, r, v, H.has(id)); } delete t.rel[id]; }
  tcAlCut(s);
}
// 학생 표의 '지금' 칸
function tcStuNow(s, r) { return [r.ag && AG[r.ag] ? '연습생' : '', r.hs[3] ? `${r.hs[3] === 2 ? '전액' : '반액'} 장학금` : '', tcSlump(s, r) ? '슬럼프' : ''].filter(Boolean).join(' · '); }
