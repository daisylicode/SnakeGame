// 游戏状态管理
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.gameOverElement = document.getElementById('gameOver');
        this.finalScoreElement = document.getElementById('finalScore');
        
        // 游戏状态
        this.gameState = 'ready'; // ready, playing, paused, gameOver
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameSpeed = 150; // 毫秒
        
        // 游戏设置
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 蛇的初始状态
        this.snake = [
            { x: 10, y: 10 }
        ];
        this.dx = 0;
        this.dy = 0;
        
        // 食物位置
        this.food = this.generateFood();
        
        // 绑定事件
        this.bindEvents();
        
        // 初始化显示
        this.updateDisplay();
        this.draw();
    }
    
    bindEvents() {
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (this.gameState === 'playing') {
                this.handleKeyPress(e);
            } else if (e.code === 'Space') {
                e.preventDefault();
                if (this.gameState === 'ready') {
                    this.startGame();
                } else if (this.gameState === 'paused') {
                    this.resumeGame();
                } else if (this.gameState === 'gameOver') {
                    this.restartGame();
                }
            }
        });
        
        // 按钮控制
        document.getElementById('startBtn').addEventListener('click', () => {
            if (this.gameState === 'ready') {
                this.startGame();
            }
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            if (this.gameState === 'playing') {
                this.pauseGame();
            } else if (this.gameState === 'paused') {
                this.resumeGame();
            }
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });
        
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restartGame();
        });
        
        // 难度选择
        document.getElementById('difficultySelect').addEventListener('change', (e) => {
            this.setDifficulty(e.target.value);
        });
    }
    
    handleKeyPress(e) {
        const key = e.code;
        
        // 防止蛇反向移动
        if ((key === 'ArrowUp' || key === 'KeyW') && this.dy !== 1) {
            this.dx = 0;
            this.dy = -1;
        } else if ((key === 'ArrowDown' || key === 'KeyS') && this.dy !== -1) {
            this.dx = 0;
            this.dy = 1;
        } else if ((key === 'ArrowLeft' || key === 'KeyA') && this.dx !== 1) {
            this.dx = -1;
            this.dy = 0;
        } else if ((key === 'ArrowRight' || key === 'KeyD') && this.dx !== -1) {
            this.dx = 1;
            this.dy = 0;
        } else if (key === 'Space') {
            e.preventDefault();
            this.pauseGame();
        }
    }
    
    setDifficulty(difficulty) {
        switch (difficulty) {
            case 'easy':
                this.gameSpeed = 200;
                break;
            case 'medium':
                this.gameSpeed = 150;
                break;
            case 'hard':
                this.gameSpeed = 100;
                break;
        }
        
        if (this.gameState === 'playing') {
            clearInterval(this.gameLoop);
            this.gameLoop = setInterval(() => this.gameUpdate(), this.gameSpeed);
        }
    }
    
    startGame() {
        this.gameState = 'playing';
        this.dx = 1;
        this.dy = 0;
        this.gameLoop = setInterval(() => this.gameUpdate(), this.gameSpeed);
        this.updateButtons();
    }
    
    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            clearInterval(this.gameLoop);
            this.updateButtons();
        }
    }
    
    resumeGame() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.gameLoop = setInterval(() => this.gameUpdate(), this.gameSpeed);
            this.updateButtons();
        }
    }
    
    resetGame() {
        this.gameState = 'ready';
        this.score = 0;
        this.snake = [{ x: 10, y: 10 }];
        this.dx = 0;
        this.dy = 0;
        this.food = this.generateFood();
        clearInterval(this.gameLoop);
        this.gameOverElement.style.display = 'none';
        this.updateDisplay();
        this.updateButtons();
        this.draw();
    }
    
    restartGame() {
        this.resetGame();
        this.startGame();
    }
    
    gameUpdate() {
        if (this.gameState !== 'playing') return;
        
        // 移动蛇头
        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };
        
        // 检查碰撞
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }
        
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.food = this.generateFood();
            this.updateDisplay();
        } else {
            this.snake.pop();
        }
        
        this.draw();
    }
    
    checkCollision(head) {
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // 检查自身碰撞
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                return true;
            }
        }
        
        return false;
    }
    
    generateFood() {
        let food;
        do {
            food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === food.x && segment.y === food.y));
        
        return food;
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        clearInterval(this.gameLoop);
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
        
        this.finalScoreElement.textContent = this.score;
        this.gameOverElement.style.display = 'block';
        this.updateDisplay();
        this.updateButtons();
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
    }
    
    updateButtons() {
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        
        switch (this.gameState) {
            case 'ready':
                startBtn.textContent = '开始游戏';
                startBtn.disabled = false;
                pauseBtn.textContent = '暂停';
                pauseBtn.disabled = true;
                resetBtn.disabled = false;
                break;
            case 'playing':
                startBtn.disabled = true;
                pauseBtn.textContent = '暂停';
                pauseBtn.disabled = false;
                resetBtn.disabled = false;
                break;
            case 'paused':
                startBtn.disabled = true;
                pauseBtn.textContent = '继续';
                pauseBtn.disabled = false;
                resetBtn.disabled = false;
                break;
            case 'gameOver':
                startBtn.disabled = true;
                pauseBtn.textContent = '暂停';
                pauseBtn.disabled = true;
                resetBtn.disabled = false;
                break;
        }
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#2d3748';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格
        this.drawGrid();
        
        // 绘制蛇
        this.drawSnake();
        
        // 绘制食物
        this.drawFood();
    }
    
    drawGrid() {
        this.ctx.strokeStyle = '#4a5568';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    drawSnake() {
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // 蛇头
                this.ctx.fillStyle = '#48bb78';
                this.ctx.fillRect(
                    segment.x * this.gridSize + 2,
                    segment.y * this.gridSize + 2,
                    this.gridSize - 4,
                    this.gridSize - 4
                );
                
                // 蛇头眼睛
                this.ctx.fillStyle = '#2d3748';
                const eyeSize = 3;
                const eyeOffset = 5;
                this.ctx.fillRect(
                    segment.x * this.gridSize + eyeOffset,
                    segment.y * this.gridSize + eyeOffset,
                    eyeSize,
                    eyeSize
                );
                this.ctx.fillRect(
                    segment.x * this.gridSize + this.gridSize - eyeOffset - eyeSize,
                    segment.y * this.gridSize + eyeOffset,
                    eyeSize,
                    eyeSize
                );
            } else {
                // 蛇身
                this.ctx.fillStyle = '#68d391';
                this.ctx.fillRect(
                    segment.x * this.gridSize + 1,
                    segment.y * this.gridSize + 1,
                    this.gridSize - 2,
                    this.gridSize - 2
                );
            }
        });
    }
    
    drawFood() {
        this.ctx.fillStyle = '#e53e3e';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        
        // 食物高光
        this.ctx.fillStyle = '#fc8181';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2 - 3,
            this.food.y * this.gridSize + this.gridSize / 2 - 3,
            3,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new SnakeGame();
    
    // 添加键盘提示
    document.addEventListener('keydown', (e) => {
        if (e.code === 'F1') {
            e.preventDefault();
            alert('游戏控制说明：\n\n方向键或WASD：控制蛇的移动\n空格键：暂停/继续游戏\nF1：显示此帮助');
        }
    });
    
    // 添加触摸控制支持（移动设备）
    let touchStartX = 0;
    let touchStartY = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });
    
    document.addEventListener('touchend', (e) => {
        if (!touchStartX || !touchStartY) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;
        
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // 水平滑动
            if (diffX > 0) {
                // 向左滑动
                game.handleKeyPress({ code: 'ArrowLeft' });
            } else {
                // 向右滑动
                game.handleKeyPress({ code: 'ArrowRight' });
            }
        } else {
            // 垂直滑动
            if (diffY > 0) {
                // 向上滑动
                game.handleKeyPress({ code: 'ArrowUp' });
            } else {
                // 向下滑动
                game.handleKeyPress({ code: 'ArrowDown' });
            }
        }
        
        touchStartX = 0;
        touchStartY = 0;
    });
});
