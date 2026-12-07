import { NextResponse } from "next/server";
import { getDiseaseModuleMetadata } from "@/lib/ai/disease-classifier";
import { getLesionModuleMetadata } from "@/lib/ai/lesion-classifier";
import { checkNvidiaHealth } from "@/lib/ai/nvidia-client";
import { getModuleAvailability } from "@/lib/ai/onnx-runner";
import { getMaxUploadBytes } from "@/lib/security/upload-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

export async function GET() {
  const [nvidia, diseaseAvailability, lesionAvailability] = await Promise.all([
    checkNvidiaHealth(),
    Promise.resolve(getModuleAvailability("disease")),
    Promise.resolve(getModuleAvailability("lesion")),
  ]);

  const diseaseMetadata = getDiseaseModuleMetadata();
  const lesionMetadata = getLesionModuleMetadata();

  return NextResponse.json(
    {
      service: "DermaScan AI",
      status: "ok",
      timestamp: new Date().toISOString(),
      runtime: {
        platform: "node",
        nodeVersion: process.version,
        maxUploadBytes: getMaxUploadBytes(),
        imagePersistence: "disabled (zero-retention in-memory processing)",
      },
      nvidiaApi: {
        configured: nvidia.configured,
        keyFormatValid: nvidia.keyFormatValid,
        reachable: nvidia.reachable,
        screeningModel: nvidia.selectedScreeningModel,
        screeningModelAvailable: nvidia.selectedModelAvailable,
        availableModelsCount: nvidia.availableModelsCount,
        purpose: "Pre-inference image quality & domain suitability screening only",
        error: nvidia.error,
      },
      modules: {
        disease: {
          ready: diseaseAvailability.ready,
          status: diseaseAvailability.status,
          details: diseaseAvailability.details,
          architecture: diseaseMetadata.architecture,
          classes: diseaseMetadata.classes.map((c) => c.code),
          clinicallyValidated: diseaseMetadata.isClinicallyValidated,
        },
        lesion: {
          ready: lesionAvailability.ready,
          status: lesionAvailability.status,
          details: lesionAvailability.details,
          architecture: lesionMetadata.architecture,
          dataset: lesionMetadata.datasetName,
          supportedDomain: lesionMetadata.supportedImageDomain,
          classes: lesionMetadata.classes.map((c) => c.code),
          clinicallyValidated: lesionMetadata.isClinicallyValidated,
        },
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
