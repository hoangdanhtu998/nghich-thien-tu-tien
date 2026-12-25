// Cấp đồ họa: Thấp, Vừa, Cao. Lưu trong localStorage, đọc khi khởi động.
// Antialias gắn lúc tạo renderer nên đổi cấp cần tải lại trang.
// Tỉ lệ pixel và cỡ bóng áp dụng ngay khi đổi cấp.
export const LEVELS = {
  low:  {name:'Thấp', desc:'độ phân giải thấp, không bóng, không khử răng cưa', scale:.6,  pixelCap:1.0,  shadows:false, shadowSize:512,  aa:false},
  mid:  {name:'Vừa',  desc:'độ phân giải vừa, bóng một lớp, khử răng cưa', scale:.85, pixelCap:1.3,  shadows:true,  shadowSize:1024, aa:true},
  high: {name:'Cao',  desc:'độ phân giải đầy đủ, bóng mềm, khử răng cưa', scale:1.0, pixelCap:1.55, shadows:true,  shadowSize:2048, aa:true},
};
const KEY = 'nttt-graphics';
export function getLevelKey() {
  try {
    const v = localStorage.getItem(KEY);
    return LEVELS[v] ? v : 'high';
  } catch {
    return 'high';
  }
}
export function setLevelKey(key) {
  if (!LEVELS[key]) return;
  try { localStorage.setItem(KEY, key); } catch {}
  resetCustom();
}
// Chỉnh từng mục đè lên preset. Chọn preset thì xóa phần chỉnh tay.
const CUSTOM_KEY = 'nttt-graphics-custom';
export function getCustom() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || {}; } catch { return {}; }
}
export function setCustom(patch) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify({...getCustom(), ...patch})); } catch {}
}
export function resetCustom() {
  try { localStorage.removeItem(CUSTOM_KEY); } catch {}
}
export function getLevel() {
  return {...LEVELS[getLevelKey()], ...getCustom()};
}
// Giới hạn FPS: 0 nghĩa là không giới hạn (theo nhịp màn hình).
const FPS_KEY = 'nttt-fps-cap';
export function getFpsCap() {
  try {
    const v = +localStorage.getItem(FPS_KEY);
    return [0, 30, 60].includes(v) ? v : 0;
  } catch {
    return 0;
  }
}
export function setFpsCap(value) {
  try { localStorage.setItem(FPS_KEY, String(value)); } catch {}
}
const FPS_SHOW_KEY = 'nttt-show-fps';
export function getShowFps() {
  try { return localStorage.getItem(FPS_SHOW_KEY) === '1'; } catch { return false; }
}
export function setShowFps(on) {
  try { localStorage.setItem(FPS_SHOW_KEY, on ? '1' : '0'); } catch {}
}
// Tỉ lệ pixel theo cấp, vẫn giữ ngân sách 2,35 triệu pixel như trước.
export function pixelRatio(level, w, h) {
  const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
  return Math.min(level.pixelCap, dpr * level.scale, Math.sqrt(2350000 / (w * h)));
}
