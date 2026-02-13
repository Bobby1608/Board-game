// /js/main.js

const canvas = document.getElementById('gameCanvas');
const turnText = document.getElementById('turn-text');
const phaseText = document.getElementById('phase-text');
const captureText = document.getElementById('capture-count');
const resetBtn = document.getElementById('resetBtn');

// Initialize
const game = new LionGame();
game.selectedNode = null; 
const view = new GameView(canvas, game);

updateUI();

// Input Handling
canvas.addEventListener('mousedown', (e) => {
    if (game.winner) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const clickedNodeId = getClickedNode(mouseX, mouseY);

    if (clickedNodeId !== null) {
        handleInteraction(clickedNodeId);
    } else {
        // Clicked void? Deselect
        game.selectedNode = null;
        updateUI();
    }
});

function handleInteraction(nodeId) {
    const clickedPiece = game.board[nodeId];

    // --- LOGIC A: HYENA PLACEMENT ---
    // If it's Hyena's turn AND we are in Placement phase
    if (game.turn === 'HYENA' && game.phase === 'PLACEMENT') {
        // Only allow clicking empty spots
        if (clickedPiece === null) {
            game.makeMove({ type: 'PLACE', on: nodeId });
            // No selection needed for placement
        }
    } 
    
    // --- LOGIC B: MOVEMENT (Standard) ---
    // (Lion always uses this. Hyena uses this only in MOVEMENT phase)
    else {
        const isMyPiece = (game.turn === 'LION' && clickedPiece === 'L') || 
                          (game.turn === 'HYENA' && clickedPiece === 'H');

        // 1. Select my piece
        if (isMyPiece) {
            game.selectedNode = nodeId;
        } 
        
        // 2. Move selected piece to target
        else if (game.selectedNode !== null) {
            const validMoves = game.getValidMoves(game.selectedNode);
            const targetMove = validMoves.find(m => m.to === nodeId);

            if (targetMove) {
                game.makeMove(targetMove);
                game.selectedNode = null;
            } else {
                game.selectedNode = null;
            }
        }
    }
    updateUI();
}

// Helper: Distance Check
function getClickedNode(x, y) {
    const HIT_RADIUS = 30;
    for (let id = 0; id < COORDINATES.length; id++) {
        const node = COORDINATES[id];
        const dist = Math.sqrt(Math.pow(x - node.x, 2) + Math.pow(y - node.y, 2));
        if (dist <= HIT_RADIUS) return id;
    }
    return null;
}

// UI Updater
function updateUI() {
    view.render();

    if (turnText) turnText.innerText = game.turn;
    
    // Show countdown during placement
    if (phaseText) {
        if (game.phase === 'PLACEMENT') {
            phaseText.innerText = `PLACEMENT (${game.hyenasToPlace} left)`;
        } else {
            phaseText.innerText = 'MOVEMENT';
        }
    }
    
    if (captureText) captureText.innerText = game.hyenasCaptured;

    if (turnText) {
        turnText.style.color = (game.turn === 'LION') ? '#e74c3c' : '#3498db';
    }

    if (game.winner) {
        setTimeout(() => alert(`🏆 GAME OVER! ${game.winner} WINS! 🏆`), 50);
    }
}

if (resetBtn) {
    resetBtn.addEventListener('click', () => {
        game.reset();
        game.selectedNode = null;
        updateUI();
    });
}