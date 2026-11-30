---
title: Word、PPT 与 PDF 文档处理
published: 2026-08-25
description: "《Python 100 天》Day 26～27 学习笔记整理：用 python-docx 批量生成 Word、用 python-pptx 生成幻灯片，以及用 PyPDF2 和 reportlab 读取、加工与创建 PDF 文档。"
category: 教程
tags: [Python, Word, PowerPoint, PDF]
series: "python-100-days"
seriesOrder: 13

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

日常工作中，很多简单重复的劳动完全可以交给 Python：根据样板文件批量生成 Word 文档、自动制作演示文稿、从 PDF 里提取文本、给文件加水印。写一次代码，以后就能一劳永逸。

Word 是微软的文字处理程序，日常办公中很多正式文档都用 Word 撰写和编辑，目前文件后缀一般是 `.docx`；PowerPoint 是微软 Office 系列中的演示文稿程序，也就是常说的“幻灯片”。

PDF 是 Portable Document Format 的缩写，扩展名通常是 `.pdf`。日常开发中最常见的两件事，就是从 PDF 中读取文本，以及用已有的内容生成 PDF 文档。这一篇把三类文档的处理串在一起讲。

本篇涉及的库如下：

| 库 | 用途 | 安装命令 |
| :--- | :--- | :--- |
| `python-docx` | 生成、读取 Word（`.docx`）文档 | `pip install python-docx` |
| `python-pptx` | 生成 PowerPoint 演示文稿 | `pip install python-pptx` |
| `PyPDF2` | 读取、旋转、合并、加密 PDF，添加水印 | `pip install PyPDF2` |
| `reportlab` | 从零创建 PDF 文档 | `pip install reportlab` |

---

### 一、用 python-docx 操作 Word 文档

先安装三方库：

```bash
pip install python-docx
```

#### 1.1 生成第一份 Word 文档

按照 python-docx [官方文档](https://python-docx.readthedocs.io/en/latest/)的介绍，下面的代码可以生成一份包含标题、段落、列表、图片、表格和分页的 Word 文档。

::: details 完整代码：生成 demo.docx

```python
from docx import Document
from docx.shared import Cm, Pt

from docx.document import Document as Doc

# 创建代表Word文档的Doc对象
document = Document()  # type: Doc
# 添加大标题
document.add_heading('快快乐乐学Python', 0)
# 添加段落
p = document.add_paragraph('Python是一门非常流行的编程语言，它')
run = p.add_run('简单')
run.bold = True
run.font.size = Pt(18)
p.add_run('而且')
run = p.add_run('优雅')
run.font.size = Pt(18)
run.underline = True
p.add_run('。')

# 添加一级标题
document.add_heading('Heading, level 1', level=1)
# 添加带样式的段落
document.add_paragraph('Intense quote', style='Intense Quote')
# 添加无序列表
document.add_paragraph(
    'first item in unordered list', style='List Bullet'
)
document.add_paragraph(
    'second item in ordered list', style='List Bullet'
)
# 添加有序列表
document.add_paragraph(
    'first item in ordered list', style='List Number'
)
document.add_paragraph(
    'second item in ordered list', style='List Number'
)

# 添加图片（注意路径和图片必须要存在）
document.add_picture('resources/guido.jpg', width=Cm(5.2))

# 添加分节符
document.add_section()

records = (
    ('骆昊', '男', '1995-5-5'),
    ('孙美丽', '女', '1992-2-2')
)
# 添加表格
table = document.add_table(rows=1, cols=3)
table.style = 'Dark List'
hdr_cells = table.rows[0].cells
hdr_cells[0].text = '姓名'
hdr_cells[1].text = '性别'
hdr_cells[2].text = '出生日期'
# 为表格添加行
for name, sex, birthday in records:
    row_cells = table.add_row().cells
    row_cells[0].text = name
    row_cells[1].text = sex
    row_cells[2].text = birthday

# 添加分页符
document.add_page_break()

# 保存文档
document.save('demo.docx')
```

:::

::: tip 代码补全提示
上面代码第 7 行中的注释 `# type: Doc` 是为了在 PyCharm 中获得代码补全提示：如果不清楚对象具体的数据类型，PyCharm 无法在后续代码中给出 `Doc` 对象的代码补全。
:::

![生成的 Word 文档效果](/images/posts/word-ppt-pdf/20210820002742.png)
![Word 文档中的表格效果](/images/posts/word-ppt-pdf/20210820002843.png)

#### 1.2 读取已有文档并批量生成

对于一个已经存在的 Word 文件，可以遍历它所有的段落并获取对应内容：

```python
from docx import Document
from docx.document import Document as Doc

doc = Document('resources/离职证明.docx')  # type: Doc
for no, p in enumerate(doc.paragraphs):
    print(no, p.text)
```

::: note 示例文件下载
原文代码用到的 Word 文件可通过百度云盘获取：https://pan.baidu.com/s/1rQujl5RQn9R7PadB2Z5g_g ，提取码：e7b4。
:::

读取到的内容如下所示：

```text
0 
1 离 职 证 明
2 
3 兹证明 王大锤 ，身份证号码： 100200199512120001 ，于 2018 年 8 月 7 日至 2020 年 6 月 28 日在我单位  开发部 部门担任 Java开发工程师 职务，在职期间无不良表现。因 个人 原因，于 2020 年 6 月 28 日起终止解除劳动合同。现已结清财务相关费用，办理完解除劳动关系相关手续，双方不存在任何劳动争议。
4 
5 特此证明！
6 
7 
8 公司名称（盖章）:成都风车车科技有限公司
9    			2020 年 6 月 28 日
```

讲到这里，相信很多读者已经想到了：可以把上面的离职证明做成模板文件，把姓名、身份证号、入职和离职日期等信息用占位符代替，通过替换占位符写入实际信息，就能批量生成 Word 文档。

![离职证明模板文件](/images/posts/word-ppt-pdf/20210820004223.png)

接下来读取该文件，将占位符替换为真实信息，生成新的 Word 文档。

::: details 完整代码：批量生成离职证明

```python
from docx import Document
from docx.document import Document as Doc

# 将真实信息用字典的方式保存在列表中
employees = [
    {
        'name': '骆昊',
        'id': '100200198011280001',
        'sdate': '2008年3月1日',
        'edate': '2012年2月29日',
        'department': '产品研发',
        'position': '架构师',
        'company': '成都华为技术有限公司'
    },
    {
        'name': '王大锤',
        'id': '510210199012125566',
        'sdate': '2019年1月1日',
        'edate': '2021年4月30日',
        'department': '产品研发',
        'position': 'Python开发工程师',
        'company': '成都谷道科技有限公司'
    },
    {
        'name': '李元芳',
        'id': '2102101995103221599',
        'sdate': '2020年5月10日',
        'edate': '2021年3月5日',
        'department': '产品研发',
        'position': 'Java开发工程师',
        'company': '同城企业管理集团有限公司'
    },
]
# 对列表进行循环遍历，批量生成Word文档 
for emp_dict in employees:
    # 读取离职证明模板文件
    doc = Document('resources/离职证明模板.docx')  # type: Doc
    # 循环遍历所有段落寻找占位符
    for p in doc.paragraphs:
        if '{' not in p.text:
            continue
        # 不能直接修改段落内容，否则会丢失样式
        # 所以需要对段落中的元素进行遍历并进行查找替换
        for run in p.runs:
            if '{' not in run.text:
                continue
            # 将占位符换成实际内容
            start, end = run.text.find('{'), run.text.find('}')
            key, place_holder = run.text[start + 1:end], run.text[start:end + 1]
            run.text = run.text.replace(place_holder, emp_dict[key])
    # 每个人对应保存一个Word文档
    doc.save(f'{emp_dict["name"]}离职证明.docx')
```

:::

注意这里不能直接修改段落内容，否则会丢失样式；正确做法是遍历段落中的 `run`，逐个元素查找并替换占位符。

![批量生成的三个 Word 文档](/images/posts/word-ppt-pdf/20210820004825.png)

---

### 二、用 python-pptx 生成 PowerPoint

先安装三方库：

```bash
pip install python-pptx
```

用 Python 操作 PowerPoint 的场景不算很多，这里只展示一段来自 python-pptx [官方文档](https://python-pptx.readthedocs.io/en/latest/)的代码，有兴趣的读者可以自行阅读文档。

::: details 完整代码：生成 test.pptx

```python
from pptx import Presentation

# 创建幻灯片对象
pres = Presentation()

# 选择母版添加一页
title_slide_layout = pres.slide_layouts[0]
slide = pres.slides.add_slide(title_slide_layout)
# 获取标题栏和副标题栏
title = slide.shapes.title
subtitle = slide.placeholders[1]
# 编辑标题和副标题
title.text = "Welcome to Python"
subtitle.text = "Life is short, I use Python"

# 选择母版添加一页
bullet_slide_layout = pres.slide_layouts[1]
slide = pres.slides.add_slide(bullet_slide_layout)
# 获取页面上所有形状
shapes = slide.shapes
# 获取标题和主体
title_shape = shapes.title
body_shape = shapes.placeholders[1]
# 编辑标题
title_shape.text = 'Introduction'
# 编辑主体内容
tf = body_shape.text_frame
tf.text = 'History of Python'
# 添加一个一级段落
p = tf.add_paragraph()
p.text = 'X\'max 1989'
p.level = 1
# 添加一个二级段落
p = tf.add_paragraph()
p.text = 'Guido began to write interpreter for Python.'
p.level = 2

# 保存幻灯片
pres.save('test.pptx')
```

:::

代码先用 `slide_layouts[0]` 创建带标题和副标题的封面页，再用 `slide_layouts[1]` 创建带项目符号的正文页，并通过 `p.level` 控制段落层级。

![生成的 PowerPoint 文件](/images/posts/word-ppt-pdf/20210820010306.png)

---

### 三、用 PyPDF2 与 reportlab 处理 PDF

#### 3.1 从 PDF 中提取文本

在 Python 中，可以用 `PyPDF2` 读取 PDF 文件：

```bash
pip install PyPDF2
```

`PyPDF2` 没办法从 PDF 文档中提取图像、图表或其他媒体，但它可以提取文本，并将其返回为 Python 字符串。

```python
import PyPDF2

reader = PyPDF2.PdfReader('test.pdf')
for page in reader.pages:
    print(page.extract_text())
```

::: note 示例文件下载
本章代码使用到的 PDF 文件都可以通过百度云盘获取：https://pan.baidu.com/s/1rQujl5RQn9R7PadB2Z5g_g ，提取码：e7b4。
:::

当然，`PyPDF2` 并不是什么样的 PDF 文档都能提取出文字来，这个问题就作者所知并没有特别好的解决方法，尤其是在提取中文的时候。网上也有很多讲解从 PDF 中提取文字的文章，原文推荐阅读[《三大神器助力Python提取pdf文档信息》](https://cloud.tencent.com/developer/article/1395339)一文。

也可以直接使用三方的命令行工具从 PDF 中提取文本：

```bash
pip install pdfminer.six
pdf2text.py test.pdf
```

::: note 原文中的旧版 API 名称
原文文字描述里使用的是旧版接口：`PdfFileReader`、`getPage`、`PageObject` 的 `rotateClockwise` / `rotateCounterClockwise` / `addBlankPage`、`mergePage` 以及 `PdfFileWrite`；下面代码使用的是新版的 `PdfReader`、`PdfWriter`、`pages`、`rotate`、`merge_page` 和 `encrypt`。以代码中的写法为准。
:::

#### 3.2 旋转和叠加页面

读取 PDF 文档后，可以拿到指定页并对其进行旋转，也可以把页面叠加或合并。下面的代码让偶数页顺时针旋转、奇数页逆时针旋转，再写入新文件：

```python
reader = PyPDF2.PdfReader('XGBoost.pdf')
writer = PyPDF2.PdfWriter()

for no, page in enumerate(reader.pages):
    if no % 2 == 0:
        new_page = page.rotate(-90)
    else:
        new_page = page.rotate(90)
    writer.add_page(new_page)

with open('temp.pdf', 'wb') as file_obj:
    writer.write(file_obj)
```

#### 3.3 加密 PDF 文件

使用 `PyPDF2` 中的 `PdfWriter` 对象可以为 PDF 文档设置访问口令。如果需要给一系列 PDF 文档设置统一口令，用程序处理会非常方便。

```python
import PyPDF2

reader = PyPDF2.PdfReader('XGBoost.pdf')
writer = PyPDF2.PdfWriter()

for page in reader.pages:
    writer.add_page(page)
    
writer.encrypt('foobared')

with open('temp.pdf', 'wb') as file_obj:
    writer.write(file_obj)
```

#### 3.4 批量添加水印

`PageObject` 还有合并页面的方法，可以把两个 PDF 页面叠加，利用这个操作很容易实现给 PDF 添加水印。比如给“XGBoost.pdf”添加水印，可以先准备一个提供水印页面的 PDF 文件，读取其中的水印页，再循环遍历原文件的每一页，把水印页与原始页合并：

```python
reader1 = PyPDF2.PdfReader('XGBoost.pdf')
reader2 = PyPDF2.PdfReader('watermark.pdf')
writer = PyPDF2.PdfWriter()
watermark_page = reader2.pages[0]

for page in reader1.pages:
    page.merge_page(watermark_page)
    writer.add_page(page)

with open('temp.pdf', 'wb') as file_obj:
    writer.write(file_obj)
```

如果愿意，还可以让奇数页和偶数页使用不同的水印，大家可以自己思考应该怎么做。

#### 3.5 用 reportlab 创建 PDF

创建 PDF 文档需要三方库 `reportlab` 的支持：

```bash
pip install reportlab
```

下面通过一个例子展示 `reportlab` 的用法。

::: details 完整代码：用 reportlab 绘制 PDF

```python
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

pdf_canvas = canvas.Canvas('resources/demo.pdf', pagesize=A4)
width, height = A4

# 绘图
image = canvas.ImageReader('resources/guido.jpg')
pdf_canvas.drawImage(image, 20, height - 395, 250, 375)

# 显示当前页
pdf_canvas.showPage()

# 注册字体文件
pdfmetrics.registerFont(TTFont('Font1', 'resources/fonts/Vera.ttf'))
pdfmetrics.registerFont(TTFont('Font2', 'resources/fonts/青呱石头体.ttf'))

# 写字
pdf_canvas.setFont('Font2', 40)
pdf_canvas.setFillColorRGB(0.9, 0.5, 0.3, 1)
pdf_canvas.drawString(width // 2 - 120, height // 2, '你好，世界！')
pdf_canvas.setFont('Font1', 40)
pdf_canvas.setFillColorRGB(0, 1, 0, 0.5)
pdf_canvas.rotate(18)
pdf_canvas.drawString(250, 250, 'hello, world!')

# 保存
pdf_canvas.save()
```

:::

上面的代码如果不太理解也没有关系，等真正需要用 Python 创建 PDF 文档的时候，再好好研读一下 `reportlab` 的[官方文档](https://www.reportlab.com/docs/reportlab-userguide.pdf)就可以了。

::: note 示例资源下载
上面代码中用到的图片和字体可以通过百度云盘链接获取：https://pan.baidu.com/s/1rQujl5RQn9R7PadB2Z5g_g ，提取码：e7b4。
:::

---

### 写在最后

三类文档的处理思路其实是一致的：先找对库，再按“读—改—写”的套路操作。

1. **Word** 用 `python-docx`，模板加占位符是批量生成的关键，替换时要遍历 `run` 才能保住样式
2. **PowerPoint** 用 `python-pptx`，通过母版和占位符控制版式与段落层级
3. **PDF** 分两步：`PyPDF2` 负责读取、旋转、加密和加水印，`reportlab` 负责从零绘制生成

> 用 Python 程序解决办公自动化的过程即便不怎么愉快，使用这些代码的时候应该是非常开心的。
