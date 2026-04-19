// ===== CREATE EMPTY GRID =====
const newGrid = (size = 9) =>
    Array.from({ length: size }, () => Array(size).fill(0));


// ===== SAFETY CHECKS =====
const isSafe = (grid, row, col, num) => {
    for (let i = 0; i < 9; i++) {
        if (grid[row][i] === num) return false; // row
        if (grid[i][col] === num) return false; // col
    }

    const boxRow = row - row % 3;
    const boxCol = col - col % 3;

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (grid[boxRow + i][boxCol + j] === num) return false;
        }
    }

    return true;
};


// ===== FIND EMPTY CELL =====
const findEmpty = (grid) => {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === 0) return [r, c];
        }
    }
    return null;
};


// ===== SHUFFLE =====
const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);


// ===== GENERATE FULL SUDOKU =====
const solve = (grid) => {
    const empty = findEmpty(grid);
    if (!empty) return true;

    const [row, col] = empty;

    for (let num of shuffle([1,2,3,4,5,6,7,8,9])) {
        if (isSafe(grid, row, col, num)) {
            grid[row][col] = num;

            if (solve(grid)) return true;

            grid[row][col] = 0;
        }
    }

    return false;
};


// ===== REMOVE CELLS =====
const removeCells = (grid, count) => {
    let removed = 0;

    while (removed < count) {
        let r = Math.floor(Math.random() * 9);
        let c = Math.floor(Math.random() * 9);

        if (grid[r][c] !== 0) {
            grid[r][c] = 0;
            removed++;
        }
    }

    return grid;
};


// ===== MAIN GENERATOR =====
const SudokuGen = (level) => {
    let grid = newGrid();

    solve(grid); // generate full valid sudoku

    let question = grid.map(row => [...row]); // copy
    removeCells(question, level);

    return {
        original: grid,
        question
    };
};