let gameMode = 'easy'


const MODES = {
    easy: {
        map: [
            [1, 2, 2, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 2, 0, 2, 2, 2, 2, 2, 0],
            [0, 2, 2, 2, 2, 0, 0, 0, 2, 0],
            [0, 2, 0, 0, 0, 0, 2, 2, 2, 0],
            [0, 2, 2, 2, 0, 2, 2, 0, 0, 0],
            [0, 0, 0, 2, 2, 2, 0, 0, 2, 2],
            [0, 2, 2, 2, 0, 0, 0, 2, 2, 0],
            [0, 2, 0, 0, 0, 2, 2, 2, 0, 0],
            [0, 2, 2, 2, 2, 2, 0, 2, 2, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 2, 3]
        ],
        enemies: [
            { x: 500, y: 64, width: 16, height: 16, speed: 0.7 },
            { x: 450, y: 500, width: 16, height: 16, speed: 0.7 }
        ]
    },
    hard: {
        map: [
            [1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 2, 2, 0],
            [0, 0, 0, 0, 0, 2, 0, 2, 0, 0, 0, 0, 0, 2, 0],
            [0, 2, 2, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 0],
            [0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 2, 0],
            [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 2, 2, 2, 0],
            [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
            [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0],
            [0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0],
            [0, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 2, 2, 0],
            [0, 0, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0],
            [0, 2, 2, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 0],
            [0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0],
            [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3]
        ],
        enemies: [
            { x: 300, y: 100, width: 16, height: 16, speed: 0.9 },
            { x: 800, y: 200, width: 16, height: 16, speed: 1.0 },
            { x: 100, y: 500, width: 16, height: 16, speed: 0.8 },
            { x: 600, y: 600, width: 16, height: 16, speed: 1.1 },
            { x: 200, y: 800, width: 16, height: 16, speed: 0.9 },
            { x: 850, y: 850, width: 16, height: 16, speed: 1.0 }
        ]
    }
};


const SCALE = 3;
const tile_size = 64;

const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

const PLAYER_IMAGE_SOURCE = "player.png";
const ENEMY_IMAGE_SOURCE = "enemy.png";

let player;
let enemies = [];

let pulse_size = 5;
let isPulsing = false;

let scaled_canvas_width;
let scaled_canvas_height;
let camera_x;
let camera_y;

let player_tile_map;
let enemy_tile_map;
let imagesLoaded = 0;

let keys = {
    up: false,
    down: false,
    left: false,
    right: false
};

let pulseAudioCtx;

let isGameOver = false;

let isGameWon = false;

let musicVolume = 0.5;
let sfxVolume = 0.5;

const CONFIG = {
    stepDuration: 0.25, 
    
    melody: {
        volume: 0.06,
        modRatio: 2.01,
        modIndex: 1.5,
        modDecay: 0.15,
        noteDecay: 0.8
    },
    
    kick: {
        startFreq: 70,
        endFreq: 0.01,
        volume: 0.1,
        decay: 0.2
    },
    
    snare: {
        volume: 0.01,
        decay: 0.05
    }
};

const MUSICAL_SCALE = [130.81, 155.56, 174.61, 196.00, 233.08];
const MELODY_PATTERN = [0, 2, 1, 3, null, 2, 0, 1, 2, 3, 0, null, 1, 2];

let audioCtx;
let masterGain;
let nextNoteTime = 0;
let currentNote = 0;
let musicPlaying = false;


function onImageLoad() {
    imagesLoaded++;
    if (imagesLoaded === 2) {
        requestAnimationFrame(gameLoop);
    }
}

function playHitSound() {
    if (!pulseAudioCtx) {
        pulseAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (pulseAudioCtx.state === 'suspended') pulseAudioCtx.resume();

    const t = pulseAudioCtx.currentTime;
    const osc = pulseAudioCtx.createOscillator();
    const gain = pulseAudioCtx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);

    gain.gain.setValueAtTime(0.2 * sfxVolume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    osc.connect(gain);
    gain.connect(pulseAudioCtx.destination);

    osc.start(t);
    osc.stop(t + 0.3);
}

function playPulseSound() {
    if (!pulseAudioCtx) {
        pulseAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (pulseAudioCtx.state === 'suspended') pulseAudioCtx.resume();

    const t = pulseAudioCtx.currentTime;

    const osc = pulseAudioCtx.createOscillator();
    const gain = pulseAudioCtx.createGain();
    const lfo = pulseAudioCtx.createOscillator(); 
    const lfoGain = pulseAudioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(950, t);
    osc.frequency.exponentialRampToValueAtTime(940, t + 0.1);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(8, t);
    
    lfoGain.gain.setValueAtTime(0.1 * sfxVolume, t); 
    lfoGain.gain.exponentialRampToValueAtTime(0.01, t + 1.0);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.05 * sfxVolume, t + 0.04); 
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain); 
    osc.connect(gain);
    gain.connect(pulseAudioCtx.destination);

    osc.start(t);
    lfo.start(t);
    osc.stop(t + 1.2);
    lfo.stop(t + 1.2);
}


function setMusicVolume(value) {
    if (masterGain) {
        masterGain.gain.setTargetAtTime(value, audioCtx.currentTime, 0.05);
    }
}

function playMelody(freq, t) {
    const carrier = audioCtx.createOscillator();
    const carrierGain = audioCtx.createGain();
    const modulator = audioCtx.createOscillator();
    const modGain = audioCtx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, t);

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(freq * CONFIG.melody.modRatio, t);
    
    modGain.gain.setValueAtTime(freq * CONFIG.melody.modIndex, t);
    modGain.gain.exponentialRampToValueAtTime(0.01, t + CONFIG.melody.modDecay);

    carrierGain.gain.setValueAtTime(0, t);
    carrierGain.gain.linearRampToValueAtTime(CONFIG.melody.volume, t + 0.01);
    carrierGain.gain.exponentialRampToValueAtTime(0.001, t + CONFIG.melody.noteDecay);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(carrierGain).connect(masterGain);

    modulator.start(t); modulator.stop(t + CONFIG.melody.noteDecay);
    carrier.start(t); carrier.stop(t + CONFIG.melody.noteDecay);
}

function playKick(t) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.frequency.setValueAtTime(CONFIG.kick.startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(CONFIG.kick.endFreq, t + CONFIG.kick.decay);
    
    gain.gain.setValueAtTime(CONFIG.kick.volume, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + CONFIG.kick.decay);
    
    osc.connect(gain).connect(masterGain);
    osc.start(t); osc.stop(t + CONFIG.kick.decay);
}

function playSnare(t) {
    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * CONFIG.snare.decay, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    
    const src = audioCtx.createBufferSource(); 
    src.buffer = buf;
    const gain = audioCtx.createGain();
    
    gain.gain.setValueAtTime(CONFIG.snare.volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + CONFIG.snare.decay);
    
    src.connect(gain).connect(masterGain);
    src.start(t);
}

function musicScheduler() {
    while (nextNoteTime < audioCtx.currentTime + 0.1) {
        if (currentNote % 8 === 0) playKick(nextNoteTime);
        if (currentNote % 8 === 4) playSnare(nextNoteTime);
        
        const noteIndex = MELODY_PATTERN[currentNote % MELODY_PATTERN.length];
        if (noteIndex !== null) playMelody(MUSICAL_SCALE[noteIndex], nextNoteTime);

        nextNoteTime += CONFIG.stepDuration; 
        currentNote++;
    }
    if (musicPlaying) setTimeout(musicScheduler, 25);
}

function toggleMusic() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = musicVolume;
        masterGain.connect(audioCtx.destination);
    }
    
    musicPlaying = !musicPlaying;
    if (musicPlaying) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        nextNoteTime = audioCtx.currentTime;
        musicScheduler();
    }
}

function update() {
    if(isGameOver) return;
    let input_x = 0;
    let input_y = 0;

    if (keys.up) input_y += -1;
    if (keys.down) input_y += 1;
    
    if (keys.left) {
        input_x += -1;
        player.facing = 'left';
    }
    if (keys.right) {
        input_x += 1;
        player.facing = 'right';
    }

    let mag = Math.sqrt((input_x * input_x) + (input_y * input_y));

    if (mag > 0) {
        player.dx = (input_x / mag) * player.speed;
        player.dy = (input_y / mag) * player.speed;
    } else {
        player.dx = 0;
        player.dy = 0;
    }

    if (player.dx !== 0 || player.dy !== 0) {
        player.currentRow = 1;
        player.frameCount = 4; 
        player.frameSpeed = 10;
    } else {
        player.currentRow = 0;
        player.frameCount = 2; 
        player.frameSpeed = 100;
    }

    player.frameTimer++;
    if (player.frameTimer >= player.frameSpeed) {
        player.frameTimer = 0;
        player.currentFrame = (player.currentFrame + 1) % player.frameCount;
    }

    if (player.dx !== 0 || player.dy !== 0) {
        player.trail.unshift({
            x: player.x, y: player.y,
            currentFrame: player.currentFrame,
            currentRow: player.currentRow,
            facing: player.facing
        });
        if (player.trail.length > player.trailMax) player.trail.pop();
    } else {
        if (player.trail.length > 0) player.trail.pop();
    }
    
    const tile_x = Math.floor((player.x + player.dx + player.width / 2) / tile_size);
    const tile_y = Math.floor((player.y + player.dy + player.height / 2) / tile_size);

    if (world_array[tile_y] !== undefined && world_array[tile_y][tile_x] !== undefined) {
        const currentTile = world_array[tile_y][tile_x];
        
        if (currentTile === 3) {
            isGameWon = true;
            const winScreen = document.getElementById('win_screen');
            const hardBtn = document.getElementById('win_hard_button');
            
            winScreen.style.display = 'flex';

            if (gameMode === 'easy') {
                hardBtn.style.display = 'block';
            } else {
                hardBtn.style.display = 'none';
            }
        }

        if (currentTile !== 0) {
            player.x += player.dx;
            player.y += player.dy;
        }
    }

    if (isGameOver || isGameWon) return;

    enemies.forEach(enemy => {
        const distance_x = player.x - enemy.x;
        const distance_y = player.y - enemy.y;
        const angle = Math.atan2(distance_y, distance_x);


        if (isPulsing) {
            enemy.x += Math.cos(angle) * enemy.speed*1.2;
            enemy.y += Math.sin(angle) * enemy.speed*1.2;
        }else{
            enemy.x += Math.cos(angle) * enemy.speed*0.3;
            enemy.y += Math.sin(angle) * enemy.speed*0.3;
        }

        enemies.forEach((otherEnemy, otherIndex) => {
            if (enemies.indexOf(enemy) !== otherIndex) {
                const dx = enemy.x - otherEnemy.x;
                const dy = enemy.y - otherEnemy.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const minDistance = enemy.width;

                if (dist < minDistance) {
                    const pushAngle = Math.atan2(dy, dx);
                    const pushForce = (minDistance - dist) * 0.1;
                    
                    enemy.x += Math.cos(pushAngle) * pushForce;
                    enemy.y += Math.sin(pushAngle) * pushForce;
                    otherEnemy.x -= Math.cos(pushAngle) * pushForce;
                    otherEnemy.y -= Math.sin(pushAngle) * pushForce;
                }
            }
        });

        if (player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {
            
            if (!player.isInvincible) {
                player.health -= 20;
                playHitSound();
                player.isInvincible = true;
                player.invincibilityTimer = player.invincibilityDuration;
                
                const kbAngle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
                const knockDist = 20;
                const newX = player.x + Math.cos(kbAngle) * knockDist;
                const newY = player.y + Math.sin(kbAngle) * knockDist;

                const kbTileX = Math.floor((newX + player.width / 2) / tile_size);
                const kbTileY = Math.floor((newY + player.height / 2) / tile_size);

                if (world_array[kbTileY] !== undefined && world_array[kbTileY][kbTileX] !== undefined) {
                    if (world_array[kbTileY][kbTileX] !== 0) {
                        player.x = newX;
                        player.y = newY;
                    }
                }

                if (player.health <= 0) {
                    player.health = 0;
                    isGameOver = true;
                    document.getElementById('end_screen').style.display = 'flex';
                    return;
                }
            }
        }
        
    });

    if (player.isInvincible) {
        player.invincibilityTimer--;
        if (player.invincibilityTimer <= 0) player.isInvincible = false;
    }

    if (isPulsing) {
        if(gameMode == 'hard'){
            if (pulse_size < 250) {
                pulse_size += 1;
            } else {
                isPulsing = false;
            }
        }else{
            if (pulse_size < 180) {
                pulse_size += 1;
            } else {
                isPulsing = false;
            }
        }
    }
}

function draw() {
    ctx.fillStyle = "rgba(0,0,0,0.1)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    camera_x = Math.floor(player.x - scaled_canvas_width / 2 + player.width / 2);
    camera_y = Math.floor(player.y - scaled_canvas_height / 2 + player.height / 2);

    ctx.save();
    ctx.translate(-camera_x, -camera_y);

    if (isPulsing) {
        ctx.save();
        ctx.strokeStyle = "black";
        ctx.beginPath();
        ctx.arc(Math.floor(player.x + player.width / 2), Math.floor(player.y + player.height / 2), Math.floor(pulse_size), 0, 2 * Math.PI);
        ctx.stroke();
        ctx.clip();

        for (let i = 0; i < world_array.length; i++) {
            for (let j = 0; j < world_array[i].length; j++) {
                if (world_array[i][j] == 3) ctx.fillStyle = "green";
                else if (world_array[i][j] == 2 || world_array[i][j] == 1) ctx.fillStyle = "white";
                else ctx.fillStyle = "black";
                ctx.fillRect(j * tile_size, i * tile_size, tile_size, tile_size);
            }
        }
        ctx.restore();
    }

    enemies.forEach(enemy => {
        ctx.drawImage(enemy_tile_map, 0, 0, 16, 16, Math.floor(enemy.x), Math.floor(enemy.y), enemy.width, enemy.height);
    });

    player.trail.forEach((ghost, index) => {
        const opacity = 0.4 * (1 - (index / player.trailMax));
        ctx.globalAlpha = opacity;
        let sX = Math.floor(ghost.currentFrame * player.width);
        let sY = Math.floor(ghost.currentRow * player.height);
        ctx.save();
        if (ghost.facing === 'left') {
            ctx.translate(Math.floor(ghost.x) + player.width, Math.floor(ghost.y));
            ctx.scale(-1, 1);
            ctx.drawImage(player_tile_map, sX, sY, player.width, player.height, 0, 0, player.width, player.height);
        } else {
            ctx.drawImage(player_tile_map, sX, sY, player.width, player.height, Math.floor(ghost.x), Math.floor(ghost.y), player.width, player.height);
        }
        ctx.restore();
    });
    ctx.globalAlpha = 1.0;

    let sX = Math.floor(player.currentFrame * player.width);
    let sY = Math.floor(player.currentRow * player.height);
    if (!(player.isInvincible && Math.floor(Date.now() / 100) % 2 === 0)) {
        ctx.save();
        if (player.facing === 'right') { 
            ctx.translate(Math.floor(player.x) + player.width, Math.floor(player.y));
            ctx.scale(-1, 1);
            ctx.drawImage(player_tile_map, sX, sY, player.width, player.height, 0, 0, player.width, player.height);
        } else {
            ctx.drawImage(player_tile_map, sX, sY, player.width, player.height, Math.floor(player.x), Math.floor(player.y), player.width, player.height);
        }
        ctx.restore();
    }

    ctx.restore();
    ctx.fillStyle = "#333";
    ctx.fillRect(10, 10, 50, 6);
    
    let healthPercent = player.health / 100;
    ctx.fillStyle = healthPercent > 0.4 ? "#44ff44" : "#ff4444";
    ctx.fillRect(10, 10, 50 * healthPercent, 6);
    
    // ctx.strokeStyle = "white";
    // ctx.lineWidth = 1;
    // ctx.strokeRect(10, 10, 50, 6);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    scaled_canvas_width = canvas.width / SCALE;
    scaled_canvas_height = canvas.height / SCALE;
    ctx.scale(SCALE, SCALE);
}

function resetUI() {
    const defaultVol = 0.5;
        
    document.getElementById('music_slider').value = defaultVol;
    document.getElementById('sfx_slider').value = defaultVol;
        
    musicVolume = defaultVol;
    sfxVolume = defaultVol;
}

function start() {
    resize();

    world_array = MODES[gameMode].map;

    isGameOver = false;
    isPulsing = false;
    pulse_size = 0;

    isGameWon = false;
    document.getElementById('win_screen').style.display = 'none';
    document.getElementById('end_screen').style.display = 'none';

    let tmp_health;
    let tmp_invincible_duration;

    if(gameMode == 'hard'){
        tmp_health = 200;
        tmp_invincible_duration = 90;
    }else{
        tmp_health = 100;
        tmp_invincible_duration = 60;
    }

    player = {
        x: 0, y: 0,
        width: 16, height: 16,
        dx: 0, dy: 0,
        speed: 1.1,
        health: tmp_health,
        currentFrame: 0,
        frameCount: 2,
        frameTimer: 0,
        frameSpeed: 100,
        currentRow: 0,
        facing: 'right',
        trail: [],
        trailMax: 8,
        isInvincible: false,
        invincibilityTimer: 0,
        invincibilityDuration: tmp_invincible_duration
    };

    enemies = MODES[gameMode].enemies.map(e => ({...e}));

    for (let i = 0; i < world_array.length; i++) {
        for (let j = 0; j < world_array[i].length; j++) {
            if (world_array[i][j] === 1) {
                player.x = j * tile_size;
                player.y = i * tile_size;
            }
        }
    }

    if(imagesLoaded < 2){
        let image = new Image();
        image.src = PLAYER_IMAGE_SOURCE;
        image.onload = () => { player_tile_map = image; onImageLoad(); };

        let enemy_image = new Image();
        enemy_image.src = ENEMY_IMAGE_SOURCE;
        enemy_image.onload = () => { enemy_tile_map = enemy_image; onImageLoad(); };
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key == 'w' || e.key == 'ArrowUp') keys.up = true;
    if (e.key == 'a' || e.key == 'ArrowLeft') keys.left = true;
    if (e.key == 's' || e.key == 'ArrowDown') keys.down = true;
    if (e.key == 'd' || e.key == 'ArrowRight') keys.right = true;

    if (e.key == ' ' && !isPulsing) {
        pulse_size = 0;
        isPulsing = true;
        playPulseSound();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key == 'w' || e.key == 'ArrowUp') keys.up = false;
    if (e.key == 'a' || e.key == 'ArrowLeft') keys.left = false;
    if (e.key == 's' || e.key == 'ArrowDown') keys.down = false;
    if (e.key == 'd' || e.key == 'ArrowRight') keys.right = false;
});

window.addEventListener('resize', resize);

document.getElementById('retry_button').addEventListener('click', () => {
    document.getElementById('end_screen').style.display = "none";
    start();
});

document.getElementById('win_retry_button').addEventListener('click', () => {
    start(); 
});

document.getElementById('music_slider').addEventListener('input', (e) => {
    musicVolume = parseFloat(e.target.value);
    setMusicVolume(musicVolume);
});

document.getElementById('sfx_slider').addEventListener('input', (e) => {
    sfxVolume = parseFloat(e.target.value);
});

document.getElementById('easy_button').addEventListener('click', () => {
    gameMode = 'easy';
    document.getElementById('start_screen').style.display = 'none';
    if (!musicPlaying) toggleMusic();
    start();
});

document.getElementById('hard_button').addEventListener('click', () => {
    gameMode = 'hard';
    document.getElementById('start_screen').style.display = 'none';
    if (!musicPlaying) toggleMusic();
    start();
});

document.getElementById('win_hard_button').addEventListener('click', () => {
    gameMode = 'hard';
    document.getElementById('win_screen').style.display = 'none';
    start();
});

resetUI();