# 工厂物料管理系统前端

基于 Vue 3、Vite、Element Plus 的工厂物料管理系统前端，提供登录、仪表盘、物料台账、库存查询、入库/出库/报损、供应商管理、系统管理等页面。

## 技术栈

- Vue 3
- Vite 7
- Vue Router
- Pinia
- Element Plus
- Axios
- xlsx

## 项目结构

```text
src
├─ layout        主布局与导航框架
├─ router        路由配置与登录守卫
├─ stores        Pinia 状态管理
├─ utils         请求封装与格式化工具
└─ views
   ├─ material   物料页面
   ├─ stock      库存页面
   ├─ supplier   供应商页面
   ├─ system     用户/角色/字典/日志页面
   └─ warehouse  入库/出库/报损页面
```

## 功能概览

- 登录页
- 仪表盘
- 物料台账
- 库存查询
- 入库管理
- 出库管理
- 报损管理
- 供应商管理
- 用户管理
- 角色管理
- 字典管理
- 日志管理
- 个人中心

## 环境要求

- Node.js `^20.19.0 || >=22.12.0`
- npm 10+

## 安装依赖

```bash
npm install
```

## 本地开发

```bash
npm run dev
```

默认会启动 Vite 开发服务器。

## 打包构建

```bash
npm run build
```

## 预览构建结果

```bash
npm run preview
```

## 路由说明

当前前端主要路由包括：

- `/login`
- `/dashboard`
- `/material/list`
- `/stock/list`
- `/warehouse/inbound`
- `/warehouse/outbound`
- `/warehouse/damage`
- `/supplier/list`
- `/system/user`
- `/system/role`
- `/system/dict`
- `/system/log`
- `/profile`

项目在路由层做了基础登录态守卫，未登录会跳转到登录页。

## 状态管理

Pinia Store 主要用于：

- 保存用户登录信息
- 保存菜单信息
- 控制登录态

## 接口对接

前端通过 `src/utils/request.js` 统一封装请求，默认对接后端接口。

推荐开发时保持以下服务同时运行：

- 前端：Vite Dev Server
- 后端：Spring Boot
- 数据库：MySQL / Docker Compose

## UI 说明

项目当前采用后台管理系统布局：

- 左侧菜单导航
- 顶部面包屑与用户信息
- 主内容区页面切换
- Dashboard 展示库存预警和统计卡片

## 开发建议

- 继续统一接口错误处理
- 继续完善菜单权限与页面权限的联动
- 补充组件级复用，例如表单弹窗、分页表格封装
- 增加环境变量配置，区分开发和生产 API 地址
