import { NodeInfo } from '../types';

export class NodeParser {
  static parseNode(node: SceneNode): NodeInfo {
    const baseInfo: NodeInfo = {
      type: node.type,
      name: node.name,
      visible: node.visible,
      opacity: 'opacity' in node ? node.opacity : undefined
    };

    if ('width' in node && 'height' in node) {
      baseInfo.width = node.width;
      baseInfo.height = node.height;
    }

    if ('x' in node && 'y' in node) {
      baseInfo.x = node.x;
      baseInfo.y = node.y;
    }

    if ('fills' in node) {
      baseInfo.fills = node.fills ? JSON.parse(JSON.stringify(node.fills)) : [];
    }

    if ('strokes' in node) {
      baseInfo.strokes = node.strokes ? JSON.parse(JSON.stringify(node.strokes)) : [];
    }

    if ('cornerRadius' in node) {
      baseInfo.cornerRadius = typeof node.cornerRadius === 'number' ? node.cornerRadius : undefined;
    }

    if ('effects' in node) {
      baseInfo.effects = node.effects ? JSON.parse(JSON.stringify(node.effects)) : [];
    }

    if (node.type === 'TEXT') {
      const textNode = node as TextNode;
      baseInfo.fontSize = typeof textNode.fontSize === 'number' ? textNode.fontSize : undefined;
      baseInfo.fontName = typeof textNode.fontName === 'object' ? textNode.fontName as FontName : undefined;
      baseInfo.characters = textNode.characters;
    }

    if ('layoutMode' in node) {
      const frameNode = node as FrameNode;
      baseInfo.layoutMode = frameNode.layoutMode;
      baseInfo.primaryAxisSizingMode = frameNode.primaryAxisSizingMode;
      baseInfo.counterAxisSizingMode = frameNode.counterAxisSizingMode;
      baseInfo.paddingLeft = frameNode.paddingLeft;
      baseInfo.paddingRight = frameNode.paddingRight;
      baseInfo.paddingTop = frameNode.paddingTop;
      baseInfo.paddingBottom = frameNode.paddingBottom;
      baseInfo.itemSpacing = frameNode.itemSpacing;
    }

    if ('children' in node && node.children.length > 0) {
      baseInfo.children = node.children.map(child => this.parseNode(child));
    }

    return baseInfo;
  }

  static parseSelection(): NodeInfo[] {
    const selection = figma.currentPage.selection;
    if (selection.length === 0) {
      return [];
    }
    return selection.map(node => this.parseNode(node));
  }

  static parsePage(): NodeInfo[] {
    return figma.currentPage.children.map(node => this.parseNode(node));
  }

  static getColorString(paint: Paint): string {
    if (paint.type === 'SOLID') {
      const solidPaint = paint as SolidPaint;
      const r = Math.round(solidPaint.color.r * 255);
      const g = Math.round(solidPaint.color.g * 255);
      const b = Math.round(solidPaint.color.b * 255);
      const a = solidPaint.opacity || 1;
      return a === 1 ? `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}` 
                     : `rgba(${r}, ${g}, ${b}, ${a})`;
    }
    return 'transparent';
  }

  static getFontString(fontName: FontName): string {
    return `${fontName.family} ${fontName.style}`;
  }
}