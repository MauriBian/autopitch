<template>
  <div class="dashboard-wrapper">
    <header class="dashboard-header">
      <h2>{{ welcomeMessage }}</h2>
      <p>Un resumen de tu actividad y resultados.</p>
    </header>
    
    <div class="assistant-intro">
      <div class="assistant-icon">🤖</div>
      <div class="assistant-text">
        <h3>Conocé a Pitch, tu asistente personal</h3>
        <p>
          Pitch está siempre listo para ayudarte. Pedile que genere mails, que cargue contactos o que de unos tips de venta.
        </p>
        <p>
          Hacé click en la burbuja de abajo a la derecha para empezar a chatear con él.
        </p>
        <p class="joke">
          Pensalo como un Minion, pero para tus mails... y con mejor gramática.
        </p>
      </div>
    </div>
    
    <div v-if="status === 'loading'" class="loading-state">
      <div class="stats-grid">
        <SkeletonCard v-for="n in 6" :key="n" />
      </div>
      <div class="skeleton-chart-container">
        <div class="skeleton-chart-bar" v-for="n in 7" :key="n" :style="{ height: `${Math.random() * 80 + 15}%` }"></div>
      </div>
    </div>

    <div v-if="status === 'success'">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="card-icon" style="background-color: #E0F2FE;"><IconUsers style="color: #0EA5E9;" /></div>
          <div class="card-content">
            <p class="card-title">Contactos Totales</p>
            <p class="card-stat">{{ animatedStats.contactCount }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="card-icon" style="background-color: #E0F2FE;"><IconMail style="color: #0EA5E9;" /></div>
          <div class="card-content">
            <p class="card-title">Mails Enviados</p>
            <p class="card-stat">{{ animatedStats.sentEmailCount }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="card-icon" style="background-color: #D1FAE5;"><IconMailOpen style="color: #10B981;" /></div>
          <div class="card-content">
            <p class="card-title">Mails Abiertos</p>
            <p class="card-stat">{{ animatedStats.openedEmailCount }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="card-icon" style="background-color: #D1FAE5;"><IconTrendingUp style="color: #10B981;" /></div>
          <div class="card-content">
            <p class="card-title">Tasa de Apertura</p>
            <p class="card-stat">{{ animatedStats.openRate.toFixed(1) }}%</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="card-icon" style="background-color: #FEF3C7;"><IconPieChart style="color: #FBBF24;" /></div>
          <div class="card-content">
            <p class="card-title">Tasa de Contacto</p>
            <p class="card-stat">{{ animatedStats.conversionRate.toFixed(1) }}%</p>
          </div>
        </div>
        <div class="stat-card" v-if="stats.mostContactedContact">
          <div class="card-icon" style="background-color: #FFEDD5;"><IconStar style="color: #FB923C;" /></div>
          <div class="card-content">
            <p class="card-title">Más Contactado</p>
            <p class="card-stat-small">{{ stats.mostContactedContact.name }} ({{ stats.mostContactedContact.count }})</p>
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="status === 'error'" class="error-state">
      <p>Hubo un error al cargar las estadísticas. Por favor, intenta de nuevo.</p>
    </div>

    <div class="chart-container" v-if="status === 'success' && stats.emailActivity && stats.emailActivity.length > 0">
      <div class="chart-header">
        <h3>Actividad de Envíos</h3>
        <p>Últimos 7 días</p>
      </div>
      <div class="chart">
        <div class="chart-bar-wrapper" v-for="activity in stats.emailActivity" :key="activity.date">
          <div class="chart-bar" :style="{ height: getBarHeight(activity.count) }">
            <span class="tooltip">{{ activity.count }} enviados</span>
          </div>
          <span class="chart-label">{{ formatDate(activity.date) }}</span>
        </div>
      </div>
    </div>

    <div v-if="status === 'success' && achievementsWithStatus.length > 0" class="achievements-section">
      <h3 class="section-title">Mis Logros</h3>
      <div class="badges-container">
        <AchievementBadge 
          v-for="achievement in achievementsWithStatus" 
          :key="achievement._id" 
          :achievement="achievement"
          :is-unlocked="achievement.isUnlocked"
        />
      </div>
    </div>
    
    <AchievementUnlockedModal 
      v-if="showNewAchievementModal"
      :achievement="newestAchievement"
      @close="showNewAchievementModal = false"
    />
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';
import BaseSpinner from '../components/BaseSpinner.vue';
import IconUsers from '../components/IconUsers.vue';
import IconMail from '../components/IconMail.vue';
import IconPieChart from '../components/IconPieChart.vue';
import IconStar from '../components/IconStar.vue';
import IconMailOpen from '../components/IconMailOpen.vue';
import IconTrendingUp from '../components/IconTrendingUp.vue';
import SkeletonCard from '../components/SkeletonCard.vue';
import AchievementBadge from '../components/AchievementBadge.vue';
import AchievementUnlockedModal from '../components/AchievementUnlockedModal.vue';
import confetti from 'canvas-confetti';
import { createIcons, icons } from 'lucide';

export default {
  name: 'Dashboard',
  components: {
    BaseSpinner,
    IconUsers,
    IconMail,
    IconPieChart,
    IconStar,
    IconMailOpen,
    IconTrendingUp,
    SkeletonCard,
    AchievementBadge,
    AchievementUnlockedModal
  },
  data() {
    return {
      animatedStats: {
        contactCount: 0,
        sentEmailCount: 0,
        openedEmailCount: 0,
        openRate: 0,
        conversionRate: 0,
      },
      showNewAchievementModal: false,
      newestAchievement: null,
    }
  },
  computed: {
    ...mapGetters({
      stats: 'dashboard/getStats',
      gamification: 'dashboard/getGamification',
      status: 'dashboard/status',
    }),
    welcomeMessage() {
      const hour = new Date().getHours();
      if (hour < 12) return '¡Buen día!';
      if (hour < 18) return '¡Buenas tardes!';
      return '¡Buenas noches!';
    },
    achievementsWithStatus() {
      if (!this.gamification.allAchievements) return [];
      
      const unlockedKeys = new Set(this.gamification.unlockedAchievements.map(a => a.key));
      
      return this.gamification.allAchievements
        .map(ach => ({
          ...ach,
          isUnlocked: unlockedKeys.has(ach.key)
        }))
        .sort((a, b) => {
          // Ordenar: desbloqueados primero, luego por nombre
          if (a.isUnlocked && !b.isUnlocked) return -1;
          if (!a.isUnlocked && b.isUnlocked) return 1;
          return a.name.localeCompare(b.name);
        });
    }
  },
  methods: {
    ...mapActions({
      fetchStats: 'dashboard/fetchDashboardStats',
    }),
    getMaxActivity() {
      if (!this.stats.emailActivity || this.stats.emailActivity.length === 0) {
        return 1; // Avoid division by zero
      }
      return Math.max(...this.stats.emailActivity.map(a => a.count), 1);
    },
    getBarHeight(count) {
      const max = this.getMaxActivity();
      const height = (count / max) * 100;
      return `${Math.max(height, 5)}%`; // Minimum height for visibility
    },
    formatDate(dateString) {
      const date = new Date(dateString);
      const day = date.getUTCDate();
      const month = date.getUTCMonth() + 1;
      const dayName = date.toLocaleDateString('es-ES', { weekday: 'short', timeZone: 'UTC' });
      return `${dayName.charAt(0).toUpperCase()}${dayName.slice(1,3)}`;
    },
    animateValue(start, end, duration, key) {
      if (start === end) return;
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        this.animatedStats[key] = value;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          // Aseguramos que el valor final sea exacto
          this.animatedStats[key] = end;
        }
      };
      window.requestAnimationFrame(step);
    },
    animateAllStats() {
      const duration = 1500; // 1.5 segundos para la animación
      for (const key in this.stats) {
        if (this.animatedStats.hasOwnProperty(key)) {
          this.animateValue(0, this.stats[key], duration, key);
        }
      }
    },
    showConfetti() {
      confetti({
        particleCount: 150,
        spread: 120,
        origin: { y: 0.6 }
      });
    },
    updateLucideIcons() {
      this.$nextTick(() => {
        createIcons({ icons });
      });
    }
  },
  watch: {
    status(newStatus) {
      if (newStatus === 'success') {
        this.$nextTick(() => {
          this.animateAllStats();
          this.updateLucideIcons();
          
          if (this.gamification.newlyUnlocked.length > 0) {
            this.newestAchievement = this.gamification.newlyUnlocked[0];
            this.showNewAchievementModal = true;
            this.showConfetti();
          }
        });
      }
    }
  },
  created() {
    this.fetchStats();
  },
}
</script>

<style scoped>
:root {
  --color-primary: #FFD700;
  --color-secondary: #FCE7F3;
}

.dashboard-wrapper {
  padding: 2rem 2.5rem;
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.dashboard-header {
  margin-bottom: 2.5rem;
}

.dashboard-header h2 {
  font-size: 2.2rem;
  font-weight: 800;
  color: #111827;
}

.dashboard-header p {
  font-size: 1rem;
  color: #6B7280;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid #E5E7EB;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-content {
  line-height: 1.2;
}

.card-title {
  font-size: 0.9rem;
  color: #6B7280;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.card-stat {
  font-size: 1.75rem;
  font-weight: 700;
  color: #111827;
}

.card-stat-small {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1F2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 150px;
}

.chart-container {
  margin-top: 3rem;
  background-color: #fff;
  border-radius: 12px;
  padding: 2rem;
  border: 1px solid #E5E7EB;
}

.chart-header {
  margin-bottom: 2rem;
}

.chart-header h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
}

.chart-header p {
  color: #6B7280;
}

.chart {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 200px;
}

.chart-bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
  height: 100%;
  justify-content: flex-end;
}

.chart-bar {
  width: 40px;
  background-color: var(--color-primary);
  border-radius: 8px 8px 0 0;
  transition: all 0.3s ease-in-out;
  position: relative;
  cursor: pointer;
}

.chart-bar:hover {
  background-color: #FBBF24; /* Darker shade of primary */
}

.chart-bar:hover .tooltip {
  opacity: 1;
  transform: translateY(-5px);
}

.tooltip {
  opacity: 0;
  position: absolute;
  top: -35px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #1F2937;
  color: #fff;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
  pointer-events: none;
  transition: all 0.2s ease-in-out;
}

.tooltip::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  margin-left: -5px;
  border-width: 5px;
  border-style: solid;
  border-color: #1F2937 transparent transparent transparent;
}

.chart-label {
  margin-top: 12px;
  font-size: 0.8rem;
  font-weight: 500;
  color: #6B7280;
}

.loading-state {
  display: block;
  padding: 0;
}

.skeleton-chart-container {
  margin-top: 3rem;
  background-color: #fff;
  border-radius: 12px;
  padding: 2rem;
  border: 1px solid #E5E7EB;
  height: 320px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.skeleton-chart-bar {
  width: 40px;
  background-color: #f3f4f6;
  border-radius: 8px 8px 0 0;
  animation: pulse-bg 1.5s infinite ease-in-out;
  flex: 1;
  margin: 0 0.5rem;
}

@keyframes pulse-bg {
  0% { background-color: #f3f4f6; }
  50% { background-color: #e5e7eb; }
  100% { background-color: #f3f4f6; }
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  text-align: center;
  color: #6B7280;
  font-size: 1rem;
}

.loading-state p {
  margin-top: 1rem;
}

.achievements-section {
  margin-top: 3rem;
  background-color: #fff;
  border-radius: 12px;
  padding: 2rem;
  border: 1px solid #E5E7EB;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1.5rem;
}

.badges-container {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.assistant-intro {
  background-color: #fefce8; /* Light yellow, minion-like */
  border: 1px solid #fef08a;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 2.5rem;
  animation: fadeIn 0.5s ease-out 0.2s;
  animation-fill-mode: backwards;
}

.assistant-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.assistant-text h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #422006;
  margin-bottom: 0.5rem;
}

.assistant-text p {
  color: #78350f;
  line-height: 1.6;
  margin-bottom: 0.5rem;
}

.assistant-text p:last-child {
  margin-bottom: 0;
}

.assistant-text .joke {
  font-style: italic;
  margin-top: 0.75rem;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .dashboard-wrapper {
    padding: 1.5rem;
  }
  .chart-bar {
    width: 25px;
  }
  .assistant-intro {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }
}
</style> 