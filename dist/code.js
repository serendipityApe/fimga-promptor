"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // src/utils/nodeParser.ts
  var NodeParser = class {
    static parseNode(node) {
      const baseInfo = {
        type: node.type,
        name: node.name,
        visible: node.visible,
        opacity: "opacity" in node ? node.opacity : void 0
      };
      if ("width" in node && "height" in node) {
        baseInfo.width = node.width;
        baseInfo.height = node.height;
      }
      if ("x" in node && "y" in node) {
        baseInfo.x = node.x;
        baseInfo.y = node.y;
      }
      if ("fills" in node) {
        baseInfo.fills = node.fills ? JSON.parse(JSON.stringify(node.fills)) : [];
      }
      if ("strokes" in node) {
        baseInfo.strokes = node.strokes ? JSON.parse(JSON.stringify(node.strokes)) : [];
      }
      if ("cornerRadius" in node) {
        baseInfo.cornerRadius = typeof node.cornerRadius === "number" ? node.cornerRadius : void 0;
      }
      if ("effects" in node) {
        baseInfo.effects = node.effects ? JSON.parse(JSON.stringify(node.effects)) : [];
      }
      if (node.type === "TEXT") {
        const textNode = node;
        baseInfo.fontSize = typeof textNode.fontSize === "number" ? textNode.fontSize : void 0;
        baseInfo.fontName = typeof textNode.fontName === "object" ? textNode.fontName : void 0;
        baseInfo.characters = textNode.characters;
      }
      if ("layoutMode" in node) {
        const frameNode = node;
        baseInfo.layoutMode = frameNode.layoutMode;
        baseInfo.primaryAxisSizingMode = frameNode.primaryAxisSizingMode;
        baseInfo.counterAxisSizingMode = frameNode.counterAxisSizingMode;
        baseInfo.paddingLeft = frameNode.paddingLeft;
        baseInfo.paddingRight = frameNode.paddingRight;
        baseInfo.paddingTop = frameNode.paddingTop;
        baseInfo.paddingBottom = frameNode.paddingBottom;
        baseInfo.itemSpacing = frameNode.itemSpacing;
      }
      if ("children" in node && node.children.length > 0) {
        baseInfo.children = node.children.map((child) => this.parseNode(child));
      }
      return baseInfo;
    }
    static parseSelection() {
      const selection = figma.currentPage.selection;
      if (selection.length === 0) {
        return [];
      }
      return selection.map((node) => this.parseNode(node));
    }
    static parsePage() {
      return figma.currentPage.children.map((node) => this.parseNode(node));
    }
    static getColorString(paint) {
      if (paint.type === "SOLID") {
        const solidPaint = paint;
        const r = Math.round(solidPaint.color.r * 255);
        const g = Math.round(solidPaint.color.g * 255);
        const b = Math.round(solidPaint.color.b * 255);
        const a = solidPaint.opacity || 1;
        return a === 1 ? `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}` : `rgba(${r}, ${g}, ${b}, ${a})`;
      }
      return "transparent";
    }
    static getFontString(fontName) {
      return `${fontName.family} ${fontName.style}`;
    }
  };

  // src/code.ts
  figma.showUI(__html__, { width: 400, height: 600 });
  var defaultConfig = {
    language: "en",
    outputFormat: "natural",
    devMode: false,
    codeStyle: "react",
    includeChildren: true
  };
  var currentConfig = __spreadValues({}, defaultConfig);
  figma.ui.onmessage = (msg) => {
    switch (msg.type) {
      case "generate-ai-prompt":
        handleGenerateAIPrompt(msg.scope);
        break;
      case "config-update":
        currentConfig = __spreadValues(__spreadValues({}, currentConfig), msg.config);
        figma.clientStorage.setAsync("figmaPromptor-config", currentConfig);
        break;
      case "get-config":
        figma.ui.postMessage({
          type: "config-response",
          config: currentConfig
        });
        break;
      case "resize":
        figma.ui.resize(msg.width, msg.height);
        break;
    }
  };
  function handleGenerateAIPrompt(scope) {
    return __async(this, null, function* () {
      try {
        let nodes;
        if (scope === "selection") {
          if (figma.currentPage.selection.length === 0) {
            figma.ui.postMessage({
              type: "error",
              message: currentConfig.language === "zh" ? "\u8BF7\u5148\u9009\u62E9\u4E00\u4E2A\u6216\u591A\u4E2A\u5143\u7D20" : "Please select one or more elements first"
            });
            return;
          }
          nodes = NodeParser.parseSelection();
        } else {
          nodes = NodeParser.parsePage();
        }
        if (nodes.length === 0) {
          figma.ui.postMessage({
            type: "error",
            message: currentConfig.language === "zh" ? "\u6CA1\u6709\u627E\u5230\u53EF\u89E3\u6790\u7684\u5143\u7D20" : "No elements found to parse"
          });
          return;
        }
        console.log("Sending to AI API:", { nodeCount: nodes.length, config: currentConfig });
        const apiUrl = "http://localhost:3001/api/generate";
        const requestBody = {
          nodes,
          language: currentConfig.language,
          outputFormat: currentConfig.outputFormat,
          devMode: currentConfig.devMode,
          codeStyle: currentConfig.codeStyle
        };
        try {
          const response = yield fetch(apiUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
          });
          if (!response.ok) {
            throw new Error(`API request failed: ${response.status} ${response.statusText}`);
          }
          const result = yield response.json();
          if (result.success) {
            figma.ui.postMessage({
              type: "ai-prompt-generated",
              prompt: result.prompt,
              nodeCount: nodes.length
            });
          } else {
            throw new Error(result.error || "API returned error");
          }
        } catch (apiError) {
          console.error("API call failed:", apiError);
          figma.ui.postMessage({
            type: "error",
            message: currentConfig.language === "zh" ? `AI\u670D\u52A1\u8FDE\u63A5\u5931\u8D25: ${apiError instanceof Error ? apiError.message : "\u672A\u77E5\u9519\u8BEF"}` : `AI service connection failed: ${apiError instanceof Error ? apiError.message : "Unknown error"}`
          });
        }
      } catch (error) {
        console.error("Error generating AI prompt:", error);
        figma.ui.postMessage({
          type: "error",
          message: currentConfig.language === "zh" ? "\u751F\u6210AI\u63D0\u793A\u65F6\u51FA\u9519\uFF0C\u8BF7\u91CD\u8BD5" : "Error generating AI prompt, please try again"
        });
      }
    });
  }
  function loadConfig() {
    return __async(this, null, function* () {
      try {
        const savedConfig = yield figma.clientStorage.getAsync("figmaPromptor-config");
        if (savedConfig) {
          currentConfig = __spreadValues(__spreadValues({}, defaultConfig), savedConfig);
        }
      } catch (error) {
        console.error("Error loading config:", error);
      }
    });
  }
  loadConfig();
})();
