---
published: 2026-12-02T23:45:00+08:00
pinned: false
gallery: false
mood: material-symbols:sentiment-excited-outline-rounded
tags: [ComfyUI, AI绘画, Krea2]
images:
  - src: https://img.eirayun.top/2026/12/1796226445.png
    alt: 银发少女坐在阳台藤椅上画速写，阳光透过花叶洒下斑驳光影
  - src: https://img.eirayun.top/2026/12/1796222235.png
    alt: 魔法少女躺在起伏草地上，阳光穿过树叶形成斑驳光影的壁纸样片
---

折腾了一天，终于把 ComfyUI + Krea2 的本地工作流跑顺了，记录一下体验。

最大的感受是 GGUF 量化模型确实救了 16GB 内存的 MacBook Air M4——换成 FP16 根本不敢想，Krea 2 Turbo Q4_K_M 配上 Qwen3-VL-4B FP8 的文本编码器居然能完整跑下来,感谢[Bambushu/krea2-turbo-mac](https://github.com/Bambushu/krea2-turbo-mac.git)。

