<template>
  <BaseSpinner v-if="isInitialLoading" text="Cargando personalización..." />
  <div v-else>
    <div v-if="config" class="config-wrapper">
      <div class="settings-container">
        <aside class="settings-nav">
          <button @click="currentSection = 'empresa'" :class="{ active: currentSection === 'empresa' }" :disabled="showOnboardingFlow">
            <i data-lucide="building-2"></i>
            <span>Empresa</span>
          </button>
          <button @click="currentSection = 'producto'" :class="{ active: currentSection === 'producto' }" :disabled="showOnboardingFlow">
            <i data-lucide="package"></i>
            <span>Producto</span>
          </button>
          <button @click="currentSection = 'tono'" :class="{ active: currentSection === 'tono' }" :disabled="showOnboardingFlow">
            <i data-lucide="pen-tool"></i>
            <span>Tono</span>
          </button>
          <button @click="currentSection = 'marca'" :class="{ active: currentSection === 'marca' }" :disabled="showOnboardingFlow">
            <i data-lucide="palette"></i>
            <span>Marca</span>
          </button>
        </aside>

        <main class="settings-content">
          <header class="settings-header">
            <div>
              <h1 v-if="showOnboardingFlow">¡Bienvenido! Personaliza tu asistente</h1>
              <p v-if="showOnboardingFlow">Completa estos 4 pasos para definir la identidad de tu IA y empezar a crear.</p>
              <h1 v-else>Personalización del Asistente</h1>
              <p v-else>Ajusta la identidad, conocimiento y estilo de tu asistente de IA.</p>
            </div>
            <div>
              <div v-if="showOnboardingFlow" class="onboarding-actions">
                <BaseButton @click="nextStep" v-if="currentSection !== 'marca'" variant="primary">
                  Siguiente paso
                  <i data-lucide="arrow-right" class="button-icon-right"></i>
                </BaseButton>
                <BaseButton @click="handleSave" :disabled="status === 'loading'" variant="primary">
                  <i data-lucide="save" class="button-icon"></i>
                  {{ status === 'loading' ? 'Finalizando...' : 'Finalizar y Guardar' }}
                </BaseButton>
              </div>
              <BaseButton v-else @click="handleSave" :disabled="status === 'loading'" variant="primary">
                <i data-lucide="save" class="button-icon"></i>
                {{ status === 'loading' ? 'Guardando...' : 'Guardar Cambios' }}
              </BaseButton>
            </div>
          </header>
          
          <div v-if="localConfig" class="form-wrapper">
            <div class="settings-card" v-show="currentSection === 'empresa'">
              <h2><i data-lucide="building-2"></i> Identidad de tu Empresa</h2>
              <div class="form-group">
                <BaseInput id="companyName" label="Nombre de la Empresa" v-model="localConfig.companyName" placeholder="Ej: Sinergia Labs" />
              </div>
              <div class="form-group">
                <BaseInput id="companyWebsite" label="Sitio Web" v-model="localConfig.companyWebsite" placeholder="https://ejemplo.com" />
              </div>
              <div class="form-group">
                <BaseTextarea id="companyDescription" label="Descripción Corta (Elevator Pitch)" v-model="localConfig.companyDescription" placeholder="Describe brevemente qué hace tu empresa." />
              </div>
            </div>
            
            <div class="settings-card" v-show="currentSection === 'producto'">
              <h2><i data-lucide="package"></i> Tu Producto o Servicio</h2>
              <div class="form-group">
                <BaseInput id="productName" label="Nombre del Producto/Servicio" v-model="localConfig.productName" placeholder="Ej: OptiRutas AI" />
              </div>
              <div class="form-group">
                <BaseTextarea id="productFeatures" label="Características Principales (una por línea)" v-model="featuresText" placeholder="- Característica 1\n- Característica 2" />
              </div>
              <div class="form-group">
                <BaseTextarea id="productBenefits" label="Beneficios Clave (uno por línea)" v-model="benefitsText" placeholder="- Beneficio 1\n- Beneficio 2" />
              </div>
              <div class="form-group">
                <BaseTextarea id="productUsp" label="Propuesta Única de Valor" v-model="localConfig.productUsp" placeholder="¿Qué te diferencia de la competencia?" />
              </div>
            </div>
            
            <div class="settings-card" v-show="currentSection === 'tono'">
              <h2><i data-lucide="pen-tool"></i> Estilo y Tono</h2>
              <div class="form-group">
                <label for="communicationTone">Tono de Voz</label>
                <select id="communicationTone" v-model="localConfig.communicationTone">
                  <option>Amigable y Cercano</option>
                  <option>Formal y Corporativo</option>
                  <option>Directo y Técnico</option>
                  <option>Creativo y Vistoso</option>
                </select>
              </div>
              <div class="form-group">
                <BaseInput id="targetAudience" label="Destinatario Principal" v-model="localConfig.targetAudience" placeholder="Ej: Gerentes de Logística, CTOs" />
              </div>
            </div>

            <div class="settings-card" v-show="currentSection === 'marca'">
              <h2><i data-lucide="palette"></i> Identidad de Marca</h2>
              <div class="form-group">
                <label for="companyLogo">Logo de la Empresa</label>
                <div class="logo-uploader">
                  <div v-if="!logoPreviewUrl" class="logo-dropzone">
                    <input type="file" id="companyLogo" @change="handleLogoChange" accept="image/png, image/jpeg, image/svg+xml" ref="logoInput" class="dropzone-input">
                    <div class="dropzone-content">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.25 10.75a.75.75 0 001.5 0V4.636l2.955 3.129a.75.75 0 001.09-1.03l-4.25-4.5a.75.75 0 00-1.09 0l-4.25 4.5a.75.75 0 101.09 1.03L9.25 4.636v6.114zM3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z"></path></svg>
                      <p>Arrastra tu logo aquí o <strong>haz clic para seleccionar</strong></p>
                      <span>PNG, JPG o SVG (max. 2MB)</span>
                    </div>
                  </div>
                  <div v-if="logoPreviewUrl" class="logo-preview">
                    <img :src="logoPreviewUrl" alt="Vista previa del logo">
                    <button @click="removeLogo" class="remove-logo-btn" aria-label="Quitar logo">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"></path></svg>
                    </button>
                  </div>
                </div>
              </div>
              <div class="form-group">
                <label for="brandColor">Color Principal de Marca</label>
                <div class="color-picker-wrapper">
                  <input type="color" id="brandColor" v-model="localConfig.brandColor">
                  <span class="color-value">{{ localConfig.brandColor }}</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <!-- Floating Action Button for Mobile -->
      <div class="fab-container">
        <div v-if="showOnboardingFlow">
          <BaseButton @click="nextStep" v-if="currentSection !== 'marca'" class="fab" variant="primary">
            <i data-lucide="arrow-right"></i>
          </BaseButton>
          <BaseButton @click="handleSave" :disabled="status === 'loading'" v-else class="fab" variant="primary">
            <i data-lucide="save"></i>
          </BaseButton>
        </div>
        <BaseButton v-else @click="handleSave" :disabled="status === 'loading'" class="fab" variant="primary">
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
      currentSection: 'empresa',
      onboardingSteps: ['empresa', 'producto', 'tono', 'marca'],
      logoFile: null,
      logoPreviewUrl: null,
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
    isConfigured() {
      return this.$store.state.account.isConfigured;
    },
    showOnboardingFlow() {
      return this.config && !this.isConfigured;
    },
    featuresText: {
      get() {
        if (!this.localConfig) return '';
        return this.localConfig.productFeatures.join('\n');
      },
      set(value) {
        if (!this.localConfig) return;
        this.localConfig.productFeatures = value.split('\n').filter(l => l.trim() !== '');
      }
    },
    benefitsText: {
      get() {
        if (!this.localConfig) return '';
        return this.localConfig.productBenefits.join('\n');
      },
      set(value) {
        if (!this.localConfig) return;
        this.localConfig.productBenefits = value.split('\n').filter(l => l.trim() !== '');
      }
    }
  },
  methods: {
    updateBodyScroll() {
      if (window.innerWidth > 767) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }
    },
    validateCurrentStep() {
      const requiredFields = {
        empresa: ['companyName', 'companyWebsite', 'companyDescription'],
        producto: ['productName', 'productFeatures', 'productBenefits', 'productUsp'],
        tono: ['targetAudience'],
      };

      const fieldsToCheck = requiredFields[this.currentSection];
      if (!fieldsToCheck) return true;

      for (const field of fieldsToCheck) {
        const value = this.localConfig[field];
        if (!value || (Array.isArray(value) && value.length === 0)) {
          this.toast.error(`Por favor, completá todos los campos para continuar.`);
          return false;
        }
      }
      return true;
    },
    nextStep() {
      if (!this.validateCurrentStep()) {
        return;
      }
      const currentIndex = this.onboardingSteps.indexOf(this.currentSection);
      if (currentIndex < this.onboardingSteps.length - 1) {
        this.currentSection = this.onboardingSteps[currentIndex + 1];
      }
    },
    prevStep() {
      if (this.currentStep > 1) {
        this.currentStep--;
      }
    },
    handleLogoChange(event) {
      const file = event.target.files[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        this.toast.error('El archivo es demasiado grande. El máximo es 2MB.');
        return;
      }
      
      this.logoFile = file;
      this.logoPreviewUrl = URL.createObjectURL(file);
    },
    removeLogo() {
      this.logoFile = null;
      this.logoPreviewUrl = null;
      if (this.$refs.logoInput) {
        this.$refs.logoInput.value = null;
      }
      if (this.localConfig) {
        this.localConfig.companyLogo = '';
      }
    },
    async handleSave() {
      if (this.showOnboardingFlow) {
        if (!this.validateCurrentStep()) return;
      }
      const formData = new FormData();

      Object.keys(this.localConfig).forEach(key => {
        if (key !== 'companyLogo') {
            const value = this.localConfig[key];
            if (Array.isArray(value)) {
              formData.append(key, JSON.stringify(value));
            } else if (value !== null && value !== undefined) {
              formData.append(key, value);
            }
        }
      });

      if (this.logoFile) {
        formData.append('companyLogo', this.logoFile);
      } else if (this.localConfig.companyLogo) {
        formData.append('companyLogo', this.localConfig.companyLogo);
      } else {
        formData.append('companyLogo', '');
      }
      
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
        this.localConfig.productFeatures = this.localConfig.productFeatures || [];
        this.localConfig.productBenefits = this.localConfig.productBenefits || [];
        this.localConfig.brandColor = this.localConfig.brandColor || '#FDE047';

        if (this.config.companyLogo) {
          // Si es una URL completa de S3, la usamos directamente.
          // Si no, es una ruta local antigua (para retrocompatibilidad).
          if (this.config.companyLogo.startsWith('http')) {
            this.logoPreviewUrl = this.config.companyLogo;
          } else {
          const baseUrl = 'http://localhost:3000';
          this.logoPreviewUrl = `${baseUrl}/${this.config.companyLogo.replace(/\\/g, '/')}`;
          }
        } else {
          this.logoPreviewUrl = null;
        }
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
    this.$store.dispatch('account/loadAccountConfig').then(() => {
      if (this.showOnboardingFlow) {
        this.currentSection = 'empresa';
      }
    });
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