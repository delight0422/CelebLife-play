// v414 (14-8 끝): 옛 제자 — 졸업한 뒤의 소식 · 다시 만남 · 제자 목록 · 유명해진 제자 (기획-v414.md)
//   옛 제자는 새로 만들지 않는다: 졸업할 때 관계가 TCE.al[0] 이상이던 학생과 플레이어의 제자로 데뷔한 사람만 (TCE.al[1]명까지). 소식은 그 사람에게 실제로 일어난 일이다
// 저장 (플레이어의 교사 기록 t = s.tracks.teacher — 학교를 떠나도 남고, 자녀에게는 넘어가지 않는다)
//   t.al { 번호: 관계 } · t.am { 번호: { a, b 가르친 학년도, h 담임, k 과목, d 플레이어의 제자로 데뷔, L [[해, 종류, 무엇] …], z [지난달 상태, 받은 상 수, 활동 번호, 그 활동의 1위 곡 수, 흥행한 달], p 마지막 창 달, v 마지막 방문 달 } }
//   t.ay [해, 소식 수, 창 수, 마지막 창 달, 방문한 학년도]
//   세계 사람 r.tcb: 그 데뷔로 실적을 받은 선생님 번호들 (teacher.js tcHrAdd). 유명해지면 그 선생님들의 '유명해진 제자' (te[10])가 하나 늘고 지운다 — 플레이어 · 세계 선생님 모두 해마다 2월에 (tcFamY)
//   소식의 종류: deb 데뷔 · back 다시 활동 · job 스태프 · 강사로 일함 · tc 선생님이 됨 · aw 시상식 · c1 음원 1위 · hit 첫 흥행 · pop 큰 인기 · out 활동을 마침 · lv 업계를 떠남 · dead 세상을 떠남
const TCAL = {
  rel: 60, yr: 3, pop: 65, won: 10e4, gap: 36,
  // 한 해 소식 · 창 · 창 사이 달: 학교에서 일할 때 / 떠난 뒤
  cap: [[6, 2, 4], [2, 1, 8]], p: { vis: 0.06, meet: [0.1, 0.04] },
  w: { col: 40, aw: 34, dead: 32, c1: 30, deb: 26, back: 22, pop: 22, hit: 20, out: 18, tc: 16, job: 12, lv: 10 }, hr: 8,
  nw: { deb: 'deb', aw: 'hit', c1: 'hit', hit: 'hit', pop: 'hit', out: 'out', lv: 'out', dead: 'die' },
  best: ['aw', 'c1', 'pop', 'hit', 'back', 'deb', 'tc', 'job'],
  pt: 6, st: { les: [12, 108, 3], shw: [20, 104, 2], tell: [5, 106, 2] }, yp: { les: 2, shw: 5, tell: 1 },
};
// 제자의 말 (성격 열두 가지): th 감사 인사 · re 오랜만의 연락 · co 동료 선생님이 됨 · go 활동을 마쳤을 때
const TC_ALS = {
  th: {
    kind: '선생님, 저 드디어 데뷔했어요. 학교에서 잡아 주신 기본기 덕분에 여기까지 왔어요.',
    blunt: '데뷔했습니다. 그때 가르쳐 주신 게 현장에서 큰 힘이 됐습니다. 감사합니다.',
    prank: '선생님, 저 진짜 데뷔했어요! 이제 어디 가서 제자 자랑 좀 하고 다니세요!',
    perfect: '아직 채울 게 많지만 첫발은 뗐습니다. 배운 대로 끝까지 다듬어 볼게요.',
    ambition: '드디어 출발선에 섰어요. 여기서 안 멈추고 선생님 자랑이 될 만큼 올라갈게요.',
    calm: '어쩌다 보니 데뷔까지 했네요. 조급해하지 말라던 말씀 덕분에 버텼어요.',
    sensitive: '전날까지 잠이 안 왔는데 선생님 말씀이 떠올랐어요. 믿어 주셔서 감사해요.',
    quirky: '저 오늘부터 데뷔한 사람이에요. 교실 의자에서 여기까지 생각보다 금방이네요.',
    leader: '제일 먼저 말씀드리고 싶었습니다. 학교에서 배운 마음가짐 그대로 해 보겠습니다.',
    clumsy: '선생님, 저 데뷔했어요! 문자 쓰다가 오타를 세 번이나 냈지만 진짜 감사해요.',
    cool: '데뷔했어요. 대단한 건 아니지만 선생님께는 알려 드려야죠.',
    chatty: '선생님, 저 데뷔했어요! 할 얘기가 산더미예요. 일단 감사하다는 말부터 할게요!',
  },
  re: {
    kind: '그동안 잘 지내셨어요? 문득 선생님 생각이 나서 연락드려요.',
    blunt: '오랜만입니다. 건강하신지 궁금했습니다.',
    prank: '저 잊으신 거 아니죠? 잔소리 듣던 때가 다 그립네요!',
    perfect: '오랜만에 인사드립니다. 여쭤보고 싶은 걸 적어 두었어요.',
    ambition: '저 많이 컸어요. 아직 보여 드릴 게 더 남았지만요.',
    calm: '시간 참 빠르네요. 천천히 얘기 좀 나눠요.',
    sensitive: '갑자기 연락드려서 불편하신 건 아니죠? 몇 번을 썼다 지웠어요.',
    quirky: '학교 복도 냄새가 아직도 기억나요. 선생님도 그대로실 것 같아요.',
    leader: '인사가 늦었습니다. 지내 온 이야기부터 차분히 말씀드릴게요.',
    clumsy: '번호를 잘못 눌러서 모르는 분께 먼저 인사했어요. 이번엔 맞죠?',
    cool: '지나가다 학교가 보여서요. 자주 연락 못 드려서 죄송해요.',
    chatty: '있었던 일 다 말씀드리려면 하루로는 모자라요. 어디서부터 할까요!',
  },
  co: {
    kind: '여기서 다시 뵐 줄은 몰랐어요. 많이 가르쳐 주세요.',
    blunt: '오늘부터 출근합니다. 잘 부탁드립니다.',
    prank: '이제 저도 교무실 커피 마셔도 되죠? 학생 때 얼마나 궁금했는데요!',
    perfect: '수업 계획을 다섯 번 고쳤는데, 그래도 한번 봐 주실 수 있을까요?',
    ambition: '선생님보다 좋은 선생님이 되는 게 목표예요. 각오하세요.',
    calm: '결국 학교로 돌아왔네요. 서두르지 않고 배워 볼게요.',
    sensitive: '선생님이라고 불리는 게 아직 떨려요. 실수하면 꼭 말씀해 주세요.',
    quirky: '칠판 앞에 서니까 세상이 거꾸로 보여요. 꽤 마음에 들어요.',
    leader: '맡은 아이들은 끝까지 책임지겠습니다. 많이 도와주십시오.',
    clumsy: '교무실인 줄 알고 방송실에 들어갔다 왔어요. 첫날부터 큰일이네요.',
    cool: '신기하죠, 제가 선생님이라니. 저도 그래요.',
    chatty: '저 어젯밤에 한숨도 못 잤어요! 첫 수업 얘기 들어 주실 거죠?',
  },
  go: {
    kind: '다들 고생했다고 해 주는데, 앞으로 뭘 해야 할지 모르겠어요.',
    blunt: '끝났습니다. 다음 일을 아직 못 정했습니다.',
    prank: '저 백수 됐어요. 웃으면서 말하려고 했는데 잘 안되네요.',
    perfect: '계획에 없던 일이라 어디서부터 다시 세워야 할지 막막합니다.',
    ambition: '이대로 끝낼 생각은 없어요. 그런데 어디로 가야 할지가 안 보여요.',
    calm: '쉬어 보니 나쁘진 않은데, 언제까지 이럴 수는 없겠죠.',
    sensitive: '제가 모자라서 끝난 것 같아서 자꾸 그 생각만 해요.',
    quirky: '긴 꿈에서 막 깬 것 같아요. 아침인데 갈 데가 없네요.',
    leader: '같이하던 사람들은 다 챙겼는데, 정작 제 앞일은 못 챙겼습니다.',
    clumsy: '이력서를 쓰는데 뭘 적어야 할지 몰라서 이름만 세 번 썼어요.',
    cool: '별일 아니에요. 그냥 얘기할 사람이 필요했어요.',
    chatty: '며칠째 말할 데가 없었어요. 선생님, 저 이제 뭐 하면서 살죠?',
  },
};

// ── 사람 읽기 ──
function tcAlP(s, id) { return (tpOn(s) && tcPoolBy(s, id)) || s.w.P[id] || s.people[id] || null; }
function tcAlGrad(s, r) { return !!r.hs && (r.hs[9] != null || schYr(s) - r.hs[2] >= 3); }
// 활동 이름 (그룹 「별빛」 · 배우 …)
function tcAlDo(s, r) {
  const n = r.tm && npcBy(s, r.tm); if (n) return NPC_F[n.f].team ? `${n.f === 'idolg' ? '그룹' : NPC_F[n.f].n} 「${n.n}」` : NPC_F[n.f].n;
  return r.va ? `버츄얼 아이돌 「${r.vn}」` : r.yc ? '크리에이터' : '';
}
function tcAlJob(r) { return r.sj && MS_J[r.sj] ? MS_J[r.sj].n : r.tk ? `${srSkN(r.tk)} 트레이너` : r.ps ? r.ps[1] : r.ij != null ? `학원 ${srSkN(r.ik)} 강사` : ''; }
function tcAlTcN(s, r) { return `${s.w.S[r.sct].n} ${r.sck ? `${tcTN(r)} 선생님` : '선생님'}`; }
// 지금 상태: x 세상을 떠남 · t:학교 · a 활동 · js jt jp ji 일 · g 연습생 · o 활동을 마침 · l 업계를 떠남 · d 꿈을 접음 · '' 그 밖
function tcAlSt(s, r) { return r.st === 2 || r.alive === false ? 'x' : r.sct && s.w.S[r.sct] ? 't:' + r.sct : tcAlDo(s, r) ? 'a' : r.sj ? 'js' : r.tk ? 'jt' : r.ps ? 'jp' : r.ij != null ? 'ji' : r.ag ? 'g' : r.st === 1 ? 'o' : r.st === 4 ? 'l' : r.st === 3 ? 'd' : ''; }
// 크게 잘된 일의 이름 (「제목」, 제목이 없는 분야는 그 분야의 말)
function tcAlHit(n) { const D = (n.disc || []).filter(e => e.h).pop(), f = n.fw && n.fw[n.fw.length - 1], t = D && D.s && D.s[0] ? D.s[0][0] : n.hitN ? n.hitN : f ? f[2] : n.bo ? n.bo[1] : ''; return t ? `「${t}」` : NPC_F[n.f].hit; }
// 마친 활동 (그룹 「별빛」 · 배우 …)
function tcAlPast(s, r) { const e = r.h && r.h[r.h.length - 1], T = e && s.w.T[e[2]]; return T ? (NPC_F[T.f].team ? `${T.f === 'idolg' ? '그룹' : NPC_F[T.f].n} 「${T.n}」` : NPC_F[T.f].n) : ''; }
function tcAlAwN(a) { return mktAwFull(a[1]); }
// 유명한 사람: 시상식에서 상을 받았거나 음원 차트 1위를 했거나 인기가 '큰 인기' 이상 (검색 창 srPop과 같은 눈금)
//   팀에 나중에 들어온 사람은 들어오기 전의 1위를 자기 것으로 치지 않는다 (켄고 검수)
function tcAlOwn(r, n) { return r.ys == null || n.by == null || r.ys <= n.by; }
function tcFam(s, r) { if (r.aw2 && r.aw2.length) return true; const n = r.tm && npcBy(s, r.tm); return !!n && (n.c1 > 0 && tcAlOwn(r, n) || n.pop >= TCAL.pop); }
// 데뷔로 실적을 받은 선생님들에게 '유명해진 제자': 달마다 지금 활동하는 유명한 사람 (tcFamM — 인기는 다시 내려갈 수 있다), 해마다 2월 학년 말 평가 앞에 나머지 (tcFamY — 스태프의 상)
function tcFamM(s) { if (npcOn(s)) for (const n of s.npc.L) if (n.c1 > 0 || n.pop >= TCAL.pop) for (const id of n.pi || []) tcFam1(s, s.w.P[id]); }
function tcFamY(s) { for (const id in s.w.P) tcFam1(s, s.w.P[id]); }
function tcFam1(s, r) {
  if (r && r.tcb && tcFam(s, r)) {
    for (const i of r.tcb) { const t = i === s.me ? tcMeR(s) : tcR(s, i); if (!t || t.st === 2) continue; const e = tcTe(t); if (e[9] == null) e[9] = 0; e[10] = (e[10] || 0) + 1; if (r.hs && t.sct === r.hs[0]) e[8] += TCAL.pt; }
    delete r.tcb;
  }
}

// ── 옛 제자 기록 ──
function tcAlOf(s) { const t = s.tracks && s.tracks.teacher; return t && t.al ? t : null; }
// 옛 제자로 적는다: v 관계 · hr 담임이었나 · d 플레이어의 제자로 데뷔
function tcAlPut(s, r, v, hr, d) {
  const t = s.tracks.teacher, A = t.al = t.al || {}, M = t.am = t.am || {}, h = r.hs; if (!h) return null;
  A[r.id] = Math.max(A[r.id] || 0, Math.round(v));
  if (!M[r.id]) { const f = t.r && t.r.sct === h[0] ? t.r.scy : h[2]; let a = Math.max(h[2], f), b = Math.min(h[2] + 2, schYr(s)); if (a > b) { a = h[2]; b = a + 2; } M[r.id] = { a, b, k: (t.r && t.r.sck) || '', L: [] }; }
  if (hr) M[r.id].h = 1; if (d) M[r.id].d = 1; return M[r.id];
}
function tcAlHas(m, k) { return m.L.some(e => e[1] === k); }
function tcAlFam(m) { return ['aw', 'c1', 'pop'].some(k => tcAlHas(m, k)); }
function tcAlRank(m, v) { return v + (tcAlFam(m) ? 200 : 0) + (tcAlHas(m, 'deb') || m.d ? 100 : 0); }
// TCE.al[1]명을 넘으면 유명한 · 데뷔한 · 가까운 제자부터 남긴다
function tcAlCut(s) { const t = tcAlOf(s); if (!t) return; const K = Object.keys(t.al), M = t.am || {}; if (K.length > TCE.al[1]) for (const id of K.sort((a, b) => tcAlRank(M[a] || { L: [] }, t.al[a]) - tcAlRank(M[b] || { L: [] }, t.al[b])).slice(0, K.length - TCE.al[1])) { delete t.al[id]; delete M[id]; } }
function tcAlRel(s, id, n) { const t = tcAlOf(s); if (t && t.al[id] != null) t.al[id] = U.clamp(t.al[id] + n, 0, 100); }
// 보관함에 보내지 않는다 (npc.js wArcOk)
function tcAlOn(s, id) { const t = tcAlOf(s); return !!t && t.al[id] != null; }

// ── 달마다 ──
// 지난달과 달라진 것을 L에 적고 [종류, 무엇] 목록으로 돌려준다. 처음 보는 사람은 이미 있던 일을 조용히 적는다 (플레이어의 제자로 막 데뷔한 사람만 데뷔부터)
function tcAlScan(s, r, m) {
  const E = [], y = calY(s), z = m.z || ['', 0], st = tcAlSt(s, r), n = r.tm && npcBy(s, r.tm), A = r.aw2 || [], put = (k, x) => { m.L.push([y, k, x || '']); E.push([k, x || '']); }, same = n && z[2] === n.id, c0 = same ? z[3] : m.z || !tcAlOwn(r, n || {}) ? (n && n.c1) || 0 : 0, h0 = same ? z[4] : m.z || !tcAlOwn(r, n || {}) ? n && n.hitT : null;
  if (st !== z[0]) {
    if (st === 'x') put('dead');
    else if (st === 'a') put(tcAlHas(m, 'deb') ? 'back' : 'deb', tcAlDo(s, r));
    else if (st[0] === 'j') { const x = tcAlJob(r), k = q => q.split(' ').pop(); if (!m.L.some(e => e[1] === 'job' && k(e[2]) === k(x))) put('job', x); } // 같은 일로 회사만 옮긴 것은 적지 않는다
    else if (st[0] === 't' && z[0][0] !== 't') put('tc', tcAlTcN(s, r));
    else if (st === 'o' && z[0] === 'a') put('out', tcAlPast(s, r));
    else if (st === 'l' && 'aj'.includes(z[0][0] || '-')) put('lv');
    if (st[0] === 't' && tcOn(s) && st === 't:' + s.tracks.teacher.r.sct) E.push(['col', '']);
  }
  if (A.length > z[1]) { const N = A.slice(z[1]); put('aw', tcAlAwN(N.find(a => /대상$/.test(tcAlAwN(a))) || N[N.length - 1])); }
  if (n) {
    if ((n.c1 || 0) > c0 && !tcAlHas(m, 'c1')) { const e = mktOn(s) && s.w.mk.S.find(q => q.o === n.id && q.n1); put('c1', e ? `「${e.n}」` : ''); }
    if (n.hitT != null && n.hitT !== h0 && !tcAlHas(m, 'hit')) put('hit', tcAlHit(n));
    if (n.pop >= TCAL.pop && !tcAlHas(m, 'pop')) put('pop');
  }
  m.z = n ? [st, A.length, n.id, n.c1 || 0, n.hitT == null ? null : n.hitT] : [st, A.length]; return E;
}
// 소식 한 줄의 뒷부분
function tcAlSay(k, x) {
  return { deb: () => `${josa(x, '으로')} 데뷔했다`, back: () => `${josa(x, '으로')} 새로 활동을 시작했다`, job: () => `${josa(x, '으로')} 일하기 시작했다`, tc: () => `${josa(x, '이가')} 됐다`, aw: () => `${josa(x, '을를')} 받았다`,
    c1: () => `${x ? josa(x, '으로') + ' ' : ''}음원 차트 1위에 올랐다`, hit: () => x[0] === '「' ? `${josa(x, '으로')} 흥행에 성공했다` : x, pop: () => '큰 인기를 얻었다', out: () => `${x ? x + ' ' : ''}활동을 마쳤다`, lv: () => '업계를 떠났다', dead: () => '세상을 떠났다' }[k]();
}
function tcAlMonth(s) {
  const t = tcAlOf(s); if (!t || !schOn(s)) return; const ids = Object.keys(t.al); if (!ids.length) return;
  const M = t.am = t.am || {}, on = tcOn(s), y = calY(s), C = TCAL.cap[on ? 0 : 1], Q = {}, N = [], O = []; if (tpOn(s)) for (const r of s.tp.L) if (t.al[r.id] != null) Q[r.id] = r;
  if (!t.ay || t.ay[0] !== y) t.ay = [y, 0, 0, t.ay ? t.ay[3] : null, t.ay ? t.ay[4] : null];
  for (const id of ids) {
    const r = Q[id] || s.w.P[id] || s.people[id]; if (!r || !r.hs) { delete t.al[id]; delete M[id]; continue; }
    const m = M[id] || tcAlPut(s, r, t.al[id]), nw = !m.z, E = tcAlScan(s, r, m); if (nw && !m.d) continue;
    //   아직 학교에 다니는 학생은 플레이어의 제자로 데뷔한 사람만 (다른 재학생의 일은 학생 소식 · 사건)
    const g = tcAlGrad(s, r); if (!g && on && t.r.sct === r.hs[0]) m.b = schYr(s); if (!g && !m.d) continue;
    for (const [k, x] of E) N.push({ id, r, k, x, g, v: TCAL.w[k] + (t.al[id] - 50) * 0.4 + (m.h ? TCAL.hr : 0) });
    if (g && r.st !== 2 && r.alive !== false && !milOn(s, id, r) /* v461 */) O.push([id, r, m]);
  }
  N.sort((a, b) => b.v - a.v);
  const free = !s.army && t.ay[2] < C[1] && (t.ay[3] == null || s.t - t.ay[3] >= C[2]), open = (e, id, d) => { queueEv(s, e, 0, Object.assign({ id, at: s.t }, d), true); t.ay[2]++; t.ay[3] = s.t; M[id].p = s.t; };
  let w = !free, col = null; const told = new Set(); // 한 제자의 같은 갈래 소식은 한 달에 가장 큰 것 하나
  for (const e of N) {
    if (e.k === 'tc' && e.id === col) continue; // 같은 학교로 왔으면 창으로 (창을 못 띄우면 한 줄로)
    if (!w && (e.k === 'deb' || e.k === 'col' || e.k === 'out' && tcAlAdv(s, e.r))) { open(e.k === 'deb' ? 'tc_al_deb' : e.k === 'col' ? 'tc_al_col' : 'tc_al_out', e.id, { x: e.x }); w = true; if (e.k === 'col') col = e.id; continue; }
    if (!TCAL.nw[e.k] || e.k === 'aw' && !/대상$/.test(e.x) || t.ay[1] >= C[0] || told.has(e.id + TCAL.nw[e.k])) continue; told.add(e.id + TCAL.nw[e.k]); // v448: 취업 · 복귀 · 대상이 아닌 상은 카드에만
    t.ay[1]++; relNews(s, TCAL.nw[e.k], `🏫 ${e.g ? '옛 제자' : '제자'} ${e.k === 'hit' && e.x[0] !== '「' ? `${srNm(e.r)} —` : josa(srNm(e.r), '이가')} ${tcAlSay(e.k, e.x)}.`, { t: 2, who: [e.id], top: e.k === 'aw' || e.k === 'c1' }); // v448: 다른 사람 소식과 한 바구니로 (rel.js)
  }
  if (w || !O.length || N.length || ['tc_ev', 'tc_vp_ev'].some(k => hasQ(s, k))) return;
  npcSeeded(`${s.w.id}:tcal:${s.t}`, () => {
    const ok = m => m.p == null || s.t - m.p >= TCAL.gap, V = on && t.ay[4] !== schYr(s) ? O.filter(([, r, m]) => tcAlFam(m) && tcAlSt(s, r) === 'a' && (m.v == null || s.t - m.v >= TCAL.gap)) : [];
    if (V.length && U.chance(1 - Math.pow(1 - TCAL.p.vis, V.length))) { const e = U.wpick(V, q => t.al[q[0]]); t.ay[4] = schYr(s); e[2].v = s.t; open('tc_al_vis', e[0]); return; }
    const L = O.filter(([id, r, m]) => t.al[id] >= TCAL.rel && y - r.hs[2] - 3 >= TCAL.yr && ok(m));
    if (L.length && U.chance(TCAL.p.meet[on ? 0 : 1])) open('tc_al_meet', U.wpick(L, q => t.al[q[0]])[0]);
  });
}

// ── 제자의 진로에 하는 조언 ──
// 가르치는 일을 권할 수 있나: 교육대학원에 실제로 갈 수 있는 사람만 (teacher.js tcLicY와 같은 조건 — 지금 하는 일이 없고, 대학을 나왔거나 그 과목 업계 경력 5년)
function tcAlTe(s, r) { const y = calY(s), a = y - r.by; return s.w.P[r.id] === r && tcFree(s, r) && !r.lc && !r.wj && (r.st === 1 || r.st === 3) && a >= TCL.ga[0] && a < TCL.ga[1] && tcGsKs(s, r, y).length > 0; }
function tcAlTeGo(s, r) { r.wj = 'sc'; r.wjy = calY(s); if (wJobIdle(r)) { const q = s.w.wq = s.w.wq || []; if (!q.includes(r.id)) q.push(r.id); } }
// 마친 활동에서 갈 수 있는 다른 일 (npc.js wJobs와 같은 표)
function tcAlSrc(s, r) { const e = r.h && r.h[r.h.length - 1], T = e && s.w.T[e[2]]; return T ? Object.assign({}, T, { pop: T.pop != null ? T.pop : T.fans ? npcPopOf(T.fans, T.f) : 30 }) : null; }
function tcAlOpt(s, r) { if (s.w.P[r.id] !== r || !wJobIdle(r) || r.wj || s.people[r.id]) return false; const n = tcAlSrc(s, r); return !!n && wJobOpts(s, r, n.f, n.pop, false).some(o => o[0] !== 'sc'); }
function tcAlAdv(s, r) { return tcAlTe(s, r) || tcAlOpt(s, r); }
function tcAlPc(s, id) { return tcEvP(lv(me(s), 'edu'), s.tracks.teacher.al[id] || 0, 0); }

// ── 창 ──
function tcAlX(s, d) { const t = tcAlOf(s), r = t && d && t.al[d.id] != null && !s.army && s.t <= d.at + 1 ? tcAlP(s, d.id) : null; return r && r.st !== 2 && r.alive !== false ? { t, r, m: t.am[d.id], n: srNm(r), id: d.id, sc: tcOn(s) ? tcMySc(s) : null } : null; }
function tcAlQ(k, r) { return `\n\n"${TC_ALS[k][r.tr] || TC_ALS[k].kind}"`; }
function tcAlWho(x) { return `${x.r.hs[2] + 3}년에 졸업한 ${x.n}`; }
// 지금 어떻게 지내나 (한 문장)
function tcAlLife(s, r) {
  const st = tcAlSt(s, r), c = schCrOf(r.hs), g = calY(s) - r.hs[2] - 3;
  if (r.lc && st[0] !== 't') return r.lc[0] === 1 ? '지금은 대학에서 교직 과정을 듣는다.' : r.lc[0] === 2 ? '지금은 교육대학원에 다닌다.' : r.lc[0] === 3 ? '지금은 임용 시험을 준비한다.' : '임용 시험에 붙고 학교 자리를 기다린다.';
  return st[0] === 't' ? `지금은 ${tcAlTcN(s, r)}이다.` : st === 'a' ? `지금은 ${josa(tcAlDo(s, r), '으로')} 활동한다.` : st[0] === 'j' ? `지금은 ${josa(tcAlJob(r), '으로')} 일한다.` : st === 'g' && AG[r.ag] ? `지금은 ${AG[r.ag].n} 연습생이다.` : st === 'o' ? '활동을 마치고 쉬고 있다.' : st === 'l' ? '업계를 떠나 지낸다.' : c === 'uni' ? (g < 4 ? '지금은 대학에 다닌다.' : '대학을 졸업했다.') : c === 'work' ? '졸업하고 취직했다.' : '';
}
// 가장 큰 일 [해, 종류, 무엇]
function tcAlBest(m) { for (const k of TCAL.best) { const L = m.L.filter(e => e[1] === k); if (L.length) return k === 'aw' ? L.find(e => /대상$/.test(e[2])) || L[L.length - 1] : L[0]; } return null; }
function tcAlBig(m) { const e = tcAlBest(m); return e && ['aw', 'c1', 'pop', 'hit'].includes(e[1]) ? `${e[0]}년에는 ${tcAlSay(e[1], e[2])}. ` : ''; }
// 후배들: 그 제자가 가장 잘하는 것을 배우는 학생부터 n명 (교감이면 학교 학생 모두에서)
function tcAlJun(s, x, n) {
  const sc = x.sc, L = tcUpMe(s) ? tcVeStu(s, sc) : [...new Map(tcMyStu(s).concat(tcHrStu(s)).map(e => [e[1], e[0]])).values()], k = Object.keys(x.r.sk || {}).filter(q => q !== 'edu' && q !== 'study' && sc.T[q]).sort((a, b) => x.r.sk[b][0] - x.r.sk[a][0])[0], f = r => (k && SCH_D[r.hs[1]] && SCH_D[r.hs[1]].d.k.includes(k) ? 1 : 0);
  return U.shuffle(L).filter(r => r.id !== x.r.id).sort((a, b) => f(b) - f(a)).slice(0, n);
}
function tcAlWin(s, x, k) { const [n, pc, mo] = TCAL.st[k], L = tcAlJun(s, x, n); for (const r of L) tcWin(r, pc, tcCal(s) + 1, mo); x.sc.yp = (x.sc.yp || 0) + TCAL.yp[k]; return L.length; }
// 고른 뒤: 관계 · 스트레스 · 돈
function tcAlDone(s, x, txt, rel, o) { tcAlRel(s, x.id, rel); return txt + fx(s, o || {}); }
const tcAlE = (id, title, text, ch) => E({ id, cat: '제자', title, tag: 'career', keepPop: true, bg: s => id === 'tc_al_col' ? 'staffroom' : id === 'tc_al_vis' || (id === 'tc_al_out' && tcOn(s)) ? 'counsel' : null, cond: (s, d) => !!tcAlX(s, d) && (id !== 'tc_al_vis' && id !== 'tc_al_col' || !!tcAlX(s, d).sc), text: (s, d) => { const x = tcAlX(s, d); return x ? text(s, x, d) : ''; },
  ch: (s, d) => { const x = tcAlX(s, d); return x ? ch(s, x).map(o => Object.assign({}, o, { f: s => { const z = tcAlX(s, d); return z ? o.f(s, z) : ''; } })) : [{ t: '확인', f: () => '' }]; } });
tcAlE('tc_al_deb', '제자의 첫인사', (s, x, d) => `${tcAlGrad(s, x.r) ? tcAlWho(x) : `제자 ${x.n}`}에게서 연락이 왔다. ${d.x ? `${josa(d.x, '으로')} ` : ''}데뷔했다고 한다.${tcAlQ('th', x.r)}`, (s, x) => [
  { t: '직접 찾아가 축하한다', f: (s, x) => tcAlDone(s, x, `먼 길을 가서 ${josa(x.n, '을를')} 만났다. 잠깐이었지만 얼굴을 보고 축하해 줬다.`, 10, { stress: 2 }) },
  { t: '긴 답장을 보낸다', f: (s, x) => tcAlDone(s, x, `축하한다는 답장을 길게 보냈다. ${x.n}에게서 곧바로 고맙다는 답이 왔다.`, 5, { stress: -2 }) },
].concat(x.sc ? [{ t: '후배들에게 소식을 전한다', f: (s, x) => { const n = tcAlWin(s, x, 'tell'); return tcAlDone(s, x, `수업 시간에 ${x.n}의 데뷔 소식을 전했다.${n ? ` ${n}명이 연습실에 더 오래 남기 시작했다.` : ''}`, 3); } }] : []));
tcAlE('tc_al_vis', (s, d) => { const x = tcAlX(s, d); return x && x.sc && x.sc.id !== x.r.hs[0] ? '옛 제자의 방문' : '졸업생의 방문'; }, (s, x) => `${tcAlWho(x)}에게서 연락이 왔다. ${tcAlLife(s, x.r)} ${tcAlBig(x.m)}${x.sc.n} ${x.sc.id === x.r.hs[0] ? '후배들' : '학생들'}을 만나러 오고 싶다고 한다.${tcAlQ('re', x.r)}`, (s, x) => {
  const n = x.r.tm && npcBy(s, x.r.tm), mu = n && ['idolg', 'solo', 'band'].includes(n.f);
  return [
    { t: '특강을 부탁한다', f: (s, x) => { const c = tcAlWin(s, x, 'les'); return tcAlDone(s, x, `${josa(x.n, '이가')} 학생 ${c}명의 실기를 하나씩 봐 줬다. 끝난 뒤에도 질문이 이어졌다.`, 6, { stress: 2 }); } },
    { t: mu ? '강당 무대를 부탁한다' : '강당에서 질문받는 자리를 연다', f: (s, x) => { tcAlWin(s, x, 'shw'); return tcAlDone(s, x, mu ? `${josa(x.n, '이가')} 강당 무대에 섰다. 한동안 ${x.sc.n} 안팎이 그 이야기로 들썩였다.` : `강당이 학생들로 가득 찼다. ${josa(x.n, '은는')} 두 시간 동안 질문에 답했다.`, 6, { stress: 4 }); } },
    { t: '바쁠 테니 마음만 받는다', f: (s, x) => tcAlDone(s, x, `일에 집중하라고 했다. ${josa(x.n, '은는')} 다음에 꼭 들르겠다고 했다.`, 2) },
  ];
});
function tcAlTeCh(s, x) { const p = tcAlPc(s, x.id); return { t: '가르치는 일을 권한다', h: `받아들일 가능성 ${fmtPct(p)}`, f: (s, x) => { if (!tcAlTe(s, x.r)) return ''; const y = U.chance(tcAlPc(s, x.id)); if (y) tcAlTeGo(s, x.r); return tcAlDone(s, x, y ? `${josa(x.n, '은는')} 한참 생각하더니 교육대학원을 알아보겠다고 했다.` : `${josa(x.n, '은는')} 가르치는 일은 아직 자신이 없다고 했다.`, y ? 8 : 2, { stress: 1 }); } }; }
tcAlE('tc_al_meet', '오랜만에 만난 제자', (s, x) => `${tcAlWho(x)}에게서 오랜만에 연락이 왔다. ${[tcAlLife(s, x.r), tcAlBig(x.m).trim()].filter(Boolean).join(' ')}${tcAlQ('re', x.r)}`, (s, x) => [
  { t: '밥을 산다', h: s.money < TCAL.won ? '돈이 모자라다' : fmtWon(TCAL.won), ok: s => s.money >= TCAL.won, f: (s, x) => tcAlDone(s, x, `${josa(x.n, '과와')} 저녁을 먹었다. 학교 다니던 때 이야기로 시작해 가게가 문을 닫을 때까지 앉아 있었다.`, 8, { stress: -6, money: -TCAL.won }) },
  { t: '차를 마신다', f: (s, x) => tcAlDone(s, x, `${josa(x.n, '과와')} 한 시간쯤 이야기를 나눴다. 교복을 입던 때보다 말이 느긋해졌다.`, 5, { stress: -3 }) },
].concat(tcAlTe(s, x.r) ? [tcAlTeCh(s, x)] : [{ t: '전화로 안부를 묻는다', f: (s, x) => tcAlDone(s, x, `${josa(x.n, '과와')} 통화하며 안부를 물었다. 다음에는 얼굴을 보기로 했다.`, 2, { stress: -1 }) }]));
tcAlE('tc_al_out', '길을 찾는 제자', (s, x) => `${tcAlPast(s, x.r)} 활동을 마친 ${josa(x.n, '이가')} 만나고 싶다고 연락해 왔다.${tcAlQ('go', x.r)}`, (s, x) => [].concat(tcAlTe(s, x.r) ? [tcAlTeCh(s, x)] : [], tcAlOpt(s, x.r) ? [{
  t: '다른 일에 도전해 보라고 한다', h: `받아들일 가능성 ${fmtPct(tcAlPc(s, x.id))}`, f: (s, x) => { const n = tcAlOpt(s, x.r) && tcAlSrc(s, x.r); if (!n) return ''; const y = U.chance(tcAlPc(s, x.id)); if (y) wJobs(s, n, [x.id], true, 'sc'); return tcAlDone(s, x, y ? `${josa(x.n, '은는')} 해 보지 않은 일도 알아보겠다고 했다. 돌아가는 걸음이 조금 가벼웠다.` : `${josa(x.n, '은는')} 고개를 끄덕였지만 아직은 엄두가 나지 않는다고 했다.`, y ? 8 : 2, { stress: 1 }); } }] : [], [
  { t: '당분간 쉬라고 한다', f: (s, x) => tcAlDone(s, x, `애썼다고 먼저 말해 줬다. ${josa(x.n, '은는')} 한동안 아무 생각 없이 쉬어 보겠다고 했다.`, 5, { stress: -1 }) }]));
tcAlE('tc_al_col', '교무실에서 다시 만난 제자', (s, x) => `새로 온 선생님 가운데 낯익은 얼굴이 있다. ${tcAlWho(x)}이다. 올해부터 ${x.sc.n}에서 ${x.r.sck ? `${josa(tcTN(x.r), '을를')} ` : ''}가르친다.${tcAlQ('co', x.r)}`, (s, x) => [
  { t: '수업 준비를 도와준다', f: (s, x) => { const r = x.r; tcEdu(s, r); wGrow(s, r.sk.edu, 'edu', CO_ST_GROW * 3, 1, { tal: wTalR(s, r), by: r.by }); return tcAlDone(s, x, `첫 주 수업 계획을 함께 짰다. ${x.n} 선생님의 첫 수업은 큰 탈 없이 끝났다.`, 8, { stress: 3 }); } },
  { t: '동료 선생님으로 맞는다', f: (s, x) => tcAlDone(s, x, `${x.n} 선생님이라고 부르자 둘 다 웃음이 터졌다. 점심을 같이 먹을 사람이 하나 늘었다.`, 5, { stress: -3 }) },
  { t: '학생들에게 옛 제자라고 소개한다', f: (s, x) => { x.sc.yp = (x.sc.yp || 0) + TCAL.yp.tell; return tcAlDone(s, x, `학교 다닐 때 이야기를 꺼내자 학생들이 크게 웃었다. ${x.n} 선생님은 얼굴이 빨개졌다.`, 3, { stress: -1 }); } },
]);

// ── 제자 목록 (직업 창 '제자' 탭 · 학교를 떠난 뒤에는 프로필의 지난 경력 아래) ──
function tcAlList(s) { const t = tcAlOf(s), o = []; if (!t || !schOn(s)) return o; const M = t.am || {}; for (const id in t.al) { const r = tcAlP(s, id), m = M[id]; if (r && r.hs && m && (m.d || tcAlGrad(s, r))) o.push([id, r, m, t.al[id]]); } return o.sort((a, b) => tcAlRank(b[2], b[3]) - tcAlRank(a[2], a[3])); }
function tcAlNow(s, id, r) {
  const st = tcAlSt(s, r), c = schCrOf(r.hs), g = calY(s) - r.hs[2] - 3;
  if (st && 'dol'.includes(st) && r.lc) return tcLcTxt(r);
  return st === 'x' ? '세상을 떠남' : st[0] === 't' ? tcAlTcN(s, r) : st === 'a' ? tcAlDo(s, r) : st[0] === 'j' ? tcAlJob(r) : st === 'g' ? (AG[r.ag] ? `${AG[r.ag].n} 연습생` : '연습생') : st === 'o' ? '활동을 마침' : st === 'l' ? '업계를 떠남' : !tcAlGrad(s, r) ? `${schRec(s, r.hs[0]).n} ${schYr(s) - r.hs[2] + 1}학년` : c === 'uni' ? (g < 4 ? '대학생' : '대학 졸업') : c === 'work' ? '취업' : tcLcTxt(r) || '-';
}
function tcAlBestTx(r, m) {
  const e = tcAlBest(m); if (e) return `${e[0]}년 ${{ aw: e[2], c1: `음원 차트 1위${e[2] ? ` ${e[2]}` : ''}`, pop: '큰 인기', hit: e[2][0] === '「' ? `${e[2]} 흥행` : '흥행', back: `${e[2]} 활동`, deb: `${e[2]} 데뷔`, tc: '선생님이 됨', job: `${josa(e[2], '이가')} 됨` }[e[1]]}`;
  return r.aw && r.aw.length ? srAwLine(r.aw.slice().sort((a, b) => a % 10 - b % 10)[0]) : '-';
}
function tcAlHTML(s) {
  const L = tcAlList(s); if (!L.length) return '<div class="empty">아직 졸업한 제자가 없다.</div>';
  const te = tcMeR(s) ? tcTeLine(tcMeR(s)) : '';
  return `${te ? `<p class="hint">${U.esc(te)}</p>` : ''}<table class="list"><tr><th>이름</th><th>가르친 때</th><th>지금</th><th>가장 큰 일</th><th>관계</th></tr>${L.map(([id, r, m, v]) => `<tr><td><b>${U.esc(srNm(r))}</b></td><td>${U.esc(`${schRec(s, m.s || r.hs[0]).n} ${m.a === m.b ? m.a : `${m.a}~${m.b}`}${m.h ? ' · 담임' : ''}`)}</td><td>${U.esc(tcAlNow(s, id, r))}</td><td>${U.esc(tcAlBestTx(r, m))}</td><td>${relWord({ aff: v })}</td></tr>`).join('')}</table>`;
}
