import { NodeTypeEnum } from "../../components/flow/nodes";
import type { NodeType, PipelineNodeType } from "../../stores/flow";

export interface ValidationResult {
  valid: boolean;
  error?: string;
  data?: any;
}

export interface NodeValidationResult {
  valid: boolean;
  error?: string;
  repaired?: NodeType;
}

/**
 * 验证节点数据对象并尝试修复
 * @param node 节点对象
 * @returns 验证结果，包含修复后的节点
 */
export function validateAndRepairNode(node: NodeType): NodeValidationResult {
  if (!node) {
    return { valid: false, error: "بيانات العقدة فارغة" };
  }

  if (!node.type) {
    return { valid: false, error: "نوع العقدة مفقود" };
  }

  if (!node.data) {
    return { valid: false, error: "هيكل بيانات العقدة تالف" };
  }

  // 验证 Pipeline 节点
  if (node.type === NodeTypeEnum.Pipeline) {
    const pipelineNode = node as PipelineNodeType;
    let needsRepair = false;
    const repairedData = { ...pipelineNode.data };

    // 检查并修复 recognition
    if (
      !repairedData.recognition ||
      typeof repairedData.recognition !== "object"
    ) {
      needsRepair = true;
      repairedData.recognition = { type: "DirectHit", param: {} };
    } else {
      if (!repairedData.recognition.type) {
        needsRepair = true;
        repairedData.recognition.type = "DirectHit";
      }
      if (
        !repairedData.recognition.param ||
        typeof repairedData.recognition.param !== "object"
      ) {
        needsRepair = true;
        repairedData.recognition.param = {};
      }
    }

    // 检查并修复 action
    if (!repairedData.action || typeof repairedData.action !== "object") {
      needsRepair = true;
      repairedData.action = { type: "DoNothing", param: {} };
    } else {
      if (!repairedData.action.type) {
        needsRepair = true;
        repairedData.action.type = "DoNothing";
      }
      if (
        !repairedData.action.param ||
        typeof repairedData.action.param !== "object"
      ) {
        needsRepair = true;
        repairedData.action.param = {};
      }
    }

    // 检查并修复 others
    if (!repairedData.others || typeof repairedData.others !== "object") {
      needsRepair = true;
      repairedData.others = {};
    }

    if (needsRepair) {
      return {
        valid: true,
        error: "بيانات العقدة غير مكتملة، تم الإصلاح تلقائيًا",
        repaired: { ...pipelineNode, data: repairedData } as NodeType,
      };
    }
  }

  return { valid: true };
}

/**
 * 验证节点 JSON 数据
 * @param jsonString JSON 字符串
 * @param nodeType 节点类型
 * @returns 验证结果
 */
export function validateNodeJson(
  jsonString: string,
  nodeType: NodeTypeEnum,
): ValidationResult {
  // 1. 验证 JSON 格式
  let data: any;
  try {
    data = JSON.parse(jsonString);
  } catch (error: any) {
    return {
      valid: false,
      error: `خطأ بناء JSON: ${error.message}`,
    };
  }

  // 2. 验证是否为对象
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return {
      valid: false,
      error: "يجب أن تكون بيانات العقدة من نوع كائن",
    };
  }

  // 3. 根据节点类型验证必填字段
  switch (nodeType) {
    case NodeTypeEnum.Pipeline:
      return validatePipelineNodeData(data);
    case NodeTypeEnum.External:
      return validateExternalNodeData(data);
    case NodeTypeEnum.Anchor:
      return validateAnchorNodeData(data);
    case NodeTypeEnum.Sticker:
      return validateStickerNodeData(data);
    case NodeTypeEnum.Group:
      return validateGroupNodeData(data);
    default:
      return {
        valid: false,
        error: `نوع العقدة غير معروف: ${nodeType}`,
      };
  }
}

/**
 * 验证 Pipeline 节点数据
 */
function validatePipelineNodeData(data: any): ValidationResult {
  // 检查 label
  if (!("label" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: label",
    };
  }
  if (typeof data.label !== "string") {
    return {
      valid: false,
      error: "حقل label يجب أن يكون من نوع سلسلة نصية",
    };
  }

  // 检查 recognition
  if (!("recognition" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: recognition",
    };
  }
  if (typeof data.recognition !== "object" || data.recognition === null) {
    return {
      valid: false,
      error: "حقل recognition يجب أن يكون من نوع كائن",
    };
  }
  if (!("type" in data.recognition)) {
    return {
      valid: false,
      error: "حقل recognition يفتقر إلى الحقل المطلوب: type",
    };
  }
  if (!("param" in data.recognition)) {
    return {
      valid: false,
      error: "حقل recognition يفتقر إلى الحقل المطلوب: param",
    };
  }

  // 检查 action
  if (!("action" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: action",
    };
  }
  if (typeof data.action !== "object" || data.action === null) {
    return {
      valid: false,
      error: "حقل action يجب أن يكون من نوع كائن",
    };
  }
  if (!("type" in data.action)) {
    return {
      valid: false,
      error: "حقل action يفتقر إلى الحقل المطلوب: type",
    };
  }
  if (!("param" in data.action)) {
    return {
      valid: false,
      error: "حقل action يفتقر إلى الحقل المطلوب: param",
    };
  }

  return { valid: true, data };
}

/**
 * 验证 External 节点数据
 */
function validateExternalNodeData(data: any): ValidationResult {
  if (!("label" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: label",
    };
  }
  if (typeof data.label !== "string") {
    return {
      valid: false,
      error: "حقل label يجب أن يكون من نوع سلسلة نصية",
    };
  }

  return { valid: true, data };
}

/**
 * 验证 Anchor 节点数据
 */
function validateAnchorNodeData(data: any): ValidationResult {
  if (!("label" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: label",
    };
  }
  if (typeof data.label !== "string") {
    return {
      valid: false,
      error: "حقل label يجب أن يكون من نوع سلسلة نصية",
    };
  }

  return { valid: true, data };
}

/**
 * 验证 Sticker 节点数据
 */
function validateStickerNodeData(data: any): ValidationResult {
  if (!("label" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: label",
    };
  }
  if (typeof data.label !== "string") {
    return {
      valid: false,
      error: "حقل label يجب أن يكون من نوع سلسلة نصية",
    };
  }

  if (!("content" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: content",
    };
  }
  if (typeof data.content !== "string") {
    return {
      valid: false,
      error: "حقل content يجب أن يكون من نوع سلسلة نصية",
    };
  }

  if (!("color" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: color",
    };
  }
  if (typeof data.color !== "string") {
    return {
      valid: false,
      error: "字段 color 必须是字符串类型",
    };
  }

  const validColors = ["yellow", "green", "blue", "pink", "purple"];
  if (!validColors.includes(data.color)) {
    return {
      valid: false,
      error: `字段 color 必须是以下值之一: ${validColors.join(", ")}`,
    };
  }

  return { valid: true, data };
}

/**
 * 验证 Group 节点数据
 */
function validateGroupNodeData(data: any): ValidationResult {
  if (!("label" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: label",
    };
  }
  if (typeof data.label !== "string") {
    return {
      valid: false,
      error: "حقل label يجب أن يكون من نوع سلسلة نصية",
    };
  }

  if (!("color" in data)) {
    return {
      valid: false,
      error: "الحقل مطلوب مفقود: color",
    };
  }
  if (typeof data.color !== "string") {
    return {
      valid: false,
      error: "字段 color 必须是字符串类型",
    };
  }

  const validColors = ["blue", "green", "purple", "orange", "gray"];
  if (!validColors.includes(data.color)) {
    return {
      valid: false,
      error: `字段 color 必须是以下值之一: ${validColors.join(", ")}`,
    };
  }

  return { valid: true, data };
}

/**
 * 格式化 JSON 字符串
 * @param jsonString JSON 字符串
 * @param indent 缩进空格数
 * @returns 格式化后的 JSON 字符串
 */
export function formatNodeJson(jsonString: string, indent: number = 2): string {
  try {
    const data = JSON.parse(jsonString);
    return JSON.stringify(data, null, indent);
  } catch {
    return jsonString;
  }
}
