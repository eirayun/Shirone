---
title: 玩转 Linux 操作系统
published: 2026-09-10
description: "从操作系统发展史讲到 Shell 编程，把 Linux 常用命令、系统管理、网络与进程诊断知识整理成一篇可随时翻阅的长文速查手册。"
category: 教程
tags: [Linux, 操作系统, Shell]
series: "python-100-days"
seriesOrder: 21

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

这是《Python 100 天》Day 31～35 的学习笔记整理。五天的内容围绕一个主题展开：把 Linux 从「会敲几条命令」讲到「能管理一台服务器」。

原文是一份命令手册式的素材，密密麻麻的开关参数和输出示例堆在一起。这里把它重新组织成一篇可以当作**速查手册**来读的长文：知识点按主题分层，命令用表格速查，长输出放进折叠块，需要时展开，不需要时不影响阅读节奏。

::: note 版本与历史背景
本文的命令讲解基于 CentOS 发行版，原作者使用的是 CentOS Linux release 7.6.1810。这是**历史背景**——CentOS 7 已于 2024 年停止维护，文中的软件版本号（如 Python 3.6.5、Redis 3.2.12、MongoDB 3.6.5、MySQL 5.7）也都是当时的版本。不同 Linux 发行版在 Shell 命令和工具程序上会有一些差别，但这些差别通常很小，命令思路是通用的。
:::

---

### 一、操作系统发展史

只有硬件没有软件的计算机系统被称为「裸机」，我们很难用裸机完成日常的存储和运算，所以必须用特定的软件来控制硬件。最靠近硬件的软件是系统软件，其中最重要的就是**操作系统**——控制和管理整个计算机硬件与软件资源、实现资源分配和任务调配、为系统用户及其他软件提供接口和环境的程序集合。

#### 1.1 没有操作系统（手工操作）

在计算机诞生之初，人们先把程序纸带（或卡片）装上计算机，启动输入机把程序送入，再通过控制台开关启动运行。程序执行完毕，打印机输出结果，用户卸下纸带走人，下一个用户重复同样的步骤。整个过程中用户独占机器，CPU 等待手工操作，资源利用率极低。

#### 1.2 批处理系统

先启动计算机上的一个监督程序，在它的控制下，计算机能够自动、成批地处理一个或多个用户的作业。完成一批后，监督程序又从输入机读取作业存入磁带机，重复处理。监督程序不停处理各个作业，实现了作业的自动转接，减少了作业建立时间和手工操作时间，提高了资源利用率。批处理系统又可细分为**单道批处理、多道批处理、联机批处理和脱机批处理**四种。

#### 1.3 分时系统和实时系统

**分时系统**把处理器的运行时间分成很短的时间片，按时间片轮流把处理机分配给各联机作业。若某个作业在分配给它的时间片内不能完成计算，就暂时中断，把处理机让给另一作业，等待下一轮调度再继续。由于计算机速度很快，作业轮转得很快，每个用户都感觉自己独占了一台计算机，并可通过自己的终端向系统发出操作控制命令，在充分的人机交互下完成作业。为了解决分时系统不能及时响应用户指令的情况，又出现了能在严格时间范围内完成事件处理、及时响应随机外部事件的**实时系统**。

#### 1.4 通用操作系统

通用操作系统的演进脉络，可以用下面这条时间线串起来：

1. **1960s**：IBM 的 System/360 系列机器有了统一的操作系统 OS/360。
2. **1965 年**：AT&T 的贝尔实验室加入 GE 和 MIT 的合作计划，开始开发 MULTICS。
3. **1969 年**：MULTICS 项目失败，Ken Thompson 赋闲在家，为了玩「Space Travel」游戏，用汇编语言在当时已被淘汰的 PDP-7 上开发了 Unics。

   ::: note 一段逸事
   很难想象，Unix 这么伟大的操作系统，居然是一个赋闲在家的程序员（关键是老婆回娘家还带上了孩子）在一台被淘汰的设备上为了玩游戏开发出来的。
   :::

4. **1970～1971 年**：Ken Thompson 和 Dennis Ritchie 用 B 语言在 PDP-11 上重写了 Unics，并在 Brian Kernighan 的建议下将其更名为 Unix。

   ![Ken Thompson 与 Dennis Ritchie](/images/posts/linux-2/ken-and-dennis-pdp-11.png)

5. **1972～1973 年**：Dennis Ritchie 发明了 C 语言来取代可移植性较差的 B 语言，并开启了用 C 语言重写 Unix 的工作。
6. **1974 年**：Unix 推出里程碑意义的第 5 版，几乎完全用 C 语言实现。
7. **1979 年**：从 Unix 第 7 版开始，AT&T 发布新的使用条款，将 Unix 私有化。
8. **1987 年**：Andrew S. Tanenbaum 教授为了在课堂上为学生讲解操作系统运作的细节，决定在不使用任何 AT&T 源代码的前提下，自行开发与 Unix 兼容的操作系统以避免版权争议，该系统被命名为 Minix。

   ![Andrew S. Tanenbaum](/images/posts/linux-2/andrew.jpg)

9. **1991 年**：Linus Torvalds 就读于芬兰赫尔辛基大学期间，尝试在 Minix 上做开发，但 Minix 仅用于教学、功能并不强大。为了方便在学校新闻组和邮件系统中读写和下载文件，Linus 编写了磁盘驱动程序和文件系统，这些东西形成了 Linux 内核的雏形。

   ![Linus Torvalds](/images/posts/linux-2/linus.png)

Unix 操作系统家族的图谱如下，可以看到今天很多系统都同出一源：

![Unix 操作系统家族图谱](/images/posts/linux-2/history-of-unix.png)

---

### 二、Linux 概述

Linux 是一个通用操作系统。操作系统要负责任务调度、内存分配、外围设备 I/O 等操作，通常由**内核**（运行其他程序、管理磁盘和打印机等硬件设备的核心程序）和**系统程序**（设备驱动、底层库、shell、服务程序等）两部分组成。

Linux 内核由芬兰人 Linus Torvalds 开发，于 1991 年 9 月发布。而 Linux 操作系统作为 Internet 时代的产物，由全世界许多开发者共同合作开发，是一个**自由**的操作系统。注意「自由」和「免费」并不是同一个概念，二者的差别可以参考 [Debian 自由软件定义](https://www.debian.org/intro/free)。

---

### 三、Linux 系统优点

1. 通用操作系统，不跟特定的硬件绑定。
2. 用 C 语言编写，可移植性强，有内核编程接口。
3. 支持多用户和多任务，支持安全的分层文件系统。
4. 大量的实用程序，完善的网络功能以及强大的支持文档。
5. 可靠的安全性和良好的稳定性，对开发者更友好。

---

### 四、Linux 系统发行版本

常见的发行版包括 [Redhat](https://www.redhat.com/en)、[Ubuntu](https://www.ubuntu.com/)、[CentOS](https://www.centos.org/)、[Fedora](https://getfedora.org/)、[Debian](https://www.debian.org/) 和 [openSUSE](https://www.opensuse.org/)。本文的演示环境是 CentOS，它的命令在其他发行版上大多通用。

---

### 五、基础命令

Linux 命令通常遵循如下格式：

```Shell
命令名称 [命名参数] [命令对象]
```

下面这些是日常使用频率最高的基础命令。

**1. 获取登录信息：`w` / `who` / `last` / `lastb`**

`w` 显示当前登录用户及他们正在做什么，`who` 列出当前登录会话，`last` / `lastb` 分别查看成功和失败的登录历史。

::: details 登录信息命令输出示例

```Shell
[root ~]# w
 23:31:16 up 12:16,  2 users,  load average: 0.00, 0.01, 0.05
USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT
root     pts/0    182.139.66.250   23:03    4.00s  0.02s  0.00s w
jackfrue pts/1    182.139.66.250   23:26    3:56   0.00s  0.00s -bash
[root ~]# who
root     pts/0        2018-04-12 23:03 (182.139.66.250)
jackfrued pts/1        2018-04-12 23:26 (182.139.66.250)
[root ~]# who am i
root     pts/0        2018-04-12 23:03 (182.139.66.250)
[root ~]# who mom likes
root     pts/0        2018-04-12 23:03 (182.139.66.250)
[root ~]# last
root     pts/0        117.136.63.184   Sun May 26 18:57   still logged in
reboot   system boot  3.10.0-957.10.1. Mon May 27 02:52 - 19:10  (-7:-42)
root     pts/4        117.136.63.184   Sun May 26 18:51 - crash  (08:01)
...
```
:::

**2. 查看自己使用的 Shell：`ps`**

Shell 也被称为「壳」或「壳程序」，是用户与操作系统内核交流的翻译官，简单说就是人与计算机交互的界面和接口。目前很多 Linux 系统默认的 Shell 都是 bash（**B**ourne **A**gain **SH**ell），因为它可以用 Tab 键进行命令和路径补全、保存历史命令、方便地配置环境变量以及执行批处理操作。

::: details ps 查看当前 Shell

```Shell
[root ~]# ps
  PID TTY          TIME CMD
 3531 pts/0    00:00:00 bash
 3553 pts/0    00:00:00 ps
```
:::

**3. 查看命令的说明和位置：`whatis` / `which` / `whereis`**

`whatis` 给出命令的一句话说明，`whereis` 显示命令程序、源码和帮助手册的位置，`which` 只显示命令程序的路径。

::: details 三个命令的区别

```Shell
[root ~]# whatis ps
ps (1)        - report a snapshot of the current processes.
[root ~]# whatis python
python (1)    - an interpreted, interactive, object-oriented programming language
[root ~]# whereis ps
ps: /usr/bin/ps /usr/share/man/man1/ps.1.gz
[root ~]# whereis python
python: /usr/bin/python /usr/bin/python2.7 /usr/lib/python2.7 ...
[root ~]# which ps
/usr/bin/ps
[root ~]# which python
/usr/bin/python
```
:::

**4. 清除屏幕：`clear`**

**5. 查看帮助文档：`man` / `info` / `--help` / `apropos`**

::: details 帮助文档示例

```Shell
[root ~]# ps --help
Usage:
 ps [options]
 Try 'ps --help <simple|list|output|threads|misc|all>'
 ...
[root ~]# man ps
PS(1)                                User Commands                                PS(1)
NAME
       ps - report a snapshot of the current processes.
SYNOPSIS
       ps [options]
DESCRIPTION
...
```
:::

**6. 查看系统和主机名：`uname` / `hostname`**

::: details 系统与主机信息

```Shell
[root ~]# uname
Linux
[root ~]# hostname
izwz97tbgo9lkabnat2lo8z
[root ~]# cat /etc/centos-release
CentOS Linux release 7.6.1810 (Core)
```
:::

::: note 关于这几个命令
`cat` 是连接文件内容并打印到标准输出的命令，后面会讲到；`/etc` 是 Linux 上一个非常重要的目录，保存了很多配置文件；`centos-release` 是该目录下的文件，因为原作者使用的是 CentOS 7.6（历史背景），所以会有这样一个文件。
:::

**7. 时间和日期：`date` / `cal`**

::: details date 与 cal 示例

```Shell
[root ~]# date
Wed Jun 20 12:53:19 CST 2018
[root ~]# cal
      June 2018
Su Mo Tu We Th Fr Sa
              1  2
 3  4  5  6  7  8  9
10 11 12 13 14 15 16
...
[root ~]# cal 5 2017
      May 2017
Su Mo Tu We Th Fr Sa
      1  2  3  4  5  6
...
```
:::

**8. 重启和关机：`reboot` / `shutdown`**

`shutdown -h +5` 表示 5 分钟后关机，`shutdown -r 23:58` 表示在 23:58 重启，`shutdown -c` 取消计划。

::: details shutdown 示例

```Shell
[root ~]# shutdown -h +5
Shutdown scheduled for Sun 2019-05-26 19:34:27 CST, use 'shutdown -c' to cancel.
Broadcast message from root (Sun 2019-05-26 19:29:27 CST):
The system is going down for power-off at Sun 2019-05-26 19:34:27 CST!
[root ~]# shutdown -c
The system shutdown has been cancelled at Sun 2019-05-26 19:31:22 CST!
[root ~]# shutdown -r 23:58
Shutdown scheduled for Sun 2019-05-26 23:58:00 CST, use 'shutdown -c' to cancel.
[root ~]# shutdown -c
```
:::

::: note 关于 shutdown
执行 `shutdown` 时会向登录系统的用户发出警告，可以在命令后面跟上警告消息来替换默认警告消息，也可以在 `-h` 参数后通过 `now` 表示立刻关机。
:::

::: caution 关机影响在线服务
`shutdown`、`reboot` 会中断系统上所有正在运行的服务。在生产环境中执行前，务必先确认没有正在处理的关键业务。
:::

**9. 退出登录：`exit` / `logout`**

**10. 查看历史命令：`history`**

输入 `history` 查看历史命令后，可以用 `!历史命令编号` 重新执行该命令；通过 `history -c` 可以清除历史命令。

::: details history 示例

```Shell
[root ~]# history
...
452  ls
453  cd Python-3.6.5/
454  clear
455  history
[root ~]# !454
```
:::

---

### 六、实用程序

#### 6.1 文件和文件夹操作

这一组是最高频的命令，先给一张速查表：

| 命令 | 作用 |
| :--- | :--- |
| `mkdir` / `rmdir` | 创建 / 删除空目录（`mkdir -p` 可递归创建多级目录） |
| `touch` | 创建空白文件，或修改文件时间 |
| `rm` | 删除文件（`-i` 交互 / `-r` 递归 / `-f` 强制） |
| `cd` / `pwd` | 切换 / 查看当前工作目录 |
| `ls` | 查看目录内容 |
| `cat` / `tac` / `head` / `tail` / `more` / `less` / `rev` / `od` | 查看文件内容 |
| `cp` / `mv` | 拷贝 / 移动文件 |
| `rename` | 批量重命名 |
| `find` / `grep` | 查找文件 / 查找内容 |
| `ln` / `readlink` | 创建 / 查看链接 |
| `gzip` / `gunzip` / `xz` | 压缩 / 解压缩 |
| `tar` | 归档 / 解归档 |
| `xargs` | 将标准输入转成命令行参数 |
| `basename` / `dirname` | 显示路径中的文件名 / 目录名 |

`touch` 除了创建空白文件，还可以修改文件时间。Linux 下一个文件有三种时间：

| 时间 | 含义 |
| :--- | :--- |
| `mtime` | 更改内容的时间 |
| `ctime` | 更改权限的时间 |
| `atime` | 最后访问时间 |

`rm` 的几个重要参数：

| 参数 | 含义 |
| :--- | :--- |
| `-i` | 交互式删除，每个删除项都会询问 |
| `-r` | 删除目录并递归删除其中的文件和目录 |
| `-f` | 强制删除，忽略不存在的文件，没有任何提示 |

::: details 目录与文件的基本操作

```Shell
[root ~]# mkdir abc
[root ~]# mkdir -p xyz/abc
[root ~]# rmdir abc
[root ~]# touch readme.txt
[root ~]# touch error.txt
[root ~]# rm error.txt
rm: remove regular empty file 'error.txt'? y
[root ~]# rm -rf xyz
```
:::

::: caution `rm -rf` 非常危险
`rm -rf` 会**无提示地递归强制删除**整个目录，且 Linux 下删除通常无法撤销。执行前务必确认路径完全正确，切勿对 `/`、`~`、`*` 等宽泛路径使用。上面 Shell 编程示例中出现的 `rm -rf $dir` 同样要格外小心。
:::

::: note 关于 cd 的路径
`cd` 后面可以跟相对路径（以当前路径为参照）或绝对路径（以 `/` 开头）来切换目录，也可以用 `cd ..` 返回上一级目录。想一想：如果要返回上上一级目录，应该给 `cd` 加上什么参数？答案是 `cd ../..`。
:::

`ls` 的常用选项：

| 选项 | 作用 |
| :--- | :--- |
| `-l` | 以长格式查看文件和目录 |
| `-a` | 显示以点开头的文件和目录（隐藏文件） |
| `-R` | 遇到目录递归展开 |
| `-d` | 只列出目录，不列出其他内容 |
| `-S` / `-t` | 按大小 / 时间排序 |

::: details 查看文件内容（含 wget 下载）

```Shell
[root ~]# wget http://www.sohu.com/ -O sohu.html
...
HTTP request sent, awaiting response... 200 OK
Length: 212527 (208K) [text/html]
100%[==================================================>] 212,527 --.-K/s in 0.03s
[root ~]# cat sohu.html
...
[root ~]# head -10 sohu.html
<!DOCTYPE html>
<html>
<head>
<title>搜狐</title>
...
[root ~]# tail -2 sohu.html
</body>
</html>
[root ~]# less sohu.html
...
[root ~]# cat -n sohu.html | more
...
```
:::

::: note 关于 wget
上面用到了 `wget`，它是一个网络下载器程序，可以从指定的 URL 下载资源。后文网络管理部分还会专门介绍它。
:::

::: details 拷贝、移动与重命名

```Shell
[root ~]# mkdir backup
[root ~]# cp sohu.html backup/
[root ~]# cd backup
[root backup]# ls
sohu.html
[root backup]# mv sohu.html sohu_index.html
[root backup]# ls
sohu_index.html
[root@iZwz97tbgo9lkabnat2lo8Z ~]# rename .htm .html *.htm
```
:::

::: details find 与 grep 查找

```Shell
[root ~]# find / -name "*.html"
/root/sohu.html
/root/backup/sohu_index.html
[root ~]# find . -atime 7 -type f -print
[root ~]# find . -type f -size +2k
[root ~]# find . -type f -name "*.swp" -delete
[root ~]# grep "<script>" sohu.html -n
20:<script>
[root ~]# grep -E \<\/?script.*\> sohu.html -n
20:<script>
22:</script>
...
```
:::

::: note 关于 grep 的正则
`grep` 在搜索字符串时可以使用正则表达式。如果需要使用扩展正则表达式，可以用 `grep -E` 或者直接改用 `egrep`。
:::

::: details 链接：ln 与 readlink

```Shell
[root ~]# ls -l sohu.html
-rw-r--r-- 1 root root 212131 Jun 20 19:15 sohu.html
[root ~]# ln /root/sohu.html /root/backup/sohu_backup
[root ~]# ls -l sohu.html
-rw-r--r-- 2 root root 212131 Jun 20 19:15 sohu.html
[root ~]# ln -s /etc/centos-release sysinfo
[root ~]# ls -l sysinfo
lrwxrwxrwx 1 root root 19 Jun 20 19:21 sysinfo -> /etc/centos-release
[root ~]# cat sysinfo
CentOS Linux release 7.4.1708 (Core)
```
:::

::: note 硬链接与软链接
链接分为**硬链接**和**软链接（符号链接）**。硬链接可以认为是指向文件数据的指针，就像 Python 中对象的引用计数：每添加一个硬链接，链接数就增加 1，只有当链接数为 0 时，文件占用的存储空间才可能被覆盖。平常删除文件其实并没有删除硬盘上的数据，只是删除了一个指针，所以「文件粉碎机」类软件会在存储区域填入数据来保证文件无法恢复。软链接类似 Windows 下的快捷方式，当原文件被删除时，软链接也就失效了。
:::

::: details 压缩、解压与归档

```Shell
[root ~]# wget http://download.redis.io/releases/redis-4.0.10.tar.gz
...
Length: 1738465 (1.7M) [application/x-gzip]
100%[==================================================>] 1,738,465 70.1KB/s in 74s
[root ~]# gunzip redis-4.0.10.tar.gz
[root ~]# ls redis*
redis-4.0.10.tar
[root ~]# tar -xvf redis-4.0.10.tar
redis-4.0.10/
redis-4.0.10/.gitignore
redis-4.0.10/README.md
...
```
:::

::: note 关于 tar 的参数
归档（创建归档）和解归档都使用 `tar` 命令。创建归档通常需要 `-cvf`：`c` 表示创建（create），`v` 表示显示详情（verbose），`f` 表示指定归档文件（file）。解归档用 `-xvf`：`x` 表示抽取（extract），其余两个参数含义相同。
:::

::: details xargs：把标准输入转成命令行参数

```Shell
# 查找当前路径下的 html 文件，并作为参数传给 rm 删除
[root ~]# find . -type f -name "*.html" | xargs rm -f
# 把 a.txt 中的多行内容变成一行，输出到 b.txt
[root ~]# xargs < a.txt > b.txt
```
:::

::: note 关于 xargs
`xargs` 常在管道（进程间通信的一种方式）和重定向（重新指定输入输出位置）操作中用到，后文会专门讲管道和重定向。与它配套的还有 `basename` / `dirname`，用于显示路径中的文件名和目录名。
:::

最后是一些处理文本的小工具：

| 工具 | 作用 |
| :--- | :--- |
| `sort` | 对内容排序 |
| `uniq` | 去掉相邻重复内容 |
| `tr` | 替换指定内容为新内容 |
| `cut` / `paste` | 剪切 / 粘贴内容 |
| `split` | 拆分文件 |
| `file` | 判断文件类型 |
| `wc` | 统计文件行数、单词数、字节数 |
| `iconv` | 编码转换 |

::: details 小工具组合示例

```Shell
[root ~]# cat foo.txt
grape
apple
pitaya
[root ~]# cat bar.txt
100
200
300
400
[root ~]# paste foo.txt bar.txt
grape   100
apple   200
pitaya  300
        400
[root ~]# paste foo.txt bar.txt > hello.txt
[root ~]# cut -b 4-8 hello.txt
pe      10
le      20
aya     3
0
[root ~]# cat hello.txt | tr '\t' ','
grape,100
apple,200
pitaya,300
,400
[root ~]# split -l 100 sohu.html hello
[root ~]# file bd_logo1.png
bd_logo1.png: PNG image data, 540 x 258, 8-bit colormap, non-interlaced
[root ~]# wc sohu.html
  2979   6355 212527 sohu.html
[root ~]# wc -l sohu.html
2979 sohu.html
[root ~]# iconv -f gb2312 -t utf-8 qq.html
```
:::

#### 6.2 管道和重定向

管道用 `|` 表示，重定向则有输出、输入、错误等多个方向：

| 符号 | 作用 |
| :--- | :--- |
| `\|` | 管道：把前一个命令的输出作为后一个命令的输入 |
| `>` | 覆盖式输出重定向 |
| `>>` | 追加式输出重定向 |
| `2>` | 错误重定向 |
| `<` | 输入重定向 |
| `tee -a` | 一边在终端显示，一边追加写入文件 |

::: details 管道与重定向示例

```Shell
# 管道：统计当前目录下文件个数
[root ~]# find ./ | wc -l
6152
# 管道：给目录每一项加编号
[root ~]# ls | cat -n
     1  dump.rdb
     2  mongodb-3.6.5
     3  Python-3.6.5
     4  redis-3.2.11
     5  redis.conf
# 管道：找出包含 AAA 但不包含 BBB 的记录总数
[root ~]# cat record.log | grep AAA | grep -v BBB | wc -l
# 输出重定向：排序去重后写入文件
[root ~]# cat readme.txt | sort | uniq > result.txt
# 输入重定向：把文件内容作为 wall 的输入
[root ~]# echo 'hello, world!' > hello.txt
[root ~]# wall < hello.txt
Broadcast message from root (Wed Jun 20 19:43:05 2018):
hello, world!
[root ~]# echo 'I will show you some code.' >> hello.txt
# 多重定向：显示的同时追加写入
[root ~]# ls | tee -a ls.txt
```
:::

#### 6.3 别名

`alias` 可以给长命令起一个短名字，`unalias` 则取消别名。

::: details alias 与 unalias

```Shell
[root ~]# alias ll='ls -l'
[root ~]# alias frm='rm -rf'
[root ~]# ll
...
drwxr-xr-x  2 root       root   4096 Jun 20 12:52 abc
...
[root ~]# frm abc
[root ~]# unalias frm
[root ~]# frm sohu.html
-bash: frm: command not found
```
:::

::: caution 别把危险命令设成别名
上面的 `frm='rm -rf'` 只是原笔记的演示，千万不要把 `rm -rf` 这类破坏性命令设成随手可敲的短别名——一旦记错路径或敲错参数，后果无法挽回。
:::

#### 6.4 文本处理

`sed` 是字符流编辑器，用于操作、过滤和转换文本。假设有 `fruit.txt` 内容如下：

```Shell
1  banana
2  grape
3  apple
4  watermelon
5  orange
```

常用操作速查：

| 示例 | 作用 |
| :--- | :--- |
| `sed '2a pitaya' fruit.txt` | 在第 2 行后追加一行 |
| `sed '2i waxberry' fruit.txt` | 在第 2 行前插入一行 |
| `sed '3d' fruit.txt` | 删除第 3 行 |
| `sed '2,4d' fruit.txt` | 删除第 2～4 行 |
| `sed 's#a#@#' fruit.txt` | 把每行第一个 `a` 替换为 `@` |
| `sed 's#a#@#g' fruit.txt` | 全局替换所有 `a` 为 `@` |

::: details sed 操作示例

```Shell
[root ~]# sed '2a pitaya' fruit.txt
banana
grape
pitaya
apple
watermelon
orange
[root ~]# sed '2i waxberry' fruit.txt
banana
waxberry
grape
apple
watermelon
orange
[root ~]# sed '3d' fruit.txt
banana
grape
watermelon
orange
[root ~]# sed '2,4d' fruit.txt
banana
orange
[root ~]# sed 's#a#@#' fruit.txt
b@nana
gr@pe
@pple
w@termelon
or@nge
[root ~]# sed 's#a#@#g' fruit.txt
b@n@n@
gr@pe
@pple
w@termelon
or@nge
```
:::

::: warning sed 默认不修改源文件
上面这些命令并没有改变 `fruit.txt` 本身，而是把处理后的内容输出到终端。如果想保存回文件，需要用输出重定向（`>`）或 `sed -i`。
:::

`awk` 是一种模式匹配和处理语言，也是 Linux 下处理文本最为强大的工具，它的作者之一和现在的维护者正是前面提到过的 Brian Kernighan。假设有 `fruit2.txt`：

```Shell
1  banana      120
2  grape       500
3  apple       1230
4  watermelon  80
5  orange      400
```

| 示例 | 作用 |
| :--- | :--- |
| `awk 'NR==3' fruit2.txt` | 显示第 3 行 |
| `awk '{print $2}' fruit2.txt` | 显示第 2 列 |
| `awk '{print $NF}' fruit2.txt` | 显示最后一列 |
| `awk '{if($3 >= 300) {print $0}}' fruit2.txt` | 输出末尾数字 ≥ 300 的行 |

::: details awk 操作示例

```Shell
[root ~]# awk 'NR==3' fruit2.txt
3       apple       1230
[root ~]# awk '{print $2}' fruit2.txt
banana
grape
apple
watermelon
orange
[root ~]# awk '{print $NF}' fruit2.txt
120
500
1230
80
400
[root ~]# awk '{if($3 >= 300) {print $0}}' fruit2.txt
2       grape       500
3       apple       1230
5       orange      400
```
:::

上面展示的只是 `awk` 的冰山一角，更多内容留给读者在实践中探索。

---

### 七、用户管理

Linux 是多用户系统，用户与用户组的管理是运维的基本功。速查如下：

| 命令 | 作用 |
| :--- | :--- |
| `useradd` / `userdel` | 创建 / 删除用户（`-d` 指定主目录，`-g` 指定用户组） |
| `groupadd` / `groupdel` | 创建 / 删除用户组 |
| `passwd` | 修改密码 |
| `chpasswd` | 批量修改用户密码 |
| `chage` | 查看 / 修改密码有效期 |
| `su` | 切换用户 |
| `sudo` | 以管理员身份执行命令 |
| `visudo` | 编辑 sudoers 文件 |
| `id` | 显示用户与用户组的信息 |
| `write` / `wall` | 给其他用户发消息 / 广播消息 |
| `mesg` | 查看 / 设置是否接收其他用户发送的消息 |

`passwd` 的常用选项：

| 选项 | 作用 |
| :--- | :--- |
| `-l` / `-u` | 锁定 / 解锁用户 |
| `-d` | 清除用户密码 |
| `-e` | 设置密码立即过期，登录时强制要求修改 |
| `-i` | 设置密码过期多少天后禁用该用户 |

::: details 用户与用户组的创建、密码修改

```Shell
[root home]# useradd hellokitty
[root home]# userdel hellokitty
[root ~]# passwd hellokitty
New password:
Retype new password:
passwd: all authentication tokens updated successfully.
# 100 天后必须改密码，过期前 15 天通知，过期后 7 天禁用
[root ~]# chage -M 100 -W 15 -I 7 hellokitty
```
:::

::: note 用户组与 passwd 的细节
用户组主要是为了方便对一个组里的所有用户进行管理。输入密码和确认密码时没有回显，且必须一气呵成地输入完成（不能使用退格键），两次输入需要一致。使用 `passwd` 时如果不指定作用对象，表示修改当前用户的密码；如果想批量修改用户密码，可以用 `chpasswd` 命令。
:::

`su` 用于切换用户，`sudo` 则允许以管理员身份执行命令：

::: details su 与 sudo

```Shell
[root ~]# su hellokitty
[hellokitty root]$
[hellokitty ~]$ ls /root
ls: cannot open directory /root: Permission denied
[hellokitty ~]$ sudo ls /root
[sudo] password for hellokitty:
```
:::

::: note 关于 sudoers
如果希望用户能以管理员身份执行命令，该用户必须出现在 sudoers 名单中。sudoers 文件位于 `/etc` 目录下，可以使用 `visudo` 直接编辑（它使用的编辑器是 vi，后文会讲到）。文件中的部分内容如下：

```Shell
## Allow root to run any commands anywhere
root    ALL=(ALL)   ALL
## Allows members of the 'sys' group to run networking, software, ...
# %sys ALL = NETWORKING, SOFTWARE, SERVICES, STORAGE, DELEGATING, PROCESSES, LOCATE, DRIVERS
## Allows people in group wheel to run all commands
%wheel  ALL=(ALL)   ALL
## Same thing without a password
# %wheel    ALL=(ALL)   NOPASSWD: ALL
## Allows members of the users group to mount and unmount the cdrom as root
# %users  ALL=/sbin/mount /mnt/cdrom, /sbin/umount /mnt/cdrom
## Allows members of the users group to shutdown this system
# %users  localhost=/sbin/shutdown -h now
```
:::

::: details 用户间通信：write / wall / mesg

```Shell
# 发送方
[root ~]# write hellokitty
Dinner is on me.
Call me at 6pm.
# 接收方
[hellokitty ~]$
Message from root on pts/0 at 17:41 ...
Dinner is on me.
Call me at 6pm.
EOF
# 查看 / 设置是否接收消息
[hellokitty ~]$ mesg
is y
[hellokitty ~]$ mesg n
[hellokitty ~]$ mesg
is n
```
:::

其中 `wall` 是向所有登录用户广播消息，前面输入重定向的例子里已经用过。

---

### 八、文件系统

#### 8.1 文件和路径

1. **命名规则**：文件名最大长度与文件系统类型有关，一般不应超过 255 个字符。虽然绝大多数字符都能用于文件名，但最好使用英文大小写字母、数字、下划线、点。文件名中虽然可以使用空格，但应尽可能避免，否则需要用双引号包裹或通过 `\` 转义。
2. **扩展名**：Linux 下文件的扩展名是可选的，但有助于理解文件内容。有些应用程序依赖扩展名识别文件，但更多程序并不依赖——`file` 命令判断文件类型就不是依据扩展名。
3. **隐藏文件**：以点开头的文件是隐藏文件（不可见文件）。

#### 8.2 目录结构

Linux 采用分层的文件系统，主要目录及用途如下：

| 目录 | 用途 |
| :--- | :--- |
| `/bin` | 基本命令的二进制文件 |
| `/boot` | 引导加载程序的静态文件 |
| `/dev` | 设备文件 |
| **`/etc`** | 配置文件 |
| `/home` | 普通用户主目录的父目录 |
| `/lib` | 共享库文件 |
| `/lib64` | 共享 64 位库文件 |
| `/lost+found` | 存放未链接文件 |
| `/media` | 自动识别设备的挂载目录 |
| `/mnt` | 临时挂载文件系统的挂载点 |
| `/opt` | 可选插件软件包安装位置 |
| `/proc` | 内核和进程信息 |
| **`/root`** | 超级管理员用户主目录 |
| `/run` | 存放系统运行时需要的东西 |
| `/sbin` | 超级用户的二进制文件 |
| `/sys` | 设备的伪文件系统 |
| `/tmp` | 临时文件夹 |
| **`/usr`** | 用户应用目录 |
| `/var` | 变量数据目录 |

#### 8.3 访问权限

权限位是 Linux 安全模型的核心。长格式查看文件时，权限部分对应如下：

| 权限 | 字符 | 数值 |
| :--- | :--- | :--- |
| 读 | `r` | 4 |
| 写 | `w` | 2 |
| 执行 | `x` | 1 |
| 无权限 | `-` | 0 |

![文件权限位示意](/images/posts/linux-2/file-mode.png)

例如 `-rw-r--r--` 表示：所有者可读写（6 = 4+2），同组用户只读（4），其他用户只读（4），即数值 `644`。

**`chmod`** 用字符设定法或数字设定法改变文件模式比特；除了 `chmod`，还可以用 `umask` 设定新文件默认权限中要删除哪些权限。**`chown`** 改变文件所有者，**`chgrp`** 改变用户组。

::: details chmod / chown 示例

```Shell
[root ~]# ls -l
-rw-r--r--  1 root root 211878 Jun 19 16:06 sohu.html
[root ~]# chmod g+w,o+w sohu.html
[root ~]# ls -l
-rw-rw-rw-  1 root root 211878 Jun 19 16:06 sohu.html
[root ~]# chmod 644 sohu.html
[root ~]# ls -l
-rw-r--r--  1 root root 211878 Jun 19 16:06 sohu.html
[root ~]# chown hellokitty readme.txt
[root ~]# ls -l
-rw-r--r--  1 hellokitty root 54 Jun 20 10:06 readme.txt
```
:::

::: note 两种设定法
用 `chmod` 改变文件模式比特有两种方式：字符设定法（如 `g+w,o+w`）和数字设定法（如 `644`）。除此之外，`umask` 可以设定哪些权限将在新文件的默认权限中被删除。
:::

::: caution 不要滥用 777 权限
`chmod 777` 会让所有用户都获得读写执行权限，是常见的安全隐患。原文示例中的 `644` 和 `g+w,o+w` 才是更克制的做法；除非明确知道后果，否则不要给出远超需求的权限。
:::

#### 8.4 磁盘管理

| 命令 | 作用 |
| :--- | :--- |
| `df` | 列出文件系统的磁盘使用状况（`-h` 以人类可读单位显示） |
| `fdisk` | 磁盘分区表操作（`-l` 列出分区） |
| `parted` | 磁盘分区工具 |
| `mkfs` | 格式化文件系统（`-t` 指定类型、`-c` 检查损坏、`-v` 显示详情） |
| `fsck` | 文件系统检查 |
| `dd` | 转换或拷贝文件 |
| `mount` / `umount` | 挂载 / 卸载文件系统 |
| `mkswap` / `swapon` / `swapoff` | 创建 / 激活 / 关闭交换分区 |

::: details df 与 fdisk 示例

```Shell
[root ~]# df -h
Filesystem      Size  Used Avail Use% Mounted on
/dev/vda1        40G  5.0G   33G  14% /
devtmpfs        486M     0  486M   0% /dev
tmpfs           497M     0  497M   0% /dev/shm
[root ~]# fdisk -l
Disk /dev/vda: 42.9 GB, 42949672960 bytes, 83886080 sectors
Disk label type: dos
   Device Boot      Start         End      Blocks   Id  System
/dev/vda1   *        2048    83884031    41940992   83  Linux
[root ~]# mkfs -t ext4 -v /dev/sdb
```
:::

::: caution 磁盘操作风险极高
`fdisk`、`parted`、`mkfs`、`dd`、`mount` 以及交换分区相关命令都可能造成**不可逆的数据丢失**。如果不清楚用法，最好不要随意使用；操作前务必对照参考资料，并反复确认目标设备名是否正确。
:::

---

### 九、编辑器 vim

vim 是 Linux 下最经典的文本编辑器。通过 `vi` 或 `vim` 命令启动，可以指定文件名打开一个文件；如果没有指定文件名，也可以在保存时再指定。

```Shell
[root ~]# vim guess.py
```

#### 9.1 模式与保存退出

vim 有四种常用模式：

| 模式 | 进入方式 | 说明 |
| :--- | :--- | :--- |
| 命令模式（Normal） | 启动后默认 | 执行光标移动、删除、复制等命令 |
| 编辑模式（Insert） | 命令模式按 `i` | 输入文本，屏幕下方显示 `-- INSERT --` |
| 末行模式 | 命令模式按 `:` | 保存、退出、查找替换、参数设定 |
| 可视模式（Visual） | 命令模式按 `v` | 用光标选择区域后再操作 |

在编辑模式下按 `Esc` 回到命令模式；在末行模式下输入 `q!` 可以在不保存的情况下强行退出；在命令模式下也可以直接输入 `ZZ` 保存退出。如果只想保存不退出，在末行模式下输入 `w`，还可以在 `w` 后加空格指定要保存的文件名。

#### 9.2 光标与文本操作

| 操作 | 命令 |
| :--- | :--- |
| 光标左下上右移动 | `h` / `j` / `k` / `l`（前面可加数字表示距离，如 `10h`） |
| 上下滚动一行 | `Ctrl+y` / `Ctrl+e` |
| 向前 / 向后翻页 | `Ctrl+f` / `Ctrl+b` |
| 跳到文件末尾 / 开头 | `G` / `gg`（`G` 前加数字可跳到指定行） |
| 删除整行 / 指定行数 | `dd` / 数字 + `dd` |
| 从光标删到行尾 / 行首 | `d$` / `d0` |
| 删除一个单词 / 全文 | `dw` / `:%d` |
| 复制整行 / 指定行数 | `yy` / 数字 + `yy` |
| 粘贴到光标处 | `p` |
| 撤销 / 恢复 | `u` / `Ctrl+r` |
| 对内容排序 | `%!sort` |

#### 9.3 查找替换与参数设定

查找需要输入 `/` 并提供正则表达式（如 `/doc.*\.`），输入 `n` 向前搜索、`N` 向后搜索。替换则在末行模式下指定范围、正则和替换内容，例如 `:1,$s/doc.*/hello/gice`，其中：

| 标志 | 含义 |
| :--- | :--- |
| `g` | global，全局匹配 |
| `i` | ignore case，忽略大小写 |
| `c` | confirm，替换时需要确认 |
| `e` | error，忽略错误 |

参数设定同样在末行模式下进行：

| 设定 | 作用 |
| :--- | :--- |
| `set ts=4` | 设置 Tab 键的空格数 |
| `set nu` / `set nonu` | 显示 / 不显示行号 |
| `syntax on` / `syntax off` | 启用 / 关闭语法高亮 |
| `set ruler` | 显示标尺（光标所在行列） |
| `set hls` / `set nohls` | 启用 / 关闭搜索结果高亮 |

::: note 让设定永久生效
如果希望这些设定在每次启动 vim 时都自动生效，需要把它们写到用户主目录下的 `.vimrc` 文件中。
:::

#### 9.4 高级技巧

**比较多个文件：** `vim -d foo.txt bar.txt`

![vim 文件比较](/images/posts/linux-2/vim-diff.png)

**打开多个文件：** `vim foo.txt bar.txt hello.txt`。启动后只显示第一个文件，可在末行模式用 `ls` 查看打开的文件，用 `b <num>` 切换，例如 `:b 2` 显示 bar.txt、`:b 3` 显示 hello.txt。

**拆分和切换窗口：** 末行模式输入 `sp` 或 `vs` 实现水平或垂直拆分；按两次 `Ctrl+w` 切换窗口。在一个窗口中执行退出只会关闭该窗口，其他窗口继续保留。

![vim 多窗口](/images/posts/linux-2/vim-multi-window.png)

**映射快捷键：**

| 示例 | 效果 |
| :--- | :--- |
| `:map <F4> gg10000dd` | 命令模式下按 `F4` 从第一行开始删除 10000 行 |
| `:inoremap __main if __name__ == '__main__':` | 编辑模式下输入 `__main` 自动补全 |

::: note 关于 inoremap
`inoremap` 中的 `i` 表示映射的键在编辑模式使用，`nore` 表示不要递归——这一点非常重要，否则如果键对应的内容中又出现键本身，就会引发递归（相当于死循环）。若希望映射每次启动 vim 都生效，同样需要写入 `.vimrc`。
:::

**录制宏：** 在命令模式下输入 `qa` 开始录制（`a` 是寄存器名，也可以是其他字母或 0-9 的数字），执行光标和编辑操作，按 `q` 结束；通过 `@a` 播放宏，前面加数字可多次执行，例如 `100@a` 表示播放 100 次。下面这个例子来源于 [Harttle Land 网站](https://harttle.land/tags.html#Vim)，该网站提供了很多 vim 使用技巧。

![vim 录制宏](/images/posts/linux-2/vim-macro.png)

---

### 十、软件安装和配置

#### 10.1 使用包管理工具

**`yum`**（Yellowdog Updater Modified）常用子命令：

| 子命令 | 作用 |
| :--- | :--- |
| `yum search` | 搜索软件包，如 `yum search nginx` |
| `yum list installed` | 列出已安装的软件包，如 `yum list installed \| grep zlib` |
| `yum install` | 安装软件包，如 `yum install nginx` |
| `yum remove` | 删除软件包，如 `yum remove nginx` |
| `yum update` | 更新软件包，不带参数更新全部，带参数只更新指定包 |
| `yum check-update` | 检查有哪些可以更新的软件包 |
| `yum info` | 显示软件包相关信息，如 `yum info nginx` |

**`rpm`**（Redhat Package Manager）常用操作：

| 操作 | 命令 |
| :--- | :--- |
| 安装软件包 | `rpm -ivh <packagename>.rpm` |
| 移除软件包 | `rpm -e <packagename>` |
| 查询软件包 | `rpm -qa`（如 `rpm -qa \| grep mysql` 检查是否安装 MySQL 相关包） |

::: details 用 yum 安装与移除 Nginx（历史版本示例）

```Shell
[root ~]# yum -y install nginx
...
Installed:
  nginx.x86_64 1:1.12.2-2.el7
Dependency Installed:
  nginx-all-modules.noarch 1:1.12.2-2.el7
  ...
Complete!
[root ~]# yum info nginx
Name        : nginx
Version     : 1.12.2
Release     : 2.el7
Summary     : A high performance web server and reverse proxy server
[root ~]# nginx -v
nginx version: nginx/1.12.2
[root ~]# yum -y remove nginx
```
:::

::: details 用 rpm 安装 MySQL（历史版本示例）

```Shell
[root mysql]# ls
mysql-community-client-5.7.22-1.el7.x86_64.rpm
mysql-community-common-5.7.22-1.el7.x86_64.rpm
mysql-community-libs-5.7.22-1.el7.x86_64.rpm
mysql-community-server-5.7.22-1.el7.x86_64.rpm
[root mysql]# yum -y remove mariadb-libs
[root mysql]# yum -y install libaio
[root mysql]# rpm -ivh mysql-community-common-5.7.26-1.el7.x86_64.rpm
[root mysql]# rpm -ivh mysql-community-libs-5.7.26-1.el7.x86_64.rpm
[root mysql]# rpm -ivh mysql-community-client-5.7.26-1.el7.x86_64.rpm
[root mysql]# rpm -ivh mysql-community-server-5.7.26-1.el7.x86_64.rpm
# 移除安装的 MySQL
[root ~]# rpm -qa | grep mysql | xargs rpm -e
```
:::

::: note MySQL 与 MariaDB 的依赖冲突
要安装 MySQL 需要先到 [MySQL 官方网站](https://www.mysql.com/) 下载对应的 [RPM 文件](https://dev.mysql.com/downloads/mysql/)，并选择与 Linux 系统匹配的版本。由于 MySQL 和 [MariaDB](https://mariadb.org/) 的底层依赖库有冲突，上面先用 `yum` 移除了 `mariadb-libs`，并安装了支持异步 I/O 的 `libaio`。MySQL 被 Oracle 收购后，其作者重新制作了一个分支 MariaDB，可以通过 yum 安装，二者关系可阅读[维基百科上的介绍](https://zh.wikipedia.org/wiki/MariaDB)。文中 5.7.22 / 5.7.26 都是当时的历史版本。
:::

#### 10.2 下载解压配置环境变量

有些软件不提供包管理器安装，需要下载解压后手动配置环境变量。以 MongoDB 为例（历史版本）：

::: details 下载解压并配置 MongoDB 的 PATH

```Shell
[root ~]# wget https://fastdl.mongodb.org/linux/mongodb-linux-x86_64-rhel70-3.6.5.tgz
...
Length: 100564462 (96M) [application/x-gzip]
[root ~]# gunzip mongodb-linux-x86_64-rhel70-3.6.5.tgz
[root ~]# tar -xvf mongodb-linux-x86_64-rhel70-3.6.5.tar
mongodb-linux-x86_64-rhel70-3.6.5/bin/mongod
mongodb-linux-x86_64-rhel70-3.6.5/bin/mongo
...
[root ~]# vim .bash_profile
PATH=$PATH:$HOME/bin:$HOME/mongodb-linux-x86_64-rhel70-3.6.5/bin
export PATH
[root ~]# source .bash_profile
[root ~]# mongod --version
db version v3.6.5
[root ~]# mongo --version
MongoDB shell version v3.6.5
```
:::

::: note 关于环境变量与安装方式
修改 `.bash_profile` 后要用 `source` 命令让它立即生效。当然也可以通过 yum 安装 MongoDB，具体参照[官方网站](https://docs.mongodb.com/master/administration/install-on-linux/)的说明。文中的 3.6.5 是当时的历史版本。
:::

#### 10.3 源代码构建安装

以 Python 和 Redis 为例，演示经典的「下载 → 解压 → 编译 → 安装」流程（均为历史版本）。

::: details 源代码安装 Python 3.6.5

```Shell
[root ~]# yum install gcc
[root ~]# wget https://www.python.org/ftp/python/3.6.5/Python-3.6.5.tgz
[root ~]# gunzip Python-3.6.5.tgz
[root ~]# tar -xvf Python-3.6.5.tar
[root ~]# cd Python-3.6.5
[root ~]# ./configure --prefix=/usr/local/python36 --enable-optimizations
[root ~]# yum -y install zlib-devel bzip2-devel openssl-devel ncurses-devel sqlite-devel readline-devel tk-devel gdbm-devel db4-devel libpcap-devel xz-devel
[root ~]# make && make install
[root ~]# ln -s /usr/local/python36/bin/python3.6 /usr/bin/python3
[root ~]# python3 --version
Python 3.6.5
[root ~]# python3 -m pip install -U pip
[root ~]# pip3 --version
```
:::

::: note PATH 与环境变量文件
安装好 Python 后还需要注册 PATH 环境变量，把 Python 安装路径下 bin 文件夹的绝对路径加入 PATH。可以修改用户主目录下的 `.bash_profile`（相当于用户环境变量），也可以修改 `/etc` 目录下的 `profile` 文件（相当于系统环境变量）。
:::

::: details 源代码安装 Redis 3.2.12

```Shell
[root ~]# wget http://download.redis.io/releases/redis-3.2.12.tar.gz
[root ~]# gunzip redis-3.2.12.tar.gz
[root ~]# tar -xvf redis-3.2.12.tar
[root ~]# cd redis-3.2.12
[root ~]# make && make install
[root ~]# redis-server --version
Redis server v=3.2.12 sha=00000000:0 malloc=jemalloc-4.0.3 bits=64
[root ~]# redis-cli --version
redis-cli 3.2.12
```
:::

---

### 十一、配置服务

我们可以在 Linux 下安装和配置各种服务，把它打造成数据库服务器、Web 服务器、缓存服务器、文件服务器、消息队列服务器等等。Linux 下的大多数服务都被设置为**守护进程**（驻留在系统后台运行，但不会因为服务还在运行而导致 Linux 无法停止运行），所以服务名后面通常带一个字母 `d`，它是英文 `daemon` 的缩写——例如防火墙服务叫 firewalld，MySQL 服务叫 mysqld，Apache 服务器叫 httpd。

安装好服务后，可以用 `systemctl` 或 `service` 命令完成启动、停止等操作。以防火墙服务为例：

| 操作 | 命令 |
| :--- | :--- |
| 启动 | `systemctl start firewalld` |
| 停止 | `systemctl stop firewalld` |
| 重启 | `systemctl restart firewalld` |
| 查看状态 | `systemctl status firewalld` |
| 设置开机自启 | `systemctl enable firewalld` |
| 禁用开机自启 | `systemctl disable firewalld` |

::: details 设置与禁用开机自启的输出

```Shell
[root ~]# systemctl enable firewalld
Created symlink from /etc/systemd/system/dbus-org.fedoraproject.FirewallD1.service to /usr/lib/systemd/system/firewalld.service.
Created symlink from /etc/systemd/system/multi-user.target.wants/firewalld.service to /usr/lib/systemd/system/firewalld.service.
[root ~]# systemctl disable firewalld
Removed symlink /etc/systemd/system/multi-user.target.wants/firewalld.service.
Removed symlink /etc/systemd/system/dbus-org.fedoraproject.FirewallD1.service.
```
:::

---

### 十二、计划任务

#### 12.1 一次性任务：at / atq / atrm

| 命令 | 作用 |
| :--- | :--- |
| `at` | 将任务排队，在指定时间执行 |
| `atq` | 查看待执行的任务队列 |
| `atrm` | 从队列中删除待执行的任务 |

::: details at 计划任务示例

```Shell
# 指定 3 天以后下午 5 点执行任务
[root ~]# at 5pm+3days
at> rm -f /root/*.html
at> <EOT>
job 9 at Wed Jun  5 17:00:00 2019
[root ~]# atq
9       Wed Jun  5 17:00:00 2019 a root
[root ~]$ atrm 9
```
:::

#### 12.2 周期性任务：crontab

`crontab -e` 会打开 vim 来编辑 Cron 表达式并指定触发的任务：

```Shell
[root ~]# crontab -e
* * * * * echo "hello, world!" >> /root/hello.txt
59 23 * * * rm -f /root/*.log
```

上面定制了两个任务：一个每分钟向 `/root/hello.txt` 追加输出 `hello, world!`，另一个每天 23:59 删除 `/root` 下以 `.log` 结尾的文件。Cron 表达式五个字段的含义如下：

| 字段 | 含义 | 取值范围 |
| :--- | :--- | :--- |
| 第 1 个 `*` | 分钟 minute | 0～59 |
| 第 2 个 `*` | 小时 hour | 0～23 |
| 第 3 个 `*` | 日期 day of month | 1～31 |
| 第 4 个 `*` | 月份 month | 1～12，或 jan,feb,mar… |
| 第 5 个 `*` | 星期 day of week | 0～6（0 或 7 表示周日），或 sun,mon,tue… |

::: note 关于 Cron 表达式
如果不知道 Cron 表达式如何书写，可以参照 `/etc/crontab` 文件中的提示，或者用搜索引擎找「Cron 表达式在线生成器」来生成。和 crontab 相关的文件都在 `/etc` 目录下，通过修改这些文件也能定制计划任务。
:::

::: details /etc/crontab 文件的内容

```Shell
[root ~]# cd /etc
[root etc]# ls -l | grep cron
-rw-------.  1 root root      541 Aug  3  2017 anacrontab
drwxr-xr-x.  2 root root     4096 Mar 27 11:56 cron.d
drwxr-xr-x.  2 root root     4096 Mar 27 11:51 cron.daily
-rw-------.  1 root root        0 Aug  3  2017 cron.deny
drwxr-xr-x.  2 root root     4096 Mar 27 11:50 cron.hourly
drwxr-xr-x.  2 root root     4096 Jun 10  2014 cron.monthly
-rw-r--r--   1 root root      493 Jun 23 15:09 crontab
drwxr-xr-x.  2 root root     4096 Jun 10  2014 cron.weekly
[root etc]# vim crontab
 1 SHELL=/bin/bash
 2 PATH=/sbin:/bin:/usr/sbin:/usr/bin
 3 MAILTO=root
 5 # For details see man 4 crontabs
 7 # Example of job definition:
 8 # .---------------- minute (0 - 59)
 9 # |  .------------- hour (0 - 23)
10 # |  |  .---------- day of month (1 - 31)
11 # |  |  |  .------- month (1 - 12) OR jan,feb,mar,apr ...
12 # |  |  |  |  .---- day of week (0 - 6) (Sunday=0 or 7)
14 # *  *  *  *  * user-name  command to be executed
```
:::

::: caution 计划任务里的删除操作
上面示例中 `rm -f /root/*.html`、`rm -f /root/*.log` 都是定时删除，一旦表达式写错可能误删大量文件。设置计划任务前务必确认匹配范围和路径准确无误。
:::

---

### 十三、网络访问和管理

| 命令 | 作用 |
| :--- | :--- |
| `ssh` | 安全远程连接 |
| `wget` | 通过网络获取资源 |
| `mail` | 发送和接收邮件 |
| `ifconfig` | 网络配置工具（旧，历史背景） |
| `ip` | 网络配置工具（新） |
| `ping` | 网络可达性检查 |
| `route` | 显示或管理路由表 |
| `netstat` / `ss` | 查看网络服务和端口 |
| `tcpdump` | 网络监听抓包 |
| `scp` | 安全文件拷贝 |
| `rsync` | 文件同步工具 |
| `sftp` | 安全文件传输 |

::: details ssh 远程连接

```Shell
[root ~]$ ssh root@120.77.222.217
The authenticity of host '120.77.222.217 (120.77.222.217)' can't be established.
ECDSA key fingerprint is SHA256:BhUhykv+FvnIL03I9cLRpWpaCxI91m9n7zBWrcXRa8w.
Are you sure you want to continue connecting (yes/no)? yes
Warning: Permanently added '120.77.222.217' (ECDSA) to the list of known hosts.
root@120.77.222.217's password:
```
:::

`wget` 常用选项：

| 选项 | 作用 |
| :--- | :--- |
| `-b` | 后台下载模式 |
| `-O` | 下载到指定的目录（并重命名） |
| `-r` | 递归下载 |

::: note 新旧网络工具
`ifconfig` 属于旧的网络配置工具（历史背景，较新的发行版默认已不安装），现在更推荐使用 `ip`。二者输出对照见下面的示例。
:::

::: details ifconfig 与 ip 对照

```Shell
[root ~]# ifconfig eth0
eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 172.18.61.250  netmask 255.255.240.0  broadcast 172.18.63.255
        ether 00:16:3e:02:b6:46  txqueuelen 1000  (Ethernet)
        RX packets 1067841  bytes 1296732947 (1.2 GiB)
        TX packets 409912  bytes 43569163 (41.5 MiB)
[root ~]# ip address
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN qlen 1
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc pfifo_fast state UP
    link/ether 00:16:3e:02:b6:46 brd ff:ff:ff:ff:ff:ff
    inet 172.18.61.250/20 brd 172.18.63.255 scope global eth0
```
:::

::: details ping、端口查看与文件传输

```Shell
[root ~]# ping www.baidu.com -c 3
PING www.a.shifen.com (220.181.111.188) 56(84) bytes of data.
64 bytes from 220.181.111.188: icmp_seq=1 ttl=51 time=36.3 ms
64 bytes from 220.181.111.188: icmp_seq=2 ttl=51 time=36.4 ms
64 bytes from 220.181.111.188: icmp_seq=3 ttl=51 time=36.4 ms
--- www.a.shifen.com ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2002ms
[root ~]# netstat -nap | grep nginx
[root ~]# scp root@1.2.3.4:/root/guido.jpg hellokitty@4.3.2.1:/home/hellokitty/pic.jpg
[root ~]# sftp root@1.2.3.4
root@1.2.3.4's password:
Connected to 1.2.3.4.
sftp>
```
:::

::: note 关于 rsync
使用 `rsync` 可以实现文件的自动同步，这对文件服务器来说相当重要。原文说在项目部署部分会详细说明它的用法。
:::

`sftp` 进入交互模式后的常用子命令：

| 子命令 | 作用 |
| :--- | :--- |
| `help` | 显示帮助信息 |
| `ls` / `lls` | 显示远端 / 本地目录列表 |
| `cd` / `lcd` | 切换远端 / 本地路径 |
| `mkdir` / `lmkdir` | 创建远端 / 本地目录 |
| `pwd` / `lpwd` | 显示远端 / 本地当前工作目录 |
| `get` | 下载文件 |
| `put` | 上传文件 |
| `rm` | 删除远端文件 |
| `bye` / `exit` / `quit` | 退出 sftp |

---

### 十四、进程管理

| 命令 | 作用 |
| :--- | :--- |
| `ps` | 查看进程 |
| `pstree` | 显示进程状态树 |
| `pgrep` | 查找与指定条件匹配的进程 |
| `kill` | 通过进程号终止进程 |
| `killall` / `pkill` | 通过进程名终止进程 |
| `Ctrl+Z` / `&` | 停止进程放到后台 / 直接后台运行 |
| `jobs` | 查询后台进程 |
| `bg` | 让进程在后台继续运行 |
| `fg` | 将后台进程置于前台 |
| `nice` / `renice` | 调整程序 / 进程运行时优先级 |
| `nohup` | 用户登出后进程继续工作 |
| `strace` | 跟踪进程系统调用情况 |
| `runlevel` | 查看当前运行级别 |
| `top` | 实时监控进程占用资源状况 |

::: details ps 与 pstree

```Shell
[root ~]# ps -ef
UID        PID  PPID  C STIME TTY          TIME CMD
root         1     0  0 Jun23 ?        00:00:05 /usr/lib/systemd/systemd --switched-root ...
root         2     0  0 Jun23 ?        00:00:00 [kthreadd]
[root ~]# ps -ef | grep mysqld
root      4943  4581  0 22:45 pts/0    00:00:00 grep --color=auto mysqld
mysql    25257     1  0 Jun25 ?        00:00:39 /usr/sbin/mysqld --daemonize ...
[root ~]# pstree
systemd─┬─AliYunDun───18*[{AliYunDun}]
        ├─2*[agetty]
        ├─atd
        ├─mysqld───28*[{mysqld}]
        ├─nginx───2*[nginx]
        └─sshd───sshd───bash───pstree
```
:::

::: details pgrep、kill 与信号

```Shell
[root ~]$ pgrep mysqld
3584
[root ~]$ kill -l
 1) SIGHUP       2) SIGINT       3) SIGQUIT      4) SIGILL       5) SIGTRAP
 6) SIGABRT      7) SIGBUS       8) SIGFPE       9) SIGKILL     10) SIGUSR1
11) SIGSEGV     12) SIGUSR2     13) SIGPIPE     14) SIGALRM     15) SIGTERM
...
63) SIGRTMAX-1  64) SIGRTMAX
[root ~]# kill 1234
[root ~]# kill -9 1234
# 通过进程名终止
[root ~]# pkill mysqld
[root ~]# pkill -u hellokitty
```
:::

::: caution 谨慎终止进程
`kill -9` 发送 SIGKILL 信号，会强制终止进程且不给它清理现场的机会，可能造成数据损坏；`pkill -u hellokitty` 会结束该用户的所有进程，使其与服务器断开连接。执行前请确认影响范围。
:::

::: details 后台任务：jobs / bg / fg / nohup

```Shell
[root ~]# mongod &
[root ~]# redis-server
...
^Z
[4]+  Stopped                 redis-server
[root ~]# jobs
[2]   Running                 mongod &
[3]-  Stopped                 cat
[4]+  Stopped                 redis-server
[root ~]# bg %4
[4]+ redis-server &
[root ~]# fg %4
redis-server
# 用户登出后仍继续运行
[root ~]# nohup ping www.baidu.com > result.txt &
```
:::

::: note 前台进程的终止
置于前台的进程可以使用 `Ctrl+C` 来终止它。`Ctrl+Z` 用于停止进程并放到后台，`&` 则是直接把进程放到后台运行。
:::

::: details strace、runlevel 与 top

```Shell
[root ~]# strace -c -p 8803
strace: Process 8803 attached
^Cstrace: Process 8803 detached
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 99.18    0.005719        5719         1           restart_syscall
...
[root ~]# runlevel
N 3
[root ~]# top
top - 23:04:23 up 3 days, 14:10,  1 user,  load average: 0.00, 0.01, 0.05
Tasks:  65 total,   1 running,  64 sleeping,   0 stopped,   0 zombie
%Cpu(s):  0.3 us,  0.3 sy,  0.0 ni, 99.3 id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st
KiB Mem :  1016168 total,   191060 free,   324700 used,   500408 buff/cache
```
:::

::: note 关于 strace
`strace` 的用法和参数都比较复杂，建议在真正用到这个命令时再根据实际需要进行了解。

`top` 的常用选项：

| 选项 | 作用 |
| :--- | :--- |
| `-c` | 显示进程的整个路径 |
| `-d` | 指定两次刷屏之间的间隔时间（秒） |
| `-i` | 不显示闲置进程或僵尸进程 |
| `-p` | 显示指定进程的信息 |
:::

---

### 十五、系统诊断

当系统出问题时，下面这些命令能帮你快速定位。

| 命令 | 作用 |
| :--- | :--- |
| `dmesg` | 系统启动异常诊断 |
| `sar` | 查看系统活动信息 |
| `free` | 查看内存使用情况 |
| `vmstat` | 虚拟内存统计 |
| `mpstat` | CPU 信息统计 |
| `pmap` | 查看进程使用内存状况 |
| `iostat` | 报告设备 CPU 和 I/O 统计信息 |
| `lspci` | 显示所有 PCI 设备 |
| `ipcs` | 显示进程间通信设施的状态 |

`sar` 的常用选项：

| 选项 | 作用 |
| :--- | :--- |
| `-A` | 显示所有设备（CPU、内存、磁盘）的运行状况 |
| `-u` | 显示所有 CPU 的负载情况 |
| `-d` | 显示所有磁盘的使用情况 |
| `-r` | 显示内存的使用情况 |
| `-n` | 显示网络运行状态 |

::: details sar：系统活动信息

```Shell
[root ~]# sar -u -r 5 10
Linux 3.10.0-957.10.1.el7.x86_64      06/02/2019      _x86_64_        (2 CPU)
06:48:30 PM     CPU     %user     %nice   %system   %iowait    %steal     %idle
06:48:35 PM     all      0.10      0.00      0.10      0.00      0.00     99.80
06:48:30 PM kbmemfree kbmemused  %memused kbbuffers  kbcached  kbcommit   %commit
06:48:35 PM   1772012   2108392     54.33    102816   1634528    784940     20.23
```
:::

::: details free / vmstat / mpstat

```Shell
[root ~]# free
              total        used        free      shared  buff/cache   available
Mem:        1016168      323924      190452         356      501792      531800
Swap:             0           0           0
[root ~]# vmstat
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 2  0      0 204020  79036 667532    0    0     5    18  101   58  1  0 99  0  0
[root ~]# mpstat
01:51:54 AM  CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal  %guest  %idle
01:51:54 AM  all    0.71    0.00    0.17    0.04    0.00    0.00    0.00    0.00   99.07
```
:::

::: details pmap / iostat / lspci / ipcs

```Shell
[root ~]# pmap 4581
4581:   -bash
0000000000400000    884K r-x-- bash
00000000006dc000      4K r---- bash
...
[root ~]# iostat
avg-cpu:  %user   %nice %system %iowait  %steal   %idle
           0.79    0.00    0.20    0.04    0.00   98.97
Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn
vda               0.85         6.78        21.32    2106565    6623024
[root ~]# lspci
00:00.0 Host bridge: Intel Corporation 440FX - 82441FX PMC [Natoma] (rev 02)
00:02.0 VGA compatible controller: Cirrus Logic GD 5446
00:03.0 Ethernet controller: Red Hat, Inc. Virtio network device
[root ~]# ipcs
------ Message Queues --------
------ Shared Memory Segments --------
------ Semaphore Arrays --------
```
:::

---

### 十六、Shell 编程

之前我们提到过，Shell 是一个连接用户和操作系统的应用程序，提供了人机交互的界面（接口），用户通过它访问操作系统内核的服务。**Shell 脚本**就是为 Shell 编写的脚本程序，可以通过它进行系统管理和文件操作。编写 Shell 脚本，应该是每个 Linux 使用者的标配技能。

互联网上有大量关于 Shell 脚本的知识，这里不做全面系统的讲解，仅通过几个例子感性认识一下。

::: details 例子 1：计算 m 到 n 的整数求和

```Shell
#!/usr/bin/bash
printf 'm = '
read m
printf 'n = '
read n
a=$m
sum=0
while [ $a -le $n ]
do
    sum=$[ sum + a ]
    a=$[ a + 1 ]
done
echo '结果: '$sum
```
:::

::: details 例子 2：自动创建文件夹和指定数量的文件

```Shell
#!/usr/bin/bash
printf '输入文件夹名: '
read dir
printf '输入文件名: '
read file
printf '输入文件数量(<1000): '
read num
if [ $num -ge 1000 ]
then
    echo '文件数量不能超过1000'
else
    if [ -e $dir -a -d $dir ]
    then
        rm -rf $dir
    else
        if [ -e $dir -a -f $dir ]
        then
            rm -f $dir
        fi
    fi
    mkdir -p $dir
    index=1
    while [ $index -le $num ]
    do
        if [ $index -lt 10 ]
        then
            pre='00'
        elif [ $index -lt 100 ]
        then
            pre='0'
        else
            pre=''
        fi
        touch $dir'/'$file'_'$pre$index
        index=$[ index + 1 ]
    done
fi
```
:::

::: details 例子 3：自动安装指定版本的 Redis

```Shell
#!/usr/bin/bash
install_redis() {
    if ! which redis-server > /dev/null
    then
        cd /root
        wget $1$2'.tar.gz' >> install.log
        gunzip /root/$2'.tar.gz'
        tar -xf /root/$2'.tar'
        cd /root/$2
        make >> install.log
        make install >> install.log
        echo '安装完成'
    else
        echo '已经安装过Redis'
    fi
}

install_redis 'http://download.redis.io/releases/' $1
```
:::

---

### 十七、相关资源

最后是两张随手可查的表。

**1. Linux 命令行常用快捷键**

| 快捷键 | 功能说明 |
| :--- | :--- |
| `tab` | 自动补全命令或路径 |
| `Ctrl+a` | 将光标移动到命令行行首 |
| `Ctrl+e` | 将光标移动到命令行行尾 |
| `Ctrl+f` | 将光标向右移动一个字符 |
| `Ctrl+b` | 将光标向左移动一个字符 |
| `Ctrl+k` | 剪切从光标到行尾的字符 |
| `Ctrl+u` | 剪切从光标到行首的字符 |
| `Ctrl+w` | 剪切光标前面的一个单词 |
| `Ctrl+y` | 复制剪切命名剪切的内容 |
| `Ctrl+c` | 中断正在执行的任务 |
| `Ctrl+h` | 删除光标前面的一个字符 |
| `Ctrl+d` | 退出当前命令行 |
| `Ctrl+r` | 搜索历史命令 |
| `Ctrl+g` | 退出历史命令搜索 |
| `Ctrl+l` | 清除屏幕上所有内容，在屏幕最上方开启一个新行 |
| `Ctrl+s` | 锁定终端使之暂时无法输入内容 |
| `Ctrl+q` | 退出终端锁定 |
| `Ctrl+z` | 将正在终端执行的任务停下来放到后台 |
| `!!` | 执行上一条命令 |
| `!数字` | 执行数字对应的历史命令 |
| `!字母` | 执行最近的以字母打头的命令 |
| `!$` / `Esc+.` | 获得上一条命令最后一个参数 |
| `Esc+b` | 移动到当前单词的开头 |
| `Esc+f` | 移动到当前单词的结尾 |

**2. man 查阅命令手册的内容说明**

| 手册中的标题 | 功能说明 |
| :--- | :--- |
| NAME | 命令的说明和介绍 |
| SYNOPSIS | 使用该命令的基本语法 |
| DESCRIPTION | 使用该命令的详细描述、各参数的作用，有时这些信息会出现在 OPTIONS 中 |
| OPTIONS | 命令相关参数选项的说明 |
| EXAMPLES | 使用该命令的参考例子 |
| EXIT STATUS | 命令结束的退出状态码，通常 0 表示成功执行 |
| SEE ALSO | 和命令相关的其他命令或信息 |
| BUGS | 和命令相关的缺陷的描述 |
| AUTHOR | 该命令的作者介绍 |

---

### 写在最后

这五天的内容看似庞杂，其实层层递进：

1. **操作系统发展史与 Linux 概述**回答「Linux 从哪来、是什么」
2. **基础命令与实用程序**让你能在命令行里自如地读写、查找、处理文件
3. **用户管理与文件系统**帮你理解多用户环境和权限模型
4. **vim、软件安装、配置服务与计划任务**让你能真正管理和改造一台机器
5. **网络管理、进程管理、系统诊断与 Shell 编程**则把你带到运维和自动化的层面

==命令记不住很正常，重要的是知道「哪类问题该用哪组命令」，并能随时回来翻到对应的小节。== 这份笔记最有用的用法，是遇到具体问题时当字典查，而不是从头读到尾。

> 所谓精通 Linux，不是记住了多少命令，而是面对一台陌生的机器时，知道从哪里开始下手。
