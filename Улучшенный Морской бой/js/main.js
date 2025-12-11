document.addEventListener('DOMContentLoaded', () => {
    const startGameBtn = document.getElementById('start-game-btn');
    const resetGameBtn = document.getElementById('reset-game-btn');
    const singleplayerBtn = document.getElementById('singleplayer-btn');
    const hotseatBtn = document.getElementById('hotseat-btn');

    const game = new Game();

    singleplayerBtn.onclick = () => {
        game.selectGameMode('singleplayer');
    };

    hotseatBtn.onclick = () => {
        game.selectGameMode('hotseat');
    };

    startGameBtn.onclick = () => {
        game.startNewGame();
        startGameBtn.style.display = 'none';
        resetGameBtn.style.display = 'inline-block';
        game.updateDirectionDisplayInUI();
    };

    resetGameBtn.onclick = () => {
        game.startNewGame();
        game.updateDirectionDisplayInUI();
    };

    // Изначальное отображение
    game.updateDirectionDisplayInUI();
    game.renderBoards();
    game.updateDirectionDisplayInUI();

    // Периодически обновляем отображение направления, пока идет установка
    const directionUpdateInterval = setInterval(() => {
        if (game.gameState.startsWith('setup_')) {
            game.updateDirectionDisplayInUI();
        } else {
            clearInterval(directionUpdateInterval);
        }
    }, 100);
});