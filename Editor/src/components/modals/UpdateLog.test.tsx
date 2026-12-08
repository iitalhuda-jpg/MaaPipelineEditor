import { render, screen, within } from "@testing-library/react";
import { updateLogs } from "../../data/updateLogs";
import UpdateLog from "./UpdateLog";

describe("UpdateLog", () => {
  it("marks the version from the previous app opening", () => {
    const lastOpenedVersion = updateLogs[1].version;

    render(
      <UpdateLog
        open
        currentVersion={updateLogs[0].version}
        lastOpenedVersion={lastOpenedVersion}
        onClose={() => undefined}
      />,
    );

    const versionButton = screen
      .getByText(`v${lastOpenedVersion}`)
      .closest("button");

    expect(versionButton).not.toBeNull();
    expect(within(versionButton!).getByText("آخر فتح")).toBeInTheDocument();
    expect(screen.getAllByText("آخر فتح")).toHaveLength(1);
    const currentVersionButton = within(
      screen.getByLabelText("الخط الزمني للإصدارات"),
    )
      .getByText(`v${updateLogs[0].version}`)
      .closest("button");

    expect(currentVersionButton).not.toBeNull();
    expect(
      within(currentVersionButton!).getByText("الإصدار الحالي"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("الإصدار الحالي")).toHaveLength(1);
    expect(
      screen.getByText(
        `(من v${lastOpenedVersion} إلى v${updateLogs[0].version})`,
      ),
    ).toBeInTheDocument();
  });
});
