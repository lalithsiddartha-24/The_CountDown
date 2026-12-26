"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronsUpDown, Layers, Search } from "lucide-react";
import { modules, problems } from "@/lib/dsa";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "./PaceBar";

const topics = ["All topics", ...modules.map((m) => m.name)];
const tasks = [problems, ...modules.map((m) => m.items.filter((i) => i.kind === "Problem"))];

export function TopicPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const done = usePrep((s) => s.data.dsa.done);
  return (
    <Combobox.Root
      items={topics}
      value={value || null}
      autoHighlight
      onValueChange={(topic) => onChange(topic === topics[0] ? "" : (topic ?? ""))}
    >
      <Combobox.Trigger
        aria-label="Browse topics"
        className="flex h-10 min-w-0 flex-[1_1_11rem] items-center gap-2 rounded-xl border bg-card px-3 text-sm hover:bg-muted data-[popup-open]:border-primary/60 sm:max-w-64"
      >
        <Layers className="size-4 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate text-left">{value || "Browse topics"}</span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner align="start" sideOffset={6} collisionPadding={12} className="z-50">
          <Combobox.Popup className="flex max-h-[min(28rem,var(--available-height))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0">
            <div className="flex items-center gap-2 border-b px-4 focus-within:border-primary/60">
              <Search className="size-4 text-muted-foreground" />
              <Combobox.Input
                placeholder="Search topics"
                aria-label="Search topics"
                className="h-12 min-w-0 flex-1 bg-transparent text-base focus-visible:outline-none! sm:text-sm"
              />
            </div>
            <Combobox.Empty className="p-4 text-sm text-muted-foreground empty:hidden">
              No matching topics
            </Combobox.Empty>
            <Combobox.List className="min-h-0 overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin] [scrollbar-color:var(--border)_transparent]">
              {(topic: string) => {
                const index = topics.indexOf(topic);
                const count = tasks[index].filter((x) => done[x.key]).length;
                const total = tasks[index].length;
                return (
                  <Combobox.Item
                    key={topic}
                    value={topic}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm outline-none data-[highlighted]:bg-muted aria-selected:bg-primary/10 aria-selected:text-primary"
                  >
                    <span className="grid w-5 shrink-0 place-items-center font-mono text-xs text-muted-foreground">
                      {topic === value ? (
                        <Check className="size-4 text-primary" />
                      ) : index ? (
                        String(index).padStart(2, "0")
                      ) : (
                        <Layers className="size-4" />
                      )}
                    </span>
                    <span className="flex-1">{topic}</span>
                    <div className="hidden w-12 sm:block">
                      <PaceBar
                        value={count / total}
                        className="h-1"
                        color={count === total ? "var(--success)" : "var(--primary)"}
                      />
                    </div>
                    <span
                      className={`min-w-12 text-right font-mono text-xs ${count === total ? "text-success" : "text-muted-foreground"}`}
                    >
                      {count}/{total}
                    </span>
                  </Combobox.Item>
                );
              }}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
