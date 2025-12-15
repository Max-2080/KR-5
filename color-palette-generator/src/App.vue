<template>
  <div id="app">
    <header class="app-header">
      <h1>🎨 Vue 3 Генератор цветовых палитр</h1>
      <p>Создавайте, сохраняйте и экспортируйте гармоничные цветовые схемы</p>
    </header>

    <!-- Навигация -->
    <nav class="navigation">
      <button
        @click="currentTab = 'generator'"
        :class="{ active: currentTab === 'generator' }"
        class="nav-button"
      >
        🎨 Генератор
      </button>
      <button
        @click="currentTab = 'library'"
        :class="{ active: currentTab === 'library' }"
        class="nav-button"
      >
        📚 Библиотека
      </button>
      <button
        @click="currentTab = 'preview'"
        :class="{ active: currentTab === 'preview' }"
        class="nav-button"
      >
        👁️ Превью
      </button>
    </nav>

    <!-- Основной контент -->
    <main class="main-content">
      <!-- Компонент генератора палитр -->
      <PaletteGenerator 
        v-if="currentTab === 'generator'" 
        :key="'generator'"
      />
      
      <!-- Компонент библиотеки -->
      <PaletteLibrary 
        v-else-if="currentTab === 'library'" 
        :key="'library'"
      />
      
      <!-- Компонент превью -->
      <PalettePreview 
        v-else-if="currentTab === 'preview'" 
        :key="'preview'"
      />
      
      <!-- Сообщение по умолчанию -->
      <div v-else class="welcome-message">
        <h2>Добро пожаловать!</h2>
        <p>Выберите раздел из навигации выше</p>
      </div>
    </main>

    <footer class="app-footer">
      <p>Vue 3 + Vite • Генератор цветовых палитр • Практика 27</p>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import PaletteGenerator from './components/PaletteGenerator.vue'
import PaletteLibrary from './components/PaletteLibrary.vue'
import PalettePreview from './components/PalettePreview.vue'

const currentTab = ref('generator')
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f8fafc;
  color: #1e293b;
  line-height: 1.6;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Шапка */
.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2.5rem 1rem;
  text-align: center;
}

.app-header h1 {
  margin-bottom: 0.5rem;
  font-size: 2.5rem;
  font-weight: 700;
}

.app-header p {
  opacity: 0.9;
  font-size: 1.1rem;
  max-width: 600px;
  margin: 0 auto;
}

/* Навигация */
.navigation {
  display: flex;
  justify-content: center;
  gap: 1rem;
  padding: 1.5rem;
  background-color: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  flex-wrap: wrap;
}

.nav-button {
  padding: 0.75rem 1.5rem;
  border: 2px solid #667eea;
  background-color: transparent;
  color: #667eea;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-button:hover {
  background-color: #667eea;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.nav-button.active {
  background-color: #667eea;
  color: white;
}

/* Основное содержимое */
.main-content {
  flex: 1;
  padding: 2rem 1rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.welcome-message {
  text-align: center;
  padding: 4rem 2rem;
  color: #64748b;
}

.welcome-message h2 {
  margin-bottom: 1rem;
  color: #334155;
}

/* Подвал */
.app-footer {
  background-color: #1e293b;
  color: #cbd5e1;
  text-align: center;
  padding: 1.5rem;
  margin-top: auto;
  font-size: 0.9rem;
}

/* Адаптивность */
@media (max-width: 768px) {
  .app-header h1 {
    font-size: 2rem;
  }
  
  .navigation {
    padding: 1rem;
    gap: 0.5rem;
  }
  
  .nav-button {
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }
  
  .main-content {
    padding: 1rem;
  }
}
</style>