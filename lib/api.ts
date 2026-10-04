/*
 * Front-end API stubs — Triad Tactics: AI Game Arena.
 *
 * There is NO working backend yet. These stubs let the register / sign-in
 * shells submit honestly: they always reject with BACKEND_NOT_CONNECTED
 * and nothing is saved, sent, or stored anywhere (no fetch, no URLs,
 * no localStorage, no cookies).
 *
 * TODO: the Express backend will implement registerUser and signInUser
 * (routes, schemas, and auth still to be confirmed by the organizers).
 */

export const BACKEND_NOT_CONNECTED = 'BACKEND_NOT_CONNECTED' as const;

export interface BackendNotConnectedError {
  readonly code: typeof BACKEND_NOT_CONNECTED;
}

export interface RegisterInput {
  readonly registeredName: string;
  readonly email: string;
  readonly college: string;
}

export interface SignInInput {
  readonly registeredName: string;
}

export function registerUser(_input: RegisterInput): Promise<never> {
  return Promise.reject({ code: BACKEND_NOT_CONNECTED });
}

export function signInUser(_input: SignInInput): Promise<never> {
  return Promise.reject({ code: BACKEND_NOT_CONNECTED });
}
