<script setup>
  import { useRouter } from 'vue-router'
  import { ref, watch } from 'vue'

  const props = defineProps({ observation: Object })
  const router = useRouter()
  const description = ref('')

  watch(() => props.observation, (newObs) => {
    if (newObs) description.value = newObs.description
  }, { immediate: true })

  async function updateObservation() {
    if (!props.observation) return

    const res = await fetch(`/api/observations/${props.observation.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: description.value })
    })

    if (res.ok) {
      router.push("/observations")
    }
  }

  async function deleteObservation() {
    if (!props.observation) return

    const res = await fetch(`/api/observations/${props.observation.id}`, {
      method: 'DELETE'
    })

    if (res.ok) {
      const listRes = await fetch('/api/observations')
      const observations = await listRes.json()

      if (observations.length === 0) {
        router.push('/')
      } else {
        router.push('/observations')
      }
    }
  }
</script>

<template>
  <h1>L'observation</h1>

  <div class="observation">
    <img
      v-if="observation?.chemin" :src="`/photos/${observation.chemin.split('/').pop()}`" alt="L'observation" width="240px" height="240px"
    />
    <p id="descriptionText">Description : {{ observation?.description }}</p>
  </div>

  <button type="button" id="modifyBtn" class="modify">Modifier</button>

  <div id="editForm">
    <textarea v-model="description" rows="4" cols="50"></textarea>
    <button type="button" @click="updateObservation">Confirmer</button>
  </div>

  <button class="delete" @click="deleteObservation">Supprimer</button>

  <p><router-link to="/observations">Voir toutes les observations</router-link></p>
  <p><router-link to="/">Retourner à la page d'acceuil</router-link></p>
</template>