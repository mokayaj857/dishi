import { mockCopilot, mockOptimize } from "./mock/optimize";
import type {
  CopilotRequest,
  CopilotResponse,
  OptimizeRequest,
  OptimizeResponse,
} from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const FORCE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

async function postJson<T>(path: string, body: unknown): Promise<T> {
  if (!API_BASE) {
    throw new Error("API URL is not configured");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return (await response.json()) as T;
}

export async function optimizeFormulation(
  request: OptimizeRequest,
): Promise<OptimizeResponse> {
  if (!FORCE_MOCK && API_BASE) {
    try {
      const data = await postJson<OptimizeResponse>("/optimize", request);
      return { ...data, source: "api" };
    } catch (error) {
      console.warn("Optimize API unavailable, using mock.", error);
    }
  }

  await wait(380);
  return mockOptimize(request);
}

export async function askCopilot(
  payload: CopilotRequest,
): Promise<CopilotResponse> {
  if (!FORCE_MOCK && API_BASE) {
    try {
      const data = await postJson<CopilotResponse>("/copilot", payload);
      return { ...data, source: "api" };
    } catch (error) {
      console.warn("Copilot API unavailable, using mock.", error);
    }
  }

  await wait(260);
  const { reply, updated_request } = mockCopilot(
    payload.message,
    payload.current_request,
    payload.last_result,
  );
  const shouldRerun =
    JSON.stringify(updated_request) !== JSON.stringify(payload.current_request);
  return {
    reply,
    updated_request,
    result: shouldRerun
      ? mockOptimize(updated_request)
      : payload.last_result ?? undefined,
    source: "mock",
  };
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function defaultRequest(): OptimizeRequest {
  return {
    product_name: "Protein-enriched porridge",
    product_type: "Porridge",
    target_consumer: "Primary school children",
    serving_size_g: 100,
    servings: 300,
    budget_kes: 25,
    min_protein_g: 15,
    fibre_target_g: 4,
    calorie_target_kcal: 380,
    ingredients: [
      "maize_flour",
      "sorghum_flour",
      "soy_flour",
      "green_grams",
    ],
    excluded_ingredients: [],
    objective: "balanced",
  };
}

export const DEMO_PRESETS: Array<{
  id: string;
  label: string;
  description: string;
  request: OptimizeRequest;
}> = [
  {
    id: "school-porridge",
    label: "School Porridge",
    description: "Primary school feeding · 300 cups",
    request: defaultRequest(),
  },
  {
    id: "ecd-weaning",
    label: "ECD Fortified Mix",
    description: "High-protein soy-free · 150 cups",
    request: {
      product_name: "ECD Fortified Wimbi Blend",
      product_type: "Weaning mix",
      target_consumer: "Early childhood (ECD)",
      serving_size_g: 80,
      servings: 150,
      budget_kes: 22,
      min_protein_g: 13,
      fibre_target_g: 5,
      calorie_target_kcal: 310,
      ingredients: [
        "millet_flour",
        "maize_flour",
        "green_grams",
        "groundnuts",
      ],
      excluded_ingredients: ["soy_flour"],
      objective: "balanced",
    },
  },
  {
    id: "budget-meal",
    label: "Low-Cost Composite",
    description: "Tight KES 16 cap · 500 servings",
    request: {
      product_name: "High-Yield Maize-Pulse Flour",
      product_type: "Composite flour",
      target_consumer: "Secondary students",
      serving_size_g: 100,
      servings: 500,
      budget_kes: 16,
      min_protein_g: 14,
      fibre_target_g: 5,
      calorie_target_kcal: 360,
      ingredients: [
        "maize_flour",
        "cowpeas",
        "pigeon_peas",
        "soy_flour",
        "sorghum_flour",
      ],
      excluded_ingredients: [],
      objective: "lowest_cost",
    },
  },
];
