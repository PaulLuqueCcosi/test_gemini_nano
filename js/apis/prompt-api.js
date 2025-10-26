/**
 * API de Prompt (Gemini Nano) de Chrome
 * Maneja la funcionalidad de chat y clasificación
 */

import { AIAPIBase } from '../core/ai-apis.js';

export class PromptAPI extends AIAPIBase {
  constructor() {
    super('Prompt');
    this.session = null;
  }

  /**
   * Verifica disponibilidad de la API
   */
  async checkAvailability() {
    if (!window.LanguageModel) {
      return 'unavailable';
    }

    try {
      const availability = await window.LanguageModel.availability();
      return availability;
    } catch (error) {
      console.error('Error verificando disponibilidad:', error);
      return 'unavailable';
    }
  }

  /**
   * Crea una sesión con el modelo
   */
  async createSession(systemPrompt = 'Eres un asistente útil.') {
    const availability = await this.checkAvailability();
    
    if (availability === 'unavailable') {
      throw new Error('La API de Prompt no está disponible');
    }

    try {
      this.session = await window.LanguageModel.create({
        initialPrompts: [
          { role: 'system', content: systemPrompt }
        ]
      });
      
      return this.session;
    } catch (error) {
      console.error('Error creando sesión:', error);
      throw error;
    }
  }

  /**
   * Envía un prompt y obtiene respuesta
   */
  async prompt(text, systemPrompt) {
    if (!this.session) {
      await this.createSession(systemPrompt);
    }

    try {
      const response = await this.session.prompt(text);
      return response;
    } catch (error) {
      console.error('Error en prompt:', error);
      throw error;
    }
  }

  /**
   * Clasifica un texto en categorías
   */
  async classifyText(text, categories) {
    const systemPrompt = `Eres un clasificador de texto. Tu tarea es clasificar el texto en una de estas categorías: ${categories.join(', ')}.

Responde SOLO con el nombre de la categoría más apropiada, o si ninguna encaja bien, sugiere una nueva categoría que sería más apropiada.

Formato de respuesta:
- Si encaja en una categoría existente: "CATEGORIA: [nombre]"
- Si necesita nueva categoría: "NUEVA: [nombre_nueva_categoria]"`;

    try {
      const response = await this.prompt(text, systemPrompt);
      return this.parseClassificationResponse(response);
    } catch (error) {
      console.error('Error clasificando texto:', error);
      throw error;
    }
  }

  /**
   * Parsea la respuesta de clasificación
   */
  parseClassificationResponse(response) {
    const cleanResponse = response.trim();
    
    if (cleanResponse.startsWith('CATEGORIA:')) {
      return {
        type: 'existing',
        category: cleanResponse.replace('CATEGORIA:', '').trim()
      };
    } else if (cleanResponse.startsWith('NUEVA:')) {
      return {
        type: 'new',
        category: cleanResponse.replace('NUEVA:', '').trim()
      };
    } else {
      // Fallback si no sigue el formato
      return {
        type: 'existing',
        category: cleanResponse
      };
    }
  }

  /**
   * Destruye la sesión
   */
  destroySession() {
    if (this.session) {
      this.session.destroy();
      this.session = null;
    }
  }

  /**
   * Obtiene información de uso de tokens
   */
  getUsageInfo() {
    if (!this.session) {
      return { usage: 0, quota: 0, percentage: 0 };
    }

    const usage = this.session.inputUsage || 0;
    const quota = this.session.inputQuota || 0;
    const percentage = quota > 0 ? ((usage / quota) * 100).toFixed(2) : 0;

    return { usage, quota, percentage };
  }
}