import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { PluginConfig, GeneratedPrompt } from './types';

const App: React.FC = () => {
  const [config, setConfig] = useState<PluginConfig>({
    language: 'en',
    outputFormat: 'natural',
    devMode: false,
    codeStyle: 'react',
    includeChildren: true
  });

  const [prompt, setPrompt] = useState<GeneratedPrompt | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nodeCount, setNodeCount] = useState(0);

  useEffect(() => {
    parent.postMessage({ 
      pluginMessage: { type: 'get-config' } 
    }, '*');

    window.onmessage = (event) => {
      const msg = event.data.pluginMessage;
      
      switch (msg.type) {
        case 'config-response':
          setConfig(msg.config);
          break;
        
        case 'prompt-generated':
          setPrompt(msg.prompt);
          setNodeCount(msg.nodeCount);
          setLoading(false);
          setError(null);
          break;
        
        case 'error':
          setError(msg.message);
          setLoading(false);
          break;
      }
    };
  }, []);

  const updateConfig = (newConfig: Partial<PluginConfig>) => {
    const updatedConfig = { ...config, ...newConfig };
    setConfig(updatedConfig);
    parent.postMessage({ 
      pluginMessage: { 
        type: 'config-update', 
        config: updatedConfig 
      } 
    }, '*');
  };

  const generatePrompt = (scope: 'selection' | 'page') => {
    setLoading(true);
    setError(null);
    setPrompt(null);
    parent.postMessage({ 
      pluginMessage: { 
        type: 'generate-prompt', 
        scope 
      } 
    }, '*');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // Could add a toast notification here
    });
  };

  const exportData = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getDisplayText = () => {
    if (!prompt) return '';
    
    switch (config.outputFormat) {
      case 'natural':
        return prompt.natural;
      case 'json':
        return JSON.stringify(prompt.json, null, 2);
      case 'markdown':
        return prompt.markdown;
      default:
        return prompt.natural;
    }
  };

  const getCurrentOutput = () => {
    const text = getDisplayText();
    if (config.devMode && prompt?.code) {
      return text + '\n\n' + prompt.code;
    }
    return text;
  };

  const getFileExtension = () => {
    switch (config.outputFormat) {
      case 'json':
        return '.json';
      case 'markdown':
        return '.md';
      default:
        return '.txt';
    }
  };

  const texts = {
    en: {
      title: 'FigmaPromptor',
      language: 'Language',
      outputFormat: 'Output Format',
      devMode: 'Developer Mode',
      codeStyle: 'Code Style',
      generateSelection: 'Generate from Selection',
      generatePage: 'Generate from Page',
      copy: 'Copy',
      export: 'Export',
      loading: 'Generating...',
      elements: 'elements processed',
      natural: 'Natural Language',
      json: 'JSON',
      markdown: 'Markdown'
    },
    zh: {
      title: 'FigmaPromptor',
      language: '语言',
      outputFormat: '输出格式',
      devMode: '开发者模式',
      codeStyle: '代码风格',
      generateSelection: '解析选中元素',
      generatePage: '解析整页',
      copy: '复制',
      export: '导出',
      loading: '生成中...',
      elements: '个元素已处理',
      natural: '自然语言',
      json: 'JSON',
      markdown: 'Markdown'
    }
  };

  const t = texts[config.language];

  return (
    <div style={{
      padding: '16px',
      height: '100vh',
      overflowY: 'auto',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: '12px',
      background: '#ffffff',
      color: '#000000'
    }}>
      <header style={{
        marginBottom: '16px',
        borderBottom: '1px solid #e5e5e5',
        paddingBottom: '12px'
      }}>
        <h1 style={{
          margin: '0',
          fontSize: '16px',
          fontWeight: '600',
          color: '#000000'
        }}>{t.title}</h1>
      </header>

      <div style={{ marginBottom: '16px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px'
        }}>
          <label style={{
            fontSize: '11px',
            color: '#333333'
          }}>{t.language}:</label>
          <select 
            value={config.language} 
            onChange={(e) => updateConfig({ language: e.target.value as 'zh' | 'en' })}
            style={{
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              borderRadius: '4px',
              padding: '4px 8px',
              fontSize: '11px',
              minWidth: '120px'
            }}
          >
            <option value="en">English</option>
            <option value="zh">中文</option>
          </select>
        </div>

        <div className="config-row">
          <label>{t.outputFormat}:</label>
          <select 
            value={config.outputFormat} 
            onChange={(e) => updateConfig({ outputFormat: e.target.value as any })}
          >
            <option value="natural">{t.natural}</option>
            <option value="json">{t.json}</option>
            <option value="markdown">{t.markdown}</option>
          </select>
        </div>

        <div className="config-row">
          <label>
            <input
              type="checkbox"
              checked={config.devMode}
              onChange={(e) => updateConfig({ devMode: e.target.checked })}
            />
            {t.devMode}
          </label>
        </div>

        {config.devMode && (
          <div className="config-row">
            <label>{t.codeStyle}:</label>
            <select 
              value={config.codeStyle} 
              onChange={(e) => updateConfig({ codeStyle: e.target.value as any })}
            >
              <option value="react">React + JSX</option>
              <option value="vue">Vue</option>
              <option value="html">HTML</option>
            </select>
          </div>
        )}
      </div>

      <div className="action-section">
        <button 
          className="primary-button"
          onClick={() => generatePrompt('selection')}
          disabled={loading}
        >
          {t.generateSelection}
        </button>
        
        <button 
          className="secondary-button"
          onClick={() => generatePrompt('page')}
          disabled={loading}
        >
          {t.generatePage}
        </button>
      </div>

      {loading && (
        <div className="status-message loading">
          {t.loading}
        </div>
      )}

      {error && (
        <div className="status-message error">
          {error}
        </div>
      )}

      {prompt && (
        <div className="result-section">
          <div className="result-header">
            <span className="element-count">
              {nodeCount} {t.elements}
            </span>
            <div className="result-actions">
              <button 
                className="icon-button"
                onClick={() => copyToClipboard(getCurrentOutput())}
                title={t.copy}
              >
                📋
              </button>
              <button 
                className="icon-button"
                onClick={() => exportData(getCurrentOutput(), `figma-prompt${getFileExtension()}`)}
                title={t.export}
              >
                💾
              </button>
            </div>
          </div>
          
          <textarea 
            className="result-text"
            value={getCurrentOutput()}
            readOnly
            rows={15}
          />
        </div>
      )}
    </div>
  );
};

// Initialize the app
try {
  const container = document.getElementById('root');
  if (container) {
    const root = createRoot(container);
    root.render(<App />);
    console.log('App rendered successfully');
  } else {
    console.error('Root element not found');
    document.body.innerHTML = '<div>Error: Root element not found</div>';
  }
} catch (error) {
  console.error('Error rendering app:', error);
  document.body.innerHTML = '<div>Error rendering app: ' + error + '</div>';
}