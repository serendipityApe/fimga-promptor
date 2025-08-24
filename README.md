# FigmaPromptor

A Figma plugin that automatically parses design elements and generates structured AI prompts. Supports both natural language descriptions and developer mode with code snippets.

## Features

- **Element Analysis**: Parse Figma nodes and extract properties (dimensions, styles, layout, text)
- **Multiple Output Formats**: Natural language, JSON, and Markdown
- **Developer Mode**: Generate code snippets in React, Vue, or HTML
- **Bilingual Support**: English and Chinese interface
- **Easy Export**: Copy to clipboard or export as files
- **Flexible Scope**: Analyze selected elements or entire pages

## Installation

1. Clone this repository
2. Install dependencies: `npm install`
3. Build the plugin: `npm run build`
4. In Figma, go to Plugins → Development → Import plugin from manifest
5. Select the `manifest.json` file from this project

## Development

```bash
# Install dependencies
npm install

# Start development mode (watches for changes)
npm run dev

# Build for production
npm run build
```

## Usage

1. Open the plugin in Figma
2. Select elements you want to analyze (or use "Generate from Page" for everything)
3. Configure your preferences:
   - Language (English/Chinese)
   - Output format (Natural Language/JSON/Markdown)
   - Developer mode (includes code snippets)
   - Code style (React/Vue/HTML)
4. Click "Generate from Selection" or "Generate from Page"
5. Copy the result or export as a file

## Output Examples

### Natural Language
```
Frame "Hero Section" (1200x600) with style background: #ffffff containing:
  Text "Welcome to Our App" with style font size: 32px, font family: Inter Bold
  Button "Get Started" (150x44) with style background: #007BFF, corner radius: 8px
```

### JSON
```json
{
  "elements": [
    {
      "type": "FRAME",
      "name": "Hero Section",
      "dimensions": { "width": 1200, "height": 600 },
      "fills": [{ "type": "SOLID", "color": { "r": 1, "g": 1, "b": 1 } }],
      "children": [...]
    }
  ]
}
```

### Developer Mode (React)
```jsx
import React from 'react';

const DesignComponent = () => {
  return (
    <div style={{width: '1200px', height: '600px', backgroundColor: '#ffffff'}}>
      <span style={{fontSize: '32px'}}>Welcome to Our App</span>
      <button style={{width: '150px', height: '44px', backgroundColor: '#007BFF'}}>
        Get Started
      </button>
    </div>
  );
};
```

## Project Structure

```
src/
├── code.ts           # Main plugin logic
├── ui.tsx           # React UI component
├── ui.css           # UI styles
├── types.ts         # TypeScript definitions
└── utils/
    ├── nodeParser.ts     # Figma node parsing
    └── promptGenerator.ts # Prompt generation logic
```

## Configuration

The plugin saves your preferences locally in Figma. Supported options:

- **Language**: English or Chinese
- **Output Format**: Natural language, JSON, or Markdown
- **Developer Mode**: Include code snippets
- **Code Style**: React JSX, Vue template, or HTML
- **Include Children**: Process nested elements

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with the Figma plugin
5. Submit a pull request

## License

MIT License