// ───── v430 (14-9): '낙하산' — 함께 있던 후보보다 확실히 못한 사람을 뽑거나 올리면 소문이 난다 (기획-v430.md) ─────
// 사용자 (2026-12-24): 학교에 작게 · "다른 회사에도 적용했으면 좋겠음"
// 추천 꼬리표가 아니라 실제 실력 차이로 본다. 가족 · 가까운 사람이면 조금만 못해도 소문이 나고 더 크다. 후보가 한 사람뿐이면 아니다
// NP: thr 문턱 (가장 나은 후보와의 차이) [남남, 가까운 사람, 가족] · lo 남남은 뽑힌 사람의 점수가 이보다 낮을 때만 · big 남남이라도 이만큼 차이 나면 언제나
//   m 차이가 클수록 [이만큼 더 벌어질 때마다, 곡선, 더하는 몫 끝] · ts 교사 만족도 · np 남는 소문 · fm 학교 명성 · rep 회사 평판 · aff 같은 팀 직원의 호감 · me 플레이어의 평판 (본부장일 때) — 모두 [남남, 가까운, 가족]
//   dk 소문이 해마다 남는 몫 · rl 이사장이 밀었을 때 교장과의 사이 · tl 교장이 밀었을 때 교사들이 보는 마음 · af 가까운 사람으로 볼 호감 [처음 뽑을 때, 이미 함께 일할 때] · cd 회사 한 팀에 다시 소문이 나기까지 (달)
//   push 이사장 · 대표가 예전에 함께 일한 사람이 (확실히 못한데) 후보에 있을 때 미는 확률 · solo 그런 사이가 아니어도 마음대로 고르는 확률 (성향마다) · wr 세계 회사의 평판
const NP = { thr: [16, 10, 8], lo: 55, big: 24, m: [15, 1.5, 0.5], ts: [5, 9, 14], np: [4, 7, 10], fm: [1, 2, 3.5], rep: [1, 2, 3.5], aff: [4, 8, 12], me: [0.5, 1.5, 2.5], dk: 0.6, rl: -2, tl: -3, af: [65, 75], cd: 6, push: { tr: 0.15, st: 0.6, lo: 0.3, ag: 0.5, ql: 0, td: 0.45, sf: 0.35, lg: 0.15 }, solo: { tr: 0, st: 0.04, lo: 0.06, ag: 0.05, ql: 0, td: 0.05, sf: 0.01, lg: 0 }, wr: 6 };
const NP_FAM = ['배우자', '자녀', '형제자매', '엄마', '아빠', '친척'];

// ── 가까운 사람 ──
// 지난 일 기록에서 일한 곳 [[곳, 시작, 끝] …] — 학교는 번호로, 회사는 이름으로 (직업 이름뿐인 줄은 곳이 아니다)
function npPl(s, r) {
  const o = [], N = npCoNames(s), add = (k, a, b) => { if (k) o.push([k, a, b]); }, co = (t, a, b) => { for (const n of N) if (t && t.startsWith(n + ' ')) { add('c:' + n, a, b); return; } };
  for (const e of r.th || []) { if (e.length >= 5 && e[2] !== '') add('s:' + e[4], e[0], e[1]); else if (e.length === 4 && e[2] && e[2] !== '학원 강사') add('c:' + e[2], e[0], e[1]); else if (e[4]) { const c = Object.values(s.w.S || {}).find(x => e[4] === `${x.n} 이사장`); if (c) add('s:' + c.id, e[0], e[1]); else co(e[4], e[0], e[1]); } }
  if (r.sct) add('s:' + r.sct, r.scy, 9999); if (r.ps) { if (r.ps[3] === 'sch') add('s:' + r.ps[4], r.ps[0], 9999); else co(r.ps[1], r.ps[0], 9999); } return o;
}
const NP_CN = { k: '', L: [] };
function npCoNames(s) { const k = [s.w.id, calY(s), Object.keys(s.w.C || {}).length].join(); if (NP_CN.k !== k) { NP_CN.k = k; const S = new Set(); for (const c in s.w.C || {}) { const sl = wcoSlot(c); if (sl && sl.n) S.add(sl.n); } NP_CN.L = [...S].sort((a, b) => b.length - a.length); } return NP_CN.L; }
// a가 정하는 사람, b가 뽑힌 사람: 2 가족 · 1 가까운 사람 · 0. cur 지금 그 학교 · 회사 (거기서 함께 일한 것은 치지 않는다) · old 이미 함께 일하는 사이
function npRel(s, a, b, cur, old) {
  if (a === s.me) { const p = s.people[b]; return !p || p.hidden /* 플레이어가 모르는 사람 */ ? 0 : NP_FAM.includes(p.rel) ? 2 : (p.aff || 0) >= NP.af[old ? 1 : 0] ? 1 : 0; }
  const x = s.w.P[a], y = s.w.P[b]; if (!x || !y || a === b) return 0; const A = npPl(s, x); return npPl(s, y).some(q => q[0] !== cur && A.some(p => p[0] === q[0] && Math.min(p[2], q[2]) - Math.max(p[1], q[1]) >= 1)) ? 1 : 0;
}
// 소문의 크기 (0이면 없음): rel 사이 · gap 가장 나은 후보와의 차이 · v 뽑힌 사람의 점수
function npMul(rel, gap, v) { const t = NP.thr[rel]; if (gap < t || !rel && gap < NP.big && v >= NP.lo) return 0; const M = NP.m; return 1 + Math.min(M[2], M[2] * Math.pow((gap - t) / M[0], M[1])); }

// ── 학교 (teacher.js tcRec이 정한 뒤) ──
// 순수한 점수 (흔들림 · 성향 없이): 채용은 가르치는 실력 · 경력 · 평가, 승진은 승진 점수
function npSchV(s, r, k, H) { return H ? (r.id === s.me ? tcMeHSc(s, k) : tcHSc(s, r, k)) : r.id !== s.me && !r.sct ? tcScoreF(s, r) : tcScore(s, r); }
// 이사장이 예전에 함께 일한 사람을 민다 (드물게 — 확실히 못한 사람이 있을 때만). → L의 한 줄 또는 null
function npPush(s, sc, L, H) {
  const ow = schOwR(s, sc), td = ow && wcoTdOf(s, ow); if (!td || !NP.push[td] || L.length < 2) return null; const V = L.map(e => npSchV(s, e[0], e[2], H)), m = Math.max(...V), O = L.filter((e, i) => e[0].id !== s.me && m - V[i] >= NP.thr[1]), C = O.filter(e => npRel(s, ow.id, e[0].id, 's:' + sc.id));
  if (C.length) return U.chance(NP.push[td]) ? C[0] : null; const D = O.filter(e => { const v = V[L.indexOf(e)]; return npMul(0, m - v, v); }); return D.length && U.chance(NP.solo[td]) ? D[0] : null;
}
// L 후보, w 정해진 한 줄, a 교장이 추천한 한 줄. 소문이 났으면 크기를 돌려준다
// G: 미리 센 [차이, 점수] (새 학교의 첫 교장 — 자리에 앉은 뒤에는 점수의 뜻이 달라진다)
function npGap(s, L, w, H) { const V = L.map(e => npSchV(s, e[0], e[2], H)), v = V[L.indexOf(w)]; return [Math.max(...V) - v, v]; }
function npSch(s, sc, L, w, a, H, G) {
  if (L.length < 2 || !sc.T) return 0; const [gap, v] = G || npGap(s, L, w, H), pr = sc.pr && sc.pr[0], ow = schOwR(s, sc) || (schOwMe(s, sc) ? { id: s.me } : null); let by = w === a && pr ? pr : ow ? ow.id : pr, rel = by ? npRel(s, by, w[0].id, 's:' + sc.id, !H) : 0; if (schOwMe(s, sc) && by !== s.me) { const z = npRel(s, s.me, w[0].id, null, !H); if (z > rel) { rel = z; by = s.me; } } /* v439: 교장이 먼저 추천했어도 이사장의 가족 · 가까운 사람이면 그렇게 본다 */ const q = npMul(rel, gap, v); if (!q) return 0;
  schTsUp(s, sc, -NP.ts[rel] * q); sc.np = Math.max(-25, Math.round((sc.np || 0) - NP.np[rel] * q)); sc.fm = Math.round(Math.max(0, sc.fm - NP.fm[rel] * q) * 10) / 10; if (w === a && pr) sc.tl = Math.max(-10, (sc.tl || 0) + NP.tl); else if (pr && a) schRlUp(s, sc, NP.rl);
  TC_RC.np = (TC_RC.np || 0) + 1; TC_RC.last = { sc: sc.id, rel, gap, by };
  const n = srNm(w[0]), wh = by === s.me ? '' : pr && by === pr ? `${srNm(tcLive(s, sc, pr))} 교장` : tcOwN(s, sc); schOpNews(s, sc, rel === 2 ? `가족인 ${josa(n, '을를')} 자리에 앉혔다는 '낙하산' 소문이 크게 번졌다.` : rel ? `${wh ? `${josa(wh, '과와')} ` : ''}가까운 ${josa(n, '이가')} 실력에 비해 자리를 얻었다는 '낙하산' 소문이 돌았다.` : `${H ? '새로 뽑힌' : '자리에 오른'} ${josa(n, '이가')} 다른 후보보다 많이 못 미친다는 '낙하산' 소문이 돌았다.`);
  return q;
}
// 이사장이 교장을 임명할 때 (teacher.js tcPosts · tcadm.js tcPrFill): L 후보 (점수 차례) → 뽑힌 한 줄. 플레이어가 맨 앞이면 그대로 (자리를 비워 두고 묻는다)
function npPr(s, sc, L) { let w = L[0]; if (w[0].id === s.me) return w; w = npPush(s, sc, L, 0) || w; if (!sc.pu) /* v511: 공립은 교육청이 점수순으로 발령한다 */ npSch(s, sc, L, w, null, 0); return w; }
function npNow(sc) { return sc.np || 0; }

// ── 회사 (플레이어가 대표) ──
// 지원자의 점수 (본부장 추천과 같은 식, 흔들림 없이 — lead.js dvHireRec)
function npStV(s, x, ks) { const L = ks.filter(k => has(x, k)); return (L.length ? lv(x, L[0]) + (L[1] ? (lv(x, L[1]) - lv(x, L[0])) * 0.3 : 0) : 0) + (45 - Math.min(45, pAge(s, x))) * 0.3; }
function npVs(s, d) { const ks = coJobKs(d.job, d.k, d.f), o = Object.assign({}, d.nv); for (const id of d.ids || []) if (s.people[id] && o[id] == null) o[id] = [npStV(s, s.people[id], ks), npRel(s, s.me, id)]; return o; }
// 그 창이 끝날 때 한 번: 뽑은 사람 가운데 가장 못한 사람과 끝내 안 뽑은 사람 가운데 가장 나은 사람. → 결과 글에 붙일 말
function npCoEnd(s, d, NV, PK) {
  const t = coT(s), no = Object.keys(NV).filter(i => !PK.includes(i)).map(i => NV[i][0]), P = PK.filter(i => NV[i]); if (!no.length || !P.length) return ''; const m = Math.max(...no); let b = null;
  for (const i of P) { const q = npMul(NV[i][1], m - NV[i][0], NV[i][0]); if (q && (!b || q * NP.rep[NV[i][1]] > b[1] * NP.rep[b[2]])) b = [i, q, NV[i][1]]; } return b ? npCoHit(s, t, d.f, d.job, b[0], b[1], b[2], 0) : '';
}
// v471 연습생: 가족 · 가까운 사람을 뽑았을 때만. 점수는 지원자 표에 보이는 값 (company.js ceoVis). 소문이 나면 그 분야의 평판 · 다른 연습생의 호감
function npTrEnd(s, t, f, NV, PK) {
  const no = Object.keys(NV).filter(i => !PK.includes(i)).map(i => NV[i][0]), P = PK.filter(i => NV[i] && NV[i][1]); if (!no.length || !P.length) return ''; const m = Math.max(...no); let b = null;
  for (const i of P) { const q = npMul(NV[i][1], m - NV[i][0], NV[i][0]); if (q && (!b || q > b[1])) b = [i, q, NV[i][1]]; } return b ? npTrHit(s, t, f, b[0], b[1], b[2]) : '';
}
function npTrHit(s, t, f, id, q, rel) {
  const F = t.f[f], C = t.npCd = t.npCd || {}, key = 'tr:' + f; if (!F || C[key] > s.t) return ''; C[key] = s.t + NP.cd; F.rep = U.clamp(F.rep - NP.rep[rel] * q, 0, 100);
  for (const x of coTrainees(s, null, f)) if (x.id !== id) x.aff = Math.max(0, Math.round((x.aff || 0) - NP.aff[rel] * q)); const n = s.people[id].name;
  return ' ' + (rel === 2 ? `가족인 ${josa(n, '을를')} 연습생으로 뽑았다는 '낙하산' 소문이 업계에 퍼졌다.` : `가까운 ${josa(n, '을를')} 실력에 비해 연습생으로 뽑았다는 '낙하산' 소문이 돌았다.`);
}
// 권했을 때 견줄 또래: 그 회사의 같은 꿈 연습생 (두 살 안팎), 없으면 같은 크기 세계 회사의 연습생. 점수의 평균 (없으면 null)
function npPeer(s, t, f, r) {
  const y = calY(s), near = q => Math.abs(q.by - r.by) <= 2, A = coTrainees(s, r.k, f).filter(x => x.id !== r.id && near(x)), V = A.length ? A.map(x => ceoVis(s, x, true)) : s.tp.L.filter(q => q.ag && q.id !== r.id && q.k === (r.k === 'band' ? 'idol' : r.k) && near(q) && AG[q.ag] && AG[q.ag].tier === coTier(t, f)).slice(0, 40).map(q => npTrV(s, q));
  return V.length ? V.reduce((a, b) => a + b, 0) / V.length : null;
}
function npTrV(s, r) { const x = schAudX(s, r); x.co.kind = r.k; x.co.f = RC_KF[r.k] || 'music'; if (r.pt) x.co.part = r.pt; return ceoVis(s, x, true); }
// 소문: 같은 팀 (사무실) 직원의 호감 · 그 분야의 평판. up 승진인가 · dv 본부장 승진이면 그 본부 (그 본부에 든 팀의 직원)
function npCoHit(s, t, f, job, id, q, rel, up, dv) {
  const F = t.f[f], tm = coTeamOf(job), y = job !== 'hd' && CO_TEAM_ORD.includes(tm) ? coTms(s, t, f, tm).find(z => z.L.some(x => x.id === id)) : null, key = [job, f, dv || y && y.rid || ''].join(':'), C = t.npCd = t.npCd || {}; if (!F || C[key] > s.t) return ''; C[key] = s.t + NP.cd; for (const k in C) if (C[k] <= s.t) delete C[k];
  F.rep = U.clamp(F.rep - NP.rep[rel] * q, 0, 100); const T = (y ? y.L : coStaff(s, null, f).filter(x => job === 'hd' ? dvOfX(t, f, x) === dv : coTeamOf(x.co.job) === tm)).filter(x => x.id !== id && !x.co.hdv); for (const x of T) x.aff = Math.max(0, Math.round((x.aff || 0) - NP.aff[rel] * q)); const n = s.people[id].name;
  return ' ' + (rel === 2 ? `가족인 ${josa(n, '을를')} ${up ? '올렸다' : '뽑았다'}는 '낙하산' 소문이 업계에 퍼졌다.` : rel ? `가까운 ${josa(n, '을를')} 실력에 비해 ${up ? '올렸다' : '뽑았다'}는 '낙하산' 소문이 돌았다.` : `${up ? '팀에 더 나은 사람이 있었는데' : '더 나은 지원자가 있었는데'} ${josa(n, '을를')} ${up ? '올렸다' : '뽑았다'}는 '낙하산' 소문이 돌았다.`);
}
// 대표가 직접 올릴 때 (팀장 · 본부장): L 함께 있던 사람들 · x 오른 사람 · V 점수
function npCoUp(s, t, f, job, L, x, V, dv) { const A = L.filter(z => z !== x); if (!A.length) return ''; const m = Math.max(...A.map(V)), v = V(x), rel = npRel(s, s.me, x.id, null, 1), q = npMul(rel, m - v, v); return q ? npCoHit(s, t, f, job, x.id, q, rel, 1, dv) : ''; }
// 플레이어가 세계 회사의 본부장일 때 뽑거나 올린 사람: 같은 팀 사람 (만난 사람)의 호감 · 플레이어의 평판
function npHd(s, k, g, ids, id, V, up) {
  const O = ids.filter(i => i !== id && s.w.P[i]), cd = 'np_' + ldB(g); if (!O.length || s.cd[cd] > s.t) return ''; const m = Math.max(...O.map(V)), v = V(id), rel = npRel(s, s.me, id, null, up), q = npMul(rel, m - v, v); if (!q) return ''; s.cd[cd] = s.t + NP.cd;
  s.rep = U.clamp(s.rep - NP.me[rel] * q, 0, 100); for (const i of ldMem(s, k, ldB(g))) if (i !== id && s.people[i]) s.people[i].aff = Math.max(0, Math.round((s.people[i].aff || 0) - NP.aff[rel] * q)); return ` 더 나은 ${up ? '팀원' : '지원자'}이 있었다며 '낙하산' 소문이 돌았다.`;
}
// ── 세계 회사 ── 팀장을 올릴 때 대표가 예전에 함께 일한 사람을 민다 (드물게). T [[번호, 점수] …] · q 고른 사람 → 바뀐 사람 또는 q
function npWco(s, k, g, T, q) {
  const c = s.w.C[k], p = c && c.ceo && NP.push[c.td]; if (!p || T.length < 2 || c.npy && c.npy[0] === calY(s)) return q; /* 한 회사에서 한 해에 한 번까지 */ const m = Math.max(...T.map(e => e[1])), sl = wcoSlot(k), O = T.filter(e => m - e[1] >= NP.thr[1]); let C = O.filter(e => npRel(s, c.ceo, e[0], sl && 'c:' + sl.n)), z = p; if (!C.length) { C = O.filter(e => npMul(0, m - e[1], e[1])); z = NP.solo[c.td]; } if (!C.length || !U.chance(z)) return q;
  wcoEv(s, k, -NP.wr, ''); c.npy = [calY(s), C[0][0]]; return C[0][0];
}
