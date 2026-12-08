import type { QuizQuestion } from "./newcomerQuiz";

export const fixedQuestions: QuizQuestion[] = [
  {
    category: "تحديد MPE",
    type: "choice",
    question: "ما هي علاقة MaaPipelineEditor (MPE) بـ MaaFramework (MaaFW)?",
    options: [
      "MPE هو بديل MaaFW، يمكن استبدال MaaFW بالكامل، الوضع مشابه للتغليف العلوي",
      "MPE هو مكون اختياري لـ MaaFW، يستخدم لاستبدال كود Pipeline JSON المكتوب يدويًا، الوضع مشابه لمكتبة/وحدة",
      "MPE هو أداة مستقلة في نظام MaaFW البيئي، تستخدم للمساعدة في تطوير مشاريع MaaFW، الوضع مشابه لبيئة تطوير متكاملة",
      "MPE لا علاقة له بـ MaaFW، هما مشروعان مستقلان بالكامل",
    ],
    answer: 2,
  },
  {
    category: "تحديد MPE",
    type: "judge",
    question: "يمكن لـ MPE أن يستبدل تمامًا تعلم MaaFW، لا حاجة لفهم MaaFW أولاً لاستخدامه مباشرة.",
    options: ["صحيح", "خطأ"],
    answer: 1,
  },
  {
    category: "نماذج المشاريع",
    type: "judge",
    question:
      "يمكن استخدام MPE مباشرة لإنشاء مشروع فارغ جديد، أو استخدام أي دليل فرعي من resource كدليل مشروع.",
    options: ["صحيح", "خطأ"],
    answer: 1,
  },
  {
    category: "نماذج المشاريع",
    type: "judge",
    question:
      "عند تطوير مشاريع MaaFW كمبتدئ، يوصى باستخدام نموذج المشروع الرسمي ([MaaPracticeBoilerplate](https://github.com/MaaXYZ/MaaPracticeBoilerplate)) أو أداة الإنشاء [create-maa-project](https://github.com/Windsland52/create-maa-project) كنقطة بداية، بدلاً من إنشاء بنية مجلدات بشكل مستقل.",
    options: ["صحيح", "خطأ"],
    answer: 0,
  },
  {
    category: "نماذج المشاريع",
    type: "input",
    question: "ما هو عنوان مستودع نموذج المشروع لـ MaaFw (MaaFramework)?",
    // بما فيه الكفاية، لتجنب الظهور http أو .git وما شابه
    include: "MaaXYZ/MaaPracticeBoilerplate",
  },
  {
    category: "نماذج المشاريع",
    type: "choice",
    question: "أي زر يجب الضغط عليه لإنشاء مشروع من مستودع النماذج؟",
    options: ["تحميل ZIP", "استخدام هذا القالب", "إنشاء مجلد جديد", "إصدار"],
    answer: 1,
  },
  {
    category: "هيكل الموارد",
    type: "multi",
    question:
      "في هيكل مجلد الموارد (Resource) القياسي لـ MaaFW، أي المجلدات الفرعية يجب أن تتضمن؟",
    options: [
      "pipeline (تدفق المهام)",
      "image (مواد الصور)",
      "model (ملفات النموذج)",
      "config (تكوين المشروع)",
    ],
    answer: [0, 1, 2],
  },
  {
    category: "هيكل الموارد",
    type: "judge",
    question:
      "عند تطوير مشروع MaaFW الخاص بك، لا حاجة لتنزيل نموذج OCR بشكل منفصل، سيقوم نموذج المشروع أو MPE بمعالجته تلقائيًا.",
    options: ["صحيح", "خطأ"],
    answer: 1,
  },
  {
    category: "هيكل الموارد",
    type: "choice",
    question: "ما هي الملفات التي يجب أن يحتويها مجلد ./model/ocr في دليل الموارد؟",
    options: [
      "det.onnx، rec.onnx، keys.txt",
      "ocr.pth، vocab.txt",
      "model.bin، config.json",
      "detect.tflite، recognize.tflite",
    ],
    answer: 0,
  },
  {
    category: "مفاهيم MaaFW",
    type: "choice",
    question: "ما هو التنسيق الأساسي لـ Pipeline في MaaFW؟",
    options: [
      "نص عادي",
      "وصف XML لتدفق المهام",
      "عقد متعددة (Node) موصوفة بتنسيق JSON",
      "ملف تكوين بتنسيق YAML",
    ],
    answer: 2,
  },
  {
    category: "مفاهيم MaaFW",
    type: "choice",
    question: "في MaaFW، ما الذي يشير إليه Task (المهمة)?",
    options: [
      "ملف JSON واحد",
      "مجلد pipeline واحد",
      "عملية بدء تشغيل تطبيق كاملة",
      "هيكل تسلسل منطقي لعدة عقد (Node) متصلة بترتيب معين",
    ],
    answer: 3,
  },
  {
    category: "التحكم في التدفق",
    type: "choice",
    question: "عندما تكون هناك عدة عقد فرعية في قائمة next لعقدة ما، كيف تتعامل MaaFW معها؟",
    options: [
      "اختيار عقدة فرعية واحدة بشكل عشوائي للتنفيذ",
      "التعرف المتوازي على جميع العقد الفرعية في نفس الوقت",
      "التعرف بالتناوب تسلسليًا واحدًا تلو الآخر، بمجرد الإصابة بأحدها الدخول فورًا والتنفيذ خلف السلسلة",
      "الانتظار حتى ينجح التعرف على جميع العقد الفرعية قبل التنفيذ",
    ],
    answer: 2,
  },
  {
    category: "التحكم في التدفق",
    type: "choice",
    question: "بعد ضرب العقدة التي تستخدم سمة [JumpBack] في قائمة next وتنفيذها بنجاح، ماذا سيحدث؟",
    options: [
      "تنتهي المهمة مباشرة",
      "العودة فورًا إلى العقدة الأصلية، دون تنفيذ السلسلة التالية لتلك العقدة",
      "محاولة التعرف والتنفيذ لسلسلة العقد التالية لها، بعد الانتهاء الكل، العودة إلى العقدة الأصلية لمواصلة التعرف",
      "الانتقال إلى قائمة on_error",
    ],
    answer: 2,
  },
  {
    category: "التحكم في التدفق",
    type: "multi",
    question: "للعقد غير الدخول، في أي الحالات ستدخل قائمة on_error لهذه العقدة؟",
    options: [
      "عند محاولة العقدة السابقة التعرف على هذه العقدة، لم يصطدم التعرف recognition وحدثت مهلة",
      "عند محاولة هذه العقدة التعرف على العقد في قائمة next الخاصة بها، لم يصطدم التعرف recognition وحدثت مهلة",
      "فشل تنفيذ action لهذه العقدة",
      "فشل تنفيذ action للعقدة التالية التي ضربتها هذه العقدة",
    ],
    answer: [1, 2],
  },
  {
    category: "التحكم في التدفق",
    type: "multi",
    question: "للعقدة الدخول (Entry)، في أي الحالات ستدخل قائمة on_error الخاصة بها؟",
    options: [
      "عند بدء المهمة، попытка التعرف على recognition الخاصة بالعقدة الدخول نفسها، لم يصطدم وحدثت مهلة",
      "عند محاولة عقدة الدخول التعرف على العقد في قائمة next الخاصة بها، لم يصطدم التعرف recognition وحدثت مهلة",
      "فشل تنفيذ action لعقدة الدخول",
      "فشل تنفيذ action للعقدة التالية التي ضربتها عقدة الدخول",
    ],
    answer: [0, 1, 2],
  },
  {
    category: "التحكم في التدفق",
    type: "multi",
    question: "أي من الحالات التالية ستؤدي إلى إنهاء تدفق مهمة MaaFW؟",
    options: [
      "بعد تنفيذ action، قائمة next للعقدة الحالية فارغة، ولم يتم الدخول إلى هذه السلسلة الفرعية عن طريق jumpback",
      "بعد تنفيذ action، حدثت مهلة في قائمة next للعقدة الحالية، ولم يتم تكوين on_error",
      "فشل تنفيذ action للعقدة الحالية، ولم يتم تكوين on_error",
      "تنفيذ العقدة الحالية إجراء StopTask أو استدعاء دالة post_stop() مباشرة",
    ],
    answer: [0, 1, 2, 3],
  },
  {
    category: "PI",
    type: "choice",
    question:
      "في مشروع MaaFW، ما هو دور interface.json؟ (MPE مسؤول فقط عن معالجة Pipeline، وليس عن معالجة interface)",
    options: [
      "تحديد خوارزمية التعرف لعقد Pipeline",
      "إعلان هيكل المشروع، مما يتيح لـ واجهة المستخدم العامة تحميل وتشغيل المشروع بشكل صحيح",
      "تكوين معلمات نموذج OCR",
      "تخزين سجلات تشغيل المستخدم",
    ],
    answer: 1,
  },
  {
    category: "PI",
    type: "judge",
    question:
      "يمكن العثور على طريقة تعبئة ملف interface.json (بروتوكول PI) في الفصل 3.2 من دليل MaaFW.",
    options: ["صحيح", "خطأ"],
    answer: 1,
  },
  {
    category: "الأدوات والمراجع",
    type: "choice",
    question: "أي من الأدوات التالية يوفر وظيفة فحص محتوى ملف JSON لمشاريع MaaFW؟",
    options: [
      "إضافة maa-support-extension لمحرر Maa Pipeline Editor",
      "إضافة maa-support-extension لـ PyCharm",
      "إضافة maa-support-extension لـ Visual Studio",
      "إضافة maa-support-extension لـ Visual Studio Code",
    ],
    answer: 3,
  },
  {
    category: "الأدوات والمراجع",
    type: "choice",
    question: "أي من المشاريع التالية هو مرجع أفضل الممارسات المحدد في دليل MaaFW؟",
    options: ["Maa", "M9A", "MPE", "MFAAvalonia"],
    answer: 1,
  },
];
