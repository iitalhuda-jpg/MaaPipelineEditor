import { Component, type ErrorInfo, type ReactNode } from "react";
import { Alert, Button } from "antd";
import { ReloadOutlined } from "@ant-design/icons";

import style from "../../../styles/panels/AIHistoryPanel.module.less";

interface AIHarnessErrorBoundaryProps {
  children: ReactNode;
}

interface AIHarnessErrorBoundaryState {
  error?: Error;
}

export class AIHarnessErrorBoundary extends Component<
  AIHarnessErrorBoundaryProps,
  AIHarnessErrorBoundaryState
> {
  state: AIHarnessErrorBoundaryState = {};

  static getDerivedStateFromError(error: Error): AIHarnessErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("MPE Harness 对话渲染失败:", error, errorInfo);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className={style.renderError}>
        <Alert
          type="error"
          showIcon
          title="فشل عرض محتوى المحادثة"
          description="لم يتأثر اللوح. يمكنك إعادة تحميل منطقة المحادثة، أو إغلاق اللوحة ومتابعة التحرير."
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              onClick={() => this.setState({ error: undefined })}
            >
              重新加载
            </Button>
          }
        />
      </div>
    );
  }
}
