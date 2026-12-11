import { cookies, headers } from 'next/headers'
import { COOKIE_NAME, DEFAULT_LOCALE, LOCALES, type LocaleCode } from '@/lib/i18n/config'

const known = (v: string | null | undefined): v is LocaleCode => !!v && LOCALES.some((l) => l.code === v)

/**
 * The visitor's locale on the server: the proxy's `x-locale`, else the
 * locale cookie (the proxy sets `x-locale` on the response, which a page
 * does not always see), else the default.
 */
export async function requestLocale(): Promise<LocaleCode> {
  const h = (await headers()).get('x-locale')
  if (known(h)) return h
  const c = (await cookies()).get(COOKIE_NAME)?.value
  return known(c) ? c : DEFAULT_LOCALE
}
