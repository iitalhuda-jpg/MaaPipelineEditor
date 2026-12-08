import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { VirtualList } from "./VirtualList";

describe("VirtualList", () => {
  afterEach(cleanup);

  it("只挂载视口附近的固定高度行", () => {
    const items = Array.from({ length: 300 }, (_, index) => ({
      id: `row-${index}`,
      label: `Row ${index}`,
    }));
    render(
      <VirtualList
        ariaLabel="قائمة افتراضية للاختبار"
        estimatedItemHeight={24}
        height={120}
        itemKey={(item) => item.id}
        items={items}
        renderItem={(item) => <div style={{ height: 24 }}>{item.label}</div>}
      />,
    );

    const list = screen.getByRole("list", { name: "قائمة افتراضية للاختبار" });
    expect(list).toHaveAttribute("tabindex", "0");
    const mountedRows = list.querySelectorAll("[data-virtual-row-key]");
    expect(mountedRows.length).toBeGreaterThan(0);
    expect(mountedRows.length).toBeLessThan(10);
    expect(screen.queryByText("Row 299")).not.toBeInTheDocument();
  });

  it("滚动后替换已挂载的行", () => {
    const items = Array.from({ length: 100 }, (_, index) => ({ id: index }));
    render(
      <VirtualList
        ariaLabel="قائمة افتراضية قابلة للتمرير"
        estimatedItemHeight={20}
        height={100}
        itemKey={(item) => item.id}
        items={items}
        renderItem={(item) => <div style={{ height: 20 }}>Item {item.id}</div>}
      />,
    );

    const holder = screen
      .getByRole("list", { name: "قائمة افتراضية قابلة للتمرير" })
      .querySelector<HTMLElement>(".rc-virtual-list-holder");
    expect(holder).not.toBeNull();
    fireEvent.scroll(holder!, { target: { scrollTop: 1000 } });

    expect(screen.getByText("Item 50")).toBeInTheDocument();
    expect(screen.queryByText("Item 0")).not.toBeInTheDocument();
  });
});
