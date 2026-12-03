import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Clubes" };

export default function ClubsPage() {
  return (
    <ComingSoon
      eyebrow="Para clubes de Desbravadores"
      title="Leve sua unidade para a trilha"
      intro="Um painel para conselheiros acompanharem os requisitos das especialidades de Letterboxing: caixas achadas pela unidade, carimbos esculpidos e registros no site."
      items={[
        {
          icon: "grupo",
          title: "Progresso por desbravador",
          text: "Os cinco requisitos lado a lado, com aprovação do conselheiro.",
        },
        {
          icon: "caixa",
          title: "Requisito 5 automático",
          text: "Cada caixa que a unidade sinetar no Sinete já conta para as dez caixas.",
        },
        {
          icon: "calendario",
          title: "Planejar saídas",
          text: "Séries inteiras numa manhã, com os acompanhantes de 16 anos ou mais listados.",
        },
        {
          icon: "download",
          title: "Relatório para a Associação",
          text: "Exportação do progresso do clube para comprovar a especialidade.",
        },
      ]}
    />
  );
}
