<template>
  <div class="skeleton-card">
    <div class="skeleton-icon"></div>
    <div class="skeleton-content">
      <div class="skeleton-line title"></div>
      <div class="skeleton-line stat"></div>
    </div>
  </div>
</template>

<style scoped>
@keyframes pulse-bg {
  0% { background-color: #f3f4f6; }
  50% { background-color: #e5e7eb; }
  100% { background-color: #f3f4f6; }
}

.skeleton-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid #E5E7EB;
}

.skeleton-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  animation: pulse-bg 1.5s infinite ease-in-out;
  flex-shrink: 0;
}

.skeleton-content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.skeleton-line {
  animation: pulse-bg 1.5s infinite ease-in-out;
  border-radius: 4px;
}

.skeleton-line.title {
  height: 0.9rem;
  width: 70%;
  margin-bottom: 0.5rem;
}

.skeleton-line.stat {
  height: 1.75rem;
  width: 40%;
}
</style> 