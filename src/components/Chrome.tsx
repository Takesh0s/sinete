"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client-api";
import { initials } from "@/lib/format";
import { ButtonLink } from "./Button";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export interface ChromeUser {
  trailName: string;
  slug: string;
}

const LINKS = [
  { href: "/explorar", label: "Explorar", match: ["/explorar", "/caixa"] },
  { href: "/comunidade", label: "Comunidade", match: ["/comunidade"] },
  { href: "/aprenda", label: "Aprenda", match: ["/aprenda"] },
  { href: "/clubes", label: "Clubes", match: ["/clubes"] },
];

const TABS: { href: string; label: string; icon: IconName; match: string[] }[] = [
  { href: "/", label: "Início", icon: "casa", match: ["/"] },
  { href: "/explorar", label: "Explorar", icon: "mapa", match: ["/explorar", "/caixa"] },
  { href: "/comunidade", label: "Comunidade", icon: "grupo", match: ["/comunidade", "/clubes"] },
  { href: "/aprenda", label: "Aprenda", icon: "bussola", match: ["/aprenda"] },
  { href: "/livro", label: "Meu livro", icon: "livro", match: ["/livro", "/u/"] },
];

/** Inner screens on mobile use the "Interna" app bar: back arrow + title. */
function innerScreen(path: string): { title: string; back: string; focus: boolean } | null {
  if (/^\/caixa\/[^/]+\/sinetar/.test(path))
    return { title: "Sinetar caixa", back: path.replace(/\/sinetar.*/, ""), focus: true };
  if (path.startsWith("/caixa/")) return { title: "Caixa", back: "/explorar", focus: false };
  if (path.startsWith("/plantar"))
    return { title: "Plantar caixa", back: "/explorar", focus: true };
  if (path.startsWith("/criar-conta")) return { title: "Criar conta", back: "/", focus: true };
  if (path.startsWith("/entrar")) return { title: "Entrar", back: "/", focus: true };
  if (path.startsWith("/livro")) return { title: "Meu livro", back: "/", focus: false };
  if (path.startsWith("/u/"))
    return { title: "Livro de registro", back: "/explorar", focus: false };
  return null;
}

const isActive = (path: string, match: string[]) =>
  match.some((m) =>
    m === "/"
      ? path === "/"
      : path === m || path.startsWith(m.endsWith("/") ? m : m + "/") || path.startsWith(m + "?"),
  );

/** Avatar button with the account menu. Re-mounted on navigation (see `key`), which closes it. */
function UserMenu({ user }: { user: ChromeUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  async function logout() {
    await api("POST", "/auth/logout").catch(() => null);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="user-menu" ref={ref}>
      <button
        type="button"
        className="avatar avatar--button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu de ${user.trailName}`}
        onClick={() => setOpen((v) => !v)}
      >
        {initials(user.trailName)}
      </button>
      {open && (
        <div className="user-menu__panel" role="menu">
          <p className="user-menu__name">
            <span className="strong">{user.trailName}</span>
            <span className="small muted">Nome de trilha</span>
          </p>
          <Link href="/livro" role="menuitem" className="user-menu__item">
            <Icon name="livro" /> Meu livro
          </Link>
          <Link href="/plantar" role="menuitem" className="user-menu__item">
            <Icon name="mais" /> Plantar caixa
          </Link>
          <ThemeToggle className="user-menu__item" />
          <button type="button" role="menuitem" className="user-menu__item" onClick={logout}>
            <Icon name="sair" /> Sair
          </button>
        </div>
      )}
    </div>
  );
}

export function Chrome({ user, signupsOpen }: { user: ChromeUser | null; signupsOpen: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const inner = innerScreen(pathname);

  // Screens with their own bottom action bar hide the tab bar (see Sinetar/Plantar in the mobile design).
  useEffect(() => {
    document.body.dataset.focus = inner?.focus ? "true" : "false";
  }, [inner?.focus]);

  return (
    <>
      <header className="site-header">
        {/* Desktop navigation */}
        <div className="container site-header__desktop">
          <Link href="/" aria-label="Sinete — página inicial">
            <Logo />
          </Link>
          <nav aria-label="Principal" className="site-nav">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={
                  isActive(pathname, l.match) ? "site-nav__link is-active" : "site-nav__link"
                }
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="site-header__actions">
            {user ? (
              <>
                <ButtonLink href="/plantar" variant="secondary" size="sm" icon="mais">
                  Plantar caixa
                </ButtonLink>
                <UserMenu key={pathname} user={user} />
              </>
            ) : (
              <>
                <ButtonLink href="/entrar" variant="ghost" size="sm">
                  Entrar
                </ButtonLink>
                {signupsOpen && (
                  <ButtonLink href="/criar-conta" variant="primary" size="sm">
                    Criar conta
                  </ButtonLink>
                )}
              </>
            )}
          </div>
        </div>

        {/* Mobile app bar */}
        <div className="app-bar">
          {inner ? (
            <>
              <button
                type="button"
                className="app-bar__icon"
                aria-label="Voltar"
                onClick={() =>
                  window.history.length > 1 ? router.back() : router.push(inner.back)
                }
              >
                <Icon name="voltar" size={24} />
              </button>
              <span className="app-bar__title">{inner.title}</span>
            </>
          ) : (
            <Link href="/" aria-label="Sinete — página inicial" className="app-bar__logo">
              <Logo size={32} />
            </Link>
          )}
          <span className="grow" />
          {user ? (
            <UserMenu key={pathname} user={user} />
          ) : (
            !inner?.focus && (
              <ButtonLink href="/entrar" variant="secondary" size="sm">
                Entrar
              </ButtonLink>
            )
          )}
        </div>
      </header>

      <nav className="tab-bar" aria-label="Seções">
        {TABS.map((t) => {
          const active = isActive(pathname, t.match);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={active ? "tab-bar__item is-active" : "tab-bar__item"}
              aria-current={active ? "page" : undefined}
            >
              <span className="tab-bar__icon">
                <Icon name={t.icon} size={22} />
              </span>
              <span>{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
