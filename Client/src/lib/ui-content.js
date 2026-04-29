const herbBackground = new URL('../assets/herb_background.png', import.meta.url).href;

export const FEATURED_GARDEN_IMAGES = {
  hero: 'https://images.unsplash.com/photo-1773901769533-654531b8f131?auto=format&fit=crop&fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&q=60&w=3000',
  tulsi: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Ocimum_tenuiflorum_-.jpg',
  rosemary: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Rosmarinus_officinalis_0943.jpg',
  lavender: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Lavandula_angustifolia_%285%29.jpg',
};

export const CATEGORY_META = {
  Culinary: {
    title: 'Culinary',
    eyebrow: 'Kitchen garden',
    description: 'Fresh, flavorful leaves for teas, soups, garnish, and everyday herbal cooking.',
    image: FEATURED_GARDEN_IMAGES.rosemary,
    glow: 'from-lime-200/80 via-emerald-100/80 to-amber-100/70',
  },
  Medicinal: {
    title: 'Medicinal',
    eyebrow: 'Wellness wisdom',
    description: 'Traditional support herbs with notes for calm, care, and classic household rituals.',
    image: FEATURED_GARDEN_IMAGES.tulsi,
    glow: 'from-emerald-200/80 via-green-100/80 to-yellow-100/70',
  },
  Aromatic: {
    title: 'Aromatic',
    eyebrow: 'Mood and fragrance',
    description: 'Soft florals and scented leaves for steam, sachets, and bright botanical atmosphere.',
    image: FEATURED_GARDEN_IMAGES.lavender,
    glow: 'from-cyan-100/80 via-sky-50/90 to-rose-100/70',
  },
};

const PLANT_IMAGE_FALLBACKS = {
  parsley: 'https://commons.wikimedia.org/wiki/Special:FilePath/Parsley.jpg',
  mace: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mace_%28%E0%A6%9C%E0%A6%AF%E0%A6%BC%E0%A6%BF%E0%A6%A4%E0%A7%8D%E0%A6%B0%E0%A6%BF%29.JPG',
  'milk thistle': 'https://commons.wikimedia.org/wiki/Special:FilePath/Milk_thistle.jpg',
  "st. john's wort": 'https://commons.wikimedia.org/wiki/Special:FilePath/St._John%27s_Wort_%28Hypericum_perforatum%29_%286068138228%29.jpg',
  "st john's wort": 'https://commons.wikimedia.org/wiki/Special:FilePath/St._John%27s_Wort_%28Hypericum_perforatum%29_%286068138228%29.jpg',
  mullein: 'https://commons.wikimedia.org/wiki/Special:FilePath/Common_Mullein_%28Verbascum_thapsus%29.jpg',
  giloy: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tinospora_cordifolia_%28giloy%29_%281%29_01.jpg',
};

function normalizeName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\u2019/g, "'")
    .trim();
}

function sanitizeImageUrl(url) {
  const value = String(url || '').trim();
  if (!value) {
    return null;
  }

  if (value === 'data:image/jpeg;base64,...') {
    return null;
  }

  if (/^data:image\/[a-zA-Z+.-]+;base64,\s*\.\.\.\s*$/.test(value)) {
    return null;
  }

  if (/herbveda-api\.com\/images\//i.test(value)) {
    return null;
  }

  if (/picsum\.photos/i.test(value)) {
    return null;
  }

  return value;
}

export function getCategoryMeta(categoryName) {
  return (
    CATEGORY_META[categoryName] || {
      title: 'Herbal',
      eyebrow: 'Garden selection',
      description: 'A hand-picked spread of botanical favorites from the HerbVeda garden.',
      image: FEATURED_GARDEN_IMAGES.hero,
      glow: 'from-emerald-100/80 via-lime-50/80 to-amber-100/60',
    }
  );
}

export function getPlantFallbackImage(categoryOrPlant, plantName) {
  if (typeof categoryOrPlant === 'object' && categoryOrPlant) {
    const nameKey = normalizeName(categoryOrPlant.name);
    if (PLANT_IMAGE_FALLBACKS[nameKey]) {
      return PLANT_IMAGE_FALLBACKS[nameKey];
    }

    return getCategoryMeta(categoryOrPlant.category).image || herbBackground;
  }

  const nameKey = normalizeName(plantName);
  if (PLANT_IMAGE_FALLBACKS[nameKey]) {
    return PLANT_IMAGE_FALLBACKS[nameKey];
  }

  return getCategoryMeta(categoryOrPlant).image || herbBackground;
}

export function getPlantImage(plant) {
  return sanitizeImageUrl(plant?.image || plant?.imageUrl) || getPlantFallbackImage(plant);
}

export function getPlantScientificName(plant) {
  return plant?.scientificName || plant?.SceintificName || 'Traditional botanical record';
}

export function getPlantSummary(plant) {
  return (
    plant?.description ||
    plant?.benefits ||
    plant?.medicinalUse ||
    'Discover the herbal story, culinary uses, and plant wisdom gathered in HerbVeda.'
  );
}
