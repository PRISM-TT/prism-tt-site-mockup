import type { Purpose } from "../../shared/contracts";
import { HttpError } from "./errors";
export interface Delivery {
  available: boolean;
  mode?: "email" | "dummy";
  send(message: {
    email: string;
    code: string;
    purpose: Purpose;
  }): Promise<void>;
}
export const DUMMY_OTP = "123456";
/** Explicit owner-requested development adapter. No email delivery is simulated. */
export const dummyDelivery: Delivery = {
  available: true,
  mode: "dummy",
  async send() {},
};
/** No provider chosen. Never log codes, send fake mail, or claim delivery success. */
export const unconfiguredDelivery: Delivery = {
  available: false,
  async send() {
    throw new HttpError(
      503,
      "DELIVERY_UNAVAILABLE",
      "Email verification is unavailable. Please try again when participant access opens.",
    );
  },
};
