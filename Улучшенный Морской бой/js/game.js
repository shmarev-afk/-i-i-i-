class Game {
    constructor(boardSize = 10) {
        this.player1Board = new Board(boardSize);
        this.player2Board = new Board(boardSize);
        this.ai = new AI(boardSize);

        this.currentPlayerIndex = 1;
        this.boardSize = boardSize;
        this.shipSizes = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
        this.gameOver = false;
        this.playerMessageElement = document.querySelector('.player-message');
        this.enemyMessageElement = document.querySelector('.enemy-message');
        this.gameStatusElement = document.getElementById('game-status');

        this.gameMode = 'hotseat'; // 'hotseat' или 'singleplayer'
        this.gameState = 'mode_selection'; // 'mode_selection', 'setup_p1', 'setup_p2', 'player_turn', 'ai_turn', 'game_over'

        this.currentShipToPlaceIndex = 0;
        this.currentShipDirection = 'horizontal';
        this.isPlacingCurrentPlayerShip = false;
    }

    // Выбор режима игры
    selectGameMode(mode) {
        this.gameMode = mode;
        this.gameState = 'setup_p1';
        
        document.querySelector('.game-mode-selection').style.display = 'none';
        document.getElementById('start-game-btn').style.display = 'inline-block';
        
        if (mode === 'singleplayer') {
            // Автоматически размещаем корабли ИИ
            this.player2Board.randomlyPlaceShips(this.shipSizes);
            this.updateGameStatus('Разместите ваши корабли');
        } else {
            this.updateGameStatus('Игрок 1: Разместите ваши корабли');
        }
        
        this.renderBoards();
        this.enableSetupInteraction();
    }

    // Запуск игры
    startNewGame() {
        this.currentPlayerIndex = 1;
        this.gameOver = false;
        
        if (this.gameMode === 'singleplayer') {
            this.gameState = 'setup_p1';
            this.player2Board.randomlyPlaceShips(this.shipSizes);
        } else {
            this.gameState = 'setup_p1';
        }
        
        this.currentShipToPlaceIndex = 0;
        this.currentShipDirection = 'horizontal';
        this.isPlacingCurrentPlayerShip = true;
        this.ai.reset();

        this.player1Board = new Board(this.boardSize);
        if (this.gameMode !== 'singleplayer') {
            this.player2Board = new Board(this.boardSize);
        }

        this.clearMessages();
        
        if (this.gameMode === 'singleplayer') {
            const directionText = this.currentShipDirection === 'horizontal' ? 'горизонтальное' : 'вертикальное';
            this.updateGameStatus(`Разместите ваш ${this.shipSizes[0]}-палубный корабль (${directionText}).`);
        } else {
            const directionText = this.currentShipDirection === 'horizontal' ? 'горизонтальное' : 'вертикальное';
            this.updateGameStatus(`Игрок 1: Разместите ваш ${this.shipSizes[0]}-палубный корабль (${directionText}).`);
        }
        
        this.renderBoards();
        this.enableSetupInteraction();
        document.getElementById('start-game-btn').style.display = 'none';
        document.getElementById('reset-game-btn').style.display = 'inline-block';
        this.disablePlayerBoardInteraction();
    }

    // Метод для обновления отображения направления, который будет вызываться извне
    updateDirectionDisplayInUI() {
        const currentDirectionSpan = document.getElementById('current-direction');
        if (currentDirectionSpan) {
            // Переводим направление на русский
            const directionText = this.currentShipDirection === 'horizontal' ? 'горизонтальное' : 'вертикальное';
            currentDirectionSpan.textContent = directionText;
        }
    }

    // Включает взаимодействие для этапа расстановки кораблей (общий метод)
    enableSetupInteraction() {
        const setupBoardElement = document.getElementById('player-board');
        if (setupBoardElement) {
            setupBoardElement.onclick = (event) => {
                if (!this.gameState.startsWith('setup_')) return;

                const target = event.target;
                if (target.classList.contains('cell')) {
                    const x = parseInt(target.dataset.x);
                    const y = parseInt(target.dataset.y);

                    const currentBoard = this.getCurrentPlayerBoard();
                    const shipSize = this.shipSizes[this.currentShipToPlaceIndex];
                    const ship = new Ship(shipSize, x, y, this.currentShipDirection);

                    if (currentBoard.canPlaceShip(ship)) {
                        currentBoard.placeShip(ship);
                        this.renderBoards(); // Обновляем поле, чтобы показать корабль
                        this.currentShipToPlaceIndex++;

                        if (this.currentShipToPlaceIndex < this.shipSizes.length) {
                            const directionText = this.currentShipDirection === 'horizontal' ? 'горизонтальное' : 'вертикальное';
                            if (this.gameMode === 'singleplayer') {
                                this.updateGameStatus(`Разместите ваш ${shipSize}-палубный корабль (${directionText}).`);
                            } else {
                                this.updateGameStatus(`Игрок ${this.currentPlayerIndex}: Разместите ваш ${shipSize}-палубный корабль (${directionText}).`);
                            }
                        } else {
                            this.isPlacingCurrentPlayerShip = false;
                            const nextPlayerIndex = this.currentPlayerIndex === 1 ? 2 : 1;
                            
                            if (this.gameMode === 'singleplayer' || nextPlayerIndex === 1) {
                                // Завершили расстановку
                                this.gameState = 'player_turn';
                                this.currentPlayerIndex = 1;
                                
                                if (this.gameMode === 'singleplayer') {
                                    this.updateGameStatus('Ваш ход!');
                                } else {
                                    this.updateGameStatus('Игрок 1: Ваш ход!');
                                }
                                
                                this.enablePlayerBoardInteraction();
                                this.disableSetupInteraction();
                                this.renderBoards();
                            } else {
                                // Переход к следующему игроку в hotseat режиме
                                this.gameState = `setup_${nextPlayerIndex}`;
                                this.currentPlayerIndex = nextPlayerIndex;
                                this.currentShipToPlaceIndex = 0;
                                this.currentShipDirection = 'horizontal';
                                this.isPlacingCurrentPlayerShip = true;
                                const directionText = this.currentShipDirection === 'horizontal' ? 'горизонтальное' : 'вертикальное';
                                this.updateGameStatus(`Игрок ${nextPlayerIndex}: Разместите ваш ${this.shipSizes[0]}-палубный корабль (${directionText}).`);
                                this.renderBoards();
                            }
                        }
                    } else {
                        if (this.gameMode === 'singleplayer') {
                            this.displayMessage('player1', 'Невозможно разместить корабль здесь!');
                        } else {
                            this.displayMessage(`player${this.currentPlayerIndex}`, 'Невозможно разместить корабль здесь!');
                        }
                    }
                }
            };
        }

        const rotateBtn = document.getElementById('rotate-ship-btn');
        if (rotateBtn) {
            rotateBtn.onclick = () => {
                if (this.gameState.startsWith('setup_')) {
                    this.currentShipDirection = this.currentShipDirection === 'horizontal' ? 'vertical' : 'horizontal';
                    const directionText = this.currentShipDirection === 'horizontal' ? 'горизонтальное' : 'вертикальное';
                    
                    if (this.gameMode === 'singleplayer') {
                        this.updateGameStatus(`Разместите ваш ${this.shipSizes[this.currentShipToPlaceIndex]}-палубный корабль (${directionText}).`);
                    } else {
                        this.updateGameStatus(`Игрок ${this.currentPlayerIndex}: Разместите ваш ${this.shipSizes[this.currentShipToPlaceIndex]}-палубный корабль (${directionText}).`);
                    }
                    
                    this.updateDirectionDisplayInUI();
                }
            };
            document.getElementById('direction-controls').style.display = 'block';
        }
    }

    disableSetupInteraction() {
        const setupBoardElement = document.getElementById('player-board');
        if (setupBoardElement) {
            setupBoardElement.onclick = null;
        }
        document.getElementById('direction-controls').style.display = 'none';
    }

    // Получает доску текущего игрока
    getCurrentPlayerBoard() {
        return this.currentPlayerIndex === 1 ? this.player1Board : this.player2Board;
    }

    // Получает доску противника текущего игрока
    getOpponentBoard() {
        return this.currentPlayerIndex === 1 ? this.player2Board : this.player1Board;
    }

    // Обработка хода игрока
    playerTurn(x, y) {
        if (this.gameState !== 'player_turn' || this.gameOver) return;

        const opponentBoard = this.getOpponentBoard();
        const result = opponentBoard.receiveAttack(x, y);
        this.displayMessage('player1', result.message);
        this.updateCellInUI(document.getElementById('enemy-board'), x, y, result.status);

        // Регистрируем выстрел для ИИ (в режиме одиночной игры)
        if (this.gameMode === 'singleplayer') {
            this.ai.registerShot(x, y, result.status === 'hit' || result.status === 'sunk');
        }

        if (result.status === 'hit' || result.status === 'sunk') {
            if (opponentBoard.allShipsSunk()) {
                this.endGame(this.gameMode === 'singleplayer' ? 'Вы' : `Игрок ${this.currentPlayerIndex}`);
            }
        } else {
            if (this.gameMode === 'singleplayer') {
                this.switchToAITurn();
            } else {
                this.switchPlayerTurn();
            }
        }
    }

    // Переход хода к ИИ
    switchToAITurn() {
        this.gameState = 'ai_turn';
        this.updateGameStatus('Ход противника...');
        this.disablePlayerBoardInteraction();

        // ИИ делает ход через небольшую задержу для реалистичности
        setTimeout(() => {
            this.aiTurn();
        }, 1000);
    }

    // Ход ИИ
    aiTurn() {
        if (this.gameState !== 'ai_turn' || this.gameOver) return;

        const { x, y } = this.ai.getNextMove();
        const result = this.player1Board.receiveAttack(x, y);
        
        this.displayMessage('player2', result.message);
        this.updateCellInUI(document.getElementById('player-board'), x, y, result.status);
        
        // Регистрируем выстрел ИИ
        this.ai.registerShot(x, y, result.status === 'hit' || result.status === 'sunk');

        if (result.status === 'hit' || result.status === 'sunk') {
            if (this.player1Board.allShipsSunk()) {
                this.endGame('Компьютер');
            } else {
                // ИИ продолжает ход при попадании
                setTimeout(() => {
                    this.aiTurn();
                }, 800);
            }
        } else {
            // Возвращаем ход игроку
            this.gameState = 'player_turn';
            this.updateGameStatus('Ваш ход!');
            this.enablePlayerBoardInteraction();
        }
    }

    // Переключает ход между игроками (для hotseat)
    switchPlayerTurn() {
        this.currentPlayerIndex = this.currentPlayerIndex === 1 ? 2 : 1;
        this.gameState = 'player_turn';
        this.updateGameStatus(`Игрок ${this.currentPlayerIndex}: Ваш ход!`);
        this.enablePlayerBoardInteraction();
        this.renderBoards();
    }

    // Окончание игры
    endGame(winner) {
        this.gameOver = true;
        this.gameState = 'game_over';
        this.disablePlayerBoardInteraction();
        this.disableSetupInteraction();
        
        let message = '';
        if (winner) {
            message = `${winner} победили!`;
            this.gameStatusElement.style.color = winner === 'Вы' || winner.includes('1') ? '#28a745' : '#dc3545';
        } else {
            message = 'Ничья!';
            this.gameStatusElement.style.color = '#ffc107';
        }
        
        this.updateGameStatus(message);
        document.getElementById('reset-game-btn').style.display = 'inline-block';
        this.showAllShips();
    }

    // Показывает все корабли на полях
    showAllShips() {
        // Показываем корабли игрока 1 на его поле
        this.renderBoardWithShips('player-board', this.player1Board);
        // Показываем корабли игрока 2 на поле противника (т.е. на enemy-board)
        this.renderBoardWithShips('enemy-board', this.player2Board);
    }

    // Вспомогательный метод для отрисовки поля с кораблями
    renderBoardWithShips(boardElementId, board) {
        const boardElement = document.getElementById(boardElementId);
        if (!boardElement) return;
        for (let y = 0; y < board.size; y++) {
            for (let x = 0; x < board.size; x++) {
                const cellElement = boardElement.querySelector(`#cell-${y}-${x}`);
                if (cellElement) {
                    const cellData = board.grid[y][x];
                    // Отображаем корабли, только если они есть, не подбиты и не промахнуты
                    if (cellData.isShip && !cellData.isHit && !cellData.isMiss) {
                        cellElement.classList.add('ship');
                    }
                }
            }
        }
    }

    // Очищает сообщения на поле
    clearMessages() {
        this.playerMessageElement.textContent = '';
        this.enemyMessageElement.textContent = '';
    }

    // Отображает сообщение
    displayMessage(boardType, message) {
        if (boardType === 'player1') {
            this.playerMessageElement.textContent = message;
        } else if (boardType === 'player2') {
            this.enemyMessageElement.textContent = message;
        }
    }

    // Обновляет статус игры
    updateGameStatus(status) {
        this.gameStatusElement.textContent = status;
    }

    // Отрисовывает оба поля
    renderBoards() {
        if (this.gameState === 'mode_selection') {
            this.renderBoard('player-board', this.player1Board, false);
            this.renderBoard('enemy-board', this.player2Board, false);
            return;
        }

        if (this.gameState.startsWith('setup_')) {
            if (this.currentPlayerIndex === 1) {
                this.renderBoard('player-board', this.player1Board, true);
                this.renderBoard('enemy-board', this.player2Board, false);
            } else {
                this.renderBoard('player-board', this.player2Board, true);
                this.renderBoard('enemy-board', this.player1Board, false);
            }
        } else if (this.gameState === 'player_turn' || this.gameState === 'ai_turn') {
            if (this.gameMode === 'singleplayer') {
                this.renderBoard('player-board', this.player1Board, true);
                this.renderBoard('enemy-board', this.player2Board, false);
            } else {
                if (this.currentPlayerIndex === 1) {
                    this.renderBoard('player-board', this.player1Board, true);
                    this.renderBoard('enemy-board', this.player2Board, false);
                } else {
                    this.renderBoard('player-board', this.player2Board, true);
                    this.renderBoard('enemy-board', this.player1Board, false);
                }
            }
        } else if (this.gameState === 'game_over') {
            this.renderBoard('player-board', this.player1Board, true);
            this.renderBoard('enemy-board', this.player2Board, true);
        }
    }

    // Создает HTML-представление поля
    renderBoard(boardElementId, board, showShips) {
        const boardElement = document.getElementById(boardElementId);
        if (!boardElement) return;
        boardElement.innerHTML = ''; // Очищаем перед отрисовкой

        for (let y = 0; y < board.size; y++) {
            for (let x = 0; x < board.size; x++) {
                const cell = document.createElement('div');
                cell.id = `cell-${y}-${x}`;
                cell.classList.add('cell');
                cell.dataset.x = x;
                cell.dataset.y = y;

                const cellData = board.grid[y][x];
                // Отображаем корабли только если showShips = true И они не были атакованы
                if (showShips && cellData.isShip && !cellData.isHit && !cellData.isMiss) {
                    cell.classList.add('ship');
                }
                // Отображаем результаты попаданий/промахов
                if (cellData.isHit) {
                    cell.classList.add('hit');
                    cell.textContent = 'X';
                } else if (cellData.isMiss) {
                    cell.classList.add('miss');
                    cell.textContent = '•';
                }

                boardElement.appendChild(cell);
            }
        }
    }

    // Обновляет состояние отдельной ячейки в UI
    updateCellInUI(boardElement, x, y, status) {
        const cellElement = boardElement.querySelector(`#cell-${y}-${x}`);
        if (cellElement) {
            if (status === 'hit') {
                cellElement.classList.add('hit');
                cellElement.textContent = 'X';
            } else if (status === 'miss') {
                cellElement.classList.add('miss');
                cellElement.textContent = '•';
            } else if (status === 'sunk') {
                cellElement.classList.add('hit');
                cellElement.textContent = 'X';
            }
        }
    }

    // Включает взаимодействие с полем противника (для стрельбы)
    enablePlayerBoardInteraction() {
        const targetBoardElement = document.getElementById('enemy-board');
        if (targetBoardElement) {
            targetBoardElement.onclick = (event) => {
                if (this.gameState !== 'player_turn' || this.gameOver) return;
                const target = event.target;
                // Проверяем, что это ячейка и по ней еще не стреляли
                if (target.classList.contains('cell') && !target.classList.contains('hit') && !target.classList.contains('miss')) {
                    const x = parseInt(target.dataset.x);
                    const y = parseInt(target.dataset.y);
                    this.playerTurn(x, y);
                }
            };
        }
    }

    // Отключает взаимодействие с полем противника
    disablePlayerBoardInteraction() {
        const targetBoardElement = document.getElementById('enemy-board');
        if (targetBoardElement) {
            targetBoardElement.onclick = null;
        }
    }
}