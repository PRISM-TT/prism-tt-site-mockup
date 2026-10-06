/** Express REST contract. Private participant data never belongs in public rosters. */
export type Purpose = "activation" | "reset";
export interface Participant {
  id: string;
  registrationNumber: string;
  name: string;
  username: string | null;
  isVerified: boolean;
}
export interface PublicMember {
  id: string;
  /** Public username or anonymous roster label; never an imported real name. */
  name: string;
  isLeader: boolean;
}
export interface Team {
  id: string;
  name: string | null;
  members: PublicMember[];
}
export interface AssignedTeam extends Team {
  canName: boolean;
}
export interface TeamPage {
  teams: Team[];
  nextCursor: string | null;
}
export interface Challenge {
  challengeId: string;
  expiresAt: string;
  resendAt: string;
  serverTime: string;
  message: string;
  deliveryMode: "email" | "dummy";
}
export interface PasswordGrant {
  grant: string;
  expiresAt: string;
}
export interface EventWindow {
  startsAt: string | null;
  endsAt: string | null;
  serverTime: string;
}
export interface ApiErrorBody {
  error: { code: string; message: string; fields?: Record<string, string> };
}
