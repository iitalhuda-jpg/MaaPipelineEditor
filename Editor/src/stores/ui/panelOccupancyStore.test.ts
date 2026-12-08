import { beforeEach, describe, expect, it } from "vitest";
import { usePanelOccupancyStore } from "./panelOccupancyStore";

beforeEach(() => {
  usePanelOccupancyStore.setState({
    activePanels: {
      "right-sidebar": null,
      "right-embedded": null,
      left: null,
      bottom: null,
    },
  });
});

describe("panelOccupancyStore", () => {
  it("تفعيل اللوحة يغلق فقط اللوحة النشطة في نفس منطقة الإشغال", () => {
    const store = usePanelOccupancyStore.getState();

    store.activate("connection");
    expect(usePanelOccupancyStore.getState().activePanels).toEqual({
      "right-sidebar": "connection",
      "right-embedded": null,
      left: null,
      bottom: null,
    });

    store.activate("localFile");
    expect(usePanelOccupancyStore.getState().activePanels).toEqual({
      "right-sidebar": "connection",
      "right-embedded": null,
      left: "localFile",
      bottom: null,
    });
  });

  it("لا يمكن للشريط الجانبي المُستبدل إطلاق اللوحة الحالية", () => {
    const store = usePanelOccupancyStore.getState();

    store.activate("aiHistory");
    store.activate("connection");
    store.deactivate("aiHistory");

    expect(usePanelOccupancyStore.getState().activePanels["right-sidebar"]).toBe(
      "connection",
    );
  });

  it("الشريط الجانبي الأيمن واللوحة الداخلية اليمنى يمكن أن تشغلا مكانًا في نفس الوقت", () => {
    const store = usePanelOccupancyStore.getState();

    store.activate("debug");
    store.activate("field");

    expect(usePanelOccupancyStore.getState().activePanels).toEqual({
      "right-sidebar": "debug",
      "right-embedded": "field",
      left: null,
      bottom: null,
    });
  });
});
