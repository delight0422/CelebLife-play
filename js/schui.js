// ───── v427 (14-9): 교장의 학교 탭 (기획-v427.md) ─────
// 교사 직업 창의 '학교' 탭이 플레이어 교장에게는 학교 운영 화면이 된다 (tcadm.js tcOrgHTML → schPrUI). 여기는 화면과 클릭만 — 셈은 schtt.js (시간표) · schrm.js (교실) · teacher.js (자리)에
//   UI.sp { tab, sv 교직원 차례, hr '입학한 해.반' 담임을 바꾸는 반, g 학년, d 학과, c 반, q 학생 차례, ag 1 연습생만, cd 수업 탭의 학과, H 고치는 중인 시간 } — 저장하지 않는다
const SP_TAB = [['ov', '개요'], ['go', '목표'], ['st', '교직원'], ['su', '학생'], ['cl', '수업'], ['ad', '입학'], ['fc', '시설'], ['rs', '연구'], ['pa', '제휴'], ['lf', '생활'], ['fi', '재정']]; // v428: 입학 · 재정 · v431: 연구 · v432: 생활
const SP_PO = [[3, 2, 1], [2, 3, 1], [1, 2, 3]];
function spU() { return UI.sp = UI.sp || { tab: 'ov', sv: 'w', hr: null, g: 1, d: '', c: 0, q: 'rk', ag: 0, cd: '', H: null }; }
function spWon(w) { return fmtWon(w * 1e4); }
function spNow(s) { return [2, 8].includes(calM(s)); } // 학기 초 (3월 · 9월) — 시간표를 바로 바꾼다
function spTb(on, k, v, n) { return `<button type="button" class="ap-tab ${on ? 'on' : ''}" data-spk="${k}" data-v="${U.esc(v)}">${U.esc(n)}</button>`; }
function spNm(s, sc, id) { const r = id && tcLive(s, sc, id); return r ? `<button type="button" class="tt-tn" data-srp="${U.esc(id)}">${U.esc(srNm(r))}</button>` : ''; }
function spK(L, c) { return `<div class="sp-k${c || ''}">${L.map(([a, b, x]) => `<div><i>${U.esc(a)}</i><b>${U.esc(b)}</b>${x ? `<small>${x}</small>` : ''}</div>`).join('')}</div>`; }

function schPrUI(s, sc) {
  const u = spU(), r = ttR(s, sc), n = { st: Object.keys(r.ld).length + (tcLive(s, sc, sc.vp) ? 1 : 0), su: Object.values(schStudents(s, sc)).reduce((a, L) => a + L.length, 0), fc: sc.rm.length };
  const T = { ov: spOv, go: spGo, st: spSt, su: spSu, cl: spCl, ad: spAd, fc: spFc, rs: spRs, pa: spPa, lf: spLf, fi: spFi }, t = T[u.tab] ? u.tab : 'ov';
  return `<div class="ap-row pf-tabs">${SP_TAB.filter(([k]) => k !== 'pa' || schPaLim(sc) || (sc.ph || []).length).map(([k, nm]) => `<button type="button" class="ap-tab ${t === k ? 'on' : ''}" data-spk="tab" data-v="${k}">${nm}${n[k] ? ` <span class="ap-n">${n[k]}</span>` : ''}${k === 'cl' && sc.tw || k === 'rs' && schRsDot(s, sc) ? '<i class="rdot in"></i>' : ''}</button>`).join('')}</div>${T[t](s, sc, u, r, n)}`;
}

// ── 개요 ──
function spOv(s, sc, u, r, n) {
  const y = schYr(s), ov = Object.values(r.ld).filter(e => e[0] + e[1] > TT.cap).length, ow = schOwR(s, sc), vp = tcLive(s, sc, sc.vp), X = tcDpS(s, sc), nc = d => r.C.filter(c => c.d.id === d).length, e0 = sc.pr[1] + (sc.pr[3] ? TC.tm : 0);
  const dl = i => { const on = !!(sc.dlg && sc.dlg[i]); return vp ? `<button type="button" class="btn sm${on ? '' : ' ghost'}" data-spdlg="${i}">${on ? '교감에게 맡김' : '직접 한다'}</button>` : '교감 없음'; };
  const I = [['이사장', ow ? `<button type="button" class="tt-tn" data-srp="${U.esc(ow.id)}">${U.esc(srNm(ow))}</button> · ${U.esc(WCO_TD[wcoTdOf(s, ow)])} · ${sc.ow[1]}년부터 · 사이 ${schRlN(schRl(s, sc))}` : '없음'], ['교감', vp ? `${spNm(s, sc, sc.vp)} · 교직 ${tcYrs(s, vp)}년` : '없음 <button type="button" class="btn sm" data-sprec>추천하기</button>'],
    ['운영 방향', schGo(s, sc) ? `${GO_N[sc.go.d]} · 달성도 ${goPct(schGoV(s, sc, sc.go).x)}` : '-'], ['교육 방침', `${TT_EP[ttEp(sc)]}${sc.en ? ` · 다음 학기 ${TT_EP[sc.en]}` : ''}`], ['시설', schFcT(sc)], ['학과장의 시간표 안', dl(0)], ['승진 · 채용 추천', dl(1)], ['교육 연구', dl(2)], ['방학 연수', dl(3)]].concat(schPaLim(sc) ? [['제휴 심사', dl(4)]] : [], [ ['교사 만족도', `${schTs(s, sc)} · ${schStW(schTs(s, sc))}`], ['학생 만족도', `${schStu(s, sc)} · ${schStuW(schStu(s, sc))}`]]);
  return spK([['명성', Math.round(sc.fm), `${SR_TIER[schTier(sc)]} · 맡을 때 ${Math.round(sc.pr[2])}`], ['학생', `${n.su}명`, `${r.C.length}반`], ['선생님', `${schTCnt(sc)}명`, `자리 ${schOfCap(sc)}${ov ? ` · <span class="cbp-tg w">${CO_OV_W}</span> ${ov}명` : ''}`], ['학교 돈', sc.mo ? spWon(sc.mo[0]) : '-', SCH_MOW[schMoW(sc)]], ['임기', tcPrTm(s).replace('임기 ', ''), `${e0}~${e0 + TC.tm}년 2월`]])
    + `<div class="sp-g"><table class="sp-i">${I.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table><table class="hsa-t"><tr><th>학과</th><th>학과장</th><th>학생</th><th>반</th><th>실기 평균</th><th>올해 대회 상</th><th>연습생</th></tr>${X.map(x => `<tr><td><b>${U.esc(x.n)}</b>${sc.vf && sc.vf[1] === tcHalf(s) && sc.vf[0] === x.d ? ' · 힘을 싣는 중' : ''}</td><td>${spNm(s, sc, sc.dh && sc.dh[x.d] && sc.dh[x.d][0]) || '-'}</td><td>${x.st}명</td><td>${nc(x.d)}</td><td>${x.v.toFixed(1)}</td><td>${x.aw || '-'}</td><td>${x.tr || '-'}</td></tr>`).join('')}</table></div>`;
}

// ── 교직원 ──
function spHrL(s, sc) { const y = schYr(s), N = {}, o = []; schEach(s, r => { const h = r.hs; if (h[0] === sc.id && r.st !== 2 && h[4]) N[h[2] + '.' + h[4]] = (N[h[2] + '.' + h[4]] || 0) + 1; }); for (let g = 1; g <= 3; g++) { const e = y - g + 1, D = (sc.ck || {})[e] || []; D.forEach((d, i) => { if (d && SCH_D[d]) o.push({ g, e, i, d, n: N[e + '.' + (i + 1)] || 0, id: ((sc.hr || {})[e] || [])[i] || null }); }); } return o; }
function spHrN(s, sc, id) { const y = schYr(s); for (let g = 1; g <= 3; g++) { const i = ((sc.hr || {})[y - g + 1] || []).indexOf(id); if (i >= 0) return `${g}학년 ${i + 1}반`; } return ''; }
function spDhN(sc, id) { for (const d in sc.dh || {}) if (sc.dh[d][0] === id) return `${SCH_D[d].d.n} 학과장`; return ''; }
function spSt(s, sc, u, r) {
  const V = { w: ['업무', (a, b) => ttLd(s, sc, b[0]).v - ttLd(s, sc, a[0]).v], k: ['교과', (a, b) => tcTM(a[1]).localeCompare(tcTM(b[1]))], e: ['평가', (a, b) => ((b[1].te || [])[4] || 0) - ((a[1].te || [])[4] || 0)], y: ['교직', (a, b) => tcYrs(s, b[1]) - tcYrs(s, a[1])] };
  const L = tcAT(s, sc).sort((a, b) => V[u.sv][1](a, b) || (a[0] < b[0] ? -1 : 1)), vp = tcLive(s, sc, sc.vp), row = ([id, x], up) => { const v = up ? null : ttLd(s, sc, id); return `<tr><td>${spNm(s, sc, id)}</td><td>${U.esc(tcTM(x))}</td><td>${tcHbR(s, x)}</td><td>${tcYrs(s, x)}년</td><td>${v ? `${v.h}시간` : '-'}</td><td>${v ? `<b>${v.v}</b> / ${TT.cap} ${ttOvTag(v.v)}` : '-'}</td><td>${U.esc(up ? '교감' : [sc.gt && sc.gt[0] === id ? '기간제' : '', spDhN(sc, id), spHrN(s, sc, id) ? `${spHrN(s, sc, id)} 담임` : ''].concat(schRsJ(s, sc, id)).filter(Boolean).join(' · ') || '-')}</td><td>${x.te && x.te[4] != null ? x.te[4] : '-'}</td></tr>`; };
  const l = `<div><div class="tt-bar"><span class="tt-sg">${Object.keys(V).map(k => spTb(u.sv === k, 'sv', k, V[k][0])).join('')}</span></div><div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>교과</th><th>호봉</th><th>교직</th><th>수업</th><th>업무</th><th>맡은 일</th><th>평가</th></tr>${vp ? row([sc.vp, vp], 1) : ''}${L.map(e => row(e)).join('')}</table></div></div>`;
  const H = spHrL(s, sc), z = u.hr && H.find(x => x.e + '.' + x.i === u.hr); let q;
  if (z) {
    const D = SCH_D[z.d].d, mine = x => x.sck === 'study' || D.k.includes(x.sck), C = tcAT(s, sc).filter(([id]) => id !== z.id && !(sc.gt && sc.gt[0] === id)).map(([id, x]) => ({ id, x, h: spHrN(s, sc, id), v: ttLd(s, sc, id).v })).sort((a, b) => !!a.h - !!b.h || mine(b.x) - mine(a.x) || a.v - b.v || (a.id < b.id ? -1 : 1));
    q = `<div class="sec-h">${z.g}학년 ${z.i + 1}반 담임 <span class="n">${U.esc(D.n)} · ${z.n}명${z.id && tcLive(s, sc, z.id) ? ` · 지금 ${U.esc(srNm(tcLive(s, sc, z.id)))}` : ''}</span></div><div class="tt-bar"><button type="button" class="btn sm ghost" data-spk="hr" data-v="">← 담임 목록</button></div><div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>교과</th><th>교직</th><th>업무</th><th>지금 담임</th><th></th></tr>${C.map(c => { const v = c.h ? c.v : c.v + TT.hr; return `<tr><td>${spNm(s, sc, c.id)}</td><td>${U.esc(tcTM(c.x))}</td><td>${tcYrs(s, c.x)}년</td><td>${v === c.v ? c.v : `${c.v} → <b>${v}</b>`} ${ttOvTag(v)}</td><td>${U.esc(c.h || '-')}</td><td class="w"><button type="button" class="btn sm" data-sphr="${U.esc(c.id)}">${c.h ? '맞바꾸기' : '맡기기'}</button></td></tr>`; }).join('')}</table></div>`;
  } else q = `<div class="sec-h">담임 <span class="n">${H.length}반</span></div><div class="sp-l"><table class="hsa-t tt-t"><tr><th>반</th><th>학과</th><th>학생</th><th>담임</th><th></th></tr>${H.map(x => `<tr><td><b>${x.g}학년 ${x.i + 1}반</b></td><td>${U.esc(SCH_D[x.d].d.n)}</td><td>${x.n}명</td><td>${spNm(s, sc, x.id) || '-'}</td><td class="w"><button type="button" class="btn sm" data-spk="hr" data-v="${x.e}.${x.i}">바꾸기</button></td></tr>`).join('')}</table></div>`;
  if (!z) q = `<div class="tt-bar"><span class="tt-sg">${[['hr', '담임'], ['sm', '방학 연수'], ['kn', '아는 사람에게 권유']].map(([k, n]) => spTb((u.rt || 'hr') === k, 'rt', k, n)).join('')}</span></div>` + (u.rt === 'sm' ? spSm(s, sc) : u.rt === 'kn' ? spKn(s, sc, u) : q); // v432 · v439
  return spAlBar(s, sc) + `<div class="sp-g ${!z && u.rt === 'kn' ? 'h' : 'r'}">${l}<div>${q}</div></div>`;
}
// v429: 교원 수당 · 교사 만족도 (schst.js)
function spAlBar(s, sc) {
  const a = schAl(sc), t = schTs(s, sc), P = schStP(s, sc), sg = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v))}`;
  return `<div class="tt-bar"><span>교원 수당</span><span class="tt-sg">${SCH_AL.n.map((n, i) => { const w = i < a - 1 ? '한 단계씩 내릴 수 있다' : i < a && t < 100 ? '교사 만족도가 100일 때만 내릴 수 있다' : ''; return `<button type="button" class="ap-tab ${i === a ? 'on' : ''}" data-spal="${i}"${w ? ` disabled title="${w}"` : ''}>${n}${i ? ` 월 ${spWon(SCH_AL.w[i])}` : ''}</button>`; }).join('')}</span><span>교사 만족도 <b>${t}</b> · ${schStW(t)}</span>${P.map(([n, v]) => `<span class="n">${n} ${sg(v)}</span>`).join('')}</div>`;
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
  const L = A.filter(x => (!u.g || x.g === u.g) && (!u.d || x.r.hs[1] === u.d) && (!u.c || x.r.hs[4] === u.c) && (!u.ag || x.r.ag) && (!u.dm || !sc.dm || schDmIn(s, x.r, sc))).sort((a, b) => Q[u.q][1](a, b) || a.g - b.g || (a.id < b.id ? -1 : 1)), top = r => { const q = meSchTop(r, 1)[0]; return q ? `${SKILLS[q].n} ${Math.floor(meSchLv(r, q))}` : '-'; };
  return `<div class="tt-bar"><span class="tt-sg">${[0, 1, 2, 3].map(g => spTb(u.g === g, 'g', g, g ? `${g}학년` : '전체')).join('')}</span>${D.length > 1 ? `<span class="tt-sg">${[['', '모든 학과']].concat(D.map(d => [d.id, d.n])).map(([k, n]) => spTb(u.d === k, 'd', k, n)).join('')}</span>` : ''}${cs.length > 1 ? `<span class="tt-sg">${[0].concat(cs).map(c => spTb(u.c === c, 'c', c, c ? `${c}반` : '모든 반')).join('')}</span>` : ''}<span class="tt-sg">${Object.keys(Q).map(k => spTb(u.q === k, 'q', k, Q[k][0])).join('')}</span>${spTb(!!u.ag, 'ag', u.ag ? 0 : 1, '연습생만')}${sc.dm ? spTb(!!u.dm, 'dm', u.dm ? 0 : 1, '기숙사생만') : ''}</div><div class="sec-h">${L.length}명 <span class="n">연습생 ${L.filter(x => x.r.ag).length} · 장학생 ${L.filter(x => x.r.hs[3]).length}${sc.dm ? ` · 기숙사 ${L.filter(x => schDmIn(s, x.r, sc)).length}` : ''}</span></div>`
    + (L.length ? `<div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>학년 · 반</th><th>학과</th><th>실기</th><th>가장 잘하는 것</th><th>학업</th><th>지난 석차</th><th>올해 성장</th><th>꿈</th><th>사는 곳</th><th>지금</th></tr>${L.map(x => { const r = x.r, h = r.hs; return `<tr><td><button type="button" class="tt-tn" data-srp="${U.esc(x.id)}">${U.esc(srNm(r))}</button></td><td>${x.g}학년 ${h[4] || '-'}반</td><td>${U.esc(SCH_D[h[1]].d.n)}</td><td>${Math.floor(x.v)}</td><td>${U.esc(top(r))}</td><td>${Math.floor(schSkV(r, 'study')) || '-'}</td><td>${h[8] ? `${h[5]} / ${h[6]}` : '-'}</td><td>${x.up == null ? '-' : `${x.up >= 0.05 ? '+' : ''}${x.up.toFixed(1)}`}</td><td>${U.esc(meSchDream(s, r, 1) || '-')}</td><td>${U.esc(srRg(schRgOf(s, r)))}</td><td>${U.esc([schDmIn(s, r, sc) ? '기숙사' : '', r.ag && AG[r.ag] ? `${AG[r.ag].n} 연습생` : '', h[3] ? `${h[3] === 2 ? '전액' : '반액'} 장학금` : '', tcSlump(s, r) ? '슬럼프' : ''].filter(Boolean).join(' · ') || '-')}</td></tr>`; }).join('')}</table></div>` : '<div class="empty">학생이 없다.</div>');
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
  sc.rm.forEach((e, i) => { const [k, l] = e, R = SCH_RM[k]; if (k === 'cr') { (cr[l] = cr[l] || []).push(i); return; } K[k] = (K[k] || 0) + 1; rows.push({ k, l, i, nm: R.n + (schRmN(sc, k) > 1 ? ` ${K[k]}` : ''), h: R.fix ? '' : `${E.o[k + '.' + K[k]] || 0}시간`, n: 1, w: schRmOld(e) }); });
  for (const l of [3, 2, 1]) if (cr[l]) rows.push({ k: 'cr', l, i: cr[l][0], nm: `일반 교실 ${cr[l].length}실`, h: '', n: cr[l].length, w: cr[l].some(i => schRmOld(sc.rm[i])) }); rows.sort((a, b) => SCH_RMO.indexOf(a.k) - SCH_RMO.indexOf(b.k) || (a.k === 'cr' ? b.l - a.l : a.i - b.i));
  const row = x => { const w = x.l < 3 ? schRmWon(x.k, x.l + 1) : 0, y = x.l < 3 ? schRmWhy(sc, w) : '', z = schRmFix(s, sc, x.i); return `<tr><td><b>${U.esc(x.nm)}</b></td><td>${SCH_RML[x.l]}${x.w ? ' <span class="cbp-tg w">노후</span>' : ''}</td><td>${x.h || '-'}</td><td>${spWon(Math.round(SCH_RM[x.k].k * SCH_RMC.k[x.l] * x.n))}</td><td class="w">${x.l < 3 ? bt(`up.${x.i}`, w, y, SCH_RML[x.l + 1] + (x.n > 1 ? ' (1실)' : '')) : ''}</td><td class="w">${SCH_RM[x.k].fix || z ? '' : bt(`del.${x.i}`, schRmWon(x.k, 0), '', '없애기')}</td></tr>`; };
  const NK = [...new Set(schDpL(sc).flatMap(schDpRm))].filter(k => !(k === 'ah' && schRmN(sc, 'ah'))).sort((a, b) => SCH_RMO.indexOf(a) - SCH_RMO.indexOf(b)), hl = schHlNeed(sc) ? schHlL(s, sc) : [];
  let q = `<div class="sec-h">짓기</div><table class="hsa-t tt-t"><tr><th>교실</th><th>있음</th><th>모자란 시간</th><th></th></tr>${NK.map(k => { const w = schRmWon(k, 1); return `<tr><td><b>${SCH_RM[k].n}</b></td><td>${schRmN(sc, k)}</td><td>${E.f[k] ? `<span class="b">${E.f[k]}시간</span>` : '-'}</td><td class="w">${bt(`add.${k}`, w, schRmWhy(sc, w), '짓기')}</td></tr>`; }).join('')}</table>`;
  if (schHlNeed(sc)) q += `<div class="sec-h">공연장 대관</div>${hl.length ? `<table class="hsa-t tt-t"><tr><th>공연장</th><th>지역</th><th>좌석</th><th>수준</th><th>한 해 대관료</th><th></th></tr>${hl.sort((a, b) => schHlWon(s, a) - schHlWon(s, b)).map(id => `<tr class="${sc.hl === id ? 'on' : ''}"><td><b>${U.esc(vnN(id))}</b></td><td>${U.esc(REGIONS[s.w.vn[id][0]] ? REGIONS[s.w.vn[id][0]].n : '')}</td><td>${vnT(vnK(id)).seat.toLocaleString()}</td><td>${SCH_RML[SCH_HL[vnK(id)][1]]}</td><td>${spWon(schHlWon(s, id))}</td><td class="w"><button type="button" class="btn sm${sc.hl === id ? ' ghost' : ''}" data-sphl="${sc.hl === id ? '' : U.esc(id)}">${sc.hl === id ? '그만 빌린다' : '빌린다'}</button></td></tr>`).join('')}</table>` : '<div class="empty">다닐 수 있는 거리에 빌릴 공연장이 없다.</div>'}`;
  return spK([['학교 돈', sc.mo ? spWon(sc.mo[0]) : '-', SCH_MOW[schMoW(sc)]], ['올해 시설 예산', spWon(schFcLeft(sc)), `${spWon(schFcCap(sc))} 가운데 남은 돈`], ['한 해 시설 유지', spWon(schUp(s, sc))], ['교무실 자리', `${schTCnt(sc)} / ${schOfCap(sc)}명`]], ' four')
    + `<div class="sp-g r"><div class="sp-l"><table class="hsa-t tt-t"><tr><th>교실</th><th>수준</th><th>한 주 사용</th><th>한 해 유지</th><th></th><th></th></tr>${rows.map(row).join('')}${sc.dm ? `<tr><td><b>기숙사 ${schDmZ(sc)}실</b></td><td>${SCH_RML[sc.dm[1]]}</td><td>${spQ(s, sc)[3] || 0}명</td><td>${spWon(Math.round(schDmUp(sc)))}</td><td></td><td></td></tr>` : ''}</table></div><div class="sp-l">${q}</div></div>`; // v433: 기숙사는 이사장이 짓는다
}

// ── 입학 (v428 — 셈은 schpl.js) ──
// 지금 고치는 요강으로 들어오는 해: 9월 1일에 그해 11월 입시의 요강이 정해지므로, 그 뒤에 고친 것은 다음 해 입시부터
function spAdY(s) { const y = calY(s); return y + (calM(s) >= 8 && s.w.pgy === y ? 2 : 1); }
function spQ(s, sc) { return schMoStu(s, schYr(s))[sc.id] || [0, 0, 0]; }
function spBdY(s) { return calM(s) >= 2 || s.w.bdy === calY(s) ? calY(s) + 1 : calY(s); } // 지금 고치는 예산안의 학년도 (2월에 이사장이 정한다)
function spSg(v, i) { return `<b class="${v < 0 ? 'b' : ''}">${v > 0 && i ? '+' : ''}${spWon(v)}</b>`; }
function spBd(s, sc, k) { const v = schBn(sc)[k], m = schBdMx(sc, k); return `<span class="tt-sg">${SCH_BD[k].L.map((n, i) => `<button type="button" class="ap-tab ${v === i ? 'on' : ''}" data-spbn="${k}.${i}"${i > m ? ' disabled title="학교 돈이 바닥났다"' : ''}>${n}</button>`).join('')}</span>`; }
function spAd(s, sc) {
  if (sc.cls) return `<div class="empty">신입생을 뽑지 않는다. ${sc.cls[0]}년 2월에 3학년이 졸업하면 문을 닫는다.</div>`; // v437
  const q = spQ(s, sc), p0 = schPl(sc), p = schPl(sc, 1), dq = {}; if (sc.dm) schDmSp(schDmQc(s)[sc.id] || 0, schDpL(sc).map(d => p.ds[d.id])).forEach((n, i) => { dq[schDpL(sc)[i].id] = n; }); /* 고치는 요강의 모집 인원대로 */ const mx = schPlMax(sc), Y = spAdY(s), a = schPj(s, sc, q, {}), b = schPj(s, sc, q, { ds: p.ds, cs: p.cs }), cap = schOfCap(sc), D = schDpL(sc), av = o => Math.round(o.sz / Math.max(1, o.n)), to = (x, y, u) => x === y ? `${y}${u}` : `${x} → <b>${y}</b>${u}`, ad = sc.ad || {};
  const st = (d, v) => { const w = p.ds[d] + v, E = Object.assign({}, p.ds, { [d]: w }), n = schPlN(E, p.cs), y = w < SCH_PL.mn ? `학과마다 ${SCH_PL.mn}명부터` : n > mx && n > p.n ? '일반 교실이 모자란다' : ''; return `<button type="button" class="btn sm" data-spds="${d}.${v}"${y ? ` disabled title="${y}"` : ''}>${v > 0 ? '+' : '−'}</button>`; };
  const cs = SCH_PL.cs.map(c => { const n = schPlN(p.ds, c), y = n > mx && c !== p.cs ? '일반 교실이 모자란다' : ''; return `<button type="button" class="ap-tab ${p.cs === c ? 'on' : ''}" data-spcs="${c}"${y ? ` disabled title="${y}"` : ''}>${c}명</button>`; }).join('');
  return spK([['입학 요강', `${Y}학년도`, sc.nx ? '바꾼 것이 있음' : '지금 그대로'], ['모집 인원', `${p.sz}명`, p.sz !== p0.sz ? `지금 ${p0.sz}명` : ''], ['한 학년 반', `${p.n} / ${mx}반`, `한 반 ${av(p)}명`], ['필요한 선생님', `${b.tn} / ${cap}명`, b.tn > cap ? '<span class="cbp-tg w">자리 부족</span>' : ''], ['한 해 수지', spWon(b.net), '세 학년에 모두 쓰일 때']])
    + `<div class="tt-bar"><span>한 반 인원</span><span class="tt-sg">${cs}</span><span>장학금</span>${spBd(s, sc, 'sj')}${sc.nx ? '<button type="button" class="btn sm ghost" data-spnx>지금 요강대로</button>' : ''}</div>`
    + `<div class="tt-bar"><span>입학 홍보</span>${spBd(s, sc, 'pb')}<span>방향</span><span class="tt-sg">${PB.n.map((n, i) => `<button type="button" class="ap-tab ${p.pb === i ? 'on' : ''}" data-sppb="${i}"${i === 1 && !sc.dm ? ' disabled title="기숙사가 없다"' : ''}>${n}</button>`).join('')}</span><span class="n">교장실 ${SCH_RML[schRmLv(sc, 'po') || 1]} · 홍보 +${Math.round((PB.po[schRmLv(sc, 'po') || 1] - 1) * 100)}%</span></div>` // v433 (schdm.js)
    + `<table class="hsa-t tt-t"><tr><th>학과</th><th>선발 규정</th><th>모집 인원</th><th>반</th><th>지난 입시</th><th>경쟁률</th>${sc.dm ? '<th>기숙사 방</th><th>멀리서 지원</th>' : ''}</tr>${D.map(d => { const e = ad[d.id], k = d.id; return `<tr><td><b>${U.esc(d.n)}</b></td><td><span class="tt-sg">${SCH_SRO.map(r => `<button type="button" class="ap-tab ${p.sr[k] === r ? 'on' : ''}" data-spsr="${k}.${r}">${SCH_SR[r]}</button>`).join('')}</span></td><td class="sp-st">${st(k, -SCH_PL.st)}<b>${p.ds[k]}명</b>${st(k, SCH_PL.st)}</td><td>${to(p0.nc[k], p.nc[k], '반')}</td><td>${e ? `지원 ${e[3]}명 · 합격 ${e[4]}명${schShort(e, p0.ds[k]) ? ' (미달)' : ''}` : '-'}</td><td>${e ? `${(e[3] / Math.max(1, e[6] || p0.ds[k])).toFixed(1)} 대 1` : '-'}</td>${sc.dm ? `<td>${dq[k] || 0}</td><td>${e && e[8] != null ? `${e[8]}명 · ${e[9]}명 들어옴` : '-'}</td>` : ''}</tr>`; }).join('')}</table>`
    + `<div class="sec-h">세 학년에 모두 쓰일 때</div><table class="hsa-t tt-t"><tr><th></th><th>학생</th><th>한 학년 반</th><th>한 반</th><th>필요한 선생님</th><th>수입</th><th>지출</th><th>수지</th></tr>${[['지금 요강', p0, a], [`${Y}학년도 요강`, p, b]].map(([n, o, x]) => `<tr><td><b>${n}</b></td><td>${x.n}명</td><td>${o.n}반</td><td>${av(o)}명</td><td>${x.tn}명</td><td>${spWon(x.inc + x.tr)}</td><td>${spWon(x.ex)}</td><td>${spSg(x.net, 1)}</td></tr>`).join('')}</table>`;
}

// ── 연구 (v431 — 셈은 schrs.js) ──
function schRsJ(s, sc, id) { const R = sc.rs; return !R ? [] : (schRsT(s, sc).includes(id) ? ['연구 담당'] : []).concat(Object.keys(R.pt || {}).filter(k => R.pt[k] === id && schPgOn(sc, k)).map(k => schPgN(sc, k))); }
function spRs(s, sc) {
  if (!sc.rs) schRsEnsure(s); const R = sc.rs; if (!R) return '<div class="empty">3월부터 연구할 수 있다.</div>'; const now = spNow(s), X = schRsNx(sc), T = schRsT(s, sc, X.t), n = spQ(s, sc)[0], r0 = ttR(s, sc), on1 = X.on.filter(k => schPgOk(sc, k)), pt1 = R.nx ? schPgT(s, sc, on1, T, schRsTry(s, sc, T, {}).ld, R.pt) : R.pt || {}, r1 = R.nx ? schRsTry(s, sc, T, pt1) : r0, tm = schTm(s), y = schYr(s);
  const left = key => { const a = [1, 7].includes(calM(s)) ? 0 : schRsRate(s, sc, key, null, r0.ld), /* 2월 · 8월에는 이번 학기 몫이 이미 쌓였다 */ b = schRsRate(s, sc, key, T, r1.ld), v = schRsNeed(key) - (R.p[key] || 0); return a >= v ? 1 : b > 0 ? 1 + Math.ceil((v - a) / b - 1e-6) : null; }, pr = key => { const v = left(key); return `${Math.floor(R.p[key] || 0)} / ${schRsNeed(key)} · ${v ? `${v}학기` : '멈춤'}`; }, go = key => `<button type="button" class="btn sm${R.cur === key ? ' ghost' : ''}" data-sprs="cur:${key}"${R.cur === key ? ' disabled' : ''}>${R.cur === key ? '연구 중' : '연구하기'}</button>`;
  const tp = schRsTp(s, sc), nd = '-', D = schDpL(sc).map(d => { const l = R.lv[d.id] || 1, c = schRsRaw(s, sc, d), k = `lv:${d.id}:${l + 1}`, m = 'mt:' + d.id, u = R.mt && R.mt[d.id] >= tm ? R.mt[d.id] : 0; return `<tr><td><b>${U.esc(d.n)}</b></td><td>${RS_LN[l]}</td><td>${RS.cap[l]}</td><td>${Math.round(c[0])}${Math.round(c[1]) > Math.round(c[0]) ? `~${Math.round(c[1])}` : ''}${c[1] > RS.cap[l] + 0.5 ? ' <span class="cbp-tg w">막힘</span>' : ''}</td><td>${l < 3 ? `${RS_LN[l + 1]} · ${pr(k)}` : nd}</td><td class="w">${l < 3 ? go(k) : ''}</td><td>${u ? `${Math.floor(u / 2)}년 ${u % 2 + 1}학기까지` : ''}${u && tp.includes(m) ? ' · ' : ''}${tp.includes(m) ? pr(m) : ''}</td><td class="w">${tp.includes(m) ? go(m) : ''}</td></tr>`; }).join('');
  const P = schPgL(sc).map(k => { const has = R.pg.includes(k), o = X.on.includes(k), w0 = schPgOn(sc, k), key = 'pg:' + k, id = w0 && R.pt && R.pt[k], st = !has ? pr(key) : !schPgOk(sc, k) ? (sc.br ? '쉬는 중' : '제휴 회사 없음') : `${o ? (R.on.includes(k) && !w0 ? (k === 'gl' && !R.gl ? '올 사람 없음' : '담당 없음') : '켜짐') : '꺼짐'}${o !== R.on.includes(k) ? ' · 다음 학기부터' : ''}`; return `<tr><td><b>${U.esc(schPgN(sc, k))}</b></td><td>${st}</td><td>${k === 'gl' && w0 && R.gl ? `<button type="button" class="tt-tn" data-srp="${U.esc(R.gl[0])}">${U.esc(schGlN(s, R.gl[0]))}</button>` : nd}</td><td>${id ? spNm(s, sc, id) : nd}</td><td>${spWon(schPgWon(k, n))}</td><td>${RS_PG[k].h}시간</td><td class="w">${has ? `<button type="button" class="btn sm${o ? ' ghost' : ''}" data-sprs="on:${k}">${o ? '끄기' : '켜기'}</button>` : go(key)}</td></tr>`; }).join('');
  const L = tcAT(s, sc).filter(([id]) => id !== s.me && !(sc.gt && sc.gt[0] === id)).map(([id, x]) => ({ id, x, on: T.includes(id), v: schRsQ(s, sc, x, R.cur), a: r0.ld[id] || [0, 0], b: r1.ld[id] || [0, 0] })).sort((a, b) => b.on - a.on || b.v - a.v || (a.id < b.id ? -1 : 1)), to = (a, b, u) => a === b ? `${a}${u}` : `${a} → <b>${b}</b>${u}`, ov = Object.values(r1.ld).filter(e => e[0] + e[1] > TT.cap).length;
  const cv = R.cur && left(R.cur), rt = schRsRate(s, sc, R.cur);
  return spK([['지금 연구', R.cur ? schRsN(sc, R.cur) : '없음', R.cur ? `${Math.floor(R.p[R.cur] || 0)} / ${schRsNeed(R.cur)} · ${cv ? `${cv}학기 남음` : '멈춤'}` : ''], ['연구 예산', schBdLv('rs', schBd(sc).rs), spWon(SCH_BD.rs.w[sc.br ? 0 : schBd(sc).rs])], ['연구 담당', `${schRsT(s, sc).length}명`, `한 학기에 ${rt}${R.nx && R.nx.t ? ` · 다음 학기 ${T.length}명` : ''}`], ['프로그램', `${R.on.filter(k => schPgOn(sc, k)).length}개`, `한 해 ${spWon(schPgCost(sc, n))}`]], ' four')
    + `<div class="sp-g r"><div><div class="sec-h">학과 과정</div><table class="hsa-t tt-t"><tr><th>학과</th><th>과정</th><th>과정 한계</th><th>선생님 한계</th><th>다음 과정</th><th></th><th>새 수업 자료</th><th></th></tr>${D}</table><div class="sec-h">특별 프로그램</div><table class="hsa-t tt-t"><tr><th>프로그램</th><th>상태</th><th>연사</th><th>담당</th><th>한 해 값</th><th>한 주</th><th></th></tr>${P}</table></div>`
    + `<div><div class="sec-h">연구 담당 <span class="n">${now ? '' : '바꾸면 다음 학기부터'}${ov ? ` · ${CO_OV_W} ${ov}명` : ''}</span></div><div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>교과</th><th>한 학기 연구</th><th>수업</th><th>업무</th><th></th></tr>${L.map(e => `<tr class="${e.on ? 'on' : ''}"><td>${spNm(s, sc, e.id)}</td><td>${U.esc(tcTM(e.x))}</td><td>${e.v.toFixed(1)}</td><td>${to(e.a[0], e.b[0], '시간')}</td><td>${to(e.a[0] + e.a[1], e.b[0] + e.b[1], '')} / ${TT.cap} ${ttOvTag(e.b[0] + e.b[1])}</td><td class="w"><button type="button" class="btn sm${e.on ? ' ghost' : ''}" data-sprs="t:${U.esc(e.id)}">${e.on ? '빼기' : '맡기기'}</button></td></tr>`).join('')}</table></div></div></div>`;
}

// ── 생활 (v432 — 셈은 schlf.js): 학생 만족도 · 급식 · 시설 관리 · 교실이 닳은 정도 ──
function spLf(s, sc) {
  const b = schBd(sc), n = spQ(s, sc)[0], nd = spQ(s, sc)[3] || 0, P = schStuP(s, sc), st = schStu(s, sc), g = Math.round(U.clamp(ST.b + P.reduce((a, e) => a + e[2], 0), 0, 100)), dv = sc.st0 != null ? st - sc.st0 : 0, sg = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v * 10) / 10)}`, H = schRmH(s, sc), K = {}, wv = sc.rm.reduce((a, e) => a + (e[2] || 0), 0) / Math.max(1, sc.rm.length), old = sc.rm.filter(schRmOld).length;
  const X = sc.rm.map((e, i) => { const k = e[0]; K[k] = (K[k] || 0) + 1; return { e, i, nm: SCH_RM[k].n + (schRmN(sc, k) > 1 ? ` ${K[k]}` : ''), v: schRmWv(sc, e, H[i]) }; }).sort((x, y) => (y.e[2] || 0) - (x.e[2] || 0) || SCH_RMO.indexOf(x.e[0]) - SCH_RMO.indexOf(y.e[0]) || x.i - y.i), won = k => `한 해 ${spWon(schBdWon(sc, k, schLfB(sc)[k], n, nd))}`;
  const a = schStuA(sc), m = (schStuM(sc) - 1) * 100;
  return spK([['학생 만족도', `${st} · ${schStuW(st)}`, sc.st0 != null ? `지난해보다 ${dv ? sg(dv) : '그대로'}` : ''], ['급식', schBdLv('ml', b.ml), won('ml')], ['시설 관리', schBdLv('mt', b.mt), won('mt')], ['교실', `${Math.round(wv)}% 닳음`, old ? `<span class="cbp-tg w">노후</span> ${old}실` : '노후 없음'], ['기숙사', sc.dm ? `${nd} / ${schDmZ(sc)}명` : '없음', sc.dm ? `${SCH_RML[sc.dm[1]]} · 밤 연습 +${Math.round(schDmB(sc) * 100)}% · ${won('dm')}` : '']])
    + `<div class="tt-bar"><span>${spBdY(s)}학년도 예산안</span><span>급식</span>${spBd(s, sc, 'ml')}<span>시설 관리</span>${spBd(s, sc, 'mt')}${sc.dm ? `<span>기숙사</span>${spBd(s, sc, 'dm')}` : ''}</div>`
    + `<div class="sp-g"><div><div class="sec-h">학생 만족도</div><table class="hsa-t tt-t"><tr><th></th><th>지금</th><th></th></tr>${P.map(([nm, w, v]) => `<tr><td><b>${nm}</b></td><td>${w}</td><td><b class="${v < -0.05 ? 'b' : ''}">${sg(v) || '0'}</b></td></tr>`).join('')}<tr class="on"><td><b>내년 2월에 향하는 값</b></td><td></td><td><b>${g}</b></td></tr></table><div class="sec-h">지금 닿는 것</div><table class="hsa-t tt-t"><tr><td><b>지원하는 마음</b></td><td>${sg(a) || '0'}</td></tr><tr><td><b>수업</b></td><td>${sg(m) || '0'}%</td></tr></table></div>`
    + `<div class="sp-l"><table class="hsa-t tt-t"><tr><th>교실</th><th>수준</th><th>닳은 정도</th><th>한 해에</th><th></th></tr>${X.map(({ e, i, nm, v }) => { const w = e[2] || 0, c = w >= WR.r0 ? schRmRepW(e) : 0, y = c ? schRmWhy(sc, c, 1) : ''; return `<tr><td><b>${U.esc(nm)}</b></td><td>${SCH_RML[e[1]]}</td><td>${w}%${schRmOld(e) ? ' <span class="cbp-tg w">노후</span>' : ''}</td><td>${v > 0 ? `+${v}%` : v < 0 && w ? `−${Math.min(w, -v)}%` : '-'}</td><td class="w">${c ? `<button type="button" class="btn sm" data-sprp="${i}"${y ? ` disabled title="${U.esc(y)}"` : ''}>고치기 ${spWon(c)}</button>` : ''}</td></tr>`; }).join('')}</table></div></div>`;
}
// 교직원 탭의 오른쪽: 아는 사람에게 권유 (v439 — tckn.js)
function spKn(s, sc, u) { const K = schTKs(sc), k = K.includes(u.kk) ? u.kk : K[0]; return `<div class="tt-bar"><span class="tt-sg">${K.map(x => spTb(x === k, 'kk', x, srSkN(x))).join('')}</span><span class="n">${Object.keys(sc.owI || {}).length + soIvN(s, sc)} / ${SO.iv}</span></div><div class="sp-l">${tcKnTab(s, sc, k)}</div>`; }
// 교직원 탭의 오른쪽: 방학 연수
function spSm(s, sc) {
  const M = sc.sm || {}, X = M.nx || {}, n = schSmN(sc), d = M.d || 'mix', L = schSmL(s, sc).filter(([i]) => i !== s.me), q = Object.keys(X).filter(i => L.some(e => e[0] === i)).length, sk = (r, k) => r.sk && r.sk[k] ? Math.floor(r.sk[k][0]) : '-', at = r => { const v = r.tv && r.tv[0]; return v ? `${Math.floor(v / 12)}년 ${v % 12 + 1}월` : '-'; };
  L.sort((a, b) => !!X[b[0]] - !!X[a[0]] || (sk(a[1], 'edu') === '-' ? 0 : sk(a[1], 'edu')) - (sk(b[1], 'edu') === '-' ? 0 : sk(b[1], 'edu')) || (a[0] < b[0] ? -1 : 1));
  return `<div class="tt-bar"><span><b>${schSmNx(s)}</b> · ${q} / ${n}명</span><span>나머지</span><span class="tt-sg">${[['mix', '고르게']].concat(Object.entries(SM_K)).map(([k, t]) => `<button type="button" class="ap-tab ${d === k ? 'on' : ''}" data-spsm="d:${k}">${t}</button>`).join('')}</span></div>`
    + (n ? `<div class="sp-l"><table class="hsa-t tt-t"><tr><th>이름</th><th>교과</th><th>교육</th><th>전공</th><th>지난 연수</th><th></th></tr>${L.map(([id, r]) => `<tr class="${X[id] ? 'on' : ''}"><td>${spNm(s, sc, id)}</td><td>${U.esc(id === sc.vp ? '교감' : tcTM(r))}</td><td>${sk(r, 'edu')}</td><td>${sk(r, teachSk(r.sck))}</td><td>${at(r)}</td><td class="w"><span class="tt-sg">${Object.keys(SM_K).map(k => `<button type="button" class="ap-tab ${X[id] === k ? 'on' : ''}" data-spsm="n:${k}:${U.esc(id)}">${schSmT(sc, r, k)}</button>`).join('')}</span></td></tr>`).join('')}</table></div>` : '<div class="empty">올해 연수 예산이 없다.</div>');
}

// ── 재정 (v428) ──
function spFi(s, sc) {
  if (!sc.mo) return '<div class="empty">아직 장부가 없다.</div>';
  const q = spQ(s, sc), p = schPl(sc, 1), a = schPj(s, sc, q), b = schPj(s, sc, q, { ds: p.ds, cs: p.cs, bd: schBn(sc) }), bd = schBd(sc), y = spBdY(s), v = schRl(s, sc), rl = schRlN(v), fee = SCH_TY[sc.ty].fee;
  const R = [['학비', fee ? 'fee' : ''], ['나라 지원금', 'gv'], [fee ? '기숙사비' : '기숙사 지원금', sc.dm ? 'dm' : ''], ['법인 전입금', 'tr'], null, ['월급', 'pay'], ['장학금', 'sj'], ['시설 유지', 'up'], ['운영비', 'op'], ['그 밖의 예산', 'et']], L = (sc.bk || []).slice(-8).reverse(), sm = (x, k) => k ? x.inc + x.tr : x.ex;
  const row = e => e ? (e[1] ? `<tr><td>${e[0]}</td><td>${spWon(a[e[1]])}</td><td>${spWon(b[e[1]])}</td></tr>` : '') : `<tr class="on"><td><b>수입</b></td><td><b>${spWon(sm(a, 1))}</b></td><td><b>${spWon(sm(b, 1))}</b></td></tr>`;
  return spK([['학교 돈', spWon(sc.mo[0]), SCH_MOW[schMoW(sc)]], ['법인 돈', spWon(sc.mo[1])], ['올해 예상 수지', spWon(a.net)], ['올해 시설 예산', spWon(schFcCap(sc)), `쓴 돈 ${spWon(sc.rc || 0)}`], ['이사장과의 사이', Math.round(v), rl]])
    + `<div class="sp-g"><div><table class="hsa-t tt-t"><tr><th></th><th>올해 예상</th><th>바꾼 뒤 예상</th></tr>${R.map(row).join('')}<tr class="on"><td><b>지출</b></td><td><b>${spWon(a.ex)}</b></td><td><b>${spWon(b.ex)}</b></td></tr><tr class="on"><td><b>수지</b></td><td>${spSg(a.net, 1)}</td><td>${spSg(b.net, 1)}</td></tr></table></div>`
    + `<div><div class="sec-h">${y}학년도 예산안 <span class="n">2월에 이사장이 정한다</span></div><table class="hsa-t tt-t"><tr><th>항목</th><th>올해</th><th>예산안</th></tr>${schBdK(sc).map(k => `<tr><td><b>${SCH_BD[k].n}</b></td><td>${schBdLv(k, bd[k])}</td><td>${spBd(s, sc, k)}${schBdW(k, schBn(sc)[k], sc, b.n, b.nd)}</td></tr>`).join('')}</table>`
    + `<div class="sec-h">장부</div>${L.length ? `<table class="hsa-t tt-t"><tr><th>학년도</th><th>수입</th><th>지출</th><th>교실 투자</th><th>수지</th><th>학교 돈</th></tr>${L.map(e => { const i = e[1] + e[2] + e[3] + (e[15] || 0) + (e[16] || 0), x = e[4] + e[5] + e[6] + e[7] + (e[14] || 0), n = i - x - e[8]; return `<tr><td>${e[0] - 1}년</td><td>${spWon(i)}</td><td>${spWon(x)}</td><td>${e[8] ? spWon(e[8]) : '-'}</td><td>${spSg(n, 1)}${e[13] ? ` · 법인이 ${spWon(e[13])} 메움` : ''}</td><td>${spWon(e[11])}</td></tr>`; }).join('')}</table>` : '<div class="empty">첫 장부는 2월에 나온다.</div>'}</div></div>`;
}
// 요강을 고친다 (다음 요강에 — 지금 요강과 같아지면 지운다)
function schNxSet(sc, o) {
  const p = schPl(sc, 1), c = schPl(sc), n = { sr: Object.assign({}, p.sr, o.sr), ds: Object.assign({}, p.ds, o.ds), cs: o.cs || p.cs, pb: o.pb != null ? o.pb : p.pb }, k = schPlN(n.ds, n.cs); if (Object.values(n.ds).some(v => v < SCH_PL.mn) || k > schPlMax(sc) && k > p.n) return false;
  if (JSON.stringify([n.sr, n.ds, n.cs, n.pb]) === JSON.stringify([c.sr, c.ds, c.cs, c.pb])) delete sc.nx; else sc.nx = n; return true;
}

// ── 클릭 ──
function spRe() { const Y = [...document.querySelectorAll('#pcard .sp-l, #pcard .tt-l')].map(e => e.scrollTop), y = $('#pcard').scrollTop; renderPanel(); $('#pcard').scrollTop = y; [...document.querySelectorAll('#pcard .sp-l, #pcard .tt-l')].forEach((e, i) => { e.scrollTop = Y[i] || 0; }); }
function spDone(s, x) { if (x) { addLog(s, `🏫 ${x}`, 'career'); toast(x); } save(s); spRe(); }
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-spk],[data-spdlg],[data-sprec],[data-sphr],[data-spep],[data-sppo],[data-sptw],[data-spset],[data-spundo],[data-sprm],[data-sphl],[data-spsr],[data-spds],[data-spcs],[data-spnx],[data-spbn],[data-spal],[data-sprs],[data-spsm],[data-sprp],[data-sppb]') : null; if (!t || !S || t.disabled || !tcPrMe(S)) return; const d = t.dataset, s = S, sc = tcMySc(s), u = spU();
  if (d.spk) { u[d.spk] = ['g', 'c', 'ag', 'dm'].includes(d.spk) ? +d.v : d.v; if (d.spk === 'tab') { u.hr = null; u.H = null; } if (d.spk === 'cd') u.H = null; if (d.spk === 'tab') { renderPanel(); $('#pcard').scrollTop = 0; } else spRe(); return; }
  if (d.spdlg != null) {
    const i = +d.spdlg, A = sc.dlg = sc.dlg || [0, 0]; A[i] = A[i] ? 0 : 1; if (!A.some(Boolean)) delete sc.dlg;
    if (!i && A[0] && sc.tw) for (const k of Object.keys(sc.tw)) { const D = SCH_D[k].d; ttSet(s, sc, D, sc.tw[k], !spNow(s)); } u.H = null; spDone(s, ''); return;
  }
  if (d.sprec != null) { closePanel(); if (!s.pending) fireEvent(s, 'tc_pr_rec', { y: schYr(s), K: ['vp'] }); UI.minimized = false; showEvent(); return; }
  if (d.spsr || d.spds || d.spcs) { const [k, v] = (d.spsr || d.spds || '').split('.'); if (schNxSet(sc, d.spsr ? { sr: { [k]: v } } : d.spds ? { ds: { [k]: schPl(sc, 1).ds[k] + +v } } : { cs: +d.spcs })) spDone(s, ''); return; }
  if (d.sppb) { if (+d.sppb === 1 && !sc.dm) return; if (schNxSet(sc, { pb: +d.sppb })) spDone(s, ''); return; } // v433: 홍보 방향
  if (d.spnx != null) { delete sc.nx; spDone(s, ''); return; }
  if (d.spbn) { const [k, v] = d.spbn.split('.'), b = schBn(sc), c = schBd(sc); if (+v > schBdMx(sc, k)) return; b[k] = +v; if (SCH_BDO.every(x => b[x] === c[x])) delete sc.bn; else sc.bn = b; spDone(s, ''); return; }
  if (d.sprs) {
    const i = d.sprs.indexOf(':'), op = d.sprs.slice(0, i), x = d.sprs.slice(i + 1), N = schRsNx(sc), tg = L => L.includes(x) ? L.filter(v => v !== x) : L.concat(x);
    if (op === 'cur') sc.rs.cur = x; else schRsSet(s, sc, op === 't' ? { t: tg(N.t) } : { on: tg(N.on) }); spDone(s, ''); return;
  }
  if (d.spsm) { // v432: 방학 연수 'd:방향' · 'n:연수:선생님' (같은 것을 다시 누르면 뺀다)
    const [op, k, id] = d.spsm.split(':'), M = sc.sm = sc.sm || {}; if (op === 'd') { if (k === 'mix') delete M.d; else M.d = k; }
    else { const X = M.nx = M.nx || {}, A = schSmL(s, sc); for (const i in X) if (!A.some(e => e[0] === i)) delete X[i]; /* 학교를 떠난 사람 */ if (X[id] === k) delete X[id]; else if (X[id] || Object.keys(X).length < schSmN(sc)) X[id] = k; else { toast(`이번 방학에는 ${schSmN(sc)}명까지 보낼 수 있어요`); return; } if (!Object.keys(X).length) delete M.nx; }
    if (!Object.keys(M).length) delete sc.sm; spDone(s, ''); return;
  }
  if (d.sprp) { const i = +d.sprp, e = sc.rm[i]; if (!e) return; const w = schRmRepW(e), n = SCH_RM[e[0]].n; askConfirm(`${josa(n, '을를')} 고칠까요?\n학교 돈 ${spWon(w)}`, () => { const y = schRmRep(s, sc, i); if (y) { toast(y); return; } spDone(s, `${josa(n, '을를')} 고쳤다.`); }); return; }
  if (d.spal) {
    const v = +d.spal, a = schAl(sc); if (v === a || v < a - 1) return; const go = () => { const w = schAlWon(s, sc, v); schAlSet(s, sc, v); spDone(s, ''); toast(`교원 수당 ${SCH_AL.n[v]} · 한 해 ${w > 0 ? '+' : '−'}${spWon(Math.abs(w))}`); };
    if (v > a) askConfirm('교원수당은 한 번 늘리면 낮추기 매우 어렵습니다. 그래도 하시겠습니까?', go); else askConfirm(`교원 수당을 '${SCH_AL.n[v]}'으로 낮출까요?\n교사 만족도가 ${SCH_AL.dn} 떨어져요.`, go); return;
  }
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
