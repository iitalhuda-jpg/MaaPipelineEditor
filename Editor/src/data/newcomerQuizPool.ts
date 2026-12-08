import type { QuizQuestion } from "./newcomerQuiz";

export const questionPool: QuizQuestion[] = [
  {
    category: "التحكم في التدفق",
    type: "choice",
    question: "بعد حدوث مهلة تعرّف في قائمة next للعقدة، أي قائمة ستدخل؟",
    options: ["next", "interrupt", "on_error", "retry"],
    answer: 2,
  },
  {
    category: "التحكم في التدفق",
    type: "judge",
    question:
      "تعديل حقل timeout للعقدة لا يمكنه حل مشكلة مهلة وقت التعرف recognition للعقدة الحالية.",
    options: ["صحيح", "خطأ"],
    answer: 0,
  },
  {
    category: "التحكم في التدفق",
    type: "choice",
    question: "بالنسبة لقائمة on_error لعقدة ما، أي البيان التالي خاطئ؟",
    options: [
      "عند حدوث مهلة تعرّف للعقدة التي تشير إليها next الخاصة بالعقدة نفسها، ستدخل",
      "عند فشل تنفيذ action الخاصة بالعقدة نفسها، ستدخل",
      "بعد دخول قائمة on_error، لن يتم التعرف على العقد داخل القائمة",
      "عند عدم حدوث التعرف recognition الخاصة بالعقدة نفسها وحدوث مهلة، لن يدخل",
    ],
    answer: 2,
  },
  {
    category: "التحكم في التدفق",
    type: "judge",
    question: "عند فشل تنفيذ action فقط، سيدخل قائمة on_error.",
    options: ["صحيح", "خطأ"],
    answer: 1,
  },
  {
    category: "التعرف والموارد",
    type: "judge",
    question: "ROI (منطقة الاهتمام) هي المنطقة التي تحدد حدود التعرف على الصور.",
    options: ["صحيح", "خطأ"],
    answer: 0,
  },
  {
    category: "التعرف والموارد",
    type: "judge",
    question: "الشكل المستهدف خارج نطاق ROI (منطقة الاهتمام) لن يتم التعرف عليه.",
    options: ["صحيح", "خطأ"],
    answer: 0,
  },
  {
    category: "مفاهيم MaaFW",
    type: "choice",
    question: "في MaaFW، ما هو Entry؟",
    options: [
      "ملف الدخول لمجلد Pipeline",
      "أول Node في Task واحد",
      "تكوين بدء تشغيل التطبيق",
      "مسار التحميل الأولي للموارد",
    ],
    answer: 1,
  },
  {
    category: "التعرف والموارد",
    type: "choice",
    question: "ما هي الدقة الافتراضية التي يجب تغيير حجم صورة القالب فيها لـ TemplateMatch؟",
    options: ["480p", "720p", "1080p", "الدقة الأصلية"],
    answer: 1,
  },
  {
    category: "مفاهيم MaaFW",
    type: "judge",
    question:
      "سيقرأ مجلد pipeline في MaaFW جميع ملفات JSON فيه بشكل تكراري، دونقيود على عدد الملفات ومستويات الترحيل.",
    options: ["صحيح", "خطأ"],
    answer: 0,
  },
  {
    category: "التعرف والموارد",
    type: "judge",
    question:
      "عند استخدام TemplateMatch في التعرف recognition، لا داعي لمعرفة مبدأ خوارزمية YOLO المحددة.",
    options: ["صحيح", "خطأ"],
    answer: 1,
  },
  {
    category: "التعرف والموارد",
    type: "choice",
    question: "ما هي الملفات التي يجب أن يحتويها مجلد نموذج OCR؟",
    options: [
      "model.bin، config.json",
      "det.onnx، rec.onnx، keys.txt",
      "ocr.pth، vocab.txt",
      "detect.tflite، recognize.tflite",
    ],
    answer: 1,
  },
  {
    category: "إصدار المشروع",
    type: "choice",
    question: "بعد اكتمال تطوير المشروع، أي طريقة توصي بها comunidad للتعبئة متعددة المنصات؟",
    options: [
      "تجميع الموارد وواجهة المستخدم العامة في حزمة مضغوطة محليًا بشكل مستقل",
      "استخدام سلسلة أدوات عبر الأنظمة الأساسية على جهاز الكمبيوتر الخاص بك لتجميع واجهة المستخدم العامة",
      "استخدام سلسلة أدوات عبر الأنظمة الأساسية على جهاز الكمبيوتر الخاص بك لتجميع MaaFramework",
      "وضع علامة على إصدار git ودفعه إلى github",
    ],
    answer: 3,
  },
];
