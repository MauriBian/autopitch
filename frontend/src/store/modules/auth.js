import api from '../../api/axios';

const state = {
  status: '',
  token: localStorage.getItem('token') || '',
  user: {},
};

const getters = {
  isLoggedIn: state => !!state.token,
  authStatus: state => state.status,
  token: state => state.token,
};

const actions = {
  async login({ commit, dispatch }, user) {
    commit('auth_request');
    try {
      const response = await api.post('/login', user);
      const token = response.data.token;
      localStorage.setItem('token', token);
      // axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      commit('auth_success', token);
      await dispatch('account/loadAccountConfig', null, { root: true });
      return response;
    } catch (err) {
      commit('auth_error');
      localStorage.removeItem('token');
      throw err;
    }
  },

  async register({ commit }, user) {
    commit('auth_request');
    try {
      const response = await api.post('/register', user);
      commit('register_success');
      return response;
    } catch (err) {
      commit('auth_error');
      throw err;
    }
  },

  async logout({ commit }) {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error("Error on logout:", error);
    } finally {
      commit('logout');
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
    }
  },
  
  async refreshToken({ commit }) {
    try {
      const response = await api.post('/refresh-token');
      const token = response.data.token;
      localStorage.setItem('token', token);
      commit('auth_success', token);
      return token;
    } catch (error) {
      commit('auth_error');
      localStorage.removeItem('token');
      throw error;
    }
  }
};

const mutations = {
  auth_request(state) {
    state.status = 'loading';
  },
  auth_success(state, token) {
    state.status = 'success';
    state.token = token;
  },
  register_success(state) {
    state.status = 'success';
  },
  auth_error(state) {
    state.status = 'error';
  },
  logout(state) {
    state.status = '';
    state.token = '';
    state.user = {};
  },
  
  set_token(state, token) {
    state.token = token;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}; 