/**
 * symptoms.js — AI Symptom Checker Knowledge Base (v2 - Enhanced)
 * - Symptoms now include category metadata
 * - Condition database remains source of truth for analysis
 * FOR EDUCATIONAL PURPOSES ONLY. Not a medical device.
 */

// ─── SYMPTOM LIST WITH CATEGORIES ───────────────────────────────────────────
// Category values: 'general' | 'respiratory' | 'digestive' | 'neurological' | 'cardiac' | 'skin'
const SYMPTOMS_CATEGORIZED = [
  // GENERAL
  { key: 'fever',           category: 'general' },
  { key: 'fatigue',         category: 'general' },
  { key: 'bodyAche',        category: 'general' },
  { key: 'chills',          category: 'general' },
  { key: 'sweating',        category: 'general' },
  { key: 'weightLoss',      category: 'general' },
  { key: 'weightGain',      category: 'general' },
  { key: 'nightSweats',     category: 'general' },
  { key: 'paleness',        category: 'general' },
  { key: 'noseBleed',       category: 'general' },
  { key: 'appetiteLoss',    category: 'general' },
  { key: 'ankleSwell',      category: 'general' },
  { key: 'legCramps',       category: 'general' },
  { key: 'coldHands',       category: 'general' },
  { key: 'coldFeet',        category: 'general' },

  // RESPIRATORY
  { key: 'cough',              category: 'respiratory' },
  { key: 'breathingProblem',   category: 'respiratory' },
  { key: 'soreThroat',         category: 'respiratory' },
  { key: 'runnyNose',          category: 'respiratory' },
  { key: 'voiceHoarseness',    category: 'respiratory' },
  { key: 'lossOfTaste',        category: 'respiratory' },

  // DIGESTIVE
  { key: 'vomiting',       category: 'digestive' },
  { key: 'nausea',         category: 'digestive' },
  { key: 'abdominalPain',  category: 'digestive' },
  { key: 'diarrhea',       category: 'digestive' },
  { key: 'constipation',   category: 'digestive' },
  { key: 'bloating',       category: 'digestive' },
  { key: 'stomachCramps',  category: 'digestive' },
  { key: 'gumBleeding',    category: 'digestive' },
  { key: 'mouthUlcers',    category: 'digestive' },

  // NEUROLOGICAL
  { key: 'headache',       category: 'neurological' },
  { key: 'dizziness',      category: 'neurological' },
  { key: 'memoryIssues',   category: 'neurological' },
  { key: 'moodChanges',    category: 'neurological' },
  { key: 'insomnia',       category: 'neurological' },
  { key: 'eyeBlurring',    category: 'neurological' },
  { key: 'doubleVision',   category: 'neurological' },
  { key: 'earsRinging',    category: 'neurological' },
  { key: 'muscleWeakness', category: 'neurological' },
  { key: 'eyePain',        category: 'neurological' },

  // CARDIAC
  { key: 'chestPain',      category: 'cardiac' },
  { key: 'jointPain',      category: 'cardiac' },
  { key: 'backPain',       category: 'cardiac' },
  { key: 'swollenGlands',  category: 'cardiac' },
  { key: 'earPain',        category: 'cardiac' },

  // SKIN
  { key: 'rash',           category: 'skin' },
  { key: 'skinItching',    category: 'skin' },
  { key: 'skinBurning',    category: 'skin' },
  { key: 'skinPeeling',    category: 'skin' },
  { key: 'acne',           category: 'skin' },
  { key: 'drySkin',        category: 'skin' },
  { key: 'dryHair',        category: 'skin' },
  { key: 'hairLoss',       category: 'skin' },
  { key: 'thinningHair',   category: 'skin' },
  { key: 'britfileNails',  category: 'skin' },
  { key: 'slowHealing',    category: 'skin' },
  { key: 'lackluster',     category: 'skin' },
  { key: 'toothPain',      category: 'skin' },
  { key: 'urinaryPain',    category: 'skin' },
  { key: 'urgentUrination',category: 'skin' },
];

// Flat list for backward compatibility with legacy code expecting SYMPTOM_KEYS
const SYMPTOM_KEYS = SYMPTOMS_CATEGORIZED.map(s => s.key);

// ─── CONDITION DATABASE ──────────────────────────────────────────────────────
// Each condition has:
//   symptoms        → array of symptom keys that contribute to this condition
//   weights         → corresponding weight for each symptom (higher = stronger indicator)
//   minSymptoms     → minimum symptoms needed to flag this condition
//   severity        → "low" | "medium" | "high"
//   adviceKey       → key in translations for advice
//   medicines       → array of medicine recommendation keys
//   baseConfidence  → base confidence even before weight calculation (%)

const CONDITIONS = [
  {
    id: 'flu',
    severity: 'medium',
    adviceKey: 'flu',
    minSymptoms: 2,
    baseConfidence: 10,
    symptoms:  ['fever','cough','bodyAche','fatigue','headache','chills','soreThroat','sweating'],
    weights:   [   3,     2,       3,         2,        2,        2,       1,           2     ],
    medicines: ['paracetamol','ibuprofen','antihistamine','coughSyrup']
  },
  {
    id: 'commonCold',
    severity: 'low',
    adviceKey: 'commonCold',
    minSymptoms: 2,
    baseConfidence: 15,
    symptoms:  ['runnyNose','soreThroat','cough','headache','fatigue','fever'],
    weights:   [   3,          3,           2,      1,         1,       1  ],
    medicines: ['paracetamol','antihistamine','coughSyrup','vitaminC']
  },
  {
    id: 'covid19',
    severity: 'high',
    adviceKey: 'covid19',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['fever','cough','fatigue','lossOfTaste','bodyAche','breathingProblem','headache','soreThroat','chills'],
    weights:   [   3,     3,       2,        5,            2,          5,               1,         1,           2  ],
    medicines: ['paracetamol','ibuprofen','antihistamine','coughSyrup','multivitamin']
  },
  {
    id: 'migraine',
    severity: 'medium',
    adviceKey: 'migraine',
    minSymptoms: 1,
    baseConfidence: 5,
    symptoms:  ['headache','nausea','vomiting','dizziness','fatigue'],
    weights:   [    5,       2,       2,          2,          1     ]
  },
  {
    id: 'gastroenteritis',
    severity: 'medium',
    adviceKey: 'gastroenteritis',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['vomiting','nausea','abdominalPain','fever','fatigue','dizziness'],
    weights:   [   4,        4,        4,             2,      1,        1        ],
    medicines: ['metoclopramide','loperamide','paracetamol','orsolution']
  },
  {
    id: 'heartIssue',
    severity: 'high',
    adviceKey: 'heartIssue',
    minSymptoms: 1,
    baseConfidence: 5,
    symptoms:  ['chestPain','breathingProblem','dizziness','sweating','fatigue'],
    weights:   [    8,          5,               3,          3,         1     ],
    medicines: ['aspirin','nitroglycerin','betablocker','statin']
  },
  {
    id: 'pneumonia',
    severity: 'high',
    adviceKey: 'pneumonia',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['fever','cough','breathingProblem','fatigue','chestPain','chills','sweating'],
    weights:   [   3,     4,       5,               2,        3,          2,       2       ],
    medicines: ['amoxicillin','azithromycin','antipyretic','coughSyrup']
  },
  {
    id: 'dengue',
    severity: 'high',
    adviceKey: 'dengue',
    minSymptoms: 3,
    baseConfidence: 5,
    symptoms:  ['fever','bodyAche','jointPain','headache','rash','fatigue','vomiting','chills'],
    weights:   [   4,      4,        4,          3,         4,     2,        2,         2   ],
    medicines: ['paracetamol','plateletSupport','fluidReplacement','vitaminC']
  },
  {
    id: 'typhoid',
    severity: 'high',
    adviceKey: 'typhoid',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['fever','headache','abdominalPain','fatigue','vomiting','bodyAche','sweating'],
    weights:   [   4,     2,          4,             2,        2,         2,         2      ],
    medicines: ['ciprofloxacin','ceftriaxone','paracetamol','fluidReplacement']
  },
  {
    id: 'sinusitis',
    severity: 'low',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 10,
    symptoms:  ['headache','runnyNose','soreThroat','fatigue','fever'],
    weights:   [    4,       3,          2,           1,        1   ],
    medicines: ['decongestant','antihistamine','steamInhalation','paracetamol']
  },
  {
    id: 'allergyRespiratory',
    severity: 'low',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 10,
    symptoms:  ['runnyNose','cough','soreThroat','breathingProblem','rash'],
    weights:   [    4,        3,      2,            3,               2   ],
    medicines: ['antihistamine','cetirizine','inhaler','decongestant']
  },
  {
    id: 'streptococcal',
    severity: 'medium',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['soreThroat','fever','swollenGlands','headache','vomiting'],
    weights:   [    5,         3,      4,              2,         2       ],
    medicines: ['penicillin','amoxicillin','paracetamol','lozenges']
  },
  {
    id: 'anemia',
    severity: 'medium',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['fatigue','dizziness','headache','breathingProblem','backPain'],
    weights:   [   4,       4,          2,          2,               1       ],
    medicines: ['ironSupplement','vitaminB12','folateSupplement','bloodTonic']
  },
  {
    id: 'anxiety',
    severity: 'low',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['headache','fatigue','dizziness','breathingProblem','sweating','chestPain'],
    weights:   [    2,       2,        3,           2,               3,          2       ],
    medicines: ['ssri','benzodiazepine','buspirone','magnesium']
  },
  {
    id: 'diabetes',
    severity: 'medium',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['fatigue','appetiteLoss','weightLoss','dizziness','eyeBlurring'],
    weights:   [   3,       3,            3,            2,          2          ],
    medicines: ['metformin','insulin','glipizide','acarbose']
  },
  {
    id: 'hypothyroidism',
    severity: 'medium',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['fatigue','weightGain','headache','bodyAche','hairLoss'],
    weights:   [   4,       3,          2,          2,         3      ],
    medicines: ['levothyroxine','thyroidHormone','multimineral','iodine']
  },
  {
    id: 'hyperthyroidism',
    severity: 'medium',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['fatigue','weightLoss','sweating','moodChanges','headache'],
    weights:   [   3,       3,           3,         2,            2      ],
    medicines: ['propylthiouracil','methimazole','betablocker','lugolSolution']
  },
  {
    id: 'foodPoisoning',
    severity: 'medium',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 8,
    symptoms:  ['nausea','vomiting','abdominalPain','diarrhea','fever'],
    weights:   [   4,      4,         4,             3,         2    ],
    medicines: ['orsolution','metoclopramide','paracetamol','probiotics']
  },
  {
    id: 'skinInfection',
    severity: 'low',
    adviceKey: 'default',
    minSymptoms: 1,
    baseConfidence: 8,
    symptoms:  ['rash','skinItching','skinBurning','fever','bodyAche'],
    weights:   [  4,     3,           3,            2,      1        ],
    medicines: ['antibioticCream','antifungalCream','zinc','antihistamine']
  },
  {
    id: 'urinaryInfection',
    severity: 'medium',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 6,
    symptoms:  ['urinaryPain','fever','fatigue','urgentUrination','abdominalPain'],
    weights:   [   4,          2,      2,         3,               2            ],
    medicines: ['nitrofurantoin','ciprofloxacin','paracetamol','cranberryJuice']
  },
  {
    id: 'insomnia',
    severity: 'low',
    adviceKey: 'default',
    minSymptoms: 1,
    baseConfidence: 5,
    symptoms:  ['insomnia','fatigue','headache','moodChanges'],
    weights:   [    5,       3,        2,         2          ],
    medicines: ['melatonin','amitriptyline','valerian','magnesium']
  },
  {
    id: 'mentalStress',
    severity: 'low',
    adviceKey: 'default',
    minSymptoms: 2,
    baseConfidence: 5,
    symptoms:  ['moodChanges','headache','fatigue','insomnia','appetiteLoss'],
    weights:   [    4,          2,         3,        2,         2           ],
    medicines: ['ssri','therapy','relaxatitech','vitaminD']
  }
];

// ─── LEGACY ANALYSIS ENGINE (kept for backward compatibility) ─────────────────
/**
 * analyzeSymptoms() — original engine, still exported for fallback.
 * Use analyzeWithSeverity() from analyzer.js for the enhanced version.
 */
function analyzeSymptoms(selectedSymptoms, age, gender) {
  const results = [];
  CONDITIONS.forEach(condition => {
    let matchedSymptoms = 0;
    let matchedWeight   = 0;
    let maxPossibleWeight = 0;

    condition.symptoms.forEach((sym, idx) => {
      const w = condition.weights[idx];
      maxPossibleWeight += w;
      if (selectedSymptoms.includes(sym)) {
        matchedSymptoms++;
        matchedWeight += w;
      }
    });

    if (matchedSymptoms < condition.minSymptoms) return;

    let rawScore   = (matchedWeight / maxPossibleWeight) * 100;
    let confidence = Math.round(condition.baseConfidence + rawScore * 0.85);
    confidence     = Math.min(confidence, 92);

    if (condition.id === 'heartIssue' && age > 45) confidence = Math.min(confidence + 8, 92);
    if (condition.id === 'dengue'     && age < 15) confidence = Math.min(confidence + 5, 92);
    if (condition.id === 'anemia' && gender === 'female' && age >= 15 && age <= 50) confidence = Math.min(confidence + 6, 92);

    results.push({
      id: condition.id,
      severity: condition.severity,
      adviceKey: condition.adviceKey,
      confidence,
      matchedSymptoms,
      totalSymptoms: selectedSymptoms.length,
      medicines: condition.medicines || []
    });
  });

  results.sort((a, b) => b.confidence - a.confidence);
  return results.slice(0, 5);
}
