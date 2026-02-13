// /js/game.js

class LionGame {
    constructor() {
        this.reset();
    }

    reset() {
        // Board: 0-24 IDs. null = empty, 'L' = Lion, 'H' = Hyena
        this.board = Array(25).fill(null);
        
        // Game State
        this.turn = 'HYENA'; 
        this.phase = 'PLACEMENT'; // 'PLACEMENT' or 'MOVEMENT'
        this.winner = null;

        // Counters
        this.hyenasToPlace = 16; 
        this.hyenasCaptured = 0;
        
        // Initial Setup: Lion in center
        this.board[12] = 'L';
    }

    // --- CORE LOGIC ---

    // 1. Get Valid Moves
    getValidMoves(nodeId = null) {
        if (this.winner) return [];
        const moves = [];

        // --- HYENA TURN ---
        if (this.turn === 'HYENA') {
            // PHASE 1: PLACEMENT
            if (this.phase === 'PLACEMENT') {
                // Return a "PLACE" move for every empty spot
                this.board.forEach((piece, id) => {
                    if (piece === null) {
                        moves.push({ type: 'PLACE', on: id });
                    }
                });
                return moves;
            }
            
            // PHASE 2: MOVEMENT
            // Hyenas slide to empty neighbors
            if (nodeId !== null && this.board[nodeId] === 'H') {
                ADJACENCY[nodeId].forEach(neighbor => {
                    if (this.board[neighbor] === null) {
                        moves.push({ type: 'MOVE', from: nodeId, to: neighbor });
                    }
                });
            }
        }

        // --- LION TURN ---
        // Lions move identically in BOTH phases
        if (this.turn === 'LION') {
            if (nodeId !== null && this.board[nodeId] === 'L') {
                
                // A. WALK
                ADJACENCY[nodeId].forEach(neighbor => {
                    if (this.board[neighbor] === null) {
                        moves.push({ type: 'MOVE', from: nodeId, to: neighbor });
                    }
                });

                // B. JUMP (Capture)
                // Check all possible jump targets (0-24)
                for (let target = 0; target < 25; target++) {
                    const middleNode = JUMPS[`${nodeId},${target}`];
                    
                    if (middleNode !== undefined) {
                        // Must jump over Hyena into Empty spot
                        if (this.board[middleNode] === 'H' && this.board[target] === null) {
                            moves.push({
                                type: 'JUMP',
                                from: nodeId,
                                to: target,
                                captured: middleNode
                            });
                        }
                    }
                }
            }
        }
        return moves;
    }

    // 2. Execute Move
    makeMove(move) {
        if (!move) return;

        if (move.type === 'PLACE') {
            this.board[move.on] = 'H';
            this.hyenasToPlace--;
            
            // If all 16 are placed, switch to Movement phase
            if (this.hyenasToPlace === 0) {
                this.phase = 'MOVEMENT';
            }
        } 
        else if (move.type === 'MOVE') {
            this.board[move.to] = this.board[move.from];
            this.board[move.from] = null;
        } 
        else if (move.type === 'JUMP') {
            this.board[move.to] = this.board[move.from];
            this.board[move.from] = null;
            this.board[move.captured] = null; // Remove captured Hyena
            this.hyenasCaptured++;
        }

        this.checkWinCondition();
        
        // Switch Turn
        this.turn = (this.turn === 'LION') ? 'HYENA' : 'LION';
    }

    // 3. Win Conditions
    checkWinCondition() {
        // Condition A: Lion wins by capturing 5
        if (this.hyenasCaptured >= 5) {
            this.winner = 'LION';
        }

        // Condition B: Hyena wins by trapping Lion
        if (this.turn === 'LION') {
            const lionPos = this.board.indexOf('L');
            const moves = this.getValidMoves(lionPos);
            if (moves.length === 0) {
                this.winner = 'HYENA';
            }
        }
    }
}