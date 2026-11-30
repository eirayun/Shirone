---
title: 使用 Selenium 抓取网页动态内容
published: 2026-10-16
description: "《Python 100 天》Day 64 学习笔记：用 Selenium 驱动浏览器获取 JS 动态内容，涵盖元素定位、用户行为模拟、等待机制、API 速查与实战案例。"
category: 教程
tags: [Python, Selenium, 爬虫]
series: "python-100-days"
seriesOrder: 39

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

前面抓取的数据，大多直接藏在网页 HTML 里。但根据权威机构发布的全球互联网可访问性审计报告，全球约有四分之三的网站，其内容或部分内容是通过 JavaScript 动态生成的——也就是说，在浏览器窗口里「查看网页源代码」时，HTML 中根本找不到这些内容，之前那套抓取方式自然就失效了。

解决这类问题基本有两条路：一是直接拿到提供动态内容的数据接口，这种方式同样适用于抓取手机 App 的数据；二是借助自动化测试工具 Selenium，驱动浏览器运行起来，拿到渲染后的动态内容。第一种方式可以用浏览器的「开发者工具」，或者更专业的抓包工具（Charles、Fiddler、Wireshark 等）来定位数据接口，后续操作和上一章获取「360图片」网站数据是一样的，这里不再赘述。这一章重点讲第二种——用 Selenium 获取动态内容。

---

### 一、Selenium 是什么

Selenium 是一个自动化测试工具，利用它可以驱动浏览器执行特定行为，最终帮助爬虫开发者拿到网页的动态内容。简单说，只要你在浏览器窗口里能看到的内容，Selenium 都能取到。对于那些用了 JavaScript 动态渲染技术的网站，Selenium 会是一个重要选择。

下面以 Chrome 浏览器为例讲解 Selenium 的用法。你需要先安装 Chrome，再下载它的驱动。驱动可以在 [ChromeDriver官网](https://chromedriver.chromium.org/downloads) 下载，版本要跟浏览器版本对应；如果没有完全对应的版本，就选择版本代号最接近的那个。

> 说明：原文此处配有示意图（20220310134558.png），展示 ChromeDriver 官网的下载页面，提示驱动版本需要与浏览器版本相对应。

::: note 驱动版本日渐「自动化」
原文写作时（约 2022 年）还需要手动下载 ChromeDriver 并匹配浏览器版本。较新的 Selenium 4 引入了驱动自动管理机制，能自动下载并配置与浏览器匹配的驱动，手动配置已不再是必需步骤。理解「驱动要与浏览器对应」这个原理即可。
:::

---

### 二、Selenium 快速上手

先用 `pip` 安装 Selenium：

```Shell
pip install selenium
```

#### 2.1 加载页面

下面的代码驱动 Chrome 打开百度：

```Python
from selenium import webdriver

# 创建Chrome浏览器对象
browser = webdriver.Chrome()
# 加载指定的页面
browser.get('https://www.baidu.com/')
```

如果不愿用 Chrome，只需创建对应的浏览器对象（如 Firefox、Safari 等）即可操控其他浏览器。运行上面的程序，如果看到下面的错误，说明还没有把 Chrome 驱动加进 PATH 环境变量，也没有在程序里指定驱动位置：

```Shell
selenium.common.exceptions.WebDriverException: Message: 'chromedriver' executable needs to be in PATH. Please see https://sites.google.com/a/chromium.org/chromedriver/home
```

解决办法有三种：

1. 把下载的 ChromeDriver 放到已有的 PATH 目录下，建议直接跟 Python 解释器放一起——安装 Python 时解释器路径已经加进 PATH 了。
2. 把 ChromeDriver 放到项目虚拟环境的 `bin` 文件夹（Windows 对应 `Scripts`），这样它和虚拟环境的 Python 解释器在同一位置，肯定能找到。
3. 修改代码，在创建 Chrome 对象时通过 `service` 参数传入 `Service` 对象，并用 `executable_path` 指定驱动位置：

```Python
from selenium import webdriver
from selenium.webdriver.chrome.service import Service

browser = webdriver.Chrome(service=Service(executable_path='venv/bin/chromedriver'))
browser.get('https://www.baidu.com/')
```

#### 2.2 查找元素与模拟用户行为

页面加载完成后，可以用 `Chrome` 对象的 `find_element` 和 `find_elements` 方法获取页面元素。Selenium 支持多种定位方式，常用的 `By` 常量如下：

| 定位方式 | `By` 常量 | 说明 |
| :--- | :--- | :--- |
| 元素 ID | `By.ID` | 通过元素的 `id` 属性定位 |
| CSS 选择器 | `By.CSS_SELECTOR` | 用 CSS 选择器语法定位 |
| XPath | `By.XPATH` | 用 XPath 表达式定位 |
| 元素名字（标签名） | `By.TAG_NAME` | 通过标签名定位 |
| 类名 | `By.CLASS_NAME` | 通过 `class` 属性定位 |

前者 `find_element` 获取单个页面元素（`WebElement` 对象），后者 `find_elements` 获取由多个元素组成的列表。拿到 `WebElement` 后，用 `send_keys` 模拟输入、用 `click` 模拟点击。下面的代码模拟在百度首页输入关键字并点击「百度一下」：

::: details 示例：输入搜索关键字并点击按钮

```Python
from selenium import webdriver
from selenium.webdriver.common.by import By

browser = webdriver.Chrome()
browser.get('https://www.baidu.com/')
# 通过元素ID获取元素
kw_input = browser.find_element(By.ID, 'kw')
# 模拟用户输入行为
kw_input.send_keys('Python')
# 通过CSS选择器获取元素
su_button = browser.find_element(By.CSS_SELECTOR, '#su')
# 模拟用户点击行为
su_button.click()
```
:::

如果要执行一连串动作，例如模拟拖拽，可以创建 `ActionChains` 对象，有兴趣的读者可自行研究。

#### 2.3 隐式等待与显式等待

网页上的元素可能是动态生成的，用 `find_element` / `find_elements` 获取时也许还没渲染完，会引发 `NoSuchElementException` 错误。解决办法有两种：

- **隐式等待**：设置等待时间，让浏览器完成页面元素的渲染（`implicitly_wait`）。
- **显式等待**：创建 `WebDriverWait` 对象，设置等待时间和条件；条件没满足就先等，再尝试后续操作（`until`）。

下面的例子同时用了两种等待，并在最后截屏：

::: details 示例：隐式等待 + 显式等待 + 截屏

```Python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions
from selenium.webdriver.support.wait import WebDriverWait

browser = webdriver.Chrome()
# 设置浏览器窗口大小
browser.set_window_size(1200, 800)
browser.get('https://www.baidu.com/')
# 设置隐式等待时间为10秒
browser.implicitly_wait(10)
kw_input = browser.find_element(By.ID, 'kw')
kw_input.send_keys('Python')
su_button = browser.find_element(By.CSS_SELECTOR, '#su')
su_button.click()
# 创建显示等待对象
wait_obj = WebDriverWait(browser, 10)
# 设置等待条件（等搜索结果的div出现）
wait_obj.until(
    expected_conditions.presence_of_element_located(
        (By.CSS_SELECTOR, '#content_left')
    )
)
# 截屏
browser.get_screenshot_as_file('python_result.png')
```
:::

上面的等待条件 `presence_of_element_located` 表示等待指定元素出现。常用的等待条件及其含义如下：

| 等待条件 | 具体含义 |
| :--- | :--- |
| `title_is / title_contains` | 标题是指定的内容 / 标题包含指定的内容 |
| `visibility_of` | 元素可见 |
| `presence_of_element_located` | 定位的元素加载完成 |
| `visibility_of_element_located` | 定位的元素变得可见 |
| `invisibility_of_element_located` | 定位的元素变得不可见 |
| `presence_of_all_elements_located` | 定位的所有元素加载完成 |
| `text_to_be_present_in_element` | 元素包含指定的内容 |
| `text_to_be_present_in_element_value` | 元素的 `value` 属性包含指定的内容 |
| `frame_to_be_available_and_switch_to_it` | 载入并切换到指定的内部窗口 |
| `element_to_be_clickable` | 元素可点击 |
| `element_to_be_selected` | 元素被选中 |
| `element_located_to_be_selected` | 定位的元素被选中 |
| `alert_is_present` | 出现 Alert 弹窗 |

#### 2.4 执行 JavaScript 代码

对于瀑布式加载的页面，如果想在浏览器窗口里加载更多内容，可以用浏览器对象的 `execute_script` 方法执行 JavaScript。一些高级爬取操作也可能用到这类手段——如果你的爬虫需要 JavaScript 支持，建议先对 JavaScript 做适当了解，尤其是 BOM 和 DOM 操作。把下面的代码加在上面截屏之前，就能利用 JS 把网页滚到最下方：

```Python
# 执行JavaScript代码
browser.execute_script('document.documentElement.scrollTop = document.documentElement.scrollHeight')
```

#### 2.5 浏览器自动化特征

有一些网站会针对 Selenium 设置检测：使用 Selenium 驱动的浏览器，在控制台中可以看到 `webdriver` 属性值为 `true`。原文介绍的做法是在加载页面前，先执行 JavaScript 把它改成 `undefined`。

> 说明：原文此处配有示意图（20220310154246.png），展示在浏览器控制台中查看 `webdriver` 属性值为 `true`，用于识别浏览器是否由 Selenium 驱动。

另一方面，还可以把浏览器窗口上的「Chrome 正受到自动测试软件的控制」提示隐藏掉，完整代码如下：

::: details 示例：修改 webdriver 属性并隐藏自动化提示

```Python
# 创建Chrome参数对象
options = webdriver.ChromeOptions()
# 添加试验性参数
options.add_experimental_option('excludeSwitches', ['enable-automation'])
options.add_experimental_option('useAutomationExtension', False)
# 创建Chrome浏览器对象并传入参数
browser = webdriver.Chrome(options=options)
# 执行Chrome开发者协议命令（在加载页面时执行指定的JavaScript代码）
browser.execute_cdp_cmd(
    'Page.addScriptToEvaluateOnNewDocument',
    {'source': 'Object.defineProperty(navigator, "webdriver", {get: () => undefined})'}
)
browser.set_window_size(1200, 800)
browser.get('https://www.baidu.com/')
```
:::

::: caution 理性看待检测与应对
以上是原文对该机制的中性技术介绍。实际抓取时应遵守网站的服务条款与 `robots.txt`，控制访问频率，不做对站点造成压力的高并发请求。
:::

#### 2.6 无头浏览器

很多时候爬取数据并不需要看到浏览器窗口，只要有 Chrome 和对应驱动，爬虫就能运转。如果不想看到浏览器窗口，可以这样设置无头模式：

```Python
options = webdriver.ChromeOptions()
options.add_argument('--headless')
browser = webdriver.Chrome(options=options)
```

---

### 三、API 速查

Selenium 涉及的知识点还有很多，这里罗列浏览器对象和 `WebElement` 对象常用的属性与方法，更多内容可参考 Selenium [官方文档的中文翻译](https://selenium-python-zh.readthedocs.io/en/latest/index.html)。

#### 3.1 浏览器对象

常用属性：

| 属性名 | 描述 |
| :--- | :--- |
| `current_url` | 当前页面的 URL |
| `current_window_handle` | 当前窗口的句柄（引用） |
| `name` | 浏览器的名称 |
| `orientation` | 当前设备的方向（横屏、竖屏） |
| `page_source` | 当前页面的源代码（包括动态内容） |
| `title` | 当前页面的标题 |
| `window_handles` | 浏览器打开的所有窗口的句柄 |

常用方法：

| 方法名 | 描述 |
| :--- | :--- |
| `back` / `forward` | 在浏览历史记录中后退 / 前进 |
| `close` / `quit` | 关闭当前浏览器窗口 / 退出浏览器实例 |
| `get` | 加载指定 URL 的页面到浏览器中 |
| `maximize_window` | 将浏览器窗口最大化 |
| `refresh` | 刷新当前页面 |
| `set_page_load_timeout` | 设置页面加载超时时间 |
| `set_script_timeout` | 设置 JavaScript 执行超时时间 |
| `implicit_wait` | 设置等待元素被找到或目标指令完成 |
| `get_cookie` / `get_cookies` | 获取指定的 Cookie / 获取所有 Cookie |
| `add_cookie` | 添加 Cookie 信息 |
| `delete_cookie` / `delete_all_cookies` | 删除指定的 Cookie / 删除所有 Cookie |
| `find_element` / `find_elements` | 查找单个元素 / 查找一系列元素 |

#### 3.2 WebElement 对象

常用属性：

| 属性名 | 描述 |
| :--- | :--- |
| `location` | 元素的位置 |
| `size` | 元素的尺寸 |
| `text` | 元素的文本内容 |
| `id` | 元素的 ID |
| `tag_name` | 元素的标签名 |

常用方法：

| 方法名 | 描述 |
| :--- | :--- |
| `clear` | 清空文本框或文本域中的内容 |
| `click` | 点击元素 |
| `get_attribute` | 获取元素的属性值 |
| `is_displayed` | 判断元素对于用户是否可见 |
| `is_enabled` | 判断元素是否处于可用状态 |
| `is_selected` | 判断元素（单选框和复选框）是否被选中 |
| `send_keys` | 模拟输入文本 |
| `submit` | 提交表单 |
| `value_of_css_property` | 获取指定的 CSS 属性值 |
| `find_element` / `find_elements` | 获取单个子元素 / 获取一系列子元素 |
| `screenshot` | 为元素生成快照 |

---

### 四、实战案例：下载「360图片」搜索结果

下面的例子演示如何用 Selenium 从「360图片」网站搜索并下载图片：图片链接交给线程池并发下载，搜索结果通过滚动页面触发加载。

::: details 示例：Selenium 搜索并下载图片

```Python
import os
import time
from concurrent.futures import ThreadPoolExecutor

import requests
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

DOWNLOAD_PATH = 'images/'


def download_picture(picture_url: str):
    """
    下载保存图片
    :param picture_url: 图片的URL
    """
    filename = picture_url[picture_url.rfind('/') + 1:]
    resp = requests.get(picture_url)
    with open(os.path.join(DOWNLOAD_PATH, filename), 'wb') as file:
        file.write(resp.content)


if not os.path.exists(DOWNLOAD_PATH):
    os.makedirs(DOWNLOAD_PATH)
browser = webdriver.Chrome()
browser.get('https://image.so.com/z?ch=beauty')
browser.implicitly_wait(10)
kw_input = browser.find_element(By.CSS_SELECTOR, 'input[name=q]')
kw_input.send_keys('苍老师')
kw_input.send_keys(Keys.ENTER)
for _ in range(10):
    browser.execute_script(
        'document.documentElement.scrollTop = document.documentElement.scrollHeight'
    )
    time.sleep(1)
imgs = browser.find_elements(By.CSS_SELECTOR, 'div.waterfall img')
with ThreadPoolExecutor(max_workers=32) as pool:
    for img in imgs:
        pic_url = img.get_attribute('src')
        pool.submit(download_picture, pic_url)
```
:::

运行上面的代码，再检查指定目录下是否下载了按关键词搜索到的图片。

---

### 写在最后

这一章的核心只有一句话：浏览器能看到的，Selenium 就能拿到。几个常在后面用到的点：

1. **两条路先选对**——能找到数据接口优先用接口，找不到再上 Selenium
2. **定位 + 行为是基本功**——`find_element` 配合 `send_keys` / `click`
3. **动态渲染要等一等**——隐式等待兜底，显式等待按条件精确控制
4. **API 记不住就查表**——浏览器对象、WebElement 对象的属性方法都在这里

> 工具本身没有倾向，怎么用取决于用的人——抓取有度，才走得远。
