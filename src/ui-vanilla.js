console.log('Vanilla JS UI script started');

// Test if script is running
document.body.style.background = 'lightblue';

// Create content
const root = document.getElementById('root');
console.log('Root element:', root);

if (root) {
  root.innerHTML = `
    <div style="padding: 20px; background: green; color: white; font-family: Arial;">
      <h1>FigmaPromptor - JavaScript Version</h1>
      <p>If you see this, JavaScript is working!</p>
      <button onclick="alert('Button clicked!')">Test Button</button>
    </div>
  `;
  console.log('Content added to root');
} else {
  console.error('Root element not found');
  document.body.innerHTML = '<div style="padding: 20px; background: red; color: white;">ROOT NOT FOUND</div>';
}

console.log('Script finished');