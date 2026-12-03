# Building Decision Morph with Kiro

Kiro Crew 0.16.0 generated the first version of the browser decision engine and its Node test suite from the synthetic [build prompt](specs/archive-maintenance/build-prompt.txt). The [walkthrough specification](specs/archive-maintenance/requirements.md) defines the expected behavior.

The successful run used Crew’s ACP client with OpenCode 1.19.6 and Ollama on this machine. The session used an empty tools list because all the information the model needed fit in the prompt. No Kiro service or model is needed to run the finished app.

The first generated draft passed one of six tests. Integration removed a Node-only import, made repeated and out-of-order choices leave the state alone, and fixed restoration so it reads the saved decision and preserves each branch exactly once. The suite also contained a mislabeled out-of-order test that called a valid transition. The corrected source passed all six tests. A separate transition check exercised every action against every reachable phase. The interface and the recorded walkthrough were integrated and tested separately.
