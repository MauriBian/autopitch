<template>
  <div class="auth-container">
    <div class="logo-container">
      <img src="@/assets/logo.png" alt="AutoPitch Logo" class="logo-image" />
    </div>

    <div class="auth-card">
      <div v-if="!success">
        <h2>Crear Cuenta</h2>
        <div v-if="error" class="error-message">{{ error }}</div>
        <form @submit.prevent="handleRegister">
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
            placeholder="Mínimo 6 caracteres"
            required
          />
          <BaseButton type="submit" :full-width="true" variant="primary">Registrarse</BaseButton>
        </form>
      </div>
      <div v-else class="success-container">
        <svg class="success-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
        </svg>
        <h3>¡Ya sos parte de AutoPitch!</h3>
        <p>Tu cuenta fue creada. En un instante te llevamos al inicio para que puedas despegar.</p>
      </div>
    </div>

    <div class="switch-form" v-if="!success">
      <p>¿Ya tenés cuenta? <router-link to="/login">Iniciá Sesión</router-link></p>
    </div>
  </div>
</template>

<script>
import BaseInput from '../components/BaseInput.vue';
import BaseButton from '../components/BaseButton.vue';
import confetti from 'canvas-confetti';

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
      success: false,
    };
  },
  methods: {
    async handleRegister() {
      this.error = null;
      this.success = false;
      try {
        await this.$store.dispatch('auth/register', { email: this.email, password: this.password });
        
        this.success = true;
        confetti({
          particleCount: 150,
          spread: 180,
          origin: { y: 0.6 }
        });

        setTimeout(() => {
          this.$router.push('/login');
        }, 3000);

      } catch (err) {
        this.error = err.response?.data?.message || 'Ocurrió un error al registrar la cuenta.';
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

.success-container {
  text-align: center;
  padding: 2rem 0;
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.success-icon {
  width: 72px;
  height: 72px;
  color: #22c55e;
  margin-bottom: 1.5rem;
}

.success-container h3 {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--color-heading);
  margin-bottom: 0.5rem;
}

.success-container p {
  font-size: 1rem;
  color: var(--color-text-light);
  max-width: 85%;
  margin: 0 auto;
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