"use client"

import { useState, useRef, useEffect } from "react"

const TAG_COLORS = [
  "bg-gold/15 text-gold border-gold/30",
  "bg-crimson/15 text-crimson border-crimson/30",
  "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "bg-purple-500/15 text-purple-400 border-purple-500/30",
  "bg-amber-500/15 text-amber-500 border-amber-500/30",
  "bg-teal-500/15 text-teal-400 border-teal-500/30",
]

function getTagColor(tag: string): string {
  let hash = 0
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash)
  }
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length]
}

interface TagSelectorProps {
  value: string
  onChange: (value: string) => void
  existingTags: string[]
}

export function TagSelector({ value, onChange, existingTags }: TagSelectorProps) {
  const [input, setInput] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  const tags = value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)

  const suggestions = existingTags.filter(
    (t) =>
      t.toLowerCase().includes(input.toLowerCase()) && !tags.includes(t),
  )

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  function addTag(tag: string) {
    const trimmed = tag.trim()
    if (!trimmed || tags.includes(trimmed)) return
    const newTags = [...tags, trimmed]
    onChange(newTags.join(", "))
    setInput("")
    setShowSuggestions(false)
    inputRef.current?.focus()
  }

  function removeTag(tag: string) {
    const newTags = tags.filter((t) => t !== tag)
    onChange(newTags.join(", "))
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      if (input.trim()) addTag(input)
    }
    if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1])
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex flex-wrap gap-1.5 p-2 bg-bg border border-border min-h-[42px] focus-within:border-gold transition-colors">
        {tags.map((tag) => (
          <span
            key={tag}
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-cinzel uppercase tracking-wider border ${getTagColor(tag)}`}
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:opacity-70 ml-0.5"
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setShowSuggestions(true)
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? "Escribe y pulsa Enter..." : ""}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-cream font-crimson focus:outline-none"
        />
      </div>

      {showSuggestions && input && suggestions.length > 0 && (
        <div className="absolute z-10 mt-1 w-full bg-surface border border-border max-h-40 overflow-auto">
          {suggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => addTag(tag)}
              className="w-full text-left px-3 py-1.5 text-sm font-crimson text-cream hover:bg-gold/10 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export { getTagColor }
