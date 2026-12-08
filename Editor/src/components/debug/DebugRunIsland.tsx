import { useEffect, useState } from "react";
import { Button } from "antd";
import { CheckOutlined, CloseOutlined, StopOutlined } from "@ant-design/icons";
import { useDebugSessionStore } from "@/stores/debug/debugSessionStore";
import { useDebugTraceStore } from "@/stores/debug/debugTraceStore";
import { useDebugActivity } from "@/features/debug/hooks/useDebugActivity";
import { useDebugIslandSummary } from "@/features/debug/hooks/useDebugIslandSummary";
import { activityDuration, presentDebugActivity } from "@/features/debug/selectors/debugActivityPresentation";
import type { DebugRunStarted } from "@/features/debug/types";
import { Island } from "@/components/island";
import { DebugRunIslandDetails } from "./DebugRunIslandDetails";
import { desktopContext, desktopInvoke } from "@/features/desktop/host";
import { message, modal } from "@/utils/ui/antdAppApi";
import styles from "./DebugRunIsland.module.less";

interface DebugRunIslandProps {
  stopPending: boolean;
  onStop: () => void;
}

export function DebugRunIsland(props: DebugRunIslandProps) {
  const run = useDebugSessionStore((state) => state.activeRun);
  const session = useDebugSessionStore((state) => state.session);
  if (!run || run.mode === "replay" || session?.sessionId !== run.sessionId) return null;
  return <DebugRunIslandContent key={`${run.sessionId}:${run.runId}`} {...props} run={run} status={session.status} />;
}

function DebugRunIslandContent({ run, status: sessionStatus, stopPending, onStop }: DebugRunIslandProps & {
  run: DebugRunStarted;
  status: string;
}) {
  const traceSession = useDebugTraceStore((state) => state.displaySessions.find(
    (item) => item.sessionId === run.sessionId && item.runId === run.runId,
  ));
  const status = traceSession?.status && ["completed", "failed", "stopped"].includes(traceSession.status)
    ? traceSession.status : sessionStatus;
  const terminal = ["completed", "failed", "stopped"].includes(status);
  const stopping = !terminal && (stopPending || status === "stopping");
  const openModal = useDebugSessionStore((state) => state.openModal);
  const { activity, now } = useDebugActivity(run, terminal);
  const view = presentDebugActivity(activity, run, now);
  const [stopStartedAt, setStopStartedAt] = useState<number>();

  useEffect(() => {
    setStopStartedAt(stopping ? performance.now() : undefined);
  }, [stopping]);

  const stopOverdue = stopping && stopStartedAt !== undefined && performance.now() - stopStartedAt >= 10_000;
  const recover = () => {
    if (desktopContext) {
      void desktopInvoke("desktop_open_recovery").catch((error) => message.error(String(error)));
    } else {
      modal.info({
        title: "لم يكتمل الإيقاف بعد",
        content: "العملية الحالية لم تُنهَ بعد. احفظ الملفات أولًا وصدّر سجلات التشخيص، ثم أنهِ الخدمة من الطرفية التي تشغّل LocalBridge وأعد تشغيلها، ثم أعد الاتصال.",
      });
    }
  };

  const title = terminal
    ? { completed: "اكتمل", failed: "فشل التنفيذ", stopped: "تم الإيقاف" }[status as "completed" | "failed" | "stopped"]
    : stopOverdue ? "لم يكتمل الإيقاف بعد" : stopping ? "جارٍ الإيقاف…" : status === "preparing" ? "جارٍ التحضير" : view.title;
  const subtitle = terminal
    ? traceSession?.failure?.message ?? `المدة الإجمالية ${activityDuration(Date.parse(run.startedAt), now)} · انقر لعرض تفاصيل التشغيل`
    : stopOverdue
      ? "العملية الحالية لم تُنهَ · احفظ الملفات وصدّر السجلات ثم أعد تشغيل الخدمة"
    : stopping
      ? `بانتظار انتهاء العملية الحالية · ${activityDuration(stopStartedAt, performance.now())}`
      : view.subtitle;

  const summary = useDebugIslandSummary({
    key: `${title}:${view.owner}:${view.operation?.id ?? view.phase}`,
    title,
    owner: view.owner,
    subtitle,
  }, terminal || stopping || status === "preparing");

  if (!["preparing", "running", "stopping", "completed", "failed", "stopped"].includes(status)) return null;

  return (
    <Island
      islandKey={`${run.sessionId}:${run.runId}`}
      tone={status === "failed" ? "danger" : undefined}
      data={{ terminal }}
      indicator={
        terminal
          ? (status === "failed" ? <CloseOutlined /> : status === "stopped" ? <StopOutlined /> : <CheckOutlined />)
          : <span className={styles.pulse}><i /><i /><i /></span>
      }
      summary={{
        title: summary.title,
        owner: summary.owner,
        subtitle: summary.subtitle,
      }}
      onOpen={() => openModal("overview")}
      openLabel="فتح لوحة التصحيح"
      actions={!terminal ? stopOverdue ? [{
        key: "recover",
        node: <Button danger shape="round" onClick={recover}>{desktopContext ? "فتح إدارة البيئة" : "إرشادات الاستعادة"}</Button>,
      }] : [{
        key: "stop",
        node: (
          <Button
            danger
            type="primary"
            shape="round"
            icon={<StopOutlined />}
            loading={stopping}
            disabled={stopping || status !== "running"}
            onClick={onStop}
            className={styles.stop}
          >
            {stopping ? "جارٍ الإيقاف" : "إيقاف"}
          </Button>
        ),
      }] : undefined}
      expandable
      expandLabel="توسيع تفاصيل المرحلة الحالية"
      collapseLabel="طي تفاصيل المرحلة الحالية"
      details={
        <DebugRunIslandDetails
          activity={activity}
          run={run}
          now={now}
          terminal={terminal}
          failure={traceSession?.failure?.message}
        />
      }
      autoHide={{
        enabled: terminal,
        durationMs: 5000,
        pauseWhenExpanded: true,
      }}
    />
  );
}
