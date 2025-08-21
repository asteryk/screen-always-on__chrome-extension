// Storage keys for states
const STORAGE_KEYS = {
  KEEP_TEAMS: 'keepTeams'
};

const TeamsUrls = [
  'teams.microsoft.com',
  'teams.live.com'
];

// Teams related variables
let teamsKeepAliveInterval = null;
let isTeamsPage = false;

// Wake lock related variables
let wakeLockSentinel = null;

// Initialize
(async function initialize() {
  // Check if this is a Teams page
  isTeamsPage = TeamsUrls.some(url => window.location.hostname.includes(url));
  
  // Load current state
  const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_TEAMS]);
  const keepTeamsEnabled = result[STORAGE_KEYS.KEEP_TEAMS] || false;
  
  if (keepTeamsEnabled && isTeamsPage) {
    console.log('Teams page detected, initializing Teams status keeping function');
    startKeepTeamsGreen();
  }
  // Don't show notification on page load - only show when user actively tries to enable
})();

// Listen for messages from background script and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'toggleKeepTeams':
      if (message.enabled) {
        if (isTeamsPage) {
          startKeepTeamsGreen();
        }
        // If not Teams page, just ignore the enable request
      } else {
        stopKeepTeamsGreen();
      }
      break;
    case 'requestWakeLock':
      requestWakeLock();
      break;
    case 'releaseWakeLock':
      releaseWakeLock();
      break;
    case 'simulateActivity':
      simulateUserActivity();
      break;
  }
});

// Start keeping Teams status green
function startKeepTeamsGreen() {
  if (!isTeamsPage) return;
  
  console.log('Starting to keep Teams status green');
  
  // Clear previous interval
  if (teamsKeepAliveInterval) {
    clearInterval(teamsKeepAliveInterval);
  }
  
  // Simulate user activity every 25 seconds
  teamsKeepAliveInterval = setInterval(() => {
    simulateTeamsActivity();
  }, 25000);
  
  // Execute immediately once
  simulateTeamsActivity();
}

// Stop keeping Teams status green
function stopKeepTeamsGreen() {
  console.log('Stopping Teams status keeping');
  
  if (teamsKeepAliveInterval) {
    clearInterval(teamsKeepAliveInterval);
    teamsKeepAliveInterval = null;
  }
}

// Simulate Teams activity to keep status green
function simulateTeamsActivity() {
  try {
    // Method 1: Simulate mouse movement
    const mouseMoveEvent = new MouseEvent('mousemove', {
      view: window,
      bubbles: true,
      cancelable: true,
      clientX: Math.random() * window.innerWidth,
      clientY: Math.random() * window.innerHeight
    });
    document.dispatchEvent(mouseMoveEvent);
    
    // Method 2: Simulate keyboard activity (send an invisible key)
    const keyEvent = new KeyboardEvent('keydown', {
      key: 'F15', // F15 key is usually not handled by applications
      code: 'F15',
      bubbles: true
    });
    document.dispatchEvent(keyEvent);
    
    // Method 3: Trigger focus events
    if (document.activeElement) {
      document.activeElement.blur();
      setTimeout(() => {
        if (document.activeElement) {
          document.activeElement.focus();
        }
      }, 100);
    }
    
    // Method 4: Simulate scroll events
    const scrollEvent = new Event('scroll', { bubbles: true });
    window.dispatchEvent(scrollEvent);
    
    console.log('Teams activity simulation completed');
  } catch (error) {
    console.error('Error simulating Teams activity:', error);
  }
}

// Simulate user activity (for screen awake)
function simulateUserActivity() {
  try {
    // Simulate mouse movement
    const mouseMoveEvent = new MouseEvent('mousemove', {
      view: window,
      bubbles: true,
      cancelable: true,
      clientX: Math.random() * 10 + window.innerWidth / 2,
      clientY: Math.random() * 10 + window.innerHeight / 2
    });
    document.dispatchEvent(mouseMoveEvent);
    
    // Simulate click event (in blank area)
    const clickEvent = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
      clientX: window.innerWidth - 1,
      clientY: window.innerHeight - 1
    });
    document.dispatchEvent(clickEvent);
    
    console.log('User activity simulation completed');
  } catch (error) {
    console.error('Error simulating user activity:', error);
  }
}

// Page visibility change listener
document.addEventListener('visibilitychange', async () => {
  if (isTeamsPage && !document.hidden) {
    // When page becomes visible, check if Teams status keeping needs to be restarted
    const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_TEAMS]);
    const keepTeamsEnabled = result[STORAGE_KEYS.KEEP_TEAMS] || false;
    
    if (keepTeamsEnabled && !teamsKeepAliveInterval) {
      startKeepTeamsGreen();
    }
  }
});

// Request wake lock to keep screen awake
async function requestWakeLock() {
  try {
    // Check if Wake Lock API is supported
    if ('wakeLock' in navigator) {
      // Release existing wake lock if any
      if (wakeLockSentinel) {
        await wakeLockSentinel.release();
      }
      
      // Request a new wake lock
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      console.log('Wake lock acquired successfully');
      
      // Listen for wake lock release
      wakeLockSentinel.addEventListener('release', () => {
        console.log('Wake lock was released');
      });
    } else {
      console.warn('Wake Lock API is not supported in this browser');
      // Fallback to simulate user activity
      simulateUserActivity();
    }
  } catch (error) {
    console.error('Failed to acquire wake lock:', error);
    // Fallback to simulate user activity
    simulateUserActivity();
  }
}

// Release wake lock
async function releaseWakeLock() {
  try {
    if (wakeLockSentinel) {
      await wakeLockSentinel.release();
      wakeLockSentinel = null;
      console.log('Wake lock released successfully');
    }
  } catch (error) {
    console.error('Failed to release wake lock:', error);
  }
}

// Cleanup before page unload
window.addEventListener('beforeunload', () => {
  stopKeepTeamsGreen();
  releaseWakeLock();
});

// Handle visibility change to re-acquire wake lock if needed
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && wakeLockSentinel) {
    // Re-acquire wake lock when page becomes visible again
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      console.log('Wake lock re-acquired after visibility change');
    } catch (error) {
      console.error('Failed to re-acquire wake lock:', error);
    }
  }
});
