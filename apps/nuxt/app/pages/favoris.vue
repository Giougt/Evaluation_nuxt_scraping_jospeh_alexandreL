<script setup lang="ts">
import type { Offer } from '~/composables/useOffers'


useSeoMeta({
  title: 'Offres de stage',
  description: 'Recherchez et parcourez les offres de stage disponibles.',
})

const offers = ref<Offer[]>([])
const isLoading = ref(true)
const isError = ref(false)
const errorMessage = ref('')
const value = ref(true)

const route = useRoute()

const searchInput = ref('')
const currentQuery = computed(() => {
  const q = route.query.q
  return typeof q === 'string' ? q : ''
})

async function loadOffers() {
  const q = currentQuery.value.trim()
  isLoading.value = true
  isError.value = false
  errorMessage.value = ''
  try {
    offers.value = q ? await searchOffers(q) : await getOffers()
  } catch (e: unknown) {
    const err = e as { error?: string }
    isError.value = true
    errorMessage.value = err?.error ?? 'Erreur lors du chargement des offres'
  } finally {
    isLoading.value = false
  }
}

watch(
  () => currentQuery.value,
  (q) => {
    searchInput.value = q
    loadOffers()
  },
  { immediate: true },
)
</script>

<template>
  <div class="min-h-[calc(100vh-200px)] bg-linear-to-b from-blue-50 to-white">
    <div class="container mx-auto px-4 py-12">
      <!-- Header Section -->
      <div class="text-center mb-10">
        <h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Vos offres de stage favorites</h1>
        <p v-if="currentQuery.trim()" class="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
          Résultats pour : <span class="font-semibold text-blue-600">"{{ currentQuery }}"</span>
        </p>
        <UCheckbox v-model="value" />
      </div>

      <!-- Spinner pendant le chargement -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Message d'erreur -->
      <div v-else-if="isError" class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p class="text-red-800 font-medium">{{ errorMessage }}</p>
        <button
          type="button"
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          @click="loadOffers"
        >
          Réessayer
        </button>
      </div>

      <!-- Message si aucune offre -->
      <div v-else-if="offers.length === 0" class="text-center py-20">
        <p v-if="currentQuery.trim()" class="text-gray-600 text-lg mb-2">
          Aucun résultat trouvé pour <span class="font-semibold">"{{ currentQuery }}"</span>
        </p>
        <p v-else class="text-gray-600 text-lg">Aucune offre disponible pour le moment.</p>
      </div>

      <!-- Nombre de résultats et grille de cartes -->
      <div v-else>
        <p class="text-gray-600 text-sm mb-6 text-center">
          <span class="font-semibold text-gray-900">{{ offers.length }}</span>
          {{ offers.length === 1 ? 'résultat trouvé' : 'résultats trouvés' }}
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <OfferCard v-for="offer in offers" :key="offer.id" :offer="offer" />
        </div>
      </div>
    </div>
  </div>
</template>
