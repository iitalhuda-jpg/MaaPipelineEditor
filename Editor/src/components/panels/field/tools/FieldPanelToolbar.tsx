import { message } from "@/utils/ui/antdAppApi";
import { memo, useCallback } from "react";
import { Tooltip } from "antd";
import IconFont from "../../../iconfonts";
import type {
  NodeType,
  PipelineNodeDataType,
} from "../../../../stores/flow/types";
import { NodeTypeEnum } from "../../../flow/nodes";
import {
  copyNodeName,
  saveNodeAsTemplate,
  copyNodeRecoJSON,
} from "../../../flow/nodes/utils/nodeOperations";
import { crossFileService } from "../../../../services/crossFileService";
import { isEmbedEnvironment } from "../../../../utils/embedBridge";
import { useEmbedStore } from "../../../../stores/embed/embedStore";

// 左侧工具栏
export const FieldPanelToolbarLeft = memo(
  ({
    currentNode,
    onEditJson,
  }: {
    currentNode: NodeType | null;
    onEditJson?: () => void;
  }) => {
    const showCopyRecoButton =
      currentNode && currentNode.type === NodeTypeEnum.Pipeline;

    const handleCopyNodeName = () => {
      const pureNodeName = currentNode?.data.label || "";
      const nodeType = currentNode?.type;
      copyNodeName(pureNodeName, nodeType);
    };

    const handleCopyRecoJSON = () => {
      if (!currentNode || currentNode.type !== NodeTypeEnum.Pipeline) {
        return;
      }
      copyNodeRecoJSON(currentNode.id);
    };

    const handleEditJson = () => {
      if (!currentNode) return;
      onEditJson?.();
    };

    return (
      <div style={{ display: "flex", gap: 8 }}>
        <Tooltip placement="top" title={"نسخ اسم العقدة"}>
          <IconFont
            className="icon-interactive"
            name="icon-xiaohongshubiaoti"
            size={24}
            onClick={handleCopyNodeName}
          />
        </Tooltip>
        {showCopyRecoButton && (
          <Tooltip placement="top" title="نسخ Reco JSON">
            <IconFont
              className="icon-interactive"
              name="icon-kapianshibie"
              size={23}
              onClick={handleCopyRecoJSON}
            />
          </Tooltip>
        )}
        {currentNode && (
          <Tooltip placement="top" title="تحرير JSON">
            <IconFont
              className="icon-interactive"
              name="icon-JSON"
              size={22}
              onClick={handleEditJson}
            />
          </Tooltip>
        )}
      </div>
    );
  },
);

// 右侧工具栏
export const FieldPanelToolbarRight = memo(
  ({
    currentNode,
    onDelete,
  }: {
    currentNode: NodeType | null;
    onDelete?: () => void;
  }) => {
    const isEmbed = isEmbedEnvironment();
    const hostNodeNavigation = useEmbedStore(
      (state) => state.capabilities.hostNodeNavigation,
    );
    const showPipelineButtons =
      currentNode && currentNode.type === NodeTypeEnum.Pipeline;

    // 跳转按钮
    const showNavigateButton =
      currentNode &&
      (currentNode.type === NodeTypeEnum.External ||
        (currentNode.type === NodeTypeEnum.Anchor && !isEmbed));
    const navigationEnabled = !isEmbed || hostNodeNavigation;
    const navigationTitle = navigationEnabled
      ? "الانتقال إلى العقدة الهدف"
      : "المضيف لم يُعلن عن قدرة التنقل بين العقد";

    const handleSaveTemplate = () => {
      if (!currentNode || currentNode.type !== NodeTypeEnum.Pipeline) {
        return;
      }
      saveNodeAsTemplate(
        currentNode.data.label,
        currentNode.data as PipelineNodeDataType,
      );
    };

    // 跳转到目标节点
    const handleNavigate = useCallback(async () => {
      if (
        !currentNode ||
        (currentNode.type !== NodeTypeEnum.External &&
          currentNode.type !== NodeTypeEnum.Anchor)
      ) {
        return;
      }

      const label = currentNode.data.label;
      if (!label) {
        message.warning("اسم العقدة فارغ");
        return;
      }

      const result = await crossFileService.navigateToNodeByName(label, {
        crossFile: true,
        excludeTypes: [NodeTypeEnum.External, NodeTypeEnum.Anchor],
      });

      if (result.success) {
        message.success(result.message);
      } else {
        message.warning(result.message);
      }
    }, [currentNode]);

    if (!showPipelineButtons && !showNavigateButton) {
      return null;
    }

    return (
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {showNavigateButton && (
          <Tooltip placement="top" title={navigationTitle}>
            <IconFont
              className={navigationEnabled ? "icon-interactive" : undefined}
              name="icon-qianjin"
              size={20}
              color={navigationEnabled ? undefined : "#999"}
              aria-label={navigationTitle}
              aria-disabled={!navigationEnabled}
              onClick={navigationEnabled ? handleNavigate : undefined}
            />
          </Tooltip>
        )}
        {showPipelineButtons && (
          <>
            <Tooltip placement="top" title="حفظ كقالب">
              <IconFont
                className="icon-interactive"
                name="icon-biaodanmoban"
                size={24}
                onClick={handleSaveTemplate}
              />
            </Tooltip>
            <Tooltip placement="top" title="حذف العقدة">
              <IconFont
                className="icon-interactive"
                name="icon-shanchu"
                size={19}
                color="#ff4a4a"
                onClick={onDelete}
              />
            </Tooltip>
          </>
        )}
      </div>
    );
  },
);
