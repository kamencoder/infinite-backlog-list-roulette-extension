// content.js

// Globals to track changes so we can clean up on navigation
window.__iblr_modified = window.__iblr_modified || [];

function resetModifiedStylesAndCleanup() {
  try {
    // Restore any modified element styles
    if (window.__iblr_modified && window.__iblr_modified.length) {
      window.__iblr_modified.forEach(item => {
        try {
          if (!item.el) return;
          if (typeof item.prevBorder !== 'undefined') item.el.style.border = item.prevBorder;
          if (typeof item.prevOutline !== 'undefined') item.el.style.outline = item.prevOutline;
        } catch (e) {
          // ignore per-element errors
        }
      });
      window.__iblr_modified.length = 0;
    }
  } catch (e) {
    // defensive: do not throw during unload
  }
}

function randomIntFromInterval(min, max) { // min and max included
  return Math.floor(Math.random() * (max - min + 1) + min);
}


function launchConfetti() {    
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti-canvas';
  canvas.style.cssText = `position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2147483647;`;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let W = window.innerWidth;
  let H = window.innerHeight;
  canvas.width = W;
  canvas.height = H;

    const maxConfetti = 80;
    const particles = [];
    const colors = ["#ff5252", "#ffeb3b", "#4caf50", "#03a9f4", "#ff9800", "#e91e63", "#00e676"];

    // Confetti particle class with fade support
    function Confetto() {
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.x = Math.random() * W;
      this.y = Math.random() * H - H; // Start above the canvas
      this.r = Math.random() * 10 + 6; // Radius between ~6 and 16 (bigger confetti)
      this.tilt = Math.floor(Math.random() * 12) - 6;
      this.tiltAngleIncremental = Math.random() * 0.2 + 0.05; // faster tilt
      this.tiltAngle = 0;
      this.gravity = 0.5;
      this.speed = Math.random() * 5 + 2;
      this.alpha = 1; // opacity for fade
      this.life = Math.random() * 3000 + 2000; // ms before fade starts
      this.age = 0; // ms
      this.fadeDuration = 1000; // ms to fade out
      this.fading = false;
    }

    Confetto.prototype.draw = function() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.lineWidth = Math.max(1, this.r / 1.5);
      ctx.strokeStyle = this.color;
      // Simple line shape for efficiency
      ctx.moveTo(this.x + this.tilt + this.r / 4, this.y);
      ctx.lineTo(this.x + this.tilt, this.y + this.tilt + this.r / 4);
      ctx.stroke();
      ctx.restore();
    };

    Confetto.prototype.reset = function() {
      this.y = -30;
      this.x = Math.random() * W;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.alpha = 1;
      this.age = 0;
      this.fading = false;
      this.tiltAngle = 0;
    };

    // dt is milliseconds since last update
    Confetto.prototype.update = function(dt) {
      // scale movement roughly relative to 60fps baseline (16ms)
      const factor = dt / 16;
      this.y += (this.speed + this.gravity) * factor;
      this.tiltAngle += this.tiltAngleIncremental * factor;
      this.tilt = Math.sin(this.tiltAngle);

      this.age += dt;

      // If confetti goes off screen, trigger fade instead of instant reset
      if (this.y > H && !this.fading) {
        this.fading = true;
        // force fade to start now
        this.age = this.life;
      }

      if (this.age >= this.life) {
        const fadeProgress = (this.age - this.life) / this.fadeDuration;
        this.alpha = Math.max(0, 1 - fadeProgress);
        if (this.alpha <= 0) {
          this.reset();
        }
      }
    };

    function render(dt) {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(dt);
        particles[i].draw();
      }
    }

    // Animation loop using requestAnimationFrame for smooth motion
    let animationId = null;
    let lastTime = performance.now();
    function step(timestamp) {
      if (!timestamp) timestamp = performance.now();
      const dt = timestamp - lastTime;
      lastTime = timestamp;
      render(dt);
      animationId = requestAnimationFrame(step);
    }

    // Initialize particles
    for (let i = 0; i < maxConfetti; i++) {
      particles.push(new Confetto());
    }

    // Handle window resize
    const resizeHandler = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    };
    window.addEventListener("resize", resizeHandler);

    // Start the animation loop
    lastTime = performance.now();
    animationId = requestAnimationFrame(step);

    // Remove canvas after a short while to avoid leftover elements.
    // Fade the canvas out instead of removing instantly.
    setTimeout(() => {
      try {
        // Fade out
        canvas.style.transition = 'opacity 0.8s ease';
        // ensure starting opacity
        canvas.style.opacity = '1';
        // trigger fade
        requestAnimationFrame(() => {
          canvas.style.opacity = '0';
        });

        // After fade completes, cancel animation and remove canvas
        setTimeout(() => {
          try {
            if (animationId) cancelAnimationFrame(animationId);
            if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
          } catch (e) {
            // ignore
          }
        }, 900);
      } catch (e) {
        // ignore
      }
    }, 3500);
}

function startRoulette(){
  console.log("Starting Roulette...");
  // Reset previous styles
  resetModifiedStylesAndCleanup();

  // Find game cover elements
  const games = document.querySelectorAll('.game-cover');
  
  const totalGames = games.length;
  console.log(`Total games found: ${totalGames}`);
  
  const randomPickIndex = randomIntFromInterval(0, totalGames - 1);
  console.log(`Randomly picked game index: ${randomPickIndex}`);
  
  const pickedGame = games[randomPickIndex];
  console.log(`Randomly picked game: ${pickedGame}`);

  let pickedGameName = pickedGame.alt; // Only available in old infinite backlog site
  if (!pickedGameName) {
    // If we didn't find the game name, this is probably the new site. We can get the game name from the child image element.
    const pickedGameImage = pickedGame.querySelector('img.object-cover');    
    pickedGameName = pickedGameImage ? pickedGameImage.alt : "Unknown Game";
  }
  console.log(`Game Name: ${pickedGameName}`);  

  try {
    // Save previous styles so we can restore them later
    const prevBorder = pickedGame.style.border || '';
    const prevOutline = pickedGame.style.outline || '';
    window.__iblr_modified.push({ el: pickedGame, prevBorder, prevOutline });
  } catch (e) {
    // ignore
  }

  pickedGame.style.border = "5px solid black";
  pickedGame.style.outline = "5px solid #ebd234"; 
  pickedGame.scrollIntoView({ behavior: 'smooth', block: 'center' })
  setTimeout(() => {
    launchConfetti();
  }, 500);

  
    
}

if (!window.__iblr_listener_added) {
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === "start_roulette") {
      startRoulette();
    }
  });
  window.__iblr_listener_added = true;
}