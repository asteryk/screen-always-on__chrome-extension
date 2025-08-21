// Storage keys for states
const STORAGE_KEYS = {
  KEEP_AWAKE: 'keepAwake',
  KEEP_TEAMS: 'keepTeams'
};

// Context menu IDs
const CONTEXT_MENU_IDS = {
  KEEP_AWAKE: 'keepAwake',
  KEEP_TEAMS: 'keepTeams'
};

const TeamsUrls = [
  'teams.microsoft.com',
  'teams.live.com'
];

// Wake lock related variables
let wakeLockSentinel = null;

// Initialize when extension is installed
chrome.runtime.onInstalled.addListener(async () => {
  // Create context menus
  await createContextMenus();
  
  // Initialize storage states
  const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_AWAKE, STORAGE_KEYS.KEEP_TEAMS]);
  if (result[STORAGE_KEYS.KEEP_AWAKE] === undefined) {
    await chrome.storage.local.set({ [STORAGE_KEYS.KEEP_AWAKE]: false });
  }
  if (result[STORAGE_KEYS.KEEP_TEAMS] === undefined) {
    await chrome.storage.local.set({ [STORAGE_KEYS.KEEP_TEAMS]: false });
  }
  
  console.log('Extension installed successfully.');
});

// Listen for messages from popup and content script
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  switch (message.action) {
    case 'toggleKeepAwake':
      await handleKeepAwakeToggle(message.enabled);
      await updateContextMenus();
      break;
    case 'toggleKeepTeams':
      await updateContextMenus();
      break;
  }
});

// Listen for context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  switch (info.menuItemId) {
    case CONTEXT_MENU_IDS.KEEP_AWAKE:
      await toggleKeepAwakeFromContextMenu();
      break;
    case CONTEXT_MENU_IDS.KEEP_TEAMS:
      await toggleKeepTeamsFromContextMenu();
      break;
  }
});

// Handle screen awake toggle
async function handleKeepAwakeToggle(enabled) {
  if (enabled) {
    await startKeepAwake();
  } else {
    await stopKeepAwake();
  }
}

// Start keeping screen awake
async function startKeepAwake() {
  try {
    // Send message to active tab to request wake lock
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab) {
      chrome.tabs.sendMessage(activeTab.id, {
        action: 'requestWakeLock'
      }).catch(() => {
        console.log('Could not send wake lock request to tab');
      });
    }
    console.log('Screen awake started');
  } catch (error) {
    console.error('Failed to start screen awake:', error);
  }
}

// Stop keeping screen awake
async function stopKeepAwake() {
  try {
    // Send message to all tabs to release wake lock
    const allTabs = await chrome.tabs.query({});
    for (const tab of allTabs) {
      chrome.tabs.sendMessage(tab.id, {
        action: 'releaseWakeLock'
      }).catch(() => {
        // Ignore failed tabs
      });
    }
    console.log('Screen awake stopped');
  } catch (error) {
    console.error('Failed to stop screen awake:', error);
  }
}

// Create context menus based on current page
async function createContextMenus(isTeamsPage = null) {
  // Remove all existing menu items
  await chrome.contextMenus.removeAll();
  
  const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_AWAKE, STORAGE_KEYS.KEEP_TEAMS]);
  const keepAwakeEnabled = result[STORAGE_KEYS.KEEP_AWAKE] || false;
  const keepTeamsEnabled = result[STORAGE_KEYS.KEEP_TEAMS] || false;

  // Always create screen awake menu
  chrome.contextMenus.create({
    id: CONTEXT_MENU_IDS.KEEP_AWAKE,
    title: keepAwakeEnabled ? 'Stop Keep Awake' : 'Keep Awake',
    contexts: ['page']
  });

  // Only create Teams menu if on Teams page
  if (isTeamsPage === null) {
    // Check current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    isTeamsPage = activeTab && activeTab.url && TeamsUrls.some(url => activeTab.url.includes(url));
  }
  
  if (isTeamsPage) {
    chrome.contextMenus.create({
      id: CONTEXT_MENU_IDS.KEEP_TEAMS,
      title: keepTeamsEnabled ? 'Stop Keep Teams Green' : 'Keep Teams Green',
      contexts: ['page']
    });
  }
}

// Update context menus
async function updateContextMenus() {
  // Recreate menus based on current page
  await createContextMenus();
}

// Toggle screen awake from context menu
async function toggleKeepAwakeFromContextMenu() {
  const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_AWAKE]);
  const currentState = result[STORAGE_KEYS.KEEP_AWAKE] || false;
  const newState = !currentState;

  await chrome.storage.local.set({ [STORAGE_KEYS.KEEP_AWAKE]: newState });
  await handleKeepAwakeToggle(newState);
  await updateContextMenus();
}

// Toggle Teams status from context menu
async function toggleKeepTeamsFromContextMenu() {
  const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_TEAMS]);
  const currentState = result[STORAGE_KEYS.KEEP_TEAMS] || false;
  const newState = !currentState;

  await chrome.storage.local.set({ [STORAGE_KEYS.KEEP_TEAMS]: newState });
  
  // Notify all tabs of state change
  const allTabs = await chrome.tabs.query({});

  for (const tab of allTabs) {
    chrome.tabs.sendMessage(tab.id, {
      action: 'toggleKeepTeams',
      enabled: newState
    }).catch(() => {
      // Ignore failed tabs
    });
  }

  await updateContextMenus();
}



// Restore state when extension starts
chrome.runtime.onStartup.addListener(async () => {
  const result = await chrome.storage.local.get([STORAGE_KEYS.KEEP_AWAKE]);
  const keepAwakeEnabled = result[STORAGE_KEYS.KEEP_AWAKE] || false;
  
  if (keepAwakeEnabled) {
    await startKeepAwake();
  }
});

// Update context menus when tab changes
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await updateContextMenus();
});

// Update context menus when tab URL changes
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    await updateContextMenus();
  }
});
