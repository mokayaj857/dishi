"use client";

import { useState } from "react";
import {
  DEMO_PRESETS,
  askCopilot,
  defaultRequest,
  optimizeFormulation,
} from "@/lib/api";
import type {
  CopilotMessage,
  OptimizeRequest,
  OptimizeResponse,
} from "@/lib/types";
import { CopilotPanel } from "./CopilotPanel";
import { FormulationForm } from "./FormulationForm";
import { ResultsPanel } from "./ResultsPanel";

type Tab = "brief" | "sheet" | "copilot";

export function Workspace() {
  const [request, setRequest] = useState<OptimizeRequest>(defaultRequest);
  const [result, setResult] = useState<OptimizeResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [tab, setTab] = useState<Tab>("brief");
  const [activePreset, setActivePreset] = useState<string>("school-porridge");

  const usingMock =
    process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
    !process.env.NEXT_PUBLIC_API_URL;

  async function runOptimize(nextRequest = request, moveToSheet = true) {
    setLoading(true);
    setError(null);
    try {
      const data = await optimizeFormulation(nextRequest);
      setResult(data);
      setSelectedId(data.recommended_id);
      if (moveToSheet) setTab("sheet");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Optimization failed");
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(presetId: string) {
    const found = DEMO_PRESETS.find((item) => item.id === presetId);
    if (!found) return;
    setActivePreset(presetId);
    setRequest(found.request);
    setError(null);
    if (result) {
      void runOptimize(found.request, false);
    }
  }

  function resetBrief() {
    const initial = defaultRequest();
    setActivePreset("school-porridge");
    setRequest(initial);
    setError(null);
  }

  async function sendCopilot(content: string) {
    const userMessage: CopilotMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    };
    setMessages((current) => [...current, userMessage]);
    setCopilotLoading(true);
    try {
      const response = await askCopilot({
        message: content,
        current_request: request,
        last_result: result,
      });
      if (response.updated_request) {
        setRequest(response.updated_request);
      }
      if (response.result) {
        setResult(response.result);
        setSelectedId(response.result.recommended_id);
      }
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.reply,
        },
      ]);
    } catch (err) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "That change could not be applied.",
        },
      ]);
    } finally {
      setCopilotLoading(false);
    }
  }

  return (
    <div className="min-h-full">
      <div className="h-1.5 bg-forest" />
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-6 px-4 py-4 sm:px-6">
          <div>
            <p className="font-serif text-[28px] leading-none text-forest">DishiSmart</p>
            <p className="mt-1.5 text-[13px] text-ink-muted">
              School meals and product formulation
            </p>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                title={preset.description}
                onClick={() => applyPreset(preset.id)}
                className={`rounded-md px-2.5 py-1 text-[13px] ${
                  activePreset === preset.id
                    ? "bg-forest text-surface"
                    : "text-ink-muted hover:bg-paper hover:text-ink"
                }`}
              >
                {preset.label}
              </button>
            ))}
            <span className="ml-2 text-[12px] text-ink-muted">
              {usingMock ? "Sample data" : "Live API"}
            </span>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-paper xl:hidden">
        <div className="mx-auto flex max-w-[1440px] px-4">
          {(
            [
              ["brief", "Brief"],
              ["sheet", "Sheet"],
              ["copilot", "Changes"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`mr-5 border-b-2 py-3 text-[14px] ${
                tab === id
                  ? "border-forest font-medium text-forest"
                  : "border-transparent text-ink-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto grid max-w-[1440px] items-start gap-5 px-4 py-5 sm:px-6 xl:grid-cols-[340px_minmax(0,1fr)_300px]">
        <section className={tab === "brief" ? "block" : "hidden xl:block"}>
          <FormulationForm
            value={request}
            loading={loading}
            onChange={(next) => {
              setActivePreset("");
              setRequest(next);
            }}
            onOptimize={() => void runOptimize()}
            onReset={resetBrief}
          />
        </section>

        <section className={tab === "sheet" ? "block" : "hidden xl:block"}>
          <ResultsPanel
            request={request}
            result={result}
            selectedId={selectedId}
            loading={loading}
            error={error}
            onSelect={setSelectedId}
            onOptimize={() => void runOptimize()}
          />
        </section>

        <section className={tab === "copilot" ? "block" : "hidden xl:block"}>
          <CopilotPanel
            messages={messages}
            loading={copilotLoading}
            onSend={(message) => void sendCopilot(message)}
          />
        </section>
      </main>
    </div>
  );
}
