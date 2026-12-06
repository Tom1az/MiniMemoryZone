"use client";

import { ConfigProvider } from "antd";
import { antdTheme } from "@/theme/antdTheme";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";

// Layout gốc là server component nên không dùng được Context/ConfigProvider trực tiếp:
// gom các provider vào một client component rồi bọc {children}.
export default function Providers({ children }) {
  return (
    <ConfigProvider theme={antdTheme}>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </ConfigProvider>
  );
}
