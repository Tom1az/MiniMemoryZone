"use client";

import { createContext, useEffect, useState } from "react";
import { load, save, remove } from "@/lib/storage";

export const AuthContext = createContext(null);

const USER_KEY = "keyzone_user";

// Đăng nhập GIẢ: chỉ lưu thông tin user vào localStorage.
// Khi nối backend: login nhận token từ header "Authorization" và lưu thêm token ở đây.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- đồng bộ từ hệ thống ngoài (localStorage) lúc mount */
    setUser(load(USER_KEY, null));
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function login(userInfo) {
    setUser(userInfo);
    save(USER_KEY, userInfo);
  }

  function logout() {
    setUser(null);
    remove(USER_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, hydrated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
