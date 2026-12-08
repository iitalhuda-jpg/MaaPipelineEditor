import { Alert, Form, Input, Select } from "antd";
import { useMFWStore } from "@/stores/connection/mfwStore";
import { iosConfigError, type IOSControllerOptions } from "@/services/protocols/iosController";

interface Props {
  value: IOSControllerOptions;
  onChange: (value: IOSControllerOptions) => void;
}

export function IOSForm({ value, onChange }: Props) {
  const devices = useMFWStore(s => s.iosDevices);
  const pending = useMFWStore(s => s.iosDiscoveryPending);
  const error = useMFWStore(s => s.iosDiscoveryError);
  const warnings = useMFWStore(s => s.iosDiscoveryWarnings);
  const configError = iosConfigError(value.config);
  return <Form layout="vertical" component="div">
    <Alert type="info" showIcon title="الاتصال بجهاز iPhone / iPad حقيقي" style={{ marginBottom: 16 }}
      description="يرجى تثبيت XDeviceBridge أولًا، وإضافة xdb إلى PATH، وإكمال إقران الجهاز وتجهيز DDI. يلزم xdb Server بإصدار 1.6.0 أو أحدث؛ ولا يتم الإقران تلقائيًا عند اكتشاف الأجهزة." />
    {error && <Alert type="error" showIcon title="فشل اكتشاف الجهاز" description={error} style={{ marginBottom: 16 }} />}
    {warnings.length > 0 && <Alert type="warning" showIcon title="تنبيه اكتشاف الجهاز" description={warnings.map(warning => typeof warning === "string" ? warning : JSON.stringify(warning)).join("；")} style={{ marginBottom: 16 }} />}
    <Form.Item label="الأجهزة المكتشفة" htmlFor="ios-device" extra="يمكنك أيضًا إدخال UDID يدويًا بالأسفل. بعد تغيير طريقة الاتصال أو منفذ الخدمة اضغط على التحديث.">
      <Select id="ios-device" loading={pending} value={devices.some(device => device.udid === value.udid) ? value.udid : undefined}
        placeholder={pending ? "جارٍ اكتشاف الأجهزة…" : "اختر جهازًا"} options={devices.map(device => ({ value: device.udid, label: `${device.name || device.udid} · ${device.state}` }))}
        onChange={udid => onChange({ ...value, udid })} />
    </Form.Item>
    <Form.Item label="UDID الجهاز" htmlFor="ios-udid" required validateStatus={value.udid.includes("\0") ? "error" : undefined}
      help={value.udid.includes("\0") ? "لا يمكن أن يحتوي UDID على NUL" : undefined}>
      <Input id="ios-udid" value={value.udid} onChange={event => onChange({ ...value, udid: event.target.value })} />
    </Form.Item>
    <Form.Item label="طريقة الاتصال" htmlFor="ios-connection">
      <Select id="ios-connection" value={value.connection} options={["Auto", "USB", "WiFi"].map(method => ({ value: method, label: method }))}
        onChange={connection => onChange({ ...value, connection })} />
    </Form.Item>
    <Form.Item label="طريقة الالتقاط" htmlFor="ios-screencap" required validateStatus={!value.screencap_methods.length ? "error" : undefined}
      help={!value.screencap_methods.length ? "يرجى اختيار طريقة التقاط واحدة على الأقل" : undefined}
      extra="يُفضَّل Stream للفيديو؛ وعند اختيار ScreenshotService معه يمكن الرجوع إلى التقاط بلا فقد. اختيار ScreenshotService وحده لا يشغّل الفيديو.">
      <Select id="ios-screencap" mode="multiple" value={value.screencap_methods}
        options={["Stream", "ScreenshotService"].map(method => ({ value: method, label: method }))}
        onChange={screencap_methods => onChange({ ...value, screencap_methods })} />
    </Form.Item>
    <Form.Item label="إعدادات الاتصال (JSON)" htmlFor="ios-config" validateStatus={configError ? "error" : undefined} help={configError}
      extra={'可设置 server_port、wifi_address、wifi_port、shared_control、max_bitrate、max_fps（0..240）、hardware_decode。Auto 下 wifi_address 留空优先 USB，填 "auto" 仅尝试 Wi-Fi。'}>
      <Input.TextArea id="ios-config" aria-describedby={configError ? "ios-config-error" : undefined} value={value.config} autoSize={{ minRows: 4, maxRows: 10 }}
        onChange={event => onChange({ ...value, config: event.target.value })} />
      {configError && <span id="ios-config-error" hidden>{configError}</span>}
    </Form.Item>
  </Form>;
}
