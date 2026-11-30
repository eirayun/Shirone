---
title: SQL 详解之 DCL：用户与权限管理
published: 2026-09-20
description: "《Python 100 天》SQL 系列学习笔记：用 DCL 创建用户、授予与召回权限，理解最小权限原则和 FLUSH PRIVILEGES。"
category: 教程
tags: [SQL, MySQL, DCL]
series: "python-100-days"
seriesOrder: 26

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

数据库服务器里往往装着非常重要的数据，光靠应用层的校验不够，还要在数据库这一层做**访问控制**。DCL（Data Control Language）就是干这个的：给指定用户授予权限，或者从指定用户那里召回权限。

DCL 对数据库管理员尤其重要，因为用户权限直接关系数据库安全。简单说，我们可以用它允许受信任的用户访问、阻止不受信任的用户访问，并且把每个访问者的权限**最小化**——刚刚够用就行。

---

### 一、创建用户

创建用户用 `CREATE USER`，同时指定口令。`@` 后面写允许访问的主机，`%` 是表示任意多个字符的通配符。

```SQL
CREATE USER 'wangdachui'@'%' IDENTIFIED BY 'Wang.618';
```

上面的 SQL 创建了名为 `wangdachui` 的用户，口令是 `Wang.618`，可以从任意主机访问数据库服务器。如果想限制它只能从 `192.168.0.x` 网段的主机访问，就要把 `%` 换成具体网段。

::: caution 重建用户以限制访问主机

下面的写法会先删除已有用户再重建，执行前请确认该用户没有被其他应用使用：

```SQL
DROP USER IF EXISTS 'wangdachui'@'%';

CREATE USER 'wangdachui'@'192.168.0.%' IDENTIFIED BY 'Wang.618';
```

:::

此时如果用 `wangdachui` 这个账号访问数据库服务器，几乎什么都做不了——因为它还没有任何操作权限。

---

### 二、授予权限

`GRANT` 的完整套路是：`GRANT 权限 ON 库.对象 TO 用户`。权限可以作用在单张表、整个库的所有对象，乃至所有库。

先给 `wangdachui` 授予查询 `school` 数据库学院表（`tb_college`）的权限：

```SQL
GRANT SELECT ON `school`.`tb_college` TO 'wangdachui'@'192.168.0.%';
```

也可以让它对 `school` 库的所有对象都有查询权限：

```SQL
GRANT SELECT ON `school`.* TO 'wangdachui'@'192.168.0.%';
```

如果还要 `INSERT`、`DELETE`、`UPDATE` 权限，按下面的方式追加：

```SQL
GRANT INSERT, DELETE, UPDATE ON `school`.* TO 'wangdachui'@'192.168.0.%';
```

如果还想授予执行 DDL 的权限：

```SQL
GRANT CREATE, DROP, ALTER ON `school`.* TO 'wangdachui'@'192.168.0.%';
```

常见权限可以这么归类：

| 权限 | 类型 | 说明 |
| :--- | :--- | :--- |
| `SELECT` | DQL | 查询数据 |
| `INSERT` | DML | 插入数据 |
| `DELETE` | DML | 删除数据 |
| `UPDATE` | DML | 更新数据 |
| `CREATE` | DDL | 创建库 / 表等对象 |
| `DROP` | DDL | 删除库 / 表等对象 |
| `ALTER` | DDL | 修改表结构 |
| `ALL PRIVILEGES` | 全部 | 所有权限（慎用） |

::: caution 不要授予 ALL PRIVILEGES

如果希望账号对所有数据库的所有对象都具备所有操作权限，可以执行下面的操作，但一般情况下**不要这样做**——权限刚刚够用就行，普通账号不应该拥有这么大的权限：

```SQL
GRANT ALL PRIVILEGES ON *.* TO 'wangdachui'@'192.168.0.%';
```

:::

---

### 三、召回权限

有授予就有召回，用 `REVOKE`，写法和 `GRANT` 对应：`REVOKE 权限 ON 库.对象 FROM 用户`。

召回 `wangdachui` 对 `school` 库的 `INSERT`、`DELETE`、`UPDATE` 权限：

```SQL
REVOKE INSERT, DELETE, UPDATE ON `school`.* FROM 'wangdachui'@'192.168.0.%';
```

::: caution 召回全部权限

下面的语句会召回该账号在所有库上的所有权限，执行后它将几乎无法做任何操作：

```SQL
REVOKE ALL PRIVILEGES ON *.* FROM 'wangdachui'@'192.168.0.%';
```

:::

需要说明的是，数据库可能会缓存用户的权限，授予或召回之后，新的权限不一定马上生效。

::: note 让权限即时生效

执行下面的语句刷新权限，让刚才的授权或召回立即生效：

```SQL
FLUSH PRIVILEGES;
```

:::

---

### 写在最后

DCL 的命令不多，关键是建立「最小权限」的意识：

1. **创建用户**——`@` 后的主机范围决定了账号能从哪里连进来，能用 `%` 就别用更宽的
2. **授予权限**——`SELECT` / DML / DDL 分层给，权限范围尽量收敛到具体库和表
3. **召回权限**——`REVOKE` 与 `GRANT` 成对记忆，改动后别忘刷新
4. **高危操作**——`DROP USER`、`GRANT ALL PRIVILEGES`、`REVOKE ALL PRIVILEGES` 都要先确认影响范围

> 权限管理的核心不是「能不能做」，而是「只让它做该做的事」。
