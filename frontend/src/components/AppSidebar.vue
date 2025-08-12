<template>
  <aside class="sidebar">
    <router-link to="/" class="sidebar-header">
      <img src="@/assets/logo.png" alt="AutoPitch Logo" class="logo-image" />
    </router-link>

    <nav class="sidebar-nav">
      <router-link to="/personalizacion" class="nav-item" active-class="is-active">
        <i class="nav-icon" data-lucide="bot"></i>
        <span class="nav-text">Personalización</span>
      </router-link>
      <router-link to="/contactos" class="nav-item" active-class="is-active" :class="{ 'is-disabled': !isConfigured }">
        <i class="nav-icon" data-lucide="users"></i>
        <span class="nav-text">Contactos</span>
      </router-link>
      <router-link to="/embudo" class="nav-item" active-class="is-active">
        <i class="nav-icon" data-lucide="filter"></i>
        <span class="nav-text">Embudo</span>
      </router-link>
      <router-link to="/campanas" class="nav-item" active-class="is-active">
        <i class="nav-icon" data-lucide="megaphone"></i>
        <span class="nav-text">Campañas</span>
      </router-link>

      <router-link to="/plantillas" class="nav-item" active-class="is-active">
        <i class="nav-icon" data-lucide="layout-template"></i>
        <span class="nav-text">Plantillas</span>
      </router-link>
    </nav>

    <div class="sidebar-footer">
      <router-link to="/configuracion" class="nav-item" active-class="is-active">
        <i class="nav-icon" data-lucide="plug"></i>
        <span class="nav-text">Conexiones</span>
      </router-link>
      <a href="#" @click.prevent="logout" class="nav-item">
        <i class="nav-icon" data-lucide="log-out"></i>
        <span class="nav-text">Cerrar Sesión</span>
      </a>
    </div>
  </aside>
</template>

<script>
import { mapGetters } from 'vuex';
import { nextTick } from 'vue';

export default {
  methods: {
    logout() {
      this.$store.dispatch('auth/logout').then(() => {
        this.$router.push('/login');
      });
    },
    updateIcons() {
      nextTick(() => {
        if (window.lucide) {
          window.lucide.createIcons();
        }
      });
    }
  },
  computed: {
    ...mapGetters({
      isConfigured: 'account/isConfigured'
    })
  },
  mounted() {
    this.updateIcons();
  },
  updated() {
    this.updateIcons();
  }
};
</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: 120px;
  min-height: 100vh;
  padding: 1.5rem 1rem;
  background-color: var(--color-background);
  border-right: 1px solid var(--color-border);
  flex-shrink: 0;
}

.sidebar-header {
  margin-bottom: 2.5rem;
  display: flex;
  justify-content: center;
  text-decoration: none;
}

.logo-image {
  height: 40px;
  width: auto;
}

.sidebar-nav {
  flex-grow: 1;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 0.5rem;
  min-height: 80px;
  border-radius: 8px;
  text-decoration: none;
  color: var(--color-text-light);
  font-weight: 500;
  transition: background-color 0.2s ease, color 0.2s ease;
  margin-bottom: 0.5rem;
  width: 100%;
}

.nav-item:hover {
  background-color: var(--color-background-soft);
  color: var(--color-heading);
}

.nav-item.is-active {
  background-color: var(--color-primary-mute);
  color: var(--color-primary);
  font-weight: 600;
}

.nav-item.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.nav-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  margin-bottom: 0.5rem;
}

.nav-text {
  font-size: 0.75rem;
  text-align: center;
}

.nav-item.is-active .nav-icon {
  color: var(--color-primary);
}

.sidebar-footer {
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}
</style> 