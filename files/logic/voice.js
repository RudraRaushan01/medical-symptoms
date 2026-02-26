/**
 * voice.js — Voice Input Module (Web Speech API)
 * Enables voice-based symptom search using the browser's Speech Recognition API.
 * FOR EDUCATIONAL PURPOSES ONLY.
 */

/**
 * isVoiceSupported()
 * Returns true if browser supports Web Speech API.
 */
function isVoiceSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * startVoiceInput(options)
 * Starts voice recognition and calls callbacks on result/end/error.
 *
 * @param {Object} options
 * @param {string}   options.lang           - BCP 47 language code ('en-US' | 'hi-IN')
 * @param {Function} options.onResult       - Called with recognized transcript string
 * @param {Function} options.onStart        - Called when listening starts
 * @param {Function} options.onEnd          - Called when listening ends
 * @param {Function} options.onError        - Called with error message string
 * @returns {Object} recognition instance (call .stop() to end early)
 */
function startVoiceInput({ lang = 'en-US', onResult, onStart, onEnd, onError } = {}) {
  if (!isVoiceSupported()) {
    if (onError) onError('Voice input is not supported in this browser.');
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = lang;
  recognition.interimResults = false; // Only return final results
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onstart = () => {
    if (onStart) onStart();
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (onResult) onResult(transcript);
  };

  recognition.onerror = (event) => {
    let message = 'Voice recognition error.';
    if (event.error === 'no-speech')         message = 'No speech detected. Please try again.';
    else if (event.error === 'audio-capture') message = 'Microphone not accessible.';
    else if (event.error === 'not-allowed')   message = 'Microphone permission denied. Please allow microphone access.';
    if (onError) onError(message);
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  recognition.start();
  return recognition;
}
