"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Formulation } from "@/lib/types";

export const MIX_COLORS = [
  "#1B3B2B",
  "#3D6B4F",
  "#709B7E",
  "#C88A2E",
  "#8A6B4A",
  "#A2BEB0",
  "#D9AE62",
  "#4E6357",
];

type ChartMode = "mix" | "compare";

export function FormulationCharts({
  selected,
  formulations,
}: {
  selected: Formulation;
  formulations: Formulation[];
}) {
  const [mode, setMode] = useState<ChartMode>("mix");

  const pieData = selected.ingredients.map((item, index) => ({
    name: item.name,
    value: item.percent,
    grams: item.grams_per_serving,
    cost: item.cost_kes,
    color: MIX_COLORS[index % MIX_COLORS.length],
  }));

  const compareData = formulations.map((f) => ({
    name: f.label,
    cost: f.cost_per_serving_kes,
    protein: f.protein_per_serving_g,
    fibre: f.fibre_g,
  }));

  return (
    <div className="flex h-full flex-col rounded-lg border border-line bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[15px] text-ink">
            {mode === "mix" ? "Share of the cup" : "Cost against protein"}
          </h3>
          <p className="text-[12px] text-ink-muted">{selected.label}</p>
        </div>

        <div className="inline-flex rounded-xl border border-rule bg-surface-subtle p-1">
          <button
            type="button"
            onClick={() => setMode("mix")}
            className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition ${
              mode === "mix"
                ? "bg-forest text-white shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Mix share
          </button>
          <button
            type="button"
            onClick={() => setMode("compare")}
            className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition ${
              mode === "compare"
                ? "bg-forest text-white shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Trade-offs
          </button>
        </div>
      </div>

      {mode === "mix" ? (
        <div className="flex flex-1 flex-col justify-between">
          <div className="relative h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="none"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as (typeof pieData)[number];
                    return (
                      <div className="rounded-xl border border-rule bg-surface px-3 py-2 text-[12px] shadow-card">
                        <p className="font-semibold text-ink">{row.name}</p>
                        <p className="mt-0.5 font-mono text-ink-muted tabular">
                          {row.value}% · {row.grams} g · KES {row.cost.toFixed(2)}
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[18px] font-semibold text-ink tabular">
                {selected.protein_per_serving_g}g
              </span>
              <span className="text-[11px] text-ink-muted">protein</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-rule pt-3">
            {pieData.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center justify-between gap-2 text-[12px]"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="truncate text-ink">{entry.name}</span>
                </span>
                <span className="shrink-0 font-mono font-medium text-ink-muted tabular">
                  {entry.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between">
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={compareData}
                margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E4DED0"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#5A665E" }}
                  axisLine={{ stroke: "#E4DED0" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#5A665E" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(27, 59, 43, 0.04)" }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as (typeof compareData)[number];
                    return (
                      <div className="rounded-xl border border-rule bg-surface px-3 py-2 text-[12px] shadow-card">
                        <p className="font-semibold text-ink">{label}</p>
                        <p className="mt-1 font-mono text-forest tabular">
                          Cost: KES {row.cost.toFixed(2)}
                        </p>
                        <p className="font-mono text-[#C88A2E] tabular">
                          Protein: {row.protein} g
                        </p>
                        <p className="font-mono text-ink-muted tabular">
                          Fibre: {row.fibre} g
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="cost"
                  name="Cost (KES)"
                  fill="#1B3B2B"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="protein"
                  name="Protein (g)"
                  fill="#C88A2E"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex items-center justify-center gap-5 border-t border-rule pt-3 text-[12px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-forest" />
              Cost / serving (KES)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#C88A2E]" />
              Protein (g)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
