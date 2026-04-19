// ===== DARK MODE =====
const toggleBtn = document.querySelector('#dark-mode-toggle');

toggleBtn.onclick = () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('darkmode', isDark);

    document.querySelector('meta[name="theme-color"]')
        .setAttribute('content', isDark ? '#1a1a2e' : '#fff');
};

// ===== BASIC ELEMENTS =====
const startScreen = document.querySelector('#start-screen');
const gameScreen = document.querySelector('#game-screen');
const pauseScreen = document.querySelector('#pause-screen');
const resultScreen = document.querySelector('#result-screen');

const startBtn = document.querySelector('#btn-play');
const continueBtn = document.querySelector('#btn-continue');
const levelBtn = document.querySelector('#btn-level');
const nameInput = document.querySelector('#input-name');

const number_input = document.querySelectorAll('.number:not(.delete)');
const cells = document.querySelectorAll('.main-grid-cell');

let levelIndex = 0;
let timer = null;
let sec = 0;
let pause = false;
let selected_cells = -1;
let currentPuzzle = null;

const GAME_STORAGE_KEY = 'sudoku-progress';
const PLAYER_NAME_KEY = 'sudoku-player-name';

// ===== STORAGE =====
const savePlayerName = (name) => {
    if (!name) return;
    localStorage.setItem(PLAYER_NAME_KEY, name);
};

const loadPlayerName = () => {
    return localStorage.getItem(PLAYER_NAME_KEY) || '';
};

const getCurrentBoard = () => {
    let board = [];
    for (let r = 0; r < 9; r++) {
        board[r] = [];
        for (let c = 0; c < 9; c++) {
            let index = r * 9 + c;
            board[r][c] = parseInt(cells[index].getAttribute('data-value')) || 0;
        }
    }
    return board;
};

const saveProgress = () => {
    if (!currentPuzzle) return;

    localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify({
        question: currentPuzzle.question,
        current: getCurrentBoard(),
        levelIndex,
        playerName: nameInput.value.trim(),
        sec
    }));
};

const loadProgress = () => {
    const saved = localStorage.getItem(GAME_STORAGE_KEY);
    if (!saved) return null;
    try {
        return JSON.parse(saved);
    } catch {
        return null;
    }
};

const clearProgress = () => {
    localStorage.removeItem(GAME_STORAGE_KEY);
    continueBtn.style.display = 'none';
};

const updateContinueVisibility = () => {
    const saved = loadProgress();
    continueBtn.style.display = saved ? 'grid' : 'none';
};

// ===== TIMER =====
const formatTime = (s) => {
    let m = Math.floor(s / 60);
    let sec = s % 60;
    return `${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;
};

const startTimer = () => {
    clearInterval(timer);
    timer = setInterval(() => {
        if (!pause) {
            sec++;
            document.querySelector('#game-time').innerText = formatTime(sec);
        }
    }, 1000);
};

// ===== GRID =====
const initGrid = (question) => {
    for (let i = 0; i < 81; i++) {
        let r = Math.floor(i / 9);
        let c = i % 9;

        let value = question[r][c];
        cells[i].innerText = value !== 0 ? value : '';
        cells[i].setAttribute('data-value', value || 0);
        cells[i].classList.toggle('filled', value !== 0);
    }
};

// ===== HOVER =====
const hoverBg = (index) => {
    let row = Math.floor(index / 9);
    let col = index % 9;

    let boxRow = row - row % 3;
    let boxCol = col - col % 3;

    for (let i = 0; i < 9; i++) {
        cells[row * 9 + i].classList.add('hover');
        cells[i * 9 + col].classList.add('hover');
    }

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            cells[(boxRow + i) * 9 + (boxCol + j)].classList.add('hover');
        }
    }
};

const restBg = () => cells.forEach(e => e.classList.remove('hover'));

// ===== ERROR CHECK =====
const removeErr = () => cells.forEach(e => e.classList.remove('err'));

const checkErr = (value) => {
    removeErr();

    let index = selected_cells;
    let row = Math.floor(index / 9);
    let col = index % 9;

    const isSame = (cell) =>
        parseInt(cell.getAttribute('data-value')) === value;

    const addErrWithAnimation = (cell) => {
        cell.classList.add('err');
        cell.classList.add('cell-err');
        setTimeout(() => {
            cell.classList.remove('cell-err');
        }, 500);
    };

    for (let i = 0; i < 9; i++) {
        if (i !== col && isSame(cells[row * 9 + i]))
            addErrWithAnimation(cells[row * 9 + i]);

        if (i !== row && isSame(cells[i * 9 + col]))
            addErrWithAnimation(cells[i * 9 + col]);
    }

    let boxRow = row - row % 3;
    let boxCol = col - col % 3;

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            let idx = (boxRow + i) * 9 + (boxCol + j);
            if (idx !== index && isSame(cells[idx])) {
                addErrWithAnimation(cells[idx]);
            }
        }
    }
};

// ===== WIN CHECK =====
const isBoardFull = () => {
    for (let i = 0; i < 81; i++) {
        if (!cells[i].getAttribute('data-value') || cells[i].getAttribute('data-value') == 0) {
            return false;
        }
    }
    return true;
};

const isBoardValid = () => {
    return document.querySelectorAll('.err').length === 0;
};

const checkWin = () => isBoardFull() && isBoardValid();

// ===== INPUT =====
const initNumberInEvent = () => {
    number_input.forEach((e, i) => {
        e.onclick = () => {
            if (selected_cells === -1) return;

            if (!cells[selected_cells].classList.contains('filled')) {

                let value = i + 1;

                cells[selected_cells].innerText = value;
                cells[selected_cells].setAttribute('data-value', value);

                removeErr();
                checkErr(value);

                saveProgress();

                if (checkWin()) {
                    clearInterval(timer);
                    setTimeout(() => {
                        showResultScreen();
                    }, 200);
                }

                cells[selected_cells].classList.add('zoom-in');
                setTimeout(() => {
                    cells[selected_cells].classList.remove('zoom-in');
                }, 300);
            }
        };
    });
};

// ===== DELETE BUTTON =====
const deleteBtn = document.querySelector('#btn-delete');
deleteBtn.onclick = () => {
    if (selected_cells === -1) return;

    if (!cells[selected_cells].classList.contains('filled')) {
        cells[selected_cells].innerText = '';
        cells[selected_cells].setAttribute('data-value', 0);

        removeErr();

        saveProgress();

        cells[selected_cells].classList.add('zoom-in');
        setTimeout(() => {
            cells[selected_cells].classList.remove('zoom-in');
        }, 300);
    }
};

// ===== CELL CLICK =====
const initCellEven = () => {
    cells.forEach((e, index) => {
        e.onclick = () => {
            if (!e.classList.contains('filled')) {
                cells.forEach(e => e.classList.remove('selected'));

                selected_cells = index;
                e.classList.add('selected');

                restBg();
                hoverBg(index);
            }
        };
    });
};

// ===== RESULT =====
const showResultScreen = () => {
    clearInterval(timer);
    gameScreen.classList.remove('active');
    resultScreen.classList.add('active');
    document.querySelector('#completion-time').innerText = formatTime(sec);
    clearProgress();
};

// ===== START GAME =====
const startGame = (puzzle) => {
    currentPuzzle = puzzle;

    startScreen.classList.remove('active');
    gameScreen.classList.add('active');

    pause = false;
    sec = 0;

    document.querySelector('#player-name').innerText = nameInput.value;
    initGrid(puzzle.question);

    saveProgress();
    updateContinueVisibility();

    startTimer();
};

// ===== BUTTONS =====
levelBtn.onclick = () => {
    levelIndex = (levelIndex + 1) % constant.DIFFICULTIES.length;
    levelBtn.innerText = constant.DIFFICULTIES[levelIndex];
};

startBtn.onclick = () => {
    const name = nameInput.value.trim();
    if (!name) return nameInput.focus();

    savePlayerName(name);

    const puzzle = SudokuGen(constant.LEVEL[levelIndex]);
    startGame(puzzle);
};

continueBtn.onclick = () => {
    const saved = loadProgress();
    if (!saved) return;

    levelIndex = saved.levelIndex;
    sec = saved.sec;

    startScreen.classList.remove('active');
    gameScreen.classList.add('active');

    for (let i = 0; i < 81; i++) {
        let r = Math.floor(i / 9);
        let c = i % 9;

        let value = saved.current[r][c];
        cells[i].innerText = value || '';
        cells[i].setAttribute('data-value', value);

        cells[i].classList.toggle('filled', saved.question[r][c] !== 0);
    }

    startTimer();
    initNumberInEvent();
};

document.querySelector('#btn-pause').onclick = () => {
    pause = true;
    pauseScreen.classList.add('active');
};

document.querySelector('#btn-resume').onclick = () => {
    pause = false;
    pauseScreen.classList.remove('active');
};

document.querySelector('#btn-new-game').onclick = () => {
    clearInterval(timer);
    pause = false;
    pauseScreen.classList.remove('active');
    gameScreen.classList.remove('active');
    startScreen.classList.add('active');
    clearProgress();
    updateContinueVisibility();

};
document.querySelector('#btn-result-new-game').onclick = () => {
    resultScreen.classList.remove('active');
    startScreen.classList.add('active');
    clearProgress();
    updateContinueVisibility();
};
document.querySelector('.nav-logo').onclick = () => {
    clearInterval(timer);
    pause = false;
    pauseScreen.classList.remove('active');
    gameScreen.classList.remove('active');
    startScreen.classList.remove('active');
    startScreen.classList.add('active');
};

// ===== INIT =====
self.addEventListener('fetch', (e) => {
    e.respondWith(
        fetch(e.request).catch(() => caches.match('/index.html'))
    );
});

const init = () => {
    const dark = localStorage.getItem('darkmode') === 'true';
    document.body.classList.toggle('dark', dark);

    initCellEven();
    initNumberInEvent();

    nameInput.value = loadPlayerName();
    levelBtn.innerText = constant.DIFFICULTIES[levelIndex];
    updateContinueVisibility();
};

init();

// ===== SERVICE WORKER REGISTRATION =====
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js')
        .then(registration => {
            console.log('✅ Service Worker registered successfully:', registration);
        })
        .catch(error => {
            console.error('❌ Service Worker registration failed:', error);
        });
}