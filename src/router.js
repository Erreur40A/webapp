import { createWebHistory, createRouter } from "vue-router"
import ObservationsPage from "./pages/ObservationsPage.vue"
import MainPage from "./pages/MainPage.vue"
import ObservationPage from "./pages/ObservationPage.vue"

const routes = [
  { path: '/', component: MainPage },
  { path: "/observations", component: ObservationsPage },
  { path: "/observations/:id", component: ObservationPage}
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router