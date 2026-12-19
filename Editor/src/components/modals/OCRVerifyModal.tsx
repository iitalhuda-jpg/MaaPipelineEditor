import { RegexTags } from "../panels/field/items/RegexTags";
import { ListValueElem } from "../panels/field/items/ListValueElem";
import { FieldTypeEnum } from "@/core/fields";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button, InputNumber, Select, Switch } from "antd";
import { ThunderboltOutlined } from "@ant-design/icons";
import { ScreenshotModalBase, type CanvasRenderProps } from "./ScreenshotModalBase";
import { RecognitionCanvas, type ROI, type RecognitionBox } from "./recognition/RecognitionCanvas";
import { mfwProtocol } from "@/services/server";
import { parseROIValue } from "../panels/field/items/fieldValueUtils";
import styles from "@/styles/modals/OCRVerifyModal.module.less";

import { OCRVerificationResults, type OCRVerifyResult } from "./recognition/OCRVerificationResults";

const EMPTY_BOXES: RecognitionBox[] = [];
const ORDER_OPTIONS = ["Horizontal", "Vertical", "Area", "Length", "Random", "Expected"];

export const OCRVerifyModal = memo(({ open, onClose, initialParams, initialExpectedIndex }: {
  open: boolean;
  onClose: () => void;
  initialParams: Record<string, unknown>;
  initialExpectedIndex: number;
}) => {
  const expectedValues = Array.isArray(initialParams.expected)
    ? initialParams.expected
    : [initialParams.expected];
  const expectedOptions = [...new Set(expectedValues.filter(
    (value): value is string => typeof value === "string",
  ))];
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [roi, setROI] = useState<ROI>(() => parseROIValue(initialParams.roi) ?? [0, 0, 0, 0]);
  const [roiResolved, setROIResolved] = useState(() => !initialParams.roi || !!parseROIValue(initialParams.roi));
  const [expected, setExpected] = useState<string[]>(() => {
    const selected = expectedValues[initialExpectedIndex];
    return typeof selected === "string" ? [selected] : [];
  });
  const [threshold, setThreshold] = useState((initialParams.threshold as number) ?? 0.3);
  const [onlyRec, setOnlyRec] = useState((initialParams.only_rec as boolean) ?? false);
  const [orderBy, setOrderBy] = useState((initialParams.order_by as string) ?? "Horizontal");
  const [index, setIndex] = useState((initialParams.index as number) ?? 0);
  const [replace, setReplace] = useState<unknown[]>(Array.isArray(initialParams.replace) ? initialParams.replace : []);
  const [expectedValid, setExpectedValid] = useState(true);
  const [result, setResult] = useState<OCRVerifyResult | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const invalidate = useCallback(() => {
    pending.current = null;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setBusy(false);
    setResult(null);
  }, []);

  useEffect(() => {
    if (!open) return;
    const unregister = mfwProtocol.onOCRResult((data: OCRVerifyResult) => {
      if (!pending.current || data.request_id !== pending.current) return;
      invalidate();
      setResult(data);
    });
    return () => {
      unregister();
      pending.current = null;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [open, invalidate]);

  const changeROI = useCallback((value: ROI) => {
    invalidate();
    setROI(value);
    setROIResolved(true);
  }, [invalidate]);
  const changeScreenshot = useCallback((value: string | null) => {
    invalidate();
    setScreenshot(value);
  }, [invalidate]);
  const renderCanvas = useCallback((viewport: CanvasRenderProps) => (
    <RecognitionCanvas viewport={viewport} roi={roi} boxes={result?.all ?? EMPTY_BOXES}
      roiOffset={parseROIValue(initialParams.roi_offset)}
      best={result?.best} onROIChange={changeROI} />
  ), [roi, result, changeROI, initialParams.roi_offset]);

  const verify = () => {
    if (!screenshot || busy || !expectedValid) return;
    invalidate();
    try {
if (!roiResolved) throw new Error("ROI يشير إلى عقد أخرى، يرجى تحديد منطقة التحقق أو إدخال الإحداثيات.");
      if (initialParams.color_filter) throw new Error("color_filter يعتمد على عقد أخرى، يرجى استخدام ميزة اختبار التعرف الخاصة بالعقدة.");
      if (initialParams.model) throw new Error("نموذج OCR المخصص يحتاج موارد المشروع، يرجى استخدام ميزة اختبار التعرف الخاصة بالعقدة.");
      if (initialParams.engine && initialParams.engine !== "Default") throw new Error(`${initialParams.engine} يحتاج إعدادًا مطابقًا في وقت التشغيل، يرجى استخدام ميزة اختبار التعرف الخاصة بالعقدة.`);
      const replacements: unknown = replace;
      const pair = (value: unknown): boolean => Array.isArray(value) && value.length === 2 && value.every(item => typeof item === "string");
      if (!pair(replacements) && !(Array.isArray(replacements) && replacements.every(pair))) {
        throw new Error('يجب أن تكون قاعدة الاستبدال ["regex", "نص الاستبدال"] أو مصفوفة من القواعد.');
      }
      const requestId = crypto.randomUUID();
      pending.current = requestId;
      setBusy(true);
      timer.current = setTimeout(() => {
        invalidate();
        setResult({ success: false, error: "انتهت مهلة التحقق من التعرف على النص، يرجى التحقق من اتصال LocalBridge والسجلات ثم المحاولة مجددًا." });
      }, 30000);
      const sent = mfwProtocol.requestOCR({
        base_image: screenshot, roi, request_id: requestId,
        params: {
          expected, threshold, only_rec: onlyRec, order_by: orderBy, index,
          replace: replacements,
          ...(initialParams.condition ? { condition: initialParams.condition } : {}),
          ...(initialParams.roi_offset ? { roi_offset: initialParams.roi_offset } : {}),
        },
      });
      if (!sent) throw new Error("تعذر إرسال طلب التحقق، يرجى الاتصال بـ LocalBridge أولًا.");
    } catch (error) {
      invalidate();
      setResult({ success: false, error: error instanceof Error ? error.message : "فشل التحقق" });
    }
  };

  const fieldStyle = { display: "flex", flexDirection: "column" as const, gap: 6 };
  return <ScreenshotModalBase open={open} onClose={onClose} title="التحقق من التعرف على النص"
    boundedLayout
    previewFooter={<OCRVerificationResults result={result} busy={busy} screenshot={screenshot} />}
    extraButtons={<Button type="primary" icon={<ThunderboltOutlined />} loading={busy}
disabled={!expectedValid || !screenshot || !roiResolved || !!initialParams.model || !!initialParams.color_filter || (!!initialParams.engine && initialParams.engine !== "Default")}
      onClick={verify}>بدء التحقق</Button>}
    confirmText="إغلاق" onConfirm={onClose} renderCanvas={renderCanvas}
    onScreenshotChange={changeScreenshot} onReset={invalidate}>
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p className={styles.hint}>يستخدم نموذج OCR المدمج، وضبط المعاملات يقتصر على هذا التحقق فقط.</p>
      {!roiResolved && <Alert type="warning" showIcon title="ROI الحالي يشير إلى عقد أخرى، يرجى تحديد منطقة التحقق أو إدخال الإحداثيات أولًا." />}
      {!!(initialParams.model || initialParams.color_filter || (initialParams.engine && initialParams.engine !== "Default")) && <Alert type="warning" showIcon title="العقدة الحالية تستخدم نموذجًا مخصصًا أو color_filter أو محرك OCR غير افتراضي، يرجى استخدام ميزة اختبار التعرف لتحميل موارد المشروع." />}
      <label style={fieldStyle}>
        <span>النص المتوقع expected</span>
        <RegexTags value={expected} options={expectedOptions} onValidityChange={setExpectedValid}
          onChange={(value) => { invalidate(); setExpected(value); }} />
      </label>
      <div>
        <div className={styles.roiHeader}>
          <span>ROI</span>
          <Button size="small" onClick={() => changeROI([0, 0, 0, 0])}>الصورة كاملة</Button>
        </div>
        <div className={styles.roiFields}>
          {roi.map((value, i) => <label key={i} className={styles.roiField}>
            <span>{["x", "y", "w", "h"][i]}</span>
            <InputNumber aria-label={`ROI ${["x", "y", "w", "h"][i]}`}
              style={{ width: "100%", minWidth: 0 }} value={value} precision={0} onChange={(next) => {
                const nextROI: ROI = [...roi]; nextROI[i] = next ?? 0; changeROI(nextROI);
              }} />
          </label>)}
        </div>
      </div>
      {!!initialParams.roi_offset && <div>叠加节点 ROI 偏移：{JSON.stringify(initialParams.roi_offset)}</div>}
      <div className={styles.parameterGrid}>
        <label className={styles.parameterField}>置信度阈值
          <InputNumber aria-label="عتبة الثقة" min={0} max={1} step={0.01} style={{ width: "100%" }}
            value={threshold} onChange={(value) => { invalidate(); setThreshold(value ?? 0.3); }} />
        </label>
        <label className={styles.parameterField}>仅识别 only_rec
          <div className={styles.switchControl}><Switch aria-label="التعرف فقط only_rec" checked={onlyRec}
            onChange={(value) => { invalidate(); setOnlyRec(value); }} /></div>
        </label>
        <label className={styles.parameterField}>排序
          <Select aria-label="ترتيب النتائج" value={orderBy} style={{ width: "100%" }}
            options={ORDER_OPTIONS.map(value => ({ value, label: value }))}
            onChange={(value) => { invalidate(); setOrderBy(value); }} />
        </label>
        <label className={styles.parameterField}>结果索引
          <InputNumber aria-label="فهرس النتيجة" precision={0} value={index} style={{ width: "100%" }}
            onChange={(value) => { invalidate(); setIndex(value ?? 0); }} />
        </label>
      </div>
      <div style={fieldStyle}>文字替换 replace
        {ListValueElem("replace", replace,
          (_key, values) => { invalidate(); setReplace(values); },
          (_key, values) => { invalidate(); setReplace([...values, ["", ""]]); },
          (_key, values, index) => { invalidate(); setReplace(values.filter((_, i) => i !== index)); },
          FieldTypeEnum.StringPairList)}
        <Button size="small" onClick={() => { invalidate(); setReplace([]); }}>مسح قواعد الاستبدال</Button>
        {replace.length === 0 && <Button size="small" onClick={() => setReplace([["", ""]])}>إضافة قاعدة استبدال</Button>}
      </div>
    </div>
  </ScreenshotModalBase>;
});
