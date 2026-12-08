import { message, modal } from "@/utils/ui/antdAppApi";
import { ClipboardHelper } from "../../../../utils/ui/clipboard";
import { useFileStore } from "@/stores/project/fileStore";
import { useCustomTemplateStore } from "@/stores/project/customTemplateStore";
import { useFlowStore } from "../../../../stores/flow";
import { useConfigStore } from "@/stores/app/configStore";
import type { PipelineNodeDataType } from "../../../../stores/flow";
import { parsePipelineNodeForExport } from "../../../../core/parser/nodeParser";
import type { PipelineNodeType } from "../../../../core/parser/types";
import { NodeTypeEnum } from "../constants";

/**
 * 复制节点名（通用工具函数）
 * @param nodeName 节点名称
 * @param nodeType 节点类型（可选）
 */
export function copyNodeName(nodeName: string, nodeType?: NodeTypeEnum): void {
  const fileStore = useFileStore.getState();
  const prefix = fileStore.currentFile.config.prefix;
  let fullName = nodeName;

  // 拼接前缀
  if (prefix && nodeType === NodeTypeEnum.Pipeline) {
    fullName = prefix + "_" + nodeName;
  }

  ClipboardHelper.write(fullName);
}

/**
 * 保存节点为模板（通用工具函数）
 * @param nodeName 节点名称
 * @param nodeData 节点数据
 */
export function saveNodeAsTemplate(
  nodeName: string,
  nodeData: PipelineNodeDataType,
): void {
  const templateStore = useCustomTemplateStore.getState();

  // 使用节点名作为默认模板名
  const defaultTemplateName = nodeName || "";
  let templateName = defaultTemplateName;

  modal.confirm({
    title: "حفظ كقالب",
    content: (
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8 }}>هل تريد حفظ العقدة الحالية كقالب مخصص؟</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ flexShrink: 0, fontSize: 14 }}>اسم القالب</label>
          <input
            ref={(el) => {
              if (el) {
                el.value = defaultTemplateName;
                // 自动选中文本
                setTimeout(() => el.select(), 0);
              }
            }}
            type="text"
            placeholder="أدخل اسم القالب"
            maxLength={30}
            style={{
              flex: 1,
              padding: "4px 11px",
              fontSize: 14,
              border: "1px solid #d9d9d9",
              borderRadius: 4,
              outline: "none",
            }}
            onChange={(e) => {
              templateName = e.target.value;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const okButton = document.querySelector(
                  ".ant-modal-confirm-btns .ant-btn-primary",
                ) as HTMLButtonElement;
                okButton?.click();
              }
            }}
          />
        </div>
        <div style={{ fontSize: 12, color: "#999", marginTop: 8 }}>
          نوع العقدة: Pipeline
        </div>
        <div style={{ fontSize: 12, color: "#999" }}>
          تلميح: بعد الحفظ يمكنك اختيار القالب المحفوظ من قائمة القوالب بالنقر بزر الفأرة الأيمن
        </div>
      </div>
    ),
    okText: "حفظ",
    cancelText: "إلغاء",
    onOk: () => {
      const trimmedName = templateName.trim();

      // 名称验证
      if (!trimmedName) {
        message.error("لا يمكن أن يكون اسم القالب فارغًا");
        return Promise.reject();
      }

      if (trimmedName.length > 30) {
        message.error("لا يمكن أن يتجاوز اسم القالب 30 حرفًا");
        return Promise.reject();
      }

      // 检查是否已存在
      if (templateStore.hasTemplate(trimmedName)) {
        return new Promise((resolve, reject) => {
          modal.confirm({
            title: "اسم القالب موجود بالفعل",
            content: `القالب "${trimmedName}" موجود بالفعل، هل تريد استبداله؟`,
            okText: "استبدال",
            cancelText: "إعادة الإدخال",
            onOk: () => {
              templateStore.updateTemplate(trimmedName, nodeData);
              message.success("تم تحديث القالب");
              resolve(true);
            },
            onCancel: () => {
              reject();
            },
          });
        });
      } else {
        const success = templateStore.addTemplate(trimmedName, nodeData);
        if (success) {
          message.success("تم حفظ القالب بنجاح");
        }
        return Promise.resolve();
      }
    },
  });
}

/**
 * 删除节点（通用工具函数）
 * @param nodeId 节点ID
 */
export async function deleteNode(nodeId: string): Promise<void> {
  const flowStore = useFlowStore.getState();
  const { instance, edges } = flowStore;

  if (instance) {
    const nodeToDelete = flowStore.nodes.find((n) => n.id === nodeId);
    if (nodeToDelete) {
      await instance.deleteElements({ nodes: [nodeToDelete] });
      return;
    }
  }

  const connectedEdgeIds = edges
    .filter((edge) => edge.source === nodeId || edge.target === nodeId)
    .map((edge) => edge.id);

  if (connectedEdgeIds.length > 0) {
    flowStore.updateEdges(
      connectedEdgeIds.map((id) => ({ id, type: "remove" as const })),
    );
  }

  flowStore.updateNodes([{ type: "remove", id: nodeId }]);
}

/**
 * 复制节点的 Recognition JSON（通用工具函数）
 * @param nodeId 节点ID
 */
export function copyNodeRecoJSON(nodeId: string): void {
  const flowStore = useFlowStore.getState();
  const node = flowStore.nodes.find((n) => n.id === nodeId) as
    | PipelineNodeType
    | undefined;

  if (!node || node.type !== "pipeline") {
    message.error("نسخ Reco JSON مدعوم فقط لعقد Pipeline");
    return;
  }

  try {
    // 使用编译器解析节点
    const parsedNode = parsePipelineNodeForExport(node, flowStore.nodes);

    // 提取 recognition 和 param
    const recoJSON = parsedNode.recognition || {};

    // 复制到剪贴板
    const indent = useConfigStore.getState().configs.jsonIndent;
    const jsonString = JSON.stringify(recoJSON, null, indent);
    ClipboardHelper.write(jsonString, {
      successMsg: "تم نسخ Reco JSON إلى الحافظة",
    });
  } catch (error) {
    console.error("复制 Reco JSON 失败:", error);
    message.error("فشل النسخ، يرجى التحقق من صحة إعدادات العقدة");
  }
}
