'use strict';
// ═══════ v463 자녀로 이어 하기 — 하던 것 그대로 (17 자녀의 직업) ═══════
// 사용자 (2026-12-26): "자녀가 이미 직업이 있으면 그 직업으로 시작하도록 ㄱㄱ"
//   family.js continueAs가 세계를 넘긴 뒤 (npcCarry) 부른다. s: 새 인생, kid: 이어 하는 자녀
//   v463: 학생 — 풀 기록을 떼고 (떼지 않으면 같은 사람이 둘이 된다), 다니던 고등학교 · 학과 · 반 그대로. 남은 형제자매는 이제 세계의 아이처럼 형편대로 배운다
function heirGo(s, kid) {
  if (tpOn(s)) {
    const r = s.tp.L.find(q => q.id === kid.id); if (r) { if (r.kd) kidSyn(s, [r]); tpTake(s, [kid.id]); }
    for (const q of s.tp.L) if (q.kd === 1) q.kd = 2;
  }
  delete kid.ws; heirSch(s, kid);
}
function heirSch(s, kid) {
  const sy = schoolYear(s), e = s.edu, h = kid.hs; e.midIn = sy >= 7; e.hsIn = sy >= 10; if (!h || !schOn(s)) return;
  const sc = schRec(s, h[0]), D = SCH_D[h[1]]; if (!sc || !D) return;
  if (sy <= 12 && h[9] == null) { e.hs = `${sc.n} ${D.d.n}`; e.hsBonus = D.d.k.filter(k => k !== 'study'); s.done.hs_choice = 1; if (sy < 10) e.app = { ye: h[2], P: [[h[0], h[1]]], r: [h[0], h[1], h[3] || 0, 0] }; }
}
