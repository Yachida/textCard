// Draw text as an image on canvas

// Auto-wrap text to fit within a specified width
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const lines = text.split('\n');
    let outputY = y;
    const wrappedLines = [];
    for (const rawLine of lines) {
        let line = '';
        for (const char of rawLine) {
            const testLine = line + char;
            if (ctx.measureText(testLine).width > maxWidth && line !== '') {
                wrappedLines.push(line);
                line = char;
            } else {
                line = testLine;
            }
        }
        wrappedLines.push(line);
    }
    wrappedLines.forEach(l => {
        ctx.fillText(l, x, outputY);
        outputY += lineHeight;
    });
    return wrappedLines.length;
}


let currentDesign = 1;
const textarea = document.getElementById('textInput');
const errorMsg = document.getElementById('errorMsg');
const designBtns = document.querySelectorAll('.pattern-btn');


function drawRectFrame(ctx, x, y, w, h, color, lineWidth = 4, dash = [], alpha = 1.0) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dash);
    ctx.globalAlpha = alpha;
    ctx.strokeRect(x, y, w, h);
    ctx.globalAlpha = 1.0;
    ctx.setLineDash([]);
    ctx.restore();
}

function drawDesignFrame(ctx, canvas, design) {
    switch (design) {
        case 1:
            drawRectFrame(ctx, 2, 2, canvas.width - 4, canvas.height - 4, '#1976d2', 4);
            break;
        case 2:
            drawRectFrame(ctx, 6, 6, canvas.width - 12, canvas.height - 12, '#388e3c', 6, [10, 6]);
            break;
        case 3:
            drawRectFrame(ctx, 10, 10, canvas.width - 20, canvas.height - 20, '#fbc02d', 8, [], 0.7);
            break;
        case 4:
            // Outer border
            drawRectFrame(ctx, 2, 2, canvas.width - 4, canvas.height - 4, '#512da8', 4);
            // Inner dashed border
            drawRectFrame(ctx, 12, 12, canvas.width - 24, canvas.height - 24, '#512da8', 4, [4, 4]);
            break;
        default:
            drawRectFrame(ctx, 2, 2, canvas.width - 4, canvas.height - 4, '#1976d2', 4);
    }
}


function fitTextAndDraw(ctx, text, x, y, maxWidth, maxHeight, fontSize, lineHeight, minFontSize, minLineHeight) {
    let totalLines;
    while (true) {
        ctx.font = fontSize + 'px sans-serif';
        ctx.fillStyle = '#222';
        ctx.textBaseline = 'top';
        totalLines = wrapText(ctx, text, x, y, maxWidth, lineHeight);
        if (totalLines * lineHeight <= maxHeight || fontSize <= minFontSize || lineHeight <= minLineHeight) break;
        fontSize = Math.max(fontSize - 2, minFontSize);
        lineHeight = Math.max(lineHeight - 2, minLineHeight);
        // Clear background and border before redrawing
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        drawDesignFrame(ctx, ctx.canvas, currentDesign);
    }
}

function drawTextToCanvas(text) {
    const canvas = document.getElementById('outputCanvas');
    const ctx = canvas.getContext('2d');
    // Fill background with white
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw design frame
    drawDesignFrame(ctx, canvas, currentDesign);

    // Default values
    const x = 20, y = 20;
    const maxWidth = canvas.width - 40, maxHeight = canvas.height - 40;
    let fontSize = 20, lineHeight = 28;
    const minFontSize = 10, minLineHeight = 14;

    fitTextAndDraw(ctx, text, x, y, maxWidth, maxHeight, fontSize, lineHeight, minFontSize, minLineHeight);
}


textarea.addEventListener('input', e => {
    const text = e.target.value;
    let error = '';
    const lines = text.split('\n');
    if (text.length > 500 || lines.length > 10) {
        error = '500文字および10行を超えると画像に収まらない可能性があります。';
    }
    errorMsg.textContent = error;
    drawTextToCanvas(text);
});

// Pattern button event
designBtns.forEach(btn => {
    btn.addEventListener('click', e => {
        currentDesign = parseInt(e.target.getAttribute('data-design'));
        designBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        drawTextToCanvas(textarea.value);
    });
});


// Download button event
const downloadBtn = document.getElementById('downloadBtn');
if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
        const canvas = document.getElementById('outputCanvas');
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = 'textcard.png';
        link.click();
    });
}

// Initialization
window.onload = function() {
    designBtns[0].classList.add('active');
    drawTextToCanvas('');
};
