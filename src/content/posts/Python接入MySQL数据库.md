---
title: Python 接入 MySQL：从增删改查到导出 Excel
published: 2026-09-28
description: "《Python 100 天》Day 44 的学习笔记整理：用 pymysql 连接 MySQL 的五步流程、增删改查代码实操，以及把数据导出到 Excel 的案例。"
category: 教程
tags: [Python, MySQL, 数据库编程]
series: "python-100-days"
seriesOrder: 30

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

在 Python 3 中，我们可以使用 `mysqlclient` 或者 `pymysql` 三方库来接入 MySQL 数据库，实现数据持久化操作。二者的用法完全相同，只是导入的模块名不一样。

原文推荐纯 Python 的三方库 `pymysql`，因为它更容易安装成功。下面仍然以之前创建的名为 `hrs` 的数据库为例，演示如何通过 Python 程序操作 MySQL 数据库。

---

### 一、接入 MySQL

#### 1.1 安装驱动

首先，可以在命令行或者 PyCharm 的终端中通过下面的命令安装 `pymysql`。如果需要接入 MySQL 8，还需要安装一个名为 `cryptography` 的三方库来支持 MySQL 8 的密码认证方式。

```Shell
pip install pymysql cryptography
```

| 库 | 作用 |
| :--- | :--- |
| `pymysql` | 纯 Python 的 MySQL 驱动，原文推荐，更容易安装成功 |
| `mysqlclient` | 与 `pymysql` 用法完全相同，只是导入的模块名不一样 |
| `cryptography` | 接入 MySQL 8 时需要，支持其密码认证方式 |

::: note 关于版本

原文以 Python 3 和 MySQL 8 为背景，推荐 `pymysql` 是因为它更容易安装成功。如果你用的是 MySQL 8，记得把 `cryptography` 一起装上。
:::

#### 1.2 五步完成一次持久化操作

使用 `pymysql` 操作 MySQL 的步骤如下所示：

1. **创建连接**。MySQL 服务器启动后，提供了基于 TCP（传输控制协议）的网络服务。我们可以通过 `pymysql` 模块的 `connect` 函数连接 MySQL 服务器。在调用 `connect` 函数时，需要指定主机（`host`）、端口（`port`）、用户名（`user`）、口令（`password`）、数据库（`database`）、字符集（`charset`）等参数，该函数会返回一个 `Connection` 对象。
2. **获取游标**。连接 MySQL 服务器成功后，接下来要做的就是向数据库服务器发送 SQL 语句。MySQL 会执行接收到的 SQL 并将执行结果通过网络返回。要实现这项操作，需要先通过连接对象的 `cursor` 方法获取游标（`Cursor`）对象。
3. **发出 SQL**。通过游标对象的 `execute` 方法，我们可以向数据库发出 SQL 语句。
4. **提交或回滚 / 抓取结果**。如果执行 `insert`、`delete` 或 `update` 操作，需要根据实际情况提交或回滚事务。因为创建连接时默认开启了事务环境，在操作完成后，需要使用连接对象的 `commit` 或 `rollback` 方法实现事务的提交或回滚，`rollback` 方法通常会放在异常捕获代码块 `except` 中。如果执行 `select` 操作，需要通过游标对象抓取查询的结果，对应的方法有三个，分别是 `fetchone`、`fetchmany` 和 `fetchall`。

   | 方法 | 返回 |
   | :--- | :--- |
   | `fetchone` | 抓取一条记录，以元组或字典的方式返回 |
   | `fetchmany` | 抓取多条记录，以嵌套元组或列表装字典的方式返回 |
   | `fetchall` | 抓取多条记录，以嵌套元组或列表装字典的方式返回 |

5. **关闭连接**。在完成持久化操作后，请不要忘记关闭连接，释放外部资源。我们通常会在 `finally` 代码块中使用连接对象的 `close` 方法来关闭连接。

---

### 二、代码实操

下面通过代码实操的方式演示上面说的五个步骤。

::: caution 凭据请使用占位符

下面所有示例中的口令都写成 `<your-password>` 占位符，请换成自己的真实口令后再运行。**不要把真实的用户名、口令写进代码，更不要提交到 Git 仓库或其他版本库**。原文示例中的 `guest` 是为演示提前创建的用户，并不拥有你本机数据库的权限。
:::

#### 2.1 插入数据

::: details 插入部门数据

```Python
import pymysql

no = int(input('部门编号: '))
name = input('部门名称: ')
location = input('部门所在地: ')

# 1. 创建连接（Connection）
conn = pymysql.connect(host='127.0.0.1', port=3306,
                       user='guest', password='<your-password>',
                       database='hrs', charset='utf8mb4')
try:
    # 2. 获取游标对象（Cursor）
    with conn.cursor() as cursor:
        # 3. 通过游标对象向数据库服务器发出SQL语句
        affected_rows = cursor.execute(
            'insert into `tb_dept` values (%s, %s, %s)',
            (no, name, location)
        )
        if affected_rows == 1:
            print('新增部门成功!!!')
    # 4. 提交事务（transaction）
    conn.commit()
except pymysql.MySQLError as err:
    # 4. 回滚事务
    conn.rollback()
    print(type(err), err)
finally:
    # 5. 关闭连接释放资源
    conn.close()
```
:::

::: note 关于连接参数

上面的 `127.0.0.1` 称为回环地址，它代表的是本机。下面的 `guest` 是原文提前创建好的用户，该用户拥有对 `hrs` 数据库的 `insert`、`delete`、`update` 和 `select` 权限。不建议在项目中直接使用 `root` 超级管理员账号访问数据库，这样做实在是太危险了。可以使用下面的命令创建名为 `guest` 的用户并为其授权：

```SQL
create user 'guest'@'%' identified by '<your-password>';
grant insert, delete, update, select on `hrs`.* to 'guest'@'%';
```
:::

如果要插入大量数据，建议使用游标对象的 `executemany` 方法做批处理（一个 `insert` 操作后面跟上多组数据）。大家可以尝试向一张表插入 10000 条记录，然后看看不使用批处理一条条地插入和使用批处理有什么差别。游标对象的 `executemany` 方法第一个参数仍然是 SQL 语句，第二个参数可以是包含多组数据的列表或元组。

#### 2.2 删除数据

::: details 删除部门数据

```Python
import pymysql

no = int(input('部门编号: '))

# 1. 创建连接（Connection）
conn = pymysql.connect(host='127.0.0.1', port=3306,
                       user='guest', password='<your-password>',
                       database='hrs', charset='utf8mb4',
                       autocommit=True)
try:
    # 2. 获取游标对象（Cursor）
    with conn.cursor() as cursor:
        # 3. 通过游标对象向数据库服务器发出SQL语句
        affected_rows = cursor.execute(
            'delete from `tb_dept` where `dno`=%s',
            (no, )
        )
        if affected_rows == 1:
            print('删除部门成功!!!')
finally:
    # 5. 关闭连接释放资源
    conn.close()
```
:::

::: note autocommit 与异常处理

如果不希望每次 SQL 操作之后手动提交或回滚事务，可以在 `connect` 函数中加一个名为 `autocommit` 的参数并将它的值设置为 `True`，表示每次执行 SQL 成功后自动提交。但是建议大家手动提交或回滚，这样可以根据实际业务需要来构造事务环境。如果不愿意捕获异常并进行处理，可以在 `try` 代码块后直接跟 `finally` 块；省略 `except` 意味着发生异常时，代码会直接崩溃并将异常栈显示在终端中。
:::

#### 2.3 更新数据

::: details 更新部门信息

```Python
import pymysql

no = int(input('部门编号: '))
name = input('部门名称: ')
location = input('部门所在地: ')

# 1. 创建连接（Connection）
conn = pymysql.connect(host='127.0.0.1', port=3306,
                       user='guest', password='<your-password>',
                       database='hrs', charset='utf8mb4')
try:
    # 2. 获取游标对象（Cursor）
    with conn.cursor() as cursor:
        # 3. 通过游标对象向数据库服务器发出SQL语句
        affected_rows = cursor.execute(
            'update `tb_dept` set `dname`=%s, `dloc`=%s where `dno`=%s',
            (name, location, no)
        )
        if affected_rows == 1:
            print('更新部门信息成功!!!')
    # 4. 提交事务
    conn.commit()
except pymysql.MySQLError as err:
    # 4. 回滚事务
    conn.rollback()
    print(type(err), err)
finally:
    # 5. 关闭连接释放资源
    conn.close()
```
:::

#### 2.4 查询数据

1. 查询部门表的数据。

::: details 逐行抓取查询结果

```Python
import pymysql

# 1. 创建连接（Connection）
conn = pymysql.connect(host='127.0.0.1', port=3306,
                       user='guest', password='<your-password>',
                       database='hrs', charset='utf8mb4')
try:
    # 2. 获取游标对象（Cursor）
    with conn.cursor() as cursor:
        # 3. 通过游标对象向数据库服务器发出SQL语句
        cursor.execute('select `dno`, `dname`, `dloc` from `tb_dept`')
        # 4. 通过游标对象抓取数据
        row = cursor.fetchone()
        while row:
            print(row)
            row = cursor.fetchone()
except pymysql.MySQLError as err:
    print(type(err), err)
finally:
    # 5. 关闭连接释放资源
    conn.close()
```
:::

::: note 为什么逐行抓取

上面的代码通过构造一个 `while` 循环实现了逐行抓取查询结果的操作。这种方式特别适合查询结果有非常多行的场景，因为如果使用 `fetchall` 一次性将所有记录抓取到一个嵌套元组中，会造成非常大的内存开销，这在很多场景下并不是一个好主意。如果不愿意使用 `while` 循环，还可以考虑使用 `iter` 函数构造一个迭代器来逐行抓取数据，有兴趣的读者可以自行研究。
:::

2. 分页查询员工表的数据。

::: details 分页查询员工表

```Python
import pymysql

page = int(input('页码: '))
size = int(input('大小: '))

# 1. 创建连接（Connection）
con = pymysql.connect(host='127.0.0.1', port=3306,
                      user='guest', password='<your-password>',
                      database='hrs', charset='utf8')
try:
    # 2. 获取游标对象（Cursor）
    with con.cursor(pymysql.cursors.DictCursor) as cursor:
        # 3. 通过游标对象向数据库服务器发出SQL语句
        cursor.execute(
            'select `eno`, `ename`, `job`, `sal` from `tb_emp` order by `sal` desc limit %s,%s',
            ((page - 1) * size, size)
        )
        # 4. 通过游标对象抓取数据
        for emp_dict in cursor.fetchall():
            print(emp_dict)
finally:
    # 5. 关闭连接释放资源
    con.close()
```
:::

::: note 字符集写法的差异

原文的插入、删除、更新、查询部门表和导出 Excel 示例都使用 `charset='utf8mb4'`，只有这个分页查询示例写的是 `charset='utf8'`。这里按原文保留，实际项目中建议统一使用 `utf8mb4`。
:::

---

### 三、案例讲解：导出到 Excel

下面讲解一个将数据库表数据导出到 Excel 文件的例子。我们需要先安装 `openpyxl` 三方库，命令如下所示。

```Bash
pip install openpyxl
```

接下来，我们通过下面的代码将数据库 `hrs` 中所有员工的编号、姓名、职位、月薪、补贴和部门名称导出到一个 Excel 文件中。

::: details 导出员工信息到 hrs.xlsx

```Python
import openpyxl
import pymysql

# 创建工作簿对象
workbook = openpyxl.Workbook()
# 获得默认的工作表
sheet = workbook.active
# 修改工作表的标题
sheet.title = '员工基本信息'
# 给工作表添加表头
sheet.append(('工号', '姓名', '职位', '月薪', '补贴', '部门'))
# 创建连接（Connection）
conn = pymysql.connect(host='127.0.0.1', port=3306,
                       user='guest', password='<your-password>',
                       database='hrs', charset='utf8mb4')
try:
    # 获取游标对象（Cursor）
    with conn.cursor() as cursor:
        # 通过游标对象执行SQL语句
        cursor.execute(
            'select `eno`, `ename`, `job`, `sal`, coalesce(`comm`, 0), `dname` '
            'from `tb_emp` natural join `tb_dept`'
        )
        # 通过游标抓取数据
        row = cursor.fetchone()
        while row:
            # 将数据逐行写入工作表中
            sheet.append(row)
            row = cursor.fetchone()
    # 保存工作簿
    workbook.save('hrs.xlsx')
except pymysql.MySQLError as err:
    print(err)
finally:
    # 关闭连接释放资源
    conn.close()
```
:::

大家可以参考上面的例子，试一试把 Excel 文件的数据导入到指定数据库的指定表中，看看是否可以成功。

---

### 写在最后

这一篇的核心其实就那五步，换任何一句 SQL 都适用：

1. **连接 → 游标 → 发出 SQL → 提交/抓取 → 关闭**，顺序固定，异常和资源释放别忘了
2. **`execute` 的参数化写法**让数据以参数传入 SQL，而不是手工拼接字符串
3. **大结果集用 `while` + `fetchone` 逐行读**，比一次性 `fetchall` 更省内存
4. **凭据用占位符**，真实口令不要写进代码、不要提交到仓库

> 数据库操作最怕的不是写错一句 SQL，而是把不该提交的东西一并提交了。
