# Decision Morph

A maintenance lead has 30 minutes to rebuild the search index at the Midnight Archive. When the window drops to ten minutes, the app shows exactly which decision expired and keeps the completed backup check valid.

[Play Decision Morph](https://instagrim-dev.github.io/decision-morph-kiroween/) · [Watch the 46-second captioned demo on YouTube](https://www.youtube.com/watch?v=yA38FfPjHrI) · [Download the MP4](https://instagrim-dev.github.io/decision-morph-kiroween/demo/walkthrough.mp4) · [English captions](demo/walkthrough.en.vtt) · [Transcript](demo/transcript.txt)

## Run locally

Download or clone this repository. From its folder, start a local server with Python 3.

```sh
python3 -m http.server 4179 --bind 127.0.0.1
```

Visit `http://127.0.0.1:4179/`. The scenario uses fictional archive data. All decisions live in the current page. **Start over** or reload to replay.

## Walkthrough

1. Choose the full rebuild. It needs 24 minutes and leaves six minutes free.
2. Shorten the window to ten minutes. The rebuild becomes a ghost and its record explains the shortfall. The completed backup check remains valid.
3. Choose the smaller update. It uses eight minutes and leaves two free. The full index rebuild is deferred.
4. Restore the original branch. The 30-minute window and full rebuild return together. Expand **Alternative branch** to inspect what the ten-minute decision deferred.

## Test the decision engine

With a current Node.js installation, run `npm test`. The browser app needs no npm dependencies.

Kiro Crew generated the first engine and test suite from the archive specification. See the [Kiro build notes](.kiro/build.md) for the prompt and integration fixes.

## License

The application source is available under the [MIT License](LICENSE). The bundled typefaces retain their [Barlow license](assets/barlow-OFL.txt) and [Instrument Serif license](assets/instrumentserif-OFL.txt).
