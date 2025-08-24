import { NodeParser } from './utils/nodeParser';
import { PromptGenerator } from './utils/promptGenerator';
import { PluginConfig, NodeInfo } from './types';

figma.showUI(__html__, { width: 400, height: 600 });

const defaultConfig: PluginConfig = {
  language: 'en',
  outputFormat: 'natural',
  devMode: false,
  codeStyle: 'react',
  includeChildren: true
};

let currentConfig: PluginConfig = { ...defaultConfig };

figma.ui.onmessage = (msg) => {
  switch (msg.type) {
    case 'generate-ai-prompt':
      handleGenerateAIPrompt(msg.scope);
      break;
    
    case 'config-update':
      currentConfig = { ...currentConfig, ...msg.config };
      figma.clientStorage.setAsync('figmaPromptor-config', currentConfig);
      break;
    
    case 'get-config':
      figma.ui.postMessage({
        type: 'config-response',
        config: currentConfig
      });
      break;

    case 'resize':
      figma.ui.resize(msg.width, msg.height);
      break;
  }
};

async function handleGenerateAIPrompt(scope: 'selection' | 'page') {
  try {
    let nodes: NodeInfo[];
    
    if (scope === 'selection') {
      if (figma.currentPage.selection.length === 0) {
        figma.ui.postMessage({
          type: 'error',
          message: currentConfig.language === 'zh' 
            ? '请先选择一个或多个元素' 
            : 'Please select one or more elements first'
        });
        return;
      }
      nodes = NodeParser.parseSelection();
    } else {
      nodes = NodeParser.parsePage();
    }

    if (nodes.length === 0) {
      figma.ui.postMessage({
        type: 'error',
        message: currentConfig.language === 'zh' 
          ? '没有找到可解析的元素' 
          : 'No elements found to parse'
      });
      return;
    }

    console.log('Sending to AI API:', { nodeCount: nodes.length, config: currentConfig });

    // Call backend API
    const apiUrl = 'http://localhost:3001/api/generate';
    
    const requestBody = {
      nodes: nodes,
      language: currentConfig.language,
      outputFormat: currentConfig.outputFormat,
      devMode: currentConfig.devMode,
      codeStyle: currentConfig.codeStyle
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        figma.ui.postMessage({
          type: 'ai-prompt-generated',
          prompt: result.prompt,
          nodeCount: nodes.length
        });
      } else {
        throw new Error(result.error || 'API returned error');
      }
    } catch (apiError) {
      console.error('API call failed:', apiError);
      figma.ui.postMessage({
        type: 'error',
        message: currentConfig.language === 'zh' 
          ? `AI服务连接失败: ${apiError instanceof Error ? apiError.message : '未知错误'}` 
          : `AI service connection failed: ${apiError instanceof Error ? apiError.message : 'Unknown error'}`
      });
    }

  } catch (error) {
    console.error('Error generating AI prompt:', error);
    figma.ui.postMessage({
      type: 'error',
      message: currentConfig.language === 'zh' 
        ? '生成AI提示时出错，请重试' 
        : 'Error generating AI prompt, please try again'
    });
  }
}

async function loadConfig() {
  try {
    const savedConfig = await figma.clientStorage.getAsync('figmaPromptor-config');
    if (savedConfig) {
      currentConfig = { ...defaultConfig, ...savedConfig };
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
}

loadConfig();