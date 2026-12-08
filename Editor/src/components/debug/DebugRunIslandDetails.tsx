import { IslandDetails } from "@/components/island";
import { activityDuration, presentDebugActivity } from "@/features/debug/selectors/debugActivityPresentation";
import type { DebugActivity } from "@/features/debug/state/debugActivityTypes";
import type { DebugRunStarted } from "@/features/debug/types";
import { getRunModeLabel } from "@/features/debug/utils/capabilityLabels";
import styles from "./DebugRunIsland.module.less";

export function DebugRunIslandDetails({ activity, run, now, terminal, failure }: {
  activity: DebugActivity;
  run: DebugRunStarted;
  now: number;
  terminal: boolean;
  failure?: string;
}) {
  const view = presentDebugActivity(activity, run, now);
  return (
    <IslandDetails>
      {failure && <p className={styles.failure}>{failure}</p>}
      {view.focus && <p className={styles.focusMessage}>{view.focus}</p>}
      <dl className={styles.metrics}>
        {view.rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
      </dl>
      {view.search && <>
        <div className={styles.sectionLabel}>مرشحو هذه الجولة</div>
        <ul className={styles.candidates}>
          {view.search.candidates.map((candidate, index) => (
            <li key={index} data-state={candidate.status}>
              <span title={candidate.name}>{candidate.anchor ? "[Anchor] " : ""}{candidate.name}{candidate.jumpBack ? " ↩" : ""}</span>
              <span>
                {{ pending: "لم يُرصد التعرف", running: terminal ? "لم يُستلم نتيجة" : "جارٍ التعرف", hit: "تم التطابق", miss: "لم يتطابق" }[candidate.status]}
                {candidate.startedAt !== undefined && ` · ${activityDuration(candidate.startedAt, candidate.endedAt ?? now)}`}
              </span>
            </li>
          ))}
        </ul>
      </>}
      <div className={styles.footer}>
        <span>{getRunModeLabel(run.mode)}</span>
        <span>المدة الإجمالية {activityDuration(Date.parse(run.startedAt), now)}</span>
      </div>
      {terminal && <div className={styles.totals}>
        مسح {activity.totalRounds} جولة · تعرف {activity.recognitionCount} مرة · إجراء {activity.actionCount} مرة
      </div>}
    </IslandDetails>
  );
}
