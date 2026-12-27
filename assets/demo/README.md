# MotionAGFormer-B video and pose data

[Watch the demonstrations](https://153724521.github.io/motionagformer-project-page/#demo-video) · [Sources, edits and licenses](CREDITS.txt) · [Supplementary experiments](experiments/README.md)

Open the [Playground](https://153724521.github.io/motionagformer-project-page/#playground). Choose **Import pose JSON** first, then **Link video** with the matching clip. Use the two download links below each demonstration to get the files. The three-panel MP4 has its own moving crop and cannot serve as the overlay input.

| Sequence | Rendered video | Import pose JSON | Link video | Frames at 25 fps |
|---|---|---|---|---:|
| Power jump | [Watch](videos/jump.mp4) | [jump.json](poses/jump.json) | [jump.mp4](clips/jump.mp4) | 123 |
| Drunken fist | [Watch](videos/wushu.mp4) | [wushu.json](poses/wushu.json) | [wushu.mp4](clips/wushu.mp4) | 230 |
| Golf swing | [Watch](videos/golf.mp4) | [golf.json](poses/golf.json) | [golf.mp4](clips/golf.mp4) | 237 |
| Somersault | [Watch](videos/flip.mp4) | [flip.json](poses/flip.json) | [flip.mp4](clips/flip.mp4) | 165 |

## 接入说明

- [manifest.json](manifest.json) 的路径相对清单所在目录。每个动作的 `frames` 是帧数。骨架按本项目 Demo 的 COCO 转换顺序编号，与现有 Playground 一致。连线见 `edges`。
- 每个姿态 JSON 的 `frames[i][j]` 是第 i 帧、第 j 个关节的三维坐标。导入时使用 [x, −y, −z] 适配 Playground 的向上 Y 轴，骨盆为原点，尺度是模型相对尺度。`pose2d[i][j]` 是配套片段的 [x, y, 热图响应]，像素原点在左上角。响应可能略高于 1。
- 帧号从 0 开始，取视频秒数乘 25 后向下取整并限制到有效范围。高尔夫保留原慢动作，空翻已半速。可先试纵跳，第 1 秒对应索引 25。
- YOLOv3 提供检测框，HRNet-W48 估计二维关键点。醉拳 4 帧和空翻 10 帧仅插值补框，所有帧仍由画面估计关节。空翻部分帧尝试多角度检测并映回。MotionAGFormer-B 使用 Human3.6M 预训练权重，重采样至 243 帧后推理并映回。结果为离线预测，视频没有三维真值。
- 转载片段请保留各自来源、署名、改动说明和许可。完整原片链接与截取区间见 [CREDITS.txt](CREDITS.txt)。
