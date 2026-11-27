"use client";

import { CONSUMERS, INGREDIENTS, PRODUCT_TYPES } from "@/lib/ingredients";
import type { IngredientId, Objective, OptimizeRequest } from "@/lib/types";
import { Field, inputClass } from "./Field";

const OBJECTIVES: { id: Objective; title: string; note: string }[] = [
  { id: "lowest_cost", title: "Lowest cost", note: "Hold the budget" },
  { id: "highest_protein", title: "Highest protein", note: "Push grams first" },
  { id: "balanced", title: "Balanced", note: "Cost and protein" },
];

export function FormulationForm({
  value,
  loading,
  onChange,
  onOptimize,
  onReset,
}: {
  value: OptimizeRequest;
  loading: boolean;
  onChange: (next: OptimizeRequest) => void;
  onOptimize: () => void;
  onReset: () => void;
}) {
  function set<K extends keyof OptimizeRequest>(key: K, next: OptimizeRequest[K]) {
    onChange({ ...value, [key]: next });
  }

  function toggleIngredient(id: IngredientId) {
    const selected = value.ingredients.includes(id);
    const ingredients = selected
      ? value.ingredients.filter((item) => item !== id)
      : [...value.ingredients, id];
    const excluded_ingredients = value.excluded_ingredients.filter((item) => item !== id);
    onChange({ ...value, ingredients, excluded_ingredients });
  }

  function toggleExclude(id: IngredientId) {
    const excluded = value.excluded_ingredients.includes(id);
    const excluded_ingredients = excluded
      ? value.excluded_ingredients.filter((item) => item !== id)
      : [...value.excluded_ingredients, id];
    const ingredients = excluded
      ? value.ingredients.includes(id)
        ? value.ingredients
        : [...value.ingredients, id]
      : value.ingredients.filter((item) => item !== id);
    onChange({ ...value, ingredients, excluded_ingredients });
  }

  const activeCount = value.ingredients.filter(
    (id) => !value.excluded_ingredients.includes(id),
  ).length;
  const totalDryKg = ((value.serving_size_g || 0) * (value.servings || 0)) / 1000;

  return (
    <form
      className="rounded-lg border border-line bg-surface shadow-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        onOptimize();
      }}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5">
        <div>
          <h1 className="font-serif text-[22px] leading-none text-forest">Brief</h1>
          <p className="mt-1 text-[13px] text-ink-muted">
            {totalDryKg.toFixed(1)} kg dry mix · ceiling KES{" "}
            {((value.budget_kes || 0) * (value.servings || 0)).toLocaleString("en-KE")}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-[13px] text-ink-muted underline-offset-2 hover:text-ink hover:underline"
        >
          Reset
        </button>
      </div>

      <div className="space-y-5 px-4 py-4">
        <Field label="Product">
          <input
            className={inputClass}
            value={value.product_name}
            onChange={(event) => set("product_name", event.target.value)}
          />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Type">
            <select
              className={inputClass}
              value={value.product_type ?? ""}
              onChange={(event) => set("product_type", event.target.value)}
            >
              {PRODUCT_TYPES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <Field label="Who it is for">
            <select
              className={inputClass}
              value={value.target_consumer ?? ""}
              onChange={(event) => set("target_consumer", event.target.value)}
            >
              {CONSUMERS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Serving" unit="g">
            <input
              type="number"
              min={20}
              className={`${inputClass} pr-7 tabular`}
              value={value.serving_size_g}
              onChange={(event) => set("serving_size_g", Number(event.target.value))}
            />
          </Field>
          <Field label="Servings" unit="no.">
            <input
              type="number"
              min={1}
              className={`${inputClass} pr-8 tabular`}
              value={value.servings}
              onChange={(event) => set("servings", Number(event.target.value))}
            />
          </Field>
          <Field label="Budget" unit="KES">
            <input
              type="number"
              min={1}
              className={`${inputClass} pr-10 tabular`}
              value={value.budget_kes}
              onChange={(event) => set("budget_kes", Number(event.target.value))}
            />
          </Field>
          <Field label="Protein floor" unit="g">
            <input
              type="number"
              min={0}
              step={0.5}
              className={`${inputClass} pr-7 tabular`}
              value={value.min_protein_g}
              onChange={(event) => set("min_protein_g", Number(event.target.value))}
            />
          </Field>
          <Field label="Fibre" hint="optional" unit="g">
            <input
              type="number"
              min={0}
              step={0.5}
              className={`${inputClass} pr-7 tabular`}
              value={value.fibre_target_g ?? ""}
              onChange={(event) =>
                set(
                  "fibre_target_g",
                  event.target.value === "" ? null : Number(event.target.value),
                )
              }
            />
          </Field>
          <Field label="Calories" hint="optional" unit="kcal">
            <input
              type="number"
              min={0}
              className={`${inputClass} pr-11 tabular`}
              value={value.calorie_target_kcal ?? ""}
              onChange={(event) =>
                set(
                  "calorie_target_kcal",
                  event.target.value === "" ? null : Number(event.target.value),
                )
              }
            />
          </Field>
        </div>

        <div>
          <div className="mb-1 flex items-baseline justify-between">
            <p className="text-[13px] text-ink-muted">Ingredients in stock</p>
            <p className="text-[12px] tabular text-ink-muted">
              {activeCount} of {INGREDIENTS.length}
            </p>
          </div>
          <ul className="border-y border-line">
            {INGREDIENTS.map((item) => {
              const on = value.ingredients.includes(item.id);
              const out = value.excluded_ingredients.includes(item.id);
              const active = on && !out;
              return (
                <li
                  key={item.id}
                  className="flex items-center gap-3 border-b border-line/80 py-2 last:border-b-0"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleIngredient(item.id)}
                    className="h-4 w-4 accent-forest"
                    aria-label={item.name}
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`text-[14px] leading-5 ${out ? "text-ink-muted line-through" : ""}`}>
                      {item.name}
                      <span className="ml-1.5 text-[13px] text-ink-muted no-underline">
                        {item.localName}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleExclude(item.id)}
                    className={`text-[12px] ${out ? "font-medium text-warn" : "text-ink-muted hover:text-ink"}`}
                  >
                    {out ? "Out" : "Exclude"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="mb-2 text-[13px] text-ink-muted">What to optimise</p>
          <div className="grid grid-cols-3 overflow-hidden rounded-md border border-line">
            {OBJECTIVES.map((item) => {
              const active = value.objective === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => set("objective", item.id)}
                  className={`border-r border-line px-2 py-2.5 text-left last:border-r-0 ${
                    active ? "bg-forest text-surface" : "bg-surface hover:bg-paper"
                  }`}
                >
                  <span className="block text-[13px] font-medium leading-4">{item.title}</span>
                  <span className={`mt-1 block text-[11px] leading-4 ${active ? "text-surface/75" : "text-ink-muted"}`}>
                    {item.note}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {activeCount === 0 ? (
          <p className="text-[13px] text-warn">Tick at least one ingredient that is not excluded.</p>
        ) : null}

        <button
          type="submit"
          disabled={loading || activeCount === 0}
          className="h-11 w-full rounded-md bg-forest text-[15px] font-medium text-surface hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-45"
        >
          {loading ? "Working…" : "Run optimisation"}
        </button>
      </div>
    </form>
  );
}
