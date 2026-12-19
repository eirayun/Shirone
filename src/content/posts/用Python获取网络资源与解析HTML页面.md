---
title: 用 Python 获取网络资源与解析 HTML 页面
published: 2026-10-04
description: "用 requests 获取文本与二进制资源、用正则表达式提取豆瓣电影 Top250 数据，再用 XPath 与 CSS 选择器从 HTML 页面中解析出结构化信息。"
category: 教程
tags: [Python, HTTP]
series: "python-100-days"
seriesOrder: 33

gallery: false
pinned: false
draft: false
alias: d2026100401
---
::github{repo="jackfrued/Python-100-Days"}

Day 62 分成上下两部分：先用 `requests` 把网络上的数据取回来，再用 XPath 和 CSS 选择器从 HTML 里把想要的信息挑出来。两半合起来，就是一条完整的「请求 → 解析 → 提取」数据采集链路。

---

## 第一部分：用 requests 获取网络资源

### 一、requests 库

要使用 Python 获取网络数据，我们推荐大家使用名为 `requests` 的三方库，这个库在之前的课程中其实已经使用过了。按照官方网站的解释，`requests` 是基于 Python 标准库进行了封装，简化了通过 HTTP 或 HTTPS 访问网络资源的操作。

HTTP 是一个请求响应式的协议。当我们在浏览器中输入正确的 [URL](https://developer.mozilla.org/zh-CN/docs/Learn/Common_questions/What_is_a_URL)（通常也称为网址）并按下 Enter 键时，就向网络上的 [Web 服务器](https://developer.mozilla.org/zh-CN/docs/Learn/Common_questions/What_is_a_web_server)发送了一个 HTTP 请求，服务器收到请求后会给我们一个 HTTP 响应。在 Chrome 浏览器的菜单中打开「开发者工具」并切换到「Network」选项卡，就能够查看 HTTP 请求和响应到底是什么样子。

> 说明：原文此处配有示意图（20210822093434.png），展示在 Chrome 开发者工具 Network 选项卡中查看 HTTP 请求与响应的界面。

#### 1.1 获取网页 HTML 代码

通过 `requests` 库，可以让 Python 程序像浏览器一样向 Web 服务器发起请求、接收服务器返回的响应，再从响应中提取想要的数据。浏览器呈现给我们的网页是用 [HTML](https://developer.mozilla.org/zh-CN/docs/Web/HTML) 编写的，浏览器相当于是 HTML 的解释器环境，我们看到的网页内容都包含在 HTML 的标签中。在获取到 HTML 代码后，就可以从标签的属性或标签体中提取内容。下面的例子演示了如何用 `get` 函数获取搜狐首页的代码：

```python
import requests

resp = requests.get('https://www.sohu.com/')
if resp.status_code == 200:
    print(resp.text)
```

::: note 关于 Response 对象
上面代码中的变量 `resp` 是一个 `Response` 对象（`requests` 库封装的类型）。通过该对象的 `status_code` 属性可以获取响应状态码，而 `text` 属性可以帮我们获取到页面的 HTML 代码。
:::

#### 1.2 用正则表达式提取内容

由于 `Response` 对象的 `text` 是一个字符串，我们可以利用之前讲过的正则表达式的知识，从页面的 HTML 代码中提取新闻的标题和链接，代码如下所示：

```python
import re

import requests

pattern = re.compile(r'<a.*?href="(.*?)".*?title="(.*?)".*?>')
resp = requests.get('https://www.sohu.com/')
if resp.status_code == 200:
    all_matches = pattern.findall(resp.text)
    for href, title in all_matches:
        print(href)
        print(title)
```

#### 1.3 获取二进制资源

除了文本内容，我们也可以使用 `requests` 库通过 URL 获取二进制资源。下面的例子演示了如何获取百度 Logo 并保存到名为 `baidu.png` 的本地文件中。可以在百度首页上右键点击百度 Logo，通过「复制图片地址」菜单项获取图片的 URL：

```python
import requests

resp = requests.get('https://www.baidu.com/img/PCtm_d9c8750bed0b3c7d089fa7d55720d6cf.png')
with open('baidu.png', 'wb') as file:
    file.write(resp.content)
```

::: note 关于二进制数据
`Response` 对象的 `content` 属性可以获得服务器响应的二进制数据。
:::

`requests` 库非常好用，功能上也比较强大和完整，具体的内容会在使用过程中为大家一点点剖析。想解锁关于 `requests` 库更多的知识，可以阅读它的[官方文档](https://docs.python-requests.org/zh_CN/latest/)。

---

### 二、编写爬虫代码

接下来，我们以「豆瓣电影」为例，讲解如何编写爬虫代码。按照上面提供的方法，先用 `requests` 获取到网页的 HTML 代码，然后将整个代码看成一个长字符串，这样就可以使用正则表达式的捕获组从字符串中提取需要的内容。

[豆瓣电影](https://movie.douban.com/)的 [豆瓣电影 Top250](https://movie.douban.com/top250) 页面结构和对应代码如下图所示。可以看出，每页共展示 25 部电影；如果要获取 Top250 数据，共需要访问 10 个页面，对应的地址是 <https://movie.douban.com/top250?start=xxx>，这里的 `xxx` 如果为 `0` 就是第一页，如果值为 `100`，那么可以访问到第五页。为了代码简单易读，例子只获取电影的标题和评分。

> 说明：原文此处配有示意图（20210822093447.png），展示豆瓣电影 Top250 的页面结构和对应代码。

完整代码如下：

::: details 示例：抓取豆瓣电影 Top250 的标题与评分

```python
import random
import re
import time

import requests

for page in range(1, 11):
    resp = requests.get(
        url=f'https://movie.douban.com/top250?start={(page - 1) * 25}',
        # 如果不设置HTTP请求头中的User-Agent，豆瓣会检测出不是浏览器而阻止我们的请求。
        # 通过get函数的headers参数设置User-Agent的值，具体的值可以在浏览器的开发者工具查看到。
        # 用爬虫访问大部分网站时，将爬虫伪装成来自浏览器的请求都是非常重要的一步。
        headers={'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.159 Safari/537.36'}
    )
    # 通过正则表达式获取class属性为title且标签体不以&开头的span标签并用捕获组提取标签内容
    pattern1 = re.compile(r'<span class="title">([^&]*?)</span>')
    titles = pattern1.findall(resp.text)
    # 通过正则表达式获取class属性为rating_num的span标签并用捕获组提取标签内容
    pattern2 = re.compile(r'<span class="rating_num".*?>(.*?)</span>')
    ranks = pattern2.findall(resp.text)
    # 使用zip压缩两个列表，循环遍历所有的电影标题和评分
    for title, rank in zip(titles, ranks):
        print(title, rank)
    # 随机休眠1-5秒，避免爬取页面过于频繁
    time.sleep(random.random() * 4 + 1)
```

:::

::: note 关于 User-Agent 与示例站点
通过分析豆瓣网的 robots 协议，原文发现豆瓣网并不拒绝百度爬虫获取它的数据，因此也可以将爬虫伪装成百度的爬虫，把 `get` 函数的 `headers` 参数改为：`headers={'User-Agent': 'BaiduSpider'}`。代码中的页面结构、请求头和这一判断都是原文写作时（2021 年前后）的背景，网站规则和结构可能已经变化。
:::

---

### 三、使用 IP 代理

让爬虫程序隐匿自己的身份，对编写爬虫程序来说是比较重要的一环。很多网站对爬虫都比较反感，因为爬虫会耗费掉它们很多的网络带宽并制造很多无效的流量。要隐匿身份，通常需要使用**商业 IP 代理**（如蘑菇代理、芝麻代理、快代理等），让被爬取的网站无法获取爬虫程序来源的真实 IP 地址，也就无法简单地通过 IP 地址对爬虫程序进行封禁。

下面以[蘑菇代理](http://www.moguproxy.com/)为例，讲解商业 IP 代理的使用方法。首先需要在该网站注册一个账号，注册后就可以[购买](http://www.moguproxy.com/buy)相应的套餐来获得商业 IP 代理。作为商业用途，建议购买不限量套餐，这样可以根据实际需要获取足够多的代理 IP 地址；作为学习用途，可以购买包时套餐或根据自己的需求来决定。蘑菇代理提供了两种接入代理的方式，分别是 **API 私密代理**和 **HTTP 隧道代理**：前者是通过请求蘑菇代理的 API 接口获取代理服务器地址，后者是直接使用统一的入口（蘑菇代理提供的域名）进行接入。

> 说明：原文此处配有示意图（20210829080647.png），展示蘑菇代理的套餐与两种接入方式。

下面以 HTTP 隧道代理为例，讲解接入 IP 代理的方式，也可以直接参考蘑菇代理官网提供的代码来为爬虫设置代理：

::: details 示例：通过 HTTP 隧道代理访问豆瓣

```python
import requests

APP_KEY = 'Wnp******************************XFx'
PROXY_HOST = 'secondtransfer.moguproxy.com:9001'

for page in range(1, 11):
    resp = requests.get(
        url=f'https://movie.douban.com/top250?start={(page - 1) * 25}',
        # 需要在HTTP请求头设置代理的身份认证方式
        headers={
            'Proxy-Authorization': f'Basic {APP_KEY}',
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.159 Safari/537.36',
            'Accept-Language': 'zh-CN,zh;q=0.8,en-US;q=0.6,en;q=0.4'
        },
        # 设置代理服务器
        proxies={
            'http': f'http://{PROXY_HOST}',
            'https': f'https://{PROXY_HOST}'
        },
        verify=False
    )
    pattern1 = re.compile(r'<span class="title">([^&]*?)</span>')
    titles = pattern1.findall(resp.text)
    pattern2 = re.compile(r'<span class="rating_num".*?>(.*?)</span>')
    ranks = pattern2.findall(resp.text)
    for title, rank in zip(titles, ranks):
        print(title, rank)
```

:::

::: note 关于代理服务
上面的代码需要把 `APP_KEY` 修改为自己创建的订单对应的 `Appkey` 值，这个值可以在用户中心的用户订单中查看到。蘑菇代理提供了免费的 API 代理和 HTTP 隧道代理试用，但试用的接通率不能保证，原文建议还是直接购买一个在自己支付能力范围内的代理服务来体验。套餐与接入方式是原文写作时的示例。
:::

---

### 小结
- Python 语言能做的事情真的很多，就网络数据采集这一项而言，Python 几乎是一枝独秀的，大量企业和个人都在用它获取需要的数据，这可能也是将来日常工作的一部分。
- 用编写正则表达式的方式从网页中提取内容虽然可行，但写出一个能够满足需求的正则表达式本身也不是件容易的事情，这一点对新手来说尤为明显。
- 接下来的两节课会介绍另外两种从页面中提取数据的方法，虽然从性能上来讲可能不如正则表达式，但是却降低了编码的复杂性。

> 能拿到数据只是第一步，怎么把它干净地解析出来，是下一篇要解决的问题。

---

## 第二部分：解析 HTML 页面

### 一、HTML 页面的结构

在浏览器中打开任意一个网站，通过鼠标右键菜单选择「显示网页源代码」菜单项，就可以看到网页对应的 HTML 代码。

> 说明：原文此处配有示意图（20210822094218.png），展示在浏览器中通过右键菜单「显示网页源代码」看到的 HTML 代码。

代码的第 `1` 行是文档类型声明，第 `2` 行的 `<html>` 标签是整个页面根标签的开始标签，最后一行是根标签的结束标签 `</html>`。`<html>` 标签下面有两个子标签 `<head>` 和 `<body>`：放在 `<body>` 标签下的内容会显示在浏览器窗口中，这部分内容是网页的主体；放在 `<head>` 标签下的内容不会显示在浏览器窗口中，但是却包含了页面重要的元信息，通常称之为网页的头部。HTML 页面大致的代码结构如下所示：

```html
<!doctype html>
<html>
    <head>
        <!-- 页面的元信息，如字符编码、标题、关键字、媒体查询等 -->
    </head>
    <body>
        <!-- 页面的主体，显示在浏览器窗口中的内容 -->
    </body>
</html>
```

标签、层叠样式表（CSS）、JavaScript 是构成 HTML 页面的三要素：标签用来承载页面要显示的内容，CSS 负责对页面的渲染，JavaScript 用来控制页面的交互式行为。要实现 HTML 页面的解析，可以使用 XPath 的语法——它原本是 XML 的一种查询语法，可以根据 HTML 标签的层次结构提取标签中的内容或标签属性；此外，也可以使用 CSS 选择器来定位页面元素，就跟用 CSS 渲染页面元素是同样的道理。

---

### 二、XPath 解析

XPath 是在 XML（eXtensible Markup Language）文档中查找信息的一种语法。XML 跟 HTML 类似，也是一种用标签承载数据的标签语言，不同之处在于 XML 的标签是可扩展的、可以自定义的，而且 XML 对语法有更严格的要求。XPath 使用路径表达式来选取 XML 文档中的节点或者节点集，这里所说的节点包括元素、属性、文本、命名空间、处理指令、注释、根节点等。下面通过一个例子来说明如何使用 XPath 对页面进行解析。

对于下面的 XML 文件：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<bookstore>
    <book>
      <title lang="eng">Harry Potter</title>
      <price>29.99</price>
    </book>
    <book>
      <title lang="zh">Learning XML</title>
      <price>39.95</price>
    </book>
</bookstore>
```

可以用如下所示的 XPath 语法获取文档中的节点：

| 路径表达式 | 结果 |
| :--- | :--- |
| `/bookstore` | 选取根元素 bookstore。**注意**：假如路径起始于正斜杠( / )，则此路径始终代表到某元素的绝对路径！ |
| `//book` | 选取所有 book 子元素，而不管它们在文档中的位置。 |
| `//@lang` | 选取名为 lang 的所有属性。 |
| `/bookstore/book[1]` | 选取属于 bookstore 子元素的第一个 book 元素。 |
| `/bookstore/book[last()]` | 选取属于 bookstore 子元素的最后一个 book 元素。 |
| `/bookstore/book[last()-1]` | 选取属于 bookstore 子元素的倒数第二个 book 元素。 |
| `/bookstore/book[position()<3]` | 选取最前面的两个属于 bookstore 元素的子元素的 book 元素。 |
| `//title[@lang]` | 选取所有拥有名为 lang 的属性的 title 元素。 |
| `//title[@lang='eng']` | 选取所有 title 元素，且这些元素拥有值为 eng 的 lang 属性。 |
| `/bookstore/book[price>35.00]` | 选取 bookstore 元素的所有 book 元素，且其中的 price 元素的值须大于 35.00。 |
| `/bookstore/book[price>35.00]/title` | 选取 bookstore 元素中的 book 元素的所有 title 元素，且其中的 price 元素的值须大于 35.00。 |

XPath 还支持通配符用法：

| 路径表达式 | 结果 |
| :--- | :--- |
| `/bookstore/*` | 选取 bookstore 元素的所有子元素。 |
| `//*` | 选取文档中的所有元素。 |
| `//title[@*]` | 选取所有带有属性的 title 元素。 |

如果要选取多个节点，可以使用如下所示的方法：

| 路径表达式 | 结果 |
| :--- | :--- |
| `//book/title \| //book/price` | 选取 book 元素的所有 title 和 price 元素。 |
| `//title \| //price` | 选取文档中的所有 title 和 price 元素。 |
| `/bookstore/book/title \| //price` | 选取属于 bookstore 元素的 book 元素的所有 title 元素，以及文档中所有的 price 元素。 |

::: note 关于示例来源
上面的例子来自于「菜鸟教程」网站上的 [XPath 教程](<https://www.runoob.com/xpath/xpath-tutorial.html>)，有兴趣的读者可以自行阅读原文。
:::

当然，如果不理解或不熟悉 XPath 语法，可以在浏览器的开发者工具中按照如下所示的方法查看元素的 XPath 语法。下图是在 Chrome 浏览器的开发者工具中查看豆瓣网电影详情信息中影片标题的 XPath 语法：

> 说明：原文此处配有示意图（20210822093707.png），展示在 Chrome 开发者工具中查看豆瓣电影详情页面影片标题的 XPath 路径。

实现 XPath 解析需要三方库 `lxml` 的支持，可以使用下面的命令安装 `lxml`：

```bash
pip install lxml
```

下面我们用 XPath 解析方式改写之前获取豆瓣电影 Top250 的代码，如下所示：

::: details 示例：用 XPath 改写豆瓣电影 Top250

```python
from lxml import etree
import requests

for page in range(1, 11):
    resp = requests.get(
        url=f'https://movie.douban.com/top250?start={(page - 1) * 25}',
        headers={'User-Agent': 'BaiduSpider'}
    )
    tree = etree.HTML(resp.text)
    # 通过XPath语法从页面中提取电影标题
    title_spans = tree.xpath('//*[@id="content"]/div/div[1]/ol/li/div/div[2]/div[1]/a/span[1]')
    # 通过XPath语法从页面中提取电影评分
    rank_spans = tree.xpath('//*[@id="content"]/div/div[1]/ol/li[1]/div/div[2]/div[2]/div/span[2]')
    for title_span, rank_span in zip(title_spans, rank_spans):
        print(title_span.text, rank_span.text)
```

:::

::: note 关于示例站点
代码中的 XPath 路径、请求头和豆瓣页面结构都是原文写作时（2021 年前后）的示例，页面结构可能已经调整。
:::

---

### 三、CSS 选择器解析

对于熟悉 CSS 选择器和 JavaScript 的开发者来说，通过 CSS 选择器获取页面元素可能是更为简单的选择，因为浏览器中运行的 JavaScript 本身就可以通过 `document` 对象的 `querySelector()` 和 `querySelectorAll()` 方法基于 CSS 选择器获取页面元素。在 Python 中，我们可以利用三方库 `beautifulsoup4` 或 `pyquery` 来做同样的事情。

Beautiful Soup 可以用来解析 HTML 和 XML 文档，修复含有未闭合标签等错误的文档，通过为待解析的页面在内存中创建一棵树结构，实现对从页面中提取数据操作的封装。可以用下面的命令来安装 Beautiful Soup：

```bash
pip install beautifulsoup4
```

下面是使用 `bs4` 改写的获取豆瓣电影 Top250 电影名称的代码：

::: details 示例：用 BeautifulSoup 改写豆瓣电影 Top250

```python
import bs4
import requests

for page in range(1, 11):
    resp = requests.get(
        url=f'https://movie.douban.com/top250?start={(page - 1) * 25}',
        headers={'User-Agent': 'BaiduSpider'}
    )
    # 创建BeautifulSoup对象
    soup = bs4.BeautifulSoup(resp.text, 'lxml')
    # 通过CSS选择器从页面中提取包含电影标题的span标签
    title_spans = soup.select('div.info > div.hd > a > span:nth-child(1)')
    # 通过CSS选择器从页面中提取包含电影评分的span标签
    rank_spans = soup.select('div.info > div.bd > div > span.rating_num')
    for title_span, rank_span in zip(title_spans, rank_spans):
        print(title_span.text, rank_span.text)
```

:::

关于 BeautifulSoup 更多的知识，可以参考它的[官方文档](https://www.crummy.com/software/BeautifulSoup/bs4/doc.zh/)。

---

### 四、三种解析方式对比

原文对三种解析方式做了一个简单比较：

| 解析方式 | 对应的模块 | 速度 | 使用难度 |
| :--- | :--- | :--- | :--- |
| 正则表达式解析 | `re` | 快 | 困难 |
| XPath 解析 | `lxml` | 快 | 一般 |
| CSS 选择器解析 | `bs4`或`pyquery` | 不确定 | 简单 |

---

### 小结
- **正则表达式**速度最快，但写出一个能够满足需求的表达式本身并不容易，对新手尤为明显。
- **XPath** 按标签的层次结构定位内容，速度同样快，难度居中。
- **CSS 选择器**对熟悉前端的开发者最直观，使用难度最低。
- 三者没有绝对优劣，按项目需要和熟悉程度选择即可。

> 页面解析的核心不是背下多少语法，而是先看清结构，再挑最顺手的工具。
