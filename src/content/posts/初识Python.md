---
title: 初识 Python：从语言概览到第一个程序
published: 2026-08-01
description: "《Python 100 天》Day 01 的学习笔记整理：Python 的来历与优缺点、三大平台的环境安装、第一个程序的编写与运行，以及常用开发工具选型。"
category: 教程
tags: [Python, 入门, 环境配置]
series: "python-100-days"
seriesOrder: 1

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

这是《Python 100 天》第一天的内容整理。第一天不讲语法，只做三件事：**认识这门语言、把环境装好、让屏幕上出现 `hello, world!`**。

看起来简单，但这一天的选择会影响后面 99 天的体验——尤其是环境变量有没有配好、编辑器选得顺不顺手。

---

### 一、Python 简介

#### 1.1 一段简短的历史

| 时间 | 事件 |
| :--- | :--- |
| 1989 年圣诞节 | Guido van Rossum 开始写 Python 的编译器 |
| 1991 年 2 月 | 第一个 Python 编译器/解释器诞生，用 C 语言实现，可调用 C 库；已支持类、函数、异常处理、列表和字典 |
| 1994 年 1 月 | Python 1.0 正式发布 |
| 2000 年 10 月 16 日 | Python 2.0 发布，加入完整垃圾回收与 Unicode 支持，社区生态开始形成 |
| 2008 年 12 月 3 日 | Python 3.0 发布，与 2.x 不完全兼容 |

版本号形如 `A.B.C`：

- **A**：大版本，整体重写或出现不向后兼容的改动时增加
- **B**：功能更新，出现新特性时增加
- **C**：小改动，修个 Bug 就增加

::: note 关于原文的版本号
原始笔记写于 Python 3.7.x 时代，文中提到的版本信息是当时的历史背景。Python 2 已在 2020 年停止维护，现在学习请直接安装 Python 3 的最新稳定版，具体版本以[官方网站](https://www.python.org)为准。
:::

#### 1.2 优点与缺点

**优点：**

1. 简单明确，做一件事通常只有一种明显的方法
2. 学习曲线低，相比其他语言更容易上手
3. 开放源代码，拥有强大的社区和生态圈
4. 解释型语言，天生具备平台可移植性
5. 同时支持面向对象和函数式两种主流编程范式
6. 可扩展、可嵌入，比如在 Python 中调用 C/C++ 代码
7. 代码规范程度高、可读性强

**缺点：**

1. 执行效率稍低，计算密集型任务通常由 C/C++ 来实现
2. 源码以 `.py` 形式交付，难以真正加密；不过现在很多公司卖的是服务而不是软件，这个问题被弱化了
3. 可选框架太多（光 Web 框架就有上百个），选择多也意味着容易踩坑

::: tip 「做一件事只有一种方法」
这是 Python 的设计哲学之一，也是 `import this` 输出的《Python 之禅》里的一条。初学时不必纠结，写久了自然会体会到它带来的可读性收益。
:::

#### 1.3 应用领域

Web 应用开发、云基础设施、DevOps、网络数据采集（爬虫）、数据分析挖掘、机器学习等领域都有 Python 的身影。

对应的岗位也很丰富：Web 后端开发、数据接口开发、自动化运维、自动化测试、科学计算与可视化、数据分析、量化交易、机器人开发、自然语言处理、图像识别等。

---

### 二、安装 Python 解释器

官方的 Python 解释器用 C 语言实现，使用最广，通常称为 **CPython**。除此之外还有 Java 实现的 Jython、C# 实现的 IronPython，以及 PyPy、Brython、Pyston 等其他实现，入门阶段先不用考虑。

#### 2.1 Windows

从[Python 官网](https://www.python.org)下载 Windows 安装程序（`.exe`）。

几个关键选项：

- 安装时勾选 **Add Python 3.x to PATH**，省去手动配置环境变量
- 选择自定义安装，在 `Optional Features` 界面把 `pip`、`tcl/tk`、`Python test suite` 都勾上
- 安装路径建议自定义，并且**不要包含中文**
- 看到 `Setup was successful` 就说明装好了

::: warning 运行时报缺少动态链接库
- 提示 `api-ms-win-crt*.dll` 缺失：安装 [Visual C++ Redistributable for Visual Studio 2015](https://www.microsoft.com/zh-cn/download/details.aspx?id=48145)，或参考相关分析文章处理
- 更新 DirectX 之后出现 DLL 缺失：可以用 DirectX 修复工具修复
:::

#### 2.2 Linux（源码编译，以 CentOS 为例）

Linux 一般自带 Python 2.x，要装 3.x 可以从源码构建：

**1. 安装依赖库**

```bash
yum -y install wget gcc zlib-devel bzip2-devel openssl-devel ncurses-devel sqlite-devel readline-devel tk-devel gdbm-devel db4-devel libpcap-devel xz-devel libffi-devel
```

**2. 下载并解压源码**

```bash
wget https://www.python.org/ftp/python/3.7.3/Python-3.7.3.tgz
xz -d Python-3.7.3.tar.xz
tar -xvf Python-3.7.3.tar
```

**3. 配置并安装**

```bash
cd Python-3.7.3
./configure --prefix=/usr/local/python37 --enable-optimizations
make && make install
```

**4. 修改 `~/.bash_profile`，配置 PATH**

```bash
cd ~
vim .bash_profile
```

在文件里加上：

```bash
export PATH=$PATH:/usr/local/python37/bin
```

**5. 让配置生效**

```bash
source .bash_profile
```

::: note 现在有更省事的选择
原文演示的是源码编译。实际开发中，用系统的包管理器（如 `apt`、`dnf`）或 `pyenv`、`uv` 等版本管理工具会更方便，也能更干净地管理多个 Python 版本。
:::

#### 2.3 macOS

macOS 自带 Python 2.x，可以从[Python 官网](https://www.python.org)下载 `.pkg` 安装包安装 Python 3。装好之后：

- `python` 命令通常仍指向自带的 2.x
- `python3` 命令指向新装的 3.x

::: tip 建议
为了避免搞混，习惯上直接用 `python3` / `pip3` 是一套稳妥的做法。如果通过 Homebrew 安装了 Python 3，也可以按 Brew 的提示配置 PATH，让 `python` 指向 3.x。
:::

---

### 三、运行第一个 Python 程序

#### 3.1 确认版本

Windows 命令行：

```bash
python --version
```

Linux / macOS 终端：

```bash
python3 --version
```

也可以先输入 `python` 或 `python3` 进入交互式环境，再执行：

```python
import sys

print(sys.version_info)
print(sys.version)
```

#### 3.2 编写源代码

用文本编辑器写一个 `hello.py` 文件，内容只有一行：

```python
print('hello, world!')
```

原文推荐 Sublime 或 Visual Studio Code 这类高级文本编辑器——别用系统自带的记事本，编码和缩进都会给你添麻烦。

#### 3.3 运行程序

切换到文件所在目录：

```bash
python hello.py
```

或：

```bash
python3 hello.py
```

屏幕上输出 `hello, world!`，环境就算彻底通了。

#### 3.4 代码中的注释

注释用于解释代码的作用，增强可读性和可维护性；也可以把暂时不想执行的代码注释掉，这在调试时很常用。注释在编译前会被移除，不影响运行结果。

- **单行注释**：以 `#` 和一个空格开头
- **多行注释**：三个引号开头，三个引号结尾

```python
"""
第一个Python程序 - hello, world!
向伟大的Dennis M. Ritchie先生致敬

Version: 0.1
Author: 骆昊
"""

print('hello, world!')
# print("你好,世界！")
print('你好', '世界')
print('hello', 'world', sep=', ', end='!')
print('goodbye, world', end='!\n')
```

最后两行顺带展示了 `print()` 的两个参数：`sep` 指定多个值之间的分隔符，`end` 指定结尾字符（默认是换行）。

---

### 四、开发工具选型

#### 4.1 IDLE —— 自带的集成开发环境

IDLE 会随 Python 一起安装，胜在方便，但用户体验一般，实际开发中很少有人长期用它。

![IDLE 界面](/images/posts/python-intro/python-idle.png)

#### 4.2 IPython —— 更好的交互式解释器

IPython 是增强版的交互式解释器，编辑和交互能力比原生环境强很多。

```bash
pip install ipython
```

或：

```bash
pip3 install ipython
```

装好后执行 `ipython` 启动：

![IPython 界面](/images/posts/python-intro/python-ipython.png)

顺带一提，Jupyter 也经常和 IPython 一起安装，做数据分析时几乎人手一个。

#### 4.3 Sublime Text —— 轻量高级编辑器

![Sublime Text 界面](/images/posts/python-intro/python-sublime.png)

从[官方网站](https://www.sublimetext.com/)下载安装 Sublime Text 3 或 2。

**安装 Package Control（两种方式任选其一）**

方式一：通过快捷键 Ctrl + 反引号，或在 View 菜单中选择 Show Console 打开控制台，粘贴对应版本的代码。

Sublime 3：

```python
import urllib.request, os
pf = 'Package Control.sublime-package'
ipp = sublime.installed_packages_path()
urllib.request.install_opener(
    urllib.request.build_opener(urllib.request.ProxyHandler())
)
open(os.path.join(ipp, pf), 'wb').write(
    urllib.request.urlopen('http://sublime.wbond.net/' + pf.replace(' ', '%20')).read()
)
```

Sublime 2：

```python
import urllib2, os
pf = 'Package Control.sublime-package'
ipp = sublime.installed_packages_path()
os.makedirs(ipp) if not os.path.exists(ipp) else None
urllib2.install_opener(
    urllib2.build_opener(urllib2.ProxyHandler())
)
open(os.path.join(ipp, pf), 'wb').write(
    urllib2.urlopen('http://sublime.wbond.net/' + pf.replace(' ', '%20')).read()
)
print('Please restart Sublime Text to finish installation')
```

方式二：浏览器打开 `https://sublime.wbond.net/Package%20Control.sublime-package` 下载安装包，放到 Sublime 安装目录下的 `Installed Packages` 文件夹，重启即可。

**推荐插件**

| 插件 | 用途 |
| :--- | :--- |
| SublimeCodeIntel | 代码自动补全 |
| Emmet | 前端代码模板 |
| Git | 版本控制 |
| Python PEP8 Autoformat | PEP 8 自动格式化 |
| ConvertToUTF8 | 本地编码转 UTF-8 |

安装方式：`Preference` 菜单 → `Package Control`，或按 `Ctrl + Shift + P` 打开命令面板，输入 `Install Package`，再搜索插件名。

::: tip 其实 VS Code 可能更合适
[Visual Studio Code](https://code.visualstudio.com/)不花钱，而且功能更完整、生态更强。原文也是这么建议的——如果不是特别偏爱轻量编辑器，直接从 VS Code 开始会更省事。
:::

#### 4.4 PyCharm —— Python 开发神器

![PyCharm 界面](/images/posts/python-intro/python-pycharm.png)

PyCharm 是功能最完整的 Python IDE，安装、配置和使用单独整理在《玩转 PyCharm》里（原始课程笔记中的另一篇）。入门阶段先用编辑器把语法跑熟，等项目变复杂了再切 IDE 也不迟。

---

### 五、动手练习

::: details 练习 1：在交互式环境里输入 `import this`

```python
import this
```

执行后可以看到 Tim Peters 撰写的《Python 之禅》。里面讲的道理不只适用于 Python，也适用于其他编程语言。

原文把内容放在《Python 之禅》这篇笔记里，这里只提一句最出名的结尾：

```text
Beautiful is better than ugly.
Simple is better than complex.
...
Readability counts.
```
:::

::: details 练习 2：用 turtle 画一个正方形

`turtle` 是 Python 内置模块，特别适合程序设计初体验。它最早是 Logo 语言的一部分——Logo 是 Wally Feurzig 和 Seymour Papert 在 1966 年发明的编程语言。

```python
import turtle

turtle.pensize(4)
turtle.pencolor('red')

turtle.forward(100)
turtle.right(90)
turtle.forward(100)
turtle.right(90)
turtle.forward(100)
turtle.right(90)
turtle.forward(100)

turtle.mainloop()
```

原文配套代码里还有画国旗和画小猪佩奇的版本，感兴趣的可以自己翻出来玩玩。
:::

---

### 写在最后

第一天真正要带走的只有三件事：

1. Python 是什么、适合做什么——知道它强在哪里、弱在哪里
2. 本机环境能跑起来——`python3 --version` 有输出，`python3 hello.py` 能打印结果
3. 有一个用着顺手的工具——编辑器或 IDE 都行，别在配置上卡太久

> 环境配置是最容易劝退新人的一关，但也是一次性成本。跨过去之后，后面就是写代码本身的事了。
