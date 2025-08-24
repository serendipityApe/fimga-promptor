export interface NodeInfo {
  type: string;
  name: string;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  fills?: any[];
  strokes?: any[];
  cornerRadius?: number;
  fontSize?: number;
  fontName?: FontName;
  characters?: string;
  children?: NodeInfo[];
  opacity?: number;
  visible?: boolean;
  layoutMode?: string;
  primaryAxisSizingMode?: string;
  counterAxisSizingMode?: string;
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  itemSpacing?: number;
  effects?: any[];
}

export interface PluginConfig {
  language: 'zh' | 'en';
  outputFormat: 'natural' | 'json' | 'markdown';
  devMode: boolean;
  codeStyle: 'react' | 'vue' | 'html';
  includeChildren: boolean;
}

export interface GeneratedPrompt {
  natural: string;
  json: object;
  markdown: string;
  code?: string;
}

export type MessageType = 
  | 'generate-prompt'
  | 'config-update'
  | 'export-data'
  | 'copy-to-clipboard';

export interface PluginMessage {
  type: MessageType;
  data?: any;
}