// Content Script for Linzu-Morph

const DEFAULT_BLACKLIST = [
  'youtube.com', 'twitter.com', 'facebook.com', 'instagram.com', 'tiktok.com', 'reddit.com'
];

async function init() {
  const data = await chrome.storage.local.get(['level', 'blacklist']);
  const blacklist = data.blacklist || DEFAULT_BLACKLIST;

  if (isBlacklisted(window.location.href, blacklist)) {
    const level = data.level || 'neutral';
    applyInterference(level);
  }
}

function isBlacklisted(url, blacklist) {
  if (!blacklist || !Array.isArray(blacklist)) return false;
  try {
    const hostname = new URL(url).hostname;
    return blacklist.some(domain => hostname.includes(domain));
  } catch (e) {
    return false; // Invalid URL
  }
}

function applyInterference(level) {
  if (level === 'monster_1') {
    // Mild interference: Grayscale
    document.documentElement.style.filter = 'grayscale(80%)';
    addOverlay("Warning: Addiction Level RISING. Turn back.");
  } else if (level === 'monster_2') {
    // Severe interference: Invert + Blur
    document.documentElement.style.filter = 'invert(100%) contrast(120%) blur(1px)';
    addOverlay("MONSTER MODE ACTIVE. GET OFF THIS SITE.");
  }
}

function addOverlay(text) {
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100%';
  overlay.style.padding = '10px';
  overlay.style.backgroundColor = 'rgba(255, 0, 0, 0.9)';
  overlay.style.color = 'white';
  overlay.style.zIndex = '2147483647'; // Max z-index
  overlay.style.textAlign = 'center';
  overlay.style.fontSize = '18px';
  overlay.style.fontWeight = 'bold';
  overlay.innerText = text;
  document.body.prepend(overlay);
}

// Run on load
init();

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && (changes.level || changes.blacklist)) {
    // Reload to apply new state
    location.reload();
  }
});
