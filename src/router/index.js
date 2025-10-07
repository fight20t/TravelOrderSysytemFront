import { createRouter, createWebHistory } from 'vue-router'
import TheWelcome from '../components/TheWelcome.vue'
import Bus from '../views/Bus.vue'
// Flights view will be lazy-loaded

const routes = [
  { path: '/', name: 'Home', component: TheWelcome },
  { path: '/bus', name: 'Bus', component: Bus },
  {
    path: '/flights',
    name: 'Flights',
    component: () => import('../views/Flights.vue')
  },
  {
    path: '/customerres',
    name: 'CustomerRes',
    component: () => import('../views/CustomerRes.vue')
  },
  { 
    path: '/customers', 
    name: 'Customers', 
    component: () => import('../views/Customers.vue') 
  },
  {
    path: '/reservations',
    name: 'Reservations',
    component: () => import('../views/Reservations.vue')
  },
  {
    path: '/hotel',
    name: 'Hotel',
    component: () => import('../views/Hotel.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
