// Variáveis do Jogo
let score = 0;      
let penalty = 0;    
let timeLeft = 30;
let gameInterval;
let isGameRunning = false;
let gameMode = 'static'; 
let gameDifficulty = 'medium'; 
let targetColor = 'red';      

// Mapeamento de Tamanho (Pixels)
const TARGET_SIZES = {
    'easy': 70,    
    'medium': 50,  
    'hard': 30     
};

// Elementos do DOM
const scoreDisplay = document.getElementById('score');
const penaltyDisplay = document.getElementById('penalty');
const timerDisplay = document.getElementById('timer');
const gameArea = document.getElementById('game-area');
const messageDisplay = document.getElementById('message');
const modeSelect = document.getElementById('mode-select');
const difficultySelect = document.getElementById('difficulty-select'); 
const colorSelect = document.getElementById('color-select');          
const startButton = document.getElementById('start-button');

// Variáveis de Movimento do Alvo
let targetMoveInterval;
let targetDirectionX = 3; 
let targetDirectionY = 3; 

// --- Funções de Movimento ---

function moveTarget() {
    const target = document.querySelector('.target');
    if (!target) return;

    const areaWidth = gameArea.clientWidth;
    const areaHeight = gameArea.clientHeight;
    
    // O alvo é sempre um círculo, então o tamanho é simples
    const targetSize = TARGET_SIZES[gameDifficulty];
    
    let currentX = parseFloat(target.style.left);
    let currentY = parseFloat(target.style.top);

    let newX = currentX + targetDirectionX;
    let newY = currentY + targetDirectionY;

    // Colisão padrão para Círculo
    if (newX + targetSize > areaWidth || newX < 0) {
        targetDirectionX = -targetDirectionX;
        newX = currentX + targetDirectionX; 
    }
    if (newY + targetSize > areaHeight || newY < 0) {
        targetDirectionY = -targetDirectionY;
        newY = currentY + targetDirectionY; 
    }

    target.style.left = newX + 'px';
    target.style.top = newY + 'px';
}

// --- Funções de Alvo e Clique ---

function createTarget() {
    const existingTarget = document.querySelector('.target');
    if (existingTarget) {
        existingTarget.remove();
    }
    clearInterval(targetMoveInterval); 

    const target = document.createElement('div');
    const targetSize = TARGET_SIZES[gameDifficulty]; 
    
    // Alvo é sempre um círculo com a cor escolhida
    target.className = `target color-${targetColor}`; 

    // Define o tamanho
    target.style.width = targetSize + 'px';
    target.style.height = targetSize + 'px';
    
    const areaWidth = gameArea.clientWidth;
    const areaHeight = gameArea.clientHeight;
    
    // Posição aleatória
    const randomX = Math.floor(Math.random() * (areaWidth - targetSize));
    const randomY = Math.floor(Math.random() * (areaHeight - targetSize));
    
    target.style.left = randomX + 'px';
    target.style.top = randomY + 'px';

    target.addEventListener('click', handleTargetClick); 
    gameArea.appendChild(target);

    if (gameMode === 'moving') {
        let speedMultiplier = gameDifficulty === 'hard' ? 1.5 : (gameDifficulty === 'easy' ? 0.7 : 1);
        
        targetDirectionX = (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 3) * speedMultiplier;
        targetDirectionY = (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 3) * speedMultiplier;

        targetMoveInterval = setInterval(moveTarget, 20);
    }
}

// Lida com o clique no Alvo (Acerto)
function handleTargetClick(event) {
    if (!isGameRunning) return; 
    score++; 
    scoreDisplay.textContent = score;
    event.target.remove(); 
    event.stopPropagation(); 
    createTarget(); 
}

// Lida com o clique no Fundo (Penalidade)
function handleGameAreaClick(event) {
    if (!isGameRunning) return; 
    if (!event.target.classList.contains('target')) {
        penalty++; 
        penaltyDisplay.textContent = penalty;
        // Feedback visual
        gameArea.style.backgroundColor = '#ffdddd'; 
        setTimeout(() => {
            gameArea.style.backgroundColor = '#121223'; 
        }, 100);
        
        const existingTarget = document.querySelector('.target');
        if (existingTarget) {
            existingTarget.remove();
        }
        createTarget();
    }
}

// Gerencia o Cronômetro
function updateTimer() {
    timeLeft--;
    timerDisplay.textContent = timeLeft;
    if (timeLeft <= 0) {
        endGame();
    } else {
         if (!document.querySelector('.target')) {
             createTarget();
         }
    }
}

// Inicia o Jogo
function startGame() {
    if (isGameRunning) return;

    // LÊ AS CONFIGURAÇÕES DO MENU
    gameMode = modeSelect.value;
    gameDifficulty = difficultySelect.value;
    targetColor = colorSelect.value;

    isGameRunning = true;
    score = 0;
    penalty = 0;
    timeLeft = 30;
    scoreDisplay.textContent = score;
    penaltyDisplay.textContent = penalty;
    timerDisplay.textContent = timeLeft;
    
    messageDisplay.style.display = 'none'; 
    
    clearInterval(gameInterval);
    clearInterval(targetMoveInterval); 
    
    gameInterval = setInterval(updateTimer, 1000); 

    createTarget(); 
}

// Termina o Jogo
function endGame() {
    isGameRunning = false;
    clearInterval(gameInterval);
    clearInterval(targetMoveInterval); 

    const existingTarget = document.querySelector('.target');
    if (existingTarget) {
        existingTarget.remove(); 
    }
    
    const finalScore = score - penalty;
    
    messageDisplay.querySelector('h2').textContent = `FIM DE JOGO!`;
    messageDisplay.querySelector('p').innerHTML = `
        <p>Modo: **${gameMode === 'moving' ? 'Em Movimento' : 'Parado'}** | Dificuldade: **${gameDifficulty.toUpperCase()}**</p>
        <p>Cor do Alvo: **${targetColor.toUpperCase()}**</p>
        <p>Acertos: <strong>${score}</strong> | Erros: <strong>${penalty}</strong></p>
        ---
        <p>PONTUAÇÃO LÍQUIDA: <strong>${finalScore}</strong></p>
        <p>Altere as configurações e clique em "Iniciar Jogo" para tentar novamente.</p>
    `;

    messageDisplay.style.display = 'flex'; 
}

// --- Inicialização ---

startButton.addEventListener('click', startGame);
gameArea.addEventListener('click', handleGameAreaClick);