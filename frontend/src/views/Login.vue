<template>
  <div class="auth-container">
    <div class="logo-container">
      <img src="@/assets/logo.png" alt="AutoPitch Logo" class="logo-image" />
    </div>

    <div class="auth-card">
      <h2>Iniciar Sesión</h2>
      <div v-if="error" class="error-message">{{ error }}</div>
      <form @submit.prevent="handleLogin">
        <BaseInput
          id="email"
          label="Email"
          type="email"
          v-model="email"
          placeholder="tu@email.com"
          required
        />
        <BaseInput
          id="password"
          label="Contraseña"
          type="password"
          v-model="password"
          placeholder="••••••••"
          required
        />
        <BaseButton type="submit" :full-width="true" variant="primary">Ingresar</BaseButton>
      </form>
    </div>

    <div class="switch-form">
      <p>¿No tenés cuenta? <router-link to="/register">Registrate</router-link></p>
    </div>
  </div>
</template>

<script>
import BaseInput from '../components/BaseInput.vue';
import BaseButton from '../components/BaseButton.vue';

export default {
  components: {
    BaseInput,
    BaseButton
  },
  data() {
    return {
      email: '',
      password: '',
      error: null,
    };
  },
  methods: {
    async handleLogin() {
      this.error = null;
      try {
        await this.$store.dispatch('auth/login', { email: this.email, password: this.password });
        this.$router.push('/');
      } catch (err) {
        this.error = err.response?.data?.message || 'Ocurrió un error al iniciar sesión.';
      }
    }
  }
}
</script>

<style scoped>
.auth-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
}

.logo-container {
  margin-bottom: 2.5rem;
  text-align: center;
}

.logo-image {
  max-width: 100px;
  height: auto;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 2.5rem 3rem 3rem;
  background-color: var(--color-background);
  border-radius: 24px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

.auth-card form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  text-align: center;
}

h2 {
  text-align: center;
  font-size: 1.8rem;
  margin-bottom: 2.5rem;
  color: var(--color-heading);
}

.switch-form {
  margin-top: 2rem;
  text-align: center;
  font-size: 0.9rem;
}

.switch-form a {
  color: var(--color-heading);
  text-decoration: none;
  font-weight: 600;
}

.switch-form a:hover {
  text-decoration: underline;
}
</style> 