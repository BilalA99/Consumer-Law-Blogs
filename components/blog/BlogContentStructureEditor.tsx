"use client";

import type { Section, Subsection } from "@/types/blog";
import { RichTextEditor } from "@/components/editor/RichTextEditor";

interface BlogContentStructureEditorProps {
  sections: Section[];
  onChange: (sections: Section[]) => void;
}

export function BlogContentStructureEditor({
  sections,
  onChange,
}: BlogContentStructureEditorProps) {
  function updateSection(index: number, patch: Partial<Section>) {
    const next = [...sections];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  }

  function updateSubsection(
    sectionIndex: number,
    subIndex: number,
    patch: Partial<Subsection>
  ) {
    const next = [...sections];
    const subs = [...(next[sectionIndex].subsections || [])];
    subs[subIndex] = { ...subs[subIndex], ...patch };
    next[sectionIndex] = { ...next[sectionIndex], subsections: subs };
    onChange(next);
  }

  function addSection() {
    onChange([
      ...sections,
      {
        title: "New Section",
        h2_header: "New Section",
        content_html: "",
        subsections: [],
      },
    ]);
  }

  function removeSection(index: number) {
    onChange(sections.filter((_, i) => i !== index));
  }

  function moveSection(index: number, dir: "up" | "down") {
    const next = [...sections];
    const j = dir === "up" ? index - 1 : index + 1;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  }

  function addSubsection(sectionIndex: number) {
    const next = [...sections];
    const subs = [...(next[sectionIndex].subsections || [])];
    subs.push({ h3_header: "New Subsection", content_html: "" });
    next[sectionIndex] = { ...next[sectionIndex], subsections: subs };
    onChange(next);
  }

  function removeSubsection(sectionIndex: number, subIndex: number) {
    const next = [...sections];
    const subs = (next[sectionIndex].subsections || []).filter(
      (_, i) => i !== subIndex
    );
    next[sectionIndex] = { ...next[sectionIndex], subsections: subs };
    onChange(next);
  }

  function updateSectionHeader(index: number, header: string) {
    updateSection(index, { title: header, h2_header: header });
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Each section has one header (H2) and optional subsections with their own headers (H3). Body content uses the toolbar headings (H2/H3/H4) and lists as needed.
      </p>
      {sections.map((section, i) => (
        <div
          key={i}
          className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-700"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1">
              <label className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Section header (H2)
              </label>
              <input
                type="text"
                placeholder="e.g. Understanding Your Rights"
                value={section.h2_header}
                onChange={(e) => updateSectionHeader(i, e.target.value)}
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
            </div>
            <input
              type="url"
              placeholder="Video URL (optional)"
              value={section.video_url ?? ""}
              onChange={(e) =>
                updateSection(i, {
                  video_url: e.target.value.trim() || undefined,
                })
              }
              className="w-48 rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
            />
            <div className="flex items-end gap-1">
              <button
                type="button"
                onClick={() => moveSection(i, "up")}
                disabled={i === 0}
                className="rounded border border-zinc-300 px-2 py-2 disabled:opacity-50 dark:border-zinc-600"
                title="Move section up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveSection(i, "down")}
                disabled={i === sections.length - 1}
                className="rounded border border-zinc-300 px-2 py-2 disabled:opacity-50 dark:border-zinc-600"
                title="Move section down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeSection(i)}
                className="rounded border border-red-300 px-2 py-2 text-red-600 dark:border-red-700 dark:text-red-400"
              >
                Remove section
              </button>
            </div>
          </div>

          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium">
              Section content (paragraphs, lists — use H2/H3/H4 in toolbar for headings inside body)
            </label>
            <RichTextEditor
              value={section.content_html}
              onChange={(html) => updateSection(i, { content_html: html })}
            />
          </div>

          <div className="ml-4 space-y-3 border-l-2 border-zinc-200 pl-4 dark:border-zinc-700">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Subsections (H3 headers with their own content)</span>
              <button
                type="button"
                onClick={() => addSubsection(i)}
                className="rounded border border-zinc-300 px-2 py-1 text-sm dark:border-zinc-600"
              >
                + Add subsection
              </button>
            </div>
            {(section.subsections || []).map((sub, j) => (
              <div
                key={j}
                className="rounded border border-zinc-100 p-3 dark:border-zinc-700"
              >
                <div className="mb-2 flex gap-2">
                  <div className="min-w-0 flex-1">
                    <label className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Subsection header (H3)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. How to File a Complaint"
                      value={sub.h3_header}
                      onChange={(e) =>
                        updateSubsection(i, j, { h3_header: e.target.value })
                      }
                      className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSubsection(i, j)}
                    className="self-end rounded border border-red-300 px-2 py-2 text-sm text-red-600 dark:border-red-700 dark:text-red-400"
                  >
                    Remove
                  </button>
                </div>
                <label className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Subsection content
                </label>
                <RichTextEditor
                  value={sub.content_html}
                  onChange={(html) =>
                    updateSubsection(i, j, { content_html: html })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addSection}
        className="rounded border border-dashed border-zinc-400 px-4 py-2 text-zinc-600 dark:border-zinc-500 dark:text-zinc-400"
      >
        + Add section
      </button>
    </div>
  );
}
