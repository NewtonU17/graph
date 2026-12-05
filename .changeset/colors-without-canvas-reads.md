---
"@quartz-community/graph": patch
---

The graph keeps its colours in browsers that block sites from reading canvas data, such as hardened Firefox. Colours were converted by painting a pixel and reading it back, which those browsers answer with random values, so nodes, links and labels changed colour on every load (#41). The browser now converts them through `color-mix()` and `getComputedStyle`, without a canvas.
