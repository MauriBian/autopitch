<template>
  <div class="dropdown-wrapper" ref="wrapper">
    <div class="trigger" @click="toggle">
      <slot name="trigger"></slot>
    </div>
    <transition name="dropdown-fade">
      <div v-if="isOpen" class="dropdown-content" :style="contentStyle">
        <slot></slot>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';

export default {
  name: 'DropdownMenu',
  props: {
    align: {
      type: String,
      default: 'right', // 'left' or 'right'
    },
    width: {
      type: String,
      default: 'auto',
    }
  },
  setup(props) {
    const isOpen = ref(false);
    const wrapper = ref(null);

    const toggle = () => {
      isOpen.value = !isOpen.value;
    };

    const close = () => {
      isOpen.value = false;
    };

    const handleClickOutside = (event) => {
      if (wrapper.value && !wrapper.value.contains(event.target)) {
        close();
      }
    };

    onMounted(() => {
      document.addEventListener('click', handleClickOutside);
    });

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside);
    });

    const contentStyle = computed(() => ({
      width: props.width,
      [props.align]: '0',
    }));

    return {
      isOpen,
      wrapper,
      toggle,
      close,
      contentStyle,
    };
  }
}
</script>

<style scoped>
.dropdown-wrapper {
  position: relative;
  display: inline-block;
}

.dropdown-content {
  position: absolute;
  top: calc(100% + 8px);
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border: 1px solid #e5e7eb;
  padding: 0.5rem;
  z-index: 50;
  min-width: 180px;
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style> 