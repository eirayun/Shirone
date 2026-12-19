---
title: Python 并发编程与爬虫实战
published: 2026-10-06
description: "从线程与 GIL、多进程与进程间通信，到协程与异步 I/O，最后用单线程、线程池和异步 I/O 三种方案实测对比爬虫性能。"
category: 教程
tags: [Python, 并发]
series: "python-100-days"
seriesOrder: 34

gallery: false
pinned: false
draft: false
alias: d2026100601
---
::github{repo="jackfrued/Python-100-Days"}

Day 63 是并发编程专题，四部分层层递进：先理解进程、线程与 GIL，掌握多线程；再用多进程突破 GIL 限制并解决进程间通信；接着进入协程与异步 I/O；最后用一个爬虫案例把三种方案放在一起实测对比。

---

## 第一部分：线程与 GIL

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

### 小结
这一篇围绕线程展开，真正需要带走的只有几件事：

1. **进程是资源单位，线程是调度单位**——线程共享进程上下文，通信更容易，但也更易相互干扰
2. **没有因果关系的耗时任务适合并发**——一个下载任务的例子就足以说明多线程的价值
3. **Thread、继承 Thread、线程池三种写法**——日常开发优先用线程池，避免频繁创建和销毁线程
4. **共享就有代价**——临界资源要加锁，`finally` 或 `with` 里释放锁才稳妥
5. **GIL 限制了 CPython 的多线程算力**——但要分清 I/O 密集和计算密集，不能一刀切

> 并发编程的难点不在于开出多少个线程，而在于想清楚「哪些数据会被同时碰到」。

---

## 第二部分：多进程与进程间通信

### 一、创建进程

#### 1.1 用 Process 类创建进程

在 Python 中可以基于 `Process` 类来创建进程。虽然进程和线程有本质差别，但 `Process` 类和 `Thread` 类的用法非常类似：构造对象时通过 `target` 参数传入一个函数来指定进程要执行的代码，`args` 和 `kwargs` 用来指定该函数使用的参数值。

::: details 代码：用 Process 创建进程并查看 PID / 名称

```python
from multiprocessing import Process, current_process
from time import sleep


def sub_task(content, nums):
    # 通过current_process函数获取当前进程对象
    # 通过进程对象的pid和name属性获取进程的ID号和名字
    print(f'PID: {current_process().pid}')
    print(f'Name: {current_process().name}')
    # 通过下面的输出不难发现，每个进程都有自己的nums列表，进程之间本就不共享内存
    # 在创建子进程时复制了父进程的数据结构，三个进程从列表中pop(0)得到的值都是20
    counter, total = 0, nums.pop(0)
    print(f'Loop count: {total}')
    sleep(0.5)
    while counter < total:
        counter += 1
        print(f'{counter}: {content}')
        sleep(0.01)


def main():
    nums = [20, 30, 40]
    # 创建并启动进程来执行指定的函数
    Process(target=sub_task, args=('Ping', nums)).start()
    Process(target=sub_task, args=('Pong', nums)).start()
    # 在主进程中执行sub_task函数
    sub_task('Good', nums)


if __name__ == '__main__':
    main()
```
:::

::: note 获取当前进程对象
上面的代码通过 `current_process` 函数获取当前进程对象，再通过进程对象的 `pid` 属性获取进程 ID。在 Python 中，使用 `os` 模块的 `getpid` 函数也可以达到同样的效果。
:::

#### 1.2 用 os.fork 创建进程

如果愿意，也可以使用 `os` 模块的 `fork` 函数来创建进程。调用它时，操作系统会自动把当前进程（父进程）复制一份成为子进程：父进程的 `fork` 返回子进程的 ID，子进程的 `fork` 返回 `0`——也就是说，这个函数调用一次会在父进程和子进程中得到两个不同的返回值。

::: details 代码：用 os.fork 创建进程

```python
import os

print(f'PID: {os.getpid()}')
pid = os.fork()
if pid == 0:
    print(f'子进程 - PID: {os.getpid()}')
    print('Todo: 在子进程中执行的代码')
else:
    print(f'父进程 - PID: {os.getpid()}')
    print('Todo: 在父进程中执行的代码')
```
:::

::: caution 平台兼容性
Windows 系统并不支持 `fork` 函数；如果使用的是 Linux 或 macOS 系统，可以试试上面的代码。
:::

简而言之，更推荐通过**直接使用 `Process` 类、继承 `Process` 类和使用进程池（`ProcessPoolExecutor`）**这三种方式来创建和使用多进程。它们不同于 `fork` 函数，能保证代码的兼容性和可移植性；具体做法和之前创建、使用多线程的方式比较接近，这里不再赘述。

---

### 二、多进程和多线程的比较

对于爬虫这类 I/O 密集型任务来说，使用多进程并没有什么优势；但对于**计算密集型任务**来说，多进程相比多线程在效率上会有显著提升。下面用判断一组大整数是不是质数的实验来证明这一点。这显然是一个计算密集型任务，我们把任务分别放到多个线程和多个进程中加速，看看两种版本的表现有何不同。

#### 2.1 多线程版本

先实现一个多线程的版本。

::: details 代码：多线程版质数判断

```python
import concurrent.futures

PRIMES = [
    1116281,
    1297337,
    104395303,
    472882027,
    533000389,
    817504243,
    982451653,
    112272535095293,
    112582705942171,
    112272535095293,
    115280095190773,
    115797848077099,
    1099726899285419
] * 5


def is_prime(n):
    """判断素数"""
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return n != 1


def main():
    """主函数"""
    with concurrent.futures.ThreadPoolExecutor(max_workers=16) as executor:
        for number, prime in zip(PRIMES, executor.map(is_prime, PRIMES)):
            print('%d is prime: %s' % (number, prime))


if __name__ == '__main__':
    main()
```
:::

假设上面的代码保存在名为 `example.py` 的文件中，在 Linux 或 macOS 上可以用 `time python example.py` 命令执行并获得操作系统关于执行时间的统计。作者的 macOS 上某次运行的最后一行输出如下：

```text
python example09.py  38.69s user 1.01s system 101% cpu 39.213 total
```

多线程的代码只能让 CPU 利用率达到 100%，这已经证明它无法利用 CPU 的多核特性来加速执行。再看多进程的版本：把上面代码中的线程池（`ThreadPoolExecutor`）换成进程池（`ProcessPoolExecutor`）。

#### 2.2 多进程版本

::: details 代码：多进程版质数判断

```python
import concurrent.futures

PRIMES = [
    1116281,
    1297337,
    104395303,
    472882027,
    533000389,
    817504243,
    982451653,
    112272535095293,
    112582705942171,
    112272535095293,
    115280095190773,
    115797848077099,
    1099726899285419
] * 5


def is_prime(n):
    """判断素数"""
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return n != 1


def main():
    """主函数"""
    with concurrent.futures.ProcessPoolExecutor(max_workers=16) as executor:
        for number, prime in zip(PRIMES, executor.map(is_prime, PRIMES)):
            print('%d is prime: %s' % (number, prime))


if __name__ == '__main__':
    main()
```
:::

::: tip 观察实验过程
运行上面的代码时，可以通过操作系统的任务管理器（资源监视器）查看是否启动了多个 Python 解释器进程。
:::

仍然用 `time python example.py` 的方式执行，运行结果的最后一行如下：

```text
python example09.py 106.63s user 0.57s system 389% cpu 27.497 total
```

可以看到，多进程版本在这台电脑上让 CPU 利用率达到了将近 400%，而且用户态耗费的 CPU 时间（106.63 秒）几乎是代码运行总时间（27.497 秒）的 4 倍——从这两点都能看出，这台电脑使用的是一款 4 核 CPU。当然，想知道自己的电脑有几个 CPU 或几个核，可以直接用下面的代码。

```python
import os

print(os.cpu_count())
```

#### 2.3 实验结论与对比

把两次实验放在一起看，差别就非常清楚了：

| 对比项 | 多线程版本 | 多进程版本 |
| :--- | :--- | :--- |
| 池类型 | `ThreadPoolExecutor` | `ProcessPoolExecutor` |
| CPU 利用率 | 101%，只用到一个核 | 389%，接近 400%（4 核） |
| 用户态 CPU 时间 | 38.69 秒 | 106.63 秒 |
| 总耗时 | 39.213 秒 | 27.497 秒 |
| 能否突破 GIL | 不能 | 能，每个进程有独立的 GIL |
| 内存 | 线程共享同一进程内存 | 进程间内存独立，创建时复制父进程数据 |

综上所述，多进程可以突破 GIL 的限制，充分利用 CPU 的多核特性，这一点对计算密集型任务相当重要。常见的计算密集型任务包括科学计算、图像处理、音视频编解码等；如果这些任务本身可以并行，使用多进程通常是更好的选择。

---

### 三、进程间通信

#### 3.1 一个「看起来没毛病」的错误写法

先给大家一个任务：启动两个进程，一个输出「Ping」，一个输出「Pong」，两者输出的「Ping」和「Pong」加起来一共 50 个时结束程序。听起来非常简单，但由于多个进程之间不能像多个线程那样直接通过共享内存交换数据，下面这段代码达不到想要的结果。

::: details 代码：错误的 Ping / Pong 计数（共享变量失效）

```python
from multiprocessing import Process
from time import sleep

counter = 0


def sub_task(string):
    global counter
    while counter < 50:
        print(string, end='', flush=True)
        counter += 1
        sleep(0.01)

        
def main():
    Process(target=sub_task, args=('Ping', )).start()
    Process(target=sub_task, args=('Pong', )).start()


if __name__ == '__main__':
    main()
```
:::

代码看起来没毛病，但最后的结果是「Ping」和「Pong」各输出了 50 个。再次提醒：创建进程时，子进程会复制父进程及其所有数据结构，每个子进程都有自己独立的内存空间。这意味着两个子进程中各有一个 `counter` 变量，它们都会从 `0` 加到 `50`，结果就可想而知了。

#### 3.2 用 Queue 实现通信

比较简单的解决办法是使用 `multiprocessing` 模块中的 `Queue` 类。它是可以被多个进程共享的队列，底层通过操作系统提供的管道和信号量（semaphore）机制来实现。

::: details 代码：用 Queue 让两个进程共享计数

```python
import time
from multiprocessing import Process, Queue


def sub_task(content, queue):
    counter = queue.get()
    while counter < 50:
        print(content, end='', flush=True)
        counter += 1
        queue.put(counter)
        time.sleep(0.01)
        counter = queue.get()


def main():
    queue = Queue()
    queue.put(0)
    p1 = Process(target=sub_task, args=('Ping', queue))
    p1.start()
    p2 = Process(target=sub_task, args=('Pong', queue))
    p2.start()
    while p1.is_alive() and p2.is_alive():
        pass
    queue.put(50)


if __name__ == '__main__':
    main()
```
:::

::: tip Queue.get 的阻塞行为
`multiprocessing.Queue` 对象的 `get` 方法默认在队列为空时是阻塞的，直到获取到数据才会返回。如果不希望它阻塞，或需要指定阻塞的超时时间，可以通过 `block` 和 `timeout` 参数进行设定。
:::

上面的代码通过 `Queue` 的 `get` 和 `put` 方法让三个进程（`p1`、`p2` 和主进程）实现了数据共享，这就是所谓的**进程间通信**。当从 `Queue` 中取出的值大于等于 50 时，`p1` 和 `p2` 就会跳出 `while` 循环、终止进程。代码中 `while p1.is_alive() and p2.is_alive(): pass` 这个循环用于等待 `p1` 和 `p2` 中的一个结束；此时主进程还需要向 `Queue` 中放置一个大于等于 50 的值，这样另一个尚未结束的进程也会因为读到这个值而终止。

进程间通信的方式还有很多，比如使用套接字也可以实现两个进程的通信，甚至这两个进程并不在同一台主机上，有兴趣的读者可以自行了解。

---

### 四、选择多线程还是多进程

除了上面用到的方式，在 Python 中还可以通过 `subprocess` 模块的 `call` 函数执行其他命令来创建子进程——相当于在我们的程序中调用其他程序，这里暂不探讨，有兴趣的读者可以自行研究。

对于 Python 开发者来说，以下情况需要考虑使用**多线程**：

1. 程序需要维护许多共享的状态（尤其是可变状态），Python 中的列表、字典、集合都是线程安全的（多个线程同时操作同一个列表、字典或集合，不会引发错误和数据问题），所以使用线程而不是进程维护共享状态的代价相对较小。
2. 程序会花费大量时间在 I/O 操作上，没有太多并行计算的需求且不需占用太多内存。

遇到下列情况时，则应该考虑使用**多进程**：

1. 程序执行计算密集型任务（如音视频编解码、数据压缩、科学计算等）。
2. 程序的输入可以并行地分成块，并且可以将运算结果合并。
3. 程序在内存使用方面没有任何限制且不强依赖于 I/O 操作（如读写文件、套接字等）。

::: note 「内置容器线程安全」是历史表述
原文把「列表、字典、集合都是线程安全的」作为优先选择线程的理由之一，这是早期教程里常见的说法，属于当时的背景信息。把它当作历史脉络看待即可；实际开发中，只要涉及多个线程对共享状态的读写，仍建议按上一篇演示的那样加锁保护。
:::

---

### 小结
这一篇把并发编程的另一半补齐了：

1. **多进程能突破 GIL**——每个进程有独立的解释器和 GIL，计算密集型任务靠它才能真正用上多核
2. **Process 与 Thread 用法相似**——`target`、`args`、`kwargs` 这套写法可以无缝迁移，优先考虑进程池
3. **进程间内存不共享**——创建子进程会复制父进程的数据结构，所以直接改全局变量无效
4. **Queue 是简单的 IPC 方案**——`get` / `put` 配合 `is_alive` 就能协调多个进程的进度
5. **按任务类型选方案**——I/O 密集型偏多线程或异步 I/O，计算密集型偏多进程

> 多线程共享一切，多进程隔离一切；并发编程的选择题，本质上就是在「共享的便利」和「隔离的安全」之间做权衡。

---

## 第三部分：协程与异步 I/O

### 一、基本概念

#### 1.1 阻塞与非阻塞

**阻塞**指程序未得到所需计算资源时被挂起的状态。程序在等待某个操作完成期间，自身无法继续处理其他事情，就称它在该操作上是阻塞的。阻塞随时可能发生，最典型的是 I/O 中断（网络 I/O、磁盘 I/O、用户输入等）、休眠操作、等待某个线程执行结束，甚至 CPU 切换上下文时程序也无法真正执行。

**非阻塞**则相反：程序在等待某操作的过程中自身不被阻塞，可以继续处理其他事情。非阻塞并不是在任何程序级别、任何情况下都存在的——仅当程序封装的级别可以囊括独立的子程序单元时，它才可能存在。显然，某个操作的阻塞会导致程序耗时和效率低下，所以我们希望把它变成非阻塞的。

#### 1.2 同步与异步

**同步**指不同程序单元为了完成某个任务，在执行过程中需要靠某种通信方式协调一致。例如前面给银行账户存钱的操作，代码用「锁」作为通信信号，让多个存钱操作强制排队顺序执行，这就是同步。

**异步**指不同程序单元在执行过程中无需通信协调也能完成一个任务。例如爬虫下载页面时，调度程序调用下载程序后即可调度其他任务，无需与该下载任务保持通信来协调行为；不同网页的下载、保存互不相关，也无需相互通知。很显然，异步操作的完成时刻和先后顺序并不能确定。

#### 1.3 两组概念的区别

很多人不太能准确把握这几个概念，简单总结如下：

| 概念组 | 关注点 | 表现出来的区别 |
| :--- | :--- | :--- |
| 同步 vs 异步 | **消息通信机制** | 「有序」和「无序」 |
| 阻塞 vs 非阻塞 | **程序在等待消息时的状态** | 等待期间能不能做点别的 |

如果想深入理解这些内容，推荐阅读经典著作[《UNIX网络编程》](https://item.jd.com/11880047.html)，这本书非常赞。

---

### 二、生成器和协程

前面说过，异步编程是一种「协作式并发」：通过多个子程序相互协作提升 CPU 利用率，减少程序在阻塞和等待中浪费的时间，最终达到并发效果。这些相互协作的子程序就称为**协程**，它是实现异步编程的关键。在介绍协程之前，先通过代码看看什么是生成器。

::: details 代码：生成斐波那契数列的生成器

```python
def fib(max_count):
    a, b = 0, 1
    for _ in range(max_count):
        a, b = b, a + b
        yield a
```
:::

上面编写了一个生成斐波那契数列的生成器。调用 `fib` 函数并不是执行函数体获得返回值，因为函数中有一个特殊的关键字 `yield`——它让 `fib` 跟普通函数区别开来：调用该函数会得到一个生成器对象。下面的代码可以验证这一点。

```python
gen_obj = fib(20)
print(gen_obj)
```

输出：

```text
<generator object fib at 0x106daee40>
```

可以用内置函数 `next` 从生成器对象中获取斐波那契数列的值，也可以用 `for-in` 循环遍历生成器能提供的所有值。

```python
for value in gen_obj:
    print(value)
```

**生成器经过预激活，就是一个协程**，它可以跟其他子程序协作。

::: details 代码：把生成器预激活为协程，实时计算平均值

```python
def calc_average():
    total, counter = 0, 0
    avg_value = None
    while True:
        curr_value = yield avg_value
        total += curr_value
        counter += 1
        avg_value = total / counter


def main():
    obj = calc_average()
    # 生成器预激活
    obj.send(None)
    for _ in range(5):
        print(obj.send(float(input())))


if __name__ == '__main__':
    main()
```
:::

`main` 函数首先通过生成器对象的 `send` 方法发送一个 `None` 值把它激活为协程，也可以通过 `next(obj)` 达到同样的效果。接下来，协程对象接收 `main` 发送的数据并产出（`yield`）数据的平均值。从这个例子就能看出两段子程序是怎么「协作」的。

---

### 三、异步函数

Python 3.5 引入了 `async` 和 `await` 两个元素，它们在 Python 3.7 中成为正式关键字。通过这两个关键字可以简化协程代码的编写，让多个子程序更轻松地协作起来。先看一段同步代码。

::: details 代码：同步阻塞版本，依次输出 1 到 9

```python
import time


def display(num):
    time.sleep(1)
    print(num)


def main():
    start = time.time()
    for i in range(1, 10):
        display(i)
    end = time.time()
    print(f'{end - start:.3f}秒')


if __name__ == '__main__':
    main()
```
:::

这段代码每次都会依次输出 `1` 到 `9`，每个间隔 1 秒，总共大约需要 9 秒多。它正是以**同步和阻塞**的方式执行的：同步可以从输出顺序看出来，阻塞则是指调用 `display` 发生休眠时，代码的其他部分都必须等待休眠结束才能继续。

接下来用异步的方式改写，让 `display` 以异步方式运转。

::: details 代码：async / await 异步版本

```python
import asyncio
import time


async def display(num):
    await asyncio.sleep(1)
    print(num)


def main():
    start = time.time()
    objs = [display(i) for i in range(1, 10)]
    loop = asyncio.get_event_loop()
    loop.run_until_complete(asyncio.wait(objs))
    loop.close()
    end = time.time()
    print(f'{end - start:.3f}秒')


if __name__ == '__main__':
    main()
```
:::

Python 中的 `asyncio` 模块提供了对异步 I/O 的支持。上面的代码在 `display` 函数前加上 `async` 关键字使其变成异步函数——调用异步函数不会执行函数体，而是获得一个协程对象；把 `time.sleep(1)` 改成 `await asyncio.sleep(1)`，后者不会让整个代码陷入阻塞，因为 `await` 操作会让其他协作的子程序获得 CPU 资源而得以运转。

为了让这些子程序协作起来，需要把它们放到一个**事件循环**（实现消息分派传递的系统）上：**当协程遭遇 I/O 操作阻塞时，就会到事件循环中监听 I/O 操作是否完成，并注册自身的上下文以及自身的唤醒函数（以便恢复执行），之后该协程就变为阻塞状态**。

代码中第 12 行创建了 9 个协程对象并放到列表里，第 13 行通过 `asyncio.get_event_loop` 获得系统的事件循环，第 14 行通过 `run_until_complete` 把协程对象挂载到事件循环上。执行这段代码会发现，9 个分别阻塞 1 秒的协程总共只阻塞了约 1 秒，因为**阻塞的协程对象会放弃对 CPU 的占有，而不是让 CPU 闲置**，这大大提升了 CPU 利用率。而且数字不是按 `1` 到 `9` 的顺序打印的，这正是异步执行的预期结果。

对于爬虫这样的 I/O 密集型任务，这种协作式并发在很多场景下比多线程更好，因为它减少了管理和维护多个线程以及线程切换带来的开销。

---

### 四、aiohttp 库

之前使用的 `requests` 三方库并不支持异步 I/O，如果希望用异步 I/O 加速爬虫代码，可以安装和使用 `aiohttp`。

```Bash
pip install aiohttp
```

下面的代码用 `aiohttp` 抓取 10 个网站的首页并解析出它们的标题。

::: details 代码：用 aiohttp 异步抓取 10 个网站首页标题

```python
import asyncio
import re

import aiohttp
from aiohttp import ClientSession

TITLE_PATTERN = re.compile(r'<title.*?>(.*?)</title>', re.DOTALL)


async def fetch_page_title(url):
    async with aiohttp.ClientSession(headers={
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/95.0.4638.69 Safari/537.36',
    }) as session:  # type: ClientSession
        async with session.get(url, ssl=False) as resp:
            if resp.status == 200:
                html_code = await resp.text()
                matcher = TITLE_PATTERN.search(html_code)
                title = matcher.group(1).strip()
                print(title)


def main():
    urls = [
        'https://www.python.org/',
        'https://www.jd.com/',
        'https://www.baidu.com/',
        'https://www.taobao.com/',
        'https://git-scm.com/',
        'https://www.sohu.com/',
        'https://gitee.com/',
        'https://www.amazon.com/',
        'https://www.usa.gov/',
        'https://www.nasa.gov/'
    ]
    objs = [fetch_page_title(url) for url in urls]
    loop = asyncio.get_event_loop()
    loop.run_until_complete(asyncio.wait(objs))
    loop.close()


if __name__ == '__main__':
    main()
```
:::

一次输出如下：

```text
京东(JD.COM)-正品低价、品质保障、配送及时、轻松购物！
搜狐
淘宝网 - 淘！我喜欢
百度一下，你就知道
Gitee - 基于 Git 的代码托管和研发协作平台
Git
NASA
Official Guide to Government Information and Services   &#124; USAGov
Amazon.com. Spend less. Smile more.
Welcome to Python.org
```

网站首页标题的输出顺序跟 URL 在列表中的顺序没有关系。代码第 11 到 13 行创建了 `ClientSession` 对象，通过它的 `get` 方法向指定 URL 发起请求，跟 `requests` 中的 `Session` 对象没有本质区别，唯一的区别是这里使用了**异步上下文**。第 16 行的 `await` 让因 I/O 操作阻塞的子程序放弃对 CPU 的占用，使其他子程序可以运转起来抓取页面。第 17、18 行使用正则表达式的捕获组操作解析网页标题。`fetch_page_title` 是被 `async` 修饰的异步函数，调用它会获得协程对象；后面的代码和之前的例子没有区别。

::: tip 动手对比
可以把 `aiohttp` 换回 `requests`，看看既不用异步 I/O 也不使用多线程时，代码会有什么不同。通过这样的对比，能更深刻地理解前面强调的几个概念：同步和异步、阻塞和非阻塞。
:::

---

### 小结
这一篇走完了从概念到实践的完整路线：

1. **同步/异步看通信机制，阻塞/非阻塞看等待状态**——两组概念互不隶属，别混着用
2. **生成器加预激活就是协程**——`yield` 既能产出值，也能接收数据，这是协作的基础
3. **async / await 简化协程写法**——调用异步函数得到协程对象，而不是立即执行
4. **事件循环是异步调度的核心**——协程遇到 I/O 阻塞就让出 CPU，完成后再被唤醒
5. **I/O 密集型场景优先异步 I/O**——`aiohttp` 用更少资源换来和高并发多线程相当的速度

> 异步的精髓不是「跑得更快」，而是「等待的时候别闲着」。

---

## 第四部分：爬虫中的并发实战

### 一、案例背景：找到数据接口

「360图片」网站的页面使用了 [Ajax](https://developer.mozilla.org/zh-CN/docs/Web/Guide/AJAX) 技术，这是很多网站都会用到的异步加载数据和局部刷新页面的技术。简单地说，页面上的图片都是通过 JavaScript 代码异步获取 JSON 数据并动态渲染生成的，而且整个页面还使用了瀑布式加载——一边向下滚动，一边加载更多图片。

在浏览器的「开发者工具」中可以找到提供动态内容的数据接口，我们需要的图片信息就在服务器返回的 JSON 数据中。

> 说明：原文此处配有示意图（20211205221352.png），展示在浏览器「开发者工具」中找到的 360 图片动态内容数据接口，以及服务器返回的 JSON 数据里包含的图片信息。

例如，要获取「美女」频道的图片，可以请求如下所示的 URL。其中参数 `ch` 表示请求的频道，`=` 后面的参数值 `beauty` 代表「美女」频道；参数 `sn` 相当于页码，`0` 表示第一页（共 30 张图片），`30` 表示第二页，`60` 表示第三页，以此类推。

```text
https://image.so.com/zjl?ch=beauty&sn=0
```

下面就用三个版本下载「美女」频道共 90 张图片。

---

### 二、单线程版本

先看最朴素的单线程写法。

::: details 代码：example04.py —— 单线程版本爬虫

```python
"""
example04.py - 单线程版本爬虫
"""
import os

import requests


def download_picture(url):
    filename = url[url.rfind('/') + 1:]
    resp = requests.get(url)
    if resp.status_code == 200:
        with open(f'images/beauty/{filename}', 'wb') as file:
            file.write(resp.content)


def main():
    if not os.path.exists('images/beauty'):
        os.makedirs('images/beauty')
    for page in range(3):
        resp = requests.get(f'https://image.so.com/zjl?ch=beauty&sn={page * 30}')
        if resp.status_code == 200:
            pic_dict_list = resp.json()['list']
            for pic_dict in pic_dict_list:
                download_picture(pic_dict['qhimg_url'])

if __name__ == '__main__':
    main()
```
:::

在 macOS 或 Linux 系统上，可以用 `time` 命令了解代码的执行时间以及 CPU 利用率。

```Bash
time python3 example04.py 
```

下面是单线程爬虫在作者电脑上执行的结果。

```text
python3 example04.py  2.36s user 0.39s system 12% cpu 21.578 total
```

这里只需要关注两个数字：总耗时 `21.578` 秒，CPU 利用率 `12%`。

---

### 三、多线程版本

使用之前讲过的线程池技术，把上面的代码改成多线程版本。

::: details 代码：example05.py —— 多线程版本爬虫

```python
"""
example05.py - 多线程版本爬虫
"""
import os
from concurrent.futures import ThreadPoolExecutor

import requests


def download_picture(url):
    filename = url[url.rfind('/') + 1:]
    resp = requests.get(url)
    if resp.status_code == 200:
        with open(f'images/beauty/{filename}', 'wb') as file:
            file.write(resp.content)


def main():
    if not os.path.exists('images/beauty'):
        os.makedirs('images/beauty')
    with ThreadPoolExecutor(max_workers=16) as pool:
        for page in range(3):
            resp = requests.get(f'https://image.so.com/zjl?ch=beauty&sn={page * 30}')
            if resp.status_code == 200:
                pic_dict_list = resp.json()['list']
                for pic_dict in pic_dict_list:
                    pool.submit(download_picture, pic_dict['qhimg_url'])


if __name__ == '__main__':
    main()
```
:::

执行如下所示的命令。

```Bash
time python3 example05.py
```

代码的执行结果如下：

```text
python3 example05.py  2.65s user 0.40s system 95% cpu 3.193 total
```

---

### 四、异步 I/O 版本

最后用 `aiohttp` 改成异步 I/O 版本。为了以异步 I/O 的方式实现网络资源获取和写文件操作，需要先安装三方库 `aiohttp` 和 `aiofile`。

```Bash
pip install aiohttp aiofile
```

`aiohttp` 的用法之前已经做过简要介绍；`aiofile` 模块中的 `async_open` 函数跟 Python 内置的 `open` 用法大致相同，只不过它支持异步操作。下面是异步 I/O 版本的爬虫代码。

::: details 代码：example06.py —— 异步 I/O 版本爬虫

```python
"""
example06.py - 异步I/O版本爬虫
"""
import asyncio
import json
import os

import aiofile
import aiohttp


async def download_picture(session, url):
    filename = url[url.rfind('/') + 1:]
    async with session.get(url, ssl=False) as resp:
        if resp.status == 200:
            data = await resp.read()
            async with aiofile.async_open(f'images/beauty/{filename}', 'wb') as file:
                await file.write(data)


async def fetch_json():
    async with aiohttp.ClientSession() as session:
        for page in range(3):
            async with session.get(
                url=f'https://image.so.com/zjl?ch=beauty&sn={page * 30}',
                ssl=False
            ) as resp:
                if resp.status == 200:
                    json_str = await resp.text()
                    result = json.loads(json_str)
                    for pic_dict in result['list']:
                        await download_picture(session, pic_dict['qhimg_url'])


def main():
    if not os.path.exists('images/beauty'):
        os.makedirs('images/beauty')
    loop = asyncio.get_event_loop()
    loop.run_until_complete(fetch_json())
    loop.close()


if __name__ == '__main__':
    main()
```
:::

执行如下所示的命令。

```Bash
time python3 example06.py
```

代码的执行结果如下：

```text
python3 example06.py  0.82s user 0.21s system 27% cpu 3.782 total
```

---

### 五、三种方案的对比与总结

把三段代码的 `time` 结果放在一起看：

| 方案 | 总耗时 | CPU 利用率 | 用户态 CPU 时间 |
| :--- | :--- | :--- | :--- |
| 单线程 | 21.578 秒 | 12% | 2.36 秒 |
| 多线程（16 线程池） | 3.193 秒 | 95% | 2.65 秒 |
| 异步 I/O（aiohttp + aiofile） | 3.782 秒 | 27% | 0.82 秒 |

可以得出结论：**多线程和异步 I/O 都能改善爬虫程序的性能**，因为不用把时间浪费在 I/O 操作造成的等待和阻塞上。单线程代码的 CPU 利用率仅为 12%，多线程版本则高达 95%；单线程版本约执行 21 秒，多线程和异步 I/O 版本都只用了约 3 秒。

另外，在运行时间差别不大的情况下，多线程代码比异步 I/O 代码耗费了更多 CPU 资源，这是因为多线程的调度和切换本身也需要花费 CPU 时间。至此，三种方式在 I/O 密集型任务上的优劣已经一目了然——当然这只是作者电脑上的结果。如果网络状况不理想或目标网站响应很慢，多线程和异步 I/O 的优势会更加明显，有兴趣的读者可以自行试验。

---

### 小结
这一篇把前面几篇的并发知识落到了一个真实场景里：

1. **先找对数据接口**——Ajax 页面的图片藏在 JSON 数据里，动态内容要从「开发者工具」里找
2. **单线程是基线**——21 秒、12% 的 CPU 利用率说明大部分时间都耗在 I/O 等待上
3. **多线程用调度换时间**——线程池把耗时压到约 3 秒，但线程切换也吃掉更多 CPU
4. **异步 I/O 用协作换效率**——与多线程速度接近，用户态 CPU 时间更少
5. **I/O 密集型任务别只盯着 CPU 利用率**——让等待时间变短，比让 CPU 满载更有意义

> 爬虫提速的关键，不是让 CPU 更忙，而是别让它在网络请求上空等。
