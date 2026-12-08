import style from "../../../styles/panels/FileConfigPanel.module.less";

import { memo, useCallback, useMemo } from "react";
import { Popover, Input } from "antd";
import classNames from "classnames";
import IconFont from "../../iconfonts";

import { useConfigStore } from "@/stores/app/configStore";
import { useControlledPanelOccupancy } from "../../../hooks/useControlledPanelOccupancy";
import { useFileStore } from "@/stores/project/fileStore";
import { checkRepeatNodeLabelList } from "../../../stores/flow";

function FileConfigPanel() {
  const showFileConfigPanel = useConfigStore(
    (state) => state.status.showFileConfigPanel,
  );
  const setStatus = useConfigStore((state) => state.setStatus);
  const closePanel = useCallback(
    () => setStatus("showFileConfigPanel", false),
    [setStatus],
  );
  const panelOpen = useControlledPanelOccupancy(
    "fileConfig",
    showFileConfigPanel,
    closePanel,
  );
  const fileConfig = useFileStore((state) => state.currentFile.config);
  const setFileConfig = useFileStore((state) => state.setFileConfig);

  const panelClass = useMemo(
    () =>
      classNames({
        "panel-base": true,
        [style.panel]: true,
        "panel-show": panelOpen,
      }),
    [panelOpen],
  );

  return (
    <div className={panelClass}>
      <div className={classNames("header", style.header)}>
        <div className="title">إعدادات الملف</div>
        <div className={style.right}>
          <IconFont
            className="icon-interactive"
            name="icon-dituweizhixinxi_chahao"
            size={20}
            onClick={closePanel}
          />
        </div>
      </div>
      <div className={style.list}>
        {/* 节点前缀 */}
        <div className={style.item}>
          <div className={style.key}>
            <Popover
              placement="bottomLeft"
              title={"بادئة العقدة"}
              content="إضافة بادئة إلى جميع أسماء العقد، تُربط بالاسم باستخدام _ لمنع تكرار أسماء العقد بين الملفات"
            >
              <span>بادئة العقدة</span>
            </Popover>
          </div>
          <Input
            className={style.value}
            style={{ maxWidth: 160 }}
            value={fileConfig.prefix}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setFileConfig("prefix", e.target.value);
              checkRepeatNodeLabelList();
            }}
          />
        </div>
        {/* 文件路径 */}
        <div className={style.item}>
          <div className={style.key}>
            <Popover
              placement="bottomLeft"
              title={"مسار الملف"}
              content="المسار الكامل لملف JSON المحلي، ويُستخدم لتحديد الملف عند التواصل مع الخدمة المحلية. إذا تُرك فارغًا فلن تعمل ميزة التواصل المحلي. مثال: D:/path/to/your/pipeline.json"
            >
              <span>مسار الملف</span>
            </Popover>
          </div>
          <Input
            className={style.value}
            style={{ maxWidth: 160 }}
            value={fileConfig.filePath || ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setFileConfig("filePath", e.target.value);
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default memo(FileConfigPanel);
