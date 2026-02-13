'use client'

import { useCallback } from 'react'
import { useTeleprompterStore } from '@/stores/teleprompterStore'

/** Convert pasted HTML into plain text that preserves structure */
function htmlToPlainText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')

  function walk(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || ''
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return ''

    const el = node as HTMLElement
    const tag = el.tagName.toLowerCase()
    const children = Array.from(el.childNodes).map(walk).join('')

    switch (tag) {
      case 'br':
        return '\n'
      case 'p':
      case 'div':
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6':
      case 'tr':
      case 'blockquote':
        return '\n' + children + '\n'
      case 'li':
        return '\n• ' + children
      case 'ul':
      case 'ol':
        return '\n' + children + '\n'
      default:
        return children
    }
  }

  return walk(doc.body)
    .replace(/\n{3,}/g, '\n\n')  // collapse 3+ newlines to 2
    .trim()
}

export default function TextEditor() {
  const { text, setText } = useTeleprompterStore()

  const wordCount = text
    .split(/\s+/)
    .filter(Boolean).length

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const html = e.clipboardData.getData('text/html')
      if (!html) return // no HTML — let default plain text paste happen

      e.preventDefault()
      const converted = htmlToPlainText(html)

      // Insert at cursor position
      const textarea = e.currentTarget
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const newText =
        text.substring(0, start) + converted + text.substring(end)
      setText(newText)

      // Restore cursor position after React re-render
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd =
          start + converted.length
      })
    },
    [text, setText]
  )

  return (
    <div className="flex flex-col flex-1 gap-2">
      <textarea
        className="w-full flex-1 bg-[#1a1a1a] border border-gray-700 rounded-lg p-4 text-white text-base resize-none focus:outline-none focus:border-blue-500 transition-colors"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={handlePaste}
        placeholder={
          'Paste or type your script here...\n\nTips:\n• Keep sentences short for easy reading\n• Use blank lines to create natural pauses\n• The text will scroll in the teleprompter view'
        }
      />
      <div className="text-sm text-gray-400 text-right">
        {wordCount} {wordCount === 1 ? 'word' : 'words'}
      </div>
    </div>
  )
}
