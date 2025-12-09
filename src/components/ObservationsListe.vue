<script>
    export default {
    props: {
        observations: Array
    }
    }
</script>

<template>
    <h1>Les Observations</h1>

    <p><a href="/">Retourner à la page d'accueil</a></p>
    <ul class="observations">
        <li v-for="obs in observations" :key="obs.id">
            <router-link :to="`/observations/${obs.id}`" class="observations-link">
                <div class="observation">
                    <img v-if="obs.chemin" :src="`/photos/${obs.chemin.split('/').pop()}`" alt="Observation" width="240" height="240">
                    
                    <span>Voir plus de détail</span>
                </div>
            </router-link>
        </li>
    </ul>
</template>