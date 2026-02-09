import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Login.vue'),
      meta: {
        requiresAuth: false
      }
    },
    {
      path: '/home',
      name: 'Home',
      component: () => import('../views/Home.vue'),
      meta: {
        requiresAuth: true
      },
      children: [
        {
          path: '/questions',
          name: 'Questions',
          component: () => import('../views/Questions.vue'),
          meta: {
            requiresAuth: true
          }
        },
        {
          path: '/practice-points',
          name: 'PracticePoints',
          component: () => import('../views/PracticePoints.vue'),
          meta: {
            requiresAuth: true
          }
        },
        {
          path: '/videos',
          name: 'Videos',
          component: () => import('../views/Videos.vue'),
          meta: {
            requiresAuth: true
          }
        },
        {
          path: '/system',
          name: 'System',
          component: () => import('../views/System.vue'),
          meta: {
            requiresAuth: true
          }
        }
      ]
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const requiresAuth = to.meta.requiresAuth
  const token = localStorage.getItem('token')

  if (requiresAuth && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router