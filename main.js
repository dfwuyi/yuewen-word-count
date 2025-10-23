const { Plugin, Notice } = require('obsidian');

module.exports = class YuewenStatsPlugin extends Plugin {
	
	async onload() {
		console.log('加载阅文字数统计插件');
		
		// 添加状态栏项目
		this.statusBarEl = this.addStatusBarItem();
		this.statusBarEl.setText('阅文: --字');
		
		// 添加命令
		this.addCommand({
			id: 'show-yuewen-count',
			name: '显示阅文字数',
			callback: () => this.showWordCount()
		});
		
		// 监听活动文件变化
		this.registerEvent(
			this.app.workspace.on('file-open', (file) => {
				this.updateStatusBar();
				this.setupRealTimeUpdate();
			})
		);
		
		// 监听编辑器内容变化（实时统计）
		this.registerEvent(
			this.app.workspace.on('editor-change', (editor, info) => {
				this.updateStatusBar();
			})
		);
		
		// 监听活动标签页变化
		this.registerEvent(
			this.app.workspace.on('active-leaf-change', () => {
				this.updateStatusBar();
				this.setupRealTimeUpdate();
			})
		);
		
		// 初始更新
		this.updateStatusBar();
		this.setupRealTimeUpdate();
	}
	
	// 设置实时更新
	setupRealTimeUpdate() {
		if (this.updateTimer) {
			clearTimeout(this.updateTimer);
		}
		
		this.updateTimer = setTimeout(() => {
			this.updateStatusBar();
		}, 500);
	}
	
	// 阅文风格字数统计 - 细化规则
	countYuewenWords(text) {
		if (!text) return 0;
		
		let count = 0;
		
		// 逐字符处理
		let i = 0;
		while (i < text.length) {
			const char = text[i];
			
			// 1. 中文字符 - 直接计数
			if (/[\u4e00-\u9fa5]/.test(char)) {
				count++;
				i++;
			}
			// 2. 标点符号 - 每个标点单独计1字（包括单引号和双引号）
			else if (/[，。！？；：'"‘’“”·（）【】《》、…—~!@#$%^&*()_+=[\]{}|;:'",.<>?/\\×÷±≠≈≤≥¥€£§¶©®™°‰ 　～]/.test(char)) {
				count++;
				i++;
			}
			// 3. 连续字符组合（字母、数字、连接符等）- 整个组合计1字
			else if (this.isContinuousChar(char)) {
				// 读取整个连续组合
				let combo = '';
				while (i < text.length && this.isContinuousChar(text[i])) {
					combo += text[i];
					i++;
				}
				count++; // 整个组合计1字
				
				// 调试输出
				console.log(`连续组合: "${combo}" -> 1字`);
			}
			// 4. 其他字符（空格、换行、制表符等）- 跳过不计数
			else {
				i++;
			}
		}
		
		return count;
	}
	
	// 判断是否为连续组合字符
	isContinuousChar(char) {
		// 允许的字符：字母、数字、数学符号、连接符等
		return /[a-zA-Z0-9]/.test(char) ||        // 字母数字
			   /[+\-*/.=_<>]/.test(char) ||       // 数学符号和连接符
			   /[°′″]/.test(char);                // 特殊符号
	}
	
	// 更新状态栏
	async updateStatusBar() {
		const activeView = this.app.workspace.getActiveViewOfType(require('obsidian').MarkdownView);
		
		if (activeView) {
			try {
				const content = activeView.editor.getValue();
				const count = this.countYuewenWords(content);
				this.statusBarEl.setText(`阅文: ${count}字`);
			} catch (error) {
				this.statusBarEl.setText('阅文: 错误');
			}
		} else {
			this.statusBarEl.setText('阅文: --字');
		}
	}
	
	// 显示详细统计（带测试用例）
	async showWordCount() {
		const activeView = this.app.workspace.getActiveViewOfType(require('obsidian').MarkdownView);
		
		if (activeView) {
			try {
				const content = activeView.editor.getValue();
				const yuewenCount = this.countYuewenWords(content);
				
				// 测试用例演示
				const testCases = [
					"1.5", "2+3", "1+1=2", "f117", "15promax", 
					"ok!", "nihao.hehe", "ming-tian", "hello_world",
					"温度25°C", "角度45°30′", "变量名user_name",
					"价格$199.99", "版本v2.0.1", "文件test.txt",
					"'", "''", "\"", "\"\"", "'hello'", "\"world\""
				];
				
				let testResults = "📋 测试用例:\n";
				testCases.forEach(testCase => {
					const count = this.countYuewenWords(testCase);
					testResults += `"${testCase}" → ${count}字\n`;
				});
				
				// 当前文件分析
				let debugInfo = "当前文件分析:\n";
				let charCount = 0;
				
				for (let i = 0; i < Math.min(content.length, 100); i++) {
					const char = content[i];
					let type = "其他";
					
					if (/[\u4e00-\u9fa5]/.test(char)) {
						type = "中文";
						charCount++;
					} else if (/[，。！？；："'（）【】《》、…—~!@#$%^&*()_+=[\]{}|;:'",.<>?/\\]/.test(char)) {
						type = "标点";
						charCount++;
					} else if (this.isContinuousChar(char)) {
						// 检查是否是连续组合的开始
						if (i === 0 || !this.isContinuousChar(content[i-1])) {
							type = "组合开始";
							charCount++;
						} else {
							type = "组合继续";
						}
					}
					
					// 显示特殊字符的转义形式
					const displayChar = char === ' ' ? '□' : 
									   char === '\n' ? '↵' : 
									   char === '\t' ? '→' : char;
					
					debugInfo += `"${displayChar}" - ${type}\n`;
				}
				
				if (content.length > 100) {
					debugInfo += "...(更多字符)\n";
				}
				
				new Notice(`📊 字数统计\n阅文字数: ${yuewenCount}字\n\n${testResults}\n${debugInfo}`);
			} catch (error) {
				new Notice('读取文件失败: ' + error.message);
			}
		} else {
			new Notice('请先打开一个Markdown文件');
		}
	}
	
	onunload() {
		console.log('卸载阅文字数统计插件');
		if (this.updateTimer) {
			clearTimeout(this.updateTimer);
		}
	}
}
