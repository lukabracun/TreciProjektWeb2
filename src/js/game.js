"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function clearCanvas() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

clearCanvas();
