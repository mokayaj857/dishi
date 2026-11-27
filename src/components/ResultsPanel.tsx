"use client";

import { useState } from "react";
import { INGREDIENT_MAP } from "@/lib/ingredients";
import type { Formulation, OptimizeRequest, OptimizeResponse } from "@/lib/types";
import { FormulationCharts } from "./FormulationCharts";

function kes(value: number) {
  return `KES ${value.toLocaleString("en-KE", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function Figure({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  tone?: "ok" | "bad" | "money";
}) {
  const valueColor =
    tone === "bad" ? "text-warn" : tone === "money" ? "text-money" : "text-ink";
  return (
    <div className="px-4 py-3.5">
      <p className={`font-serif text-[26px] leading-none tabular ${valueColor}`}>{value}</p>
      <p className="mt-2 text-[13px] text-ink">{label}</p>
      <p className={`mt-0.5 text-[12px] ${tone === "bad" ? "text-warn" : "text-ink-muted"}`}>
        {detail}
      </p>
    </div>
  );
}

export function ResultsPanel({
  request,
  result,
  selectedId,
  loading,
  error,
  onSelect,
  onOptimize,
}: {
  request: OptimizeRequest;
  result: OptimizeResponse | null;
  selectedId: string | null;
  loading: boolean;
  error: string | null;
  onSelect: (id: string) => void;
  onOptimize: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (loading && !result) {
    return (
      <div className="rounded-lg border border-line bg-surface px-6 py-16 text-center shadow-sheet">
        <p className="font-serif text-[28px] text-forest">Working out the mix</p>
        <p className="mt-2 text-[14px] text-ink-muted">
          Cost, protein and batch weight for {request.servings} servings.
        </p>
      </div>
    );
  }

  if (error && !result) {
    return (
      <div className="rounded-lg border border-warn/30 bg-warn-bg px-5 py-5">
        <p className="font-medium text-warn">The mix did not come back.</p>
        <p className="mt-1 text-[14px] text-warn">{error}</p>
        <button
          type="button"
          onClick={onOptimize}
          className="mt-4 rounded-md bg-forest px-3 py-2 text-[14px] text-surface"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!result) {
    const names = request.ingredients
      .filter((id) => !request.excluded_ingredients.includes(id))
      .map((id) => INGREDIENT_MAP[id]?.name)
      .filter(Boolean);

    return (
      <div className="rounded-lg border border-line bg-surface shadow-sheet">
        <div className="border-b border-line px-5 py-5 sm:px-6">
          <p className="text-[12px] text-ink-muted">Formulation sheet</p>
          <h2 className="mt-1 font-serif text-[34px] leading-tight text-ink">
            {request.product_name}
          </h2>
          <p className="mt-1 text-[14px] text-ink-muted">
            {request.product_type} for {request.target_consumer}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-5 sm:grid-cols-4 sm:px-6">
          <Spec k="Serving" v={`${request.serving_size_g} g`} />
          <Spec k="Batch" v={`${request.servings} servings`} />
          <Spec k="Budget" v={`KES ${request.budget_kes}`} />
          <Spec k="Protein floor" v={`${request.min_protein_g} g`} />
        </dl>
        <div className="border-t border-line px-5 py-4 sm:px-6">
          <p className="text-[13px] text-ink-muted">In the blend</p>
          <p className="mt-1 text-[15px] leading-6">{names.join(", ") || "None selected"}</p>
          <button
            type="button"
            onClick={onOptimize}
            className="mt-4 h-11 rounded-md bg-forest px-5 text-[15px] font-medium text-surface hover:bg-forest-deep"
          >
            Run optimisation
          </button>
        </div>
      </div>
    );
  }

  const selected =
    result.formulations.find((item) => item.id === selectedId) ?? result.formulations[0];
  const totalBatchKg = ((request.serving_size_g * request.servings) / 1000).toFixed(1);

  async function copyRecipe() {
    const lines = [
      `${request.product_name} — ${selected.label}`,
      `${request.servings} servings × ${request.serving_size_g} g`,
      `Cost ${kes(selected.cost_per_serving_kes)} · protein ${selected.protein_per_serving_g} g · ${selected.energy_kcal} kcal`,
      ...selected.ingredients.map(
        (item) =>
          `${item.name}: ${item.grams_per_serving} g (${item.percent}%)`,
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p className="rounded-md border border-warn/30 bg-warn-bg px-3 py-2 text-[13px] text-warn">
          {error}
        </p>
      ) : null}

      <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-sheet">
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
          <div>
            <p className="text-[12px] text-ink-muted">
              {selected.label}
              {" · "}
              {result.source === "mock" ? "Sample data" : "Live API"}
              {" · "}
              {request.servings} servings
            </p>
            <h2 className="mt-1 font-serif text-[32px] leading-tight text-ink">
              {request.product_name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void copyRecipe()}
            className="text-[13px] text-ink-muted underline-offset-2 hover:text-ink hover:underline"
          >
            {copied ? "Copied" : "Copy sheet"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 divide-x divide-y divide-line border-y border-line sm:grid-cols-3 xl:grid-cols-6 xl:divide-y-0">
          <Figure
            label="Per serving"
            value={kes(selected.cost_per_serving_kes)}
            detail={selected.meets_budget ? `Inside KES ${request.budget_kes}` : `Over KES ${request.budget_kes}`}
            tone={selected.meets_budget ? "money" : "bad"}
          />
          <Figure
            label="Protein"
            value={`${selected.protein_per_serving_g} g`}
            detail={selected.meets_protein ? `Floor ${request.min_protein_g} g` : `Short of ${request.min_protein_g} g`}
            tone={selected.meets_protein ? "ok" : "bad"}
          />
          <Figure label="Energy" value={`${selected.energy_kcal}`} detail="kcal per serving" />
          <Figure
            label="Fibre"
            value={`${selected.fibre_g} g`}
            detail={request.fibre_target_g ? `Target ${request.fibre_target_g} g` : "No target"}
            tone={selected.meets_fibre === false ? "bad" : undefined}
          />
          <Figure
            label="Of the budget"
            value={`${selected.budget_utilization}%`}
            detail={selected.meets_budget ? "Room left" : "Over the cap"}
            tone={selected.meets_budget ? undefined : "bad"}
          />
          <Figure
            label="Whole batch"
            value={kes(selected.total_batch_cost_kes)}
            detail={`${totalBatchKg} kg dry`}
            tone="money"
          />
        </div>
      </section>

      <div className="grid gap-2 sm:grid-cols-3">
        {result.formulations.map((item) => {
          const on = item.id === selected.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`rounded-lg border px-3 py-3 text-left ${
                on ? "border-forest bg-surface shadow-sheet" : "border-line bg-surface/70 hover:border-forest/40"
              }`}
            >
              <span className="flex items-center justify-between gap-2 text-[13px]">
                {item.label}
                {item.id === result.recommended_id ? (
                  <span className="text-[12px] text-forest">Recommended</span>
                ) : null}
              </span>
              <span className="mt-1 block font-serif text-[22px] tabular text-ink">
                {kes(item.cost_per_serving_kes)}
              </span>
              <span className="mt-0.5 block text-[12px] text-ink-muted">
                {item.protein_per_serving_g} g protein · {item.energy_kcal} kcal
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <section className="overflow-hidden rounded-lg border border-line bg-surface">
          <header className="flex items-baseline justify-between border-b border-line px-4 py-3">
            <h3 className="text-[15px]">Mix for one serving</h3>
            <span className="text-[12px] text-ink-muted">{selected.label}</span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[12px] text-ink-muted">
                <tr className="border-b border-line">
                  <th className="px-4 py-2 font-medium">Ingredient</th>
                  <th className="px-3 py-2 text-right font-medium">g</th>
                  <th className="px-3 py-2 text-right font-medium">Batch</th>
                  <th className="w-[34%] px-3 py-2 font-medium">Share</th>
                  <th className="px-4 py-2 text-right font-medium">KES</th>
                </tr>
              </thead>
              <tbody>
                {selected.ingredients.map((item) => {
                  const batchKg = ((item.grams_per_serving * request.servings) / 1000).toFixed(2);
                  return (
                    <tr key={item.id} className="border-b border-line/70 last:border-0">
                      <td className="px-4 py-2.5">
                        <p>{item.name}</p>
                        <p className="text-[12px] text-ink-muted">
                          {INGREDIENT_MAP[item.id]?.localName}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular">{item.grams_per_serving}</td>
                      <td className="px-3 py-2.5 text-right tabular text-ink-muted">{batchKg} kg</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 bg-paper-deep">
                            <div
                              className="h-1.5 bg-forest"
                              style={{ width: `${Math.min(item.percent, 100)}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-[12px] tabular">{item.percent}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right tabular">{item.cost_kes.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <FormulationCharts selected={selected} formulations={result.formulations} />
      </div>

      <ComparisonTable
        formulations={result.formulations}
        selectedId={selected.id}
        onSelect={onSelect}
      />

      <section className="border-l-2 border-forest bg-surface px-4 py-3">
        <p className="text-[12px] text-ink-muted">Why this one</p>
        <p className="mt-1 text-[15px] leading-7">{selected.explanation}</p>
      </section>
    </div>
  );
}

function Spec({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[12px] text-ink-muted">{k}</dt>
      <dd className="mt-0.5 text-[15px]">{v}</dd>
    </div>
  );
}

function ComparisonTable({
  formulations,
  selectedId,
  onSelect,
}: {
  formulations: Formulation[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const rows: Array<[string, (item: Formulation) => string]> = [
    ["Cost / serving", (item) => `KES ${item.cost_per_serving_kes.toFixed(2)}`],
    ["Protein", (item) => `${item.protein_per_serving_g} g`],
    ["Energy", (item) => `${item.energy_kcal} kcal`],
    ["Fibre", (item) => `${item.fibre_g} g`],
    ["Budget used", (item) => `${item.budget_utilization}%`],
    ["Batch cost", (item) => `KES ${item.total_batch_cost_kes.toLocaleString("en-KE")}`],
  ];

  return (
    <section className="overflow-hidden rounded-lg border border-line bg-surface">
      <header className="border-b border-line px-4 py-3">
        <h3 className="text-[15px]">Side by side</h3>
      </header>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-[14px]">
          <thead>
            <tr className="border-b border-line text-[13px] text-ink-muted">
              <th className="px-4 py-2 font-medium"> </th>
              {formulations.map((item) => (
                <th key={item.id} className="px-4 py-2 font-medium">
                  <button type="button" onClick={() => onSelect(item.id)} className="hover:text-ink">
                    {item.label}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, getter]) => (
              <tr key={label} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-2 text-ink-muted">{label}</td>
                {formulations.map((item) => (
                  <td
                    key={item.id}
                    className={`px-4 py-2 tabular ${item.id === selectedId ? "bg-paper font-medium" : ""}`}
                  >
                    {getter(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
