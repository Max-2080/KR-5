<template>
  <div class="palette-library">
    <div class="library-header">
      <h2>📚 Библиотека палитр</h2>
      <p>Ваши сохраненные цветовые схемы</p>
    </div>

    <div v-if="savedPalettes.length === 0" class="empty-library">
      <div class="empty-icon">🎨</div>
      <h3>Библиотека пуста</h3>
      <p>Сохраните палитры в разделе "Генератор" чтобы они появились здесь</p>
    </div>

    <div v-else class="palettes-grid">
      <div 
        v-for="palette in savedPalettes" 
        :key="palette.id"
        class="palette-card"
      >
        <div class="palette-header">
          <h3>{{ palette.name }}</h3>
          <button 
            @click="deletePalette(palette.id)"
            class="delete-button"
            title="Удалить палитру"
          >
            🗑️
          </button>
        </div>
        
        <div class="palette-colors">
          <div 
            v-for="(color, index) in palette.colors" 
            :key="index"
            class="library-color"
            :style="{ backgroundColor: color }"
            @click="copyColor(color)"
          >
            <span class="color-hex">{{ color }}</span>
          </div>
        </div>
        
        <div class="palette-footer">
          <span class="palette-date">
            {{ formatDate(palette.createdAt) }}
          </span>
          <button 
            @click="loadPalette(palette)"
            class="load-button"
          >
            Загрузить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const savedPalettes = ref([])

function loadPalettes() {
  const palettes = JSON.parse(localStorage.getItem('colorPalettes') || '[]')
  savedPalettes.value = palettes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

function deletePalette(id) {
  if (confirm('Удалить эту палитру?')) {
    const updatedPalettes = savedPalettes.value.filter(p => p.id !== id)
    savedPalettes.value = updatedPalettes
    localStorage.setItem('colorPalettes', JSON.stringify(updatedPalettes))
  }
}

async function copyColor(color) {
  try {
    await navigator.clipboard.writeText(color)
    alert(`Цвет ${color} скопирован!`)
  } catch (err) {
    alert('Ошибка копирования')
  }
}

function loadPalette(palette) {
  // Переключаемся на вкладку генератора с загруженной палитрой
  localStorage.setItem('paletteToLoad', JSON.stringify(palette))
  window.dispatchEvent(new CustomEvent('loadPalette', { detail: palette }))
  alert(`Палитра "${palette.name}" загружена в генератор!`)
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

onMounted(() => {
  loadPalettes()
})
</script>

<style scoped>
.palette-library {
  max-width: 1000px;
  margin: 0 auto;
  padding: 1rem;
}

.library-header {
  text-align: center;
  margin-bottom: 2rem;
}

.library-header h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #334155;
}

.library-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.empty-library {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-library h3 {
  margin-bottom: 0.5rem;
  color: #334155;
}

.empty-library p {
  color: #64748b;
  max-width: 400px;
  margin: 0 auto;
}

.palettes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.palette-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.palette-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
}

.palette-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.palette-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #334155;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.delete-button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.delete-button:hover {
  background-color: #fee2e2;
  color: #dc2626;
}

.palette-colors {
  display: flex;
  height: 120px;
}

.library-color {
  flex: 1;
  position: relative;
  cursor: pointer;
  transition: flex-grow 0.3s ease;
}

.library-color:hover {
  flex-grow: 1.5;
  z-index: 1;
}

.color-hex {
  position: absolute;
  bottom: 0.5rem;
  left: 0;
  right: 0;
  text-align: center;
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  padding: 0.25rem;
  background: rgba(0, 0, 0, 0.4);
}

.palette-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid #e2e8f0;
}

.palette-date {
  font-size: 0.85rem;
  color: #64748b;
}

.load-button {
  padding: 0.5rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  transition: background-color 0.2s;
}

.load-button:hover {
  background-color: #2563eb;
}

@media (max-width: 768px) {
  .palettes-grid {
    grid-template-columns: 1fr;
  }
  
  .library-header h2 {
    font-size: 1.75rem;
  }
}
</style>