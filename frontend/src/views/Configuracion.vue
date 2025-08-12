<template>
  <BaseSpinner v-if="isInitialLoading" text="Cargando configuración..." />
  <div v-else>
    <div v-if="config" class="config-wrapper">
      <div class="settings-container">
        <aside class="settings-nav">
          <button @click="currentSection = 'envio'" :class="{ active: currentSection === 'envio' }">
            <i data-lucide="mail"></i>
            <span>Envío de Correo</span>
          </button>
          <button @click="currentSection = 'recepcion'" :class="{ active: currentSection === 'recepcion' }">
            <i data-lucide="inbox"></i>
            <span>Recepción de Correo</span>
          </button>
        </aside>

        <main class="settings-content">
          <header class="settings-header">
            <div>
              <h1>Configuración de Correo</h1>
              <p>Gestiona la configuración para el envío y recepción de tus correos electrónicos.</p>
            </div>
            <div>
              <BaseButton @click="handleSave" :disabled="status === 'loading'" variant="primary">
                <i data-lucide="save" class="button-icon"></i>
                {{ status === 'loading' ? 'Guardando...' : 'Guardar Cambios' }}
              </BaseButton>
            </div>
          </header>
          
          <div v-if="localConfig" class="form-wrapper">
            <div class="settings-card" v-show="currentSection === 'envio'">
              <h2><i data-lucide="mail"></i> Configuración de Envío (SMTP)</h2>
              <p class="card-description">
                Configurá tu propio servidor de correo para enviar emails directamente desde tu dominio. Esto mejora la entregabilidad y la confianza.
              </p>
              <div class="form-group">
                <BaseInput id="senderName" label="Nombre del Remitente" v-model="localConfig.senderName" placeholder="Ej: Mauricio de Sinergia" />
              </div>
              <div class="form-group">
                <BaseInput id="senderEmail" label="Email del Remitente" type="email" v-model="localConfig.senderEmail" placeholder="tu@dominio.com" />
              </div>
              
              <hr class="form-separator" />
              
              <div class="form-group">
                <div class="form-grid">
                  <BaseInput id="smtpHost" label="Servidor SMTP" v-model="localConfig.smtpHost" placeholder="smtp.ejemplo.com" />
                  <BaseInput id="smtpPort" label="Puerto SMTP" v-model="localConfig.smtpPort" type="number" placeholder="587" />
                </div>
              </div>
              
              <div class="form-group">
                <BaseInput id="smtpUser" label="Usuario SMTP" v-model="localConfig.smtpUser" placeholder="Generalmente tu email" />
              </div>
              <div class="form-group">
                <BaseInput id="smtpPassword" label="Contraseña SMTP o de Aplicación" v-model="localConfig.smtpPassword" type="password" />
              </div>

              <div class="form-group">
                <label for="smtpEncryption">Cifrado</label>
                <select id="smtpEncryption" v-model="localConfig.smtpEncryption">
                  <option value="tls">TLS / STARTTLS</option>
                  <option value="ssl">SSL</option>
                </select>
              </div>
            </div>

            <div class="settings-card" v-show="currentSection === 'recepcion'">
              <h2><i data-lucide="inbox"></i> Configuración de Recepción (IMAP)</h2>
              <p class="card-description">
                Conectá tu bandeja de entrada para que la IA pueda analizar las respuestas de tus contactos y clasificarlas automáticamente.
              </p>
              
              <div class="form-group">
                <div class="form-grid">
                  <BaseInput id="imapHost" label="Servidor IMAP" v-model="localConfig.imapHost" placeholder="imap.ejemplo.com" />
                  <BaseInput id="imapPort" label="Puerto IMAP" v-model="localConfig.imapPort" type="number" placeholder="993" />
                </div>
              </div>
              
              <div class="form-group">
                <BaseInput id="imapUser" label="Usuario IMAP" v-model="localConfig.imapUser" placeholder="Generalmente tu email" />
              </div>
              <div class="form-group">
                <BaseInput id="imapPassword" label="Contraseña IMAP o de Aplicación" v-model="localConfig.imapPassword" type="password" />
              </div>

              <div class="form-group">
                <label>
                  <input type="checkbox" v-model="localConfig.imapTls" />
                  Usar Conexión Segura (TLS/SSL)
                </label>
              </div>
            </div>

          </div>
        </main>
      </div>

      <!-- Floating Action Button for Mobile -->
      <div class="fab-container">
        <BaseButton @click="handleSave" :disabled="status === 'loading'" class="fab" variant="primary">
          <i data-lucide="save"></i>
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script>
import { useToast } from 'vue-toastification';
import BaseInput from '../components/BaseInput.vue';
import BaseTextarea from '../components/BaseTextarea.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseSpinner from '../components/BaseSpinner.vue';
import { nextTick } from 'vue';

export default {
  components: { BaseInput, BaseTextarea, BaseButton, BaseSpinner },
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      localConfig: null,
      currentSection: 'envio',
    }
  },
  computed: {
    isInitialLoading() {
      return this.status === 'loading' && !this.config;
    },
    config() {
      return this.$store.state.account.config;
    },
    status() {
      return this.$store.state.account.status;
    },
  },
  methods: {
    updateBodyScroll() {
      if (window.innerWidth > 767) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }
    },
    async handleSave() {
      const formData = new FormData();

      Object.keys(this.localConfig).forEach(key => {
            const value = this.localConfig[key];
            if (Array.isArray(value)) {
              formData.append(key, JSON.stringify(value));
            } else if (value !== null && value !== undefined) {
              formData.append(key, value);
            }
      });
      
      try {
        await this.$store.dispatch('account/updateAccountConfig', formData);
        this.toast.success('¡Configuración guardada con éxito!');
      } catch (error) {
        this.toast.error('Error al guardar los cambios.');
      }
    },
    syncConfig() {
      if (this.config) {
        this.localConfig = JSON.parse(JSON.stringify(this.config));
        
        // Campos SMTP
        this.localConfig.senderName = this.localConfig.senderName || '';
        this.localConfig.senderEmail = this.localConfig.senderEmail || '';
        this.localConfig.smtpHost = this.localConfig.smtpHost || '';
        this.localConfig.smtpPort = this.localConfig.smtpPort || '';
        this.localConfig.smtpUser = this.localConfig.smtpUser || '';
        this.localConfig.smtpPassword = this.localConfig.smtpPassword || '';
        this.localConfig.smtpEncryption = this.localConfig.smtpEncryption || 'tls';

        // Campos IMAP
        this.localConfig.imapHost = this.localConfig.imapHost || '';
        this.localConfig.imapPort = this.localConfig.imapPort || 993;
        this.localConfig.imapUser = this.localConfig.imapUser || '';
        this.localConfig.imapPassword = this.localConfig.imapPassword || '';
        this.localConfig.imapTls = this.localConfig.imapTls !== undefined ? this.localConfig.imapTls : true;
      }
    },
  },
  watch: {
    currentSection() {
      nextTick(() => {
        if (window.lucide) {
          window.lucide.createIcons();
        }
      });
    },
    config: {
      handler() {
        this.syncConfig();
        nextTick(() => {
          if (window.lucide) {
            window.lucide.createIcons();
          }
        });
      },
      deep: true,
      immediate: true,
    }
  },
  mounted() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
    window.addEventListener('resize', this.updateBodyScroll);
    this.updateBodyScroll();
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateBodyScroll);
    document.body.style.overflow = 'auto';
  },
  created() {
    this.$store.dispatch('account/loadAccountConfig');
  }
}
</script>

<style scoped>
:root {
  --settings-accent-color: #fde047; /* Amarillo */
  --settings-bg-color: #f3f4f6; /* Gris claro */
  --settings-nav-bg: #ffffff;
  --settings-card-bg: #ffffff;
  --progress-bar-color: #e5e7eb;
}

.config-wrapper {
  position: relative;
  min-height: 100vh;
}

.onboarding-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem 1rem;
  background: #f8f9fa;
}

@media (min-width: 768px) {
  .onboarding-container {
    padding: 4rem 2rem;
  }
}

.onboarding-card {
  width: 100%;
  max-width: 680px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.onboarding-header {
  padding: 2rem 2.5rem 1.5rem;
  text-align: center;
  position: relative;
}

.onboarding-header h2 {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--color-heading);
}

.onboarding-header p {
  font-size: 1rem;
  color: var(--color-text-light);
  margin-top: 0.5rem;
}

.back-button {
  position: absolute;
  top: 50%;
  left: 1.5rem;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  padding: 8px;
  cursor: pointer;
  border-radius: 50%;
  color: var(--color-text-light);
  transition: all 0.2s ease;
}
.back-button:hover {
  background-color: var(--color-background-soft);
  color: var(--color-heading);
}
.back-button svg {
  width: 24px;
  height: 24px;
}

/* New Progress Bar */
.progress-bar-container {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem 2.5rem;
  border-bottom: 1px solid var(--color-border);
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 80px;
  position: relative;
}

.progress-dot {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #e9ecef;
  color: #adb5bd;
  border: 2px solid #e9ecef;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: 700;
  font-size: 1rem;
  transition: all 0.4s ease;
}

.progress-label {
  margin-top: 0.75rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #6c757d;
  transition: color 0.4s ease;
}

.progress-step.active .progress-dot {
  background-color: #fff;
  border-color: var(--color-primary);
  color: var(--color-primary);
  transform: scale(1.1);
}
.progress-step.active .progress-label {
  color: var(--color-heading);
}

.progress-step.completed .progress-dot {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: #fff;
}
.progress-step.completed .progress-label {
  color: var(--color-heading);
}

.progress-connector {
  flex-grow: 1;
  height: 2px;
  background-color: #e9ecef;
  margin: 0 -1rem;
  position: relative;
  top: 20px;
  transition: background-color 0.4s ease;
}

.progress-connector.completed {
    background-color: var(--color-primary);
}


.onboarding-content {
  padding: 2.5rem;
  min-height: 350px;
  position: relative;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.form-wrapper-main {
  flex-grow: 1;
}

.onboarding-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 2rem;
}

.next-button {
  margin-left: auto;
}

.form-section h3 {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 2rem;
  color: var(--color-heading);
}

.form-section {
  width: 100%;
}

.slide-fade-enter-active {
  transition: all .3s ease-out;
}
.slide-fade-leave-active {
  transition: all .3s cubic-bezier(1.0, 0.5, 0.8, 1.0);
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(10px);
  opacity: 0;
}

.logo-uploader {
  border: 2px dashed var(--color-border);
  border-radius: 8px;
  padding: 1rem;
  transition: border-color 0.2s;
}
.logo-uploader:hover {
  border-color: var(--color-primary);
}
.logo-dropzone {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  min-height: 150px;
  cursor: pointer;
}
.dropzone-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.dropzone-content svg {
  width: 48px;
  height: 48px;
  color: var(--color-primary);
  margin-bottom: 0.5rem;
}
.dropzone-content p {
  margin: 0;
  font-size: 1rem;
  color: var(--color-text);
}
.dropzone-content span {
  font-size: 0.875rem;
  color: var(--color-text-light);
}

.logo-preview {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--color-background-soft);
  border-radius: 8px;
  padding: 1rem;
}
.logo-preview img {
  max-width: 100%;
  max-height: 150px;
  object-fit: contain;
}
.remove-logo-btn {
  position: absolute;
  top: -10px;
  right: -10px;
  background: var(--color-heading);
  color: white;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
}
.remove-logo-btn svg {
  width: 20px;
  height: 20px;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 1rem;
}
input[type="color"] {
  -webkit-appearance: none;
  width: 48px;
  height: 48px;
  border: none;
  cursor: pointer;
  background: none;
  padding: 0;
}
input[type="color"]::-webkit-color-swatch-wrapper {
  padding: 0;
}
input[type="color"]::-webkit-color-swatch {
  border: 1px solid var(--color-border);
  border-radius: 8px;
}
.color-value {
  font-family: 'Courier New', Courier, monospace;
  font-weight: 600;
  background-color: var(--color-background-soft);
  padding: 0.5rem 1rem;
  border-radius: 8px;
}

.settings-container {
  display: flex;
  height: 100vh; 
  background-color: var(--settings-bg-color);
}

/* Barra lateral de Navegación */
.settings-nav {
  width: 220px;
  background-color: var(--settings-nav-bg);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 2rem 1rem;
  gap: 0.5rem;
}
.settings-nav button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  text-align: left;
  justify-content: flex-start;
  background: none;
  border: 2px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  color: var(--color-text-light);
  transition: all 0.2s ease;
}
.settings-nav button:hover {
  background-color: var(--settings-accent-color);
  color: #000;
}
.settings-nav button.active {
  background-color: var(--settings-accent-color);
  color: #000;
  font-weight: 700;
  border: 2px solid #1f2937;
}
.settings-nav button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.settings-nav button:disabled:hover {
  background-color: transparent;
  color: var(--color-text-light);
  border-color: transparent;
}
.settings-nav button.active:disabled {
  opacity: 1;
  background-color: var(--settings-accent-color);
  color: #000;
  border: 2px solid #1f2937;
}
.settings-nav button span {
  font-weight: 600;
}
.settings-nav button svg {
  width: 28px;
  height: 28px;
}

/* Área de Contenido */
.settings-content {
  flex-grow: 1;
  padding: 2rem 3rem;
  overflow-y: auto;
}
.form-wrapper {
  max-width: 700px;
}
.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}
.settings-header h1 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
}
.settings-header p {
  font-size: 1rem;
  color: var(--color-text-light);
  margin-top: 0.25rem;
}
.settings-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 1px solid var(--color-border);
}
.settings-card > .form-group:last-child {
  margin-bottom: 0;
}
.settings-card h2 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.card-description {
  margin-top: -1rem;
  margin-bottom: 1.5rem;
  color: var(--color-text-light);
}
.form-separator {
  border: none;
  border-top: 1px solid var(--color-border);
  margin: 2rem 0;
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}
.form-actions {
  margin-top: 2rem;
  border-top: 1px solid var(--color-border);
  padding-top: 2rem;
}
.form-group { margin-bottom: 1.5rem; }
label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--color-heading); }
select {
  width: 100%;
  padding: 0.8rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  background-color: var(--color-background-soft);
  color: var(--color-text);
  -webkit-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
}
select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(255, 215, 0, 0.2);
}
.button-icon {
  margin-right: 0.5rem;
}
.onboarding-actions {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
.button-icon-right {
  margin-left: 0.5rem;
}

@media (max-width: 767px) {
  .onboarding-header {
    padding: 1.5rem 1.5rem 1.5rem 3.5rem;
  }
  .onboarding-header h2 {
    font-size: 1.5rem;
  }
  .progress-bar-container {
    padding: 1rem 1.5rem;
  }
  .progress-dot {
    width: 32px;
    height: 32px;
    font-size: 0.875rem;
  }
  .progress-label {
    font-size: 0.75rem;
  }
  .progress-connector {
    top: 16px;
  }
  .onboarding-content {
    padding: 1.5rem;
    min-height: auto;
  }
  .onboarding-actions {
    padding-top: 1.5rem;
  }
  .onboarding-actions .button {
    width: auto;
  }
  .next-button {
    margin-left: 0;
  }
  .form-section h3 {
    font-size: 1.25rem;
    margin-bottom: 1.5rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }

  /* Responsive settings layout */
  .config-wrapper {
    min-height: auto;
  }
  .settings-container {
    flex-direction: column;
    height: auto;
  }
  .settings-nav {
    width: 100%;
    flex-direction: row;
    overflow-x: auto;
    justify-content: center;
    border-right: none;
    border-bottom: 1px solid var(--color-border);
    padding: 0.5rem;
    gap: 0.25rem;
  }
  .settings-nav button {
    flex-shrink: 0;
    padding: 0.5rem 0.75rem;
    justify-content: center;
  }
  .settings-nav button span {
    display: none;
  }
  .settings-nav button svg {
    width: 24px;
    height: 24px;
    margin: 0;
  }
  .settings-content {
    overflow-y: visible;
    padding: 1.5rem;
  }
  .settings-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding-bottom: 1rem;
  }
  .settings-header > div:last-child {
    display: none;
  }
  .settings-header h1 {
    font-size: 1.75rem;
  }
  .settings-card {
    padding: 1.5rem;
  }
  .settings-card h2 {
    font-size: 1.25rem;
  }
}

.fab-container {
  display: none;
}

@media (max-width: 767px) {
  .fab-container {
    display: block;
    position: fixed;
    left: 1.5rem;
    bottom: 1.5rem;
    z-index: 1000;
  }
  .fab {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  }
  .fab .button-icon, .fab i {
    margin: 0 !important;
  }
  .settings-content {
      padding-bottom: 80px; /* Space for FAB */
  }
}
</style> 