# DermaScan AI — Model Artifacts Directory

Trained `.onnx` model binaries are excluded from Git via `.gitignore` so oversized weights and dataset-derived artifacts are never committed to GitHub.

## Expected Local Model Paths

- **Module A (Skin Disease — 5 classes: `Acne`, `Eczema`, `Psoriasis`, `Rosacea`, `Unclassified`)**
  - Path: `./models/disease-mobilenetv2.onnx` (or `DISEASE_MODEL_PATH`)
  - Input: `float32[1, 3, 224, 224]` (NCHW, normalized to `[-1, 1]`)
  - Output: `float32[1, 5]`

- **Module B (HAM10000 Skin Lesion — 7 classes: `MEL`, `NV`, `BCC`, `AKIEC`, `BKL`, `DF`, `VASC`)**
  - Path: `./models/lesion-ham10000-mobilenetv2.onnx` (or `LESION_MODEL_PATH`)
  - Input: `float32[1, 3, 224, 224]` (NCHW, normalized to `[-1, 1]`)
  - Output: `float32[1, 7]`

## Vercel Serverless Deployment Note

If deploying to Vercel where `onnxruntime-node` + `.onnx` weights exceed serverless bundle limits, host the ONNX runtime on an external inference service and set `DISEASE_INFERENCE_URL` and `LESION_INFERENCE_URL` in Vercel environment variables.

When neither local `.onnx` files nor external inference endpoints are configured, DermaScan AI honestly reports `model_not_loaded` and never generates fabricated predictions.
