import { useState, type CSSProperties } from "react";
import { Modal, Button, Select, theme } from "antd";
import {
  CaretRightOutlined,
  PauseOutlined,
} from "@ant-design/icons";
import { useMFWStore } from "@/stores/connection/mfwStore";
import { useLocalFileStore } from "@/stores/project/localFileStore";
import { useRecorderStore } from "./store";
import { RecorderCanvas } from "./RecorderCanvas";
import IconFont from "@/components/iconfonts";
import { RecorderSteps } from "./RecorderSteps";
import { useRecorderLive } from "./useRecorderLive";
import { useRecorderActions } from "./useRecorderActions";
import styles from "./Recorder.module.less";

export default function RecorderWorkbench() {
  const [closeRequested, setCloseRequested] = useState(false);
  const recording = useRecorderStore((s) => s.recording);
  const detailsOpen = useRecorderStore((s) => s.detailsOpen);
  const liveController = useRecorderStore((s) => s.liveFrame?.controllerId);
  const live = useRecorderLive(!closeRequested);
  const open = useRecorderStore((s) => s.open);
  const steps = useRecorderStore((s) => s.steps);
  const current = useRecorderStore((s) => s.current);
  const busy = useRecorderStore((s) => s.busy);
  const resourcePath = useRecorderStore((s) => s.resourcePath);
  const setResourcePath = useRecorderStore((s) => s.setResourcePath);
  const controllerId = useMFWStore((s) => s.controllerId);
  const connected = useMFWStore((s) => s.connectionStatus === "connected");
  const bundles = useLocalFileStore((s) => s.resourceBundles);
  const { token } = theme.useToken();
  const actions = useRecorderActions();
  const analyzing = steps.filter((s) => s.suggestion === "pending").length;
  const validResource = bundles.some((b) => b.abs_path === resourcePath);
  const requestClose = () => {
    const state = useRecorderStore.getState();
    if (state.busy) return;
    if (state.steps.length) setCloseRequested(true);
    else state.reset();
  };
  const resourceSelect = (
    <Select
      className={styles.resource}
      aria-label="识别与模板资源包"
      placeholder="اختر حزمة الموارد (ضروري لحفظ القالب)"
      value={validResource ? resourcePath : undefined}
      allowClear
      disabled={busy}
      options={bundles.map((b) => ({ value: b.abs_path, label: b.rel_path || b.name }))}
      onChange={(value) => setResourcePath(value ?? "")}
    />
  );
  const colors = {
    "--rec-bg": token.colorBgLayout,
    "--rec-panel": token.colorBgContainer,
    "--rec-border": token.colorBorderSecondary,
    "--rec-text": token.colorText,
    "--rec-muted": token.colorTextSecondary,
    "--rec-accent": token.colorPrimary,
    "--rec-selected": token.colorPrimaryBg,
    "--rec-hover": token.colorFillTertiary,
    "--rec-success": token.colorSuccess,
  } as CSSProperties;
  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
    >
      <Modal
        open={open}
        title={<div className={styles.title}><IconFont name="icon-luxiang" size={24} /><span>MPE Recorder</span><span className={styles.titleHint}>تسجيل العملية</span></div>}
        width="calc(100vw - 40px)"
        styles={{ body: { height: "calc(100dvh - 128px)", minHeight: 300 } }}
        footer={null}
        mask={{ closable: false }}
        onCancel={requestClose}
        closable={!busy && !closeRequested}
        keyboard={!busy && !closeRequested}
        destroyOnHidden
      >
        <div className={styles.workbench} style={colors}>
          <header className={styles.topbar}>
            <div className={styles.recordControls}>
              <Button
                type="primary"
                danger={recording}
                icon={recording ? <PauseOutlined /> : <CaretRightOutlined />}
                disabled={
                  busy ||
                  (!recording && !detailsOpen &&
                    (!connected || !liveController || liveController !== controllerId))
                }
                onClick={() =>
                  useRecorderStore.getState().setRecording(!recording)
                }
              >
                {detailsOpen ? "استمر في التسجيل" : recording ? "إيقاف التسجيل مؤقتًا" : "بدء التسجيل"}
              </Button>
              <div className={styles.recordStatus} title={detailsOpen ? "انقر لمتابعة التسجيل، العودة إلى الشاشة الحية" : recording ? "انقر على الشاشة لتسجيل الخطوات تلقائيًا" : "انقر على الجهاز، لا تسجل الخطوات"}>
                <strong>{detailsOpen ? "مراجعة الخطوات" : recording ? "تسجيل جاري" : "تشغيل حر"}</strong>
              </div>
              <span className={`${styles.connection} ${connected ? styles.connected : ""}`}>{connected ? "الجهاز متصل" : "الجهاز غير متصل"}</span>
              {!detailsOpen && connected && <span className={styles.hint}>{live.actualFrameRate} / {live.refreshRate} FPS</span>}
              {analyzing > 0 && (
                <>
                  <span className={styles.hint}>{analyzing} خطوة قيد التحليل النصي</span>
                  <Button
                    size="small"
                    onClick={() => useRecorderStore.getState().skipSuggestions()}
                  >
تجاوز التحليل النصي
                  </Button>
                </>
              )}
            </div>
            <div className={styles.exportControls}>
              <span className={styles.hint}>{steps.length} خطوة</span>
              {resourceSelect}
              <Button
                type="primary"
                disabled={busy || steps.length === 0 || analyzing > 0}
                onClick={() => actions.generate()}
              >
إنشاء مسودة
              </Button>
            </div>
          </header>
          <div className={styles.columns}>
            <RecorderSteps />
            <RecorderCanvas
              key={detailsOpen ? current.id : "live"}
              onClick={live.click}
            />
          </div>
          <footer className={styles.bottomBar}>
            <span className={styles.hint}>
              {live.error || "بعد إنشاء المسودة، يمكنك تعديل ترتيب الظروف التعرف ومعاملات الإجراءات على اللوحة."}
            </span>
            <span className={styles.grow} />
            <span className={styles.hint}>يمكن تطبيق أو مسح التسجيل الحالي قبل الإغلاق.</span>
          </footer>
        </div>
      </Modal>
      <Modal
        open={closeRequested}
        destroyOnHidden
        title="إنهاء التسجيل الحالي؟"
        onCancel={() => setCloseRequested(false)}
        closable={!busy}
        keyboard={!busy}
        mask={{ closable: false }}
        footer={<>
          <Button disabled={busy} onClick={() => setCloseRequested(false)}>إلغاء</Button>
          <Button danger disabled={busy} onClick={() => useRecorderStore.getState().reset()}>مسح وإغلاق</Button>
          <Button type="primary" loading={busy} disabled={busy || analyzing > 0}
            onClick={() => actions.generate()}>تطبيق وإغلاق</Button>
        </>}
      >
        <p>يحتوي التسجيل الحالي على {steps.length} خطوة. سيقوم التطبيق بإنشاء مسودة على اللوحة الحالية؛ المسح سيترك التسجيل الحالي.</p>
        {steps.some((step) => step.config.recognition === "TemplateMatch") && resourceSelect}
        {analyzing > 0 && <p>{analyzing} خطوة قيد التحليل، يرجى الانتظار حتى الانتهاء للتطبيق، أو العودة إلى اللوحة لتجاوز التحليل النصي.</p>}
      </Modal>
    </div>
  );
}
