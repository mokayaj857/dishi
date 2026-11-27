export type Objective = "lowest_cost" | "highest_protein" | "balanced";

export type IngredientId =
  | "maize_flour"
  | "sorghum_flour"
  | "soy_flour"
  | "green_grams"
  | "cowpeas"
  | "pigeon_peas"
  | "millet_flour"
  | "groundnuts";

export interface OptimizeRequest {
  product_name: string;
  product_type?: string;
  target_consumer?: string;
  serving_size_g: number;
  servings: number;
  budget_kes: number;
  min_protein_g: number;
  fibre_target_g?: number | null;
  calorie_target_kcal?: number | null;
  ingredients: IngredientId[];
  excluded_ingredients: IngredientId[];
  objective: Objective;
}

export interface IngredientShare {
  id: IngredientId;
  name: string;
  grams_per_serving: number;
  percent: number;
  cost_kes: number;
  protein_g: number;
}

export interface Formulation {
  id: string;
  label: string;
  cost_per_serving_kes: number;
  protein_per_serving_g: number;
  energy_kcal: number;
  fibre_g: number;
  budget_utilization: number;
  total_batch_cost_kes: number;
  ingredients: IngredientShare[];
  explanation: string;
  meets_protein: boolean;
  meets_budget: boolean;
  meets_fibre: boolean | null;
  meets_calories: boolean | null;
}

export interface OptimizeResponse {
  recommended_id: string;
  formulations: Formulation[];
  source: "api" | "mock";
}

export interface CopilotMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  changes?: string[];
}

export interface CopilotRequest {
  message: string;
  current_request: OptimizeRequest;
  last_result: OptimizeResponse | null;
}

export interface CopilotResponse {
  reply: string;
  updated_request?: OptimizeRequest;
  result?: OptimizeResponse;
  source: "api" | "mock";
}
