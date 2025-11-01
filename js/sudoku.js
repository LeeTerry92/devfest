// 数独游戏逻辑
class SudokuGame {
    constructor() {
        this.board = [];
        this.solution = [];
        this.initialBoard = [];
        this.difficulty = 'medium';
        this.selectedCell = null;
        this.init();
    }

    init() {
        this.createBoard();
        this.generatePuzzle();
        this.renderBoard();
        this.attachEventListeners();
    }

    createBoard() {
        this.board = Array(9).fill(null).map(() => Array(9).fill(0));
        this.solution = Array(9).fill(null).map(() => Array(9).fill(0));
    }

    // 生成数独谜题
    generatePuzzle() {
        // 首先生成一个完整的数独解
        this.generateSolution();
        
        // 复制解到游戏板
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.board[i][j] = this.solution[i][j];
            }
        }
        
        // 根据难度移除一些数字
        this.removeNumbers();
        
        // 保存初始状态
        this.initialBoard = this.board.map(row => [...row]);
    }

    // 生成完整的数独解
    generateSolution() {
        // 简单的数独生成算法（这里使用预定义的有效数独）
        const baseSolution = [
            [5,3,4,6,7,8,9,1,2],
            [6,7,2,1,9,5,3,4,8],
            [1,9,8,3,4,2,5,6,7],
            [8,5,9,7,6,1,4,2,3],
            [4,2,6,8,5,3,7,9,1],
            [7,1,3,9,2,4,8,5,6],
            [9,6,1,5,3,7,2,8,4],
            [2,8,7,4,1,9,6,3,5],
            [3,4,5,2,8,6,1,7,9]
        ];

        // 随机打乱行和列来创建不同的数独
        this.shuffleSudoku(baseSolution);
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.solution[i][j] = baseSolution[i][j];
            }
        }
    }

    // 打乱数独（保持有效性）
    shuffleSudoku(board) {
        // 打乱前三个行组
        for (let i = 0; i < 3; i++) {
            const group1 = Math.floor(Math.random() * 3);
            const group2 = Math.floor(Math.random() * 3);
            this.swapRowGroups(board, group1, group2);
        }

        // 打乱前三个列组
        for (let i = 0; i < 3; i++) {
            const group1 = Math.floor(Math.random() * 3);
            const group2 = Math.floor(Math.random() * 3);
            this.swapColumnGroups(board, group1, group2);
        }
    }

    swapRowGroups(board, group1, group2) {
        for (let i = 0; i < 3; i++) {
            const temp = board[group1 * 3 + i];
            board[group1 * 3 + i] = board[group2 * 3 + i];
            board[group2 * 3 + i] = temp;
        }
    }

    swapColumnGroups(board, group1, group2) {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 3; j++) {
                const temp = board[i][group1 * 3 + j];
                board[i][group1 * 3 + j] = board[i][group2 * 3 + j];
                board[i][group2 * 3 + j] = temp;
            }
        }
    }

    // 移除数字来创建谜题
    removeNumbers() {
        const cellsToRemove = this.difficulty === 'easy' ? 30 : 
                            this.difficulty === 'medium' ? 40 : 50;
        
        let removed = 0;
        while (removed < cellsToRemove) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            
            if (this.board[row][col] !== 0) {
                this.board[row][col] = 0;
                removed++;
            }
        }
    }

    // 渲染游戏板
    renderBoard() {
        const boardElement = document.getElementById('sudoku-board');
        if (!boardElement) return;

        boardElement.innerHTML = '';
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const cell = document.createElement('input');
                cell.type = 'text';
                cell.className = 'sudoku-cell';
                cell.maxLength = 1;
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                if (this.initialBoard[i][j] !== 0) {
                    cell.value = this.initialBoard[i][j];
                    cell.classList.add('fixed');
                    cell.readOnly = true;
                }
                
                boardElement.appendChild(cell);
            }
        }
    }

    // 附加事件监听器
    attachEventListeners() {
        const boardElement = document.getElementById('sudoku-board');
        if (!boardElement) return;

        boardElement.addEventListener('click', (e) => {
            if (e.target.classList.contains('sudoku-cell') && 
                !e.target.classList.contains('fixed')) {
                this.selectCell(e.target);
            }
        });

        boardElement.addEventListener('input', (e) => {
            if (e.target.classList.contains('sudoku-cell')) {
                this.handleInput(e.target);
            }
        });

        boardElement.addEventListener('keydown', (e) => {
            if (e.target.classList.contains('sudoku-cell')) {
                this.handleKeyDown(e);
            }
        });
    }

    // 选择单元格
    selectCell(cell) {
        // 清除之前的选择
        document.querySelectorAll('.sudoku-cell').forEach(c => {
            c.classList.remove('highlight');
        });

        // 高亮选中的单元格
        cell.classList.add('highlight');
        this.selectedCell = cell;
        
        // 高亮相关的行、列和3x3区块
        this.highlightRelatedCells(cell);
    }

    // 高亮相关单元格
    highlightRelatedCells(cell) {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;

        document.querySelectorAll('.sudoku-cell').forEach(c => {
            const r = parseInt(c.dataset.row);
            const co = parseInt(c.dataset.col);
            
            if (r === row || co === col || 
                (r >= boxRow && r < boxRow + 3 && co >= boxCol && co < boxCol + 3)) {
                c.classList.add('highlight');
            }
        });
    }

    // 处理输入
    handleInput(cell) {
        const value = cell.value;
        
        // 只允许数字1-9
        if (!/^[1-9]$/.test(value)) {
            cell.value = '';
            return;
        }

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        
        // 更新游戏板
        this.board[row][col] = parseInt(value);
        
        // 检查是否有错误
        if (this.solution[row][col] !== parseInt(value)) {
            cell.classList.add('error');
        } else {
            cell.classList.remove('error');
        }

        // 检查是否完成
        if (this.checkCompletion()) {
            this.showMessage('恭喜！你成功完成了数独！🎉', 'success');
        }
    }

    // 处理键盘事件
    handleKeyDown(e) {
        const cell = e.target;
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);

        let newRow = row;
        let newCol = col;

        switch(e.key) {
            case 'ArrowUp':
                newRow = Math.max(0, row - 1);
                break;
            case 'ArrowDown':
                newRow = Math.min(8, row + 1);
                break;
            case 'ArrowLeft':
                newCol = Math.max(0, col - 1);
                break;
            case 'ArrowRight':
                newCol = Math.min(8, col + 1);
                break;
            case 'Backspace':
                cell.value = '';
                this.board[row][col] = 0;
                cell.classList.remove('error');
                e.preventDefault();
                return;
            default:
                return;
        }

        // 移动到新单元格
        const newCell = document.querySelector(`[data-row="${newRow}"][data-col="${newCol}"]`);
        if (newCell) {
            newCell.focus();
            this.selectCell(newCell);
        }
        
        e.preventDefault();
    }

    // 检查是否完成
    checkCompletion() {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.board[i][j] !== this.solution[i][j]) {
                    return false;
                }
            }
        }
        return true;
    }

    // 获取提示
    getHint() {
        const emptyCells = [];
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.board[i][j] === 0) {
                    emptyCells.push({row: i, col: j});
                }
            }
        }

        if (emptyCells.length === 0) {
            this.showMessage('没有需要填写的单元格了！', 'info');
            return;
        }

        const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const cell = document.querySelector(`[data-row="${randomCell.row}"][data-col="${randomCell.col}"]`);
        
        if (cell) {
            cell.value = this.solution[randomCell.row][randomCell.col];
            cell.classList.add('hint');
            this.board[randomCell.row][randomCell.col] = this.solution[randomCell.row][randomCell.col];
            
            setTimeout(() => {
                cell.classList.remove('hint');
            }, 2000);
        }
    }

    // 检查当前答案
    checkSolution() {
        let hasErrors = false;
        
        document.querySelectorAll('.sudoku-cell').forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const value = parseInt(cell.value);
            
            if (value !== 0 && value !== this.solution[row][col]) {
                cell.classList.add('error');
                hasErrors = true;
            } else {
                cell.classList.remove('error');
            }
        });

        if (hasErrors) {
            this.showMessage('发现一些错误，请检查红色标记的单元格！', 'error');
        } else if (this.checkCompletion()) {
            this.showMessage('完美！数独已正确完成！🎉', 'success');
        } else {
            this.showMessage('目前为止都正确，继续加油！', 'info');
        }
    }

    // 显示消息
    showMessage(message, type) {
        const messageElement = document.getElementById('sudoku-message');
        if (!messageElement) return;

        messageElement.textContent = message;
        messageElement.className = `sudoku-message ${type}`;
        
        setTimeout(() => {
            messageElement.textContent = '';
            messageElement.className = 'sudoku-message';
        }, 3000);
    }

    // 新游戏
    newGame() {
        this.board = [];
        this.solution = [];
        this.initialBoard = [];
        this.selectedCell = null;
        this.init();
        
        const messageElement = document.getElementById('sudoku-message');
        if (messageElement) {
            messageElement.textContent = '';
            messageElement.className = 'sudoku-message';
        }
    }
}

// 全局变量存储游戏实例
let sudokuGame = null;

// 页面加载完成后初始化数独游戏
document.addEventListener('DOMContentLoaded', function() {
    // 检查是否在关于页面
    if (document.getElementById('sudoku-board')) {
        sudokuGame = new SudokuGame();
        console.log('数独游戏已初始化 🎮');
    }
});

// 全局函数供HTML调用
function newSudokuGame() {
    if (sudokuGame) {
        sudokuGame.newGame();
    }
}

function checkSudokuSolution() {
    if (sudokuGame) {
        sudokuGame.checkSolution();
    }
}

function getSudokuHint() {
    if (sudokuGame) {
        sudokuGame.getHint();
    }
}