# Plan: Hiện thực frontend KeyZone (6 trang) theo từng phần

## Context
Frontend (`frontend/`) hiện chỉ có `layout.js`, `globals.css`, `lib/api.js`; toàn bộ skeleton cũ đã bị xóa. Figma có 6 frame (1888px, desktop): Homepage 2:2, Product Detail 2:1713, Cart 2:2807, Payment 2:3453, Sign in 2:3667, Sign up 2:3871. Người dùng cần dự án chạy được và hiểu rõ code để phỏng vấn ngày mai, nên làm **từng phần nhỏ, giải thích sau mỗi phần**, chờ user nói "tiếp".

Stack (theo `docs/PLAN.md`): Next.js 16 App Router, JS thuần, Tailwind 4, antd 6, React Hooks + Context. Không Redux/SWR.
Phạm vi: **dữ liệu giả + Context + localStorage** (Phase 0-4 của PLAN.md). Chưa nối API thật vì backend còn lỗi (không CORS, token ở header, cart/order thiếu auth, `updateQuantity`/`newOrder` bug). Nối API là bước sau, ngoài plan này.

Màu (từ Figma): xanh brand `#3a7d3f`, vàng `#f5b82e` (nút tìm, badge), đỏ cam `#d93f2b` (Thanh toán), panel tối `#3a3b45`, nền xám nhạt `#f4f4f2`. Font Be Vietnam Pro (hỗ trợ tiếng Việt).

## Thứ tự thực hiện (mỗi mục = 1 lượt, giải thích xong mới sang mục sau)

### Phần 1: Nền tảng
- `src/app/globals.css`: `@theme` màu + font (một nguồn màu cho Tailwind).
- `src/theme/antdTheme.js`: token antd cùng màu.
- `src/lib/format.js`: `formatPrice(n)` → "3.090.000 ₫", `null` → "Liên hệ".
- `src/lib/storage.js`: `load/save/remove` bọc localStorage, an toàn SSR.
- Sửa `src/app/layout.js`: font Be Vietnam Pro, `ConfigProvider` (cần client component `Providers`), đổi metadata.

### Phần 2: Dữ liệu giả
- `src/data/products.js`: 18 sản phẩm như Figma. Field backend: `productId, name, description, price, stockQuantity, isActive`; field chỉ frontend: `brand, layout, connection, color, colorName, switchName, sku, specs[]`. `price: null` cho 2 sản phẩm "Liên hệ". Export `brands, layouts, connectionTypes, priceRanges`. Quy ước lọc kết nối: "Wireless" = chuỗi `connection` có chữ "Wireless"; "Wired" = **không** có chữ "Wireless" (chỉ có dây), vì bàn phím không dây cũng có cổng Wired. Khoảng giá: `min <= price < max`, giá `null` không thuộc khoảng nào.
- `src/data/locations.js`: tỉnh → quận → phường cho 3 select phụ thuộc.

### Phần 3: State (Context)
- `src/context/CartContext.js`: `items` = `[{productId, quantity}]`; `addItem`, `updateQuantity`, `removeItem`, `clear`; `totalQuantity`, `totalPrice` **tính từ items, không lưu state**. Đọc localStorage trong `useEffect` (tránh hydration mismatch), ghi khi items đổi.
- `src/context/AuthContext.js`: `user`, `login`, `logout`; mock (lưu user vào localStorage); đọc ở `useEffect`.
- `src/hooks/useCart.js`, `useAuth.js`: `useContext` + báo lỗi nếu quên Provider.
- `addItem` trả `false` khi không thêm được (giá `null`, hết hàng, hoặc đã đủ tồn kho); `updateQuantity` chặn trong khoảng 1..tồn kho.
- Bọc Provider trong `layout.js`.

### Phần 4: Component chung + layout
- Sửa `Providers.js`: bọc thêm `<App>` của antd. Thông báo dùng `const { message } = App.useApp()`, **không** gọi tĩnh `message.success` (bản tĩnh không nhận theme, có cảnh báo ở antd v6).
- `common/`: `PriceText` (giá xanh đậm), `QuantityInput` (− số +, min 1, max = tồn kho), `EmptyState`, `LoadingState`, `ErrorState`, `ProductImage` (hình bàn phím vẽ bằng CSS theo `color`, thay ảnh thật vì Figma chỉ có ảnh minh họa).
- `layout/Header.js`: nền xanh, logo KeyZone, `SearchBar`, nút Giỏ hàng + badge vàng (`totalQuantity`), nút Đăng nhập / tên user + Đăng xuất.
- `layout/SearchBar.js`: submit → `router.push('/?q=...')`.
- `layout/Breadcrumb.js`: nhận mảng `[{label, href}]`, mục cuối đậm.
- `layout/AuthLayout.js` + `AuthTabs.js`: khung 2 cột (panel tối trái, form phải), tab Đăng nhập | Đăng ký là `Link`.
- `layout/MinimalHeader.js`: chỉ logo (cho Payment).
- `(public)/layout.js` (Header + container 1200px), `(payment)/layout.js` (MinimalHeader).

### Phần 5: Các trang (mỗi trang 1 lượt)

**5.1 Sign in `/signin`** (`SignInForm.js`, antd `Form`)
- Field: "Email hoặc số điện thoại" (rule required), "Mật khẩu" (`Input.Password`, min 8 như backend), checkbox "Ghi nhớ đăng nhập", link "Quên mật khẩu?" (chỉ hiện, không làm), nút ĐĂNG NHẬP, link "Đăng ký ngay".
- Submit: gọi `login` mock → `router.push('/')`, `message.success` (lấy từ `App.useApp()`).

**5.2 Sign up `/signup`** (`SignUpForm.js`)
- Mở frame Figma 2:3871 trước khi làm để bám đúng thiết kế. Dự kiến dựng theo Sign in + backend: họ tên (3-30 ký tự), email, số điện thoại, mật khẩu (min 8), nhập lại mật khẩu (rule `validator` so khớp), checkbox điều khoản (bắt buộc).
- Submit giống 5.1.

**5.3 Homepage `/`**
- Component: `FilterBar` (4 dropdown antd: Hãng, Giá, Loại kết nối, Layout), `SortBar` ("Sắp xếp:" Tên A→Z, Z→A, Giá tăng, Giá giảm, Hàng mới + "N sản phẩm"), `ProductCard` (ảnh, tên 2 dòng, giá; click → `/products/[id]`), `ProductGrid` (5 cột, viền kẻ), antd `Pagination` (15/trang, căn phải).
- `page.js` là **server component**: `const { q } = await searchParams` (Next 15/16: `searchParams` là Promise) rồi truyền `q` cho client component `ProductListing` (không cần `useSearchParams` + `Suspense`).
- State trong `ProductListing`: `filters`, `sort` (mặc định **"Hàng mới"** như Figma), `page`. Danh sách hiển thị **tính ra** bằng `filter → sort → slice`, không lưu state. Đổi filter/sort/q thì `page` về 1. Rỗng → `EmptyState`.
- Phân trang **10 sản phẩm/trang** (2 hàng × 5 cột → 2 trang). Cố ý khác Figma (Figma hiện 18 sp/trang) để phân trang thực sự hoạt động.
- "Giá: Liên hệ" luôn xếp cuối khi sort theo giá.

**5.4 Product Detail `/products/[id]`**
- `page.js` là **server component**: `const { id } = await params` (Promise), `getProductById(id)`, không có → `notFound()`. Truyền `product` xuống các client component (`Gallery`, `ProductInfo`). Server lấy dữ liệu, client lo tương tác.
- `Breadcrumb` (Trang chủ > Bàn phím cơ > Hãng > Tên).
- `Gallery`: ảnh lớn + nút trước/sau + 5 thumbnail, state `activeIndex`.
- `ProductInfo` (client): tên, "Thương hiệu / SKU", giá lớn xanh, Màu sắc, Switch (chữ thường, không picker), `QuantityInput` (max = stockQuantity), nút MUA NGAY (thêm giỏ + sang `/cart`) và THÊM VÀO GIỎ (thêm + `message` từ `App.useApp()`, báo lỗi nếu `addItem` trả `false`). Giá null → ẩn nút, hiện "Liên hệ".
- `SpecList`: danh sách icon check xanh dưới gallery.
- id không tồn tại → `notFound()` (trang 404 của Next; có thể thêm `not-found.js` riêng).
- Bỏ nút "So sánh" (ngoài phạm vi).

**5.5 Cart `/cart`**
- `Breadcrumb`, tiêu đề "Giỏ hàng".
- `CartItemRow`: nút ×, ảnh, tên, màu/switch, SKU, bảo hành, giá, `QuantityInput`. Join `items` với `products` theo `productId` (backend cart chỉ trả productId + quantity).
- Ô "Ghi chú đơn hàng" (antd `Input.TextArea`, lưu vào state/localStorage để Payment dùng).
- `CartSummary` (card xám bên phải): TỔNG CỘNG + ghi chú phí vận chuyển + nút đỏ "Thanh toán" → `/payment`. Giỏ rỗng → `EmptyState` + nút về trang chủ.

**5.6 Payment `/payment`**
- Layout 2 cột: trái (form + vận chuyển + thanh toán), phải xám (`OrderSummary`).
- `ShippingForm` (antd `Form`): email, họ tên, SĐT (regex 10 số), Tỉnh → Quận → Phường (select phụ thuộc từ `locations.js`: lấy giá trị đang chọn bằng `Form.useWatch`; quận/phường `disabled` khi chưa chọn cấp trên, như Figma tô xám; đổi tỉnh thì reset quận/phường bằng `form.setFieldsValue`), số nhà/tên đường, ghi chú.
- `initialValues`: ghi chú lấy từ giỏ (`note`), email/họ tên lấy từ `user` nếu đã đăng nhập.
- `ShippingMethod`: khung xanh nhạt "Vui lòng nhập thông tin giao hàng" → hiện thông báo giao hàng sau khi chọn đủ địa chỉ (đọc bằng `Form.useWatch`).
- `PaymentMethod`: 2 radio MoMo / COD (antd `Radio.Group`), mặc định COD.
- `OrderSummary`: danh sách sản phẩm (badge số lượng), tạm tính, phí vận chuyển "-", tổng cộng, link "Quay về giỏ hàng", nút ĐẶT HÀNG.
- Submit: validate → `setOrdered(true)` → `clear()` giỏ → màn hình thành công (state `ordered` trong cùng trang) → link về trang chủ.
- Giỏ rỗng → redirect `/cart`, **chỉ khi** `hydrated && items.length === 0 && !ordered`. Thiếu `hydrated` thì refresh trang bị đá về `/cart` (render đầu giỏ luôn rỗng); thiếu `!ordered` thì `clear()` xong bị chuyển trang trước khi thấy màn hình thành công.
- Chú ý: backend `orderSchema` hiện lệch (vẫn là schema sản phẩm), nên chưa gọi `POST /orders`.

## Files tạo/sửa
Sửa: `src/app/layout.js`, `src/app/globals.css`. Giữ nguyên: `src/lib/api.js` (dùng khi nối API sau).
Tạo: theo cấu trúc `docs/PLAN.md` (`theme/`, `lib/`, `data/`, `context/`, `hooks/`, `components/{layout,auth,product,cart,payment,common}`, `app/(public)/…`, `app/(payment)/…`).

## Verification
Sau mỗi phần: `npm run lint`. Sau phần 4-5: `npm run dev` (cổng 3001), mở từng route so với screenshot Figma. Kiểm tra: thêm giỏ từ Home/Detail → badge Header cập nhật và sống qua refresh; filter/sort/phân trang đúng; form báo lỗi validate; id sản phẩm sai ra trạng thái rỗng. Cuối cùng `npm run build` phải pass.

## Lưu ý phỏng vấn (cập nhật sau mỗi phần)

### Phần 1: Nền tảng
- **Vì sao có `Providers.js` riêng?** `layout.js` là server component, không dùng được Context hay `ConfigProvider` (cần React Context, chỉ chạy ở client). Tách một client component (`"use client"`) rồi bọc `{children}`; phần `children` vẫn là server component.
- **Vì sao màu khai báo 2 nơi (`@theme` và `antdTheme.js`)?** Tailwind dùng class, antd dùng token JS nên không đọc chung được. Giữ hai nơi đồng bộ, ghi chú trong code.
- **Vì sao `storage.js` kiểm tra `typeof window` và `try/catch`?** Server không có `window`; `JSON.parse` có thể ném lỗi khi dữ liệu hỏng.
- **Vì sao dùng `Intl.NumberFormat("vi-VN")` thay vì tự chèn dấu chấm?** Dùng sẵn chuẩn của trình duyệt, ít lỗi hơn.

### Phần 2: Dữ liệu giả
- **Vì sao `price: null` thay vì chuỗi "Liên hệ"?** Lưu dữ liệu thô, định dạng lúc hiển thị. Chuỗi làm sắp xếp (`a.price - b.price` ra `NaN`), lọc khoảng giá và tính tổng giỏ sai; `null` xử lý được ở một chỗ. Chữ "Liên hệ" là việc của `formatPrice`.
- **Field nào khớp backend, field nào chỉ có ở frontend?** Khớp: `productId, name, description, price, stockQuantity, isActive`. Chỉ frontend: `brand, layout, connection, color, switchName, sku, specs` (backend chưa có cột). Khi nối API chỉ phải đổi nguồn dữ liệu.
- **Vì sao `brands` tính từ dữ liệu bằng `new Set`?** Không bao giờ lệch với danh sách sản phẩm.
- **Vì sao `getProductById` ép `Number(id)`?** Id lấy từ URL là chuỗi, `productId` là số.

### Phần 3: State (Context)
- **Hydration mismatch là gì, tránh thế nào?** Server không có `localStorage` nên render giỏ rỗng; nếu client đọc ngay ở lần render đầu, HTML khác server và React báo lỗi. Render đầu để rỗng, đọc `localStorage` trong `useEffect` sau khi mount.
- **Cờ `hydrated` để làm gì?** Effect ghi `localStorage` cũng chạy ở lần mount đầu với `items = []`, sẽ đè mất giỏ cũ trước khi kịp đọc. Chỉ ghi khi `hydrated` là true. Bỏ cờ này thì refresh trang là mất giỏ hàng.
- **Vì sao `totalQuantity`/`totalPrice` không lưu state?** State dẫn xuất: tính từ `items` mỗi lần render. Lưu thêm là hai nguồn sự thật, dễ lệch.
- **Vì sao `items` chỉ lưu `{productId, quantity}`?** Giống backend (cart chỉ trả productId + quantity); tên và giá tra lại theo id, nên giá không bị cũ.
- **Vì sao tắt rule `react-hooks/set-state-in-effect`?** Effect đang đồng bộ từ hệ thống ngoài (localStorage) lúc mount, trường hợp hợp lệ. Cách sạch hơn là `useSyncExternalStore` nhưng phức tạp hơn.
- **Context vs props drilling?** Giỏ hàng cần ở Header, Detail, Cart, Payment; Context tránh truyền props qua nhiều tầng. Nhược điểm: mọi consumer render lại khi value đổi.
- **`addItem` trả `true/false` để làm gì?** Từ chối sản phẩm giá `null` hoặc hết hàng, chặn số lượng ở tồn kho; giao diện dựa vào giá trị trả về để báo thành công hoặc lỗi.
- **Có cần `useMemo`/`useCallback` cho value của Context không?** `next.config.mjs` bật `reactCompiler: true`: React Compiler tự memo hóa, nên không viết tay.
- **Hạn chế cần chủ động nói:** đăng nhập giả không kiểm tra mật khẩu; giỏ hàng gắn với trình duyệt (localStorage), không gắn với user, đăng xuất không xóa giỏ; không đồng bộ giữa các tab.
- **Vì sao `addItem` trả `false` cả khi đã đủ tồn kho?** Nếu trả `true` mà số lượng không đổi, giao diện sẽ báo "đã thêm" sai.
- **Đăng nhập hiện là giả; khi nối backend?** Token nằm ở header `Authorization` (không phải body), cần CORS expose header đó và lưu token trong `AuthContext`.

### Còn lại (sẽ giải thích khi làm)
Route group `(public)`/`(payment)`; client vs server component (`page.js` server đọc `params`/`searchParams` là Promise, component con client); `App.useApp()` thay `message` tĩnh; select phụ thuộc (tỉnh → quận → phường); derive `filter → sort → slice` cho trang chủ; vì sao chưa nối API (CORS, token ở header, bug cart/order phía backend).
