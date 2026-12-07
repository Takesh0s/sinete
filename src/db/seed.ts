/**
 * Demo data: wipes the database and fills it with a small Brasília-centered
 * community so every screen has something real to show.
 *
 *   npm run db:seed
 *
 * Demo login → sabia@sinete.dev / trilha do cerrado
 */
import "dotenv/config";
import { sql } from "drizzle-orm";
import { hashPassword } from "@/lib/auth/password";
import type { Attribute, BoxType, HikeType, StampColor, StepKind } from "@/lib/domain";
import { slugify, toIsoDate } from "@/lib/format";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";
import { findCity } from "@/lib/geo";
import { connectionString, getDb, getPool } from "./index";
import { runScript } from "./run-script";
import { boxes, clueSteps, logs, series, users, wishlist } from "./schema";

export const DEMO_EMAIL = "sabia@sinete.dev";
export const DEMO_PASSWORD = "trilha do cerrado";

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
const dayAgo = (n: number) => toIsoDate(daysAgo(n));

type Step = [StepKind, string];
interface SeedBox {
  name: string;
  owner: string;
  type: BoxType;
  place: string;
  city: string;
  lat?: number;
  lng?: number;
  hike?: HikeType;
  km?: number;
  min?: number;
  dif: number;
  ter: number;
  color: StampColor;
  glyph: string;
  attrs?: Attribute[];
  size?: string;
  planted: number; // days ago
  intro?: string;
  hint?: string;
  steps: Step[];
  series?: [string, number];
  parent?: string;
  draft?: boolean;
}

const PEOPLE: [string, string, StampColor, string, string?][] = [
  ["Sabiá Curioso", "Brasília, DF", "tinta", "passos", "Clube Ipê do Cerrado"],
  ["Coruja Andarilha", "Brasília, DF", "lacre", "bussola"],
  ["Tatu Viajante", "Brasília, DF", "tinta", "passos"],
  ["Lobo-guará", "Brasília, DF", "mata", "pata"],
  ["Seriema Azul", "Brasília, DF", "mata", "sol"],
  ["Joaninha Urbana", "Brasília, DF", "lacre", "estrela"],
  ["Arara Azul", "Goiânia, GO", "tinta", "bandeira"],
  ["Quati Ligeiro", "Brasília, DF", "mata", "mapa"],
  ["Capivara Calma", "São Paulo, SP", "lacre", "livro"],
  ["Bem-te-vi", "Brasília, DF", "tinta", "sol"],
  ["Jabuti Paciente", "Anápolis, GO", "mata", "caixa"],
  ["Onça Pintada", "Brasília, DF", "lacre", "pata"],
  ["Tucano Risonho", "Brasília, DF", "tinta", "estrela"],
  ["Ema Veloz", "Pirenópolis, GO", "mata", "passos"],
];

const cerrado = (i: number, glyph: string, steps: Step[]): SeedBox => ({
  name: `Trilha do Cerrado ${i}/5`,
  owner: "Lobo-guará",
  type: "serie",
  place: "Parque Nacional de Brasília",
  city: "Brasília, DF",
  lat: -15.73 - i * 0.004,
  lng: -47.93 + i * 0.006,
  hike: "trilha",
  km: 4.8,
  min: 100,
  dif: 2,
  ter: 3,
  color: "mata",
  glyph,
  attrs: ["bussola"],
  size: "Média (pote 1 l)",
  planted: 95,
  intro:
    "Cinco caixas ao longo da trilha da Capivara. Leve água e protetor solar: quase não há sombra.",
  steps,
  series: ["Trilha do Cerrado", i],
});

const ipe = (
  i: number,
  name: string,
  color: StampColor,
  glyph: string,
  steps: Step[],
  extra: Partial<SeedBox> = {},
): SeedBox => ({
  name,
  owner: "Coruja Andarilha",
  type: "tradicional",
  place: "Parque da Cidade Sarah Kubitschek",
  city: "Brasília, DF",
  lat: -15.8 + i * 0.003,
  lng: -47.91 + i * 0.004,
  hike: "passeio",
  km: 1.2,
  min: 30,
  dif: 2,
  ter: 3,
  color,
  glyph,
  attrs: ["bussola", "criancas", "pets"],
  size: "Pequena (pote 500 ml)",
  planted: 63,
  steps,
  series: ["Ipês do Planalto", i],
  ...extra,
});

const BOXES: SeedBox[] = [
  ipe(1, "Ipê Roxo da Entrada", "lacre", "sol", [
    ["marco", "Entre pelo portão do estacionamento 9 e vá até o bebedouro de pedra."],
    ["rumo", "Do bebedouro, ande 30 passos a 90°."],
    ["texto", "Procure na base do ipê mais grosso, atrás da placa de identificação."],
  ]),
  ipe(
    2,
    "Caixa do Ipê Amarelo",
    "lacre",
    "bussola",
    [
      ["marco", "Comece no estacionamento 10, ao lado do quiosque azul."],
      ["marco", "Siga a pista de cooper no sentido horário até o poste de luz número 14."],
      ["rumo", "Do poste 14, ande 25 passos a 225°."],
      [
        "texto",
        "Você verá um ipê com uma raiz em forma de cadeira. A caixa está embaixo dela, coberta por folhas.",
      ],
    ],
    {
      intro:
        "Uma caixa pequena para começar no letterboxing. Leve um lápis, sua almofada de tinta e uma bússola simples. O ipê floresce em agosto, mas a caixa fica lá o ano todo.",
      hint: "A raiz parece uma cadeira virada para o lago.",
    },
  ),
  ipe(3, "Ipê Branco da Ponte", "mata", "passos", [
    ["marco", "Atravesse a ponte de madeira do lago menor."],
    ["passos", "Conte 40 passos pela margem, com a água à sua esquerda."],
    ["texto", "A caixa está dentro do tronco oco, na altura do joelho."],
  ]),
  ipe(4, "Ipê Rosa do Mirante", "tinta", "estrela", [
    ["marco", "Suba até o mirante de concreto perto do parque de diversões."],
    ["rumo", "Do último degrau, ande 18 passos a 310°."],
    ["texto", "Olhe embaixo da pedra chata encostada no ipê."],
  ]),
  ipe(5, "Ipê Verde do Lago", "lacre", "caixa", [
    ["marco", "Comece no píer dos pedalinhos."],
    ["rumo", "Ande 55 passos a 140° até um banco verde."],
    ["texto", "A caixa está presa por baixo do banco, do lado do lago."],
  ]),
  {
    name: "O Guardião do Lago",
    owner: "Tatu Viajante",
    type: "misterio",
    place: "Lago Paranoá",
    city: "Brasília, DF",
    dif: 2,
    ter: 3,
    color: "tinta",
    glyph: "misterio",
    size: "Pequena (pote 500 ml)",
    planted: 120,
    intro: "Ninguém sabe onde começa. Resolva o enigma para descobrir o ponto de partida.",
    hint: "JK olha para ele todos os dias.",
    steps: [
      [
        "texto",
        "Sou de ferro e de saudade, tenho três arcos e nenhum castelo. Comece aos meus pés, do lado onde o sol nasce.",
      ],
      ["rumo", "Do primeiro pilar, ande 60 passos a 15°."],
      ["texto", "O guardião dorme entre duas pedras pintadas de branco."],
    ],
  },
  cerrado(1, "serie", [
    ["marco", "Comece no portão da trilha da Capivara."],
    ["passos", "Ande 120 passos até a primeira placa de fauna."],
    ["texto", "A caixa está atrás do cupinzeiro à direita da placa."],
  ]),
  cerrado(2, "pata", [
    ["marco", "Siga da caixa 1 até a bifurcação com o marco de concreto."],
    ["rumo", "Do marco, ande 35 passos a 270°."],
    ["texto", "Procure sob o tronco caído coberto de liquens."],
  ]),
  cerrado(3, "sol", [
    ["marco", "Continue até a ponte de tábuas sobre o córrego."],
    ["texto", "Antes de atravessar, olhe embaixo da primeira tábua, do lado esquerdo."],
  ]),
  cerrado(4, "mapa", [
    ["marco", "Suba até o descampado com vista para a barragem."],
    ["rumo", "Da pedra grande, ande 22 passos a 180°."],
    ["texto", "A caixa está no pé do pequizeiro isolado."],
  ]),
  cerrado(5, "bandeira", [
    ["marco", "A trilha termina no mirante de madeira."],
    ["texto", "A última caixa está presa sob o terceiro degrau."],
  ]),
  {
    name: "Carona Candanga",
    owner: "Seriema Azul",
    type: "carona",
    place: "Jardim Botânico",
    city: "Brasília, DF",
    dif: 2,
    ter: 3,
    color: "lacre",
    glyph: "troca",
    size: "Micro (tubo de filme)",
    planted: 75,
    intro:
      "Uma carona não tem endereço: ela viaja dentro de outras caixas. Quem acha, carimba, leva e deixa na próxima caixa que encontrar.",
    steps: [
      [
        "texto",
        "Se você achou a Carona Candanga dentro de outra caixa, carimbe-a no seu livro e leve-a para a próxima.",
      ],
    ],
  },
  {
    name: "Pequeno Grande Segredo",
    owner: "Joaninha Urbana",
    type: "microbox",
    place: "Setor Comercial Sul",
    city: "Brasília, DF",
    lat: -15.8,
    lng: -47.89,
    hike: "na_porta",
    min: 5,
    dif: 2,
    ter: 3,
    color: "tinta",
    glyph: "pin",
    attrs: ["acessivel"],
    size: "Micro (caixa de fósforos)",
    planted: 80,
    intro:
      "Uma microbox em pleno centro. Leve seu próprio lápis: aqui só cabem o carimbo e uma tirinha de papel.",
    steps: [
      ["marco", "Vá até a banca de revistas da quadra 3."],
      [
        "texto",
        "A caixa é magnética e está no lado de trás do terceiro banco de metal, contando da banca.",
      ],
    ],
  },
  {
    name: "Bônus do Buriti",
    owner: "Coruja Andarilha",
    type: "bonus",
    place: "Parque da Cidade Sarah Kubitschek",
    city: "Brasília, DF",
    dif: 2,
    ter: 3,
    color: "mata",
    glyph: "passos",
    size: "Pequena (pote 500 ml)",
    planted: 50,
    intro: "Quem achou a Caixa do Ipê Amarelo encontrou esta pista colada na tampa.",
    steps: [
      ["rumo", "Da raiz em forma de cadeira, ande 40 passos a 45°."],
      ["texto", "O buriti solitário guarda a caixa entre as folhas secas da base."],
    ],
    parent: "Caixa do Ipê Amarelo",
  },
  {
    name: "Sol do Planalto",
    owner: "Tatu Viajante",
    type: "tradicional",
    place: "Eixo Monumental",
    city: "Brasília, DF",
    lat: -15.79,
    lng: -47.87,
    hike: "caminhada",
    km: 2.6,
    min: 50,
    dif: 3,
    ter: 2,
    color: "lacre",
    glyph: "sol",
    attrs: ["bussola"],
    size: "Pequena (pote 500 ml)",
    planted: 140,
    intro:
      "Aqui o Sol do meio-dia fica ao norte. Use isso para conferir sua bússola antes de começar.",
    steps: [
      ["marco", "Comece na fonte luminosa da Torre de TV."],
      ["rumo", "Ande 80 passos a 0° (norte verdadeiro pelo Sol do meio-dia)."],
      ["texto", "A caixa está na base do poste com adesivo de bússola."],
    ],
  },
  {
    name: "Caixa do Mirante",
    owner: "Seriema Azul",
    type: "tradicional",
    place: "Jardim Botânico de Brasília",
    city: "Brasília, DF",
    lat: -15.87,
    lng: -47.83,
    hike: "caminhada",
    km: 3.1,
    min: 70,
    dif: 4,
    ter: 3,
    color: "mata",
    glyph: "bandeira",
    attrs: ["bussola", "criancas"],
    size: "Média (pote 1 l)",
    planted: 200,
    intro: "Uma caminhada pela trilha Krahô até o mirante. O parque cobra entrada.",
    steps: [
      ["marco", "Entre pela trilha Krahô, ao lado do centro de visitantes."],
      ["passos", "Depois da segunda ponte, conte 150 passos."],
      ["rumo", "Do banco de pedra, ande 12 passos a 260°."],
      ["texto", "A caixa está sob uma laje, coberta por cascas de árvore."],
    ],
  },
  {
    name: "Caixa da Nascente",
    owner: "Sabiá Curioso",
    type: "tradicional",
    place: "Parque Olhos d'Água",
    city: "Brasília, DF",
    lat: -15.74,
    lng: -47.88,
    hike: "passeio",
    km: 0.8,
    min: 20,
    dif: 1,
    ter: 2,
    color: "tinta",
    glyph: "passos",
    attrs: ["criancas", "pets"],
    size: "Pequena (pote 500 ml)",
    planted: 40,
    intro: "Minha primeira caixa! Um passeio curto e sombreado, ótimo para a primeira busca.",
    steps: [
      ["marco", "Entre pelo portão da 413 Norte e siga até a lagoa dos sapos."],
      ["passos", "Da placa da lagoa, ande 28 passos pela trilha de terra."],
      ["texto", "A caixa está atrás da árvore com uma fita azul no tronco."],
    ],
  },
  {
    name: "Caixa do Pequi",
    owner: "Sabiá Curioso",
    type: "tradicional",
    place: "Parque Olhos d'Água",
    city: "Brasília, DF",
    hike: "passeio",
    km: 0.9,
    min: 20,
    dif: 2,
    ter: 3,
    color: "lacre",
    glyph: "bussola",
    attrs: ["bussola", "criancas", "pets"],
    planted: 0,
    draft: true,
    steps: [
      ["marco", "Comece no estacionamento 4, ao lado da quadra de areia."],
      ["marco", "Siga a trilha de terra até a placa “Mirante”."],
      ["rumo", "Da placa, ande 18 passos a 310°."],
      ["texto", "A caixa está entre as raízes do pequizeiro, sob uma pedra chata."],
    ],
  },
  {
    name: "Caixa do Bosque dos Buritis",
    owner: "Arara Azul",
    type: "tradicional",
    place: "Bosque dos Buritis",
    city: "Goiânia, GO",
    lat: -16.68,
    lng: -49.26,
    hike: "passeio",
    km: 1,
    min: 25,
    dif: 1,
    ter: 1,
    color: "mata",
    glyph: "bandeira",
    attrs: ["acessivel", "criancas", "pets"],
    size: "Pequena (pote 500 ml)",
    planted: 30,
    intro: "A primeira caixa de Goiânia no Sinete. Caminho todo calçado.",
    steps: [
      ["marco", "Comece no monumento à paz mundial."],
      ["passos", "Ande 60 passos em direção ao lago."],
      ["texto", "A caixa está atrás do banco com a placa em homenagem a um professor."],
    ],
  },
  {
    name: "Segredo do Ibirapuera",
    owner: "Capivara Calma",
    type: "tradicional",
    place: "Parque Ibirapuera",
    city: "São Paulo, SP",
    lat: -23.59,
    lng: -46.66,
    hike: "caminhada",
    km: 2.2,
    min: 45,
    dif: 3,
    ter: 1,
    color: "lacre",
    glyph: "livro",
    attrs: ["bussola", "acessivel"],
    size: "Pequena (pote 500 ml)",
    planted: 22,
    intro: "Uma volta pelo lago, longe da pista mais movimentada.",
    steps: [
      ["marco", "Comece no portão 10 e vá até a ponte de ferro."],
      ["rumo", "Da ponte, ande 45 passos a 200°."],
      ["texto", "Procure no pé da figueira, atrás da raiz mais alta."],
    ],
  },
  {
    name: "Caixa da Cachoeira",
    owner: "Ema Veloz",
    type: "tradicional",
    place: "Trilha do Abade",
    city: "Pirenópolis, GO",
    lat: -15.82,
    lng: -48.9,
    hike: "trilha",
    km: 5.5,
    min: 150,
    dif: 4,
    ter: 4,
    color: "mata",
    glyph: "passos",
    attrs: ["bussola"],
    size: "Média (pote 1 l)",
    planted: 15,
    intro: "Trilha com subida forte e travessia de córrego. Vá de bota e leve lanche.",
    steps: [
      ["marco", "Comece na portaria da reserva (entrada paga)."],
      ["passos", "Depois da segunda travessia, conte 90 passos."],
      ["rumo", "Do jatobá marcado, ande 15 passos a 330°."],
      ["texto", "A caixa está numa fenda da rocha, na altura do peito."],
    ],
  },
];

type SeedLog = [
  box: string,
  who: string,
  kind: "achado" | "tentativa",
  daysAgo: number,
  rating?: number | null,
  message?: string,
];

const IPE = "Caixa do Ipê Amarelo";
const LOGS: SeedLog[] = [
  [IPE, "Tatu Viajante", "achado", 2, 5, "Achei de primeira! Caixa em ótimo estado."],
  [IPE, "Seriema Azul", "achado", 19, 5, "Fomos em família, as crianças amaram contar os passos."],
  [
    IPE,
    "Lobo-guará",
    "tentativa",
    26,
    null,
    "Não encontrei, acho que contei os passos errado. Volto semana que vem!",
  ],
  [IPE, "Joaninha Urbana", "achado", 30, 5, "Carimbo lindo, dá para ver cada pétala."],
  [IPE, "Arara Azul", "achado", 33, 4],
  [IPE, "Quati Ligeiro", "achado", 36, 5, "A raiz em forma de cadeira é inconfundível."],
  [IPE, "Capivara Calma", "achado", 40, 4],
  [IPE, "Bem-te-vi", "achado", 44, 5],
  [IPE, "Jabuti Paciente", "achado", 47, 4, "Demorei, mas cheguei."],
  [IPE, "Onça Pintada", "achado", 50, 4],
  [IPE, "Tucano Risonho", "achado", 52, null],
  [IPE, "Ema Veloz", "achado", 55, null],
  [IPE, "Lobo-guará", "achado", 12, null, "Agora sim! Eram passos duplos que eu estava contando."],

  ["Ipê Roxo da Entrada", "Sabiá Curioso", "achado", 42, 4, "Primeira da série!"],
  ["O Guardião do Lago", "Sabiá Curioso", "achado", 18, 5, "Que enigma bom."],
  ["Trilha do Cerrado 1/5", "Sabiá Curioso", "achado", 27, 4],
  [
    "Carona Candanga",
    "Sabiá Curioso",
    "achado",
    35,
    null,
    "Primeira carona que carreguei. Ficou bem guardada.",
  ],
  ["Pequeno Grande Segredo", "Sabiá Curioso", "achado", 49, 4, "Coube certinho na mão."],
  ["Sol do Planalto", "Sabiá Curioso", "achado", 56, 5],
  [
    "Caixa do Mirante",
    "Sabiá Curioso",
    "tentativa",
    60,
    null,
    "Choveu e a trilha fechou antes de eu chegar.",
  ],

  ["O Guardião do Lago", "Coruja Andarilha", "achado", 70, 5],
  ["O Guardião do Lago", "Seriema Azul", "achado", 64, 4],
  ["O Guardião do Lago", "Quati Ligeiro", "achado", 31, 5],
  ["Carona Candanga", "Joaninha Urbana", "achado", 17, null, "Coube certinho na microbox."],
  ["Carona Candanga", "Lobo-guará", "achado", 56, null],
  ["Carona Candanga", "Tatu Viajante", "achado", 61, 5],
  ["Carona Candanga", "Bem-te-vi", "achado", 66, 4],
  ["Carona Candanga", "Quati Ligeiro", "achado", 68, 4],
  ["Carona Candanga", "Onça Pintada", "achado", 70, 5],
  ["Pequeno Grande Segredo", "Tatu Viajante", "achado", 20, 4],
  ["Pequeno Grande Segredo", "Coruja Andarilha", "achado", 45, 5],
  ["Pequeno Grande Segredo", "Bem-te-vi", "achado", 51, 3],
  ["Bônus do Buriti", "Tatu Viajante", "achado", 2, 5, "Valeu a pena olhar a tampa!"],
  ["Bônus do Buriti", "Seriema Azul", "achado", 19, 4],
  ["Bônus do Buriti", "Quati Ligeiro", "achado", 36, 5],
  ["Sol do Planalto", "Coruja Andarilha", "achado", 100, 4],
  ["Sol do Planalto", "Onça Pintada", "achado", 90, 5],
  ["Caixa do Mirante", "Tatu Viajante", "achado", 150, 4],
  ["Caixa da Nascente", "Coruja Andarilha", "achado", 21, 5, "Ótima primeira caixa, parabéns!"],
  ["Caixa da Nascente", "Tatu Viajante", "achado", 14, 4],
  ["Caixa da Nascente", "Bem-te-vi", "achado", 9, 5, "A fita azul ajudou muito."],
  ["Caixa da Nascente", "Onça Pintada", "achado", 5, 4],
  ["Caixa do Bosque dos Buritis", "Jabuti Paciente", "achado", 11, 5],
  ["Segredo do Ibirapuera", "Arara Azul", "achado", 8, 4],
  ...[1, 2, 3, 4, 5].flatMap((i) =>
    (
      [
        "Tatu Viajante",
        "Coruja Andarilha",
        "Seriema Azul",
        "Quati Ligeiro",
        "Onça Pintada",
      ] as const
    )
      .slice(0, 6 - i)
      .map((who, j): SeedLog => [
        `Trilha do Cerrado ${i}/5`,
        who,
        "achado",
        20 + i * 3 + j * 7,
        j % 2 ? 4 : 5,
      ]),
  ),
];

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "postgres", "db"]);

const isLocalDatabase = (url: string) =>
  LOCAL_HOSTS.has(new URL(url).hostname.replace(/^\[|\]$/g, ""));

/**
 * The demo password is published in the README, so it is only used on local databases.
 * Seeding any other database needs SEED_DEMO_PASSWORD, with the same minimum length as the site.
 */
export function demoPassword(url: string, chosen = process.env.SEED_DEMO_PASSWORD): string {
  const password = chosen?.trim();
  if (password) {
    if (password.length < PASSWORD_MIN_LENGTH) {
      throw new Error(
        `SEED_DEMO_PASSWORD precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`,
      );
    }
    return password;
  }
  if (!isLocalDatabase(url)) {
    throw new Error(
      "Defina SEED_DEMO_PASSWORD para popular um banco que não é local: a senha de demonstração do README é pública.",
    );
  }
  return DEMO_PASSWORD;
}

/** The seed erases every table, so it only runs against a local database unless forced. */
export function assertSafeToSeed(url: string, env = process.env.NODE_ENV, force = false): void {
  if (force) return;
  if (env === "production") {
    throw new Error("O seed apaga todos os dados e não roda com NODE_ENV=production.");
  }
  if (!isLocalDatabase(url)) {
    const host = new URL(url).hostname;
    throw new Error(
      `O seed apaga todos os dados e só roda em banco local (host atual: ${host}). Use --force se tiver certeza.`,
    );
  }
}

export async function seed(
  log: (msg: string) => void = console.log,
  options: { force?: boolean } = {},
) {
  const url = connectionString();
  assertSafeToSeed(url, process.env.NODE_ENV, options.force);
  const password = demoPassword(url);
  const db = getDb();
  await db.execute(
    sql`truncate table wishlist, logs, clue_steps, boxes, series, sessions, users restart identity cascade`,
  );

  const passwordHash = await hashPassword(password);
  const userIds = new Map<string, string>();
  for (const [i, [trailName, cityLabel, stampColor, stampGlyph, clubName]] of PEOPLE.entries()) {
    const city = findCity(cityLabel)!;
    const [row] = await db
      .insert(users)
      .values({
        trailName,
        slug: slugify(trailName),
        email: i === 0 ? DEMO_EMAIL : `${slugify(trailName)}@sinete.dev`,
        passwordHash,
        city: city.name,
        state: city.state,
        lat: city.lat,
        lng: city.lng,
        clubName: clubName ?? null,
        stampColor,
        stampGlyph,
        // Demo letterboxers publish their logbooks so the public pages have content.
        logbookPublic: true,
        acceptedTermsAt: daysAgo(250),
        createdAt: i === 0 ? new Date("2026-03-10T12:00:00Z") : daysAgo(300 - i * 9),
      })
      .returning({ id: users.id });
    userIds.set(trailName, row!.id);
  }

  const seriesIds = new Map<string, string>();
  const boxIds = new Map<string, string>();
  for (const b of BOXES) {
    const ownerId = userIds.get(b.owner)!;
    let seriesId: string | null = null;
    if (b.series) {
      const [seriesName] = b.series;
      if (!seriesIds.has(seriesName)) {
        const [s] = await db
          .insert(series)
          .values({ slug: slugify(seriesName), name: seriesName, ownerId, total: 5 })
          .returning({ id: series.id });
        seriesIds.set(seriesName, s!.id);
      }
      seriesId = seriesIds.get(seriesName)!;
    }
    const city = findCity(b.city)!;
    const secret = b.type === "misterio" || b.type === "bonus" || b.type === "carona";
    const [row] = await db
      .insert(boxes)
      .values({
        slug: slugify(b.name),
        name: b.name,
        ownerId,
        type: b.type,
        publishedAt: b.draft ? null : daysAgo(b.planted),
        plantedOn: b.draft ? null : dayAgo(b.planted),
        placeName: b.place,
        city: city.name,
        state: city.state,
        approxLat: secret ? city.lat : (b.lat ?? null),
        approxLng: secret ? city.lng : (b.lng ?? null),
        hikeType: b.hike ?? "passeio",
        distanceKm: b.km ?? null,
        durationMin: b.min ?? null,
        difficulty: b.dif,
        terrain: b.ter,
        size: b.size ?? null,
        stampColor: b.color,
        stampGlyph: b.glyph,
        attributes: b.attrs ?? [],
        intro: b.intro ?? null,
        hint: b.hint ?? null,
        clueUpdatedAt: daysAgo(Math.min(b.planted, 14)),
        parentBoxId: b.parent ? boxIds.get(b.parent)! : null,
        seriesId,
        seriesIndex: b.series?.[1] ?? null,
      })
      .returning({ id: boxes.id });
    boxIds.set(b.name, row!.id);
    await db
      .insert(clueSteps)
      .values(b.steps.map(([kind, text], i) => ({ boxId: row!.id, position: i + 1, kind, text })));
  }

  for (const [box, who, kind, ago, rating, message] of LOGS) {
    await db.insert(logs).values({
      boxId: boxIds.get(box)!,
      userId: userIds.get(who)!,
      kind,
      foundOn: dayAgo(ago),
      rating: rating ?? null,
      condition: kind === "achado" ? "otimo" : null,
      message: message ?? null,
      createdAt: daysAgo(ago),
    });
  }

  await db.insert(wishlist).values({
    userId: userIds.get("Sabiá Curioso")!,
    boxId: boxIds.get("Trilha do Cerrado 2/5")!,
  });

  log(`✔ ${PEOPLE.length} letterboxers, ${BOXES.length} caixas e ${LOGS.length} registros criados`);
  log(
    password === DEMO_PASSWORD
      ? `  Conta de demonstração: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`
      : `  Conta de demonstração: ${DEMO_EMAIL} (senha definida em SEED_DEMO_PASSWORD)`,
  );
}

const isCli = process.argv[1]?.replace(/\\/g, "/").endsWith("src/db/seed.ts");
if (isCli) {
  void runScript(
    () => seed(console.log, { force: process.argv.includes("--force") }),
    () => getPool().end(),
  );
}
