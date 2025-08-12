import axios from '../../api/axios';

const state = {
  emails: [],
  status: 'idle', // idle, loading, succeeded, failed
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalEmails: 0,
  },
};

const mutations = {
  SET_STATUS(state, status) {
    state.status = status;
  },
  SET_EMAILS(state, { emails, pagination }) {
    state.emails = emails;
    state.pagination = pagination;
  },
  SET_ERROR(state, error) {
    state.error = error;
  },
};

const actions = {
  async fetchEmails({ commit }, { page = 1, limit = 15, searchTerm = '' }) {
    commit('SET_STATUS', 'loading');
    try {
      const response = await axios.get('/emails/all', {
        params: { page, limit, search: searchTerm }
      });
      const { data, ...pagination } = response.data;
      commit('SET_EMAILS', { emails: data, pagination });
      commit('SET_STATUS', 'succeeded');
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      commit('SET_ERROR', errorMessage);
      commit('SET_STATUS', 'failed');
      throw error;
    }
  },
  async fetchEmailDetails({ commit }, { id, type }) {
    try {
      const response = await axios.get(`/emails/${id}`, { params: { type } });
      return response.data;
    } catch (error) {
      console.error("Error fetching email details from store:", error);
      throw error;
    }
  }
};

const getters = {
  allEmails: state => state.emails,
  emailsStatus: state => state.status,
  emailsPagination: state => state.pagination,
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
}; 