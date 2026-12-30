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
// 맡을 사람 [기록, 직원, 직무] (일에 맞는 직무 · 담당 분야 · 스카우트 순)
function scWho(s, k, id) {
  if (!scCan(s, k, id) || scIng(s, k, id) || scDone(s, k, id)) return null;
  const j = scJobOf(s, k, id), ks = k === 'p' ? srJobKs(s, id) : new Set(SR_FK.band), fd = x => x.co && x.co.fd && [...ks].some(q => coFdHas(x, q));
  const C = []; for (const t of scH(s)) for (const x of scFree(s, t)) C.push([t, x, (scJob(s, t, x) === j) * 1000 + (fd(x) ? 500 : 0) + lv(x, 'scout')]);
  C.sort((a, b) => b[2] - a[2]); const c = C[0]; return c ? [c[0], c[1], scJob(s, c[0], c[1])] : null;
}
function scPut(s, k, id) {
  const c = scWho(s, k, id); if (!c) return null;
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
function rcJobs(s, r, nr) { // nr: 가까운 사람 (v468)
  const t = coT(s), y = calY(s), O = [];
  for (const f in t.f) if (rcOwn(s, f)) for (const job of CO_NEW_JOBS[f] || []) {
    const KS = job === 'trainer' ? (f === 'label' ? LB_TR_FIELDS : f === 'vidol' ? coFdKs('vidol').filter(Boolean) : CO_TR_FIELDS).filter(k => coWOk(s, r, job, k, y, nr)).sort((a, b) => coWLv(r, job, b, f) - coWLv(r, job, a, f)).slice(0, 1) : coWOk(s, r, job, null, y, nr) ? [null] : [];
    for (const k of KS) { const L = coWLv(r, job, k, f), full = coStaffSeat(s, t, f, job) <= 0 || !CO_MULTI.includes(job) && coStaff(s, job, f).length; O.push({ job, k, f, L, d: L - 27 - (coTier(t, f) - 1) * 12, sal: rvSal(r, coStaffSal(job, f, L)), why: full ? CO_SEAT_NO : '' }); }
  }
  return O.sort((a, b) => !!a.why - !!b.why || b.d - a.d).slice(0, RC_.jobs);
}
// 이 사람(팀)을 데려올 길 { way, f, why 지금은 못 하는 까닭, pre 약속만 하는 해 } — 없으면 null
function rcWay(s, k, id) { // v461: 군 복무 중이면 길은 보이되 지금은 못 데려온다
  const w = rcWay0(s, k, id), n = w && !w.why && w.n && npcBy(s, w.n); if (w && !w.why && (n ? n.ml : k === 'p' && milOn(s, id))) w.why = '군 복무 중'; return w;
}
function rcWay0(s, k, id) {
  if (!wOn(s) || !coOn(s)) return null; const t = coT(s), y = calY(s), n = k === 'n' ? npcBy(s, id) : srActOf(s, id);
  if (n) {
    if (k === 'p' && n.f !== 'solo' || !['band', 'solo'].includes(n.f) || n.mk || n.me0 || !rcOwn(s, 'label')) return null; const co = n.ag === '소속 없음' ? null : wcoKeyOf(n.ag); if (n.ag !== '소속 없음' && (!co || n.ce == null || wcoMine(s, co))) return null;
    return { way: 'lb', f: 'label', n: n.id, co /* v453: 다른 회사 */, why: rcLbWhy(s, t, n) };
  }
  const x = s.people[id], L = srRec(s, id), r = L && L.r; if (!r || r.m || r.st === 2 || x && (x.alive === false || x.coT || x.co && x.co.role !== 'cand')) return null;
  if (L.pool) {
    const a = y - r.by, ag = r.ag && AG[r.ag], k1 = [r.k].concat(r.prd && r.prd.ky != null ? PDG_K[r.prd.k] || [] : [] /* v455: 알려진 영재는 꿈이 달라도 그 분야로 */).find(q => RC_KF[q] && rcOwn(s, RC_KF[q]) && a >= TP.age[q][0] - RC_.pre && (r.ag || a <= TP.age[q][1])); if (!k1 || r.ag && (!ag || tpMine(s, ag))) return null; const f = RC_KF[k1], A = TP.age[k1];
    return { way: 'tr', f, k: k1, co: r.ag ? 'ag:' + r.ag : null, pre: a < A[0] ? A[0] : 0, why: r.pw ? '들어가기로 약속한 회사가 있다' : auIn(s, id) ? '오디션 프로그램에 나가는 중' : a >= A[0] && coTrFree(s, t, f) <= 0 ? '연습실에 자리가 없다' : '' };
  }
  if (r.yc) return rcOwn(s, 'mcn') && mktBSubs(s, id) >= 10 ** 3.3 ? { way: 'mc', f: 'mcn', co: r.yc[4] && AG[r.yc[4]] ? 'ag:' + r.yc[4] : null, why: coMcnPool(s, t).includes(r) ? '' : 'MCN에 견줘 너무 큰 채널이다' } : null;
  if (!wcoFree(s, r)) { const e = rcSeat(s, id), J = e ? rcJobsE(s, r, e) : []; return e ? { way: 'st', co: e.k, f: J.length ? J[0].f : null, st: J.length, why: J.length ? J[0].why : '' } : null; } // v453: 다른 회사의 스태프
  const J = rcJobs(s, r); return J.length ? { way: 'st', f: J[0].f, why: J[0].why } : null;
}
function rcAge(s, k, id) { const x = s.people[id], L = k === 'p' ? srRec(s, id) : null, z = x || L && L.r; return z ? calY(s) - z.by : 99; }
function rcKid(s, k, id) { return k === 'p' && rcAge(s, k, id) < RC_.adult; }
function rcCd(s, k, id) { const t = coT(s), v = t.rcx && t.rcx[`${k}:${id}`]; return v == null ? 0 : Math.max(0, RC_.cd - (s.t - v)); }
function rcNoSet(s, k, id) { const t = coT(s); (t.rcx = t.rcx || {})[`${k}:${id}`] = s.t; }
// 한 사람으로 활동하는 가수는 사람 카드 · 업계 카드 어느 쪽에서 불러도 같은 번호로 (사람 번호)
// ── v468: 가족 · 가까운 사람 부르기 ── (사용자 2026-12-26 "회사 채용도 허용") 조사하지 않아도 직원 자리를 권할 수 있다. 받아들일지는 사이와 지금 벌이로 (학교에서 부를 때와 같은 식 — tckn.js tcKnP)
//   다른 회사에 다니면 지금 하는 일 그대로 옮겨 온다. 그 크기의 회사 직원에게 바라는 실력 (company.js coStaffLE)보다 많이 모자라면 낙하산 소문 (nepo.js)
function rcNear(s, k, id) {
  const x = k === 'p' && coOn(s) && wOn(s) && s.people[id], r = x && s.w.P[id]; if (!r || !npRel(s, s.me, id) /* 가족 · 친밀도 65부터 */ || x.alive === false || x.co || x.coT || x.hidden || x.rel === '제자' || r.st === 2 || r.m || !r.sk) return null;
  const e = wcoFree(s, r) ? null : rcSeat(s, id), a = calY(s) - r.by; if (a < CO_SW.a[0] || a > CO_SW.a[1]) return null; const J = (e ? rcJobsE(s, r, e) : rcJobs(s, r, 1)).filter(j => !kidNoCo(s, id, j.job)); if (!J.length) return null;
  return { J, e, why: milOn(s, id, r) ? '군 복무 중' : J[0].why };
}
function rcNearP(s, id, j, e) { const P = TKN.ok, x = s.people[id], n = e ? sfCur(s, e) : /^(은퇴$|전 |구직 중$)/.test(x.job || '') ? 0 : payForm(s, x); return U.clamp(P[0] + P[1] * ((x.aff || 0) - 50) + P[2] * (j.sal - n) / 1e4, P[3], P[4]); }
function rcNearHit(s, j, id) {
  const t = coT(s), rel = npRel(s, s.me, id), le = coStaffLE(coTier(t, j.f), j.job), q = npMul(rel, le - j.L, j.L); return q ? npCoHit(s, t, j.f, j.job, id, q, rel, 0) : '';
}
// ── v471: 자녀에게 연습생 자리를 권한다 ── (사용자 2026-12-27 "권할 수 있게") 꿈이 그 일일 때만. 부모가 권하는 것이라 조사는 하지 않는다. 또래 연습생보다 많이 모자라면 낙하산 소문 (nepo.js)
function rcKidT(s, k, id) {
  const x = k === 'p' && coOn(s) && wOn(s) && tpOn(s) && s.people[id], r = x && kidOwn(x) && x.alive !== false && !x.co ? s.tp.L.find(q => q.id === id) : null, f = r && !r.ag && !r.m && RC_KF[r.k]; if (!f || !rcOwn(s, f)) return null;
  const a = pAge(s, x), A = TP.age[r.k]; if (a < A[0] || a > A[1]) return null; const t = coT(s);
  return { r, f, k: r.k, why: milOn(s, id, r) ? '군 복무 중' : r.pw ? '들어가기로 약속한 회사가 있다' : x.kq ? '다른 회사에 합격했다' : auIn(s, id) ? '오디션 프로그램에 나가는 중' : coTrFree(s, t, f) <= 0 ? '연습실에 자리가 없다' : '' };
}
function rcOpen(s, a, k, id) {
  if (a === 'kidt') { const N = rcKidT(s, k, id); if (N && !N.why) fireEvent(s, 'co_kidt', { id }); return; }
  if (a === 'near') { const N = rcNear(s, k, id); if (N && !N.why && !rcCd(s, k, id)) fireEvent(s, 'co_near', { id }); return; }
  if (!scDone(s, k, id)) return; const b = rcActs(s, k, id).find(z => z.a === a); if (!b || b.why) return; const w = rcWay(s, k, id);
  if (a === 'offx') { delete coT(s).rcw[w.n]; toast('걸어 둔 제의를 거뒀다'); return; }
  if (a === 'ask') { fireEvent(s, 'sf_ask', { tg: id }); return; } if (a === 'rec') { fireEvent(s, 'sf_rec', { id }); return; }
  fireEvent(s, 'co_reach', { k, id, way: w.way, f: w.f, n: w.n, tk: w.k, pre: w.pre || 0, co: w.co || null, md: a === 'reach' ? '' : a });
}
// 단추에 보이는 와 줄 가능성 (레이블은 몫을 가장 적게 부를 때. 크리에이터는 접촉 창에서)
function rcBoxP(s, id, w) {
  const n = w.way === 'lb' ? npcBy(s, w.n) : null, p = n ? lbSignP(s, coT(s), { fans: Math.round(npcFans(n)), type: n.f === 'band' ? 'band' : n.io ? 'idol' : 'ssw' }, LB_CUTS[0]) : w.way === 'tr' ? rcTrP(s, srRec(s, id).r, w.f, w.k) : w.way === 'st' ? SF.yes[3] : null;
  return p == null ? '' : ` · 와 줄 가능성 ${fmtPct(p)}`;
}
// 카드의 큰 단추 (조사를 마친 사람만)
function rcBox(s, k, id) {
  const kt = rcKidT(s, k, id); if (kt) return `<div class="rc-box"><button type="button" class="rc-b" data-rcgo="kidt:${k}:${U.esc(id)}"${kt.why ? ' disabled' : ''}><b>연습생으로 권한다</b><span>${U.esc(kt.why || `「${coFName(coT(s), kt.f)}」 ${RC_KN[kt.k]}`)}</span></button></div>`;
  const nr = rcNear(s, k, id), cd = nr ? rcCd(s, k, id) : 0, nh = nr ? `<button type="button" class="rc-b" data-rcgo="near:${k}:${U.esc(id)}"${nr.why || cd ? ' disabled' : ''}><b>회사로 부른다</b><span>${U.esc(cd ? `거절했다 · ${cd}달 뒤에 다시 부를 수 있다` : nr.why || nr.J.slice(0, 2).map(j => rcJobN(s, j)).join(' · '))}</span></button>` : '', box = h => h ? `<div class="rc-box">${h}</div>` : '';
  if (!scDone(s, k, id)) return box(nh); const L = k === 'p' ? srRec(s, id) : null, r = L && L.r;
  if (r && L.pool && r.pw && r.pw[0] === 'me') return `<div class="rc-box"><div class="rc-w"><b>연습생 약속</b><span>${ymOfT(s, r.pw[1]).y}년에 들어온다</span></div></div>`;
  const w = nr && rcWay(s, k, id), A = rcActs(s, k, id).filter(b => !(b.a === 'reach' && w && w.way === 'st')); // v453 · v468: 직원으로 부르는 길은 위의 단추 하나로
  return box(nh + A.map(b => `<button type="button" class="rc-b${b.alt ? ' alt' : ''}" data-rcgo="${b.a}:${k}:${U.esc(id)}"${b.why ? ' disabled' : ''}><b>${b.t}</b><span>${U.esc(b.why || b.sub || '')}</span></button>`).join(''));
}
function rcClick(s, v) {
  if (s.pending) { UI.minimized = false; closePanel(); showEvent(); return; }
  const [a, k] = v.split(':', 2); rcOpen(s, a, k, v.slice(a.length + k.length + 2)); if (s.pending) { closePanel(); UI.minimized = false; save(s); showEvent(); stopLoop(); } else { save(s); renderPanel(); }
}
// 연습생으로 들어온다 (교내 오디션에서 데려올 때와 같은 길 — school.js schAudTake)
function rcTrIn(s, r, f, k) {
  const t = coT(s); if (r.k !== k && typeof rcDream === 'function') rcDream(s, r, k); const x = tpPerson(s, r, t, `${coFName(t, f)} 캐스팅`); schMeIn(s, t, f, [x.id], 5);
  delete r.pw; tpTake(s, [x.id]); x.job = '연습생'; x.co.role = 'tr'; x.co.since = s.t; delete x.co.re; t.tr.push(x.id); coSeatAuto(s, t, x); return x;
}
E({
  id: 'co_kidt', cat: '가족', tag: 'family', keepPop: true, title: '연습생으로 권하기',
  cond: (s, d) => { const N = d && rcKidT(s, 'p', d.id); return !!N && !N.why; },
  text: (s, d) => { const x = s.people[d.id], N = rcKidT(s, 'p', d.id); return `${x.name} · ${pAge(s, x)}세 · ${x.rel}\n꿈: ${kidDrN(N.k)}\n${learnedSkills(x).filter(k => k !== 'study').sort((a, b) => lv(x, b) - lv(x, a)).slice(0, 4).map(k => `${SKILLS[k].n} ${lvi(x, k)}`).join(' · ')}`; },
  ch: (s, d) => [{ t: '그만둔다', no: 1, f: () => '' }, { t: '권한다', h: `「${coFName(coT(s), rcKidT(s, 'p', d.id).f)}」 ${KA_J[rcKidT(s, 'p', d.id).k]}`, f: s => {
    const x = s.people[d.id], N = rcKidT(s, 'p', d.id), t = coT(s), v = npTrV(s, N.r), m = npPeer(s, t, N.f, N.r); x.kok = 1; delete x.kno; rcTrIn(s, N.r, N.f, N.k); const q = m == null ? 0 : npMul(2, m - v, v);
    return `${josa(x.name, '이가')} 「${coFName(t, N.f)}」 연습생이 됐다.${q ? npTrHit(s, t, N.f, x.id, q, 2) : ''}`;
  } }],
});
function rcSkLine(s, id) { const x = srEye(s, id); if (!x || !x.sk) return ''; return learnedSkills(x).filter(k => k !== 'study').map(k => [k, piSkView(s, x, k)]).sort((a, b) => b[1].hi - a[1].hi).slice(0, 4).map(([k, v]) => `${SKILLS[k].n} ${v.lo === v.hi ? v.lo : `${v.lo}~${v.hi}`}`).join(' · '); }
E({
  id: 'co_reach', cat: '캐스팅', tag: 'career', bg: 'meeting', keepPop: true,
  title: (s, d) => d.md === 'off' ? '계약이 끝나는 달의 제의' : d.k === 'p' && d.way !== 'st' && rcKid(s, d.k, d.id) ? (d.md === 'tp' ? '부모님께 몰래 연락' : '부모님께 연락') : d.md === 'tp' || d.way === 'st' && d.co ? '몰래 접촉' : '접촉',
  cond: s => coOn(s),
  init(s, d) {
    const t = coT(s);
    if (d.way === 'lb') { d.a = lbMakeAct(s, t, npcBy(s, d.n)); if (!d.a) d.skip = true; }
    else if (d.way === 'mc') { d.fresh = !s.people[d.id]; if (!wCrPeer(s, s.w.P[d.id])) d.skip = true; else d.fc = { tg: Math.round(mktBCrTg(s, s.w.P[d.id])) }; }
    else if (d.way === 'st') { const r = s.w.P[d.id], e = d.co && rcSeat(s, d.id); d.J = (d.co ? e ? rcJobsE(s, r, e) : [] : rcJobs(s, r)).filter(j => !j.why); if (!d.J.length) d.skip = true; }
  },
  text(s, d) {
    const t = coT(s), n = d.way === 'lb' && npcBy(s, d.n), L = d.k === 'p' ? srRec(s, d.id) : null, r = L && L.r;
    if (n) return `${n.f === 'band' ? `「${n.n}」 · 밴드 ${(n.pi || []).length}명` : `${n.n} · ${calY(s) - n.by}세 · 솔로 가수`}\n팬 ${fmtFans(d.a.fans)} · 활동 ${lbActYr(d.a)} · 계약 ${yrs(LB_TERM)} · 계약금 ${fmtWon(lbBonus(d.a.fans))}${d.co ? `\n지금 회사 「${n.ag}」 · ${rcYm(s, n.ce)}까지 계약 (${n.ce - s.t}달 남음)` : ''}\n\n${coPersTxt(s, 'label')}\n소속 아티스트 ${coCapN(lbActs(t).length, LB_ACT_CAP[coTier(t, 'label')], '팀')} · 자본금 ${fmtWon(coM(t, 'label'))}`;
    if (d.way === 'mc') { const x = s.people[d.id]; return `${coCrLabel(s, x)}\n구독자 ${fmtFans(x.yt.subs)} · ${d.co ? `「${wcoSlot(d.co).n}」 소속` : '소속 없음'} · 계약 2년\n\n${coPersTxt(s, 'mcn')}`; }
    const nm = `${srNm(s.people[d.id] || r)} · ${rcAge(s, 'p', d.id)}세 · ${r.g === '여' ? '여성' : '남성'}`, sk = rcSkLine(s, d.id);
    return [nm, d.way === 'tr' ? `꿈: ${RC_KN[r.k] || (TP_OD[r.k] ? TP_OD[r.k].n : '아직 없음')}` : '', d.co && wcoSlot(d.co) ? `지금 회사 「${wcoSlot(d.co).n}」` : '', sk].filter(Boolean).join('\n') + (d.pre ? `\n\n아직 연습생을 시작할 나이가 아니다. 지금은 약속만 하고, ${d.pre}세가 되는 ${r.by + d.pre}년에 들어온다.` : '');
  },
  ch(s, d) {
    const t = coT(s), no = { t: '그만둔다', no: 1, f: s => { rcBack(s, d); return ''; } };
    if (d.way === 'lb') return LB_CUTS.map(c => { const b = lbBonus(d.a.fans), p = lbSignP(s, t, d.a, c), mo = coM(t, 'label') >= b; return { t: `레이블 몫 ${pctN(c)}로 계약하자고 한다`, ok: () => mo, h: !mo ? '자본금이 모자란다' : d.md === 'off' ? `재계약하지 않을 가능성 ${fmtPct(1 - npcCtP(s, npcBy(s, d.n)))} · 받아들일 가능성 ${fmtPct(p)}` : d.md === 'tp' ? `받아들일 가능성 ${fmtPct(Math.max(0, p - RC_TP.less))} · 템퍼링 위험 ${fmtPct(rcRisk(npcBy(s, d.n).ce - s.t))}` : `받아들일 가능성 ${fmtPct(p)}`, f: s => d.md === 'off' ? rcOff(s, d, c) : d.md === 'tp' ? rcTp(s, d, c, Math.max(0, p - RC_TP.less)) : rcLb(s, d, c, p) }; }).concat([no]);
    if (d.way === 'mc') return CO_MCN_CUTS.map(b => { const x = coMcnView(s, { forecast: { [d.id]: d.fc } }, s.people[d.id]), c = coMcnCut(t, x, b), p = coMcnP(s, t, x, c); return { t: `회사 몫 ${pctN(c)}로 계약하자고 한다`, h: `받아들일 가능성 ${fmtPct(p)}`, f: s => rcMc(s, d, c, p) }; }).concat([no]);
    if (d.way === 'st') return d.J.map(j => ({ t: `${josa(j.job === 'trainer' ? trFieldN(j.k) : CO_JOBS[j.job], '으로')} 와 달라고 한다`, h: `${Object.keys(t.f).length > 1 ? `${coFName(t, j.f)} · ` : ''}월급 ${fmtWon(j.sal)} · 와 줄 가능성 ${fmtPct(d.co ? RC_TP.st : SF.yes[3])}`, f: s => rcSt(s, d, j) })).concat([no]);
    const r = srRec(s, d.id).r, p0 = rcTrP(s, r, d.f, d.tk), p = d.md === 'tp' ? Math.max(0, p0 - RC_TP.less) : p0; if (d.md === 'tp') return [{ t: '우리 회사로 옮겨 오라고 한다', h: `와 줄 가능성 ${fmtPct(p)} · 템퍼링 위험 ${fmtPct(rcRisk(1))}`, f: s => rcTp(s, d, 0, p) }, no];
    return [{ t: d.pre ? `${d.pre}세가 되면 연습생으로 와 달라고 한다` : '연습생으로 와 달라고 한다', h: `와 줄 가능성 ${fmtPct(p)}`, f: s => rcTr(s, d, r, p) }, no];
  },
});
function rcJobN(s, j) { return `${Object.keys(coT(s).f).length > 1 ? coFName(coT(s), j.f) + ' ' : ''}${j.job === 'trainer' ? trFieldN(j.k) : CO_JOBS[j.job]}`; }
E({
  id: 'co_near', cat: '캐스팅', tag: 'career', bg: 'meeting', keepPop: true, title: '회사로 부르기',
  cond: s => coOn(s),
  init(s, d) { const N = rcNear(s, 'p', d.id); d.e = N && N.e; d.J = N && !N.why ? N.J.filter(j => !j.why) : []; if (!d.J.length) d.skip = true; },
  text(s, d) { const x = s.people[d.id], j = d.e ? (heirSeatOf(s, s.w.P[d.id]) || {}).n || x.job : x.job; return [`${srNm(x)} · ${pAge(s, x)}세 · ${tcKnW(s, d.id)}`, j ? `지금: ${j}` : '', rcSkLine(s, d.id)].filter(Boolean).join('\n'); },
  ch(s, d) {
    return d.J.map(j => { const p = rcNearP(s, d.id, j, d.e); return { t: `${josa(rcJobN(s, j), '으로')} 와 달라고 한다`, h: `월급 ${fmtWon(j.sal)} · 받아들일 가능성 ${fmtPct(p)}`, f: s => rcNearGo(s, d, j, p) }; }).concat([{ t: '그만둔다', no: 1, f: () => '' }]);
  },
});
function rcNearGo(s, d, j, p) {
  const t = coT(s), r = s.w.P[d.id], nm = srNm(s.people[d.id]); if (!U.chance(p) || d.e && !sfTakeOut(s, { id: d.id, e: d.e })) { rcNoSet(s, 'p', d.id); return `${josa(nm, '은는')} 거절했다.`; }
  const x = coStaffFromW(s, t, r, j.job, j.k, j.f); x.co.sal = Math.max(x.co.sal || 0, j.sal); return coHireDo(s, { job: j.job, k: j.k, f: j.f }, x) + rcNearHit(s, j, x.id);
}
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
  const t = coT(s), r = s.w.P[d.id], nm = srNm(s.people[d.id] || r), e = d.co ? rcSeat(s, d.id) : null; if (!U.chance(d.co ? RC_TP.st : SF.yes[3]) || d.co && (!e || !sfTakeOut(s, { id: d.id, e }))) { rcNoSet(s, 'p', d.id); return `${josa(nm, '은는')} 제안을 거절했다.`; }
  const x = coStaffFromW(s, t, r, j.job, j.k, j.f); x.co.sal = Math.max(x.co.sal || 0, j.sal); return coHireDo(s, { job: j.job, k: j.k, f: j.f }, x); // 말한 월급 그대로 (다니던 회사의 월급은 나오며 지워진다)
}
// ── 약속 ──
function rcPwSet(s, r, f, k, a) { const t = coT(s); r.pw = ['me', s.t + (r.by + a - calY(s)) * 12 - calM(s), f, k, r.k]; (t.pwl = (t.pwl || []).filter(e => e[0] !== r.id)).push([r.id, r.n]); }
function rcTick(s) {
  if (!coOn(s)) return; const t = coT(s); rcTpTick(s); /* v453 */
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
function rcEnd(s, t) { rcEndSay(s, t); /* v453 */ const I = new Set((t.pwl || []).map(e => e[0])); if (I.size && tpOn(s)) for (const r of s.tp.L) if (I.has(r.id) && r.pw && r.pw[0] === 'me') delete r.pw; delete t.pwl; delete t.rcx; rcTpEnd(t); /* v453 */ }

// ───── v453: 접촉 ② 다른 회사 사람 · 서치펌의 추천 (14-10) ─────
// 사용자 (2026-12-26): "서치펌 없이 접촉하는 건 템퍼링 논란(아티스트) 또는 관심도 못 받음(스태프)" · "애초에 서치펌은 아티스트를 찾아주는 회사가 아닌데 템퍼링이라는 개념이 있나"
//   다른 회사의 밴드 · 솔로 가수 (레이블): 정식 — 계약이 끝나는 달에 제의 (회사 기록 rcw { 업계 번호: [회사 몫] } — npc.js npcCtEnd0이 재계약을 먼저 굴리고, 재계약하지 않기로 한 사람만 제의를 듣는다) · 몰래 — 계약이 ct달 남았을 때만
//   다른 회사의 연습생 (기획사): 몰래만. 응하면 다음 달에 옮겨 온다
//   몰래 접촉은 템퍼링: 올 가능성은 정식 식 − tp.less, 접촉한 달에 tp.hit (거절이면 tp.no)로 걸리고, 약속한 뒤 달마다 tp.mon (버츄얼 아이돌의 vi_tamper와 같은 값). 약속은 rct { '종류:번호': [달, 회사 몫, 분야, 맡길 일] }
//   걸리면 평판 − rep, 약속이 없던 일이 되고, 그 회사 사람에게 tp.ban달 접촉하지 못한다 (rcb { 회사 열쇠: 달 }). 사과할지는 플레이어가 (co_tamper)
//   다른 회사의 스태프: 몰래 접촉은 tp.st로 거의 무시당한다 (템퍼링은 아니다 — 가수 · 연습생에게만). 서치펌에 지목해 의뢰하는 길이 따로 있다 (sf_ask의 tg — searchfirm.js)
//   서치펌 (플레이어가 운영하거나 다니는): 조사한 스태프 · 경영진을 맡은 의뢰에 추천한다 (의뢰 기록 q.tg — 플레이어가 맡은 의뢰는 추천 창 명단에, 헤드헌터가 맡은 의뢰는 그 사람부터 접촉)
const RC_TP = { ct: [6, 24], less: 0.15, hit: 0.15, no: 0.3, mon: 0.03, ban: 24, rep: 6, st: 0.03, sev: 2 };
function rcRisk(m) { return 1 - (1 - RC_TP.hit) * Math.pow(1 - RC_TP.mon, m); }
function rcYm(s, t) { const q = ymOfT(s, t); return `${q.y}년 ${q.m}월`; }
function rcLbA(n) { return { fans: Math.round(npcFans(n)), type: n.f === 'band' ? 'band' : n.io ? 'idol' : 'ssw' }; } // 받아들일 가능성 셈 (lbSignP)에 드는 값만
// 그 밴드 · 솔로를 레이블이 지금 받지 못하는 까닭
function rcLbWhy(s, t, n) {
  const cap = LB_ACT_CAP[coTier(t, 'label')];
  return (n.pi || []).some(i => lbBusy(s.people[i])) ? '플레이어 회사에서 다른 일을 하는 사람이 있다' : n.ph === 'rest' ? '활동을 쉬는 중' : npcFans(n) > lbFanCap(t, coHHc(coHHSc(s, 'label')), n.f === 'band') ? '레이블에 견줘 너무 큰 아티스트다' : lbActs(t).length >= cap ? `${coSizeN(t, 'label')}은 아티스트를 ${cap}팀까지 둔다` : '';
}
function rcBan(s, key) { const t = coT(s), v = t.rcb && t.rcb[key]; return v != null && s.t - v < RC_TP.ban ? v + RC_TP.ban : 0; }
// 그 스태프가 지금 앉은 자리 { k 회사, g 팀, id, mem 팀원 } (lead.js) — 없으면 null
function rcSeat(s, id) {
  const e = ldLeads(s).find(z => z.id === id && ldTop(s, z.k, z.g) === id) || ldMems(s).find(z => z.id === id); if (e) return e;
  const r = s.w.P[id], k = r && r.ps && r.ps[4], c = k && s.w.C[k]; if (c && !wcoMine(s, k)) for (const b of ['xp', 'xe']) if ((c[b] || []).includes(id)) return { k, g: b, id, mem: 1 }; return null;
}
// ── 서치펌에 지목 ── 그 사람에게 맞는 플레이어 회사의 자리 [{ f, o 자리 (sfMeSeats) }]
function rcAsk(s, id) {
  if (!coOn(s) || !sfOn(s)) return null; const t = coT(s), e = rcSeat(s, id), r = s.w.P[id], O = []; if (!e || !r) return null; const b = sfG(e.g); let any = false;
  for (const f in t.f) {
    if (!rcOwn(s, f) || sfMeWhy(s, t, f)) continue; const V = sfMeV(s, t, f);
    for (const o of sfMeSeats(s, t, f)) {
      const g = SF_MG[o.job], tk = o.job === 'trainer' ? o.k : o.job === 'tmgr' ? 'mgr' : null; if (o.why || !(g === b || g === 'hd' && !e.mem || g === 'ceo' && b === 'hd') || g === 'tr' && tk !== (cuIsM(r) ? 'mgr' : r.tk) || g === 'ceo' && b !== 'hd') continue; any = true;
      if (sfOne(s, sfMeQo(f, o, sfCos(s)[0], 0, 0), V, id)) O.push({ f, o });
    }
  }
  return any ? O : null;
}
// 다른 회사의 스태프를 몰래 부를 자리: 지금 하는 일 그대로 (rcJobs와 같은 꼴)
function rcJobsE(s, r, e) {
  const t = coT(s), b = sfG(e.g), O = [];
  for (const f in t.f) if (rcOwn(s, f)) for (const job of CO_NEW_JOBS[f] || []) {
    if ((job === 'hf' ? 'hf' : SF_MG[job]) !== b || job === 'trainer' && !(f === 'label' ? LB_TR_FIELDS : f === 'vidol' ? coFdKs('vidol').filter(Boolean) : CO_TR_FIELDS).includes(r.tk) || job === 'tmgr' !== (b === 'tr' && cuIsM(r))) continue;
    const k = job === 'trainer' ? r.tk : null, L = coWLv(r, job, k, f), full = coStaffSeat(s, t, f, job) <= 0 || !CO_MULTI.includes(job) && coStaff(s, job, f).length; O.push({ job, k, f, L, sal: Math.max(rvSal(r, coStaffSal(job, f, L)), sfCur(s, e)), why: full ? CO_SEAT_NO : '' });
  }
  return O.sort((a, b) => !!a.why - !!b.why || b.L - a.L).slice(0, RC_.jobs);
}
// ── 의뢰에 추천 ── 맡은 의뢰 가운데 이 사람이 맞는 것
function rcRecQ(s, id) {
  if (!sfOn(s) || !s.w.shf || !s.w.P[id]) return []; const L = coOn(s) && sfMyF(s) && !coCeo(coT(s), 'sf') ? sfQs(s, SFK) : hfMe(s) ? [hfQ(s)].filter(Boolean) : [];
  return L.filter(q => q.k !== 'me' && sfStill(s, q) && sfOne(s, q, null, id));
}
// 카드의 큰 단추들 [{ a 할 일, t, sub, why, alt }] (조사를 마친 사람만)
function rcActs(s, k, id) {
  const O = [], w = rcWay(s, k, id), cd = coOn(s) ? rcCd(s, k, id) : 0, no = cd ? `거절했다 · ${cd}달 뒤에 다시 접촉할 수 있다` : '', kid = rcKid(s, k, id);
  if (w && !w.co) O.push({ a: 'reach', t: kid ? '부모님께 연락' : '접촉', sub: `${coFName(coT(s), w.f)} · ${{ tr: '연습생', lb: '소속 아티스트', mc: '소속 크리에이터', st: '직원' }[w.way]}${rcBoxP(s, id, w)}`, why: no || w.why });
  if (w && w.co) {
    const ban = rcBan(s, w.co), bw = ban ? `이 회사 사람에게는 ${rcYm(s, ban)}까지 접촉할 수 없다` : '', t = coT(s);
    if (w.way === 'lb') {
      const n = npcBy(s, w.n), a = rcLbA(n), p = lbSignP(s, t, a, LB_CUTS[0]), m = n.ce - s.t, C = RC_TP.ct;
      const of = t.rcw && t.rcw[n.id], tp = t.rct && t.rct['n:' + n.id]; if (tp) { O.push({ a: 'tp', alt: 1, t: '몰래 접촉한다', sub: '', why: `${rcYm(s, n.ce)}에 옮겨 오기로 몰래 약속했다` }); return O; }
      O.push(of ? { a: 'offx', t: '걸어 둔 제의를 거둔다', sub: `${rcYm(s, n.ce)}에 제의한다 · 레이블 몫 ${pctN(of[0])}`, why: '' } : { a: 'off', t: '계약이 끝나는 달에 제의한다', sub: `레이블 · 올 가능성 ${fmtPct((1 - npcCtP(s, n)) * p)}`, why: bw || w.why });
      O.push({ a: 'tp', alt: 1, t: '몰래 접촉한다', sub: `올 가능성 ${fmtPct(Math.max(0, p - RC_TP.less))} · 템퍼링 위험 ${fmtPct(rcRisk(m))}`, why: bw || no || w.why || (m < C[0] ? `계약이 ${C[0]}달도 남지 않았다` : m > C[1] ? `계약이 ${C[1]}달 넘게 남았다` : '') });
    } else if (w.way === 'tr') { const r = srRec(s, id).r, tp = t.rct && t.rct['p:' + id]; O.push({ a: 'tp', alt: 1, t: kid ? '부모님께 몰래 연락한다' : '몰래 접촉한다', sub: `와 줄 가능성 ${fmtPct(Math.max(0, rcTrP(s, r, w.f, w.k) - RC_TP.less))} · 템퍼링 위험 ${fmtPct(rcRisk(1))}`, why: tp ? '다음 달에 옮겨 오기로 몰래 약속했다' : bw || no || w.why }); }
    else if (w.way === 'mc') O.push({ a: 'reach', t: kid ? '부모님께 연락' : '접촉', sub: `${coFName(t, 'mcn')} · 소속 크리에이터`, why: bw || no || w.why });
    else { const A = rcAsk(s, id); if (A) O.push({ a: 'ask', t: '서치펌에 지목해 의뢰한다', sub: A.length ? A.map(z => z.o.n).slice(0, 2).join(' · ') : '', why: A.length ? '' : '지금은 서치펌이 옮길 수 있는 사람이 아니다' }); if (w.st) O.push({ a: 'reach', alt: 1, t: '몰래 접촉한다', sub: `와 줄 가능성 ${fmtPct(RC_TP.st)}`, why: bw || no || w.why }); }
  }
  const Q = k === 'p' ? rcRecQ(s, id) : []; if (Q.length) O.push({ a: 'rec', alt: O.length ? 1 : 0, t: '의뢰에 추천한다', sub: Q.some(q => q.tg === id) ? '추천했다' : Q.map(hfQn).slice(0, 2).join(' · '), why: Q.every(q => q.tg === id) ? '추천했다' : '' });
  return O;
}
// ── 계약이 끝나는 달 (npc.js npcCtEnd0) ── 'in' 플레이어의 레이블로 왔다 · 're' 재계약했다 · 'no' 재계약하지 않고 제의도 받지 않았다 · null 걸어 둔 것이 없다
function rcCtEnd(s, n) {
  const t = coOn(s) ? coT(s) : null, q = 'n:' + n.id, tp = t && t.rct && t.rct[q], of = t && t.rcw && t.rcw[n.id]; if (!tp && !of) return null;
  const nm = rcNN(n), say = x => scLog(s, x, ['n', n.id], n.n); if (tp) delete t.rct[q]; if (of) delete t.rcw[n.id];
  if (tp && U.chance(RC_TP.mon)) { rcCaught(s, 'n', n.id, tp[2]); return null; }
  const w = t.f.label && !coCeo(t, 'label') ? rcLbWhy(s, t, n) : '레이블이 없다', b = lbBonus(npcFans(n));
  if (w || coM(t, 'label') < b) { say(`${nm}에게 ${tp ? '한 약속' : '하려던 제의'}이 없던 일이 됐다. ${w || '자본금이 모자란다'}.`); return null; }
  if (!tp && U.chance(npcCtP(s, n))) { say(`${josa(nm, '이가')} 「${n.ag}」와 재계약했다. 제의는 전하지 못했다.`); return 're'; }
  const a = lbMakeAct(s, t, n); if (!a) return null; const c = (tp || of)[tp ? 1 : 0];
  if (!tp) { const ok = U.chance(lbSignP(s, t, a, c)); coPersUse(s, 'label', ok ? 1 : 0, ok ? 0 : 1); if (!ok) { coClean(s, a.ids, []); rcNoSet(s, 'n', n.id); if (n.f === 'solo' && n.pi) rcNoSet(s, 'p', n.pi[0]); say(`${josa(nm, '이가')} 「${coFName(t, 'label')}」의 제의를 거절했다.`); return 'no'; } }
  addLog(s, `🎸 ${josa(nm, '이가')} 「${n.ag}」와의 계약을 마치고 ${josa(`「${coFName(t, 'label')}」`, '과와')} 계약했다.`, 'career'); lbSign(s, t, a, c); if (!t.lfirst) { t.lfirst = true; milestone(s, `${age(s)}세에 레이블 「${coFName(t, 'label')}」의 첫 아티스트 ${josa(nm, '과와')} 계약했다.`); } return 'in';
}
function rcNN(n) { return n.f === 'band' ? `「${n.n}」` : n.n; }
// ── 몰래 접촉 ──
function rcTp(s, d, c, p) {
  rcBack(s, d); const t = coT(s), ok = U.chance(p), n = d.way === 'lb' && npcBy(s, d.n), r = n ? null : srRec(s, d.id).r, nm = n ? rcNN(n) : srNm(s.people[d.id] || r), hit = U.chance(ok ? RC_TP.hit : RC_TP.no); if (n) coPersUse(s, 'label', ok ? 1 : 0, ok ? 0 : 1);
  if (!ok) rcNoSet(s, d.k, d.id); if (hit) { rcCaught(s, n ? 'n' : 'p', n ? n.id : d.id, d.f, 1); return `${josa(nm, ok ? '과와' : '은는')} ${ok ? '몰래 약속했지만' : '제안을 거절했고'} 회사가 알아챘다.`; }
  if (!ok) return `${josa(nm, '은는')} 제안을 거절했다.`;
  (t.rct = t.rct || {})[n ? 'n:' + n.id : 'p:' + d.id] = [s.t, c, d.f, d.tk || null, nm]; if (n && t.rcw) delete t.rcw[n.id]; return n ? `${josa(nm, '과와')} 계약이 끝나는 ${rcYm(s, n.ce)}에 옮겨 오기로 몰래 약속했다.` : `${josa(nm, '이가')} 다음 달에 「${coFName(t, d.f)}」로 옮겨 오기로 몰래 약속했다.`;
}
function rcCaught(s, k, id, f, now) {
  const t = coT(s), n = k === 'n' ? npcBy(s, id) : null, L = n ? null : srRec(s, id), r = L && L.r, key = n ? wcoKeyOf(n.ag) : r && r.ag ? 'ag:' + r.ag : null, sl = key && wcoSlot(key), d = { f, nm: n ? rcNN(n) : r ? r.n : '', who: n ? (n.f === 'band' ? '소속 밴드' : '소속 가수') : '연습생', co: sl ? sl.n : n ? n.ag : '', til: s.t + RC_TP.ban };
  if (t.rct) { delete t.rct[`${k}:${id}`]; if (!Object.keys(t.rct).length) delete t.rct; } if (key) (t.rcb = t.rcb || {})[key] = s.t; if (n && t.rcw) delete t.rcw[n.id];
  if (key) for (const i in t.rcw || {}) { const m = npcBy(s, i); if (m && wcoKeyOf(m.ag) === key) { const nm = t.rcw[i][1]; delete t.rcw[i]; scLog(s, `${nm}에게 하려던 제의가 없던 일이 됐다.`, ['n', i], nm); } } // 그 회사의 다른 가수에게 걸어 둔 제의도
  if (now) fireEvent(s, 'co_tamper', d); else queueEv(s, 'co_tamper', 0, d);
}
function rcRepDn(t, f, v) { const F = t.f[f]; if (!F) return 0; const r0 = F.rep || 0; F.rep = U.clamp(Math.round((r0 - v) * 10) / 10, 0, 100); return Math.round((r0 - F.rep) * 10) / 10; }
E({
  id: 'co_tamper', cat: '논란', tag: 'career', bg: 'meeting', title: '템퍼링 논란',
  cond: (s, d) => coOn(s) && !!coT(s).f[d.f],
  init(s, d) { d.dn = rcRepDn(coT(s), d.f, RC_TP.rep); addLog(s, `⚠️ ${josa(`「${d.co}」`, '이가')} ${d.who} ${d.nm}에게 몰래 접촉한 일을 공개했다. 템퍼링 논란이 됐다.`, 'career'); },
  text: (s, d) => `${josa(`「${d.co}」`, '이가')} ${d.who} ${d.nm}에게 몰래 접촉한 일을 공개했다.\n\n「${coFName(coT(s), d.f)}」 평판 −${d.dn}\n${josa(d.nm, '과와')}의 약속은 없던 일이 됐다.\n「${d.co}」 사람에게 ${rcYm(s, d.til)}까지 접촉할 수 없다.`,
  //   회사 논란 창 (company.js co_gsc)과 같은 값 — 음악 기획사면 소속 그룹의 팬 충성도 · 팬까지, 다른 분야는 평판만
  ch: (s, d) => { const G = d.f === 'music' && coGscGs(s, coT(s), { lvl: 'co' }).length > 0, hit = (s, k, fk, rk) => { const t = coT(s); if (d.f !== 'music') { rcRepDn(t, d.f, RC_TP.sev * rk); return ''; } const x = coGscHit(s, t, { lvl: 'co', sev: RC_TP.sev }, k, fk, rk); return x ? ' ' + x : ''; }; return [
    { t: '빠르게 사과문을 낸다', h: `${G ? '팬 충성도가 덜 떨어진다 · ' : ''}회사 평판 조금 ↓`, f: s => `템퍼링 논란에 사과문을 냈다.${hit(s, 2.5, 1.5, 0.5)}` },
    { t: '대응하지 않는다', h: '조용히 지나갈 수도, 더 커질 수도 있다', f: s => U.chance(0.5) ? `템퍼링 논란은 조용히 지나갔다.${hit(s, 1, 0.5, 0)}` : `대응하지 않자 템퍼링 논란이 더 커졌다.${hit(s, 5, 3, 1)}` }]; },
});
// ── 달마다 ── 걸리는지 · 연습생은 다음 달에 옮겨 온다 · 끝난 약속 지우기
function rcTpTick(s) {
  const t = coT(s), say = (x, k, id, nm) => scLog(s, x, [k, id], nm);
  if (t.rcb) { for (const q in t.rcb) if (s.t - t.rcb[q] >= RC_TP.ban) delete t.rcb[q]; if (!Object.keys(t.rcb).length) delete t.rcb; }
  for (const id in t.rcw || {}) { const n = npcBy(s, id), nm = t.rcw[id][1], ag = t.rcw[id][2]; if (n && t.f.label && n.ag !== '소속 없음' && (!ag || n.ag === ag) /* v499: 회사를 옮겼으면 (소속사가 문을 닫음 등) 없던 일. 군 복무로 계약이 늘어난 것은 그대로 */) continue; delete t.rcw[id]; say(`${nm}에게 하려던 제의가 없던 일이 됐다.`, 'n', id, nm); }
  if (t.rcw && !Object.keys(t.rcw).length) delete t.rcw;
  for (const q in t.rct || {}) {
    const [t0, c, f, tk, nm] = t.rct[q], k = q[0], id = q.slice(2), n = k === 'n' ? npcBy(s, id) : null, L = k === 'p' ? srRec(s, id) : null, r = L && L.pool ? L.r : null;
    if (!t.f[f] || k === 'n' && (!n || n.ag === '소속 없음') || k === 'p' && (!r || !r.ag)) { delete t.rct[q]; say(`${josa(nm, '과와')}의 약속이 없던 일이 됐다.`, k, id, nm); continue; }
    if (s.t <= t0) continue; if (U.chance(RC_TP.mon)) { rcCaught(s, k, id, f); continue; }
    if (k === 'p') { delete t.rct[q]; if (coTrFree(s, t, f) <= 0) { say(`연습실에 자리가 없어 ${josa(nm, '과와')}의 약속이 없던 일이 됐다.`, k, id, nm); continue; } const a0 = AG[r.ag]; tpAgOut(r); rcTrIn(s, r, f, tk); say(`${josa(nm, '이가')} 「${a0 ? a0.n : '다른 회사'}」에서 「${coFName(t, f)}」 연습생으로 옮겨 왔다.`, k, id, nm); }
  }
  if (t.rct && !Object.keys(t.rct).length) delete t.rct;
}
// 계약이 끝나는 달에 제의하기로 걸어 둔다
function rcOff(s, d, c) { rcBack(s, d); const t = coT(s), n = npcBy(s, d.n); (t.rcw = t.rcw || {})[n.id] = [c, rcNN(n), n.ag]; return `${josa(rcNN(n), '이가')} 재계약하지 않으면 ${rcYm(s, n.ce)}에 레이블 몫 ${pctN(c)}로 제의하기로 했다.`; }
function rcTpEnd(t) { delete t.rcw; delete t.rct; delete t.rcb; }
function rcEndSay(s, t) { const L = [...new Set((t.pwl || []).map(e => e[1]).concat(Object.values(t.rcw || {}).map(e => e[1]), Object.values(t.rct || {}).map(e => e[4])).filter(Boolean))]; if (L.length) addLog(s, `🔎 ${L.slice(0, 3).join(' · ')}${L.length > 3 ? ` 등 ${L.length}명` : ''}에게 한 제의와 약속이 없던 일이 됐다.`, 'news'); }
// ── 의뢰에 추천 ──
E({
  id: 'sf_rec', cat: '서치펌', tag: 'career', bg: 'meeting', title: '의뢰에 추천', cond: s => wOn(s),
  init(s, d) { d.L = rcRecQ(s, d.id).filter(q => q.tg !== d.id).map(q => q.i); if (!d.L.length) d.skip = true; },
  text: (s, d) => { const z = s.w.P[d.id]; return `${z.n} · ${calY(s) - z.by}세 · ${srNow(s, s.people[d.id], srRec(s, d.id))}\n${rcSkLine(s, d.id)}`; },
  ch: (s, d) => sfB(s).q.filter(q => d.L.includes(q.i)).map(q => ({ t: `${hfQn(q)} 의뢰에 추천한다`, h: `${q.h === s.me ? '플레이어가 맡은 의뢰' : q.h && s.w.P[q.h] ? `맡은 헤드헌터 ${s.w.P[q.h].n}` : ''}${hfMon(s, q) ? ` · 마감까지 ${hfMon(s, q)}개월` : ' · 이달이 마감이다'}`.replace(/^ · /, ''), f: s => { q.tg = d.id; return `${josa(s.w.P[d.id].n, '을를')} ${hfQn(q)} 의뢰에 추천했다.`; } })).concat([{ t: '그만둔다', no: 1, f: () => '' }]),
});
