import { message } from "@/utils/ui/antdAppApi";
import { memo, useMemo, useCallback } from "react";
import { Tooltip } from "antd";
import classNames from "classnames";
import IconFont from "../../iconfonts";
import { type IconNames } from "../../iconfonts";
import { useFlowStore } from "../../../stores/flow";
import { useFileStore } from "@/stores/project/fileStore";
import { isGroup } from "../../../core/layoutGeometry";
import { LayoutHelper, AlignmentEnum } from "../../../core/layout";
import { rerouteEdgesToNearestReplica } from "../../../core/parser/edgeRerouter";
import { saveNodesToImage } from "../../../utils/ui/snapper";
import { useEmbedMode } from "../../../hooks/useEmbedMode";
import { sendToParent } from "../../../utils/embedBridge";
import style from "../../../styles/panels/ToolPanel.module.less";

/**布局工具 */
interface LayoutToolType {
  label: string;
  iconName: string;
  iconSize?: number;
  iconColor?: string;
  disabled?: boolean;
  onClick: () => void;
  onDisabledClick?: () => void;
}

function LayoutPanel() {
  const debouncedSelectedNodes = useFlowStore(
    (state) => state.debouncedSelectedNodes,
  );
  const singleGroup =
    debouncedSelectedNodes.length === 1 &&
    isGroup(debouncedSelectedNodes[0]);
  const nodeCount = useFlowStore((state) => state.nodes.length);
  const currentFileName = useFileStore((state) => state.currentFile.fileName);
  const shiftNodes = useFlowStore((state) => state.shiftNodes);
  const resetEdgeControls = useFlowStore((state) => state.resetEdgeControls);

  // 嵌入模式权限控制
  const { isEmbed, isCapAllowed } = useEmbedMode();
  const allowAutoLayout = !isEmbed || isCapAllowed("allowAutoLayout");

  // 间距调整
  const createShiftTool = useCallback(
    (
      label: string,
      iconName: string,
      direction: "horizontal" | "vertical",
      delta: number,
    ): LayoutToolType => ({
      label,
      iconName,
      iconSize: 25,
      iconColor: "#487aaa",
      disabled: debouncedSelectedNodes.length === 1 || nodeCount === 0,
      onClick: () => {
        const targetIds =
          debouncedSelectedNodes.length > 0
            ? debouncedSelectedNodes.map((n) => n.id)
            : undefined;
        shiftNodes(direction, delta, targetIds);
      },
      onDisabledClick: () => message.info("يرجى تحديد عقدتين أو أكثر على نفس المستوى، أو إلغاء التحديد لضبط المسافة العليا"),
    }),
    [debouncedSelectedNodes, nodeCount, shiftNodes],
  );

  const layoutTools = useMemo<LayoutToolType[]>(() => {
    return [
      {
        label: "محاذاة في المنتصف",
        iconName: "icon-jurassic_horizalign-center",
        iconSize: 30,
        disabled: debouncedSelectedNodes.length < 2,
        onClick: () =>
          LayoutHelper.align(
            AlignmentEnum.Center,
            debouncedSelectedNodes as any,
          ),
        onDisabledClick: () =>
          message.error("يرجى تحديد عقدتين أو أكثر لإجراء المحاذاة"),
      },
      {
        label: "محاذاة للأعلى",
        iconName: "icon-jurassic_verticalalign-top",
        iconSize: 30,
        disabled: debouncedSelectedNodes.length < 2,
        onClick: () =>
          LayoutHelper.align(AlignmentEnum.Top, debouncedSelectedNodes as any),
        onDisabledClick: () =>
          message.error("يرجى تحديد عقدتين أو أكثر لإجراء المحاذاة"),
      },
      {
        label: "محاذاة للأسفل",
        iconName: "icon-jurassic_verticalalign-bottom",
        iconSize: 30,
        disabled: debouncedSelectedNodes.length < 2,
        onClick: () =>
          LayoutHelper.align(
            AlignmentEnum.Bottom,
            debouncedSelectedNodes as any,
          ),
        onDisabledClick: () =>
          message.error("يرجى تحديد عقدتين أو أكثر لإجراء المحاذاة"),
      },
      createShiftTool("تقليل المسافة الأفقية", "icon-shuipingsuoxiao", "horizontal", -5),
      createShiftTool("زيادة المسافة الأفقية", "icon-shuipingfangda", "horizontal", 5),
      createShiftTool("تقليل المسافة العمودية", "icon-chuizhisuoxiao", "vertical", -5),
      createShiftTool("زيادة المسافة العمودية", "icon-chuizhifangda", "vertical", 5),
      {
        label: "استعادة مسار الوصلات",
        iconName: "icon-connecting_line",
        iconSize: 24,
        onClick: () => {
          const { nodes, edges, setEdges, saveHistory } =
            useFlowStore.getState();
          const rerouted = rerouteEdgesToNearestReplica(nodes, edges);
          setEdges(rerouted);
          saveHistory(0, {
            category: "edge",
            action: "update",
            description: "استعادة مسار الوصلات",
            targetIds: rerouted.map((edge) => edge.id),
          });
          resetEdgeControls();
          message.success("تمت استعادة مسار الوصلات");
        },
      },
      {
        label: singleGroup
          ? "تخطيط تلقائي داخل المجموعة"
          : debouncedSelectedNodes.length >= 2
            ? "تخطيط تلقائي محلي"
            : "تخطيط تلقائي",
        iconName: "icon-liuchengtu",
        iconSize: 30,
        disabled:
          !allowAutoLayout ||
          (debouncedSelectedNodes.length === 1 && !singleGroup) ||
          nodeCount === 0,
        onClick: () => {
          if (!allowAutoLayout) {
            sendToParent("mpe:error", {
              code: "capability_denied",
              message: "البيئة الحالية تمنع التخطيط التلقائي",
            });
            return;
          }
          if (debouncedSelectedNodes.length > 0) {
            void LayoutHelper.autoPartial(debouncedSelectedNodes as any);
          } else {
            void LayoutHelper.auto(true);
          }
        },
        onDisabledClick: () => {
          if (!allowAutoLayout) {
            sendToParent("mpe:error", {
              code: "capability_denied",
              message: "البيئة الحالية تمنع التخطيط التلقائي",
            });
          } else {
            message.error("يرجى تحديد مجموعة واحدة أو عقدتين أو أكثر على نفس المستوى للتنسيق");
          }
        },
      },
      {
        label: "حفظ التخطيط كصورة",
        iconName: "icon-guangquan",
        iconSize: 24,
        disabled: nodeCount === 0,
        onClick: () => {
          saveNodesToImage(
            debouncedSelectedNodes as any,
            useFlowStore.getState().nodes as any,
            currentFileName,
          );
        },
        onDisabledClick: () => message.error("لا توجد عقد للحفظ"),
      },
    ];
  }, [
    allowAutoLayout,
    currentFileName,
    createShiftTool,
    debouncedSelectedNodes,
    nodeCount,
    singleGroup,
    resetEdgeControls,
  ]);

  // 生成
  const tools = layoutTools.map((item, index) => {
    return (
      <div key={item.label} className={style.group}>
        <li className={style.item}>
          <Tooltip placement="top" title={item.label}>
            <IconFont
              style={{ opacity: item.disabled ? 0.2 : 1 }}
              className={style.icon}
              name={item.iconName as IconNames}
              size={item.iconSize ?? 24}
              {...(item.iconColor ? { color: item.iconColor } : {})}
              onClick={() => {
                if (item.disabled) {
                  item.onDisabledClick?.();
                  return;
                }
                item.onClick?.();
              }}
            />
          </Tooltip>
        </li>
        {index < layoutTools.length - 1 && (
          <div className={style.devider}>
            <div></div>
          </div>
        )}
      </div>
    );
  });

  // 渲染
  const panelClass = useMemo(
    () => classNames(style.panel, style["h-panel"], style["layout-panel"]),
    [],
  );
  return (
    <ul className={panelClass} data-panel-role="layout">
      {tools}
    </ul>
  );
}

export default memo(LayoutPanel);
