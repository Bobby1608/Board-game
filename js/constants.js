// CONFIGURATION
const GRID_SIZE = 100;
const OFFSET = 50;
const ROWS = 5;
const COLS = 5;

// 1. VISUAL COORDINATES
const COORDINATES = Object.freeze(
  Array.from({ length: ROWS * COLS }, (_, id) => {
    const r = Math.floor(id / COLS);
    const c = id % COLS;
    return {
      x: c * GRID_SIZE + OFFSET,
      y: (ROWS - 1 - r) * GRID_SIZE + OFFSET // Flip Y
    };
  })
);

// 2. ADJACENCY LIST
const ADJACENCY = {};

function addConnection(a, b) {
  if (!ADJACENCY[a]) ADJACENCY[a] = [];
  if (!ADJACENCY[b]) ADJACENCY[b] = [];
  if (!ADJACENCY[a].includes(b)) ADJACENCY[a].push(b);
  if (!ADJACENCY[b].includes(a)) ADJACENCY[b].push(a);
}

for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const current = r * COLS + c;
    // Orthogonal
    if (c < COLS - 1) addConnection(current, current + 1); // Right
    if (r < ROWS - 1) addConnection(current, current + 5); // Up
    // Diagonals
    if (r < ROWS - 1 && c < COLS - 1) addConnection(current, (r + 1) * COLS + (c + 1));
    if (r < ROWS - 1 && c > 0) addConnection(current, (r + 1) * COLS + (c - 1));
  }
}

// 3. JUMP TABLE
const JUMPS = {};

Object.keys(ADJACENCY).forEach(startIdStr => {
  const start = parseInt(startIdStr);
  const startRow = Math.floor(start / COLS);
  const startCol = start % COLS;

  ADJACENCY[start].forEach(mid => {
    const midRow = Math.floor(mid / COLS);
    const midCol = mid % COLS;
    const dRow = midRow - startRow;
    const dCol = midCol - startCol;
    const endRow = midRow + dRow;
    const endCol = midCol + dCol;

    if (endRow >= 0 && endRow < ROWS && endCol >= 0 && endCol < COLS) {
      const end = endRow * COLS + endCol;
      if (ADJACENCY[mid].includes(end)) {
        JUMPS[`${start},${end}`] = mid;
      }
    }
  });
});