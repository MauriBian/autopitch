<template>
  <div class="form-group">
    <label v-if="label" :for="id">{{ label }}</label>
    <textarea
      :id="id"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      :placeholder="placeholder"
      :required="required"
      :rows="rows"
      class="base-textarea"
      :class="textareaClass"
    ></textarea>
  </div>
</template>

<script>
export default {
  name: 'BaseTextarea',
  props: {
    id: { type: String, required: true },
    label: { type: String },
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: '' },
    required: { type: Boolean, default: false },
    rows: { type: [Number, String], default: 4 },
    variant: {
      type: String,
      default: 'default', // default, solid
    },
  },
  emits: ['update:modelValue'],
  computed: {
    textareaClass() {
      return `textarea--${this.variant}`;
    }
  }
};
</script>

<style scoped>
.form-group {
  margin-bottom: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: var(--color-heading);
}

.base-textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background-color: var(--color-background-soft);
  color: var(--color-text);
  font-family: inherit;
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
  flex-grow: 1; /* Permite que el textarea crezca */
  resize: none; /* Deshabilitamos el resize manual para un layout predecible */
}

.base-textarea:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-mute);
}

.textarea--solid {
  background-color: #ffffff;
  color: #111827;
  border-color: var(--color-border-hover);
}
</style> 