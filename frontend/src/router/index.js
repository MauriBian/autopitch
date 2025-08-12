import { createRouter, createWebHistory } from 'vue-router';
import store from '../store';

import DefaultLayout from '../layouts/DefaultLayout.vue';
import Login from '../views/Login.vue';
import Register from '../views/Register.vue';
import Dashboard from '../views/Dashboard.vue';
import Configuracion from '../views/Configuracion.vue';
import Contactos from '../views/Contactos.vue';
import Campañas from '../views/Campañas.vue';
import Embudo from '../views/Embudo.vue';
import Personalizacion from '../views/Personalizacion.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/',
    component: DefaultLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'Dashboard', component: Dashboard },
      { path: 'contactos', name: 'Contactos', component: Contactos },
      { path: 'personalizacion', name: 'Personalizacion', component: Personalizacion },
      { path: 'campanas', name: 'Campañas', component: Campañas },
      { path: '/embudo', name: 'Embudo', component: Embudo, meta: { requiresAuth: true } },
      { path: 'configuracion', name: 'Configuracion', component: Configuracion },
      {
        path: '/plantillas',
        name: 'Plantillas',
        component: () => import('../views/Plantillas.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const isLoggedIn = store.getters['auth/isLoggedIn'];

  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!isLoggedIn) {
      next('/login');
    } else {
      next();
    }
  } else if (to.name === 'Login' || to.name === 'Register') {
    if (isLoggedIn) {
      next({ path: '/' });
    } else {
      next();
    }
  } else {
    next();
  }
});

export default router; 