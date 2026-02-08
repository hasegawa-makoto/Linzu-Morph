/* Floating UI Logic */

class FocusManager {
  constructor() {
    this.widget = null;
    this.timerDisplay = null;
    this.statusText = null;
    this.startTime = 0;
    this.isFocusMode = false;
    this.timerInterval = null;
    this.isMinimized = false;

    // Check if widget should be shown
    this.init();
  }

  async init() {
    // Only run if not already present
    if (document.getElementById('linzu-focus-widget')) return;

    await this.createWidget();
    this.startTimer();

    // Listen for storage changes to update mode
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'local') {
        if (changes.isFocusMode) {
          this.setFocusMode(changes.isFocusMode.newValue);
        }
      }
    });
  }

  async createWidget() {
    const data = await chrome.storage.local.get(['isFocusMode']);
    this.isFocusMode = data.isFocusMode || false;
    this.startTime = Date.now(); // Per-page session timer

    // Container
    this.widget = document.createElement('div');
    this.widget.id = 'linzu-focus-widget';
    if (this.isFocusMode) {
      this.widget.classList.add('glowing');
    }

    // Header (Drag & Minimize)
    const header = document.createElement('div');
    header.className = 'linzu-widget-header';

    const minBtn = document.createElement('button');
    minBtn.className = 'linzu-btn-icon';
    minBtn.innerHTML = '&minus;';
    minBtn.title = 'Minimize';
    // Use arrow function to preserve 'this'
    minBtn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleMinimize(); });

    const closeBtn = document.createElement('button');
    closeBtn.className = 'linzu-btn-icon';
    closeBtn.innerHTML = '&times;';
    closeBtn.title = 'Close Widget';
    closeBtn.addEventListener('click', (e) => { e.stopPropagation(); this.close(); });

    header.appendChild(minBtn);
    header.appendChild(closeBtn);

    // Body
    const body = document.createElement('div');
    body.className = 'linzu-widget-body';

    this.timerDisplay = document.createElement('div');
    this.timerDisplay.className = 'linzu-timer-display';
    this.timerDisplay.innerText = "00:00";

    this.statusText = document.createElement('div');
    this.statusText.className = 'linzu-status-text';
    this.statusText.innerText = this.isFocusMode ? "FOCUS ON" : "NORMAL";

    body.appendChild(this.timerDisplay);
    body.appendChild(this.statusText);

    // Minimized Icon
    const minIcon = document.createElement('div');
    minIcon.className = 'linzu-minimized-icon';
    minIcon.innerText = '🧘';

    this.widget.appendChild(header);
    this.widget.appendChild(body);
    this.widget.appendChild(minIcon);

    // Restore on click if minimized
    this.widget.addEventListener('click', (e) => {
      // If clicking min icon (or widget body when minimized)
      // Check if we are minimized
      if (this.isMinimized) {
        // Ensure we aren't clicking the buttons inside (though header is hidden)
        this.toggleMinimize();
      }
    });

    document.body.appendChild(this.widget);

    // Drag Logic
    this.initDrag(header);
  }

  startTimer() {
    this.updateTimer();
    this.timerInterval = setInterval(() => this.updateTimer(), 1000);
  }

  updateTimer() {
    if (!this.timerDisplay) return;
    const now = Date.now();
    const diff = Math.floor((now - this.startTime) / 1000);

    const m = Math.floor(diff / 60).toString().padStart(2, '0');
    const s = (diff % 60).toString().padStart(2, '0');
    this.timerDisplay.innerText = `${m}:${s}`;
  }

  setFocusMode(enabled) {
    this.isFocusMode = enabled;
    if (this.widget && this.statusText) {
      if (enabled) {
        this.widget.classList.add('glowing');
        this.statusText.innerText = "FOCUS ON";
      } else {
        this.widget.classList.remove('glowing');
        this.statusText.innerText = "NORMAL";
      }
    }
  }

  toggleMinimize() {
    this.isMinimized = !this.isMinimized;
    if (this.widget) {
      if (this.isMinimized) {
        this.widget.classList.add('minimized');
      } else {
        this.widget.classList.remove('minimized');
      }
    }
  }

  close() {
    if (this.widget) {
      this.widget.remove();
      this.widget = null;
    }
    if (this.timerInterval) clearInterval(this.timerInterval);
  }

  initDrag(handle) {
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    const onMouseDown = (e) => {
      e.preventDefault(); // Prevent text selection
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;

      const rect = this.widget.getBoundingClientRect();

      // Fix position to top/left for dragging
      this.widget.style.bottom = 'auto';
      this.widget.style.right = 'auto';
      this.widget.style.left = rect.left + 'px';
      this.widget.style.top = rect.top + 'px';

      initialLeft = rect.left;
      initialTop = rect.top;

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    };

    const onMouseMove = (evt) => {
      if (!isDragging) return;
      const dx = evt.clientX - startX;
      const dy = evt.clientY - startY;
      this.widget.style.left = (initialLeft + dx) + 'px';
      this.widget.style.top = (initialTop + dy) + 'px';
    };

    const onMouseUp = () => {
      isDragging = false;
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mousemove', onMouseMove);
    };

    handle.addEventListener('mousedown', onMouseDown);
  }
}

// Start
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new FocusManager());
} else {
  new FocusManager();
}
