// Storage keys for states
const STORAGE_KEYS = {
  KEEP_AWAKE: 'keepAwake',
  KEEP_TEAMS: 'keepTeams'
};

const TeamsUrls = [
  'teams.microsoft.com',
  'teams.live.com'
];

// DOM elements
let keepAwakeBtn, keepTeamsBtn, awakeStatus, teamsStatus, awakeText, teamsText;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  // Get DOM elements
  keepAwakeBtn = document.getElementById('keepAwakeBtn');
  keepTeamsBtn = document.getElementById('keepTeamsBtn');
  awakeStatus = document.getElementById('awakeStatus');
  teamsStatus = document.getElementById('teamsStatus');
  awakeText = document.getElementById('awakeText');
  teamsText = document.getElementById('teamsText');

  // Check if current page is Teams page
  await checkCurrentPageAndUpdateUI();

  // Load current states
  await loadCurrentStates();

  // Bind event listeners
  keepAwakeBtn.addEventListener('click', toggleKeepAwake);
  keepTeamsBtn.addEventListener('click', toggleKeepTeams);
});

// Load current states
async function loadCurrentStates() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_AWAKE, STORAGE_KEYS.KEEP_TEAMS]);
    
    const keepAwakeState = result[STORAGE_KEYS.KEEP_AWAKE] || false;
    const keepTeamsState = result[STORAGE_KEYS.KEEP_TEAMS] || false;

    updateAwakeUI(keepAwakeState);
    updateTeamsUI(keepTeamsState);
  } catch (error) {
    console.error('Failed to load states:', error);
  }
}

// Toggle screen awake state
async function toggleKeepAwake() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_AWAKE]);
    const currentState = result[STORAGE_KEYS.KEEP_AWAKE] || false;
    const newState = !currentState;

    await chrome.storage.local.set({ [STORAGE_KEYS.KEEP_AWAKE]: newState });
    
    // Notify background script of state change
    chrome.runtime.sendMessage({
      action: 'toggleKeepAwake',
      enabled: newState
    });

    updateAwakeUI(newState);
  } catch (error) {
    console.error('Failed to toggle screen awake state:', error);
  }
}

// Toggle Teams status
async function toggleKeepTeams() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_TEAMS]);
    const currentState = result[STORAGE_KEYS.KEEP_TEAMS] || false;
    const newState = !currentState;

    await chrome.storage.local.set({ [STORAGE_KEYS.KEEP_TEAMS]: newState });
    
    // Notify background script of state change
    chrome.runtime.sendMessage({
      action: 'toggleKeepTeams',
      enabled: newState
    });

    // Notify all tabs of state change
    const tabs = await chrome.tabs.query({});

    for (const tab of tabs) {
      chrome.tabs.sendMessage(tab.id, {
        action: 'toggleKeepTeams',
        enabled: newState
      }).catch(() => {
        // Ignore failed tabs (may not have content script loaded yet)
      });
    }

    updateTeamsUI(newState);
  } catch (error) {
    console.error('Failed to toggle Teams status:', error);
  }
}

// Update screen awake UI
function updateAwakeUI(isEnabled) {
  if (isEnabled) {
    keepAwakeBtn.classList.add('active');
    awakeStatus.className = 'status-indicator status-on';
    awakeText.textContent = 'Stop Keep Awake';
  } else {
    keepAwakeBtn.classList.remove('active');
    awakeStatus.className = 'status-indicator status-off';
    awakeText.textContent = 'Keep Awake';
  }
}

// Check current page and update UI visibility
async function checkCurrentPageAndUpdateUI() {
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const isTeamsPage = activeTab && activeTab.url && TeamsUrls.some(url => activeTab.url.includes(url));
    
    console.log('Current tab URL:', activeTab?.url);
    console.log('Is Teams page:', isTeamsPage);
    
    // Get UI elements
    const teamsOptionGroup = document.getElementById('teamsOptionGroup');
    const teamsInfoMessage = document.getElementById('teamsInfoMessage');
    
    if (teamsOptionGroup && teamsInfoMessage) {
      if (isTeamsPage) {
        // On Teams page: show Teams option, hide info message
        teamsOptionGroup.style.display = 'block';
        teamsInfoMessage.style.display = 'none';
        console.log('Showing Teams option');
      } else {
        // On non-Teams page: hide Teams option, show info message
        teamsOptionGroup.style.display = 'none';
        teamsInfoMessage.style.display = 'block';
        console.log('Hiding Teams option, showing info message');
      }
    } else {
      console.error('Teams UI elements not found');
    }
  } catch (error) {
    console.error('Failed to check current page:', error);
  }
}

// Update Teams status UI
function updateTeamsUI(isEnabled) {
  if (isEnabled) {
    keepTeamsBtn.classList.add('active');
    teamsStatus.className = 'status-indicator status-on';
    teamsText.textContent = 'Stop Keep Teams Green';
  } else {
    keepTeamsBtn.classList.remove('active');
    teamsStatus.className = 'status-indicator status-off';
    teamsText.textContent = 'Keep Teams Green';
  }
}
