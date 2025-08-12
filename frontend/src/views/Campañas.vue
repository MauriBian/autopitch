<template>
  <div class="campaigns-container">
    <header class="page-header">
      <h1>Nueva Campaña por Goteo</h1>
      <p>Enviá emails segmentados basados en la etapa del embudo de tus contactos.</p>
    </header>

    <div class="campaign-flow">
      <!-- Indicador de progreso -->
      <div class="progress-indicator">
        <div class="progress-step" :class="{ 'active': currentStep >= 1, 'completed': currentStep > 1 }">
          <div class="step-dot">1</div>
          <span>Audiencia</span>
        </div>
        <div class="progress-line" :class="{ 'completed': currentStep > 1 }"></div>
        <div class="progress-step" :class="{ 'active': currentStep >= 2, 'completed': currentStep > 2 }">
          <div class="step-dot">2</div>
          <span>Mensaje</span>
        </div>
        <div class="progress-line" :class="{ 'completed': currentStep > 2 }"></div>
        <div class="progress-step" :class="{ 'active': currentStep >= 3 }">
          <div class="step-dot">3</div>
          <span>Enviar</span>
        </div>
      </div>

      <!-- Paso 1: Seleccionar Audiencia -->
      <div v-if="currentStep === 1" class="flow-step">
        <div class="step-header">
          <h2>Seleccionar Audiencia</h2>
          <p>Elegí la etapa del embudo y los contactos que recibirán la campaña.</p>
        </div>
        <div class="step-content">
          <div class="form-group">
            <label for="stage-select">Etapa del Embudo</label>
            <select id="stage-select" v-model="selectedStageId" @change="fetchContactsForStage" class="stage-selector">
              <option :value="null" disabled>-- Elegí una etapa --</option>
              <option v-for="stage in stages" :key="stage._id" :value="stage._id">
                {{ stage.name }}
              </option>
            </select>
          </div>
          
          <div v-if="contactsInStage.length > 0" class="contact-selection-summary">
            <div class="summary-info">
              <h4>Contactos Seleccionados</h4>
              <p>{{ selectedContactIds.length }} de {{ contactsInStage.length }} contactos</p>
            </div>
            <BaseButton @click="openContactModal" variant="secondary">
              <i data-lucide="users" class="btn-icon"></i>
              <span>Gestionar Contactos</span>
            </BaseButton>
          </div>
          
          <div v-else-if="selectedStageId" class="no-contacts-message">
            <p>No hay contactos en esta etapa.</p>
          </div>
        </div>
        <div class="step-actions">
          <BaseButton @click="nextStep" :disabled="!canProceedToStep2" variant="primary">
            <span>Siguiente</span>
            <i data-lucide="arrow-right" class="btn-icon"></i>
          </BaseButton>
        </div>
      </div>

      <!-- Paso 2: Elegir Mensaje -->
      <div v-if="currentStep === 2" class="flow-step">
        <div class="step-header">
          <h2>Elegir Mensaje</h2>
          <p>Seleccioná la plantilla que se enviará a los contactos elegidos.</p>
        </div>
        <div class="step-content">
          <div class="form-group">
            <label for="template-select">Plantilla de Email</label>
            <select id="template-select" v-model="selectedTemplateId" class="template-selector">
              <option :value="null" disabled>-- Elegí una plantilla --</option>
              <option v-for="template in templates" :key="template._id" :value="template._id">
                {{ template.name }}
              </option>
            </select>
          </div>
          
          <div v-if="templates.length === 0" class="no-templates-state">
            <i data-lucide="file-text"></i>
            <h4>No tenés plantillas</h4>
            <p>Creá tu primera plantilla para poder enviar la campaña.</p>
            <BaseButton @click="goToTemplates" variant="primary">
              <i data-lucide="plus" class="btn-icon"></i>
              <span>Crear Plantilla</span>
            </BaseButton>
          </div>
          
          <div v-else-if="templates.length > 0 && !selectedTemplateId" class="template-suggestion">
            <div class="suggestion-content">
              <i data-lucide="sparkles"></i>
              <h4>¿Necesitás una nueva plantilla?</h4>
              <p>Si no encontrás la plantilla ideal, podés crear una nueva.</p>
            </div>
            <BaseButton @click="goToTemplates" variant="secondary">
              <i data-lucide="plus" class="btn-icon"></i>
              <span>Crear Nueva Plantilla</span>
            </BaseButton>
          </div>
          
          <div v-if="selectedTemplate" class="template-preview">
            <h4 class="preview-subject">Asunto: {{ selectedTemplate.subject }}</h4>
            <div class="preview-body">
              <iframe :srcdoc="selectedTemplate.body" frameborder="0"></iframe>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <BaseButton @click="previousStep" variant="secondary">
            <i data-lucide="arrow-left" class="btn-icon"></i>
            <span>Anterior</span>
          </BaseButton>
          <BaseButton @click="nextStep" :disabled="!canProceedToStep3" variant="primary">
            <span>Siguiente</span>
            <i data-lucide="arrow-right" class="btn-icon"></i>
          </BaseButton>
        </div>
      </div>

      <!-- Paso 3: Revisar y Enviar -->
      <div v-if="currentStep === 3" class="flow-step">
        <div class="step-header">
          <h2>Revisar y Enviar</h2>
          <p>Revisá los detalles de tu campaña antes de enviarla.</p>
        </div>
        <div class="step-content">
          <div class="send-summary">
            <div class="summary-card">
              <h4>Resumen de la Campaña</h4>
              <div class="summary-item">
                <span class="summary-label">Plantilla:</span>
                <span class="summary-value">{{ selectedTemplate.name }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Asunto:</span>
                <span class="summary-value">{{ selectedTemplate.subject }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Etapa:</span>
                <span class="summary-value">{{ selectedStage.name }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Contactos:</span>
                <span class="summary-value">{{ selectedContactIds.length }} contacto(s)</span>
              </div>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <BaseButton @click="previousStep" variant="secondary">
            <i data-lucide="arrow-left" class="btn-icon"></i>
            <span>Anterior</span>
          </BaseButton>
          <BaseButton @click="sendCampaign" :is-loading="isSending" variant="primary">
            <i data-lucide="send" class="btn-icon"></i>
            <span>Enviar Campaña</span>
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Modal de Selección de Contactos -->
    <transition name="fade">
      <div v-if="isContactModalOpen" class="modal-overlay" @click.self="closeContactModal">
        <div class="contact-modal">
          <header class="modal-header">
            <h2>Seleccionar Contactos</h2>
            <button @click="closeContactModal" class="close-modal-btn">&times;</button>
          </header>
          
          <div class="modal-body">
            <div class="search-section">
              <BaseInput 
                id="contact-search"
                v-model="contactSearch" 
                placeholder="Buscar contactos..." 
                class="search-input"
              >
                <template #prefix>
                  <i data-lucide="search" class="search-icon"></i>
                </template>
              </BaseInput>
              
              <div class="selection-controls">
                <BaseButton @click="selectAllFiltered" variant="ghost" size="small">
                  <i data-lucide="check-square" class="btn-icon"></i>
                  <span>Seleccionar Todos</span>
                </BaseButton>
                <BaseButton @click="deselectAll" variant="ghost" size="small">
                  <i data-lucide="square" class="btn-icon"></i>
                  <span>Deseleccionar Todos</span>
                </BaseButton>
              </div>
            </div>

            <div class="contacts-list-container">
              <div class="contacts-list-header">
                <span>{{ filteredContacts.length }} contactos encontrados</span>
                <span>{{ selectedContactIds.length }} seleccionados</span>
              </div>
              
              <div class="contacts-list">
                <div 
                  v-for="contact in paginatedContacts" 
                  :key="contact._id" 
                  class="contact-item"
                  :class="{ 'selected': selectedContactIds.includes(contact._id) }"
                  @click="toggleContactSelection(contact._id)"
                >
                  <div class="contact-checkbox">
                    <input 
                      type="checkbox" 
                      :checked="selectedContactIds.includes(contact._id)"
                      @click.stop
                      @change="toggleContactSelection(contact._id)"
                    />
                  </div>
                  <div class="contact-details">
                    <div class="contact-name">{{ contact.companyName }}</div>
                    <div class="contact-info">
                      <span class="contact-person">{{ contact.contactName }}</span>
                      <span v-if="contact.email" class="contact-email">{{ contact.email }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Paginación -->
              <div v-if="totalPages > 1" class="pagination">
                <BaseButton 
                  @click="previousPage" 
                  :disabled="currentPage === 1" 
                  variant="ghost" 
                  size="small"
                >
                  <i data-lucide="chevron-left" class="btn-icon"></i>
                </BaseButton>
                
                <span class="page-info">
                  Página {{ currentPage }} de {{ totalPages }}
                </span>
                
                <BaseButton 
                  @click="nextPage" 
                  :disabled="currentPage === totalPages" 
                  variant="ghost" 
                  size="small"
                >
                  <i data-lucide="chevron-right" class="btn-icon"></i>
                </BaseButton>
              </div>
            </div>
          </div>
          
          <footer class="modal-footer">
            <BaseButton @click="closeContactModal" variant="secondary">
              Cancelar
            </BaseButton>
            <BaseButton @click="confirmContactSelection" variant="primary">
              Confirmar Selección ({{ selectedContactIds.length }})
            </BaseButton>
          </footer>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { useToast } from 'vue-toastification';
import { mapState, mapActions } from 'vuex';
import BaseSpinner from '../components/BaseSpinner.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseInput from '../components/BaseInput.vue'; // Added BaseInput import
import api from '../api/axios';

export default {
  name: 'Campañas',
  components: { BaseSpinner, BaseButton, BaseInput }, // Added BaseInput to components
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      currentStep: 1,
      stages: [],
      selectedStageId: null,
      isLoadingContacts: false,
      contactsInStage: [],
      selectedContactIds: [],
      selectedTemplateId: null,
      isSending: false,
      isContactModalOpen: false, // Added for contact modal
      contactSearch: '', // Added for contact modal
      contactsPerPage: 10, // Added for contact modal
      currentPage: 1, // Added for contact modal
      totalPages: 1, // Added for contact modal
      filteredContacts: [], // Added for contact modal
    };
  },
  computed: {
    ...mapState('templates', {
      templates: state => state.templates,
      templatesStatus: state => state.status,
    }),
    selectedStage() {
      return this.stages.find(s => s._id === this.selectedStageId);
    },
    selectedTemplate() {
      if (!this.selectedTemplateId) return null;
      return this.templates.find(t => t._id === this.selectedTemplateId);
    },
    allContactsSelected() {
      return this.contactsInStage.length > 0 && this.selectedContactIds.length === this.contactsInStage.length;
    },
    canProceedToStep2() {
      return this.selectedContactIds.length > 0;
    },
    canProceedToStep3() {
      return this.canProceedToStep2 && this.selectedTemplateId !== null;
    },
    paginatedContacts() {
      const start = (this.currentPage - 1) * this.contactsPerPage;
      const end = start + this.contactsPerPage;
      return this.filteredContacts.slice(start, end);
    }
  },
  methods: {
    ...mapActions('templates', ['fetchTemplates']),
    
    nextStep() {
      if (this.currentStep < 3) {
        this.currentStep++;
        this.$nextTick(() => {
          if (window.lucide) {
            window.lucide.createIcons();
          }
        });
      }
    },
    
    previousStep() {
      if (this.currentStep > 1) {
        this.currentStep--;
        this.$nextTick(() => {
          if (window.lucide) {
            window.lucide.createIcons();
          }
        });
      }
    },
    
    async fetchStages() {
      try {
        const { data } = await api.get('/contacts/board');
        this.stages = Object.values(data).sort((a, b) => a.order - b.order);
      } catch (error) {
        console.error("Error al cargar las etapas:", error);
        this.toast.error("No se pudieron cargar las etapas del embudo.");
      }
    },
    fetchContactsForStage() {
      if (!this.selectedStageId) return;

      this.contactsInStage = [];
      this.selectedContactIds = [];

      const stage = this.stages.find(s => s._id === this.selectedStageId);
      if (stage && stage.contacts) {
        this.contactsInStage = stage.contacts;
      }
    },
    toggleSelectAllContacts(event) {
      if (event.target.checked) {
        this.selectedContactIds = this.contactsInStage.map(c => c._id);
      } else {
        this.selectedContactIds = [];
      }
    },
    async sendCampaign() {
      this.isSending = true;
      
      try {
        const response = await api.post('/campaigns/send', {
          stageId: this.selectedStageId,
          contactIds: this.selectedContactIds,
          templateId: this.selectedTemplateId,
        });

        if (response.data.success) {
          this.toast.success(response.data.message);
          this.resetCampaign();
        } else {
          this.toast.error(response.data.message || 'Error al enviar la campaña.');
        }
      } catch (error) {
        console.error('Error al enviar campaña:', error);
        const errorMessage = error.response?.data?.message || 'Error al enviar la campaña.';
        this.toast.error(errorMessage);
      } finally {
        this.isSending = false;
      }
    },
    
    resetCampaign() {
      this.currentStep = 1;
      this.selectedStageId = null;
      this.contactsInStage = [];
      this.selectedContactIds = [];
      this.selectedTemplateId = null;
    },

    // Contact Modal Methods
    openContactModal() {
      this.isContactModalOpen = true;
      this.currentPage = 1;
      this.contactSearch = '';
      this.fetchFilteredContacts();
    },
    closeContactModal() {
      this.isContactModalOpen = false;
    },
    fetchFilteredContacts() {
      if (!this.contactsInStage.length) {
        this.filteredContacts = [];
        this.totalPages = 1;
        return;
      }

      let filtered = this.contactsInStage;
      
      if (this.contactSearch) {
        const searchTerm = this.contactSearch.toLowerCase();
        filtered = this.contactsInStage.filter(contact => 
          contact.companyName?.toLowerCase().includes(searchTerm) ||
          contact.contactName?.toLowerCase().includes(searchTerm) ||
          contact.email?.toLowerCase().includes(searchTerm)
        );
      }
      
      this.filteredContacts = filtered;
      this.totalPages = Math.ceil(filtered.length / this.contactsPerPage);
      
      if (this.currentPage > this.totalPages) {
        this.currentPage = this.totalPages || 1;
      }
    },
    selectAllFiltered() {
      this.selectedContactIds = this.filteredContacts.map(c => c._id);
    },
    deselectAll() {
      this.selectedContactIds = [];
    },
    toggleContactSelection(contactId) {
      const index = this.selectedContactIds.indexOf(contactId);
      if (index > -1) {
        this.selectedContactIds.splice(index, 1);
      } else {
        this.selectedContactIds.push(contactId);
      }
    },
    previousPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.fetchFilteredContacts();
      }
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
        this.fetchFilteredContacts();
      }
    },
    confirmContactSelection() {
      this.closeContactModal();
      this.toast.success(`${this.selectedContactIds.length} contactos seleccionados.`);
    },
    
    goToTemplates() {
      this.$router.push('/plantillas');
    },
    
    updateIcons() {
      this.$nextTick(() => {
        if (window.lucide) {
          window.lucide.createIcons();
        }
      });
    },
  },
  watch: {
    contactSearch() {
      this.currentPage = 1;
      this.fetchFilteredContacts();
    },
    isContactModalOpen() {
      this.updateIcons();
    },
    currentStep() {
      this.updateIcons();
    },
    contactsInStage() {
      this.updateIcons();
    },
    templates() {
      this.updateIcons();
    }
  },
  mounted() {
    this.fetchStages();
    this.fetchTemplates();
    this.updateIcons();
  }
};
</script>

<style scoped>
.campaigns-container {
  padding: 2rem 3rem;
  height: 100%;
}

.page-header {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--color-border);
}

.page-header h1 {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
}

.page-header p {
  color: var(--color-text-light);
  margin-top: 0.25rem;
}

.campaign-flow {
  max-width: 800px;
  margin: 0 auto;
}

.progress-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2rem;
  padding: 1rem;
  background-color: var(--color-background-soft);
  border-radius: 12px;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  opacity: 0.5;
  transition: opacity 0.3s;
}

.progress-step.active {
  opacity: 1;
}

.progress-step.completed {
  opacity: 1;
}

.step-dot {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--color-border);
  color: var(--color-text-light);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  transition: all 0.3s;
}

.progress-step.active .step-dot {
  background-color: var(--color-primary);
  color: white;
}

.progress-step.completed .step-dot {
  background-color: #10b981;
  color: white;
}

.progress-step span {
  font-size: 0.875rem;
  font-weight: 500;
}

.progress-line {
  width: 60px;
  height: 2px;
  background-color: var(--color-border);
  margin: 0 1rem;
  transition: background-color 0.3s;
}

.progress-line.completed {
  background-color: #10b981;
}

.flow-step {
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  overflow: hidden;
}

.step-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
}

.step-header h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.step-header p {
  margin: 0;
  color: var(--color-text-light);
  font-size: 0.9rem;
}

.step-content {
  padding: 1.5rem;
}

.step-actions {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.stage-selector,
.template-selector {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background-color: var(--color-background-soft);
}

.contact-list-loading {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  justify-content: center;
  color: var(--color-text-light);
}

.contact-list-wrapper {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  max-height: 300px;
  display: flex;
  flex-direction: column;
}

.contact-list-header {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
}

.contact-list-header label {
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.contact-list {
  list-style: none;
  padding: 0;
  margin: 0;
  overflow-y: auto;
}

.contact-list li label {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-border-hover);
  cursor: pointer;
}

.contact-list li:last-child label {
  border-bottom: none;
}

.contact-list li:hover {
  background-color: var(--color-background-soft);
}

.contact-name {
  font-weight: 600;
}

.contact-subtext {
  font-size: 0.9rem;
  color: var(--color-text-light);
}

.no-templates-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 3rem 2rem;
  background-color: var(--color-background-soft);
  border: 2px dashed var(--color-border-hover);
  border-radius: 12px;
  margin-top: 1rem;
}

.no-templates-state i {
  width: 48px;
  height: 48px;
  margin-bottom: 1rem;
  color: var(--color-text-light);
}

.no-templates-state h4 {
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-heading);
}

.no-templates-state p {
  margin: 0 0 1.5rem 0;
  color: var(--color-text-light);
  font-size: 0.9rem;
}

.template-suggestion {
  background-color: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.suggestion-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.suggestion-content i {
  width: 24px;
  height: 24px;
  color: var(--color-primary);
}

.suggestion-content h4 {
  margin: 0 0 0.25rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-heading);
}

.suggestion-content p {
  margin: 0;
  color: var(--color-text-light);
  font-size: 0.85rem;
}

.template-preview {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  margin-top: 1rem;
}

.preview-subject {
  padding: 0.75rem 1rem;
  margin: 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 1rem;
}

.preview-body iframe {
  width: 100%;
  height: 250px;
  border-radius: 0 0 8px 8px;
}

.summary-card {
  background-color: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1.5rem;
}

.summary-card h4 {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-border-hover);
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-label {
  font-weight: 500;
  color: var(--color-text-light);
}

.summary-value {
  font-weight: 600;
}

.contact-selection-summary {
  background-color: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-info h4 {
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.summary-info p {
  margin: 0;
  color: var(--color-text-light);
  font-size: 0.9rem;
}

.no-contacts-message {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-light);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.contact-modal {
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  width: 95%;
  max-width: 800px;
  height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.close-modal-btn {
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
  color: var(--color-text-light);
  transition: color 0.2s;
}

.close-modal-btn:hover {
  color: var(--color-primary);
}

.modal-body {
  flex: 1;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.search-section {
  display: flex;
  flex-direction: row;
  gap: 1rem;
  margin-bottom: 1rem;
  align-items: center;
}

.search-input {
  flex: 1;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background-color: var(--color-background-soft);
}

.search-input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.search-icon {
  color: var(--color-text-light);
}

.selection-controls {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
  flex-shrink: 0;
}

.page-info {
  font-size: 0.9rem;
  color: var(--color-text-light);
}

.contacts-list-container {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.contacts-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
  font-size: 0.9rem;
  color: var(--color-text-light);
  flex-shrink: 0;
}

.contacts-list {
  list-style: none;
  padding: 0;
  margin: 0;
  flex: 1;
  overflow-y: auto;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-border-hover);
  cursor: pointer;
  transition: background-color 0.2s;
}

.contact-item:last-child {
  border-bottom: none;
}

.contact-item:hover {
  background-color: var(--color-background-soft);
}

.contact-item.selected {
  background-color: var(--color-primary-light);
  border-color: var(--color-primary);
}

.contact-checkbox {
  flex-shrink: 0;
}

.contact-checkbox input {
  width: 18px;
  height: 18px;
  accent-color: var(--color-primary);
}

.contact-details {
  flex-grow: 1;
}

.contact-name {
  font-weight: 600;
  font-size: 1rem;
}

.contact-info {
  font-size: 0.875rem;
  color: var(--color-text-light);
}

.contact-person {
  font-weight: 500;
}

.contact-email {
  font-style: italic;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.modal-footer .btn-icon {
  margin-right: 0.5rem;
}

@media (max-width: 768px) {
  .campaigns-container {
    padding: 1rem;
  }
  
  .page-header h1 {
    font-size: 1.5rem;
  }
  
  .page-header p {
    font-size: 0.9rem;
  }
  
  .progress-indicator {
    flex-direction: row;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.75rem;
  }
  
  .progress-step {
    flex: 1;
    text-align: center;
  }
  
  .progress-step span {
    font-size: 0.75rem;
  }
  
  .step-dot {
    width: 28px;
    height: 28px;
    font-size: 0.8rem;
  }
  
  .progress-line {
    flex: 1;
    height: 2px;
    margin: 0 0.25rem;
  }
  
  .step-header {
    padding: 1rem;
  }
  
  .step-header h2 {
    font-size: 1.1rem;
  }
  
  .step-header p {
    font-size: 0.85rem;
  }
  
  .step-content {
    padding: 1rem;
  }
  
  .step-actions {
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
  }
  
  .contact-selection-summary {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
    text-align: center;
  }
  
  .summary-info h4 {
    font-size: 1rem;
  }
  
  .summary-info p {
    font-size: 0.85rem;
  }

  .contact-modal {
    width: 100%;
    height: 100vh;
    border-radius: 0;
    margin: 0;
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-header h2 {
    font-size: 1.25rem;
  }
  
  .close-modal-btn {
    font-size: 1.5rem;
  }

  .modal-body {
    padding: 1rem;
  }

  .search-section {
    flex-direction: column;
    gap: 0.75rem;
  }

  .search-input {
    padding: 0.75rem;
    font-size: 1rem;
  }

  .selection-controls {
    flex-direction: row;
    gap: 0.5rem;
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .selection-controls .base-button {
    font-size: 0.85rem;
    padding: 0.5rem 0.75rem;
  }

  .contacts-list-header {
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
    flex-direction: column;
    gap: 0.25rem;
    text-align: center;
  }

  .contact-item {
    padding: 0.75rem;
    gap: 0.75rem;
  }

  .contact-checkbox input {
    width: 18px;
    height: 18px;
  }

  .contact-name {
    font-size: 0.95rem;
  }

  .contact-info {
    font-size: 0.8rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .pagination {
    flex-direction: row;
    gap: 0.5rem;
    flex-wrap: wrap;
    justify-content: center;
    padding: 0.75rem;
  }
  
  .page-info {
    font-size: 0.85rem;
    text-align: center;
  }

  .modal-footer {
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
  }

  .modal-footer .base-button {
    width: 100%;
    justify-content: center;
  }
  
  .modal-footer .btn-icon {
    margin-right: 0.5rem;
  }
  
  .template-preview .preview-body iframe {
    height: 200px;
  }
  
  .no-templates-state {
    padding: 2rem 1rem;
  }
  
  .no-templates-state i {
    width: 40px;
    height: 40px;
  }
  
  .no-templates-state h4 {
    font-size: 1rem;
  }
  
  .template-suggestion {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }
  
  .suggestion-content {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .summary-card {
    padding: 1rem;
  }
  
  .summary-card h4 {
    font-size: 1rem;
  }
  
  .summary-item {
    padding: 0.5rem 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  
  .summary-label {
    font-size: 0.85rem;
  }
  
  .summary-value {
    font-size: 0.9rem;
  }
}

@media (max-width: 480px) {
  .campaigns-container {
    padding: 0.75rem;
  }
  
  .page-header {
    padding-bottom: 1rem;
  }
  
  .page-header h1 {
    font-size: 1.25rem;
  }
  
  .progress-indicator {
    padding: 0.5rem;
    gap: 0.25rem;
  }
  
  .step-dot {
    width: 24px;
    height: 24px;
    font-size: 0.75rem;
  }
  
  .progress-step span {
    font-size: 0.7rem;
  }
  
  .progress-line {
    margin: 0 0.15rem;
  }
  
  .step-header {
    padding: 0.75rem;
  }
  
  .step-content {
    padding: 0.75rem;
  }
  
  .step-actions {
    padding: 0.75rem;
  }
  
  .contact-selection-summary {
    padding: 1rem;
  }
  
  .modal-header {
    padding: 0.75rem;
  }
  
  .modal-body {
    padding: 0.75rem;
  }
  
  .search-input {
    padding: 0.6rem;
    font-size: 0.9rem;
  }
  
  .selection-controls .base-button {
    font-size: 0.8rem;
    padding: 0.4rem 0.6rem;
  }
  
  .contact-item {
    padding: 0.6rem;
  }
  
  .contact-name {
    font-size: 0.9rem;
  }
  
  .contact-info {
    font-size: 0.75rem;
  }
  
  .modal-footer {
    padding: 0.75rem;
  }
  
  .summary-card {
    padding: 0.75rem;
  }
  
  .summary-item {
    padding: 0.4rem 0;
  }
  
  .no-templates-state {
    padding: 1.5rem 0.75rem;
  }
  
  .no-templates-state i {
    width: 36px;
    height: 36px;
  }
  
  .template-suggestion {
    padding: 1rem;
  }
  
  .suggestion-content h4 {
    font-size: 0.9rem;
  }
  
  .suggestion-content p {
    font-size: 0.8rem;
  }
}
</style> 