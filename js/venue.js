// ───── v424: 세계의 공연장 (기획-v424.md) ─────
// 사용자 (2026-12-25): "실제 공연장이 지금 있음? … 그냥 그걸 아예 확장해버려도 괜찮긴 한데" → 세계의 장소로 확장 · "지역마다 같은 규모에 다른 값이야?" → 지역마다 다르게 (대관료 · 관객)
//   "고정 리스트화한 다음에 랜덤으로 없어지고 생기게 해줘"
// 크기 표는 그대로다 (idolev.js SOLO_VENUE · concert.js CC_VENUE — 좌석 · 비용 · 여는 조건). 공연장은 그 크기에 딸린 장소: 이름 · 지역 · 연 해
//   저장에 적힌 번호 (밴드 t.liveTop · t.c0.top, 공연 창 d.v · d.cv …)는 크기 번호 그대로고, 공연장 번호는 덧붙이는 칸 (공연 창 d.hid · 콘서트 기획 pl.vn)
// 세계 칸 s.w.vn = { 공연장 번호: [지역, 연 해, 닫은 해 (0 열려 있음), 최근 공연 [[달 (vnMt — 해 × 12 + 달), 이름, 관객, 자리, 업계 인물 번호 (플레이어 쪽은 없음)], …]] } — 번호는 '크기_이름 차례'
// 업계 가수 n.vs = 마지막 단독 공연 [달 (vnMt), 공연장 번호, 관객, 자리]
// VN_KD 크기 → 두 표의 몇 번째 (so 밴드 · 솔로 단독 공연, cc 그룹 콘서트). 좌석이 같은 돔 경기장은 한 공연장이 두 표에 함께 걸린다
const VN_KD = { s0: { so: 0 }, s1: { so: 1 }, c0: { cc: 0 }, s2: { so: 2 }, c1: { cc: 1 }, s3: { so: 3 }, c2: { cc: 2 }, s4: { so: 4 }, c3: { cc: 3 }, s5: { so: 5 }, s6: { so: 6 }, s7: { so: 7, cc: 4 }, c5: { cc: 5 } };
// VN_NM 공연장 이름 (앞 글자는 지역 — VN_RG): 앞의 VN_N0곳이 처음부터 열려 있고, 나머지는 문을 닫은 자리에 새로 생길 때 쓴다 (200년 치). 이름은 실제 공연장과 겹치지 않게 지었다
//   큰 공연장 (체육관부터)은 수도권과 광역시에만. 닫힌 자리에 새로 생길 때도 같은 지역 묶음 (수도권 · 광역시 · 지방)에서
const VN_RG = { g: 'gangnam', s: 'seoul', m: 'metro', c: 'city', t: 'town', r: 'rural' };
const VN_N0 = { s0: 3, s1: 3, c0: 3, s2: 3, c1: 3, s3: 3, c2: 3, s4: 3, c3: 3, s5: 2, s6: 2, s7: 3, c5: 2 };
const VN_NM = {
  s0: ['s 클럽 붉은문', 'c 포구창고 클럽', 'r 느릅나무 라이브방', 'g 클럽 놋쇠종', 's 벽돌계단 클럽', 'm 버들못 라이브방', 'c 철교아래 클럽', 'c 클럽 뱃고동', 'c 방파제 클럽', 't 기찻길 클럽', 't 양철지붕 클럽', 'r 산자락 라이브방'],
  s1: ['g 서리꽃 소극장', 'c 송화 소극장', 't 박달 소극장', 'g 회랑 소극장', 's 처마 소극장', 'm 단청 소극장', 'c 해송 소극장', 'c 석류 소극장', 'c 치자꽃 소극장', 't 물안개 소극장', 't 기와 소극장', 'r 억새뜰 소극장'],
  c0: ['s 채림홀', 'c 해조홀', 'r 솔내음 공연홀', 'g 비취홀', 's 화음홀', 'm 미송홀', 'c 수련홀', 'c 옥류홀', 'c 산호홀', 't 강나루 공연홀', 't 들꽃마당 홀', 'r 청보리 공연홀'],
  s2: ['m 자작나무 홀', 'c 갯바람 극장', 't 산수유 극장', 'g 백자극장', 's 적송홀', 'm 물푸레 극장', 'c 선창극장', 'c 능소화 극장', 'c 소금꽃 극장', 't 고목나무 극장', 't 단풍길 극장', 'r 구절초 극장'],
  c1: ['g 휘원 대극장', 'c 바다울 공연장', 't 신록 공연장', 'g 서정 대극장', 's 목향 공연장', 'm 풍경 문화관', 'c 해광 공연장', 'c 산빛 문화관', 'c 연안 대극장', 't 오동 문화관', 't 맑은내 공연장', 't 들바람 문화관'],
  s3: ['s 윤음 대공연장', 'c 청명 대공연장', 't 온뜰 대공연장', 'g 운율 대공연장', 's 관현 대공연장', 'm 솔숲 대공연장', 'c 성운 대공연장', 'c 보름 대공연장', 'c 창공 대공연장', 't 고원 대공연장', 't 한들 대공연장', 't 향나무 대공연장'],
  c2: ['s 청현 체육관', 'c 새터 체육관', 'm 한뫼 체육관', 'g 화평 체육관', 's 설월 체육관', 's 연화 체육관', 'c 백로 체육관', 'c 큰솔 체육관', 'c 은강 체육관', 'c 하늘못 체육관', 'm 밀물 체육관'],
  s4: ['m 나루터 체육관', 'c 구름재 체육관', 's 성림 체육관', 'g 서향 체육관', 'm 옥담 체육관', 'm 잣나무 체육관', 'c 산벚 체육관', 'c 홍매 체육관', 'c 청죽 체육관', 'c 백화 체육관', 'c 쪽빛 체육관'],
  c3: ['g 태성 실내경기장', 'c 대양 실내경기장', 'm 한백 실내경기장', 'g 비룡 실내경기장', 's 건원 실내경기장', 'm 평원 실내경기장', 'c 해성 실내경기장', 'c 웅비 실내경기장', 'c 백호 실내경기장', 'c 봉황 실내경기장', 's 노을 실내경기장'],
  s5: ['m 청랑 아레나', 'c 항도 아레나', 'g 유현 아레나', 's 서광 아레나', 's 명휘 아레나', 'm 운해 아레나', 'c 만조 아레나', 'c 해풍 아레나', 'c 높새 아레나', 'c 새결 아레나'],
  s6: ['s 석림 야구장', 'c 해포 야구장', 'g 명원 야구장', 's 남헌 야구장', 'm 한벌 야구장', 'm 너른들 야구장', 'c 진포 야구장', 'c 바다뜰 야구장', 'c 거산 구장', 'c 팽나무 구장'],
  s7: ['g 광휘 돔', 'm 한나루 돔', 'c 만파 돔', 'g 백련 돔', 'g 현무 돔', 's 비천 돔', 's 성화 돔', 'm 서풍 돔', 'm 푸른들 돔', 'c 창해 돔', 'c 용오름 돔', 'c 해연 돔'],
  c5: ['s 한얼 주경기장', 'c 해동 주경기장', 'g 삼한 주경기장', 's 여명 주경기장', 's 금수 주경기장', 'm 대지 주경기장', 'c 대해 주경기장', 'c 웅도 주경기장', 'c 청천 주경기장', 'c 큰하늘 주경기장'],
};
// VN: cl 한 해에 문을 닫을 가능성 (age년 넘게 연 곳 · 그 크기에 두 곳 넘게 열려 있을 때만) · op 모자란 자리에 새로 생길 가능성 (한 해) · re 그 묶음의 이름을 다 썼을 때 닫은 지 이만큼 지난 곳이 다시 문을 연다 · y 처음 공연장이 연 지 몇 해 · rec 남기는 최근 공연
//   rh 밴드 · 솔로 공연 비용 (SOLO_VENUE.cost) 가운데 대관 몫 — 지역마다 다른 것은 대관 몫뿐이고 무대 · 연출은 같다 (그룹 콘서트는 표에 rent · stage로 나뉘어 있다)
//   fl 업계 가수가 고르는 크기 — 자리를 이만큼은 채울 수 있어야
//   ac 관객 배율의 기울기 [바탕, 기울기] — 지역의 일감 (data.js REGIONS access 0.45~1.12)을 눌러서 0.84~1.11
//   대관료 배율은 회사 사옥의 입지 배율 (company.js CO_LOC 0.6~2). 둘 다 그 크기의 처음 공연장 평균이 1이 되게 나눈다 — 평균은 예전 값 그대로
const VN = { cl: 0.012, age: 8, op: 0.5, re: 30, y: [6, 45], rec: 6, rh: [0.6, 0.5, 0.4, 0.35, 0.3, 0.3, 0.3, 0.3], ac: [0.85, 0.4], fl: 0.7, flat: 0 };
const VN_G = { gangnam: 'c', seoul: 'c', metro: 'c', city: 'b', town: 'a', rural: 'a' };
const VN_AVG = {};
function vnRaw(rg) { const R = REGION_BY[rg]; return [CO_LOC[rg].rent, 1 + (R.access - VN.ac[0]) * VN.ac[1]]; }
function vnAvg(k) { if (!VN_AVG[k]) { const L = VN_NM[k].slice(0, VN_N0[k]).map(x => vnRaw(VN_RG[x[0]])); VN_AVG[k] = [0, 1].map(i => L.reduce((a, x) => a + x[i], 0) / L.length); } return VN_AVG[k]; }
function vnKey(tb, i) { return Object.keys(VN_KD).find(k => VN_KD[k][tb] === i); }
function vnK(id) { return String(id).split('_')[0]; }
function vnT(k) { const D = VN_KD[k]; return D.cc != null && D.so == null ? CC_VENUE[D.cc] : SOLO_VENUE[D.so]; }
function vnX(id) { return (VN_NM[vnK(id)] || [])[+String(id).split('_')[1]] || ''; }
function vnN(id) { return vnX(id).slice(2); }
// 지역 배율 — 대관료 · 관객 (세계에 없는 공연장이면 1)
function vnM(s, id, j) { const r = id && !VN.flat && s.w && s.w.vn && s.w.vn[id]; return r ? vnRaw(r[0])[j] / vnAvg(vnK(id))[j] : 1; }
function vnRM(s, id) { return vnM(s, id, 0); }
function vnAM(s, id) { return vnM(s, id, 1); }

// ── 세계의 목록 ──
function vnEnsure(s) {
  if (!wOn(s) || s.w.vn) return; const y = calY(s), V = {};
  npcSeeded(`${s.w.id}:vn0`, () => { for (const k in VN_N0) for (let i = 0; i < VN_N0[k]; i++) { const id = `${k}_${i}`; V[id] = [VN_RG[vnX(id)[0]], y - U.int(...VN.y), 0, []]; } });
  s.w.vn = V;
}
function vnIs(s, id) { const r = s.w && s.w.vn && s.w.vn[id]; return !!r && !r[2]; }
// 그 크기에 열린 공연장 (강남권 · 서울부터)
function vnLK(s, k) { vnEnsure(s); if (!k || !wOn(s)) return []; const O = CO_LOC_ORD; return Object.keys(s.w.vn).filter(id => vnK(id) === k && !s.w.vn[id][2]).sort((a, b) => O.indexOf(s.w.vn[b][0]) - O.indexOf(s.w.vn[a][0]) || s.w.vn[a][1] - s.w.vn[b][1]); }
function vnL(s, tb, i) { return vnLK(s, vnKey(tb, i)); }
// 해마다 1월 (npc.js wYear — 자기 난수로): 드물게 문을 닫고, 모자란 자리에 새로 생긴다. 크기마다 한 곳은 남는다
function vnYear(s, y) {
  if (!wOn(s)) return; vnEnsure(s); const V = s.w.vn, N = [];
  npcSeeded(`${s.w.id}:vn:${y}`, () => {
    for (const k in VN_N0) {
      let L = vnLK(s, k); for (const id of L.slice()) if (L.length > 1 && y - V[id][1] >= VN.age && U.chance(VN.cl)) { V[id][2] = y; L = L.filter(x => x !== id); N.push([id, 0]); }
      if (L.length >= VN_N0[k] || !U.chance(VN.op)) continue;
      //   모자란 지역 묶음에서 — 안 쓴 이름, 없으면 오래전에 닫은 곳
      const D = VN_NM[k].slice(0, VN_N0[k]).map(x => VN_G[VN_RG[x[0]]]); for (const id of L) { const i = D.indexOf(VN_G[V[id][0]]); if (i >= 0) D.splice(i, 1); }
      const M = VN_NM[k].map((_, i) => `${k}_${i}`).filter(id => D.includes(VN_G[VN_RG[vnX(id)[0]]])), A = M.filter(id => !V[id]), C = A.length ? A : M.filter(id => V[id][2] && y - V[id][2] >= VN.re); if (!C.length) continue;
      const id = U.pick(C); V[id] = [VN_RG[vnX(id)[0]], y, 0, []]; N.push([id, 1]);
    }
  });
  if (vnCare(s)) for (const [id, o] of N) addLog(s, `🎪 ${vnN(id)} (${vnSub(s, id)}) — ${o ? '새로 문을 열었다' : '문을 닫았다'}.`, 'career');
}
// 공연장 소식이 닿는 사람: 밴드 · 솔로로 활동하거나 음악 기획사 · 레이블을 운영하는 사람
function vnCare(s) { return bandOn(s) || soloOn(s) || coOn(s) && coFields(coT(s)).some(f => f === 'music' || f === 'label'); }
function vnSub(s, id) { const r = s.w.vn[id]; return `${REGION_BY[r[0]].n} · ${vnT(vnK(id)).seat.toLocaleString()}석`; }

// ── 고르기 ──
// 비용: 밴드 · 솔로 (so) — 대관 몫에만 지역 배율 / 그룹 콘서트 (cc) — 대관료에만
function vnCost(s, tb, i, id) {
  const V = (tb === 'cc' ? CC_VENUE : SOLO_VENUE)[i] || (tb === 'cc' ? CC_VENUE : SOLO_VENUE)[0], m = vnRM(s, id), r = tb === 'cc' ? V.rent : V.cost * VN.rh[i], z = tb === 'cc' ? V.stage : V.cost - r;
  return m === 1 ? Math.round(r + z) : Math.round((r * m + z) / 1e5) * 1e5;
}
// 그 가운데 대관료
function vnRent(s, tb, i, id) { const cc = tb === 'cc', V = (cc ? CC_VENUE : SOLO_VENUE)[i]; return vnCost(s, tb, i, id) - (cc ? V.stage : Math.round(V.cost * (1 - VN.rh[i]))); }
// 그 크기에서 가장 싼 곳 · 비싼 곳의 비용
function vnCostR(s, tb, i) { const L = vnL(s, tb, i).map(id => vnCost(s, tb, i, id)); return L.length ? [Math.min(...L), Math.max(...L)] : [vnCost(s, tb, i), vnCost(s, tb, i)]; }
function vnCostT(s, tb, i, n) { const [a, b] = vnCostR(s, tb, i).map(x => fmtWon(Math.round(x / (n || 1)))); return a === b ? a : `${a}~${b}`; }
// 기대 수익이 가장 큰 열린 공연장 (저절로 고르는 곳이 모두 함께 쓴다). dm 올 사람 (cc는 이틀 합쳐서) · tk 표값 · can(비용) 낼 수 있나
function vnBest(s, tb, i, dm, tk, can) {
  const V = (tb === 'cc' ? CC_VENUE : SOLO_VENUE)[i], cap = V.seat * (tb === 'cc' ? CC_SHOWS : 1); let b = null, bv = -Infinity;
  for (const id of vnL(s, tb, i)) { const c = vnCost(s, tb, i, id); if (can && !can(c)) continue; const v = Math.min(cap, dm * vnAM(s, id)) * tk * 0.9 - c; if (v > bv) { bv = v; b = id; } }
  return b;
}
// 크기까지 함께 고른다 (업계 가수): 자리를 VN.fl 넘게 채울 수 있는 크기 가운데 기대 수익이 가장 큰 곳 — [크기 번호, 공연장]
//   (팬 수에 꼭 맞는 크기만 고르면 거의 다 매진이라 늘 대관료가 싼 지방으로만 갔다 — 조금 큰 곳까지 보면 자리가 남을 때는 관객이 잘 드는 서울 쪽이 낫다)
function vnBestT(s, tb, dm, tk) {
  const T = tb === 'cc' ? CC_VENUE : SOLO_VENUE, k = tb === 'cc' ? CC_SHOWS : 1; let b = null, bv = -Infinity;
  T.forEach((V, i) => { const id = vnBest(s, tb, i, dm, tk(i)); if (!id) return; const cap = V.seat * k, n = Math.min(cap, dm * vnAM(s, id)); if (i && n < cap * VN.fl) return; const v = n * tk(i) * 0.9 - vnCost(s, tb, i, id); if (v > bv) { bv = v; b = [i, id]; } });
  return b;
}
// 잡아 둔 공연장이 그사이 문을 닫았으면 같은 크기의 다른 곳으로 (가까운 지역 묶음부터). 예전 저장의 공연 (번호 없음)도 여기서 채운다
function vnFix(s, tb, i, id) {
  if (id && vnIs(s, id)) return id; const L = vnL(s, tb, i), r = id && s.w && s.w.vn && s.w.vn[id];
  return (r && L.find(x => VN_G[s.w.vn[x][0]] === VN_G[r[0]])) || L[0] || null;
}
function vnNm(id, V) { return id && vnN(id) || V.n; }
// 공연 창 d (hid 공연장): 그사이 문을 닫았으면 옮기고 d.mv에 옛 이름
function vnMove(s, d, i) { const b = vnFix(s, 'so', i, d.hid); if (b !== d.hid) { if (d.hid && b) d.mv = vnN(d.hid); d.hid = b; } }
// 관객 수만 있는 공연 (레이블 소속 · 회사 밴드의 단독 공연 · 레이블 합동 공연): 그만큼 들어가는 가장 작은 크기에서
function vnFor(s, n, tk) {
  for (const k in VN_KD) { const V = vnT(k); if (V.seat < n && k !== 'c5') continue; const D = VN_KD[k], tb = D.so != null ? 'so' : 'cc', i = D[tb]; const id = vnBest(s, tb, i, n, tk || 44000); if (id) return id; }
  return null;
}
// 이름 → 밴드 · 솔로 공연장의 크기 번호 (작품 기록 '단독 공연'의 제목 — 예전에는 크기 이름, v424부터 공연장 이름)
let VN_SO = null;
function vnSoOf(t) {
  if (!VN_SO) { VN_SO = new Map(SOLO_VENUE.map((V, i) => [V.n, i])); for (const k in VN_KD) if (VN_KD[k].so != null) for (const n of VN_NM[k] || []) VN_SO.set(n.slice(2), VN_KD[k].so); }
  return VN_SO.has(t) ? VN_SO.get(t) : -1;
}
// 공연 기록을 공연장에 남긴다 (nm 누가 · nid 업계 인물 번호)
// 달은 해 × 12 + 달로 적는다 (켄고 검수: 나이 달 s.t로 적으면 자녀 인생으로 이어갈 때 옛 공연이 수십 년 뒤가 됐다)
function vnMt(s) { return calY(s) * 12 + calM(s); }
function vnShow(s, id, nm, sold, cap, nid) {
  const r = id && s.w && s.w.vn && s.w.vn[id]; if (!r) return;
  const st = vnT(vnK(id)).seat; if (!cap && sold > st) cap = st * Math.ceil(sold / st); // 가장 큰 곳에도 다 못 들어가면 여러 회
  (r[3] = r[3] || []).push(nid ? [vnMt(s), nm, sold, cap, nid] : [vnMt(s), nm, sold, cap]); if (r[3].length > VN.rec) r[3].shift();
}

// ── 업계 가수의 단독 공연 (달마다 — game.js, 자기 난수로) ──
// 실제로 있는 그룹 · 밴드 · 솔로가 (앨범을 낸 뒤부터) 자기 팬 수에 맞는 크기에서 공연을 연다. 올 사람 · 비용 · 관객은 플레이어와 같은 식 (크기는 vnBestT). 돈은 세계 회사의 '행사 · 광고 · 콘서트' 몫에 이미 들어 있어 (worldco.js) 다시 더하지 않는다
// VN_W 분야 → [어느 표, 팬 하한, 몇 달에 한 번, 표값]
const VN_W = { idolg: ['cc', 30e4, 12, 121000], band: ['so', 1500, 12, 0], solo: ['so', 3e4, 24, 77000] };
// 그 가수가 그달 (달력 달 mt)에 단독 공연을 여는가 (v519: 연주가의 공연 세션은 한 달 앞서 부른다 — playerev.js)
function vnWDue(n, mt) { const W = VN_W[n.f]; return !!W && n.ph !== 'rest' && !!(n.disc && n.disc.length) && n.fans >= W[1] && (mt + idSeed(n.id)) % W[2] === 0; }
function vnWMonth(s) {
  if (!wOn(s) || !npcOn(s)) return; vnEnsure(s);
  const mt = vnMt(s);
  npcSeeded(`${s.w.id}:vnm:${mt}`, () => {
    for (const n of s.npc.L) {
      if (!vnWDue(n, mt)) continue; const W = VN_W[n.f];
      const P = 0.6 + (n.pop || 0) / 100 * 0.8, T = W[0] === 'cc' ? CC_VENUE : SOLO_VENUE, k = W[0] === 'cc' ? CC_SHOWS : 1;
      let dm = n.f === 'idolg' ? n.fans * 0.05 : n.f === 'band' ? n.fans * bandLiveRate(n.fans) * P : n.fans * SOLO_LIVE_RATE * P;
      dm *= n.ag ? wcoRsM(s, n.ag, 'sg') : 1; // v483: 무대 기술
      const B = vnBestT(s, W[0], dm, i => W[3] || BAND_TICKET[i]); if (!B) continue; const [v, id] = B;
      const cap = T[v].seat * k, sold = Math.max(1, Math.round(Math.min(cap, dm * vnAM(s, id) * U.fl(0.85, 1.15))));
      vnShow(s, id, n.n, sold, cap, n.id); n.vs = [mt, id, sold, cap];
    }
  });
}

// ── 검색 창 (search.js): 목록 · 한 줄 · 카드 ──
function vnAll(s) { return wOn(s) && s.w.vn ? Object.keys(s.w.vn) : []; }
function vnWhen(t) { return `${Math.floor(t / 12)}년 ${t % 12 + 1}월`; }
function vnSold(n, cap, id) { const k = Math.round((cap || 0) / vnT(vnK(id)).seat); return `${k > 1 ? `${k}회 공연 · ` : ''}관객 ${n.toLocaleString()}명${cap && n >= cap ? ' · 매진' : ''}`; }
function vnRow(s, id, hd) { const r = s.w.vn[id]; return `<button type="button" class="pbn" data-srh="${id}"><span class="pav sr-ic">🎪</span><span class="pbn-b"><b>${U.esc(vnN(id))}</b><span class="pbn-s">${U.esc(`${hd ? srRg(r[0]) : `${vnT(vnK(id)).n} · ${vnSub(s, id)}`}${r[2] ? ` · ${r[2]}년에 문을 닫음` : ''}`)}</span></span><span class="pbn-go">보기 ›</span></button>`; }
function vnListHTML(s) {
  vnEnsure(s); let h = festListHTML(s) + plCtListHTML(s); // v514: 페스티벌 (fest.js) · v522: 연주 경연 (playerev.js)
  for (const k in VN_KD) { const L = vnLK(s, k); if (L.length) h += srSec(`${vnT(k).n} · ${vnT(k).seat.toLocaleString()}석`, L.length) + `<div class="pbn-list">${L.map(id => vnRow(s, id, 1)).join('')}</div>`; }
  return h || `<p class="empty">기록이 없어요.</p>`;
}
function vnHTML(s, id) {
  if (String(id).startsWith('fest:')) return festHTML(s, id); // v514 (fest.js)
  if (String(id).startsWith('ct:')) return plCtHTML(s, id); // v522 (playerev.js)
  const r = s.w && s.w.vn && s.w.vn[id]; if (!r) return `<p class="empty">기록이 없어요.</p>`; const V = vnT(vnK(id));
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🎪</span><div><div class="pi-name">${U.esc(vnN(id))}</div><div class="pi-sub">${U.esc(`${V.n} · ${srRg(r[0])}`)}</div></div></div>`
    + infoTable([['좌석', `${V.seat.toLocaleString()}석`], ['연 해', `${r[1]}년`]].concat(typeof schHlOf === 'function' && schHlOf(s, id).length ? [['빌려 쓰는 학교', schHlOf(s, id).map(sc => sc.n).join(' · ')]] : []).concat(r[2] ? [['문 닫은 해', `${r[2]}년`]] : []));
  const L = (r[3] || []).slice().reverse();
  if (L.length) h += srSec('최근 공연', L.length) + `<div class="pbn-list">${L.map(e => { const n = e[4] && npcOn(s) ? s.npc.L.find(z => z.id === e[4]) : null, t = `${vnWhen(e[0])}${e[2] != null ? ` · ${vnSold(e[2], e[3], id)}` : ''}`; return `<${n ? `button type="button" data-srn="${U.esc(n.id)}"` : 'div'} class="pbn"><span class="pav sr-ic">🎤</span><span class="pbn-b"><b>${U.esc(e[1])}</b><span class="pbn-s">${U.esc(t)}</span></span>${n ? '<span class="pbn-go">보기 ›</span>' : ''}</${n ? 'button' : 'div'}>`; }).join('')}</div>`;
  return h + `</div>`;
}

// ── 창: 밴드 · 솔로의 단독 공연 — 크기를 고른 다음 공연장 (d.j band · solo, d.v 크기, d.dm 올 사람) ──
function vnFillT(r) { return r >= 1.15 ? '자리가 모자랄 듯하다' : r >= 0.9 ? '자리를 거의 채울 듯하다' : r >= 0.7 ? '자리가 조금 빌 듯하다' : r >= 0.5 ? '자리가 꽤 빌 듯하다' : '절반도 못 채울 듯하다'; }
function vnGoHall(s, d) { if (s.pending) queueEv(s, 'live_hall', 0, d, true); else fireEvent(s, 'live_hall', d); return ''; }
E({
  id: 'live_hall', cat: '단독 공연', tag: 'career',
  title: (s, d) => `${SOLO_VENUE[d.v].n} · ${SOLO_VENUE[d.v].seat.toLocaleString()}석`,
  bg: (s, d) => d && d.j === 'band' ? 'jamroom' : null,
  init(s, d) { if (!(d.j === 'band' ? bandOn(s) : d.j === 'player' ? trackOn(s, 'player') : soloOn(s)) || !vnL(s, 'so', d.v).length) d.skip = true; },
  text: () => '어느 공연장을 빌릴까.',
  ch(s, d) {
    const V = SOLO_VENUE[d.v], band = d.j === 'band', t = s.tracks[d.j], n = band ? bandMembers(s, t).length + 1 : 1, lb = band && bandLb(s) ? 1 : 0;
    return vnL(s, 'so', d.v).map(id => {
      const c = vnCost(s, 'so', d.v, id), my = band && !lb ? Math.round(c / n) : c, dm = d.dm * vnAM(s, id);
      return { t: `${vnN(id)} (${REGION_BY[s.w.vn[id][0]].n})`, h: `예상 관객 ${Math.min(V.seat, Math.round(dm / 10) * 10).toLocaleString()}명 · ${vnFillT(dm / V.seat)} · 비용 ${fmtWon(c)} (대관 ${fmtWon(vnRent(s, 'so', d.v, id))})${lb ? ' (레이블이 낸다)' : band ? ` 가운데 내 몫 ${fmtWon(my)}` : ''}${livePayShort(s, my, d.j)}`, ok: s => jobMoney(s, d.j) >= my, f: s => band ? bandLiveBook(s, d.v, id) : d.j === 'player' ? plRcBook(s, d.v, id) : soloLiveBook(s, d.v, id) };
    }).concat([{ t: '다른 크기를 고른다', no: 1, f: s => { const e = band ? 'band_concert' : d.j === 'player' ? 'player_rcbook' : 'solo_concert'; if (s.pending) queueEv(s, e, 0, {}, true); else fireEvent(s, e, {}); return ''; } }]);
  },
});
