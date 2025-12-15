<template>
  <div class="home-view">
    <div class="hero-section">
      <h2>Добро пожаловать в Генератор цветовых палитр!</h2>
      <p class="hero-description">
        Мощный инструмент для создания, анализа и экспорта гармоничных цветовых схем. 
        Идеально для дизайнеров, разработчиков и всех, кто работает с визуальным контентом.
      </p>
    </div>

    <div class="features-grid">
      <router-link to="/generator" class="feature-card">
        <div class="feature-icon">🎨</div>
        <h3>Генератор палитр</h3>
        <p>Создавайте случайные, аналогичные, монохромные и комплементарные палитры</p>
      </router-link>

      <router-link to="/accessibility" class="feature-card">
        <div class="feature-icon">👁️</div>
        <h3>Анализ доступности</h3>
        <p>Проверяйте контрастность по стандартам WCAG и тестируйте читаемость</p>
      </router-link>

      <router-link to="/exporter" class="feature-card">
        <div class="feature-icon">📤</div>
        <h3>Экспорт</h3>
        <p>Экспортируйте цвета в CSS, SCSS, Tailwind, JSON и другие форматы</p>
      </router-link>

      <router-link to="/library" class="feature-card">
        <div class="feature-icon">📚</div>
        <h3>Библиотека</h3>
        <p>Сохраняйте, организуйте и управляйте вашими любимыми палитрами</p>
      </router-link>
    </div>

    <div class="quick-start">
      <h3>🚀 Быстрый старт</h3>
      <div class="quick-actions">
        <button @click="generateRandomPalette" class="quick-button">
          🎲 Случайная палитра
        </button>
        <button @click="openAccessibility" class="quick-button">
          👁️ Проверить доступность
        </button>
        <button @click="openExporter" class="quick-button">
          📤 Экспортировать
        </button>
      </div>
    </div>

    <div class="recent-palettes" v-if="recentPalettes.length > 0">
      <h3>🕐 Недавние палитры</h3>
      <div class="palettes-grid">
        <div 
          v-for="palette in recentPalettes" 
          :key="palette.id"
          class="recent-palette"
          @click="loadPalette(palette)"
        >
          <div class="palette-colors">
            <div 
              v-for="color in palette.colors" 
              :key="color"
              class="palette-color"
              :style="{ backgroundColor: color }"
            ></div>
          </div>
          <p class="palette-name">{{ palette.name }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'

const router = useRouter()
const recentPalettes = ref([])

function generateRandomPalette() {
  router.push('/generator')
}

function openAccessibility() {
  router.push('/accessibility')
}

function openExporter() {
  router.push('/exporter')
}

function loadPalette(palette) {
  localStorage.setItem('paletteToLoad', JSON.stringify(palette))
  router.push('/generator')
}

onMounted(() => {
  const palettes = JSON.parse(localStorage.getItem('colorPalettes') || '[]')
  recentPalettes.value = palettes.slice(-4).reverse()
})
</script>

<style scoped>
.home-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
}

.hero-section {
  text-align: center;
  margin-bottom: 3rem;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px;
}

.hero-section h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.hero-description {
  font-size: 1.2rem;
  max-width: 800px;
  margin: 0 auto;
  opacity: 0.9;
  line-height: 1.6;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.feature-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  text-decoration: none;
  color: inherit;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 2px solid transparent;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
  border-color: #3b82f6;
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  margin-bottom: 0.5rem;
  color: #1e293b;
}

.feature-card p {
  color: #64748b;
  line-height: 1.5;
}

.quick-start {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 3rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.quick-start h3 {
  margin-bottom: 1.5rem;
  text-align: center;
}

.quick-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.quick-button {
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.quick-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(59, 130, 246, 0.3);
}

.recent-palettes {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.recent-palettes h3 {
  margin-bottom: 1.5rem;
  text-align: center;
}

.palettes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.recent-palette {
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  border-radius: 8px;
  overflow: hidden;
}

.recent-palette:hover {
  transform: scale(1.05);
  border-color: #3b82f6;
}

.palette-colors {
  display: flex;
  height: 100px;
}

.palette-color {
  flex: 1;
}

.palette-name {
  text-align: center;
  padding: 0.5rem;
  font-weight: 600;
  color: #475569;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .hero-section h2 {
    font-size: 2rem;
  }
  
  .hero-description {
    font-size: 1rem;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions {
    flex-direction: column;
  }
}
</style>