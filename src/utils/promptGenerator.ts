import { NodeInfo, PluginConfig, GeneratedPrompt } from '../types';
import { NodeParser } from './nodeParser';

export class PromptGenerator {
  private config: PluginConfig;
  private translations: Record<string, Record<string, string>>;

  constructor(config: PluginConfig) {
    this.config = config;
    this.translations = {
      en: {
        frame: 'frame',
        text: 'text',
        rectangle: 'rectangle',
        ellipse: 'ellipse',
        button: 'button',
        image: 'image',
        component: 'component',
        width: 'width',
        height: 'height',
        color: 'color',
        fontSize: 'font size',
        fontFamily: 'font family',
        cornerRadius: 'corner radius',
        padding: 'padding',
        spacing: 'spacing',
        containing: 'containing',
        withStyle: 'with style',
        positioned: 'positioned at'
      },
      zh: {
        frame: '容器',
        text: '文本',
        rectangle: '矩形',
        ellipse: '椭圆',
        button: '按钮',
        image: '图片',
        component: '组件',
        width: '宽度',
        height: '高度',
        color: '颜色',
        fontSize: '字体大小',
        fontFamily: '字体',
        cornerRadius: '圆角',
        padding: '内边距',
        spacing: '间距',
        containing: '包含',
        withStyle: '样式为',
        positioned: '位置在'
      }
    };
  }

  generatePrompt(nodes: NodeInfo[]): GeneratedPrompt {
    const natural = this.generateNaturalLanguage(nodes);
    const json = this.generateJSON(nodes);
    const markdown = this.generateMarkdown(nodes);
    
    let code: string | undefined;
    if (this.config.devMode) {
      code = this.generateCode(nodes);
    }

    return { natural, json, markdown, code };
  }

  private generateNaturalLanguage(nodes: NodeInfo[]): string {
    const t = this.translations[this.config.language];
    const descriptions: string[] = [];

    for (const node of nodes) {
      descriptions.push(this.describeNode(node, t));
    }

    return descriptions.join('\n\n');
  }

  private describeNode(node: NodeInfo, t: Record<string, string>, depth = 0): string {
    const indent = '  '.repeat(depth);
    let description = `${indent}${this.getNodeTypeTranslation(node.type, t)} "${node.name}"`;

    if (node.width && node.height) {
      description += ` (${node.width}x${node.height})`;
    }

    const styles: string[] = [];
    
    if (node.fills && node.fills.length > 0) {
      const fill = node.fills[0];
      if (fill.type === 'SOLID') {
        const color = NodeParser.getColorString(fill);
        styles.push(`${t.color}: ${color}`);
      }
    }

    if (node.fontSize) {
      styles.push(`${t.fontSize}: ${node.fontSize}px`);
    }

    if (node.fontName) {
      styles.push(`${t.fontFamily}: ${NodeParser.getFontString(node.fontName)}`);
    }

    if (node.cornerRadius) {
      styles.push(`${t.cornerRadius}: ${node.cornerRadius}px`);
    }

    if (styles.length > 0) {
      description += ` ${t.withStyle} ${styles.join(', ')}`;
    }

    if (node.characters) {
      description += `: "${node.characters}"`;
    }

    if (node.children && node.children.length > 0) {
      description += ` ${t.containing}:`;
      for (const child of node.children) {
        description += '\n' + this.describeNode(child, t, depth + 1);
      }
    }

    return description;
  }

  private generateJSON(nodes: NodeInfo[]): object {
    return {
      elements: nodes.map(node => this.nodeToJSON(node)),
      metadata: {
        generatedAt: new Date().toISOString(),
        language: this.config.language,
        devMode: this.config.devMode
      }
    };
  }

  private nodeToJSON(node: NodeInfo): object {
    const result: any = {
      type: node.type,
      name: node.name,
      dimensions: {
        width: node.width,
        height: node.height
      },
      position: {
        x: node.x,
        y: node.y
      },
      visible: node.visible,
      opacity: node.opacity
    };

    if (node.fills && node.fills.length > 0) {
      result.fills = node.fills;
    }

    if (node.strokes && node.strokes.length > 0) {
      result.strokes = node.strokes;
    }

    if (node.cornerRadius) {
      result.cornerRadius = node.cornerRadius;
    }

    if (node.fontSize) {
      result.text = {
        content: node.characters,
        fontSize: node.fontSize,
        fontName: node.fontName
      };
    }

    if (node.layoutMode) {
      result.layout = {
        mode: node.layoutMode,
        padding: {
          left: node.paddingLeft,
          right: node.paddingRight,
          top: node.paddingTop,
          bottom: node.paddingBottom
        },
        itemSpacing: node.itemSpacing
      };
    }

    if (node.children && node.children.length > 0) {
      result.children = node.children.map(child => this.nodeToJSON(child));
    }

    return result;
  }

  private generateMarkdown(nodes: NodeInfo[]): string {
    let markdown = '# Design Elements\n\n';
    
    for (let i = 0; i < nodes.length; i++) {
      markdown += this.nodeToMarkdown(nodes[i], 2);
      if (i < nodes.length - 1) markdown += '\n';
    }
    
    return markdown;
  }

  private nodeToMarkdown(node: NodeInfo, level: number): string {
    const heading = '#'.repeat(level);
    let markdown = `${heading} ${node.name} (${node.type})\n\n`;
    
    if (node.width && node.height) {
      markdown += `**Dimensions**: ${node.width} × ${node.height}px\n\n`;
    }

    if (node.characters) {
      markdown += `**Content**: "${node.characters}"\n\n`;
    }

    if (node.fontSize) {
      markdown += `**Font Size**: ${node.fontSize}px\n\n`;
    }

    if (node.fills && node.fills.length > 0) {
      const fill = node.fills[0];
      if (fill.type === 'SOLID') {
        markdown += `**Color**: ${NodeParser.getColorString(fill)}\n\n`;
      }
    }

    if (node.children && node.children.length > 0) {
      markdown += '**Children**:\n\n';
      for (const child of node.children) {
        markdown += this.nodeToMarkdown(child, level + 1);
      }
    }

    return markdown;
  }

  private generateCode(nodes: NodeInfo[]): string {
    switch (this.config.codeStyle) {
      case 'react':
        return this.generateReactCode(nodes);
      case 'vue':
        return this.generateVueCode(nodes);
      case 'html':
        return this.generateHTMLCode(nodes);
      default:
        return this.generateReactCode(nodes);
    }
  }

  private generateReactCode(nodes: NodeInfo[]): string {
    let code = 'import React from \'react\';\n\n';
    code += 'const DesignComponent = () => {\n';
    code += '  return (\n';
    code += '    <div>\n';
    
    for (const node of nodes) {
      code += this.nodeToReactJSX(node, 3);
    }
    
    code += '    </div>\n';
    code += '  );\n';
    code += '};\n\n';
    code += 'export default DesignComponent;';
    
    return code;
  }

  private nodeToReactJSX(node: NodeInfo, indent: number): string {
    const indentStr = '  '.repeat(indent);
    const tag = this.getHTMLTag(node.type);
    const styles = this.getInlineStyles(node);
    
    let jsx = `${indentStr}<${tag}`;
    
    if (Object.keys(styles).length > 0) {
      jsx += ' style={{';
      jsx += Object.entries(styles)
        .map(([key, value]) => `${key}: '${value}'`)
        .join(', ');
      jsx += '}}';
    }
    
    if (node.children && node.children.length > 0) {
      jsx += '>\n';
      if (node.characters) {
        jsx += `${indentStr}  ${node.characters}\n`;
      }
      for (const child of node.children) {
        jsx += this.nodeToReactJSX(child, indent + 1);
      }
      jsx += `${indentStr}</${tag}>\n`;
    } else {
      if (node.characters) {
        jsx += `>${node.characters}</${tag}>\n`;
      } else {
        jsx += ' />\n';
      }
    }
    
    return jsx;
  }

  private generateVueCode(nodes: NodeInfo[]): string {
    let code = '<template>\n  <div>\n';
    
    for (const node of nodes) {
      code += this.nodeToVueTemplate(node, 2);
    }
    
    code += '  </div>\n</template>\n\n';
    code += '<script>\nexport default {\n  name: \'DesignComponent\'\n};\n</script>';
    
    return code;
  }

  private nodeToVueTemplate(node: NodeInfo, indent: number): string {
    const indentStr = '  '.repeat(indent);
    const tag = this.getHTMLTag(node.type);
    const styles = this.getInlineStyles(node);
    
    let template = `${indentStr}<${tag}`;
    
    if (Object.keys(styles).length > 0) {
      template += ' :style="{';
      template += Object.entries(styles)
        .map(([key, value]) => `${key}: '${value}'`)
        .join(', ');
      template += '}"';
    }
    
    if (node.children && node.children.length > 0) {
      template += '>\n';
      if (node.characters) {
        template += `${indentStr}  ${node.characters}\n`;
      }
      for (const child of node.children) {
        template += this.nodeToVueTemplate(child, indent + 1);
      }
      template += `${indentStr}</${tag}>\n`;
    } else {
      if (node.characters) {
        template += `>${node.characters}</${tag}>\n`;
      } else {
        template += ' />\n';
      }
    }
    
    return template;
  }

  private generateHTMLCode(nodes: NodeInfo[]): string {
    let html = '<!DOCTYPE html>\n<html>\n<head>\n  <title>Design</title>\n</head>\n<body>\n';
    
    for (const node of nodes) {
      html += this.nodeToHTML(node, 1);
    }
    
    html += '</body>\n</html>';
    
    return html;
  }

  private nodeToHTML(node: NodeInfo, indent: number): string {
    const indentStr = '  '.repeat(indent);
    const tag = this.getHTMLTag(node.type);
    const styles = this.getInlineStyles(node);
    
    let html = `${indentStr}<${tag}`;
    
    if (Object.keys(styles).length > 0) {
      html += ' style="';
      html += Object.entries(styles)
        .map(([key, value]) => `${key}: ${value}`)
        .join('; ');
      html += '"';
    }
    
    if (node.children && node.children.length > 0) {
      html += '>\n';
      if (node.characters) {
        html += `${indentStr}  ${node.characters}\n`;
      }
      for (const child of node.children) {
        html += this.nodeToHTML(child, indent + 1);
      }
      html += `${indentStr}</${tag}>\n`;
    } else {
      if (node.characters) {
        html += `>${node.characters}</${tag}>\n`;
      } else {
        html += ' />\n';
      }
    }
    
    return html;
  }

  private getHTMLTag(nodeType: string): string {
    switch (nodeType) {
      case 'FRAME':
      case 'GROUP':
        return 'div';
      case 'TEXT':
        return 'span';
      case 'RECTANGLE':
      case 'ELLIPSE':
        return 'div';
      case 'IMAGE':
        return 'img';
      default:
        return 'div';
    }
  }

  private getInlineStyles(node: NodeInfo): Record<string, string> {
    const styles: Record<string, string> = {};
    
    if (node.width) {
      styles.width = `${node.width}px`;
    }
    
    if (node.height) {
      styles.height = `${node.height}px`;
    }
    
    if (node.fills && node.fills.length > 0) {
      const fill = node.fills[0];
      if (fill.type === 'SOLID') {
        styles.backgroundColor = NodeParser.getColorString(fill);
      }
    }
    
    if (node.fontSize) {
      styles.fontSize = `${node.fontSize}px`;
    }
    
    if (node.cornerRadius) {
      styles.borderRadius = `${node.cornerRadius}px`;
    }
    
    if (node.opacity && node.opacity < 1) {
      styles.opacity = node.opacity.toString();
    }
    
    return styles;
  }

  private getNodeTypeTranslation(type: string, t: Record<string, string>): string {
    const typeMap: Record<string, string> = {
      'FRAME': t.frame,
      'TEXT': t.text,
      'RECTANGLE': t.rectangle,
      'ELLIPSE': t.ellipse,
      'IMAGE': t.image,
      'COMPONENT': t.component,
      'INSTANCE': t.component
    };
    
    return typeMap[type] || type.toLowerCase();
  }
}