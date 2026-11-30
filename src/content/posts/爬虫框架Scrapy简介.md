---
title: 爬虫框架 Scrapy 简介
published: 2026-10-18
description: "《Python 100 天》Day 65 学习笔记：Scrapy 的组件与数据流、项目创建与目录结构，以及爬取豆瓣电影 Top250 并持久化的完整案例。"
category: 教程
tags: [Python, Scrapy, 爬虫]
series: "python-100-days"
seriesOrder: 40

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

写多了爬虫程序你会发现：每次都要把页面获取、页面解析、爬虫调度、异常处理、反爬应对这些代码从头实现一遍，其中很多工作是简单乏味的重复劳动。

有没有办法提升编写爬虫代码的效率？答案是利用爬虫框架。而在所有爬虫框架中，Scrapy 应该是最流行、最强大的一个。这一章就来看看它是什么、怎么运转，以及怎样用它写一个完整的爬虫。

---

### 一、Scrapy 概述

Scrapy 是基于 Python 的一个非常流行的网络爬虫框架，可以用来抓取 Web 站点并从页面中提取结构化的数据。

> 说明：原文此处配有示意图（20210824003638.png），展示 Scrapy 的基本架构，包含主要组件，以及用带数字的红色箭头标示的数据处理流程。

#### 1.1 核心组件

Scrapy 主要由六个组件构成：

| 组件 | 英文 | 作用 |
| :--- | :--- | :--- |
| 引擎 | Engine | 控制整个系统的数据处理流程 |
| 调度器 | Scheduler | 从引擎接受请求并排序列入队列，在引擎发出请求后返还给它们 |
| 下载器 | Downloader | 抓取网页并将网页内容返还给蜘蛛（Spiders） |
| 蜘蛛程序 | Spiders | 用户自定义的类，解析网页并抓取特定 URL；每个蜘蛛处理一个域名或一组域名，简单说就是定义特定网站抓取与解析规则的模块 |
| 数据管道 | Item Pipeline | 负责处理蜘蛛从网页中抽取的数据条目，主要任务是清理、验证和存储数据 |
| 中间件 | Middlewares | 介于引擎和其他组件之间的钩子框架，提供自定义代码来拓展 Scrapy 的功能，包括下载器中间件和蜘蛛中间件 |

其中**数据管道**的职责值得展开说：页面被蜘蛛解析后，数据条目被送到数据管道，按特定次序经过几个组件处理。每个数据管道组件都是一个 Python 类，获取数据条目并执行处理方法，同时决定是继续执行下一步还是直接丢弃。它通常做的任务有：

- 清理 HTML 数据
- 验证解析到的数据（检查条目是否包含必要的字段）
- 检查是不是重复数据（如果重复就丢弃）
- 将解析到的数据存储到数据库（关系型数据库或 NoSQL 数据库）

#### 1.2 数据处理流程

Scrapy 的整个数据处理流程由引擎控制，通常的运转步骤如下：

1. 引擎询问蜘蛛需要处理哪个网站，并让蜘蛛将第一个需要处理的 URL 交给它。
2. 引擎让调度器将需要处理的 URL 放在队列中。
3. 引擎从调度那获取接下来进行爬取的页面。
4. 调度将下一个爬取的 URL 返回给引擎，引擎将它通过下载中间件发送到下载器。
5. 网页被下载器下载完成后，响应内容通过下载中间件发送到引擎；如果下载失败，引擎会通知调度器记录这个 URL，待会再重新下载。
6. 引擎收到下载器的响应并将它通过蜘蛛中间件发送到蜘蛛进行处理。
7. 蜘蛛处理响应并返回爬取到的数据条目，此外还要将需要跟进的新的 URL 发送给引擎。
8. 引擎将抓取到的数据条目送入数据管道，把新的 URL 发送给调度器放入队列中。

第 2 步到第 8 步会一直重复，直到调度器中没有需要请求的 URL，爬虫就停止工作。

---

### 二、安装与项目结构

用 Python 的包管理工具 `pip` 安装 Scrapy：

```Shell
pip install scrapy
```

在命令行中用 `scrapy` 命令创建名为 `demo` 的项目：

```Bash
scrapy startproject demo
```

项目的目录结构如下：

```Shell
demo
|____ demo
|________ spiders
|____________ __init__.py
|________ __init__.py
|________ items.py
|________ middlewares.py
|________ pipelines.py
|________ settings.py
|____ scrapy.cfg
```

切换到 `demo` 目录，用下面的命令创建名为 `douban` 的蜘蛛程序：

```Bash
scrapy genspider douban movie.douban.com
```

---

### 三、实战：爬取豆瓣电影 Top250

接下来实现一个爬取豆瓣电影 Top250 电影标题、评分和金句的爬虫。

#### 3.1 定义数据字段

在 `items.py` 的 `Item` 类中定义字段，这些字段用来保存数据，方便后续操作：

```Python
import scrapy


class DoubanItem(scrapy.Item):
    title = scrapy.Field()
    score = scrapy.Field()
    motto = scrapy.Field()
```

#### 3.2 编写蜘蛛解析页面

修改 `spiders` 文件夹中名为 `douban.py` 的文件，它是蜘蛛程序的核心，需要添加解析页面的代码。通过对 `Response` 对象的解析获取电影信息：

::: details 示例：douban.py 解析电影信息

```Python
import scrapy
from scrapy import Selector, Request
from scrapy.http import HtmlResponse

from demo.items import MovieItem


class DoubanSpider(scrapy.Spider):
    name = 'douban'
    allowed_domains = ['movie.douban.com']
    start_urls = ['https://movie.douban.com/top250?start=0&filter=']

    def parse(self, response: HtmlResponse):
        sel = Selector(response)
        movie_items = sel.css('#content > div > div.article > ol > li')
        for movie_sel in movie_items:
            item = MovieItem()
            item['title'] = movie_sel.css('.title::text').extract_first()
            item['score'] = movie_sel.css('.rating_num::text').extract_first()
            item['motto'] = movie_sel.css('.inq::text').extract_first()
            yield item
```
:::

由上面的代码不难看出，可以用 CSS 选择器进行页面解析；当然，如果愿意也可以用 XPath 或正则表达式，对应的方法分别是 `xpath` 和 `re`。

#### 3.3 跟进翻页请求

如果还要生成后续爬取的请求，可以用 `yield` 产出 `Request` 对象。它有两个非常重要的属性：`url` 代表要请求的地址，`callback` 代表获得响应之后要执行的回调函数。把上面的代码稍作修改：

::: details 示例：yield Request 生成翻页请求

```Python
import scrapy
from scrapy import Selector, Request
from scrapy.http import HtmlResponse

from demo.items import MovieItem


class DoubanSpider(scrapy.Spider):
    name = 'douban'
    allowed_domains = ['movie.douban.com']
    start_urls = ['https://movie.douban.com/top250?start=0&filter=']

    def parse(self, response: HtmlResponse):
        sel = Selector(response)
        movie_items = sel.css('#content > div > div.article > ol > li')
        for movie_sel in movie_items:
            item = MovieItem()
            item['title'] = movie_sel.css('.title::text').extract_first()
            item['score'] = movie_sel.css('.rating_num::text').extract_first()
            item['motto'] = movie_sel.css('.inq::text').extract_first()
            yield item

        hrefs = sel.css('#content > div > div.article > div.paginator > a::attr("href")')
        for href in hrefs:
            full_url = response.urljoin(href.extract())
            yield Request(url=full_url)
```
:::

#### 3.4 运行与导出

到这里，已经可以通过命令让爬虫运转起来：

```Shell
scrapy crawl movie
```

可以在控制台看到爬取到的数据。如果想把数据保存到文件，可以用 `-o` 参数指定文件名，Scrapy 支持导出成 JSON、CSV、XML 等格式：

```Shell
scrapy crawl moive -o result.json
```

不知大家是否注意到，导出的 JSON 文件中有 `275` 条数据——那是因为首页被重复爬取了。要解决这个问题，可以调整代码：不在 `parse` 方法中解析获取新页面的 URL，而是通过 `start_requests` 方法提前准备好待爬取页面的 URL：

::: details 示例：用 start_requests 预先生成 URL

```Python
import scrapy
from scrapy import Selector, Request
from scrapy.http import HtmlResponse

from demo.items import MovieItem


class DoubanSpider(scrapy.Spider):
    name = 'douban'
    allowed_domains = ['movie.douban.com']

    def start_requests(self):
        for page in range(10):
            yield Request(url=f'https://movie.douban.com/top250?start={page * 25}')

    def parse(self, response: HtmlResponse):
        sel = Selector(response)
        movie_items = sel.css('#content > div > div.article > ol > li')
        for movie_sel in movie_items:
            item = MovieItem()
            item['title'] = movie_sel.css('.title::text').extract_first()
            item['score'] = movie_sel.css('.rating_num::text').extract_first()
            item['motto'] = movie_sel.css('.inq::text').extract_first()
            yield item
```
:::

#### 3.5 数据管道持久化

如果希望完成爬虫数据的持久化，可以在数据管道中处理蜘蛛产生的 `Item` 对象。例如用前面讲到的 `openpyxl` 操作 Excel 文件，把数据写入文件：

::: details 示例：MovieItemPipeline 写入 Excel

```Python
import openpyxl

from demo.items import MovieItem


class MovieItemPipeline:

    def __init__(self):
        self.wb = openpyxl.Workbook()
        self.sheet = self.wb.active
        self.sheet.title = 'Top250'
        self.sheet.append(('名称', '评分', '名言'))

    def process_item(self, item: MovieItem, spider):
        self.sheet.append((item['title'], item['score'], item['motto']))
        return item

    def close_spider(self, spider):
        self.wb.save('豆瓣电影数据.xlsx')
```
:::

上面的 `process_item` 和 `close_spider` 都是回调方法（钩子函数），简单说就是 Scrapy 框架会自动调用的方法。当蜘蛛程序产生一个 `Item` 交给引擎时，引擎会把它交给数据管道，这时配置好的数据管道的 `parse_item` 方法就会被执行，我们可以在该方法中获取数据并完成持久化。另一个方法 `close_spider` 是在爬虫结束运行前自动执行的，在上面代码中用它保存 Excel 文件。

总而言之，数据管道可以帮我们完成以下操作：

- 清理 HTML 数据，验证爬取的数据
- 丢弃重复的不必要的内容
- 将爬取的结果进行持久化操作

#### 3.6 项目配置

修改 `settings.py` 文件对项目进行配置，主要需要修改以下几项：

::: details 示例：settings.py 关键配置

```Python
# 用户浏览器
USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.159 Safari/537.36'

# 并发请求数量 
CONCURRENT_REQUESTS = 4

# 下载延迟
DOWNLOAD_DELAY = 3
# 随机化下载延迟
RANDOMIZE_DOWNLOAD_DELAY = True

# 是否遵守爬虫协议
ROBOTSTXT_OBEY = True

# 配置数据管道
ITEM_PIPELINES = {
   'demo.pipelines.MovieItemPipeline': 300,
}
```
:::

::: note ITEM_PIPELINES 配置
上面配置文件中的 `ITEM_PIPELINES` 选项是一个字典，可以配置多个处理数据的管道，后面的数字代表执行优先级，数字小的先执行。
:::

::: note 关于 User-Agent 版本
原文示例中的 `USER_AGENT` 是 2021 年前后的 Chrome 版本字符串（Chrome/92），实际使用时建议替换成当前浏览器的版本信息。
:::

---

### 写在最后

Scrapy 把爬虫里那些重复的骨架工作接管了，我们只需要关心「抓什么、怎么解析、存到哪里」：

1. **六个组件各司其职**——引擎调度，下载器抓取，蜘蛛解析，管道存储，中间件扩展
2. **数据流是闭环**——引擎驱动的八步流程不断循环，直到队列为空
3. **`Item` + `Request` 是两件法宝**——一个承载数据，一个生成后续请求
4. **管道负责落地**——清理、去重、持久化，配置在 `settings.py`

> 框架的价值，不在于替你写多少代码，而在于让你少写多少重复代码。
