<template>
  <div class="palette-exporter">
    <div class="exporter-header">
      <h2>📤 Экспорт палитры</h2>
      <p>Экспортируйте цвета в различные форматы для использования в проектах</p>
    </div>
    
    <!-- Выбор формата экспорта -->
    <div class="export-format-selector">
      <h3>Выберите формат экспорта:</h3>
      <div class="format-buttons">
        <button 
          v-for="format in exportFormats"
          :key="format.id"
          @click="selectedFormat = format.id"
          :class="{ active: selectedFormat === format.id }"
          class="format-button"
        >
          {{ format.name }}
        </button>
      </div>
    </div>
    
    <!-- Предпросмотр экспорта -->
    <div class="export-preview">
      <div class="preview-header">
        <h4>Предпросмотр:</h4>
        <button @click="copyToClipboard" class="copy-button">
          📋 Копировать
        </button>
      </div>
      
      <pre class="code-preview">{{ exportCode }}</pre>
      
      <div class="preview-note">
        <p>🔧 {{ selectedFormatInfo.description }}</p>
      </div>
    </div>
    
    <!-- Быстрые шаблоны -->
    <div class="quick-templates">
      <h3>🚀 Быстрые шаблоны</h3>
      <div class="template-grid">
        <div 
          v-for="template in templates"
          :key="template.id"
          class="template-card"
          @click="applyTemplate(template)"
        >
          <div class="template-icon">{{ template.icon }}</div>
          <h4>{{ template.name }}</h4>
          <p>{{ template.description }}</p>
        </div>
      </div>
    </div>
    
    <!-- Поделиться ссылкой -->
    <div class="share-section">
      <h3>🔗 Поделиться палитрой</h3>
      <div class="share-controls">
        <input 
          type="text" 
          :value="shareableLink"
          readonly
          class="share-input"
          ref="shareInput"
        >
        <button @click="copyShareLink" class="share-button">
          Копировать ссылку
        </button>
        <button @click="generateQRCode" class="qr-button">
          📷 QR-код
        </button>
      </div>
      
      <div v-if="showQRCode" class="qr-code-container">
        <canvas ref="qrCanvas" width="200" height="200"></canvas>
        <p>Отсканируйте чтобы открыть палитру</p>
      </div>
    </div>
    
    <!-- Уведомление -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import QRCode from 'qrcode' // npm install qrcode

const selectedFormat = ref('css')
const shareableLink = ref('')
const showQRCode = ref(false)
const qrCanvas = ref(null)
const shareInput = ref(null)
const notification = ref({
  show: false,
  message: '',
  type: 'success'
})

const currentPalette = ref([])

const exportFormats = [
  { id: 'css', name: 'CSS Variables', icon: '🎨', description: 'CSS переменные для использования в стилях' },
  { id: 'scss', name: 'SCSS Variables', icon: '💅', description: 'SCSS переменные для препроцессоров' },
  { id: 'tailwind', name: 'Tailwind Config', icon: '🌊', description: 'Конфигурация для Tailwind CSS' },
  { id: 'js', name: 'JavaScript Object', icon: '⚡', description: 'JavaScript объект для использования в коде' },
  { id: 'json', name: 'JSON', icon: '📄', description: 'JSON формат для обмена данными' },
  { id: 'android', name: 'Android XML', icon: '🤖', description: 'Ресурсы цвета для Android приложений' },
  { id: 'ios', name: 'iOS Swift', icon: '🍎', description: 'Константы цветов для iOS приложений' }
]

const templates = [
  { id: 1, name: 'Material Design', icon: '🎨', description: 'Цветовая схема Material Design' },
  { id: 2, name: 'Dark Theme', icon: '🌙', description: 'Темная тема с акцентными цветами' },
  { id: 3, name: 'Light Theme', icon: '☀️', description: 'Светлая тема с пастельными тонами' },
  { id: 4, name: 'Gradient Palette', icon: '🌈', description: 'Палитра с градиентными цветами' }
]

const selectedFormatInfo = computed(() => {
  return exportFormats.find(f => f.id === selectedFormat.value) || exportFormats[0]
})

const exportCode = computed(() => {
  const colors = currentPalette.value.map(item => item.hex)
  const paletteName = 'My Color Palette'
  
  switch(selectedFormat.value) {
    case 'css':
      return generateCSSVariables(colors, paletteName)
    case 'scss':
      return generateSCSSVariables(colors, paletteName)
    case 'tailwind':
      return generateTailwindConfig(colors, paletteName)
    case 'js':
      return generateJSObject(colors, paletteName)
    case 'json':
      return generateJSON(colors, paletteName)
    case 'android':
      return generateAndroidXML(colors, paletteName)
    case 'ios':
      return generateIOSSwift(colors, paletteName)
    default:
      return generateCSSVariables(colors, paletteName)
  }
})

// Функции генерации кода
function generateCSSVariables(colors, name) {
  let code = `/* ${name} - CSS Variables */\n:root {\n`
  colors.forEach((color, index) => {
    code += `  --color-${index + 1}: ${color};\n`
    code += `  --color-${index + 1}-rgb: ${hexToRGB(color).join(', ')};\n`
  })
  code += `  --palette-name: "${name}";\n`
  code += '}\n\n/* Usage example: */\n.element {\n'
  code += '  background-color: var(--color-1);\n'
  code += '  color: var(--color-2);\n'
  code += '}'
  return code
}

function generateSCSSVariables(colors, name) {
  let code = `// ${name} - SCSS Variables\n\n`
  colors.forEach((color, index) => {
    code += `$color-${index + 1}: ${color};\n`
  })
  code += `\n$palette-colors: (\n`
  colors.forEach((color, index) => {
    code += `  "color-${index + 1}": ${color},\n`
  })
  code += `);\n\n// Usage example:\n.element {\n`
  code += '  background-color: $color-1;\n'
  code += '  @include dark-mode {\n'
  code += '    background-color: darken($color-1, 20%);\n'
  code += '  }\n'
  code += '}'
  return code
}

function generateTailwindConfig(colors, name) {
  let code = `// ${name} - Tailwind CSS Configuration\n// tailwind.config.js\n\nmodule.exports = {\n`
  code += '  theme: {\n'
  code += '    extend: {\n'
  code += '      colors: {\n'
  code += '        palette: {\n'
  colors.forEach((color, index) => {
    code += `          ${index + 1}: '${color}',\n`
  })
  code += '        }\n'
  code += '      }\n'
  code += '    }\n'
  code += '  }\n'
  code += '}\n\n// Usage example:\n// className="bg-palette-1 text-palette-2"'
  return code
}

function generateJSObject(colors, name) {
  let code = `// ${name} - JavaScript Color Object\n\nconst colors = {\n`
  code += `  name: "${name}",\n`
  code += '  palette: {\n'
  colors.forEach((color, index) => {
    code += `    color${index + 1}: "${color}",\n`
    const rgb = hexToRGB(color)
    code += `    color${index + 1}Rgb: [${rgb.join(', ')}],\n`
  })
  code += '  }\n'
  code += '};\n\nexport default colors;\n\n// Usage example:\n// import colors from "./colors.js";\n// console.log(colors.palette.color1);'
  return code
}

function generateJSON(colors, name) {
  const data = {
    name: name,
    colors: colors.map((color, index) => ({
      name: `color${index + 1}`,
      hex: color,
      rgb: hexToRGB(color)
    })),
    metadata: {
      generatedAt: new Date().toISOString(),
      colorCount: colors.length
    }
  }
  return JSON.stringify(data, null, 2)
}

function generateAndroidXML(colors, name) {
  let code = `<!-- ${name} - Android Color Resources -->\n<!-- res/values/colors.xml -->\n\n<resources>\n`
  colors.forEach((color, index) => {
    code += `    <color name="color_${index + 1}">${color}</color>\n`
  })
  code += `    <color name="palette_name">#000000</color> <!-- Placeholder for text -->\n`
  code += '</resources>\n\n<!-- Usage example:\nandroid:background="@color/color_1"\nandroid:textColor="@color/color_2" -->'
  return code
}

function generateIOSSwift(colors, name) {
  let code = `// ${name} - iOS Swift Color Constants\n// Colors.swift\n\nimport UIKit\n\nextension UIColor {\n`
  colors.forEach((color, index) => {
    const methodName = `color${index + 1}`.replace(/-/g, '_')
    code += `    static let ${methodName} = UIColor(hex: "${color}")\n`
  })
  code += '}\n\n// Hex extension for convenience\nextension UIColor {\n'
  code += '    convenience init(hex: String) {\n'
  code += '        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)\n'
  code += '        var int = UInt64()\n'
  code += '        Scanner(string: hex).scanHexInt64(&int)\n'
  code += '        let a, r, g, b: UInt64\n'
  code += '        switch hex.count {\n'
  code += '        case 3: // RGB (12-bit)\n'
  code += '            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)\n'
  code += '        case 6: // RGB (24-bit)\n'
  code += '            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)\n'
  code += '        default:\n'
  code += '            (a, r, g, b) = (255, 0, 0, 0)\n'
  code += '        }\n'
  code += '        self.init(red: CGFloat(r) / 255, green: CGFloat(g) / 255, blue: CGFloat(b) / 255, alpha: CGFloat(a) / 255)\n'
  code += '    }\n'
  code += '}\n\n// Usage example:\n// view.backgroundColor = .color1'
  return code
}

// Вспомогательные функции
function hexToRGB(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [0, 0, 0]
}

async function copyToClipboard() {
  try {
    await navigator.clipboard.writeText(exportCode.value)
    showNotification('Код скопирован в буфер обмена!', 'success')
  } catch (err) {
    showNotification('Ошибка копирования', 'error')
  }
}

function applyTemplate(template) {
  let colors = []
  
  switch(template.id) {
    case 1: // Material Design
      colors = ['#6200EE', '#03DAC6', '#018786', '#BB86FC', '#3700B3']
      break
    case 2: // Dark Theme
      colors = ['#1A1A1A', '#2D2D2D', '#404040', '#FF6B6B', '#4ECDC4']
      break
    case 3: // Light Theme
      colors = ['#FFFFFF', '#F5F5F5', '#E0E0E0', '#667EEA', '#764BA2']
      break
    case 4: // Gradient Palette
      colors = ['#FF6B6B', '#FF8E53', '#FFD166', '#06D6A0', '#118AB2']
      break
  }
  
  // Сохраняем в localStorage
  const palette = colors.map(hex => ({
    hex,
    rgb: hexToRGB(hex).join(', '),
    locked: false,
    justCopied: false
  }))
  
  localStorage.setItem('currentPalette', JSON.stringify({
    colors: colors,
    colorCount: colors.length,
    colorFormat: 'hex'
  }))
  
  currentPalette.value = palette
  showNotification(`Применен шаблон "${template.name}"`, 'success')
}

function generateShareLink() {
  const colors = currentPalette.value.map(c => c.hex.substring(1)).join('-')
  const baseUrl = window.location.origin
  return `${baseUrl}/share/${colors}`
}

async function copyShareLink() {
  shareableLink.value = generateShareLink()
  
  try {
    await navigator.clipboard.writeText(shareableLink.value)
    showNotification('Ссылка скопирована!', 'success')
  } catch (err) {
    showNotification('Ошибка копирования', 'error')
  }
}

async function generateQRCode() {
  if (!qrCanvas.value) return
  
  shareableLink.value = generateShareLink()
  showQRCode.value = true
  
  try {
    await QRCode.toCanvas(qrCanvas.value, shareableLink.value, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
  } catch (err) {
    showNotification('Ошибка генерации QR-кода', 'error')
  }
}

function showNotification(message, type = 'success') {
  notification.value = { show: true, message, type }
  setTimeout(() => {
    notification.value.show = false
  }, 3000)
}

// Инициализация
onMounted(() => {
  const saved = JSON.parse(localStorage.getItem('currentPalette'))
  if (saved && saved.colors) {
    currentPalette.value = saved.colors.map(hex => ({
      hex,
      rgb: hexToRGB(hex).join(', '),
      locked: false,
      justCopied: false
    }))
  }
  
  shareableLink.value = generateShareLink()
})
</script>

<style scoped>
.palette-exporter {
  max-width: 1000px;
  margin: 0 auto;
  padding: 1rem;
}

.exporter-header {
  text-align: center;
  margin-bottom: 2rem;
}

.export-format-selector {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.format-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.format-button {
  padding: 0.75rem 1.5rem;
  border: 2px solid #cbd5e1;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.format-button:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
}

.format-button.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.export-preview {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.copy-button {
  padding: 0.5rem 1rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.code-preview {
  background: #1e293b;
  color: #cbd5e1;
  padding: 1.5rem;
  border-radius: 8px;
  overflow-x: auto;
  font-family: 'Courier New', monospace;
  line-height: 1.5;
  max-height: 400px;
  overflow-y: auto;
}

.preview-note {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  color: #64748b;
}

.quick-templates {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.template-card {
  padding: 1.5rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.template-card:hover {
  border-color: #3b82f6;
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(59, 130, 246, 0.1);
}

.template-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.template-card h4 {
  margin: 0.5rem 0;
  color: #1e293b;
}

.template-card p {
  color: #64748b;
  font-size: 0.9rem;
  line-height: 1.4;
}

.share-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.share-controls {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.share-input {
  flex: 1;
  min-width: 200px;
  padding: 0.75rem;
  border: 2px solid #cbd5e1;
  border-radius: 6px;
  font-family: 'Courier New', monospace;
}

.share-button, .qr-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.share-button {
  background: #3b82f6;
  color: white;
}

.qr-button {
  background: #f59e0b;
  color: white;
}

.qr-code-container {
  text-align: center;
  margin-top: 2rem;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 8px;
}

.qr-code-container canvas {
  border: 10px solid white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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

.notification.error {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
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
  .format-buttons {
    flex-direction: column;
  }
  
  .share-controls {
    flex-direction: column;
  }
  
  .share-input {
    min-width: auto;
  }
}
</style>