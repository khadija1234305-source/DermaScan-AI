# DermaScan AI — Model Architecture, Training & Evaluation Specification

## 1. Overview & Scientific Honesty Statement

DermaScan AI defines two strictly independent image classification modules built around a **MobileNetV2** transfer-learning baseline exported to **ONNX** (`opset >= 13`) for server-side execution in Node.js (`onnxruntime-node`) or an external Node/ONNX inference service.

**Current Repository Status:**
- No trained `.onnx` model weights are shipped in this repository.
- Neither module has been clinically validated.
- Until verified weights and evaluation artifacts are supplied, both modules remain in `model_not_loaded` status (`HTTP 503` with structured `assessmentStatus: "model_unavailable"` JSON), and **zero** predictions or confidence scores are fabricated.

---

## 2. Independent Module Specifications

### Module A — Skin Disease Classification
- **Target Classes (Index Order 0..4):**
  1. `Acne`
  2. `Eczema`
  3. `Psoriasis`
  4. `Rosacea`
  5. `Unclassified`
- **Recommended Datasets:** Legally licensed, ethics-reviewed clinical dermatology datasets (e.g., Fitzpatrick17k / SCIN research subsets subject to dataset terms of use), with an explicit `Unclassified` bucket constructed from out-of-target dermatology conditions.
- **Tensor Contract:**
  - Input shape: `[1, 3, 224, 224]` (`float32`, NCHW)
  - Color order: RGB
  - Normalization: `(pixel_uint8 / 127.5) - 1.0` (range `[-1.0, 1.0]`, matching `lib/ai/image-preprocessing.ts`)
  - Output shape: `[1, 5]` logits (or probabilities)

### Module B — HAM10000 Dermoscopic Skin Lesion Classification
- **Dataset:** HAM10000 (*Human Against Machine with 10000 training images*, Tschandl et al., *Scientific Data* 2018).
- **Target Classes (Index Order 0..6):**
  1. `MEL` — Melanoma
  2. `NV` — Melanocytic nevi
  3. `BCC` — Basal cell carcinoma
  4. `AKIEC` — Actinic keratoses & intraepithelial carcinoma / Bowen's disease
  5. `BKL` — Benign keratosis-like lesions
  6. `DF` — Dermatofibroma
  7. `VASC` — Vascular lesions
- **CRITICAL DOMAIN CONSTRAINT:**
  - HAM10000 consists strictly of **dermoscopic images** acquired with dermatoscopes.
  - It MUST NOT be presented or deployed as a model trained for ordinary smartphone skin photographs.
  - `lib/ai/nvidia-client.ts` + `lib/ai/prediction-validator.ts` enforce a pre-inference domain gate that flags non-dermoscopic captures as `unable_to_assess`.
- **Tensor Contract:**
  - Input shape: `[1, 3, 224, 224]` (`float32`, NCHW)
  - Normalization: `(pixel_uint8 / 127.5) - 1.0`
  - Output shape: `[1, 7]` logits

---

## 3. Mandatory HAM10000 Patient / Lesion-Level Split Protocol

HAM10000 (`HAM10000_metadata.csv`) contains multiple dermoscopic photographs of the **same lesion** (`lesion_id`) taken from different angles or magnifications (10,015 images across ~7,470 distinct lesions).

**Naive random image-level splitting causes severe data leakage** and artificially inflated accuracy. Any external training pipeline producing weights for DermaScan AI MUST:

1. Group strictly by `lesion_id` (and patient identifier where available) using `GroupKFold` or `StratifiedGroupKFold` (e.g., 70% train / 15% validation / 15% test).
2. Assert `set(train.lesion_id).isdisjoint(val.lesion_id)` and `set(train.lesion_id).isdisjoint(test.lesion_id)`.
3. Handle severe HAM10000 class imbalance (e.g., `NV` ~67% vs. `DF` ~1.1%) using class-weighted cross-entropy loss or focal loss on the training fold only—never oversampling before splitting.

---

## 4. MobileNetV2 Transfer-Learning Baseline & ONNX Export

External offline training environments (e.g., GPU research workstation) should follow these hyperparameters for compatibility with `lib/ai/image-preprocessing.ts`:

- **Backbone:** `MobileNetV2` (`width_mult=1.0`, ImageNet-1k pretrained weights)
- **Stage 1 (Head Warmup):** Freeze backbone, train global average pooling + dropout (`0.3`) + linear classification head (`AdamW`, `lr=1e-3`).
- **Stage 2 (Fine-Tuning):** Unfreeze top inverted-residual blocks (`AdamW`, `lr=1e-4`, cosine schedule, early stopping on validation **Macro-F1**).
- **Export:** Export to ONNX (`input_names=["input"]`, `output_names=["logits"]`, fixed `[1, 3, 224, 224]` or dynamic batch axis).
- **Verification:** Verify ONNX numerical parity against PyTorch/TF (`max_abs_diff < 1e-5`) and run `npm test` after placing weights.

---

## 5. Evaluation Metrics Template (Pending Execution)

Metrics remain `null` in `lib/ai/model-metadata.ts` until verified offline evaluation on a lesion-disjoint test split is completed and recorded:

| Module | Balanced Accuracy | Macro-F1 | AUROC (OvR) | Calibration (ECE) | Status |
|---|---|---|---|---|---|
| Module A (Disease 5-Class) | `Pending` | `Pending` | `Pending` | `Pending` | Awaiting trained weights |
| Module B (HAM10000 7-Class) | `Pending` | `Pending` | `Pending` | `Pending` | Awaiting trained weights |
