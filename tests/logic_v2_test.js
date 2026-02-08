import { EvolutionEngine, CONFIG } from '../src/lib/logic.js';
import { strict as assert } from 'assert';

console.log("Running Updated Evolution Engine tests...");

// Test 1: Route Selection
let engine = new EvolutionEngine(0, 0, 0); // initial points, focusTime, normalTime
engine.update(100, false, false); // 100 sec normal
assert.equal(engine.points, 100);
assert.equal(engine.normalTime, 100);
assert.equal(engine.focusTime, 0);
assert.equal(engine.getRoute(), 'nature', "Should be Nature route (100% normal)");

// Test 2: Shift to Cyber
engine.update(200, false, true); // 200 sec focus
// total normal: 100, total focus: 200. Ratio = 200/300 = 0.66 > 0.5
assert.equal(engine.getRoute(), 'cyber', "Should be Cyber route (66% focus)");

// Test 3: Chaos
engine.update(500, true, false); // 500 sec blacklisted -> -2500 pts. Total pts ~ -2200
assert(engine.points < 0, "Points should be negative");
assert.equal(engine.getRoute(), 'chaos', "Should be Chaos route (negative points)");

// Test 4: Levels
engine.points = 150; // < 200
assert.equal(engine.getLevelNumber(), 1);

engine.points = 250; // > 200
assert.equal(engine.getLevelNumber(), 2);

engine.points = 850; // > 800
assert.equal(engine.getLevelNumber(), 5);

engine.points = -250; // Chaos Lv2
assert.equal(engine.getLevelNumber(), 2);

console.log("All updated tests passed!");
