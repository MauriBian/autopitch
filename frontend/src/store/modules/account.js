import api from '../../api/axios';

const state = {
  config: null,
  isConfigured: false,
  status: '',
};

const getters = {
  config: state => state.config,
  isConfigured: state => state.isConfigured,
};

const actions = {
  async loadAccountConfig({ commit }) {
    commit('set_status', 'loading');
    try {
      const resp = await api.get('/account/config');
      commit('set_config', resp.data.config);
      commit('set_is_configured', resp.data.isConfigured);
      commit('set_status', 'success');
      return resp;
    } catch (err) {
      commit('set_status', 'error');
      throw err;
    }
  },
  async updateAccountConfig({ commit }, formData) {
    commit('set_status', 'loading');
    try {
      const resp = await api.put('/account/config', formData);
      commit('set_config', resp.data);
      commit('set_is_configured', true);
      commit('set_status', 'success');
      return resp;
    } catch (err) {
      commit('set_status', 'error');
      throw err;
    }
  }
};

const mutations = {
  set_config(state, config) {
    state.config = config;
  },
  set_is_configured(state, isConfigured) {
    state.isConfigured = isConfigured;
  },
  set_status(state, status) {
    state.status = status;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}; 