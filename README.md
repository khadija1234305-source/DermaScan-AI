# DermaScan AI — Full-Stack Node.js Educational Dermatology Platform

DermaScan AI is an academic educational research prototype built strictly with **Next.js (App Router), React, TypeScript, Tailwind CSS, Node.js Route Handlers, Zod, Sharp, NVIDIA NIM (server-side), and ONNX Runtime**.

> **Medical Disclaimer:** DermaScan AI is an academic educational research prototype and is **NOT** a medical diagnostic device. It never claims a confirmed diagnosis, never prescribes treatment, never reassures users that a concerning lesion is harmless, and never presents model scores as clinical disease probabilities.

---

## Architecture Highlights

- **100% JavaScript / TypeScript Node.js Backend** (No Python backend, Flask, Django, FastAPI, or Streamlit).
- **Two Independent Classification Modules:**
  - **Module A (`POST /api/analyze/disease`)**: Inflammatory Skin Disease baseline targeting `Acne`, `Eczema`, `Psoriasis`, `Rosacea`, and `Unclassified`.
  - **Module B (`POST /api/analyze/lesion`)**: HAM10000 Dermoscopic Skin Lesion baseline targeting `MEL`, `NV`, `BCC`, `AKIEC`, `BKL`, `DF`, and `VASC` — strictly scoped to magnified dermoscopic imagery.
- **Privacy & Security Hardening:**
  - Zero server-side persistence of uploaded images (in-memory processing only).
  - Automatic EXIF/location metadata stripping via `sharp`.
  - JPEG/PNG/WebP magic-byte verification and 4 MB upload limit.
  - Per-IP sliding-window rate limiting and request timeouts.
  - Server-side-only `NVIDIA_API_KEY` usage inside `lib/ai/nvidia-client.ts`.
- **Scientific Honesty:**
  - NVIDIA general-purpose vision models (`google/gemma-3-12b-it`, verified against `/v1/models`) are used strictly for **pre-inference image quality and domain suitability screening**, never as a medically validated classifier.
  - Dedicated MobileNetV2 ONNX classifiers (`lib/ai/onnx-runner.ts`) report `model_not_loaded` (`HTTP 503` + structured JSON) when weights are absent and never fabricate predictions or random confidence scores.

---

## Project Structure

```text
app/
  page.tsx                    # Home
  about/page.tsx              # Architecture & methodology
  analyze/disease/page.tsx    # Module A workspace
  analyze/lesion/page.tsx     # Module B workspace
  results/page.tsx            # Ephemeral session results view
  library/page.tsx            # Educational Skin Library (12 categories)
  privacy/page.tsx            # Privacy & Medical Safety
  api/
    health/route.ts           # GET /api/health
    analyze/disease/route.ts  # POST /api/analyze/disease
    analyze/lesion/route.ts   # POST /api/analyze/lesion
lib/
  ai/
    types.ts
    model-metadata.ts
    image-preprocessing.ts
    nvidia-client.ts
    onnx-runner.ts
    prediction-validator.ts
    run-analysis-pipeline.ts
    disease-classifier.ts
    lesion-classifier.ts
  api/
    analyze-handler.ts
  security/
    rate-limit.ts
    upload-validation.ts
docs/
  MODEL_TRAINING_AND_EVALUATION.md
```

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure `NVIDIA_API_KEY`:
   ```bash
   cp .env.example .env.local
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
4. Run typecheck, tests, and production build:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

---

## Vercel Deployment Notes

- All API endpoints explicitly declare `export const runtime = "nodejs"`.
- `next.config.ts` marks `sharp` and `onnxruntime-node` in `serverExternalPackages` and excludes non-Linux native binaries from serverless traces.
- For deployments where `.onnx` weights or native binaries exceed Vercel serverless bundle/memory limits, deploy ONNX inference externally and configure `DISEASE_INFERENCE_URL` and `LESION_INFERENCE_URL` in Vercel Project Settings.
