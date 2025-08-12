<template>
  <div class="mobile-nav-overlay" :class="{ 'is-open': isOpen }" @click.self="closeNav">
    <aside class="mobile-nav">
      <header class="mobile-nav-header">
        <router-link to="/" class="sidebar-header" @click="closeNav">
          <img src="@/assets/logo.png" alt="AutoPitch Logo" class="logo-image" />
        </router-link>
      </header>
      <nav class="mobile-nav-links">
        <router-link to="/personalizacion" class="nav-item" @click="closeNav">
          <i data-lucide="bot"></i>
          <span>Personalización</span>
        </router-link>
        <router-link to="/contactos" class="nav-item" :class="{ 'is-disabled': !isConfigured }" @click="closeNavOnEnabled">
          <i data-lucide="users"></i>
          <span>Contactos</span>
        </router-link>
        <router-link to="/embudo" class="nav-item" @click="closeNav">
          <i data-lucide="filter"></i>
          <span>Embudo</span>
        </router-link>
        <router-link to="/campanas" class="nav-item" @click="closeNav">
          <i data-lucide="megaphone"></i>
          <span>Campañas</span>
        </router-link>
        <router-link to="/plantillas" class="nav-item" @click="closeNav">
          <i data-lucide="layout-template"></i>
          <span>Plantillas</span>
        </router-link>
      </nav>
      <footer class="mobile-nav-footer">
        <router-link to="/configuracion" class="nav-item" @click="closeNav">
          <i data-lucide="plug"></i>
          <span>Conexiones</span>
        </router-link>
        <a href="#" @click.prevent="logout" class="nav-item">
          <i data-lucide="log-out"></i>
          <span>Cerrar Sesión</span>
        </a>
      </footer>
    </aside>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { nextTick } from 'vue';

export default {
  name: 'AppMobileNav',
  props: {
    isOpen: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    ...mapGetters({
      isConfigured: 'account/isConfigured',
    }),
  },
  methods: {
    closeNav() {
      this.$emit('close');
    },
    closeNavOnEnabled(event) {
      if (!this.isConfigured) {
        event.preventDefault();
        return;
      }
      this.closeNav();
    },
    logout() {
      this.$store.dispatch('auth/logout').then(() => {
        this.closeNav();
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
  watch: {
    isOpen(newVal) {
      if (newVal) {
        document.body.style.overflow = 'hidden';
        this.updateIcons();
      } else {
        document.body.style.overflow = 'auto';
      }
    }
  },
   mounted() {
    this.updateIcons();
  }
};
</script>

<style scoped>
.mobile-nav-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1999;
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.3s ease, visibility 0.3s ease;
}

.mobile-nav-overlay.is-open {
  visibility: visible;
  opacity: 1;
}


.mobile-nav {
  position: fixed;
  top: 0;
  left: 0;
  width: 280px;
  height: 100%;
  background-color: var(--color-background);
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  z-index: 2000;
}

.mobile-nav-overlay.is-open .mobile-nav {
  transform: translateX(0);
}

.mobile-nav-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 2rem;
  position: relative;
}

.logo-image {
  height: 32px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 2.5rem;
  font-weight: 200;
  color: var(--color-text);
  cursor: pointer;
  line-height: 1;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  padding: 0;
}

.mobile-nav-links {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 500;
  color: var(--color-text-light);
  border-radius: 8px;
  transition: background-color 0.2s, color 0.2s;
}

.nav-item:hover, .router-link-active.nav-item {
  background-color: var(--color-primary-mute);
  color: var(--color-primary);
}

.nav-item.is-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.nav-item i {
  width: 24px;
  height: 24px;
}

.mobile-nav-footer {
  border-top: 1px solid var(--color-border);
  padding-top: 1rem;
}
</style> 