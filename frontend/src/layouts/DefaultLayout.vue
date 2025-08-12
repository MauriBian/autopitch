<template>
  <div class="app-layout">
    <AppSidebar class="desktop-nav" />
    <AppMobileNav :is-open="isMobileNavOpen" @close="isMobileNavOpen = false" />

    <div class="content-wrapper">
      <header class="mobile-header">
        <button @click="isMobileNavOpen = true" class="menu-btn">
          <i data-lucide="menu"></i>
        </button>
      </header>
      <main class="main-content">
        <router-view />
      </main>
    </div>
    <AssistantWidget />
  </div>
</template>

<script>
import AppSidebar from '../components/AppSidebar.vue';
import AppMobileNav from '../components/AppMobileNav.vue';
import AssistantWidget from '../components/AssistantWidget.vue';
import { nextTick } from 'vue';

export default {
  name: 'DefaultLayout',
  components: {
    AppSidebar,
    AppMobileNav,
    AssistantWidget,
  },
  data() {
    return {
      isMobileNavOpen: false,
    }
  },
  watch: {
    isMobileNavOpen(isOpen) {
      nextTick(() => {
        if (window.lucide) {
          window.lucide.createIcons();
        }
      });
    }
  }
};
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  background-color: var(--color-background-soft);
  overflow: hidden;
}

.desktop-nav {
  flex-shrink: 0;
}

.content-wrapper {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.mobile-header {
  display: none;
}

.main-content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

@media (max-width: 767px) {
  .desktop-nav {
    display: none;
  }

  .mobile-header {
    display: flex;
    align-items: center;
    justify-content: flex-end; /* Alinea el botón a la derecha */
    padding: 0.75rem 1rem;
    background-color: var(--color-background);
    border-bottom: 1px solid var(--color-border);
  }

  .menu-btn {
    background: none;
    border: none;
    color: var(--color-text);
    cursor: pointer;
    padding: 0.5rem;
  }
  .menu-btn i {
    width: 24px;
    height: 24px;
  }
}
</style> 