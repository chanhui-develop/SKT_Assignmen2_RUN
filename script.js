// ====================================
// Canvas 설정
// ====================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 1280;
canvas.height = 720;


// ====================================
// 게임 상태
// ====================================

let gameState = "start";


// ====================================
// 플레이어
// ====================================

const player = {

    x: 180,
    y: 500,

    width: 50,
    height: 80,

    color: "white",

    velocityY: 0,
    gravity: 0.7,
    jumpPower: -15,
    isGround: true

};


// ====================================
// 월드
// ====================================

let worldSpeed = 6;

let groundOffset = 0;

let distance = 0;


// ====================================
// 장애물
// ====================================

const obstacle = {

    x: 1300,
    y: 520,

    width: 40,
    height: 60,

    color: "red"

};

let obstacleSpeed = 6;


// ====================================
// 플레이어 업데이트
// ====================================

function updatePlayer() {

    player.velocityY += player.gravity;

    player.y += player.velocityY;

    if (player.y >= 500) {

        player.y = 500;
        player.velocityY = 0;
        player.isGround = true;

    }

}


// ====================================
// 장애물 업데이트
// ====================================

function updateObstacle() {

    obstacle.x -= obstacleSpeed;

    // 화면 밖으로 나가면 랜덤한 위치에서 다시 생성
    if (obstacle.x < -obstacle.width) {

        obstacle.x = canvas.width + Math.random() * 1500 + 300;

    }

}


// ====================================
// 충돌 체크
// ====================================

function checkCollision() {

    if (

        player.x < obstacle.x + obstacle.width &&
        player.x + player.width > obstacle.x &&
        player.y < obstacle.y + obstacle.height &&
        player.y + player.height > obstacle.y

    ) {

        gameState = "gameover";

    }

}


// ====================================
// 월드 업데이트
// ====================================

function updateWorld() {

    groundOffset += worldSpeed;

    distance += worldSpeed * 0.1;

}


// ====================================
// 시작 화면
// ====================================

function drawStartScreen() {

    ctx.fillStyle = "white";

    ctx.textAlign = "center";

    ctx.font = "60px Arial";

    ctx.fillText(
        "RUN",
        canvas.width / 2,
        250
    );

    ctx.font = "28px Arial";

    ctx.fillText(
        "Press SPACE to Start",
        canvas.width / 2,
        340
    );

}


// ====================================
// 게임오버 화면
// ====================================

function drawGameOverScreen() {

    ctx.fillStyle = "#1b1b1b";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.fillStyle = "red";

    ctx.textAlign = "center";

    ctx.font = "70px Arial";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        280
    );

    ctx.fillStyle = "white";

    ctx.font = "30px Arial";

    ctx.fillText(
        "Press SPACE to Restart",
        canvas.width / 2,
        360
    );

}


// ====================================
// 장애물 그리기
// ====================================

function drawObstacle() {

    ctx.fillStyle = obstacle.color;

    ctx.fillRect(

        obstacle.x,
        obstacle.y,
        obstacle.width,
        obstacle.height

    );

}


// ====================================
// 게임 초기화
// ====================================

function resetGame() {

    player.y = 500;
    player.velocityY = 0;
    player.isGround = true;

    obstacle.x = 1300 + Math.random() * 500;

    distance = 0;
    groundOffset = 0;

    gameState = "playing";

}


// ====================================
// 게임 화면
// ====================================

function drawGame() {

    updatePlayer();

    updateWorld();

    updateObstacle();

    checkCollision();

    // 배경

    ctx.fillStyle = "#1b1b1b";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // 바닥

    ctx.fillStyle = "#3a3a3a";

    ctx.fillRect(
        0,
        580,
        canvas.width,
        140
    );

    // 움직이는 줄무늬

    ctx.fillStyle = "#555";

    for (

        let i = -40;
        i < canvas.width + 40;
        i += 40

    ) {

        ctx.fillRect(

            i - (groundOffset % 40),
            600,
            20,
            100

        );

    }

    // 플레이어

    ctx.fillStyle = player.color;

    ctx.fillRect(

        player.x,
        player.y,
        player.width,
        player.height

    );

    // 장애물

    drawObstacle();

    // 거리 표시

    ctx.fillStyle = "white";

    ctx.font = "28px Arial";

    ctx.textAlign = "left";

    ctx.fillText(

        "Distance : " +
        Math.floor(distance) +
        " m",

        30,
        50

    );

}


// ====================================
// 화면 그리기
// ====================================

function draw() {

    ctx.fillStyle = "#1b1b1b";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    if (gameState === "start") {

        drawStartScreen();

    }

    else if (gameState === "playing") {

        drawGame();

    }

    else if (gameState === "gameover") {

        drawGameOverScreen();

    }

}


// ====================================
// 게임 루프
// ====================================

function gameLoop() {

    draw();

    requestAnimationFrame(gameLoop);

}

gameLoop();


// ====================================
// 키 입력
// ====================================

document.addEventListener(
    "keydown",
    function (event) {

        if (event.code === "Space") {

            if (gameState === "start") {

                gameState = "playing";

            }

            else if (
                gameState === "playing" &&
                player.isGround
            ) {

                player.velocityY = player.jumpPower;

                player.isGround = false;

            }

            else if (gameState === "gameover") {

                resetGame();

            }

        }

    }
);