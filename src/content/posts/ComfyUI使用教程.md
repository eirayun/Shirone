---
title: ComfyUI + Krea2 安装使用教程
published: 2026-12-02
description: "在 MacBook Air M4 16GB 上用 ComfyUI 搭配 Krea 2 Turbo GGUF 生成动漫壁纸。"

category: 教程
tags: [ComfyUI, AI绘画]

gallery: false
pinned: false
draft: false
alias: d2026120201
---

用本地设备生成一张能当壁纸的动漫插画，难点往往不在「点一下生成」，而在模型放哪、LoRA 怎么配、提示词怎么写，以及生成之后如何放大到合适的分辨率。这篇就把整套流程走一遍：在 MacBook Air M4（16GB 统一内存）上，用 ComfyUI 和 Krea 2 Turbo 的 GGUF 量化模型，从零生成一张 2560 × 1664 的横向壁纸。

先看一眼完整的工作流，后面各节都是围绕这张图里的节点展开的：

![ComfyUI + Krea 2 Turbo 完整工作流：从模型配置、LoRA 与采样、提示词，到画布缩放和解码保存的五个区域](https://img.eirayun.top/2026/12/1796222954.png)

工作流分成五个区域，正好对应下文的四个配置步骤和最后的生成环节：

| 区域 | 做什么 | 对应章节 |
| :--- | :--- | :--- |
| ① 模型配置 | 加载 Krea 2 Turbo GGUF 主模型、Qwen3-VL-4B 文本编码器与 Qwen Image VAE | 第三节 |
| ② LoRA 与采样 | 按顺序加载五个 LoRA，设置采样器、步数与 CFG | 第三节、第五节 |
| ③ 提示词 | 正向提示词描述画面主体、草地光影与氛围 | 第四节 |
| ④ 画布与缩放 | 基础画幅 1280 × 832，再放大 2 倍 | 第五节、第六节 |
| ⑤ 解码与保存 | VAE Decode 后用 2x-AnimeSharpV2 放大并保存 PNG | 第六节 |

## 一、配置要求与性能预期

Krea 2 Turbo 使用 GGUF 量化模型，能在一定程度上降低本地运行的资源占用。但模型加载、文本编码、图像采样和高清放大仍然要消耗不少内存与计算资源，先把预期弄清楚，后面才不会觉得「卡住了」。

### 1. 本机配置

| 配置项目 | 本机配置 |
| :--- | :--- |
| 设备 | MacBook Air |
| 芯片 | Apple M4 |
| 统一内存 | 16GB |
| 操作系统 | macOS |
| 主模型 | Krea 2 Turbo Q4_K_M GGUF |
| 基础生成尺寸 | 1280 × 832 |
| Batch Size | 1 |

这套配置面向 Apple Silicon Mac。其他平台也可以参考模型目录和工作流配置，只是安装方式和运行性能会有所不同。

### 2. 实际生成速度

在上述配置下，生成一张图片（含采样与放大）实际耗时约 **15 分钟**。这只是本机测试结果，不是固定速度——模型加载状态、系统内存占用、采样参数、工作流节点和 ComfyUI 运行环境都会影响耗时。如果需要多生成几张筛选，记得预留充足时间。

### 3. 几点使用建议

- 建议使用 16GB 或更高统一内存的 Apple Silicon Mac。
- 运行前关闭不必要的应用，减少内存压力。
- 首次运行需要加载模型，等待时间会更长。
- 如果出现内存不足或生成失败，先降低画质。
- Batch Size 保持为 1，一次运行即可完成生成与放大，不要中途打断。

## 二、安装 ComfyUI 与必要节点

ComfyUI 是一款基于节点的 AI 图像生成工具。它把模型加载、提示词编码、采样和图像处理拆成独立节点，再用连线组成完整工作流——这也是为什么前面的配置图看起来像一张流程图。

### 1. 下载并安装 Desktop 版

打开 [ComfyUI Desktop 下载页](https://www.comfy.org/download)，选择 macOS Apple Silicon 版本。下载后打开安装包，把 ComfyUI 拖进 Applications 文件夹。

### 2. 首次启动与本地环境

打开 ComfyUI Desktop，创建一个新的安装实例。首次启动需要下载运行环境和相关依赖，等待安装完成即可，之后点击启动按钮进入 ComfyUI。对 Mac 用户来说，建议优先用官方 Desktop 版，避免手动配置 Python、PyTorch 这些运行环境。

### 3. 安装自定义节点

官方 Krea 2 ComfyUI 工作流提供 FP8 等模型，但对于 16GB Mac，直接运行官方 FP8 工作流仍然可能内存不足。社区已经制作了专门适配 Apple Silicon 16GB 的 GGUF 量化工作流，使用 Q4_K_M 模型。在 ComfyUI 中按下面的顺序操作：

1. 打开 **Manager**。
2. 选择 **Custom Nodes**（自定义节点管理器）。
3. 搜索 `ComfyUI-GGUF`。
4. 安装作者 **city96** 的版本。
5. 重启 ComfyUI，让新节点生效。

官方节点仓库：[ComfyUI-GGUF](https://github.com/city96/ComfyUI-GGUF)。如果 Manager 里搜索不到，也可以按仓库里的说明手动安装。

## 三、准备模型文件

这套工作流一共用到九个模型文件：四类基础模型加五个 LoRA。基础模型各放进对应目录，LoRA 统一放在 `models/loras/`；文件名要与节点里显示的一致。

### 1. 四类基础模型

| 模型 | 文件名 | 大小 | 存放目录 |
| :--- | :--- | ---: | :--- |
| 主模型 Krea 2 Turbo Q4_K_M | `krea2_turbo-Q4_K_M.gguf` | 约 7.49 GB | `models/diffusion_models/` |
| 文本编码器 Qwen3-VL-4B FP8 | `qwen3vl_4b_fp8_scaled.safetensors` | 约 5.24 GB | `models/text_encoders/` |
| VAE Qwen Image | `qwen_image_vae.safetensors` | 约 254 MB | `models/vae/` |
| 放大模型 2x AnimeSharpV2 MoSR Sharp | `2x-AnimeSharpV2_MoSR_Sharp.pth` | 约 17.3 MB | `models/upscale_models/` |

主模型负责图像生成，文本编码器把正向提示词转换成文本条件信息，VAE 把采样得到的 Latent 解码成普通图像，放大模型则在最后提升线条和细节表现。

下载地址：

- [Krea 2 Turbo Q4_K_M GGUF](https://huggingface.co/vantagewithai/Krea-2-Turbo-GGUF/resolve/main/krea2_turbo-Q4_K_M.gguf)
- [Qwen3-VL-4B FP8 Scaled](https://huggingface.co/Comfy-Org/Krea-2/resolve/main/text_encoders/qwen3vl_4b_fp8_scaled.safetensors)
- [Qwen Image VAE](https://huggingface.co/Comfy-Org/Qwen-Image/resolve/main/split_files/vae/qwen_image_vae.safetensors)
- [2x-AnimeSharpV2 MoSR Sharp](https://huggingface.co/Kim2091/AnimeSharpV2/resolve/main/2x-AnimeSharpV2_MoSR_Sharp.pth)

注意：文本编码器加载时类型必须选 `krea2`，而且要下载 FP8 Scaled 版本，不要误下 BF16 版——前者体积更小，更适合 16GB 统一内存。

### 2. 五个 LoRA

LoRA 决定这张图最终的画风。五个 LoRA 的加载顺序和强度沿用原 Krea 2 单采工作流，不建议随意调整。

按加载顺序排列，五个 LoRA 的文件名、下载地址([备用下载地址](https://cloud.189.cn/t/fARfIvBnai2u（访问码：3gq9）))与强度如下：

| 顺序 | LoRA | 文件名 | 下载地址 | 模型强度 | CLIP 强度 |
| ---: | :--- | :--- | :--- | ---: | ---: |
| 1 | Anime in Real | `Krea_2_in_real_krea2_3320272_epoch_20.safetensors` | [Civitai](https://civitai.com/models/1979448/anime-in-real) | 0.60 | 1.00 |
| 2 | NIJISIS | `NIJISIS_krea2_V_2.safetensors` | [Civitai](https://civitai.com/models/2863875/nijisis?modelVersionId=3375347) | 0.60 | 1.00 |
| 3 | kieed | `kieed_v1_epoch20.safetensors` | [天翼云](https://cloud.189.cn/t/N7RVF3BrYNZ3（访问码：hu91）) | 0.60 | 1.00 |
| 4 | Kazutake Hazano | `kazutake-hazano_k2_v1.safetensors` | [Civitai](https://civitai.com/models/2210902/style-kazutake-hazano-newbie-and-anima-and-krea2?modelVersionId=3145974) | 0.85 | 1.00 |
| 5 | Masterpiece | `krea2-masterpieces-v51.safetensors` | [Civitai](https://civitai.com/models/929497/aesthetic-quality-modifiers-masterpiece?modelVersionId=3077110) | 0.70 | 1.00 |

所有 LoRA 文件都放在 `models/loras/` 目录，文件名要与表里一致，否则节点里认不出来。

LoRA 触发词不会自动读取，需要查看每个模型的说明页，把触发词手动写进正向提示词。如果暂时缺少某个 LoRA，选中对应节点按 `Ctrl + B` 旁路即可——不要删除节点或连线，否则工作流就断了。

### 3. 检查目录结构

九个模型全部放好后，目录应该是这样：

```file-tree title="文件目录"
ComfyUI/
└── models/
    ├── diffusion_models/
    │   └── krea2_turbo-Q4_K_M.gguf
    ├── text_encoders/
    │   └── qwen3vl_4b_fp8_scaled.safetensors
    ├── vae/
    │   └── qwen_image_vae.safetensors
    ├── upscale_models/
    │   └── 2x-AnimeSharpV2_MoSR_Sharp.pth
    └── loras/
        ├── Krea_2_in_real_krea2_3320272_epoch_20.safetensors
        ├── NIJISIS_krea2_V_2.safetensors
        ├── kieed_v1_epoch20.safetensors
        ├── kazutake-hazano_k2_v1.safetensors
        └── krea2-masterpieces-v51.safetensors
```

放好后重启或刷新 ComfyUI 的模型列表。如果某个模型没出现在节点下拉菜单里，先检查文件是否放在正确目录，以及文件名是否与实际下载的一致。

## 四、提示词：把画面写清楚

这次创作的核心，是把魔法少女和自然环境融合起来：人物躺在起伏的草地上，阳光穿过树叶形成斑驳光影。

正向提示词如下：

```text
masterpiece, very aesthetic, magical girl,
anime illustration, dreamy atmosphere,
cinematic composition

A beautiful magical girl peacefully lying
on a gently undulating meadow, surrounded
by rolling grassland shaped like soft green hills.

Her long flowing hair spreads naturally
across the grass, delicate ribbons and the hem
of her magical dress drifting softly in the breeze.

She rests with a relaxed, graceful posture,
gazing quietly toward the sky.

The meadow rises and falls like gentle waves,
creating a natural rhythm of hills and valleys.
Lush grass, tiny wildflowers and delicate clover
cover the slopes.

Scattered sunlight filters through nearby
tree branches, casting intricate dappled shadows
across the grass, her hair and her dress.

Warm afternoon sunlight, soft golden highlights,
cool green shadows, subtle atmospheric haze,
luminous grass tips, delicate floating pollen,
gentle breeze, tranquil and nostalgic mood.

Wide-angle composition from a low perspective
close to the grass, the magical girl nestled
naturally within the rolling landscape.

Foreground grass softly framing the scene,
layered hills extending into the distance.

Beautiful flowing linework, delicate fabric details,
natural anatomy, soft painterly shading,
rich environmental depth, harmonious color palette,
exquisite light and shadow, peaceful fantasy world.
```

### 提示词是怎么组织的

这段提示词按「总体风格 → 人物 → 环境 → 光影 → 氛围 → 构图 → 画质」的顺序排列，越靠前weight越高：

1. **总体风格**：`masterpiece, very aesthetic, magical girl` 定下画风基调，`cinematic composition` 暗示画面要有电影感。
2. **人物与姿态**：交代少女躺在草地上、长发铺散、缎带和裙摆随风飘动，姿态放松、望向天空。
3. **环境**：用 `rolling grassland shaped like soft green hills` 把草地写成起伏的绿色丘陵，再补上野花和三叶草。
4. **光影**：`dappled shadows` 是关键——阳光透过树枝在草地、发丝和裙装上留下斑驳阴影，这张图的层次感主要来自这里。
5. **氛围与构图**：暖金色高光、冷绿色阴影、漂浮的花粉和薄雾，配合贴近草地的低机位广角，把人物自然嵌进起伏的地景里。
6. **画质收尾**：线条、布料细节、自然的人体结构和柔和厚涂阴影，用来稳住最终的画面质量。

## 五、画幅与采样参数

本次沿用原 Krea 2 单采参数：

| 参数 | 数值 |
| :--- | :--- |
| Width | 1280 |
| Height | 832 |
| Batch Size | 1 |
| Steps | 10 |
| CFG | 1.0 |
| Sampler | er_sde |
| Scheduler | simple |

### 随机种子

- `randomize`：每次生成时更换噪声种子。
- `fixed`：固定种子，适合对比提示词和 LoRA 参数的变化。

想复现某一张图，需要保持提示词、模型、LoRA、画幅、采样参数和种子全部一致。

## 六、生成与高清放大

模型、LoRA、提示词和采样参数都设好后，点击 `运行` 开始生成。首次运行因为要加载模型，等待时间会较长；本机在 1280 × 832、Batch Size 1 的配置下，一次生成约需 15 分钟。

需要注意：这个工作流**不会单独展示或保存基础图**，采样完成后，VAE Decode 把 Latent 解码为普通图像。这张 1280 × 832 的图像不会单独展示，而是直接送入 2x-AnimeSharpV2_MoSR_Sharp 做 2 倍放大：

```text
KSampler
    ↓
VAE Decode
    ↓
Upscale Model Loader
    ↓
Image Upscale With Model
    ↓
Save Image
```

画幅变化：

```text
1280 × 832   →   放大 2 倍   →   2560 × 1664
```

最终通过 Save Image 保存为 PNG 格式。

## 七、最终效果

下载以下图像并将其拖入 ComfyUI，可以直接复制工作流：
![最终样片：魔法少女躺在起伏的草地上，阳光穿过树叶在人物与草地上形成斑驳光影](https://img.eirayun.top/2026/12/1796222235.png)

> 包含工作流 JSON 元数据的图像可以直接拖入 ComfyUI，或通过菜单 工作流 -> 打开（ctrl+o） 加载。


## 总结

整个流程的核心其实只有三件事：用 GGUF 量化模型降低本地运行压力，用 LoRA 和提示词控制动漫风格，再用放大模型输出高清壁纸。

在 MacBook Air M4 16GB 上，一次生成（含采样与 2 倍放大）的实际耗时约 15 分钟。工作流会直接把渲染出的图片放大，不会单独展示基础图，因此每次运行得到的都是最终尺寸的成图；想调整构图或风格，改完提示词重新运行即可。
