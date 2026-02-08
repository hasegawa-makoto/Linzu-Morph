// Initialize Popup
document.addEventListener('DOMContentLoaded', async () => {
  await updateUI();
  setupEventListeners();
});

async function updateUI() {
  const data = await chrome.storage.local.get(['points', 'level']);

  const level = data.level || 'neutral';
  const points = data.points !== undefined ? Math.round(data.points) : 0;

  const imgPath = `../../assets/default_theme/${level}.svg`;

  const imgElement = document.getElementById('character-img');
  if (imgElement) {
    imgElement.src = imgPath;
    imgElement.onerror = () => {
      // Fallback if image not found
      imgElement.src = '../../assets/default_theme/neutral.svg';
    };
  }

  const levelText = level.replace('_', ' ');
  document.getElementById('level-display').textContent = `Level: ${levelText}`;
  document.getElementById('points-display').textContent = points;
}

function setupEventListeners() {
  // 1. Blacklist Toggle
  const blacklistBtn = document.getElementById('toggle-blacklist-btn');
  const blacklistPanel = document.getElementById('blacklist-panel');
  const blacklistInput = document.getElementById('blacklist-input');
  const saveBlacklistBtn = document.getElementById('save-blacklist');

  blacklistBtn.addEventListener('click', async () => {
    blacklistPanel.classList.toggle('hidden');
    if (!blacklistPanel.classList.contains('hidden')) {
      const data = await chrome.storage.local.get('blacklist');
      const list = data.blacklist || [];
      blacklistInput.value = list.join('\n');
    }
  });

  saveBlacklistBtn.addEventListener('click', async () => {
    const text = blacklistInput.value;
    const newList = text.split('\n').map(s => s.trim()).filter(s => s.length > 0);
    await chrome.storage.local.set({ blacklist: newList });
    blacklistPanel.classList.add('hidden');
    alert('Blacklist updated!');
  });

  // 2. Backup (Export)
  const exportBtn = document.getElementById('export-btn');
  exportBtn.addEventListener('click', async () => {
    const data = await chrome.storage.local.get(null); // Get all data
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

  // 3. Restore (Import)
  const importBtn = document.getElementById('import-btn');
  const fileInput = document.getElementById('import-file');

  importBtn.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target.result);
        if (json && typeof json === 'object') {
          // Clear current storage first? Or merge?
          // Usually restore means replace.
          await chrome.storage.local.clear();
          await chrome.storage.local.set(json);
          alert('Data restored successfully!');
          updateUI();
        } else {
          throw new Error('Invalid JSON format');
        }
      } catch (err) {
        alert('Failed to import data: ' + err.message);
      }
    };
    reader.readAsText(file);
  });
}
