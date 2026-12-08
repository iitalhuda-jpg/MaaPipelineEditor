import { useState } from "react";
import { Alert, Select, Tag, theme } from "antd";
import type { RecognitionBox } from "./RecognitionCanvas";
import styles from "@/styles/modals/OCRVerifyModal.module.less";
import { OCROverlayPreview } from "./OCROverlayPreview";

export interface OCRVerifyResult {
  request_id?: string;
  success: boolean;
  hit?: boolean;
  all?: RecognitionBox[];
  filtered?: RecognitionBox[];
  best?: RecognitionBox | null;
  detail_json?: string;
  error?: string;
}

export function OCRVerificationResults({ result, busy, screenshot }: {
  result: OCRVerifyResult | null;
  busy: boolean;
  screenshot: string | null;
}) {
  const { token } = theme.useToken();
  const [view, setView] = useState<"all" | "filtered" | "json">("all");
  const boxes = (view === "filtered" ? result?.filtered : result?.all) ?? [];
  return <section className={styles.results} aria-label="نتائج التحقق من التعرف على النص"
    style={{ borderColor: token.colorBorderSecondary }}>
    <div className={styles.resultsHeader}>
      <strong>نتائج التعرف</strong>
      <span role="status">
        {busy ? "جارٍ التحقق…" : result?.success && <>
          <Tag color={result.hit ? "success" : "warning"}>{result.hit ? "تطابق" : "لا يوجد تطابق"}</Tag>
          原始 {result.all?.length ?? 0} 项 · 过滤后 {result.filtered?.length ?? 0} 项
        </>}
      </span>
      {result?.success && screenshot && <OCROverlayPreview screenshot={screenshot} result={result} />}
      <Select aria-label="عرض نتائج التعرف" size="small" value={view}
        style={{ width: 136 }} onChange={setView}
        options={[
          { value: "all", label: "النتائج الأصلية" },
          { value: "filtered", label: "النتائج بعد التصفية" },
          { value: "json", label: "JSON كامل" },
        ]} />
    </div>
    <div className={styles.resultsSummary} style={{ color: token.colorTextSecondary }}>
      {result?.success
        ? result.best ? `最终命中：${result.best.text}（${result.best.score.toFixed(3)}）；绿色框标出命中位置。`
          : "لا توجد نتائج تطابق الشروط والفهرس الحاليين."
        : "اختر شروط التحقق ثم اضغط «بدء التحقق»، وستظهر هنا النصوص والثقة والمواضع."}
    </div>
    <div className={styles.resultsScroll} tabIndex={0} aria-label="محتوى نتائج التعرف" aria-busy={busy}>
      {result && !result.success && <Alert type="error" showIcon title={result.error || "فشل التحقق"} />}
      {result?.success && (view === "json"
        ? <pre className={styles.resultJson}>{result.detail_json ? JSON.stringify(JSON.parse(result.detail_json), null, 2) : "لا توجد تفاصيل تعرف"}</pre>
        : boxes.length ? <table className={styles.resultsTable}>
          <thead style={{ background: token.colorBgContainer }}><tr>
            <th scope="col">الرقم</th><th scope="col">النص</th><th scope="col">الثقة</th><th scope="col">الموضع [x, y, w, h]</th>
          </tr></thead>
          <tbody>{boxes.map((box, i) => <tr key={i}>
            <td>{i + 1}</td><td>{box.text || "(نص فارغ)"}</td><td>{box.score.toFixed(3)}</td>
            <td>[{box.x}, {box.y}, {box.width}, {box.height}]</td>
          </tr>)}</tbody>
        </table> : <span>لا توجد نتائج</span>)}
    </div>
  </section>;
}
