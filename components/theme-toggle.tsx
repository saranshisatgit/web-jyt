'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from '@medusajs/icons'
import { THEME_KEY } from '@/lib/theme'

/**
 * Light / dark switch (#2722). The choice is remembered in localStorage
 * (`jyt-theme`) and applied before first paint by the inline script in
 * app/layout.tsx, so a dark visitor never sees a white flash.
 *
 * Light is the default on purpose: older pages still hard-code colours and
 * have not been swept for dark yet, so we do not follow the OS setting.
 */

export function applyTheme(theme: 'light' | 'dark') {
  const el = document.documentElement
  if (theme === 'dark') {
    el.dataset.theme = 'dark'
    el.classList.add('dark')
  } else {
    delete el.dataset.theme
    el.classList.remove('dark')
  }
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    // Belt and braces: the <head> script sets the theme before paint, but if
    // React ever regenerates the root after a hydration mismatch, the
    // attribute is lost. Re-apply the saved choice once mounted.
    let saved: string | null = null
    try {
      saved = localStorage.getItem(THEME_KEY)
    } catch {
      /* storage blocked */
    }
    const isDark = saved === 'dark' || document.documentElement.dataset.theme === 'dark'
    if (isDark) applyTheme('dark')
    setDark(isDark)
  }, [])

  const toggle = () => {
    const next = dark ? 'light' : 'dark'
    applyTheme(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      /* private mode: the switch still works for this visit */
    }
    setDark(!dark)
  }

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={dark}
      title={dark ? 'Light theme' : 'Dark theme'}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  )
}

