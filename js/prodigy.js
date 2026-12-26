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
// 그해 태어난 한국 아이 모두 (풀 · 플레이어의 자녀): [번호, 재능, 연주 악기]
function pdgKids(s, b) {
  const o = s.tp.L.filter(r => r.by === b && !r.m).map(r => [r.id, { tal: tpTalR(s, r) }, pdgIn(r.sk, r.pt)]), had = new Set(o.map(e => e[0]));
  for (const id in s.people) { const x = s.people[id]; if (x.rel === '자녀' && x.by === b && x.alive !== false && x.tal && !had.has(id)) o.push([id, x, pdgIn(x.sk, x.part)]); }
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
    P.r = y; const t0 = s.t - calM(s);
    P.L = P.L.filter(e => y - e[1] <= PDG.a[1] && pdgLive(s, e[0]));
    const M = new Set(P.L.map(e => e[2]).filter(v => v != null));
    for (const e of P.L) if (e[2] == null) { const R = seedRnd(idSeed(`${w.id}:pd:${e[0]}:${y}`)); if (R() >= PDG.p) continue; let d = t0 + Math.floor(R() * 12); if (d < s.t) continue; while (M.has(d)) d++; e[2] = d; M.add(d); }
  }
  for (const e of P.L.filter(e => e[2] != null && e[2] <= s.t).sort((a, b) => a[2] - b[2])) {
    if (!pdgLive(s, e[0])) { P.L.splice(P.L.indexOf(e), 1); continue; }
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
function pdgKnow(s, id) {
  const p = pdgOf(s, id), F = PDG_F[p.k], x = pdgRecs(s, id)[0], e = F.h === 't' ? pdgShow(s, id, p) : null; if (F.h === 't' && !e) return false;
  const q = Object.assign({}, p, { ky: calY(s), h: F.h }); if (e) { q.s = e.n; q.b = e.bc; }
  pdgSet(s, id, q);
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
