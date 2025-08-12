import api from '../../api/axios';

const state = {
  stats: null,
  gamification: {
    unlockedAchievements: [],
    newlyUnlocked: [],
    allAchievements: [],
  },
  status: 'idle',
};

const getters = {
  getStats: (state) => state.stats,
  getGamification: (state) => state.gamification,
  status: (state) => state.status,
};

const actions = {
  async fetchDashboardStats({ commit }) {
    commit('setStatus', 'loading');
    try {
      const res = await api.get('/dashboard/stats');
      commit('setDashboardData', res.data);
      commit('setStatus', 'success');
      return res.data;
    } catch (err) {
      commit('setStatus', 'error');
      throw err;
    }
  },
};

const mutations = {
  setDashboardData(state, data) {
    state.stats = data.stats;
    state.gamification = data.gamification;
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