<script setup>
  import '@12100516/jsau-npmpackage/css/observation.css'
  import { onMounted, ref, nextTick } from 'vue'
  import { useRoute } from 'vue-router'
  import ObservationDetail from '@/components/ObservationDetail.vue'

  const route = useRoute()
  const observation = ref(null)

  onMounted(async () => {
    const res = await fetch(`/api/observations/${route.params.id}`)
    observation.value = await res.json()

    await nextTick()
    await import('@12100516/jsau-npmpackage/js/observation.js')
    document.dispatchEvent(new Event('DOMContentLoaded'))
  })
</script>

<template>
  <ObservationDetail :observation="observation"/>
</template>