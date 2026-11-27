"use client";

import { useEffect, useRef, useState } from "react";
import type { CopilotMessage } from "@/lib/types";

const PRESETS = [
  "Reduce cost",
  "Increase protein",
  "Remove soy",
  "Scale to 300 servings",
  "Explain this formulation",
];

export function CopilotPanel({
  messages,
  loading,
  onSend,
}: {
  messages: CopilotMessage[];
  loading: boolean;
  onSend: (message: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function submit(text: string) {
    const next = text.trim();
    if (!next || loading) return;
    onSend(next);
    setDraft("");
  }

  return (
    <aside className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-sheet xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)]">
      <header className="border-b border-line px-4 py-3.5">
        <h2 className="font-serif text-[22px] leading-none text-forest">Changes</h2>
        <p className="mt-1.5 text-[13px] text-ink-muted">
          These rewrite the brief and run the mix again.
        </p>
      </header>

      <div className="border-b border-line">
        {PRESETS.map((item) => (
          <button
            key={item}
            type="button"
            disabled={loading}
            onClick={() => submit(item)}
            className="block w-full border-b border-line/70 px-4 py-2.5 text-left text-[14px] last:border-b-0 hover:bg-paper disabled:opacity-50"
          >
            {item}
          </button>
        ))}
      </div>

      <div className="min-h-[180px] flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <p className="text-[13px] leading-6 text-ink-muted">
            Pick a change above, or type your own. The numbers on the sheet update from the same optimiser.
          </p>
        ) : null}
        {messages.map((item) => (
          <div key={item.id} className={item.role === "user" ? "text-right" : "text-left"}>
            <p
              className={`inline-block max-w-[95%] px-3 py-2 text-left text-[14px] leading-6 ${
                item.role === "user" ? "bg-forest text-surface" : "bg-paper text-ink"
              }`}
            >
              {item.content}
            </p>
          </div>
        ))}
        {loading ? <p className="text-[13px] text-ink-muted">Updating the brief…</p> : null}
        <div ref={endRef} />
      </div>

      <form
        className="flex gap-2 border-t border-line p-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
      >
        <input
          className="h-10 min-w-0 flex-1 rounded-md border border-line bg-surface px-2.5 text-[14px] outline-none focus:border-forest"
          placeholder="e.g. drop groundnuts"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="submit"
          disabled={loading || !draft.trim()}
          className="rounded-md bg-forest px-3 text-[13px] text-surface disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </aside>
  );
}
