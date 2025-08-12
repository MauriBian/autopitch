import api from '../../api/axios';
import { useToast } from 'vue-toastification';

const toast = useToast();

const state = {
  contacts: [],
  selectedContact: null,
  status: '',
  board: {},
  researchingContactIds: [],
  pagination: {
    currentPage: 1,
    totalPages: 1,
  },
  searchTerm: '',
};

const getters = {
  allContacts: state => state.contacts,
  selectedContact: state => state.selectedContact,
  status: state => state.status,
  board: state => state.board,
  pagination: state => state.pagination,
  researchingContactIds: state => state.researchingContactIds,
};

const actions = {
  async fetchBoard({ commit }) {
    commit('set_status', 'loading');
    try {
      const { data } = await api.get('/contacts/board');
      commit('set_board', data);
      commit('set_status', 'succeeded');
    } catch (err) {
      commit('set_status', 'error');
      console.error('Error fetching board data:', err);
    }
  },
  async updateContactStatus({ commit, state }, { contactId, newStatusId }) {
    let oldStage;
    
    for (const stage of Object.values(state.board)) {
      const contact = stage.contacts.find(c => c._id === contactId);
      if (contact) {
        oldStage = stage;
        break;
      }
    }

    if (!oldStage) {
      console.error("No se pudo encontrar el contacto en el tablero para moverlo.");
      return;
    }

    const oldStatusId = oldStage._id;
    if (oldStatusId === newStatusId) return;

    commit('move_contact', { contactId, fromStageId: oldStatusId, toStageId: newStatusId });

    try {
      await api.patch(`/contacts/${contactId}/status`, { status: newStatusId });
    } catch (err) {
      console.error('Error al actualizar el estado del contacto, revirtiendo.', err);
      commit('move_contact', { contactId, fromStageId: newStatusId, toStageId: oldStatusId });
      toast.error('No se pudo mover el contacto.');
    }
  },
  async createStage({ commit, dispatch }, stageData) {
    try {
      const response = await api.post('/stages', stageData);
      dispatch('fetchBoard');
      toast.success(`Etapa "${response.data.name}" creada con éxito.`);
    } catch (error) {
      console.error('Error al crear la etapa:', error);
      toast.error(error.response?.data?.message || 'Error al crear la etapa.');
    }
  },
  async updateStage({ dispatch }, { stageId, updateData }) {
    try {
      await api.patch(`/stages/${stageId}`, updateData);
      await dispatch('fetchBoard');
    } catch (err) {
      console.error('Error updating stage:', err);
    }
  },
  async deleteStage({ dispatch }, stageId) {
    try {
      await api.delete(`/stages/${stageId}`);
      await dispatch('fetchBoard');
    } catch (err) {
      console.error('Error deleting stage:', err);
    }
  },
  async reorderStages({ commit, state }, { stageIds }) {
    // Optimistic update
    const originalBoard = JSON.parse(JSON.stringify(state.board));
    commit('reorder_stages', stageIds);
    try {
      await api.post('/stages/reorder', { stageIds });
    } catch (err) {
      console.error('Error reordering stages:', err);
      commit('set_board', originalBoard); // Revert on error
    }
  },
  async fetchContactDetails({ commit }, contactId) {
    commit('set_status', 'loading');
    commit('clear_selected_contact');
    try {
      const resp = await api.get(`/contacts/${contactId}`);
      commit('set_selected_contact', resp.data);
      commit('set_status', 'success');
      return resp;
    } catch (err) {
      commit('set_status', 'error');
      throw err;
    }
  },
  async fetchContacts({ commit, state }, { page = 1, limit = 10, searchTerm = state.searchTerm } = {}) {
    commit('set_status', 'loading');
    commit('set_search_term', searchTerm);
    try {
      const resp = await api.get(`/contacts?page=${page}&limit=${limit}&searchTerm=${encodeURIComponent(searchTerm)}`);
      commit('set_contacts', resp.data);
      commit('set_status', 'success');
      return resp;
    } catch (err) {
      commit('set_status', 'error');
      throw err;
    }
  },
  async addContact({ commit, dispatch }, contactData) {
    commit('set_status', 'loading');
    try {
      const resp = await api.post('/contacts', contactData);
      await dispatch('fetchContacts', { page: 1 });
      return resp;
    } catch (err) {
      commit('set_status', 'error');
      throw err;
    }
  },
  async researchContact({ commit }, contactId) {
    commit('add_researching_contact', contactId);
    try {
      const resp = await api.post(`/contacts/${contactId}/research`);
      commit('update_contact', resp.data);
      return resp.data;
    } finally {
      commit('remove_researching_contact', contactId);
    }
  },
  async generateEmailTemplate({ commit }, { contactId, subject, senderInfo }) {
    const resp = await api.post(`/contacts/${contactId}/generate-template`, { subject, senderInfo });
    commit('update_contact', resp.data);
    return resp.data;
  },
  async perfectEmail({ commit }, { contactId, emailBody, prompt }) {
    const resp = await api.post(`/contacts/${contactId}/perfect-email`, { emailBody, prompt });
    return resp.data.perfectedEmail;
  },
  async sendEmail({ dispatch }, emailData) {
    const resp = await api.post('/emails/send', emailData);
    if (emailData.contactId) {
      await dispatch('fetchContactDetails', emailData.contactId);
    }
    return resp.data;
  },
  async updateContact({ commit }, contactData) {
    const resp = await api.put(`/contacts/${contactData._id}`, contactData);
    commit('update_contact', resp.data);
    return resp.data;
  },
  async generateSubject({}, { contactId }) {
    const resp = await api.post(`/contacts/${contactId}/generate-subject`);
    return resp.data.subject;
  },
  async deleteContact({ commit }, contactId) {
    const resp = await api.delete(`/contacts/${contactId}`);
    commit('remove_contact', contactId);
    return resp.data;
  }
};

const mutations = {
  set_board(state, boardData) {
    state.board = boardData;
  },
  move_contact(state, { contactId, fromStageId, toStageId }) {
    const fromStage = Object.values(state.board).find(s => s._id === fromStageId);
    const toStage = Object.values(state.board).find(s => s._id === toStageId);
    
    if (!fromStage || !toStage) {
      console.error("Error en la mutación: no se encontraron las etapas.");
      return;
    }

    const contactIndex = fromStage.contacts.findIndex(c => c._id === contactId);
    if (contactIndex === -1) {
      console.error("Error en la mutación: no se encontró el contacto.");
      return;
    }

    const [contactToMove] = fromStage.contacts.splice(contactIndex, 1);
    toStage.contacts.push(contactToMove);
  },
  reorder_stages(state, stageIds) {
    const newBoard = {};
    const oldBoardValues = Object.values(state.board);
    stageIds.forEach((id, index) => {
      const stage = oldBoardValues.find(s => s._id === id);
      if (stage) {
        stage.order = index;
        newBoard[stage.name] = stage;
      }
    });
    state.board = newBoard;
  },
  set_contacts(state, data) {
    state.contacts = data.contacts;
    state.pagination.currentPage = data.currentPage;
    state.pagination.totalPages = data.totalPages;
  },
  set_selected_contact(state, contact) {
    state.selectedContact = contact;
  },
  clear_selected_contact(state) {
    state.selectedContact = null;
  },
  update_contact(state, updatedContact) {
    const index = state.contacts.findIndex(c => c._id === updatedContact._id);
    if (index !== -1) {
      state.contacts = [
        ...state.contacts.slice(0, index),
        updatedContact,
        ...state.contacts.slice(index + 1),
      ];
    }
    if (state.selectedContact && state.selectedContact._id === updatedContact._id) {
      const sentEmails = state.selectedContact.sentEmails;
      state.selectedContact = { ...updatedContact, sentEmails };
    }
  },
  remove_contact(state, contactId) {
    state.contacts = state.contacts.filter(c => c._id !== contactId);
    if (state.selectedContact && state.selectedContact._id === contactId) {
      state.selectedContact = null;
    }
  },
  add_researching_contact(state, contactId) {
    if (!state.researchingContactIds.includes(contactId)) {
      state.researchingContactIds.push(contactId);
    }
  },
  remove_researching_contact(state, contactId) {
    state.researchingContactIds = state.researchingContactIds.filter(id => id !== contactId);
  },
  set_status(state, status) {
    state.status = status;
  },
  set_search_term(state, searchTerm) {
    state.searchTerm = searchTerm;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
};