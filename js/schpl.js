// ───── v428 (14-9): 입학 정책 · 예산 승인 · 교장과 이사장의 사이 (기획-v428.md) ─────
// 사용자 (2026-12-24): "세계 학교도 나랑 똑같이" · "경영 시뮬레이션 시스템을 모티브로 학교 운영을 디테일하게 (교장 · 이사장 기준)". 이사장이 추천이나 예산을 받아 주지 않을 확률은 5~25% (보통 10%쯤)
// 학교 기록 (s.w.S[id])의 새 칸:
//   sr { 학과: 선발 규정 } (없으면 지금까지처럼 — 외고 · 상업고는 학업, 나머지는 등급대로) · ds { 학과: 모집 인원 } (없으면 sz를 몫대로) · cs 한 반 인원 · sz 한 학년 모집 인원 (늘 ds의 합)
//   nx { sr, ds, cs } 다음 입학 요강 (9월 1일에 옮기고 지운다 — 플레이어 교장이 입학 탭에서 고친 것) · co { 입학한 해: [모집 인원, 반 수] } 세 해치 · plb 요강을 정한 교장
//   bd { sj 장학금, fc 시설, op 운영 } 승인된 올해 예산 (0~4) · bn 다음 해 예산안 (플레이어 교장) · rl 교장과 이사장의 사이 (0~100, 없으면 처음 값) · f0 지난 2월 명성
//   ad[학과][5] 그 입시의 선발 규정 (school.js) / 세계 칸 s.w.pgy 요강을 정한 해 · s.w.bdy 예산을 정한 해
// 입학 요강은 9월에 정해진다: 중3이 9 · 10월에 지원서를 내고 11월에 입시를 치르는 동안 바뀌지 않게. 이미 다니는 학년의 반은 그대로
// SCH_SR 선발 규정: sk 지금 실력 · tl 재능 · ac 학업 · mx 종합 (점수는 school.js schScore)
const SCH_SR = { sk: '지금 실력', tl: '재능', ac: '학업', mx: '종합' }, SCH_SRO = ['sk', 'tl', 'ac', 'mx'];
// SCH_PL: mn 학과마다 적어도 · st 한 번에 · cs 고를 수 있는 한 반 인원 · up 경쟁이 이만큼 세면 모집을 늘린다 (ag · td는 더 쉽게) · lo 합격자가 정원의 이만큼이 안 되면 줄인다 · mx 한 반이 정한 인원의 이만큼까지
const SCH_PL = { mn: 15, st: 5, cs: [15, 20, 25, 30], up: 3.5, upT: { ag: 2.8, td: 3.1 }, lo: 0.8, mx: 1.2 };
// SCH_BD 예산 항목 (v431 연구 · v432 연수 · 급식 · v433 홍보가 여기에 더해진다): n 이름 · L 단계 이름
//   sj 장학금 규모 (SCH_SJ.m) · fc 한 해에 교실을 짓고 올리는 데 쓸 수 있는 돈 (만 원 — 쓴 만큼만 나간다) · op 운영비의 배수, opm 수업 배율 (갈수록 덜 — 돈만으로 앞서지 않게)
//   dm 기숙사 운영비의 배수 (기숙사가 있는 학교만 — 없으면 늘 2) · pb 입학 홍보 (한 해 — 네 단계). v433 (schdm.js)
//   rs 연구 예산 (만 원 — 한 해, 빠르기는 schrs.js RS.sp). v431 · tr 방학 연수 (한 해) · ml 급식 (학생 한 명) · mt 시설 관리 (교실 하나). v432 (schlf.js)
const SCH_BD = {
  sj: { n: '장학금', L: ['없음', '낮음', '보통', '높음', '매우 높음'] },
  fc: { n: '시설', L: ['없음', '낮음', '보통', '높음', '매우 높음'], w: [0, 5000, 10000, 20000, 35000] },
  op: { n: '운영', L: ['최소', '절약', '보통', '넉넉', '최고'], w: [0.8, 0.9, 1, 1.12, 1.25], m: [0.94, 0.97, 1, 1.02, 1.035] },
  rs: { n: '연구', L: ['없음', '낮음', '보통', '높음', '매우 높음'], w: [0, 1500, 3000, 5500, 9000] },
  tr: { n: '방학 연수', L: ['없음', '낮음', '보통', '높음', '매우 높음'], w: [0, 1000, 2000, 3500, 6000] },
  ml: { n: '급식', L: ['최소', '절약', '보통', '좋음', '최고'], w: [35, 48, 60, 78, 100] },
  mt: { n: '시설 관리', L: ['최소', '절약', '보통', '꼼꼼히', '최고'], w: [25, 60, 100, 150, 210] },
  dm: { n: '기숙사', L: ['최소', '절약', '보통', '넉넉', '최고'], w: [0.7, 0.85, 1, 1.18, 1.38] },
  pb: { n: '입학 홍보', L: ['안 함', '소규모', '일반', '대규모'], w: [0, 700, 1500, 3500] },
};
const SCH_BDO = Object.keys(SCH_BD); function schBdK(sc) { return sc.dm ? SCH_BDO : SCH_BDO.filter(k => k !== 'dm'); } // v433: 그 학교에 있는 항목
// SCH_BDP 깎일 확률: b 바탕 · lo · hi 끝 · hiT 성향마다 (단계 합이 보통을 넘을 때) · loT (아닐 때) · fm 명성 1점 · rl 사이 (끝에서 끝까지의 반) · w 형편이 빠듯하거나 예상 적자 · r 넉넉 · u 두 단계 넘게 늘림
//   cut 성향마다 먼저 깎는 항목
// v435: 이사장이 맡긴 방향에 따라 세계 교장이 더하고 빼는 예산 단계
const SCH_GOB = { fm: { rs: 1, pb: 1 }, fi: { fc: -1, pb: -1, op: -1 }, ind: { sj: 1, tr: 1 } };
const SCH_BDP = {
  b: 0.1, lo: 0.05, hi: 0.25, hiT: { lo: 0.05, sf: 0.03, st: 0.02, lg: -0.01, tr: -0.02, ql: -0.02, ag: -0.03 }, loT: { lo: -0.02, sf: -0.02 }, fm: 0.01, rl: 0.05, w: 0.04, r: -0.02, u: 0.02,
  cut: { lo: ['pb', 'fc', 'dm', 'rs', 'ml', 'tr', 'sj', 'mt', 'op'], sf: ['pb', 'fc', 'op', 'rs', 'dm', 'sj', 'tr', 'ml', 'mt'], st: ['mt', 'tr', 'rs', 'dm', 'ml', 'op', 'sj', 'fc', 'pb'], ag: ['mt', 'sj', 'op', 'ml', 'tr', 'dm', 'pb', 'fc', 'rs'], ql: ['pb', 'sj', 'ml', 'fc', 'op', 'rs', 'tr', 'mt', 'dm'], tr: ['fc', 'mt', 'pb', 'op', 'ml', 'sj', 'dm', 'rs', 'tr'], td: ['mt', 'dm', 'fc', 'rs', 'op', 'tr', 'sj', 'pb', 'ml'], lg: ['pb', 'sj', 'op', 'ml', 'fc', 'mt', 'dm', 'rs', 'tr'] },
};
// SCH_RL 사이: s 처음 · sm 성향이 같으면 · fm [명성 1점, 아래, 위] · br 바닥남 · ow 법인 돈으로 메움 · ok 그 밖 · y 승인 · n 깎임 · bk 한 해에 가운데로 돌아가는 몫 · rc [추천을 받아들임, 뒤집힘] · re 연임 · f 추천이 뒤집힐 확률에
const SCH_RL = { s: 50, sm: 60, fm: [1.5, -8, 6], br: -8, ow: -4, ok: 2, y: 1, n: -3, bk: 0.05, rc: [1, -3], re: 3, f: 0.04, w: [25, 45, 65, 85], n5: ['서먹함', '거리감', '보통', '두터움', '탄탄함'] };
// SCH_PLT 세계 교장의 성향마다: sr 선발 규정의 무게 [실력, 재능, 학업, 종합] · cs 한 반 인원의 무게 [15, 20, 25, 30] · b 예산안의 바탕 [장학금, 시설, 운영, 연구, 연수, 급식, 시설 관리, v433 기숙사, 입학 홍보] · pb 홍보 방향의 무게 [지역, 전국, 재능] · po 바라는 교장실 수준 (등급에 더함 — 없으면 올리지 않는다) · k 학교 돈을 쌓아 두는 배수의 이만큼은 남기고 짓는다 · t 바라는 교실 수준 (등급에 더함) · c 일반 교실을 더 짓는가 · h 자기 아트홀을 바라는가
const SCH_PLT = {
  tr: { sr: [0.8, 3, 0.5, 1.5], cs: [1.5, 3, 1.5, 0.4], b: [3, 2, 2, 3, 3, 3, 2, 3, 2], pb: [1, 1.5, 3.5], po: 0, k: 0.7, t: 0, c: 1, h: 1 }, st: { sr: [3.2, 0.6, 0.4, 1.2], cs: [0.6, 2.2, 2.2, 0.8], b: [3, 3, 2, 2, 2, 2, 2, 2, 3], pb: [1.2, 3, 1.8], po: 1, k: 0.6, t: 0, c: 0, h: 1 },
  lo: { sr: [1.2, 0.8, 1.5, 2.5], cs: [0.2, 0.6, 2.2, 3.5], b: [1, 1, 1, 1, 1, 1, 1, 1, 0], pb: [3, 0.5, 0.8], k: 0.85, t: -1, c: 0, h: 0 }, ag: { sr: [2.2, 1.8, 0.4, 1], cs: [0.6, 2, 2.5, 1], b: [3, 3, 3, 3, 3, 3, 2, 3, 3], pb: [1, 3.2, 2], po: 1, k: 0.5, t: 1, c: 1, h: 1 },
  ql: { sr: [2.5, 1.2, 1, 2], cs: [3.2, 2.8, 0.6, 0.2], b: [2, 3, 3, 3, 3, 2, 3, 3, 2], pb: [1, 1.5, 3.2], po: 0, k: 0.6, t: 1, c: 1, h: 1 }, td: { sr: [2, 2.2, 0.5, 1.2], cs: [0.8, 2.2, 2.2, 0.8], b: [3, 2, 2, 2, 2, 3, 1, 2, 3], pb: [1.5, 2.8, 1.8], po: 1, k: 0.6, t: 0, c: 0, h: 0 },
  sf: { sr: [1, 0.8, 1.8, 3], cs: [0.5, 1.5, 2.5, 1.5], b: [2, 1, 2, 2, 2, 2, 3, 2, 1], pb: [3.2, 0.8, 1.2], k: 0.85, t: 0, c: 0, h: 0 }, lg: { sr: [1, 1.5, 2.5, 2.2], cs: [1, 2.5, 2, 0.5], b: [2, 2, 3, 3, 4, 3, 3, 3, 2], pb: [1.8, 2, 2.2], po: 0, k: 0.7, t: 0, c: 0, h: 0 },
};
//   학교 종류마다 선발 규정의 무게에 곱한다 · 상위는 실력, 하위는 재능 쪽으로 srt배
const SCH_PLY = { mus: [1.2, 1.2, 0.25, 1], act: [1.2, 1.2, 0.25, 1], brd: [1.1, 1.1, 0.45, 1.1], ani: [1.1, 1.1, 0.45, 1.1], com: [0.8, 0.5, 2.5, 1.2], fl: [0.7, 0.4, 3.5, 1] }, SCH_SRT = 1.35;

// ── 요강 ──
function schPrMine(s, sc) { return !!sc.pr && sc.pr[0] === s.me; }
// 그 학과의 선발 규정 (정하지 않았으면 지금까지처럼)
function schSr(sc, did) { return sc.sr && sc.sr[did] || (sc.ty === 'fl' || sc.ty === 'com' ? 'ac' : ['', 'tl', 'mx', 'sk'][schTier(sc)]); }
// 작년 입시 (선발 규정이 그대로일 때만 — 규정이 바뀌면 점수의 눈금이 다르다)
function schAdQ(sc, did) { const q = sc.ad && sc.ad[did]; return q && (q[5] == null || q[5] === schSr(sc, did)) ? q : null; }
// ── v436: 학년이 덜 찬 학교 · 닫는 학과 ──
//   sc.op 첫 1학년이 들어오는 학년도 (처음 24곳에는 없다 — 늘 세 학년) · sc.oc { 학과: 닫은 학년도 } 새로 뽑지 않는다. 다니던 학생이 모두 졸업하면 연 학과 (sc.od)에서 빠진다 (schow.js)
function schGrN(sc, y) { return sc.op ? U.clamp(y - sc.op + 1, 0, 3) : 3; } // 학년도 y에 있는 학년 수
function schGrX(sc, d) { if (!sc.op) return 3; const E = Object.keys(sc.ck || {}).map(Number); return schGrN(sc, (E.length ? Math.max(...E) : sc.op - 1) + (d || 0)); } // 반 기록의 마지막 학년도 + d
function schDpNew(sc) { return sc.cls ? [] /* v437: 문을 닫는 학교 */ : sc.oc ? schDpL(sc).filter(d => !sc.oc[d.id]) : schDpL(sc); } // 새로 뽑는 학과
function schDpTk(sc, did) { return !sc.cls && schDpOn(sc, did) && !(sc.oc && sc.oc[did]); }
function schNcD(sc, d) { return sc.oc && sc.oc[d.id] ? 0 : schNC(schSeats(sc, d), sc.cs); }
// 요강대로 셀 때의 반 기록 (없음 — 세 학년 모두 요강대로). 학년이 덜 찬 학교는 다음 학년도에 있을 학년만
function schCkP(sc, d) { if (!sc.op || schGrX(sc, d == null ? 1 : d) >= 3) return null; const E = Object.keys(sc.ck || {}).map(Number), y = (E.length ? Math.max(...E) : sc.op - 1) + (d == null ? 1 : d); return { [y]: 0 }; }
// 요강 { sr, ds, cs, sz 모집 인원 합, nc { 학과: 반 수 }, n 한 학년 반 수 } — nx: 다음 요강 (고친 것이 없으면 지금 그대로)
function schPl(sc, nx) {
  const x = nx && sc.nx || {}, o = { sr: {}, ds: {}, cs: x.cs || sc.cs, sz: 0, nc: {}, n: 0, pb: x.pb != null ? x.pb : sc.pb || 0 }; // v433: pb 홍보 방향
  for (const d of schDpL(sc)) { const k = d.id, cl = !!(sc.oc && sc.oc[k]), v = cl ? 0 : x.ds && x.ds[k] != null ? x.ds[k] : schSeats(sc, d); o.sr[k] = x.sr && x.sr[k] || schSr(sc, k); o.ds[k] = v; o.sz += v; o.n += o.nc[k] = cl ? 0 : schNC(v, o.cs); }
  return o;
}
function schAvN(sc) { const p = schPl(sc); return Math.round(p.sz / Math.max(1, p.n)); }
function schPlN(ds, cs) { let n = 0; for (const k in ds) n += schNC(ds[k], cs); return n; }
// 한 학년 반 수의 한도: 일반 교실을 세 학년이 나눠 쓴다
//   v436: 학년이 덜 찬 동안은 지금 반 수까지 (교실은 해마다 한 학년씩 지어진다)
function schPlMax(sc) { const n = Math.floor(schRmN(sc, 'cr') / 3); return Math.max(schDpNew(sc).length, schGrX(sc) < 3 ? Math.max(schPl(sc).n, n) : n); }
// 그 해에 들어온 학년의 [모집 인원, 반 수]
function schCo(sc, e) { if (sc.op && e < sc.op) return [0, 0]; const v = sc.co && sc.co[e]; if (v) return v; const p = schPl(sc); return [p.sz, p.n]; }
function schCoSet(sc, e, v) { if (sc.op && e < sc.op) return; const C = sc.co = sc.co || {}; if (v || !C[e]) C[e] = v || schCo(sc, e); for (const k in C) if (+k < e - 3) delete C[k]; }
// 세 학년의 자리 수 (학년도 y)
function schSz3(sc, y) { return schCo(sc, y)[0] + schCo(sc, y - 1)[0] + schCo(sc, y - 2)[0]; }
// 반 크기의 수업 효과: 그 학년의 한 반 평균 (모집 인원 ÷ 반 수)
function schMcV(v) { return 1 + Math.max(0, 30 - v[0] / Math.max(1, v[1])) * SCH_LS.c; }
function schMcA(sc, y) { if (sc.op && y - sc.op < 2) { const L = [y, y - 1, y - 2].filter(e => e >= sc.op); return L.length ? L.reduce((a, e) => a + schMcV(schCo(sc, e)), 0) / L.length : 1; } return (schMcV(schCo(sc, y)) + schMcV(schCo(sc, y - 1)) + schMcV(schCo(sc, y - 2))) / 3; }
function schMcE(s, sc, e) { return schMcV(schCo(sc, e)) / schMcA(sc, schYr(s)); }
// 9월 (못 했으면 다음 달 — 11월 입시 앞): 새 요강. 세계 교장은 성향대로
function schPolY(s, y) {
  const Y = schYr(s), N = schMoStu(s, Y);
  npcSeeded(`${s.w.id}:spol:${y}`, () => {
    for (const sc of Object.values(s.w.S)) {
      if (sc.cls) continue; for (let g = 2; g >= 0; g--) schCoSet(sc, Y - g); const p0 = schPl(sc); if (schPrMine(s, sc)) sc.plb = s.me; else { delete sc.nx; schPolAuto(s, sc, N[sc.id] || [0, 0, 0]); }
      if (!sc.nx) continue; const p = schPl(sc, 1); delete sc.nx; sc.sr = p.sr; sc.ds = p.ds; sc.cs = p.cs; sc.sz = p.sz; if (p.pb) sc.pb = p.pb; else delete sc.pb; // v433: 홍보 방향
      const L = [p.sz !== p0.sz ? `모집 인원 ${p0.sz}명 → ${p.sz}명` : '', p.n !== p0.n ? `한 학년 ${p0.n}반 → ${p.n}반` : ''].concat(schDpL(sc).map(d => p.sr[d.id] !== p0.sr[d.id] ? `${d.n} 선발 ${SCH_SR[p0.sr[d.id]]} → ${SCH_SR[p.sr[d.id]]}` : '')).concat(p.pb !== p0.pb ? `홍보 ${PB.n[p0.pb]} → ${PB.n[p.pb]}` : '').filter(Boolean); if (L.length) schOpNews(s, sc, `${y + 1}학년도 입학 요강: ${L.join(' · ')}.`);
    }
  });
}
// 세계 번호로 정해지는 고르기 (난수의 차례를 밀지 않는다)
function schHPick(key, K, W) { let v = (hashN(key) % 10007) / 10007 * W.reduce((a, b) => a + b, 0); for (let i = 0; i < K.length; i++) if ((v -= W[i]) < 0) return K[i]; return K[K.length - 1]; }
function schTdP(s, sc) { const r = sc.pr && tcLive(s, sc, sc.pr[0]); return r && r.id !== s.me ? wcoTdOf(s, r) : null; }
// 세계 교장: 새로 온 교장은 선발 규정과 한 반 인원을 (지금에서 한 단계까지, 수지가 맞는 것 가운데), 해마다는 지원자에 맞춰 모집 인원을
function schPolAuto(s, sc, q) {
  const td = schTdP(s, sc), T = SCH_PLT[td], id = sc.pr && sc.pr[0]; if (!T) return; if (sc.plb == null) sc.plb = id;
  const D = schDpNew(sc), ck = schCkP(sc), mx = schPlMax(sc), r5 = v => Math.max(SCH_PL.mn, Math.round(v / SCH_PL.st) * SCH_PL.st), nx = {}, tn = o => { const v = schTnA(Object.assign({}, sc, o, { sz: Object.values(o.ds).reduce((a, b) => a + b, 0), ck })); return v <= schOfCap(sc) || v <= schTnA(Object.assign({}, sc, { ck })); }; // tn: 선생님이 교무실 자리 안에서 되는가
  if (sc.plb !== id) {
    sc.plb = id; const Y = SCH_PLY[sc.ty] || [1, 1, 1, 1], t = schTier(sc), W = T.sr.map((v, i) => v * Y[i] * (t === 3 && !i || t === 1 && i === 1 ? SCH_SRT : 1));
    nx.sr = {}; for (const d of D) nx.sr[d.id] = schHPick(`${s.w.id}:sr:${sc.id}:${d.id}:${id}`, SCH_SRO, W);
    //   한 반 인원: 모집 인원은 그대로 두고 반 수를 바꾼다. 반을 줄일 때 교실이 모자라면 모집 인원을 함께 줄인다
    const O = []; SCH_PL.cs.forEach((c, i) => {
      if (Math.abs(c - sc.cs) > 5) return; const A = {}, B = {}; for (const d of D) { const v = schSeats(sc, d); A[d.id] = r5(v * c / sc.cs); B[d.id] = v; }
      const ds = c >= sc.cs || schPlN(B, c) <= mx ? B : A; if (schPlN(ds, c) <= mx && (c === sc.cs || schPj(s, sc, q, { ds, cs: c }).net >= 0 && tn({ ds, cs: c }))) O.push([{ cs: c, ds }, T.cs[i]]);
    });
    if (O.length) { const p = schHPick(`${s.w.id}:cs:${sc.id}:${id}`, O.map(e => e[0]), O.map(e => e[1])); if (p.cs !== sc.cs) { nx.cs = p.cs; nx.ds = p.ds; } }
  } else {
    const cs = sc.cs, ds = {}; let ch = 0; for (const d of D) ds[d.id] = schSeats(sc, d);
    for (const d of D) {
      const a = schAdQ(sc, d.id), v = ds[d.id]; if (!a) continue; const up = SCH_PL.upT[td] || SCH_PL.up;
      if (a[4] < v * SCH_PL.lo) { const w = r5(v - SCH_PL.st); if (w < v) { ds[d.id] = w; ch = 1; } }
      else if (a[0] != null && a[3] >= v * up) { const w = r5(v + SCH_PL.st), E = Object.assign({}, ds, { [d.id]: w }); if (w > v && schPlN(E, cs) <= mx && w <= schNC(w, cs) * cs * SCH_PL.mx && tn({ ds: E, cs })) { ds[d.id] = w; ch = 1; } }
    }
    if (ch) nx.ds = ds;
  }
  const pb = schPbAuto(s, sc, T); if (pb !== (sc.pb || 0)) nx.pb = pb; // v433 (schdm.js)
  if (nx.sr || nx.cs || nx.ds || nx.pb != null) sc.nx = nx;
}

// ── 예상 (화면과 세계 교장이 함께) ──
// 그 요강 · 예산이 세 학년에 모두 쓰일 때의 한 해 (지금 빈자리 · 덜 찬 반의 몫은 그대로 두고 바꾼 만큼만 움직인다) { fee, gv, tr 법인 전입, inc, pay, sj, up, op, ex, net, n 학생, tn 필요한 선생님 }. q 지금 [학생, 반액, 전액] · o { ds, cs, bd, dup 늘어나는 유지비, qy q가 지난 학년도의 학생이면 그 학년도 (3월) }. o가 없으면 올해
//   월급은 필요한 선생님 수의 비로 — 아직 예전 반 수로 다니는 학년이 있으면 그 학년까지 새 반 수가 된 뒤로 셈한다 (켄고 검수)
function schPj(s, sc, q, o) {
  const T = SCH_MO, y = schYr(s), z = o && o.qy || y, G = Math.max(1, schGrN(sc, z + 1)) /* v436: 다음 학년도에 있을 학년 */, f = schMoFlow(s, sc, y, q), S0 = schSz3(sc, z), m = sc.mo || [0, 0, 0], bd = schBd(sc), R = Math.round; let n = q[0], tn = schTnA(sc);
  if (o) {
    const p = schPl(sc), ds = o.ds || p.ds, cs = o.cs || p.cs, sz = Object.values(ds).reduce((a, b) => a + b, 0), c = Object.assign({}, sc, { ds, cs, sz, ck: G < 3 ? { [z + 1]: 0 } : null }), b = o.bd ? Object.assign({}, bd, o.bd) : bd, M = SCH_SJ.m, one = schFee(sc) ? T.fee[schTier(sc)] : 0;
    const j0 = M[sc.br ? Math.min(1, bd.sj) : bd.sj], j1 = M[b.sj]; n = R(sz * G * Math.min(1, S0 ? q[0] / S0 : 1)); tn = schTnA(c); const pay = sc.op && (G < 3 || !f.tn) ? R(f.tn ? f.pay * tn / f.tn : tn * T.p1) : R(f.pay * tn / Math.max(1, schTnA(Object.assign({}, sc, { ck: null }))) * p.n * 3 / Math.max(1, schCo(sc, z)[1] + schCo(sc, z - 1)[1] + schCo(sc, z - 2)[1])), w = q[0] ? n / q[0] : 1;
    f.gv = R(f.gv + (pay - f.pay) * T.gv[one ? 1 : 2] + (one ? 0 : (n - q[0]) * T.gv[3])); f.pay = pay; f.fee = n * one; f.sj = R(j0 && q[0] ? f.sj * w * j1 / j0 : n * (one ? one * 0.11 : SCH_SJ.won * 0.15) * j1);
    f.up = R(f.up + (sz * G - schSz3(sc, y)) * SCH_RMC.b + (o.dup || 0)); f.op = R((T.op[0] + n * T.op[1]) * SCH_BD.op.w[b.op]); const nd = Math.min(schDmZ(sc), R((q[3] || 0) * w)); f.et = schEt(sc, b, n, nd); f.dm = schDmFee(sc, nd); f.nd = nd; f.inc = f.fee + f.gv + f.dm; f.ex = f.pay + f.sj + f.up + f.op + f.et;
  }
  const K = schOwK(s, sc), ret = R(m[1] * T.r); f.tr = m[1] >= f.ex * T.cap ? ret : R(ret * K[0]); f.net = f.inc + f.tr - f.ex; f.n = n; f.tn = tn; return f;
}
// 시간표에 필요한 선생님 수
function schTnA(sc) { return schTKs(sc).reduce((a, k) => a + ttTN(sc, k), 0); }

// ── 예산 ──
//   나중에 는 항목 (v431부터)은 하던 저장에 없으면 보통으로
function schBd(sc) { const b = sc.bd || { sj: sc.sj != null ? sc.sj : SCH_SJ.hi.includes(sc.id) ? 3 : 2 }; for (const k of SCH_BDO) if (b[k] == null) b[k] = 2; return b; }
// 장학금 · 시설 · 운영 말고 다른 예산의 한 해 값 (연구와 프로그램 · v432 방학 연수 · 급식 · 시설 관리 · v433 기숙사 · 입학 홍보). n 학생 수 · nd 기숙사에 사는 학생
function schBdWon(sc, k, i, n, nd) { const w = SCH_BD[k].w[i]; return k === 'ml' ? w * n : k === 'mt' ? w * (sc.rm || []).length : k === 'dm' ? schDmOp(sc, i, nd || 0) : w; }
function schEt(sc, b, n, nd) { const c = sc.br ? schBdBr(b, sc) : b; return Math.round(['rs', 'tr', 'ml', 'mt', 'dm', 'pb'].reduce((a, k) => a + schBdWon(sc, k, c[k], n, nd), schPgCost(sc, n))); }
function schBn(sc) { return Object.assign({}, schBd(sc), sc.bn); }
// 바닥난 학교의 한도: 장학금 · 운영 · 급식 · 시설 관리 · 기숙사 1까지 · 시설 · 연구 · 연수 · 홍보 0
function schBdBr(b, sc) { return Object.assign({}, b, { sj: Math.min(1, b.sj), fc: 0, op: Math.min(1, b.op), rs: 0, tr: 0, ml: Math.min(1, b.ml), mt: Math.min(1, b.mt), dm: sc && !sc.dm ? 2 : Math.min(1, b.dm), pb: 0 }); }
function schBdMx(sc, k) { return sc.br ? { sj: 1, fc: 0, op: 1, rs: 0, tr: 0, ml: 1, mt: 1, dm: 1, pb: 0 }[k] : SCH_BD[k].L.length - 1; }
// 올해 시설 예산 가운데 남은 돈
function schFcCap(sc) { return sc.br ? 0 : SCH_BD.fc.w[schBd(sc).fc]; }
function schFcLeft(sc) { return Math.max(0, schFcCap(sc) - (sc.rc || 0)); }
function schBdSum(b) { return SCH_BDO.reduce((a, k) => a + b[k], 0); }
// 이사장이 예산안 b를 깎을 확률 · 가장 큰 까닭 { p, why }
function schBdCut(s, sc, b, q) {
  const P = SCH_BDP, td = schOwTd(s, sc), w = schMoW(sc), hi = schBdSum(b) > SCH_BDO.length * 2, dm = U.clamp(sc.fm - (sc.f0 != null ? sc.f0 : sc.fm), -5, 5), neg = schPj(s, sc, q, { bd: b }).net < 0;
  const L = [['td', (hi ? P.hiT : P.loT)[td] || 0], ['fm', -dm * P.fm], ['rl', -(schRl(s, sc) - 50) / 50 * P.rl], ['w', !w || neg ? P.w : w === 2 ? P.r : 0], ['u', schBdSum(b) - schBdSum(schBd(sc)) > 2 ? P.u : 0], ['go', -schGoPc(s, sc) * 0.04]], top = L.slice().sort((x, z) => z[1] - x[1])[0];
  return { p: schBdK(sc).some(k => b[k] > 0) ? U.clamp(L.reduce((a, e) => a + e[1], P.b), P.lo, P.hi) : 0, why: top[1] > 0.005 ? top[0] : '' };
}
// 세계 교장의 예산안: 성향의 바탕 ± 형편, 예상이 적자면 시설 말고 다른 항목 가운데 높은 쪽부터 (같으면 앞의 것부터) 한 단계씩 낮춘다
function schBdAuto(s, sc, q) {
  const td = schTdP(s, sc), T = SCH_PLT[td]; if (!T) return schBd(sc); const w = schMoW(sc), b = {}, gd = (schGo(s, sc) || {}).d; // v435: 이사장이 맡긴 방향
  SCH_BDO.forEach((k, i) => { b[k] = k === 'dm' && !sc.dm ? 2 : U.clamp((T.b[i] != null ? T.b[i] : 2) + (!w ? -1 : 0) + (k === 'pb' && schDpNew(sc).some(d => { const a = sc.ad && sc.ad[d.id]; return a && schShort(a, schSeats(sc, d)); }) ? 1 : 0) + ((SCH_GOB[gd] || {})[k] || 0), 0, SCH_BD[k].L.length - 1); }); // v433: 미달한 학과가 있으면 홍보를 한 단계 더
  if (w === 2 && T.b[1] >= 2) b.fc = Math.min(4, b.fc + 1);
  const K = ['pb', 'sj', 'rs', 'tr', 'op', 'ml', 'mt'].concat(sc.dm ? 'dm' : []); for (let i = 0; i < 24 && K.some(k => b[k]) && schPj(s, sc, q, { bd: b }).net < 0; i++) b[K.reduce((a, k) => b[k] > b[a] ? k : a)]--; return b;
}
// v506: 공립은 교육청이 정한 총액 안에서 교장이 나눈다 — 모든 항목이 '보통'일 때의 한 해 값. 넘으면 단계가 높은 항목부터 한 단계씩 줄인다
function schBdTot(s, sc, q, b) { const p = schPj(s, sc, q, { bd: b }); return p.sj + p.op + p.et + SCH_BD.fc.w[b.fc]; }
function schBdCap(s, sc, q) { const b = {}; for (const k of SCH_BDO) b[k] = 2; return schBdTot(s, sc, q, b); }
function schBdPu(s, sc, q, ask) { const b = Object.assign({}, ask), cap = schBdCap(s, sc, q), K = ['pb', 'fc', 'sj', 'rs', 'tr', 'op', 'ml', 'mt', 'dm'].filter(k => schBdK(sc).includes(k)); while (K.some(k => b[k]) && schBdTot(s, sc, q, b) > cap) b[K.reduce((a, k) => b[k] > b[a] ? k : a)]--; return b; }
// 2월 (학교 돈을 셈한 뒤 — 못 했으면 다음 달): 이사장이 다음 학년도 예산을 정한다. 사이도 이때 한 번 움직인다
function schBdY(s, y) {
  const N = schMoStu(s, y - 1);
  npcSeeded(`${s.w.id}:sbd:${y}`, () => {
    for (const sc of Object.values(s.w.S)) {
      if (!sc.mo) continue; const q = N[sc.id] || [0, 0, 0], my = schPrMine(s, sc), was = schBd(sc), ask = my ? schBn(sc) : schBdAuto(s, sc, q), P = SCH_BDP, td = schOwTd(s, sc); let b = ask, cut = '', why = ''; delete sc.bn;
      const e = (sc.bk || []).slice(-1)[0], R = SCH_RL; let dl = U.clamp((sc.fm - (sc.f0 != null ? sc.f0 : sc.fm)) * R.fm[0], R.fm[1], R.fm[2]) + (sc.br ? R.br : e && e[0] === y && e[13] ? R.ow : R.ok);
      if (sc.pu) { b = schBdPu(s, sc, q, ask); const C = schBdK(sc).filter(k => b[k] < ask[k]); if (C.length) { cut = C; why = 'pu'; } } /* v506 */ else if (sc.br) { b = schBdBr(ask, sc); why = 'br'; } else if (schOwR(s, sc)) {
        const c = schBdCut(s, sc, ask, q); if (U.chance(c.p)) { const O = (P.cut[td] || SCH_BDO).concat(SCH_BDO).filter(x => schBdK(sc).includes(x) && !(x === 'fc' && sc.fg === y)), k = O.find(x => ask[x] >= 3) || O.find(x => ask[x] > 0); if (k) { b = Object.assign({}, ask, { [k]: ask[k] - 1 }); cut = k; why = c.why; } } /* v435: fg 이사회에서 지키기로 한 시설 예산 */ if (sc.fg <= y) delete sc.fg; dl += cut ? R.n : R.y;
      }
      sc.bd = b; if (schOwMe(s, sc)) SO_BD[sc.id] = [y, was, Object.assign({}, b)]; /* v436 (schow.js) — 바닥난 학교면 줄인 예산안 */ schRlUp(s, sc, dl + (50 - schRl(s, sc)) * R.bk); SCH_LM.delete(s.w);
      if (my && !s.army) queueEv(s, 'sc_bd', 0, { y, was, ask, b, cut, why, f: [Math.round((sc.f0 != null ? sc.f0 : sc.fm) * 10) / 10, sc.fm] }, true);
    }
  });
}

// ── 교장과 이사장의 사이 ──
function schRl(s, sc) { if (sc.pu) return SCH_RL.s; /* v506: 공립에는 이사장이 없다 */ if (sc.rl != null) return sc.rl; const td = schTdP(s, sc); return td && td === schOwTd(s, sc) ? SCH_RL.sm : SCH_RL.s; }
function schRlUp(s, sc, d) { if (!sc.pu) sc.rl = Math.round(U.clamp(schRl(s, sc) + d, 0, 100) * 10) / 10; }
function schRlN(v) { const i = SCH_RL.w.findIndex(x => v < x); return SCH_RL.n5[i < 0 ? 4 : i]; }

// ── 세계 교장이 교실을 짓고 올린다 (3월 — 선생님을 뽑기 앞) ──
//   시설 예산 · 남겨 둘 돈 · 늘어나는 유지비를 넣어도 수지가 맞는 것 안에서 한 해에 두 건까지 (ag · ql이 넉넉하면 세 건)
function schRmAutoY(s, y) {
  const N = schMoStu(s, y - 1);
  for (const sc of Object.values(s.w.S)) {
    if (!sc.mo || !sc.rm || sc.br || sc.cls || schPrMine(s, sc) || schGrN(sc, y) < 1) continue; const td = schTdP(s, sc), T = SCH_PLT[td]; if (!T) continue;
    const K = schOwK(s, sc), q = N[sc.id] || [0, 0, 0], net = schPj(s, sc, q, { qy: y - 1 }).net; let left = Math.min(schFcLeft(sc), sc.mo[0] - sc.mo[2] * K[1] * T.k), dup = 0, n = (td === 'ag' || td === 'ql') && schMoW(sc) === 2 ? 3 : 2;
    const up = (k, l) => SCH_RM[k].k * (SCH_RMC.k[l] - (l > 1 ? SCH_RMC.k[l - 1] : 0)), can = (k, l, c) => schRmWon(k, l) * (c || 1) <= left && net - dup - up(k, l) * (c || 1) >= 0, pay = (k, l, c) => { const w = schRmWon(k, l) * (c || 1); schRmPay(sc, w); left -= w; dup += up(k, l) * (c || 1); n--; };
    const add = (k, c) => { if (!n || !can(k, 1, c)) return false; for (let i = 0; i < (c || 1); i++) schRmAdd(s, sc, k); pay(k, 1, c); return true; }, upg = i => { const e = sc.rm[i], l = e[1] + 1; if (!n || l > 3 || !can(e[0], l)) return false; schRmUp(s, sc, i); pay(e[0], l); return true; };
    //   v432: 많이 닳은 교실부터 고친다 (건수에는 넣지 않는다 — schlf.js)
    sc.rm.map((e, i) => [e[2] || 0, i]).filter(x => x[0] >= WR.au).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { const w = schRmRepW(sc.rm[i]); if (w <= left && !schRmRep(s, sc, i)) left -= w; });
    //   ① 교무실 자리 ② 일반 교실로 밀린 실습 ③ 자기 아트홀 ④ 일반 교실 세 칸 (한 학년에 한 반) ⑤ 수준
    const of = sc.rm.findIndex(e => e[0] === 'of'); if (schTnA(sc) > schOfCap(sc)) upg(of);
    const F = {}, r = ttR(s, sc); r.C.forEach(c => r.rv[c.i].forEach((v, t) => { if (v && v[3]) { const k = r.cg[c.i][t].o.x[3]; F[k] = (F[k] || 0) + 1; } })); const bad = Object.keys(F).filter(k => k !== 'ah' && SCH_RM[k] && F[k] >= 4).sort((a, b) => F[b] - F[a] || (a < b ? -1 : 1))[0]; if (bad) add(bad);
    if (T.h && schHlNeed(sc)) add('ah');
    const D = schDpNew(sc), A = D.map(d => schAdQ(sc, d.id)).filter(Boolean), dem = A.reduce((a, e) => a + e[3], 0) / Math.max(1, sc.sz); if (T.c && dem >= SCH_PL.up && schPl(sc).n >= schPlMax(sc) && schTnA(sc) + 3 <= schOfCap(sc)) add('cr', 3);
    const g = U.clamp(schTier(sc) + T.t, 1, 3), gp = T.po == null ? 0 : U.clamp(schTier(sc) + T.po, 1, 3), Q = sc.rm.map((e, i) => [i, e]).filter(([, e]) => e[1] < (e[0] === 'po' ? gp : g)).sort((a, b) => (a[1][0] === 'po') - (b[1][0] === 'po') /* v433: 교장실은 맨 나중에 */ || (a[1][0] === 'cr') - (b[1][0] === 'cr') || a[1][1] - b[1][1] || SCH_RMO.indexOf(a[1][0]) - SCH_RMO.indexOf(b[1][0]) || a[0] - b[0]); for (const [i] of Q) if (!n || !upg(i)) break;
  }
}

// ── 2월 예산 승인 창 (플레이어 교장) ──
const SCH_BDW = { td: '비용 부담이 크다고 했다', fm: '지난 한 해 학교 명성이 떨어진 것을 걱정했다', rl: '최근 학교 운영을 두고 의견이 갈렸다', w: '학교 돈이 빠듯하다고 했다', u: '한 해에 너무 많이 늘린다고 했다', go: '맡긴 목표가 더디다고 했다' };
function schBdLv(k, i) { return SCH_BD[k].L[i]; }
function schBdW(k, i, sc, n, nd) { return k === 'fc' ? ` · ${spWon(SCH_BD.fc.w[i])}까지` : (k === 'rs' || k === 'tr' || k === 'pb') && i || sc && (k === 'ml' || k === 'mt' || k === 'dm') ? ` · ${spWon(schBdWon(sc, k, i, n, nd))}` : ''; }
E({
  id: 'sc_bd', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => `${d.y}학년도 예산`, cond: s => tcPrMe(s) && !s.army,
  text: (s, d) => { const sc = tcMySc(s), O = tcOwN(s, sc); return d.why === 'pu' ? `교육청이 정한 총액을 넘어 ${d.cut.map(k => SCH_BD[k].n).join(' · ')} 예산을 줄였다.` : d.why === 'br' ? `학교 돈이 바닥나 예산을 줄였다. 시설에는 쓸 수 없다.` : d.cut ? `${josa(O, '이가')} ${SCH_BD[d.cut].n} 예산을 한 단계 깎았다.${SCH_BDW[d.why] ? ` ${SCH_BDW[d.why]}.` : ''}` : `${josa(O, '이가')} 예산안을 그대로 승인했다.`; },
  html: (s, d) => { const sc = tcMySc(s), v = schRl(s, sc); return `<div class="m-text">${U.esc(EVENTS.sc_bd.text(s, d))}</div><div class="cbp-who"><span>명성 <b>${Math.round(d.f[0])} → ${Math.round(d.f[1])}</b></span><span>학교 돈 <b>${spWon(sc.mo[0])}</b> · ${SCH_MOW[schMoW(sc)]}</span>${sc.pu ? '' : `<span>이사장과의 사이 <b>${Math.round(v)}</b> · ${schRlN(v)}</span>`}</div><table class="hsa-t"><tr><th>항목</th><th>지난해</th><th>예산안</th><th>승인</th></tr>${schBdK(sc).map(k => `<tr><td><b>${SCH_BD[k].n}</b></td><td>${schBdLv(k, d.was[k])}</td><td>${schBdLv(k, d.ask[k])}</td><td class="${d.b[k] < d.ask[k] ? 'b' : ''}"><b>${schBdLv(k, d.b[k])}</b>${schBdW(k, d.b[k], sc, spQ(s, sc)[0], spQ(s, sc)[3])}</td></tr>`).join('')}</table>`; },
  ch: () => [{ t: '확인', f: s => { const sc = tcMySc(s); return `${sc.n} 예산: ${schBdK(sc).map(k => `${SCH_BD[k].n} ${schBdLv(k, schBd(sc)[k])}`).join(' · ')}.`; } }],
});
