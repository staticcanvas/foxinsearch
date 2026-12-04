# TypeFlow ⌨️

A lightweight interruptible typewriter effect library with intelligent interruption handling. Search interfaces, dynamic content, and interactive text displays.

## Features

- 🎯 **Simple API** - One method does it all
- 🚀 **Text|html** - Supports Text content and html element reconsitution
- ⚡ **Auto-Interruption** - Automatically stops previous animations on the same element
- 🪶 **Lightweight** - Zero dependencies, ~3KB minified
- 🔧 **Flexible** - Works with DOM elements or CSS selectors
- 💪 **Promise-Based** - Async/await compatible
- 🎨 **Customizable** - Speed, cursor, callbacks, and more
- ♿ **Accessible** - Works with screen readers (text updates naturally)

## Installation

### Direct Download / CDN
```html
<script src="typeflow.js"></script>
<script>
  // TypeFlow is now available globally
  TypeFlow.type('#output', 'Hello World!');
</script>
```

### ES6 Module
```javascript
import TypeFlow from './typeflow.js';

TypeFlow.type('#output', 'Hello World!');
```

### CommonJS/Node
```javascript
const TypeFlow = require('./typeflow.js');

TypeFlow.type('#output', 'Hello World!');
```

> **Note:** TypeFlow is a singleton object with static methods. You don't need to instantiate it with `new`. Just import and use directly.

## Quick Start

```javascript
// Basic usage
TypeFlow.type('#output', 'Hello, World!');

// With options text or html
// set html to true if the target element contains html
TypeFlow.type('#output', 'Hello, World!', {
  speed: 50,
  cursor: '|',
  cursorBlink: true,
  html: false
});
```

## API Reference

### `TypeFlow.type(targetElement, text, config)`

Creates a typewriter effect on the target element.

#### Parameters

| Parameter       | Type                      | Description                      |
| --------------- | ------------------------- | -------------------------------- |
| `targetElement` | `HTMLElement` \| `string` | DOM element or CSS selector      |
| `text`          | `string`                  | Text to type out                 |
| `config`        | `Object`                  | Configuration options (optional) |

#### Config Options

| Option        | Type       | Default     | Description                                |
| ------------- | ---------- | ----------- | ------------------------------------------ |
| `speed`       | `number`   | `50`        | Typing speed in milliseconds per character |
| `delay`       | `number`   | `0`         | Initial delay before typing starts (ms)    |
| `cursor`      | `string`   | `'          | '`                                         | Cursor character (empty string to disable) |
| `cursorBlink` | `boolean`  | `true`      | Enable cursor blinking after completion    |
| `onComplete`  | `Function` | `null`      | Callback when typing completes             |
| `onInterrupt` | `Function` | `null`      | Callback when typing is interrupted        |
| `mode`        | `string`   | `'replace'` | 'replace' or 'append' mode                 |
| `html`        | `boolean`  | `false`     | Enable HTML mode to preserve tags          |

#### Returns

Returns a controller object with:
- `stop()` - Method to stop the animation
- `promise` - Promise that resolves when complete or rejects if interrupted

### `TypeFlow.stop(targetElement)`

Stops any active typing animation on the specified element.

```javascript
TypeFlow.stop('#output');
```

### `TypeFlow.stopAll()`

Stops all active typing animations.

```javascript
TypeFlow.stopAll();
```

### `TypeFlow.isTyping(targetElement)`

Check if an element has an active typing animation.

```javascript
if (TypeFlow.isTyping('#output')) {
  console.log('Still typing...');
}
```

## Usage Examples

### Basic Typewriter Effect

```javascript
TypeFlow.type('#welcome', 'Welcome to TypeFlow!', {
  speed: 80,
  cursor: '_'
});
```

### Search Input (Auto-Interrupting)

```html
<input type="text" id="search" placeholder="Type to search...">
<div id="results"></div>

<script>
const searchInput = document.querySelector('#search');
const results = document.querySelector('#results');

searchInput.addEventListener('input', (e) => {
  const query = e.target.value;

  if (query.length >= 3) {
    // Previous animation automatically stops
    TypeFlow.type(results, `Searching for "${query}"...`, {
      speed: 30,
      onComplete: () => {
        // Fetch and display actual results
      }
    });
  } else if (query.length === 0) {
    TypeFlow.stop(results);
    results.textContent = '';
  }
});
</script>
```

### Async/Await Pattern

```javascript
async function displayMessages() {
  const output = document.querySelector('#output');

  try {
    const ctrl1 = TypeFlow.type(output, 'First message...', { speed: 50 });
    await ctrl1.promise;

    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second

    const ctrl2 = TypeFlow.type(output, 'Second message...', { speed: 50 });
    await ctrl2.promise;

    console.log('All messages displayed!');
  } catch (error) {
    console.log('Interrupted:', error.message);
  }
}
```

### Manual Control with Stop

```javascript
const controller = TypeFlow.type('#output', 'This is a long message that might be interrupted...', {
  speed: 50,
  onInterrupt: () => console.log('User stopped the animation')
});

// Stop after 3 seconds
setTimeout(() => {
  controller.stop();
}, 3000);
```

### Chat Interface

```javascript
function addChatMessage(message, isUser = false) {
  const chatBox = document.querySelector('#chat');
  const msgDiv = document.createElement('div');
  msgDiv.className = isUser ? 'user-message' : 'bot-message';
  chatBox.appendChild(msgDiv);

  if (isUser) {
    msgDiv.textContent = message;
  } else {
    // Bot messages use typewriter effect
    TypeFlow.type(msgDiv, message, {
      speed: 30,
      cursor: ''
    });
  }
}

// Usage
addChatMessage('Hello!', true);
addChatMessage('Hi! How can I help you today?', false);
```

### Form Validation Feedback

```javascript
const emailInput = document.querySelector('#email');
const feedback = document.querySelector('#feedback');

emailInput.addEventListener('blur', (e) => {
  const email = e.target.value;

  if (!email.includes('@')) {
    TypeFlow.type(feedback, '⚠️ Please enter a valid email address', {
      speed: 30,
      cursor: ''
    });
  } else {
    TypeFlow.type(feedback, '✓ Email looks good!', {
      speed: 30,
      cursor: '',
      onComplete: () => {
        setTimeout(() => {
          feedback.textContent = '';
        }, 2000);
      }
    });
  }
});
```

### Sequential Messages

```javascript
async function showSequence() {
  const messages = [
    'Initializing system...',
    'Loading modules...',
    'Connecting to database...',
    'Ready!'
  ];

  const output = document.querySelector('#output');

  for (const message of messages) {
    const ctrl = TypeFlow.type(output, message, { speed: 40 });
    await ctrl.promise;
    await new Promise(r => setTimeout(r, 800)); // Pause between messages
  }
}
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

Works in all modern browsers that support ES6 classes and Promises.

## Best Practices

### ✅ Do

- Use for dynamic content updates (search, chat, notifications)
- Let auto-interruption handle rapid updates
- Use promises for sequential animations
- Set `cursor: ''` for production chat/messaging interfaces
- Clean up with `stopAll()` when navigating away

### ❌ Don't

- Don't use for static content that doesn't change
- Don't set speed below 20ms (too fast, jarring)
- Don't manually manage multiple animations on same element (auto-interruption handles this)
- Don't forget to handle the promise rejection on interruption

## Architecture

TypeFlow uses a **singleton pattern** with closures to manage multiple typewriter instances efficiently:

- **No instantiation required** - Import and use directly
- **Automatic instance management** - Tracks animations per element
- **Memory efficient** - Proper cleanup of timeouts and intervals
- **Collision-free** - Each element gets a unique internal ID

```javascript
// Just use it - no new keyword needed
TypeFlow.type('#output', 'Hello!');
```

## Common Patterns

### Debounced Search Input

```javascript
let debounceTimer;
searchInput.addEventListener('input', (e) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    TypeFlow.type('#results', `Searching: ${e.target.value}`, { speed: 30 });
  }, 300);
});
```

### Loading States

```javascript
function showLoading(element) {
  return TypeFlow.type(element, 'Loading...', {
    speed: 100,
    cursorBlink: true
  });
}

const loader = showLoading('#status');
// When done loading:
loader.stop();
document.querySelector('#status').textContent = 'Complete!';
```

## License

[MIT License](https://opensource.org/licenses/MIT) - feel free to use in personal and commercial projects.

## Contributing

Contributions welcome! Please ensure:
- Code follows existing style
- All features are documented
- Examples are provided for new features

## Changelog

### v0.2.0
- Initial release
- Core typewriter functionality
- Auto-interruption support
- Promise-based API
- Multiple instance management