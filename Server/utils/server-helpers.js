const { GoogleGenerativeAI } = require('@google/generative-ai');

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'for',
  'from',
  'help',
  'herb',
  'herbs',
  'i',
  'is',
  'me',
  'my',
  'natural',
  'need',
  'of',
  'or',
  'plant',
  'plants',
  'something',
  'tea',
  'the',
  'to',
  'with',
]);

function buildAskVedaPrompt({ question, contextData }) {
  return [
    'You are "AskVeda", an Ayurvedic guide for HerbVeda.',
    'Use the provided herb database context when relevant, stay practical, and avoid exaggerated medical claims.',
    `Context from DB:\n${contextData}`,
    `User Question: ${question}`,
    'Answer in a warm, concise tone and always include this exact disclaimer at the end: "Consult a doctor before starting treatment."',
  ].join('\n\n');
}

function normalizeImageUrl(url) {
  if (!url || typeof url !== 'string') {
    return null;
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return null;
  }

  if (/^data:image\/[a-zA-Z+.-]+;base64,\.\.\.$/.test(trimmed)) {
    return null;
  }

  if (trimmed === 'data:image/jpeg;base64,...') {
    return null;
  }

  if (/^data:image\/[a-zA-Z+.-]+;base64,\s*\.\.\.\s*$/.test(trimmed)) {
    return null;
  }

  if (/herbveda-api\.com\/images\//i.test(trimmed)) {
    return null;
  }

  if (/picsum\.photos/i.test(trimmed)) {
    return null;
  }

  return trimmed;
}

async function expandQueryWithGemini({ query, apiKey, model = 'gemini-2.0-flash' }) {
  if (!apiKey) {
    return [];
  }

  const client = new GoogleGenerativeAI(apiKey);
  const geminiModel = client.getGenerativeModel({ model });

  const prompt = [
    'Rewrite the user query into up to 6 short herbal search terms.',
    'Return JSON only in the shape {"terms":["..."]}.',
    'Prefer ailments, symptoms, herb names, categories, and simple wellness phrases.',
    `Query: ${query}`,
  ].join('\n');

  const result = await geminiModel.generateContent(prompt);
  const text = result.response.text().trim();
  const jsonStart = text.indexOf('{');
  const jsonEnd = text.lastIndexOf('}');

  if (jsonStart === -1 || jsonEnd === -1) {
    return [];
  }

  const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1));
  return Array.isArray(parsed.terms)
    ? parsed.terms.filter((term) => typeof term === 'string' && term.trim())
    : [];
}

async function extractSemanticTerms({ query, expandWithGemini }) {
  const baseTerms = [query];

  let aiTerms = [];
  try {
    aiTerms = await expandWithGemini();
  } catch {
    aiTerms = [];
  }

  const splitTerms = query
    .toLowerCase()
    .replace(/[^a-z0-9'\s.-]/g, ' ')
    .split(/\s+/)
    .filter((term) => term && !STOP_WORDS.has(term));

  return [...new Set([...baseTerms, ...aiTerms, ...splitTerms])];
}

module.exports = {
  buildAskVedaPrompt,
  normalizeImageUrl,
  extractSemanticTerms,
  expandQueryWithGemini,
};
