<template>
  <div 
    class="badge" 
    :class="{ 'is-locked': !isUnlocked }"
    :title="isUnlocked ? achievement.description : 'Logro bloqueado'"
  >
    <i class="badge-icon" :data-lucide="achievement.icon"></i>
    <span class="badge-name">{{ achievement.name }}</span>
    <div v-if="!isUnlocked" class="lock-overlay">
      <i data-lucide="lock"></i>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    achievement: {
      type: Object,
      required: true,
    },
    isUnlocked: {
      type: Boolean,
      required: true,
    }
  },
};
</script>

<style scoped>
.badge {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 110px;
  height: 110px;
  padding: 0.5rem;
  background-color: #fefce8; /* Light yellow for unlocked */
  border: 1px solid #fde047;
  border-radius: 12px;
  text-align: center;
  gap: 0.5rem;
  transition: all 0.2s ease-in-out;
}

.badge.is-locked {
  background-color: #f9fafb;
  border-color: #e5e7eb;
  color: #9ca3af;
}

.badge.is-locked .badge-icon {
  opacity: 0.4;
}

.badge.is-locked .badge-name {
  color: #9ca3af;
}

.badge-icon {
  width: 36px;
  height: 36px;
  color: #f59e0b; /* Amber color */
  transition: opacity 0.2s ease-in-out;
}

.badge-name {
  font-size: 0.8rem;
  font-weight: 500;
  color: #4b5563;
  line-height: 1.3;
}

.lock-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 12px;
}

.lock-overlay i {
  color: #4b5563;
  width: 28px;
  height: 28px;
}
</style> 