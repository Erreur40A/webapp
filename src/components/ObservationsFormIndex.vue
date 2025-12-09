<script setup>
  import { ref } from 'vue';

  const description = ref("")
  const fileInput = ref(null)
  const uploading = ref(false)
  const error = ref(null)

  const emit = defineEmits(['added'])

  async function submitForm(e) {
    e.preventDefault()

    error.value = null
    const file = fileInput.value.files[0]

    if(!file){
      error.value = "Choisit une image"
      return
    }

    const form = new FormData()
    form.append('description', description.value)
    form.append('image', file)

    uploading.value = true

    try {
      const res = await fetch("/api/observations/", {
        method: 'POST',
        body: form
      })

      if(!res.ok){
        throw new Error(`Erreur ${res.status}`)
      }

      await res.json().catch(() => {})

      description.value = ''
      fileInput.value.value = ''

      emit('added')
    } catch (err) {
      error.value = err.message
    } finally {
      uploading.value = false
    }
  }
</script>

<template>
  <form @submit="submitForm" enctype="multipart/form-data">
    <div>
      <label for="description">Description :</label>
      <input id="description" v-model="description" required/>
    </div>

    <div>
      <label for="image">Image :</label>
      <input id="image" type="file" accept=".jpg,.jpeg,.png" ref="fileInput" required/>
    </div>

    <div>
      <button type="submit" :disabled="uploading">
        {{ uploading ? "Envoi en cours..." : "Ajouter" }}
      </button>
    </div>

    <div v-if="error">{{ error }}</div>
  </form>
</template>