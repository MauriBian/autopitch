<template>
  <div class="board-wrapper">
    <header class="board-header">
      <div class="header-content">
        <h1>Embudo de Ventas</h1>
        <p>Gestioná tus contactos a través de las etapas de venta.</p>
      </div>
      <div class="header-actions">
        <div class="search-wrapper">
          <i data-lucide="search" class="search-icon"></i>
          <input 
            v-model="searchTerm" 
            type="text" 
            placeholder="Filtrar por nombre..."
            class="filter-input"
          />
        </div>
        <div class="filter-wrapper">
          <button @click="toggleFilterPanel" class="filter-btn">
            <i data-lucide="filter"></i>
            <span>Filtros</span>
          </button>
          <transition name="fade">
            <div v-if="showFilterPanel" v-click-outside="closeFilterPanel" class="filter-panel">
              <div class="filter-group">
                <label for="industry-filter">Industria</label>
                <select id="industry-filter" v-model="filters.industry">
                  <option value="">Todas</option>
                  <option v-for="industry in availableIndustries" :key="industry" :value="industry">
                    {{ industry }}
                  </option>
                </select>
              </div>
              <div class="filter-group">
                <label for="role-filter">Cargo</label>
                <select id="role-filter" v-model="filters.role">
                  <option value="">Todos</option>
                  <option v-for="role in availableRoles" :key="role" :value="role">
                    {{ role }}
                  </option>
                </select>
              </div>
              <div class="filter-group">
                <label>Investigación IA</label>
                <div class="radio-group">
                  <label>
                    <input type="radio" v-model="filters.hasResearch" :value="null">
                    <span>Todos</span>
                  </label>
                  <label>
                    <input type="radio" v-model="filters.hasResearch" :value="true">
                    <span>Con investigación</span>
                  </label>
                  <label>
                    <input type="radio" v-model="filters.hasResearch" :value="false">
                    <span>Sin investigación</span>
                  </label>
                </div>
              </div>
              <div class="filter-actions">
                <BaseButton @click="clearFilters" variant="secondary" size="small">
                  <i data-lucide="rotate-ccw" class="btn-icon"></i>
                  <span>Limpiar</span>
                </BaseButton>
                <BaseButton @click="applyFilters" variant="primary" size="small">
                  <i data-lucide="check" class="btn-icon"></i>
                  <span>Aplicar</span>
                </BaseButton>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </header>

    <div v-if="isLoading" class="loading-state">
      <BaseSpinner text="Cargando embudo..." />
    </div>
    
    <div v-else class="board-layout-container">
      <!-- Desktop View (v-draggable) -->
      <div class="board-content-wrapper is-desktop">
        <div class="board-content">
          <draggable
            :list="stagesArray"
            class="board-draggable"
            item-key="_id"
            group="stages"
            handle=".column-drag-handle"
            @end="handleStageReorder"
          >
            <template #item="{ element: stage }">
              <div class="board-column">
                <header class="column-header" :style="{ borderTopColor: stage.color }">
                  <div class="column-title-group" :class="{'column-drag-handle': editingStageId !== stage._id}">
                    <div v-if="editingStageId === stage._id" class="stage-edit-wrapper">
                      <input
                        ref="editStageInput"
                        v-model="editingStageName"
                        class="stage-name-edit-input"
                        @blur="saveStageName(stage)"
                        @keyup.enter="saveStageName(stage)"
                        @keyup.esc="cancelEditStageName"
                      />
                    </div>
                    <h3 v-else class="column-name">{{ stage.name }}</h3>
                    <span v-if="editingStageId !== stage._id" class="column-count">{{ stage.contacts ? stage.contacts.length : 0 }}</span>
                  </div>
                  <DropdownMenu>
                    <template #trigger>
                      <button class="action-btn"><i data-lucide="more-horizontal"></i></button>
                    </template>
                    <div class="dropdown-options">
                      <button @click="startEditStageName(stage)">Renombrar</button>
                      <button @click="confirmDeleteStage(stage)" class="delete">Eliminar</button>
                    </div>
                  </DropdownMenu>
                </header>
                <draggable
                  v-model="stage.contacts"
                  class="card-list"
                  item-key="_id"
                  group="contacts"
                  @change="handleCardMove($event, stage._id)"
                >
                  <template #item="{ element: contact }">
                    <div 
                      class="contact-card" 
                      @click="openContactDetails(contact)"
                      :style="{ '--stage-color': stage.color }"
                    >
                      <h4 class="contact-company">{{ contact.companyName }}</h4>
                      <p class="contact-person">{{ contact.contactName || 'Sin nombre de contacto' }}</p>
                      <div class="contact-details">
                        <span v-if="contact.companyIndustry" class="detail-item">
                          <i data-lucide="factory" class="detail-icon"></i>
                          {{ contact.companyIndustry }}
                        </span>
                        <span v-if="contact.contactRole" class="detail-item">
                          <i data-lucide="briefcase" class="detail-icon"></i>
                          {{ contact.contactRole }}
                        </span>
                      </div>
                    </div>
                  </template>
                </draggable>
              </div>
            </template>
          </draggable>

          <div class="add-stage-column">
            <div v-if="isAddingStage" class="add-stage-form">
              <input
                ref="addStageInput"
                v-model="newStageName"
                placeholder="Nombre de la etapa..."
                class="add-stage-input"
                @keyup.enter="saveNewStage"
              />
              <div class="color-palette">
                <span
                  v-for="color in availableColors"
                  :key="color"
                  class="color-dot"
                  :style="{ backgroundColor: color }"
                  :class="{ 'is-selected': newStageColor === color }"
                  @click="newStageColor = color"
                ></span>
              </div>
              <div class="add-stage-actions">
                <button @click="isAddingStage = false" class="cancel-btn">Cancelar</button>
                <button @click="saveNewStage" class="save-btn">Guardar</button>
              </div>
            </div>
            <button v-else @click="startAddingStage" class="add-stage-btn">
              <i data-lucide="plus"></i>
              <span>Agregar una nueva etapa</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile View -->
      <div class="mobile-board-view is-mobile">
        <div class="mobile-stage-selector">
          <div class="stage-tabs-container">
            <button
              v-for="stage in stagesArray"
              :key="stage._id"
              class="stage-tab"
              :class="{ 'is-active': activeMobileStageId === stage._id }"
              @click="activeMobileStageId = stage._id"
            >
              <span class="stage-tab-name">{{ stage.name }}</span>
              <span class="stage-tab-count">{{ stage.contacts.length }}</span>
            </button>
          </div>
        </div>
        <div class="mobile-card-list">
          <div v-if="activeMobileStage">
            <div 
              v-for="contact in activeMobileStageContacts" 
              :key="contact._id" 
              class="contact-card"
              :style="{ '--stage-color': activeMobileStage.color }"
            >
              <div class="contact-card-content" @click="openContactDetails(contact)">
                 <h4 class="contact-company">{{ contact.companyName }}</h4>
                 <p class="contact-person">{{ contact.contactName || 'Sin nombre de contacto' }}</p>
                 <div class="contact-details">
                   <span v-if="contact.companyIndustry" class="detail-item">
                     <i data-lucide="factory" class="detail-icon"></i>
                     {{ contact.companyIndustry }}
                   </span>
                   <span v-if="contact.contactRole" class="detail-item">
                     <i data-lucide="briefcase" class="detail-icon"></i>
                     {{ contact.contactRole }}
                   </span>
                 </div>
              </div>
              <div class="contact-card-actions">
                <DropdownMenu>
                  <template #trigger>
                    <button class="action-btn"><i data-lucide="more-vertical"></i></button>
                  </template>
                  <div class="dropdown-options">
                    <button @click="startMoveContact(contact)">Mover a...</button>
                  </div>
                </DropdownMenu>
              </div>
            </div>
            <div v-if="activeMobileStageContacts.length === 0" class="no-contacts-in-stage">
              <i data-lucide="folder-open"></i>
              <p>No hay contactos en esta etapa.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <ContactDetailsModal :contact-id="selectedContactId" @close="selectedContactId = null" />

    <ConfirmationModal
      :show="showDeleteConfirmation"
      title="Eliminar Etapa"
      :message="deleteConfirmationMessage"
      confirm-text="Sí, eliminar"
      cancel-text="Cancelar"
      icon-type="danger"
      confirm-button-type="danger"
      @confirm="executeDeleteStage"
      @close="showDeleteConfirmation = false"
    />

    <!-- Mobile "Move to" Modal -->
    <transition name="fade">
      <div v-if="contactToMove" class="mobile-move-modal-overlay" @click.self="cancelMoveContact">
        <div class="mobile-move-modal">
          <h4 class="move-modal-title">Mover "{{ contactToMove.companyName }}" a:</h4>
          <ul class="move-modal-list">
            <li v-for="stage in stagesArray.filter(s => s._id !== (activeMobileStage && activeMobileStage._id))" :key="stage._id">
              <button @click="executeMoveContact(stage._id)" class="move-modal-btn">
                {{ stage.name }}
              </button>
            </li>
          </ul>
          <button @click="cancelMoveContact" class="move-modal-cancel-btn">Cancelar</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { nextTick } from 'vue';
import draggable from 'vuedraggable';
import BaseSpinner from '../components/BaseSpinner.vue';
import DropdownMenu from '../components/DropdownMenu.vue';
import ContactDetailsModal from '../components/ContactDetailsModal.vue';
import ConfirmationModal from '../components/ConfirmationModal.vue';
import vClickOutside from 'click-outside-vue3';
import BaseButton from '../components/BaseButton.vue';

export default {
  name: 'Embudo',
  directives: { 'click-outside': vClickOutside.directive },
  components: { draggable, BaseSpinner, DropdownMenu, ContactDetailsModal, ConfirmationModal, BaseButton },
  data() {
    return {
      selectedContactId: null,
      newStageName: '',
      isAddingStage: false,
      editingStageId: null,
      editingStageName: '',
      showDeleteConfirmation: false,
      stageToDelete: null,
      newStageColor: '#60A5FA',
      availableColors: [
        '#60A5FA', '#A78BFA', '#FBBF24', '#F87171', '#34D399', 
        '#FB923C', '#4ADE80', '#2DD4BF', '#818CF8', '#F472B6'
      ],
      searchTerm: '',
      showFilterPanel: false,
      filters: {
        industry: '',
        role: '',
        hasResearch: null,
      },
      activeMobileStageId: null,
      contactToMove: null,
    };
  },
  computed: {
    board() {
      return this.$store.state.contacts.board;
    },
    status() {
      return this.$store.state.contacts.status;
    },
    allBoardContacts() {
      const boardData = this.$store.state.contacts.board || {};
      return Object.values(boardData).flatMap(stage => stage.contacts);
    },
    availableIndustries() {
      const industries = this.allBoardContacts.map(c => c.companyIndustry).filter(Boolean);
      return [...new Set(industries)].sort();
    },
    availableRoles() {
      const roles = this.allBoardContacts.map(c => c.contactRole).filter(Boolean);
      return [...new Set(roles)].sort();
    },
    stagesArray: {
      get() {
        const boardData = this.$store.state.contacts.board || {};
        const stages = Object.values(boardData).sort((a, b) => a.order - b.order);

        const lowerCaseSearch = this.searchTerm.toLowerCase();
        
        return stages.map(stage => {
          const filteredContacts = stage.contacts.filter(contact => {
            const matchesSearch = !this.searchTerm ||
              (contact.companyName && contact.companyName.toLowerCase().includes(lowerCaseSearch)) ||
              (contact.contactName && contact.contactName.toLowerCase().includes(lowerCaseSearch));

            const matchesIndustry = !this.filters.industry || contact.companyIndustry === this.filters.industry;
            
            const matchesRole = !this.filters.role || contact.contactRole === this.filters.role;

            const matchesResearch = this.filters.hasResearch === null || 
                                     (this.filters.hasResearch ? (contact.research && Object.keys(contact.research).length > 0) : (!contact.research || Object.keys(contact.research).length === 0));

            return matchesSearch && matchesIndustry && matchesRole && matchesResearch;
          });
          
          return {
            ...stage,
            contacts: filteredContacts,
          };
        });
      },
      set(newStages) {
        const newOrderIds = newStages.map(s => s._id);
        this.$store.dispatch('contacts/reorderStages', { stageIds: newOrderIds });
      }
    },
    isLoading() {
      return this.status === 'loading' && this.stagesArray.length === 0;
    },
    deleteConfirmationMessage() {
      return `¿Estás seguro de que querés eliminar la etapa "${this.stageToDelete?.name}"? Esta acción no se puede deshacer.`;
    },
    activeMobileStage() {
      if (!this.activeMobileStageId || !this.stagesArray) return null;
      return this.stagesArray.find(s => s._id === this.activeMobileStageId);
    },
    activeMobileStageContacts() {
      return this.activeMobileStage ? this.activeMobileStage.contacts : [];
    },
  },
  watch: {
    showFilterPanel(isPanelOpen) {
      if (isPanelOpen) {
        this.updateIcons();
      }
    },
    searchTerm() {
      this.updateIcons();
    },
    filters: {
      handler() {
        this.updateIcons();
      },
      deep: true
    },
    '$store.state.assistant.actionToExecute': {
      handler(action) {
        if (!action) return;

        switch (action.name) {
          case 'CHANGE_CONTACT_STATUS': {
            const { contactIdentifier, stageName } = action.payload;
            if (!contactIdentifier || !stageName) {
              this.$store.dispatch('assistant/postAssistantMessage', 'Necesito que me indiques el nombre del contacto y la etapa a la que querés moverlo.');
              break;
            }

            const contact = this.findContact(contactIdentifier);
            const targetStage = this.findStage(stageName);

            if (!contact) {
              this.$store.dispatch('assistant/postAssistantMessage', `Lo siento, no encontré un contacto que coincida con "${contactIdentifier}".`);
              break;
            }
            if (!targetStage) {
              const availableStageNames = this.stagesArray.map(s => `"${s.name}"`).join(', ');
              this.$store.dispatch('assistant/postAssistantMessage', `No encontré la etapa "${stageName}". Las etapas disponibles son: ${availableStageNames}.`);
              break;
            }

            this.$store.dispatch('contacts/updateContactStatus', {
              contactId: contact._id,
              newStatusId: targetStage._id,
            }).then(() => {
              this.$toast.success(`'${contact.companyName}' movido a la etapa '${targetStage.name}'.`);
              this.$store.dispatch('assistant/postAssistantMessage', `¡Listo! Moví a ${contact.companyName} a la etapa ${targetStage.name}.`);
            }).catch(err => {
              this.$toast.error('Hubo un error al intentar mover el contacto.');
              this.$store.dispatch('assistant/postAssistantMessage', 'Lo siento, ocurrió un error y no pude mover el contacto.');
            });

            break;
          }
          
          case 'GET_CONTACT_INFO': {
            const { contactIdentifier } = action.payload;
            if (!contactIdentifier) {
              this.$store.dispatch('assistant/postAssistantMessage', 'Por favor, decime de qué contacto querés ver la información.');
              break;
            }
            
            const contact = this.findContact(contactIdentifier);
            
            if (contact) {
              this.openContactDetails(contact);
              this.$store.dispatch('assistant/postAssistantMessage', `Claro, aquí tenés la información de ${contact.companyName}.`);
            } else {
              this.$store.dispatch('assistant/postAssistantMessage', `No pude encontrar al contacto "${contactIdentifier}".`);
            }
            break;
          }
        }

        this.$store.commit('assistant/setActionToExecute', null);
      },
      deep: true
    },
    board: {
      handler(newBoard) {
        if (newBoard) {
          this.updateAssistantContext();
          this.updateIcons();
          if (!this.activeMobileStageId && this.stagesArray.length > 0) {
            this.activeMobileStageId = this.stagesArray[0]._id;
          }
        }
      },
      deep: true,
      immediate: true,
    }
  },
  methods: {
    updateAssistantContext() {
      const stages = this.stagesArray.map(stage => ({
        id: stage._id,
        name: stage.name,
        contactCount: stage.contacts.length,
      }));

      const contacts = this.stagesArray.flatMap(stage => 
        stage.contacts.map(contact => ({
          id: contact._id,
          companyName: contact.companyName,
          contactName: contact.contactName,
          stage: stage.name,
        }))
      );

      this.$store.commit('assistant/setCurrentContext', {
        currentView: 'embudo',
        stages,
        contacts,
      });
    },
    openContactDetails(contact) {
      this.selectedContactId = contact._id;
    },
    findContact(identifier) {
      if (!identifier) return null;
      const searchTerm = identifier.toLowerCase();
      for (const stage of this.stagesArray) {
        for (const contact of stage.contacts) {
          if (
            contact.companyName.toLowerCase().includes(searchTerm) ||
            (contact.contactName && contact.contactName.toLowerCase().includes(searchTerm))
          ) {
            return contact;
          }
        }
      }
      return null;
    },
    findStage(name) {
      if (!name) return null;
      const searchTerm = name.toLowerCase();
      return this.stagesArray.find(s => s.name.toLowerCase() === searchTerm);
    },
    async startAddingStage() {
      this.isAddingStage = true;
      await nextTick();
      this.$refs.addStageInput?.focus();
    },
    saveNewStage() {
      if (this.newStageName.trim()) {
        this.$store.dispatch('contacts/createStage', { 
          name: this.newStageName.trim(),
          color: this.newStageColor
        });
        this.newStageName = '';
        this.newStageColor = this.availableColors[0];
        this.isAddingStage = false;
      } else {
        this.$toast.info('Por favor, ingresa un nombre para la etapa.');
      }
    },
    async startEditStageName(stage) {
      this.editingStageId = stage._id;
      this.editingStageName = stage.name;
      await nextTick();
      if (this.$refs.editStageInput) {
        this.$refs.editStageInput.focus();
      }
    },
    saveStageName(stage) {
      if (this.editingStageName.trim() && this.editingStageName.trim() !== stage.name) {
        this.$store.dispatch('contacts/updateStage', {
          stageId: stage._id,
          updateData: { name: this.editingStageName.trim() },
        });
      }
      this.editingStageId = null;
    },
    cancelEditStageName() {
      this.editingStageId = null;
    },
    confirmDeleteStage(stage) {
            if (stage.contacts && stage.contacts.length > 0) {
        this.$toast.error('No se puede eliminar una etapa que contiene contactos.');
                return;
            }
      this.stageToDelete = stage;
      this.showDeleteConfirmation = true;
    },
    executeDeleteStage() {
      if (this.stageToDelete) {
        this.$store.dispatch('contacts/deleteStage', this.stageToDelete._id);
      }
      this.stageToDelete = null;
    },
    handleCardMove(event, toStageId) {
      if (event.added) {
        const { element } = event.added;
        this.$store.dispatch('contacts/updateContactStatus', {
          contactId: element._id,
          newStatusId: toStageId,
        });
      }
      this.updateIcons();
    },
    handleStageReorder() {
      // La lógica se maneja en el `set` del computed `stagesArray`
    },
    updateIcons() {
      nextTick(() => window.lucide?.createIcons());
    },
    toggleFilterPanel() {
      this.showFilterPanel = !this.showFilterPanel;
    },
    closeFilterPanel() {
      this.showFilterPanel = false;
    },
    applyFilters() {
      // La propiedad computada `stagesArray` se actualizará automáticamente
      // por lo que solo necesitamos cerrar el panel.
      this.closeFilterPanel();
    },
    clearFilters() {
      this.filters.industry = '';
      this.filters.role = '';
      this.filters.hasResearch = null;
      this.applyFilters();
    },
    startMoveContact(contact) {
      this.contactToMove = contact;
    },
    cancelMoveContact() {
      this.contactToMove = null;
    },
    executeMoveContact(targetStageId) {
      if (this.contactToMove) {
        this.$store.dispatch('contacts/updateContactStatus', {
          contactId: this.contactToMove._id,
          newStatusId: targetStageId,
        });
      }
      this.cancelMoveContact();
    },
  },
  mounted() {
    this.$store.dispatch('contacts/fetchBoard').then(this.updateIcons);
    this.updateAssistantContext();
  },
  activated() {
    this.updateAssistantContext();
  }
};
</script>

<style scoped>
/* Estilos generales y del header */
.board-wrapper { display: flex; flex-direction: column; height: 100%; background-color: #f9fafb; }
.board-header { 
  padding: 1.5rem 2rem; 
  background-color: white; 
  border-bottom: 1px solid #e5e7eb; 
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.board-header h1 { font-size: 1.75rem; font-weight: 700; margin: 0; }
.board-header p { margin-top: 0.25rem; color: #6b7280; }
.header-actions { display: flex; align-items: center; gap: 1rem; }

@media (max-width: 767px) {
  .board-header {
    padding: 1rem;
  }
  .header-content {
    display: none;
  }
}

.search-wrapper {
  position: relative;
}
.search-icon {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  width: 18px;
  height: 18px;
}
.filter-input {
  background-color: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 0.6rem 0.75rem 0.6rem 2.5rem;
  font-size: 0.9rem;
  width: 220px;
  transition: all 0.2s;
}
.filter-input:focus {
  outline: none;
  border-color: #a5b4fc;
  background-color: white;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
}

.board-content-wrapper {
  flex-grow: 1;
  overflow-x: auto;
  padding: 1.5rem 0;
  display: flex;
}
.board-content {
  display: flex;
  width: max-content; 
  gap: 1.5rem;
  align-items: stretch;
  padding: 0 1.5rem 1rem 1.5rem; 
}
.board-draggable {
  display: flex;
  gap: 1.5rem;
}

/* Columnas */
.board-column { flex: 0 0 300px; display: flex; flex-direction: column; }
.column-header { padding: 0.75rem; display: flex; align-items: center; justify-content: space-between; border-top: 3px solid; border-radius: 8px 8px 0 0; background-color: white; }
.column-title-group { display: flex; align-items: center; gap: 0.75rem; cursor: grab; flex-grow: 1; }
.column-name { font-weight: 600; font-size: 1rem; }
.column-count { font-size: 0.875rem; color: #9ca3af; background-color: #f3f4f6; padding: 2px 8px; border-radius: 10px; }

.stage-edit-wrapper {
  flex-grow: 1;
}

.stage-name-edit-input {
  width: 100%;
  padding: 0.25rem 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  border: 1px solid #a5b4fc;
  border-radius: 4px;
  outline: none;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
}

/* Tarjetas (DISEÑO MEJORADO) */
.card-list { flex-grow: 1; overflow-y: auto; padding: 0.75rem; background-color: #f3f4f6; min-height: 100px; border-radius: 0 0 8px 8px; }
.contact-card {
  background-color: white;
  border-radius: 6px;
  padding: 1rem;
  margin-bottom: 0.75rem;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  border-left: 4px solid transparent;
  cursor: pointer;
  transition: border-left-color 0.2s;
}
.contact-card:hover {
  border-left-color: var(--stage-color, #3b82f6);
}
.contact-company {
  font-weight: 600;
  font-size: 1rem;
  color: #1f2937;
}
.contact-person {
  font-size: 0.9rem;
  color: #6b7280;
  margin: 0.25rem 0 0.75rem 0;
}
.contact-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #4b5563;
  padding-top: 0.75rem;
  border-top: 1px solid #f3f4f6;
}
.detail-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.detail-icon {
  width: 14px;
  height: 14px;
  color: #9ca3af;
}

/* Añadir etapa */
.add-stage-column { flex-shrink: 0; }
.add-stage-btn { width: 300px; padding: 0.75rem; border-radius: 8px; background-color: white; border: 1px dashed #d1d5db; color: #6b7280; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-weight: 500; justify-content: center; }
.add-stage-btn:hover { background-color: #f9fafb; border-color: #9ca3af; }

.add-stage-form {
  background-color: white;
  border-radius: 8px;
  padding: 1rem;
  width: 300px;
  border: 1px solid #e5e7eb;
}
.add-stage-input {
  width: 100%;
  padding: 0.75rem;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  outline: none;
  margin-bottom: 0.75rem;
  box-sizing: border-box; /* Asegura que el padding no afecte el ancho total */
}
.add-stage-input:focus {
  border-color: #3b82f6;
}
.color-palette {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.color-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform 0.1s, border-color 0.1s;
}
.color-dot.is-selected {
  border-color: white;
  box-shadow: 0 0 0 2px var(--color-dot-selected, #3b82f6);
}
.color-dot:hover {
  transform: scale(1.1);
}
.add-stage-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
.cancel-btn, .save-btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
}
.cancel-btn {
  background-color: transparent;
  color: #6b7280;
}
.cancel-btn:hover {
  background-color: #e5e7eb;
}
.save-btn {
  background-color: #2563eb;
  color: white;
}
.save-btn:hover {
  background-color: #1d4ed8;
}

/* Dropdown */
.action-btn { background: none; border: none; color: #9ca3af; cursor: pointer; padding: 0.25rem; border-radius: 4px; }
.action-btn:hover { background-color: #e5e7eb; color: #4b5563; }
.dropdown-options button { display: block; width: 100%; text-align: left; padding: 0.5rem 0.75rem; border: none; background: none; cursor: pointer; border-radius: 4px; }
.dropdown-options button:hover { background-color: #f3f4f6; }
.dropdown-options button.delete { color: #ef4444; }
.dropdown-options button.delete:hover { background-color: #fee2e2; }

/* Estado de carga */
.loading-state { display: flex; align-items: center; justify-content: center; flex-grow: 1; }

.filter-wrapper {
  position: relative;
}
.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #fff;
  border: 1px solid #d1d5db;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
}
.filter-btn:hover {
  background-color: #f9fafb;
}

.filter-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  width: 320px;
  z-index: 10;
  padding: 1.5rem;
}

.filter-group {
  margin-bottom: 1.25rem;
}
.filter-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}
.filter-group select {
  width: 100%;
  padding: 0.6rem;
  border-radius: 6px;
  border: 1px solid #d1d5db;
}
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.radio-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 400;
}

.filter-actions {
  display: flex;
  justify-content: flex-end; /* Alinea a la derecha */
  gap: 0.75rem; /* Espacio entre botones */
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
  margin-top: 0.5rem;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

/* Layout containers */
.board-layout-container {
  flex-grow: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.is-mobile { display: none; }

/* Media query for mobile */
@media (max-width: 767px) {
  .is-desktop { display: none; }
  .is-mobile { display: block; }

  .board-wrapper {
    overflow: hidden;
  }
  
  .board-layout-container {
    overflow-y: hidden;
  }

  .mobile-board-view {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  /* Stage Selector */
  .mobile-stage-selector {
    padding: 0.5rem 0;
    border-bottom: 1px solid #e5e7eb;
    background-color: white;
    flex-shrink: 0;
    overflow-x: auto;
  }

  .stage-tabs-container {
    display: flex;
    gap: 0.5rem;
    padding: 0 1rem;
  }

  .stage-tab {
    flex-shrink: 0;
    padding: 0.5rem 1rem;
    border: none;
    background-color: transparent;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .stage-tab.is-active {
    background-color: var(--color-background-soft);
    color: var(--color-primary, #4338ca);
  }
  .stage-tab-name {
    font-weight: 600;
  }
  .stage-tab-count {
    background-color: #e5e7eb;
    color: #4b5563;
    font-size: 0.8rem;
    padding: 2px 6px;
    border-radius: 10px;
  }
  .stage-tab.is-active .stage-tab-count {
    background-color: var(--color-primary, #4338ca);
    color: white;
  }
  
  /* Mobile Contact List */
  .mobile-card-list {
    flex-grow: 1;
    overflow-y: auto;
    padding: 1rem;
  }

  /* Override contact card for mobile */
  .contact-card {
    display: flex;
    align-items: center;
  }
  .contact-card-content {
    flex-grow: 1;
  }
  .contact-card-actions {
    flex-shrink: 0;
  }

  .no-contacts-in-stage {
    text-align: center;
    color: #6b7280;
    padding: 4rem 0;
  }
  .no-contacts-in-stage i {
    width: 48px;
    height: 48px;
    margin-bottom: 1rem;
  }
  
  /* Move Modal */
  .mobile-move-modal-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(0,0,0,0.6);
    display: flex;
    justify-content: center;
    align-items: flex-end;
    z-index: 1050;
    padding: 1rem;
  }
  .mobile-move-modal {
    background-color: white;
    border-radius: 12px;
    width: 100%;
    max-width: 500px;
    padding: 1rem;
    animation: slide-up 0.3s ease-out;
  }
  .move-modal-title {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 1rem 0;
    text-align: center;
  }
  .move-modal-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .move-modal-list li button {
    width: 100%;
    padding: 0.75rem;
    background-color: #f3f4f6;
    border: none;
    border-radius: 8px;
    margin-bottom: 0.5rem;
    cursor: pointer;
    font-weight: 500;
  }
  .move-modal-cancel-btn {
    width: 100%;
    padding: 0.75rem;
    background-color: transparent;
    border: none;
    margin-top: 1rem;
    cursor: pointer;
    font-weight: 600;
    color: #ef4444;
  }

  @keyframes slide-up {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }
}
</style> 