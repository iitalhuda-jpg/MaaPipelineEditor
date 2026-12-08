import { NodeTypeEnum } from "../components/flow/nodes";

export interface NodeTemplateType {
  label: string;
  iconName: string;
  iconSize?: number;
  nodeType?: NodeTypeEnum;
  data?: () => any;
  isCustom?: boolean; // 是否为自定义模板
  createTime?: number; // 创建时间戳
}

export const nodeTemplates: NodeTemplateType[] = [
  {
    label: "عقدة فارغة",
    iconName: "icon-kongjiedian",
    iconSize: 32,
  },
  {
    label: "عقدة خارجية",
    iconName: "icon-xiaofangtongdao",
    iconSize: 24,
    nodeType: NodeTypeEnum.External,
  },
  {
    label: "عقدة إعادة التوجيه (Anchor)",
    iconName: "icon-ziyuan",
    iconSize: 24,
    nodeType: NodeTypeEnum.Anchor,
  },
  {
    label: "ملاحظة لاصقة",
    iconName: "icon-bianqian1",
    iconSize: 26,
    nodeType: NodeTypeEnum.Sticker,
  },
  {
    label: "صندوق المجموعة",
    iconName: "icon-kuangxuanzhong",
    iconSize: 26,
    nodeType: NodeTypeEnum.Group,
  },
  {
    label: "التعرف على النصوص",
    iconName: "icon-ocr",
    data: () => ({
      recognition: {
        type: "OCR",
        param: { expected: [""] },
      },
      action: {
        type: "Click",
        param: {},
      },
    }),
  },
  {
    label: "التعرف على الصور",
    iconName: "icon-tuxiang",
    data: () => ({
      recognition: {
        type: "TemplateMatch",
        param: { template: [""] },
      },
      action: {
        type: "Click",
        param: {},
      },
    }),
  },
  {
    label: "عقدة بدون تأخير",
    iconName: "icon-weizhihang",
    iconSize: 30,
    data: () => ({
      others: {
        pre_delay: 0,
        post_delay: 0,
      },
    }),
  },
  {
    label: "النقر المباشر",
    iconName: "icon-dianji",
    data: () => ({
      action: {
        type: "Click",
        param: { target: [0, 0, 0, 0] },
      },
    }),
  },
  {
    label: "Custom",
    iconName: "icon-daima",
    iconSize: 27,
    data: () => ({
      action: {
        type: "Custom",
        param: { custom_action: "", custom_action_param: "" },
      },
      others: {
        pre_delay: 0,
        post_delay: 0,
      },
    }),
  },
];
