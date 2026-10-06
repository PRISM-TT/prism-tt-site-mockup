"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { api, ApiError, type Participant, type EventWindow } from "@/lib/api";
const Session = createContext<{
  participant: Participant | null;
  state: "loading" | "ready" | "unavailable";
  refresh: () => Promise<void>;
  signedIn: (p: Participant) => void;
  profileUpdated: (p: Participant) => void;
  signedOut: () => void;
}>({
  participant: null,
  state: "loading",
  refresh: async () => {},
  signedIn: () => {},
  profileUpdated: () => {},
  signedOut: () => {},
});
const Clock = createContext<{ window: EventWindow | null; offset: number }>({
  window: null,
  offset: 0,
});
export const useSession = () => useContext(Session);
export const useEventWindow = () => useContext(Clock);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );
  const [clock, setClock] = useState<{
    window: EventWindow | null;
    offset: number;
  }>({ window: null, offset: 0 });
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const version = ++generation.current;
    try {
      const p = await api.me();
      if (version === generation.current) {
        setParticipant(p);
        setState("ready");
      }
    } catch (e) {
      if (version === generation.current) {
        setParticipant(null);
        setState(
          e instanceof ApiError && e.code === "UNAUTHENTICATED"
            ? "ready"
            : "unavailable",
        );
      }
    }
  }, []);
  useEffect(() => {
    let active = true;
    void refresh();
    const event = async () => {
      const before = Date.now();
      try {
        const window = await api.event();
        if (active)
          setClock({
            window,
            offset: Date.parse(window.serverTime) - (before + Date.now()) / 2,
          });
      } catch {
        if (active) setClock({ window: null, offset: 0 });
      }
    };
    void event();
    const expired = () => {
      generation.current++;
      setParticipant(null);
      setState("ready");
    };
    const focus = () => {
      void refresh();
      void event();
    };
    window.addEventListener("session-expired", expired);
    window.addEventListener("focus", focus);
    const interval = window.setInterval(event, 60000);
    return () => {
      active = false;
      generation.current++;
      clearInterval(interval);
      window.removeEventListener("session-expired", expired);
      window.removeEventListener("focus", focus);
    };
  }, [refresh]);
  return (
    <Session.Provider
      value={{
        participant,
        state,
        refresh,
        signedIn: (p) => {
          generation.current++;
          setParticipant(p);
          setState("ready");
        },
        profileUpdated: (p) => {
          generation.current++;
          // A save completing after logout must not restore the old session.
          setParticipant((current) => (current?.id === p.id ? p : current));
        },
        signedOut: () => {
          generation.current++;
          setParticipant(null);
          setState("ready");
        },
      }}
    >
      <Clock.Provider value={clock}>{children}</Clock.Provider>
    </Session.Provider>
  );
}
