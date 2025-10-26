/**
 * Interfaz para clasificación de texto usando Prompt API
 * Permite clasificar texto en categorías predefinidas
 */

import { PromptAPI } from '../apis/prompt-api.js';

export class ClassifierInterface {
  constructor(containerId) {
    this.containerId = containerId;
    this.api = new PromptAPI();
  }

  /**
   * Renderiza la interfaz
   */
  render() {
    const container = document.getElementById(this.containerId);
    container.innerHTML = `
      <div class="api-section">
        <h2>🏷️ Clasificar Texto</h2>
        
        <div class="input-group">
          <label for="classifier-text">Texto a clasificar:</label>
          <textarea id="classifier-text" placeholder="Escribe el texto que quieres clasificar..."></textarea>
        </div>

        <div class="input-group">
          <label for="classifier-categories">Categorías (separadas por comas):</label>
          <input type="text" id="classifier-categories" 
                 placeholder="tecnología, deportes, política, entretenimiento" 
                 value="tecnología, deportes, política, entretenimiento">
        </div>

        <button id="classify-btn" class="action-btn">Clasificar</button>

        <div class="output-group">
          <label>Resultado:</label>
          <div id="classifier-output" class="output-box">El resultado aparecerá aquí...</div>
        </div>

        <div class="usage-info">
          <span id="classifier-usage">Tokens: 0/0</span>
        </div>

        <div id="classifier-error" class="error-message" style="display: none;"></div>
      </div>
    `;

    this.initEventListeners();
    this.checkAPIAvailability();
  }

  /**
   * Inicializa los event listeners
   */
  initEventListeners() {
    const classifyBtn = document.getElementById('classify-btn');
    const textInput = document.getElementById('classifier-text');

    classifyBtn.addEventListener('click', () => this.classifyText());
    
    // Permitir clasificar con Enter (Ctrl+Enter en textarea)
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.ctrlKey) {
        this.classifyText();
      }
    });
  }

  /**
   * Verifica disponibilidad de la API
   */
  async checkAPIAvailability() {
    const availability = await this.api.checkAvailability();
    
    if (!this.api.showAvailabilityError(availability, 'classifier-error')) {
      // Deshabilitar controles si no está disponible
      const controls = document.querySelectorAll('#' + this.containerId + ' input, #' + this.containerId + ' textarea, #' + this.containerId + ' button');
      controls.forEach(control => control.disabled = true);
    }
  }

  /**
   * Clasifica el texto
   */
  async classifyText() {
    const textInput = document.getElementById('classifier-text');
    const categoriesInput = document.getElementById('classifier-categories');
    const output = document.getElementById('classifier-output');
    const usageSpan = document.getElementById('classifier-usage');
    const classifyBtn = document.getElementById('classify-btn');

    const text = textInput.value.trim();
    const categoriesText = categoriesInput.value.trim();

    if (!text) {
      output.innerHTML = '<span class="error">Por favor, ingresa un texto para clasificar.</span>';
      return;
    }

    if (!categoriesText) {
      output.innerHTML = '<span class="error">Por favor, ingresa al menos una categoría.</span>';
      return;
    }

    const categories = categoriesText.split(',').map(cat => cat.trim()).filter(cat => cat);

    try {
      classifyBtn.disabled = true;
      classifyBtn.textContent = 'Clasificando...';
      output.textContent = 'Analizando texto...';

      const result = await this.api.classifyText(text, categories);
      
      // Mostrar resultado
      this.displayResult(result, categories);

      // Mostrar uso de tokens
      const usage = this.api.getUsageInfo();
      usageSpan.textContent = `Tokens: ${usage.usage}/${usage.quota} (${usage.percentage}%)`;

    } catch (error) {
      output.innerHTML = `<span class="error">Error: ${error.message}</span>`;
      console.error('Error clasificando texto:', error);
    } finally {
      classifyBtn.disabled = false;
      classifyBtn.textContent = 'Clasificar';
    }
  }

  /**
   * Muestra el resultado de la clasificación
   */
  displayResult(result, originalCategories) {
    const output = document.getElementById('classifier-output');
    
    if (result.type === 'existing') {
      output.innerHTML = `
        <div class="result-success">
          <strong>✅ Categoría encontrada:</strong> ${result.category}
        </div>
      `;
    } else if (result.type === 'new') {
      output.innerHTML = `
        <div class="result-new">
          <strong>💡 Nueva categoría sugerida:</strong> ${result.category}
          <br>
          <small>El texto no encaja bien en las categorías existentes.</small>
        </div>
      `;
    }
  }

  /**
   * Destruye la sesión de la API
   */
  destroy() {
    this.api.destroySession();
  }
}