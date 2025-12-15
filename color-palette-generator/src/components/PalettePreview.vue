<template>
  <div class="palette-preview">
    <div class="preview-header">
      <h2>👁️ Превью палитры</h2>
      <p>Посмотрите как ваша палитра выглядит в интерфейсе</p>
    </div>

    <!-- Переключатель темы -->
    <div class="theme-toggle">
      <label>Тема:</label>
      <div class="toggle-buttons">
        <button 
          @click="theme = 'light'"
          :class="{ active: theme === 'light' }"
          class="theme-button"
        >
          ☀️ Светлая
        </button>
        <button 
          @click="theme = 'dark'"
          :class="{ active: theme === 'dark' }"
          class="theme-button"
        >
          🌙 Тёмная
        </button>
      </div>
    </div>

    <!-- Mockup интерфейса -->
    <div class="interface-mockup" :class="theme">
      <!-- Шапка -->
      <div class="mockup-header" :style="{ backgroundColor: colors[0] || '#667eea' }">
        <div class="header-content">
          <h3 class="mockup-title">Приложение</h3>
          <div class="mockup-nav">
            <span class="nav-item">Главная</span>
            <span class="nav-item">О нас</span>
            <span class="nav-item">Контакты</span>
          </div>
        </div>
      </div>

      <!-- Основной контент -->
      <div class="mockup-content">
        <!-- Карточка -->
        <div class="mockup-card" :style="{ backgroundColor: colors[1] || '#ffffff' }">
          <div class="card-header">
            <h4>Карточка продукта</h4>
            <span class="card-badge" :style="{ backgroundColor: colors[3] || '#10b981' }">
              Новинка
            </span>
          </div>
          <p class="card-text">
            Это пример карточки с использованием цветов из вашей палитры
          </p>
          <button class="mockup-button primary" :style="{ backgroundColor: colors[2] || '#3b82f6' }">
            Подробнее
          </button>
        </div>

        <!-- Кнопки -->
        <div class="mockup-buttons">
          <button class="mockup-button" :style="{ backgroundColor: colors[2] || '#3b82f6' }">
            Основная кнопка
          </button>
          <button class="mockup-button secondary" :style="{ 
            backgroundColor: 'transparent',
            borderColor: colors[2] || '#3b82f6',
            color: colors[2] || '#3b82f6'
          }">
            Вторичная кнопка
          </button>
        </div>

        <!-- Форма -->
        <div class="mockup-form" :style="{ backgroundColor: colors[1] || '#ffffff' }">
          <h4>Контактная форма</h4>
          <div class="form-group">
            <label>Имя</label>
            <input type="text" class="mockup-input" placeholder="Введите ваше имя">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" class="mockup-input" placeholder="email@example.com">
          </div>
          <button class="mockup-button submit" :style="{ backgroundColor: colors[3] || '#10b981' }">
            Отправить
          </button>
        </div>
      </div>
    </div>

    <!-- Информация о цветах -->
    <div class="colors-info">
      <h3>Используемые цвета:</h3>
      <div class="colors-grid">
        <div 
          v-for="(color, index) in colors" 
          :key="index"
          class="color-sample"
          :style="{ backgroundColor: color }"
        >
          <span class="color-index">Цвет {{ index + 1 }}</span>
          <span class="color-value">{{ color || '#000000' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const theme = ref('light')
const colors = ref(Array(5).fill(''))

function loadCurrentPalette() {
  const saved = JSON.parse(localStorage.getItem('currentPalette'))
  if (saved && saved.colors) {
    colors.value = saved.colors
  } else {
    // Цвета по умолчанию
    colors.value = ['#667eea', '#ffffff', '#3b82f6', '#10b981', '#f59e0b']
  }
}

onMounted(() => {
  loadCurrentPalette()
})
</script>

<style scoped>
.palette-preview {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem;
}

.preview-header {
  text-align: center;
  margin-bottom: 2rem;
}

.preview-header h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #334155;
}

.preview-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.theme-toggle {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.theme-toggle label {
  font-weight: 600;
  color: #475569;
}

.toggle-buttons {
  display: flex;
  background: #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.theme-button {
  padding: 0.75rem 1.5rem;
  border: none;
  background: transparent;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  transition: all 0.3s ease;
}

.theme-button.active {
  background: #475569;
  color: white;
}

.interface-mockup {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  transition: all 0.3s ease;
}

.interface-mockup.light {
  background-color: #f8fafc;
}

.interface-mockup.dark {
  background-color: #1e293b;
}

.mockup-header {
  padding: 1.5rem 2rem;
  color: white;
}

.header-content {
  max-width: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.mockup-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.mockup-nav {
  display: flex;
  gap: 2rem;
}

.nav-item {
  cursor: pointer;
  font-weight: 500;
  opacity: 0.9;
  transition: opacity 0.2s;
}

.nav-item:hover {
  opacity: 1;
}

.mockup-content {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.mockup-card {
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-header h4 {
  margin: 0;
  font-size: 1.25rem;
  color: #1e293b;
}

.interface-mockup.dark .card-header h4 {
  color: #f1f5f9;
}

.card-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
}

.card-text {
  margin-bottom: 1.5rem;
  color: #64748b;
  line-height: 1.6;
}

.mockup-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.mockup-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.mockup-button:hover {
  transform: translateY(-2px);
  opacity: 0.9;
}

.mockup-button.secondary {
  background: transparent;
  border: 2px solid;
}

.mockup-form {
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.mockup-form h4 {
  margin: 0 0 1.5rem 0;
  font-size: 1.25rem;
  color: #1e293b;
}

.interface-mockup.dark .mockup-form h4 {
  color: #f1f5f9;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #475569;
}

.interface-mockup.dark .form-group label {
  color: #cbd5e1;
}

.mockup-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #cbd5e1;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.interface-mockup.dark .mockup-input {
  background-color: #334155;
  border-color: #475569;
  color: #f1f5f9;
}

.mockup-input:focus {
  outline: none;
  border-color: #3b82f6;
}

.mockup-button.submit {
  margin-top: 1rem;
}

.colors-info {
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.colors-info h3 {
  margin-bottom: 1.5rem;
  color: #334155;
}

.colors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.color-sample {
  height: 100px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.color-index, .color-value {
  position: absolute;
  left: 0;
  right: 0;
  text-align: center;
  color: white;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  padding: 0.25rem;
}

.color-index {
  top: 0.5rem;
  font-size: 0.9rem;
}

.color-value {
  bottom: 0.5rem;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .interface-mockup {
    border-radius: 12px;
  }
  
  .mockup-header {
    padding: 1rem;
  }
  
  .mockup-nav {
    gap: 1rem;
  }
  
  .mockup-content {
    padding: 1rem;
  }
  
  .colors-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>