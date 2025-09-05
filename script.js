document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');

    // 游戏参数
    const gridSize = 20; // 网格大小
    const tileCount = canvas.width / gridSize; // 网格数量
    let speed = parseInt(speedSlider.value); // 游戏速度

    // 蛇的初始位置和大小
    let snake = [];
    let snakeX = 10;
    let snakeY = 10;
    let velocityX = 0;
    let velocityY = 0;
    let snakeLength = 5;

    // 食物位置
    let foodX = 5;
    let foodY = 5;

    // 游戏状态
    let gameStarted = false;
    let gamePaused = false;
    let gameOver = false;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    highScoreElement.textContent = highScore;

    // 游戏循环
    let gameInterval;

    // 初始化游戏
    function initGame() {
        snake = [];
        snakeX = 10;
        snakeY = 10;
        velocityX = 0;
        velocityY = 0;
        snakeLength = 5;
        score = 0;
        scoreElement.textContent = score;
        gameOver = false;
        generateFood();
    }

    // 生成随机食物位置
    function generateFood() {
        // 确保食物不会生成在蛇身上
        let validPosition = false;
        while (!validPosition) {
            foodX = Math.floor(Math.random() * tileCount);
            foodY = Math.floor(Math.random() * tileCount);
            
            validPosition = true;
            // 检查是否与蛇身重叠
            for (let i = 0; i < snake.length; i++) {
                if (snake[i].x === foodX && snake[i].y === foodY) {
                    validPosition = false;
                    break;
                }
            }
        }
    }

    // 游戏主循环
    function gameLoop() {
        if (gamePaused || gameOver) return;

        // 清除画布
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 更新蛇的位置
        snakeX += velocityX;
        snakeY += velocityY;

        // 检查边界碰撞
        if (snakeX < 0 || snakeX >= tileCount || snakeY < 0 || snakeY >= tileCount) {
            gameEnd();
            return;
        }

        // 检查自身碰撞
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === snakeX && snake[i].y === snakeY) {
                gameEnd();
                return;
            }
        }

        // 检查是否吃到食物
        if (snakeX === foodX && snakeY === foodY) {
            snakeLength++;
            score += 10;
            scoreElement.textContent = score;
            
            // 更新最高分
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            generateFood();
            
            // 每得100分增加速度
            if (score % 100 === 0) {
                speed += 1;
                clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, 1000 / speed);
            }
        }

        // 更新蛇身
        snake.push({x: snakeX, y: snakeY});
        while (snake.length > snakeLength) {
            snake.shift();
        }

        // 绘制食物
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(foodX * gridSize, foodY * gridSize, gridSize - 2, gridSize - 2);

        // 绘制蛇
        ctx.fillStyle = '#2ecc71';
        for (let i = 0; i < snake.length; i++) {
            // 蛇头用不同颜色
            if (i === snake.length - 1) {
                ctx.fillStyle = '#27ae60';
            }
            ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize - 2, gridSize - 2);
            ctx.fillStyle = '#2ecc71'; // 重置为蛇身颜色
        }

        // 绘制网格线（可选）
        drawGrid();
    }

    // 绘制网格
    function drawGrid() {
        ctx.strokeStyle = '#bdc3c7';
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= tileCount; i++) {
            // 垂直线
            ctx.beginPath();
            ctx.moveTo(i * gridSize, 0);
            ctx.lineTo(i * gridSize, canvas.height);
            ctx.stroke();
            
            // 水平线
            ctx.beginPath();
            ctx.moveTo(0, i * gridSize);
            ctx.lineTo(canvas.width, i * gridSize);
            ctx.stroke();
        }
    }

    // 游戏结束
    function gameEnd() {
        gameOver = true;
        clearInterval(gameInterval);
        
        // 绘制游戏结束文字
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '30px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 30);
        
        ctx.font = '20px Arial';
        ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
        ctx.fillText('按"开始游戏"重新开始', canvas.width / 2, canvas.height / 2 + 40);
        
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }

    // 开始游戏
    function startGame() {
        if (!gameStarted || gameOver) {
            initGame();
            gameStarted = true;
            gamePaused = false;
            gameOver = false;
            velocityX = 1; // 开始时向右移动
            velocityY = 0;
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, 1000 / speed);
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            pauseBtn.textContent = '暂停';
        } else if (gamePaused) {
            gamePaused = false;
            gameInterval = setInterval(gameLoop, 1000 / speed);
            pauseBtn.textContent = '暂停';
        }
    }

    // 暂停游戏
    function pauseGame() {
        if (!gameStarted || gameOver) return;
        
        if (gamePaused) {
            gamePaused = false;
            gameInterval = setInterval(gameLoop, 1000 / speed);
            pauseBtn.textContent = '暂停';
        } else {
            gamePaused = true;
            clearInterval(gameInterval);
            pauseBtn.textContent = '继续';
            
            // 绘制暂停文字
            ctx.font = '30px Arial';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.textAlign = 'center';
            ctx.fillText('已暂停', canvas.width / 2, canvas.height / 2);
        }
    }

    // 重置游戏
    function resetGame() {
        clearInterval(gameInterval);
        gameStarted = false;
        gamePaused = false;
        initGame();
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawGrid();
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }

    // 键盘控制
    function keyDown(e) {
        if (!gameStarted || gameOver) return;
        
        // 防止按相反方向键导致立即死亡
        switch(e.keyCode) {
            case 37: // 左
                if (velocityX !== 1) { // 如果不是向右移动
                    velocityX = -1;
                    velocityY = 0;
                }
                break;
            case 38: // 上
                if (velocityY !== 1) { // 如果不是向下移动
                    velocityX = 0;
                    velocityY = -1;
                }
                break;
            case 39: // 右
                if (velocityX !== -1) { // 如果不是向左移动
                    velocityX = 1;
                    velocityY = 0;
                }
                break;
            case 40: // 下
                if (velocityY !== -1) { // 如果不是向上移动
                    velocityX = 0;
                    velocityY = 1;
                }
                break;
            case 32: // 空格键 - 暂停/继续
                pauseGame();
                break;
        }
    }

    // 事件监听
    document.addEventListener('keydown', keyDown);
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    resetBtn.addEventListener('click', resetGame);
    
    // 速度控制滑块事件
    speedSlider.addEventListener('input', function() {
        speed = parseInt(this.value);
        speedValue.textContent = speed;
        
        // 如果游戏已经开始，则更新游戏速度
        if (gameStarted && !gamePaused && !gameOver) {
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, 1000 / speed);
        }
    });

    // 初始化
    pauseBtn.disabled = true;
    initGame();
    drawGrid();
});