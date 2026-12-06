// Bọc localStorage: an toàn khi chạy phía server (không có window) và khi JSON hỏng
export function load(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function remove(key) {
  window.localStorage.removeItem(key);
}
