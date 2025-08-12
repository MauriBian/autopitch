<template>
  <div class="assistant-widget">
    <transition name="chat-window-fade">
      <div v-if="isOpen" class="chat-window">
        <header class="chat-header">
          <div class="header-title">
            <Bot :size="20" class="header-icon" />
            <h3>Pitch, tu asistente</h3>
          </div>
          <div class="header-actions">
            <button @click="resetConversation" class="reset-btn" title="Nueva conversación">
              <RefreshCw :size="16" />
            </button>
            <button @click="toggleChat" class="close-btn">
              <X :size="20" />
            </button>
          </div>
        </header>
        <div class="chat-body" ref="chatBody">
          <div class="messages-list">
            <div 
              v-for="(message, msgIndex) in messages" 
              :key="msgIndex"
              class="message"
              :class="message.sender === 'user' ? 'sent' : 'received'"
            >
              <div v-for="(block, blockIndex) in message.blocks" :key="blockIndex" class="message-block">
                <div v-if="block.type === 'text'" class="markdown-content" v-html="renderMarkdown(block.content)"></div>
                <BaseButton 
                  v-if="block.type === 'button'"
                  @click="handleActionClick(block.action)"
                  size="small"
                  variant="primary"
                  class="action-button"
                >
                  {{ block.label }}
                </BaseButton>
              </div>
            </div>
             <div v-if="isLoading" class="message received">
              <div class="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        </div>
        <footer class="chat-footer">
          <div class="message-input-wrapper">
            <textarea
              ref="input"
              v-model="newMessage"
              @keydown.enter.prevent="sendMessage"
              placeholder="Escribí tu mensaje..."
              class="message-input"
              rows="1"
            ></textarea>
            <BaseButton 
              @click="sendMessage" 
              :disabled="isLoading || !newMessage.trim()"
              class="send-btn"
              variant="primary"
              size="icon"
            >
              <Send :size="20" />
            </BaseButton>
          </div>
        </footer>
      </div>
    </transition>
    <button @click="toggleChat" class="chat-toggle-btn">
      <transition name="icon-fade" mode="out-in">
        <Bot v-if="!isOpen" key="bot" :size="28" />
        <X v-else key="close" :size="28" />
      </transition>
    </button>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import { nextTick } from 'vue';
import { Bot, X, Send, RefreshCw } from 'lucide-vue-next';
import { marked } from 'marked';
import BaseButton from './BaseButton.vue';

export default {
  name: 'AssistantWidget',
  components: { Bot, X, Send, RefreshCw, BaseButton },
  data() {
    return {
      newMessage: ''
    };
  },
  computed: {
    ...mapState('assistant', ['isOpen', 'messages', 'isLoading'])
  },
  methods: {
    ...mapActions('assistant', {
      toggleChatState: 'toggleChat',
      sendMessageState: 'sendMessage'
    }),
    updateAssistantContext() {
      const routeContext = {
        name: this.$route.name,
        path: this.$route.path,
        params: this.$route.params,
        query: this.$route.query,
      };

      if (this.$route.name && this.$route.name.toLowerCase() === 'campañas' && this.$store.state.contacts.selectedContact) {
        routeContext.selectedContactId = this.$store.state.contacts.selectedContact._id;
      }
      
      this.$store.commit('assistant/setCurrentContext', { route: routeContext });
    },
    toggleChat() {
      this.toggleChatState();
    },
    async sendMessage() {
      if (!this.newMessage.trim()) return;

      const messagePayload = {
        text: this.newMessage,
        context: this.$store.state.assistant.currentContext || {}
      };
      
      this.newMessage = '';
      
      await this.sendMessageState(messagePayload);
    },
    resetConversation() {
      this.$store.dispatch('assistant/resetConversation');
    },
    handleActionClick(actionName) {
      this.$store.dispatch('assistant/executeAction', { name: actionName });
    },
    renderMarkdown(text) {
      if (!text) return '';
      return marked.parse(text, {
        gfm: true,
        breaks: true,
        mangle: false,
        headerIds: false,
      });
    },
    scrollToBottom() {
      setTimeout(() => {
        const chatBody = this.$refs.chatBody;
        if (chatBody) {
          chatBody.scrollTop = chatBody.scrollHeight;
        } else {
          console.log('Error: chatBody element not found.');
        }
      }, 100);
    },
  },
  watch: {
    isOpen(newVal) {
      if (newVal) {
        this.scrollToBottom();
        this.updateAssistantContext();
      }
    },
    messages: {
      handler() {
        this.scrollToBottom();
      },
      deep: true,
    },
    '$route': {
      handler() {
        this.updateAssistantContext();
      },
      deep: true,
      immediate: true
    }
  },
};
</script>

<style scoped>
.assistant-widget {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 1000;
}

.chat-toggle-btn {
  background-color: var(--color-primary);
  color: white;
  border: none;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  transition: transform 0.2s, background-color 0.2s;
}

.chat-toggle-btn:hover {
  transform: scale(1.05);
}

.chat-window {
  position: absolute;
  bottom: calc(100% + 1rem);
  right: 0;
  width: 380px;
  height: 65vh; /* Altura fija */
  background-color: var(--color-background);
  border-radius: 12px;
  box-shadow: 0 5px 25px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.chat-header {
  padding: 1rem;
  background-color: var(--color-background-soft);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-icon {
  color: var(--color-primary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.chat-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-heading);
}

.reset-btn,
.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-light);
  padding: 0;
  line-height: 1;
}
.close-btn {
  padding: 0.2rem; /* Pequeño ajuste para mejor área de click */
}

.chat-body {
  flex-grow: 1;
  overflow-y: auto;
  padding: 1rem;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.message {
  padding: 0.75rem 1rem;
  border-radius: 18px;
  max-width: 85%;
  line-height: 1.5;
  word-wrap: break-word;
}

.message p {
  margin: 0;
}

.message-block:not(:last-child) {
  margin-bottom: 0.75rem;
}

.action-button {
  width: 100%;
  justify-content: center;
}

.message .markdown-content :deep(p) {
  margin: 0 0 0.5rem 0;
}
.message .markdown-content :deep(p):last-child {
  margin-bottom: 0;
}

.message .markdown-content :deep(ul),
.message .markdown-content :deep(ol) {
  padding-left: 1.25rem;
  margin-bottom: 0.5rem;
}

.message .markdown-content :deep(a) {
  color: var(--color-primary);
  text-decoration: underline;
}

.message .markdown-content :deep(code) {
  background-color: var(--color-border);
  padding: 0.2em 0.4em;
  border-radius: 3px;
  font-size: 85%;
}

.message .markdown-content :deep(pre) {
  background-color: var(--color-border);
  padding: 0.75rem;
  border-radius: 6px;
  white-space: pre-wrap;
  word-wrap: break-word;
}
.message .markdown-content :deep(pre) code {
  padding: 0;
  background: none;
  font-size: inherit;
}

.message.received {
  background-color: var(--color-background-soft);
  color: var(--color-text);
  border-bottom-left-radius: 4px;
  align-self: flex-start;
}

.message.sent {
  background-color: var(--color-primary);
  color: white;
  border-bottom-right-radius: 4px;
  align-self: flex-end;
}

.chat-footer {
  padding: 0.75rem;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-background-soft);
  flex-shrink: 0;
}

.message-input-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.message-input {
  flex-grow: 1;
  border: 1px solid var(--color-border);
  background-color: var(--color-background);
  border-radius: 8px;
  padding: 0.6rem 1rem;
  color: var(--color-text);
  font-size: 0.9rem;
  resize: none;
  line-height: 1.4;
  overflow-y: auto;
}
.message-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px var(--color-primary-mute);
}
.message-input:disabled {
  background-color: var(--color-background-soft);
  cursor: not-allowed;
}

.send-btn {
  flex-shrink: 0;
}

.chat-window-fade-enter-active,
.chat-window-fade-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}
.chat-window-fade-enter-from,
.chat-window-fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.icon-fade-enter-active,
.icon-fade-leave-active {
  transition: opacity 0.2s;
}
.icon-fade-enter-from,
.icon-fade-leave-to {
  opacity: 0;
}

.typing-indicator {
  display: flex;
  align-items: center;
  padding: 0.5rem 0;
}
.typing-indicator span {
  height: 8px;
  width: 8px;
  margin: 0 2px;
  background-color: var(--color-text-light);
  border-radius: 50%;
  display: inline-block;
  animation: bounce 1.4s infinite ease-in-out both;
}
.typing-indicator span:nth-of-type(2) {
  animation-delay: -0.8s;
}
.typing-indicator span:nth-of-type(3) {
  animation-delay: -0.4s;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  } 40% {
    transform: scale(1.0);
  }
}

@media (max-width: 480px) {
  .assistant-widget {
    bottom: 1rem;
    right: 1rem;
  }
  .chat-window {
    width: calc(100vw - 2rem);
    height: calc(100vh - 7rem);
  }
}
</style> 