import {
  useEffect,
  useState,
  useCallback,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Alert, Button, Drawer, Space, Typography } from "antd";
import {
  CloseOutlined,
  FileSearchOutlined,
  NodeIndexOutlined,
  ProfileOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type {
  DebugExecutionAttributionMode,
  DebugModalPanel,
} from "../../features/debug/types";
import { useDebugModalController } from "../../features/debug/hooks/useDebugModalController";
import { useControlledPanelOccupancy } from "../../hooks/useControlledPanelOccupancy";
import type { DebugModalController } from "../../features/debug/hooks/useDebugModalController";
import { OverviewPanel } from "../../features/debug/components/panels/OverviewPanel";
import { SetupPanel } from "../../features/debug/components/panels/SetupPanel";
import { NodeExecutionPanel } from "../../features/debug/components/panels/NodeExecutionPanel";
import { DebugLogPanel } from "../../features/debug/components/panels/DebugLogPanel";
import { WikiAnchor } from "../wiki/WikiAnchor";
import { DebugRunIsland } from "./DebugRunIsland";

const { Text, Title } = Typography;

interface PanelItem {
  id: DebugModalPanel;
  label: string;
  icon: ReactNode;
  description: string;
}

const panels: PanelItem[] = [
  {
    id: "setup",
    label: "إعدادات التصحيح",
    icon: <SettingOutlined />,
    description: "ضبط الموارد والمتحكم والوكيل، والتحقق من حالة الاستعداد للتصحيح وتحديد المشكلات.",
  },
  {
    id: "overview",
    label: "لوحة التحكم",
    icon: <ProfileOutlined />,
    description: "التحكم في التشغيل، واختيار جلسات العرض، وملخص التشغيل الحالي/الأخير.",
  },
  {
    id: "node-execution",
    label: "مسار العقد",
    icon: <NodeIndexOutlined />,
    description: "تجميع جلسات العرض المحددة حسب عقد Pipeline، وعرض مسار التنفيذ وتفاصيل العقد.",
  },
  {
    id: "debug-log",
    label: "سجل التصحيح",
    icon: <FileSearchOutlined />,
    description:
      "عرض نهاية ملف التصحيح maafw.log، ويمكن فتح ملف السجل مباشرة أو المجلد الذي يوجد فيه.",
  },
];

const nodeExecutionHeadings: Record<
  DebugExecutionAttributionMode,
  Pick<PanelItem, "label" | "description">
> = {
  next: {
    label: "مسار العقد (وضع Next)",
    description:
      "عرض نتائج التصحيح لكل عقدة.\nوضع Next: التنظيم حسب منطق تنفيذ MFW الداخلي، حيث يتم تجميع action للعقدة الحالية مع جميع reco في next-list معًا",
  },
  node: {
    label: "مسار العقد (وضع Pair)",
    description:
      "عرض نتائج التصحيح لكل عقدة.\nوضع Pair: التنظيم حسب العقدة الفعلية (أي JSON المعرّف)، حيث يتم تجميع زوج reco-action الواحد لعقدة معينة معًا",
  },
};

const navStyle: CSSProperties = {
  width: 132,
  flexShrink: 0,
  borderRight: "1px solid rgba(5, 5, 5, 0.08)",
  paddingRight: 12,
};

const scrollMainStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  height: "100%",
  overflowY: "scroll",
  overflowX: "hidden",
  scrollbarGutter: "stable",
  paddingRight: 4,
  userSelect: "text",
};

const nodeExecutionMainStyle: CSSProperties = {
  ...scrollMainStyle,
  overflowY: "hidden",
  paddingRight: 0,
  scrollbarGutter: "auto",
};

const mainContentStyle: CSSProperties = {
  width: "100%",
  display: "flex",
  flexDirection: "column",
  gap: 16,
};

const nodeExecutionContentStyle: CSSProperties = {
  ...mainContentStyle,
  display: "flex",
  flexDirection: "column",
  height: "100%",
  minHeight: 0,
};

const nodeExecutionPanelSlotStyle: CSSProperties = {
  flex: 1,
  minHeight: 0,
};

const panelDescriptionStyle: CSSProperties = {
  whiteSpace: "pre-line",
};

const DRAWER_WIDTH_KEY = "mpe_debug_drawer_width_v1";
const DEFAULT_DRAWER_WIDTH = 900;
const MIN_DRAWER_WIDTH = 600;
const MAX_DRAWER_WIDTH = 1200;

function readDrawerWidth(): number {
  try {
    const raw = localStorage.getItem(DRAWER_WIDTH_KEY);
    if (!raw) return DEFAULT_DRAWER_WIDTH;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) &&
      parsed >= MIN_DRAWER_WIDTH &&
      parsed <= MAX_DRAWER_WIDTH
      ? parsed
      : DEFAULT_DRAWER_WIDTH;
  } catch {
    return DEFAULT_DRAWER_WIDTH;
  }
}

function saveDrawerWidth(width: number): void {
  try {
    localStorage.setItem(DRAWER_WIDTH_KEY, String(width));
  } catch {
    // ignore
  }
}

const drawerBodyStyle: CSSProperties = {
  display: "flex",
  gap: 16,
  flex: 1,
  minHeight: 0,
  overflow: "hidden",
};

const drawerHeaderStyle: CSSProperties = {
  fontSize: 16,
  fontWeight: 500,
  display: "inline-flex",
  alignItems: "center",
};

interface DebugModalProps {
  onRuntimeReady?: () => void;
}

export function DebugModal({ onRuntimeReady }: DebugModalProps) {
  return <DebugModalContent onRuntimeReady={onRuntimeReady} />;
}

function DebugModalContent({ onRuntimeReady }: DebugModalProps) {
  const controller = useDebugModalController();
  useEffect(() => {
    onRuntimeReady?.();
  }, [onRuntimeReady]);
  const drawerOpen = useControlledPanelOccupancy(
    "debug",
    controller.modalOpen,
    controller.closeModal,
  );
  const [drawerWidth, setDrawerWidth] = useState(readDrawerWidth);
  const baseActivePanelMeta =
    panels.find((panel) => panel.id === controller.activePanel) ?? panels[0];
  const nodeExecutionActive = controller.activePanel === "node-execution";
  const activePanelMeta = nodeExecutionActive
    ? {
        ...baseActivePanelMeta,
        ...nodeExecutionHeadings[controller.nodeExecutionAttributionMode],
      }
    : baseActivePanelMeta;

  const handleResize = useCallback((size: number) => {
    const clamped = Math.max(
      MIN_DRAWER_WIDTH,
      Math.min(size, MAX_DRAWER_WIDTH),
    );
    setDrawerWidth(clamped);
    saveDrawerWidth(clamped);
  }, []);

  return (
    <>
    <DebugRunIsland stopPending={controller.stopPending} onStop={controller.stopRun} />
    <Drawer
      title={
        <span style={drawerHeaderStyle}>
          MPE FlowScope
          <span style={{ marginTop: 5 }}>
            <WikiAnchor
              path="20.本地服务/40.流程级调试.html"
              title="تصحيح على مستوى المسار"
              description="التحقق السريع من سلوك العقد وتنفيذ المسار"
            />
          </span>
        </span>
      }
      open={drawerOpen}
      onClose={controller.closeModal}
      placement="right"
      mask={false}
      destroyOnHidden
      rootStyle={{ overflow: "hidden" }}
      resizable={{
        onResize: handleResize,
      }}
      size={drawerWidth}
      minSize={MIN_DRAWER_WIDTH}
      maxSize={MAX_DRAWER_WIDTH}
      closeIcon={
        <CloseOutlined style={{ color: "rgba(0, 0, 0, 0.65)", fontSize: 16 }} />
      }
      styles={{
        body: {
          padding: 16,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        },
        header: {
          padding: "20px 24px",
        },
        close: {
          color: "rgba(0, 0, 0, 0.65)",
        },
      }}
    >
      <div style={drawerBodyStyle}>
        <nav style={navStyle}>
          <Space orientation="vertical" size={4} style={{ width: "100%" }}>
            {panels.map((panel) => (
              <Button
                key={panel.id}
                type={controller.activePanel === panel.id ? "primary" : "text"}
                icon={panel.icon}
                block
                style={{ justifyContent: "flex-start" }}
                onClick={() => controller.handlePanelClick(panel.id)}
              >
                {panel.label}
              </Button>
            ))}
          </Space>
        </nav>

        <main
          style={nodeExecutionActive ? nodeExecutionMainStyle : scrollMainStyle}
        >
          <div
            style={
              nodeExecutionActive ? nodeExecutionContentStyle : mainContentStyle
            }
          >
            <div>
              <Title level={4} style={{ margin: 0 }}>
                {activePanelMeta.label}
              </Title>
              <Text type="secondary" style={panelDescriptionStyle}>
                {activePanelMeta.description}
              </Text>
            </div>
            {!controller.debugReadiness.ready && (
              <Alert
                type="warning"
                showIcon
                title="شروط التصحيح المسبقة غير مستوفاة"
                description={
                  <div>
                    <div>{controller.debugReadinessDescription}</div>
                    <div>
                      للتفاصيل راجع{" "}
                      <a
                        href="https://mpe.codax.site/docs/guide/server/debug.html#%E5%89%8D%E7%BD%AE%E6%9D%A1%E4%BB%B6"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        تصحيح المسار - الشروط المسبقة
                      </a>
                    </div>
                  </div>
                }
              />
            )}
            <div
              style={
                nodeExecutionActive ? nodeExecutionPanelSlotStyle : undefined
              }
            >
              <ActivePanel controller={controller} />
            </div>
          </div>
        </main>
      </div>
    </Drawer>
    </>
  );
}

function ActivePanel({ controller }: { controller: DebugModalController }) {
  switch (controller.activePanel) {
    case "overview":
      return <OverviewPanel controller={controller} />;
    case "setup":
      return <SetupPanel controller={controller} />;
    case "node-execution":
      return <NodeExecutionPanel controller={controller} />;
    case "debug-log":
      return <DebugLogPanel controller={controller} />;
    default:
      return null;
  }
}
