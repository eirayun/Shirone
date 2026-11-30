---
title: 关系型数据库与 MySQL 概述：从关系模型到环境搭建
published: 2026-09-12
description: "《Python 100 天》Day 36 的学习笔记整理：关系模型与 ER 图、主流数据库产品，以及 MySQL 在 Windows、Linux、macOS 上的安装和基本命令。"
category: 教程
tags: [MySQL, 数据库]
series: "python-100-days"
seriesOrder: 22

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

前面我们处理的都是程序运行时的数据，程序一结束，它们也就消失了。真正的应用需要把数据长久保存下来，这就用到了**数据库**。

这一天的主题是关系型数据库和 MySQL：先弄清关系模型、ER 图这类基础概念，再挑一个具体产品把环境装起来，最后用几条最常用的命令验证它真的能工作。后面的 DDL、DML 都建立在这些概念之上。

---

### 一、关系型数据库概述

#### 1.1 数据持久化与数据库发展史

**数据持久化**，就是把数据保存到能够长久保存数据的存储介质中，即使在掉电的情况下数据也不会丢失。文件系统当然也能存数据，但数据库在数据量、并发访问、完整性和安全管控上提供了更系统的方案。

数据库产品大体经历了这样一条发展脉络：**网状数据库 → 层次数据库 → 关系数据库 → NoSQL 数据库 → NewSQL 数据库**。

::: note 关系模型的诞生
1970 年，IBM 的研究员 E.F.Codd 在 *Communication of the ACM* 上发表了名为 *A Relational Model of Data for Large Shared Data Banks* 的论文，提出了**关系模型**的概念，奠定了关系模型的理论基础。后来 Codd 又陆续发表多篇文章，论述了范式理论和衡量关系系统的 12 条标准，用数学理论奠定了关系数据库的基础。
:::

#### 1.2 关系数据库的特点

关系数据库的特点可以从三个角度看：

| 角度 | 内容 |
| :--- | :--- |
| 理论基础 | **关系代数**（集合论、一阶谓词、关系运算） |
| 具体表象 | 用**二维表**（有行和列）组织数据 |
| 编程语言 | **结构化查询语言**（SQL） |

SQL 又按用途分成四类：

| 语言 | 全称 | 作用 | 核心关键字 |
| :--- | :--- | :--- | :--- |
| DDL | 数据定义语言 | 创建、删除、修改数据库中的对象 | `create`、`drop`、`alter` |
| DML | 数据操作语言 | 数据的插入、删除、更新和查询 | `insert`、`delete`、`update`、`select` |
| DCL | 数据控制语言 | 授予和召回权限 | `grant`、`revoke` |
| TCL | 事务控制语言 | 事务控制 | — |

#### 1.3 ER 模型与概念模型图

**ER 模型**全称**实体关系模型**（Entity-Relationship Model），由美籍华裔计算机科学家陈品山先生提出，是概念数据模型的高层描述方式。

![ER 图](/images/posts/mysql-v2/er_diagram.png)

图中各类图形的含义如下：

| 图形 | 含义 |
| :--- | :--- |
| 矩形框 | 实体 |
| 椭圆框 | 属性 |
| 菱形框 | 关系 |
| 1:1 / 1:N / M:N | 重数：一对一 / 一对多 / 多对多 |

实际项目开发中，我们可以利用数据库建模工具（如 PowerDesigner）绘制概念数据模型，然后设置好目标数据库系统，把概念模型转换成物理模型，最终生成创建二维表的 SQL——很多工具都可以根据设计好的物理模型图和设定的目标数据库直接导出 SQL 或生成数据表。

![概念模型](/images/posts/mysql-v2/conceptual_model.png)

#### 1.4 主流关系数据库产品

| 产品 | 特点 |
| :--- | :--- |
| [Oracle](https://www.oracle.com/index.html) | 目前世界上使用最为广泛的数据库管理系统。作为通用数据库系统，它具有完整的数据管理功能；作为关系数据库，它是一个完备关系的产品；作为分布式数据库，它实现了分布式处理的功能。较新版本还引入了多承租方架构，可轻松部署和管理数据库云。 |
| [DB2](https://www.ibm.com/analytics/us/en/db2/) | IBM 公司开发，主要运行于 Unix（包括 IBM 自家的 [AIX](https://zh.wikipedia.org/wiki/AIX)）、Linux 以及 Windows 服务器版等系统。历史悠久，被认为是最早使用 SQL 的数据库产品，拥有较为强大的商业智能功能。 |
| [SQL Server](https://www.microsoft.com/en-us/sql-server/) | 由 Microsoft 开发和推广，最初适用于中小企业的数据管理，近年来应用范围有所扩展，部分大企业甚至跨国公司也开始基于它构建自己的数据管理系统。 |
| [MySQL](https://www.mysql.com/) | 开放源代码，任何人都可以在 GPL（General Public License）许可下下载并根据个性化需要修改。因速度、可靠性和适应性而备受关注。 |
| PostgreSQL | 在 BSD 许可证下发行的开放源代码关系数据库产品。 |

---

### 二、MySQL 简介

MySQL 最早由瑞典的 MySQL AB 公司开发，是一个开放源码的关系数据库管理系统。该公司于 2008 年被昇阳微系统公司（Sun Microsystems）收购；2009 年，甲骨文公司（Oracle）收购昇阳微系统公司，因此 MySQL 目前也是 Oracle 旗下产品。

过去由于性能高、成本低、可靠性好，MySQL 成为最流行的开源数据库，被广泛应用于中小型网站开发。随着它不断成熟，也逐渐被应用于更多大规模网站和应用，比如维基百科、谷歌（Google）、脸书（Facebook）、百度、淘宝、腾讯、新浪、去哪儿等都使用 MySQL 提供数据持久化服务。

甲骨文公司收购昇阳微系统公司后，大幅调涨 MySQL 商业版的售价，且不再支持另一个自由软件项目 [OpenSolaris](https://zh.wikipedia.org/wiki/OpenSolaris) 的发展，这让自由软件社区担忧 Oracle 是否还会持续支持 MySQL 社区版（MySQL 各个发行版本中唯一免费的版本）。MySQL 的创始人麦克尔·维德纽斯以 MySQL 为基础，创建了 [MariaDB](https://zh.wikipedia.org/wiki/MariaDB) 分支（以他女儿的名字命名）。有许多原来使用 MySQL 的公司（例如维基百科）已经陆续完成了从 MySQL 到 MariaDB 的迁移。

---

### 三、安装 MySQL

#### 3.1 Windows 环境

通过[官方网站](https://www.mysql.com/)提供的[下载链接](https://dev.mysql.com/downloads/windows/installer/8.0.html)下载"MySQL 社区版服务器"安装程序，建议下载离线安装版的 MySQL Installer。

> 说明：原文此处配有示意图（20211105230905.png），展示 MySQL 官网的社区版服务器下载页面与离线安装包入口。

运行 Installer，按下面的步骤安装：选择自定义安装；选择需要安装的组件；如果缺少依赖项，先安装依赖项；准备开始安装；安装完成；准备执行配置向导。

> 说明：原文此处配有示意图（20211105231152.jpg），展示安装向导中选择"自定义安装"的界面。
> 说明：原文此处配有示意图（20211105231255.jpg），展示选择需要安装的组件的界面。
> 说明：原文此处配有示意图（20211105231620.png），展示缺少依赖项时先安装依赖项的提示。
> 说明：原文此处配有示意图（20211105231719.jpg），展示"准备开始安装"的确认界面。
> 说明：原文此处配有示意图（20211105232024.jpg），展示安装完成的界面。
> 说明：原文此处配有示意图（20211105231815.jpg），展示安装结束后准备执行配置向导的界面。

接着执行安装后的配置向导：配置服务器类型和网络、认证方法（保护密码的方式）、用户和角色、Windows 服务名以及是否开机自启、日志、高级选项，最后应用配置。

> 说明：原文此处配有示意图（20211105232109.jpg），展示配置服务器类型和网络的向导页面。
> 说明：原文此处配有示意图（20211105232408.jpg），展示配置认证方法（保护密码方式）的页面。
> 说明：原文此处配有示意图（20211105232521.jpg），展示配置用户和角色的页面。
> 说明：原文此处配有示意图（20211105232608.jpg），展示配置 Windows 服务名以及是否开机自启的页面。
> 说明：原文此处配有示意图（20211105232641.jpg），展示配置日志的页面。
> 说明：原文此处配有示意图（20211105232724.jpg），展示配置高级选项的页面。
> 说明：原文此处配有示意图（20211105232800.jpg），展示应用配置、完成向导的页面。

安装完成后，可以在 Windows 系统的"服务"窗口中启动或停止 MySQL。

> 说明：原文此处配有示意图（20211105232926.jpg），展示在 Windows"服务"窗口中启动或停止 MySQL 的操作。

最后配置 PATH 环境变量，以便在命令行提示符窗口使用 MySQL 客户端工具：打开 Windows 的"系统"窗口并点击"高级系统设置"，在"系统属性"的"高级"窗口点击"环境变量"按钮，把 MySQL 安装路径下 `bin` 文件夹的路径配置到 PATH 环境变量中。配置完成后，可以在"命令提示符"下使用 MySQL 的命令行工具。

> 说明：原文此处配有示意图（20211105233054.jpg），展示打开"系统"窗口并点击"高级系统设置"的步骤。
> 说明：原文此处配有示意图（20211105233312.jpg），展示在"系统属性"的"高级"选项卡点击"环境变量"按钮的步骤。
> 说明：原文此处配有示意图（20211105233359.jpg），展示将 MySQL 安装路径下 `bin` 文件夹加入 PATH 环境变量的操作。
> 说明：原文此处配有示意图（20211105233643.jpg），展示在命令提示符下测试 MySQL 命令行工具的效果。

#### 3.2 Linux 环境

下面以 CentOS 7.x 环境为例，演示如何安装 MySQL 5.7.x。如果需要在其他 Linux 系统下安装其他版本的 MySQL，请自行在网络上查找对应的安装教程。

::: note 版本说明
原文以 CentOS 7.x 和 MySQL 5.7.26 为例，文中的下载链接、RPM 包名和 `my.cnf` 内容都对应当时的版本。换到新环境时，包名与配置可能有所不同，请按官网对应版本的文档操作。
:::

**1. 安装 MySQL。** 可以在 [MySQL 官方网站](https://www.mysql.com/)下载安装文件：先在下载页面选择平台和版本，找到对应的下载链接，直接下载包含所有安装文件的归档文件，解归档之后通过包管理工具安装。

```Shell
wget https://dev.mysql.com/get/Downloads/MySQL-5.7/mysql-5.7.26-1.el7.x86_64.rpm-bundle.tar
tar -xvf mysql-5.7.26-1.el7.x86_64.rpm-bundle.tar
```

如果系统上有 MariaDB 相关的文件，需要先移除：

```Shell
yum list installed | grep mariadb | awk '{print $1}' | xargs yum erase -y
```

更新和安装可能用到的底层依赖库：

```Bash
yum update
yum install -y libaio libaio-devel
```

接下来按如下顺序用 RPM（Redhat Package Manager）工具安装 MySQL：

```Shell
rpm -ivh mysql-community-common-5.7.26-1.el7.x86_64.rpm
rpm -ivh mysql-community-libs-5.7.26-1.el7.x86_64.rpm
rpm -ivh mysql-community-libs-compat-5.7.26-1.el7.x86_64.rpm
rpm -ivh mysql-community-devel-5.7.26-1.el7.x86_64.rpm
rpm -ivh mysql-community-client-5.7.26-1.el7.x86_64.rpm
rpm -ivh mysql-community-server-5.7.26-1.el7.x86_64.rpm
```

可以用下面的命令查看已经安装的 MySQL 相关的包：

```Shell
rpm -qa | grep mysql
```

**2. 配置 MySQL。** MySQL 的配置文件在 `/etc` 目录下，名为 `my.cnf`：

```Shell
cat /etc/my.cnf
```

::: details 默认配置文件 /etc/my.cnf 的内容
```INI
# For advice on how to change settings please see
# http://dev.mysql.com/doc/refman/5.7/en/server-configuration-defaults.html

[mysqld]
#
# Remove leading # and set to the amount of RAM for the most important data
# cache in MySQL. Start at 70% of total RAM for dedicated server, else 10%.
# innodb_buffer_pool_size = 128M
#
# Remove leading # to turn on a very important data integrity option: logging
# changes to the binary log between backups.
# log_bin
#
# Remove leading # to set options mainly useful for reporting servers.
# The server defaults are faster for transactions and fast SELECTs.
# Adjust sizes as needed, experiment to find the optimal values.
# join_buffer_size = 128M
# sort_buffer_size = 2M
# read_rnd_buffer_size = 2M
datadir=/var/lib/mysql
socket=/var/lib/mysql/mysql.sock

# Disabling symbolic-links is recommended to prevent assorted security risks
symbolic-links=0

log-error=/var/log/mysqld.log
pid-file=/var/run/mysqld/mysqld.pid
```
:::

通过配置文件，我们可以修改 MySQL 服务使用的端口、字符集、最大连接数、套接字队列大小、最大数据包大小、日志文件的位置、日志过期时间等配置；当然，还可以通过修改配置文件对 MySQL 服务器进行性能调优和安全管控。

**3. 启动 MySQL 服务。**

```Shell
service mysqld start
```

在 CentOS 7 中，更推荐使用下面的命令：

```Shell
systemctl start mysqld
```

启动成功后，可以通过下面的命令检查网络端口使用情况，MySQL 默认使用 `3306` 端口：

```Shell
netstat -ntlp | grep mysql
```

也可以查找是否有名为 `mysqld` 的进程：

```Shell
pgrep mysqld
```

**4. 使用 MySQL 客户端工具连接服务器。** 命令行工具：

```Shell
mysql -u root -p
```

::: note 客户端参数说明
启动客户端时，`-u` 参数用来指定用户名，MySQL 默认的超级管理账号为 `root`；`-p` 表示要输入密码（用户口令）；如果连接的是其他主机而非本机，可以用 `-h` 来指定连接主机的主机名或 IP 地址。
:::

如果是首次安装 MySQL，可以用下面的命令找到默认的初始密码：

```Shell
cat /var/log/mysqld.log | grep password
```

上面的命令会查看 MySQL 日志中带有 `password` 的行，显示结果中 `root@localhost:` 后面的部分就是默认设置的初始密码。进入客户端工具后，可以通过下面的指令把超级管理员（root）的访问口令修改为 `123456`：

```SQL
set global validate_password_policy=0;
set global validate_password_length=6;
alter user 'root'@'localhost' identified by '123456';
```

::: caution 口令与数据库安全
MySQL 较新的版本默认不允许使用弱口令作为用户口令，所以上面的代码修改了验证用户口令的策略和口令长度。事实上我们不应该使用弱口令，因为存在用户口令被暴力破解的风险。近年来，**攻击数据库窃取数据和劫持数据库勒索比特币**的事件屡见不鲜。要避免这些潜在风险，最重要的一点是**不要让数据库服务器暴露在公网上**（最好将数据库置于内网，至少不向公网开放数据库服务器的访问端口），另外要保管好 `root` 账号的口令。应用系统需要访问数据库时，通常不使用 `root` 账号，而是**创建其他拥有适当权限的账号来访问**。
:::

再次使用客户端工具连接 MySQL 服务器时，就可以使用新设置的口令了。为了方便操作，也可以选择图形化的客户端工具：

- MySQL Workbench（官方工具）

> 说明：原文此处配有示意图（20211106063939.png），展示 MySQL Workbench 官方图形化客户端的界面。

- Navicat for MySQL（界面简单友好）

> 说明：原文此处配有示意图（20210521152457.png），展示 Navicat for MySQL 图形化客户端的界面。

#### 3.3 macOS 环境

macOS 系统安装 MySQL 比较简单，只需要从刚才说到的官方网站下载 DMG 安装文件并运行即可。下载的时候需要根据自己使用的是 Intel 芯片还是苹果的 M1 芯片选择下载链接。

> 说明：原文此处配有示意图（20211121215901.png），展示按芯片类型选择对应 DMG 安装包的下载页面。

安装成功后，可以在"系统偏好设置"中找到"MySQL"，在其中启动和停止 MySQL 服务器，也可以对 MySQL 核心文件的路径进行配置。

> 说明：原文此处配有示意图（20211121215153.png），展示"系统偏好设置"中 MySQL 的启动、停止与核心文件路径配置界面。

---

### 四、MySQL 基本命令

#### 4.1 查看命令

| 命令 | 作用 |
| :--- | :--- |
| `show databases;` | 查看所有数据库 |
| `show character set;` | 查看所有字符集 |
| `show collation;` | 查看所有的排序规则 |
| `show engines;` | 查看所有的引擎 |
| `show binary logs;` | 查看所有日志文件 |
| `show tables;` | 查看数据库下所有表 |

#### 4.2 获取帮助

在 MySQL 命令行工具中，可以使用 `help` 命令或 `?` 来获取帮助。

| 命令 | 作用 |
| :--- | :--- |
| `? show` | 查看 `show` 命令的帮助 |
| `? contents` | 查看有哪些帮助内容 |
| `? functions` | 获取函数的帮助 |
| `? data types` | 获取数据类型的帮助 |

#### 4.3 其他命令

| 命令 | 作用 |
| :--- | :--- |
| `connect` / `resetconnection` | 新建/重建服务器连接 |
| `\c` | 清空当前输入；输入错误时可以及时清空并重新开始 |
| `delimiter` | 修改终止符（定界符），默认是 `;`，例如 `delimiter $` 改成 `$` 符号 |
| `edit` | 打开系统默认编辑器，编辑完成保存关闭后命令行会自动执行编辑的内容 |
| `status` | 查看服务器状态 |
| `prompt` | 修改默认提示符 |
| `system`（可缩写为 `\!`） | 执行系统命令，将系统命令跟在后面执行 |
| `source` | 执行 SQL 文件，后面跟 SQL 文件路径 |
| `tee` / `notee` | 将命令的输出重定向到指定的文件中 |
| `use` | 切换数据库 |
| `warnings` | 显示警告信息 |
| `quit` 或 `exit` | 退出命令行 |

---

### 写在最后

这一天的重点不在语法，而在建立一个完整的印象：

1. **关系数据库用二维表组织数据**，理论基础是关系代数，操作语言是 SQL
2. **ER 图用矩形、椭圆、菱形分别表达实体、属性和关系**，重数有一对一、一对多、多对多
3. **MySQL 是最流行的开源关系数据库**，跨平台安装都不难，命令行工具是后续所有操作的入口
4. **安全比方便重要**——不要弱口令、不要把数据库暴露在公网、不要用 `root` 账号跑应用

> 环境装好、能用 `mysql -u root -p` 登进去，后面几天的 DDL 和 DML 才有地方练手。
