<template>
  <button class="base-button" :class="buttonClasses">
    <slot></slot>
  </button>
</template>

<script>
export default {
  name: 'BaseButton',
  props: {
    fullWidth: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'primary',
      validator: (value) => ['primary', 'secondary', 'ghost'].includes(value)
    },
    size: {
      type: String,
      default: 'normal',
      validator: (value) => ['normal', 'small', 'large', 'icon'].includes(value)
    },
    isLoading: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    buttonClasses() {
      return {
        'full-width': this.fullWidth,
        [`variant--${this.variant}`]: true,
        [`size--${this.size}`]: true,
        'is-loading': this.isLoading,
      };
    }
  }
}
</script>

<style scoped>
.base-button {
  border: 1px solid transparent;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  position: relative;
}

/* Tamaños */
.size--large {
  padding: 0.9rem 1.75rem;
  font-size: 1.1rem;
}
.size--normal {
  padding: 0.75rem 1.25rem;
  font-size: 0.9rem;
}
.size--small {
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
}
.size--icon {
  padding: 0.6rem;
  width: 40px;
  height: 40px;
  border-radius: 50%;
}
.size--icon .btn-icon {
  margin: 0;
}


/* Variantes */
.variant--primary {
  background-color: var(--color-primary, #4f46e5);
  color: white;
  border-color: var(--color-primary, #2563eb);
}
.variant--primary:hover:not(:disabled) {
  filter: brightness(110%);
}

.variant--secondary {
  background-color: white;
  color: #4b5563;
  border-color: #d1d5db;
}
.variant--secondary:hover:not(:disabled) {
  background-color: var(--color-background-soft);
  border-color: #9ca3af;
}

.variant--ghost {
  background-color: transparent;
  color: var(--color-text-light);
  border-color: transparent;
}
.variant--ghost:hover:not(:disabled) {
  background-color: var(--color-background-soft);
  color: var(--color-heading);
}


.base-button:active:not(:disabled) {
  transform: scale(0.98);
  filter: brightness(85%);
}

.full-width {
  width: 100%;
}

.base-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.is-loading {
  color: transparent !important;
  pointer-events: none;
}

.is-loading::after {
  content: '';
  position: absolute;
  width: 1.2em;
  height: 1.2em;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  color: white; /* Color del spinner */
}
.variant--secondary.is-loading::after {
  color: var(--color-primary); /* Spinner para botones secundarios */
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
<style>
.base-button .btn-icon {
  width: 16px;
  height: 16px;
}
</style> 