const assert = require('node:assert/strict');

const {
  buildAskVedaPrompt,
  normalizeImageUrl,
  extractSemanticTerms,
} = require('../utils/server-helpers');

async function run() {
  {
    const prompt = buildAskVedaPrompt({
      question: 'What herbs help with sleep?',
      contextData: '- Chamomile: soothing evening tea',
    });

    assert.match(prompt, /What herbs help with sleep\?/);
    assert.match(prompt, /Chamomile: soothing evening tea/);
    assert.match(prompt, /Consult a doctor before starting treatment\./);
  }

  {
    assert.equal(normalizeImageUrl('data:image/jpeg;base64,...'), null);
    assert.equal(normalizeImageUrl('https://example.com/plant.jpg'), 'https://example.com/plant.jpg');
    assert.equal(normalizeImageUrl(''), null);
  }

  {
    const terms = await extractSemanticTerms({
      query: 'something for stress and sleep tea',
      expandWithGemini: async () => ['stress relief', 'sleep', 'calming tea'],
    });

    assert.deepEqual(terms.slice(0, 4), [
      'something for stress and sleep tea',
      'stress relief',
      'sleep',
      'calming tea',
    ]);
  }

  {
    const fallbackTerms = await extractSemanticTerms({
      query: 'help me with cough and congestion',
      expandWithGemini: async () => [],
    });

    assert.ok(fallbackTerms.includes('cough'));
    assert.ok(fallbackTerms.includes('congestion'));
  }

  console.log('server helper tests passed');
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
