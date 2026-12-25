import { DEMO_ORDERS_KEY, addDemoOrder, emptyDemoOrders, parseDemoOrders, transitionDemoOrder, type DemoMutation, type DemoOrders } from "./demo-orders";

export type DemoStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type DemoRead = { ok: true; data: DemoOrders } | { ok: false; message: string };
export const STORAGE_UNAVAILABLE = "Não foi possível acessar os pedidos neste navegador. Permita o armazenamento para continuar a demonstração; seu carrinho não será apagado.";
export const STORAGE_INVALID = "Os pedidos locais estão inválidos ou são de outra versão. Nada foi apagado. Use Reiniciar pedidos DEMO para começar de novo.";

export function readDemoStorage(storage: DemoStorage | null): DemoRead {
  if (!storage) return { ok: false, message: STORAGE_UNAVAILABLE };
  try {
    const data = parseDemoOrders(storage.getItem(DEMO_ORDERS_KEY));
    return data ? { ok: true, data } : { ok: false, message: STORAGE_INVALID };
  } catch { return { ok: false, message: STORAGE_UNAVAILABLE }; }
}

function mutate(storage: DemoStorage | null, operation: (data: DemoOrders) => DemoMutation, creating = false): DemoMutation {
  const read = readDemoStorage(storage);
  if (!read.ok) return read;
  const result = operation(read.data);
  if (!result.ok || !result.changed) return result;
  try {
    storage!.setItem(DEMO_ORDERS_KEY, JSON.stringify(result.data));
    // A confirmação da gravação protege a experiência local, sem alegar atomicidade entre abas.
    const confirmed = readDemoStorage(storage);
    if (!confirmed.ok || !confirmed.data.orders.some((order) => order.id === result.order.id && order.status === result.order.status)) {
      return { ok: false, message: `Não foi possível confirmar a gravação. Consulte os pedidos antes de tentar novamente.${creating ? " Seu carrinho foi mantido." : ""}` };
    }
    return result;
  } catch { return { ok: false, message: creating ? "Não foi possível salvar o pedido demonstrativo. Seu carrinho foi mantido. Libere o armazenamento e tente novamente." : "Não foi possível atualizar o pedido demonstrativo. Libere o armazenamento e consulte o estado do pedido antes de tentar novamente." }; }
}

export function saveNewDemoOrder(storage: DemoStorage | null, input: Parameters<typeof addDemoOrder>[1]) {
  return mutate(storage, (data) => addDemoOrder(data, input), true);
}
export function saveDemoTransition(storage: DemoStorage | null, id: string, action: "pay" | "collect", now: string) {
  return mutate(storage, (data) => transitionDemoOrder(data, id, action, now));
}
export function resetDemoStorage(storage: DemoStorage | null): DemoRead {
  if (!storage) return { ok: false, message: STORAGE_UNAVAILABLE };
  try {
    storage.removeItem(DEMO_ORDERS_KEY);
    return { ok: true, data: emptyDemoOrders() };
  } catch { return { ok: false, message: "Não foi possível reiniciar os pedidos. Nenhum outro dado foi alterado." }; }
}
