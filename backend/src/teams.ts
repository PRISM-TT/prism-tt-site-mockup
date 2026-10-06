import type { Database, Connection } from "./db";
import type {
  AssignedTeam,
  Participant,
  Team,
  TeamPage,
} from "../../shared/contracts";
import { HttpError } from "./errors";
const projection = `select t.id,t.name,coalesce(jsonb_agg(jsonb_build_object('id',u.id,'name',coalesce(u.username,'Participant ' || m.slot::text),'isLeader',m.is_leader) order by m.slot) filter (where u.id is not null),'[]'::jsonb) as members from triad.teams t left join triad.team_members m on m.team_id=t.id left join triad.users u on u.id=m.user_id`;
async function get(c: Connection, id: string): Promise<Team> {
  const {
    rows: [team],
  } = await c.query<Team>(`${projection} where t.id=$1 group by t.id`, [id]);
  if (!team)
    throw new HttpError(404, "TEAM_NOT_FOUND", "This team is not available.");
  return team;
}
export class Teams {
  constructor(private db: Database) {}
  async list(cursor = ""): Promise<TeamPage> {
    const { rows } = await this.db.query<Team>(
      `${projection} where t.id>$1 group by t.id order by t.id limit 51`,
      [cursor],
    );
    return {
      teams: rows.slice(0, 50),
      nextCursor: rows.length > 50 ? rows[49].id : null,
    };
  }
  get(id: string) {
    return get(this.db, id);
  }
  async assigned(p: Participant): Promise<AssignedTeam> {
    const {
      rows: [membership],
    } = await this.db.query(
      "select team_id,is_leader from triad.team_members where user_id=$1",
      [p.id],
    );
    if (!membership)
      throw new HttpError(
        404,
        "TEAM_NOT_ASSIGNED",
        "No team is assigned to this registration yet.",
      );
    const team = await get(this.db, membership.team_id);
    return {
      ...team,
      canName: p.isVerified && membership.is_leader && team.name === null,
    };
  }
  async name(p: Participant, name: string): Promise<AssignedTeam> {
    return this.db.transaction(async (c) => {
      // Membership writes take this parent lock too. Recheck leadership afterward.
      await c.query(
        "select t.id from triad.teams t join triad.team_members m on m.team_id=t.id where m.user_id=$1 for update of t",
        [p.id],
      );
      const {
        rows: [team],
      } = await c.query(
        `update triad.teams t set name=$1 where t.name is null and exists (select 1 from triad.team_members m join triad.users u on u.id=m.user_id where m.team_id=t.id and m.user_id=$2 and m.is_leader and u.is_verified) returning t.id`,
        [name, p.id],
      );
      if (!team)
        throw new HttpError(
          409,
          "NAMING_UNAVAILABLE",
          "Only the verified leader may name an unnamed team. Existing names cannot be changed.",
        );
      return { ...(await get(c, team.id)), canName: false };
    });
  }
}
