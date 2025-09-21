/**
 * TF Widgets Core - Shared utilities for all TF Widgets
 */

// DOM Utilities
export const DOM = {
  /**
   * Safely escape HTML content
   */
  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Create element with attributes and children
   */
  createElement(tag, attributes = {}, children = []) {
    const element = document.createElement(tag);
    
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'innerHTML') {
        element.innerHTML = value;
      } else if (key.startsWith('data-')) {
        element.setAttribute(key, value);
      } else {
        element[key] = value;
      }
    });
    
    children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else {
        element.appendChild(child);
      }
    });
    
    return element;
  },

  /**
   * Generate unique ID
   */
  generateId(prefix = 'tf-widget') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Inject CSS styles
   */
  injectStyles(css, id) {
    if (id && document.getElementById(id)) return;
    
    const style = document.createElement('style');
    if (id) style.id = id;
    style.textContent = css;
    document.head.appendChild(style);
    return style;
  }
};

// Date and Time Utilities
export const DateTime = {
  /**
   * Parse date string to timestamp
   */
  parseDate(dateString) {
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date.getTime();
  },

  /**
   * Format time duration
   */
  formatDuration(milliseconds, format = 'dhms', labels = {}) {
    const defaultLabels = {
      days: 'д',
      hours: 'ч',
      minutes: 'м',
      seconds: 'с'
    };
    
    const finalLabels = { ...defaultLabels, ...labels };
    const totalSeconds = Math.floor(milliseconds / 1000);
    
    const days = Math.floor(totalSeconds / (24 * 60 * 60));
    const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
    const seconds = totalSeconds % 60;
    
    const parts = [];
    
    if (format.includes('d') && days > 0) {
      parts.push(`${days}${finalLabels.days}`);
    }
    
    if (format.includes('h')) {
      parts.push(`${String(hours).padStart(2, '0')}${finalLabels.hours}`);
    }
    
    if (format.includes('m')) {
      parts.push(`${String(minutes).padStart(2, '0')}${finalLabels.minutes}`);
    }
    
    if (format.includes('s')) {
      parts.push(`${String(seconds).padStart(2, '0')}${finalLabels.seconds}`);
    }
    
    return parts.join(' ');
  },

  /**
   * Get time until date
   */
  getTimeUntil(endDate) {
    const end = typeof endDate === 'string' ? new Date(endDate).getTime() : endDate;
    const now = Date.now();
    return Math.max(0, end - now);
  },

  /**
   * Check if date is in the past
   */
  isPast(date) {
    const timestamp = typeof date === 'string' ? new Date(date).getTime() : date;
    return timestamp < Date.now();
  }
};

// Config Management
export const Config = {
  /**
   * Deep merge objects
   */
  merge(target, ...sources) {
    if (!sources.length) return target;
    const source = sources.shift();

    if (this.isObject(target) && this.isObject(source)) {
      for (const key in source) {
        if (this.isObject(source[key])) {
          if (!target[key]) Object.assign(target, { [key]: {} });
          this.merge(target[key], source[key]);
        } else {
          Object.assign(target, { [key]: source[key] });
        }
      }
    }

    return this.merge(target, ...sources);
  },

  /**
   * Check if value is object
   */
  isObject(item) {
    return item && typeof item === 'object' && !Array.isArray(item);
  },

  /**
   * Load config from URL
   */
  async loadConfig(url) {
    try {
      const response = await fetch(url + '?v=' + Date.now());
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn(`[TFWidgets] Failed to load config from ${url}:`, error.message);
      return null;
    }
  },

  /**
   * Validate config object
   */
  validate(config, schema) {
    const errors = [];
    
    Object.entries(schema).forEach(([key, rules]) => {
      const value = config[key];
      
      if (rules.required && (value === undefined || value === null)) {
        errors.push(`${key} is required`);
      }
      
      if (value !== undefined && rules.type && typeof value !== rules.type) {
        errors.push(`${key} must be of type ${rules.type}`);
      }
      
      if (rules.validate && !rules.validate(value)) {
        errors.push(`${key} failed validation`);
      }
    });
    
    return errors;
  }
};

// Widget Base Class
export class WidgetBase {
  constructor(element, options = {}) {
    this.element = element;
    this.options = Config.merge({}, this.getDefaultOptions(), options);
    this.id = DOM.generateId(this.constructor.name.toLowerCase());
    this.isInitialized = false;
    
    this.init();
  }

  getDefaultOptions() {
    return {};
  }

  init() {
    if (!this.element) {
      console.error('[TFWidgets] Element is required');
      return;
    }

    this.element.classList.add('tf-widget', `tf-${this.constructor.name.toLowerCase()}`);
    this.element.id = this.element.id || this.id;
    
    this.setupHTML();
    this.setupStyles();
    this.bindEvents();
    
    this.isInitialized = true;
    this.onInit();
  }

  setupHTML() {
    // Override in subclasses
  }

  setupStyles() {
    // Override in subclasses
  }

  bindEvents() {
    // Override in subclasses
  }

  onInit() {
    // Override in subclasses
  }

  destroy() {
    if (this.element) {
      this.element.classList.remove('tf-widget', `tf-${this.constructor.name.toLowerCase()}`);
      this.element.innerHTML = '';
    }
    this.isInitialized = false;
  }

  update(newOptions) {
    this.options = Config.merge({}, this.options, newOptions);
    this.setupHTML();
  }
}

// Auto-initialization system
export const AutoInit = {
  /**
   * Initialize widgets from data attributes
   */
  init(selector, WidgetClass, options = {}) {
    document.querySelectorAll(selector).forEach(element => {
      if (element._tfWidget) return; // Already initialized
      
      const widgetOptions = this.parseDataAttributes(element, options);
      const widget = new WidgetClass(element, widgetOptions);
      element._tfWidget = widget;
    });
  },

  /**
   * Parse data attributes to options
   */
  parseDataAttributes(element, baseOptions = {}) {
    const options = { ...baseOptions };
    
    Array.from(element.attributes).forEach(attr => {
      if (attr.name.startsWith('data-widget-')) {
        const key = attr.name.replace('data-widget-', '').replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        let value = attr.value;
        
        // Try to parse as JSON, number, or boolean
        if (value === 'true') value = true;
        else if (value === 'false') value = false;
        else if (!isNaN(value) && value !== '') value = Number(value);
        else if (value.startsWith('{') || value.startsWith('[')) {
          try {
            value = JSON.parse(value);
          } catch (e) {
            // Keep as string
          }
        }
        
        options[key] = value;
      }
    });
    
    return options;
  }
};

// Event System
export const Events = {
  /**
   * Simple event emitter
   */
  create() {
    const listeners = {};
    
    return {
      on(event, callback) {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(callback);
      },
      
      off(event, callback) {
        if (!listeners[event]) return;
        const index = listeners[event].indexOf(callback);
        if (index > -1) listeners[event].splice(index, 1);
      },
      
      emit(event, ...args) {
        if (!listeners[event]) return;
        listeners[event].forEach(callback => {
          try {
            callback(...args);
          } catch (error) {
            console.error('[TFWidgets] Event callback error:', error);
          }
        });
      }
    };
  }
};

// Storage utilities
export const Storage = {
  /**
   * Get from localStorage with fallback
   */
  get(key, defaultValue = null) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  },

  /**
   * Set to localStorage
   */
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn('[TFWidgets] Failed to save to localStorage:', error);
      return false;
    }
  },

  /**
   * Remove from localStorage
   */
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }
};

// Animation utilities
export const Animation = {
  /**
   * Simple fade in animation
   */
  fadeIn(element, duration = 300) {
    element.style.opacity = '0';
    element.style.display = 'block';
    
    const start = performance.now();
    
    function animate(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      
      element.style.opacity = progress;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }
    
    requestAnimationFrame(animate);
  },

  /**
   * Simple fade out animation
   */
  fadeOut(element, duration = 300) {
    const start = performance.now();
    const startOpacity = parseFloat(getComputedStyle(element).opacity);
    
    function animate(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      
      element.style.opacity = startOpacity * (1 - progress);
      
      if (progress >= 1) {
        element.style.display = 'none';
      } else {
        requestAnimationFrame(animate);
      }
    }
    
    requestAnimationFrame(animate);
  }
};

// Export version
export const VERSION = '1.0.0';

// Default export
export default {
  DOM,
  DateTime,
  Config,
  WidgetBase,
  AutoInit,
  Events,
  Storage,
  Animation,
  VERSION
};