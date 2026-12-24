// Nghịch Thiên Tu Tiên · máy chủ lưu dữ liệu người chơi (nội bộ, vài người).
// Bindings: DB (D1), ASSETS (thư mục public). Secrets: ADMIN_PASSWORD, SESSION_SECRET.

const enc = new TextEncoder();
const MAX_SAVE_BYTES = 512 * 1024;
const PBKDF2_ITER = 100000;
const PLAYER_TTL = 60 * 60 * 24 * 30; // 30 ngày
const ADMIN_TTL = 60 * 60 * 12;       // 12 giờ

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const b64url = (bytes) => {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64url = (s) => {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};

const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hashPassword(password, saltHex) {
  const salt = saltHex ? Uint8Array.from(saltHex.match(/../g).map((h) => parseInt(h, 16))) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PBKDF2_ITER, hash: 'SHA-512' }, key, 512);
  return { hash: hex(bits), salt: hex(salt) };
}

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign', 'verify']);
}

async function signToken(env, payload) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode(body));
  return `${body}.${b64url(sig)}`;
}

async function readToken(env, request) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const [body, sig] = token.split('.');
  if (!body || !sig || !env.SESSION_SECRET) return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), fromB64url(sig), enc.encode(body));
  if (!ok) return null;
  let payload;
  try { payload = JSON.parse(new TextDecoder().decode(fromB64url(body))); } catch { return null; }
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

async function requirePlayer(env, request) {
  const p = await readToken(env, request);
  return p && p.role === 'player' ? p : null;
}
// Quản trị: đăng nhập bằng hộp thoại của trình duyệt (HTTP Basic), user "admin", mật khẩu là ADMIN_PASSWORD.
// Trả về true khi đúng, false khi sai hoặc thiếu, 'missing' khi chưa đặt ADMIN_PASSWORD.
async function checkAdmin(env, request) {
  if (!env.ADMIN_PASSWORD) return 'missing';
  const auth = request.headers.get('authorization') || '';
  if (!auth.startsWith('Basic ')) return false;
  let decoded;
  try {
    const bytes = Uint8Array.from(atob(auth.slice(6)), (c) => c.charCodeAt(0));
    decoded = new TextDecoder().decode(bytes);
  } catch { return false; }
  const i = decoded.indexOf(':');
  if (i < 0 || decoded.slice(0, i) !== 'admin') return false;
  const given = await hashPassword(decoded.slice(i + 1));
  const want = await hashPassword(env.ADMIN_PASSWORD, given.salt);
  return timingSafeEqual(given.hash, want.hash);
}

function adminChallenge() {
  return new Response('Cần đăng nhập quản trị.', {
    status: 401,
    headers: {
      'www-authenticate': 'Basic realm="Quản trị Nghịch Thiên Tu Tiên", charset="UTF-8"',
      'cache-control': 'no-store',
    },
  });
}

const validName = (u) => typeof u === 'string' && /^[a-z0-9_]{3,20}$/.test(u);
const validPass = (p) => typeof p === 'string' && p.length >= 6 && p.length <= 128;

async function readBody(request) {
  try { return await request.json(); } catch { return null; }
}

async function createPlayer(env, username, password) {
  const { hash, salt } = await hashPassword(password);
  const now = Date.now();
  await env.DB.prepare('INSERT INTO players (username, pass_hash, pass_salt, created, updated) VALUES (?, ?, ?, ?, ?)')
    .bind(username, hash, salt, now, now).run();
  return env.DB.prepare('SELECT id, username FROM players WHERE username = ?').bind(username).first();
}

async function handleApi(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  // ---- Người chơi ----
  if (path === '/api/login' && method === 'POST') {
    const body = await readBody(request);
    const username = String(body?.username || '').toLowerCase();
    const password = String(body?.password || '');
    const row = validName(username)
      ? await env.DB.prepare('SELECT id, username, pass_hash, pass_salt, disabled FROM players WHERE username = ?').bind(username).first()
      : null;
    // Vẫn băm để thời gian phản hồi gần nhau khi không có tài khoản.
    const check = row ? await hashPassword(password, row.pass_salt) : await hashPassword(password, '00'.repeat(16));
    if (!row || row.disabled || !timingSafeEqual(check.hash, row.pass_hash)) return json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' }, 401);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare('UPDATE players SET last_login = ? WHERE id = ?').bind(Date.now(), row.id).run();
    const token = await signToken(env, { role: 'player', sub: row.id, name: row.username, exp: now + PLAYER_TTL });
    return json({ token, username: row.username });
  }

  if (path === '/api/register' && method === 'POST') {
    const body = await readBody(request);
    const username = String(body?.username || '').toLowerCase();
    const password = String(body?.password || '');
    if (!validName(username)) return json({ error: 'Tên đăng nhập 3–20 ký tự: chữ thường, số, gạch dưới.' }, 400);
    if (!validPass(password)) return json({ error: 'Mật khẩu từ 6 ký tự trở lên.' }, 400);
    let p;
    try {
      p = await createPlayer(env, username, password);
    } catch {
      return json({ error: 'Tên đăng nhập đã có người dùng.' }, 409);
    }
    const now = Math.floor(Date.now() / 1000);
    const token = await signToken(env, { role: 'player', sub: p.id, name: p.username, exp: now + PLAYER_TTL });
    return json({ token, username: p.username }, 201);
  }

  if (path === '/api/save' && method === 'GET') {
    const p = await requirePlayer(env, request);
    if (!p) return json({ error: 'Cần đăng nhập.' }, 401);
    const row = await env.DB.prepare('SELECT data, updated FROM saves WHERE player_id = ?').bind(p.sub).first();
    return json({ data: row ? JSON.parse(row.data) : null, updated: row ? row.updated : 0 });
  }

  if (path === '/api/save' && method === 'PUT') {
    const p = await requirePlayer(env, request);
    if (!p) return json({ error: 'Cần đăng nhập.' }, 401);
    const raw = await request.text();
    if (raw.length > MAX_SAVE_BYTES) return json({ error: 'Dữ liệu quá lớn.' }, 413);
    let data;
    try { data = JSON.parse(raw); } catch { return json({ error: 'Dữ liệu không hợp lệ.' }, 400); }
    if (!data || typeof data !== 'object' || data.revision !== 1) return json({ error: 'Sai định dạng lưu.' }, 400);
    const now = Date.now();
    await env.DB.prepare('INSERT INTO saves (player_id, data, updated) VALUES (?, ?, ?) ON CONFLICT(player_id) DO UPDATE SET data = excluded.data, updated = excluded.updated')
      .bind(p.sub, raw, now).run();
    return json({ ok: true, updated: now });
  }

  // ---- Admin ----
  if (path.startsWith('/api/admin/')) {
    const ok = await checkAdmin(env, request);
    if (ok !== true) return json({ error: ok === 'missing' ? 'Chưa cấu hình ADMIN_PASSWORD.' : 'Cần đăng nhập quản trị.' }, ok === 'missing' ? 500 : 401);
    const rest = path.slice('/api/admin/'.length);

    if (rest === 'players' && method === 'GET') {
      const rs = await env.DB.prepare(`SELECT p.id, p.username, p.created, p.last_login, p.disabled,
          s.updated AS save_updated, length(s.data) AS save_bytes
          FROM players p LEFT JOIN saves s ON s.player_id = p.id ORDER BY p.username`).all();
      return json({ players: rs.results });
    }

    if (rest === 'players' && method === 'POST') {
      const body = await readBody(request);
      const username = String(body?.username || '').toLowerCase();
      const password = String(body?.password || '');
      if (!validName(username)) return json({ error: 'Tên đăng nhập 3–20 ký tự: chữ thường, số, gạch dưới.' }, 400);
      if (!validPass(password)) return json({ error: 'Mật khẩu từ 6 ký tự trở lên.' }, 400);
      try {
        const p = await createPlayer(env, username, password);
        return json({ player: p }, 201);
      } catch {
        return json({ error: 'Tên đăng nhập đã tồn tại.' }, 409);
      }
    }

    const m = rest.match(/^players\/(\d+)(\/save)?$/);
    if (m) {
      const id = Number(m[1]);
      const isSave = !!m[2];
      if (isSave && method === 'GET') {
        const row = await env.DB.prepare('SELECT data, updated FROM saves WHERE player_id = ?').bind(id).first();
        return json({ data: row ? JSON.parse(row.data) : null, updated: row ? row.updated : 0 });
      }
      if (isSave && method === 'PUT') {
        const raw = await request.text();
        if (raw.length > MAX_SAVE_BYTES) return json({ error: 'Dữ liệu quá lớn.' }, 413);
        try { JSON.parse(raw); } catch { return json({ error: 'Dữ liệu không hợp lệ.' }, 400); }
        await env.DB.prepare('INSERT INTO saves (player_id, data, updated) VALUES (?, ?, ?) ON CONFLICT(player_id) DO UPDATE SET data = excluded.data, updated = excluded.updated')
          .bind(id, raw, Date.now()).run();
        return json({ ok: true });
      }
      if (!isSave && method === 'PATCH') {
        const body = await readBody(request);
        if (body?.password !== undefined) {
          if (!validPass(String(body.password))) return json({ error: 'Mật khẩu từ 6 ký tự trở lên.' }, 400);
          const { hash, salt } = await hashPassword(String(body.password));
          await env.DB.prepare('UPDATE players SET pass_hash = ?, pass_salt = ?, updated = ? WHERE id = ?').bind(hash, salt, Date.now(), id).run();
        }
        if (body?.disabled !== undefined) {
          await env.DB.prepare('UPDATE players SET disabled = ? WHERE id = ?').bind(body.disabled ? 1 : 0, id).run();
        }
        return json({ ok: true });
      }
      if (!isSave && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM saves WHERE player_id = ?').bind(id).run();
        await env.DB.prepare('DELETE FROM players WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }
    }
    return json({ error: 'Không có.' }, 404);
  }

  return json({ error: 'Không có.' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url);
      } catch (e) {
        return json({ error: 'Lỗi máy chủ.' }, 500);
      }
    }
    if (url.pathname === '/admin' || url.pathname === '/admin.html') {
      const ok = await checkAdmin(env, request);
      if (ok === 'missing') return new Response('Chưa cấu hình ADMIN_PASSWORD.', { status: 500 });
      if (ok !== true) return adminChallenge();
      return env.ASSETS.fetch(new Request(new URL('/admin.html', url), request));
    }
    // html_handling = "none" nên "/" không tự ra index.html; phục vụ tường minh.
    if (url.pathname === '/') return env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
    return env.ASSETS.fetch(request);
  },
};
