import { FieldTypeEnum } from "../fieldTypes";
import type { FieldType } from "../types";

/**
 * 动作字段 Schema 定义
 */
export const actionFieldSchema: Record<string, FieldType> = {
  autoUp: {
    key: "auto_up",
    type: FieldTypeEnum.Bool,
    default: false,
    desc: "عند توقف المهمة أو انتهاؤها طبيعيًا أو تدمير المتحكم، يُرفع تلقائيًا أي لمس أو مفتاح يبقى مضغوطًا. اختياري، الافتراضي false؛ يُستخدم فقط في TouchDown / KeyDown. لا يُرفع مرة أخرى الإدخال المنفّذ أصلًا كـ TouchUp / KeyUp.",
  },
  // 点击相关
  clickTarget: {
    key: "target",
    type: [
      FieldTypeEnum.XYWH,
      FieldTypeEnum.IntPair,
      FieldTypeEnum.True,
      FieldTypeEnum.String,
    ],
    default: [0, 0, 0, 0],
    desc: "موضع الهدف للنقر. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (نفسها). string: اكتب اسم العقدة، الهدف هو موقع عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة ثابتة [x, y, w, h]، تُختار نقطة عشوائية داخل المستطيل (احتمال أعلى قرب المركز وأقل على الحواف)، وللشاشة الكاملة استخدم [0, 0, 0, 0].",
  },
  targetOffset: {
    key: "target_offset",
    type: [FieldTypeEnum.XYWH, FieldTypeEnum.IntPair],
    default: [0, 0, 0, 0],
    desc: "في أساس الهدف، انتقال إضافي ثم كهدف للنقر، تُجمع الأربعة قيم بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
  },
  targetMethod: {
    key: "target_method",
    type: FieldTypeEnum.String,
    options: ["Gaussian", "Uniform", "UniformInset", "Center"],
    default: "Gaussian",
    desc: "طريقة أخذ النقطة داخل مستطيل الهدف بعد تطبيق الإزاحة. اختياري، الافتراضي Gaussian. Gaussian: نقطة عشوائية بتوزيع غاوسي أعلى احتمالية عند المركز؛ Uniform: عشوائية موحدة داخل المستطيل؛ UniformInset: عشوائية موحدة بعد تقاطع الأطراف بنسبة 1/4 (لتفادي الحواف)؛ Center: تثبيت بكسل المركز.",
  },

  // 长按相关
  longPressTarget: {
    key: "target",
    type: [
      FieldTypeEnum.XYWH,
      FieldTypeEnum.IntPair,
      FieldTypeEnum.True,
      FieldTypeEnum.String,
    ],
    default: [0, 0, 0, 0],
    desc: "موضع هدف الضغط الطويل. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (نفسها). string: اكتب اسم العقدة، الهدف هو موقع عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة ثابتة [x, y, w, h]، تُختار نقطة عشوائية داخل المستطيل (احتمال أعلى قرب المركز وأقل على الحواف)، وللشاشة الكاملة استخدم [0, 0, 0, 0].",
  },
  longPressDuration: {
    key: "duration",
    unit: "ms",
    type: FieldTypeEnum.Int,
    default: 1000,
    step: 100,
    desc: "مدة الضغط الطويل بالميلي ثانية. اختياري، الافتراضي 1000.",
  },

  // 滑动相关
  begin: {
    key: "begin",
    type: [
      FieldTypeEnum.XYWH,
      FieldTypeEnum.IntPair,
      FieldTypeEnum.True,
      FieldTypeEnum.String,
    ],
    default: [0, 0, 0, 0],
    desc: "نقطة بدء السحب. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (نفسها). string: اكتب اسم العقدة، الهدف هو موقع عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة ثابتة [x, y, w, h]، تُختار نقطة عشوائية داخل المستطيل (احتمال أعلى قرب المركز وأقل على الحواف)، وللشاشة الكاملة استخدم [0, 0, 0, 0].",
  },
  beginOffset: {
    key: "begin_offset",
    type: FieldTypeEnum.XYWH,
    default: [0, 0, 0, 0],
    desc: "في أساس نقطة البدء، انتقال إضافي ثم كنقطة بدء، تُجمع الأربعة قيم بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
  },
  beginMethod: {
    key: "begin_method",
    type: FieldTypeEnum.String,
    options: ["Gaussian", "Uniform", "UniformInset", "Center"],
    default: "Gaussian",
    desc: "طريقة أخذ النقطة داخل مستطيل نقطة البدء بعد تطبيق begin_offset. اختياري، الافتراضي Gaussian. القيم نفسها في target_method (Gaussian | Uniform | UniformInset | Center).",
  },
  end: {
    key: "end",
    type: [
      FieldTypeEnum.PositionList,
      FieldTypeEnum.XYWH,
      FieldTypeEnum.IntPair,
      FieldTypeEnum.True,
      FieldTypeEnum.String,
    ],
    default: [[0, 0, 0, 0]],
    desc: "نقطة نهاية السحب. اختياري، الافتراضي true. يدعم قائمة نقاط نهاية غير فارغة (v4.5.x+)، وتمرّ النقاط بالمواقع الوسيطة بالترتيب مع الضغط المستمر في أثناء الطريق.",
  },
  endOffset: {
    key: "end_offset",
    type: [FieldTypeEnum.XYWHList, FieldTypeEnum.XYWH],
    default: [[0, 0, 0, 0]],
    desc: "في أساس نقطة النهاية، انتقال إضافي ثم كنقطة نهاية، تُجمع الأربعة قيم بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
  },
  endMethod: {
    key: "end_method",
    type: FieldTypeEnum.String,
    options: ["Gaussian", "Uniform", "UniformInset", "Center"],
    default: "Gaussian",
    desc: "طريقة أخذ النقطة المستخدمة موحّدةً في جميع المواقع الوسيطة ومستطيل النهاية بعد تطبيق end_offset. اختياري، الافتراضي Gaussian. القيم نفسها في target_method (Gaussian | Uniform | UniformInset | Center).",
  },
  swipeDuration: {
    key: "duration",
    unit: "ms",
    type: [FieldTypeEnum.IntList, FieldTypeEnum.Int],
    default: [1000],
    step: 100,
    desc: "مدة السحب بالميلي ثانية. اختياري، الافتراضي 200.",
  },
  endHold: {
    key: "end_hold",
    unit: "ms",
    type: [FieldTypeEnum.IntList, FieldTypeEnum.Int],
    default: [200],
    step: 100,
    desc: "عدد الميلي ثواني الانتظار بعد الوصول إلى كل نهاية، ثم يكمل الحركة أو الرفع. إذا كانت القائمة أقصر تُستخدم القيمة الأخيرة للنهايات التالية. اختياري، الافتراضي 0.",
  },
  onlyHover: {
    key: "only_hover",
    type: FieldTypeEnum.Bool,
    default: true,
    desc: "حركة عرض الماوس فقط دون ضغط/رفع. اختياري، الافتراضي false.",
  },
  scrollTarget: {
    key: "target",
    type: [
      FieldTypeEnum.XYWH,
      FieldTypeEnum.IntPair,
      FieldTypeEnum.True,
      FieldTypeEnum.String,
    ],
    default: [0, 0, 0, 0],
    desc: "موضع هدف التمرير، ينتقل الماوس إلى هذا الموقع ثم ينفّذ التمرير. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (نفسها). string: اكتب اسم العقدة، الهدف موقع عقدة سابقة تم تنفيذها. يدعم أيضًا صيغة [Anchor]اسم_المرساة للمرجع إلى العقدة المرساة 💡 v5.9. إذا كان النتيجة فاضلة للعقدة السابقة أو المرساة فيعتبر الإجراء فاشلًا. array<int, 2>: نقطة ثابتة [x, y]. array<int, 4>: منطقة ثابتة [x, y, w, h]، تُختار نقطة عشوائية داخل المستطيل (احتمال أعلى قرب المركز وأقل على الحواف)، وللشاشة الكاملة استخدم [0, 0, 0, 0].",
  },
  scrollTargetOffset: {
    key: "target_offset",
    type: [FieldTypeEnum.XYWH, FieldTypeEnum.IntPair],
    default: [0, 0, 0, 0],
    desc: "في أساس الهدف، انتقال إضافي ثم كهدف للتمرير، تُجمع الأربعة قيم بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
  },
  dx: {
    key: "dx",
    type: FieldTypeEnum.Int,
    default: 0,
    desc: "مسافة التمرير الأفقي، القيمة الموجبة يمين والسالبة يسار. اختياري، الافتراضي 0.",
  },
  dy: {
    key: "dy",
    type: FieldTypeEnum.Int,
    default: 0,
    desc: "مسافة التمرير الرأسي، القيمة الموجبة للأعلى والسالبة للأسفل. اختياري، الافتراضي 0.",
  },
  swipes: {
    key: "swipes",
    type: FieldTypeEnum.ObjectList,
    required: true,
    default: [{}],
    desc: "مصفوفة عدة سحب. إلزامي. يبدأ كل سحب في الوقت المحدد بـ starting؛ فترات مسار النقطة المتصلة (بما فيها end_hold لكل مقطع) يجب ألا تتداخل. يدعم العناصر الفرعية: starting، begin، begin_offset، begin_method، end، end_offset، end_method، duration، end_hold، only_hover، contact، pressure. إذا كان contact 0 يُستخدم فهرس المصفوفة كرقم نقطة لمس.",
  },

  // 触控相关
  contact: {
    key: "contact",
    type: FieldTypeEnum.Int,
    default: [1],
    step: 1,
    desc: "رقم نقطة اللمس للتمييز بين نقاط اللمس المختلفة. اختياري، الافتراضي 0. متحكم Adb: رقم السبابة (0 أول سبابة، 1 الثانية، وما إلى ذلك); متحكم iOS الحقيقي يدعم 0..4 خمس نقاط. متحكم Win32: رقم زر الماوس (0 يسار، 1 يمين، 2 وسط، 3 XBUTTON1، 4 XBUTTON2)",
  },
  touchTarget: {
    key: "target",
    type: [
      FieldTypeEnum.XYWH,
      FieldTypeEnum.IntPair,
      FieldTypeEnum.True,
      FieldTypeEnum.String,
    ],
    default: [0, 0, 0, 0],
    desc: "موضع هدف اللمس. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (نفسها). string: اكتب اسم العقدة، الهدف موقع عقدة سابقة تم تنفيذها. array<int, 2>: نقطة ثابتة [x, y]. array<int, 4>: منطقة ثابتة [x, y, w, h]، تُختار نقطة عشوائية داخل المستطيل (احتمال أعلى قرب المركز وأقل على الحواف)، وللشاشة الكاملة استخدم [0, 0, 0, 0].",
  },
  pressure: {
    key: "pressure",
    type: FieldTypeEnum.Int,
    default: [1],
    step: 1,
    desc: "ضغط اللمس، ويعتمد نطاقه على تنفيذ المتحكم. اختياري، الافتراضي 0. متحكم iOS لا يدعم الضغط ولا يؤثر هذه القيمة على نتيجة الحقن.",
  },

  // 按键相关
  clickKey: {
    key: "key",
    type: [FieldTypeEnum.IntList, FieldTypeEnum.Int],
    required: true,
    default: [1],
    step: 1,
    desc: "المفتاح المراد نقرة عليه، يدعم أكواد المفاتيح الافتراضية الخاصة بالمتحكم فقط. إلزامي. iOS يستخدم keycode الخاص بأندرويد بعد التعيين، مثل Home 3، و-lock 26، وvolume 24/25؛ الأكواد غير المعيّنة تفشل.",
  },
  longPressKey: {
    key: "key",
    type: FieldTypeEnum.Int,
    required: true,
    default: 1,
    desc: "المفتاح المراد ضغطه أو إفلاته، يدعم أكواد المفاتيح الافتراضية الخاصة بالمتحكم فقط. إلزامي.",
  },
  longPressKeyDuration: {
    key: "duration",
    unit: "ms",
    type: FieldTypeEnum.Int,
    default: 1000,
    step: 100,
    desc: "مدة الضغط الطويل بالميلي ثانية. اختياري، الافتراضي 1000.",
  },

  // 输入相关
  inputText: {
    key: "input_text",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "النص المراد إدخاله، بعض المتحكمات تدعم ASCII فقط. إلزامي. iOS تقبل ASCII لوحة المفاتيح الأمريكية، Tab والسطر الجديد فقط؛ إذا احتوى على رموز غير مدعومة مثل الصينية يفشل كليًا دون إدخال عبر الحافظة.",
  },

  // 应用与目标绑定相关
  bindTargetWin32: {
    key: "win32",
    type: FieldTypeEnum.Any,
    default: { method: "Window", window_regex: "" },
    desc: "كائن إعداد هدف الربط Win32. method يافّتده Window (يستلزم على الأقل class_regex أو window_regex، والربط يحدث فقط عند تطابق نافذة واحدة)؛ وعند Desktop يرتبط بالشاشة الرئيسية ويجاهل النمط النافذة.",
    params: [
      {
        key: "method",
        type: FieldTypeEnum.String,
        options: ["Window", "Desktop"],
        default: "Window",
        desc: "طريقة الربط. Window يبحث عن نافذة طبقية ظاهرة بالتعبير النمطي؛ Desktop يرتبط بالشاشة الرئيسية ويجاهل شروط النافذة.",
      },
      {
        key: "class_regex",
        type: FieldTypeEnum.String,
        default: "",
        desc: "تعبير نمطي لمatch اسم فئة النافذة الطبقية الظاهرة.",
      },
      {
        key: "window_regex",
        type: FieldTypeEnum.String,
        default: "",
        desc: "تعبير نمطي لمatch عنوان النافذة الطبقية الظاهرة.",
      },
    ],
  },
  bindTimeout: {
    key: "bind_timeout",
    unit: "ms",
    type: FieldTypeEnum.Int,
    default: 20000,
    step: 1000,
    desc: "أقصى عدد من الميلي ثانية للانتظار حتى ظهور نافذة الهدف. اختياري، الافتراضي 20000؛ القيمة 0 تعني بحث واحد فقط.",
  },
  package: {
    key: "package",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "نقطة الإقلاع. إلزامي. ADB يستخدم اسم الحزمة أو activity، مثل com.hypergryph.arknights. Win32 يستخدم سطر الأمر للبرنامج القابل للتنفيذ ويمكن حمل وسائط؛ مسار البرنامج الذي يحتوي مسافات يجب وضع علامتي اقتباس حوله. macOS وPlayCover يدعمان مسار .app المطلق أو معرّف الحزمة، ويُفضّل المسار المطلق؛ iOS الحقيقي يكتب معرّف الحزمة، مثل com.apple.mobilesafari.",
  },
  stopPackage: {
    key: "package",
    type: FieldTypeEnum.String,
    default: "",
    desc: "التطبيق المراد إغلاقه. ADB يكتب اسم الحزمة. Win32 يكتب اسم الملف التنفيذي للعملية، مثل game.exe، ويُنهي كل العمليات بنفس الاسم؛ وإذا تُرك فارغًا يُنهي العملية التابعة لنافذة المتحكم الحالية. macOS يكتب مسار .app المطلق أو معرّف الحزمة وطلب خروج التطبيق؛ PlayCover يغلق التطبيق المتصل ويجاهل package؛ iOS الحقيقي يكتب معرّف الحزمة.",
  },

  // 命令相关
  exec: {
    key: "exec",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "مسار برنامج التنفيذ. إلزامي.",
  },
  commandArgs: {
    key: "args",
    type: [FieldTypeEnum.StringList],
    default: [""],
    desc: "وسائط التنفيذ. اختياري. يدعم بعض استبدالات وقت التشغيل: {ENTRY}: اسم نقطة دخول المهمة. {NODE}: اسم العقدة الحالية. {IMAGE}: مسار حفظ لقطة الشاشة في ملف، يُحذف الملف قبل خروج العملية فإذا أردت حفظه دائمًا انسخه بنفسك. {BOX}: الهدف الذي طابقه التعرف بصيغة [x, y, w, h]. {RESOURCE_DIR}: مسار مجلد الموارد الذي تم تحميله أخيرًا. {LIBRARY_DIR}: مسار مجلد مكتبة MaaFW.",
  },
  detach: {
    key: "detach",
    type: FieldTypeEnum.Bool,
    default: true,
    desc: "فصل العملية الفرعية، أي عدم انتظار اكتمالها والاستمرار في تنفيذ المهام التالية. اختياري، الافتراضي false.",
  },
  cmd: {
    key: "cmd",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "أمر shell المراد تنفيذه. إلزامي. صالح لمتحكمات ADB وHarmonyOS والمتحكمات المخصصة التي تدعم shell. مثل getprop ro.build.version.sdk.",
  },
  shellTimeout: {
    key: "shell_timeout",
    unit: "ms",
    allowNegativeOne: true,
    type: FieldTypeEnum.Int,
    default: 20000,
    step: 1000,
    desc: "مدة انتهاء الأمر بالميلي ثانية. اختياري، الافتراضي 20000 (20 ثانية). القيمة -1 تعني انتظارًا لا نهائيًا دون انتهاء. يمكن الحصول على مخرجات الأمر عبر MaaTaskerGetActionDetail في تفاصيل الإجراء.",
  },

  // Screencap 截图相关
  screencapFilename: {
    key: "filename",
    type: FieldTypeEnum.String,
    default: "",
    desc: "اسم ملف لقطة الشاشة (بدون امتداد). اختياري، الافتراضي صيغة タイムスタンプ_اسم_العقدة.",
  },
  screencapFormat: {
    key: "format",
    type: FieldTypeEnum.String,
    options: ["png", "jpg", "jpeg"],
    default: "jpg",
    desc: "صيغة الصورة. اختياري، الافتراضي png (بدون فقدان). القيم: png | jpg | jpeg",
  },
  screencapQuality: {
    key: "quality",
    type: FieldTypeEnum.Int,
    default: 80,
    step: 10,
    desc: "جودة الصورة (0-100)، صالحة لصيغ jpg/jpeg فقط. اختياري، الافتراضي 100. صيغة png ضغط بلا فقدان دائمًا وهذا الحقل بلا فاعلية.",
  },

  // 自定义动作相关
  customAction: {
    key: "custom_action",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "اسم الإجراء، هو نفس اسم المُعرِّف المُرسَل في واجهة التسجيل. ويُرسَل أيضًا عبر MaaCustomActionCallback.custom_action_name. إلزامي.",
  },
  customActionParam: {
    key: "custom_action_param",
    type: FieldTypeEnum.Any,
    default: {},
    desc: "وسائط الإجراء، أي نوع، وتُرسَل عبر MaaCustomActionCallback.custom_action_param. اختياري، الافتراضي JSON فارغ أي {}.",
  },
  customTarget: {
    key: "target",
    type: [
      FieldTypeEnum.XYWH,
      FieldTypeEnum.IntPair,
      FieldTypeEnum.True,
      FieldTypeEnum.String,
    ],
    default: [0, 0, 0, 0],
    desc: "موضع الهدف، ويُرسَل عبر MaaCustomActionCallback.box. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (نفسها). string: اكتب اسم العقدة، الهدف موقع عقدة سابقة تم تنفيذها. array<int, 2>: نقطة ثابتة [x, y]. array<int, 4>: منطقة ثابتة [x, y, w, h]، تُختار نقطة عشوائية داخل المستطيل (احتمال أعلى قرب المركز وأقل على الحواف)، وللشاشة الكاملة استخدم [0, 0, 0, 0].",
  },
};

/**
 * 动作字段 Schema 键列表
 */
export const actionFieldSchemaKeyList = Array.from(
  new Set(Object.values(actionFieldSchema).map((field) => field.key)),
);

/**
 * Swipes 内部字段键列表
 * 用于 MultiSwipe 动作中 swipes 数组元素的内部字段排序
 */
export const swipeFieldSchemaKeyList = [
  "starting",
  "begin",
  "begin_offset",
  "begin_method",
  "end",
  "end_offset",
  "end_method",
  "duration",
  "end_hold",
  "only_hover",
  "contact",
  "pressure",
];
