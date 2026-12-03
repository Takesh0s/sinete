import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Comunidade" };

export default function CommunityPage() {
  return (
    <ComingSoon
      eyebrow="Comunidade"
      title="Encontros, fórum e trocas por correio"
      intro="O lugar para conhecer outros letterboxers, tirar dúvidas e trocar impressões de carimbos — pessoalmente ou pelo correio."
      items={[
        {
          icon: "calendario",
          title: "Encontros",
          text: "Eventos com mesa de trocas, caixas temporárias e um carimbo exclusivo para quem participar.",
        },
        {
          icon: "grupo",
          title: "Fórum",
          text: "Conversas da trilha por categoria e região, sem spoilers e com moderação.",
        },
        {
          icon: "envelope",
          title: "Trocas por correio",
          text: "Rodas de troca e trocas temáticas, com o endereço de cada pessoa protegido.",
        },
        {
          icon: "troca",
          title: "Caronas",
          text: "O diário de viagem das caixas que passam de mão em mão.",
        },
        {
          icon: "cadeado",
          title: "Mensagens",
          text: "Conversas privadas sobre uma caixa, com denúncia e bloqueio a um toque.",
        },
      ]}
    />
  );
}
