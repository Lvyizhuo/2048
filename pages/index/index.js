const genId = () => Date.now() + Math.floor(Math.random() * 1000000);

Page({
  data: {
    grid: [
      [ {id: 0, value: 0}, {id: 1, value: 0}, {id: 2, value: 0}, {id: 3, value: 0} ],
      [ {id: 4, value: 0}, {id: 5, value: 0}, {id: 6, value: 0}, {id: 7, value: 0} ],
      [ {id: 8, value: 0}, {id: 9, value: 0}, {id: 10, value: 0}, {id: 11, value: 0} ],
      [ {id: 12, value: 0}, {id: 13, value: 0}, {id: 14, value: 0}, {id: 15, value: 0} ]
    ],
    score: 0,
    bestScore: 0,
    gameOver: false,
    showStartPage: true, // 增加启动页控制
    // touchStartX: 0,    // 移除（只作为实例属性使用）
    // touchStartY: 0
  },

  onLoad() {},

  init() {
    const bestScore = wx.getStorageSync('bestScore') || 0;
    let id = 0;
    const emptyGrid = [];
    for(let i=0;i<4;i++){
      const row = [];
      for(let j=0;j<4;j++){
        row.push({id: id++, value:0});
      }
      emptyGrid.push(row);
    }
    this.setData({
      grid: emptyGrid,
      score: 0,
      bestScore,
      gameOver: false
    }, () => {
      this.generateNewNumber();
      this.generateNewNumber();
    });
  },

  generateNewNumber() {
    // 找所有空位
    const { grid } = this.data;
    const emptyCells = [];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j].value === 0) {
          emptyCells.push({ row: i, col: j });
        }
      }
    }
    if (emptyCells.length > 0) {
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      const newValue = Math.random() < 0.9 ? 2 : 4;
      const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
      newGrid[randomCell.row][randomCell.col] = { id: genId(), value: newValue };
      this.setData({ grid: newGrid });
    }
  },

  handleRestart() {
    this.init();
  },

  startGame() {
    this.setData({ showStartPage: false }, () => {
      this.init();
    });
  },

  touchStart(e) {
    const { clientX, clientY } = e.touches[0];
    this.touchStartX = clientX;
    this.touchStartY = clientY;
  },

  touchMove(e) {
    // Fixed: preventDefault not available - catchtouch handles scrolling
  },

  // 简化后的滑动判定（15像素门槛，仅主方向，去除兜底）
  touchEnd(e) {
    if (this.touchStartX === undefined || this.touchStartY === undefined) return;
    const { clientX, clientY } = e.changedTouches[0];
    const dx = clientX - this.touchStartX;
    const dy = clientY - this.touchStartY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const MIN_DIST = 15;
    if (absDx < MIN_DIST && absDy < MIN_DIST) return; // 未达到滑动条件
    if (absDx >= absDy) {
      // 水平为主
      dx > 0 ? this.moveRight() : this.moveLeft();
    } else {
      // 垂直为主
      dy > 0 ? this.moveDown() : this.moveUp();
    }
  },

  moveLeft() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    let nextId = genId();
    const newGrid = grid.map(row => {
      // 取有值
      const filtered = row.filter(item => item.value !== 0);
      const newRow = [];
      for (let i = 0; i < filtered.length; i++) {
        if (i < filtered.length - 1 && filtered[i].value === filtered[i + 1].value) {
          const mergedValue = filtered[i].value * 2;
          newRow.push({ id: genId(), value: mergedValue });
          newScore += mergedValue;
          i++;
        } else {
          newRow.push({ id: filtered[i].id, value: filtered[i].value });
        }
      }
      // 添0
      while (newRow.length < 4) {
        newRow.push({ id: genId(), value: 0 });
      }
      if (row.map(r=>r.value).toString() !== newRow.map(r=>r.value).toString()) {
        gridChanged = true;
      }
      return newRow;
    });
    if(gridChanged){
      this.setData({ grid: newGrid, score: newScore }, ()=>this.afterMove());
    }
  },
  moveRight() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    let nextId = genId();
    const newGrid = grid.map(row => {
      const filtered = row.filter(item => item.value !== 0);
      const newRow = [];
      for (let i = filtered.length - 1; i >= 0; i--) {
        if (i > 0 && filtered[i].value === filtered[i-1].value) {
          const mergedValue = filtered[i].value * 2;
          newRow.unshift({ id: genId(), value: mergedValue });
          newScore += mergedValue;
          i--;
        } else {
          newRow.unshift({ id: filtered[i].id, value: filtered[i].value });
        }
      }
      while (newRow.length < 4) {
        newRow.unshift({ id: genId(), value: 0 });
      }
      if (row.map(r=>r.value).toString() !== newRow.map(r=>r.value).toString()) {
        gridChanged = true;
      }
      return newRow;
    });
    if(gridChanged){
      this.setData({ grid: newGrid, score: newScore }, ()=>this.afterMove());
    }
  },
  moveUp() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    const newGrid = [[], [], [], []];
    for (let col = 0; col < 4; col++) {
      const column = [grid[0][col], grid[1][col], grid[2][col], grid[3][col]];
      const filtered = column.filter(item => item.value !== 0);
      const newCol = [];
      for(let i = 0; i < filtered.length;i++){
        if(i < filtered.length-1 && filtered[i].value === filtered[i+1].value){
          const mergedValue = filtered[i].value * 2;
          newCol.push({ id: genId(), value: mergedValue });
          newScore += mergedValue;
          i++;
        }else{
          newCol.push({ id: filtered[i].id, value: filtered[i].value });
        }
      }
      while(newCol.length<4){
        newCol.push({ id: genId(), value:0 });
      }
      for(let row=0;row<4;row++){
        newGrid[row][col]=newCol[row];
        if(grid[row][col].value !== newCol[row].value){
          gridChanged = true;
        }
      }
    }
    if(gridChanged){
      this.setData({ grid: newGrid, score: newScore }, ()=>this.afterMove());
    }
  },
  moveDown() {
    const { grid, score } = this.data;
    let newScore = score;
    let gridChanged = false;
    const newGrid = [[], [], [], []];
    for (let col = 0; col < 4; col++) {
      const column = [grid[0][col], grid[1][col], grid[2][col], grid[3][col]];
      const filtered = column.filter(item => item.value !== 0);
      const newCol = [];
      for(let i = filtered.length - 1;i>=0;i--){
        if(i > 0 && filtered[i].value === filtered[i-1].value){
          const mergedValue = filtered[i].value * 2;
          newCol.unshift({ id: genId(), value: mergedValue });
          newScore += mergedValue;
          i--;
        }else{
          newCol.unshift({ id: filtered[i].id, value: filtered[i].value });
        }
      }
      while(newCol.length<4){
        newCol.unshift({ id: genId(), value:0 });
      }
      for(let row=0;row<4;row++){
        newGrid[row][col]=newCol[row];
        if(grid[row][col].value !== newCol[row].value){
          gridChanged = true;
        }
      }
    }
    if(gridChanged){
      this.setData({ grid: newGrid, score: newScore }, ()=>this.afterMove());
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
        if (grid[i][j].value === 0) return false;
      }
    }

    // 检查是否有可以合并的相邻方块
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const current = grid[i][j].value;

        // 检查右侧
        if (j < 3 && grid[i][j + 1].value === current) return false;
        // 检查下方
        if (i < 3 && grid[i + 1][j].value === current) return false;
      }
    }

    return true;
  }
});