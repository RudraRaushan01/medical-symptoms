/**
 * analyzer.js — Enhanced AI Analysis Engine
 * Uses weighted symptom scoring with user-defined severity multipliers.
 * Detects emergency conditions and generates smart advice tiers.
 * FOR EDUCATIONAL PURPOSES ONLY. Not a medical device.
 */

// ─── EMERGENCY SYMPTOM DETECTION ─────────────────────────────────────────────
// These specific symptoms trigger a red emergency alert regardless of score.
const EMERGENCY_SYMPTOMS = [
  'chestPain',
  'breathingProblem',
  'muscleWeakness' // sudden severe weakness could indicate stroke
];

// High-severity emergency keyword combinations
const EMERGENCY_COMBINATIONS = [
  ['chestPain', 'sweating'],
  ['chestPain', 'dizziness'],
  ['breathingProblem', 'chestPain'],
  ['breathingProblem', 'dizziness'],
  ['vomiting', 'chestPain'],
  ['nausea', 'chestPain'],
  ['headache', 'dizziness', 'vomiting'] // potential stroke triad
];

/**
 * checkEmergency(symptoms)
 * Returns true if selected symptoms contain emergency indicators.
 * @param {string[]} symptoms - array of selected symptom keys
 * @returns {boolean}
 */
function checkEmergency(symptoms) {
  // Direct emergency symptoms
  const directMatch = EMERGENCY_SYMPTOMS.some(es => symptoms.includes(es));
  if (directMatch) return true;

  // Combination attacks
  const comboMatch = EMERGENCY_COMBINATIONS.some(combo =>
    combo.every(s => symptoms.includes(s))
  );
  return comboMatch;
}

// ─── SEVERITY SCORE MULTIPLIERS ───────────────────────────────────────────────
// User rates each symptom as mild/moderate/severe.
// This multiplier boosts confidence score based on severity.
const SEVERITY_MULTIPLIER = {
  mild:     0.7,
  moderate: 1.0,
  severe:   1.4
};

/**
 * analyzeWithSeverity(selectedSymptoms, severityMap, age, gender)
 * Enhanced scoring engine that incorporates per-symptom severity ratings.
 *
 * Algorithm:
 * 1. For each condition, calculate matched weight
 * 2. Apply symptom severity multiplier per matching symptom
 * 3. Compute raw confidence as % of max possible score
 * 4. Add base confidence
 * 5. Apply age/gender modifiers
 * 6. Cap at 92% (never claim certainty)
 *
 * @param {string[]} selectedSymptoms - array of symptom keys
 * @param {Object}   severityMap      - { symptomKey: 'mild'|'moderate'|'severe' }
 * @param {number}   age              - user's age
 * @param {string}   gender           - 'male'|'female'|'other'
 * @param {string}   duration         - symptom duration key (optional)
 * @returns {Object[]} top 5 matched conditions, sorted by confidence
 */
function analyzeWithSeverity(selectedSymptoms, severityMap = {}, age = 30, gender = 'other', duration = '') {
  const results = [];

  // Duration modifier: longer duration = slightly higher confidence
  const durationModifier = {
    'lessThan24h':   0,
    '1to3days':      2,
    '4to7days':      4,
    '1to2weeks':     5,
    '2to4weeks':     6,
    'moreThan4weeks': 7
  };
  const durationBonus = durationModifier[duration] || 0;

  CONDITIONS.forEach(condition => {
    let matchedSymptoms = 0;
    let matchedWeight   = 0;
    let maxPossibleWeight = 0;

    condition.symptoms.forEach((sym, idx) => {
      const baseWeight = condition.weights[idx];
      maxPossibleWeight += baseWeight;

      if (selectedSymptoms.includes(sym)) {
        matchedSymptoms++;
        // Apply severity multiplier for this symptom
        const severity = severityMap[sym] || 'moderate';
        const multiplier = SEVERITY_MULTIPLIER[severity] || 1.0;
        matchedWeight += baseWeight * multiplier;
      }
    });

    // Must have minimum symptom count
    if (matchedSymptoms < condition.minSymptoms) return;

    // Raw score as % of max possible (with severity applied)
    // We cap matchedWeight at maxPossibleWeight for fair comparison
    const cappedWeight = Math.min(matchedWeight, maxPossibleWeight * 1.4);
    let rawScore = (cappedWeight / maxPossibleWeight) * 100;

    // Base + scaled confidence
    let confidence = Math.round(condition.baseConfidence + rawScore * 0.82 + durationBonus);

    // ── Age/gender modifiers ──
    if (condition.id === 'heartIssue' && age > 45) confidence = Math.min(confidence + 8, 92);
    if (condition.id === 'heartIssue' && age > 60) confidence = Math.min(confidence + 5, 92);
    if (condition.id === 'dengue'     && age < 15) confidence = Math.min(confidence + 5, 92);
    if (condition.id === 'anemia'     && gender === 'female' && age >= 15 && age <= 50) confidence = Math.min(confidence + 6, 92);
    if (condition.id === 'migraine'   && gender === 'female') confidence = Math.min(confidence + 4, 92);
    if (condition.id === 'diabetes'   && age > 40) confidence = Math.min(confidence + 4, 92);
    if (condition.id === 'hypothyroidism' && gender === 'female') confidence = Math.min(confidence + 5, 92);

    // Cap at 92% — never claim certainty
    confidence = Math.min(confidence, 92);

    // Retrieve medicine list (from symptoms.js CONDITIONS array)
    results.push({
      id:               condition.id,
      severity:         condition.severity,
      adviceKey:        condition.adviceKey,
      confidence,
      matchedSymptoms,
      totalSymptoms:    selectedSymptoms.length,
      medicines:        condition.medicines || []
    });
  });

  // Sort by confidence descending, return top 5
  results.sort((a, b) => b.confidence - a.confidence);
  return results.slice(0, 5);
}

/**
 * getSmartAdviceTier(conditions)
 * Determines which advice tier to show based on highest severity.
 * @param {Object[]} conditions - array of matched condition results
 * @returns {'low'|'medium'|'high'}
 */
function getSmartAdviceTier(conditions) {
  if (!conditions || conditions.length === 0) return 'low';
  const severityRank = { low: 0, medium: 1, high: 2 };
  const maxSev = conditions.reduce((max, c) => {
    return severityRank[c.severity] > severityRank[max] ? c.severity : max;
  }, 'low');
  return maxSev;
}

/**
 * getOverallRiskLevel(conditions, isEmergency)
 * Returns a human-readable overall risk message key.
 */
function getOverallRiskLevel(conditions, isEmergency) {
  if (isEmergency) return 'riskHigh';
  const tier = getSmartAdviceTier(conditions);
  if (tier === 'high')   return 'riskHigh';
  if (tier === 'medium') return 'riskMedium';
  return 'riskLow';
}
