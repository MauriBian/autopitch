<template>
  <transition name="modal-fade">
    <div v-if="email" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content">
        <div class="modal-header">
          <button @click="$emit('close')" class="close-button">
            <i data-lucide="x"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <h2 class="email-subject">{{ email.subject }}</h2>
          
          <div class="recipient-info">
            <template v-if="email.type === 'received'">
              <p><span>De:</span> {{ email.from || 'N/A' }}</p>
            </template>
            <template v-else>
              <p><span>Para:</span> {{ email.to || 'N/A' }}</p>
              <p v-if="email.contactId"><span>Empresa:</span> {{ companyName }}</p>
            </template>
          </div>

          <div v-if="email.type !== 'received'" class="stats-grid">
            <div class="stat-item">
              <i data-lucide="check-circle-2" class="icon-opened"></i>
              <span>Estado</span>
              <strong>{{ email.isOpened ? 'Abierto' : 'Enviado' }}</strong>
            </div>
            <div class="stat-item">
              <i data-lucide="eye"></i>
              <span>Aperturas</span>
              <strong>{{ email.openCount }}</strong>
            </div>
            <div class="stat-item">
              <i data-lucide="clock"></i>
              <span>Enviado</span>
              <strong>{{ formatDate(email.date, 'short') }}</strong>
            </div>
          </div>

          <div v-if="email.type === 'received' && email.classification" class="analysis-container">
            <h3><i data-lucide="brain-circuit"></i> Análisis de IA</h3>
            <div class="analysis-content">
              <div class="analysis-item">
                <span>Clasificación</span>
                <ClassificationBadge :classification="email.classification" />
              </div>
              <div v-if="email.summary" class="analysis-item">
                <span>Resumen</span>
                <p>{{ email.summary }}</p>
              </div>
              <div v-if="email.suggestedAction" class="analysis-item">
                <span>Acción Sugerida</span>
                <p>{{ email.suggestedAction }}</p>
              </div>
            </div>
          </div>

          <div class="email-body-container">
            <h3>Cuerpo del Correo</h3>
            <div class="email-body" v-html="email.body.replace(/\\n/g, '<br>')"></div>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { nextTick, onMounted, watch, computed } from 'vue';
import { useStore } from 'vuex';
import ClassificationBadge from './ClassificationBadge.vue';

export default {
  components: { ClassificationBadge },
  props: {
    email: {
      type: Object,
      default: null
    }
  },
  emits: ['close'],
  setup(props) {
    const store = useStore();

    const companyName = computed(() => {
      if (!props.email || !props.email.contactId) return 'N/A';
      if (props.email.contactId.companyName) return props.email.contactId.companyName;
      
      const contactIdToFind = typeof props.email.contactId === 'object' ? props.email.contactId._id : props.email.contactId;

      const contact = store.state.contacts.contacts.find(c => c._id === contactIdToFind);
      return contact ? contact.companyName : 'N/A';
    });

    const formatDate = (dateString, formatType = 'long') => {
      if (!dateString) return '-';
      const formatString = formatType === 'short' ? 'dd MMM, HH:mm' : 'dd MMMM yyyy, HH:mm';
      try {
        return format(new Date(dateString), formatString, { locale: es });
      } catch(e) {
        return dateString;
      }
    };

    const updateIcons = () => {
      nextTick(() => {
        if (window.lucide) {
          window.lucide.createIcons();
        }
      });
    };

    watch(() => props.email, (newEmail) => {
      if (newEmail) {
        updateIcons();
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }
    });
    
    onMounted(() => {
        if (props.email) {
            updateIcons();
            document.body.style.overflow = 'hidden';
        }
    });

    return { formatDate, companyName };
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center; /* Centrado para desktop */
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background-color: #fff;
  border-radius: 16px; /* Bordes redondeados para desktop */
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
}

.modal-header {
  padding: 0.75rem;
  display: flex;
  justify-content: flex-end; /* Alinea el botón de cierre a la derecha */
  position: relative;
  flex-shrink: 0;
}

.close-button {
  background: #f3f4f6;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #4b5563;
  margin-right: 0.5rem; /* Pequeño margen */
}
.close-button:hover {
  background: #e5e7eb;
}

.modal-body {
  padding: 0 2rem 2rem;
  overflow-y: auto;
}

.email-subject {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1rem;
  line-height: 1.3;
}

.recipient-info {
  background-color: #f9fafb;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1.5rem;
  border: 1px solid #e5e7eb;
}

.recipient-info p {
  margin: 0;
  color: #374151;
  font-size: 0.95rem;
}
.recipient-info p:first-child {
  margin-bottom: 0.5rem;
}
.recipient-info span {
  color: #6b7280;
  font-weight: 500;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-item {
  background-color: #f9fafb;
  border-radius: 12px;
  padding: 1rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.stat-item i {
  width: 24px;
  height: 24px;
  color: #6b7280;
}
.stat-item .icon-opened {
  color: #22c55e;
}

.stat-item span {
  font-size: 0.8rem;
  color: #6b7280;
}

.stat-item strong {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
}

.analysis-container {
  margin-bottom: 2rem;
  background-color: #f7f3ff;
  border: 1px solid #dcd1f4;
  border-radius: 12px;
  padding: 1.25rem;
}
.analysis-container h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
  color: #5b21b6;
}
.analysis-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.analysis-item span {
  font-size: 0.8rem;
  color: #6b7280;
  font-weight: 600;
  display: block;
  margin-bottom: 0.25rem;
}
.analysis-item p {
  margin: 0;
  font-size: 0.95rem;
  color: #374151;
}

.email-body-container {
  margin-top: 1.5rem;
}
.email-body-container h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #1f2937;
}

.email-body {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  font-size: 0.95rem;
  color: #374151;
  line-height: 1.6;
  max-height: 300px;
  overflow-y: auto;
  white-space: pre-wrap; /* Mantiene saltos de línea y ajusta el texto */
  word-break: break-word; /* Evita que el texto largo se desborde */
}
.email-body :deep(p) {
  margin-bottom: 1em;
}

/* Animations */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s cubic-bezier(0.52, 0.02, 0.19, 1.02);
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active .modal-content,
.modal-fade-leave-active .modal-content {
  transition: all 0.3s cubic-bezier(0.52, 0.02, 0.19, 1.02);
}

.modal-fade-enter-from .modal-content,
.modal-fade-leave-to .modal-content {
  transform: scale(0.95);
  opacity: 0;
}

@media (max-width: 768px) {
  .modal-overlay {
    padding: 0;
  }

  .modal-content {
    width: 100%;
    height: 100%;
    max-height: 100%;
    border-radius: 0;
    box-shadow: none;
  }

  .modal-header {
     padding-top: calc(env(safe-area-inset-top, 0) + 0.75rem);
  }

  .modal-body {
    padding: 0 1.5rem 1.5rem;
  }

  .modal-fade-enter-from .modal-content,
  .modal-fade-leave-to .modal-content {
    transform: translateY(100%);
    opacity: 1; /* La opacidad es manejada por el overlay */
  }
}
</style> 