import { NextRequest } from "next/server";
import { handleModuleAnalyzeRequest } from "@/lib/api/analyze-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 45;

export async function POST(request: NextRequest) {
  return handleModuleAnalyzeRequest(request, "disease");
}
