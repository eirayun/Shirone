---
title: Python 编程惯例
published: 2026-11-11
description: "系统总结 9 个核心 Python 编程惯例（Idiom）。"
category: 教程
tags: [Python, Pythonic]
series: "python-100-days"
seriesOrder: 52

gallery: false
pinned: false
draft: false
alias: d2026111101
---
::github{repo="jackfrued/Python-100-Days"}

在编程语境中，“惯例”对应的英文是 **Idiom**，指的是某一门语言里约定俗成、公认地道的写法。由于 Python 在语法设计和运行模型上与其他主流语言存在明显差异，如果只是把 C/Java 的写法直接“翻译”过来，往往能跑通，却写不出真正 **Pythonic** 的代码。

这篇笔记把原文档中的 9 条核心 Python 编程惯例按「**基础语法习惯**」「**序列与集合操作**」「**容错编程哲学**」三个维度重新梳理，并在文末附上速查表，方便日常开发对照。

---

## 一、简洁直观的基础语法习惯

### 1. 让代码既可以被导入，又可以被直接执行

在模块文件中使用 `if __name__ == '__main__':` 作为可执行入口：

```python
if __name__ == '__main__':
    ...
```

::: tip 为什么这样写
当文件作为主程序直接运行时，`__name__` 的值为 `'__main__'`；当它被其他模块通过 `import` 导入时，`__name__` 是模块自身的名字。加上这层判断，就能防止测试或脚本启动代码在导入时被意外触发。
:::

### 2. 直接利用对象的“真值”做逻辑判断

在 Python 中，空字符串 `''`、空列表 `[]`、空字典 `{}` 等容器在布尔上下文中都会被求值为 `False`，非空则为 `True`。因此判断“是否为空”时，直接使用 `if x:` 或 `if not x:` 即可：

```python
name = 'jackfrued'
fruits = ['apple', 'orange', 'grape']
owners = {'1001': '骆昊', '1002': '王大锤'}

# 推荐写法：直接判断真值
if name and fruits and owners:
    print('I love fruits!')

# 不推荐写法：显式比较空值或长度
if name != '' and len(fruits) > 0 and owners != {}:
    print('I love fruits!')
```

### 3. 善用 `in` 运算符处理包含检查与迭代

`in` 既可用于判断成员是否存在（`if x in items:`），也可用于遍历序列或可迭代对象（`for x in items:`），语义比调用索引查找方法更清晰：

```python
name = 'Hao LUO'

# 推荐写法
if 'L' in name:
    print('The name has an L in it.')

# 不推荐写法
if name.find('L') != -1:
    print('This name has an L in it!')
```

### 4. 不借助临时变量交换两个值

借助 Python 的元组打包与解包机制，一行即可完成两个变量的交换：

```python
a, b = b, a
```

---

## 二、高效优雅的序列与集合操作

### 5. 用 `join()` 从序列构建字符串

当需要把多个字符或字符串片段拼接成完整字符串时，应使用 `''.join(seq)`，避免在循环中用 `+=` 逐次拼接：

```python
chars = ['j', 'a', 'c', 'k', 'f', 'r', 'u', 'e', 'd']

# 推荐写法
name = ''.join(chars)
print(name)  # jackfrued

# 不推荐写法
name = ''
for char in chars:
    name += char
print(name)  # jackfrued
```

### 6. 用 `enumerate` 同时获取索引与元素

遍历序列时如果同时需要下标和元素，使用内置的 `enumerate()`，无需手动维护计数器：

```python
fruits = ['orange', 'grape', 'pitaya', 'blueberry']

# 推荐写法
for index, fruit in enumerate(fruits):
    print(index, ':', fruit)

# 不推荐写法
index = 0
for fruit in fruits:
    print(index, ':', fruit)
    index += 1
```

### 7. 用列表生成式代替“空列表 + `append`”

需要对列表做筛选和转换时，列表生成式（List Comprehension）更加紧凑直观：

```python
data = [7, 20, 3, 15, 11]

# 推荐写法
result = [num * 3 for num in data if num > 10]
print(result)  # [60, 45, 33]

# 不推荐写法
result = []
for i in data:
    if i > 10:
        result.append(i * 3)
print(result)  # [60, 45, 33]
```

### 8. 用 `zip` 配对键值创建字典

当键和值分别存储在两个序列中时，可以用 `zip()` 将它们配对后直接传给 `dict()`：

```python
keys = ['1001', '1002', '1003']
values = ['骆昊', '王大锤', '白元芳']

# 推荐写法
d = dict(zip(keys, values))
print(d)

# 不推荐写法
d = {}
for i, key in enumerate(keys):
    d[key] = values[i]
print(d)
```

---

## 三、容错哲学：EAFP 优于 LBYL

这是 Python 社区非常重要的一条设计思想对比：

- **EAFP**（*Easier to Ask Forgiveness than Permission*，请求原谅比请求许可更容易）：先假设操作合法并直接执行，如果出错再通过 `try ... except` 捕获处理。
- **LBYL**（*Look Before You Leap*，三思而后行）：在真正执行操作之前，先写一长串防御性的前置条件检查。

```python
d = {'x': '5'}

# 推荐写法 (EAFP)：主流程直观，异常集中处理
try:
    value = int(d['x'])
    print(value)
except (KeyError, TypeError, ValueError):
    value = None

# 不推荐写法 (LBYL)：前置判断条件层层堆叠
if 'x' in d and isinstance(d['x'], str) and d['x'].isdigit():
    value = int(d['x'])
    print(value)
else:
    value = None
```

::: note 为什么 Python 更推崇 EAFP
LBYL 不仅让核心逻辑被大量边界检查淹没，还容易漏掉某些隐含条件（例如负数字符串 `'-5'` 在 `isdigit()` 下会返回 `False`）；而 EAFP 直接尝试转换并统一捕获 `KeyError`、`TypeError`、`ValueError`，逻辑既干净又稳妥。
:::

---

## 总结速查表

| 场景 | 常见非惯用写法 | Pythonic 惯例写法 |
| :--- | :--- | :--- |
| 模块入口 | 直接在顶层编写执行逻辑 | `if __name__ == '__main__':` |
| 判空 / 判真 | `x != ''`、`len(x) > 0`、`x != {}` | `if x:` / `if not x:` |
| 包含检查 | `s.find('L') != -1` | `'L' in s` |
| 交换变量 | 引入临时变量 `temp` | `a, b = b, a` |
| 序列拼字符串 | 循环内使用 `+=` 拼接 | `''.join(chars)` |
| 异常处理 | 执行前做多重 `if` 检查（LBYL） | 直接执行 + `try ... except`（EAFP） |
| 带索引遍历 | 手动初始化并递增 `index` | `for i, v in enumerate(seq):` |
| 过滤转换列表 | 创建空列表并在循环中 `append` | `[expr for x in seq if cond]` |
| 双列表转字典 | 遍历索引逐项赋值 | `dict(zip(keys, values))` |

