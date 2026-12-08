import { memo } from "react";
import { Typography, Select, Alert } from "antd";

const { Text } = Typography;

interface GamepadFormProps {
  gamepadType: "Xbox360" | "DualShock4";
  hwnd: string;
  screencap: string;
  onTypeChange: (value: "Xbox360" | "DualShock4") => void;
  onHwndChange: (value: string) => void;
  onScreencapChange: (value: string) => void;
}

export const GamepadForm = memo(
  ({
    gamepadType,
    hwnd,
    screencap,
    onTypeChange,
    onHwndChange,
    onScreencapChange,
  }: GamepadFormProps) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <Text
          type="secondary"
          style={{ fontSize: 12, marginBottom: 8, display: "block" }}
        >
          نوع اليد *
        </Text>
        <Select
          value={gamepadType}
          onChange={onTypeChange}
          style={{ width: "100%" }}
          options={[
            { label: "Xbox 360 Controller", value: "Xbox360" },
            { label: "DualShock 4 Controller", value: "DualShock4" },
          ]}
        />
      </div>

      <div>
        <Text
          type="secondary"
          style={{ fontSize: 12, marginBottom: 8, display: "block" }}
        >
          مقبض النافذة (اختياري، للالتقاط)
        </Text>
        <input
          value={hwnd}
          onChange={(e) => onHwndChange(e.target.value)}
          placeholder="مثال: 0x123456 (يمكن تركه فارغًا)"
          style={{
            width: "93%",
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid #d9d9d9",
            fontSize: 14,
            outline: "none",
          }}
        />
      </div>

      <div>
        <Text
          type="secondary"
          style={{ fontSize: 12, marginBottom: 8, display: "block" }}
        >
          طريقة الالتقاط (اختياري)
        </Text>
        <Select
          placeholder="اختيار تلقائي"
          allowClear
          value={screencap || undefined}
          onChange={(value) => onScreencapChange(value || "")}
          style={{ width: "100%" }}
          options={[
            { label: "FramePool", value: "FramePool" },
            {
              label: "FramePool (تصغير وهمي)",
              value: "FramePoolWithPseudoMinimize",
            },
            { label: "GDI", value: "GDI" },
            { label: "DXGI_DesktopDup", value: "DXGI_DesktopDup" },
            {
              label: "DXGI_DesktopDup_Window",
              value: "DXGI_DesktopDup_Window",
            },
            { label: "PrintWindow", value: "PrintWindow" },
            {
              label: "PrintWindow (تصغير وهمي)",
              value: "PrintWindowWithPseudoMinimize",
            },
            { label: "ScreenDC", value: "ScreenDC" },
          ]}
        />
      </div>

      <Alert
        title="متطلبات مسبقة"
        description="يلزم تثبيت ViGEm Bus Driver لاستخدام وظائف يد التحكم. التحميل: https://github.com/ViGEm/ViGEmBus/releases"
        type="info"
        showIcon
      />
    </div>
  ),
);
