import type {
  AssignedTeam,
  Challenge,
  EventWindow,
  Participant,
  PasswordGrant,
  Purpose,
  Team,
  TeamPage,
  ApiErrorBody,
} from "@/shared/contracts";
export type {
  AssignedTeam,
  Challenge,
  EventWindow,
  Participant,
  Purpose,
  Team,
} from "@/shared/contracts";
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}
const origin = process.env.NEXT_PUBLIC_API_ORIGIN?.replace(/\/$/, "");
async function request<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
  notifySessionExpiry = true,
): Promise<T> {
  if (!origin)
    throw new ApiError(
      "UNAVAILABLE",
      "Participant access is unavailable. Please try again later.",
    );
  let response: Response;
  try {
    response = await fetch(`${origin}/api/v1${path}`, {
      method,
      credentials: "include",
      cache: "no-store",
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError(
      "UNAVAILABLE",
      "The service could not be reached. Please try again.",
    );
  }
  if (!response.ok) {
    const data = (await response
      .json()
      .catch(() => null)) as ApiErrorBody | null;
    if (
      notifySessionExpiry &&
      data?.error?.code === "UNAUTHENTICATED" &&
      typeof window !== "undefined"
    )
      window.dispatchEvent(new Event("session-expired"));
    throw new ApiError(
      data?.error?.code ?? "UNAVAILABLE",
      data?.error?.message ?? "The service is unavailable. Please try again.",
      data?.error?.fields,
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}
export const api = {
  requestOtp: (purpose: Purpose, registrationNumber: string) =>
    request<Challenge>(`/auth/${purpose}/request-otp`, { registrationNumber }),
  verifyOtp: (purpose: Purpose, challengeId: string, otp: string) =>
    request<PasswordGrant>(`/auth/${purpose}/verify-otp`, { challengeId, otp }),
  setPassword: (purpose: Purpose, grant: string, password: string) =>
    request<void>(`/auth/${purpose}/password`, { grant, password }),
  login: (registrationNumber: string, password: string) =>
    request<Participant>("/sessions", { registrationNumber, password }),
  logout: () => request<void>("/sessions/current", {}, "DELETE"),
  // SessionProvider handles refresh responses with its request generation guard.
  me: () => request<Participant>("/sessions/current", undefined, "GET", false),
  setUsername: (username: string) =>
    request<Participant>("/participants/current/username", { username }, "PUT"),
  teams: (cursor?: string) =>
    request<TeamPage>(
      `/teams${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`,
    ),
  team: (id: string) => request<Team>(`/teams/${encodeURIComponent(id)}`),
  myTeam: () => request<AssignedTeam>("/my-team"),
  nameTeam: (name: string) =>
    request<AssignedTeam>("/my-team/name", { name }, "PUT"),
  event: () => request<EventWindow>("/event"),
};
export function errorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "Something went wrong. Please try again.";
}
