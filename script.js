const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const img1 = new Image();
img1.src = 'player1.png';
const img2 = new Image();
img2.src = 'player2.png';

const player1 = { x: 50, y: 300, w: 80, h: 80, bullets: [], score: 0, color: 'blue' };
const player2 = { x: 670, y: 300, w: 80, h: 80, bullets: [], score: 0, color: 'red' };

const speed = 6;
const bulletspeed = 8;
const keys = {};

window.addEventListener('keydown', e => {
  const blocked = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'];
  if (blocked.includes(e.key)) e.preventDefault();
  keys[e.key] = true;
});
window.addEventListener('keyup', e => keys[e.key] = false);

function shoot(player, direction){
  if (!player.lastShot || Date.now() - player.lastShot > 300){
    player.bullets.push({ x: player.x + player.w/2, y: player.y + player.h/2, dir: direction });
    player.lastShot = Date.now();
  }
}

function movePlayers(){
  // Player 1 (W A S D + F)
  if (keys['w'] && player1.y > 0) player1.y -= speed;
  if (keys['s'] && player1.y < canvas.height - player1.h) player1.y += speed;
  if (keys['a'] && player1.x > 0) player1.x -= speed;
  if (keys['d'] && player1.x < canvas.width - player1.w) player1.x += speed;
  if (keys['f']) shoot(player1, 1);

  // Player 2 (Arrows + Enter)
  if (keys['ArrowUp'] && player2.y > 0) player2.y -= speed;
  if (keys['ArrowDown'] && player2.y < canvas.height - player2.h) player2.y += speed;
  if (keys['ArrowLeft'] && player2.x > 0) player2.x -= speed;
  if (keys['ArrowRight'] && player2.x < canvas.width - player2.w) player2.x += speed;
  if (keys['Enter']) shoot(player2, -1);
}

function rectsOverlap(ax,ay,aw,ah, bx,by,bw,bh){
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function moveBullets(player, enemy){
  for (let i = player.bullets.length - 1; i >= 0; i--){
    const b = player.bullets[i];
    b.x += b.dir * bulletspeed;
    if (rectsOverlap(b.x, b.y, 10, 6, enemy.x, enemy.y, enemy.w, enemy.h)){
      player.score++;
      updateScore();
      player.bullets.splice(i,1);
      // respawn enemy
      if (enemy === player1){ enemy.x = 50; enemy.y = 300; } 
      else { enemy.x = canvas.width - enemy.w - 50; enemy.y = 300; }
      continue;
    }
    if (b.x < -20 || b.x > canvas.width + 20){
      player.bullets.splice(i,1);
    }
  }
}

function updateScore(){
  document.getElementById('score').textContent = 
    `Blue: ${player1.score} | Red: ${player2.score}`;
}

function drawPlayer(p, img){
  if (img.complete && img.naturalWidth !== 0){
    ctx.drawImage(img, p.x, p.y, p.w, p.h);
  } else {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.w, p.h);
  }
  ctx.fillStyle = '#ffd800';
  for (const b of p.bullets){
    ctx.fillRect(b.x, b.y, 10, 6);
  }
}

function gameLoop(){
  ctx.clearRect(0,0, canvas.width, canvas.height);
  movePlayers();
  moveBullets(player1, player2);
  moveBullets(player2, player1);
  drawPlayer(player1, img1);
  drawPlayer(player2, img2);
  requestAnimationFrame(gameLoop);
}

img1.onload = img2.onload = () => gameLoop();
updateScore();
