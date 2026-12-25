// Ba cơ chế mới: Đạo vận, Tâm ma, Thiên kiếp. Logic thuần, không đụng DOM hay mạng.
// Mỗi hàm được đo chi phí trong tests/mechanics.test.mjs (xem DECISIONS.md, D8 đến D10).

// 1. Đạo vận: mỗi môn phái có bầu trời và ánh sáng riêng.
// Chỉ đổi khi đổi môn phái, không tính lại mỗi khung hình.
const DAO = [
  {sky: 0xf6c98a, fog: 0.012, key: 1.05}, // Vân Tịch Kiếm Các: ánh vàng buổi sớm trên đỉnh
  {sky: 0x9fe6c4, fog: 0.024, key: 0.92}, // Bách Thảo Dược Cốc: sương xanh
  {sky: 0xc9a57a, fog: 0.016, key: 0.98}, // Trấn Uyên Võ Điện: đất nâu, ánh trầm
  {sky: 0xa894f0, fog: 0.020, key: 0.90}, // Vô Cực Phù Viện: tím nhạt, ánh lạnh
  {sky: 0x8fd9ee, fog: 0.014, key: 1.02}, // Lưu Ảnh Phong Môn: xanh trong, gió
  {sky: 0xe9e3cf, fog: 0.010, key: 1.10}, // Vô Môn Tán Tu: trời sáng, ít sương
];
export function daoVan(school) {
  return DAO[Math.min(DAO.length - 1, Math.max(0, school | 0))];
}

// 2. Tâm ma: khi đột phá sang tầng mới (stage 0..19), có thể gặp tâm ma.
// tam: độ vững tâm, 0..100, tích lũy từ thiền định. Tâm vững giảm rủi ro tối đa một nửa.
export function tamMaRisk(stage, tam) {
  const s = Math.min(19, Math.max(0, stage | 0));
  const t = Math.min(100, Math.max(0, tam || 0)) / 100;
  const base = 0.04 + 0.015 * s;
  return Math.min(0.35, base * (1 - 0.5 * t));
}
// roll: số ngẫu nhiên trong [0, 1). Trả về rủi ro, có gặp tâm ma không, và phần tu vi mất.
export function resolveBreakthrough(stage, tam, roll) {
  const risk = tamMaRisk(stage, tam);
  const demon = roll < risk;
  return {risk, demon, practiceLoss: demon ? 0.2 : 0};
}

// 3. Thiên kiếp: mỗi 3 tầng (stage 3, 6, 9, ..., 18) có một kiếp.
// Số tia sét đồng thời bị giới hạn 12 để giữ chi phí khung hình.
export function tribulationAt(stage) {
  if (stage < 3 || stage % 3 !== 0 || stage > 19) return null;
  const tier = stage / 3;
  return {
    waves: 1 + tier,
    bolts: Math.min(12, 2 + tier * 2),
    damage: 1 + 0.1 * stage,
    seconds: 20,
  };
}
