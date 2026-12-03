import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock,
  Compass,
  Download,
  Eye,
  EyeOff,
  Flag,
  Footprints,
  Funnel,
  GripVertical,
  House,
  Layers,
  Lock,
  LogOut,
  Mail,
  Map,
  MapPin,
  Minus,
  Moon,
  Package,
  PawPrint,
  Plus,
  Printer,
  Puzzle,
  Repeat,
  Search,
  Share2,
  Shield,
  Smile,
  SquarePlus,
  Stamp,
  Star,
  Sun,
  Trash2,
  TriangleAlert,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

/** Icon set of the design system (Figma "Ícones"), keyed by its Portuguese names. */
const ICONS = {
  acessivel: Accessibility,
  alerta: TriangleAlert,
  bandeira: Flag,
  busca: Search,
  bussola: Compass,
  cadeado: Lock,
  caixa: Package,
  calendario: Calendar,
  camera: Camera,
  carimbo: Stamp,
  casa: House,
  check: Check,
  "chevron-baixo": ChevronDown,
  "chevron-direita": ChevronRight,
  compartilhar: Share2,
  crianca: Smile,
  download: Download,
  enigma: Puzzle,
  envelope: Mail,
  escudo: Shield,
  estrela: Star,
  fechar: X,
  filtro: Funnel,
  grupo: Users,
  impressora: Printer,
  livro: BookOpen,
  lixeira: Trash2,
  lua: Moon,
  mais: Plus,
  mapa: Map,
  menos: Minus,
  misterio: CircleHelp,
  mover: GripVertical,
  olho: Eye,
  "olho-fechado": EyeOff,
  passos: Footprints,
  pata: PawPrint,
  pin: MapPin,
  relogio: Clock,
  reparo: SquarePlus,
  sair: LogOut,
  serie: Layers,
  "seta-direita": ArrowRight,
  "seta-esquerda": ArrowLeft,
  sino: Bell,
  sol: Sun,
  troca: Repeat,
  usuario: User,
  voltar: ChevronLeft,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function isIconName(name: string): name is IconName {
  return name in ICONS;
}

export function Icon({
  name,
  size = 18,
  className,
  label,
}: {
  name: IconName | (string & {});
  size?: number;
  className?: string;
  /** Accessible name; omit for decorative icons. */
  label?: string;
}) {
  const Glyph = isIconName(name) ? ICONS[name] : ICONS.caixa;
  return (
    <Glyph
      size={size}
      strokeWidth={1.75}
      className={className ? `icon ${className}` : "icon"}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    />
  );
}
