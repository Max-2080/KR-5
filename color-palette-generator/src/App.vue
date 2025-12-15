<template>
  <div id="app">
    <header class="app-header">
      <h1>🎨 Vue 3 Генератор цветовых палитр</h1>
      <p>Создавайте, анализируйте и экспортируйте гармоничные цветовые схемы</p>
    </header>

    <!-- Навигация с Vue Router -->
    <nav class="main-nav">
      <router-link to="/" class="nav-link">
        🏠 Главная
      </router-link>
      <router-link to="/generator" class="nav-link">
        🎨 Генератор
      </router-link>
      <router-link to="/accessibility" class="nav-link">
        👁️ Анализ доступности
      </router-link>
      <router-link to="/exporter" class="nav-link">
        📤 Экспорт
      </router-link>
      <router-link to="/library" class="nav-link">
        📚 Библиотека
      </router-link>
    </nav>

    <!-- Отображение активного компонента -->
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <footer class="app-footer">
      <p>Vue 3 + Vite • Генератор цветовых палитр • Практика 27-28</p>
      <p class="footer-links">
        <router-link to="/" class="footer-link">Главная</router-link> •
        <router-link to="/generator" class="footer-link">Генератор</router-link> •
        <router-link to="/accessibility" class="footer-link">Анализ</router-link> •
        <router-link to="/exporter" class="footer-link">Экспорт</router-link> •
        <router-link to="/library" class="footer-link">Библиотека</router-link>
      </p>
    </footer>
  </div>
</template>

<script setup>
// Логика App.vue
</script>

<style>
/* Добавляем стили для Vue Router */
.nav-link {
  color: #475569;
  text-decoration: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-link:hover {
  background-color: #f1f5f9;
  color: #3b82f6;
}

.nav-link.router-link-active {
  background-color: #3b82f6;
  color: white;
}

/* Анимации переходов */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Остальные стили остаются прежними */
</style>