import { Button, Space, Typography } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import type { DebugModalController } from "../hooks/useDebugModalController";
import { groupSetupDiagnostics, selectSetupChecks } from "../selectors/setupChecks";
import { ResourceDiagnosticList } from "./ResourceDiagnosticList";

export function DebugSetupChecks({ controller, compact = false, onConfigure }: {
  controller: DebugModalController;
  compact?: boolean;
  onConfigure?: (section: "resources" | "controller") => void;
}) {
  const { diagnostics, counts, checking, ready } = selectSetupChecks(controller);
  const groups = groupSetupDiagnostics(diagnostics);
  const recheck = () => {
    controller.requestResourcePreflight();
    if (controller.resourceHealthRequest) controller.requestResourceHealth();
  };
  const title = checking ? "جارٍ التحقق من جاهزية التصحيح"
    : counts.error > 0 ? "وجد فحص التصحيح مشكلات"
    : ready ? "فحص التصحيح ناجح" : "جاهزية التصحيح بانتظار الفحص";
  return (
    <Space orientation="vertical" size={10} style={{ width: "100%" }}>
      <div role="status" aria-live="polite">
        <Space wrap size={8}>
          <Typography.Text strong>{title}</Typography.Text>
          {!checking && <Typography.Text type={counts.error > 0 ? "danger" : "secondary"}>
            {counts.error} 个错误 · {counts.warning} 个警告
          </Typography.Text>}
        </Space>
        {!checking && (counts.error > 0 || counts.warning > 0) && (
          <div><Typography.Text type="secondary">
            {counts.error > 0 ? "يجب معالجة الأخطاء قبل التصحيح." : "التحذيرات لا تمنع التصحيح."}
          </Typography.Text></div>
        )}
      </div>
      {compact ? (
        <Button onClick={() => controller.handlePanelClick("setup")}>عرض إعدادات التصحيح ونتائج الفحص</Button>
      ) : (
        <>
          <Button
            icon={<ReloadOutlined />}
            loading={checking}
            disabled={!controller.connected}
            onClick={recheck}
          >إعادة الفحص</Button>
          {groups.map((group) => (
            <details key={group.key} open={group.diagnostics.some((item) => item.severity === "error")} style={{ overflowWrap: "anywhere" }}>
              <summary title={group.title} style={{ cursor: "pointer", paddingBlock: 8 }}>
                <Typography.Text strong>{group.key.startsWith("file:") ? group.title.replaceAll("\\", "/").split("/").pop() : group.title}</Typography.Text>
                <Typography.Text type="secondary"> · {group.diagnostics.length} 项</Typography.Text>
              </summary>
              {!group.key.startsWith("file:") && onConfigure &&
                ["控制器与设备", "资源路径", "资源静态检查与加载"].includes(group.title) && (
                <Button size="small" onClick={() => onConfigure(group.title === "控制器与设备" ? "controller" : "resources")}>
                  {group.title === "控制器与设备" ? "إعداد المتحكم" : "إعداد مسار الموارد"}
                </Button>
              )}
              <ResourceDiagnosticList
                diagnostics={group.diagnostics}
                focusFile={controller.focusFile}
                focusNode={controller.focusNode}
              />
            </details>
          ))}
        </>
      )}
    </Space>
  );
}
