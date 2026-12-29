import {
  BriefcaseIcon,
  Building2Icon,
  CpuIcon,
  FactoryIcon,
  GraduationCapIcon,
  HardHatIcon,
  HeartPulseIcon,
  HotelIcon,
  LandmarkIcon,
  type LucideIcon,
  MusicIcon,
  ShapesIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SproutIcon,
  TruckIcon,
  UtensilsCrossedIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  "food-beverage": UtensilsCrossedIcon,
  technology: CpuIcon,
  healthcare: HeartPulseIcon,
  education: GraduationCapIcon,
  manufacturing: FactoryIcon,
  retail: ShoppingBagIcon,
  "real-estate": Building2Icon,
  agriculture: SproutIcon,
  "transportation-logistics": TruckIcon,
  hospitality: HotelIcon,
  construction: HardHatIcon,
  "financial-services": LandmarkIcon,
  entertainment: MusicIcon,
  "e-commerce": ShoppingCartIcon,
  "professional-services": BriefcaseIcon,
}

/** Admin-created categories fall back to a neutral icon. */
export function categoryIcon(slug: string): LucideIcon {
  return ICONS[slug] ?? ShapesIcon
}
