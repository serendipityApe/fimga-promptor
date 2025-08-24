import React from 'react';
import { createRoot } from 'react-dom/client';

const App: React.FC = () => {
  return (
    <div style={{
      padding: '16px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: '12px'
    }}>
      <h1 style={{ margin: '0 0 16px 0', fontSize: '16px' }}>FigmaPromptor</h1>
      <p>Plugin is working! React component loaded successfully.</p>
      <button style={{
        background: '#18a0fb',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        padding: '12px 16px',
        cursor: 'pointer'
      }}>
        Test Button
      </button>
    </div>
  );
};

// Initialize
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
  console.log('Simple app rendered');
} else {
  console.error('Root not found');
}