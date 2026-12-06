"use client";

import { createContext, useEffect, useState } from "react";
import { load, save } from "@/lib/storage";
import { getProductById } from "@/data/products";

export const CartContext = createContext(null);

const CART_KEY = "keyzone_cart";
const NOTE_KEY = "keyzone_cart_note";

export function CartProvider({ children }) {
  // items: [{ productId, quantity }]. Chỉ lưu id + số lượng (giống backend),
  // thông tin sản phẩm tra lại từ danh sách sản phẩm khi cần.
  const [items, setItems] = useState([]);
  const [note, setNote] = useState("");
  // Chưa đọc xong localStorage thì không được ghi, nếu không [] ban đầu sẽ đè mất giỏ cũ.
  const [hydrated, setHydrated] = useState(false);

  // Đọc localStorage SAU khi mount. Render đầu tiên (server và client) đều là giỏ rỗng
  // nên HTML khớp nhau, tránh hydration mismatch.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- đồng bộ từ hệ thống ngoài (localStorage) lúc mount */
    setItems(load(CART_KEY, []));
    setNote(load(NOTE_KEY, ""));
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    save(CART_KEY, items);
    save(NOTE_KEY, note);
  }, [items, note, hydrated]);

  // Trả về true nếu thêm được. Không thêm khi: sản phẩm "Liên hệ" (price null), hết hàng,
  // hoặc trong giỏ đã đủ số lượng tồn kho (trả true lúc đó thì giao diện báo "đã thêm" sai).
  function addItem(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product || product.price == null || product.stockQuantity <= 0) return false;
    const inCart = items.find((i) => i.productId === productId)?.quantity ?? 0;
    if (inCart >= product.stockQuantity) return false;

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stockQuantity) }
            : i,
        );
      }
      return [...prev, { productId, quantity: Math.min(quantity, product.stockQuantity) }];
    });
    return true;
  }

  // Chặn trong khoảng 1..tồn kho, không chỉ dựa vào giới hạn của QuantityInput trên giao diện.
  function updateQuantity(productId, quantity) {
    const product = getProductById(productId);
    if (!product || quantity < 1) return;
    const safe = Math.min(quantity, product.stockQuantity);
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: safe } : i)));
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clear() {
    setItems([]);
    setNote("");
  }

  // Giá trị dẫn xuất: TÍNH từ items mỗi lần render, không lưu state riêng
  // (lưu thêm sẽ có 2 nguồn sự thật và dễ lệch nhau).
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => {
    const product = getProductById(i.productId);
    return sum + (product?.price ?? 0) * i.quantity;
  }, 0);

  const value = {
    items,
    note,
    setNote,
    hydrated,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    totalQuantity,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
