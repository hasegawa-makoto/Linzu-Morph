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
}
