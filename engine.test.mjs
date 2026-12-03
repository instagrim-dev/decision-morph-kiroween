import test from "node:test";
import assert from "node:assert/strict";
import {
  initialState,
  chooseFull,
  shortenWindow,
  chooseUpdate,
  restoreOriginal,
} from "./engine.js";

test("initial state", () => {
  const state = initialState();
  assert.deepStrictEqual(state, {
    phase: "ready",
    windowMinutes: 30,
    choice: null,
    backupValid: true,
    history: [],
  });
});

test("whole journey with history records", () => {
  let state = initialState();
  let result;

  result = chooseFull(state);
  assert.deepStrictEqual(result, {
    phase: "full",
    windowMinutes: 30,
    choice: "full",
    backupValid: true,
    history: [{ id: "original", windowMinutes: 30, choice: "full", deferred: [] }],
  });

  result = shortenWindow(result);
  assert.deepStrictEqual(result, {
    phase: "ghost",
    windowMinutes: 10,
    choice: "full",
    backupValid: true,
    history: [{ id: "original", windowMinutes: 30, choice: "full", deferred: [] }],
  });

  result = chooseUpdate(result);
  assert.deepStrictEqual(result, {
    phase: "update",
    windowMinutes: 10,
    choice: "update",
    backupValid: true,
    history: [
      { id: "original", windowMinutes: 30, choice: "full", deferred: [] },
      { id: "alternative", windowMinutes: 10, choice: "update", deferred: ["Full index rebuild"] },
    ],
  });

  result = restoreOriginal(result);
  assert.deepStrictEqual(result, {
    phase: "restored",
    windowMinutes: 30,
    choice: "full",
    backupValid: true,
    history: [
      { id: "original", windowMinutes: 30, choice: "full", deferred: [] },
      { id: "alternative", windowMinutes: 10, choice: "update", deferred: ["Full index rebuild"] },
    ],
  });
});

test("purity - actions do not mutate input", () => {
  let state = initialState();
  for (const action of [chooseFull, shortenWindow, chooseUpdate, restoreOriginal]) {
    const before = structuredClone(state);
    const next = action(state);
    assert.deepStrictEqual(state, before);
    state = next;
  }
});

test("out-of-order transitions return identity", () => {
  const state = initialState();
  const result1 = chooseFull(state);
  const result2 = shortenWindow(result1);

  const invalid = shortenWindow(state);
  assert.strictEqual(invalid, state);

  const invalid2 = chooseFull(result2);
  assert.strictEqual(invalid2, result2);

  const invalid3 = chooseUpdate(result1);
  assert.strictEqual(invalid3, result1);

  const invalid4 = restoreOriginal(result1);
  assert.strictEqual(invalid4, result1);

  const invalid5 = restoreOriginal(result2);
  assert.strictEqual(invalid5, result2);
});

test("idempotent transitions", () => {
  let state = initialState();

  const result1 = chooseFull(state);
  const result2 = chooseFull(result1);
  assert.strictEqual(result2, result1);

  const result3 = shortenWindow(result1);
  const result4 = shortenWindow(result3);
  assert.strictEqual(result4, result3);

  const result5 = chooseUpdate(result3);
  const result6 = chooseUpdate(result5);
  assert.strictEqual(result6, result5);

  const result7 = restoreOriginal(result5);
  const result8 = restoreOriginal(result7);
  assert.strictEqual(result8, result7);
});

test("no duplicate branches created", () => {
  let state = initialState();

  state = chooseFull(state);
  state = shortenWindow(state);
  state = chooseUpdate(state);
  state = restoreOriginal(state);

  assert.strictEqual(state.history.length, 2);
  const original = state.history[0];
  const alternative = state.history[1];

  assert.strictEqual(original.id, "original");
  assert.strictEqual(alternative.id, "alternative");
});
