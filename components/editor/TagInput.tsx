"use client";

import { useState, KeyboardEvent } from "react";

interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}

export function TagInput({
  value,
  onChange,
  placeholder = "Add item…",
}: TagInputProps) {
  const [input, setInput] = useState("");

  function add() {
    const trimmed = input.trim();
    if (!trimmed || value.includes(trimmed)) return;
    onChange([...value, trimmed]);
    setInput("");
  }

  function remove(item: string) {
    onChange(value.filter((x) => x !== item));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    }
  }

  return (
    <div className="flex flex-wrap gap-2 rounded border border-zinc-300 p-2 dark:border-zinc-600 dark:bg-zinc-800">
      {value.map((item) => (
        <span
          key={item}
          className="inline-flex items-center gap-1 rounded bg-zinc-200 px-2 py-0.5 text-sm dark:bg-zinc-700"
        >
          {item}
          <button
            type="button"
            onClick={() => remove(item)}
            className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            ×
          </button>
        </span>
      ))}
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={placeholder}
        className="min-w-[120px] flex-1 border-0 bg-transparent p-1 outline-none"
      />
    </div>
  );
}
