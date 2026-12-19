"use client";

import { useEffect, useState } from "react";
import { DEMO_ORDERS_KEY, emptyDemoOrders } from "../lib/demo-orders";
import { readDemoStorage, resetDemoStorage, saveDemoTransition, saveNewDemoOrder, type DemoRead } from "../lib/demo-order-storage";

const LOCAL_CHANGE = "nopique:demo-orders-changed";
function browserStorage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

export function useDemoOrders() {
  const [read, setRead] = useState<DemoRead>({ ok: true, data: emptyDemoOrders() });
  const [ready, setReady] = useState(false);

  function refresh() { setRead(readDemoStorage(browserStorage())); }
  useEffect(() => {
    function update() { setRead(readDemoStorage(browserStorage())); }
    function onStorage(event: StorageEvent) { if (event.key === DEMO_ORDERS_KEY || event.key === null) update(); }
    update();
    setReady(true);
    window.addEventListener("storage", onStorage);
    window.addEventListener(LOCAL_CHANGE, update);
    window.addEventListener("focus", update);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(LOCAL_CHANGE, update);
      window.removeEventListener("focus", update);
    };
  }, []);

  function notify() { refresh(); window.dispatchEvent(new Event(LOCAL_CHANGE)); }
  function create(input: Parameters<typeof saveNewDemoOrder>[1]) {
    const result = saveNewDemoOrder(browserStorage(), input);
    notify();
    return result;
  }
  function transition(id: string, action: "pay" | "collect") {
    const result = saveDemoTransition(browserStorage(), id, action, new Date().toISOString());
    notify();
    return result;
  }
  function reset() {
    const result = resetDemoStorage(browserStorage());
    notify();
    return result;
  }

  return { ready, data: read.ok ? read.data : emptyDemoOrders(), error: read.ok ? null : read.message, create, transition, reset };
}
