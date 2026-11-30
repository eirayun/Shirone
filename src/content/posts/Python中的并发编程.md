---
title: Python中的并发编程：线程与 GIL
published: 2026-10-08
description: "《Python 100 天》Day 63 笔记整理：理解进程与线程、并发与并行，掌握 Thread、线程池、守护线程与锁机制，并看清 GIL 对多线程的限制。"
category: 教程
tags: [Python, 并发, 多线程]
series: "python-100-days"
seriesOrder: 35

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

我们今天使用的计算机早已是多 CPU 或多核的，操作系统也基本都支持「多任务」：既能同时运行多个程序，也能把一个程序拆成若干相对独立的子任务并发执行，从而缩短程序的执行时间、带来更好的用户体验。

因此，不管用哪种编程语言开发，让程序「并发」或「并行」地干活都成了程序员的标配技能。Python 提供了多线程、多进程和异步 I/O 三条路，这一篇先从最常用的**多线程**讲起，并把绕不开的 **GIL** 问题一次说清楚。

---

### 一、进程与线程

#### 1.1 进程

我们通过操作系统运行一个程序，会创建出一个或多个**进程**。进程是具有一定独立功能的程序关于某个数据集合上的一次运行活动；简单地说，它是操作系统分配存储空间的基本单位，每个进程都有自己的地址空间、数据栈以及其他用于跟踪进程执行的辅助数据，操作系统负责管理所有进程并为它们合理分配资源。

一个进程可以通过 `fork` 或 `spawn` 的方式创建新进程来执行其他任务。新进程有自己独立的内存空间，因此两个进程若要共享数据，必须通过**进程间通信机制**来实现，具体方式包括管道、信号、套接字等。

#### 1.2 线程

一个进程还可以拥有多个执行线索，也就是多个可以获得 CPU 调度的执行单元，这就是**线程**。由于线程处于同一个进程下，它们共享相同的上下文，因此相对于进程而言，线程之间的信息共享和通信更容易。

当然，在单核 CPU 系统中，多个线程不可能同时执行——某个时刻只有一个线程能获得 CPU，多个线程通过共享 CPU 执行时间的方式来达到并发的效果。

在程序中使用多线程技术最主要的两个好处是**提升程序性能**和**改善用户体验**。今天使用的软件几乎都用到了多线程，这一点可以用系统自带的进程监控工具来证实。

> 说明：原文此处配有示意图（20210822094243.png），展示用系统自带的进程监控工具（macOS 的「活动监视器」、Windows 的「任务管理器」）查看程序运行时的进程与线程状态。

#### 1.3 并发与并行

这里要再次强调两个容易混淆的概念：**并发**（concurrency）和**并行**（parallel）。

| 概念 | 同一时刻的执行情况 | 依赖条件 | 直观理解 |
| :--- | :--- | :--- | :--- |
| 并发 concurrency | 只有一条指令在执行，多个线程对应的指令快速轮换 | 单核 CPU 也能实现 | 宏观上像同时运行，微观上轮流执行 |
| 并行 parallel | 有多条指令在多个处理器上同时执行 | 必须依赖多个处理器 | 宏观和微观上都在同时执行 |

举个例子：一个处理器先执行线程 A 的指令一段时间，再执行线程 B 的指令一段时间，再切回 A。由于处理器执行和切换的速度极快，人们完全感知不到上下文切换，宏观上看多个线程在同时运行，微观上其实只有一个线程在执行。

很多时候我们并不严格区分这两个词，所以也把 Python 中的多线程、多进程以及异步 I/O 都视为实现并发编程的手段——实际上前两者也可以实现并行编程，当然这里还有一个 GIL 的问题，稍后讨论。

---

### 二、多线程编程

Python 标准库中 `threading` 模块的 `Thread` 类可以让我们非常轻松地实现多线程编程。先用一个联网下载文件的例子，对比使用与不使用多线程的区别。

#### 2.1 串行下载与多线程下载的对比

先看看不使用多线程的版本。

::: details 代码：串行下载（单线程）

```python
import random
import time


def download(*, filename):
    start = time.time()
    print(f'开始下载 {filename}.')
    time.sleep(random.randint(3, 6))
    print(f'{filename} 下载完成.')
    end = time.time()
    print(f'下载耗时: {end - start:.3f}秒.')


def main():
    start = time.time()
    download(filename='Python从入门到住院.pdf')
    download(filename='MySQL从删库到跑路.avi')
    download(filename='Linux从精通到放弃.mp4')
    end = time.time()
    print(f'总耗时: {end - start:.3f}秒.')


if __name__ == '__main__':
    main()
```
:::

::: note 关于示例中的「下载」
上面的代码并没有真正实现联网下载，而是通过 `time.sleep()` 休眠一段时间来模拟下载文件需要的时间开销，和实际下载的情况比较类似。
:::

运行上面的代码，可以得到如下结果。当程序只有一个工作线程时，每个下载任务都要等上一个任务结束才能开始，总耗时是三个任务各自耗时的总和。

```text
开始下载Python从入门到住院.pdf.
Python从入门到住院.pdf下载完成.
下载耗时: 3.005秒.
开始下载MySQL从删库到跑路.avi.
MySQL从删库到跑路.avi下载完成.
下载耗时: 5.006秒.
开始下载Linux从精通到放弃.mp4.
Linux从精通到放弃.mp3下载完成.
下载耗时: 6.007秒.
总耗时: 14.018秒.
```

事实上，这三个下载任务之间没有逻辑上的因果关系，下一个任务没必要等上一个结束，完全可以让它们「并发」执行。

::: details 代码：用 Thread 实现多线程下载

```python
import random
import time
from threading import Thread


def download(*, filename):
    start = time.time()
    print(f'开始下载 {filename}.')
    time.sleep(random.randint(3, 6))
    print(f'{filename} 下载完成.')
    end = time.time()
    print(f'下载耗时: {end - start:.3f}秒.')


def main():
    threads = [
        Thread(target=download, kwargs={'filename': 'Python从入门到住院.pdf'}),
        Thread(target=download, kwargs={'filename': 'MySQL从删库到跑路.avi'}),
        Thread(target=download, kwargs={'filename': 'Linux从精通到放弃.mp4'})
    ]
    start = time.time()
    # 启动三个线程
    for thread in threads:
        thread.start()
    # 等待线程结束
    for thread in threads:
        thread.join()
    end = time.time()
    print(f'总耗时: {end - start:.3f}秒.')


if __name__ == '__main__':
    main()
```
:::

某次的运行结果如下：

```text
开始下载 Python从入门到住院.pdf.
开始下载 MySQL从删库到跑路.avi.
开始下载 Linux从精通到放弃.mp4.
MySQL从删库到跑路.avi 下载完成.
下载耗时: 3.005秒.
Python从入门到住院.pdf 下载完成.
下载耗时: 5.006秒.
Linux从精通到放弃.mp4 下载完成.
下载耗时: 6.003秒.
总耗时: 6.004秒.
```

整个程序的执行时间几乎等于耗时最长的那个下载任务的时间，说明三个任务是并发执行的，不存在一个等待另一个的情况。简单地说：**如果程序中有耗时的执行单元，且这些单元之间没有逻辑上的因果关系（B 的执行不依赖 A 的结果），就可以把它们放到不同线程中并发执行**。这样做除了减少等待时间，还能改善用户体验——一个单元阻塞不会造成程序「假死」，因为还有其他单元在运转。

#### 2.2 使用 Thread 类创建线程对象

从上面的代码可以看出，直接用 `Thread` 类的构造器就能创建线程对象，线程对象的 `start()` 方法负责启动线程；线程启动后会执行 `target` 参数指定的函数（前提是获得 CPU 的调度）。如果目标函数有参数，位置参数通过 `args` 指定，关键字参数通过 `kwargs` 传入。`Thread` 的构造器还有很多其他参数，目前需要掌握的就是 `target`、`args` 和 `kwargs`。

#### 2.3 继承 Thread 类自定义线程

除了传入 `target` 的方式，还可以通过继承 `Thread` 类并重写 `run()` 方法来自定义线程。

::: details 代码：继承 Thread 类自定义下载线程

```python
import random
import time
from threading import Thread


class DownloadThread(Thread):

    def __init__(self, filename):
        self.filename = filename
        super().__init__()

    def run(self):
        start = time.time()
        print(f'开始下载 {self.filename}.')
        time.sleep(random.randint(3, 6))
        print(f'{self.filename} 下载完成.')
        end = time.time()
        print(f'下载耗时: {end - start:.3f}秒.')


def main():
    threads = [
        DownloadThread('Python从入门到住院.pdf'),
        DownloadThread('MySQL从删库到跑路.avi'),
        DownloadThread('Linux从精通到放弃.mp4')
    ]
    start = time.time()
    # 启动三个线程
    for thread in threads:
        thread.start()
    # 等待线程结束
    for thread in threads:
        thread.join()
    end = time.time()
    print(f'总耗时: {end - start:.3f}秒.')


if __name__ == '__main__':
    main()
```
:::

#### 2.4 使用线程池

还可以通过线程池把任务放到多个线程中执行，这应该是多线程编程最理想的选择。线程的创建和释放都会带来较大开销，频繁创建和释放通常不是好办法；线程池可以提前准备好若干线程，使用时直接复用。Python 内置的 `concurrent.futures` 模块提供了对线程池的支持。

::: details 代码：使用 ThreadPoolExecutor

```python
import random
import time
from concurrent.futures import ThreadPoolExecutor
from threading import Thread


def download(*, filename):
    start = time.time()
    print(f'开始下载 {filename}.')
    time.sleep(random.randint(3, 6))
    print(f'{filename} 下载完成.')
    end = time.time()
    print(f'下载耗时: {end - start:.3f}秒.')


def main():
    with ThreadPoolExecutor(max_workers=4) as pool:
        filenames = ['Python从入门到住院.pdf', 'MySQL从删库到跑路.avi', 'Linux从精通到放弃.mp4']
        start = time.time()
        for filename in filenames:
            pool.submit(download, filename=filename)
    end = time.time()
    print(f'总耗时: {end - start:.3f}秒.')


if __name__ == '__main__':
    main()
```
:::

---

### 三、守护线程

所谓**守护线程**，就是主线程结束时不值得再保留的线程。这里的「不值得保留」指的是：守护线程会在其他非守护线程全部运行结束后被销毁，它守护的是当前进程内所有的非守护线程。简单地说，守护线程会跟随主线程一起挂掉，而主线程的生命周期就是一个进程的生命周期。

先看一段代码。

::: details 代码：两个不停输出 Ping / Pong 的线程（非守护）

```python
import time
from threading import Thread


def display(content):
    while True:
        print(content, end='', flush=True)
        time.sleep(0.1)


def main():
    Thread(target=display, args=('Ping', )).start()
    Thread(target=display, args=('Pong', )).start()


if __name__ == '__main__':
    main()
```
:::

::: note 关于 print 的 flush 参数
上面的代码把 `print` 函数的 `flush` 参数设为 `True`。如果 `flush` 为 `False` 且 `print` 没有换行，每次输出的内容会被放到操作系统的输出缓冲区，直到缓冲区被塞满才清空并产生一次输出——这是操作系统为了减少 I/O 中断、提升 CPU 利用率做出的设定。为了让代码有直观交互，这里用 `flush=True` 强制每次输出都清空缓冲区。
:::

这段代码运行起来不会停止，因为两个子线程中都有死循环，除非手动中断执行。如果在创建线程对象时把 `daemon` 参数设为 `True`，这两个线程就变成了守护线程：即便有死循环，在其他线程结束时它们也会挂掉，不再继续执行。

::: details 代码：把 Ping / Pong 线程设为守护线程

```python
import time
from threading import Thread


def display(content):
    while True:
        print(content, end='', flush=True)
        time.sleep(0.1)


def main():
    Thread(target=display, args=('Ping', ), daemon=True).start()
    Thread(target=display, args=('Pong', ), daemon=True).start()
    time.sleep(5)


if __name__ == '__main__':
    main()
```
:::

主线程中加了一行 `time.sleep(5)` 让自己休眠 5 秒。在这个过程中，输出 `Ping` 和 `Pong` 的守护线程会持续运转，直到主线程 5 秒后结束，这两个守护线程也随之销毁。

::: tip 思考
如果把上面代码中创建线程时的 `daemon=True` 去掉，代码会怎样执行？有兴趣的读者可以试一试，看看实际结果和想象中是否一致。
:::

---

### 四、资源竞争

#### 4.1 问题重现：银行账户的「丢失更新」

编写多线程代码时，不可避免地会遇到多个线程竞争同一个资源（对象）的情况。如果没有合理的机制保护被竞争的资源，就可能出现非预期的结果。下面的代码创建 100 个线程向同一个银行账户（初始余额 0 元）各存 1 元；正常情况下最终余额应该是 100 元，但运行结果并不是。

::: details 代码：没有加锁的银行账户（结果错误）

```python
import time

from concurrent.futures import ThreadPoolExecutor


class Account(object):
    """银行账户"""

    def __init__(self):
        self.balance = 0.0

    def deposit(self, money):
        """存钱"""
        new_balance = self.balance + money
        time.sleep(0.01)
        self.balance = new_balance


def main():
    """主函数"""
    account = Account()
    with ThreadPoolExecutor(max_workers=16) as pool:
        for _ in range(100):
            pool.submit(account.deposit, 1)
    print(account.balance)


if __name__ == '__main__':
    main()
```
:::

`Account` 类代表银行账户，`deposit` 方法代表存款行为，参数 `money` 是存入金额，方法通过 `time.sleep` 模拟受理存款需要一段时间。我们通过线程池启动了 100 个线程向一个账户转账，却得不到期望的 100——这就是多线程竞争同一资源时的数据不一致问题。注意代码中的 `new_balance = self.balance + money`：当多个线程都执行到这一行时，它们会在**相同的余额**上加上存入金额，造成「丢失更新」，即之前修改的成果被后续的修改覆盖掉。

#### 4.2 用锁保护临界区

解决这个问题可以使用**锁机制**，对操作数据的关键代码加以保护。Python 标准库的 `threading` 模块提供了 `Lock` 和 `RLock` 类来支持锁机制，这里不深究二者区别，建议直接使用 `RLock`。给银行账户添加一个锁对象，就能解决「丢失更新」的问题。

::: details 代码：用 RLock 保护账户（acquire / release）

```python
import time

from concurrent.futures import ThreadPoolExecutor
from threading import RLock


class Account(object):
    """银行账户"""

    def __init__(self):
        self.balance = 0.0
        self.lock = RLock()

    def deposit(self, money):
        # 获得锁
        self.lock.acquire()
        try:
            new_balance = self.balance + money
            time.sleep(0.01)
            self.balance = new_balance
        finally:
            # 释放锁
            self.lock.release()


def main():
    """主函数"""
    account = Account()
    with ThreadPoolExecutor(max_workers=16) as pool:
        for _ in range(100):
            pool.submit(account.deposit, 1)
    print(account.balance)


if __name__ == '__main__':
    main()
```
:::

获得锁和释放锁的操作也可以通过**上下文语法**实现，这样代码更简单优雅，也是我们推荐的方式。

::: details 代码：用 RLock 保护账户（with 上下文语法）

```python
import time

from concurrent.futures import ThreadPoolExecutor
from threading import RLock


class Account(object):
    """银行账户"""

    def __init__(self):
        self.balance = 0.0
        self.lock = RLock()

    def deposit(self, money):
        # 通过上下文语法获得锁和释放锁
        with self.lock:
            new_balance = self.balance + money
            time.sleep(0.01)
            self.balance = new_balance


def main():
    """主函数"""
    account = Account()
    with ThreadPoolExecutor(max_workers=16) as pool:
        for _ in range(100):
            pool.submit(account.deposit, 1)
    print(account.balance)


if __name__ == '__main__':
    main()
```
:::

::: tip 思考
把上面的代码修改为 5 个线程向银行账户存钱、5 个线程从银行账户取钱，取钱的线程在余额不足时需要停下来等待存钱线程存入后再尝试取钱。这需要用到线程调度的知识，可以自行研究 `threading` 模块中的 `Condition` 类，看看能否完成这个任务。
:::

---

### 五、GIL 问题

如果使用官方的 Python 解释器（通常称为 CPython）运行程序，我们并不能靠多线程把 CPU 利用率提升到逼近 400%（4 核 CPU）或 800%（8 核 CPU）的水平，因为 CPython 执行代码时会受到 **GIL（全局解释器锁）** 的限制。

具体来说：CPython 执行任何代码时，都需要对应的线程先获得 GIL；然后每执行 100 条字节码指令，就会让获得 GIL 的线程主动释放 GIL，别的线程才有机会执行。因为 GIL 的存在，无论 CPU 有多少个核，我们编写的 Python 代码都没有机会真正并行执行。

::: note GIL 是历史背景
原文把 GIL 称作官方解释器的「历史遗留问题」，并提到期待 Python 4.0 解决它。这些是原文写作时的背景描述，属于特定阶段的现状与展望，相关实现细节后来已有变化，阅读时把它当作历史脉络即可。这里要带走的关键结论是：在本文讨论的语境下，CPython 的多线程难以用多核做 CPU 密集型计算；而 I/O 密集型任务用多线程依然有意义。
:::

对 CPython 而言，如果希望充分发挥 CPU 的多核优势，可以考虑使用**多进程**——每个进程对应一个 Python 解释器，因此每个进程都有自己独立的 GIL，这样就能突破 GIL 的限制。下一篇我们就来看多进程，并对多线程和多进程的代码及执行效果做个比较。

---

### 写在最后

这一篇围绕线程展开，真正需要带走的只有几件事：

1. **进程是资源单位，线程是调度单位**——线程共享进程上下文，通信更容易，但也更易相互干扰
2. **没有因果关系的耗时任务适合并发**——一个下载任务的例子就足以说明多线程的价值
3. **Thread、继承 Thread、线程池三种写法**——日常开发优先用线程池，避免频繁创建和销毁线程
4. **共享就有代价**——临界资源要加锁，`finally` 或 `with` 里释放锁才稳妥
5. **GIL 限制了 CPython 的多线程算力**——但要分清 I/O 密集和计算密集，不能一刀切

> 并发编程的难点不在于开出多少个线程，而在于想清楚「哪些数据会被同时碰到」。
