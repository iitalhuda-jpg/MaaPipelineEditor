import { List } from "../../../../components/SimpleList";
import { Typography, Space, Tag, Collapse } from "antd";
import type { CSSProperties } from "react";
import type {
  DebugNodeExecutionRecord,
  DebugNodeExecutionRecordGroup,
} from "../../selectors/nodeExecutionSelector";
import {
  debugNodeExecutionEventKindLabels,
  formatDebugNodeExecutionDuration,
} from "../../utils/nodeExecutionDisplay";
import type { DebugEvent, DebugNodeExecutionStatus } from "../../types";
import type { DebugExecutionDetailMode } from "../../types";
import { formatDebugNodeDisplayName } from "../../utils/syntheticNode";
import { terminalDebugNodeExecutionAttempts } from "../../selectors/nodeExecutionAttempts";
import {
  findDebugRunFirstTimestamp,
  formatDebugRunDisplayName,
} from "../../utils/runDisplayName";

const { Text } = Typography;

const selectableItemStyle: CSSProperties = {
  width: "100%",
  cursor: "pointer",
  borderRadius: 6,
  padding: "4px 6px",
};

const selectedItemStyle: CSSProperties = {
  ...selectableItemStyle,
  background: "rgba(22, 119, 255, 0.08)",
};

const statusLabels: Record<DebugNodeExecutionStatus, string> = {
  running: "قيد التشغيل",
  succeeded: "نجاح",
  failed: "فشل",
  visited: "تمت زيارتها",
};

const statusColors: Record<DebugNodeExecutionStatus, string> = {
  running: "blue",
  succeeded: "green",
  failed: "red",
  visited: "default",
};

const listPagination = {
  pageSize: 100,
  size: "small" as const,
  showSizeChanger: false,
};

export function RecordList({
  detailMode,
  events,
  records,
  onSelectRecord,
  selectedRecordId,
}: {
  detailMode: DebugExecutionDetailMode;
  events: DebugEvent[];
  records: DebugNodeExecutionRecord[];
  onSelectRecord: (record: DebugNodeExecutionRecord) => void;
  selectedRecordId?: string;
}) {
  return (
    <List
      bordered
      size="small"
      dataSource={records}
      pagination={records.length > 300 ? listPagination : false}
      renderItem={(record) => (
        <RecordListItem
          key={record.id}
          record={record}
          runLabel={formatDebugRunDisplayName(
            record.runId,
            findDebugRunFirstTimestamp(record.runId, events),
          )}
          selected={record.id === selectedRecordId}
          detailMode={detailMode}
          onSelectRecord={onSelectRecord}
        />
      )}
    />
  );
}

export function GroupedRecordList({
  detailMode,
  events,
  groups,
  onSelectRecord,
  selectedRecordId,
  totalRecordCount,
}: {
  detailMode: DebugExecutionDetailMode;
  events: DebugEvent[];
  groups: DebugNodeExecutionRecordGroup[];
  onSelectRecord: (record: DebugNodeExecutionRecord) => void;
  selectedRecordId?: string;
  totalRecordCount: number;
}) {
  return (
    <List
      bordered
      size="small"
      dataSource={groups}
      pagination={totalRecordCount > 300 ? listPagination : false}
      renderItem={(group) => {
        const selectedInGroup = group.records.some(
          (record) => record.id === selectedRecordId,
        );
        return (
          <List.Item>
            <Collapse
              size="small"
              style={{ width: "100%" }}
              defaultActiveKey={selectedInGroup ? [group.id] : undefined}
              items={[
                {
                  key: group.id,
                  label: <GroupTitle events={events} group={group} />,
                  children: (
                    <List
                      size="small"
                      dataSource={group.records}
                      renderItem={(record) => (
                        <RecordListItem
                          key={record.id}
                          record={record}
                          runLabel={formatDebugRunDisplayName(
                            record.runId,
                            findDebugRunFirstTimestamp(record.runId, events),
                          )}
                          selected={record.id === selectedRecordId}
                          detailMode={detailMode}
                          onSelectRecord={onSelectRecord}
                        />
                      )}
                    />
                  ),
                },
              ]}
            />
          </List.Item>
        );
      }}
    />
  );
}

export function StatusTag({ status }: { status: DebugNodeExecutionStatus }) {
  return <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>;
}

function RecordListItem({
  detailMode,
  record,
  runLabel,
  selected,
  onSelectRecord,
}: {
  detailMode: DebugExecutionDetailMode;
  record: DebugNodeExecutionRecord;
  runLabel: string;
  selected: boolean;
  onSelectRecord: (record: DebugNodeExecutionRecord) => void;
}) {
  return (
    <List.Item>
      <div
        role="button"
        tabIndex={0}
        style={selected ? selectedItemStyle : selectableItemStyle}
        onClick={() => onSelectRecord(record)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onSelectRecord(record);
        }}
      >
        <RecordTitle record={record} />
        <RecordMeta
          detailMode={detailMode}
          record={record}
          runLabel={runLabel}
        />
      </div>
    </List.Item>
  );
}

function GroupTitle({
  events,
  group,
}: {
  events: DebugEvent[];
  group: DebugNodeExecutionRecordGroup;
}) {
  return (
    <Space wrap size={4}>
      <Text strong>{group.label ?? group.runtimeName}</Text>
      {group.syntheticKind && <Tag color="purple">سجل نظامي</Tag>}
      <Tag>
        التشغيل{" "}
        {formatDebugRunDisplayName(
          group.runId,
          findDebugRunFirstTimestamp(group.runId, events),
        )}
      </Tag>
      <Tag>{group.occurrenceCount} مرة</Tag>
      <Tag>
        seq {group.firstSeq}-{group.lastSeq}
      </Tag>
      <Tag>أحداث {group.eventCount}</Tag>
      {group.hasFailure && <Tag color="red">يحوي فشلًا</Tag>}
      {group.hasArtifact && <Tag color="purple">يحوي مخرجات</Tag>}
    </Space>
  );
}

function RecordTitle({ record }: { record: DebugNodeExecutionRecord }) {
  return (
    <Space wrap size={4}>
      <Text strong>{record.label ?? record.runtimeName}</Text>
      <StatusTag status={record.status} />
      <Tag>المرة {record.occurrence}</Tag>
      {record.syntheticKind && <Tag color="purple">سجل نظامي</Tag>}
      {record.unmapped && <Tag color="orange">runtimeName-only</Tag>}
      {record.hasFailure && record.status !== "failed" && (
        <Tag color="red">يحوي فشلًا</Tag>
      )}
    </Space>
  );
}

function RecordMeta({
  detailMode,
  record,
  runLabel,
}: {
  detailMode: DebugExecutionDetailMode;
  record: DebugNodeExecutionRecord;
  runLabel: string;
}) {
  if (detailMode === "compact") {
    return <CompactRecordMeta record={record} runLabel={runLabel} />;
  }

  return (
    <Space wrap size={4} style={{ marginTop: 6 }}>
      <Tag>التشغيل {runLabel}</Tag>
      <Tag>{formatDebugNodeDisplayName(record, record.runtimeName)}</Tag>
      {record.fileId && <Tag>{record.fileId}</Tag>}
      {record.nodeId && <Tag>{record.nodeId}</Tag>}
      <Tag>
        seq {record.firstSeq}-{record.lastSeq}
      </Tag>
      {record.durationMs !== undefined && (
        <Tag>
          المدة {formatDebugNodeExecutionDuration(record.durationMs)}
          {record.durationSource === "performance" ? " · performance" : ""}
        </Tag>
      )}
      <Tag>أحداث {record.eventCount}</Tag>
      <Tag>التعرف {record.recognitionCount}</Tag>
      <Tag>إجراء {record.actionCount}</Tag>
      <Tag>Next {record.nextListCount}</Tag>
      {record.attributionMode === "next" &&
        record.nextCandidateSummary.candidateCount > 0 && (
          <Tag color="blue">
            المرشحون {record.nextCandidateSummary.candidateCount} · تطابق{" "}
            {record.nextCandidateSummary.hitCount} · وصلات مرتبطة{" "}
            {record.nextCandidateSummary.edgeCount}
          </Tag>
        )}
      {record.attributionMode === "node" &&
        record.sourceNextOwnerLabel && (
          <Tag color="geekblue">
            المصدر {record.sourceNextOwnerLabel} NextList
          </Tag>
        )}
      {record.attributionMode === "node" &&
        record.recognitionTargetRuntimeNames.length > 0 && (
          <Tag>
            الهدف {record.recognitionTargetRuntimeNames.slice(0, 3).join(", ")}
          </Tag>
        )}
      <Tag>Artifact {record.detailRefs.length + record.screenshotRefs.length}</Tag>
      {record.eventKinds.slice(0, 4).map((kind) => (
        <Tag key={kind}>{debugNodeExecutionEventKindLabels[kind]}</Tag>
      ))}
    </Space>
  );
}

function CompactRecordMeta({
  record,
  runLabel,
}: {
  record: DebugNodeExecutionRecord;
  runLabel: string;
}) {
  const terminalAttempts = terminalDebugNodeExecutionAttempts(record);
  const terminalRecognitionAttempts = terminalAttempts.filter(
    (item) => item.kind === "recognition",
  );
  const terminalActionCount = terminalAttempts.filter(
    (item) => item.kind === "action",
  ).length;
  const hitCount = terminalRecognitionAttempts.filter(
    (attempt) => attempt.hit === true,
  ).length;
  const missCount = terminalRecognitionAttempts.filter(
    (attempt) => attempt.hit === false,
  ).length;
  const terminalRecognitionCount = terminalRecognitionAttempts.length;
  const artifactCount = record.detailRefs.length + record.screenshotRefs.length;

  return (
    <Space wrap size={4} style={{ marginTop: 6 }}>
      <Tag>التشغيل {runLabel}</Tag>
      {record.durationMs !== undefined && (
        <Tag>المدة {formatDebugNodeExecutionDuration(record.durationMs)}</Tag>
      )}
      {terminalRecognitionCount > 0 && (
        <Tag>
          التعرف {terminalRecognitionCount} · تطابق {hitCount} · لم يتطابق {missCount}
        </Tag>
      )}
      {terminalActionCount > 0 && (
        <Tag>إجراء {terminalActionCount}</Tag>
      )}
      {record.nextCandidateSummary.candidateCount > 0 && (
        <Tag color="blue">
          Next {record.nextCandidateSummary.candidateCount} · تطابق{" "}
          {record.nextCandidateSummary.hitCount}
        </Tag>
      )}
      {record.sourceNextOwnerLabel && (
        <Tag color="geekblue">
          المصدر {record.sourceNextOwnerLabel} NextList
        </Tag>
      )}
      {artifactCount > 0 && <Tag color="purple">Artifact {artifactCount}</Tag>}
    </Space>
  );
}
