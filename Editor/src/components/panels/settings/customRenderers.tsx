import { message, modal } from "@/utils/ui/antdAppApi";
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

/**一键更改所有节点端点位置 */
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
      description: "تعيين مواضع نقاط الربط بالجملة",
      targetIds: newNodes.map((node) => node.id),
    });
    message.success(
      `已将所有节点端点位置更改为「${
        HANDLE_DIRECTION_OPTIONS.find((o) => o.value === defaultHandleDirection)
          ?.label
      }」`,
    );
  }, [setNodes, saveHistory, defaultHandleDirection]);

  return (
    <Button size="small" onClick={handleApplyToAll}>
      应用到所有节点
    </Button>
  );
});

/**字段排序配置 */
const FieldSortRenderer = memo(() => {
  const setStatus = useConfigStore((state) => state.setStatus);

  return (
    <>
      <Button
        size="small"
        onClick={() => setStatus("showFieldSortModal", true)}
      >
        配置排序
      </Button>
      <FieldSortModal />
    </>
  );
});

/**测试 AI 配置和传输链路 */
const TestConnectionRenderer = memo(() => {
  const [loading, setLoading] = useState(false);
  const { message: appMessage } = AntdApp.useApp();

  const handleTest = async () => {
    setLoading(true);
    try {
      const chat = new AIClient({
        systemPrompt: SYSTEM_PROMPTS.TEST_CONNECTION,
      });
      const result = await chat.send("ردّ مباشرةً: تم الاتصال بخدمة الذكاء الاصطناعي بنجاح");
      if (result.success) {
        appMessage.success(`测试成功: ${result.content}`);
      } else {
        appMessage.error(`测试失败: ${result.error}`);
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
      测试连接
    </Button>
  );
});

/**导出配置 */
const ExportConfigRenderer = memo(() => {
  const configs = useConfigStore((state) => state.configs);
  const exportTemplates = useCustomTemplateStore(
    (state) => state.exportTemplates,
  );

  const handleExport = () => {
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
    const blob = new Blob([JSON.stringify(exportData, null, indent)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mpe-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    const templateCount = customTemplates.length;
    const msg =
      templateCount > 0
        ? `配置导出成功（包含 ${templateCount} 个自定义模板）`
        : "تم تصدير الإعدادات بنجاح";
    message.success(msg);
  };

  return (
    <Button size="small" onClick={handleExport}>
      导出
    </Button>
  );
});

/**导入配置 */
const ImportConfigRenderer = memo(() => {
  const replaceConfig = useConfigStore((state) => state.replaceConfig);
  const importTemplates = useCustomTemplateStore(
    (state) => state.importTemplates,
  );

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (!data.configs || typeof data.configs !== "object") {
          message.error("صيغة ملف الإعدادات غير صالحة");
          return;
        }

        replaceConfig(data.configs);

        // 成就数据合并导入，合并后回溯补发达标成就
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
          message.success(`配置导入成功（包含 ${templateCount} 个自定义模板）`);
        } else if (templateCount > 0 && !templateImportSuccess) {
          message.warning("تم استيراد الإعدادات بنجاح، لكن فشل استيراد القوالب المخصصة");
        } else {
          message.success("تم استيراد الإعدادات بنجاح");
        }
      } catch {
        message.error("تعذر تحليل ملف الإعدادات");
      }
    };
    input.click();
  };

  return (
    <Button size="small" onClick={handleImport}>
      导入
    </Button>
  );
});

/**重置默认值 */
const ResetDefaultsRenderer = memo(() => {
  const resetAllConfigs = useConfigStore((state) => state.resetAllConfigs);

  const handleReset = () => {
    modal.confirm({
      title: "إعادة تعيين جميع الإعدادات",
      content: "هل تريد استعادة جميع عناصر الإعدادات إلى قيمها الافتراضية؟ لا يمكن التراجع عن هذا الإجراء.",
      okText: "تأكيد إعادة التعيين",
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
      重置默认值
    </Button>
  );
});

/**自定义渲染器注册表 */
export const customRenderers: Record<string, React.FC> = {
  applyToAll: ApplyToAllRenderer,
  fieldSort: FieldSortRenderer,
  backendConfig: BackendConfigPanel,
  testConnection: TestConnectionRenderer,
  exportConfig: ExportConfigRenderer,
  importConfig: ImportConfigRenderer,
  resetDefaults: ResetDefaultsRenderer,
};
