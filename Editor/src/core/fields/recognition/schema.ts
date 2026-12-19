import { FieldTypeEnum } from "../fieldTypes";
import type { FieldType } from "../types";

/**
 * 识别字段 Schema 定义
 */
export const recoFieldSchema: Record<string, FieldType> = {
  // 通用字段
  roi: {
    key: "roi",
    type: [FieldTypeEnum.XYWH, FieldTypeEnum.String],
    default: [0, 0, 0, 0],
    desc: "roi: array<int, 4> | string منطقة الاهتمام (ROI)، تحدد حدود التعرف على الصور، يتم إجراء معالجة الصور ذات الصلة فقط في هذه المنطقة. اختياري، الافتراضي [0, 0, 0, 0] ، أي الشاشة الكاملة. array<int, 4>: إحداثيات منطقة التعرف [x, y, w, h]. يدعم الأعداد السالبة 💡 v5.6: x/y السالب يعني الحساب من الحافة اليمنى/السفلية؛ w/h إذا كانت 0 تعني الامتداد إلى الحافة، إذا كانت سالبة تأخذ القيمة المطلقة وتُعامل (x, y) كزاوية سفلية يمينية. string: املأ اسم العقدة، التعرف في نطاق الهدف المكتشف في عقدة سابقة تم تنفيذها. كما يدعم [Anchor] صيغة اسم نقطة الربط للإشارة إلى العقدة المقابلة لنقطة الربط 💡 v5.9. إذا كان نتيجة التعرف للعقدة السابقة أو نقطة الربط المشار إليها فارغة،则 يتم اعتباره فشل في التعرف.",
  },
  roiOffset: {
    key: "roi_offset",
    type: FieldTypeEnum.XYWH,
    default: [0, 0, 0, 0],
    desc: "في أساس roi، انتقال إضافي ثم كـ نطاق، चार القيم تُضاف بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0] .",
  },
  index: {
    key: "index",
    type: FieldTypeEnum.Int,
    default: 0,
    desc: `命中第几个结果。可选，默认 0 。 假设共有 N 个结果，则 index 的取值范围为 [-N, N - 1] ，其中负数使用类 Python 的规则转换为 N - index 。若超出范围，则视为当前识别无结果。`,
  },

  // 模板匹配字段
  template: {
    key: "template",
    type: [FieldTypeEnum.ImagePathList, FieldTypeEnum.ImagePath],
    required: true,
    default: [""],
    desc: `مسار صورة القالب، يحتاج إلى مسار نسبي لمجلد image. إلزامي. يجب أن تكون الصورة المستخدمة هي الصورة الأصلية غير المضغوطة المتغيرة المقاس إلى 720p بعد الاقتصاص. يدعم ملء مسار المجلد، سيتم تحميل جميع ملفات الصور فيه بشكل تكراري. في حزم الموارد المتعددة، الصورة ذات المسار النسبي نفسه التي تم تحميلها لاحقًا هي المعتمدة؛ المجلدات تندمج حسب المسار النسبي، الملفات ذات الاسم نفسه تُستبدل بالملف المحمل لاحقًا.`,
  },
  templateMatchThreshold: {
    key: "threshold",
    type: [FieldTypeEnum.DoubleList, FieldTypeEnum.Double],
    default: [0.7],
    step: 0.01,
    desc: `عتبة تطابق القالب. اختياري، الافتراضي 0.7. إذا كانت مصفوفة، يجب أن يكون طولها مساويًا لطول مصفوفة القالب.`,
  },
  templateMatchModes: {
    key: "method",
    type: FieldTypeEnum.Int,
    options: [10001, 3, 5],
    default: 5,
    desc: `模板匹配算法，即 cv::TemplateMatchModes。可选，默认 5 。 详情请参考 OpenCV 官方文档。 10001 为 TM_SQDIFF_NORMED 的反转版本，分数越高越匹配（与原版相反）。 3 为 TM_CCORR_NORMED，模板较亮时效果好。 5 为 TM_CCOEFF_NORMED，推荐，阈值易设定，光照鲁棒性好。`,
  },
  greenMask: {
    key: "green_mask",
    type: FieldTypeEnum.Bool,
    default: true,
    desc: `是否进行绿色掩码。可选，默认 false 。 若为 true，可以将图片中不希望匹配的部分涂绿 RGB: (0, 255, 0)，则不对绿色部分进行匹配。`,
  },

  // 排序字段
  baseOrderBy: {
    key: "order_by",
    type: FieldTypeEnum.String,
    options: ["Horizontal", "Vertical", "Score", "Random"],
    default: "Horizontal",
    desc: `结果排序方式。可选，默认 Horizontal。 可选的值：Horizontal | Vertical | Score | Random 。 可结合 index 字段使用。`,
  },
  areaOrderBy: {
    key: "order_by",
    type: FieldTypeEnum.String,
    options: ["Horizontal", "Vertical", "Score", "Area", "Random"],
    default: "Horizontal",
    desc: `结果排序方式。可选，默认 Horizontal。 可选的值：Horizontal | Vertical | Score | Area | Random 。 可结合 index 字段使用。`,
  },
  expectedOrderBy: {
    key: "order_by",
    type: FieldTypeEnum.String,
    options: ["Horizontal", "Vertical", "Score", "Random", "Expected"],
    default: "Horizontal",
    desc: `结果排序方式。可选，默认 Horizontal 。 可选的值：Horizontal | Vertical | Score | Random | Expected 。 可结合 index 字段使用。`,
  },
  areaExpectedOrderBy: {
    key: "order_by",
    type: FieldTypeEnum.String,
    options: ["Horizontal", "Vertical", "Score", "Area", "Random", "Expected"],
    default: "Horizontal",
    desc: `结果排序方式。可选，默认 Horizontal 。 可选的值：Horizontal | Vertical | Score | Area | Random | Expected 。 可结合 index 字段使用。`,
  },
  lengthExpectedOrderBy: {
    key: "order_by",
    type: FieldTypeEnum.String,
    options: ["Horizontal", "Vertical", "Area", "Length", "Random", "Expected"],
    default: "Horizontal",
    desc: `结果排序方式。可选，默认 Horizontal。 可选的值：Horizontal | Vertical | Area | Length | Random | Expected 。 可结合 index 字段使用。`,
  },

  // 特征匹配字段
  featureMatchCount: {
    key: "count",
    type: FieldTypeEnum.Int,
    default: 4,
    desc: `匹配的特征点的最低数量要求（阈值）。可选，默认 4 。`,
  },
  detector: {
    key: "detector",
    type: FieldTypeEnum.String,
    options: ["SIFT", "KAZE", "AKAZE", "BRISK", "ORB"],
    default: "SIFT",
    desc: `特征检测器。可选，默认 SIFT 。SIFT：速度较慢，但具备尺度不变性和旋转不变性，精度最高。它是推荐的首选方案，特别适用于对精度要求极高的场景。KAZE：速度较慢，同样具备尺度和旋转不变性，精度较高。它适用于2D或3D图像处理，且在边缘保持方面表现优异。AKAZE：速度中等，拥有尺度和旋转不变性，精度较高。它在处理速度和检测精度之间取得了良好的平衡。BRISK：速度快，具备尺度和旋转不变性，精度中等。主要适用于对实时性要求较高的场景。ORB：速度最快，具备旋转不变性但不具备尺度不变性，精度相对较低。仅建议在模板图像与目标图像尺寸一致时使用。`,
  },
  ratio: {
    key: "ratio",
    type: FieldTypeEnum.Double,
    default: 0.6,
    step: 0.01,
    desc: `KNN 匹配算法的距离比值，[0 - 1.0] , 越大则匹配越宽松（更容易连线）。可选，默认 0.6 。`,
  },

  // 颜色匹配字段
  colorConversionCodes: {
    key: "method",
    type: FieldTypeEnum.Int,
    default: 4,
    desc: `颜色匹配方式。即 cv::ColorConversionCodes。可选，默认 4 (RGB) 。常用值：4 (RGB, 3 通道), 40 (HSV, 3 通道), 6 (GRAY, 1 通道)。`,
  },
  lower: {
    key: "lower",
    type: [FieldTypeEnum.IntListList, FieldTypeEnum.IntList],
    required: true,
    default: [[0, 0, 0]],
    desc: `颜色下限值。必选。最内层 list 长度需和 method 的通道数一致。`,
  },
  upper: {
    key: "upper",
    type: [FieldTypeEnum.IntListList, FieldTypeEnum.IntList],
    required: true,
    default: [[255, 255, 255]],
    desc: `颜色上限值。必选。最内层 list 长度需和 method 的通道数一致。`,
  },
  colorMatchCount: {
    key: "count",
    type: FieldTypeEnum.Int,
    default: 1,
    desc: `符合的像素点的最低数量要求（阈值）。可选，默认 1。`,
  },
  connected: {
    key: "connected",
    type: FieldTypeEnum.Bool,
    default: true,
    desc: `是否是相连的点才会被计数。可选，默认 false 。若为是，在完成颜色过滤后，则只会计数像素点 全部相连 的最大块。若为否，则不考虑这些像素点是否相连。`,
  },

  // OCR 字段
  ocrExpected: {
    key: "expected",
    type: [FieldTypeEnum.StringList, FieldTypeEnum.String],
    required: true,
    default: [""],
    desc: `期望的结果，支持正则。可选，默认匹配所有结果。`,
  },
  ocrCondition: {
    key: "condition",
    type: FieldTypeEnum.String,
    default: "",
    desc: `数值比较条件，格式为「数字或捕获组 比较符 数字或捕获组」，支持 >、>=、<、<=、==、!=，例如 $2 > 50、$1 < $2。$0 表示整个正则匹配，$1/$2 等表示 expected 中的捕获组；未设置 expected 时 $0 为完整 OCR 文本。可选，默认空字符串表示不比较。`,
  },
  ocrThreshold: {
    key: "threshold",
    type: FieldTypeEnum.Double,
    default: 0.3,
    step: 0.01,
    desc: `模型置信度阈值。可选，默认 0.3 。`,
  },
  replace: {
    key: "replace",
    type: [FieldTypeEnum.StringPairList, FieldTypeEnum.StringPair],
    default: [["origin", "target"]],
    desc: `部分文字识别结果不准确，进行替换。可选。`,
  },
  onlyRec: {
    key: "only_rec",
    type: FieldTypeEnum.Bool,
    default: true,
    desc: `是否仅识别（不进行检测，需要精确设置 roi）。可选，默认 false 。`,
  },
  ocrModel: {
    key: "model",
    type: FieldTypeEnum.String,
    default: "",
    desc: `PPOCR 模型 文件夹 路径。使用 model/ocr 文件夹的相对路径。可选，默认为空。 若为空，则为 model/ocr 根目录下的模型文件。 文件夹中需要包含 rec.onnx, det.onnx, keys.txt 三个文件。`,
  },
  colorFilter: {
    key: "color_filter",
    type: FieldTypeEnum.String,
    default: "",
    desc: `颜色过滤。填写某个 ColorMatch 节点名，先使用该节点的颜色参数（method、lower、upper）对图像进行二值化，再送入 OCR 识别。可选，默认为空。 仅使用该节点的颜色二值化逻辑，不依赖其 count、order_by 等结果参数。 设置了该字段的 OCR 节点不参与 batch 优化。`,
  },
  ocrEngine: {
    key: "engine",
    type: FieldTypeEnum.String,
    options: ["Default", "WeChatOCR"],
    default: "Default",
    desc: `OCR 引擎。可选，默认 Default（PPOCR），推荐常规场景使用。WeChatOCR 仅支持 Windows x64 和 Linux x64，需另行安装 WeChatOCR SDK 及微信运行时并在 Resource 加载前配置，且要求 only_rec 为 false、model 为空，不参与 batch 优化。`,
  },

  // 神经网络字段
  labels: {
    key: "labels",
    type: [FieldTypeEnum.StringList, FieldTypeEnum.String],
    default: [""],
    desc: `标注，即每个分类的名字。可选。 仅影响调试图片及日志等，若未填写则会填充 "Unknown" 。`,
  },
  neuralNetworkClassifyModel: {
    key: "model",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: `مسار ملف النموذج. استخدم المسار النسبي لمجلد model/classify. إلزامي. يدعم فقط نماذج ONNX حاليًا، راجع وصفة NNClassify.`,
  },
  neuralNetworkExpected: {
    key: "expected",
    type: [FieldTypeEnum.IntOrStringList, FieldTypeEnum.IntOrString],
    required: true,
    default: [0],
    desc: `الفهرس المتوقع للتصنيف أو اسم العلامة في التسميات. إلزامي، يدعم الأعداد الصحيحة والسلاسل والمصفوفات المختلطة، على سبيل المثال [0, "cat"]. أسماء التصنيفات الرقمية تحتاج لاستخدام علامات اقتباس، على سبيل المثال "123".`,
  },
  neuralNetworkDetectModel: {
    key: "model",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: `مسار ملف النموذج. استخدم المسار النسبي لمجلد model/detect. إلزامي. يدعم حاليًا نماذج YoloV8 ONNX، نماذج Yolo الأخرى ذات الإدخال والإخراج المتشابهة يمكن دعمها نظريًا، ولكن لم يتم اختبارها.`,
  },

  // 组合识别
  allOf: {
    key: "all_of",
    type: FieldTypeEnum.StringOrObjectList,
    required: true,
    default: ["", ""],
    desc: "قائمة التعرف الفرعي. يجب أن يصيب كل التعرف الفرعي ليُعتبر ناجحًا. إلزامي. يمكن أن تكون عناصر القائمة: سلسلة: إشارة إلى اسم العقدة، يستخدم خوارزمية ومعلمات التعرف لتلك العقدة في وقت التشغيل. كائن: تعريف التعرف مضمن،方式 الكتابة مماثلة للتعرف في العقدة العادية (متوافق مع v1/v2، يسمح بالخلط).",
  },
  boxIndex: {
    key: "box_index",
    type: FieldTypeEnum.Int,
    default: 1,
    desc: "تحديد صندوق الإخراج (box) لأي تعلم فرعي سيتم استخدامه كصندوق إخراج للعقدة الحالية. اختياري، الافتراضي 0. يجب أن يفي 0 <= box_index < all_of.size.",
  },
  subName: {
    key: "sub_name",
    type: FieldTypeEnum.String,
    default: "",
    desc: "يمكن للتعرف الفرعي اللاحق الإشارة إلى النتيجة المصفاة للتعرف الفرعي السابق عبر roi: sub_name؛ إذا كان الاسم متطابقًا، يتم استخدام الأخير. ساري فقط داخل العقدة الحالية.",
  },
  anyOf: {
    key: "any_of",
    type: FieldTypeEnum.StringOrObjectList,
    required: true,
    default: ["", ""],
    desc: "قائمة التعرف الفرعي. بمجرد إصابة الأول يُعتبر ناجحًا، لا يتم التعرف لاحقًا. إلزامي. يمكن أن تكون عناصر القائمة: سلسلة: إشارة إلى اسم العقدة، يستخدم خوارزمية ومعلمات التعرف لتلك العقدة في وقت التشغيل. كائن: تعريف التعرف مضمن،方式 الكتابة مماثلة للتعرف في العقدة العادية (متوافق مع v1/v2، يسمح بالخلط).",
  },

  // 自定义识别字段
  customRecognition: {
    key: "custom_recognition",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: `اسم التعرف، نفس اسم التعرف المُمرر إلى واجهة التسجيل. سيتم أيضًا إرساله عبر MaaCustomRecognitionCallback.custom_recognition_name. إلزامي.`,
  },
  customRecognitionParam: {
    key: "custom_recognition_param",
    type: FieldTypeEnum.Any,
    default: {},
    desc: `معلمات التعرف، أي نوع، سيتم إرساله عبر MaaCustomRecognitionCallback.custom_recognition_param. اختياري، الافتراضي null. يمكن للرد كتابة {"$all": [{"box": [x, y, w, h], "detail": أي قيمة}], "$filtered": [...]} في out_detail لإرجاع نتائج متعددة؛ إذا تم توفير مصفوفة نتائج واحدة فقط، يستخدم الآخر نفس المحتوى.通过 index لاختيار النتيجة، إذا تجاوز الحد يُعتبر بلا نتيجة.`,
  },
  customRoi: {
    key: "roi",
    type: [FieldTypeEnum.XYWH, FieldTypeEnum.String],
    default: [0, 0, 0, 0],
    desc: "إحداثيات منطقة التعرف. اختياري، الافتراضي [0, 0, 0, 0]، أي الشاشة الكاملة. array<int, 4>: إحداثيات منطقة التعرف، [x, y, w, h]، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0]. string: املأ اسم العقدة، التعرف في نطاق الهدف المكتشف في عقدة سابقة تم تنفيذها. سيتم إرساله عبر MaaCustomRecognitionCallback.roi.",
  },
};

/**
 * 识别字段 Schema 键列表
 */
export const recoFieldSchemaKeyList = Array.from(
  new Set(Object.values(recoFieldSchema).map((field) => field.key))
);
