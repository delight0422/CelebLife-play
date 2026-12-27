'use strict';
// ───── v396: 가수 반기 회의 (기획-v396.md) ─────
// 사용자 (2026-12-22): "반기마다 가수별로 컴백 O/X 정하기 이후 컴백 예정이 있는 가수는 컨셉 및 규모, 컴백하는 달 결정(기본적으로 실무자가 추천, 결정한 다음달 이벤트로 짬 찬 가수가 수정 요청하는 경우 존재) 컴백 안 시킬 가수는 연습/유튜브/개인활동 중에 결정"
//   "반기에 2번까지 되도록 하되 1년에는 최대 3번까지 컴백 가능" · 디지털 싱글 "기획 1달 없애고 연습 1달 줄여서 3달로 맞춰"
// 업계 가수 · 내 회사 그룹과 레이블 음악가 · 회사에 소속된 플레이어의 아이돌 그룹 · 솔로 · 밴드가 같은 계획표를 쓴다. 1월 · 7월에 본부 (없으면 회사)마다 한 번, 앞으로 열두 달을 정한다
//   정하는 사람: 본부장 (없으면 대표). 컨셉 · 규모는 A&R 팀장이, 달은 마케팅 팀장이 추천한다
// 가수 기록 H에 붙는 cp (H: 업계 가수 n · 내 회사 그룹 g · 플레이어의 그룹 t.g · 밴드 t.b · 솔로 t). 달은 모두 달력 달 (lead.js ldCal = 해 × 12 + 달) — 자녀에게 넘겨도 그대로
//   L [{ r 나올 달, z 규모, c 컨셉, lk 만들기 시작했다, kp 약속한 것 { c, z, r } }] 아직 안 나온 앨범 (차례대로) · d 올해 나온 달들 · off { 반기 첫 달: 'pr' 연습 | 'yt' 유튜브 | 'so' 개인활동 }
//   h 마지막으로 정한 반기 · ag 정한 회사 · nx 다음 기획을 시작하면 좋은 달 (간격) · pd 표 밖으로 나간 다음 안 { st, z } · lr 지난 앨범 [나온 달, 규모] · sh 계약 때문에 더 못 정한 계약 끝
//   tr 회사와의 사이 (−30~30) · fat 강행 피로 · ask 이 반기에 수정을 요청했다 · pm 이 해에 연습한 달 수 (업계) · hold 회의를 기다리는 달 (그달에 저절로 시작하지 않는다) · w 이 달까지는 시작하지 않는다 (cpLate)
//   계획이 있는 가수는 시작하는 자리 넷 (walbum.js waMonth · company.js coCbTick · music.js idolNextComeback · musAlbMonth)이 cpDue만 본다. 원래 있던 값 (n.anx · nextCb · nextRel)은 '쉬는 간격' 뜻 그대로 두고, 계획이 없는 가수 (인디 · 데뷔 앞)만 그 값으로 시작한다
//   밀림은 달마다 맨 앞 (cpSync) 한 곳에서: 시작할 달이 지났는데 못 시작했으면 · 만들던 앨범이 늦어졌으면 그만큼 뒤 칸까지 민다. 몇 달을 한꺼번에 미루는 곳만 cpLate
const CBP = {
  hz: 12, nh: 2, ny: 3,
  dsx: 0,                              // 업계 추천: 디지털 싱글 앞에 더 쉬는 달 (0 — 추천은 지금의 간격 그대로. 앨범 수가 느는 만큼은 재서 14-11에서)
  ov: [0, 0, 0.12, 0.24, 0.3], em: 0.01, ov0: [[0, 0, 0, 0], [0, 0.025, 0.05, 0.1], [0, 0.02, 0.04, 0.073], [0, 0.014, 0.028, 0.062]], // 같은 달 같은 본부 가수 수마다 느는 팬이 줄어드는 몫 · 세계 평균 (s.w.cov · 처음 값 ov0 — 회사 크기 · 본부 가수 수 1 · 2~3 · 4~6 · 7팀부터, 12년을 돌려 잰 값)을 따라가는 빠르기
  rec: [0.35, 0.55, 0.75, 0.9], lv: [30, 50, 70], // 추천이 알맞을 가능성 (낮음 · 보통 · 좋음 · 높음) · 실력 나눔
  fix: [0.2, 0.7],                     // 본부장이 겹침을 풀 가능성 (앞 + 뒤 × 사업)
  rush: [3, 12],                       // 간격보다 당긴 달마다 피로 · 끝
  yr: 48, top: 0.5,                    // 수정을 요청할 자격: 데뷔 5년 차 (48달) · 회사 가수 가운데 팬 수 상위 50%
  ask: [0.06, 0.16, 0.18, 0.12, 0.52], // 요청할 가능성: 앞 + 연차 + 인기 + 불만 · 끝
  co: 2,                               // 내 회사 전체에서 반기에 받는 요청 (본부마다 한 팀)
  tr: { ok: 8, bad: -4, no: [-10, 4], brk: -15, k: 0.003, max: 30 }, // 사이: 들어줌 · 설득 실패 · 거절 (앞 + 뒤 × 설득) · 약속을 되돌림 · 재계약 가능성 (사이 1마다) · 끝
  say: [0.25, 0.65, 0.12, 0.15, 0.9],  // 설득 성공: 앞 + 뒤 × 설득 − 불만 · 바닥 · 끝
  pm: [10, -15, 2, -4],                // 재계약 때의 약속: 지킴 · 어김 (사이) · 올해 실적
  me: [0.15, 0.2, 0.25, 0.2, 0.2, 0.25, 0.05, 0.95], // 플레이어의 요청: 앞 · 연차 · 인기 · 본부장과의 사이 · 설득 · 새로 겹치면 − · 바닥 · 끝
  off: { pr: 1.35, yt: 0.6, ytf: [0.002, 20, 2000], so: 1.2, sop: 1.5 }, // 쉬는 활동: 연습 성장 · 유튜브 이탈 · 유튜브 새 팬 [비율, 더하기, 끝] · 개인활동 수입 · 개인 일이 올 가능성
};
const CB_OFF = { pr: '연습', yt: '유튜브', so: '개인활동' }, CB_Z = { ds: '디지털', sg: '싱글', mini: '미니', full: '정규' };
function cpHf(M) { return M - M % 6; }
function cpYr(M) { return M - M % 12; }
function cpYm(M) { return `${Math.floor(M / 12)}년 ${M % 12 + 1}월`; }
function cpSt(e) { return e.r - albLen(e.z); } // 만들기 시작하는 달
function cpNew(ag) { return { L: [], d: [], off: {}, h: -1, ag: ag || '' }; }

// ── ① 가수를 같은 모양으로 읽는다 ──
//   X { kd w 업계 · g 내 회사 · me 플레이어, key 열쇠, n 이름, H 기록, M 이달, k 업계 회사 열쇠, f 내 회사 분야, fans, mon 데뷔 뒤 달, now 만들고 있는 앨범 { r, z, c }, end 계약 끝, rs 원래 값으로 다음 기획을 시작할 달, g0 컨셉 궁합 · 창고를 볼 때 쓰는 값, own 창고 곡 }
function cpWX(s, n) {
  const M = ldCal(s), A = n.alb, k = waAg(s, n).k;
  return { kd: 'w', key: n.id, n: n.n, H: n, o: n, M, k, fans: npcFans(n), mon: s.t - npcD0(s, n), now: A ? { r: M + A.rel - s.t, z: A.sz, c: A.c || A.pc || null } : null, end: n.ce != null ? M + n.ce - s.t : null,
    rs: A || n.anx == null ? null : M + n.anx - s.t, get g0() { return waStkG(s, n); }, get own() { const B = k && s.w.C[k].stk; return B ? B.songs.filter(z => z.g === n.id) : []; } };
}
function cpMeOn(s, key) {
  const T = s.tracks || {}, t = T[key.slice(3)]; if (!t) return null;
  if (key === 'me:idol') return t.st === 'active' && t.g && t.ag && t.ph !== 'proj' ? t : null;
  return t.st === 'signed' && t.ag && (key !== 'me:band' || t.b) ? t : null;
}
function cpMeH(s, key) { const t = s.tracks[key.slice(3)]; return key === 'me:idol' ? t.g : key === 'me:band' ? t.b : t; }
function cpMeX(s, key) {
  if (key === 'me:vidol') return vuMe(s); // v398
  const t = cpMeOn(s, key); if (!t) return null;
  const j = key.slice(3), M = ldCal(s), H = cpMeH(s, key), a = t.alb && t.alb.at != null ? t.alb : null, cnt = j === 'idol' ? 'nextCb' : 'nextRel', kk = 'ag:' + t.ag, k = wcoOn(s) && s.w.C[kk] && !wcoMine(s, kk) ? kk : '';
  const O = j === 'idol' ? idolSzO(s, t) : musSzO(s, j), q = a && s.queue.find(z => z.id === (j === 'idol' ? 'idol_cbres' : j + '_relres'));
  return { kd: 'me', key, n: j === 'idol' ? t.g.name : j === 'band' ? t.b.name : actName(s, 'solo'), H, o: t, j, M, k, O, fans: O.fans, mon: O.mon, now: a ? { r: Math.max(M, M + (q ? q.at : albRelAt(a)) - s.t), z: a.sz || 'sg', c: a.c } : null, end: O.rem == null ? null : M + O.rem,
    rs: a || t[cnt] == null || t[cnt] >= 90 ? null : M + Math.max(0, t[cnt] - 1),
    get g0() { return (k && waStkMe(s, k).find(g => g.id === key)) || { id: key, sig: H.sig || null, cRun: H.cRun, fit: c => albFit(s, j === 'idol' ? idolPpl(s, t.g) : musPpl(s, j), c) }; }, get own() { const B = k && s.w.C[k].stk; return B ? B.songs.filter(z => z.g === key) : []; } };
}
function cpGOn(g) { return !!g && g.debuted && !g.proj && g.kind !== 'vt'; }
function cpGX(s, t, g) {
  const M = ldCal(s), f = coGF(g), a = g.alb, q = g.rel >= s.t && s.queue.find(z => z.id === 'co_res' && z.d && z.d.gid === g.id), e = (g.cp || cpNew()).L[0], z = (a && a.size) || (e && e.lk && e.z) || (a && a.def) || 'sg';
  const now = q ? { r: M + q.at - s.t, z: g.relSz || 'sg', c: q.d.c } : g.cbQ ? { r: M + Math.max(1, albLen(z) - (a && a.at != null ? s.t - a.at : 0)), z, c: e && e.lk ? e.c : (a && a.cs && a.cs[0]) || g.sig, pre: 1 } : null;
  return { kd: 'g', key: g.id, n: g.name, H: g, o: g, t, f, M, k: '', fans: coGFans(g), mon: g.debutT != null ? s.t - g.debutT : g.months, now, end: g.cEnd < 9000 ? M + g.cEnd - g.months : null, rs: now || g.nextCb >= 90 ? null : M + Math.max(0, g.nextCb - 1),
    get g0() { return g; }, get own() { const B = coStkBox(t, f); return B ? B.songs.filter(z => z.g === g.id) : []; } };
}
function cpX(s, key) { if (key.slice(0, 3) === 'vu:') return vuX(s, key); return key.slice(0, 3) === 'me:' ? cpMeX(s, key) : (o => o ? cpGX(s, coT(s), o) : null)(coOn(s) && coGroup(s, key)) || (n => n && NPC_FANM[n.f] ? cpWX(s, n) : null)(npcBy(s, key)); }

// ── ② 셈 (화면에서도 부른다 — 난수를 쓰지 않고 아무것도 적지 않는다) ──
// 그 반기 · 그 해에 나온 것 + 나올 것
function cpCnt(p, L, a, n) { let c = 0; for (const m of p.d) if (m >= a && m < a + n) c++; for (const e of L) if (e.r >= a && e.r < a + n) c++; return c; }
// 규모 z를 r달에 낼 수 없는 까닭 ('' — 낼 수 있다). L: 다른 앨범들
function cpWhy(X, p, L, z, r) {
  const st = r - albLen(z); let a = null, b = null;
  if (X.few) return '멤버 부족'; // v398: 버츄얼 기수는 두 명부터 함께 부른다
  if (st < X.M) return '제작 기간';
  if (p.w > st) return '다른 활동 중'; // cpLate — 프로젝트 그룹 활동 · 미룬 준비
  for (const e of L) { if (e.r === r) return '다른 컴백'; if (e.r < r && (!a || e.r > a.r)) a = e; if (e.r > r && (!b || e.r < b.r)) b = e; }
  if (a && st < a.r) return '앞 앨범 제작 중';
  if (b && cpSt(b) < r) return '뒤 앨범 제작 중';
  if (X.end != null && r >= X.end) return '계약 만료';
  const [nh, ny] = X.lim || [CBP.nh, CBP.ny]; // v398: 버츄얼 기수는 반기 1 · 한 해 2 (vtunit.js)
  if (cpCnt(p, L, cpHf(r), 6) >= nh) return `반기 ${nh}번`;
  if (cpCnt(p, L, cpYr(r), 12) >= ny) return `한 해 ${ny}번`;
  return '';
}
// 앞 앨범에서 쉬는 간격 (가장 짧은 달)보다 당긴 달 수
function cpRush(p, L, e) { let a = p.lr; for (const q of L) if (q !== e && q.r < e.r && (!a || q.r > a[0])) a = [q.r, q.z]; return a ? Math.max(0, a[0] + albSz(a[1]).rest[0] - cpSt(e)) : 0; }
// 이달 쉬는 활동 ('' — 없음). 이 반기에 나왔거나 나올 앨범이 있으면 없다
function cpOff(s, H) { const p = H && H.cp; if (!p) return ''; const h = cpHf(ldCal(s)); return p.off[h] && !cpCnt(p, p.L, h, 6) ? p.off[h] : ''; }

// ── ③ 실무자 추천 (난수) ──
function cpQ(v, sub) { if (v == null) return -1; const i = CBP.lv.filter(x => v >= x).length; return Math.max(0, i - (sub ? 1 : 0)); }
// 그 본부의 실무자: { hd 정하는 사람 [번호, 사업], al [번호, 귀, 대신], mk [번호, 사업, 대신] } (없으면 null)
function cpWhoW(s, k, dv) {
  if (!s.w.C[k]) return { hd: null, al: null, mk: null }; // v411: 이달에 새로 문을 연 회사는 아직 직원 기록이 없다 (그 달 모든 회사의 반기 계획이 건너뛰어졌다)
  const T = b => { const S = ldTops(s, k, b).filter(id => !dv || s.w.P[id].dv === dv)[0]; if (S) return [S, ldSk(s, S, b), 0]; const L = ldMem(s, k, b).filter(id => !dv || s.w.P[id].dv === dv).sort((a, c) => ldSk(s, c, b) - ldSk(s, a, b)); return L.length ? [L[0], ldSk(s, L[0], b), 1] : null; };
  const c = s.w.C[k], h = ldTops(s, k, 'hd').find(id => !dv || s.w.P[id].dv === dv) || c.ceo;
  return { hd: h ? [h, wcoLv(s, h, 'biz'), h === c.ceo ? 1 : 0] : null, al: warOn(wcoSlot(k)) ? T('al') : null, mk: T('mk') };
}
function cpWhoG(s, t, f, dv) {
  const T = j => { const L = coTms(s, t, f, j).filter(y => y.H), y = (dv && L.find(y => dvOfR(t, f, y.R) === dv)) || L.find(y => !dvOfR(t, f, y.R)) || L[0]; return y ? [y.H.id, coHeadLv(y.H), 0] : null; };
  const h = dvHd(s, t, f, dv); return { hd: h ? [h.id, dvHdV(h)] : null, al: T('anr'), mk: T('mkt') };
}
// 컨셉: 알맞은 안이면 요즘 유행 (회사 성향) · 창고에 곡이 많은 컨셉 · 대표 컨셉 쪽 (walbum.js waCands와 같은 무게), 아니면 나이만 보고 아무거나. 팀이 없으면 지난번 컨셉
function cpCon(s, X, q, prev) {
  const g = X.g0, run = c => cRunN(g, c) + (prev === c ? 1 : 0), ok = c => coStkScore(s, g, c) != null && run(c) < C_TIRE_N - 1, K = TRENDS.filter(ok), fit = c => typeof coFitWord === 'function' ? coFitWord(s, g, c) : '';
  if (q < 0) { const c = prev || (g.cRun && g.cRun.c) || g.sig; if (c && fit(c) !== '나이에 안 맞는다') return c; }
  if (!K.length) return g.sig || s.trend;
  if (q >= 0 && !U.chance(CBP.rec[q])) return U.pick(TRENDS.filter(c => fit(c) !== '나이에 안 맞는다'));
  const tp = X.k ? wcoTdM(s, wcoSlot(X.k).n, 'tp') : 1; if (K.includes(s.trend) && U.chance(Math.min(0.9, 0.35 * tp))) return s.trend;
  const own = X.own; return U.wpick(K, c => 1 + Math.min(3, own.filter(z => z.c === c).length) + (c === g.sig ? 1 : 0));
}
// 규모: 지금까지의 셈 그대로 (music.js agSizeAuto · company.js coSizeAuto) — 시작할 달에 맞춰서. 계약 안에 아무것도 안 들어가면 null
function cpSize(s, X, st, L) {
  const dt = st - X.M, F = L.filter(e => e.z === 'full').pop(), l = L[L.length - 1], lf = F ? s.t + F.r - X.M : X.H.lastFull, H = { lastFull: lf, lastSize: l ? l.z : X.H.lastSize }, rem = X.end != null ? X.end - st : null;
  if (X.kd === 'g') { const z = coSizeAuto(s, X.o, coAlbX(s, X.o), { dt, H }); if (rem == null || albLen(z) < rem) return z; const i = agSzMax(rem); return i < 0 ? null : ALB_SZ[i]; }
  if (X.kd === 'me') return agSizeAuto(s, Object.assign({}, X.O, { H, mon: X.mon + dt, rem, dt, debut: false }));
  const a = waAg(s, X.o); return agSizeAuto(s, { ag: a.id, tier: a.t, fans: X.fans, band: X.o.f === 'band', H, mon: X.mon + dt, flops: X.o.aFlops || 0, rem, dt, xw: !a.k ? WAL.xw0 : X.o.f === 'solo' ? WAL.xwS : null });
}
// 앨범이 나온 뒤 다음 기획까지 (규모마다 정한 달 안에서 — 업계는 회사 성향 · 성격)
function cpRest(s, X, z) {
  const r = albSz(z).rest; if (X.kd === 'g') return coCbManual(s, X.t, X.o) ? r[0] : U.int(r[0], r[1]); if (X.kd === 'me') return U.int(r[0], r[1]);
  const C = (X.k ? wcoTdM(s, X.o.ag, 'cb') : 1) * (X.o.ps === 'dil' ? 1.5 : X.o.ps === 'shy' ? 0.6 : 1); return r[0] + Math.min(r[1] - r[0], Math.floor(Math.pow(Math.random(), C) * (r[1] - r[0] + 1)));
}
// 계획을 to달 앞까지 채운다. qa 컨셉 추천의 질 (−1 A&R 팀 없음)
//   저번에 쉬기로 정한 반기는 비워 둔다 (계약 때문에 비었던 반기는 재계약하면 채운다 — sh0)
function cpFill(s, X, to, qa) {
  const p = X.H.cp, sh0 = p.sh, rest = r => p.off[cpHf(r)] && !(sh0 != null && cpHf(r) + 6 > sh0); delete p.sh;
  for (let i = 0; i < 5; i++) {
    const e = p.L[p.L.length - 1], pd = p.pd; delete p.pd;
    let st = pd ? pd.st : e ? e.r + cpRest(s, X, e.z) : p.nx != null ? p.nx : X.rs != null ? X.rs : X.M; st = Math.max(st, X.M);
    if (st >= to) { if (e || pd) p.pd = { st, z: pd ? pd.z : null }; break; }
    let z = (pd && pd.z) || cpSize(s, X, st, p.L); if (z && X.end != null && albLen(z) >= X.end - st) z = cpSize(s, X, st, p.L);
    if (!z) { p.sh = X.end; break; }
    let r = st + albLen(z) + (z === 'ds' && X.kd !== 'g' && !(pd && pd.z) ? CBP.dsx : 0); if (X.end != null && r >= X.end) r = st + albLen(z);
    while (r < to && (rest(r) || cpWhy(X, p, p.L, z, r))) r++;
    if (r >= to) { if (X.end != null && r >= X.end) p.sh = X.end; else p.pd = { st: r - albLen(z), z }; break; }
    p.L.push({ r, z, c: cpCon(s, X, qa, e && e.c), nw: 1 }); p.L.sort((a, b) => a.r - b.r); // 밀려서 빠졌던 안은 사이에 들어가기도 한다
  }
  p.nx = null;
}
// 쉬는 반기의 활동: 알맞은 안이면 팬이 줄고 있으면 유튜브 · 실력이 회사 크기보다 모자라면 연습 · 그 밖은 개인활동
function cpPrM(n) { return n.cp && n.cp.pm ? Math.min(12, n.cp.pm) * (CBP.off.pr - 1) : 0; }
function cpYtD(yt, d) { return yt && d < 1 ? 1 - (1 - d) * CBP.off.yt : d; }
function cpYtF(f, m) { const Y = CBP.off.ytf; return Math.round(Math.min(Y[2] * m, f * Y[0] + Y[1] * m)); }
function cpOffPick(s, X, q) {
  if (q >= 0 && !U.chance(CBP.rec[q])) return U.pick(['pr', 'yt', 'so']);
  if (X.kd === 'w' ? X.o.ph === 'fall' : X.kd === 'g' ? X.fans < (X.o.peakF || 0) * 0.85 : false) return 'yt';
  if (X.kd === 'w' ? X.o.sk < 45 + 6 * waAg(s, X.o).t : X.mon < 36) return 'pr';
  return 'so';
}
function cpOffSet(s, X, q) { const p = X.H.cp, h0 = cpHf(X.M); for (const h of [h0, h0 + 6]) if (cpCnt(p, p.L, h, 6)) delete p.off[h]; else if (!p.off[h] && !(h === h0 && p.h >= h0 - 6 && p.h >= 0)) p.off[h] = cpOffPick(s, X, q); }

// ── ④ 달마다 맨 앞: 계획표를 실제와 맞춘다 ──
function cpSync(s, X) {
  const p = X.H.cp, M = X.M; let e = p.L[0];
  if (X.kd === 'w' && X.o.pm) cpProm(s, X.o, M); // 지난 반기의 활동 기록을 지우기 전에
  p.d = p.d.filter(m => m >= cpYr(M)); for (const h in p.off) if (+h + 6 <= M) delete p.off[h]; if (p.rs != null && p.rs + 6 <= M) delete p.rs;
  if (X.kd === 'w' && cpOff(s, X.H) === 'pr') p.pm = (p.pm || 0) + 1; // 1월의 성장 (npc.js wSingY)이 쓰고 지운다
  if (p.fat && !X.now) p.fat = Math.max(0, p.fat - CBP.rush[0]) || undefined;
  const mv = (d, i) => { for (const q of p.L.slice(i)) q.r += d; };
  if (X.now) {
    if (!e || !e.lk) p.L.unshift(e = { r: X.now.r, z: X.now.z, c: X.now.c, lk: 1 });
    const d = X.now.r - e.r; Object.assign(e, { r: X.now.r, z: X.now.z, c: X.now.c || e.c }); if (d > 0) mv(d, 1);
  } else {
    if (e) { delete e.lk; const d = Math.max(M, p.w || 0) - cpSt(e); if (d > 0) mv(d, 0); } // 만들던 앨범을 접었으면 (lk) 그 앨범을 다시 준비한다
  }
  if (p.w <= M) delete p.w;
  // 밀려서 한도 · 계약을 넘은 것은 뒤에서부터 다음 회의로
  for (let i = 0; i < p.L.length; i++) { const q = p.L[i]; if (!q.lk && cpWhy(X, p, p.L.slice(0, i), q.z, q.r)) { p.L.splice(i--, 1); p.pd = { st: Math.max(cpSt(q), M), z: q.z }; } }
}
// 재계약할 때 약속한 활동 (lead.js hd_renew · ldRenewed — n.pm [무엇, 재계약한 달, 그때 컨셉, 약속한 플레이어의 직업, 회사]): 재계약한 뒤 온전한 두 반기 안에 지켜야 한다
//   정규 · 새 컨셉은 나온 앨범으로, 쉬는 기간 · 개인 활동은 한 반기를 컴백 없이 보냈는지로 본다 (달마다 — 지난 반기의 활동 기록 off를 지우기 전에)
function cpPromEnd(m) { return cpHf(m[1]) + 18; }
function cpProm(s, n, M) {
  const m = n.pm, p = n.cp; if (m.length < 5) { if (M > m[1] + 6) delete n.pm; return; } // 아직 재계약하기 전 (ldRenewed가 다섯 칸으로 고쳐 적는다)
  const H1 = cpHf(m[1]) + 6, R = (n.disc || []).map(D => [D.y * 12 + D.m - 1, D]).filter(e => e[0] > m[1]); let ok = m[0] === 'full' ? R.some(e => e[1].z === 'full') : m[0] === 'con' ? R.some(e => e[1].c !== m[2]) : false;
  if (!ok && (m[0] === 'rest' || m[0] === 'solo') && M % 6 === 0 && M - 6 >= H1 && !R.some(e => e[0] >= M - 6 && e[0] < M) && p.off[M - 6] && (m[0] === 'rest' || p.off[M - 6] === 'so')) ok = true;
  if (!ok && M < cpPromEnd(m)) return;
  delete n.pm; cpTr(p, ok ? CBP.pm[0] : CBP.pm[1]); const t = ldMe(s, m[3]); if (!t || !t.hd || ldKey(s, m[3]) !== m[4]) return;
  const gv = empRep(s, m[3], t, ok ? CBP.pm[2] : CBP.pm[3]); addLog(s, `「${n.n}」${josa(n.n, '과와').slice(n.n.length)} 재계약할 때 한 약속 (${LD_WANT[m[0]]})을 ${ok ? '지켰다' : '지키지 못했다'}. 올해 실적 ${rvG(gv)}.`, 'career');
}
// 몇 달 미룬다 (n달 뒤에 다시)
function cpLate(s, H, n) { const p = H && H.cp; if (p) p.w = ldCal(s) + n; }
// 다음 준비를 시작할 때까지 달 수 (0 — 이달). 계획이 없으면 v 그대로, 잡힌 컴백이 없으면 99 아래의 큰 값
function cpCtr(s, key, v) { return cpMe(s, key) ? cpLeft(s, cpMeH(s, key), 0) + 1 : v; } // 원래 값 (nextCb · nextRel)과 같은 눈금으로
function cpLeft(s, H, v) { const p = H && H.cp; if (!p) return v; const e = p.L[0]; return e ? Math.max(0, cpSt(e) - ldCal(s)) : 24; }
// 이제 만들기 시작할 앨범 (없으면 null). go: 시작한다고 적는다 — 당긴 만큼 피로
function cpDue(s, H) { const p = H && H.cp, e = p && p.L[0]; return e && !e.lk && cpSt(e) <= ldCal(s) && p.hold !== ldCal(s) && !(p.w > ldCal(s)) ? e : null; }
function cpGo(s, H, e) { const p = H.cp, n = cpRush(p, p.L, e); e.lk = 1; if (n) p.fat = Math.min(CBP.rush[1], (p.fat || 0) + n * CBP.rush[0]); return n; }
// 앨범이 나왔다. rest: 다음 기획까지 달 수
function cpDone(s, H, z, rest) {
  const M = ldCal(s), p = H.cp || (H.cp = cpNew()); p.d = p.d.filter(m => m >= cpYr(M)).concat(M); if (p.L[0] && (p.L[0].lk || p.L[0].r <= M)) p.L.shift();
  delete p.off[cpHf(M)]; p.lr = [M, z]; p.nx = M + rest; delete p.pd;
}
function cpNextC(n) { const e = n.cp && n.cp.L[0]; return e && !e.lk ? e.c : null; }
// 업계 가수가 앨범을 냈다 (walbum.js waRelease). adj: 성적에 따라 뒤 컴백을 미루거나 (실패) 당기는 달 — 본부장인 플레이어의 본부 가수는 정한 달 그대로
function cpRelW(s, n, z, adj) {
  if (!n.cp && !wcoOn(s)) return;
  cpDone(s, n, z, n.anx - s.t); const p = n.cp, X = cpWX(s, n); if (!p.L.length || !adj || cpMyHd(s, X.k, wcoGrpDv(s, n))) return;
  if (adj > 0) { for (const e of p.L) e.r += adj; return; }
  const L = p.L.map(e => Object.assign({}, e, { r: e.r + adj })); if (L.every((e, i) => !cpWhy(X, p, L.slice(0, i), e.z, e.r))) p.L = L;
}
// 본부장인 플레이어가 맡은 본부인가
function cpMyHd(s, k, dv) { const j = k && ldMeHd(s, k); return !!j && (ldDvN(k) < 2 || s.tracks[j].dv === dv); }

// ── ⑤ 같은 달 겹침: 같은 본부 (없으면 회사) 가수가 같은 달에 내면 홍보가 나뉘어 느는 팬이 줄어든다. 같은 크기 · 같은 팀 수의 세계 평균 손실을 빼서, 평균만큼 겹치면 1배 ──
function cpOvB(n) { return n < 2 ? 0 : n < 4 ? 1 : n < 7 ? 2 : 3; }
function cpLoss(k) { return CBP.ov[Math.min(k, CBP.ov.length - 1)]; }
function cpOvAvg(s, t, b) { const C = s.w.cov = s.w.cov || {}, v = (C[t] || [])[b]; return b ? v != null ? v : CBP.ov0[t][b] : 0; }
// 업계 회사 k · 본부 dv의 이달 발매 수와 가수 수 (플레이어의 팀도)
function cpOvW(s, k, dv) {
  const D = s.w.C[k].dg || {}, N = ldDvN(k) >= 2, L = ldGrps(s, k).filter(g => !N || D[g.id] === dv), M = ldCal(s);
  return [L.filter(g => g.o ? g.o.relT === s.t || !!(g.o.cb && g.o.cb.t === s.t) || !!(g.o.alb && g.o.alb.sg && g.o.alb.rel <= s.t && g.o.ph !== 'rest') : (H => H.relT === s.t || !!(X => X && X.now && X.now.r <= M)(cpMeX(s, g.id)))(cpMeH(s, g.id))).length, L.length];
}
// 느는 팬에 곱할 값. 업계 발매마다 세계 평균을 조금씩 따라간다
function cpOvM(s, id, k, t) {
  if (!k || !wcoOn(s) || !s.w.C[k]) return 1;
  const dv = ldDvN(k) >= 2 ? (s.w.C[k].dg || {})[id] || 0 : 0, [c, n] = cpOvW(s, k, dv), b = cpOvB(n), l = cpLoss(Math.max(1, c)), a = cpOvAvg(s, t, b);
  if (b && id.slice(0, 3) !== 'me:') { const C = s.w.cov; (C[t] = C[t] || [])[b] = Math.round((a + (l - a) * CBP.em) * 1e5) / 1e5; }
  return 1 - l + a;
}
// 내 회사 그룹 (coAlbum): 같은 본부 그룹의 이달 발매 수로
function cpOvG(s, t, g) {
  const f = coGF(g), dv = dvOfK(t, f, g.id), L = t.groups.filter(x => cpGOn(x) && coGF(x) === f && dvOfK(t, f, x.id) === dv), c = L.filter(x => x === g || x.relT === s.t || x.rel === s.t).length, b = cpOvB(L.length);
  return wcoOn(s) ? 1 - cpLoss(Math.max(1, c)) + cpOvAvg(s, coGrpTier(t, f), b) : 1;
}
// 계획표에서 겹치는 가수 수 { 달: 수 } (XS: 같은 본부의 가수들, LS: 저마다의 앨범 목록)
function cpOvC(LS) { const O = {}; for (const L of LS) for (const e of L) O[e.r] = (O[e.r] || 0) + 1; return O; }
// 겹침 풀기: 이번에 새로 짠 앨범 (nw — 저번 회의에서 정한 것은 그대로 둔다)을 앞뒤 두 달 안의 빈 달로. pf: 풀 가능성
function cpSpread(s, XS, pf, from) {
  const LS = XS.map(X => X.H.cp.L), O = cpOvC(LS);
  for (const m of Object.keys(O).map(Number).sort((a, b) => a - b)) {
    if (m < from) continue;
    for (const X of XS) {
      if (O[m] < 2) break; const L = X.H.cp.L, e = L.find(z => z.r === m && z.nw); if (!e || !U.chance(pf)) continue;
      const i = L.indexOf(e), nx = L[i + 1], r = [1, -1, 2, -2].map(d => m + d).find(r => !O[r] && r - m > -3 && (!nx || r + albSz(e.z).rest[0] <= cpSt(nx)) && !cpWhy(X, X.H.cp, L.filter(z => z !== e), e.z, r) && !cpRush(X.H.cp, L.filter(z => z !== e), { r, z: e.z }));
      if (r != null) { e.r = r; L.sort((a, b) => a.r - b.r); O[m]--; O[r] = 1; }
    }
  }
}

// ── ⑥ 달마다 맨 앞 (game.js tick — 직업 · 회사의 한 달보다 먼저) ──
const CP_ME = ['me:idol', 'me:solo', 'me:band'];
function cpInit(s, X, ag) { const p = X.H.cp; if (p && p.ag === ag) return false; delete X.H.hp; /* v395까지의 '힘을 실을 가수' */ const q = X.H.cp = cpNew(ag); if (p) { q.d = p.d; q.lr = p.lr; if (p.nx != null) q.nx = p.nx; if (X.now && p.L[0] && p.L[0].lk) q.L = [p.L[0]]; } return true; }
// 한 묶음 (본부): 맞추고, 반기 첫 달이거나 새 가수 · 재계약이면 채운다. who(): 실무자. 돌려주는 값: 새로 정한 것이 있나 (0 없음 · 1 몇 팀만 · 2 반기 회의)
function cpUnit(s, XS, ag, half, who) {
  const M = ldCal(s), H = cpHf(M); let W = null, on = half ? 2 : 0; const N = [];
  for (const X of XS) {
    const nw = cpInit(s, X, ag); if (!nw) cpSync(s, X); else if (X.now && !X.H.cp.L.length) X.H.cp.L.push(Object.assign({ lk: 1 }, X.now, { pre: undefined }));
    const p = X.H.cp; if (!nw && !cpCnt(p, p.L, H + 6, 6) && !p.off[H + 6] && !half) p.off[H + 6] = cpOffPick(s, X, 1); // 밀려서 비게 된 다음 반기
    if (!half && !nw && !(p.sh != null && (X.end == null || X.end > p.sh + 3))) continue; // 재계약해서 계약 끝이 늘었다 (쉬는 달에 계약 달 수를 세지 않는 활동은 한두 달씩 밀리기도 한다)
    W = W || who(); on = on || 1; const pd = pdOfX(s, X), qa = pd ? cpQ(pd.v) : W.al ? cpQ(W.al[1], W.al[2]) : -1; cpFill(s, X, H + 12, qa); if (pd) pdPlan(s, X, pd, W.ask ? null : W.hd); /* v405: 전담 프로듀서의 안 */ cpOffSet(s, X, pd || W.al ? qa : 0); p.h = H; if (half && p.tr) p.tr = Math.trunc(p.tr * 0.8); if (X.kd === 'me') p.nt = M + 1; /* 다음 달에 알린다 (cb_note) — 이 팀의 계획을 새로 짠 때만 */ N.push(X);
  }
  if (on && XS.length > 1 && (XS[0].k || XS[0].kd === 'g')) { const h = W.hd ? CBP.fix[0] + CBP.fix[1] * U.clamp(W.hd[1] / 100, 0, 1) : CBP.fix[0], q = W.mk ? CBP.rec[cpQ(W.mk[1], W.mk[2])] : 0; cpSpread(s, half ? XS : N.length ? XS : [], h + (1 - h) * 0.3 * q, M); }
  for (const X of XS) for (const e of X.H.cp.L) delete e.nw;
  return on;
}
function cpOpen(s) {
  if (!npcOn(s) || !s.npc || !s.npc.L || !wcoOn(s)) return;
  const M = ldCal(s), half = M % 6 === 0, B = new Map(), put = (k, dv, X) => { const q = k ? k + '|' + dv : 'x:' + X.key; if (!B.has(q)) B.set(q, { k, dv, L: [] }); B.get(q).L.push(X); };
  const dvw = (k, id) => k && ldDvN(k) >= 2 ? (s.w.C[k].dg || {})[id] || 0 : 0;
  for (const n of s.npc.L) if (NPC_FANM[n.f] && (n.alb || n.anx != null)) { const X = cpWX(s, n); put(X.k, dvw(X.k, n.id), X); }
  for (const key of CP_ME) { const X = cpMeX(s, key); if (X) put(X.k, dvw(X.k, key), X); }
  for (const { k, dv, L } of B.values()) {
    const j = k && cpMyHd(s, k, dv) ? ldMeHd(s, k) : null, my = j && s.tracks[j].hr <= s.t, on = cpUnit(s, L, k, half, () => k ? Object.assign(cpWhoW(s, k, dv), j ? { ask: 1 } : {}) /* v405 ask: 플레이어 · 대표가 창에서 확정한다 */ : { hd: null, al: [null, CBP.lv[0], 0], mk: null });
    if (!my && on === 2 && k) { const P = L.filter(X => (pdOfX(s, X) || {}).id === 'me'); for (const X of P) X.H.cp.hold = M; if (P.length && !hasQd(s, 'cb_half', d => d.j === 'producer')) queueEv(s, 'cb_half', 0, { j: 'producer' }, true); } // v405: 플레이어 프로듀서의 안
    if (my && on === 2) for (const X of L) X.H.cp.hold = M; // 반기 회의 (lead.js hd_meet → cb_half)에서 정한 뒤에 시작한다
    for (const X of L) if (X.kd === 'me') { const p = X.H.cp; if (p.nt && p.nt <= M) { delete p.nt; if (!s.army) /* v462 */ queueEv(s, 'cb_note', 0, { key: X.key }, true); } if (j) delete p.nt; } // 정한 다음 달에 알린다 (플레이어가 그 본부장이면 직접 정했으니 없다)
  }
  if (M % 6 === 1) cpAskMonth(s, B);
  const t = coOn(s) && coT(s); if (t) for (const f of ['music', 'label']) if (t.f[f]) cpOpenCo(s, t, f, half);
}
// 내 회사: 본부마다 안을 짜고, 대표가 직접 보는 본부가 있으면 회의 창 (cb_half)
function cpOpenCo(s, t, f, half) {
  const M = ldCal(s), G = t.groups.filter(g => coGF(g) === f && cpGOn(g)), D = {}; if (!G.length) return;
  for (const g of G) { const d = dvOfK(t, f, g.id); (D[d] = D[d] || []).push(cpGX(s, t, g)); }
  let ask = 0; const au = [];
  for (const d in D) {
    const on = cpUnit(s, D[d], 'co', half, () => Object.assign(cpWhoG(s, t, f, d), cpAuto(s, t, f, d) ? {} : { ask: 1 })); if (!on) continue;
    if (cpAuto(s, t, f, d)) { if (on === 2) au.push([d, D[d]]); } else { ask = Math.max(ask, on); for (const X of D[d]) X.H.cp.hold = M; }
  }
  for (const [d, L] of au) { const n = L.reduce((a, X) => a + cpCnt(X.H.cp, X.H.cp.L, cpHf(M) + 6, 6), 0), C = coCeo(t, f), x = dvHd(s, t, f, d), who = C || !x ? 'CEO' : `${dvBy(t, f, d).n} ${x.name} 본부장`; addLog(s, `${josa(who, '이가')} ${cpHn(cpHf(M) + 6)} 활동 계획을 정했다 (${coGrpWord(t)} ${L.length} · 컴백 ${n}번).`, 'career', f); }
  if (ask && !hasQd(s, 'cb_half', d => d.f === f)) queueEv(s, 'cb_half', 0, { f }, true);
}
// 대표가 창을 보지 않는 본부: 전문 CEO가 맡은 회사 · 본부장에게 맡긴 본부 (본부장이 있을 때만) · 복무 중
function cpAuto(s, t, f, d) { return !!coCeo(t, f) || !!s.army || !!(d && (dvBy(t, f, d) || {}).au && dvHd(s, t, f, d)); }
function cpHn(H) { return `${Math.floor(H / 12)}년 ${H % 12 ? '하' : '상'}반기`; }
// ── ⑦ 플레이어의 팀 · 내 회사 그룹: 계획한 달에 시작한다 ──
function cpMe(s, key) { return !!cpMeOn(s, key) && !!cpMeH(s, key).cp; }
function cpRel(s, key, z, rest) { if (!cpMeOn(s, key)) return; cpDone(s, cpMeH(s, key), z, rest); s.cpq = 1; }
// 쉬는 간격보다 n달 당겼다: 남은 활동이 그만큼 짧아지고 스트레스
function cpRushMe(s, t, n) { if (!n) return; if (t.promo > 0) t.promo = Math.max(0, t.promo - n); addStress(s, Math.min(CBP.rush[1], n * CBP.rush[0])); }
function cpGoG(s, t, g) {
  if (coCbBusy(s, g) || coProjHas(t, g) || coCbSig(s, g)) return; const e = cpDue(s, g); if (!e) return;
  const n = cpGo(s, g, e); if (n && g.promo > 0) g.promo = Math.max(0, g.promo - n); coCbStart(s, g, true);
}
// 앨범이 나온 달에 바로 다음 앨범을 시작하는 경우 · 회의를 마친 뒤 이달부터 시작하는 경우: 창을 닫은 뒤에 (game.js pullNow)
function cpFlush(s) {
  delete s.cpq; const T = s.tracks; if (s.vuq) vuFlush(s);
  if (cpMe(s, 'me:idol') && cpDue(s, T.idol.g) && !T.idol.alb && !hasQ(s, 'idol_cbres')) idolNextComeback(s, T.idol);
  for (const k of ['solo', 'band']) if (cpMe(s, 'me:' + k) && cpDue(s, myAlbH(s, k)) && !(T[k].alb && T[k].alb.at != null)) musAlbMonth(s, k);
  if (coOn(s)) for (const g of coT(s).groups) if (cpGOn(g) && g.cp) cpGoG(s, coT(s), g);
  if (s.cpw) { const L = s.cpw; delete s.cpw; for (const id of L) { const n = npcBy(s, id); if (n && n.cp && !n.alb && n.ph !== 'rest' && cpDue(s, n)) waPlan(s, n, false, cpDue(s, n)); } }
}

// ───── ⑧ 회의 창: 앞으로 열두 달의 계획표 (본부장인 플레이어 · 내 회사 대표가 같이 쓴다) ─────
//   d { f 내 회사 분야 | j 본부장으로 일하는 직업, re 다시 연 창, tab 본부, sel 고른 가수, P { 열쇠: { L, off } } 고치는 중인 안, B 처음 안 }
//   창을 다시 그려도 추천을 다시 뽑지 않는다 (추천은 달 맨 앞 cpOpen에서 한 번 — 여기서는 난수를 쓰지 않는다)
function cbUnits(s, d) {
  if (d.f) {
    if (d.f === 'vidol') { const t = coT(s), F = dvF(t, 'vidol'), A = vuCoL(s, t).filter(X => X.H.cp); return (F ? F.dvs.map(v => v.id) : []).concat('').map(q => ({ id: q, n: q ? dvBy(t, 'vidol', q).n : F ? '본부 없음' : coFName(t, 'vidol'), L: A.filter(X => vuDv(s, X) === q), w: cpWhoG(s, t, 'vidol', q), au: q ? !!dvBy(t, 'vidol', q).au : null, x: q ? dvHd(s, t, 'vidol', q) : null })).filter(u => u.L.length); } // v398
    const t = coT(s), F = dvF(t, d.f), G = t.groups.filter(g => coGF(g) === d.f && cpGOn(g) && g.cp), U = [];
    for (const q of (F ? F.dvs.map(v => v.id) : []).concat('')) { const L = G.filter(g => dvOfK(t, d.f, g.id) === q); if (L.length) U.push({ id: q, n: q ? dvBy(t, d.f, q).n : F ? '본부 없음' : coFName(t, d.f), L: L.map(g => cpGX(s, t, g)), w: cpWhoG(s, t, d.f, q), au: q ? !!dvBy(t, d.f, q).au : null, x: q ? dvHd(s, t, d.f, q) : null }); }
    return U;
  }
  if (d.j === 'producer') return pdUnits(s); // v405 (pdteam.js)
  const t = ldMe(s, d.j), k = t && t.hd ? ldKey(s, d.j) : null; if (!k || !s.w.C[k] || wcoMine(s, k)) return [];
  const N = ldDvN(k) >= 2, L = wcoSlot(k).kd === 'vtuber' ? vuList(s, k).filter(X => X.H.cp && (!N || vuDv(s, X) === t.dv)) : (N ? ldDvGrps(s, k, t.dv) : ldGrps(s, k)).map(g => cpX(s, g.id)).filter(X => X && X.H.cp);
  return L.length ? [{ id: '', n: N ? ldDvNm(k, t.dv) : wcoSlot(k).n, L, w: Object.assign(cpWhoW(s, k, N ? t.dv : 0), { hd: null }), au: null }] : [];
}
function cbDraft(X) { const p = X.H.cp; return { L: p.L.map(e => Object.assign({}, e, e.kp ? { kp: Object.assign({}, e.kp) } : {})), off: Object.assign({}, p.off) }; }
function cbSort(P) { P.L.sort((a, b) => a.r - b.r); }
// 어울리는 컨셉 차례 (난수 없이): 궁합 · 창고 곡 수 · 유행
function cbConL(s, X) { const g = X.g0, own = X.own, v = c => (coStkScore(s, g, c) == null ? -99 : coStkScore(s, g, c)) + 8 * Math.min(3, own.filter(z => z.c === c).length) + (c === s.trend ? 12 : 0); return TRENDS.filter(c => coFitWord(s, g, c) !== '나이에 안 맞는다').sort((a, b) => v(b) - v(a)); }
// 그 반기에 앨범을 하나 더 넣는다: 처음 안에 있던 것부터, 없으면 싱글 → 작은 규모. 간격을 지키는 달 · 안 겹치는 달부터. 못 넣으면 null
function cbAdd(s, d, X, H, O) {
  const p = X.H.cp, P = d.P[X.key], B = d.B[X.key].L.filter(e => !e.lk && cpHf(e.r) === H && !P.L.some(q => q.r === e.r)), L = P.L;
  for (const e of B) if (!cpWhy(X, p, L, e.z, e.r)) return Object.assign({}, e);
  const zs = X.zs || [...new Set((B[0] ? [B[0].z] : []).concat('sg', 'ds'))]; let best = null;
  for (const z of zs) { for (let r = H; r < H + 6; r++) { if (cpWhy(X, p, L, z, r)) continue; const v = cpRush(p, L, { r, z }) * 10 + (O[r] ? 5 : 0) + (r - H); if (!best || v < best.v) best = { v, r, z }; } if (best) break; }
  return best ? { r: best.r, z: best.z, c: (B[0] || {}).c || cbConL(s, X)[0] } : null;
}
function cbSetN(s, d, X, H, n, O) {
  const p = X.H.cp, P = d.P[X.key]; let c = cpCnt(p, P.L, H, 6);
  while (c > n) { const e = P.L.filter(z => !z.lk && cpHf(z.r) === H).pop(); if (!e) break; P.L = P.L.filter(z => z !== e); c--; }
  while (c < n) { const e = cbAdd(s, d, X, H, O); if (!e) return false; P.L.push(e); cbSort(P); c++; }
  if (c) delete P.off[H]; else if (!P.off[H]) P.off[H] = d.B[X.key].off[H] || 'so'; return true;
}
// 고르는 칸 · 버튼 (ui.js): what 'tab' · 'sel' · 'n' · 'c' · 'z' · 'r' · 'off' · 'back' · 'au'
function cbPick(what, id, v) {
  const s = S, ev = s && s.pending; if (!ev || ev.id !== 'cb_half') return; const d = ev.d, Us = cbUnits(s, d), U = Us.find(u => u.id === d.tab) || Us[0]; if (!U) return;
  if (what === 'tab') { d.tab = id; d.sel = null; }
  else if (what === 'sel') d.sel = id;
  else if (what === 'au') { const q = dvBy(coT(s), d.f, U.id); if (q) { if (q.au) delete q.au; else q.au = 1; } }
  else {
    const X = U.L.find(x => x.key === d.sel) || U.L[0], P = X && d.P[X.key]; if (!P) return; const O = cpOvC(U.L.filter(x => x !== X).map(x => d.P[x.key].L)), p = X.H.cp;
    if (what === 'n') { const [H, n] = id.split('|').map(Number); if (!cbSetN(s, d, X, H, n, O)) toast('그 반기에는 더 넣을 수 있는 달이 없어요.'); }
    else if (what === 'off') { const [H, k] = id.split('|'); if (!cpCnt(p, P.L, +H, 6)) P.off[H] = k; }
    else if (what === 'back') { const b = d.B[X.key]; d.P[X.key] = { L: b.L.map(e => Object.assign({}, e)), off: Object.assign({}, b.off) }; }
    else {
      const e = P.L[+id], L = P.L.filter(z => z !== e); if (!e || e.lk) return;
      if (what === 'c' && TRENDS.includes(v)) e.c = v;
      else if (what === 'r') { if (!cpWhy(X, p, L, e.z, +v)) { e.r = +v; cbSort(P); } }
      else if (what === 'z' && ALB_SIZE[v] && !X.zs) { const H = cpHf(e.r), r = [e.r].concat([...Array(6)].map((_, i) => H + i)).find(m => !cpWhy(X, p, L, v, m)); if (r == null) toast(`${albSz(v).name}은 그 반기에 낼 수 있는 달이 없어요.`); else { e.z = v; e.r = r; cbSort(P); } }
    }
    for (const H of [cpHf(X.M), cpHf(X.M) + 6]) if (cpCnt(p, P.L, H, 6)) delete P.off[H]; else if (!P.off[H] && H > cpHf(X.M)) P.off[H] = 'so';
  }
  const el = $('#mcard .m-html'); if (el) { el.innerHTML = EVENTS.cb_half.html(s, d); deIc(el); }
}
// 확정: 고친 안을 가수 기록에. 들어준 요청을 되돌렸으면 사이가 상한다
function cbCommit(s, d) {
  let brk = 0; const W = [], Q = [];
  for (const U of cbUnits(s, d)) for (const X of U.L) {
    const P = d.P[X.key], p = X.H.cp; if (!P) continue;
    for (const e of p.L) if (e.kp && !e.lk && !P.L.some(q => (e.kp.r == null || q.r === e.kp.r) && (e.kp.z == null || q.z === e.kp.z) && (e.kp.c == null || q.c === e.kp.c))) { cpTr(p, CBP.tr.brk); brk++; }
    if (p.rs != null && P.L.some(e => !e.lk && cpHf(e.r) === p.rs)) { cpTr(p, CBP.tr.brk); brk++; delete p.rs; }
    for (const e of P.L) if (e.kp && ['r', 'z', 'c'].some(f => e.kp[f] != null && e.kp[f] !== e[f])) delete e.kp; // 되돌린 약속은 한 번만 센다
    p.L = P.L; p.off = P.off; delete p.pd; delete p.hold; if (X.kd === 'w') W.push(X.key); if (X.kd === 'v') Q.push(X.key);
  }
  s.cpq = 1; if (W.length) s.cpw = W; if (Q.length) s.vuq = Q; return brk;
}
// 본부장인 플레이어가 회의에서 자리를 잃었다 (lead.js hd_meet): 기다리던 계획을 추천대로 — 이달 시작할 앨범 · 단체곡이 밀리지 않게
function cpUnhold(s, k) { const M = ldCal(s), W = [], Q = []; for (const g of ldGrps(s, k)) { const n = g.o; if (n && n.cp && n.cp.hold === M) { delete n.cp.hold; W.push(n.id); } } if (wcoSlot(k).kd === 'vtuber') for (const X of vuList(s, k)) if (X.H.cp && X.H.cp.hold === M) { delete X.H.cp.hold; Q.push(X.key); } for (const key of CP_ME) { const X = cpMeX(s, key); if (X && X.k === k && X.H.cp && X.H.cp.hold === M) delete X.H.cp.hold; } s.cpq = 1; if (W.length) s.cpw = W; if (Q.length) s.vuq = Q; }
function cpTr(p, v) { p.tr = U.clamp((p.tr || 0) + v, -CBP.tr.max, CBP.tr.max) || undefined; }
E({
  id: 'cb_half', cat: '반기 회의', tag: 'career', bg: 'meeting', card: 'cbp-card', keepPop: true,
  title: (s, d) => `${cpHn(cpHf(ldCal(s)))} 활동 계획`,
  cond: s => coOn(s) || pinOn(s) || LD_ALL.some(j => (ldMe(s, j) || {}).hd),
  init(s, d) {
    const Us = cbUnits(s, d).filter(u => d.re || !(d.f && cpAuto(s, coT(s), d.f, u.id))); if (!Us.length) { d.skip = true; return; }
    d.P = {}; d.B = {}; for (const u of cbUnits(s, d)) for (const X of u.L) { d.P[X.key] = cbDraft(X); d.B[X.key] = cbDraft(X); }
    d.tab = Us[0].id; d.sel = null;
  },
  text: () => '',
  html: (s, d) => cbHTML(s, d),
  form: () => [],
  submitT: (s, d) => d && d.j === 'producer' ? '안 올리기' : '계획 확정',
  cancel: (s, d) => { if (!d.re) { d.P = d.B; cbCommit(s, d); if (d.j === 'producer') return pdAnswer(s, d); } return ''; }, cancelT: (s, d) => d.re ? '닫기' : '추천대로 한다', cancelK: (s, d) => d.re ? 'no' : 'mid', // v420: 추천대로 하는 것은 거절이 아니다
  sim: () => ({}),
  submit(s, d) {
    for (const u of cbUnits(s, d)) for (const X of u.L) { const P = d.P[X.key]; if (P) for (let i = 0; i < P.L.length; i++) if (!P.L[i].lk) { const w = cpWhy(X, X.H.cp, P.L.slice(0, i), P.L[i].z, P.L[i].r); if (w) return { err: `${X.n} ${P.L[i].r % 12 + 1}월 · ${w}` }; } }
    const b = cbCommit(s, d), Us = cbUnits(s, d), H = cpHf(ldCal(s)) + 6, n = Us.reduce((a, u) => a + u.L.reduce((q, X) => q + cpCnt(X.H.cp, X.H.cp.L, H, 6), 0), 0), z = Us.reduce((a, u) => a + u.L.length, 0);
    if (d.j === 'producer') return { log: pdAnswer(s, d) }; // v405
    const vt = Us[0] && Us[0].L[0].zs; return { log: `${cpHn(H)} 활동 계획을 정했다. (${vt ? `기수 ${z} · 단체곡 ${n}곡` : `${d.f === 'label' ? '아티스트' : '가수'} ${z}팀 · 컴백 ${n}번`})${b ? ` 들어준 요청을 되돌려 사이가 나빠졌다.` : ''}` };
  },
});
const CB_ZC = { ds: 'z0', sg: 'z1', mini: 'z2', full: 'z3' };
function cbWhoH(s, w, vt) {
  const nm = a => a && a[0] ? U.esc(ldName(s, a[0])) : '', R = [];
  if (w.hd) R.push(`<span>${w.hd[2] ? '대표' : '본부장'} <b>${nm(w.hd)}</b> ${Math.round(w.hd[1])}</span>`);
  if (!vt) R.push(w.al ? `<span>${w.al[2] ? 'A&R' : 'A&R 팀장'} <b>${nm(w.al)}</b> ${Math.round(w.al[1])}</span>` : '<span class="muted">A&R 없음</span>'); R.push(w.mk ? `<span>${w.mk[2] ? '마케터' : '마케팅 팀장'} <b>${nm(w.mk)}</b> ${Math.round(w.mk[1])}</span>` : '<span class="muted">마케팅 없음</span>');
  return R.join('');
}
function cbHTML(s, d) {
  const Us = cbUnits(s, d), u = Us.find(x => x.id === d.tab) || Us[0]; if (!u || !d.P) return '';
  const M = ldCal(s), H0 = cpHf(M), ms = [...Array(12)].map((_, i) => H0 + i), LS = u.L.map(X => (d.P[X.key] || { L: [] }).L), O = cpOvC(LS), sel = u.L.find(X => X.key === d.sel) || u.L[0], ro = d.f && u.id && u.au && u.x;
  const tabs = Us.length > 1 ? `<div class="cbp-tabs">${Us.map(x => { const o = cpOvC(x.L.map(X => (d.P[X.key] || { L: [] }).L)), n = Object.keys(o).filter(m => o[m] > 1).length; return `<button type="button" class="cbp-tab${x === u ? ' on' : ''}" data-cbp="tab" data-id="${x.id}"><b>${U.esc(x.n)}</b><small>${x.au && x.x ? '맡김' : x.L[0].zs ? `기수 ${x.L.length}` : `${x.L.length}팀`}${n ? ` · 겹침 ${n}` : ''}</small></button>`; }).join('')}</div>` : '';
  let h = tabs + `<div class="cbp-who">${Us.length > 1 ? '' : `<b class="cbp-un">${U.esc(u.n)}</b>`}${cbWhoH(s, u.w, !!u.L[0].zs)}${d.f && u.id && u.x ? `<button type="button" class="cbp-au${u.au ? ' on' : ''}" data-cbp="au">${u.au ? '✓ ' : ''}본부장에게 맡기기</button>` : ''}</div>`;
  const y1 = Math.floor(H0 / 12), y2 = Math.floor((H0 + 11) / 12);
  h += `<div class="cbp-w"><table class="cbp-t"><thead><tr><th class="nm">${u.L[0].zs ? '기수' : d.f === 'label' ? '아티스트' : '가수'}</th>${ms.map(m => `<th class="${m < M ? 'past' : ''}${m === H0 + 6 ? ' hf' : ''}${O[m] > 1 ? ' ov' : ''}">${m % 12 + 1}월${O[m] > 1 ? `<i>⚠${O[m]}</i>` : ''}</th>`).join('')}<th class="yr">${y1 === y2 ? `${y1}년` : `${String(y1).slice(2)} · ${String(y2).slice(2)}년`}</th></tr></thead><tbody>`;
  for (const X of u.L) {
    const P = d.P[X.key], p = X.H.cp, dn = p.lr && p.lr[0] >= H0 ? p.lr : null;
    h += `<tr class="${X === sel ? 'on' : ''}" data-cbp="sel" data-id="${U.esc(X.key)}"><td class="nm"><b>${U.esc(X.n)}</b><small>${X.zs ? `${X.L.length}명 · ` : `${Math.floor(X.mon / 12) + 1}년 차 · `}${X.zs ? '구독자 ' : ''}${fmtFans(X.fans)}</small>${(pd => pd ? `<small class="cbp-pd">프로듀서 ${U.esc(pd.nm)}${pd.ov < 1 ? ' · 과중' : ''}</small>` : '')(pdOfX(s, X))}</td>`;
    for (const m of ms) {
      const e = P.L.find(q => q.r === m), pr = P.L.find(q => m >= cpSt(q) && m < q.r), off = cpCnt(p, P.L, cpHf(m), 6) ? '' : P.off[cpHf(m)], cl = [m < M ? 'past' : '', m === H0 + 6 ? 'hf' : '', O[m] > 1 && e ? 'ov' : ''].filter(Boolean).join(' ');
      h += `<td class="${cl}">${e ? `<span class="cbp-c ${CB_ZC[e.z]}${e.lk ? ' lk' : ''}">${e.lk ? '🔒' : ''}${CB_Z[e.z]}<small>${U.esc(e.c || '')}</small></span>` : p.d.includes(m) ? `<span class="cbp-c dn">발매</span>` : pr ? `<span class="cbp-p${pr.lk ? ' lk' : ''}${cpRush(p, P.L, pr) && m < cpSt(pr) + cpRush(p, P.L, pr) ? ' ru' : ''}"></span>` : off ? `<span class="cbp-o">${m === Math.max(cpHf(m), M) ? CB_OFF[off] : ''}</span>` : ''}</td>`;
    }
    h += `<td class="yr">${y1 === y2 ? cpCnt(p, P.L, y1 * 12, 12) : `${cpCnt(p, P.L, y1 * 12, 12)} · ${cpCnt(p, P.L, y2 * 12, 12)}`}</td></tr>`;
  }
  h += '</tbody></table></div>';
  return h + (sel ? cbEdHTML(s, d, u, sel, M, H0, O, ro) : '');
}
function cbEdHTML(s, d, u, X, M, H0, O, ro) {
  const P = d.P[X.key], p = X.H.cp, B = d.B[X.key], own = X.own.length, last = (X.kd === 'me' ? null : (X.o.disc || [])[(X.o.disc || []).length - 1]), pk = last ? (X.kd === 'v' ? last.pk : X.kd === 'g' ? last.peak : (last.s || []).reduce((a, g) => g[4] && (!a || g[4] < a) ? g[4] : a, 0)) : 0;
  let h = `<div class="cbp-ed"><div class="cbp-eh"><b>${U.esc(X.n)}</b>${last ? `<span>저번 ${X.zs ? '단체곡' : '앨범'} ${last.z || last.sz ? CB_Z[albSzK(last.z || last.sz)] + ' · ' : ''}${U.esc(last.c || '')} · ${pk ? `최고 ${pk}위` : '차트 밖'}</span>` : ''}${X.zs ? `<span>${X.L.map(z => U.esc(z.x ? coVName2(z.x) : z.r.vn || z.r.n)).join(' · ')}</span>` : `<span>곡 창고 ${own}곡</span>`}${X.end != null && X.end - M <= 24 ? `<span>계약 ${Math.max(0, X.end - M)}개월 남음</span>` : ''}${p.fat ? `<span class="b">피로 ${p.fat}</span>` : ''}${X.kd === 'w' && X.o.pm ? `<span class="cbp-tg k">약속 · ${LD_WANT[X.o.pm[0]]} (${cpYm(cpPromEnd(X.o.pm) - 1)}까지)</span>` : ''}${JSON.stringify(P) !== JSON.stringify(B) && !ro ? '<button type="button" class="cbp-bk" data-cbp="back">추천대로 되돌리기</button>' : ''}</div>`;
  for (const H of [H0, H0 + 6]) {
    const n = cpCnt(p, P.L, H, 6), lk = cpCnt(p, P.L.filter(e => e.lk), H, 6), can = k => k >= lk && (k <= n || !!cbCan(s, d, X, H, k, O)), its = P.L.map((e, i) => [e, i]).filter(([e]) => cpHf(e.r) === H);
    h += `<div class="cbp-hf"><div class="cbp-hn">${H % 12 ? '하' : '상'}반기<small>${Math.floor(H / 12)}년</small></div><div class="cbp-nb">${(X.lim ? [0, 1] : [0, 1, 2]).map(k => `<button type="button" class="${k === n ? 'on' : ''}" data-cbp="n" data-id="${H}|${k}"${ro || k !== n && !can(k) ? ' disabled' : ''}>${k}</button>`).join('')}<small>번</small></div><div class="cbp-its">`;
    if (!n) h += P.off[H] || H > H0 ? ['pr', 'yt', 'so'].map(k => `<button type="button" class="cbp-ob${P.off[H] === k ? ' on' : ''}" data-cbp="off" data-id="${H}|${k}"${ro ? ' disabled' : ''}>${CB_OFF[k]}</button>`).join('') : '<span class="muted">활동 없음</span>';
    for (const [e, i] of its) {
      const L = P.L.filter(q => q !== e), ru = cpRush(p, L, e), dis = ro || e.lk ? ' disabled' : '', same = B.L.some(q => q.r === e.r && q.z === e.z && q.c === e.c), g0 = X.g0, own1 = c => X.own.filter(z => z.c === c).length;
      h += `<div class="cbp-it">${e.lk ? `<span class="cbp-lk">🔒 ${e.r % 12 + 1}월 · ${albSz(e.z).name} · ${U.esc(e.c || '')}</span>` : `<select data-cbs="c" data-id="${i}"${dis}>${cbConL(s, X).concat(cbConL(s, X).includes(e.c) || !e.c ? [] : [e.c]).map(c => { const w = coFitWord(s, g0, c), o = own1(c); return `<option value="${c}"${c === e.c ? ' selected' : ''}>${c}${w === '잘 어울린다' ? ' ◎' : w === '안 어울린다' ? ' △' : ''}${o ? ` · ${o}곡` : ''}${c === s.trend ? ' · 유행' : ''}</option>`; }).join('')}</select>${X.zs ? '' : `<select data-cbs="z" data-id="${i}"${dis}>${ALB_SZ.map(z => `<option value="${z}"${z === e.z ? ' selected' : ''}>${albSz(z).name}</option>`).join('')}</select>`}<select data-cbs="r" data-id="${i}"${dis}>${[...Array(12)].map((_, j) => H0 + j).filter(m => m >= M).map(m => { const w = m === e.r ? '' : cpWhy(X, p, L, e.z, m), o = (O[m] || 0) - (m === e.r ? 1 : 0); return `<option value="${m}"${m === e.r ? ' selected' : ''}${w ? ' disabled' : ''}>${m % 12 + 1}월${w ? ` · ${w}` : o > 0 ? ' · 겹침' : ''}</option>`; }).join('')}</select>${e.kp ? '<span class="cbp-tg k">약속</span>' : same ? '<span class="cbp-tg">추천</span>' : '<span class="cbp-tg c">변경</span>'}${ru ? `<span class="cbp-tg w">⚡ ${ru}달 당김</span>` : ''}${O[e.r] > 1 ? '<span class="cbp-tg w">⚠ 겹침</span>' : ''}`}</div>`;
    }
    h += '</div></div>';
  }
  return h + '</div>';
}
// k번까지 넣을 수 있나 (안을 건드리지 않고 본다)
function cbCan(s, d, X, H, k, O) { const D = { P: { [X.key]: { L: d.P[X.key].L.slice(), off: Object.assign({}, d.P[X.key].off) } }, B: d.B }; return cbSetN(s, D, X, H, k, O); }
// 지금 준비하는 (시작한) 컴백 — 기획 · 선정 창이 컨셉 · 규모를 읽는다
function cpNow(g) { const e = g && g.cp && g.cp.L[0]; return e && e.lk ? e : null; }
// 회사와의 사이 · 강행 피로가 재계약에 주는 몫
function cpTrP(H) { const p = H && (H.cp || H.plc || H.vu && H.vu.cp); return p ? U.clamp((p.tr || 0) * CBP.tr.k - (p.fat || 0) * 0.002, -0.09, 0.09) : 0; }
function cbNextTxt(s, g) { const p = g.cp, e = p.L[0], o = cpOff(s, g); return `${o ? `쉬는 반기 (${CB_OFF[o]}) · ` : ''}${e ? `다음 ${g.lf ? '앨범' : '컴백'} ${cpYm(e.r)} · ${albSz(e.z).name} · ${e.c || g.sig}` : `잡힌 ${g.lf ? '앨범' : '컴백'} 없음`}`; }
// 활동 계획표 버튼: 내 회사 (그룹 탭 · 본부 탭 · 회의실) · 본부장으로 일하는 직업 창
function cbCoRow(s, t, f) {
  if (!['music', 'label', 'vidol'].includes(f) || !t.f[f] || !(f === 'vidol' ? cbUnits(s, { f }).length : t.groups.some(g => coGF(g) === f && cpGOn(g) && g.cp))) return null; const w = coCeo(t, f) ? 'CEO가 정한다' : s.army ? '군 복무 중' : hasQ(s, 'cb_half') ? '회의가 잡혀 있다' : '';
  return { emo: '🗓️', t: '활동 계획표', h: '', ok: !w, why: w, btn: '열기', run: s => { fireEvent(s, 'cb_half', { f, re: 1 }); return ''; } };
}
function cbHdRow(s, id) { if (id === 'editor') { const r = edRow(s); if (r) return r; } if (id === 'producer') return pinOn(s) && pdUnits(s).length ? actRow({ emo: '🗓️', t: '활동 계획표', h: '', ok: !hasQ(s, 'cb_half'), btn: '열기', run: s => { fireEvent(s, 'cb_half', { j: 'producer', re: 1 }); return ''; } }) : ''; const t = LD_ALL.includes(id) && ldMe(s, id); return t && t.hd && cbUnits(s, { j: id }).length ? actRow({ emo: '🗓️', t: '활동 계획표', h: '', ok: !hasQ(s, 'cb_half'), btn: '열기', run: s => { fireEvent(s, 'cb_half', { j: id, re: 1 }); return ''; } }) : ''; }

// ───── ⑨ 수정 요청 (회의 다음 달) ─────
//   자격: 데뷔 5년 차부터 또는 그 회사 가수 가운데 팬 수 상위 50% (사용자: "연차가 높든 인기가 많든 한 가지는 해야지" · "상위 50%"). 팬 수는 본부가 아니라 회사 전체로 견준다
//   바라는 것은 실제 상황에서 고른다: 비는 반기 · 피로 · 이어지는 같은 컨셉 · 오래 못 낸 정규 · 모자란 곡 · 겹치는 달
//   q { k 'cb' 컴백 · 'rest' 쉬기 · 'c' 컨셉 · 'z' 규모 · 'r' 달, H 반기, m 바꿀 컴백의 달, e 바뀐 뒤 { r, z, c }, w 무게 }
function cpRank(X, XS) { return [XS.filter(q => q.fans > X.fans).length + 1, XS.length]; }
function cpElig(X, XS) { const [r, n] = cpRank(X, XS); return X.mon >= CBP.yr || r <= Math.ceil(n * CBP.top); }
function cpAP(X, XS) { const [r, n] = cpRank(X, XS); return [U.clamp(X.mon / 120, 0, 1), n < 2 ? 1 : 1 - (r - 1) / (n - 1)]; }
function cpMad(X) { const p = X.H.cp; return Math.min(1, ((p.tr || 0) < 0 ? 0.3 : 0) + (!p.lr || X.M - p.lr[0] >= 12 ? 0.4 : 0) + (p.fat || (X.H.aFlops || X.H.flops || 0) >= 2 ? 0.3 : 0)); }
function cpAskP(X, XS) { if (!cpElig(X, XS)) return 0; const [A, P] = cpAP(X, XS), a = CBP.ask; return U.clamp(a[0] + a[1] * A + a[2] * P + a[3] * cpMad(X), a[0], a[4]); }
// 그 회사의 가수 모두 (자격 · 순위)
function cpAll(s, X) {
  if (X.kd === 'v') return vuAll(s, X); // v398
  if (X.kd === 'g') return X.t.groups.filter(g => cpGOn(g) && coGF(g) === X.f).map(g => cpGX(s, X.t, g));
  if (!X.k) return [X]; return ldGrps(s, X.k).map(g => cpX(s, g.id)).filter(Boolean);
}
// 같은 본부의 다른 가수들이 낼 달
function cpMates(s, X) {
  if (X.kd === 'v') return vuAll(s, X).filter(Y => Y.key !== X.key && Y.H.cp && vuDv(s, Y) === vuDv(s, X)).map(Y => Y.H.cp.L); // v398
  if (X.kd === 'g') { const d = dvOfK(X.t, X.f, X.key); return X.t.groups.filter(g => g !== X.o && cpGOn(g) && coGF(g) === X.f && g.cp && dvOfK(X.t, X.f, g.id) === d).map(g => g.cp.L); }
  if (!X.k) return []; const N = ldDvN(X.k) >= 2, D = s.w.C[X.k].dg || {}; return ldGrps(s, X.k).filter(g => g.id !== X.key && (!N || D[g.id] === D[X.key])).map(g => cpX(s, g.id)).filter(x => x && x.H.cp).map(x => x.H.cp.L);
}
function cpReqs(s, X) {
  const p = X.H.cp, M = X.M, h0 = cpHf(M), O = cpOvC(cpMates(s, X)), R = [], add = (k, w, o) => R.push(Object.assign({ k, w }, o)), gap = p.lr ? M - p.lr[0] : 99, own = X.own.length, CL = cbConL(s, X), g = X.g0;
  const yr = p.d.length + p.L.filter(e => e.r < M + 12).length;
  for (const H of [h0, h0 + 6]) {
    if (!cpCnt(p, p.L, H, 6)) { let b = null; for (const z of X.zs || ['sg', 'ds']) { for (let r = H; r < H + 6 && !b; r++) if (!cpWhy(X, p, p.L, z, r) && !O[r] && !cpRush(p, p.L, { r, z })) b = { r, z, c: CL[0] }; if (b) break; } if (b) add('cb', 3 + (gap >= 10 ? 3 : 0), { H, e: b }); continue; }
    const U0 = p.L.filter(e => !e.lk && cpHf(e.r) === H); if (!U0.length) continue;
    if (!p.d.some(m => cpHf(m) === H) && !p.L.some(e => e.lk && cpHf(e.r) === H)) add('rest', p.fat || yr >= 3 ? 4 : 0.5, { H });
    for (const e of U0) {
      const L = p.L.filter(q => q !== e), c2 = CL.find(c => c !== e.c && coStkScore(s, g, c) != null), w = coFitWord(s, g, e.c), lf = X.H.lastFull, fu = lf == null ? X.mon >= 24 : s.t - lf >= 24;
      if (c2 && !cpWhy(X, p, L, e.z, e.r)) /* v401: 그달에 낼 수 없게 된 계획 (계약 만료)에는 묻지 않는다 */ add('c', w === '안 어울린다' || w === '나이에 안 맞는다' || cRunN(g, e.c) >= 2 ? 4 : 1, { H, m: e.r, e: { r: e.r, z: e.z, c: c2 } });
      const i = ALB_SZ.indexOf(e.z), at = z => [e.r, e.r + 1, e.r + 2, e.r - 1].find(r => cpHf(r) === H && !cpWhy(X, p, L, z, r));
      if (X.zs) ; else if (e.z !== 'full' && fu && X.fans >= (X.o.f === 'band' || X.o.kind === 'band' || X.j === 'band' || X.o.lf ? 3e4 : 1e5) && !L.some(q => q.z === 'full')) { const r = at('full'); if (r != null) add('z', 3, { H, m: e.r, e: { r, z: 'full', c: e.c } }); }
      else if (i > 1 && own < albSz(e.z).n - 2) { const z = ALB_SZ[i - 1], r = at(z); if (r != null) add('z', 2, { H, m: e.r, e: { r, z, c: e.c } }); }
      const mv = [1, -1, 2, -2, 3].map(d => e.r + d).find(r => cpHf(r) === H && !O[r] && !cpWhy(X, p, L, e.z, r) && !cpRush(p, L, { r, z: e.z })); if (mv != null) add('r', O[e.r] ? 4 : 0.6, { H, m: e.r, e: { r: mv, z: e.z, c: e.c } });
    }
  }
  return R;
}
// 요청대로 계획을 고친다 (약속으로 적어 둔다)
function cpReqDo(X, q) {
  const p = X.H.cp;
  if (q.k === 'rest') { p.L = p.L.filter(e => e.lk || cpHf(e.r) !== q.H); if (!cpCnt(p, p.L, q.H, 6)) p.off[q.H] = 'so'; p.rs = q.H; delete p.pd; return true; }
  const e0 = q.k === 'cb' ? null : p.L.find(e => e.r === q.m && !e.lk), L = p.L.filter(e => e !== e0); if (q.k !== 'cb' && !e0 || cpWhy(X, p, L, q.e.z, q.e.r)) return false;
  const kp = Object.assign({}, e0 && e0.kp); for (const f of q.k === 'cb' ? ['r', 'z', 'c'] : [q.k]) kp[f] = q.e[f]; if (q.k === 'z' && q.e.r !== q.m && kp.r != null) kp.r = q.e.r;
  p.L = L.concat(Object.assign({}, q.e, { kp })).sort((a, b) => a.r - b.r); delete p.off[q.H]; return true;
}
function cpItT(e) { return `${cpYm(e.r)} · ${albSz(e.z).name} · ${e.c}`; }
function cpReqT(X, q) { const p = X.H.cp, e = q.m != null && p.L.find(z => z.r === q.m); return q.k === 'rest' ? [p.L.filter(z => !z.lk && cpHf(z.r) === q.H).map(cpItT).join(' / '), `${cpHn(q.H)} 쉬기`] : q.k === 'cb' ? [`${cpHn(q.H)} ${X.zs ? '단체곡' : '컴백'} 없음`, cpItT(q.e)] : [e ? cpItT(e) : '', cpItT(q.e)]; }
const CB_RN = { cb: '컴백', rest: '쉬는 기간', c: '컨셉', z: '앨범 규모', r: '나올 달' };
// 말하는 사람: 그 팀의 실제 멤버
function cpSpk(s, X) {
  if (X.kd === 'v') { const z = X.L.slice().sort((a, b) => b.b - a.b)[0]; return !z ? null : z.x ? { id: z.x.id, name: coVName2(z.x) } : { id: z.r.id, name: z.r.vn || z.r.n, w: 1 }; } // v398: 구독자가 가장 많은 멤버가 말한다
  if (X.kd === 'g') { const P = coP(s, X.o.members); return P.find(x => /리더/.test(X.o.pos && X.o.pos[x.id] || '')) || P[0] || null; }
  const id = (X.o.pi || [])[0], x = id && s.people[id], r = id && s.w.P[id]; return x || (r ? { id, name: r.n, w: 1 } : null);
}
const CB_SAY = {
  cb: ['다음 반기에 저희 컴백이 아예 빠져 있던데요? 지금 팬들이 붙는 때인데 반년을 쉬면 흐름이 끊겨요. 무대에 한 번만 세워 주세요.', '쉬면서 연습할 시간을 주신 건 감사한데, 팬들이 오래 기다릴까 봐 마음이 쓰여서요. 무리하지 않는 선에서 한 번만 넣어 주실 수 있을까요?'],
  rest: ['솔직히 말씀드릴게요. 거의 못 쉬고 달려서 멤버들 목도 체력도 한계예요. 이번엔 빼고 숨 좀 돌리게 해 주세요.', '무대에 서고 싶지만, 이대로 바로 들어가면 만족스러운 앨범을 못 낼 것 같아요. 한 반기만 쉬면서 정비하고 싶습니다.'],
  c: ['계속 같은 옷만 입으면 질려 해요. 이번엔 분위기를 한 번 바꿔 보고 싶어요!', '멤버들 음색이나 팬들 반응을 보면 이쪽이 훨씬 잘 어울릴 것 같아요. 컨셉을 한 번만 다시 봐 주실 수 있을까요?'],
  z: ['저희끼리 이야기해 봤는데, 이번 앨범은 크기를 바꾸는 게 맞는 것 같아요. 제대로 해 보고 싶습니다.', '곡 상황을 보니 지금 잡힌 크기는 저희한테 안 맞는 것 같아요. 바꿔 주시면 완성도를 더 높일 수 있을 것 같습니다.'],
  r: ['그 달은 저희한테 안 좋은 것 같아요. 준비는 맞출 테니까 달을 옮겨 주시면 안 될까요?', '그때는 연습 시간이나 홍보가 빠듯할 것 같아요. 조금만 옮겨 주시면 라이브를 훨씬 좋게 준비할 수 있습니다.'],
};
// 회의 다음 달 (2월 · 8월): 업계는 본부장이 바로 정하고, 플레이어가 정하는 본부는 창으로
function cpAskOne(s, XS, all) {
  const C = XS.filter(X => X.kd !== 'me' && !X.me && X.H.cp && !(X.kd === 'w' && X.o.ph === 'rest')).map(X => ({ X, p: cpAskP(X, all) })).filter(c => c.p > 0 && U.chance(c.p)).map(c => { const R = cpReqs(s, c.X); c.q = R.length ? U.wpick(R, z => z.w) : null; const [A, P] = cpAP(c.X, all); c.v = 0.35 * A + 0.35 * P + 0.3 * cpMad(c.X); return c; }).filter(c => c.q);
  return C.sort((a, b) => b.v - a.v)[0] || null;
}
// 본부장이 알아서 (업계 · 맡긴 본부): 들어줄 가능성 → 아니면 설득 → 거절. pv 설득 실력
function cpAskAuto(s, X, q, all, pv) {
  const [A, P] = cpAP(X, all), D = cpMad(X), O = cpOvC(cpMates(s, X)), p = X.H.cp, V = U.clamp(pv / 100, 0, 1), good = q.w >= 3 ? 1 : 0, ov = q.e && O[q.e.r] ? 1 : 0, T = CBP.tr, S1 = CBP.say;
  if (U.chance(U.clamp(0.35 + 0.15 * A + 0.15 * P + 0.15 * D + 0.15 * good - 0.25 * ov, 0.1, 0.85)) && cpReqDo(X, q)) { cpTr(p, T.ok); return 'ok'; }
  if (U.chance(0.3 + 0.6 * V)) { if (U.chance(U.clamp(S1[0] + S1[1] * V - S1[2] * D, S1[3], S1[4]))) return 'say'; cpTr(p, T.bad); return 'bad'; }
  cpTr(p, T.no[0] + Math.round(T.no[1] * V)); return 'no';
}
function cpAskMonth(s, B) {
  for (const { k, dv, L } of B.values()) {
    if (!k || L.length < 1) continue; const all = ldGrps(s, k).map(g => cpX(s, g.id)).filter(X => X && X.H.cp), c = cpAskOne(s, L, all); if (!c) continue;
    if (cpMyHd(s, k, dv)) queueEv(s, 'cb_ask', 0, { key: c.X.key, q: c.q, j: ldMeHd(s, k) }, true); else cpAskAuto(s, c.X, c.q, all, cpPersLv(s, k, dv));
  }
  if (coOn(s)) cpAskCo(s, coT(s));
}
function cpPersLv(s, k, dv) { const c = s.w.C[k], h = ldTops(s, k, 'hd').find(id => !dv || s.w.P[id].dv === dv) || c.ceo; return h ? wcoLv(s, h, 'pers') : 0; }
// 내 회사: 본부마다 한 팀, 회사 전체로 두 팀까지 (맡긴 본부의 요청도 센다)
function cpAskCo(s, t) {
  const C = [], G = {};
  for (const f of ['music', 'label', 'vidol']) { // v398: 버츄얼 기수도
    if (!t.f[f]) continue; const D = {}; G[f] = f === 'vidol' ? vuCoL(s, t).filter(X => X.H.cp) : t.groups.filter(g => cpGOn(g) && coGF(g) === f && g.cp).map(g => cpGX(s, t, g)); for (const X of G[f]) { const d = dvOfK(t, f, X.id || X.key); (D[d] = D[d] || []).push(X); }
    for (const d in D) { const c = cpAskOne(s, D[d], G[f]); if (c) C.push(Object.assign(c, { d, f })); }
  }
  t.askN = [ldCal(s), Math.min(C.length, CBP.co)]; // v397: 크리에이터의 요청과 합쳐서 센다 (policy.js pvAskCo)
  for (const c of C.sort((a, b) => b.v - a.v).slice(0, CBP.co)) {
    if (!cpAuto(s, t, c.f, c.d)) { queueEv(s, 'cb_ask', 0, { key: c.X.key, q: c.q, f: c.f }, true); continue; }
    const x = dvHd(s, t, c.f, c.d), C1 = coCeo(t, c.f), T = cpReqT(c.X, c.q), r = cpAskAuto(s, c.X, c.q, G[c.f], C1 ? (y => y ? lv(y, 'pers') : 0)(ceoP(s, C1)) : x ? lv(x, 'pers') : 0);
    addLog(s, `「${c.X.n}」${josa(c.X.n, '이가').slice(c.X.n.length)} ${josa(c.X.zs && c.q.k === 'cb' ? '단체곡' : CB_RN[c.q.k], '을를')} 바꿔 달라고 했다. ${josa(C1 || !x ? 'CEO' : `${x.name} 본부장`, '이가')} ${r === 'ok' ? `들어줬다 (${T[1]}).` : '계획대로 하기로 했다.'}`, 'career', c.f);
  }
}
E({
  id: 'cb_ask', cat: '수정 요청', tag: 'career', bg: 'meeting',
  title: (s, d) => `${d.n} · ${d.vt && d.q.k === 'cb' ? '단체곡' : CB_RN[d.q.k]}`,
  init(s, d) {
    const X = cpX(s, d.key), ok = X && X.H.cp && (d.f ? coOn(s) && (X.kd === 'g' || !!X.f) : (t => t && t.hd && ldKey(s, d.j) === X.k)(ldMe(s, d.j))); if (!ok) { d.skip = true; return; }
    d.n = X.n; d.T = cpReqT(X, d.q); const sp = cpSpk(s, X); d.sp = sp && sp.name; if (sp && !sp.w) d.x = sp.id; d.i = hashN(d.key + X.M) % 2;
    const all = cpAll(s, X), [r, n] = cpRank(X, all); d.r = r; d.m = n; d.y = Math.floor(X.mon / 12) + 1; d.fn = X.fans; d.vt = X.zs ? 1 : 0; d.ov = d.q.e && cpOvC(cpMates(s, X))[d.q.e.r] ? 1 : 0;
  },
  text: (s, d) => `${d.y}년 차 · ${d.vt ? '구독자' : '팬'} ${fmtFans(d.fn)} · 회사 ${d.m}${d.vt ? '기수' : '팀'} 가운데 ${d.r}위\n\n지금  ${d.T[0]}\n요청  ${d.T[1]}${d.ov ? ' · 겹침' : ''}\n\n${d.sp ? `${d.sp}: ` : ''}"${(d.vt ? VU_SAY : CB_SAY)[d.q.k][d.i]}"`,
  ch(s, d) {
    const X = cpX(s, d.key); if (!X || !X.H.cp) return [{ t: '확인', f: () => '' }]; const p = X.H.cp, V = lv(me(s), 'pers') / 100, T = CBP.tr, S1 = CBP.say, nm = `「${X.n}」`, bd = v => { const x = d.x && s.people[d.x]; if (x) bond(s, x, v); };
    return [
      { t: '들어준다', f: s => { const X = cpX(s, d.key); if (!X || !cpReqDo(X, d.q)) return '그 사이 일정이 바뀌어 들어줄 수 없게 됐다.'; cpTr(X.H.cp, T.ok); bd(3); return `${nm} 요청대로 바꿨다. ${d.T[1]}.`; } },
      { t: '설득한다', h: has(me(s), 'pers') ? `화술 ${lvi(me(s), 'pers')}` : '', f: s => { const X = cpX(s, d.key); if (!X) return ''; const ok = U.chance(U.clamp(S1[0] + S1[1] * V - S1[2] * cpMad(X), S1[3], S1[4])); if (has(me(s), 'pers')) useSkill(s, me(s), 'pers', ok ? 0.5 : 0.25); if (!ok) { cpTr(X.H.cp, T.bad); bd(-1); } return ok ? `${nm} 설득에 성공했다. 계획은 그대로다.` : `${nm} 설득하지 못했다. 계획은 그대로지만 서운해한다.`; } },
      { t: '거절한다', no: 1, f: s => { const X = cpX(s, d.key); if (!X) return ''; cpTr(X.H.cp, T.no[0] + Math.round(T.no[1] * V)); bd(-3); return `${nm} 요청을 거절했다.`; } },
    ];
  },
});

// ───── ⑩ 다음 반기 계획 (플레이어가 회사 소속 가수일 때 — 본부장이 정한 다음 달) ─────
// 사용자: "본부장이 결정한 다음달에 다음 반기 계획 이벤트가 뜨고 그 창에서 즉시 수정 요청이 가능한 식으로"
function cbNoteQ(s, X) {
  const p = X.H.cp, M = X.M, h0 = cpHf(M), CL = cbConL(s, X), R = [], O = cpOvC(cpMates(s, X));
  for (const H of [h0, h0 + 6]) {
    if (!cpCnt(p, p.L, H, 6)) { for (const z of X.zs || ['ds', 'sg', 'mini']) { const r = [0, 1, 2, 3, 4, 5].map(i => H + i).find(r => !cpWhy(X, p, p.L, z, r) && !O[r]); if (r != null) R.push({ k: 'cb', H, e: { r, z, c: CL[0] } }); } continue; }
    const L0 = p.L.filter(e => !e.lk && cpHf(e.r) === H); if (!L0.length) continue;
    if (!p.d.some(m => cpHf(m) === H) && !p.L.some(e => e.lk && cpHf(e.r) === H)) R.push({ k: 'rest', H });
    for (const e of L0) {
      const L = p.L.filter(q => q !== e);
      for (const c of CL.filter(c => c !== e.c).slice(0, 3)) R.push({ k: 'c', H, m: e.r, e: { r: e.r, z: e.z, c } });
      for (const z of X.zs || ALB_SZ) if (z !== e.z) { const r = [0, 1, -1, 2].map(i => e.r + i).find(r => cpHf(r) === H && !cpWhy(X, p, L, z, r)); if (r != null) R.push({ k: 'z', H, m: e.r, e: { r, z, c: e.c } }); }
      for (const r of [-2, -1, 1, 2].map(i => e.r + i)) if (cpHf(r) === H && !cpWhy(X, p, L, e.z, r)) R.push({ k: 'r', H, m: e.r, e: { r, z: e.z, c: e.c } });
    }
  }
  return R;
}
function cbNoteP(s, X, all, q, hd) {
  const [A, P] = cpAP(X, all), a = CBP.me, x = hd && s.people[hd], R = x ? U.clamp(x.aff / 100, 0, 1) : 0.5, O = cpOvC(cpMates(s, X)), nov = q.e && O[q.e.r] && !(q.m != null && O[q.m]) ? 1 : 0;
  return U.clamp(a[0] + a[1] * A + a[2] * P + a[3] * R + a[4] * lv(me(s), 'pers') / 100 + (X.key === 'me:band' && bandSpec(X.o, 'say') ? BAND_SPEC_SAY : 0) - a[5] * nov - (X.zs ? 0.05 : 0), a[6], a[7]); // v398: 기수 모두의 일이라 조금 덜
}
E({
  id: 'cb_note', cat: '회사 소식', tag: 'career', bg: 'meeting', card: 'cbn-card', keepPop: true,
  title: (s, d) => `${cpHn(d.H)} 활동 계획`,
  init(s, d) {
    const X = cpMeX(s, d.key); if (!X || !X.H.cp) { d.skip = true; return; } const N = X.k && ldDvN(X.k) >= 2, dv = N ? (s.w.C[X.k].dg || {})[X.id || X.key] || 0 : 0, w = X.k ? cpWhoW(s, X.k, dv) : null;
    d.H = cpHf(X.M) + 6; d.n = X.n; d.ag = X.ag || X.o.agN; d.vt = X.zs ? 1 : 0; d.dn = N ? ldDvNm(X.k, dv) : ''; d.hd = w && w.hd ? w.hd[0] : null; d.hn = d.hd ? ldName(s, d.hd) : ''; d.hj = d.hd && ldTops(s, X.k, 'hd').includes(d.hd) ? '본부장' : '대표';
    const all = cpAll(s, X), [r, n] = cpRank(X, all); d.r = r; d.m = n; d.y = Math.floor(X.mon / 12) + 1; d.fn = X.fans; d.ok = cpElig(X, all) && X.H.cp.ask !== cpHf(X.M) ? 1 : 0; d.Q = cbNoteQ(s, X).map(q => Object.assign(q, { p: Math.round(cbNoteP(s, X, all, q, d.hd) * 100) / 100 }));
  },
  text(s, d) {
    const X = cpMeX(s, d.key); if (!X || !X.H.cp) return ''; const p = X.H.cp, ln = H => { const L = p.L.filter(e => cpHf(e.r) === H), dn = p.d.filter(m => cpHf(m) === H).length; return `${cpHn(H)}  ${L.length || dn ? [dn ? `발매 ${dn}번` : '', ...L.map(e => `${e.r % 12 + 1}월 ${albSz(e.z).name} · ${e.c || ''}${e.lk ? ' (제작 중)' : ''}`)].filter(Boolean).join(' / ') : `쉬는 반기 · ${CB_OFF[p.off[H]] || '활동 없음'}`}`; };
    return `${[d.ag, d.dn, d.hn ? `${d.hn} ${d.hj}` : ''].filter(Boolean).join(' · ')}\n${d.vt ? `${d.n} ·` : `「${d.n}」`} ${d.y}년 차 · ${d.vt ? '구독자' : '팬'} ${fmtFans(d.fn)} · 회사 ${d.m}${d.vt ? '기수' : '팀'} 가운데 ${d.r}위\n\n${ln(d.H - 6)}\n${ln(d.H)}`;
  },
  form(s, d) {
    const F = [{ type: 'head', label: d.ok ? '수정 요청' : `수정 요청 · 데뷔 5년 차부터 또는 회사 ${d.vt ? '구독자' : '팬 수'} 상위 50%`, grid: 'g4' }, { k: 'q', type: 'radio', v: '-', on: true, label: '요청하지 않는다' }]; let g = '';
    d.Q.forEach((q, i) => { const k = q.k + '|' + (q.m || q.H); if (k !== g) { g = k; F.push({ type: 'head', label: q.k === 'cb' ? `${cpHn(q.H)} · ${d.vt ? '단체곡을 내고 싶다' : '컴백하고 싶다'}` : q.k === 'rest' ? `${cpHn(q.H)} · 쉬고 싶다` : `${q.m % 12 + 1}월 ${d.vt ? '단체곡' : '컴백'} · ${CB_RN[q.k]}`, grid: 'g4' }); }
      F.push({ k: 'q', type: 'radio', v: String(i), dis: !d.ok, label: q.k === 'cb' ? `${q.e.r % 12 + 1}월 ${albSz(q.e.z).name} · ${q.e.c}` : q.k === 'rest' ? (d.vt ? '단체곡을 쉰다' : '컴백을 쉰다') : q.k === 'c' ? q.e.c : q.k === 'z' ? albSz(q.e.z).name : `${q.e.r % 12 + 1}월`, sub: d.ok ? `받아들여질 가능성 ${fmtPct(q.p)}` : '', sub2: q.k === 'z' && q.e.r !== q.m ? `${q.e.r % 12 + 1}월 발매` : '' }); });
    return F;
  },
  submitT: () => '확인',
  sim: () => ({ q: '-' }),
  submit(s, d, v) {
    const X = cpMeX(s, d.key), q = v && v.q !== '-' && d.ok ? d.Q[+v.q] : null; if (!X || !X.H.cp || !q) return { log: '' };
    X.H.cp.ask = cpHf(X.M); const x = d.hd && s.people[d.hd], ok = U.chance(q.p) && cpReqDo(X, q); if (x) bond(s, x, ok ? 4 : -4); if (has(me(s), 'pers')) useSkill(s, me(s), 'pers', 0.25);
    const who = d.hn ? `${d.hn} ${d.hj}` : '회사', T = q.k === 'rest' ? `${cpHn(q.H)} 쉬기` : cpItT(q.e); s.cpq = 1;
    return { log: `${josa(who, '이가')} 수정 요청을 ${ok ? `받아들였다. ${T}.` : '거절했다. 계획은 그대로다.'}` };
  },
});
// 백과사전 (회사 대표 · 직원 직업 · 아이돌 · 솔로 가수 · 밴드 멤버 — ui.js dxBox)
const CB_SD = [
  ['반기 회의', '1월과 7월에 가수마다 앞으로 열두 달의 컴백을 정한다. 본부마다 본부장이, 본부가 없으면 대표가 정한다. 새로 데뷔했거나 회사를 옮긴 가수는 바로 다음 달에 정한다. 회의가 없는 달에도 계획표를 다시 열어 아직 만들기 시작하지 않은 컴백을 고칠 수 있다'],
  ['컴백 횟수', '한 반기에 두 번, 한 해 (1~12월)에 세 번까지. 실제로 나온 달로 세고, 지금 만드는 앨범과 데뷔 앨범도 센다'],
  ['고를 수 있는 달', '만드는 데 걸리는 기간 (디지털 싱글 3달 · 싱글 5달 · 미니 6달 · 정규 7달) 뒤부터. 한 가수가 한 번에 만드는 앨범은 하나고, 다음 앨범은 앞 앨범이 나온 달부터 만들 수 있다. 전속 계약이 끝나는 달부터는 낼 수 없다'],
  ['추천', '컨셉과 규모는 A&R 팀장이, 달은 마케팅 팀장이 추천한다. 실력이 높을수록 형편에 맞는 안을 낸다. 팀장이 없으면 가장 잘하는 팀원이 대신하고, 팀이 없으면 지난번과 같게 채운다. 사업이 높은 본부장일수록 겹치는 달을 잘 푼다'],
  ['같은 달 겹침', '같은 본부 (없으면 회사) 가수가 같은 달에 앨범을 내면 홍보가 나뉘어 느는 팬이 준다. 두 팀이면 12%, 세 팀이면 24%, 네 팀부터 30%. 업계가 평균만큼 겹치는 몫은 빼고 센다'],
  ['당긴 컴백', '쉬는 간격 (디지털 싱글 · 싱글 1달 · 미니 2달 · 정규 4달)보다 일찍 다음 앨범을 만들기 시작하면 앞 앨범 활동이 그만큼 짧아지고 멤버들이 지친다. 피로는 앨범을 만들지 않는 달에 풀린다'],
  ['밀림', '곡이 모자라거나 준비를 미루거나 활동을 쉬면 그 컴백과 뒤 컴백이 함께 밀린다. 횟수를 넘기게 되면 맨 뒤 컴백이 다음 회의로 넘어간다'],
  ['쉬는 반기', `컴백이 없는 반기에는 셋 가운데 하나를 한다. 연습은 특기가 ${Math.round((CBP.off.pr - 1) * 100)}% 더 빨리 늘고, 유튜브는 팬이 덜 떠나고 조금 늘고, 개인활동은 행사 · 광고 수입이 ${Math.round((CBP.off.so - 1) * 100)}% 늘고 개인 일이 더 자주 온다. 밀려서 비게 된 반기에는 하지 않는다`],
  ['수정 요청', '회의 다음 달에 가수가 계획을 바꿔 달라고 하기도 한다. 데뷔 5년 차부터 또는 팬 수가 회사 가수 가운데 상위 50%에 드는 가수만 한다. 본부마다 한 팀, 내 회사는 모두 두 팀까지'],
  ['회사와의 사이', '요청을 들어주면 좋아지고, 거절하면 나빠진다. 설득에 성공하면 그대로다. 화술이 높을수록 거절해도 덜 나빠진다. 들어준 것을 나중에 되돌리면 크게 나빠진다. 재계약할 가능성이 9%p까지 오르내린다'],
  ['재계약 때의 약속', '바라는 활동을 약속하고 재계약했으면 그 뒤 온전한 두 반기 안에 지켜야 한다. 지키면 사이와 본부장의 올해 실적이 오르고, 어기면 내린다'],
  ['본부장에게 맡기기', '내 회사는 계획표에서 본부마다 켜고 끈다. 켜면 그 본부는 회의와 수정 요청을 본부장이 알아서 한다. 앨범 기획과 곡 선정은 그대로 대표가 한다'],
];
// 계획표의 앨범을 만드는 도중 규모가 바뀌었을 때 (곡이 모자라 줄임 · 회의에서 바꿈): 한도 · 계약 안에서 나올 달. left: 지금부터 나올 때까지 달 수
function cpRelIn(s, H, left) {
  const p = H && H.cp; if (!p) return left; const M = ldCal(s); let n = left;
  const over = r => p.d.filter(m => cpHf(m) === cpHf(r)).length >= CBP.nh || p.d.filter(m => cpYr(m) === cpYr(r)).length >= CBP.ny; while (over(M + n) && n < left + 12) n++; return n;
}
function cpKeep(s, H, a) { if (H && H.cp && a.sz && !a.len) { const n = cpRelIn(s, H, albLen(a.sz)); if (n !== albLen(a.sz)) a.len = n; } return a; }
