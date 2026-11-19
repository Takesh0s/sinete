import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sinete — letterboxing no Brasil",
  description: "A comunidade brasileira de letterboxing.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
