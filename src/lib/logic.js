export const CONFIG = {
  MAX_POINTS: 1000,
  MIN_POINTS: -1000,
  THRESHOLDS: {
    DIVINE_2: 600,
    DIVINE_1: 200,
    NEUTRAL_LOW: -200,
    MONSTER_1: -200, // Threshold to enter monster 1
    MONSTER_2: -600, // Threshold to enter monster 2
  },
  POINTS_PER_SECOND_BAD: -5, // Fast drop when on bad sites
  POINTS_PER_SECOND_GOOD: 1, // Slow recovery when off bad sites
};

export class EvolutionEngine {
  constructor(initialPoints = 0) {
    this.points = initialPoints;
  }

  update(seconds, isBlacklisted) {
    const pointsChange = isBlacklisted
      ? seconds * CONFIG.POINTS_PER_SECOND_BAD
      : seconds * CONFIG.POINTS_PER_SECOND_GOOD;

    this.points += pointsChange;
    this.clampPoints();
    return this.points;
  }

  clampPoints() {
    if (this.points > CONFIG.MAX_POINTS) this.points = CONFIG.MAX_POINTS;
    if (this.points < CONFIG.MIN_POINTS) this.points = CONFIG.MIN_POINTS;
  }

  getState() {
    if (this.points >= CONFIG.THRESHOLDS.DIVINE_2) return 'divine_2';
    if (this.points >= CONFIG.THRESHOLDS.DIVINE_1) return 'divine_1';

    if (this.points <= CONFIG.THRESHOLDS.MONSTER_2) return 'monster_2';
    if (this.points <= CONFIG.THRESHOLDS.MONSTER_1) return 'monster_1';

    return 'neutral';
  }

  getImagePath() {
    return `assets/default_theme/${this.getState()}.svg`;
  }

  getNextLevelInfo() {
    // Current points
    const p = this.points;
    const t = CONFIG.THRESHOLDS;
    const GOOD = CONFIG.POINTS_PER_SECOND_GOOD; // 1/sec
    const BAD = Math.abs(CONFIG.POINTS_PER_SECOND_BAD); // 5/sec

    let nextLevel = "";
    let targetPoints = 0;
    let rate = 0; // points per second to get there (good or bad)

    // Logic: If points >= 0, we assume user is aiming for Divine (Positive).
    // If points < 0, we assume user is sliding towards Monster (Negative).
    // Or simpler: Always show the *closest next threshold* in the direction of current momentum?
    // Let's assume:
    // If >= 0: Next is Divine 1 (200) or Divine 2 (600).
    // If < 0: Next is Monster 1 (-200) or Monster 2 (-600).

    if (p >= t.DIVINE_2) {
      return { nextLevel: "MAX (Divine 2)", pointsToNext: 0, timeToNext: 0, progress: 100 };
    } else if (p >= t.DIVINE_1) {
      // Current: Divine 1 (200~599). Next: Divine 2 (600)
      nextLevel = "divine_2";
      targetPoints = t.DIVINE_2;
      rate = GOOD;
    } else if (p >= 0) {
      // Current: Neutral (0~199). Next: Divine 1 (200)
      nextLevel = "divine_1";
      targetPoints = t.DIVINE_1;
      rate = GOOD;
    } else if (p > t.MONSTER_1) { // -199 to -1
      // Current: Neutral Negative. Next: Monster 1 (-200)
      nextLevel = "monster_1";
      targetPoints = t.MONSTER_1;
      rate = BAD;
    } else if (p > t.MONSTER_2) { // -599 to -200
      // Current: Monster 1. Next: Monster 2 (-600)
      nextLevel = "monster_2";
      targetPoints = t.MONSTER_2;
      rate = BAD;
    } else {
      return { nextLevel: "MAX (Monster 2)", pointsToNext: 0, timeToNext: 0, progress: 100 };
    }

    const dist = Math.abs(targetPoints - p);
    const timeToNext = Math.ceil(dist / rate); // Seconds

    // Progress calculation
    // We need a base to calculate %.
    // 0 -> 200 (Range 200). 200 -> 600 (Range 400).
    // 0 -> -200 (Range 200). -200 -> -600 (Range 400).
    let range = 0;
    let done = 0;

    if (nextLevel === "divine_1") { range = 200; done = p; }
    else if (nextLevel === "divine_2") { range = 400; done = p - 200; }
    else if (nextLevel === "monster_1") { range = 200; done = Math.abs(p); }
    else if (nextLevel === "monster_2") { range = 400; done = Math.abs(p) - 200; }

    const progress = Math.min(100, Math.max(0, (done / range) * 100));

    return {
      nextLevel,
      pointsToNext: dist,
      timeToNext,
      progress
    };
  }
}
