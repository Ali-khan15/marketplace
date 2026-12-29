import { slugify } from "@/lib/format"
import type { Category } from "@/modules/categories/types"

export const DEFAULT_CATEGORY_NAMES = [
  "Food & Beverage",
  "Technology",
  "Healthcare",
  "Education",
  "Manufacturing",
  "Retail",
  "Real Estate",
  "Agriculture",
  "Transportation & Logistics",
  "Hospitality",
  "Construction",
  "Financial Services",
  "Entertainment",
  "E-commerce",
  "Professional Services",
  "Other",
] as const

export function seedCategories(): Category[] {
  return DEFAULT_CATEGORY_NAMES.map((name) => {
    const slug = slugify(name)
    return { id: `cat_${slug}`, name, slug, isActive: true }
  })
}

export const categoryId = (name: (typeof DEFAULT_CATEGORY_NAMES)[number]) => `cat_${slugify(name)}`
