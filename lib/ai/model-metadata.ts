import type { AnalysisModule, ClassDefinition, ModuleMetadata } from "./types";

export const MEDICAL_DISCLAIMER_TEXT =
  "DermaScan AI provides AI-assisted educational dermatology observations and general skincare guidance—it is NOT a medical diagnostic device. " +
  "Never rely solely on automated output for a medical diagnosis or prescription treatment. Always consult a board-certified dermatologist for persistent, changing, or severe skin concerns.";

export const DISEASE_CLASSES: ClassDefinition[] = [
  {
    code: "Dry Skin",
    label: "Dry Skin / Xerosis & Dry Patches",
    shortDescription:
      "Impaired skin moisture barrier showing flakiness, roughness, tightness, or localized dry patches.",
    educationalOverview:
      "Dry skin (xerosis) occurs when the outer stratum corneum loses lipids and water faster than it can replenish them, often leading to rough texture, fine flaking, mild itching, or distinct dry patches.",
    typicalVisualFeatures: [
      "Fine white or grayish flaking and rough, matte surface texture",
      "Localized dry patches with subtle redness or dull skin tone",
      "Fine superficial cracking lines in severe dryness",
    ],
    differentialConsiderations: [
      "Eczema / Atopic dermatitis",
      "Irritant or allergic contact dermatitis",
      "Mild psoriasis or pityriasis alba",
    ],
    careSolutions: [
      "Switch to a gentle, fragrance-free, soap-free hydrating cleanser and use lukewarm (never hot) water.",
      "Apply a rich ceramide or colloidal-oatmeal barrier cream within 2–3 minutes after washing while skin is slightly damp.",
      "Seal stubborn dry patches at night with a thin layer of plain petrolatum or thick barrier balm.",
      "Apply broad-spectrum SPF 30+ sunscreen daily on exposed areas to prevent further barrier stress.",
    ],
    helpfulIngredients: [
      "Ceramides",
      "Hyaluronic Acid",
      "Glycerin",
      "Colloidal Oatmeal",
      "Shea Butter / Squalane",
      "Petrolatum",
    ],
    thingsToAvoid: [
      "Hot showers or prolonged hot water exposure",
      "Harsh foaming sulfates, alcohol toners, and physical scrubs",
      "Fragranced lotions or essential oils on irritated patches",
      "Over-exfoliating with strong AHA/BHA or retinoids until barrier recovers",
    ],
    consultationGuidance:
      "Consult a dermatologist if dry patches become cracked, oozing, intensely itchy, fail to improve after 2–3 weeks of gentle barrier care, or spread rapidly.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Oily Skin",
    label: "Oily / Sebum-Prone Skin",
    shortDescription:
      "Overactive sebaceous glands causing persistent surface shine, enlarged pores, and congestion.",
    educationalOverview:
      "Oily skin results from elevated sebum output across the T-zone (forehead, nose, chin) or cheeks, which can mix with dead skin cells to trigger blackheads, whiteheads, or inflammatory breakouts.",
    typicalVisualFeatures: [
      "Visible glossy sheen across forehead, nose, or cheeks",
      "Prominent or congested follicular pores",
      "Occasional comedones (blackheads/whiteheads) without severe inflammation",
    ],
    differentialConsiderations: [
      "Acne vulgaris",
      "Seborrheic dermatitis",
      "Combination skin with dehydrated surface",
    ],
    careSolutions: [
      "Cleanse twice daily with a gentle, pH-balanced gel cleanser (avoid stripping bar soaps that trigger rebound oiliness).",
      "Use a lightweight, oil-free, non-comedogenic gel moisturizer containing niacinamide to help balance sebum.",
      "Incorporate a gentle 0.5%–2% salicylic acid (BHA) leave-on exfoliant 2–3 evenings per week to keep pores clear.",
      "Finish morning routines with a lightweight matte or fluid broad-spectrum SPF 30+.",
    ],
    helpfulIngredients: [
      "Niacinamide",
      "Salicylic Acid (BHA)",
      "Zinc PCA",
      "Green Tea Extract",
      "Lightweight Hyaluronic Acid",
    ],
    thingsToAvoid: [
      "Over-washing more than twice a day or harsh alcohol astringents",
      "Skipping moisturizer completely (dehydration worsens oiliness)",
      "Heavy comedogenic oils or thick waxes on acne-prone zones",
      "Squeezing or picking congested pores",
    ],
    consultationGuidance:
      "Consult a dermatologist if excess oiliness is accompanied by painful cysts, persistent breakouts, or flaking redness around the nose and eyebrows.",
    urgencyLevel: "informational",
  },
  {
    code: "Acne",
    label: "Acne Vulgaris (Blackheads, Whiteheads & Breakouts)",
    shortDescription:
      "Follicular congestion and inflammation presenting with comedones, papules, or pustules.",
    educationalOverview:
      "Acne develops when hair follicles become clogged with excess sebum and dead keratinocytes, triggering Cutibacterium acnes overgrowth and localized inflammation across the face, chest, or upper back.",
    typicalVisualFeatures: [
      "Open or closed comedones (blackheads or whiteheads)",
      "Erythematous papules, small pustules, or deeper tender nodules",
      "Post-acne dark or red marks in healing areas",
    ],
    differentialConsiderations: ["Rosacea", "Folliculitis", "Perioral dermatitis"],
    careSolutions: [
      "Wash gently twice daily with a mild non-comedogenic cleanser without abrasive scrubbing.",
      "Target clogged pores and bacteria with OTC benzoyl peroxide (2.5%–5% wash or spot care) or salicylic acid (2%), introducing one active at a time.",
      "Consider an OTC adapalene 0.1% gel at night (pea-sized amount) buffered with a lightweight non-comedogenic moisturizer.",
      "Protect healing blemishes with non-comedogenic SPF 30+ daily to reduce post-inflammatory dark spots.",
    ],
    helpfulIngredients: [
      "Salicylic Acid",
      "Benzoyl Peroxide",
      "Adapalene",
      "Niacinamide",
      "Azelaic Acid",
      "Hydrocolloid Patches",
    ],
    thingsToAvoid: [
      "Popping, squeezing, or picking pimples (increases scarring risk)",
      "Layering multiple harsh acids/retinoids at once",
      "Heavy pore-clogging oils or unwashed pillowcases/phone screens",
    ],
    consultationGuidance:
      "Consult a dermatologist promptly if acne is painful, deep/nodular, leaving scars, or not responding after 8–12 weeks of gentle OTC care.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Eczema",
    label: "Eczema / Atopic Dermatitis",
    shortDescription:
      "Inflammatory, itchy skin pattern featuring dry, red/hyperpigmented, scaly, or crusted patches.",
    educationalOverview:
      "Eczema reflects impaired skin barrier integrity and immune hypersensitivity. It commonly causes dry, itchy, inflamed patches on flexural creases, hands, neck, or face, and appearance varies across skin tones.",
    typicalVisualFeatures: [
      "Ill-defined pink, red, or darker hyperpigmented dry patches",
      "Surface scaling, micro-fissures, or scratch marks (excoriations)",
      "Thickened leathery skin (lichenification) in chronic areas",
    ],
    differentialConsiderations: [
      "Contact dermatitis",
      "Psoriasis",
      "Fungal infection (Tinea corporis)",
      "Xerosis (Simple dry skin)",
    ],
    careSolutions: [
      "Cleanse briefly with lukewarm water and a fragrance-free syndet/creamy cleanser.",
      "Apply thick fragrance-free barrier ointments or ceramide creams generously at least twice daily and immediately after bathing.",
      "For mild localized itchy flares, short-term OTC 1% hydrocortisone cream may calm inflammation if appropriate—confirm with a pharmacist or doctor, especially for facial/fold areas.",
      "Wear breathable cotton fabrics and use a cool compress instead of scratching.",
    ],
    helpfulIngredients: [
      "Ceramides",
      "Colloidal Oatmeal",
      "Petrolatum",
      "Glycerin",
      "Panthenol (Vitamin B5)",
    ],
    thingsToAvoid: [
      "Fragrances, essential oils, wool, and harsh laundry detergents",
      "Hot showers and bubble baths",
      "Scratching or rubbing dry patches",
    ],
    consultationGuidance:
      "Seek clinical care for persistent itching, sleep disruption, oozing/yellow crusting (possible bacterial infection), or flares around the eyes.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Psoriasis",
    label: "Psoriasis (Scaly Plaques)",
    shortDescription:
      "Chronic immune-mediated condition forming well-demarcated raised plaques with silvery scale.",
    educationalOverview:
      "Plaque psoriasis accelerates epidermal cell turnover, producing sharply bordered, raised erythematous or violaceous plaques topped with silvery-white scale, commonly on elbows, knees, scalp, and lower back.",
    typicalVisualFeatures: [
      "Sharply demarcated raised plaques with distinct borders",
      "Coarse, adherent silvery-white or grayish scaling",
      "Common distribution on extensor surfaces, scalp, or trunk",
    ],
    differentialConsiderations: [
      "Eczema",
      "Seborrheic dermatitis",
      "Fungal tinea infection",
      "Lichen planus",
    ],
    careSolutions: [
      "Keep plaques softened with thick fragrance-free emollients or ointments daily to reduce flaking and tightness.",
      "Gentle keratolytic moisturizers containing urea or low-strength salicylic acid can help soften thick scale without picking.",
      "Use mild lukewarm bathing and pat skin dry gently instead of rubbing.",
    ],
    helpfulIngredients: [
      "Urea",
      "Salicylic Acid (gentle keratolytic)",
      "Ceramides",
      "Petrolatum",
      "Coal Tar (scalp/body OTC)",
    ],
    thingsToAvoid: [
      "Picking or peeling scales off (triggers Koebner flare response)",
      "Harsh physical loofahs or fragranced body washes",
      "Unmonitored strong steroids on thin skin areas",
    ],
    consultationGuidance:
      "Schedule an evaluation with a board-certified dermatologist to confirm plaque psoriasis, evaluate nails or joint stiffness, and discuss targeted prescription therapies.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Rosacea",
    label: "Rosacea (Facial Redness & Flushing)",
    shortDescription:
      "Chronic central facial redness, flushing sensitivity, visible blood vessels, or small bumps.",
    educationalOverview:
      "Rosacea predominantly affects the central face (cheeks, nose, chin, forehead) with persistent erythema, flushing episodes, visible tiny vessels, and sometimes papules/pustules without blackheads.",
    typicalVisualFeatures: [
      "Symmetrical central facial redness and warmth",
      "Fine visible superficial capillaries (telangiectasias)",
      "Inflamed bumps without classic blackheads/whiteheads",
    ],
    differentialConsiderations: ["Acne vulgaris", "Seborrheic dermatitis", "Contact dermatitis"],
    careSolutions: [
      "Adopt an ultra-gentle, minimal routine with a creamy non-foaming cleanser and lukewarm water.",
      "Soothe redness and barrier sensitivity with niacinamide, azelaic acid (10% OTC), or centella/panthenol moisturizers.",
      "Wear mineral broad-spectrum SPF 30+ (zinc oxide / titanium dioxide) daily, as UV exposure is a top flushing trigger.",
      "Track personal flare triggers such as spicy foods, hot beverages, alcohol, and extreme heat.",
    ],
    helpfulIngredients: [
      "Azelaic Acid",
      "Niacinamide",
      "Zinc Oxide (Mineral SPF)",
      "Centella Asiatica",
      "Ceramides",
    ],
    thingsToAvoid: [
      "Menthol, camphor, witch hazel, eucalyptus, and alcohol toners",
      "Physical facial scrubs, steaming, and hot saunas",
      "High-percentage acids or strong exfoliating peels",
    ],
    consultationGuidance:
      "Consult a dermatologist for persistent facial redness, stinging/burning sensitivity, thickened nasal skin, or dry/gritty eye irritation.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Contact Dermatitis",
    label: "Contact Dermatitis / Allergic or Irritant Rash",
    shortDescription:
      "Localized red, itchy, dry, or bumpy rash triggered by a skincare product, metal, plant, or detergent.",
    educationalOverview:
      "Contact dermatitis arises when skin reacts either to a harsh irritant (soaps, acids, friction) or an allergen (fragrance, nickel, poison ivy, hair dye), often appearing in the exact zone of contact.",
    typicalVisualFeatures: [
      "Well-localized pink/red rash, dry rough patch, or tiny bumps/blisters",
      "Clear boundary matching exposure site (wrist, neck, eyelid, cheek)",
      "Itching, stinging, or mild swelling",
    ],
    differentialConsiderations: ["Eczema", "Hives (Urticaria)", "Fungal infection"],
    careSolutions: [
      "Pause all recently introduced cosmetics, fragranced products, actives, or jewelry touching the area.",
      "Wash the area gently with cool-to-lukewarm water and apply a bland barrier ointment or ceramide cream.",
      "Use cool damp compresses to soothe itching or burning.",
    ],
    helpfulIngredients: ["Colloidal Oatmeal", "Petrolatum", "Ceramides", "Panthenol"],
    thingsToAvoid: [
      "Suspected trigger products, fragrances, nickel jewelry, or harsh detergents",
      "Scratching or applying essential oils/home remedies like lemon or baking soda",
    ],
    consultationGuidance:
      "Seek prompt care if the rash blisters severely, spreads across the face/eyes, shows signs of infection, or fails to clear after removing suspected triggers.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Fungal Infection",
    label: "Superficial Fungal Pattern (Tinea / Ringworm)",
    shortDescription:
      "Annular (ring-like) or scaly patches with a slightly raised active border.",
    educationalOverview:
      "Superficial dermatophyte or yeast infections (such as tinea corporis or tinea versicolor) commonly present as scaly, sometimes ring-shaped patches or discolored spots in warm or moist body folds.",
    typicalVisualFeatures: [
      "Circular or oval scaly patch with a clearer center and raised edge",
      "Fine scaling along the advancing border",
      "Light or dark flat macules in tinea versicolor",
    ],
    differentialConsiderations: ["Eczema (nummular)", "Psoriasis", "Contact dermatitis"],
    careSolutions: [
      "Keep the affected skin clean, cool, and thoroughly dry, especially after sweating or showering.",
      "Avoid sharing towels, clothing, or razors to prevent spread.",
      "Over-the-counter topical antifungal creams (such as clotrimazole or terbinafine) are commonly used for confirmed ringworm—avoid putting steroid creams alone on suspected fungal rashes, as steroids can worsen fungal spread.",
    ],
    helpfulIngredients: [
      "Clotrimazole / Terbinafine (OTC antifungal if confirmed)",
      "Gentle Breathable Fabrics",
    ],
    thingsToAvoid: [
      "Topical hydrocortisone/steroid creams on an undiagnosed ring-shaped rash",
      "Tight synthetic sweaty clothing",
      "Sharing personal towels or bedding",
    ],
    consultationGuidance:
      "Have a clinician or dermatologist examine scaly ring-like or spreading patches before starting treatment, especially on the scalp, nails, or face.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Seborrheic Dermatitis",
    label: "Seborrheic Dermatitis (Flaking & Redness in Oily Zones)",
    shortDescription:
      "Greasy or yellowish-white flaking with redness around eyebrows, nose creases, hairline, or scalp.",
    educationalOverview:
      "Seborrheic dermatitis is a common inflammatory reaction linked to skin oil and Malassezia yeast on sebaceous areas like the scalp, eyebrows, nasal folds, ears, and central chest.",
    typicalVisualFeatures: [
      "Flaky, slightly greasy scales on pink or darkened patches",
      "Classic distribution around nose creases, eyebrows, beard, and hairline",
    ],
    differentialConsiderations: ["Psoriasis", "Dry skin", "Rosacea", "Eczema"],
    careSolutions: [
      "Cleanse affected areas gently with lukewarm water; avoid picking scales.",
      "For scalp/hairline flaking, OTC medicated shampoos containing ketoconazole 1%, zinc pyrithione, or selenium sulfide left on for 3–5 minutes can help.",
      "Pair with a lightweight, fragrance-free non-greasy moisturizer.",
    ],
    helpfulIngredients: [
      "Ketoconazole / Zinc Pyrithione (shampoo/wash)",
      "Niacinamide",
      "Lightweight Squalane / Glycerin",
    ],
    thingsToAvoid: [
      "Heavy olive/coconut oils on seborrheic areas (can feed Malassezia)",
      "Harsh scrubbing or high-alcohol toners",
    ],
    consultationGuidance:
      "Consult a dermatologist if flaking and redness persist, spread, or cause significant itching or hair shedding.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Hyperpigmentation",
    label: "Hyperpigmentation / Dark Spots & Uneven Tone",
    shortDescription:
      "Localized darker patches or post-inflammatory marks following sun exposure or breakouts.",
    educationalOverview:
      "Hyperpigmentation occurs when localized melanocytes produce excess melanin, commonly triggered by UV exposure, acne healing (PIH), melasma, or friction.",
    typicalVisualFeatures: [
      "Flat tan, brown, or gray-brown patches or discrete spots",
      "Symmetrical patches on cheeks/forehead or marks at prior blemish sites",
    ],
    differentialConsiderations: ["Melasma", "Post-inflammatory hyperpigmentation", "Solar lentigo", "Pigmented lesion (rule out atypia)"],
    careSolutions: [
      "Apply broad-spectrum SPF 30–50 sunscreen (ideally tinted with iron oxides) every morning and reapply outdoors—UV protection is essential to stop spots from darkening.",
      "Use gentle brightening actives such as vitamin C, niacinamide, azelaic acid, or licorice root extract consistently.",
      "Avoid picking blemishes or irritating the skin, which worsens post-inflammatory pigmentation.",
    ],
    helpfulIngredients: [
      "Broad-Spectrum SPF 30–50",
      "Niacinamide",
      "Vitamin C",
      "Azelaic Acid",
      "Alpha Arbutin",
    ],
    thingsToAvoid: [
      "Unprotected sun or tanning bed exposure",
      "Unregulated bleaching creams or harsh DIY acid peels",
      "Picking scabs or acne spots",
    ],
    consultationGuidance:
      "Any dark spot that is asymmetric, changing shape/size/color, multi-colored, or bleeding should be checked promptly in person by a dermatologist.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Hives",
    label: "Hives / Urticaria (Raised Welts)",
    shortDescription:
      "Raised, itchy, transient pink or skin-colored wheals that shift location over hours.",
    educationalOverview:
      "Urticaria (hives) involves superficial histamine release causing raised, pruritic wheals. Individual hives often fade within 24 hours while new ones may appear elsewhere.",
    typicalVisualFeatures: [
      "Well-demarcated raised edematous wheals/plaques",
      "Surrounding flare redness and intense itch",
    ],
    differentialConsiderations: ["Contact dermatitis", "Insect bites", "Viral rash"],
    careSolutions: [
      "Apply cool compresses and wear loose, soft cotton clothing.",
      "Avoid hot showers, tight waistbands, and scratching.",
      "Non-drowsy OTC antihistamines are commonly used for mild uncomplicated hives—check with a doctor or pharmacist first.",
    ],
    helpfulIngredients: ["Cool Compress", "Colloidal Oatmeal", "Calamine"],
    thingsToAvoid: ["Hot water", "Scratching", "Known food/medication/environmental triggers"],
    consultationGuidance:
      "SEEK IMMEDIATE EMERGENCY MEDICAL CARE if hives occur with lip/tongue/throat swelling, trouble breathing, wheezing, or dizziness. See a doctor if hives last more than a few days.",
    urgencyLevel: "prompt_dermatology",
  },
  {
    code: "Folliculitis",
    label: "Folliculitis / Razor & Friction Bumps",
    shortDescription:
      "Small red bumps or tiny white-headed pustules centered around individual hair follicles.",
    educationalOverview:
      "Folliculitis is inflammation or mild infection of hair follicles, frequently triggered by friction, tight clothing, shaving, sweating, or occlusive products.",
    typicalVisualFeatures: [
      "Clustered small red papules or pinpoint pustules pierced by hairs",
      "Common on beard area, scalp, thighs, chest, or underarms",
    ],
    differentialConsiderations: ["Acne", "Keratosis pilaris", "Contact dermatitis"],
    careSolutions: [
      "Wear loose breathable clothing and shower promptly after sweating.",
      "Use a gentle antimicrobial wash (such as mild benzoyl peroxide) and warm damp compresses on tender bumps.",
      "Shave in the direction of hair growth with a clean single-blade or sharp razor and soothing shave gel.",
    ],
    helpfulIngredients: ["Benzoyl Peroxide Wash", "Salicylic Acid", "Aloe / Panthenol"],
    thingsToAvoid: ["Dry shaving or dull razors", "Tight sweaty gym clothes", "Squeezing bumps"],
    consultationGuidance:
      "Consult a clinician if bumps spread, become warm/painful boils, develop fever, or keep recurring.",
    urgencyLevel: "routine_dermatology",
  },
  {
    code: "Sunburn",
    label: "Sunburn / UV Skin Irritation",
    shortDescription:
      "Acute redness, warmth, tenderness, and later peeling after UV light exposure.",
    educationalOverview:
      "Sunburn is acute UV-induced skin inflammation causing erythema, warmth, tightness, and barrier damage.",
    typicalVisualFeatures: [
      "Uniform redness matching sun-exposed areas",
      "Warmth, tenderness, or subsequent dry peeling",
    ],
    differentialConsiderations: ["Photosensitivity reaction", "Contact dermatitis", "Rosacea flare"],
    careSolutions: [
      "Cool the skin with cool damp compresses or brief cool showers.",
      "Apply soothing, fragrance-free aloe vera or ceramide/soy moisturizer while skin is damp.",
      "Stay well hydrated and strictly protect healing skin from further sun exposure.",
    ],
    helpfulIngredients: ["Aloe Vera (fragrance-free)", "Glycerin", "Ceramides", "Panthenol"],
    thingsToAvoid: ["Further sun exposure", "Peeling or popping blisters", "Benzocaine or heavy petroleum ointments while skin is acutely hot"],
    consultationGuidance:
      "Seek medical care for widespread blistering, severe pain, fever, chills, nausea, or dizziness.",
    urgencyLevel: "prompt_dermatology",
  },
  {
    code: "Healthy Skin",
    label: "Healthy / Normal Appearing Skin",
    shortDescription:
      "Even skin tone and intact barrier without prominent inflammatory lesions or dry/scaly patches.",
    educationalOverview:
      "Visible skin appears balanced with no obvious acute rash, pustular breakout, or severe barrier disruption.",
    typicalVisualFeatures: [
      "Balanced surface texture without heavy flaking or excess oil buildup",
      "Absence of prominent inflamed plaques, pustules, or suspicious lesions",
    ],
    differentialConsiderations: ["Early mild dryness or sensitivity not visible on camera"],
    careSolutions: [
      "Maintain a simple daily routine: gentle pH-balanced cleanser, lightweight moisturizer suited to your comfort, and broad-spectrum SPF 30+ every morning.",
      "Reassess if you notice new itching, dryness, patches, or changing spots.",
    ],
    helpfulIngredients: ["Broad-Spectrum SPF 30+", "Glycerin", "Ceramides", "Niacinamide"],
    thingsToAvoid: ["Over-exfoliating healthy skin with unnecessary harsh acids", "Skipping daily sun protection"],
    consultationGuidance:
      "Continue routine annual skin checks with a dermatologist if you have many moles or a history of sunburns.",
    urgencyLevel: "informational",
  },
  {
    code: "Unable to assess",
    label: "Unable to Assess / Unclear or Non-Skin Image",
    shortDescription:
      "The uploaded image does not clearly show human skin or lacks enough visual detail to assess.",
    educationalOverview:
      "Automated visual screening needs a clear, focused, evenly lit photograph of the skin area to identify visible texture, tone, dryness, patches, or blemishes reliably.",
    typicalVisualFeatures: [
      "Non-skin subject, severe blur, heavy shadow, or obscured frame",
    ],
    differentialConsiderations: [
      "Retake photo in bright indirect daylight focused cleanly on the skin area",
    ],
    careSolutions: [
      "Take a new close-up photo in natural or bright indoor lighting (avoid flash glare).",
      "Keep the camera 15–25 cm away and tap to focus directly on the skin patch or concern.",
      "Add a brief note describing symptoms (for example: itchy, dry, flaky, burning, or how long it has been there).",
    ],
    helpfulIngredients: ["Gentle Fragrance-Free Cleanser", "Plain Moisturizer (if skin feels dry)"],
    thingsToAvoid: ["Dim lighting or extreme flash glare", "Uploading heavily filtered photos"],
    consultationGuidance:
      "If you have a changing, painful, or persistent skin concern, arrange an in-person evaluation with a healthcare professional.",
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
    careSolutions: [
      "Do not attempt to treat, burn, or scrape a suspicious pigmented mole at home.",
      "Protect the area from UV exposure and document any changes in size, shape, or color for your doctor.",
    ],
    helpfulIngredients: ["Broad-Spectrum SPF 30–50 around skin", "In-Person Dermoscopy"],
    thingsToAvoid: ["Home mole-removal creams or acids", "Ignoring evolving or multi-colored spots"],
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
    careSolutions: [
      "Monitor moles periodically using the ABCDE rule (Asymmetry, Border, Color, Diameter, Evolving).",
      "Wear daily broad-spectrum sunscreen to minimize UV-driven pigment changes.",
    ],
    helpfulIngredients: ["Broad-Spectrum SPF 30+", "Routine Skin Self-Checks"],
    thingsToAvoid: ["At-home mole removal", "Unprotected UV tanning"],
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
    careSolutions: [
      "Keep any crusting or easily bleeding spot clean and protected; avoid picking.",
      "Book a dermatologist visit promptly for clinical dermoscopy and biopsy evaluation.",
    ],
    helpfulIngredients: ["Gentle Petrolatum Protection if crusted", "Daily Broad-Spectrum SPF"],
    thingsToAvoid: ["Delaying evaluation of a non-healing sore", "Picking scabs"],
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
    careSolutions: [
      "Apply daily broad-spectrum SPF 30–50 and wear sun-protective hats/clothing.",
      "Do not scrub rough sun-damaged spots; have them examined by a dermatologist.",
    ],
    helpfulIngredients: ["Broad-Spectrum SPF 50", "Gentle Fragrance-Free Moisturizer"],
    thingsToAvoid: ["Harsh abrasion", "Midday unprotected UV exposure"],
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
    careSolutions: [
      "Keep irritated raised spots soft with bland fragrance-free moisturizer and avoid friction from clothing.",
      "Have a clinician confirm before assuming any dark or stuck-on growth is benign.",
    ],
    helpfulIngredients: ["Gentle Emollients", "Broad-Spectrum SPF"],
    thingsToAvoid: ["Picking or cutting off raised growths", "Caustic OTC wart/mole removers"],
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
    careSolutions: [
      "Avoid nicking raised nodules when shaving; monitor for growth or pain.",
    ],
    helpfulIngredients: ["Gentle Shaving Care", "Moisturizer"],
    thingsToAvoid: ["Squeezing or cutting the nodule"],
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
    careSolutions: [
      "Protect raised red spots from friction or trauma to avoid bleeding.",
    ],
    helpfulIngredients: ["Gentle Cleansing", "Protective Bandage if rubbed"],
    thingsToAvoid: ["Scratching or picking vascular spots"],
    consultationGuidance:
      "Rapidly growing, bleeding, or ulcerated red/vascular nodules should be examined promptly to exclude amelanotic melanoma.",
    urgencyLevel: "prompt_dermatology",
  },
];

export function getModuleMetadata(module: AnalysisModule): ModuleMetadata {
  if (module === "disease") {
    return {
      module: "disease",
      displayName: "Comprehensive Skin & Disease Analysis",
      visionProvider: "NVIDIA Vision API (Server-Side Node.js)",
      datasetDomainNote:
        "Comprehensive educational visual screening across all common skin conditions and skin types (Dry Skin, Dry Patches, Oily Skin, Acne, Eczema, Psoriasis, Rosacea, Fungal Infections, Contact Dermatitis, Hyperpigmentation, Hives, Healthy Skin, and more) with personalized care solutions.",
      supportedImageDomain: "clinical_skin_photo",
      isClinicallyValidated: false,
      classes: DISEASE_CLASSES,
    };
  }

  return {
    module: "lesion",
    displayName: "Skin Lesion & Mole Analysis (7-Class Reference)",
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
  const normalized = code.trim().toLowerCase();
  const exact = classes.find((c) => c.code.toLowerCase() === normalized);
  if (exact) return exact;

  // Helpful fuzzy alias matching for broad detected conditions
  if (module === "disease") {
    if (normalized.includes("dry") || normalized.includes("xerosis") || normalized.includes("flak")) {
      return classes.find((c) => c.code === "Dry Skin") ?? null;
    }
    if (normalized.includes("oily") || normalized.includes("sebum") || normalized.includes("shiny")) {
      return classes.find((c) => c.code === "Oily Skin") ?? null;
    }
    if (normalized.includes("acne") || normalized.includes("pimple") || normalized.includes("comedone")) {
      return classes.find((c) => c.code === "Acne") ?? null;
    }
    if (normalized.includes("eczema") || normalized.includes("atopic")) {
      return classes.find((c) => c.code === "Eczema") ?? null;
    }
    if (normalized.includes("psoriasis")) {
      return classes.find((c) => c.code === "Psoriasis") ?? null;
    }
    if (normalized.includes("rosacea")) {
      return classes.find((c) => c.code === "Rosacea") ?? null;
    }
    if (normalized.includes("contact") || normalized.includes("allergic") || normalized.includes("irritant")) {
      return classes.find((c) => c.code === "Contact Dermatitis") ?? null;
    }
    if (normalized.includes("fung") || normalized.includes("tinea") || normalized.includes("ringworm")) {
      return classes.find((c) => c.code === "Fungal Infection") ?? null;
    }
    if (normalized.includes("seborrheic")) {
      return classes.find((c) => c.code === "Seborrheic Dermatitis") ?? null;
    }
    if (normalized.includes("hyperpigment") || normalized.includes("melasma") || normalized.includes("dark spot")) {
      return classes.find((c) => c.code === "Hyperpigmentation") ?? null;
    }
    if (normalized.includes("hive") || normalized.includes("urticaria")) {
      return classes.find((c) => c.code === "Hives") ?? null;
    }
    if (normalized.includes("follicul")) {
      return classes.find((c) => c.code === "Folliculitis") ?? null;
    }
    if (normalized.includes("sunburn")) {
      return classes.find((c) => c.code === "Sunburn") ?? null;
    }
    if (normalized.includes("healthy") || normalized.includes("normal") || normalized.includes("clear")) {
      return classes.find((c) => c.code === "Healthy Skin") ?? null;
    }
  }

  return null;
}
