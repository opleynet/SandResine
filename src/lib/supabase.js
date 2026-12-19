import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL || 'https://wseyulaxxlekzhhnnfqq.supabase.co'
const key = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_EMotmTKfXHOvWopDaGWE-g_BAa9YXzG'

export const supabase = createClient(url, key, {
  auth: { storageKey: 'sandresine-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

export const STATUS = {
  en_cours: { label: 'En cours', icon: '🛠️' },
  en_livraison: { label: 'En livraison', icon: '🚚' },
  livre: { label: 'Livrée', icon: '🎀' },
  annule: { label: 'Annulée', icon: '✖️' },
}

export const CARRIERS = {
  colissimo: { label: 'Colissimo / La Poste', url: (n) => `https://www.laposte.fr/outils/suivre-vos-envois?code=${encodeURIComponent(n)}` },
  mondial_relay: { label: 'Mondial Relay', url: (n) => `https://www.mondialrelay.fr/suivi-de-colis/?NumeroExpedition=${encodeURIComponent(n)}` },
  chronopost: { label: 'Chronopost', url: (n) => `https://www.chronopost.fr/tracking-no-cms/suivi-page?listeNumerosLT=${encodeURIComponent(n)}` },
  dpd: { label: 'DPD', url: (n) => `https://trace.dpd.fr/fr/trace/${encodeURIComponent(n)}` },
  ups: { label: 'UPS', url: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}&loc=fr_FR` },
  autre: { label: 'Autre', url: () => '' },
}

export function trackingLink(order) {
  if (order.tracking_url) return order.tracking_url
  if (!order.tracking_number) return ''
  const c = CARRIERS[order.carrier] || CARRIERS.colissimo
  return c.url(order.tracking_number)
}

export const euro = (n) => Number(n || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
export const dateFr = (d) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '')
