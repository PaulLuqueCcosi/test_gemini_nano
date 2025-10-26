/**
 * Interfaz para el Summarizer API
 * Maneja la UI y interacciones del usuario
 */

import { SummarizerAPI } from '../apis/summarizer-api.js';

export class SummarizerInterface {
  constructor(containerId) {
    this.containerId = containerId;
    this.api = new SummarizerAPI();
    this.debounceTimer = null;
  }

  /**
   * Renderiza la interfaz
   */
  render() {
    const container = document.getElementById(this.containerId);
    container.innerHTML = `
      <div class="api-section">
        <h2>📝 Resumir Texto</h2>
        
        <div class="input-group">
          <label for="summarizer-input">Texto a resumir:</label>
          <textarea id="summarizer-input" placeholder="Escribe o pega el texto que quieres resumir..."></textarea>
        </div>

        <div class="controls">
          <div class="control-group">
            <label for="summary-type">Tipo:</label>
            <select id="summary-type">
              <option value="key-points">Puntos Clave</option>
              <option value="tldr" selected>TL;DR</option>
              <option value="teaser">Teaser</option>
              <option value="headline">Titular</option>
            </select>
          </div>

          <div class="control-group">
            <label for="summary-length">Longitud:</label>
            <select id="summary-length">
              <option value="short">Corto</option>
              <option value="medium" selected>Medio</option>
              <option value="long">Largo</option>
            </select>
          </div>

          <div class="control-group">
            <label for="summary-format">Formato:</label>
            <select id="summary-format">
              <option value="plain-text" selected>Texto plano</option>
              <option value="markdown">Markdown</option>
            </select>
          </div>
        </div>

        <div class="usage-info">
          <span id="summarizer-usage">Tokens: 0/0</span>
        </div>

        <div class="output-group">
          <label>Resumen:</label>
          <div id="summarizer-output" class="output-box">El resumen aparecerá aquí...</div>
        </div>

        <div id="summarizer-error" class="error-message" style="display: none;"></div>
      </div>
    `;

    this.initEventListeners();
    this.checkAPIAvailability();
  }

  /**
   * Inicializa los event listeners
   */
  initEventListeners() {
    const input = document.getElementById('summarizer-input');
    const type = document.getElementById('summary-type');
    const length = document.getElementById('summary-length');
    const format = document.getElementById('summary-format');

    const handleChange = () => this.debouncedSummarize();

    input.addEventListener('input', handleChange);
    type.addEventListener('change', handleChange);
    length.addEventListener('change', handleChange);
    format.addEventListener('change', handleChange);
  }

  /**
   * Verifica disponibilidad de la API
   */
  async checkAPIAvailability() {
    const availability = await this.api.checkAvailability();
    
    if (!this.api.showAvailabilityError(availability, 'summarizer-error')) {
      // Deshabilitar controles si no está disponible
      const controls = document.querySelectorAll('#' + this.containerId + ' input, #' + this.containerId + ' select, #' + this.containerId + ' textarea');
      controls.forEach(control => control.disabled = true);
    }
  }

  /**
   * Genera resumen con debounce
   */
  debouncedSummarize() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.generateSummary(), 1000);
  }

  /**
   * Genera el resumen
   */
  async generateSummary() {
    const input = document.getElementById('summarizer-input');
    const output = document.getElementById('summarizer-output');
    const usageSpan = document.getElementById('summarizer-usage');
    
    const text = input.value.trim();
    if (!text) {
      output.textContent = 'El resumen aparecerá aquí...';
      usageSpan.textContent = 'Tokens: 0/0';
      return;
    }

    try {
      output.textContent = 'Generando resumen...';

      const options = {
        type: document.getElementById('summary-type').value,
        length: document.getElementById('summary-length').value,
        format: document.getElementById('summary-format').value
      };

      // Medir uso primero
      const usage = await this.api.measureUsage(text, options);
      usageSpan.textContent = `Tokens: ${usage.usage}/${usage.quota} (${usage.percentage}%)`;

      // Generar resumen
      const summary = await this.api.summarize(text, options);
      output.textContent = summary;

    } catch (error) {
      output.textContent = `Error: ${error.message}`;
      console.error('Error generando resumen:', error);
    }
  }
}