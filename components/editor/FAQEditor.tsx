"use client";

import type { FaqItem } from "@/types/blog";

interface FAQEditorProps {
  value: FaqItem[];
  onChange: (value: FaqItem[]) => void;
}

export function FAQEditor({ value, onChange }: FAQEditorProps) {
  function add() {
    onChange([...value, { question: "", answer: "" }]);
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function update(index: number, field: "question" | "answer", text: string) {
    const next = [...value];
    next[index] = { ...next[index], [field]: text };
    onChange(next);
  }

  return (
    <div className="space-y-4">
      {value.map((item, i) => (
        <div
          key={i}
          className="rounded border border-zinc-200 p-3 dark:border-zinc-700"
        >
          <input
            type="text"
            placeholder="Question"
            value={item.question}
            onChange={(e) => update(i, "question", e.target.value)}
            className="mb-2 w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
          />
          <textarea
            placeholder="Answer"
            value={item.answer}
            onChange={(e) => update(i, "answer", e.target.value)}
            rows={2}
            className="mb-2 w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
          />
          <button
            type="button"
            onClick={() => remove(i)}
            className="text-sm text-red-600 dark:text-red-400"
          >
            Remove FAQ
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="rounded border border-dashed border-zinc-400 px-4 py-2 text-zinc-600 dark:border-zinc-500 dark:text-zinc-400"
      >
        + Add FAQ
      </button>
    </div>
  );
}
