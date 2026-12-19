import { DebugSetupChecks } from "../DebugSetupChecks";
import { useState } from "react";
import { modal } from "@/utils/ui/antdAppApi";
import { List } from "../../../../components/SimpleList";
import {
  Typography,
  Button,
  Input,
  Space,
  Tag,
  Alert,
  Select,
  Checkbox,
  Switch,
  Collapse,
  InputNumber,
  Segmented,
} from "antd";
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { DebugSection } from "../DebugSection";
import { DebugFlowScopeIntro } from "../DebugFlowScopeIntro";
import styles from "./SetupPanel.module.less";
import { ProjectInterfaceOptions } from "@/features/project-interface/ProjectInterfaceOptions";
import type { DebugModalController } from "../../hooks/useDebugModalController";
import type { DebugAgentProfile, DebugArtifactPolicy } from "../../types";
import {
  DEFAULT_DEBUG_AGENT_TIMEOUT_MS,
  getDebugAgentProfileKey,
} from "../../utils/agentProfile";
import { stringArray } from "../../utils/modalUtils";
import { ProjectInterfaceAgentSection } from "./ProjectInterfaceAgentSection";

const { Text } = Typography;

type BooleanArtifactPolicyKey =
  | "includeRawImage"
  | "includeDrawImage"
  | "includeActionDetail"
  | "captureConfig";

const artifactPolicyOptions: Array<{
  value: BooleanArtifactPolicyKey;
  label: string;
}> = [
  { value: "includeRawImage", label: "الصورة الأصلية (Raw Image)" },
  { value: "includeDrawImage", label: "صورة الرسم (Draw Image)" },
  { value: "includeActionDetail", label: "تفاصيل الإجراء (Action Detail)" },
  { value: "captureConfig", label: "إعدادات الالتقاط الفعالة (CaptureConfig)" },
];

export function SetupPanel({
  controller,
}: {
  controller: DebugModalController;
}) {
  const [expandedSections, setExpandedSections] = useState<string[]>(["profile", "resources"]);
  const configureSection = (section: "resources" | "controller") => {
    setExpandedSections((current) => current.includes(section) ? current : [...current, section]);
    requestAnimationFrame(() => document.getElementById(`debug-setup-${section}`)?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <DebugSection title="حول MPE FlowScope (وحدة التصحيح)">
        <DebugFlowScopeIntro />
      </DebugSection>
      <DebugSetupChecks controller={controller} onConfigure={configureSection} />
      <ConfigurationSourceSection controller={controller} />
      <Collapse
        activeKey={expandedSections}
        onChange={(keys) => setExpandedSections(Array.isArray(keys) ? keys : [keys])}
        items={[
          {
            key: "profile",
            label: "إعدادات التصحيح",
            children: <ProfileSection controller={controller} />,
          },
          {
            key: "resources",
            label: <span id="debug-setup-resources">مسار الموارد (Resource)</span>,
            children: <ResourceSection controller={controller} />,
          },
          {
            key: "controller",
            label: <span id="debug-setup-controller">المتحكم (Controller)</span>,
            children: <ControllerSection controller={controller} />,
          },
          {
            key: "agent",
            label: "الوكيل (Agent)",
            children: <AgentSection controller={controller} />,
          },
        ]}
      />
    </Space>
  );
}

function ConfigurationSourceSection({ controller }: { controller: DebugModalController }) {
  const pi = controller.projectInterface;
  const ready = pi.status?.state === "ready";
  return (
    <DebugSection title="مصدر إعدادات التصحيح">
      <Space orientation="vertical" size={10} style={{ width: "100%" }}>
        <Segmented
          value={pi.mode}
          onChange={(value) => pi.setMode(value as "project_interface" | "manual")}
          options={[
            { label: "Project Interface", value: "project_interface", disabled: !ready },
            { label: "يدويًا", value: "manual" },
          ]}
        />
        {pi.status && !ready && (
          <Alert
            type={pi.status.state === "not_found" ? "info" : "error"}
            showIcon
            title={pi.status.state === "not_found" ? "لم يتم العثور على interface.json" : "واجهة المشروع (Project Interface) غير متاحة"}
            description={pi.error ?? pi.status.diagnostics?.[0]?.message}
          />
        )}
        {ready && pi.snapshot && (
          <Space wrap>
            <Tag color="green">{String(pi.snapshot.document.label ?? pi.snapshot.document.name ?? "Project Interface")}</Tag>
            <Tag>{pi.status?.mode === "explicit" ? "مدخل صريح" : "بحث تلقائي"}</Tag>
            <Text type="secondary">{pi.status?.effectivePath}</Text>
          </Space>
        )}
      </Space>
    </DebugSection>
  );
}

function agentResultKey(agent: DebugAgentProfile, index: number): string {
  return getDebugAgentProfileKey(agent) ?? `agent-${index + 1}`;
}

function ProfileSection({ controller }: { controller: DebugModalController }) {
  const {
    profileState,
    invalidateResourcePreflight,
  } = controller;

  const handleCreateProfile = () => {
    profileState.createProfile();
    invalidateResourcePreflight();
  };
  const handleDeleteProfile = () => {
    modal.confirm({
      title: "حذف إعدادات التصحيح",
      content: `هل تريد حذف «${profileState.profile.name}»؟`,
      okText: "حذف",
      okButtonProps: { danger: true },
      cancelText: "إلغاء",
      onOk: () => {
        profileState.deleteProfile(profileState.activeProfileId);
        invalidateResourcePreflight();
      },
    });
  };

  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <DebugSection title="الإعدادات الأساسية">
        <Space orientation="vertical" style={{ width: "100%" }}>
          <Space.Compact style={{ width: "100%" }}>
            <Select
              value={profileState.activeProfileId}
              style={{ flex: 1 }}
              onChange={(profileId) => {
                profileState.setActiveProfile(profileId);
                invalidateResourcePreflight();
              }}
              options={profileState.profiles.map((profile) => ({
                value: profile.id,
                label: profile.profile.name,
              }))}
            />
            <Button icon={<PlusOutlined />} onClick={handleCreateProfile}>
              إعداد جديد
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={handleDeleteProfile}
              disabled={profileState.profiles.length <= 1}
            >
              حذف الإعداد
            </Button>
          </Space.Compact>
          <Space.Compact>
            <Button disabled>الاسم</Button>
            <Input
              value={profileState.profile.name}
              onChange={(event) =>
                profileState.updateProfile({ name: event.target.value })
              }
            />
          </Space.Compact>
          <Select
            value={profileState.profile.savePolicy}
            style={{ width: 240 }}
            onChange={(savePolicy) =>
              profileState.updateProfile({ savePolicy })
            }
            options={[
              { value: "sandbox", label: "لقطة معزولة (Sandbox)" },
              { value: "save-open-files", label: "حفظ الملفات المفتوحة" },
              { value: "use-disk", label: "استخدام ملفات القرص" },
            ]}
          />
        </Space>
      </DebugSection>
      <DebugSection title="سياسة المخرجات (Artifact Policy)">
        <Space wrap>
          {artifactPolicyOptions.map((option) => (
            <Checkbox
              key={option.value}
              checked={profileState.artifactPolicy[option.value]}
              onChange={(event) =>
                profileState.setArtifactPolicy({
                  ...profileState.artifactPolicy,
                  [option.value]: event.target.checked,
                })
              }
            >
              {option.label}
            </Checkbox>
          ))}
        </Space>
      </DebugSection>
    </Space>
  );
}

function ResourceSection({ controller }: { controller: DebugModalController }) {
  const {
    profileState,
    updateResourcePaths,
    resourceBundles,
  } = controller;

  if (controller.projectInterface.mode === "project_interface" && controller.projectInterface.status?.state === "ready") {
    return <ProjectInterfaceResourceSection controller={controller} />;
  }

  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <Select
        mode="tags"
        style={{ width: "100%" }}
        value={profileState.profile.resourcePaths}
        onChange={updateResourcePaths}
        placeholder="اختر مسار الموارد (Resource) أو أدخله"
        options={resourceBundles.map((bundle) => ({
          value: bundle.abs_path,
          label: `${bundle.name} · ${bundle.abs_path}`,
        }))}
      />
      <List
        size="small"
        bordered
        dataSource={resourceBundles}
        locale={{ emptyText: "لم يتم تحميل حزمة الموارد (Resource Bundle) بعد" }}
        renderItem={(bundle) => (
          <List.Item>
            <Space wrap>
              <Text strong>{bundle.name}</Text>
              <Tag color={bundle.has_pipeline ? "green" : "default"}>
                pipeline
              </Tag>
                  <Tag color={bundle.has_image ? "green" : "default"}>صور</Tag>
              <Text type="secondary">{bundle.abs_path}</Text>
            </Space>
          </List.Item>
        )}
      />
    </Space>
  );
}

function ProjectInterfaceResourceSection({ controller }: { controller: DebugModalController }) {
  const pi = controller.projectInterface;

  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <Space wrap>
        <Select
          style={{ minWidth: 220 }}
          value={pi.controllerName || undefined}
          onChange={pi.setControllerName}
          options={pi.controllers.map((item) => ({ value: String(item.name), label: String(item.label ?? item.name) }))}
          placeholder="Controller"
        />
        <Select
          style={{ minWidth: 220 }}
          value={pi.resourceName || undefined}
          onChange={pi.setResourceName}
          options={pi.resources.map((item) => ({ value: String(item.name), label: String(item.label ?? item.name) }))}
          placeholder="Resource"
        />
        <Tag color={pi.error ? "error" : pi.context ? "green" : "processing"}>{pi.error ? "الإعدادات تحتاج معالجة" : pi.context ? "السياق جاهز" : "جارٍ التحليل"}</Tag>
      </Space>
      {pi.error && <Alert type="error" showIcon title={pi.error} />}
      <Select
        aria-label="سياق مهمة PI"
        style={{ width: "100%" }}
        value={pi.taskName}
        onChange={pi.selectTask}
        options={[{ value: "", label: "إعدادات البيئة فقط (دون تطبيق خيارات المهمة)" }, ...(pi.snapshot?.document.task ?? []).map(task => ({ value: task.name, label: task.label ?? task.name }))]}
      />
      <ProjectInterfaceOptions plan={pi.context} channel="debug" />
      {controller.overrideEntries.length > 0 && <Alert type="info" showIcon title="سيتم أيضًا تطبيق تجاوزات التصحيح في هذه المرة، وأولويتها أعلى من إعدادات PI." />}
      <List
        size="small"
        bordered
        dataSource={pi.context?.resourcePaths ?? []}
        locale={{ emptyText: "جارٍ تحليل مسارات موارد واجهة المشروع" }}
        renderItem={(path) => <List.Item><Text code>{path}</Text></List.Item>}
      />

    </Space>
  );
}


function ControllerSection({
  controller,
}: {
  controller: DebugModalController;
}) {
  const { mfwState, controllerDisplayName } = controller;

  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <DebugSection title="المتحكم الحالي (Controller)">
        <Space wrap>
          <Tag
            color={mfwState.connectionStatus === "connected" ? "green" : "red"}
          >
            {mfwState.connectionStatus}
          </Tag>
          <Tag>{mfwState.controllerType ?? "بدون نوع"}</Tag>
          <Tag>الاسم {controllerDisplayName}</Tag>
          <Tag>{mfwState.controllerId ?? "بدون معرّف متحكم"}</Tag>
        </Space>
      </DebugSection>
      <Alert
        type="info"
        showIcon
        title="إمكانات المتحكم"
        description="طلبات التشغيل تستخدم المتحكم المتصل تلقائيًا"
      />
    </Space>
  );
}

function AgentSection({ controller }: { controller: DebugModalController }) {
  const {
    profileState,
    diagnosticsState,
    agentTestResults,
    testingAgentIds,
    testAgent,
  } = controller;
  if (controller.projectInterface.mode === "project_interface" && controller.projectInterface.status?.state === "ready") {
    return <ProjectInterfaceAgentSection controller={controller} />;
  }
  const agents = profileState.profile.agents ?? [];
  const agentDiagnostics = diagnosticsState.diagnostics.filter(
    (d) => typeof d.code === "string" && d.code.startsWith("debug.agent."),
  );
  const updateAgent = (index: number, updates: Partial<DebugAgentProfile>) => {
    profileState.setAgents(
      agents.map((agent, agentIndex) =>
        agentIndex === index ? { ...agent, ...updates } : agent,
      ),
    );
  };
  const addAgent = () => {
    profileState.setAgents([
      ...agents,
      {
        id: `agent-${agents.length + 1}`,
        enabled: false,
        transport: "identifier",
        identifier: "",
        timeoutMs: DEFAULT_DEBUG_AGENT_TIMEOUT_MS,
        required: true,
      },
    ]);
  };

  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <Button icon={<PlusOutlined />} onClick={addAgent}>
        إضافة وكيل (Agent)
      </Button>
      <List
        bordered
        style={{ padding: "0 12px" }}
        dataSource={agents}
        locale={{ emptyText: "لم يتم ضبط الوكيل (Agent)" }}
        renderItem={(agent, index) => {
          const resultKey = agentResultKey(agent, index);
          const testResult = agentTestResults[resultKey];

          return (
            <List.Item
              actions={[
                <Button
                  key="delete"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() =>
                    profileState.setAgents(
                      agents.filter((_, agentIndex) => agentIndex !== index),
                    )
                  }
                />,
              ]}
              style={{ padding: "14px 0 16px", alignItems: "flex-start" }}
            >
              <div className={styles.agentItemContent}>
                <div className={styles.agentFields}>
                  <Switch
                    className={styles.agentEnabled}
                    checked={agent.enabled}
                    onChange={(enabled) => updateAgent(index, { enabled })}
                  />
                  <Select
                    className={styles.agentTransport}
                    value={agent.transport}
                    onChange={(transport) => updateAgent(index, { transport })}
                    options={[
                      { value: "identifier", label: "المعرّف (Identifier)" },
                      { value: "tcp", label: "TCP" },
                    ]}
                  />
                  {agent.transport === "tcp" ? (
                    <InputNumber
                      className={styles.agentNumeric}
                      value={agent.tcpPort}
                      min={1}
                      max={65535}
                      placeholder="منفذ TCP"
                      onChange={(tcpPort) =>
                        updateAgent(index, { tcpPort: tcpPort ?? undefined })
                      }
                    />
                  ) : (
                    <Input
                      className={styles.agentIdentifier}
                      value={agent.identifier}
                      onChange={(event) =>
                        updateAgent(index, { identifier: event.target.value })
                      }
                      placeholder="معرّف الوكيل (Identifier)"
                    />
                  )}
                  <InputNumber
                    className={styles.agentNumeric}
                    value={agent.timeoutMs}
                    min={0}
                    step={100}
                    placeholder="المهلة بالميلي ثانية"
                    onChange={(timeoutMs) =>
                      updateAgent(index, { timeoutMs: timeoutMs ?? undefined })
                    }
                  />
                  <Checkbox
                    className={styles.agentRequired}
                    checked={agent.required ?? true}
                    onChange={(event) =>
                      updateAgent(index, { required: event.target.checked })
                    }
                  >
                    مطلوب
                  </Checkbox>
                </div>
                <div className={styles.agentActions}>
                  <Button
                    size="small"
                    icon={<ReloadOutlined />}
                    loading={testingAgentIds.has(resultKey)}
                    onClick={() => testAgent(agent)}
                  >
                    اختبار الاتصال
                  </Button>
                </div>
                {testResult && (
                  <Alert
                    className={styles.agentResult}
                    type={testResult.success ? "success" : "error"}
                    showIcon
                    title={testResult.message}
                    description={
                      testResult.success ? (
                        <Text type="secondary">
                          انقطع اختبار الاتصال؛ سيُعاد الاتصال وفق الإعداد الحالي عند التشغيل الفعلي.
                        </Text>
                      ) : (
                        <Text type="secondary">
                          من الأسباب الشائعة: عدم تشغيل وكيل المشروع، أو اختلاف إصدار وكيل المشروع
                          (عادةً إصدار مكتبة maafw في python/go) عن اعتماد MPE
                          (يمكن تغييره يدويًا عبر مسار Lib
                          المُدخل)، أو عدم نجاح تحميل الموارد قبل الاتصال.
                        </Text>
                      )
                    }
                  />
                )}
              </div>
            </List.Item>
          );
        }}
      />
      <DebugSection title="تشخيص الوكيل (Agent) الأخير">
        <List
          size="small"
          dataSource={agentDiagnostics}
          locale={{ emptyText: "لا يوجد تشخيص للوكيل (Agent)" }}
          renderItem={(diagnostic) => (
            <List.Item>
              <Space orientation="vertical" style={{ width: "100%" }}>
                <Space>
                  <Tag>{diagnostic.severity}</Tag>
                  <Text>{diagnostic.message}</Text>
                </Space>
                <Space wrap>
                  {stringArray(diagnostic.data?.customRecognitions).map(
                    (name) => (
                      <Tag key={`reco-${name}`} color="blue">
                        reco {name}
                      </Tag>
                    ),
                  )}
                  {stringArray(diagnostic.data?.customActions).map((name) => (
                    <Tag key={`act-${name}`} color="purple">
                      act {name}
                    </Tag>
                  ))}
                </Space>
              </Space>
            </List.Item>
          )}
        />
      </DebugSection>
      <DebugSection title="إعدادات تشغيل الوكيل (Agent)">
        <Space orientation="vertical" style={{ width: "100%" }}>
          <Space wrap>
            <Tag>المُعدّ {agents.length}</Tag>
            <Tag color="green">
              المفعّل {agents.filter((agent) => agent.enabled).length}
            </Tag>
            <Tag color="purple">
              متصل{" "}
              {
                agentDiagnostics.filter(
                  (diagnostic) => diagnostic.code === "debug.agent.connected",
                ).length
              }
            </Tag>
          </Space>
          <Text type="secondary">
            تُحفظ إعدادات الوكيل (Agent) محليًا مع إعدادات التصحيح؛ ويتحقق اختبار الاتصال من الوكيل الخارجي المُشغَّل فقط، ثم يُقطع الاتصال فورًا بعد الانتهاء، وعند التشغيل الفعلي يُعاد الاتصال.
          </Text>
        </Space>
      </DebugSection>
    </Space>
  );
}
