import { message, notification } from "@/utils/ui/antdAppApi";

export class ClipboardHelper {
  static async write(
    content: any,
    options?: { successMsg?: string; errorMsg?: string }
  ): Promise<boolean> {
    const { successMsg = "تم نسخ المحتوى إلى الحافظة بنجاح", errorMsg = "فشل نسخ المحتوى إلى الحافظة" } =
      options || {};
    try {
      if (typeof content !== "string") content = JSON.stringify(content);
      await navigator.clipboard.writeText(content);
      message.success(successMsg);
    } catch (err) {
      notification.error({
        title: errorMsg,
        description: String(err),
        placement: "top",
      });
      return false;
    }
    return true;
  }

  static async writeString(
    content: string,
    options?: { successMsg?: string; errorMsg?: string }
  ): Promise<boolean> {
    const { successMsg = "تم نسخ المحتوى إلى الحافظة بنجاح", errorMsg = "فشل نسخ المحتوى إلى الحافظة" } =
      options || {};
    try {
      await navigator.clipboard.writeText(content);
      message.success(successMsg);
    } catch (err) {
      notification.error({
        title: errorMsg,
        description: String(err),
        placement: "top",
      });
      return false;
    }
    return true;
  }

  static async read(options?: {
    successMsg?: string;
    errorMsg?: string;
  }): Promise<string> {
    const { successMsg, errorMsg = "فشل قراءة الحافظة" } = options || {};
    try {
      const text = await navigator.clipboard.readText();
      if (successMsg) message.success(successMsg);
      return text;
    } catch (err) {
      notification.error({
        title: errorMsg,
        description: String(err),
        placement: "top",
      });
      return "";
    }
  }
}
