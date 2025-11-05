# 🚀 Quick Start Guide - 5 Minutes Setup

## Step 1: Install Prerequisites (One-time)

### Windows
```bash
# Install Chocolatey (if not installed)
# Run PowerShell as Administrator
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install everything
choco install nodejs python mongodb -y
npm install -g yarn
```

### macOS
```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install everything
brew install node python mongodb-community yarn
```

### Linux (Ubuntu/Debian)
```bash
# Node.js & Yarn
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
npm install -g yarn

# Python
sudo apt-get install -y python3 python3-pip python3-venv

# MongoDB
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -cs)/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
```

## Step 2: Clone & Setup

```bash
# Open VSCode
code .

# Open integrated terminal (Ctrl + `)
# Run these commands:

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cd ..

# Frontend setup
cd frontend
yarn install
cd ..
```

## Step 3: Get Gemini API Key (Free)

1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

## Step 4: Configure Environment

Edit `backend/.env`:
```env
GEMINI_API_KEY="paste-your-key-here"
```

## Step 5: Start Everything

### Option A: Three Separate Terminals

**Terminal 1 - MongoDB:**
```bash
mongod
# Or: net start MongoDB (Windows)
# Or: brew services start mongodb-community (macOS)
```

**Terminal 2 - Backend:**
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

**Terminal 3 - Frontend:**
```bash
cd frontend
yarn start
```

### Option B: VSCode Tasks (Easier!)

1. Press `Ctrl+Shift+P`
2. Type "Run Task"
3. Select "Start All"

## ✅ Done!

Open browser: http://localhost:3000

### Quick Test:

1. Type in transcript box: "I want to learn programming. Start with Python basics. Then learn web development with React."
2. Click "Generate Mind Map"
3. Watch the magic! 🎉

---

## 🆘 Common Issues

**MongoDB not starting?**
```bash
# Create data directory
mkdir -p /data/db  # macOS/Linux
mkdir C:\data\db   # Windows

# Start MongoDB
mongod --dbpath /data/db
```

**Port 8001 busy?**
```bash
lsof -ti:8001 | xargs kill -9  # macOS/Linux
```

**Port 3000 busy?**
```bash
lsof -ti:3000 | xargs kill -9  # macOS/Linux
```

**Backend not starting?**
```bash
cd backend
source venv/bin/activate
pip install --upgrade -r requirements.txt
```

---

## 📝 Next Steps

- Read full README.md for detailed docs
- Try voice recording (click "Start Recording")
- Save mind maps and view in gallery
- Export as PNG/PDF/SVG

**Happy coding! 🚀**
