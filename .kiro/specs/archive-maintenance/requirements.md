# Decision Morph · First playable journey

A maintenance lead has booked a 30-minute window for a fictional archive. The full index rebuild takes 24 minutes. A smaller update takes eight minutes and defers the rest. This fixture uses synthetic times.

| Judge action | Visible result |
| --- | --- |
| Choose the full rebuild in the 30-minute window. | The plan fits with six minutes to spare. The decision records the window it relied on. |
| Shorten the window to ten minutes. | The previous decision becomes a ghost. Its reason reads “24 minutes needed, 10 available.” An unrelated completed backup check stays valid. |
| Choose the smaller update. | The update fits with two minutes to spare. The view shows which work was deferred and keeps the original decision available for comparison. |
| Restore the original branch. | The 30-minute assumption and full rebuild return together. The ten-minute alternative remains available in history. |

A judge should be able to tell why the old decision expired using the text alone. Use the ghost treatment to draw attention to the affected choice.
