'use strict';
// ───── v397: 활동 방침 (기획-v397.md) — 배우 소속사 · MCN · CP사는 반기마다, 영상 · 애니 제작사는 해마다 ─────
// 사용자 (2026-12-22): "배우는 그대로 (드라마 · 영화 · OTT · 쉬며 연기 공부) / 애니 제작사는 반기 말고 매년 장르 따로 (유행 따라 / 독창적 시도 / 특정 하나 고정) 투자하는 시간 따로 제작비 따로 결정" · MCN · CP사는 이즈 안대로
// 가수의 계획표 (cbplan.js)와 달리 준비 기간이 없어 정한 반기 (해)에 바로 걸린다: 1월 · 7월에 본부 (없으면 회사)마다 한 번, 제작사는 1월에 한 번. 회의한 달부터 추천안이 걸려 있고, 창에서 바꾸면 그때부터 바뀐다
//   정하는 사람: 본부장 (없으면 대표). 추천: 업계는 마케팅 팀장, 내 회사 영상 · 애니는 기획 PD 팀장 (셈은 가수와 같다 — CBP.rec · CBP.fix). 뽑기는 모두 npcSeeded 안에서 (게임 난수의 차례를 밀지 않는다)
// 기록 plc (배우 · 작가 n · 업계 크리에이터 r · 내 회사 크리에이터 x.co · 소속 플레이어의 직업 t · 회사 c · 내 회사 본부 t.f[f].pvd[본부]):
//   { ag 회사 이름, h 정한 달 (달력 달), v { 항목: 값 }, rc 추천안, p 저번 방침, who 정한 사람, tr 회사와의 사이 (−30~30), kp 들어준 요청 { 항목: 값 }, ask 요청한 반기, nt 알릴 달, fn 고정 장르로 만든 편 수 [장르, 수] }
//   크리에이터의 한 해 셈 (market.js mktBYear)은 달마다 쌓은 r.pac [느는 구독자 배수의 합, 달 수, 합방 방침인 달 수]로 — 소속이 없던 달은 1배
const PV_K = {
  act: { n: '배우', who: '배우', F: [['m', '활동', [['dr', '드라마'], ['fi', '영화'], ['ot', 'OTT'], ['st', '쉬며 연기 공부']]]], d: { m: 'dr' } },
  cr: { n: '크리에이터', who: '크리에이터', F: [['m', '방침', [['gr', '빠른 영상 업로드'], ['ad', '광고 영업'], ['gd', '굿즈와 팬 행사'], ['co', '합방 기획']]]], d: { m: 'gr' } },
  wr: { n: '작가', who: '작가', F: [['tm', '연재 시기', [['go', '바로 연재'], ['re', '쉬며 준비']]], ['g', '장르', [['td', '유행 따라'], ['sm', '해 온 장르'], ['nw', '새 시도']]], ['p', '연재처', [['up', '큰 플랫폼 도전'], ['ft', '맞는 크기']]], ['ip', '완결작 판권', [['v', '영상화 판권 영업'], ['t', '웹툰화'], ['f', '해외 번역']]]], d: { tm: 'go', g: 'td', p: 'ft', ip: 'f' } },
  pd: { n: '제작', F: [['g', '장르', [['td', '유행 따라'], ['nw', '독창적 시도'], ['fx', '하나 고정']]], ['tm', '투자하는 시간', [['s', '짧게'], ['n', '보통'], ['l', '길게']]], ['b', '제작비', [['lo', '아끼기'], ['n', '보통'], ['hi', '크게']]]], d: { g: 'td', tm: 'n', b: 'n' }, yr: 1 },
  mc: { n: '영입', F: [['r', '영입 방향', [['yg', '떠오르는 신인 여럿'], ['bg', '이미 큰 크리에이터 한둘']]]], d: { r: 'yg' } },
};
// 방침이 바꾸는 값 (모두 첫 어림 — 14-11에서 맞춤)
const PV = {
  act: { on: 1.6, off: 0.8, st: 0.2, gr: 1, of: 0.4, pr: 1.35 }, // 배역에 뽑힐 무게: 방침과 같은 종류 · 다른 종류 · 공부 · 공부하는 달의 연습량 / 플레이어: 공부 중 작품이 오는 배수 · 연습 배수
  cr: { gr: { gr: 1.12, ad: 0.94, gd: 0.97, co: 0.97 }, ad: { gr: 0.95, ad: 1.25, gd: 0.9, co: 0.9 }, gd: { gr: 0.95, ad: 0.95, gd: 1.3, co: 0.8 }, co: { gr: 0.95, ad: 0.9, gd: 0.95, co: 1.2 } }, // 느는 구독자 · 광고 · 굿즈와 행사 · 합방
  mc: { yg: [1.4, -0.8], bg: [0.6, 0.8], n: [1, -2] }, // 영입 후보의 무게 (앞 + 뒤 × 구독자 1만 0 ~ 30만 1) · 내 회사 후보 수
  wr: { go: [0.48, 0.95, 1], re: [0.32, 1.05, 3], td: 0.45, sm: 0.6, nw: 0.15, p: [0.04, 0.03], up: 0.2, ip: [1.4, 0.8] }, // [달마다 새 연재 가능성, 첫 독자, 플레이어의 새 작품 창까지 달] · 유행 장르 · 전작 장르 · 새 시도의 유행 · 플랫폼 자리와 첫 독자 · 플레이어의 한 단계 위 · 영상화 원작의 무게
  rt: { t: [0.006, WB_IP.웹툰.base], f: [0.008, WB_IP['해외 번역'].base] }, // 웹툰화 · 해외 번역 판권: 달마다 계약할 가능성 · 판권료 (독자 20만일 때 — webnovel.js WB_IP)
  pd: { td: 1.25, nw: 0.75, tm: { s: -1, n: 0, l: 1 }, lv: { lo: [1.3, 1.1, 0.8, 0.6], hi: [0.7, 0.9, 1.2, 1.4] }, fn: [0.5, 1.5], sd: 10, co: { td: 0.8, nw: 0, fx: 1 } }, // 유행 장르를 고르는 배수 · 시간 (달 = 점수) · 맡는 규모의 무게 · 고정 장르의 노하우 (한 편마다 · 끝) · 독창적 시도의 운 폭 (보통 7) · 내 회사 첫 후보가 유행 장르일 가능성
};
const PV_ME = ['actor', 'youtube', 'webtoon', 'webnovel'];
function pvOpts(kd, f) { return (PV_K[kd].F.find(x => x[0] === f) || [])[2] || []; }
function pvN(kd, f, v) { const o = pvOpts(kd, f).find(x => x[0] === v); return o ? o[1] : ''; }
function pvV(H, f) { const v = H && H.plc && H.plc.v; return v ? v[f] : undefined; }
function pvM(H, w) { const m = pvV(H, 'm'); return (m && PV.cr[w] && PV.cr[w][m]) || 1; } // 크리에이터의 방침이 w에 주는 배수 (방침이 없으면 1)
function pvKd(k) { const sl = k && wcoSlot(k); return sl ? { actor: 'act', cp: 'wr', mcn: 'cr', prod: 'pd', ani: 'pd' }[sl.kd] || null : null; }
function pvDue(kd, M) { return M % (PV_K[kd].yr ? 12 : 6) === 0; }
function pvHn(kd, M) { return PV_K[kd].yr ? `${Math.floor(M / 12)}년` : cpHn(cpHf(M)); }

// ── ① 방침을 갖는 것들을 같은 모양으로 ──
//   X { kd, key 열쇠, n 이름, sub 본명 · 작은 이름, H 기록, o 원본, k 업계 회사 열쇠, f 내 회사 분야, ag 회사 이름, fans 인기 · 구독자 · 독자, mon 활동한 달 }
function pvNX(s, n, k) { const kd = n.f === 'actor' ? 'act' : 'wr', d = n.wd && n.wd[n.wd.length - 1]; return { kd, key: n.id, n: n.n, H: n, o: n, k, ag: n.ag, M: ldCal(s), fans: kd === 'act' ? n.pop || 0 : n.ws ? n.ws.rd : d ? d[2] : 0, mon: s.t - (n.d0 != null ? n.d0 : npcSeeded(s.w.id + ':d0:' + n.id, () => npcD0(s, n))) }; }
function pvRX(s, r, k) { const x = s.people[r.id]; return { kd: 'cr', key: r.id, n: x && x.yt && x.yt.ch || r.yc[2] || r.n, sub: r.n, H: r, o: r, k, ag: AG[r.yc[4]].n, M: ldCal(s), fans: mktBSubs(s, r.id) || 0, mon: Math.max(0, (calY(s) - r.yc[3]) * 12 + calM(s)) }; }
function pvGX(s, t, x) { const r = wOn(s) && s.w.P[x.id]; return { kd: 'cr', key: x.id, n: mcnCrName(x), sub: x.name, H: x.co, o: x, k: '', f: 'mcn', ag: 'me', M: ldCal(s), fans: x.yt.subs || 0, mon: r && r.yc ? Math.max(0, (calY(s) - r.yc[3]) * 12 + calM(s)) : s.t - (x.co.since || s.t) }; }
// 소속 플레이어: 다니는 업계 회사가 있을 때만
function pvMeAg(s, j) { const t = trackOn(s, j) ? s.tracks[j] : null; return !t || t.st !== 'active' ? '' : j === 'actor' ? (t.via === 'agency' ? t.agN || '' : '') : j === 'youtube' ? (t.mcn ? t.mcn.n : '') : t.cp ? t.cpN || '' : ''; }
function pvMeX(s, j) {
  const ag = pvMeAg(s, j), k = ag && wcoOn(s) ? wcoKeyC(s, ag) : null, kd = pvKd(k); if (!k || wcoMine(s, k) || kd !== (j === 'actor' ? 'act' : j === 'youtube' ? 'cr' : 'wr')) return null; const t = s.tracks[j];
  return { kd, key: 'me:' + j, j, n: j === 'youtube' ? t.ch || me(s).name : me(s).name, H: t, o: t, k, ag, M: ldCal(s), fans: j === 'actor' ? jpop(s, 'actor') : j === 'youtube' ? t.subs || 0 : t.w ? t.w.readers : t.best ? t.best.peak : 0, mon: t.months || 0 };
}
function pvCoX(s, k, kd) { return { kd, key: kd, n: wcoSlot(k).n, H: s.w.C[k], o: s.w.C[k], k, ag: wcoSlot(k).n, M: ldCal(s) }; }
function pvDvX(s, t, f, d, kd) { const F = t.f[f], D = F.pvd = F.pvd || {}, H = D[d] = D[d] || {}; return { kd, key: kd + ':' + d, n: d ? dvBy(t, f, d).n : coFName(t, f), H, o: H, k: '', f, dv: d, ag: 'me', M: ldCal(s) }; }
// 회사의 명단
function pvList(s, k) {
  const kd = pvKd(k), sl = wcoSlot(k); if (!kd || kd === 'pd') return [];
  if (kd === 'cr') return ((wcoIdxC(s).cr || {})[sl.o.id] || []).map(id => s.w.P[id]).filter(r => r && r.yc && AG[r.yc[4]] && !(x => x && (x.co || x.coT || x.yt && x.yt.mcn === 'me'))(s.people[r.id])).map(r => pvRX(s, r, k));
  const F = kd === 'act' ? ['actor'] : MKS.F; return (wcoIdxC(s).n[sl.n] || []).filter(n => F.includes(n.f) && n.ag === sl.n).map(n => pvNX(s, n, k));
}
function pvAll(s, X) { if (X.f) return coCrs(s).map(x => pvGX(s, coT(s), x)); const L = pvList(s, X.k); for (const j of PV_ME) { const Y = pvMeX(s, j); if (Y && Y.k === X.k && !L.some(z => z.key === Y.key)) L.push(Y); } return L; }
// 촬영 중인 업계 배우 { 업계 기록 번호: 작품 }
function pvFilm(s) { const O = {}; for (const v of (s.w && s.w.mk && s.w.mk.V) || []) if (!v.o && v.sh > s.t) for (const c of v.c) if (c[2]) O[c[2]] = v; return O; }
function pvActR(s, n) { const r = n.pi && s.w.P[n.pi[0]]; return r && r.sk && r.sk.acting ? r : null; }
// 업계 배우의 연기 [지금, 한계]. 처음 세계의 배우는 특기 기록이 없어 업계 기록의 실력 (n.sk — 점수 · 출연료가 읽는 값)이 연기다. 한계는 처음 공부할 때 정해진다 (n.ap)
function pvActSk(s, n) { const r = pvActR(s, n); return r ? r.sk.acting : [n.sk || 35, n.ap != null ? n.ap : Math.min(100, (n.sk || 35) + 15)]; }

// ── ② 형편에 맞는 정도 (난수를 쓰지 않는다): { 항목: { 값: 무게 } }. 없는 값은 고를 수 없다 ──
function pvLastWd(X) { const o = X.o; if (X.j) { const L = (o.list || []).filter(x => x.end === 'done'), a = L[L.length - 1], b = L.length > 1 ? L[L.length - 2] : null; return { n: L.length, a: a && [a.peak, a.g], b: b && [b.peak, b.g], big: L.some(x => x.peak >= WB_IP_MIN) }; } const L = o.wd || [], a = L[L.length - 1], b = L[L.length - 2]; return { n: L.length, a: a && [a[2], a[5]], b: b && [b[2], b[5]], big: L.some(e => e[2] >= WB_IP_MIN) }; }
function pvFit(s, X, C) {
  C = C || (X.kd === 'cr' ? { n: X.f ? coCrs(s).length : pvAll(s, X).length } : {}); const c = X.k ? s.w.C[X.k] : null, td = c && c.td || '', lack = c ? c.m < 0 || c.st < 0 : X.f ? coM(coT(s), X.f) < 0 : false, last = X.H.plc && X.H.plc.v;
  if (X.kd === 'act') {
    const K = X.j ? [lv(me(s), 'acting'), 100] : pvActSk(s, X.o), a = K[0], room = X.j ? 20 : K[1] - K[0], idle = X.j ? !X.o.proj : mktVCnt(X.o, calY(s)) + (calM(s) < 6 && X.o.fw && X.o.fw.length && X.o.fw[X.o.fw.length - 1][0] === calY(s) - 1 ? 1 : 0) === 0, pop = X.fans;
    //   그 종류에서 받아 온 성적 (n.fw 출연작 여섯 편 — 업계 평균 65점보다 좋았으면 더) + 영화는 이름값 · 연기가 있어야
    const G = { dr: [], fi: [], ot: [] }; if (!X.j) for (const e of X.o.fw || []) if (e[4] >= 0) (G[e[1] === 'film' ? 'fi' : e[1] === 'drama' ? 'dr' : 'ot']).push(e[4]); const g = z => G[z].length ? U.clamp((G[z].reduce((p, q) => p + q, 0) / G[z].length - 63) / 6, -0.6, 1.6) : 0;
    const W = { dr: 1.6 + g('dr'), fi: (pop >= 55 && a >= 50 ? 2.2 : pop < 30 ? 0.9 : 1.4) + g('fi'), ot: 1.6 + g('ot') };
    W.st = room < 1 ? 0 : room < 8 ? 0.05 : last && last.m === 'st' ? 0.02 : idle && a < 45 ? 3 : td === 'ql' || td === 'lg' || td === 'tr' ? 0.8 : 0.4; // 두 반기 이어서 쉬지는 않는다. 더 자랄 데가 없으면 고를 수 없다
    return { m: W };
  }
  if (X.kd === 'cr') {
    const n = X.fans, mates = C.n || 1;
    return { m: { gr: C.gq != null && C.gq <= 0 ? 0 : n < 5e4 ? 3 : 1.2, /* v405: 회사가 정할 때는 편집자 수만큼만 (edteam.js edGq — 직접 고를 때는 제한 없음) */ ad: lack ? 3 : n >= 2e4 ? 1.8 : 0.4, gd: n >= 5e4 ? 2.6 : 0.2, co: mates < 2 ? 0 : n >= 3e4 && n < 2e5 ? (mates > 3 ? 2.8 : 2.2) : 0.6 } };
  }
  if (X.kd === 'wr') {
    const D = pvLastWd(X), flop = !!(D.a && D.b && D.a[0] < D.b[0] * 0.6), up = C.rk != null && C.rk < 0.4, nov = X.j ? X.j === 'webnovel' : X.o.f === 'webnovel', ip = { v: D.big ? 2.5 : 1, f: D.big ? 1.6 : 1.2 }; if (nov) ip.t = 1.6;
    return { tm: { go: flop || td === 'ql' ? 1 : 2.5, re: flop ? 3 : td === 'ql' ? 2.6 : 1 }, g: { td: td === 'td' ? 3 : 2, sm: D.a && D.a[1] ? (flop ? 0.8 : D.a[0] >= WB_IP_MIN ? 3 : 2) : 0, nw: flop ? 3 : td === 'tr' ? 2 : 0.8 }, p: { up: up ? 3 : td === 'ag' ? 1.6 : 0.8, ft: up ? 1 : 2.5 }, ip };
  }
  if (X.kd === 'pd') {
    const cash = c ? c.m : coM(coT(s), X.f), B = X.k ? (wcoSlot(X.k).kd === 'ani' ? A_KIND.tv : V_KIND.drama).bud : (X.f === 'anime' ? A_KIND.tv : V_KIND.drama).bud, rich = cash > B[2] * 4 && !lack, busy = C.busy || 0, cap = C.cap || 2;
    return { g: { td: td === 'td' ? 3 : td === 'ql' ? 0.8 : 2, nw: td === 'ql' || td === 'tr' ? 2.6 : 1, fx: td === 'lg' || td === 'sf' ? 2.4 : 1.2 }, tm: { s: lack || busy > cap ? 2.6 : 0.8, n: 2, l: td === 'ql' ? 3 : busy === 0 && !lack ? 1.4 : 0.7 }, b: { lo: lack || td === 'lo' ? 3 : 0.8, n: 2, hi: rich ? (td === 'ag' || c && c.st > 0 ? 3 : 2.2) : 0.3 } };
  }
  return { r: { yg: td === 'lo' || td === 'tr' || lack ? 3 : 1.8, bg: lack ? 0.5 : td === 'st' || td === 'ag' ? 3 : (c ? wcoSlot(X.k).t : coTier(coT(s), 'mcn')) >= 2 ? 2.2 : 1.2 } };
}
function pvBest(W) { return Object.keys(W).filter(v => W[v] > 0).sort((a, b) => W[b] - W[a])[0]; }
// 한 사람의 추천 (난수): 실무자가 알맞은 안을 낸다 (실력만큼 — 없으면 저번 그대로, 처음이면 기본값) → 본부장이 사업 실력만큼 고친다
function pvRec(s, X, w, C) {
  const F = pvFit(s, X, C), v = {}, q = w.mk ? cpQ(w.mk[1], w.mk[2]) : -1;
  for (const [f] of PV_K[X.kd].F) {
    const W = F[f], b = pvBest(W), L = Object.keys(W).filter(o => W[o] > 0), pv0 = (X.H.plc && X.H.plc.v || PV_K[X.kd].d)[f]; let o = q >= 0 && U.chance(CBP.rec[q]) ? b : q < 0 && W[pv0] >= 0.25 ? pv0 : U.wpick(L, z => W[z]); if (o !== b && w.hd && U.chance(CBP.fix[0] + CBP.fix[1] * U.clamp(w.hd[1] / 100, 0, 1))) o = b; v[f] = o;
  }
  if (X.kd === 'pd') { const o = X.H.plc && X.H.plc.v, G = pvGenres(X); v.fg = o && o.g === 'fx' && G.includes(o.fg) ? o.fg : pvGenFit(s, X, G); }
  return v;
}
function pvGenres(X) { return (X.k ? wcoSlot(X.k).kd === 'ani' : X.f === 'anime') ? ANIME_TRENDS : DRAMA_TRENDS; }
// 고정할 장르: 요즘 만든 작품에서 (없으면 아무거나 — 유행만 고르지 않게)
function pvGenFit(s, X, G) { const L = X.k ? ((s.w.mk && s.w.mk.V) || []).filter(v => v.cn === X.ag && G.includes(v.g)).map(v => v.g) : (coT(s)[X.f === 'anime' ? 'aw' : 'vw'] || []).map(p => p.genre).filter(g => G.includes(g)); return L.length && U.chance(0.6) ? U.pick(L) : U.pick(G); }

// ── ③ 정하는 사람 ──
function pvWhoW(s, k) { const w = cpWhoW(s, k, 0); return { hd: w.hd, mk: w.mk, mn: '마케팅 팀장', mm: '마케터' }; }
function pvWhoG(s, t, f, d) {
  const j = f === 'mcn' ? 'mkt' : 'pd', L = coTms(s, t, f, j).filter(y => y.H), y = (d && L.find(y => dvOfR(t, f, y.R) === d)) || L.find(y => !dvOfR(t, f, y.R)) || L[0], h = d ? dvHd(s, t, f, d) : null;
  return { hd: h ? [h.id, dvHdV(h)] : null, mk: y ? [y.H.id, coHeadLv(y.H), 0] : null, mn: f === 'mcn' ? '마케팅 팀장' : '기획 PD 팀장', mm: '' };
}
// 한 묶음 (회사 · 본부): 처음이거나 회사를 옮겼거나 정할 달이면 새로. 돌려주는 값: 이번 회의에서 정한 것들
function pvUnit(s, XS, who, seed) {
  const N = []; let W = null;
  for (const X of XS) {
    const M = X.M; let p = X.H.plc; if (!p || p.ag !== X.ag || !p.v) { delete X.H.plc; p = X.H.plc = { ag: X.ag, h: -1 }; } const due = pvDue(X.kd, M) && p.h !== M; if (p.v && !due) continue; N.push([X, due || !p.v && pvDue(X.kd, M)]);
  }
  if (N.length) npcSeeded(`${s.w.id}:plc:${seed}:${ldCal(s)}`, () => {
    W = who(); const C = pvCtx(s, XS);
    for (const [X] of N) { const p = X.H.plc, v = pvRec(s, X, W, C(X)); if (p.v) p.p = p.v; p.v = v; p.rc = Object.assign({}, v); p.h = X.M; delete p.kp; delete p.ask; if (p.tr) p.tr = Math.trunc(p.tr * 0.8) || undefined; if (X.key.slice(0, 3) === 'me:') p.nt = X.M + 1; }
  });
  return N;
}
// 추천이 보는 곁의 형편: 같은 회사 크리에이터 수 · 작가의 자리 (0~1) · 만드는 작품 수
function pvCtx(s, XS) {
  const n = XS.filter(X => X.kd === 'cr').length;
  return X => X.kd === 'cr' ? { n, gq: edGq(s, X) } : X.kd === 'wr' && !X.j ? (L => ({ rk: L.filter(o => o !== X.o && ((o.pop || 1) + mktWSk(s, o)) > ((X.o.pop || 1) + mktWSk(s, X.o))).length / Math.max(1, L.length - 1) }))(npcList(s, X.o.f)) : X.kd === 'pd' ? (X.k ? { busy: s.w.mk && s.w.mk.V ? s.w.mk.V.filter(v => !v.o && v.sk == null && v.cn === X.ag).length : 0, cap: 1 + wcoSlot(X.k).t * (wcoSlot(X.k).kd === 'ani' ? 0.5 : 1) } : (O => ({ busy: O.n, cap: O.cap }))(coPdMap(s, coT(s), X.f))) : {};
}

// ── ④ 달마다 (game.js tick — 새해의 유행 · 명단이 바뀐 뒤, 직업 · 회사 · 업계의 한 달보다 먼저) ──
function pvOpen(s) {
  if (!npcOn(s) || !s.npc || !s.npc.L || !wcoOn(s)) return;
  const M = ldCal(s), ME = {}; for (const j of PV_ME) { const X = pvMeX(s, j); if (X) (ME[X.k] = ME[X.k] || []).push(X); else if (s.tracks[j] && s.tracks[j].plc) delete s.tracks[j].plc; }
  for (const n of s.npc.L) if (n.plc && n.plc.ag !== n.ag) delete n.plc; for (const id of s.w.yc || []) { const r = s.w.P[id]; if (r && r.plc && !(r.yc && r.yc[4])) delete r.plc; }
  for (const k in s.w.C) {
    const kd = pvKd(k), sl = kd && wcoSlot(k); if (!kd || sl.o.off || sl.mk && sl.mk !== 'kr' || wcoMine(s, k)) continue;
    const L = pvList(s, k).concat(ME[k] || []); if (kd === 'pd' || kd === 'cr') L.push(pvCoX(s, k, kd === 'pd' ? 'pd' : 'mc')); if (!L.length) continue;
    const j = ldMeHd(s, k), who = () => { const w = pvWhoW(s, k); return j ? Object.assign(w, { hd: null }) : w; }; pvUnit(s, L, who, k);
    for (const X of ME[k] || []) { const p = X.H.plc; if (p.nt && p.nt <= M) { delete p.nt; queueEv(s, 'pv_note', 0, { j: X.j }, true); } if (j) delete p.nt; }
    if (M % 6 === 1 && kd !== 'pd') pvAskW(s, k, L.filter(X => X.kd !== 'mc'), j);
  }
  if (coOn(s)) { const t = coT(s); for (const f of ['mcn', 'video', 'anime']) if (t.f[f]) pvOpenCo(s, t, f); if (M % 6 === 1 && t.f.mcn) pvAskCo(s, t); }
  edOpen(s); // v405: 편집자 배정 · 이달의 편집 몫 (edteam.js)
  npcSeeded(`${s.w.id}:plm:${M}`, () => pvMonth(s));
}
// 방침이 달마다 하는 일: 크리에이터의 한 해 셈을 쌓고, 공부하는 배우는 연기가 자란다 (촬영이 없는 달 — 업계 사람이 자라는 셈 그대로: npc.js wGrow)
function pvMonth(s) {
  for (const id of s.w.yc || []) { const r = s.w.P[id]; if (!r || !r.plc || !r.plc.v) continue; const a = r.pac = r.pac || [0, 0, 0]; a[0] = Math.round((a[0] + pvM(r, 'gr')) * 100) / 100; a[1]++; if (r.plc.v.m === 'co') a[2]++; if (ED_M[id]) a[3] = Math.round(((a[3] || 0) + ED_M[id]) * 1000) / 1000; }
  acMonth(s); // v401: 소속 배우 (쉬며 연기 공부도 — actteam.js)
}
// 지난 한 해 크리에이터가 받은 느는 구독자 배수 · 합방 방침인 몫 · v405: 편집 몫의 평균 (market.js mktBYear — 읽고 지운다. pm 플레이어가 편집을 맡아 달마다 자란 달 수)
function pvYearCr(r, pm) { const a = r.pac; if (!a) return [1, 0, 0]; delete r.pac; const n = Math.max(12, a[1]); return [(a[0] + n - a[1]) / n, a[2] / n, (a[3] || 0) / Math.max(1, n - (pm || 0))]; }
// 내 회사: 본부마다 (영상 · 애니는 기획 팀이 있는 본부마다)
function pvCoDvs(t, f) { const F = dvF(t, f); return F ? F.dvs.map(d => d.id).concat('') : ['']; }
function pvCoList(s, t, f, d) {
  if (f !== 'mcn') return [pvDvX(s, t, f, d, 'pd')];
  return [pvDvX(s, t, f, d, 'mc')].concat(coCrs(s).filter(x => dvOfK(t, f, 'cr:' + x.id) === d).map(x => pvGX(s, t, x)));
}
// 그 묶음에 정할 것이 있나 (본부 없는 칸은 본부가 없거나 · 본부에 넣지 않은 크리에이터 · 기획 팀이 있을 때만)
function pvCoHas(s, t, f, d) { if (d || !dvF(t, f)) return true; return f === 'mcn' ? coCrs(s).some(x => !dvOfK(t, f, 'cr:' + x.id)) : coTms(s, t, f, 'pd').some(y => y.L.length && !dvOfR(t, f, y.R)); }
function pvOpenCo(s, t, f) {
  let ask = 0; const F = t.f[f]; if (F.pvd) for (const d in F.pvd) if (d && !dvBy(t, f, d)) delete F.pvd[d];
  for (const d of pvCoDvs(t, f)) {
    if (!pvCoHas(s, t, f, d)) continue; const L = pvCoList(s, t, f, d), N = pvUnit(s, L, () => pvWhoG(s, t, f, d), 'co:' + f + ':' + d).filter(n => n[1]); if (!N.length || f === 'mcn' && L.length < 2) continue;
    if (!cpAuto(s, t, f, d)) { ask = 1; continue; }
    const C = coCeo(t, f), x = dvHd(s, t, f, d); addLog(s, `${josa(C || !x ? 'CEO' : `${dvBy(t, f, d).n} ${x.name} 본부장`, '이가')} ${pvHn(L[0].kd === 'pd' ? 'pd' : 'cr', L[0].M)} ${f === 'mcn' ? `활동 방침을 정했다 (크리에이터 ${L.length - 1}명)` : `제작 방침을 정했다 (${pvTxt(L[0].kd, L[0].H.plc.v)})`}.`, 'career', f);
  }
  if (ask && !hasQd(s, 'pv_half', q => q.f === f)) queueEv(s, 'pv_half', 0, { f }, true);
}
function pvTxt(kd, v) { return PV_K[kd].F.map(([f]) => f === 'g' && kd === 'pd' && v.g === 'fx' ? `${v.fg} 고정` : kd === 'pd' && f !== 'g' ? `${f === 'tm' ? '시간' : '제작비'} ${pvN(kd, f, v[f])}` : pvN(kd, f, v[f])).join(' · ')}

// ── ⑤ 효과를 읽는 곳 ──
// 배우 n이 작품 v의 배역에 뽑힐 무게 (market.js mktVCast)
function pvAct(n, v) { const m = v && n.f === 'actor' ? pvV(n, 'm') : null, a = PV.act; return !m ? 1 : m === 'st' ? a.st : m === (v.k === 'film' && !v.ot ? 'fi' : v.k === 'drama' ? 'dr' : 'ot') ? a.on : a.off; }
// 제작사가 새 작품을 맡을 때 (market.js mktVPlan): { tp 유행 배수, nw, fx 장르, d 달, q 점수, w 운 폭 }
function pvPdW(s, k) { const c = k && s.w.C[k], v = c && !wcoMine(s, k) ? pvV(c, 'g') && c.plc.v : null; if (!v) return { tp: 1, d: 0, q: 0 }; return { tp: v.g === 'td' ? PV.pd.td : v.g === 'nw' ? PV.pd.nw : 1, nw: v.g === 'nw' ? 1 : 0, fx: v.g === 'fx' ? v.fg : null, d: PV.pd.tm[v.tm] || 0 }; }
// 고정한 장르로 만든 만큼 노하우 (작품을 기획할 때 한 편 늘고, 그 작품에는 그 앞까지의 노하우)
function pvKnow(H, g) { const p = H && H.plc; return p && p.v && p.v.g === 'fx' && p.v.fg === g && p.fn && p.fn[0] === g ? Math.min(PV.pd.fn[1], p.fn[1] * PV.pd.fn[0]) : 0; }
function pvKnowUp(H, g) { const p = H && H.plc; if (!p || !p.v || p.v.g !== 'fx' || p.v.fg !== g) return; p.fn = p.fn && p.fn[0] === g ? [g, p.fn[1] + 1] : [g, 1]; }
function pvLvW(c, lv) { const b = pvV(c, 'b'), // c: 업계 회사 · 내 회사 본부 기록 (전문 CEO가 고를 때 — company.js)
  L = PV.pd.lv[b]; return L ? L[lv] : 1; }
// 내 회사 작품 P: 맡은 기획 팀의 본부 방침 (studio.js)
function pvPjH(s, P) { const t = coT(s), f = coPF(P), F = t.f[f]; if (!F || !F.pvd) return null; const y = P.pt ? coTms(s, t, f, 'pd').find(z => z.rid === P.pt) : null; return F.pvd[y ? dvOfR(t, f, y.R) : ''] || F.pvd[''] || Object.values(F.pvd)[0] || null; }
function pvPj(s, P) { const H = pvPjH(s, P), v = H && H.plc && H.plc.v; if (v) { P.tmd = PV.pd.tm[v.tm] || 0; if (v.g === 'nw') P.odd = 1; } return P; } // 기획을 시작할 때 적는다 (그 뒤 방침이 바뀌어도 이 작품은 그대로)
function pvPjQ(s, P) { return P.pq != null ? P.pq : (P.tmd || 0) + (P.genre ? pvKnow(pvPjH(s, P), P.genre) : 0); }
function pvPjGo(s, P) { const H = pvPjH(s, P), q = pvPjQ(s, P); if (H && P.genre) pvKnowUp(H, P.genre); return q; }
// 내 회사 편집자가 맡는 채널 (v405: edteam.js가 배정한다)
function pvEdSet(s) { if (EDX.on) return new Set(edCoRows(s).filter(q => q.e).map(q => q.x.id)); const L = coCrs(s), n = coStaff(s, 'edit', 'mcn').length * CO_ED_PER, g = x => pvV(x.co, 'm') === 'gr' ? 1 : 0; return new Set(L.slice().sort((a, b) => g(b) - g(a) || b.yt.subs - a.yt.subs).slice(0, n).map(x => x.id)); }
// MCN 영입 후보의 무게 (H: 회사 c · 내 회사 본부 기록)
function pvMcW(H, subs) { const r = pvV(H, 'r'), w = r && PV.mc[r]; return w ? w[0] + w[1] * U.clamp((Math.log10(Math.max(1, subs)) - 4) / 1.5, 0, 1) : 1; }
//   내 회사: 본부마다 방향이 다르면 후보의 무게와 수를 평균 낸다 (영입은 회사가 한 번에 한다). L 본부 기록들
function pvMcL(s, t) { const D = t.f.mcn && t.f.mcn.pvd; return D ? pvCoDvs(t, 'mcn').filter(d => pvCoHas(s, t, 'mcn', d) && D[d] && D[d].plc && D[d].plc.v).map(d => D[d]) : []; }
function pvMcA(L, subs) { return L.length ? L.reduce((a, H) => a + pvMcW(H, subs), 0) / L.length : 1; }
function pvMcN(L) { return L.length ? Math.round(L.reduce((a, H) => a + PV.mc.n[pvV(H, 'r') === 'bg' ? 1 : 0], 0) / L.length) : 0; }
// 같은 MCN 크리에이터끼리의 합방 (market.js mktBYear — 한 해 한 번): 실제 한 사람을 골라 서로 구독자 일부가 넘어온다. sh 합방 방침이던 몫
function pvPairYear(s, r, sh, R) {
  if (!(sh > 0) || !r.yc[4]) return; const L = (s.w.yc || []).map(id => s.w.P[id]).filter(o => o && o !== r && o.yc && o.yc[4] === r.yc[4] && o.st !== 2 && o.sb != null && !(s.people[o.id] || {}).co); if (!L.length) return;
  const o = L[Math.floor(R() * L.length)], up = (a, b) => { const g = Math.min(a.sb * 0.1, b * (0.01 + 0.02 * R()) * sh), q = a.sb; a.sb = Math.round(a.sb + g); edJump(s, a.id, q, a.sb); /* v405: 합방으로 는 몫은 편집 실적이 아니다 */ const x = s.people[a.id]; if (x && x.yt && !x.yt.gone) { x.yt.subs = a.sb; x.yt.peak = Math.max(x.yt.peak || 0, a.sb); } }, b0 = r.sb; up(r, o.sb); up(o, b0);
}
// CP사의 웹툰화 · 해외 번역 판권 (worldco.js wcoGameIp 옆 — 작가마다 달마다 한 번): 독자 20만 이상 완결작 가운데 아직 그 판권을 안 판 것
function pvRights(s, n, y) {
  const v = n.plc && n.plc.v, k = v && v.ip, R = PV.rt[k]; if (!R || k === 't' && n.f !== 'webnovel' || !U.chance(R[0])) return; const ik = k === 't' ? 'toon' : 'trans', D = (n.wd || []).filter(e => e[2] >= WB_IP_MIN && !wcoIpHas(n, e[1], ik)); if (!D.length) return;
  const e = U.wpick(D, z => Math.sqrt(z[2])); wcoIpAdd(n, y, e[1], ik); const A = n.ag ? wcoMoneyAt(s, n.ag) : null;
  if (A && wcoSlot(A.k).kd === 'cp') wcoBook(A, Math.round(R[1] * Math.sqrt(e[2] / WB_IP_MIN) * U.fl(0.8, 1.2) / 1e6) * 1e6 * (n.cc || 0) / 100, `「${e[1]}」 ${k === 't' ? '웹툰화' : '해외 번역'} 판권 몫`, 'ip');
  if (U.chance(0.3)) npcNews(s, n, `완결작 「${e[1]}」의 ${k === 't' ? '웹툰화' : '해외 번역'} 판권이 팔렸다.`, false, false);
}
// 재는 값 (dev/_chk397.js)
function pvStat(s) { const O = {}, add = (H, kd) => { if (!H.plc || !H.plc.v) return; for (const [f] of PV_K[kd].F) { const o = O[kd + '.' + f] = O[kd + '.' + f] || {}, v = H.plc.v[f]; o[v] = (o[v] || 0) + 1; } }; for (const n of s.npc.L) add(n, n.f === 'actor' ? 'act' : 'wr'); for (const id of s.w.yc || []) if (s.w.P[id]) add(s.w.P[id], 'cr'); for (const k in s.w.C) { const kd = pvKd(k); if (kd === 'pd' || kd === 'cr') add(s.w.C[k], kd === 'pd' ? 'pd' : 'mc'); } return O; }

// ───── ⑥ 회의 창 (내 회사 대표 · 업계 회사의 본부장인 플레이어) ─────
//   d { f 내 회사 분야 | j 본부장으로 일하는 직업, re 다시 연 창, tab, P { 열쇠: 고치는 중인 방침 }, B 추천안 }
function pvUnits(s, d) {
  if (d.f) { if (!coOn(s) || !coT(s).f[d.f]) return []; const t = coT(s), F = dvF(t, d.f); return pvCoDvs(t, d.f).filter(q => pvCoHas(s, t, d.f, q)).map(q => ({ id: q, n: q ? dvBy(t, d.f, q).n : F ? '본부 없음' : coFName(t, d.f), L: pvCoList(s, t, d.f, q).filter(X => X.H.plc && X.H.plc.v), w: pvWhoG(s, t, d.f, q), au: q ? !!dvBy(t, d.f, q).au : null, x: q ? dvHd(s, t, d.f, q) : null })).filter(u => u.L.length); }
  const t = ldMe(s, d.j), k = t && t.hd ? ldKey(s, d.j) : null, kd = k && s.w.C[k] && !wcoMine(s, k) ? pvKd(k) : null; if (!kd) return [];
  const L = (kd === 'pd' ? [pvCoX(s, k, 'pd')] : (kd === 'cr' ? [pvCoX(s, k, 'mc')] : []).concat(pvList(s, k))).filter(X => X.H.plc && X.H.plc.v); return L.length ? [{ id: '', n: wcoSlot(k).n, k, L, w: Object.assign(pvWhoW(s, k), { hd: null }), au: null }] : [];
}
function pvKdOf(u) { return u.L.some(X => X.kd === 'pd') ? 'pd' : u.L.some(X => X.kd === 'act') ? 'act' : u.L.some(X => X.kd === 'wr') ? 'wr' : 'cr'; }
// 고르는 칸 · 버튼 (ui.js data-pv · data-pvs): what 'tab' · 'au' · 'back' · 'v'. id '열쇠|항목|값' (고르는 칸은 값이 v로)
function pvPick(what, id, v) {
  const s = S, ev = s && s.pending; if (!ev || ev.id !== 'pv_half') return; const d = ev.d, Us = pvUnits(s, d), u = Us.find(z => z.id === d.tab) || Us[0]; if (!u) return;
  if (what === 'tab') d.tab = id; else if (what === 'au') { const q = dvBy(coT(s), d.f, u.id); if (q) { if (q.au) delete q.au; else q.au = 1; } }
  else { const a = id.split('|'), X = u.L.find(z => z.key === a[0]), P = X && d.P[X.key]; if (!P) return; if (what === 'back') d.P[X.key] = Object.assign({}, d.B[X.key]); else { const o = a[2] || v; if (a[1] === 'fg' ? pvGenres(X).includes(o) : pvFit(s, X, { n: u.L.length })[a[1]][o] != null && pvOpts(X.kd, a[1]).some(z => z[0] === o)) P[a[1]] = o; } }
  const el = $('#mcard .m-html'), y = el && el.querySelector('.cbp-w'), top = y ? y.scrollTop : 0; if (el) { el.innerHTML = EVENTS.pv_half.html(s, d); const z = el.querySelector('.cbp-w'); if (z) z.scrollTop = top; }
}
function pvCommit(s, d) {
  let brk = 0, n = 0;
  for (const u of pvUnits(s, d)) for (const X of u.L) { const P = d.P[X.key], p = X.H.plc; if (!P) continue; for (const f in p.kp || {}) if (P[f] !== p.kp[f]) { cpTr(p, CBP.tr.brk); brk++; delete p.kp; break; } if (JSON.stringify(P) !== JSON.stringify(p.rc)) n++; p.v = Object.assign({}, P); }
  return [brk, n];
}
E({
  id: 'pv_half', cat: (s, d) => { const u = pvUnits(s, d)[0]; return u && pvKdOf(u) === 'pd' ? '새해 회의' : '반기 회의'; }, tag: 'career', bg: 'meeting', card: 'cbp-card', keepPop: true,
  title: (s, d) => { const u = pvUnits(s, d)[0], kd = u ? pvKdOf(u) : 'cr', M = ldCal(s); return `${pvHn(kd, M)} ${kd === 'pd' ? '제작' : '활동'} 방침`; },
  cond: s => coOn(s) || LD_ALL.some(j => (ldMe(s, j) || {}).hd),
  init(s, d) {
    const A = pvUnits(s, d), Us = A.filter(u => d.re || !(d.f && cpAuto(s, coT(s), d.f, u.id))); if (!Us.length) { d.skip = true; return; }
    d.P = {}; d.B = {}; for (const u of A) for (const X of u.L) { d.P[X.key] = Object.assign({}, X.H.plc.v); d.B[X.key] = Object.assign({}, X.H.plc.rc || X.H.plc.v); } d.tab = Us[0].id;
  },
  text: () => '',
  html: (s, d) => pvHTML(s, d),
  form: () => [],
  submitT: () => '방침 확정',
  cancel: (s, d) => { if (!d.re) { d.P = d.B; pvCommit(s, d); } return ''; }, cancelT: (s, d) => d.re ? '닫기' : '추천대로 한다', cancelK: (s, d) => d.re ? 'no' : 'mid',
  sim: () => ({}),
  submit(s, d) { const Us = pvUnits(s, d), kd = Us[0] ? pvKdOf(Us[0]) : 'cr', [b, n] = pvCommit(s, d), z = Us.reduce((a, u) => a + u.L.filter(X => X.kd === kd).length, 0); return { log: kd === 'pd' ? `${pvHn('pd', ldCal(s))} 제작 방침을 정했다. (${Us.map(u => `${Us.length > 1 ? u.n + ' ' : ''}${pvTxt('pd', u.L[0].H.plc.v)}`).join(' / ')})` : `${pvHn(kd, ldCal(s))} 활동 방침을 정했다. (${PV_K[kd].who} ${z}명${n ? ` · 추천에서 ${n}곳 바꿈` : ''})${b ? ' 들어준 요청을 되돌려 사이가 나빠졌다.' : ''}` }; },
});
function pvHTML(s, d) {
  const Us = pvUnits(s, d), u = Us.find(z => z.id === d.tab) || Us[0]; if (!u || !d.P) return '';
  const kd = pvKdOf(u), ro = !!(d.f && u.id && u.au && u.x), F = PV_K[kd].F, nm = a => U.esc(ldName(s, a[0])), W = [];
  if (u.x) W.push(`<span>본부장 <b>${U.esc(u.x.name)}</b> ${Math.round(dvHdV(u.x))}</span>`); W.push(u.w.mk ? `<span>${u.w.mk[2] ? u.w.mm || '팀원' : u.w.mn} <b>${nm(u.w.mk)}</b> ${Math.round(u.w.mk[1])}</span>` : `<span class="muted">${u.w.mn.replace(' 팀장', '')} 없음</span>`);
  const cash = u.k ? s.w.C[u.k].m : coM(coT(s), d.f); if (cash != null) W.push(`<span>${cash < 0 ? '빚' : '자금'} <b${cash < 0 ? ' class="b"' : ''}>${fmtWon(Math.abs(cash))}</b></span>`);
  const G = kd === 'pd' ? pvGenres(u.L[0]) : null, T = s.trendTV || {}; if (G) { W.push(`<span>유행 <b>${U.esc((G === ANIME_TRENDS ? T.anime : T.drama) || '')}</b></span>`); const L = u.k ? s.w.mk.V.filter(v => !v.o && v.sk == null && v.cn === u.n).map(v => v.n) : (coT(s)[d.f === 'anime' ? 'aw' : 'vw'] || []).filter(p => p.stage !== 'shelf').map(p => p.title); W.push(`<span>만드는 작품 <b>${L.length}</b>${L.length ? ` ${L.slice(0, 2).map(x => `「${U.esc(x)}」`).join(' ')}${L.length > 2 ? ' …' : ''}` : ''}</span>`); } else if (kd === 'wr') W.push(`<span>유행 <b>${U.esc(T.web || '')}</b></span>`);
  let h = Us.length > 1 ? `<div class="cbp-tabs">${Us.map(x => `<button type="button" class="cbp-tab${x === u ? ' on' : ''}" data-pv="tab" data-id="${x.id}"><b>${U.esc(x.n)}</b><small>${x.au && x.x ? '맡김' : kd === 'pd' ? '' : `${x.L.filter(X => X.kd === kd).length}명`}</small></button>`).join('')}</div>` : '';
  h += `<div class="cbp-who">${Us.length > 1 ? '' : `<b class="cbp-un">${U.esc(u.n)}</b>`}${W.join('')}${d.f && u.id && u.x ? `<button type="button" class="cbp-au${u.au ? ' on' : ''}" data-pv="au">${u.au ? '✓ ' : ''}본부장에게 맡기기</button>` : ''}</div>`;
  const seg = (X, f, P, Q) => `<div class="pv-seg">${pvOpts(X.kd, f).filter(([o]) => Q[f][o] != null).map(([o, n]) => `<button type="button" class="${P[f] === o ? 'on' : ''}" data-pv="v" data-id="${U.esc(X.key)}|${f}|${o}"${ro || !Q[f][o] && P[f] !== o ? ' disabled' : ''}>${n}</button>`).join('')}</div>`;
  const tag = (X, P, fs) => { const p = X.H.plc, B = d.B[X.key]; return fs.some(f => p.kp && p.kp[f] != null && P[f] === p.kp[f]) ? '<span class="cbp-tg k">약속</span>' : fs.every(f => P[f] === B[f]) && (P.g !== 'fx' || P.fg === B.fg) ? '<span class="cbp-tg">추천</span>' : `<span class="cbp-tg c">변경</span>`; };
  const old = (X, f) => { const o = X.H.plc.p; return o ? U.esc(f === 'g' && X.kd === 'pd' && o.g === 'fx' ? `${o.fg} 고정` : pvN(X.kd, f, o[f])) : '<span class="muted">없음</span>'; }, C = { n: u.L.length };
  if (kd === 'pd') {
    const X = u.L[0], P = d.P[X.key], Q = pvFit(s, X, C); h += `<div class="cbp-w"><table class="cbp-t pv-t"><thead><tr><th class="nm">항목</th><th class="pv-o">작년</th><th>올해</th><th class="yr"></th></tr></thead><tbody>`;
    for (const [f, n] of F) h += `<tr><td class="nm"><b>${n}</b></td><td class="pv-o">${old(X, f)}</td><td class="pv-l">${seg(X, f, P, Q)}${f === 'g' && P.g === 'fx' ? `<select data-pvs="v" data-id="${X.key}|fg"${ro ? ' disabled' : ''}>${G.map(g => `<option value="${g}"${g === P.fg ? ' selected' : ''}>${g}</option>`).join('')}</select>` : ''}</td><td class="yr">${tag(X, P, [f])}</td></tr>`;
    return h + '</tbody></table></div>';
  }
  const mc = u.L.find(X => X.kd === 'mc'); if (mc) h += `<div class="pv-mc"><b>영입 방향</b><span class="pv-o">저번 ${old(mc, 'r')}</span>${seg(mc, 'r', d.P[mc.key], pvFit(s, mc))}${tag(mc, d.P[mc.key], ['r'])}</div>`;
  const L = u.L.filter(X => X.kd === kd).sort((a, b) => b.fans - a.fans); if (!L.length) return h; const ed = d.f === 'mcn' ? new Map(edCoRows(s).filter(q => q.e).map(q => [q.x.id, q])) : null, FM = kd === 'act' ? pvFilm(s) : null;
  h += `<div class="cbp-w"><table class="cbp-t pv-t pv-${kd}"><thead><tr><th class="nm">${PV_K[kd].who}</th>${kd === 'wr' ? `<th class="pv-n">지금</th>${F.map(f => `<th>${f[1]}</th>`).join('')}` : `${kd === 'act' ? '<th class="pv-n">지금</th>' : `<th class="pv-n">분야</th>${ed ? '<th class="pv-e">편집자</th>' : ''}`}<th class="pv-o">저번</th><th>이번</th>`}<th class="yr"></th></tr></thead><tbody>`;
  for (const X of L) {
    const P = d.P[X.key]; if (!P) continue; const Q = pvFit(s, X, C), y = `${Math.floor(X.mon / 12) + 1}년 차`, o = X.o;
    const sub = kd === 'act' ? `${y} · 인기 ${Math.round(X.fans)}` : kd === 'cr' ? `${y} · 구독자 ${fmtFans(X.fans)}` : `${WB[o.f].sn} · 독자 ${fmtFans(X.fans)}`, now = kd === 'act' ? (FM[o.id] ? `「${U.esc(FM[o.id].n)}」 촬영` : o.ph === 'rest' ? '휴식기' : '대기') : kd === 'cr' ? U.esc(X.f ? o.yt.cat : o.yc[1]) : `${o.ws ? `「${U.esc(o.ws.n)}」 연재` : '준비 중'}<small>완결 ${(o.wd || []).length}편</small>`;
    h += `<tr><td class="nm"><b>${U.esc(X.n)}</b><small>${sub}</small></td><td class="pv-n">${now}</td>${ed ? `<td class="pv-e">${ed.has(o.id) ? `${U.esc(s.people[ed.get(o.id).e.id].name)}<small>${ED_D[ed.get(o.id).d]}</small>` : ''}</td>` : ''}`;
    if (kd === 'wr') h += F.map(([f]) => `<td><select data-pvs="v" data-id="${U.esc(X.key)}|${f}"${ro ? ' disabled' : ''}>${pvOpts('wr', f).filter(([v]) => Q[f][v]).concat(Q[f][P[f]] ? [] : [[P[f], pvN('wr', f, P[f])]]).map(([v, n]) => `<option value="${v}"${v === P[f] ? ' selected' : ''}>${n}</option>`).join('')}</select></td>`).join('');
    else h += `<td class="pv-o">${old(X, 'm')}</td><td class="pv-l">${seg(X, 'm', P, Q)}</td>`;
    h += `<td class="yr">${tag(X, P, F.map(f => f[0]))}</td></tr>`;
  }
  return h + '</tbody></table></div>';
}
// 여는 버튼: 내 회사 (회의실 · 분야 탭 · 본부 탭) · 본부장으로 일하는 직업 창
function pvCoRow(s, t, f) {
  if (!['mcn', 'video', 'anime'].includes(f) || !t.f[f] || !pvUnits(s, { f }).length) return null; const w = coCeo(t, f) ? 'CEO가 정한다' : s.army ? '군 복무 중' : hasQ(s, 'pv_half') ? '회의가 잡혀 있다' : '';
  return { emo: '🗓️', t: f === 'mcn' ? '활동 방침' : '제작 방침', h: '', ok: !w, why: w, btn: '열기', run: s => { fireEvent(s, 'pv_half', { f, re: 1 }); return ''; } };
}
function pvHdRow(s, id) { const t = LD_ALL.includes(id) && ldMe(s, id), u = t && t.hd ? pvUnits(s, { j: id })[0] : null; return u ? actRow({ emo: '🗓️', t: pvKdOf(u) === 'pd' ? '제작 방침' : '활동 방침', h: '', ok: !hasQ(s, 'pv_half'), btn: '열기', run: s => { fireEvent(s, 'pv_half', { j: id, re: 1 }); return ''; } }) : ''; }

// ───── ⑦ 수정 요청 (회의 다음 달) — 자격 · 가능성 · 결과는 가수와 같은 셈 (cbplan.js cpElig · cpAP · CBP) ─────
//   불만: 사이가 나쁘다 0.3 · 지금 방침이 형편과 다르다 0.4 · 일이 안 풀린다 0.3
function pvBad(s, X, C) { const F = pvFit(s, X, C), v = X.H.plc.v; return PV_K[X.kd].F.filter(([f]) => { const b = pvBest(F[f]); return b && (F[f][v[f]] || 0) < F[f][b] * 0.6; }).map(f => [f[0], pvBest(F[f[0]])]); }
function pvHard(s, X) { const o = X.o; return X.kd === 'act' ? (X.j ? !o.proj : !mktVCnt(o, calY(s))) : X.kd === 'wr' ? (D => !!(D.a && D.b && D.a[0] < D.b[0] * 0.6))(pvLastWd(X)) : X.f ? !pvEdSet(s).has(o.id) : false; }
function pvMad(s, X, C) { return Math.min(1, ((X.H.plc.tr || 0) < 0 ? 0.3 : 0) + (pvBad(s, X, C).length ? 0.4 : 0) + (pvHard(s, X) ? 0.3 : 0)); }
function pvReqs(s, X, C) { const F = pvFit(s, X, C), v = X.H.plc.v, R = []; for (const [f] of PV_K[X.kd].F) { const b = pvBest(F[f]); for (const o in F[f]) if (o !== v[f] && F[f][o] > 0) R.push({ f, v: o, w: o === b ? 3 : F[f][o] < 1 ? 0.3 : 1 }); } return R; }
function pvReqDo(X, q) { const p = X.H.plc; if (!p || !p.v || p.v[q.f] === q.v) return false; p.v[q.f] = q.v; p.kp = Object.assign({}, p.kp, { [q.f]: q.v }); return true; }
function pvAskOne(s, L, all) {
  const n = L.length, G = EDX.on && n && L[0].kd === 'cr' ? pvCtx(s, L) : null, Cx = X => G ? Object.assign(G(X), { n }) : { n }, O = L.filter(X => !X.j && X.H.plc && X.H.plc.v && X.H.plc.ask !== cpHf(X.M) && !(X.o.ph === 'rest') && cpElig(X, all)).map(X => { const [A, P] = cpAP(X, all), D = pvMad(s, X, Cx(X)), a = CBP.ask; return { X, D, v: 0.35 * A + 0.35 * P + 0.3 * D, p: U.clamp(a[0] + a[1] * A + a[2] * P + a[3] * D, a[0], a[4]) }; }).filter(c => U.chance(c.p)).map(c => { const R = pvReqs(s, c.X, Cx(c.X)); c.q = R.length ? U.wpick(R, z => z.w) : null; return c; }).filter(c => c.q);
  return O.sort((a, b) => b.v - a.v)[0] || null;
}
function pvAskAuto(s, c, all, pv) {
  const X = c.X, [A, P] = cpAP(X, all), V = U.clamp(pv / 100, 0, 1), T = CBP.tr, S1 = CBP.say, p = X.H.plc; p.ask = cpHf(X.M);
  if (U.chance(U.clamp(0.35 + 0.15 * A + 0.15 * P + 0.15 * c.D + (c.q.w >= 3 ? 0.15 : 0), 0.1, 0.85)) && pvReqDo(X, c.q)) { cpTr(p, T.ok); return 'ok'; }
  if (U.chance(0.3 + 0.6 * V)) { if (U.chance(U.clamp(S1[0] + S1[1] * V - S1[2] * c.D, S1[3], S1[4]))) return 'say'; cpTr(p, T.bad); return 'bad'; }
  cpTr(p, T.no[0] + Math.round(T.no[1] * V)); return 'no';
}
function pvAskW(s, k, L, j) { npcSeeded(`${s.w.id}:plq:${k}:${ldCal(s)}`, () => { const c = pvAskOne(s, L, L); if (!c) return; if (j) { c.X.H.plc.ask = cpHf(c.X.M); queueEv(s, 'pv_ask', 0, { key: c.X.key, q: c.q, j }, true); } else pvAskAuto(s, c, L, cpPersLv(s, k, 0)); }); }
// 내 회사: 본부마다 한 명, 가수의 요청과 합쳐 회사 전체에서 두 건까지 (cbplan.js cpAskCo가 t.askN에 적는다)
function pvAskCo(s, t) {
  const M = ldCal(s), all = coCrs(s).map(x => pvGX(s, t, x)), O = []; let n = t.askN && t.askN[0] === M ? t.askN[1] : 0; if (!all.length || n >= CBP.co) return;
  npcSeeded(`${s.w.id}:plq:co:${M}`, () => {
    for (const d of pvCoDvs(t, 'mcn')) { const c = pvAskOne(s, all.filter(X => dvOfK(t, 'mcn', 'cr:' + X.key) === d), all); if (c) O.push(Object.assign(c, { d })); }
    for (const c of O.sort((a, b) => b.v - a.v)) {
      if (n >= CBP.co) break; n++; c.X.H.plc.ask = cpHf(M); if (!cpAuto(s, t, 'mcn', c.d)) { queueEv(s, 'pv_ask', 0, { key: c.X.key, q: c.q, f: 'mcn' }, true); continue; }
      const x = dvHd(s, t, 'mcn', c.d), C = coCeo(t, 'mcn'), r = pvAskAuto(s, c, all, C ? (y => y ? lv(y, 'pers') : 0)(ceoP(s, C)) : x ? lv(x, 'pers') : 0);
      addLog(s, `${josa(c.X.n, '이가')} 방침을 ${josa(pvN('cr', c.q.f, c.q.v), '으로')} 바꿔 달라고 했다. ${josa(C || !x ? 'CEO' : `${x.name} 본부장`, '이가')} ${r === 'ok' ? '들어줬다.' : '방침대로 하기로 했다.'}`, 'career', 'mcn');
    }
  }); t.askN = [M, n];
}
const PV_SAY = {
  'act.dr': '드라마로 시청자들을 매주 만나고 싶어요. 지금이 얼굴을 알릴 때인 것 같습니다.', 'act.fi': '이번엔 영화를 해 보고 싶어요. 작은 역이라도 스크린에서 제대로 보여 드릴 자신 있습니다.', 'act.ot': '요즘 좋은 대본은 OTT 쪽에 많더라고요. 그쪽 오디션을 더 잡아 주시면 안 될까요?', 'act.st': '계속 달리기만 했더니 연기가 제자리인 것 같아요. 반년만 쉬면서 다시 배우고 싶습니다.',
  'cr.gr': '광고도 좋지만 지금은 채널을 키울 때 같아요. 편집에 손을 더 보태 주시면 좋겠어요.', 'cr.ad': '구독자는 이만하면 됐고, 이제 광고를 좀 제대로 받아 보고 싶어요.', 'cr.gd': '팬들이 굿즈랑 팬미팅은 언제 하냐고 매번 물어봐요. 이번 반기에 한 번 해 보고 싶습니다.', 'cr.co': '혼자 찍는 영상은 슬슬 한계예요. 같은 소속 분들이랑 같이 해 보면 안 될까요?',
  'wr.tm.go': '쉬는 것보다 바로 이어 쓰는 게 저한테 맞아요. 다음 작품 연재를 빨리 잡아 주세요.', 'wr.tm.re': '이번엔 준비를 충분히 하고 들어가고 싶어요. 쫓기면서 쓰면 초반이 늘 흔들려서요.', 'wr.g.td': '이번에는 요즘 독자들이 찾는 장르로 가 보고 싶습니다.', 'wr.g.sm': '제가 제일 잘 쓰는 건 결국 써 오던 장르예요. 독자분들도 그걸 기다리시고요.', 'wr.g.nw': '비슷한 이야기만 쓰니까 저부터 재미가 없어요. 안 써 본 장르에 도전하게 해 주세요.', 'wr.p.up': '이번 작품은 큰 플랫폼에서 겨뤄 보고 싶습니다. 자신 있어요.', 'wr.p.ft': '큰 데서 묻히느니, 제 작품을 밀어 주는 곳에서 오래 연재하고 싶어요.', 'wr.ip.v': '완결한 작품이 영상으로 나오는 걸 꼭 보고 싶어요. 판권 쪽을 더 알아봐 주세요.', 'wr.ip.t': '이 작품은 그림으로 봐야 제맛이에요. 웹툰으로 만들어 주시면 안 될까요?', 'wr.ip.f': '해외 독자들한테서 연락이 와요. 번역판을 먼저 추진해 주셨으면 합니다.',
};
function pvSay(kd, q) { return PV_SAY[kd === 'wr' ? `wr.${q.f}.${q.v}` : `${kd}.${q.v}`] || ''; }
function pvXOf(s, d) { if (d.f) { const x = coOn(s) && coCrs(s).find(z => z.id === d.key); return x ? pvGX(s, coT(s), x) : null; } const t = ldMe(s, d.j), k = t && t.hd ? ldKey(s, d.j) : null; return k && s.w.C[k] && !wcoMine(s, k) ? pvList(s, k).find(X => X.key === d.key) || null : null; }
E({
  id: 'pv_ask', cat: '수정 요청', tag: 'career', bg: 'meeting',
  title: (s, d) => `${d.n} · ${d.fn}`,
  init(s, d) {
    const X = pvXOf(s, d), v = X && X.H.plc && X.H.plc.v; if (!v || v[d.q.f] === d.q.v) { d.skip = true; return; }
    const all = pvAll(s, X), [r, n] = cpRank(X, all), q = PV_K[X.kd].F.find(f => f[0] === d.q.f); d.n = X.n; d.kd = X.kd; d.fn = q[1]; d.r = r; d.m = n; d.y = Math.floor(X.mon / 12) + 1; d.v0 = v[d.q.f]; d.fans = X.fans; const x = s.people[X.kd === 'cr' ? X.key : (X.o.pi || [])[0]]; if (x) d.x = x.id;
  },
  text: (s, d) => `${d.y}년 차 · ${d.kd === 'act' ? `인기 ${Math.round(d.fans)}` : `${d.kd === 'cr' ? '구독자' : '독자'} ${fmtFans(d.fans)}`} · 회사 ${d.m}명 가운데 ${d.r}위\n\n지금  ${pvN(d.kd, d.q.f, d.v0)}\n요청  ${pvN(d.kd, d.q.f, d.q.v)}\n\n${d.n}: "${pvSay(d.kd, d.q)}"`,
  ch(s, d) {
    const X = pvXOf(s, d); if (!X || !X.H.plc) return [{ t: '확인', f: () => '' }]; const V = lv(me(s), 'pers') / 100, T = CBP.tr, S1 = CBP.say, bd = v => { const x = d.x && s.people[d.x]; if (x) bond(s, x, v); }, go = pvN(d.kd, d.q.f, d.q.v);
    return [
      { t: '들어준다', f: s => { const X = pvXOf(s, d); if (!X || !pvReqDo(X, d.q)) return '그 사이 방침이 바뀌었다.'; cpTr(X.H.plc, T.ok); bd(3); return `${d.n}의 요청대로 바꿨다. ${d.fn} · ${go}.`; } },
      { t: '설득한다', h: has(me(s), 'pers') ? `설득 ${lvi(me(s), 'pers')}` : '', f: s => { const X = pvXOf(s, d); if (!X) return ''; const ok = U.chance(U.clamp(S1[0] + S1[1] * V - S1[2] * pvMad(s, X), S1[3], S1[4])); if (has(me(s), 'pers')) useSkill(s, me(s), 'pers', ok ? 0.5 : 0.25); if (!ok) { cpTr(X.H.plc, T.bad); bd(-1); } return ok ? `${josa(d.n, '을를')} 설득했다. 방침은 그대로다.` : `${josa(d.n, '을를')} 설득하지 못했다. 방침은 그대로지만 서운해한다.`; } },
      { t: '거절한다', no: 1, f: s => { const X = pvXOf(s, d); if (!X) return ''; cpTr(X.H.plc, T.no[0] + Math.round(T.no[1] * V)); bd(-3); return `${d.n}의 요청을 거절했다.`; } },
    ];
  },
});

// ───── ⑧ 소속 플레이어의 활동 방침 (정한 다음 달 — 그 창에서 바로 수정을 요청한다) ─────
function pvNoteP(s, X, all, hd) { const [A, P] = cpAP(X, all), a = CBP.me, x = hd && s.people[hd]; return U.clamp(a[0] + a[1] * A + a[2] * P + a[3] * (x ? U.clamp(x.aff / 100, 0, 1) : 0.5) + a[4] * lv(me(s), 'pers') / 100, a[6], a[7]); }
E({
  id: 'pv_note', cat: '회사 소식', tag: 'career', bg: 'meeting', card: 'cbn-card', keepPop: true,
  title: (s, d) => `${cpHn(d.H)} 활동 방침`,
  init(s, d) {
    const X = pvMeX(s, d.j), p = X && X.H.plc; if (!p || !p.v) { d.skip = true; return; } const w = pvWhoW(s, X.k), all = pvAll(s, X), [r, n] = cpRank(X, all), F = pvFit(s, X);
    d.H = cpHf(X.M); d.kd = X.kd; d.n = X.n; d.ag = X.ag; d.hd = w.hd ? w.hd[0] : null; d.hn = d.hd ? ldName(s, d.hd) : ''; d.hj = d.hd && ldTops(s, X.k, 'hd').includes(d.hd) ? '본부장' : '대표'; d.r = r; d.m = n; d.y = Math.floor(X.mon / 12) + 1; d.fn = X.fans; d.ok = cpElig(X, all) && p.ask !== d.H ? 1 : 0; d.pp = Math.round(pvNoteP(s, X, all, d.hd) * 100) / 100;
    d.Q = [].concat(...PV_K[X.kd].F.map(([f]) => pvOpts(X.kd, f).filter(([o]) => o !== p.v[f] && F[f][o] > 0).map(([o]) => ({ f, v: o }))));
  },
  text(s, d) { const X = pvMeX(s, d.j), v = X && X.H.plc && X.H.plc.v; if (!v) return ''; return `${[d.ag, d.hn ? `${d.hn} ${d.hj}` : ''].filter(Boolean).join(' · ')}\n${d.n} · ${d.y}년 차 · ${d.kd === 'act' ? `배우 인기 ${Math.round(d.fn)}` : `${d.kd === 'cr' ? '구독자' : '독자'} ${fmtFans(d.fn)}`} · 회사 ${d.m}명 가운데 ${d.r}위\n\n${PV_K[d.kd].F.map(([f, n]) => `${n}  ${pvN(d.kd, f, v[f])}`).join('\n')}`; },
  form(s, d) {
    const F = [{ type: 'head', label: d.ok ? '수정 요청' : `수정 요청 · 활동 5년 차부터 또는 회사 ${d.kd === 'act' ? '인기' : d.kd === 'cr' ? '구독자' : '독자'} 상위 50%`, grid: 'g4' }, { k: 'q', type: 'radio', v: '-', on: true, label: '요청하지 않는다' }]; let g = '';
    d.Q.forEach((q, i) => { if (q.f !== g) { g = q.f; F.push({ type: 'head', label: PV_K[d.kd].F.find(f => f[0] === g)[1], grid: 'g4' }); } F.push({ k: 'q', type: 'radio', v: String(i), dis: !d.ok, label: pvN(d.kd, q.f, q.v), sub: d.ok ? `받아들여질 가능성 ${fmtPct(d.pp)}` : '' }); }); return F;
  },
  submitT: () => '확인',
  sim: () => ({ q: '-' }),
  submit(s, d, v) {
    const X = pvMeX(s, d.j), q = v && v.q !== '-' && d.ok ? d.Q[+v.q] : null; if (!X || !X.H.plc || !q) return { log: '' };
    X.H.plc.ask = d.H; const x = d.hd && s.people[d.hd], ok = U.chance(d.pp) && pvReqDo(X, q); if (x) bond(s, x, ok ? 4 : -4); if (has(me(s), 'pers')) useSkill(s, me(s), 'pers', 0.25);
    return { log: `${josa(d.hn ? `${d.hn} ${d.hj}` : '회사', '이가')} 수정 요청을 ${ok ? `받아들였다. ${pvN(d.kd, q.f, q.v)}.` : '거절했다. 방침은 그대로다.'}` };
  },
});
// 직업 창의 한 줄 (소속 플레이어)
function pvInfo(s, j) { const X = pvMeX(s, j), v = X && X.H.plc && X.H.plc.v; return v ? [['회사 방침', PV_K[X.kd].F.map(([f]) => pvN(X.kd, f, v[f])).join(' · ')]] : []; }
// 백과사전
const PV_SD = [
  ['활동 방침', '배우 소속사와 MCN, CP사는 1월과 7월에 사람마다 반년 동안의 방침을 정한다. 영상 · 애니 제작사는 1월에 한 해의 제작 방침을 정한다. 본부마다 본부장이, 본부가 없으면 대표가 정하고 그달부터 바로 걸린다. 회의가 없는 달에도 다시 열어 바꿀 수 있다'],
  ['배우', `드라마 · 영화 · OTT를 고르면 그 종류의 배역을 더 자주 맡는다. 쉬며 연기 공부를 고르면 작품이 크게 줄고, 촬영이 없는 달마다 연기가 자란다 (더 자랄 데가 없는 배우는 고를 수 없다). 배우 플레이어는 공부하는 동안 연기 연습이 ${Math.round((PV.act.pr - 1) * 100)}% 더 잘된다`],
  ['크리에이터', '빠른 영상 업로드는 구독자가 더 빨리 늘고 편집자를 가장 먼저 붙인다. 회사가 정할 때는 편집자가 둘이나 셋이면 한 명, 넷부터는 편집자의 절반까지만 이 방침을 준다. 광고 영업은 광고 수입이, 굿즈와 팬 행사는 굿즈 · 행사 매출이, 합방 기획은 합방으로 느는 구독자가 는다. 고르지 않은 쪽은 조금 준다'],
  ['영입 방향', '떠오르는 신인 여럿을 고르면 작은 채널 후보가 더 많이, 이미 큰 크리에이터 한둘을 고르면 큰 채널 후보가 적게 온다'],
  ['작가', '바로 연재는 다음 작품이 빨리 시작되고 첫 독자가 조금 적다. 쉬며 준비는 그 반대다. 유행 따라 · 해 온 장르 · 새 시도는 다음 작품의 장르를, 큰 플랫폼 도전 · 맞는 크기는 연재처를 정한다. 연재 중인 작품은 바뀌지 않는다. 완결작 판권은 독자 20만을 넘긴 작품만 팔린다'],
  ['제작 방침 · 장르', `유행 따라는 유행 장르를 더 자주 만든다. 독창적 시도는 유행을 피하고 결과가 크게 갈린다. 하나 고정은 그 장르만 만들고, 만들수록 노하우가 쌓인다 (한 편마다 +${PV.pd.fn[0]}점, ${PV.pd.fn[1]}점까지)`],
  ['이미 본 후보', '작품 기획에서 이미 열어 본 후보 목록은 방침을 바꿔도 반년 동안 그대로다. 다음 목록부터 새 방침으로 나온다'],
  ['제작 방침 · 시간과 제작비', '짧게는 한 달 일찍 끝나고 완성도가 1점 낮다. 길게는 한 달 더 걸리고 1점 높다. 업계 회사와 전문 CEO는 제작비 방침에 맞는 크기의 작품을 더 자주 맡는다. 플레이어가 직접 기획할 때는 제작비 창에 추천으로 표시된다. 만들고 있던 작품은 바뀌지 않는다'],
  ['추천', '업계 회사와 MCN은 마케팅 팀장이, 내 영상 · 애니 제작사는 기획 PD 팀장이 추천한다. 실력이 높을수록 형편에 맞는 안을 낸다. 팀장이 없으면 가장 잘하는 팀원이 대신하고, 팀이 없으면 저번 방침 그대로다. 본부장의 사업이 높을수록 어긋난 안을 잘 고친다'],
  ['수정 요청', '회의 다음 달에 방침을 바꿔 달라고 하기도 한다. 활동 5년 차부터 또는 그 회사에서 인기 (구독자 · 독자)가 상위 50%에 드는 사람만 한다. 들어주면 사이가 좋아지고 거절하면 나빠진다. 재계약할 가능성이 9%p까지 오르내린다'],
];
