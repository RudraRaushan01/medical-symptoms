/**
 * history.js — Symptom Check History Module
 * Saves last 5 checks to localStorage, no login required.
 * FOR EDUCATIONAL PURPOSES ONLY.
 */

const HISTORY_KEY = 'symptomCheckerHistory';
const MAX_HISTORY = 5;

/**
 * saveCheckToHistory(entry)
 * Saves a new check result to localStorage (keeps last 5).
 * @param {Object} entry - { age, gender, symptoms, conditions, timestamp, severity }
 */
function saveCheckToHistory(entry) {
  try {
    let history = getHistory();
    // Add timestamp
    entry.timestamp = new Date().toISOString();
    // Prepend newest entry
    history.unshift(entry);
    // Keep only MAX_HISTORY entries
    history = history.slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.warn('History save failed (localStorage unavailable):', e);
  }
}

/**
 * getHistory()
 * Returns array of saved history entries, newest first.
 * @returns {Object[]}
 */
function getHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * clearHistory()
 * Removes all history entries from localStorage.
 */
function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.warn('History clear failed:', e);
  }
}

/**
 * formatHistoryDate(isoString)
 * Returns a human-readable date/time string.
 * @param {string} isoString - ISO date string
 * @returns {string}
 */
function formatHistoryDate(isoString) {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return isoString;
  }
}
