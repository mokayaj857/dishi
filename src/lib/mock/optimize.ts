import { INGREDIENT_MAP } from "../ingredients";
import type {
  Formulation,
  IngredientId,
  IngredientShare,
  Objective,
  OptimizeRequest,
  OptimizeResponse,
} from "../types";

function round(value: number, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function nutritionFor(
  mix: Record<IngredientId, number>,
  servingSize: number,
  servings: number,
  budget: number,
) {
  const entries = Object.entries(mix) as [IngredientId, number][];
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0) || 1;

  const ingredients: IngredientShare[] = entries.map(([id, weight]) => {
    const meta = INGREDIENT_MAP[id];
    const grams = (weight / totalWeight) * servingSize;
    const factor = grams / 100;
    return {
      id,
      name: meta.name,
      grams_per_serving: round(grams, 1),
      percent: round((weight / totalWeight) * 100, 1),
      cost_kes: round(meta.cost_kes_per_100g * factor, 2),
      protein_g: round(meta.protein_g_per_100 * factor, 2),
    };
  });

  const cost = ingredients.reduce((sum, item) => sum + item.cost_kes, 0);
  const protein = ingredients.reduce((sum, item) => sum + item.protein_g, 0);
  const energy = ingredients.reduce((sum, item) => {
    const meta = INGREDIENT_MAP[item.id];
    return sum + (meta.energy_kcal_per_100 * item.grams_per_serving) / 100;
  }, 0);
  const fibre = ingredients.reduce((sum, item) => {
    const meta = INGREDIENT_MAP[item.id];
    return sum + (meta.fibre_g_per_100 * item.grams_per_serving) / 100;
  }, 0);

  return {
    ingredients: ingredients.sort((a, b) => b.percent - a.percent),
    cost: round(cost, 2),
    protein: round(protein, 1),
    energy: round(energy, 0),
    fibre: round(fibre, 1),
    budgetUtil: round((cost / Math.max(budget, 0.01)) * 100, 1),
    batch: round(cost * servings, 0),
  };
}

function allowedPool(request: OptimizeRequest): IngredientId[] {
  const excluded = new Set(request.excluded_ingredients);
  const selected = request.ingredients.filter((id) => !excluded.has(id));
  return selected.length ? selected : (["maize_flour"] as IngredientId[]);
}

function mixForObjective(
  pool: IngredientId[],
  objective: Objective,
  variant: 0 | 1 | 2,
): Record<IngredientId, number> {
  const proteinRank = [...pool].sort(
    (a, b) =>
      INGREDIENT_MAP[b].protein_g_per_100 - INGREDIENT_MAP[a].protein_g_per_100,
  );
  const cheapRank = [...pool].sort(
    (a, b) =>
      INGREDIENT_MAP[a].cost_kes_per_100g / INGREDIENT_MAP[a].protein_g_per_100 -
      INGREDIENT_MAP[b].cost_kes_per_100g / INGREDIENT_MAP[b].protein_g_per_100,
  );

  const weights: Record<string, number> = {};
  pool.forEach((id) => {
    weights[id] = 8;
  });

  const staple =
    pool.find((id) => id === "maize_flour") ??
    pool.find((id) => id.includes("flour")) ??
    pool[0];
  weights[staple] = 42;

  if (objective === "lowest_cost") {
    cheapRank.slice(0, 3).forEach((id, i) => {
      weights[id] += 22 - i * 6;
    });
    proteinRank.slice(0, 1).forEach((id) => {
      weights[id] += 8;
    });
  } else if (objective === "highest_protein") {
    proteinRank.slice(0, 3).forEach((id, i) => {
      weights[id] += 28 - i * 7;
    });
    weights[staple] = Math.max(18, weights[staple] - 16);
  } else {
    proteinRank.slice(0, 2).forEach((id, i) => {
      weights[id] += 16 - i * 4;
    });
    cheapRank.slice(0, 2).forEach((id, i) => {
      weights[id] += 10 - i * 3;
    });
  }

  if (variant === 1) {
    const bump = proteinRank[1] ?? proteinRank[0];
    weights[bump] += 12;
    weights[staple] = Math.max(10, weights[staple] - 8);
  }
  if (variant === 2) {
    const bump = cheapRank[0];
    weights[bump] += 14;
    const extra = proteinRank[0];
    weights[extra] += 6;
  }

  return weights as Record<IngredientId, number>;
}

function explain(
  request: OptimizeRequest,
  formulation: Formulation,
  stats: ReturnType<typeof nutritionFor>,
) {
  const top = [...formulation.ingredients].sort((a, b) => b.percent - a.percent)[0];
  const proteinLead = [...formulation.ingredients].sort(
    (a, b) => b.protein_g - a.protein_g,
  )[0];
  const budgetLine =
    stats.cost <= request.budget_kes
      ? `It stays comfortably within the KES ${request.budget_kes.toFixed(0)} serving budget at KES ${stats.cost.toFixed(2)}.`
      : `It exceeds the KES ${request.budget_kes.toFixed(0)} cap at KES ${stats.cost.toFixed(2)}—consider relaxing the protein floor or including lower-cost cereals.`;
  const proteinLine =
    stats.protein >= request.min_protein_g
      ? `Protein delivers ${stats.protein} g per serving, meeting the ${request.min_protein_g} g target.`
      : `Protein reaches ${stats.protein} g, slightly shy of the ${request.min_protein_g} g target—add soy, green grams, or groundnuts to close the gap.`;

  const objectiveNote =
    request.objective === "lowest_cost"
      ? "Prioritizes cost-efficient staples while maintaining essential amino balance."
      : request.objective === "highest_protein"
        ? "Maximizes protein density from legumes and oilseeds while retaining porridge body."
        : "Balances affordability, protein density, and familiar Kenyan porridge texture.";

  return `${formulation.label} anchors the blend with ${top.name.toLowerCase()} (${top.percent}%) while drawing peak protein from ${proteinLead.name.toLowerCase()}. ${objectiveNote} ${budgetLine} ${proteinLine}`;
}

export function mockOptimize(request: OptimizeRequest): OptimizeResponse {
  const pool = allowedPool(request);
  const variants: Array<{ id: string; label: string; variant: 0 | 1 | 2 }> = [
    { id: "rec", label: "Balanced Blend", variant: 0 },
    { id: "alt-a", label: "Cost Saver", variant: 2 },
    { id: "alt-b", label: "Protein Boost", variant: 1 },
  ];

  const formulations: Formulation[] = variants.map((item) => {
    const mix = mixForObjective(pool, request.objective, item.variant);
    const stats = nutritionFor(
      mix,
      request.serving_size_g,
      request.servings,
      request.budget_kes,
    );
    const formulation: Formulation = {
      id: item.id,
      label: item.label,
      cost_per_serving_kes: stats.cost,
      protein_per_serving_g: stats.protein,
      energy_kcal: stats.energy,
      fibre_g: stats.fibre,
      budget_utilization: stats.budgetUtil,
      total_batch_cost_kes: stats.batch,
      ingredients: stats.ingredients,
      explanation: "",
      meets_protein: stats.protein >= request.min_protein_g,
      meets_budget: stats.cost <= request.budget_kes,
      meets_fibre:
        request.fibre_target_g != null
          ? stats.fibre >= request.fibre_target_g
          : null,
      meets_calories:
        request.calorie_target_kcal != null
          ? Math.abs(stats.energy - request.calorie_target_kcal) <=
            request.calorie_target_kcal * 0.12
          : null,
    };
    formulation.explanation = explain(request, formulation, stats);
    return formulation;
  });

  const scored = [...formulations].sort((a, b) => {
    const aOk = Number(a.meets_protein) + Number(a.meets_budget);
    const bOk = Number(b.meets_protein) + Number(b.meets_budget);
    if (aOk !== bOk) return bOk - aOk;
    if (request.objective === "lowest_cost") {
      return a.cost_per_serving_kes - b.cost_per_serving_kes;
    }
    if (request.objective === "highest_protein") {
      return b.protein_per_serving_g - a.protein_per_serving_g;
    }
    const aGap =
      Math.abs(a.cost_per_serving_kes - request.budget_kes * 0.85) +
      Math.abs(a.protein_per_serving_g - request.min_protein_g);
    const bGap =
      Math.abs(b.cost_per_serving_kes - request.budget_kes * 0.85) +
      Math.abs(b.protein_per_serving_g - request.min_protein_g);
    return aGap - bGap;
  });

  const recommended = scored[0];
  const rest = formulations.filter((item) => item.id !== recommended.id);
  recommended.label = "Recommended";
  recommended.explanation = explain(request, recommended, {
    ingredients: recommended.ingredients,
    cost: recommended.cost_per_serving_kes,
    protein: recommended.protein_per_serving_g,
    energy: recommended.energy_kcal,
    fibre: recommended.fibre_g,
    budgetUtil: recommended.budget_utilization,
    batch: recommended.total_batch_cost_kes,
  });

  return {
    recommended_id: recommended.id,
    formulations: [recommended, ...rest],
    source: "mock",
  };
}

export function mockCopilot(
  message: string,
  request: OptimizeRequest,
  lastResult?: OptimizeResponse | null,
): { reply: string; updated_request: OptimizeRequest } {
  const text = message.toLowerCase();
  const next: OptimizeRequest = {
    ...request,
    excluded_ingredients: [...request.excluded_ingredients],
    ingredients: [...request.ingredients],
  };

  if (
    text.includes("reduce cost") ||
    text.includes("cheaper") ||
    text.includes("lowest cost")
  ) {
    next.objective = "lowest_cost";
    next.budget_kes = Math.max(8, round(request.budget_kes * 0.85, 0));
    return {
      updated_request: next,
      reply: `Switched objective to Lowest Cost and tightened the budget cap to KES ${next.budget_kes}/serving. Cereal staples will carry more weight while costly concentrates are trimmed.`,
    };
  }

  if (text.includes("increase protein") || text.includes("more protein")) {
    next.objective = "highest_protein";
    next.min_protein_g = round(request.min_protein_g + 3, 0);
    return {
      updated_request: next,
      reply: `Raised the protein target to ${next.min_protein_g} g/serving and prioritized Highest Protein. Expect higher shares of soy, ndengu, or groundnuts.`,
    };
  }

  if (
    text.includes("remove soy") ||
    text.includes("no soy") ||
    text.includes("without soy")
  ) {
    if (!next.excluded_ingredients.includes("soy_flour")) {
      next.excluded_ingredients.push("soy_flour");
    }
    next.ingredients = next.ingredients.filter((id) => id !== "soy_flour");
    return {
      updated_request: next,
      reply:
        "Excluded soy flour from this formulation. Protein density now shifts to green grams (ndengu), cowpeas, pigeon peas, or groundnuts.",
    };
  }

  if (text.includes("300") || text.includes("scale")) {
    next.servings = 300;
    return {
      updated_request: next,
      reply:
        "Scaled batch production to 300 servings. Per-cup nutrition remains identical while total ingredient weights and batch cost update automatically.",
    };
  }

  if (text.includes("explain")) {
    const active =
      lastResult?.formulations.find((f) => f.id === lastResult.recommended_id) ??
      lastResult?.formulations[0];
    if (active) {
      const topTwo = active.ingredients
        .slice(0, 2)
        .map((i) => `${i.name} (${i.percent}%)`)
        .join(" and ");
      return {
        updated_request: request,
        reply: `${request.product_name} delivers ${active.protein_per_serving_g} g protein and ${active.energy_kcal} kcal at KES ${active.cost_per_serving_kes.toFixed(2)}/serving (${active.budget_utilization}% of your KES ${request.budget_kes} cap). Leading ingredients: ${topTwo}. ${active.explanation}`,
      };
    }
    return {
      updated_request: request,
      reply: `${request.product_name} targets ${request.target_consumer ?? "school catering"} at ${request.serving_size_g} g per serving, budgeted at KES ${request.budget_kes} with at least ${request.min_protein_g} g protein. Run Optimize to inspect the exact mix.`,
    };
  }

  return {
    updated_request: request,
    reply:
      "Try asking me to reduce cost, increase protein, remove soy, scale to 300 servings, or explain the current formulation.",
  };
}
