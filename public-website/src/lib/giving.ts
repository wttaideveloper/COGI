/** COGI's GiveLively donation form, the same one the current coginternational.org site uses. */
export const GIVELIVELY_URL: string =
  import.meta.env.VITE_GIVELIVELY_URL || 'https://secure.givelively.org/donate/companions-of-grace-international'

export function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(href)
}

/**
 * "Give now" buttons go straight to GiveLively (review, 14 Dec 2026). A button still pointing
 * at the on-site /donate page (or left blank) is sent to the configured GiveLively link instead;
 * any other link set in the admin is kept as entered.
 */
export function giveHref(href: string | undefined, giveUrl?: string): string {
  const target = (href || '').trim()
  if (!target || /^\/donate\/?$/i.test(target)) return giveUrl?.trim() || GIVELIVELY_URL
  return target
}
