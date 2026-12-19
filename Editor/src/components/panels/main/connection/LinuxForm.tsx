import { List } from "../../../SimpleList";
import { memo, useMemo, useState } from "react";
import { Typography, Input, InputNumber, Select, Alert, Checkbox, Space } from "antd";
import type { LinuxControllerOptions } from "@/services/protocols/linuxController";
import {
  DesktopOutlined,
  CheckCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type { LinuxCompositor } from "@/stores/connection/mfwStore";
import { filterControllerList } from "./listSearch";

const { Text } = Typography;

interface LinuxFormProps {
  options: LinuxControllerOptions;
  onOptionsChange: (value: LinuxControllerOptions) => void;
  sockets: LinuxCompositor[];
  selectedSocket: LinuxCompositor | null;
  onSelect: (socket: LinuxCompositor) => void;
  manualPath: string;
  onManualPathChange: (value: string) => void;
  useWin32VkCode: boolean;
  onUseWin32VkCodeChange: (value: boolean) => void;
  loading: boolean;
}

export const LinuxForm = memo(
  ({
    options,
    onOptionsChange,
    sockets,
    selectedSocket,
    onSelect,
    manualPath,
    onManualPathChange,
    useWin32VkCode,
    onUseWin32VkCodeChange,
    loading,
  }: LinuxFormProps) => {
    const [searchText, setSearchText] = useState("");
    const filteredSockets = useMemo(
      () =>
        filterControllerList(sockets, searchText, (socket) => [
          socket.name,
          socket.socket_path,
        ]),
      [searchText, sockets],
    );

    const handleSelectPreset = (socket: LinuxCompositor) => {
      onSelect(socket);
      onManualPathChange(""); // 清空手动输入
    };

    const handleManualChange = (value: string) => {
      onManualPathChange(value);
      if (selectedSocket) {
        onSelect(null as any); // 清空选择
      }
    };

    const hasListSelection = !!selectedSocket;
    const hasManualInput = manualPath.trim().length > 0;

    return (
      <div style={{ padding: "16px 24px" }}>
        <Space orientation="vertical" style={{ width: "100%", marginBottom: 16 }}>
<Text>طريقة التقاط الشاشة</Text>
          <Select aria-label="طريقة التقاط Linux" style={{ width: "100%" }} value={options.screencap_method} onChange={(value) => onOptionsChange({ ...options, screencap_method: value })} options={[{value:"ExtImage",label:"ExtImage (ext-image-copy-capture-v1، مُفضّل)"},{value:"Wlr",label:"Wlr (wlr-screencopy، مهجور)"},{value:"PipeWire",label:"عقدة PipeWire daemon"},{value:"Weston",label:"Weston (weston_capture_v1)"}]} />
          {options.screencap_method === "Wlr" && <Alert type="warning" showIcon title="بروتوكول wlr-screencopy ترده wlroots الأصلية، يُفضّل الترحيل إلى ExtImage." />}
          {options.screencap_method === "Weston" && <Text type="secondary">Weston يستخدم socket Wayland المحدد أدناه أو المدخل كـ weston_socket_path للاتصال.</Text>}
          <Text>طريقة الإدخال</Text>
          <Select aria-label="طريقة إدخال Linux" style={{ width: "100%" }} value={options.input_method} onChange={(value) => onOptionsChange({ ...options, input_method: value })} options={["None","Wlr","UInput","Libei"].map((value) => ({value,label:value}))} />
          {options.screencap_method === "PipeWire" && <><Text>معرّف عقدة PipeWire</Text><InputNumber aria-label="معرّف عقدة PipeWire" min={1} max={4294967295} precision={0} value={options.pw_node_id} onChange={(value) => onOptionsChange({...options,pw_node_id:value ?? undefined})} /><Text type="secondary">اكتب معرّف عقدة خدمة الجلسة مثل gamescope. يتطلب التقاط بوابة سطح المكتب جلسة تفويض داخل LocalBridge، وهي غير متوفرة حاليًا.</Text></>}
          {options.input_method === "Libei" && <><Text>مسار EIS socket</Text><Input value={options.eis_socket_path} placeholder="/run/user/1000/gamescope-0-ei" onChange={(event) => onOptionsChange({...options,eis_socket_path:event.target.value})} /></>}
          {options.input_method === "UInput" && <><Text>مسار جهاز UInput</Text><Input value={options.uinput_path} placeholder="/dev/uinput" onChange={(event) => onOptionsChange({...options,uinput_path:event.target.value})} /><Text>عرض / ارتفاع شاشة UInput</Text><Space><InputNumber aria-label="عرض شاشة UInput" min={1} precision={0} value={options.uinput_screen_width} onChange={(value) => onOptionsChange({...options,uinput_screen_width:value ?? undefined})} /><InputNumber aria-label="ارتفاع شاشة UInput" min={1} precision={0} value={options.uinput_screen_height} onChange={(value) => onOptionsChange({...options,uinput_screen_height:value ?? undefined})} /></Space></>}
        </Space>
        {/* 预设列表 */}
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary" style={{ display: "block", marginBottom: 8 }}>
            مسارات Socket المتاحة
          </Text>
          <Input
            placeholder="ابحث بالاسم أو مسار Socket..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            allowClear
            style={{ marginBottom: 12 }}
          />
          <List
            loading={loading}
            dataSource={filteredSockets}
            locale={{
              emptyText:
                sockets.length === 0
                  ? "لا توجد مسارات متاحة، أدخلها يدويًا أو انقر على التحديث"
                  : "لم يتم العثور على مسار Socket مطابق",
            }}
            split={false}
            renderItem={(socket) => {
              const isSelected =
                selectedSocket?.socket_path === socket.socket_path;
              return (
                <div
                  onClick={() => handleSelectPreset(socket)}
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
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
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
                        {socket.socket_path}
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
        </div>

        {/* 分隔线 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            margin: "16px 0",
          }}
        >
          <div style={{ flex: 1, height: 1, backgroundColor: "#f0f0f0" }} />
          <Text type="secondary" style={{ padding: "0 12px" }}>
            أو الإدخال يدويًا
          </Text>
          <div style={{ flex: 1, height: 1, backgroundColor: "#f0f0f0" }} />
        </div>

        {/* 手动输入 */}
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="مثال: /run/user/1000/wayland-0"
            value={manualPath}
            onChange={(e) => handleManualChange(e.target.value)}
            prefix={<DesktopOutlined style={{ color: "#999" }} />}
            allowClear
            status={hasManualInput && hasListSelection ? "warning" : undefined}
          />
          {hasManualInput && hasListSelection && (
            <Text
              type="warning"
              style={{
                display: "block",
                marginTop: 4,
                fontSize: 12,
              }}
            >
              سيتم استخدام المسار المُدخل يدويًا، وسيتم تجاهل الاختيار من القائمة
            </Text>
          )}
        </div>

        {/* 键盘输入 Win32 Virtual Keycode 转换 */}
        <div style={{ marginBottom: 16 }}>
          <Checkbox
            checked={useWin32VkCode}
            onChange={(e) => onUseWin32VkCodeChange(e.target.checked)}
          >
            إدخال لوحة المفاتيح يستخدم Win32 Virtual Keycode
          </Checkbox>
        </div>

        {/* 提示信息 */}
        <Alert
          title="تنبيه"
          description={
            <div>
              <div>
                اختر مسار socket من القائمة بالأعلى، أو أدخل مسارًا مخصصًا. عادةً يكون{" "}
                <Text code>/run/user/$UID/wayland-0</Text>
              </div>
              <div style={{ marginTop: 4 }}>
                يُفضَّل استخدام جلسة compositor متداخلة لتجنب التحكم في سطح المكتب الحالي.
              </div>
            </div>
          }
          type="info"
          showIcon
          style={{ marginTop: 16 }}
        />
      </div>
    );
  },
);
