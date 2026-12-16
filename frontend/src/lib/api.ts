import {
  ApiErrorDetail,
  ApiErrorPayload,
  CreatePlanInput,
  DcaCalculationResult,
  DcaInput,
  SavedPlan,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export class ApiClientError extends Error {
  status: number;
  details: ApiErrorDetail[];

  constructor(message: string, status: number, details: ApiErrorDetail[] = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the backend API. Please ensure the Express server is running on port 4000.",
      0
    );
  }

  const body = (await response.json().catch(() => null)) as
    | ({ data?: T } & Partial<ApiErrorPayload>)
    | null;

  if (!response.ok) {
    const message =
      body?.error || `Request failed with status ${response.status}`;
    throw new ApiClientError(message, response.status, body?.details ?? []);
  }

  return (body?.data ?? body) as T;
}

export async function calculateDcaApi(
  input: DcaInput
): Promise<DcaCalculationResult> {
  return requestJson<DcaCalculationResult>("/calculate", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getPlansApi(): Promise<SavedPlan[]> {
  return requestJson<SavedPlan[]>("/plans");
}

export async function getPlanByIdApi(id: string): Promise<SavedPlan> {
  return requestJson<SavedPlan>(`/plans/${encodeURIComponent(id)}`);
}

export async function createPlanApi(
  input: CreatePlanInput
): Promise<SavedPlan> {
  return requestJson<SavedPlan>("/plans", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updatePlanApi(
  id: string,
  input: CreatePlanInput
): Promise<SavedPlan> {
  return requestJson<SavedPlan>(`/plans/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deletePlanApi(id: string): Promise<void> {
  await requestJson<{ message: string; id: string }>(
    `/plans/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
}
