"use client"

import { useState, useRef, useCallback } from "react"

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
}

const TOOLBAR_ACTIONS = [
  { label: "B", title: "Negrita", prefix: "**", suffix: "**" },
  { label: "I", title: "Cursiva", prefix: "*", suffix: "*" },
  { label: "H2", title: "Encabezado 2", prefix: "\n## ", suffix: "\n", block: true },
  { label: "H3", title: "Encabezado 3", prefix: "\n### ", suffix: "\n", block: true },
  { label: "UL", title: "Lista", prefix: "\n- ", suffix: "\n", block: true },
  { label: "OL", title: "Lista numerada", prefix: "\n1. ", suffix: "\n", block: true },
  { label: "\"", title: "Cita", prefix: "\n> ", suffix: "\n", block: true },
  { label: "</>", title: "Código", prefix: "`", suffix: "`" },
  { label: "Link", title: "Enlace", prefix: "[", suffix: "](url)" },
  { label: "Img", title: "Imagen", prefix: "![alt](", suffix: ")" },
] as const

function markdownToHtml(md: string): string {
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")

  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>")
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>")
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>")
  html = html.replace(/`(.+?)`/g, "<code>$1</code>")
  html = html.replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />')
  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
  html = html.replace(/^&gt; (.+)$/gm, "<blockquote><p>$1</p></blockquote>")
  html = html.replace(/^- (.+)$/gm, "<li>$1</li>")
  html = html.replace(/^(\d+)\. (.+)$/gm, "<li>$2</li>")
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (match) => {
    if (match.includes("<li>")) return `<ul>${match}</ul>`
    return match
  })

  const paragraphs = html.split(/\n\n+/)
  html = paragraphs
    .map((p) => {
      const trimmed = p.trim()
      if (!trimmed) return ""
      if (/^<(h[23]|ul|ol|blockquote|li|img)/.test(trimmed)) return trimmed
      if (trimmed.startsWith("<")) return trimmed
      return `<p>${trimmed.replace(/\n/g, "<br />")}</p>`
    })
    .filter(Boolean)
    .join("\n")

  return html
}

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const [mode, setMode] = useState<"write" | "preview" | "split">("split")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const insertMarkdown = useCallback(
    (prefix: string, suffix: string) => {
      const ta = textareaRef.current
      if (!ta) return

      const start = ta.selectionStart
      const end = ta.selectionEnd
      const selected = value.substring(start, end)
      const before = value.substring(0, start)
      const after = value.substring(end)
      const insertion = `${prefix}${selected || "texto"}${suffix}`

      onChange(before + insertion + after)

      requestAnimationFrame(() => {
        ta.focus()
        const newPos = start + prefix.length
        const newEnd = newPos + (selected || "texto").length
        ta.setSelectionRange(newPos, newEnd)
      })
    },
    [value, onChange],
  )

  const preview = markdownToHtml(value)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 flex-wrap">
          {TOOLBAR_ACTIONS.map((action) => (
            <button
              key={action.label}
              type="button"
              title={action.title}
              onClick={() => insertMarkdown(action.prefix, action.suffix)}
              className="px-2 py-1 text-xs font-mono bg-bg border border-border text-cream hover:border-gold hover:text-gold transition-colors"
            >
              {action.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {(["write", "split", "preview"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2 py-1 text-[10px] font-cinzel uppercase tracking-wider transition-colors ${
                mode === m
                  ? "bg-gold text-bg"
                  : "text-muted hover:text-cream"
              }`}
            >
              {m === "write" ? "Editar" : m === "preview" ? "Vista" : "Split"}
            </button>
          ))}
        </div>
      </div>

      <div className={`${mode === "split" ? "grid grid-cols-2 gap-4" : ""}`}>
        {mode !== "preview" && (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={20}
            placeholder="Escribe en Markdown..."
            className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none resize-y leading-relaxed"
          />
        )}
        {mode !== "write" && (
          <div
            className="prose prose-sm max-w-none p-4 border border-border bg-white/50 overflow-auto
              prose-headings:font-cinzel prose-headings:text-cream prose-headings:tracking-wider
              prose-p:text-cream/70 prose-p:font-crimson prose-p:leading-relaxed
              prose-a:text-gold prose-a:no-underline hover:prose-a:underline
              prose-strong:text-cream
              prose-blockquote:border-gold prose-blockquote:text-cream/60
              prose-li:text-cream/70 prose-li:font-crimson
              prose-img:border prose-img:border-border"
            style={{ minHeight: mode === "split" ? "480px" : "400px" }}
            dangerouslySetInnerHTML={{ __html: preview || '<p class="text-muted">Vista previa aparecerá aquí...</p>' }}
          />
        )}
      </div>
    </div>
  )
}

export { markdownToHtml }
