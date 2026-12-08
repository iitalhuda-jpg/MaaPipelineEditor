import { message } from "@/utils/ui/antdAppApi";

import { isEmbedEnvironment } from "../../utils/embedBridge";
import type { ReactNode } from "react";
import { LayoutHelper, AlignmentEnum } from "../../core/layout";
import { flowToPipeline } from "../../core/parser";
import { useClipboardStore } from "@/stores/flow/clipboardStore";
import { useFlowStore, type EdgeType, type NodeType } from "../../stores/flow";
import { ClipboardHelper } from "../../utils/ui/clipboard";
import { NodeTypeEnum } from "./nodes";

export interface SelectionContextMenuSelection {
  selectedNodes: NodeType[];
  selectedEdges: EdgeType[];
}

export interface SelectionContextMenuItem {
  key: string;
  label: string;
  icon: ReactNode | string;
  iconSize?: number;
  onClick: (selection: SelectionContextMenuSelection) => void | Promise<void>;
  disabled?: boolean | ((selection: SelectionContextMenuSelection) => boolean);
  visible?: (selection: SelectionContextMenuSelection) => boolean;
  danger?: boolean;
}

export interface SelectionContextMenuSubItem {
  key: string;
  label: string;
  onClick: (selection: SelectionContextMenuSelection) => void | Promise<void>;
  disabled?: boolean | ((selection: SelectionContextMenuSelection) => boolean);
}

export interface SelectionContextMenuWithChildren {
  key: string;
  label: string;
  icon: ReactNode | string;
  iconSize?: number;
  children: SelectionContextMenuSubItem[];
  visible?: (selection: SelectionContextMenuSelection) => boolean;
}

export interface SelectionContextMenuDivider {
  type: "divider";
  key: string;
}

export type SelectionContextMenuConfig =
  | SelectionContextMenuItem
  | SelectionContextMenuDivider
  | SelectionContextMenuWithChildren;

function getSelectionRelatedEdges(
  selection: SelectionContextMenuSelection,
): EdgeType[] {
  const { edges } = useFlowStore.getState();
  const selectedNodeIds = new Set(
    selection.selectedNodes.map((node) => node.id),
  );
  const relatedEdges = new Map(
    selection.selectedEdges.map((edge) => [edge.id, edge]),
  );

  if (selectedNodeIds.size === 0) {
    return Array.from(relatedEdges.values());
  }

  edges.forEach((edge) => {
    if (selectedNodeIds.has(edge.source) && selectedNodeIds.has(edge.target)) {
      relatedEdges.set(edge.id, edge);
    }
  });

  return Array.from(relatedEdges.values());
}

function getSelectionConnectedEdges(
  selection: SelectionContextMenuSelection,
): EdgeType[] {
  const { edges } = useFlowStore.getState();
  const selectedNodeIds = new Set(
    selection.selectedNodes.map((node) => node.id),
  );
  const connectedEdges = new Map(
    selection.selectedEdges.map((edge) => [edge.id, edge]),
  );

  if (selectedNodeIds.size === 0) {
    return Array.from(connectedEdges.values());
  }

  edges.forEach((edge) => {
    if (selectedNodeIds.has(edge.source) || selectedNodeIds.has(edge.target)) {
      connectedEdges.set(edge.id, edge);
    }
  });

  return Array.from(connectedEdges.values());
}

function hasSelectedNodes(selection: SelectionContextMenuSelection): boolean {
  return selection.selectedNodes.length > 0;
}

function hasMultiSelectedNodes(
  selection: SelectionContextMenuSelection,
): boolean {
  return selection.selectedNodes.length >= 2;
}

function hasGroupNodes(selection: SelectionContextMenuSelection): boolean {
  return selection.selectedNodes.some(
    (node) => node.type === NodeTypeEnum.Group,
  );
}

function hasNonGroupNodes(selection: SelectionContextMenuSelection): boolean {
  return selection.selectedNodes.some(
    (node) => node.type !== NodeTypeEnum.Group,
  );
}

function hasGroupedNodes(selection: SelectionContextMenuSelection): boolean {
  return selection.selectedNodes.some(
    (node) =>
      node.type !== NodeTypeEnum.Group && Boolean((node as any).parentId),
  );
}

async function handleCopySelection(
  selection: SelectionContextMenuSelection,
): Promise<void> {
  if (!hasSelectedNodes(selection)) {
    message.error("لم يتم تحديد عقدة");
    return;
  }

  await useClipboardStore
    .getState()
    .copy(selection.selectedNodes, getSelectionRelatedEdges(selection));
}

async function handleDuplicateSelection(
  selection: SelectionContextMenuSelection,
): Promise<void> {
  if (!hasSelectedNodes(selection)) {
    message.error("لم يتم تحديد عقدة");
    return;
  }

  await useFlowStore
    .getState()
    .paste(selection.selectedNodes, getSelectionRelatedEdges(selection));
  message.success("تم إنشاء النسخة");
}

async function handleDeleteSelection(
  selection: SelectionContextMenuSelection,
): Promise<void> {
  const { selectedNodes, selectedEdges } = selection;
  if (selectedNodes.length === 0 && selectedEdges.length === 0) {
    return;
  }

  const { instance, edges, updateEdges, updateNodes } = useFlowStore.getState();
  if (instance) {
    await instance.deleteElements({
      nodes: selectedNodes,
      edges: selectedEdges,
    });
    return;
  }

  const edgeIds = new Set(selectedEdges.map((edge) => edge.id));
  const selectedNodeIds = new Set(selectedNodes.map((node) => node.id));

  edges.forEach((edge) => {
    if (selectedNodeIds.has(edge.source) || selectedNodeIds.has(edge.target)) {
      edgeIds.add(edge.id);
    }
  });

  if (edgeIds.size > 0) {
    updateEdges(
      Array.from(edgeIds, (id) => ({
        id,
        type: "remove" as const,
      })),
    );
  }

  if (selectedNodes.length > 0) {
    updateNodes(
      selectedNodes.map((node) => ({
        id: node.id,
        type: "remove" as const,
      })),
    );
  }
}

function handlePartialExport(selection: SelectionContextMenuSelection): void {
  if (!hasSelectedNodes(selection)) {
    message.error("لم يتم تحديد عقدة");
    return;
  }

  const exported = flowToPipeline({
    nodes: selection.selectedNodes,
    edges: getSelectionRelatedEdges(selection),
  });

  if (Object.keys(exported).length === 0) {
    return;
  }

  void ClipboardHelper.write(exported, {
      successMsg: "تم تصدير المحتوى المحدد إلى الحافظة",
  });
}

function handleAlignSelection(
  direction: AlignmentEnum,
  selection: SelectionContextMenuSelection,
): void {
  if (!hasMultiSelectedNodes(selection)) {
    message.error("يرجى تحديد عقدتين على الأقل");
    return;
  }

  LayoutHelper.align(direction, selection.selectedNodes);
}

function handleShiftSelection(
  direction: "horizontal" | "vertical",
  delta: number,
  selection: SelectionContextMenuSelection,
): void {
  if (!hasMultiSelectedNodes(selection)) {
    message.error("يرجى تحديد عقدتين على الأقل");
    return;
  }

  useFlowStore.getState().shiftNodes(
    direction,
    delta,
    selection.selectedNodes.map((node) => node.id),
  );
}

function handleCreateGroup(selection: SelectionContextMenuSelection): void {
  if (!hasNonGroupNodes(selection)) {
    message.error("لم يتم تحديد عقد قابلة للتجميع");
    return;
  }

  useFlowStore.getState().groupSelectedNodes();
  message.success("تم إنشاء المجموعة");
}

function handleDetachSelectionFromGroup(
  selection: SelectionContextMenuSelection,
): void {
  const nodeIds = selection.selectedNodes
    .filter(
      (node) =>
        node.type !== NodeTypeEnum.Group && Boolean((node as any).parentId),
    )
    .map((node) => node.id);

  if (nodeIds.length === 0) {
    message.error("العقد المحددة ليست ضمن مجموعة");
    return;
  }

  const { detachNodeFromGroup } = useFlowStore.getState();
  nodeIds.forEach((nodeId) => detachNodeFromGroup(nodeId));
  message.success("تم نقل العقد خارج المجموعة");
}

function handleUngroupSelection(
  selection: SelectionContextMenuSelection,
): void {
  const groupIds = selection.selectedNodes
    .filter((node) => node.type === NodeTypeEnum.Group)
    .map((node) => node.id);

  if (groupIds.length === 0) {
    message.error("لم يتم تحديد مجموعة");
    return;
  }

  const { ungroupNodes } = useFlowStore.getState();
  groupIds.forEach((groupId) => ungroupNodes(groupId));
  message.success("تم فك المجموعات المحددة");
}

function handleAutoLayoutSelection(
  selection: SelectionContextMenuSelection,
): void {
  if (!hasMultiSelectedNodes(selection)) {
    message.error("يرجى تحديد عقدتين على الأقل");
    return;
  }

  void LayoutHelper.autoPartial(selection.selectedNodes);
}

function handleResetEdgeControls(
  selection: SelectionContextMenuSelection,
): void {
  const targetEdgeIds = getSelectionConnectedEdges(selection).map(
    (edge) => edge.id,
  );

  if (targetEdgeIds.length === 0) {
    message.error("لم يتم تحديد وصلات قابلة للاستعادة");
    return;
  }

  useFlowStore.getState().resetEdgeControls(targetEdgeIds);
  message.success("تمت استعادة مسار الوصلات المحددة");
}

export function getSelectionContextMenuConfig(
  selection: SelectionContextMenuSelection,
): SelectionContextMenuConfig[] {
  const hasSelection =
    selection.selectedNodes.length > 0 || selection.selectedEdges.length > 0;

  return [
    {
      key: "copy-selection",
      label: "نسخ",
      icon: "icon-a-copyfubenfuzhi",
      iconSize: 16,
      onClick: handleCopySelection,
      disabled: (selection) => !hasSelectedNodes(selection),
    },
    {
      key: "duplicate-selection",
      label: "إنشاء نسخة",
      icon: "icon-beifen",
      iconSize: 16,
      onClick: handleDuplicateSelection,
      disabled: (selection) => !hasSelectedNodes(selection),
    },
    {
      key: "partial-export-selection",
      label: "تصدير جزئي",
      icon: "icon-daoru",
      iconSize: 16,
      onClick: handlePartialExport,
      visible: () => !isEmbedEnvironment(),
      disabled: (selection) => !hasSelectedNodes(selection),
    },
    {
      type: "divider",
      key: "divider-layout",
    },
    {
      key: "align-selection",
      label: "محاذاة",
      icon: "icon-jurassic_horizalign-center",
      iconSize: 16,
      children: [
        {
          key: "align-left",
          label: "محاذاة لليسار",
          onClick: (selection) =>
            handleAlignSelection(AlignmentEnum.Left, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "align-center",
          label: "توسيط أفقي",
          onClick: (selection) =>
            handleAlignSelection(AlignmentEnum.Center, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "align-right",
          label: "محاذاة لليمين",
          onClick: (selection) =>
            handleAlignSelection(AlignmentEnum.Right, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "align-top",
          label: "محاذاة للأعلى",
          onClick: (selection) =>
            handleAlignSelection(AlignmentEnum.Top, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "align-middle",
          label: "توسيط عمودي",
          onClick: (selection) =>
            handleAlignSelection(AlignmentEnum.Middle, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "align-bottom",
          label: "محاذاة للأسفل",
          onClick: (selection) =>
            handleAlignSelection(AlignmentEnum.Bottom, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
      ],
      visible: (selection) => selection.selectedNodes.length > 0,
    },
    {
      key: "spacing-selection",
      label: "المسافات",
      icon: "icon-jurassic_HorFensan-align",
      iconSize: 16,
      children: [
        {
          key: "spacing-horizontal-decrease",
          label: "تقليل المسافة الأفقية",
          onClick: (selection) =>
            handleShiftSelection("horizontal", -5, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "spacing-horizontal-increase",
          label: "زيادة المسافة الأفقية",
          onClick: (selection) =>
            handleShiftSelection("horizontal", 5, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "spacing-vertical-decrease",
          label: "تقليل المسافة العمودية",
          onClick: (selection) =>
            handleShiftSelection("vertical", -5, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
        {
          key: "spacing-vertical-increase",
          label: "زيادة المسافة العمودية",
          onClick: (selection) =>
            handleShiftSelection("vertical", 5, selection),
          disabled: (selection) => !hasMultiSelectedNodes(selection),
        },
      ],
      visible: (selection) => selection.selectedNodes.length > 0,
    },
    {
      key: "auto-layout-selection",
      label: "تخطيط تلقائي محلي",
      icon: "icon-liuchengtu",
      iconSize: 16,
      onClick: handleAutoLayoutSelection,
      disabled: (selection) => !hasMultiSelectedNodes(selection),
      visible: (selection) => selection.selectedNodes.length > 0,
    },
    {
      key: "reset-edge-controls",
      label: "استعادة مسار الوصلات",
      icon: "icon-connecting_line",
      iconSize: 16,
      onClick: handleResetEdgeControls,
      disabled: (selection) =>
        getSelectionConnectedEdges(selection).length === 0,
    },
    {
      key: "group-selection",
      label: "تجميع",
      icon: "icon-kuangxuanzhong",
      iconSize: 16,
      children: [
        {
          key: "create-group",
          label: "إنشاء مجموعة",
          onClick: handleCreateGroup,
          disabled: (selection) => !hasNonGroupNodes(selection),
        },
        {
          key: "detach-from-group",
          label: "نقل خارج المجموعة الحالية",
          onClick: handleDetachSelectionFromGroup,
          disabled: (selection) => !hasGroupedNodes(selection),
        },
        {
          key: "ungroup-selection",
          label: "فك المجموعات المحددة",
          onClick: handleUngroupSelection,
          disabled: (selection) => !hasGroupNodes(selection),
        },
      ],
      visible: (selection) => selection.selectedNodes.length > 0,
    },
    {
      type: "divider",
      key: "divider-delete",
    },
    {
      key: "delete-selection",
      label: "حذف",
      icon: "icon-shanchu",
      iconSize: 16,
      onClick: handleDeleteSelection,
      disabled: () => !hasSelection,
      danger: true,
    },
  ];
}
