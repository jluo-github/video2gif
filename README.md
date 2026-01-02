# Video to GIF Converter

A modern web application to convert videos to GIF format.

## 🚀 Quick Start

### Frontend (Next.js)

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Backend (FastAPI)

```bash
# Navigate to api folder
cd api

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run server
cd api
uvicorn main:app --reload
```

API will be available at [http://localhost:8000](http://localhost:8000)

## 📦 Deployment

### Frontend on Vercel

1. Push your code to GitHub
2. Connect your repo to [Vercel](https://vercel.com)
3. Add environment variable: `NEXT_PUBLIC_API_URL` pointing to your backend
4. Deploy!

### Backend Options

Since moviepy requires FFmpeg, deploy the backend on:
- **Railway** - `railway init` then `railway up`
- **Render** - Create a new Web Service
- **Your own server** - Run with `uvicorn main:app --host 0.0.0.0 --port 8000`

## 🎨 Features

- 📹 Video to GIF conversion
- 🌓 Purple dark/light mode
- ⚡ Fast processing
- 📊 Adjustable settings (duration, FPS, width)
- 📁 Drag & drop upload
- 💾 Easy download

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS 4, TypeScript
- **Backend**: FastAPI, MoviePy, Python
