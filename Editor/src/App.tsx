import { initializeDiagnosticSnapshots } from "@/features/desktop/diagnostics";
import { initializePiEditor } from "@/features/pi-editor/lifecycle";
import { useWorkspaceStore } from "@/stores/ui/workspaceStore";
import { initializeProjectInterface } from "@/features/project-interface/projectInterfaceService";
import { initializeDesktopSession } from "@/features/desktop/closeSession";
import { message, modal } from "@/utils/ui/antdAppApi";
import style from "./styles/layout/App.module.less";

import { useCallback, useEffect } from "react";
import { Flex, Layout } from "antd";
const { Header: HeaderSection, Content } = Layout;

import {
  initializeFileCachePersistence,
  restoreFileCache,
} from "@/stores/project/fileCachePersistence";
import {
  initializeConfigCache,
  useConfigStore,
} from "@/stores/app/configStore";
import { useCustomTemplateStore } from "@/stores/project/customTemplateStore";
import { initializeLocalBridgeConnectionState } from "./services/localBridgeConnection";
import { localServer } from "./services/server";

import Header from "./components/Header";
import { useGlobalShortcuts } from "./hooks/useGlobalShortcuts";
import MainFlow from "./components/Flow";
import FieldPanel from "./components/panels/main/FieldPanel";
import EdgePanel from "./components/panels/main/EdgePanel";
import LiveScreenPanel from "./components/panels/main/LiveScreenPanel";
import ToolPanel from "./components/panels/tools/ToolPanel";
import SearchPanel from "./components/panels/main/SearchPanel";
import FilePanel from "./components/panels/main/FilePanel";
import SettingsPanel from "./components/panels/settings/SettingsPanel";
import FileConfigPanel from "./components/panels/main/FileConfigPanel";
import { LocalFileListPanel } from "./components/panels/main/LocalFileListPanel";
import ErrorPanel from "./components/panels/main/ErrorPanel";
import ToolbarPanel from "./components/panels/main/ToolbarPanel";
import { LoggerPanel } from "./components/panels/tools/LoggerPanel";
import { pipelineToFlow } from "./core/parser";
import { ThemeProvider } from "./contexts/ThemeContext";
import {
  getShareParam,
  loadFromShareUrl,
  checkPendingImport,
  handleImportFromUrl,
  clearImportParam,
} from "./utils/data/shareHelper";
import { parseUrlParams } from "./utils/data/urlHelper";
import { isEmbedEnvironment } from "./utils/embedBridge";
import { useEmbedMode } from "./hooks/useEmbedMode";
import { useEmbedChangeNotifier } from "./hooks/useEmbedChangeNotifier";
import { registerEmbedProtocol } from "./features/embed/protocols/registerEmbedProtocol";
import {
  useNewcomerStore,
  isNewcomerPassed,
} from "@/stores/ui/newcomerStore";
import { NewcomerGuideModal } from "./components/modals/NewcomerGuideModal";
import { useTermsStore, isTermsAccepted } from "@/stores/ui/termsStore";
import { TermsAgreementModal } from "./components/modals/TermsAgreementModal";
import { useStarReminder } from "./hooks/useStarReminder";
import { LazyFeature } from "./components/async/LazyFeature";
import { OptionalFeatureHosts } from "./components/async/OptionalFeatureHosts";
import { GlobalProcessOverlay } from "./components/async/GlobalProcessOverlay";
import {
  finishBootScreenWhenReady,
  updateBootScreen,
} from "./components/async/bootScreen";
import { DebugRuntimeHost } from "./components/debug/DebugRuntimeHost";
import { initializeAchievements } from "./features/achievements/listeners";
import { AchievementWallModal } from "./features/achievements/components/AchievementWallModal";
import { AchievementUnlockIsland } from "./features/achievements/components/AchievementUnlockIsland";

const isPreviewMode = import.meta.env.MODE === "preview";

const loadProjectHome = () => import("@/features/project-interface/ProjectHome").then(module => ({ default: module.ProjectHome }));
const loadPiEditor = () => import("@/features/pi-editor/PiEditor").then(module => ({ default: module.PiEditor }));
const loadJsonViewer = () => import("./components/JsonViewer");

/**主程序 */
function App() {
  // 嵌入模式状态
  const { isEmbed, isReady, isCapAllowed, isPanelHidden } = useEmbedMode();
  const pi = useWorkspaceStore(s => s.view === "pi") && !isEmbed;
  const home = useWorkspaceStore(s => s.view === "home") && !isEmbed;
  useEffect(() => { if (!isEmbedEnvironment()) return initializeProjectInterface(); }, []);
  useEffect(() => { if (!isEmbedEnvironment()) return initializePiEditor(); }, []);
  const shouldSkipNewcomerGuide = isEmbed || isPreviewMode;

  // 处理文件拖拽
  const handleFileDrop = useCallback(async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    // 检查文件类型
    if (!file.name.endsWith(".json") && !file.name.endsWith(".jsonc")) {
      message.error("يتم دعم ملفات .json أو .jsonc فقط");
      return;
    }

    try {
      const text = await file.text();
      const success = await pipelineToFlow({ pString: text });
      if (success) {
        message.success(`تم استيراد الملف: ${file.name}`);
      }
    } catch (err) {
      message.error("فشل استيراد الملف، يرجى التحقق من تنسيق الملف");
      console.error(err);
    }
  }, []);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  // 启用全局快捷键（嵌入模式下根据 capabilities 控制）
  const enableShortcuts =
    !isEmbed || (isCapAllowed("allowUndoRedo") && !isCapAllowed("readOnly"));
  useGlobalShortcuts(enableShortcuts && !home && !pi);

  // 嵌入模式变更通知
  useEmbedChangeNotifier(isEmbed && isReady);
  useStarReminder(isEmbed);

  // onMounted
  useEffect(() => {
    let disposed = false;
    let disposeFileCache = () => undefined;
    let disposeLocalBridgeConnection = () => undefined;
    let disposeAchievements = () => undefined;
    const fileCacheRestoreController = new AbortController();
    // 检查是否为嵌入模式（最高优先级）
    const embedEnvironment = isEmbedEnvironment();
    if (embedEnvironment) {
      console.log("[App] Embed mode detected");

      useTermsStore.getState().closeModal();
      useNewcomerStore.getState().closeModal();
    } else if (isPreviewMode) {
      console.log("[App] Preview mode detected");
      useNewcomerStore.getState().closeModal();
    }

    const unsubscribeConfigCache = initializeConfigCache();

    if (embedEnvironment) {
      const disposeEmbedProtocol = registerEmbedProtocol();
      void finishBootScreenWhenReady({
        detail: "جارٍ عرض المحرر المضمّن",
      });
      return () => {
        disposed = true;
        fileCacheRestoreController.abort();
        unsubscribeConfigCache();
        disposeEmbedProtocol();
      };
    }

    // 检查是否有分享链接参数
    const hasShareParam = !!getShareParam();

    // 检查是否有导入请求
    const { hasPending, startIn, expectedFile } = checkPendingImport();

    let startupContentTask: Promise<
      "history" | "shared" | "workspace"
    >;

    // 读取本地存储
    if (!hasShareParam && !hasPending) {
      updateBootScreen({
        detail: "جارٍ استعادة محتوى آخر جلسة تحرير",
        progress: 72,
      });
      startupContentTask = (async () => {
        let restored = false;
        try {
          restored = await restoreFileCache(
            fileCacheRestoreController.signal,
          );
        } catch (error) {
          console.error("[App] Failed to restore local file cache:", error);
        }

        if (!disposed) {
          if (restored) message.success("تم قراءة الذاكرة المخزنة محلياً");
          disposeFileCache = initializeFileCachePersistence();
        }
        return restored ? "history" : "workspace";
      })();
    } else {
      disposeFileCache = initializeFileCachePersistence();
      if (hasShareParam) {
        updateBootScreen({ detail: "جارٍ تحميل لوحة المشاركة", progress: 72 });
        startupContentTask = loadFromShareUrl().then(() => "shared");
      } else {
        updateBootScreen({
          detail: "جارٍ preparar مساحة عمل المحرر",
          progress: 82,
        });
        startupContentTask = Promise.resolve("workspace");
      }
    }

    void startupContentTask.then(
      (content) => {
        if (disposed) return;
        const detail =
          content === "history"
            ? "جارٍ عرض لوحة آخر جلسة تحرير"
            : content === "shared"
              ? "جارٍ عرض لوحة المشاركة"
              : "جارٍ عرض مساحة عمل المحرر";
        void finishBootScreenWhenReady({ detail });
      },
      (error) => {
        console.error("[App] Failed to prepare startup content:", error);
        if (!disposed) {
          void finishBootScreenWhenReady({
            detail: "جارٍ عرض مساحة عمل المحرر",
          });
        }
      },
    );

    // 处理导入请求
    if (hasPending) {
      const dirMap: Record<string, string> = {
        desktop: "سطح المكتب",
        documents: "المستندات",
        downloads: "التنزيلات",
        music: "الموسيقى",
        pictures: "الصور",
        videos: "الفيديو",
      };

      const dirName = dirMap[startIn || "downloads"] || startIn;
      const content = expectedFile
        ? `هل ترغب في استيراد الملف "${expectedFile}" من مجلد "${dirName}"؟`
        : `هل ترغب في استيراد ملف من مجلد "${dirName}"؟`;

      modal.confirm({
        title: "تم اكتشاف طلب استيراد",
        content,
        okText: "اختيار ملف",
        cancelText: "إلغاء",
        onOk: () => handleImportFromUrl(),
        onCancel: () => clearImportParam(),
      });
    }

    // 加载自定义模板
    useCustomTemplateStore.getState().loadTemplates();

    disposeLocalBridgeConnection = initializeLocalBridgeConnectionState();

    // 成就系统（仅非嵌入模式启用）
    disposeAchievements = initializeAchievements();

    // WebSocket自动连接
    const wsAutoConnect = useConfigStore.getState().configs.wsAutoConnect;
    const configuredPort = useConfigStore.getState().configs.wsPort;

    // 统一解析 URL 参数
    const urlParams = parseUrlParams();

    // 使用 URL 参数或配置连接 LocalBridge
    const targetPort = urlParams.port || configuredPort;
    if (targetPort) {
      localServer.setPort(targetPort);
    }

    if (wsAutoConnect || urlParams.linkLb) {
      // 文件列表推送会修复工作区状态，必须等缓存恢复完成，避免被误判为用户编辑。
      const connectAfterStartup = () => {
        if (!disposed) localServer.connect();
      };
      void startupContentTask.then(connectAfterStartup, connectAfterStartup);
    }

    // 使用协议检测（优先于新手引导）
    if (!isTermsAccepted()) {
      useTermsStore.getState().openModal();
    } else if (!isPreviewMode && !isNewcomerPassed()) {
      // 协议已接受，检测新手引导
      useNewcomerStore.getState().openModal();
    }

    // 监听协议接受事件，接受后再触发新手引导检测
    const handleTermsAccepted = () => {
      if (!isPreviewMode && !isNewcomerPassed()) {
        useNewcomerStore.getState().openModal();
      }
    };
    window.addEventListener("mpe:terms-accepted", handleTermsAccepted);

    // 文件拖拽监听
    document.addEventListener("drop", handleFileDrop);
    document.addEventListener("dragover", handleDragOver);

    // 清理监听器
    return () => {
      disposed = true;
      fileCacheRestoreController.abort();
      disposeFileCache();
      disposeLocalBridgeConnection();
      disposeAchievements();
      unsubscribeConfigCache();
      window.removeEventListener("mpe:terms-accepted", handleTermsAccepted);
      document.removeEventListener("drop", handleFileDrop);
      document.removeEventListener("dragover", handleDragOver);
    };
  }, [handleFileDrop, handleDragOver]);

  useEffect(() => initializeDesktopSession(), []);
  useEffect(() => initializeDiagnosticSnapshots(), []);

  // 条件渲染控制
  const showHeader = !isEmbed || !isPanelHidden("header");
  const showToolbar = !isEmbed || !isPanelHidden("toolbar");
  const showPanel = (id: string) => !isEmbed || !isPanelHidden(id);

  // 渲染组件
  return (
    <ThemeProvider>
      <Flex className={style.container} gap="middle" wrap>
        <Layout className={style.layout}>
          {showHeader && (
            <HeaderSection className={style.header}>
              <Header />
            </HeaderSection>
          )}
          <Content className={style.content}>
            {showPanel("file") && <FilePanel />}
            <div className={style.workspace}>
              {pi && <LazyFeature loader={loadPiEditor} loadingLabel="جارٍ تحميل محرر PI" />}
              {home && <LazyFeature loader={loadProjectHome} loadingLabel="جارٍ تحميل صفحة المشروع الرئيسية" />}
              <div
                aria-hidden={home || pi}
                inert={home || pi}
                style={{ position: "absolute", inset: 0, display: home || pi ? "none" : undefined }}
              >
                {/* React Flow nodes explicitly set visibility: visible. Hide the
                    container's layout box while retaining the mounted canvas. */}
                <MainFlow />
                {/* Canvas panels can portal into document.body, so suspend them
                    with the canvas instead of relying on ancestor styles. */}
                {!home && !pi && <>
                  {showToolbar && <ToolbarPanel />}
                  <OptionalFeatureHosts
                    allowAIHistory={false}
                    allowBusinessArchitecture={showPanel("business-architecture")}
                  />
                  {showPanel("json") && (
                    <LazyFeature
                      loader={loadJsonViewer}
                      loadingLabel="جارٍ تحميل حزمة ميزة معاينة JSON"
                    />
                  )}
                  {showPanel("liveScreen") && <LiveScreenPanel />}
                  {showPanel("field") && <FieldPanel />}
                  {showPanel("edge") && <EdgePanel />}
                  {showPanel("config") && <FileConfigPanel />}
                  <ToolPanel.Add />
                  <ToolPanel.Global />
                  {showPanel("search") && <SearchPanel />}
                  <ToolPanel.Layout />
                  {showPanel("error") && <ErrorPanel />}
                </>}
              </div>
              <OptionalFeatureHosts allowAIHistory={showPanel("ai-history")} allowBusinessArchitecture={false} />
              {showPanel("config") && <SettingsPanel />}
              {showPanel("local-file") && <LocalFileListPanel />}
              {!home && !pi && showPanel("logger") && <LoggerPanel />}
            </div>
          </Content>
        </Layout>
      </Flex>
      <DebugRuntimeHost />
      <GlobalProcessOverlay />
      {!isEmbed && <AchievementUnlockIsland />}
      {!isEmbed && <AchievementWallModal />}
      {!isEmbed && <TermsAgreementModal />}
      {!shouldSkipNewcomerGuide && <NewcomerGuideModal />}
    </ThemeProvider>
  );
}

export default App;
