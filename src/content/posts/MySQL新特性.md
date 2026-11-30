---
title: MySQL 新特性：JSON 类型与窗口函数
published: 2026-09-22
description: "《Python 100 天》SQL 系列学习笔记：MySQL 的 JSON 数据类型与 JSON 函数、窗口函数的概念语法和排名统计实例。"
category: 教程
tags: [MySQL, 数据库]
series: "python-100-days"
seriesOrder: 27

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

前面几篇把 DDL、DML、DQL、DCL 过了一遍，这一篇看两个让 MySQL 更好用的新特性：**JSON 类型**和**窗口函数**。前者让结构化存储多了一份灵活，后者让统计和排名不再需要绕圈子。

| 特性 | 当时的版本背景 | 解决什么 |
| :--- | :--- | :--- |
| JSON 类型 | MySQL 5.7 引入，MySQL 8.0 解决了 JSON 的日志性能瓶颈 | 免去向表中加一堆可空列、频繁改表结构的麻烦 |
| 窗口函数 | MySQL 8.0 开始支持 | 在每条记录上做统计、排名，结果行数不变 |

::: note 版本背景

上面是原笔记写作时的背景信息：JSON 类型从 5.7 起可用，窗口函数从 8.0 起可用。这些特性仍在持续演进，具体行为请以所用版本的官方文档为准。

:::

---

### 一、JSON 类型

#### 1.1 为什么需要 JSON

用关系型数据库做持久化时，常常感到结构化存储不够灵活：必须事先设计好所有列和对应的数据类型。业务一发展、一变化，修改表结构就是比较麻烦和难受的事情。

用好 JSON 类型，其实打破了关系型数据库和非关系型数据库之间的界限，为数据持久化操作带来更多便捷。

#### 1.2 JSON 对象与数组

JSON 类型主要分为 **JSON 对象**和 **JSON 数组**两种。

```JSON
{"name": "骆昊", "tel": "13122335566", "QQ": "957658"}
```

```JSON
[1, 2, 3]
```

```JSON
[{"name": "骆昊", "tel": "13122335566"}, {"name": "王大锤", "QQ": "123456"}]
```

#### 1.3 用 JSON 保存多种登录方式

很多产品的登录支持多种方式，比如手机号、微信、QQ、新浪微博，但一般又不会要求用户提供全部信息。传统设计要为每个登录方式准备一个列，还可能允许空值；产品再加一种登录方式，又得改表结构。用 JSON 类型，这些问题迎刃而解。

::: details 建表并插入登录方式示例数据

```SQL
CREATE TABLE `tb_test`
(
`user_id`    bigint unsigned,
`login_info` json,
PRIMARY KEY (`user_id`)
);

INSERT INTO `tb_test`
VALUES
    (1, '{"tel": "13122335566", "QQ": "654321", "wechat": "jackfrued"}'),
    (2, '{"tel": "13599876543", "weibo": "wangdachui123"}');
```

:::

要查询用户的手机和微信号，可以用 `JSON_EXTRACT` 取值，再用 `JSON_UNQUOTE` 去掉引号：

```SQL
SELECT `user_id`
     , JSON_UNQUOTE(JSON_EXTRACT(`login_info`, '$.tel')) AS 手机号
     , JSON_UNQUOTE(JSON_EXTRACT(`login_info`, '$.wechat')) AS 微信
FROM `tb_test`;
```

```
+---------+-------------+-----------+
| user_id | 手机号      | 微信       |
+---------+-------------+-----------+
|       1 | 13122335566 | jackfrued |
|       2 | 13599876543 | NULL      |
+---------+-------------+-----------+
```

因为支持 JSON 类型，MySQL 也提供了配套的处理函数，像上面用到的 `json_extract` 和 `json_unquote`。还有更便捷的写法，用 `->>` 直接取出并去引号：

```SQL
SELECT `user_id`
     , `login_info` ->> '$.tel' AS 手机号
     , `login_info` ->> '$.wechat' AS 微信
  FROM `tb_test`;
```

#### 1.4 用户画像：把标签放进 JSON 数组

再举个例子：产品要实现用户画像（给用户打标签），再基于画像推荐服务或消费品，也可以用 JSON 保存画像数据。

先创建画像标签表并写入标签：

::: details 创建标签表并写入标签

```SQL
CREATE TABLE `tb_tags`
(
`tag_id`   int unsigned NOT NULL COMMENT '标签ID',
`tag_name` varchar(20)  NOT NULL COMMENT '标签名',
PRIMARY KEY (`tag_id`)
);

INSERT INTO `tb_tags` (`tag_id`, `tag_name`)
VALUES
    (1, '70后'),
    (2, '80后'),
    (3, '90后'),
    (4, '00后'),
    (5, '爱运动'),
    (6, '高学历'),
    (7, '小资'),
    (8, '有房'),
    (9, '有车'),
    (10, '爱看电影'),
    (11, '爱网购'),
    (12, '常点外卖');
```

:::

再为用户打标签，标签 ID 以 JSON 数组的形式存放：

::: details 建立用户—标签关系表

```SQL
CREATE TABLE `tb_users_tags`
(
`user_id`   bigint unsigned NOT NULL COMMENT '用户ID',
`user_tags` json            NOT NULL COMMENT '用户标签'
);

INSERT INTO `tb_users_tags`
VALUES
    (1, '[2, 6, 8, 10]'),
    (2, '[3, 10, 12]'),
    (3, '[3, 8, 9, 11]');
```

:::

接下来通过一组查询看看 JSON 类型的巧妙之处。

查询爱看电影（有 `10` 这个标签）的用户 ID：

```SQL
SELECT `user_id`
  FROM `tb_users_tags`
 WHERE 10 MEMBER OF (`user_tags`->'$');
```

查询爱看电影（有 `10` 这个标签）的 80 后（有 `2` 这个标签）用户 ID：

```SQL
SELECT `user_id`
  FROM `tb_users_tags`
 WHERE JSON_CONTAINS(`user_tags`->'$', '[2, 10]');
```

查询爱看电影或 80 后或 90 后的用户 ID：

```SQL
SELECT `user_id`
  FROM `tb_users_tags`
 WHERE JSON_OVERLAPS(user_tags->'$', '[2, 3, 10]');
```

::: note MEMBER OF、JSON_CONTAINS 与 JSON_OVERLAPS

上面的查询用到了 `member of` 谓词和两个 JSON 函数：`json_contains` 可以检查 JSON 数组是否包含指定的元素，而 `json_overlaps` 可以检查 JSON 数组是否与指定的数组有重叠部分。

:::

---

### 二、窗口函数

#### 2.1 窗口与窗口函数

MySQL 从 8.0 开始支持窗口函数。大多数商业数据库和一些开源数据库早已提供支持，有的也把它称为 OLAP（联机分析和处理）函数，听名字就知道跟统计和分析相关。

**窗口**可以理解为记录的集合；窗口函数就是在满足某种条件的记录集合上执行的特殊函数，每条记录都要在这个窗口内执行。它和聚合函数容易混淆，区别在于：

| 对比 | 聚合函数 | 窗口函数 |
| :--- | :--- | :--- |
| 结果条数 | 把多条记录聚合为一条 | 每条记录都执行，记录条数不变 |
| 作用范围 | 整组数据 | 当前窗口内的记录集合 |

窗口函数不只是几个函数，而是一套完整的语法，函数只是其中一部分。

#### 2.2 基本语法与可用函数

```SQL
<窗口函数> OVER (PARTITION BY <用于分组的列名> ORDER BY <用于排序的列名>  ROWS BETWEEN ... AND ...)
<窗口函数> OVER (PARTITION BY <用于分组的列名> ORDER BY <用于排序的列名> RANGE BETWEEN ... AND ...)
```

窗口函数的位置可以放两类函数：

| 类别 | 函数 |
| :--- | :--- |
| 专用窗口函数 | `lead`、`lag`、`first_value`、`last_value`、`rank`、`dense_rank`、`row_number` 等 |
| 聚合函数 | `sum`、`avg`、`max`、`min`、`count` 等 |

下面用上一课创建的 `hrs` 数据库举例。

#### 2.3 例子 1：月薪第 4 到第 6 名

查询按月薪从高到低排在第 4 到第 6 名的员工的姓名和月薪：

```SQL
SELECT *
  FROM (SELECT `ename`
             , `sal`
             , ROW_NUMBER() over (ORDER BY `sal` DESC) AS `rk`
	      FROM `tb_emp`) AS `temp`
 WHERE `rk` between 4 and 6;
```

::: note `row_number`、`rank` 与 `dense_rank`

上面使用的 `row_number()` 可以为每条记录生成一个行号。实际工作中可以根据需要把它替换为 `rank()` 或 `dense_rank()`，三者的区别可以参考官方文档，或阅读[《通俗易懂的学会：SQL窗口函数》](https://zhuanlan.zhihu.com/p/92654574)进行了解。

原文还给出了 MySQL 8 以前版本的兼容写法，这也是当时的背景：

```SQL
select `rank`, `ename`, `sal` from (
       select @a:=@a+1 as `rank`, `ename`, `sal`
       from `tb_emp`, (select @a:=0) as t1 order by `sal` desc
) as `temp` where `rank` between 4 and 6;
```

:::

#### 2.4 例子 2：每个部门月薪最高的两人

查询每个部门月薪最高的两名的员工的姓名和部门名称：

```SQL
select `ename`, `sal`, `dname`
from (
    select
        `ename`, `sal`, `dno`,
        rank() over (partition by `dno` order by `sal` desc) as `rank`
    from `tb_emp`
) as `temp` natural join `tb_dept` where `rank`<=2;
```

::: note MySQL 8 以前的写法

原文说明：在 MySQL 8 以前的版本，可以通过下面的方式完成类似的操作。

```SQL
select `ename`, `sal`, `dname` from `tb_emp` as `t1`
natural join `tb_dept`
where (
        select count(*) from `tb_emp` as `t2`
        where `t1`.`dno`=`t2`.`dno` and `t2`.`sal`>`t1`.`sal`
)<2 order by `dno` asc, `sal` desc;
```

:::

---

### 写在最后

这两个新特性解决的都是「结构化太死板」的老问题：

1. **JSON 类型**——把不固定、可能增减的字段收进一个列，配合 `JSON_EXTRACT`、`->>`、`MEMBER OF`、`JSON_CONTAINS`、`JSON_OVERLAPS` 查询
2. **窗口函数**——`OVER (PARTITION BY ... ORDER BY ...)` 在保留每条记录的同时完成排名和统计
3. **版本意识**——JSON 从 5.7 起可用，窗口函数从 8.0 起可用；老版本有替代写法，但更绕

> 技术会更新，版本背景会过时，「让数据更好存、更好查」这个目标不会变。
