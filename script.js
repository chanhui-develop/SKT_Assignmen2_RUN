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

let isClear = false;

let startTime = 0;

let playTime = 0;

let pauseStartTime = 0;

// ====================================
// 효과음
// ====================================

const jumpSound = new Audio("assets/sound/huss.mp3");

jumpSound.volume = 1.0;

// ====================================
// 인트로 음악 (시작 화면)
// ====================================

const introMusic = new Audio("assets/sound/husshusshuss.mp3");

introMusic.volume = 0.5;

// 아이콘
// ====================================
// ====================================
const volumeIcon = new Image();
volumeIcon.src = "assets/ui/volume.png";

const muteIcon = new Image();
muteIcon.src = "assets/ui/mute.png";
// 음소거 변수
// ====================================
// ====================================
let isMuted = false;
// 아이콘 클릭 영역 생성
const volumeButton = {

    x: canvas.width - 90,

    y: 20,

    width: 50,

    height: 50

};
// ====================================
// 저장 데이터
// ====================================

let clearCount = 0;

let phase = 1;

// ====================================
// 저장 데이터 불러오기
// ====================================

function loadSaveData() {

    const savedData = localStorage.getItem("runGameData");


    // 기본값 설정 함수
    function resetSaveData() {

        clearCount = 0;

        saveData();

    }


    // 저장 데이터가 없는 경우

    if (savedData === null) {

        resetSaveData();

        return;

    }


    try {

        const data = JSON.parse(savedData);


        // 저장 데이터 형식 검증

        if (
            typeof data.clearCount !== "number" ||
            data.clearCount < 0 ||
            Number.isNaN(data.clearCount)
        ) {

            resetSaveData();

            return;

        }


        // 정상 데이터 적용

        clearCount = data.clearCount;


    }


    catch(error) {


        // 손상된 저장 데이터 복구

        resetSaveData();


    }


}
// ====================================
// 기록 저장
// ====================================

function saveData() {

    const data = {

        clearCount: clearCount

    };


    localStorage.setItem(

        "runGameData",

        JSON.stringify(data)

    );

}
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

let worldSpeed = 10;

let groundOffset = 0;

let distance = 0;


// ====================================
// 장애물 관리
// ====================================

let obstacles = [];



// 장애물 생성
function createObstacle(startX) {

    return {

        x: startX,

        y: 520,

        width: 40,

        height: 60,

        color: "red"

    };

}


// 초기 장애물 생성

function initObstacles() {

    obstacles = [];

    let startX = 1300;

    for (let i = 0; i < 3; i++) {

        obstacles.push(

            createObstacle(
                startX + i * (400 + Math.random() * 300)
            )

        );

    }

}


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

function updateObstacles() {


    for (let obstacle of obstacles) {


        obstacle.x -= worldSpeed;


    }


    // 화면 밖으로 나간 장애물 제거

    if (obstacles.length > 0 &&
        obstacles[0].x < -obstacles[0].width) {


        obstacles.shift();


        let lastObstacle =
            obstacles[obstacles.length - 1];


        let newX =
            lastObstacle.x +
            400 +
            Math.random() * 500;


        obstacles.push(

            createObstacle(newX)

        );


    }


}


// ====================================
// 충돌 체크
// ====================================

function checkCollision() {


    for (let obstacle of obstacles) {


        if (

            player.x < obstacle.x + obstacle.width &&

            player.x + player.width > obstacle.x &&

            player.y < obstacle.y + obstacle.height &&

            player.y + player.height > obstacle.y

        ) {

            playTime = (Date.now() - startTime) / 1000;

            gameState = "gameover";


        }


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

    ctx.font = "80px Arial";


    ctx.fillText(

        "RUN",

        canvas.width / 2,

        250

    );

    // 게임 규칙
    ctx.font = "30px Arial";

    ctx.fillText(
        "WELCOME TO 'HUSS' TOWN",
        canvas.width / 2,
        300
    );

    // 게임 규칙
    ctx.font = "24px Arial";

    ctx.fillText(
        "Jump : Press SPACE",
        canvas.width / 2,
        400
    );

    ctx.fillText(
        "Goal : Clear the game by surviving to 1000m",
        canvas.width / 2,
        450
    );


    ctx.font = "56px Arial";


    ctx.fillText(

        "Press SPACE to Start",

        canvas.width / 2,

        550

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



ctx.fillStyle = isClear ? "gold" : "red";

ctx.textAlign = "center";

ctx.font = "70px Arial";

ctx.fillText(
    isClear ? "CLEAR!" : "GAME OVER",
    canvas.width / 2,
    250
);

ctx.fillStyle = "white";

ctx.font = "30px Arial";

ctx.fillText(
    "Distance : " + Math.floor(distance) + " m",
    canvas.width / 2,
    330
);

ctx.fillStyle = "white";

ctx.font = "30px Arial";

ctx.fillText(
    "Time : " + playTime.toFixed(1) + " sec",
    canvas.width / 2,
    380
);

    ctx.fillStyle = "white";


    ctx.font = "30px Arial";



    ctx.fillText(

        "Press SPACE to Restart",

        canvas.width / 2,

        430

    );


}

// ====================================
// 일시정지 화면
// ====================================

function drawPauseScreen() {
    

    // 현재 화면 유지
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.fillStyle = "yellow";

    ctx.textAlign = "center";

    ctx.font = "70px Arial";

    ctx.fillText(
        "PAUSED",
        canvas.width / 2,
        300
    );

    ctx.fillStyle = "white";

    ctx.font = "30px Arial";

    ctx.fillText(
        "Press SPACE to Resume",
        canvas.width / 2,
        370
    );

    ctx.drawImage(

        isMuted ? muteIcon : volumeIcon,

        canvas.width - 90,

        20,

        50,

        50

    );


}

// ====================================
// 장애물 그리기
// ====================================

function drawObstacles() {


    for (let obstacle of obstacles) {


        ctx.fillStyle = obstacle.color;


        ctx.fillRect(

            obstacle.x,

            obstacle.y,

            obstacle.width,

            obstacle.height

        );


    }


}



// ====================================
// 게임 초기화
// ====================================

function resetGame() {


    player.y = 500;

    player.velocityY = 0;

    player.isGround = true;



    initObstacles();



    distance = 0;

    groundOffset = 0;

    isClear = false;

    startTime = Date.now();

    playTime = 0;

    gameState = "playing";


}
// ====================================
// 게임 화면
// ====================================

function drawGame() {



if (gameState === "playing") {

    
    updatePlayer();

    updateWorld();

    updateObstacles();

    checkCollision();

}

    if (distance >= 1000) {

        isClear = true;

        playTime = (Date.now() - startTime) / 1000;

        clearCount++;

        saveData();

        gameState = "gameover";

    }

    ctx.fillStyle = "#1b1b1b";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    ctx.fillStyle = "#3a3a3a";

    ctx.fillRect(
        0,
        580,
        canvas.width,
        140
    );


    ctx.fillStyle = player.color;

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );


    drawObstacles();


    ctx.fillStyle = "white";

    ctx.font = "28px Arial";

    ctx.textAlign = "left";

    ctx.textBaseline = "top";

    ctx.fillText(
        "Distance : " + Math.floor(distance) + " m",
        30,
        30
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

    else if (gameState === "pause") {

        drawGame();

        drawPauseScreen();

    }
}


// ====================================
// 게임 루프
// ====================================

function gameLoop() {

    draw();

    requestAnimationFrame(gameLoop);

}

loadSaveData();

gameLoop();


// ====================================
// 키 입력
// ====================================

document.addEventListener(
    "keydown",
    function(event){
        
        // 키를 계속 누르고 있을 때 반복 입력 방지
        if (event.repeat) {

            return;

        }
        
        // ESC → Pause
        if (
            event.code === "Escape" &&
            gameState === "playing"
        ) {
            pauseStartTime = Date.now();

            gameState = "pause";

            return;

        }
        if(event.code === "Space"){


            if(gameState === "start"){

                introMusic.play();

                initObstacles();

                startTime = Date.now();

                gameState = "playing";

            }


            else if(
                gameState === "playing" &&
                player.isGround
            ){

                player.velocityY = player.jumpPower;

                player.isGround = false;
            
                if (!isMuted) {

                    jumpSound.currentTime = 0;

                    jumpSound.play();

                }
            }

            else if(gameState === "pause"){

                gameState = "playing";

                startTime += Date.now() - pauseStartTime;

            }

            else if(gameState === "gameover"){

                resetGame();

            }

        }

    }
);
// 마우스 클릭 이벤트 추가
// ==================================================
canvas.addEventListener(
    "click",
    function(event) {

        // Pause 화면에서만 클릭 가능
        if (gameState !== "pause") return;

        const rect = canvas.getBoundingClientRect();

        const mouseX =
            (event.clientX - rect.left) *
            (canvas.width / rect.width);

        const mouseY =
            (event.clientY - rect.top) *
            (canvas.height / rect.height);

        if (

            mouseX >= volumeButton.x &&
            mouseX <= volumeButton.x + volumeButton.width &&

            mouseY >= volumeButton.y &&
            mouseY <= volumeButton.y + volumeButton.height

        ) {

            isMuted = !isMuted;

        }

    }
);
// ====================================
// 포커스 이탈 자동 Pause
// ====================================

document.addEventListener("visibilitychange", function () {

    if (
        document.hidden &&
        gameState === "playing"
    ) {

        pauseStartTime = Date.now();

        gameState = "pause";

    }

});
// ====================================
// 브라우저 포커스 이탈 자동 Pause
// ====================================

window.addEventListener("blur", function () {

    if (gameState === "playing") {

        pauseStartTime = Date.now();

        gameState = "pause";

    }

});