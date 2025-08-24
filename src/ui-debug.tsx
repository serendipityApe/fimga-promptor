import React from 'react';
import { createRoot } from 'react-dom/client';

console.log('UI script started');

const App = () => {
  console.log('App component rendering');
  return React.createElement('div', { 
    style: { padding: '20px', background: 'red', color: 'white' } 
  }, 'Hello from React!');
};

console.log('About to find root element');
const container = document.getElementById('root');
console.log('Container found:', container);

if (container) {
  console.log('Creating React root');
  try {
    const root = createRoot(container);
    console.log('Root created, rendering app');
    root.render(React.createElement(App));
    console.log('App rendered successfully');
  } catch (error) {
    console.error('Error during render:', error);
    container.innerHTML = 'Error: ' + error.message;
  }
} else {
  console.error('Root element not found');
  document.body.innerHTML = '<div style="padding: 20px; background: yellow;">Root element not found</div>';
}