class Board {
    constructor(size = 10) {
        this.size = size;
        this.grid = this.createGrid(); // 2D массив, представляющий поле
        this.ships = []; // Массив объектов кораблей на поле
        this.shots = new Set(); // Множество координат, куда стреляли (например, "0,0")
        this.hits = new Set();  // Множество координат попаданий
    }

    // Создает пустую сетку поля
    createGrid() {
        const grid = [];
        for (let y = 0; y < this.size; y++) {
            grid[y] = [];
            for (let x = 0; x < this.size; x++) {
                grid[y][x] = {
                    x: x,
                    y: y,
                    isOccupied: false, // Занята ли ячейка кораблем
                    isShip: false,     // Является ли ячейка частью корабля
                    isHit: false,      // Была ли попадание в эту ячейку
                    isMiss: false      // Был ли промах в эту ячейку
                };
            }
        }
        return grid;
    }

    // Возвращает ячейку по координатам
    getCell(x, y) {
        if (x >= 0 && x < this.size && y >= 0 && y < this.size) {
            return this.grid[y][x];
        }
        return null;
    }

    // Проверяет, может ли корабль быть размещен в данной позиции
    canPlaceShip(ship) {
        for (const shipCell of ship.cells) {
            const { x, y } = shipCell;
            // Проверка границ поля
            if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
                return false;
            }

            // Проверка, занята ли ячейка или соседние ячейки
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const checkX = x + dx;
                    const checkY = y + dy;

                    if (checkX >= 0 && checkX < this.size && checkY >= 0 && checkY < this.size) {
                        const cell = this.getCell(checkX, checkY);
                        if (cell.isOccupied) {
                            return false; // Соседняя ячейка или сама ячейка занята
                        }
                    }
                }
            }
        }
        return true;
    }

    // Размещает корабль на поле
    placeShip(ship) {
        if (!this.canPlaceShip(ship)) {
            return false; // Невозможно разместить корабль
        }
        for (const shipCell of ship.cells) {
            const { x, y } = shipCell;
            const cell = this.getCell(x, y);
            cell.isOccupied = true;
            cell.isShip = true;
        }
        this.ships.push(ship);
        return true;
    }

    // Генерация случайной расстановки кораблей
    randomlyPlaceShips(shipSizes) {
        this.ships = []; // Очищаем текущие корабли
        this.grid = this.createGrid(); // Сбрасываем сетку
        const directions = ['horizontal', 'vertical'];

        for (const size of shipSizes) {
            let placed = false;
            while (!placed) {
                const direction = directions[Math.floor(Math.random() * directions.length)];
                const x = Math.floor(Math.random() * this.size);
                const y = Math.floor(Math.random() * this.size);

                const ship = new Ship(size, x, y, direction);
                if (this.canPlaceShip(ship)) {
                    this.placeShip(ship);
                    placed = true;
                }
            }
        }
    }

    // Обрабатывает выстрел по координатам
    receiveAttack(x, y) {
        const shotKey = `${x},${y}`;
        if (this.shots.has(shotKey)) {
            return { status: 'already_shot', message: 'Вы уже стреляли сюда!' };
        }

        this.shots.add(shotKey);
        const cell = this.getCell(x, y);

        if (!cell) {
            return { status: 'invalid', message: 'Некорректные координаты!' };
        }

        let hitShip = null;
        for (const ship of this.ships) {
            if (ship.isAtPosition(x, y)) {
                hitShip = ship;
                break;
            }
        }

        if (hitShip) {
            hitShip.isHit(x, y);
            cell.isHit = true;
            this.hits.add(shotKey);
            if (hitShip.sunk) {
                return { status: 'sunk', message: `Корабль противника потоплен!` };
            }
            return { status: 'hit', message: `Попадание!` };
        } else {
            cell.isMiss = true;
            return { status: 'miss', message: `Промах!` };
        }
    }

    // Проверяет, все ли корабли потоплены
    allShipsSunk() {
        return this.ships.every(ship => ship.sunk);
    }
}