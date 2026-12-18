import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHomeJsonLd,
  buildReaderJsonLd,
  DEVELOPER_PROFILE,
  getSiteUrl,
  RSVP_FAQ_ITEMS,
  SEO_KEYWORDS,
} from './seo';

test('getSiteUrl resolves valid origin cleanly without trailing slash', () => {
  const original = process.env.APP_URL;
  process.env.APP_URL = 'https://flash-alaminnna.vercel.app///';
  assert.equal(getSiteUrl(), 'https://flash-alaminnna.vercel.app');

  process.env.APP_URL = 'invalid url without protocol';
  assert.equal(getSiteUrl(), 'https://flash-alaminnna.vercel.app');

  process.env.APP_URL = 'MY_APP_URL';
  assert.equal(getSiteUrl(), 'https://flash-alaminnna.vercel.app');

  if (original === undefined) delete process.env.APP_URL;
  else process.env.APP_URL = original;
});

test('SEO keywords include RSVP Speed Reader and core domain terms', () => {
  assert.ok(SEO_KEYWORDS.includes('RSVP Speed Reader'));
  assert.ok(SEO_KEYWORDS.includes('Optimal Recognition Point'));
  assert.ok(SEO_KEYWORDS.includes('Bangla speed reader'));
  assert.ok(SEO_KEYWORDS.includes('Al A Min'));
});

test('Developer profile contains verified alaminnna.ami.bd details', () => {
  assert.equal(DEVELOPER_PROFILE.name, 'Al A Min');
  assert.equal(DEVELOPER_PROFILE.brand, 'Alaminnna');
  assert.equal(DEVELOPER_PROFILE.website, 'https://www.alaminnna.ami.bd/');
  assert.ok(DEVELOPER_PROFILE.links.some((l) => l.href === 'https://github.com/alaminnna'));
  assert.ok(DEVELOPER_PROFILE.links.some((l) => l.href.includes('linkedin.com/in/alaminnna')));
});

test('Home and Reader JSON-LD graphs include valid Schema.org types', () => {
  const homeGraph = buildHomeJsonLd('https://flash.example')['@graph'];
  const homeTypes = homeGraph.map((n) => n['@type']);
  assert.ok(homeTypes.includes('WebSite'));
  assert.ok(homeTypes.includes('WebApplication'));
  assert.ok(homeTypes.includes('Person'));
  assert.ok(homeTypes.includes('FAQPage'));

  const readerGraph = buildReaderJsonLd('https://flash.example')['@graph'];
  const readerTypes = readerGraph.map((n) => n['@type']);
  assert.ok(readerTypes.includes('WebApplication'));
  assert.ok(readerTypes.includes('BreadcrumbList'));
  assert.ok(RSVP_FAQ_ITEMS.length >= 6);
});
