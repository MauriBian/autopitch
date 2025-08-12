<template>
  <div class="templates-container">
    <header class="page-header">
      <div class="page-header-content">
        <h1>Mis Plantillas de Email</h1>
        <p>Creá y gestioná tus emails reutilizables para agilizar tus campañas.</p>
      </div>
      <BaseButton @click="openTemplateModal()" variant="primary" size="normal">
        <i data-lucide="plus" class="btn-icon"></i>
        <span>Crear Nueva Plantilla</span>
      </BaseButton>
    </header>

    <div v-if="templatesStatus === 'loading'" class="loading-state">
      <BaseSpinner />
    </div>
    <div v-else-if="templates.length > 0" class="templates-list">
      <div v-for="template in templates" :key="template._id" class="template-card" @click="openTemplateModal(template)">
        <div class="card-color-bar" :style="{ backgroundColor: getStyleColor(template.style) }"></div>
        <div class="card-content">
          <div class="card-icon" :style="{ backgroundColor: getStyleColor(template.style) }">
            <i data-lucide="mail" class="btn-icon"></i>
          </div>
          <h3 class="template-name">{{ template.name }}</h3>
          <p class="template-subject">{{ template.subject }}</p>
          <span class="template-style-badge" :style="{ color: getStyleColor(template.style), borderColor: getStyleColor(template.style) }">
            {{ template.style }}
          </span>
        </div>
        <div class="card-actions" @click.stop>
          <BaseButton @click="openTemplateModal(template)" variant="ghost" size="small">
            <i data-lucide="edit" class="btn-icon"></i>
            <span>Editar</span>
          </BaseButton>
          <BaseButton @click="confirmDelete(template)" variant="ghost" size="small" class="delete-btn">
            <i data-lucide="trash-2" class="btn-icon"></i>
            <span>Archivar</span>
          </BaseButton>
        </div>
      </div>
    </div>
    <div v-else class="no-templates-state">
      <i data-lucide="file-text"></i>
      <h3>No tenés plantillas</h3>
      <p>Empezá creando tu primera plantilla para reutilizarla en tus campañas.</p>
    </div>

    <!-- Modal para Crear/Editar Plantilla -->
    <transition name="fade">
      <div v-if="isModalOpen" class="modal-overlay" @click.self="closeTemplateModal">
        <div class="modal-content">
          <header class="modal-header">
            <h2>{{ modalTitle }}</h2>
            <button @click="closeTemplateModal" class="close-modal-btn">&times;</button>
          </header>
          <div class="modal-body">
            <div class="form-column">
              <div class="form-group">
                <label for="template-name">Nombre de la Plantilla</label>
                <BaseInput id="template-name" v-model="editableTemplate.name" placeholder="Ej: Seguimiento (Día 3)" />
              </div>
              <div class="form-group">
                <label for="template-style">Estilo de Plantilla</label>
                <select id="template-style" v-model="editableTemplate.style">
                  <option v-for="style in templateStyles" :key="style.name" :value="style.name">
                    {{ style.name }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label for="template-subject">Asunto del Email</label>
                <BaseInput id="template-subject" v-model="editableTemplate.subject" placeholder="Ej: Solo para confirmar..." />
              </div>
              <div v-if="editableTemplate.body" class="iteration-controls">
                <div class="iteration-header">
                  <i data-lucide="sparkles" class="btn-icon"></i>
                  <span>Refinar con IA</span>
                </div>
                <BaseTextarea 
                  id="iteration-prompt" 
                  v-model="iterationPrompt" 
                  placeholder="Ej: Hacelo más formal, acortá el segundo párrafo, cambiá el tono a más profesional..." 
                  rows="3"
                />
                <BaseButton @click="handleAIIterate" :is-loading="isGeneratingAI" variant="primary" class="refine-btn">
                  <i data-lucide="sparkles" class="btn-icon"></i>
                  <span>Refinar Contenido</span>
                </BaseButton>
              </div>
            </div>
            <div class="preview-column">
              <div class="form-group form-group--flexible">
                <label>Cuerpo del Email</label>
                <div class="editor-container editor-container--preview-only">
                  <div class="preview-pane">
                    <div v-if="!editableTemplate.body" class="no-preview-placeholder">
                      <i data-lucide="wand-sparkles"></i>
                      <p>Comenzá generando una base con Inteligencia Artificial.</p>
                      <BaseButton @click="handleAIGenerate" :is-loading="isGeneratingAI" size="normal" variant="primary">
                        <i data-lucide="wand-sparkles" class="btn-icon"></i>
                        <span>Generar con IA</span>
                      </BaseButton>
                    </div>
                    <iframe v-else :srcdoc="editableTemplate.body" frameborder="0"></iframe>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <footer class="modal-footer">
            <BaseButton @click="closeTemplateModal" variant="secondary">Cancelar</BaseButton>
            <BaseButton @click="handleSaveTemplate" :is-loading="isSaving" variant="primary">Guardar Plantilla</BaseButton>
          </footer>
        </div>
      </div>
    </transition>
    
    <!-- Modal de Confirmación para Eliminar -->
    <ConfirmationModal
      :show="showDeleteConfirmation"
      title="Archivar Plantilla"
      message="¿Estás seguro de que querés archivar esta plantilla? No podrás usarla en nuevas campañas."
      confirm-text="Sí, archivar"
      @confirm="handleDeleteTemplate"
      @close="showDeleteConfirmation = false"
    />
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import { useToast } from 'vue-toastification';
import { nextTick } from 'vue';
import BaseButton from '../components/BaseButton.vue';
import BaseSpinner from '../components/BaseSpinner.vue';
import BaseInput from '../components/BaseInput.vue';
import BaseTextarea from '../components/BaseTextarea.vue';
import ConfirmationModal from '../components/ConfirmationModal.vue';

export default {
  name: 'Plantillas',
  components: { BaseButton, BaseSpinner, BaseInput, BaseTextarea, ConfirmationModal },
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      isModalOpen: false,
      isSaving: false,
      editableTemplate: {},
      templateToDelete: null,
      showDeleteConfirmation: false,
      isGeneratingAI: false,
      iterationPrompt: '',
      templateStyles: [
        { name: 'Primer Contacto', color: '#93c5fd' },
        { name: 'Seguimiento', color: '#fdba74' },
        { name: 'Re-activación', color: '#5eead4' },
        { name: 'Propuesta', color: '#c4b5fd' },
        { name: 'General', color: '#cbd5e1' },
      ],
    };
  },
  computed: {
    ...mapState('templates', ['templates', 'templatesStatus']),
    modalTitle() {
      return this.editableTemplate._id ? 'Editar Plantilla' : 'Crear Nueva Plantilla';
    },
  },
  methods: {
    ...mapActions('templates', ['fetchTemplates', 'saveTemplate', 'deleteTemplate', 'generateAITemplate', 'iterateAITemplate']),
    
    getStyleColor(styleName) {
      const style = this.templateStyles.find(s => s.name === styleName);
      return style ? style.color : '#cbd5e1'; // Color por defecto
    },

    updateIcons() {
      nextTick(() => {
        if (window.lucide) {
          window.lucide.createIcons();
        }
      });
    },

    openTemplateModal(template = null) {
      if (template) {
        this.editableTemplate = { ...template };
      } else {
        this.editableTemplate = { 
          name: '', 
          subject: '', 
          body: '',
          style: 'Primer Contacto' // Valor por defecto
        };
      }
      this.isModalOpen = true;
    },
    
    closeTemplateModal() {
      this.isModalOpen = false;
      this.editableTemplate = {};
    },
    
    async handleSaveTemplate() {
      if (!this.editableTemplate.name || !this.editableTemplate.subject || !this.editableTemplate.body) {
        this.toast.error('Por favor, completá todos los campos.');
        return;
      }
      this.isSaving = true;
      const success = await this.saveTemplate(this.editableTemplate);
      if (success) {
        this.closeTemplateModal();
      }
      this.isSaving = false;
    },

    async handleAIGenerate() {
      this.isGeneratingAI = true;
      const aiContent = await this.generateAITemplate(this.editableTemplate.style);
      if (aiContent) {
        this.editableTemplate.subject = aiContent.subject;
        this.editableTemplate.body = aiContent.body;
        this.toast.success('Contenido generado por IA.');
      }
      this.isGeneratingAI = false;
    },

    async handleAIIterate() {
      if (!this.iterationPrompt) {
        this.toast.info('Por favor, ingresá una instrucción para refinar.');
        return;
      }
      this.isGeneratingAI = true;
      const aiContent = await this.iterateAITemplate({
        currentSubject: this.editableTemplate.subject,
        currentBody: this.editableTemplate.body,
        userPrompt: this.iterationPrompt,
      });
      if (aiContent) {
        this.editableTemplate.subject = aiContent.subject;
        this.editableTemplate.body = aiContent.body;
        this.iterationPrompt = ''; // Limpiar el prompt
      }
      this.isGeneratingAI = false;
    },
    
    confirmDelete(template) {
      this.templateToDelete = template;
      this.showDeleteConfirmation = true;
    },
    
    async handleDeleteTemplate() {
      if (this.templateToDelete) {
        await this.deleteTemplate(this.templateToDelete._id);
        this.templateToDelete = null;
      }
      this.showDeleteConfirmation = false;
    }
  },
  watch: {
    templates() {
      this.updateIcons();
    },
    isModalOpen() {
      this.updateIcons();
    },
    'editableTemplate.body'() {
      this.updateIcons();
    }
  },
  mounted() {
    this.fetchTemplates();
    this.updateIcons();
  }
};
</script>

<style scoped>
/* Estilos generales */
.templates-container {
  padding: 2rem 3rem;
}
.page-header {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--color-border);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
}
.page-header-content {
  flex-grow: 1;
}
.page-header h1 {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
}
.page-header p {
  color: var(--color-text-light);
  margin: 0.25rem 0 0;
}

/* Lista de Plantillas */
.templates-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}
.template-card {
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  transition: all 0.2s ease-in-out;
  overflow: hidden;
  position: relative;
  background-image: radial-gradient(circle at top right, hsla(0, 0%, 0%, 0.04) 0%, transparent 40%);
  cursor: pointer;
}
.template-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.08);
}
.card-color-bar {
  height: 6px;
  width: 100%;
}
.card-content {
  padding: 1.5rem;
  flex-grow: 1;
  text-align: center;
}
.card-icon {
  margin: 0 auto 1rem auto;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.card-icon i {
  width: 24px;
  height: 24px;
}
.template-name {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--color-heading);
}
.template-subject {
  color: var(--color-text-light);
  font-style: italic;
  margin: 0;
  font-size: 0.9rem;
}
.template-style-badge {
  display: inline-block;
  margin-top: 1rem;
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid;
}
.card-actions {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid var(--color-border-hover);
  background-color: var(--color-background-soft);
}
.delete-btn {
  color: #ef4444;
}
.delete-btn:hover {
  background-color: #fee2e2;
}

/* Estados de carga y vacío */
.loading-state, .no-templates-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 4rem;
  color: var(--color-text-light);
}
.no-templates-state i {
  width: 48px;
  height: 48px;
  margin-bottom: 1rem;
}
.no-templates-state h3 {
  font-size: 1.25rem;
  color: var(--color-heading);
  margin: 0;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 1rem;
}
.modal-content {
  background-color: var(--color-background);
  border-radius: 12px;
  width: 95vw;
  max-width: 1400px;
  height: 90vh;
  display: flex;
  flex-direction: column;
}
.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--color-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
}
.close-modal-btn {
  background: none;
  border: none;
  font-size: 2rem;
  line-height: 1;
  cursor: pointer;
  color: var(--color-text-light);
}
.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
  display: flex;
  flex-direction: row;
  flex-grow: 1;
  gap: 2rem;
}
.form-column {
  flex: 1;
  min-width: 350px;
  max-width: 450px;
}
.preview-column {
  flex: 2;
  display: flex;
  flex-direction: column;
}
.form-group {
  margin-bottom: 1.25rem;
}
.form-group--flexible {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
}
#template-style {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background-color: var(--color-background-soft);
  font-family: inherit;
  font-size: inherit;
  color: inherit;
}
.input-hint {
  font-size: 0.85rem;
  color: var(--color-text-light);
  margin-top: 0;
  margin-bottom: 0;
  max-width: 60%;
}
.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.ai-generation-header {
  margin-bottom: 0.75rem;
  padding: 0.5rem;
  background-color: var(--color-background-soft);
  border-radius: 8px;
}

.editor-container {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem;
}

.editor-container--preview-only {
  grid-template-columns: 1fr;
  flex-grow: 1;
}

.editor-pane {
  display: none; /* Ocultamos el editor */
}

.editor-container--preview-only .preview-pane {
  height: 100%;
}

.preview-pane {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.preview-pane iframe {
  width: 100%;
  height: 100%;
  border: 1px solid var(--color-border-hover);
  border-radius: 4px;
}

.no-preview-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--color-text-light);
  border: 2px dashed var(--color-border-hover);
  border-radius: 4px;
  padding: 2rem;
}

.no-preview-placeholder i {
  width: 48px;
  height: 48px;
  margin-bottom: 1rem;
}

.no-preview-placeholder .base-button {
  margin-top: 1.5rem;
}

.iteration-controls {
  margin-top: 1.5rem;
  padding: 1.5rem;
  background-color: var(--color-background-soft);
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.iteration-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: var(--color-heading);
  margin-bottom: 0.5rem;
  padding-left: 0.75rem;
}

.iteration-header i {
  width: 18px;
  height: 18px;
  color: #8b5cf6;
}

.refine-btn {
  align-self: flex-start;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

@media (max-width: 1024px) {
  .modal-body {
    flex-direction: column;
    gap: 0;
  }
}

@media (max-width: 767px) {
  .templates-container {
    padding: 1.5rem 1rem;
  }
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  .templates-list {
    grid-template-columns: 1fr;
  }
}
</style> 