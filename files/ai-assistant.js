/**
 * ai-assistant.js — Advanced AI Health Assistant
 * Provides intelligent responses about symptoms, conditions, and health guidance
 * Full bilingual support (English & Hindi)
 * FOR EDUCATIONAL PURPOSES ONLY
 */

class HealthAssistant {
  constructor() {
    this.conversationHistory = [];
    this.currentLanguage = 'en';
    this.responseTemplates = this.initResponseTemplates();
  }

  /**
   * Initialize response templates with condition information
   */
  initResponseTemplates() {
    return {
      en: {
        greetings: [
          "Hi there! I'm your AI Health Assistant. What can I help you with today?",
          "Hello! Feel free to ask me about any symptoms or health conditions.",
          "Welcome! I'm here to provide health guidance. What would you like to know?"
        ],
        symptomsOverview: "Common symptoms I can help with include: fever, cough, headache, fatigue, body ache, sore throat, nausea, dizziness, rash, and more. Tell me what symptoms you're experiencing!",
        conditionsOverview: "I can provide information about 14+ conditions including: Flu, Cold, COVID-19, Migraine, Gastroenteritis, Heart Issues, Pneumonia, Dengue, Typhoid, Anemia, Hypertension, Anxiety, Allergies, Sinusitis, Strep Throat, Diabetes, Thyroid Issues, Food Poisoning, Skin Infections, UTI, and Insomnia.",
        medicineOverview: "For medicines, remember: Always consult a doctor or pharmacist before taking any medication. I can provide information about common over-the-counter medicines and when they're typically recommended.",
        noMatch: "I'm not sure about that. Try asking about: specific symptoms, health conditions, medicines, home remedies, or how to use this app.",
        askMore: "Would you like more information about this? You can ask about symptoms, treatment, or when to see a doctor.",
        howToUse: "Here's how to use the app:\n1. Select your symptoms from the list\n2. Fill in your age, gender, and any vital signs\n3. We'll analyze your symptoms\n4. You'll get possible conditions and guidance\n\nYou can also ask me questions anytime!",
        disclaimer: "⚠️ Remember: This tool is for educational purposes only and NOT a medical device. Always consult a qualified healthcare professional for diagnosis and treatment.",
        emergencyWarning: "If you have emergency symptoms like severe chest pain, difficulty breathing, or loss of consciousness, CALL EMERGENCY SERVICES IMMEDIATELY.",
        positiveResponses: [
          "Great question!",
          "Good to know you're thinking about this!",
          "That's an important concern!",
          "Let me help you with that!"
        ]
      },
      hi: {
        greetings: [
          "नमस्ते! मैं आपका AI स्वास्थ्य सहायक हूँ। मैं आपकी कैसे मदद कर सकता हूँ?",
          "स्वागत है! किसी भी लक्षण या स्वास्थ्य स्थिति के बारे में पूछ सकते हैं।",
          "नमस्ते! मैं यहाँ स्वास्थ्य मार्गदर्शन देने के लिए हूँ।"
        ],
        symptomsOverview: "सामान्य लक्षण जिनमें मदद कर सकता हूँ: बुखार, खांसी, सिरदर्द, थकान, शरीर में दर्द, गले में खराश, मतली, चक्कर आना, दाने, और बहुत कुछ। बताएं आप क्या महसूस कर रहे हैं!",
        conditionsOverview: "मैं 14+ स्वास्थ्य स्थितियों के बारे में जानकारी दे सकता हूँ: फ्लू, सर्दी, COVID-19, माइग्रेन, गैस्ट्रोएंटेराइटिस, हृदय समस्याएं, निमोनिया, डेंगू, टाइफाइड, एनीमिया, उच्च रक्तचाप, चिंता, एलर्जी, साइनसाइटिस, और अन्य।",
        medicineOverview: "दवाओं के बारे में याद रखें: किसी भी दवा लेने से पहले डॉक्टर या फार्मासिस्ट से परामर्श करें। मैं सामान्य दवाओं की जानकारी दे सकता हूँ।",
        noMatch: "मुझे पूरी तरह समझ नहीं आया। पूछ सकते हैं: लक्षणों, स्वास्थ्य स्थितियों, दवाओं, घरेलू उपचार, या ऐप का उपयोग कैसे करें।",
        askMore: "क्या आप इसके बारे में और जानना चाहते हैं? लक्षण, उपचार, या डॉक्टर कब मिलें के बारे में पूछ सकते हैं।",
        howToUse: "ऐप का उपयोग कैसे करें:\n1. सूची से अपने लक्षण चुनें\n2. अपनी आयु, लिंग, और महत्वपूर्ण संकेत भरें\n3. हम आपके लक्षणों का विश्लेषण करेंगे\n4. आपको संभावित स्थितियां और मार्गदर्शन मिलेगा\n\nकभी भी मुझसे सवाल पूछ सकते हैं!",
        disclaimer: "⚠️ याद रखें: यह उपकरण केवल शैक्षिक उद्देश्यों के लिए है और चिकित्सा उपकरण नहीं है। निदान और उपचार के लिए हमेशा एक योग्य डॉक्टर से परामर्श करें।",
        emergencyWarning: "अगर आपको गंभीर सीने में दर्द, सांस लेने में कठिनाई, या चेतना खोने जैसे लक्षण हैं, तो तुरंत आपातकालीन सेवाओं को बुलाएं।",
        positiveResponses: [
          "बढ़िया सवाल!",
          "इसके बारे में सोचना अच्छा है!",
          "यह एक महत्वपूर्ण चिंता है!",
          "मुझे आपकी मदद करने दें!"
        ]
      }
    };
  }

  /**
   * Get condition details from CONDITIONS array
   */
  getConditionInfo(conditionId, lang = 'en') {
    const condition = CONDITIONS.find(c => c.id === conditionId);
    if (!condition) return null;

    const conditionName = translations?.conditions?.[conditionId] || conditionId;
    const advice = translations?.advice?.[condition.adviceKey] || {};
    const medicines = condition.medicines?.map(m => translations?.medicines?.[m] || m) || [];

    return {
      name: conditionName,
      severity: translations?.[condition.severity] || condition.severity,
      homeCare: advice.home || '',
      doctorVisit: advice.doctor || '',
      emergency: advice.emergency || '',
      medicines: medicines,
      symptoms: condition.symptoms
    };
  }

  /**
   * Get symptom info
   */
  getSymptomInfo(symptomKey, lang = 'en') {
    const symptomName = translations?.symptoms?.[symptomKey] || symptomKey;
    const relatedConditions = CONDITIONS.filter(c => c.symptoms.includes(symptomKey));
    const relatedNames = relatedConditions.map(c => translations?.conditions?.[c.id] || c.id);
    
    return {
      name: symptomName,
      relatedConditions: relatedNames.slice(0, 3),
      advice: lang === 'en' 
        ? `${symptomName} can be related to several conditions. Common causes include ${relatedNames.slice(0, 2).join(', ')}. If it persists, consult a healthcare professional.`
        : `${symptomName} कई स्थितियों से संबंधित हो सकता है। आम कारणों में ${relatedNames.slice(0, 2).join(', ')} शामिल हैं। यदि यह जारी रहे तो डॉक्टर से मिलें।`
    };
  }

  /**
   * Get medicine info
   */
  getMedicineInfo(medicineName, lang = 'en') {
    // Find medicine in translations
    const medicineKey = Object.keys(translations?.medicines || {}).find(
      key => translations.medicines[key].toLowerCase() === medicineName.toLowerCase()
    );

    if (!medicineKey) {
      return lang === 'en'
        ? `I don't have detailed information about "${medicineName}". Always consult a pharmacist or doctor before taking any medicine.`
        : `मेरे पास "${medicineName}" के बारे में विस्तृत जानकारी नहीं है। किसी भी दवा लेने से पहले फार्मासिस्ट या डॉक्टर से परामर्श करें।`;
    }

    const conditions = CONDITIONS.filter(c => c.medicines.includes(medicineKey));
    const conditionNames = conditions.map(c => translations?.conditions?.[c.id] || c.id);

    return lang === 'en'
      ? `${translations.medicines[medicineKey]} is commonly used for: ${conditionNames.join(', ')}. Always follow the dosage recommended by your doctor or pharmacist. Side effects are possible, so consult before using.`
      : `${translations.medicines[medicineKey]} आमतौर पर उपयोग किया जाता है: ${conditionNames.join(', ')}। हमेशा डॉक्टर या फार्मासिस्ट द्वारा अनुशंसित खुराक का पालन करें।`;
  }

  /**
   * Main response generator
   */
  generateResponse(userInput, lang = 'en') {
    this.currentLanguage = lang;
    const input = userInput.toLowerCase().trim();
    const templates = this.responseTemplates[lang];

    // Store conversation history (limit to last 10 exchanges)
    this.conversationHistory.push({ user: userInput, timestamp: Date.now() });
    if (this.conversationHistory.length > 20) this.conversationHistory.shift();

    // Emergency check
    if (this.checkEmergency(input)) {
      return templates.emergencyWarning;
    }

    // Greeting
    if (this.matchKeywords(input, ['hi', 'hello', 'hey', 'नमस्ते', 'हेलो'])) {
      return templates.greetings[Math.floor(Math.random() * templates.greetings.length)];
    }

    // How to use
    if (this.matchKeywords(input, ['how', 'use', 'work', 'start', 'कैसे', 'उपयोग', 'काम'])) {
      return templates.howToUse;
    }

    // Symptoms overview
    if (this.matchKeywords(input, ['symptom', 'symptoms', 'what symptom', 'लक्षण'])) {
      return this.getSymptomQuery(input, lang);
    }

    // Conditions overview
    if (this.matchKeywords(input, ['condition', 'disease', 'illness', 'disease', 'स्थिति', 'बीमारी'])) {
      return this.getConditionQuery(input, lang);
    }

    // Medicines
    if (this.matchKeywords(input, ['medicine', 'drug', 'tablet', 'medicine', 'दवा', 'गोली'])) {
      return this.getMedicineQuery(input, lang);
    }

    // Home remedies
    if (this.matchKeywords(input, ['home', 'remedy', 'home remedy', 'treatment', 'घरेलू', 'उपचार'])) {
      return this.getHomeRemedyQuery(input, lang);
    }

    // When to see doctor
    if (this.matchKeywords(input, ['doctor', 'visit', 'when', 'emergency', 'डॉक्टर', 'कब', 'आपातकालीन'])) {
      return this.getDoctorQuery(input, lang);
    }

    // Dietary advice
    if (this.matchKeywords(input, ['eat', 'food', 'diet', 'drink', 'खाना', 'खाने', 'पीना'])) {
      return lang === 'en'
        ? "Stay hydrated with water and other fluids. Eat light, nutritious foods that are easy to digest. Avoid spicy, oily, or heavy foods. Include fruits and vegetables. If you have specific dietary concerns, consult a nutritionist."
        : "पानी और अन्य तरल पदार्थों के साथ हाइड्रेटेड रहें। हल्का, पौष्टिक भोजन खाएं जो आसानी से पचाया जा सके। मसालेदार, तैलीय या भारी भोजन से बचें। फल और सब्जियां शामिल करें।";
    }

    // Rest and recovery
    if (this.matchKeywords(input, ['rest', 'sleep', 'recovery', 'better', 'improve', 'आराम', 'नींद', 'ठीक'])) {
      return lang === 'en'
        ? "Get adequate sleep (7-8 hours). Take rest when your body needs it. Avoid strenuous activities. Keep your environment cool and well-ventilated. Your body heals faster with proper rest."
        : "पर्याप्त नींद लें (7-8 घंटे)। अपने शरीर को आराम दें जब उसे जरूरत हो। कठोर गतिविधियों से बचें। अपने वातावरण को ठंडा और अच्छी तरह हवादार रखें।";
    }

    // Positive affirmation for common concerns
    if (this.matchKeywords(input, ['worried', 'concerned', 'nervous', 'scared', 'चिंता', 'डर'])) {
      const posResp = templates.positiveResponses[Math.floor(Math.random() * templates.positiveResponses.length)];
      return lang === 'en'
        ? `${posResp} Most common symptoms are manageable. Don't panic. Consult a professional if symptoms persist or worsen. You'll be fine!`
        : `${posResp} अधिकांश सामान्य लक्षण प्रबंधनीय हैं। घबराएं नहीं। यदि लक्षण बने रहें या बद्तर हों तो डॉक्टर से मिलें। आप ठीक हो जाएंगे!`;
    }

    // Default response
    return templates.noMatch;
  }

  /**
   * Check for emergency symptoms
   */
  checkEmergency(input) {
    const emergencyKeywords = [
      'chest pain', 'breathing', 'difficulty breathing', 'unconscious', 'losing consciousness',
      'सीने में दर्द', 'सांस', 'बेहोश', 'गंभीर', 'तुरंत'
    ];
    return emergencyKeywords.some(kw => input.includes(kw));
  }

  /**
   * Match keywords in input
   */
  matchKeywords(input, keywords) {
    return keywords.some(kw => input.includes(kw.toLowerCase()));
  }

  /**
   * Handle symptom queries
   */
  getSymptomQuery(input, lang) {
    // Check for specific symptoms
    for (let symptomKey of SYMPTOM_KEYS) {
      const symptomName = translations?.symptoms?.[symptomKey]?.toLowerCase() || symptomKey.toLowerCase();
      if (input.includes(symptomName)) {
        const info = this.getSymptomInfo(symptomKey, lang);
        return lang === 'en'
          ? `${info.name}: This could be related to ${info.relatedConditions.join(', ')}. ${info.advice}`
          : `${info.name}: यह ${info.relatedConditions.join(', ')} से संबंधित हो सकता है। ${info.advice}`;
      }
    }

    // General symptoms response
    return this.responseTemplates[lang].symptomsOverview;
  }

  /**
   * Handle condition queries
   */
  getConditionQuery(input, lang) {
    // Check for specific conditions
    for (let condition of CONDITIONS) {
      const conditionName = translations?.conditions?.[condition.id]?.toLowerCase() || condition.id.toLowerCase();
      if (input.includes(conditionName)) {
        const info = this.getConditionInfo(condition.id, lang);
        return lang === 'en'
          ? `${info.name} (${info.severity}):\n\n🏥 Doctor: ${info.doctorVisit}\n🏠 Home Care: ${info.homeCare}\n⏰ Emergency: ${info.emergency}`
          : `${info.name} (${info.severity}):\n\n🏥 डॉक्टर: ${info.doctorVisit}\n🏠 घरेलू देखभाल: ${info.homeCare}\n⏰ आपातकालीन: ${info.emergency}`;
      }
    }

    // General conditions response
    return this.responseTemplates[lang].conditionsOverview;
  }

  /**
   * Handle medicine queries
   */
  getMedicineQuery(input, lang) {
    // Check for specific medicines
    for (let medicineKey in (translations?.medicines || {})) {
      const medicineName = translations.medicines[medicineKey]?.toLowerCase() || medicineKey.toLowerCase();
      if (input.includes(medicineName)) {
        return this.getMedicineInfo(medicineName, lang);
      }
    }

    // General medicines response
    return this.responseTemplates[lang].medicineOverview;
  }

  /**
   * Handle home remedy queries
   */
  getHomeRemedyQuery(input, lang) {
    if (this.matchKeywords(input, ['fever', 'बुखार'])) {
      return lang === 'en'
        ? "For fever: Rest well, stay hydrated, use cool water compress on forehead, take paracetamol if needed. Monitor temperature regularly. Seek doctor if fever persists > 3 days."
        : "बुखार के लिए: अच्छा आराम करें, हाइड्रेटेड रहें, माथे पर ठंडे पानी की सेंक करें, जरूरत पड़ने पर पेरासिटामोल लें। तापमान नियमित रूप से जांचें। 3 दिन से अधिक बुखार हो तो डॉक्टर से मिलें।";
    }
    if (this.matchKeywords(input, ['cough', 'खांसी'])) {
      return lang === 'en'
        ? "For cough: Drink warm liquids (tea with honey), use steam inhalation, rest your voice, avoid irritants. If cough persists >2 weeks or worsens, see a doctor."
        : "खांसी के लिए: गर्म तरल पदार्थ (शहद वाली चाय) पिएं, भाप लें, अपनी आवाज को आराम दें, जलन पैदा करने वाली चीजों से बचें। यदि 2 सप्ताह से अधिक रहे तो डॉक्टर से मिलें।";
    }
    if (this.matchKeywords(input, ['headache', 'सिरदर्द'])) {
      return lang === 'en'
        ? "For headache: Rest in a dark room, apply warm compress, stay hydrated, avoid loud noises. Take paracetamol if needed. If severe or persistent, see a doctor."
        : "सिरदर्द के लिए: अंधेरे कमरे में आराम करें, गर्म सेंक लगाएं, हाइड्रेटेड रहें, तेज आवाज से बचें। जरूरत पड़ने पर पेरासिटामोल लें।";
    }
    return lang === 'en'
      ? "Rest, stay hydrated, maintain good hygiene, eat nutritious foods, monitor your symptoms regularly."
      : "आराम करें, हाइड्रेटेड रहें, अच्छी स्वच्छता बनाए रखें, पौष्टिक खाना खाएं, नियमित रूप से अपने लक्षणों की निगरानी करें।";
  }

  /**
   * Handle doctor visit queries
   */
  getDoctorQuery(input, lang) {
    return lang === 'en'
      ? "See a doctor if:\n• Symptoms persist beyond 2-3 days\n• Symptoms are severe or worsening\n• You have underlying health conditions\n• You have high fever (>103°F/39.4°C)\n• You have difficulty breathing\n• You have chest pain\n\nFor emergencies, call 911 immediately!"
      : "डॉक्टर से मिलें यदि:\n• लक्षण 2-3 दिनों से अधिक बने रहें\n• लक्षण गंभीर या बद्तर हों\n• आपको कोई अंतर्निहित स्वास्थ्य स्थिति हो\n• आपको तेज बुखार हो (>39.4°C)\n• आपको सांस लेने में कठिनाई हो\n• आपको सीने में दर्द हो\n\nआपातकालीन स्थिति में तुरंत कॉल करें!";
  }
}

// Create global instance
const aiAssistant = new HealthAssistant();
