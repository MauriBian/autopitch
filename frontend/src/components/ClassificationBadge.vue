<template>
  <span v-if="classification" :class="['badge', badgeClass]">
    {{ formattedText }}
  </span>
</template>

<script>
export default {
  name: 'ClassificationBadge',
  props: {
    classification: {
      type: String,
      default: null,
    },
  },
  computed: {
    badgeClass() {
      const classes = {
        interesado: 'badge-success',
        pedir_info: 'badge-warning',
        referido: 'badge-info',
        no_interesado: 'badge-danger',
        fuera_de_oficina: 'badge-secondary',
        otro: 'badge-secondary',
      };
      return classes[this.classification] || 'badge-secondary';
    },
    formattedText() {
      if (!this.classification) return '';
      return this.classification.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    },
  },
};
</script>

<style scoped>
.badge {
  display: inline-block;
  padding: 0.3em 0.6em;
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  vertical-align: baseline;
  border-radius: 0.375rem;
}

.badge-success {
  color: #059669;
  background-color: #d1fae5;
}

.badge-warning {
  color: #d97706;
  background-color: #fef3c7;
}

.badge-info {
  color: #2563eb;
  background-color: #dbeafe;
}

.badge-danger {
  color: #dc2626;
  background-color: #fee2e2;
}

.badge-secondary {
  color: #4b5563;
  background-color: #f3f4f6;
}
</style> 