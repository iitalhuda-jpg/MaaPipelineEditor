import {
  recorderProtocol,
  resourceProtocol,
} from "@/services/server";
import { useFlowStore } from "@/stores/flow";
import { assignNodeOrders, useFileStore } from "@/stores/project/fileStore";
import { fitFlowView } from "@/stores/flow/utils/viewportUtils";
import { message } from "@/utils/ui/antdAppApi";
import { useRecorderStore } from "./store";
import { buildRecorderGraph } from "./graph";
import { layoutGraph } from "@/core/groupLayout";
import { useLocalFileStore } from "@/stores/project/localFileStore";
import { validateConfig } from "./types";

export function useRecorderActions() {
  const exclusive = async (operation: () => Promise<void>) => {
    if (useRecorderStore.getState().busy) return;
    useRecorderStore.getState().setBusy(true);
    try {
      await operation();
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error));
    } finally {
      useRecorderStore.getState().setBusy(false);
    }
  };
  const generate = () =>
    exclusive(async () => {
      const state = useRecorderStore.getState();
      if (state.steps.some((s) => s.suggestion === "pending"))
        throw new Error("لم يكتمل تحليل النصوص بعد، يرجى الانتظار أو تخطي التحليل");
      if (!state.steps.length) throw new Error("الرجاء تسجيل خطوة واحدة على الأقل");
      for (const step of state.steps) {
        const error = validateConfig(step.config);
        if (error) throw new Error(`${step.config.name}：${error}`);
      }
      const fileName = useFileStore.getState().currentFile.fileName;
      const rootPath = useLocalFileStore.getState().rootPath;
      const assets = state.steps
        .filter((s) => s.config.recognition === "TemplateMatch")
        .map((s) => ({ id: s.id, image: s.config.templateImage! }));
      let paths: Record<string, string> = {};
      if (assets.length) {
        throw new Error("الرجاء تحديد حزمة الموارد لحفظ القالب فيها");
        const response = await recorderProtocol.saveAssets(
          state.resourcePath,
          state.sessionId,
          assets,
        );
        if (!response.success || !response.paths)
          throw new Error(response.error || "فشل حفظ القالب");
        paths = response.paths;
      }
      if (
        useFileStore.getState().currentFile.fileName !== fileName ||
        useLocalFileStore.getState().rootPath !== rootPath
      )
        throw new Error(
          "تم تغيير الملف الحالي، يرجى إعادة إنشاء المسودة؛ القالب المحفوظ لا يزال محتفظ به في حزمة الموارد",
        );
      const flow = useFlowStore.getState();
      const graph = buildRecorderGraph(
        state.steps,
        paths,
        flow.nodes,
        flow.edges,
      );
      const nodes = await layoutGraph(graph.nodes, graph.edges);
      const edges = graph.edges;
      // Commit prior edits before adding the draft so one undo only removes this import.
      flow.saveHistory(0);
      await new Promise((resolve) => setTimeout(resolve, 0));
      const latestFlow = useFlowStore.getState();
      if (
        latestFlow.nodes !== flow.nodes ||
        latestFlow.edges !== flow.edges ||
        useFileStore.getState().currentFile.fileName !== fileName ||
        useLocalFileStore.getState().rootPath !== rootPath
      ) {
        throw new Error("تغير اللوحة أو المشروع، يرجى إعادة إنشاء المسودة");
      }
      assignNodeOrders(nodes.map((n) => n.id));
      flow.replace(
        [...flow.nodes.map((n) => ({ ...n, selected: false })), ...nodes],
        [...flow.edges.map((e) => ({ ...e, selected: false })), ...edges],
        { isFitView: false },
      );
      useFlowStore.getState().updateSelection(nodes, edges);
      fitFlowView(flow.instance, flow.viewport, { focusNodes: nodes });
      useRecorderStore.getState().reset();
      if (assets.length) resourceProtocol.requestRefreshResources();
      message.success(`تم إنشاء ${nodes.length} عقدة، يمكن الاستمرار في التحرير على اللوحة`);
    });
  return { generate };
}
