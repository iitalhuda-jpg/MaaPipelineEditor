import { buildMPELogExportPayload } from "@/utils/logExportPayload";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  App as AntdApp,
  Button,
  Empty,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  CopyOutlined,
  DownloadOutlined,
  FolderOpenOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import type { CSSProperties } from "react";
import { DebugSection } from "../DebugSection";
import { mfwProtocol } from "../../../../services/server";
import { useWSStore } from "@/stores/connection/wsStore";
import type { DebugModalController } from "../../hooks/useDebugModalController";
import { MaaLogAnalyzerIntro } from "../MaaLogAnalyzerIntro";
import { saveLogArchive } from "@/utils/logArchive";

const { Text } = Typography;

const logViewerStyle: CSSProperties = {
  margin: 0,
  padding: 12,
  maxHeight: "calc(100vh - 360px)",
  minHeight: 200,
  overflow: "auto",
  background: "#1e1e1e",
  color: "#d4d4d4",
  borderRadius: 6,
  fontFamily:
    "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
  fontSize: 12,
  lineHeight: 1.5,
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
  userSelect: "text",
};

interface MaafwLogState {
  status: "idle" | "loading" | "loaded" | "error";
  content: string;
  path?: string;
  dir?: string;
  size?: number;
  truncated?: boolean;
  modTime?: string;
  message?: string;
  exists: boolean;
}

const INITIAL_STATE: MaafwLogState = {
  status: "idle",
  content: "",
  exists: false,
};

function formatSize(size?: number): string {
  if (!size && size !== 0) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function DebugLogPanel({
  controller,
}: {
  controller: DebugModalController;
}) {
  void controller;
  const { message } = AntdApp.useApp();
  const connected = useWSStore((state) => state.connected);
  const [logState, setLogState] = useState<MaafwLogState>(INITIAL_STATE);
  const [exporting, setExporting] = useState(false);
  useEffect(() => {
    if (!connected) setExporting(false);
  }, [connected]);
  const viewerRef = useRef<HTMLPreElement>(null);

  const refreshLog = useCallback(() => {
    if (!connected) {
      message.warning("الخدمة المحلية غير متصلة، تعذر قراءة maafw.log");
      return;
    }
    setLogState((prev) => ({ ...prev, status: "loading" }));
    const sent = mfwProtocol.requestMaafwLogContent();
    if (!sent) {
      setLogState((prev) => ({
        ...prev,
        status: "error",
        message: "فشل إرسال طلب قراءة maafw.log",
      }));
    }
  }, [connected, message]);

  useEffect(() => {
    const unsubscribeContent = mfwProtocol.onMaafwLogContent((data) => {
      if (!data.success) {
        setLogState({
          status: "error",
          content: "",
          exists: data.exists ?? false,
          dir: data.dir,
          path: data.path,
          message: data.message ?? "فشلت قراءة maafw.log",
        });
        return;
      }
      setLogState({
        status: "loaded",
        content: data.content ?? "",
        exists: true,
        dir: data.dir,
        path: data.path,
        size: data.size,
        truncated: data.truncated,
        modTime: data.modTime,
        message: undefined,
      });
    });
    const unsubscribeOpened = mfwProtocol.onMaafwLogOpened((data) => {
      if (data.success) {
        message.success(data.message);
      } else {
        message.error(data.message);
      }
    });
    const unsubscribeExported = mfwProtocol.onMFWLogsExported(async (data) => {
      if (!data.success || !data.download_path) {
        setExporting(false);
        message.error(data.message ?? "فشل تجميع سجلات التشخيص");
        return;
      }

      try {
        const saved = await saveLogArchive(data.download_path, data.filename ?? "mfw-logs.zip");
        if (saved) message.success(saved.path ? `تم حفظ السجل في: ${saved.path}` : "تم تجميع سجلات التشخيص بنجاح", 6);
      } catch (error) {
        message.error(`فشل حفظ السجل: ${String(error)}`);
      } finally {
        setExporting(false);
      }
    });
    return () => {
      unsubscribeContent();
      unsubscribeOpened();
      unsubscribeExported();
    };
  }, [message]);

  // 面板首次挂载且已连接时自动读取
  useEffect(() => {
    if (connected && logState.status === "idle") {
      refreshLog();
    }
  }, [connected, logState.status, refreshLog]);

  // 内容更新后滚动到底部
  useEffect(() => {
    if (logState.status === "loaded" && viewerRef.current) {
      viewerRef.current.scrollTop = viewerRef.current.scrollHeight;
    }
  }, [logState.status, logState.content]);

  const openDir = () => {
    if (!connected) {
      message.warning("الخدمة المحلية غير متصلة");
      return;
    }
    if (!mfwProtocol.requestOpenMaafwLogDir()) {
      message.error("فشل إرسال طلب فتح مجلد maafw.log");
    }
  };

  const exportMFWLogs = () => {
    if (!connected) {
      message.warning("الخدمة المحلية غير متصلة");
      return;
    }
    setExporting(true);
    if (!mfwProtocol.requestExportMFWLogs(buildMPELogExportPayload())) {
      setExporting(false);
      message.error("فشل إرسال طلب تجميع سجلات التشخيص");
    }
  };

  return (
    <Space orientation="vertical" size={14} style={{ width: "100%" }}>
      <DebugSection title="حول سجل التصحيح">
        <MaaLogAnalyzerIntro />
      </DebugSection>
      {logState.status === "error" && (
        <Alert
          type="error"
          showIcon
          title="فشلت قراءة maafw.log"
          description={logState.message}
        />
      )}
      <DebugSection title="سجل التصحيح (maafw.log)">
        <Space orientation="vertical" size={10} style={{ width: "100%" }}>
          <Space wrap>
            <Button
              icon={<ReloadOutlined />}
              loading={logState.status === "loading"}
              onClick={refreshLog}
            >
              تحديث
            </Button>
            <Button icon={<FolderOpenOutlined />} onClick={openDir}>
              فتح المجلد الذي يحويه
            </Button>
            <Button
              icon={<DownloadOutlined />}
              loading={exporting}
              onClick={exportMFWLogs}
            >
              تجميع سجلات التشخيص بنقرة
            </Button>
            {logState.status === "loaded" && logState.content && (
              <Button
                icon={<CopyOutlined />}
                onClick={() => {
                  navigator.clipboard.writeText(logState.content).then(
                    () => message.success("تم نسخ السجل كاملًا"),
                    () => message.error("فشل النسخ"),
                  );
                }}
              >
                نسخ النص كاملًا
              </Button>
            )}
            {logState.truncated && <Tag color="orange">يتم عرض المقطع الأخير فقط</Tag>}
            {logState.size !== undefined && (
              <Tag>{formatSize(logState.size)}</Tag>
            )}
            {logState.modTime && (
              <Text type="secondary">آخر تحديث {logState.modTime}</Text>
            )}
          </Space>
          {logState.path && (
            <Text type="secondary" style={{ wordBreak: "break-all" }}>
              {logState.path}
            </Text>
          )}
          {logState.status === "loaded" && logState.content ? (
            <pre ref={viewerRef} style={logViewerStyle}>
              {logState.content}
            </pre>
          ) : logState.status === "loaded" ? (
            <Empty description="محتوى maafw.log فارغ" />
          ) : logState.status === "error" && !logState.exists ? (
            <Empty description="ملف maafw.log غير موجود، شغّل مهمة تصحيح واحدة ثم أعد المحاولة" />
          ) : (
            <Empty description="انقر على التحديث لقراءة maafw.log" />
          )}
        </Space>
      </DebugSection>
    </Space>
  );
}
