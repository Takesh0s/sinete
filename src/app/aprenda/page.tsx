import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Aprenda" };

export default function LearnPage() {
  return (
    <ComingSoon
      eyebrow="Aprenda"
      title="Do primeiro passo ao seu próprio carimbo"
      intro="Guias curtos e práticos, escritos para o Brasil: orientação no hemisfério sul, etiqueta nas trilhas e como esculpir um carimbo com uma borracha escolar."
      items={[
        {
          icon: "caixa",
          title: "Como funciona o letterboxing",
          text: "Da pista ao registro duplo: tudo o que acontece numa busca.",
        },
        {
          icon: "passos",
          title: "Etiqueta do letterboxer",
          text: "Discrição, natureza intacta e como reesconder uma caixa.",
        },
        {
          icon: "bussola",
          title: "Bússola e rumos",
          text: "Seguir e medir rumos em graus, como nas pistas.",
        },
        {
          icon: "sol",
          title: "O norte pelo Sol, no hemisfério sul",
          text: "Aqui, ao meio-dia, o Sol fica ao norte — o contrário dos materiais dos EUA.",
        },
        {
          icon: "carimbo",
          title: "Esculpindo seu carimbo",
          text: "Borracha, goiva e a regra de ouro: o desenho sai espelhado.",
        },
        {
          icon: "livro",
          title: "Glossário",
          text: "As palavras da trilha: sinetar, nome de trilha, carona, caixa bônus e mais.",
        },
      ]}
    />
  );
}
