# Casino Feed Application 🎰

A comprehensive casino replay application with multiple UI views and responsive design. Features TikTok-style mobile interface, embeddable widgets, and promotional pages.

## Features

- 📱 **Mobile-First Design**: TikTok-style swipe interface optimized for phones
- 🎮 **Multi-Video Playlist**: Add and navigate between multiple replays
- 🎰 **Round ID Input**: Simple input field to enter Pragmatic Play round IDs
- 🖼️ **Multiple UI Views**: Feed, widget, embed, and promotional pages
- 🎨 **Modern UI**: Clean, professional design with smooth animations
- 📱 **Responsive Design**: Works perfectly on desktop and mobile devices
- ✅ **Input Validation**: Validates round ID format before loading
- 🔄 **Loading States**: Visual feedback during replay loading
- ⚡ **Error Handling**: Graceful error handling with user-friendly messages
- 🔄 **Auto-Demo**: Automatically loads demo replay on startup
- 🎯 **Control Buttons**: Reload, fullscreen, and new window options
- 👆 **Touch Navigation**: Swipe up/down to navigate between replays

## Quick Start

1. **Start the local server:**
   ```bash
   python3 -m http.server 8000
   ```

2. **Open in browser:**
   - **Main Feed**: http://localhost:8000/index.html (Mobile TikTok-style interface)
   - **Widget**: http://localhost:8000/widget.html (Embeddable replay widget)
   - **Embed**: http://localhost:8000/embed.html (Full page with side panels)
   - **Welcome Bonus**: http://localhost:8000/welcome-bonus-standalone.html

3. **Usage:**
   - **Desktop**: Click menu button to add replays
   - **Mobile**: Tap menu button, enter round ID, swipe to navigate
   - **Auto-Demo**: App automatically loads demo replay on startup

## File Structure

```
├── index.html                      # Main TikTok-style feed interface
├── widget.html                     # Embeddable replay widget
├── embed.html                      # Full page embed with side panels
├── welcome-bonus.html              # Welcome bonus page (embedded)
├── welcome-bonus-standalone.html   # Standalone welcome bonus page
├── mobile-horizontal.html          # Mobile landscape optimization
├── mobile-vertical.html            # Mobile portrait optimization
├── direct-link.html                # Direct link handler
├── url-generator.html              # URL generation utility
├── video2.html                     # Alternative video layout
├── styles.css                      # Comprehensive CSS design system
├── script.js                       # JavaScript functionality
└── README.md                       # This documentation
```

## 🛠️ Recent Fixes Applied

### What Was Fixed:
1. **Missing DOM Elements** - Added required `widget-container` and `widget-frame` classes
2. **External URL Dependencies** - Changed from external pplink.social to local widget.html as primary source  
3. **Control Buttons** - Fixed reload, fullscreen, and new window functionality
4. **Auto-load Demo** - Added automatic demo replay loading on startup
5. **Error Handling** - Improved error handling throughout the application
6. **Mobile Navigation** - Fixed swipe navigation and touch controls

### Technical Changes:
- Updated `script.js` configuration to use local widget as primary source
- Added fallback URL handling for external dependencies
- Fixed iframe element references and classes
- Added video counter display element  
- Improved error messages and user feedback

## Configuration

### Replay URL Configuration

The replay URL can be configured in the `script.js` file by modifying the `CONFIG` object:

```javascript
const CONFIG = {
    // Base URL - now uses local widget as primary
    baseReplayUrl: 'widget.html',
    
    // Fallback URLs to try if primary fails
    fallbackUrls: [
        'https://www.pplink.social/mgIKQqRHJR',
        'widget.html?demo=true'
    ],
    
    // Additional parameters
    defaultParams: {
        language: 'en',
        currency: 'USD',
        mode: 'demo'
    }
};
```

### Environment-Specific URLs

Depending on your environment, you may need to update the `baseReplayUrl`:

- **Demo Environment**: `https://demogamesfree.pragmaticplay.net/gs2c/common/replayPlayer.jsp`
- **Production**: Update to your production replay URL
- **Custom Environment**: Replace with your specific Pragmatic Play integration URL

## Usage

### Basic Usage

1. Open the application in your web browser
2. Enter a round ID in the input field (e.g., "1234567890")
3. Click "Load Replay" or press Enter
4. The replay will load in the iframe below

### Round ID Format

The application validates round IDs with the following criteria:
- Must contain only alphanumeric characters, hyphens, and underscores
- Must be at least 3 characters long
- Examples of valid formats:
  - `1234567890`
  - `ABC-123-XYZ`
  - `round_456789`

### Error Handling

The application handles various error scenarios:
- **Invalid Round ID**: Shows validation error for incorrect format
- **Empty Input**: Prompts user to enter a round ID
- **Loading Failure**: Displays error message if replay fails to load
- **Network Issues**: Graceful handling of connectivity problems

## Customization

### Styling

Modify `styles.css` to customize the appearance:

```css
/* Change primary color scheme */
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
}
```

### Validation Rules

Update the validation pattern in `script.js`:

```javascript
function validateRoundId(roundId) {
    // Customize this pattern for your round ID format
    const pattern = /^[a-zA-Z0-9\-_]+$/;
    return pattern.test(roundId) && roundId.length >= 3;
}
```

### Additional Parameters

Add more URL parameters in the configuration:

```javascript
defaultParams: {
    language: 'en',
    currency: 'USD',
    mode: 'demo',
    // Add your custom parameters here
    customParam: 'value'
}
```

## Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 16+

## Local Development

### Simple HTTP Server

For local development, you can use any HTTP server. Here are a few options:

#### Python 3
```bash
python -m http.server 8000
```

#### Python 2
```bash
python -m SimpleHTTPServer 8000
```

#### Node.js (if you have npx)
```bash
npx http-server
```

#### PHP
```bash
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Security Considerations

- **CORS**: Ensure your Pragmatic Play integration allows iframe embedding
- **CSP**: Update Content Security Policy if needed for iframe sources
- **Authentication**: Add authentication if required for accessing replays
- **HTTPS**: Use HTTPS in production environments

## Troubleshooting

### Common Issues

1. **Iframe not loading**
   - Check if the replay URL is correct
   - Verify CORS settings on the Pragmatic Play server
   - Ensure the round ID exists and is valid

2. **Validation errors**
   - Check the round ID format requirements
   - Verify the validation pattern in `script.js`

3. **Styling issues**
   - Clear browser cache
   - Check for CSS conflicts
   - Verify file paths are correct

### Debug Mode

Open browser developer tools (F12) to see console logs and debug information.

## API Reference

### JavaScript Functions

#### `loadReplay(roundId)`
Loads a replay for the specified round ID.

#### `validateRoundId(roundId)`
Validates if a round ID matches the expected format.

#### `buildReplayUrl(roundId)`
Constructs the complete replay URL with parameters.

### Global Object

The application exposes a global `PragmaticReplay` object with useful functions:

```javascript
// Load a replay programmatically
PragmaticReplay.loadReplay('1234567890');

// Validate a round ID
const isValid = PragmaticReplay.validateRoundId('ABC123');

// Build a replay URL
const url = PragmaticReplay.buildReplayUrl('1234567890');

// Access configuration
console.log(PragmaticReplay.CONFIG);
```

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For issues related to:
- **Application bugs**: Check the browser console for error messages
- **Pragmatic Play integration**: Contact Pragmatic Play support
- **Round ID issues**: Verify with your casino platform provider

---

Made with ❤️ for casino replay viewing
