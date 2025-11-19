let audioContext = null;
let analyser = null;
let microphone = null;
let javascriptNode = null;
let animationFrame = null;
let isListening = false;
let threshold = 0.5;

// DOM elements
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const testBtn = document.getElementById('testBtn');
const statusLight = document.getElementById('statusLight');
const statusText = document.getElementById('statusText');
const levelBar = document.getElementById('levelBar');
const levelText = document.getElementById('levelText');
const thresholdSlider = document.getElementById('thresholdSlider');
const thresholdValue = document.getElementById('thresholdValue');
const detectionsCount = document.getElementById('detectionsCount');
const lastDetection = document.getElementById('lastDetection');

// Load saved settings and stats
browser.storage.local.get(['threshold', 'detectionsToday', 'lastDetection', 'lastDetectionDate']).then((result) => {
  if (result.threshold !== undefined) {
    threshold = result.threshold;
    thresholdSlider.value = threshold * 100;
    thresholdValue.textContent = Math.round(threshold * 100) + '%';
  }
  
  // Reset detections count if it's a new day
  const today = new Date().toDateString();
  if (result.lastDetectionDate !== today) {
    browser.storage.local.set({ detectionsToday: 0, lastDetectionDate: today });
    detectionsCount.textContent = '0';
  } else {
    detectionsCount.textContent = result.detectionsToday || '0';
  }
  
  if (result.lastDetection) {
    lastDetection.textContent = new Date(result.lastDetection).toLocaleTimeString();
  }
});

// Threshold slider
thresholdSlider.addEventListener('input', (e) => {
  threshold = e.target.value / 100;
  thresholdValue.textContent = e.target.value + '%';
  browser.storage.local.set({ threshold: threshold });
});

// Start button
startBtn.addEventListener('click', async () => {
  console.log('Start button clicked - requesting microphone access...');
  hideError();
  
  try {
    console.log('Calling getUserMedia...');
    const stream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      } 
    });
    
    console.log('Microphone access granted!');
    
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    microphone = audioContext.createMediaStreamSource(stream);
    javascriptNode = audioContext.createScriptProcessor(2048, 1, 1);
    
    analyser.smoothingTimeConstant = 0.3;
    analyser.fftSize = 1024;
    
    microphone.connect(analyser);
    analyser.connect(javascriptNode);
    javascriptNode.connect(audioContext.destination);
    
    javascriptNode.onaudioprocess = processAudio;
    
    isListening = true;
    updateUI();
    
    // Notify background script
    browser.runtime.sendMessage({ action: 'started' });
    
    console.log('Audio monitoring started successfully!');
    
  } catch (err) {
    console.error('Error accessing microphone:', err);
    console.error('Error name:', err.name);
    console.error('Error message:', err.message);
    
    let errorMsg = 'Could not access microphone. ';
    
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      errorMsg += 'Please click "Allow" when Firefox asks for microphone permission.';
    } else if (err.name === 'NotFoundError') {
      errorMsg += 'No microphone found. Please connect a microphone and try again.';
    } else if (err.name === 'NotReadableError') {
      errorMsg += 'Microphone is already in use by another application.';
    } else {
      errorMsg += err.message || 'Unknown error occurred.';
    }
    
    showError(errorMsg);
  }
});

// Stop button
stopBtn.addEventListener('click', () => {
  stopListening();
});

// Test button
testBtn.addEventListener('click', () => {
  triggerAlert(true);
});

function stopListening() {
  if (javascriptNode) {
    javascriptNode.disconnect();
    javascriptNode.onaudioprocess = null;
  }
  if (analyser) {
    analyser.disconnect();
  }
  if (microphone) {
    microphone.disconnect();
    microphone.mediaStream.getTracks().forEach(track => track.stop());
  }
  if (audioContext) {
    audioContext.close();
  }
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }
  
  audioContext = null;
  analyser = null;
  microphone = null;
  javascriptNode = null;
  isListening = false;
  
  levelBar.style.width = '0%';
  levelText.textContent = '0%';
  
  updateUI();
  
  // Notify background script
  browser.runtime.sendMessage({ action: 'stopped' });
}

function processAudio() {
  if (!analyser) return;
  
  const array = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(array);
  
  // Calculate average amplitude
  let values = 0;
  for (let i = 0; i < array.length; i++) {
    values += array[i];
  }
  
  const average = values / array.length;
  const normalizedLevel = Math.min(average / 128, 1); // Normalize to 0-1
  
  // Update UI
  levelBar.style.width = (normalizedLevel * 100) + '%';
  levelText.textContent = Math.round(normalizedLevel * 100) + '%';
  
  // Check threshold
  if (normalizedLevel > threshold) {
    triggerAlert(false);
  }
}

let lastAlertTime = 0;
const ALERT_COOLDOWN = 3000; // 3 seconds

function triggerAlert(isTest) {
  const now = Date.now();
  
  // Prevent multiple alerts in quick succession
  if (!isTest && (now - lastAlertTime) < ALERT_COOLDOWN) {
    return;
  }
  
  lastAlertTime = now;
  
  // Send message to background script to show alert
  browser.runtime.sendMessage({ 
    action: 'showAlert',
    isTest: isTest
  });
  
  if (!isTest) {
    // Update stats
    browser.storage.local.get(['detectionsToday']).then((result) => {
      const count = (result.detectionsToday || 0) + 1;
      const now = new Date();
      browser.storage.local.set({ 
        detectionsToday: count,
        lastDetection: now.toISOString(),
        lastDetectionDate: now.toDateString()
      });
      detectionsCount.textContent = count;
      lastDetection.textContent = now.toLocaleTimeString();
    });
  }
}

function updateUI() {
  if (isListening) {
    startBtn.disabled = true;
    stopBtn.disabled = false;
    statusLight.classList.add('active');
    statusText.textContent = 'Listening...';
    statusText.style.color = '#28a745';
  } else {
    startBtn.disabled = false;
    stopBtn.disabled = true;
    statusLight.classList.remove('active');
    statusText.textContent = 'Not Listening';
    statusText.style.color = '#333';
  }
}

// Clean up when popup closes
window.addEventListener('unload', () => {
  if (isListening) {
    // Don't stop completely, just disconnect from this popup instance
    // The audio processing will continue in the background
  }
});

// Initial UI update
updateUI();

// Helper functions for error display
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

function showError(message) {
  errorText.textContent = message;
  errorMessage.style.display = 'block';
}

function hideError() {
  errorMessage.style.display = 'none';
}

// Log that the page is loaded
console.log('Doorbell Detector extension loaded');
console.log('Click "Start Listening" to begin - you will be prompted for microphone access');
