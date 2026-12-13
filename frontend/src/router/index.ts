import { useAuthStore } from '@/stores/authStore'
import EffectsView from '@/views/EffectsView.vue'
import FeedbackView from '@/views/FeedbackView.vue'
import Home from '@/views/Home.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import ResetPassword from '@/views/ResetPassword.vue'
import StegoLogs from '@/views/StegoLogs.vue'
import TestResults from '@/views/TestResults.vue'
import TestView from '@/views/TestView.vue'
import UsersView from '@/views/UsersView.vue'
import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'login',
    component: Login,
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/register',
    name: 'register',
    component: Register,
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/reset-password',
    name: 'reset-password',
    component: ResetPassword,
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/home',
    name: 'home',
    component: Home,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/stego-logs',
    name: 'stego-logs',
    component: StegoLogs,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/effects',
    name: 'effects',
    component: EffectsView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/tests',
    name: 'tests',
    component: TestView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/tests/result/:id',
    name: 'test-result',
    component: TestResults,
    props: (route: RouteLocationNormalized) => ({
      id: String(route.params.id),
      effect_id: typeof route.query.effect_id === 'string' ? route.query.effect_id : '',
      fromPastResults: route.query.fromPastResults === 'true'
    }),
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/users',
    name: 'users',
    component: UsersView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/feedback',
    name: 'feedback',
    component: FeedbackView,
    meta: {
      requiresAuth: true
    }
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to, from) => {
  const authStore = useAuthStore()

  authStore.initializeAuth()

  //check if page requires authentication
  if (to.meta.requiresAuth) {
    //if user is not authenticated, redirect to login page with full path of the page user tried to access
    if (!authStore.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
  } else { //if user attempts to go to login page while logged in, redirects to home page
    if ((to.name === 'login' || to.name === 'register' || to.name === 'reset-password') && authStore.isAuthenticated) {
      return { name: 'home' }
    }
  }
})

export default router
