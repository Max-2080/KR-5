<template>
  <div class="palette-generator">
    <!-- Заголовок и описание -->
    <div class="generator-header">
      <h2>🎨 Генератор цветовых палитр</h2>
      <p>Создавайте гармоничные цветовые схемы одним кликом</p>
    </div>

    <!-- Управление палитрой -->
    <div class="palette-controls">
      <div class="controls-left">
        <button @click="generateRandomPalette" class="control-button primary">
          🔄 Случайная палитра
        </button>
        
        <div class="color-count-selector">
          <label>Количество цветов:</label>
          <select v-model="colorCount" class="select-input">
            <option value="3">3</option>
            <option value="5" selected>5</option>
            <option value="7">7</option>
          </select>
        </div>
      </div>
      
      <div class="controls-right">
        <div class="format-toggle">
          <label>Формат:</label>
          <div class="toggle-buttons">
            <button 
              @click="colorFormat = 'hex'"
              :class="{ active: colorFormat === 'hex' }"
              class="toggle-button"
            >
              HEX
            </button>
            <button 
              @click="colorFormat = 'rgb'"
              :class="{ active: colorFormat === 'rgb' }"
              class="toggle-button"
            >
              RGB
            </button>
          </div>
        </div>
        
        <button @click="savePalette" class="control-button secondary">
          💾 Сохранить палитру
        </button>
      </div>
    </div>

    <!-- Отображение палитры -->
    <div class="palette-display">
      <div 
        v-for="(color, index) in currentPalette" 
        :key="index"
        class="color-card"
        :style="{ backgroundColor: color.hex }"
        @click="copyToClipboard(color)"
      >
        <div class="color-info" :class="{ 'light-text': isColorLight(color.hex) }">
          <div class="color-value">
            {{ colorFormat === 'hex' ? color.hex : color.rgb }}
          </div>
          <div class="color-actions">
            <button 
              @click.stop="lockColor(index)"
              class="icon-button"
              :title="color.locked ? 'Разблокировать' : 'Заблокировать'"
            >
              {{ color.locked ? '🔒' : '🔓' }}
            </button>
            <span class="copy-indicator" v-if="color.justCopied">✓</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Закрепленные цвета -->
    <div v-if="hasLockedColors" class="locked-colors-section">
      <h3>🔒 Закрепленные цвета</h3>
      <p>Эти цвета сохранятся при генерации новой палитры</p>
      <div class="locked-colors">
        <div 
          v-for="(color, index) in lockedColors"
          :key="index"
          class="locked-color"
          :style="{ backgroundColor: color.hex }"
          @click="unlockColor(color.index)"
        >
          <span class="lock-icon">🔒</span>
        </div>
      </div>
    </div>

    <!-- Уведомление -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

// Реактивные данные
const colorCount = ref(5)
const colorFormat = ref('hex')
const currentPalette = ref([])
const lockedIndices = ref(new Set())

// Уведомления
const notification = ref({
  show: false,
  message: '',
  type: 'success'
})

// Вычисляемые свойства
const lockedColors = computed(() => {
  return currentPalette.value
    .map((color, index) => ({ ...color, index }))
    .filter(color => color.locked)
})

const hasLockedColors = computed(() => {
  return lockedIndices.value.size > 0
})

// Методы
function generateRandomColor() {
  const letters = '0123456789ABCDEF'
  let color = '#'
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)]
  }
  return color
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${r}, ${g}, ${b})`
}

function isColorLight(hexColor) {
  const r = parseInt(hexColor.slice(1, 3), 16)
  const g = parseInt(hexColor.slice(3, 5), 16)
  const b = parseInt(hexColor.slice(5, 7), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 128
}

function generateRandomPalette() {
  const newPalette = []
  
  for (let i = 0; i < colorCount.value; i++) {
    // Если цвет закреплен, сохраняем его
    if (lockedIndices.value.has(i) && currentPalette.value[i]) {
      newPalette.push({ ...currentPalette.value[i] })
    } else {
      const hex = generateRandomColor()
      newPalette.push({
        hex,
        rgb: hexToRgb(hex),
        locked: false,
        justCopied: false
      })
    }
  }
  
  currentPalette.value = newPalette
  saveToLocalStorage()
}

function lockColor(index) {
  const color = currentPalette.value[index]
  color.locked = !color.locked
  
  if (color.locked) {
    lockedIndices.value.add(index)
  } else {
    lockedIndices.value.delete(index)
  }
  
  showNotification(
    color.locked ? 'Цвет закреплен' : 'Цвет разблокирован',
    'info'
  )
}

function unlockColor(index) {
  lockColor(index)
}

async function copyToClipboard(color) {
  const textToCopy = colorFormat.value === 'hex' ? color.hex : color.rgb
  
  try {
    await navigator.clipboard.writeText(textToCopy)
    color.justCopied = true
    
    showNotification(`Скопировано: ${textToCopy}`, 'success')
    
    setTimeout(() => {
      color.justCopied = false
    }, 2000)
  } catch (err) {
    showNotification('Ошибка копирования', 'error')
  }
}

function savePalette() {
  const savedPalettes = JSON.parse(localStorage.getItem('colorPalettes') || '[]')
  const paletteToSave = {
    id: Date.now(),
    name: `Палитра ${new Date().toLocaleDateString('ru-RU')}`,
    colors: currentPalette.value.map(c => c.hex),
    createdAt: new Date().toISOString()
  }
  
  savedPalettes.push(paletteToSave)
  localStorage.setItem('colorPalettes', JSON.stringify(savedPalettes))
  
  showNotification('Палитра сохранена в библиотеку', 'success')
}

function saveToLocalStorage() {
  const palette = {
    colors: currentPalette.value.map(c => c.hex),
    lockedIndices: Array.from(lockedIndices.value),
    colorCount: colorCount.value,
    colorFormat: colorFormat.value
  }
  localStorage.setItem('currentPalette', JSON.stringify(palette))
}

function loadFromLocalStorage() {
  const saved = JSON.parse(localStorage.getItem('currentPalette'))
  
  if (saved) {
    colorCount.value = saved.colorCount || 5
    colorFormat.value = saved.colorFormat || 'hex'
    lockedIndices.value = new Set(saved.lockedIndices || [])
    
    const loadedPalette = saved.colors.map((hex, index) => ({
      hex,
      rgb: hexToRgb(hex),
      locked: lockedIndices.value.has(index),
      justCopied: false
    }))
    
    // Если нужно добавить цвета (при увеличении colorCount)
    while (loadedPalette.length < colorCount.value) {
      const hex = generateRandomColor()
      loadedPalette.push({
        hex,
        rgb: hexToRgb(hex),
        locked: false,
        justCopied: false
      })
    }
    
    currentPalette.value = loadedPalette.slice(0, colorCount.value)
  } else {
    // Первая генерация
    generateRandomPalette()
  }
}

function showNotification(message, type = 'success') {
  notification.value = { show: true, message, type }
  setTimeout(() => {
    notification.value.show = false
  }, 3000)
}

// Хуки жизненного цикла
onMounted(() => {
  loadFromLocalStorage()
})

// Наблюдатели
watch([colorCount, currentPalette], () => {
  saveToLocalStorage()
})

watch(colorFormat, () => {
  saveToLocalStorage()
})
</script>

<style scoped>
.palette-generator {
  max-width: 1000px;
  margin: 0 auto;
  padding: 1rem;
}

.generator-header {
  text-align: center;
  margin-bottom: 2rem;
}

.generator-header h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #334155;
}

.generator-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.palette-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.controls-left, .controls-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.control-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.control-button.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.control-button.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
}

.control-button.secondary {
  background-color: #e2e8f0;
  color: #475569;
}

.control-button.secondary:hover {
  background-color: #cbd5e1;
}

.color-count-selector, .format-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.select-input {
  padding: 0.5rem;
  border: 2px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  font-size: 1rem;
}

.toggle-buttons {
  display: flex;
  background: #e2e8f0;
  border-radius: 6px;
  overflow: hidden;
}

.toggle-button {
  padding: 0.5rem 1rem;
  border: none;
  background: transparent;
  cursor: pointer;
  font-weight: 600;
  color: #64748b;
}

.toggle-button.active {
  background: #475569;
  color: white;
}

.palette-display {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.color-card {
  height: 180px;
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.color-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
}

.color-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

.color-info.light-text {
  background: rgba(255, 255, 255, 0.3);
  color: #1e293b;
}

.color-value {
  font-family: 'Courier New', monospace;
  font-weight: bold;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.color-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.icon-button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.icon-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

.copy-indicator {
  font-weight: bold;
  color: #10b981;
  animation: fadeIn 0.3s;
}

.locked-colors-section {
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.locked-colors-section h3 {
  margin-bottom: 0.5rem;
  color: #334155;
}

.locked-colors-section p {
  color: #64748b;
  margin-bottom: 1rem;
}

.locked-colors {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.locked-color {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  transition: transform 0.2s;
}

.locked-color:hover {
  transform: scale(1.1);
}

.lock-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 1.5rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.notification {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  color: white;
  font-weight: 600;
  animation: slideIn 0.3s ease;
  z-index: 1000;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.notification.success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.notification.info {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.notification.error {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .palette-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .controls-left, .controls-right {
    justify-content: center;
  }
  
  .palette-display {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  
  .color-card {
    height: 150px;
  }
}
</style>