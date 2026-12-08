import { memo } from "react";
import { Typography, Select, Alert } from "antd";

const { Text } = Typography;

interface MacOSFormProps {
  screencapMethod: string;
  inputMethod: string;
  screencapMethods: string[];
  inputMethods: string[];
  onScreencapMethodChange: (value: string) => void;
  onInputMethodChange: (value: string) => void;
}

export const MacOSForm = memo(
  ({
    screencapMethod,
    inputMethod,
    screencapMethods,
    inputMethods,
    onScreencapMethodChange,
    onInputMethodChange,
  }: MacOSFormProps) => (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 6 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text
            type="secondary"
            style={{ fontSize: 12, marginBottom: 6, display: "block" }}
          >
            طريقة الالتقاط <span style={{ color: "#ff4d4f" }}>*</span>
          </Text>
          <Select
            value={screencapMethod}
            onChange={onScreencapMethodChange}
            style={{ width: "100%" }}
            options={screencapMethods.map((m) => ({
              label: m,
              value: m,
            }))}
            placeholder="اختر طريقة الالتقاط"
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text
            type="secondary"
            style={{ fontSize: 12, marginBottom: 6, display: "block" }}
          >
            طريقة الإدخال <span style={{ color: "#ff4d4f" }}>*</span>
          </Text>
          <Select
            value={inputMethod}
            onChange={onInputMethodChange}
            style={{ width: "100%" }}
            options={inputMethods.map((m) => ({
              label: m,
              value: m,
            }))}
            placeholder="اختر طريقة الإدخال"
          />
        </div>
      </div>
      <Text
        type="secondary"
        style={{ fontSize: 11, display: "block", marginBottom: 12 }}
      >
        ScreenCaptureKit 需 macOS 14.0+；GlobalEvent 自动激活窗口，PostToPid
        支持后台
      </Text>
      <Alert
        title="متطلبات الأذونات"
        description={
          <div style={{ fontSize: 12 }}>
            يجب منح LocalBridge إذن <Text strong>تسجيل الشاشة</Text> و
            <Text strong>إمكانية الوصول</Text>
            权限，窗口 ID 来自 MaaToolkit 桌面窗口列表。如遇权限问题，可执行{" "}
            <Text code style={{ fontSize: 11 }}>
              tccutil reset ScreenCapture
            </Text>{" "}
            <Text code style={{ fontSize: 11 }}>
              tccutil reset Accessibility
            </Text>
            重置。
          </div>
        }
        type="warning"
        showIcon
        style={{ marginBottom: 16 }}
      />
    </div>
  ),
);
