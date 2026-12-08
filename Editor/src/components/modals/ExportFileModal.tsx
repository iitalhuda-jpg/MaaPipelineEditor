import { recordPipelineExport } from "@/features/achievements/exportEvents";
import { message } from "@/utils/ui/antdAppApi";
import { useState, useEffect } from "react";
import { Modal, Form, Input, Select, Radio } from "antd";
import { FileOutlined, DownloadOutlined } from "@ant-design/icons";
import { useFileStore } from "@/stores/project/fileStore";
import { useConfigStore } from "@/stores/app/configStore";
import {
  flowToPipelineString,
  flowToSeparatedStrings,
  getConfigFileName,
} from "../../core/parser";

interface ExportFileModalProps {
  visible: boolean;
  onCancel: () => void;
}

export const ExportFileModal: React.FC<ExportFileModalProps> = ({
  visible,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [previewFileName, setPreviewFileName] = useState<string>("");
  const [exportTarget, setExportTarget] = useState<
    "pipeline" | "config" | "both"
  >("both");

  const currentFileName = useFileStore((state) => state.currentFile.fileName);
  const configHandlingMode = useConfigStore(
    (state) => state.configs.configHandlingMode
  );

  useEffect(() => {
    if (visible) {
      form.resetFields();

      // 从当前文件名提取基础名称
      let baseName = currentFileName || "pipeline";
      if (baseName.endsWith(".json")) {
        baseName = baseName.slice(0, -5);
      } else if (baseName.endsWith(".jsonc")) {
        baseName = baseName.slice(0, -6);
      }

      form.setFieldsValue({
        fileName: baseName,
        format: "json",
      });

      // 分离模式默认导出两个文件，并在预览中展示两个实际文件名
      const initialExportTarget =
        configHandlingMode === "separated" ? "both" : "pipeline";
      const pipelineFileName = `${baseName}.json`;
      const configFileName = getConfigFileName(pipelineFileName);
      setExportTarget(initialExportTarget);
      setPreviewFileName(
        initialExportTarget === "both"
          ? `${pipelineFileName} + ${configFileName}`
          : pipelineFileName
      );
    }
  }, [visible, form, currentFileName, configHandlingMode]);

  // 更新预览文件名
  const updatePreview = (
    nextExportTarget: "pipeline" | "config" | "both" = exportTarget
  ) => {
    const fileName = form.getFieldValue("fileName") || "";
    const format = form.getFieldValue("format") || "json";

    if (fileName.trim()) {
      const pipelineFileName = `${fileName.trim()}.${format}`;
      const configFileName = getConfigFileName(pipelineFileName);

      if (configHandlingMode === "separated" && nextExportTarget === "both") {
        setPreviewFileName(`${pipelineFileName} + ${configFileName}`);
      } else if (
        configHandlingMode === "separated" &&
        nextExportTarget === "config"
      ) {
        setPreviewFileName(configFileName);
      } else {
        setPreviewFileName(pipelineFileName);
      }
    } else {
      setPreviewFileName("");
    }
  };

  // 处理文件名变化
  const handleFileNameChange = () => {
    updatePreview();
  };

  // 处理格式变化
  const handleFormatChange = () => {
    updatePreview();
  };

  // 处理导出目标变化
  const handleExportTargetChange = (value: "pipeline" | "config" | "both") => {
    setExportTarget(value);
    updatePreview(value);
  };

  // 验证文件名
  const validateFileName = (fileName: string): boolean => {
    if (!fileName || !fileName.trim()) return false;

    // 检查是否包含非法字符
    const invalidChars = /[\\/:*?"<>|]/;
    return !invalidChars.test(fileName);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const { fileName, format } = values;

      const trimmedName = fileName.trim();

      if (configHandlingMode === "separated") {
        // 分离模式导出
        const { pipelineString, configString } = flowToSeparatedStrings();
        const pipelineFileName = `${trimmedName}.${format}`;
        const configFileName = getConfigFileName(pipelineFileName);

        if (exportTarget === "both" || exportTarget === "pipeline") {
          await exportFile(pipelineFileName, pipelineString, format);
          if (exportTarget === "pipeline") recordPipelineExport(pipelineString);
        }

        if (exportTarget === "both" || exportTarget === "config") {
          await exportFile(configFileName, configString, "json");
          if (exportTarget === "both") recordPipelineExport(pipelineString, "separated");
        }

        message.success(
          exportTarget === "both"
            ? `تم تصدير ${pipelineFileName} و ${configFileName}`
            : exportTarget === "pipeline"
            ? `تم تصدير ${pipelineFileName}`
            : `تم تصدير ${configFileName}`
        );
      } else {
        // 集成模式导出
        const content = flowToPipelineString();
        await exportFile(`${trimmedName}.${format}`, content, format);
        recordPipelineExport(content);
        message.success(`تم تصدير ${trimmedName}.${format}`);
      }

      onCancel();
    } catch (error) {
      console.error("[ExportFileModal] Failed to export file:", error);
    }
  };

  // 导出文件的通用函数
  const exportFile = async (
    fullFileName: string,
    content: string,
    format: string
  ) => {
    // 检查是否支持 File System Access API
    if ("showSaveFilePicker" in window) {
      try {
        // 使用 File System Access API 选择保存位置
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: fullFileName,
          types: [
            {
              description: "JSON Files",
              accept: {
                "application/json": [`.${format}`],
              },
            },
          ],
        });

        // 创建可写流并写入内容
        const writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
        return;
      } catch (err: any) {
        // 用户取消选择
        if (err.name === "AbortError") {
          throw err;
        }
        console.warn(
          "[ExportFileModal] File System Access API failed, fallback to download:",
          err
        );
      }
    }

    // 降级使用传统下载方式
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fullFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCancel = () => {
    form.resetFields();
    setPreviewFileName("");
    onCancel();
  };

  return (
    <Modal
      title={
        <span>
          <DownloadOutlined />
          <span style={{ marginLeft: 8 }}>تصدير كملف</span>
        </span>
      }
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="تصدير"
      cancelText="إلغاء"
      okButtonProps={{
        disabled: !previewFileName,
      }}
      width={400}
    >
      <Form
        form={form}
        layout="vertical"
        autoComplete="off"
        initialValues={{
          format: "json",
        }}
      >
        <Form.Item
          name="fileName"
          label="اسم الملف"
          rules={[
            {
              validator: (_, value) => {
                if (!value || !value.trim()) {
                  return Promise.reject("يرجى إدخال اسم الملف");
                }
                if (!validateFileName(value)) {
                  return Promise.reject(
                    '文件名不能包含特殊字符 \\ / : * ? " < > |'
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input
            placeholder="أدخل اسم الملف (بدون اللاحقة)"
            prefix={<FileOutlined />}
            onChange={handleFileNameChange}
          />
        </Form.Item>

        <Form.Item
          name="format"
          label="صيغة التصدير"
          rules={[{ required: true, message: "يرجى اختيار صيغة التصدير" }]}
        >
          <Select
            options={[
              { value: "json", label: ".json" },
              { value: "jsonc", label: ".jsonc" },
            ]}
            onChange={handleFormatChange}
          />
        </Form.Item>

        {configHandlingMode === "separated" && (
          <Form.Item label="هدف التصدير">
            <Radio.Group
              value={exportTarget}
              onChange={(e) => handleExportTargetChange(e.target.value)}
            >
              <Radio value="both">تصدير Pipeline والإعدادات</Radio>
              <Radio value="pipeline">تصدير Pipeline فقط</Radio>
              <Radio value="config">تصدير الإعدادات فقط</Radio>
            </Radio.Group>
          </Form.Item>
        )}

        {previewFileName && (
          <Form.Item label="معاينة اسم الملف">
            <div
              style={{
                padding: "8px 12px",
                background: "#f5f5f5",
                borderRadius: "4px",
                color: "#52c41a",
                fontWeight: 500,
              }}
            >
              {previewFileName}
            </div>
          </Form.Item>
        )}

        <Form.Item>
          <div style={{ fontSize: 12, color: "#8c8c8c" }}>
            <div>تلميح:</div>
            <div>• يتم تحويل محتوى اللوحة الحالي إلى Pipeline ثم تصديره</div>
            {configHandlingMode === "separated" && (
              <div>• في الوضع المنفصل يمكن اختيار تصدير Pipeline أو الإعدادات أو كليهما</div>
            )}
            <div>• يتم الحفظ محليًا عبر وظيفة التنزيل في المتصفح</div>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};
