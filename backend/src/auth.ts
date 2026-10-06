import { randomUUID } from "node:crypto";
import type { Database } from "./db";
import { DUMMY_OTP, type Delivery } from "./delivery";
import { HttpError, invalidAuth } from "./errors";
import { equal, hashPassword, opaque, otpCode, protect } from "./security";
import type {
  Participant,
  Purpose,
  Challenge,
  PasswordGrant,
} from "../../shared/contracts";
interface User {
  id: string;
  registration_number: string;
  name: string;
  username: string | null;
  email: string;
  is_verified: boolean;
  password_hash: string | null;
}
export const participant = (u: User): Participant => ({
  id: u.id,
  registrationNumber: u.registration_number,
  name: u.name,
  username: u.username,
  isVerified: u.is_verified,
});
export class Auth {
  private dummyHash = hashPassword(opaque());
  constructor(
    private db: Database,
    private secret: string,
    private delivery: Delivery,
  ) {}
  key(value: string) {
    return protect(this.secret, value);
  }
  async request(
    purpose: Purpose,
    registrationNumber: string,
  ): Promise<Challenge> {
    if (!this.delivery.available)
      throw new HttpError(
        503,
        "DELIVERY_UNAVAILABLE",
        "Email verification is unavailable. Please try again when participant access opens.",
      );
    const id = randomUUID(),
      code = this.delivery.mode === "dummy" ? DUMMY_OTP : otpCode(),
      account = this.key(`account:${registrationNumber}`);
    const challenge = await this.db.transaction(async (c) => {
      await c.query("select pg_advisory_xact_lock(hashtextextended($1, 0))", [
        account,
      ]);
      const {
        rows: [latest],
      } = await c.query(
        "select resend_at > now() as limited from triad.otp_challenges where account_key=$1 and purpose=$2 order by created_at desc limit 1",
        [account, purpose],
      );
      if (latest?.limited)
        throw new HttpError(
          429,
          "RESEND_WAIT",
          "Please wait 60 seconds between code requests.",
        );
      const {
        rows: [u],
      } = await c.query<User>(
        "select * from triad.users where registration_number=$1 for update",
        [registrationNumber],
      );
      const eligible =
        u &&
        (purpose === "activation"
          ? !u.password_hash
          : u.is_verified && !!u.password_hash);
      await c.query(
        "update triad.otp_challenges set consumed_at=now() where account_key=$1 and purpose=$2 and consumed_at is null",
        [account, purpose],
      );
      if (u)
        await c.query(
          "update triad.password_grants set consumed_at=now() where user_id=$1 and purpose=$2 and consumed_at is null",
          [u.id, purpose],
        );
      const {
        rows: [row],
      } = await c.query(
        "insert into triad.otp_challenges(id,user_id,account_key,purpose,code_hash,expires_at,resend_at) values($1,$2,$3,$4,$5,now()+interval '10 minutes',now()+interval '60 seconds') returning expires_at,resend_at,now() as server_time",
        [
          id,
          eligible ? u.id : null,
          account,
          purpose,
          this.key(`otp:${id}:${code}`),
        ],
      );
      return { row, user: eligible ? u : null };
    });
    // Do not let recipient-specific provider latency reveal account existence.
    // The provider adapter owns delivery retries; no production provider is selected yet.
    if (challenge.user) {
      void this.delivery
        .send({ email: challenge.user.email, code, purpose })
        .catch(async () => {
          await this.db.query(
            "update triad.otp_challenges set consumed_at=now() where id=$1",
            [id],
          );
        })
        .catch(() =>
          console.error("Could not invalidate failed email challenge"),
        );
    }
    // Delivery failures for a particular recipient are deliberately indistinguishable.
    return {
      challengeId: id,
      expiresAt: challenge.row.expires_at.toISOString(),
      resendAt: challenge.row.resend_at.toISOString(),
      serverTime: challenge.row.server_time.toISOString(),
      deliveryMode: this.delivery.mode === "dummy" ? "dummy" : "email",
      message:
        this.delivery.mode === "dummy"
          ? `Development test mode: enter ${DUMMY_OTP}. No email is sent. Codes only work for eligible imported accounts.`
          : "If this registration is eligible, check its imported email address for a verification code.",
    };
  }
  async verify(
    purpose: Purpose,
    id: string,
    code: string,
  ): Promise<PasswordGrant> {
    const token = opaque();
    const result = await this.db.transaction(async (c) => {
      const {
        rows: [reference],
      } = await c.query(
        "select user_id from triad.otp_challenges where id=$1",
        [id],
      );
      if (reference?.user_id)
        await c.query("select id from triad.users where id=$1 for update", [
          reference.user_id,
        ]);
      const {
        rows: [ch],
      } = await c.query(
        "select *,expires_at > clock_timestamp() as valid from triad.otp_challenges where id=$1 and purpose=$2 for update",
        [id, purpose],
      );
      if (!ch || !ch.valid || ch.consumed_at || ch.attempts >= 5) return null;
      if (!equal(ch.code_hash, this.key(`otp:${id}:${code}`)) || !ch.user_id) {
        await c.query(
          "update triad.otp_challenges set attempts=attempts+1 where id=$1",
          [id],
        );
        return null;
      }
      const {
        rows: [u],
      } = await c.query<User>("select * from triad.users where id=$1", [
        ch.user_id,
      ]);
      if (
        !u ||
        (purpose === "activation"
          ? !!u.password_hash
          : !u.is_verified || !u.password_hash)
      )
        return null;
      await c.query(
        "update triad.otp_challenges set consumed_at=now() where id=$1",
        [id],
      );
      if (purpose === "activation")
        await c.query("update triad.users set is_verified=true where id=$1", [
          u.id,
        ]);
      const {
        rows: [g],
      } = await c.query(
        "insert into triad.password_grants(token_hash,user_id,purpose,expires_at) values($1,$2,$3,now()+interval '10 minutes') returning expires_at",
        [this.key(`grant:${token}`), u.id, purpose],
      );
      return { grant: token, expiresAt: g.expires_at.toISOString() };
    });
    if (!result) throw invalidAuth();
    return result;
  }
  async password(purpose: Purpose, grant: string, password: string) {
    const hash = await hashPassword(password),
      tokenHash = this.key(`grant:${grant}`);
    await this.db.transaction(async (c) => {
      const {
        rows: [ref],
      } = await c.query(
        "select user_id from triad.password_grants where token_hash=$1",
        [tokenHash],
      );
      if (!ref) throw invalidAuth();
      const {
        rows: [u],
      } = await c.query<User>(
        "select * from triad.users where id=$1 for update",
        [ref.user_id],
      );
      const {
        rows: [g],
      } = await c.query(
        "update triad.password_grants set consumed_at=now() where token_hash=$1 and purpose=$2 and consumed_at is null and expires_at>clock_timestamp() returning user_id",
        [tokenHash, purpose],
      );
      if (!g || !u.is_verified || (purpose === "activation" && u.password_hash))
        throw invalidAuth();
      await c.query("update triad.users set password_hash=$1 where id=$2", [
        hash,
        u.id,
      ]);
      await c.query("delete from triad.sessions where user_id=$1", [u.id]);
      await c.query(
        "update triad.password_grants set consumed_at=now() where user_id=$1 and consumed_at is null",
        [u.id],
      );
      await c.query(
        "update triad.otp_challenges set consumed_at=now() where user_id=$1 and consumed_at is null",
        [u.id],
      );
    });
  }
  async login(registrationNumber: string, password: string) {
    const {
      rows: [u],
    } = await this.db.query<User>(
      "select * from triad.users where registration_number=$1",
      [registrationNumber],
    );
    const valid = await Bun.password.verify(
      password,
      u?.password_hash ?? (await this.dummyHash),
    );
    if (!u || !valid || !u.is_verified || !u.password_hash)
      throw new HttpError(
        401,
        "INVALID_CREDENTIALS",
        "Registration number or password is incorrect.",
      );
    const token = opaque();
    await this.db.transaction(async (c) => {
      const {
        rows: [current],
      } = await c.query<User>(
        "select * from triad.users where id=$1 for update",
        [u.id],
      );
      if (
        !current ||
        current.password_hash !== u.password_hash ||
        !current.is_verified
      )
        throw new HttpError(
          401,
          "INVALID_CREDENTIALS",
          "Registration number or password is incorrect.",
        );
      await c.query(
        "insert into triad.sessions(token_hash,user_id,expires_at) values($1,$2,now()+interval '12 hours')",
        [this.key(`session:${token}`), u.id],
      );
    });
    return { participant: participant(u), token };
  }
  async me(token?: string) {
    if (!token)
      throw new HttpError(
        401,
        "UNAUTHENTICATED",
        "Sign in to access your team.",
      );
    const {
      rows: [u],
    } = await this.db.query<User>(
      "select u.* from triad.users u join triad.sessions s on s.user_id=u.id where s.token_hash=$1 and s.expires_at>now() and u.is_verified and u.password_hash is not null",
      [this.key(`session:${token}`)],
    );
    if (!u)
      throw new HttpError(
        401,
        "UNAUTHENTICATED",
        "Your session has expired. Please sign in.",
      );
    return participant(u);
  }
  async logout(token?: string) {
    if (token)
      await this.db.query("delete from triad.sessions where token_hash=$1", [
        this.key(`session:${token}`),
      ]);
  }
  async setUsername(p: Participant, username: string): Promise<Participant> {
    try {
      const {
        rows: [u],
      } = await this.db.query<User>(
        "update triad.users set username=$1 where id=$2 and is_verified and username is null returning *",
        [username, p.id],
      );
      if (!u)
        throw new HttpError(
          409,
          "USERNAME_ALREADY_SET",
          "Your username has already been set and cannot be changed.",
        );
      return participant(u);
    } catch (error) {
      if (
        typeof error === "object" &&
        error &&
        "code" in error &&
        error.code === "23505"
      )
        throw new HttpError(
          409,
          "USERNAME_TAKEN",
          "This username is already taken. Choose another.",
          { username: "This username is already taken." },
        );
      throw error;
    }
  }
}
