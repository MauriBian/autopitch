<template>
  <tr>
    <td><div class="skeleton-line cell" style="width: 20px;"></div></td>
    <td><div class="skeleton-line cell" style="width: 40px; margin: 0 auto;"></div></td>
    <td><div class="skeleton-line cell" style="width: 120px;"></div></td>
    <td><div class="skeleton-line cell" style="width: 150px;"></div></td>
    <td><div class="skeleton-line cell" style="width: 250px;"></div></td>
    <td><div class="skeleton-line cell" style="width: 100px;"></div></td>
  </tr>
</template>

<style scoped>
@keyframes pulse-bg {
  0% { background-color: #f3f4f6; }
  50% { background-color: #e5e7eb; }
  100% { background-color: #f3f4f6; }
}

.skeleton-line.cell {
  width: 100%;
  height: 1.2rem;
  animation: pulse-bg 1.5s infinite ease-in-out;
  border-radius: 4px;
}
</style> 