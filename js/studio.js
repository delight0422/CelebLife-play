'use strict';
// ════════ 영상 제작사 (6-4단계) ════════
// 회사 대표의 분야 'video' (js/company.js). 웹드라마·드라마·OTT 시리즈·영화를 기획해서 만든다
// 만드는 순서 (v180): 무엇을 만들지(종류 · 장르) → 어느 IP로(오리지널 · 후속작 · 웹툰 · 웹소설) → 어느 작품으로 → 감독 → 주연 → 조연(성별 조건 · 4명 이상) → 제작비 → 거는 곳(배급사·방송사·플랫폼) → 제작 시작 창 → 촬영 준비 → 촬영 → 후반 작업 → 공개
// 각본은 완성도 5단계, 감독·배우의 실력은 범위로 보인다 (나와 기획 PD 중 더 잘 보는 사람의 눈). 배우의 인기(팬 수)는 정확히 보인다
// 각본료·연출료·출연료는 작품을 시작할 때 한꺼번에 내고, 제작비는 촬영 준비·촬영 동안 달마다 나눠 낸다
// 수입은 공개할 때 한꺼번에 들어온다: 영화는 극장(배급 수수료를 뗀다)·VOD·해외, 드라마는 방영권·간접광고·해외, OTT는 제작비에 이윤을 얹어 받고, 웹드라마는 플랫폼 구매비·조회수

// 작품 종류: bud 제작비(저예산·보통·대작·블록버스터), prep 촬영 준비 · shoot 촬영 · post 후반 작업(개월), cast/star 출연료(기본 + 팬 1명당), dir 연출료 기본, script 각본료 기본, w 평판 무게, hit 대표 등급에 세는 크기
const V_KIND = {
  web: { n: '웹드라마', ch: 'web', bud: [1e8, 3e8, 8e8, 15e8], prep: 1, shoot: 2, post: 1, cast: 300e4, star: 150, dir: 500e4, script: 500e4, demand: 25, w: 0.8, hit: 0.3 },
  drama: { n: '드라마', ch: 'tv', bud: [20e8, 60e8, 150e8, 300e8], prep: 2, shoot: 5, post: 2, cast: 5000e4, star: 5000, dir: 1e8, script: 1.5e8, demand: 40, w: 1, hit: 1 },
  ott: { n: 'OTT 시리즈', ch: 'ott', bud: [10e8, 40e8, 120e8, 250e8], prep: 2, shoot: 4, post: 3, cast: 5000e4, star: 6000, dir: 1.2e8, script: 2e8, demand: 45, w: 0.9, hit: 0.9 },
  film: { n: '영화', ch: 'film', bud: [5e8, 40e8, 120e8, 250e8], prep: 2, shoot: 4, post: 4, cast: 3000e4, star: 8000, dir: 1e8, script: 1e8, demand: 45, w: 1, hit: 1 },
};
const V_BUD_N = ['저예산', '보통', '대작', '블록버스터'];
const V_BUD_SC = [-3, 0, 2, 3]; // 제작비가 화면에 보태는 점수 (볼거리)
// v347: 영화는 제작비가 점수에 더 크게 — 관객은 점수 × 경쟁 × 마케팅 (홍보비)으로만 정한다 (market.js MKF — 업계 영화도 같은 표. 첫 어림)
const V_BUD_SC_F = [-6, 0, 3, 5];
const V_WEB_VIEW = [0.5, 1, 1.4, 1.8];
// 거는 곳: 영화는 배급사, 드라마는 방송사(공중파·케이블), OTT 시리즈는 유료 플랫폼, 웹드라마는 무료 플랫폼
//   v348: 애니 채널 (TV 애니는 애니를 트는 방송사 · 애니 채널 — data.js DISTRIBUTORS sl.ani)
const V_CH_N = { film: '배급사', tv: '방송사', ani_tv: '애니 채널', ott: '유료 플랫폼', web: '무료 플랫폼' };
const V_CH_S = { film: '배급사', tv: '방송사', ott: '플랫폼', web: '플랫폼' };
// v348: 내 회사 작품의 자리 종류 (market.js mktVSk와 같은 눈금 — 웹은 자리가 없다) · 공개할 달 (편성 · 개봉 자리를 셀 때 — market.js mktSlotAts)
//   v349: OTT 플랫폼에 건 작품 (OTT 오리지널 영화 · 창고에서 OTT로 바로 내보낸 작품)은 OTT 자리
function coPjSk(pj) { return pj.kind === 'web' ? null : pj.dump || (pj.dist && DIST[pj.dist] && DIST[pj.dist].ch === 'ott') ? 'ott' : pj.kind === 'tv' ? 'ani' : pj.kind; }
function coPjAt(s, pj, an) { return s.t + coPjLeft(pj, (an ? A_KIND : V_KIND)[pj.kind]); }
// 그 작품을 걸 수 있는 곳 (TV 애니는 애니를 트는 방송사 + 애니 채널)
//   v349: 영화는 OTT 플랫폼에도 (OTT 오리지널 영화 — 극장 없이 공개. 사용자 2026-12-13: 실제로 흔하면 넣기 — 넷플릭스는 2020년부터 한국 영화를 직접 만들어 극장 없이 공개해 왔다 (「카터」 · 「길복순」 등))
function coDistIds(P) { const sk = coPjSk(P); return (sk ? distOf(sk).concat(P.f !== 'anime' && P.kind === 'film' ? distOf('ott') : []) : DISTRIBUTORS.filter(D => D.ch === 'web')).map(D => D.id); }
// v349: 극장에 거는 영화 · 극장판 애니 (홍보비를 고른다 · 관객으로 성적)
function coPjFilm(pj) { return pj.kind === 'film' && !!pj.dist && DIST[pj.dist].ch === 'film'; }
// v349: 다 만들기까지 걸리는 달 (촬영 준비 · 촬영 · 후반 — 애니는 기획 · 작화 · 후반)
function coPjC(x) { return x.pay != null ? x.pay : x.bud || 0; } // v481: 정말 내는 제작비 (후반 작업 · 제작 관리 시스템 — 시작할 때 굳힌다. 예산 bud는 볼거리와 수입의 바탕이라 그대로)
function coPMonths(P, s) { const K = coPK(P); return K.prep + coPShoot(P, P.lvl, s) + K.post; }
function vChLabel(D) { return `${D.g || TIER_N[D.tier]} ${V_CH_N[D.ch]}`; }
// 거는 곳 크기별: fee 수수료, pow 상영관·편성 힘(관객·시청률·방영권에 곱한다), promo 홍보 힘(점수에 더한다), margin OTT가 제작비에 얹어 주는 이윤
const DIST_T = [null, { fee: 0.12, pow: 0.8, promo: 0, margin: 1.05 }, { fee: 0.18, pow: 1, promo: 1, margin: 1.1 }, { fee: 0.25, pow: 1.25, promo: 2, margin: 1.15 }];
// 기획 회의 사건들 (영상·애니가 같이 쓴다: 한 번에 한 회의만)
const CO_V_CHAIN = ['co_vplan', 'co_vip', 'co_vpick', 'co_vscript', 'co_vdir', 'co_vcast', 'co_vbud', 'co_vdist', 'co_vgo', 'co_aplan', 'co_asrc', 'co_adir', 'co_akey', 'co_ateam'];
const CO_VAD = [0, 3000e4, 8000e4, 2e8]; // 광고·뮤직비디오 제작 의뢰 금액 (크기별)
const V_STAGE = { prep: '촬영 준비 중', shoot: '촬영 중', post: '후반 작업 중', wait: '공개 기다리는 중', shelf: '창고' };

function coVTier(t) { return coTier(t, 'video'); }
// v496: 광고 · 뮤직비디오 (애니는 광고 · 게임 영상) 의뢰가 한 달에 올 확률 — 평판이 좋을수록 갈수록 자주 · 크기 · 대표의 영업
const CO_ADP = { a: 0.1, b: 0.45, t: 0.02, sub: 0.6, max: 0.85 };
// 애니 하청: 지금 TV 애니 · OTT 애니를 만드는 세계의 제작사가 한 화를 맡긴다 (극장판은 뺀다 · 없으면 null)
function coAdSub(s) { if (!wcoOn(s)) return null; const V = ((s.w.mk && s.w.mk.V) || []).filter(v => v.k === 'anime' && v.ak !== 'film' && !v.o && v.sk == null && v.n && (k => (z => z && z.kd === 'ani' && z.t >= 2 && !z.o.off)(wcoSlot(k)) && !wcoMine(s, k) /* v499: 내가 맡은 회사가 자기에게 맡기지 않게 */)(wcoKeyOf(v.cn))); return V.length ? U.pick(V) : null; }
function coAdP(s, t, f, sales) { const x = U.clamp(((t.f[f] || {}).rep || 0) / 100, 0, 1); return Math.min(CO_ADP.max, (CO_ADP.a + CO_ADP.b * x * x + CO_ADP.t * coTier(t, f)) * (sales ? coSalesM(s, 1.5) : 1)); }
// 계획 P의 분야('video' · 'anime')와 작품 종류 정보. 배우(성우) 섭외 · 제작비 · 거는 곳 단계는 두 분야가 같이 쓴다
function coPF(P) { return P.f || 'video'; }
function coPK(P) { return (P.f === 'anime' ? A_KIND : V_KIND)[P.kind]; }
//   v478: 한 달이 안 되는 몫은 작품마다 다르게 올리거나 내린다 (제목으로 정해 같은 작품은 늘 같다 — 네 달짜리를 8% 줄이면 셋 중 하나쯤이 세 달)
function coPShoot(P, l, s) { const V = coPK(P), n = V.shoot + (P.f !== 'anime' && P.kind === 'film' && l >= 2 ? 1 : 0) + (P.tmd || 0); return Math.max(1, s ? Math.floor(n * coRsPd(s, P) * coRsPt(s, P) /* v481 */ + (P.title ? hashN(P.title) % 100 / 100 : 0.5) + 1e-9) : n); }
// v478: 맡은 기획 팀의 사람 수 ÷ 유효 인원 — 기획 PD가 연구 담당이면 촬영 · 작화가 길어지고, 업무 시스템이 있으면 짧아진다 (시작할 때 굳힌다)
function coRsPd(s, P) { const L = coOn(s) ? coPdL(s, P) : []; return L.length ? L.length / coRsE(s, coPF(P), L) : 1; }
// // v397: tmd 기획할 때의 제작 방침 (짧게 −1 · 길게 +1달)
// 영상 · 애니 제작사는 기획 PD가 따로다 (회사마다 직원, v161). f = 그 작품을 만드는 회사
//   v384: 기획 팀 (기획 PD 사무실) 하나가 작품 하나를 맡는다 (사용자 2026-12-17 '기획팀은 팀 개수에 따라 동시에 기획할 수 있는 작품을 늘리는 식으로') — 회사 크기마다 1 · 2 · 3편이던 한도 (CO_V_CAP)를 없앴다
//     계획 P.pt · 작품 pj.pt = 맡은 팀의 사무실. 그 작품의 후보 · 보는 눈은 그 팀 PD들만. 적힌 팀이 없거나 사무실이 없어진 작품은 쉬는 앞 팀부터 맡은 것으로 본다
function coPdL(s, P) { // P = 계획 · 작품, 또는 분야 이름
  const o = P && typeof P === 'object', f = o ? coPF(P) : P, L = coStaff(s, 'pd', f); if (!o || !P.pt || !coOn(s)) return L;
  const y = coTms(s, coT(s), f, 'pd').find(z => z.rid === P.pt); return y && y.L.length ? y.L : L;
}
// 기획 팀마다 만드는 작품: { T 사람이 있는 팀들, M[사무실] 작품, n 만드는 작품 수, cap 함께 만들 수 있는 수 (PD가 없으면 플레이어가 직접 한 편) }
function coPdMap(s, t, f) {
  const L = ((f === 'anime' ? t.aw : t.vw) || []).filter(coBusy1), T = coTms(s, t, f, 'pd').filter(y => y.L.length), M = {}, W = [];
  for (const p of L) if (p.pt && !M[p.pt] && T.some(y => y.rid === p.pt)) M[p.pt] = p; else W.push(p);
  for (const p of W) { const y = T.find(z => !M[z.rid]); if (y) M[y.rid] = p; }
  return { T, M, n: L.length, cap: Math.max(1, T.length) };
}
// 새 기획을 맡을 팀: 고른 팀 (rid) · 없으면 쉬는 맨 앞 팀
function coPdFree(s, t, f, rid) { const O = coPdMap(s, t, f), L = O.T.filter(y => !O.M[y.rid]); return L.find(y => y.rid === rid) || L[0] || null; }
// 팀마다 다른 후보를 모은다 (시장 목록 열쇠 뒤에 사무실 — 켄고 검수: 1팀만 열쇠가 없으면 1팀 사무실을 허문 달에 2팀이 그 후보를 물려받았다)
function coPtK(t, P) { return P.pt ? `:${P.pt}` : ''; }
function coPdWhy(s, t, f, rid) {
  if (CO_V_CHAIN.some(id => hasQ(s, id))) return '기획 회의 중';
  const O = coPdMap(s, t, f);
  if (rid && !O.T.some(y => y.rid === rid)) return '팀에 사람이 없다';
  return O.n >= O.cap || (rid && O.M[rid]) ? '만드는 중' : '';
}
//   v385: 사람 (감독 · 배우 · 성우 · 작화감독)은 캐스팅 디렉터의 눈이 더 좋으면 디렉터가 본다 (대본은 기획 PD만)
function coVView(s, k, P) {
  const f = P && typeof P === 'object' ? coPF(P) : P, v = coViewer(s, 'pd', k, f, coPdL(s, P));
  if (k === 'script') return v;
  const c = coHH(s, f) && coViewer(s, 'cast', k, f); return c && scoutLv(c, k) > scoutLv(v, k) ? c : v; // v386: 디렉터 팀 눈
}
// 기획 창 첫 문장 뒤에 붙는 말 (v186, 예전 'OO 보는 눈: …' 줄 대신): 표의 실력 칸을 누가 채웠나
//   직원이면 '기획 PD 김민수의 보고가 올라왔다.', 내가 보면 '후보는 내가 직접 살펴봤다.', 볼 눈이 없으면 '보고해 줄 사람이 없어 내가 대충 훑어봤다.'
function coRep(s, k, P, what) {
  const v = coVView(s, k, P);
  //   v368: 기획 PD가 여럿이면 다 같이 모은 후보를 그 분야를 가장 잘 보는 PD가 추려 보고한다
  const n = coPdL(s, P).length;
  if (v.id !== s.me) return n > 1 && (v.co || {}).job === 'pd' ? ` 기획 팀 ${n}명이 모은 후보를 기획 PD ${josa(v.name, '이가')} 추려 보고했다.` : ` ${CO_JOBS[(v.co || {}).job] || '기획 PD'} ${v.name}의 보고가 올라왔다.`;
  return canScout(v, k) ? ` ${what || '후보는 내가 직접 살펴봤다.'}` : ' 보고해 줄 사람이 없어 내가 대충 훑어봤다.';
}
function vKindN(k) { return V_KIND[k].n; }
// 새 작품 기획을 지금 할 수 없는 이유
function coVWhy(s, t, rid) {
  return coPdWhy(s, t, 'video', rid);
}
// 후속작을 만들 수 있는 작품 (회사가 가진 IP): 시리즈의 가장 최근 작품이 잘 안됐거나(55점 아래), 5편까지 나왔거나, OTT 오리지널(판권은 OTT 것)이면 안 된다
function coVIps(t) {
  const last = {};
  for (const w of t.vdone || []) if (!last[w.ip] || w.n > last[w.ip].n) last[w.ip] = w;
  return Object.values(last).filter(w => w.kind !== 'ott' && !w.ot && !w.old /* v499: 취임하기 전의 작품 */ && w.sc >= 55 && w.n < 5);
}
function coVSeqTitle(w) { return w.kind === 'drama' ? `${w.base} 시즌${w.n + 1}` : `${w.base} ${w.n + 1}`; }

// ───── 작품 기획 순서 (v180, 영상 · 애니가 같이 쓴다) ─────
// 무엇을 만들까(종류) → 어느 IP로(오리지널 · 후속작 · 웹툰 원작 · 웹소설 원작) → 어느 작품으로(표) → 스태프(감독 · 애니는 작화감독 · 원화)
//   → 주연(2명까지 한꺼번에) → 조연(몇 명이든 한꺼번에) → 제작비 → 거는 곳 → 제작 시작 창(co_vgo)
// 기획 중에 고르는 창은 결과 창을 따로 띄우지 않고 위쪽 토스트로 알린다 (noRes 'toast', ui.js resAfter)
// v182: 장르는 첫 창에서 고르지 않는다 (작품 표에 장르가 있다). 창마다 '← 뒤로'로 바로 앞 창으로 돌아간다 (coNext · coBack)
//   작품 · 감독 · 배우 · 작화 목록은 처음 정한 대로 6개월 동안 그대로이고(coMkt), 받아 줄지는 사람 · 곳마다 그해 정해져 있다(coRoll)
//   그래서 그만두고 다시 기획하거나 뒤로 갔다 와도 목록과 답이 바뀌지 않는다 (몸값도 사람마다 정해져 있다, coFeeF)
// 배우(성우) 성별 조건은 작품(대본)마다 정해져 있다: 주연 1~2명과 조연을 합쳐 4명 (예: 주연 남1 여1 · 조연 남1 여1 / 주연 남2 · 조연 여2 / 주연 남1 · 조연 여3)
function coCastNeed(seed) {
  const r = i => hashN(`${seed}:need:${i}`) % 1000 / 1000, sp = (n, i) => { const m = Math.min(n, Math.floor(r(i) * (n + 1))); return { m, f: n - m }; };
  const ln = r(0) < 0.55 ? 2 : 1, x = r(1);
  return { lead: ln === 2 ? (x < 0.6 ? { m: 1, f: 1 } : x < 0.8 ? { m: 2, f: 0 } : { m: 0, f: 2 }) : sp(1, 1), sup: sp(4 - ln, 2) };
}
const CO_NEED0 = { lead: { m: 0, f: 0 }, sup: { m: 0, f: 0 } }; // 예전 세이브에서 만들던 작품: 성별 조건 없이 4명 이상
function coNeedTxt(n) { return [n.m ? `남${n.m}` : '', n.f ? `여${n.f}` : ''].filter(Boolean).join(' ') || '-'; }
function coCastG(s, P, role) { const o = { m: 0, f: 0 }; for (const c of coVCast(P)) if (c.role === role && s.people[c.id]) o[gNn(s.people[c.id]) === '여' ? 'f' : 'm']++; return o; }
function coNeedLack(G, n) { return { m: Math.max(0, n.m - G.m), f: Math.max(0, n.f - G.f) }; }
function coCastLack(s, P, role) { return coNeedLack(coCastG(s, P, role), (P.need || CO_NEED0)[role]); }
function coLackTxt(lk, nn) { return [lk.m ? `남자 ${nn} ${lk.m}명` : '', lk.f ? `여자 ${nn} ${lk.f}명` : ''].filter(Boolean).join(' · '); }
function coLeadMet(s, P) { const lk = coCastLack(s, P, 'lead'); return coVCast(P).some(c => c.role === 'lead') && !lk.m && !lk.f; }
function coCastMet(s, P) { const lk = coCastLack(s, P, 'sup'); return coLeadMet(s, P) && !lk.m && !lk.f && coVCast(P).length >= CO_V_CAST.min; }
function coPKindN(P) { return coPK(P).n; }
// 창 왼쪽 위 (v186): '작품 기획 - 드라마' · '작품 기획 - TV 애니'. 종류를 고르기 전에는 '작품 기획 - 영상' · '작품 기획 - 애니메이션'. 배우 섭외는 '캐스팅 - 드라마'
function coCat(d, ani, pre) { const P = d && d.P, K = P && P.kind && (P.f === 'anime' ? A_KIND : V_KIND)[P.kind]; return `${pre || '작품 기획'} - ${K ? K.n : (P ? P.f === 'anime' : ani) ? '애니메이션' : '영상'}`; }// 창 왼쪽 위 (v186): '작품 기획 - 드라마' · '작품 기획 - TV 애니'. 종류를 고르기 전에는 '작품 기획 - 영상' · '작품 기획 - 애니메이션'. 배우 섭외는 '캐스팅 - 드라마'function coCat(d, ani, pre) { const P = d && d.P, K = P && P.kind && (P.f === 'anime' ? A_KIND : V_KIND)[P.kind]; return `${pre || '작품 기획'} - ${K ? K.n : (P ? P.f === 'anime' : ani) ? '애니메이션' : '영상'}`; }
// 목록 고정 (v182): 회사마다 6개월 동안 같은 목록 (key마다 처음 부를 때 gen으로 만든다)
// v368: 기획 팀 — 기획 PD가 둘 이상이면 저마다 지금 보여 주는 수만큼 따로 모아 오고 (세계에 있는 사람만), 그 분야를 가장 잘 보는 PD가 원래 수만큼 추린다
//   (사용자 '기획-직원개편' 기획 PD: "A&R 팀과 동일한 매커니즘으로 … 대본은 대본을 잘 보는 PD, 배우는 배우를 잘 보는 PD" · 수는 이즈가 정함 — 기획-v366.md)
//   추리는 눈: 그 PD의 눈 × 회의실 (100까지) — A&R 심사와 같은 눈금 (album.js albEarSd). PD가 한 명 이하면 예전 그대로 (모으는 수 · 난수 같음)
function coPdN(s, P) { return P && coOn(s) ? Math.max(1, coPdL(s, P).length) : 1; }
function coPdCut(s, P, k, L, n, sc) {
  if (L.length <= n) return L;
  const t = coT(s), f = P && (typeof P === 'object' ? coPF(P) : P), D = f ? coPdL(s, P) : [];
  if (!D.length) return L.slice(0, n);
  const E = coEyeFn('pd', k), b = D.reduce((a, x) => E(x, k) > E(a, k) ? x : a), eye = Math.min(100, E(b, k) * coMeet(s, t, f, 'pd', { L: D })), sd = (30 - 25 * eye / 100) * 0.45;
  return L.map(x => ({ x, v: sc(x) + U.normal(0, sd) })).sort((a, c) => c.v - a.v).slice(0, n).map(z => z.x);
}
function coMkt(s, t, key, gen) { const per = Math.floor(s.t / 6); if (!t.mkt || t.mkt.per !== per) { coCastEnd(s, t); t.mkt = { per, L: {} }; } return t.mkt.L[key] || (t.mkt.L[key] = gen()); }
// v321: 지난 6개월 캐스팅 후보 가운데 만나지도 (rel '업계' 그대로) 섭외하지도 않은 세계 사람은 세계로 돌려보낸다 (내 회사 직원 지원자 coClean과 같게)
//   켄고 검수: 진짜 사람이 되면 세계의 한 해(나이 듦 · 세상을 떠남) · 다른 일 (트레이너 · 선생님 · 직원 지원자 · 업계 데뷔) · 보관함에서 빠진 채로 쌓였다
//   남기는 사람: 회사 기록(작품 · 출연 · 거절 — 지난 후보 목록 t.mkt는 빼고) · 대기 중인 창 (기획 중인 작품)에 번호가 있는 사람, 세계 기록이 없는 사람 (예전 저장의 즉석 인물)
function coCastEnd(s, t) {
  if (!t.mkt || !t.mkt.L || !wOn(s)) return;
  const ids = new Set();
  for (const k in t.mkt.L) { const o = t.mkt.L[k]; if (k.startsWith('cast:') && o) for (const id of (o.ids || []).concat(o.rk || [])) ids.add(id); }
  coCastFree(s, t, ids, '');
}
//   v368: 기획 팀이 모았다가 추려 낸 배우 · 성우도 바로 세계로 (more: 지금 시장 목록 — 다른 배역 후보에 같은 사람이 있으면 남긴다)
function coCastFree(s, t, ids, more) {
  if (!ids.size || !wOn(s)) return;
  const keep = JSON.stringify(Object.assign({}, t, { mkt: null })) + JSON.stringify(s.pending || null) + JSON.stringify(s.queue || null) + (more || '');
  for (const id of ids) {
    const x = s.people[id];
    if (!x || x.coT || x.co || !s.w.P[id] || keep.includes(`"${id}"`) || pBack(x) || !x.ind || x.rel !== '업계') continue;
    wSeen(s, x); delete s.people[id];
  }
}
// 시장에서 산 작품은 목록에서 뺀다 (제작을 시작할 때)
function coMktUse(t, P) { const L = P.mk && t.mkt && t.mkt.L[P.mk]; const m = Array.isArray(L) && L.find(x => x.id === P.mkId); if (m) m.used = 1; }
// 받아 줄지: 사람(곳)마다 그해 정해진 수(0~1)가 섭외 가능성보다 작으면 받는다. 같은 해에 다시 물어도 같은 답 (가능성이 오르면 바뀔 수 있다)
function coRoll(s, id, k) { return hashN(`${id}:${calY(s)}:${k}`) % 1000 / 1000; }
// 사람마다 정해진 몸값 흔들림 (0.9~1.1)
function coFeeF(id) { return 0.9 + hashN(`${id}:fee`) % 201 / 1000; }
// 뒤로 가기: 앞으로 갈 때 지금 창(id · 창 정보 · 창에 들어올 때의 계획 P0)을 계획 P.bk에 쌓고, 뒤로 가면 꺼내서 그 창을 그때 모습 그대로 다시 연다
// 같은 창을 다시 여는 것(거절당해 다시 고르기 · 조연을 더 찾기)은 쌓지 않는다
function coSnapP(P) { const o = Object.assign({}, P); delete o.bk; return JSON.parse(JSON.stringify(o)); }
function coSnapIn(d) { if (d.P && !d.P0) d.P0 = coSnapP(d.P); }
function coNext(s, d, from, to, x) { const dd = Object.assign({}, d); delete dd.P; delete dd.no; x.P.bk = ((d.P && d.P.bk) || []).concat([{ id: from, d: dd }]); fireEvent(s, to, x); }
function coBack(s, d) {
  const st = ((d.P && d.P.bk) || []).slice(), prev = st.pop();
  if (!prev) return '';
  const nd = Object.assign({}, prev.d);
  if (nd.P0) { nd.P = coSnapP(nd.P0); nd.P.bk = st; }
  fireEvent(s, prev.id, nd);
  return '';
}
function coCanBack(d) { return !!(d.P && d.P.bk && d.P.bk.length); }
// 고르는 창의 '← 뒤로' 선택지 (CEO는 누르지 않는다: company.js ceoPickI · ceoFirstOk)
function coBackCh(d) { return coCanBack(d) ? [{ t: '← 뒤로', back: true, f: s => coBack(s, d) }] : []; }
// 적는 창의 '← 뒤로' 버튼 (ev.fbtn)
function coBackFb(d) { return coCanBack(d) ? [{ t: '← 뒤로', back: true, f: s => coBack(s, d) }] : []; }
// 1. 무엇을 만들까: 종류만 (v182: 장르는 작품 표에서 본다)
function coPlanForm(s, f, pt) {
  const t = coT(s), ani = f === 'anime', KS = ani ? A_KIND : V_KIND, k = coTier(t, f), F = [{ type: 'head', label: '무엇을 만들까', grid: true }], pr = (coPdFree(s, t, f, pt) || {}).rid, tmd = pvPj(s, { f, pt: pr }).tmd || 0, sh = kind => coPShoot({ f, kind, tmd, pt: pr }, 0, s); // v397: 투자하는 시간 방침 · v481: 기획 PD · 연구까지 셈한 어림
  // v201: 제작비가 싼 것부터 (지금 회사 크기의 최대 제작비 → 최소 제작비 순)
  Object.keys(KS).sort((a, b) => KS[a].bud[k] - KS[b].bud[k] || KS[a].bud[0] - KS[b].bud[0]).forEach((kk, i) => { const K = KS[kk]; F.push({ k: 'kind', type: 'radio', v: kk, on: i === 0, label: K.n, sub: `제작비 ${fmtWon(coRsPay(s, { f }, K.bud[0]))}~${fmtWon(coRsPay(s, { f }, K.bud[k]))} · ${ani ? `만드는 데 ${K.prep + sh(kk) + K.post}개월` : `준비·촬영 ${K.prep + sh(kk)}개월`} · ${V_CH_N[K.ch]}` }); });
  return F;
}
function coPlanSubmit(s, d, f, v) {
  const KS = f === 'anime' ? A_KIND : V_KIND;
  if (!KS[v.kind]) return { err: '무엇을 만들지 골라 주세요' };
  const P = { kind: v.kind };
  if (f === 'anime') P.f = 'anime';
  const y = coPdFree(s, coT(s), f, d.pt); if (y && y.rid) P.pt = y.rid; // v384: 맡을 기획 팀
  if (v.ceoIp) P.ceoIp = v.ceoIp;
  pvPj(s, P); // v397: 그 본부의 올해 제작 방침을 이 기획에 적는다 (policy.js)
  coNext(s, d, f === 'anime' ? 'co_aplan' : 'co_vplan', 'co_vip', { P });
  return {};
}
E({
  id: 'co_vplan', cat: (s, d) => coCat(d, false), title: '무엇을 만들까?', tag: 'career', noRes: 'toast',
  cond: s => coOn(s) && !!coT(s).f.video,
  text: s => { const t = coT(s); return `다음 작품을 기획한다. 무엇을 만들지 고른다. 장르는 작품을 고를 때 본다.\n\n${coSizeN(t, 'video')} · 자본금 ${fmtWon(coM(t, 'video'))} · 고를 수 있는 제작비 ${V_BUD_N.slice(0, coVTier(t) + 1).join('·')}`; },
  form: (s, d) => coPlanForm(s, 'video', d && d.pt),
  submitT: () => '다음 ▶',
  submit: (s, d, v) => coPlanSubmit(s, d, 'video', v),
  cancel: () => '', cancelT: () => '그만둔다',
});
// 2. 어느 IP로 만들까: 후속작은 우리 회사 작품 중 고른 종류와 같은 것만
function coSeqOpts(s, P) {
  const t = coT(s);
  if (P.f === 'anime') return coAIps(t).filter(o => o.kind === P.kind).map(o => ({ title: o.title, seq: Object.assign({}, o.seq, { title: o.title }), from: o.from }));
  return coVIps(t).filter(w => w.kind === P.kind).map(w => ({ title: coVSeqTitle(w), seq: { ip: w.ip, n: w.n + 1, prevSc: w.sc, prevDir: w.dir, prevLead: w.lead, base: w.base, genre: w.genre, title: coVSeqTitle(w) }, from: w }));
}
// 다 써 둔 내 원고: 영상은 같은 종류로 쓴 것만, 애니는 아무거나
function coMyOrig(s, P) { return myScripts(s).filter(x => x.st === 'done' && (P.f === 'anime' || x.tk === P.kind)); }
function coMyWb(s, P, sn) { return wbMyWorks(s).filter(w => w.sn === sn && !w[P.f === 'anime' ? 'anime' : 'video']); }
E({
  id: 'co_vip', cat: (s, d) => coCat(d), title: '어느 IP로 만들까?', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) { coSnapIn(d); },
  text: (s, d) => `${josa(coPKindN(d.P), '을를')} 무엇으로 만들까? 새 이야기로 만들거나, 우리 회사 작품의 후속작을 만들거나, 웹툰 · 웹소설 판권을 사서 만든다.`,
  ch: (s, d) => {
    const P = d.P, ani = P.f === 'anime', sq = coSeqOpts(s, P), mine = coMyOrig(s, P).length, go = ip => s => { P.ip = ip; coNext(s, d, 'co_vip', 'co_vpick', { P }); return ''; };
    const wb = sn => { const n = coMyWb(s, P, sn).length; return `${sn} 판권을 사서 만든다 · 원작 독자가 기대를 보탠다${n ? ` · 내 ${sn} ${n}편` : ''}`; };
    return [
      { t: '오리지널', h: `시나리오 작가가 새로 쓴 ${ani ? '기획안' : '각본'}을 산다${mine ? ` · 다 써 둔 내 원고 ${mine}편` : ''}`, f: go('orig') },
      { t: '후속작', h: sq.length ? `우리 회사 ${coPKindN(P)} ${sq.length}편 · 저번 작품 팬들이 기다린다 (장르는 저번 그대로)` : `이어 만들 만한 우리 회사 ${josa(coPKindN(P), '이가')} 아직 없다`, ok: () => sq.length > 0, f: go('seq') },
      { t: '웹툰 원작', h: wb('웹툰'), f: go('toon') },
      { t: '웹소설 원작', h: wb('웹소설'), f: go('novel') },
    ].concat(coBackCh(d), [{ t: '그만둔다', no: 1, f: () => '작품 기획을 접었다.' }]);
  },
});
// 3. 어느 작품으로 할까: 고른 IP의 작품을 표로 (시장에 나온 것 · 우리 회사 후속작 · 내 원고 · 내 웹툰 · 웹소설). 시장 목록은 6개월 동안 그대로 (coMkt)
function coVRightsPrice(kind, fans, q) { return Math.round(V_KIND[kind].script * 0.8 * Math.sqrt(fans / 1e5) * (0.6 + q / 100) * U.fl(0.85, 1.15) / 1e6) * 1e6; }
E({
  id: 'co_vpick', cat: (s, d) => coCat(d), title: '어느 작품으로 할까?', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) {
    coSnapIn(d);
    if (d.ms) return;
    const P = d.P, f = coPF(P), ani = f === 'anime', t = coT(s), k = coTier(t, f), G = ani ? ANIME_TRENDS : DRAMA_TRENDS, tr = (ani ? (s.trendTV || {}).anime : s.trendTV.drama) || G[0];
    const ttl = g => ani ? animeTitle(g) : dramaTitle(g), pv = (h => h && h.plc && h.plc.v)(pvPjH(s, P)), gen = i => pv && pv.g === 'fx' ? pv.fg : i === 0 && U.chance(pv ? PV.pd.co[pv.g] : 0.5) ? tr : U.pick(pv && pv.g === 'nw' ? G.filter(x => x !== tr) : G); // v397: 장르 방침
    const sp = q => ani ? coAScriptPrice(P.kind, q) : coVScriptPrice(P.kind, q), sq = w => U.clamp(Math.round(lv(w, 'script') * 0.6 + U.int(5, 40) + k * 2), 10, 95);
    const L = d.ms = [];
    if (P.ip === 'seq') for (const o of coSeqOpts(s, P)) {
      const key = `sq:${f}:${o.seq.ip}:${o.seq.n}:${P.kind}${coPtK(t, P)}`, c = coMkt(s, t, key, () => { const w = pickIndustry(s, '시나리오 작가'), q = sq(w); return { id: 'mw' + U.uid(), w: w.id, q, price: sp(q) }; });
      L.push({ id: c.id, title: o.title, genre: o.seq.genre, q: c.q, w: c.w, price: c.price, seq: o.seq, prev: `「${o.from.title}」 ${o.from.res}`, need: coCastNeed(c.id) });
    } else if (P.ip === 'toon' || P.ip === 'novel') {
      const sn = P.ip === 'toon' ? '웹툰' : '웹소설', key = `w:${f}:${P.kind}:${P.ip}${coPtK(t, P)}`;
      const M = coMkt(s, t, key, () => { const M = []; for (let i = 0, m = coPdN(s, P); i < 4 * m; i++) {
        const g = gen(i % 4), w = i < 4 ? pickIndustry(s, sn + ' 작가', y => !M.some(m => m.w === y.id), 0.3) : pickReal(s, sn + ' 작가', y => !M.some(m => m.w === y.id), 0.3); if (!w) break;
        const fans = Math.round(Math.pow(10, U.fl(4.3, 6.5)) / 1e3) * 1e3, q = U.clamp(Math.round(lv(w, 'script') * 0.5 + U.int(10, 40) + (Math.log10(fans) - 5) * 4), 10, 95);
        M.push({ id: 'mw' + U.uid(), src: sn, title: ttl(g), genre: g, q, w: w.id, fans, price: ani ? coARightsPrice(P.kind, fans, q) : coVRightsPrice(P.kind, fans, q) }); } return coPdCut(s, P, 'script', M, 4, m => m.q); });
      for (const m of M) if (!m.used) L.push(Object.assign({ mk: key, need: coCastNeed(m.id) }, m));
      // 내가 완결한 웹툰 · 웹소설 (js/webnovel.js): 판권료가 없다 (드라마 · 영화는 각색료만)
      for (const w of coMyWb(s, P, sn)) L.push({ id: w.id, src: sn, mine: 1, title: w.title, genre: ani ? w.g : WB_DRAMA_G[w.g] || '로맨스', q: w.q, w: 'me', wbId: w.id, fans: w.peak, price: ani ? 0 : coMkt(s, t, `own:${w.id}:${P.kind}`, () => Math.round(coVScriptPrice(P.kind, w.q) * 0.5 / 1e6) * 1e6), need: coCastNeed(w.id) });
    } else {
      const key = `w:${f}:${P.kind}:orig${coPtK(t, P)}`;
      const M = coMkt(s, t, key, () => { const M = []; for (let i = 0, m = coPdN(s, P); i < 4 * m; i++) { const g = gen(i % 4), w = i < 4 ? pickIndustry(s, '시나리오 작가', y => !M.some(m => m.w === y.id)) : pickReal(s, '시나리오 작가', y => !M.some(m => m.w === y.id)); if (!w) break; const q = sq(w); M.push({ id: 'mw' + U.uid(), title: ttl(g), genre: g, q, w: w.id, price: sp(q) }); } return coPdCut(s, P, 'script', M, 4, m => m.q); });
      for (const m of M) if (!m.used) L.push(Object.assign({ mk: key, need: coCastNeed(m.id) }, m));
      for (const sc of coMyOrig(s, P)) L.push({ id: sc.id, mine: 1, title: sc.title, genre: sc.genre, q: sc.q, w: 'me', scId: sc.id, price: 0, need: coCastNeed(sc.id) });
    }
  },
  tbl(s, d) { return Object.assign(chPplTbl(s, this.ch(s, d), [['t', '제목'], ['src', '종류'], ['gen', '장르'], ['q', d.P.f === 'anime' ? '이야기' : '각본'], ['w', '작가'], ['fans', '원작 독자'], ['prev', '저번 작품'], ['cast', d.P.f === 'anime' ? '배역 (성우)' : '배역 (배우)'], ['price', '값']], '이 작품으로 한다'), { sort: ['q', -1] }); },
  text: (s, d) => { const P = d.P; return `${CO_IP_N[P.ip] || ''} ${coPKindN(P)} — 어느 작품으로 할까?${coRep(s, 'script', P, '원고는 내가 직접 읽어 봤다.')}${P.ip === 'seq' ? ' 후속작은 시나리오 작가가 이어서 쓴다.' : ''}\n\n배역은 그 작품에 꼭 필요한 주연 · 조연의 남녀 수다.`; },
  ch: (s, d) => {
    const P = d.P, ani = P.f === 'anime', v = coVView(s, 'script', P), tr = ani ? (s.trendTV || {}).anime : s.trendTV.drama, C = [];
    for (const m of d.ms) {
      const w = m.w === 'me' ? me(s) : s.people[m.w], wn = m.w === 'me' ? '나' : w ? `${w.name} 작가` : '-', gr = m.mine ? myScriptGrade(s, m.q) : grade5(v, m.q, 'q', 'script');
      const kind = m.mine ? `내 ${m.src || '원고'}` : m.src || (m.seq ? `${m.seq.n}편째` : ani ? '오리지널 기획안' : '오리지널 각본'), need = m.need || CO_NEED0, nt = `주연 ${coNeedTxt(need.lead)} · 조연 ${coNeedTxt(need.sup)}`;
      C.push({ row: { t: [m.title, `「${m.title}」`], src: [kind, kind], gen: [m.genre, m.genre], q: coCellG(gr, 'q'), w: [wn, wn], fans: [m.fans || 0, m.fans ? fmtFans(m.fans) : '-'], prev: [m.prev || '', m.prev || '-'], cast: [nt, nt], price: [m.price, m.price ? fmtWon(m.price) : '-'] }, tr: m.genre === tr, t: `「${m.title}」 ${m.genre} · ${kind}`, h: m.price ? fmtWon(m.price) : '', f: s => {
        Object.assign(P, { title: m.title, genre: m.genre, q: m.q, writer: m.wbId ? null : m.w, price: m.price, scId: m.scId, wbId: m.wbId, lic: !!m.src, src: m.src ? { kind: m.src, fans: m.fans } : m.seq ? m.seq.src || null : null, need: m.need || CO_NEED0, mk: m.mk || null, mkId: m.mk ? m.id : null });
        if (m.seq) P.seq = m.seq;
        coNext(s, d, 'co_vpick', ani ? 'co_adir' : 'co_vdir', { P }); return '';
      } });
    }
    return C.concat(coBackCh(d), [{ t: '그만둔다', no: 1, f: () => '작품 기획을 접었다.' }]);
  },
});
const CO_IP_N = { orig: '오리지널', seq: '후속작', toon: '웹툰 원작', novel: '웹소설 원작' };

// ───── 2. 각본 ─────
// 시장에 나온 각본 3편 (후속작이면 같은 장르·제목으로 쓴 각본) · 서랍 속 다 써 둔 내 원고 (새 작품만)
function coVScriptPrice(kind, q) { return Math.round(V_KIND[kind].script * (0.6 + q / 100) * U.fl(0.8, 1.2) / 1e6) * 1e6; }
E({
  id: 'co_vscript', cat: (s, d) => coCat(d), title: '각본 고르기', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) {
    const P = d.P, t = coT(s);
    d.ms = [];
    for (let i = 0; i < 3; i++) {
      const genre = P.seq ? P.seq.genre : i === 0 && U.chance(0.5) ? s.trendTV.drama : U.pick(DRAMA_TRENDS), w = pickIndustry(s, '시나리오 작가');
      const q = U.clamp(Math.round(lv(w, 'script') * 0.6 + U.int(5, 40) + coVTier(t) * 2), 10, 95);
      d.ms.push({ title: P.seq ? P.seq.title : dramaTitle(genre), genre, q, w: w.id, price: coVScriptPrice(P.kind, q) });
    }
  },
  // v178: 곡 고르기처럼 표로 (내 원고 · 내 웹툰 · 웹소설은 표 아래 버튼)
  tbl(s, d) { return Object.assign(chPplTbl(s, this.ch(s, d), [['t', '제목'], ['gen', '장르'], ['q', '각본'], ['w', '작가'], ['price', '각본료']], '이 각본으로 한다'), { sort: ['q', -1] }); },
  text: (s, d) => `${d.P.seq ? `「${d.P.seq.title}」` : `새 ${vKindN(d.P.kind)}`} 각본을 고른다.${coRep(s, 'script', d.P, '원고는 내가 직접 읽어 봤다.')}`,
  ch: (s, d) => {
    const P = d.P, v = coVView(s, 'script', d.P), C = [];
    for (const m of d.ms) { const w = s.people[m.w]; C.push({ row: { t: [m.title, `「${m.title}」`], gen: [m.genre, m.genre], q: coCellG(grade5(v, m.q, 'q', 'script'), 'q'), w: [w ? w.name : '-', w ? `${w.name} 작가` : '-'], price: [m.price, fmtWon(m.price)] }, t: `「${m.title}」 ${m.genre} · 각본 ${grade5(v, m.q, 'q', 'script')}`, tr: m.genre === s.trendTV.drama, h: `${w ? w.name : '-'} 작가 · 각본료 ${fmtWon(m.price)}`, f: s => { Object.assign(P, { title: m.title, genre: m.genre, q: m.q, writer: m.w, price: m.price }); fireEvent(s, 'co_vdir', { P }); return ''; } }); }
    if (!P.seq) for (const sc of myScripts(s).filter(x => x.st === 'done' && x.tk === P.kind)) C.push({ t: `내 원고 「${sc.title}」 ${sc.genre} · 완성도 ${myScriptGrade(s, sc.q)}`, tr: sc.genre === s.trendTV.drama, h: '내가 쓴 원고', f: s => { Object.assign(P, { title: sc.title, genre: sc.genre, q: sc.q, writer: 'me', scId: sc.id, price: 0 }); fireEvent(s, 'co_vdir', { P }); return ''; } });
    // 내가 완결한 웹툰·웹소설 (js/webnovel.js): 원작료 없이 각색료만 낸다
    if (!P.seq) for (const w of wbMyWorks(s).filter(x => !x.video)) { const g = WB_DRAMA_G[w.g] || '로맨스', price = Math.round(coVScriptPrice(P.kind, w.q) * 0.5 / 1e6) * 1e6; C.push({ t: `내 ${w.sn} 「${w.title}」 원작 · ${g}`, tr: g === s.trendTV.drama, h: `독자 ${fmtFans(w.peak)} · 각색료 ${fmtWon(price)}`, f: s => { Object.assign(P, { title: w.title, genre: g, q: w.q, writer: null, wbId: w.id, price }); fireEvent(s, 'co_vdir', { P }); return ''; } }); }
    return C.concat([{ t: '그만둔다', no: 1, f: () => '작품 기획을 접었다.' }]);
  },
});

// ───── 3. 감독 ─────
// 감독 · 작화감독 후보 (v182): 회사마다 6개월 동안 같은 3명 (후속작이면 저번 감독이 맨 앞에). 거절한 사람은 그 기획에서 흐리게 (P.no)
//   v368: k · sc — 기획 팀이 더 모았을 때 추리는 분야와 실력 (f: 그 회사)
function coStaffPool(s, t, key, job, P, k, sc) { return coMkt(s, t, key + coPtK(t, P), () => { const L = []; while (L.length < 3) L.push(pickIndustry(s, job, y => !L.includes(y), 0.4)); for (let i = 3, m = coPdN(s, P); i < 3 * m; i++) { const y = pickReal(s, job, y => !L.includes(y), 0.4); if (!y) break; L.push(y); } return coPdCut(s, P, k, L, 3, sc).map(x => x.id); }).map(id => s.people[id]).filter(x => x && x.alive !== false); }
function coNoIs(P, id) { return (P.no || []).includes(id); }
function coNoAdd(P, id) { if (!coNoIs(P, id)) (P.no = P.no || []).push(id); }
function coVDirFee(kind, x) { return Math.round((V_KIND[kind].dir * (0.5 + lv(x, 'direct') / 80) + (x.fame || 0) * V_KIND[kind].star * 0.3) * coFeeF(x.id) / 1e6) * 1e6; }
// 섭외 가능성: 각본이 좋을수록, 회사가 클수록·평판이 좋을수록 쉽다. 이름난 감독, 실력 좋은 감독일수록 까다롭다
function coVHireP(s, t, P, x, k, sup) {
  // v186: 우리 회사 작품으로 처음 캐스팅한 신인(x.myDeb)은 나중에 크게 떠도 우리 작품 제안을 잘 받아 준다: 유명세로 까다로워지는 몫이 40%만, 의리 +8
  const star = Math.log10(1 + (x.fame || 0)), f = coPF(P), F = t.f[f], loyal = x.myDeb ? 1 : 0;
  // v395: 그 회사 본부장 (대표의 설득이 더 높으면 대표)가 설득한다 (곡선 coHHc: 설득 30이면 +1 · 70이면 +7 · 100이면 +14 — 예전엔 헤드헌터)
  const hh = typeof coPers === 'function' ? 14 * coPers(s, f) : 0;
  return U.clamp(U.sig((P.q * 0.4 + coTier(t, f) * 7 + F.rep * 0.15 + (P.lvlHint || 0) + (sup ? 10 : 0) - star * 6 * (loyal ? 0.4 : 1) + loyal * 8 - lv(x, k) * 0.15 + 16 + hh) / 7) + relBonus(s, x), 0.05, 0.95);
}
// v178: 감독 · 배우 · 성우 · 작화감독 섭외도 오디션처럼 표로 (company.js chPplTbl): 이름 · 성별 · 나이 · 실력(보는 눈의 범위) · 팬 · 돈 · 섭외 가능성 · 관계 · 비고
const CO_PJ_COLS = Object.fromEntries([['direct', '연출', '연출료'], ['acting', '연기', '출연료'], ['art', '그림', '계약금']].map(([k, n, fee]) => [k, [[k, n], ['fame', '팬'], ['fee', fee], ['p', '섭외 가능성'], ['rel', '관계'], ['nt', '비고']]]));
function coPjRow(s, x, v, ks, c, feeN, nt) { return Object.assign(pplCells(s, x, v, ks), { fee: [c.fee, fmtWon(c.fee)], p: [c.p == null ? 1 : c.p, c.p == null ? '꼭 해 준다' : fmtPct(c.p)], nt: [nt ? 1 : 0, nt || ''] }); }
E({
  id: 'co_vdir', cat: (s, d) => coCat(d), title: '감독 섭외', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) {
    coSnapIn(d);
    if (d.c) return;
    const P = d.P, t = coT(s), L = coStaffPool(s, t, `dir:video:${P.kind}`, '연출감독', P, 'direct', x => lv(x, 'direct')), back = P.seq && s.people[P.seq.prevDir];
    if (back && back.alive !== false && !L.includes(back)) L.unshift(back);
    d.c = L.map(x => ({ id: x.id, fee: Math.round(coVDirFee(P.kind, x) * (back === x ? 1.3 : 1) / 1e6) * 1e6, p: coVHireP(s, t, P, x, 'direct'), back: back === x }));
  },
  text: (s, d) => `「${d.P.title}」 감독을 섭외한다.${coRep(s, 'direct', d.P)}\n${coPersTxt(s, coPF(d.P))}${d.no ? `\n\n${d.no}` : ''}`,
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), PPL_COLS.concat(CO_PJ_COLS.direct), '섭외 제안을 한다'); },
  ch: (s, d) => {
    const P = d.P, v = coVView(s, 'direct', d.P), C = d.c.filter(c => s.people[c.id]).map(c => {
      const x = s.people[c.id];
      const no = coNoIs(P, x.id);
      return { pid: x.id, ok: () => !no, row: coPjRow(s, x, v, ['direct'], c, '연출료', no ? '거절했다' : c.back ? '저번 감독' : ''), t: `${x.name} 감독 — 연출 ${coLvSee(v, x, 'direct')} · 팬 ${fmtFans(x.fame || 0)}${c.back ? ' · 저번 감독' : ''}`, h: `연출료 ${fmtWon(c.fee)} · 섭외 가능성 ${fmtPct(c.p)} · ${relWord(x)}`, f: s => {
        const ok = coRoll(s, x.id, 'hire') < c.p; coPersUse(s, coPF(P), ok ? 1 : 0, ok ? 0 : 1);
        if (ok) { Object.assign(P, { dir: x.id, dirFee: c.fee }); coNext(s, d, 'co_vdir', 'co_vcast', { P }); return `${josa(x.name, '이가')} 「${P.title}」 연출을 맡기로 했다.`; }
        coNoAdd(P, x.id); fireEvent(s, 'co_vdir', { P, c: d.c, no: `${josa(x.name, '이가')} 거절했다. 다른 감독을 찾아본다.` });
        return `${josa(x.name, '이가')} 「${P.title}」 연출 제안을 거절했다.`;
      } };
    });
    if (has(me(s), 'direct')) C.push({ t: `내가 연출한다 — 연출 ${lvi(me(s), 'direct')}`, h: '촬영하는 동안 스트레스가 쌓인다', f: s => { Object.assign(P, { dir: "me", dirFee: 0 }); coNext(s, d, 'co_vdir', 'co_vcast', { P }); return `${josa(`「${P.title}」`, "은는")} 내가 직접 연출하기로 했다.`; } });
    return C.concat(coBackCh(d), [{ t: '그만둔다', no: 1, f: () => '작품 기획을 접었다.' }]);
  },
});

// ───── 4. 주연 · 조연 (애니는 성우) ─────
// 주연 1~2명과 조연을 합쳐 4명 이상, 작품마다 정한 성별 조건(P.need)을 채워야 마칠 수 있다. 4명을 넘기면 자본금이 출연료를 감당하는 만큼 더 쓸 수 있다 (v180: 조연은 몇 명이든)
const CO_V_CAST = { min: 4, max: 8, leads: 2 };
function coVCastFee(P, x, role) { const V = coPK(P); return Math.round((V.cast + (x.fame || 0) * V.star) * (role === 'sup' ? 0.4 : 1) * coFeeF(x.id) / 1e6) * 1e6; }
// 섭외한 배우 목록 (예전 세이브에서 만들던 작품은 주연·조연 한 명씩)
function coVCast(P) { return P.cast || [{ id: P.lead, role: 'lead', fee: P.leadFee || 0 }, { id: P.sup, role: 'sup', fee: P.supFee || 0 }].filter(c => c.id); }
function coVCastFees(P) { return coVCast(P).reduce((a, c) => a + (c.fee || 0), 0); }
function coVCastN(s, P, role) { return coVCast(P).filter(c => c.role === role).map(c => (s.people[c.id] || {}).name || '-').join('·'); }
function coVCastLine(s, P) { const sp = coVCastN(s, P, 'sup'); return `주연 ${coVCastN(s, P, 'lead') || '-'}${sp ? ` · 조연 ${sp}` : ''}`; }
// v186: 신인으로 캐스팅한 배우 · 성우는 '우리 작품으로 데뷔'로 남는다 (coVHireP 의리)
function coMarkDeb(s, P) { for (const c of coVCast(P)) { const x = c.rk && s.people[c.id]; if (x) x.myDeb = 1; } }
// 작품 줄의 사람 칩 (v177): 감독 · 작화감독 · 원화 · 주연 · 조연을 누르면 그 사람 정보 창
function coPjPpl(s, P) { const L = []; const add = (id, r) => { if (id && id !== 'me' && s.people[id]) L.push({ id, lab: `${r} ${s.people[id].name}` }); }; add(P.dir, '감독'); add(P.key, '작화감독'); for (const id of P.team || []) add(id, '원화'); for (const c of coVCast(P)) add(c.id, c.role === 'lead' ? '주연' : '조연'); return L; }
// v180: 주연을 먼저 확정하고 조연으로 넘어간다. 표에서 여러 명을 체크해 한꺼번에 제안한다 (주연은 2명까지, 조연은 몇 명이든)
// 성별 조건(P.need, 작품마다)을 채워야 다음으로 넘어간다
// v182: 후보는 회사마다 6개월 동안 같다 (coCastPool). 거절한 사람은 흐리게 남고, 새 사람이 더 들어오지 않는다. 신인(꼭 해 준다)이 남녀 몇 명씩 있어 조건은 언제나 채울 수 있다
//   영상 주연 후보는 나이대가 비슷하다 (가운데 나이 ±3세, 성우는 상관없다)
// v321: 후보는 세계의 사람 (npc.js 'v321' 구역 — 이미 만난 배우 35% · 업계 배우 · 성우 · 일 없는 세계 사람 가운데 연기를 하는 무명 배우). 맞는 사람이 모자라면 후보가 그만큼 적다
//   신인은 업계 활동도 지난 일도 없는 일 없는 세계 사람 (주연은 나이대 → 가까운 나이, 조연은 19~27 → 18~35살). 세계에 아무도 없을 때만 예전처럼 새 사람 (성별 조건을 언제나 채울 수 있게)
function coRookieFee(P, role) { return Math.round(coPK(P).cast * (role === 'lead' ? 0.3 : 0.15) / 1e5) * 1e5; }
function coCastPool(s, t, P, role) {
  const f = coPF(P), ani = f === 'anime', job = ani ? '성우' : '배우', lead = role === 'lead';
  return coMkt(s, t, `cast:${f}:${P.kind}:${role}${coPtK(t, P)}`, () => {
    const band = !ani && lead ? (a => [a - 3, a + 3])(U.int(23, 38)) : null, inBand = x => !band || (pAge(s, x) >= band[0] && pAge(s, x) <= band[1]);
    const L = [], ok = y => y.alive !== false && y.id !== s.me && !L.includes(y) && inBand(y) && has(y, 'acting');
    const W = wOn(s) && npcOn(s) && typeof wActNpc === 'function', y0 = calY(s), inB = r => !band || y0 - r.by >= band[0] && y0 - r.by <= band[1];
    const known = people(s, x => x.job === job && ok(x));
    if (known.length) L.push(W ? wActSync(s, U.pick(known), job) : U.pick(known));
    const pickG = g => {
      const have = industry(s, job, y => gNn(y) === g && ok(y));
      if (!W) return have.length && U.chance(0.35) ? U.pick(have) : makeIndustry(s, job, Object.assign({ g }, band ? { age: U.int(band[0], band[1]) } : {}));
      if (have.length && U.chance(0.35)) return wActSync(s, U.pick(have), job);
      const no = L.map(x => x.id), C = wActNpcs(s, job, (r, x) => r.g === g && inB(r) && !no.includes(r.id) && (!x || ok(x) && !x.coT));
      if (C.length && U.chance(WA.np)) return wActNpc(s, U.pick(C), job);
      const r = wActFree(s, WA.lo, g, band ? band[0] : 20, band ? band[1] : 60, false, no);
      if (r) return wActMake(s, job, r, WA.fu);
      return C.length ? wActNpc(s, U.pick(C), job) : have.length ? wActSync(s, U.pick(have), job) : null;
    };
    //   v368: 기획 PD가 여럿이면 저마다 모은다 (더 모으는 몫은 세계에 있는 사람만 — W) → 연기를 가장 잘 보는 PD가 남녀 반씩 추린다 · 추려 낸 사람은 바로 세계로
    const N = lead ? 6 : 8, m = W ? coPdN(s, P) : 1;
    for (let i = 0; L.length < N * m && i < 20 * m; i++) {
      const nm = L.filter(x => gNn(x) === '남').length, nf = L.length - nm, g = nm < nf ? '남' : nf < nm ? '여' : U.pick(['남', '여']), x = pickG(g) || pickG(g === '남' ? '여' : '남');
      if (!x) break;
      if (!L.includes(x)) L.push(x);
    }
    if (L.length > N) {
      const sc = x => lv(x, 'acting'), cut = (A, n) => coPdCut(s, P, 'acting', A, n, sc);
      let A = cut(L.filter(x => gNn(x) === '남'), N / 2).concat(cut(L.filter(x => gNn(x) !== '남'), N / 2));
      if (A.length < N) A = A.concat(cut(L.filter(x => !A.includes(x)), N - A.length));
      const out = new Set(L.filter(x => !A.includes(x)).map(x => x.id));
      L.length = 0; L.push(...A);
      coCastFree(s, t, out, JSON.stringify(t.mkt && t.mkt.L || null) + JSON.stringify(L.map(x => x.id)));
    }
    for (const x of kidAct(s, job)) if (ok(x)) L.push(W ? wActSync(s, x, job) : x); // v473: 배우 · 성우인 자녀는 나이대가 맞으면 늘 후보에 (kid.js)
    // 신인: 성별 조건을 언제나 채울 수 있게 주연은 남녀 2명씩, 조연은 3명씩
    const rk = [];
    for (const g of ['남', '여']) for (let i = 0; i < (lead ? 2 : 3); i++) {
      //   세계에 맞는 신인이 없으면 넓혀 본다 — 주연은 나이대에서 3살씩 가까운 나이로 (18~45살, 창에 '나이대 밖인 신인도 있다'고 적는다), 조연은 18~35살
      //     봇: 지난 활동이 없는 일 없는 사람은 대부분 20대 초반이라 (꿈을 접은 지 3년이면 보관함 — W_ARC_Q) 30대 주연 나이대에는 거의 없다
      const no = L.map(x => x.id).concat(rk);
      let r = W ? wActFree(s, WA.rlo, g, band ? band[0] : 19, band ? band[1] : 27, true, no) : null;
      if (W && !r && !band) r = wActFree(s, WA.rlo, g, 18, 35, true, no);
      for (let k = 3; W && !r && band && k <= 24; k += 3) r = wActFree(s, WA.rlo, g, Math.max(18, band[0] - k), Math.min(45, band[1] + k), true, no);
      if (r) { const x = wActMake(s, job, r, WA.fr); x.fame = U.clamp(x.fame, 20, 300); rk.push(x.id); }
      else rk.push(makeIndustry(s, job, { g, age: band ? U.int(band[0], band[1]) : U.int(19, 27), fame: U.int(20, 300) }).id);
    }
    return { ids: L.map(x => x.id), rk, band };
  });
}
E({
  id: 'co_vcast', cat: (s, d) => coCat(d, false, '캐스팅'), title: (s, d) => `${d.role === 'sup' ? '조연' : '주연'} ${d.P.f === 'anime' ? '성우' : '배우'} 섭외`, tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) {
    const P = d.P;
    if (!P.cast) P.cast = [];
    if (!P.need) P.need = CO_NEED0;
    if (!d.role) d.role = coLeadMet(s, P) ? 'sup' : 'lead';
    coSnapIn(d);
    if (d.c) return;
    const t = coT(s), role = d.role, pool = coCastPool(s, t, P, role), back = role === 'lead' && P.seq && s.people[P.seq.prevLead];
    const L = (back && back.alive !== false ? [back] : []).concat(pool.ids.map(id => s.people[id])).filter((x, i, A) => x && x.alive !== false && A.indexOf(x) === i);
    d.c = L.map(x => ({ id: x.id, fee: Math.round(coVCastFee(P, x, role) * (back === x ? 1.3 : 1) / 1e5) * 1e5, p: coVHireP(s, t, P, x, 'acting', role === 'sup'), back: back === x }))
      .concat(pool.rk.map(id => s.people[id]).filter(x => x && x.alive !== false).map(x => ({ id: x.id, fee: coRookieFee(P, role), p: null, rk: 1 })));
    d.band = pool.band;
  },
  text: (s, d) => {
    const P = d.P, lead = d.role === 'lead', nn = P.f === 'anime' ? '성우' : '배우', lk = coLackTxt(coCastLack(s, P, d.role), nn), n = coVCast(P).length, N = P.need || CO_NEED0;
    //   v321: 나이대에 맞는 신인이 세계에 없으면 가까운 나이의 신인이 온다 (coCastPool)
    const bo = lead && d.band && d.c.some(c => { const x = c.rk && s.people[c.id]; return x && (pAge(s, x) < d.band[0] || pAge(s, x) > d.band[1]); });
    return `「${P.title}」 ${lead ? '주연' : '조연'} ${nn}를 섭외한다.${coRep(s, 'acting', P)} 여러 명을 체크해 한꺼번에 제안할 수 있다${lead ? ` (주연은 ${CO_V_CAST.leads}명까지)` : ''}.${lead && d.band ? ` 주연 후보는 ${d.band[0]}~${d.band[1]}세다${bo ? ' (신인은 그 나이대에 맞는 사람이 없어 가까운 나이)' : ''}.` : ''}`
      + `\n\n${coPersTxt(s, coPF(P))}\n이 작품에 필요한 ${nn}: 주연 ${coNeedTxt(N.lead)} · 조연 ${coNeedTxt(N.sup)}${lk ? `\n아직 모자란 ${lead ? '주연' : '조연'}: ${lk}` : ''}`
      + `${n ? `\n섭외한 ${nn} ${n}명: ${coVCastLine(s, P)} · 출연료 ${fmtWon(coVCastFees(P))}` : ''}${!lead && n >= CO_V_CAST.min ? `\n${CO_V_CAST.min}명을 넘겨 더 쓰려면 자본금이 출연료를 감당해야 한다 (자본금 ${fmtWon(coM(coT(s), coPF(P)))})` : ''}`
      + `${d.no ? `\n\n${d.no}` : ''}`;
  },
  form: () => [],
  tbl(s, d) {
    const P = d.P, v = coVView(s, 'acting', P), lead = d.role === 'lead', used = coVCast(P).map(c => c.id);
    const rows = d.c.filter(c => s.people[c.id] && !used.includes(c.id)).map(c => { const no = coNoIs(P, c.id); return { k: c.id, ok: no ? false : undefined, cells: coPjRow(s, s.people[c.id], v, ['acting'], c, '출연료', no ? '거절했다' : c.back ? '저번 주연' : c.rk ? '신인' : [kidOwnId(s, c.id) ? famCall(s, s.people[c.id]) : '', s.people[c.id].myDeb ? '우리 작품으로 데뷔' : ''].filter(Boolean).join(' · ')) }; });
    return { cols: PPL_COLS.concat(CO_PJ_COLS.acting.map(c => c[0] === 'fee' ? ['fee', '출연료'] : c)), rows, sort: ['acting', -1], cnt: { n: lead ? '고른 주연' : '고른 조연', min: 0, max: lead ? CO_V_CAST.leads - coVCast(P).filter(c => c.role === 'lead').length : 0, need: (P.need || CO_NEED0)[d.role], have: coCastG(s, P, d.role) } };
  },
  submitT: () => '섭외 제안을 한다',
  // 조연 단계: 성별 조건을 다 채우면 '섭외를 마친다'가 초록색으로 켜진다 (CEO는 0번을 누른다)
  fbtn: (s, d) => {
    const P = d.P, B = [];
    if (d.role === 'sup') { const nn = P.f === 'anime' ? '성우' : '배우', ok = coCastMet(s, P), lk = coLackTxt(coCastLack(s, P, 'sup'), nn); B.push({ t: '섭외를 마친다', go: true, ok, h: ok ? `${nn} ${coVCast(P).length}명 · 출연료 ${fmtWon(coVCastFees(P))}` : lk ? `조연 ${lk}이 더 필요하다` : `${nn}를 ${CO_V_CAST.min}명 이상 섭외해야 한다`, f: s => { coNext(s, d, 'co_vcast', 'co_vbud', { P }); return ''; } }); }
    return B.concat(coBackFb(d));
  },
  cancel: () => '작품 기획을 접었다.', cancelT: () => '그만둔다',
  submit(s, d, v) {
    const t = coT(s), P = d.P, role = d.role, lead = role === 'lead', ani = P.f === 'anime', nn = ani ? '성우' : '배우', roleN = lead ? '주연' : '조연', f = coPF(P), used = coVCast(P).map(c => c.id);
    const pick = d.c.filter(c => v[c.id] && v[c.id] !== 'false' && s.people[c.id] && !used.includes(c.id) && !coNoIs(P, c.id)), n = pick.length;
    if (!n) return { err: `제안할 ${nn}를 체크해 주세요` };
    const leads = coVCast(P).filter(c => c.role === 'lead').length;
    if (lead && leads + n > CO_V_CAST.leads) return { err: `주연은 ${CO_V_CAST.leads}명까지예요${leads ? ` (이미 ${leads}명)` : ''}` };
    // 성별 조건: 이번에 제안한 사람이 다 받아 준다고 쳐도 모자라면 다시 고른다
    const G = coCastG(s, P, role); for (const c of pick) G[gNn(s.people[c.id]) === '여' ? 'f' : 'm']++;
    const lk = coLackTxt(coNeedLack(G, (P.need || CO_NEED0)[role]), nn);
    if (lk) return { err: `${roleN}에 ${lk}이 더 필요해요` };
    const fee = pick.reduce((a, c) => a + c.fee, 0);
    if (coVCast(P).length + n > CO_V_CAST.min && coM(t, f) < coVUpfront(P) + fee) return { err: `자본금이 모자라요 (이번 출연료 ${fmtWon(fee)} · 지금까지 낼 돈 ${fmtWon(coVUpfront(P))} · 자본금 ${fmtWon(coM(t, f))})` };
    const yes = [], no = [];
    for (const c of pick) { const x = s.people[c.id]; if (c.p == null || coRoll(s, x.id, 'hire') < c.p) { P.cast.push(Object.assign({ id: x.id, role, fee: c.fee }, c.rk ? { rk: 1 } : {})); yes.push((c.rk ? '신인 ' : '') + x.name); } else { coNoAdd(P, x.id); no.push(x.name); } }
    coPersUse(s, f, pick.filter(c => c.p != null).length - no.length, no.length); // v385 (신인은 설득할 것 없이 온다)
    if (!P.lead) { const c = P.cast.find(c => c.role === 'lead'); if (c) P.lead = c.id; }
    const nt = no.length ? `${josa(no.join('·'), '이가')} 거절했다. 다른 ${nn}를 찾아본다.` : '';
    if (lead && coLeadMet(s, P)) coNext(s, d, 'co_vcast', 'co_vcast', { P, role: 'sup' });
    else fireEvent(s, 'co_vcast', { P, role, c: d.c, band: d.band, no: nt });
    return { log: [yes.length ? `${josa(yes.join('·'), '이가')} 「${P.title}」 ${roleN}${ani ? ' 목소리를' : '을'} 맡기로 했다.` : '', no.length ? `${josa(no.join('·'), '은는')} ${roleN} 제안을 거절했다.` : ''].filter(Boolean).join(' ') };
  },
});

// ───── 5. 제작비 ─────
// 시작할 때 한꺼번에 내는 돈: 각본료(원작 판권)·연출료·출연료 (애니는 작화감독·원화 계약금도)
function coVUpfront(P) { return (P.price || 0) + (P.dirFee || 0) + coVCastFees(P) + (P.keyFee || 0) + (P.teamFee || 0); }
E({
  id: 'co_vbud', cat: (s, d) => coCat(d), title: '제작비 정하기', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) { coSnapIn(d); },
  text: (s, d) => { const t = coT(s), P = d.P; return P.f === 'anime'
    ? `「${P.title}」에 제작비를 얼마나 쓸까? 동화·채색·배경·CG, 음악과 녹음에 쓰는 돈이다. 많이 쓸수록 작화가 좋아지지만, 본전을 찾으려면 더 많이 벌어야 한다.\n\n시작할 때 낼 돈: 원작·연출·작화팀·성우 ${fmtWon(coVUpfront(P))} · 자본금 ${fmtWon(coM(t, coPF(P)))}`
    : `「${P.title}」에 제작비를 얼마나 쓸까? 세트·장소·의상, 촬영 장비와 스태프, CG·음악·편집에 쓰는 돈이다. 많이 쓸수록 볼거리가 좋아지지만, 본전을 찾으려면 더 많이 벌어야 한다.\n\n시작할 때 낼 돈: 각본료·연출료·출연료 ${fmtWon(coVUpfront(P))} · 자본금 ${fmtWon(coM(t, coPF(P)))}`; },
  ch: (s, d) => {
    const t = coT(s), P = d.P, V = coPK(P), ani = P.f === 'anime', C = [], pb = pvV(pvPjH(s, P), 'b'), mx = coTier(t, coPF(P)), bl = pb ? (pb === 'lo' ? 0 : pb === 'hi' ? mx : Math.ceil(mx / 2)) : -1; // v397: 제작비 방침
    for (let l = 0; l <= coTier(t, coPF(P)); l++) { const m = V.prep + coPShoot(P, l, s); const pay = coRsPay(s, P, V.bud[l]); C.push({ t: `${(ani ? A_BUD_N : V_BUD_N)[l]} · 제작비 ${fmtWon(pay)}`, h: `${ani ? '기획·작화' : '준비·촬영'} ${m}개월 동안 달마다 ${fmtWon(Math.ceil(pay / m / 1e4) * 1e4)}${bl === l ? ' · 올해 방침' : ''}`, f: s => { Object.assign(P, { lvl: l, bud: V.bud[l] }); coNext(s, d, 'co_vbud', 'co_vdist', { P }); return ''; } }); }
    return C.concat(coBackCh(d), [{ t: '그만둔다', no: 1, f: () => '작품 기획을 접었다.' }]);
  },
});

// ───── 6. 거는 곳 (배급사 · 방송사 · 플랫폼) ─────
// 받아 줄 가능성: 각본·감독·주연을 정확히 보고 작품이 얼마나 될지 가늠한다. 큰 곳일수록 까다롭다
// v182: 받아 줄지는 곳 · 작품마다 그해 정해져 있다 (coRoll). 거절한 곳은 흐리게 남는다 (P.dno). 다 거절하면 뒤로 가서 제작비를 늘리거나 그만둔다
function coVEst(s, P) { const dir = P.dir === 'me' ? me(s) : s.people[P.dir], lead = s.people[P.lead]; return P.q * 0.28 + (dir ? lv(dir, 'direct') : 40) * 0.32 + (lead ? lv(lead, 'acting') : 35) * 0.1 + (lead ? Math.log10(1 + (lead.fame || 0)) : 1) + coASrcHype(P) + (P.kind === 'film' ? V_BUD_SC_F : V_BUD_SC)[P.lvl] + 9 + pvPjQ(s, P); }
// v209: 거는 곳을 찾아갈 때마다 접대비가 나간다 (받아 주든 거절하든). 큰 곳일수록 · 큰 작품(제작비)일수록 많이
const DIST_ENT = [null, [300e4, 0.004], [1000e4, 0.008], [3000e4, 0.015]];
function coVDistCost(P, D) { const [b, r] = DIST_ENT[D.tier] || DIST_ENT[1]; return Math.round(Math.max(b, (P.bud || 0) * r) / 1e5) * 1e5; }
// v349: est — 다 만든 작품 (창고)은 운을 뺀 기대 점수 (coDoneEst). 바닥 (MKSL.flo) 아래면 어느 곳도 받지 않는다 (업계 심사와 같게 — market.js mktVAssign)
function coVDistP(s, t, P, D, est) { if (est != null && est < MKSL.flo) return 0; return U.clamp(U.sig(((est != null ? est : P.f === 'anime' ? coAEst(s, P) : coVEst(s, P)) - 55 + P.lvl * 4 + (coTier(t, coPF(P)) - 1) * 4 - (D.tier - 1) * 8 + 6 + 8 * coMkc(s, coPF(P), P.id || 'new')) / 6), 0.05, 0.97); } // v384: 그 작품을 맡은 마케팅 팀 (아직 만들지 않은 작품은 새로 맡을 팀)
// v349: 거는 곳 한 줄 (표 — 기획 때 co_vdist · 다 만든 뒤 co_vshelf가 같이 쓴다. 사용자 2026-12-13: "UI를 표 형태로 (옛날에 했던 회사에서 연습생 찾는 UI)")
//   a 공개할 달 · est 다 만든 작품의 기대 점수 (기획 때는 없다) · no 막힌 까닭 (거절했다)
//   남은 자리: 공개할 달을 품는 12개월마다 남은 자리 가운데 가장 적은 것 (market.js mktSlotRoom — 업계 작품 · 내 회사 작품이 나눈다). 다 찼으면 1년 안에 언제부터 비는지
const CO_DIST_COLS = [['n', '이름'], ['g', '종류'], ['sl', '남은 자리'], ['ent', '접대비'], ['fee', '조건'], ['pw', '노출'], ['pr', '홍보'], ['p', '받아 줄 가능성'], ['nt', '비고']];
const CO_WAIT_MAX = 12; // 공개를 미룰 수 있는 달 (다 만든 뒤 기다린다)
function coDistRow(s, t, P, D, a, est, no) {
  const T = DIST_T[D.tier], sk0 = coPjSk(P), ott = D.ch === 'ott', sk = sk0 && ott ? 'ott' : sk0, cap = sk ? (D.sl[sk] || 0) : 0, room = sk ? mktSlotRoom(s, D, sk, a) : 1, full = !!sk && room <= 0;
  let free = null;
  if (full) for (let m = 1; m <= CO_WAIT_MAX; m++) if (mktSlotRoom(s, D, sk, a + m) > 0) { free = m; break; }
  const p = coVDistP(s, t, P, D, est), nmk = D.tier >= 3 && !coMk(s, coPF(P)), ent = coVDistCost(P, D), need = ent + (est == null ? coVUpfront(P) : 0), poor = coM(t, coPF(P)) < need;
  const dump = ott && est != null && P.kind !== 'ott' && !(P.f !== 'anime' && P.kind === 'film'), yf = free ? ymOfT(s, a + free) : null;
  const why = no || (nmk ? `큰 곳은 ${CO_MK_NO}` : poor ? '자본금이 모자라다' : full ? '그때 자리가 다 찼다' : p <= 0 ? '받아 주지 않는다' : '');
  const kind = `${vChLabel(D)}${ott && P.kind === 'film' && P.f !== 'anime' ? ' · 극장 없이' : dump ? ' · 바로 공개' : ''}`;
  const fee = ott ? `제작비 + 이윤 ${Math.round((T.margin - 1) * 100)}%${dump ? ` · 그 ${Math.round(MKSL.df * 100)}%` : ''}` : `수수료 ${Math.round(T.fee * 100)}%`;
  return { D, sk, room, free, p, ent, dump, why, ok: !why, kind,
    h: `${why ? why + ' · ' : ''}${sk ? (full ? '자리가 다 찼다' : `남은 자리 ${room}/${cap}`) + ' · ' : ''}접대비 ${fmtWon(ent)} · ${fee} · 받아 줄 가능성 ${fmtPct(p)}`,
    row: { n: [D.n, D.n], g: [D.tier, kind], sl: sk ? (full ? [-1, free ? `다 참 · ${yf.y}년 ${yf.m}월부터` : '다 참'] : [room, `${room}/${cap}`]) : ['', ''], ent: [ent, fmtWon(ent)], fee: [ott ? T.margin : T.fee, fee], pw: [D.tier, '★'.repeat(D.tier)], pr: [D.tier, '★'.repeat(D.tier)], p: [p, fmtPct(p)], nt: [why && !full ? 1 : 0, why && !full ? why : ''] } };
}
function coYmS(s, x) { const y = ymOfT(s, x); return `${y.y}년 ${y.m}월`; }
E({
  id: 'co_vdist', cat: (s, d) => coCat(d), title: (s, d) => `${V_CH_S[coPK(d.P).ch]} 정하기`, tag: 'career', ledA: (s, d) => d.rej ? `「${d.P.title}」 거는 곳 찾기 (접대비)` : `「${d.P.title}」 제작 시작 (각본 · 연출 · 출연료 · 접대비)`, noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) { coSnapIn(d); if (!d.ids) d.ids = coDistIds(d.P); },
  // v349: 공개할 달 · 미룬 달. 자리가 있는 작품 (웹 빼고)은 곳마다 한 해에 거는 수가 정해져 있다
  text: (s, d) => { const P = d.P, K = coPK(P), sk = coPjSk(P), a = s.t + coPMonths(P, s) + (P.waitN || 0), all = d.ids.every(id => (P.dno || []).includes(id)); return `${josa(`「${P.title}」`, "을를")} 어디에 걸까? 다 만들면 ${coYmS(s, a)}에 공개된다${P.waitN ? ` (다 만든 뒤 ${P.waitN}개월 기다렸다가)` : ''}. 큰 곳일수록 많이 보여 주고 홍보도 세게 하지만, 수수료가 높고 작은 작품은 거절하기도 한다.${sk ? ` ${V_CH_N[K.ch]}마다 한 해에 거는 ${K.n} 수가 정해져 있다.` : ''}${P.f !== 'anime' && P.kind === 'film' ? ' OTT 플랫폼에 걸면 극장 없이 공개한다.' : ''}${d.no ? `\n\n${d.no}` : ''}${all ? `\n\n받아 줄 곳이 없다. 뒤로 가서 제작비를 늘리거나 기획을 접는다.` : ''}`; },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), CO_DIST_COLS, '이곳에 건다'); },
  ch: (s, d) => {
    const t = coT(s), P = d.P, a = s.t + coPMonths(P, s) + (P.waitN || 0), re = s => { fireEvent(s, 'co_vdist', { P, ids: d.ids, P0: d.P0 }); return ''; };
    const R = d.ids.map(id => coDistRow(s, t, P, DIST[id], a, null, (P.dno || []).includes(id) ? '거절했다' : ''));
    const C = R.map(r => ({ t: `${r.D.n} (${r.kind})`, row: r.row, ok: () => r.ok, h: r.h, f: s => {
      const D = r.D;
      coOut(t, r.ent, '접대비', coPF(P)); P.ent = (P.ent || 0) + r.ent;
      if (coRoll(s, `${D.id}:${P.mkId || P.title}`, 'dist') < r.p) { coMktUse(t, P); for (const k of ['bk', 'no', 'dno', 'mk', 'mkId']) delete P[k]; const msg = (P.f === 'anime' ? coAStart : coVStart)(s, t, Object.assign(P, { dist: D.id })), L = (P.f === 'anime' ? t.aw : t.vw) || []; fireEvent(s, 'co_vgo', { f: coPF(P), id: (L[L.length - 1] || {}).id, msg }); return ''; }
      (P.dno = P.dno || []).push(D.id); d.rej = 1;
      fireEvent(s, 'co_vdist', { P, ids: d.ids, P0: d.P0, no: `${josa(D.n, '이가')} 거절했다. 접대비 ${fmtWon(r.ent)}만 나갔다.` });
      return `${josa(D.n, '이가')} ${josa(`「${P.title}」`, "을를")} 거절했다. (접대비 ${fmtWon(r.ent)})`;
    } }));
    //   v349: 공개를 미룬다 — 그때 자리가 다 찬 곳이 1년 안에 비면 (가장 이른 달로). 만들기는 지금 하고 다 만든 뒤 기다린다 (사용자 2026-12-13: 추천대로)
    const F = R.filter(r => r.room <= 0 && r.free && (P.waitN || 0) + r.free <= CO_WAIT_MAX && !(P.dno || []).includes(r.D.id));
    if (F.length) { const m = Math.min(...F.map(r => r.free)); C.push({ t: `공개를 ${coYmS(s, a + m)}로 미룬다`, defer: 1, h: `다 만든 뒤 ${(P.waitN || 0) + m}개월 기다렸다 공개한다 · ${F.filter(r => r.free === m).map(r => r.D.n).join(' · ')}에도 걸 수 있다`, f: s => { P.waitN = (P.waitN || 0) + m; return re(s); } }); }
    if (P.waitN) C.push({ t: '원래 시기로 돌린다', h: `다 만들면 바로 공개한다 (${coYmS(s, a - P.waitN)})`, f: s => { delete P.waitN; return re(s); } });
    //   v349: 거는 곳 없이 먼저 만든다 (웹 빼고 — 웹은 자리가 없다): 다 만든 뒤 찾는다 (co_vshelf). 접대비는 그때
    if (coPjSk(P)) { const up = coVUpfront(P); C.push({ t: '거는 곳 없이 먼저 만든다', first: 1, h: `다 만든 뒤 ${V_CH_S[coPK(P).ch]}를 찾는다 · 못 찾으면 창고에 두거나, OTT로 바로 내보내거나, 접는다`, ok: () => coM(coT(s), coPF(P)) >= up, f: s => {
      //   기획 때 거절한 곳은 그해 그대로 막힌다 (받아 줄지는 곳 · 작품마다 그해 한 번 — v182). 다 만든 뒤에도 기획 때와 같은 씨앗 (pj.rk — 뒤로 갔다 와서 거절 기록이 없어져도 같은 해에는 같은 굴림. Codex 검수)
      //   시장에서 산 각본 · 원작은 썼다고 적는다 (coMktUse — 같은 반기에 또 만들지 않게. Codex 검수)
      const sno = {}; for (const id of P.dno || []) sno[id] = calY(s);
      coMktUse(t, P); P.rk = P.mkId || P.title;
      for (const k of ['bk', 'no', 'dno', 'mk', 'mkId', 'waitN']) delete P[k];
      const msg = (P.f === 'anime' ? coAStart : coVStart)(s, t, Object.assign(P, { dist: null, sno })), L = (P.f === 'anime' ? t.aw : t.vw) || [];
      fireEvent(s, 'co_vgo', { f: coPF(P), id: (L[L.length - 1] || {}).id, msg }); return '';
    } }); }
    return C.concat(coBackCh(d), [{ t: '그만둔다', no: 1, quit: 1, f: () => '작품 기획을 접었다.' }]);
  },
});
// 작품 시작: 각본료·연출료·출연료를 내고, 함께할 사람들을 만난다
function coVStart(s, t, P) {
  const V = V_KIND[P.kind], up = coVUpfront(P);
  coAuto(t).want.video = false;
  coOut(t, P.price || 0, P.lic ? '원작 판권' : '각본료', 'video'); coOut(t, P.dirFee || 0, '연출료', 'video'); coOut(t, coVCastFees(P), '출연료', 'video');
  if (P.scId) { const sc = myScripts(s).find(x => x.id === P.scId); if (sc) sc.st = 'mine'; }
  if (P.wbId) wbMark(s, P.wbId, 'video');
  const where = `${V.n} 「${P.title}」`;
  for (const id of [P.writer, P.dir, ...coVCast(P).map(c => c.id)]) { const x = id && id !== 'me' && s.people[id]; if (x) meetAt(s, x, where, 'agency'); }
  coMarkDeb(s, P);
  const shoot = coPShoot(P, P.lvl, s), pq = pvPjGo(s, P); P.pq = pq; // v397: 시간 · 노하우만큼 완성도 (시작할 때 굳힌다)
  const pay = coRsPay(s, P), pj = Object.assign({}, P, { id: 'v' + U.uid(), stage: 'prep', left: V.prep, shootN: shoot, paidB: 0, pay, perM: Math.ceil(pay / (V.prep + shoot) / 1e4) * 1e4, up, t0: s.t });
  (t.vw = t.vw || []).push(pj);
  if (typeof coTdWork === 'function') coTdWork(s, t, 'video', P); // v358: 내 경영 성향 기록 (규모 · 유행 장르 · 원작 · 무명 주연)
  return `「${P.title}」 제작을 시작했다! ${coStartWith(P)} 각본료·연출료·출연료 ${fmtWon(up)}을 냈고, 제작비 ${fmtWon(pay)}은 ${V.prep + shoot}개월 동안 나눠 낸다.`;
}
// v349: 누구와 손잡았나 · 거는 곳 없이 먼저 만들면 다 만든 뒤 찾는다 · 공개를 미뤘으면
function coStartWith(P) { return P.dist ? `${josa(DIST[P.dist].n, '과와')} 손잡았다.${P.waitN ? ` 공개는 다 만든 뒤 ${P.waitN}개월 기다렸다가 한다.` : ''}` : `거는 곳은 다 만든 뒤 찾는다.`;
}
// 제작 중단: 들인 돈은 돌려받지 못한다
function coVDrop(s, t, pj) { t.vw = t.vw.filter(x => x !== pj); coVRepF(t, 'video', -2); return `「${pj.title}」 제작을 중단했다. 들인 돈은 돌려받지 못한다.`; }
// ───── 제작 시작 창 (v180) ─────
// 거는 곳까지 정하면 보통 사건 창과 다른 모양의 창을 띄운다: 슬레이트(애니는 물감 띠)가 탁 닫히고, 제목 · 함께하는 사람 · 돈 · 공개까지 남은 일정을 한 장에
// d = { f: 'video' | 'anime', id: 작품 id, msg: 시작 글 }. CEO가 맡은 회사면 CEO가 그냥 닫는다 (기록만)
function coGoHTML(s, d) {
  const t = coT(s), ani = d.f === 'anime', pj = ((ani ? t.aw : t.vw) || []).find(x => x.id === d.id);
  if (!pj) return `<div class="go-wrap"><div class="go-msg">${U.esc(d.msg || '')}</div></div>`;
  const K = (ani ? A_KIND : V_KIND)[pj.kind], D = pj.dist ? DIST[pj.dist] : null, nm = id => id === 'me' ? me(s).name : (s.people[id] || {}).name || '';
  const chip = (id, lab) => { const x = id && id !== 'me' && s.people[id]; return x ? pchipHTML(x, lab) : id === 'me' ? `<span class="pchip me">${U.esc(lab)}</span>` : ''; };
  const cast = r => coVCast(pj).filter(c => c.role === r).map(c => chip(c.id, nm(c.id))).join('');
  const st = ani ? ['기획·콘티', '작화', '녹음·후반'] : ['촬영 준비', '촬영', '후반 작업'], mo = [K.prep, pj.shootN, K.post], tot = mo[0] + mo[1] + mo[2] + (pj.waitN || 0), ym = ymOfT(s, s.t + tot);
  const ipN = pj.seq ? `${pj.seq.n}편째` : pj.src ? `${pj.src.kind} 원작` : '오리지널';
  const cell = (k, v) => v ? `<div class="go-c"><b>${U.esc(k)}</b><div>${v}</div></div>` : '';
  const writer = pj.writer === 'me' ? `<span class="pchip me">${U.esc(me(s).name)} (나)</span>` : pj.wbId ? `<span class="pchip me">${U.esc(me(s).name)} (내 ${U.esc(pj.src ? pj.src.kind : '원작')})</span>` : chip(pj.writer, nm(pj.writer));
  return `<div class="go-wrap${ani ? ' ani' : ''}"><div class="go-slate"><i></i></div>`
    + `<div class="go-head"><span class="go-badge">${ani ? '🎨 제작 시작' : '🎬 크랭크인'}</span><span class="go-co">${U.esc(coFName(t, d.f))}</span></div>`
    + `<div class="go-title">「${U.esc(pj.title)}」</div>`
    + `<div class="go-tags">${[K.n, pj.genre, ipN, `${(ani ? A_BUD_N : V_BUD_N)[pj.lvl]} 제작비`].filter(Boolean).map(x => `<span>${U.esc(x)}</span>`).join('')}</div>`
    + `<div class="go-grid">${cell(ani ? '감독' : '감독', pj.dir === 'me' ? `<span class="pchip me">${U.esc(me(s).name)} (나)</span>` : chip(pj.dir, nm(pj.dir)))}${cell(pj.lic ? '원작' : ani ? '기획안' : '각본', writer)}${ani ? cell('작화감독', chip(pj.key, nm(pj.key))) + cell('원화', `${(pj.team || []).length}명`) : ''}${cell(ani ? '주연 성우' : '주연', cast('lead'))}${cell(ani ? '조연 성우' : '조연', cast('sup'))}</div>`
    + `<div class="go-money"><div><b>${U.esc(D ? V_CH_S[D.ch] : '거는 곳')}</b>${U.esc(D ? D.n : '다 만든 뒤 찾는다')}</div><div><b>제작비</b>${fmtWon(coPjC(pj))}</div><div><b>먼저 낸 돈</b>${fmtWon(pj.up + (pj.ent || 0))}</div><div><b>자본금</b>${fmtWon(coM(t, d.f))}</div></div>`
    + `<div class="go-tl">${st.map((n, i) => `<div class="go-seg s${i}" style="flex:${mo[i]}"><span>${U.esc(n)}</span><em>${mo[i]}개월</em></div>`).join('')}${pj.waitN ? `<div class="go-seg s2" style="flex:${pj.waitN};opacity:.55"><span>공개 기다림</span><em>${pj.waitN}개월</em></div>` : ''}<div class="go-end">${D ? `🎉 공개<br><b>${ym.y}년 ${ym.m}월</b>` : `📦 완성<br><b>${ym.y}년 ${ym.m}월</b>`}</div></div>`
    + `</div>`;
}
E({
  id: 'co_vgo', cat: '제작 시작', title: (s, d) => d.f === 'anime' ? '애니 제작 시작' : '작품 제작 시작', tag: 'career', keepPop: true, card: 'go-card',
  cond: s => coOn(s),
  text: (s, d) => d.msg || '',
  html: (s, d) => coGoHTML(s, d),
  ch: (s, d) => [{ t: d.f === 'anime' ? '좋아, 시작하자!' : '레디, 액션!', f: () => d.msg || '' }],
});

// ───── 한 달 ─────
function coVidMonth(s, t, sales) {
  const p = me(s);
  for (const pj of t.vw.slice()) {
    //   v349: 이달 시작한 작품은 다음 달부터 (CEO는 달 처리 안에서 기획해 바로 한 달이 줄었다 — 잡아 둔 자리보다 한 달 일찍 공개됐다. Codex 검수)
    if (pj.t0 === s.t) continue;
    //   v349: 창고 (거는 곳 없이 다 만든 작품) — 중요한 때만 찾는 창 · max달이면 공개하지 못한다
    if (pj.stage === 'shelf') { coShelfMonth(s, t, pj, 'video'); continue; }
    if (pj.stage === 'prep' || pj.stage === 'shoot') { const m = Math.min(pj.perM, coPjC(pj) - pj.paidB); if (m > 0) { coOut(t, m, '제작비', 'video'); pj.paidB += m; } }
    if (pj.stage === 'shoot' && pj.dir === 'me') { practice(s, p, 'direct', 1.2); addStress(s, 2); }
    --pj.left;
    //   v347: 영화는 개봉 두 달쯤 전에 홍보비를 고른다 (co_vpromo)
    //   영상 회사를 CEO가 맡고 있으면 CEO가 고른다 (coVPromoAuto — 보통, 모자라면 적게)
    //   v349: 극장에 거는 영화만 (OTT 오리지널 영화는 없다) · 공개를 미뤘으면 실제 공개 두 달 전
    if (coPjFilm(pj) && coPjLeft(pj, V_KIND[pj.kind]) === MKF.at && pj.prW == null) { if (coCeo(t, 'video')) coVPromoCeo(s, t, pj); else queueEv(s, 'co_vpromo', 0, { id: pj.id }, true); }
    if (pj.left > 0) continue;
    if (pj.stage === 'prep') { pj.stage = 'shoot'; pj.left = pj.shootN; addLog(s, `🎬 「${pj.title}」 촬영을 시작했다. ${pj.left}개월 동안 찍는다.`, 'career'); }
    else if (pj.stage === 'shoot') { pj.stage = 'post'; pj.left = V_KIND[pj.kind].post; addLog(s, `🎬 「${pj.title}」 촬영을 마쳤다. 후반 작업에 들어간다.`, 'career'); }
    else if (pj.stage === 'post' && pj.waitN) coWaitIn(s, pj, '🎬');
    else if (pj.stage === 'post' && !pj.dist) coShelfIn(s, t, pj, 'video');
    else { if (coPjFilm(pj) && pj.prW == null) { if (coCeo(t, 'video')) coVPromoCeo(s, t, pj); else coVPromoAuto(t, pj); } t.vw = t.vw.filter(x => x !== pj); queueEv(s, 'co_vres', 0, { pj }, true); }
  }
  // 광고·뮤직비디오 제작 의뢰 (대표가 영업을 하면 더 자주)
  const k = coVTier(t);
  if (!s.inbox.some(m => m.kind === 'co_vad') && U.chance(coAdP(s, t, 'video', sales))) {
    const mv = U.chance(0.35), b = U.pick(BRANDS), fee = Math.round(CO_VAD[k] * U.fl(0.7, 1.3) / 1e6) * 1e6;
    sendMsg(s, 'co_vad', { from: mv ? '음반 기획사' : b.n, title: mv ? '뮤직비디오 제작 의뢰' : '광고 제작 의뢰', months: 2, d: { what: mv ? '새 뮤직비디오' : `${b.cat} 광고`, fee } });
  }
}
// 제작 의뢰 글 (v179): 받는 회사 · 받는 돈 · 드는 돈 · 회사에 남는 돈 · 지금 자본금을 한눈에
function coAdText(s, m, f, verb) {
  const t = coOn(s) ? coT(s) : null, fee = m.d.fee, r = v => Math.round(fee * v / 1e5) * 1e5;
  return `${m.from}에서 ${m.d.what} 제작을 맡아 달라고 한다.\n\n받는 돈 ${fmtWon(fee)} · ${verb} 데 드는 돈 ${fmtWon(r(0.55))}~${fmtWon(r(0.75))}\n회사에 남는 돈 ${fmtWon(r(0.25))}~${fmtWon(r(0.45))} (보통 ${fmtWon(r(0.35))})${t && t.f[f] ? `\n지금 「${coFName(t, f)}」 자본금 ${fmtWon(coM(t, f))}` : ''}`;
}
function coAdTo(s, f, n) { const t = coOn(s) ? coT(s) : null; return t && t.f[f] ? `「${coFName(t, f)}」 (내 ${n})` : `내 ${n} (지금은 없음)`; }
INBOX.co_vad = {
  ic: '🎬',
  to: s => coAdTo(s, 'video', '영상 제작사'),
  text: (s, m) => coAdText(s, m, 'video', '찍는'),
  ch: (s, m) => [
    { t: '맡는다', ok: s => coOn(s) && !!coT(s).f.video, h: coOn(s) && coT(s).f.video ? '' : '영상 제작사를 운영하고 있어야 한다', f: s => { const t = coT(s), cost = Math.round(m.d.fee * U.fl(0.55, 0.75) / 1e5) * 1e5; coIn(t, m.d.fee, '광고·뮤직비디오 제작', 'video'); coOut(t, cost, '광고·뮤직비디오 제작비', 'video'); coVRepF(t, 'video', 0.3); return `「${t.name}」에서 ${m.from} ${josa(m.d.what, '을를')} 만들었다. 남은 돈 ${fmtWon(m.d.fee - cost)}.`; } },
    { t: '거절한다', no: 1, f: () => `${m.from}의 제작 의뢰를 거절했다.` },
  ],
};

// ───── 공개 ─────
// 배우(성우) 점수: 주연 연기 평균, 잘하는 조연 두 명의 연기 평균, 화제성(주연 팬은 다, 조연 팬은 1/4), 5명째부터 한 명마다 조금씩 (다 합쳐 3까지)
function coCastSc(s, pj) {
  const cast = coVCast(pj).map(c => ({ x: s.people[c.id], role: c.role })).filter(c => c.x);
  const act = c => lv(c.x, 'acting'), mean = A => A.reduce((a, c) => a + act(c), 0) / A.length;
  const leads = cast.filter(c => c.role === 'lead'), sups = cast.filter(c => c.role === 'sup').sort((a, b) => act(b) - act(a));
  return {
    leads, la: leads.length ? mean(leads) : 35, sa: sups.length ? mean(sups.slice(0, 2)) : 35,
    star: Math.log10(1 + cast.reduce((a, c) => a + (c.x.fame || 0) * (c.role === 'lead' ? 1 : 0.25), 0)),
    ens: Math.min(3, cast.slice(CO_V_CAST.min).reduce((a, c) => a + 0.3 + act(c) / 100, 0)),
  };
}
//   v349: est — 운을 뺀 기대 점수 (다 만든 작품을 심사받을 때 — coDoneEst). 거는 곳 홍보 · 마케터 몫은 빼고 (받아 줄 가능성 식이 따로 더한다)
function coVScore(s, t, pj, est) {
  const dir = pj.dir === 'me' ? me(s) : s.people[pj.dir], { leads, la, sa, star, ens } = coCastSc(s, pj);
  const dl = dir ? lv(dir, 'direct') + (pj.dir === 'me' ? (me(s).tal.aesth - 50) * 0.1 : 0) : 40;
  let hype = 0;
  // 후속작: 전작이 잘됐을수록 기대가 크지만, 여러 편 이어질수록 질린다. 전작 감독·주연이 돌아오면 반응이 좋다
  hype = coASrcHype(pj);
  if (pj.seq) hype += U.clamp((pj.seq.prevSc - 60) / 4, -4, 5) - 3 * Math.max(0, pj.seq.n - 2) + (pj.dir === pj.seq.prevDir ? 1.5 : 0) + (leads.some(c => c.x.id === pj.seq.prevLead) ? 1.5 : 0);
  //   v347: 영화는 배급사 홍보 · 마케터가 점수가 아니라 마케팅 (관객)으로 간다 (coVRev — market.js mktFilmMk). 제작비는 점수에 더 크게 (V_BUD_SC_F)
  //   v349: OTT 오리지널 영화는 극장이 없어 홍보 · 마케터가 점수로 (드라마 · OTT 시리즈와 같게). 제작비 눈금은 영화 그대로
  const fm = pj.kind === 'film', th = fm && (!pj.dist || coPjFilm(pj)), pm = !est && !th;
  return U.clamp(dl * 0.32 + pj.q * 0.28 + la * 0.1 + sa * 0.05 + star + ens + (fm ? V_BUD_SC_F : V_BUD_SC)[pj.lvl] + coVTier(t) + (pm ? DIST_T[DIST[pj.dist].tier].promo : 0) + (pj.genre === s.trendTV.drama ? 4 : 0) + hype - 1 + (pj.pq || 0) + (pm ? 5 * coMkc(s, 'video', pj.id || 'new') : 0) + (est ? 0 : U.normal(0, pj.odd ? PV.pd.sd : 7)), 0, 100); // v397: 제작 방침 (pq · odd)
}
// 수입 (회사로 들어오는 돈). 점수 62가 대략 본전이고, 12점 오를 때마다 극장·해외 쪽 수입이 두 배가 된다 (네 배까지)
function coVRev(s, t, pj, sc) {
  const B = pj.bud, D = DIST[pj.dist], T = DIST_T[D.tier], r = Math.min(4, Math.pow(2, (sc - 62) / 12)), L = [];
  const seqF = pj.seq ? 1 + U.clamp((pj.seq.prevSc - 60) / 40, 0, 0.5) * (pj.seq.n === 2 ? 1 : 0.6) : 1;
  let res, mv = null, rsc = sc;
  if (pj.kind !== 'ott' && coPjSk(pj) === 'ott') {
    //   v349: OTT 오리지널 영화 · 창고에서 OTT로 바로 내보낸 작품 — OTT가 사 간다 (OTT 시리즈와 같은 식. 창고 작품은 MKSL.df만큼 — 업계 OTT 직행과 같게)
    const df = pj.dump ? MKSL.df : 1;
    mv = typeof mktVMy === 'function' ? mktVMy(s, 'ott', sc) : null;
    res = mv ? mv.res : filmRes('ott', sc);
    L.push([`OTT 구매 (제작비·출연료 + 이윤 ${Math.round((T.margin - 1) * 100)}%${pj.dump ? ` · 창고 작품이라 ${Math.round(df * 100)}%` : ''})`, (B + pj.up) * T.margin * df]);
    if (sc >= 75) L.push(['흥행 보너스', B * 0.1 * (sc - 75) / 5 * df]);
  } else if (pj.kind === 'film') {
    //   v335: 같은 때 개봉작과 관객을 나눈다 (market.js mktVMy — 경쟁 전 관객 수에 경쟁 배수만 곱한다. 극장 수익도 그만큼)
    //   v347: 경쟁 전 관객은 점수 × 마케팅 (홍보비 pj.prW · 배급 힘 · 마케터 — market.js mktFilmMk). 업계 영화와 같은 식 — 제작비는 점수로만
    //   잘된 전작이 있는 속편은 전작 관객이 찾아온다 (seqF — 예전과 같게)
    const aud0 = Math.min(1.7e7, Math.round(mktFilmAud(sc, mktFilmMk(pj.prW || 0, T.pow, coMkc(s, 'video', pj.id || 'new'))) * seqF / 100) * 100);
    mv = typeof mktVMy === 'function' ? mktVMy(s, 'film', sc, aud0) : null;
    const aud = mv ? mv.r : aud0;
    res = `관객 ${fmtFans(aud)}`;
    L.push([`극장 수익 (배급 수수료 ${Math.round(T.fee * 100)}% 뗌)`, aud * FM_TICKET * (1 - T.fee)], ['VOD·해외 판매', B * 0.2 * Math.min(r, 3)]);
  } else if (pj.kind === 'drama') {
    //   판에는 방송사 힘을 더한 점수로 올린다 (rsc — 시청률이 그 점수에서 나왔으니 경쟁작으로서의 세기도 같게. 켄고 검수)
    rsc = U.clamp(sc + (T.pow - 1) * 10, 0, 100);
    mv = typeof mktVMy === 'function' ? mktVMy(s, 'drama', sc + (T.pow - 1) * 10) : null;
    res = mv ? mv.res : filmRes('drama', sc + (T.pow - 1) * 10);
    L.push(['방영권', B * 0.6 * T.pow], ['간접광고', B * 0.1], [`해외·OTT 판매 (수수료 ${Math.round(T.fee * 100)}% 뗌)`, B * 0.45 * Math.min(r, 3) * seqF * (1 - T.fee)]);
  } else if (pj.kind === 'ott') {
    mv = typeof mktVMy === 'function' ? mktVMy(s, 'ott', sc) : null;
    res = mv ? mv.res : filmRes('ott', sc);
    L.push([`OTT 구매 (제작비·출연료 + 이윤 ${Math.round((T.margin - 1) * 100)}%)`, (B + pj.up) * T.margin]);
    if (sc >= 75) L.push(['흥행 보너스', B * 0.1 * (sc - 75) / 5]);
  } else {
    const views = Math.round(Math.pow(10, 4 + sc / 22) * T.pow * V_WEB_VIEW[pj.lvl] * seqF);
    res = `누적 조회수 ${fmtFans(views).replace('명', '회')}`;
    L.push(['플랫폼 구매', B * 0.75], [`조회수 광고 수익 (수수료 ${Math.round(T.fee * 100)}% 뗌)`, views * 30 * (1 - T.fee)]);
  }
  for (const x of L) x[1] = Math.round(x[1] / 1e5) * 1e5;
  return { L, res, mv, rsc, total: L.reduce((a, x) => a + x[1], 0) };
}
E({
  id: 'co_vres', cat: '작품 성적', title: '우리 회사 작품 공개', tag: 'career', ledA: (s, d) => `${vKindN(d.pj.kind)} 「${d.pj.title}」 공개`,
  plio: (s, d) => d.pl !== undefined ? d.pl : (d.pl = typeof plioSpec === 'function' ? plioSpec({ k: 'film', t: `「${d.pj.title}」 하이라이트`, ch: coT(s).name, me: d.pj.dir === 'me' ? `${me(s).name} 감독` : '', sc: d.sc, rv: plioRv(d.review) }) : null),
  cond: s => coOn(s),
  init(s, d) {
    const t = coT(s), pj = d.pj, V = V_KIND[pj.kind], p = me(s);
    //   v349: 창고에 묵었던 작품은 낡아 보인다 (업계와 같게 — market.js mktVScore old)
    const sc = d.sc = U.clamp(coVScore(s, t, pj) - coStale(pj.sm), 0, 100), R = coVRev(s, t, pj, sc);
    //   v335: 경쟁작을 말하는 문장 · 내 회사 작품도 판에 올린다 (market.js mktVReg)
    if (R.mv) d.cmp = R.mv.line;
    if (pj.kind !== 'web' && typeof mktVReg === 'function') mktVReg(s, pj.kind, R.rsc, R.mv, { title: pj.title, genre: pj.genre, me: 'co', di: pj.dist, cn: coFName(t, coPF(pj)), ot: pj.kind !== 'ott' && coPjSk(pj) === 'ott' ? 1 : 0, dump: pj.dump, sm: pj.sm });
    //   v333: 흥행작에 나온 무명 배우는 정식 배우로 데뷔한다 (market.js mktBreakout)
    if (typeof mktBreakout === 'function') { try { mktBreakout(s, 'actor', sc, coVCast(pj).map(c => [c.id, c.role === 'lead' ? 1 : 0]), pj.title, vKindN(pj.kind), true); } catch (e) { console.warn('무명의 데뷔를 건너뛴다', e); } }
    d.res = R.res; d.L = R.L; d.rev = R.total; d.cost = coPjC(pj) + pj.up + (pj.ent || 0) + (pj.prW || 0); d.profit = d.rev - d.cost;
    for (const [n, v] of R.L) coIn(t, v, n, 'video');
    if (pj.dir === 'me') d.review = dirReview(dirPerf(p, V.demand));
    // 평판: 점수가 52보다 높으면 오르고 낮으면 떨어진다 (작품이 클수록 크게)
    const dr = d.rd = U.clamp((sc - 52) / 3, -5, 8) * V.w;
    t.f.video.rep = U.clamp(t.f.video.rep + dr, 0, 100);
    // 대표 등급에 세는 흥행 크기: 대형 제작사의 드라마·영화가 점수 80이면 50만, 88이면 126만 (소형은 절반, 중형은 3/4)
    const hit = Math.round(Math.pow(10, 1.7 + sc / 20) * V.hit * [0, 0.5, 0.75, 1][coVTier(t)]);
    t.peakF = Math.max(t.peakF || 0, hit);
    if (pj.kind !== 'web' && sc > ((t.vyBest || {}).sc || 0)) t.vyBest = { sc, title: pj.title, kind: pj.kind };
    const ip = pj.seq ? pj.seq.ip : pj.id, n = pj.seq ? pj.seq.n : 1;
    //   v349: OTT 오리지널 영화는 판권이 OTT 것 (OTT 시리즈처럼 후속작을 못 만든다 — coVIps. Codex 검수)
    t.vdone.push({ id: pj.id, ip, n, title: pj.title, base: pj.seq ? pj.seq.base : pj.title, kind: pj.kind, genre: pj.genre, sc: Math.round(sc), dir: pj.dir, lead: pj.lead, y: calY(s), res: d.res, profit: d.profit, ...(pj.pt ? { pt: pj.pt } : {}), ...(pj.kind !== 'ott' && !pj.dump && coPjSk(pj) === 'ott' ? { ot: 1 } : {}) });
    coAuto(t).want.video = true;
    for (const id of [pj.dir, ...coVCast(pj).map(c => c.id)]) { const x = id && id !== 'me' && s.people[id]; if (x) bond(s, x, sc >= 60 ? U.int(2, 6) : U.int(-4, 1)); }
    addWork(s, { type: `${V.n} 제작`, title: pj.title, by: pj.dir === 'me' ? '제작·연출' : '제작', sc, note: `${t.name} · ${d.res}`, pay: 0 });
    if (pj.writer === 'me') d.wup = writerCredit(s, { title: pj.title, tk: pj.kind, note: d.res }, sc);
    if (!t.vfirst) { t.vfirst = true; milestone(s, `${age(s)}세에 「${t.name}」의 첫 작품 ${V.n} ${josa(`「${pj.title}」`, '을를')} 공개했다.`); }
    if (pj.kind === 'film' && sc >= 80 && !t.vhit) { t.vhit = true; milestone(s, `${age(s)}세에 우리 회사 영화 ${josa(`「${pj.title}」`, '이가')} ${d.res}을 모았다.`); }
  },
  text: (s, d) => { const pj = d.pj, D = DIST[pj.dist]; return `${vKindN(pj.kind)} ${josa(`「${pj.title}」`, '이가')} ${D.ch === 'film' ? `${D.n.replace(/ ?배급$/, '')} 배급으로 개봉했다` : (D.ch === 'tv' || D.ch === 'ani_tv') ? `${D.n}에서 방영됐다` : `${D.n}에서 공개됐다`}.\n\n${d.res}${d.review ? ` · ${d.review}` : ''}${d.cmp ? `\n${d.cmp}.` : ''}\n\n${d.L.map(([n, v]) => `· ${n} ${fmtWon(v)}`).join('\n')}\n들어온 돈 ${fmtWon(d.rev)} · 쓴 돈 ${fmtWon(d.cost)} (제작비 ${fmtWon(coPjC(pj))} + 각본·연출·출연료 ${fmtWon(pj.up)})\n${d.profit >= 0 ? `남은 돈 ${fmtWon(d.profit)}` : `손해 ${fmtWon(-d.profit)}`}` + wupText(s, d); },
  // v174: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 들어온 돈 · 쓴 돈은 정산서로
  html: (s, d) => d.sc != null && d.L && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, coWorkNews(s, d, 'video')) : '',
  news: (s, d) => coWorkNews(s, d, 'video'),
  // v192: CEO가 맡은 회사면 창 대신 CEO 보고서에 한 줄로 (company.js ceoRepAdd)
  ceoRep: (s, d) => coWorkRep(s, d, 'video'),
  ch: (s, d) => [{ t: '확인', f: () => `「${d.pj.title}」 공개. ${d.res} · ${d.profit >= 0 ? `남은 돈 ${fmtWon(d.profit)}` : `손해 ${fmtWon(-d.profit)}`}.` }],
});
// v347: 영화 홍보비 — 개봉 두 달쯤 전에 제작비의 10% · 25% · 50% 가운데서 고른다 (market.js MKF). 홍보비가 클수록 · 큰 배급사일수록 · 마케터가 잘할수록 관객을 모으는 힘이 크다
//   돈이 모자라면 낼 수 있는 것만 · 하나도 못 내면 홍보 없이. 고르지 못한 채 개봉하면 (창이 밀렸을 때) 보통 이하에서 낼 수 있는 만큼 (coVPromoAuto)
const CO_PR_N = ['적게', '보통', '크게'];
function coVPromoW(pj, i) { return Math.round(pj.bud * MKF.pr[i] / 1e6) * 1e6; }
// v358: 내 경영 성향 기록 (영화 · 극장판 홍보 단계 — 내가 고른 것만. 자동 · CEO는 세지 않는다)
function coTdPP(s, pj, i) { const t = coT(s), f = coPF(pj); if (typeof coTdOn !== 'function' || !coTdOn(s, t, f)) return; const r = coTdR(s), P = r.pp = r.pp || [0, 0, 0]; P[U.clamp(i | 0, 0, 2)]++; }
function coVPromoSet(t, pj, i) { const w = i == null ? 0 : coVPromoW(pj, i); if (w > 0) coOut(t, w, '홍보비', coPF(pj)); pj.prL = i == null ? -1 : i; pj.prW = w; return w; }
function coVPromoAuto(t, pj) { const i = [1, 0].find(i => coM(t, coPF(pj)) >= coVPromoW(pj, i)); return coVPromoSet(t, pj, i); }
// v359: CEO가 정할 때는 낼 수 있는 단계 [적게 · 보통 · 크게] 가운데 세계 제작사와 같은 무게 (영화 홍보 성향 WCO_TDB.pp · 없으면 WCO_PP — worldco.js)로. 성향을 모르면 예전처럼
//   (내가 운영하다 창이 밀려 자동으로 정할 때는 그대로 coVPromoAuto)
function coVPromoCeo(s, t, pj) {
  const C = coCeo(t, coPF(pj)), td = C && typeof ceoTd === 'function' ? ceoTd(s, C) : null;
  if (!td || typeof WCO_PP === 'undefined') return coVPromoAuto(t, pj);
  const W = WCO_TDB.pp[td] || WCO_PP, O = [0, 1, 2].filter(i => coM(t, coPF(pj)) >= coVPromoW(pj, i));
  return coVPromoSet(t, pj, O.length ? U.wpick(O, i => W[i]) : undefined);
}
// v348: 극장판 애니도 (t.aw — 내 회사 작품 번호는 영상 'v' · 애니 'a'로 겹치지 않는다)
function coVPromoPj(t, id) { return (t.vw || []).concat(t.aw || []).find(x => x.id === id); }
E({
  id: 'co_vpromo', cat: (s, d) => d.an ? '애니 제작 - 극장판' : '작품 제작 - 영화', title: (s, d) => d.an ? '극장판 애니 홍보비' : '영화 홍보비', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { const pj = coVPromoPj(coT(s), d.id); d.title = pj ? pj.title : ''; d.an = pj && coPF(pj) === 'anime' ? 1 : 0; },
  text: (s, d) => { const t = coT(s), pj = coVPromoPj(t, d.id); return !pj ? `「${d.title}」 홍보는 없던 일이 됐다.` : `${coPF(pj) === 'anime' ? '극장판 애니' : '영화'} ${josa(`「${pj.title}」`, '이가')} 두 달 뒤 개봉한다. 홍보비를 얼마나 쓸까?\n\n홍보를 크게 할수록 관객을 모으는 힘이 커지지만, 쓴 만큼 관객이 늘지는 않는다. 큰 배급사일수록 · 마케터가 잘할수록 같은 돈으로 더 많이 알린다.`; },
  ch: (s, d) => {
    const t = coT(s), pj = coVPromoPj(t, d.id);
    if (!pj || pj.prW != null) return [{ t: '확인', f: () => '' }];
    //   v348: 극장판 애니는 애니 마케터 · 극장판 애니의 기준 홍보비 (market.js MKF.aniP0)
    const an = coPF(pj) === 'anime', T = DIST_T[DIST[pj.dist].tier], mkc = coMkc(s, coPF(pj), pj.id || 'new'), p0 = an ? MKF.aniP0 : MKF.p0, L = [0, 1, 2].map(i => {
      const w = coVPromoW(pj, i), poor = coM(t, coPF(pj)) < w;
      return { t: `${CO_PR_N[i]} (${fmtWon(w)})`, ok: () => !poor, h: poor ? '자본금이 모자라다' : `관객을 모으는 힘 ${mktFilmMk(w, T.pow, mkc, p0).toFixed(1)}배`, f: s => { coVPromoSet(coT(s), pj, i); coTdPP(s, pj, i); return `「${pj.title}」 홍보비로 ${fmtWon(w)}을 쓰기로 했다.`; } };
    });
    return L.some(x => x.ok()) ? L : L.concat([{ t: '홍보 없이 개봉한다', h: `관객을 모으는 힘 ${mktFilmMk(0, T.pow, mkc, p0).toFixed(1)}배`, f: s => { coVPromoSet(coT(s), pj, null); coTdPP(s, pj, 0); return `「${pj.title}」${jo(pj.title, '은는')} 홍보 없이 개봉한다.`; } }]);
  },
});
// ───── v349: 공개 기다림 · 창고 ─────
// 함께 만드는 작품 수 (v384: 기획 팀 수까지 — coPdMap): 다 만들어 공개를 기다리거나 창고에 있는 작품은 세지 않는다 (만드는 사람들은 다음 작품으로 간다)
function coBusy1(x) { return x.stage !== 'shelf' && x.stage !== 'wait'; }
function coBusy(L) { return (L || []).filter(coBusy1).length; }
// v384: 만드는 작품에 앞으로 낼 제작비 (CEO가 새 작품을 기획할 때 빼 둔다)
function coVOwe(t, f) { return ((f === 'anime' ? t.aw : t.vw) || []).filter(coBusy1).reduce((a, x) => a + Math.max(0, coPjC(x) - (x.paidB || 0)), 0); }
// 공개를 미뤘으면 다 만든 뒤 그만큼 기다린다 (자리는 기획 때 잡아 두었다 — 미룬 달로)
function coWaitIn(s, pj, ic) { pj.stage = 'wait'; pj.left = pj.waitN; delete pj.waitN; addLog(s, `${ic} 「${pj.title}」${jo(pj.title, '을를')} 다 만들었다. ${DIST[pj.dist].n}에서 ${pj.left}개월 뒤 공개한다.`, 'career'); }
// 창고 — 거는 곳 없이 다 만든 작품 (사용자 2026-12-13: "같은 자리 · 미루기 · 먼저 만들기")
//   다 만들면 창고에 들어간다 (pj.sk 들어간 달 — 업계 작품 v.sk와 같게). 묵을수록 낡아 보인다 (공개할 때 점수에서 MKSL.st × 묵은 달, stMax까지 — 업계와 같게)
//   받아 줄지는 곳 · 작품마다 그해 한 번 정한다 (coRoll — v182 규칙. 그해 거절한 곳은 막힌다 pj.sno). 운을 뺀 기대 점수 (coDoneEst)가 바닥 (MKSL.flo) 아래면 어느 곳도 받지 않는다 (업계 심사와 같게)
//   거는 곳을 찾는 창 (co_vshelf)은 중요한 때만 뜬다 (사용자 2026-12-13: "중요할 때만"): 다 만들었을 때 · 새해 (받아 줄지 다시 정해진다) · dump달 (OTT로 바로 내보낼 수 있게 된다) · 공개하지 못하게 되기 한 달 전. 작품 탭의 '찾기'로는 언제든
//   max달이 지나도 못 찾으면 공개하지 못한다 (coShelfScrap — 들인 돈은 돌려받지 못하고 회사 평판이 내려간다. 스스로 접어도 같다)
//   CEO가 맡은 회사면 그때마다 CEO가 찾는다 (coShelfAuto)
function coShelfPj(t, id) { return (t.vw || []).concat(t.aw || []).find(x => x.id === id); }
function coStale(sm) { return Math.min(MKSL.stMax, (sm || 0) * MKSL.st); }
// 다 만든 작품의 기대 점수 (운을 뺀 점수 — 업계 심사의 est와 같은 자리). 거는 곳 · 마케터 몫은 받아 줄 가능성 식 (coVDistP)이 따로 더한다. 창고에 묵은 만큼 깎인다
//   CO_DONE_K: 기획 때 어림 (coVEst · coAEst — 받아 줄 가능성 식이 그 눈금으로 짜였다)과 눈금을 맞추는 값. 잰 값 (2026-12-13 미리보기, 같은 기획안): 영상은 기대 점수가 어림보다 평균 1.2 낮고 (−5.9~+2, 15편) · 애니는 3.2 높다 (TV +3.3 · OTT +6 · 극장판 +0.4, 12편) — 첫 어림, 14-11에서 맞춤
const CO_DONE_K = { video: 1, anime: -3 };
function coDoneEst(s, t, pj) { const f = coPF(pj); return (f === 'anime' ? coAScore : coVScore)(s, t, pj, true) - coStale(pj.sk != null ? s.t - pj.sk : 0) + CO_DONE_K[f]; }
function coShelfIn(s, t, pj, f) { pj.stage = 'shelf'; pj.sk = s.t; pj.left = 0; addLog(s, `${f === 'anime' ? '🎨' : '🎬'} 「${pj.title}」${jo(pj.title, '을를')} 다 만들었다. 이제 걸 곳을 찾는다.`, 'career'); coShelfAsk(s, t, pj, f); }
function coShelfAsk(s, t, pj, f) {
  if (coCeo(t, f)) { coShelfAuto(s, t, pj, f); return; }
  if ((s.queue || []).some(q => q.id === 'co_vshelf' && q.d && q.d.id === pj.id) || (s.pending && s.pending.id === 'co_vshelf' && s.pending.d && s.pending.d.id === pj.id)) return;
  queueEv(s, 'co_vshelf', 0, { id: pj.id }, true);
}
function coShelfMonth(s, t, pj, f) {
  const sh = s.t - pj.sk;
  if (sh >= MKSL.max) { coShelfScrap(s, t, pj, f, true); return; }
  if (sh === MKSL.dump || sh === MKSL.max - 1 || (sh > 0 && calM(s) === 0)) coShelfAsk(s, t, pj, f);
}
// 걸 수 있는 곳들 (창고에서): 그 종류의 곳 + OTT (실사 영화는 언제든 — OTT 오리지널처럼 극장 없이. 그 밖은 dump달부터 — 업계 OTT 직행과 같게 구매가의 MKSL.df)
function coShelfRows(s, t, pj) {
  const sk0 = coPjSk(pj), sh = s.t - pj.sk, est = coDoneEst(s, t, pj), y = calY(s);
  let L = distOf(sk0);
  if (sk0 !== 'ott' && ((coPF(pj) !== 'anime' && pj.kind === 'film') || sh >= MKSL.dump)) L = L.concat(distOf('ott'));
  return L.map(D => coDistRow(s, t, pj, D, s.t + MKSL.ld[D.ch === 'ott' ? 'ott' : sk0], est, (pj.sno || {})[D.id] === y ? '올해는 거절했다' : ''));
}
// 받아 줬다: 공개는 ld달 뒤 (업계 작품이 자리를 받을 때와 같게 — market.js mktVGive). 극장 영화면 홍보비를 고른다. 기록은 CEO가 찾았을 때만 (내가 고르면 선택의 결과로 남는다)
function coShelfGive(s, t, pj, f, D, dump, ceo) {
  pj.dist = D.id; if (dump) pj.dump = 1;
  pj.sm = s.t - pj.sk; delete pj.sk;
  pj.stage = 'wait'; pj.left = MKSL.ld[coPjSk(pj)];
  s.queue = (s.queue || []).filter(q => !(q.id === 'co_vshelf' && q.d && q.d.id === pj.id));
  if (coPjFilm(pj) && pj.prW == null) { if (coCeo(t, f)) coVPromoCeo(s, t, pj); else queueEv(s, 'co_vpromo', 0, { id: pj.id }, true); }
  const msg = `${josa(D.n, '이가')} ${josa(`「${pj.title}」`, '을를')} 받아 줬다. ${coYmS(s, s.t + pj.left)}에 ${dump ? 'OTT로 바로 ' : ''}공개한다.`;
  if (ceo) addLog(s, `${f === 'anime' ? '🎨' : '🎬'} ${msg}`, 'good');
  return msg;
}
// 접는다 (창고에 너무 오래 있었거나 스스로): 만드는 목록에서 빼고 회사 평판이 내려간다 (제작 중단과 같게). 저절로 접혔으면 알림 창
function coShelfScrap(s, t, pj, f, auto) {
  const k = f === 'anime' ? 'aw' : 'vw', spent = coPjC(pj) + pj.up + (pj.ent || 0);
  t[k] = (t[k] || []).filter(x => x !== pj);
  s.queue = (s.queue || []).filter(q => !(q.id === 'co_vshelf' && q.d && q.d.id === pj.id));
  coVRepF(t, f, -2);
  addLog(s, `📦 「${pj.title}」${jo(pj.title, '은는')} 끝내 공개하지 못했다. 들인 돈 ${fmtWon(spent)}은 돌려받지 못한다.`, 'bad');
  if (auto && !coCeo(t, f)) queueEv(s, 'co_vscrap', 0, { title: pj.title, f, kn: coPK(pj).n, spent }, true);
}
// CEO: 받아 줄 가능성이 높은 곳부터 (큰 곳을 조금 더 — company.js ceoChoose co_vdist와 같게) 세 곳까지 찾아간다
function coShelfAuto(s, t, pj, f) {
  const R = coShelfRows(s, t, pj).filter(r => r.ok).sort((a, b) => b.p * (0.8 + b.D.tier * 0.15) - a.p * (0.8 + a.D.tier * 0.15)), y = calY(s);
  for (const r of R.slice(0, 3)) {
    if (coM(t, f) < r.ent) break; // 거절당해 접대비가 모자라면 그만 (Codex 검수)
    coOut(t, r.ent, '접대비', f); pj.ent = (pj.ent || 0) + r.ent;
    if (coRoll(s, `${r.D.id}:${pj.rk || pj.id}`, 'dist') < r.p) { coShelfGive(s, t, pj, f, r.D, r.dump, true); return; }
    (pj.sno = pj.sno || {})[r.D.id] = y;
  }
}
E({
  id: 'co_vshelf', cat: (s, d) => { const pj = coShelfPj(coT(s), d.id); return `작품 배급 - ${pj ? coPK(pj).n : '영상'}`; }, title: (s, d) => { const pj = coShelfPj(coT(s), d.id); return pj && pj.stage === 'shelf' ? `${V_CH_S[coPK(pj).ch]} 찾기 · 창고 ${s.t - pj.sk}개월째` : '거는 곳 찾기'; }, tag: 'career', noRes: 'toast',
  ledA: (s, d) => `「${d.title || ''}」 거는 곳 찾기 (접대비)`,
  cond: s => coOn(s),
  init(s, d) { const pj = coShelfPj(coT(s), d.id); if (!pj || pj.stage !== 'shelf') { d.skip = true; return; } d.title = pj.title; },
  text: (s, d) => {
    const t = coT(s), pj = coShelfPj(t, d.id);
    if (!pj || pj.stage !== 'shelf') return `「${d.title || ''}」 이야기는 끝났다.`;
    const sh = s.t - pj.sk, est = coDoneEst(s, t, pj), film = coPF(pj) !== 'anime' && pj.kind === 'film';
    return `${sh ? `${josa(`「${pj.title}」`, '을를')} 다 만들었지만 아직 걸 곳을 찾지 못했다.` : `${josa(`「${pj.title}」`, '을를')} 다 만들었다. 이제 걸 곳을 찾는다.`} 곳마다 받아 줄지는 한 해에 한 번 정한다. 창고에 오래 둘수록 낡아 보이고, ${MKSL.max}개월이 지나도 못 찾으면 공개하지 못한다.${film ? ' OTT 플랫폼에 걸면 극장 없이 공개한다.' : coPjSk(pj) === 'ott' ? '' : sh >= MKSL.dump ? ` OTT로 바로 내보낼 수도 있다 (OTT 구매가의 ${Math.round(MKSL.df * 100)}%).` : ` ${MKSL.dump}개월이 지나면 OTT로 바로 내보낼 수도 있다.`}${est < MKSL.flo ? '\n\n작품이 기대에 못 미쳐 받아 주겠다는 곳이 없다.' : ''}${d.no ? `\n\n${d.no}` : ''}`;
  },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), CO_DIST_COLS, '이곳에 건다'); },
  ch: (s, d) => {
    const t = coT(s), pj = coShelfPj(t, d.id);
    if (!pj || pj.stage !== 'shelf') return [{ t: '확인', f: () => '' }];
    const f = coPF(pj), sh = s.t - pj.sk, y = calY(s), spent = coPjC(pj) + pj.up + (pj.ent || 0);
    const C = coShelfRows(s, t, pj).map(r => ({ t: `${r.D.n} (${r.kind})`, row: r.row, ok: () => r.ok, h: r.h, f: s => {
      const D = r.D;
      coOut(t, r.ent, '접대비', f); pj.ent = (pj.ent || 0) + r.ent;
      if (coRoll(s, `${D.id}:${pj.rk || pj.id}`, 'dist') < r.p) return coShelfGive(s, t, pj, f, D, r.dump);
      (pj.sno = pj.sno || {})[D.id] = y;
      fireEvent(s, 'co_vshelf', { id: pj.id, no: `${josa(D.n, '이가')} 거절했다. 접대비 ${fmtWon(r.ent)}만 나갔다.` });
      return `${josa(D.n, '이가')} ${josa(`「${pj.title}」`, '을를')} 거절했다. (접대비 ${fmtWon(r.ent)})`;
    } }));
    C.push({ t: '창고에 더 둔다', no: 1, h: `${MKSL.max - sh}개월 안에 찾아야 공개할 수 있다 · 작품 탭에서 언제든 다시 찾을 수 있다`, f: () => `「${pj.title}」${jo(pj.title, '은는')} 창고에 더 두기로 했다.` });
    C.push({ t: '작품을 접는다', quit: 1, h: `들인 돈 ${fmtWon(spent)}은 돌려받지 못하고, 회사 평판이 조금 내려간다`, f: s => { coShelfScrap(s, t, pj, f, false); return `「${pj.title}」${jo(pj.title, '을를')} 접었다.`; } });
    return C;
  },
});
E({
  id: 'co_vscrap', cat: (s, d) => `작품 배급 - ${d.kn || ''}`, title: '끝내 공개하지 못했다', tag: 'career',
  cond: s => coOn(s),
  text: (s, d) => `${josa(`「${d.title}」`, '이가')} ${MKSL.max}개월 동안 걸 곳을 찾지 못해 창고에서 나오지 못했다. 들인 돈 ${fmtWon(d.spent)}은 돌려받지 못하고, 회사 평판이 조금 내려갔다.`,
  ch: (s, d) => [{ t: '확인', f: () => '' }],
});
// 우리 회사 작품(드라마 · 영화 · 애니) 기사 (v174): f 'video' 또는 'anime'
function coWorkNews(s, d, f) {
  const t = coT(s), pj = d.pj, an = f === 'anime', D = DIST[pj.dist] || { n: '', ch: 'web' }, K = an ? aKindN(pj.kind) : vKindN(pj.kind), co = coFName(t, f), Q = newsQ(pj.title), R = d.res;
  const dn = pj.dir === 'me' ? '' : (s.people[pj.dir] || {}).name, lead = coVCastN(s, pj, 'lead'), hit = d.sc >= 75, low = d.sc < 45, film = D.ch === 'film';
  const heads = hit ? [`${co} 제작 ${Q}, ${R}`, `${Q} ${R}…${co} 웃었다`] : low ? [`${co} 제작 ${Q}, ${R}에 그쳐`, `${co}의 ${Q}…아쉬운 성적`] : [`${co} 제작 ${K} ${Q} 공개…${R}`, `${K} ${Q}, ${R}`];
  const body = [
    `${josa(co, '이가')} 제작한 ${pj.genre ? pj.genre + ' ' : ''}${K} ${josa(Q, '이가')} ${film ? `${D.n.replace(/ ?배급$/, '')} 배급으로 개봉했다` : (D.ch === 'tv' || D.ch === 'ani_tv') ? `${D.n}에서 방영됐다` : `${D.n}에서 공개됐다`}. 작품은 ${newsOut(R, d.cmp)}.`,
    [pj.dir === 'me' ? `연출은 ${me(s).name} 대표가 직접 맡았다.` : dn ? `연출은 ${dn} 감독이 맡았다.` : '', pj.writer === 'me' ? `각본도 ${me(s).name} 대표가 썼다.` : '', lead && lead !== '-' ? `${an ? '주인공 목소리는' : '주연은'} ${josa(lead, '이가')} 맡았다.` : '', pj.seq && pj.seq.n > 1 ? `${josa(Q, '은는')} ${pj.seq.base ? `'${pj.seq.base}'의 ` : ''}${pj.seq.n}번째 이야기다.` : ''].filter(Boolean).join(' '),
  ];
  const ts = [[an ? '🎨' : '🎬', R, newsTone(d.sc)]];
  if (d.review) ts.push(['🎥', d.review, /호평/.test(d.review) ? 'g' : /혹평/.test(d.review) ? 'b' : '']);
  ts.push(['💰', d.profit >= 0 ? `회사에 남은 돈 +${fmtWon(d.profit)}` : `손해 −${fmtWon(-d.profit)}`, d.profit >= 0 ? 'g' : 'b']);
  if (d.rd != null) ts.push(['🏢', `회사 평판 ${d.rd >= 0 ? '+' : ''}${Math.round(d.rd * 10) / 10} → ${Math.round(t.f[f].rep)}`, d.rd >= 0 ? 'g' : 'b']);
  if (d.wup && s.tracks.writer) ts.push(newsUp('작가', WRITER_TIERS[s.tracks.writer.tier]));
  const bill = { t: `${pj.title} 정산`, rows: d.L.map(([n, v]) => [n, v]).concat(['-', ['제작비', -coPjC(pj)], [an ? '원작·연출·작화팀·성우' : '각본·연출·출연료', -pj.up], ...(pj.ent ? [['배급사 접대비', -pj.ent]] : []), ...(pj.prW ? [['홍보비', -pj.prW]] : []), '-', [d.profit >= 0 ? '남은 돈' : '손해', d.profit, true]]) };
  return { who: co, heads, body, sec: an ? '애니' : film ? '영화' : '방송', t: pj.title, sc: d.sc, pl: EVENTS[an ? 'co_ares' : 'co_vres'].plio(s, d), cap: `${Q}의 한 장면`, bill, ts };
}
// 연말: 올해 공개한 작품 중 가장 잘된 작품이 시상식 작품상을 받으면 회사 평판이 오른다
function coVidYear(s, t) {
  //   v337: 판이 켜져 있으면 작품상은 그해 실제 작품들과 겨룬 순위 (market.js mktVAwards — 영화는 영화상, 드라마 · OTT는 연기대상). 후보에 오른 해에는 시상식 창이 뜬다
  if (typeof mktVAwMine === 'function' && mktVLive(s)) {
    t.vyBest = null;
    for (const x of mktVAwMine(s, 'me:co')) {
      const show = x.show === '영화' ? '영화상' : '연기대상';
      if (typeof cereSeen === 'function') cereSeen(s, x.show);
      if (x.won) { t.awN++; t.f.video.rep = Math.min(100, t.f.video.rep + 3); award(s, `${show} 작품상 ${x.nm} (제작)`); addLog(s, `🏆 연말 ${show}에서 우리 회사 ${josa(x.nm, '이가')} 작품상을 받았다.`, 'good'); }
      else addLog(s, `연말 ${show}에서 우리 회사 ${josa(x.nm, '이가')} 작품상 후보에 올랐다.`, 'career');
    }
    return;
  }
  const b = t.vyBest; t.vyBest = null;
  if (!b) return;
  const show = b.kind === 'film' ? '영화상' : '드라마 시상식';
  if (b.sc >= 80) { t.awN++; t.f.video.rep = Math.min(100, t.f.video.rep + 3); award(s, `${show} 작품상 「${b.title}」 (제작)`); addLog(s, `🏆 연말 ${show}에서 우리 회사 ${josa(`「${b.title}」`, '이가')} 작품상을 받았다.`, 'good'); }
  else if (b.sc >= 72) addLog(s, `연말 ${show}에서 우리 회사 ${josa(`「${b.title}」`, "이가")} 작품상 후보에 올랐다.`, 'career');
}

// ───── 회사 창: 🎬 작품 탭 ─────
// 공개 예정 (v181): 만드는 중인 작품이 공개되기까지 남은 달 · 공개 달. 만든 작품 칸 맨 위에 '공개 예정'으로 보인다
//   v349: 공개를 미뤘으면 그만큼 더 (pj.waitN — 다 만든 뒤 기다리는 달). 기다리는 중 (wait)은 남은 달 그대로. 창고 (shelf)는 공개할 달이 없다 (0 — 거는 곳이 없어 자리를 세지 않는다)
//   studio.js coPjAt (자리 세기)과 같은 셈 (조언자: 둘을 하나로)
function coPjLeft(pj, K) { return pj.stage === 'shelf' ? 0 : (pj.stage === 'prep' ? pj.left + pj.shootN + K.post : pj.stage === 'shoot' ? pj.left + K.post : pj.left) + (pj.waitN || 0); }
function coRelYM(s, pj, KS) { if (pj.stage === 'shelf') return '공개 미정'; const y = ymOfT(s, s.t + coPjLeft(pj, KS[pj.kind])); return `${y.y}년 ${y.m}월`; }
//   v349: 거는 곳 없이 만드는 작품은 다 만드는 달만 안다 (공개는 미정 — Codex 검수)
function coRelS(s, pj, KS) { return pj.stage === 'shelf' ? '공개 미정' : pj.dist ? `${coRelYM(s, pj, KS)} 공개 예정` : `${coRelYM(s, pj, KS)} 완성 예정 · 공개 미정`; }
function coPjRelLines(s, L, KS, ST) { return (L || []).map(pj => { const K = KS[pj.kind], n = coPjLeft(pj, K), ym = ymOfT(s, s.t + n); return pj.stage === 'shelf' ? { n: 999, h: `<div class="ms rel">· <b>공개 미정</b> 「${U.esc(pj.title)}」 ${U.esc(K.n)} · 창고 ${s.t - pj.sk}개월째</div>` } : !pj.dist ? { n: 500 + n, h: `<div class="ms rel">· <b>${ym.y}년 ${ym.m}월 완성 예정</b> 「${U.esc(pj.title)}」 ${U.esc(K.n)} · ${U.esc(ST[pj.stage])} · 공개 미정</div>` } : { n, h: `<div class="ms rel">· <b>${ym.y}년 ${ym.m}월 공개 예정</b> 「${U.esc(pj.title)}」 ${U.esc(K.n)} · ${U.esc(ST[pj.stage])} · ${n}개월 남음</div>` }; }).sort((a, b) => a.n - b.n).map(x => x.h).join(''); }
// v349: 남은 달 (후반 작업 · 공개 기다림은 공개까지 — 미룬 달 포함)
function coPjRelN(pj, KS) { return pj.stage === 'post' || pj.stage === 'wait' ? `${coPjLeft(pj, KS[pj.kind])}개월 뒤 ${pj.dist ? '공개' : '완성'}` : `${pj.left}개월 남음`; }
// v349: 창고 줄 — 묵은 달 · 남은 달 · 찾기 버튼
function coShelfRow(s, pj, kn, who) { const sh = s.t - pj.sk; return actRow({ ppl: coPjPpl(s, pj), t: `「${pj.title}」 · ${kn}`, h: `창고 ${sh}개월째 · 거는 곳 미정 · ${MKSL.max - sh}개월 안에 못 찾으면 공개하지 못한다 · ${who}`, ok: true, btn: '찾기', run: s => { fireEvent(s, 'co_vshelf', { id: pj.id }); return ''; } }); }
function coTabVw(s, t) {
  // v178: 오디션 줄처럼 이 줄에서 바로 자동을 켜고 끈다
  const w = coVWhy(s, t), A = [{ t: '새 작품 기획', h: `함께 만드는 작품 ${coBusy(t.vw)}/${coPdMap(s, t, 'video').cap}편 · 자본금 ${fmtWon(coM(t, 'video'))}${coAuto(t).on.video ? ' · 자동: 작품이 끝날 때마다 기획 회의를 연다' : ''}`, why: w, opts: [{ btn: '기획', on: true, ok: !w, run: s => { fireEvent(s, 'co_vplan', {}); return ''; } }, coAutoSw(t, 'video')] }];
  { const r = pvCoRow(s, t, 'video'); if (r) A.push(r); } // v397: 제작 방침
  let h = `<div class="sec-h">할 수 있는 일</div>` + A.map(actRow).join('');
  h += `<div class="sec-h">만드는 중 ${t.vw.length}편</div>`;
  if (!t.vw.length) h += `<div class="muted">지금 만드는 작품이 없다.</div>`;
  for (const pj of t.vw) {
    const dir = pj.dir === 'me' ? '나' : (s.people[pj.dir] || {}).name || '-', lead = coVCastN(s, pj, 'lead') || '-';
    //   v349: 창고 — 언제든 거는 곳을 찾는다 (co_vshelf)
    if (pj.stage === 'shelf') { h += coShelfRow(s, pj, `${vKindN(pj.kind)} ${V_BUD_N[pj.lvl]}`, `감독 ${dir} · 주연 ${lead}`); continue; }
    h += actRow({ ppl: coPjPpl(s, pj), t: `「${pj.title}」 · ${vKindN(pj.kind)} ${V_BUD_N[pj.lvl]}`, h: `${V_STAGE[pj.stage]} (${coPjRelN(pj, V_KIND)}) · 감독 ${dir} · 주연 ${lead} · ${pj.dist ? DIST[pj.dist].n : '거는 곳 미정'} · 낸 제작비 ${fmtWon(pj.paidB)}/${fmtWon(coPjC(pj))}`, ok: true, danger: true, btn: '중단', confirm: `「${pj.title}」 제작을 중단할까요?\n들인 돈은 돌려받지 못해요.`, run: s => coVDrop(s, t, pj) });
  }
  const D = (t.vdone || []).slice().reverse();
  if (D.length || t.vw.length) h += `<div class="sec-h">만든 작품 ${D.length}편${t.vw.length ? ` <span class="n">공개 예정 ${t.vw.length}편</span>` : ''}</div>` + coPjRelLines(s, t.vw, V_KIND, V_STAGE) + D.slice(0, 12).map(w => `<div class="ms">· ${w.y} 「${U.esc(w.title)}」 ${vKindN(w.kind)} · ${U.esc(w.res)}${w.old ? '' : ` · ${w.profit >= 0 ? `남은 돈 ${fmtWonY(s, w.profit, w.y)}` : `손해 ${fmtWonY(s, -w.profit, w.y)}`}`}</div>`).join(''); // v257: 그해 물가로
  return h;
}

// ════════ 애니메이션 제작사 (6-5단계) ════════
// 회사 대표의 분야 'anime'. 웹 애니·TV 애니·OTT 애니·극장판 애니를 기획해서 만든다
// 만드는 순서 (v180): 무엇을 만들지(종류 · 장르) → 어느 IP로(오리지널 · 다음 기 · 극장판 · 웹툰 · 웹소설) → 어느 작품으로 → 애니메이션 감독 → 작화감독 → 원화 애니메이터(3명 이상)
//   → 주연 성우 → 조연 성우(co_vcast) → 제작비(co_vbud) → 거는 곳(co_vdist) → 제작 시작 창(co_vgo) → 기획·콘티 → 작화 → 녹음·후반 작업 → 공개
// 수입은 공개할 때 한꺼번에: 방영권·극장·OTT 구매·조회수, 해외 판매, 굿즈·캐릭터 라이선스 (애니는 굿즈가 크다)
// 종류: bud 제작비 4단계, prep 기획·콘티 · shoot 작화 · post 녹음·후반 작업(개월), cast/star 성우 출연료(기본 + 팬 1명당), dir 연출료 기본, key 작화감독 계약금, anim 원화 한 명 계약금,
//   script 오리지널 기획안 값, rights 원작 판권 기본값(독자 10만 명), w 평판 무게, hit 대표 등급에 세는 크기, goods 굿즈 무게
const A_KIND = {
  web: { n: '웹 애니', ch: 'web', bud: [1e8, 2.5e8, 5e8, 9e8], prep: 2, shoot: 4, post: 1, cast: 150e4, star: 40, dir: 600e4, key: 400e4, anim: 150e4, script: 400e4, rights: 1000e4, demand: 30, w: 0.8, hit: 0.25, goods: 0.08 },
  tv: { n: 'TV 애니', ch: 'tv', bud: [10e8, 25e8, 50e8, 90e8], prep: 3, shoot: 9, post: 2, cast: 1500e4, star: 300, dir: 8000e4, key: 4000e4, anim: 1500e4, script: 6000e4, rights: 4000e4, demand: 40, w: 1, hit: 0.6, goods: 0.25 },
  ott: { n: 'OTT 애니', ch: 'ott', bud: [15e8, 35e8, 70e8, 120e8], prep: 3, shoot: 10, post: 2, cast: 2000e4, star: 400, dir: 1e8, key: 5000e4, anim: 2000e4, script: 8000e4, rights: 6000e4, demand: 45, w: 0.9, hit: 0.6, goods: 0.05 },
  film: { n: '극장판 애니', ch: 'film', bud: [10e8, 30e8, 60e8, 120e8], prep: 4, shoot: 12, post: 3, cast: 2500e4, star: 800, dir: 1.2e8, key: 6000e4, anim: 2500e4, script: 8000e4, rights: 6000e4, demand: 45, w: 1, hit: 0.75, goods: 0.12 },
};
const A_BUD_N = ['저예산', '보통', '고퀄리티', '최고 퀄리티'];
// v348: 극장판 애니는 실사 영화처럼 제작비가 점수에 더 크게 — 관객은 점수 × 경쟁 × 마케팅 (홍보비)으로만 (market.js mktAniFilmAud — 업계 극장판 애니도 같은 표. 첫 어림)
const A_BUD_SC_F = [-5, 0, 3, 5];
const A_STAGE = { prep: '기획·콘티 중', shoot: '작화 중', post: '녹음·후반 작업 중', wait: '공개 기다리는 중', shelf: '창고' };
const CO_A_TEAM = { min: 3, max: 8 }; // 원화 애니메이터: 3명 이상, 3명을 넘기면 자본금이 계약금을 감당하는 만큼 8명까지
const CO_AAD = [0, 4000e4, 8000e4, 2e8]; // 광고 애니메이션 · 게임 영상 · 애니 하청 의뢰 금액 (크기별 — v496: 예전 2천 · 5천만 · 1.5억)
function aKindN(k) { return A_KIND[k].n; }
function coATier(t) { return coTier(t, 'anime'); }
function coAWhy(s, t, rid) {
  return coPdWhy(s, t, 'anime', rid);
}
// 원작 팬(웹툰·웹소설 독자)이 보태는 기대: 독자 10만 명 +0.8, 100만 명 +2.4 (최대 4). 다음 기·극장판은 절반
function coASrcHype(P) { return P.src && P.src.fans ? U.clamp((Math.log10(P.src.fans) - 4.5) * 1.6, 0, 4) * (P.seq ? 0.5 : 1) : 0; }
// 후속작을 만들 수 있는 IP: 시리즈(웹·TV)는 마지막 기가 55점 이상이면 다음 기, 가장 잘된 편이 65점 이상이면 극장판(세 편까지)
// OTT 오리지널은 판권이 OTT 것이라 안 되고, 한 IP는 여섯 편까지
function coAIps(t) {
  const by = {}, C = [];
  for (const w of t.adone || []) (by[w.ip] = by[w.ip] || []).push(w);
  for (const ip in by) {
    const L = by[ip].sort((a, b) => a.n - b.n), first = L[0], last = L[L.length - 1];
    if (first.kind === 'ott' || first.old || L.length >= 6) continue;
    const ser = L.filter(w => w.kind !== 'film'), films = L.filter(w => w.kind === 'film'), best = Math.max(...L.map(w => w.sc)), ls = ser[ser.length - 1];
    const seq = { ip, n: L.length + 1, prevSc: last.sc, prevDir: last.dir, prevLead: last.lead, base: first.base, genre: first.genre, src: first.src || null };
    if (ls && ls.sc >= 55) C.push({ kind: ls.kind, title: `${first.base} ${ser.length + 1}기`, seq, from: ls });
    if (best >= 65 && films.length < 3) C.push({ kind: 'film', title: first.kind === 'film' ? `${first.base} ${films.length + 1}` : `극장판 ${first.base}${films.length ? ` ${films.length + 1}` : ''}`, seq, from: last });
  }
  return C;
}

// v180: 영상 제작사와 같은 순서 (종류 → IP → 작품 → 감독 · 작화감독 · 원화 → 주연 → 조연 → 제작비 → 거는 곳)
E({
  id: 'co_aplan', cat: (s, d) => coCat(d, true), title: '무엇을 만들까?', tag: 'career', noRes: 'toast',
  cond: s => coOn(s) && !!coT(s).f.anime,
  text: s => { const t = coT(s); return `다음 애니를 기획한다. 무엇을 만들지 고른다. 장르는 작품을 고를 때 본다. 다음 기 · 극장판은 다음 단계에서 '후속작'으로 고른다.\n\n${coSizeN(t, 'anime')} · 자본금 ${fmtWon(coM(t, 'anime'))} · 고를 수 있는 제작비 ${A_BUD_N.slice(0, coATier(t) + 1).join('·')}`; },
  form: (s, d) => coPlanForm(s, 'anime', d && d.pt),
  submitT: () => '다음 ▶',
  submit: (s, d, v) => coPlanSubmit(s, d, 'anime', v),
  cancel: () => '', cancelT: () => '그만둔다',
});

// ───── 2. 원작 ─────
// 새 작품: 오리지널 기획안 2편(시나리오 작가) · 웹툰·웹소설 판권 3편(독자 수는 정확히, 이야기는 5단계) · 서랍 속 다 써 둔 내 원고
// 다음 기·극장판: 같은 이야기를 이어 쓸 구성안 3편
function coAScriptPrice(kind, q) { return Math.round(A_KIND[kind].script * (0.6 + q / 100) * U.fl(0.8, 1.2) / 1e5) * 1e5; }
function coARightsPrice(kind, fans, q) { return Math.round(A_KIND[kind].rights * Math.sqrt(fans / 1e5) * (0.6 + q / 100) * U.fl(0.85, 1.15) / 1e5) * 1e5; }
E({
  id: 'co_asrc', cat: (s, d) => coCat(d, true), title: (s, d) => d.P.seq ? '구성안 고르기' : '원작 고르기', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  // v178: 곡 고르기처럼 표로 (내 원고 · 내 웹툰 · 웹소설은 표 아래 버튼)
  tbl(s, d) { return Object.assign(chPplTbl(s, this.ch(s, d), [['t', '제목'], ['src', '종류'], ['gen', '장르'], ['q', '이야기'], ['w', '작가'], ['fans', '원작 독자'], ['price', '값']], '이 원작으로 한다'), { sort: ['q', -1] }); },
  init(s, d) {
    const P = d.P, k = coATier(coT(s)), tr = (s.trendTV || {}).anime || U.pick(ANIME_TRENDS);
    d.ms = [];
    for (let i = 0; i < (P.seq ? 3 : 2); i++) {
      const genre = P.seq ? P.seq.genre : i === 0 && U.chance(0.5) ? tr : U.pick(ANIME_TRENDS), w = pickIndustry(s, '시나리오 작가', y => !d.ms.some(m => m.w === y.id));
      const q = U.clamp(Math.round(lv(w, 'script') * 0.6 + U.int(5, 40) + k * 2), 10, 95);
      d.ms.push({ src: '', title: P.seq ? P.seq.title : animeTitle(genre), genre, q, w: w.id, price: coAScriptPrice(P.kind, q) });
    }
    if (!P.seq) for (let i = 0; i < 3; i++) {
      const wt = U.chance(0.6), genre = i === 0 && U.chance(0.4) ? tr : U.pick(ANIME_TRENDS), w = pickIndustry(s, wt ? '웹툰 작가' : '웹소설 작가', y => !d.ms.some(m => m.w === y.id), 0.3);
      const fans = Math.round(Math.pow(10, U.fl(4.3, 6.5)) / 1e3) * 1e3, q = U.clamp(Math.round(lv(w, 'script') * 0.5 + U.int(10, 40) + (Math.log10(fans) - 5) * 4), 10, 95);
      d.ms.push({ src: wt ? '웹툰' : '웹소설', title: animeTitle(genre), genre, q, w: w.id, fans, price: coARightsPrice(P.kind, fans, q) });
    }
  },
  text: (s, d) => `${d.P.seq ? `「${d.P.seq.title}」 이야기를 이어 쓸 구성안을 고른다.` : `새 ${aKindN(d.P.kind)}의 원작을 고른다. 오리지널 기획안을 사거나, 웹툰·웹소설 판권을 사거나, 다 써 둔 내 원고를 쓴다.`}${coRep(s, 'script', d.P, '원고는 내가 직접 읽어 봤다.')}`,
  ch: (s, d) => {
    const P = d.P, v = coVView(s, 'script', d.P), C = [];
    for (const m of d.ms) {
      const w = s.people[m.w], lic = !!m.src;
      C.push({ row: { src: [lic ? m.src : '오리지널', lic ? `${m.src} 원작` : P.seq ? '구성안' : '오리지널 기획안'], t: [m.title, `「${m.title}」`], gen: [m.genre, m.genre], q: coCellG(grade5(v, m.q, 'q', 'script'), 'q'), w: [w ? w.name : '-', w ? `${w.name} 작가` : '-'], fans: [m.fans || 0, m.fans ? fmtFans(m.fans) : '-'], price: [m.price, fmtWon(m.price)] }, t: `${lic ? m.src : P.seq ? '구성안' : '오리지널'} 「${m.title}」 ${m.genre} · 이야기 ${grade5(v, m.q, 'q', 'script')}`, tr: m.genre === (s.trendTV || {}).anime, h: `${w ? w.name : '-'} 작가${lic ? ` · 독자 ${fmtFans(m.fans)}` : ''} · ${lic ? '판권료' : '값'} ${fmtWon(m.price)}`, f: s => {
        Object.assign(P, { title: m.title, genre: m.genre, q: m.q, writer: m.w, price: m.price, lic, src: lic ? { kind: m.src, fans: m.fans } : P.seq ? P.seq.src : null });
        fireEvent(s, 'co_adir', { P }); return '';
      } });
    }
    if (!P.seq) for (const sc of myScripts(s).filter(x => x.st === 'done')) C.push({ t: `내 원고 「${sc.title}」 ${sc.genre} · 완성도 ${myScriptGrade(s, sc.q)}`, h: '내가 쓴 원고', f: s => { Object.assign(P, { title: sc.title, genre: sc.genre, q: sc.q, writer: 'me', scId: sc.id, price: 0, src: null }); fireEvent(s, 'co_adir', { P }); return ''; } });
    // 내가 완결한 웹툰·웹소설 (js/webnovel.js): 판권료가 들지 않고, 원작 독자가 기대를 보탠다
    if (!P.seq) for (const w of wbMyWorks(s).filter(x => !x.anime)) C.push({ t: `내 ${w.sn} 「${w.title}」 ${w.g}`, tr: w.g === (s.trendTV || {}).anime, h: `독자 ${fmtFans(w.peak)}`, f: s => { Object.assign(P, { title: w.title, genre: w.g, q: w.q, writer: null, wbId: w.id, price: 0, lic: true, src: { kind: w.sn, fans: w.peak } }); fireEvent(s, 'co_adir', { P }); return ''; } });
    return C.concat([{ t: '그만둔다', no: 1, f: () => '애니 기획을 접었다.' }]);
  },
});

// ───── 3. 애니메이션 감독 ─────
function coADirFee(kind, x) { const A = A_KIND[kind]; return Math.round((A.dir * (0.5 + lv(x, 'direct') / 80) + (x.fame || 0) * A.star * 0.3) * coFeeF(x.id) / 1e5) * 1e5; }
E({
  id: 'co_adir', cat: (s, d) => coCat(d, true), title: '애니메이션 감독 섭외', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) {
    coSnapIn(d);
    if (d.c) return;
    const P = d.P, t = coT(s), L = coStaffPool(s, t, `adir:${P.kind}`, '애니메이션 감독', P, 'direct', x => lv(x, 'direct') * 0.75 + lv(x, 'art') * 0.25), back = P.seq && P.seq.prevDir !== 'me' && s.people[P.seq.prevDir];
    if (back && back.alive !== false && !L.includes(back)) L.unshift(back);
    d.c = L.map(x => ({ id: x.id, fee: Math.round(coADirFee(P.kind, x) * (back === x ? 1.3 : 1) / 1e5) * 1e5, p: coVHireP(s, t, P, x, 'direct'), back: back === x }));
  },
  text: (s, d) => `「${d.P.title}」 감독을 섭외한다.${coRep(s, 'direct', d.P)} 감독은 연출과 그림을 같이 본다.\n${coPersTxt(s, coPF(d.P))}${d.no ? `\n\n${d.no}` : ''}`,
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), PPL_COLS.concat([['direct', '연출'], ['art', '그림']], CO_PJ_COLS.direct.slice(1)), '섭외 제안을 한다'); },
  ch: (s, d) => {
    const P = d.P, v = coVView(s, 'direct', d.P), va = coVView(s, 'art', d.P), p = me(s), C = d.c.filter(c => s.people[c.id]).map(c => {
      const x = s.people[c.id], no = coNoIs(P, x.id);
      return { pid: x.id, ok: () => !no, row: Object.assign(coPjRow(s, x, v, ['direct'], c, '연출료', no ? '거절했다' : c.back ? '저번 감독' : ''), { art: pplCells(s, x, va, ['art']).art }), t: `${x.name} 감독 — 연출 ${coLvSee(v, x, 'direct')} · 그림 ${coLvSee(va, x, 'art')} · 팬 ${fmtFans(x.fame || 0)}${c.back ? ' · 저번 감독' : ''}`, h: `연출료 ${fmtWon(c.fee)} · 섭외 가능성 ${fmtPct(c.p)} · ${relWord(x)}`, f: s => {
        const ok = coRoll(s, x.id, 'hire') < c.p; coPersUse(s, coPF(P), ok ? 1 : 0, ok ? 0 : 1);
        if (ok) { Object.assign(P, { dir: x.id, dirFee: c.fee }); coNext(s, d, 'co_adir', 'co_akey', { P }); return `${josa(x.name, '이가')} 「${P.title}」 감독을 맡기로 했다.`; }
        coNoAdd(P, x.id); fireEvent(s, 'co_adir', { P, c: d.c, no: `${josa(x.name, '이가')} 거절했다. 다른 감독을 찾아본다.` });
        return `${josa(x.name, '이가')} 「${P.title}」 감독 제안을 거절했다.`;
      } };
    });
    if (has(p, 'direct')) C.push({ t: `내가 감독한다 — 연출 ${lvi(p, 'direct')}${has(p, 'art') ? ` · 그림 ${lvi(p, 'art')}` : ''}`, h: '작화하는 동안 스트레스가 쌓인다', f: s => { Object.assign(P, { dir: 'me', dirFee: 0 }); coNext(s, d, 'co_adir', 'co_akey', { P }); return `${josa(`「${P.title}」`, '은는')} 내가 직접 감독하기로 했다.`; } });
    return C.concat(coBackCh(d), [{ t: '그만둔다', no: 1, f: () => '애니 기획을 접었다.' }]);
  },
});

// ───── 4. 작화팀: 작화감독 → 원화 애니메이터 ─────
// v182: 작화감독 후보 3명 · 젊은 작화감독 · 원화 애니메이터도 6개월 동안 같다 (coMkt)
function coAKeyFee(kind, x) { return Math.round(A_KIND[kind].key * (0.5 + lv(x, 'art') / 80) * coFeeF(x.id) / 1e5) * 1e5; }
function coAAnimFee(kind, x) { return Math.round(A_KIND[kind].anim * (0.5 + lv(x, 'art') / 100) * coFeeF(x.id) / 1e5) * 1e5; }
//   no: 화면에 함께 나온 작화감독 후보 (반년 시장이 바뀌어 akey가 비었을 때도 겹치지 않게 — 켄고 검수)
function coAYoungKey(s, t, P, no) {
  //   v318: 작화 30~52 · 26~33세인 일 없는 세계 사람 (npc.js msFree — 없으면 22~40세, 그래도 없으면 작화감독 후보가 아닌 40세 아래 애니메이터 가운데 작화 52 아래 · 없으면 가장 못하는 사람 — msLow). 세계에 없으면 예전처럼
  const id = coMkt(s, t, `ykey:${P.kind}${coPtK(t, P)}`, () => { const r = typeof msFree === 'function' ? msFree(s, 'art', 30, 52, null, 26, 33) || msFree(s, 'art', 30, 52, null, 22, 40) || msLow(s, 'a', 52, 40, (t.mkt.L[`akey:${P.kind}${coPtK(t, P)}`] || []).concat(no || [])) : null; if (r) return (s.people[r.id] ? msSync(s, s.people[r.id]) : msMake(s, 'a', r, 0.3)).id; const x = makeIndustry(s, '애니메이터', { age: U.int(26, 33), fame: U.int(10, 200) }), l = Math.min(lv(x, 'art'), U.int(30, 52)); x.sk.art.lv = x.sk.art.best = l; return x.id; });
  const x = s.people[id]; return x && x.alive !== false ? x : null;
}
E({
  id: 'co_akey', cat: (s, d) => coCat(d, true), title: '작화감독 섭외', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) {
    coSnapIn(d);
    if (d.c) return;
    const P = d.P, t = coT(s);
    d.c = coStaffPool(s, t, `akey:${P.kind}`, '애니메이터', P, 'art', x => lv(x, 'art')).map(x => ({ id: x.id, fee: coAKeyFee(P.kind, x), p: coVHireP(s, t, P, x, 'art') }));
  },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), PPL_COLS.concat(CO_PJ_COLS.art), '섭외 제안을 한다'); },
  text: (s, d) => `「${d.P.title}」 작화를 이끌 작화감독을 섭외한다.${coRep(s, 'art', d.P)}\n${coPersTxt(s, coPF(d.P))}${d.no ? `\n\n${d.no}` : ''}`,
  ch: (s, d) => {
    const P = d.P, t = coT(s), v = coVView(s, 'art', d.P), nf = Math.round(A_KIND[P.kind].key * 0.4 / 1e5) * 1e5, yk = coAYoungKey(s, t, P, d.c.map(c => c.id));
    return d.c.filter(c => s.people[c.id]).map(c => {
      const x = s.people[c.id], no = coNoIs(P, x.id);
      return { pid: x.id, ok: () => !no, row: coPjRow(s, x, v, ['art'], c, '계약금', no ? '거절했다' : ''), t: `${x.name} — 그림 ${coLvSee(v, x, 'art')} · 팬 ${fmtFans(x.fame || 0)}`, h: `계약금 ${fmtWon(c.fee)} · 섭외 가능성 ${fmtPct(c.p)} · ${relWord(x)}`, f: s => {
        const ok = coRoll(s, x.id, 'hire') < c.p; coPersUse(s, coPF(P), ok ? 1 : 0, ok ? 0 : 1);
        if (ok) { Object.assign(P, { key: x.id, keyFee: c.fee }); coNext(s, d, 'co_akey', 'co_ateam', { P }); return `${josa(x.name, '이가')} 「${P.title}」 작화감독을 맡기로 했다.`; }
        coNoAdd(P, x.id); fireEvent(s, 'co_akey', { P, c: d.c, no: `${josa(x.name, '이가')} 거절했다. 다른 작화감독을 찾아본다.` });
        return `${josa(x.name, '이가')} 「${P.title}」 작화감독 제안을 거절했다.`;
      } };
    }).concat(yk ? [{ t: '젊은 작화감독을 쓴다', h: `${yk.name} · 계약금 ${fmtWon(nf)} · 꼭 해 준다`, f: s => {
      Object.assign(P, { key: yk.id, keyFee: nf }); coNext(s, d, 'co_akey', 'co_ateam', { P });
      return `${josa(yk.name, '이가')} 「${P.title}」 작화감독을 맡기로 했다.`;
    } }] : [], coBackCh(d), [{ t: '그만둔다', no: 1, f: () => '애니 기획을 접었다.' }]);
  },
});
E({
  id: 'co_ateam', cat: (s, d) => coCat(d, true), title: '원화 애니메이터 모으기', tag: 'career', noRes: 'toast',
  cond: s => coOn(s),
  init(s, d) {
    coSnapIn(d);
    if (d.c) return;
    const P = d.P, t = coT(s), pk = coPtK(t, P), key = coMkt(s, t, `akey:${P.kind}${pk}`, () => []), yk = coMkt(s, t, `ykey:${P.kind}${pk}`, () => null);
    const ids = coMkt(s, t, `team:${P.kind}${pk}`, () => { const L = [], fr = y => !L.includes(y) && !key.includes(y.id) && y.id !== yk; while (L.length < 7) L.push(pickIndustry(s, '애니메이터', fr, 0.4)); for (let i = 7, m = coPdN(s, P); i < 7 * m; i++) { const y = pickReal(s, '애니메이터', fr, 0.4); if (!y) break; L.push(y); } return coPdCut(s, P, 'art', L, 7, x => lv(x, 'art')).map(x => x.id); });
    d.c = ids.map(id => s.people[id]).filter(x => x && x.alive !== false && x.id !== P.key).map(x => ({ id: x.id, fee: coAAnimFee(P.kind, x) }));
  },
  text: (s, d) => { const t = coT(s); return `「${d.P.title}」 원화를 그릴 애니메이터를 ${CO_A_TEAM.min}명 이상 체크하자 (${CO_A_TEAM.max}명까지).${coRep(s, 'art', d.P)} ${CO_A_TEAM.min}명을 넘기면 자본금이 계약금을 감당해야 한다.\n\n지금까지 낼 돈 ${fmtWon(coVUpfront(d.P))} · 자본금 ${fmtWon(coM(t, 'anime'))}`; },
  form: (s, d) => { const v = coVView(s, 'art', d.P); return d.c.filter(c => s.people[c.id]).map(c => { const x = s.people[c.id]; return { k: x.id, type: 'check', label: `${x.name} — 그림 ${coLvSee(v, x, 'art')}`, sub: `계약금 ${fmtWon(c.fee)} · ${relWord(x)}` }; }); },
  // v178: 오디션처럼 표로 (체크 · 정렬 · 고른 인원수)
  tbl: (s, d) => { const v = coVView(s, 'art', d.P); return { cols: PPL_COLS.concat([['art', '그림'], ['fame', '팬'], ['fee', '계약금'], ['rel', '관계']]), rows: d.c.filter(c => s.people[c.id]).map(c => { const x = s.people[c.id]; return { k: x.id, cells: Object.assign(pplCells(s, x, v, ['art']), { fee: [c.fee, fmtWon(c.fee)] }) }; }), sort: ['art', -1], cnt: { n: '고른 애니메이터', min: CO_A_TEAM.min, max: CO_A_TEAM.max } }; },
  fbtn: (s, d) => coBackFb(d),
  cancel: () => '애니 기획을 접었다.', cancelT: () => '그만둔다',
  submit(s, d, v) {
    const t = coT(s), P = d.P, pick = d.c.filter(c => v[c.id] && v[c.id] !== 'false' && s.people[c.id]), fee = pick.reduce((a, c) => a + c.fee, 0);
    if (pick.length < CO_A_TEAM.min) return { err: `원화 애니메이터를 ${CO_A_TEAM.min}명 이상 체크해 주세요` };
    if (pick.length > CO_A_TEAM.max) return { err: `${CO_A_TEAM.max}명까지 뽑을 수 있어요` };
    if (pick.length > CO_A_TEAM.min && coM(t, 'anime') < coVUpfront(P) + fee) return { err: `자본금이 모자라요 (계약금 ${fmtWon(fee)} · 자본금 ${fmtWon(coM(t, 'anime'))})` };
    Object.assign(P, { team: pick.map(c => c.id), teamFee: fee });
    coNext(s, d, 'co_ateam', 'co_vcast', { P });
    return { log: `「${P.title}」 원화 애니메이터 ${pick.length}명을 모았다. (계약금 ${fmtWon(fee)})` };
  },
});

// ───── 거는 곳이 받아 줄 가능성 (co_vdist가 쓴다) ─────
function coAEst(s, P) {
  const dir = P.dir === 'me' ? me(s) : s.people[P.dir], key = s.people[P.key], lead = s.people[P.lead];
  return P.q * 0.26 + (dir ? lv(dir, 'direct') * 0.75 + lv(dir, 'art') * 0.25 : 40) * 0.24 + (key ? lv(key, 'art') : 35) * 0.16 + 35 * 0.08 + (lead ? lv(lead, 'acting') : 35) * 0.05 + coASrcHype(P) + (P.kind === 'film' ? A_BUD_SC_F : V_BUD_SC)[P.lvl] + 7 + pvPjQ(s, P);
}
// 작품 시작: 원작료(각본료)·연출료·작화팀 계약금·성우 출연료를 내고, 감독·작화감독·작가·주연 성우를 만난다
function coAStart(s, t, P) {
  const A = A_KIND[P.kind], up = coVUpfront(P);
  coAuto(t).want.anime = false;
  coOut(t, P.price || 0, P.lic ? '원작 판권' : '각본료', 'anime'); coOut(t, P.dirFee || 0, '연출료', 'anime'); coOut(t, (P.keyFee || 0) + (P.teamFee || 0), '작화팀 계약금', 'anime'); coOut(t, coVCastFees(P), '성우 출연료', 'anime');
  if (P.scId) { const sc = myScripts(s).find(x => x.id === P.scId); if (sc) sc.st = 'mine'; }
  if (P.wbId) wbMark(s, P.wbId, 'anime');
  const where = `${A.n} 「${P.title}」`;
  for (const id of [P.writer, P.dir, P.key, ...coVCast(P).filter(c => c.role === 'lead').map(c => c.id)]) { const x = id && id !== 'me' && s.people[id]; if (x) meetAt(s, x, where, 'agency'); }
  coMarkDeb(s, P);
  const shoot = coPShoot(P, P.lvl, s), pq = pvPjGo(s, P); P.pq = pq; // v397
  const pay = coRsPay(s, P), pj = Object.assign({}, P, { id: 'a' + U.uid(), stage: 'prep', left: A.prep, shootN: shoot, paidB: 0, pay, perM: Math.ceil(pay / (A.prep + shoot) / 1e4) * 1e4, up, t0: s.t });
  (t.aw = t.aw || []).push(pj);
  if (typeof coTdWork === 'function') coTdWork(s, t, 'anime', P); // v358
  return `「${P.title}」 제작을 시작했다! ${coStartWith(P)} 원작·연출·작화팀·성우에 ${fmtWon(up)}을 냈고, 제작비 ${fmtWon(pay)}은 ${A.prep + shoot}개월 동안 나눠 낸다.`;
}
function coADrop(s, t, pj) { t.aw = t.aw.filter(x => x !== pj); coVRepF(t, 'anime', -2); return `「${pj.title}」 제작을 중단했다. 들인 돈은 돌려받지 못한다.`; }

// ───── 한 달 ─────
function coAniMonth(s, t, sales) {
  const p = me(s);
  for (const pj of t.aw.slice()) {
    if (pj.t0 === s.t) continue;
    if (pj.stage === 'shelf') { coShelfMonth(s, t, pj, 'anime'); continue; }
    if (pj.stage === 'prep' || pj.stage === 'shoot') { const m = Math.min(pj.perM, coPjC(pj) - pj.paidB); if (m > 0) { coOut(t, m, '제작비', 'anime'); pj.paidB += m; } }
    if (pj.stage === 'shoot' && pj.dir === 'me') { practice(s, p, 'direct', 1); if (has(p, 'art')) practice(s, p, 'art', 0.6); addStress(s, 1.5); }
    --pj.left;
    //   v348: 극장판 애니도 개봉 두 달쯤 전에 홍보비를 고른다 (co_vpromo — 실사 영화와 같게). 애니 회사를 CEO가 맡고 있으면 CEO가
    if (coPjFilm(pj) && coPjLeft(pj, A_KIND[pj.kind]) === MKF.at && pj.prW == null) { if (coCeo(t, 'anime')) coVPromoCeo(s, t, pj); else queueEv(s, 'co_vpromo', 0, { id: pj.id }, true); }
    if (pj.left > 0) continue;
    if (pj.stage === 'prep') { pj.stage = 'shoot'; pj.left = pj.shootN; addLog(s, `🎨 「${pj.title}」 작화에 들어갔다. ${pj.left}개월 동안 그린다.`, 'career'); }
    else if (pj.stage === 'shoot') { pj.stage = 'post'; pj.left = A_KIND[pj.kind].post; addLog(s, `🎨 「${pj.title}」 작화를 마쳤다. 녹음과 후반 작업에 들어간다.`, 'career'); }
    else if (pj.stage === 'post' && pj.waitN) coWaitIn(s, pj, '🎨');
    else if (pj.stage === 'post' && !pj.dist) coShelfIn(s, t, pj, 'anime');
    else { if (coPjFilm(pj) && pj.prW == null) { if (coCeo(t, 'anime')) coVPromoCeo(s, t, pj); else coVPromoAuto(t, pj); } t.aw = t.aw.filter(x => x !== pj); queueEv(s, 'co_ares', 0, { pj }, true); }
  }
  // 광고 애니메이션·게임 영상 제작 의뢰 (대표가 영업을 하면 더 자주)
  const k = coATier(t);
  if (!s.inbox.some(m => m.kind === 'co_aad') && U.chance(coAdP(s, t, 'anime', sales))) {
    const g = U.chance(0.4), b = U.pick(BRANDS), fee = Math.round(CO_AAD[k] * U.fl(0.7, 1.3) / 1e6) * 1e6;
    const o = U.chance(CO_ADP.sub) ? coAdSub(s) : null; if (o) sendMsg(s, 'co_aad', { from: o.cn, title: '애니메이션 하청 의뢰', months: 2, d: { what: `「${o.n}」 한 화`, fee, sub: 1 } }); else
    sendMsg(s, 'co_aad', { from: g ? '게임 회사' : b.n, title: g ? '게임 애니메이션 의뢰' : '광고 애니메이션 의뢰', months: 2, d: { what: g ? '게임 오프닝 애니메이션' : `${b.cat} 광고 애니메이션`, fee } });
  }
}
INBOX.co_aad = {
  ic: '🎨',
  to: s => coAdTo(s, 'anime', '애니메이션 제작사'),
  text: (s, m) => coAdText(s, m, 'anime', '만드는'),
  ch: (s, m) => [
    { t: '맡는다', ok: s => coOn(s) && !!coT(s).f.anime, h: coOn(s) && coT(s).f.anime ? '' : '애니메이션 제작사를 운영하고 있어야 한다', f: s => { const t = coT(s), cost = Math.round(m.d.fee * U.fl(0.55, 0.75) / 1e5) * 1e5; const nm = m.d.sub ? '애니메이션 하청 제작' : '광고·게임 애니메이션 제작'; coIn(t, m.d.fee, nm, 'anime'); coOut(t, cost, nm + '비', 'anime'); coVRepF(t, 'anime', 0.3); return `「${t.name}」에서 ${m.from} ${josa(m.d.what, '을를')} 만들었다. 남은 돈 ${fmtWon(m.d.fee - cost)}.`; } },
    { t: '거절한다', no: 1, f: () => `${m.from}의 제작 의뢰를 거절했다.` },
  ],
};

// ───── 공개 ─────
// 점수: 감독(연출·그림) · 작화감독 · 원화팀(평균 그림, 4명째부터 한 명마다 +0.6, 최대 3) · 이야기 · 성우 · 제작비 · 회사 크기 · 홍보 · 유행 장르 · 원작 팬 · 후속작 기대
function coAScore(s, t, pj, est) {
  const p = me(s), dir = pj.dir === 'me' ? p : s.people[pj.dir], key = s.people[pj.key], team = (pj.team || []).map(id => s.people[id]).filter(Boolean), { leads, la, sa, star, ens } = coCastSc(s, pj);
  const dl = dir ? lv(dir, 'direct') * 0.75 + lv(dir, 'art') * 0.25 + (pj.dir === 'me' ? (p.tal.aesth - 50) * 0.1 : 0) : 40;
  const ka = key ? lv(key, 'art') : 35, ta = team.length ? team.reduce((a, x) => a + lv(x, 'art'), 0) / team.length : 30, tb = Math.min(3, Math.max(0, team.length - CO_A_TEAM.min) * 0.6);
  let hype = coASrcHype(pj);
  if (pj.seq) hype += U.clamp((pj.seq.prevSc - 60) / 4, -4, 5) - 3 * Math.max(0, pj.seq.n - 2) + (pj.dir === pj.seq.prevDir ? 1.5 : 0) + (leads.some(c => c.x.id === pj.seq.prevLead) ? 1.5 : 0);
  //   v348: 극장판 애니는 배급사 홍보 · 마케터가 점수가 아니라 마케팅 (관객)으로 간다 (coARev — market.js mktAniFilmAud). 제작비는 점수에 더 크게 (A_BUD_SC_F) — 실사 영화와 같게
  //   v349: est — 운을 뺀 기대 점수 (coDoneEst — 실사와 같게). 창고에서 OTT로 바로 내보낸 극장판은 홍보 · 마케터가 점수로
  const fm = pj.kind === 'film', th = fm && (!pj.dist || coPjFilm(pj)), pm = !est && !th;
  return U.clamp(dl * 0.24 + ka * 0.16 + ta * 0.08 + tb + pj.q * 0.26 + la * 0.05 + sa * 0.03 + star * 0.6 + ens + (fm ? A_BUD_SC_F : V_BUD_SC)[pj.lvl] + coATier(t) + (pm ? DIST_T[DIST[pj.dist].tier].promo : 0) + (pj.genre === (s.trendTV || {}).anime ? 4 : 0) + hype - 2 + (pj.pq || 0) + (pm ? 5 * coMkc(s, 'anime', pj.id || 'new') : 0) + (est ? 0 : U.normal(0, pj.odd ? PV.pd.sd : 7)), 0, 100); // v397
}
// 수입 (회사로 들어오는 돈). 점수 62가 대략 본전, 12점 오를 때마다 해외·극장·굿즈 쪽 수입이 두 배 (세 배까지, 극장 관객은 500만까지). 굿즈는 원작 팬이 많을수록 더 팔린다 (최대 1.3배)
function coARev(s, t, pj, sc) {
  const B = pj.bud, A = A_KIND[pj.kind], D = DIST[pj.dist], T = DIST_T[D.tier], r = Math.min(4, Math.pow(2, (sc - 62) / 12)), L = [];
  const seqF = pj.seq ? 1 + U.clamp((pj.seq.prevSc - 60) / 40, 0, 0.5) * (pj.seq.n === 2 ? 1 : 0.6) : 1;
  const srcF = pj.src && pj.src.fans ? 1 + U.clamp(Math.log10(pj.src.fans) - 5, 0, 1) * 0.3 : 1;
  let res, mv = null;
  if (pj.kind !== 'ott' && coPjSk(pj) === 'ott') {
    //   v349: 창고에서 OTT로 바로 내보낸 애니 — OTT가 사 간다 (OTT 애니와 같은 식 × MKSL.df — 업계 OTT 직행과 같게)
    const df = pj.dump ? MKSL.df : 1;
    mv = typeof mktVMy === 'function' ? mktVMy(s, 'ott', sc) : null;
    res = mv ? mv.res : filmRes('ott', sc);
    L.push([`OTT 구매 (제작비·계약금 + 이윤 ${Math.round((T.margin - 1) * 100)}%${pj.dump ? ` · 창고 작품이라 ${Math.round(df * 100)}%` : ''})`, (B + pj.up) * T.margin * df]);
    if (sc >= 75) L.push(['흥행 보너스', B * 0.1 * (sc - 75) / 5 * df]);
  } else if (pj.kind === 'film') {
    //   v348: 극장판 애니 관객 = 점수 × 마케팅 (홍보비 pj.prW · 배급 힘 · 마케터 — market.js mktAniFilmAud) × 같은 때 개봉작과의 경쟁 (mktVMy — 실사 영화와 같은 극장). 업계 극장판 애니와 같은 식
    //   잘된 전작이 있는 속편은 전작 관객이 찾아온다 (seqF — 예전과 같게)
    const aud0 = Math.min(MKF.aniCap, Math.round(mktAniFilmAud(sc, pj.prW || 0, T.pow, coMkc(s, 'anime', pj.id || 'new')) * seqF / 100) * 100);
    mv = typeof mktVMy === 'function' ? mktVMy(s, 'film', sc, aud0, MKF.aniCap) : null;
    const aud = mv ? mv.r : aud0;
    res = `관객 ${fmtFans(aud)}`;
    L.push([`극장 수익 (배급 수수료 ${Math.round(T.fee * 100)}% 뗌)`, aud * FM_TICKET * (1 - T.fee)], ['VOD·해외 판매', B * 0.2 * Math.min(r, 3)]);
  } else if (pj.kind === 'tv') {
    res = `최고 시청률 ${U.clamp((sc - 35) / 6, 0.3, 9).toFixed(1)}%`;
    L.push(['방영권', B * 0.35 * T.pow], [`해외·OTT 판매 (수수료 ${Math.round(T.fee * 100)}% 뗌)`, B * 0.45 * Math.min(r, 3) * seqF * (1 - T.fee)]);
  } else if (pj.kind === 'ott') {
    mv = typeof mktVMy === 'function' ? mktVMy(s, 'ott', sc) : null;
    res = mv ? mv.res : filmRes('ott', sc);
    L.push([`OTT 구매 (제작비·계약금 + 이윤 ${Math.round((T.margin - 1) * 100)}%)`, (B + pj.up) * T.margin]);
    if (sc >= 75) L.push(['흥행 보너스', B * 0.1 * (sc - 75) / 5]);
  } else {
    const views = Math.round(Math.pow(10, 4 + sc / 22) * T.pow * V_WEB_VIEW[pj.lvl] * seqF);
    res = `누적 조회수 ${fmtFans(views).replace('명', '회')}`;
    L.push(['플랫폼 구매', B * 0.7], [`조회수 광고 수익 (수수료 ${Math.round(T.fee * 100)}% 뗌)`, views * 30 * (1 - T.fee)]);
  }
  L.push(['굿즈·캐릭터 라이선스', B * A.goods * Math.min(r, 3) * srcF * coRsM(s, 'anime', 'gd')]); // v477
  for (const x of L) x[1] = Math.round(x[1] / 1e5) * 1e5;
  return { L, res, mv, total: L.reduce((a, x) => a + x[1], 0) };
}
E({
  id: 'co_ares', cat: '애니 성적', title: '우리 회사 애니 공개', tag: 'career', ledA: (s, d) => `${aKindN(d.pj.kind)} 「${d.pj.title}」 공개`,
  plio: (s, d) => d.pl !== undefined ? d.pl : (d.pl = typeof plioSpec === 'function' ? plioSpec({ k: 'animk', t: `「${d.pj.title}」 본편 클립`, ch: coT(s).name, me: d.pj.dir === 'me' ? `${me(s).name} 감독` : '', sc: d.sc, rv: plioRv(d.review) }) : null),
  cond: s => coOn(s),
  init(s, d) {
    const t = coT(s), pj = d.pj, A = A_KIND[pj.kind], p = me(s);
    const sc = d.sc = U.clamp(coAScore(s, t, pj) - coStale(pj.sm), 0, 100), R = coARev(s, t, pj, sc);
    //   v335: 내 회사 애니도 판에 올린다 (OTT 순위의 줄에 선다 — market.js mktVReg)
    if (R.mv) d.cmp = R.mv.line;
    //   v348: 애니의 종류 (극장판은 영화와 경쟁 — market.js mktVRk) · 거는 곳 (자리를 센다)
    if (pj.kind !== 'web' && typeof mktVReg === 'function') mktVReg(s, 'anime', sc, R.mv, { title: pj.title, genre: pj.genre, me: 'co', k: 'anime', ak: pj.kind, di: pj.dist, cn: coFName(t, 'anime'), ot: pj.kind !== 'ott' && coPjSk(pj) === 'ott' ? 1 : 0, dump: pj.dump, sm: pj.sm });
    //   v333: 흥행작에 나온 무명 성우는 정식 성우로 데뷔한다 (market.js mktBreakout)
    if (typeof mktBreakout === 'function') { try { mktBreakout(s, 'voice', sc, coVCast(pj).map(c => [c.id, c.role === 'lead' ? 1 : 0]), pj.title, aKindN(pj.kind), true); } catch (e) { console.warn('무명의 데뷔를 건너뛴다', e); } }
    d.res = R.res; d.L = R.L; d.rev = R.total; d.cost = coPjC(pj) + pj.up + (pj.ent || 0) + (pj.prW || 0); d.profit = d.rev - d.cost;
    for (const [n, v] of R.L) coIn(t, v, n, 'anime');
    if (pj.dir === 'me') d.review = dirReview(dirPerf(p, A.demand));
    // 평판: 점수가 52보다 높으면 오르고 낮으면 떨어진다 (작품이 클수록 크게)
    d.rd = U.clamp((sc - 52) / 3, -5, 8) * A.w;
    t.f.anime.rep = U.clamp(t.f.anime.rep + d.rd, 0, 100);
    // 대표 등급에 세는 흥행 크기 (소형은 절반, 중형은 3/4): 대형 제작사의 극장판이 점수 88이면 75만, 94면 150만 (드라마·영화보다 작게 센다)
    t.peakF = Math.max(t.peakF || 0, Math.round(Math.pow(10, 1.6 + sc / 20) * A.hit * [0, 0.5, 0.75, 1][coATier(t)]));
    if (pj.kind !== 'web' && sc > ((t.ayBest || {}).sc || 0)) t.ayBest = { sc, title: pj.title };
    const ip = pj.seq ? pj.seq.ip : pj.id, n = pj.seq ? pj.seq.n : 1;
    t.adone.push({ id: pj.id, ip, n, title: pj.title, base: pj.seq ? pj.seq.base : pj.title, kind: pj.kind, genre: pj.genre, src: pj.src || null, sc: Math.round(sc), dir: pj.dir, lead: pj.lead, y: calY(s), res: d.res, profit: d.profit, ...(pj.pt ? { pt: pj.pt } : {}) });
    coAuto(t).want.anime = true;
    for (const id of [pj.dir, pj.key, ...coVCast(pj).filter(c => c.role === 'lead').map(c => c.id)]) { const x = id && id !== 'me' && s.people[id]; if (x) bond(s, x, sc >= 60 ? U.int(2, 6) : U.int(-4, 1)); }
    addWork(s, { type: `${A.n} 제작`, title: pj.title, by: pj.dir === 'me' ? '제작·감독' : '제작', sc, note: `${t.name} · ${d.res}`, pay: 0 });
    if (pj.writer === 'me') d.wup = writerCredit(s, { title: pj.title, tk: { web: 'web', tv: 'drama', ott: 'ott', film: 'film' }[pj.kind], typeN: A.n, note: d.res }, sc);
    if (!t.afirst) { t.afirst = true; milestone(s, `${age(s)}세에 「${t.name}」의 첫 애니 ${josa(`「${pj.title}」`, '을를')} 공개했다.`); }
    if (pj.kind === 'film' && sc >= 80 && !t.ahit) { t.ahit = true; milestone(s, `${age(s)}세에 우리 회사 극장판 애니 ${josa(`「${pj.title}」`, '이가')} ${d.res}을 모았다.`); }
  },
  text: (s, d) => { const pj = d.pj, D = DIST[pj.dist]; return `${aKindN(pj.kind)} ${josa(`「${pj.title}」`, '이가')} ${D.ch === 'film' ? `${D.n.replace(/ ?배급$/, '')} 배급으로 개봉했다` : (D.ch === 'tv' || D.ch === 'ani_tv') ? `${D.n}에서 방영됐다` : `${D.n}에서 공개됐다`}.\n\n${d.res}${d.review ? ` · ${d.review}` : ''}${d.cmp ? `\n${d.cmp}.` : ''}\n\n${d.L.map(([n, v]) => `· ${n} ${fmtWon(v)}`).join('\n')}\n들어온 돈 ${fmtWon(d.rev)} · 쓴 돈 ${fmtWon(d.cost)} (제작비 ${fmtWon(coPjC(pj))} + 원작·연출·작화팀·성우 ${fmtWon(pj.up)})\n${d.profit >= 0 ? `남은 돈 ${fmtWon(d.profit)}` : `손해 ${fmtWon(-d.profit)}`}` + wupText(s, d); },
  // v174: 결과 창을 인터넷 기사로 (studio.js coWorkNews)
  html: (s, d) => d.sc != null && d.L && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, coWorkNews(s, d, 'anime')) : '',
  news: (s, d) => coWorkNews(s, d, 'anime'),
  // v192: CEO가 맡은 회사면 창 대신 CEO 보고서에 한 줄로 (company.js ceoRepAdd)
  ceoRep: (s, d) => coWorkRep(s, d, 'anime'),
  ch: (s, d) => [{ t: '확인', f: () => `「${d.pj.title}」 공개. ${d.res} · ${d.profit >= 0 ? `남은 돈 ${fmtWon(d.profit)}` : `손해 ${fmtWon(-d.profit)}`}.` }],
});
// 연말: 올해 공개한 애니(웹 애니 빼고) 중 가장 잘된 작품이 애니메이션 대상을 받으면 회사 평판이 오른다
function coAniYear(s, t) {
  const b = t.ayBest; t.ayBest = null;
  if (!b) return;
  if (b.sc >= 80) { t.awN++; t.f.anime.rep = Math.min(100, t.f.anime.rep + 3); award(s, `애니메이션 대상 「${b.title}」 (제작)`); addLog(s, `🏆 연말 애니메이션 시상식에서 우리 회사 ${josa(`「${b.title}」`, '이가')} 대상을 받았다.`, 'good'); }
  else if (b.sc >= 72) addLog(s, `연말 애니메이션 시상식에서 우리 회사 ${josa(`「${b.title}」`, '이가')} 대상 후보에 올랐다.`, 'career');
}

// ───── 회사 창: 🎨 애니 탭 ─────
function coTabAw(s, t) {
  // v178: 오디션 줄처럼 이 줄에서 바로 자동을 켜고 끈다
  const w = coAWhy(s, t), A = [{ t: '새 애니 기획', h: `함께 만드는 애니 ${coBusy(t.aw)}/${coPdMap(s, t, 'anime').cap}편 · 자본금 ${fmtWon(coM(t, 'anime'))}${coAuto(t).on.anime ? ' · 자동: 애니가 끝날 때마다 기획 회의를 연다' : ''}`, why: w, opts: [{ btn: '기획', on: true, ok: !w, run: s => { fireEvent(s, 'co_aplan', {}); return ''; } }, coAutoSw(t, 'anime')] }];
  { const r = pvCoRow(s, t, 'anime'); if (r) A.push(r); } // v397: 제작 방침
  let h = `<div class="sec-h">할 수 있는 일</div>` + A.map(actRow).join('');
  h += `<div class="sec-h">만드는 중 ${t.aw.length}편</div>`;
  if (!t.aw.length) h += `<div class="muted">지금 만드는 애니가 없다.</div>`;
  for (const pj of t.aw) {
    const nm = id => id === 'me' ? '나' : (s.people[id] || {}).name || '-';
    if (pj.stage === 'shelf') { h += coShelfRow(s, pj, `${aKindN(pj.kind)} ${A_BUD_N[pj.lvl]}`, `감독 ${nm(pj.dir)} · 주연 ${coVCastN(s, pj, 'lead') || '-'}`); continue; }
    h += actRow({ ppl: coPjPpl(s, pj), t: `「${pj.title}」 · ${aKindN(pj.kind)} ${A_BUD_N[pj.lvl]}`, h: `${A_STAGE[pj.stage]} (${coPjRelN(pj, A_KIND)}) · 감독 ${nm(pj.dir)} · 작화감독 ${nm(pj.key)} · 원화 ${(pj.team || []).length}명 · 주연 ${coVCastN(s, pj, 'lead') || '-'} · ${pj.dist ? DIST[pj.dist].n : '거는 곳 미정'} · 낸 제작비 ${fmtWon(pj.paidB)}/${fmtWon(coPjC(pj))}`, ok: true, danger: true, btn: '중단', confirm: `「${pj.title}」 제작을 중단할까요?\n들인 돈은 돌려받지 못해요.`, run: s => coADrop(s, t, pj) });
  }
  const D = (t.adone || []).slice().reverse();
  if (D.length || t.aw.length) h += `<div class="sec-h">만든 애니 ${D.length}편${t.aw.length ? ` <span class="n">공개 예정 ${t.aw.length}편</span>` : ''}</div>` + coPjRelLines(s, t.aw, A_KIND, A_STAGE) + D.slice(0, 12).map(w => `<div class="ms">· ${w.y} 「${U.esc(w.title)}」 ${aKindN(w.kind)}${w.src ? ` · ${w.src.kind} 원작` : ''} · ${U.esc(w.res)}${w.old ? '' : ` · ${w.profit >= 0 ? `남은 돈 ${fmtWonY(s, w.profit, w.y)}` : `손해 ${fmtWonY(s, -w.profit, w.y)}`}`}</div>`).join(''); // v257: 그해 물가로
  return h;
}
// CEO 보고서 줄 (v192): CEO가 맡은 영상 · 애니 회사의 작품 공개 결과 (들어온 돈 · 제작비 · 남은 돈)
// 내가 연출하거나 쓴 작품은 내 일이라 따로 창으로 (CEO 보고서에 넣지 않는다)
function coWorkRep(s, d, f) {
  const t = coT(s), pj = d.pj; if (!coCeo(t, f) || d.sc == null || !pj || pj.dir === 'me' || pj.writer === 'me') return null; const K = f === 'anime' ? aKindN(pj.kind) : vKindN(pj.kind);
  return { f, ic: f === 'anime' ? '🎨' : '🎬', t: `${K} 「${pj.title}」 공개`, res: d.res, rows: (d.L || []).map(([n, v]) => [n, Math.round(v)]).concat([['제작비', -Math.round(d.cost)], '-', [d.profit >= 0 ? '남은 돈' : '손해', Math.round(d.profit), 1]]), net: d.profit, rep: d.rd || 0, log: `「${pj.title}」 공개. ${d.res} · ${d.profit >= 0 ? `남은 돈 ${fmtWon(d.profit)}` : `손해 ${fmtWon(-d.profit)}`}.` };
}
