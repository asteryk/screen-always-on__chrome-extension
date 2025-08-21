# Screen Always On Chrome Extension

A Chrome extension to keep the screen awake and maintain Microsoft Teams status as green (online).
<br />
Official Home Page: [Screen Always On](https://www.screenalwayson.com)

## Features

### 1. Screen Awake Function
- Click the extension icon or right-click menu to toggle screen awake on/off
- Prevents screen sleep by periodically simulating user activity
- Automatically triggers activity every 30 seconds

### 2. Teams Status Keeping
- Specifically designed for Microsoft Teams pages
- Keeps Teams status displayed as green (online)
- Simulates user activity every 25 seconds to prevent status from changing to away

### 3. User Interface
- **Popup Menu**: Click the extension icon to display function toggles
- **Right-click Menu**: Right-click on any page to show quick actions
- **Status Indicators**: Real-time display of function on/off status

## Installation Instructions

### 1. Prepare Icon Files

1.
   - `icons/icon16.png` (16x16)
   - `icons/icon32.png` (32x32) 
   - `icons/icon48.png` (48x48)
   - `icons/icon128.png` (128x128)

### 2. Load Extension
1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked extension"
5. Select this folder

## Usage

### Using Extension Icon
1. Click the extension icon in the toolbar
2. Toggle functions in the popup menu:
   - **Keep Awake/Stop Keep Awake**: Controls screen awake function
   - **Keep Teams Green/Stop Keep Teams Green**: Controls Teams status keeping function

### Using Right-click Menu
1. Right-click on any webpage
2. Select the corresponding function option

## Technical Implementation

### File Structure
```
screen-on-extension/
├── manifest.json          # Extension configuration file
├── popup.html             # Popup menu interface
├── popup.js               # Popup menu logic
├── background.js          # Background service script
├── content.js             # Content script
├── icons/                 # Icons folder
│   ├── icon.svg          # SVG source icon
│   ├── icon16.png        # 16x16 PNG icon
│   ├── icon32.png        # 32x32 PNG icon
│   ├── icon48.png        # 48x48 PNG icon
│   └── icon128.png       # 128x128 PNG icon
└── README.md             # Documentation
```

### How It Works

#### Screen Awake
- Uses `navigator.wakeLock` native browser api
- Status stored in Chrome local storage

#### Teams Status Keeping
- Only works on Teams pages
- Simulates multiple user activities every 25 seconds:
  - Mouse movement events
  - Keyboard key events (F15 key)
  - Focus switching events
  - Scroll events
- Prevents Teams from marking user as away or busy

## Permissions Explanation

The extension requires the following permissions:
- `activeTab`: Access current active tab
- `contextMenus`: Create right-click menus
- `storage`: Store settings state
- `scripting`: Inject content scripts
- Teams domain access permissions

## Important Notes

1. **Responsible Use**: This extension is for personal use only, please comply with company policies
2. **Performance Impact**: There will be a slight performance impact when functions are enabled
3. **Battery Consumption**: Keeping screen awake will increase device battery consumption
4. **Privacy**: All data is stored locally and not uploaded to servers

## Troubleshooting

If the extension doesn't work properly:
1. Check if the extension is loaded correctly
2. Ensure icon files are properly converted and placed
3. Check console for error messages in developer tools
4. Reload the extension

## Version Information

- Version: 1.0.0
- Manifest Version: 3
- Compatibility: Chrome 88+

## More Tools for web & macOS
- Please visit: [https://www.screenalwayson.com](https://www.screenalwayson.com)