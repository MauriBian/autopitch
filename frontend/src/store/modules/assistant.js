import api from '../../api/axios';
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

const initialMessage = {
  sender: 'assistant',
  blocks: [{ type: 'text', content: '¡Buenas! Soy Pitch. ¿Listo para vender más y tipear menos?' }]
};

const state = {
  isOpen: false,
  isLoading: false,
  messages: [initialMessage],
  error: null,
  actionToExecute: null,
  currentContext: {},
};

const actions = {
  toggleChat({ commit }) {
    commit('setIsOpen', !state.isOpen);
  },

  resetConversation({ commit }) {
    commit('clearMessages');
  },

  postAssistantMessage({ commit }, messageContent) {
    const assistantMessage = { sender: 'assistant', blocks: [{ type: 'text', content: messageContent }] };
    commit('addMessage', assistantMessage);
    const event = new CustomEvent('assistant-posted-message');
    window.dispatchEvent(event);
  },

  async sendMessage({ commit, state, rootGetters, dispatch }, messagePayload) {
    const userMessage = { sender: 'user', blocks: [{ type: 'text', content: messagePayload.text }] };
    commit('addMessage', userMessage);
    commit('setIsLoading', true);
    
    const dashboardStats = rootGetters['dashboard/getStats'];

    const conversationHistory = state.messages.slice(0, -1).map(message => ({
      sender: message.sender,
      content: message.blocks.map(block => block.content || '').join(' ')
    }));

    try {
      const { data } = await api({
          url: `${baseURL}/assistant/query`,
          method: 'POST',
          data: {
            query: messagePayload.text,
            context: {
              ...state.currentContext, // Usar el contexto guardado
              conversationHistory,
              dashboardStats
            }
          }
      });
      
      console.log('Respuesta cruda del Asistente:', data.reply);
      const assistantReply = JSON.parse(data.reply);
      const assistantMessage = { sender: 'assistant', blocks: assistantReply.response };
      commit('addMessage', assistantMessage);

      const actionResultBlock = assistantReply.action_result;
      if (actionResultBlock) {
        dispatch('handleActionResult', actionResultBlock);
      }
      
      const event = new CustomEvent('assistant-posted-message');
      window.dispatchEvent(event);

    } catch (error) {
      console.error('Error al contactar al asistente:', error);
      const errorMessage = {
        sender: 'assistant',
        blocks: [{ type: 'text', content: 'Hubo un problema al procesar la respuesta. Por favor, intentá de nuevo.' }]
      };
      commit('addMessage', errorMessage);
      commit('setError', 'No se pudo obtener una respuesta.');
    } finally {
        commit('setIsLoading', false);
    }
  },

  handleActionResult({ dispatch }, actionBlock) {
    if (actionBlock.action === 'GENERATE_DRAFT_WITH_SIGNATURE') {
      dispatch('executeAction', { 
        name: 'GENERATE_DRAFT',
        payload: {
          signature: {
            name: actionBlock.payload.name,
            role: actionBlock.payload.role,
            phone: actionBlock.payload.phone,
          }
        }
      });
    }
    if (actionBlock.action === 'PERFECT_EMAIL_WITH_PROMPT') {
      dispatch('executeAction', { 
        name: 'PERFECT_DRAFT',
        payload: { prompt: actionBlock.payload.prompt } 
      });
    }
    if (actionBlock.action === 'CREATE_CONTACTS_PAYLOAD') {
      dispatch('executeAction', {
        name: 'CREATE_CONTACTS',
        payload: actionBlock.payload
      });
    }
  },

  executeAction({ commit }, action) {
    commit('setActionToExecute', { ...action, timestamp: Date.now() });
  }
};

const mutations = {
  setIsOpen(state, isOpen) {
    state.isOpen = isOpen;
  },
  addMessage(state, message) {
    state.messages.push(message);
  },
  clearMessages(state) {
    state.messages = [initialMessage];
    state.error = null;
  },
  setIsLoading(state, isLoading) {
    state.isLoading = isLoading;
  },
  setError(state, error) {
    state.error = error;
  },
  setActionToExecute(state, action) {
    state.actionToExecute = action;
  },
  setCurrentContext(state, context) {
    state.currentContext = context;
  }
};

export default {
  namespaced: true,
  state,
  actions,
  mutations
}; 