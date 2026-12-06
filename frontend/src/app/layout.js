import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Be_Vietnam_Pro } from "next/font/google";
import Providers from "@/components/common/Providers";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "KeyZone - Bàn phím cơ",
  description: "Cửa hàng bàn phím cơ KeyZone",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AntdRegistry>
          <Providers>{children}</Providers>
        </AntdRegistry>
      </body>
    </html>
  );
}
