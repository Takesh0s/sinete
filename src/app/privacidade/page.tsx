import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacidade" };

const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "O que coletamos",
    paragraphs: [
      "Nome de trilha, e-mail, senha (guardada só como hash Argon2id), cidade e, se você quiser, o nome do seu clube.",
      "Os registros que você faz: caixas que plantou, achados, tentativas, mensagens e notas. A nota de cada caixa é privada e só aparece como média.",
      "Não guardamos a posição exata de nenhuma caixa nem a sua: a localização do plantio é arredondada para cerca de 1 km no próprio aparelho.",
    ],
  },
  {
    title: "Para que usamos",
    paragraphs: [
      "Para manter sua conta, mostrar caixas perto da sua cidade e montar o seu livro de registro.",
      "Não vendemos dados, não exibimos anúncios e não criamos perfis de comportamento.",
    ],
  },
  {
    title: "Quem vê o quê",
    paragraphs: [
      "Seu e-mail nunca aparece no site. Seu livro de registro começa particular: só você decide torná-lo público.",
      "Caixas boca a boca não aparecem na busca, e caixas mistério nunca mostram cidade ou local.",
    ],
  },
  {
    title: "Crianças e adolescentes",
    paragraphs: [
      "O Sinete é para todas as idades e nasceu num clube de Desbravadores. Contas de menores de 18 anos vão exigir a confirmação de um responsável, que poderá acompanhar e gerenciar a conta. Até esse recurso existir, o cadastro aberto ao público não será lançado.",
    ],
  },
  {
    title: "Seus direitos",
    paragraphs: [
      "Pela LGPD, você pode pedir acesso, correção, exportação e exclusão dos seus dados, e revogar consentimentos. As opções de exportar e excluir a conta direto no site estão em desenvolvimento.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="container page">
      <article
        className="stack"
        style={{ maxInlineSize: "70ch", "--gap": "24px" } as React.CSSProperties}
      >
        <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
          <p className="eyebrow">Privacidade</p>
          <h1 className="h1">Como o Sinete cuida dos seus dados</h1>
          <p className="note">
            Versão preliminar: o Sinete ainda é um protótipo. Esta página será revisada antes do
            lançamento público, junto com o canal oficial para pedidos sobre dados pessoais.
          </p>
        </header>
        {SECTIONS.map((section) => (
          <section
            key={section.title}
            className="stack"
            style={{ "--gap": "8px" } as React.CSSProperties}
          >
            <h2 className="h2">{section.title}</h2>
            {section.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}
