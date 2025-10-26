# Pruebas APIs de IA - Chrome

Proyecto para hackathon que permite probar las APIs de IA integradas en Chrome de manera modular y organizada.

## 🚀 Características

- **Summarizer API**: Resume textos con diferentes tipos, longitudes y formatos
- **Prompt API (Clasificador)**: Clasifica textos en categorías predefinidas o sugiere nuevas
- **Arquitectura modular**: Fácil de extender con nuevas APIs
- **Interfaces mínimas**: Sin estilos complejos, enfocado en funcionalidad

## 📁 Estructura del Proyecto

```
├── index.html                          # Página principal
├── js/
│   ├── app.js                         # Aplicación principal
│   ├── core/
│   │   └── ai-apis.js                 # Clase base para APIs
│   ├── apis/
│   │   ├── summarizer-api.js          # API de Summarizer
│   │   └── prompt-api.js              # API de Prompt/Clasificación
│   └── interfaces/
│       ├── summarizer-interface.js    # UI para Summarizer
│       └── classifier-interface.js    # UI para Clasificador
├── styles/
│   └── main.css                       # Estilos mínimos
└── assets/                            # Archivos originales (backup)
```

## 🛠️ Cómo Usar

### 1. Requisitos
- Chrome con APIs de IA habilitadas
- Unirse al [Early Preview Program](https://goo.gle/chrome-ai-dev-preview-join)

### 2. Funcionalidades

#### Resumir Texto
1. Ve a la pestaña "Resumir Texto"
2. Pega o escribe el texto a resumir
3. Selecciona tipo, longitud y formato
4. El resumen se genera automáticamente

#### Clasificar Texto
1. Ve a la pestaña "Clasificar Texto"
2. Escribe el texto a clasificar
3. Define las categorías separadas por comas
4. Haz clic en "Clasificar"
5. Obtén la categoría más apropiada o una sugerencia de nueva categoría

## 🔧 Agregar Nuevas APIs

### 1. Crear la API
```javascript
// js/apis/nueva-api.js
import { AIAPIBase } from '../core/ai-apis.js';

export class NuevaAPI extends AIAPIBase {
  constructor() {
    super('NuevaAPI');
  }

  async checkAvailability() {
    // Implementar verificación
  }

  async nuevaFuncionalidad(parametros) {
    // Implementar funcionalidad
  }
}
```

### 2. Crear la Interfaz
```javascript
// js/interfaces/nueva-interface.js
import { NuevaAPI } from '../apis/nueva-api.js';

export class NuevaInterface {
  constructor(containerId) {
    this.containerId = containerId;
    this.api = new NuevaAPI();
  }

  render() {
    // Crear HTML de la interfaz
  }
}
```

### 3. Integrar en la App
```javascript
// En js/app.js
import { NuevaInterface } from './interfaces/nueva-interface.js';

// Agregar en initInterfaces()
this.interfaces.nueva = new NuevaInterface('nueva-container');
this.interfaces.nueva.render();
```

## 📝 Ejemplos de Uso

### Clasificación de Texto
```javascript
const classifier = new PromptAPI();
const result = await classifier.classifyText(
  "Este artículo habla sobre los últimos avances en inteligencia artificial",
  ["tecnología", "deportes", "política"]
);

// Resultado: { type: 'existing', category: 'tecnología' }
```

### Resumen de Texto
```javascript
const summarizer = new SummarizerAPI();
const summary = await summarizer.summarize(
  "Texto largo...",
  { type: 'tldr', length: 'short', format: 'plain-text' }
);
```

## 🎯 Para el Futuro

- Agregar más APIs cuando estén disponibles
- Mejorar estilos y UX
- Agregar persistencia de configuraciones
- Implementar batch processing
- Agregar métricas de rendimiento

## 📖 Documentación Adicional

- **[USAGE.md](./USAGE.md)** - Guía completa para usar las APIs desde extensiones de Chrome
- Ejemplos de integración con extensiones del navegador
- Casos de uso prácticos y mejores prácticas
- Configuración de manifest.json y estructura de archivos

## 🐛 Troubleshooting

1. **APIs no disponibles**: Verifica que estés en Chrome con el Early Preview Program
2. **Errores de cuota**: Las APIs tienen límites de tokens, espera o reinicia la sesión
3. **Respuestas inesperadas**: Las APIs están en desarrollo, los resultados pueden variar

## 📄 Licencia

Proyecto para hackathon - Uso libre para desarrollo y pruebas.