import "../shared/theme.css";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Browse } from "../market/Browse";
import { Village } from "../sellers/Village";
import { ApiClient, ApiError, User } from "../shared/api";
import { SESSION_KEYS, SessionStore } from "../shared/session";
import { FakeApiClient } from "../shared/fake-api";
import { getSound } from "../shared/sound";
import { ModeProvider, useMode } from "./mode";

function AmbientLeaves() {
  return (
    <div className="ambient-leaves" aria-hidden="true">
      <span>🍁</span>
      <span>🍂</span>
      <span>🍁</span>
      <span>🌿</span>
      <span>🍂</span>
      <span>🍁</span>
      <span>🌿</span>
    </div>
  );
}

function SoundToggle() {
  const sound = getSound();
  const state = useSyncExternalStore(sound.subscribe, sound.getState, () => "muted");
  const on = state === "on";
  return (
    <button
      type="button"
      className="sound-toggle"
      data-on={on}
      aria-pressed={on}
      aria-label={on ? "关闭声音" : "打开声音"}
      onClick={() => sound.setState(on ? "muted" : "on")}
    >
      <span aria-hidden="true">{on ? "🔊" : "🔇"}</span>
      {on ? "音乐" : "静音"}
    </button>
  );
}

function ModeToggle() {
  const { mode, setMode } = useMode();

  return (
    <div className="mode-toggle" role="group" aria-label="切换买卖模式">
      <span
        className={`mode-toggle-slider${mode === "buy" ? " is-buy" : ""}`}
        aria-hidden="true"
      />
      <button
        type="button"
        aria-pressed={mode === "sell"}
        onClick={() => setMode("sell")}
      >
        <span aria-hidden="true">🏠</span> 卖
      </button>
      <button
        type="button"
        aria-pressed={mode === "buy"}
        onClick={() => setMode("buy")}
      >
        <span aria-hidden="true">🗺️</span> 买
      </button>
    </div>
  );
}

function AppShell({ api, session }: { api: ApiClient; session?: SessionStore }) {
  const { mode } = useMode();
  const [seller, setSellerState] = useState<User | null>(null);
  const [buyer, setBuyer] = useState<User | null>(null);
  const pendingBuyer = useRef<Promise<string> | null>(null);

  // Global click sound: any <button> press triggers a soft tock when sound is on.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Element | null;
      if (target?.closest("button")) getSound().playClick();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Restore the accounts this browser owns, so a refresh keeps the village.
  useEffect(() => {
    if (!session) return;
    let active = true;
    const restore = (key: string, apply: (user: User) => void) => {
      const id = session.get(key);
      if (!id) return;
      api.getUser(id).then(
        (user) => {
          if (active) apply(user);
        },
        (error: unknown) => {
          if (error instanceof ApiError && error.status === 404) session.remove(key);
        },
      );
    };
    restore(SESSION_KEYS.seller, setSellerState);
    restore(SESSION_KEYS.buyer, setBuyer);
    return () => {
      active = false;
    };
  }, [api, session]);

  const setSeller = useCallback(
    (created: User) => {
      setSellerState(created);
      session?.set(SESSION_KEYS.seller, created.id);
    },
    [session],
  );

  // The buyer account is created lazily, the first time someone books.
  const ensureBuyer = useCallback(async (): Promise<string> => {
    if (buyer) return buyer.id;
    if (!pendingBuyer.current) {
      pendingBuyer.current = api
        .createUser({ displayName: "枫叶游客", role: "buyer" })
        .then((created) => {
          setBuyer(created);
          session?.set(SESSION_KEYS.buyer, created.id);
          return created.id;
        })
        .finally(() => {
          pendingBuyer.current = null;
        });
    }
    return pendingBuyer.current;
  }, [api, buyer, session]);

  return (
    <>
      <AmbientLeaves />
      <div className="app-shell">
        <header className="app-header">
          <h1 className="brand" aria-label="MapleTime">
            <span>Maple</span>
            <span>Time</span>
          </h1>
          <div className="app-header-actions">
            <ModeToggle />
            <SoundToggle />
          </div>
        </header>
        <main>
          {mode === "buy" ? (
            <Browse
              api={api}
              buyerId={buyer?.id ?? null}
              ensureBuyer={ensureBuyer}
              ownSellerId={seller?.id ?? null}
            />
          ) : (
            <Village api={api} seller={seller} onSellerCreated={setSeller} />
          )}
        </main>
      </div>
    </>
  );
}

export function App({ api, session }: { api?: ApiClient; session?: SessionStore }) {
  const [client] = useState<ApiClient>(() => api ?? new FakeApiClient());

  return (
    <ModeProvider>
      <AppShell api={client} session={session} />
    </ModeProvider>
  );
}
