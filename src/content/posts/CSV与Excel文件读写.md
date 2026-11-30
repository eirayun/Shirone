---
title: CSV 与 Excel 文件读写
published: 2026-08-23
description: "《Python 100 天》Day 23～25 的学习笔记整理：CSV 文件的读写、用 xlrd/xlwt 处理 xls、用 openpyxl 处理 xlsx，以及样式、公式与图表的生成。"
category: 教程
tags: [Python, CSV, Excel, 办公自动化]
series: "python-100-days"
seriesOrder: 12

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

日常办公里最常打交道的表格文件有两种：CSV 和 Excel。CSV 本质是纯文本，任何操作系统和编程语言都能处理；Excel 功能更强，但要用 Python 操作它，就得借助三方库。

这一章先把 CSV 的格式特点和读写方法讲清楚，再进入 Excel：早期用 `xlrd` / `xlwt` 处理 `.xls` 文件，较新的 `.xlsx` 文件则用 `openpyxl`，后者还能做样式调整、公式计算和插入图表。

三份笔记合并成一篇文章，按「CSV → xls → xlsx」的顺序推进，读完就能自己写一个简单的表格导入导出脚本。

---

### 一、CSV 文件介绍

CSV（Comma Separated Values）全称**逗号分隔值**文件，是一种简单、通用的文件格式，被广泛应用于应用程序（数据库、电子表格等）数据的导入和导出，以及异构系统之间的数据交换。因为 CSV 是纯文本文件，不管是什么操作系统和编程语言都能处理纯文本，而且很多编程语言都提供了对读写 CSV 文件的支持，因此 CSV 格式在数据处理和数据科学中被广泛应用。

CSV 文件有以下特点：

1. 纯文本，使用某种字符集（如 [ASCII](https://zh.wikipedia.org/wiki/ASCII)、[Unicode](https://zh.wikipedia.org/wiki/Unicode)、[GB2312](https://zh.wikipedia.org/wiki/GB2312) 等）；
2. 由一条条的记录组成（典型的是每行一条记录）；
3. 每条记录被分隔符（如逗号、分号、制表符等）分隔为字段（列）；
4. 每条记录都有同样的字段序列。

CSV 文件可以用文本编辑器或 Excel 这类电子表格工具打开和编辑。用 Excel 打开 CSV 文件时，你甚至感觉不到 CSV 和 Excel 文件的区别。很多数据库系统都支持将数据导出到 CSV 文件，也支持从 CSV 文件读入数据保存到数据库，这些内容不是本章讨论的重点。

---

### 二、读写 CSV 文件

#### 2.1 将数据写入 CSV 文件

现有五个学生三门课程的考试成绩需要保存到一个 CSV 文件中。要达成这个目标，可以使用 Python 标准库中的 `csv` 模块：该模块的 `writer` 函数返回一个 `csvwriter` 对象，通过它的 `writerow` 或 `writerows` 方法就能把数据写入 CSV 文件。

```python
import csv
import random

with open('scores.csv', 'w') as file:
    writer = csv.writer(file)
    writer.writerow(['姓名', '语文', '数学', '英语'])
    names = ['关羽', '张飞', '赵云', '马超', '黄忠']
    for name in names:
        scores = [random.randrange(50, 101) for _ in range(3)]
        scores.insert(0, name)
        writer.writerow(scores)
```

生成的 CSV 文件内容：

```
姓名,语文,数学,英语
关羽,98,86,61
张飞,86,58,80
赵云,95,73,70
马超,83,97,55
黄忠,61,54,87
```

#### 2.2 方言与分隔符参数

上面的 `writer` 函数除了传入要写入数据的文件对象，还可以传 `dialect` 参数，它表示 CSV 文件的方言，默认值是 `excel`。除此之外，还可以通过 `delimiter`、`quotechar`、`quoting` 参数指定分隔符（默认逗号）、包围值的字符（默认双引号）以及包围的方式。包围值的字符主要用于当字段中有特殊符号时，通过添加它来避免二义性。

可以尝试把上面第 5 行代码改成下面这样，再查看生成的 CSV 文件：

```python
writer = csv.writer(file, delimiter='|', quoting=csv.QUOTE_ALL)
```

生成的内容变成：

```
"姓名"|"语文"|"数学"|"英语"
"关羽"|"88"|"64"|"65"
"张飞"|"76"|"93"|"79"
"赵云"|"78"|"55"|"76"
"马超"|"72"|"77"|"68"
"黄忠"|"70"|"72"|"51"
```

#### 2.3 从 CSV 文件读取数据

要读取刚才创建的 CSV 文件，可以用 `csv` 模块的 `reader` 函数创建 `csvreader` 对象。它是一个迭代器，可以通过 `next` 函数或 `for-in` 循环读取文件中的数据。

```python
import csv

with open('scores.csv', 'r') as file:
    reader = csv.reader(file, delimiter='|')
    for data_list in reader:
        print(reader.line_num, end='\t')
        for elem in data_list:
            print(elem, end='\t')
        print()
```

::: caution 循环取出的每一行是列表
对 `csvreader` 对象做 `for` 循环时，每次会取出一个**列表对象**，该列表包含了一行中所有的字段。
:::

将来如果用 Python 做数据分析，很可能会用到三方库 `pandas`。它封装了 `read_csv` 和 `to_csv` 两个函数：`read_csv` 会把读取到的数据变成 `DataFrame` 对象，而 `DataFrame` 是 pandas 中最重要的类型，封装了一系列用于数据处理的方法（清洗、转换、聚合等）；`to_csv` 则把 `DataFrame` 中的数据写入 CSV 文件，完成数据持久化。这两个函数远比原生的 `csvreader` 和 `csvwriter` 强大。

---

### 三、Excel 与三方库的选择

Excel 是 Microsoft（微软）为 Windows 和 macOS 开发的一款电子表格软件，凭借直观的界面、出色的计算功能和图表工具，以及成功的市场营销，长期都是最流行的个人计算机数据处理软件。它也有不少竞品，例如 Google Sheets、LibreOffice Calc、Numbers 等，这些竞品基本上能兼容 Excel，至少能读写较新版本的 Excel 文件。掌握用 Python 程序操作 Excel，可以让日常办公自动化更轻松，而且在很多商业项目中，导入导出 Excel 都是特别常见的功能。

Python 操作 Excel 需要三方库的支持。不同库对应的文件格式和能力并不一样：

| 库 | 适用格式 | 读 / 写 | 特点 |
| :--- | :--- | :--- | :--- |
| `xlrd` | Excel 2007 以前（`.xls`） | 读 | 配合 `xlwt` 使用 |
| `xlwt` | Excel 2007 以前（`.xls`） | 写 | 可设置样式、写入公式 |
| `xlutils` | 辅助模块 | 转换 | 提供 `copy`，把读到的文件转成可写的 `Workbook` |
| `openpyxl` | 较新版本（`.xlsx`） | 读 + 写 | 同一对象既能读又能写，支持样式、公式、数据透视、图表 |

使用 `xlrd` / `xlwt` 时，先安装它们和配合使用的 `xlutils`：

```Bash
pip install xlwt xlrd xlutils
```

使用 `openpyxl` 时：

```Bash
pip install openpyxl
```

::: note 关于 xlrd / xlwt 的时代背景
原文写于 `.xls` 格式仍普遍使用的时期，所以先讲了 `xlwt` / `xlrd`——它们只支持 Office 2007 以前的 `.xls` 文件。现在处理 `.xlsx` 更常用 `openpyxl`，做数据分析则更推荐 `pandas`。本章保留原文的做法，便于读懂历史代码。
:::

`openpyxl` 的优点在于：打开一个 Excel 文件后，既可以读又可以写，操作便捷性优于 `xlwt` 和 `xlrd`；样式编辑和公式计算也比上一章的方式简单得多，还支持数据透视和插入图表。但要再次强调，`openpyxl` 不支持 Office 2007 以前版本的 Excel 文件。

---

### 四、用 xlrd / xlwt 读写 xls 文件

#### 4.1 读取 Excel 文件

假设当前文件夹下有一个名为「阿里巴巴2020年股票数据.xls」的 Excel 文件，想读取并显示它的内容，可以这样写：

```python
import xlrd

# 使用xlrd模块的open_workbook函数打开指定Excel文件并获得Book对象（工作簿）
wb = xlrd.open_workbook('阿里巴巴2020年股票数据.xls')
# 通过Book对象的sheet_names方法可以获取所有表单名称
sheetnames = wb.sheet_names()
print(sheetnames)
# 通过指定的表单名称获取Sheet对象（工作表）
sheet = wb.sheet_by_name(sheetnames[0])
# 通过Sheet对象的nrows和ncols属性获取表单的行数和列数
print(sheet.nrows, sheet.ncols)
for row in range(sheet.nrows):
    for col in range(sheet.ncols):
        # 通过Sheet对象的cell方法获取指定Cell对象（单元格）
        # 通过Cell对象的value属性获取单元格中的值
        value = sheet.cell(row, col).value
        # 对除首行外的其他行进行数据格式化处理
        if row > 0:
            # 第1列的xldate类型先转成元组再格式化为“年月日”的格式
            if col == 0:
                # xldate_as_tuple函数的第二个参数只有0和1两个取值
                # 其中0代表以1900-01-01为基准的日期，1代表以1904-01-01为基准的日期
                value = xlrd.xldate_as_tuple(value, 0)
                value = f'{value[0]}年{value[1]:>02d}月{value[2]:>02d}日'
            # 其他列的number类型处理成小数点后保留两位有效数字的浮点数
            else:
                value = f'{value:.2f}'
        print(value, end='\t')
    print()
# 获取最后一个单元格的数据类型
# 0 - 空值，1 - 字符串，2 - 数字，3 - 日期，4 - 布尔，5 - 错误
last_cell_type = sheet.cell_type(sheet.nrows - 1, sheet.ncols - 1)
print(last_cell_type)
# 获取第一行的值（列表）
print(sheet.row_values(0))
# 获取指定行指定列范围的数据（列表）
# 第一个参数代表行索引，第二个和第三个参数代表列的开始（含）和结束（不含）索引
print(sheet.row_slice(3, 0, 5))
```

::: tip 示例文件获取
上面代码中使用的 Excel 文件「阿里巴巴2020年股票数据.xls」可以通过百度云盘获取：链接 https://pan.baidu.com/s/1rQujl5RQn9R7PadB2Z5g_g，提取码 e7b4。
:::

相信通过上面的代码，大家已经了解如何读取一个 Excel 文件。如果想了解更多关于 `xlrd` 模块的知识，可以阅读它的[官方文档](https://xlrd.readthedocs.io/en/latest/)。

单元格的常见数据类型可以用下表对照：

| `cell_type` 返回值 | 含义 |
| :--- | :--- |
| 0 | 空值 |
| 1 | 字符串 |
| 2 | 数字 |
| 3 | 日期 |
| 4 | 布尔 |
| 5 | 错误 |

#### 4.2 写入 Excel 文件

写入 Excel 文件可以通过 `xlwt` 的 `Workbook` 类创建工作簿对象，用工作簿的 `add_sheet` 方法添加工作表，用工作表的 `write` 方法向指定单元格写入数据，最后用工作簿的 `save` 方法将工作簿写入指定文件或内存。下面的代码把 5 个学生 3 门课程的考试成绩写入 Excel 文件：

```python
import random

import xlwt

student_names = ['关羽', '张飞', '赵云', '马超', '黄忠']
scores = [[random.randrange(50, 101) for _ in range(3)] for _ in range(5)]
# 创建工作簿对象（Workbook）
wb = xlwt.Workbook()
# 创建工作表对象（Worksheet）
sheet = wb.add_sheet('一年级二班')
# 添加表头数据
titles = ('姓名', '语文', '数学', '英语')
for index, title in enumerate(titles):
    sheet.write(0, index, title)
# 将学生姓名和考试成绩写入单元格
for row in range(len(scores)):
    sheet.write(row + 1, 0, student_names[row])
    for col in range(len(scores[row])):
        sheet.write(row + 1, col + 1, scores[row][col])
# 保存Excel工作簿
wb.save('考试成绩表.xls')
```

#### 4.3 调整单元格样式

写 Excel 文件时，还可以为单元格设置样式，主要包括字体（Font）、对齐方式（Alignment）、边框（Border）和背景（Background）。`xlwt` 对这几项都封装了对应的类。设置样式需要先创建一个 `XFStyle` 对象，再通过它的属性设定字体、对齐方式、边框等。

例如，希望把表头单元格的背景色改成黄色：

```python
header_style = xlwt.XFStyle()
pattern = xlwt.Pattern()
pattern.pattern = xlwt.Pattern.SOLID_PATTERN
# 0 - 黑色、1 - 白色、2 - 红色、3 - 绿色、4 - 蓝色、5 - 黄色、6 - 粉色、7 - 青色
pattern.pattern_fore_colour = 5
header_style.pattern = pattern
titles = ('姓名', '语文', '数学', '英语')
for index, title in enumerate(titles):
    sheet.write(0, index, title, header_style)
```

希望为表头设置指定的字体，可以用 `Font` 类：

```python
font = xlwt.Font()
# 字体名称
font.name = '华文楷体'
# 字体大小（20是基准单位，18表示18px）
font.height = 20 * 18
# 是否使用粗体
font.bold = True
# 是否使用斜体
font.italic = False
# 字体颜色
font.colour_index = 1
header_style.font = font
```

::: caution 字体名要本机存在
上面代码中指定的字体名（`font.name`）应当是本地系统里有的字体，例如原文作者电脑上有名为「华文楷体」的字体。换台机器没有这个字体，显示效果就会回退。
:::

希望表头垂直居中对齐：

```python
align = xlwt.Alignment()
# 垂直方向的对齐方式
align.vert = xlwt.Alignment.VERT_CENTER
# 水平方向的对齐方式
align.horz = xlwt.Alignment.HORZ_CENTER
header_style.alignment = align
```

希望给表头加上黄色的虚线边框：

```python
borders = xlwt.Borders()
props = (
    ('top', 'top_colour'), ('right', 'right_colour'),
    ('bottom', 'bottom_colour'), ('left', 'left_colour')
)
# 通过循环对四个方向的边框样式及颜色进行设定
for position, color in props:
    # 使用setattr内置函数动态给对象指定的属性赋值
    setattr(borders, position, xlwt.Borders.DASHED)
    setattr(borders, color, 5)
header_style.borders = borders
```

如果要调整单元格的宽度（列宽）和表头的高度（行高）：

```python
# 设置行高为40px
sheet.row(0).set_style(xlwt.easyxf(f'font:height {20 * 40}'))
titles = ('姓名', '语文', '数学', '英语')
for index, title in enumerate(titles):
    # 设置列宽为200px
    sheet.col(index).width = 20 * 200
    # 设置单元格的数据和样式
    sheet.write(0, index, title, header_style)
```

#### 4.4 公式计算

对于前面打开的「阿里巴巴2020年股票数据.xls」文件，如果要统计全年收盘价（`Close` 字段）的平均值以及全年交易量（`Volume` 字段）的总和，可以用 Excel 的公式计算。做法是先用 `xlrd` 读取 Excel 文件，再通过 `xlutils` 提供的 `copy` 函数把读到的文件转成可写的 `Workbook` 对象，调用 `write` 方法时把一个 `Formula` 对象写入单元格。

```python
import xlrd
import xlwt
from xlutils.copy import copy

wb_for_read = xlrd.open_workbook('阿里巴巴2020年股票数据.xls')
sheet1 = wb_for_read.sheet_by_index(0)
nrows, ncols = sheet1.nrows, sheet1.ncols
wb_for_write = copy(wb_for_read)
sheet2 = wb_for_write.get_sheet(0)
sheet2.write(nrows, 4, xlwt.Formula(f'average(E2:E{nrows})'))
sheet2.write(nrows, 6, xlwt.Formula(f'sum(G2:G{nrows})'))
wb_for_write.save('阿里巴巴2020年股票数据汇总.xls')
```

::: note 原文的小瑕疵
原文作者提到，上面的代码有一些小瑕疵，有兴趣的读者可以自行探索并思考如何解决。
:::

掌握了 Python 操作 Excel 的方法，可以解决日常办公中很多繁琐的电子表格处理工作，最常见的就是把多个数据格式相同的 Excel 文件合并到一个文件，以及从多个 Excel 文件或表单中提取指定的数据。当然，如果要对表格数据进行处理，使用 Python 数据分析神器之一的 pandas 库可能更方便。

---

### 五、用 openpyxl 读写 xlsx 文件

#### 5.1 读取 Excel 文件

假设当前文件夹下有一个「阿里巴巴2020年股票数据.xlsx」文件，想读取并显示它的内容：

```python
import datetime

import openpyxl

# 加载一个工作簿 ---> Workbook
wb = openpyxl.load_workbook('阿里巴巴2020年股票数据.xlsx')
# 获取工作表的名字
print(wb.sheetnames)
# 获取工作表 ---> Worksheet
sheet = wb.worksheets[0]
# 获得单元格的范围
print(sheet.dimensions)
# 获得行数和列数
print(sheet.max_row, sheet.max_column)

# 获取指定单元格的值
print(sheet.cell(3, 3).value)
print(sheet['C3'].value)
print(sheet['G255'].value)

# 获取多个单元格（嵌套元组）
print(sheet['A2:C5'])

# 读取所有单元格的数据
for row_ch in range(2, sheet.max_row + 1):
    for col_ch in 'ABCDEFG':
        value = sheet[f'{col_ch}{row_ch}'].value
        if type(value) == datetime.datetime:
            print(value.strftime('%Y年%m月%d日'), end='\t')
        elif type(value) == int:
            print(f'{value:<10d}', end='\t')
        elif type(value) == float:
            print(f'{value:.4f}', end='\t')
        else:
            print(value, end='\t')
    print()
```

::: tip 示例文件获取
上面代码中使用的 Excel 文件「阿里巴巴2020年股票数据.xlsx」可以通过百度云盘获取：链接 https://pan.baidu.com/s/1rQujl5RQn9R7PadB2Z5g_g，提取码 e7b4。
:::

`openpyxl` 获取单元格有两种方式：一种是通过 `cell` 方法，注意它的行索引和列索引都从 `1` 开始，这是为了照顾用惯 Excel 的人；另一种是通过索引运算，指定单元格坐标如 `C3`、`G255`，再取单元格对象的 `value` 属性获取值。此外，还可以用 `sheet['A2:C5']` 或 `sheet['A2':'C5']` 这样的切片操作获取多个单元格，返回嵌套的元组，相当于拿到多行多列。

#### 5.2 写入 Excel 文件

下面用 `openpyxl` 来做写操作：

```python
import random

import openpyxl

# 第一步：创建工作簿（Workbook）
wb = openpyxl.Workbook()

# 第二步：添加工作表（Worksheet）
sheet = wb.active
sheet.title = '期末成绩'

titles = ('姓名', '语文', '数学', '英语')
for col_index, title in enumerate(titles):
    sheet.cell(1, col_index + 1, title)

names = ('关羽', '张飞', '赵云', '马超', '黄忠')
for row_index, name in enumerate(names):
    sheet.cell(row_index + 2, 1, name)
    for col_index in range(2, 5):
        sheet.cell(row_index + 2, col_index, random.randrange(50, 101))

# 第四步：保存工作簿
wb.save('考试成绩表.xlsx')
```

#### 5.3 调整样式与公式计算

用 `openpyxl` 调整单元格样式，可以直接操作 `Cell` 对象的属性，包括字体（`font`）、对齐（`alignment`）、边框（`border`）等，具体可参考[官方文档](https://openpyxl.readthedocs.io/en/stable/index.html)。做公式计算时，完全可以按 Excel 中的操作方式来写。

```python
import openpyxl
from openpyxl.styles import Font, Alignment, Border, Side

# 对齐方式
alignment = Alignment(horizontal='center', vertical='center')
# 边框线条
side = Side(color='ff7f50', style='mediumDashed')

wb = openpyxl.load_workbook('考试成绩表.xlsx')
sheet = wb.worksheets[0]

# 调整行高和列宽
sheet.row_dimensions[1].height = 30
sheet.column_dimensions['E'].width = 120

sheet['E1'] = '平均分'
# 设置字体
sheet.cell(1, 5).font = Font(size=18, bold=True, color='ff1493', name='华文楷体')
# 设置对齐方式
sheet.cell(1, 5).alignment = alignment
# 设置单元格边框
sheet.cell(1, 5).border = Border(left=side, top=side, right=side, bottom=side)
for i in range(2, 7):
    # 公式计算每个学生的平均分
    sheet[f'E{i}'] = f'=average(B{i}:D{i})'
    sheet.cell(i, 5).font = Font(size=12, color='4169e1', italic=True)
    sheet.cell(i, 5).alignment = alignment

wb.save('考试成绩表.xlsx')
```

对比一下两套库的做法：

| 操作 | xlrd / xlwt | openpyxl |
| :--- | :--- | :--- |
| 支持格式 | `.xls` | `.xlsx` |
| 读写方式 | `xlrd` 读、`xlwt` 写，需 `xlutils.copy` 衔接 | 同一工作簿对象既能读又能写 |
| 单元格定位 | `sheet.cell(row, col)`，行列从 `0` 开始 | `sheet.cell(row, col)` 从 `1` 开始，也支持 `sheet['C3']` |
| 样式设置 | 先建 `XFStyle`，再逐项赋 `Font` / `Alignment` / `Borders` 等 | 直接给 `Cell` 的 `font` / `alignment` / `border` 属性赋值 |
| 公式计算 | 写入 `xlwt.Formula` 对象 | 直接写 `=average(...)` 形式的字符串 |
| 图表 | 原文未涉及 | 支持创建图表对象并插入工作表 |

#### 5.4 生成统计图表

通过 `openpyxl` 可以直接向 Excel 插入统计图表，做法跟在 Excel 中插入图表大体一致：先创建指定类型的图表对象，通过属性设置图表；最重要的是为图表绑定数据——横轴代表什么、纵轴代表什么、具体数值是多少；最后把图表对象添加到表单中。

::: details 生成销售统计柱状图

```python
from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference

wb = Workbook(write_only=True)
sheet = wb.create_sheet()

rows = [
    ('类别', '销售A组', '销售B组'),
    ('手机', 40, 30),
    ('平板', 50, 60),
    ('笔记本', 80, 70),
    ('外围设备', 20, 10),
]

# 向表单中添加行
for row in rows:
    sheet.append(row)

# 创建图表对象
chart = BarChart()
chart.type = 'col'
chart.style = 10
# 设置图表的标题
chart.title = '销售统计图'
# 设置图表纵轴的标题
chart.y_axis.title = '销量'
# 设置图表横轴的标题
chart.x_axis.title = '商品类别'
# 设置数据的范围
data = Reference(sheet, min_col=2, min_row=1, max_row=5, max_col=3)
# 设置分类的范围
cats = Reference(sheet, min_col=1, min_row=2, max_row=5)
# 给图表添加数据
chart.add_data(data, titles_from_data=True)
# 给图表设置分类
chart.set_categories(cats)
chart.shape = 4
# 将图表添加到表单指定的单元格中
sheet.add_chart(chart, 'A10')

wb.save('demo.xlsx')
```
:::

![openpyxl 生成的销售统计柱状图](/images/posts/csv-excel/20210819235009.png)

如果数据体量较大或者处理方式比较复杂，还是推荐使用 Python 数据分析神器之一的 pandas 库。

---

### 写在最后

1. **CSV 胜在简单通用**——纯文本、按行记录、分隔符分列，标准库 `csv` 就能读写，复杂场景交给 `pandas`
2. **Excel 要看版本选库**——`.xls` 用 `xlrd` / `xlwt`，`.xlsx` 用 `openpyxl`，后者还能做样式、公式、数据透视和图表
3. **`openpyxl` 更顺手**——同一对象读写兼备，单元格定位既可以用坐标字符串也可以用从 1 开始的 `cell`
4. **办公自动化的常见套路**——合并多份格式相同的表格、从多个表单提取指定数据，本质上都是「读进来—处理—写出去」

> 把成绩表从 CSV 写到 xls，再改用 openpyxl 生成 xlsx 并加上平均分和图表，这一条链走完，表格读写就算入门了。
