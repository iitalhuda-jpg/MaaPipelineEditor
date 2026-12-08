import { quizAchievementTracker } from "@/features/achievements/quizProgress";
import { useState, useEffect, useSyncExternalStore } from "react";
import {
  Modal,
  Button,
  Steps,
  ConfigProvider,
  Radio,
  Checkbox,
  Input,
  Space,
  Typography,
  Alert,
  Result,
  Divider,
  Tag,
  theme,
} from "antd";
import { BookOutlined, FormOutlined, TrophyOutlined } from "@ant-design/icons";
import {
  useNewcomerStore,
  checkFixedPass,
  checkRandomPass,
} from "@/stores/ui/newcomerStore";
import {
  isAnswerCorrect,
  type QuizAnswer,
  type QuizQuestion,
} from "../../data/newcomerQuiz";
import { getDevFlag } from "../../utils/devConsole";

function useDevFlag(key: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("mpedev:flag-changed", cb);
      return () => window.removeEventListener("mpedev:flag-changed", cb);
    },
    () => getDevFlag(key),
  );
}

const { Title, Paragraph, Text, Link } = Typography;

function formatElapsedTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedMinutes = String(minutes).padStart(2, "0");
  const paddedSeconds = String(seconds).padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${paddedMinutes}:${paddedSeconds}`;
  }

  return `${paddedMinutes}:${paddedSeconds}`;
}

export function NewcomerGuideModal() {
  const {
    modalOpen,
    step,
    fixedQuiz,
    randomQuiz,
    fixedAnswers,
    randomAnswers,
    setStep,
    setFixedAnswer,
    setRandomAnswer,
    markPassed,
    closeModal,
  } = useNewcomerStore();

  const [fixedError, setFixedError] = useState(false);
  const [fixedWrongIndices, setFixedWrongIndices] = useState<Set<number>>(
    new Set(),
  );
  const [fixedScore, setFixedScore] = useState<{
    correct: number;
    total: number;
  } | null>(null);
  const [randomError, setRandomError] = useState(false);
  const [randomWrongIndices, setRandomWrongIndices] = useState<Set<number>>(
    new Set(),
  );
  const [randomScore, setRandomScore] = useState<{
    correct: number;
    total: number;
  } | null>(null);
  const [quizStartedAt, setQuizStartedAt] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finishedSeconds, setFinishedSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (!modalOpen) {
      setFixedError(false);
      setFixedWrongIndices(new Set());
      setFixedScore(null);
      setRandomError(false);
      setRandomWrongIndices(new Set());
      setRandomScore(null);
      setQuizStartedAt(null);
      setElapsedSeconds(0);
      setFinishedSeconds(null);
      return;
    }

    if (step > 0 && step < 3 && quizStartedAt === null) {
      setQuizStartedAt(Date.now());
      setElapsedSeconds(0);
      setFinishedSeconds(null);
    }
  }, [modalOpen, quizStartedAt, step]);

  useEffect(() => {
    if (!modalOpen || quizStartedAt === null || step <= 0 || step >= 3) return;

    const updateElapsed = () => {
      setElapsedSeconds(Math.floor((Date.now() - quizStartedAt) / 1000));
    };

    updateElapsed();
    const timer = window.setInterval(updateElapsed, 1000);
    return () => window.clearInterval(timer);
  }, [modalOpen, quizStartedAt, step]);

  if (!modalOpen) return null;

  const startQuiz = () => {
    setQuizStartedAt(Date.now());
    setElapsedSeconds(0);
    setFinishedSeconds(null);
    setStep(1);
  };

  const finishQuiz = () => {
    const seconds =
      quizStartedAt === null
        ? elapsedSeconds
        : Math.floor((Date.now() - quizStartedAt) / 1000);
    setElapsedSeconds(seconds);
    setFinishedSeconds(seconds);
    setStep(3);
  };

  const handleSubmitFixed = () => {
    const correct = checkFixedPass(fixedQuiz, fixedAnswers);
    quizAchievementTracker.submit(correct);
    if (correct) {
      setFixedError(false);
      setFixedWrongIndices(new Set());
      setFixedScore(null);
      finishQuiz();
    } else {
      const wrong = new Set<number>();
      let correctCount = 0;
      fixedQuiz.forEach((q, i) => {
        if (isAnswerCorrect(q, fixedAnswers[i])) {
          correctCount++;
        } else {
          wrong.add(i);
        }
      });
      setFixedWrongIndices(wrong);
      setFixedScore({ correct: correctCount, total: fixedQuiz.length });
      setFixedError(true);
    }
  };

  const handleSubmitRandom = () => {
    if (checkRandomPass(randomQuiz, randomAnswers)) {
      setRandomError(false);
      setRandomWrongIndices(new Set());
      setRandomScore(null);
      finishQuiz();
    } else {
      const wrong = new Set<number>();
      let correctCount = 0;
      randomQuiz.forEach((q, i) => {
        if (isAnswerCorrect(q, randomAnswers[i])) {
          correctCount++;
        } else {
          wrong.add(i);
        }
      });
      setRandomWrongIndices(wrong);
      setRandomScore({ correct: correctCount, total: randomQuiz.length });
      setRandomError(true);
    }
  };

  const handleFinish = () => {
    quizAchievementTracker.receiveCertificate();
    markPassed();
    closeModal();
    window.dispatchEvent(new CustomEvent("mpe:newcomer-passed"));
  };

  return (
    <Modal
      open={modalOpen}
      closable={false}
      mask={{ closable: false }}
      keyboard={false}
      footer={null}
      width={760}
      centered
      destroyOnHidden
    >
      <Steps
        current={step >= 3 ? 2 : step}
        size="small"
        style={{ marginBottom: 24 }}
        items={[
          { title: "التعرف", icon: <BookOutlined /> },
          { title: "الأساسيات", icon: <FormOutlined /> },
          { title: "الاجتياز", icon: <TrophyOutlined /> },
        ]}
      />

      {step === 0 && <IntroPage onNext={startQuiz} />}
      {step === 1 && (
        <QuizPage
          title="اختبار المعرفة الأساسية"
          elapsedSeconds={elapsedSeconds}
          description="فيما يلي المعلومات الأساسية لـ MaaFW، ويجب الإجابة عن جميعها بشكل صحيح للانتقال للخطوة التالية. إن كانت هذه أول مرة تتعامل فيها مع مشروع MaaFW فيمكنك الاستعانة بالتوثيق أو الذكاء الاصطناعي، فهذا سيفيد كثيرًا في صيانة مشاريعك لاحقًا؛ وإن كنت تعرف هذه المعلومات فستجتاز الاختبار بسرعة!"
          quiz={fixedQuiz}
          answers={fixedAnswers}
          setAnswer={setFixedAnswer}
          error={fixedError}
          errorMessage={
            fixedScore
              ? `النتيجة ${fixedScore.correct}/${fixedScore.total}، يرجى تصحيح الأسئلة المعلّمة بالأحمر ثم إعادة الإرسال.`
              : "توجد إجابات خاطئة، يرجى الإجابة الصحيحة عن الكل قبل الإرسال."
          }
          wrongIndices={fixedWrongIndices}
          onSubmit={handleSubmitFixed}
          onBack={() => setStep(0)}
        />
      )}
      {step === 2 && (
        <QuizPage
          title="اختبار المهارات الشائعة"
          elapsedSeconds={elapsedSeconds}
          description="فيما يلي معلومات مفيدة شائعة، ويكفي الإجابة الصحيحة عن 60% منها للاجتياز."
          quiz={randomQuiz}
          answers={randomAnswers}
          setAnswer={setRandomAnswer}
          error={randomError}
          errorMessage={
            randomScore
              ? `النتيجة ${randomScore.correct}/${randomScore.total}، ونسبة الصحة أقل من 60%، يرجى تصحيح الأسئلة المعلّمة بالأحمر ثم إعادة الإرسال.`
              : "نسبة الصحة أقل من 60%، يرجى المراجعة قبل الإرسال."
          }
          wrongIndices={randomWrongIndices}
          onSubmit={handleSubmitRandom}
          onBack={() => setStep(1)}
        />
      )}
      {step === 3 && (
        <CertificatePage
          elapsedSeconds={finishedSeconds ?? elapsedSeconds}
          onFinish={handleFinish}
        />
      )}
    </Modal>
  );
}

function IntroPage({ onNext }: { onNext: () => void }) {
  return (
    <div>
      <Title level={4}>مرحبًا بك في MaaPipelineEditor</Title>
      <Paragraph>
        <Text strong>MaaPipelineEditor (MPE)</Text> هو محرر مرئي لـ Pipeline الخاص{" "}
        <Text strong>بـ MaaFramework (MaaFW)</Text>، يساعدك على تحرير مسارات المهام بشكل رسومي.
      </Paragraph>

      <Alert
        type="warning"
        showIcon
        title="ملاحظة مهمة"
        description="MPE أداة مساعدة لـ MaaFW، ولا تغني عن تعلم MaaFW نفسه. يرجى التأكد من فهمك للمفاهيم الأساسية لـ MaaFW (مثل Node وTask وPipeline) قبل استخدام هذا المحرر."
        style={{ marginBottom: 16 }}
      />

      <Paragraph>إذا لم تكن على دراية بـ MaaFramework بعد، فيُرجى قراءة التوثيق الرسمي أولًا:</Paragraph>

      <Space orientation="vertical" style={{ marginBottom: 24 }}>
        <Link href="https://maafw.com/docs/1.1-QuickStarted" target="_blank">
          التوثيق الرسمي لـ MaaFramework
        </Link>
      </Space>

      <Divider />

      <div style={{ textAlign: "right" }}>
        <Button type="primary" onClick={onNext}>
          فهمت، ابدأ الاختبار
        </Button>
      </div>
    </div>
  );
}

interface QuizGroup {
  title: string;
  items: Array<{
    question: QuizQuestion;
    index: number;
  }>;
}

function groupQuizByCategory(quiz: QuizQuestion[]): QuizGroup[] {
  return quiz.reduce<QuizGroup[]>((groups, question, index) => {
    const title = question.category ?? "سؤال عام";
    const existingGroup = groups.find((group) => group.title === title);
    const item = { question, index };

    if (existingGroup) {
      existingGroup.items.push(item);
    } else {
      groups.push({ title, items: [item] });
    }

    return groups;
  }, []);
}

function QuizPage({
  title,
  elapsedSeconds,
  description,
  quiz,
  answers,
  setAnswer,
  error,
  errorMessage,
  wrongIndices,
  onSubmit,
  onBack,
}: {
  title: string;
  elapsedSeconds: number;
  description: string;
  quiz: QuizQuestion[];
  answers: Record<number, QuizAnswer>;
  setAnswer: (qi: number, val: QuizAnswer) => void;
  error: boolean;
  errorMessage: string;
  wrongIndices?: Set<number>;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const { token } = theme.useToken();
  const cheatEnabled = useDevFlag("quizCheat");
  const quizGroups = groupQuizByCategory(quiz);
  const allAnswered = quiz.every((q, i) => {
    const a = answers[i];
    if (a === undefined) return false;
    if (q.type === "multi") return Array.isArray(a) && a.length > 0;
    if (q.type === "input") return typeof a === "string" && a.trim().length > 0;
    return true;
  });

  const handleFillAll = () => {
    quizAchievementTracker.shortcut();
    quiz.forEach((q, i) => {
      setAnswer(i, q.type === "input" ? q.include : q.answer);
    });
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 8,
        }}
      >
        <Title level={4} style={{ margin: 0, minWidth: 0 }}>
          {title}
        </Title>
        <Tag
          color="processing"
          style={{
            flex: "0 0 auto",
            marginInlineEnd: 0,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          الوقت المستغرق {formatElapsedTime(elapsedSeconds)}
        </Tag>
      </div>
      <Paragraph type="secondary">{description}</Paragraph>

      {cheatEnabled && (
        <Button
          size="small"
          type="dashed"
          danger
          onClick={handleFillAll}
          style={{ marginBottom: 12 }}
        >
          [DEV] Fill All Answers
        </Button>
      )}

      {error && (
        <Alert
          type="error"
          showIcon
          title={errorMessage}
          style={{ marginBottom: 16 }}
        />
      )}

      <div style={{ maxHeight: 400, overflowY: "auto", paddingRight: 8 }}>
        <Space orientation="vertical" size={16} style={{ width: "100%" }}>
          {quizGroups.map((group) => (
            <section
              key={group.title}
              style={{
                border: `1px solid ${token.colorBorderSecondary}`,
                borderLeft: `4px solid ${token.colorPrimary}`,
                borderRadius: 8,
                background: token.colorFillAlter,
                padding: "12px 14px 14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <Text strong style={{ color: token.colorTextHeading }}>
                  {group.title}
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {group.items.length} سؤال
                </Text>
              </div>
              <Space
                orientation="vertical"
                size="large"
                style={{ width: "100%" }}
              >
                {group.items.map(({ question, index }) => (
                  <QuizItem
                    key={index}
                    index={index}
                    question={question}
                    value={answers[index]}
                    onChange={(val) => setAnswer(index, val)}
                    isWrong={wrongIndices?.has(index)}
                  />
                ))}
              </Space>
            </section>
          ))}
        </Space>
      </div>

      <Divider />

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <Button onClick={onBack}>السابق</Button>
        <Button type="primary" disabled={!allAnswered} onClick={onSubmit}>
          إرسال الإجابات
        </Button>
      </div>
    </div>
  );
}

function renderLinkedText(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (match) {
      return (
        <Link key={i} href={match[2]} target="_blank">
          {match[1]}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function QuizItem({
  index,
  question,
  value,
  onChange,
  isWrong,
}: {
  index: number;
  question: QuizQuestion;
  value: QuizAnswer | undefined;
  onChange: (val: QuizAnswer) => void;
  isWrong?: boolean;
}) {
  const typeMeta = {
    choice: { label: "اختيار واحد", color: "blue" },
    judge: { label: "صح أو خطأ", color: "cyan" },
    multi: { label: "اختيار متعدد", color: "purple" },
    input: { label: "إكمال الفراغ", color: "gold" },
  };
  const meta = typeMeta[question.type];

  const wrapStyle: React.CSSProperties | undefined = isWrong
    ? {
        border: "1px solid #ff4d4f",
        borderRadius: 6,
        padding: "8px 12px",
        background: "#fff2f0",
      }
    : undefined;
  const questionTitle = (
    <div style={{ lineHeight: 1.6 }}>
      <Text
        strong
        type={isWrong ? "danger" : undefined}
        style={{ marginRight: 8 }}
      >
        {index + 1}.
      </Text>
      <Tag color={meta.color} style={{ marginInlineEnd: 8, verticalAlign: "middle" }}>
        {meta.label}
      </Tag>
      <Text
        strong
        type={isWrong ? "danger" : undefined}
      >
        {renderLinkedText(question.question)}
      </Text>
    </div>
  );

  if (question.type === "multi") {
    return (
      <div style={wrapStyle}>
        {questionTitle}
        <Checkbox.Group
          value={Array.isArray(value) ? value : []}
          onChange={(checked) => onChange(checked as number[])}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginTop: 8,
          }}
        >
          {question.options.map((opt, oi) => (
            <Checkbox key={oi} value={oi}>
              {String.fromCharCode(65 + oi)}. {opt}
            </Checkbox>
          ))}
        </Checkbox.Group>
      </div>
    );
  }

  if (question.type === "input") {
    return (
      <div style={wrapStyle}>
        {questionTitle}
        <Input
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="أدخل الإجابة"
          style={{ marginTop: 8 }}
        />
      </div>
    );
  }

  return (
    <div style={wrapStyle}>
      {questionTitle}
      <Radio.Group
        value={typeof value === "number" ? value : undefined}
        onChange={(e) => onChange(e.target.value)}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginTop: 8,
        }}
      >
        {question.options.map((opt, oi) => (
          <Radio key={oi} value={oi}>
            {question.type === "choice"
              ? `${String.fromCharCode(65 + oi)}. ${opt}`
              : opt}
          </Radio>
        ))}
      </Radio.Group>
    </div>
  );
}

function CertificatePage({
  elapsedSeconds,
  onFinish,
}: {
  elapsedSeconds: number;
  onFinish: () => void;
}) {
  useEffect(() => {
    import("canvas-confetti").then(({ default: confetti }) => {
      const canvas = document.createElement("canvas");
      canvas.style.position = "fixed";
      canvas.style.inset = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.pointerEvents = "none";
      canvas.style.zIndex = "9999";
      document.body.appendChild(canvas);

      const myConfetti = confetti.create(canvas, { resize: true });
      const end = Date.now() + 1500;
      const frame = () => {
        myConfetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.6 },
        });
        myConfetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.6 },
        });
        if (Date.now() < end) {
          requestAnimationFrame(frame);
        } else {
          setTimeout(() => canvas.remove(), 2000);
        }
      };
      frame();
    });
  }, []);

  return (
    <ConfigProvider
      theme={{
        components: {
          Result: {
            iconFontSize: 96,
          },
        },
      }}
    >
      <Result
        status="success"
        icon={<TrophyOutlined style={{ color: "#faad14" }} />}
        title="تهانينا على اجتياز الاختبار!"
        subTitle={`لديك الآن المعرفة الأساسية بـ MaaFW، واستغرقت ${formatElapsedTime(elapsedSeconds)}، مرحبًا ببدء استخدام MaaPipelineEditor!`}
        extra={
          <Space
            orientation="vertical"
            align="center"
            style={{ width: "100%" }}
          >
            <Alert
              type="info"
              showIcon
              title="في المرة القادمة يمكنك تجاوز الاختبار من وحدة التحكم مباشرة"
              description={
                <Paragraph style={{ margin: 0 }}>
                  إذا بدّلت الجهاز أو مسحت بيانات المتصفح، فافتح
                  <Link
                    href="https://mpe.codax.site/docs/guide/other/devtools.html"
                    target="_blank"
                  >
                    توثيق أدوات المطور
                  </Link>
                  ، ثم نفّذ في وحدة تحكم المتصفح <Text code>mpedev("skipNewcomer")</Text>.
                </Paragraph>
              }
              style={{ width: "100%", textAlign: "left" }}
            />
            <Link
              href="https://mpe.codax.site/docs/guide/start/quick-start.html"
              target="_blank"
            >
              عرض توثيق استخدام MaaPipelineEditor
            </Link>
            <Button type="primary" size="large" onClick={onFinish}>
              ابدأ استخدام MPE
            </Button>
          </Space>
        }
      />
    </ConfigProvider>
  );
}
