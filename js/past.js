'use strict';
// ───── v450: 검색 — 지난 기록 (14-10) ─────
// 보관함으로 간 사람 (은퇴 · 사망 · 꿈을 접음 — npc.js wArc)과 끝난 팀을 이름으로 찾아 그때의 기록을 본다
//   색인: 해마다 묶음을 만들 때 사람 · 팀마다 한 줄씩 적은 글을 같은 거래에서 'ari:세계:묶음' 칸에 쓴다 (game.js storeFlush). 이미 있던 묶음은 처음 찾을 때 하나씩 풀어 만든다. 세이브 파일에는 넣지 않는다 (받은 쪽에서 다시 만든다)
//     줄: 'p' 번호 이름 성별 태어난 해 떠난 해(0 = 그때 살아 있었다) 마지막 일 · 't' 번호 이름 분야 결성한 해 끝난 해 소속 가장 많이 팔린 앨범 판매량 · 'o' 혼자 한 활동 (칸은 't'와 같다 — 찾기에는 나오지 않고 사람 카드의 지난 일이 읽는다). 탭으로 나누고, 글은 줄바꿈으로 시작한다
//   아직 보관함에 다 쓰지 못한 묶음 (s.w.aq — 큰 저장소를 못 쓰는 브라우저는 늘 여기)은 그것을 바로 훑는다. 끝난 지 얼마 안 된 팀 (s.w.T)도 같이 찾는다 (묶음 이름 '')
//   보관함에 간 산 사람은 볼 때마다 셈한다 (pastDy — 본 저장에 있을 때와 같은 난수). 저장하지 않는다
const PAST = { max: 30, min: 2, bk: 3, w: null, ix: new Map(), B: [], n: 0, p: Promise.resolve() };
function pastKey(wid, k) { return 'ari:' + wid + ':' + k; }
// 마지막 일 (짧은 이름) — T: 그 묶음의 끝난 활동
function pastJob(r, T) {
  let y = -1, j = '';
  const put = (e, n) => { if (n && (e[1] || 0) >= y) { y = e[1] || 0; j = n; } };
  if (r.pj && r.pj[0]) put([r.pj[1], r.pj[1]], r.pj[0]);
  for (const e of r.h || []) { const f = e[3] || (T && T[e[2]] || {}).f; put(e, f && NPC_F[f] ? NPC_F[f].n : ''); }
  for (const e of r.th || []) put(e, e[2] === '학원 강사' ? '학원 강사' : e[2] === '' && e[4] ? e[4] : e[5] ? TC_N[e[5]] : e[4] ? '선생님' : '트레이너');
  for (const e of r.vh || []) put(e, '버츄얼 아이돌');
  for (const e of r.ych || []) put(e, e[2] === 1 ? '버튜버' : '스트리머');
  return j || (r.st === 3 ? '지망생' : '');
}
// 가장 많이 팔린 앨범 [제목, 판매량]
function pastAlb(e) { let b = null; for (const D of e.disc || []) if (D && D.s && D.s[0] && (!b || (D.al || 0) > (b.al || 0))) b = D; return b ? [b.s[0][0], Math.round(b.al || 0)] : ['', 0]; }
function pastIx(b) {
  const o = [''], c = v => String(v == null ? '' : v).replace(/[\t\n]/g, ' ');
  for (const id in b.P || {}) { const r = b.P[id]; o.push(['p', id, c(r.n), r.g === '여' ? '여' : '남', r.by, r.st === 2 && r.dy || 0, c(pastJob(r, b.T))].join('\t')); }
  for (const id in b.T || {}) { const e = b.T[id], a = pastAlb(e); if (NPC_F[e.f]) o.push([NPC_F[e.f].team ? 't' : 'o', id, c(e.n), e.f, e.by, e.y1, c(e.ag), c(a[0]), a[1]].join('\t')); }
  return o.join('\n');
}
// 본 저장에 있는 것부터 채우고, 큰 저장소에서 읽을 묶음 이름을 돌려준다
function pastSync(s) {
  if (!wOn(s)) return [];
  if (PAST.w !== s.w.id) { PAST.w = s.w.id; PAST.ix = new Map(); PAST.B = []; }
  const L = s.w.ar || [];
  for (const k of L) if (!PAST.ix.has(k) && s.w.aq && s.w.aq[k]) PAST.ix.set(k, pastIx(s.w.aq[k]));
  return L.filter(k => !PAST.ix.has(k));
}
// 묶음 하나 (최근에 본 PAST.bk개는 들고 있는다). 없으면 null
async function pastBd(s, k) {
  if (s.w.aq && s.w.aq[k]) return s.w.aq[k];
  const h = PAST.B.find(e => e[0] === k); if (h) return h[1];
  if (!DB) return null;
  let b = null; try { const j = await gzOpen(await dbReq(DB.transaction(DB_ST, 'readonly').objectStore(DB_ST).get(arcKey(s, k)))); b = j ? JSON.parse(j) : null; } catch (e) { console.warn('[지난 기록] 묶음을 읽지 못했다', k, e); }
  if (b && PAST.w === s.w.id) PAST.B = [[k, b]].concat(PAST.B).slice(0, PAST.bk);
  return b;
}
// 색인을 모두 읽는다 (차례로 하나씩 — 여러 번 불러도 한 줄로 선다)
function pastLoad(s) { return PAST.p = PAST.p.then(() => pastLoad1(s)).catch(e => console.warn('[지난 기록] 색인을 읽지 못했다', e)); }
async function pastLoad1(s) {
  const M = pastSync(s), wid = s.w && s.w.id; if (!M.length || !DB) return;
  const st = DB.transaction(DB_ST, 'readonly').objectStore(DB_ST), V = await Promise.all(M.map(k => dbReq(st.get(pastKey(wid, k))))), no = [];
  for (let i = 0; i < M.length; i++) { const t = V[i] != null ? await gzOpen(V[i]) : null; if (PAST.w !== wid) return; if (t != null) PAST.ix.set(M[i], t); else no.push(M[i]); }
  for (const k of no) {
    const b = await pastBd(s, k); if (PAST.w !== wid) return;
    if (!b) continue; // 못 읽었다: 다음에 찾을 때 다시
    const t = pastIx(b); PAST.ix.set(k, t);
    await dbPut({ [pastKey(wid, k)]: await gzPack(t) }).catch(() => { });
    await new Promise(ok => setTimeout(ok, 0)); // 화면이 멈추지 않게 하나씩
  }
}
// 이름으로 찾기: [[묶음, 줄 칸들]] — 새 묶음부터, PAST.max + 1줄까지. cat 'a' 모두 · 'p' 사람 · 't' 팀
function pastFind(s, q, cat) {
  const o = [], lim = PAST.max + 1;
  if (cat !== 'p' && wOn(s)) for (const id in s.w.T || {}) { const e = s.w.T[id]; if (o.length < lim && NPC_F[e.f] && NPC_F[e.f].team && String(e.n).includes(q)) o.push(['', ['t', id, e.n, e.f, e.by, e.y1]]); }
  const L = (s.w.ar || []).slice().reverse();
  for (const k of L) {
    const t = PAST.ix.get(k); let i = -1;
    while (t && o.length < lim && (i = t.indexOf(q, i + 1)) >= 0) {
      const a = t.lastIndexOf('\n', i) + 1, z0 = t.indexOf('\n', i), z = z0 < 0 ? t.length : z0, c = t.slice(a, z).split('\t'); i = z;
      if (c[0] !== 'o' && c[2] && c[2].includes(q) && (cat === 'a' || cat === c[0])) o.push([k, c]);
    }
    if (o.length >= lim) break;
  }
  return o;
}
// 번호로 한 줄 (ty 'p' · 't'): [묶음, 칸들]
function pastBy(s, ty, id) {
  for (const k of (s.w.ar || []).slice().reverse()) { const t = PAST.ix.get(k), h = `\n${ty}\t${id}\t`, i = t ? t.indexOf(h) : -1; if (i >= 0) { const z = t.indexOf('\n', i + 1); return [k, t.slice(i + 1, z < 0 ? t.length : z).split('\t')]; } }
  return null;
}
// 세상을 떠난 해: 묶음에 적힌 해, 살아서 보관함에 갔으면 그다음 해부터 올해까지 해마다 굴린다 (npc.js wYear와 같은 난수 · 같은 확률). 살아 있으면 0
function pastDy(s, id, by, k, dy) {
  if (dy) return +dy;
  for (let y = parseInt(k, 10) + 1, z = calY(s); y <= z; y++) if (seedRnd(idSeed(s.w.id + ':' + id + ':' + y))() < wDieP(y - by)) return y;
  return 0;
}
function pastRow(s, k, c) {
  const p = c[0] === 'p', dy = p ? pastDy(s, c[1], +c[4], k, +c[5]) : 0;
  const t = p ? [`${c[4]}년생`, c[6], dy ? `${dy}년 세상을 떠남` : ''] : [NPC_F[c[3]].n, `${c[4]}~${c[5]}년`];
  return `<button type="button" class="pbn" data-srx="${U.esc(`${c[0]}|${k}|${c[1]}`)}">${p ? pAvHTML({ name: c[2], g: c[3] }) : `<span class="pav sr-ic">${NPC_F[c[3]].ic}</span>`}<span class="pbn-b"><b>${U.esc(c[2])}</b><span class="pbn-s">${U.esc(t.filter(Boolean).join(' · '))}</span></span><span class="pbn-go">보기 ›</span></button>`;
}
// 최근에 본 카드의 한 줄 (search.js srRecRow)
function pastRecRow(s, x) { const [ty, k, id] = x.split('|'); if (!k) { const e = s.w.T && s.w.T[id]; return e ? pastRow(s, '', ['t', id, e.n, e.f, e.by, e.y1]) : ''; } const h = pastBy(s, ty, id); return h ? pastRow(s, h[0], h[1]) : ''; }
// 결과 칸 아래에 나중에 붙인다. 그사이 이름 · 칩이 바뀌었으면 (PAST.n) 버린다
async function pastFill() {
  const s = S, el = document.getElementById('sr-past'), my = ++PAST.n, q = String(UI.srQ || '').trim(), cat = UI.srCat || 'a';
  if (!el || !s || !wOn(s) || q.length < PAST.min) return;
  if (pastSync(s).length && DB) { el.innerHTML = `<p class="hint">지난 기록을 찾는 중</p>`; await pastLoad(s); if (my !== PAST.n || S !== s) return; }
  const e2 = document.getElementById('sr-past'); if (e2) { e2.innerHTML = pastListHTML(s, q, cat); if (typeof deIc === 'function') deIc(e2); }
}
function pastListHTML(s, q, cat) {
  const L = pastFind(s, q, cat); if (!L.length) return srResNo(s, cat, q); // 지금 기록에도 없으면 여기서 말한다
  return srSec('지난 기록', L.length > PAST.max ? `${PAST.max}+` : L.length) + `<div class="pbn-list">${L.slice(0, PAST.max).map(([k, c]) => pastRow(s, k, c)).join('')}</div>` + (L.length > PAST.max ? `<p class="hint">더 있어요. 이름을 더 써 주세요.</p>` : '');
}
// ── 카드 ──
// 끝난 활동의 이름 · 분야 (사람의 지난 일이 가리키는 번호): 그 사람의 묶음 → 본 저장 → 다른 묶음의 색인
function pastT(s, b) { return id => { const e = b && b.T && b.T[id] || s.w.T && s.w.T[id]; if (e) return e; const h = pastBy(s, 't', id) || pastBy(s, 'o', id); return h ? { n: h[1][2], f: h[1][3], ag: h[1][6], al: [h[1][7], +h[1][8] || 0], k: h[0] } : null; }; }
function pastPHTML(s, r, k, b) {
  const dy = pastDy(s, r.id, r.by, k, r.st === 2 && r.dy), T = pastT(s, b), H = [].concat(r.h || [], r.th || [], r.vh || [], r.ych || []), R = [];
  const past = srPastLines(s, r, T), a = Math.min(...H.map(e => e[0])), z = Math.max(...H.map(e => e[1] || e[0]));
  if (H.length) R.push(['활동 기간', a === z ? `${a}년` : `${a}~${z}년`]);
  const lw = srPastLines(s, r, T, 1)[0]; if (lw) R.push(['마지막 일', lw.replace(/^\d+~\d*년 /, '')]); else { const j = pastJob(r, b && b.T); if (j) R.push(['마지막 일', j]); }
  //   마지막 소속 (가장 늦게 끝난 일의 회사) · 대표작 (가장 많이 팔린 앨범)
  const HT = (r.h || []).map(e => [e[1] || 0, T(e[2])]).filter(e => e[1]), ag = HT.map(e => [e[0], e[1].ag]).concat((r.th || []).map(e => [e[1] || 0, e[2]]), (r.vh || []).map(e => [e[1] || 0, e[6] || (AG[e[2]] || {}).n])).filter(e => e[1]).sort((p, q) => q[0] - p[0])[0];
  if (ag) { const q = ['마지막 소속', ag[1]]; if (srCoLk(s, wcoKeyOf(ag[1]))) q.btn = srCoLk(s, wcoKeyOf(ag[1])); R.push(q); }
  const al = HT.map(e => e[1].al || pastAlb(e[1])).filter(a => a[0]).sort((p, q) => q[1] - p[1])[0]; if (al) R.push(['대표작', `「${al[0]}」${al[1] ? ` · ${al[1].toLocaleString()}장` : ''}`]);
  const tm = [...new Map((r.h || []).map(e => [e[2], T(e[2])]).filter(e => e[1] && NPC_F[e[1].f] && NPC_F[e[1].f].team)).entries()].map(([id, e]) => { const h = pastBy(s, 't', id), nm = `${NPC_F[e.f].n} 「${e.n}」`; return s.w.T && s.w.T[id] ? srLk('srx', `t||${id}`, nm) : h ? srLk('srx', `t|${h[0]}|${id}`, nm) : U.esc(nm); });
  if (tm.length) { const q = ['지난 팀', '']; q.btn = tm.join(' · '); R.push(q); }
  const sub = dy ? `세상을 떠남 (${dy}년 · 향년 ${dy - r.by}세)` : [`${calY(s) - r.by}세`, { 1: '은퇴', 3: '꿈을 접음', 4: '업계를 떠남' }[r.st]].filter(Boolean).join(' · ');
  return `<div class="pinfo">` + srHead(srFace(s, r.id, r.g), r.n, r.g, sub, '') + srTwo(infoTable(R.concat(srPRows(s, r.id, r))) + srAwSecs(r), past.length ? srSec('지난 일', past.length) + `<ul class="sr-ul">${past.map(t => `<li>${U.esc(t)}</li>`).join('')}</ul>` : '') + `</div>`;
}
const PAST_WHY = { out: '해체', die: '멤버가 세상을 떠남', co: '플레이어 회사로', lb: '플레이어 회사로' };
function pastTHTML(s, e, id, k) {
  const F = NPC_F[e.f], R = [['결성', `${e.by}년`], ['끝', `${e.y1}년${PAST_WHY[e.why] ? ` (${PAST_WHY[e.why]})` : ''}`], ['소속', e.ag ? '' : '소속 없음']];
  if (e.ag) R[2].btn = srCoLk(s, wcoKeyOf(e.ag)) || U.esc(e.ag);
  if (e.fans) R.push(['팬', fmtFans(e.fans)]);
  const M = (e.pi || []).map(pid => { if (srHas(s, pid)) return srPRow(s, pid); const h = pastBy(s, 'p', pid); return h ? pastRow(s, h[0], h[1]) : ''; }).filter(Boolean), g = (e.pi || [])[0], L = g && (srRec(s, g) || {}).r, h0 = g && !L && pastBy(s, 'p', g);
  return `<div class="pinfo">` + srHead(srFace(s, g || id, L ? L.g : h0 ? h0[1][3] : '남'), e.n, '', `${F.n} · ${e.by}~${e.y1}년`, '')
    + srTwo(infoTable(R) + (M.length ? srSec('멤버', M.length) + `<div class="pbn-list">${M.join('')}</div>` : ''), (e.disc || []).length ? waTabHTML(s, Object.assign({ id }, e)) : '') + `</div>`;
}
// 'p|묶음|번호' · 't|묶음|번호' → 카드 글 (묶음을 들고 있으면 바로, 아니면 null)
function pastCardNow(s, x) {
  const [ty, k, id] = x.split('|'), b = k ? s.w.aq && s.w.aq[k] || (PAST.B.find(e => e[0] === k) || [])[1] : null;
  if (!k) return s.w.T && s.w.T[id] ? pastTHTML(s, s.w.T[id], id, '') : `<p class="empty">기록이 없어요.</p>`;
  if (!b) return null; const e = (ty === 'p' ? b.P : b.T)[id];
  return !e ? `<p class="empty">기록이 없어요.</p>` : ty === 'p' ? pastPHTML(s, e, k, b) : pastTHTML(s, e, id, k);
}
async function pastCard() {
  const el = document.getElementById('sr-x'), s = S; if (!el || !s) return; const x = el.dataset.x, my = ++PAST.n;
  await pastLoad(s); await pastBd(s, x.split('|')[1]); if (my !== PAST.n || S !== s) return;
  const e2 = document.getElementById('sr-x'); if (e2 && e2.dataset.x === x) { e2.innerHTML = pastCardNow(s, x) || `<p class="empty">기록이 없어요.</p>`; if (typeof deIc === 'function') deIc(e2); }
}
function pastCardHTML(s, x) {
  const miss = pastSync(s).length && DB, h = miss ? null : pastCardNow(s, x); if (h != null) return h;
  setTimeout(pastCard, 0); return `<div id="sr-x" data-x="${U.esc(x)}"><p class="hint">지난 기록을 찾는 중</p></div>`;
}
