# UPC Vedio

#### 介绍
视频 web 应用，包含视频展示、评论、用户管理等功能。

#### 软件架构
本项目主要由以下几个部分组成：
- **数据库**：使用 MySQL 存储视频、用户、评论等相关数据，包含 `vedios`、`session_id`、`comments` 和 `users` 四张表。
- **后端**：使用 Go 语言编写，处理业务逻辑和数据库交互。
- **前端**：提供用户界面，与后端进行数据交互。

#### 安装教程

1. **安装 MySQL 数据库**
    - 下载并安装适合你操作系统的 MySQL 版本。
    - 启动 MySQL 服务。
    - 创建一个新的数据库，例如 `video_website`。

2. **创建数据库表**
    - 打开 MySQL 命令行或使用 MySQL 管理工具（如 Navicat）。
    - 执行以下 SQL 语句创建所需的表：

```sql
-- 创建 vedios 表
CREATE TABLE vedios (
    id int NOT NULL AUTO_INCREMENT,
    title varchar(255) NOT NULL,
    description text,
    author_id int NOT NULL,
    views int NOT NULL,
    video_url varchar(255),
    cover_url varchar(255),
    upload_time varchar(255),
    PRIMARY KEY (id)
);

-- 创建 session_id 表
CREATE TABLE session_id (
    sessionid varchar(50) NOT NULL,
    id int,
    PRIMARY KEY (sessionid)
);

-- 创建 comments 表
CREATE TABLE comments (
    id int NOT NULL AUTO_INCREMENT,
    vedio_id int NOT NULL,
    user_id int NOT NULL,
    comment text NOT NULL,
    PRIMARY KEY (id)
);

-- 创建 users 表
CREATE TABLE users (
    id int NOT NULL AUTO_INCREMENT,
    username varchar(255) NOT NULL,
    password varchar(255) NOT NULL,
    content text,
    avatar varchar(255),
    pet_name varchar(255),
    PRIMARY KEY (id)
);
```
3. **安装 Go 语言环境**
    - 下载并安装适合你操作系统的 Go 版本。
    - 设置 Go 环境变量，将 Go 的二进制目录添加到系统的 PATH 中。
4. **克隆项目仓库**
    - 使用 Git 克隆项目仓库到本地：
    - `git clone https://github.com/upc-video.git`
5. **编译运行项目**
    - 进入项目目录：
    - `cd video-website`
    - 编译后端代码：
    - `go build`
    - 启动后端服务：
    - `./video-website`
    - 访问前端页面：localhost:8080
    - 或者直接go run main.go
    - 访问前端页面：localhost:8080
6. **配置 MySQL 连接**
    - 在项目的配置文件中，修改 MySQL 连接信息，包括数据库名称、用户名和密码。
    - 确保 MySQL 服务正在运行，并且连接信息正确。
    - 在`Init/Init.go`中修改数据库连接信息
    - 确保数据库连接信息正确，包括数据库名称、用户名和密码。
    - 确保 MySQL 服务正在运行，并且连接信息正确。
    - 确保 MySQL 服务正在运行，并且连接信息正确。