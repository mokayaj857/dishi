import type { IngredientId } from "./types";

export interface IngredientMeta {
  id: IngredientId;
  name: string;
  localName: string;
  protein_g_per_100: number;
  energy_kcal_per_100: number;
  fibre_g_per_100: number;
  cost_kes_per_100g: number;
}

export const INGREDIENTS: IngredientMeta[] = [
  {
    id: "maize_flour",
    name: "Maize flour",
    localName: "Unga wa mahindi",
    protein_g_per_100: 8.5,
    energy_kcal_per_100: 365,
    fibre_g_per_100: 3.2,
    cost_kes_per_100g: 8,
  },
  {
    id: "sorghum_flour",
    name: "Sorghum flour",
    localName: "Unga wa mtama",
    protein_g_per_100: 10.4,
    energy_kcal_per_100: 339,
    fibre_g_per_100: 6.6,
    cost_kes_per_100g: 12,
  },
  {
    id: "soy_flour",
    name: "Soy flour",
    localName: "Unga wa soya",
    protein_g_per_100: 37,
    energy_kcal_per_100: 436,
    fibre_g_per_100: 9.6,
    cost_kes_per_100g: 22,
  },
  {
    id: "green_grams",
    name: "Green grams",
    localName: "Ndengu",
    protein_g_per_100: 24,
    energy_kcal_per_100: 347,
    fibre_g_per_100: 16,
    cost_kes_per_100g: 18,
  },
  {
    id: "cowpeas",
    name: "Cowpeas",
    localName: "Kunde",
    protein_g_per_100: 23.5,
    energy_kcal_per_100: 336,
    fibre_g_per_100: 10.6,
    cost_kes_per_100g: 16,
  },
  {
    id: "pigeon_peas",
    name: "Pigeon peas",
    localName: "Mbaazi",
    protein_g_per_100: 21.7,
    energy_kcal_per_100: 343,
    fibre_g_per_100: 15,
    cost_kes_per_100g: 15,
  },
  {
    id: "millet_flour",
    name: "Millet flour",
    localName: "Unga wa wimbi",
    protein_g_per_100: 11,
    energy_kcal_per_100: 378,
    fibre_g_per_100: 8.5,
    cost_kes_per_100g: 14,
  },
  {
    id: "groundnuts",
    name: "Groundnuts",
    localName: "Njugu",
    protein_g_per_100: 25.8,
    energy_kcal_per_100: 567,
    fibre_g_per_100: 8.5,
    cost_kes_per_100g: 28,
  },
];

export const INGREDIENT_MAP = Object.fromEntries(
  INGREDIENTS.map((item) => [item.id, item]),
) as Record<IngredientId, IngredientMeta>;

export const PRODUCT_TYPES = [
  "Porridge",
  "Composite flour",
  "Snack bar",
  "School meal",
  "Weaning mix",
];

export const CONSUMERS = [
  "Primary school children",
  "Early childhood (ECD)",
  "Secondary students",
  "General household",
  "Athletes / high activity",
];
