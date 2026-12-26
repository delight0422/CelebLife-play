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
  const row = ([k, id]) => { const n = k === 'n' ? npcBy(s, id) : null; return k === 'n' ? n ? srNRow(n) : '' : srHas(s, id) ? srPRow(s, id) : ''; }, sec = (t, L) => { const H = L.map(row).filter(Boolean); return H.length ? srSec(t, H.length) + `<div class="pbn-list">${H.join('')}</div>` : ''; };
  return sec('조사 중', Q) + sec('조사한 인물', D.sort((a, b) => b[2] - a[2]));
}
function scClick(s, v) {
  const i = v.indexOf(':'), k = v.slice(0, i), id = v.slice(i + 1), x = scPut(s, k, id); if (!x) return;
  toast(x.id === s.me ? `${scNm(s, k, id)} 조사를 시작했다` : `${x.name} ${scJob(s, coT(s), x) === 'hf' ? '헤드헌터' : '캐스팅 디렉터'}에게 ${scNm(s, k, id)} 조사를 맡겼다`); save(s);
}
