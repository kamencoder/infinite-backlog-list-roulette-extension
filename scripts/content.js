// content.js

// Globals to track changes so we can clean up on navigation
window.__iblr_modified = window.__iblr_modified || [];
window.__iblr_confetti = window.__iblr_confetti || null;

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

    // Stop and remove confetti canvas and listeners
    if (window.__iblr_confetti) {
      try {
        const state = window.__iblr_confetti;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        if (state.resizeHandler && state.canvas) window.removeEventListener('resize', state.resizeHandler);
        if (state.canvas && state.canvas.parentNode) state.canvas.parentNode.removeChild(state.canvas);
      } catch (e) {
        // ignore
      }
      window.__iblr_confetti = null;
    }
  } catch (e) {
    // defensive: do not throw during unload
  }
}

// Run cleanup when navigating away / unloading / SPA navigation
window.addEventListener('beforeunload', resetModifiedStylesAndCleanup);
window.addEventListener('pagehide', resetModifiedStylesAndCleanup);
window.addEventListener('popstate', resetModifiedStylesAndCleanup);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') resetModifiedStylesAndCleanup();
});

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

    const maxConfetti = 100;
    const particles = [];
    const colors = ["#ff5252", "#ffeb3b", "#4caf50", "#03a9f4", "#ff9800", "#e91e63", "#00e676"];

    // Confetti particle class
    function Confetto() {
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.x = Math.random() * W;
        this.y = Math.random() * H - H; // Start above the canvas
        this.r = Math.random() * 6 + 4; // Radius between 4 and 10
        this.tilt = Math.floor(Math.random() * 10) - 10;
        this.tiltAngleIncremental = Math.random() * 0.05 + 0.01;
        this.tiltAngle = 0;
        this.gravity = 0.5; // Simulate gravity
        this.speed = Math.random() * 3 + 1;
    }

    Confetto.prototype.draw = function() {
        ctx.beginPath();
        ctx.lineWidth = this.r / 2;
        ctx.strokeStyle = this.color;
        // Simple line shape for efficiency
        ctx.moveTo(this.x + this.tilt + this.r / 4, this.y);
        ctx.lineTo(this.x + this.tilt, this.y + this.tilt + this.r / 4);
        ctx.stroke();
    };

    Confetto.prototype.update = function() {
        this.y += this.speed + this.gravity;
        this.tiltAngle += this.tiltAngleIncremental;
        this.tilt = Math.sin(this.tiltAngle);
        
        // If confetti goes off screen, reset its position
        if (this.y > H) {
            this.y = -30;
            this.x = Math.random() * W;
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
    };

    function render() {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
      // store RAF id so we can cancel it later
      if (window.__iblr_confetti) window.__iblr_confetti.rafId = requestAnimationFrame(render);
      else requestAnimationFrame(render);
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

    // expose confetti state for cleanup
    window.__iblr_confetti = { canvas, rafId: null, resizeHandler };

    // Start the animation loop
    render();

    // Remove canvas after a short while to avoid leftover elements
    const removeTimer = setTimeout(() => {
      try {
        if (window.__iblr_confetti) {
          if (window.__iblr_confetti.rafId) cancelAnimationFrame(window.__iblr_confetti.rafId);
          if (window.__iblr_confetti.resizeHandler) window.removeEventListener('resize', window.__iblr_confetti.resizeHandler);
        }
        if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      } catch (e) {
        // ignore
      }
      window.__iblr_confetti = null;
    }, 10000);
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
  }, 1000);

  
    
}

if (!window.__iblr_listener_added) {
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === "start_roulette") {
      startRoulette();
    }
  });
  window.__iblr_listener_added = true;
}