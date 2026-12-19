import { List } from "../../../SimpleList";
import { memo, useMemo, useState } from "react";
import { Typography, Alert, Input } from "antd";
import {
  DesktopOutlined,
  CheckCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type { Win32Window } from "@/stores/connection/mfwStore";
import { WIN32_DEFERRED_WINDOW } from "./connectionForm";
import { filterControllerList } from "./listSearch";

const { Text } = Typography;

interface Win32WindowListProps {
  windows: Win32Window[];
  selectedWindow: Win32Window | null;
  onSelect: (window: Win32Window) => void;
  loading: boolean;
  platform?: "win32" | "macos";
}

export const Win32WindowList = memo(
  ({ windows, selectedWindow, onSelect, loading, platform = "win32" }: Win32WindowListProps) => {
    const isMacOS = platform === "macos";
    const isDeferredSelected = !isMacOS && selectedWindow?.hwnd === "";
    const [searchText, setSearchText] = useState("");
    const filteredWindows = useMemo(
      () =>
        filterControllerList(windows, searchText, (window) => [
          window.window_name,
          window.class_name,
          window.hwnd,
        ]),
      [searchText, windows],
    );

    return (
      <>
        {!isMacOS && (
<>
             <Alert
               title="تنبيه الأذونات"
               description="معظم تحكّم Win32 يحتاج إلى تشغيل LocalBridge كمسؤول ليعمل بشكل صحيح. إذا فشل الاتصال أو لم يستجب التحكم، جرّب إعادة تشغيل LocalBridge بصلاحيات المسؤول."
               type="info"
               showIcon
               style={{ marginBottom: 12 }}
             />
             <div
               role="button"
               tabIndex={0}
               onClick={() => onSelect(WIN32_DEFERRED_WINDOW)}
               onKeyDown={(event) => {
                 if (event.key === "Enter" || event.key === " ") {
                   event.preventDefault();
                   onSelect(WIN32_DEFERRED_WINDOW);
                 }
               }}
               style={{
                 cursor: "pointer",
                 padding: "12px 16px",
                 marginBottom: 12,
                 borderRadius: 8,
                 border: isDeferredSelected
                   ? "2px solid #1890ff"
                   : "1px dashed #d9d9d9",
                 backgroundColor: isDeferredSelected ? "#e6f7ff" : "#fafafa",
                 transition: "all 0.2s ease",
               }}
             >
               <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                 <DesktopOutlined
                   style={{
                     fontSize: 22,
                     color: isDeferredSelected ? "#1890ff" : "#999",
                   }}
                 />
                 <div style={{ flex: 1, minWidth: 0 }}>
                   <Text strong style={{ display: "block", marginBottom: 2 }}>
                     ربط مؤجل (دون تحديد نافذة مسبقًا، اتصال محلي)
                   </Text>
                   <Text type="secondary" style={{ fontSize: 12 }}>
                     في سيناريو الإقلاع البارد نربط بواجهة فارغة، ثم نرتب النافذة أو سطح المكتب لاحقًا في الـ Pipeline عبر StartApp وBindTarget
                   </Text>
                 </div>
                 {isDeferredSelected && (
                   <CheckCircleOutlined
                     style={{ color: "#1890ff", fontSize: 18 }}
                   />
                 )}
               </div>
             </div>
           </>
        )}
        <Input
          placeholder={isMacOS ? "ابحث باسم النافذة أو الفئة أو معرّف النافذة..." : "ابحث باسم النافذة أو الفئة أو المقبض..."}
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          allowClear
          style={{ marginBottom: 12 }}
        />
        <List
          loading={loading}
          dataSource={filteredWindows}
          locale={{
            emptyText:
              windows.length === 0
                ? "لا توجد نوافذ، يرجى النقر على التحديث"
                : "لم يتم العثور على نافذة مطابقة",
          }}
          split={false}
          renderItem={(window) => {
            const isSelected = selectedWindow?.hwnd === window.hwnd;
            return (
              <div
                onClick={() => onSelect(window)}
                style={{
                  cursor: "pointer",
                  padding: "12px 16px",
                  marginBottom: 8,
                  borderRadius: 8,
                  border: isSelected
                    ? "2px solid #1890ff"
                    : "1px solid #f0f0f0",
                  backgroundColor: isSelected ? "#e6f7ff" : "#fafafa",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected)
                    e.currentTarget.style.backgroundColor = "#f5f5f5";
                }}
                onMouseLeave={(e) => {
                  if (!isSelected)
                    e.currentTarget.style.backgroundColor = "#fafafa";
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: 12 }}
                >
                  <DesktopOutlined
                    style={{
                      fontSize: 24,
                      color: isSelected ? "#1890ff" : "#999",
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      strong
                      ellipsis
                      style={{ display: "block", marginBottom: 4 }}
                    >
                      {window.window_name || window.class_name}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {isMacOS ? "معرّف النافذة" : "المقبض"}: {window.hwnd}
                    </Text>
                  </div>
                  {isSelected && (
                    <CheckCircleOutlined
                      style={{ color: "#1890ff", fontSize: 18 }}
                    />
                  )}
                </div>
              </div>
            );
          }}
        />
      </>
    );
  },
);
