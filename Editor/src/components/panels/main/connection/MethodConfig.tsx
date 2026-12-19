import { memo, useMemo, type ReactNode } from "react";
import { Alert, Select, Tooltip, Typography, theme } from "antd";
import type { AdbDevice, Win32Window } from "@/stores/connection/mfwStore";

import type { ControllerTab } from "./connectionForm";

const { Text } = Typography;

interface MethodConfigProps {
  activeTab: ControllerTab;
  selectedAdbDevice: AdbDevice | null;
  selectedWin32Window: Win32Window | null;
  adbDevices: AdbDevice[];
  win32Windows: Win32Window[];
  customScreencap: string | string[] | undefined;
  customInput: string | string[] | undefined;
  customKeyboard: string;
  onKeyboardChange: (value: string) => void;
  onScreencapChange: (value: string | string[]) => void;
  onInputChange: (value: string | string[]) => void;
  isAdbManualMode?: boolean;
}

export const MethodConfig = memo(
  ({
    activeTab,
    selectedAdbDevice,
    selectedWin32Window,
    adbDevices,
    win32Windows,
    customScreencap,
    customInput,
    customKeyboard,
    onKeyboardChange,
    onScreencapChange,
    onInputChange,
    isAdbManualMode = false,
  }: MethodConfigProps) => {
    const { token } = theme.useToken();
    const usesInterception =
      activeTab === "win32" && customInput === "Interception";

    // 收集所有可用的截图和输入方法
    const allMethods = useMemo(() => {
      const screencapSet = new Set<string>();
      const inputSet = new Set<string>();

      adbDevices.forEach((d) => {
        (d.available_screencap_methods ?? d.screencap_methods).forEach((m) =>
          screencapSet.add(m),
        );
        (d.available_input_methods ?? d.input_methods).forEach((m) =>
          inputSet.add(m),
        );
      });
      win32Windows.forEach((w) => {
        w.screencap_methods.forEach((m) => screencapSet.add(m));
        w.input_methods.forEach((m) => inputSet.add(m));
      });

      return {
        screencap: Array.from(screencapSet),
        input: Array.from(inputSet),
      };
    }, [adbDevices, win32Windows]);

    // 获取当前选中设备的方法列表
    const selectedDeviceMethods = useMemo(() => {
      if (activeTab === "adb") {
        if (isAdbManualMode) {
          // 手动模式下使用全量方法
          return {
            screencap:
              allMethods.screencap.length > 0
                ? allMethods.screencap
                : [
                    "EncodeToFileAndPull",
                    "Encode",
                    "RawWithGzip",
                    "RawByNetcat",
                    "MinicapDirect",
                    "MinicapStream",
                    "EmulatorExtras",
                  ],
            input:
              allMethods.input.length > 0
                ? allMethods.input
                : [
                    "AdbShell",
                    "MinitouchAndAdbKey",
                    "Maatouch",
                    "EmulatorExtras",
                  ],
          };
        }
        if (selectedAdbDevice) {
          return {
            screencap:
              selectedAdbDevice.available_screencap_methods ??
              selectedAdbDevice.screencap_methods,
            input:
              selectedAdbDevice.available_input_methods ??
              selectedAdbDevice.input_methods,
          };
        }
      } else if (activeTab === "win32" && selectedWin32Window) {
        return {
          screencap: selectedWin32Window.screencap_methods,
          input: selectedWin32Window.input_methods,
        };
      }
      return { screencap: [], input: [] };
    }, [
      activeTab,
      selectedAdbDevice,
      selectedWin32Window,
      isAdbManualMode,
      allMethods,
    ]);

    // 仅 ADB 与 Win32 显示方法配置区
    if (activeTab !== "adb" && activeTab !== "win32") {
      return null;
    }

    const renderMaxTagPlaceholder = (omittedValues: Array<{ label?: ReactNode; value?: string | number }>) => (
      <Tooltip
        title={omittedValues
          .map((item) => String(item.label ?? item.value ?? ""))
          .filter(Boolean)
          .join("、")}
      >
        <span>+{omittedValues.length}</span>
      </Tooltip>
    );

    return (
      <div
        style={{
          padding: "10px 12px",
          backgroundColor: token.colorFillAlter,
          border: `1px solid ${token.colorBorderSecondary}`,
          borderRadius: 8,
        }}
      >
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text
              type="secondary"
              style={{
                fontSize: 12,
                marginBottom: 4,
                display: "block",
              }}
            >
طريقة التقاط الشاشة {activeTab === "adb" && "(يمكن اختيار أكثر من واحدة)"}
            </Text>
            <Select
              mode={activeTab === "adb" ? "multiple" : undefined}
              maxTagCount={activeTab === "adb" ? "responsive" : undefined}
              maxTagPlaceholder={activeTab === "adb" ? renderMaxTagPlaceholder : undefined}
              placeholder="اختيار تلقائي"
              allowClear
              popupMatchSelectWidth={false}
              value={customScreencap}
              onChange={onScreencapChange}
              style={{ width: "100%" }}
              options={
                selectedDeviceMethods.screencap.length > 0
                  ? selectedDeviceMethods.screencap.map((m) => ({
                      label: m,
                      value: m,
                    }))
                  : allMethods.screencap.map((m) => ({
                      label: m,
                      value: m,
                    }))
              }
            />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text
              type="secondary"
              style={{
                fontSize: 12,
                marginBottom: 4,
                display: "block",
              }}
            >
طريقة الإدخال {activeTab === "adb" && "(يمكن اختيار أكثر من واحدة)"}
            </Text>
            <Select
              mode={activeTab === "adb" ? "multiple" : undefined}
              maxTagCount={activeTab === "adb" ? "responsive" : undefined}
              maxTagPlaceholder={activeTab === "adb" ? renderMaxTagPlaceholder : undefined}
              placeholder="اختيار تلقائي"
              allowClear
              popupMatchSelectWidth={false}
              value={customInput}
              onChange={onInputChange}
              style={{ width: "100%" }}
              options={
                selectedDeviceMethods.input.length > 0
                  ? selectedDeviceMethods.input.map((m) => ({
                      label: m,
                      value: m,
                    }))
                  : allMethods.input.map((m) => ({
                      label: m,
                      value: m,
                    }))
              }
            />
          </div>
        </div>
{activeTab === "win32" && (
          <div style={{ marginTop: 10 }}>
            <Text
              type="secondary"
              style={{ fontSize: 12, marginBottom: 4, display: "block" }}
            >
              طريقة إدخال لوحة المفاتيح
            </Text>
            <Select
              aria-label="طريقة إدخال لوحة المفاتيح"
              style={{ width: "100%" }}
              value={customKeyboard}
              onChange={onKeyboardChange}
              options={selectedDeviceMethods.input
                .filter((name) => name !== "AnchoredTouch")
                .map((name) => ({ value: name, label: name }))}
            />
            {customInput === "AnchoredTouch" && (
              <Alert
                type="info"
                showIcon
                style={{ marginTop: 8 }}
                title="يدعم AnchoredTouch النقر والسحب فقط، ولا يدعم عجلة الفأرة. يتطلب Windows 10 الإصدار 1809 أو أحدث؛ وقد يومض الإطار قليلًا عند تغطية النافذة المستهدفة."
              />
            )}
          </div>
        )}
        {usesInterception && (
          <Alert
            type="warning"
            showIcon
title="متطلبات تعريف Interception"
            description="يلزم تثبيت تعريف Interception، وتشغيله بصلاحيات لا تقل عن صلاحيات البرنامج المستهدف. تُرسل عمليات الفأرة والمفاتيح عبر التعريف، بينما يبقى إدخال النص عبر إدخال Unicode الخاص بالنظام."
            style={{ marginTop: 10 }}
          />
        )}
      </div>
    );
  },
);
