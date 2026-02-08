import { EvolutionEngine, CONFIG } from '../src/lib/logic.js';
import { strict as assert } from 'assert';

console.log("Running Evolution Engine tests...");

// Test 1: Initial State
const engine = new EvolutionEngine();
assert.equal(engine.points, 0, "Initial points should be 0");
assert.equal(engine.getState(), "neutral", "Initial state should be neutral");

// Test 2: Gaining Points (Abstinence)
engine.update(10, false); // 10 seconds of good behavior
assert.equal(engine.points, 10, "Should have 10 points");

engine.update(100, false); // +100 = 110 total
assert.equal(engine.points, 110, "Should have 110 points");
assert.equal(engine.getState(), "neutral", "Still neutral (below 200)");

engine.update(100, false); // +100 = 210 total
assert.equal(engine.points, 210, "Should have 210 points");
assert.equal(engine.getState(), "divine_1", "Should be divine_1 (above 200)");

// Test 3: Losing Points (Indulgence)
engine.points = 0; // Reset
engine.update(10, true); // 10 seconds on bad site * -5 = -50
assert.equal(engine.points, -50, "Should be -50");
assert.equal(engine.getState(), "neutral", "Still neutral (above -200)");

engine.update(40, true); // 40 * -5 = -200. Total = -250
assert.equal(engine.points, -250, "Should be -250");
assert.equal(engine.getState(), "monster_1", "Should be monster_1 (below -200)");

// Test 4: Deep Monster
engine.update(100, true); // 100 * -5 = -500. Total = -750
assert.equal(engine.points, -750, "Should be -750");
assert.equal(engine.getState(), "monster_2", "Should be monster_2 (below -600)");

// Test 5: Clamping
engine.update(1000, true); // Should hit min
assert.equal(engine.points, -1000, "Should be capped at -1000");

engine.points = 1000;
engine.update(1000, false);
assert.equal(engine.points, 1000, "Should be capped at 1000");

console.log("All tests passed!");