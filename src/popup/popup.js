import { LOCALES } from '../lib/locales.js';
import { EvolutionEngine } from '../lib/logic.js';

let currentLang = 'jp'; // Default

// Initialize Popup
document.addEventListener('DOMContentLoaded', async () => {
  // Load language preference
  const data = await chrome.storage.local.get(['lang', 'isFocusMode']);
  if (data.lang) {
    currentLang = data.lang;
  }
  const langSelect = document.getElementById('lang-select');
  if (langSelect) langSelect.value = currentLang;

  const focusToggle = document.getElementById('focus-mode-toggle');
  if (focusToggle) focusToggle.checked = data.isFocusMode || false;

  setupEventListeners();
  await updateUI();
});

async function updateUI() {
  const data = await chrome.storage.local.get(['points', 'level', 'focusTime', 'normalTime']);

  const level = data.level || 'neutral';
  const points = data.points !== undefined ? Math.round(data.points) : 0;
  const focusTime = data.focusTime || 0;
  const normalTime = data.normalTime || 0;

  // Re-instantiate engine to use helper methods
  const engine = new EvolutionEngine(points, focusTime, normalTime);
  const nextInfo = engine.getNextLevelInfo();

  // 1. Character Image
  const imgPath = `../../assets/default_theme/${level}.svg`;
  const imgElement = document.getElementById('character-img');
  if (imgElement) {
    imgElement.src = imgPath;
    imgElement.onerror = () => {
      // Try to fallback gracefully
      if (level.includes('nature') || level.includes('divine')) {
         imgElement.src = '../../assets/default_theme/nature_1.svg';
      } else if (level.includes('cyber')) {
         imgElement.src = '../../assets/default_theme/cyber_1.svg';
      } else if (level.includes('chaos') || level.includes('monster')) {
         imgElement.src = '../../assets/default_theme/chaos_1.svg';
      } else {
         imgElement.src = '../../assets/default_theme/neutral.svg';
      }
    };
  }

  // 2. Text Content (Dynamic)
  // Level Name
  const levelName = LOCALES[currentLang].levels[level] || level;
  const levelDisplay = document.getElementById('level-display');
  if (levelDisplay) levelDisplay.textContent = levelName;

  // Points
  const pointsDisplay = document.getElementById('points-display');
  if (pointsDisplay) pointsDisplay.textContent = points;

  // Ability Description
  const abilityDesc = LOCALES[currentLang].abilities[level] || "---";
  const abilityElem = document.getElementById('ability-desc');
  if (abilityElem) abilityElem.textContent = abilityDesc;

  // 3. Progress Bar & Next Level
  const progressElem = document.getElementById('evolution-progress');
  if (progressElem) progressElem.value = nextInfo.progress;

  // Next Level Name
  let nextLevelName = nextInfo.nextLevel;
  if (LOCALES[currentLang].levels[nextInfo.nextLevel]) {
      nextLevelName = LOCALES[currentLang].levels[nextInfo.nextLevel];
  } else if (nextInfo.nextLevel && nextInfo.nextLevel.startsWith("MAX")) {
      nextLevelName = "MAX";
  }
  const nextLevelElem = document.getElementById('next-level-name');
  if (nextLevelElem) nextLevelElem.textContent = nextLevelName;

  // Time Remaining
  const timeElem = document.getElementById('time-remaining');
  if (timeElem) {
    if (nextInfo.timeToNext > 0) {
        // Convert seconds to minutes for display
        const minutes = Math.ceil(nextInfo.timeToNext / 60);
        const timeUnit = currentLang === 'jp' ? '分' : ' min';
        timeElem.textContent = `~${minutes}${timeUnit}`;
    } else {
        timeElem.textContent = "---";
    }
  }

  // Update Static Texts
  updateText();
}

function updateText() {
  const strings = LOCALES[currentLang];

  // Update all elements with data-key attribute
  document.querySelectorAll('[data-key]').forEach(el => {
    const key = el.getAttribute('data-key');
    // Handle nested keys like 'buttons.save'
    const value = key.split('.').reduce((obj, k) => obj && obj[k], strings);
    if (value) {
      el.textContent = value;
    }
  });

  // Update Help Modal Content
  const helpTitle = document.getElementById('help-title');
  if (helpTitle) helpTitle.textContent = strings.helpTitle;

  const helpBody = document.getElementById('help-body');
  if (helpBody) helpBody.innerHTML = strings.helpContent;
}

function setupEventListeners() {
  // 1. Language Selector
  const langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', async (e) => {
      currentLang = e.target.value;
      await chrome.storage.local.set({ lang: currentLang });
      await updateUI(); // Refresh all UI
    });
  }

  // 2. Focus Mode Toggle
  const focusToggle = document.getElementById('focus-mode-toggle');
  if (focusToggle) {
    focusToggle.addEventListener('change', async (e) => {
       const isEnabled = e.target.checked;
       // Send message to background to toggle logic immediately
       try {
         await chrome.runtime.sendMessage({ action: "toggle_focus_mode", value: isEnabled });
       } catch (err) {
         console.log("Error sending toggle message (background might be asleep):", err);
         // Fallback to storage update, though background handles logic better
         await chrome.storage.local.set({ isFocusMode: isEnabled });
       }
    });
  }

  // 3. Help Modal
  const helpBtn = document.getElementById('help-btn');
  const helpModal = document.getElementById('help-modal');
  const closeModal = document.querySelector('.close');

  if (helpBtn && helpModal) {
    helpBtn.addEventListener('click', () => {
      helpModal.classList.remove('hidden');
      helpModal.style.display = 'flex';
    });

    // Close on X
    if (closeModal) {
      closeModal.addEventListener('click', () => {
        helpModal.classList.add('hidden');
        helpModal.style.display = 'none';
      });
    }

    // Close on click outside
    window.addEventListener('click', (event) => {
      if (event.target === helpModal) {
        helpModal.classList.add('hidden');
        helpModal.style.display = 'none';
      }
    });
  }

  // 4. Blacklist Toggle
  const blacklistBtn = document.getElementById('toggle-blacklist-btn');
  const blacklistPanel = document.getElementById('blacklist-panel');
  const blacklistInput = document.getElementById('blacklist-input');
  const saveBlacklistBtn = document.getElementById('save-blacklist');

  if (blacklistBtn) {
    blacklistBtn.addEventListener('click', async () => {
      blacklistPanel.classList.toggle('hidden');
      if (!blacklistPanel.classList.contains('hidden')) {
        const data = await chrome.storage.local.get('blacklist');
        const list = data.blacklist || [];
        blacklistInput.value = list.join('\n');
      }
    });
  }

  if (saveBlacklistBtn) {
    saveBlacklistBtn.addEventListener('click', async () => {
      const text = blacklistInput.value;
      const newList = text.split('\n').map(s => s.trim()).filter(s => s.length > 0);
      await chrome.storage.local.set({ blacklist: newList });
      blacklistPanel.classList.add('hidden');
      alert(currentLang === 'jp' ? '保存しました' : 'Saved!');
    });
  }

  // 5. Backup & Restore
  const exportBtn = document.getElementById('export-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', async () => {
      const data = await chrome.storage.local.get(null);
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `linzu-morph-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  const importBtn = document.getElementById('import-btn');
  const fileInput = document.getElementById('import-file');

  if (importBtn) {
    importBtn.addEventListener('click', () => {
      fileInput.click();
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const json = JSON.parse(event.target.result);
          if (json && typeof json === 'object') {
            await chrome.storage.local.clear();
            await chrome.storage.local.set(json);
            alert(currentLang === 'jp' ? '復元しました' : 'Restored successfully!');
            await updateUI();
          } else {
            throw new Error('Invalid JSON');
          }
        } catch (err) {
          alert('Error: ' + err.message);
        }
      };
      reader.readAsText(file);
    });
  }
}
