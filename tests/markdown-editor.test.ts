import { describe, it, expect } from "vitest"
import { markdownToHtml } from "@/components/admin/MarkdownEditor"

describe("markdownToHtml", () => {
  it("convierte encabezados H2 y H3", () => {
    expect(markdownToHtml("## Título")).toContain("<h2>Título</h2>")
    expect(markdownToHtml("### Subtítulo")).toContain("<h3>Subtítulo</h3>")
  })

  it("convierte negrita y cursiva", () => {
    expect(markdownToHtml("**negrita**")).toContain("<strong>negrita</strong>")
    expect(markdownToHtml("*cursiva*")).toContain("<em>cursiva</em>")
  })

  it("convierte código inline", () => {
    expect(markdownToHtml("`código`")).toContain("<code>código</code>")
  })

  it("convierte enlaces", () => {
    const html = markdownToHtml("[link](https://70v7.es)")
    expect(html).toContain('<a href="https://70v7.es">link</a>')
  })

  it("convierte imágenes", () => {
    const html = markdownToHtml("![alt](/img.jpg)")
    expect(html).toContain('<img src="/img.jpg" alt="alt" />')
  })

  it("envuelve texto en párrafos", () => {
    const html = markdownToHtml("Texto simple")
    expect(html).toContain("<p>Texto simple</p>")
  })

  it("convierte citas", () => {
    const html = markdownToHtml("> Cita importante")
    expect(html).toContain("<blockquote>")
    expect(html).toContain("Cita importante")
  })

  it("convierte listas", () => {
    const html = markdownToHtml("- Item 1\n- Item 2")
    expect(html).toContain("<li>Item 1</li>")
    expect(html).toContain("<li>Item 2</li>")
  })

  it("escapa HTML", () => {
    const html = markdownToHtml("<script>alert('xss')</script>")
    expect(html).not.toContain("<script>")
    expect(html).toContain("&lt;script&gt;")
  })

  it("devuelve string vacío para entrada vacía", () => {
    expect(markdownToHtml("")).toBe("")
  })
})
