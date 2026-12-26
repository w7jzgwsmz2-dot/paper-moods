/* All artwork in this edition is drawn from coordinates and seeded paper grain. */
window.PaperLandscape = (() => {
  "use strict";
  const width = 540;
  const height = 720;
  const themes = {
    joy:     ["#ffb27d", "#ffe8b7", "#fa6632", "#fdc271", "#eda35f", "#b7a566", "#4e9281", "#287473", "#174b50", "#083338"],
    quiet:   ["#8fcac1", "#f8efce", "#fff5c2", "#b6cfb4", "#8cb4a5", "#69a698", "#4c9590", "#317b77", "#175054", "#103939"],
    longing: ["#535392", "#ffc9ac", "#ffebca", "#e99892", "#be869b", "#9181a2", "#746c9d", "#545b92", "#363e72", "#21264a"]
  };
  const titles = { joy: "晴光跃上山脊", quiet: "湖面藏着一阵风", longing: "月亮也在赶路" };
  const names = { joy: "01    SUNRISE", quiet: "02    STILL WATER", longing: "03    MOONRISE" };
  const font = '"Songti SC", "Noto Serif CJK SC", STSong, SimSun, serif';

  function makeGrain(size, seed) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = size;
    const context = tile.getContext("2d");
    const pixels = context.createImageData(size, size);
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const shade = seed >>> 24;
      const ink = shade < 127 ? 0 : 255;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = ink;
      pixels.data[i + 3] = Math.abs(shade - 127) * 0.9;
    }
    context.putImageData(pixels, 0, 0);
    return tile;
  }
  const paper = makeGrain(201, 45982);

  function grain(ctx, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = ctx.createPattern(paper, "repeat");
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function gradient(ctx, top, bottom, first, last) {
    const paint = ctx.createLinearGradient(0, top, 0, bottom);
    paint.addColorStop(0, first);
    paint.addColorStop(1, last);
    return paint;
  }

  // An irregular cut edge follows a short list of points along each ridge.
  function ridge(ctx, color, points, base, offset = 0) {
    ctx.save();
    ctx.translate(offset, 0);
    ctx.beginPath();
    ctx.moveTo(points[0], base);
    ctx.lineTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) {
      const [x, y] = [points[i-2], points[i-1]];
      const dx = points[i]-x, dy = points[i+1]-y;
      const count = Math.ceil(Math.hypot(dx, dy) / 3);
      for (let j = 1; j < count; j++) {
        const t = j / count;
        ctx.lineTo(x + t*dx + Math.sin(j*13+i*3)*.65, y + t*dy + Math.sin(j*33+i*9)*.85);
      }
      ctx.lineTo(x+dx, y+dy);
    }
    ctx.lineTo(points.at(-2), base);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(33, 43, 64, .14)";
    ctx.shadowBlur = 7 * ctx.getTransform().a;
    ctx.fill();
    ctx.restore();
  }

  function pine(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.fillStyle = color;
    ctx.fillRect(-1, -42, 2, 44);
    for (let i = 0; i < 5; i++) {
      const tip = -51 + i * 7;
      const r = 5 + i * 2.4;
      ctx.beginPath();
      ctx.moveTo(0, tip);
      ctx.lineTo(r, tip + 15);
      ctx.lineTo(0, tip + 12);
      ctx.lineTo(-r, tip + 16);
      ctx.fill();
    }
    ctx.restore();
  }

  function landscape(ctx, state) {
    const p = themes[state.mood];
    const t = state.distance / 100;
    const sunX = 220 + t * 85;
    const sunY = 284 - t * 140;
    ctx.fillStyle = gradient(ctx, 25, 333, p[0], p[1]);
    ctx.fillRect(0, 0, width, 410);
    ctx.fillStyle = p[2];
    ctx.beginPath();
    ctx.arc(sunX, sunY, 73, 0, 2 * Math.PI);
    ctx.fill();

    if (state.mood === "longing") {
      for (let i = 0; i < 42; i++) {
        ctx.fillRect((i * 139) % width, i * 83 % 193, 1.5 + i % 2, 1.5 + i % 2);
      }
    }
    // Narrow bands of cloud drift past the disk as the mountains open.
    ctx.fillStyle = "#fff5dbae";
    for (const [x, y, w] of [[-20,137,166],[124,142,76],[362,225,215],[288,221,114],[-16,257,175],[141,251,59]]) {
      ctx.fillRect(x + 50*t - 25, y, w, w > 120 ? 3.1 : 1.7);
    }
    ctx.fillStyle = p[9];
    for (const [x, y, s] of [[93,107,.82],[137,90,.56],[158,121,.48]]) {
      ctx.save();
      ctx.translate(x + t * 57, y - 18*t);
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(-19,-7);
      ctx.quadraticCurveTo(-6,-6,0,-1);
      ctx.quadraticCurveTo(6,-10,22,-13);
      ctx.quadraticCurveTo(6,-6,0,4);
      ctx.quadraticCurveTo(-7,-3,-19,-7);
      ctx.fill();
      ctx.restore();
    }

    ridge(ctx, p[3], [0,247,56,270,107,224,155,269,187,259,255,315,301,284,368,241,392,251,433,218,544,291], 358);
    ridge(ctx, p[4], [0,265,104,305,148,273,182,294,217,288,257,311,282,321,365,285,389,298,459,253,550,240], 358);
    ridge(ctx, p[5], [0,309,125,286,216,322,245,319,288,340,356,314,394,316,457,287,555,273], 358);

    ctx.fillStyle = gradient(ctx, 350, 575, p[1], p[6]);
    ctx.fillRect(0, 350, width, 237);
    for (let i = 0; i < 67; i++) {
      const x = sunX + Math.sin(i*57)*i*.88;
      ctx.fillStyle = i % 4 ? "#fff9daed" : p[3];
      ctx.fillRect(x - 4, 351 + i*2.7, 11 + Math.cos(i*4)*9 + i*.34, 1 + i/67);
    }
    for (let i = 0; i < 54; i++) {
      ctx.fillStyle = "#fff9da9e";
      ctx.fillRect(i*223%510, 352 + (i*113%172), 12 + i%23, 1.25);
    }
    ridge(ctx, p[6], [-5,214,112,281,147,317,174,324,201,363,261,375,-5,385], 385, -80*t);
    ridge(ctx, p[6], [545,192,443,275,379,336,344,340,290,367,550,375], 375, 70*t);
    ridge(ctx, p[7], [-5,285,110,348,150,389,224,410,-5,429], 429, -94*t);
    ridge(ctx, p[7], [543,257,440,328,406,368,380,377,348,396,544,408], 408, 78*t);

    const gap = t * 133;
    ridge(ctx, p[8], [-8,333,109,396,174,463,245,497,322,516,-8,567], 567, -gap);
    ridge(ctx, p[8], [545,347,437,426,396,437,325,472,542,476], 476, gap*.87);
    for (let i = 0; i < 30; i++) {
      pine(ctx, 48 + i*6 - gap, 365 + i*5.55, .45 + Math.sin(i*71)*.23, p[8]);
      pine(ctx, 363 + i*6 + gap*.87, 457 - i*3, .33 + Math.cos(i*45)*.18, p[8]);
    }
    ridge(ctx, p[9], [560,402,456,475,439,506,344,533,285,565,207,582,550,593], 594, 59*t);
    ridge(ctx, p[9], [-5,435,91,493,123,546,230,572,312,589,-5,601], 601, -60*t);
    for (const [x,y,size] of [[479,482,2.38],[449,510,1.6],[398,522,.92],[426,523,.62],[375,532,.41]]) {
      pine(ctx, x+59*t, y, size, p[9]);
    }
  }

  function paint(canvas, ctx, state, sentence) {
    const scale = canvas.width / width;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = "#fffcf2";
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(25, 25, 490, 548);
    ctx.clip();
    landscape(ctx, state);
    grain(ctx, .24);
    ctx.restore();
    grain(ctx, .075);

    ctx.fillStyle = "#173e42";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.font = '600 27px ' + font;
    const text = Array.from(sentence || titles[state.mood]);
    const split = text.length > 16 ? Math.ceil(text.length/2) : text.length;
    ctx.fillText(text.slice(0, split).join(""), 270, split === text.length ? 626 : 611, 460);
    if (split < text.length) ctx.fillText(text.slice(split).join(""), 270, 648, 460);
    ctx.font = "13px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("PAPER MOODS", 25, 686);
    ctx.textAlign = "right";
    ctx.fillText(names[state.mood], 515, 686);
    ctx.fillStyle = themes[state.mood][7];
    ctx.fillRect(133, 685, 225, 1);
  }

  return { width, height, paint };
})();
