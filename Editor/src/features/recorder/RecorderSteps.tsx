import { Button } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { useRecorderStore } from "./store";
import styles from "./Recorder.module.less";

export function RecorderSteps() {
  const steps = useRecorderStore((s) => s.steps);
  const current = useRecorderStore((s) => s.current);
  const detailsOpen = useRecorderStore((s) => s.detailsOpen);
  const busy = useRecorderStore((s) => s.busy);
  return (
    <aside className={styles.steps} aria-label="الخطوات المحفوظة">
      <div className={styles.sectionHeading}>
        <h3>الخطوات المحفوظة <span className={styles.count}>{steps.length}</span></h3>
      </div>
      <div className={styles.stepList}>
        {!steps.length && (
          <p className={styles.emptySteps}>
            ابدأ التسجيل ثم نفّذ العمليات مباشرة على الشاشة اليمنى. كل نقرة تسجل خطوة ومرشح قالب تلقائيًا دون الحاجة للحفظ يدويًا.
          </p>
        )}
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={`${styles.step} ${detailsOpen && step.id === current.id ? styles.selected : ""}`}
          >
            <button
              aria-current={detailsOpen && step.id === current.id ? "step" : undefined}
              title={step.suggestionError}
              className={styles.stepSelect}
              disabled={busy}
              onClick={() => {

                useRecorderStore.getState().select(step.id);
              }}
            >
              <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.stepContent}>
                {step.config.templateImage && (
                  <img
                    src={step.config.templateImage}
                    alt="مرشح القالب بالقرب من النقرة"
                    className={styles.captureThumb}
                  />
                )}
                <strong title={step.config.name}>
                  {step.config.name}
                </strong>
                <span className={styles.stepStatus}>
                  {step.capture && step.capture.status !== "success" && (
                    <span>
                      {step.capture.status === "pending"
                        ? "جارٍ إرسال النقرة"
                        : step.capture.status === "failed"
                          ? "فشلت النقرة"
                          : step.capture.status === "unknown"
                            ? "نتيجة النقرة غير معروفة"
                            : "تم تنفيذ العملية على الجهاز"}{" "}
                      ·{" "}
                    </span>
                  )}
                  {step.suggestion === "pending"
                    ? "جارٍ تحليل النص · "
                    : step.suggestion === "unavailable"
                      ? "OCR غير متاح · "
                      : ""}
                  مسجّلة
                </span>
              </span>
            </button>
            <div className={styles.stepTools}>
              <Button
                size="small"
                type="text"
                danger
                aria-label={`حذف الخطوة ${index + 1}`}
                icon={<DeleteOutlined />}
                disabled={busy}
                onClick={() =>
                  useRecorderStore.getState().remove(step.id)
                }
              />
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
