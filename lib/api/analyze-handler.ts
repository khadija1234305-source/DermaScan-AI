import { NextRequest, NextResponse } from "next/server";
import { analyzeSkinDiseaseImage } from "@/lib/ai/disease-classifier";
import { ImagePreprocessingError } from "@/lib/ai/image-preprocessing";
import { analyzeSkinLesionImage } from "@/lib/ai/lesion-classifier";
import type { AnalysisModule } from "@/lib/ai/types";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  UploadValidationError,
  validateUploadedImageFile,
} from "@/lib/security/upload-validation";

export async function handleModuleAnalyzeRequest(
  request: NextRequest,
  module: AnalysisModule
): Promise<NextResponse> {
  const clientIp = getClientIp(request.headers);
  const rateLimit = checkRateLimit(`${module}:${clientIp}`);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Please wait before submitting another analysis request.",
        code: "RATE_LIMIT_EXCEEDED",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "X-RateLimit-Limit": String(rateLimit.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        error: "Request body must be valid multipart/form-data containing an 'image' field.",
        code: "INVALID_FORM_DATA",
      },
      { status: 400 }
    );
  }

  try {
    const validatedFile = await validateUploadedImageFile(formData.get("image"));
    const rawNotes = formData.get("notes");
    const userNotes = typeof rawNotes === "string" ? rawNotes.trim().slice(0, 500) : null;

    const result =
      module === "disease"
        ? await analyzeSkinDiseaseImage(validatedFile.buffer, validatedFile.sizeBytes, userNotes)
        : await analyzeSkinLesionImage(validatedFile.buffer, validatedFile.sizeBytes, userNotes);

    console.info(
      `[DermaScan][API] requestId=${result.requestId} module=${module} status=${result.assessmentStatus} nvidiaError=${result.nvidiaAnalysis.errorCode ?? "none"}`
    );

    const status =
      result.assessmentStatus === "api_error"
        ? result.nvidiaAnalysis.errorCode === "RATE_LIMITED"
          ? 429
          : result.nvidiaAnalysis.errorCode === "TIMEOUT"
          ? 504
          : 502
        : 200;

    return NextResponse.json(result, {
      status,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-RateLimit-Limit": String(rateLimit.limit),
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch (error) {
    if (error instanceof UploadValidationError || error instanceof ImagePreprocessingError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
        },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        error: "Unable to process analysis request due to an internal server error.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
