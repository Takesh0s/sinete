import Link from "next/link";
import { BoxCard } from "@/components/BoxCard";
import { ButtonLink } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";
import { MapIllustration, MapPin } from "@/components/MapIllustration";
import { Stamp } from "@/components/Stamp";
import { getCurrentUser } from "@/lib/auth/session";
import { formatCount } from "@/lib/format";
import { listRecentBoxes } from "@/server/boxes";
import { getSiteStats } from "@/server/stats";
import "@/styles/pages/home.css";

export const dynamic = "force-dynamic";

const STEPS: { n: string; title: string; text: string; icon: IconName }[] = [
  {
    n: "01",
    title: "Encontre uma pista",
    text: "Escolha uma caixa no mapa. A pista pode ter passos, rumos de bússola, marcos ou enigmas.",
    icon: "misterio",
  },
  {
    n: "02",
    title: "Siga a trilha",
    text: "Conte seus passos, ache o norte e procure com discrição. Deixe tudo como encontrou.",
    icon: "bussola",
  },
  {
    n: "03",
    title: "Sinete o livro",
    text: "Carimbe o livro da caixa com o seu carimbo e leve a imagem do carimbo dela no seu livro.",
    icon: "carimbo",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const [stats, recent] = await Promise.all([getSiteStats(), listRecentBoxes(user, 4)]);

  return (
    <>
      <section className="hero container">
        <div className="hero__copy">
          <p className="eyebrow">Letterboxing no Brasil</p>
          <h1 className="display">Toda caixa escondida guarda uma história.</h1>
          <p className="body-l muted">
            Siga pistas por parques e trilhas, encontre caixas escondidas e colecione carimbos
            feitos à mão no seu livro de registro. O Sinete reúne a comunidade brasileira de
            letterboxing.
          </p>
          <div className="hero__cta">
            <ButtonLink href="/explorar" icon="seta-direita">
              Explorar caixas
            </ButtonLink>
            <ButtonLink href="#como-funciona" variant="secondary">
              Como funciona
            </ButtonLink>
          </div>
          <dl className="hero__stats">
            <div>
              <dd>{formatCount(stats.boxes)}</dd>
              <dt className="mono-s muted">Caixas plantadas</dt>
            </div>
            <div>
              <dd>{formatCount(stats.states)}</dd>
              <dt className="mono-s muted">Estados</dt>
            </div>
            <div>
              <dd>{formatCount(stats.finds)}</dd>
              <dt className="mono-s muted">Carimbos sinetados</dt>
            </div>
          </dl>
        </div>

        <div className="hero__art" aria-hidden>
          <div className="hero__map">
            <MapIllustration />
            <span className="hero__pin" style={{ left: "31%", top: "44%" }}>
              <MapPin />
            </span>
            <span className="hero__pin" style={{ left: "64%", top: "36%" }}>
              <MapPin tone="found" />
            </span>
            <span className="hero__pin" style={{ left: "81%", top: "64%" }}>
              <MapPin />
            </span>
            <span className="hero__pin" style={{ left: "50%", top: "72%" }}>
              <MapPin selected />
            </span>
          </div>
          <span className="hero__stamp hero__stamp--a">
            <Stamp color="lacre" glyph="bussola" size={76} />
          </span>
          <span className="hero__stamp hero__stamp--b">
            <Stamp color="mata" glyph="passos" size={60} />
          </span>
          <div className="hero__clue">
            <p className="mono-s brand">Pista nº 3</p>
            <p className="mono">
              Do poste 14,
              <br />
              25 passos a 225°.
              <br />
              Olhe sob a raiz do ipê.
            </p>
          </div>
        </div>
      </section>

      <section className="band section" id="como-funciona">
        <div className="container stack" style={{ "--gap": "32px" } as React.CSSProperties}>
          <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
            <p className="eyebrow">Como funciona</p>
            <h2 className="h2">Três passos, um carimbo de cada vez</h2>
          </header>
          <ol className="how">
            {STEPS.map((s) => (
              <li key={s.n} className="how__card">
                <div className="row between">
                  <span className="how__n">{s.n}</span>
                  <span className="how__icon">
                    <Icon name={s.icon} size={24} />
                  </span>
                </div>
                <h3 className="h3">{s.title}</h3>
                <p className="small muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="section container stack"
        style={{ "--gap": "28px" } as React.CSSProperties}
      >
        <header className="row between" style={{ alignItems: "flex-end" }}>
          <div className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
            <p className="eyebrow">
              {user
                ? `Perto de você · ${user.city}${user.state ? `, ${user.state}` : ""}`
                : "Na comunidade"}
            </p>
            <h2 className="h2">Caixas recém-plantadas</h2>
          </div>
          <Link href="/explorar" className="strong row" style={{ whiteSpace: "nowrap" }}>
            Ver no mapa <Icon name="seta-direita" size={16} />
          </Link>
        </header>
        {recent.length ? (
          <div className="card-rail">
            {recent.map((box) => (
              <BoxCard key={box.slug} box={box} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p className="h3">Nenhuma caixa plantada ainda</p>
            <p>Seja a primeira pessoa a esconder uma caixa por aqui.</p>
            <ButtonLink href="/plantar" icon="mais">
              Plantar caixa
            </ButtonLink>
          </div>
        )}
      </section>

      <section className="container">
        <div className="clubs-banner">
          <div className="stack" style={{ "--gap": "12px" } as React.CSSProperties}>
            <p className="mono-s" style={{ color: "#d9867e" }}>
              Para clubes de Desbravadores
            </p>
            <h2 className="h2">Leve sua unidade para a trilha</h2>
            <p>
              Acompanhe os requisitos da especialidade de Letterboxing: caixas encontradas pela
              unidade, carimbos esculpidos e registros no site, tudo em um painel para conselheiros.
            </p>
          </div>
          <ButtonLink href="/clubes" icon="usuario">
            Conhecer a área de clubes
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
