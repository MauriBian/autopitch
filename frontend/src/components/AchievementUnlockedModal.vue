<template>
  <transition name="modal-fade">
    <div v-if="achievement" class="modal-overlay" @click="$emit('close')">
      <div class="modal-container">
        <i class="modal-icon" :data-lucide="achievement.icon"></i>
        <h3>¡Logro Desbloqueado!</h3>
        <h2>{{ achievement.name }}</h2>
        <p>{{ achievement.description }}</p>
        <div class="modal-actions">
          <BaseButton @click="$emit('close')" variant="primary">¡Genial!</BaseButton>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
import BaseButton from './BaseButton.vue';
export default {
  components: { BaseButton },
  props: ['achievement'],
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background-color: #fff;
  border-radius: 16px;
  padding: 3rem 2.5rem;
  width: 90%;
  max-width: 400px;
  text-align: center;
  animation: slideInUp 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
}

.modal-icon {
  width: 80px;
  height: 80px;
  color: #fbbd24;
  margin-bottom: 1.5rem;
  display: inline-block;
  stroke-width: 2.5;
}

h3 {
  font-size: 1.1rem;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

h2 {
  font-size: 2.2rem;
  font-weight: 800;
  color: #111827;
  margin: 0.5rem 0 1rem 0;
}

p {
  color: #4b5563;
  margin-bottom: 2rem;
}
</style> 