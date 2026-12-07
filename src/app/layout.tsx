import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";
import "@/styles/shared.css";
import { Chrome } from "@/components/Chrome";
import { Footer } from "@/components/Footer";
import { signupsOpen } from "@/lib/features";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: { default: "Sinete — letterboxing no Brasil", template: "%s · Sinete" },
  description:
    "A comunidade brasileira de letterboxing. Siga pistas por parques e trilhas, encontre caixas escondidas e colecione carimbos feitos à mão.",
  applicationName: "Sinete",
  openGraph: { siteName: "Sinete", locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the layout paint under the notch / punch-hole; safe areas are then
  // respected with env(safe-area-inset-*) in the app bar and tab bar.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4ede0" },
    { media: "(prefers-color-scheme: dark)", color: "#141a21" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, store] = await Promise.all([getCurrentUser(), cookies()]);
  const saved = store.get("sinete_theme")?.value;
  const theme = saved === "light" || saved === "dark" ? saved : undefined;

  return (
    <html lang="pt-BR" data-theme={theme}>
      <body>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <Chrome
          user={user ? { trailName: user.trailName, slug: user.slug } : null}
          signupsOpen={signupsOpen()}
        />
        <main id="conteudo">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
