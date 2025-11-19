// Background script to handle alerts and notifications

let alertTab = null;

// Listen for messages from popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'showAlert') {
    showVisualAlert(message.isTest);
  } else if (message.action === 'started') {
    console.log('Audio monitoring started');
  } else if (message.action === 'stopped') {
    console.log('Audio monitoring stopped');
  }
});

async function showVisualAlert(isTest) {
  // Show browser notification
  browser.notifications.create({
    type: 'basic',
    iconUrl: browser.runtime.getURL('icons/icon-96.png'),
    title: isTest ? '🧪 Test Alert - Doorbell Detector' : '🔔 Doorbell Detected!',
    message: isTest ? 'This is a test alert. Your doorbell detector is working!' : 'Someone is at your door!',
    priority: 2
  });
  
  // Create or focus alert window
  try {
    const alertUrl = browser.runtime.getURL('alert/alert.html');
    
    // Check if alert tab already exists
    if (alertTab) {
      try {
        await browser.tabs.get(alertTab);
        // Tab exists, update and focus it
        await browser.tabs.update(alertTab, { active: true });
        await browser.tabs.sendMessage(alertTab, { action: 'trigger', isTest: isTest });
        return;
      } catch (e) {
        // Tab doesn't exist anymore
        alertTab = null;
      }
    }
    
    // Create new alert tab
    const tab = await browser.tabs.create({
      url: alertUrl,
      active: true
    });
    
    alertTab = tab.id;
    
    // Wait for tab to load before sending message
    setTimeout(async () => {
      try {
        await browser.tabs.sendMessage(alertTab, { action: 'trigger', isTest: isTest });
      } catch (e) {
        console.error('Could not send message to alert tab:', e);
      }
    }, 500);
    
  } catch (error) {
    console.error('Error showing alert:', error);
  }
}

// Clean up when alert tab is closed
browser.tabs.onRemoved.addListener((tabId) => {
  if (tabId === alertTab) {
    alertTab = null;
  }
});

// Handle extension icon click
browser.browserAction.onClicked.addListener(() => {
  // Open the control panel in a new tab
  browser.tabs.create({
    url: browser.runtime.getURL('popup/popup.html')
  });
});
