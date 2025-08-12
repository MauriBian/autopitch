<template>
  <transition name="modal-fade">
    <div v-if="contactId" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-container">
        <header class="modal-header">
          <div v-if="isLoading" class="header-skeleton"></div>
          <div v-else-if="contact" class="header-content">
            <h2>{{ contact.companyName }}</h2>
            <p>{{ contact.contactName }} - {{ contact.contactRole }}</p>
          </div>
          <button @click="$emit('close')" class="close-button" aria-label="Cerrar modal">
            <i data-lucide="x"></i>
          </button>
        </header>

        <main class="modal-body">
          <!-- Mobile Tab Navigation -->
          <div class="mobile-tabs">
            <button :class="{ 'is-active': activeTab === 'activity' }" @click="activeTab = 'activity'">Actividad</button>
            <button :class="{ 'is-active': activeTab === 'details' }" @click="activeTab = 'details'">Detalles</button>
          </div>

          <div v-if="isLoading" class="body-skeleton"></div>
          <div v-else-if="contact" class="body-content">
            <section class="activity-timeline" :class="{ 'mobile-view': activeTab === 'activity' }">
              <div v-if="isEmailLoading" class="loading-email-details">
                <i data-lucide="loader-2" class="animate-spin"></i>
                <p>Cargando detalles del email...</p>
              </div>
              <div v-else-if="selectedEmail" class="email-detail-view">
                <button @click="backToTimeline" class="back-button">
                  <i data-lucide="arrow-left"></i> Volver a la línea de tiempo
                </button>
                <div class="email-detail-header">
                  <h3>{{ selectedEmail.subject }}</h3>
                  <div class="email-meta">
                    <span v-if="selectedEmail.from">{{ selectedEmail.from }}</span>
                    <span v-if="selectedEmail.to">{{ selectedEmail.to }}</span>
                    <span class="date">{{ formatDate(selectedEmail.date) }}</span>
                  </div>
                </div>
                <div class="email-detail-body" v-html="selectedEmail.body"></div>
                 <div v-if="selectedEmail.type === 'received' && (selectedEmail.classification || selectedEmail.summary)" class="ai-analysis">
                    <ClassificationBadge v-if="selectedEmail.classification" :classification="selectedEmail.classification" />
                    <p v-if="selectedEmail.summary" class="summary">{{ selectedEmail.summary }}</p>
                  </div>
              </div>
              <template v-else>
                <ul v-if="contact.activityHistory && contact.activityHistory.length > 0" class="timeline">
                  <li v-for="item in contact.activityHistory" :key="item._id" @click="showEmailDetails(item)" class="timeline-item">
                    <div class="timeline-icon" :class="`type-${item.type}`">
                      <i v-if="item.type === 'sent'" data-lucide="send" style="width: 14px; height: 14px;"></i>
                      <i v-if="item.type === 'received'" data-lucide="inbox" style="width: 14px; height: 14px;"></i>
                    </div>
                    <div class="activity-content">
                      <div class="activity-header">
                        <strong :class="`type-${item.type}`">{{ item.type === 'sent' ? 'Email Enviado' : 'Respuesta Recibida' }}</strong>
                        <span class="activity-date">{{ formatDate(item.date) }}</span>
                      </div>
                      <p class="activity-subject">{{ item.subject }}</p>
                      <div v-if="item.type === 'received'" class="ai-analysis">
                        <ClassificationBadge :classification="item.classification" />
                        <p v-if="item.summary" class="summary">{{ item.summary }}</p>
                      </div>
                    </div>
                  </li>
                </ul>
                <div v-else class="no-activity">
                  <i data-lucide="history"></i>
                  <p>No hay actividad registrada.</p>
                </div>
              </template>
            </section>
            <aside class="contact-details-panel" :class="{ 'mobile-view': activeTab === 'details' }">
              <h3>Detalles del Contacto</h3>
              <ul>
                <li><strong>Email:</strong> <span>{{ contact.contactEmail }}</span></li>
                <li v-if="contact.companyIndustry"><strong>Industria:</strong> {{ contact.companyIndustry }}</li>
                <li v-if="contact.companyWebsite"><strong>Sitio Web:</strong> <a :href="contact.companyWebsite" target="_blank" rel="noopener noreferrer">Visitar</a></li>
              </ul>
              
              <div v-if="contact.research" class="ai-research">
                <h3><i data-lucide="brain-circuit"></i> Investigación IA</h3>
                <div class="accordion">
                  <div v-for="(value, key) in contact.research" :key="key" class="accordion-item">
                    <button @click="toggleAccordion(key)" class="accordion-header" :class="{ 'is-active': activeAccordionKey === key }">
                      <span>{{ formatKey(key) }}</span>
                      <i class="accordion-chevron" data-lucide="chevron-down"></i>
                    </button>
                    <div v-show="activeAccordionKey === key" class="accordion-content">
                      <p>{{ value }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="contact.contactNotes" class="notes-section">
                <h4>Notas</h4>
                <p>{{ contact.contactNotes }}</p>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  </transition>
</template>

<script>
import { ref, watch, onMounted } from 'vue';
import { useStore } from 'vuex';
import { nextTick } from 'vue';
import ClassificationBadge from './ClassificationBadge.vue';

export default {
  name: 'ContactDetailsModal',
  components: { ClassificationBadge },
  props: {
    contactId: {
      type: String,
      default: null,
    },
  },
  setup(props, { emit }) {
    const store = useStore();
    const contact = ref(null);
    const isLoading = ref(false);
    const activeAccordionKey = ref(null);
    const selectedEmail = ref(null);
    const isEmailLoading = ref(false);
    const activeTab = ref('activity'); // 'activity' or 'details'

    const formatDate = (dateString) => {
      if (!dateString) return '';
      return new Date(dateString).toLocaleString('es-AR', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    };
    
    const updateIcons = () => nextTick(() => window.lucide?.createIcons());

    const toggleAccordion = (key) => {
      activeAccordionKey.value = activeAccordionKey.value === key ? null : key;
      nextTick(updateIcons);
    };

    const formatKey = (key) => {
      const result = key.replace(/([A-Z])/g, " $1");
      return result.charAt(0).toUpperCase() + result.slice(1);
    };
    
    const showEmailDetails = async (item) => {
      isEmailLoading.value = true;
      selectedEmail.value = null;
      try {
        const emailDetails = await store.dispatch('allEmails/fetchEmailDetails', { id: item._id, type: item.type });
        selectedEmail.value = { ...emailDetails, type: item.type };
      } catch (error) {
        console.error("Error fetching email details:", error);
      } finally {
        isEmailLoading.value = false;
        nextTick(updateIcons);
      }
    };

    const backToTimeline = () => {
      selectedEmail.value = null;
      nextTick(updateIcons);
    };

    watch(() => props.contactId, async (newId) => {
      if (newId) {
        isLoading.value = true;
        contact.value = null;
        activeAccordionKey.value = null;
        selectedEmail.value = null;
        isEmailLoading.value = false;
        activeTab.value = 'activity';
        try {
          const response = await store.dispatch('contacts/fetchContactDetails', newId);
          contact.value = response.data;
        } catch (error) {
          console.error('Error fetching contact details:', error);
          emit('close');
        } finally {
          isLoading.value = false;
          await nextTick();
          updateIcons();
        }
      }
    }, { immediate: true });

    return { contact, isLoading, formatDate, activeAccordionKey, toggleAccordion, formatKey, selectedEmail, isEmailLoading, showEmailDetails, backToTimeline, activeTab };
  },
};
</script>

<style scoped>
/* Estilos generales del Modal */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.6); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-container { background: white; border-radius: 12px; box-shadow: 0 20px 50px rgba(0,0,0,0.25); width: 95%; max-width: 1200px; height: 90vh; display: flex; flex-direction: column; overflow: hidden; }

/* Header */
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; }
.header-content h2 { font-size: 1.75rem; font-weight: 700; margin: 0; }
.header-content p { color: #6b7280; margin: 0.25rem 0 0; font-size: 1rem; }
.close-button { background: transparent; border: none; cursor: pointer; color: #6b7280; padding: 0.5rem; border-radius: 50%; transition: all 0.2s ease; }
.close-button:hover { color: #1f2937; background-color: #f3f4f6; }

/* Body y Paneles */
.modal-body { flex-grow: 1; overflow-y: auto; background-color: #f9fafb; }
.body-content { display: flex; height: 100%; }

/* Panel de Detalles del Contacto (Derecha) */
.contact-details-panel { width: 360px; flex-shrink: 0; padding: 2rem 1.5rem; background-color: white; border-left: 1px solid #e5e7eb; overflow-y: auto; }
.contact-details-panel h3 { font-size: 1.2rem; font-weight: 600; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; color: #111827; }
.contact-details-panel ul { list-style: none; padding: 0; margin-bottom: 2rem; }
.contact-details-panel li { margin-bottom: 1rem; }
.contact-details-panel li strong { color: #4b5563; font-weight: 500; display: block; margin-bottom: 0.25rem; font-size: 0.8rem; text-transform: uppercase; }
.contact-details-panel li span, .contact-details-panel li a { font-size: 0.9rem; color: #1f2937; }
.contact-details-panel a { color: #2563eb; text-decoration: none; font-weight: 500; }
.contact-details-panel a:hover { text-decoration: underline; }

.notes-section { margin-top: 2rem; }
.notes-section h4 { font-size: 1.2rem; font-weight: 600; margin-bottom: 1rem; color: #111827; }
.notes-section p { font-size: 0.9rem; color: #4b5563; white-space: pre-wrap; line-height: 1.6; }

/* Timeline de Actividad (Izquierda) */
.activity-timeline { flex-grow: 1; padding: 2rem; overflow-y: auto; }
.timeline { list-style: none; padding: 0; position: relative; }
.timeline::before { content: ''; position: absolute; top: 10px; left: 10px; bottom: 10px; width: 2px; background-color: #e5e7eb; border-radius: 2px; }
.timeline-item { display: flex; gap: 1rem; position: relative; transition: background-color 0.2s ease; border-radius: 8px; margin: -0.5rem; padding: 0.5rem; }
.timeline-item:hover { background-color: #f3f4f6; cursor: pointer; }
.timeline-icon { width: 24px; height: 24px; border-radius: 50%; z-index: 1; flex-shrink: 0; border: 4px solid #f9fafb; margin-top: 6px; display: flex; align-items: center; justify-content: center; }
.timeline-icon.type-sent { background-color: #bfdbfe; color: #2563eb; }
.timeline-icon.type-received { background-color: #a7f3d0; color: #059669; }
.activity-content { padding-bottom: 2.5rem; width: 100%; }
.activity-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
.activity-header strong { font-weight: 600; font-size: 1rem; color: #1f2937; }
.activity-header strong.type-sent { color: #2563eb; }
.activity-header strong.type-received { color: #059669; }
.activity-date { font-size: 0.875rem; color: #6b7280; }
.activity-subject { margin: 0 0 1rem 0; color: #374151; font-size: 1rem; font-weight: 600; transition: color 0.2s ease; }
.timeline-item:hover .activity-subject {
  color: #2563eb;
  text-decoration: underline;
}

.ai-analysis { margin-top: 1rem; background-color: #f3f4f6; padding: 1rem; border-radius: 8px; }
.ai-analysis .summary { font-size: 0.9rem; color: #4b5563; border-left: 3px solid #d1d5db; padding-left: 1rem; font-style: italic; margin-top: 0.75rem; line-height: 1.6; }

.no-activity { text-align: center; color: #9ca3af; padding: 6rem 0; }
.no-activity i { width: 48px; height: 48px; margin-bottom: 1rem; }

/* Acordeón de Investigación IA */
.ai-research { margin-top: 2rem; }
.ai-research h3 { margin-bottom: 1rem; }
.accordion { border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
.accordion-item + .accordion-item { border-top: 1px solid #e5e7eb; }
.accordion-header { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 0.75rem 1rem; background: #f9fafb; border: none; cursor: pointer; text-align: left; font-size: 0.9rem; font-weight: 600; color: #374151; }
.accordion-header:hover { background: #f3f4f6; }
.accordion-chevron { transition: transform 0.2s ease; }
.accordion-header.is-active .accordion-chevron { transform: rotate(180deg); }
.accordion-content { padding: 1rem; background: white; }
.accordion-content p { font-size: 0.9rem; color: #4b5563; white-space: pre-wrap; margin: 0; line-height: 1.6; }

/* Transiciones y Skeletons */
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.3s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.header-skeleton, .body-skeleton { padding: 1rem 1.5rem; }
.skeleton-avatar { width: 48px; height: 48px; background-color: #e5e7eb; border-radius: 50%; margin-right: 1rem; }
.skeleton-header-text { flex-grow: 1; height: 40px; background-color: #e5e7eb; border-radius: 4px; }

/* Vista de Detalle de Email */
.email-detail-view { display: flex; flex-direction: column; height: 100%; }
.back-button {
  background: none;
  border: none;
  color: #4b5563;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
  margin-bottom: 1rem;
}
.back-button:hover { color: #1f2937; }
.email-detail-header { border-bottom: 1px solid #e5e7eb; padding-bottom: 1rem; margin-bottom: 1rem; }
.email-detail-header h3 { font-size: 1.5rem; font-weight: 600; margin: 0 0 0.5rem; }
.email-meta { display: flex; gap: 1rem; color: #6b7280; font-size: 0.875rem; }
.email-detail-body { flex-grow: 1; overflow-y: auto; line-height: 1.6; font-size: 0.95rem; }
.email-detail-body h1, .email-detail-body h2 { font-size: 1.25rem; font-weight: 600; margin: 1.5rem 0 0.5rem; }
.email-detail-body p { margin-bottom: 1rem; }
.email-detail-body a { color: #2563eb; }

/* Loader */
.loading-email-details {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6b7280;
  gap: 1rem;
}
.loading-email-details .animate-spin {
  width: 32px;
  height: 32px;
}

/* Mobile-specific styles */
@media (max-width: 767px) {
  .modal-container {
    width: 100%;
    height: 100%;
    max-width: 100%;
    height: 100vh;
    border-radius: 0;
    box-shadow: none;
    animation: slide-up-full 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-body {
    display: flex;
    flex-direction: column;
    padding: 0;
  }
  
  .mobile-tabs {
    display: flex;
    flex-shrink: 0;
    border-bottom: 1px solid #e5e7eb;
  }
  .mobile-tabs button {
    flex: 1;
    padding: 0.75rem;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1rem;
    font-weight: 500;
    color: #6b7280;
    border-bottom: 2px solid transparent;
  }
  .mobile-tabs button.is-active {
    color: var(--color-primary, #4338ca);
    border-bottom-color: var(--color-primary, #4338ca);
  }

  .body-content {
    flex-grow: 1;
    overflow-y: hidden;
  }
  
  .activity-timeline, .contact-details-panel {
    display: none;
    overflow-y: auto;
    width: 100%;
  }

  .activity-timeline.mobile-view, .contact-details-panel.mobile-view {
    display: block;
  }
  
  .activity-timeline { padding: 1rem; }
  .contact-details-panel { padding: 1rem; border-left: none; }

  @keyframes slide-up-full {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }
}

/* Hide mobile tabs on desktop */
.mobile-tabs {
  display: none;
}
@media (max-width: 767px) {
  .mobile-tabs {
    display: flex;
  }
}
</style> 