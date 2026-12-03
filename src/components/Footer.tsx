import Link from "next/link";
import { Emblem } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const COLUMNS = [
  {
    title: "Explorar",
    links: [
      ["Mapa de caixas", "/explorar"],
      ["Caixas novas", "/explorar?ordem=novas"],
      ["Séries", "/explorar?tipo=serie"],
      ["Caronas", "/explorar?tipo=carona"],
      ["Plantar caixa", "/plantar"],
    ],
  },
  {
    title: "Aprenda",
    links: [
      ["Como funciona", "/#como-funciona"],
      ["Etiqueta", "/aprenda"],
      ["Bússola e passos", "/aprenda"],
      ["Esculpir carimbos", "/aprenda"],
    ],
  },
  {
    title: "Comunidade",
    links: [
      ["Encontros", "/comunidade"],
      ["Fórum", "/comunidade"],
      ["Trocas por correio", "/comunidade"],
      ["Clubes de Desbravadores", "/clubes"],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <span className="logo">
              <Emblem size={40} />
              <span className="logo__word" style={{ fontSize: 28 }}>
                Sinete
              </span>
            </span>
            <p>
              A comunidade brasileira de letterboxing. Esconda caixas, siga pistas e colecione
              carimbos pelas trilhas do país.
            </p>
            <ThemeToggle />
          </div>
          <div className="site-footer__cols">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="label">{col.title}</h2>
                <ul>
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="site-footer__bottom mono-s">
          <span>
            © 2026 Sinete · Feito no Brasil · <Link href="/privacidade">Privacidade</Link>
          </span>
          <span>Deixe a trilha como encontrou — ou melhor.</span>
        </div>
      </div>
    </footer>
  );
}
