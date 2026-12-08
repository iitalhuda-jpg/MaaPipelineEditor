import { memo } from "react";
import type { EditorProps } from "@monaco-editor/react";

import { LazyFeature } from "@/components/async/LazyFeature";

const loadMonacoEditor = () => import("./MonacoEditorFeature");

export const MfwJsonEditor = memo((props: EditorProps) => {
  return (
    <LazyFeature
      loader={loadMonacoEditor}
      loadingLabel="يتم تحميل حزمة ميزة محرر JSON"
      componentProps={props}
      mode="inline"
    />
  );
});

export default MfwJsonEditor;
