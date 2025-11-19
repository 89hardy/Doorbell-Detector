const alertOverlay = document.getElementById('alertOverlay');
const testBadge = document.getElementById('testBadge');
const countdownElement = document.getElementById('countdown');

let countdown = 10;
let countdownInterval = null;
let isTest = false;

// Listen for messages from background script
browser.runtime.onMessage.addListener((message) => {
  if (message.action === 'trigger') {
    isTest = message.isTest || false;
    triggerAlert();
  }
});

function triggerAlert() {
  // Show test badge if this is a test
  if (isTest) {
    testBadge.style.display = 'block';
  }
  
  // Show the overlay
  setTimeout(() => {
    alertOverlay.classList.add('show');
    startFlashing();
    startCountdown();
    playSound();
  }, 100);
}

function startFlashing() {
  // Flash effect
  let flashCount = 0;
  const flashInterval = setInterval(() => {
    alertOverlay.classList.toggle('flash');
    flashCount++;
    if (flashCount >= 10) {
      clearInterval(flashInterval);
    }
  }, 500);
}

function startCountdown() {
  countdown = 10;
  updateCountdown();
  
  countdownInterval = setInterval(() => {
    countdown--;
    updateCountdown();
    
    if (countdown <= 0) {
      closeAlert();
    }
  }, 1000);
}

function updateCountdown() {
  countdownElement.textContent = `Auto-closing in ${countdown} second${countdown !== 1 ? 's' : ''}`;
}

function playSound() {
  // Create a simple beep sound using Web Audio API
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800; // Frequency in Hz
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (e) {
    console.error('Could not play sound:', e);
  }
}

function closeAlert() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
  
  alertOverlay.classList.remove('show');
  
  // Close the tab after animation
  setTimeout(() => {
    window.close();
  }, 300);
}

// Dismiss on click
document.body.addEventListener('click', closeAlert);

// Dismiss on any key press
document.addEventListener('keydown', closeAlert);

// Trigger alert immediately if loaded directly (for testing)
if (window.location.search.includes('autostart=true')) {
  setTimeout(() => triggerAlert(), 100);
}
