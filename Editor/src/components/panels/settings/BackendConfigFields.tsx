import { Form, Input, InputNumber, Switch, Select, Space, Tooltip } from "antd";
import type { FormItemProps } from "antd";
import styles from "./BackendConfigPanel.module.less";
import { InfoCircleOutlined } from "@ant-design/icons";
import { InterfaceEntryInput } from "@/features/project-interface/InterfaceEntryInput";
import type { ProjectInterfaceStatus } from "@/features/project-interface/types";
import type { BackendRuntimeConfig } from "@/services/protocols/ConfigProtocol";

const rootSourceLabels: Record<BackendRuntimeConfig["root_source"], string> = {
  cli: "معاملات سطر الأوامر",
  config: "ملف الإعدادات",
  cwd: "مجلد التشغيل",
};

function ConfigField({ label, extra, children, compact, toggle, ...props }: FormItemProps & {
  compact?: boolean;
  toggle?: boolean;
}) {
  return (
    <div className={styles.field}>
      <div className={styles.fieldRow}>
        {props.name ? (
  <label className={styles.label} htmlFor={String(props.name)}>{label}</label>
        ) : <span className={styles.label}>{label}</span>}
        <div className={toggle ? styles.toggle : compact ? styles.compact : styles.control}>
  <Form.Item {...props} style={{ marginBottom: 0 }}>{children}</Form.Item>
        </div>
      </div>
      {extra && <div className={styles.extra}>{extra}</div>}
    </div>
  );
}

export function BackendConfigFields({ runtimeConfig, interfaceStatus }: {
  runtimeConfig?: BackendRuntimeConfig;
  interfaceStatus?: ProjectInterfaceStatus;
}) {
  return <>
  {/* 服务器配置 */}
  <h4 className={styles.groupTitle}>إعدادات الخادم</h4>

  <ConfigField
    name="server_port" compact
    label={
      <span>
        监听端口
        <Tooltip title="منفذ استماع WebSocket، يلزم إعادة تشغيل الخدمة بعد التعديل">
          <InfoCircleOutlined
            style={{ marginLeft: 4, color: "var(--ant-color-text-secondary)" }}
          />
        </Tooltip>
      </span>
    }
    rules={[{ required: true, message: "يرجى إدخال رقم المنفذ" }]}
  >
    <InputNumber min={1} max={65535} style={{ width: "100%" }} />
  </ConfigField>

  <ConfigField
    name="server_host"
    label="المضيف"
    rules={[{ required: true, message: "يرجى إدخال عنوان المضيف" }]}
  >
    <Input placeholder="localhost" />
  </ConfigField>

  {/* 文件配置 */}
  <h4 className={styles.groupTitle}>إعدادات الملفات</h4>

  <ConfigField
    name="file_root"
    label={
      <span>
        根目录
        <Tooltip title="المجلد الجذر لفحص الملفات. إذا تُرك فارغًا يُستخدم مجلد تشغيل LocalBridge، ويلزم إعادة تشغيل الخدمة بعد التعديل.">
          <InfoCircleOutlined
            style={{ marginLeft: 4, color: "var(--ant-color-text-secondary)" }}
          />
        </Tooltip>
      </span>
    }
    extra={
      runtimeConfig ? (
        <span style={{ overflowWrap: "anywhere" }}>
          当前使用：{runtimeConfig.file_root}（来源：
          {rootSourceLabels[runtimeConfig.root_source]}）
        </span>
      ) : (
        "إذا تُرك فارغًا يُستخدم مجلد تشغيل LocalBridge."
      )
    }
  >
    <Input placeholder="إذا تُرك فارغًا يُستخدم مجلد التشغيل" />
  </ConfigField>

  <ConfigField
    name="file_exclude"
    label={
      <span>
        排除目录
        <Tooltip title="افصل بين عدة مجلدات بفاصلة">
          <InfoCircleOutlined
            style={{ marginLeft: 4, color: "var(--ant-color-text-secondary)" }}
          />
        </Tooltip>
      </span>
    }
  >
    <Input placeholder="node_modules, .git, dist" />
  </ConfigField>

  <ConfigField
    name="file_extensions"
    label={
      <span>
        文件类型
        <Tooltip title="افصل بين عدة لاحقات بفاصلة">
          <InfoCircleOutlined
            style={{ marginLeft: 4, color: "var(--ant-color-text-secondary)" }}
          />
        </Tooltip>
      </span>
    }
  >
    <Input placeholder=".json, .jsonc" />
  </ConfigField>

  <ConfigField
    name="file_max_depth" compact
    label={
      <span>
        最大扫描深度
        <Tooltip title="أقصى عمق لفحص المجلدات، و0 يعني بلا حد">
          <InfoCircleOutlined
            style={{ marginLeft: 4, color: "var(--ant-color-text-secondary)" }}
          />
        </Tooltip>
      </span>
    }
  >
    <InputNumber min={0} style={{ width: "100%" }} placeholder="10" />
  </ConfigField>

  <ConfigField
    name="file_max_files" compact
    label={
      <span>
        最大文件数量
        <Tooltip title="أقصى عدد للملفات التي يتم فحصها، و0 يعني بلا حد">
          <InfoCircleOutlined
            style={{ marginLeft: 4, color: "var(--ant-color-text-secondary)" }}
          />
        </Tooltip>
      </span>
    }
  >
    <InputNumber
      min={0}
      style={{ width: "100%" }}
      placeholder="10000"
    />
  </ConfigField>

  {/* 日志配置 */}
  <h4 className={styles.groupTitle}>إعدادات السجلات</h4>

  <ConfigField name="log_level" compact label="مستوى السجل">
    <Select
      options={[
        { label: "DEBUG", value: "DEBUG" },
        { label: "INFO", value: "INFO" },
        { label: "WARN", value: "WARN" },
        { label: "ERROR", value: "ERROR" },
      ]}
    />
  </ConfigField>

  <ConfigField name="log_dir" label="مجلد السجلات">
    <Input placeholder="مجلد إخراج السجلات" />
  </ConfigField>

  <ConfigField
    name="log_push_to_client" toggle
    label="بث السجلات"
    valuePropName="checked"
  >
    <Switch checkedChildren="مفعّل" unCheckedChildren="معطّل" />
  </ConfigField>

  <h4 className={styles.groupTitle}>Project Interface</h4>
  <ConfigField
    name="interface_path"
    label="مسار الدخول"
    extra="يُحفظ بشكل مستقل لكل مجلد جذر للمشروع قيد التشغيل، ويتبدل تلقائيًا عند تغيير المشروع. إذا تُرك فارغًا يتم البحث تلقائيًا؛ ويمكن إدخال مسار مطلق أو مسار نسبي إلى المجلد الجذر للمشروع الحالي."
  >
    <InterfaceEntryInput status={interfaceStatus} rootPath={runtimeConfig?.file_root} />
  </ConfigField>
  {interfaceStatus && (
    <ConfigField label="الحالة الحالية">
      <Space orientation="vertical" size={4}>
        <span>
          {interfaceStatus.state} · {interfaceStatus.mode === "auto" ? "بحث تلقائي" : "مدخل صريح"}
        </span>
        {interfaceStatus.effectivePath && <span>{interfaceStatus.effectivePath}</span>}
        {interfaceStatus.diagnostics?.[0] && (
          <span style={{ color: "var(--ant-color-error)" }}>{interfaceStatus.diagnostics[0].message}</span>
        )}
      </Space>
    </ConfigField>
  )}
  </>;
}
