import { ButtonLink } from "./Button";
import { Icon, type IconName } from "./Icon";
import { Stamp } from "./Stamp";
import "@/styles/pages/coming-soon.css";

/** Placeholder for areas designed in Figma that are scheduled for the next build stage. */
export function ComingSoon({
  eyebrow,
  title,
  intro,
  items,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  items: { icon: IconName; title: string; text: string }[];
}) {
  return (
    <div className="container page soon">
      <header className="soon__head">
        <div className="stack" style={{ "--gap": "12px" } as React.CSSProperties}>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="h1">{title}</h1>
          <p className="body-l muted">{intro}</p>
          <p>
            <span className="pill pill--warn">Em construção · próxima etapa</span>
          </p>
        </div>
        <Stamp color="mata" glyph="reparo" size={120} rotate={-6} />
      </header>
      <ul className="soon__list">
        {items.map((item) => (
          <li key={item.title} className="panel panel--soft panel--tight">
            <Icon name={item.icon} size={24} />
            <h2 className="h3">{item.title}</h2>
            <p className="small muted">{item.text}</p>
          </li>
        ))}
      </ul>
      <div>
        <ButtonLink href="/explorar" icon="seta-direita">
          Enquanto isso, explore as caixas
        </ButtonLink>
      </div>
    </div>
  );
}
