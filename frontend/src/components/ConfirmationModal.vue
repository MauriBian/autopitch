<template>
  <transition name="modal-fade">
    <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-container" role="dialog" aria-modal="true" :aria-labelledby="titleId">
        <header class="modal-header">
          <h2 :id="titleId" class="modal-title">{{ title }}</h2>
          <button @click="$emit('close')" class="close-button" aria-label="Cerrar modal">
            <i data-lucide="x"></i>
          </button>
        </header>
        
        <main class="modal-body">
          <div class="icon-wrapper" :class="`icon-${iconType}`">
            <i :data-lucide="iconName"></i>
          </div>
          <p>{{ message }}</p>
        </main>

        <footer class="modal-footer">
          <button @click="$emit('close')" class="btn btn-secondary">
            {{ cancelText }}
          </button>
          <button @click="handleConfirm" class="btn" :class="`btn-${confirmButtonType}`">
            {{ confirmText }}
          </button>
        </footer>
      </div>
    </div>
  </transition>
</template>

<script>
import { nextTick, watch } from 'vue';

export default {
  name: 'ConfirmationModal',
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: 'Confirmación' },
    message: { type: String, required: true },
    confirmText: { type: String, default: 'Confirmar' },
    cancelText: { type: String, default: 'Cancelar' },
    iconType: { type: String, default: 'warning', validator: val => ['warning', 'danger', 'info'].includes(val) },
    confirmButtonType: { type: String, default: 'primary', validator: val => ['primary', 'danger'].includes(val) }
  },
  emits: ['confirm', 'close'],
  setup(props, { emit }) {
    const titleId = `modal-title-${Math.random().toString(36).substring(2, 9)}`;

    const handleConfirm = () => {
      emit('confirm');
      emit('close');
    };
    
    const updateIcons = () => nextTick(() => window.lucide?.createIcons());
    
    watch(() => props.show, (newVal) => {
      if (newVal) {
        updateIcons();
      }
    }, { immediate: true });

    const iconName = {
      warning: 'alert-triangle',
      danger: 'trash-2',
      info: 'info'
    }[props.iconType];

    return { titleId, handleConfirm, iconName };
  }
};
</script>

<style scoped>
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.6); display: flex; justify-content: center; align-items: center; z-index: 1050; }
.modal-container { background: white; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); width: 90%; max-width: 450px; display: flex; flex-direction: column; overflow: hidden; }

.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; border-bottom: 1px solid #e5e7eb; }
.modal-title { font-size: 1.25rem; font-weight: 600; margin: 0; }
.close-button { background: none; border: none; cursor: pointer; color: #9ca3af; }
.close-button:hover { color: #1f2937; }

.modal-body { padding: 1.5rem; text-align: center; }
.icon-wrapper { width: 48px; height: 48px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1rem; }
.icon-wrapper i { width: 24px; height: 24px; }

.icon-warning { background-color: #fef3c7; color: #d97706; }
.icon-danger { background-color: #fee2e2; color: #ef4444; }
.icon-info { background-color: #dbeafe; color: #3b82f6; }

.modal-body p { margin: 0; color: #4b5563; font-size: 1rem; line-height: 1.6; }

.modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; padding: 1rem 1.5rem; background-color: #f9fafb; border-top: 1px solid #e5e7eb; }

.btn { padding: 0.6rem 1.2rem; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; font-size: 0.95rem; transition: background-color 0.2s; }
.btn-secondary { background-color: white; color: #374151; border: 1px solid #d1d5db; }
.btn-secondary:hover { background-color: #f3f4f6; }

.btn-primary { background-color: #2563eb; color: white; }
.btn-primary:hover { background-color: #1d4ed8; }

.btn-danger { background-color: #dc2626; color: white; }
.btn-danger:hover { background-color: #b91c1c; }

.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.3s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
</style> 