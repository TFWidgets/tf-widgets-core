# 🧩 TF Widgets Core

Общие функции и утилиты для всех виджетов TF Widgets. Позволяет переиспользовать код и быстро создавать новые виджеты.

## 🎯 Концепция

Вместо дублирования кода в каждом виджете, все общие функции вынесены в tf-widgets-core:

```
tf-widgets-core (общие функции)
├── countdown-timer-widget (использует core)
├── business-hours-widget (использует core) 
├── weather-widget (использует core)
└── ... любые другие виджеты
```

## ✨ Что включено

- 🏗️ **DOM Utils** - создание элементов, генерация ID, работа с HTML
- ⏰ **DateTime** - парсинг дат, форматирование времени, расчеты
- ⚙️ **Config** - слияние настроек, валидация, загрузка конфигов
- 🎨 **WidgetBase** - базовый класс для всех виджетов
- 🚀 **AutoInit** - автоинициализация через data-атрибуты
- 📡 **Events** - система событий
- 💾 **Storage** - работа с localStorage
- 🎬 **Animation** - простые анимации

## 🚀 Использование

### Подключение

```html
<!-- Подключить core библиотеку -->
<script src="https://cdn.jsdelivr.net/gh/TFWidgets/tf-widgets-core@main/dist/tf-widgets-core.min.js"></script>

<!-- Затем любые виджеты -->
<script src="https://cdn.jsdelivr.net/gh/TFWidgets/countdown-timer-widget@main/dist/countdown-timer.min.js"></script>
```

### В разработке виджетов

```javascript
// Импорт нужных утилит
import { DOM, DateTime, WidgetBase } from 'tf-widgets-core';

class MyWidget extends WidgetBase {
  getDefaultOptions() {
    return {
      title: 'My Widget',
      theme: 'blue'
    };
  }

  setupHTML() {
    const title = DOM.createElement('h3', {
      className: 'widget-title',
      innerHTML: this.options.title
    });
    
    this.element.appendChild(title);
  }
  
  setupStyles() {
    DOM.injectStyles(`
      .tf-mywidget {
        background: ${this.options.theme};
        padding: 20px;
      }
    `, 'mywidget-styles');
  }
}

// Автоинициализация
AutoInit.init('[data-my-widget]', MyWidget);
```

## 📚 API Reference

### DOM Utils

```javascript
// Создание элементов
const div = DOM.createElement('div', {
  className: 'my-class',
  'data-id': '123'
}, ['Hello World']);

// Генерация уникальных ID
const id = DOM.generateId('widget'); // widget-1234567890-abc

// Экранирование HTML
const safe = DOM.escapeHtml('<script>alert("xss")</script>');

// Добавление стилей
DOM.injectStyles(`
  .my-widget { color: red; }
`, 'my-styles');
```

### DateTime Utils

```javascript
// Парсинг даты
const timestamp = DateTime.parseDate('2025-01-01T00:00:00');

// Форматирование длительности
const formatted = DateTime.formatDuration(90000, 'hms', {
  hours: 'ч',
  minutes: 'м', 
  seconds: 'с'
}); // "0ч 1м 30с"

// Время до даты
const remaining = DateTime.getTimeUntil('2025-01-01T00:00:00');

// Проверка на прошедшее время
const isPast = DateTime.isPast('2023-01-01');
```

### Config Utils

```javascript
// Слияние конфигов
const merged = Config.merge({a: 1}, {b: 2}, {a: 3}); // {a: 3, b: 2}

// Загрузка конфига
const config = await Config.loadConfig('/api/widget-config.json');

// Валидация
const errors = Config.validate(config, {
  title: { required: true, type: 'string' },
  count: { type: 'number', validate: (v) => v > 0 }
});
```

### WidgetBase Class

```javascript
class MyWidget extends WidgetBase {
  getDefaultOptions() {
    return { theme: 'default' };
  }

  setupHTML() {
    // Создать HTML структуру
  }

  setupStyles() {
    // Добавить CSS стили
  }

  bindEvents() {
    // Привязать обработчики событий
  }

  onInit() {
    // Выполнить после инициализации
  }
}
```

### AutoInit System

```javascript
// Инициализация всех виджетов на странице
AutoInit.init('[data-countdown]', CountdownTimer);

// Парсинг data-атрибутов
const options = AutoInit.parseDataAttributes(element);
// data-widget-theme="blue" → { theme: 'blue' }
// data-widget-auto-start="false" → { autoStart: false }
```

### Events System

```javascript
const emitter = Events.create();

emitter.on('update', (data) => console.log(data));
emitter.emit('update', { time: '10:30' });
emitter.off('update', callback);
```

### Storage Utils

```javascript
// Сохранить данные
Storage.set('widget-settings', { theme: 'dark' });

// Получить данные  
const settings = Storage.get('widget-settings', { theme: 'light' });

// Удалить данные
Storage.remove('widget-settings');
```

### Animation Utils

```javascript
// Плавное появление
Animation.fadeIn(element, 500);

// Плавное исчезновение
Animation.fadeOut(element, 300);
```

## 🔧 Для разработчиков виджетов

### Создание нового виджета

1. **Создать репозиторий** `my-awesome-widget`
2. **Подключить core**:
   ```html
   <script src="https://cdn.jsdelivr.net/gh/TFWidgets/tf-widgets-core@main/dist/tf-widgets-core.min.js"></script>
   ```
3. **Использовать базовый класс**:
   ```javascript
   class MyAwesomeWidget extends TFWidgetsCore.WidgetBase {
     // ваш код
   }
   ```
4. **Настроить автоинициализацию**:
   ```javascript
   TFWidgetsCore.AutoInit.init('[data-my-awesome]', MyAwesomeWidget);
   ```

### Структура проекта виджета

```
my-awesome-widget/
├── src/
│   └── index.js          # Основной файл виджета
├── dist/
│   └── my-awesome.min.js # Собранный файл
├── index.html            # Демо страница
├── package.json
├── vite.config.js
└── README.md
```

### Vite конфиг для виджета

```javascript
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.js',
      name: 'MyAwesomeWidget',
      fileName: 'my-awesome-widget',
      formats: ['umd']
    },
    rollupOptions: {
      external: ['tf-widgets-core'], // Core как внешняя зависимость
      output: {
        globals: {
          'tf-widgets-core': 'TFWidgetsCore'
        }
      }
    }
  }
});
```

## 🌟 Преимущества

1. **🔄 DRY принцип** - никакого дублирования кода
2. **⚡ Быстрая разработка** - готовые утилиты из коробки
3. **🎯 Консистентность** - все виджеты работают одинаково
4. **📦 Модульность** - используй только то что нужно
5. **🔧 Легкое обновление** - исправления сразу во всех виджетах
6. **📚 Единая документация** - одно API для всех

## 📦 CDN

```html
<!-- Последняя версия -->
<script src="https://cdn.jsdelivr.net/gh/TFWidgets/tf-widgets-core@main/dist/tf-widgets-core.min.js"></script>

<!-- ES модули -->
<script type="module">
import TFCore from 'https://cdn.jsdelivr.net/gh/TFWidgets/tf-widgets-core@main/dist/tf-widgets-core.esm.js';
</script>
```

## 📄 Лицензия

MIT © TFWidgets