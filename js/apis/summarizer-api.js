/**
 * API de Summarizer de Chrome
 * Maneja la funcionalidad de resumen de texto
 */

import { AIAPIBase } from '../core/ai-apis.js';

export class SummarizerAPI extends AIAPIBase {
  constructor() {
    super('Summarizer');
    this.currentSummarizer = null;
  }

  /**
   * Verifica disponibilidad de la API
   */
  async checkAvailability() {
    if (!window.Summarizer) {
      return 'unavailable';
    }

    const availability = await window.Summarizer.availability();
    return availability === 'available' || availability === 'downloadable' 
      ? 'ready' 
      : 'unsupported';
  }

  /**
   * Crea un summarizer con configuración específica
   */
  async createSummarizer(options = {}) {
    const { type = 'tldr', format = 'plain-text', length = 'medium' } = options;
    
    const availability = await this.checkAvailability();
    if (availability !== 'ready') {
      throw new Error('AI Summarization no está soportado');
    }

    return await window.Summarizer.create({ type, format, length });
  }

  /**
   * Resume un texto
   */
  async summarize(text, options = {}) {
    try {
      const summarizer = await this.createSummarizer(options);
      const summary = await summarizer.summarize(text);
      
      // Limpiar recursos
      summarizer.destroy();
      
      return summary;
    } catch (error) {
      console.error('Error en summarize:', error);
      throw error;
    }
  }

  /**
   * Mide el uso de entrada para un texto
   */
  async measureUsage(text, options = {}) {
    try {
      const summarizer = await this.createSummarizer(options);
      const usage = await summarizer.measureInputUsage(text);
      const quota = summarizer.inputQuota;
      
      summarizer.destroy();
      
      return { usage, quota, percentage: ((usage / quota) * 100).toFixed(2) };
    } catch (error) {
      console.error('Error midiendo uso:', error);
      throw error;
    }
  }
}