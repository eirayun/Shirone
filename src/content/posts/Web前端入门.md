---
title: Web 前端入门
published: 2026-09-08
description: "系统整理 Web 前端入门的核心知识点：HTML 标签、CSS 渲染、JavaScript 行为与主流前端框架，附可运行示例。"
category: 教程
tags: [Python, Web前端, HTML, CSS]
series: "python-100-days"
seriesOrder: 20

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

这是《Python 100 天》Day 31～35 的学习笔记整理。五天的内容从 HTML 标签写到 CSS 渲染，再到 JavaScript 行为和前端框架——从「页面长什么样」一路走到「页面怎么动起来」。

原文是一份密密麻麻的提纲，这里把它重新组织成一篇可以当作**速查手册**来读的长文：标签分类、选择器、CSS 属性、事件类型和框架对比整理成表格，长代码放进折叠块，需要时展开，不需要时不影响阅读节奏。

> 这份笔记的价值不在「看完」，而在「动手时能不能立刻翻到」。建议把它当字典用。

---

### 一、Web 前端概述

HTML 是用来描述网页的一种语言，全称是 Hyper-Text Markup Language，即超文本标记语言。我们浏览网页时看到的文字、按钮、图片、视频等元素，它们都是通过 HTML 书写并通过浏览器来呈现的。

::: note 插图来源
本文使用的部分插图来自 *Jon Duckett* 的 *[HTML and CSS: Design and Build Websites](https://www.amazon.cn/dp/1118008189/ref=sr_1_5?__mk_zh_CN=%E4%BA%9A%E9%A9%AC%E9%80%8A%E7%BD%91%E7%AB%99&keywords=html+%26+css&qid=1554609325&s=gateway&sr=8-5)* 一书，这是一本非常棒的前端入门书，有兴趣的读者可以在亚马逊或者其他网站上找到该书的购买链接。
:::

#### 1.1 HTML 简史

| 时间 | 里程碑 |
| :--- | :--- |
| 1991 年 10 月 | 一份非正式的 [欧洲核子研究中心（CERN）](https://zh.wikipedia.org/wiki/%E6%AD%90%E6%B4%B2%E6%A0%B8%E5%AD%90%E7%A0%94%E7%A9%B6%E7%B5%84%E7%B9%94) 文件首次公开 18 个 HTML 标签，作者是物理学家 [蒂姆·伯纳斯-李](https://zh.wikipedia.org/wiki/%E8%92%82%E5%A7%86%C2%B7%E4%BC%AF%E7%BA%B3%E6%96%AF-%E6%9D%8E)。他是 [万维网](https://zh.wikipedia.org/wiki/%E4%B8%87%E7%BB%B4%E7%BD%91) 的发明者，也是 [万维网联盟](https://zh.wikipedia.org/wiki/%E4%B8%87%E7%BB%B4%E7%BD%91%E8%81%94%E7%9B%9F) 的主席 |
| 1995 年 11 月 | HTML 2.0 标准发布（RFC 1866） |
| 1997 年 1 月 | HTML 3.2 作为 [W3C](https://zh.wikipedia.org/wiki/W3C) 推荐标准发布 |
| 1997 年 12 月 | HTML 4.0 作为 W3C 推荐标准发布 |
| 1999 年 12 月 | HTML 4.01 作为 W3C 推荐标准发布 |
| 2008 年 1 月 | HTML5 由 W3C 作为工作草案发布 |
| 2011 年 5 月 | W3C 将 HTML5 推进至「最终征求」（Last Call）阶段 |
| 2012 年 12 月 | W3C 指定 HTML5 进入「候选推荐」阶段 |
| 2014 年 10 月 | HTML5 作为稳定 W3C 推荐标准发布，标准化完成 |

#### 1.2 HTML5 新特性

| 方向 | 新特性 |
| :--- | :--- |
| 原生多媒体 | 引入 `audio` 和 `video` 标签 |
| 可编程内容 | 引入 `canvas` 标签 |
| 语义 Web | 引入 `article`、`aside`、`details`、`figure`、`footer`、`header`、`nav`、`section`、`summary` 等标签 |
| 表单控件 | 引入日历、邮箱、搜索、滑条等新控件 |
| 离线存储 | 更好地支持 `localStorage` 和 `sessionStorage` |
| 其他能力 | 支持定位、拖放、WebSocket、后台任务等 |

---

### 二、使用标签承载内容

<img src="https://gitee.com/jackfrued/mypic/raw/master/20211107163448.png" style="zoom:35%">

<img src="https://gitee.com/jackfrued/mypic/raw/master/20211107163741.png" style="zoom:75%">

#### 2.1 文档结构

HTML 文档是一棵嵌套的树：最外层是 `html`，其下分为 `head` 和 `body` 两部分。

| 层级 | 标签 | 说明 |
| :--- | :--- | :--- |
| 根元素 | `html` | 整个文档的根 |
| 头部 | `head` | 包含 `title`（标题）和 `meta`（元信息） |
| 主体 | `body` | 页面中可见的内容 |

#### 2.2 文本

文本类标签覆盖标题、段落、上下标、空白与折行，以及一组语义化标签：

| 类别 | 标签 | 说明 |
| :--- | :--- | :--- |
| 标题和段落（heading / paragraph） | `h1`～`h6`、`p` | 组织文本层级 |
| 上标（superscript）和下标（subscript） | `sup`、`sub` | 数学公式与化学式的常用标签 |
| 空白 | — | 白色空间折叠 |
| 折行（break）和水平标尺（horizontal ruler） | `br`、`hr` | 换行与分隔线 |
| 加粗和强调 | `strong` | 语义化标签 |
| 引用 | `blockquote` | 语义化标签 |
| 缩写词和首字母缩写词 | `abbr` / `acronym` | 语义化标签 |
| 引文 | `cite` | 语义化标签 |
| 所有者联系信息 | `address` | 语义化标签 |
| 内容的修改 | `ins` / `del` | 语义化标签 |

#### 2.3 列表

| 列表类型 | 标签 |
| :--- | :--- |
| 有序列表（ordered list） | `ol` / `li` |
| 无序列表（unordered list） | `ul` / `li` |
| 定义列表（definition list） | `dl` / `dt` / `dd` |

#### 2.4 链接

链接（`anchor`）按用途分为三类：页面链接、锚链接和功能链接。

#### 2.5 图像

使用图像时，首先要确定图像的**存储位置**（相对路径或绝对路径），然后考虑**图像及其宽高**。

![相对路径示意](/images/posts/web-frontend-2/相对路径.png)

*图：图像的相对路径示意*

在格式选择上，需要在 JPEG、GIF 和 PNG 之间权衡；此外还可以使用矢量图。语义化方面，可以用 `figure` / `figcaption` 为图像配上说明文字。

| 图像格式 | 说明 |
| :--- | :--- |
| JPEG | 可选格式之一 |
| GIF | 可选格式之一 |
| PNG | 可选格式之一 |
| 矢量图 | 与位图相对的另一种选择 |

#### 2.6 表格

| 知识点 | 标签 / 属性 |
| :--- | :--- |
| 基本的表格结构 | `table` / `tr` / `td` / `th` |
| 表格的标题 | `caption` |
| 跨行和跨列 | `rowspan` 属性 / `colspan` 属性 |
| 长表格 | `thead` / `tbody` / `tfoot` |

#### 2.7 表单

表单有三个重要属性：`action`、`method` 和 `enctype`。控件的核心是 `input` 的 `type` 属性：

| 类型 | `type` 取值 |
| :--- | :--- |
| 文本类 | `text`（文本框）、`password`（密码框）、`number`（数字框）、`email`（邮箱）、`tel`（电话）、`date`（日期）、`range`（滑条）、`url`（URL）、`search`（搜索） |
| 选择类 | `radio`（单选按钮）、`checkbox`（复选按钮） |
| 其他 | `file`（文件上传）、`hidden`（隐藏域） |
| 按钮 | `submit`（提交按钮）、`image`（图像按钮）、`reset`（重置按钮） |

除 `input` 之外，表单还包含下拉列表 `select` / `option`、多行文本的文本域 `textarea`，以及用于组合表单元素的 `fieldset` / `legend`。

#### 2.8 音视频

音视频部分涉及视频格式和播放器、视频托管服务，以及添加视频前的准备工作。落到代码上，就是 `video` 和 `audio` 两个标签及其属性：

| 标签 | 属性 |
| :--- | :--- |
| `video` | `autoplay`、`controls`、`loop`、`muted`、`preload`、`src` |
| `audio` | `autoplay`、`controls`、`loop`、`muted`、`preload`、`src`、`width`、`height`、`poster` |

#### 2.9 窗口

| 类别 | 标签 | 说明 |
| :--- | :--- | :--- |
| 框架集 | `frameset` / `frame` | 过时，不建议使用 |
| 内嵌窗口 | `iframe` | 在当前页面中嵌入另一个窗口 |

::: note 历史背景
`frameset` / `frame` 是早期用来拆分窗口的标签，原文已明确标注「过时，不建议使用」。这里保留它仅作历史背景了解，页面内嵌内容使用 `iframe`。
:::

#### 2.10 其他

文档类型（doctype）声明决定了浏览器以哪种模式解析页面。原文列出了不同年代的三种写法：

```html
<!doctype html>
```

```html
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01//EN" "http://www.w3.org/TR/html4/strict.dtd">
```

```html
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">
```

注释不能嵌套：

```html
<!-- 这是一段注释，注释不能够嵌套 -->
```

元素上常见的通用属性：

| 属性 | 含义 |
| :--- | :--- |
| `id` | 唯一标识 |
| `class` | 元素所属的类，用于区分不同的元素 |
| `title` | 元素的额外信息（鼠标悬浮时会显示工具提示文本） |
| `tabindex` | Tab 键切换顺序 |
| `contenteditable` | 元素是否可编辑 |
| `draggable` | 元素是否可拖拽 |

此外还要区分块级元素和行级元素。遇到在 HTML 中有特殊含义的字符时，则需要使用字符实体（实体替换符）：

![字符实体示意](/images/posts/web-frontend-2/字符实体.png)

---

### 三、使用 CSS 渲染页面

#### 3.1 CSS 简介

CSS 负责页面的表现层。理解 CSS 的关键是它的工作原理：浏览器把 CSS 规则匹配到页面元素上，再按规则中的属性和值进行渲染。

![选择器语法示意](/images/posts/web-frontend-2/选择器语法.png)

常用选择器速查：

| 选择器 | 写法 | 含义 |
| :--- | :--- | :--- |
| 元素选择器 | `p` | 选择所有 `p` 元素 |
| 类选择器 | `.box` | 选择 class 包含 `box` 的元素 |
| ID 选择器 | `#app` | 选择 id 为 `app` 的元素 |
| 通配符选择器 | `*` | 选择所有元素 |
| 后代选择器 | `div p` | 选择 `div` 内部的所有 `p` |
| 子元素选择器 | `div > p` | 选择 `div` 的直接子元素 `p` |
| 相邻兄弟选择器 | `div + p` | 选择紧邻 `div` 之后的 `p` |
| 通用兄弟选择器 | `div ~ p` | 选择 `div` 之后的所有同级 `p` |
| 属性选择器 | `[attr]` | 选择带有指定属性的元素 |
| 伪类 | `:hover` | 选择元素的特定状态 |
| 伪元素 | `::before` | 选择元素的特定部分 |

![常用选择器示意](/images/posts/web-frontend-2/常用选择器.png)

#### 3.2 颜色

颜色这一部分包含三块内容：如何指定颜色、颜色术语和颜色对比、背景色。设置颜色时既要考虑前景色，也要考虑背景色，二者需要形成足够的对比才能读得清。

#### 3.3 文本与字体

文本的大小和字型由 `font-size` 和 `font-family` 控制，字号涉及各种尺寸单位，字体则分为衬线、非衬线和等宽等类型：

![尺寸单位示意](/images/posts/web-frontend-2/尺寸单位.png)

![衬线字体、非衬线字体与等宽字体示意](/images/posts/web-frontend-2/font-types.png)

其余文本属性归纳如下：

| 类别 | 属性 / 伪类 |
| :--- | :--- |
| 大小与字型 | `font-size`、`font-family` |
| 粗细、样式、拉伸和装饰 | `font-weight`、`font-style`、`font-stretch`、`text-decoration` |
| 行间距、字母间距和单词间距 | `line-height`、`letter-spacing`、`word-spacing` |
| 对齐方式和缩进 | `text-align`、`text-indent` |
| 链接样式 | `:link`、`:visited`、`:active`、`:hover` |
| CSS3 阴影效果 | `text-shadow` |
| CSS3 首字母和首行文本 | `:first-letter`、`:first-line` |
| CSS3 响应用户 | — |

![字体样式示意](/images/posts/web-frontend-2/字体样式.png)

#### 3.4 盒子模型

盒子模型是 CSS 布局的核心。控制盒子大小用 `width` / `height`，盒子自身则由边框、外边距和内边距三层构成：

![尺寸单位示意](/images/posts/web-frontend-2/尺寸单位.png)

![盒子模型示意](/images/posts/web-frontend-2/盒子模型.png)

| 类别 | 属性 |
| :--- | :--- |
| 盒子大小的控制 | `width`、`height` |
| 边框、外边距和内边距 | `border`、`margin`、`padding` |
| 盒子的显示和隐藏 | `display`、`visibility` |
| CSS3 边框图像 | `border-image` |
| CSS3 投影 | `border-shadow` |
| CSS3 圆角 | `border-radius` |

#### 3.5 列表、表格和表单

| 对象 | 属性 / 工具 |
| :--- | :--- |
| 列表的项目符号 | `list-style` |
| 表格的边框和背景 | `border-collapse` |
| 表单控件的外观 | 控件外观设置 |
| 表单控件的对齐 | 控件对齐设置 |
| 调试 | 浏览器的开发者工具 |

#### 3.6 图像

| 主题 | 属性 / 做法 |
| :--- | :--- |
| 控制图像的大小 | `display: inline-block` |
| 对齐图像 | 对齐方式设置 |
| 背景图像 | `background`、`background-image`、`background-repeat`、`background-position` |

#### 3.7 布局

控制元素位置靠 `position` 和 `z-index`，原文列出五种定位场景：

| 方式 | 相关属性 |
| :--- | :--- |
| 普通流 | 默认文档流 |
| 相对定位 | `position: relative` |
| 绝对定位 | `position: absolute` |
| 固定定位 | `position: fixed` |
| 浮动元素 | `float`、`clear` |
| 层级 | `z-index` |

网站布局方面，原文给出 HTML5 布局的经典样例：

![经典布局示意](/images/posts/web-frontend-2/经典布局-2.png)

适配屏幕尺寸有三种思路：固定宽度布局、流体布局和布局网格。

---

### 四、使用 JavaScript 控制行为

#### 4.1 JavaScript 基本语法

| 主题 | 内容 |
| :--- | :--- |
| 语句和注释 | 基本语句与注释写法 |
| 变量和数据类型 | 声明和赋值；简单数据类型和复杂数据类型；变量的命名规则 |
| 表达式和运算符 | 赋值运算符、算术运算符、比较运算符、逻辑运算符（`&&`、`||`、`!`） |
| 分支结构 | `if...else...`、`switch...case...default...` |
| 循环结构 | `for` 循环、`while` 循环、`do...while` 循环 |
| 数组 | 创建数组；操作数组中的元素 |
| 函数 | 声明函数、调用函数、参数和返回值、匿名函数、立即调用函数 |

#### 4.2 面向对象

| 主题 | 要点 |
| :--- | :--- |
| 对象的概念 | — |
| 创建对象的字面量语法 | 字面量写法 |
| 访问成员运算符 | 成员访问 |
| 创建对象的构造函数语法 | `this` 关键字 |
| 添加和删除属性 | `delete` 关键字 |

标准对象按用途可以分成三组：

| 类别 | 标准对象 |
| :--- | :--- |
| 包装与集合 | `Number`、`String`、`Boolean`、`Symbol`、`Array`、`Function` |
| 常用内建对象 | `Date`、`Error`、`Math`、`RegExp`、`Object`、`Map`、`Set` |
| 其他 | `JSON`、`Promise`、`Generator`、`Reflect`、`Proxy` |

#### 4.3 BOM

| 对象 | 说明 |
| :--- | :--- |
| `window` | 对象的属性和方法 |
| `history` | `forward()` / `back()` / `go()` |
| `location` | 地址信息 |
| `navigator` | 浏览器信息 |
| `screen` | 屏幕信息 |

#### 4.4 DOM

DOM 把页面组织成一棵树。访问元素、操作元素和处理事件，是使用 DOM 的三件大事。

**访问元素**

| 类别 | 方法 / 属性 |
| :--- | :--- |
| 按 ID / 选择器 | `getElementById()`、`querySelector()` |
| 按类名 / 标签名 / 全部选择器 | `getElementsByClassName()`、`getElementsByTagName()`、`querySelectorAll()` |
| 节点关系 | `parentNode`、`previousSibling`、`nextSibling`、`children`、`firstChild`、`lastChild` |

**操作元素**

| 类别 | 方法 / 属性 |
| :--- | :--- |
| 节点值 | `nodeValue` |
| 内容与创建 | `innerHTML`、`textContent`、`createElement()`、`createTextNode()`、`appendChild()`、`insertBefore()`、`removeChild()` |
| 类名与属性 | `className`、`id`、`hasAttribute()`、`getAttribute()`、`setAttribute()`、`removeAttribute()` |

**事件类型**

| 类别 | 事件 |
| :--- | :--- |
| UI 事件 | `load`、`unload`、`error`、`resize`、`scroll` |
| 键盘事件 | `keydown`、`keyup`、`keypress` |
| 鼠标事件 | `click`、`dbclick`、`mousedown`、`mouseup`、`mousemove`、`mouseover`、`mouseout` |
| 焦点事件 | `focus`、`blur` |
| 表单事件 | `input`、`change`、`submit`、`reset`、`cut`、`copy`、`paste`、`select` |

**事件绑定**

| 方式 | 说明 |
| :--- | :--- |
| HTML 事件处理程序 | 不推荐使用，因为要做到标签与代码分离 |
| 传统的 DOM 事件处理程序 | 只能附加一个回调函数 |
| 事件监听器 | 旧的浏览器中不被支持 |

事件流分为**事件捕获**和**事件冒泡**两个阶段。事件对象上的常用成员如下：

| 成员 | 说明 |
| :--- | :--- |
| `target` | 有些浏览器使用 `srcElement` |
| `type` | 事件类型 |
| `cancelable` | 是否可取消 |
| `preventDefault()` | 阻止默认行为 |
| `stopPropagation()` | 阻止传播，低版本 IE 中使用 `cancelBubble` |

::: note 历史背景
原文多处提到低版本 IE：事件对象写作 `window.event`，`target` 在某些浏览器中是 `srcElement`，`stopPropagation()` 对应 `cancelBubble`，事件监听器也不被旧浏览器支持。这些写法今天基本只需作为历史背景了解。
:::

鼠标事件发生的位置有三组坐标属性：

| 类别 | 属性 |
| :--- | :--- |
| 屏幕位置 | `screenX`、`screenY` |
| 页面位置 | `pageX`、`pageY` |
| 客户端位置 | `clientX`、`clientY` |

键盘事件用 `keyCode` 属性判断哪个键被按下（有些浏览器使用 `which`），配合 `String.fromCharCode(event.keyCode)` 可以得到对应的字符。HTML5 还新增了 `DOMContentLoaded`、`hashchange` 和 `beforeunload` 三个事件。

#### 4.5 JavaScript API

客户端存储可以用 `localStorage` 或 `sessionStorage`，三种写法效果相同：

```javascript
localStorage.colorSetting = '#a4509b';
localStorage['colorSetting'] = '#a4509b';
localStorage.setItem('colorSetting', '#a4509b');
```

获取位置信息用 `geolocation`：

```javascript
navigator.geolocation.getCurrentPosition(function(pos) { 		  
    console.log(pos.coords.latitude)
    console.log(pos.coords.longitude)
})
```

其余 API 一览：

| API | 用途 |
| :--- | :--- |
| `localStorage` / `sessionStorage` | 客户端存储 |
| `geolocation` | 获取位置信息 |
| Fetch API | 从服务器获取数据 |
| `<canvas>` 的 API | 绘制图形 |
| `<audio>` / `<video>` 的 API | 音视频 |

---

### 五、前端框架

原文涉及五个前端项目，定位各不相同：

| 框架 | 定位 | 原文说明 |
| :--- | :--- | :--- |
| Vue.js | 渐进式框架 | 前后端分离开发（前端渲染）必选框架 |
| Element | UI 框架 | 基于 Vue 2.0 的桌面端组件库，用于构造用户界面，支持响应式布局 |
| ECharts | 报表框架 | 百度出品的开源可视化库，常用于生成各种类型的报表 |
| Bulma | CSS 框架 | 基于 Flexbox 的现代化 CSS 框架，移动优先、模块化设计 |
| Bootstrap | 响应式布局框架 | 用于快速开发 Web 应用程序，支持响应式布局 |

#### 5.1 渐进式框架 Vue.js

前后端分离开发（前端渲染）必选框架。

::: note 历史背景
原文使用 `https://cdn.jsdelivr.net/npm/vue` 这一不带版本号的 CDN 地址，并配合 `new Vue({ ... })` 创建实例——这是 Vue 2 的写法。如今这个地址默认指向 Vue 3，因此示例代码仅作历史背景保留。
:::

**快速上手**

1. 引入 Vue 的 JavaScript 文件，原文仍然推荐从 CDN 服务器加载它。

```html
<script src="https://cdn.jsdelivr.net/npm/vue"></script>
```

2. 数据绑定（声明式渲染）。

::: details 示例：数据绑定（声明式渲染）

```html
<div id="app">
	<h1>{{ product }}库存信息</h1>
</div>

<script src="https://cdn.jsdelivr.net/npm/vue"></script>
<script>
	const app = new Vue({
		el: '#app',
		data: {
			product: 'iPhone X'
		}
	});
</script>
```
:::

3. 条件与循环。

::: details 示例：条件与循环

```html
<div id="app">
	<h1>库存信息</h1>
    <hr>
	<ul>
		<li v-for="product in products">
			{{ product.name }} - {{ product.quantity }}
			<span v-if="product.quantity === 0">
				已经售罄
			</span>
		</li>
	</ul>
</div>

<script src="https://cdn.jsdelivr.net/npm/vue"></script>
<script>
	const app = new Vue({
		el: '#app',
		data: {
			products: [
				{"id": 1, "name": "iPhone X", "quantity": 20},
				{"id": 2, "name": "华为 Mate20", "quantity": 0},
				{"id": 3, "name": "小米 Mix3", "quantity": 50}
			]
		}
	});
</script>
```
:::

4. 计算属性。

::: details 示例：计算属性

```html
<div id="app">
	<h1>库存信息</h1>
	<hr>
	<ul>
		<li v-for="product in products">
			{{ product.name }} - {{ product.quantity }}
			<span v-if="product.quantity === 0">
				已经售罄
			</span>
		</li>
	</ul>
	<h2>库存总量：{{ totalQuantity }}台</h2>
</div>

<script src="https://cdn.jsdelivr.net/npm/vue"></script>
<script>
	const app = new Vue({
		el: '#app',
		data: {
			products: [
				{"id": 1, "name": "iPhone X", "quantity": 20},
				{"id": 2, "name": "华为 Mate20", "quantity": 0},
				{"id": 3, "name": "小米 Mix3", "quantity": 50}
			]
		},
		computed: {
			totalQuantity() {
				return this.products.reduce((sum, product) => {
					return sum + product.quantity
				}, 0);
			}
		}
	});
</script>
```
:::

5. 处理事件。

::: details 示例：处理事件

```html
<div id="app">
	<h1>库存信息</h1>
	<hr>
	<ul>
		<li v-for="product in products">
			{{ product.name }} - {{ product.quantity }}
			<span v-if="product.quantity === 0">
				已经售罄
			</span>
			<button @click="product.quantity += 1">
				增加库存
			</button>
		</li>
	</ul>
	<h2>库存总量：{{ totalQuantity }}台</h2>
</div>

<script src="https://cdn.jsdelivr.net/npm/vue"></script>
<script>
	const app = new Vue({
		el: '#app',
		data: {
			products: [
				{"id": 1, "name": "iPhone X", "quantity": 20},
				{"id": 2, "name": "华为 Mate20", "quantity": 0},
				{"id": 3, "name": "小米 Mix3", "quantity": 50}
			]
		},
		computed: {
			totalQuantity() {
				return this.products.reduce((sum, product) => {
					return sum + product.quantity
				}, 0);
			}
		}
	});
</script>
```
:::

6. 用户输入。

::: details 示例：用户输入

```html
<div id="app">
	<h1>库存信息</h1>
	<hr>
	<ul>
		<li v-for="product in products">
			{{ product.name }} - 
			<input type="number" v-model.number="product.quantity" min="0">
			<span v-if="product.quantity === 0">
				已经售罄
			</span>
			<button @click="product.quantity += 1">
				增加库存
			</button>
		</li>
	</ul>
	<h2>库存总量：{{ totalQuantity }}台</h2>
</div>

<script src="https://cdn.jsdelivr.net/npm/vue"></script>
<script>
	const app = new Vue({
		el: '#app',
		data: {
			products: [
				{"id": 1, "name": "iPhone X", "quantity": 20},
				{"id": 2, "name": "华为 Mate20", "quantity": 0},
				{"id": 3, "name": "小米 Mix3", "quantity": 50}
			]
		},
		computed: {
			totalQuantity() {
				return this.products.reduce((sum, product) => {
					return sum + product.quantity
				}, 0);
			}
		}
	});
</script>
```
:::

7. 通过网络加载 JSON 数据。

::: details 示例：通过网络加载 JSON 数据

```html
<div id="app">
	<h2>库存信息</h2>
	<ul>
		<li v-for="product in products">
			{{ product.name }} - {{ product.quantity }}
			<span v-if="product.quantity === 0">
				已经售罄
			</span>
		</li>
	</ul>
</div>

<script src="https://cdn.jsdelivr.net/npm/vue"></script>
<script>
	const app = new Vue({
		el: '#app',
		data: {
			products: []
		}，
		created() {
			fetch('https://jackfrued.top/api/products')
				.then(response => response.json())
				.then(json => {
					this.products = json
				});
		}
	});
</script>
```
:::

**使用脚手架 vue-cli**

Vue 为商业项目开发提供了非常便捷的脚手架工具 vue-cli，通过工具可以省去手工配置开发环境、测试环境和运行环境的步骤，让开发者只需要关注要解决的问题。

| 步骤 | 操作 |
| :--- | :--- |
| 1 | 安装脚手架 |
| 2 | 创建项目 |
| 3 | 安装依赖包 |
| 4 | 运行项目 |

#### 5.2 UI 框架 Element

基于 Vue 2.0 的桌面端组件库，用于构造用户界面，支持响应式布局。

::: note 历史背景
Element 是基于 Vue 2.0 的组件库，示例中 `https://unpkg.com/vue/dist/vue.js` 同样是不带版本号的旧地址，如今会加载 Vue 3，与原文的 Vue 2 写法不同，这里按原文保留。
:::

1. 引入 Element 的 CSS 和 JavaScript 文件。

```html
<!-- 引入样式 -->
<link rel="stylesheet" href="https://unpkg.com/element-ui/lib/theme-chalk/index.css">
<!-- 引入组件库 -->
<script src="https://unpkg.com/element-ui/lib/index.js"></script>
```

2. 一个简单的例子。

::: details 示例：按钮与对话框

```html
<!DOCTYPE html>
<html>
	<head>
		<meta charset="UTF-8">
		<link rel="stylesheet" href="https://unpkg.com/element-ui/lib/theme-chalk/index.css">
	</head>
	<body>
		<div id="app">
			<el-button @click="visible = true">点我</el-button>
			<el-dialog :visible.sync="visible" title="Hello world">
				<p>开始使用Element吧</p>
			</el-dialog>
		</div>
	</body>
	<script src="https://unpkg.com/vue/dist/vue.js"></script>
	<script src="https://unpkg.com/element-ui/lib/index.js"></script>
	<script>
		new Vue({
			el: '#app',
			data: {
				visible: false,
			}
		})
	</script>
</html>
```
:::

3. 使用组件。

::: details 示例：表格组件

```html
<!DOCTYPE html>
<html>
	<head>
		<meta charset="UTF-8">
		<link rel="stylesheet" href="https://unpkg.com/element-ui/lib/theme-chalk/index.css">
	</head>
	<body>
		<div id="app">
			<el-table :data="tableData" stripe style="width: 100%">
				<el-table-column prop="date" label="日期" width="180">
				</el-table-column>
				<el-table-column prop="name" label="姓名" width="180">
				</el-table-column>
				<el-table-column prop="address" label="地址">
				</el-table-column>
			</el-table>
		</div>
	</body>
	<script src="https://unpkg.com/vue/dist/vue.js"></script>
	<script src="https://unpkg.com/element-ui/lib/index.js"></script>
	<script>
		new Vue({
			el: '#app',
			data: {
				tableData:  [
					{
						date: '2016-05-02',
						name: '王一霸',
						address: '上海市普陀区金沙江路 1518 弄'
					}, 
					{
						date: '2016-05-04',
						name: '刘二狗',
						address: '上海市普陀区金沙江路 1517 弄'
					}, 
					{
						date: '2016-05-01',
						name: '杨三萌',
						address: '上海市普陀区金沙江路 1519 弄'
					}, 
					{
						date: '2016-05-03',
						name: '陈四吹',
						address: '上海市普陀区金沙江路 1516 弄'
					}
				]
			}
		})
	</script>
</html>
```
:::

#### 5.3 报表框架 ECharts

百度出品的开源可视化库，常用于生成各种类型的报表。

![百度 ECharts 报表示意](/images/posts/web-frontend-2/baidu_echarts.png)

#### 5.4 基于弹性盒子的 CSS 框架 Bulma

Bulma 是一个基于 Flexbox 的现代化的 CSS 框架，其初衷就是移动优先（Mobile First），模块化设计，可以轻松用来实现各种简单或者复杂的内容布局，即使不懂 CSS 的开发者也能够使用它定制出漂亮的页面。

::: details 示例：Bulma 完整页面

```html
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<title>Bulma</title>
	<link href="https://cdn.bootcss.com/bulma/0.7.4/css/bulma.min.css" rel="stylesheet">
	<style type="text/css">
		div { margin-top: 10px; }
		.column { color: #fff; background-color: #063; margin: 10px 10px; text-align: center; }
	</style>
</head>
<body>
	<div class="columns">
		<div class="column">1</div>
		<div class="column">2</div>
		<div class="column">3</div>
		<div class="column">4</div>
	</div>
	<div>
		<a class="button is-primary">Primary</a>
		<a class="button is-link">Link</a>
		<a class="button is-info">Info</a>
		<a class="button is-success">Success</a>
		<a class="button is-warning">Warning</a>
		<a class="button is-danger">Danger</a>
	</div>
	<div>
		<progress class="progress is-danger is-medium" max="100">60%</progress>
	</div>
	<div>
		<table class="table is-hoverable">
			<tr>
				<th>One</th>
				<th>Two</th>
			</tr>
			<tr>
				<td>Three</td>
				<td>Four</td>
			</tr>
			<tr>
				<td>Five</td>
				<td>Six</td>
			</tr>
			<tr>
				<td>Seven</td>
				<td>Eight</td>
			</tr>
			<tr>
				<td>Nine</td>
				<td>Ten</td>
			</tr>
			<tr>
				<td>Eleven</td>
				<td>Twelve</td>
			</tr>
		</table>
	</div>
</body>
</html>
```
:::

#### 5.5 响应式布局框架 Bootstrap

用于快速开发 Web 应用程序的前端框架，支持响应式布局。

| 方面 | 内容 |
| :--- | :--- |
| 特点 | 支持主流的浏览器和移动设备；容易上手；响应式设计 |
| 内容 | 网格系统；封装的 CSS；现成的组件；JavaScript 插件 |

可视化布局效果如下：

![Bootstrap LayoutIt 可视化布局示意](/images/posts/web-frontend-2/bootstrap-layoutit.png)

---

### 写在最后

这五天的内容看着散，其实主线很清晰：

1. **HTML** 负责内容的结构，用标签把文字、图像、表格、表单和音视频组织起来
2. **CSS** 负责表现，从颜色、字体、盒子模型一路走到定位和适配屏幕尺寸
3. **JavaScript** 负责行为，从基础语法、面向对象到 BOM、DOM 与事件处理
4. **前端框架** 把重复劳动封装起来，Vue、Element、ECharts、Bulma、Bootstrap 各司其职

==标签、属性和 API 本身不难，难的是在合适的场景想起合适的工具。== 这份笔记最有用的用法，是遇到具体问题时回来翻一翻对应小节，而不是从头读到尾。

> 学前端不是为了记住所有标签和 API，而是为了在需要的时候，知道自己该去查什么。
