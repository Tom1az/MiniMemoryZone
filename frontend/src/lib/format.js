// 3090000 -> "3.090.000 ₫"; null -> "Liên hệ"
export function formatPrice(n) {
  if (n == null) return "Liên hệ";
  return new Intl.NumberFormat("vi-VN").format(n) + " ₫";
}
