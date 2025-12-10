<script setup>
  import '@12100516/jsau-npmpackage/css/index.css'
  import '@12100516/jsau-npmpackage/js/index.js'
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import ObservationsPreviewIndex from '@/components/ObservationsPreviewIndex.vue'
  import ObservastionsFromIndex from '@/components/ObservationsFormIndex.vue'

  const images = ref([])
  const loading = ref(false)
  const error = ref(null)

  const router = useRouter()

  async function getAllObservations() {
    loading.value = true
    try {
      const res = await fetch('/api/observations/')
      if (!res.ok) throw new Error(`Erreur ${res.status}`)
      images.value = await res.json()
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  onMounted(getAllObservations)

  function ObservationsAjouter() {
    getAllObservations()
  }
</script>

<template>
  <main>
    <h1>Bienvenue</h1>

    <section>
      <h2>Ajouter une observation</h2>
      <ObservastionsFromIndex @added="ObservationsAjouter" />
    </section>

    <section>
      <h2>Une des observations</h2>

      <div v-if="loading">Chargement...</div>
      <div v-if="error">{{ error }}</div>

      <div v-if="images.length > 0">
        <ObservationsPreviewIndex :images="images" />

        <button @click="router.push('/observations')">
          Voir toutes les observations
        </button>
      </div>

      <div v-else>
        <p>Aucune observation disponible</p>
      </div>
    </section>
  </main>
</template>