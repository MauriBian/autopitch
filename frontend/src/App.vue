<template>
  <router-view />
</template>

<script>
export default {
  name: 'App',
  created() {
    if (this.$store.state.auth.token) {
      this.$store.dispatch('account/loadAccountConfig').catch(err => {
        console.error("Error al cargar la configuración de la cuenta al iniciar la app:", err);
      });
    }
  }
}
</script>

<style>
@import '@/assets/base.css';
@import '@/assets/main.css';
</style>
