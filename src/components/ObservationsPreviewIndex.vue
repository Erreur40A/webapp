<script setup>
  import { computed } from 'vue'

  const props = defineProps({
    images: { type: Array, required: true }
  })

  const first = computed(() => props.images[0])

  const imageUrl = computed(() => {
    //if (!first.value || !first.value.chemin) return ""
    return `/photos/${first.value.chemin.split("/").pop()}`
  })
</script>

<template>
  <div class="observation">
    <img :src="imageUrl" alt="Observation"/>
  </div>
</template>

<style scoped>
.observation {
  width: 240px;
  height: 240px;
}

.observation img{
  width: 100%;
  height: 100%;
}
</style>