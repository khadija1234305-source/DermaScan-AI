# DermaScan AI — Full-Stack Node.js Skin Detection & Care Web App

DermaScan AI is a full-stack Next.js (Node.js + TypeScript) web application powered by the NVIDIA Vision API (`nvidia/nemotron-3.5-super-vl:free` via OpenRouter or direct NVIDIA NIM). Upload a skin image and optionally describe symptoms (for example, *"my skin is dry and has a patch on it"*) to detect skin conditions and generate personalized skincare solutions.

## Key Features
- **Broad Skin Condition & Skin Type Detection**: Dry Skin / Xerosis, Dry & Flaky Patches, Oily Skin, Acne, Eczema, Psoriasis, Rosacea, Contact Dermatitis, Fungal Infections (Tinea), Seborrheic Dermatitis, Hyperpigmentation, Hives, Folliculitis, Sunburn, Healthy Skin, and Pigmented Lesion screening (`MEL`, `NV`, `BCC`, `AKIEC`, `BKL`, `DF`, `VASC`).
- **Tailored Skincare Care Plans**: Generates visual observations, detected condition & severity, possible differential conditions, step-by-step care solutions, helpful ingredients, things to avoid, and when to consult a dermatologist.
- **Privacy & Security**: In-memory Sharp preprocessing strips EXIF/GPS metadata, validates magic bytes (4 MB max), enforces sliding-window rate limiting, and never persists uploaded images.
- **Resilient NVIDIA Vision Client**: Automatic fallback across verified OpenRouter NVIDIA Vision models so Vercel serverless deployments generate reliable output.

---

## Local Development

```bash
npm install
cp .env.example .env.local   # Set NVIDIA_API_KEY
npm run dev                  # http://localhost:3000
```

Run verification checks:
```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Deploying on Vercel

1. Import this GitHub repository into **Vercel**.
2. In **Vercel Project Settings -> Environment Variables**, add:
   - `NVIDIA_API_KEY` = your OpenRouter (`sk-or-v1-...`) or NVIDIA NIM (`nvapi-...`) key
   - `VISION_API_BASE_URL` = `https://openrouter.ai/api/v1` (or `https://integrate.api.nvidia.com/v1` for direct NIM)
   - `VISION_MODEL` = `nvidia/nemotron-3.5-super-vl:free`
3. Deploy (or **Redeploy** after saving environment variables).

> **Safety Notice:** DermaScan AI provides educational visual screening and general skincare guidance only—it is not a medical diagnostic device. Always consult a board-certified dermatologist for persistent, changing, or concerning skin findings.
