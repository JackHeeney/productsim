'use client'

import { useEffect, useState } from 'react'

export function useTypewriter(text: string, msPerChar = 18, active = true) {
  const [len, setLen] = useState(0)
  const done = !active || len >= text.length
  const visible = active ? text.slice(0, len) : text

  useEffect(() => {
    setLen(0)
  }, [text, active])

  useEffect(() => {
    if (!active || len >= text.length) return
    const id = window.setTimeout(() => setLen((n) => n + 1), msPerChar)
    return () => window.clearTimeout(id)
  }, [active, len, text, msPerChar])

  return {
    visible,
    done,
    skip: () => setLen(text.length),
    progress: text.length ? len / text.length : 1,
  }
}
