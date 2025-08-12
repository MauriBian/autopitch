<template>
  <div class="input-wrapper">
    <label v-if="label" :for="id" class="label">{{ label }}</label>
    <input
      :id="id"
      :type="type"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      :placeholder="placeholder"
      :required="required"
      class="input"
      :class="inputClass"
    />
  </div>
</template>

<script>
export default {
  name: 'BaseInput',
  props: {
    id: {
      type: String,
      required: true,
    },
    label: String,
    type: {
      type: String,
      default: 'text',
    },
    modelValue: [String, Number],
    placeholder: String,
    required: Boolean,
    variant: {
      type: String,
      default: 'default', // default, solid
    },
  },
  emits: ['update:modelValue'],
  computed: {
    inputClass() {
      return `input--${this.variant}`;
    }
  }
};
</script>

<style scoped>
.input-wrapper {
  width: 100%;
}
.label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--color-heading);
}
.input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background-color: var(--color-background-soft);
  color: var(--color-text);
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.3);
}

/* Solid Variant */
.input--solid {
  background-color: #ffffff;
  color: #111827; /* Un negro no tan puro para mejor legibilidad */
  border-color: var(--color-border-hover);
}
</style> 