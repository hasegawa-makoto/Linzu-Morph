import { EvolutionEngine, CONFIG } from '../lib/logic.js';

const DEFAULT_BLACKLIST = [
  'youtube.com', 'twitter.com', 'facebook.com', 'instagram.com', 'tiktok.com', 'reddit.com'
];

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get(['points', 'blacklist']);
  if (data.points === undefined) await chrome.storage.local.set({ points: 0 });
  if (!data.blacklist) await chrome.storage.local.set({ blacklist: DEFAULT_BLACKLIST });

  // Set initial tracking state
  const now = Date.now();
  await chrome.storage.local.set({
    lastCheckTime: now,
    currentUrl: 'about:blank'
  });

  chrome.alarms.create('tracking_heartbeat', { periodInMinutes: 1 });
});

// Helper: Check Blacklist
async function isUrlBlacklisted(url) {
  if (!url) return false;
  const data = await chrome.storage.local.get('blacklist');
  const list = data.blacklist || DEFAULT_BLACKLIST;
  try {
    const hostname = new URL(url).hostname;
    return list.some(domain => hostname.includes(domain));
  } catch (e) {
    return false;
  }
}

// Core Logic: Update State based on time elapsed since last check
async function processUpdate() {
  const now = Date.now();

  // Check for browser restart using session storage (clears on close)
  const session = await chrome.storage.session.get('isActive');
  if (!session.isActive) {
    console.log("New session detected. Resetting timer.");
    await chrome.storage.session.set({ isActive: true });
    await chrome.storage.local.set({ lastCheckTime: now });
    return;
  }

  const data = await chrome.storage.local.get(['points', 'lastCheckTime', 'currentUrl']);

  if (!data.lastCheckTime) {
    // Should not happen if initialized, but safe fallback
    await chrome.storage.local.set({ lastCheckTime: now });
    return;
  }

  const durationSeconds = (now - data.lastCheckTime) / 1000;
  if (durationSeconds <= 0) return; // Time shouldn't go backwards

  const isBad = await isUrlBlacklisted(data.currentUrl);

  // Create engine instance with current points
  const engine = new EvolutionEngine(data.points || 0);
  const newPoints = engine.update(durationSeconds, isBad);
  const newState = engine.getState();

  // Detect level change
  const oldLevel = data.level || 'neutral';

  // Save new state and update timestamp
  await chrome.storage.local.set({
    points: newPoints,
    level: newState,
    lastCheckTime: now
  });

  if (newState !== oldLevel) {
    console.log(`Level changed: ${oldLevel} -> ${newState}`);
    // Notify active tab for animation
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length > 0) {
      try {
        await chrome.tabs.sendMessage(tabs[0].id, {
          action: "show_evolution",
          level: newState,
          previousLevel: oldLevel
        });
      } catch (e) {
        console.log("Could not send evolution message (tab likely inactive or restricted):", e);
      }
    }
  }

  console.log(`[Update] Time: ${durationSeconds.toFixed(1)}s, URL: ${data.currentUrl}, Bad: ${isBad}, Points: ${newPoints.toFixed(1)}, Level: ${newState}`);
}

// Event Listeners

// 1. Tab Activated (Switching Tabs)
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await processUpdate(); // Account for time on previous tab

  const tab = await chrome.tabs.get(activeInfo.tabId);
  await chrome.storage.local.set({ currentUrl: tab.url || '' });
});

// 2. Tab Updated (Navigation within tab)
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url && tab.active) {
    await processUpdate(); // Account for time on previous URL
    await chrome.storage.local.set({ currentUrl: changeInfo.url });
  }
});

// 3. Alarm (Periodic Check)
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'tracking_heartbeat') {
    // Check if the current tab is still active and update its URL just in case
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length > 0) {
      // Logic check: if URL changed without firing onUpdated (rare), update it.
      // But mainly just process the time passed.
      await processUpdate();
      // Ensure currentUrl is accurate
      await chrome.storage.local.set({ currentUrl: tabs[0].url });
    }
  }
});

// 4. Handle Window Focus Change (Stop counting if browser loses focus?)
// Optional: If user switches to another app, should we count time?
// For now, let's assume "Active Tab" means the browser is open.
// If we want to pause when Chrome is minimized/unfocused:
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    // Browser lost focus
    await processUpdate();
    // Maybe set a flag "isTracking = false"?
    // For simplicity, let's keep tracking if the browser is open.
  } else {
    // Browser gained focus
    await processUpdate();
  }
});
