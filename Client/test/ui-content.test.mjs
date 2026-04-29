import assert from 'node:assert/strict';
import {
  CATEGORY_META,
  FEATURED_GARDEN_IMAGES,
  getCategoryMeta,
  getPlantFallbackImage,
} from '../src/lib/ui-content.js';

assert.deepEqual(Object.keys(CATEGORY_META), ['Culinary', 'Medicinal', 'Aromatic']);

assert.equal(getCategoryMeta('Medicinal').title, 'Medicinal');
assert.equal(getCategoryMeta('Unknown').title, 'Herbal');

assert.ok(FEATURED_GARDEN_IMAGES.hero.includes('unsplash.com'));
assert.ok(getPlantFallbackImage('Culinary').includes('wikimedia.org'));
assert.ok(getPlantFallbackImage('Unknown').includes('unsplash.com'));

console.log('ui-content tests passed');
