'use strict';
// ═══════ v463 자녀의 특기 · 꿈 · 고등학교 (17 자녀의 직업) ═══════
// 사용자 (2026-12-26): "플레이어의 직업에 따라 관련 특기를 배우고 그 특기를 활용할 수 있는 쪽으로 진로를 자녀 본인이 정함"
//   네~아홉 살: 플레이어의 일을 곁에서 보고 특기를 익힌다 (그 일의 대표 특기 하나 + 재능에 맞는 것 하나나 둘). 따로 사는 아이는 배우지 않는다
//   열 살: 가진 특기를 쓸 수 있는 꿈 가운데 하나를 스스로 고르고, 세계의 아이들과 같은 풀 (npc.js s.tp.L)에 들어간다. 입시 · 시험 · 대회 · 졸업은 풀에 있으면 세계의 아이와 똑같이 겪는다 (school.js)
//   이어 한 뒤의 어린 형제자매도 같다 (부모가 하던 일에서 배운다 — s.family.sk)
//   풀 기록의 kd: 1 자녀 (학원은 플레이어가 보낸 것만) · 2 형제자매 (세계의 아이처럼 형편대로), rg: 사는 곳
//   특기는 풀 기록과 사람 기록이 늘 같다 (kidSyn — 학원 · 교육비는 사람 기록에, 스스로 하는 연습과 학교 수업은 풀 기록에 붙어서 자라기 앞뒤로 높은 쪽에 맞춘다)
const KID = { la: [4, 9], a: 10, out: 19 };
const KID_NO = ['study', 'edu']; // 학업은 학교에서, 교육은 혼자 배우지 않는다 (v300)
// 꿈마다 스스로 연습하는 특기 (밴드는 자기 파트 · 보컬 · 작곡). 그 밖의 특기는 학원 · 수업으로만 는다 (특기 기록의 셋째 칸 — v426)
const KID_DK = { idol: TP.sk.idol, band: ['guitar', 'bass', 'drum', 'keyboard', 'vocal', 'compose'], vt: TP.sk.vt };
for (const k in SCH_CRK) KID_DK[k] = SCH_CRK[k].concat({ cmp: ['lyric'], brd: ['pers'] }[k] || []);
function kidDrN(k) { return k === 'etc' ? '아직 없음' : TP_OD[k] ? TP_OD[k].n : RC_KN[k] || ''; }
let KID_HEIR = null; // v492: 지금 이어 하는 자녀 (family.js continueAs — 이미 '나'가 됐지만 부모 회사 사람을 세계로 돌려보내는 동안은 자녀다)
let KID_FAM = null; // v499: 이어 하는 동안 부모의 자녀 모두 (이미 '나' · '형제자매'가 됐다) — 가장 많은 주주를 가릴 때 부모와 합쳐 센다 (shtop.js shKid)
function kidOwn(x) { return x.rel === '자녀' || x.id === KID_HEIR; }
function kidOwnId(s, id) { const x = s.people && s.people[id]; return !!x && x.rel === '자녀'; }
function npcKin(s, n) { return (n.pi || []).some(id => npFam(s, id)); } // 가족이 활동하는 업계 기록인가

// ── v469 첫 계약의 동의 ── (사용자 2026-12-26: 미성년 자녀의 첫 계약은 창으로 동의를 묻는다)
//   소속을 적는 자리 앞에서 부른다. 열아홉이 안 된 자녀의 첫 계약이면 참 — 자리만 잡아 두고 (x.kq [회사 열쇠, 일, 달]) 창으로. 그동안 다른 회사는 데려가지 않는다 (rel.js kidShut)
//   동의하면 x.kok (다음부터는 묻지 않는다). 말리면 열아홉까지 어느 회사에도 지원하지 않는다 (x.kno). 꿈은 그대로
//   v471: 플레이어의 회사를 맡은 전문 CEO가 뽑을 때도 (열쇠 'me:분야') — 플레이어가 직접 뽑으면 그것이 동의다
const KA_J = { act: '배우 연습생', vt: '버츄얼 아이돌', idol: '아이돌 연습생', band: '밴드 연습생', bndc: '밴드 멤버', soloc: '솔로 가수', bnd: '밴드 멤버', solo: '솔로 가수' }; // v472: bnd 만난 밴드가 기획사와 계약할 때 · solo 경연대회 우승
function kidAskT(s, x, a) { const n = `${famCall(s, x)} ${josa(x.name, '이가')}`; return { bnd: `${a.n}에서 ${famCall(s, x)} ${x.name}의 밴드에 계약을 제안했다.`, bndc: `${a.n}에서 ${famCall(s, x)} ${x.name}의 밴드에 계약을 제안했다.`, soloc: `${a.n}에서 ${famCall(s, x)} ${x.name}에게 솔로 가수 계약을 제안했다.`, solo: `${n} 경연대회에서 우승했다. ${a.n}에서 솔로 가수 데뷔를 제안했다.` }[x.kq[1]] || `${n} ${a.n}의 오디션에 합격했다.`; }
const KA_SZ = { 1: '소형', 2: '중형', 3: '대형', 4: '초대형' };
function kidAsk(s, r, k, j, sc, how) { // sc · how: 학교에서 뽑혔으면 그 학교와 길 (school.js schJoin)
  const x = s.people[r.id]; if (!x || !kidOwn(x) || x.alive === false || x.kok || pAge(s, x) >= 19) return false;
  if (!x.kq) { x.kq = [k, j, s.t]; if (sc) x.kq.push(sc.id, how); queueEv(s, 'kid_ask', 0, { id: r.id }); } return true;
}
// v472: 소속 없이 데뷔한 자녀의 밴드 · 솔로가 처음 기획사에 들어갈 때 (npc.js npcMonth). 참이면 이번에는 들어가지 않는다
function kidAskCt(s, n, to) {
  const x = (n.pi || []).map(i => s.people[i]).find(x => x && kidOwn(x) && x.alive !== false && !x.kok && pAge(s, x) < 19), a = x && npcAgs(n.f).find(a => a.n === to); if (!a) return false;
  if (!x.kq && !x.kno) { x.kq = ['ag:' + a.id, n.f === 'solo' ? 'soloc' : 'bndc', s.t]; queueEv(s, 'kid_ask', 0, { id: x.id }); } return true;
}
function kidCtN(s, x) { const n = x.kq && /^(bndc|soloc)$/.test(x.kq[1]) && heirTmN(s, s.w.P[x.id]); return n && !heirAg(n) ? n : null; }
function kidWaitN(s, k) { return people(s, x => x.kq && x.kq[0] === k && x.alive !== false).length; } // 그 회사가 동의를 기다리며 비워 둔 자리
function kidTrFree(s, M) { return coTrFree(s, M.t, M.f) - kidWaitN(s, 'me:' + M.f); }
function kidAskAg(s, x) {
  const k = x.kq && x.kq[0]; if (!k) return null;
  if (k.startsWith('me:')) { const f = k.slice(3), t = coOn(s) ? coT(s) : null, F = t && t.f[f]; return F && coCeo(t, f) ? { f, n: `「${coFName(t, f)}」`, tier: coTier(t, f), r: F.rep } : null; }
  const a = AG[k.slice(3)], c = wcoOn(s) && s.w.C[k]; return a && !a.off ? { a, n: a.n, tier: a.tier, r: c ? c.r : null } : null;
}
// 학교에서 뽑힐 때 (교내 오디션 · 재학생 캐스팅): M 플레이어의 회사 — 직접 운영하면 플레이어가 골랐으니 묻지 않는다
function kidAskCo(s, r, k, M, H, sc, how) { if (!kidOwnId(s, r.id) || M && schPaDirK(M) || !kidAsk(s, r, M ? 'me:' + M.f : k, 'idol', sc, how)) return false; if (H && !M) { const q = k.slice(3) + '.' + r.g; H[q] = (H[q] || 0) + 1; } return true; }
// 달마다: 창이 뜨지 못했으면 다시 묻고, 그사이 열아홉이 됐으면 스스로 들어간다
function kidAskM(s) {
  for (const x of people(s, q => q.kq)) {
    const a = kidAskAg(s, x), r = tpOn(s) && s.tp.L.find(q => q.id === x.id); if (!kidOwn(x) || x.alive === false || !a || (/^(bndc|soloc)$/.test(x.kq[1]) ? !kidCtN(s, x) : !r || r.ag)) { delete x.kq; continue; }
    if (pAge(s, x) >= 19) kidIn(s, x); else if (s.t > x.kq[2] && !(s.queue || []).some(q => q.id === 'kid_ask' && q.d && q.d.id === x.id)) queueEv(s, 'kid_ask', 0, { id: x.id });
  }
}
function kidIn(s, x) {
  const a = kidAskAg(s, x), r = s.tp.L.find(q => q.id === x.id), [, j, , sid, how] = x.kq, sc = sid ? s.w.S[sid] : null, ct = kidCtN(s, x); delete x.kq; if (a && ct) { x.kok = 1; ct.ag = a.n; npcCtMove(s, ct); npcNews(s, ct, 'move', npcMoveLine(ct)); return `${josa(x.name, '이가')} ${josa(a.n, '과와')} 계약했다.`; } if (!a || !r) return ''; if (a.f && coTrFree(s, coT(s), a.f) <= 0) return `${a.n} 연습실에 자리가 없어 계약하지 못했다.`; x.kok = 1; x.kin = s.t; // 창으로 알렸다 (kidJobM)
  if (a.f) { if (sc) { if (how) schCastGr(s, r); schAudTake(s, { t: coT(s), f: a.f }, r, sc, how, how ? ['', '대회', '공연', '시험'][how] + ' 캐스팅' : '교내 오디션'); } else rcTrIn(s, r, a.f, j); } else if (j === 'vt') pdgPw(s, r, 'ag:' + a.a.id, 'vt');
  else if (j === 'bnd') { pdgPw(s, r, 'ag:' + a.a.id, 'band'); return `${josa(x.name, '이가')} 밴드 멤버들과 함께 ${josa(a.n, '과와')} 계약하기로 했다.`; } // 그 회사가 다음에 내는 밴드에 (npc.js tpDebut W1)
  else if (j === 'solo') { auJoin(s, r, a.a); const n = tpDebut(s, 'solo', false, [r]), h = n && s.aud && (s.aud.H || []).slice().reverse().find(h => h.k === 'con' && h.w.some(z => z[0] === x.id)); if (h) { h.gp = n.n; h.gi = n.id; h.ga = n.ag; } return n ? `${josa(x.name, '이가')} ${a.n}에서 솔로 가수로 데뷔한다.` : `${josa(x.name, '이가')} ${a.n} 연습생이 되었다.`; }
  else if (sc) { schJoin(s, r, a.a, how, sc); if (how) schCastGr(s, r); } else { r.ag = a.a.id; r.am = s.t; schAgIn(s, r, a.a); }
  return `${josa(x.name, '이가')} ${a.n}의 ${josa(KA_J[j], '이가')} ${j === 'vt' ? '되기로 했다' : '되었다'}.`; }
E({
  id: 'kid_ask', cat: '가족', tag: 'family', keepPop: true, title: '첫 계약',
  cond: (s, d) => { const x = d && s.people[d.id]; return !!x && !!x.kq && kidOwn(x) && x.alive !== false && !!kidAskAg(s, x); },
  text(s, d) { const x = s.people[d.id], a = kidAskAg(s, x); return `${kidAskT(s, x, a)} 미성년자라 부모의 동의가 있어야 계약할 수 있다.\n\n${a.n} · ${KA_SZ[a.tier] || ''}${a.r != null ? ` · 평판 ${Math.round(a.r)}` : ''}\n하게 될 일: ${KA_J[x.kq[1]]}`; },
  ch: (s, d) => [
    { t: '동의한다', f: s => kidIn(s, s.people[d.id]) },
    { t: '말린다', no: 1, f: s => kidNo(s, s.people[d.id]) },
  ],
});
function kidNo(s, x) { delete x.kq; x.kno = 1; x.aff = U.clamp((x.aff || 0) - 5, 0, 100); return `${josa(x.name, '을를')} 말렸다. ${josa(x.name, '은는')} 어른이 될 때까지 회사에 지원하지 않기로 했다. (친밀도 -5)`; }

// ── v469 데뷔 기사와 처음 인기 ── (사용자 2026-12-26: "기사+첫팬") 뽑히는 데는 닿지 않는다. 부모의 인지도가 100이면 30%, 50이면 7% 더. 그 뒤의 성적은 자기 실력
const KID_FM = { k: 0.3, news: 30 };
function kidFmK(s) { return 1 + KID_FM.k * Math.pow(U.clamp(s.fame || 0, 0, 100) / 100, 2); }
//   채널 · 버츄얼: 처음 구독자 (npc.js wCrAdd · vrAdd)
function kidDebSb(s, r) { if (kidOwnId(s, r.id) && r.sb != null) r.sb = Math.round(r.sb * kidFmK(s)); }
function kidDebTx(s, id) { const x = s.people[id]; return x && kidOwn(x) && (s.fame || 0) >= KID_FM.news ? ` ${me(s).name}의 ${x.g === '여' ? '딸' : '아들'}로 기사가 났다.` : ''; }
// npc.js npcMake: 혼자 데뷔한 자녀 (팬이 있는 분야는 데뷔하는 자리에서). 소식 글을 돌려준다
function kidDebut(s, n) {
  const x = s.people[(n.pi || [])[0]]; if (!x || !kidOwn(x)) return ''; n.pop = Math.round(U.clamp(n.pop * kidFmK(s), 1, 98));
  return (s.fame || 0) >= KID_FM.news ? `데뷔했다. ${me(s).name}의 ${x.g === '여' ? '딸' : '아들'}로 기사가 났다.` : '데뷔했다.';
}
// v472 그룹 · 밴드 · 솔로: 처음 팬 (팀이면 그 멤버 몫만큼) · 데뷔 앨범 소식에 붙는 글 (walbum.js)
function kidDebFan(s, n) { const k = (n.pi || []).filter(id => kidOwnId(s, id)).length; if (k) npcSetFans(n, npcFans(n) * (1 + (kidFmK(s) - 1) * k / n.pi.length)); }
function kidDebAl(s, n) { const id = (n.pi || []).find(id => kidOwnId(s, id)), x = id && s.people[id]; return !x || (s.fame || 0) < KID_FM.news ? '' : ` ${me(s).name}의 ${x.g === '여' ? '딸' : '아들'}${n.f === 'solo' ? '로' : ` ${x.name}의 팀으로`} 기사가 났다.`; }
// 열아홉 살까지의 자녀 · 형제자매
function kidFolk(s) { return people(s, x => (x.rel === '자녀' || x.rel === '형제자매') && x.alive !== false && !x.hidden && pAge(s, x) <= KID.out); }
function kidRec(s, id) { return tpOn(s) ? s.tp.L.find(r => r.id === id && r.kd) || null : null; }

// ── 곁에서 배우기 ──
// 플레이어의 일에 쓰이는 특기 [대표 특기들, 나머지]: 지금 하는 일 모두, 없으면 가장 오래 한 일. 대표 · 이사장은 사업, 가르치는 사람은 자기 과목
function kidSrc(s) {
  let J = CAREER_IDS.filter(id => trackOn(s, id)); const M = [], O = [], ok = k => !!k && !!SKILLS[k] && !KID_NO.includes(k), f = g => { try { return g(); } catch (e) { return null; } };
  if (!J.length) J = CAREER_IDS.filter(id => jobMonths(s, id) > 0).sort((a, b) => jobMonths(s, b) - jobMonths(s, a)).slice(0, 1);
  for (const id of J) {
    const t = s.tracks[id] || {}, L = SK_JOB[id], ks = (f(() => typeof L === 'function' ? L(s, t) : L) || []).filter(ok), m = id === 'agency' || id === 'schown' ? 'biz' : f(() => CAREERS[id].mainSk(s, t)), k = ok(m) ? m : ks.find(q => q !== 'scout') || ks[0];
    if (k) M.push(k); O.push(...ks);
  }
  return [[...new Set(M)], [...new Set(O)].filter(k => !M.includes(k))];
}
// 그 특기를 배울 수 있는 나이 (학원에 보내는 나이와 같게 — family.js KID_TEACH, 거기 없으면 아홉 살)
function kidAge0(k) { const e = KID_TEACH.find(q => q[1] === k); return e ? Math.min(e[2], KID.la[1]) : KID.la[1]; }
// 1월마다 하나씩 (아홉 살에는 남은 것 모두). x.ws { m 대표 특기를 배웠다, n 나머지를 배운 수, o 배우고 싶은 나머지 (재능에 맞는 것 하나나 둘 — 배울 나이가 되면) }
function kidLearn(s, x, S) {
  const a = pAge(s, x), A = S[0].concat(S[1]).filter(k => !has(x, k)); if (a < KID.la[0] || a > KID.la[1] || !A.length) return;
  const W = x.ws || (x.ws = { n: 0, o: [] }), last = a === KID.la[1], G = [], get = k => { if (kidAge0(k) > a || !last && G.length) return false; if (learnSkill(s, x, k)) G.push(k); return true; };
  if (!W.m) { const m = S[0].some(k => has(x, k)) ? '' : fitPickFor(x, S[0], 1, q => q)[0]; if (!m || get(m)) W.m = 1; }
  const P = A.filter(k => !has(x, k) && !(S[0].length && !W.m && S[0].includes(k))); W.o = W.o.filter(k => P.includes(k)); const c = 1 + hashN('kw:' + x.id) % 2 - W.n - W.o.length;
  if (c > 0) W.o.push(...fitPickFor(x, P.filter(k => !W.o.includes(k)), c, q => q));
  for (const k of W.o.slice()) if (get(k)) { W.o.splice(W.o.indexOf(k), 1); W.n++; }
  if (G.length && kidOwn(x)) addLog(s, `${famCall(s, x)} ${josa(x.name, '이가')} 곁에서 보고 ${josa(G.map(k => SKILLS[k].n).join(' · '), '을를')} 익히기 시작했다.`, 'ev');
}

// ── 꿈 ──
// 가진 특기를 쓸 수 있는 꿈 가운데 하나: 많이 자란 특기 · 그 꿈에 맞는 재능 · 세계의 아이가 많이 꾸는 꿈일수록. 접은 꿈 (x.dr)은 다시 고르지 않는다. 맞는 꿈이 없으면 null
function kidFit(x, k) { const B = TP_OD[k] ? TP_OD[k].b : TP.boost[k]; return B.length ? B.reduce((a, q) => a + (x.tal[q] != null ? x.tal[q] : 45), 0) / B.length / 50 : 1; }
function kidPick(s, x) {
  const no = (x.dr || []).map(e => e[1]), C = [];
  for (const k in KID_DK) { const L = no.includes(k) ? [] : KID_DK[k].filter(q => has(x, q)); if (L.length) C.push([k, Math.sqrt(tpKidN(k)) * (Math.max(...L.map(q => lv(x, q))) + 3) * Math.pow(kidFit(x, k), 2)]); }
  return C.length ? U.wpick(C, e => e[1])[0] : null;
}
// 특기가 하나도 없는 형제자매는 세계의 아이처럼 (꿈은 해마다 들어오는 아이의 몫 × 재능, 처음 배우는 특기까지)
function kidPickW(s, x) {
  const k = U.wpick(Object.keys(TP_OD).concat('idol', 'band', 'vt'), q => tpKidN(q) * Math.pow(kidFit(x, q), 2));
  const L = TP_OD[k] ? Object.keys(tpOdSk(k)) : k === 'idol' ? ['vocal', 'dance'] : k === 'band' ? [U.pick(['guitar', 'bass', 'drum', 'keyboard', 'vocal'])] : ['variety', 'vocal'];
  for (const q of L) learnSkill(s, x, q, U.int(1, 3)); return k;
}
// 밴드의 파트: 가장 잘하는 악기 (없으면 보컬)
function kidPt(x) { return ['guitar', 'bass', 'drum', 'keyboard'].filter(k => has(x, k)).sort((a, b) => lv(x, b) - lv(x, a))[0] || 'vocal'; }
// 꿈의 특기만 스스로 연습한다
function kidFlag(r) {
  const D = r.k === 'band' ? [r.pt, 'vocal', 'compose'] : KID_DK[r.k]; if (!D) return;
  for (const k in r.sk) { if (KID_NO.includes(k)) continue; if (!D.includes(k)) r.sk[k][2] = 1; else if (r.sk[k][2]) r.sk[k].length = 2; }
}
// 꿈이 생기거나 바뀌거나 (k) 접었다 (k 'etc'). x.dr [[해, 꿈] …]
function kidTold(s, x, k, k0) {
  (x.dr = x.dr || []).push([calY(s), k]); if (!kidOwn(x)) return; const w = famCall(s, x);
  relNews(s, 'kid', k === 'etc' ? `${w} ${josa(x.name, '이가')} 꿈을 접었다. (${kidDrN(k0)})` : k0 && k0 !== 'etc' ? `${w} ${josa(x.name, '이가')} 꿈을 바꿨다. (${kidDrN(k0)} → ${kidDrN(k)})` : `${w} ${x.name}에게 꿈이 생겼다. (${kidDrN(k)})`, { t: 0, who: [x.id] });
}
// 풀에 있는 아이의 꿈을 k로 (stuev.js tcDream — 소속 · 밀린 반년 · 첫 특기까지)
function kidSet(s, x, r, k) { const k0 = r.k; if (k === 'band') r.pt = kidPt(x); tcDream(s, r, k); if (k !== 'band') delete r.pt; kidFlag(r); kidTold(s, x, k, k0); }
// npc.js tpOdTurn: 지쳐서 꿈을 접는다 → 가진 특기를 쓸 수 있는 다른 꿈으로. 없으면 false (그 밖)
function kidTurn(s, r) { const x = s.people[r.id], k = x && x.alive !== false && pAge(s, x) < KID.out ? kidPick(s, x) : null; if (!k) return false; kidSet(s, x, r, k); return true; }

// ── 세계의 아이들과 함께 ──
// 형편 백분위: 자녀는 지금 플레이어의 재산 (이어 할 때의 집 형편과 같게 — family.js continueAs), 형제자매는 집 형편
function kidWp(s, x) { return kidOwn(x) ? U.clamp(Math.round((wealthFromMoney(netWorth(s)) - 0.5) * 10), 0, 99) : meWp(s); }
function kidPut(s, x) {
  const w = s.w.P[x.id]; if (x.co || x.coT || x.yt || w && (w.tm || w.ps || w.sj || w.yc || w.va || w.ag || w.sct)) return null;
  let k = kidPick(s, x); if (!k) k = kidOwn(x) || learnedSkills(x).some(q => !KID_NO.includes(q)) ? 'etc' : kidPickW(s, x);
  if (!has(x, 'study')) learnSkill(s, x, 'study'); // 하던 저장 (예전에는 형제자매가 학업을 배우지 않았다)
  const r = tpFromP(s, x, k, null, null, k === 'band' ? kidPt(x) : null); r.kd = kidOwn(x) ? 1 : 2; r.rg = s.region; r.wp = kidWp(s, x); delete x.ws;
  if (k !== 'etc') { for (const q of [tcDrSk(s, r, k)].concat(k === 'idol' ? 'dance' : [])) if (!r.sk[q]) { learnSkill(s, x, q); r.sk[q] = [x.sk[q].lv, x.sk[q].pot]; } kidFlag(r); kidTold(s, x, k, null); }
  return r;
}
// 풀 기록 ↔ 사람 기록 (npc.js tpMonth — 자라기 앞뒤로)
function kidSyn(s, L) {
  for (const r of L) {
    const x = s.people[r.id]; if (!x || x.alive === false) continue; let nw = false;
    for (const k in x.sk) { const a = x.sk[k], b = r.sk[k]; if (!b) { r.sk[k] = [a.lv, Math.max(a.lv, a.pot || 0)]; nw = true; } else { b[0] = Math.max(b[0], a.lv); b[1] = Math.max(b[1], a.pot || 0); } }
    for (const k in r.sk) { const b = r.sk[k], a = x.sk[k]; if (!a) x.sk[k] = { lv: b[0], best: b[0], last: s.t, pot: b[1], potUp: 1 }; else { if (b[0] > a.lv) { a.lv = b[0]; a.last = s.t; } a.best = Math.max(a.best || 0, a.lv); a.pot = Math.max(a.pot || 0, b[1]); } }
    if (nw) kidFlag(r);
  }
}
// 1월마다 (family.js familyYear) · 하던 저장은 처음 한 번 (familyMonth): 배우기 · 풀에 넣기 · 형편과 사는 곳
function kidYear(s, up) {
  if (!tpOn(s) || !wOn(s) || !(s.tp.v >= 8)) return; s.kdv = 1; const F = kidFolk(s); if (!F.length) return;
  const I = new Set(F.map(x => x.id)), T = new Map(s.tp.L.filter(r => I.has(r.id)).map(r => [r.id, r])), S = kidSrc(s), N = [[], []];
  for (const x of F) {
    const a = pAge(s, x), own = kidOwn(x), r = T.get(x.id);
    if (!up) {
      if (!own && a >= 7 && a < KID.a && x.sk) { if (/^아[기이]$/.test(x.job || '')) x.job = '학생'; if (!has(x, 'study')) learnSkill(s, x, 'study'); for (const k of learnedSkills(x)) practice(s, x, k, 6); } // 자녀는 familyYear에서
      kidLearn(s, x, x.withEx ? N : own ? S : s.family && s.family.sk || N);
    }
    if (r && r.kd) { if (!r.hs) { r.rg = s.region; r.wp = kidWp(s, x); } if (r.k === 'etc' && a <= 15) { const k = kidPick(s, x); if (k) kidSet(s, x, r, k); } }
    else if (!r && a >= KID.a && a < KID.out && x.tal && x.sk) kidPut(s, x);
  }
}
// 11월 입시가 끝나면 (school.js schAdmitY): 합격한 자녀의 소식
function kidAdm(s, ye) {
  for (const r of s.tp.L) { const h = r.kd === 1 && r.hs, x = h && h[2] === ye && s.people[r.id], sc = x && s.w.S[h[0]], D = x && SCH_D[h[1]]; if (sc && D) relNews(s, 'kidsch', `${famCall(s, x)} ${josa(x.name, '이가')} ${sc.n} ${D.d.n}에 합격했다.${h[3] ? ` ${h[3] === 2 ? '전액' : '반액'} 장학생이다.` : ''}`, { t: 0, who: [x.id] }); }
}
// v465: 자녀의 학교 소식 (임용고시 1차 · 채용 — tcexam.js tcExamY · school.js schTHire)
function kidSchNews(s, id, t) { const x = s.people[id]; if (x && kidOwn(x)) relNews(s, 'kidsch', `${famCall(s, x)} ${josa(x.name, '이가')} ${t}`, { t: 0, who: [id] }); }
// v464: 어른 자녀의 한 달 (family.js familyMonth): 번 돈의 5분의 1을 모은다 (x.sv — 이어 할 때 받는다)
const KID_SV = 0.2;
function kidSvAdd(x, m) { if (m > 0) x.sv = (x.sv || 0) + m * KID_SV; }
function kidSave(s, x) { if (!ernReal(s, x)) kidSvAdd(x, payForm(s, x)); } // 실제 정산 · 월급은 받을 때마다 (person.js ernAdd)
// v468: 자녀의 취직 · 승진 · 이직 (달마다 — game.js tick, rel.js wKnM 뒤). x.jk 지난달의 자리 '회사|높이|이름' (heir.js heirSeatOf). 학교 일은 kidSchNews, 플레이어의 회사에서 하는 일은 알리지 않는다. 그만둔 것은 카드에만
function kidJobM(s) {
  if (!wOn(s)) return; kidAskM(s); /* v469 */ const TR = new Map(tpOn(s) ? s.tp.L.filter(q => q.ag && AG[q.ag]).map(q => [q.id, q]) : []); // v471: 다른 회사의 연습생
  for (const x of people(s, q => kidOwn(q) && q.alive !== false && !q.hidden)) {
    const r = s.w.P[x.id], e = r && !x.co ? heirSeatOf(s, r) : null, tr = !x.co && TR.get(x.id), k = tr ? `tr:${tr.ag}|0|연습생` : e ? [e.k, e.rk, e.n].join('|') : r && !x.co && r.sj && MS_J[r.sj] ? '|0|' + MS_J[r.sj].n : '', o = x.jk || ''; if (k === o) continue; if (k) x.jk = k; else delete x.jk; if (!k || tr && x.kin != null && s.t - x.kin <= 1 /* 창에서 고른 다음 달 */) continue; if (tr) { relNews(s, 'kidjob', `${famCall(s, x)} ${josa(x.name, '이가')} ${AG[tr.ag].n} ${tr.k === 'act' ? '배우 ' : ''}연습생이 됐다.`, { t: 0, who: [x.id] }); continue; }
    const O = o.split('|'), same = e && O[0] === e.k, w = `${famCall(s, x)} ${josa(x.name, '이가')} `; if (same && e.rk <= +O[1]) continue;
    const sl = e && wcoSlot(e.k), j = e ? e.n.slice(sl.n.length + 1) : '';
    relNews(s, 'kidjob', w + (!e ? `${MS_J[r.sj].n} 일을 시작했다.` : same ? `「${sl.n}」 ${josa(j, '으로')} 승진했다.` : O[0] ? `「${sl.n}」 ${josa(j, '으로')} 옮겼다.` : `「${sl.n}」에 ${josa(j, '으로')} 들어갔다.`), { t: 0, who: [x.id] });
  }
}
// 업계 · 학교에서 일하는 자녀는 그 일로만 자란다 (family.js familyMonth의 달마다 연습을 하지 않는다)
//   v475: 세계에 키우는 자리가 없는 분야 (모델 · 성우)는 달마다 연습을 이어 간다 — 는 만큼 세계 기록과 업계 실력에 (kidGrow). v498: 웹툰 · 웹소설 작가는 연재하면서 는다 (market.js mktWTrain)
const KID_GR = ['model', 'voice'];
function kidGrN(s, r) { const n = r && r.st !== 2 && r.tm ? npcBy(s, r.tm) : null; return n && KID_GR.includes(n.f) ? n : null; }
function kidWk(s, x) { const r = s.w && s.w.P[x.id]; return !!x.co || !!r && r.st !== 2 && !kidGrN(s, r) && !!(r.sct || r.tm || r.ps || r.sj || r.yc || r.va || r.ag); }
//   v476: 애니메이터는 명단에서 그림만 는다 — 꿈이 그림인 자녀는 연출도 달마다 한 칸 연습한다 (애니메이션 감독이 되려고)
function kidDir(s, x) { const r = s.w && s.w.P[x.id]; if (!r || r.sj !== 'a' || !kidOwn(x) || !has(x, 'direct') || ((x.dr || []).slice(-1)[0] || [])[1] !== 'drw') return; practice(s, x, 'direct', 1); tcSyn(s, r); }
function kidGrow(s, x) { const r = s.w && s.w.P[x.id], n = kidGrN(s, r); if (!n) return; tcSyn(s, r); n.sk = Math.round(U.clamp(wJobLv(s, r, n.f, false), 1, 100)); }
// 카드: 꿈 줄 (search.js srPRows · ui.js pinfoHTML) · 지난 일 (search.js srPastLines)
function kidRow(r) { return r && r.kd ? [['꿈', kidDrN(r.k)]] : []; }
function unRow(s, x) { return x && x.un ? [['대학', `${unNm(x.un)}${x.mj === '대학생' ? ' 휴학 (군 복무)' : x.job === '대학생' ? ` ${U.clamp(calY(s) - x.un[2] + (calM(s) >= 2 ? 1 : 0) - milMar(s, x.id, x, calY(s) - (calM(s) >= 2 ? 0 : 1)), 1, 4)}학년` : ' 졸업'}`]] : []; } // v464
function kidPast(x) { return (x && x.dr || []).map(([y, k], i, L) => { const b = i ? L[i - 1][1] : null; return [y, k === 'etc' ? `${y}년 꿈을 접음 (${kidDrN(b)})` : b && b !== 'etc' ? `${y}년 꿈을 바꿈 (${kidDrN(b)} → ${kidDrN(k)})` : `${y}년 꿈이 생김 (${kidDrN(k)})`]; }); }
// ═══════ v475 소속 없이 스스로 시작하기 ═══════
// 사용자 (2026-12-28): "자녀는 혼자 할 수 있는 일만 할 수 있음? 그리고 배우랑 크리에이터는 왜 혼자 할 수 없는 일이야? 무소속으로 되지 않음?" · "전부 고쳐 줘"
//   플레이어가 소속 없이 바로 시작할 수 있는 일은 자녀도 같은 조건이 되면 스스로 시작한다. 고등학교 (대학에 갔으면 대학)를 마친 뒤 3월마다 (rel.js plainYear)
//   세계의 실제 명단 · 채널에 소속 없이 들어간다 (정원 밖 — kx). 그 뒤의 일감 · 인기 · 계약 · 군 복무 · 은퇴는 세계의 규칙 그대로
//   n 일 · d 그 일이 맞는 꿈 · k 견줄 특기 · f 업계 분야 · m 채널 (0 스트리머 · 1 버튜버) · j 만드는 일의 명단 (npc.js MS_J) · s 조건 (person.js SELF_LV) · cr 졸업 진로 (school.js SCH_CRC) · t 시작 소식
//   top 꿈이 아니면 가장 잘하는 특기가 이쪽일 때만 · only 꿈일 때만 · own 전부터 있던 혼자 하는 일 (PJ_OWN)
const KID_SELF = [
  { n: '배우', d: ['act'], k: ['acting'], f: 'actor', cr: 'actor', o: 'slf', t: '소속사 없이 배우 활동을 시작했다.' },
  { n: '모델', d: ['mdl'], k: ['acting'], f: 'model', cr: 'model', o: 'slf', top: 1, t: '소속사 없이 모델 활동을 시작했다.' },
  { n: '성우', d: ['brd'], k: ['acting'], f: 'voice', cr: 'voice', o: 'slf', t: '프리랜서 성우 활동을 시작했다.' },
  { n: '스트리머', d: ['brd'], k: ['variety', 'pers', 'game'], m: 0, o: 'slf', top: 1, t: '개인 방송 채널을 열었다.' },
  { n: '버튜버', d: ['vt'], k: ['variety', 'pers', 'game'], m: 1, o: 'slf', only: 1, t: '개인 버튜버 채널을 열었다.' },
  { n: '웹툰 작가', d: ['drw'], k: ['art'], f: 'webtoon', cr: 'webtoon', o: 'slf', t: '소속 없이 웹툰 연재를 시작했다.' },
  { n: '웹소설 작가', d: ['drw'], k: ['script'], f: 'webnovel', o: 'slf', t: '소속 없이 웹소설 연재를 시작했다.' },
  // v476
  { n: '솔로 가수', d: [], k: ['vocal', 'rap'], f: 'solo', o: 'slf2', t: '소속사 없이 솔로 가수 활동을 시작했다.' },
  { n: '밴드 멤버', d: ['band'], k: ['vocal', 'guitar', 'bass', 'drum', 'keyboard'], f: 'band', o: 'slf2', only: 1 },
  { n: '작곡가', d: ['cmp'], k: ['compose'], j: 'c', s: 'composer', cr: 'composer', o: 'slf2', t: '작곡가 활동을 시작했다.' },
  { n: '작사가', d: ['cmp'], k: ['lyric'], j: 'l', s: 'lyricist', o: 'slf2', t: '작사가 활동을 시작했다.' },
  { n: '시나리오 작가', d: ['drw'], k: ['script'], j: 'w', s: 'writer', o: 'slf2', t: '시나리오 작가 활동을 시작했다.' },
  { n: '연출감독', d: ['act', 'brd'], k: ['direct'], j: 'v', s: 'director', cr: 'director', o: 'slf2', t: '연출감독 활동을 시작했다.' },
  { n: '애니메이터', d: ['drw'], k: ['art'], j: 'a', s: 'animator', cr: 'animator', o: 'slf2', t: '애니메이터 활동을 시작했다.' },
  { n: '애니메이션 감독', d: ['drw'], k: ['direct'], j: 'g', s: 'adir', o: 'slf2', t: '애니메이션 감독 활동을 시작했다.' }, // 단편 제작비는 모아 둔 돈 (x.sv)에서
].concat([['댄서', 'dnc', 'dancer'], ['연주가', 'cmp', 'player'], ['일러스트레이터', 'drw', 'illust'], ['번역가', 'lng', 'translator'], ['편집자', 'brd', 'editor'], ['강사']].map(([n, d, cr]) => ({ n, d: d ? [d] : [], cr, own: 1, k: Object.keys(PJ_SK).filter(k => PJ_SK[k] === n && k !== 'compose') })));
// 그 일에 견줄 값 (학업은 절반 — rel.js pjTop과 같게)
function kidSelfV(x, q) { return Math.max(0, ...q.k.map(k => lv(x, k) < PJ.lv && q.own ? 0 : k === 'study' ? lv(x, k) / 2 : lv(x, k))); }
// 조건이 되나 (플레이어와 같은 조건 — person.js SELF_LV). 채널은 세계가 채널을 여는 나이까지 (npc.js WC)
function kidSelfOk(s, x, q, y, r) {
  const a = y - x.by, w = s.w.P[x.id] || {}; if (q.own) return kidSelfV(x, q) > 0; if (q.m != null) return a <= (q.m ? WC.av : WC.a[1]);
  if (q.j) return selfOk(q.s, x) && (q.j !== 'g' || (x.sv || 0) >= ADIR_SHORT_COST); if (q.f === 'band') return r !== w && r.k === 'band' && !!kidBandM(s, x, r);
  return (q.f === 'model' ? modelScore(s, x) >= SELF_MODEL : q.f === 'solo' ? kidSelfV(x, q) >= SELF_SOLO && (!(r.pt || w.pt) || WJ.f.solo.pt.includes(r.pt || w.pt)) /* 드럼 · 베이스는 연주 실력으로 솔로가 되지 않게 (npc.js wJobPt) */ : selfOk(q.f, x)) && x.name !== me(s).name && !s.npc.L.some(n => n.n === x.name); // 업계 인물과 이름이 같으면 그해는 건너뛴다 (npcWDebut과 같게)
}
// 전에 하다가 그만둔 일은 스스로 다시 시작하지 않는다 (돌아오는 것은 세계의 규칙대로)
function kidWas(s, r, q) { const h = f => (r.h || []).some(e => (e[3] || (s.w.T[e[2]] || npcBy(s, e[2]) || {}).f) === f); return q.f ? h(q.f) : q.m != null && ((r.ych || []).some(e => e[2] === q.m) || q.m === 1 && h('vtuber') /* 업계 버튜버도 같은 일이다 */) || !!q.j && (r.th || []).some(e => e[2] === '' && e[4] === MS_J[q.j].n); }
// v476 밴드: 자기 파트 (가장 잘하는 것, SELF_BAND부터) + 세계의 밴드 지망생으로 나머지 파트 (실력 · 나이가 가까운 사람 — npc.js tpBandFit과 같은 식). 키보드는 절반. 한 파트라도 없으면 null. [[파트, 풀 기록] …] (NPC_PARTS 차례)
function kidBandM(s, x, r) {
  const pt = NPC_PARTS.slice().sort((p, q) => lv(x, q) - lv(x, p) || (q === r.pt) - (p === r.pt))[0], V = lv(x, pt), y = calY(s), a = y - x.by, M = []; if (V < SELF_BAND) return null;
  for (const k of NPC_PARTS) {
    if (k === pt) { M.push([k, r]); continue; } if (k === 'keyboard' && !U.chance(0.5)) continue; const c = q => Math.abs(q.sk[k][0] - V) + TP.bw * Math.abs(y - q.by - a);
    const q = tpBandNear(s, [k], a).filter(q => y - q.by >= TP.deb.band[0] && q.sk[k]).sort((p, q) => c(p) - c(q))[0]; if (q) M.push([k, q]); else if (k !== 'keyboard') return null;
  }
  return M;
}
// 3월: j 지난해까지의 일 · nj 올해의 일 (rel.js pjStep의 답). 새로 시작할 일 (KID_SELF의 줄)이나 null
//   ① 꿈에 맞는 일 → ② (혼자 하는 일을 하고 있지 않으면) 가장 잘하는 특기로 할 수 있는 일 → 없으면 null (pjStep의 답 그대로)
//   같은 값이면 새 일이 먼저 → 졸업 진로 → 사람마다 정해진 난수
function kidSelfPick(s, x, r, y, j, nj, ij) {
  const a = y - x.by, w = s.w.P[x.id] || {}, now = PJ_OWN.includes(j), pool = r !== s.w.P[x.id];
  if (a < 19 || nj !== '구직 중' && !PJ_OWN.includes(nj) || r.ag || r.pw || r.hb || w.lc /* 교직 과정 · 임용 준비 */ || w.st === 4 || auIn(s, x.id) || !wPick(s, x.id, r, 'slf')) return null;
  const k = pool ? r.k : ((x.dr || []).slice(-1)[0] || [])[1], C = KID_SELF.filter(q => (q.own || !kidShut(s, x.id, q.o) && !kidShut(s, x.id, q.f ? KID_F[q.f] : q.j ? 'ms' : 'cr')) && !kidWas(s, w, q) && kidSelfOk(s, x, q, y, r));
  const cr = schCrOf(x.hs), u = q => seedRnd(idSeed(`${x.id}:self:${q.n}`))(), best = L => L.map(q => [q, kidSelfV(x, q)]).sort((p, q) => q[1] - p[1] || (p[0].own || 0) - (q[0].own || 0) || (q[0].cr === cr) - (p[0].cr === cr) || u(p[0]) - u(q[0]))[0][0];
  const D = C.filter(q => q.d.includes(k) && (!q.own || (JOB_MIN_AGE[q.n] || 19) <= a)); if (D.length) { const q = best(D); return q.n === j ? null : q; }
  if (now || ij || pool && k === 'band' /* 밴드는 멤버가 모일 때까지 풀에서 기다린다 */) return null;
  const T = Math.max(PJ.lv, ...Object.keys(PJ_SK).map(q => q === 'study' ? lv(x, q) / 2 : lv(x, q))), L = C.filter(q => !q.only && (!q.top || kidSelfV(x, q) >= T)); if (!L.length) return null;
  const q = best(L); return q.own && (JOB_MIN_AGE[q.n] || 19) > a ? null : q;
}
// 세계의 학원에서 강사로 일하는 자녀 (npc.js wInst): 꿈에 맞는 일의 조건이 되면 옮긴다. 하던 일에서 강사가 된 것이면 그대로
//   v476: 애니메이터로 일하는 자녀 (꿈이 그림)가 애니메이션 감독의 조건을 채우면 옮긴다
function kidSelfInst(s, x, r, y) {
  if (r.sj === 'a') { const q = KID_SELF.find(e => e.j === 'g'); if (x.hidden || ((x.dr || []).slice(-1)[0] || [])[1] !== 'drw' || !wPick(s, x.id, r, q.o) || kidShut(s, x.id, 'ms') || kidWas(s, r, q) || !kidSelfOk(s, x, q, y, r)) return false; msEnd(s, r, y); kidSelfGo(s, x, r, y, q); return true; }
  if (y - x.by < 19 || x.hidden || x.co || x.coT || x.yt || r.tm || r.ag || r.sj || r.ps || r.sct || r.va || r.yc || r.pj && r.pj[0] === '대학생' && y < r.pj[1] + pjV(s, r, x).un(y)) return false;
  const q = kidSelfPick(s, x, r, y, '강사', '강사', true); if (!q || r.pj && r.pj[0] === q.n) return false; if (!q.own) { kidSelfGo(s, x, r, y, q); return true; }
  wInstEnd(r, y); r.pj = [q.n, y]; x.job = q.n; x.ind = false; delete x.wjb; relNews(s, 'kid', `${famCall(s, x)} ${josa(x.name, '이가')} ${q.n} 일을 시작했다.`, { t: 0, who: [x.id] }); return true;
}
// 지망생 풀을 떠나 세계 기록으로 (npc.js tpLeave와 다르게 — 꿈을 접은 것이 아니다). 꿈이 그사이 바뀌었으면 적어 둔다
function kidOutTp(s, x, r, y) {
  kidSyn(s, [r]); delete r.pj; tpGone(s, r); delete r.tc; const w = tpToW(s, r); delete w.ret; if (w.hs) { schCrLeave(r, w); if (x.hs) x.hs = w.hs.slice(); }
  s.tp.L = s.tp.L.filter(q => q !== r); if (((x.dr || []).slice(-1)[0] || [])[1] !== r.k) (x.dr = x.dr || []).push([y, r.k]); return w;
}
function kidSelfGo(s, x, r, y, q, TL) {
  let w = s.w.P[x.id], t = q.t; const M = q.f === 'band' ? kidBandM(s, x, r) : null, clr = w => { for (const k of ['st', 'ly', 'pj', 'wj', 'wjy', 'wjf', 'wjr']) delete w[k]; if (s.w.wq) s.w.wq = s.w.wq.filter(i => i !== x.id); };
  if (M) { // v476: 멤버가 함께 풀을 떠난다 (npc.js tpDebut — 세계의 밴드와 같은 길)
    const h = r.hs; kidSyn(s, [r]); r.pt = M.find(e => e[1] === r)[0]; delete r.pj; delete r.tc; const n = tpDebut(s, 'band', true, M.map(e => e[1])); n.kx = 1; for (const [, z] of M) if (TL) TL.delete(z.id);
    w = s.w.P[x.id]; delete w.ret; clr(w); if (h) { schCrLeave(r, w); if (x.hs) x.hs = w.hs.slice(); } if (((x.dr || []).slice(-1)[0] || [])[1] !== r.k) (x.dr = x.dr || []).push([y, r.k]); t = `밴드 「${n.n}」${josa(n.n, '을를').slice(n.n.length)} 결성했다.`;
  } else {
    if (r !== w) { w = kidOutTp(s, x, r, y); if (TL) TL.delete(x.id); }
    wInstEnd(w, y); wSeen(s, x, true); clr(w);
  }
  if (M) ; else if (q.j) { msEnsure(s); msStart(w, q.j, y, s); w.sy = y; w.kx = 1; s.w.ms[q.j].push(x.id); x.jk = '|0|' + MS_J[q.j].n; /* 소식은 아래 한 줄 (kidJobM이 다시 알리지 않게) */ if (q.j === 'g') x.sv -= ADIR_SHORT_COST; }
  else if (q.f === 'solo') {
    if (lv(x, 'rap') > lv(x, 'vocal')) w.rap = 1; const n = npcMake(s, 'solo', true, { n: w.n, g: w.g, by: w.by, sk: Math.round(U.clamp(wJobLv(s, w, 'solo', false), 1, 100)), st: Math.round(U.clamp(wTalR(s, w).star + U.normal(0, 6), 10, 98)), pi: [x.id], ag: '소속 없음', ys: y });
    n.kx = 1; waDebut(s, n); kidDebFan(s, n);
  } else if (q.f) { const n = npcMake(s, q.f, true, { n: npcWdName(s, q.f, w), g: w.g, by: w.by, sk: Math.round(U.clamp(wJobLv(s, w, q.f, false), 1, 100)), pi: [x.id], ag: '소속 없음', ys: y, dy: y }); n.kx = 1; kidDebut(s, n); }
  else { wCrAdd(s, w, q.m, y, false, true); w.kx = 1; }
  x.job = x.wjb = q.n; x.ind = true; relNews(s, 'kid', `${famCall(s, x)} ${josa(x.name, '이가')} ${t}${q.j || q.f === 'solo' || M ? '' /* 가수는 데뷔 앨범을 낸 달에 (kidDebAl) */ : kidDebTx(s, x.id)}`, { t: 0, who: [x.id] });
}
// 플레이어의 작품에는 업계가 신인으로 뽑는 문턱 아래인 자녀가 저절로 붙지 않는다 (npc.js wActReal). 플레이어가 골라 부르는 것은 그대로
function kidLow(s, x) { const r = kidOwn(x) && wOn(s) && s.w.P[x.id], n = r && r.tm ? npcBy(s, r.tm) : null; if (r && r.sj) { const J = MS_J[r.sj]; return !!r.kx && (msLv(r, r.sj) < J.lv[0] || !!J.l2 && !(r.sk[J.k2] && r.sk[J.k2][0] >= J.l2)); } /* v476 */ return !!n && !!n.kx && npcWdLv(r, npcWdKs(n.f), n.f, s) < NPC_WD.min; }
// 카드의 '소속' (ui.js piOrg): 세계에서 일하는 자녀의 회사, 없으면 '소속 없음'
function kidOrg(s, x) {
  const r = kidOwn(x) && wOn(s) && !x.co && s.w.P[x.id]; if (!r || r.st === 2) return ''; const n = r.tm && npcBy(s, r.tm), e = heirSeatOf(s, r); if (e) return wcoSlot(e.k).n;
  return n ? n.ag || '소속 없음' : r.va && AG[r.va] ? AG[r.va].n : r.yc ? AG[r.yc[4]] ? AG[r.yc[4]].n : '소속 없음' : r.sj ? '소속 없음' : '';
}

// ═══════ v473 같은 업계의 부모와 자녀 ═══════
//   함께 일하기: 이미 있는 자리에 자녀가 후보로 더해진다 — 앨범의 곡 (album.js ALB_SRC 'kid') · 작품의 배역 (studio.js coCastPool · 연출작은 아래 kid_cast) · 합방 (market.js mktBAskInit) · 예능 (아래 var_kid) · 곡 함께 쓰기 (song_kid)
//   자녀가 지금 하고 있는 일이 거기에 맞을 때만 (쉬는 중 · 복무 중은 뺀다). 결과는 두 사람의 실력으로
function kidWkL(s, ok) { return wOn(s) ? people(s, x => kidOwn(x) && x.alive !== false && !x.hidden && !milOn(s, x.id)).filter(x => { const r = s.w.P[x.id]; return r && r.st !== 2 && ok(r, x); }) : []; }
function kidSong(s, k = 'compose') { return kidWkL(s, (r, x) => (k === 'lyric' ? ['c', 'p', 'l'] : ['c', 'p']).includes(r.sj) && lv(x, k) >= 20); }
function kidAct(s, job) { return kidWkL(s, (r, x) => { const n = heirActN(s, r); return !!n && n.f === WA.f[job] && n.ph !== 'rest' && has(x, 'acting'); }); }
function kidShow(s) { return kidWkL(s, r => { const n = heirActN(s, r) || heirTmN(s, r) || heirVtN(s, r) /* v475 */; return !!(r.yc || r.va) || !!n && n.ph !== 'rest' && !['webtoon', 'webnovel'].includes(n.f); }); }
// 꼬리표: 그 활동 · 팀에 플레이어의 자녀가 있으면 '딸' · '아들' (차트 · 순위표), 이름으로 찾기 (시상식 — 활동 이름 · 팀 이름 · 채널 이름)
function kidTg(s, ids) { return [...new Set((ids || []).filter(i => kidOwnId(s, i)).map(i => famCall(s, s.people[i])))].join(' · '); }
function kidTgN(s) {
  const M = new Map(), add = (n, w) => { if (n) M.set(n, w); };
  if (wOn(s)) for (const x of people(s, q => kidOwn(q) && q.alive !== false)) { const r = s.w.P[x.id], w = famCall(s, x); if (!r) continue; const n = r.tm && npcBy(s, r.tm); if (n) add(n.n, kidTg(s, n.pi)); if (r.va) add(r.vn, w); if (r.yc) add(r.yc[2], w); if (r.sj || r.tm || x.co) add(x.name, w); }
  if (typeof coOn === 'function' && coOn(s)) for (const g of coT(s).groups || []) { const w = kidTg(s, g.members); if (w) add(g.name, w); } // 플레이어 회사의 팀
  return n => M.get(String(n).replace(/^「|」$/g, '')) || '';
}
function kidTgH(w) { return w ? ` <i class="kid-tg">${U.esc(w)}</i>` : ''; }
// ── 연출작 ── 촬영을 시작할 때 (film.js startDirProject): 배우인 자녀에게 조연을 맡길 수 있다. 업계의 실제 작품이면 (v) 그 작품의 조연 한 자리를 바꾼다
function kidCastAsk(s, pj, v) {
  const y = calY(s), on = new Set(); for (const w of (s.w.mk && s.w.mk.V) || []) if (!w.o && w.sh > s.t) for (const c of w.c) on.add(c[0]); // 다른 작품을 찍는 중이면 부르지 않는다 (market.js와 같게)
  const L = kidAct(s, '배우').filter(x => { const n = heirActN(s, s.w.P[x.id]); return !on.has(x.id) && !pj.cast.includes(x.id) && (!v || !v.c.some(c => c[0] === x.id) && v.c.some(c => !c[1]) && mktVCnt(n, y) < MKV.yr.actor); }); if (L.length) queueEv(s, 'kid_cast', 0, { id: pj.id, L: L.map(x => x.id) });
}
function kidCastIn(s, pj, id) {
  const x = s.people[id], n = heirActN(s, s.w.P[id]), v = pj.wid ? mktVFind(s, pj.wid) : null, y = calY(s); let o = null;
  if (v && !v.o) { const i = mktVSlot(s, v, 1, x.g); if (i >= 0) { const c = v.c[i], m = c[2] ? npcBy(s, c[2]) : null; o = c[0]; if (m && m.wy && m.wy[0] === y && m.wy[1] > 0) m.wy[1]--; if (!c[2] && s.w.P[c[0]]) delete s.w.P[c[0]].vc; n.wy = [y, mktVCnt(n, y) + 1]; v.c[i] = [id, 0, n.id]; } }
  const k = o != null ? pj.cast.indexOf(o) : -1; if (k >= 0) pj.cast[k] = id; else pj.cast.push(id); bond(s, x, 3); return `${famCall(s, x)} ${josa(x.name, '이가')} 「${pj.title}」에 조연으로 나온다.`;
}
E({
  id: 'kid_cast', cat: '캐스팅', tag: 'career', keepPop: true, title: '조연 캐스팅',
  cond: (s, d) => { const p = d && trackOn(s, 'director') && s.tracks.director.proj; return !!p && p.id === d.id && d.L.some(i => s.people[i] && s.people[i].alive !== false && heirActN(s, s.w.P[i] || {})); },
  text: (s, d) => `「${s.tracks.director.proj.title}」의 조연 한 자리가 남았다. 배우인 ${josa(famCall(s, s.people[d.L[0]]), '을를')} 부를 수 있다.`,
  ch: (s, d) => d.L.map(i => s.people[i]).filter(x => x && x.alive !== false && heirActN(s, s.w.P[x.id] || {})).map(x => ({ t: `${famCall(s, x)} ${x.name}에게 맡긴다`, h: `연기 ${lvi(x, 'acting')}레벨`, f: s => kidCastIn(s, s.tracks.director.proj, x.id) })).concat([{ t: '다른 배우에게 맡긴다', no: 1, f: () => '조연은 다른 배우에게 맡겼다.' }]),
});
// ── 예능 ── 예능인의 '지원' 탭: 활동하는 자녀와 함께 게스트로. 재밌게 나올 가능성은 두 사람의 평균 (video.js genShow와 같은 눈금)
function kidShowP(s, x, sh) { return U.clamp(U.sig(sh.z + (varScore(s, x) - varScore(s)) / 2 / 6), 0.05, 0.95); }
ACT_APPLY.push({
  id: 'var_kid', cat: 'video', n: '자녀와 함께 예능 나가기', ic: '👪', noAuto: true,
  show: s => trackOn(s, 'variety') && kidShow(s).length > 0,
  h: s => '활동하는 자녀와 함께 게스트로 나간다 · 6개월에 한 번',
  ok: s => !s.army && !(s.cd.varKid > s.t), why: s => s.army ? '군 복무 중' : `${s.cd.varKid - s.t}개월 뒤에 다시 할 수 있다`,
  run: s => { fireEvent(s, 'var_kid', {}); return ''; },
});
E({
  id: 'var_kid', cat: '지원', title: '자녀와 함께 예능 나가기', tag: 'career',
  cond: s => trackOn(s, 'variety') && kidShow(s).length > 0,
  init(s, d) { const K = kidShow(s), t = s.tracks.variety; d.K = K.map(x => x.id); if (!d.id && d.K.length === 1) d.id = d.K[0]; const x = d.id && s.people[d.id]; if (!x) return; const r = s.w.P[x.id] || {}, n = heirActN(s, r) || heirTmN(s, r), F = n ? ((s.w.mk && s.w.mk.E) || []).filter(e => e.c.includes(n.id)).map(e => e.id) : []; /* 자녀가 고정인 프로그램은 뺀다 */ d.ss = []; for (let i = 0; i < 3; i++) { const sh = genShow(s, t.tier, false, F.concat(d.ss.map(z => z.eid).filter(Boolean))); sh.p = kidShowP(s, x, sh); sh.kid = x.id; d.ss.push(sh); } },
  text: (s, d) => d.id ? `${famCall(s, s.people[d.id])} ${josa(s.people[d.id].name, '과와')} 함께 나갈 예능을 고른다.\n\n요즘 예능 유행 '${s.trendTV.show}'` : '누구와 함께 나갈까?',
  ch: (s, d) => (d.id ? d.ss.map(sh => { const c = showChoice(s, sh); return Object.assign(c, { f: s => { s.cd.varKid = s.t + 6; return doShow(s, sh); } }); }) : d.K.map(i => s.people[i]).filter(Boolean).map(x => ({ t: `${famCall(s, x)} ${x.name}`, f: s => { queueEv(s, 'var_kid', 0, { id: x.id }, true); return ''; } }))).concat([{ t: '그만둔다', no: 1, f: () => '' }]),
});
// ── 곡 함께 쓰기 ── 작곡가 · 작사가의 '지원' 탭: 곡을 쓰는 자녀와 한 곡. 작곡은 둘이 한 번씩 써 보고 나은 쪽이 새 곡이 된다 (v530 cmp.js). 작사는 두 사람의 평균이고, 요즘 쓴 가사 가운데 가장 나으면 그것으로 채택을 노린다 (musicstaff.js t.best)
function kidSongL(s) { return ['composer', 'lyricist'].filter(k => trackOn(s, k)).flatMap(k => kidSong(s, wKey(k)).map(x => [k, x])); } // [플레이어의 일, 자녀] — 둘 다 하면 둘 다
ACT_APPLY.push({
  id: 'song_kid', cat: 'music', n: '자녀와 함께 곡 쓰기', ic: '🎼', noAuto: true,
  show: s => kidSongL(s).length > 0,
  h: s => '곡을 쓰는 자녀와 한 곡을 함께 쓴다 · 6개월에 한 번',
  ok: s => !s.army && !(s.cd.songKid > s.t), why: s => s.army ? '군 복무 중' : `${s.cd.songKid - s.t}개월 뒤에 다시 할 수 있다`,
  run: s => { fireEvent(s, 'song_kid', {}); return ''; },
});
E({
  id: 'song_kid', cat: '지원', title: '자녀와 함께 곡 쓰기', tag: 'career',
  cond: s => kidSongL(s).length > 0,
  text: () => '누구와 함께 쓸까?',
  ch: s => kidSongL(s).map(([k, x]) => ({ t: `${famCall(s, x)} ${x.name}`, h: `${SKILLS[wKey(k)].n} ${lvi(x, wKey(k))}레벨`, f: s => kidSongGo(s, k, x) })).concat([{ t: '그만둔다', no: 1, f: () => '' }]),
});
function kidSongGo(s, k, x) {
  if (k === 'composer') { s.cd.songKid = s.t + 6; const c = cmpC(s, s.tracks.composer), z = cmpWrite(s, s.tracks.composer, 1, { c, L2: lv(x, 'compose'), m2: cmGet(s, c) }); practice(s, me(s), 'compose', 1.5); bond(s, x, 4); return `${famCall(s, x)} ${josa(x.name, '과와')} 함께 ${z ? `「${z.title}」` : '곡'}${josa(z ? z.title : '곡', '을를').slice((z ? z.title : '곡').length)} 썼다.`; }
  const t = s.tracks[k], q = wKey(k), p = me(s), z = Math.round(U.clamp((lv(p, q) + lv(x, q)) / 2 * 0.9 + U.normal(0, 7), 5, 95)), up = z > t.best; s.cd.songKid = s.t + 6; if (up) t.best = z; practice(s, p, q, 1.5); bond(s, x, 4);
  return `${famCall(s, x)} ${josa(x.name, '과와')} 함께 곡을 썼다. ${up ? '요즘 쓴 곡 가운데 가장 잘 나왔다.' : '요즘 쓴 다른 곡만큼은 나오지 않았다.'}`;
}
