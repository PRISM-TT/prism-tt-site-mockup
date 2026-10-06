export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}
export const invalidAuth = () =>
  new HttpError(
    400,
    "INVALID_AUTHORIZATION",
    "The code or authorization is invalid or expired. Request a new code.",
  );
