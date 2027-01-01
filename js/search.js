'use strict';
// ───── v306: 검색 창 (14-3 — 사람 · 학교 · 회사) ─────
// 사용자 (2026-12-07 기획서 14-3 표): "학교 24곳이 생기고 NPC 학생들이 다녀요. 간단한 검색 창으로 사람 · 학교 · 회사를 볼 수 있어요."
//   검색은 14-10에서 완성한다 (기획서 17장 — 능력치는 내 스카우트 실력만큼, 은퇴한 인물 · 망한 회사의 지난 기록은 보관함에서). 여기는 '간단한 검색'
//   업계 인물 명단 · 순위표는 화면에 두지 않는다 (npc.js 맨 위 — 12-2): 사람은 이름을 써야 나온다. 학교 · 회사는 종류마다 이름을 줄 세운다
//   사람 — 나이 · 지금 하는 일 · 소속 · 학교 기록 · 특기 (v449: 플레이어의 눈으로 본 현재 범위 · 잠재력 별) · 대회 상 · 지난 일 · 관심 인물. 내가 만난 사람(진짜 사람)이면 '자세히'로 정보 창 (pinfoOpen)
//   학교 — 기획서 5-5 (명성 · 등급 · 특색 · 선생님 · 시설 · 반 크기 · 제휴 회사 · 학비 · 장학금 · 학과마다 정원과 지난 입시 · 학년마다 반 · 재학생 · 졸업생) + 15장 기록 (대회 상 · 연습생이 된 재학생 · 교내 공연 · 졸업 · 데뷔)
//   회사 — 분야 · 크기 · 시장 · 특징 · 연습생 · 트레이너 · 소속 업계 인물 · 제휴 학교 (계약은 보이지 않는다 — v347: 돈이 붙는 회사는 '재정' 탭에 정확한 금액)
//     v345: 평판 · 운영 성향 · 세운 해 · 대표 (학원 원장 — v347부터 댄스팀은 회사가 아니다) · 직원 (헤드헌터 · 마케터) · 최근 평판이 오른 일 (worldco.js) — 학원 · 인강 회사도 목록에
// v360: UI.srCat 칩 ('a' 전체 · 'c' 회사 · 's' 학교 · 'n' 업계 인물 · 't' 팀 · 'p' 사람 — 예전 사람 · 학교 · 회사 탭 대신) · UI.srQ 찾을 이름 · UI.srRec 최근에 본 카드 · UI.srSt 펼친 카드 차례 [{ k: 'p' 사람 · 'n' 업계 인물(팀) · 's' 학교 · 'c' 회사, id }] ('← 뒤로'는 하나 앞 카드로)
//   찾기 글을 쓰는 동안은 결과 칸(#sr-res)만 다시 그린다 — 입력칸까지 다시 그리면 한글 조합이 끊긴다
// SR: max 사람 찾기 결과 (넘으면 '이름을 더 써 주세요') · rec 학교 · 회사 카드의 최근 기록 줄 수 · st 카드 차례 길이
const SR = { max: 50, rec: 8, st: 20, top: 6, recN: 8 }; // v360: top 전체 칩에서 갈래마다 보이는 줄 · recN 최근에 본 카드
const SR_PZ = ['대상', '금상', '은상', '동상', '장려상'];
const SR_AU = ['교내 오디션', '대회 캐스팅', '공연 캐스팅', '시험 캐스팅', '기획사 오디션', '기획사 연락'];
const SR_SH = ['1학기 공연', '2학기 공연', '졸업 공연'];
const SR_TIER = ['', '하위', '중위', '상위'];
const SR_SIZE = ['', '소형', '중형', '대형'];
const SR_FC = ['', '기본 시설', '고급 시설', '최고급 시설'];
const SR_MKT = { kr: '한국', jp: '일본', us: '미국' };
// 진로 (v305 hs[9] — SCH_CRC)
const SR_CR = { tr: '기획사 연습생 (데뷔 준비)', asp: '가수 지망 (오디션)', ind: '이미 업계에서 일함', uni: '대학', work: '일반 취업', actor: '배우', model: '모델', dancer: '댄서', composer: '작곡가', player: '연주가', variety: '예능인', director: '연출', editor: '편집', voice: '성우', webtoon: '웹툰 작가', animator: '애니메이터', illust: '일러스트레이터', marketer: '마케터', sign: '섭외 매니저', biz: '사업', translator: '번역가' };
// 지망생 풀의 꿈 (TP_OD에 없는 셋)
const SR_DR = { idol: '가수 지망생', band: '밴드 지망생', vt: '버츄얼 아이돌 지망생' };

function srNm(x) { return x ? String(x.name || x.n || '') : ''; }
function srSkN(k) { return SKILLS[k] ? SKILLS[k].n : SKILLS[teachSk(k)] ? SKILLS[teachSk(k)].n : k; }
function srPop(p) { return p >= 85 ? '최정상' : p >= 65 ? '큰 인기' : p >= 45 ? '인기 있음' : p >= 25 ? '알려지는 중' : '아직 무명'; }
// 회사 열쇠 (학교 pa와 같은 꼴 — 'ag:기획사 id' · 'prod:차례' · 'ani:차례' · v345 'tu:차례' 학원 · 인강 회사) → { n, tier, con, kind, a (기획사면) }
//   v348: 방송사 · OTT · 배급사 · 애니 · 영화 채널 ('dist:' — 웹 플랫폼은 없다)
const SR_DIST_N = { tv: '방송사', ani_tv: '애니 채널', mov_tv: '영화 채널', ott: 'OTT 플랫폼', film: '배급사' };
//   v360: 운영 중인 내가 세운 회사 ('me:번호' — school.js coMeId. 지금 게임 S에서 찾는다 — .map(srCo)가 두 번째 값으로 차례를 넘겨서)
function srCo(k) {
  if (/^me:\d+$/.test(String(k || ''))) return (typeof S !== 'undefined' && S ? srMeCos(S) : []).find(c => c.k === k) || null;
  const m = String(k || '').match(/^(ag|prod|ani|tu|dist):(.+)$/);
  if (!m) return null;
  if (m[1] === 'ag') { const a = AG[m[2]]; return a && !a.off ? { k, n: a.n, tier: a.tier, con: a.con, kind: a.kind, mkt: a.mkt, a } : null; }
  if (m[1] === 'dist') { const D = DIST[m[2]]; return D && SR_DIST_N[D.ch] ? { k, n: D.n, tier: D.tier, con: D.con, kind: 'dist', ch: D.ch, g: D.g } : null; }
  const o = coByKey(m[1] + '.' + m[2]);
  return o && !o.o.off ? { k, n: o.n, tier: o.tier, con: o.con, kind: o.kind } : null; // v354: 빈 자리는 없다 (문 닫은 회사는 'ch:번호' — srChHTML)
}
// v360: 운영 중인 내가 세운 회사 (본사 · 자회사 — 맡은 세계 회사는 세계 목록에 이미 있다). 세계 회사들과 섞고 꼬리표만 (사용자 v360 답 3 "1")
function srMeCos(s) {
  if (!s || !s.tracks || typeof coOn !== 'function' || !coOn(s)) return [];
  const t = coT(s);
  if (!t || t.st !== 'active' || t.hire) return [];
  const m = coMainF(t);
  return coFields(t).map(f => ({ k: 'me:' + coMeId(s, t, f), n: coFName(t, f), tier: coTier(t, f), kind: CO_WKD[f], kn: CO_FIELDS[f].n, mkt: 'kr', me: { t, f }, tag: f === m ? '내 회사' : '자회사' }));
}
// 가벼운 기록 (세계의 사람 → 지망생 풀). 진짜 사람(s.people)은 따로 본다
function srRec(s, id) {
  if (wOn(s) && s.w.P[id]) return { r: s.w.P[id], pool: false };
  if (tpOn(s)) { const r = s.tp.L.find(x => x.id === id); if (r) return { r, pool: true }; }
  return null;
}
// 이름으로 찾기: 진짜 사람 → 세계의 사람 → 지망생 풀 차례로 번호가 겹치지 않게. 업계 인물(팀 · 한 사람)은 따로
function srFind(s, q) {
  const P = [], N = [], seen = new Set(), ok = x => srNm(x).includes(q);
  for (const id in s.people || {}) { seen.add(id); if (ok(s.people[id])) P.push(id); }
  if (wOn(s)) for (const id in s.w.P) { if (seen.has(id)) continue; seen.add(id); if (ok(s.w.P[id])) P.push(id); }
  if (tpOn(s)) for (const r of s.tp.L) { if (seen.has(r.id)) continue; seen.add(r.id); if (ok(r)) P.push(r.id); }
  if (npcOn(s)) for (const n of s.npc.L) if (ok(n)) N.push(n.id);
  return { P, N };
}
// 지금 하는 일 (한 줄)
function srNow(s, x, L) { // v461: 군 복무 중이면 맨 앞에
  const id = x ? x.id : L && L.r.id, m = id && (!x || x.alive !== false) ? milTxt(s, id, L && L.r) : ''; if (!m) return srNow0(s, x, L); const w = srNow0(s, x && x.mj != null ? Object.assign(Object.create(x), { job: x.mj }) : x, L); return w && !/^(학생|대학생)?$/.test(w) ? `${m} · ${w}` : m;
}
function srNow0(s, x, L) {
  if (x && x.id === s.me && x.alive !== false) return CAREER_IDS.filter(j => trackOn(s, j)).map(j => jobName(j)).join(' · '); // v383: 플레이어 (회사 카드의 A&R 팀에서 누르면 — 사람 기록의 직업은 태어날 때 그대로다)
  if (x) { const w = x.alive !== false && wOn(s) && schOn(s) ? s.w.P[x.id] : null; return x.alive === false ? '세상을 떠남' : w && w.sct && s.w.S[w.sct] && tcLive(s, s.w.S[w.sct], w.id) ? tcNow(s, w) : [x.job, w && w.lc ? tcLcTxt(w) : ''].filter(Boolean).join(' · '); } // v439: 학교에서 일하는 아는 사람 · 교직 과정
  const r = L.r, o = [];
  if (r.st === 2) return '세상을 떠남' + (r.dy ? ` (${r.dy}년)` : '');
  if (!L.pool && r.sct && schOn(s) && s.w.S[r.sct]) o.push(tcNow(s, r)); // v409: 교장 · 교감 · 학과장 · 담임
  if (!L.pool && r.ag && r.tk && AG[r.ag]) o.push(`${AG[r.ag].n} ${srSkN(r.tk)} 트레이너${wcoOn(s) && ['trl', 'tr2', 'tr3'].some(x => (s.w.C['ag:' + r.ag] || {})[x] === r.id) ? ' 팀장' : ''}`);
  if (!L.pool && r.ij != null) o.push(`학원 ${srSkN(r.ik)} 강사`);
  if (!L.pool && r.sj && typeof MS_J !== 'undefined' && MS_J[r.sj]) o.push(MS_J[r.sj].nw ? MS_J[r.sj].n : `${MS_J[r.sj].n} (참여${MS_J[r.sj].u} ${r.sc || 0}${r.sh ? ` · 히트 ${r.sh}` : ''})`);
  //   v324: 맡은 자리 (매니저 · 기획사 대표 · 회장)
  if (!L.pool && r.ps) o.push(cuIsM(r) && wcoOn(s) && ['trl', 'tr2', 'tr3'].some(x => (s.w.C[r.ps[4]] || {})[x] === r.id) ? r.ps[1].replace(/매니저$/, '팀장') : r.ps[1]);
  if (!L.pool && r.tm && npcOn(s)) { const n = s.npc.L.find(z => z.id === r.tm); if (n) o.push(`${NPC_F[n.f].n} 「${n.n}」`); }
  //   v323: 버츄얼 소속사 기수 명단 (npc.js vrAdd)
  if (!L.pool && r.va && AG[r.va]) o.push(`${AG[r.va].n} ${r.vg}기 버츄얼 아이돌 「${r.vn}」`);
  //   v340: 채널을 하는 개인 크리에이터 (npc.js wCrAdd)
  if (!L.pool && r.yc && typeof mktBYcLine === 'function') o.push(mktBYcLine(r));
  if (L.pool && r.ag && AG[r.ag]) o.push(`${AG[r.ag].n} 연습생`);
  const g = r.hs && r.hs[9] == null ? schGr(s, r) : 0;
  if (g >= 1 && g <= 3 && schOn(s) && s.w.S[r.hs[0]]) o.push(`${s.w.S[r.hs[0]].n} ${g}학년`);
  if (L.pool && !r.ag) { const d = SR_DR[r.k] || (TP_OD[r.k] && r.k !== 'etc' ? `${TP_OD[r.k].n} 지망생` : ''); if (d) o.push(d); }
  if (!L.pool && r.lc) o.push(tcLcTxt(r)); // v410: 교직 과정 · 교육대학원 · 임용 준비 (teacher.js)
  if (r.st === 1) o.push('은퇴');
  if (r.st === 3 && !r.lc) o.push('꿈을 접음');
  if (r.st === 4) o.push('업계를 떠남'); // v399
  return o.join(' · ');
}
function srAge(s, x, r) { return x ? pAge(s, x) : (r.st === 2 && r.dy ? r.dy : calY(s)) - r.by; }
// 사람 한 줄 (누르면 카드)
function srPRow(s, id, sub) {
  const x = s.people && s.people[id], L = x ? null : srRec(s, id), r = L && L.r;
  if (!x && !r) return '';
  const nm = srNm(x || r), g = (x || r).g, t = sub != null ? sub : [`${srAge(s, x, r)}세`, srNow(s, x, L)].filter(Boolean).join(' · ');
  return `<button type="button" class="pbn" data-srp="${U.esc(id)}">${pAvHTML({ name: nm, g })}<span class="pbn-b"><b>${U.esc(nm)}</b>${t ? `<span class="pbn-s">${U.esc(t)}</span>` : ''}</span><span class="pbn-go">보기 ›</span></button>`;
}
function srNRow(n) {
  const F = NPC_F[n.f];
  return `<button type="button" class="pbn" data-srn="${U.esc(n.id)}"><span class="pav sr-ic">${F.ic}</span><span class="pbn-b"><b>${U.esc(n.n)}</b><span class="pbn-s">${U.esc(`${F.n} · ${n.ag || '소속 없음'}`)}</span></span><span class="pbn-go">보기 ›</span></button>`;
}
function srSRow(sc, sub) { return `<button type="button" class="pbn" data-srs="${sc.id}"><span class="pav sr-ic">🏫</span><span class="pbn-b"><b>${U.esc(sc.n)}</b><span class="pbn-s">${U.esc(sub != null ? sub : `${SR_TIER[schTier(sc)]} · 명성 ${Math.round(sc.fm)} · ${srRg(sc.rg)}`)}</span></span><span class="pbn-go">보기 ›</span></button>`; }
// v345: 회사 목록의 한 줄 아래 글에 평판 말 (worldco.js)
//   내가 맡은 회사는 내 회사의 평판 (카드와 같게 — Codex 검수)
function srCSub(s, c) {
  //   v360: 내가 세운 회사는 분야 이름 · 꼬리표 (내 회사 · 자회사) · 지금 평판
  if (c.me) { const F = c.me.t.f[c.me.f]; return [SR_SIZE[c.tier], c.kn, c.tag, F ? `평판 ${wcoRepW(F.rep || 0)}` : ''].filter(Boolean).join(' · '); }
  const w = typeof wcoOn === 'function' && wcoOn(s) && s.w.C[c.k], t = w && wcoMineT(s, c.k), F = t && t.f && t.f[t.main], r = F && F.rep != null ? F.rep : w && w.r;
  return [SR_SIZE[c.tier], c.con, c.mkt && c.mkt !== 'kr' ? SR_MKT[c.mkt] : '', t ? '내가 맡은 회사' : '', w ? `평판 ${wcoRepW(r)}` : ''].filter(Boolean).join(' · ');
}
function srCRow(c, sub) { return `<button type="button" class="pbn" data-src="${U.esc(c.k)}"><span class="pav sr-ic">🏢</span><span class="pbn-b"><b>${U.esc(c.n)}</b><span class="pbn-s">${U.esc(sub != null ? sub : [SR_SIZE[c.tier], c.con, c.mkt && c.mkt !== 'kr' ? SR_MKT[c.mkt] : ''].filter(Boolean).join(' · '))}</span></span><span class="pbn-go">보기 ›</span></button>`; }
function srRg(id) { const g = REGIONS.find(x => x.id === id); return g ? g.n : ''; }
function srHas(s, id) { return !!((s.people && s.people[id]) || srRec(s, id)); }
// 학교 카드의 최근 기록 SR.rec줄, 새것부터 — 보관함에 간 사람(줄을 그릴 수 없다)은 건너뛰고 채운다 (켄고 검수: 먼저 자르면 절반쯤만 보였다)
function srLast(s, L, f) { const o = []; for (let i = (L || []).length - 1; i >= 0 && o.length < SR.rec; i--) if (srHas(s, f(L[i]))) o.push(L[i]); return o; }
function srSec(t, n) { return `<div class="sec-h">${U.esc(t)}${n != null ? ` <span class="n">${n}</span>` : ''}</div>`; }

// ── v360: FM식 검색 (사용자 v360 답 7: "지금 있는 검색 시스템은 엄밀히 따지면 검색이 아닌 거 같은데? fm에서 구단/선수명 검색하듯이 바꿔줘") ──
//   이름 한 칸으로 회사 (문 닫은 회사까지) · 학교 · 업계 인물 · 팀 · 사람을 한꺼번에 찾는다. 칩 (전체 · 회사 · 학교 · 업계 인물 · 팀 · 사람 — 찾은 수)으로 갈래를 좁힌다
//   전체 칩: 갈래마다 SR.top줄 + 'N개 더 보기' (그 갈래 칩으로) · 갈래 칩: SR.max줄까지 (넘으면 이름을 더 써 달라고)
//   이름 칸이 비면: 전체는 최근에 본 카드 (UI.srRec — 저장하지 않는다), 회사 · 학교는 예전처럼 전체 목록 (훑어보기)
//   한 사람으로 활동하는 업계 인물 (팀이 아닌)은 '사람'에 또 나오지 않게 업계 인물 줄 하나로 (그 카드에 사람이 있다)
//   입력하는 동안은 결과 칸 (#sr-res — 칩 포함)만 다시 그린다 (입력칸까지 다시 그리면 한글 조합이 끊긴다)
function srAll(s, q0) {
  const q = String(q0 || '').trim();
  if (!q) return null;
  const has = x => String(x || '').includes(q), C = [];
  for (const [, L] of srCoSecs(s)) for (const c of L) if (has(c.n)) C.push(c);
  const Ch = typeof wcoOn === 'function' && wcoOn(s) ? (s.w.Ch || []).slice().reverse().filter(e => has(e.n)) : [];
  const SC = schOn(s) ? Object.values(s.w.S).filter(sc => has(sc.n)).sort((a, b) => b.fm - a.fm).concat(Object.values(s.w.SX || {}).filter(x => has(x.n)).sort((a, b) => b.cl - a.cl)) : []; // v437: 문 닫은 학교는 뒤에
  const { P, N } = srFind(s, q), solo = new Set();
  for (const id of N) { const n = s.npc.L.find(z => z.id === id); if (n && NPC_F[n.f] && !NPC_F[n.f].team) for (const pid of n.pi || []) solo.add(pid); }
  const tm = id => { const n = s.npc.L.find(z => z.id === id); return !!(n && NPC_F[n.f] && NPC_F[n.f].team); };
  return { q, c: C.map(c => srCRow(c, srCSub(s, c))).concat(Ch.map(srChRow)), s: SC, n: N.filter(id => !tm(id)), t: N.filter(tm), p: P.filter(id => !solo.has(id)), v: auShows(s).filter(x => has(x.nm)), h: vnAll(s).filter(id => has(vnN(id))) };
}
// 최근에 본 카드 한 줄
function srRecRow(s, x) {
  if (x.k === 'p') return srHas(s, x.id) ? srPRow(s, x.id) : '';
  if (x.k === 'n') { const n = npcOn(s) ? s.npc.L.find(z => z.id === x.id) : null; return n ? srNRow(n) : ''; }
  if (x.k === 's') { const sc = schOn(s) ? schRec(s, x.id) : null; return !sc ? '' : sc.cl ? snXRow(sc) : srSRow(sc); }
  if (x.k === 'v') { const v = auShows(s).find(z => z.y === +x.id); return v ? auShRow(s, v) : ''; }
  if (x.k === 'x') return pastRecRow(s, x.id); // v450
  if (x.k === 'h' && String(x.id).startsWith('fest:')) { const f = festBy(x.id.slice(5)); return f ? festRowHTML(s, f) : ''; } // v514 (fest.js)
  if (x.k === 'h' && String(x.id).startsWith('ct:')) { const c = plCtBy(x.id.slice(3)); return c ? plCtRowHTML(s, c) : ''; } // v522 (playerev.js)
  if (x.k === 'h') return s.w && s.w.vn && s.w.vn[x.id] ? vnRow(s, x.id) : ''; // v424 (venue.js)
  if (/^ch:\d+$/.test(x.id)) { const e = (s.w && s.w.Ch || []).find(z => z.i === +x.id.slice(3)); return e ? srChRow(e) : ''; }
  const c = srCo(x.id);
  return c ? srCRow(c, srCSub(s, c)) : '';
}
// 지난 기록까지 찾는 때 (두 글자부터 · 전체 · 팀 · 사람 칩)
function srPastOn(s) { return wOn(s) && String(UI.srQ || '').trim().length >= PAST.min && ['a', 'p', 't'].includes(UI.srCat || 'a'); }
// 지금 기록에도 지난 기록에도 없을 때의 글 (past.js pastListHTML)
function srResNo(s, cat, q) { const R = srAll(s, q), n = !R ? 1 : cat === 'a' ? R.c.length + R.s.length + R.n.length + R.t.length + R.p.length + R.v.length + R.h.length : R[cat].length; return n ? '' : `<p class="empty">'${U.esc(q)}'${jo(q, '이가')} 들어간 ${cat === 'a' ? '' : cat === 't' ? '팀 ' : '사람 '}이름이 없어요.</p>`; }
function srResHTML(s) { return srResTop(s) + (srPastOn(s) ? `<div id="sr-past"></div>` : ''); } // v450: 지난 기록은 나중에 붙는다 (past.js pastFill)
function srResTop(s) {
  const cat = UI.srCat || 'a', R = srAll(s, UI.srQ);
  const cnt = R ? { c: R.c.length, s: R.s.length, n: R.n.length, t: R.t.length, p: R.p.length, v: R.v.length, h: R.h.length } : null, tot = cnt ? cnt.c + cnt.s + cnt.n + cnt.t + cnt.p + cnt.v + cnt.h : 0;
  let h = `<div class="ap-row pf-tabs sr-chips">${[['a', '전체'], ['c', '회사'], ['s', '학교'], ['n', '업계 인물'], ['t', '팀'], ['p', '사람'], ['h', '공연장'], ['v', '방송']].map(([x, n]) => { const v = !cnt ? null : x === 'a' ? tot : cnt[x]; return `<button type="button" class="ap-tab${cat === x ? ' on' : ''}" data-srcat="${x}">${n}${v != null ? ` ${v}` : ''}</button>`; }).join('')}</div>`;
  if (!R) {
    if (cat === 'c') return h + srCosHTML(s);
    if (cat === 's') return h + srSchoolsHTML(s);
    if (cat === 'h') return h + vnListHTML(s); // v424
    if (cat === 'v') { const V = auShows(s); return h + (V.length ? `<div class="pbn-list">${V.slice(0, SR.max).map(x => auShRow(s, x)).join('')}</div>` : `<p class="empty">아직 방송한 오디션 프로그램이 없어요.</p>`); } // v404 (audition.js)
    if (cat === 'n') return h + srKnHTML(s); // v449
    if (cat === 'p') { const F = srFlL(s).filter(id => srHas(s, id)), Q = scSecs(s); /* v451 */ return h + Q + (F.length ? srSec('관심 인물', F.length) + `<div class="pbn-list">${F.map(id => srPRow(s, id)).join('')}</div>` : Q ? '' : `<p class="hint">이름을 써 주세요.</p>`); }
    const L = cat === 'a' ? (UI.srRec || []).map(x => srRecRow(s, x)).filter(Boolean) : [];
    return h + (L.length ? srSec('최근에 본 것', L.length) + `<div class="pbn-list">${L.join('')}</div>` : `<p class="hint">이름을 써 주세요.</p>`);
  }
  if (!tot) return srPastOn(s) ? h : h + `<p class="empty">'${U.esc(R.q)}'${jo(R.q, '이가')} 들어간 이름이 없어요.</p>`;
  const G = [['c', '회사', R.c, x => x], ['s', '학교', R.s, sc => sc.cl ? snXRow(sc) : srSRow(sc)], ['n', '업계 인물', R.n, id => srNRow(s.npc.L.find(z => z.id === id))], ['t', '팀', R.t, id => srNRow(s.npc.L.find(z => z.id === id))], ['p', '사람', R.p, id => srPRow(s, id)], ['h', '공연장', R.h, id => vnRow(s, id)], ['v', '방송', R.v, x => auShRow(s, x)]];
  for (const [x, n, L, row] of G) {
    if (cat !== 'a' && cat !== x) continue;
    if (!L.length) { if (cat === x && !srPastOn(s)) h += `<p class="empty">'${U.esc(R.q)}'${jo(R.q, '이가')} 들어간 ${n} 이름이 없어요.</p>`; continue; }
    const lim = cat === 'a' ? SR.top : SR.max, u = x === 'p' ? '명' : '개';
    h += srSec(n, L.length) + `<div class="pbn-list">${L.slice(0, lim).map(row).join('')}</div>`;
    if (L.length > lim) h += cat === 'a' ? `<button type="button" class="btn sm ghost sr-more" data-srcat="${x}">${L.length - lim}${u} 더 보기</button>` : `<p class="hint">${L.length - lim}${u}${jo(u, '이가')} 더 있어요. 이름을 더 써 주세요.</p>`;
  }
  return h;
}

// ── 사람 카드 ──
// 학교 줄: 진로(hs[9])가 있으면 졸업한 사람 (2월 졸업 뒤 3월 전에도 — 켄고 검수)
function srHsLine(s, h) {
  const sc = schOn(s) ? schRec(s, h[0]) : null, d = SCH_D[h[1]], g = schYr(s) - h[2] + 1, o = [`${sc ? sc.n : '학교'} ${d ? d.d.n : ''}`.trim(), `${h[2]}년 입학`];
  const done = h[9] != null || g > 3;
  if (g <= 0) o.push('입학을 기다림');
  else if (!done) o.push(`${g}학년${h[4] ? ` ${h[4]}반` : ''}`);
  else o.push(`${h[2] + 3}년 졸업`);
  if (h[3]) o.push(`장학금 ${h[3] === 2 ? '전액' : '반액'}`);
  if (!done && g >= 1 && h[5] && h[6]) o.push(`학과 석차 ${h[5]} / ${h[6]}`);
  if (h[10] === 1) o.push('졸업 수석');
  const cr = schCrOf(h);
  if (cr && SR_CR[cr]) o.push(`진로 ${SR_CR[cr]}`);
  return o.join(' · ');
}
function srAwLine(c) { const y = Math.floor(c / 100), ct = SCH_CT[Math.floor(c / 10) % 10]; return `${y}년 ${ct ? ct.n : '대회'} ${SR_PZ[c % 10] || ''}`; }
function srPastLines(s, r, T, job) { // T: 끝난 활동을 찾는 함수 (지난 기록 — past.js) · job: 한 일만 (영재 기록은 빼고)
  const o = [];
  for (const e of r.h || []) { const t = s.w.T && s.w.T[e[2]] || T && T(e[2]), n = !t && npcOn(s) ? s.npc.L.find(z => z.id === e[2]) : null, f = t || n; if (f) o.push([e[0], `${e[0]}~${e[1] || ''}년 ${NPC_F[f.f] ? NPC_F[f.f].n : ''} 「${f.n}」`]); }
  //   v316: 음악 쪽 스태프 ([시작, 끝, '', 특기, 하는 일 이름])
  for (const e of r.th || []) o.push([e[0], e[2] === '학원 강사' ? `${e[0]}~${e[1]}년 학원 ${srSkN(e[3])} 강사` : e[2] === '' && e[4] ? `${e[0]}~${e[1]}년 ${e[4]}` : e[5] ? `${e[0]}~${e[1]}년 ${e[2]} ${TC_N[e[5]]}` : `${e[0]}~${e[1]}년 ${e[2]} ${e[4] ? `${tcSM(e[3], r)} 선생님` : `${srSkN(e[3])} 트레이너`}`]); // v415: 학교는 교과(전공)
  //   v323: 버츄얼 아이돌 ([데뷔한 해, 끝난 해, 소속사, 기수, 활동 이름])
  //   v340: 끝날 때의 구독자 (여섯째 칸) · 개인 크리에이터로 일한 기록 (r.ych [시작, 끝, 1 버튜버 · 0 스트리머, 채널, 구독자])
  const sbT = n => n != null ? ` (구독자 ${fmtFans(n)})` : '';
  for (const e of r.vh || []) o.push([e[0], `${e[0]}~${e[1]}년 ${e[6] || (AG[e[2]] && !AG[e[2]].off ? AG[e[2]].n : '')} ${e[3]}기 버츄얼 아이돌 「${e[4]}」${sbT(e[5])}`]);
  for (const e of r.ych || []) o.push([e[0], `${e[0]}~${e[1]}년 ${e[2] === 1 ? '개인세 버튜버' : '스트리머'} 「${e[3]}」${sbT(e[4])}`]);
  for (const pd of job ? [] : [pdgLine(r.prd), pdgPlLine(s, r.prd)]) if (pd) o.push(pd); // v454 · v456 (prodigy.js)
  if (!job) o.push(...kidPast(s.people && s.people[r.id])); // v463 (kid.js)
  return o.sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
// ── v449: 플레이어의 눈 · 관심 인물 ──
//   눈: 특기마다 현재 (범위)와 잠재력 별 — 플레이어 본인의 눈으로만 (스카우트 — work.js lvRange · potSpec). 가까운 사람 · 플레이어 회사 사람은 정보 창과 같게 (ui.js piSkView). 지원자 창과 같은 눈은 조사해야 (v451)
//   차례도 보이는 값으로만 정한다 (실제 레벨 순서를 알려 주지 않게): 그 사람의 일에 맞는 특기 먼저, 그 안에서 보이는 범위의 가운데가 높은 순
//   관심 인물: 업계 활동은 n.fol (npc.js npcFollow), 그 밖의 사람은 s.w.fl [번호]. 합쳐서 SR_EY.fl까지 (라이벌 · 가까운 동료 · 데뷔 동기는 저절로 켜지고 치지 않는다). 데뷔하면 n.fol로 옮긴다 (srFlMonth)
const SR_EY = { n: 6, fl: 30 };
// 일마다 먼저 보이는 특기: 업계 활동 · 지망생의 꿈 (스태프 · 선생님 · 트레이너는 기록에 적힌 특기)
const SR_FK = { idolg: ['vocal', 'rap', 'dance', 'variety'], solo: ['vocal', 'rap', 'dance', 'compose', 'lyric'], band: ['vocal', 'guitar', 'bass', 'drum', 'keyboard', 'compose'], actor: ['acting'], variety: ['variety', 'pers'], vtuber: ['variety', 'pers', 'vocal', 'game'], model: ['acting'], voice: ['acting'], webtoon: ['art', 'script'], webnovel: ['script'] };
const SR_DK = { idol: ['vocal', 'rap', 'dance'], band: ['vocal', 'guitar', 'bass', 'drum', 'keyboard'], vt: ['variety', 'vocal'], act: ['acting', 'variety'], mdl: ['acting'], dnc: ['dance'], cmp: ['compose', 'lyric', 'piano'], brd: ['variety', 'direct', 'edit'], drw: ['art', 'script'], bsn: ['biz', 'pers'], lng: ['en', 'jp'] };

// 세계 · 풀의 기록을 사람 꼴로 (번호가 같아서 나중에 진짜 만나도 같은 범위 · 같은 별이 나온다). 만난 사람은 그 사람 그대로, 특기 기록이 없으면 null
function srEye(s, id) { const x = s.people && s.people[id]; if (x) return x; const L = srRec(s, id); return L && L.r.sk ? recP(s, L.r) : scOld(s, id); /* v451 (scout.js) */ }
// 이 사람이 하는 업계 활동 (팀 · 한 사람)
function srActOf(s, id) { return npcOn(s) ? s.npc.L.find(n => (n.pi || []).includes(id)) || null : null; }
function srJobKs(s, id) {
  const L = srRec(s, id), r = L && L.r, n = srActOf(s, id), o = new Set(), add = k => { if (k && SKILLS[k]) o.add(k); };
  if (n) (SR_FK[n.f] || []).forEach(add);
  if (r && !L.pool) {
    if (r.tk) [teachSk(r.tk), 'edu', 'scout'].forEach(add);
    if (r.sck) [teachSk(r.sck), 'edu'].forEach(add);
    if (r.sj && MS_J[r.sj]) [MS_J[r.sj].k, MS_J[r.sj].k2].forEach(add);
    if (r.ps) add(r.ps[2]);
    if (r.va) ['variety', 'pers', 'vocal'].forEach(add);
    if (r.yc) ['variety', 'pers', 'edit'].forEach(add);
    if (r.ik) [r.ik, 'edu'].forEach(add); // 학원 강사가 가르치는 특기
  }
  if (r && L.pool) (SR_DK[r.k] || []).forEach(add);
  return o;
}
// 특기 표 (사람 카드). 세상을 떠난 사람은 없다. 학업은 학생일 때만
function srSkHTML(s, id) {
  const x = srEye(s, id), L = srRec(s, id), r = L && L.r, z = s.people[id];
  if (z ? z.alive === false : !r || r.st === 2) return '';
  if (!x || !x.sk || !Object.keys(x.sk).length) return srSec('특기') + `<p class="hint">정보가 부족하다</p>`;
  const J = srJobKs(s, id), stu = srAge(s, z, r) <= 18 || !!schCur(s, z && z.hs ? z : r, 0) /* 1~2월의 고3 */, mid = v => v.lo + v.hi;
  const K = learnedSkills(x).filter(k => k !== 'study' || stu).map(k => [k, piSkView(s, x, k)]).sort((a, b) => J.has(b[0]) - J.has(a[0]) || mid(b[1]) - mid(a[1])).slice(0, SR_EY.n);
  if (!K.length) return srSec('특기') + `<p class="hint">정보가 부족하다</p>`;
  return srSec('특기') + `<table class="list sr-sk"><tr><th>특기</th><th>현재</th><th>잠재력</th></tr>${K.map(([k, v]) => `<tr><td>${U.esc(SKILLS[k].n)}</td><td>${v.t}</td><td>${!v.pot || x._np ? '-' : v.pot[0] === '?' ? '?' : potBars(v.pot)}</td></tr>`).join('')}</table>`;
}

// 관심 인물
function srFlL(s) { return wOn(s) && s.w.fl || []; }
function srFlN(s) { return srFlL(s).length + npcList(s).filter(n => n.fol && !n.rk).length; }
function srFolBtn(s, k, id) {
  const n = k === 'n' ? npcBy(s, id) : null, on = k === 'n' ? !!(n && n.fol) : srFlL(s).includes(id), full = !on && srFlN(s) >= SR_EY.fl;
  return (full ? `<span class="hint">${SR_EY.fl}명까지</span>` : '') + `<button type="button" class="btn sm sr-fol${on ? ' on' : ''}" aria-pressed="${on}" data-srfol="${k}:${U.esc(id)}"${full ? ' disabled' : ''}>관심 인물</button>`;
}
function srFollow(s, k, id) {
  if (k === 'n') { const n = npcBy(s, id); if (n && (n.fol || srFlN(s) < SR_EY.fl)) npcFollow(n, !n.fol); return; }
  if (!wOn(s)) return;
  const L = s.w.fl = s.w.fl || [], i = L.indexOf(id);
  if (i >= 0) L.splice(i, 1); else if (srFlN(s) < SR_EY.fl) L.push(id);
}
// 달마다 (그달 소식을 고른 뒤 — game.js tick): 데뷔한 사람은 그 활동의 관심으로 옮기고, 세상을 떠난 사람은 뺀다
// 카드 머리의 단추 (검색 창 · 소식 카드): 관심 인물 · 조사
function srAct(d) { if (d.scput) { scClick(S, d.scput); return; } const i = d.srfol.indexOf(':'); srFollow(S, d.srfol.slice(0, i), d.srfol.slice(i + 1)); save(S); }
function srFlMonth(s) {
  if (!wOn(s) || !(s.w.fl || []).length) return;
  s.w.fl = s.w.fl.filter(id => {
    const n = srActOf(s, id); if (n) { npcFollow(n, true); return false; }
    const x = s.people[id], L = x ? null : srRec(s, id); return x ? x.alive !== false : !!L && L.r.st !== 2;
  });
}

// ── 카드 조각 ──
// 얼굴 (게임 속 캐릭터 그림). 팀은 첫 멤버
function srFace(s, id, g) { return `<span class="sr-fc"><span>${nxChar(s, id === s.me ? me(s) : { id, g })}</span></span>`; }
function srNFace(s, n) { const p = (n.pi || [])[0], L = p && srRec(s, p), x = p && s.people[p]; return srFace(s, p || n.id, (x || L && L.r || n).g || '남'); }
function srLk(a, id, t) { return `<button type="button" class="lk" data-${a}="${U.esc(id)}">${U.esc(t)}</button>`; }
// 소속 줄: 회사 · 팀 이름을 누르면 그 카드로
function srCoLk(s, k) { const c = k && srCo(k); return c ? srLk('src', c.k, c.n) : ''; }
// 맡은 자리 (r.ps)의 곳: 학교 이사장은 학교 번호, 기획사 대표는 기획사 번호, 회장은 회사 이름이 적혀 있다
function srPsLk(s, p) { const k = p[3], a = p[4]; return typeof a !== 'string' ? '' : k === 'sch' ? s.w.S && s.w.S[a] ? srLk('srs', a, s.w.S[a].n) : '' : srCoLk(s, k === 'boss' ? 'ag:' + a : k === 'own' ? wcoKeyOf(a) : a.split('#')[0]); }
function srOrgBtn(s, id) {
  const x = s.people && s.people[id], L = srRec(s, id), r = L && L.r, n = srActOf(s, id), o = [];
  if (x && x.co && x.co.role !== 'cand' && typeof coOn === 'function' && coOn(s)) { const f = x.co.f || (x.co.kind ? coFOfKind(x.co.kind) : ''), c = srMeCos(s).find(q => q.me.f === f); o.push(c ? srLk('src', c.k, c.n) : srCoLk(s, schMeKey(s, coT(s), f))); }
  if (r) { if (r.ag) o.push(srCoLk(s, 'ag:' + r.ag)); if (r.va) o.push(srCoLk(s, 'ag:' + r.va)); if (r.ps) o.push(srPsLk(s, r.ps)); if (r.sct && s.w.S && s.w.S[r.sct]) o.push(srLk('srs', r.sct, s.w.S[r.sct].n)); }
  if (n) { if (NPC_F[n.f].team) o.push(srLk('srn', n.id, n.n)); if (n.ag) o.push(srCoLk(s, wcoKeyOf(n.ag)) || U.esc(n.ag)); }
  return [...new Set(o.filter(Boolean))].join(' · ');
}
// 사람 카드의 줄: 구독자 · 광고 · 학교 · 나라 · 경영 성향 · 업무 평가 · 교육 실적
function srPRows(s, id, r0) { // r0: 보관함의 기록 (past.js)
  const x = r0 ? null : s.people && s.people[id], L = r0 ? null : srRec(s, id), r = r0 || L && L.r, z = x || r, R = [];
  //   v340: 소속사 버튜버 · 개인 크리에이터의 구독자와 순위 (market.js mktBSrRow)
  const sb = typeof mktBSrRow === 'function' ? mktBSrRow(s, r) : null;
  if (sb) R.push(sb);
  //   v352: 지금 맡은 광고 (worldco.js wcoJobsMonth — 크리에이터)
  const ad = r && r.ad && typeof wcoAdLine === 'function' ? wcoAdLine(r.ad) : '';
  if (ad) R.push(['광고 모델', ad]);
  if (!r0) R.push(...scRows(s, id)); // v451 (scout.js)
  R.push(...kidRow(kidRec(s, id)), ...unRow(s, x)); // v463 (kid.js) · v464 대학
  const hs = (kidRec(s, id) || z).hs || (r && r.hs);
  if (hs) { const t = srHsLine(s, hs), sc = schOn(s) && schRec(s, hs[0]), q = ['학교', sc && t.startsWith(sc.n) ? '' : t]; if (!q[1]) q.btn = srLk('srs', hs[0], sc.n) + U.esc(t.slice(sc.n.length)); R.push(q); }
  if (r && r.m && r.m !== 'kr') R.push(['나라', SR_MKT[r.m] || r.m]);
  //   v351: 경영 성향 (회사 대표 · 전 대표 · 경영인 — worldco.js wcoTdOf. 대표가 되면 그 회사의 운영 성향)
  if (r && typeof wcoTdOf === 'function' && wOn(s) && (r.td || r.sj === 'x' || (r.ps && r.ps[3] === 'wceo'))) R.push(['경영 성향', WCO_TD[wcoTdOf(s, r)]]);
  { const v = x && x.co && x.co.role === 'staff' ? rvCTx(s, x).slice(9) : rvWTx(s, r); if (v) R.push(['업무 평가', v]); } // v400 (review.js)
  if (r && r.te) { const v = tcTeLine(r); if (v) R.push(['교육 실적', v]); } // v409 (teacher.js)
  return R;
}
// 사람 카드의 기록: 대회 상 · 시상식 · 지난 일
function srPSecs(s, id) {
  const x = s.people && s.people[id], L = srRec(s, id), r = L && L.r, past = r ? srPastLines(s, r) : x ? [pdgLine(x.prd), pdgPlLine(s, x.prd)].filter(Boolean).map(e => e[1]).reverse() : [];
  return srAwSecs(r, x) + (past.length ? srSec('지난 일', past.length) + `<ul class="sr-ul">${past.map(t => `<li>${U.esc(t)}</li>`).join('')}</ul>` : '');
}
function srAwSecs(r, x) {
  const aw = (x || r).aw || (r && r.aw) || [];
  let h = '';
  if (aw.length) h += srSec('대회 상', aw.length) + `<ul class="sr-ul">${aw.slice().sort((a, b) => b - a).map(c => `<li>${U.esc(srAwLine(c))}</li>`).join('')}</ul>`;
  //   v330: 가요 시상식 (팀으로 받은 상 — r.aw2 [해, 상 차례, 팀 이름])
  const aw2 = (r && r.aw2) || [];
  if (aw2.length && typeof mktAwName === 'function') h += srSec('시상식', aw2.length) + `<ul class="sr-ul">${aw2.slice().sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(a => `<li>${U.esc(`${a[0]} ${typeof mktAwFull === 'function' ? mktAwFull(a[1]) : '연말 가요 시상식 ' + mktAwName(a[1])}${a[2] ? ` (${a[2]})` : ''}`)}</li>`).join('')}</ul>`;
  return h;
}
function srHead(face, nm, g, sub, ac) { return `<div class="pi-h">${face}<div><div class="pi-name">${U.esc(nm)}${g ? ` <span class="gchip ${g === '여' ? 'f' : 'm'}">${g === '여' ? '여성' : '남성'}</span>` : ''}</div><div class="pi-sub">${U.esc(sub || '')}</div></div>${ac ? `<div class="sr-ac">${ac}</div>` : ''}</div>`; }
function srTwo(a, b) { return b ? `<div class="sr-two"><div>${a}</div><div>${b}</div></div>` : a; }
function srMoreBtn(s, id) { return s.people && s.people[id] ? `<div class="sr-more"><button type="button" class="btn sm primary" data-pinfo="${U.esc(id)}">자세히 ›</button></div>` : ''; }
function srPHTML(s, id) {
  const x = s.people && s.people[id], L = srRec(s, id), r = L && L.r;
  if (!x && !r) return `<p class="empty">기록이 없어요.</p>`;
  const n = srActOf(s, id); if (n && !NPC_F[n.f].team) return srNHTML(s, n.id); // 한 사람으로 활동하는 업계 인물은 카드 하나로
  const z = x || r, live = x ? x.alive !== false : r.st !== 2, R = [['나이', `${srAge(s, x, r)}세`]], org = live ? srOrgBtn(s, id) : '';
  if (org) { const q = ['소속', '']; q.btn = org; R.push(q); }
  return `<div class="pinfo">` + srHead(srFace(s, id, z.g), srNm(z), z.g, srNow(s, x, x ? null : L), live && id !== s.me && wOn(s) ? scBtn(s, 'p', id) + srFolBtn(s, n ? 'n' : 'p', n ? n.id : id) : '')
    + (live ? rcBox(s, 'p', id) : '') /* v452 */ + srTwo(infoTable(R.concat(srPRows(s, id))) + srSkHTML(s, id), srPSecs(s, id)) + srMoreBtn(s, id) + `</div>`;
}

// v316: 최근 곡을 만든 사람 줄 — 지금도 그 일을 하면 참여곡 · 히트, 아니면 지금 하는 일 (켄고 검수: '작곡 · 작곡가 (…)'처럼 되풀이했다)
function msCrSub(s, b) { const L = srRec(s, b[0]), r = L && L.r; if (r && r.sj) return MS_J[r.sj].nw ? `${b[1]} · ${MS_J[r.sj].n}` : `${b[1]} · 참여${MS_J[r.sj].u} ${r.sc || 0}${r.sh ? ` · 히트 ${r.sh}` : ''}`; const w = srNow(s, null, L); return w ? `${b[1]} · ${w}` : b[1]; }
// ── 업계 인물 · 팀 카드 ──
function srNHTML(s, id) {
  const n = npcOn(s) ? s.npc.L.find(z => z.id === id) : null;
  if (!n) return `<p class="empty">지금 업계 목록에 없어요.</p>`;
  const F = NPC_F[n.f], pid = F.team ? null : (n.pi || []).find(q => srHas(s, q)) || null, co = ['소속', n.ag ? '' : '소속 없음'], R = [F.team ? ['결성', `${n.by}년`] : ['나이', `${calY(s) - n.by}세`], co, ['시기', npcPhN(n) || '-'], ['인기', srPop(n.pop || 0)]];
  if (n.ag) co.btn = (srCoLk(s, wcoKeyOf(n.ag)) || U.esc(n.ag)) + U.esc(typeof wcoCoTag === 'function' ? wcoCoTag(s, n.ag) : '');
  if (n.kn || n.fol) R.push(['성격', NPC_PS[n.ps] || '-'], ['사이', npcRelWord(n)]); // v449: 인간관계 창의 업계 인물 탭에서 옮김
  //   v330: 가수 · 팀의 기록 (대표곡 · 차트 1위 · 음악방송 1위 · 수상 — market.js mktNRows)
  if (typeof mktNRows === 'function' && NPC_FANM[n.f]) for (const r of mktNRows(s, n)) R.push(r);
  if (n.vs && vnN(n.vs[1])) R.push(['최근 단독 공연', `${vnWhen(n.vs[0])} · ${vnN(n.vs[1])} (${vnSold(n.vs[2], n.vs[3], n.vs[1])})`]); // v424 (venue.js)
  if (n.fsv) R.push(['최근 페스티벌', `${vnWhen(n.fsv[0])} · ${n.fsv[1]}${n.fsv[2] ? ' (마지막 순서)' : ''}`]); // v514 (fest.js)
  //   v333: 배우 · 성우의 출연작 · 데뷔작 (market.js mktVRows)
  if (typeof mktVRows === 'function' && (n.f === 'actor' || n.f === 'voice')) for (const r of mktVRows(s, n)) R.push(r);
  //   v338: 예능인의 고정 프로그램 · 수상 (market.js mktERows)
  if (typeof mktERows === 'function' && n.f === 'variety') for (const r of mktERows(s, n)) R.push(r);
  //   v339: 웹툰 · 웹소설 작가의 연재작 · 대표작 (market.js mktWRows)
  if (typeof mktWRows === 'function' && (n.f === 'webtoon' || n.f === 'webnovel')) for (const r of mktWRows(s, n)) R.push(r);
  //   v341: 업계 버튜버의 구독자 · 순위 (market.js mktBNRows)
  if (typeof mktBNRows === 'function' && n.f === 'vtuber') for (const r of mktBNRows(s, n)) R.push(r);
  //   v352: 지금 맡은 광고 (worldco.js wcoJobsMonth — 업계 배우 · 예능인 · 성우 · 모델)
  const ad = n.ad && typeof wcoAdLine === 'function' ? wcoAdLine(n.ad) : '';
  if (ad) R.push(['광고 모델', ad]);
  const g = pid && ((s.people[pid] || (srRec(s, pid) || {}).r || {}).g);
  let h = `<div class="pinfo">` + srHead(srNFace(s, n), n.n, g, `${F.n} · ${n.ag || '소속 없음'}`, (pid ? scBtn(s, 'p', pid) : n.f === 'band' ? scBtn(s, 'n', n.id) : '') + srFolBtn(s, 'n', n.id)) + (pid ? rcBox(s, 'p', pid) : n.f === 'band' ? rcBox(s, 'n', n.id) : '') /* v452 */;
  //   v449: 한 사람으로 활동하면 그 사람의 학교 · 특기 · 지난 일까지 카드 하나에 (가수는 앨범도 오른쪽에)
  if (pid) return h + srTwo(infoTable(R.concat(srPRows(s, pid))) + srSkHTML(s, pid), (NPC_FANM[n.f] ? waTabHTML(s, n) : '') + srPSecs(s, pid) + srByHTML(s, n)) + srMoreBtn(s, pid) + `</div>`;
  //   v381: 가수 · 팀은 '소개' · '앨범' 두 탭 (walbum.js waTabHTML). UI.srCt 'a' 앨범
  if (NPC_FANM[n.f]) { const al = UI.srCt === 'a'; h += `<div class="ap-row pf-tabs">${[['c', '소개'], ['a', '앨범']].map(([x, t]) => `<button type="button" class="ap-tab${(al ? 'a' : 'c') === x ? ' on' : ''}" data-srct="${x}">${t}</button>`).join('')}</div>`; if (al) return h + waTabHTML(s, n) + `</div>`; }
  if (scDone(s, 'n', n.id)) R.push(...scCt(s, n)); // v451
  h += infoTable(R);
  const mr = pid => s.people && s.people[pid] || (srRec(s, pid) || {}).r, M = (n.pi || []).filter(mr).sort((a, b) => mr(a).by - mr(b).by || (srNm(mr(a)) < srNm(mr(b)) ? -1 : 1)); // 나이 차례 (n.pi는 데뷔할 때 뽑힌 차례라 실력이 샌다)
  if (M.length) h += srSec(F.team ? '멤버' : '사람', M.length) + `<div class="pbn-list">${M.map(pid => srPRow(s, pid)).join('')}</div>`;
  return h + srByHTML(s, n) + `</div>`;
}
function srByHTML(s, n) {
  //   v316: 최근 곡을 만든 사람 (작곡 · 작사 · 프로듀서 · 안무 — npc.js msCredits)
  //   v317: 업계 배우 · 성우 · 버튜버는 최근 작품 (wk.by — npc.js MS_F 차례)
  //   v512: 세션 넷도 (npc.js msSes)
  const BY = n.rl && n.rl.by ? n.rl.by.concat(n.rl.ss || []) : n.wk && n.wk.by ? n.wk.by : null, RJ = n.rl && n.rl.by ? 'clpd' + MS_SS : MS_F[n.f] || '';
  const B = BY ? BY.map((pid, i) => pid && srRec(s, pid) && MS_J[RJ[i]] ? [pid, MS_J[RJ[i]].r] : null).filter(Boolean) : [];
  const MY = BY && n.rl && n.rl.by ? BY.map((pid, i) => pid === s.me && MS_J[RJ[i]] ? MS_J[RJ[i]].r : '').filter(Boolean) : []; // v515: 플레이어가 맡은 자리
  if (MY.length) return srSec('최근 곡을 만든 사람', B.length + 1) + `<div class="pbn-list"><div class="pbn"><span class="pav sr-ic">🎧</span><span class="pbn-b"><b>${U.esc(me(s).name)}</b><span class="pbn-s">${U.esc(MY.join(' · '))}</span></span></div>${B.map(b => srPRow(s, b[0], msCrSub(s, b))).join('')}</div>`;
  return !B.length ? '' : srSec(n.rl && n.rl.by ? '최근 곡을 만든 사람' : n.f === 'vtuber' ? '최근 영상을 만든 사람' : '최근 작품을 만든 사람', B.length) + `<div class="pbn-list">${B.map(b => srPRow(s, b[0], msCrSub(s, b))).join('')}</div>`;
}
// 이름을 비운 '업계 인물' 칩: 아는 업계 인물 (n.kn · n.fol)을 분야마다 — 고른 직업과 관련 있는 분야가 먼저 (ui.js pplNpcFs)
function srKnRow(s, n) {
  const t = n.rk ? npcRelWord(n) : n.fol ? '관심' : '';
  return `<button type="button" class="pbn" data-srn="${U.esc(n.id)}">${srNFace(s, n)}<span class="pbn-b"><b>${U.esc(n.n)}</b><span class="pbn-s">${U.esc([npcPhN(n), srPop(n.pop || 0), n.ag || '소속 없음'].filter(Boolean).join(' · '))}</span></span>${t ? `<span class="rl-t${n.rk === 'rival' ? '' : ' far'}">${t}</span>` : ''}</button>`;
}
function srKnHTML(s) {
  const K = npcList(s).filter(n => n.kn || n.fol), rel = pplNpcFs(s, g2Role(s));
  if (!K.length) return `<p class="empty">아직 알게 된 업계 인물이 없어요.</p>`;
  return rel.concat(NPC_FIDS.filter(f => !rel.includes(f))).map(f => {
    const L = K.filter(n => n.f === f).sort((a, b) => (b.rk ? 1 : 0) - (a.rk ? 1 : 0) || (b.fol || 0) - (a.fol || 0) || b.pop - a.pop);
    return L.length ? srSec(NPC_F[f].n, L.length) + `<div class="pbn-list">${L.map(n => srKnRow(s, n)).join('')}</div>` : '';
  }).join('');
}

// ── 학교 ──
function srSchoolsHTML(s) {
  if (!schOn(s)) return `<p class="empty">아직 학교가 없어요.</p>`;
  let h = '';
  for (const ty in SCH_TY) {
    const L = Object.values(s.w.S).filter(sc => sc.ty === ty).sort((a, b) => b.fm - a.fm);
    if (L.length) h += srSec(SCH_TY[ty].n, L.length) + `<div class="pbn-list">${L.map(sc => srSRow(sc, [`${schPuN(sc)} · ${SR_TIER[schTier(sc)]} · 명성 ${Math.round(sc.fm)} · ${srRg(sc.rg)}`, snTag(s, sc)].filter(Boolean).join(' · '))).join('')}</div>`;
  }
  return h + snListHTML(s); // v437 (schnw.js)
}
function srTeachW(t) { return t >= 48 ? '대형 기획사 트레이너만큼' : t >= 36 ? '중형 기획사 트레이너만큼' : '소형 기획사 트레이너만큼'; }
function srSHTML(s, id) {
  const sc = schOn(s) ? s.w.S[id] : null;
  if (!sc) { const x = schOn(s) && schRec(s, id); return x ? snXHTML(s, x) : `<p class="empty">기록이 없어요.</p>`; } // v437
  const ty = SCH_TY[sc.ty], y = calY(s), T = schTeachers(s, sc), tv = [];
  let tn = 0;
  for (const k in T) for (const r of T[k]) { tn++; tv.push(tpTeach(r, k)); }
  for (const i of [sc.pr && sc.pr[0], sc.vp]) if (tcLive(s, sc, i)) tn++; // v409: 교장 · 교감
  const ta = tv.length ? tv.reduce((a, b) => a + b, 0) / tv.length : 0, St = schStudents(s, sc);
  const ft = (sc.ft || []).map(srSkN).join(' · ') + (sc.fd && SCH_D[sc.fd] ? ` · ${SCH_D[sc.fd].d.n} 정원 ${SCH_IN.fd}배` : '');
  const cos = (sc.pa || []).map(srCo).filter(Boolean);
  const R = [['종류', ty.n], ['설립', sc.pu ? '공립 · 교육청이 운영' : '사립'], ['지역', srRg(sc.rg) || '-'], ['세운 해', `${sc.y0}년`], ['명성', `${Math.round(sc.fm)} (${SR_TIER[schTier(sc)]} 학교)`], ['특색', ft || '-'],
    ['선생님', `${tn}명 · ${srTeachW(ta)}`], ['시설', schFcT(sc)], ['교육 방침', TT_EP[ttEp(sc)]], ['한 반', `${schAvN(sc)}명쯤`],
    ['학비', schFee(sc) ? '있음' : '없음'],
    ['장학금', `${SCH_SJ.n[schSj(sc)]}${schFee(sc) ? '' : ` (장학생은 1년에 ${SCH_SJ.won}만 원)`}`]].concat(sc.mo && !sc.pu ? [['재정 형편', SCH_MOW[schMoW(sc)]]] : []).concat(sc.pu ? [] : [['교원 수당', schAlN(sc)]]).concat([['교사 분위기', schStW(schTs(s, sc))], ['학생 만족도', schStuW(schStu(s, sc))], ['기숙사', sc.dm ? `${schDmN(sc)} · ${(schLfN(s)[sc.id] || [0, 0, 0, 0])[3]}명` : '없음'], ['입학 홍보', schLfB(sc).pb ? `${schBdLv('pb', schLfB(sc).pb)} · ${schPbN(sc)}` : '안 함']]).concat(schPgTxt(sc) ? [['프로그램', schPgTxt(sc)]] : []); // v423 (schop.js) · v431 (schrs.js)
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🏫</span><div><div class="pi-name">${U.esc(sc.n)}</div><div class="pi-sub">${U.esc(`${schPuN(sc)} · ${ty.n} · ${SR_TIER[schTier(sc)]}`)}</div></div></div>` + infoTable(R);
  //   v355: 제휴 회사 수 / 한도 · 맺은 해 · 지난 제휴 (접힌 칸 — 최근 SCH_PA.h줄)
  const pl = typeof schPaLim === 'function' ? schPaLim(sc) : 0, ph = (sc.ph || []).slice().reverse();
  if (cos.length || pl) h += srSec('제휴 회사', pl ? `${cos.length} / ${pl}` : cos.length) + (cos.length ? `<div class="pbn-list">${cos.map(c => srCRow(c, [SR_SIZE[c.tier], c.con, sc.pm && sc.pm[c.k] ? `${sc.pm[c.k][0]}년 제휴` : ''].filter(Boolean).join(' · '))).join('')}</div>` : '');
  if (ph.length) h += `<details class="sr-ch sr-ph"${UI.srPhOpen ? ' open' : ''}><summary class="sec-h">지난 제휴 <span class="n">${ph.length}</span></summary><div class="pbn-list">${ph.map(e => { const c = srCo(e[2]), t = `${e[0]}~${e[1]}년 · ${SCH_PA.why[e[4]] || ''}`; return c && c.n === e[3] ? srCRow(c, t) : `<div class="pbn"><span class="pav sr-ic">🏢</span><span class="pbn-b"><b>${U.esc(e[3] || '문 닫은 회사')}</b><span class="pbn-s">${U.esc(t)}</span></span></div>`; }).join('')}</div></details>`;
  h += tcSrHTML(s, sc); // v409: 교직원 (teacher.js)
  // 학과마다 정원 · 지난 입시
  const ad = sc.ad || {}, DR = schDpL(sc).map(d => { const a = ad[d.id], st = schSeats(sc, d); return [d.n, sc.cls || sc.oc && sc.oc[d.id] ? '새로 뽑지 않음' : `${sc.rs ? `과정 ${schLvN(sc, d.id)} · ` : ''}선발 ${SCH_SR[schSr(sc, d.id)]} · 정원 ${st}명${a ? ` · ${ad.y}년 입시 지원 ${a[3]}명 · 합격 ${a[4]}명${schShort(a, st) ? ' (미달)' : ` · 경쟁률 ${(a[3] / Math.max(1, a[6] || st)).toFixed(1)} 대 1`}` : ''}`]; });
  h += srSec('학과') + infoTable(DR);
  h += srSec('교실', sc.rm.length) + schRmChips(s, sc) + `<div class="tt-bar tt-org"><button type="button" class="btn sm" data-ttopen="${sc.id}">🗓️ 시간표</button></div>`; // v425 (schrm.js) · v426 (schtt.js)
  // 학년마다 반 · 재학생
  const GR = [1, 2, 3].map(g => { const L = St[g], c = new Set(L.map(r => r.hs[4]).filter(Boolean)).size; return [`${g}학년`, `${L.length}명${c ? ` · ${c}반` : ''}`]; });
  const debut = wOn(s) ? Object.values(s.w.P).filter(r => r.hs && r.hs[0] === sc.id && (r.tm || r.va || (r.h && r.h.length) || (r.vh && r.vh.length))).length : 0;
  GR.push(['졸업생', `${sc.gn || 0}명${s.w.g0 ? ` (${s.w.g0}년 졸업부터)` : ' (첫 졸업은 2월)'}`], ['데뷔한 사람', `${debut}명 (재학생 · 졸업생)`]);
  h += srSec('학생', St[1].length + St[2].length + St[3].length) + infoTable(GR);
  // 15장 기록
  const pc = sc.pc || [];
  if (pc.some(Boolean)) h += srSec('대회 상') + `<p class="sr-p">${SR_PZ.map((n, i) => pc[i] ? `${n} ${pc[i]}` : '').filter(Boolean).join(' · ')}</p>` + `<div class="pbn-list">${srLast(s, sc.pl, e => e[3]).map(e => srPRow(s, e[3], `${e[0]}년 ${SCH_CT[e[1]] ? SCH_CT[e[1]].n : '대회'} ${SR_PZ[e[2]]}`)).join('')}</div>`;
  const au = srLast(s, sc.au, e => e[3]);
  if (au.length) h += srSec('연습생이 된 재학생', (sc.au || []).length) + `<div class="pbn-list">${au.map(e => srPRow(s, e[3], `${e[0]}년 ${e[4] || (AG[e[2]] ? AG[e[2]].n : '')} (${SR_AU[e[1]] || ''})`)).join('')}</div>`;
  const yj = srLast(s, sc.yj, e => e[1]); if (yj.length) h += srSec('입학한 영재', sc.yj.length) + `<div class="pbn-list">${yj.map(e => srPRow(s, e[1], `${e[0]}년 입학 · ${e[2]}`)).join('')}</div>`; // v456
  const gd = srLast(s, (sc.gd || []).filter(e => e[2]), e => e[2]);
  if (gd.length) h += srSec('졸업 수석') + `<div class="pbn-list">${gd.map(e => srPRow(s, e[2], `${e[0]}년 졸업 (졸업생 ${e[1]}명)`)).join('')}</div>`;
  const sh = Object.keys(sc.sh || {}).filter(d => SCH_D[d]);
  if (sh.length) h += srSec('최근 교내 공연 · 작품 발표') + `<div class="pbn-list">${sh.map(d => { const e = sc.sh[d]; return srPRow(s, e[3], `${e[0]}년 ${SCH_D[d].d.n} ${SR_SH[e[1]] || ''} — 주목받은 학생`); }).join('')}</div>`;
  return h + nwSchHTML(s, sc) + `</div>`;
}

// ── 회사 ──
// 회사 목록 갈래 [[이름, [회사 …]]] — v360: 운영 중인 내가 세운 회사도 같은 갈래에 섞는다 (기획사 · 레이블 → 음악 기획사 · 버츄얼 아이돌 기획사 · MCN · 영상 · 애니 제작사 — 한국 먼저, 큰 회사부터)
function srCoSecs(s) {
  const O = [], ME = srMeCos(s), fx = c => c.mkt && c.mkt !== 'kr' ? 1 : 0, ord = (a, b) => fx(a) - fx(b) || b.tier - a.tier; // 시장이 없는 제작사는 한국 (Codex 검수)
  const mix = (kd, L) => { const M = ME.filter(c => c.kind === kd); return M.length ? M.concat(L).sort(ord) : L; };
  // v347: 모델 에이전시는 배우 소속사로 합쳤고, 댄스팀은 회사가 아니다 (사용자: "'회사' 개념으로 애초에 취급을 안 하는 게 맞는듯")
  for (const kind of ['music', 'actor', 'vtuber', 'mcn', 'cp', 'sf']) {
    const L = mix(kind, AGENCIES.filter(a => a.kind === kind && !a.off).sort((a, b) => (a.mkt === 'kr' ? 0 : 1) - (b.mkt === 'kr' ? 0 : 1) || b.tier - a.tier).map(a => srCo('ag:' + a.id)).filter(Boolean));
    if (L.length) O.push([CO_KIND_N[kind] || kind, L]);
  }
  for (const [p, L] of [['prod', PROD_COS], ['ani', ANIME_COS]]) {
    const C = mix(p, L.map((x, i) => srCo(`${p}:${i}`)).filter(Boolean));
    if (C.length) O.push([CO_KIND_N[p], C]);
  }
  //   v348: 방송사 · 애니 · 영화 채널 · OTT · 배급사
  for (const chs of [['tv'], ['ani_tv', 'mov_tv'], ['ott'], ['film']]) {
    const C = DISTRIBUTORS.filter(D => chs.includes(D.ch)).map(D => srCo('dist:' + D.id)).filter(Boolean).sort((a, b) => b.tier - a.tier);
    if (C.length) O.push([chs.map(x => SR_DIST_N[x]).join(' · '), C]);
  }
  //   v345: 학원 · 인강 회사
  for (const kd of ['acad', 'ol']) {
    const C = TU_COS.map((x, i) => x.kind === kd ? srCo('tu:' + i) : null).filter(Boolean).sort((a, b) => b.tier - a.tier);
    if (C.length) O.push([CO_KIND_N[kd], C]);
  }
  return O;
}
function srCosHTML(s) {
  let h = '';
  for (const [n, L] of srCoSecs(s)) h += srSec(n, L.length) + `<div class="pbn-list">${L.map(c => srCRow(c, srCSub(s, c))).join('')}</div>`;
  //   v354: 문 닫은 회사 (최근 40곳 — worldco.js wcoChPush). 목록 맨 아래 접힌 칸 (사용자: "3. 2")
  const Ch = typeof wcoOn === 'function' && wcoOn(s) ? (s.w.Ch || []).slice().reverse() : [];
  if (Ch.length) h += `<details class="sr-ch"${UI.srChOpen ? ' open' : ''}><summary class="sec-h">문 닫은 회사 <span class="n">${Ch.length}</span></summary><div class="pbn-list">${Ch.map(srChRow).join('')}</div></details>`;
  return h;
}
// 문 닫은 회사 한 줄 · 카드 (실제 기록만 — 뜻 풀이는 백과사전)
const SR_CH_WHY = { bk: '파산', em: '소속이 없어 문 닫음' };
function srChKn(e) { return e.fn || CO_KIND_N[e.kd] || e.kd; } // v357: 내가 세운 회사는 내 회사 분야 이름 (fn — 레이블 등)
function srChRow(e) { return `<button type="button" class="pbn" data-src="ch:${e.i}"><span class="pav sr-ic">🏚️</span><span class="pbn-b"><b>${U.esc(e.n)}</b><span class="pbn-s">${U.esc(srChSub(e))}</span></span></button>`; }
function srChSub(e) { return [srChKn(e), SR_SIZE[e.t], `${e.y0}~${e.y1}년`, SR_CH_WHY[e.why] || '문 닫음'].filter(Boolean).join(' · '); }
function srChHTML(s, i) {
  const e = (s.w && s.w.Ch || []).find(x => x.i === i);
  if (!e) return `<p class="empty">기록이 없어요.</p>`;
  const R = [['분야', srChKn(e)], ['마지막 크기', SR_SIZE[e.t] || '-']];
  if (e.mk && e.mk !== 'kr') R.push(['시장', SR_MKT[e.mk] || e.mk]);
  if (e.con) R.push(['특징', e.con]);
  if (e.td && e.kd !== 'sf') R.push(['운영 성향', WCO_TD[e.td] || '-']);
  R.push(['세운 해', `${e.y0}년`], ['문 닫은 해', `${e.y1}년`], ['까닭', SR_CH_WHY[e.why] || '문 닫음']);
  if (e.r != null) R.push(['마지막 평판', `${wcoRepW(e.r)} · ${e.r}`]);
  if (e.m != null) R.push(e.m >= 0 ? ['마지막 자본금', fmtWon(e.m)] : ['마지막 빚', fmtWon(-e.m)]);
  if (e.ly != null) R.push(['마지막 해 영업 손익', `${e.ly >= 0 ? '+' : '−'}${fmtWon(Math.abs(e.ly))}`]);
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🏚️</span><div><div class="pi-name">${U.esc(e.n)}</div><div class="pi-sub">${U.esc([srChKn(e), SR_SIZE[e.t], '문 닫은 회사'].filter(Boolean).join(' · '))}</div></div></div>` + infoTable(R);
  if (e.ceo || e.cn) h += srSec('마지막 대표') + (e.ceo && s.w.P[e.ceo] ? `<div class="pbn-list">${srPRow(s, e.ceo)}</div>` : `<p class="sr-p">${U.esc(e.cn || '')}</p>`);
  const S = e.sub || {}, SN = [['np', '업계 인물', '명'], ['tp', '연습생', '명'], ['vr', '버츄얼 아이돌', '명'], ['cr', '크리에이터', '명'], ['wk', '최근 3년 작품', '편'], ['st', '스태프', '명']].filter(x => S[x[0]]).map(x => `${x[1]} ${S[x[0]]}${x[2]}`);
  if (SN.length) h += srSec('문 닫을 때 소속') + `<p class="sr-p">${SN.join(' · ')}</p>`;
  if ((e.rw || []).length) h += srSec('평판이 오른 일') + infoTable(e.rw.map(x => [`${x[0]}년 ${x[1]}월`, x[2]]));
  return h + `</div>`;
}
// v363: opt.ap — 구직활동에서 연 회사 창 (맨 처음 탭 '구인활동' · 탭 단추는 data-apct). 검색 창에서는 '구인활동'이 맨 끝 (ui.js apHireHTML)
function srCHTML(s, k, opt) {
  if (/^ch:\d+$/.test(k)) return srChHTML(s, +k.slice(3)); // v354: 문 닫은 회사
  const c = srCo(k);
  if (!c) return `<p class="empty">기록이 없어요.</p>`;
  if (c.me) return srMeCHTML(s, c); // v360: 내가 세운 회사
  const a = c.a, kn = c.kind === 'dist' ? SR_DIST_N[c.ch] : CO_KIND_N[c.kind] || c.kind, R = [['분야', c.g ? `${kn} (${c.g})` : kn], ['크기', SR_SIZE[c.tier] || '-']];
  if (c.mkt) R.push(['시장', SR_MKT[c.mkt] || c.mkt]);
  if (c.con) R.push(['특징', c.con]);
  //   v345: 평판 · 운영 성향 · 세운 해, 대표 · 직원 · 최근 평판이 오른 일 (worldco.js)
  if (typeof wcoCardRows === 'function') R.push(...wcoCardRows(s, k));
  if ((a && tpMine(s, a)) || (typeof wcoMine === 'function' && wcoMine(s, k))) R.push(['', '내가 맡은 회사예요']);
  //   v347: 돈이 붙는 회사는 '회사' · '재정' 두 탭 (사용자: "정확한 금액을 보여주되 아예 '재정' 탭을 따로 분리해주고" — worldco.js wcoFinRows). UI.srCt 'c' 회사 · 'f' 재정
  const FR = typeof wcoFinRows === 'function' ? wcoFinRows(s, k) : null, ap = !!(opt && opt.ap), hire = !ap && typeof apHireOn === 'function' && apHireOn(s, k, c);
  const T = (ap ? [['h', '구인활동'], ['c', '회사']] : [['c', '회사']]).concat(FR ? [['f', '재정']] : [], hire ? [['h', '구인활동']] : []), c0 = ap ? UI.apCt || 'h' : UI.srCt || 'c', cur = T.some(x => x[0] === c0) ? c0 : T[0][0], ft = cur === 'f';
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🏢</span><div><div class="pi-name">${U.esc(c.n)}</div><div class="pi-sub">${U.esc([kn, SR_SIZE[c.tier]].filter(Boolean).join(' · '))}</div></div></div>`;
  if (T.length > 1) h += `<div class="ap-row pf-tabs">${T.map(([x, n]) => `<button type="button" class="ap-tab${cur === x ? ' on' : ''}" data-${ap ? 'apct' : 'srct'}="${x}">${n}</button>`).join('')}</div>`;
  if (cur === 'h') return h + apHireHTML(s, k, ap ? apF().job : '') + `</div>`;
  if (ft) return h + infoTable(FR) + `</div>`;
  h += infoTable(R) + (typeof wcoCardHTML === 'function' ? wcoCardHTML(s, k) : '');
  if (a && tpOn(s)) {
    const TR = s.tp.L.filter(r => r.ag === a.id && tpRetOk(s, r)); // v389: 돌아온 연습생 (진짜 사람)도
    if (TR.length) h += srSec('연습생', `${TR.length}명 (여 ${TR.filter(r => r.g === '여').length} · 남 ${TR.filter(r => r.g !== '여').length})`) + `<div class="pbn-list">${TR.map(r => srPRow(s, r.id)).join('')}</div>`;
    //   v388: 트레이너는 '직원'의 트레이닝 팀 상자에 (worldco.js wcoCardHTML)
  }
  //   v360: 내가 맡은 회사는 지금 내 회사 명단 (연습생 · 직원 · 소속 팀 — 맡는 동안 세계 기록에는 없다)
  const mt = typeof wcoMineT === 'function' ? wcoMineT(s, k) : null;
  if (mt) h += srMeSecs(s, mt, coMainF(mt));
  if (a && npcOn(s)) { const N = s.npc.L.filter(n => n.ag === a.n); if (N.length) h += srSec(a.kind === 'cp' ? '소속 작가' : '소속 업계 인물 · 팀', N.length) + `<div class="pbn-list">${N.map(srNRow).join('')}</div>`; }
  //   v355: 제휴 학교 수 / 한도 · 맺은 해 (v360: 내가 맡은 회사는 위 내 회사 명단에)
  if (!mt) { const sl = typeof wcoSlot === 'function' && wcoSlot(k); h += srPaSec(s, k, sl && typeof schPaCoLim === 'function' ? schPaCoLim(sl) : 0); }
  return h + `</div>`;
}

// ── v360: 내가 세운 회사 카드 (세계 회사 카드와 같은 꼴 — 기획서 후반부 6-3. 세계 회사의 최근 행보 · 특징처럼 내 회사에 없는 줄은 뺀다) ──
//   '재정' 탭은 맡은 회사와 같게 자본금 · 한 달 고정비 (v347 답 — 자세한 장부는 회사 창)
function srMeY0(s, t, f) { const F = t.f[f]; return f === coMainF(t) && t.founded ? t.founded : s.birthYear + Math.floor((s.birthMonth + (F.since != null ? F.since : s.t)) / 12); }
function srMeCHTML(s, c) {
  const { t, f } = c.me, F = t.f[f], C = coCeo(t, f), cp = C ? ceoP(s, C) : null, p = me(s), ft = UI.srCt === 'f';
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🏢</span><div><div class="pi-name">${U.esc(c.n)}</div><div class="pi-sub">${U.esc([c.kn, SR_SIZE[c.tier], c.tag].filter(Boolean).join(' · '))}</div></div></div>`;
  h += `<div class="ap-row pf-tabs">${[['c', '회사'], ['f', '재정']].map(([x, n]) => `<button type="button" class="ap-tab${(ft ? 'f' : 'c') === x ? ' on' : ''}" data-srct="${x}">${n}</button>`).join('')}</div>`;
  if (ft) return h + infoTable([['자본금', (F.money || 0) >= 0 ? fmtWon(F.money || 0) : `빚 ${fmtWon(-F.money)}`], ['한 달 고정비', fmtWon(coFixed(s, t, f))]]) + `</div>`;
  const R = [['분야', c.kn], ['크기', SR_SIZE[c.tier] || '-'], ['시장', SR_MKT.kr], ['평판', `${wcoRepW(F.rep || 0)} · ${Math.round(F.rep || 0)}`], ['운영 성향', WCO_TD[coFieldTd(s, t, f)] || '-'], ['세운 해', `${srMeY0(s, t, f)}년`], ['대표', cp ? `${cp.name} (CEO)` : p ? p.name : '-']];
  if (f !== coMainF(t)) R.push(['모회사', t.name]);
  h += infoTable(R) + srMeSecs(s, t, f);
  return h + `</div>`;
}
// 내 회사 명단 (분야 f): 연습생 · 트레이너 · 헤드헌터 · 마케터 · 그 밖의 직원 · 소속 그룹 · 밴드 · 레이블 음악가 · 크리에이터 · 제휴 학교
function srMeSecs(s, t, f) {
  let h = '';
  const TR = coTrainees(s, null, f);
  if (TR.length) h += srSec('연습생', `${TR.length}명 (여 ${TR.filter(x => x.g === '여').length} · 남 ${TR.filter(x => x.g !== '여').length})`) + `<div class="pbn-list">${TR.map(x => srPRow(s, x.id)).join('')}</div>`;
  const ST = coStaff(s, null, f);
  if (ST.length) h += srSec('스태프', ST.length) + `<div class="pbn-list">${ST.map(x => srPRow(s, x.id, CO_JOBS[x.co.job] || x.job || '')).join('')}</div>`;
  const G = (t.groups || []).filter(g => coGF(g) === f);
  if (G.length) h += srSec(f === 'label' ? '소속 아티스트' : '소속 팀', G.length) + `<ul class="sr-ul">${G.map(g => `<li>${U.esc(`「${g.name}」 · ${coP(s, g.members).length}명${g.debuted ? '' : ' · 데뷔 전'}`)}</li>`).join('')}</ul>`;
  if (f === 'mcn') { const CR = coCrs(s); if (CR.length) h += srSec('크리에이터', CR.length) + `<div class="pbn-list">${CR.map(x => srPRow(s, x.id)).join('')}</div>`; }
  h += srPaSec(s, schMeKey(s, t, f), SCH_PA_ME[f] ? SCH_PA.co[coTier(t, f)] || 0 : 0);
  return h;
}
// 제휴 학교 (회사 카드 — 세계 · 내 회사 같은 꼴): 제휴 학교 수 / 한도 · 맺은 해
function srPaSec(s, k, cl) {
  if (!k || !schOn(s)) return '';
  const SC = Object.values(s.w.S).filter(sc => (sc.pa || []).includes(k));
  if (!SC.length && !cl) return '';
  return srSec('제휴 학교', cl ? `${SC.length} / ${cl}` : SC.length) + (SC.length ? `<div class="pbn-list">${SC.map(sc => srSRow(sc, [SR_TIER[schTier(sc)], `명성 ${Math.round(sc.fm)}`, sc.pm && sc.pm[k] ? `${sc.pm[k][0]}년 제휴` : ''].filter(Boolean).join(' · '))).join('')}</div>` : '');
}

// ── 창 ──
function panel_search() {
  const s = S, St = UI.srSt || [], cur = St[St.length - 1];
  let h = `<h2>🔍 검색</h2>`;
  if (cur) {
    h += `<button type="button" class="btn sm ghost back-btn" data-srback>← ${UI.srAp && St.length <= 2 ? '구직활동' : St.length > 1 ? '뒤로' : '검색'}</button>`;
    h += cur.k === 'p' ? srPHTML(s, cur.id) : cur.k === 'n' ? srNHTML(s, cur.id) : cur.k === 's' ? srSHTML(s, cur.id) : cur.k === 'v' ? auShHTML(s, cur.id) : cur.k === 'h' ? vnHTML(s, cur.id) : cur.k === 'x' ? pastCardHTML(s, cur.id) : srCHTML(s, cur.id);
    return h;
  }
  setTimeout(pastFill, 0);
  return h + `<input id="sr-q" class="search" placeholder="이름" value="${U.esc(UI.srQ || '')}" autocomplete="off"><div id="sr-res">${srResHTML(s)}</div>`;
}
// v354: 문 닫은 회사 칸을 펼친 채로 두기 (카드를 보고 돌아와도 — toggle은 거품이 없어 잡는 단계에서)
document.addEventListener('toggle', e => { const L = e.target && e.target.classList; if (L && L.contains('sr-ph')) UI.srPhOpen = e.target.open; else if (L && L.contains('sr-hr')) UI.srHrOpen = e.target.open; else if (L && L.contains('sr-ch')) UI.srChOpen = e.target.open; }, true); // v355: 학교 카드의 지난 제휴 칸도
function srFocus() { const q = document.getElementById('sr-q'); if (q && document.activeElement !== q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
document.addEventListener('input', e => {
  if (!e.target || e.target.id !== 'sr-q' || UI.overlay !== 'search' || !S) return;
  UI.srQ = e.target.value;
  const b = document.getElementById('sr-res');
  if (b) { b.innerHTML = srResHTML(S); deIc(b); pastFill(); }
});
document.addEventListener('click', e => {
  // 화면 위 🔍 버튼: 지난 카드 차례를 비워 목록부터 (ui.js가 먼저 열었으면 다시 그린다) · 사람 탭이면 입력칸에 커서 (켄고 검수)
  const pb = e.target && e.target.closest ? e.target.closest('[data-panel="search"]') : null;
  if (pb) { UI.srSt = []; UI.srAp = false; if (UI.overlay === 'search') renderPanel(); setTimeout(() => { if (UI.overlay === 'search' && !(UI.srSt || []).length) srFocus(); }, 0); return; }
  const t = e.target && e.target.closest ? e.target.closest('[data-srcat],[data-srp],[data-srn],[data-srs],[data-srv],[data-srh],[data-srx],[data-src],[data-srback],[data-srct],[data-wao],[data-srfol],[data-scput],[data-rcgo]') : null;
  if (!t || !S) return;
  const d = t.dataset;
  //   v363: 구직활동 회사 창의 사람 · 회사 카드 → 검색 창 (UI.srAp — 첫 카드에서 돌아가면 구직활동 회사 창으로)
  if (UI.overlay === 'applyjob' && UI.apCard && (d.srp != null || d.srn != null || d.srs != null || d.src != null)) { UI.srSt = [{ k: 'c', id: UI.apCard }]; UI.srAp = true; UI.overlay = 'search'; }
  if (UI.overlay !== 'search') return;
  if (d.wao) { UI.waO = UI.waO === d.wao ? null : d.wao; const c = document.getElementById('pcard'), y = c ? c.scrollTop : 0; renderPanel(); const c2 = document.getElementById('pcard'); if (c2) c2.scrollTop = y; return; } // v381: 앨범 한 줄 펼치기
  if (d.rcgo) { rcClick(S, d.rcgo); return; } // v452: 접촉
  if (d.srfol || d.scput) { srAct(d); const c = document.getElementById('pcard'), y = c ? c.scrollTop : 0; renderPanel(); const c2 = document.getElementById('pcard'); if (c2) c2.scrollTop = y; return; } // v449: 관심 인물
  if (d.srback != null && UI.srAp && (UI.srSt || []).length <= 2) { UI.srSt = []; UI.srAp = false; UI.overlay = 'applyjob'; renderPanel(); return; }
  if (d.srcat) { UI.srCat = d.srcat; UI.srSt = []; }
  else if (d.srct) UI.srCt = d.srct;
  else if (d.srback != null) UI.srSt = (UI.srSt || []).slice(0, -1);
  else {
    const k = d.srp != null ? 'p' : d.srn != null ? 'n' : d.srs != null ? 's' : d.srv != null ? 'v' : d.srh != null ? 'h' : d.srx != null ? 'x' : 'c', id = d.srp || d.srn || d.srs || d.srv || d.srh || d.srx || d.src;
    UI.srSt = (UI.srSt || []).concat({ k, id }).slice(-SR.st);
    UI.srRec = [{ k, id }].concat((UI.srRec || []).filter(x => !(x.k === k && x.id === id))).slice(0, SR.recN); // v360: 최근에 본 카드
    UI.srCt = 'c';
  }
  renderPanel();
  const c = document.getElementById('pcard'); if (c) c.scrollTop = 0;
  if (!UI.srSt.length) srFocus();
});
