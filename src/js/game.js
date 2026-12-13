"use strict";

const FONT_FAMILY = "Helvetica, Verdana, sans-serif";
const TITLE_FONT_SIZE = 36;
const SUBTITLE_FONT_SIZE = 18;
const TITLE_SUBTITLE_GAP = 10;

const STATE_START = "start";
const STATE_PLAYING = "playing";
const STATE_OVER = "over";

const BRICK_ROWS = 5;
const BRICK_COLS = 10;
const BRICK_COUNT = BRICK_ROWS * BRICK_COLS;
const BRICK_WIDTH = 50;
const BRICK_HEIGHT = 20;
const BRICK_GAP_X = 30;
const BRICK_GAP_Y = 15;
const BRICK_TOP = 60;
const BRICK_COLORS = [
    [153, 51, 0],
    [255, 0, 0],
    [255, 153, 204],
    [0, 255, 0],
    [255, 255, 153]
];

const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 15;
const PADDLE_BOTTOM_MARGIN = 20;
const PADDLE_COLOR = [204, 204, 204];
const PADDLE_SPEED = 500;

const BALL_SIZE = 10;
const BALL_COLOR = [230, 230, 230];
const BALL_SPEED = 300;
const BALL_CORNER_SPEEDUP = 1.15;
const BALL_MAX_SPEED = 550;

const MAX_FRAME_TIME = 0.05;

const BEVEL = 3;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameState = STATE_START;
let bricks = [];
let paddle = null;
let ball = null;
let lastTime = 0;
const keys = { left: false, right: false };

function clearCanvas() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawStartScreen() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";

    ctx.font = "bold " + TITLE_FONT_SIZE + "px " + FONT_FAMILY;
    ctx.textBaseline = "alphabetic";
    const title = ctx.measureText("BREAKOUT");
    const titleBaseline = Math.round(cy + (title.actualBoundingBoxAscent - title.actualBoundingBoxDescent) / 2);
    ctx.fillText("BREAKOUT", cx, titleBaseline);
    const titleBottom = titleBaseline + title.actualBoundingBoxDescent;

    ctx.font = "italic bold " + SUBTITLE_FONT_SIZE + "px " + FONT_FAMILY;
    const subtitleAscent = ctx.measureText("Press SPACE to begin").actualBoundingBoxAscent;
    ctx.fillText("Press SPACE to begin", cx, Math.round(titleBottom + TITLE_SUBTITLE_GAP + subtitleAscent));
}

function rgb(color, factor) {
    const mix = factor >= 0 ? 255 : 0;
    const t = Math.abs(factor);
    const [r, g, b] = color.map(c => Math.round(c + (mix - c) * t));
    return "rgb(" + r + ", " + g + ", " + b + ")";
}

function drawBeveledRect(x, y, width, height, color) {
    ctx.fillStyle = rgb(color, 0);
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = rgb(color, 0.6);
    ctx.fillRect(x, y, width, BEVEL);
    ctx.fillRect(x, y, BEVEL, height);

    ctx.fillStyle = rgb(color, -0.5);
    ctx.fillRect(x, y + height - BEVEL, width, BEVEL);
    ctx.fillRect(x + width - BEVEL, y, BEVEL, height);
}

function createBricks() {
    bricks = [];
    const left = (canvas.width - (BRICK_COLS * BRICK_WIDTH + (BRICK_COLS - 1) * BRICK_GAP_X)) / 2;
    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
            bricks.push({
                x: left + col * (BRICK_WIDTH + BRICK_GAP_X),
                y: BRICK_TOP + row * (BRICK_HEIGHT + BRICK_GAP_Y),
                color: BRICK_COLORS[row],
                alive: true
            });
        }
    }
}

function createPaddle() {
    paddle = {
        x: (canvas.width - PADDLE_WIDTH) / 2,
        y: canvas.height - PADDLE_BOTTOM_MARGIN - PADDLE_HEIGHT,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT
    };
}

function createBall() {
    ball = {
        x: paddle.x + (paddle.width - BALL_SIZE) / 2,
        y: paddle.y - BALL_SIZE,
        size: BALL_SIZE,
        vx: (Math.random() < 0.5 ? -1 : 1) * BALL_SPEED * Math.SQRT1_2,
        vy: -BALL_SPEED * Math.SQRT1_2
    };
}

function resetGame() {
    createBricks();
    createPaddle();
    createBall();
}

function updatePaddle(dt) {
    if (keys.left) {
        paddle.x -= PADDLE_SPEED * dt;
    }
    if (keys.right) {
        paddle.x += PADDLE_SPEED * dt;
    }
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));
}

function overlaps(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function changeBallSpeed(factor) {
    const speed = Math.hypot(ball.vx, ball.vy);
    const newSpeed = Math.min(speed * factor, BALL_MAX_SPEED);
    ball.vx = ball.vx / speed * newSpeed;
    ball.vy = ball.vy / speed * newSpeed;
}

function checkPaddleCollision(prevY) {
    if (ball.vy > 0
        && prevY + ball.size <= paddle.y
        && overlaps(ball.x, ball.y, ball.size, ball.size, paddle.x, paddle.y, paddle.width, paddle.height)) {
        ball.y = paddle.y - ball.size;
        ball.vy = -Math.abs(ball.vy);
    }
}

function checkBrickCollisions(prevX, prevY) {
    for (const brick of bricks) {
        if (!brick.alive || !overlaps(ball.x, ball.y, ball.size, ball.size, brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT)) {
            continue;
        }

        brick.alive = false;

        const wasBeside = prevX + ball.size <= brick.x || prevX >= brick.x + BRICK_WIDTH;
        const wasAboveOrBelow = prevY + ball.size <= brick.y || prevY >= brick.y + BRICK_HEIGHT;

        if (wasBeside && wasAboveOrBelow) {
            ball.vx = -ball.vx;
            ball.vy = -ball.vy;
            changeBallSpeed(BALL_CORNER_SPEEDUP);
        } else if (wasBeside) {
            ball.vx = -ball.vx;
        } else {
            ball.vy = -ball.vy;
        }

        ball.x = prevX;
        ball.y = prevY;
        return;
    }
}

function updateBall(dt) {
    const prevX = ball.x;
    const prevY = ball.y;

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.x <= 0) {
        ball.x = 0;
        ball.vx = Math.abs(ball.vx);
    } else if (ball.x + ball.size >= canvas.width) {
        ball.x = canvas.width - ball.size;
        ball.vx = -Math.abs(ball.vx);
    }

    if (ball.y <= 0) {
        ball.y = 0;
        ball.vy = Math.abs(ball.vy);
    } else if (ball.y > canvas.height) {
        gameState = STATE_OVER;
        return;
    }

    checkPaddleCollision(prevY);
    checkBrickCollisions(prevX, prevY);
}

function gameLoop(time) {
    const dt = Math.min((time - lastTime) / 1000, MAX_FRAME_TIME);
    lastTime = time;

    updatePaddle(dt);
    updateBall(dt);
    drawGame();

    if (gameState === STATE_PLAYING) {
        requestAnimationFrame(gameLoop);
    }
}

function drawGame() {
    clearCanvas();
    for (const brick of bricks) {
        if (brick.alive) {
            drawBeveledRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT, brick.color);
        }
    }
    drawBeveledRect(paddle.x, paddle.y, paddle.width, paddle.height, PADDLE_COLOR);
    drawBeveledRect(ball.x, ball.y, ball.size, ball.size, BALL_COLOR);
}

document.addEventListener("keydown", function (e) {
    if (e.code === "ArrowLeft") {
        e.preventDefault();
        keys.left = true;
    } else if (e.code === "ArrowRight") {
        e.preventDefault();
        keys.right = true;
    } else if (e.code === "Space") {
        e.preventDefault();
        if (gameState === STATE_START) {
            gameState = STATE_PLAYING;
            resetGame();
            lastTime = performance.now();
            requestAnimationFrame(gameLoop);
        }
    }
});

document.addEventListener("keyup", function (e) {
    if (e.code === "ArrowLeft") {
        keys.left = false;
    } else if (e.code === "ArrowRight") {
        keys.right = false;
    }
});

clearCanvas();
drawStartScreen();
