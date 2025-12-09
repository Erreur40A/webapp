<script setup>
  import { ref, onMounted } from 'vue'
  import ObservationsListe from '@/components/ObservationsListe.vue'
  import '@12100516/jsau-npmpackage/css/observations.css'

  const observations = ref([])

  onMounted(() => {
    fetch("/api/observations/")
      .then(res => res.json())
      .then(lesObservations => observations.value = lesObservations)
  })
</script>

<template>
  <ObservationsListe :observations="observations"/>
</template>