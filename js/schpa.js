// ───── v434 (14-9): 교장의 제휴 심사 · 제휴 학교 캐스팅 (기획-v434.md) ─────
// 사용자 (2026-12-24): "1월에 온 신청을 표로 보고 받을 차례를 매김" · 플레이어 회사의 교내 오디션 · 캐스팅도 (교내 연합 오디션은 v361에 이미 있다 — 여기서는 캐스팅)
// 저장: s.w.paPr { y 해, id 학교, k [받을 회사의 열쇠 — 받을 차례] } 플레이어 교장이 정한 것 (그해 짝짓기를 마치면 지운다) · 학교 dlg[4] 제휴 심사를 교감에게 맡김
//   s.w.ca { t 달 (s.t), L [[학생, 까닭, 길]], q [직접 운영하는 내 회사의 열쇠], f { 열쇠: { 학생: [학교, 길] } } 눈에 띈 학생, p { 열쇠: [고른 학생] } } 캐스팅 창을 기다리는 동안만
// PAR: po 교장실 수준마다 회사가 학교를 보는 점수 · br 돈이 바닥난 학교
//   td 교장의 성향마다 회사를 보는 눈: r 평판 · z 더 큰 회사를 꺼리는 정도 · h 지난 실적 · f 특색 · l 지난해 적자 · i 지금 제휴 (1이 보통)
const PAR = {
  po: [1, 1, 1.04, 1.1], br: 0.85, n0: { r: 1, z: 1, h: 1, f: 1, l: 1, i: 1 },
  td: { tr: { r: 0.8, z: 1, h: 2, f: 1.2, l: 1, i: 1.2 }, st: { r: 1.5, z: 0.7, h: 0.8, f: 0.8, l: 0.8, i: 0.6 }, lo: { r: 0.9, z: 1, h: 1, f: 0.8, l: 1.2, i: 1.4 }, ag: { r: 1.3, z: 0.6, h: 1, f: 0.8, l: 0.8, i: 0.5 }, ql: { r: 1.1, z: 1, h: 1, f: 1.8, l: 1.5, i: 1 }, td: { r: 1.3, z: 0.9, h: 1.3, f: 0.8, l: 1, i: 0.3 }, sf: { r: 0.9, z: 1.1, h: 1, f: 1, l: 1.8, i: 1.7 }, lg: { r: 0.9, z: 1, h: 1.6, f: 1.2, l: 1.2, i: 1.6 } },
};
// 회사와 학교마다 그해의 흔들림 0.9 ~ 1.1 (세계 번호 · 해로 정해진다 — 심사 표와 실제 짝짓기가 같게)
function schPaNz(s, y, a, b) { return 0.9 + 0.2 * (hashN(`${s.w.id}:pa:${y}:${a}:${b}`) % 9973) / 9973; }

// ── 교장의 1월 제휴 심사 ──
// 누구의 눈으로: 세계 교장 · 플레이어가 맡긴 교감 (직접 정하는 플레이어 교장은 없음 — 차례는 paPr)
function schPaTd(s, sc) { if (!schPrMine(s, sc)) return schTdP(s, sc); const v = sc.dlg && sc.dlg[4] ? tcLive(s, sc, sc.vp) : null; return v ? wcoTdOf(s, v) : null; }
function schPaPrSc(s) { const sc = tcPrMe(s) && !s.army ? tcMySc(s) : null; return sc && schPaLim(sc) > 0 && !(sc.dlg && sc.dlg[4] && tcLive(s, sc, sc.vp)) ? sc : null; }
// 우리 학교를 지망에 넣은 회사: 그해 짝짓기를 소식 없이 미리 돌려 보고 학교 기록을 되돌린다 → { L [[열쇠, 지망, 이어 가는 신청 1]], room 빈 자리, out [이어 가지 않는 제휴] }
function schPaApp(s, y, sc) {
  const K = ['pa', 'pm', 'ph'], X = Object.values(s.w.S).filter(o => o.ty === sc.ty), B = X.map(o => JSON.stringify(K.map(k => o[k] === undefined ? null : o[k]))), pb = { id: sc.id, L: [], room: 0, out: [] };
  try { npcSeeded(schPaSeed(s, y, sc.ty), () => schPaRun(s, y, sc.ty, false, pb)); } finally { X.forEach((o, i) => { const v = JSON.parse(B[i]); K.forEach((k, j) => { if (v[j] == null) delete o[k]; else o[k] = v[j]; }); }); }
  pb.L.sort((a, b) => a[1] - b[1]); return pb;
}
function schPaSeed(s, y, ty) { return `${s.w.id}:schpa:${y}:${ty}`; }
// 1월 짝짓기 앞 (내 회사의 신청 뒤): 심사할 것이 있으면 창을 띄운다 (참 — 짝짓기는 창을 마친 뒤 schPaFinY)
function schPaPrAsk(s, y) {
  if (hasQ(s, 'sc_pa_pr')) return true; if (s.w.paPr && s.w.paPr.y === y) return false; const sc = schPaPrSc(s); if (!sc || sc.cls) return false;
  const p = schPaApp(s, y, sc); if (p.room <= 0 || !p.L.length) return false; queueEv(s, 'sc_pa_pr', 0, { y, id: sc.id, L: p.L, room: p.room, out: p.out }, true); return true;
}
// 그해 짝짓기를 한 번 (신청 · 심사를 모두 마친 뒤)
function schPaFinY(s, y) {
  if (s.w.pay !== y) {
    const P = s.w.paPick && s.w.paPick.y === y ? s.w.paPick.k || {} : {}; schPaYear(s, y); s.w.pay = y;
    //   v385: 플레이어가 직접 설득했으면 (회사마다 신청한 학교 가운데 맺은 곳 · 못 맺은 곳)
    for (const q in P) { const L = P[q] || [], M = L.length ? schPaMeOf(s, q) : null, yes = L.filter(id => s.w.S[id] && (s.w.S[id].pa || []).includes(q)).length; if (M) coPersUse(s, M.f, yes, L.length - yes); }
  } delete s.w.paPick; delete s.w.paPr;
}
function schPaPrDone(s, d, k) { if (s.w.pay !== d.y && calY(s) === d.y) { s.w.paPr = { y: d.y, id: d.id, k }; schPaFinY(s, d.y); } }
function schPaPast(s, sc, k) { const n = schPaCoN(s, k), L = (sc.ph || []).filter(e => e[2] === k && (!e[3] || e[3] === n)), e = L[L.length - 1]; /* 같은 자리에 새로 생긴 회사는 빼고 */ return e ? `${e[0]}~${e[1]}년` : ''; }
E({
  id: 'sc_pa_pr', cat: '학교 제휴', tag: 'career', wide: true, title: (s, d) => `${d.y}년 ${s.w.S[d.id].n} 제휴 신청`, cond: s => !!(s.w && schOn(s)),
  init(s, d) { // 그사이 교장에서 물러났으면 다음 달에 저절로 (schMonth). 창을 줄 세운 뒤에 회사의 평판 · 형편이 바뀌었을 수 있어 뜰 때 다시 돌려 본다 (켄고 검수)
    const sc = schPaPrSc(s); if (!sc || sc.id !== d.id || s.w.pay === d.y) { d.skip = true; return; } const p = schPaApp(s, d.y, sc); d.L = p.L; d.room = p.room; d.out = p.out; if (p.room <= 0 || !p.L.length) { d.skip = true; schPaFinY(s, d.y); }
  },
  html(s, d) { const sc = s.w.S[d.id], nm = k => schPaCoN(s, k); return infoTable([['학교', `${SR_TIER[schTier(sc)]} · 명성 ${Math.round(sc.fm)}`], ['빈 자리', `${d.room} / ${schPaLim(sc)}곳`], ['이어 가려는 회사', d.L.filter(e => e[2]).map(e => nm(e[0])).filter(Boolean).join(' · ') || '없음']].concat(d.out.length ? [['끝나는 제휴', d.out.map(nm).filter(Boolean).join(' · ') || '-']] : [])); },
  tbl(s, d) {
    const sc = s.w.S[d.id], mus = sc.ty === 'mus', rows = [];
    for (const [k, i, inc] of d.L) { const V = schPaV(s, k); if (!V) continue; const h = mus ? schPaHit(s, sc, k, d.y - SCH_PA.hy, d.y) : 0, ps = schPaPast(s, sc, k), con = V.sl.o.con || '-', bad = V.c.ly != null && V.c.ly < 0; rows.push({ k, cells: { n: [V.sl.n, V.sl.n], i: [-i, `${i}지망`], z: [V.sl.t, SR_SIZE[V.sl.t]], r: [V.c.r || 0, String(Math.round(V.c.r || 0))], c: [con, con + (schPaFit(sc, V.sl) ? ' · 특색 맞음' : '')], ly: [bad ? 0 : 1, V.c.ly == null ? '-' : bad ? '적자' : '흑자'], h: [h, `${h}명`], p: [inc ? 2 : ps ? 1 : 0, inc ? '이어 가는 신청' : ps || '-'], rk: [0, ''] } }); }
    return { ckN: '받기', rank: 'rk', rkN: '번째', cnt: { n: '받을 회사', u: '곳' }, cols: [['n', '회사'], ['i', '지망'], ['z', '크기'], ['r', '평판'], ['c', '특징'], ['ly', '지난해']].concat(mus ? [['h', '최근 5년 영입']] : [], [['p', '지난 제휴'], ['rk', '받을 차례']]), sort: ['i', -1], rows };
  },
  form: (s, d) => d.L.filter(e => schPaV(s, e[0])).map(e => ({ k: e[0], type: 'check', label: schPaCoN(s, e[0]) })),
  submitT: () => '차례 확정',
  fbtn: (s, d) => [{ t: '아무도 안 받음', no: 1, f: s => { schPaPrDone(s, d, []); return `${s.w.S[d.id].n}${jo(s.w.S[d.id].n, '은는')} 올해 새 제휴를 맺지 않았다.`; } }],
  sim(s, d) { const v = {}, L = d.L.filter(e => schPaV(s, e[0])).sort((a, b) => b[2] - a[2] || schPaV(s, b[0]).c.r - schPaV(s, a[0]).c.r).map(e => e[0]); for (const k of L) v[k] = true; v._rk = L.join(','); return v; },
  submit(s, d, v) {
    const ok = d.L.map(e => e[0]), R = String(v._rk || '').split(',').filter((k, i, A) => k && v[k] && ok.includes(k) && A.indexOf(k) === i); for (const k of ok) if (v[k] && !R.includes(k)) R.push(k);
    if (!R.length) return { err: '받을 회사를 골라 주세요' }; schPaPrDone(s, d, R); return {};
  },
});

// ── 재학생 캐스팅 (대회 · 공연 · 시험) ──
// 한 회사가 한 학생에게 연락할 몫 (세계 회사 · CEO가 맡은 내 회사 — 직접 운영하는 내 회사는 같은 몫으로 눈에 띄고, 부를지는 플레이어가 정한다)
function schCsP(sc, why, how, t, pa) { const p = typeof why === 'number' ? SCH_CS.p[why] : SCH_CS[why]; return Math.min(1, p * SCH_CS.t[t] * (pa ? SCH_CS.pa * (schPgOn(sc, 'in') ? RS.in[1] : 1) : 1) * (sc && how === 2 && schPgOn(sc, 'sh') ? RS.cs : 1)); } // v431: 산학 실습 · 정기 공연
function schCsOk(s, r) { const a = calY(s) - r.by; return r.k === 'idol' && !r.out && !r.ag && !r.pw && !r.m && wPick(s, r.id, r, 'tr') && !auIn(s, r.id) && a >= TP.age.idol[0] && a <= TP.age.idol[1]; }
// 한 달치를 모은다 (schMonth — 시험과 공연 · 대회): 모으는 중이 아니면 바로
let CAST_B = null;
function schCastT(s, L, how) { try { const B = L.map(([r, why]) => [r, why, how]); if (CAST_B) CAST_B.push(...B); else schCastGo(s, B); } catch (e) { console.warn('[학교] 캐스팅을 건너뛴다', e); } }
function schCastAll(s, f) { CAST_B = []; try { f(); } finally { const B = CAST_B; CAST_B = null; try { schCastGo(s, B); } catch (e) { console.warn('[학교] 캐스팅을 건너뛴다', e); } } }
// 직접 운영하는 내 음악 기획사 가운데 연습생 자리가 있는 곳
function schCastDir(s) { return s.army || typeof schPaMe !== 'function' ? [] : schPaMe(s).filter(M => M.f === 'music' && schPaDirK(M) && coTrFree(s, M.t, M.f) > 0); }
// B [[풀 기록, 까닭, 길]]: 제휴 학교의 학생이 직접 운영하는 내 회사의 눈에 띄었으면 창부터 (sch_cast_pick), 아니면 바로 판정
function schCastGo(s, B) {
  if (!tpOn(s) || !B.length) return; if (s.w.ca) schCastFin(s); const L = B.filter(([r]) => schCsOk(s, r)), F = {}; if (!L.length) return;
  for (const M of schCastDir(s)) npcSeeded(`${s.w.id}:scn:${s.t}:${M.k}:${B[0][2]}`, () => { for (const [r, why, how] of L) { const sc = schCur(s, r, 0); if (sc && (sc.pa || []).includes(M.k) && U.chance(schCsP(sc, why, how, coTier(M.t, M.f), true))) { const f = F[M.k] = F[M.k] || {}; if (!f[r.id]) f[r.id] = [sc.id, how]; tpSoulPre(s, r); } } }); // 표에서 본 값 = 들어온 사람의 값
  const q = Object.keys(F), K = L.map(([r, why, how]) => [r.id, why, how]); if (!q.length) { schCastRun(s, K, {}); return; }
  s.w.ca = { t: s.t, L: K, q, f: F, p: {} }; queueEv(s, 'sch_cast_pick', 0, { t: s.t, k: q[0] }, true);
}
function schCastSafe(s) { if (s.w.ca && (s.w.ca.t !== s.t || !hasQ(s, 'sch_cast_pick'))) schCastFin(s); }
function schCastNext(s, k, ids) { const c = s.w.ca; if (!c) return; c.p[k] = ids || []; const n = c.q.find(x => !(x in c.p)); if (n) queueEv(s, 'sch_cast_pick', 0, { t: c.t, k: n }, true); else schCastFin(s); }
function schCastFin(s) { const c = s.w.ca; delete s.w.ca; if (!c) return; const o = schCastRun(s, c.L, c.p, c.f) || {}; for (const k in o) if (o[k].length) queueEv(s, 'sch_cast_res', 0, { k, L: o[k] }, true); }
// 판정: 학생마다 — 세계 회사와 CEO가 맡은 내 회사는 큰 곳부터 몫대로 연락해 처음 받아들인 곳 하나, 직접 고른 내 회사와 겹치면 학생이 크기와 평판을 보고 고른다 (교내 연합 오디션과 같은 무게)
//   K [[학생, 까닭, 길]] · P { 열쇠: [고른 학생] } · 돌려주는 것 { 열쇠: [{ n, sc, o 'in' · 'no' · 다른 회사 이름, lv }] }
function schCastRun(s, K, P, F) {
  const out = {}, y = calY(s), H = schAgHave(s), G = new Map(), T = new Map(s.tp.L.map(r => [r.id, r])); for (const k in P) if (P[k].length) out[k] = [];
  for (const [id, why, how] of K) { const r = T.get(id); if (r && schCsOk(s, r)) { if (!G.has(id)) G.set(id, []); G.get(id).push([why, how]); } }
  const A = AGENCIES.filter(a => a.kind === 'music' && a.mkt === 'kr' && !a.off && !tpMine(s, a)).map(a => ({ k: 'ag:' + a.id, t: a.tier, a })), took = {};
  if (typeof schPaMe === 'function') for (const M of schPaMe(s)) if (M.f === 'music' && !schPaDirK(M)) A.push({ k: M.k, t: coTier(M.t, M.f), M });
  npcSeeded(`${s.w.id}:sca:${s.t}:${K.length ? K[0][2] : 0}`, () => {
    for (const [id, W] of G) {
      const r = T.get(id), sc = schCur(s, r, 0) || (r.hs && schYr(s) - r.hs[2] < 3 ? schRec(s, r.hs[0]) : null) /* v437: 이달에 문을 닫은 학교의 졸업생 */, room = c => c.M ? kidTrFree(s, c.M) > 0 : tpSeats(s, c.a) - (H[c.a.id + '.' + r.g] || 0) > 0; let w = null, how = W[0][1];
      for (const [why, h] of W) { for (const c of U.shuffle(A.slice()).sort((p, q) => q.t - p.t)) { if (!room(c) || !U.chance(schCsP(sc, why, h, c.t, !!sc && (sc.pa || []).includes(c.k)))) continue; if (c.t === 1 && !U.chance(SCH_CS.ac)) continue; w = c; how = h; break; } if (w) break; }
      const me1 = Object.keys(out).filter(k => P[k].includes(id) && sc && F && F[k] && F[k][id] && F[k][id][0] === sc.id).map(k => ({ k, M: schPaMeOf(s, k) })).filter(c => c.M && schPaDirK(c.M) && !s.army && coTrFree(s, c.M.t, c.M.f) > 0);
      if (me1.length) { const C = me1.concat(w || []); if (C.length > 1) w = U.wpick(C, c => schAudW(s, c.k).w); else w = schAudW(s, C[0].k).t > 1 || U.chance(SCH_CS.ac) ? C[0] : null; if (w && w.M && schPaDirK(w.M)) how = F[w.k][id][1]; }
      if (w && kidAskCo(s, r, w.k, w.M, H, sc, how)) w = null; // v471
      let lvT = ''; if (w && w.M) { const x = schAudTake(s, w.M, r, sc || { n: '' }, how, ['', '대회', '공연', '시험'][how] + ' 캐스팅'); lvT = coSkillsOf(x).map(q => `${SKILLS[q].n} ${lvi(x, q)}`).join(' · '); if (!out[w.k]) (took[w.k] = took[w.k] || []).push(x.name); } else if (w) schJoin(s, r, w.a, how, sc, H); if (w) schCastGr(s, r);
      for (const c of me1) out[c.k].push({ n: r.n, sc: sc.n, o: !w ? 'no' : w.k === c.k ? 'in' : schPaCoN(s, w.k) || '다른 회사', lv: w && w.k === c.k ? lvT : '' });
    }
  });
  for (const k in took) { const M = schPaMeOf(s, k), n = M ? coFName(M.t, M.f) : ''; if (n) addLog(s, `「${n}」${jo(n, '이가')} 재학생 캐스팅으로 ${josa(took[k].join(', '), '과와')} 연습생 계약을 했다.`, 'career'); }
  return out;
}
// 2월 공연에서 부른 졸업생: 창을 기다리는 동안 졸업했으니 진로를 '연습생'으로 고친다 (켄고 검수)
function schCastGr(s, r) { const h = r.hs; if (!h || !h[9] || h[2] !== calY(s) - 3) return; const x = s.people[r.id]; h[9] = schCrN('tr'); if (x && x.hs && x.hs !== h) x.hs[9] = h[9]; }
function schCastPk(s, d) {
  const c = s.w && s.w.ca, M = c && c.t === d.t && c.f[d.k] ? schPaMeOf(s, d.k) : null; if (!M || s.army || !schPaDirK(M)) return null;
  const R = s.tp.L.filter(r => c.f[d.k][r.id] && schCsOk(s, r)), by = schAudMP(s, M).sort((a, b) => b.lv - a.lv)[0]; return R.length && by ? { c, M, R, by, V: schAudV(by.id, schAudE(by.lv, 1)), free: Math.max(0, coTrFree(s, M.t, M.f)) } : null;
}
const CS_W = ['', '대회', '공연', '시험']; // 길
function schCastWy(s, c, r) { const L = c.L.filter(e => e[0] === r.id), aw = (r.aw || []).slice(-1)[0]; return [...new Set(L.map(e => e[2] === 1 ? (aw != null ? srAwLine(aw) : '대회 입상') : e[2] === 2 ? '공연에서 주목' : '시험 학과 1등'))].join(' · '); }
E({
  id: 'sch_cast_pick', cat: '재학생 캐스팅', tag: 'career', wide: true, title: s => `${calY(s)}년 ${calM(s) + 1}월 재학생 캐스팅`, cond: s => !!(s.w && schOn(s)),
  init(s, d) { if (!schCastPk(s, d)) { d.skip = true; if (s.w.ca && s.w.ca.t === d.t) schCastNext(s, d.k, []); } },
  html(s, d) { const o = schCastPk(s, d); return o ? infoTable([['회사', `${coFName(o.M.t, o.M.f)} · ${SR_SIZE[coTier(o.M.t, o.M.f)]}`], ['남은 연습생 자리', `${o.free}명`]]) : ''; },
  tbl(s, d) {
    const o = schCastPk(s, d); if (!o) return { cols: [], rows: [] }; const ys = schYr(s), v = o.V, ks = ['vocal', 'rap', 'dance', 'variety'];
    return { cols: [['n', '이름'], ['g', '성별'], ['a', '나이'], ['sc', '학교'], ['gr', '학년'], ['wy', '계기']].concat(ks.map(k => [k, SKILLS[k].n, 1]), [['lk', '외모'], ['st', '스타성']]), sort: ['a', 1], cnt: { n: '선택', max: o.free, u: '명' }, rows: o.R.map(r => {
      const x = schAudX(s, r), sc = schRec(s, o.c.f[d.k][r.id][0]) || { n: '-' }, g = ys - r.hs[2] + 1, wy = schCastWy(s, o.c, r), c = { n: [x.name, x.name + soulTag(x)], g: [gNn(x), gNn(x)], a: [pAge(s, x), `${pAge(s, x)}세`], sc: [sc.n, sc.n], gr: [g, `${g}학년`], wy: [wy, wy], lk: coCellTal(x.tal.looks), st: coCellG(grade5(v, x.tal.star, 'pot')) };
      for (const k of ks) { const l = coCellLv(v, x, k, false); potPair(c, k, l[0], l[1], potTok(v, x, k, false, v.E < SCH_AU.unk)); } return { k: r.id, by: [o.by.n], cells: c };
    }) };
  },
  form: (s, d) => { const o = schCastPk(s, d); return (o ? o.R : []).map(r => ({ k: r.id, type: 'check', label: r.n })); },
  submitT: () => '제의 보내기',
  fbtn: (s, d) => [{ t: '아무도 부르지 않음', no: 1, f: s => { schCastNext(s, d.k, []); return ''; } }],
  sim(s, d) { const o = schCastPk(s, d), v = {}; if (o) for (const r of o.R.slice(0, Math.min(2, o.free))) v[r.id] = true; return v; },
  submit(s, d, v) {
    const o = schCastPk(s, d); if (!o) { schCastNext(s, d.k, []); return {}; } const L = o.R.filter(r => v[r.id] && v[r.id] !== 'false'); if (!L.length) return { err: '제의를 보낼 학생을 골라 주세요' }; if (L.length > o.free) return { err: `남은 연습생 자리가 ${o.free}명뿐이에요` };
    addLog(s, `${L.map(r => r.n).join(', ')}에게 캐스팅 제의를 보냈다.`, 'career'); schCastNext(s, d.k, L.map(r => r.id)); return {};
  },
});
E({
  id: 'sch_cast_res', cat: '재학생 캐스팅', tag: 'career', wide: true, keepPop: true, title: s => `${calY(s)}년 ${calM(s) + 1}월 재학생 캐스팅 결과`,
  html(s, d) { const L = d.L || [], M = schPaMeOf(s, d.k); return infoTable([['들어옴', `${L.filter(z => z.o === 'in').length}명`]].concat(M ? [['남은 연습생 자리', `${Math.max(0, coTrFree(s, M.t, M.f))}명`]] : [])) + infoTable(L.map(z => [z.n, `${z.sc} · ${z.o === 'in' ? `연습생으로 들어옴${z.lv ? ' · ' + z.lv : ''}` : z.o === 'no' ? '제의를 받아들이지 않았다' : `${z.o}${jo(z.o, '을를')} 골랐다`}`])); },
  ch: () => [{ t: '확인', f: () => '' }],
});

// ── 교장의 '제휴' 탭 (schui.js SP_TAB) ──
function spPa(s, sc) {
  const y = calY(s), mus = sc.ty === 'mus', lim = schPaLim(sc), lv = schRmLv(sc, 'po') || 1, vp = tcLive(s, sc, sc.vp), on = !!(sc.dlg && sc.dlg[4]), y5 = mus ? (sc.au || []).filter(e => e[0] > y - 5).length : 0, nx = calM(s) || s.w.pay === y ? y + 1 : y;
  const co = k => { const n = schPaCoN(s, k), c = srCo(k); return c ? `<button type="button" class="tt-tn" data-src="${U.esc(c.k)}">${U.esc(n || c.n)}</button>` : U.esc(n || '-'); };
  const R = (sc.pa || []).map(k => { const V = schPaV(s, k), p = sc.pm && sc.pm[k], h = mus && p ? schPaHit(s, sc, k, Math.max(p[0], p[1] - SCH_PA.yr), y + 1) : 0; return V ? `<tr><td>${co(k)}</td><td>${SR_SIZE[V.sl.t]}</td><td>${Math.round(V.c.r || 0)}</td><td>${U.esc(V.sl.o.con || '-')}${schPaFit(sc, V.sl) ? ' · 특색 맞음' : ''}</td><td>${p ? `${p[0]}~${p[1]}년` : '-'}</td>${mus ? `<td>${h}명</td>` : ''}<td>${p && p[1] <= nx ? `<span class="cbp-tg w">${p[1]}년 1월 끝남</span>` : '이어짐'}</td></tr>` : ''; }).join('');
  const T = new Map((s.tp && s.tp.L || []).map(r => [r.id, r])), pn = id => { const r = s.people[id] || s.w.P[id] || T.get(id); return r ? r.name || r.n : ''; }, A = (sc.au || []).filter(e => e[0] > y - 5).slice().reverse().map(e => [e, pn(e[3])]).filter(e => e[1]).slice(0, 14), H = (sc.ph || []).slice().reverse();
  return spK([['제휴 회사', `${(sc.pa || []).length} / ${lim}곳`], ['교내 연합 오디션', schAudHas(sc) ? '5월 · 11월' : '없음'], ['연습생이 된 재학생', mus ? `${y5}명` : '-', mus ? '최근 5년' : ''], ['교장실', SCH_RML[lv], `회사가 보는 점수 +${Math.round((PAR.po[lv] - 1) * 100)}%`]], ' four')
    + `<div class="tt-bar"><span>${nx}년 1월 제휴 심사</span>${vp ? `<button type="button" class="btn sm${on ? '' : ' ghost'}" data-spdlg="4">${on ? '교감에게 맡김' : '직접 한다'}</button>` : '<b>직접 한다</b>'}</div>`
    + `<div class="sp-g r"><div><div class="sec-h">제휴 회사</div>${R ? `<table class="hsa-t tt-t"><tr><th>회사</th><th>크기</th><th>평판</th><th>특징</th><th>기간</th>${mus ? '<th>이번 기간 영입</th>' : ''}<th></th></tr>${R}</table>` : '<div class="empty">제휴한 회사가 없다.</div>'}<div class="sec-h">지난 제휴</div>${H.length ? `<table class="hsa-t tt-t"><tr><th>회사</th><th>기간</th><th>끝난 까닭</th></tr>${H.map(e => `<tr><td>${U.esc(e[3] || '문 닫은 회사')}</td><td>${e[0]}~${e[1]}년</td><td>${SCH_PA.why[e[4]] || '-'}</td></tr>`).join('')}</table>` : '<div class="empty">지난 제휴가 없다.</div>'}</div>`
    + `<div>${mus ? `<div class="sec-h">연습생이 된 재학생</div>${A.length ? `<div class="sp-l"><table class="hsa-t tt-t"><tr><th>해</th><th>이름</th><th>회사</th><th>길</th></tr>${A.map(([e, n]) => `<tr><td>${e[0]}년</td><td><button type="button" class="tt-tn" data-srp="${U.esc(e[3])}">${U.esc(n)}</button></td><td>${U.esc(e[4] || '-')}</td><td>${SR_AU[e[1]] || '-'}</td></tr>`).join('')}</table></div>` : '<div class="empty">아직 없다.</div>'}` : ''}</div></div>`;
}

// ═══════ v446 만난 사람의 학교 (14-10) ═══════
// 만난 사람도 세계 아이와 같은 입시 · 시험 · 공연 · 대회 · 장학금 · 졸업을 겪는다 (school.js schPpl · schEach). 풀에 있는 아이는 풀 기록이 주인이고, 풀 밖의 학생 (플레이어 회사의 연습생 · 제자)은 여기서 풀 기록과 같은 꼴로 바꿔 준다 (저장하지 않는다)
function schPOut(s) { const T = new Set(tpOn(s) ? s.tp.L.map(r => r.id) : []); return people(s, x => !T.has(x.id) && !x.hidden && (!x.mkt || x.mkt === 'kr')); } // v463: 자녀 · 형제자매도
function schPRec(s, x) {
  const w = s.w.P[x.id] || {}, sk = {}; for (const k in x.sk) sk[k] = [x.sk[k].lv, Math.max(x.sk[k].lv, x.sk[k].pot || 0)];
  return { id: x.id, n: x.name, g: x.g, by: x.by, sk, tal: x.tal, wp: w.wp != null ? w.wp : x.wp, wl: w.wl, k: x.co && x.co.role !== 'cand' && x.co.kind || 'etc', pt: x.co && x.co.part || x.part || null, ag: x.co && x.co.role !== 'cand' ? 'co' : null, hs: x.hs, aw: x.aw, out: 1 };
}
// 11월 입시: 학교가 없는 열다섯 살
function schPNew(s, y) { return schPOut(s).filter(x => !x.hs && y - x.by === 15 && x.sk && x.tal).map(x => schPRec(s, x)); }
// 대회: 소속이 없는 학생 (세계의 기획사 연습생과 같게 플레이어 회사의 연습생도 나가지 않는다)
function schPCt(s) { return schPOut(s).filter(x => { const w = s.w.P[x.id] || {}; return x.hs && !x.co && !x.coT && !x.trainee && x.rel !== '멤버' && !myMate(s, x.id) && !w.tm && !w.ag && !w.va && !w.yc && x.sk && x.tal; }).map(x => schPRec(s, x)); }
// 반년마다 (npc.js tpKidsH): 학교 수업으로 크는 몫 — 회사가 가르치는 특기는 빼고 (schLesson)
function schPLes(s, Y) {
  if (!schOn(s)) return;
  for (const x of schPOut(s)) {
    if (!x.hs || x.hs[9] != null || !x.sk || !x.tal) continue; const r = schPRec(s, x), w = wOn(s) && s.w.P[x.id]; schLesson(s, r, Y - x.by);
    if (w && w.tm && w.sk) for (const k in r.sk) { const q = w.sk[k], a = x.sk[k]; if (q && a && r.sk[k][0] > a.lv) { const n = Math.min(Math.max(q[0], q[1]), q[0] + r.sk[k][0] - a.lv); q[0] = w.kd ? n : tpR1(n); } } // v492: 활동하는 학생은 업계 기록도 (달마다 그 값으로 맞춘다 — npc.js wRealSk)
    for (const k in r.sk) { const v = r.sk[k], a = x.sk[k]; if (!a) x.sk[k] = { lv: v[0], best: v[0], last: s.t, pot: v[1], potUp: 1 }; else if (v[0] > a.lv) { a.lv = v[0]; a.best = Math.max(a.best || 0, v[0]); a.last = s.t; } }
  }
}
// 졸업할 때의 진로: 플레이어 회사 사람 → 연습생 · 업계 활동, 나머지는 세계 아이와 같게
function schCrWho(s, r, id, T, C) {
  const x = s.people[id], w = s.w.P[id], c = x && x.co; if (c && c.role !== 'cand') return c.role === 'tr' ? 'tr' : 'ind';
  if (T[id] === r) return schCareer(s, r, C);
  if (r.tm || w && (w.tm || w.sj || w.ps || w.va || w.yc) || x && (x.rel === '멤버' || myMate(s, id))) return 'ind'; if (x && x.trainee) return 'tr'; // 연습생 동기는 x.ind도 있다 (npc.js tpMate)
  return x && x.ind ? 'ind' : schCrUW(x ? { hs: r.hs, wp: w && w.wp != null ? w.wp : x.wp } : r);
}

// ── 플레이어의 캐스팅 ── 대회 입상 (why 상 차례) · 공연의 주목 ('sh') · 시험 학과 1등 ('ex'): 세계 아이와 같은 몫 (schCsP)으로 기획사 하나가 학교로 연락한다. 반년에 한 번
//   sc 그 일이 있던 학교 (졸업 공연은 졸업식 뒤라 '지금 다니는 학교'가 없다). 한 번이라도 가수로 데뷔했으면 오지 않는다
function schMeCs(s, why, how, sc) {
  if (!sc) sc = (meSchNow(s) || {}).sc; const a = age(s), A = TP.age.idol; if (!sc || !tpOn(s) || s.flags.musicDebutY || s.edu.csT != null && s.t - s.edu.csT < 6 || a < A[0] || a > A[1] || idolBlock(s) || agencyContract(s) || ['idol', 'band', 'solo'].some(k => trackOn(s, k)) || hasQ(s, 'sch_cast_me')) return;
  const H = schAgHave(s), g = me(s).g, L = U.shuffle(AGENCIES.filter(c => c.kind === 'music' && c.mkt === 'kr' && !c.off && !tpMine(s, c) && !agCut(s, c.id))).sort((p, q) => q.tier - p.tier);
  const c = L.find(c => tpSeats(s, c) - (H[c.id + '.' + g] || 0) > 0 && U.chance(schCsP(sc, why, how, c.tier, (sc.pa || []).includes('ag:' + c.id)))); if (!c) return;
  s.edu.csT = s.t; queueEv(s, 'sch_cast_me', 0, { ag: c.id, how, sc: sc.id });
}
// 플레이어가 기획사 연습생 계약을 한 순간 학교의 기록에 (how: search.js SR_AU — 말이 없으면 기획사 오디션)
//   sid: 그 오디션 · 공연 · 대회가 있던 학교 (계약 전에 전학했어도 그 학교의 기록에)
function schMeAu(s, agId, how, sid) { const sc = sid && s.w && s.w.S && s.w.S[sid] || (meSchNow(s) || {}).sc, a = AG[agId]; if (!sc || !a) return; (sc.au = sc.au || []).push([calY(s), how == null ? 4 : how, a.id, s.me, a.n]); schAgPt(s, me(s)); }
E({
  id: 'sch_cast_me', cat: '재학생 캐스팅', tag: 'career', title: '학교로 온 연락', bg: 'schoolgate',
  cond: (s, d) => !!(d && AG[d.ag]) && !AG[d.ag].off && !s.flags.musicDebutY && !trackOn(s, 'idol'),
  text: (s, d) => { const a = AG[d.ag]; return `${a.n}에서 학교로 연락이 왔다. ${['', '대회에서 상을 받은 무대를', '교내 공연의 무대를', '학과 1등을 한 실기 시험을'][d.how]} 보고 연습생으로 데려가고 싶다고 한다.\n\n오디션 없이 바로 연습생 계약을 맺을 수 있다. 연습생 계약은 ${trContractText(s)}.`; },
  ch: (s, d) => { const a = AG[d.ag], no = agencyContract(s); return [
    { t: '계약서를 받아 본다', ok: s => !agencyContract(s), h: no ? contractWhy(s) : `${SR_SIZE[a.tier] || ''} · 정산 비율과 데뷔 뒤 계약 기간을 협상할 수 있다`, f: s => startNego(s, { kind: 'idol', ag: a.id, agN: a.n, months: 84 + coLongC(a), cut: a.cut, trC: trContractText(s), schH: d.how, schI: d.sc, lev: U.clamp((idolAudP(s, a) - 0.5) * 0.8 + 0.15, 0.05, 0.6) }) },
    { t: '거절한다', no: 1, f: () => `${a.n}의 연습생 제안을 거절했다.` }]; },
});
