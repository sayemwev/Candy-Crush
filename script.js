document.addEventListener('DOMContentLoaded', () => {
    const gameGrid = document.getElementById('game-grid');
    const scoreDisplay = document.getElementById('score');
    const levelDisplay = document.getElementById('level');
    const messageArea = document.getElementById('message-area');
    const startButton = document.getElementById('start-button');
    const resetButton = document.getElementById('reset-button');
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalScoreDisplay = document.getElementById('final-score');

    const width = 8;
    const candies = [];
    const candyColors = [
        'candy-0', // Red
        'candy-1', // Green
        'candy-2', // Blue
        'candy-3', // Pink
        'candy-4', // Yellow
        'candy-5'  // Purple
    ];

    let score = 0;
    let level = 1;
    let candiesMoved = 0; // Number of swaps allowed per level (can be used for move limit)
    let selectedCandy = null;
    let isDragging = false;
    let gameInterval;
    let gameRunning = false;

    // Level configuration (you can add more levels here)
    const levels = [
        { targetScore: 100, movesAllowed: 20, timeLimit: 0 }, // Level 1
        { targetScore: 250, movesAllowed: 25, timeLimit: 0 }, // Level 2
        { targetScore: 500, movesAllowed: 30, timeLimit: 0 }, // Level 3
        { targetScore: 800, movesAllowed: 35, timeLimit: 0 }, // Level 4
        { targetScore: 1200, movesAllowed: 40, timeLimit: 0 }, // Level 5
        // Add 45 more levels here...
        // Example:
        // { targetScore: 1600, movesAllowed: 45, timeLimit: 0 }, // Level 6
        // ... up to 50 levels
    ];

    function createBoard() {
        gameGrid.innerHTML = ''; // Clear existing grid
        candies.length = 0; // Clear existing candies array
        for (let i = 0; i < width * width; i++) {
            const candy = document.createElement('div');
            candy.setAttribute('draggable', true);
            candy.setAttribute('id', i);
            const randomColor = Math.floor(Math.random() * candyColors.length);
            candy.classList.add('candy', candyColors[randomColor]);
            gameGrid.appendChild(candy);
            candies.push(candy);
        }
    }

    function startGame() {
        score = 0;
        level = 1;
        candiesMoved = 0;
        scoreDisplay.textContent = score;
        levelDisplay.textContent = level;
        messageArea.textContent = '';
        gameOverScreen.classList.add('hidden');
        startButton.classList.add('hidden');
        resetButton.classList.remove('hidden');
        gameRunning = true;

        createBoard();
        checkAllMatches(); // Initial check for matches to avoid starting with matches
        fillEmptySpaces(); // Fill any removed candies

        // Add event listeners after board is created
        candies.forEach(candy => {
            candy.addEventListener('dragstart', dragStart);
            candy.addEventListener('dragover', dragOver);
            candy.addEventListener('dragenter', dragEnter);
            candy.addEventListener('dragLeave', dragLeave);
            candy.addEventListener('drop', dragDrop);
            candy.addEventListener('dragend', dragEnd);
            // For mobile touch events
            candy.addEventListener('touchstart', touchStart);
            candy.addEventListener('touchmove', touchMove);
            candy.addEventListener('touchend', touchEnd);
        });

        // Start game loop
        gameInterval = setInterval(gameLoop, 100); // Check for matches every 100ms
    }

    function gameLoop() {
        if (!gameRunning) return;

        checkRowsForThree();
        checkColumnsForThree();
        checkRowsForFour();
        checkColumnsForFour();
        checkRowsForFive();
        checkColumnsForFive();
        fillEmptySpaces();

        if (score >= levels[level - 1].targetScore && level < levels.length) {
            levelUp();
        } else if (score >= levels[levels.length - 1].targetScore && level === levels.length) {
            messageArea.textContent = "Congratulations! You completed all levels!";
            endGame();
        } else if (candiesMoved >= levels[level - 1].movesAllowed) {
            messageArea.textContent = "Out of moves!";
            endGame();
        }
    }

    function endGame() {
        gameRunning = false;
        clearInterval(gameInterval);
        finalScoreDisplay.textContent = score;
        gameOverScreen.classList.remove('hidden');
        candies.forEach(candy => {
            candy.removeEventListener('dragstart', dragStart);
            candy.removeEventListener('dragover', dragOver);
            candy.removeEventListener('dragenter', dragEnter);
            candy.removeEventListener('dragLeave', dragLeave);
            candy.removeEventListener('drop', dragDrop);
            candy.removeEventListener('dragend', dragEnd);
            candy.removeEventListener('touchstart', touchStart);
            candy.removeEventListener('touchmove', touchMove);
            candy.removeEventListener('touchend', touchEnd);
        });
    }

    function levelUp() {
        level++;
        messageArea.textContent = `Level Up! Welcome to Level ${level}!`;
        levelDisplay.textContent = level;
        candiesMoved = 0; // Reset moves for new level
        score = 0; // Reset score for new level
        scoreDisplay.textContent = score;
        // Optionally, re-generate board for a fresh start or add new candy types
        setTimeout(() => {
            messageArea.textContent = '';
            createBoard();
            checkAllMatches();
            fillEmptySpaces();
        }, 1500); // Small delay to show message
    }


    let candyBeingDragged;
    let candyBeingReplaced;
    let candyIdBeingDragged;
    let candyIdBeingReplaced;

    // Drag functions
    function dragStart() {
        candyBeingDragged = this;
        candyIdBeingDragged = parseInt(this.id);
        selectedCandy = this;
        this.classList.add('selected');
        // console.log('dragstart', this.id);
    }

    function dragOver(e) {
        e.preventDefault();
        // console.log('dragover', this.id);
    }

    function dragEnter(e) {
        e.preventDefault();
        // console.log('dragenter', this.id);
    }

    function dragLeave() {
        // console.log('dragleave', this.id);
    }

    function dragDrop() {
        // console.log('dragdrop', this.id);
        candyBeingReplaced = this;
        candyIdBeingReplaced = parseInt(this.id);

        candies[candyIdBeingDragged].classList.remove('selected');
        selectedCandy = null;

        // Swap the visual candies
        let tempClassDragged = candyBeingDragged.classList[1];
        let tempClassReplaced = candyBeingReplaced.classList[1];

        candyBeingReplaced.classList.remove(tempClassReplaced);
        candyBeingReplaced.classList.add(tempClassDragged);

        candyBeingDragged.classList.remove(tempClassDragged);
        candyBeingDragged.classList.add(tempClassReplaced);

        candiesMoved++; // Increment move count
        messageArea.textContent = `Moves: ${candiesMoved}/${levels[level-1].movesAllowed}`;

        setTimeout(() => {
            if (!checkValidMove()) {
                // If invalid move, swap back
                candyBeingReplaced.classList.remove(tempClassDragged);
                candyBeingReplaced.classList.add(tempClassReplaced);

                candyBeingDragged.classList.remove(tempClassReplaced);
                candyBeingDragged.classList.add(tempClassDragged);
                candiesMoved--; // Decrement move count if invalid
                messageArea.textContent = "Invalid move!";
            } else {
                // If valid, allow time for animation and then check for matches
            }
        }, 100);
    }

    function dragEnd() {
        // console.log('dragend', this.id);
        candies[candyIdBeingDragged].classList.remove('selected');
        selectedCandy = null;
    }

    // Touch functions (for mobile)
    let touchStartX, touchStartY;
    let touchTargetId;

    function touchStart(e) {
        e.preventDefault(); // Prevent default scroll behavior
        selectedCandy = this;
        touchTargetId = parseInt(this.id);
        selectedCandy.classList.add('selected');
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        isDragging = true;
    }

    function touchMove(e) {
        if (!isDragging || !selectedCandy) return;
        e.preventDefault(); // Prevent default scroll behavior during drag
    }

    function touchEnd(e) {
        if (!isDragging || !selectedCandy) return;

        isDragging = false;
        selectedCandy.classList.remove('selected');
        const touch = e.changedTouches[0];
        const touchEndX = touch.clientX;
        const touchEndY = touch.clientY;

        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;

        let targetCandyId = -1;

        // Determine the swipe direction
        if (Math.abs(deltaX) > Math.abs(deltaY)) { // Horizontal swipe
            if (deltaX > 0 && touchTargetId % width !== width - 1) { // Swipe right
                targetCandyId = touchTargetId + 1;
            } else if (deltaX < 0 && touchTargetId % width !== 0) { // Swipe left
                targetCandyId = touchTargetId - 1;
            }
        } else { // Vertical swipe
            if (deltaY > 0 && touchTargetId + width < width * width) { // Swipe down
                targetCandyId = touchTargetId + width;
            } else if (deltaY < 0 && touchTargetId - width >= 0) { // Swipe up
                targetCandyId = touchTargetId - width;
            }
        }

        if (targetCandyId !== -1) {
            candyBeingDragged = candies[touchTargetId];
            candyIdBeingDragged = touchTargetId;
            candyBeingReplaced = candies[targetCandyId];
            candyIdBeingReplaced = targetCandyId;

            let tempClassDragged = candyBeingDragged.classList[1];
            let tempClassReplaced = candyBeingReplaced.classList[1];

            candyBeingReplaced.classList.remove(tempClassReplaced);
            candyBeingReplaced.classList.add(tempClassDragged);

            candyBeingDragged.classList.remove(tempClassDragged);
            candyBeingDragged.classList.add(tempClassReplaced);

            candiesMoved++;
            messageArea.textContent = `Moves: ${candiesMoved}/${levels[level-1].movesAllowed}`;

            setTimeout(() => {
                if (!checkValidMove()) {
                    candyBeingReplaced.classList.remove(tempClassDragged);
                    candyBeingReplaced.classList.add(tempClassReplaced);

                    candyBeingDragged.classList.remove(tempClassReplaced);
                    candyBeingDragged.classList.add(tempClassDragged);
                    candiesMoved--;
                    messageArea.textContent = "Invalid move!";
                }
            }, 100);
        }
        selectedCandy = null;
    }


    // Check for valid move (if it creates a match)
    function checkValidMove() {
        let isMatch = false;

        // Check horizontal match with the moved candy
        for (let i = 0; i < width * width; i++) {
            const row = Math.floor(i / width);
            const col = i % width;

            // Check for 3 horizontal
            if (col <= width - 3) {
                if (candies[i].classList[1] === candies[i + 1].classList[1] &&
                    candies[i].classList[1] === candies[i + 2].classList[1]) {
                    isMatch = true;
                }
            }

            // Check for 3 vertical
            if (row <= width - 3) {
                if (candies[i].classList[1] === candies[i + width].classList[1] &&
                    candies[i].classList[1] === candies[i + width * 2].classList[1]) {
                    isMatch = true;
                }
            }
        }
        return isMatch;
    }

    // Drop candies down if there are empty spaces
    function fillEmptySpaces() {
        for (let i = 0; i < width * width - width; i++) {
            if (candies[i + width].classList[1] === 'empty') {
                candies[i + width].classList.remove('empty');
                candies[i + width].classList.add(candies[i].classList[1]);
                candies[i].classList.remove(candies[i].classList[1]);
                candies[i].classList.add('empty');
            }
        }
        // Fill top row with new candies
        for (let i = 0; i < width; i++) {
            if (candies[i].classList[1] === 'empty') {
                candies[i].classList.remove('empty');
                const randomColor = Math.floor(Math.random() * candyColors.length);
                candies[i].classList.add(candyColors[randomColor]);
            }
        }
    }


    // Check for matches of 3, 4, and 5
    function checkRowsForThree() {
        for (let i = 0; i < width * width; i++) {
            const row = Math.floor(i / width);
            const col = i % width;
            if (col <= width - 3) {
                const decidedColor = candies[i].classList[1];
                const isBlank = decidedColor === 'empty';

                if (!isBlank &&
                    candies[i + 1].classList[1] === decidedColor &&
                    candies[i + 2].classList[1] === decidedColor) {
                    addScore(3);
                    candies[i].classList.add('empty');
                    candies[i + 1].classList.add('empty');
                    candies[i + 2].classList.add('empty');
                }
            }
        }
    }

    function checkColumnsForThree() {
        for (let i = 0; i < width * width - width * 2; i++) {
            const decidedColor = candies[i].classList[1];
            const isBlank = decidedColor === 'empty';

            if (!isBlank &&
                candies[i + width].classList[1] === decidedColor &&
                candies[i + width * 2].classList[1] === decidedColor) {
                addScore(3);
                candies[i].classList.add('empty');
                candies[i + width].classList.add('empty');
                candies[i + width * 2].classList.add('empty');
            }
        }
    }

    function checkRowsForFour() {
        for (let i = 0; i < width * width; i++) {
            const col = i % width;
            if (col <= width - 4) {
                const decidedColor = candies[i].classList[1];
                const isBlank = decidedColor === 'empty';

                if (!isBlank &&
                    candies[i + 1].classList[1] === decidedColor &&
                    candies[i + 2].classList[1] === decidedColor &&
                    candies[i + 3].classList[1] === decidedColor) {
                    addScore(4);
                    candies[i].classList.add('empty');
                    candies[i + 1].classList.add('empty');
                    candies[i + 2].classList.add('empty');
                    candies[i + 3].classList.add('empty');
                }
            }
        }
    }

    function checkColumnsForFour() {
        for (let i = 0; i < width * width - width * 3; i++) {
            const decidedColor = candies[i].classList[1];
            const isBlank = decidedColor === 'empty';

            if (!isBlank &&
                candies[i + width].classList[1] === decidedColor &&
                candies[i + width * 2].classList[1] === decidedColor &&
                candies[i + width * 3].classList[1] === decidedColor) {
                addScore(4);
                candies[i].classList.add('empty');
                candies[i + width].classList.add('empty');
                candies[i + width * 2].classList.add('empty');
                candies[i + width * 3].classList.add('empty');
            }
        }
    }

    function checkRowsForFive() {
        for (let i = 0; i < width * width; i++) {
            const col = i % width;
            if (col <= width - 5) {
                const decidedColor = candies[i].classList[1];
                const isBlank = decidedColor === 'empty';

                if (!isBlank &&
                    candies[i + 1].classList[1] === decidedColor &&
                    candies[i + 2].classList[1] === decidedColor &&
                    candies[i + 3].classList[1] === decidedColor &&
                    candies[i + 4].classList[1] === decidedColor) {
                    addScore(5);
                    candies[i].classList.add('empty');
                    candies[i + 1].classList.add('empty');
                    candies[i + 2].classList.add('empty');
                    candies[i + 3].classList.add('empty');
                    candies[i + 4].classList.add('empty');
                }
            }
        }
    }

    function checkColumnsForFive() {
        for (let i = 0; i < width * width - width * 4; i++) {
            const decidedColor = candies[i].classList[1];
            const isBlank = decidedColor === 'empty';

            if (!isBlank &&
                candies[i + width].classList[1] === decidedColor &&
                candies[i + width * 2].classList[1] === decidedColor &&
                candies[i + width * 3].classList[1] === decidedColor &&
                candies[i + width * 4].classList[1] === decidedColor) {
                addScore(5);
                candies[i].classList.add('empty');
                candies[i + width].classList.add('empty');
                candies[i + width * 2].classList.add('empty');
                candies[i + width * 3].classList.add('empty');
                candies[i + width * 4].classList.add('empty');
            }
        }
    }

    function addScore(numCandies) {
        score += numCandies * 10; // Each candy gives 10 points
        scoreDisplay.textContent = score;
    }

    // Function to continuously check for and remove matches before game start
    function checkAllMatches() {
        let matchesFound = true;
        while (matchesFound) {
            matchesFound = false;
            let tempMatchesFound = false;

            // Check horizontal matches
            for (let i = 0; i < width * width; i++) {
                const col = i % width;
                if (col <= width - 3) {
                    const decidedColor = candies[i].classList[1];
                    if (decidedColor !== 'empty' &&
                        candies[i + 1].classList[1] === decidedColor &&
                        candies[i + 2].classList[1] === decidedColor) {
                        candies[i].classList.remove(decidedColor); candies[i].classList.add('empty');
                        candies[i + 1].classList.remove(decidedColor); candies[i + 1].classList.add('empty');
                        candies[i + 2].classList.remove(decidedColor); candies[i + 2].classList.add('empty');
                        tempMatchesFound = true;
                    }
                }
            }

            // Check vertical matches
            for (let i = 0; i < width * width - width * 2; i++) {
                const decidedColor = candies[i].classList[1];
                if (decidedColor !== 'empty' &&
                    candies[i + width].classList[1] === decidedColor &&
                    candies[i + width * 2].classList[1] === decidedColor) {
                    candies[i].classList.remove(decidedColor); candies[i].classList.add('empty');
                    candies[i + width].classList.remove(decidedColor); candies[i + width].classList.add('empty');
                    candies[i + width * 2].classList.remove(decidedColor); candies[i + width * 2].classList.add('empty');
                    tempMatchesFound = true;
                }
            }

            if (tempMatchesFound) {
                matchesFound = true;
                fillEmptySpaces();
                // We need to re-check after filling, as new matches might form
                // This loop ensures we remove all initial matches before the user plays
            }
        }
    }


    startButton.addEventListener('click', startGame);
    resetButton.addEventListener('click', () => {
        clearInterval(gameInterval);
        startGame();
    });

    // Initial board creation (hidden until start game)
    createBoard();
    checkAllMatches(); // Ensure no starting matches
    fillEmptySpaces(); // Fill any empty spaces created by initial match removal
});