class GameView {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.game = game;
        
        this.nodeRadius = 15;
        this.colors = {
            board: "#ecf0f1",
            lines: "#bdc3c7",
            node: "#95a5a6",
            lion: "#e74c3c",
            hyena: "#2c3e50",
            highlight: "rgba(46, 204, 113, 0.6)", 
            selected: "#f1c40f"
        };
    }

    render() {
        // Clear
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = this.colors.board;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Lines
        this.ctx.strokeStyle = this.colors.lines;
        this.ctx.lineWidth = 4;
        this.ctx.lineCap = "round";
        const drawnLines = new Set(); 

        for (let id in ADJACENCY) {
            const start = COORDINATES[id];
            ADJACENCY[id].forEach(neighborId => {
                const key = [Math.min(id, neighborId), Math.max(id, neighborId)].join('-');
                if (!drawnLines.has(key)) {
                    const end = COORDINATES[neighborId];
                    this.ctx.beginPath();
                    this.ctx.moveTo(start.x, start.y);
                    this.ctx.lineTo(end.x, end.y);
                    this.ctx.stroke();
                    drawnLines.add(key);
                }
            });
        }

        // Nodes
        for (let i = 0; i < COORDINATES.length; i++) {
            const pos = COORDINATES[i];
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
            this.ctx.fillStyle = this.colors.node;
            this.ctx.fill();
        }

        // Highlights
        if (this.game.selectedNode !== null) {
            const moves = this.game.getValidMoves(this.game.selectedNode);
            moves.forEach(move => {
                const targetPos = COORDINATES[move.to];
                this.ctx.beginPath();
                this.ctx.arc(targetPos.x, targetPos.y, this.nodeRadius + 8, 0, Math.PI * 2);
                this.ctx.fillStyle = this.colors.highlight;
                this.ctx.fill();
            });
        }

        // Pieces
        this.game.board.forEach((piece, id) => {
            if (piece) {
                const pos = COORDINATES[id];
                const isSelected = (this.game.selectedNode === parseInt(id));
                this.drawPiece(pos.x, pos.y, piece, isSelected);
            }
        });
    }

    drawPiece(x, y, type, isSelected) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, this.nodeRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = (type === 'L') ? this.colors.lion : this.colors.hyena;
        this.ctx.fill();

        if (isSelected) {
            this.ctx.lineWidth = 4;
            this.ctx.strokeStyle = this.colors.selected;
            this.ctx.stroke();
        } else {
            this.ctx.lineWidth = 2;
            this.ctx.strokeStyle = "rgba(0,0,0,0.2)";
            this.ctx.stroke();
        }

        this.ctx.fillStyle = "white";
        this.ctx.font = "bold 14px sans-serif";
        this.ctx.textAlign = "center";
        this.ctx.textBaseline = "middle";
        this.ctx.fillText(type, x, y + 1); 
    }
}