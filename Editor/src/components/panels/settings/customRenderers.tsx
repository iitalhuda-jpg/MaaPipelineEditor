import { message, modal } from "@/utils/ui/antdAppApi";
import { openFileWithPicker } from "@/utils/file/openFile";
import { saveFileWithPicker } from "@/utils/file/saveFile";
import { memo, useCallback, useState } from "react";
import { App as AntdApp, Button } from "antd";
import {
  useConfigStore,
  getExportableConfigs,
  globalConfig,
} from "@/stores/app/configStore";
import { useCustomTemplateStore } from "@/stores/project/customTemplateStore";
import { useAchievementStore } from "@/stores/achievement/achievementStore";
import { reevaluateAchievements } from "@/features/achievements/listeners";
import { useFlowStore } from "../../../stores/flow";
import { AIClient } from "@/utils/ai/aiClient";
import { SYSTEM_PROMPTS } from "@/utils/ai/aiPrompts";
import BackendConfigPanel from "./BackendConfigPanel";
import FieldSortModal from "../../modals/FieldSortModal";
import { HANDLE_DIRECTION_OPTIONS } from "../../flow/nodes/constants";

/**تطبيق فوري على مواضع جميع نقاط الربط للعقد */
const ApplyToAllRenderer = memo(() => {
  const defaultHandleDirection = useConfigStore(
    (state) => state.configs.defaultHandleDirection,
  );
  const setNodes = useFlowStore((state) => state.setNodes);
  const saveHistory = useFlowStore((state) => state.saveHistory);

  const handleApplyToAll = useCallback(() => {
    const newNodes = useFlowStore.getState().nodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        handleDirection:
          defaultHandleDirection === "left-right"
            ? undefined
            : defaultHandleDirection,
      },
    }));
    setNodes(newNodes);
    saveHistory(0, {
      category: "node",
      action: "update",
      description: "تعيين مواضع نقاط الربط دفعة واحدة",
      targetIds: newNodes.map((node) => node.id),
    });
    message.success(
      `تم تغيير مواضع جميع نقاط الربط إلى「${
        HANDLE_DIRECTION_OPTIONS.find((o) => o.value === defaultHandleDirection)
          ?.label
      }」`,
    );
  }, [setNodes, saveHistory, defaultHandleDirection]);

  return (
    <Button size="small" onClick={handleApplyToAll}>
      تطبيق على جميع العقد
    </Button>
  );
});

/**إعداد ترتيب الحقول */
const FieldSortRenderer = memo(() => {
  const setStatus = useConfigStore((state) => state.setStatus);

  return (
    <>
      <Button
        size="small"
        onClick={() => setStatus("showFieldSortModal", true)}
      >
        ترتيب الحقول
      </Button>
      <FieldSortModal />
    </>
  );
});

/**اختبار إعداد AI وسلسلة النقل */
const TestConnectionRenderer = memo(() => {
  const [loading, setLoading] = useState(false);
  const { message: appMessage } = AntdApp.useApp();

  const handleTest = async () => {
    setLoading(true);
    try {
      const chat = new AIClient({
        systemPrompt: SYSTEM_PROMPTS.TEST_CONNECTION,
      });
      const result = await chat.send("ردّ مباشرةً: تم اتصال خدمة الذكاء الاصطناعي بنجاح");
      if (result.success) {
        appMessage.success(`نجاح الاختبار: ${result.content}`);
      } else {
        appMessage.error(`فشل الاختبار: ${result.error}`);
      }
    } catch (error) {
      appMessage.error(
        `فشل الاختبار: ${error instanceof Error ? error.message : "خطأ غير معروف"}`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="small" type="primary" loading={loading} onClick={handleTest}>
      اختبار الاتصال
    </Button>
  );
});

/**تصدير الإعدادات */
const ExportConfigRenderer = memo(() => {
  const configs = useConfigStore((state) => state.configs);
  const exportTemplates = useCustomTemplateStore(
    (state) => state.exportTemplates,
  );

  const handleExport = async () => {
    const exportableConfigs = getExportableConfigs(configs, []);
    const customTemplates = exportTemplates();

    const exportData = {
      version: globalConfig.version,
      exportTime: new Date().toISOString(),
      configs: exportableConfigs,
      customTemplates: customTemplates,
      achievements: useAchievementStore.getState().exportData(),
    };

    const indent = useConfigStore.getState().configs.jsonIndent;
    const jsonText = JSON.stringify(exportData, null, indent);
    try {
      const result = await saveFileWithPicker({
        suggestedName: `mpe-config-${new Date().toISOString().slice(0, 10)}.json`,
        title: "تصدير الإعدادات",
        fileType: {
          description: "ملف إعدادات JSON",
          mimeType: "application/json",
          extensions: [".json"],
        },
        getBlob: () => new Blob([jsonText], { type: "application/json" }),
      });
      if (result.status === "cancelled") return;

      const templateCount = customTemplates.length;
      const msg =
        templateCount > 0
          ? `تم تصدير الإعدادات بنجاح (مع ${templateCount} قالبًا مخصصًا)`
          : "تم تصدير الإعدادات بنجاح";
      message.success(msg);
    } catch (error) {
      message.error(
        `فشل تصدير الإعدادات: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  return (
    <Button size="small" onClick={handleExport}>
      تصدير
    </Button>
  );
});

/**استيراد الإعدادات */
const ImportConfigRenderer = memo(() => {
  const replaceConfig = useConfigStore((state) => state.replaceConfig);
  const importTemplates = useCustomTemplateStore(
    (state) => state.importTemplates,
  );

  const handleImport = async () => {
    try {
      const result = await openFileWithPicker({
        title: "استيراد الإعدادات",
        filterName: "ملفات إعدادات JSON",
        mimeType: "application/json",
        extensions: [".json"],
      });
      if (result.status !== "selected") return;

      const text = await result.file.text();
      const data = JSON.parse(text);

      if (!data.configs || typeof data.configs !== "object") {
        message.error("صيغة ملف الإعدادات غير صالحة");
        return;
      }

      replaceConfig(data.configs);

      // دمج بيانات الإنجازات عند الاستيراد، ثم إعادة تقييم الإنجازات المكتملة
      if (data.achievements && typeof data.achievements === "object") {
        const changed = useAchievementStore
          .getState()
          .importData(data.achievements);
        if (changed) reevaluateAchievements();
      }

      let templateImportSuccess = false;
      let templateCount = 0;
      if (data.customTemplates && Array.isArray(data.customTemplates)) {
        templateCount = data.customTemplates.length;
        templateImportSuccess = importTemplates(data.customTemplates);
      }

      if (templateCount > 0 && templateImportSuccess) {
        message.success(`تم استيراد الإعدادات بنجاح (مع ${templateCount} قالبًا مخصصًا)`);
      } else if (templateCount > 0 && !templateImportSuccess) {
        message.warning("تم استيراد الإعدادات بنجاح، لكن فشل استيراد القوالب المخصصة");
      } else {
        message.success("تم استيراد الإعدادات بنجاح");
      }
    } catch {
      message.error("تعذر تحليل ملف الإعدادات");
    }
  };

  return (
    <Button size="small" onClick={handleImport}>
      استيراد
    </Button>
  );
});

/**إعادة التعيين إلى الافتراضي */
const ResetDefaultsRenderer = memo(() => {
  const resetAllConfigs = useConfigStore((state) => state.resetAllConfigs);

  const handleReset = () => {
    modal.confirm({
      title: "إعادة تعيين جميع الإعدادات",
      content: "هل تريد استعادة جميع عناصر الإعدادات إلى قيمها الافتراضية؟ هذه العملية غير قابلة للتراجع.",
      okText: "تأكيد الإعادة تعيين",
      okType: "danger",
      cancelText: "إلغاء",
      onOk: () => {
        resetAllConfigs();
        message.success("تمت استعادة الإعدادات الافتراضية");
      },
    });
  };

  return (
    <Button size="small" danger onClick={handleReset}>
      إعادة التعيين إلى الافتراضي
    </Button>
  );
});

/**سجل مُرِّرز التخصيص */
export const customRenderers: Record<string, React.FC> = {
  applyToAll: ApplyToAllRenderer,
  fieldSort: FieldSortRenderer,
  backendConfig: BackendConfigPanel,
  testConnection: TestConnectionRenderer,
  exportConfig: ExportConfigRenderer,
  importConfig: ImportConfigRenderer,
  resetDefaults: ResetDefaultsRenderer,
};
