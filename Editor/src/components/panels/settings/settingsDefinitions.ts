import {
  MAX_AI_CONTEXT_COMPACTION_THRESHOLD,
  MAX_AI_REQUEST_TIMEOUT_MINUTES,
  MAX_AI_TOOL_CALL_BUDGET,
  MAX_LIVE_SCREEN_FRAME_RATE,
  MIN_AI_CONTEXT_COMPACTION_THRESHOLD,
  MIN_AI_REQUEST_TIMEOUT_MINUTES,
  MIN_AI_TOOL_CALL_BUDGET,
  MIN_LIVE_SCREEN_FRAME_RATE,
  type ConfigCategory,
  type ConfigState,
} from "@/stores/app/configStore";
import { HANDLE_DIRECTION_OPTIONS } from "../../flow/nodes/constants";
import { getProviderOptions } from "@/utils/ai/providers";

/**配置项控件类型 */
export type ConfigItemType =
  | "switch"
  | "select"
  | "inputNumber"
  | "input"
  | "textarea"
  | "inputPassword"
  | "slider"
  | "button"
  | "custom";

/**配置项声明式定义 */
export interface ConfigItemDef {
  /**store 字段名（custom 类型可用虚拟 key） */
  key: keyof ConfigState["configs"] | string;
  /**所属 Tab 分区 */
  category: ConfigCategory;
  /**子分类标题；独立区块自行提供标题时留空 */
  section?: string;
  /**إظهار名称 */
  label: string;
  /**提示标题 */
  tipTitle: string;
  /**提示内容 */
  tipContent: string;
  /**控件类型 */
  type: ConfigItemType;
  /**select 选项 */
  options?: { value: unknown; label: string }[];
  /**switch تفعيل文本 */
  checkedChildren?: string;
  /**switch إطفاء文本 */
  unCheckedChildren?: string;
  /**inputNumber/slider 最小值 */
  min?: number;
  /**inputNumber/slider 最大值 */
  max?: number;
  /**inputNumber/slider 步长 */
  step?: number;
  /**inputNumber 后缀 */
  addonAfter?: string;
  /**input/inputPassword عنصر文本 */
  placeholder?: string;
  /**动态عنصر文本（优先级高于 placeholder，可根据其他配置项值动态变化） */
  dynamicPlaceholder?: (configs: ConfigState["configs"]) => string;
  /**动态提示内容（优先级高于 tipContent，可根据其他配置项值动态变化） */
  dynamicTipContent?: (configs: ConfigState["configs"]) => string;
  /**自定义渲染标识 */
  customRender?: string;
  /**条件显隐 */
  visible?: (configs: ConfigState["configs"]) => boolean;
  /**预配置守卫动作标识 */
  guardAction?: string;
  /**守卫引导弹窗标题 */
  guardPromptTitle?: string;
  /**守卫引导弹窗描述 */
  guardPromptDescription?: string;
  /**排序权重（越小越靠前） */
  order?: number;
  /**控件样式宽度 */
  controlWidth?: number;
  /**是否إخفاء左侧标签（自定义区块占满整行时使用） */
  hideLabel?: boolean;
  /**自定义区块自行提供布局，不使用单项卡片容器 */
  standalone?: boolean;
}

/** 各 Provider 类型对应的配置示例 */
const AI_PROVIDER_EXAMPLES: Record<
  string,
  { url: string; key: string; models: string }
> = {
  custom: {
    url: "https://api.example.com/v1",
    key: "sk-xxxx",
    models: "deepseek-chat / qwen-plus",
  },
  openai: {
    url: "https://api.openai.com",
    key: "sk-proj-xxxx",
    models: "gpt-5 / gpt-4o",
  },
  anthropic: {
    url: "https://api.anthropic.com",
    key: "sk-ant-xxxx",
    models: "claude-sonnet / claude-haiku",
  },
  gemini: {
    url: "https://generativelanguage.googleapis.com",
    key: "AIzaSyXXXX",
    models: "gemini-2.5-flash / gemini-2.5-pro",
  },
};

const getAIExample = (configs: ConfigState["configs"]) =>
  AI_PROVIDER_EXAMPLES[configs.aiProviderType] || AI_PROVIDER_EXAMPLES.custom;

/**所有配置项定义 */
export const settingsDefinitions: ConfigItemDef[] = [
  // ==================== تصدير (export) ====================
  {
    key: "configHandlingMode",
    category: "export",
    section: "الحفظ والبروتوكول",
    label: "طريقة حفظ الإعدادات",
    tipTitle: "طريقة حفظ الإعدادات",
    tipContent:
      "التصدير المدمج: تُدمج الإعدادات في ملف Pipeline، مناسب لمشاركة ملف واحد\nالتصدير المنفصل: تُخزّن الإعدادات في ملف .mpe.json مستقل، مناسب لإدارة الإصدارات\nعدم التصدير: لا تُحفظ أي إعدادات، ويؤدي الاستيراد إلى توزيع تلقائي",
    type: "select",
    options: [
      { value: "integrated", label: "تصدير مدمج" },
      { value: "separated", label: "تصدير منفصل" },
      { value: "none", label: "عدم التصدير" },
    ],
    guardAction: "export",
    guardPromptTitle: "تأكيد تصدير الإعدادات",
    guardPromptDescription:
      "عند التصدير لأول مرة، يرجى تأكيد طريقة تصدير تكوين Pipeline قبل التصدير",
    order: 1,
  },
  {
    key: "pipelineProtocolVersion",
    category: "export",
    section: "الحفظ والبروتوكول",
    label: "إصدار تصدير Pipeline",
    tipTitle: "إصدار تصدير Pipeline",
    tipContent:
      "v2: هيكل كائن متداخل\n{ recognition: { type: 'X', param: {...} } }\n\nv1: معاملات مسطّحة في جذر العقدة\n{ recognition: 'X', template: '...' }",
    type: "select",
    options: [
      { value: "v2", label: "v2" },
      { value: "v1", label: "v1" },
    ],
    guardAction: "export",
    guardPromptTitle: "تأكيد تصدير الإعدادات",
    guardPromptDescription: "عند التصدير لأول مرة، يرجى تأكيد إصدار تصدير Pipeline قبل التصدير",
    order: 2,
  },
  {
    key: "nodeAttrExportStyle",
    category: "export",
    section: "محتوى التصدير والتحقق",
    label: "صيغة تصدير خصائص العقدة",
    tipTitle: "صيغة تصدير خصائص العقدة",
    tipContent:
      "الصيغة الكائنية: { name: 'C', anchor: true, jump_back: true }\nالصيغة ذات البادئة: '[Anchor][JumpBack]C'",
    type: "select",
    options: [
      { value: "prefix", label: "الصيغة ذات البادئة" },
      { value: "object", label: "الصيغة الكائنية" },
    ],
    order: 3,
  },
  {
    key: "exportDefaultRecoAction",
    category: "export",
    section: "محتوى التصدير والتحقق",
    label: "تصدير التعرف/الإجراء الافتراضي",
    tipTitle: "تصدير التعرف/الإجراء الافتراضي",
    tipContent:
      "عند الإطفاء، إذا كان نوع تعرف العقدة DirectHit بلا معاملات، لا يُصدَّر حقل recognition؛\nوإذا كان نوع الإجراء DoNothing بلا معاملات، لا يُصدَّر حقل action. يُفحص كل منهما بشكل مستقل.",
    type: "switch",
    checkedChildren: "تصدير",
    unCheckedChildren: "تجاهل",
    order: 4,
  },
  {
    key: "exportEmptyParam",
    category: "export",
    section: "محتوى التصدير والتحقق",
    label: "عنصر فرعي فارغ: إدراج عنصر",
    tipTitle: "عنصر فرعي فارغ: إدراج عنصر",
    tipContent:
      "عند الإطفاء، إذا كان param للتعرف/الإجراء كائنًا فارغًا، لا يُصدَّر مفتاح param ويُحفظ type فقط.\nعند التشغيل، تُصدَّر قيمة placeholder حتى لو كان param فارغًا. (يُطبق على v2 فقط)",
    type: "switch",
    checkedChildren: "عنصر",
    unCheckedChildren: "تجاهل",
    order: 5,
  },
  {
    key: "jsonIndent",
    category: "export",
    section: "صيغة الملف",
    label: "إزاحة أسطر JSON",
    tipTitle: "إزاحة أسطر JSON",
    tipContent:
      "عدد المسافات الهامشية لكل مستوى عند تصدير ملف JSON.\nالافتراضي 4 مسافات، ويمكن أن يكون 2 أو أي قيمة أخرى.",
    type: "inputNumber",
    min: 0,
    max: 16,
    addonAfter: "مسافة",
    order: 6,
  },
  {
    key: "regexInputMode",
    category: "export",
    section: "صيغة الملف",
    label: "طريقة تحرير التعبير العادي",
    tipTitle: "طريقة تحرير التعبير العادي",
    tipContent: String.raw`يُستخدم في نماذج التعبير العادي لحقول OCR expected وreplace وتحقق نص التعرف وتحقق إدخال PI. التعبير الأصلي: اكتب \d+؛ تعبير JSON: اكتب \\d+، بدون علامات تنصيص خارجية، وتُكتب علامات التنصيص داخل النص كـ \". لا يغيّر التبديل محتوى التعبير، ومدقق JSON يبقى يستخدم JSON قياسيًا.`,
    type: "select",
    order: 6.5,
    options: [
      { value: "raw", label: "تعبير عادي أصلي" },
      { value: "json", label: "تعبير عادي JSON" },
    ],
  },
  {
    key: "skipFieldValidation",
    category: "export",
    section: "محتوى التصدير والتحقق",
    label: "تجاهل تحقق الحقول",
    tipTitle: "تجاهل تحقق الحقول",
    tipContent:
      "عند التشغيل، يُتخطى التحقق من صيغة الحقل عند التصدير، ويُصدَّر إجباريًا حتى لو لم يكن محتوى العقدة مطابقًا للمواصفة.\nمناسب للتصدير السريع أو سيناريوهات التصحيح.",
    type: "switch",
    checkedChildren: "تجاهل",
    unCheckedChildren: "تحقق",
    order: 7,
  },
  {
    key: "__fieldSort",
    category: "export",
    section: "صيغة الملف",
    label: "تكوين ترتيب الحقول",
    tipTitle: "تكوين ترتيب الحقول",
    tipContent: "ترتيب الحقول عند التصدير حسب تخصيصك",
    type: "custom",
    customRender: "fieldSort",
    order: 8,
  },

  // ==================== عقدة (node) ====================
  {
    key: "nodeStyle",
    category: "node",
    section: "مظهر العقدة",
    label: "نمط العقدة",
    tipTitle: "نمط العقدة",
    tipContent:
      "يغيّر نمط عرض العقدة: النمط الحديث يحتوي عناوين مجموعات وأيقونات، والكلاسيكي يعرض التفكيك الأصلي، والمبسط يعرض الأيقونة والاسم فقط",
    type: "select",
    options: [
      { value: "modern", label: "النمط الحديث" },
      { value: "classic", label: "النمط الكلاسيكي" },
      { value: "minimal", label: "النمط المبسط" },
    ],
    order: 1,
  },
  {
    key: "showNodeShadows",
    category: "node",
    section: "مظهر العقدة",
    label: "إظهار ظل العقدة",
    tipTitle: "إظهار ظل العقدة",
    tipContent:
      "عند الإطفاء يُعطّل ظل العقدة وعناصرها الداخلية وحركة الظل بالكامل، مما يخفض تكلفة الرندر في حالات العقد الكثيرة.",
    type: "switch",
    checkedChildren: "إظهار",
    unCheckedChildren: "إطفاء",
    order: 2,
  },
  {
    key: "showNodeDetailFields",
    category: "node",
    section: "محتوى العرض",
    label: "إظهار الحقول الفرعية للعقدة",
    tipTitle: "إظهار الحقول الفرعية للعقدة",
    tipContent:
      "عند الإطفاء تظهر العقدة نوع التعرف ونوع الإجراء فقط، وتُخفي جميع تفاصيل المعاملات. مناسب لتقليل التشويش البصري عند كثرة العقد.",
    type: "switch",
    checkedChildren: "تفصيلي",
    unCheckedChildren: "مختصر",
    order: 3,
  },
  {
    key: "showNodeTemplateImages",
    category: "node",
    section: "محتوى العرض",
    label: "إظهار صورة القالب",
    tipTitle: "إظهار صورة القالب",
    tipContent:
      "عند التشغيل تُظهر العقدة الحديثة في أسفلها صورة مصغّرة لحقل template. تحتاج إلى اتصال بالخدمة المحلية لتصبح فعّالة.",
    type: "switch",
    checkedChildren: "إظهار",
    unCheckedChildren: "إخفاء",
    order: 4,
  },
  {
    key: "showNodeFlowSection",
    category: "node",
    section: "محتوى العرض",
    label: "إظهار العقدة الهدف التالية",
    tipTitle: "إظهار العقدة الهدف التالية",
    tipContent: "عند التشغيل تُظهر العقدة في أسفلها عقدتي الهدف next وon_error.",
    type: "switch",
    checkedChildren: "إظهار",
    unCheckedChildren: "إخفاء",
    order: 5,
  },
  {
    key: "defaultHandleDirection",
    category: "node",
    section: "موضع نقطة الاتصال",
    label: "موضع نقطة الاتصال الافتراضي",
    tipTitle: "موضع نقطة الاتصال الافتراضي",
    tipContent:
      "موضع نقطة الاتصال الافتراضي للعقدة الجديدة\nيسار-يمين: إدخال من اليسار، إخراج من اليمين (افتراضي)\nيمين-يسار: إدخال من اليمين، إخراج من اليسار\nأعلى-أسفل: إدخال من الأعلى، إخراج من الأسفل\nأسفل-أعلى: إدخال من الأسفل، إخراج من الأعلى",
    type: "select",
    options: HANDLE_DIRECTION_OPTIONS,
    order: 6,
  },
  {
    key: "__applyToAll",
    category: "node",
    section: "موضع نقطة الاتصال",
    label: "تغيير موضع نقطة الاتصال دفعة واحدة",
    tipTitle: "تغيير بضغطة واحدة",
    tipContent: "يغيّر موضع نقطة الاتصال لجميع العقد إلى الموضع الافتراضي المحدد حاليًا",
    type: "custom",
    customRender: "applyToAll",
    order: 7,
  },
  {
    key: "enableNodeSnap",
    category: "node",
    section: "المحاذاة بالدوران المغناطيسي",
    label: "محاذاة العقدة بالدوران المغناطيسي",
    tipTitle: "محاذاة العقدة بالدوران المغناطيسي",
    tipContent:
      "عند التشغيل يُزامن السحب تلقائيًا مع حواف العقد الأخرى وخطوط وسطها، ويعرض خطوطًا مرجعية للمحاذاة",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 8,
  },
  {
    key: "snapOnlyInViewport",
    category: "node",
    section: "المحاذاة بالدوران المغناطيسي",
    label: "الجذب على العقد المرئية فقط",
    tipTitle: "الجذب على العقد المرئية فقط",
    tipContent: "عند التشغيل يُجرى الجذب مع العقد داخل نطاق الرؤية فقط",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    visible: (configs) => configs.enableNodeSnap,
    order: 9,
  },

  // ==================== اتصال (connection) ====================
  {
    key: "edgePathMode",
    category: "connection",
    section: "مظهر الخطوط",
    label: "وضع مسار الخط",
    tipTitle: "وضع مسار الخط",
    tipContent:
      "منحني: يربط العقد بمنحنيات بيزيه، خطوط سلسة\nزاوي: يربط العقد بخطوات متدرجة، مسار منظم وواضح\nتجنّب: يتخطى تلقائيًا العقد على المسار ويخطط مسارًا ذكيًا",
    type: "select",
    options: [
      { value: "bezier", label: "منحنٍ" },
      { value: "smoothstep", label: "زاوي" },
      { value: "avoid", label: "تجنّب" },
    ],
    order: 1,
  },
  {
    key: "showEdgeLabel",
    category: "connection",
    section: "مظهر الخطوط",
    label: "إظهار تسمية الخط",
    tipTitle: "إظهار تسمية الخط",
    tipContent:
      "عند التشغيل تُظهر وسط الخط ترتيب الاتصال؛ يمكن إطفاؤه إذا أثّر على المشاهدة. الإظهار يزيد استهلاك الأداء قليلاً أثناء سحب العقد، وأطفئه إذا سبب تذبذبًا واضحًا.",
    type: "switch",
    checkedChildren: "إظهار",
    unCheckedChildren: "إخفاء",
    order: 2,
  },
  {
    key: "showEdgeControlPoint",
    category: "connection",
    section: "تفاعل الخطوط",
    label: "مقبض سحب الخط",
    tipTitle: "مقبض سحب الخط",
    tipContent:
      "عند التشغيل يُسحب مقبض في وسط الخط لتعديل شكل المسار، ولا يُحفظ هذا التغيير. نقر مزدوج على المقبض يصفّر خط اتصال واحد، وأداة التخطيط تعيد صفّر جميع الخطوط دفعة واحدة.",
    type: "switch",
    checkedChildren: "إظهار",
    unCheckedChildren: "إخفاء",
    order: 3,
  },
  {
    key: "enableEdgeAnimation",
    category: "connection",
    section: "مظهر الخطوط",
    label: "حركة الخط المتدفقة",
    tipTitle: "حركة الخط المتدفقة",
    tipContent:
      "عند التشغيل تُعزّز اتجاه الاتصال بخطوط متقطعة متدفقة. إذا كانت خطوط اللوحة كثيرة أو يحدث تذبذب بعد التبديل بين شاشات بمقاييس DPI مختلفة، أطفئه لتقليل تكلفة إعادة الرسم المستمرة.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 4,
  },
  {
    key: "fieldPanelMode",
    category: "component",
    section: "لوحة التحرير",
    label: "وضع لوحة الحقول/الاتصال",
    tipTitle: "وضع لوحة الحقول/الاتصال",
    tipContent:
      "ثابت: تثبت اللوحة في أعلى اليمين\nسحب: يمكن سحب اللوحة وتُبقي موضعها عند تغيير التحديد\nمدمجة: تُدمج لوحة الحقول بجانب العقدة وتُحرّر مباشرة على اللوحة",
    type: "select",
    options: [
      { value: "fixed", label: "ثابت" },
      { value: "draggable", label: "سحب" },
      { value: "inline", label: "مدمج" },
    ],
    order: 4,
  },
  {
    key: "inlinePanelScale",
    category: "component",
    section: "لوحة التحرير",
    label: "نسبة تكبير اللوحة المدمجة",
    tipTitle: "نسبة تكبير اللوحة المدمجة",
    tipContent:
      "يضبط حجم التكبير الكلي للوحة الحقول في الوضع المدمج، ضمن 0.5-1.0. يمكن ضبطه حسب تفضيلك للمشاهدة؛ لا يؤثر في الأوضاع الأخرى.",
    type: "inputNumber",
    min: 0.5,
    max: 1.0,
    step: 0.05,
    visible: (configs) => configs.fieldPanelMode === "inline",
    order: 5,
  },
  {
    key: "quickCreateNodeOnConnectBlank",
    category: "connection",
    section: "تفاعل الخطوط",
    label: "إنشاء عند السحب إلى فراغ",
    tipTitle: "إنشاء عند السحب إلى فراغ",
    tipContent:
      "سحب خط اتصال من عقدة، إذا وقع النهاية على فراغ اللوحة فتُفتح لوحة إضافة العقدة عند نقطة السقوط مباشرة، مما يسهل اختيار نوع العقدة المراد إنشاؤها. عند الإطفاء تبقى السلوك القديم.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 6,
  },

  // ==================== لوحة (canvas) ====================
  {
    key: "canvasBackgroundMode",
    category: "canvas",
    section: "الموضوع والخلفية",
    label: "خلفية اللوحة",
    tipTitle: "خلفية اللوحة",
    tipContent:
      "أبيض نقي: خلفية بيضاء نقية، مناسب لمستخدمي الواجهة المضيئة\nصديق للعين: خلفية رمادية زرقاء فاتحة (#f9fafd)، هادئة وغير غامقة",
    type: "select",
    options: [
      { value: "eyecare", label: "صديق للعين" },
      { value: "pure", label: "أبيض نقي" },
    ],
    order: 1,
  },
  {
    key: "isAutoFocus",
    category: "canvas",
    section: "النطاق المرئي والتركيز",
    label: "التركيز التلقائي",
    tipTitle: "التركيز التلقائي",
    tipContent: "عند التشغيل تنتقل اللوحة تلقائيًا إلى التركيز عند ظهور عقدة جديدة",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 2,
  },
  {
    key: "focusOpacity",
    category: "canvas",
    section: "النطاق المرئي والتركيز",
    label: "شفافية العقد غير المتركزة",
    tipTitle: "شفافية العقد غير المتركزة",
    tipContent:
      "شفافية العناصر غير المرتبطة عند تحديد عقدة أو خط. عند 1 تُعطّل هذه الميزة، وعند أقل من 1 تُظهر بالكامل فقط العقد والخطوط المرتبطة مباشرة بالعنصر المحدد",
    type: "inputNumber",
    min: 0,
    max: 1,
    step: 0.1,
    order: 3,
  },
  {
    key: "enableCanvasMotionPause",
    category: "canvas",
    section: "أداء التفاعل",
    label: "إيقاف حركة اللوحة أثناء التفاعل",
    tipTitle: "إيقاف حركة اللوحة أثناء التفاعل",
    tipContent:
      "عند التشغيل تُوقف حركة الخط ونبض تسلّم Anchor أثناء سحب العقدة أو نقل/تكبير اللوحة أو سحب مقبض الخط أو إنشاء اتصال، وتُوقف أيضًا عند نقل الصفحة إلى الخلفية. لا تُوقف الحركة النقر أو الاختيار بالمربع أو إلغاء الاختيار.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 4,
  },
  {
    key: "hideEdgesOnDrag",
    category: "canvas",
    section: "أداء التفاعل",
    label: "إخفاء جميع الخطوط أثناء السحب",
    tipTitle: "إخفاء جميع الخطوط أثناء السحب",
    tipContent:
      "تُخفي جميع خطوط الاتصال وتسمياتها ومقابضها عند سحب العقدة (بما في ذلك تعدد الاختيارات) أو نقل/تكبير اللوحة، وتُعاد عند الانتهاء لتقليل تكلفة رسم الصور الكبيرة. الافتراضي معطّل، ويمكن استخدامه بشكل مستقل عن مفتاح إيقاف الحركة.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 5,
  },
  {
    key: "enableLiveScreen",
    category: "component",
    section: "شاشة الجهاز",
    label: "معاينة الشاشة الفورية",
    tipTitle: "معاينة الشاشة الفورية",
    tipContent:
      "بعد الاتصال بالجهاز تُعرض شاشته الفورية تلقائيًا في أعلى اليمين. تُخفى تلقائيًا عند فتح لوحة الحقول/الاتصال/JSON.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 4,
  },
  {
    key: "liveScreenRefreshRate",
    category: "component",
    section: "شاشة الجهاز",
    label: "معدل تحديث الشاشة",
    tipTitle: "معدل تحديث الشاشة",
    tipContent:
      "يحدد أقصى عدد لقطات الشاشة المحدثة في الثانية للجهاز. عند بطء لقطات الجهاز تُخفَّض معدل الإطارات الفعلي تلقائيًا لتجنّب تراكم الطلبات وتذبذب الواجهة.",
    type: "inputNumber",
    min: MIN_LIVE_SCREEN_FRAME_RATE,
    max: MAX_LIVE_SCREEN_FRAME_RATE,
    step: 1,
    addonAfter: "إطار (صورة/ثانية)",
    controlWidth: 110,
    visible: (configs) => configs.enableLiveScreen,
    order: 5,
  },
  {
    key: "historyLimit",
    category: "component",
    section: "سجل التحرير",
    label: "حد سجل التاريخ",
    tipTitle: "حد سجل التاريخ",
    tipContent:
      "أقصى عدد لقطات التاريخ لملزم التراجع/إعادة التنفيذ؛ قد يستهلك ذاكرة أكبر ويسبب تذبذبًا إذا مضى في الحد",
    type: "inputNumber",
    min: 10,
    max: 10000,
    order: 6,
  },

  // ==================== مكوّن (component) ====================

  {
    key: "saveFilesBeforeDebug",
    category: "component",
    section: "سلوك التشغيل والتصحيح",
    label: "حفظ الملف قبل التصحيح",
    tipTitle: "حفظ الملف قبل التصحيح",
    tipContent: "عند التشغيل يُحفظ الملف الحالي تلقائيًا قبل التصحيح",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 1,
  },
  {
    key: "autoFocusNodeOnDebugRun",
    category: "component",
    section: "سلوك التشغيل والتصحيح",
    label: "توسيط العقدة تلقائيًا أثناء تشغيل التصحيح",
    tipTitle: "توسيط العقدة تلقائيًا أثناء تشغيل التصحيح",
    tipContent:
      "عند التشغيل تُوسّط وتكبّر العقدة الهدف تلقائيًا عند بدء التصحيح من عقدة. الافتراضي معطّل: يُحفظ موضع وتكبير اللوحة الحاليين، ولا يؤثر على تسلّم تنفيذ العقدة أو تحديدها يدويًا.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 1.5,
  },
  {
    key: "showJsonPreviewButton",
    category: "component",
    section: "شريط الأدوات",
    label: "إظهار زر معاينة JSON",
    tipTitle: "إظهار زر معاينة JSON",
    tipContent: "يتحكم في إظهار زر معاينة JSON في شريط الأدوات أعلى اليمين.",
    type: "switch",
    checkedChildren: "إظهار",
    unCheckedChildren: "إخفاء",
    order: 2,
  },
  {
    key: "showOpenLocalButton",
    category: "component",
    section: "شريط الأدوات",
    label: "إظهار زر الفتح محليًا",
    tipTitle: "إظهار زر الفتح محليًا",
    tipContent: "يتحكم في إظهار زر الفتح محليًا في شريط الأدوات أعلى اليمين؛ يعمل فقط عند اتصال LocalBridge ووجود مسار محلي للملف الحالي.",
    type: "switch",
    checkedChildren: "إظهار",
    unCheckedChildren: "إخفاء",
    order: 3,
  },
  {
    key: "useDarkMode",
    category: "canvas",
    section: "الموضوع والخلفية",
    label: "الوضع الداكن",
    tipTitle: "الوضع الداكن",
    tipContent: "يبدّل موضوع المحرر بين الداكن والفاتح",
    type: "switch",
    checkedChildren: "داكن",
    unCheckedChildren: "فاتح",
    order: 3,
  },

  // ==================== خدمة محلية (local-service) ====================
  {
    key: "wsPort",
    category: "local-service",
    section: "الاتصال بالخدمة والأجهزة",
    label: "منفذ الاتصال",
    tipTitle: "منفذ WebSocket",
    tipContent: "منفذ الخدمة المحلية؛ يلزم إعادة الاتصال بعد تغيير المنفذ",
    type: "inputNumber",
    min: 1024,
    max: 65535,
    order: 2,
  },
  {
    key: "wsAutoConnect",
    category: "local-service",
    section: "الاتصال بالخدمة والأجهزة",
    label: "الاتصال التلقائي",
    tipTitle: "الاتصال التلقائي",
    tipContent: "عند التشغيل تُحاول تلقائيًا الاتصال بخدمة التواصل المحلية عند فتح الصفحة",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 3,
  },
  {
    key: "autoConnectLastController",
    category: "local-service",
    section: "الاتصال بالخدمة والأجهزة",
    label: "الاتصال التلقائي للسيطرة الأخيرة",
    tipTitle: "الاتصال التلقائي للسيطرة الأخيرة",
    tipContent:
      "عند التشغيل إذا نجح اتصال LocalBridge يُحاول تلقائيًا الاتصال بالسيطرة التي نجحت سابقًا. لا تُظهر رسالة عند الفشل، ويمكن إعادة المحاولة يدويًا من لوحة الاتصال.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 4,
  },
  {
    key: "fileAutoReload",
    category: "local-service",
    section: "الملفات والبحث",
    label: "إعادة تحميل الملفات المتغيرة تلقائيًا",
    tipTitle: "إعادة تحميل الملفات المتغيرة تلقائيًا",
    tipContent:
      "عند التشغيل إذا عدل ملف من الخارج تُحمّل محتواه تلقائيًا دون تأكيد يدوي",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 5,
  },
  {
    key: "enableCrossFileSearch",
    category: "local-service",
    section: "الملفات والبحث",
    label: "تفعيل البحث عبر الملفات",
    tipTitle: "تفعيل البحث عبر الملفات",
    tipContent: "عند التشغيل يُبحث في جميع الملفات المفتوحة عند البحث",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 6,
  },
  {
    key: "crossFileSearchFolderFilter",
    category: "local-service",
    section: "الملفات والبحث",
    label: "تصفية المجلد",
    tipTitle: "تصفية المجلد",
    tipContent:
      "تصفية قائمة الملفات المحلية ومرشحات البحث عبر الملفات من الواجهة. اكتب مسار مجلد نسبي لجذر الخدمة المحلية، ويمكن فصل عدة مجلدات بفاصلة أو فاصلة منقوطة أو سطر جديد؛ الترك يعني عدم التصفية.",
    type: "textarea",
    placeholder: "مثال: pipeline\npipeline/sub",
    order: 7,
  },
  {
    key: "screenshotResolutionMode",
    category: "local-service",
    section: "إعدادات لقطة الشاشة",
    label: "دقة لقطة الشاشة",
    tipTitle: "دقة لقطة الشاشة",
    tipContent:
      "يشارك في أسلوب التكبير بين لقطة الجهاز وتصحيح الويب:\nافتراضي: الجانب القصير إلى 720 (افتراضي maafw)\nالجانب القصير: تكبير الجانب القصير إلى الطول المحدد، والجانب الطويل يتكيّف بنسبة\nالجانب الطويل: تكبير الجانب الطويل إلى الطول المحدد، والجانب القصير يتكيّف بنسبة\nالأصلي: لا تكبير، استخدم دقة الجهاز الأصلية\n\nProject Interface لا يتحكم في منفذ MPE الفعلي؛ تظل هذه الإعدادات هي التي تحدد نظام إحداثيات لقطة الشاشة في تصحيح الويب. أدوات ROI/OCR ومطابقة القوالب وتشغيل التصحيح تستخدم دائمًا نفس الإحداثيات.",
    type: "select",
    options: [
      { value: "default", label: "افتراضي (الجانب القصير 720)" },
      { value: "shortSide", label: "جانب قصير مخصص" },
      { value: "longSide", label: "جانب طويل مخصص" },
      { value: "expand", label: "دقة مرجع Expand" },
      { value: "raw", label: "الدقة الأصلية" },
    ],
    controlWidth: 150,
    order: 7,
  },
  {
    key: "screenshotResolutionValue",
    category: "local-service",
    section: "إعدادات لقطة الشاشة",
    label: "طول الدقة",
    tipTitle: "طول الدقة",
    tipContent:
      "الطول المستهدف بالبكسل في وضع الجانب القصير/الطول المخصص، ويُكبّر الجانب الآخر بنسبة الأبعاد الأصلية. قيم شائعة: 720 و1280 و1080 و1920.",
    type: "inputNumber",
    min: 1,
    max: 8192,
    addonAfter: "px",
    visible: (configs) =>
      configs.screenshotResolutionMode === "shortSide" ||
      configs.screenshotResolutionMode === "longSide",
    order: 8,
  },

  ...(["Width", "Height"] as const).map((dimension) => ({
    key: `screenshotExpand${dimension}` as "screenshotExpandWidth" | "screenshotExpandHeight",
    category: "local-service" as const,
    section: "إعدادات لقطة الشاشة",
    label: dimension === "Width" ? "عرض مرجع Expand" : "ارتفاع مرجع Expand",
    tipTitle: "دقة مرجع Expand",
    tipContent: "يحافظ على نسبة أبعاد لقطة الشاشة بحيث لا يكون أي بعد أقل من الدقة المرجعية؛ بلا قص ولا تكبير.",
    type: "inputNumber" as const,
    min: 1, max: 8192, addonAfter: "px", order: 9,
    visible: (configs: ConfigState["configs"]) => configs.screenshotResolutionMode === "expand",
  })),
  {
    key: "__backendConfig",
    category: "local-service",
    label: "إعدادات الخدمة الخلفية",
    tipTitle: "إعدادات الخدمة المحلية",
    tipContent:
      "عرض وتعديل إعدادات الخدمة الخلفية، بما فيها منفذ الاستماع والمضيف وجذر ملفات المجلدات المستبعدة وأنواع الملفات وأقصى عمق مسح وأقصى عدد ملفات ودرجة السجل وملف السجل وسجل الدفع ومسار مدخل Project Interface وغيرها",
    type: "custom",
    customRender: "backendConfig",
    standalone: true,
    hideLabel: true,
    order: 10,
  },
  // ==================== AI (ai) ====================
  {
    key: "aiProviderType",
    category: "ai",
    section: "الخدمة والنموذج",
    label: "نوع API",
    tipTitle: "نوع خدمة API",
    tipContent:
      "يختار نوع مزوّد خدمة AI. للخدمات الخارجية التي تستخدم واجهة متوافقة مع OpenAI اختر «مخصص».",
    type: "select",
    options: getProviderOptions(),
    controlWidth: 200,
    order: 1,
  },
  {
    key: "aiApiUrl",
    category: "ai",
    section: "الخدمة والنموذج",
    label: "رابط API",
    tipTitle: "رابط API",
    tipContent:
      "اكتب العنوان الأساسي أو النهاية الكاملة. يكمل Provider مسار الطلب المناسب حسب العنوان.",
    type: "input",
    placeholder: "مثال: https://api.openai.com",
    dynamicPlaceholder: (configs) => `مثال: ${getAIExample(configs).url}`,
    order: 2,
  },
  {
    key: "aiApiKey",
    category: "ai",
    section: "الخدمة والنموذج",
    label: "مفتاح API",
    tipTitle: "مفتاح API",
    tipContent: "يُخزّن مفتاح API في المتصفح محليًا بعد تشفيره بـ AES-GCM، ولا يُصدّر مع الإعدادات.",
    type: "inputPassword",
    placeholder: "مثال: sk-xxxx",
    dynamicPlaceholder: (configs) => `مثال: ${getAIExample(configs).key}`,
    order: 3,
  },
  {
    key: "aiModel",
    category: "ai",
    section: "الخدمة والنموذج",
    label: "النموذج",
    tipTitle: "اسم النموذج",
    tipContent: "اكتب اسم النموذج المطابق للـ Provider.",
    type: "input",
    placeholder: "مثال: gpt-5 / claude-sonnet / gemini-2.5-flash",
    dynamicPlaceholder: (configs) => `مثال: ${getAIExample(configs).models}`,
    order: 4,
  },
  {
    key: "aiTemperature",
    category: "ai",
    section: "الخدمة والنموذج",
    label: "درجة الحرارة",
    tipTitle: "معلمة درجة الحرارة",
    tipContent: "يتحكم في عشوائية مخرجات AI ضمن النطاق 0 إلى 1.",
    type: "slider",
    min: 0,
    max: 1,
    step: 0.1,
    order: 5,
  },
  {
    key: "aiUseProxy",
    category: "ai",
    section: "الطلبات والاتصال",
    label: "وكيل LocalBridge",
    tipTitle: "وكيل LocalBridge",
    tipContent:
      "عند التشغيل، تُمرّر طلبات AI عبر LocalBridge لتجاوز قيود CORS في المتصفح؛ عند الإطفاء يطلب المتصفح API مباشرة.",
    type: "switch",
    checkedChildren: "تفعيل",
    unCheckedChildren: "إطفاء",
    order: 6,
  },
  {
    key: "aiContextCompactionThreshold",
    category: "ai",
    section: "السياق والأدوات",
    label: "عتبة ضغط السياق",
    tipTitle: "Harness عتبة ضغط السياق",
    tipContent:
      "عندما يصل سياق طلب تشغيل Harness الواحد إلى عدد الـ Token هذا، يضغط تلقائيًا المحادثات ونتائج الأدوات الأقدم مع الاحتفاظ بالملخص والمحتوى الأخير فقط. يمكن أيضًا استخدام /compact في حقل الإدخال للضغط اليدوي.",
    type: "inputNumber",
    min: MIN_AI_CONTEXT_COMPACTION_THRESHOLD,
    max: MAX_AI_CONTEXT_COMPACTION_THRESHOLD,
    step: 10_000,
    addonAfter: "tokens",
    controlWidth: 120,
    order: 7,
  },
  {
    key: "aiToolCallBudget",
    category: "ai",
    section: "السياق والأدوات",
    label: "ميزة استدعاء الأدوات",
    tipTitle: "ميزانية استدعاء الأدوات لكل تشغيل Harness واحد",
    tipContent:
      "يحدد أقصى عدد استدعاءات الأدوات داخل تشغيل Harness واحد. الافتراضي 50، ويمكن تعديله حسب تعقيد المهمة؛ يُثبت الميزانية بعد بدء التشغيل.",
    type: "inputNumber",
    min: MIN_AI_TOOL_CALL_BUDGET,
    max: MAX_AI_TOOL_CALL_BUDGET,
    step: 1,
    addonAfter: "مرات",
    controlWidth: 120,
    order: 8,
  },
  {
    key: "aiRequestTimeoutMinutes",
    category: "ai",
    section: "الطلبات والاتصال",
    label: "انتهاء مهلة الطلب",
    tipTitle: "انتهاء مهلة طلب النموذج الواحد",
    tipContent:
      "يحدد أقصى زمن من إرسال طلب النموذج حتى انتهاء الاستجابة، دون تحديد المدة الكلية لتشغيل Harness.",
    type: "inputNumber",
    min: MIN_AI_REQUEST_TIMEOUT_MINUTES,
    max: MAX_AI_REQUEST_TIMEOUT_MINUTES,
    step: 1,
    addonAfter: "دقائق",
    controlWidth: 100,
    order: 9,
  },
  {
    key: "__testConnection",
    category: "ai",
    section: "الطلبات والاتصال",
    label: "اختبار الاتصال",
    tipTitle: "اختبار اتصال AI",
    tipContent: "يرسل طلبًا مصغّرًا بالإعدادات الحالية لفحص إعداد API وسلسلة النقل.",
    type: "custom",
    customRender: "testConnection",
    order: 10,
  },

  // ==================== إدارة (management) ====================
  {
    key: "__exportConfig",
    category: "management",
    section: "نسخ إعدادات احتياطي",
    label: "تصدير الإعدادات",
    tipTitle: "تصدير/استيراد الإعدادات",
    tipContent:
      "تصدير الإعدادات الحالية إلى ملف JSON أو استيرادها من ملف JSON، بما فيها: إعدادات المحرر وقوالب العقد المخصصة وبيانات الإنجازات.",
    type: "custom",
    customRender: "exportConfig",
    order: 1,
  },
  {
    key: "__importConfig",
    category: "management",
    section: "نسخ إعدادات احتياطي",
    label: "استيراد الإعدادات",
    tipTitle: "تصدير/استيراد الإعدادات",
    tipContent:
      "تصدير الإعدادات الحالية إلى ملف JSON أو استيرادها من ملف JSON، بما فيها: إعدادات المحرر وقوالب العقد المخصصة وبيانات الإنجازات.",
    type: "custom",
    customRender: "importConfig",
    order: 2,
  },
  {
    key: "__resetDefaults",
    category: "management",
    section: "استعادة الإعدادات",
    label: "إعادة تعيين الافتراضات",
    tipTitle: "إعادة تعيين الافتراضات",
    tipContent: "إعادة تعيين جميع الإعدادات إلى القيم الافتراضية",
    type: "custom",
    customRender: "resetDefaults",
    order: 3,
  },
];

/**Tab 分区定义 */
export const settingsTabs: {
  key: ConfigCategory;
  label: string;
  icon: string;
}[] = [
  { key: "export", label: "تصدير", icon: "ExportOutlined" },
  { key: "node", label: "عقدة", icon: "AppstoreOutlined" },
  { key: "connection", label: "اتصال", icon: "ShareAltOutlined" },
  { key: "canvas", label: "لوحة", icon: "LayoutOutlined" },
  { key: "component", label: "مكوّن", icon: "CodeOutlined" },
  { key: "local-service", label: "خدمة محلية", icon: "GlobalOutlined" },
  { key: "ai", label: "AI", icon: "RobotOutlined" },
  { key: "management", label: "إدارة", icon: "SettingOutlined" },
];
