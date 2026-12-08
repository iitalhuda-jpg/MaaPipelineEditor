import { message } from "@/utils/ui/antdAppApi";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Modal, Form, Input, Select, Tooltip } from "antd";
import { FolderOutlined, FileOutlined, HomeFilled } from "@ant-design/icons";
import { useLocalFileStore } from "@/stores/project/localFileStore";
import { useFileStore } from "@/stores/project/fileStore";
import { localServer, fileProtocol } from "../../services/server";
import { flowToPipeline } from "../../core/parser";

interface CreateFileModalProps {
  visible: boolean;
  onCancel: () => void;
}

export const CreateFileModal: React.FC<CreateFileModalProps> = ({
  visible,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [previewFileName, setPreviewFileName] = useState<string>("");
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [isValidFileName, setIsValidFileName] = useState(false);
  const initialized = useRef(false);

  const rootPath = useLocalFileStore((state) => state.rootPath);
  const files = useLocalFileStore((state) => state.files);
  const directories = useLocalFileStore((state) => state.directories);
  const currentFileName = useFileStore((state) => state.currentFile.fileName);
  const currentFilePath = useFileStore(
    (state) => state.currentFile.config.filePath
  );

  // 提取目录列表（合并后端提供的目录和从文件路径推导的目录）
  const directoryOptions = useMemo(() => {
    const dirSet = new Set<string>();

    // 添加后端提供的子目录列表（包括空目录）
    directories.forEach((dir) => {
      dirSet.add(dir);
    });

    // 从已有文件中提取目录（兜底，确保所有包含文件的目录都在列表中）
    files.forEach((file) => {
      const path = file.file_path;
      const lastSep = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
      if (lastSep > 0) {
        dirSet.add(path.substring(0, lastSep));
      }
    });

    return Array.from(dirSet).sort();
  }, [files, directories]);

  // 显示名称
  const getDisplayPath = (
    fullPath: string
  ): { display: string; isRoot: boolean } => {
    if (!rootPath || fullPath === rootPath) {
      // 根目录显示文件夹名
      const lastSep = Math.max(
        fullPath.lastIndexOf("/"),
        fullPath.lastIndexOf("\\")
      );
      return {
        display: lastSep > 0 ? fullPath.substring(lastSep + 1) : fullPath,
        isRoot: true,
      };
    }

    // 相对路径
    if (fullPath.startsWith(rootPath)) {
      const relativePath = fullPath.substring(rootPath.length);
      return {
        display: relativePath.replace(/^[/\\]/, "") || ".",
        isRoot: false,
      };
    }

    // 完整路径的最后部分
    const lastSep = Math.max(
      fullPath.lastIndexOf("/"),
      fullPath.lastIndexOf("\\")
    );
    return {
      display: lastSep > 0 ? fullPath.substring(lastSep + 1) : fullPath,
      isRoot: false,
    };
  };

  // 规范化文件名
  const normalizeFileName = useCallback((fileName: string): string => {
    if (!fileName) return "";

    const trimmed = fileName.trim();

    // 已有后缀
    if (trimmed.endsWith(".json") || trimmed.endsWith(".jsonc")) {
      return trimmed;
    }

    // 自动补全
    return `${trimmed}.json`;
  }, []);

  // 验证文件名
  const validateFileName = useCallback((fileName: string): boolean => {
    if (!fileName) return false;

    const normalized = normalizeFileName(fileName);

    // 检查是否包含非法字符
    const invalidChars = /[\\/:*?"<>|]/;
    if (invalidChars.test(normalized)) {
      return false;
    }

    // 必须以.json或.jsonc结尾
    return normalized.endsWith(".json") || normalized.endsWith(".jsonc");
  }, [normalizeFileName]);

  // 检查文件名是否在本地文件列表中已存在
  const checkDuplicateFileName = useCallback(
    (fileName: string, directory: string): boolean => {
      if (!fileName || !directory) return false;

      const normalized = normalizeFileName(fileName);
      const fullPath = `${directory}${
        directory.endsWith("/") || directory.endsWith("\\") ? "" : "/"
      }${normalized}`;

      return files.some((file) => {
        const filePath = file.file_path.replace(/\\/g, "/");
        const targetPath = fullPath.replace(/\\/g, "/");
        return filePath.toLowerCase() === targetPath.toLowerCase();
      });
    },
    [files, normalizeFileName],
  );

  useEffect(() => {
    if (!visible) {
      initialized.current = false;
      return;
    }
    if (initialized.current) {
      // 目录异步到达时，只补充尚未编辑且为空的目录。
      if (!form.isFieldTouched("directory") && !form.getFieldValue("directory")) {
        form.setFieldsValue({ directory: directories[0] || "" });
      }
      const fileName = form.getFieldValue("fileName");
      setIsDuplicate(
        validateFileName(fileName) &&
          checkDuplicateFileName(fileName, form.getFieldValue("directory")),
      );
      return;
    }
    initialized.current = true;

    form.resetFields();
    setPreviewFileName("");
    const initialFileName = currentFileName || "";
    let initialDirectory = directories[0] || "";
    if (currentFilePath) {
      const lastSeparatorIndex = Math.max(
        currentFilePath.lastIndexOf("/"),
        currentFilePath.lastIndexOf("\\"),
      );
      if (lastSeparatorIndex > 0) {
        const currentDirectory = currentFilePath.substring(
          0,
          lastSeparatorIndex,
        );
        if (directories.includes(currentDirectory)) {
          initialDirectory = currentDirectory;
        }
      }
    }

    form.setFieldsValue({
      fileName: initialFileName,
      directory: initialDirectory,
      saveToLocal: true,
    });

    if (initialFileName && validateFileName(initialFileName)) {
      setPreviewFileName(normalizeFileName(initialFileName));
      setIsValidFileName(true);
      setIsDuplicate(
        checkDuplicateFileName(initialFileName, initialDirectory),
      );
    } else {
      setIsValidFileName(false);
      setIsDuplicate(false);
    }
  }, [
    checkDuplicateFileName,
    currentFileName,
    currentFilePath,
    directories,
    form,
    normalizeFileName,
    validateFileName,
    visible,
  ]);

  // 处理文件名变化
  const handleFileNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const directory = form.getFieldValue("directory");

    // 验证文件名
    const isValid = validateFileName(value);
    setIsValidFileName(isValid);

    if (isValid) {
      setPreviewFileName(normalizeFileName(value));
      // 检查重名
      const duplicate = checkDuplicateFileName(value, directory);
      setIsDuplicate(duplicate);
    } else if (!value) {
      setPreviewFileName("");
      setIsDuplicate(false);
    } else {
      // 无效临时输入值
      setPreviewFileName("");
      setIsDuplicate(false);
    }
  };

  // 处理目录变化
  const handleDirectoryChange = (value: string) => {
    const fileName = form.getFieldValue("fileName");

    // 如果文件名有效，重新检查重名
    if (fileName && validateFileName(fileName)) {
      const duplicate = checkDuplicateFileName(fileName, value);
      setIsDuplicate(duplicate);
    }
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const { fileName, directory } = values;

      if (!localServer.isConnected()) {
        message.error("غير متصل بالخدمة المحلية، لا يمكن إنشاء الملف");
        return;
      }

      // 检查重名
      if (isDuplicate) {
        message.warning("يوجد ملف بنفس الاسم في هذا المجلد، يرجى اختيار اسم آخر");
        return;
      }

      setLoading(true);

      // 规范化文件名
      const normalizedFileName = normalizeFileName(fileName);

      // 获取当前编辑器的内容
      const content = flowToPipeline();

      // 通过协议请求创建文件
      const success = fileProtocol.requestCreateFile(
        normalizedFileName,
        directory,
        content
      );

      if (success) {
        message.success("تم إرسال طلب إنشاء الملف");
        onCancel();
        form.resetFields();
        setPreviewFileName("");
      } else {
        message.error("فشل إرسال طلب إنشاء الملف");
      }
    } catch (error) {
      console.error("[CreateFileModal] Failed to create file:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setPreviewFileName("");
    setIsDuplicate(false);
    setIsValidFileName(false);
    onCancel();
  };

  return (
    <Modal
      title={
        <span>
          <FileOutlined />
          <span style={{ marginLeft: 8 }}>إنشاء ملف محلي جديد</span>
        </span>
      }
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={loading}
      okText="إنشاء"
      cancelText="إلغاء"
      okButtonProps={{ disabled: !isValidFileName || isDuplicate }}
      width={500}
    >
      <Form
        form={form}
        layout="vertical"
        autoComplete="off"
        initialValues={{
          directory: directories[0] || "",
          saveToLocal: true,
        }}
      >
        <Form.Item
          name="fileName"
          label="اسم الملف"
          validateStatus={isDuplicate ? "error" : undefined}
          help={
            isDuplicate ? (
              <span style={{ color: "#ff4d4f" }}>
                يوجد ملف بنفس الاسم في هذا المجلد، يرجى اختيار اسم آخر
              </span>
            ) : undefined
          }
          rules={[
            {
              validator: (_, value) => {
                if (!value) {
                  return Promise.reject("يرجى إدخال اسم الملف");
                }
                if (!validateFileName(value)) {
                  return Promise.reject(
                    'لا يمكن أن يحتوي اسم الملف على رموز خاصة \\ / : * ? " < > |'
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input
            placeholder="مثال: pipeline أو pipeline.json أو pipeline.jsonc"
            prefix={<FileOutlined />}
            onChange={handleFileNameChange}
            status={isDuplicate ? "error" : undefined}
          />
        </Form.Item>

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

        <Form.Item
          name="directory"
          label="مجلد الحفظ"
          rules={[{ required: true, message: "يرجى اختيار أو إدخال مجلد الحفظ" }]}
        >
          <Select
            showSearch
            allowClear
            placeholder="اختر المجلد"
            optionFilterProp="label"
            onChange={handleDirectoryChange}
            options={directoryOptions.map((dir) => {
              const { display } = getDisplayPath(dir);
              return {
                label: display,
                value: dir,
                title: dir, // 用于搜索匹配
              };
            })}
            optionRender={(option) => {
              const fullPath = option.value as string;
              const { display, isRoot } = getDisplayPath(fullPath);
              return (
                <Tooltip
                  title={fullPath}
                  placement="left"
                  mouseEnterDelay={0.5}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {isRoot ? (
                      <HomeFilled
                        style={{ marginRight: 8, color: "#1890ff" }}
                      />
                    ) : (
                      <FolderOutlined style={{ marginRight: 8 }} />
                    )}
                    <span
                      style={{ overflow: "hidden", textOverflow: "ellipsis" }}
                    >
                      {display}
                    </span>
                  </div>
                </Tooltip>
              );
            }}
            popupRender={(menu) => (
              <>
                {menu}
                {directoryOptions.length === 0 && (
                  <div
                    style={{
                      padding: "8px 12px",
                      color: "#999",
                      textAlign: "center",
                    }}
                  >
                    لا توجد مجلدات متاحة، يرجى الاتصال بالخدمة المحلية أولًا
                  </div>
                )}
              </>
            )}
          />
        </Form.Item>

        <Form.Item
          name="saveToLocal"
          label="خيارات الحفظ"
          rules={[{ required: true }]}
        >
          <Select
            options={[
              { value: true, label: "حفظ محتوى المحرر الحالي في ملف جديد" },
            ]}
          />
        </Form.Item>

        <Form.Item>
          <div style={{ fontSize: 12, color: "#8c8c8c" }}>
            <div>تلميح:</div>
            <div>• يدعم اسم الملف اللاحقتين .json و .jsonc</div>
            <div>• عند حذف اللاحقة تُضاف .json تلقائيًا</div>
            <div>• يكون اختيار مجلد الحفظ من القائمة بمسار نسبي، أما الإدخال اليدوي فيتطلب مسارًا مطلقًا</div>
            <div>• سيُنشأ الملف داخل المجلد المحدد، وتُحدَّث قائمة الملفات تلقائيًا بعد الإنشاء</div>
            <div>
              • «حفظ محتوى المحرر الحالي في ملف جديد» يقوم بتحويل عقد اللوحة إلى Pipeline
              وكتابتها في ملف جديد، ويمكنك أولًا الضغط على زر الإضافة في يمين شريط التبويبات ثم اختيار إنشاء ملف محلي جديد
            </div>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};
