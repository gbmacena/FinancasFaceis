import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "FinançasFáceis",
  description:
    "Extrato mensal das suas entradas e gastos, com parcelas, gastos recorrentes, categorias e relatório para imprimir.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = { themeColor: "#c3d0c6" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body className="antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--color-tinta)",
              color: "var(--color-papel)",
              border: "2px solid var(--color-papel)",
              borderRadius: "var(--radius-peca)",
              fontFamily: "var(--font-sans)",
              fontSize: "1rem",
              fontWeight: 600,
            },
          }}
        />
      </body>
    </html>
  );
}
