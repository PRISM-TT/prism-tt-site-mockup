/*
 * Event time — single source of truth for the homepage countdown.
 *
 * ISO 8601 with offset when confirmed, otherwise null (unresolved).
 * TODO: replace this static value with server-authoritative timestamps
 * from the Express backend once the event window is confirmed.
 */

export const EVENT_START: string | null = "2026-10-14T13:00:00+05:30";
