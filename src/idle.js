// Treo máy: tích lũy linh thạch khi vắng mặt. Module thuần, không đụng DOM hay mạng.
// Trần 72 giờ theo mục tiêu nâng cấp.
export const IDLE_CAP_SECONDS = 72 * 3600;

// rate: linh thạch mỗi phút. last, now: mốc thời gian tính bằng mili giây.
// Trả về số giây được tính và số linh thạch nhận được (làm tròn xuống).
export function idleGain(rate, last, now, cap = IDLE_CAP_SECONDS) {
  const raw = (now - last) / 1000;
  const seconds = Math.min(cap, Math.max(0, Number.isFinite(raw) ? raw : 0));
  return {seconds, gained: Math.floor(seconds * rate / 60)};
}
