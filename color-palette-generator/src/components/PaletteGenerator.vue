<template>
  <div class="palette-generator">
    <!-- Заголовок и описание -->
    <div class="generator-header">
      <h2>🎨 Генератор цветовых палитр</h2>
      <p>Создавайте гармоничные цветовые схемы одним кликом</p>
    </div>

    <!-- Продвинутая генерация -->
    <div class="advanced-controls">
      <h3>🎨 Продвинутая генерация</h3>
      
      <div class="advanced-controls-grid">
        <!-- Выбор типа палитры -->
        <div class="control-group">
          <label>Тип палитры:</label>
          <select v-model="paletteType" class="select-input" @change="generateByType(paletteType)">
            <option value="random">Случайная</option>
            <option value="analogous">Аналогичная</option>
            <option value="monochromatic">Монохромная</option>
            <option value="triadic">Триада</option>
            <option value="complementary">Комплементарная</option>
          </select>
        </div>
        
        <!-- Выбор базового цвета -->
        <div class="control-group">
          <label>Базовый цвет:</label>
          <div class="base-color-container">
            <input 
              type="color" 
              v-model="baseColor"
              @change="generateBasedOnBaseColor"
              class="color-picker"
            >
            <span class="color-value">{{ baseColor }}</span>
          </div>
        </div>
        
        <!-- Генерация по настроению -->
        <div class="control-group">
          <label>Настроение:</label>
          <div class="mood-buttons">
            <button 
              v-for="mood in moods"
              :key="mood.id"
              @click="generateByMood(mood)"
              class="mood-button"
              :style="{ backgroundColor: mood.color }"
            >
              {{ mood.name }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Управление палитрой -->
    <div class="palette-controls">
      <div class="controls-left">
        <button @click="generateRandomPalette" class="control-button primary">
          🔄 Случайная палитра
        </button>
        
        <div class="color-count-selector">
          <label>Количество цветов:</label>
          <select v-model="colorCount" class="select-input" @change="updateColorCount">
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

    <!-- Предпросмотр палитры -->
    <div class="palette-preview">
      <h3>👁️ Предпросмотр палитры</h3>
      <div class="preview-container">
        <div class="preview-item" v-for="(color, index) in currentPalette" :key="index">
          <div class="preview-color" :style="{ backgroundColor: color.hex }"></div>
          <div class="preview-info">
            <span class="preview-name">Цвет {{ index + 1 }}</span>
            <span class="preview-value">{{ color.hex }}</span>
          </div>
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
const paletteType = ref('random')
const baseColor = ref('#667eea')

// Уведомления
const notification = ref({
  show: false,
  message: '',
  type: 'success'
})

// Настроения для генерации
const moods = [
  { id: 1, name: '😌 Спокойные', color: '#4ade80', type: 'calm' },
  { id: 2, name: '⚡ Энергичные', color: '#f59e0b', type: 'energetic' },
  { id: 3, name: '💼 Профессиональные', color: '#3b82f6', type: 'professional' },
  { id: 4, name: '🎉 Праздничные', color: '#ec4899', type: 'festive' }
]

// Вычисляемые свойства
const lockedColors = computed(() => {
  return currentPalette.value
    .map((color, index) => ({ ...color, index }))
    .filter(color => color.locked)
})

const hasLockedColors = computed(() => {
  return lockedIndices.value.size > 0
})

// Функции для работы с цветами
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

// Основные функции генерации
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
  showNotification('Сгенерирована новая случайная палитра', 'success')
}

function generateByType(type) {
  paletteType.value = type
  
  switch(type) {
    case 'analogous':
      generateAnalogousPalette()
      break
    case 'monochromatic':
      generateMonochromaticPalette()
      break
    case 'triadic':
      generateTriadicPalette()
      break
    case 'complementary':
      generateComplementaryPalette()
      break
    default:
      generateRandomPalette()
  }
}

function generateBasedOnBaseColor() {
  const baseHex = baseColor.value
  
  // Генерация аналогичных цветов на основе базового
  const newPalette = []
  const baseHue = hexToHue(baseHex)
  
  for (let i = 0; i < colorCount.value; i++) {
    if (lockedIndices.value.has(i) && currentPalette.value[i]) {
      newPalette.push({ ...currentPalette.value[i] })
    } else {
      const hue = (baseHue + (i * 60)) % 360
      const hex = hslToHex(hue, 70, 60)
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
  showNotification('Сгенерирована палитра на основе выбранного цвета', 'success')
}

function generateByMood(mood) {
  let baseHue = 0
  let saturation = 70
  let lightness = 60
  
  switch(mood.type) {
    case 'calm':
      baseHue = 160 // Зеленый/бирюзовый
      saturation = 40
      lightness = 70
      break
    case 'energetic':
      baseHue = 30 // Оранжевый
      saturation = 80
      lightness = 60
      break
    case 'professional':
      baseHue = 220 // Синий
      saturation = 50
      lightness = 50
      break
    case 'festive':
      baseHue = 330 // Розовый
      saturation = 90
      lightness = 60
      break
  }
  
  const newPalette = []
  
  for (let i = 0; i < colorCount.value; i++) {
    if (lockedIndices.value.has(i) && currentPalette.value[i]) {
      newPalette.push({ ...currentPalette.value[i] })
    } else {
      const hue = (baseHue + (i * 45)) % 360
      const hex = hslToHex(hue, saturation, lightness)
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
  showNotification(`Сгенерирована ${mood.name.toLowerCase()} палитра`, 'success')
}

// Продвинутые алгоритмы генерации
function generateAnalogousPalette() {
  const baseHex = baseColor.value
  const baseHue = hexToHue(baseHex)
  
  const newPalette = []
  for (let i = -2; i <= 2; i++) {
    if (lockedIndices.value.has(i + 2) && currentPalette.value[i + 2]) {
      newPalette.push({ ...currentPalette.value[i + 2] })
    } else {
      const hue = (baseHue + i * 30 + 360) % 360
      const hex = hslToHex(hue, 70, 60)
      newPalette.push({
        hex,
        rgb: hexToRgb(hex),
        locked: false,
        justCopied: false
      })
    }
  }
  
  currentPalette.value = newPalette.slice(0, colorCount.value)
  saveToLocalStorage()
  showNotification('Сгенерирована аналогичная палитра', 'success')
}

function generateMonochromaticPalette() {
  const baseHex = baseColor.value
  const baseHue = hexToHue(baseHex)
  
  const newPalette = []
  for (let i = 0; i < colorCount.value; i++) {
    if (lockedIndices.value.has(i) && currentPalette.value[i]) {
      newPalette.push({ ...currentPalette.value[i] })
    } else {
      const lightness = 20 + (i * 60 / (colorCount.value - 1))
      const hex = hslToHex(baseHue, 70, lightness)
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
  showNotification('Сгенерирована монохромная палитра', 'success')
}

function generateTriadicPalette() {
  const baseHex = baseColor.value
  const baseHue = hexToHue(baseHex)
  
  const newPalette = []
  for (let i = 0; i < colorCount.value; i++) {
    if (lockedIndices.value.has(i) && currentPalette.value[i]) {
      newPalette.push({ ...currentPalette.value[i] })
    } else {
      const hue = (baseHue + i * 120) % 360
      const lightness = 40 + (i % 2) * 20
      const hex = hslToHex(hue, 80, lightness)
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
  showNotification('Сгенерирована триадная палитра', 'success')
}

function generateComplementaryPalette() {
  const baseHex = baseColor.value
  const baseHue = hexToHue(baseHex)
  const complementaryHue = (baseHue + 180) % 360
  
  const newPalette = []
  for (let i = 0; i < colorCount.value; i++) {
    if (lockedIndices.value.has(i) && currentPalette.value[i]) {
      newPalette.push({ ...currentPalette.value[i] })
    } else {
      const hue = i % 2 === 0 ? baseHue : complementaryHue
      const lightness = 30 + (Math.floor(i / 2) * 20)
      const hex = hslToHex(hue, 70, lightness)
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
  showNotification('Сгенерирована комплементарная палитра', 'success')
}

// Вспомогательные функции для работы с HSL
function hexToHue(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let hue = 0
  
  if (max !== min) {
    const d = max - min
    switch(max) {
      case r: hue = ((g - b) / d) % 6; break
      case g: hue = (b - r) / d + 2; break
      case b: hue = (r - g) / d + 4; break
    }
    hue = Math.round(hue * 60)
    if (hue < 0) hue += 360
  }
  
  return hue
}

function hslToHex(h, s, l) {
  h /= 360
  s /= 100
  l /= 100
  
  let r, g, b
  
  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }
    
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    
    r = hue2rgb(p, q, h + 1/3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1/3)
  }
  
  const toHex = x => {
    const hex = Math.round(x * 255).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

// Функции управления палитрой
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
  saveToLocalStorage()
}

function unlockColor(index) {
  lockColor(index)
}

function updateColorCount() {
  const newCount = parseInt(colorCount.value)
  
  if (newCount > currentPalette.value.length) {
    // Добавляем новые цвета
    for (let i = currentPalette.value.length; i < newCount; i++) {
      const hex = generateRandomColor()
      currentPalette.value.push({
        hex,
        rgb: hexToRgb(hex),
        locked: false,
        justCopied: false
      })
    }
  } else if (newCount < currentPalette.value.length) {
    // Удаляем лишние цвета, начиная с незакрепленных
    const lockedToRemove = []
    const unlockedToRemove = []
    
    for (let i = newCount; i < currentPalette.value.length; i++) {
      if (currentPalette.value[i].locked) {
        lockedToRemove.push(i)
      } else {
        unlockedToRemove.push(i)
      }
    }
    
    // Удаляем сначала незакрепленные
    for (let i = unlockedToRemove.length - 1; i >= 0; i--) {
      const index = unlockedToRemove[i]
      currentPalette.value.splice(index, 1)
      if (lockedIndices.value.has(index)) {
        lockedIndices.value.delete(index)
      }
    }
    
    // Если все равно нужно удалить закрепленные
    if (currentPalette.value.length > newCount) {
      for (let i = lockedToRemove.length - 1; i >= 0; i--) {
        const index = lockedToRemove[i]
        currentPalette.value.splice(index, 1)
        lockedIndices.value.delete(index)
      }
    }
  }
  
  saveToLocalStorage()
  showNotification(`Количество цветов изменено на ${newCount}`, 'info')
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
    createdAt: new Date().toISOString(),
    type: paletteType.value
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
    colorFormat: colorFormat.value,
    paletteType: paletteType.value,
    baseColor: baseColor.value
  }
  localStorage.setItem('currentPalette', JSON.stringify(palette))
}

function loadFromLocalStorage() {
  const saved = JSON.parse(localStorage.getItem('currentPalette'))
  
  if (saved) {
    colorCount.value = saved.colorCount || 5
    colorFormat.value = saved.colorFormat || 'hex'
    paletteType.value = saved.paletteType || 'random'
    baseColor.value = saved.baseColor || '#667eea'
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

watch(paletteType, () => {
  saveToLocalStorage()
})

watch(baseColor, () => {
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

/* Продвинутые контролы */
.advanced-controls {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.advanced-controls h3 {
  margin-bottom: 1.5rem;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.advanced-controls-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.control-group label {
  font-weight: 600;
  color: #475569;
  font-size: 0.9rem;
}

.base-color-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.color-picker {
  width: 50px;
  height: 50px;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
  cursor: pointer;
}

.color-value {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: #334155;
  background: #f8fafc;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.mood-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.mood-button {
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.mood-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Основные контролы палитры */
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
  transform: translateY(-2px);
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
  min-width: 80px;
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
  transition: all 0.2s;
}

.toggle-button.active {
  background: #475569;
  color: white;
}

/* Отображение палитры */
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
  transition: background 0.3s ease;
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
  word-break: break-all;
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
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.icon-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

.copy-indicator {
  font-weight: bold;
  color: #10b981;
  animation: fadeIn 0.3s;
  font-size: 1.5rem;
}

/* Закрепленные цвета */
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
  display: flex;
  align-items: center;
  gap: 0.5rem;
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
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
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
  opacity: 0.9;
}

/* Предпросмотр палитры */
.palette-preview {
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.palette-preview h3 {
  margin-bottom: 1rem;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.preview-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.preview-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: #f8fafc;
  transition: background 0.2s;
}

.preview-item:hover {
  background: #f1f5f9;
}

.preview-color {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  border: 2px solid #e2e8f0;
}

.preview-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.preview-name {
  font-weight: 600;
  color: #475569;
}

.preview-value {
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: #64748b;
}

/* Уведомление */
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
  max-width: 400px;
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

/* Адаптивность */
@media (max-width: 768px) {
  .palette-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .controls-left, .controls-right {
    justify-content: center;
    width: 100%;
  }
  
  .advanced-controls-grid {
    grid-template-columns: 1fr;
  }
  
  .palette-display {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  
  .color-card {
    height: 150px;
  }
  
  .notification {
    left: 1rem;
    right: 1rem;
    bottom: 1rem;
  }
}

@media (max-width: 480px) {
  .palette-display {
    grid-template-columns: 1fr;
  }
  
  .controls-left, .controls-right {
    flex-direction: column;
  }
  
  .color-count-selector, .format-toggle {
    width: 100%;
    justify-content: space-between;
  }
}
</style>