/**
 * Módulo base para las APIs de IA de Chrome
 * Proporciona funcionalidades comunes y verificación de disponibilidad
 */

export class AIAPIBase {
  constructor(apiName) {
    this.apiName = apiName;
  }

  /**
   * Verifica si la API está disponible en el navegador
   */
  async checkAvailability() {
    throw new Error('checkAvailability debe ser implementado por la subclase');
  }

  /**
   * Muestra mensajes de error según disponibilidad
   */
  showAvailabilityError(availability, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return false;

    let message = '';
    let shouldShow = false;

    switch (availability) {
      case 'unavailable':
        message = `La API ${this.apiName} no está disponible. Únete al <a href="https://goo.gle/chrome-ai-dev-preview-join">Early Preview Program</a>.`;
        shouldShow = true;
        break;
      case 'unsupported':
        message = `Tu dispositivo no puede ejecutar la API ${this.apiName}. Revisa los requisitos del dispositivo.`;
        shouldShow = true;
        break;
    }

    if (shouldShow) {
      container.innerHTML = message;
      container.style.display = 'block';
      return false;
    }

    container.style.display = 'none';
    return true;
  }
}