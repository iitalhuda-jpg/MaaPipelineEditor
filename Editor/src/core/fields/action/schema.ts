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
    desc: "عند إيقاف المهمة أو إنهائها بشكل طبيعي أو تدمير وحدة التحكم، يتم رفع أي نقطة لمس أو مفتاح مضغوط تلقائيًا. اختياري، الافتراضي false؛ يُستخدم فقط لـ TouchDown / KeyDown. المدخلات التي تم تنفيذ TouchUp / KeyUp المقابل لها لن تُرفع مجددًا.",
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
    desc: "موقع الهدف للنقر. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (أي نفسها). string: املأ اسم العقدة، الهدف هو الموقع الذي تم التعرف عليه في عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة إحداثية ثابتة [x, y, w, h]، سيتم اختيار نقطة عشوائية داخل المستطيل (كلما اقترب من المركز كانت الاحتمالية أعلى، وعلى الحواف الاحتمالية أقل)، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0].",
  },
  targetOffset: {
    key: "target_offset",
    type: [FieldTypeEnum.XYWH, FieldTypeEnum.IntPair],
    default: [0, 0, 0, 0],
    desc: "في أساس الهدف، انتقال إضافي ثم كـ هدف للنقر، القيم الأربعة تُجمع بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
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
    desc: "موقع الهدف للضغط المطول. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (أي نفسها). string: املأ اسم العقدة، الهدف هو الموقع الذي تم التعرف عليه في عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة إحداثية ثابتة [x, y, w, h]، سيتم اختيار نقطة عشوائية داخل المستطيل (كلما اقترب من المركز كانت الاحتمالية أعلى، وعلى الحواف الاحتمالية أقل)، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0].",
  },
  longPressDuration: {
    key: "duration",
    unit: "ms",
    type: FieldTypeEnum.Int,
    default: 1000,
    step: 100,
    desc: "مدة الضغط المطول، بالمللي ثانية. اختياري، الافتراضي 1000.",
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
    desc: "نقطة البدء للسحب. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (أي نفسها). string: املأ اسم العقدة، الهدف هو الموقع الذي تم التعرف عليه في عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة إحداثية ثابتة [x, y, w, h]، سيتم اختيار نقطة عشوائية داخل المستطيل (كلما اقترب من المركز كانت الاحتمالية أعلى، وعلى الحواف الاحتمالية أقل)، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0].",
  },
  beginOffset: {
    key: "begin_offset",
    type: FieldTypeEnum.XYWH,
    default: [0, 0, 0, 0],
    desc: "في أساس نقطة البدء، انتقال إضافي ثم كـ نقطة البدء، القيم الأربعة تُجمع بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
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
    desc: "نقطة النهاية للسحب. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (أي نفسها). string: املأ اسم العقدة، الهدف هو الموقع الذي تم التعرف عليه في عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة إحداثية ثابتة [x, y, w, h]، سيتم اختيار نقطة عشوائية داخل المستطيل (كلما اقترب من المركز كانت الاحتمالية أعلى، وعلى الحواف الاحتمالية أقل)، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0]. v4.5.x يدعم الآن القائمة، يمكن استخدامها لإضافة نقاط وسيطة للسحب! الفرق عن عدة swipes هو أنه لن يتم رفع اليد بين نقاط النهاية المتعددة، أي سحب متقطع مرة واحدة.",
  },
  endOffset: {
    key: "end_offset",
    type: [FieldTypeEnum.XYWHList, FieldTypeEnum.XYWH],
    default: [[0, 0, 0, 0]],
    desc: "في أساس نقطة النهاية، انتقال إضافي ثم كـ نقطة البداية، القيم الأربعة تُجمع بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
  },
  swipeDuration: {
    key: "duration",
    unit: "ms",
    type: [FieldTypeEnum.IntList, FieldTypeEnum.Int],
    default: [1000],
    step: 100,
    desc: "مدة السحب، بالمللي ثانية. اختياري، الافتراضي 200.",
  },
  endHold: {
    key: "end_hold",
    unit: "ms",
    type: [FieldTypeEnum.IntList, FieldTypeEnum.Int],
    default: [200],
    step: 100,
    desc: "بعد السحب إلى نقطة النهاية، انتظر وقتًا إضافيًا قبل الرفع، بالمللي ثانية. اختياري، الافتراضي 0.",
  },
  onlyHover: {
    key: "only_hover",
    type: FieldTypeEnum.Bool,
    default: true,
    desc: "حرك الماوس فقط بدون ضغط/رفع. اختياري، الافتراضي false.",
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
    desc: "موقع هدف التمرير، سيتحرك الماوس إلى هذا الموقع أولًا ثم يتم التمرير. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (أي نفسها). string: املأ اسم العقدة، الهدف هو الموقع الذي تم التعرف عليه في عقدة سابقة تم تنفيذها. كما يدعم [Anchor] صيغة اسم نقطة الربط للإشارة إلى العقدة المقابلة لنقطة الربط 💡 v5.9. إذا كانت نتيجة التعرف للعقدة السابقة أو نقطة الربط المشار إليها فارغة،则 يتم اعتباره فشل في الإجراء. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة إحداثية ثابتة [x, y, w, h]، سيتم اختيار نقطة عشوائية داخل المستطيل (كلما اقترب من المركز كانت الاحتمالية أعلى، وعلى الحواف الاحتمالية أقل)، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0].",
  },
  scrollTargetOffset: {
    key: "target_offset",
    type: [FieldTypeEnum.XYWH, FieldTypeEnum.IntPair],
    default: [0, 0, 0, 0],
    desc: "في أساس الهدف، انتقال إضافي ثم كـ هدف التمرير، القيم الأربعة تُجمع بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0].",
  },
  dx: {
    key: "dx",
    type: FieldTypeEnum.Int,
    default: 0,
    desc: "مسافة التمرير الأفقي، الموجب verso اليمين، السالب verso اليسار. اختياري، الافتراضي 0.",
  },
  dy: {
    key: "dy",
    type: FieldTypeEnum.Int,
    default: 0,
    desc: "مسافة التمرير الرأسي، الموجب verso الأعلى، السالب verso الأسفل. اختياري، الافتراضي 0.",
  },
  swipes: {
    key: "swipes",
    type: FieldTypeEnum.ObjectList,
    required: true,
    default: [{}],
    desc: "مجموعة من عدة إجراءات سحب. إلزامي. swipes: list<object,> مجموعة من عدة إجراءات سحب. إلزامي. ترتيب عناصر المصفوفة لا يؤثر، الترتيب يعتمد فقط على starting. starting: uint وقت بدء السحب، بالمللي ثانية. اختياري، الافتراضي 0. حقل إضافي لـ MultiSwipe، يبدأ هذا السحب في الملي ثانية starting من الإجراء. begin: true | string | array<int, 2> | array<int, 4> نقطة بداية السحب. اختياري، الافتراضي true. القيمة same as swipe-end. begin_offset: array<int, 4> في أساس نقطة البداية، انتقال إضافي ثم كـ نقطة البداية، القيم الأربعة تُجمع بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0]. end: true | string | array<int, 2> | array<int, 4> | list<true | string | array<int, 2> | array<int, 4>> نقطة نهاية السحب. اختياري، الافتراضي true. القيمة same as swipe-end. 💡 v4.5.x يدعم الآن القائمة، يمكن استخدامها لإضافة نقاط وسيطة للسحب! الفرق عن عدة swipes هو أنه لن يتم رفع اليد بين نقاط النهاية المتعددة، أي سحب متقطع مرة واحدة. end_offset: array<int, 4> | list<array<int, 4>> في أساس نقطة النهاية، انتقال إضافي ثم كـ نقطة النهاية، القيم الأربعة تُجمع بشكل منفصل. اختياري، الافتراضي [0, 0, 0, 0]. duration: uint | list<uint,> مدة السحب، بالمللي ثانية. اختياري، الافتراضي 200. end_hold: uint | list<uint,> بعد السحب إلى نقطة النهاية، انتظر وقتًا إضافيًا قبل الرفع، بالمللي ثانية. اختياري، الافتراضي 0. only_hover: boolحرك الماوس فقط بدون ضغط/رفع. اختياري، الافتراضي false. contact: uint رقم نقطة اللمس، يُستخدم لتمييز نقاط اللمس المختلفة. اختياري، الافتراضي 0. وحدة تحكم ADB:表示 رقم الإصبع (0 للإصبع الأول، 1 للإصبع الثاني، وما إلى ذلك); iOS真机 يدعم 0..4 خمس نقاط لمس. وحدة تحكم Win32:表示 رقم زر الماوس (0 للزر الأيسر، 1 للزر الأيمن، 2 للزر الأوسط، 3 لـ XBUTTON1، 4 لـ XBUTTON2) ملاحظة: في MultiSwipe، إذا كان contact 0، سيتم استخدام فهرس هذا السحب في المصفوفة كرقم نقطة اللمس.",
  },

  // 触控相关
  contact: {
    key: "contact",
    type: FieldTypeEnum.Int,
    default: [1],
    step: 1,
    desc: "رقم نقطة اللمس، يُستخدم لتمييز نقاط اللمس المختلفة. اختياري، الافتراضي 0. وحدة تحكم ADB:表示 رقم الإصبع (0 للإصبع الأول، 1 للإصبع الثاني، وما إلى ذلك); iOS真机 يدعم 0..4 خمس نقاط لمس. وحدة تحكم Win32:表示 رقم زر الماوس (0 للزر الأيسر، 1 للزر الأيمن، 2 للزر الأوسط، 3 لـ XBUTTON1، 4 لـ XBUTTON2)",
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
    desc: "موقع هدف اللمس. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (أي نفسها). string: املأ اسم العقدة، الهدف هو الموقع الذي تم التعرف عليه في عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة إحداثية ثابتة [x, y, w, h]، سيتم اختيار نقطة عشوائية داخل المستطيل (كلما اقترب من المركز كانت الاحتمالية أعلى، وعلى الحواف الاحتمالية أقل)، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0].",
  },
  pressure: {
    key: "pressure",
    type: FieldTypeEnum.Int,
    default: [1],
    step: 1,
    desc: "ضغط اللمس، النطاق يعتمد على تنفيذ وحدة التحكم. اختياري، الافتراضي 0. وحدة التحكم iOS لا تدعم الضغط، هذه القيمة لا تؤثر على نتيجة الحقن.",
  },

  // 按键相关
  clickKey: {
    key: "key",
    type: [FieldTypeEnum.IntList, FieldTypeEnum.Int],
    required: true,
    default: [1],
    step: 1,
    desc: "المفتاح المراد النقر عليه، يدعم فقط رموز المفاتيح الافتراضية للوحدة التحكم المقابلة. إلزامي. iOS تستخدم keycode من Android المضاف، مثل Home 3، قفل الشاشة 26، مستوى الصوت 24/25؛ المفاتيح غير المضاف ستفشل.",
  },
  longPressKey: {
    key: "key",
    type: FieldTypeEnum.Int,
    required: true,
    default: 1,
    desc: "المفتاح المراد الضغط عليه أو رفعه، يدعم فقط رموز المفاتيح الافتراضية للوحدة التحكم المقابلة. إلزامي.",
  },
  longPressKeyDuration: {
    key: "duration",
    unit: "ms",
    type: FieldTypeEnum.Int,
    default: 1000,
    step: 100,
    desc: "مدة الضغط المطول، بالمللي ثانية. اختياري، الافتراضي 1000.",
  },

  // 输入相关
  inputText: {
    key: "input_text",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "النص المراد إدخاله، بعض وحدات التحكم تدعم ASCII فقط. إلزامي. iOS تقبل ASCII لوحة المفاتيح الأمريكية، Tab وسطر جديد فقط؛ إذا احتوى على رموز غير مدعومة مثل الصينية، يفشل كليًا، لا يتم الإدخال عبر الحافظة.",
  },

  // 应用相关
  package: {
    key: "package",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "نقطة بدء التشغيل. إلزامي. ADB يستخدم اسم الحزمة أو activity، على سبيل المثال com.hypergryph.arknights. Win32 يستخدم سطر أمر الملف القابل للتنفيذ، يمكن حمل الوسائط؛ مسار البرنامج الذي يحتوي على مسافات يجب أن يُلف بعلامات اقتباس مزدوجة. macOS و PlayCover يدعمان المسار المطلق لـ .app أو bundle ID، يفضل ملء المسار المطلق; iOS真机 املأ Bundle Identifier، على سبيل المثال com.apple.mobilesafari.",
  },
  stopPackage: {
    key: "package",
    type: FieldTypeEnum.String,
    default: "",
    desc: "التطبيق المراد إغلاقه. ADB املأ اسم الحزمة. Win32 املأ اسم الملف القابل للتنفيذ للعملية، على سبيل المثال game.exe، سيؤدي إلى إنهاء جميع العمليات ذات الاسم نفسه؛ إذا ترك فارغًا، ينهي عملية نافذة وحدة التحكم الحالية. macOS املأ المسار المطلق لـ .app أو bundle ID، طلب إغلاق التطبيق؛ PlayCover يغلق التطبيق المتصل الحالي ويتجاهل package; iOS真机 املأ Bundle Identifier.",
  },

  // 命令相关
  exec: {
    key: "exec",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "مسار البرنامج المراد تنفيذه. إلزامي.",
  },
  commandArgs: {
    key: "args",
    type: [FieldTypeEnum.StringList],
    default: [""],
    desc: "وسائط التنفيذ. اختياري. يدعم استبدال الوسائط في وقت التشغيل جزئيًا: {ENTRY}: اسم نقطة الدخول للمهمة. {NODE}: اسم العقدة الحالية. {IMAGE}: مسار حفظ لقطة الشاشة إلى ملف. يُحذف هذا الملف قبل خروج العملية، إذا كنت تريد الحفظ الدائم يرجى نسخه بنفسك. {BOX}: الهدف الذي تم التعرف عليه، التنسيق [x, y, w, h]. {RESOURCE_DIR}: مسار مجلد الموارد المحمل آخر مرة. {LIBRARY_DIR}: مسار مجلد مكتبة MaaFW.",
  },
  detach: {
    key: "detach",
    type: FieldTypeEnum.Bool,
    default: true,
    desc: "فصل العملية الفرعية، أي عدم انتظار انتهاء العملية الفرعية، ومتابعة تنفيذ المهام التالية مباشرة. اختياري، الافتراضي false.",
  },
  cmd: {
    key: "cmd",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "أمر shell المراد تنفيذه. إلزامي. على سبيل المثال getprop ro.build.version.sdk أو settings put global animator_duration_scale 0.",
  },
  shellTimeout: {
    key: "shell_timeout",
    unit: "ms",
    allowNegativeOne: true,
    type: FieldTypeEnum.Int,
    default: 20000,
    step: 1000,
    desc: "وقت تنفيذ الأمر، بالمللي ثانية. اختياري، الافتراضي 20000 (20 ثانية). اضبطه على -1 للانتظار إلى الأبد، لن ينتهي الوقت. (ملاحظة: هذا الإجراء ينطبق فقط على وحدة تحكم ADB. يمكن الحصول على مخرجات الأمر عبر MaaTaskerGetActionDetail في تفاصيل الإجراء.)",
  },

  // Screencap 截图相关
  screencapFilename: {
    key: "filename",
    type: FieldTypeEnum.String,
    default: "",
    desc: "اسم ملف حفظ لقطة الشاشة (بدون امتداد). اختياري، الافتراضي يستخدم تنسيق طابع الوقت_اسم العقدة.",
  },
  screencapFormat: {
    key: "format",
    type: FieldTypeEnum.String,
    options: ["png", "jpg", "jpeg"],
    default: "jpg",
    desc: "تنسيق الصورة. اختياري، الافتراضي png (بدون فقدان). القيم الاختيارية: png | jpg | jpeg",
  },
  screencapQuality: {
    key: "quality",
    type: FieldTypeEnum.Int,
    default: 80,
    step: 10,
    desc: "جودة الصورة (0-100)، تُستخدم فقط لتنسيقات jpg/jpeg. اختياري، الافتراضي 100. تنسيق png دائمًا ضغط بدون فقدان، هذا الحقل غير صالح.",
  },

  // 自定义动作相关
  customAction: {
    key: "custom_action",
    type: FieldTypeEnum.String,
    required: true,
    default: "",
    desc: "اسم الإجراء، نفس اسم جهاز التعرف المُمرر إلى واجهة التسجيل. سيتم أيضًا إرساله عبر MaaCustomActionCallback.custom_action_name. إلزامي.",
  },
  customActionParam: {
    key: "custom_action_param",
    type: FieldTypeEnum.Any,
    default: {},
    desc: "معلمات الإجراء، أي نوع، سيتم إرساله عبر MaaCustomActionCallback.custom_action_param. اختياري، الافتراضي json فارغ، أي {}.",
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
    desc: "موقع الهدف، سيتم إرساله عبر MaaCustomActionCallback.box. اختياري، الافتراضي true. true: الهدف هو الموقع الذي تم التعرف عليه حديثًا في العقدة الحالية (أي نفسها). string: املأ اسم العقدة، الهدف هو الموقع الذي تم التعرف عليه في عقدة سابقة تم تنفيذها. array<int, 2>: نقطة إحداثية ثابتة [x, y]. array<int, 4>: منطقة إحداثية ثابتة [x, y, w, h]، سيتم اختيار نقطة عشوائية داخل المستطيل (كلما اقترب من المركز كانت الاحتمالية أعلى، وعلى الحواف الاحتمالية أقل)، إذا أردت الشاشة الكاملة اضبطه على [0, 0, 0, 0].",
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
  "end",
  "end_offset",
  "duration",
  "end_hold",
  "only_hover",
  "contact",
  "pressure",
];
