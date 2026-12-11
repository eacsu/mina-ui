# Mina UI 产品约定

Mina UI 面向维护多个 React 工作台的前端开发者。开发者能在展厅中用鼠标、键盘或触屏验证一个组件，然后从同一个公开入口把它接入业务项目。设计评审可以直接切换白垣与苍渊，在一张实际可操作的页面中检查多个组件组合后的视觉分量。

首版交付 Web 组件包和中文展厅。资源目录使用内存样本演示对象选择、搜索、收藏与详情之间的状态关系。业务数据、路由、权限和跨会话业务状态由宿主应用提供。

## 设计参照

- 全局导航与列表参照 [KohakuHub 模型发现](https://www.figma.com/design/rEf8Cq1VOGDWwBfYflOspn/?node-id=186-12612)。顶栏融入画布，活动链接用短线定位。
- 工作区参照 [Mina 观测工作台](https://www.figma.com/design/ipSZImft4DhXLzvSNAB4Cg/?node-id=8082-1014)。主对象获得稳定空间，局部上下文服务于当前操作。
- 卡片参照 [Mina W&B 项目工作台](https://www.figma.com/design/yhGebxKa052rVX5DffbCkv/?node-id=28-560)。独立内容可以有轻边界，普通分组优先使用对齐与间距。
- 临时面板参照 [Audio Harness 构建页](https://www.figma.com/design/qBnI3bpm5ULOfoy2ZZrJIC/?node-id=428-12995)。检查器贴近所选对象，底色与工作面保持连续，按需使用局部虚化。

新增共享组件时，先在「组件」页验证单独的交互与两套主题，再在「工作台示例」检查它和其他控件组合后的边界、字重和焦点顺序。
