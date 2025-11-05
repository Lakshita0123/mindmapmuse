# MindMap Muse - AI-Powered Mind Mapping Application

Transform your thoughts into visual clarity with voice input and AI-powered mind map generation.

## 🚀 Features

- **Voice-to-Text**: Real-time speech recognition using Web Speech API
- **AI Analysis**: Gemini AI extracts hierarchical structures from text
- **Interactive Visualization**: D3.js force-directed graph with drag, zoom, and pan
- **Export Options**: Save as PNG, PDF, or SVG
- **Persistent Storage**: MongoDB for saving and managing mind maps
- **Dual Input**: Voice recording OR manual text input

## 🛠️ Tech Stack

- **Backend**: FastAPI + Python 3.11+
- **Frontend**: React 19 + D3.js
- **Database**: MongoDB
- **AI**: Google Gemini API
- **Styling**: Tailwind CSS + shadcn/ui

## 📋 Prerequisites

Before running this project, make sure you have installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.11 or higher) - [Download](https://www.python.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Yarn** package manager - Install via: `npm install -g yarn`
- **VSCode** - [Download](https://code.visualstudio.com/)

## 🔧 Setup Instructions for VSCode

### 1. Open Project in VSCode

```bash
cd /path/to/mindmap-muse
code .
```

### 2. Backend Setup

#### Install Python Dependencies

Open VSCode terminal (`` Ctrl+` `` or View → Terminal):

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### Configure Environment Variables

Edit `backend/.env` file (or create if doesn't exist):

```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="mindmap_muse_db"
CORS_ORIGINS="*"
GEMINI_API_KEY="your-gemini-api-key-here"
```

**Get Gemini API Key:**
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Replace `your-gemini-api-key-here` with your actual key

### 3. Frontend Setup

Open a **new terminal** in VSCode (Split Terminal: Click `+` in terminal panel):

```bash
cd frontend
yarn install
```

Edit `frontend/.env` file:

```env
REACT_APP_BACKEND_URL=http://localhost:8001
WDS_SOCKET_PORT=3000
```

### 4. Start MongoDB

**Option A: MongoDB as Service (Recommended)**
```bash
# Windows:
net start MongoDB

# macOS (Homebrew):
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

**Option B: Run MongoDB Manually**

Open a 3rd terminal:
```bash
mongod --dbpath /path/to/your/data/directory
```

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

Your app will open at `http://localhost:3000` 🎉

## 🎯 Quick VSCode Setup (All-in-One)

### Create VSCode Tasks

Create `.vscode/tasks.json` in project root:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Start Backend",
      "type": "shell",
      "command": "cd backend && source venv/bin/activate && uvicorn server:app --reload --host 0.0.0.0 --port 8001",
      "windows": {
        "command": "cd backend && venv\\Scripts\\activate && uvicorn server:app --reload --host 0.0.0.0 --port 8001"
      },
      "problemMatcher": [],
      "presentation": {
        "reveal": "always",
        "panel": "new"
      }
    },
    {
      "label": "Start Frontend",
      "type": "shell",
      "command": "cd frontend && yarn start",
      "problemMatcher": [],
      "presentation": {
        "reveal": "always",
        "panel": "new"
      }
    },
    {
      "label": "Start All",
      "dependsOn": ["Start Backend", "Start Frontend"],
      "problemMatcher": []
    }
  ]
}
```

**Run Tasks:** Press `Ctrl+Shift+P` → Type "Run Task" → Select "Start All"

## 📱 Using the Application

### Voice Input Mode

1. Click **"Start Recording"** button
2. Allow microphone access when browser prompts
3. Speak your ideas clearly
4. Click **"Stop Recording"**
5. Click **"Generate Mind Map"**

### Text Input Mode (Easier for Testing!)

1. Type or paste text directly in the **Transcript** box
2. Click **"Generate Mind Map"**
3. Mind map appears instantly!

**Example Text:**
```
Building a website requires planning. Choose your technology stack. 
Frontend uses React. Backend uses Node.js or Python. 
Database can be MongoDB or PostgreSQL. Deploy on AWS or Vercel.
```

### Save & Manage

- **Title**: Enter a title for your mind map
- **Save**: Click "Save" to store in MongoDB
- **View Saved**: Click "View Saved Maps" button
- **Export**: Download as PNG, PDF, or SVG

## 🗂️ Project Structure

```
mindmap-muse/
├── backend/
│   ├── server.py              # FastAPI application
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Backend config (Gemini API key)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MindMapMuse.js      # Main creation page
│   │   │   ├── MindMapCanvas.js    # D3.js visualization
│   │   │   ├── SavedMaps.js        # Gallery page
│   │   │   └── ui/                 # shadcn components
│   │   ├── App.js
│   │   └── App.css
│   ├── package.json
│   └── .env                   # Frontend config
│
└── README.md
```

## 🔍 API Documentation

**Base URL:** `http://localhost:8001/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/analyze-text` | Generate mind map from text |
| POST | `/mindmaps` | Save a mind map |
| GET | `/mindmaps` | Get all saved maps |
| GET | `/mindmaps/{id}` | Get specific map |
| DELETE | `/mindmaps/{id}` | Delete a map |

## 🐛 Troubleshooting

### Issue: "Module not found" - Python

```bash
cd backend
source venv/bin/activate  # Ensure venv is active!
pip install -r requirements.txt
```

### Issue: "Module not found" - Node

```bash
cd frontend
rm -rf node_modules yarn.lock
yarn install
```

### Issue: Port already in use

**Kill process on port 8001 (Backend):**
```bash
# Windows:
netstat -ano | findstr :8001
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:8001 | xargs kill -9
```

**Kill process on port 3000 (Frontend):**
```bash
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:3000 | xargs kill -9
```

### Issue: MongoDB not connecting

**Check if MongoDB is running:**
```bash
# Windows:
sc query MongoDB

# macOS/Linux:
ps aux | grep mongod
```

**Start MongoDB:**
```bash
# Windows:
net start MongoDB

# macOS:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

### Issue: Microphone not working

1. **Check browser permissions** - Click 🔒 in address bar
2. **Use Chrome or Edge** - Best support for Web Speech API
3. **Alternative**: Just type in the transcript box! (No microphone needed)

### Issue: "Invalid API Key" - Gemini

1. Verify your API key in `backend/.env`
2. Get a new key from [Google AI Studio](https://makersuite.google.com/app/apikey)
3. Restart the backend server after updating

## 🎨 Customization

### Change AI Model

Edit `backend/server.py` (line 20):
```python
model = genai.GenerativeModel('gemini-2.0-flash')
# Options: gemini-2.5-pro, gemini-1.5-flash, etc.
```

### Change Mind Map Colors

Edit `frontend/src/components/MindMapCanvas.js` (line 26):
```javascript
const colorScale = d3.scaleOrdinal()
  .domain([0, 1, 2, 3])
  .range(['#4CAF50', '#2196F3', '#FF9800', '#9C27B0']); // Customize!
```

## 💡 Recommended VSCode Extensions

Install these for better development:

- **Python** (ms-python.python)
- **Pylance** (ms-python.vscode-pylance)
- **ESLint** (dbaeumer.vscode-eslint)
- **ES7+ React Snippets** (dsznajder.es7-react-js-snippets)
- **Tailwind CSS IntelliSense** (bradlc.vscode-tailwindcss)
- **MongoDB for VS Code** (mongodb.mongodb-vscode)
- **Thunder Client** (rangav.vscode-thunder-client) - For API testing

## 🧪 Testing the API

Use Thunder Client or curl:

```bash
# Test text analysis
curl -X POST http://localhost:8001/api/analyze-text \
  -H "Content-Type: application/json" \
  -d '{"text": "Artificial intelligence includes machine learning and deep learning"}'
```

## 📄 License

MIT License - Free to use for personal and commercial projects.

---

**Need Help?** 
- Check console logs: Browser DevTools (F12) and Terminal outputs
- Review this README troubleshooting section
- Ensure MongoDB is running
- Verify API key is correct

**Happy Mind Mapping! 🧠✨**
