<script setup>
  import { ref, onMounted } from 'vue'
  import ObservationsListe from '@/components/ObservationsListe.vue'
  import '@12100516/jsau-npmpackage/css/observations.css'

  const observations = ref([])

  onMounted( async () => {
    const lesObservations = await fetch("/api/observations/")
    observations.value = await lesObservations.json()
  })
</script>

<template>
  <ObservationsListe :observations="observations"/>
</template>