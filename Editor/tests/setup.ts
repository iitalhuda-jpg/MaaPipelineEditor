import "@testing-library/jest-dom/vitest";

// happy-dom 20 in this project can expose Storage without a usable global
// instance for some module-level reads. Provide an in-memory fallback only
// when the environment does not supply a working one.
function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  const storage = Object.create(
    typeof Storage !== "undefined" ? Storage.prototype : Object.prototype,
  ) as Storage;
  Object.defineProperty(storage, "__data", { value: data, enumerable: false });
  return storage;
}

if (typeof Storage !== "undefined" && !("__mpeShim" in Storage.prototype)) {
  Object.defineProperty(Storage.prototype, "__mpeShim", { value: true });
  const dataOf = (self: Storage) => (self as unknown as { __data?: Map<string, string> }).__data;
  Object.defineProperties(Storage.prototype, {
    getItem: { value(this: Storage, key: string) { const d = dataOf(this); return d && d.has(key) ? d.get(key)! : null; }, configurable: true, writable: true },
    setItem: { value(this: Storage, key: string, value: string) { dataOf(this)?.set(String(key), String(value)); }, configurable: true, writable: true },
    removeItem: { value(this: Storage, key: string) { dataOf(this)?.delete(key); }, configurable: true, writable: true },
    clear: { value(this: Storage) { dataOf(this)?.clear(); }, configurable: true, writable: true },
    key: { value(this: Storage, index: number) { return Array.from(dataOf(this)?.keys() ?? [])[index] ?? null; }, configurable: true, writable: true },
  });
}
for (const name of ["localStorage", "sessionStorage"] as const) {
  let usable = false;
  try {
    usable = typeof globalThis[name]?.getItem === "function";
  } catch {
    usable = false;
  }
  if (!usable) {
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value: createMemoryStorage(),
    });
  }
}

// Ant Design X checks Notification at module initialization. happy-dom does
// not provide the browser API, so supply the minimal contract used by tests.
if (typeof globalThis.Notification === "undefined") {
  class TestNotification {
    static permission = "default" as NotificationPermission;
    static requestPermission = async (): Promise<NotificationPermission> =>
      "default";
    onclick: ((event: Event) => void) | null = null;
    onshow: ((event: Event) => void) | null = null;
    onclose: ((event: Event) => void) | null = null;
    onerror: ((event: Event) => void) | null = null;

    constructor(public readonly title: string) {}

    close(): void {
      this.onclose?.(new Event("close"));
    }
  }

  Object.defineProperty(globalThis, "Notification", {
    configurable: true,
    writable: true,
    value: TestNotification,
  });
}

// happy-dom does not resolve several layout-only CSS values. Ant Design's
// textarea autosize parser expects numeric padding and border widths.
const originalGetComputedStyle = window.getComputedStyle.bind(window);
const numericLayoutProperties = new Set([
  "padding-top",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "border-top-width",
  "border-bottom-width",
]);
window.getComputedStyle = ((element: Element, pseudoElement?: string | null) => {
  const computed = originalGetComputedStyle(element, pseudoElement);
  const originalGetPropertyValue = computed.getPropertyValue.bind(computed);
  Object.defineProperty(computed, "getPropertyValue", {
    configurable: true,
    value: (property: string) => {
      const value = originalGetPropertyValue(property);
      if (
        numericLayoutProperties.has(property) &&
        !Number.isFinite(Number.parseFloat(value))
      ) {
        return "0px";
      }
      return value;
    },
  });
  return computed;
}) as typeof window.getComputedStyle;
