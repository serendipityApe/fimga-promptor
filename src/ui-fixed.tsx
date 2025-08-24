import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { PluginConfig, GeneratedPrompt } from './types';

const styles = {
  container: {
    padding: '16px',
    height: '100vh',
    overflowY: 'auto' as const,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '12px',
    background: '#ffffff',
    color: '#000000'
  },
  header: {
    marginBottom: '16px',
    borderBottom: '1px solid #e5e5e5',
    paddingBottom: '12px'
  },
  title: {
    margin: '0',
    fontSize: '16px',
    fontWeight: '600' as const,
    color: '#000000'
  },
  configSection: {
    marginBottom: '16px'
  },
  configRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px'
  },
  label: {
    fontSize: '11px',
    color: '#333333',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  select: {
    background: '#ffffff',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    padding: '4px 8px',
    fontSize: '11px',
    minWidth: '120px'
  },
  actionSection: {
    marginBottom: '16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px'
  },
  primaryButton: {
    background: '#18a0fb',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '12px 16px',
    fontSize: '12px',
    fontWeight: '500' as const,
    cursor: 'pointer'
  },
  secondaryButton: {
    background: '#ffffff',
    color: '#333333',
    border: '1px solid #e5e5e5',
    borderRadius: '6px',
    padding: '12px 16px',
    fontSize: '12px',
    fontWeight: '500' as const,
    cursor: 'pointer'
  },
  statusMessage: {
    padding: '8px 12px',
    borderRadius: '4px',
    fontSize: '11px',
    marginBottom: '16px',
    textAlign: 'center' as const
  },
  loading: {
    background: '#e3f2fd',
    color: '#1976d2',
    border: '1px solid #bbdefb'
  },
  error: {
    background: '#ffebee',
    color: '#c62828',
    border: '1px solid #ffcdd2'
  },
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  elementCount: {
    fontSize: '11px',
    color: '#666666'
  },
  resultActions: {
    display: 'flex',
    gap: '4px'
  },
  iconButton: {
    background: 'none',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    padding: '4px 6px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  resultText: {
    width: '100%',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    padding: '12px',
    fontFamily: '"SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, "Courier New", monospace',
    fontSize: '11px',
    lineHeight: '1.4',
    resize: 'vertical' as const,
    background: '#fafafa',
    color: '#333333'
  }
};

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
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>{t.title}</h1>
      </header>

      <div style={styles.configSection}>
        <div style={styles.configRow}>
          <label style={styles.label}>{t.language}:</label>
          <select 
            value={config.language} 
            onChange={(e) => updateConfig({ language: e.target.value as 'zh' | 'en' })}
            style={styles.select}
          >
            <option value="en">English</option>
            <option value="zh">中文</option>
          </select>
        </div>

        <div style={styles.configRow}>
          <label style={styles.label}>{t.outputFormat}:</label>
          <select 
            value={config.outputFormat} 
            onChange={(e) => updateConfig({ outputFormat: e.target.value as any })}
            style={styles.select}
          >
            <option value="natural">{t.natural}</option>
            <option value="json">{t.json}</option>
            <option value="markdown">{t.markdown}</option>
          </select>
        </div>

        <div style={styles.configRow}>
          <label style={styles.label}>
            <input
              type="checkbox"
              checked={config.devMode}
              onChange={(e) => updateConfig({ devMode: e.target.checked })}
              style={{ margin: 0 }}
            />
            {t.devMode}
          </label>
        </div>

        {config.devMode && (
          <div style={styles.configRow}>
            <label style={styles.label}>{t.codeStyle}:</label>
            <select 
              value={config.codeStyle} 
              onChange={(e) => updateConfig({ codeStyle: e.target.value as any })}
              style={styles.select}
            >
              <option value="react">React + JSX</option>
              <option value="vue">Vue</option>
              <option value="html">HTML</option>
            </select>
          </div>
        )}
      </div>

      <div style={styles.actionSection}>
        <button 
          style={styles.primaryButton}
          onClick={() => generatePrompt('selection')}
          disabled={loading}
        >
          {t.generateSelection}
        </button>
        
        <button 
          style={styles.secondaryButton}
          onClick={() => generatePrompt('page')}
          disabled={loading}
        >
          {t.generatePage}
        </button>
      </div>

      {loading && (
        <div style={{...styles.statusMessage, ...styles.loading}}>
          {t.loading}
        </div>
      )}

      {error && (
        <div style={{...styles.statusMessage, ...styles.error}}>
          {error}
        </div>
      )}

      {prompt && (
        <div style={{ marginTop: '16px' }}>
          <div style={styles.resultHeader}>
            <span style={styles.elementCount}>
              {nodeCount} {t.elements}
            </span>
            <div style={styles.resultActions}>
              <button 
                style={styles.iconButton}
                onClick={() => copyToClipboard(getCurrentOutput())}
                title={t.copy}
              >
                📋
              </button>
              <button 
                style={styles.iconButton}
                onClick={() => exportData(getCurrentOutput(), `figma-prompt${getFileExtension()}`)}
                title={t.export}
              >
                💾
              </button>
            </div>
          </div>
          
          <textarea 
            style={styles.resultText}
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
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
  console.log('FigmaPromptor UI loaded successfully');
} else {
  console.error('Root element not found');
}