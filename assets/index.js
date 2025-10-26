/**
 * Polyfill para modulepreload
 * Asegura compatibilidad con navegadores que no soportan rel="modulepreload"
 */
function initModulePreloadPolyfill() {
  const relList = document.createElement("link").relList;
  
  // Si el navegador ya soporta modulepreload, no hacer nada
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }

  // Precargar todos los links modulepreload existentes
  const existingLinks = document.querySelectorAll('link[rel="modulepreload"]');
  existingLinks.forEach(link => preloadModule(link));

  // Observar nuevos links modulepreload agregados dinámicamente
  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mutation => {
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach(node => {
          if (node.tagName === "LINK" && node.rel === "modulepreload") {
            preloadModule(node);
          }
        });
      }
    });
  });

  observer.observe(document, {
    childList: true,
    subtree: true,
  });

  /**
   * Construye opciones de fetch basadas en atributos del link
   */
  function buildFetchOptions(link) {
    const options = {};
    
    if (link.integrity) {
      options.integrity = link.integrity;
    }
    
    if (link.referrerPolicy) {
      options.referrerPolicy = link.referrerPolicy;
    }
    
    // Configurar credenciales según crossOrigin
    if (link.crossOrigin === "use-credentials") {
      options.credentials = "include";
    } else if (link.crossOrigin === "anonymous") {
      options.credentials = "omit";
    } else {
      options.credentials = "same-origin";
    }
    
    return options;
  }

  /**
   * Precarga un módulo usando fetch
   */
  function preloadModule(link) {
    // Evitar precargar el mismo link múltiples veces
    if (link.ep) return;
    link.ep = true;
    
    const fetchOptions = buildFetchOptions(link);
    fetch(link.href, fetchOptions);
  }
}

/**
 * Clase para manejar el AI Summarizer API
 */
class AISummarizerManager {
  constructor(config = {}) {
    this.config = {
      inputSelector: config.inputSelector || "#input",
      typeSelector: config.typeSelector || "#type",
      formatSelector: config.formatSelector || "#format",
      lengthSelector: config.lengthSelector || "#length",
      characterCountSelector: config.characterCountSelector || "#character-count",
      unsupportedMessageSelector: config.unsupportedMessageSelector || "#summarization-unsupported",
      unavailableMessageSelector: config.unavailableMessageSelector || "#summarization-unavailable",
      outputSelector: config.outputSelector || "#output",
      debounceDelay: config.debounceDelay || 1000,
    };

    this.elements = this.getElements();
    this.debounceTimer = null;
    this.currentSummarizer = null;
  }

  /**
   * Obtiene todos los elementos del DOM
   */
  getElements() {
    return {
      input: document.querySelector(this.config.inputSelector),
      type: document.querySelector(this.config.typeSelector),
      format: document.querySelector(this.config.formatSelector),
      length: document.querySelector(this.config.lengthSelector),
      characterCount: document.querySelector(this.config.characterCountSelector),
      unsupportedMessage: document.querySelector(this.config.unsupportedMessageSelector),
      unavailableMessage: document.querySelector(this.config.unavailableMessageSelector),
      output: document.querySelector(this.config.outputSelector),
    };
  }

  /**
   * Verifica si la API de Summarizer está disponible
   */
  async checkAvailability() {
    if (!window.Summarizer) {
      return "unavailable";
    }

    const availability = await window.Summarizer.availability();
    return availability === "available" || availability === "downloadable" 
      ? "ready" 
      : "unsupported";
  }

  /**
   * Crea una instancia del summarizer con configuración específica
   */
  async createSummarizer(type = "tldr", format = "plain-text", length = "medium") {
    const availability = await this.checkAvailability();
    
    if (availability !== "ready") {
      throw new Error("AI Summarization is not supported");
    }

    return await window.Summarizer.create({
      type,
      format,
      length,
    });
  }

  /**
   * Genera un resumen del texto de entrada
   */
  async generateSummary() {
    const { input, type, format, length, characterCount, output } = this.elements;

    try {
      output.textContent = "Generating summary...";

      // Crear summarizer con configuración actual
      const summarizer = await this.createSummarizer(
        type.value,
        format.value,
        length.value
      );

      // Medir uso de entrada
      const inputUsage = await summarizer.measureInputUsage(input.value);
      characterCount.textContent = `${inputUsage.toFixed()} of ${summarizer.inputQuota}`;

      // Generar resumen
      const summary = await summarizer.summarize(input.value);
      
      // Limpiar
      summarizer.destroy();
      
      // Mostrar resultado
      output.textContent = summary;
    } catch (error) {
      output.textContent = `Error: ${error.message}`;
      console.error("Error generating summary:", error);
    }
  }

  /**
   * Función debounced para generar resumen
   */
  debouncedGenerateSummary() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(
      () => this.generateSummary(),
      this.config.debounceDelay
    );
  }

  /**
   * Inicializa event listeners
   */
  initEventListeners() {
    const { input, type, format, length } = this.elements;

    // Listener para cambios en configuración
    const configChangeHandler = () => this.debouncedGenerateSummary();
    
    type.addEventListener("change", configChangeHandler);
    format.addEventListener("change", configChangeHandler);
    length.addEventListener("change", configChangeHandler);

    // Listener para input de texto
    input.addEventListener("input", configChangeHandler);
  }

  /**
   * Muestra mensajes de error según disponibilidad
   */
  showAvailabilityMessages(availability) {
    const { unsupportedMessage, unavailableMessage } = this.elements;

    if (availability === "unavailable") {
      unavailableMessage.style.display = "block";
      return false;
    }

    if (availability === "unsupported") {
      unsupportedMessage.style.display = "block";
      return false;
    }

    return true;
  }

  /**
   * Inicializa el manager
   */
  async init() {
    const availability = await this.checkAvailability();
    
    if (!this.showAvailabilityMessages(availability)) {
      return;
    }

    this.initEventListeners();
  }
}

/**
 * Inicialización de la aplicación
 */
async function initApp() {
  // Inicializar polyfill
  initModulePreloadPolyfill();

  // Crear e inicializar el manager
  const summarizerManager = new AISummarizerManager({
    // Configuración personalizada (opcional)
    debounceDelay: 1000,
  });

  await summarizerManager.init();
}

// Iniciar cuando el DOM esté listo
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

/**
 * Exportar para uso en módulos
 */
export { AISummarizerManager, initModulePreloadPolyfill };


/**
 * Gestor para la API de Prompt (Gemini Nano) de Chrome
 * Proporciona una interfaz simplificada para interactuar con el modelo de lenguaje integrado
 */
class PromptAPIManager {
  constructor(config = {}) {
    this.config = {
      systemPrompt: config.systemPrompt || 'You are a helpful and friendly assistant.',
      temperature: config.temperature || null,
      topK: config.topK || null,
      expectedInputs: config.expectedInputs || [{ type: 'text', languages: ['en'] }],
      expectedOutputs: config.expectedOutputs || [{ type: 'text', languages: ['en'] }],
      initialPrompts: config.initialPrompts || [],
      ...config
    };

    this.session = null;
    this.modelParams = null;
    this.abortController = null;
  }

  /**
   * Verifica la disponibilidad de la API y el modelo
   * @returns {Promise<string>} Estado: 'available', 'downloadable', 'downloading', 'unavailable'
   */
  async checkAvailability(options = {}) {
    if (!window.LanguageModel) {
      return 'unavailable';
    }

    try {
      const availability = await window.LanguageModel.availability(options);
      return availability;
    } catch (error) {
      console.error('Error checking availability:', error);
      return 'unavailable';
    }
  }

  /**
   * Obtiene los parámetros del modelo (temperatura, topK, etc.)
   * @returns {Promise<Object>} Parámetros del modelo
   */
  async getModelParams() {
    if (this.modelParams) {
      return this.modelParams;
    }

    try {
      this.modelParams = await window.LanguageModel.params();
      return this.modelParams;
    } catch (error) {
      console.error('Error getting model params:', error);
      throw error;
    }
  }

  /**
   * Crea una nueva sesión con el modelo
   * @param {Object} options Opciones adicionales para la sesión
   * @returns {Promise<Object>} Sesión creada
   */
  async createSession(options = {}) {
    const availability = await this.checkAvailability();

    if (availability === 'unavailable') {
      throw new Error('La API de Prompt no está disponible en este navegador');
    }

    // Obtener parámetros del modelo si no están configurados
    const params = await this.getModelParams();

    // Preparar opciones de la sesión
    const sessionOptions = {
      temperature: this.config.temperature || params.defaultTemperature,
      topK: this.config.topK || params.defaultTopK,
      expectedInputs: this.config.expectedInputs,
      expectedOutputs: this.config.expectedOutputs,
      ...options
    };

    // Agregar system prompt a initialPrompts si existe
    if (this.config.systemPrompt && !sessionOptions.initialPrompts) {
      sessionOptions.initialPrompts = [
        { role: 'system', content: this.config.systemPrompt },
        ...this.config.initialPrompts
      ];
    }

    // Agregar monitor para progreso de descarga
    if (availability === 'downloadable' || availability === 'downloading') {
      sessionOptions.monitor = (monitor) => {
        monitor.addEventListener('downloadprogress', (event) => {
          const progress = (event.loaded * 100).toFixed(2);
          console.log(`Descargando modelo: ${progress}%`);
          
          // Callback opcional para UI
          if (this.config.onDownloadProgress) {
            this.config.onDownloadProgress(progress);
          }
        });
      };
    }

    try {
      this.session = await window.LanguageModel.create(sessionOptions);
      return this.session;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  }

  /**
   * Envía un prompt al modelo y espera la respuesta completa
   * @param {string|Array} prompt Texto o array de mensajes
   * @param {Object} options Opciones adicionales (signal, responseConstraint, etc.)
   * @returns {Promise<string>} Respuesta del modelo
   */
  async prompt(prompt, options = {}) {
    if (!this.session) {
      await this.createSession();
    }

    try {
      const result = await this.session.prompt(prompt, options);
      return result;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Prompt abortado por el usuario');
        return null;
      }
      console.error('Error en prompt:', error);
      throw error;
    }
  }

  /**
   * Envía un prompt al modelo y recibe respuesta en streaming
   * @param {string|Array} prompt Texto o array de mensajes
   * @param {Object} options Opciones adicionales
   * @returns {Promise<ReadableStream>} Stream de respuesta
   */
  async promptStreaming(prompt, options = {}) {
    if (!this.session) {
      await this.createSession();
    }

    try {
      const stream = await this.session.promptStreaming(prompt, options);
      return stream;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Streaming abortado por el usuario');
        return null;
      }
      console.error('Error en promptStreaming:', error);
      throw error;
    }
  }

  /**
   * Procesa un stream y ejecuta callback por cada chunk
   * @param {ReadableStream} stream Stream de respuesta
   * @param {Function} onChunk Callback para cada chunk
   * @returns {Promise<string>} Respuesta completa
   */
  async processStream(stream, onChunk) {
    let fullResponse = '';

    try {
      for await (const chunk of stream) {
        fullResponse = chunk; // El chunk contiene el texto acumulado
        if (onChunk) {
          onChunk(chunk);
        }
      }
      return fullResponse;
    } catch (error) {
      console.error('Error procesando stream:', error);
      throw error;
    }
  }

  /**
   * Agrega mensajes adicionales a la sesión sin solicitar respuesta
   * @param {Array} messages Array de mensajes para agregar
   * @returns {Promise<void>}
   */
  async appendMessages(messages) {
    if (!this.session) {
      throw new Error('No hay sesión activa. Crea una sesión primero.');
    }

    try {
      await this.session.append(messages);
    } catch (error) {
      console.error('Error agregando mensajes:', error);
      throw error;
    }
  }

  /**
   * Mide el uso de entrada para un prompt
   * @param {string|Array} prompt Prompt a medir
   * @param {Object} options Opciones (responseConstraint, etc.)
   * @returns {Promise<number>} Tokens usados
   */
  async measureInputUsage(prompt, options = {}) {
    if (!this.session) {
      await this.createSession();
    }

    try {
      const usage = await this.session.measureInputUsage(prompt, options);
      return usage;
    } catch (error) {
      console.error('Error midiendo uso de entrada:', error);
      throw error;
    }
  }

  /**
   * Obtiene el uso actual de tokens de la sesión
   * @returns {Object} {usage: number, quota: number, percentage: number}
   */
  getSessionUsage() {
    if (!this.session) {
      return { usage: 0, quota: 0, percentage: 0 };
    }

    const usage = this.session.inputUsage || 0;
    const quota = this.session.inputQuota || 0;
    const percentage = quota > 0 ? ((usage / quota) * 100).toFixed(2) : 0;

    return { usage, quota, percentage };
  }

  /**
   * Clona la sesión actual (mantiene initialPrompts, resetea contexto)
   * @param {Object} options Opciones adicionales
   * @returns {Promise<Object>} Nueva sesión clonada
   */
  async cloneSession(options = {}) {
    if (!this.session) {
      throw new Error('No hay sesión activa para clonar');
    }

    try {
      const clonedSession = await this.session.clone(options);
      return clonedSession;
    } catch (error) {
      console.error('Error clonando sesión:', error);
      throw error;
    }
  }

  /**
   * Crea un nuevo gestor con una sesión clonada
   * @returns {Promise<PromptAPIManager>} Nuevo gestor con sesión clonada
   */
  async cloneManager() {
    const clonedSession = await this.cloneSession();
    const newManager = new PromptAPIManager(this.config);
    newManager.session = clonedSession;
    newManager.modelParams = this.modelParams;
    return newManager;
  }

  /**
   * Destruye la sesión actual y libera recursos
   */
  destroySession() {
    if (this.session) {
      this.session.destroy();
      this.session = null;
    }
  }

  /**
   * Aborta la operación actual (prompt o streaming)
   */
  abort() {
    if (this.abortController) {
      this.abortController.abort();
    }
  }

  /**
   * Crea un AbortController para operaciones cancelables
   * @returns {AbortSignal} Signal para pasar a prompt/promptStreaming
   */
  createAbortSignal() {
    this.abortController = new AbortController();
    return this.abortController.signal;
  }

  /**
   * Verifica si la sesión está activa
   * @returns {boolean}
   */
  hasActiveSession() {
    return this.session !== null;
  }
}

/**
 * Utilidades adicionales para trabajar con la API de Prompt
 */
class PromptAPIUtils {
  /**
   * Crea un esquema JSON para respuestas estructuradas
   * @param {Object} schema Esquema JSON
   * @returns {Object} Objeto de opciones para prompt
   */
  static createJSONConstraint(schema) {
    return { responseConstraint: schema };
  }

  /**
   * Crea mensajes de conversación
   * @param {Array} messages Array de {role, content}
   * @returns {Array} Mensajes formateados
   */
  static formatConversation(messages) {
    return messages.map(msg => ({
      role: msg.role,
      content: msg.content,
      prefix: msg.prefix || undefined
    }));
  }

  /**
   * Crea un mensaje con contenido multimodal
   * @param {Array} contents Array de {type, value}
   * @returns {Object} Mensaje formateado
   */
  static createMultimodalMessage(role, contents) {
    return {
      role,
      content: contents.map(item => ({
        type: item.type,
        value: item.value
      }))
    };
  }

  /**
   * Convierte un File a formato para la API
   * @param {File} file Archivo (imagen o audio)
   * @returns {Promise<Object>} Objeto con type y value
   */
  static async fileToAPIFormat(file) {
    const type = file.type.startsWith('image/') ? 'image' : 'audio';
    return { type, value: file };
  }

  /**
   * Valida la disponibilidad antes de usar la API
   * @returns {Promise<boolean>} true si está disponible
   */
  static async validateAvailability() {
    if (!window.LanguageModel) {
      console.error('La API de Prompt no está disponible en este navegador');
      return false;
    }

    const availability = await window.LanguageModel.availability();
    
    if (availability === 'unavailable') {
      console.error('El modelo no está disponible en este dispositivo');
      return false;
    }

    return true;
  }
}

/**
 * Ejemplo de uso completo
 */
async function exampleUsage() {
  // Verificar disponibilidad
  const isAvailable = await PromptAPIUtils.validateAvailability();
  if (!isAvailable) return;

  // Crear gestor con configuración
  const promptManager = new PromptAPIManager({
    systemPrompt: 'Eres un asistente experto en programación JavaScript.',
    temperature: 1.2,
    onDownloadProgress: (progress) => {
      console.log(`Progreso de descarga: ${progress}%`);
    }
  });

  // Crear sesión
  await promptManager.createSession();

  // Prompt simple
  const response = await promptManager.prompt('Explica qué es una closure en JavaScript');
  console.log(response);

  // Prompt con streaming
  // const stream = await promptManager.promptStreaming('Escribe un tutorial largo sobre async/await');
  // await promptManager.processStream(stream, (chunk) => {
    // console.log('Chunk recibido:', chunk);
  // });

  // Medir uso de tokens
  const usage = promptManager.getSessionUsage();
  console.log(`Tokens usados: ${usage.usage}/${usage.quota} (${usage.percentage}%)`);

  // Respuesta con esquema JSON
  const schema = { type: "object", properties: { rating: { type: "number" } } };
  const jsonResponse = await promptManager.prompt(
    'Califica este código del 1-10',
    PromptAPIUtils.createJSONConstraint(schema)
  );
  console.log(JSON.parse(jsonResponse));

  // Destruir sesión
  promptManager.destroySession();
}

// Exportar para uso en módulos
export { PromptAPIManager, PromptAPIUtils, exampleUsage };