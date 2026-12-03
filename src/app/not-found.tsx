import { ButtonLink } from "@/components/Button";
import { Stamp } from "@/components/Stamp";

export default function NotFound() {
  return (
    <div className="container page">
      <div className="empty" style={{ marginBlock: 48 }}>
        <Stamp color="tinta" glyph="misterio" size={96} rotate={-8} />
        <h1 className="h2" style={{ color: "var(--text-primary)" }}>
          Esta pista não leva a lugar nenhum
        </h1>
        <p>A página que você procura não existe, foi removida ou é um rascunho de outra pessoa.</p>
        <ButtonLink href="/explorar" icon="seta-direita">
          Voltar a explorar
        </ButtonLink>
      </div>
    </div>
  );
}
