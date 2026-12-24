// Tài khoản và lưu đám mây. Không phụ thuộc module nào khác để tránh vòng import.
// Bản lưu trên máy vẫn là nguồn chính khi offline; khi đã đăng nhập, mỗi lần lưu sẽ được gửi lên máy chủ.

const SESSION_KEY = 'nttt.cloud';
export const SAVE_KEY = 'van-kiem.vo-cuc.2';
const DELAY = 3000;

let timer = 0;
let pending = null;

export function session() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function setSession(value) {
  if (value) localStorage.setItem(SESSION_KEY, JSON.stringify(value));
  else localStorage.removeItem(SESSION_KEY);
}

async function call(path, options = {}) {
  const s = session();
  const res = await fetch('/api/' + path, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(s ? { authorization: 'Bearer ' + s.token } : {}),
      ...(options.headers || {}),
    },
  });
  let body = {};
  try { body = await res.json(); } catch {}
  if (res.status === 401 && s && path === 'save') setSession(null);
  if (!res.ok) throw Error(body.error || 'Lỗi ' + res.status);
  return body;
}

export async function register(username, password) {
  const r = await call('register', { method: 'POST', body: JSON.stringify({ username, password }) });
  setSession({ token: r.token, username: r.username });
  return r.username;
}

export async function login(username, password) {
  const r = await call('login', { method: 'POST', body: JSON.stringify({ username, password }) });
  setSession({ token: r.token, username: r.username });
  return r.username;
}

export function logout() {
  clearTimeout(timer);
  pending = null;
  setSession(null);
}

// Trả về bản lưu trên máy chủ, hoặc null nếu chưa có.
export async function fetchSave() {
  const r = await call('save');
  return r.data;
}

// Gom các lần lưu liên tiếp, gửi một lần sau DELAY ms.
export function queue(data) {
  if (!session()) return;
  pending = data;
  clearTimeout(timer);
  timer = setTimeout(flush, DELAY);
}

export async function flush() {
  if (!pending || !session()) return;
  const data = pending;
  pending = null;
  try {
    await call('save', { method: 'PUT', body: JSON.stringify(data) });
  } catch {
    if (session()) pending = data; // giữ lại để thử lần sau
  }
}

// Khi đóng trang: gửi nốt bản đang chờ.
window.addEventListener('pagehide', () => {
  const s = session();
  if (!pending || !s) return;
  const data = pending;
  pending = null;
  fetch('/api/save', {
    method: 'PUT',
    keepalive: true,
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + s.token },
    body: JSON.stringify(data),
  }).catch(() => {});
});
