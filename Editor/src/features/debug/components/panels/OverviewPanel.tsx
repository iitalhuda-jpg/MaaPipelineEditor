import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Alert, Button, Checkbox, Select, Space, Typography } from "antd";
import {
  CaretRightOutlined,
  FileSearchOutlined,
  FormatPainterOutlined,
  NodeIndexOutlined,
  StopOutlined,
} from "@ant-design/icons";
import type { editor as MonacoEditor } from "monaco-editor";
import { DebugSection } from "../DebugSection";
import { DebugSetupChecks } from "../DebugSetupChecks";
import type { DebugModalController } from "../../hooks/useDebugModalController";
import {
  findDebugRunFirstTimestamp,
  formatDebugRunDisplayName,
} from "../../utils/runDisplayName";
import { useConfigStore } from "@/stores/app/configStore";
import {
  formatDebugPipelineOverrideDraft,
  hasDebugPipelineOverrideDraftContent,
} from "../../utils/pipelineOverride";
import {
  clearMfwJsonCompletionContext,
  createMfwJsonEditorOptions,
  ensureMfwJsonCompletionProvider,
  setMfwJsonCompletionContext,
} from "../../../../components/json/mfwJsonCompletion";
import { MfwJsonEditor } from "../../../../components/json/MfwJsonEditor";
import { getDebugNodeTargetKey } from "../../selectors/snapshot";

const { Text } = Typography;

const runControlStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  flexWrap: "wrap",
};

const nodePickerStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  flex: "0 1 500px",
  minWidth: 0,
  flexWrap: "wrap",
};

const nodeSelectStyle: CSSProperties = {
  width: 300,
  maxWidth: "100%",
};

const includeAllNodesCheckboxStyle: CSSProperties = {
  whiteSpace: "nowrap",
};

const runActionsStyle: CSSProperties = {
  flex: "0 1 auto",
};

const runSummaryStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const overrideSectionStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const overrideToolbarStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  flexWrap: "wrap",
};

const overrideEditorContainerStyle: CSSProperties = {
  border: "1px solid rgba(5, 5, 5, 0.12)",
  borderRadius: 6,
  overflow: "hidden",
};

const sessionManagerStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  flexWrap: "wrap",
};

const sessionSelectStyle: CSSProperties = {
  flex: "1 1 420px",
  minWidth: 320,
};

const metaListStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  columnGap: 16,
  rowGap: 6,
  width: "100%",
};

const metaItemStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "baseline",
  gap: 4,
  minWidth: 0,
  overflowWrap: "anywhere",
};

const metaItemWideStyle: CSSProperties = {
  ...metaItemStyle,
  flex: "1 1 240px",
};

const metaValueStyle: CSSProperties = {
  minWidth: 0,
  overflowWrap: "anywhere",
  wordBreak: "break-word",
};

export function OverviewPanel({
  controller,
}: {
  controller: DebugModalController;
}) {

  const {
    capabilityStatus,
    capabilityError,
    lastError,
    debugReadiness,
    availableModeIds,
    runTargetNodes,
    includeAllJsonRunTargets,
    selectedRunTargetNode,
    selectedRunTargetKey,
    session,
    activeRun,
    summary,
    lastRunMode,
    events,
    liveSummary,
    displaySessions,
    selectedDisplaySessionIds,
    latestDisplaySessionId,
    allNodeExecutionRecords,
    nodeExecutionResolverNodes,
    startRun,
    stopRun,
    stopPending,
    selectPipelineNode,
    setIncludeAllJsonRunTargets,
    selectDisplaySessions,
    selectLatestDisplaySession,
    selectAllDisplaySessions,
    openNodeExecutionRecord,
    overrideDraft,
    overrideEntries,
    overrideValidationError,
    setOverrideDraft,
    resetOverrideDraft,
  } = controller;
  const jsonIndent = useConfigStore((state) => state.configs.jsonIndent);
  const [overrideEditorModel, setOverrideEditorModel] =
    useState<MonacoEditor.ITextModel>();
  const nodeOptions = useMemo(
    () =>
      runTargetNodes.map((node) => ({
        value: getDebugNodeTargetKey(node),
        label: node.displayName,
      })),
    [runTargetNodes],
  );
  const nodeSearchTextMap = useMemo(() => {
    const map = new Map<string, string>();
    runTargetNodes.forEach((node) => {
      map.set(
        getDebugNodeTargetKey(node),
        [
          node.displayName,
          node.runtimeName,
          node.fileId,
          node.sourcePath,
        ]
          .filter(Boolean)
          .join(" "),
      );
    });
    return map;
  }, [runTargetNodes]);
  const displaySessionOptions = useMemo(
    () =>
      displaySessions.map((item) => ({
        value: item.id,
        label: `${formatDebugRunDisplayName(item.runId, item.startedAt)} · ${
          item.status ?? "-"
        } · ${item.eventCount} حدث`,
      })),
    [displaySessions],
  );
  const displaySessionSearchTextMap = useMemo(() => {
    const map = new Map<string, string>();
    displaySessions.forEach((item) => {
      map.set(
        item.id,
        [
          item.id,
          item.sessionId,
          item.runId,
          item.mode,
          item.status,
          item.startedAt,
        ]
          .filter(Boolean)
          .join(" "),
      );
    });
    return map;
  }, [displaySessions]);
  const hasSelectedNode = Boolean(selectedRunTargetNode);
  const runLocked = ["preparing", "running", "stopping"].includes(
    session?.status ?? "idle",
  );
  const canStartRun = debugReadiness.ready && !runLocked;
  const canStopRun = session?.status === "preparing" || (session?.status === "running" && Boolean(activeRun?.runId));
  const failedNodeExecutionRecords = useMemo(
    () => allNodeExecutionRecords.filter((record) => record.hasFailure),
    [allNodeExecutionRecords],
  );
  const latestFailedNodeExecutionRecord = useMemo(
    () =>
      [...failedNodeExecutionRecords].sort(
        (a, b) => b.lastSeq - a.lastSeq || b.firstSeq - a.firstSeq,
      )[0],
    [failedNodeExecutionRecords],
  );
  const openLatestFailedNode = () => {
    if (!latestFailedNodeExecutionRecord) return;
    openNodeExecutionRecord(latestFailedNodeExecutionRecord);
  };
  const currentRunId = activeRun?.runId ?? summary.runId;
  const currentRunLabel = formatDebugRunDisplayName(
    currentRunId,
    activeRun?.startedAt ?? findDebugRunFirstTimestamp(currentRunId, events),
  );
  const displaySessionSelectionLabel =
    displaySessions.length === 0
      ? "لا يوجد"
      : `${selectedDisplaySessionIds.length}/${displaySessions.length}`;
  const overrideSummaryText = overrideValidationError
    ? "JSON الحالي غير صالح، وسيتم منع بدء التصحيح."
    : overrideEntries.length > 0
      ? `سيتم تجاوز ${overrideEntries.length} من عقد وقت التشغيل.`
      : "لا يوجد Override إضافي، وسيتم استخدام Pipeline الأساسي مباشرة.";
  const overrideEditorOptions = useMemo(
    () => createMfwJsonEditorOptions(jsonIndent, { fontSize: 13 }),
    [jsonIndent],
  );
  const overrideNodeNameSuggestions = useMemo(() => {
    const seen = new Set<string>();
    return nodeExecutionResolverNodes
      .filter((node) => {
        const runtimeName = node.runtimeName.trim();
        if (!runtimeName || runtimeName.startsWith("__mpe")) {
          return false;
        }
        if (seen.has(runtimeName)) {
          return false;
        }
        seen.add(runtimeName);
        return true;
      })
      .map((node) => ({
        label: node.runtimeName,
        detail: node.sourcePath
          ? `${node.displayName} · ${node.sourcePath}`
          : node.displayName,
      }));
  }, [nodeExecutionResolverNodes]);
  const overrideDefaultCollapsed =
    !hasDebugPipelineOverrideDraftContent(overrideDraft);
  const showLastError =
    lastError && lastError.message !== summary.failure?.message;

  useEffect(() => {
    if (!overrideEditorModel) {
      return;
    }
    setMfwJsonCompletionContext(overrideEditorModel, {
      nodeNameSuggestions: overrideNodeNameSuggestions,
    });
    return () => {
      clearMfwJsonCompletionContext(overrideEditorModel);
    };
  }, [overrideEditorModel, overrideNodeNameSuggestions]);

  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <DebugSetupChecks controller={controller} compact />
      {capabilityStatus === "error" && (
        <Alert
          type="error"
          showIcon
          title="فشل قراءة إمكانات التصحيح"
          description={capabilityError}
        />
      )}
      {showLastError && (
        <Alert
          type="error"
          showIcon
          title={lastError.code}
          description={lastError.message}
        />
      )}
      {summary.failure && (
        <Alert
          type="error"
          showIcon
          title={
            summary.failure.source === "maafw"
              ? "خطأ تشغيل MaaFramework"
              : "فشل تشغيل التصحيح"
          }
          description={
            <span style={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
              {summary.failure.message}
            </span>
          }
        />
      )}
      <DebugSection title="التشغيل الحالي / الأحدث">
        <div style={runSummaryStyle}>
          <div style={runControlStyle}>
            <div style={nodePickerStyle}>
              <Select
                showSearch
                value={selectedRunTargetKey}
                style={nodeSelectStyle}
                placeholder="ابحث عن عقدة Pipeline واختَرها"
                filterOption={(input, option) =>
                  String(nodeSearchTextMap.get(option?.value ?? "") ?? "")
                    .toLowerCase()
                    .includes(input.trim().toLowerCase())
                }
                onChange={selectPipelineNode}
                options={nodeOptions}
                notFoundContent="لا توجد عقد Pipeline قابلة للتصحيح في المخطط الحالي"
                optionRender={(option) => {
                  const node = runTargetNodes.find(
                    (item) => getDebugNodeTargetKey(item) === option.value,
                  );
                  if (!node) return option.label;
                  return (
                    <Space orientation="vertical" size={0}>
                      <Text>{node.displayName}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {node.fileId} · {node.runtimeName}
                      </Text>
                    </Space>
                  );
                }}
              />
              <Checkbox
                checked={includeAllJsonRunTargets}
                style={includeAllNodesCheckboxStyle}
                onChange={(event) =>
                  setIncludeAllJsonRunTargets(event.target.checked)
                }
              >
                البحث عن العقدة عبر الملفات
              </Checkbox>
            </div>
            <Space wrap style={runActionsStyle}>
              <Button
                type="primary"
                icon={<CaretRightOutlined />}
                onClick={() =>
                  startRun("run-from-node", selectedRunTargetNode)
                }
                disabled={
                  !canStartRun ||
                  !hasSelectedNode ||
                  !availableModeIds.has("run-from-node")
                }
              >
                تشغيل من هذه العقدة
              </Button>
              <Button
                icon={<CaretRightOutlined />}
                onClick={() =>
                  startRun("single-node-run", selectedRunTargetNode)
                }
                disabled={
                  !canStartRun ||
                  !hasSelectedNode ||
                  !availableModeIds.has("single-node-run")
                }
              >
                تشغيل عقدة واحدة
              </Button>
              <Button
                icon={<FileSearchOutlined />}
                onClick={() =>
                  startRun("recognition-only", selectedRunTargetNode)
                }
                disabled={
                  !canStartRun ||
                  !hasSelectedNode ||
                  !availableModeIds.has("recognition-only")
                }
              >
                التعرف فقط
              </Button>
              <Button
                danger
                icon={<CaretRightOutlined />}
                onClick={() => startRun("action-only", selectedRunTargetNode)}
                disabled={
                  !canStartRun ||
                  !hasSelectedNode ||
                  !availableModeIds.has("action-only")
                }
              >
                الإجراء فقط
              </Button>
              <Button
                danger
                icon={<StopOutlined />}
                onClick={stopRun}
                loading={stopPending}
                disabled={!canStopRun || stopPending}
              >
                {stopPending ? "جارٍ الإيقاف…" : "إيقاف"}
              </Button>
            </Space>
          </div>
          <div style={metaListStyle}>
            <MetaItem
              label="الجلسة"
              value={summary.sessionId ?? session?.sessionId ?? "لم تُنشأ جلسة"}
              wide
            />
            <MetaItem label="الحالة" value={session?.status ?? summary.status} />
            <MetaItem label="التشغيل" value={currentRunLabel} />
            <MetaItem label="الوضع" value={summary.runMode ?? lastRunMode} />
            <MetaItem label="العرض" value={displaySessionSelectionLabel} />
            <MetaItem label="الأحداث" value={events.length} />
            <MetaItem
              label="الأحداث المباشرة"
              value={liveSummary.lastEvent?.seq ?? 0}
            />
            <MetaItem
              label="العقدة الحالية"
              value={summary.currentRuntimeName ?? "-"}
              wide
            />
            <MetaItem label="التتبع" value="مباشر" />
            <MetaItem label="تمت زيارتها" value={summary.visitedNodeIds.length} />
            <MetaItem label="فشلت" value={summary.failedNodeIds.length} />
          </div>
          <div style={metaListStyle}>
            <MetaItem
              label="المدة"
              value={`${summary.durationMs ?? 0}ms`}
            />
            <MetaItem
                  label="العقدة"
              value={summary.visitedNodeIds.length + summary.failedNodeIds.length}
            />
            <MetaItem
              label="التعرف"
              value={summary.recognitionCount}
            />
            <MetaItem
              label="الإجراء"
              value={summary.actionCount}
            />
            <MetaItem
              label="المخرجات"
              value={summary.artifactRefCount}
            />
            <MetaItem
              label="الجلسة"
              value={displaySessions.length || 1}
            />
          </div>
          {displaySessions.length > 0 && (
            <div style={sessionManagerStyle}>
              <Select
                mode="multiple"
                allowClear
                value={selectedDisplaySessionIds}
                style={sessionSelectStyle}
                placeholder="اختر جلسة التصحيح المراد عرضها"
                options={displaySessionOptions}
                onChange={selectDisplaySessions}
                filterOption={(input, option) =>
                  String(
                    displaySessionSearchTextMap.get(option?.value ?? "") ??
                      "",
                  )
                    .toLowerCase()
                    .includes(input.trim().toLowerCase())
                }
                optionRender={(option) => {
                  const item = displaySessions.find(
                    (sessionItem) => sessionItem.id === option.value,
                  );
                  if (!item) return option.label;
                  return (
                    <Space orientation="vertical" size={0}>
                      <Text>
                        {formatDebugRunDisplayName(item.runId, item.startedAt)}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.status ?? "-"} · {item.eventCount} حدث ·{" "}
                        {item.sessionId.slice(0, 8)}
                      </Text>
                    </Space>
                  );
                }}
              />
              <Space wrap>
                <Button
                  size="small"
                  onClick={selectLatestDisplaySession}
                  disabled={!latestDisplaySessionId}
                >
                  الأحدث فقط
                </Button>
                <Button
                  size="small"
                  onClick={selectAllDisplaySessions}
                  disabled={displaySessions.length === 0}
                >
                  تحديد الكل
                </Button>
              </Space>
            </div>
          )}
        </div>
      </DebugSection>
      <DebugSection
        title="تجاوز وقت التشغيل (Override)"
        collapsible
        defaultCollapsed={overrideDefaultCollapsed}
      >
        <div style={overrideSectionStyle}>
          <div style={overrideToolbarStyle}>
            <Text type="secondary">
                بنية متوافقة مع `pipeline_override` في MaaFW:
              {` { "RuntimeName": { ...partial pipeline... } } `}
            </Text>
            <Space wrap>
              <Button
                size="small"
                icon={<FormatPainterOutlined />}
                onClick={() =>
                  setOverrideDraft(
                    formatDebugPipelineOverrideDraft(overrideDraft, jsonIndent),
                  )
                }
              >
                تنسيق
              </Button>
              <Button size="small" onClick={resetOverrideDraft}>
                مسح
              </Button>
            </Space>
          </div>
          <div style={overrideEditorContainerStyle}>
            <MfwJsonEditor
              height={260}
              language="json"
              value={overrideDraft}
              onChange={(value) => setOverrideDraft(value ?? "")}
              onMount={(editorInstance, monaco) => {
                ensureMfwJsonCompletionProvider(monaco);
                setOverrideEditorModel(editorInstance.getModel() ?? undefined);
              }}
              options={overrideEditorOptions}
              theme="vs"
            />
          </div>
          <Text type="secondary">{overrideSummaryText}</Text>
          {overrideValidationError && (
            <Alert
              type="error"
              showIcon
              title="صيغة Override JSON غير صالحة"
              description={overrideValidationError}
            />
          )}
        </div>
      </DebugSection>
      {failedNodeExecutionRecords.length > 0 &&
        latestFailedNodeExecutionRecord && (
          <DebugSection title="العقد الفاشلة">
            <Space orientation="vertical" size={8} style={{ width: "100%" }}>
              <div style={metaListStyle}>
                <MetaItem
                  label="سجل الفشل"
                  value={failedNodeExecutionRecords.length}
                />
                <MetaItem
              label="العقدة"
                  value={
                    latestFailedNodeExecutionRecord.label ??
                    latestFailedNodeExecutionRecord.runtimeName
                  }
                  wide
                />
                <MetaItem
                  label="seq"
                  value={`${latestFailedNodeExecutionRecord.firstSeq}-${latestFailedNodeExecutionRecord.lastSeq}`}
                />
              </div>
              <Button
                danger
                size="small"
                icon={<NodeIndexOutlined />}
                onClick={openLatestFailedNode}
              >
                عرض العقد الفاشلة
              </Button>
            </Space>
          </DebugSection>
        )}
    </Space>
  );
}

function MetaItem({
  label,
  value,
  wide,
}: {
  label: string;
  value: ReactNode;
  wide?: boolean;
}) {
  return (
    <span style={wide ? metaItemWideStyle : metaItemStyle}>
      <Text type="secondary">{label}</Text>
      <Text style={metaValueStyle}>{value}</Text>
    </span>
  );
}
