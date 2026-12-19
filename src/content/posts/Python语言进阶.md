---
title: Python 语言进阶：从数据结构到并发编程
published: 2026-09-06
description: "系统整理 Python 进阶学习中的核心知识点：复杂度与算法、函数式用法、面向对象、迭代器与生成器、并发编程，附可运行示例。"
category: 教程
tags: [Python, 算法]
series: "python-100-days"
seriesOrder: 19

gallery: false
pinned: false
draft: false
alias: d2026090601
---
::github{repo="jackfrued/Python-100-Days"}

这一篇的内容跨度很大：从数据结构与算法，一路走到函数、面向对象、迭代器和并发编程。

原文是一份密密麻麻的提纲，这里把它重新组织成一篇可以当作**速查手册**来读的长文：知识点按主题分层，长代码放进折叠块，需要时展开，不需要时不影响阅读节奏。

> 这份笔记的价值不在「看完」，而在「遇到问题时能快速翻到」。建议把它当字典用。

---

### 一、数据结构与算法

#### 1.1 算法与渐近复杂度

**算法**是解决问题的方法和步骤。评价算法好坏，主要看**渐近时间复杂度**和**渐近空间复杂度**，而不是在某台机器上跑了多少秒。

常见的大 O 标记如下：

| 复杂度 | 名称 | 典型例子 |
| :--- | :--- | :--- |
| $O(c)$ | 常量时间复杂度 | 布隆过滤器、哈希存储 |
| $O(\log_2 n)$ | 对数时间复杂度 | 折半查找（二分查找） |
| $O(n)$ | 线性时间复杂度 | 顺序查找、桶排序 |
| $O(n\log_2 n)$ | 对数线性时间复杂度 | 归并排序、快速排序 |
| $O(n^2)$ | 平方时间复杂度 | 选择排序、插入排序、冒泡排序 |
| $O(n^3)$ | 立方时间复杂度 | Floyd 算法、矩阵乘法 |
| $O(2^n)$ | 几何级数时间复杂度 | 汉诺塔 |
| $O(n!)$ | 阶乘时间复杂度 | 旅行商问题（NP） |

把前四种和后三种放在一起画，差距会非常直观：

![常见复杂度增长曲线（一）](/images/posts/python-advanced/algorithm_complexity_1.png)

*图 1：$O(\log n)$、$O(n)$、$O(n\log n)$、$O(n^2)$ 的增长对比*

![常见复杂度增长曲线（二）](/images/posts/python-advanced/algorithm_complexity_2.png)

*图 2：加入立方、几何级数和阶乘后，差距迅速拉开*

::: tip 怎么看这两张图
当输入规模 $n$ 很小时，各种复杂度的运行时间差别不大；一旦 $n$ 增大，$O(n^2)$ 以上的算法会迅速变得不可用。所以**写算法前先估复杂度**，比写完再优化划算得多。
:::

#### 1.2 排序与查找

::: details 选择排序

```python
def select_sort(origin_items, comp=lambda x, y: x < y):
    """简单选择排序"""
    items = origin_items[:]
    for i in range(len(items) - 1):
        min_index = i
        for j in range(i + 1, len(items)):
            if comp(items[j], items[min_index]):
                min_index = j
        items[i], items[min_index] = items[min_index], items[i]
    return items
```
:::

::: details 高质量冒泡排序（搅拌排序）

```python
def bubble_sort(origin_items, comp=lambda x, y: x > y):
    """高质量冒泡排序（搅拌排序）"""
    items = origin_items[:]
    for i in range(len(items) - 1):
        swapped = False
        for j in range(i, len(items) - 1 - i):
            if comp(items[j], items[j + 1]):
                items[j], items[j + 1] = items[j + 1], items[j]
                swapped = True
        if swapped:
            swapped = False
            for j in range(len(items) - 2 - i, i, -1):
                if comp(items[j - 1], items[j]):
                    items[j], items[j - 1] = items[j - 1], items[j]
                    swapped = True
        if not swapped:
            break
    return items
```
:::

::: details 归并排序（分治法）

```python
def merge_sort(items, comp=lambda x, y: x <= y):
    """归并排序（分治法）"""
    if len(items) < 2:
        return items[:]
    mid = len(items) // 2
    left = merge_sort(items[:mid], comp)
    right = merge_sort(items[mid:], comp)
    return merge(left, right, comp)


def merge(items1, items2, comp):
    """合并（将两个有序的列表合并成一个有序的列表）"""
    items = []
    index1, index2 = 0, 0
    while index1 < len(items1) and index2 < len(items2):
        if comp(items1[index1], items2[index2]):
            items.append(items1[index1])
            index1 += 1
        else:
            items.append(items2[index2])
            index2 += 1
    items += items1[index1:]
    items += items2[index2:]
    return items
```
:::

::: details 顺序查找与折半查找

```python
def seq_search(items, key):
    """顺序查找"""
    for index, item in enumerate(items):
        if item == key:
            return index
    return -1


def bin_search(items, key):
    """折半查找（要求列表已排序）"""
    start, end = 0, len(items) - 1
    while start <= end:
        mid = (start + end) // 2
        if key > items[mid]:
            start = mid + 1
        elif key < items[mid]:
            end = mid - 1
        else:
            return mid
    return -1
```
:::

一张速查表：

| 算法 | 平均时间复杂度 | 空间复杂度 | 稳定性 |
| :--- | :--- | :--- | :--- |
| 选择排序 | $O(n^2)$ | $O(1)$ | 不稳定 |
| 冒泡排序 | $O(n^2)$ | $O(1)$ | 稳定 |
| 归并排序 | $O(n\log n)$ | $O(n)$ | 稳定 |
| 顺序查找 | $O(n)$ | $O(1)$ | — |
| 折半查找 | $O(\log n)$ | $O(1)$ | — |

#### 1.3 生成式（推导式）语法

生成式可以用来生成**列表、集合和字典**，写法紧凑且可读性好。

```python
prices = {
    'AAPL': 191.88,
    'GOOG': 1186.96,
    'IBM': 149.24,
    'ORCL': 48.44,
    'ACN': 166.89,
    'FB': 208.09,
    'SYMC': 21.29
}
# 用股价大于 100 元的股票构造一个新字典
prices2 = {key: value for key, value in prices.items() if value > 100}
print(prices2)
```

#### 1.4 嵌套列表的一个经典坑

```python
names = ['关羽', '张飞', '赵云', '马超', '黄忠']
courses = ['语文', '数学', '英语']

# 错误写法：五个子列表其实是同一个对象
# scores = [[None] * len(courses)] * len(names)

# 正确写法
scores = [[None] * len(courses) for _ in range(len(names))]
for row, name in enumerate(names):
    for col, course in enumerate(courses):
        scores[row][col] = float(input(f'请输入{name}的{course}成绩: '))
    print(scores)
```

::: caution 为什么 `[[None] * 3] * 5` 是错的
`*` 对列表做的是**引用复制**，五个元素指向同一个子列表。修改其中一行，其他行会跟着变。用列表推导式或 `copy.deepcopy()` 才是独立副本。推荐用 [Python Tutor](http://pythontutor.com/) 把这两种写法可视化对比一下。
:::

#### 1.5 heapq 与 itertools

`heapq` 适合从列表中找出最大或最小的 N 个元素，内部用的是堆结构（大根堆 / 小根堆）。

```python
import heapq

list1 = [34, 25, 12, 99, 87, 63, 58, 78, 88, 92]
list2 = [
    {'name': 'IBM', 'shares': 100, 'price': 91.1},
    {'name': 'AAPL', 'shares': 50, 'price': 543.22},
    {'name': 'FB', 'shares': 200, 'price': 21.09},
    {'name': 'HPQ', 'shares': 35, 'price': 31.75},
    {'name': 'YHOO', 'shares': 45, 'price': 16.35},
    {'name': 'ACME', 'shares': 75, 'price': 115.65}
]
print(heapq.nlargest(3, list1))
print(heapq.nsmallest(3, list1))
print(heapq.nlargest(2, list2, key=lambda x: x['price']))
print(heapq.nlargest(2, list2, key=lambda x: x['shares']))
```

`itertools` 提供排列、组合、笛卡尔积等迭代工具：

```python
import itertools

list(itertools.permutations('ABCD'))   # 排列
list(itertools.combinations('ABCDE', 3))  # 组合
list(itertools.product('ABCD', '123'))    # 笛卡尔积
```

#### 1.6 collections 模块下的工具类

`Counter` 可以非常方便地统计序列中出现次数最多的元素：

```python
from collections import Counter

words = [
    'look', 'into', 'my', 'eyes', 'look', 'into', 'my', 'eyes',
    'the', 'eyes', 'the', 'eyes', 'the', 'eyes', 'not', 'around',
    'the', 'eyes', "don't", 'look', 'around', 'the', 'eyes',
    'look', 'into', 'my', 'eyes', "you're", 'under'
]
counter = Counter(words)
print(counter.most_common(3))
```

#### 1.7 常用算法思想

| 算法 | 核心思路 |
| :--- | :--- |
| 穷举法 | 又称暴力破解法，对所有可能性逐一验证，直到找到正确答案 |
| 贪婪法 | 每一步都做出当前看来最好的选择，不追求最优解，快速找到满意解 |
| 分治法 | 把复杂问题拆成相似的子问题，递归求解后再合并 |
| 回溯法 | 按条件向前搜索，走不通就退回一步重新选择 |
| 动态规划 | 分解子问题并保存已求解的结果，避免大量重复运算 |

::: details 穷举法：百钱百鸡与五人分鱼

```python
# 公鸡 5 元一只，母鸡 3 元一只，小鸡 1 元三只
# 用 100 元买 100 只鸡，问公鸡/母鸡/小鸡各多少只
for x in range(20):
    for y in range(33):
        z = 100 - x - y
        if 5 * x + 3 * y + z // 3 == 100 and z % 3 == 0:
            print(x, y, z)

# A、B、C、D、E 五人夜里合伙捕鱼，各自睡去
# 第二天 A 醒来把鱼分 5 份，扔掉多余的 1 条，拿走自己的一份
# B、C、D、E 依次照做，问他们至少捕了多少条鱼
fish = 6
while True:
    total = fish
    enough = True
    for _ in range(5):
        if (total - 1) % 5 == 0:
            total = (total - 1) // 5 * 4
        else:
            enough = False
            break
    if enough:
        print(fish)
        break
    fish += 5
```
:::

::: details 贪婪法：小偷的背包

问题：背包最多装 20 公斤，如何在限定重量内拿走价值最高的物品？

| 名称 | 价格（美元） | 重量（kg） |
| :---: | :---: | :---: |
| 电脑 | 200 | 20 |
| 收音机 | 20 | 4 |
| 钟 | 175 | 10 |
| 花瓶 | 50 | 2 |
| 书 | 10 | 1 |
| 油画 | 90 | 9 |

```python
class Thing:
    """物品"""

    def __init__(self, name, price, weight):
        self.name = name
        self.price = price
        self.weight = weight

    @property
    def value(self):
        """价格重量比"""
        return self.price / self.weight


def input_thing():
    """输入物品信息"""
    name_str, price_str, weight_str = input().split()
    return name_str, int(price_str), int(weight_str)


def main():
    """主函数"""
    max_weight, num_of_things = map(int, input().split())
    all_things = []
    for _ in range(num_of_things):
        all_things.append(Thing(*input_thing()))
    # 按性价比从高到低排序
    all_things.sort(key=lambda x: x.value, reverse=True)
    total_weight = 0
    total_price = 0
    for thing in all_things:
        if total_weight + thing.weight <= max_weight:
            print(f'小偷拿走了{thing.name}')
            total_weight += thing.weight
            total_price += thing.price
    print(f'总价值: {total_price}美元')


if __name__ == '__main__':
    main()
```

:::

::: warning 贪婪法的边界
按「性价比」排序能快速得到满意解，但不保证是全局最优解——这正是贪婪法和动态规划的分水岭。真正的 0/1 背包问题需要用动态规划求最优。
:::

::: details 分治法：快速排序

```python
"""
快速排序 —— 选择枢轴对元素进行划分，
左边都比枢轴小，右边都比枢轴大
"""


def quick_sort(origin_items, comp=lambda x, y: x <= y):
    items = origin_items[:]
    _quick_sort(items, 0, len(items) - 1, comp)
    return items


def _quick_sort(items, start, end, comp):
    if start < end:
        pos = _partition(items, start, end, comp)
        _quick_sort(items, start, pos - 1, comp)
        _quick_sort(items, pos + 1, end, comp)


def _partition(items, start, end, comp):
    pivot = items[end]
    i = start - 1
    for j in range(start, end):
        if comp(items[j], pivot):
            i += 1
            items[i], items[j] = items[j], items[i]
    items[i + 1], items[end] = items[end], items[i + 1]
    return i + 1
```
:::

::: details 回溯法：骑士巡逻

```python
"""
递归回溯法：按选优条件向前搜索，发现走不通就退回一步重新选择。
经典问题包括骑士巡逻、八皇后和迷宫寻路。
"""

SIZE = 5
total = 0


def print_board(board):
    for row in board:
        for col in row:
            print(str(col).center(4), end='')
        print()


def patrol(board, row, col, step=1):
    if (0 <= row < SIZE and 0 <= col < SIZE
            and board[row][col] == 0):
        board[row][col] = step
        if step == SIZE * SIZE:
            global total
            total += 1
            print(f'第{total}种走法: ')
            print_board(board)
        patrol(board, row - 2, col - 1, step + 1)
        patrol(board, row - 1, col - 2, step + 1)
        patrol(board, row + 1, col - 2, step + 1)
        patrol(board, row + 2, col - 1, step + 1)
        patrol(board, row + 2, col + 1, step + 1)
        patrol(board, row + 1, col + 2, step + 1)
        patrol(board, row - 1, col + 2, step + 1)
        patrol(board, row - 2, col + 1, step + 1)
        board[row][col] = 0


def main():
    board = [[0] * SIZE for _ in range(SIZE)]
    patrol(board, SIZE - 1, SIZE - 1)


if __name__ == '__main__':
    main()
```
:::

::: details 动态规划：斐波那契数列

```python
"""
动态规划 —— 适用于有重叠子问题和最优子结构性质的问题。
用空间换时间，耗时往往远少于朴素递归解法。
"""


def fib(num, temp=None):
    """用递归 + 缓存计算 Fibonacci 数"""
    if temp is None:
        temp = {}
    if num in (1, 2):
        return 1
    if num not in temp:
        temp[num] = fib(num - 1, temp) + fib(num - 2, temp)
    return temp[num]
```

:::

::: tip 一个容易忽略的细节
原文用的是 `temp={}` 这样的可变默认参数来当缓存。它能工作，但属于典型的反模式——默认字典在函数定义时只创建一次，会在多次调用间共享。这里改成显式传入 `temp=None` 更安全。
:::

::: details 动态规划：子列表元素之和的最大值

**子列表**指索引连续的元素构成的列表。元素为 int，可能包含正整数、0 和负整数。

```text
输入：1 -2 3 5 -3 2     输出：8
输入：0 -2 3 5 -1 2     输出：9
输入：-9 -2 -3 -5 -3    输出：-2
```

```python
def main():
    items = list(map(int, input().split()))
    size = len(items)
    overall, partial = {}, {}
    overall[size - 1] = partial[size - 1] = items[size - 1]
    for i in range(size - 2, -1, -1):
        partial[i] = max(items[i], partial[i + 1] + items[i])
        overall[i] = max(partial[i], overall[i + 1])
    print(overall[0])


if __name__ == '__main__':
    main()
```

`partial` 记录「必须以当前元素结尾」的最大子列表和，`overall` 记录全局最大值。一次遍历即可，避免了二重循环。
:::

---

### 二、函数的使用方式

#### 2.1 函数是一等公民

Python 中函数可以像普通值一样对待：

- 函数可以赋值给变量
- 函数可以作为函数的参数
- 函数可以作为函数的返回值

这是高阶函数、装饰器、回调机制的基础。

#### 2.2 高阶函数与推导式

```python
items1 = list(map(lambda x: x ** 2, filter(lambda x: x % 2, range(1, 10))))
items2 = [x ** 2 for x in range(1, 10) if x % 2]
```

两行结果完全一样。多数情况下，**列表推导式比 `map` + `filter` 更易读**，这也是 Python 社区的主流建议。

#### 2.3 函数的参数类型

| 参数类型 | 写法 | 说明 |
| :--- | :--- | :--- |
| 位置参数 | `def f(a, b)` | 按位置传递，最常用 |
| 可变参数 | `def f(*args)` | 收集为元组 |
| 关键字参数 | `def f(**kwargs)` | 收集为字典 |
| 命名关键字参数 | `def f(a, *, b)` | `*` 之后必须用关键字传递 |

参数命名本身就是最重要的「元信息」。好的参数名能让调用方不看文档就猜出用法。

#### 2.4 闭包与作用域

Python 查找变量的顺序是 **LEGB**：

```text
Local → Embedded → Global → Built-in
局部作用域 → 嵌套作用域 → 全局作用域 → 内建作用域
```

两个关键字的作用：

- `global`：声明或定义全局变量——要么直接使用已有的全局变量，要么在全局作用域定义新变量。
- `nonlocal`：声明使用**嵌套作用域**的变量；该变量必须在外层函数中已经存在，否则报错。

#### 2.5 装饰器

::: details 基础版：记录函数执行时间

```python
from functools import wraps
from time import time


def record_time(func):
    """自定义装饰函数，输出执行耗时"""

    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time()
        result = func(*args, **kwargs)
        print(f'{func.__name__}: {time() - start}秒')
        return result

    return wrapper
```
:::

::: details 带参数的装饰器

如果不想让装饰器和 `print` 耦合，可以把输出方式作为参数传进去：

```python
from functools import wraps
from time import time


def record(output):
    """自定义带参数的装饰器"""

    def decorate(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            start = time()
            result = func(*args, **kwargs)
            output(func.__name__, time() - start)
            return result

        return wrapper

    return decorate
```

也可以用类来实现，通过 `__call__` 魔术方法让对象可以像函数一样调用：

```python
from functools import wraps
from time import time


class Record:
    """自定义装饰器类"""

    def __init__(self, output):
        self.output = output

    def __call__(self, func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            start = time()
            result = func(*args, **kwargs)
            self.output(func.__name__, time() - start)
            return result

        return wrapper
```

:::

::: info 取消装饰器
因为被装饰函数加了 `@wraps`，可以通过 `func.__wrapped__` 拿到装饰前的原始函数或类，从而在需要时绕过装饰器。
:::

::: details 用装饰器实现单例模式

```python
from functools import wraps


def singleton(cls):
    """装饰类的装饰器"""
    instances = {}

    @wraps(cls)
    def wrapper(*args, **kwargs):
        if cls not in instances:
            instances[cls] = cls(*args, **kwargs)
        return instances[cls]

    return wrapper


@singleton
class President:
    """总统（单例类）"""
    pass
```

这里其实已经用到了**闭包**——`instances` 被 `wrapper` 捕获并长期持有。

但这个版本**不是线程安全的**。加锁后：

```python
from functools import wraps
from threading import Lock


def singleton(cls):
    """线程安全的单例装饰器"""
    instances = {}
    locker = Lock()

    @wraps(cls)
    def wrapper(*args, **kwargs):
        if cls not in instances:
            with locker:
                if cls not in instances:
                    instances[cls] = cls(*args, **kwargs)
        return instances[cls]

    return wrapper
```

注意这里用了**双重检查加锁**：外层判断避免每次都加锁，内层判断避免多个线程排队后重复创建实例。
:::

---

### 三、面向对象相关知识

#### 3.1 三大支柱：封装、继承、多态

::: details 示例：工资结算系统

```python
"""
月薪结算系统
部门经理每月 15000；程序员每小时 200；
销售员 1800 底薪加销售额 5% 提成
"""
from abc import ABCMeta, abstractmethod


class Employee(metaclass=ABCMeta):
    """员工（抽象类）"""

    def __init__(self, name):
        self.name = name

    @abstractmethod
    def get_salary(self):
        """结算月薪（抽象方法）"""
        pass


class Manager(Employee):
    """部门经理"""

    def get_salary(self):
        return 15000.0


class Programmer(Employee):
    """程序员"""

    def __init__(self, name, working_hour=0):
        self.working_hour = working_hour
        super().__init__(name)

    def get_salary(self):
        return 200.0 * self.working_hour


class Salesman(Employee):
    """销售员"""

    def __init__(self, name, sales=0.0):
        self.sales = sales
        super().__init__(name)

    def get_salary(self):
        return 1800.0 + self.sales * 0.05


class EmployeeFactory:
    """创建员工的工厂（工厂模式：解耦对象使用者和对象本身）"""

    @staticmethod
    def create(emp_type, *args, **kwargs):
        emp_type = emp_type.upper()
        emp = None
        if emp_type == 'M':
            emp = Manager(*args, **kwargs)
        elif emp_type == 'P':
            emp = Programmer(*args, **kwargs)
        elif emp_type == 'S':
            emp = Salesman(*args, **kwargs)
        return emp


def main():
    emps = [
        EmployeeFactory.create('M', '曹操'),
        EmployeeFactory.create('P', '荀彧', 120),
        EmployeeFactory.create('P', '郭嘉', 85),
        EmployeeFactory.create('S', '典韦', 123000),
    ]
    for emp in emps:
        print('%s: %.2f元' % (emp.name, emp.get_salary()))


if __name__ == '__main__':
    main()
```
:::

#### 3.2 类与类之间的关系

| 关系 | 含义 |
| :--- | :--- |
| is-a | 继承 |
| has-a | 关联 / 聚合 / 合成 |
| use-a | 依赖 |

::: details 示例：扑克游戏

```python
"""
经验：符号常量总是优于字面常量，
枚举类型是定义符号常量的最佳选择
"""
from enum import Enum, unique
import random


@unique
class Suite(Enum):
    """花色"""

    SPADE, HEART, CLUB, DIAMOND = range(4)

    def __lt__(self, other):
        return self.value < other.value


class Card:
    """牌"""

    def __init__(self, suite, face):
        self.suite = suite
        self.face = face

    def show(self):
        suites = ['♠️', '♥️', '♣️', '♦️']
        faces = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
        return f'{suites[self.suite.value]} {faces[self.face]}'

    def __str__(self):
        return self.show()

    def __repr__(self):
        return self.show()


class Poker:
    """扑克"""

    def __init__(self):
        self.index = 0
        self.cards = [Card(suite, face)
                      for suite in Suite
                      for face in range(1, 14)]

    def shuffle(self):
        """洗牌（随机乱序）"""
        random.shuffle(self.cards)
        self.index = 0

    def deal(self):
        """发牌"""
        card = self.cards[self.index]
        self.index += 1
        return card

    @property
    def has_more(self):
        return self.index < len(self.cards)


class Player:
    """玩家"""

    def __init__(self, name):
        self.name = name
        self.cards = []

    def get_one(self, card):
        """摸一张牌"""
        self.cards.append(card)

    def sort(self, comp=lambda card: (card.suite, card.face)):
        """整理手上的牌"""
        self.cards.sort(key=comp)


def main():
    poker = Poker()
    poker.shuffle()
    players = [Player('东邪'), Player('西毒'), Player('南帝'), Player('北丐')]
    while poker.has_more:
        for player in players:
            player.get_one(poker.deal())
    for player in players:
        player.sort()
        print(player.name, end=': ')
        print(player.cards)


if __name__ == '__main__':
    main()
```

:::

::: note 兼容性提示
代码用 Emoji 字符表示四种花色，在某些不支持 Emoji 的系统上可能显示为方框。
:::

#### 3.3 对象的复制

| 类型 | 行为 |
| :--- | :--- |
| 浅复制 / 浅拷贝 | 只复制第一层对象，嵌套的可变对象仍共享引用 |
| 深复制 / 深拷贝 | 递归复制所有层级，完全独立 |

需要完整独立的副本时，用 `copy.deepcopy()`；只是想复制外层结构时用 `copy.copy()` 或切片即可。

#### 3.4 垃圾回收、循环引用和弱引用

Python 使用自动化内存管理，以**引用计数**为基础，同时引入**标记-清除**和**分代收集**作为辅助策略。

核心结构大致如下：

```c
typedef struct_object {
    /* 引用计数 */
    int ob_refcnt;
    /* 对象指针 */
    struct_typeobject *ob_type;
} PyObject;
```

```c
/* 增加引用计数 */
#define Py_INCREF(op)   ((op)->ob_refcnt++)
/* 减少引用计数 */
#define Py_DECREF(op) \
    if (--(op)->ob_refcnt != 0) \
        ; \
    else \
        __Py_Dealloc((PyObject *)(op))
```

**导致引用计数 +1 的情况：**

- 对象被创建，例如 `a = 23`
- 对象被引用，例如 `b = a`
- 对象作为参数传入函数，例如 `f(a)`
- 对象作为元素存入容器，例如 `list1 = [a, a]`

**导致引用计数 -1 的情况：**

- 对象的别名被显式销毁，例如 `del a`
- 对象的别名被赋予新对象，例如 `a = 24`
- 对象离开作用域，例如函数执行完毕后的局部变量
- 对象所在的容器被销毁，或从容器中删除

引用计数无法处理**循环引用**，而循环引用会导致内存泄漏：

```python
list1 = []
list2 = []
list1.append(list2)
list2.append(list1)
```

为此 Python 引入了标记-清除和分代收集：新对象在第一代，熬过一次垃圾检查就升到第二代，再熬一次升到第三代。

**触发垃圾回收的情况：**

- 调用 `gc.collect()`
- `gc` 模块的计数器达到阈值
- 程序退出

::: note 关于 `__del__`
如果循环引用中的两个对象都定义了 `__del__` 方法，`gc` 模块不知道该先调用哪个，因此不会销毁这些不可达对象。这个问题在 Python 3.6 中得到解决。另一种思路是用 `weakref` 模块构造弱引用，从根本上避免循环引用。
:::

#### 3.5 魔法属性和方法

《Python 魔法方法指南》里有一组很值得自己动手验证的问题：

- 自定义的对象能不能用运算符做运算？
- 自定义的对象能不能放到 `set` 中？能去重吗？
- 自定义的对象能不能作为 `dict` 的键？
- 自定义的对象能不能使用上下文语法（`with`）？

能回答出这几个问题，基本就理解了 `__eq__`、`__hash__`、`__enter__`/`__exit__` 等魔术方法的作用。

#### 3.6 混入（Mixin）

Mixin 是一种「多继承的小块能力」。下面的例子限制字典只能在 key 不存在时写入：

```python
class SetOnceMappingMixin:
    """自定义混入类"""
    __slots__ = ()

    def __setitem__(self, key, value):
        if key in self:
            raise KeyError(str(key) + ' already set')
        return super().__setitem__(key, value)


class SetOnceDict(SetOnceMappingMixin, dict):
    """自定义字典"""
    pass


my_dict = SetOnceDict()
try:
    my_dict['username'] = 'jackfrued'
    my_dict['username'] = 'hellokitty'
except KeyError:
    pass
print(my_dict)
```

#### 3.7 元编程与元类

::: details 用元类实现单例模式

```python
import threading


class SingletonMeta(type):
    """自定义元类"""

    def __init__(cls, *args, **kwargs):
        cls.__instance = None
        cls.__lock = threading.Lock()
        super().__init__(*args, **kwargs)

    def __call__(cls, *args, **kwargs):
        if cls.__instance is None:
            with cls.__lock:
                if cls.__instance is None:
                    cls.__instance = super().__call__(*args, **kwargs)
        return cls.__instance


class President(metaclass=SingletonMeta):
    """总统（单例类）"""
    pass
```

和上一节的装饰器版本对比一下：装饰器作用在「类创建之后」，元类则介入「类创建和实例化的全过程」。
:::

#### 3.8 设计原则与 GoF 模式

面向对象设计原则，加粗字母合起来就是 **SOLID**：

| 原则 | 含义 |
| :--- | :--- |
| 单一职责原则（**S**RP） | 一个类只做该做的事，类设计要高内聚 |
| 开闭原则（**O**CP） | 对扩展开放，对修改关闭 |
| 依赖倒转原则（DIP） | 面向抽象编程（弱类型语言中已被弱化） |
| 里氏替换原则（**L**SP） | 任何时候都能用子类对象替换父类对象 |
| 接口隔离原则（**I**SP） | 接口要小而专，不要大而全（Python 中没有接口概念） |
| 合成聚合复用原则（CARP） | 优先使用强关联关系而非继承关系复用代码 |
| 最少知识原则（迪米特法则，Lo**D**） | 不要给没有必然联系的对象发消息 |

GoF 设计模式常见分类：

- **创建型**：单例、工厂、建造者、原型
- **结构型**：适配器、门面（外观）、代理
- **行为型**：迭代器、观察者、状态、策略

::: details 示例：可插拔的哈希算法（策略模式）

```python
class StreamHasher:
    """哈希摘要生成器（策略模式）"""

    def __init__(self, alg='md5', size=4096):
        self.size = size
        self.hasher = getattr(__import__('hashlib'), alg.lower())()

    def __call__(self, stream):
        return self.to_digest(stream)

    def to_digest(self, stream):
        """生成十六进制形式的摘要"""
        for buf in iter(lambda: stream.read(self.size), b''):
            self.hasher.update(buf)
        return self.hasher.hexdigest()


def main():
    hasher1 = StreamHasher()
    with open('Python-3.7.1.tgz', 'rb') as stream:
        print(hasher1.to_digest(stream))
    hasher2 = StreamHasher('sha1')
    with open('Python-3.7.1.tgz', 'rb') as stream:
        print(hasher2(stream))


if __name__ == '__main__':
    main()
```

文件名只是示例，运行时换成实际存在的文件即可。
:::

---

### 四、迭代器和生成器

**迭代器**相关的魔术方法是 `__iter__` 和 `__next__`；**生成器**有两种创建方式：生成器表达式和 `yield` 关键字。

同一件事的两种写法：

```python
def fib(num):
    """生成器"""
    a, b = 0, 1
    for _ in range(num):
        a, b = b, a + b
        yield a


class Fib:
    """迭代器"""

    def __init__(self, num):
        self.num = num
        self.a, self.b = 0, 1
        self.idx = 0

    def __iter__(self):
        return self

    def __next__(self):
        if self.idx < self.num:
            self.a, self.b = self.b, self.a + self.b
            self.idx += 1
            return self.a
        raise StopIteration()
```

生成器写起来更简洁，而且天然支持惰性求值；迭代器类则更适合需要维护复杂状态的场景。

---

### 五、并发编程

Python 中实现并发有三种方案：**多线程、多进程和异步 I/O**。

好处是提升执行效率、改善用户体验；坏处是程序不易开发和调试，而且对其他程序不够友好。

#### 5.1 三种方案的取舍

| 方案 | 适用场景 | 主要限制 |
| :--- | :--- | :--- |
| 多线程 | I/O 密集、需要共享状态 | 受 GIL 限制，无法利用多核 |
| 多进程 | CPU 密集、可拆分计算 | 进程间通信成本高、占内存 |
| 异步 I/O | 大量等待、高并发网络请求 | 需要改写为协程写法 |

#### 5.2 多线程

Python 提供了 `Thread` 类，辅以 `Lock`、`Condition`、`Event`、`Semaphore` 和 `Barrier`。

::: note 进程与线程
- **进程**：操作系统分配内存的基本单位，一个进程可以包含一个或多个线程
- **线程**：操作系统分配 CPU 的基本单位

:::

Python 中有 **GIL**（全局解释器锁）防止多个线程同时执行本地字节码。这对 CPython 是必要的，因为它的内存管理不是线程安全的。也正因为 GIL，**多线程无法发挥 CPU 的多核特性**。

::: details 示例：多线程生成缩略图

```python
import glob
import os
import threading

from PIL import Image

PREFIX = 'thumbnails'


def generate_thumbnail(infile, size, format='PNG'):
    """生成指定图片文件的缩略图"""
    file, ext = os.path.splitext(infile)
    file = file[file.rfind('/') + 1:]
    outfile = f'{PREFIX}/{file}_{size[0]}_{size[1]}.{ext}'
    img = Image.open(infile)
    img.thumbnail(size, Image.Resampling.LANCZOS)
    img.save(outfile, format)


def main():
    if not os.path.exists(PREFIX):
        os.mkdir(PREFIX)
    for infile in glob.glob('images/*.png'):
        for size in (32, 64, 128):
            threading.Thread(
                target=generate_thumbnail,
                args=(infile, (size, size))
            ).start()


if __name__ == '__main__':
    main()
```

:::

::: tip Pillow 版本差异
老版本代码常用 `Image.ANTIALIAS`，它在 Pillow 10 中已被移除，改用 `Image.Resampling.LANCZOS`。
:::

::: details 示例：用锁保护临界资源

```python
import time
import threading
from concurrent.futures import ThreadPoolExecutor


class Account:
    """银行账户"""

    def __init__(self):
        self.balance = 0.0
        self.lock = threading.Lock()

    def deposit(self, money):
        # 通过锁保护临界资源
        with self.lock:
            new_balance = self.balance + money
            time.sleep(0.001)
            self.balance = new_balance


class AddMoneyThread(threading.Thread):
    """自定义线程类"""

    def __init__(self, account, money):
        self.account = account
        self.money = money
        # 自定义线程的初始化方法中必须调用父类方法
        super().__init__()

    def run(self):
        self.account.deposit(self.money)


def main():
    account = Account()
    # 创建线程池
    pool = ThreadPoolExecutor(max_workers=10)
    futures = []
    for _ in range(100):
        # 方式 1：threading.Thread(target=account.deposit, args=(1,)).start()
        # 方式 2：AddMoneyThread(account, 1).start()
        # 方式 3：交给线程池执行
        future = pool.submit(account.deposit, 1)
        futures.append(future)
    pool.shutdown()
    for future in futures:
        future.result()
    print(account.balance)


if __name__ == '__main__':
    main()
```

没有锁保护时，100 个线程各存 1 元，最终结果通常远小于 100——这就是典型的竞态条件。
:::

::: details 示例：用 Condition 调度存取款线程

目标：5 个线程存钱，5 个线程取钱；余额不足时取钱线程等待，存钱线程存入后唤醒它们。

```python
from concurrent.futures import ThreadPoolExecutor
from random import randint
from time import sleep
import threading


class Account:
    """银行账户"""

    def __init__(self, balance=0):
        self.balance = balance
        lock = threading.Lock()
        self.condition = threading.Condition(lock)

    def withdraw(self, money):
        """取钱"""
        with self.condition:
            while money > self.balance:
                self.condition.wait()
            new_balance = self.balance - money
            sleep(0.001)
            self.balance = new_balance

    def deposit(self, money):
        """存钱"""
        with self.condition:
            new_balance = self.balance + money
            sleep(0.001)
            self.balance = new_balance
            self.condition.notify_all()


def add_money(account):
    while True:
        money = randint(5, 10)
        account.deposit(money)
        print(threading.current_thread().name, ':', money, '====>', account.balance)
        sleep(0.5)


def sub_money(account):
    while True:
        money = randint(10, 30)
        account.withdraw(money)
        print(threading.current_thread().name, ':', money, '<====', account.balance)
        sleep(1)


def main():
    account = Account()
    with ThreadPoolExecutor(max_workers=10) as pool:
        for _ in range(5):
            pool.submit(add_money, account)
            pool.submit(sub_money, account)


if __name__ == '__main__':
    main()
```

几个概念的对应关系：

- 多个线程竞争一个资源 → 保护临界资源 → 锁（`Lock` / `RLock`）
- 多个线程竞争多个资源（线程数 > 资源数）→ 信号量（`Semaphore`）
- 多个线程需要调度 → 暂停与唤醒 → `Condition`
:::

#### 5.3 多进程

多进程能有效绕开 GIL。主要类是 `Process`，辅助类与 `threading` 模块类似；进程间共享数据可以用管道、套接字等。`multiprocessing.Queue` 基于管道和锁机制，提供了多个进程共享的队列。

::: details 示例：进程池判断素数

```python
"""
多进程和进程池的使用

单线程执行耗时：real 0m11.512s，user 0m39.319s
用户时间约为实际时间的 4 倍，
说明程序通过多进程用满了 CPU 的 4 个核心。
"""
import concurrent.futures
import math

PRIMES = [
    1116281, 1297337, 104395303, 472882027,
    533000389, 817504243, 982451653,
    112272535095293, 112582705942171, 112272535095293,
    115280095190773, 115797848077099, 1099726899285419
] * 5


def is_prime(n):
    """判断素数"""
    if n % 2 == 0:
        return False
    sqrt_n = int(math.floor(math.sqrt(n)))
    for i in range(3, sqrt_n + 1, 2):
        if n % i == 0:
            return False
    return True


def main():
    with concurrent.futures.ProcessPoolExecutor() as executor:
        for number, prime in zip(PRIMES, executor.map(is_prime, PRIMES)):
            print('%d is prime: %s' % (number, prime))


if __name__ == '__main__':
    main()
```
:::

::: tip 多线程 vs 多进程
**用多线程：**
1. 程序需要维护很多共享状态（尤其是可变状态）；Python 的列表、字典、集合都是线程安全的，代价较小
2. 程序大量时间花在 I/O 上，没有太多并行计算需求，也不占太多内存

**用多进程：**
1. 计算密集型任务（字节码操作、数据处理、科学计算）
2. 输入能并行分块，且结果可以合并
3. 内存使用没有限制，且不强依赖 I/O（读写文件、套接字等）
:::

#### 5.4 异步 I/O

异步任务从调度程序的任务队列中挑选执行，调度程序以交叉形式运行它们。执行顺序取决于任务是否愿意让出 CPU，因此需要通过回调或 `future` 对象获取结果。

Python 3 通过 `asyncio` 模块以及 `async` / `await` 关键字（3.7 起正式成为关键字）支持异步处理。

::: details 示例：并发筛选素数与计算平方

```python
import asyncio


def num_generator(m, n):
    """指定范围的数字生成器"""
    yield from range(m, n + 1)


async def prime_filter(m, n):
    """素数过滤器"""
    primes = []
    for i in num_generator(m, n):
        flag = True
        for j in range(2, int(i ** 0.5 + 1)):
            if i % j == 0:
                flag = False
                break
        if flag:
            print('Prime =>', i)
            primes.append(i)
        await asyncio.sleep(0.001)
    return tuple(primes)


async def square_mapper(m, n):
    """平方映射器"""
    squares = []
    for i in num_generator(m, n):
        print('Square =>', i * i)
        squares.append(i * i)
        await asyncio.sleep(0.001)
    return squares


def main():
    loop = asyncio.get_event_loop()
    future = asyncio.gather(prime_filter(2, 100), square_mapper(1, 100))
    future.add_done_callback(lambda x: print(x.result()))
    loop.run_until_complete(future)
    loop.close()


if __name__ == '__main__':
    main()
```

`get_event_loop()` 获得默认事件循环，`gather()` 返回一个 `future` 对象，`add_done_callback()` 添加完成时的回调，`run_until_complete()` 等待协程执行结果。

:::

::: note 新版本写法
Python 3.10 起 `get_event_loop()` 已不推荐，现代写法是直接 `asyncio.run(main())`，并用 `asyncio.create_task()` 管理任务。
:::

::: details 示例：用 aiohttp 异步抓取网页标题

```python
import asyncio
import re
import aiohttp

PATTERN = re.compile(r'\<title\>(?P<title>.*)\<\/title\>')


async def fetch_page(session, url):
    async with session.get(url, ssl=False) as resp:
        return await resp.text()


async def show_title(url):
    async with aiohttp.ClientSession() as session:
        html = await fetch_page(session, url)
        print(PATTERN.search(html).group('title'))


def main():
    urls = (
        'https://www.python.org/',
        'https://git-scm.com/',
        'https://www.jd.com/',
        'https://www.taobao.com/',
        'https://www.douban.com/'
    )
    loop = asyncio.get_event_loop()
    tasks = [show_title(url) for url in urls]
    loop.run_until_complete(asyncio.wait(tasks))
    loop.close()


if __name__ == '__main__':
    main()
```

:::

::: tip 异步 I/O vs 多进程
当程序不需要真正的并发或并行，更多依赖异步处理和回调时，`asyncio` 是很好的选择。如果程序中有大量等待与休眠，也应该考虑它——它很适合编写没有实时数据处理需求的 Web 应用服务器。
:::

#### 5.5 更大规模的并发

Python 还有 `joblib`、`PyMP` 等处理并行任务的第三方库。实际开发中提升系统可扩展性和并发性，通常有两条路：

- **垂直扩展**：增加单个节点的处理能力
- **水平扩展**：把单个节点变成多个节点

可以通过**消息队列**实现应用程序解耦。消息队列相当于多线程同步队列的扩展版：不同机器上的应用相当于线程，共享的分布式消息队列就是原来的 `Queue`。

消息队列（面向消息的中间件）最流行、最标准化的实现是 **AMQP**（高级消息队列协议），源于金融行业，提供排队、路由、可靠传输、安全等功能，著名实现包括 Apache ActiveMQ、RabbitMQ。

要实现任务异步化，可以用 **Celery**——Python 编写的分布式任务队列，基于 RabbitMQ 或 Redis 作为消息代理。

---

### 写在最后

这五天的内容看着杂，其实主线很清晰：

1. **数据结构与算法**决定你怎么组织信息、怎么衡量方案的优劣
2. **函数**是 Python 里最基本的抽象单元，闭包和装饰器让抽象可以复用
3. **面向对象**提供更大的组织粒度，设计原则决定代码能不能长期演进
4. **迭代器与生成器**让你用更少的内存处理更大的数据流
5. **并发编程**决定程序能不能把多核和等待时间利用起来

==知识点本身不难，难的是在合适的场景想起合适的工具。== 这份笔记最有用的用法，是遇到具体问题时回来翻一翻对应小节，而不是从头读到尾。

> 学语言不是为了记住所有 API，而是为了在需要的时候，知道自己该去查什么。
