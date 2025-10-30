Page({
  data: {
    grid: [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    score: 0,
    bestScore: 0,
    gameOver: false,
    touchStartX: 0,
    touchStartY: 0
  },

  onLoad() {
    this.init();
  },

  init() {
    const bestScore = wx.getStorageSync('bestScore') || 0;
    this.setData({
      grid: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ],
      score: 0,
      bestScore,
      gameOver: false
    });

    this.generateNewNumber();
    this.generateNewNumber();
  },

  generateNewNumber() {
    const emptyCells = [];
    const { grid } = this.data;

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] === 0) {
          emptyCells.push({ row: i, col: j });
        }
      }
    }

    if (emptyCells.length > 0) {
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      const newValue = Math.random() < 0.9 ? 2 : 4;

      const newGrid = [...grid];
      newGrid[randomCell.row][randomCell.col] = newValue;

      this.setData({
        grid: newGrid
      });
    }
  },

  handleRestart() {
    this.init();
  },

  touchStart(e) {
    const { clientX, clientY } = e.touches[0];
    this.setData({
      touchStartX: clientX,
      touchStartY: clientY
    });
  },

  touchEnd(e) {
    const { clientX, clientY } = e.changedTouches[0];
    const { touchStartX, touchStartY } = this.data;

    const dx = clientX - touchStartX;
    const dy = clientY - touchStartY;

    if (Math.abs(dx) < 50 && Math.abs(dy) < 50) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 50) {
        this.moveRight();
      } else if (dx < -50) {
        this.moveLeft();
      }
    } else {
      if (dy > 50) {
        this.moveDown();
      } else if (dy < -50) {
        this.moveUp();
      }
    }
  },

  moveLeft() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    const newGrid = grid.map(row => {
      const filtered = row.filter(num => num !== 0);
      const newRow = [];

      for (let i = 0; i < filtered.length; i++) {
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
          const merged = filtered[i] * 2;
          newRow.push(merged);
          newScore += merged;
          i++;
        } else {
          newRow.push(filtered[i]);
        }
      }

      while (newRow.length < 4) {
        newRow.push(0);
      }

      if (row.toString() !== newRow.toString()) {
        gridChanged = true;
      }
      return newRow;
    });

    if (gridChanged) {
      this.setData({
        grid: newGrid,
        score: newScore
      }, () => {
        this.afterMove();
      });
    }
  },

  moveRight() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    const newGrid = grid.map(row => {
      const filtered = row.filter(num => num !== 0);
      const newRow = Array(4).fill(0);
      let pos = 3;

      for (let i = filtered.length - 1; i >= 0; i--) {
        if (i > 0 && filtered[i] === filtered[i - 1]) {
          const merged = filtered[i] * 2;
          newRow[pos] = merged;
          newScore += merged;
          i--;
        } else {
          newRow[pos] = filtered[i];
        }
        pos--;
      }

      if (row.toString() !== newRow.toString()) {
        gridChanged = true;
      }
      return newRow;
    });

    if (gridChanged) {
      this.setData({
        grid: newGrid,
        score: newScore
      }, () => {
        this.afterMove();
      });
    }
  },

  moveUp() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    const newGrid = [...grid];

    for (let col = 0; col < 4; col++) {
      const column = [grid[0][col], grid[1][col], grid[2][col], grid[3][col]];
      const filtered = column.filter(num => num !== 0);
      const newCol = [];

      for (let i = 0; i < filtered.length; i++) {
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
          const merged = filtered[i] * 2;
          newCol.push(merged);
          newScore += merged;
          i++;
        } else {
          newCol.push(filtered[i]);
        }
      }

      while (newCol.length < 4) {
        newCol.push(0);
      }

      for (let row = 0; row < 4; row++) {
        newGrid[row][col] = newCol[row];
        if (grid[row][col] !== newCol[row]) {
          gridChanged = true;
        }
      }
    }

    if (gridChanged) {
      this.setData({
        grid: newGrid,
        score: newScore
      }, () => {
        this.afterMove();
      });
    }
  },

  moveDown() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    const newGrid = [...grid];

    for (let col = 0; col < 4; col++) {
      const column = [grid[0][col], grid[1][col], grid[2][col], grid[3][col]];
      const filtered = column.filter(num => num !== 0);
      const newCol = Array(4).fill(0);
      let pos = 3;

      for (let i = filtered.length - 1; i >= 0; i--) {
        if (i > 0 && filtered[i] === filtered[i - 1]) {
          const merged = filtered[i] * 2;
          newCol[pos] = merged;
          newScore += merged;
          i--;
        } else {
          newCol[pos] = filtered[i];
        }
        pos--;
      }

      for (let row = 0; row < 4; row++) {
        newGrid[row][col] = newCol[row];
        if (grid[row][col] !== newCol[row]) {
          gridChanged = true;
        }
      }
    }

    if (gridChanged) {
      this.setData({
        grid: newGrid,
        score: newScore
      }, () => {
        this.afterMove();
      });
    }
  },

  afterMove() {
    // 保存最高分
    if (this.data.score > this.data.bestScore) {
      const newBestScore = this.data.score;
      this.setData({ bestScore: newBestScore });
      wx.setStorageSync('bestScore', newBestScore);
    }

    this.generateNewNumber();

    // 检查游戏是否结束
    if (this.isGameFinished()) {
      this.setData({ gameOver: true });
    }
  },

  isGameFinished() {
    const { grid } = this.data;

    // 检查是否有空格
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] === 0) return false;
      }
    }

    // 检查是否有可以合并的相邻方块
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const current = grid[i][j];

        // 检查右侧
        if (j < 3 && grid[i][j + 1] === current) return false;
        // 检查下方
        if (i < 3 && grid[i + 1][j] === current) return false;
      }
    }

    return true;
  }
});