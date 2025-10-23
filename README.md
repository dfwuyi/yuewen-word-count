# yuewen-word-count

一个基于阅文集团旗下作家助手统计方式的 Obsidian 字数统计插件。

## 功能特点

- 📊 采用阅文集团作家助手的专业统计标准
- 🔢 精确统计中文字数、英文字数、标点符号
- 📈 实时显示写作进度
- 🎯 专为网络文学作者优化

## 安装方法

### 手动安装

1. 下载插件文件：
   - `main.js`
   - `manifest.json` 
   - `styles.css`

2. 在 Obsidian 库的插件目录中创建文件夹：
   ```
   /你的Obsidian库/.obsidian/plugins/yuewen-word-count/
   ```

3. 将三个文件放入该文件夹

4. 重启 Obsidian 并启用插件

### 文件夹结构
```
你的Obsidian库/
└── .obsidian/
    └── plugins/
        └── yuewen-word-count/
            ├── main.js
            ├── manifest.json
            └── styles.css
```

## 使用说明

1. 安装完成后，在 Obsidian 设置中启用 "yuewen-word-count" 插件
2. 插件会自动统计当前文档的字数
3. 字数统计结果将显示在界面指定位置

## 统计标准

本插件严格遵循阅文集团作家助手的统计规则：
- 小范围测试，在obsidian中插件统计字数和作家助手相同
