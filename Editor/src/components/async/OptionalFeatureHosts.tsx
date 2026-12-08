import { useConfigStore } from "@/stores/app/configStore";
import { useBusinessArchitectureStore } from "@/features/ai-harness/capabilities/business-architecture/store";

import { LazyFeature } from "./LazyFeature";

const loadAIHistoryFeature = () => import("./AIHistoryFeature");
const loadBusinessArchitecturePanel = () =>
  import("@/components/panels/main/BusinessArchitecturePanel");

interface OptionalFeatureHostsProps {
  allowAIHistory: boolean;
  allowBusinessArchitecture: boolean;
}

export function OptionalFeatureHosts({
  allowAIHistory,
  allowBusinessArchitecture,
}: OptionalFeatureHostsProps) {
  const showAIHistory = useConfigStore(
    (state) => state.status.showAIHistoryPanel,
  );
  const activeArchitectureDocument = useBusinessArchitectureStore(
    (state) => state.activeDocumentRunId,
  );

  return (
    <>
      {allowAIHistory && showAIHistory && (
        <LazyFeature
          loader={loadAIHistoryFeature}
          loadingLabel="يتم تحميل حزمة ميزة AI"
        />
      )}
      {allowBusinessArchitecture && activeArchitectureDocument && (
        <LazyFeature
          loader={loadBusinessArchitecturePanel}
          loadingLabel="يتم تحميل حزمة ميزة بنية التدفق"
        />
      )}
    </>
  );
}

