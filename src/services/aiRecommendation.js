/**
 * In-Fridge AI Recipe Recommendation Engine
 * Master Ver.6 Compliant Multi-Level Matching
 * Prioritizes expiring ingredients and calculates missing items without hallucinations.
 */

import { normalizeText, getSynonyms } from './searchNormalizer.js';

export function getExpirationUrgency(expireDateStr) {
  if (!expireDateStr) return { level: 'unknown', text: '期限未設定', color: 'gray' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expDate = new Date(expireDateStr);
  expDate.setHours(0, 0, 0, 0);

  const diffTime = expDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { level: 'expired', text: '期限切れ', days: diffDays, badgeClass: 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-800' };
  } else if (diffDays === 0) {
    return { level: 'today', text: '今日まで！', days: 0, badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800 animate-pulse' };
  } else if (diffDays <= 3) {
    return { level: 'urgent', text: `あと${diffDays}日`, days: diffDays, badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300 border-orange-300 dark:border-orange-800' };
  } else if (diffDays <= 7) {
    return { level: 'warning', text: `あと${diffDays}日`, days: diffDays, badgeClass: 'bg-yellow-50 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800' };
  } else {
    return { level: 'good', text: `${diffDays}日後`, days: diffDays, badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' };
  }
}

export function analyzeFridgeRecommendations(recipes, inventory) {
  if (!recipes || !inventory) return [];

  // Map inventory by normalized names for fast lookup
  const inventoryItems = inventory.filter(i => Number(i.quantity) > 0);

  const recommendations = recipes.map(recipe => {
    let matchedIngredients = [];
    let missingIngredients = [];
    let expiringMatched = [];

    const recipeIngredients = recipe.ingredients || [];

    recipeIngredients.forEach(reqIng => {
      const searchTerms = getSynonyms(reqIng.normalizedName || reqIng.name);
      
      const foundStock = inventoryItems.find(inv => {
        const invTerms = getSynonyms(inv.normalizedName || inv.name);
        return searchTerms.some(st => invTerms.includes(st));
      });

      if (foundStock) {
        matchedIngredients.push({
          recipeIng: reqIng,
          inventoryItem: foundStock,
          hasEnough: Number(foundStock.quantity) >= Number(reqIng.amount || 0)
        });

        const urgency = getExpirationUrgency(foundStock.expireDate);
        if (urgency.level === 'today' || urgency.level === 'urgent' || urgency.level === 'expired') {
          expiringMatched.push({
            name: foundStock.name,
            urgency: urgency
          });
        }
      } else {
        missingIngredients.push(reqIng);
      }
    });

    const totalReq = recipeIngredients.length;
    const matchCount = matchedIngredients.length;
    const matchRate = totalReq > 0 ? Math.round((matchCount / totalReq) * 100) : 0;

    let tier = 3;
    let badgeText = '買い足し多め';
    let badgeColor = 'gray';

    if (missingIngredients.length === 0) {
      tier = 1;
      badgeText = '✨ 家にある材料だけで作れる！';
      badgeColor = 'emerald';
    } else if (missingIngredients.length <= 2) {
      tier = 2;
      badgeText = `🛒 あと${missingIngredients.length}品で完成`;
      badgeColor = 'blue';
    }

    // High priority if it uses expiring ingredients
    let urgencyBonus = expiringMatched.length * 20;
    let score = matchRate + urgencyBonus + (recipe.isFavorite ? 10 : 0);

    let reason = '';
    if (expiringMatched.length > 0) {
      const names = expiringMatched.map(e => e.name).join('、');
      reason = `賞味期限が近い「${names}」を美味しく消費できます！`;
    } else if (tier === 1) {
      reason = '冷蔵庫の材料がすべて揃っています。今すぐ調理可能！';
    } else {
      reason = `主要な材料（${matchedIngredients.map(m => m.recipeIng.name).slice(0, 3).join('・')}）が冷蔵庫にあります。`;
    }

    return {
      recipe,
      tier,
      score,
      matchRate,
      matchedIngredients,
      missingIngredients,
      expiringMatched,
      badgeText,
      badgeColor,
      reason
    };
  });

  // Sort by score descending (Expiring items + 100% matched first)
  return recommendations.sort((a, b) => b.score - a.score);
}
