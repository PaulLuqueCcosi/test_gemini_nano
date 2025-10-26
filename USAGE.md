# 📚 Guía de Uso - APIs de IA para Extensiones

Esta guía explica cómo usar las APIs de IA de Chrome desde extensiones del navegador u otras aplicaciones.

## 🚀 Inicio Rápido

### Importar las APIs

```javascript
// Importar solo lo que necesites
import { SummarizerAPI } from './js/apis/summarizer-api.js';
import { PromptAPI } from './js/apis/prompt-api.js';
```

### Verificar Disponibilidad

```javascript
// Siempre verifica antes de usar
const summarizer = new SummarizerAPI();
const availability = await summarizer.checkAvailability();

if (availability !== 'ready') {
  console.log('API no disponible');
  return;
}
```

## 📝 SummarizerAPI - Resumir Textos

### Uso Básico

```javascript
import { SummarizerAPI } from './js/apis/summarizer-api.js';

const summarizer = new SummarizerAPI();

// Resumir texto simple
const texto = "Tu texto largo aquí...";
const resumen = await summarizer.summarize(texto);
console.log(resumen);
```

### Opciones Avanzadas

```javascript
const resumen = await summarizer.summarize(texto, {
  type: 'tldr',        // 'key-points', 'tldr', 'teaser', 'headline'
  length: 'short',     // 'short', 'medium', 'long'
  format: 'markdown'   // 'plain-text', 'markdown'
});
```

### Medir Uso de Tokens

```javascript
const usage = await summarizer.measureUsage(texto, {
  type: 'tldr',
  length: 'medium'
});

console.log(`Tokens: ${usage.usage}/${usage.quota} (${usage.percentage}%)`);
```

### Ejemplo Completo - Extensión de Resúmenes

```javascript
// content-script.js
import { SummarizerAPI } from './js/apis/summarizer-api.js';

class ArticleSummarizer {
  constructor() {
    this.summarizer = new SummarizerAPI();
  }

  async init() {
    // Verificar disponibilidad
    const availability = await this.summarizer.checkAvailability();
    if (availability !== 'ready') {
      console.log('Summarizer no disponible');
      return;
    }

    // Agregar botón de resumen a artículos
    this.addSummaryButton();
  }

  addSummaryButton() {
    const articles = document.querySelectorAll('article, .post, .content');
    
    articles.forEach(article => {
      const button = document.createElement('button');
      button.textContent = '📝 Resumir';
      button.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        z-index: 1000;
        padding: 8px 12px;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      `;
      
      button.addEventListener('click', () => this.summarizeArticle(article));
      article.style.position = 'relative';
      article.appendChild(button);
    });
  }

  async summarizeArticle(article) {
    const text = article.innerText;
    
    if (text.length < 100) {
      alert('Texto muy corto para resumir');
      return;
    }

    try {
      // Mostrar loading
      const button = article.querySelector('button');
      const originalText = button.textContent;
      button.textContent = '⏳ Resumiendo...';
      button.disabled = true;

      // Generar resumen
      const summary = await this.summarizer.summarize(text, {
        type: 'key-points',
        length: 'medium',
        format: 'markdown'
      });

      // Mostrar resumen
      this.showSummary(summary, article);

      // Restaurar botón
      button.textContent = originalText;
      button.disabled = false;

    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  }

  showSummary(summary, article) {
    // Crear popup con el resumen
    const popup = document.createElement('div');
    popup.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      border: 2px solid #007bff;
      border-radius: 8px;
      padding: 20px;
      max-width: 500px;
      max-height: 400px;
      overflow-y: auto;
      z-index: 10000;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    `;

    popup.innerHTML = `
      <h3>📝 Resumen del Artículo</h3>
      <div style="white-space: pre-wrap; margin: 15px 0;">${summary}</div>
      <button onclick="this.parentElement.remove()" 
              style="background: #dc3545; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
        Cerrar
      </button>
    `;

    document.body.appendChild(popup);
  }
}

// Inicializar cuando la página cargue
new ArticleSummarizer().init();
```

## 🏷️ PromptAPI - Clasificación y Chat

### Clasificación de Texto

```javascript
import { PromptAPI } from './js/apis/prompt-api.js';

const classifier = new PromptAPI();

// Clasificar texto en categorías
const texto = "Este artículo habla sobre los últimos avances en IA";
const categorias = ['tecnología', 'deportes', 'política', 'entretenimiento'];

const resultado = await classifier.classifyText(texto, categorias);

if (resultado.type === 'existing') {
  console.log('Categoría:', resultado.category);
} else if (resultado.type === 'new') {
  console.log('Nueva categoría sugerida:', resultado.category);
}

// Limpiar sesión
classifier.destroySession();
```

### Chat/Conversación

```javascript
const chatBot = new PromptAPI();

// Crear sesión con contexto personalizado
await chatBot.createSession('Eres un asistente experto en programación JavaScript.');

// Mantener conversación
const respuesta1 = await chatBot.prompt('¿Qué es una closure?');
const respuesta2 = await chatBot.prompt('Dame un ejemplo práctico');

// La sesión mantiene el contexto entre prompts
console.log(respuesta1);
console.log(respuesta2);

// Limpiar cuando termines
chatBot.destroySession();
```

### Ejemplo Completo - Extensión de Clasificación

```javascript
// background.js
import { PromptAPI } from './js/apis/prompt-api.js';

class PageClassifier {
  constructor() {
    this.classifier = new PromptAPI();
    this.categories = [
      'noticias', 'tecnología', 'deportes', 'entretenimiento',
      'educación', 'trabajo', 'compras', 'redes-sociales'
    ];
  }

  async classifyCurrentTab() {
    // Obtener contenido de la pestaña activa
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: this.extractPageContent
    });

    const pageContent = results[0].result;
    
    if (!pageContent || pageContent.length < 50) {
      return { error: 'Contenido insuficiente para clasificar' };
    }

    try {
      // Clasificar página
      const result = await this.classifier.classifyText(pageContent, this.categories);
      
      // Guardar clasificación
      await this.saveClassification(tab.url, result);
      
      return result;
    } catch (error) {
      return { error: error.message };
    } finally {
      this.classifier.destroySession();
    }
  }

  extractPageContent() {
    // Esta función se ejecuta en el contexto de la página
    const title = document.title;
    const metaDescription = document.querySelector('meta[name="description"]')?.content || '';
    const headings = Array.from(document.querySelectorAll('h1, h2, h3'))
      .map(h => h.textContent)
      .join(' ');
    const bodyText = document.body.innerText.substring(0, 1000);
    
    return `${title} ${metaDescription} ${headings} ${bodyText}`;
  }

  async saveClassification(url, classification) {
    const data = {
      url,
      classification,
      timestamp: Date.now()
    };
    
    // Guardar en storage de la extensión
    const stored = await chrome.storage.local.get('classifications') || {};
    const classifications = stored.classifications || [];
    classifications.push(data);
    
    await chrome.storage.local.set({ classifications });
  }
}

// Escuchar mensajes del popup
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.action === 'classifyPage') {
    const classifier = new PageClassifier();
    const result = await classifier.classifyCurrentTab();
    sendResponse(result);
  }
});
```

### Popup de la Extensión

```javascript
// popup.js
document.addEventListener('DOMContentLoaded', () => {
  const classifyBtn = document.getElementById('classify-btn');
  const resultDiv = document.getElementById('result');

  classifyBtn.addEventListener('click', async () => {
    classifyBtn.textContent = 'Clasificando...';
    classifyBtn.disabled = true;

    try {
      const response = await chrome.runtime.sendMessage({ action: 'classifyPage' });
      
      if (response.error) {
        resultDiv.innerHTML = `<div class="error">Error: ${response.error}</div>`;
      } else if (response.type === 'existing') {
        resultDiv.innerHTML = `
          <div class="success">
            <strong>Categoría:</strong> ${response.category}
          </div>
        `;
      } else if (response.type === 'new') {
        resultDiv.innerHTML = `
          <div class="suggestion">
            <strong>Nueva categoría sugerida:</strong> ${response.category}
          </div>
        `;
      }
    } catch (error) {
      resultDiv.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    } finally {
      classifyBtn.textContent = 'Clasificar Página';
      classifyBtn.disabled = false;
    }
  });
});
```

## 📦 Configuración de Extensión

### manifest.json

```json
{
  "manifest_version": 3,
  "name": "AI Helper Extension",
  "version": "1.0.0",
  "description": "Extensión que usa las APIs de IA de Chrome",
  
  "permissions": [
    "activeTab",
    "storage",
    "scripting"
  ],
  
  "background": {
    "service_worker": "background.js",
    "type": "module"
  },
  
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content-script.js"],
    "type": "module"
  }],
  
  "action": {
    "default_popup": "popup.html",
    "default_title": "AI Helper"
  },
  
  "web_accessible_resources": [{
    "resources": ["js/*"],
    "matches": ["<all_urls>"]
  }]
}
```

### popup.html

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { width: 300px; padding: 20px; }
    button { width: 100%; padding: 10px; margin: 10px 0; }
    .success { color: green; }
    .error { color: red; }
    .suggestion { color: orange; }
  </style>
</head>
<body>
  <h3>🤖 AI Helper</h3>
  
  <button id="classify-btn">Clasificar Página</button>
  <button id="summarize-btn">Resumir Página</button>
  
  <div id="result"></div>
  
  <script type="module" src="popup.js"></script>
</body>
</html>
```

## 🎯 Casos de Uso Comunes

### 1. Auto-Organización de Bookmarks
```javascript
// Clasificar automáticamente bookmarks nuevos
chrome.bookmarks.onCreated.addListener(async (id, bookmark) => {
  const classifier = new PromptAPI();
  const categories = ['trabajo', 'personal', 'estudio', 'entretenimiento'];
  
  const result = await classifier.classifyText(bookmark.title, categories);
  
  // Crear carpeta si no existe y mover bookmark
  await organizeBookmark(bookmark, result.category);
  
  classifier.destroySession();
});
```

### 2. Resúmenes de Emails
```javascript
// Resumir emails largos en Gmail
const emailContent = document.querySelector('.ii.gt .a3s').innerText;
const summarizer = new SummarizerAPI();

const summary = await summarizer.summarize(emailContent, {
  type: 'tldr',
  length: 'short'
});

// Mostrar resumen en la interfaz
showEmailSummary(summary);
```

### 3. Clasificación de Noticias
```javascript
// Clasificar artículos de noticias automáticamente
const newsClassifier = new PromptAPI();
const categories = ['política', 'economía', 'deportes', 'tecnología', 'internacional'];

document.querySelectorAll('.news-article').forEach(async (article) => {
  const text = article.innerText;
  const result = await newsClassifier.classifyText(text, categories);
  
  // Agregar etiqueta visual
  article.setAttribute('data-category', result.category);
  addCategoryBadge(article, result.category);
});
```

## ⚠️ Consideraciones Importantes

### Disponibilidad
- Solo funciona en Chrome con Early Preview Program activado
- Siempre verificar `checkAvailability()` antes de usar
- Manejar casos donde las APIs no estén disponibles

### Límites y Rendimiento
- Las APIs tienen límites de tokens por sesión
- Usar `measureUsage()` para monitorear consumo
- Limpiar sesiones con `destroySession()` cuando termines

### Manejo de Errores
```javascript
try {
  const result = await api.someMethod();
  // Usar resultado
} catch (error) {
  if (error.message.includes('quota')) {
    console.log('Límite de tokens alcanzado');
  } else if (error.message.includes('unavailable')) {
    console.log('API no disponible');
  } else {
    console.log('Error desconocido:', error.message);
  }
}
```

### Mejores Prácticas
1. **Verificar disponibilidad** antes de usar las APIs
2. **Medir tokens** para evitar límites
3. **Limpiar sesiones** para liberar memoria
4. **Manejar errores** apropiadamente
5. **Usar debounce** para evitar llamadas excesivas
6. **Cachear resultados** cuando sea posible

## 🔗 Enlaces Útiles

- [Chrome AI Early Preview Program](https://goo.gle/chrome-ai-dev-preview-join)
- [Documentación de Extensiones de Chrome](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Guide](https://developer.chrome.com/docs/extensions/mv3/)

---

¿Necesitas ayuda con algún caso de uso específico? ¡Consulta los ejemplos o crea un issue en el repositorio!