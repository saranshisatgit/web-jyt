// #2722 — shared by the client toggle and the server layout. Kept out of the
// 'use client' toggle file: a server component importing a value from a
// client module receives a reference, not the string.
export const THEME_KEY = 'jyt-theme'

/** Runs in <head> before paint; keep it tiny and dependency-free. */
export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem('${THEME_KEY}')==='dark'){var e=document.documentElement;e.dataset.theme='dark';e.classList.add('dark')}}catch(_){}`
