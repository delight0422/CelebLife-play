// ═══════ v454 영재 (14-10) ═══════
// 해마다 열 살 아이들 가운데 분야마다 재능이 가장 뛰어난 아이 (문턱 min을 넘을 때만)가 영재다. 열 살~열다섯 살 사이에 한 번 세상에 알려지고, 끝내 알려지지 않는 아이도 있다
//   재능은 태어난 그대로다 — 영재라고 더 붙이는 것이 없다. 알려지는 것도 실제 일로만: 노래 · 춤 · 연기는 라이브온 영상, 나머지는 그달 방송 중인 예능 (market.js mk.E)에 나온다
//   기록: 사람 · 세계 · 풀 기록의 prd { k 분야, i 세부 (악기 · 공부 갈래), ky 알려진 해 (없으면 아직), h 'v' 영상 · 't' 방송, s 프로그램, b 방송사 }. 데뷔 팬 배수가 읽는다 (music.js debFanM · walbum.js waDebF)
//   s.w.pd { y 어디까지 골랐나 (해), r 그해 알려질 달을 굴렸나, L [[번호, 태어난 해, 알려질 달]] } — 아직 알려지지 않은 아이만
const PDG = { a: [10, 15], min: 80, p: 0.18 };
// n 분야 이름 · h 알려지는 길 ('v' 영상 · 't' 방송)
const PDG_F = {
  vocal: { n: '노래', h: 'v' }, dance: { n: '춤', h: 'v' }, acting: { n: '연기', h: 'v' }, variety: { n: '예능', h: 't' },
  piano: { n: '연주', h: 't' }, art: { n: '그림', h: 't' }, study: { n: '공부', h: 't' },
};
// 나갈 만한 예능의 형식 (분야마다 — 공부는 갈래마다). 그달에 맞는 형식이 없으면 다음 달로 미룬다. 와글 글도 형식마다 따로 (CM_POST.prd.P '분야.형식')
//   사용자 (2026-12-26): "모두의 저녁상에서 퀴즈를 왜 하고 있는데 / 장르에 좀 맞춰줘"
const PDG_G = { variety: ['토크쇼', '관찰 예능', '리얼 버라이어티'], piano: ['음악 예능', '토크쇼', '관찰 예능'], art: ['토크쇼', '관찰 예능', '리얼 버라이어티'], math: ['토크쇼', '관찰 예능', '리얼 버라이어티'], word: ['토크쇼', '관찰 예능', '여행 예능'], hist: ['토크쇼', '관찰 예능', '여행 예능'] };
const PDG_NO = /술자리|신혼|부부|솔로/; // 아이가 나가지 않는 프로그램 (이름의 낱말)
const PDG_IN = ['piano', 'keyboard', 'guitar', 'bass', 'drum'], PDG_ST = { math: '수학', word: '언어', hist: '역사' };
const PDG_AGE = ['열', '열한', '열두', '열세', '열네', '열다섯'];
// 영재의 이름표: '노래 영재' · '피아노 영재' · '수학 영재'
function pdgN(p) { return `${p.k === 'study' ? PDG_ST[p.i] || '공부' : p.k === 'piano' ? SKILLS[p.i || 'piano'].n : PDG_F[p.k].n} 영재`; }
function pdgAge(a) { return a >= 10 && a <= 15 ? PDG_AGE[a - 10] + ' 살' : `${a}살`; }
// 한 사람의 기록들 (만난 사람 · 세계 · 풀 — 같은 사람이 둘에 있을 수 있다)
function pdgRecs(s, id) { return [s.people && s.people[id], wOn(s) && s.w.P[id], tpOn(s) && s.tp.L.find(r => r.id === id)].filter(Boolean); }
function pdgOf(s, id) { for (const r of pdgRecs(s, id)) if (r.prd) return r.prd; return null; }
function pdgSet(s, id, p) { for (const r of pdgRecs(s, id)) r.prd = Object.assign({}, p); }
// 겨루는 특기: 연주는 그 아이가 배우는 악기로 (없으면 피아노)
function pdgIn(sk, pt) { return PDG_IN.includes(pt) ? pt : PDG_IN.find(k => sk && sk[k]) || 'piano'; }
// 그해 태어난 한국 아이 모두 (풀 · 플레이어의 자녀 · v457 플레이어): [번호, 재능, 연주 악기]
function pdgKids(s, b) {
  const o = s.tp.L.filter(r => r.by === b && !r.m).map(r => [r.id, { tal: tpTalR(s, r) }, pdgIn(r.sk, r.pt)]), had = new Set(o.map(e => e[0]));
  for (const id in s.people) { const x = s.people[id]; if (x.rel === '자녀' && x.by === b && x.alive !== false && x.tal && !had.has(id)) o.push([id, x, pdgIn(x.sk, x.part)]); }
  const m = me(s); if (m && m.by === b && m.tal && !m.prd) o.push([s.me, m, pdgIn(m.sk, m.part)]); // v457
  return o;
}
// 그해 태어난 아이 가운데 분야마다 1등 · 문턱. 한 아이가 두 분야에서 1등이면 더 높은 쪽 하나 (다른 분야는 비운다)
function pdgPick(s, b) {
  const K = pdgKids(s, b), B = {};
  for (const f in PDG_F) { let t = null; for (const [id, p, i] of K) { const v = talFactor(p, f === 'piano' ? i : f); if (!t || v > t.v) t = { id, v, i }; } if (t && t.v >= PDG.min && (!B[t.id] || t.v > B[t.id].v)) B[t.id] = { f, v: t.v, i: t.i }; }
  for (const id in B) {
    const e = B[id], q = { k: e.f }; if (e.f === 'piano' && e.i !== 'piano') q.i = e.i; if (e.f === 'study') q.i = Object.keys(PDG_ST)[Math.floor(seedRnd(idSeed(`${s.w.id}:pdi:${id}`))() * 3)];
    pdgSet(s, id, q); s.w.pd.L.push([id, b]);
  }
}
// 달마다 (game.js tick — 그달 예능 목록이 정해진 뒤): 1월에 그해 열 살을 고르고 알려질 달을 정한다. 한 달에 한 명까지 알려진다
function pdgMonth(s) {
  if (!wOn(s) || !tpOn(s) || !s.tp.L.length) return;
  const w = s.w, y = calY(s), P = w.pd = w.pd || { L: [] };
  //   처음 세계 · 하던 저장은 열~열다섯 살을 한 번에
  if (P.y == null) P.y = y - (PDG.a[1] - PDG.a[0]) - 1;
  while (P.y < y) pdgPick(s, ++P.y - PDG.a[0]);
  if (P.r !== y) {
    P.r = y; const t0 = s.t - calM(s); pdgPlChk(s, y); // v456
    P.L = P.L.filter(e => y - e[1] <= PDG.a[1] && pdgLive(s, e[0]));
    const M = new Set(P.L.map(e => e[2]).filter(v => v != null));
    for (const e of P.L) if (e[2] == null) { const R = seedRnd(idSeed(`${w.id}:pd:${e[0]}:${y}`)); if (R() >= PDG.p) continue; let d = t0 + Math.floor(R() * 12); if (d < s.t) continue; while (M.has(d)) d++; e[2] = d; M.add(d); }
  }
  for (const e of P.L.filter(e => e[2] != null && e[2] <= s.t).sort((a, b) => a[2] - b[2])) {
    if (!pdgLive(s, e[0])) { P.L.splice(P.L.indexOf(e), 1); continue; }
    if (e[0] === s.me) { if (pdgMyAskEv(s)) { e.length = 2; break; } continue; } // v457: 플레이어는 고른다 — 거절하면 다음 해에 다시
    if (pdgKnow(s, e[0])) { P.L.splice(P.L.indexOf(e), 1); break; } // 나갈 예능이 없는 달이면 다음 달에 다시
  }
}
// 아직 알려질 수 있는 아이: 살아 있고, 데뷔하지 않았다
function pdgLive(s, id) { const R = pdgRecs(s, id); return R.length > 0 && R.every(r => r.alive !== false && r.st !== 2 && !r.tm) && !!pdgOf(s, id); }
// 글 · 형식의 갈래: 공부는 수학 · 언어 · 역사
function pdgT(p) { return p.k === 'study' ? p.i || 'math' : p.k; }
// 그달 방송 중인 예능 가운데 맞는 형식 하나 (번호 난수로. 연주는 음악 예능이 있으면 그쪽). 없으면 null
function pdgShow(s, id, p) {
  const E = mktELive(s) ? s.w.mk.E.filter(e => !PDG_NO.test(e.n)) : [];
  const G = PDG_G[pdgT(p)] || [], M = p.k === 'piano' ? E.filter(e => e.g === G[0]) : [], A = M.length ? M : E.filter(e => G.includes(e.g)); if (!A.length) return null;
  return A[Math.floor(seedRnd(idSeed(`${s.w.id}:pds:${id}:${s.t}`))() * A.length)];
}
// 세상에 알려진다: 기록 · 소식 한 줄 · 와글 글. 나갈 예능이 없으면 false
function pdgKnow(s, id, e0) { // e0: 플레이어가 나간 예능 (v457)
  const p = pdgOf(s, id), F = PDG_F[p.k], x = pdgRecs(s, id)[0], e = F.h === 't' ? e0 || pdgShow(s, id, p) : null; if (F.h === 't' && !e) return false;
  const q = Object.assign({}, p, { ky: calY(s), h: F.h }); if (e) { q.s = e.n; q.b = e.bc; }
  pdgSet(s, id, q); pdgCastAdd(s, id); /* v455 */ pdgSchAdd(s, id); // v456
  const kid = x.rel === '자녀', nm = srNm(x), a = pdgAge(calY(s) - x.by), who = `${kid ? famCall(s, x) : a} ${nm}`, wt = e ? `${kid ? famCall(s, x) : `${a} ${pdgN(q)}`} ${nm}` : '';
  const tx = `📰 ${!e ? `${who}의 ${F.n} 영상이 ${PF.video.n}에서 화제가 됐다.` : e.my && !s.army && !matLate(s) && !s.hiatus /* 쉬는 달에는 녹화에 가지 않는다 */ ? `${josa(wt, '과와')} ${e.bc} ${e.g} 「${e.n}」에 함께 출연했다.` : `${josa(wt, '이가')} ${e.bc} ${e.g} 「${e.n}」에 출연했다.`}`, ln = [[nm, 'p', id]], pl = pdgComm(s, q, nm, a, e && e.g);
  if (id === s.me) { addLog(s, tx, 'news'); Object.assign(s.log[s.log.length - 1], { ln, pl }); } else relNews(s, 'pd', tx, { t: 0, who: [id], ln, pl }); // 한 달 넷까지의 소식 안에 든다 (rel.js relNewsOut)
  return true;
}
// 와글 글 (live.js commParts — CM_POST.prd의 갈래는 분야, 방송이면 '분야.형식')
function pdgComm(s, p, nm, a, g) {
  const sp = commSpec(s, { k: 'prd', bd: '자유 게시판', t: p.s || '', me: nm, tn: pdgT(p) + (g ? '.' + g : '') });
  sp.w = a; if (p.b) sp.b = p.b; if (p.k === 'piano') sp.i = SKILLS[p.i || 'piano'].n; return sp;
}
// 카드의 '지난 일' 한 줄 (search.js srPastLines)
function pdgLine(p) { return p && p.ky != null ? [p.ky, `${p.ky}년 ${p.h === 't' ? `${p.b} 「${p.s}」 출연` : `${PF.video.n} ${PDG_F[p.k].n} 영상 화제`} (${pdgN(p)})`] : null; }
// 와글 글 갈래마다 [제목, 본문] · 댓글 다섯. 방송은 그 형식에서 할 만한 장면으로 (토크쇼는 앉아서 하는 얘기 · 관찰은 하루 · 리얼은 멤버들과 하는 일 · 여행은 길 위 · 음악은 무대). {t} 프로그램 · {b} 방송사 · {w} 나이 · {me} 이름 · {i} 악기
CM_POST.prd = {
  P: {
    vocal: [['라이브온에 뜬 {w} 노래 영상 봤음?', '첫 소절 듣고 립싱크인 줄 알았음. 뒤에서 밥 먹으라고 부르는데 박자 하나 안 흔들리더라.'],
      ['{me} 노래 들어 본 사람?', '{w}인데 고음에서 목에 힘이 하나도 안 들어감. 이어폰 꽂고 세 번 돌려 봄.'],
      ['{w}이 부른 게 원곡보다 낫다는 영상', '과장인 줄 알고 눌렀다가 끝까지 들음. 마지막에 본인이 쑥스러워서 화면 끄는 게 제일 웃김.']],
    dance: [['라이브온 춤 영상 {w} 실화임?', '신나게 뛰는 게 아니라 박자를 쪼개서 춤. 옆에 서 있던 어른이 따라 하다가 포기함.'],
      ['{me} 춤추는 거 본 사람?', '거실에서 양말 신고 추는데 발이 안 미끄러짐. 소파에 앉아 있던 아빠 표정이 더 볼만함.'],
      ['{w}이 하루 만에 안무 땄다는 영상', '한 번 보고 바로 추는 거 편집인 줄 알았는데 한 컷으로 찍었더라. 무릎 괜찮은지 걱정됨.']],
    acting: [['라이브온에서 우는 연기 하는 {w} 봄?', '끝나자마자 눈물 닦고 과자 먹음. 나만 아직 울고 있음.'],
      ['{me} 연기 영상 보고 온 사람?', '대사 세 줄인데 앞뒤 사정이 다 보임. 카메라 앞에서 눈을 안 피하더라.'],
      ['{w}이 혼자 두 사람 연기하는 영상', '엄마한테 혼나는 장면을 혼자 다 함. 엄마 쪽이 너무 똑같아서 뒤에서 어머니 웃음 터짐.']],
    'variety.토크쇼': [['이번 주 {t} 나온 {w} 누구임?', '{b} 틀어 놨다가 리모컨 내려놓음. MC가 농담을 던지면 그걸 받아서 더 크게 돌려줌.'],
      ['요즘 {w}은 말을 저렇게 함?', '{t}에서 자기소개만 시켰는데 3분을 혼자 끌고 감. 중간에 물 마시는 박자까지 웃김.']],
    'variety.관찰 예능': [['{me} 나온 {t} 봤음?', '숙제하기 싫어서 엄마랑 협상하는 장면이 10분 나오는데 하나도 안 지루함. 결국 이김.'],
      ['{w} 등굣길이 이렇게 웃길 일임?', '{b} 「{t}」에서 학교 가는 것만 찍었는데 골목마다 아는 어른이 있음. 인사말이 다 다름.']],
    'variety.리얼 버라이어티': [['{t}에 나온 {w} 원래 멤버 아니었음?', '멤버들이 벌칙 걸고 몸 개그 다 했는데 {w}짜리 한마디에 촬영장 뒤집어짐.'],
      ['{me} 예능 처음 나온 거 맞음?', '{b} 「{t}」에서 멤버들 편 갈라 놓고 본인은 심판 봄. 판정에 아무도 항의를 못 함.']],
    'piano.음악 예능': [['{t}에 나온 {w} {i} 들었음?', '준비하는 데 한참 걸리더니 첫 마디에 다들 말을 멈춤. 손이 작은데 소리는 하나도 안 작음.'],
      ['{me} {i} 영상 찾는 사람?', '{b} 「{t}」에서 가수 반주를 했는데 나중엔 {i} 소리만 들림. 가수도 웃으면서 자리 비켜 줌.']],
    'piano.토크쇼': [['{w}이 {i} 하나로 어른들 조용히 시킴', '{t} 출연자들 떠들다가 연주 시작하니까 아무도 말 안 함. 끝나고 본인만 태연하게 자리에 앉음.'],
      ['{me} 얘기하는 거 봄?', '{b} 「{t}」에서 하루에 몇 시간 치냐고 물으니까 안 세어 봤다고 함. 옆에 앉은 어머니가 대신 한숨 쉼.']],
    'piano.관찰 예능': [['{t} 보다가 {i} 소리에 멈춤', '{w}이 학교 갔다 오자마자 가방도 안 벗고 {i}부터 찾음. 저녁 먹으라는 말을 네 번 듣고 일어남.'],
      ['{me} 연습하는 거 본 사람?', '{b} 「{t}」에서 같은 네 마디를 한 시간 치는데 칠 때마다 조금씩 다름. 스튜디오 어른들이 먼저 지침.']],
    'art.토크쇼': [['{t}에서 {w}이 그린 그림 봤음?', '얘기하는 내내 손을 움직이길래 뭔가 했더니 출연자 얼굴을 다 그려 놓음. 닮은 것보다 표정이 살아 있어서 놀람.'],
      ['{me} 공책 들고 나온 거 봄?', '{b} 「{t}」에 그동안 그린 공책을 가져왔는데 MC가 넘겨 보다가 다음 질문을 잊음.']],
    'art.관찰 예능': [['{w} 방에 걸린 그림 봤음?', '{t} 보다가 산 그림인 줄 알았음. 본인이 그린 거라고 해서 되감아 봄.'],
      ['{me} 그림 그리는 손 봄?', '{b} 「{t}」에서 놀이터 벤치에 앉아 한 시간을 그림. 지우개를 한 번도 안 씀.']],
    'art.리얼 버라이어티': [['{t} 멤버들 그림 대결 봤음?', '{w}은 심판인 줄 알았는데 참가자였음. 옆에서 그리던 멤버가 자기 그림 슬쩍 뒤집어 놓음.'],
      ['{me}한테 얼굴 맡긴 멤버들', '{b} 「{t}」에서 벌칙으로 얼굴에 그림 그려 주는데 다들 거울 보고 좋아함. 벌칙이 아니게 됨.']],
    'math.토크쇼': [['{t} 나온 {w} 봤음?', 'MC가 대출 얘기하면서 한숨 쉬니까 다 갚는 데 몇 년 걸리는지 그 자리에서 말해 줌. 위로는 안 됐음.'],
      ['{me} 얘기 듣고 온 사람?', '{b} 「{t}」에서 수학이 왜 좋냐고 물으니까 답이 하나라서 편하다고 함. 어른들이 다 고개 끄덕임.']],
    'math.관찰 예능': [['{w} 책상 위에 있는 책 봤음?', '{t}에서 간식 먹으면서 푸는 게 대학 교재임. 어머니는 뭔지 모르고 옆에 과일 놔 주심.'],
      ['{me} 마트 간 장면 봄?', '{b} 「{t}」에서 장바구니 보더니 계산대 가기 전에 합계를 말함. 10원까지 맞음.']],
    'math.리얼 버라이어티': [['{t}에서 {w}이 밥값 나누는 거 봤음?', '멤버들이 누가 얼마 냈는지 싸우는데 듣고만 있다가 한 번에 정리해 줌. 제일 덜 낸 사람도 알아냄.'],
      ['{me} 있는 팀이 다 이김', '{b} 「{t}」에서 지도 보고 제일 빠른 길을 먼저 계산해 놓음. 멤버들은 뛰고 본인은 걸어서 도착함.']],
    'word.토크쇼': [['{t} 나온 {w} 몇 개 국어 하는 거임?', '영어로 얘기하다가 일본어로 넘어가는데 본인은 바뀐 줄도 모름. 자막 팀 고생했겠더라.'],
      ['{w}이 사전 읽는다는 방송', '{b} 「{t}」에서 심심할 때 뭐 하냐고 물으니까 사전 읽는다고 함. MC가 다음 질문을 못 함.']],
    'word.관찰 예능': [['{w} 혼잣말 자막 봤음?', '{t}에서 양치하면서 영어로 중얼거리는데 자막 나오고 나서야 아이스크림 얘기인 걸 앎.'],
      ['{me} 동네에서 뭐 하는지 봄?', '{b} 「{t}」에서 외국인 이웃 분리수거를 도와주면서 두 나라 말로 설명함. 고맙다고 사탕 받음.']],
    'word.여행 예능': [['{t}에서 외국인이랑 얘기하는 {w} 봤음?', '어른들 번역기 켜는 사이에 혼자 가서 얘기하고 옴. 맛집까지 알아 옴.'],
      ['{me} 영어 하는 거 들음?', '{b} 「{t}」에서 옆자리 외국인 여행객이랑 농담을 주고받음. 통역하려던 출연자가 할 일이 없어짐.']],
    'hist.토크쇼': [['{t} 나온 {w}한테 역사 배운 사람?', '틀어 놓고 설거지하다가 물 끄고 봄. 연도를 외운 게 아니라 이유를 설명하더라.'],
      ['{me} 역사 얘기하는 거 봄?', '{b} 「{t}」에서 전투 하나를 컵이랑 접시로 설명함. MC 물컵이 성벽이 됨.']],
    'hist.관찰 예능': [['{w} 방에 인형 줄 세워 놓은 거 봤음?', '{t}에서 인형으로 조선 시대 회의를 혼자 다 함. 신하마다 목소리가 다름.'],
      ['{me} 가족 외식 장면 봄?', '{b} 「{t}」에서 칼국수 기다리는 동안 칼국수가 언제부터 있었는지 얘기함. 온 식구가 듣다가 면 다 불음.']],
    'hist.여행 예능': [['{t}에서 {w}이 안내하는 거 봄?', '안내판 앞에 서기도 전에 누가 언제 세웠는지 다 말해 줌. 출연자들이 사진 찍는 것도 잊고 따라다님.'],
      ['{me} 데리고 여행 가고 싶은 사람', '{b} 「{t}」에서 돌담 하나 앞에서 10분을 얘기함. 지나가던 사람들도 서서 들음.']],
  },
  C: {
    vocal: ['{me} 이름 외워 둠', '나 저 나이 때 리코더 불었는데', '숨은 언제 쉬는 거임?', '다음 영상 언제 올라옴?', '크면 어디까지 가려고 저러냐'],
    dance: ['{me} 이름 외워 둠', '0.5배속으로 봐도 모르겠음', '표정까지 완성형이네', '아랫집은 괜찮은 거임?', '나는 준비 운동만 따라 함'],
    acting: ['{me} 이름 외워 둠', '우리 애는 숙제 다 했다는 연기도 못함', '목소리 톤부터 다름', '이 영상만 다섯 번 봄', '나중에 시상식에서 볼 듯'],
    variety: ['{me} 이름 외워 둠', '고정 시켜 줘라', '다음 주에도 나옴?', '우리 반에 저런 애 하나씩 있었지', '재방송 언제 함?'],
    piano: ['{me} 이름 외워 둠', '나는 3년 배우고 그만뒀는데', '틀린 데 찾으려다 실패함', '소리가 어른 소리임', '재방송 언제 함?'],
    art: ['{me} 이름 외워 둠', '나는 졸라맨이 한계임', '원근법은 누가 알려 준 거임?', '색 쓰는 게 애가 아님', '그린 거 모아 놓은 데 없음?'],
    math: ['{me} 이름 외워 둠', '숙제 좀 맡기고 싶다', '우리 집 {w}은 구구단 7단에서 멈췄는데', '나는 계산기로도 틀림', '재방송 언제 함?'],
    word: ['{me} 이름 외워 둠', '나는 여권 이름도 헷갈림', '발음이 왜 저렇게 좋음?', '나는 심심하면 폰 보는데', '재방송 언제 함?'],
    hist: ['{me} 이름 외워 둠', '나는 태정태세에서 끝남', '책을 얼마나 읽은 거임?', '선생님이 긴장하실 듯', '재방송 언제 함?'],
  },
};
for (const q in CM_POST.prd.P) if (!CM_POST.prd.C[q]) CM_POST.prd.C[q] = CM_POST.prd.C[q.split('.')[0]]; // 댓글은 분야마다

// ───── v455: 영재 ② 조사와 캐스팅 ─────
// 알려진 다음 달에 그 분야의 세계 회사가 부모님께 연락한다 (회사마다 스스로 — PDG_CP). 플레이어는 알려진 달에 조사를 맡기면 (창 co_prd) 같은 달에 겨룬다 (창 co_prd2)
//   연락을 시작하는 달: 알려진 달, 아직 너무 어리면 그 일을 시작할 나이 (TP.age) 두 해 전의 1월. 그때까지 소속이나 약속이 생겼으면 없던 일
//   어디로 갈지: A플레이어 ÷ (A플레이어 + ΣA다른 회사 + R) — A 회사의 힘 · R 망설임은 접촉과 같은 식 (scout.js rcA · rcR). 회사가 뽑는 쪽의 숨은 덤은 없다
//   시작할 나이가 됐으면 바로 연습생, 아니면 약속 (풀 기록 pw — ['me' · 'ag:회사', 들어갈 달, 플레이어 회사 분야, 맡을 일, 약속할 때의 꿈]). 세계의 밴드 · 버츄얼은 연습생 자리가 없어 (밴드는 데뷔할 때 회사와 계약, 버츄얼은 새 기수) 그 회사에서 데뷔할 때까지 약속이 이어진다
//   노래 영재처럼 할 수 있는 일이 둘이면, 둘째 일을 시작할 나이 두 해 전에 아직 소속도 약속도 없을 때 그 일의 회사들이 다시 연락한다
//   s.w.pd: C [[번호, 연락을 시작하는 달, 그 일의 회사만 (둘째 연락)]] · W [세계 회사와 약속한 아이의 번호]
const PDG_K = { vocal: ['idol', 'vt'], dance: ['idol'], piano: ['band'], variety: ['vt'], acting: ['act'] };
// 세계 회사 하나가 연락할 가능성 [–, 소형, 중형, 대형] — 한 아이에게 평균 두 곳쯤 (음악 기획사가 배우 · 버츄얼의 두 배라 반)
const PDG_CP = { idol: [0, 0.05, 0.1, 0.15], band: [0, 0.05, 0.1, 0.15], vt: [0, 0.1, 0.2, 0.3], act: [0, 0.1, 0.2, 0.3] };
const PDG_DW = 2; // 밴드 · 버츄얼 약속: 데뷔할 수 있는 나이에서 이만큼 지나도 데뷔하지 못하면 약속이 끝난다
function pdgRec(s, id) { return tpOn(s) ? s.tp.L.find(r => r.id === id) || null : null; }
function pdgFree(s, r) { return !!r && !r.ag && !r.pw && !r.m && !!r.prd && wPick(s, r.id, r, 'tr'); }
// 지금 나이에 맡을 수 있는 일 (약속할 수 있는 두 해 전부터)
function pdgKs(s, r, o) { const a = calY(s) - r.by; return (PDG_K[r.prd && r.prd.k] || []).filter(k => (!o || k === o) && a >= TP.age[k][0] - RC_.pre && a <= TP.age[k][1]); }
// 알려졌다: 연락을 시작할 달을 적는다 (플레이어의 자녀는 v471부터 — 부모인 플레이어가 창 kid_prd · kid_prd_sc로 받는다)
function pdgCastAdd(s, id) {
  const r = pdgRec(s, id), K = r && !r.m && PDG_K[r.prd && r.prd.k]; if (!K) return;
  const y = Math.min(...K.map(k => r.by + TP.age[k][0] - RC_.pre)), P = s.w.pd; (P.C = P.C || []).push([id, Math.max(s.t, s.t - calM(s) + (y - calY(s)) * 12)]);
}
// 플레이어가 직접 운영하는 회사 가운데 받을 수 있는 곳 { k 일, f 분야 }
function pdgMine(s, r, o) { if (!coOn(s)) return null; for (const k of pdgKs(s, r, o)) if (RC_KF[k] && rcOwn(s, RC_KF[k])) return { k, f: RC_KF[k] }; return null; }
// 세계 회사에 지금 들어올 자리가 있나 (밴드는 자리를 두지 않는다)
function pdgSeat(s, a, k, g) { return k === 'idol' ? s.tp.L.filter(r => r.ag === a.id && r.g === g).length < tpSeats(s, a) : k === 'act' ? acTrs(s, a).length < acSeats(s, a) : k === 'vt' ? vrL(s, a).length < vrCap(s, a) : true; }
// 이달 연락하는 회사 [{ k, id 회사 번호, n 이름, A }] — 전문 CEO가 맡은 플레이어 회사도 스스로 연락한다 ({ k, f, n, A })
function pdgCos(s, r, only) {
  const o = [], R = seedRnd(idSeed(`${s.w.id}:pdc:${r.id}`)), a = calY(s) - r.by, now = k => a >= TP.age[k][0], t = coOn(s) ? coT(s) : null;
  for (const k of pdgKs(s, r, only)) {
    for (const g of k === 'act' ? acAgs(s) : (k === 'vt' ? vtAgencies() : tpAgs(s)).filter(x => x.mkt === 'kr' && !wcoMine(s, 'ag:' + x.id))) if (R() < PDG_CP[k][g.tier] && (!now(k) || pdgSeat(s, g, k, r.g))) o.push({ k, id: g.id, n: g.n, A: schAudW(s, 'ag:' + g.id).w });
    const f = RC_KF[k], F = t && f && t.f[f]; if (F && coCeo(t, f) && R() < PDG_CP[k][U.clamp(F.tier, 1, 3)] && (!now(k) || coTrFree(s, t, f) > 0)) o.push({ k, f, n: coFName(t, f), A: rcA(F.tier, F.rep) });
  }
  return o;
}
// 망설임: 연락한 회사들이 맡길 일 가운데 가장 덜 망설이는 것으로
function pdgR(s, r, L) { return Math.min(...L.map(e => rcR(s, r, e.k))); }
function pdgMe(s, m) { const F = coT(s).f[m.f]; return { k: m.k, f: m.f, me: 1, n: coFName(coT(s), m.f), A: rcA(F.tier, F.rep) }; }
// 와 줄 가능성 (단추에 나오는 값)
function pdgP(s, r, m, L) { const X = L.concat(pdgMe(s, m)), z = X.reduce((a, e) => a + e.A, 0); return X[X.length - 1].A / (z + pdgR(s, r, X)); }
// 한 곳을 고른다 (아무 데도 안 가면 null)
function pdgRoll(s, r, X) { if (!X.length) return null; let u = Math.random() * (X.reduce((a, e) => a + e.A, 0) + pdgR(s, r, X)); for (const e of X) if ((u -= e.A) < 0) return e; return null; }
// 그 회사로: 연습생이 되거나 약속한다. 돌려주는 것: 약속이면 그 나이, 바로 들어갔으면 0
function pdgGo(s, r, e) {
  const A0 = TP.age[e.k][0], early = calY(s) - r.by < A0, w = s.w.pd, nm = srNm(r), saw = scDone(s, 'p', r.id) || relPTier(s, r.id), say = x => { if (saw && !e.me) scLog(s, x, ['p', r.id], nm); };
  if (e.f) { if (early) rcPwSet(s, r, e.f, e.k, A0); else rcTrIn(s, r, e.f, e.k); }
  else if (early || e.k === 'band' || e.k === 'vt') { r.pw = ['ag:' + e.id, s.t + (early ? (r.by + A0 - calY(s)) * 12 - calM(s) : 0), null, e.k, r.k]; (w.W = w.W || []).push(r.id); }
  else { pdgIn1(s, r, AG[e.id], e.k); say(`${josa(nm, '이가')} ${e.n} 연습생이 됐다.`); return 0; }
  if (e.f && !early) { say(`${josa(nm, '이가')} 「${e.n}」 연습생이 됐다.`); return 0; }
  say(`${josa(nm, '이가')} ${josa(e.f ? `「${e.n}」` : e.n, '과와')} 연습생 약속을 했다.`); return early ? A0 : 0;
}
// 세계 회사의 연습생이 된다 (꿈이 달랐으면 바꾼다)
function pdgIn1(s, r, a, k) { rcDream(s, r, k); r.ag = a.id; r.am = s.t; schAgIn(s, r, a); }
// 꿈을 그 일로 바꾼다 (stuev.js tcDream — 가수 꿈을 정리하고 처음 배우는 특기를 더한다). 밴드는 파트도
function rcDream(s, r, k) {
  if (r.k === k) return;
  if (k === 'band') { const p = r.prd && r.prd.k === 'piano' ? r.prd.i || 'piano' : pdgIn(r.sk, r.pt); r.pt = p === 'piano' ? 'keyboard' : p; if (!r.sk[r.pt] && r.pt === 'keyboard' && r.sk.piano) r.sk.keyboard = r.sk.piano.slice(); }
  tcDream(s, r, k);
}
// v470: 데뷔할 때까지 기다리는 약속 (버츄얼 기수 · 밴드) — 회사가 문을 닫거나 기한이 지나면 풀리게 명단에도 (pdgCast)
function pdgPw(s, r, key, k) { const P = s.w.pd = s.w.pd || {}; r.pw = [key, s.t, null, k, k]; if (!(P.W = P.W || []).includes(r.id)) P.W.push(r.id); }
// 세계 회사와의 약속이 없던 일이 된다
function pdgOff(s, r) { const a = AG[r.pw[0].slice(3)], nm = srNm(r); delete r.pw; if (a && (scDone(s, 'p', r.id) || relPTier(s, r.id))) scLog(s, `${josa(nm, '과와')} ${a.n}의 연습생 약속이 없던 일이 됐다.`, ['p', r.id], nm); return false; }
// 달마다 (game.js tick — 조사가 끝난 뒤)
function pdgCast(s) {
  const P = wOn(s) && s.w.pd; if (!P || !tpOn(s)) return;
  if (!P.kv) { P.kv = 1; for (const x of people(s, q => kidOwn(q) && q.alive !== false)) { const p = pdgOf(s, x.id); if (p && p.ky != null && pAge(s, x) < 19) { pdgCastAdd(s, x.id); pdgSchAdd(s, x.id); } } } // v471: 이미 알려진 자녀
  if (P.C) {
    P.C = P.C.filter(e => {
      if (s.t < e[1]) return true; const r = pdgRec(s, e[0]); if (!pdgFree(s, r)) return false; // 그사이 소속이나 약속이 생겼다 · 떠났다
      if (auIn(s, r.id)) { e[1] = s.t + 1; return true; } // 오디션 프로그램에 나가는 동안은 미룬다
      const own = kidOwnId(s, r.id), ask = own && !s.people[r.id].kok && pAge(s, s.people[r.id]) < 19; if (s.t === e[1] && !own) { const m = pdgMine(s, r, e[2]); if (m && scSlots(s) > 0 && !scIng(s, 'p', r.id) && !scDone(s, 'p', r.id) && scCan(s, 'p', r.id)) queueEv(s, 'co_prd', 0, { id: r.id, f: m.f, o: e[2] }, true); return true; }
      const L = pdgCos(s, r, e[2]), m = pdgMine(s, r, e[2]);
      if (ask) { if (L.length) queueEv(s, 'kid_prd', 0, { id: r.id, L }, true); } else if (m && !own && scDone(s, 'p', r.id) && !rcCd(s, 'p', r.id)) queueEv(s, 'co_prd2', 0, { id: r.id, k: m.k, f: m.f, o: e[2], L }, true); else { const g = pdgRoll(s, r, L); if (g) pdgGo(s, r, g); }
      const k2 = PDG_K[r.prd.k].filter(k => r.by + TP.age[k][0] - RC_.pre > calY(s))[0]; if (!k2 || r.ag || r.pw) return false; // 둘째 일의 연락
      e[1] = s.t - calM(s) + (r.by + TP.age[k2][0] - RC_.pre - calY(s)) * 12; e[2] = k2; return true;
    });
    if (!P.C.length) delete P.C;
  }
  if (P.W) {
    P.W = P.W.filter(id => {
      const r = pdgRec(s, id), w = r && r.pw, a = w && w[0] !== 'me' && AG[w[0].slice(3)], k = w && w[3]; if (!w || w[0] === 'me' || r.ag) return false;
      if (!a || a.off || wcoMine(s, w[0]) || ![k, w[4]].includes(r.k) /* 그사이 꿈을 바꿨다 */ || calY(s) - r.by > TP.age[k][1]) return pdgOff(s, r);
      if (s.t < w[1]) return true;
      if (k === 'band' || k === 'vt') { rcDream(s, r, k); return calY(s) - r.by <= (k === 'vt' ? VR.a[0] : TP.deb.band[0]) + PDG_DW || pdgOff(s, r); } // 그 회사에서 데뷔할 때까지 (npc.js tpDebut · vrNew)
      if (pdgSeat(s, a, k, r.g)) { delete r.pw; pdgIn1(s, r, a, k); return false; }
      return s.t - w[1] < RC_.wait || pdgOff(s, r);
    });
    if (!P.W.length) delete P.W;
  }
}
// 세대교체 (npc.js npcCarry): 달 값을 옮긴다. 플레이어 회사와의 약속은 회사와 함께 끝난다
function pdgCarry(w, L, D) {
  for (const r of L || []) if (r.pw) { if (r.pw[0] === 'me') delete r.pw; else r.pw[1] += D; }
  const P = w && w.pd; if (P) { delete P.me; for (const e of P.L) if (e[2] != null) e[2] += D; for (const e of (P.C || []).concat(P.S || [])) e[1] += D; }
}
// 영재를 알리는 첫 줄
function pdgWho(p) { return p.h === 't' ? `${p.b} 「${p.s}」에 나온 아이다.` : `${PF.video.n}에서 화제가 된 ${PDG_F[p.k].n} 영상의 주인공이다.`; }
function pdgId(s, r) { return `${srNm(r)} · ${calY(s) - r.by}세 · ${r.g === '여' ? '여성' : '남성'} · ${srRg(schRgOf(s, r))}`; }
function pdgDrN(r) { return RC_KN[r.k] || (TP_OD[r.k] && r.k !== 'etc' ? TP_OD[r.k].n : '아직 없음'); }
function pdgNs(L) { const N = L.map(e => e.n); return N.length === 2 ? `${josa(N[0], '과와')} ${N[1]}` : N.join(' · '); }
E({
  id: 'co_prd', cat: '캐스팅', tag: 'career', bg: 'meeting', keepPop: true, title: (s, d) => pdgN((pdgRec(s, d.id) || {}).prd || { k: 'vocal' }),
  cond: (s, d) => { const r = coOn(s) && d && pdgRec(s, d.id); return !!r && pdgFree(s, r) && !!pdgMine(s, r, d.o) && !!scWho(s, 'p', d.id); },
  text: (s, d) => { const r = pdgRec(s, d.id); return `${pdgWho(r.prd)}\n\n${pdgId(s, r)}`; },
  ch(s, d) { const c = scWho(s, 'p', d.id); return [{ t: '지켜본다', no: 1, f: () => '' }, { t: '조사를 맡긴다', ok: () => !!c, h: c ? `${c[1].id === s.me ? '직접' : `${c[2] === 'hf' ? '헤드헌터' : '캐스팅 디렉터'} ${c[1].name}`} · 한 달` : '모두 조사 중', f: s => { const x = scPut(s, 'p', d.id); return x ? `${josa(srNm(pdgRec(s, d.id)), '을를')} 조사하기 시작했다.` : ''; } }]; },
});
E({
  id: 'co_prd2', cat: '캐스팅', tag: 'career', bg: 'meeting', keepPop: true, title: (s, d) => pdgN((pdgRec(s, d.id) || {}).prd || { k: 'vocal' }),
  cond: (s, d) => { const r = coOn(s) && d && pdgRec(s, d.id); return !!r && pdgFree(s, r) && !!pdgMine(s, r, d.o); },
  init(s, d) { const m = pdgMine(s, pdgRec(s, d.id), d.o); d.k = m.k; d.f = m.f; d.L = pdgLive2(d.L); },
  text: (s, d) => { const r = pdgRec(s, d.id), sk = rcSkLine(s, d.id); return `${pdgId(s, r)}\n꿈: ${pdgDrN(r)}${sk ? '\n' + sk : ''}${d.L.length ? `\n\n${pdgNs(d.L)}도 연락하고 있다.` : ''}`; },
  ch(s, d) {
    const r = pdgRec(s, d.id), A0 = TP.age[d.k][0], early = calY(s) - r.by < A0, full = !early && coTrFree(s, coT(s), d.f) <= 0, p = pdgP(s, r, d, d.L);
    return [{ t: '그만둔다', no: 1, f: s => { const g = pdgRoll(s, r, d.L); if (g) pdgGo(s, r, g); return ''; } },
      { t: '부모님께 연락한다', ok: () => !full, h: full ? '연습실에 자리가 없다' : `와 줄 가능성 ${fmtPct(p)}${early ? ` · ${A0}세가 되면 들어온다` : ''}`, f: s => {
        const nm = srNm(r), g = pdgRoll(s, r, d.L.concat(pdgMe(s, d))); if (!g) { rcNoSet(s, 'p', d.id); return `${josa(nm, '은는')} 부모님과 상의한 끝에 제안을 거절했다.`; }
        if (!g.me) { pdgGo(s, r, g); return `${josa(nm, '은는')} ${josa(g.f ? `「${g.n}」` : g.n, '을를')} 골랐다.`; }
        const a = pdgGo(s, r, g); return a ? `${josa(nm, '이가')} ${r.by + a}년에 「${g.n}」 연습생으로 들어오기로 약속했다.` : `${josa(nm, '이가')} 「${g.n}」 연습생으로 들어왔다.`;
      } }];
  },
});
// 창이 뜰 때까지 남아 있는 회사만
function pdgLive2(L) { return (L || []).filter(e => e.f || AG[e.id] && !AG[e.id].off && AG[e.id].n === e.n); }

// ───── v456: 영재 ③ 학교의 입학 권유 ─────
// 그림 · 공부 영재가 알려진 다음 달, 맞는 학교가 부모님께 나중에 와 달라고 권한다. 세계의 학교는 스스로 (가능성 PDG_SR.min — '재능 있는 중학생 찾기' 홍보에 힘쓰면 그만큼), 플레이어가 이사장 · 교장인 학교는 창 so_prd
//   어디로: A ÷ (ΣA + R). A 그 학교에 가고 싶은 마음 (school.js schOpts와 같은 몫 — 명성 · 특색 · 장학금 · 만족도 · 홍보 · 입학 설명회. 지망 차례와 무작위는 뺀다: 창에 나오는 가능성 그대로 고르게, 다닐 수 없게 멀어 기숙사에 살아야 하면 × far) · R 망설임 (r0, 연예 쪽 꿈이면 × ent)
//   약속은 영재 기록에 prd.pl [학교, 학과, 입학 해, 약속한 해] — hs에는 미리 적지 않는다 (그해 입시가 통째로 건너뛰어진다). 입시 때 그 학과의 한 자리를 먼저 쓴다 (pdgAdmit). 학비가 있는 외고는 세 해 모두 전액 장학금
//   s.w.pd.S [[번호, 권할 달]]
const PDG_S = { art: { ani: ['cm', 'an'] }, study: { fl: ['ef', 'jf'], com: ['fn'] } };
const PDG_SR = { r0: 40, ent: 2, far: 0.7, min: 0.25 }, PDG_ENT = new Set(['idol', 'band', 'vt', 'act', 'mdl', 'dnc', 'cmp']);
function pdgSchAdd(s, id) { const p = pdgOf(s, id), x = pdgRecs(s, id)[0]; if (p && id !== s.me && PDG_S[p.k] && schOn(s) && x) (s.w.pd.S = s.w.pd.S || []).push([id, s.t + 1]); }
// 입시에 쓰는 꼴의 기록 (풀에 없으면 만난 사람에서 — schpa.js schPRec)
function pdgSchRec(s, id) { const r = pdgRec(s, id), x = s.people && s.people[id]; return r || (x && x.sk && x.tal ? schPRec(s, x) : null); }
// 아직 권할 수 있는 아이: 살아 있고, 고등학교가 정해지지 않았고, 그 아이의 입시가 지나지 않았다
function pdgSchOk(s, r) { const p = r && pdgOf(s, r.id); return !!p && !p.pl && !r.hs && pdgLive(s, r.id) /* 플레이어 회사의 연습생도 학교는 다닌다 */ && (s.w.ay == null || s.w.ay < r.by + 15) && calY(s) - r.by <= 15; }
// 맞는 학교 [{ sc, d 학과, A }] — 학교마다 그 아이가 가장 잘할 학과 하나
function pdgSchL(s, r) {
  const T = PDG_S[(pdgOf(s, r.id) || {}).k], ye = r.by + 16, o = []; if (!T) return o; const rg = schRgOf(s, r), tl = { tal: r.tal || tpTalR(s, r) };
  for (const sc of Object.values(s.w.S)) {
    const D = (T[sc.ty] || []).filter(d => schDpTk(sc, d) && !(sc.op && ye < sc.op)), far = D.length > 0 && schFar(rg, sc); if (!D.length || far && !sc.dm) continue;
    const d = D.map(d => [d, schScore(s, r, sc, SCH_D[d].d)]).sort((a, b) => b[1] - a[1])[0][0], x = SCH_D[d].d, top = x.k.filter(k => r.sk[k]).sort((p, q) => r.sk[q][0] - r.sk[p][0])[0];
    const a = sc.fm + (top && (sc.ft || []).includes(top) ? 4 : 0) + (sc.fd === d ? 3 : 0) + (SCH_TY[sc.ty].fee ? SCH_SB.sb[1] * SCH_SB.sw[schWealthT(r)] : 0) + schStuA(sc) + schPbA(sc, far, () => schPbTl(tl, x)) + (sc.ab && calY(s) * 12 + calM(s) - sc.ab[0] * 12 - 8 < 6 ? sc.ab[1] : 0);
    o.push({ sc: sc.id, d, A: Math.max(5, a) * (far ? PDG_SR.far : 1) });
  }
  return o;
}
// 플레이어가 정하는 학교 (이사장 · 교장 — 결정하지 못하는 동안은 세계의 학교처럼 스스로)
function pdgSchMe(s) { return new Set(soAway(s) ? [] : soMine(s).concat(Object.values(s.w.S).filter(sc => schPrMine(s, sc))).map(sc => sc.id)); }
function pdgSchR(r) { return PDG_SR.r0 * (PDG_ENT.has(r.k) ? PDG_SR.ent : 1); }
function pdgSchP(r, e, L) { return e.A / (L.reduce((a, z) => a + z.A, e.A) + pdgSchR(r)); }
function pdgSchRoll(r, X) { if (!X.length) return null; let u = Math.random() * (X.reduce((a, e) => a + e.A, 0) + pdgSchR(r)); for (const e of X) if ((u -= e.A) < 0) return e; return null; }
function pdgSchGo(s, r, e) {
  pdgSet(s, r.id, Object.assign({}, pdgOf(s, r.id), { pl: [e.sc, e.d, r.by + 16, calY(s)] })); const nm = srNm(r);
  if (!e.me && (scDone(s, 'p', r.id) || relPTier(s, r.id))) scLog(s, `${josa(nm, '이가')} ${s.w.S[e.sc].n} 입학을 약속했다.`, ['p', r.id], nm);
}
// 달마다 (game.js tick — pdgCast 다음)
function pdgInv(s) {
  const P = wOn(s) && s.w.pd; if (!P || !P.S || !schOn(s)) return;
  P.S = P.S.filter(([id, t]) => {
    if (s.t < t) return true; const r = pdgSchRec(s, id); if (!r || !pdgSchOk(s, r)) return false;
    const R = seedRnd(idSeed(`${s.w.id}:pdv:${id}`)), me = pdgSchMe(s), A = pdgSchL(s, r), M = A.filter(e => me.has(e.sc)), L = A.filter(e => { const sc = s.w.S[e.sc]; return !me.has(e.sc) && R() < Math.max(PDG_SR.min, sc.pb === 2 ? schPbP(sc) : 0); });
    if (kidOwnId(s, id)) { const K = M.map(e => Object.assign({ me: 1 }, e)).concat(L).sort((a, b) => b.A - a.A).slice(0, 5); if (K.length) queueEv(s, 'kid_prd_sc', 0, { id, L: K }, true); return false; } // v471
    if (M.length) queueEv(s, 'so_prd', 0, { id, M: M.sort((a, b) => b.A - a.A).slice(0, 3), L }, true); else { const e = pdgSchRoll(r, L); if (e) pdgSchGo(s, r, e); }
    return false;
  });
  if (!P.S.length) delete P.S;
}
// 해마다 1월 (pdgMonth): 문을 닫거나 그 학과를 닫은 학교와의 약속을 지운다 (나중에 다시 열어도 돌아오지 않는다)
function pdgPlChk(s, y) {
  if (!schOn(s)) return; const f = r => { const p = r.prd && r.prd.pl; if (!p || r.hs || y - r.by > 16) return; const sc = s.w.S[p[0]]; if (!sc || sc.cls || !schDpTk(sc, p[1])) { const z = Object.assign({}, r.prd); delete z.pl; pdgSet(s, r.id, z); } };
  for (const r of s.tp.L) f(r); for (const id in s.people) if (id !== s.me) f(s.people[id]); // 플레이어의 약속은 pdgMyMonth가 알리고 지운다
}
// 그사이 문을 닫거나 그 학과를 닫은 학교는 뺀다
function pdgSchLive(s, L) { return (L || []).filter(e => s.w.S[e.sc] && schDpTk(s.w.S[e.sc], e.d)); }
E({
  id: 'so_prd', cat: '학교', tag: 'career', keepPop: true, who: (s, d) => (s.w.S[d.M[0].sc] || {}).n, title: (s, d) => pdgN(pdgOf(s, d.id) || { k: 'art' }),
  cond: (s, d) => { const r = d && wOn(s) && pdgSchRec(s, d.id); return !!r && pdgSchOk(s, r) && pdgSchLive(s, d.M).length > 0; },
  init(s, d) { d.M = pdgSchLive(s, d.M); d.L = pdgSchLive(s, d.L); },
  text: (s, d) => { const r = pdgSchRec(s, d.id); return `${pdgWho(pdgOf(s, d.id))}\n\n${pdgId(s, r)}\n꿈: ${pdgDrN(r)}${d.L.length ? `\n\n${pdgNs(d.L.map(e => s.w.S[e.sc]))}도 입학을 권하고 있다.` : ''}`; },
  ch(s, d) {
    const r = pdgSchRec(s, d.id), nm = srNm(r);
    return [{ t: '지켜본다', no: 1, f: s => { const e = pdgSchRoll(r, d.L); if (e) pdgSchGo(s, r, e); return ''; } }].concat(d.M.map(m => ({ t: d.M.length > 1 ? `${s.w.S[m.sc].n} 입학을 권한다` : '입학을 권한다', h: `${SCH_TY[s.w.S[m.sc].ty].fee ? '전액 장학금 · ' : ''}약속할 가능성 ${fmtPct(pdgSchP(r, m, d.L))}`, f: s => {
      const e = pdgSchRoll(r, d.L.concat(Object.assign({ me: 1 }, m))); if (!e) return `${josa(nm, '은는')} 부모님과 상의한 끝에 아직 정하지 않기로 했다.`;
      pdgSchGo(s, r, e); const sc = s.w.S[e.sc]; return e.me ? `${josa(nm, '이가')} ${r.by + 16}년에 ${sc.n} ${SCH_D[e.d].d.n}에 입학하기로 약속했다.` : `${josa(nm, '은는')} ${josa(sc.n, '을를')} 골랐다.`;
    } })));
  },
});
// ── v471: 알려진 자녀에게 온 연락 ── 부모인 플레이어가 고른다 (자녀가 가고 싶은 곳부터). 말리면 다른 첫 계약과 같다 (kid.js kid_ask)
function pdgKidHd(s, x) { const p = pdgOf(s, x.id), w = `${famCall(s, x)} ${x.name}`; return p.h === 't' ? `${josa(w, '이가')} 나온 「${p.s}」 방송` : `${w}의 ${PDG_F[p.k].n} 영상`; }
E({
  id: 'kid_prd', cat: '가족', tag: 'family', keepPop: true, title: '집으로 온 연락',
  cond: (s, d) => { const x = d && s.people[d.id]; return !!x && kidOwn(x) && x.alive !== false && pdgFree(s, pdgRec(s, d.id)) && pdgLive2(d.L).length > 0; },
  init(s, d) { d.L = pdgLive2(d.L).sort((a, b) => b.A - a.A).slice(0, 5); },
  text: (s, d) => { const x = s.people[d.id]; return `${josa(pdgKidHd(s, x), '을를')} 본 회사 ${['', '한', '두', '세', '네', '다섯'][d.L.length]} 곳에서 연락이 왔다.\n꿈: ${pdgDrN(pdgRec(s, d.id))}`; },
  ch: (s, d) => d.L.map(e => {
    const x = s.people[d.id], r = pdgRec(s, d.id), A0 = TP.age[e.k][0], y = calY(s) - r.by < A0, a = e.id && AG[e.id], c = a && wcoOn(s) && s.w.C['ag:' + e.id], F = e.f && coT(s).f[e.f];
    return { t: e.f ? `「${e.n}」` : e.n, h: `${KA_SZ[a ? a.tier : F ? F.tier : 1] || ''}${c || F ? ` · 평판 ${Math.round(c ? c.r : F.rep)}` : ''} · ${KA_J[e.k]}${y ? ` · ${A0}세가 되면 들어간다` : ''}`, f: s => { x.kok = 1; x.kin = s.t; const z = pdgGo(s, r, e), n = e.f ? `「${e.n}」` : e.n; return z ? `${josa(x.name, '이가')} ${r.by + z}년에 ${n} ${josa(KA_J[e.k], '으로')} 들어가기로 약속했다.` : r.pw ? `${josa(x.name, '이가')} ${josa(n, '과와')} ${KA_J[e.k]} 약속을 했다.` : `${josa(x.name, '이가')} ${n}의 ${josa(KA_J[e.k], '이가')} 되었다.`; } };
  }).concat([{ t: '말린다', no: 1, f: s => kidNo(s, s.people[d.id]) }]),
});
E({
  id: 'kid_prd_sc', cat: '가족', tag: 'family', keepPop: true, title: '집으로 온 연락',
  cond: (s, d) => { const x = d && s.people[d.id], r = x && pdgSchRec(s, d.id); return !!r && kidOwn(x) && pdgSchOk(s, r) && pdgSchLive(s, d.L).length > 0; },
  init(s, d) { d.L = pdgSchLive(s, d.L); },
  text: (s, d) => { const x = s.people[d.id]; return `${josa(pdgKidHd(s, x), '을를')} 본 학교 ${['', '한', '두', '세', '네', '다섯'][d.L.length]} 곳에서 입학을 권했다.\n꿈: ${pdgDrN(pdgSchRec(s, d.id))}`; },
  ch: (s, d) => d.L.map(e => { const x = s.people[d.id], r = pdgSchRec(s, d.id), sc = s.w.S[e.sc]; return { t: sc.n, h: `${SCH_D[e.d].d.n} · 명성 ${Math.round(sc.fm)}${SCH_TY[sc.ty].fee ? ' · 전액 장학금' : ''}`, f: s => { pdgSchGo(s, r, Object.assign({}, e, { me: 1 })); return `${josa(x.name, '이가')} ${r.by + 16}년에 ${sc.n} ${SCH_D[e.d].d.n}에 입학하기로 약속했다.`; } }; }).concat([{ t: '아직 정하지 않는다', no: 1, f: () => '' }]),
});
// 입시 (school.js schAdmit): 약속한 아이는 그 학과의 한 자리를 먼저 쓴다 → [{ r, k, o }]. 그 학교 · 학과가 문을 닫았거나 다닐 수 없게 됐으면 약속을 지우고 보통 입시를 치른다
function pdgAdmit(s, K, ye, cap, dq) {
  const o = [];
  for (const r of K) {
    const q = pdgOf(s, r.id), p = q && q.pl; if (!p) continue; const sc = s.w.S[p[0]], k = p[0] + '.' + p[1], far = !!sc && schFar(schRgOf(s, r), sc);
    if (!sc || p[2] !== ye || !(cap[k] > 0) || !schDpTk(sc, p[1]) || far && !(dq[k] > 0)) { const z = Object.assign({}, q); delete z.pl; pdgSet(s, r.id, z); continue; }
    cap[k]--; if (far) dq[k]--; o.push({ r, k, o: { sc, d: SCH_D[p[1]].d, far, k } });
  }
  return o;
}
// 뽑은 뒤: 합격자 명단의 맨 앞에 넣는다 (합격선 · 장학금 점수는 보통 입시로 들어온 아이들의 것 그대로)
function pdgAdmitIn(s, W, R, ye) {
  for (const e of W) {
    const h = R.H[e.k] = R.H[e.k] || [], sc = e.o.sc, S = h.length ? h[0].P[h[0].i].S : schScore(s, e.r, sc, e.o.d); h.unshift({ r: e.r, pd: 1 /* 합격선에서 뺀다 (school.js schAdOf) */, i: 0, j: SCH_TY[sc.ty].fee ? 2 : 0, P: [{ k: e.k, S, o: e.o }] });
    R.ap[e.k] = (R.ap[e.k] || 0) + 1; if (e.o.far) R.af[e.k] = (R.af[e.k] || 0) + 1;
    const nm = srNm(pdgRecs(s, e.r.id)[0] || e.r), pn = pdgN(pdgOf(s, e.r.id)); (sc.yj = sc.yj || []).push([ye, e.r.id, pn]); if (sc.yj.length > 20) sc.yj.shift(); if (e.r.id !== s.me) schOpNews(s, sc, `${pn} ${josa(nm, '이가')} 약속대로 ${e.o.d.n}에 합격했다.`);
  }
}
// 영재로 들어온 학비 있는 학교의 학생인가 (해마다 다시 정하는 장학금에서 전액 그대로 — school.js schSchY)
function pdgSj(r, sc) { const p = r.prd && r.prd.pl; return !!p && p[0] === sc.id && !!SCH_TY[sc.ty].fee; }
// 카드의 '지난 일' 한 줄
function pdgPlLine(s, p) { const q = p && p.pl, sc = q && wOn(s) && schRec(s, q[0]); return sc ? [q[3], `${q[3]}년 ${sc.n} 입학 약속`] : null; }

// ───── v457: 영재 ④ 플레이어가 영재일 때 ─────
// 플레이어도 열 살이 되는 해에 그해 아이들과 똑같이 겨룬다 (pdgKids). 영재면 세계 아이와 같은 확률로 알려질 달이 오고, 그달에 고른다 (창 me_prd) — 거절하면 다음 해에 다시 올 수 있다
//   알려진 다음 달 (그 일을 시작할 나이 두 해 전부터) 세계의 회사 · 학교가 부모님께 연락한다 — 누가 연락할지는 세계 아이와 같은 확률 (PDG_CP · PDG_SR.min). 회사는 창 me_prd_co, 학교는 me_prd_sc
//   s.w.pd.me 연락이 오는 달 · s.flags.prdW { ag, n 회사 이름, k 맡을 일, part, t 계약 창이 뜰 달 } 나이가 안 돼 약속만 한 회사 · 학교와의 약속은 세계 아이와 같은 칸 (me(s).prd.pl)
const PDG_MA = { idol: 11, band: 13, vt: 14, act: 8 }, PDG_MN = { idol: '아이돌 연습생', band: '밴드 연습생', vt: '버츄얼 아이돌', act: '아역 배우' };
const PDG_MW = { variety: '말을 재밌게 하는', art: '그림을 잘 그리는', math: '수학을 잘하는', word: '외국어를 잘하는', hist: '역사를 잘 아는' };
function pdgMyFam(s) { return parentsAlive(s).length ? '부모님' : '가족'; }
function pdgMyPart(p) { const k = p.i || 'piano'; return k === 'piano' ? 'keyboard' : k; }
// 출연 제의의 까닭 (형식마다)
function pdgMyAsk(p, g) {
  const w = p.k === 'piano' ? `${josa(SKILLS[p.i || 'piano'].n, '을를')} 잘 치는` : PDG_MW[pdgT(p)];
  return g === '음악 예능' ? `무대에서 ${josa(SKILLS[p.i || 'piano'].n, '을를')} 연주해 달라고 한다.` : g === '관찰 예능' ? `${w} 아이의 하루를 찍고 싶다고 한다.` : g === '리얼 버라이어티' ? `${w} 아이를 찾고 있다며, 멤버들과 하루를 함께해 달라고 한다.` : g === '여행 예능' ? `${w} 아이를 찾고 있다며, 여행에 함께 가 달라고 한다.` : `${w} 아이의 이야기를 듣고 싶다고 한다.`;
}
// 알려질 달이 됐다 (pdgMonth): 창을 띄운다. 나갈 예능이 없으면 false (다음 달에 다시)
function pdgMyAskEv(s) {
  const p = me(s).prd, e = PDG_F[p.k].h === 't' ? pdgShow(s, s.me, p) : null; if (PDG_F[p.k].h === 't' && !e) return false;
  let sh = null; if (e) { sh = genShow(s, 0, false, null, e); sh.p = Math.max(sh.p, 0.5); }
  queueEv(s, 'me_prd', 0, { sh, e: e ? { n: e.n, bc: e.bc, g: e.g } : null }, true); return true;
}
function pdgMyKnown(s, e) {
  pdgKnow(s, s.me, e); const p = me(s).prd, K = PDG_K[p.k], T = K ? Math.max(s.t + 1, Math.min(...K.map(k => PDG_MA[k] - RC_.pre)) * 12) : s.t + 1; s.w.pd.me = T; s.w.pd.L = s.w.pd.L.filter(z => z[0] !== s.me);
  milestone(s, p.h === 't' ? `${age(s)}세에 ${p.b} 「${p.s}」에 ${josa(pdgN(p), '으로')} 출연했다.` : `${age(s)}세에 ${PDG_F[p.k].n} 영상이 ${PF.video.n}에서 화제가 됐다.`);
}
E({
  id: 'me_prd', cat: '방송', tag: 'career', keepPop: true, title: (s, d) => d.sh ? '출연 제의' : `${PDG_F[me(s).prd.k].n} 영상`,
  cond: (s, d) => { const p = me(s).prd; return !!d && !!p && p.ky == null && wOn(s) && !!s.w.pd && age(s) < 17; },
  text: (s, d) => { const p = me(s).prd; return d.sh ? `${d.sh.bc} ${d.sh.genre} 「${d.sh.title}」 제작진이 ${pdgMyFam(s)}께 연락해 왔다.\n\n${pdgMyAsk(p, d.sh.genre)}`.replace('가족께', '집으로') : `${josa(pdgMyFam(s), '이가')} 휴대폰으로 찍은 ${PDG_F[p.k].n} 영상을 ${PF.video.n}에 올리고 싶어 한다.`; },
  ch: (s, d) => d.sh ? [{ t: '거절한다', no: 1, f: () => `「${d.sh.title}」 출연을 거절했다.` }, { t: '나간다', h: `잘될 가능성 ${fmtPct(d.sh.p)}`, f: s => { const x = doShow(s, d.sh); pdgMyKnown(s, d.e); return x; } }]
    : [{ t: '올리지 않는다', no: 1, f: () => '영상을 올리지 않기로 했다.' }, { t: '올린다', f: s => { pdgMyKnown(s, null); return `영상이 며칠 만에 퍼졌다. 모르는 사람들이 ${PDG_F[me(s).prd.k].n} 영상 이야기를 한다.` + fx(s, { fkr: Math.round(Math.pow(10, 3 + VAR_POW[0] * 0.4) * U.fl(1, 3) * popSpeed(s) * myRoom(s, 'kr')), fame: 1 }); } }],
});
// 그 일을 새로 시작할 수 있나
function pdgMyOk(s, k) { return !agencyContract(s) && (k === 'idol' || k === 'band' ? !trackOn(s, 'idol') && !trackOn(s, 'band') : k === 'vt' ? !viOn(s) && !trackOn(s, 'youtube') && !s.flags.vtBan : !trackOn(s, 'actor')); }
// 연락하는 회사 (많아야 다섯 — 힘이 큰 곳부터). 연습생 자리는 보지 않는다 — 플레이어가 보는 오디션과 같게
function pdgMyCos(s) {
  const p = me(s).prd, R = seedRnd(idSeed(`${s.w.id}:pdm:${s.me}`)), o = [];
  for (const k of PDG_K[p.k] || []) for (const a of k === 'act' ? acAgs(s) : (k === 'vt' ? vtAgencies() : musicAgencies()).filter(x => x.mkt === 'kr' && !wcoMine(s, 'ag:' + x.id))) {
    if (R() >= PDG_CP[k][U.clamp(a.tier, 1, 3)] || k === 'band' && a.tier > 2 || !pdgMyOk(s, k) || age(s) < PDG_MA[k] - RC_.pre || agCut(s, a.id)) continue; const V = schPaV(s, 'ag:' + a.id);
    o.push({ k, ag: a.id, n: a.n, r: Math.round(V && V.c.r || 0), A: schAudW(s, 'ag:' + a.id).w });
  }
  return o.sort((a, b) => b.A - a.A).slice(0, 5);
}
// 첫 계약 창 (inbox.js startNego — 오디션에 붙은 뒤와 같은 창)
function pdgMyNego(s, k, id) {
  const a = AG[id], pt = pdgMyPart(me(s).prd || {}), P = k === 'idol' ? idolAudP(s, a) : k === 'band' ? bandTrP(s, a, pt) : k === 'vt' ? vtAudP(s, a) : actorAudP(s, a), b = { ag: id, agN: a.n, cut: a.cut, lev: U.clamp((P - 0.5) * 0.8 + 0.3, 0.3, 0.8) };
  return startNego(s, k === 'idol' || k === 'band' ? Object.assign(b, { kind: 'idol', months: 84 + coLongC(a), trC: trContractText(s) }, k === 'band' ? { k2: 'band', part: pt } : {}) : Object.assign(b, { kind: k === 'vt' ? 'vidol' : 'actor', months: 48 + coLongC(a) }));
}
function pdgMyLive(s, L) { return (L || []).filter(e => AG[e.ag] && !AG[e.ag].off && AG[e.ag].n === e.n && pdgMyOk(s, e.k)); }
E({
  id: 'me_prd_co', cat: '캐스팅', tag: 'career', keepPop: true, title: '집으로 온 연락',
  cond: (s, d) => !!d && !!me(s).prd && pdgMyLive(s, d.L).length > 0, init(s, d) { d.L = pdgMyLive(s, d.L); },
  text: (s, d) => { const p = me(s).prd; return `${p.h === 't' ? `「${p.s}」 방송` : `${PDG_F[p.k].n} 영상`}을 본 회사 ${['', '한', '두', '세', '네', '다섯'][d.L.length]} 곳에서 ${pdgMyFam(s)}께 연락이 왔다.\n\n오디션 없이 바로 계약서를 받아 볼 수 있다.`.replace('가족께', '집으로'); },
  ch: (s, d) => d.L.map(e => { const y = age(s) < PDG_MA[e.k]; return { t: `${e.n}`, h: `${SR_SIZE[AG[e.ag].tier] || ''} · 평판 ${e.r} · ${PDG_MN[e.k]}${y ? ` · ${pdgAge(PDG_MA[e.k])}이 되면 들어간다` : ''}`, f: s => {
    if (!y) return pdgMyNego(s, e.k, e.ag); s.flags.prdW = { ag: e.ag, n: e.n, k: e.k, t: PDG_MA[e.k] * 12 };
    return `${pdgAge(PDG_MA[e.k])}이 되면 ${e.n}에 ${josa(PDG_MN[e.k], '으로')} 들어가기로 약속했다.`;
  } }; }).concat([{ t: d.L.length > 1 ? '모두 거절한다' : '거절한다', no: 1, f: () => `${d.L.map(e => e.n).join(' · ')}의 제안을 거절했다.` }]),
});
E({
  id: 'me_prd_in', cat: '캐스팅', tag: 'career', keepPop: true, title: '약속한 회사',
  cond: (s, d) => !!d && pdgMyLive(s, [d]).length > 0,
  text: (s, d) => `${josa(d.n, '이가')} 약속대로 계약서를 보내왔다.\n\n${josa(PDG_MN[d.k], '으로')} 들어간다.`,
  ch: (s, d) => [{ t: '거절한다', no: 1, f: () => `${josa(d.n, '과와')} 한 약속을 없던 일로 했다.` }, { t: '계약서를 받아 본다', h: SR_SIZE[AG[d.ag].tier] || '', f: s => pdgMyNego(s, d.k, d.ag) }],
});
// 학교의 연락 (그림 · 공부)
function pdgMyRec(s) { return Object.assign(meSchRec(s), { by: me(s).by }); }
function pdgMySch(s) { const R = seedRnd(idSeed(`${s.w.id}:pdv:${s.me}`)); return pdgSchL(s, pdgMyRec(s)).filter(e => { const sc = s.w.S[e.sc]; return R() < Math.max(PDG_SR.min, sc.pb === 2 ? schPbP(sc) : 0); }).sort((a, b) => b.A - a.A).slice(0, 5); }
function pdgMyDrop(s) { const z = Object.assign({}, me(s).prd); delete z.pl; pdgSet(s, s.me, z); }
// 지킬 수 있는 약속 [학교, 학과] (아니면 null)
function pdgMyPl(s) { const p = me(s).prd && me(s).prd.pl, sc = p && wOn(s) && s.w.S[p[0]]; return sc && !me(s).hs && schDpTk(sc, p[1]) && !(meSchFar(s, sc) && !sc.dm) ? [sc, SCH_D[p[1]].d] : null; }
E({
  id: 'me_prd_sc', cat: '학교', tag: 'career', keepPop: true, title: '집으로 온 연락',
  cond: (s, d) => !!d && !!me(s).prd && !me(s).prd.pl && pdgSchOk(s, pdgMyRec(s)) && pdgSchLive(s, d.L).length > 0, init(s, d) { d.L = pdgSchLive(s, d.L); },
  text: (s, d) => { const p = me(s).prd; return `「${p.s}」 방송을 본 학교 ${['', '한', '두', '세', '네', '다섯'][d.L.length]} 곳에서 ${pdgMyFam(s)}께 연락이 왔다.\n\n고등학교에 갈 때 입학시험 없이 와 달라고 한다.`.replace('가족께', '집으로'); },
  ch: (s, d) => d.L.map(e => { const sc = s.w.S[e.sc], D = SCH_D[e.d].d; return { t: `${sc.n} ${D.n}`, h: `명성 ${Math.round(sc.fm)}${SCH_TY[sc.ty].fee ? ' · 전액 장학금' : ''}${meSchFar(s, sc) ? ' · 기숙사' : ''}`, f: s => {
    pdgSet(s, s.me, Object.assign({}, me(s).prd, { pl: [e.sc, e.d, me(s).by + 16, calY(s)] })); if (s.edu.app && s.edu.app.r == null || s.edu.hs === '일반고' && !me(s).hs && !s.edu.hsIn) { delete s.edu.hs; pdgMyApp(s); } /* 진학 창에서 이미 정했으면 바꾼다 */ milestone(s, `${sc.n} 입학을 약속했다.`); return `${me(s).by + 16}년에 ${sc.n} ${D.n}에 입학하기로 약속했다.`;
  } }; }).concat([{ t: d.L.length > 1 ? '모두 거절한다' : '거절한다', no: 1, f: s => `${d.L.map(e => s.w.S[e.sc].n).join(' · ')}의 권유를 거절했다.` }]),
});
// 약속한 학교에 낸 지원서 (11월 입시에서 시험 없이 — pdgMyIn)
function pdgMyApp(s) { const p = me(s).prd.pl; s.edu.app = { ye: p[2], P: [[p[0], p[1]]], pl: 1 }; }
// 입시 (school.js schAdmit): 약속한 학교에 낸 플레이어는 겨루지 않고 한 자리를 먼저 쓴다. 자리가 없어졌으면 false (보통 지원서로)
function pdgMyIn(s, e, cap, dq, W) {
  const a = s.edu.app, o = a && a.pl && e.fix[0]; if (!o || !(cap[o.k] > 0) || o.far && !(dq[o.k] > 0)) return false;
  cap[o.k]--; if (o.far) dq[o.k]--; W.push({ r: e.r, k: o.k, o }); return true;
}
// 달마다 (game.js tick)
function pdgMyMonth(s) {
  const P = wOn(s) && s.w.pd, W = s.flags.prdW, q = me(s) && me(s).prd;
  if (W) {
    const a = AG[W.ag]; if (!a || a.off || a.n !== W.n) { delete s.flags.prdW; addLog(s, `🏢 ${josa(W.n, '이가')} 문을 닫아 연습생 약속이 없던 일이 됐다.`, 'career'); }
    else if (s.t >= W.t) { delete s.flags.prdW; if (pdgMyOk(s, W.k)) queueEv(s, 'me_prd_in', 0, { ag: W.ag, n: W.n, k: W.k }, true); }
  }
  if (q && q.pl && !me(s).hs && !pdgMyPl(s) && !s.edu.hs) { const sc = schRec(s, q.pl[0]); pdgMyDrop(s); if (s.edu.app && s.edu.app.pl) delete s.edu.app; addLog(s, `🏫 ${sc ? josa(sc.n, '이가') : '학교가'} 새로 학생을 뽑지 않게 돼 입학 약속이 없던 일이 됐다.`, 'career'); }
  if (P && P.me != null && s.t >= P.me) {
    delete P.me; if (!q) return;
    if (PDG_K[q.k]) { const L = pdgMyCos(s); if (L.length) queueEv(s, 'me_prd_co', 0, { L }, true); } else if (PDG_S[q.k] && schOn(s) && !q.pl && pdgSchOk(s, pdgMyRec(s))) { const L = pdgMySch(s); if (L.length) queueEv(s, 'me_prd_sc', 0, { L }, true); }
  }
}
