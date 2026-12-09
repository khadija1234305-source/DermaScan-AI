import type { AnalysisModule, ClassDefinition, ModuleMetadata } from "./types";

export const MEDICAL_DISCLAIMER_TEXT =
  "DermaScan AI is an academic educational research prototype and is NOT a medical diagnostic device. " +
  "Outputs generated via the NVIDIA Vision API are educational visual observations only—never a confirmed diagnosis, " +
  "clinical probability, or treatment recommendation. Always consult a board-certified dermatologist or qualified clinician.";

export const DISEASE_CLASSES: ClassDefinition[] = [
  {
    code: "Acne",
    label: "Acne Vulgaris (Educational Category)",
    shortDescription:
      "Common pilosebaceous condition typically featuring comedones, papules, or pustules.",
    educationalOverview:
      "Acne involves follicular hyperkeratinization, sebum production, Cutibacterium acnes colonization, and localized inflammation, commonly across the face, chest, or upper back.",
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
      "Inflammatory, pruritic skin pattern often showing dry, erythematous, or scaly patches.",
    educationalOverview:
      "Eczema (including atopic dermatitis) reflects skin barrier dysfunction and immune-mediated inflammation. Visual appearance varies by stage and skin tone.",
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
      "A dermatologist can confirm plaque patterns, assess nail or joint symptoms, and discuss evidence-based management.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Rosacea",
    label: "Rosacea (Educational Category)",
    shortDescription:
      "Chronic facial inflammatory pattern marked by central redness, flushing, and visible vessels.",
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
    code: "Unable to assess",
    label: "Unable to Assess / Outside Target Categories",
    shortDescription:
      "Image cannot be reliably matched to Acne, Eczema, Psoriasis, or Rosacea.",
    educationalOverview:
      "Visible skin photography encompasses many benign, infectious, inflammatory, and pigmented conditions beyond Acne, Eczema, Psoriasis, and Rosacea, or the photo may lack sufficient visual clarity.",
    typicalVisualFeatures: [
      "Pattern outside the four primary inflammatory categories",
      "Ambiguous, obscured, or non-specific presentation",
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
    label: "MEL — Melanoma (Educational Reference)",
    shortDescription:
      "Malignant melanocytic neoplasm; high clinical priority requiring specialist evaluation.",
    educationalOverview:
      "MEL denotes melanoma in dermatologic lesion taxonomies. Dermoscopic features often include atypical pigment networks, asymmetry, irregular streaks, or blue-white veil.",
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
    label: "NV — Melanocytic Nevi (Educational Reference)",
    shortDescription:
      "Benign proliferations of melanocytes with diverse dermoscopic appearances.",
    educationalOverview:
      "Melanocytic nevi represent benign moles. Automated visual tools cannot replace clinical dermoscopy or exclude melanoma in a real patient.",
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
    label: "BCC — Basal Cell Carcinoma (Educational Reference)",
    shortDescription:
      "Common keratinocyte skin malignancy with characteristic vascular and pigmented cues.",
    educationalOverview:
      "Basal cell carcinoma is a slow-growing, locally invasive skin cancer. Under dermoscopy, classic clues include arborizing telangiectasias, leaf-like areas, and ulceration.",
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
    label: "AKIEC — Actinic Keratoses / Intraepithelial Carcinoma (Educational Reference)",
    shortDescription:
      "Sun-damaged dysplastic keratinocyte lesions including Bowen's disease.",
    educationalOverview:
      "AKIEC groups actinic keratoses (pre-malignant lesions on sun-exposed skin) and intraepithelial carcinoma / Bowen's disease (squamous cell carcinoma in situ).",
    typicalVisualFeatures: [
      "Strawberry-like erythema pattern or follicular openings with scale",
      "Glomerular vessels and yellowish-white surface scales",
    ],
    differentialConsiderations: ["BCC", "BKL (Lichen planus-like keratosis)", "Eczema/psoriasis patch"],
    consultationGuidance:
      "Persistent rough, scaly, or red patches on sun-exposed skin should be evaluated promptly by a dermatologist.",
    urgencyLevel: "prompt_dermatology",
  },
  {
    code: "BKL",
    label: "BKL — Benign Keratosis-like Lesions (Educational Reference)",
    shortDescription:
      "Includes seborrheic keratoses, solar lentigines, and lichen-planus-like keratoses.",
    educationalOverview:
      "BKL encompasses benign epidermal growths that can clinically mimic pigmented melanocytic lesions, making dermoscopic features like milia-like cysts and comedo-like openings informative.",
    typicalVisualFeatures: [
      "Milia-like cysts and comedo-like openings",
      "Fissures, ridges, or cerebriform surface",
      "Sharply demarcated moth-eaten borders in solar lentigines",
    ],
    differentialConsiderations: ["MEL", "NV", "AKIEC"],
    consultationGuidance:
      "Clinical dermoscopy by a physician is essential because pigmented malignancies can mimic benign keratoses.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "DF",
    label: "DF — Dermatofibroma (Educational Reference)",
    shortDescription:
      "Benign fibrous dermal nodule commonly found on the lower extremities.",
    educationalOverview:
      "Dermatofibromas are firm benign dermal proliferations that classically display a central white scar-like patch surrounded by a delicate peripheral pigment network under dermoscopy.",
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
    label: "VASC — Vascular Lesions (Educational Reference)",
    shortDescription:
      "Vascular proliferations including angiomas, angiokeratomas, and pyogenic granulomas.",
    educationalOverview:
      "VASC covers benign and reactive vascular lesions characterized under dermoscopy by well-demarcated red, purple, or bluish-black lacunae separated by fibrous septa.",
    typicalVisualFeatures: [
      "Well-circumscribed red, maroon, or blue-black lacunae",
      "Lack of melanocytic pigment network",
    ],
    differentialConsiderations: ["MEL (Amelanotic/nodular melanoma)", "Hemangioma", "Pyogenic granuloma"],
    consultationGuidance:
      "Rapidly growing, bleeding, or ulcerated red/vascular nodules should be examined promptly to exclude amelanotic melanoma.",
    urgencyLevel: "prompt_dermatology",
  },
];

export function getModuleMetadata(module: AnalysisModule): ModuleMetadata {
  if (module === "disease") {
    return {
      module: "disease",
      displayName: "Module A — Skin Disease Analysis",
      visionProvider: "NVIDIA Vision API (Server-Side Node.js)",
      datasetDomainNote:
        "Educational visual analysis across Acne, Eczema, Psoriasis, Rosacea, and Unable to assess. Not a clinically validated medical classifier.",
      supportedImageDomain: "clinical_skin_photo",
      isClinicallyValidated: false,
      classes: DISEASE_CLASSES,
    };
  }

  return {
    module: "lesion",
    displayName: "Module B — Skin Lesion Analysis (7-Class Taxonomy)",
    visionProvider: "NVIDIA Vision API (Server-Side Node.js)",
    datasetDomainNote:
      "Educational reference covering MEL, NV, BCC, AKIEC, BKL, DF, and VASC. Lesion evaluation clinically requires dermatoscope optics and histopathology; ordinary smartphone photos cannot exclude malignancy.",
    supportedImageDomain: "dermoscopic_only",
    isClinicallyValidated: false,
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
