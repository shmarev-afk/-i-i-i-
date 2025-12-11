class AI {
    constructor(boardSize = 10) {
        this.boardSize = boardSize;
        this.shots = new Set(); // Множество сделанных выстрелов
        this.lastHit = null; // Последнее попадание
        this.hitStack = []; // Стек попаданий для поиска корабля
        this.directions = [
            { dx: 1, dy: 0 },  // вправо
            { dx: -1, dy: 0 }, // влево
            { dx: 0, dy: 1 },  // вниз
            { dx: 0, dy: -1 }  // вверх
        ];
    }

    // Генерация случайного выстрела
    generateRandomShot() {
        let x, y;
        let attempts = 0;
        
        do {
            x = Math.floor(Math.random() * this.boardSize);
            y = Math.floor(Math.random() * this.boardSize);
            attempts++;
        } while (this.shots.has(`${x},${y}`) && attempts < 100);
        
        return { x, y };
    }

    // Генерация интеллектуального выстрела
    generateSmartShot() {
        // Если есть незавершенное попадание - продолжаем поиск корабля
        if (this.hitStack.length > 0) {
            return this.generateTargetedShot();
        }
        
        // Иначе случайный выстрел
        return this.generateRandomShot();
    }

    // Целевой выстрел вокруг попадания
    generateTargetedShot() {
        while (this.hitStack.length > 0) {
            const { x, y, directionIndex = 0 } = this.hitStack[0];
            
            // Пробуем все направления по порядку
            for (let i = directionIndex; i < this.directions.length; i++) {
                const dir = this.directions[i];
                const newX = x + dir.dx;
                const newY = y + dir.dy;
                
                if (this.isValidShot(newX, newY)) {
                    // Обновляем направление в стеке
                    this.hitStack[0].directionIndex = i + 1;
                    return { x: newX, y: newY };
                }
            }
            
            // Если все направления проверены - удаляем из стека
            this.hitStack.shift();
        }
        
        return this.generateRandomShot();
    }

    // Проверка валидности выстрела
    isValidShot(x, y) {
        return x >= 0 && x < this.boardSize && 
               y >= 0 && y < this.boardSize && 
               !this.shots.has(`${x},${y}`);
    }

    // Регистрация выстрела
    registerShot(x, y, isHit) {
        const shotKey = `${x},${y}`;
        this.shots.add(shotKey);
        
        if (isHit) {
            this.lastHit = { x, y };
            
            // Добавляем в стек для поиска направления корабля
            if (!this.hitStack.some(hit => hit.x === x && hit.y === y)) {
                this.hitStack.unshift({ x, y, directionIndex: 0 });
            }
        }
    }

    // Сброс состояния ИИ
    reset() {
        this.shots.clear();
        this.lastHit = null;
        this.hitStack = [];
    }

    // Получение следующего хода
    getNextMove() {
        return this.generateSmartShot();
    }
}