# 🔔 Doorbell Detector - Firefox Extension

A Firefox browser extension that listens to your microphone and provides visual alerts when it detects loud sounds like a doorbell - perfect for when you're wearing headphones while working or browsing!

## ✨ Features

- 🎤 **Real-time Audio Monitoring** - Continuously listens to your microphone for loud sounds
- 🔔 **Full-Screen Visual Alert** - Bright orange flashing screen with bell animation
- 🔊 **Adjustable Sensitivity** - Customize detection threshold with an easy slider
- 📊 **Live Audio Level Display** - See real-time audio levels with visual feedback
- 🔕 **Browser Notifications** - Receive Firefox notifications as backup alerts
- ⏱️ **Smart Cooldown** - 3-second cooldown prevents multiple alerts from one doorbell press
- 🧪 **Test Alert Button** - Test the alert system anytime
- 📈 **Detection Statistics** - Track daily detections and last detection time
- 💾 **Persistent Settings** - Your threshold preference is saved automatically

## 📋 Requirements

- Firefox 78 or later
- Microphone access permission
- Notification permission (optional but recommended)

## 🚀 Installation

### Option 1: Load as Temporary Extension (For Testing)

1. Download or clone this repository
2. Open Firefox and navigate to `about:debugging`
3. Click "This Firefox" in the left sidebar
4. Click "Load Temporary Add-on"
5. Navigate to the extension folder and select the `manifest.json` file
6. The extension icon will appear in your Firefox toolbar

### Option 2: Install from Firefox Add-ons Store

*(Coming soon - this extension needs to be submitted to Mozilla Add-ons)*

## 📖 How to Use

### Initial Setup

1. **Click the Extension Icon** in your Firefox toolbar (bell icon)
2. **Grant Permissions** when prompted:
   - Allow microphone access
   - Allow notifications (optional)

### Basic Usage

1. **Start Listening**
   - Click the green "Start Listening" button
   - Firefox will ask for microphone permission (first time only)
   - The status indicator will turn green when active

2. **Adjust Sensitivity**
   - Watch the audio level meter to see current sound levels
   - Move the sensitivity slider to set the detection threshold
   - **Move left** = more sensitive (detects quieter sounds)
   - **Move right** = less sensitive (only detects louder sounds)
   - Start with 50% and adjust based on your environment

3. **Test the Alert**
   - Click "Test Alert" to see the visual alert in action
   - This helps verify everything is working properly

### What Happens When Detected

When a loud sound exceeds your threshold:

1. **Visual Alert Tab Opens**
   - Full-screen orange background with flashing effect
   - Large animated bell icon
   - "DOORBELL!" text
   - Auto-closes after 10 seconds
   - Click anywhere or press any key to dismiss immediately

2. **Browser Notification**
   - Desktop notification appears
   - Even works when browsing other tabs

3. **Statistics Updated**
   - Detection count increments
   - Last detection time is recorded

### Stopping Detection

- Click the red "Stop" button to stop listening
- Your settings are saved automatically

## 💡 Tips for Best Results

### Placement
- Keep Firefox running (can be in background)
- Make sure your computer is close enough to hear the doorbell
- Test different locations to find the best spot

### Threshold Adjustment
- **Too many false alerts?** → Increase the threshold (move slider right)
- **Missing some doorbells?** → Decrease the threshold (move slider left)
- **Noisy environment?** → Start at 60-70%
- **Quiet environment?** → Start at 30-40%

### Browser Considerations
- Keep at least one Firefox window open
- The extension works even when Firefox is minimized
- Works across all tabs - browse freely!

## 🔧 Technical Details

### How It Works

1. **Audio Capture**: Uses Web Audio API to access microphone
2. **Frequency Analysis**: Creates an AnalyserNode for real-time audio analysis
3. **Level Detection**: Calculates average audio amplitude (0-100%)
4. **Threshold Comparison**: Triggers alert when level exceeds threshold
5. **Visual Alert**: Opens new tab with full-screen alert overlay
6. **Notifications**: Uses Firefox Notifications API

### Privacy & Security

- ✅ All audio processing happens **locally in your browser**
- ✅ **No audio is recorded** or stored anywhere
- ✅ **No data is sent** to external servers
- ✅ Microphone access only when actively listening
- ✅ You can stop listening anytime
- ✅ Open source - you can review all code

### Permissions Explained

- **Microphone Access**: Required to detect doorbell sounds
- **Notifications**: For desktop alerts when doorbell detected
- **Storage**: To save your threshold setting and statistics

## 📊 Statistics & Data

The extension tracks:
- **Detections Today**: Count of sounds detected (resets daily)
- **Last Detection**: Time of most recent detection
- **Threshold Setting**: Your preferred sensitivity level

All data is stored locally using Firefox's storage API.

## 🐛 Troubleshooting

### Extension Not Detecting Doorbell

**Check microphone access:**
1. Click the lock icon in Firefox address bar
2. Ensure microphone permission is allowed
3. Try clicking "Start Listening" again

**Adjust sensitivity:**
- Lower the threshold (move slider left)
- Watch the audio level meter when doorbell rings
- Set threshold just below that peak level

**Test your microphone:**
- Make sure it's not muted in system settings
- Test with other audio applications
- Try a different microphone if available

### Too Many False Alerts

- Increase the threshold (move slider right)
- The 3-second cooldown helps, but won't prevent all false positives
- Consider background noise in your environment
- Find the sweet spot where doorbell triggers but normal sounds don't

### Alert Not Showing

**Check popup blocker:**
- Firefox might be blocking the alert tab
- Allow popups for this extension

**Check notifications:**
- Ensure notifications are enabled in Firefox settings
- Check system notification settings

### Extension Stopped Working

1. **Reload the extension:**
   - Go to `about:debugging`
   - Find the extension and click "Reload"

2. **Check Firefox console:**
   - Press F12 to open Developer Tools
   - Check Console tab for errors

3. **Reinstall:**
   - Remove and reload the extension

### Microphone Permission Denied

1. Go to Firefox Settings → Privacy & Security → Permissions → Microphone
2. Find the extension and set to "Allow"
3. Restart Firefox
4. Try starting detection again

## 🔄 Updates & Compatibility

- **Current Version**: 1.0.0
- **Tested On**: Firefox 78+
- **Compatible With**: Windows, macOS, Linux

## 🎯 Use Cases

Perfect for:
- 🎧 Wearing headphones while working from home
- 🎮 Gaming sessions with sound-isolating headphones
- 🎵 Music production or audio editing
- 📞 Video calls or online meetings
- 🎬 Watching videos or streaming content
- 💻 Deep focus work with noise cancellation

## ⚙️ Advanced Configuration

### Modifying Cooldown Period

Edit `popup/popup.js` and change:
```javascript
const ALERT_COOLDOWN = 3000; // Change to your preferred milliseconds
```

### Modifying Alert Duration

Edit `alert/alert.js` and change:
```javascript
let countdown = 10; // Change to your preferred seconds
```

### Custom Alert Styling

Edit `alert/alert.html` to customize:
- Colors (change gradient in background style)
- Text size and content
- Animation effects
- Sounds (modify Web Audio API parameters)

## 🤝 Contributing

Found a bug? Have a feature request? Contributions are welcome!

1. Fork the repository
2. Create your feature branch
3. Make your changes
4. Test thoroughly in Firefox
5. Submit a pull request

## 📝 Development

### Project Structure
```
DoorbellDetectorExtension/
├── manifest.json           # Extension configuration
├── background.js          # Background script (handles alerts)
├── popup/
│   ├── popup.html        # Extension popup UI
│   ├── popup.css         # Popup styling
│   └── popup.js          # Popup logic & audio processing
├── alert/
│   ├── alert.html        # Full-screen alert page
│   └── alert.js          # Alert behavior & countdown
├── icons/                # Extension icons (16, 32, 48, 96px)
└── README.md            # This file
```

### Testing Locally

1. Load as temporary extension (see Installation section)
2. Open the browser console for debugging
3. Make changes to code
4. Reload extension in `about:debugging`
5. Test with "Test Alert" button

## 🔐 Security Considerations

- Extension uses minimal permissions
- No external network requests
- All processing happens locally
- No telemetry or tracking
- Source code is fully auditable

## 📜 License

This project is provided as-is for personal use. Feel free to modify and customize for your needs.

## 🆘 Support

If you encounter issues:

1. Check the Troubleshooting section above
2. Verify all permissions are granted
3. Test with "Test Alert" first
4. Try adjusting the sensitivity threshold
5. Check Firefox console for errors

## 🎉 Acknowledgments

Built with:
- Web Audio API for microphone access
- Firefox Extension APIs
- Modern web technologies (HTML5, CSS3, ES6+)

---

**Enjoy never missing your doorbell again!** 🔔🎧

*Made with ❤️ for people who wear headphones while working*
