---
title: Python 图像处理：Pillow 入门
published: 2026-08-27
description: "《Python 100 天》Day 28 学习笔记整理：从颜色与像素的基础概念出发，掌握 Pillow 的读取、剪裁、缩放、旋转、滤镜与绘图等操作。"
category: 教程
tags: [Python, Pillow, 图像处理]
series: "python-100-days"
seriesOrder: 14

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

图像处理听起来像是一个很专业的领域，但日常工作中很多琐碎的操作——裁剪头像、生成缩略图、给图片加水印——其实几行 Python 代码就能搞定。

这一篇从最基础的颜色和像素讲起，然后进入 Pillow 的常用操作：读取和显示图像、剪裁、缩放、旋转、翻转、逐像素修改、滤镜，以及用 `ImageDraw` 在画布上绘图。

Pillow 是从著名的 Python 图像处理库 PIL 发展出来的一个分支，通过它可以实现图像压缩和图像处理等各种操作。

---

### 一、图像处理入门知识

#### 1.1 颜色

如果你有使用颜料画画的经历，一定知道混合红、黄、蓝三种颜料可以得到其他颜色，这三种颜色就是美术中的三原色，是不能再分解的基本颜色。在计算机中，我们可以将红、绿、蓝三种色光以不同的比例叠加来组合成其他颜色，因此这三种颜色被称为色光三原色。

在计算机系统中，通常会将一个颜色表示为 RGB 值或 RGBA 值（其中的 A 表示 Alpha 通道，它决定了透过这个图像的像素，也就是透明度）。常见颜色的 RGB 值如下：

| 名称 | RGB 值 | 名称 | RGB 值 |
| :---: | :---: | :---: | :---: |
| White（白） | (255, 255, 255) | Red（红） | (255, 0, 0) |
| Green（绿） | (0, 255, 0) | Blue（蓝） | (0, 0, 255) |
| Gray（灰） | (128, 128, 128) | Yellow（黄） | (255, 255, 0) |
| Black（黑） | (0, 0, 0) | Purple（紫） | (128, 0, 128) |

#### 1.2 像素

对于一个由数字序列表示的图像来说，最小的单位就是图像上单一颜色的小方格。这些小方块都有一个明确的位置和被分配的色彩数值，它们不可分割，通常称之为像素（pixel）。每一幅图像都包含了一定量的像素，这些像素决定图像在屏幕上呈现的大小。爱好拍照或者自拍的话，对“像素”这个词一定不会陌生。

---

### 二、用 Pillow 处理图像

先安装 Pillow：

```Shell
pip install pillow
```

Pillow 中最重要的是 `Image` 类，可以通过 `Image` 模块的 `open` 函数读取图像并获得 `Image` 类型的对象。

#### 2.1 读取和显示图像

```python
from PIL import Image

# 读取图像获得Image对象
image = Image.open('guido.jpg')
# 通过Image对象的format属性获得图像的格式
print(image.format) # JPEG
# 通过Image对象的size属性获得图像的尺寸
print(image.size)   # (500, 750)
# 通过Image对象的mode属性获取图像的模式
print(image.mode)   # RGB
# 通过Image对象的show方法显示图像
image.show()
```

![Image.show() 打开 guido.jpg 的效果](/images/posts/pillow-image/20210803202628.jpg)

#### 2.2 剪裁图像

用 `crop` 方法指定剪裁区域：

```python
# 通过Image对象的crop方法指定剪裁区域剪裁图像
image.crop((80, 20, 310, 360)).show()
```

![crop 剪裁出的头部区域](/images/posts/pillow-image/20210803202701.png)

#### 2.3 生成缩略图

用 `thumbnail` 方法生成指定尺寸的缩略图：

```python
# 通过Image对象的thumbnail方法生成指定尺寸的缩略图
image.thumbnail((128, 128))
image.show()
```

![生成的缩略图效果](/images/posts/pillow-image/20210803202722.png)

#### 2.4 缩放和粘贴图像

把吉多的头剪裁下来，缩放后粘贴到骆昊的照片上：

```python
# 读取骆昊的照片获得Image对象
luohao_image = Image.open('luohao.png')
# 读取吉多的照片获得Image对象
guido_image = Image.open('guido.jpg')
# 从吉多的照片上剪裁出吉多的头
guido_head = guido_image.crop((80, 20, 310, 360))
width, height = guido_head.size
# 使用Image对象的resize方法修改图像的尺寸
# 使用Image对象的paste方法将吉多的头粘贴到骆昊的照片上
luohao_image.paste(guido_head.resize((int(width / 1.5), int(height / 1.5))), (172, 40))
luohao_image.show()
```

![缩放并粘贴后的合成效果](/images/posts/pillow-image/20210803202749.jpg)

#### 2.5 旋转和翻转

```python
image = Image.open('guido.jpg')
# 使用Image对象的rotate方法实现图像的旋转
image.rotate(45).show()
# 使用Image对象的transpose方法实现图像翻转
# Image.FLIP_LEFT_RIGHT - 水平翻转
# Image.FLIP_TOP_BOTTOM - 垂直翻转
image.transpose(Image.FLIP_TOP_BOTTOM).show()
```

![旋转与翻转效果](/images/posts/pillow-image/20210803202829.jpg)

#### 2.6 操作像素

通过 `putpixel` 方法可以逐个修改指定位置的像素：

```python
for x in range(80, 310):
    for y in range(20, 360):
        # 通过Image对象的putpixel方法修改图像指定像素点
        image.putpixel((x, y), (128, 128, 128))
image.show()
```

![操作像素后的效果](/images/posts/pillow-image/20210803202932.jpg)

#### 2.7 滤镜效果

```python
from PIL import ImageFilter

# 使用Image对象的filter方法对图像进行滤镜处理
# ImageFilter模块包含了诸多预设的滤镜也可以自定义滤镜
image.filter(ImageFilter.CONTOUR).show()
```

![CONTOUR 轮廓滤镜效果](/images/posts/pillow-image/20210803202953.jpg)

---

### 三、使用 Pillow 绘图

Pillow 中有一个名为 `ImageDraw` 的模块，该模块的 `Draw` 函数会返回一个 `ImageDraw` 对象。通过 `ImageDraw` 对象的 `arc`、`line`、`rectangle`、`ellipse`、`polygon` 等方法，可以在图像上绘制圆弧、线条、矩形、椭圆、多边形等形状，也可以通过该对象的 `text` 方法在图像上添加文字。

![Pillow 绘制的最终图像](/images/posts/pillow-image/20210803203016.png)

要绘制如上所示的图像，完整代码如下：

::: details 完整代码：用 ImageDraw 绘图

```python
import random

from PIL import Image, ImageDraw, ImageFont


def random_color():
    """生成随机颜色"""
    red = random.randint(0, 255)
    green = random.randint(0, 255)
    blue = random.randint(0, 255)
    return red, green, blue


width, height = 800, 600
# 创建一个800*600的图像，背景色为白色
image = Image.new(mode='RGB', size=(width, height), color=(255, 255, 255))
# 创建一个ImageDraw对象
drawer = ImageDraw.Draw(image)
# 通过指定字体和大小获得ImageFont对象
font = ImageFont.truetype('Kongxin.ttf', 32)
# 通过ImageDraw对象的text方法绘制文字
drawer.text((300, 50), 'Hello, world!', fill=(255, 0, 0), font=font)
# 通过ImageDraw对象的line方法绘制两条对角直线
drawer.line((0, 0, width, height), fill=(0, 0, 255), width=2)
drawer.line((width, 0, 0, height), fill=(0, 0, 255), width=2)
xy = width // 2 - 60, height // 2 - 60, width // 2 + 60, height // 2 + 60
# 通过ImageDraw对象的rectangle方法绘制矩形
drawer.rectangle(xy, outline=(255, 0, 0), width=2)
# 通过ImageDraw对象的ellipse方法绘制椭圆
for i in range(4):
    left, top, right, bottom = 150 + i * 120, 220, 310 + i * 120, 380
    drawer.ellipse((left, top, right, bottom), outline=random_color(), width=8)
# 显示图像
image.show()
# 保存图像
image.save('result.png')
```

:::

::: caution 字体文件需自行准备
上面代码中使用的字体文件需要根据自己准备，可以选择自己喜欢的字体文件并放置在代码目录下。
:::

---

### 写在最后

这一篇把 Pillow 最常用的操作走了一遍：从 `Image.open` 读取图像开始，到 `crop`、`thumbnail`、`resize`、`paste`、`rotate`、`transpose`、`putpixel`、`filter` 逐项处理，最后用 `ImageDraw` 在画布上绘图并保存。

1. **颜色用 RGB/RGBA 表示**，A 通道决定透明度
2. **像素是图像的最小单位**，位置和色彩值共同决定画面
3. **`Image` 对象的方法大多返回新图像**，链式写法很常见
4. **`ImageDraw` 负责绘图**，配合 `ImageFont` 可以添加文字

> 使用 Python 做开发，除了 Pillow 之外还可以用更强大的 OpenCV 库来处理图形图像——编程的目的就是让计算机帮我们减少重复乏味的劳动。
