/**
 * Small gazetteer of Brazilian cities so we can say "3,4 km daqui" without
 * asking for the visitor's GPS. Coordinates are city centers.
 */
export interface City {
  name: string;
  state: string;
  lat: number;
  lng: number;
}

export const CITIES: City[] = [
  { name: "Aracaju", state: "SE", lat: -10.9472, lng: -37.0731 },
  { name: "Belém", state: "PA", lat: -1.4558, lng: -48.4902 },
  { name: "Belo Horizonte", state: "MG", lat: -19.9167, lng: -43.9345 },
  { name: "Boa Vista", state: "RR", lat: 2.8235, lng: -60.6758 },
  { name: "Brasília", state: "DF", lat: -15.7939, lng: -47.8828 },
  { name: "Campo Grande", state: "MS", lat: -20.4697, lng: -54.6201 },
  { name: "Cuiabá", state: "MT", lat: -15.6014, lng: -56.0979 },
  { name: "Curitiba", state: "PR", lat: -25.4284, lng: -49.2733 },
  { name: "Florianópolis", state: "SC", lat: -27.5954, lng: -48.548 },
  { name: "Fortaleza", state: "CE", lat: -3.7319, lng: -38.5267 },
  { name: "Goiânia", state: "GO", lat: -16.6869, lng: -49.2648 },
  { name: "João Pessoa", state: "PB", lat: -7.1195, lng: -34.845 },
  { name: "Macapá", state: "AP", lat: 0.0349, lng: -51.0694 },
  { name: "Maceió", state: "AL", lat: -9.6658, lng: -35.735 },
  { name: "Manaus", state: "AM", lat: -3.119, lng: -60.0217 },
  { name: "Natal", state: "RN", lat: -5.7945, lng: -35.211 },
  { name: "Palmas", state: "TO", lat: -10.1844, lng: -48.3336 },
  { name: "Porto Alegre", state: "RS", lat: -30.0346, lng: -51.2177 },
  { name: "Porto Velho", state: "RO", lat: -8.7612, lng: -63.9004 },
  { name: "Recife", state: "PE", lat: -8.0476, lng: -34.877 },
  { name: "Rio Branco", state: "AC", lat: -9.9754, lng: -67.8249 },
  { name: "Rio de Janeiro", state: "RJ", lat: -22.9068, lng: -43.1729 },
  { name: "Salvador", state: "BA", lat: -12.9777, lng: -38.5016 },
  { name: "São Luís", state: "MA", lat: -2.5307, lng: -44.3068 },
  { name: "São Paulo", state: "SP", lat: -23.5505, lng: -46.6333 },
  { name: "Teresina", state: "PI", lat: -5.0892, lng: -42.8019 },
  { name: "Vitória", state: "ES", lat: -20.3155, lng: -40.3128 },
  { name: "Anápolis", state: "GO", lat: -16.3281, lng: -48.953 },
  { name: "Campinas", state: "SP", lat: -22.9099, lng: -47.0626 },
  { name: "Pirenópolis", state: "GO", lat: -15.8506, lng: -48.9584 },
  { name: "Taguatinga", state: "DF", lat: -15.8333, lng: -48.0564 },
  { name: "Uberlândia", state: "MG", lat: -18.9186, lng: -48.2772 },
];

export function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Accepts "Brasília", "brasilia, df", "Brasília - DF"… */
export function findCity(input: string | null | undefined): City | null {
  if (!input) return null;
  const [rawName = "", rawState] = input.split(/[,\-–/]/).map((s) => s.trim());
  const name = normalize(rawName);
  if (!name) return null;
  const state = rawState ? rawState.toUpperCase() : null;
  return (
    CITIES.find((c) => normalize(c.name) === name && (!state || c.state === state)) ??
    CITIES.find((c) => normalize(c.name) === name) ??
    null
  );
}

export function splitCityState(input: string): { city: string; state: string | null } {
  const known = findCity(input);
  if (known) return { city: known.name, state: known.state };
  const [city = input, state] = input.split(/[,\-–/]/).map((s) => s.trim());
  return { city, state: state && /^[A-Za-z]{2}$/.test(state) ? state.toUpperCase() : null };
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Rounds to 2 decimal places (~1 km). We never keep anything more precise. */
export function roundApprox(value: number): number {
  return Math.round(value * 100) / 100;
}
