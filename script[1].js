/**
 * Tic Tac Toe - Modern Gaming Experience
 * Complete game logic with AI, sound effects, animations, and local storage
 */

// ===========================
// GAME STATE & CONFIGURATION
// ===========================

const gameState = {
    board: Array(9).fill(''),
    currentPlayer: 'X',
    gameActive: true,
    gameMode: 'pvp', // 'pvp' or 'ai'
    aiDifficulty: 'medium', // 'easy', 'medium', 'hard'
    soundEnabled: true,
    moveHistory: [],
    stats: {
        playerXWins: 0,
        playerOWins: 0,
        draws: 0
    },
    aiThinking: false
};

const WINNING_COMBINATIONS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

const BOARD_COORDINATES = {
    0: { row: 0, col: 0 }, 1: { row: 0, col: 1 }, 2: { row: 0, col: 2 },
    3: { row: 1, col: 0 }, 4: { row: 1, col: 1 }, 5: { row: 1, col: 2 },
    6: { row: 2, col: 0 }, 7: { row: 2, col: 1 }, 8: { row: 2, col: 2 }
};

// ===========================
// DOM ELEMENTS
// ===========================

const domElements = {
    gameBoard: document.getElementById('gameBoard'),
    cells: Array.from(document.querySelectorAll('.cell')),
    currentPlayer: document.getElementById('currentPlayer'),
    playerIcon: document.getElementById('playerIcon'),
    gameStatus: document.getElementById('gameStatus'),
    restartBtn: document.getElementById('restartBtn'),
    newMatchBtn: document.getElementById('newMatchBtn'),
    undoBtn: document.getElementById('undoBtn'),
    soundToggle: document.getElementById('soundToggle'),
    themeToggle: document.getElementById('themeToggle'),
    soundIcon: document.querySelector('.sound-icon'),
    themeIcon: document.querySelector('.theme-icon'),
    moveHistory: document.getElementById('moveHistory'),
    confettiContainer: document.getElementById('confettiContainer'),
    playerXWins: document.getElementById('playerXWins'),
    playerOWins: document.getElementById('playerOWins'),
    drawCount: document.getElementById('drawCount'),
    totalGames: document.getElementById('totalGames'),
    resetStatsBtn: document.getElementById('resetStatsBtn'),
    modeButtons: document.querySelectorAll('.mode-btn'),
    difficultySection: document.getElementById('difficultySection'),
    difficultyButtons: document.querySelectorAll('.difficulty-btn'),
    winningLine: document.getElementById('winningLine'),
    winLine: document.getElementById('winLine')
};

const audio = {
    move: document.getElementById('moveSound'),
    win: document.getElementById('winSound'),
    draw: document.getElementById('drawSound')
};

// ===========================
// INITIALIZATION
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    initializeGame();
    loadGameState();
    createParticles();
    setupEventListeners();
});

/**
 * Initialize the game
 */
function initializeGame() {
    gameState.board = Array(9).fill('');
    gameState.currentPlayer = 'X';
    gameState.gameActive = true;
    gameState.moveHistory = [];
    gameState.aiThinking = false;
    renderBoard();
    updatePlayerDisplay();
}

/**
 * Create animated particle background
 */
function createParticles() {
    const particlesContainer = document.querySelector('.particles');
    particlesContainer.innerHTML = '';
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 5 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 15) + 's';
        particlesContainer.appendChild(particle);
    }
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Cell clicks
    domElements.cells.forEach((cell, index) => {
        cell.addEventListener('click', () => handleCellClick(index));
    });

    // Buttons
    domElements.restartBtn.addEventListener('click', restartGame);
    domElements.newMatchBtn.addEventListener('click', newMatch);
    domElements.undoBtn.addEventListener('click', undoMove);
    domElements.soundToggle.addEventListener('click', toggleSound);
    domElements.themeToggle.addEventListener('click', toggleTheme);
    domElements.resetStatsBtn.addEventListener('click', resetStats);

    // Game mode
    domElements.modeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => changeGameMode(e.target.dataset.mode));
    });

    // AI Difficulty
    domElements.difficultyButtons.forEach(btn => {
        btn.addEventListener('click', (e) => changeAIDifficulty(e.target.dataset.difficulty));
    });
}

// ===========================
// GAME LOGIC
// ===========================

/**
 * Handle cell click
 */
function handleCellClick(index) {
    if (gameState.board[index] !== '' || !gameState.gameActive || gameState.aiThinking) {
        return;
    }

    makeMove(index, gameState.currentPlayer);

    if (!gameState.gameActive) {
        return;
    }

    // AI move if in AI mode and it's AI's turn
    if (gameState.gameMode === 'ai' && gameState.currentPlayer === 'O') {
        gameState.aiThinking = true;
        setTimeout(() => {
            const aiMove = getAIMove();
            if (aiMove !== -1) {
                makeMove(aiMove, 'O');
            }
            gameState.aiThinking = false;
        }, 500);
    }
}

/**
 * Make a move on the board
 */
function makeMove(index, player) {
    gameState.board[index] = player;
    gameState.moveHistory.push({ index, player });
    
    playSound('move');
    renderBoard();
    updatePlayerDisplay();
    updateMoveHistory();

    const winner = checkWinner();
    
    if (winner) {
        gameState.gameActive = false;
        gameState.stats[winner === 'X' ? 'playerXWins' : 'playerOWins']++;
        showWinAnimation(winner);
        playSound('win');
        createConfetti();
    } else if (gameState.board.every(cell => cell !== '')) {
        gameState.gameActive = false;
        gameState.stats.draws++;
        domElements.gameStatus.textContent = '🤝 It\'s a Draw!';
        playSound('draw');
    } else {
        gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    }

    updateStats();
    saveGameState();
}

/**
 * Check for winner
 */
function checkWinner() {
    for (const [a, b, c] of WINNING_COMBINATIONS) {
        if (gameState.board[a] !== '' &&
            gameState.board[a] === gameState.board[b] &&
            gameState.board[a] === gameState.board[c]) {
            return gameState.board[a];
        }
    }
    return null;
}

/**
 * Get winning combination indices
 */
function getWinningCombination() {
    for (const [a, b, c] of WINNING_COMBINATIONS) {
        if (gameState.board[a] !== '' &&
            gameState.board[a] === gameState.board[b] &&
            gameState.board[a] === gameState.board[c]) {
            return [a, b, c];
        }
    }
    return null;
}

/**
 * Show win animation with line
 */
function showWinAnimation(winner) {
    const winning = getWinningCombination();
    if (!winning) return;

    const [a, b, c] = winning;

    // Add winning class to cells
    domElements.cells[a].classList.add('winning');
    domElements.cells[b].classList.add('winning');
    domElements.cells[c].classList.add('winning');

    // Draw winning line
    drawWinningLine(a, b, c);

    domElements.gameStatus.textContent = `🎉 Player ${winner} Wins!`;
}

/**
 * Draw winning line on SVG
 */
function drawWinningLine(a, b, c) {
    const boardRect = domElements.gameBoard.getBoundingClientRect();
    const boardElement = domElements.gameBoard;
    
    const getLineCoordinates = () => {
        const coordA = BOARD_COORDINATES[a];
        const coordC = BOARD_COORDINATES[c];
        
        const cellSize = 100 + 8 / 3;
        const centerOffset = cellSize / 2 + 6;
        
        const x1 = (coordA.col * cellSize) + centerOffset;
        const y1 = (coordA.row * cellSize) + centerOffset;
        const x2 = (coordC.col * cellSize) + centerOffset;
        const y2 = (coordC.row * cellSize) + centerOffset;
        
        return { x1, y1, x2, y2 };
    };

    const { x1, y1, x2, y2 } = getLineCoordinates();
    
    domElements.winLine.setAttribute('x1', x1);
    domElements.winLine.setAttribute('y1', y1);
    domElements.winLine.setAttribute('x2', x2);
    domElements.winLine.setAttribute('y2', y2);
    
    domElements.winningLine.classList.add('show');
}

// ===========================
// AI LOGIC (MINIMAX)
// ===========================

/**
 * Get AI move based on difficulty
 */
function getAIMove() {
    switch (gameState.aiDifficulty) {
        case 'easy':
            return getRandomMove();
        case 'medium':
            return Math.random() < 0.5 ? getBestMove() : getRandomMove();
        case 'hard':
            return getBestMove();
        default:
            return getRandomMove();
    }
}

/**
 * Get best move using Minimax algorithm
 */
function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
        if (gameState.board[i] === '') {
            gameState.board[i] = 'O';
            const score = minimax(gameState.board, 0, false);
            gameState.board[i] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

/**
 * Minimax algorithm
 */
function minimax(board, depth, isMaximizing) {
    const winner = checkBoardWinner(board);

    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (board.every(cell => cell !== '')) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                const score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                const score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

/**
 * Check winner for a given board state
 */
function checkBoardWinner(board) {
    for (const [a, b, c] of WINNING_COMBINATIONS) {
        if (board[a] !== '' &&
            board[a] === board[b] &&
            board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

/**
 * Get random available move
 */
function getRandomMove() {
    const availableMoves = gameState.board
        .map((cell, index) => cell === '' ? index : -1)
        .filter(index => index !== -1);
    
    return availableMoves[Math.floor(Math.random() * availableMoves.length)] || -1;
}

// ===========================
// UI UPDATES
// ===========================

/**
 * Render the game board
 */
function renderBoard() {
    domElements.cells.forEach((cell, index) => {
        const value = gameState.board[index];
        cell.textContent = value;
        cell.className = 'cell';
        
        if (value === 'X') {
            cell.classList.add('x', 'occupied', 'scale-in');
        } else if (value === 'O') {
            cell.classList.add('o', 'occupied', 'scale-in');
        }
    });
}

/**
 * Update player display
 */
function updatePlayerDisplay() {
    if (gameState.gameActive) {
        domElements.currentPlayer.textContent = `Player ${gameState.currentPlayer}`;
        domElements.playerIcon.textContent = gameState.currentPlayer === 'X' ? '❌' : '⭕';
        domElements.gameStatus.textContent = '';
    }
}

/**
 * Update move history display
 */
function updateMoveHistory() {
    domElements.moveHistory.innerHTML = '';

    if (gameState.moveHistory.length === 0) {
        domElements.moveHistory.innerHTML = '<p class="empty-state">No moves yet</p>';
        return;
    }

    gameState.moveHistory.forEach((move, index) => {
        const moveItem = document.createElement('div');
        moveItem.classList.add('move-item', 'fade-in');
        moveItem.innerHTML = `
            <strong>Move ${index + 1}:</strong> Player ${move.player} → Cell ${move.index + 1}
        `;
        domElements.moveHistory.appendChild(moveItem);
    });

    // Auto-scroll to latest move
    domElements.moveHistory.scrollTop = domElements.moveHistory.scrollHeight;
}

/**
 * Update statistics display
 */
function updateStats() {
    domElements.playerXWins.textContent = gameState.stats.playerXWins;
    domElements.playerOWins.textContent = gameState.stats.playerOWins;
    domElements.drawCount.textContent = gameState.stats.draws;
    domElements.totalGames.textContent = 
        gameState.stats.playerXWins + gameState.stats.playerOWins + gameState.stats.draws;
}

// ===========================
// GAME CONTROLS
// ===========================

/**
 * Restart current game
 */
function restartGame() {
    domElements.winningLine.classList.remove('show');
    initializeGame();
}

/**
 * Start new match (reset everything)
 */
function newMatch() {
    if (confirm('Start a new match? Current game progress will be lost.')) {
        domElements.winningLine.classList.remove('show');
        initializeGame();
    }
}

/**
 * Undo last move
 */
function undoMove() {
    if (gameState.moveHistory.length === 0) {
        alert('No moves to undo!');
        return;
    }

    if (gameState.gameMode === 'ai' && gameState.moveHistory.length < 2) {
        alert('Cannot undo AI move. Make another move first!');
        return;
    }

    domElements.winningLine.classList.remove('show');

    // Remove last move
    const lastMove = gameState.moveHistory.pop();
    gameState.board[lastMove.index] = '';

    // If in AI mode, remove AI's move too
    if (gameState.gameMode === 'ai' && gameState.moveHistory.length > 0) {
        const secondLastMove = gameState.moveHistory.pop();
        gameState.board[secondLastMove.index] = '';
    }

    // Reset game state
    gameState.gameActive = true;
    gameState.currentPlayer = 'X';
    gameState.aiThinking = false;

    renderBoard();
    updatePlayerDisplay();
    updateMoveHistory();
    saveGameState();
}

/**
 * Change game mode
 */
function changeGameMode(mode) {
    gameState.gameMode = mode;
    
    domElements.modeButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });

    if (mode === 'ai') {
        domElements.difficultySection.style.display = 'block';
    } else {
        domElements.difficultySection.style.display = 'none';
    }

    restartGame();
    saveGameState();
}

/**
 * Change AI difficulty
 */
function changeAIDifficulty(difficulty) {
    gameState.aiDifficulty = difficulty;
    
    domElements.difficultyButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.difficulty === difficulty) {
            btn.classList.add('active');
        }
    });

    restartGame();
    saveGameState();
}

// ===========================
// SOUND & EFFECTS
// ===========================

/**
 * Play sound effect
 */
function playSound(type) {
    if (!gameState.soundEnabled) return;

    try {
        // Create simple beep sounds using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const now = audioContext.currentTime;
        
        let frequency, duration;

        switch (type) {
            case 'move':
                frequency = 400;
                duration = 0.1;
                break;
            case 'win':
                frequency = 800;
                duration = 0.3;
                break;
            case 'draw':
                frequency = 600;
                duration = 0.2;
                break;
            default:
                return;
        }

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

        oscillator.start(now);
        oscillator.stop(now + duration);
    } catch (e) {
        // Fallback if Web Audio API is not available
        console.log('Audio context not available');
    }
}

/**
 * Toggle sound on/off
 */
function toggleSound() {
    gameState.soundEnabled = !gameState.soundEnabled;
    domElements.soundIcon.textContent = gameState.soundEnabled ? '🔊' : '🔇';
    saveGameState();
}

// ===========================
// THEME
// ===========================

/**
 * Toggle dark/light mode
 */
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    gameState.theme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
    domElements.themeIcon.textContent = gameState.theme === 'dark' ? '🌙' : '☀️';
    saveGameState();
}

// ===========================
// CONFETTI ANIMATION
// ===========================

/**
 * Create confetti animation on win
 */
function createConfetti() {
    const container = domElements.confettiContainer;
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti');
        
        const colors = ['#00ff88', '#00d4ff', '#ff006e', '#ffa500', '#1eff00'];
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.delay = Math.random() * 0.3 + 's';
        
        container.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 3000);
    }
}

// ===========================
// STATISTICS
// ===========================

/**
 * Reset statistics
 */
function resetStats() {
    if (confirm('Are you sure you want to reset all statistics?')) {
        gameState.stats = {
            playerXWins: 0,
            playerOWins: 0,
            draws: 0
        };
        updateStats();
        saveGameState();
    }
}

// ===========================
// LOCAL STORAGE
// ===========================

/**
 * Save game state to local storage
 */
function saveGameState() {
    const state = {
        board: gameState.board,
        currentPlayer: gameState.currentPlayer,
        gameActive: gameState.gameActive,
        gameMode: gameState.gameMode,
        aiDifficulty: gameState.aiDifficulty,
        soundEnabled: gameState.soundEnabled,
        stats: gameState.stats,
        theme: gameState.theme || 'dark'
    };
    localStorage.setItem('tictactoe_gamestate', JSON.stringify(state));
}

/**
 * Load game state from local storage
 */
function loadGameState() {
    const saved = localStorage.getItem('tictactoe_gamestate');
    
    if (saved) {
        try {
            const state = JSON.parse(saved);
            gameState.stats = state.stats || gameState.stats;
            gameState.gameMode = state.gameMode || 'pvp';
            gameState.aiDifficulty = state.aiDifficulty || 'medium';
            gameState.soundEnabled = state.soundEnabled !== false;
            gameState.theme = state.theme || 'dark';

            updateStats();
            updateGameModeUI();
            updateThemeUI();
            updateSoundUI();
        } catch (e) {
            console.error('Failed to load game state:', e);
        }
    }
}

/**
 * Update game mode UI based on saved state
 */
function updateGameModeUI() {
    domElements.modeButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === gameState.gameMode) {
            btn.classList.add('active');
        }
    });

    if (gameState.gameMode === 'ai') {
        domElements.difficultySection.style.display = 'block';
    }

    domElements.difficultyButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.difficulty === gameState.aiDifficulty) {
            btn.classList.add('active');
        }
    });
}

/**
 * Update theme UI based on saved state
 */
function updateThemeUI() {
    if (gameState.theme === 'light') {
        document.body.classList.add('light-mode');
        domElements.themeIcon.textContent = '☀️';
    } else {
        document.body.classList.remove('light-mode');
        domElements.themeIcon.textContent = '🌙';
    }
}

/**
 * Update sound UI based on saved state
 */
function updateSoundUI() {
    domElements.soundIcon.textContent = gameState.soundEnabled ? '🔊' : '🔇';
}
