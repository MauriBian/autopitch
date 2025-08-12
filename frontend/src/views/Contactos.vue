<template>
  <div class="contactos-container">
    <header class="contactos-header">
      <div class="header-main">
        <h1>Gestión de Contactos</h1>
        <p>Añadí y administrá la información de tus potenciales clientes.</p>
      </div>

      <div class="search-wrapper">
        <i data-lucide="search" class="search-icon"></i>
        <BaseInput 
          id="search" 
          v-model="searchTerm" 
          placeholder="Buscar por empresa, contacto o email..." 
          class="search-input"
          variant="solid"
        />
      </div>

      <BaseButton @click="showAddModal = true" class="add-contact-btn">
        <i data-lucide="plus-circle" class="button-icon"></i>
        Nuevo Contacto
      </BaseButton>
    </header>

    <div v-if="showAddModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <header class="modal-header">
          <h2>Nuevo Contacto</h2>
          <button @click="closeModal" class="close-button">&times;</button>
        </header>
        <div class="modal-body">
          <form @submit.prevent="handleSaveContacto" class="contacto-form">
            <div class="form-section">
              <h3>Información de la Empresa</h3>
              <BaseInput id="companyName" label="Nombre de la Empresa" v-model="newContacto.company.name" placeholder="Ej: Acme Corp" required />
              <BaseInput id="companyWebsite" label="Sitio Web" type="url" v-model="newContacto.company.website" placeholder="https://acme.com" required />
              <BaseInput id="companyIndustry" label="Industria" v-model="newContacto.company.industry" placeholder="Ej: SaaS, E-commerce, etc." required />
            </div>
            <div class="form-section">
              <h3>Contacto Principal</h3>
              <BaseInput id="contactName" label="Nombre del Contacto" v-model="newContacto.contact.name" placeholder="Ej: Juan Pérez" />
              <BaseInput id="contactEmail" label="Email" type="email" v-model="newContacto.contact.email" placeholder="juan.perez@acme.com" />
              <BaseInput id="contactRole" label="Cargo / Rol" v-model="newContacto.contact.role" placeholder="Ej: Gerente de Compras" />
            </div>
             <div class="form-section">
                <h3>Detalles Adicionales</h3>
                <BaseTextarea id="notes" label="Notas / Puntos de Dolor" v-model="newContacto.notes" placeholder="¿Qué problemas o necesidades tiene el contacto que tu producto/servicio puede solucionar?" rows="4" />
            </div>
            <div class="modal-actions">
              <BaseButton type="button" @click="closeModal" variant="secondary">Cancelar</BaseButton>
              <BaseButton type="submit" :disabled="isSavingContact">
                {{ isSavingContact ? 'Guardando...' : 'Guardar Contacto' }}
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
      <div class="modal-content">
        <header class="modal-header">
          <h2>Editar Contacto</h2>
          <button @click="closeEditModal" class="close-button">&times;</button>
        </header>
        <div class="modal-body">
          <form @submit.prevent="handleUpdateContacto" class="contacto-form">
            <div class="form-section">
              <h3>Información de la Empresa</h3>
              <BaseInput id="editCompanyName" label="Nombre de la Empresa" v-model="editingContact.companyName" required />
              <BaseInput id="editCompanyWebsite" label="Sitio Web" type="url" v-model="editingContact.companyWebsite" required />
              <BaseInput id="editCompanyIndustry" label="Industria" v-model="editingContact.companyIndustry" required />
            </div>
            <div class="form-section">
              <h3>Contacto Principal</h3>
              <BaseInput id="editContactName" label="Nombre del Contacto" v-model="editingContact.contactName" />
              <BaseInput id="editContactEmail" label="Email" type="email" v-model="editingContact.contactEmail" />
              <BaseInput id="editContactRole" label="Cargo / Rol" v-model="editingContact.contactRole" />
            </div>
             <div class="form-section">
                <h3>Detalles Adicionales</h3>
                <BaseTextarea id="editNotes" label="Notas / Puntos de Dolor" v-model="editingContact.notes" rows="4" />
            </div>
            <div class="modal-actions">
              <BaseButton type="button" @click="closeEditModal" variant="secondary">Cancelar</BaseButton>
              <BaseButton type="submit" :disabled="isSavingContact">
                {{ isSavingContact ? 'Actualizando...' : 'Actualizar Contacto' }}
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteConfirmModal" class="modal-overlay" @click.self="closeDeleteModal">
      <div class="modal-content confirmation-modal">
        <header class="modal-header">
          <h2>Confirmar Eliminación</h2>
          <button @click="closeDeleteModal" class="close-button">&times;</button>
        </header>
        <div class="modal-body">
          <p v-if="contactToDelete">
            ¿Estás seguro de que querés eliminar a <strong>{{ contactToDelete.companyName }}</strong>?
            <br>
            Esta acción no se puede deshacer.
          </p>
          <div class="modal-actions">
            <BaseButton type="button" @click="closeDeleteModal" variant="secondary">Cancelar</BaseButton>
            <BaseButton @click="confirmDelete" variant="danger">
              Sí, Eliminar
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <BaseSpinner v-if="isLoading" />
    <div v-else-if="contactos.length > 0">
      <div class="table-container is-desktop">
        <table class="contactos-table">
          <thead>
            <tr>
              <th>Empresa</th>
              <th>Contacto</th>
              <th>Email</th>
              <th>Agregado el</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="contacto in contactos" :key="contacto._id">
              <td @click="selectContact(contacto)">{{ contacto.companyName }}</td>
              <td @click="selectContact(contacto)">{{ contacto.contactName || '-' }}</td>
              <td @click="selectContact(contacto)">{{ contacto.contactEmail || '-' }}</td>
              <td @click="selectContact(contacto)">{{ formatDate(contacto.createdAt) }}</td>
              <td class="actions-cell">
                <button
                  @click.stop="openEditModal(contacto)"
                  class="icon-btn research-ready"
                  title="Editar Contacto"
                >
                  <i data-lucide="file-pen"></i>
                </button>

                <button
                  @click.stop="handleResearch(contacto._id)"
                  :disabled="researchingContactIds.includes(contacto._id) || contacto.research"
                  class="icon-btn"
                  :class="{ 
                    'research-ready': !contacto.research && !researchingContactIds.includes(contacto._id),
                    'research-loading': researchingContactIds.includes(contacto._id),
                    'research-completed': contacto.research
                  }"
                  :title="getButtonText(contacto)"
                >
                  <BaseSpinner v-if="researchingContactIds.includes(contacto._id)" size="small" :overlay="false" />
                  <template v-else>
                    <IconCheck v-if="contacto.research" />
                    <IconSearch v-else />
                  </template>
                </button>
                <button
                  @click.stop="handleDelete(contacto)"
                  class="icon-btn delete-btn"
                  title="Eliminar Contacto"
                >
                  <i data-lucide="trash-2"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Lista de Cards para Mobile -->
      <div class="contact-cards-container is-mobile">
        <div v-for="contacto in contactos" :key="contacto._id" class="contact-card">
          <div class="card-main-info" @click="selectContact(contacto)">
            <div class="card-header">
              <p class="card-company-name">{{ contacto.companyName }}</p>
            </div>
            <div class="card-body">
                <p><strong>Contacto:</strong> {{ contacto.contactName || '-' }}</p>
                <p><strong>Email:</strong> {{ contacto.contactEmail || '-' }}</p>
            </div>
          </div>
          <div class="card-footer">
            <span class="card-date">Agregado el {{ formatDate(contacto.createdAt) }}</span>
            <div class="card-actions">
              <button
                @click.stop="openEditModal(contacto)"
                class="icon-btn research-ready"
                title="Editar Contacto"
              >
                <i data-lucide="file-pen"></i>
              </button>
               <button
                @click.stop="handleDelete(contacto)"
                class="icon-btn delete-btn"
                title="Eliminar Contacto"
              >
                <i data-lucide="trash-2"></i>
              </button>
              <button
                @click="handleResearch(contacto._id)"
                :disabled="researchingContactIds.includes(contacto._id) || contacto.research"
                class="icon-btn"
                :class="{ 
                  'research-ready': !contacto.research && !researchingContactIds.includes(contacto._id),
                  'research-loading': researchingContactIds.includes(contacto._id),
                  'research-completed': contacto.research
                }"
                :title="getButtonText(contacto)"
              >
                <BaseSpinner v-if="researchingContactIds.includes(contacto._id)" size="small" :overlay="false" />
                <template v-else>
                  <IconCheck v-if="contacto.research" />
                  <IconSearch v-else />
                </template>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Controles de Paginación -->
      <div v-if="totalPages > 1" class="pagination-controls">
        <BaseButton @click="changePage(currentPage - 1)" :disabled="currentPage === 1" variant="secondary">
          Anterior
        </BaseButton>
        <span>Página {{ currentPage }} de {{ totalPages }}</span>
        <BaseButton @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" variant="secondary">
          Siguiente
        </BaseButton>
      </div>
    </div>
    <div v-else class="contactos-list-placeholder">
        <i data-lucide="users"></i>
      <h2>Todavía no tenés contactos</h2>
      <p>Hacé clic en "Nuevo Contacto" para empezar a cargar tu lista.</p>
    </div>

    <!-- Sidebar de Detalles -->
    <div class="details-sidebar-overlay" :class="{ 'is-open': selectedContact }" @click.self="closeDetailsSidebar">
      <aside class="details-sidebar" :class="{ 'is-open': selectedContact }">
        <header class="sidebar-header">
          <h2>Detalles del Contacto</h2>
          <button @click="closeDetailsSidebar" class="close-btn">&times;</button>
        </header>
        <div v-if="selectedContact" class="sidebar-content">
            <div class="detail-group">
              <h3><i data-lucide="building-2"></i> Empresa</h3>
              <p><strong>Nombre:</strong> {{ selectedContact.companyName }}</p>
              <p><strong>Sitio Web:</strong> <a :href="selectedContact.companyWebsite" target="_blank">{{ selectedContact.companyWebsite }}</a></p>
              <p><strong>Industria:</strong> {{ selectedContact.companyIndustry }}</p>
            </div>
            <div class="detail-group">
              <h3><i data-lucide="user"></i> Contacto Principal</h3>
              <p><strong>Nombre:</strong> {{ selectedContact.contactName || 'No especificado' }}</p>
              <p><strong>Email:</strong> {{ selectedContact.contactEmail || 'No especificado' }}</p>
              <p><strong>Cargo:</strong> {{ selectedContact.contactRole || 'No especificado' }}</p>
            </div>
            <div v-if="selectedContact.research" class="detail-group research-group">
              <div class="research-header">
                <h3><i data-lucide="brain-circuit"></i> Investigación IA</h3>
                <p class="research-subtitle">Análisis generado por IA basado en fuentes públicas.</p>
              </div>
              <div class="accordion">
                <div v-for="(value, key) in selectedContact.research" :key="key" class="accordion-item">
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
             <div class="detail-group">
                <h3><i data-lucide="file-text"></i> Notas</h3>
                <p class="notes-text">{{ selectedContact.notes || 'No hay notas.' }}</p>
            </div>
             <div v-if="selectedContact.sentEmails && selectedContact.sentEmails.length" class="detail-group email-history-group">
                <h3><i data-lucide="mail"></i> Historial de Envíos</h3>
                <ul class="email-history-list">
                  <li v-for="email in selectedContact.sentEmails" :key="email._id" class="email-history-item">
                    <div class="email-status-icon" :title="getTooltipText(email)">
                      <IconMailOpen v-if="email.isOpened" class="icon-opened" />
                      <IconEnvelope v-else class="icon-sent" />
                    </div>
                    <div class="email-details">
                      <p class="email-subject">{{ email.subject }}</p>
                      <p class="email-date">{{ formatDate(email.sentAt) }}</p>
                    </div>
                  </li>
                </ul>
            </div>
            <div v-else class="detail-group">
              <h3><i data-lucide="mail"></i> Historial de Envíos</h3>
              <p class="notes-text">No se han enviado correos a este contacto.</p>
            </div>
        </div>
        <div v-else class="sidebar-content-loader">
          <BaseSpinner />
          <p>Cargando detalles...</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';
import { useToast } from 'vue-toastification';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { nextTick } from 'vue';
import { createIcons, icons } from 'lucide';

import BaseInput from '../components/BaseInput.vue';
import BaseTextarea from '../components/BaseTextarea.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseSpinner from '../components/BaseSpinner.vue';
import IconCheck from '../components/IconCheck.vue';
import IconSearch from '../components/IconSearch.vue';
import IconEnvelope from '../components/IconEnvelope.vue';
import IconMailOpen from '../components/IconMailOpen.vue';


export default {
  name: 'Contactos',
  components: {
    BaseInput,
    BaseTextarea,
    BaseButton,
    BaseSpinner,
    IconSearch,
    IconCheck,
    IconEnvelope,
    IconMailOpen,
  },
  data() {
    return {
      showAddModal: false,
      showEditModal: false,
      newContacto: this.getInitialContacto(),
      editingContact: null,
      activeAccordionKey: null,
      searchTerm: '',
      showDeleteConfirmModal: false,
      contactToDelete: null,
    };
  },
  computed: {
    ...mapGetters({
      contactos: 'contacts/allContacts',
      status: 'contacts/status',
      pagination: 'contacts/pagination',
      selectedContact: 'contacts/selectedContact',
      researchingContactIds: 'contacts/researchingContactIds',
    }),
    isLoading() {
      return this.status === 'loading' && !this.contactos.length;
    },
    isSavingContact() {
        return this.status === 'loading';
    },
    currentPage() {
      return this.pagination.currentPage;
    },
    totalPages() {
      return this.pagination.totalPages;
    }
  },
  methods: {
    ...mapActions({
      fetchContacts: 'contacts/fetchContacts',
      addContact: 'contacts/addContact',
      researchContact: 'contacts/researchContact',
      updateContactAction: 'contacts/updateContact',
      fetchContactDetails: 'contacts/fetchContactDetails',
      deleteContactAction: 'contacts/deleteContact',
    }),
    getInitialContacto() {
      return {
        company: { name: '', website: '', industry: '' },
        contact: { name: '', email: '', role: '' },
        notes: '',
      };
    },
    async selectContact(contact) {
      this.activeAccordionKey = null; // Resetea el acordeón
      await this.fetchContactDetails(contact._id);
    },
    closeDetailsSidebar() {
      this.$store.commit('contacts/clear_selected_contact');
    },
    openEditModal(contact) {
      this.editingContact = {
        _id: contact._id,
        companyName: contact.companyName,
        companyWebsite: contact.companyWebsite,
        companyIndustry: contact.companyIndustry,
        contactName: contact.contactName,
        contactEmail: contact.contactEmail,
        contactRole: contact.contactRole,
        notes: contact.notes,
      };
      this.showEditModal = true;
    },
    closeEditModal() {
      this.showEditModal = false;
      this.editingContact = null;
    },
    async handleUpdateContacto() {
      const toast = useToast();
      try {
        await this.updateContactAction(this.editingContact);
        toast.success('Contacto actualizado con éxito');
        this.closeEditModal();
      } catch (error) {
        toast.error('Error al actualizar el contacto.');
        console.error(error);
      }
    },
    closeModal() {
      this.showAddModal = false;
      this.newContacto = this.getInitialContacto();
    },
    async handleSaveContacto() {
      const toast = useToast();
      try {
        await this.addContact(this.newContacto);
        toast.success('Contacto agregado con éxito');
        this.closeModal();
      } catch (error) {
        toast.error('Error al guardar el contacto.');
        console.error(error);
      }
    },
    handleDelete(contact) {
      this.contactToDelete = contact;
      this.showDeleteConfirmModal = true;
    },
    closeDeleteModal() {
      this.showDeleteConfirmModal = false;
      this.contactToDelete = null;
    },
    async confirmDelete() {
      if (!this.contactToDelete) return;
      
      const toast = useToast();
      try {
        await this.deleteContactAction(this.contactToDelete._id);
        toast.success('Contacto eliminado con éxito.');
      } catch (error) {
        toast.error('Error al eliminar el contacto.');
        console.error(error);
      } finally {
        this.closeDeleteModal();
      }
    },
    async handleResearch(contactId) {
      const toast = useToast();
      try {
        await this.researchContact(contactId);
        toast.success('Investigación completada con éxito.');
      } catch (error) {
        toast.error('Falló la investigación IA.');
        console.error(error);
      }
    },
    changePage(page) {
      if (page > 0 && page <= this.totalPages) {
        this.fetchContacts({ page, searchTerm: this.searchTerm });
      }
    },
    formatDate(dateString) {
      if (!dateString) return '-';
      return format(new Date(dateString), 'dd MMM yyyy', { locale: es });
    },
    getButtonText(contacto) {
      if (this.researchingContactIds.includes(contacto._id)) {
        return 'Investigando...';
      } else if (contacto.research) {
        return 'Investigación Completa';
      } else {
        return 'Iniciar Investigación IA';
      }
    },
    toggleAccordion(key) {
      this.activeAccordionKey = this.activeAccordionKey === key ? null : key;
    },
    formatKey(key) {
      const result = key.replace(/([A-Z])/g, " $1");
      return result.charAt(0).toUpperCase() + result.slice(1);
    },
    getTooltipText(email) {
      if (email.isOpened) {
        let text = `Abierto ${email.openCount} ${email.openCount > 1 ? 'veces' : 'vez'}`;
        if (email.openedAt) {
          text += ` - Primera vez: ${this.formatDate(email.openedAt)}`;
        }
        return text;
      }
      return 'Enviado, no abierto';
    }
  },
  watch: {
    '$store.state.assistant.actionToExecute': {
      async handler(action) {
        if (!action || !action.name) return;

        if (action.name === 'CREATE_CONTACTS') {
          const toast = useToast();
          let contactsToCreate = action.payload.contacts || [];
          
          contactsToCreate = contactsToCreate.filter(c => c.companyName  && c.companyWebsite);

          if (contactsToCreate.length === 0) {
            toast.info('El asistente no pudo identificar contactos válidos para crear.');
            this.$store.commit('assistant/setActionToExecute', null);
            return;
          }

          let successfulCreations = 0;
          let failedCreations = 0;

          for (const contact of contactsToCreate) {
            // Adaptar la estructura del payload de la IA al formato que espera la acción del store
            const formattedContact = {
              company: {
                name: contact.companyName || '',
                website: contact.companyWebsite || '',
                industry: contact.companyIndustry || ''
              },
              contact: {
                name: contact.contactName || '',
                email: contact.contactEmail || '',
                role: contact.contactRole || ''
              },
              notes: contact.notes || ''
            };
            
            try {
              await this.addContact(formattedContact);
              successfulCreations++;
            } catch (error) {
              console.error('Error al crear contacto desde el asistente:', error);
              failedCreations++;
            }
          }

          if (successfulCreations > 0) {
            toast.success(`${successfulCreations} ${successfulCreations > 1 ? 'contactos creados' : 'contacto creado'} con éxito.`);
          }
          if (failedCreations > 0) {
            toast.error(`No se pudieron crear ${failedCreations} ${failedCreations > 1 ? 'contactos' : 'contacto'}.`);
          }
        }
        
        this.$store.commit('assistant/setActionToExecute', null);
      },
      deep: true
    },
    searchTerm(newValue) {
      this.fetchContacts({ page: 1, searchTerm: newValue });
    },
    selectedContact(newContact) {
      if (newContact) {
        nextTick(() => {
          createIcons({ icons });
        });
      }
    },
  },
  created() {
    this.fetchContacts({ page: this.currentPage });
  },
   mounted() {
    nextTick(() => {
      createIcons({ icons });
    });
  },
  updated() {
    nextTick(() => {
      createIcons({ icons });
    });
  }
};
</script>

<style scoped>
.contactos-container {
  padding: 2rem 3rem;
}
.contactos-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.header-main {
  flex-grow: 1;
}

.contactos-header h1 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
}
.contactos-header p {
  font-size: 1rem;
  color: var(--color-text-light);
  margin-top: 0.25rem;
}
.button-icon {
  margin-right: 0.5rem;
}

.search-wrapper {
  position: relative;
  min-width: 300px;
  max-width: 400px;
  flex-grow: 2;
}
.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-light);
  width: 20px;
  height: 20px;
}
.search-input {
  padding-left: 3rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal-content {
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  width: 90%;
  max-width: 680px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}
.confirmation-modal {
  max-width: 500px;
}
.confirmation-modal .modal-body p {
  font-size: 1.1rem;
  line-height: 1.6;
  text-align: center;
  margin-bottom: 2rem;
}
.confirmation-modal .modal-header h2 {
  flex-grow: 1;
  text-align: center;
  padding-left: 2rem; /* Compensar el espacio del botón de cierre */
}
.confirmation-modal .modal-actions {
  justify-content: center;
}
.delete-confirm-btn {
  background-color: #ef4444; /* red-500 */
  color: white;
}
.delete-confirm-btn:hover {
  background-color: #dc2626; /* red-600 */
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid var(--color-border);
}
.modal-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}
.close-button {
  background: none;
  border: none;
  font-size: 2rem;
  font-weight: 300;
  line-height: 1;
  color: var(--color-text-light);
  cursor: pointer;
}
.modal-body {
  padding: 2rem;
  overflow-y: auto;
}
.contacto-form .form-section {
    margin-bottom: 2rem;
    border-bottom: 1px solid var(--color-border);
    padding-bottom: 1.5rem;
}
.contacto-form .form-section:last-of-type {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
}
.contacto-form h3 {
    font-size: 1.25rem;
    font-weight: 600;
    margin-bottom: 1.5rem;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-border);
}

.icon-btn {
  background-color: transparent;
  border: none;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}
.icon-btn:hover:not(:disabled) {
  background-color: var(--color-background-mute);
}
.icon-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
.icon-btn svg {
  width: 20px;
  height: 20px;
}
.delete-btn {
  background-color: #fee2e2; /* red-100 */
  color: #ef4444; /* red-500 */
}
.delete-btn:hover:not(:disabled) {
  background-color: #fecaca; /* red-200 */
}

.research-ready {
  background-color: #fef9c3; /* Amarillo claro */
  color: #ca8a04; /* Amarillo oscuro */
}
.research-ready:hover:not(:disabled) {
  background-color: #fde68a;
}
.research-loading {
  background-color: #e0e7ff; /* Azul claro */
  color: #4f46e5; /* Azul oscuro */
  cursor: progress;
}
.research-completed {
  background-color: #dcfce7; /* Verde claro */
  color: #16a34a; /* Verde oscuro */
}
.research-completed:hover:not(:disabled) {
  background-color: #bbf7d0;
}

.contactos-list-placeholder {
    text-align: center;
    padding: 4rem 2rem;
    border: 2px dashed var(--color-border);
    border-radius: 12px;
    margin-top: 2rem;
    color: var(--color-text-light);
}
.contactos-list-placeholder svg {
    width: 64px;
    height: 64px;
    margin-bottom: 1rem;
    color: var(--color-border-hover);
}
.contactos-list-placeholder h2 {
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--color-heading);
}
.table-container {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.contactos-table {
  width: 100%;
  border-collapse: collapse;
}

.contactos-table th, .contactos-table td {
  padding: 1rem 1.5rem;
  text-align: left;
  border-bottom: 1px solid var(--color-border);
}

.contactos-table th {
  background-color: var(--color-background-soft);
  font-weight: 600;
  font-size: 0.875rem;
  text-transform: uppercase;
  color: var(--color-text-light);
}

.contactos-table tbody tr {
  cursor: pointer;
  transition: background-color 0.2s;
}

.contactos-table tbody tr:hover {
  background-color: var(--color-background-soft);
}

.contactos-table tbody tr:last-child td {
  border-bottom: none;
}

.contactos-table td, .contactos-table th {
  vertical-align: middle;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 8px; /* Rounded square */
  transition: background-color 0.2s, color 0.2s;
}

.icon-btn.research-ready {
  background-color: var(--color-primary);
  color: var(--color-heading);
}

.icon-btn.research-ready:hover:not(:disabled) {
  background-color: #facc15; /* Darker yellow */
}

.icon-btn.research-loading {
  background-color: var(--color-background-soft);
  cursor: wait;
}

.icon-btn.research-completed {
  background-color: #22c55e;
  color: white;
}

.icon-btn:disabled {
  cursor: not-allowed;
}

.icon-btn i {
  width: 18px;
  height: 18px;
}

.icon-btn .spinner {
  width: 18px;
  height: 18px;
  color: var(--color-primary);
}

.research-group {
  background-color: #fefce8; /* Amarillo muy claro */
  border-color: #fde047;
}
.research-group h4 {
  font-weight: 600;
  margin: 1rem 0 0.5rem;
}
.research-group ul {
  padding-left: 1.5rem;
  margin: 0;
}
.contactos-table tbody tr td:first-child,
.contactos-table tbody tr td:nth-child(2),
.contactos-table tbody tr td:nth-child(3),
.contactos-table tbody tr td:nth-child(4) {
  cursor: pointer;
}

.actions-cell {
  text-align: right;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Details Sidebar */
.details-sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1500;
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.3s ease, visibility 0.3s ease;
}
.details-sidebar-overlay.is-open {
  visibility: visible;
  opacity: 1;
}

.details-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 450px;
  max-width: 90%;
  height: 100%;
  background-color: var(--color-background-soft);
  z-index: 1600;
  transform: translateX(100%);
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
}
.details-sidebar.is-open {
  transform: translateX(0);
}

.sidebar-header {
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--color-border);
  background-color: #fff;
}
.sidebar-header h2 {
  font-size: 1.5rem; margin: 0;
}
.sidebar-header .close-btn {
  font-size: 2.5rem;
  font-weight: 200;
  line-height: 1;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
}

.sidebar-content {
  padding: 1.5rem;
  overflow-y: auto;
  height: calc(100% - 60px);
}

.sidebar-content-loader {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #6B7280;
}

.sidebar-content-loader p {
  margin-top: 1rem;
}

.detail-group {
  background: #fff;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  border: 1px solid var(--color-border);
}
.detail-group h3 {
  font-size: 1.25rem;
  margin: 0 0 1rem 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.detail-group p {
  margin: 0 0 0.5rem;
}
.detail-group a {
  color: var(--color-primary);
}
.notes-text {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 0.9rem;
  color: #4B5563;
  line-height: 1.6;
}

.email-history-group h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.email-history-list {
  list-style: none;
  padding: 0;
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.email-history-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  background-color: #F9FAFB;
  border: 1px solid #F3F4F6;
}

.email-status-icon {
  flex-shrink: 0;
}

.email-status-icon .icon-sent {
  color: #9CA3AF; /* Gris */
  width: 20px;
  height: 20px;
}

.email-status-icon .icon-opened {
  color: #2563EB; /* Azul */
  width: 20px;
  height: 20px;
}

.email-details {
  line-height: 1.3;
}

.email-subject {
  font-weight: 500;
  color: #1F2937;
  font-size: 0.9rem;
  margin: 0 0 0.2rem 0;
}

.email-date {
  font-size: 0.8rem;
  color: #6B7280;
  margin: 0;
}

.research-item {
  margin-bottom: 1.25rem;
}
.research-item:last-child {
  margin-bottom: 0;
}
.research-item h4 {
  font-weight: 600;
  margin: 0 0 0.25rem 0;
  font-size: 0.875rem;
  color: var(--color-text-light);
  text-transform: uppercase;
}
.research-item p {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.5;
}

.research-header {
  margin-bottom: 1.5rem;
}
.research-header h3 {
  margin-bottom: 0.25rem;
}
.research-subtitle {
  font-size: 0.9rem;
  color: var(--color-text-light);
  margin: 0;
}
.accordion {
  border-top: 1px solid var(--color-border-hover);
}
.accordion-item {
  border-bottom: 1px solid var(--color-border-hover);
}
.accordion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 1rem 0;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-heading);
}
.accordion-chevron {
  transition: transform 0.3s ease;
}
.accordion-header.is-active .accordion-chevron {
  transform: rotate(180deg);
}
.accordion-content {
  padding-bottom: 1rem;
}
.accordion-content p {
  white-space: pre-wrap;
  line-height: 1.6;
  margin: 0;
  font-size: 0.95rem;
}


.pagination-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
}

.is-mobile {
  display: none;
}

@media (max-width: 767px) {
  .is-desktop {
    display: none;
  }
  .is-mobile {
    display: block;
  }
  .contactos-container {
    padding: 1.5rem 1rem;
  }
  .contactos-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1.5rem;
  }
  .header-main {
    text-align: center;
  }
  .search-wrapper {
    min-width: 100%;
  }
  .contactos-header .add-contact-btn {
    width: 100%;
    justify-content: center;
  }
  .contact-cards-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .contact-card {
    background: #fff;
    border: 1px solid var(--color-border);
    border-radius: 12px;
    padding: 1.25rem;
    cursor: pointer;
  }
  .card-main-info {
    margin-bottom: 1rem;
  }
  .card-header {
    margin-bottom: 1rem;
  }
  .card-company-name {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-heading);
  }
  .card-body p {
    margin: 0.25rem 0;
    font-size: 0.95rem;
    color: var(--color-text);
  }
  .card-body p strong {
    color: var(--color-text-light);
    font-weight: 500;
  }
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 1rem;
    border-top: 1px solid var(--color-border-hover);
  }
  .card-date {
    color: #6B7280;
    font-size: 0.8rem;
  }
  .card-actions {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
}
</style> 