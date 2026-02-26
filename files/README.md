# 🩺 AI Symptom Checker

> **Educational health guidance tool** — Not a medical device.

---

## 📁 File Structure

```
/
├── index.html              ← Main app (open this!)
├── style.css               ← All styling
├── script.js               ← App logic, translations, rendering
├── data/
│   └── symptoms.js         ← Symptom–condition dataset & analysis engine
└── translations/
    ├── en.json             ← English text
    └── hi.json             ← Hindi text (हिंदी)
```

---

## 🚀 How to Run

### Option A — Open Directly (Recommended)
1. Download / unzip the project folder
2. Double-click **`index.html`**
3. The app opens in your browser — no setup needed!

> ⚠️ Note: Some browsers block `fetch()` for local files. If the language doesn't load,
> use Option B below.

---

### Option B — Simple Local Server (Python)
```bash
# Navigate to the project folder
cd symptom-checker

# Python 3
python -m http.server 8080

# Open in browser
# http://localhost:8080
```

---

### Option C — VS Code Live Server
1. Open the folder in VS Code
2. Install the **Live Server** extension
3. Right-click `index.html` → **Open with Live Server**

---

## ✨ Features

| Feature | Status |
|---------|--------|
| Home page with Start button | ✅ |
| Age + Gender + Symptom form | ✅ |
| 20 searchable symptoms | ✅ |
| AI analysis (14+ conditions) | ✅ |
| Confidence % + severity badge | ✅ |
| Home care / Doctor / Emergency advice | ✅ |
| English ↔ Hindi instant switch | ✅ |
| Loading animation | ✅ |
| Toast notifications | ✅ |
| Form validation | ✅ |
| Offline support | ✅ |
| Mobile responsive | ✅ |
| Medical disclaimer | ✅ Always visible |

---

## ⚠️ Disclaimer

This application is **for educational purposes only**.  
It does **NOT** provide medical diagnosis, treatment, or professional medical advice.  
Always consult a qualified healthcare professional for any health concerns.

---

## 🛠️ Optional Node.js Backend

If you want to run analysis server-side:

```bash
npm init -y
npm install express cors
```

Create `server.js`:
```js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Load analysis engine
const { JSDOM } = require('jsdom');
const fs = require('fs');
eval(fs.readFileSync('./data/symptoms.js', 'utf8'));

app.post('/analyze', (req, res) => {
  const { symptoms, age, gender } = req.body;
  const results = analyzeSymptoms(symptoms, age, gender);
  res.json({ results });
});

app.listen(3000, () => console.log('Server running at http://localhost:3000'));
```

Then in `script.js`, replace the `analyzeSymptoms()` call in `runAnalysis()` with:
```js
const resp = await fetch('/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ symptoms, age, gender })
});
const { results } = await resp.json();
```
