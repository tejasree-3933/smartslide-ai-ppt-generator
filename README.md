# SmartSlide.ai - AI-Powered Presentation Generator

Transform uploaded images into a structured slide deck using **OpenAI's Responses API** (with a local mock fallback).  
(The project originally targeted Google Gemini but now uses OpenAI.)

## ✨ Features
- **Semantic Validation**: Blocks generation if the topic and images don't match (via Gemini Vision).
- **Gemini Slide Engine**: Analyzes images using **Gemini 1.5 Flash** to create 4-8 academic-style slides.
- **Premium UI**: Card-based preview with side-by-side layout (Image-Left | Content-Right).
- **Export to PPTX**: Downloads a slide deck matching the UI design using PptxGenJS.
- **Memories**: History page to store and revisit generated presentations.

## 🚀 How to Run

### 1. Prerequisites
- **Node.js**: (v18+)
- **MongoDB**: (Required for "Memories" persistence, optional)
- **OpenAI API Key**: put it in `server/.env` as `OPENAI_API_KEY=sk-...` (obtain from https://platform.openai.com/account/api-keys).
  The app also supports storing the key in MongoDB and rotating it via the `/admin/key` endpoint.

### 2. Setup Server
1. Go to `/server`
2. Decide where to store your OpenAI API key:
   - **Environment variable**: put `OPENAI_API_KEY=sk-...` in `.env`.
   - **MongoDB Atlas**: if you have `MONGODB_URI` set in `.env`, the server will look at
     the most recent document in the `apikeys` collection. Use the `/admin/key` route
     (protected by `ADMIN_TOKEN` in `.env`) to update the key without restarting.
3. Ensure `.env` is in your `.gitignore` (it is by default now) to avoid leaking keys.
4. Run `npm install` in the server folder and then `node index.js`.

#### Adding a key via the admin route

```sh
curl -X POST http://localhost:5000/admin/key \
     -H "Content-Type: application/json" \
     -H "x-admin-token: $ADMIN_TOKEN" \
     -d '{"apiKey":"sk-..."}'
```

(or use Postman/Atlas itself). The server logs when it starts if no key is found.

### 3. Setup Client
1. Go to `/client`
2. `npm run dev`

### 4. Semantic Validation
Try uploading a picture of a **Ferrari** and enter the topic **"Health Benefits of Carrots"**. The system will block the generation and show an error message like: `"Topic/Image mismatch: The images depict a modern automobile, while the topic relates to agricultural produce."`
> **Demo Mode**: If no API key is configured, the backend returns mock slides automatically so you can still test UI and upload flows.
---
*Note: If you don't have an API key yet, the app runs in **Demo Mode** automatically.*
