import type { AnalysisModule, ClassDefinition, ClassifierModelMetadata } from "./types";

export const MEDICAL_DISCLAIMER_TEXT =
  "DermaScan AI is an academic educational research prototype and is NOT a medical diagnostic device. " +
  "Outputs are never a confirmed medical diagnosis, do not represent clinical disease probability, and must not be used to prescribe treatment or delay seeking evaluation from a board-certified dermatologist or qualified healthcare professional.";

export const DISEASE_CLASSES: ClassDefinition[] = [
  {
    code: "Acne",
    label: "Acne Vulgaris (Educational Category)",
    shortDescription:
      "Common pilosebaceous unit condition typically featuring comedones, papules, or pustules.",
    educationalOverview:
      "Acne involves follicular hyperkeratinization, sebum production, Cutibacterium acnes colonization, and localized inflammation. In educational datasets, it is often represented across facial, chest, or back skin regions.",
    typicalVisualFeatures: [
      "Open or closed comedones (blackheads or whiteheads)",
      "Erythematous papules or small pustules",
      "Predominantly distributed across sebaceous areas (face, upper back, chest)",
    ],
    differentialConsiderations: ["Rosacea", "Folliculitis", "Perioral dermatitis"],
    consultationGuidance:
      "Consult a dermatologist or primary care clinician if lesions are painful, nodular, scarring, persistent, or causing distress.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Eczema",
    label: "Eczema / Atopic Dermatitis (Educational Category)",
    shortDescription:
      "Inflammatory, pruritic skin pattern often showing dry, erythematous, or scaly plaques.",
    educationalOverview:
      "Eczema (including atopic dermatitis) reflects skin barrier dysfunction and immune-mediated inflammation. Visual appearance varies by stage (acute weeping/crusting vs. chronic lichenification) and skin tone.",
    typicalVisualFeatures: [
      "Ill-defined erythematous or hyperpigmented patches and plaques",
      "Surface scaling, dryness, or excoriations",
      "Commonly seen in flexural creases, hands, or neck",
    ],
    differentialConsiderations: ["Psoriasis", "Allergic contact dermatitis", "Tinea corporis"],
    consultationGuidance:
      "Seek professional clinical evaluation for persistent itching, signs of secondary infection (oozing, honey-colored crusting, warmth), or widespread flares.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Psoriasis",
    label: "Psoriasis (Educational Category)",
    shortDescription:
      "Chronic immune-mediated condition classically forming well-demarcated scaly plaques.",
    educationalOverview:
      "Plaque psoriasis is characterized by accelerated epidermal turnover leading to sharply bordered, raised plaques with silvery-white or grayish scale, frequently over extensor surfaces.",
    typicalVisualFeatures: [
      "Well-demarcated erythematous or violaceous plaques",
      "Coarse, adherent silvery or micaceous scale",
      "Typical extensor distribution (elbows, knees, scalp, lower back)",
    ],
    differentialConsiderations: ["Eczema", "Seborrheic dermatitis", "Lichen planus"],
    consultationGuidance:
      "A dermatologist can confirm plaque patterns, assess nail or joint symptoms (psoriatic arthritis), and discuss evidence-based management.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Rosacea",
    label: "Rosacea (Educational Category)",
    shortDescription:
      "Chronic facial inflammatory pattern marked by central redness, flushing, and telangiectasias.",
    educationalOverview:
      "Rosacea predominantly affects the central face (cheeks, nose, chin, forehead) and may present with persistent erythema, visible superficial vessels, or papulopustular lesions without comedones.",
    typicalVisualFeatures: [
      "Central facial erythema and flushing",
      "Fine visible blood vessels (telangiectasias)",
      "Absence of classic comedones compared with acne",
    ],
    differentialConsiderations: ["Acne", "Seborrheic dermatitis", "Lupus malar rash"],
    consultationGuidance:
      "Consult a dermatologist for persistent facial redness, stinging/burning sensitivity, or ocular symptoms (dry, irritated eyes).",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Unclassified",
    label: "Unclassified / Outside Target Categories",
    shortDescription:
      "Skin presentation that does not match the four primary educational inflammatory categories.",
    educationalOverview:
      "General skin photography encompasses hundreds of benign, infectious, inflammatory, and pigmented conditions beyond Acne, Eczema, Psoriasis, and Rosacea. An Unclassified output indicates the pattern lies outside those four narrow classes.",
    typicalVisualFeatures: [
      "Morphology inconsistent with the four target inflammatory categories",
      "Mixed, atypical, or non-specific presentation",
    ],
    differentialConsiderations: [
      "Contact dermatitis",
      "Fungal or viral skin infections",
      "Pigmented or vascular lesions requiring in-person exam",
    ],
    consultationGuidance:
      "If you have a new, changing, symptomatic, or concerning skin finding, arrange an in-person evaluation with a healthcare professional.",
    urgencyLevel: "routine_dermatology",
  },
];

export const LESION_CLASSES: ClassDefinition[] = [
  {
    code: "MEL",
    label: "MEL — Melanoma (HAM10000 Class)",
    shortDescription:
      "Malignant melanocytic neoplasm; high clinical priority requiring specialist evaluation.",
    educationalOverview:
      "In the HAM10000 dermoscopy dataset, MEL denotes melanoma cases confirmed predominantly by histopathology. Dermoscopic features often include atypical pigment networks, asymmetry, irregular streaks, or blue-white veil.",
    typicalVisualFeatures: [
      "Asymmetric architecture and multiple colors under dermoscopy",
      "Atypical or irregular pigment network and streaks",
      "Blue-white structures or regression areas",
    ],
    differentialConsiderations: ["NV (Atypical/dysplastic nevus)", "BKL", "Pigmented BCC"],
    consultationGuidance:
      "Any suspicious, changing, asymmetric, or multi-colored pigmented lesion requires prompt in-person evaluation and dermoscopy by a board-certified dermatologist.",
    urgencyLevel: "prompt_dermatology",
  },
  {
    code: "NV",
    label: "NV — Melanocytic Nevi (HAM10000 Class)",
    shortDescription:
      "Benign proliferations of melanocytes with diverse dermoscopic appearances.",
    educationalOverview:
      "Melanocytic nevi represent the largest class in HAM10000. Although nevi are benign moles, automated models cannot replace clinical dermoscopy or exclude melanoma in a real patient.",
    typicalVisualFeatures: [
      "Symmetric shape and uniform pigment network or globular pattern",
      "Regular borders in classic benign variants",
    ],
    differentialConsiderations: ["MEL (Early melanoma)", "BKL (Solar lentigo / seborrheic keratosis)"],
    consultationGuidance:
      "Never rely on an educational tool to assume a mole is harmless. Seek clinical review for any lesion showing evolution, asymmetry, irregular borders, color variation, or bleeding.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "BCC",
    label: "BCC — Basal Cell Carcinoma (HAM10000 Class)",
    shortDescription:
      "Common keratinocyte skin malignancy with characteristic vascular and pigmented dermoscopic cues.",
    educationalOverview:
      "Basal cell carcinoma is a slow-growing but locally invasive skin cancer. Under dermoscopy, classic clues include arborizing telangiectasias, leaf-like areas, and ulceration.",
    typicalVisualFeatures: [
      "Arborizing (branching) blood vessels",
      "Maple leaf-like areas, spoke-wheel structures, or blue-gray ovoid nests",
      "Pearly or translucent border or central erosion",
    ],
    differentialConsiderations: ["MEL", "AKIEC", "Intradermal nevus"],
    consultationGuidance:
      "Non-healing sores, pearly nodules, or lesions that bleed easily warrant prompt dermatologic examination and biopsy assessment.",
    urgencyLevel: "prompt_dermatology",
  },
  {
    code: "AKIEC",
    label: "AKIEC — Actinic Keratoses / Intraepithelial Carcinoma (HAM10000 Class)",
    shortDescription:
      "Sun-damaged dysplastic keratinocyte lesions including Bowen's disease.",
    educationalOverview:
      "In HAM10000, AKIEC groups actinic keratoses (pre-malignant lesions on chronically sun-exposed skin) and intraepithelial carcinoma / Bowen's disease (squamous cell carcinoma in situ).",
    typicalVisualFeatures: [
      "Strawberry-like erythema pattern or follicular openings with scale",
      "Glomerular vessels and yellowish-white surface scales",
    ],
    differentialConsiderations: ["BCC", "BKL (Lichen planus-like keratosis)", "Eczema/psoriasis patch"],
    consultationGuidance:
      "Persistent rough, scaly, or red patches on sun-exposed skin should be evaluated promptly by a dermatologist to rule out squamous dysplasia or invasive disease.",
    urgencyLevel: "prompt_dermatology",
  },
  {
    code: "BKL",
    label: "BKL — Benign Keratosis-like Lesions (HAM10000 Class)",
    shortDescription:
      "Includes seborrheic keratoses, solar lentigines, and lichen-planus-like keratoses.",
    educationalOverview:
      "BKL in HAM10000 encompasses benign epidermal growths that can clinically mimic pigmented melanocytic lesions, making dermoscopic features like milia-like cysts and comedo-like openings informative.",
    typicalVisualFeatures: [
      "Milia-like cysts and comedo-like openings",
      "Fissures, ridges, or cerebriform ('brain-like') surface",
      "Sharply demarcated moth-eaten borders in solar lentigines",
    ],
    differentialConsiderations: ["MEL", "NV", "AKIEC"],
    consultationGuidance:
      "Even when lesions appear keratosis-like, clinical dermoscopy by a physician is essential because pigmented malignancies can mimic benign keratoses.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "DF",
    label: "DF — Dermatofibroma (HAM10000 Class)",
    shortDescription:
      "Benign fibrous dermal nodule commonly found on the lower extremities.",
    educationalOverview:
      "Dermatofibromas are firm benign dermal proliferations. Under dermoscopy they classically display a central white scar-like patch surrounded by a delicate peripheral pigment network.",
    typicalVisualFeatures: [
      "Central white scar-like patch",
      "Delicate peripheral reticular pigment network",
    ],
    differentialConsiderations: ["NV", "MEL (Amelanotic or nodular)", "BCC"],
    consultationGuidance:
      "Have any firm, changing, painful, or newly appearing nodule evaluated in person by a qualified clinician.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "VASC",
    label: "VASC — Vascular Lesions (HAM10000 Class)",
    shortDescription:
      "Vascular proliferations in HAM10000 including angiomas, angiokeratomas, and pyogenic granulomas.",
    educationalOverview:
      "VASC covers benign and reactive vascular lesions characterized under dermoscopy by well-demarcated red, purple, or bluish-black lacunae separated by fibrous septa.",
    typicalVisualFeatures: [
      "Well-circumscribed red, maroon, or blue-black lacunae",
      "Lack of melanocytic pigment network",
    ],
    differentialConsiderations: ["MEL (Amelanotic/nodular melanoma)", "Hemangioma", "Pyogenic granuloma"],
    consultationGuidance:
      "Rapidly growing, bleeding, or ulcerated red/vascular nodules (such as pyogenic granuloma mimics) should be examined promptly to exclude amelanotic melanoma.",
    urgencyLevel: "prompt_dermatology",
  },
];

export function getModelMetadata(
  module: AnalysisModule,
  trainingStatus: ClassifierModelMetadata["trainingStatus"] = "awaiting_trained_weights"
): ClassifierModelMetadata {
  if (module === "disease") {
    return {
      module: "disease",
      displayName: "Module A — Inflammatory Skin Disease Baseline (MobileNetV2)",
      architecture: "MobileNetV2 (ImageNet Transfer-Learning Baseline)",
      inputShape: [1, 3, 224, 224],
      tensorLayout: "NCHW",
      normalization: "mobilenet_v2_minus1_to_1",
      datasetName: "Curated Multi-Class Clinical Dermatology Dataset (5-Class Schema)",
      datasetCitation:
        "Designed for legally licensed clinical dermatology photography subsets (e.g., Fitzpatrick17k / SCIN research governance) mapped to Acne, Eczema, Psoriasis, Rosacea, and Unclassified.",
      datasetDomainNote:
        "Intended for educational evaluation on visible skin condition photography; not clinically validated across all Fitzpatrick skin types or imaging hardware.",
      supportedImageDomain: "clinical_skin_photo",
      isClinicallyValidated: false,
      trainingStatus,
      evaluationMetrics: {
        validationProtocol:
          "Stratified patient-disjoint holdout split + external lighting stress evaluation (pending trained ONNX weights)",
        macroF1: null,
        balancedAccuracy: null,
        notes:
          "No trained ONNX weights are shipped in the repository; metrics remain null until verified evaluation artifacts are generated.",
      },
      classes: DISEASE_CLASSES,
    };
  }

  return {
    module: "lesion",
    displayName: "Module B — HAM10000 Dermoscopic Lesion Baseline (MobileNetV2)",
    architecture: "MobileNetV2 (ImageNet Transfer-Learning Baseline, 7-Class Head)",
    inputShape: [1, 3, 224, 224],
    tensorLayout: "NCHW",
    normalization: "mobilenet_v2_minus1_to_1",
    datasetName: "HAM10000 ('Human Against Machine with 10000 training images')",
    datasetCitation:
      "Tschandl, P., Rosendahl, C. & Kittler, H. The HAM10000 dataset, a large collection of multi-source dermatoscopic images of common pigmented skin lesions. Sci Data 5, 180161 (2018).",
    datasetDomainNote:
      "CRITICAL DOMAIN CONSTRAINT: HAM10000 consists strictly of dermoscopic images acquired via dermatoscopes. It MUST NOT be presented or used as a model trained for ordinary smartphone skin photographs.",
    supportedImageDomain: "dermoscopic_only",
    isClinicallyValidated: false,
    trainingStatus,
    evaluationMetrics: {
      validationProtocol:
        "Lesion-ID / patient-grouped cross-validation (GroupKFold on lesion_id) preventing duplicate-view leakage across train/val/test splits",
      macroF1: null,
      balancedAccuracy: null,
      notes:
        "HAM10000 dataset images and trained weights are excluded from GitHub per licensing and repository size constraints; metrics remain null until trained and evaluated.",
    },
    classes: LESION_CLASSES,
  };
}

export function getClassDefinition(
  module: AnalysisModule,
  code: string
): ClassDefinition | null {
  const classes = module === "disease" ? DISEASE_CLASSES : LESION_CLASSES;
  return classes.find((c) => c.code.toLowerCase() === code.toLowerCase()) ?? null;
}
