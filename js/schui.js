// ───── v427 (14-9): 교장의 학교 탭 (기획-v427.md) ─────
// 교사 직업 창의 '학교' 탭이 플레이어 교장에게는 학교 운영 화면이 된다 (tcadm.js tcOrgHTML → schPrUI). 여기는 화면과 클릭만 — 셈은 schtt.js (시간표) · schrm.js (교실) · teacher.js (자리)에
//   UI.sp { tab, sv 교직원 차례, hr '입학한 해.반' 담임을 바꾸는 반, g 학년, d 학과, c 반, q 학생 차례, ag 1 연습생만, cd 수업 탭의 학과, H 고치는 중인 시간 } — 저장하지 않는다
const SP_TAB = [['ov', '개요'], ['st', '교직원'], ['su', '학생'], ['cl', '수업'], ['fc', '시설']];
const SP_PO = [[3, 2, 1], [2, 3, 1], [1, 2, 3]];
function spU() { return UI.sp = UI.sp || { tab: 'ov', sv: 'w', hr: null, g: 1, d: '', c: 0, q: 'rk', ag: 0, cd: '', H: null }; }
function spWon(w) { return fmtWon(w * 1e4); }
function spNow(s) { return [2, 8].includes(calM(s)); } // 학기 초 (3월 · 9월) — 시간표를 바로 바꾼다
function spTb(on, k, v, n) { return `<button type="button" class="ap-tab ${on ? 'on' : ''}" data-spk="${k}" data-v="${U.esc(v)}">${U.esc(n)}</button>`; }
function spNm(s, sc, id) { const r = id && tcLive(s, sc, id); return r ? `<button type="button" class="tt-tn" data-srp="${U.esc(id)}">${U.esc(srNm(r))}</button>` : ''; }
function spK(L, c) { return `<div class="sp-k${c || ''}">${L.map(([a, b, x]) => `<div><i>${U.esc(a)}</i><b>${U.esc(b)}</b>${x ? `<small>${x}</small>` : ''}</div>`).join('')}</div>`; }

function schPrUI(s, sc) {
  const u = spU(), r = ttR(s, sc), n = { st: Object.keys(r.ld).length + (tcLive(s, sc, sc.vp) ? 1 : 0), su: Object.values(schStudents(s, sc)).reduce((a, L) => a + L.length, 0), fc: sc.rm.length };
  const T = { ov: spOv, st: spSt, su: spSu, cl: spCl, fc: spFc }, t = T[u.tab] ? u.tab : 'ov';
  return `<div class="ap-row pf-tabs">${SP_TAB.map(([k, nm]) => `<button type="button" class="ap-tab ${t === k ? 'on' : ''}" data-spk="tab" data-v="${k}">${nm}${n[k] ? ` <span class="ap-n">${n[k]}</span>` : ''}${k === 'cl' && sc.tw ? '<i class="rdot in"></i>' : ''}</button>`).join('')}</div>${T[t](s, sc, u, r, n)}`;
}

// ── 개요 ──
function spOv(s, sc, u, r, n) {
  const y = schYr(s), ov = Object.values(r.ld).filter(e => e[0] + e[1] > TT.cap).length, ow = schOwR(s, sc), vp = tcLive(s, sc, sc.vp), X = tcDpS(s, sc), nc = d => r.C.filter(c => c.d.id === d).length, e0 = sc.pr[1] + (sc.pr[3] ? TC.tm : 0);
  const dl = i => { const on = !!(sc.dlg && sc.dlg[i]); return vp ? `<button type="button" class="btn sm${on ? '' : ' ghost'}" data-spdlg="${i}">${on ? '교감에게 맡김' : '직접 한다'}</button>` : '교감 없음'; };
  const I = [['이사장', ow ? `<button type="button" class="tt-tn" data-srp="${U.esc(ow.id)}">${U.esc(srNm(ow))}</button> · ${U.esc(WCO_TD[wcoTdOf(s, ow)])} · ${sc.ow[1]}년부터` : '없음'], ['교감', vp ? `${spNm(s, sc, sc.vp)} · 교직 ${tcYrs(s, vp)}년` : '없음 <button type="button" class="btn sm" data-sprec>추천하기</button>'],
    ['교육 방침', `${TT_EP[ttEp(sc)]}${sc.en ? ` · 다음 학기 ${TT_EP[sc.en]}` : ''}`], ['시설', schFcT(sc)], ['학과장의 시간표 안', dl(0)], ['승진 추천', dl(1)]];
  return spK([['명성', Math.round(sc.fm), `${SR_TIER[schTier(sc)]} · 맡을 때 ${Math.round(sc.pr[2])}`], ['학생', `${n.su}명`, `${r.C.length}반`], ['선생님', `${schTCnt(sc)}명`, `자리 ${schOfCap(sc)}${ov ? ` · <span class="cbp-tg w">${CO_OV_W}</span> ${ov}명` : ''}`], ['학교 돈', sc.mo ? spWon(sc.mo[0]) : '-', SCH_MOW[schMoW(sc)]], ['임기', tcPrTm(s).replace('임기 ', ''), `${e0}~${e0 + TC.tm}년 2월`]])
    + `<div class="sp-g"><table class="sp-i">${I.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table><table class="hsa-t"><tr><th>학과</th><th>학과장</th><th>학생</th><th>반</th><th>실기 평균</th><th>올해 대회 상</th><th>연습생</th></tr>${X.map(x => `<tr><td><b>${U.esc(x.n)}</b>${sc.vf && sc.vf[1] === tcHalf(s) && sc.vf[0] === x.d ? ' · 힘을 싣는 중' : ''}</td><td>${spNm(s, sc, sc.dh && sc.dh[x.d] && sc.dh[x.d][0]) || '-'}</td><td>${x.st}명</td><td>${nc(x.d)}</td><td>${x.v.toFixed(1)}</td><td>${x.aw || '-'}</td><td>${x.tr || '-'}</td></tr>`).join('')}</table></div>`;
}

// ── 교직원 ──
function spHrL(s, sc) { const y = schYr(s), N = {}, o = []; schEach(s, r => { const h = r.hs; if (h[0] === sc.id && r.st !== 2 && h[4]) N[h[2] + '.' + h[4]] = (N[h[2] + '.' + h[4]] || 0) + 1; }); for (let g = 1; g <= 3; g++) { const e = y - g + 1, D = (sc.ck || {})[e] || []; D.forEach((d, i) => { if (d && SCH_D[d]) o.push({ g, e, i, d, n: N[e + '.' + (i + 1)] || 0, id: ((sc.hr || {})[e] || [])[i] || null }); }); } return o; }
function spHrN(s, sc, id) { const y = schYr(s); for (let g = 1; g <= 3; g++) { const i = ((sc.hr || {})[y - g + 1] || []).indexOf(id); if (i >= 0) return `${g}학년 ${i + 1}반`; } return ''; }
function spDhN(sc, id) { for (const d in sc.dh || {}) if (sc.dh[d][0] === id) return `${SCH_D[d].d.n} 학과장`; return ''; }
function spSt(s, sc, u, r) {
  const V = { w: ['업무', (a, b) => ttLd(s, sc, b[0]).v - ttLd(s, sc, a[0]).v], k: ['교과', (a, b) => tcTM(a[1]).localeCompare(tcTM(b[1]))], e: ['평가', (a, b) => ((b[1].te || [])[4] || 0) - ((a[1].te || [])[4] || 0)], y: ['교직', (a, b) => tcYrs(s, b[1]) - tcYrs(s, a[1])] };
  const L = tcAT(s, sc).sort((a, b) => V[u.sv][1](a, b) || (a[0] < b[0] ? -1 : 1)), vp = tcLive(s, sc, sc.vp), row = ([id, x], up) => { const v = up ? null : ttLd(s, sc, id); return `<tr><td>${spNm(s, sc, id)}</td><td>${U.esc(tcTM(x))}</td><td>${tcHbR(s, x)}</td><td>${tcYrs(s, x)}년</td><td>${v ? `${v.h}시간` : '-'}</td><td>${v ? `<b>${v.v}</b> / ${TT.cap} ${ttOvTag(v.v)}` : '-'}</td><td>${U.esc(up ? '교감' : [sc.gt && sc.gt[0] === id ? '기간제' : '', spDhN(sc, id), spHrN(s, sc, id) ? `${spHrN(s, sc, id)} 담임` : ''].filter(Boolean).join(' · ') || '-')}</td><td>${x.te && x.te[4] != null ? x.te[4] : '-'}</td></tr>`; };
  const l = `<div><div class="tt-bar"><span class="tt-sg">${Object.keys(V).map(k => spTb(u.sv === k, 'sv', k, V[k][0])).join('')}</span></div><div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>교과</th><th>호봉</th><th>교직</th><th>수업</th><th>업무</th><th>맡은 일</th><th>평가</th></tr>${vp ? row([sc.vp, vp], 1) : ''}${L.map(e => row(e)).join('')}</table></div></div>`;
  const H = spHrL(s, sc), z = u.hr && H.find(x => x.e + '.' + x.i === u.hr); let q;
  if (z) {
    const D = SCH_D[z.d].d, mine = x => x.sck === 'study' || D.k.includes(x.sck), C = tcAT(s, sc).filter(([id]) => id !== z.id && !(sc.gt && sc.gt[0] === id)).map(([id, x]) => ({ id, x, h: spHrN(s, sc, id), v: ttLd(s, sc, id).v })).sort((a, b) => !!a.h - !!b.h || mine(b.x) - mine(a.x) || a.v - b.v || (a.id < b.id ? -1 : 1));
    q = `<div class="sec-h">${z.g}학년 ${z.i + 1}반 담임 <span class="n">${U.esc(D.n)} · ${z.n}명${z.id && tcLive(s, sc, z.id) ? ` · 지금 ${U.esc(srNm(tcLive(s, sc, z.id)))}` : ''}</span></div><div class="tt-bar"><button type="button" class="btn sm ghost" data-spk="hr" data-v="">← 담임 목록</button></div><div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>교과</th><th>교직</th><th>업무</th><th>지금 담임</th><th></th></tr>${C.map(c => { const v = c.h ? c.v : c.v + TT.hr; return `<tr><td>${spNm(s, sc, c.id)}</td><td>${U.esc(tcTM(c.x))}</td><td>${tcYrs(s, c.x)}년</td><td>${v === c.v ? c.v : `${c.v} → <b>${v}</b>`} ${ttOvTag(v)}</td><td>${U.esc(c.h || '-')}</td><td class="w"><button type="button" class="btn sm" data-sphr="${U.esc(c.id)}">${c.h ? '맞바꾸기' : '맡기기'}</button></td></tr>`; }).join('')}</table></div>`;
  } else q = `<div class="sec-h">담임 <span class="n">${H.length}반</span></div><div class="sp-l"><table class="hsa-t tt-t"><tr><th>반</th><th>학과</th><th>학생</th><th>담임</th><th></th></tr>${H.map(x => `<tr><td><b>${x.g}학년 ${x.i + 1}반</b></td><td>${U.esc(SCH_D[x.d].d.n)}</td><td>${x.n}명</td><td>${spNm(s, sc, x.id) || '-'}</td><td class="w"><button type="button" class="btn sm" data-spk="hr" data-v="${x.e}.${x.i}">바꾸기</button></td></tr>`).join('')}</table></div>`;
  return `<div class="sp-g r">${l}<div>${q}</div></div>`;
}
// 담임을 바꾼다 (이미 다른 반 담임이면 두 반을 맞바꾼다)
function schHrSet(s, sc, e, i, id) {
  const H = sc.hr = sc.hr || {}, A = H[e] = H[e] || [], old = A[i] || null, y = schYr(s); if (!tcLive(s, sc, id) || old === id || sc.gt && sc.gt[0] === id) return false;
  for (let g = 0; g < 3; g++) { const B = H[y - g], j = B ? B.indexOf(id) : -1; if (j >= 0) B[j] = old; } A[i] = id; ttMoved(s); return true;
}

// ── 학생 ──
function spSu(s, sc, u) {
  const y = schYr(s), D = schDpL(sc), sb = s.tracks.teacher.sb || {}, A = []; if (u.d && !D.some(d => d.id === u.d)) u.d = '';
  schEach(s, (r, id) => { const h = r.hs, g = y - h[2] + 1; if (h[0] === sc.id && g >= 1 && g <= 3 && r.st !== 2 && r.sk) A.push({ r, id, g, v: tcDpV(r), up: sb[id] != null ? tcDpV(r) - sb[id] / 10 : null }); });
  const cs = u.g ? [...new Set(A.filter(x => x.g === u.g && (!u.d || x.r.hs[1] === u.d) && x.r.hs[4]).map(x => x.r.hs[4]))].sort((a, b) => a - b) : []; if (u.c && !cs.includes(u.c)) u.c = 0;
  const Q = { rk: ['석차', (a, b) => (a.r.hs[5] || 999) - (b.r.hs[5] || 999)], v: ['실기', (a, b) => b.v - a.v], up: ['성장', (a, b) => (b.up || 0) - (a.up || 0)], n: ['이름', (a, b) => srNm(a.r).localeCompare(srNm(b.r))] };
  const L = A.filter(x => (!u.g || x.g === u.g) && (!u.d || x.r.hs[1] === u.d) && (!u.c || x.r.hs[4] === u.c) && (!u.ag || x.r.ag)).sort((a, b) => Q[u.q][1](a, b) || a.g - b.g || (a.id < b.id ? -1 : 1)), top = r => { const q = meSchTop(r, 1)[0]; return q ? `${SKILLS[q].n} ${Math.floor(meSchLv(r, q))}` : '-'; };
  return `<div class="tt-bar"><span class="tt-sg">${[0, 1, 2, 3].map(g => spTb(u.g === g, 'g', g, g ? `${g}학년` : '전체')).join('')}</span>${D.length > 1 ? `<span class="tt-sg">${[['', '모든 학과']].concat(D.map(d => [d.id, d.n])).map(([k, n]) => spTb(u.d === k, 'd', k, n)).join('')}</span>` : ''}${cs.length > 1 ? `<span class="tt-sg">${[0].concat(cs).map(c => spTb(u.c === c, 'c', c, c ? `${c}반` : '모든 반')).join('')}</span>` : ''}<span class="tt-sg">${Object.keys(Q).map(k => spTb(u.q === k, 'q', k, Q[k][0])).join('')}</span>${spTb(!!u.ag, 'ag', u.ag ? 0 : 1, '연습생만')}</div><div class="sec-h">${L.length}명 <span class="n">연습생 ${L.filter(x => x.r.ag).length} · 장학생 ${L.filter(x => x.r.hs[3]).length}</span></div>`
    + (L.length ? `<div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>학년 · 반</th><th>학과</th><th>실기</th><th>가장 잘하는 것</th><th>학업</th><th>지난 석차</th><th>올해 성장</th><th>꿈</th><th>지금</th></tr>${L.map(x => { const r = x.r, h = r.hs; return `<tr><td><button type="button" class="tt-tn" data-srp="${U.esc(x.id)}">${U.esc(srNm(r))}</button></td><td>${x.g}학년 ${h[4] || '-'}반</td><td>${U.esc(SCH_D[h[1]].d.n)}</td><td>${Math.floor(x.v)}</td><td>${U.esc(top(r))}</td><td>${Math.floor(schSkV(r, 'study')) || '-'}</td><td>${h[8] ? `${h[5]} / ${h[6]}` : '-'}</td><td>${x.up == null ? '-' : `${x.up >= 0.05 ? '+' : ''}${x.up.toFixed(1)}`}</td><td>${U.esc(meSchDream(s, r, 1) || '-')}</td><td>${U.esc([r.ag && AG[r.ag] ? `${AG[r.ag].n} 연습생` : '', h[3] ? `${h[3] === 2 ? '전액' : '반액'} 장학금` : '', tcSlump(s, r) ? '슬럼프' : ''].filter(Boolean).join(' · ') || '-')}</td></tr>`; }).join('')}</table></div>` : '<div class="empty">학생이 없다.</div>');
}

// ── 수업 ──
function spEp(sc) { return sc.en || ttEp(sc); }
function spClO(s, sc, u) { const L = schDpL(sc), D = L.find(d => d.id === u.cd) || L[0]; if (u.cd !== D.id || !u.H) { u.cd = D.id; u.H = ttDhH(sc, D); } return { sc, D, H: u.H, all: 1, ep: spEp(sc), nx: !spNow(s) }; }
function spCl(s, sc, u) {
  const o = spClO(s, sc, u), D = schDpL(sc), w = sc.tw && sc.tw[o.D.id], same = JSON.stringify(ttDhH(sc, o.D)) === JSON.stringify(o.H), po = (sc.po || SP_PO[0])[0], hd = sc.dh && sc.dh[o.D.id] && tcLive(s, sc, sc.dh[o.D.id][0]);
  return `<div class="tt-bar"><span>교육 방침</span><span class="tt-sg">${Object.keys(TT_EP).map(k => `<button type="button" class="ap-tab ${spEp(sc) === k ? 'on' : ''}" data-spep="${k}">${TT_EP[k]}</button>`).join('')}</span>${sc.en ? `<span><b>다음 학기부터</b> (지금 ${TT_EP[ttEp(sc)]})</span>` : ''}<span>좋은 교실</span><span class="tt-sg">${SP_PO.map(p => `<button type="button" class="ap-tab ${po === p[0] ? 'on' : ''}" data-sppo="${p[0]}">${p[0]}학년부터</button>`).join('')}</span><button type="button" class="btn sm" data-ttopen="${sc.id}">🗓️ 시간표</button></div>`
    + `<div class="tt-bar"><span class="tt-sg">${D.map(d => `<button type="button" class="ap-tab ${d === o.D ? 'on' : ''}" data-spk="cd" data-v="${d.id}">${U.esc(d.n)}${sc.tw && sc.tw[d.id] ? '<i class="rdot in"></i>' : ''}</button>`).join('')}</span>${w ? `<button type="button" class="btn sm" data-sptw>${hd ? `${U.esc(srNm(hd))} ` : ''}학과장의 안 보기</button>` : ''}<button type="button" class="btn sm${same ? ' ghost' : ''}" data-spset${same ? ' disabled' : ''}>확정</button>${same ? '' : '<button type="button" class="btn sm ghost" data-spundo>되돌리기</button>'}${o.nx ? '<span><b>다음 학기부터</b></span>' : ''}</div><div class="sp-ed">${ttEdBody(s, o)}</div>`;
}
function spEd(s, w, g, i) { const sc = tcPrMe(s) ? tcMySc(s) : null, u = spU(); if (!sc) return; const o = spClO(s, sc, u); u.H = ttEdDo(o, w, g, i); spRe(); }

// ── 시설 ──
function spUse(r) { const o = {}, f = {}; r.C.forEach(c => r.rv[c.i].forEach((v, t) => { if (!v) return; if (v[3]) { const k = r.cg[c.i][t].o.x[3]; f[k] = (f[k] || 0) + 1; } else o[v[0] + '.' + v[1]] = (o[v[0] + '.' + v[1]] || 0) + 1; })); return { o, f }; }
function spFc(s, sc, u, r) {
  const E = spUse(r), K = {}, rows = [], cr = {}, bt = (a, w, y, n) => `<button type="button" class="btn sm" data-sprm="${a}"${y ? ` disabled title="${U.esc(y)}"` : ''}>${n} ${spWon(w)}</button>`;
  sc.rm.forEach((e, i) => { const [k, l] = e, R = SCH_RM[k]; if (k === 'cr') { (cr[l] = cr[l] || []).push(i); return; } K[k] = (K[k] || 0) + 1; rows.push({ k, l, i, nm: R.n + (schRmN(sc, k) > 1 ? ` ${K[k]}` : ''), h: R.fix ? '' : `${E.o[k + '.' + K[k]] || 0}시간`, n: 1 }); });
  for (const l of [3, 2, 1]) if (cr[l]) rows.push({ k: 'cr', l, i: cr[l][0], nm: `일반 교실 ${cr[l].length}실`, h: '', n: cr[l].length }); rows.sort((a, b) => SCH_RMO.indexOf(a.k) - SCH_RMO.indexOf(b.k) || (a.k === 'cr' ? b.l - a.l : a.i - b.i));
  const row = x => { const w = x.l < 3 ? schRmWon(x.k, x.l + 1) : 0, y = x.l < 3 ? schRmWhy(sc, w) : '', z = schRmFix(s, sc, x.i); return `<tr><td><b>${U.esc(x.nm)}</b></td><td>${SCH_RML[x.l]}</td><td>${x.h || '-'}</td><td>${spWon(Math.round(SCH_RM[x.k].k * SCH_RMC.k[x.l] * x.n))}</td><td class="w">${x.l < 3 && x.k !== 'po' ? bt(`up.${x.i}`, w, y, SCH_RML[x.l + 1] + (x.n > 1 ? ' (1실)' : '')) : ''}</td><td class="w">${SCH_RM[x.k].fix || z ? '' : bt(`del.${x.i}`, schRmWon(x.k, 0), '', '없애기')}</td></tr>`; };
  const NK = [...new Set(schDpL(sc).flatMap(schDpRm))].filter(k => k !== 'cr' && !(k === 'ah' && schRmN(sc, 'ah'))).sort((a, b) => SCH_RMO.indexOf(a) - SCH_RMO.indexOf(b)), hl = schHlNeed(sc) ? schHlL(s, sc) : [];
  let q = `<div class="sec-h">짓기</div><table class="hsa-t tt-t"><tr><th>교실</th><th>있음</th><th>모자란 시간</th><th></th></tr>${NK.map(k => { const w = schRmWon(k, 1); return `<tr><td><b>${SCH_RM[k].n}</b></td><td>${schRmN(sc, k)}</td><td>${E.f[k] ? `<span class="b">${E.f[k]}시간</span>` : '-'}</td><td class="w">${bt(`add.${k}`, w, schRmWhy(sc, w), '짓기')}</td></tr>`; }).join('')}</table>`;
  if (schHlNeed(sc)) q += `<div class="sec-h">공연장 대관</div>${hl.length ? `<table class="hsa-t tt-t"><tr><th>공연장</th><th>지역</th><th>좌석</th><th>수준</th><th>한 해 대관료</th><th></th></tr>${hl.sort((a, b) => schHlWon(s, a) - schHlWon(s, b)).map(id => `<tr class="${sc.hl === id ? 'on' : ''}"><td><b>${U.esc(vnN(id))}</b></td><td>${U.esc(REGIONS[s.w.vn[id][0]] ? REGIONS[s.w.vn[id][0]].n : '')}</td><td>${vnT(vnK(id)).seat.toLocaleString()}</td><td>${SCH_RML[SCH_HL[vnK(id)][1]]}</td><td>${spWon(schHlWon(s, id))}</td><td class="w"><button type="button" class="btn sm${sc.hl === id ? ' ghost' : ''}" data-sphl="${sc.hl === id ? '' : U.esc(id)}">${sc.hl === id ? '그만 빌린다' : '빌린다'}</button></td></tr>`).join('')}</table>` : '<div class="empty">다닐 수 있는 거리에 빌릴 공연장이 없다.</div>'}`;
  return spK([['학교 돈', sc.mo ? spWon(sc.mo[0]) : '-', SCH_MOW[schMoW(sc)]], ['올해 시설에 쓴 돈', spWon(sc.rc || 0)], ['한 해 시설 유지', spWon(schUp(s, sc))], ['교무실 자리', `${schTCnt(sc)} / ${schOfCap(sc)}명`]], ' four')
    + `<div class="sp-g r"><div class="sp-l"><table class="hsa-t tt-t"><tr><th>교실</th><th>수준</th><th>한 주 사용</th><th>한 해 유지</th><th></th><th></th></tr>${rows.map(row).join('')}</table></div><div class="sp-l">${q}</div></div>`;
}

// ── 클릭 ──
function spRe() { const Y = [...document.querySelectorAll('#pcard .sp-l, #pcard .tt-l')].map(e => e.scrollTop), y = $('#pcard').scrollTop; renderPanel(); $('#pcard').scrollTop = y; [...document.querySelectorAll('#pcard .sp-l, #pcard .tt-l')].forEach((e, i) => { e.scrollTop = Y[i] || 0; }); }
function spDone(s, x) { if (x) { addLog(s, `🏫 ${x}`, 'career'); toast(x); } save(s); spRe(); }
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-spk],[data-spdlg],[data-sprec],[data-sphr],[data-spep],[data-sppo],[data-sptw],[data-spset],[data-spundo],[data-sprm],[data-sphl]') : null; if (!t || !S || t.disabled || !tcPrMe(S)) return; const d = t.dataset, s = S, sc = tcMySc(s), u = spU();
  if (d.spk) { u[d.spk] = ['g', 'c', 'ag'].includes(d.spk) ? +d.v : d.v; if (d.spk === 'tab') { u.hr = null; u.H = null; } if (d.spk === 'cd') u.H = null; if (d.spk === 'tab') { renderPanel(); $('#pcard').scrollTop = 0; } else spRe(); return; }
  if (d.spdlg != null) {
    const i = +d.spdlg, A = sc.dlg = sc.dlg || [0, 0]; A[i] = A[i] ? 0 : 1; if (!A[0] && !A[1]) delete sc.dlg;
    if (!i && A[0] && sc.tw) for (const k of Object.keys(sc.tw)) { const D = SCH_D[k].d; ttSet(s, sc, D, sc.tw[k], !spNow(s)); } u.H = null; spDone(s, ''); return;
  }
  if (d.sprec != null) { closePanel(); if (!s.pending) fireEvent(s, 'tc_pr_rec', { y: schYr(s), K: ['vp'] }); UI.minimized = false; showEvent(); return; }
  if (d.sphr) { const [e0, i] = (u.hr || '').split('.'), r = tcLive(s, sc, d.sphr); if (r && schHrSet(s, sc, +e0, +i, d.sphr)) { u.hr = null; spDone(s, `${schYr(s) - e0 + 1}학년 ${+i + 1}반 담임을 ${srNm(r)} 선생님에게 맡겼다.`); } return; }
  if (d.spep) {
    const k = d.spep, now = spNow(s); if (k === spEp(sc)) return;
    const go = () => { if (now) { sc.ep = [k, s.me]; delete sc.tt; delete sc.tn; } else { if (k === ttEp(sc)) delete sc.en; else sc.en = k; delete sc.tn; } delete sc.tw; u.H = null; ttMoved(s); spDone(s, `교육 방침을 '${TT_EP[k]}'${now ? '로' : '로 바꾼다. 다음 학기부터'} ${now ? '정했다' : '쓴다'}.`); };
    if (sc.tt || sc.tn) askConfirm(`교육 방침을 '${TT_EP[k]}'로 바꿀까요?\n고친 과목 시간은 새 방침대로 돌아가요.`, go); else go(); return;
  }
  if (d.sppo) { sc.po = SP_PO.find(p => p[0] === +d.sppo).slice(); if (sc.po[0] === 3) delete sc.po; SCH_LM.delete(s.w); ttMoved(s); spDone(s, ''); return; }
  if (d.sptw != null) { const o = spClO(s, sc, u); if (sc.tw && sc.tw[o.D.id]) u.H = sc.tw[o.D.id].slice(0, 3).map(a => a.slice()); spRe(); return; }
  if (d.spundo != null) { u.H = null; spRe(); return; }
  if (d.spset != null) { const o = spClO(s, sc, u), bad = o.H.findIndex(a => ttLeft(a)); if (bad >= 0) { toast(`${bad + 1}학년에 남은 시간이 ${ttLeft(o.H[bad])}시간 있어요`); return; } ttSet(s, sc, o.D, o.H, o.nx, 'pr'); u.H = null; spDone(s, `${o.D.n} 과목 시간을 확정했다.${o.nx ? ' 다음 학기부터 쓴다.' : ''}`); return; }
  if (d.sphl != null) { schHlSet(s, sc, d.sphl); spDone(s, d.sphl ? `공연 수업에 쓸 ${josa(vnN(d.sphl), '을를')} 빌렸다.` : '공연장 대관을 그만뒀다.'); return; }
  if (d.sprm) {
    const [op, x] = d.sprm.split('.'), i = op === 'add' ? x : +x, e0 = op === 'add' ? null : sc.rm[i], k = e0 ? e0[0] : x, l = op === 'add' ? 1 : op === 'up' ? e0[1] + 1 : 0, w = schRmWon(k, l), n = SCH_RM[k].n;
    askConfirm(`${op === 'add' ? `${josa(n, '을를')} 지을까요?` : op === 'up' ? `${josa(n, '을를')} ${josa(SCH_RML[l], '으로')} 올릴까요?` : `${josa(n, '을를')} 없앨까요?`}\n학교 돈 ${spWon(w)}`, () => { const y = schRmBuy(s, sc, op, i); if (y) { toast(y); return; } spDone(s, op === 'add' ? `${josa(n, '을를')} 지었다.` : op === 'up' ? `${josa(n, '을를')} ${josa(SCH_RML[l], '으로')} 올렸다.` : `${josa(n, '을를')} 없앴다.`); });
  }
});
