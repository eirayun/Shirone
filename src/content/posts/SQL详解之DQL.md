---
title: SQL 详解之 DQL：把数据查出来
published: 2026-09-18
description: "《Python 100 天》SQL 系列学习笔记：投影与筛选、模糊匹配与空值、去重排序分页、聚合分组、子查询与表连接，以及 MySQL 常用运算符和函数速查。"
category: 教程
tags: [SQL, MySQL, DQL]
series: "python-100-days"
seriesOrder: 25

gallery: false
pinned: false
draft: false
---
::github{repo="jackfrued/Python-100-Days"}

前面建好了学校选课系统的库表，也用 DML 插入了数据，接下来就是最常用的部分：**把数据查出来**。DQL（Data Query Language）的核心就是 `SELECT`，无论开发人员还是数据分析师，都靠它从关系数据库里拿到想要的结果。

查询看着只是「取数据」，真正难的是精确描述「取哪些行、哪些列、按什么顺序、要不要汇总」。这一篇沿着原来的例子，把投影、筛选、模糊匹配、聚合分组、子查询和连接串成一条线，最后附上运算符和函数速查表。

建议先把建库建表的 DDL 和插入数据的 DML 重新执行一次，确保表和数据没问题，再跟着下面的语句一条条跑。

---

### 一、投影、筛选与简单计算

最基础的查询是 `SELECT 列 FROM 表`，列出需要的列叫**投影**，用 `AS` 起别名能让结果更容易读；加上 `WHERE` 就是**筛选**，只留下满足条件的行。

#### 1.1 查询所有列与投影别名

```SQL
USE school;

-- 查询所有学生的所有信息
SELECT stu_id,
       stu_name,
       stu_sex,
       stu_birth,
       stu_addr,
       col_id
  FROM tb_student;

-- 查询学生的学号、姓名和籍贯(投影和别名)
SELECT stu_id AS 学号,
       stu_name AS 姓名,
       stu_addr AS 籍贯
  FROM tb_student;

-- 查询所有课程的名称及学分(投影和别名)
SELECT cou_name AS 课程名称,
       cou_credit AS 学分
  FROM tb_course;
```

#### 1.2 数据筛选

`WHERE` 后面可以是比较运算，也可以用 `AND` / `OR` 组合多个条件；连续区间用 `BETWEEN...AND...` 更简洁，奇偶判断可以用 `MOD` 取余。

::: details 条件筛选：比较、区间与奇偶

```SQL
-- 查询所有女学生的姓名和出生日期(数据筛选)
SELECT stu_name,
       stu_birth
  FROM tb_student
 WHERE stu_sex = 0;

-- 查询籍贯为“四川成都”的女学生的姓名和出生日期(数据筛选)
SELECT stu_name,
       stu_birth
  FROM tb_student
 WHERE stu_sex = 0
       AND stu_addr = '四川成都';

-- 查询籍贯为“四川成都”或者性别是女的学生(数据筛选)
SELECT stu_name,
       stu_birth
  FROM tb_student
 WHERE stu_sex = 0
       OR stu_addr = '四川成都';

-- 查询所有80后学生的姓名、性别和出生日期(数据筛选)
SELECT stu_name,
       stu_sex,
       stu_birth
  FROM tb_student
 WHERE '1980-1-1' <= stu_birth
       AND stu_birth <= '1989-12-31';

SELECT stu_name,
       stu_sex,
       stu_birth
  FROM tb_student
 WHERE stu_birth BETWEEN '1980-1-1' AND '1989-12-31';

-- 查询学分大于2的课程的名称和学分(数据筛选)
SELECT cou_name,
       cou_credit
  FROM tb_course
 WHERE cou_credit > 2;

-- 查询学分是奇数的课程的名称和学分(数据筛选)
SELECT cou_name,
       cou_credit
  FROM tb_course
 WHERE cou_credit MOD 2 <> 0;

-- 查询选择选了1111的课程考试成绩在90分以上的学生学号(数据筛选)
SELECT stu_id
  FROM tb_record
 WHERE cou_id = 1111
       AND score > 90;
```

:::

#### 1.3 把性别码翻译成文字

表里用 `0` / `1` 存性别，展示时可以用 `CASE...WHEN...THEN...ELSE...END` 翻译，也可以用 `IF` 简写。

::: details CASE 与 IF 两种写法

```SQL
-- 查询名字叫“杨过”的学生的姓名和性别(数据筛选)
SELECT stu_name AS 姓名,
       CASE stu_sex WHEN 1 THEN '男' ELSE '女' END AS 性别
  FROM tb_student
 WHERE stu_name = '杨过';

SELECT stu_name AS 姓名,
       IF(stu_sex, '男', '女') AS 性别
  FROM tb_student
 WHERE stu_name = '杨过';
```

:::

---

### 二、模糊匹配、空值与集合运算

精确条件之外，经常还要按「包含什么字符」「有没有填」来查。这一组例子涉及 `LIKE` 通配符、正则 `REGEXP`、空值判断和 `UNION` 并集。

#### 2.1 LIKE 通配符与正则

`%` 匹配零个或任意多个字符，`_` 只匹配一个字符；更复杂的模式可以用 `REGEXP` 写正则。

| 匹配符 | 含义 | 例子 |
| :--- | :--- | :--- |
| `%` | 零个或任意多个字符 | `'杨%'` 匹配所有姓杨的名字 |
| `_` | 任意一个字符 | `'杨_'` 匹配姓杨且名字共两个字 |
| `REGEXP` | 正则表达式匹配 | `'[林杨][\\u4e00-\\u9fa5]{2}'` 匹配姓杨或姓林的三个字名字 |

::: details LIKE 与 REGEXP 示例

```SQL
-- 查询姓“杨”的学生姓名和性别(模糊匹配)
-- 通配符 % 匹配零个或任意多个字符
SELECT stu_name AS 姓名,
       CASE stu_sex WHEN 1 THEN '男' ELSE '女' END AS 性别
  FROM tb_student
 WHERE stu_name LIKE '杨%';

-- 查询姓“杨”名字两个字的学生姓名和性别(模糊匹配)
-- 通过符 _ 匹配一个字符
SELECT stu_name AS 姓名,
       CASE stu_sex WHEN 1 THEN '男' ELSE '女' END AS 性别
  FROM tb_student
 WHERE stu_name LIKE '杨_';

-- 查询姓“杨”名字三个字的学生姓名和性别(模糊匹配)
SELECT stu_name AS 姓名,
       CASE stu_sex WHEN 1 THEN '男' ELSE '女' END AS 性别
  FROM tb_student
 WHERE stu_name LIKE '杨__';

-- 查询学号最后一位是3的学生的学号和姓名(模糊匹配)
SELECT stu_id,
       stu_name
  FROM tb_student
 WHERE stu_id LIKE '%3';

-- 查询名字中有“不”字或“嫣”字的学生的学号和姓名(模糊匹配和并集运算)
SELECT stu_id,
       stu_name
  FROM tb_student
 WHERE stu_name LIKE '%不%'
       OR stu_name LIKE '%嫣%';

-- 查询姓“杨”或姓“林”名字三个字的学生的学号和姓名(正则表达式模糊匹配)
SELECT stu_id,
       stu_name
  FROM tb_student
 WHERE stu_name REGEXP '[林杨][\\u4e00-\\u9fa5]{2}';
```

:::

#### 2.2 空值处理

空字符串和 `NULL` 是两回事：用 `TRIM` 去掉首尾空格后再判空，配合 `IS NULL` / `IS NOT NULL` 才能把「没录入」和「录了非空值」区分开。

::: details 空值处理示例

```SQL
-- 查询没有录入籍贯的学生姓名(空值处理)
SELECT stu_name
  FROM tb_student
 WHERE TRIM(stu_addr) = ''
       OR stu_addr is null;

-- 查询录入了籍贯的学生姓名(空值处理)
SELECT stu_name
  FROM tb_student
 WHERE TRIM(stu_addr) <> ''
       AND stu_addr is not null;
```

:::

#### 2.3 UNION 并集

同一个条件也可以用 `UNION` 把两次查询的结果并起来，效果等价于上面的 `OR`。

::: details 并集运算示例

```SQL
-- 查询名字中有“不”字或“嫣”字的学生的学号和姓名(模糊匹配和并集运算)
SELECT stu_id,
       stu_name
  FROM tb_student
 WHERE stu_name LIKE '%不%'
 UNION
SELECT stu_id,
       stu_name
  FROM tb_student
 WHERE stu_name LIKE '%嫣%';
```

:::

---

### 三、去重与排序

`DISTINCT` 用来去掉重复行，`ORDER BY` 决定结果顺序，默认 `ASC` 升序，`DESC` 降序。

#### 3.1 DISTINCT 去重

::: details 去重示例

```SQL
-- 查询学生选课的所有日期(去重)
SELECT DISTINCT sel_date
  FROM tb_record;

-- 查询学生的籍贯(去重)
SELECT DISTINCT stu_addr
  FROM tb_student
 WHERE TRIM(stu_addr) <> ''
       AND stu_addr is not null;
```

:::

#### 3.2 排序与日期计算

先用 `ORDER BY stu_birth ASC` 按生日升序排出年龄从大到小；如果想直接显示年龄，可以用 `DATEDIFF` 算出天数再除以 365 并向下取整。

::: details 排序与年龄换算示例

```SQL
-- 查询男学生的姓名和生日按年龄从大到小排列(排序)
SELECT stu_name,
       stu_birth
  FROM tb_student
 WHERE stu_sex = 1
 ORDER BY stu_birth ASC;

-- 补充：将上面的生日换算成年龄(日期函数、数值函数)
SELECT stu_name AS 姓名,
       FLOOR(DATEDIFF(CURDATE(), stu_birth) / 365) AS 年龄
  FROM tb_student
 WHERE stu_sex = 1
 ORDER BY 年龄 DESC;
```

:::

---

### 四、聚合函数与分组

聚合函数把多行「压缩」成一行结果；配合 `GROUP BY` 可以按类别分别统计，`HAVING` 则是对分组后的结果再筛选。

| 函数 | 用途 |
| :--- | :--- |
| `MIN` / `MAX` | 求最小值 / 最大值 |
| `AVG` | 求平均值 |
| `SUM` | 求和 |
| `COUNT` | 统计行数 |
| `STDDEV` / `VARIANCE` | 标准差 / 方差 |
| `ROUND` | 四舍五入到指定精度（常与聚合函数搭配） |

#### 4.1 聚合函数

::: details 聚合函数示例

```SQL
-- 查询年龄最大的学生的出生日期(聚合函数)
SELECT MIN(stu_birth)
  FROM tb_student;

-- 查询年龄最小的学生的出生日期(聚合函数)
SELECT MAX(stu_birth)
  FROM tb_student;

-- 查询编号为1111的课程考试成绩的最高分(聚合函数)
SELECT MAX(score)
  FROM tb_record
 WHERE cou_id = 1111;

-- 查询学号为1001的学生考试成绩的最低分、最高分、平均分、标准差、方差(聚合函数)
SELECT MIN(score) AS 最低分,
       MAX(score) AS 最高分,
       ROUND(AVG(score), 1) AS 平均分,
       STDDEV(score) AS 标准差,
       VARIANCE(score) AS 方差
  FROM tb_record
 WHERE stu_id = 1001;

-- 查询学号为1001的学生考试成绩的平均分，如果有null值，null值算0分(聚合函数)
SELECT ROUND(SUM(score) / COUNT(*), 1) AS 平均分
  FROM tb_record
 WHERE stu_id = 1001;
```

:::

#### 4.2 GROUP BY 与 WITH ROLLUP

`GROUP BY` 按列分组，`WITH ROLLUP` 会在分组结果最后再补一行汇总。

::: details 分组与汇总示例

```SQL
-- 查询男女学生的人数(分组和聚合函数)
SELECT CASE stu_sex WHEN 1 THEN '男' ELSE '女' END AS 性别,
       COUNT(*) AS 人数
  FROM tb_student
 GROUP BY stu_sex;

-- 查询每个学院学生人数(分组和聚合函数)
SELECT col_id AS 学院编号,
       COUNT(*) AS 人数
  FROM tb_student
 GROUP BY col_id
  WITH ROLLUP;

-- 查询每个学院男女学生人数(分组和聚合函数)
SELECT col_id AS 学院编号,
       CASE stu_sex WHEN 1 THEN '男' ELSE '女' END AS 性别,
       COUNT(*) AS 人数
  FROM tb_student
 GROUP BY col_id, stu_sex;

-- 查询每个学生的学号和平均成绩(分组和聚合函数)
SELECT stu_id AS 学号,
       ROUND(AVG(score), 1) AS 平均分
  FROM tb_record
 GROUP BY stu_id;
```

:::

#### 4.3 HAVING 分组后筛选

`WHERE` 作用在分组前，`HAVING` 作用在分组后。两者可以同时出现，再配合 `ORDER BY` 排序。

::: details 分组后筛选示例

```SQL
-- 查询平均成绩大于等于90分的学生的学号和平均成绩(分组后的数据筛选)
SELECT stu_id AS 学号,
       ROUND(AVG(score), 1) AS 平均分
  FROM tb_record
 GROUP BY stu_id
HAVING 平均分 >= 90;

-- 查询1111、2222、3333三门课程平均成绩大于等于90分的学生的学号和平均成绩(分组前后的数据筛选)
SELECT stu_id AS 学号,
       ROUND(AVG(score), 1) AS 平均分
  FROM tb_record
 WHERE cou_id in (1111, 2222, 3333)
 GROUP BY stu_id
HAVING 平均分 >= 90
 ORDER BY 平均分 ASC;
```

:::

---

### 五、子查询与表连接

当一个查询需要另一个查询的结果作为条件，或者要把多张表的列拼在一起时，就用到子查询和连接。

#### 5.1 子查询

子查询可以出现在 `WHERE` 里做条件，也可以和 `IN`、集合运算结合。

::: details 子查询示例

```SQL
-- 查询年龄最大的学生的姓名(子查询)
SELECT stu_name
  FROM tb_student
 WHERE stu_birth = (SELECT MIN(stu_birth)
                      FROM tb_student);

-- 查询选了两门以上的课程的学生姓名(子查询和集合运算)
SELECT stu_name
  FROM tb_student
 WHERE stu_id in (SELECT stu_id
                    FROM tb_record
                   GROUP BY stu_id
                  HAVING COUNT(*) > 2);
```

:::

#### 5.2 表连接

同一组「学生 + 学院」或「学生 + 课程 + 成绩」，可以有多种等价写法。

| 写法 | 说明 |
| :--- | :--- |
| `FROM t1, t2 WHERE ...` | 老式写法，在 `WHERE` 里写连接条件 |
| `INNER JOIN ... ON ...` | 内连接，只保留两边匹配的行 |
| `NATURAL JOIN` | 自然连接，按同名列自动匹配 |
| `CROSS JOIN` | 交叉连接，返回两表的笛卡尔积 |
| `LEFT JOIN` | 左外连接，保留左表全部行 |
| `UNION` 拼左/右外连接 | 模拟全外连接（MySQL 当时不支持全外连接） |

::: details 学生与学院：四种连接写法

```SQL
-- 查询学生的姓名、生日和所在学院名称(表连接)
SELECT stu_name,
       stu_birth,
       col_name
  FROM tb_student AS t1, tb_college AS t2
 WHERE t1.col_id = t2.col_id;

SELECT stu_name,
       stu_birth,
       col_name
  FROM tb_student INNER JOIN tb_college
       ON tb_student.col_id = tb_college.col_id;

SELECT stu_name,
       stu_birth,
       col_name
  FROM tb_student NATURAL JOIN tb_college;

SELECT stu_name,
       stu_birth,
       col_name
  FROM tb_student CROSS JOIN tb_college;
```

:::

::: details 学生、课程与成绩：三种连接写法

```SQL
-- 查询学生姓名、课程名称以及成绩(表连接)
SELECT stu_name,
       cou_name,
       score
  FROM tb_student, tb_course, tb_record
 WHERE tb_student.stu_id = tb_record.stu_id
       AND tb_course.cou_id = tb_record.cou_id
       AND score is not null;

SELECT stu_name,
       cou_name,
       score
  FROM tb_student
       INNER JOIN tb_record
           ON tb_student.stu_id = tb_record.stu_id
       INNER JOIN tb_course
           ON tb_course.cou_id = tb_record.cou_id
 WHERE score is not null;

SELECT stu_name,
       cou_name,
       score
  FROM tb_student
       NATURAL JOIN tb_record
       NATURAL JOIN tb_course
 WHERE score is not null;
```

:::

::: note 关于全外连接

原文说明：MySQL 目前的版本不支持全外连接，上面我们通过 `union` 操作，将左外连接和右外连接的结果求并集实现全外连接的效果。可以通过下面的图来加深对连表操作的认识。

<img src="http://localhost/mypic/20211121135117.png" style="zoom:50%">

:::

#### 5.3 分页查询

`LIMIT` 限制返回条数，`OFFSET` 指定跳过多少条；`LIMIT 10, 5` 表示从第 11 条起取 5 条。

::: details 分页查询示例

```SQL
-- 补充：上面的查询结果取前5条数据(分页查询)
SELECT stu_name,
       cou_name,
       score
  FROM tb_student
       NATURAL JOIN tb_record
       NATURAL JOIN tb_course
 WHERE score is not null
 ORDER BY cou_id ASC, score DESC
 LIMIT 5;

-- 补充：上面的查询结果取第6-10条数据(分页查询)
SELECT stu_name,
       cou_name,
       score
  FROM tb_student
       NATURAL JOIN tb_record
       NATURAL JOIN tb_course
 WHERE score is not null
 ORDER BY cou_id ASC, score DESC
 LIMIT 5
OFFSET 5;

-- 补充：上面的查询结果取第11-15条数据(分页查询)
SELECT stu_name,
       cou_name,
       score
  FROM tb_student
       NATURAL JOIN tb_record
       NATURAL JOIN tb_course
 WHERE score is not null
 ORDER BY cou_id ASC, score DESC
 LIMIT 10, 5;
```

:::

#### 5.4 派生表与左外连接

把子查询的结果当作一张临时表再连接时，必须给它起别名；想保留「一门课都没选」的学生，就用 `LEFT JOIN` 配合 `COALESCE` 把空值补成 0。

::: details 派生表与左外连接示例

```SQL
-- 查询选课学生的姓名和平均成绩(子查询和表连接)
-- Error Code: 1248. Every derived table must have its own alias
SELECT stu_name,
       avg_score
  FROM tb_student
       NATURAL JOIN (SELECT stu_id,
                            ROUND(AVG(score), 1) AS avg_score
                       FROM tb_record
                      GROUP BY stu_id) as tmp;

-- 查询学生的姓名和选课的数量(子查询和表连接)
SELECT stu_name,
       total
  FROM tb_student
       NATURAL JOIN (SELECT stu_id,
                            COUNT(*) AS total
                       FROM tb_record
                      GROUP BY stu_id) as tmp;

-- 查询每个学生的姓名和选课数量(子查询和左外连接)
SELECT stu_name AS 姓名,
       COALESCE(total, 0) AS 选课数量
  FROM tb_student AS t1
       LEFT JOIN (SELECT stu_id,
                         COUNT(*) AS total
                    FROM tb_record
                   GROUP BY stu_id) AS t2
           ON t1.stu_id = t2.stu_id;
```

:::

---

### 六、运算符与函数速查

查询的 `SELECT` 及 `WHERE`、`ORDER BY`、`HAVING` 等子句里都能用运算符和函数，这里把原笔记里的清单整理成速查表。

#### 6.1 运算符

MySQL 支持多种类型的运算符：

| 类型 | 运算符 |
| :--- | :--- |
| 算术运算符 | `+`、`-`、`*`、`/`、`%` |
| 比较运算符 | `=`、`<>`、`<=>`、`<`、`<=`、`>`、`>=`、`BETWEEN...AND...`、`IN`、`IS NULL`、`IS NOT NULL`、`LIKE`、`RLIKE`、`REGEXP` |
| 逻辑运算符 | `NOT`、`AND`、`OR`、`XOR` |
| 位运算符 | `&`、`|`、`^`、`~`、`>>`、`<<` |

#### 6.2 常用函数

**字符串函数：**

| 函数 | 功能 |
| :--- | :--- |
| `CONCAT` | 将多个字符串连接成一个字符串 |
| `FORMAT` | 将数值格式化成字符串并指定保留几位小数 |
| `FROM_BASE64` / `TO_BASE64` | BASE64 解码 / 编码 |
| `BIN` / `OCT` / `HEX` | 将数值转换成二进制 / 八进制 / 十六进制字符串 |
| `LOCATE` | 在字符串中查找一个子串的位置 |
| `LEFT` / `RIGHT` | 返回一个字符串左边 / 右边指定长度的字符 |
| `LENGTH` / `CHAR_LENGTH` | 返回字符串的长度，以字节 / 字符为单位 |
| `LOWER` / `UPPER` | 返回字符串的小写 / 大写形式 |
| `LPAD` / `RPAD` | 如果字符串的长度不足，在字符串左边 / 右边填充指定的字符 |
| `LTRIM` / `RTRIM` | 去掉字符串前面 / 后面的空格 |
| `ORD` / `CHAR` | 返回字符对应的编码 / 返回编码对应的字符 |
| `STRCMP` | 比较字符串，返回 -1、0、1 分别表示小于、等于、大于 |
| `SUBSTRING` | 返回字符串指定范围的子串 |

**数值函数：**

| 函数 | 功能 |
| :--- | :--- |
| `ABS` | 返回一个数的绝对值 |
| `CEILING` / `FLOOR` | 返回一个数上取整 / 下取整的结果 |
| `CONV` | 将一个数从一种进制转换成另一种进制 |
| `CRC32` | 计算循环冗余校验码 |
| `EXP` / `LOG` / `LOG2` / `LOG10` | 计算指数 / 对数 |
| `POW` | 求幂 |
| `RAND` | 返回 `[0,1)` 范围的随机数 |
| `ROUND` | 返回一个数四舍五入后的结果 |
| `SQRT` | 返回一个数的平方根 |
| `TRUNCATE` | 截断一个数到指定的精度 |
| `SIN` / `COS` / `TAN` / `COT` / `ASIN` / `ACOS` / `ATAN` | 三角函数 |

**时间日期函数：**

| 函数 | 功能 |
| :--- | :--- |
| `CURDATE` / `CURTIME` / `NOW` | 获取当前日期 / 时间 / 日期和时间 |
| `ADDDATE` / `SUBDATE` | 将两个日期表达式相加 / 相减并返回结果 |
| `DATE` / `TIME` | 从字符串中获取日期 / 时间 |
| `YEAR` / `MONTH` / `DAY` | 从日期中获取年 / 月 / 日 |
| `HOUR` / `MINUTE` / `SECOND` | 从时间中获取时 / 分 / 秒 |
| `DATEDIFF` / `TIMEDIFF` / `TIMESTAMPDIFF` | 返回两个时间日期表达式相差多少天 / 小时 |
| `MAKEDATE` / `MAKETIME` | 制造一个日期 / 时间 |

**流程控制函数：**

| 函数 | 功能 |
| :--- | :--- |
| `IF` | 根据条件是否成立返回不同的值 |
| `IFNULL` | 如果为 NULL 则返回指定的值，否则就返回本身 |
| `NULLIF` | 两个表达式相等就返回 NULL，否则返回第一个表达式的值 |

**其他常用函数：**

| 函数 | 功能 |
| :--- | :--- |
| `MD5` / `SHA1` / `SHA2` | 返回字符串对应的哈希摘要 |
| `CHARSET` / `COLLATION` | 返回字符集 / 校对规则 |
| `USER` / `CURRENT_USER` | 返回当前用户 |
| `DATABASE` | 返回当前数据库名 |
| `VERSION` | 返回当前数据库版本 |
| `FOUND_ROWS` / `ROW_COUNT` | 返回查询到的行数 / 受影响的行数 |
| `LAST_INSERT_ID` | 返回最后一个自增主键的值 |
| `UUID` / `UUID_SHORT` | 返回全局唯一标识符 |

---

### 写在最后

DQL 的语句看着多，拆开其实是几组可复用的零件：

1. **投影与筛选**——`SELECT ... AS` 决定看哪些列，`WHERE`、`BETWEEN`、`LIKE` 决定看哪些行
2. **聚合与分组**——`GROUP BY` 分类，`HAVING` 筛分组结果，`WHERE` 筛分组前的行
3. **连接与子查询**——多表查询先想清楚连接条件，派生表别忘了起别名
4. **函数速查**——字符串、数值、日期、流程控制函数都在子句里随手可用

> 把上面的查询在 school 库里亲手跑一遍，比背语法表有用得多。
