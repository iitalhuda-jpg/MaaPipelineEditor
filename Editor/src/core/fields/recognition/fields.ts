import type { FieldsType } from "../types";
import { recoFieldSchema } from "./schema";

/**
 * 识别字段配置
 */
export const recoFields: Record<string, FieldsType> = {
  DirectHit: {
    params: [recoFieldSchema.roi, recoFieldSchema.roiOffset],
    desc: "ضرب مباشر، أي عدم إجراء التعرف، تنفيذ الإجراء مباشرة.",
  },
  OCR: {
    params: [
      recoFieldSchema.roi,
      recoFieldSchema.roiOffset,
      recoFieldSchema.ocrExpected,
      recoFieldSchema.ocrCondition,
      recoFieldSchema.ocrThreshold,
      recoFieldSchema.replace,
      recoFieldSchema.lengthExpectedOrderBy,
      recoFieldSchema.index,
      recoFieldSchema.onlyRec,
      recoFieldSchema.ocrModel,
      recoFieldSchema.colorFilter,
      recoFieldSchema.ocrEngine,
    ],
    desc: "التعرف على النصوص.",
  },
  TemplateMatch: {
    params: [
      recoFieldSchema.roi,
      recoFieldSchema.roiOffset,
      recoFieldSchema.template,
      recoFieldSchema.templateMatchThreshold,
      recoFieldSchema.baseOrderBy,
      recoFieldSchema.index,
      recoFieldSchema.templateMatchModes,
      recoFieldSchema.greenMask,
    ],
    desc: 'التطابق مع القالب، أي "البحث عن الصورة".',
  },
  ColorMatch: {
    params: [
      recoFieldSchema.roi,
      recoFieldSchema.roiOffset,
      recoFieldSchema.colorConversionCodes,
      recoFieldSchema.lower,
      recoFieldSchema.upper,
      recoFieldSchema.colorMatchCount,
      recoFieldSchema.connected,
      recoFieldSchema.areaOrderBy,
      recoFieldSchema.index,
    ],
    desc: 'مطابقة اللون، أي "البحث عن اللون".',
  },
  Custom: {
    params: [
      recoFieldSchema.customRecognition,
      recoFieldSchema.customRecognitionParam,
      recoFieldSchema.index,
      recoFieldSchema.customRoi,
      recoFieldSchema.roiOffset,
    ],
    desc: 'تنفيذ جهاز التعرف المخصص المسجل. يدعم إرجاع نتائج متعددة عبر $all / $filtered، يتم اختيارها بواسطة index؛ ترتيب النتائج يحدده الرد، لا يدعم order_by.',
  },
  FeatureMatch: {
    params: [
      recoFieldSchema.roi,
      recoFieldSchema.roiOffset,
      recoFieldSchema.template,
      recoFieldSchema.featureMatchCount,
      recoFieldSchema.areaOrderBy,
      recoFieldSchema.index,
      recoFieldSchema.greenMask,
      recoFieldSchema.detector,
      recoFieldSchema.ratio,
    ],
    desc: 'مطابقة الميزات، "البحث عن الصورة" بقدارية تعميم أقوى،تتميز بمقاونة الرؤية، مقاومة تغيير الحجم إلخ.',
  },
  And: {
    params: [
      recoFieldSchema.allOf,
      recoFieldSchema.boxIndex,
      recoFieldSchema.subName,
    ],
    desc: "التعرف المجمع (منطق AND). يجب أن يصيب كل التعرف الفرعي ليُعتبر ناجحًا.",
  },
  Or: {
    params: [recoFieldSchema.anyOf],
    desc: "التعرف المجمع (منطق OR). بمجرد إصابة الأول يُعتبر ناجحًا، لا يتم التعرف لاحقًا.",
  },
  NeuralNetworkClassify: {
    params: [
      recoFieldSchema.roi,
      recoFieldSchema.roiOffset,
      recoFieldSchema.labels,
      recoFieldSchema.neuralNetworkClassifyModel,
      recoFieldSchema.neuralNetworkExpected,
      recoFieldSchema.expectedOrderBy,
      recoFieldSchema.index,
    ],
    desc: 'تصنيف التعلم العميق،判断 ما إذا كان "الصنف" المتوقع في "موقع ثابت" في الصورة.',
  },
  NeuralNetworkDetect: {
    params: [
      recoFieldSchema.roi,
      recoFieldSchema.roiOffset,
      recoFieldSchema.labels,
      recoFieldSchema.neuralNetworkDetectModel,
      recoFieldSchema.neuralNetworkExpected,
      recoFieldSchema.templateMatchThreshold,
      recoFieldSchema.areaExpectedOrderBy,
      recoFieldSchema.index,
    ],
    desc: 'كشف الأهداف بالتعلم العميق، "البحث عن الصورة" المتقدم. الفرق الرئيسي عن المصنف هو "البحث"، أي يدعم أي موقع. ولكن عادةً سيكون تعقيد النموذج أعلى، ويحتاج إلى مجموعة تدريب أكثر، وقت تدريب أطول، واستهلاك موارد أعلى (تكلفة استدلال) عند الاستخدام.',
  },
};
