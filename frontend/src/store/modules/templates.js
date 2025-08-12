import api from '../../api/axios';
import { useToast } from 'vue-toastification';

const toast = useToast();

const state = {
  templates: [],
  status: 'idle', // idle, loading, succeeded, error
};

const getters = {
  allTemplates: state => state.templates,
  getTemplateById: state => id => state.templates.find(t => t._id === id),
  templatesStatus: state => state.status,
};

const actions = {
  async fetchTemplates({ commit }) {
    commit('setStatus', 'loading');
    try {
      const { data } = await api.get('/templates');
      commit('setTemplates', data);
      commit('setStatus', 'succeeded');
    } catch (error) {
      console.error('Error al cargar las plantillas:', error);
      commit('setStatus', 'error');
      toast.error('No se pudieron cargar las plantillas.');
    }
  },

  async saveTemplate({ dispatch }, templateData) {
    try {
      if (templateData._id) {
        // Actualizar
        await api.put(`/templates/${templateData._id}`, templateData);
        toast.success('Plantilla actualizada con éxito.');
      } else {
        // Crear
        await api.post('/templates', templateData);
        toast.success('Plantilla creada con éxito.');
      }
      await dispatch('fetchTemplates'); // Recargar la lista
      return true;
    } catch (error) {
      console.error('Error al guardar la plantilla:', error);
      toast.error(error.response?.data?.message || 'Error al guardar la plantilla.');
      return false;
    }
  },

  async deleteTemplate({ dispatch }, templateId) {
    try {
      await api.delete(`/templates/${templateId}`);
      toast.success('Plantilla archivada.');
      await dispatch('fetchTemplates'); // Recargar la lista
    } catch (error) {
      console.error('Error al archivar la plantilla:', error);
      toast.error('No se pudo archivar la plantilla.');
    }
  },

  async generateAITemplate({ commit }, style) {
    try {
      const { data } = await api.post('/templates/generate-with-ai', { style });
      return data; // Devuelve { subject, body }
    } catch (error) {
      console.error('Error al generar la plantilla con IA:', error);
      toast.error('No se pudo generar la plantilla con IA.');
      return null;
    }
  },

  async iterateAITemplate({ commit }, iterationData) {
    try {
      const { data } = await api.post('/templates/iterate-with-ai', iterationData);
      toast.success('IA ha refinado la plantilla.');
      return data;
    } catch (error) {
      console.error('Error al iterar la plantilla con IA:', error);
      toast.error('No se pudo refinar la plantilla.');
      return null;
    }
  }
};

const mutations = {
  setTemplates(state, templates) {
    state.templates = templates;
  },
  setStatus(state, status) {
    state.status = status;
  },
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}; 