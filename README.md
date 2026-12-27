# MotionAGFormer — Unofficial Reproduction & Interactive Project Page

Course-project companion page for **MotionAGFormer: Enhancing 3D Human Pose Estimation with a Transformer-GCNFormer Network** (Mehraban et al., WACV 2024).

- **Live site (GitHub Pages):** https://153724521.github.io/motionagformer-project-page/
- **Original paper:** https://openaccess.thecvf.com/content/WACV2024/html/Mehraban_MotionAGFormer_Enhancing_3D_Human_Pose_Estimation_With_a_Transformer-GCNFormer_Network_WACV_2024_paper.html
- **Official code:** https://github.com/TaatiTeam/MotionAGFormer
- **Update log:** see [`CHANGELOG.md`](./CHANGELOG.md) (updated with every pushed batch).

## Demo videos and supplementary experiments

[Watch four examples](https://153724521.github.io/motionagformer-project-page/#demo-video) · [Video credits](assets/demo/CREDITS.txt) · [Data guide](assets/demo/README.md) · [Supplementary results](assets/demo/experiments/README.md)

Download a pose JSON and its matching clip below a video. In the Playground, choose **Import pose JSON**, then **Link video**. The supplementary checkpoint comparisons are separate from the official-model reproduction charts.

## Local preview

`index.html` is a pure static page. Serve this folder with any static server (recommended so relative assets load cleanly):

```bash
python -m http.server 8000
# then open http://localhost:8000
```

KaTeX 0.19.2 is vendored under `vendor/katex/` so equations render offline.

## Collaboration boundaries

- **Demo Video (`#demo-video`)** and **Interactive Playground (`#playground`)** are owned by teammates. Do not edit their inner markup, mount element IDs (`#demo-video-mount`, `#playground-canvas-mount`, `#playground-controls-mount`), or their scripts from unrelated PRs/branches.
- Reproduction & robustness charts in `#group-reproduction` report **only results of the unmodified official paper model** (pretrained checkpoint and standard `train.py` from-scratch run). Self-designed model modifications are intentionally excluded.

## 🚀 Interactive Demo

[🌐 Project Page](https://153724521.github.io/motionagformer-project-page/) |
[🎮 Interactive Playground](https://153724521.github.io/motionagformer-project-page/#playground) |
[📄 Paper](https://arxiv.org/abs/2310.16288)
