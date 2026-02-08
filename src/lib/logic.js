export const CONFIG = {
  MAX_POINTS: 1000,
  MIN_POINTS: -1000,
  THRESHOLDS: {
    // Shared thresholds for 5 levels (approx 200 pts each step)
    // Points range: -1000 to +1000
    // Positive (Nature/Cyber): 0-199 (L1), 200-399 (L2), 400-599 (L3), 600-799 (L4), 800+ (L5)
    // Negative (Chaos): -1 to -199 (L1), -200 to -399 (L2), -400 to -599 (L3), -600 to -799 (L4), -800+ (L5)
    L2: 200,
    L3: 400,
    L4: 600,
    L5: 800,

    CHAOS_L2: -200,
    CHAOS_L3: -400,
    CHAOS_L4: -600,
    CHAOS_L5: -800
  },
  POINTS_PER_SECOND_BAD: -5,
  POINTS_PER_SECOND_GOOD: 1,
};

export class EvolutionEngine {
  constructor(initialPoints = 0, focusTime = 0, normalTime = 0) {
    this.points = initialPoints;
    this.focusTime = focusTime; // Time spent in "Cyber/Focus" mode
    this.normalTime = normalTime; // Time spent in "Nature" mode
  }

  update(seconds, isBlacklisted, isFocusMode) {
    const pointsChange = isBlacklisted
      ? seconds * CONFIG.POINTS_PER_SECOND_BAD
      : seconds * CONFIG.POINTS_PER_SECOND_GOOD;

    this.points += pointsChange;
    this.clampPoints();

    // Track affinity
    if (!isBlacklisted) {
      if (isFocusMode) {
        this.focusTime += seconds;
      } else {
        this.normalTime += seconds;
      }
    }

    return this.points;
  }

  clampPoints() {
    if (this.points > CONFIG.MAX_POINTS) this.points = CONFIG.MAX_POINTS;
    if (this.points < CONFIG.MIN_POINTS) this.points = CONFIG.MIN_POINTS;
  }

  getRoute() {
    if (this.points < 0) return 'chaos';

    // Check ratio
    const totalPositive = this.focusTime + this.normalTime;
    // Default to Nature if no active time yet (Egg phase)
    if (totalPositive === 0) return 'nature';

    const focusRatio = this.focusTime / totalPositive;
    return focusRatio > 0.5 ? 'cyber' : 'nature';
  }

  getLevelNumber() {
    const p = Math.abs(this.points);
    if (p >= CONFIG.THRESHOLDS.L5) return 5; // 800+
    if (p >= CONFIG.THRESHOLDS.L4) return 4; // 600+
    if (p >= CONFIG.THRESHOLDS.L3) return 3; // 400+
    if (p >= CONFIG.THRESHOLDS.L2) return 2; // 200+
    return 1; // 0-199
  }

  getState() {
    const route = this.getRoute();
    const level = this.getLevelNumber();
    return `${route}_${level}`;
  }

  getAnimationType() {
    const route = this.getRoute();
    if (route === 'chaos') return 'crawl-creepy'; // or glitch
    if (route === 'cyber') return 'glitch-teleport'; // teleport
    if (route === 'nature') return 'float-sin'; // float
    return 'crawl'; // fallback
  }

  // Helper for UI
  getNextLevelInfo() {
    const p = this.points;
    const absP = Math.abs(p);
    const route = this.getRoute();

    // Determine current level boundaries
    let currentLevel = this.getLevelNumber();
    let nextThreshold = 0;
    let currentBase = 0;

    // Thresholds: 0, 200, 400, 600, 800
    if (currentLevel === 1) { currentBase = 0; nextThreshold = 200; }
    else if (currentLevel === 2) { currentBase = 200; nextThreshold = 400; }
    else if (currentLevel === 3) { currentBase = 400; nextThreshold = 600; }
    else if (currentLevel === 4) { currentBase = 600; nextThreshold = 800; }
    else { currentBase = 800; nextThreshold = 800; } // Max

    const dist = Math.max(0, nextThreshold - absP);
    const rate = Math.abs(CONFIG.POINTS_PER_SECOND_GOOD); // Use 1 for simplicity
    const timeToNext = Math.ceil(dist / rate);

    let progress = 0;
    if (nextThreshold > currentBase) {
      progress = ((absP - currentBase) / (nextThreshold - currentBase)) * 100;
    } else {
      progress = 100;
    }

    let nextLevelName = "MAX";
    if (currentLevel < 5) {
      nextLevelName = `${route}_${currentLevel + 1}`;
    }

    return {
      nextLevel: nextLevelName,
      pointsToNext: dist,
      timeToNext: timeToNext,
      progress: Math.min(100, Math.max(0, progress))
    };
  }
}
