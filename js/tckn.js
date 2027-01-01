// ───── v439 (14-9): 가족과 아는 사람도 학교에서 일한다 (기획-v439.md) ─────
// 사용자 (2026-12-25): "플레이어의 가족과 아는 사람은 교사 후보에 나오지 않습니다.<-이건 왜 이렇게 한 거야? … 이러면 낙하산 논란이 안 걸리는 거 아냐?"
//   v302부터 만난 사람 (s.people)은 학교 자리에서 뺐다 — 기록이 둘 (세계 s.w.P · 사람 s.people)이라 특기가 따로 돌아서. 이제 자리 · 자격은 세계 기록으로, 특기는 두 기록을 하나로 맞춘다 (tcSyn)
// 칸: 사람 knY 그해 이미 권했다 · 학교 owI { 과목: 사람 } (schow.js — 이사장이 권한 사람. 플레이어 교장도 같은 칸)
// TKN: ok 받아들일 가능성 [바탕, 친밀도 50에서 1마다, 월급 1만 원 차이마다, 바닥, 끝] · gs 교육대학원은 그 몇 배 (두 해를 더 배운다) · jk 직업이 교사인데 교육 특기가 적혀 있지 않은 사람 (data.js JOB_SKILL과 같은 눈금) · n 줄 수
const TKN = { ok: [0.3, 0.009, 0.0012, 0.03, 0.95], gs: 0.6, jk: [40, 70], n: 14 };
if (typeof SP_PAY !== 'undefined') SP_PAY['전 교사'] = 0;

// ── 자리에 앉을 수 있나 ──
// 아는 사람이 아니거나, 세계의 일을 할 수 있는 아는 사람 (npc.js wJobRealOk — 살아 있고 플레이어 회사 · 직장 팀 · 채널이 없다). 밴드 멤버 · 아직 풀에 있는 친구는 아니다. 플레이어도 아니다 (따로 다룬다)
let TC_HR = null; // 이제 플레이어가 될 자녀 (family.js continueAs가 도는 동안 — 비는 자리에 뽑히지 않게. v440: 학교에서 일하던 자녀는 하던 자리 그대로 — 부모가 떠난 교장 · 교감 · 학과장 · 담임 · 정교사 자리에 말없이 오르지 않는다)
function tcPp(s, id) { if (id === s.me || id === TC_HR) return false; const x = s.people[id]; return !x || wJobRealOk(x) && x.rel !== '멤버' && !myMate(s, id) && !x.kp; }
function npFam(s, id) { const x = id !== s.me && s.people[id]; return !!x && !x.hidden && NP_FAM.includes(x.rel); }
// 후보 표의 이름 옆: 가족은 사이, 친한 사람 (nepo.js NP.af) · 아는 사람
function tcKnW(s, id) { const x = id !== s.me && s.people[id]; return !x || x.hidden || x.rel === '업계' && (x.aff || 0) < NP.af[0] ? '' : npFam(s, id) ? x.rel : (x.aff || 0) >= NP.af[0] ? '가까운 사람' : '아는 사람'; }
function tcKnJb(s, id) { const x = s.people[id]; return x && !x.hidden && x.job || '-'; } // 지금 하는 일 (학교에 있지 않은 아는 사람)
function tcKnT(s, id) { const w = tcKnW(s, id); return w ? ` <span class="cbp-tg">${U.esc(w)}</span>` : ''; }

// ── 특기는 한 사람에 하나 ──
// 세계 기록 r과 사람 기록을 높은 쪽으로 맞춘다 (어느 쪽도 지우지 않는다 — wRealSk · wSeen은 한쪽을 지우고 덮는다)
function tcSyn(s, r) {
  const x = r && r.id !== s.me && s.people[r.id]; if (!x || !x.sk || x.alive === false) return; const R = v => Math.round(v * 10) / 10; r.sk = r.sk || {};
  for (const k in x.sk) { const a = x.sk[k], b = r.sk[k], v = R(a.lv); if (!b) r.sk[k] = [v, Math.max(v, a.pot || 0)]; else { b[0] = Math.max(b[0], v); b[1] = Math.max(b[1], a.pot || 0); } }
  for (const k in r.sk) { const b = r.sk[k], a = x.sk[k]; if (!a) x.sk[k] = { lv: b[0], best: b[0], last: s.t, pot: b[1], potUp: 1 }; else { a.lv = Math.max(a.lv, b[0]); a.best = Math.max(a.best || 0, a.lv); a.pot = Math.max(a.pot || 0, b[1]); } }
}
function tcKnJ(s, r) { const x = r.id !== s.me && s.people[r.id]; if (x && x.alive !== false && !x.co && !x.coT) x.job = '교사'; }
// 학교 일이 끝났다 (school.js schTEnd)
function tcKnOut(s, r, ret) { const x = r.id !== s.me && s.people[r.id]; if (x && x.alive !== false && x.job === '교사') x.job = ret ? '은퇴' : '전 교사'; }
// 가르친 적이 있나 (기간제까지)
function tcKnTh(s, r) { return (r.th || []).some(e => e.length >= 5 && e[2] !== '' && schRec(s, e[4])); }
// 달마다 (school.js schMonth): 학교 일 · 자격이 있는 아는 사람
function tcKnM(s) { for (const id in s.people) { const r = id !== s.me && s.w.P[id]; if (!r || !(r.sct || r.lc || r.th && tcKnTh(s, r))) continue; tcSyn(s, r); if (r.sct && r.st !== 2) tcKnJ(s, r); } }

// ── 아는 사람에게 권유 ──
function tcKnFree(r) { return r.st !== 2 && !r.sct && !r.tm && !r.ag && !r.sj && !r.va && !r.yc && !r.ps && !r.m; } // 지금 업계 일이 없다 (업계를 떠난 사람도 된다)
function tcKnEdu(s, x) { const [a, b] = TKN.jk; return a + hashN('edu:' + x.id) % (b - a + 1); }
// 표에 보일 기록 (아직 세계 기록이 없는 가족은 사람 기록에서)
function tcKnV(s, x) { const r = s.w.P[x.id], o = { id: x.id, n: x.name, g: x.g, by: x.by, tl: wTlW(s, x.tal || {}), sk: {} }; for (const k in x.sk) o.sk[k] = [x.sk[k].lv, x.sk[k].pot]; if (r) for (const k in r.sk || {}) if (!o.sk[k] || o.sk[k][0] < r.sk[k][0]) o.sk[k] = r.sk[k].slice(); if (x.job === '교사' && !o.sk.edu) o.sk.edu = [tcKnEdu(s, x), 100]; return Object.assign({}, r, o); }
// 세계 기록 (없으면 만든다 — 권할 때)
function tcKnR(s, x) {
  if (x.job === '교사' && !has(x, 'edu')) { const v = tcKnEdu(s, x); x.sk.edu = { lv: v, best: v, last: s.t, pot: Math.max(v, npcSeeded(`${s.w.id}:tkp:${x.id}`, () => rollPot(x, 'edu'))), potUp: 1 }; } // 한계는 다른 사람이 특기를 배울 때와 같은 식 (person.js learnSkill)
  const r = s.w.P[x.id] || wReg(s, x); tcSyn(s, r); if (!r.tl) r.tl = wTlW(s, x.tal || {}); npcSeeded(`${s.w.id}:tke:${x.id}`, () => tcEdu(s, r)); tcSyn(s, r); return r;
}
// 교원자격 [지금 지원할 수 있나, 글]
function tcKnQ(s, x, r, k) {
  const c = r.lc, yr = tcYrs(s, r); if (c && c[0] < 3) return [0, `${TCL_N[c[0]]} (${c[2]}년 2월까지)`]; const K = new Set((r.th || []).filter(e => e.length >= 5 && e[5] !== 1 && e[2] !== '' && schRec(s, e[4])).flatMap(e => tcRKs(r, e[3]))); if (c) for (const q of tcRKs(r, c[1])) K.add(q);
  if (!K.has(k) && c && x.job !== '교사') return [0, `${tcSN(c[1], r)} 교원자격증`]; return K.has(k) ? [1, yr ? `교직 ${yr}년` : '교원자격증'] : x.job === '교사' ? [1, '교사'] : [0, ''];
}
function tcKnUni(s, x, r, k) { const y = calY(s), h = r.hs || x.hs; return !h && x.rel !== '자녀' || tcUniDone(s, Object.assign({}, r, { hs: h }), y) /* v465: 자녀는 실제로 간 대학 */ || k !== 'study' && tcInd(s, r, tcG(k)) >= TCL.iy; }
// 받아들일 가능성: 사이 · 지금 벌이와 교사 월급
function tcKnP(s, sc, x, r, k) { const P = TKN.ok, w = (TCJ.pay[0] + (tcHbL(s, r, k) - 1) * TCJ.pay[1]) / 1e4 + SCH_AL.w[schAl(sc)], n = /^(은퇴$|전 )/.test(x.job || '') ? 0 : x.job === '교사' ? w /* 이미 교사면 벌이가 비슷하다 */ : payForm(s, x) / 1e4; return U.clamp(P[0] + P[1] * ((x.aff || 0) - 50) + P[2] * (w - n), P[3], P[4]); }
// 그 과목을 할 줄 아는 어른 [[사람, 기록, 자격, 가능성] …]
function tcKnL(s, sc, k) {
  const y = calY(s), O = []; for (const x of Object.values(s.people)) {
    if (x.id === s.me || x.hidden || x.rel === '업계' || x.alive === false || !tcPp(s, x.id) || milOn(s, x.id) /* v461 */) continue; const a = y - x.by, r0 = s.w.P[x.id]; if (a < SCH.ta[0] || a > SCH.th || (r0 ? !tcKnFree(r0) || y - r0.pf < GO.pf : x.ind)) continue;
    const r = tcKnV(s, x); if (tcV(r, k) < TCL.lv) continue; const q = tcKnQ(s, x, r, k), p = tcKnP(s, sc, x, r, k) * (q[0] ? 1 : TKN.gs), e = tcEyeR(s, r, k); O.push([x, r, q, p, (e[0] + e[1]) / 2 * (0.4 + p) + (q[0] ? 100 : 0)]);
  } return O.sort((a, b) => b[4] - a[4] || (a[0].id < b[0].id ? -1 : 1)).slice(0, TKN.n);
}
// 2월 지원자 명단 · 3월 채용에서 (schow.js soInvite): 받아들이면 지원자 한 줄
function tcKnIn(s, sc, k, y, no, x) {
  const yes = x.knY === -y; /* 2월에 이미 받아들였다 (schow.js so_feb) */ if (yes && x.knS !== sc.id) return null; /* 다른 학교의 권유를 받아들였다 */ if (no.has(x.id) || x.knY === y || !tcPp(s, x.id) || milOn(s, x.id) /* v461 */ || y - x.by > SCH.th) return null; const r = tcKnR(s, x); if (!tcKnFree(r) || y - r.pf < GO.pf || !tcKnQ(s, x, r, k)[0]) return null; const p = tcKnP(s, sc, x, r, k); x.knY = y; delete x.knS; soIvAdd(s, sc); // v505: 교장에게 맡긴 자리도 2월에 바로 정해진다 (so_feb가 뺀 수를 여기서 다시 센다)
  if (!yes && !U.chance(p)) { schOpNews(s, sc, `${josa(x.name, '은는')} 학교에서 일해 달라는 권유를 사양했다.`); return null; } if (r.st === 4) delete r.st;
  const v = tcHSc(s, r, k), b = [r, v + U.normal(0, TCL.pk[2]), k, [r, v, k]]; b.iv = 1; b.kn = 1; return b;
}
// 다음에 들어가면 마치는 해
function tcKnGy(s) { const y = calY(s); return calM(s) <= 2 ? y + 2 : y + 3; }
// 교육대학원 권유: 받아들이면 다음 3월에 들어가 두 해 뒤 2월에 마친다 (teacher.js tcLicY). → 글
function tcKnGs(s, sc, k, id) {
  const x = s.people[id], y = calY(s); if (!x || Math.abs(x.knY) === y || !tcPp(s, id) || milOn(s, id) /* v461 */) return ''; const r = tcKnR(s, x); if (!tcKnFree(r) || r.lc || tcKnQ(s, x, r, k)[0] || !tcKnUni(s, x, r, k) || tcV(r, k) < TCL.lv || tcKnGy(s) - x.by > SCH.th) return ''; const p = tcKnP(s, sc, x, r, k) * TKN.gs, e = tcKnGy(s); x.knY = y;
  if (!U.chance(p)) return `${josa(x.name, '은는')} 교육대학원에 가 보라는 권유를 사양했다.`; if (r.st === 4) delete r.st; r.lc = [2, k, e, 0]; return `${josa(x.name, '이가')} 권유를 받아들여 ${e - 2}년 3월부터 교육대학원에서 ${tcSN(k, r)} 교원자격을 공부한다. ${e}년 2월에 마친다.`;
}

// ── 화면 (이사장 '교직원' 탭 · 교장 '교직원' 탭) ──
function tcKnTab(s, sc, k) {
  const y = calY(s), iv = sc.owI || {}, L = tcKnL(s, sc, k), full = Object.keys(iv).length + soIvN(s, sc) >= SO.iv && !iv[k], B = (op, n, why) => `<button type="button" class="btn sm" data-tkn="${U.esc(op)}" data-sc="${U.esc(sc.id)}"${why ? ` disabled title="${U.esc(why)}"` : ''}>${n}</button>`;
  return L.length ? `<table class="hsa-t"><tr><th>이름</th><th>친밀도</th><th>지금</th><th>가르치는 실력</th><th>교원자격</th><th>받아들일 가능성</th><th></th></tr>${L.map(([x, r, q, p]) => { const e = tcEyeR(s, r, k), on = iv[k] === x.id, dn = sc.cls ? '문을 닫는 학교다' : Math.abs(x.knY) === y ? '올해 이미 권했다' : ''; return `<tr class="${on ? 'on' : ''}"><td><b>${U.esc(x.name)}</b>${tcKnT(s, x.id)}</td><td>${Math.round(x.aff || 0)}</td><td>${U.esc(x.job || '-')}</td><td>${e[0] === e[1] ? e[0] : `${e[0]}~${e[1]}`}</td><td>${U.esc(q[1] || '없음')}</td><td>${q[1] && !q[0] || q[0] && sc.pu ? '-' : `${Math.round(p * 100)}%`}</td><td>${q[0] && sc.pu ? '' /* v511: 공립은 교육청이 뽑는다 */ : q[0] ? B(`iv:${k}:${x.id}`, on ? '거두기' : '지원 권유', on ? '' : dn || (full ? `한 해에 ${SO.iv}명까지` : '')) : q[1] ? '' : B(`gs:${k}:${x.id}`, '교육대학원 권유', dn || (tcKnGy(s) - x.by > SCH.th ? '마칠 나이가 지났다' : tcKnUni(s, x, r, k) ? '' : '대학을 나와야 한다'))}</td></tr>`; }).join('')}</table>` : `<div class="empty">${U.esc(srSkN(k))} 과목을 가르칠 만한 아는 사람이 없다.</div>`;
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-tkn]') : null, s = S; if (!t || !s || t.disabled || s.ended) return; const sc = s.w.S[t.dataset.sc], [op, k, ...z] = t.dataset.tkn.split(':'), id = z.join(':'); if (!sc || sc.cls || !schOwMe(s, sc) && !schPrMine(s, sc)) return;
  if (s.army || s.hiatus) { toast(s.army ? '군 복무 중이에요' : '자숙 중이에요'); return; } if (op === 'iv') { if (sc.pu) return; const o = sc.owI = sc.owI || {}; if (o[k] === id) delete o[k]; else { for (const q in o) if (o[q] === id) delete o[q]; /* 한 사람은 한 과목에만 */ if (o[k] || Object.keys(o).length + soIvN(s, sc) < SO.iv) o[k] = id; } if (!Object.keys(o).length) delete sc.owI; }
  else { const x = tcKnGs(s, sc, k, id); if (x) addLog(s, `🏫 ${x}`, 'career'); toast(x || '지금은 권할 수 없어요'); } save(s); spRe();
});

// ── 자녀로 이어 갈 때 (family.js) ──
// v440 — 사용자 (2026-12-26): "자녀가 이미 직업이 있으면 그 직업으로 시작하도록 ㄱㄱ" (v439에서는 학교 일이 끝났다)
//   교원자격 · 다니던 교육대학원은 tcKnHeir에서, 학교 자리 (선생님 · 기간제 · 담임 · 학과장 · 교감 · 교장)와 교직 경력은 세계를 넘긴 뒤 tcKnHeirGo에서 플레이어의 것으로. 학교에 적힌 번호는 그대로 (자녀의 번호가 s.me가 된다)
//   학교에서 일하는 자녀는 이사장 자리를 바로 잇지 않는다 (교사는 이사장을 겸하지 못한다) — 첫 달에 어느 쪽을 할지 묻는다 (schnw.js so_heir)
// 지금 앉아 있는 학교 (없으면 null)
function tcKnSeat(s, id) { const r = schOn(s) && s.w.P[id], sc = r && r.st !== 2 && r.sct ? s.w.S[r.sct] : null; return sc && (sc.pr && sc.pr[0] === id || sc.vp === id || sc.gt && sc.gt[0] === id || (sc.T[r.sck] || []).includes(id)) ? sc : null; }
function tcKnNow(s, id) { return tcKnSeat(s, id) ? tcNow(s, s.w.P[id]) : ''; }
function tcKnHeir(s, ns) {
  const id = ns.me, r = schOn(s) && s.w.P[id], at = !!tcKnSeat(s, id); TC_HR = id; if (s.w.hr) s.w.hr.A = []; /* v511: 부모가 낸 지원 */ if (!r) return; const H = s.w.hr, to = H && !tcRotOn(s, id) /* v510: 전보 발령은 그대로 */ && H.X[id]; if (to) tcHqDel(s, id); if (to && calM(s) === 1) { tcPickRe(H, to); if (H.i < H.O.length) H.fin = 0; } /* v505: 3월에 갈 곳이 정해져 있었으면 — 이제 플레이어가 스스로 지원한다. v508: 그 자리는 다음 지원자가 (tcPickCk가 이어서) */ const y = schYr(s), K = new Set((r.th || []).filter(e => e.length >= 5 && e[5] !== 1 && e[2] !== '').map(e => e[3])), c = r.lc || (r.tp ? tcLcR(r) || [3, r.sck] : null); if (r.sck && !r.tp) K.add(r.sck); /* v507: 공고 뒤에 빈 자리의 기간제는 교원자격증만 */
  if (c && c[0] === 2 && c[2] >= calY(s)) { const t = ns.edu.tc = ns.edu.tc || {}, g = tcG(c[1], r), n = Math.min(24, (c[2] - calY(s)) * 12 + 1 - calM(s)); /* 아직 들어가지 않았으면 이어 간 달에 들어간다 */ if (n < 1) (t.l = t.l || {})[g] = y; else if (!t.g) t.g = { k: g, end: ns.t + n }; } // 다니던 교육대학원
  if (c && c[0] === 1) { const t = ns.edu.tc = ns.edu.tc || {}, g = tcG(c[1], r); t.k = g; t.no = 1; } // v465: 대학에서 듣던 교직 과정 (졸업하는 달은 heir.js heirUni)
  if (K.size || c && c[0] >= 3) { const t = ns.edu.tc = ns.edu.tc || {}; if (c && c[0] >= 3) (t.l = t.l || {})[tcG(c[1], r)] = y; for (const k of K) (t.l = t.l || {})[tcG(k, r)] = y; }
  //   v508: 그해 낸 지원과 본 필기 (번호가 그대로라 점수 s.w.tcx.V도 플레이어의 것이 된다)
  const A = s.w.tap, ap = A && A.A[id]; if (ap) { delete A.A[id]; if (!s.w.hr) { const t = ns.edu.tc = ns.edu.tc || {}, X = tcXOn(s, A.y), v = X && X.V[id]; t.jb = { y: A.y, L: ap.map(e => e[0] + '.' + e[1]) }; if (v != null) t.xs = [X.y, tcG(ap[0][1], r), v]; if (X && ap.some(e => e[2])) t.jb.r = 1; /* 정교사는 평가로 겨룬다 (tcexam.js tcExamY) */ } else s.w.hr.A = ap.map(e => e[0] + '.' + e[1]); }
  delete r.lc; if (r.sct && !at) schTEnd(s, r, y, false);
}
// s: 새 인생 (npcCarry 뒤 — 세계가 넘어온 다음). 돌려주는 값: 하던 일의 이름
function tcKnHeirGo(s) {
  TC_HR = null; const id = s.me, sc = tcKnSeat(s, id); if (!sc) return ''; const w = s.w.P[id], y = schYr(s), r = { id }, sch = e => e.length >= 5 && e[2] !== '';
  const g = !!sc.gt && sc.gt[0] === id || !!w.tp, vp = sc.vp === id, pr = !!sc.pr && sc.pr[0] === id;
  if (w.tp) w.tp = 1; for (const k of ['sct', 'sck', 'scy', 'sg', 'tp', 'te', 'tv', 'pf', 'xcl', 'px']) if (w[k] != null) { r[k] = w[k]; delete w[k]; } delete w.pq;
  r.th = (w.th || []).filter(sch); w.th = (w.th || []).filter(e => !sch(e)); if (!w.th.length) delete w.th; // 인생이 끝나면 다시 합친다 (teacher.js tcCarry)
  const t = tcTrk(s, r), at = q => U.clamp((q - s.birthYear) * 12 + 2 - s.birthMonth, 0, s.t); if (g) t.gt = 1; if (vp) t.ve = s.t + 2;
  if (vp && !has(me(s), 'pers')) learnSkill(s, me(s), 'pers'); if (pr && !has(me(s), 'biz')) learnSkill(s, me(s), 'biz');
  t.months = Math.max(1, s.t - at(r.scy)); s.carM = Object.assign({}, s.carM, { teacher: r.th.reduce((n, e) => n + Math.max(0, e[1] - e[0]) * 12, t.months) });
  s.careerLog = (s.careerLog || []).concat(r.th.map(e => ({ id: 'teacher', ic: CAREERS.teacher.ic, n: `${e[2]} ${e[5] >= 4 ? TC_N[e[5]] : `${tcSN(e[3], r)} ${e[5] === 1 ? '기간제 ' : ''}선생님`}`, from: at(e[0]), to: at(e[1]), end: '' })));
  s.everSuccess = true; // 하는 일이 있으니 '현실의 벽' · '마지막 결정' (events.js)에 걸리지 않는다 (마흔이 넘은 자녀는 첫 달에 인생이 끝났다 — 워즈 검수)
  if (tcHrMy(s)) { t.hr = tcHrKey(s); t.hm = 1; } // 맡던 반을 3월에 다시 묻지 않게 (stuev.js tcHrAsk)
  SCH_LM.delete(s.w); ttMoved(s); if (sc.rs) schRsFix(s, sc); /* 플레이어는 교육 연구 담당이 아니다 */ if (pr) tcPrSb(s); else if (!vp) tcMeB(s);
  const n = careerSeg(s, 'teacher'); (s.carOn = s.carOn || {}).teacher = { n, from: at(r.scy) }; return n;
}
