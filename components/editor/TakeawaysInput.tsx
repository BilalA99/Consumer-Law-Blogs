"use client";

import { useState } from "react";

interface TakeawaysInputProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function TakeawaysInput({ value, onChange }: TakeawaysInputProps) {
  const [newItem, setNewItem] = useState("");

  function add() {
    const trimmed = newItem.trim();
    if (!trimmed) return;
    onChange([...value, trimmed]);
    setNewItem("");
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function update(index: number, text: string) {
    const next = [...value];
    next[index] = text;
    onChange(next);
  }

  function move(index: number, dir: "up" | "down") {
    const j = dir === "up" ? index - 1 : index + 1;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  }

  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="flex gap-2">
          <span className="text-zinc-500">{i + 1}.</span>
          <input
            type="text"
            value={item}
            onChange={(e) => update(i, e.target.value)}
            className="flex-1 rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
          />
          <button
            type="button"
            onClick={() => move(i, "up")}
            disabled={i === 0}
            className="rounded border px-2 disabled:opacity-50"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => move(i, "down")}
            disabled={i === value.length - 1}
            className="rounded border px-2 disabled:opacity-50"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => remove(i)}
            className="text-red-600 dark:text-red-400"
          >
            Remove
          </button>
        </div>
      ))}
      <div className="flex gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="New takeaway"
          className="flex-1 rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
        />
        <button
          type="button"
          onClick={add}
          className="rounded border border-zinc-300 px-4 py-2 dark:border-zinc-600"
        >
          Add
        </button>
      </div>
    </div>
  );
}
