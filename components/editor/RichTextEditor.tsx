"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import { useCallback, useEffect } from "react";

/**
 * Normalize pasted HTML (Word, Google Docs, etc.) so TipTap preserves:
 * - Numbered and bullet lists (ol, ul, li)
 * - Links (a with href)
 * - Bold/strong, italic/em, underline
 * - Headings (h1 -> h2 to avoid H1 in body)
 */
function normalizePasteHtml(html: string): string {
  if (!html || !html.trim()) return html;
  let out = html;

  // 1. H1 -> H2 (no H1 in content)
  out = out
    .replace(/<\s*h1(\s[^>]*)?>([\s\S]*?)<\s*\/\s*h1\s*>/gi, "<h2>$2</h2>")
    .replace(/<h1\b/gi, "<h2")
    .replace(/<\/h1>/gi, "</h2>");

  // 2. Unwrap <p> inside <li> (Docs/Word often wrap list item text in <p>)
  out = out.replace(
    /<li(\s[^>]*)?>(\s*)<p(\s[^>]*)?>([\s\S]*?)<\/p>(\s*)<\/li>/gi,
    "<li$1>$2$4$5</li>"
  );

  // 3. Replace <br> inside empty or single-line <li> that might break list structure
  out = out.replace(/<li(\s[^>]*)?>\s*<br\s*\/?>\s*<\/li>/gi, "<li$1></li>");

  // 4. Ensure links keep href and open in new tab (preserve link text between <a> and </a>)
  out = out.replace(
    /<a\s+[^>]*href\s*=\s*["']([^"']*)["'][^>]*>/gi,
    (_, href) =>
      `<a href="${href.replace(/&amp;/g, "&")}" target="_blank" rel="noopener">`
  );

  // 5. Strip class/style from list wrappers that can confuse parser (keep ol/ul/li tags)
  out = out.replace(/<(ol|ul|li)\s+[^>]*(class|style)\s*=\s*["'][^"']*["'][^>]*>/gi, "<$1>");

  // 6. Google Docs: sometimes uses div with list-style-type for lists -> convert to ul/ol
  out = out.replace(
    /<div[^>]*style\s*=\s*["'][^"']*list-style-type\s*:\s*decimal[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi,
    "<ol>$1</ol>"
  );
  out = out.replace(
    /<div[^>]*style\s*=\s*["'][^"']*list-style-type\s*:\s*disc[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi,
    "<ul>$1</ul>"
  );

  return out;
}

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
  }),
  Underline,
  Link.configure({ openOnClick: false, HTMLAttributes: { target: "_blank" } }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Image.configure({ inline: false, allowBase64: true }),
];

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write content…",
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions,
    content: value,
    editorProps: {
      transformPastedHTML(html) {
        return normalizePasteHtml(html);
      },
    },
    onUpdate: ({ editor }) => {
      let html = editor.getHTML();
      html = html.replace(/<\s*h1\b/gi, "<h2").replace(/<\/h1>/gi, "</h2>");
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (value !== current && value !== "<p></p>") {
      editor.commands.setContent(value, false);
    }
  }, [value, editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const previous = editor.getAttributes("link").href;
    const url = window.prompt("URL", previous || "https://");
    if (url) editor.chain().focus().setLink({ href: url }).run();
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="rounded border border-zinc-300 dark:border-zinc-600">
      <EditorToolbar editor={editor} onSetLink={setLink} />
      <EditorContent
        editor={editor}
        className="blog-prose min-h-[120px] px-3 py-2 prose prose-sm dark:prose-invert max-w-none"
      />
    </div>
  );
}

function EditorToolbar({
  editor,
  onSetLink,
}: {
  editor: Editor;
  onSetLink: () => void;
}) {
  const wrap = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    fn();
  };

  return (
    <div className="flex flex-wrap gap-1 border-b border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-800">
      <button
        type="button"
        onClick={wrap(() => editor.chain().focus().toggleBold().run())}
        className={editor.isActive("bold") ? "rounded bg-zinc-300 px-2 py-1" : "rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"}
      >
        B
      </button>
      <button
        type="button"
        onClick={wrap(() => editor.chain().focus().toggleItalic().run())}
        className={editor.isActive("italic") ? "rounded bg-zinc-300 px-2 py-1" : "rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"}
      >
        I
      </button>
      <button
        type="button"
        onClick={wrap(() => editor.chain().focus().toggleUnderline().run())}
        className={editor.isActive("underline") ? "rounded bg-zinc-300 px-2 py-1" : "rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"}
      >
        U
      </button>
      <button
        type="button"
        onClick={wrap(() => editor.chain().focus().toggleStrike().run())}
        className={editor.isActive("strike") ? "rounded bg-zinc-300 px-2 py-1" : "rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"}
      >
        S
      </button>
      <span className="mx-1 border-l border-zinc-300 dark:border-zinc-600" />
      <button type="button" onClick={wrap(() => editor.chain().focus().toggleHeading({ level: 2 }).run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        H2
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().toggleHeading({ level: 3 }).run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        H3
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().toggleHeading({ level: 4 }).run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        H4
      </button>
      <span className="mx-1 border-l border-zinc-300 dark:border-zinc-600" />
      <button type="button" onClick={wrap(() => editor.chain().focus().toggleBulletList().run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        •
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().toggleOrderedList().run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        1.
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().toggleBlockquote().run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        "
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().toggleCode().run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        &lt;/&gt;
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().setHorizontalRule().run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        —
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().setTextAlign("left").run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        ←
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().setTextAlign("center").run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        ↔
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().setTextAlign("right").run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        →
      </button>
      <button type="button" onClick={onSetLink} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        Link
      </button>
      <button
        type="button"
        onClick={() => {
          const url = window.prompt("Image URL");
          if (url) editor.chain().focus().setImage({ src: url }).run();
        }}
        className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"
      >
        Img
      </button>
      <span className="mx-1 border-l border-zinc-300 dark:border-zinc-600" />
      <button type="button" onClick={wrap(() => editor.chain().focus().undo().run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        Undo
      </button>
      <button type="button" onClick={wrap(() => editor.chain().focus().redo().run())} className="rounded px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        Redo
      </button>
    </div>
  );
}
