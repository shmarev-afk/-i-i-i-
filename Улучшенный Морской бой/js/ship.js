class Ship {
    constructor(size, x, y, direction) {
        this.size = size; // Размер корабля (количество палуб)
        this.x = x;       // Координата X (столбец)
        this.y = y;       // Координата Y (строка)
        this.direction = direction; // 'горизонтально' или 'вертикально'
        this.hits = 0; // Количество попаданий
        this.sunk = false; // Потоплен ли корабль
        this.cells = this.generateCells(); // Массив ячеек, занимаемых кораблем
    }

    // Генерирует массив координат ячеек, которые занимает корабль
    generateCells() {
        const cells = [];
        for (let i = 0; i < this.size; i++) {
            if (this.direction === 'horizontal') {
                cells.push({ x: this.x + i, y: this.y });
            } else { // vertical
                cells.push({ x: this.x, y: this.y + i });
            }
        }
        return cells;
    }

    // Проверяет, попали ли в корабль по заданным координатам
    isHit(x, y) {
        for (const cell of this.cells) {
            if (cell.x === x && cell.y === y) {
                this.hits++;
                if (this.hits === this.size) {
                    this.sunk = true;
                }
                return true;
            }
        }
        return false;
    }

    // Проверяет, находится ли корабль на заданных координатах
    isAtPosition(x, y) {
        for (const cell of this.cells) {
            if (cell.x === x && cell.y === y) {
                return true;
            }
        }
        return false;
    }
}