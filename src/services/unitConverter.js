/**
 * Unit Conversion and Dynamic Serving Scaler
 * Master Ver.6 Formula: newAmount = origAmount * newServings / origServings
 */

export function scaleAmount(amount, origServings, newServings) {
  if (amount === undefined || amount === null || isNaN(amount)) return amount;
  if (!origServings || origServings <= 0) origServings = 2;
  if (!newServings || newServings <= 0) newServings = origServings;

  const scaled = (Number(amount) * Number(newServings)) / Number(origServings);
  
  // Format nicely (e.g., avoid 1.333333333)
  if (Number.isInteger(scaled)) {
    return scaled;
  }
  return parseFloat(scaled.toFixed(2));
}

export function formatAmountDisplay(amount, unit) {
  if (amount === undefined || amount === null || amount === '') {
    return '適量';
  }
  if (amount === 0.5) return `1/2 ${unit || ''}`.trim();
  if (amount === 0.25) return `1/4 ${unit || ''}`.trim();
  if (amount === 0.75) return `3/4 ${unit || ''}`.trim();
  if (amount === 0.33) return `1/3 ${unit || ''}`.trim();
  return `${amount} ${unit || ''}`.trim();
}

/**
 * Calculate comparable unit price (e.g. per 100g, per 1 piece, per 1L)
 */
export function calculateUnitPrice(price, capacity, unit) {
  if (!price || !capacity || capacity <= 0) return null;

  const numPrice = Number(price);
  const numCap = Number(capacity);

  if (unit === 'g' || unit === 'ml') {
    // Standardize to 100g or 100ml
    const per100 = (numPrice / numCap) * 100;
    return {
      pricePerUnit: Math.round(per100 * 10) / 10,
      unitLabel: `100${unit}あたり`
    };
  } else if (unit === 'kg' || unit === 'L' || unit === 'l') {
    // Standardize to 1kg or 1L
    const per1 = numPrice / numCap;
    return {
      pricePerUnit: Math.round(per1),
      unitLabel: `1${unit}あたり`
    };
  } else {
    // Default to per 1 piece/bag
    const per1 = numPrice / numCap;
    return {
      pricePerUnit: Math.round(per1 * 10) / 10,
      unitLabel: `1${unit || '個'}あたり`
    };
  }
}
