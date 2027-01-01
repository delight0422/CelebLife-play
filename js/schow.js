// ───── v436 (14-9): 학교 세우기 · 이사장 (기획-v436.md) ─────
// 업계 활동과 교직을 더해 15년이 넘고 돈이 있으면 학교를 세우고 이사장이 된다 (직업 schown — 보수가 없고 다른 직업과 겸한다. 교사로 일하는 동안은 못 한다)
//   s.tracks.schown { st, L [학교 번호 …], y0 세운 해, months } · s.w.scN 세운 학교의 번호 (u1 · u2 …)
//   학교 기록에 더한 칸: op 첫 1학년의 학년도 · od 연 학과 · oc { 닫는 학과: 닫은 학년도 } (셈은 schpl.js) · owR 운용 수익 가운데 학교에 넣는 몫 · owG 교장에게 맡길 방향 · owA 교사 채용과 승진을 직접 정한다
//     owI { 과목: 지원을 권할 선생님 } · owN [학년도, 이미 권유한 수] · oy 마지막으로 학과를 연 해 · owCo 이사장의 회사 몫인 제휴 (회사 열쇠) · prW 교장 자리가 빈 달 · prL [지금 교장, 이름, 맡은 해] · prH 지난 교장들
//   세계 학교의 이사장이 하는 판단 (예산 깎기 · 추천 뒤집기 · 해임 · 돈 부탁 — schOwR)은 플레이어의 학교에서는 아래 창들이 대신한다. 창을 보지 않고 넘기면 교장이 올린 대로
// SO: age 세울 수 있는 나이 · exp 경력 (달) · sz 한 학년 인원 · w 규모의 값 (만 원 — 회사 사옥의 입지 배율을 곱한다. 교무실 · 교장실 · 첫 학년의 일반 교실까지) · fd 처음 법인 돈 · opm 첫해 지출의 몇 배를 학교 돈으로
//   ab 첫 입시에서 학생을 끄는 힘 (명성 점수로) · iv 한 해에 권유할 수 있는 선생님 · n 후보 수
//   mn 학과마다 적어도 · cs 한 반 인원 · fm 처음 명성 [바탕, 규모마다, 이름값의 끝] · tr 운용 수익에서 고를 수 있는 몫 · mo 학과를 열고 닫는 창이 뜨는 달 (8월 — v439: 9월 1일 요강의 바로 앞) · big 큰 사고
const SO = { age: 27, exp: 180, sz: [0, 60, 90, 120], w: [0, 800000, 1500000, 2500000], fd: [0, [100000, 255000, 400000, 700000], [200000, 530000, 800000, 1400000], [350000, 1000000, 1500000, 2500000]], opm: [0.6, 1, 1.5, 2], mn: 15, cs: 30, fm: [25, 3, 5], tr: [0.5, 0.8, 1], mo: 7, iv: 3, n: 8, ab: 8, max: 3 /* v437: 한 사람이 운영하는 학교 */ };
const SO_N = ['가온', '누리봄', '다온빛', '라온길', '마루별', '반디', '산들결', '아람', '초롱', '한빛누리', '하늘마루', '온새미', '별하늘', '늘찬', '도담빛', '미리내', '소담결', '여울', '이든솔', '참빛', '가람빛', '나래솔', '도담솔', '라온빛', '물결빛', '바람솔', '별빛누리', '산마루', '새나래', '솔바람', '솔향', '슬기샘', '아름솔', '애오라지', '여름빛', '은가람', '잎새', '큰나래', '품은별', '햇무리', '혜윰', '흰여울', '갈매', '별마루', '모람', '다올', '그린내', '겨울빛', '참샘', '옹달', '큰빛', '맑은샘'], SO_SF = { mus: '예고', act: '예고', brd: '방송고', ani: '애니고', com: '상고', fl: '외고' };
const SO_TAB = [['ov', '개요'], ['mo', '전입금'], ['pr', '교장'], ['bd', '예산'], ['te', '교사'], ['dp', '학과 · 건물'], ['pa', '제휴']];

function soOn(s) { const t = s.tracks && s.tracks.schown; return !!t && t.st === 'active'; }
function soMine(s) { return schOn(s) && soOn(s) ? s.tracks.schown.L.map(id => s.w.S[id]).filter(sc => schOwMe(s, sc)) : []; }
function soAway(s) { return !!(s.army || s.hiatus || s.dead || s.ended); } // 결정하지 못하는 동안은 교장이 올린 대로
function soCal(s) { return calY(s) * 12 + calM(s); }
function soNm(n) { return String(n || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12); }

// ── 세울 수 있는가 ──
// 일한 달: 직업마다의 기간을 합친다 (겹친 달은 한 번)
function soExpM(s) {
  const I = (s.careerLog || []).map(c => [c.id, c.from, c.to]).concat(Object.keys(s.carOn || {}).map(id => [id, s.carOn[id].from, s.t])).filter(e => e[0] !== 'schown' && e[1] != null && e[2] != null && e[2] > e[1]).sort((a, b) => a[1] - b[1]); let n = 0, end = -Infinity;
  for (const [, a, b] of I) if (b > end) { n += b - Math.max(a, end); end = b; } return Math.max(n, ...Object.keys(s.carM || {}).filter(k => k !== 'schown').map(k => s.carM[k]), 0);
}
function soExpOk(s) { return soExpM(s) >= SO.exp; }
function soMinW(s) { const d = { ty: 'com', t: 1, rg: 'rural', D: ['fn'], R: {}, ah: '', m: 0, f: 0 }; return soCost(s, d).all * 1e4; } // 가장 작은 학교
function soWhy(s) {
  if (!schOn(s) || !s.w.tcv || !s.w.sf) return '아직 세울 수 없다'; if (s.army) return '군 복무 중'; if (s.hiatus) return '자숙 중'; if (age(s) < SO.age) return `${SO.age}세부터 세울 수 있다`;
  if (!soExpOk(s)) return `업계나 교직에서 ${SO.exp / 12}년을 일해야 한다 (지금 ${Math.floor(soExpM(s) / 12)}년)`; if (soMine(s).length >= SO.max) return `학교는 ${SO.max}곳까지 운영할 수 있다`;
  if (typeof tcOn === 'function' && tcOn(s)) return '교사로 일하는 동안에는 학교를 세울 수 없다'; const j = jobBlock(s, 'schown'); if (j) return j; const w = soMinW(s); return s.money < w ? `적어도 ${fmtWon(w)}이 필요하다` : '';
}

// ── 세우는 값과 예상 ──
function soOpY(s) { return calY(s) + (calM(s) < 10 ? 1 : 2); } // 10월까지 세우면 그해 11월에 첫 입시
function soFmN(s) { return Math.min(SO.fm[2], Math.round((s.fame || 0) / 20)); } // 설립자의 이름값
function soDpL(d) { return SCH_TY[d.ty].d.filter(x => d.D.includes(x.id)); }
// 학과마다 모집 인원: 학과의 크기대로 다섯 명씩, 모두 더하면 한 학년 인원
function soDs(D, sz) {
  const W = D.reduce((a, x) => a + x.w, 0) || 1, o = {}; for (const x of D) o[x.id] = Math.max(SO.mn, Math.round(sz * x.w / W / 5) * 5);
  for (let g = sz - Object.values(o).reduce((a, b) => a + b, 0), i = 0; g && i < 60; i++) { const K = Object.keys(o).sort((a, b) => g > 0 ? o[a] - o[b] : o[b] - o[a]); o[K[0]] += g > 0 ? 5 : -5; g += g > 0 ? -5 : 5; } return o;
}
function soKinds(D) { const K = new Set(D.flatMap(schDpRm)); return SCH_RMO.filter(k => K.has(k) && k !== 'cr'); }
// 과목 시간으로 본 교실 수 (n 학과마다 반 수)
function soRmN(D, n) { const H = {}, C = SCH_RMC; for (const x of D) for (const z of schSbL(x)) H[z[3]] = (H[z[3]] || 0) + z[4] * n(x); const o = {}; for (const k in H) if (k !== 'cr') o[k] = k === 'ah' ? 1 : Math.max(1, Math.ceil(H[k] / (C.w * C.fl))); return o; }
function soDraft(s, d) {
  const D = soDpL(d), ds = soDs(D, SO.sz[d.t]), sc = { id: 'new', n: d.n || '', ty: d.ty, t: d.t, rg: d.rg, ft: d.ft && D.some(x => x.k.includes(d.ft)) ? [d.ft] : [], pa: [], pm: {}, fm: SO.fm[0] + SO.fm[1] * (d.t - 1) + (d.fm != null ? d.fm /* v437: 세계의 설립자 */ : soFmN(s)), cs: SO.cs, sz: SO.sz[d.t], ds, od: D.map(x => x.id), y0: calY(s), op: soOpY(s), T: {}, rm: [['of', d.t], ['po', 1]] };
  for (let i = D.reduce((a, x) => a + schNC(ds[x.id], SO.cs), 0); i > 0; i--) sc.rm.push(['cr', 1]);
  for (const k of soKinds(D)) { if (k === 'ah') { if (d.ah === 'own') sc.rm.push(['ah', 1]); continue; } for (let i = 0; i < Math.max(1, d.R[k] || 1); i++) sc.rm.push([k, 1]); }
  if (soKinds(D).includes('ah') && d.ah && d.ah !== 'own') sc.hl = d.ah; return sc;
}
// g 학년이 다닐 때의 한 해 어림 { n, tn, inc, ex, net }
function soEst(s, sc, g, m) { // m: 한 학년에 이만큼 들어온다고 볼 때
  const T = SCH_MO, f = schFee(sc), one = f ? T.fee[schTier(sc)] : 0, n = (m == null ? sc.sz : m) * g, c = Object.assign({}, sc, g > 2 ? { op: 0, ck: null } : { ck: { [sc.op + g - 1]: 0 } }), tn = schTnA(c), b = schBd(Object.assign({}, sc)), M = SCH_SJ.m[b.sj], pay = tn * T.p1, dm = sc.dm ? Math.min(schDmZ(sc), Math.round(n / 3)) : 0;
  const need = soRmN(schDpL(sc), x => g * schNcD(sc, x)), rk = sc.rm.reduce((a, e) => a + SCH_RM[e[0]].k * SCH_RMC.k[e[1]], 0) + Math.max(0, g * schPl(sc).n - schRmN(sc, 'cr')) * SCH_RM.cr.k + Object.keys(need).reduce((a, k) => a + (k === 'ah' ? 0 : Math.max(0, need[k] - schRmN(sc, k)) * SCH_RM[k].k), 0);
  const inc = n * one + T.gv[0] + pay * T.gv[f ? 1 : 2] + (f ? 0 : n * T.gv[3]) + schDmFee(sc, dm), ex = pay + n * (one ? one * 0.11 : SCH_SJ.won * 0.15) * M + n * SCH_RMC.b + rk + (sc.hl ? schHlWon(s, sc.hl) : 0) + schDmUp(sc) + T.op[0] + n * T.op[1] + schEt(sc, b, n, dm);
  return { n, tn, inc: Math.round(inc), ex: Math.round(ex), net: Math.round(inc - ex) };
}
// 첫 입시 어림: 그 입시를 치를 아이들 (아직 어리면 지금 중3)이 지금 학교들과 이 학교를 두고 지원서를 쓴다고 보고 셈한다 [지원, 합격] — 세계는 그대로
const SO_AP = { k: '', v: null };
function soApply(s, sc) {
  const k = [s.w.id, s.t, sc.ty, sc.t, sc.rg, sc.ft.join(), JSON.stringify(sc.ds)].join('|'); if (SO_AP.k === k) return SO_AP.v; const B = y => s.tp.L.filter(r => !r.m && !(r.hs && r.hs[2] < sc.op) && y - r.by === 16), K = (L => L.length ? L : B(schDmYe(s)))(B(sc.op)), W = s.w.S, ye = sc.op, x = Object.assign({ st: 60, ts: 60, ab: [ye - 1, SO.ab], mo: [0, 0, 0] }, JSON.parse(JSON.stringify(sc))); x.ck = { [ye - 1]: 0 };
  let v = null; try {
    s.w.S = Object.assign({}, W, { new: x }); v = npcSeeded(`${s.w.id}:soap:${k}`, () => {
      const st = schStCut(K), L = [], cap = {}, dq = schDmQ(s, ye), A = {}, D0 = schDpNew(x); for (const id in s.w.S) for (const d of schDpNew(s.w.S[id])) cap[id + '.' + d.id] = schSeats(s.w.S[id], d);
      for (const r of K) { const D = schWish(s, r, st); if (D.some(z => SCH_D[z].ty === x.ty)) L.push({ r, O: schOpts(s, r, D, dq, ye), rc: U.fl(0.5, 1.5) }); } for (const id in W) if (W[id].ad) A[id] = W[id].ad; A.new = {}; const N0 = schAdOf(s, schRound(L, A, cap, dq), ye - 1).new || {}; for (const d of D0) A.new[d.id] = N0[d.id];
      const R = schRound(L, A, cap, dq); return D0.reduce((a, d) => [a[0] + (R.ap['new.' + d.id] || 0), a[1] + (R.H['new.' + d.id] || []).length], [0, 0]);
    });
  } finally { s.w.S = W; } SO_AP.k = k; SO_AP.v = v; return v;
}
function soCost(s, d) {
  const sc = soDraft(s, d), e = soEst(s, sc, 1), b = Math.round(SO.w[d.t] * CO_LOC[d.rg].rent), rm = sc.rm.reduce((a, r) => a + (['of', 'po', 'cr'].includes(r[0]) ? 0 : SCH_RM[r[0]].c), 0), op = Math.round(e.ex * SO.opm[d.m] / 1000) * 1000, fd = SO.fd[d.t][d.f]; return { sc, e, b, rm, op, fd, all: b + rm + op + fd };
}
function soNmOff(s) { const y = calY(s); return new Set(Object.values(s.w.S).concat(Object.values(s.w.SX || {}).filter(x => y - x.cl < SNW.nm)).map(x => x.n)); } // 지금 쓰는 이름 · v437: 문을 닫은 지 얼마 안 된 이름
function soName(s, ty) { const U0 = soNmOff(s), A = [...U0], L = SO_N.filter(n => !U0.has(n + SO_SF[ty])), F = L.filter(n => !A.some(x => x.startsWith(n))); return L.length ? U.pick(F.length ? F : L) + SO_SF[ty] : `새${SO_SF[ty]}`; }

// ── 교장 후보 ──
// 임기를 마친 전 교장 · 우리 학교 교감과 선생님 (teacher.js tcPrL) + 다른 학교의 교감 · 오래 가르친 학과장. 플레이어와 가족은 빼고 (이사장의 가족은 그 학교 교장이 되지 못한다. v439: 아는 사람은 된다) [[기록, 점수] …]
function soPrL(s, sc, y) {
  const o = new Map(); for (const e of tcPrL(s, sc, y, tcPrF(s, y).filter(r => r.id !== s.me), 1)) o.set(e[0].id, e);
  for (const f of Object.values(s.w.S)) {
    if (f === sc || f.id === sc.id || schPrMine(s, f) || f.pu /* v510: 공립의 교감 · 선생님은 공립에서만 승진한다 */) continue; const add = (id, b) => { const r = id && id !== s.me && tcLive(s, f, id); if (!r || tcTaken(s, id) || o.has(id) || y - r.by < 45 || y - r.by > TC.last || tcPrYrs(r, sc.id) || y - r.pf < GO.pf || !b && tcYrs(s, r) < TC.y[2] + 5) return; o.set(id, [r, tcScore(s, r) + (b ? TC.own / 2 : 0)]); };
    add(f.vp, 1); for (const d in f.dh || {}) add(f.dh[d][0], 0);
  }
  return [...o.values()].filter(e => e[0].id !== s.me && !npFam(s, e[0].id)).sort((a, b) => b[1] - a[1] || (a[0].id < b[0].id ? -1 : 1)).slice(0, SO.n);
}
function soPrIds(s, sc, y, k) { return npcSeeded(`${s.w.id}:sop:${sc.id}:${k}:${s.t}`, () => soPrL(s, sc, y).map(e => e[0].id)); }
// 교장으로 앉힌다 (다른 학교에서 오면 그 학교의 빈자리는 곧바로 채운다)
function soPrSit(s, sc, r, y) {
  const f = r.sct && s.w.S[r.sct], k = f ? r.sck : null, vp = !!f && f.vp === r.id; npcSeeded(`${s.w.id}:sos:${sc.id}:${s.t}`, () => { tcMove(s, sc, r, y, 5); if (!f) return; if (vp) { if (f === sc && soUpMe(s, sc)) { if (!hasQd(s, 'so_up', d => d.sc === sc.id)) queueEv(s, 'so_up', 0, { sc: sc.id, y: schYr(s), K: ['vp'] }, true); } else if (!schPrMine(s, f)) tcVpFill(s, f); } else { tcHrOff(s, f, r.id); tcDhOff(s, f, r.id); tcSeatFill(s, f, k); } });
  delete sc.go; delete sc.prW; sc.prL = [r.id, srNm(r), y]; schGo(s, sc); SCH_LM.delete(s.w); ttMoved(s);
}
function soPrOk(s, id, y) { const r = s.w.P[id]; return r && r.st !== 2 && tcPp(s, id) && !npFam(s, id) && y - r.by <= SCH.ta[1] && (r.sct ? !!tcLive(s, s.w.S[r.sct], id) : tcFree(s, r)) ? r : null; }
function soPrHist(s, sc) { const L = sc.prL, p = sc.pr && sc.pr[0]; if (L && L[0] !== p) { (sc.prH = sc.prH || []).push([L[1], L[2], schYr(s)]); if (sc.prH.length > 40) sc.prH.shift(); delete sc.prL; } if (p && !sc.prL) sc.prL = [p, tcPrN(s, sc).replace(/ 교장$/, ''), sc.pr[1]]; }
function soPick(s, sc) { if (sc.pr) return; if (sc.prW == null) sc.prW = soCal(s); if (soAway(s) || soCal(s) - sc.prW >= 3) { const y = schYr(s), id = soPrIds(s, sc, y, 'a').find(i => soPrOk(s, i, y)); if (id) { soPrSit(s, sc, s.w.P[id], y); schOpNews(s, sc, `교장 자리에 ${srNm(s.w.P[id])}.`); } return; } if (!hasQd(s, 'so_pick', d => d.sc === sc.id)) queueEv(s, 'so_pick', 0, { sc: sc.id }, true); }
// 까닭 없이 바꿀 때의 위로금: 남은 임기의 월급 (만 원)
function soOutW(s, sc) { const r = sc.pr && tcLive(s, sc, sc.pr[0]); if (!r) return 0; const m = Math.max(0, (schGoY0(sc) + TC.tm) * 12 + 2 - soCal(s)); return Math.round(m * (tcPayR(s, r) + TCA.pr) / 1e4); }
function soOut(s, sc, bad) { // bad: 큰 사고의 책임 (위로금이 없고, 여러 해 동안 다른 학교도 교장으로 부르지 않는다)
  const r = s.w.P[sc.pr[0]], y = schYr(s), w = bad ? 0 : soOutW(s, sc); if (w) { if (sc.mo[0] < w) evPut(sc, w - Math.max(0, sc.mo[0])); evPay(sc, w); }
  if (r) { schTEnd(s, r, y, true, 5); if (bad) r.pf = y; } for (const k of ['pr', 'go', 'dlg', 'tw', 'en', 'tn', 'nx', 'bn']) delete sc[k]; SCH_LM.delete(s.w); soPrHist(s, sc); soPick(s, sc); return w;
}

// ── 세운다 ──
// X 학교 기록에 더할 칸 · sit 이사장을 앉힌다 (v437: 세계 사람이 세울 때 — schnw.js snFound)
function soBuild(s, d, X, sit) {
  const y = schYr(s), C = soCost(s, d), sc = C.sc, K = schTKs(sc), id = `u${s.w.scN = (s.w.scN || 0) + 1}`; Object.assign(sc, { id, n: d.n, T: {}, ck: { [y]: 0 }, f0: sc.fm, mo: [C.op, C.fd, C.e.ex], ts: 60, st: 60, st0: 60, bk: [], ab: [sc.op - 1, SO.ab] /* 개교 설명회 — 첫 입시에만 */ }, X); for (const k of K) sc.T[k] = [];
  s.w.S[id] = sc; if (sit) { sit(sc); d.pr = soPrIds(s, sc, y, 'w').find(i => soPrOk(s, i, y)); } const r = d.pr && soPrOk(s, d.pr, y); if (r) soPrSit(s, sc, r, y); schBd(sc); sc.ep = [r ? ttEpPick(s, sc) : 'b', r ? r.id : '']; npcSeeded(`${s.w.id}:somk:${id}`, () => { schRsStart(s, sc); }); SCH_LM.delete(s.w); ttMoved(s); return sc;
}
function soTrk(s) { return soOn(s) ? s.tracks.schown : s.tracks.schown = { st: 'active', L: [], y0: calY(s), months: 0 }; }
function soMake(s, d) { const sc = soBuild(s, d, { ow: [s.me, calY(s)], fo: s.me, foN: me(s).name, owR: SO.tr[1], owG: d.go }); soTrk(s).L.push(sc.id); soTcOff(s); return { sc }; }
// 이사장은 교사가 될 수 없다: 기다리던 학교 지원 · 제의 · 예약은 없던 일 (v437)
function soTcOff(s) { const t = s.edu && s.edu.tc; if (t) { delete t.jb; delete t.of; } tcHrOffMe(s); /* v505 */ if (s.apBook) s.apBook = s.apBook.filter(b => !/^tc_ap_/.test(b.id)); }

// ── 해마다 ──
// 3월 (선생님을 뽑기 앞): 새 학년이 쓸 교실과 교무실 자리를 짓는다 (학교 돈 → 모자라면 법인 돈). 닫은 학과는 학생이 모두 졸업하면 없어진다
function schGrowY(s, y) {
  if (Object.values(s.w.S).some(sc => sc.oc)) { const H = {}; schEach(s, r => { if (r.hs[2] > y - 3 && r.st !== 2) H[r.hs[0] + '.' + r.hs[1]] = 1; }); for (const sc of Object.values(s.w.S)) if (sc.oc) schDpEnd(s, sc, H); } // 막 들어오는 학생까지
  for (const sc of Object.values(s.w.S)) {
    if (!sc.op || !sc.mo || !sc.rm || y < sc.op || sc.cls /* v437: 문을 닫는 학교 */) continue; const late = y > Math.max(sc.op + 2, (sc.oy || 0) + 3); // oy: 마지막으로 학과를 연 해 — 그 학과의 세 학년이 찰 때까지
    if (late && tcClsN(sc) <= schRmN(sc, 'cr')) continue; // v493: 그 뒤에는 늘어난 반의 일반 교실만
    const g = schGrN(sc, y), B = []; for (let i = tcClsN(sc) - schRmN(sc, 'cr'); i > 0; i--) B.push('cr'); const N = late ? {} : soRmN(schDpL(sc), x => g * schNcD(sc, x)); for (const k in N) if (k !== 'ah') for (let i = N[k] - schRmN(sc, k); i > 0; i--) B.push(k);
    let w = B.reduce((a, k) => a + SCH_RM[k].c, 0); const of = sc.rm.find(e => e[0] === 'of'), tn = schTnA(sc); let up = 0; while (!late && of && tn > SCH_RMC.of[of[1]] && of[1] < 3) { w += SCH_RM.of.u[of[1] - 1]; of[1]++; up = 1; } if (!w) continue;
    for (const k of B) sc.rm.push([k, 1]); const l = Math.max(0, sc.mo[0] - (sc.mo[2] || 0) * 0.3); if (w > l) evPut(sc, w - l); evPay(sc, w); if (sc.go) sc.go.m -= w; schRmNew(s);
    const T = {}; for (const k of B) T[k] = (T[k] || 0) + 1; schOpNews(s, sc, `${late ? '늘어난 반이' : g + '학년까지'} 쓸 ${Object.keys(T).map(k => `${SCH_RM[k].n} ${T[k]}실`).concat(up ? '더 넓은 교무실' : []).join(' · ')}을 지었다 (${spWon(w)}).`.replace(/교무실을/, '교무실을'));
  }
}
function schDpEnd(s, sc, H) { // H: 학생이 있는 '학교.학과'
  for (const d in sc.oc) {
    if (H[sc.id + '.' + d]) continue; delete sc.oc[d]; if (sc.od) sc.od = sc.od.filter(x => x !== d);
    for (const k of ['ds', 'sr', 'tt', 'tn', 'tw', 'dh', 'ad']) if (sc[k]) delete sc[k][d]; if (sc.vf && sc.vf[0] === d) delete sc.vf; if (sc.fd === d) delete sc.fd; const R = sc.rs; if (R) { for (const k of ['lv', 'mt']) if (R[k]) delete R[k][d]; if (R.cur && R.cur.split(':')[1] === d) R.cur = null; } schOpNews(s, sc, `${SCH_D[d].d.n}가 마지막 졸업생을 보내고 문을 닫았다.`);
  }
  if (!Object.keys(sc.oc).length) delete sc.oc; SCH_LM.delete(s.w);
}
// 2월 (예산 · 만족도 뒤): 한 창에서 예산안 · 교사 채용 · 교장 연임
const SO_BD = {}; // 이번 2월에 교장이 올린 예산안 { 학교: [해, 지금까지, 예산안] } (schpl.js schBdY — 창이 곧바로 담아 간다)
//   v505: 채용을 직접 정하는 학교 (owA)는 2월의 고리가 그 학교 차례에 지원자 명단과 함께 띄운다 (H.sf → tcpick.js tcPickAsk)
function soFebQ(s, y, H) { for (const sc of soMine(s)) { const b = SO_BD[sc.id]; delete SO_BD[sc.id]; if (soAway(s) || !sc.pr || !b || b[0] !== y || hasQd(s, 'so_feb', d => d.sc === sc.id)) continue; if (sc.owA) { H.sf[sc.id] = [b[1], b[2]]; continue; } queueEv(s, 'so_feb', 0, { sc: sc.id, y, was: b[1], ask: b[2] }, true); } }
// 이사장이 직접 정하는 승진 (3월)
function soUpMe(s, sc) { return schOwMe(s, sc) && !!sc.owA && !soAway(s); }
const SO_RC = {}; // 이번 3월에 고른 학과장 { 학교: [[학과 …], { 학과: 지난해 학과장 }] } (teacher.js tcHeads)
function soMonth(s) {
  if (!soOn(s)) return; const m = calM(s), L = soMine(s); if (!L.length) { const t = s.tracks.schown; t.st = 'ended'; return; }
  for (const sc of L) {
    soPrHist(s, sc); if (!sc.pr && s.w.tcv) soPick(s, sc); if (m === SO.mo && !sc.cls && !soAway(s) && !hasQd(s, 'so_adm', d => d.sc === sc.id)) queueEv(s, 'so_adm', 0, { sc: sc.id, y: calY(s) }, true); /* v439: 첫 입시를 앞둔 새 학교도 */ const g = schGrN(sc, schYr(s)), rc = SO_RC[sc.id]; delete SO_RC[sc.id]; if (!g) continue;
    if (m === 2 && soUpMe(s, sc) && !hasQd(s, 'so_up', d => d.sc === sc.id)) { const K = (tcLive(s, sc, sc.vp) ? [] : ['vp']).concat(rc ? rc[0] : []); if (K.length) queueEv(s, 'so_up', 0, { sc: sc.id, y: schYr(s), K, P: rc ? rc[1] : {} }, true); }
    else if (m !== 2 && !sc.vp && sc.pr && !hasQd(s, 'so_up', d => d.sc === sc.id)) tcVpFill(s, sc);
    soCoFix(s, sc);
  }
}
// 지원을 권한 선생님 (teacher.js tcHireP · schst.js tcHireL가 부르는 tcInvite 자리): 우리 학교가 더 끌리고 지금 학교의 마음이 낮을수록 받아들인다
function soInvP(s, sc, r) { const P = SCH_IV.ok, f = s.w.S[r.sct]; return f ? U.clamp(P[0] + P[1] * (schAttr(s, sc) - schAttr(s, f)) + P[2] * (60 - tcMood(s, f, r)), P[3], P[4]) : 0; }
function soIvN(s, sc) { return sc.owN && sc.owN[0] === schYr(s) ? sc.owN[1] : 0; } // 이 학년도에 이미 권유한 사람
function soIvAdd(s, sc) { if (calM(s) !== 2) sc.owN = [schYr(s), soIvN(s, sc) + 1]; } // 권유를 썼다 (3월에 쓰는 것은 지난 학년도에 권한 것이라 새 학년도에 세지 않는다 — v439)
function soInvite(s, sc, k, y, no) {
  const id = sc.owI && sc.owI[k]; if (!id || !tcHr(s)) return null; delete sc.owI[k]; if (!Object.keys(sc.owI).length) delete sc.owI; if (tcTaken(s, id) && !tcRotOn(s, id) /* v510: 전보는 아직 바꿀 수 있다 */) return null; /* v505: 더 나은 학교로 가기로 했다 */ const kn = s.people[id]; if (kn && !(s.w.P[id] && s.w.P[id].sct)) return tcKnIn(s, sc, k, y, no, kn); /* v439: 아는 사람 (tckn.js) */ if (!schOwMe(s, sc)) return null; /* 교장은 다른 학교 선생님에게 권하지 못한다 */ const r = s.w.P[id], f = r && r.sct && s.w.S[r.sct]; if (!f || f === sc || no.has(id) || !tcLive(s, f, id) || !(f.T[k] || []).includes(id) || milOn(s, id, r) /* v505 */ || y - r.by > SCH.th || !tcMvCap(s, r)) return null; soIvAdd(s, sc);
  if (!U.chance(soInvP(s, sc, r))) { schOpNews(s, sc, `${f.n} ${srNm(r)} 선생님은 지금 학교에 남기로 했다.`); return null; } const v = tcHSc(s, r, k), b = [r, v + U.normal(0, TCL.pk[2]), k, [r, v, k]]; b.iv = 1; return b;
}
function soInvL(s, sc, k) {
  const y = calY(s), O = []; for (const f of Object.values(s.w.S)) { if (f === sc) continue; for (const i of f.T[k] || []) { const r = i && i !== s.me && tcLive(s, f, i); if (r && !r.tp && !milOn(s, i, r) /* v461 */ && y - r.scy >= TCA.mv[1] && y - r.by < SCH.th) { const e = tcEyeR(s, r, k); O.push([r, (e[0] + e[1]) / 2 * (0.4 + soInvP(s, sc, r)) /* 실력과 올 가능성을 함께 */, f]); } } } return O.sort((a, b) => b[1] - a[1] || (a[0].id < b[0].id ? -1 : 1)).slice(0, SO.n);
}
// 이사장의 회사 몫 (제휴 자리 하나를 더 두고 자기 회사로 — 회사 분야가 학교 종류와 맞을 때)
function soCoL(s, sc) { return SCH_PA.sch[sc.ty] ? schPaMe(s).filter(x => x.ty === sc.ty && !soMine(s).some(o => o !== sc && o.owCo === x.k) /* v437: 한 회사의 몫은 한 학교에 */) : []; }
function soCoFix(s, sc) { const k = sc.owCo; if (!k) return; const y = calY(s); if (!soCoL(s, sc).some(x => x.k === k)) { delete sc.owCo; return; } if (sc.cls) return; /* v437 */ sc.pm = sc.pm || {}; if (!sc.pa.includes(k)) sc.pa.push(k); const p = sc.pm[k]; if (!p) sc.pm[k] = [y, y + SCH_PA.yr, 0]; else if (p[1] <= y + 1) p[1] = y + SCH_PA.yr; }
function soCoSet(s, sc, k) { if (sc.owCo === k) { delete sc.owCo; schPaEnd(s, sc, k, 1, calY(s)); return; } if (sc.cls) return; sc.owCo = k; soCoFix(s, sc); }
// 새 학과: 모자란 교실 (아트홀은 빌릴 곳이 없을 때만 짓는다) · 값
function soDpNew(s, sc, did) { const d = SCH_D[did].d, c = Object.assign({}, sc, { od: sc.od.concat(did) }), L = schDpLack(s, sc, d), hl = L.includes('ah') ? schHlPick(s, c) : null, B = L.filter(k => k !== 'cr' && !(k === 'ah' && hl)); return { d, B, hl, w: B.reduce((a, k) => a + SCH_RM[k].c, 0) }; }
function soDpOpen(s, sc, did, n) {
  const o = soDpNew(s, sc, did), p = schPl(sc); evPutPay(sc, o.w); for (const k of o.B) sc.rm.push([k, 1]); if (o.hl) sc.hl = o.hl; sc.ds = Object.assign({}, p.ds, { [did]: n }); sc.od = SCH_TY[sc.ty].d.map(x => x.id).filter(x => x === did || sc.od.includes(x)); sc.sz = Object.values(sc.ds).reduce((a, b) => a + b, 0); delete sc.nx;
  for (const k of schTKs(sc)) sc.T[k] = sc.T[k] || []; sc.oy = schYr(s); if (sc.rs) sc.rs.lv[did] = 1; if (sc.go) sc.go.m -= o.w; schRmNew(s); ttMoved(s); return o;
}
function evPutPay(sc, w) { if (!w) return; evPut(sc, w); evPay(sc, w); } // 법인 돈으로 (장부에는 전입과 지출로)
function soDpClose(s, sc, did) { const p = schPl(sc); sc.oc = Object.assign({}, sc.oc, { [did]: schYr(s) }); sc.ds = Object.assign({}, p.ds, { [did]: 0 }); sc.sz = Object.values(sc.ds).reduce((a, b) => a + b, 0); delete sc.nx; schRmNew(s); ttMoved(s); }
// 인생을 넘길 때 (family.js): 어른인 자녀는 이사장 자리를 잇는다. 어리면 다른 사람이 맡는다
function soCarry(s, ns, ka) {
  const L = soMine(s); if (!L.length) return; const y = calY(s), ok = ka >= 19 && !tcKnSeat(s, ns.me); /* v440: 학교에서 일하는 자녀에게는 첫 달에 묻는다 (schnw.js so_heir) */ if (ok) { ns.tracks.schown = { st: 'active', L: L.map(sc => sc.id), y0: y, months: 0 }; ns.everSuccess = true; /* v440: 마흔이 넘은 자녀가 이사장 자리를 잇자마자 '마지막 결정'으로 끝나지 않게 */ }
  for (const sc of L) { delete sc.prW; delete sc.owCo; /* 부모의 회사 몫 */ if (ok && sc.pr && npFam(ns, sc.pr[0])) { const r = s.w.P[sc.pr[0]]; if (r) schTEnd(s, r, schYr(s), true, 5); for (const k of ['pr', 'go', 'dlg', 'tw', 'en', 'tn', 'nx', 'bn']) delete sc[k]; } /* v439: 새 이사장의 가족이면 물러난다 — 다음 달에 새 교장을 찾는다 (soMonth) */ if (ok) sc.ow = [ns.me, y]; else { for (const k of ['ow', 'owA', 'owI', 'owG', 'owR', 'owN']) delete sc[k]; npcSeeded(`${s.w.id}:soc:${sc.id}`, () => schOwNext(s, sc, y, me(s).name)); if (!sc.cls) (ns.soH = ns.soH || []).push([sc.id, me(s).name]); /* v437: 19살이 되면 이을지 묻는다 (schnw.js) */ } }
}

// ════════ 창 ════════
function soU() { return UI.so = UI.so || { tab: 'ov', k: '' }; }
function soB(on, op, n, x) { return `<button type="button" class="ap-tab ${on ? 'on' : ''}" data-so="${U.esc(op)}"${x ? ` ${x}` : ''}>${U.esc(n)}</button>`; }
function soBtn(op, n, why) { return `<button type="button" class="btn sm" data-so="${U.esc(op)}"${why ? ` disabled title="${U.esc(why)}"` : ''}>${U.esc(n)}</button>`; }
function soRow(n, L) { return `<div class="tt-bar so-r"><span class="so-n">${U.esc(n)}</span><span class="tt-sg">${L.join('')}</span></div>`; }
// 교장 후보 표
function soPrTab(s, sc, ids, v) {
  const y = calY(s); return `<table class="hsa-t tt-t tt-te"><tr><th>이름</th><th>나이</th><th>지금</th><th>교직</th><th>교장 경력</th><th>교육</th><th>사업</th><th>평가</th><th>경영 성향</th></tr>${ids.map(id => { const r = s.w.P[id]; if (!r) return ''; const f = r.sct && s.w.S[r.sct], dh = f && Object.keys(f.dh || {}).find(d => f.dh[d][0] === id), q = k => r.sk && r.sk[k] ? Math.floor(r.sk[k][0]) : '-'; return `<tr class="${v === id ? 'on' : ''}" data-so="pr:${U.esc(id)}"><td><b>${U.esc(srNm(r))}</b>${tcKnT(s, id)}</td><td>${y - r.by}</td><td>${U.esc(f ? `${f.n} ${f.vp === id ? '교감' : dh ? `${SCH_D[dh].d.n} 학과장` : '선생님'}` : '-')}</td><td>${tcYrs(s, r)}년</td><td>${tcPrYrs(r) ? `${tcPrYrs(r)}년` : '-'}</td><td>${q('edu')}</td><td>${q('biz')}</td><td>${r.te && r.te[4] != null ? r.te[4] : '-'}</td><td>${U.esc(WCO_TD[wcoTdOf(s, r)])}</td></tr>`; }).join('')}</table>`;
}
function soGoRow(v) { return soRow('맡길 방향', GO_K.map(k => soB(v === k, `go:${k}`, GO_N[k]))); }
function soNewHTML(s, d) {
  const C = soCost(s, d), sc = C.sc, D = soDpL(d), ap = d.st === 0 || d.st === 3 ? soApply(s, sc) : [0, 0], K = soKinds(D), N1 = soRmN(D, x => schNcD(sc, x)), N3 = soRmN(D, x => 3 * schNcD(sc, x)), all = C.all * 1e4, st = ['기본', '학과 · 교실', '교장', '돈'];
  let h = spK([[`${SO.sz[d.t]}명 · ${REGION_BY[d.rg].n}`, spWon(C.b)], ['실습실', spWon(C.rm)], ['첫해 운영 자금', spWon(C.op)], ['처음 법인 돈', spWon(C.fd)], ['모두', spWon(C.all), `내 돈 ${fmtWon(s.money)}`]], all > s.money ? ' so-no' : '') + `<div class="ap-row pf-tabs">${st.map((n, i) => soB(d.st === i, `st:${i}`, `${i + 1}. ${n}`)).join('')}</div>`;
  if (d.st === 0) h += `<div class="tt-bar so-r"><span class="so-n">학교 이름</span><input type="text" class="so-in" data-son maxlength="12" value="${U.esc(d.n)}"></div>` + soRow('지역', CO_LOC_ORD.map(r => soB(d.rg === r, `rg:${r}`, `${REGION_BY[r].n} ${CO_LOC[r].rent}배`))) + soRow('종류', Object.keys(SCH_TY).map(k => soB(d.ty === k, `ty:${k}`, SCH_TY[k].n))) + soRow('한 학년', [1, 2, 3].map(t => soB(d.t === t, `t:${t}`, `${SO.sz[t]}명 ${spWon(Math.round(SO.w[t] * CO_LOC[d.rg].rent))}`)))
    + infoTable([['첫 입시', `${sc.op - 1}년 11월 · 어림으로 ${ap[0]}명 지원 · ${ap[1]}명 합격`], ['개교', `${sc.op}년 3월 (1학년만)`], ['세 학년', `${sc.op + 2}년부터`], ['처음 명성', String(sc.fm)]]) + `<div class="sec-h">지금 있는 ${U.esc(SCH_TY[d.ty].n)}</div><table class="hsa-t tt-t"><tr><th>학교</th><th>설립</th><th>지역</th><th>명성</th><th>모집</th><th>지난 입시 지원</th><th>합격</th><th>기숙사</th></tr>${Object.values(s.w.S).filter(x => x.ty === d.ty).sort((a, b) => b.fm - a.fm).map(x => { const A = schDpNew(x).map(z => (x.ad || {})[z.id]).filter(Boolean), f = i => A.reduce((a, e) => a + (e[i] || 0), 0); return `<tr><td><b>${U.esc(x.n)}</b></td><td>${schPuN(x)}</td><td>${REGION_BY[x.rg].n}${coDistAB(d.rg, x.rg) <= 1 ? ' · 가까움' : ''}</td><td>${Math.round(x.fm)}</td><td>${x.sz}명</td><td>${A.length ? `${f(3)}명` : '-'}</td><td>${A.length ? `${f(4)}명` : '-'}</td><td>${schDmN(x)}</td></tr>`; }).join('')}</table>`;
  if (d.st === 1) {
    const HL = schHlL(s, { rg: d.rg }).sort((a, b) => schHlWon(s, a) - schHlWon(s, b)), mx = Math.floor(SO.sz[d.t] / SO.mn), FT = [...new Set(D.flatMap(x => x.k))].filter(k => k !== 'study');
    h += soRow('열 학과', SCH_TY[d.ty].d.map(x => soB(d.D.includes(x.id), `dp:${x.id}`, `${x.n}${d.D.includes(x.id) ? ` ${sc.ds[x.id]}명` : ''}`, !d.D.includes(x.id) && D.length >= mx ? 'disabled' : ''))) + soRow('특색 과목', [soB(!d.ft, 'ft:', '없음')].concat(FT.map(k => soB(d.ft === k, `ft:${k}`, srSkN(k)))))
      + (K.includes('ah') ? soRow('아트홀', [soB(d.ah === 'own', 'ah:own', `짓는다 ${spWon(SCH_RM.ah.c)}`)].concat(HL.slice(0, 5).map(id => soB(d.ah === id, `ah:${id}`, `${vnN(id)} 대관 · 해마다 ${spWon(schHlWon(s, id))}`)))) : '')
      + `<table class="hsa-t tt-t"><tr><th>교실</th><th>쓰는 학과</th><th>값</th><th>1학년에 맞게</th><th>세 학년에 맞게</th><th>지을 수</th></tr><tr><td><b>${SCH_RM.cr.n}</b></td><td>모든 학과</td><td>-</td><td>${schPl(sc).n}실</td><td>${schPl(sc).n * 3}실</td><td>${schPl(sc).n}실</td></tr>${K.filter(k => k !== 'ah').map(k => { const n = Math.max(1, d.R[k] || 1); return `<tr><td><b>${SCH_RM[k].n}</b></td><td>${U.esc(D.filter(x => schDpRm(x).includes(k)).length === D.length && D.length > 1 ? '모든 학과' : D.filter(x => schDpRm(x).includes(k)).map(x => x.n).join(' · '))}</td><td>${spWon(SCH_RM[k].c)}</td><td>${N1[k]}실</td><td>${N3[k]}실</td><td class="sp-st"><button type="button" class="btn sm" data-so="rm-:${k}"${n < 2 ? ' disabled' : ''}>−</button> <b>${n}실</b> <button type="button" class="btn sm" data-so="rm+:${k}"${n >= N3[k] ? ' disabled' : ''}>+</button></td></tr>`; }).join('')}</table>`;
  }
  if (d.st === 2) h += soGoRow(d.go) + (d.C.length ? soPrTab(s, sc, d.C, d.pr) : '<div class="empty">지금 맡을 수 있는 사람이 없다. 개교 앞까지 다시 찾는다.</div>');
  if (d.st === 3) h += soRow('첫해 운영 자금', SO.opm.map((m, i) => soB(d.m === i, `m:${i}`, spWon(Math.round(C.e.ex * m / 1000) * 1000)))) + soRow('처음 법인 돈', SO.fd[d.t].map((w, i) => soB(d.f === i, `f:${i}`, spWon(w))))
    + `<table class="hsa-t tt-t"><tr><th>한 해 예상</th><th>학생</th><th>선생님</th><th>수입</th><th>지출</th><th>법인 전입</th><th>수지</th></tr>${[[`1학년만 · 첫 입시 어림대로`, soEst(s, sc, 1, ap[1])], ['1학년만 · 모집 인원이 모두 차면', C.e], ['세 학년 · 첫 입시 어림대로', soEst(s, sc, 3, ap[1])], ['세 학년 · 모집 인원이 모두 차면', soEst(s, sc, 3)]].map(([n, e]) => { const tr = Math.round(C.fd * SCH_MO.r * SO.tr[1]); return `<tr><td><b>${n}</b></td><td>${e.n}명</td><td>${e.tn}명</td><td>${spWon(e.inc)}</td><td>${spWon(e.ex)}</td><td>${spWon(tr)}</td><td>${spSg(e.net + tr, 1)}</td></tr>`; }).join('')}</table>`;
  return h;
}
function soNewSet(s, d, k, v) {
  if (k === 'st') d.st = +v; if (k === 'rg') { d.rg = v; d.ah = ''; } if (k === 'ty' && v !== d.ty) { const o = soNames(d); d.ty = v; d.D = SCH_TY[v].d.slice(0, 1).map(x => x.id); d.R = {}; d.ft = ''; d.ah = ''; if (o) d.n = d.auto = soName(s, v); } if (k === 't') { d.t = +v; while (d.D.length * SO.mn > SO.sz[d.t]) d.D.pop(); }
  if (k === 'dp') { d.D = d.D.includes(v) ? d.D.length > 1 ? d.D.filter(x => x !== v) : d.D : d.D.concat(v); const L = soDpL(d); if (d.ft && !L.some(x => x.k.includes(d.ft))) d.ft = ''; const K = soKinds(L); for (const x in d.R) if (!K.includes(x)) delete d.R[x]; }
  if (k === 'ft') d.ft = v; if (k === 'ah') d.ah = v; if (k === 'rm+') d.R[v] = (d.R[v] || 1) + 1; if (k === 'rm-') d.R[v] = Math.max(1, (d.R[v] || 1) - 1); if (k === 'pr') d.pr = v; if (k === 'go') d.go = v; if (k === 'm') d.m = +v; if (k === 'f') d.f = +v; soAh(s, d);
}
function soNames(d) { return d.n === d.auto || !soNm(d.n); }
function soAh(s, d) { if (!soKinds(soDpL(d)).includes('ah')) { d.ah = ''; return; } if (d.ah === 'own') return; const L = schHlL(s, { rg: d.rg }); if (!L.includes(d.ah)) d.ah = L.length ? L.sort((a, b) => schHlWon(s, a) - schHlWon(s, b))[0] : 'own'; }
E({
  id: 'so_new', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: '학교 세우기', ledA: () => '학교 세우기', cond: s => !soWhy(s),
  init(s, d) { if (soWhy(s)) { d.skip = true; return; } const n = soName(s, 'mus'); Object.assign(d, { st: 0, n, auto: n, rg: CO_LOC[s.region] ? s.region : 'metro', ty: 'mus', t: 1, D: ['pm'], R: {}, ft: '', ah: '', m: 1, f: 1, go: 'fm', pr: null }); soAh(s, d); d.C = soPrIds(s, Object.assign(soDraft(s, d), { id: `u${(s.w.scN || 0) + 1}` }), schYr(s), 'n'); d.pr = d.C[0] || null; },
  text: () => '', html: (s, d) => soNewHTML(s, d), form: () => [], submitT: () => '학교를 세운다', cancel: () => '학교 세우기를 미뤘다.', sim: () => ({}),
  submit(s, d) {
    const w = soWhy(s), n = soNm(d.n); if (w) return { err: w }; if (!n) return { err: '학교 이름을 적어 주세요' }; if (Object.values(s.w.S).some(x => x.n === n)) return { err: '같은 이름의 학교가 있어요' }; if (soNmOff(s).has(n)) return { err: '얼마 전에 문을 닫은 학교의 이름이에요' }; d.n = n; const c = soCost(s, d).all * 1e4; if (c > s.money) return { err: `내 돈이 모자라요 (${fmtWon(c)} · 지금 ${fmtWon(s.money)})` };
    addMoney(s, -c, '학교 설립'); const L0 = d.C.map(id => soPrOk(s, id, schYr(s))).filter(Boolean).map(x => [x, 0]), w0 = L0.find(e => e[0].id === d.pr), V0 = w0 ? npGap(s, L0, w0) : null, { sc } = soMake(s, d); if (V0 && sc.pr && sc.pr[0] === d.pr && npSch(s, sc, L0, w0, null, 0, V0)) { sc.pr[2] = Math.round(sc.fm * 10) / 10; delete sc.go; schGo(s, sc); } /* v439: 첫 교장 임명에도. 깎인 명성에서 임기를 시작한다 */ milestone(s, `${age(s)}세에 ${josa(sc.n, '을를')} 세우고 이사장이 되었다.`); if (!has(me(s), 'biz')) learnMe(s, 'biz', null, true);
    return { log: `${REGION_BY[sc.rg].n}에 ${josa(sc.n, '을를')} 세웠다. ${sc.pr ? `첫 교장은 ${srNm(s.w.P[sc.pr[0]])}. ` : ''}${sc.op - 1}년 11월에 첫 입시를 하고 ${sc.op}년 3월에 문을 연다.` };
  },
});
// 교장을 정한다
E({
  id: 'so_pick', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => `${s.w.S[d.sc].n} 교장 임명`, cond: (s, d) => !!s.w.S[d.sc] && schOwMe(s, s.w.S[d.sc]) && !s.w.S[d.sc].pr && !soAway(s),
  init(s, d) { const sc = s.w.S[d.sc]; d.C = soPrIds(s, sc, schYr(s), 'p'); if (!d.C.length) { d.skip = true; return; } d.v = d.C[0]; d.go = sc.owG || 'fm'; },
  text: () => '', html: (s, d) => soGoRow(d.go) + soPrTab(s, s.w.S[d.sc], d.C, d.v), form: () => [], submitT: () => '임명한다', sim: () => ({}),
  submit(s, d) { const sc = s.w.S[d.sc], y = schYr(s), r = soPrOk(s, d.v, y); if (!r) return { err: '그사이 다른 자리로 갔어요' }; sc.owG = d.go; const L = d.C.map(id => soPrOk(s, id, y)).filter(Boolean).map(x => [x, 0]), w = L.find(e => e[0] === r); if (w) npSch(s, sc, L, w, null, 0); /* v439: 교장 임명에도 (nepo.js) */ soPrSit(s, sc, r, y); return { log: `${josa(srNm(r), '을를')} ${sc.n} 교장으로 임명했다. 맡긴 방향은 '${GO_N[d.go]}'.` }; },
});
// 교감 · 학과장을 직접 정한다 (3월)
function soUpHTML(s, d) { const sc = s.w.S[d.sc], y = calY(s); return tcSameB(d) + d.X.map((x, i) => `<div class="sec-h">${x.k === 'vp' ? '교감' : `${U.esc(SCH_D[x.k].d.n)} 학과장`}</div><table class="hsa-t tt-t tt-te"><tr><th>이름</th><th>나이</th><th>교과</th><th>교직</th><th>교육</th><th>전공</th><th>평가</th><th></th></tr>${x.L.map(id => { const r = tcLive(s, sc, id), ot = d.X.some((z, j) => j !== i && z.v === id); return r ? `<tr class="${x.v === id ? 'on' : ot ? 'off' : ''}"${ot ? '' : ` data-so="up:${i}:${U.esc(id)}"`}><td><b>${U.esc(srNm(r))}</b>${tcKnT(s, id)}${tcWasT(d, x.k, id)}</td><td>${y - r.by}</td><td>${U.esc(tcTM(r))}</td><td>${tcYrs(s, r)}년</td><td>${Math.floor(r.sk.edu ? r.sk.edu[0] : 0)}</td><td>${Math.floor(tcV(r, r.sck))}</td><td>${r.te && r.te[4] != null ? r.te[4] : '-'}</td><td>${x.r === id ? '<span class="cbp-tg">교장 추천</span>' : ''}</td></tr>` : ''; }).join('')}</table>`).join(''); }
E({
  id: 'so_up', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => `${s.w.S[d.sc].n} 승진`, cond: (s, d) => !!s.w.S[d.sc] && soUpMe(s, s.w.S[d.sc]) && schYr(s) === d.y,
  init(s, d) { const sc = s.w.S[d.sc], td = schTdP(s, sc), u = new Set(); if (!d.K.includes('vp') && !tcLive(s, sc, sc.vp)) d.K.unshift('vp'); /* 교감이 막 교장이 됐다 */ d.X = d.K.filter(k => k === 'vp' ? !tcLive(s, sc, sc.vp) : schDpOn(sc, k)).map(k => { const L = tcRecCa(s, sc, k, sc.vp, d.K), v = r => tcScore(s, r) + schTdPt(s, td, r, 0, 0), b = k !== 'vp' && sc.dh && sc.dh[k] && !u.has(sc.dh[k][0]) ? sc.dh[k][0] : (L.filter(r => !u.has(r.id)).sort((p, q) => v(q) - v(p))[0] || {}).id; if (b) u.add(b); return { k, L: L.map(r => r.id), r: b, v: b }; }).filter(x => x.L.length); if (!d.X.length) d.skip = true; },
  text: () => '', html: (s, d) => soUpHTML(s, d), form: () => [], submitT: () => '이대로 정한다', sim: () => ({}),
  submit(s, d) { const sc = s.w.S[d.sc], R = [], D0 = tcDhCut(sc, d.X); if (sc.vp && !tcLive(s, sc, sc.vp)) delete sc.vp; /* v511: 세상을 떠난 교감 (tcadm.js tc_pr_rec과 같게) */ for (const x of tcPkd(d.X)) { const r = x.k === 'vp' ? tcVpFill(s, sc, x.r, x.v) : sc.dh[x.k] && sc.dh[x.k][0] === x.v ? tcLive(s, sc, x.v) : tcDhFill(s, sc, x.k, x.r, x.v); if (r) R.push([x, r.id]); } const o = tcPkR(s, sc, R).map(([x, r]) => `${x.k === 'vp' ? '교감' : `${SCH_D[x.k].d.n} 학과장`} ${srNm(r)}`); ttHeadsSc(s, sc, D0); ttMoved(s); return { log: o.length ? `${sc.n} — ${o.join(' · ')}.` : '' }; },
});
// 2월 결재
function soFebBd(d) { const b = Object.assign({}, d.ask); for (const k in d.cut) if (d.cut[k] && b[k] > 0) b[k]--; return b; }
function soFebHTML(s, d) {
  const sc = s.w.S[d.sc], y = calY(s), T = [['bd', '예산안']].concat(d.X.length ? [['te', `교사 채용 ${d.X.length}`]] : [], d.G ? [['pr', '교장 임기']] : []), pr = tcPrN(s, sc);
  let h = `<div class="cbp-who"><span>${U.esc(pr)}</span><span>경영 성향 <b>${U.esc(WCO_TD[schTdP(s, sc)] || '-')}</b></span><span>사이 <b>${schRlN(schRl(s, sc))}</b></span><span>학교 돈 <b>${spWon(sc.mo[0])}</b></span><span>법인 돈 <b>${spWon(sc.mo[1])}</b></span></div><div class="ap-row pf-tabs">${T.map(([k, n]) => soB(d.tb === k, `tb:${k}`, n)).join('')}</div>`;
  if (d.tb === 'bd') { const b = soFebBd(d), p0 = schPj(s, sc, d.q, { bd: d.ask, qy: y - 1 }), p1 = schPj(s, sc, d.q, { bd: b, qy: y - 1 }); h += `<table class="hsa-t tt-t"><tr><th>항목</th><th>지금까지</th><th>교장의 예산안</th><th>정한 예산</th><th></th></tr>${schBdK(sc).map(k => `<tr><td><b>${SCH_BD[k].n}</b></td><td>${schBdLv(k, d.was[k] != null ? d.was[k] : 2)}</td><td>${schBdLv(k, d.ask[k])}${schBdW(k, d.ask[k], sc, p0.n, p0.nd)}</td><td><b>${schBdLv(k, b[k])}</b></td><td><span class="tt-sg">${soB(!d.cut[k], `cut:${k}:0`, '승인')}${soB(!!d.cut[k], `cut:${k}:1`, '한 단계 깎기', d.ask[k] > 0 ? '' : 'disabled')}</span></td></tr>`).join('')}</table>` + spK([['학생', `${p1.n}명`], ['예상 수입', spWon(p1.inc + p1.tr)], ['예상 지출', spWon(p1.ex)], ['예상 수지', spSgT(p1.net)]], ' four'); }
  if (d.tb === 'te') h += d.X.map((x, i) => { const N = d.X.filter(z => z.k === x.k); return `<div class="sec-h">${U.esc(srSkN(x.k))} 선생님${N.length > 1 ? ` ${N.indexOf(x) + 1}번째 자리` : ''}</div><table class="hsa-t tt-t tt-te"><tr><th>이름</th><th>나이</th><th>가르치는 실력</th><th>업계</th><th>교직</th><th>평가</th><th>월급</th><th>지금</th><th></th></tr>${x.L.map(([id, w]) => { const r = s.w.P[id]; if (!r) return ''; const ot = d.X.some((z, j) => j !== i && z.v === id), e = tcEyeR(s, r, x.k), f = r.sct && s.w.S[r.sct], hb = tcHbL(s, r, x.k), ind = tcInd(s, r, tcCG(r, x.k)); return `<tr class="${x.v === id ? 'on' : ot ? 'off' : ''}"${ot ? '' : ` data-so="hi:${i}:${U.esc(id)}"`}><td><b>${U.esc(srNm(r))}</b>${tcKnT(s, id)}</td><td>${y - r.by}</td><td>${e[0] === e[1] ? e[0] : `${e[0]}~${e[1]}`}</td><td>${ind ? `${Math.round(ind)}년` : '-'}</td><td>${tcYrs(s, r) ? `${tcYrs(s, r)}년` : '-'}</td><td>${r.te && r.te[4] != null ? r.te[4] : '-'}</td><td>${fmtWon(TCJ.pay[0] + (hb - 1) * TCJ.pay[1])}</td><td>${U.esc(f ? `${f.n} ${tcEndC(s, r) ? '기간제 ' : ''}선생님` : tcKnJb(s, id))}</td><td>${w === 'v' ? '이사장이 권유' : TC_HKN[w]}${x.r === id ? ' <span class="cbp-tg">교장 추천</span>' : ''}</td></tr>`; }).join('')}<tr class="${x.v ? '' : 'on'}" data-so="hi:${i}:"><td colspan="9">교장에게 맡긴다</td></tr></table>`; }).join('');
  if (d.tb === 'pr') { const c = d.G.dec ? `<div class="m-text">${U.esc(josa(pr, '은는'))} 이번 임기까지만 하겠다고 했다.</div>` : d.end ? `<div class="m-text">한 학교의 교장은 여덟 해까지 맡는다. 새 교장은 3월에 정한다.</div>` : soRow('임기', [soB(d.re === 1, 're:1', `${TC.tm}년 더 맡긴다`), soB(d.re === 0, 're:0', '새 교장을 찾는다')]) + (d.re ? soGoRow(d.go) : ''); h += `<div class="cbp-who"><span>운영 방향 <b>${GO_N[d.G.d]}</b></span><span>달성도 <b>${goPct(d.o.x)}</b> · ${SCH_GOW(d.o.x)}</span>${d.G.x ? `<span>큰 사고 <b class="b">−${Math.round(d.G.x * 100)}%</b></span>` : ''}</div>${c}${schGoTab(d.G, d.o)}<div class="sec-h">해마다</div>${schGoHis(d.G)}`; }
  return h;
}
function spSgT(v) { return `${v > 0 ? '+' : ''}${spWon(v)}`; }
E({
  id: 'so_feb', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => `${s.w.S[d.sc].n} ${d.y}학년도 결재`, cond: (s, d) => !!s.w.S[d.sc] && schOwMe(s, s.w.S[d.sc]) && !!s.w.S[d.sc].pr && !soAway(s) && calY(s) === d.y && calM(s) < 3,
  init(s, d) {
    const sc = s.w.S[d.sc], g = sc.go, n = d.y - sc.pr[1]; d.tb = 'bd'; d.cut = {}; d.X = calM(s) === 1 && d.X || []; d.q = schMoStu(s, d.y - 1)[sc.id] || [0, 0, 0, 0]; if (g && g.re != null && n >= TC.tm) { d.G = JSON.parse(JSON.stringify(g)); d.o = schGoV(s, sc, g); d.re = g.re; d.end = n >= TC.tm * 2 ? 1 : 0; d.go = sc.owG || g.d; }

  },
  text: () => '', html: (s, d) => soFebHTML(s, d), form: () => [], submitT: () => '결재한다', sim: () => ({}),
  submit(s, d) {
    const sc = s.w.S[d.sc], o = [], b = soFebBd(d), C = schBdK(sc).filter(k => b[k] !== d.ask[k]); sc.bd = Object.assign({}, sc.bd, b); schRlUp(s, sc, C.length ? SCH_RL.n : SCH_RL.y); SCH_LM.delete(s.w); o.push(C.length ? `예산안에서 ${C.map(k => SCH_BD[k].n).join(' · ')} 예산을 한 단계 깎았다.` : '교장이 올린 예산안을 승인했다.');
    if (d.G && sc.go && !d.G.dec && !d.end) { sc.go.re = d.re; if (d.re) { sc.owG = sc.go.nd = d.go; } o.push(d.re ? `${tcPrN(s, sc)}에게 ${TC.tm}년을 더 맡겼다. 다음 임기의 방향은 '${GO_N[d.go]}'.` : `${tcPrN(s, sc)}의 임기는 이달로 끝난다. 새 교장은 3월에 정한다.`); }
    const Q = []; if (tcHr(s)) npcSeeded(`${s.w.id}:sohd:${sc.id}:${d.y}`, () => { for (const x of d.X) { if (!x.v || !(tcVac(s, sc, d.y)[x.k] > 0)) continue; const B = x.k === 'study' ? tcSgB(s, sc) : null, L = x.L.filter(e => { const r = s.w.P[e[0]]; return r && (!tcGone(s, r.id, sc) || e[1] === 'v' && tcRotOn(s, r.id)) && (!r.sct || tcEndC(s, r) || tcMvCt(s, r, e[2])); }).map(e => s.w.P[e[0]]).map(r => [r, tcHSc(s, r, x.k) + (B ? B(tcCG(r, x.k)) : 0), x.k]); if (!L.some(e => e[0].id === x.v)) continue; const w = tcRec(s, sc, L, { h: 1, rec: L.some(e => e[0].id === x.r) ? x.r : null, ow: x.v })[0][0]; tcHqPut(s, sc, x.k, w.id, (x.L.find(e => e[0] === w.id) || [])[2]); Q.push([x.k, w.id]); } });
    for (const x of d.X) { const e = x.v ? null : x.L.find(e => e[1] === 'k' && !tcTaken(s, e[0])); if (e && s.people[e[0]]) { (sc.owI = sc.owI || {})[x.k] = e[0]; s.people[e[0]].knY = -d.y; s.people[e[0]].knS = sc.id; if (soIvN(s, sc)) sc.owN[1]--; /* 두 번 세지 않게 */ } } /* v439: 교장에게 맡긴 자리 — 이미 받아들인 사람은 교장이 정할 때 그대로 든다 (tckn.js tcKnIn) */
    if (Q.length) o.push(`${Q.map(e => `${srSkN(e[0])} ${srNm(s.w.P[e[1]])}`).join(' · ')} 선생님을 뽑았다. 3월에 부임한다.`); tcPickOn(s, 'so_feb', d.sc); return { log: `${sc.n} — ${o.join(' ')}` };
  },
});
// ── v439: 8월 — 다음 학년도 입학 요강의 학과 (기획-v439.md) ──
// 사용자 (2026-12-25): "학과 여는 건 그냥 매년 입학 요강 만들 때 한 번 띄워줘. 입학하는 사람한테도 영향을 줘야 돼서 그게 맞는 거 같음" — 9월 1일 요강 (schpl.js schPolY) → 중3의 지원서 → 11월 입시가 모두 같은 학과를 본다
//   d.X { 학과: 0 그대로 · -1 닫기 · 20 · 30 여는 인원 }. 여러 학과를 열면 교실은 앞에서 지은 것까지 있는 것으로 차례로 센다. → { w 모두 더한 값, R { 학과: soDpNew } }
function soAdmV(s, sc, X) { const c = Object.assign({}, sc, { rm: sc.rm.slice(), od: sc.od.slice() }), R = {}; let w = 0; for (const x of SCH_TY[sc.ty].d) { if (!(X[x.id] > 0)) continue; const o = R[x.id] = soDpNew(s, c, x.id); w += o.w; for (const k of o.B) c.rm.push([k, 1]); if (o.hl) c.hl = o.hl; c.od.push(x.id); } return { w, R }; }
function soAdmL(sc) { return SCH_TY[sc.ty].d.filter(d => !schDpOn(sc, d.id)); } // 열 수 있는 학과
function soAdmHTML(s, d) {
  const sc = s.w.S[d.sc], X = d.X, V = soAdmV(s, sc, X), L = soDpRows(s, sc), O = soAdmL(sc), now = schDpNew(sc), on = now.filter(x => X[x.id] !== -1).length + O.filter(x => X[x.id] > 0).length, n1 = now.reduce((a, x) => a + (X[x.id] === -1 ? 0 : schSeats(sc, x)), 0) + O.reduce((a, x) => a + (X[x.id] || 0), 0), left = sc.mo[1] - V.w;
  return spK([['모집 인원', `${n1}명`, n1 === sc.sz ? '' : `지금 ${sc.sz}명`], ['지을 교실', V.w ? spWon(V.w) : '-'], ['법인 돈', spWon(sc.mo[1]), V.w ? `짓고 나면 ${spWon(left)}` : '']], left < 0 ? ' so-no' : '')
    + `<div class="sec-h">지금 있는 학과</div><table class="hsa-t"><tr><th>학과</th><th>학생</th><th>모집</th><th>지난 입시</th><th></th></tr>${L.map(x => `<tr><td><b>${U.esc(x.d.n)}</b>${x.cl ? ' <span class="cbp-tg">닫는 중</span>' : ''}</td><td>${x.n[0] + x.n[1] + x.n[2]}명</td><td>${x.cl ? '-' : `${x.st}명`}</td><td>${x.a ? `${x.a[3]}명 지원 · ${x.a[4]}명 합격` : '-'}</td><td>${x.cl ? '' : `<span class="tt-sg">${soB(X[x.d.id] !== -1, `ad:${x.d.id}:0`, '계속 뽑는다')}${soB(X[x.d.id] === -1, `ad:${x.d.id}:-1`, '닫는다', X[x.d.id] !== -1 && on < 2 ? 'disabled' : '')}</span>`}</td></tr>`).join('')}</table>`
    + (O.length ? `<div class="sec-h">새로 열 수 있는 학과</div><table class="hsa-t"><tr><th>학과</th><th>지을 교실</th><th>값</th><th></th></tr>${O.map(x => { const z = X[x.id] || 0, A = z ? V : soAdmV(s, sc, Object.assign({}, X, { [x.id]: 20 })), o = A.R[x.id], no = !z && A.w > sc.mo[1]; return `<tr><td><b>${U.esc(x.n)}</b></td><td>${o.B.length ? o.B.map(k => SCH_RM[k].n).join(' · ') : '모두 있음'}${o.hl ? ` · ${U.esc(vnN(o.hl))} 대관` : ''}</td><td>${o.w ? spWon(o.w) : '-'}</td><td><span class="tt-sg">${soB(!z, `ad:${x.id}:0`, '열지 않는다')}${[20, 30].map(n => soB(z === n, `ad:${x.id}:${n}`, `${n}명`, no ? 'disabled title="법인 돈이 모자란다"' : '')).join('')}</span></td></tr>`; }).join('')}</table>` : '');
}
E({
  id: 'so_adm', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => `${s.w.S[d.sc].n} ${d.y + 1}학년도 입학 요강`, cond: (s, d) => !!s.w.S[d.sc] && schOwMe(s, s.w.S[d.sc]) && !s.w.S[d.sc].cls && !soAway(s) && calY(s) === d.y && calM(s) === SO.mo, // 9월 1일에 요강이 정해진다
  init(s, d) { const sc = s.w.S[d.sc]; d.X = {}; if (!soAdmL(sc).length && schDpNew(sc).length < 2) d.skip = true; }, // 열 것도 닫을 것도 없는 학교
  text: () => '', html: (s, d) => soAdmHTML(s, d), form: () => [], submitT: () => '이대로 정한다', sim: () => ({}),
  submit(s, d) {
    const sc = s.w.S[d.sc], X = d.X, D = SCH_TY[sc.ty].d; if (soAdmV(s, sc, X).w > sc.mo[1]) return { err: '법인 돈이 모자라요' }; if (!D.some(x => X[x.id] > 0 || schDpTk(sc, x.id) && schDpOn(sc, x.id) && X[x.id] !== -1)) return { err: '학과가 하나는 있어야 해요' };
    const o = []; for (const x of D) if (X[x.id] > 0) o.push(soRun(s, sc, { op: 'open', k: x.id, n: X[x.id] })); for (const x of D) if (X[x.id] === -1) o.push(soRun(s, sc, { op: 'close', k: x.id })); /* 여는 것부터 (하나는 남아 있게) */ const L = o.filter(Boolean); return { log: L.length ? L.join(' ') : '' };
  },
});
// 큰 사고 뒤 (schev.js schEvTick)
E({
  id: 'so_big', cat: '학교', tag: 'career', title: (s, d) => `${s.w.S[d.sc].n}의 큰 사고`, cond: (s, d) => !!s.w.S[d.sc] && schOwMe(s, s.w.S[d.sc]) && !!s.w.S[d.sc].pr && s.w.S[d.sc].pr[0] === d.p && !soAway(s),
  text: (s, d) => `${d.tx}\n\n${josa(tcPrN(s, s.w.S[d.sc]), '을를')} 어떻게 할까?`,
  ch: (s, d) => [{ t: '교장을 계속 맡긴다', f: s => { const sc = s.w.S[d.sc]; schRlUp(s, sc, 6); return `${tcPrN(s, sc)}에게 수습을 맡겼다.`; } }, { t: '책임을 물어 해임한다', h: '위로금은 없다', f: s => { const sc = s.w.S[d.sc], n = tcPrN(s, sc); evFm(sc, 1); schTsUp(s, sc, -3); soOut(s, sc, 1); return `${josa(n, '을를')} 해임했다. 새 교장을 찾는다.`; } }],
});
// 돈 · 학과 · 건물 · 교장 교체: 탭 위에서 한 번 묻는다 (ui.js askConfirm)
const SO_OK = {
  put: { n: () => '법인에 돈 넣기', x: (s, sc, d) => `${sc.n} 법인에 ${josa(spWon(d.w), '을를')} 넣는다. 넣은 돈은 다시 꺼내지 못한다.`, ok: (s, sc, d) => s.money >= d.w * 1e4, f: (s, sc, d) => { addMoney(s, -d.w * 1e4, '학교법인'); sc.mo[1] += d.w; if (sc.go) sc.go.m += d.w; return `${sc.n} 법인에 ${josa(spWon(d.w), '을를')} 넣었다.`; } },
  give: { n: () => '학교에 돈 보내기', x: (s, sc, d) => `법인 돈 ${josa(spWon(d.w), '을를')} 학교로 보낸다. 학교에 넣은 돈은 법인으로 되돌리지 못한다.`, ok: (s, sc, d) => sc.mo[1] >= d.w, f: (s, sc, d) => { const w = evPut(sc, d.w), b = sc.br && sc.mo[0] + sc.mo[1] >= sc.mo[2] * SCH_MO.ok && sc.mo[0] > 0; if (b) { delete sc.br; delete sc.brY; } return `법인 돈 ${josa(spWon(w), '을를')} ${sc.n}에 보냈다.${b ? ' 재정이 나아졌다.' : ''}`; } },
  open: { n: (s, sc, d) => `${SCH_D[d.k].d.n} 열기`, ok: (s, sc, d) => !soDpWhy(s, sc, d.k), f: (s, sc, d) => { const o = soDpOpen(s, sc, d.k, d.n); return `${sc.n}에 ${josa(o.d.n, '을를')} 열어 ${d.n}명을 뽑는다고 내년 요강에 올렸다.${o.B.length ? ` 지은 교실: ${o.B.map(k => SCH_RM[k].n).join(' · ')} (${spWon(o.w)}).` : ''}${o.hl ? ` ${josa(vnN(o.hl), '을를')} 빌려 쓴다.` : ''}`; } }, // v439: 8월 요강 창 (so_adm)에서만
  close: { n: (s, sc, d) => `${SCH_D[d.k].d.n} 닫기`, ok: (s, sc, d) => schDpNew(sc).length > 1 && schDpTk(sc, d.k), f: (s, sc, d) => { soDpClose(s, sc, d.k); schTsUp(s, sc, -4); return `${sc.n} ${josa(SCH_D[d.k].d.n, '은는')} 내년부터 신입생을 뽑지 않는다.`; } },
  dorm: { n: (s, sc, d) => d.k === 'up' ? '기숙사 고치기' : sc.dm ? '기숙사 늘리기' : '기숙사 짓기', x: (s, sc, d) => { const [z, l] = sc.dm || [0, 1]; return `${d.k === 'up' ? `기숙사를 ${josa(SCH_RML[l + 1], '으로')} 고친다.` : `기숙사를 ${DM.z[z + 1]}실로 ${z ? '늘린다' : '짓는다'}.`}\n\n법인 돈 ${spWon(sc.mo[1])} 가운데 ${spWon(schDmWon(sc, d.k))}`; }, ok: (s, sc, d) => { const w = schDmWon(sc, d.k); return w > 0 && sc.mo[1] >= w && !sc.cls; }, f: (s, sc, d) => { const w = schDmWon(sc, d.k); schDmDo(sc, d.k, w); if (sc.go) sc.go.m -= w; SCH_LM.delete(s.w); return `${sc.n} 기숙사 — ${schDmN(sc)}.`; } },
  out: { n: () => '교장 교체', x: (s, sc) => `${tcPrN(s, sc)}의 임기는 ${schGoY0(sc) + TC.tm}년 2월까지다. 지금 바꾸면 남은 임기의 월급 ${josa(spWon(soOutW(s, sc)), '을를')} 준다.`, ok: (s, sc) => !!sc.pr && sc.mo[0] + sc.mo[1] >= soOutW(s, sc), f: (s, sc) => { const n = tcPrN(s, sc), w = soOut(s, sc); schTsUp(s, sc, -3); return `${josa(n, '이가')} 임기를 마치지 못하고 물러났다. (${spWon(w)})`; } },
};
function soDo(s, sc, d) { const x = soRun(s, sc, d); if (x) addLog(s, x, 'career'); return x; }
function soRun(s, sc, d) { const o = SO_OK[d.op]; if (!schOwMe(s, sc) || s.ended || !o.ok(s, sc, d)) return ''; return ledWrap(s, { k: 'me', n: me(s).name, kd: '나', j: 'schown', ic: '👤' }, o.n(s, sc, d), () => o.f(s, sc, d)); }
function soDpWhy(s, sc, k) { const o = soDpNew(s, sc, k); return sc.cls ? '문을 닫는 학교다' : sc.oc && sc.oc[k] ? '닫는 중이다' : sc.mo[1] < o.w ? '법인 돈이 모자란다' : ''; }

// ════════ 직업 창의 '학교' 탭 ════════
function soHTML(s) {
  const L = soMine(s), u = soU(), sc = L.find(x => x.id === u.id) || L[0]; if (!sc) return '<div class="empty">운영하는 학교가 없다.</div>'; const F = { ov: soOv, mo: soMo, pr: soPr, bd: soBd, te: soTe, dp: soDp, pa: soPa }, t = u.tab === 'pa' && !SCH_PA.sch[sc.ty] ? 'ov' : u.tab;
  return `<div class="ap-row">${L.length > 1 ? L.map(x => soB(x === sc, `sc:${x.id}`, x.n)).join('') : ''}${L.length < SO.max && !s.ended ? `<button type="button" class="btn sm" data-sonew="1"${soWhy(s) ? ` disabled title="${U.esc(soWhy(s))}"` : ''}>+ 새 학교 세우기</button>` : ''}</div><div class="ap-row pf-tabs">${SO_TAB.filter(([k]) => k !== 'pa' || SCH_PA.sch[sc.ty]).map(([k, n]) => soB(t === k, `tab:${k}`, n)).join('')}</div>${F[t](s, sc, u)}`;
}
function soDpRows(s, sc) {
  const N = {}; schEach(s, r => { const h = r.hs, g = schYr(s) - h[2] + 1; if (h[0] === sc.id && g > 0 && g < 4 && r.st !== 2) { const o = N[h[1]] = N[h[1]] || [0, 0, 0]; o[g - 1]++; } });
  return schDpL(sc).map(d => ({ d, n: N[d.id] || [0, 0, 0], st: schSeats(sc, d), a: (sc.ad || {})[d.id], cl: !!sc.cls || !!(sc.oc && sc.oc[d.id]) }));
}
function soOv(s, sc) {
  const X = soDpRows(s, sc), y = schYr(s), n = X.reduce((a, x) => a + x.n[0] + x.n[1] + x.n[2], 0), g = schGo(s, sc), v = g && schGoV(s, sc, g), b = (sc.bk || []).slice(-1)[0], tn = tcAT(s, sc).length;
  return spK([['명성', String(Math.round(sc.fm * 10) / 10), SR_TIER[schTier(sc)]], ['학생', `${n}명`, sc.cls ? '신입생을 뽑지 않음' : sc.op > y ? `${sc.op}년 3월 개교` : schGrN(sc, y) < 3 ? `${schGrN(sc, y)}학년까지` : ''], ['선생님', `${tn}명`], ['학교 돈', spWon(sc.mo[0]), SCH_MOW[schMoW(sc)]], ['법인 돈', spWon(sc.mo[1])]])
    + `<div class="sp-g"><table class="sp-i">${(sc.cls ? [['문 닫는 때', `${sc.cls[0]}년 2월`]] : sc.br ? [['재정', `바닥난 지 ${sc.brY || 0}년 (${SNW.br}년이 지나면 신입생을 뽑지 못한다)`]] : []).concat([['교장', sc.pr ? `${spNm(s, sc, sc.pr[0])} · ${sc.pr[1]}년부터 · 사이 ${schRlN(schRl(s, sc))}` : '비어 있음'], ['맡긴 방향', g ? `${GO_N[g.d]} · 달성도 ${goPct(v.x)}` : '-'], ['교감', spNm(s, sc, sc.vp) || '-'], ['교육 방침', TT_EP[ttEp(sc)]], ['교사 만족도', `${schTs(s, sc)} · ${schStW(schTs(s, sc))}`], ['학생 만족도', schGrN(sc, y) ? `${Math.round(schStu(s, sc))} · ${schStuW(schStu(s, sc))}` : '-'], ['지난해 수지', b ? spSg(schBkNet(b), 1) : '-'], ['시설', schFcT(sc)], ['기숙사', schDmN(sc)], ['누적 졸업생', `${sc.gn || 0}명`]]).map(([a, z]) => `<tr><th>${a}</th><td>${z}</td></tr>`).join('')}</table>`
    + `<table class="hsa-t"><tr><th>학과</th><th>1학년</th><th>2학년</th><th>3학년</th><th>모집</th><th>지난 입시</th></tr>${X.map(x => `<tr><td><b>${U.esc(x.d.n)}</b>${x.cl ? ' <span class="cbp-tg">닫는 중</span>' : ''}</td>${x.n.map(z => `<td>${z ? `${z}명` : '-'}</td>`).join('')}<td>${x.cl ? '-' : `${x.st}명`}</td><td>${x.a ? `${x.a[3]}명 지원 · ${x.a[4]}명 합격` : '-'}</td></tr>`).join('')}</table></div>${snBar(s, sc)}`;
}
function soMo(s, sc) {
  const W = [10000, 50000, 100000, 500000, 1000000], L = (sc.bk || []).slice(-10).reverse(), my = Math.floor(s.money / 1e4);
  return spK([['내 돈', fmtWon(s.money)], ['법인 돈', spWon(sc.mo[1]), `한 해 수익 ${spWon(Math.round(sc.mo[1] * SCH_MO.r))}`], ['학교 돈', spWon(sc.mo[0]), SCH_MOW[schMoW(sc)]], ['한 해 지출', spWon(sc.mo[2])]], ' four') + soRow('내 돈 → 법인', W.map(w => soBtn(`ok:put:${w}`, spWon(w), my < w ? '내 돈이 모자란다' : ''))) + soRow('법인 → 학교', W.map(w => soBtn(`ok:give:${w}`, spWon(w), sc.mo[1] < w ? '법인 돈이 모자란다' : ''))) + soRow('운용 수익 가운데 학교로', SO.tr.map(r => soB(sc.owR === r, `tr:${r}`, r === 1 ? '모두' : `${r * 100}%`)))
    + (L.length ? `<table class="hsa-t tt-t"><tr><th>학년도</th><th>학비 · 지원금</th><th>법인 전입</th><th>지출</th><th>수지</th><th>학교 돈</th><th>법인 돈</th></tr>${L.map(e => `<tr><td>${e[0] - 1}년</td><td>${spWon(e[1] + e[2] + (e[15] || 0) + (e[16] || 0))}</td><td>${spWon(e[3])}</td><td>${spWon(e[4] + e[5] + e[6] + e[7] + e[8] + (e[14] || 0))}</td><td>${spSg(schBkNet(e), 1)}</td><td>${spWon(e[11])}</td><td>${spWon(e[12])}</td></tr>`).join('')}</table>` : '<div class="empty">첫 장부는 문을 연 다음 해 2월에 나온다.</div>');
}
function soPr(s, sc) {
  const r = sc.pr && tcLive(s, sc, sc.pr[0]), g = r && schGo(s, sc), H = (sc.prH || []).slice().reverse(), h = H.length ? `<div class="sec-h">지난 교장</div><table class="hsa-t"><tr><th>이름</th><th>기간</th></tr>${H.map(e => `<tr><td><b>${U.esc(e[0])}</b></td><td>${e[1]}~${e[2]}년</td></tr>`).join('')}</table>` : ''; if (!r) return `<div class="tt-bar"><span>교장 자리가 비어 있다</span>${soBtn('pick', '교장 정하기')}</div>${h}`; const o = schGoV(s, sc, g), q = k => r.sk && r.sk[k] ? Math.floor(r.sk[k][0]) : '-';
  return spK([['교장', srNm(r), `${calY(s) - r.by}세`], ['경영 성향', WCO_TD[wcoTdOf(s, r)]], ['임기', `${schGoY0(sc) + TC.tm}년 2월까지`, sc.pr[3] ? '두 번째 임기' : ''], ['달성도', goPct(o.x), SCH_GOW(o.x)], ['사이', String(Math.round(schRl(s, sc))), schRlN(schRl(s, sc))]]) + `<div class="cbp-who"><span>교육 <b>${q('edu')}</b></span><span>사업 <b>${q('biz')}</b></span><span>교직 <b>${tcYrs(s, r)}년</b></span><span>교장 경력 <b>${tcPrYrs(r)}년</b></span></div>` + soRow('맡길 방향', GO_K.map(k => soB(g.d === k, `dir:${k}`, GO_N[k]))) + `<div class="sp-g r"><div>${schGoTab(g, o)}</div><div>${schGoHis(g)}</div></div><div class="tt-bar">${soBtn('ok:out:0', '교장 교체', sc.mo[0] + sc.mo[1] < soOutW(s, sc) ? '위로금을 줄 돈이 모자란다' : '')}</div>${h}`;
}
function soBd(s, sc) {
  const q = spQ(s, sc), a = schPj(s, sc, q), b = schBd(sc), fee = schFee(sc), R = [['학비', fee ? a.fee : 0], ['나라 지원금', a.gv], [fee ? '기숙사비' : '기숙사 지원금', a.dm], ['법인 전입금', a.tr]].filter(e => e[1]), X = [['월급', a.pay], ['장학금', a.sj], ['시설 유지', a.up], ['운영비', a.op], ['그 밖의 예산', a.et]];
  return `<div class="sp-g"><table class="hsa-t"><tr><th>항목</th><th>올해</th></tr>${schBdK(sc).map(k => `<tr><td><b>${SCH_BD[k].n}</b></td><td>${schBdLv(k, b[k])}${schBdW(k, b[k], sc, a.n, a.nd)}</td></tr>`).join('')}</table><table class="hsa-t"><tr><th></th><th>올해 예상</th></tr>${R.map(e => `<tr><td>${e[0]}</td><td>${spWon(e[1])}</td></tr>`).join('')}<tr class="on"><td><b>수입</b></td><td><b>${spWon(a.inc + a.tr)}</b></td></tr>${X.map(e => `<tr><td>${e[0]}</td><td>${spWon(e[1])}</td></tr>`).join('')}<tr class="on"><td><b>지출</b></td><td><b>${spWon(a.ex)}</b></td></tr><tr class="on"><td><b>수지</b></td><td>${spSg(a.net, 1)}</td></tr></table></div>`;
}
function soTe(s, sc, u) {
  const K = schTKs(sc), T = tcAT(s, sc).sort((a, b) => ((b[1].te || [])[4] || 0) - ((a[1].te || [])[4] || 0)), vp = tcLive(s, sc, sc.vp), iv = sc.owI || {}, k = K.includes(u.k) ? u.k : K[0], kn = u.iw === 'kn', L = kn ? [] : soInvL(s, sc, k), ivn = Object.keys(iv).length + soIvN(s, sc), full = ivn >= SO.iv && !iv[k], row = ([id, r], up) => `<tr><td>${spNm(s, sc, id)}</td><td>${U.esc(tcTM(r))}</td><td>${tcYrs(s, r)}년</td><td>${tcHbR(s, r)}</td><td>${r.te && r.te[4] != null ? r.te[4] : '-'}</td><td>${U.esc((up ? [up] : [r.tp || sc.gt && sc.gt[0] === id ? '기간제' : '', spDhN(sc, id), spHrN(s, sc, id) ? `${spHrN(s, sc, id)} 담임` : '']).concat(tcRetT(s, r)).filter(Boolean).join(' · ') || '-')}</td></tr>`;
  return soRow('채용과 승진', [soB(!sc.owA, 'own:0', '교장에게 맡긴다'), soB(!!sc.owA, 'own:1', '직접 정한다')]) + `<div class="cbp-who"><span>교원 수당 <b>${schAlN(sc)}</b></span><span>교사 만족도 <b>${schTs(s, sc)}</b> · ${schStW(schTs(s, sc))}</span><span>교무실 자리 <b>${schTCnt(sc)} / ${schOfCap(sc)}</b></span></div>${tcHnLine(s, sc)}<div class="sp-g ${kn ? 'h' : 'r'}"><div class="sp-l"><table class="hsa-t"><tr><th>이름</th><th>교과</th><th>교직</th><th>호봉</th><th>평가</th><th>맡은 일</th></tr>${vp ? row([sc.vp, vp], '교감') : ''}${T.map(e => row(e)).join('')}</table>${T.length ? '' : '<div class="empty">아직 선생님이 없다.</div>'}</div>`
    + `<div><div class="sec-h">채용 권유 <span class="n">${ivn} / ${SO.iv}</span></div><div class="tt-bar"><span class="tt-sg">${soB(!kn, 'iw:te', '다른 학교 선생님')}${soB(kn, 'iw:kn', '아는 사람')}</span></div><div class="tt-bar"><span class="tt-sg">${K.map(x => soB(x === k, `ivk:${x}`, srSkN(x))).join('')}</span></div><div class="sp-l">${kn ? tcKnTab(s, sc, k) : `<table class="hsa-t"><tr><th>이름</th><th>학교</th><th>가르치는 실력</th><th>받아들일 가능성</th><th></th></tr>${L.map(([r, , f]) => { const e = tcEyeR(s, r, k), p = Math.round(soInvP(s, sc, r) * 100), on = iv[k] === r.id; return `<tr class="${on ? 'on' : ''}"><td><b>${U.esc(srNm(r))}</b>${tcKnT(s, r.id)}</td><td>${U.esc(f.n)}</td><td>${e[0] === e[1] ? e[0] : `${e[0]}~${e[1]}`}</td><td>${p}%</td><td>${soBtn(`iv:${k}:${r.id}`, on ? '거두기' : '권유', sc.cls ? '문을 닫는 학교다' : !on && full ? `한 해에 ${SO.iv}명까지` : '')}</td></tr>`; }).join('')}</table>`}</div></div></div>`;
}
function soDp(s, sc) {
  const X = soDpRows(s, sc), O = soAdmL(sc), w1 = sc.cls ? 0 : schDmWon(sc, 'add'), w2 = sc.cls ? 0 : schDmWon(sc, 'up');
  return `<table class="hsa-t"><tr><th>학과</th><th>학생</th><th>모집</th><th>교실</th></tr>${X.map(x => `<tr><td><b>${U.esc(x.d.n)}</b>${x.cl ? ' <span class="cbp-tg">닫는 중</span>' : ''}</td><td>${x.n[0] + x.n[1] + x.n[2]}명</td><td>${x.cl ? '-' : `${x.st}명`}</td><td>${soKinds([x.d]).map(k => SCH_RM[k].n).join(' · ')}</td></tr>`).join('')}${O.map(d => { const o = soDpNew(s, sc, d.id); return `<tr><td>${U.esc(d.n)} <span class="cbp-tg">열지 않음</span></td><td>-</td><td>-</td><td>${o.B.length ? `지을 교실 ${o.B.map(k => SCH_RM[k].n).join(' · ')} ${spWon(o.w)}` : '모두 있음'}${o.hl ? ` · ${U.esc(vnN(o.hl))} 대관` : ''}</td></tr>`; }).join('')}</table>`
    + `<div class="sec-h">기숙사 <span class="n">${schDmN(sc)}</span></div><div class="tt-bar">${w1 ? soBtn('ok:dorm:add', `${DM.z[(sc.dm ? sc.dm[0] : 0) + 1]}실로 ${sc.dm ? '늘리기' : '짓기'} ${spWon(w1)}`, sc.mo[1] < w1 ? '법인 돈이 모자란다' : '') : ''}${sc.dm && w2 ? soBtn('ok:dorm:up', `${josa(SCH_RML[sc.dm[1] + 1], '으로')} 고치기 ${spWon(w2)}`, sc.mo[1] < w2 ? '법인 돈이 모자란다' : '') : ''}<span>법인 돈 <b>${spWon(sc.mo[1])}</b></span></div><div class="sec-h">교실 <span class="n">${sc.rm.length}</span></div>${schRmChips(s, sc)}`;
}
function soPa(s, sc) {
  const L = (sc.pa || []).map(k => [k, schPaCoN(s, k)]).filter(e => e[1]), C = soCoL(s, sc).filter(x => !sc.cls || x.k === sc.owCo);
  return (C.length ? soRow('내 회사 몫', C.map(x => soB(sc.owCo === x.k, `co:${x.k}`, coFName(x.t, x.f)))) : '') + (L.length ? `<table class="hsa-t"><tr><th>제휴 회사 <span class="n">${L.length} / ${schPaLim(sc)}</span></th><th>기간</th><th></th></tr>${L.map(([k, n]) => `<tr><td><b>${U.esc(n)}</b></td><td>${sc.pm && sc.pm[k] ? `${sc.pm[k][0]}~${sc.pm[k][1]}년` : '-'}</td><td>${sc.owCo === k ? '<span class="cbp-tg">내 회사 몫</span>' : ''}</td></tr>`).join('')}</table>` : `<div class="empty">제휴 회사가 없다 (자리 ${schPaLim(sc)}곳).</div>`);
}

// ── 누르기 ──
function soSet(s, a, card) { // card: 뜬 창 안에서 눌렀다
  const [k, v, w] = [a.split(':')[0], a.split(':')[1], a.split(':').slice(2).join(':')], ev = card ? s.pending : null, d = ev && ev.d, L = soMine(s), u = soU(), sc = L.find(x => x.id === u.id) || L[0];
  if (ev && ev.id === 'so_new') { soNewSet(s, d, k, a.slice(k.length + 1)); return 'card'; }
  if (ev && ev.id === 'so_hand') { if (k === 'pr') d.v = a.slice(3); return 'card'; } if (ev && ev.id === 'so_pick') { if (k === 'pr') d.v = a.slice(3); if (k === 'go') d.go = v; return 'card'; }
  if (ev && ev.id === 'so_adm') { if (k === 'ad') d.X[v] = +w; return 'card'; } if (ev && ev.id === 'so_up') { if (k === 'up') d.X[+v].v = w; return 'card'; }
  if (ev && ev.id === 'so_feb') { if (k === 'tb') d.tb = v; if (k === 'cut') d.cut[v] = +w; if (k === 're') d.re = +v; if (k === 'go') d.go = v; if (k === 'hi') d.X[+v].v = w || null; return 'card'; }
  if (!sc || ev) return ''; const F = (id, o) => { if (!s.pending) fireEvent(s, id, o); return 'ev'; }; // 내려 둔 창이 있으면 그 창부터
  if (k === 'tab') { u.tab = v; return 'pan'; } if (k === 'sc') { u.id = v; return 'pan'; } if (k === 'ivk') { u.k = v; return 'pan'; } if (k === 'iw') { u.iw = v; return 'pan'; }
  if (s.ended) return ''; if (s.army || s.hiatus) { toast(s.army ? '군 복무 중이에요' : '자숙 중이에요'); return ''; } if (k === 'tr') { sc.owR = +v; return 'sav'; } if (k === 'own') { if (+v) sc.owA = 1; else delete sc.owA; return 'sav'; } if (k === 'dir') { sc.owG = v; const g = schGo(s, sc); if (g) g.d = v; return 'sav'; } if (k === 'co') { soCoSet(s, sc, a.slice(3)); return 'sav'; }
  if (k === 'iv') { const o = sc.owI = sc.owI || {}; if (sc.cls) return ''; if (o[v] === w) delete o[v]; else { for (const q in o) if (o[q] === w) delete o[q]; /* 한 사람은 한 과목에만 */ if (o[v] || Object.keys(o).length + soIvN(s, sc) < SO.iv) o[v] = w; } if (!Object.keys(o).length) delete sc.owI; return 'sav'; }
  if (k === 'pick') return F('so_pick', { sc: sc.id }); if (k === 'hand') return F('so_hand', { sc: sc.id }); if (k === 'ok') { const o = { sc: sc.id, op: v }; if (v === 'put' || v === 'give') o.w = +w; else o.k = w; askConfirm(SO_OK[v].x(s, sc, o), () => { const x = soDo(s, sc, o); toast(x || '지금은 할 수 없어요'); save(s); renderPanel(); }); return ''; } return '';
}
document.addEventListener('click', e => {
  const n = e.target && e.target.closest ? e.target.closest('[data-sonew]') : null; if (n && S) { if (!S.pending) fireEvent(S, 'so_new', {}); UI.minimized = false; save(S); showEvent(); return; }
  const t = e.target && e.target.closest ? e.target.closest('[data-so]') : null; if (!t || !S || t.disabled) return; const r = soSet(S, t.dataset.so, !!t.closest('#mcard')); if (!r) return;
  if (r === 'card') { const el = $('#mcard .m-html'); if (el) { const y = el.scrollTop, m = EVENTS[S.pending.id]; el.innerHTML = m.html(S, S.pending.d); deIc(el); el.scrollTop = y; } return; }
  if (r === 'ev') { closePanel(); UI.minimized = false; save(S); showEvent(); return; } if (r === 'sav') save(S); renderPanel();
});
document.addEventListener('input', e => { const t = e.target; if (t && t.dataset && t.dataset.son != null && S && S.pending && S.pending.id === 'so_new') S.pending.d.n = t.value; });

// 백과사전 (직업 → 이사장 — ui.js dxBox)
const SO_SD = () => [
  ['학교를 세우는 조건', `${SO.age}세부터, 업계 활동과 교직을 더해 ${SO.exp / 12}년을 일했고 돈이 있으면 세울 수 있다. 겹쳐서 일한 기간은 한 번만 센다. 교사 · 교감 · 교장으로 일하는 동안은 세우지 못한다. 한 사람이 ${SO.max}곳까지 운영한다.`],
  ['이사장의 일', '보수가 없다. 교사 · 교감 · 교장을 뺀 다른 직업과 함께 할 수 있고, 직업 수 한도에도 들지 않는다. 교장을 임명하고, 2월에 예산안과 연임을, 8월에 다음 학년도 입학 요강의 학과를 정한다. 기숙사도 이사장이 짓는다. 군 복무나 자숙으로 자리를 비운 동안은 교장이 올린 대로 한다.'],
  ['내 회사 몫', '학교와 같은 분야의 회사를 운영하면 제휴 자리 하나를 더 두고 그 회사와 이어 갈 수 있다.'],
  ['이사장 자리 넘기기', '교장을 지낸 사람, 업계에서 물러난 사람, 경영인에게 넘길 수 있다. 가족과 아는 사람에게는 넘기지 못한다. 학교에 넣은 돈은 돌려받지 못한다.'],
  ['세운 학교에서 일하기', `이사장인 동안은 교사도 교장도 될 수 없다. 운영하는 학교를 모두 넘기거나 닫으면 다시 지원할 수 있다. 교장은 다른 학교에서 임기를 마친 적이 있거나 교감이어야 부른다. 임기를 마친 지 ${TC.fy}년이 지나면 부르지 않지만, 이사장으로 지낸 햇수는 빼고 센다. 자기가 세운 학교는 조금 더 잘 부른다.`],
  ['자리를 잇는 일', '자녀로 이어 갈 때 자녀가 어른이면 이사장 자리도 잇는다. 아직 어리면 다른 사람이 맡아 두고, 19살이 되면 이을지 정한다. 학교에서 일하던 자녀는 하던 일로 시작하고, 그 일을 그만두고 이사장 자리를 이을지 정한다.'],
];
// ════════ 직업 ════════
CAREERS.schown = {
  n: '이사장', ic: '🏛️', auto: true,
  desc: '학교를 세우고 학교법인을 이끈다. 교장을 임명하고 예산과 채용을 결재하며, 해마다 입학 요강의 학과를 정하고 기숙사를 짓는다. 보수가 없고 다른 직업과 함께 할 수 있다 (교사만 빼고).',
  status(s) { const L = soMine(s); return L.length ? L.map(sc => `${sc.n} · 명성 ${Math.round(sc.fm)}`).join(' / ') : ''; }, short(s) { const L = soMine(s); return L.length ? `${L[0].n}${L.length > 1 ? ` 외 ${L.length - 1}곳` : ''} 이사장` : '이사장'; }, seg(s) { return CAREERS.schown.short(s); },
  title(s, t) { return t && t.months >= 240 ? '학교를 일으킨 이사장' : t && t.months ? '학교를 세운 이사장' : null; }, mainSk: () => 'biz',
  info(s, t) { const L = soMine(s), sc = L[0]; return L.length > 1 ? L.map(x => [x.n, `${SR_TIER[schTier(x)]} · ${SCH_TY[x.ty].n} · 명성 ${Math.round(x.fm)} · 학교 돈 ${spWon(x.mo[0])} · 법인 돈 ${spWon(x.mo[1])}`]) : sc ? [['학교', `${sc.n} (${SR_TIER[schTier(sc)]} · ${SCH_TY[sc.ty].n})`], ['세운 해', `${sc.y0}년`], ['교장', sc.pr ? tcPrN(s, sc) : '비어 있음'], ['학교 돈', spWon(sc.mo[0])], ['법인 돈', spWon(sc.mo[1])]] : []; },
  monthly(s, t) { t.months++; const p = me(s); if (has(p, 'biz')) practice(s, p, 'biz', 0.4, 1); },
};
function soNowG(s) { return soMine(s).map(sc => { const n = Object.values(schStudents(s, sc)).reduce((a, L) => a + L.length, 0); return { k: '학교', big: sc.n, sub: sc.cls ? `${sc.cls[0]}년 2월에 문을 닫음` : sc.op > schYr(s) ? `${sc.op}년 3월 개교` : `학생 ${n}명 · 명성 ${Math.round(sc.fm)}` }; }); }
