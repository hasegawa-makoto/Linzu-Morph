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
  // If user is in Chaos route, show overlays
  if (level.includes('chaos')) {
    document.documentElement.style.filter = 'grayscale(80%)';
    addOverlay("Warning: Chaos Level Rising...");
    if (level.includes('chaos_4') || level.includes('chaos_5')) {
       document.documentElement.style.filter = 'invert(100%) contrast(150%) blur(1px)';
       addOverlay("CRITICAL CHAOS STATE. ABORT.");
    }
  } else if (level.startsWith('monster')) {
    // Legacy support
    document.documentElement.style.filter = 'grayscale(80%)';
    addOverlay("Warning: Addiction Level RISING. Turn back.");
  }
}

function addOverlay(text) {
  const existing = document.getElementById("linzu-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = "linzu-overlay";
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

// -----------------------------------------------------
// Evolution Animation Logic
// -----------------------------------------------------

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "show_evolution") {
    showEvolution(message.level);
  }
});

function showEvolution(level) {
  // Remove existing if any
  const existing = document.getElementById("linzu-evolution-container");
  if (existing) existing.remove();

  // Create container
  const container = document.createElement("div");
  container.id = "linzu-evolution-container";

  // Create image
  const img = document.createElement("img");
  img.src = chrome.runtime.getURL(`assets/default_theme/${level}.svg`);
  img.classList.add("linzu-character");

  // Determine animation type based on level string
  // 'nature_X', 'cyber_X', 'chaos_X'

  if (level.includes("chaos") || level.startsWith("monster")) {
    img.classList.add("anim-crawl-creepy");
  } else if (level.includes("cyber")) {
    img.classList.add("anim-glitch-teleport");
  } else if (level.includes("nature") || level.startsWith("divine")) {
    img.classList.add("anim-float-sin");
  } else {
    // Default / Baby
    img.classList.add("anim-crawl");
  }

  container.appendChild(img);
  document.body.appendChild(container);

  // Auto-remove after animation
  setTimeout(() => {
    if (container && container.parentNode) {
      container.remove();
    }
  }, 8000); // 8s to cover longest animation
}

// Run on load
init();

// Listen for storage changes
chrome.storage.onChanged.addListener(async (changes, namespace) => {
  if (namespace === 'local' && (changes.level || changes.blacklist)) {
    // Dynamically update interference without reload
    const data = await chrome.storage.local.get(['level', 'blacklist']);
    const blacklist = data.blacklist || DEFAULT_BLACKLIST;

    // Clear existing interference first
    document.documentElement.style.filter = '';
    const existingOverlay = document.getElementById("linzu-overlay");
    if (existingOverlay) existingOverlay.remove();

    if (isBlacklisted(window.location.href, blacklist)) {
      const level = data.level || 'neutral';
      applyInterference(level);
    }
  }
});
