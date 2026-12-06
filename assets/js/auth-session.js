/* Prototype-only persistent authentication session. Never stores passwords. */
(() => {
  const KEY = 'huna_auth_session_v1';
  const LEGACY_KEY = 'mira_logged_in';
  const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
  const read = () => {
    try {
      const session = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!session?.userId || !session.expiresAt || session.expiresAt <= Date.now()) {
        if (session) localStorage.removeItem(KEY);
        return null;
      }
      return session;
    } catch { return null; }
  };
  let current = read();
  function persist(session) {
    current = session;
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new CustomEvent('huna:auth', { detail: current }));
  }
  const profileKey = (userId) => `huna_profile_${String(userId).trim().toLowerCase()}`;
  function getProfile(userId) {
    try { return JSON.parse(localStorage.getItem(profileKey(userId)) || 'null'); } catch { return null; }
  }
  function saveProfile(userId, profile) {
    const id = String(userId).trim().toLowerCase();
    const safe = { userId: id, name: String(profile.name || '').trim(), email: String(profile.email || id).trim().toLowerCase(), phone: String(profile.phone || '').trim() };
    localStorage.setItem(profileKey(id), JSON.stringify(safe));
    if (current?.userId === id) { current = { ...current, ...safe, expiresAt: Date.now() + SESSION_MS }; localStorage.setItem(KEY, JSON.stringify(current)); window.dispatchEvent(new CustomEvent('huna:auth', { detail: current })); }
    return safe;
  }
  function login(user = {}) {
    const now = Date.now();
    const userId = String(user.userId || user.email || '').trim().toLowerCase();
    const profile = getProfile(userId) || saveProfile(userId, { name: user.name || '', email: user.email || userId, phone: user.phone || '' });
    const session = {
      userId,
      loggedIn: true,
      loggedInAt: current?.loggedInAt || now,
      expiresAt: now + SESSION_MS,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
    };
    persist(session);
    localStorage.removeItem(LEGACY_KEY);
    return session;
  }
  function renew() {
    if (!current) return null;
    if (current.expiresAt <= Date.now()) { logout(); return null; }
    current = { ...current, expiresAt: Date.now() + SESSION_MS };
    localStorage.setItem(KEY, JSON.stringify(current));
    return current;
  }
  function logout() {
    persist(null);
    localStorage.removeItem(LEGACY_KEY);
  }
  function getAvatarInitials(name) {
    const words = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '';
    if (words.length === 1) return Array.from(words[0])[0].toLocaleUpperCase('vi-VN');
    return `${Array.from(words[0])[0]}${Array.from(words[words.length - 1])[0]}`.toLocaleUpperCase('vi-VN');
  }
  window.HunaAuth = { current: () => current, login, logout, renew, isAuthenticated: () => !!current, getProfile, saveProfile, getAvatarInitials };
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    current = read();
    window.dispatchEvent(new CustomEvent('huna:auth', { detail: current }));
  });
  window.addEventListener('focus', renew);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renew(); });
  ['pointerdown', 'keydown', 'scroll'].forEach((eventName) => {
    let lastRenew = 0;
    window.addEventListener(eventName, () => {
      if (Date.now() - lastRenew < 60 * 60 * 1000) return;
      lastRenew = Date.now(); renew();
    }, { passive: true });
  });
})();
