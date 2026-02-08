import { EvolutionEngine, CONFIG } from '../lib/logic.js';

const DEFAULT_BLACKLIST = [
  'youtube.com', 'twitter.com', 'facebook.com', 'instagram.com', 'tiktok.com', 'reddit.com'
];

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get(['points', 'blacklist', 'focusTime', 'normalTime', 'isFocusMode']);
  if (data.points === undefined) await chrome.storage.local.set({ points: 0 });
  if (data.focusTime === undefined) await chrome.storage.local.set({ focusTime: 0 });
  if (data.normalTime === undefined) await chrome.storage.local.set({ normalTime: 0 });
  if (data.isFocusMode === undefined) await chrome.storage.local.set({ isFocusMode: false });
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

  // Check for browser restart using session storage
  const session = await chrome.storage.session.get('isActive');
  if (!session.isActive) {
    console.log("New session detected. Resetting timer.");
    await chrome.storage.session.set({ isActive: true });
    await chrome.storage.local.set({ lastCheckTime: now });
    return;
  }

  const data = await chrome.storage.local.get(['points', 'focusTime', 'normalTime', 'isFocusMode', 'lastCheckTime', 'currentUrl', 'level']);

  if (!data.lastCheckTime) {
    await chrome.storage.local.set({ lastCheckTime: now });
    return;
  }

  const durationSeconds = (now - data.lastCheckTime) / 1000;
  if (durationSeconds <= 0) return; // Time shouldn't go backwards

  const isBad = await isUrlBlacklisted(data.currentUrl);
  const isFocusMode = data.isFocusMode || false;

  // Create engine instance with current points and stats
  const engine = new EvolutionEngine(data.points || 0, data.focusTime || 0, data.normalTime || 0);

  // Update logic (points + affinity)
  // Note: update method modifies the instance state
  engine.update(durationSeconds, isBad, isFocusMode);
  const newState = engine.getState(); // Now returns 'nature_1', 'cyber_3', 'chaos_5', etc.

  // Detect level change
  const oldLevel = data.level || 'neutral'; // fallback for migration

  // Save new state and update timestamp
  await chrome.storage.local.set({
    points: engine.points,
    focusTime: engine.focusTime,
    normalTime: engine.normalTime,
    level: newState,
    lastCheckTime: now
  });

  if (newState !== oldLevel) {
    console.log(`Level changed: ${oldLevel} -> ${newState}`);
    // Notify active tab for animation
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length > 0) {
      try {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "show_evolution",
          level: newState,
          previousLevel: oldLevel
        });
      } catch (e) {
        console.log("Could not send evolution message:", e);
      }
    }
  }

  // Log strictly for debug
  // console.log(`[Update] Time: ${durationSeconds.toFixed(1)}s, URL: ${data.currentUrl}, Bad: ${isBad}, Focus: ${isFocusMode}, Level: ${newState}`);
}

// Event Listeners

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await processUpdate();
  const tab = await chrome.tabs.get(activeInfo.tabId);
  await chrome.storage.local.set({ currentUrl: tab.url || '' });
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url && tab.active) {
    await processUpdate();
    await chrome.storage.local.set({ currentUrl: changeInfo.url });
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'tracking_heartbeat') {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length > 0) {
      await processUpdate();
      await chrome.storage.local.set({ currentUrl: tabs[0].url });
    }
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    await processUpdate();
  } else {
    await processUpdate();
  }
});

// Listener for Focus Mode Toggle from Popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "toggle_focus_mode") {
    (async () => {
      await processUpdate(); // Save pending time first
      await chrome.storage.local.set({ isFocusMode: message.value });
      console.log("Focus Mode Toggled:", message.value);
      sendResponse({ success: true });
    })();
    return true; // Keep channel open for async response
  }
});
