// Dữ liệu giả (Phase 3). Field khớp backend: productId, name, description, price,
// stockQuantity, isActive. Field chỉ có ở frontend: brand, layout, connection, color,
// colorName, switchName, sku, specs.

const WIRELESS = "Wireless 2.4GHz, Bluetooth 5.1, Wired USB-C";
const TRI = "Wireless 2.4GHz, Bluetooth, Wired";

// Danh sách thô: mỗi dòng là một mảng, thứ tự cột khai báo ở hàm map bên dưới
const raw = [
  ["NuPhy", "Bàn phím cơ không dây NuPhy Air75 V2 RGB Hotswap (Nuphy Sw)", 3090000, "75%", WIRELESS, "#d8d8d0", "Ionic White", "Red"],
  ["NuPhy", "Bàn phím cơ không dây NuPhy Air75 V2 Lunar Gray RGB", 2590000, "75%", WIRELESS, "#9a9ca0", "Lunar Gray", "Red"],
  ["NuPhy", "Bàn phím cơ không dây NuPhy Air65 V3 RGB Hotswap", 3390000, "65%", WIRELESS, "#d8d8d0", "Ionic White", "Brown"],
  ["NuPhy", "Bàn phím cơ không dây NuPhy Air96 V3 RGB Hotswap", 3690000, "96%", WIRELESS, "#222426", "Black", "Red"],
  ["NuPhy", "Bàn phím cơ không dây NuPhy Air100 V3 RGB Hotswap", 3990000, "100%", WIRELESS, "#e6e6e0", "White", "Blue"],
  ["AULA", "Bàn phím cơ AULA F75 Rainbow Led Hotswap", 790000, "75%", TRI, "#8fb8e0", "Blue", "Reaper"],
  ["Dareu", "Bàn phím cơ không dây Dareu FLEX 75 RGB Hotswap", 790000, "75%", TRI, "#222426", "Black", "Dareu Sw"],
  ["Dareu", "Bàn phím cơ DAREU EK1280X Black Grey Multi LED", 890000, "100%", "Wired USB-C", "#9a9ca0", "Black Grey", "D Sw"],
  ["AKKO", "Bàn phím cơ không dây AKKO 3108RF V3 Hotswap", 1290000, "100%", "Wireless 2.4GHz, Wired USB-C", "#222426", "Black", "Cream Yellow"],
  ["Dareu", "Bàn phím cơ không dây Dareu EK87 Pro Triple Mode Black", 1490000, "TKL", TRI, "#222426", "Black", "Dareu Sw"],
  ["AULA", "Bàn phím cơ không dây AULA F75 RGB Hotswap (Leobog Sw)", 1390000, "75%", TRI, "#9a9ca0", "Gray", "Leobog"],
  ["Dareu", "Bàn phím cơ không dây Dareu EK106 Pro Triple Mode Haze", 1690000, "100%", TRI, "#a8cfe8", "Haze Blue", "Dareu Sw"],
  ["ASUS", "Bàn phím cơ không dây ASUS Azoth Extreme Edition 20", null, "75%", TRI, "#222426", "Black", "ROG NX"],
  ["MSI", "Bàn phím cơ không dây TKL MSI FORGE TKL WIRELESS", null, "TKL", "Wireless 2.4GHz, Wired USB-C", "#7b6fd0", "Purple", "Red"],
  ["ATK", "Bàn phím cơ không dây ATK A87 Pro RGB Hotswap", 1690000, "TKL", TRI, "#7b6fd0", "Purple", "Magnetic"],
  ["Razer", "Bàn phím cơ Razer Reclusa X Mini 65% RZ03-05980100-R3M1", 1890000, "65%", "Wired USB-C", "#e8a3b8", "Pink", "Linear"],
  ["NuPhy", "Bàn phím cơ không dây NuPhy Node75 High Profile", 2490000, "75%", WIRELESS, "#9dba94", "Sage Green", "Brown"],
  ["NuPhy", "Bàn phím cơ không dây NuPhy Kick75 Hybrid High Profile", 2590000, "75%", WIRELESS, "#d8d8d0", "Ionic White", "Red"],
];

export const products = raw.map(
  ([brand, name, price, layout, connection, color, colorName, switchName], i) => ({
    productId: i + 1,
    name,
    description: name,
    price, // null = "Liên hệ"
    stockQuantity: price == null ? 0 : 10,
    isActive: true,
    brand,
    layout,
    connection,
    color,
    colorName,
    switchName,
    sku: `KZ-${String(i + 1).padStart(3, "0")}`,
    specs: [
      "Loại bàn phím: Bàn phím cơ",
      `Layout bàn phím: ${layout}`,
      `Chuẩn kết nối: ${connection}`,
      "Chất liệu: Khung nhôm CNC, đế nhựa ABS",
      "Phần mềm: VIA Launcher",
      "Hệ điều hành hỗ trợ: Windows 10/11, macOS, Linux, iOS/iPadOS, Android",
      "Thời gian bảo hành: 12 tháng chính hãng",
    ],
    createdAt: i, // số lớn = mới hơn, dùng cho sắp xếp "Hàng mới"
  }),
);

// Giá trị cho các dropdown lọc: lấy từ chính dữ liệu để không lệch
export const brands = [...new Set(products.map((p) => p.brand))];
export const layouts = ["65%", "75%", "TKL", "96%", "100%"];
export const connectionTypes = ["Wireless", "Wired"];
export const priceRanges = [
  { label: "Dưới 1 triệu", min: 0, max: 1_000_000 },
  { label: "1 - 2 triệu", min: 1_000_000, max: 2_000_000 },
  { label: "2 - 3 triệu", min: 2_000_000, max: 3_000_000 },
  { label: "Trên 3 triệu", min: 3_000_000, max: Infinity },
];

export function getProductById(id) {
  return products.find((p) => p.productId === Number(id));
}
