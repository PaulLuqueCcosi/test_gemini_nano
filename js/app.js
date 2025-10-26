/**
 * Aplicación principal para probar las APIs de IA de Chrome
 * Inicializa y maneja las diferentes interfaces
 */

import { SummarizerInterface } from './interfaces/summarizer-interface.js';
import { ClassifierInterface } from './interfaces/classifier-interface.js';

class AITestApp {
  constructor() {
    this.interfaces = {};
  }

  /**
   * Inicializa la aplicación
   */
  async init() {
    this.createLayout();
    this.initInterfaces();
    this.setupNavigation();
  }

  /**
   * Crea el layout básico de la aplicación
   */
  createLayout() {
    document.body.innerHTML = `
      <div class="app-container">
        <header class="app-header">
          <h1>🤖 Pruebas APIs de IA - Chrome</h1>
          <p>Interfaces mínimas para probar Summarizer API y Prompt API</p>
        </header>

        <nav class="app-nav">
          <button class="nav-btn active" data-section="summarizer">Resumir Texto</button>
          <button class="nav-btn" data-section="classifier">Clasificar Texto</button>
        </nav>

        <main class="app-main">
          <div id="summarizer-container" class="section-container active"></div>
          <div id="classifier-container" class="section-container"></div>
        </main>

        <footer class="app-footer">
          <p>🚀 Hackathon - Pruebas de APIs de IA integradas en Chrome</p>
          <p><small>Únete al <a href="https://goo.gle/chrome-ai-dev-preview-join" target="_blank">Early Preview Program</a> para acceder a estas APIs.</small></p>
        </footer>
      </div>
    `;
  }

  /**
   * Inicializa las interfaces de cada API
   */
  initInterfaces() {
    // Interfaz del Summarizer
    this.interfaces.summarizer = new SummarizerInterface('summarizer-container');
    this.interfaces.summarizer.render();

    // Interfaz del Classifier
    this.interfaces.classifier = new ClassifierInterface('classifier-container');
    this.interfaces.classifier.render();
  }

  /**
   * Configura la navegación entre secciones
   */
  setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const containers = document.querySelectorAll('.section-container');

    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetSection = btn.dataset.section;

        // Actualizar botones activos
        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Mostrar/ocultar contenedores
        containers.forEach(container => {
          if (container.id === `${targetSection}-container`) {
            container.classList.add('active');
          } else {
            container.classList.remove('active');
          }
        });
      });
    });
  }

  /**
   * Limpia recursos al cerrar la aplicación
   */
  destroy() {
    Object.values(this.interfaces).forEach(interfaceInstance => {
      if (interfaceInstance.destroy) {
        interfaceInstance.destroy();
      }
    });
  }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', async () => {
  const app = new AITestApp();
  await app.init();

  // Limpiar recursos al cerrar la ventana
  window.addEventListener('beforeunload', () => {
    app.destroy();
  });
});

export { AITestApp };