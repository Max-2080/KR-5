<template>
  <div class="accessibility-analyzer">
    <div class="analyzer-header">
      <h2>👁️ Анализ доступности (WCAG)</h2>
      <p>Проверка контрастности и доступности цветов</p>
    </div>
    
    <!-- Выбор пар цветов для анализа -->
    <div class="color-pairs">
      <h3>Тестирование пар цветов</h3>
      
      <div class="pair-selector">
        <div class="color-selectors">
          <div class="color-selector">
            <label>Цвет текста:</label>
            <input type="color" v-model="textColor">
            <div class="color-preview" :style="{ backgroundColor: textColor }"></div>
          </div>
          
          <div class="color-selector">
            <label>Цвет фона:</label>
            <input type="color" v-model="backgroundColor">
            <div class="color-preview" :style="{ backgroundColor: backgroundColor }"></div>
          </div>
        </div>
        
        <button @click="swapColors" class="swap-button">↔ Поменять местами</button>
      </div>
      
      <!-- Результаты анализа -->
      <div class="analysis-results">
        <div class="contrast-ratio">
          <h4>Коэффициент контрастности: {{ contrastRatio.toFixed(2) }}:1</h4>
          <div class="ratio-bar">
            <div 
              class="ratio-fill" 
              :style="{ width: Math.min(contrastRatio / 21 * 100, 100) + '%' }"
            ></div>
          </div>
          <p class="ratio-label">Минимум 4.5:1 (AA) / 7:1 (AAA)</p>
        </div>
        
        <!-- Уровни доступности -->
        <div class="wcag-levels">
          <div 
            class="wcag-level" 
            :class="{ 
              'passed': contrastRatio >= 3, 
              'failed': contrastRatio < 3 
            }"
          >
            <span class="level-name">A (Large Text)</span>
            <span class="level-requirement">≥ 3:1</span>
            <span class="level-status">{{ contrastRatio >= 3 ? '✅' : '❌' }}</span>
          </div>
          
          <div 
            class="wcag-level" 
            :class="{ 
              'passed': contrastRatio >= 4.5, 
              'failed': contrastRatio < 4.5 
            }"
          >
            <span class="level-name">AA (Normal Text)</span>
            <span class="level-requirement">≥ 4.5:1</span>
            <span class="level-status">{{ contrastRatio >= 4.5 ? '✅' : '❌' }}</span>
          </div>
          
          <div 
            class="wcag-level" 
            :class="{ 
              'passed': contrastRatio >= 7, 
              'failed': contrastRatio < 7 
            }"
          >
            <span class="level-name">AAA</span>
            <span class="level-requirement">≥ 7:1</span>
            <span class="level-status">{{ contrastRatio >= 7 ? '✅' : '❌' }}</span>
          </div>
        </div>
        
        <!-- Предпросмотр -->
        <div class="preview-section">
          <h4>Предпросмотр:</h4>
          <div class="preview-container" :style="{ backgroundColor }">
            <div 
              class="text-preview" 
              :style="{ color: textColor }"
            >
              Текст на выбранном фоне
            </div>
            
            <div class="preview-examples">
              <div 
                class="preview-example"
                :style="{ 
                  backgroundColor, 
                  color: textColor 
                }"
              >
                <h5>Заголовок</h5>
                <p>Пример текста для проверки читаемости</p>
                <button class="preview-button">Кнопка</button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Анализ текущей палитры -->
        <div class="palette-analysis" v-if="currentPalette.length > 0">
          <h4>Анализ текущей палитры</h4>
          <div class="palette-grid">
            <div 
              v-for="(color, index) in currentPalette" 
              :key="index"
              class="palette-color"
              :style="{ backgroundColor: color.hex }"
            >
              <div class="color-info">
                <span class="color-hex">{{ color.hex }}</span>
                <div class="accessibility-score">
                  <span 
                    v-for="level in ['AA', 'AAA']" 
                    :key="level"
                    class="score-dot"
                    :class="{
                      'passed': getColorAccessibility(color.hex, level).passed,
                      'failed': !getColorAccessibility(color.hex, level).passed
                    }"
                    :title="getColorAccessibility(color.hex, level).title"
                  ></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Цветовой круг -->
    <div class="color-wheel-section">
      <h3>🎨 Цветовой круг</h3>
      <div class="color-wheel-container">
        <canvas ref="colorWheelCanvas" width="400" height="400"></canvas>
        <div class="wheel-legend">
          <div v-for="color in wheelColors" :key="color.angle" class="wheel-color">
            <div 
              class="legend-color" 
              :style="{ backgroundColor: color.hex }"
            ></div>
            <span>{{ color.angle }}°</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const textColor = ref('#000000')
const backgroundColor = ref('#ffffff')
const colorWheelCanvas = ref(null)

// Вычисляемые свойства
const contrastRatio = computed(() => {
  return calculateContrastRatio(textColor.value, backgroundColor.value)
})

// Функции
function swapColors() {
  const temp = textColor.value
  textColor.value = backgroundColor.value
  backgroundColor.value = temp
}

function calculateContrastRatio(color1, color2) {
  const luminance1 = getLuminance(color1)
  const luminance2 = getLuminance(color2)
  
  const lighter = Math.max(luminance1, luminance2)
  const darker = Math.min(luminance1, luminance2)
  
  return (lighter + 0.05) / (darker + 0.05)
}

function getLuminance(hex) {
  const rgb = hexToRgb(hex)
  const [r, g, b] = rgb.map(c => {
    c /= 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [0, 0, 0]
}

function getColorAccessibility(hexColor, level) {
  const luminance = getLuminance(hexColor)
  const requirements = {
    'AA': 4.5,
    'AAA': 7
  }
  
  // Проверяем контраст с белым и черным
  const whiteContrast = (1 + 0.05) / (luminance + 0.05)
  const blackContrast = (luminance + 0.05) / (0 + 0.05)
  const maxContrast = Math.max(whiteContrast, blackContrast)
  
  return {
    passed: maxContrast >= requirements[level],
    title: `Максимальный контраст: ${maxContrast.toFixed(2)}:1 (${level}: ${requirements[level]}:1)`
  }
}

// Отрисовка цветового круга
function drawColorWheel() {
  if (!colorWheelCanvas.value) return
  
  const canvas = colorWheelCanvas.value
  const ctx = canvas.getContext('2d')
  const centerX = canvas.width / 2
  const centerY = canvas.height / 2
  const radius = Math.min(centerX, centerY) - 10
  
  // Очищаем canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  // Рисуем цветовой круг
  for (let angle = 0; angle < 360; angle++) {
    const startAngle = (angle - 0.5) * Math.PI / 180
    const endAngle = (angle + 0.5) * Math.PI / 180
    
    ctx.beginPath()
    ctx.moveTo(centerX, centerY)
    ctx.arc(centerX, centerY, radius, startAngle, endAngle)
    ctx.closePath()
    
    // HSL цвет
    const hue = angle
    const saturation = 100
    const lightness = 50
    
    ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`
    ctx.fill()
  }
  
  // Центральный круг
  ctx.beginPath()
  ctx.arc(centerX, centerY, radius * 0.3, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.strokeStyle = '#ddd'
  ctx.stroke()
}

const wheelColors = computed(() => {
  const colors = []
  for (let i = 0; i < 12; i++) {
    const angle = i * 30
    colors.push({
      angle,
      hex: hslToHex({ h: angle, s: 100, l: 50 })
    })
  }
  return colors
})

// Вспомогательные функции для работы с цветом
function hslToHex(hsl) {
  const { h, s, l } = hsl
  const hDecimal = h / 360
  const sDecimal = s / 100
  const lDecimal = l / 100
  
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
    
    const q = lDecimal < 0.5 ? lDecimal * (1 + sDecimal) : lDecimal + sDecimal - lDecimal * sDecimal
    const p = 2 * lDecimal - q
    
    r = hue2rgb(p, q, hDecimal + 1/3)
    g = hue2rgb(p, q, hDecimal)
    b = hue2rgb(p, q, hDecimal - 1/3)
  }
  
  const toHex = x => {
    const hex = Math.round(x * 255).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

onMounted(() => {
  drawColorWheel()
})

// Загрузка текущей палитры из localStorage
const currentPalette = ref([])
watch(() => textColor.value, drawColorWheel)

// Инициализация
onMounted(() => {
  const saved = JSON.parse(localStorage.getItem('currentPalette'))
  if (saved && saved.colors) {
    currentPalette.value = saved.colors.map(hex => ({ hex }))
  }
})
</script>

<style scoped>
.accessibility-analyzer {
  max-width: 1000px;
  margin: 0 auto;
  padding: 1rem;
}

.analyzer-header {
  text-align: center;
  margin-bottom: 2rem;
}

.color-pairs, .color-wheel-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.pair-selector {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.color-selectors {
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;
}

.color-selector {
  flex: 1;
  min-width: 200px;
}

.color-selector label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #475569;
}

.color-selector input[type="color"] {
  width: 100%;
  height: 40px;
  border: 2px solid #cbd5e1;
  border-radius: 6px;
  cursor: pointer;
}

.color-preview {
  width: 100%;
  height: 60px;
  border-radius: 6px;
  margin-top: 0.5rem;
  border: 2px solid #e2e8f0;
}

.swap-button {
  align-self: flex-start;
  padding: 0.5rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.analysis-results {
  margin-top: 2rem;
}

.contrast-ratio {
  margin-bottom: 2rem;
}

.ratio-bar {
  width: 100%;
  height: 20px;
  background: #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  margin: 0.5rem 0;
}

.ratio-fill {
  height: 100%;
  background: linear-gradient(90deg, #ef4444, #f59e0b, #10b981);
  transition: width 0.3s ease;
}

.ratio-label {
  color: #64748b;
  font-size: 0.9rem;
}

.wcag-levels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.wcag-level {
  padding: 1rem;
  border-radius: 8px;
  border: 2px solid;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.wcag-level.passed {
  border-color: #10b981;
  background-color: #f0fdf4;
}

.wcag-level.failed {
  border-color: #ef4444;
  background-color: #fef2f2;
}

.level-name {
  font-weight: 600;
  color: #1e293b;
}

.level-requirement {
  font-size: 0.9rem;
  color: #64748b;
}

.level-status {
  font-size: 1.5rem;
}

.preview-section {
  margin-bottom: 2rem;
}

.preview-container {
  padding: 2rem;
  border-radius: 8px;
  margin-top: 1rem;
}

.text-preview {
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.preview-examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.preview-example {
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.preview-button {
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: inherit;
  color: inherit;
  border: 1px solid currentColor;
  border-radius: 4px;
  cursor: pointer;
}

.palette-analysis {
  margin-top: 2rem;
}

.palette-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.palette-color {
  height: 120px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.color-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.7);
  padding: 0.5rem;
  color: white;
}

.color-hex {
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  display: block;
  margin-bottom: 0.25rem;
}

.accessibility-score {
  display: flex;
  gap: 0.25rem;
}

.score-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.score-dot.passed {
  background-color: #10b981;
}

.score-dot.failed {
  background-color: #ef4444;
}

.color-wheel-section {
  text-align: center;
}

.color-wheel-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

canvas {
  border-radius: 50%;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.wheel-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;
  max-width: 400px;
}

.wheel-color {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.legend-color {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #e2e8f0;
}

@media (max-width: 768px) {
  .color-selectors {
    flex-direction: column;
  }
  
  .wcag-levels {
    grid-template-columns: 1fr;
  }
  
  canvas {
    width: 300px;
    height: 300px;
  }
}
</style>