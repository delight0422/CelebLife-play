'use strict';
// ───── v451: 조사 (14-10) ─────
// 사용자 (2026-12-26): "검색창에서 사람을 볼 때는 내 눈만으로 보고, fm처럼 캐스팅 매니저를 붙여서 스카우트(조사)해야 지원자 창과 똑같은 눈으로 … 한 번에 캐스팅 매니저 숫자만큼만"
//   맡는 사람: 플레이어 회사의 캐스팅 디렉터 (cast) · 헤드헌터 (hf) 한 사람이 한 번에 하나 (원래 일은 그대로 한다). 남의 서치펌에서 일하는 플레이어는 본인이 하나
//   칸 (회사 기록 · 헤드헌터 직업 기록 — scH): scq 조사 중 [[종류 'p' 사람 · 'n' 밴드, 번호, 맡은 사람, 끝나는 달]] · scd 조사한 것 { '종류:번호': [끝난 달, 직무, 분야, 밴드면 그때의 멤버] } — SC_.keep달 동안
//   조사한 사람의 특기 · 잠재력은 지원자 창과 같은 눈으로 보인다 (scEye — ui.js piSkView): 캐스팅 디렉터면 coViewer, 헤드헌터면 헤드헌터 팀의 눈 (가장 높은 스카우트 + 나머지의 5%씩)
const SC_ = { mon: 1, keep: 12, rest: 0.05 };
function scH(s) { return [typeof coOn === 'function' && coOn(s) ? coT(s) : null, typeof hfMe === 'function' ? hfMe(s) : null].filter(Boolean); }
function scCo(s, t) { return coOn(s) && t === coT(s); }
// 그 칸에서 조사를 맡을 수 있는 사람들
function scStaff(s, t) { return scCo(s, t) ? coStaff(s, 'cast').concat(coStaff(s, 'hf')).filter(x => x.alive !== false) : [me(s)]; }
function scJob(s, t, x) { return scCo(s, t) ? x.co.job : 'hf'; }
function scFree(s, t) { const B = new Set((t.scq || []).map(e => e[2])); return scStaff(s, t).filter(x => !B.has(x.id)); }
function scSlots(s) { return scH(s).reduce((a, t) => a + scFree(s, t).length, 0); }
//   맡은 직원이 회사를 나갔으면 그때 끊긴 것이다 (다른 직원에게 바로 다시 맡길 수 있다)
function scIng(s, k, id) { for (const t of scH(s)) { const e = (t.scq || []).find(z => z[0] === k && z[1] === id); if (e && scStaff(s, t).some(x => x.id === e[2])) return e; } return null; }
// 조사한 기록 (밴드를 조사했으면 그때의 멤버도 — 넷째 칸). 없거나 지났으면 null
function scDone(s, k, id) {
  let b = null;
  for (const t of scH(s)) for (const q in t.scd || {}) { const d = t.scd[q]; if ((q === `${k}:${id}` || k === 'p' && d[3] && d[3].includes(id)) && s.t - d[0] < SC_.keep && (!b || d[0] > b[0])) b = d; }
  return b;
}
function scSeen(s, id) { return scDone(s, 'p', id); }
// 조사한 사람을 보는 눈 (특기마다). 조사하지 않았으면 null — 플레이어의 눈이 더 좋으면 플레이어
function scEye(s, id, k) {
  const d = scSeen(s, id); if (!d) return null; if (d[1] === 'cast' && coOn(s)) return coViewer(s, 'cast', k, d[2]);
  const t = scH(s).find(z => !scCo(s, z)), c = t && !coOn(s) && s.w.C[hfK(t)], V = (coOn(s) ? coStaff(s, 'hf').map(x => lv(x, 'scout')) : [lv(me(s), 'scout')].concat(c ? wcoTeam(s, c, 'hf').map(i => wcoLv(s, i, 'scout')) : [])).sort((a, b) => b - a);
  const p = me(s), v = V.length ? Math.min(100, V[0] + SC_.rest * V.slice(1).reduce((a, z) => a + z, 0)) : -1; if (v <= (canScout(p, k) ? scoutLv(p, k) : -1)) return p;
  const y = Object.create(p); y.id = 'hf'; y.sk = Object.assign({}, p.sk, { scout: { lv: v, pot: v }, [k]: p.sk[k] || { lv: v, pot: v } }); y._see = { [k]: v, _: v }; return y;
}
// 조사할 수 있는 사람인가: 살아 있는 한국 사람 가운데 아직 정확히 보이지 않는 사람
function scCan(s, k, id) {
  if (!wOn(s)) return false; if (k === 'n') { const n = npcBy(s, id); return !!n && n.f === 'band' && !n.mk && (n.pi || []).some(i => scCan(s, 'p', i)); }
  const x = s.people[id], L = srRec(s, id), r = L && L.r; if (id === s.me || !x && !r || x && (x.alive === false || seeExact(s, x) || x.co && x.co.role) || r && (r.st === 2 || r.m && r.m !== 'kr')) return false;
  return !!Object.keys(x && x.sk || r && r.sk || {}).length || !!scOldK(s, id);
}
// 처음 세계의 업계 인물은 사람마다의 특기 기록이 없고 활동의 업계 실력 (n.sk)만 있다 — 조사하면 그 값으로 주특기만 보인다 (레이블로 데려올 때와 같은 눈금 — label.js. 적어 두지 않는다. 잠재력은 모른다)
const SC_OK = { idolg: 'vocal', solo: 'vocal', actor: 'acting', voice: 'acting', model: 'acting', variety: 'variety', vtuber: 'variety', webtoon: 'art', webnovel: 'script' };
function scOldK(s, id) { const n = srActOf(s, id), r = n && n.sk != null && s.w.P[id]; return !r || r.sk ? null : n.f === 'band' ? r.pt || (n.pt || [])[(n.pi || []).indexOf(id)] || 'vocal' : SC_OK[n.f] || null; }
//   밴드 · 솔로는 레이블 영입 후보로 볼 때와 똑같은 사람이 되게 그 셈 (label.js lbMakeAct — 정한 난수)을 한 번 돌려 특기만 보고 후보는 돌려보낸다
let SC_LB = { k: '' };
function scOldLb(s, n) {
  if (!['band', 'solo'].includes(n.f)) return null; const k = `${s.id}:${s.t}:${n.id}`; if (SC_LB.k === k) return SC_LB.o;
  const o = {}, a = lbMakeAct(s, null, n); if (a) { for (const i of a.ids) if (s.people[i]) o[i] = JSON.parse(JSON.stringify(s.people[i].sk)); coClean(s, a.ids, []); } SC_LB = { k, o }; return o;
}
function scOld(s, id) { const k = scOldK(s, id); if (!k || !scSeen(s, id)) return null; const lb = scOldLb(s, srActOf(s, id)); if (lb && lb[id]) { const r = s.w.P[id]; return { id, name: r.n, g: r.g, by: r.by, rel: '', sk: lb[id] }; } const r = s.w.P[id], v = Math.round(U.clamp(srActOf(s, id).sk, 1, 100)); return { id, name: r.n, g: r.g, by: r.by, rel: '', sk: { [k]: { lv: v, best: v, pot: 0 } }, _np: 1 }; }
// 그 사람의 일: 스태프 · 경영진이면 헤드헌터가 먼저
function scJobOf(s, k, id) {
  const L = k === 'p' ? srRec(s, id) : null, r = L && !L.pool ? L.r : null; if (!r || r.tm || r.va || r.yc) return 'cast'; if (r.sj || r.ps || r.tk || r.ij != null) return 'hf';
  const l = a => a && a.length ? a[a.length - 1][1] || 0 : 0; return l(r.th) > Math.max(l(r.h), l(r.vh), l(r.ych)) ? 'hf' : 'cast';
}
// 맡긴다. 맡은 사람을 돌려준다 (못 맡기면 null): 그 사람의 일과 맞는 직무 → 담당 분야가 맞는 사람 → 스카우트가 높은 사람
function scPut(s, k, id) {
  if (!scCan(s, k, id) || scIng(s, k, id) || scDone(s, k, id)) return null;
  const j = scJobOf(s, k, id), ks = k === 'p' ? srJobKs(s, id) : new Set(SR_FK.band), fd = x => x.co && x.co.fd && [...ks].some(q => coFdHas(x, q));
  const C = []; for (const t of scH(s)) for (const x of scFree(s, t)) C.push([t, x, (scJob(s, t, x) === j) * 1000 + (fd(x) ? 500 : 0) + lv(x, 'scout')]);
  C.sort((a, b) => b[2] - a[2]); const c = C[0]; if (!c) return null;
  c[0].scq = (c[0].scq || []).filter(e => e[0] !== k || e[1] !== id); c[0].scq.push([k, id, c[1].id, s.t + SC_.mon]); return c[1];
}
function scNm(s, k, id) { const n = k === 'n' ? npcBy(s, id) : null, L = k === 'p' && !s.people[id] ? srRec(s, id) : null; return n ? n.n : srNm(s.people[id] || L && L.r); }
function scLog(s, x, e, nm) { addLog(s, `🔎 ${x}`, 'news'); s.log[s.log.length - 1].ln = [[nm, e[0], e[1]]]; }
// 달마다 (game.js tick)
function scTick(s) {
  for (const t of scH(s)) {
    const S1 = new Map(scStaff(s, t).map(x => [x.id, x]));
    if (t.scq) t.scq = t.scq.filter(e => {
      const nm = scNm(s, e[0], e[1]), x = S1.get(e[2]); if (!nm || !scCan(s, e[0], e[1])) return false; // 그사이 세상을 떠났거나 · 팀이 없어졌거나 · 플레이어 회사로 왔다
      if (!x) { scLog(s, `${josa(nm, '을를')} 조사하던 직원이 회사를 떠나 조사가 끊겼다.`, e, nm); return false; }
      if (s.t < e[3]) return true;
      const j = scJob(s, t, x); (t.scd = t.scd || {})[`${e[0]}:${e[1]}`] = [s.t, j, scCo(s, t) ? coStaffF(t, x) : null].concat(e[0] === 'n' ? [(npcBy(s, e[1]).pi || []).slice()] : []); scLog(s, `${nm}의 조사가 끝났다.`, e, nm); return false;
    });
    if (t.scq && !t.scq.length) delete t.scq;
    if (t.scd) { for (const q in t.scd) if (s.t - t.scd[q][0] >= SC_.keep) delete t.scd[q]; if (!Object.keys(t.scd).length) delete t.scd; }
  }
}
// 회사를 닫거나 물러남 (company.js coClose · hireReturn)
function scEnd(t) { delete t.scq; delete t.scd; }
// ── 화면 (search.js) ──
function scWhy(s) { const H = scH(s); return scSlots(s) ? '' : H.some(t => scStaff(s, t).length) ? '모두 조사 중' : '캐스팅 디렉터나 헤드헌터가 있어야 한다'; }
// 카드 머리: 꼬리표나 단추
function scBtn(s, k, id) {
  const d = scDone(s, k, id); if (d) return `<span class="sr-tag">조사함 · ${SC_.keep - (s.t - d[0])}달 남음</span>`;
  if (scIng(s, k, id)) return `<span class="sr-tag">조사 중</span>`; if (!scH(s).length || !scCan(s, k, id)) return '';
  const w = scWhy(s); return (w ? `<span class="hint">${w}</span>` : '') + `<button type="button" class="btn sm sr-fol" data-scput="${k}:${U.esc(id)}"${w ? ' disabled' : ''}>조사</button>`;
}
// 잠재력 별을 매기는 기준 (work.js potRef): 조사한 스태프 · 경영진은 지원자 창처럼 회사의 스태프와 견준다 → 그 분야 (아니면 '')
function scRefF(s, x) { const d = x && x.id && !(x.co && x.co.role) && coOn(s) && scSeen(s, x.id); return d && scJobOf(s, 'p', x.id) === 'hf' ? d[2] || coMainF(coT(s)) : ''; }
// 계약이 끝나는 때 (한 사람 · 밴드의 카드)
function scCt(s, n) { const q = n && n.ce != null && n.ag && n.ag !== '소속 없음' ? ymOfT(s, n.ce) : null; return q ? [['계약', n.ce > s.t ? `${q.y}년 ${q.m}월까지 (${n.ce - s.t}달 남음)` : '이달 끝남']] : []; }
// 조사해야 보이는 줄: 계약 · 연습생이 된 때 · 꿈
function scRows(s, id) {
  if (!scSeen(s, id) || !wOn(s)) return []; const n = srActOf(s, id), L = srRec(s, id), r = L && L.r, R = scCt(s, n), ym = t => { const q = ymOfT(s, t); return `${q.y}년 ${q.m}월`; };
  if (r && L.pool) { if (r.ag && r.am != null) R.push(['연습생이 된 때', ym(r.am)]); const v = SR_DR[r.k] || TP_OD[r.k] && r.k !== 'etc' && `${TP_OD[r.k].n} 지망생`; if (v) R.push(['꿈', v.replace(/ 지망생$/, '')]); }
  return R;
}
// '사람' 칩 (이름을 비웠을 때): 조사 중 · 조사한 인물
function scSecs(s) {
  const Q = [], D = []; for (const t of scH(s)) { for (const e of t.scq || []) Q.push([e[0], e[1]]); for (const q in t.scd || {}) { const i = q.indexOf(':'); D.push([q.slice(0, i), q.slice(i + 1), t.scd[q][0]]); } }
  const PW = coOn(s) ? (coT(s).pwl || []).map(e => ['p', e[0]]) : [], row = ([k, id]) => { const n = k === 'n' ? npcBy(s, id) : null; return k === 'n' ? n ? srNRow(n) : '' : srHas(s, id) ? srPRow(s, id) : ''; }, sec = (t, L) => { const H = L.map(row).filter(Boolean); return H.length ? srSec(t, H.length) + `<div class="pbn-list">${H.join('')}</div>` : ''; };
  return sec('조사 중', Q) + sec('연습생 약속', PW) /* v452 */ + sec('조사한 인물', D.sort((a, b) => b[2] - a[2]));
}
function scClick(s, v) {
  const i = v.indexOf(':'), k = v.slice(0, i), id = v.slice(i + 1), x = scPut(s, k, id); if (!x) return;
  toast(x.id === s.me ? `${scNm(s, k, id)} 조사를 시작했다` : `${x.name} ${scJob(s, coT(s), x) === 'hf' ? '헤드헌터' : '캐스팅 디렉터'}에게 ${scNm(s, k, id)} 조사를 맡겼다`); save(s);
}

// ───── v452: 접촉 ① 소속 없는 사람 · 부모님 (14-10) ─────
// 사용자 (2026-12-26): "조사한 인물은 개인적으로 접촉 … 미성년자면 부모님께"
//   조사를 마친 (scDone) 사람 가운데 플레이어 회사에 들어올 자리가 있는 사람에게만. 길 (rcWay): tr 연습생 (음악 · 버츄얼) · lb 레이블 (소속 없는 밴드 · 솔로) · mc MCN (소속 없는 채널) · st 직원 (일이 없는 사람)
//   전문 CEO가 맡은 분야는 빼고 (그 회사 일은 CEO가 한다). 거절하면 RC_.cd달 동안 다시 접촉하지 못한다 (회사 기록 rcx { '종류:번호': 달 })
//   와 줄 가능성: 연습생 A ÷ (A + R) — A 회사의 힘 (크기 · 평판, 교내 오디션에서 아이가 회사를 고르는 무게 schAudW와 같은 식) · R 망설임 (r0 × 꿈 dr × 나이 ag × 공부 st · 형편 poor). 중형 (평판 50)이 꿈이 같은 열두 살에게 55%
//     레이블 lbSignP · MCN coMcnP (영입 창과 같은 식) · 직원 SF.yes[3] (서치펌이 일 없는 사람을 데려올 때)
//   약속: 연습생을 시작할 나이 (TP.age)보다 pre해까지 어리면 풀 기록에 pw ['me' 플레이어 회사, 들어올 달, 회사 분야, 맡길 일, 약속할 때의 꿈] — 다른 회사 · 오디션 프로그램이 데려가지 않는다. 그 달에 자리가 없으면 wait달까지 기다린다. 회사 기록 pwl [[번호, 이름]]은 약속한 아이 명단
const RC_ = { cd: 12, adult: 19, pre: 2, wait: 3, r0: 0.73, dr: [0.6, 1.5, 3], ag: [[11, 2], [13, 1.3], [99, 1]], st: [0.1, 1.3], poor: 0.85, jobs: 3 };
const RC_KF = { idol: 'music', band: 'music', vt: 'vidol' }, RC_KN = { idol: '아이돌', band: '밴드', vt: '버츄얼 아이돌' };
function rcA(t, r) { return SCH_AU.w[U.clamp(t || 1, 1, 3)] * (0.5 + 1.5 * Math.pow(U.clamp(r || 0, 0, 100) / 100, 2)); }
// 같은 나이 아이들 가운데 공부 (위에서부터 0~1)
function rcStdP(s, r) { const v = r.sk && r.sk.study ? r.sk.study[0] : 0; let n = 0, u = 0; for (const q of s.tp.L) if (q.by === r.by && !q.m) { n++; if (q.sk && q.sk.study && q.sk.study[0] > v) u++; } return n ? u / n : 1; }
// 망설임: k 회사가 맡길 분야 (idol · band · vt · act)
function rcR(s, r, k) {
  const a = calY(s) - r.by, d = r.k === k ? RC_.dr[0] : TP.age[r.k] || r.k === 'act' ? RC_.dr[1] : RC_.dr[2];
  return RC_.r0 * d * RC_.ag.find(e => a <= e[0])[1] * (rcStdP(s, r) < RC_.st[0] ? RC_.st[1] : 1) * (schWealthT(r) === 1 ? RC_.poor : 1);
}
function rcOwn(s, f) { const t = coT(s); return !!(t.f && t.f[f]) && !coCeo(t, f); }
function rcTrP(s, r, f, k) { const F = coT(s).f[f], A = rcA(F.tier, F.rep); return A / (A + rcR(s, r, k)); }
// 직원으로 부를 수 있는 일: 채용 창의 지원자와 같은 조건 (coWOk). 그 회사가 뽑을 만한 실력에 견줘 잘하는 일부터 RC_.jobs개
function rcJobs(s, r) {
  const t = coT(s), y = calY(s), O = [];
  for (const f in t.f) if (rcOwn(s, f)) for (const job of CO_NEW_JOBS[f] || []) {
    const KS = job === 'trainer' ? (f === 'label' ? LB_TR_FIELDS : f === 'vidol' ? coFdKs('vidol').filter(Boolean) : CO_TR_FIELDS).filter(k => coWOk(s, r, job, k, y)).sort((a, b) => coWLv(r, job, b, f) - coWLv(r, job, a, f)).slice(0, 1) : coWOk(s, r, job, null, y) ? [null] : [];
    for (const k of KS) { const L = coWLv(r, job, k, f), full = coStaffSeat(s, t, f, job) <= 0 || !CO_MULTI.includes(job) && coStaff(s, job, f).length; O.push({ job, k, f, L, d: L - 27 - (coTier(t, f) - 1) * 12, sal: rvSal(r, coStaffSal(job, f, L)), why: full ? CO_SEAT_NO : '' }); }
  }
  return O.sort((a, b) => !!a.why - !!b.why || b.d - a.d).slice(0, RC_.jobs);
}
// 이 사람(팀)을 데려올 길 { way, f, why 지금은 못 하는 까닭, pre 약속만 하는 해 } — 없으면 null
function rcWay(s, k, id) {
  if (!wOn(s) || !coOn(s)) return null; const t = coT(s), y = calY(s), n = k === 'n' ? npcBy(s, id) : srActOf(s, id);
  if (n) {
    if (k === 'p' && n.f !== 'solo' || !['band', 'solo'].includes(n.f) || n.mk || n.me0 || n.ag !== '소속 없음' || !rcOwn(s, 'label')) return null; const cap = LB_ACT_CAP[coTier(t, 'label')];
    return { way: 'lb', f: 'label', n: n.id, why: (n.pi || []).some(i => lbBusy(s.people[i])) ? '플레이어 회사에서 다른 일을 하는 사람이 있다' : n.ph === 'rest' ? '활동을 쉬는 중' : !lbFree(s, t, coHHc(coHHSc(s, 'label'))).includes(n) ? '레이블에 견줘 너무 큰 아티스트다' : lbActs(t).length >= cap ? `${coSizeN(t, 'label')}은 아티스트를 ${cap}팀까지 둔다` : '' };
  }
  const x = s.people[id], L = srRec(s, id), r = L && L.r; if (!r || r.m || r.st === 2 || x && (x.alive === false || x.coT || x.co && x.co.role !== 'cand')) return null;
  if (L.pool) {
    const f = RC_KF[r.k], A = TP.age[r.k], a = y - r.by; if (!f || !A || r.ag || !rcOwn(s, f) || a < A[0] - RC_.pre || a > A[1]) return null;
    return { way: 'tr', f, k: r.k, pre: a < A[0] ? A[0] : 0, why: r.pw ? '들어가기로 약속한 회사가 있다' : auIn(s, id) ? '오디션 프로그램에 나가는 중' : a >= A[0] && coTrFree(s, t, f) <= 0 ? '연습실에 자리가 없다' : '' };
  }
  if (r.yc) return !r.yc[4] && rcOwn(s, 'mcn') && mktBSubs(s, id) >= 10 ** 3.3 ? { way: 'mc', f: 'mcn', why: coMcnPool(s, t).includes(r) ? '' : 'MCN에 견줘 너무 큰 채널이다' } : null;
  if (!wcoFree(s, r)) return null; const J = rcJobs(s, r); return J.length ? { way: 'st', f: J[0].f, why: J[0].why } : null;
}
function rcAge(s, k, id) { const x = s.people[id], L = k === 'p' ? srRec(s, id) : null, z = x || L && L.r; return z ? calY(s) - z.by : 99; }
function rcKid(s, k, id) { return k === 'p' && rcAge(s, k, id) < RC_.adult; }
function rcCd(s, k, id) { const t = coT(s), v = t.rcx && t.rcx[`${k}:${id}`]; return v == null ? 0 : Math.max(0, RC_.cd - (s.t - v)); }
function rcNoSet(s, k, id) { const t = coT(s); (t.rcx = t.rcx || {})[`${k}:${id}`] = s.t; }
// 한 사람으로 활동하는 가수는 사람 카드 · 업계 카드 어느 쪽에서 불러도 같은 번호로 (사람 번호)
function rcOpen(s, a, k, id) { if (!scDone(s, k, id) || rcCd(s, k, id)) return; const w = rcWay(s, k, id); if (!w || w.why) return; fireEvent(s, 'co_reach', { k, id, way: w.way, f: w.f, n: w.n, tk: w.k, pre: w.pre || 0 }); }
// 단추에 보이는 와 줄 가능성 (레이블은 몫을 가장 적게 부를 때. 크리에이터는 접촉 창에서)
function rcBoxP(s, id, w) {
  const n = w.way === 'lb' ? npcBy(s, w.n) : null, p = n ? lbSignP(s, coT(s), { fans: Math.round(npcFans(n)), type: n.f === 'band' ? 'band' : n.io ? 'idol' : 'ssw' }, LB_CUTS[0]) : w.way === 'tr' ? rcTrP(s, srRec(s, id).r, w.f, w.k) : w.way === 'st' ? SF.yes[3] : null;
  return p == null ? '' : ` · 와 줄 가능성 ${fmtPct(p)}`;
}
// 카드의 큰 단추 (조사를 마친 사람만)
function rcBox(s, k, id) {
  if (!coOn(s) || !scDone(s, k, id)) return ''; const L = k === 'p' ? srRec(s, id) : null, r = L && L.r;
  if (r && L.pool && r.pw && r.pw[0] === 'me') return `<div class="rc-box"><div class="rc-w"><b>연습생 약속</b><span>${ymOfT(s, r.pw[1]).y}년에 들어온다</span></div></div>`;
  const w = rcWay(s, k, id); if (!w) return ''; const cd = rcCd(s, k, id), why = cd ? `거절했다 · ${cd}달 뒤에 다시 접촉할 수 있다` : w.why, kid = rcKid(s, k, id);
  return `<div class="rc-box"><button type="button" class="rc-b" data-rcgo="reach:${k}:${U.esc(id)}"${why ? ' disabled' : ''}><b>${kid ? '부모님께 연락' : '접촉'}</b><span>${why ? U.esc(why) : `${coFName(coT(s), w.f)} · ${{ tr: '연습생', lb: '소속 아티스트', mc: '소속 크리에이터', st: '직원' }[w.way]}${rcBoxP(s, id, w)}`}</span></button></div>`;
}
function rcClick(s, v) {
  if (s.pending) { UI.minimized = false; closePanel(); showEvent(); return; }
  const [a, k] = v.split(':', 2); rcOpen(s, a, k, v.slice(a.length + k.length + 2)); if (s.pending) { closePanel(); UI.minimized = false; save(s); showEvent(); stopLoop(); }
}
// 연습생으로 들어온다 (교내 오디션에서 데려올 때와 같은 길 — school.js schAudTake)
function rcTrIn(s, r, f, k) {
  const t = coT(s); if (r.k !== k && typeof rcDream === 'function') rcDream(s, r, k); const x = tpPerson(s, r, t, `${coFName(t, f)} 캐스팅`); schMeIn(s, t, f, [x.id], 5);
  delete r.pw; tpTake(s, [x.id]); x.job = '연습생'; x.co.role = 'tr'; x.co.since = s.t; delete x.co.re; t.tr.push(x.id); coSeatAuto(s, t, x); return x;
}
function rcSkLine(s, id) { const x = srEye(s, id); if (!x || !x.sk) return ''; return learnedSkills(x).filter(k => k !== 'study').map(k => [k, piSkView(s, x, k)]).sort((a, b) => b[1].hi - a[1].hi).slice(0, 4).map(([k, v]) => `${SKILLS[k].n} ${v.lo === v.hi ? v.lo : `${v.lo}~${v.hi}`}`).join(' · '); }
E({
  id: 'co_reach', cat: '캐스팅', tag: 'career', bg: 'meeting', keepPop: true,
  title: (s, d) => d.k === 'p' && d.way !== 'st' && rcKid(s, d.k, d.id) ? '부모님께 연락' : '접촉',
  cond: s => coOn(s),
  init(s, d) {
    const t = coT(s);
    if (d.way === 'lb') { d.a = lbMakeAct(s, t, npcBy(s, d.n)); if (!d.a) d.skip = true; }
    else if (d.way === 'mc') { d.fresh = !s.people[d.id]; if (!wCrPeer(s, s.w.P[d.id])) d.skip = true; else d.fc = { tg: Math.round(mktBCrTg(s, s.w.P[d.id])) }; }
    else if (d.way === 'st') d.J = rcJobs(s, s.w.P[d.id]).filter(j => !j.why);
  },
  text(s, d) {
    const t = coT(s), n = d.way === 'lb' && npcBy(s, d.n), L = d.k === 'p' ? srRec(s, d.id) : null, r = L && L.r;
    if (n) return `${n.f === 'band' ? `「${n.n}」 · 밴드 ${(n.pi || []).length}명` : `${n.n} · ${calY(s) - n.by}세 · 솔로 가수`}\n팬 ${fmtFans(d.a.fans)} · 활동 ${lbActYr(d.a)} · 계약 ${yrs(LB_TERM)} · 계약금 ${fmtWon(lbBonus(d.a.fans))}\n\n${coPersTxt(s, 'label')}\n소속 아티스트 ${coCapN(lbActs(t).length, LB_ACT_CAP[coTier(t, 'label')], '팀')} · 자본금 ${fmtWon(coM(t, 'label'))}`;
    if (d.way === 'mc') { const x = s.people[d.id]; return `${coCrLabel(s, x)}\n구독자 ${fmtFans(x.yt.subs)} · 소속 없음 · 계약 2년\n\n${coPersTxt(s, 'mcn')}`; }
    const nm = `${srNm(s.people[d.id] || r)} · ${rcAge(s, 'p', d.id)}세 · ${r.g === '여' ? '여성' : '남성'}`, sk = rcSkLine(s, d.id);
    return [nm, d.way === 'tr' ? `꿈: ${RC_KN[r.k] || (TP_OD[r.k] ? TP_OD[r.k].n : '아직 없음')}` : '', sk].filter(Boolean).join('\n') + (d.pre ? `\n\n아직 연습생을 시작할 나이가 아니다. 지금은 약속만 하고, ${d.pre}세가 되는 ${r.by + d.pre}년에 들어온다.` : '');
  },
  ch(s, d) {
    const t = coT(s), no = { t: '그만둔다', no: 1, f: s => { rcBack(s, d); return ''; } };
    if (d.way === 'lb') return LB_CUTS.map(c => { const b = lbBonus(d.a.fans), p = lbSignP(s, t, d.a, c), mo = coM(t, 'label') >= b; return { t: `레이블 몫 ${pctN(c)}로 계약하자고 한다`, ok: () => mo, h: mo ? `받아들일 가능성 ${fmtPct(p)}` : '자본금이 모자란다', f: s => rcLb(s, d, c, p) }; }).concat([no]);
    if (d.way === 'mc') return CO_MCN_CUTS.map(b => { const x = coMcnView(s, { forecast: { [d.id]: d.fc } }, s.people[d.id]), c = coMcnCut(t, x, b), p = coMcnP(s, t, x, c); return { t: `회사 몫 ${pctN(c)}로 계약하자고 한다`, h: `받아들일 가능성 ${fmtPct(p)}`, f: s => rcMc(s, d, c, p) }; }).concat([no]);
    if (d.way === 'st') return d.J.map(j => ({ t: `${josa(j.job === 'trainer' ? trFieldN(j.k) : CO_JOBS[j.job], '으로')} 와 달라고 한다`, h: `${Object.keys(t.f).length > 1 ? `${coFName(t, j.f)} · ` : ''}월급 ${fmtWon(j.sal)} · 와 줄 가능성 ${fmtPct(SF.yes[3])}`, f: s => rcSt(s, d, j) })).concat([no]);
    const r = srRec(s, d.id).r, p = rcTrP(s, r, d.f, d.tk); return [{ t: d.pre ? `${d.pre}세가 되면 연습생으로 와 달라고 한다` : '연습생으로 와 달라고 한다', h: `와 줄 가능성 ${fmtPct(p)}`, f: s => rcTr(s, d, r, p) }, no];
  },
});
function rcBack(s, d) { if (d.a) coClean(s, d.a.ids, []); if (d.fresh && typeof wCrBack === 'function') wCrBack(s, [d.id]); }
function rcTr(s, d, r, p) {
  const t = coT(s), nm = srNm(s.people[d.id] || r); if (!U.chance(p)) { rcNoSet(s, 'p', d.id); return `${josa(nm, '은는')} ${rcKid(s, 'p', d.id) ? '부모님과 상의한 끝에 ' : ''}제안을 거절했다.`; }
  if (!d.pre) { rcTrIn(s, r, d.f, d.tk); return `${josa(nm, '이가')} 「${coFName(t, d.f)}」 연습생으로 들어왔다.`; }
  rcPwSet(s, r, d.f, d.tk, d.pre); return `${josa(nm, '이가')} ${r.by + d.pre}년에 「${coFName(t, d.f)}」 연습생으로 들어오기로 약속했다.`;
}
function rcLb(s, d, c, p) {
  const t = coT(s), n = npcBy(s, d.n), nm = n.f === 'band' ? `「${n.n}」` : n.n, ok = U.chance(p); coPersUse(s, 'label', ok ? 1 : 0, ok ? 0 : 1);
  if (!ok) { rcBack(s, d); rcNoSet(s, d.k, d.id); return `${josa(nm, '은는')} 제안을 거절했다.`; }
  lbSign(s, t, d.a, c); if (!t.lfirst) { t.lfirst = true; milestone(s, `${age(s)}세에 레이블 「${coFName(t, 'label')}」의 첫 아티스트 ${josa(nm, '과와')} 계약했다.`); }
  return `${josa(nm, '이가')} ${josa(`「${coFName(t, 'label')}」`, '과와')} 계약했다.`;
}
function rcMc(s, d, c, p) {
  const t = coT(s), x = s.people[d.id], nm = mcnCrName(x), ok = U.chance(p); coPersUse(s, 'mcn', ok ? 1 : 0, ok ? 0 : 1);
  if (!ok) { rcBack(s, d); rcNoSet(s, 'p', d.id); return `${josa(nm, '은는')} 제안을 거절했다.`; }
  coMcnSign(s, t, x, c, d.fc); if (!t.mfirst) { t.mfirst = true; milestone(s, `${age(s)}세에 「${t.name}」에 첫 크리에이터 ${josa(nm, '이가')} 들어왔다.`); }
  return `${josa(nm, '이가')} 「${coFName(t, 'mcn')}」에 들어왔다.`;
}
function rcSt(s, d, j) {
  const t = coT(s), r = s.w.P[d.id], nm = srNm(s.people[d.id] || r); if (!U.chance(SF.yes[3])) { rcNoSet(s, 'p', d.id); return `${josa(nm, '은는')} 제안을 거절했다.`; }
  return coHireDo(s, { job: j.job, k: j.k, f: j.f }, coStaffFromW(s, t, r, j.job, j.k, j.f));
}
// ── 약속 ──
function rcPwSet(s, r, f, k, a) { const t = coT(s); r.pw = ['me', s.t + (r.by + a - calY(s)) * 12 - calM(s), f, k, r.k]; (t.pwl = (t.pwl || []).filter(e => e[0] !== r.id)).push([r.id, r.n]); }
function rcTick(s) {
  if (!coOn(s)) return; const t = coT(s);
  if (t.rcx) { for (const q in t.rcx) if (s.t - t.rcx[q] >= RC_.cd) delete t.rcx[q]; if (!Object.keys(t.rcx).length) delete t.rcx; }
  if (t.pwl) t.pwl = t.pwl.filter(([id, nm]) => {
    const r = s.tp.L.find(q => q.id === id), say = x => scLog(s, x, ['p', id], nm);
    if (!r || !r.pw || r.pw[0] !== 'me' || r.ag || !t.f[r.pw[2]] || ![r.pw[3], r.pw[4]].includes(r.k) /* 그사이 꿈을 바꿨다 */) { if (r) delete r.pw; say(`${nm}의 연습생 약속이 없던 일이 됐다.`); return false; }
    if (s.t < r.pw[1]) return true; const f = r.pw[2];
    if (coTrFree(s, t, f) > 0) { rcTrIn(s, r, f, r.pw[3]); say(`${josa(nm, '이가')} 약속대로 「${coFName(t, f)}」 연습생으로 들어왔다.`); return false; }
    if (s.t - r.pw[1] < RC_.wait) return true; delete r.pw; say(`연습실에 자리가 없어 ${nm}의 연습생 약속이 없던 일이 됐다.`); return false;
  });
  if (t.pwl && !t.pwl.length) delete t.pwl;
}
// 회사를 닫거나 물러남: 거절 기록 · 약속
function rcEnd(s, t) { const I = new Set((t.pwl || []).map(e => e[0])); if (I.size && tpOn(s)) for (const r of s.tp.L) if (I.has(r.id) && r.pw && r.pw[0] === 'me') delete r.pw; delete t.pwl; delete t.rcx; }
