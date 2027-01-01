// ───── v432 (14-9): 방학 연수 · 급식 · 시설 관리 · 학생 만족도 (기획-v432.md) ─────
// 사용자 (2026-12-24): "행정 직원을 두되 … 요리사, 영양사 등으로 ㄱㄱ (학생 만족도에 영향)" → (2026-12-25) 쓸 특기가 없어 "그냥 예산만으로" · "세계 학교도 나랑 똑같이"
// 학교 기록의 새 칸: st 학생 만족도 (0~100) · st0 지난해 값 · sm { d 연수 방향 (SM_K의 열쇠 · 'mix'), nx { 선생님: 연수 } 다음 방학에 보낼 사람 } · rm의 셋째 칸 교실이 닳은 정도 (0~100, 없으면 0)
//   예산 bd의 새 항목 (schpl.js SCH_BD): tr 연수 · ml 급식 · mt 시설 관리 / 사람 기록 tv [마지막 연수를 다녀온 달 (해 × 12 + 달), 관리자 연수를 받은 수]
// SM: n 예산 단계마다 방학에 보내는 수 · b 연수로 느는 양 (연습량) [교수법, 전공, 업계 현장, 관리자] · s 함께 조금 느는 양 · ad 관리자 연수가 승진 점수에 더하는 값 [하나에, 모두] · y 이 햇수 안에 다녀온 사람은 뒤로
const SM = { n: [0, 1, 2, 4, 6], b: [50, 50, 65, 45], s: 18, ad: [3, 6], y: 3 };
const SM_K = { ed: '교수법', mj: '전공', ad: '관리자' };
// 세계 교장의 성향마다 연수의 무게 [교수법, 전공, 관리자]
const SM_TD = { tr: [2.2, 1.2, 0.8], st: [0.8, 2.2, 1], lo: [1.2, 1.2, 0.6], ag: [1, 2.2, 1.2], ql: [1.3, 2.4, 0.7], td: [0.9, 2, 1], sf: [1.6, 1, 1.4], lg: [1.5, 1.5, 1.8] };
// WR 교실이 닳는 것 (한 해): b 일반 교실 · f 교무실과 교장실 · x 실습실 [바탕, 한 주를 꽉 채워 쓰면 더] (제곱으로) · m 수준 배수 · k 시설 관리 예산 단계마다 돌보는 양 · old 이만큼 닳으면 '노후' · to 한 단계 내려가거나 급히 고친 뒤
//   em 급히 고치는 값 (만드는 데 든 값의 몫) · r 미리 고치는 값 (만드는 데 든 값 × 닳은 만큼의 몫) · r0 미리 고칠 수 있는 정도 · bad 다 닳은 교실의 수업 · au 세계 교장이 고치는 정도 · ca 세계 학교가 남는 돈으로 고치는 정도
const WR = { b: 10, f: 8, x: [6, 8], m: [0, 1, 1.15, 1.3], k: [2, 7, 12, 19, 27], old: 60, to: 30, em: 0.15, r: 0.12, r0: 20, bad: 0.9, au: 65, ca: 40 };
// ST 학생 만족도: b 바탕 · ml 급식 단계마다 · rm 교실 [기준 수준, 한 단계에, 다 닳았으면] · cs 한 반 인원 [기준, 한 명에, 한도] · ov 업무가 과중한 선생님 [모두 과중하면, 지수] · sj 장학금 단계마다 · mv 한 해에 목표 쪽으로 · at 가고 싶은 마음 [가장 클 때, 지수] · up · dn 수업 집중
const ST = { b: 55, ml: [-14, -6, 0, 6, 12], rm: [1.8, 6, 20], cs: [25, 0.8, 10], ov: [20, 1.5], sj: [-4, -2, 0, 3, 6], mv: 0.6, at: [6, 1.6], up: 0.04, dn: 0.06, W: [[0, '매우 낮음'], [30, '낮음'], [45, '보통'], [65, '높음'], [80, '매우 높음']] };

// ── 학생 만족도 ──
function schStu(s, sc) { return sc.st != null ? sc.st : Math.round(U.clamp(schStuG(s, sc), 0, 100)); }
function schStuW(v) { let w = ''; for (const [n, t] of ST.W) if (v >= n) w = t; return w; }
// 지금 형편이 가리키는 값의 몫 [[이름, 형편, 값] …]
function schStuP(s, sc) {
  const b = schBd(sc), ld = Object.values(ttR(s, sc).ld), n = ld.length || 1, ov = ld.filter(e => e[0] + e[1] > TT.cap).length, L = sc.rm.filter(e => e[0] !== 'of' && e[0] !== 'po'), a = L.reduce((x, e) => x + e[1], 0) / Math.max(1, L.length), w = L.reduce((x, e) => x + (e[2] || 0), 0) / Math.max(1, L.length), old = L.filter(e => (e[2] || 0) >= WR.old).length;
  const c = schRmCs(s, sc), sj = schSj(sc), N = schLfN(s)[sc.id] || [0, 0, 0, 0], dm = sc.dm ? [['기숙사', `${N[3]}명 · ${SCH_RML[sc.dm[1]]} · ${schBdLv('dm', schLfB(sc).dm)}`, (DM.st[0][sc.dm[1]] + DM.st[1][schLfB(sc).dm]) * N[3] / Math.max(1, N[0])]] : []; // v433 (schdm.js)
  return [['급식', schBdLv('ml', b.ml), ST.ml[b.ml]], ['교실', `평균 ${a.toFixed(1)}단계${old ? ` · 노후 ${old}실` : ''}`, (a - ST.rm[0]) * ST.rm[1] - ST.rm[2] * w * w / 1e4], ['한 반 인원', `${Math.round(c)}명`, U.clamp((ST.cs[0] - c) * ST.cs[1], -ST.cs[2], ST.cs[2])], ['선생님의 업무', ov ? `과중 ${ov}명` : '과중 없음', -ST.ov[0] * Math.pow(ov / n, ST.ov[1])], ['장학금', schBdLv('sj', sj), ST.sj[sj]]].concat(dm);
}
function schStuG(s, sc) { return schStuP(s, sc).reduce((a, e) => a + e[2], ST.b); }
// 다니는 학생의 한 반 평균
function schRmCs(s, sc) { const n = (schLfN(s)[sc.id] || [0])[0], k = tcClsN(sc); return n && k ? n / k : schPl(sc).cs; }
const LF_N = new WeakMap(); function schLfN(s) { const e = LF_N.get(s.w); if (e && e[0] === s.t) return e[1]; const N = schMoStu(s, schYr(s)); LF_N.set(s.w, [s.t, N]); return N; } // 같은 달에는 한 번만 센다
// 55가 기준: 가고 싶은 마음 (school.js schOpts) · 수업 집중 (schtt.js ttLm)
function schStuD(sc) { const d = sc.st == null ? 0 : sc.st - ST.b; return d / (d < 0 ? ST.b : 100 - ST.b); } // −1 ~ 1 (켄고 검수: 아래쪽도 45로 나눠 한도를 넘었다)
function schStuA(sc) { const d = schStuD(sc); return Math.sign(d) * ST.at[0] * Math.pow(Math.abs(d), ST.at[1]); }
function schStuM(sc) { const d = schStuD(sc); return 1 + Math.sign(d) * (d < 0 ? ST.dn : ST.up) * Math.pow(Math.abs(d), ST.at[1]); }

// ── 교실이 닳는다 ──
// 교실마다 한 주에 쓰는 시간 (schui.js spUse와 같은 자리)
function schRmH(s, sc) { const E = spUse(ttR(s, sc)), K = {}; return sc.rm.map(([k]) => { K[k] = (K[k] || 0) + 1; return E.o[k + '.' + K[k]] || 0; }); }
function schRmWv(sc, e, h) { const k = e[0], x = h / SCH_RMC.w, v = k === 'cr' ? WR.b : SCH_RM[k].fix ? WR.f : WR.x[0] + WR.x[1] * x * x; return Math.round(v * WR.m[e[1]] - WR.k[schLfB(sc).mt]); } // 한 해에 더 닳는 정도 (줄면 음수)
function schLfB(sc) { const b = schBd(sc); return sc.br ? schBdBr(b, sc) : b; }
function schRmVal(e) { const R = SCH_RM[e[0]]; return (R.c || R.u[0]) + (e[1] > 1 ? R.u[0] : 0) + (e[1] > 2 ? R.u[1] : 0); }
function schRmRepW(e) { return Math.max(30, Math.round(schRmVal(e) * WR.r * (e[2] || 0) / 1000) * 10); }
function schRmOld(e) { return (e[2] || 0) >= WR.old; }
function schRmRep(s, sc, i) { const e = sc.rm[i]; if (!e || (e[2] || 0) < WR.r0) return '고칠 것이 없다'; const w = schRmRepW(e), y = schRmWhy(sc, w, 1); if (y) return y; schRmPay(sc, w); e.length = 2; schRmNew(s); return ''; }
// 세계 학교가 남는 돈으로 하는 시설 보수 (schop.js rp — 만 원): 많이 닳은 (ca) 교실만
function schRmCare(sc, w) { const ok = e => (e[2] || 0) > WR.ca, n = sc.rm.reduce((a, e) => a + (ok(e) ? schRmVal(e) * WR.r * e[2] / 100 : 0), 0); if (!n || w <= 0) return; const q = 1 - Math.min(1, w / n); for (const e of sc.rm) if (ok(e)) { const v = Math.round(e[2] * q); if (v) e[2] = v; else e.length = 2; } }
// 2월 (졸업 · 명성 뒤, 학교 돈을 셈하기 앞 — 지난 학년도의 예산으로. 급히 고친 값이 지난 학년도 장부에 들어간다)
function schLfY(s) {
  for (const sc of Object.values(s.w.S)) {
    if (!sc.rm || !sc.mo || !schGrN(sc, calY(s) - 1)) continue; const H = schRmH(s, sc), D = [], F = []; let em = 0;
    sc.rm.forEach((e, i) => {
      const v = U.clamp((e[2] || 0) + schRmWv(sc, e, H[i]), 0, 100), nm = SCH_RM[e[0]].n; if (v) e[2] = v; else e.length = 2; if (v < 100) return;
      if (e[1] > 1) { e[1]--; e[2] = WR.to; D.push(nm); } else if (!sc.br) { const w = Math.round(schRmVal(e) * WR.em); sc.mo[0] -= w; sc.rc = (sc.rc || 0) + w; em += w; e[2] = WR.to; F.push(nm); }
    });
    if (D.length) schOpNews(s, sc, `낡은 교실의 수준이 한 단계 내려갔다 (${[...new Set(D)].join(' · ')}).`); if (F.length) schOpNews(s, sc, `못 쓰게 된 교실을 급히 고쳤다 (${[...new Set(F)].join(' · ')} — ${spWon(em)}).`);
    const g = U.clamp(schStuG(s, sc), 0, 100), t = sc.st; sc.st0 = t != null ? t : Math.round(g); sc.st = Math.round(t != null ? t + (g - t) * ST.mv : g);
  } SCH_LM.delete(s.w);
}
function schLfEnsure(s) { if (!schOn(s) || !s.w.sf || !s.w.tcv) return; for (const sc of Object.values(s.w.S)) if (sc.st == null && sc.rm) sc.st = sc.st0 = Math.round(U.clamp(schStuG(s, sc), 0, 100)); }

// ── 방학 연수 (1월 · 8월) ──
function schSmN(sc) { return SM.n[schLfB(sc).tr]; }
// 갈 수 있는 사람: 그 학교에서 가르치는 사람과 교감 (기간제 · 플레이어 교장은 빼고)
function schSmL(s, sc) { const o = tcAT(s, sc).filter(([i, x]) => !x.tp && !(sc.gt && sc.gt[0] === i)), v = tcLive(s, sc, sc.vp); if (v && !o.some(e => e[0] === sc.vp)) o.push([sc.vp, v]); return o; }
// 그 연수로 느는 특기 [[특기, 연습량] …] · 업계 현장 연수인가 (제휴 회사가 있는 학교의 전공 선생님)
function schSmFld(sc, r) { return (sc.pa || []).length > 0 && r.sck !== 'study'; }
function schSmK(sc, r, k) { return k === 'ed' ? [['edu', SM.b[0]]] : k === 'mj' ? [[teachSk(r.sck), schSmFld(sc, r) ? SM.b[2] : SM.b[1]]] : [['biz', SM.b[3]], ['edu', SM.s]]; }
function schSmT(sc, r, k) { return k === 'mj' && schSmFld(sc, r) ? '업계 현장' : SM_K[k]; }
function schSmAt(s) { return calY(s) * 12 + calM(s); }
function schSmGo(s, sc, r, k) {
  const my = r.id === s.me, p = my ? me(s) : { tal: wTalR(s, r), by: r.by }; for (const [q, n] of schSmK(sc, r, k)) { if (my) { if (!has(p, q)) learnSkill(s, p, q); practice(s, p, q, n); continue; } if (!r.sk[q]) r.sk[q] = [U.int(3, 12), U.int(35, 75)]; wGrow(s, r.sk[q], q, n, 1, p); }
  if (!my) tcSyn(s, r); /* v439 */ const x = my ? s.tracks.teacher.r : r, v = x.tv || [0, 0]; x.tv = [schSmAt(s), v[1] + (k === 'ad' ? 1 : 0)];
}
// 저절로 고르기: 방향 d ('mix'면 성향의 무게) · 아직 자랄 데가 많은 사람부터, 다녀온 지 얼마 안 된 사람은 뒤로
function schSmPick(s, sc, n, d, W, out) {
  const at = schSmAt(s), y = calY(s), C = []; for (const [id, r] of schSmL(s, sc)) {
    if (out.has(id) || y - r.by >= SCH.ta[1] - 3) continue; const room = q => { const v = r.sk && r.sk[q]; return v ? Math.max(0, 1 - v[0] / Math.max(1, v[1])) : 0.4; }, tv = r.tv && r.tv[0] ? (at - r.tv[0] < SM.y * 12 ? 0.25 : 1) : 1.2, up = id === sc.vp || spDhN(sc, id) || tcYrs(s, r) >= 8;
    for (const k in SM_K) { if (d !== 'mix' && d !== k || k === 'ad' && !up) continue; const w = d === 'mix' ? W[Object.keys(SM_K).indexOf(k)] : 1, a = k === 'ad' ? 0.35 / (1 + (r.tv ? r.tv[1] : 0)) : room(schSmK(sc, r, k)[0][0]); C.push([id, k, r, w * a * tv * U.fl(0.7, 1.3)]); }
  }
  C.sort((a, b) => b[3] - a[3] || (a[0] < b[0] ? -1 : 1)); const o = []; for (const e of C) { if (o.length >= n) break; if (o.some(x => x[0] === e[0])) continue; o.push(e); } return o;
}
function schSmRun(s) {
  const at = schSmAt(s); if (s.w.smt === at) return; s.w.smt = at;
  npcSeeded(`${s.w.id}:sm:${at}`, () => {
    for (const sc of Object.values(s.w.S)) {
      const M = sc.sm || {}, my = schPrMine(s, sc), td = my ? (sc.dlg && sc.dlg[3] ? schSmTd(s, sc) : null) : schTdP(s, sc), n = schSmN(sc), W = SM_TD[td] || SM_TD.sf, L = [], O = {}; if (!n) { if (my) delete M.nx; continue; }
      if (my && M.nx) { const A = schSmL(s, sc); for (const id in M.nx) { const e = A.find(x => x[0] === id); if (e && L.length < n) L.push([id, M.nx[id], e[1]]); } delete M.nx; }
      L.push(...schSmPick(s, sc, n - L.length, my && !td ? M.d || 'mix' : 'mix', W, new Set(L.map(e => e[0])))); for (const [id, k, r] of L) { schSmGo(s, sc, r, k); (O[schSmT(sc, r, k)] = O[schSmT(sc, r, k)] || []).push(id === s.me ? '플레이어' : srNm(r)); }
      if (L.length) schOpNews(s, sc, `${calM(s) ? '여름' : '겨울'} 방학 연수를 다녀왔다. ${Object.keys(O).map(k => `${k} 연수 ${O[k].join(' · ')}`).join(' / ')}`);
    }
  }); SCH_LM.delete(s.w);
}
function schSmTd(s, sc) { const v = tcLive(s, sc, sc.vp); return v ? wcoTdOf(s, v) : null; }
// 승진 점수에 더하는 값 (teacher.js tcScore)
function schSmAd(r) { return r.tv ? Math.min(SM.ad[1], r.tv[1] * SM.ad[0]) : 0; }
// 다음 방학 (표시용)
function schSmNx(s) { const m = calM(s); return m < 1 ? `${calY(s)}년 8월` : m < 8 ? (m === 7 ? `${calY(s) + 1}년 1월` : `${calY(s)}년 8월`) : `${calY(s) + 1}년 1월`; }
