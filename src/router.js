import { createWebHistory, createRouter } from "vue-router"
import ObservationsPage from "./pages/ObservationsPage.vue"
import MainPage from "./pages/MainPage.vue"


const routes = [
  { path: '/', component: MainPage },
  { path: "/observations", component: ObservationsPage }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router