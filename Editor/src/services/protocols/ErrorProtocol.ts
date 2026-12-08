import { message, modal } from "@/utils/ui/antdAppApi";
import React from "react";
import { BaseProtocol } from "./BaseProtocol";
import type { LocalWebSocketServer } from "../server";
import { useMFWStore } from "@/stores/connection/mfwStore";

/**
 * 错误协议处理器
 * 统一处理所有错误消息
 */
export class ErrorProtocol extends BaseProtocol {
  private connectionFailureHandler: ((message: string) => void) | null = null;

  getName(): string {
    return "ErrorProtocol";
  }

  getVersion(): string {
    return "1.0.0";
  }

  setConnectionFailureHandler(handler: (message: string) => void): void {
    this.connectionFailureHandler = handler;
  }

  register(wsClient: LocalWebSocketServer): void {
    this.wsClient = wsClient;
    this.wsClient.registerRoute("/error", (data) =>
      this.handleMessage("/error", data),
    );
  }

  protected handleMessage(path: string, data: any): void {
    const { code, message: msg, detail } = data;

    // 根据错误码显示不同的提示
    const errorMessages: Record<string, string> = {
      // 文件相关错误
      FILE_NOT_FOUND: "الملف غير موجود أو تم حذفه",
      FILE_READ_ERROR: "فشل قراءة الملف، يرجى التحقق من الأذونات",
      FILE_WRITE_ERROR: `فشل حفظ الملف: ${msg || "خطأ غير معروف"}`,
      FILE_NAME_CONFLICT: "اسم الملف موجود بالفعل، يرجى استخدام اسم مختلف",
      INVALID_JSON: `خطأ في تنسيق JSON: ${msg || ""}`,
      PERMISSION_DENIED: "لا يوجد إذن للوصول إلى هذا الملف",
      // MFW 相关错误
      MFW_NOT_INITIALIZED: `MaaFramework غير مهيأ：${
        typeof detail === "string" ? detail : msg
      }`,
      MFW_CONTROLLER_CREATE_FAIL: `فشل إنشاء وحدة التحكم：${
        (typeof detail === "string" && detail) || msg || "خطأ غير معروف"
      }`,
      MFW_CONTROLLER_NOT_FOUND: "وحدة التحكم غير موجودة",
      MFW_CONTROLLER_CONNECT_FAIL: `فشل اتصال وحدة التحكم：${
        (typeof detail === "string" && detail) || msg || "خطأ غير معروف"
      }`,
      MFW_CONTROLLER_NOT_CONNECTED: "وحدة التحكم غير متصلة",
      MFW_DEVICE_NOT_FOUND: `فشل تحديث قائمة الأجهزة：${msg || "خطأ غير معروف"}`,
      MFW_OCR_RESOURCE_NOT_CONFIGURED: `مورد OCR غير مهيأ：${
        typeof detail === "string" ? detail : msg
      }`,
    };

    console.error("[ErrorProtocol]", { code, message: msg, detail });

    // 连接尝试期间，连接相关错误必须结束 connecting 状态；已连接后的普通
    // 控制器错误则沿用原有的清理行为。
    const mfwStore = useMFWStore.getState();
    const wasConnecting = mfwStore.connectionStatus === "connecting";
    const isControllerError =
      code === "MFW_CONTROLLER_NOT_FOUND" ||
      code === "MFW_CONTROLLER_NOT_CONNECTED" ||
      code === "MFW_CONTROLLER_CONNECT_FAIL" ||
      code === "MFW_CONTROLLER_CREATE_FAIL";
    const isConnectionError =
      isControllerError ||
      code === "MFW_INVALID_PARAMETER" ||
      code === "INVALID_REQUEST";
    const delegatedConnectionFailure =
      wasConnecting && isConnectionError && !!this.connectionFailureHandler;
    if (wasConnecting && isConnectionError) {
      const failureMessage =
        (typeof detail === "string" && detail) || msg || "فشل اتصال وحدة التحكم";
      if (this.connectionFailureHandler) {
        this.connectionFailureHandler(failureMessage);
      } else {
        mfwStore.setErrorMessage(failureMessage);
      }
    } else if (isControllerError) {
      mfwStore.clearConnection();
    }

    // OCR 相关错误使用 Modal 弹窗
    if (
      code === "MFW_RESOURCE_LOAD_FAILED" ||
      code === "MFW_TASK_SUBMIT_FAILED"
    ) {
      this.showOCRErrorModal(data);
    } else if (!delegatedConnectionFailure) {
      const displayMessage = errorMessages[code] || msg || "خطأ غير معروف";
      message.error(displayMessage, 5);
    }
  }

  /**
   * 显示 OCR 错误的 Modal 弹窗
   */
  private showOCRErrorModal(data: any): void {
    const { detail, message: msg } = data;

    if (detail && typeof detail === "object") {
      const reason = detail.reason || "سبب غير معروف";
      const resourceDir = detail.resource_dir || "";
      const suggestions: string[] = detail.suggestions || [];

      let content = `السبب: ${reason}`;
      if (resourceDir) {
        content += `\n\nدليل الموارد:\n${resourceDir}`;
      }
      if (suggestions.length > 0) {
        content += "\n\nاقتراحات استكشاف الأخطاء وإصلاحها:";
        suggestions.forEach((s) => {
          content += `\n• ${s}`;
        });
      }

      modal.error({
        title: "فشل تحميل مورد OCR",
        content: React.createElement(
          "pre",
          { style: { whiteSpace: "pre-wrap", fontFamily: "inherit" } },
          content,
        ),
        width: 520,
      });
      return;
    }

    modal.error({
      title: "خطأ OCR",
      content: msg || "خطأ غير معروف",
    });
  }
}
