import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import VideoShowcase from '../app/components/videoshowcase';
import AnimationVideo from '../app/components/animationvideo';
import Marketing from '../app/components/marketing';
import { videos } from '../lib/videos';

// Search Console reports "Video isn't on a watch page" when a marketing page
// contains a <video>. Previews must stay video-free until the visitor plays.
for (const [name, Preview] of Object.entries({ VideoShowcase, AnimationVideo, Marketing })) {
  test(`${name} renders a poster and a watch-page link, not a video`, () => {
    const html = renderToStaticMarkup(createElement(Preview));
    assert.doesNotMatch(html, /<video|<source|\.mp4/);
    assert.match(html, /aria-label="Play video: /);
    const href = html.match(/href="\/videos\/([^"]+)"/)?.[1];
    assert.ok(videos.some((v) => v.slug === href), `no watch page for ${href}`);
  });
}

test('the product canvas does not put its source clip in the page', () => {
  const source = readFileSync('app/components/seriously.tsx', 'utf8');
  assert.doesNotMatch(source, /^\s*<video/m);
});

test('every watch page has its video and thumbnail files', () => {
  for (const v of videos) {
    assert.ok(existsSync(`public${v.videoSrc}`), v.videoSrc);
    assert.ok(existsSync(`public${v.thumbnail}`), v.thumbnail);
  }
});
