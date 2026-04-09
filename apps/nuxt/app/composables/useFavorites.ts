/**
 * Composable pour récupérer les offres depuis l'API (json-server).
 * Story 3-3 : getOffers uniquement (pas de recherche).
 */

export interface Favorite {
  id: number
  title: string
  company: string
  location: string
  type: string
  description?: string
  salary?: string
  contractType?: string
  startDate?: string
  date_add?: string
}

export interface FavoritesError {
  error: string
  status?: number
}

/**
 * Récupère toutes les offres depuis l'API (GET /offers).
 * @throws {FavoritesError} en cas d'erreur réseau ou API
 */
export async function getFavorites(): Promise<Favorite[]> {
  const config = useRuntimeConfig()
  const base = config.public.apiBase as string
  const url = `${base.replace(/\/$/, '')}/favorites`

  try {
    const data = await $fetch<Favorite[]>(url)
    return Array.isArray(data) ? data : []
  } catch (e: unknown) {
    const err = e as { data?: { error?: string }; statusCode?: number }
    throw {
      error: err?.data?.error ?? (e instanceof Error ? e.message : 'Erreur lors du chargement des offres'),
      status: err?.statusCode,
    } as FavoritesError
  }
}

/**
 * Recherche des offres via l'API (GET /offers?q=...).
 * La recherche est server-side (json-server), sans filtrage local.
 * @throws {FavoritesError} en cas d'erreur réseau ou API
 */
export async function searchFavorites(query: string): Promise<Favorite[]> {
  const trimmedQuery = query.trim()
  if (!trimmedQuery) {
    return getFavorites()
  }

  const config = useRuntimeConfig()
  const base = config.public.apiBase as string
  const url = `${base.replace(/\/$/, '')}/favorites?q=${encodeURIComponent(trimmedQuery)}`

  try {
    const data = await $fetch<Favorite[]>(url)
    return Array.isArray(data) ? data : []
  } catch (e: unknown) {
    const err = e as { data?: { error?: string }; statusCode?: number }
    throw {
      error: err?.data?.error ?? (e instanceof Error ? e.message : 'Erreur lors de la recherche des offres'),
      status: err?.statusCode,
    } as FavoritesError
  }
}
