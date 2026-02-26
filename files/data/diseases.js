/**
 * diseases.js — Disease Information Database
 * Provides detailed information cards for each condition.
 * FOR EDUCATIONAL PURPOSES ONLY. Not a medical device.
 */

const DISEASE_INFO = {
  flu: {
    icon: '🤧',
    descriptionKey: 'diseaseDesc.flu',
    causesKey: 'diseaseCauses.flu',
    homeCareKey: 'diseaseHomeCare.flu',
    whenToDoctorKey: 'diseaseDoctor.flu',
    category: 'respiratory'
  },
  commonCold: {
    icon: '🤒',
    descriptionKey: 'diseaseDesc.commonCold',
    causesKey: 'diseaseCauses.commonCold',
    homeCareKey: 'diseaseHomeCare.commonCold',
    whenToDoctorKey: 'diseaseDoctor.commonCold',
    category: 'respiratory'
  },
  covid19: {
    icon: '🦠',
    descriptionKey: 'diseaseDesc.covid19',
    causesKey: 'diseaseCauses.covid19',
    homeCareKey: 'diseaseHomeCare.covid19',
    whenToDoctorKey: 'diseaseDoctor.covid19',
    category: 'respiratory'
  },
  migraine: {
    icon: '🧠',
    descriptionKey: 'diseaseDesc.migraine',
    causesKey: 'diseaseCauses.migraine',
    homeCareKey: 'diseaseHomeCare.migraine',
    whenToDoctorKey: 'diseaseDoctor.migraine',
    category: 'neurological'
  },
  gastroenteritis: {
    icon: '🤢',
    descriptionKey: 'diseaseDesc.gastroenteritis',
    causesKey: 'diseaseCauses.gastroenteritis',
    homeCareKey: 'diseaseHomeCare.gastroenteritis',
    whenToDoctorKey: 'diseaseDoctor.gastroenteritis',
    category: 'digestive'
  },
  heartIssue: {
    icon: '❤️',
    descriptionKey: 'diseaseDesc.heartIssue',
    causesKey: 'diseaseCauses.heartIssue',
    homeCareKey: 'diseaseHomeCare.heartIssue',
    whenToDoctorKey: 'diseaseDoctor.heartIssue',
    category: 'cardiac'
  },
  pneumonia: {
    icon: '🫁',
    descriptionKey: 'diseaseDesc.pneumonia',
    causesKey: 'diseaseCauses.pneumonia',
    homeCareKey: 'diseaseHomeCare.pneumonia',
    whenToDoctorKey: 'diseaseDoctor.pneumonia',
    category: 'respiratory'
  },
  dengue: {
    icon: '🦟',
    descriptionKey: 'diseaseDesc.dengue',
    causesKey: 'diseaseCauses.dengue',
    homeCareKey: 'diseaseHomeCare.dengue',
    whenToDoctorKey: 'diseaseDoctor.dengue',
    category: 'general'
  },
  typhoid: {
    icon: '🌡️',
    descriptionKey: 'diseaseDesc.typhoid',
    causesKey: 'diseaseCauses.typhoid',
    homeCareKey: 'diseaseHomeCare.typhoid',
    whenToDoctorKey: 'diseaseDoctor.typhoid',
    category: 'digestive'
  },
  anemia: {
    icon: '🩸',
    descriptionKey: 'diseaseDesc.anemia',
    causesKey: 'diseaseCauses.anemia',
    homeCareKey: 'diseaseHomeCare.anemia',
    whenToDoctorKey: 'diseaseDoctor.anemia',
    category: 'general'
  },
  anxiety: {
    icon: '😰',
    descriptionKey: 'diseaseDesc.anxiety',
    causesKey: 'diseaseCauses.anxiety',
    homeCareKey: 'diseaseHomeCare.anxiety',
    whenToDoctorKey: 'diseaseDoctor.anxiety',
    category: 'neurological'
  },
  sinusitis: {
    icon: '👃',
    descriptionKey: 'diseaseDesc.sinusitis',
    causesKey: 'diseaseCauses.sinusitis',
    homeCareKey: 'diseaseHomeCare.sinusitis',
    whenToDoctorKey: 'diseaseDoctor.sinusitis',
    category: 'respiratory'
  },
  allergyRespiratory: {
    icon: '🌿',
    descriptionKey: 'diseaseDesc.allergyRespiratory',
    causesKey: 'diseaseCauses.allergyRespiratory',
    homeCareKey: 'diseaseHomeCare.allergyRespiratory',
    whenToDoctorKey: 'diseaseDoctor.allergyRespiratory',
    category: 'respiratory'
  },
  streptococcal: {
    icon: '🫁',
    descriptionKey: 'diseaseDesc.streptococcal',
    causesKey: 'diseaseCauses.streptococcal',
    homeCareKey: 'diseaseHomeCare.streptococcal',
    whenToDoctorKey: 'diseaseDoctor.streptococcal',
    category: 'respiratory'
  },
  diabetes: {
    icon: '🍬',
    descriptionKey: 'diseaseDesc.diabetes',
    causesKey: 'diseaseCauses.diabetes',
    homeCareKey: 'diseaseHomeCare.diabetes',
    whenToDoctorKey: 'diseaseDoctor.diabetes',
    category: 'general'
  },
  hypothyroidism: {
    icon: '🦋',
    descriptionKey: 'diseaseDesc.hypothyroidism',
    causesKey: 'diseaseCauses.hypothyroidism',
    homeCareKey: 'diseaseHomeCare.hypothyroidism',
    whenToDoctorKey: 'diseaseDoctor.hypothyroidism',
    category: 'general'
  },
  hyperthyroidism: {
    icon: '⚡',
    descriptionKey: 'diseaseDesc.hyperthyroidism',
    causesKey: 'diseaseCauses.hyperthyroidism',
    homeCareKey: 'diseaseHomeCare.hyperthyroidism',
    whenToDoctorKey: 'diseaseDoctor.hyperthyroidism',
    category: 'general'
  },
  foodPoisoning: {
    icon: '🍽️',
    descriptionKey: 'diseaseDesc.foodPoisoning',
    causesKey: 'diseaseCauses.foodPoisoning',
    homeCareKey: 'diseaseHomeCare.foodPoisoning',
    whenToDoctorKey: 'diseaseDoctor.foodPoisoning',
    category: 'digestive'
  },
  skinInfection: {
    icon: '🩹',
    descriptionKey: 'diseaseDesc.skinInfection',
    causesKey: 'diseaseCauses.skinInfection',
    homeCareKey: 'diseaseHomeCare.skinInfection',
    whenToDoctorKey: 'diseaseDoctor.skinInfection',
    category: 'skin'
  },
  urinaryInfection: {
    icon: '💧',
    descriptionKey: 'diseaseDesc.urinaryInfection',
    causesKey: 'diseaseCauses.urinaryInfection',
    homeCareKey: 'diseaseHomeCare.urinaryInfection',
    whenToDoctorKey: 'diseaseDoctor.urinaryInfection',
    category: 'general'
  },
  insomnia: {
    icon: '😴',
    descriptionKey: 'diseaseDesc.insomnia',
    causesKey: 'diseaseCauses.insomnia',
    homeCareKey: 'diseaseHomeCare.insomnia',
    whenToDoctorKey: 'diseaseDoctor.insomnia',
    category: 'neurological'
  },
  mentalStress: {
    icon: '🧘',
    descriptionKey: 'diseaseDesc.mentalStress',
    causesKey: 'diseaseCauses.mentalStress',
    homeCareKey: 'diseaseHomeCare.mentalStress',
    whenToDoctorKey: 'diseaseDoctor.mentalStress',
    category: 'neurological'
  }
};

/**
 * getDiseaseInfo(conditionId)
 * Returns the disease info object for a given condition ID,
 * or a default placeholder if not found.
 */
function getDiseaseInfo(conditionId) {
  return DISEASE_INFO[conditionId] || {
    icon: '🏥',
    descriptionKey: 'diseaseDesc.default',
    causesKey: 'diseaseCauses.default',
    homeCareKey: 'diseaseHomeCare.default',
    whenToDoctorKey: 'diseaseDoctor.default',
    category: 'general'
  };
}
