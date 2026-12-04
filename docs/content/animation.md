---
title: TypeFlow animation
description: Configure result title motion, timings, cursors and reveal styles with the TypeFlow adapter.
weight: 55
categories: [Guides]
tags: [TypeFlow, animation, accessibility, motion]
---

## Set up the adapter

Install `@staticcanvas/typeflow` alongside Foxinsearch 0.4 or later. The adapter takes the TypeFlow engine and its options as separate arguments. TypeScript infers the options supported by the engine you pass.

```js
import lunr from 'lunr';
import TypeFlow from '@staticcanvas/typeflow';
import { FoxinSearch, createFoxinAnimationTypeflow } from '@staticcanvas/foxinsearch';

const search = new FoxinSearch({
  lunr,
  searchDataUrl: '/search.json',
  animation: createFoxinAnimationTypeflow(TypeFlow, {
    typeStyle: 'word-fade',
    wordFadeDuration: 160,
    wordStagger: 28,
    ariaLive: 'off',
  }),
  animationLimit: 3,
});
await search.init();
```

The docs palette uses this word fade on the first three matching titles. {{< try-search "heading:lunr" "Try the word fade" >}}

For script tags, pass `window.TypeFlow` to `window.foxinsearch.createFoxinAnimationTypeflow()` with the browser bundle. With an adapter configured, Foxinsearch animates up to five matching titles by default. Set `animationLimit: 0` to disable the effect.

## Choose a reveal style

| `typeStyle` | Settings to start with |
| --- | --- |
| `char`, `word` | Set `speed` in milliseconds per character or word. Use `speedVariance`, `naturalCadence`, `granularity` and `direction` to vary the timing and sequence. |
| `fade-trail` | Set `trailFade` to a character count and tune the faintest character with `trailMinOpacity`. |
| `scramble` | Choose a `scrambleCharset` preset or supply `scrambleGlyphs`. Configure `scrambleRounds`, `scrambleColor` or `scrambleGradient`. |
| `word-fade` | Use `wordFadeDuration` for the time each word fades and `wordStagger` for the interval between words. Use `wordLayout` to control how unrevealed words reserve space. |
| `float-in-top`, `float-in-bottom`, `float-in-left`, `float-in-right` | Use the word-fade controls plus `wordMotionDistance` and `wordMotionEasing`. |
| `zoom-in-space` | Tune the depth, scale and perspective with `wordMotionDepth`, `wordMotionScale` and `wordMotionPerspective`. This is the adapter’s default style. |

Word fade and spatial styles also accept `wordOrder` and `wordSeed` for repeatable random ordering. TypeFlow supports a start `delay`, a custom `cursor`, `cursorBlink`, `ariaLive`, lifecycle callbacks, and optional `audio`. [TypeFlow configuration](https://www.npmjs.com/package/@staticcanvas/typeflow)

## More examples

Use one of these option objects as the second argument to `createFoxinAnimationTypeflow()`.

### Trailing cursor

```js
const options = {
  typeStyle: 'fade-trail',
  speed: 12,
  speedVariance: 3,
  naturalCadence: true,
  trailFade: 4,
  trailMinOpacity: 0.24,
  cursor: '▌',
  cursorBlink: false,
};
```

### Hex scramble

```js
const options = {
  typeStyle: 'scramble',
  scrambleCharset: 'hex',
  scrambleRounds: 2,
  scrambleColor: '#b45309',
  speed: 8,
};
```

### Float in from below

```js
const options = {
  typeStyle: 'float-in-bottom',
  wordMotionDistance: 8,
  wordMotionEasing: 'ease-out',
  wordFadeDuration: 180,
  wordStagger: 32,
  wordOrder: 'random',
  wordSeed: 'docs',
};
```

## Animation lifecycle

The adapter animates a title as plain replacement text and restores the original highlighted title when it settles. Foxinsearch cancels active animations when it replaces or hides results, honours reduced motion, and shows pinned titles immediately.

A different engine can implement `animateTitle(titleElement)` and return a cleanup function to stop its animation and restore the title.
