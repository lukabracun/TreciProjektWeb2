"use strict";

const FONT_FAMILY = "Helvetica, Verdana, sans-serif";
const TITLE_FONT_SIZE = 36;
const SUBTITLE_FONT_SIZE = 18;
const TITLE_SUBTITLE_GAP = 10;

const STATE_START = "start";
const STATE_PLAYING = "playing";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameState = STATE_START;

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

document.addEventListener("keydown", function (e) {
    if (e.code === "Space") {
        e.preventDefault();
        if (gameState === STATE_START) {
            gameState = STATE_PLAYING;
            clearCanvas();
            console.log("Igra pokrenuta");
        }
    }
});

clearCanvas();
drawStartScreen();
