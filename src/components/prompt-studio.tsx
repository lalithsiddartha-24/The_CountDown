"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { useState } from "react";
import { PROMPTS, buildPrompt, inputValue } from "@/lib/prompts";
import { setField, setInput, type AppState } from "@/lib/store";
import { Card, Field, cn } from "./ui";

function PromptEditor({ generated }: { generated: string }) {
  const [text, setText] = useState(generated);
  const [copied, setCopied] = useState(false);
  const edited = text !== generated;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard blocked: user can copy manually */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        rows={16}
        className="field resize-y font-mono text-[12.5px] leading-relaxed text-zinc-200"
        aria-label="Prompt text"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-950 transition hover:bg-white active:scale-[0.98]"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied to clipboard" : "Copy prompt"}
        </button>
        {edited && (
          <button
            type="button"
            onClick={() => setText(generated)}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-200"
          >
            <RotateCcw className="size-3.5" /> Reset edits
          </button>
        )}
        <span className="ml-auto font-mono text-[11px] text-zinc-600">{text.length.toLocaleString()} chars</span>
      </div>
    </div>
  );
}

export function PromptStudio({ state, today }: { state: AppState; today: Date }) {
  const prompt = PROMPTS.find((p) => p.id === state.tab) ?? PROMPTS[0];
  const generated = buildPrompt(prompt, state, today);
  const sunday = today.getDay() === 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <nav className="card flex gap-1 overflow-x-auto rounded-2xl p-1.5 lg:flex-col" role="tablist" aria-label="Prompts">
        {PROMPTS.map((p) => {
          const active = p.id === prompt.id;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setField("tab", p.id)}
              className={cn(
                "relative shrink-0 rounded-xl px-3.5 py-2.5 text-left transition",
                active ? "bg-white/[0.08] text-zinc-100" : "text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="text-xs font-medium">{p.name}</span>
                {p.id === "weekly" && sunday && (
                  <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[9px] font-medium text-amber-300">
                    TODAY
                  </span>
                )}
              </span>
              <span className="mt-0.5 hidden text-[11px] text-zinc-500 lg:block">{p.blurb}</span>
            </button>
          );
        })}
      </nav>

      <Card className="p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={prompt.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {prompt.inputs.length > 0 ? (
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                {prompt.inputs.map((i) => (
                  <Field key={i.key} label={i.label} className={i.multiline ? "sm:col-span-2" : undefined}>
                    {i.options ? (
                      <select
                        className="field bg-zinc-950"
                        value={inputValue(state, i)}
                        onChange={(e) => setInput(i.key, e.target.value)}
                      >
                        {i.options.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    ) : i.multiline ? (
                      <textarea className="field" rows={3} value={inputValue(state, i)} onChange={(e) => setInput(i.key, e.target.value)} />
                    ) : (
                      <input className="field" value={inputValue(state, i)} onChange={(e) => setInput(i.key, e.target.value)} />
                    )}
                  </Field>
                ))}
              </div>
            ) : (
              <p className="mb-4 text-xs text-zinc-500">Auto-populated directly from your live progress.</p>
            )}
            <PromptEditor key={generated} generated={generated} />
          </motion.div>
        </AnimatePresence>
      </Card>
    </div>
  );
}
