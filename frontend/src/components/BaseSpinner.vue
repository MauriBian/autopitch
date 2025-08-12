<template>
  <div v-if="overlay" class="spinner-overlay">
    <div class="spinner" :class="`spinner--${size}`"></div>
  </div>
  <div v-else class="spinner" :class="`spinner--${size}`"></div>
</template>

<script>
export default {
  name: 'BaseSpinner',
  props: {
    size: {
      type: String,
      default: 'medium' // small, medium, large
    },
    overlay: {
      type: Boolean,
      default: true
    }
  }
}
</script>

<style scoped>
.spinner-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border-left-color: #007bff;
  border-right-color: transparent;
  animation: spin 1s linear infinite;
}

.spinner--small {
  width: 18px;
  height: 18px;
  border-width: 2px;
}

.spinner--medium {
  width: 40px;
  height: 40px;
  border-width: 4px;
}

.spinner--large {
  width: 60px;
  height: 60px;
  border-width: 6px;
}

.spinner-text {
  margin-top: 1rem;
  font-size: 1rem;
  color: #333;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style> 