export function initialState() {
  return { phase: "ready", windowMinutes: 30, choice: null, backupValid: true, history: [] };
}

export function chooseFull(state) {
  if (state.phase !== "ready") return state;
  return {
    ...state,
    phase: "full",
    choice: "full",
    windowMinutes: 30,
    history: [{ id: "original", windowMinutes: 30, choice: "full", deferred: [] }],
  };
}

export function shortenWindow(state) {
  if (state.phase !== "full") return state;
  return {
    ...state,
    phase: "ghost",
    windowMinutes: 10,
  };
}

export function chooseUpdate(state) {
  if (state.phase !== "ghost") return state;
  const history = [...state.history, { id: "alternative", windowMinutes: 10, choice: "update", deferred: ["Full index rebuild"] }];
  return {
    ...state,
    phase: "update",
    choice: "update",
    windowMinutes: 10,
    history,
  };
}

export function restoreOriginal(state) {
  if (state.phase !== "update") return state;
  const original = state.history.find(branch => branch.id === "original");
  return {
    ...state,
    phase: "restored",
    choice: original.choice,
    windowMinutes: original.windowMinutes,
  };
}
