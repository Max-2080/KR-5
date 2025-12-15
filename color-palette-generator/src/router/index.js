import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GeneratorView from '../views/GeneratorView.vue'
import AccessibilityView from '../views/AccessibilityView.vue'
import ExporterView from '../views/ExporterView.vue'
import LibraryView from '../views/LibraryView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { title: 'Главная' }
  },
  {
    path: '/generator',
    name: 'Generator',
    component: GeneratorView,
    meta: { title: 'Генератор' }
  },
  {
    path: '/accessibility',
    name: 'Accessibility',
    component: AccessibilityView,
    meta: { title: 'Анализ доступности' }
  },
  {
    path: '/exporter',
    name: 'Exporter',
    component: ExporterView,
    meta: { title: 'Экспорт' }
  },
  {
    path: '/library',
    name: 'Library',
    component: LibraryView,
    meta: { title: 'Библиотека' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title 
    ? `${to.meta.title} - Генератор цветовых палитр` 
    : 'Генератор цветовых палитр'
  next()
})

export default router