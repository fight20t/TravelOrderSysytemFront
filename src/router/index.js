import { createRouter, createWebHistory } from 'vue-router'
import TheWelcome from '../components/TheWelcome.vue'
import Bus from '../views/Bus.vue'

const routes = [
  { path: '/', name: 'Home', component: TheWelcome },
  { path: '/bus', name: 'Bus', component: Bus }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
