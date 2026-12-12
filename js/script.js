const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isExpanded));
    navLinks.classList.toggle("is-open", !isExpanded);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      navToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    }
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const gameRoom = document.querySelector("[data-game-room]");

if (gameRoom instanceof HTMLElement) {
  const world = gameRoom.querySelector("[data-room-world]");
  const player = gameRoom.querySelector("[data-player]");
  const deskCollision = gameRoom.querySelector("[data-desk-collision]");
  const carpetCanvas = document.createElement("canvas");
  const ctx = carpetCanvas.getContext("2d");
  const carpetImage = new Image();
  const deskImg = new Image();
  const playerSprite = gameRoom.querySelector("[data-player-sprite]");
  const props = Array.from(gameRoom.querySelectorAll("[data-prop]"));
  const collisionProps = Array.from(gameRoom.querySelectorAll("[data-collision], [data-prop='education'], [data-prop='save']"));
  const dialoguePanel = gameRoom.querySelector("[data-dialogue]");
  const dialogueText = gameRoom.querySelector("[data-dialogue-text]");
  const dialogueContinue = gameRoom.querySelector("[data-dialogue-advance]");
  const pianoControls = gameRoom.querySelector("[data-piano-controls]");
  const pianoStatus = gameRoom.querySelector("[data-piano-status]");
  const saveSparkle = gameRoom.querySelector("[data-save-sparkle]");
  const interactionBadge = gameRoom.querySelector("[data-interaction-badge]");
  const pianoKeys = Array.from(gameRoom.querySelectorAll("[data-piano-key]"));
  const profileText = {
    education: "Textbooks and math olympiad medals line the shelves. You entered Computer Engineering at ADA University with 660.9/700 SEC points, earning silver at AIMO & FISO and bronze at the Turkiye Math Olympiad.",
    skills: "VS Code glows on the screen. You are leveling up your skills in Python, HTML, CSS, and JavaScript.",
    hobbies: "A comfy bed made for long naps—surrounded by sketchbooks, novels, headphones, and collectible figurines. You love sleeping, drawing, reading, gaming, and music.",
    save: "Curiosity and creativity fill you with DETERMINATION.",
    piano: "An upright wooden piano. Seven years of music education flow through your fingers—press A S D F G H J K to play a few notes, or press E to step back."
  };
  const standingFrames = {
    down: "images/frisk front st.png",
    up: "images/frisk back st.png",
    left: "images/frisk left profile st.png",
    right: "images/frisk right profile st.png"
  };
  const walkingFrames = {
    down: ["images/frisk front st.png", "images/frisk left st.png", "images/frisk right st.png"],
    up: ["images/frisk back st.png", "images/frisk back left.png", "images/frisk back right.png"],
    left: ["images/frisk left profile st.png", "images/frisk left profile walk.png"],
    right: ["images/frisk right profile st.png", "images/frisk right profile walk.png"]
  };
  const directions = {
    ArrowDown: "down", s: "down",
    ArrowUp: "up", w: "up",
    ArrowLeft: "left", a: "left",
    ArrowRight: "right", d: "right"
  };
  const movementKeyCodes = {
    ArrowDown: "ArrowDown", KeyS: "s",
    ArrowUp: "ArrowUp", KeyW: "w",
    ArrowLeft: "ArrowLeft", KeyA: "a",
    ArrowRight: "ArrowRight", KeyD: "d"
  };
  const pianoNotes = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
  const pianoKeyMap = { a: 0, s: 1, d: 2, f: 3, g: 4, h: 5, j: 6, k: 7 };
  const floorBounds = { minX: 55, maxX: 755, minY: 135, maxY: 380 };
  const upperLeftAlcove = { minX: 115, maxX: 225, minY: 75 };
    const collisionFootprints = {
  education: { horizontalInset: 0.05, height: 0.12 },
  skills: { horizontalInset: 0.08, height: 0.85 },
  piano: { horizontalInset: 0.05, height: 0.18 },
  hobbies: { horizontalInset: 0.1, height: 0.65 },
  save: { horizontalInset: 0.1, height: 0.5 },
  desk: { horizontalInset: 0, height: 1 }
};
  const sparkleFrames = [
    "images/undertale star 1 imp.png",
    "images/undertale star 2 imp.png"
  ];
  const heldKeys = new Set();
  const activeVoices = new Set();
  let x = 0;
  let y = 0;
  let facing = "down";
  let frameIndex = 0;
  let panelMode = null;
  let typingTimer;
  let moveTimer;
  let animationTimer;
  let audioContext;
  let sparkleFrame = 0;

  if (deskCollision instanceof HTMLElement) {
    Object.assign(deskCollision.style, {
      position: "absolute",
      pointerEvents: "none"
    });
  } else {
    console.error("Could not find the game room desk collision element.");
  }

  carpetCanvas.setAttribute("aria-hidden", "true");
  Object.assign(carpetCanvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "1",
    pointerEvents: "none",
    imageRendering: "pixelated"
  });
  if (world instanceof HTMLElement) world.prepend(carpetCanvas);
  if (!ctx) console.error("Could not create a 2D context for the game room carpet.");

  function drawRoomDecor() {
    if (!(world instanceof HTMLElement) || !ctx) return;
    const width = world.clientWidth;
    const height = world.clientHeight;
    if (!width || !height) return;

    carpetCanvas.width = width;
    carpetCanvas.height = height;
    ctx.imageSmoothingEnabled = false;
    if (carpetImage.complete && carpetImage.naturalWidth) {
      const carpetWidth = width * (220 / 900);
      const carpetHeight = carpetWidth * (carpetImage.naturalHeight / carpetImage.naturalWidth);
      ctx.filter = "saturate(55%) brightness(85%) sepia(15%)";
      ctx.drawImage(carpetImage, width * 0.51 - carpetWidth / 2, height * 0.45, carpetWidth, carpetHeight);
      ctx.filter = "none";
    }

    if (deskImg.complete && deskImg.naturalWidth) {
      const deskWidth = width * (115 / 900);
      const deskHeight = deskImg.naturalHeight / deskImg.naturalWidth * deskWidth;
      const deskLeft = width * (62 / 900);
      const deskTop = height * (285 / 540) - height * (8 / 540) - deskHeight;

      if (deskCollision instanceof HTMLElement) {
        deskCollision.style.left = `${deskLeft}px`;
        deskCollision.style.top = `${deskTop}px`;
        deskCollision.style.width = `${deskWidth * 0.75}px`;
        deskCollision.style.height = `${deskHeight}px`;
        deskCollision.hidden = false;
      }

      ctx.filter = "sepia(90%) saturate(260%) brightness(52%) contrast(120%) hue-rotate(-22deg)";
      ctx.drawImage(deskImg, deskLeft, deskTop, deskWidth, deskHeight);
      ctx.filter = "none";
    }
  }

  carpetImage.addEventListener("load", drawRoomDecor, { once: true });
  carpetImage.addEventListener("error", () => {
    console.error("Could not load game room carpet: images/carpet.png");
  }, { once: true });
  carpetImage.src = "images/carpet.png";
  if (carpetImage.complete && carpetImage.naturalWidth) drawRoomDecor();

  deskImg.addEventListener("load", () => {
    drawRoomDecor();
    updateDepthSorting();
    updateNearbyProps();
  }, { once: true });
  deskImg.addEventListener("error", () => {
    console.error("Could not load game room desk: images/study-desk.png");
  }, { once: true });
  deskImg.src = "images/study-desk.png";
  if (deskImg.complete && deskImg.naturalWidth) drawRoomDecor();

  if (saveSparkle instanceof HTMLImageElement) {
    window.setInterval(() => {
      sparkleFrame = (sparkleFrame + 1) % sparkleFrames.length;
      saveSparkle.setAttribute("src", sparkleFrames[sparkleFrame]);
    }, 400);
  }

  function isDialogueOpen() {
    return panelMode === "dialogue";
  }

  function isPianoOpen() {
    return panelMode === "piano";
  }

  function isMoving() {
    return Array.from(heldKeys).some((key) => key in directions);
  }

  function getMovementKey(event) {
    const mappedKey = movementKeyCodes[event.code];
    if (mappedKey) return mappedKey;
    const normalizedKey = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    return normalizedKey in directions ? normalizedKey : null;
  }

  function syncFacingToHeldKeys() {
    const activeKeys = Array.from(heldKeys).filter((key) => key in directions);
    const activeKey = activeKeys[activeKeys.length - 1];
    if (!activeKey) return;

    const nextFacing = directions[activeKey];
    if (nextFacing !== facing) {
      facing = nextFacing;
      frameIndex = 0;
      setSprite(walkingFrames[facing][frameIndex]);
    }
  }

  function getFloorBounds(positionX = x) {
    if (!(world instanceof HTMLElement) || !(player instanceof HTMLElement)) {
      return {
        minX: floorBounds.minX,
        maxX: floorBounds.maxX,
        minY: positionX >= upperLeftAlcove.minX && positionX <= upperLeftAlcove.maxX
          ? upperLeftAlcove.minY
          : floorBounds.minY,
        maxY: floorBounds.maxY
      };
    }

    const scaleX = world.clientWidth / 900;
    const scaleY = world.clientHeight / 540;
    const minY = positionX >= upperLeftAlcove.minX * scaleX
      && positionX <= upperLeftAlcove.maxX * scaleX
      ? upperLeftAlcove.minY * scaleY
      : floorBounds.minY * scaleY;
    return {
      minX: floorBounds.minX * scaleX,
      maxX: world.clientWidth >= 900
        ? floorBounds.maxX * scaleX
        : Math.min(floorBounds.maxX * scaleX, world.clientWidth - player.offsetWidth),
      minY,
      maxY: Math.min(floorBounds.maxY * scaleY, world.clientHeight - player.offsetHeight)
    };
  }

  function setSprite(source) {
    if (playerSprite instanceof HTMLImageElement && playerSprite.getAttribute("src") !== source) {
      playerSprite.setAttribute("src", source);
    }
  }

  function setStandingFrame() {
    setSprite(standingFrames[facing]);
  }

  function updatePlayerPosition() {
    if (!(world instanceof HTMLElement) || !(player instanceof HTMLElement)) return;
    player.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    updateDepthSorting();
  }

  function updateDepthSorting() {
    if (!(world instanceof HTMLElement) || !(player instanceof HTMLElement)) return;
    const worldTop = world.getBoundingClientRect().top;
    const playerFeetY = y + player.offsetHeight;

    props.forEach((prop) => {
      if (prop.dataset.prop === "save") return;
      const propBottomY = prop.getBoundingClientRect().bottom - worldTop;
      prop.style.zIndex = playerFeetY >= propBottomY ? "3" : "5";
    });
  }

  function fitsOpenFloor(candidateX, candidateY) {
    if (!(world instanceof HTMLElement) || !(player instanceof HTMLElement)) return false;
    const bounds = getFloorBounds(candidateX);
    const playerWidth = player.offsetWidth;
    const playerHeight = player.offsetHeight;
    const feetHeight = Math.min(20, playerHeight);

    if (candidateX < bounds.minX || candidateX > bounds.maxX) return false;
    if (candidateY < bounds.minY || candidateY > bounds.maxY) return false;

    const worldBounds = world.getBoundingClientRect();
    const playerFeet = {
      left: candidateX,
      top: candidateY + playerHeight - feetHeight,
      right: candidateX + playerWidth,
      bottom: candidateY + playerHeight
    };

    return collisionProps.every((prop) => {
      if (prop.dataset.prop === "hobbies") {
        const scaleX = world.clientWidth / 900;
        const scaleY = world.clientHeight / 540;
        const obstacle = {
          left: 40 * scaleX,
          top: 255 * scaleY,
          right: 185 * scaleX,
          bottom: 430 * scaleY
        };
        return playerFeet.right <= obstacle.left
          || playerFeet.left >= obstacle.right
          || playerFeet.bottom <= obstacle.top
          || playerFeet.top >= obstacle.bottom;}

          if (prop.dataset.prop === "save") {
      const rect = prop.getBoundingClientRect();
      const worldRect = world.getBoundingClientRect();
      const obstacle = {
        left: rect.left - worldRect.left + 6,
        top: rect.top - worldRect.top + 8,
        right: rect.right - worldRect.left - 6,
        bottom: rect.bottom - worldRect.top - 4
      };
      return playerFeet.right <= obstacle.left
        || playerFeet.left >= obstacle.right
        || playerFeet.bottom <= obstacle.top
        || playerFeet.top >= obstacle.bottom;
    }

      const propBounds = prop.getBoundingClientRect();
      const footprint = collisionFootprints[prop.dataset.collisionType || prop.dataset.prop];
      if (!footprint) return true;
      const horizontalInset = propBounds.width * footprint.horizontalInset;
      const obstacle = {
        left: propBounds.left - worldBounds.left + horizontalInset,
        top: propBounds.bottom - worldBounds.top - propBounds.height * footprint.height,
        right: propBounds.right - worldBounds.left - horizontalInset,
        bottom: propBounds.bottom - worldBounds.top
      };
      return playerFeet.right <= obstacle.left
        || playerFeet.left >= obstacle.right
        || playerFeet.bottom <= obstacle.top
        || playerFeet.top >= obstacle.bottom;
    });
  }

  function updateNearbyProps() {
    if (!(world instanceof HTMLElement) || !(player instanceof HTMLElement) || panelMode) {
      props.forEach((prop) => {
        prop.classList.remove("is-nearby");
      });
      if (interactionBadge instanceof HTMLElement) interactionBadge.hidden = true;
      return null;
    }

    const worldBounds = world.getBoundingClientRect();
    const playerBounds = {
      left: x,
      top: y,
      right: x + player.offsetWidth,
      bottom: y + player.offsetHeight
    };
    const interactionRange = Math.max(46, Math.min(world.clientWidth, world.clientHeight) * 0.14);
    let nearestProp = null;
    let nearestDistance = Infinity;

    props.forEach((prop) => {
      const bounds = prop.getBoundingClientRect();
      const propBounds = {
        left: bounds.left - worldBounds.left,
        top: bounds.top - worldBounds.top,
        right: bounds.right - worldBounds.left,
        bottom: bounds.bottom - worldBounds.top
      };
      const gapX = Math.max(propBounds.left - playerBounds.right, playerBounds.left - propBounds.right, 0);
      const gapY = Math.max(propBounds.top - playerBounds.bottom, playerBounds.top - propBounds.bottom, 0);
      const distance = Math.hypot(gapX, gapY);
      prop.classList.toggle("is-nearby", distance <= interactionRange);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestProp = prop;
      }
    });

    const nearestIsReachable = nearestDistance <= interactionRange;
    if (interactionBadge instanceof HTMLElement) interactionBadge.hidden = !nearestIsReachable;
    return nearestIsReachable ? nearestProp : null;
  }

  function typeDialogue(message) {
    if (!(dialogueText instanceof HTMLElement)) return;
    window.clearInterval(typingTimer);
    dialogueText.textContent = "";
    const characters = Array.from(message);
    let position = 0;
    typingTimer = window.setInterval(() => {
      dialogueText.textContent += characters[position];
      position += 1;
      if (position >= characters.length) window.clearInterval(typingTimer);
    }, 27);
  }

  function stopPianoNotes() {
    if (!audioContext) return;
    const now = audioContext.currentTime;
    activeVoices.forEach((voice) => {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0.0001, now, 0.018);
      voice.oscillator.stop(now + 0.08);
    });
  }

  function closePanel() {
    window.clearInterval(typingTimer);
    stopPianoNotes();
    panelMode = null;
    if (dialoguePanel instanceof HTMLElement) {
      dialoguePanel.hidden = true;
      dialoguePanel.classList.remove("is-piano-mode");
    }
    if (pianoControls instanceof HTMLElement) pianoControls.hidden = true;
    if (dialogueText instanceof HTMLElement) dialogueText.textContent = "";
    updateNearbyProps();
  }

  function showDialogue(message) {
    if (!(dialoguePanel instanceof HTMLElement) || !(pianoControls instanceof HTMLElement)) return;
    stopPianoNotes();
    heldKeys.clear();
    endWalking();
    panelMode = "dialogue";
    dialoguePanel.classList.remove("is-piano-mode");
    dialoguePanel.hidden = false;
    pianoControls.hidden = true;
    if (dialogueContinue instanceof HTMLButtonElement) dialogueContinue.hidden = false;
    typeDialogue(message);
    updateNearbyProps();
  }

  function showPianoMode() {
    if (!(dialoguePanel instanceof HTMLElement) || !(pianoControls instanceof HTMLElement)) return;
    window.clearInterval(typingTimer);
    heldKeys.clear();
    endWalking();
    panelMode = "piano";
    dialoguePanel.classList.add("is-piano-mode");
    dialoguePanel.hidden = false;
    pianoControls.hidden = false;
    if (dialogueContinue instanceof HTMLButtonElement) dialogueContinue.hidden = true;
    if (dialogueText instanceof HTMLElement) {
      dialogueText.textContent = profileText.piano;
    }
    if (pianoStatus instanceof HTMLElement) pianoStatus.textContent = "";
    updateNearbyProps();
  }

  function advanceDialogue() {
    if (!(dialogueText instanceof HTMLElement)) return;
    const message = profileText[dialogueText.dataset.messageKey] || "";
    if (dialogueText.textContent !== message) {
      window.clearInterval(typingTimer);
      dialogueText.textContent = message;
    } else {
      closePanel();
    }
  }

  function interactWith(prop) {
    const propId = prop.dataset.prop;
    if (propId === "piano") {
      showPianoMode();
      return;
    }
    const message = profileText[propId];
    if (!message) return;
    if (dialogueText instanceof HTMLElement) dialogueText.dataset.messageKey = propId;
    showDialogue(message);
  }

  function playPianoNote(noteIndex) {
    if (!isPianoOpen()) return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      if (pianoStatus instanceof HTMLElement) pianoStatus.textContent = "Audio playback is not supported in this browser.";
      return;
    }

    try {
      if (!audioContext) audioContext = new AudioContextConstructor();
      const play = () => {
        if (!isPianoOpen()) return;
        const start = audioContext.currentTime;
        const filter = audioContext.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1900, start);
        filter.Q.setValueAtTime(0.65, start);
        filter.connect(audioContext.destination);

        const partials = [
          { multiplier: 1, gain: 0.075, decay: 2.0 },
          { multiplier: 2.01, gain: 0.019, decay: 1.35 },
          { multiplier: 3.02, gain: 0.007, decay: 0.9 }
        ];
        let remaining = partials.length;

        partials.forEach((partial) => {
          const oscillator = audioContext.createOscillator();
          const envelope = audioContext.createGain();
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(pianoNotes[noteIndex] * partial.multiplier, start);
          envelope.gain.setValueAtTime(partial.gain, start);
          envelope.gain.exponentialRampToValueAtTime(0.0001, start + partial.decay);
          oscillator.connect(envelope);
          envelope.connect(filter);
          const voice = { oscillator, gain: envelope };
          activeVoices.add(voice);
          oscillator.addEventListener("ended", () => {
            activeVoices.delete(voice);
            oscillator.disconnect();
            envelope.disconnect();
            remaining -= 1;
            if (remaining === 0) filter.disconnect();
          }, { once: true });
          oscillator.start(start);
          oscillator.stop(start + 2.05);
        });

        if (pianoStatus instanceof HTMLElement) pianoStatus.textContent = "A soft note rings through the room.";
      };

      if (audioContext.state === "suspended") {
        audioContext.resume().then(play).catch((error) => {
          if (pianoStatus instanceof HTMLElement) pianoStatus.textContent = "Could not start piano audio. Try pressing a note again.";
          console.error("Could not resume piano audio.", error);
        });
      } else {
        play();
      }
    } catch (error) {
      if (pianoStatus instanceof HTMLElement) pianoStatus.textContent = "Could not play that piano note.";
      console.error("Could not play piano note.", error);
    }
  }

  function movePlayer() {
    if (!isMoving() || panelMode) return;
    syncFacingToHeldKeys();
    const activeKeys = Array.from(heldKeys).filter((key) => key in directions);
    const direction = directions[activeKeys[activeKeys.length - 1]];
    const speed = 3;
    let nextX = x;
    let nextY = y;
    if (direction === "down") nextY += speed;
    if (direction === "up") nextY -= speed;
    if (direction === "left") nextX -= speed;
    if (direction === "right") nextX += speed;

    if (fitsOpenFloor(nextX, y)) x = nextX;
    if (fitsOpenFloor(x, nextY)) y = nextY;
    updatePlayerPosition();
    updateNearbyProps();
  }

  function beginWalking() {
    if (moveTimer !== undefined) return;
    syncFacingToHeldKeys();
    setSprite(walkingFrames[facing][frameIndex]);
    movePlayer();
    moveTimer = window.setInterval(movePlayer, 16);
    animationTimer = window.setInterval(() => {
      if (!isMoving() || panelMode) return;
      const frames = walkingFrames[facing];
      frameIndex = (frameIndex + 1) % frames.length;
      setSprite(frames[frameIndex]);
    }, 145);
  }

  function endWalking() {
    if (isMoving()) return;
    window.clearInterval(moveTimer);
    window.clearInterval(animationTimer);
    moveTimer = undefined;
    animationTimer = undefined;
    frameIndex = 0;
    setStandingFrame();
  }

  function initializeRoom() {
    if (!(world instanceof HTMLElement) || !(player instanceof HTMLElement)) return;
    x = world.clientWidth / 2 - player.offsetWidth / 2;
    const bounds = getFloorBounds(x);
    y = world.clientHeight * 0.62;
    if (!fitsOpenFloor(x, y)) {
      x = Math.max(bounds.minX, Math.min(x, bounds.maxX));
      y = bounds.minY;
    }
    updatePlayerPosition();
    updateNearbyProps();
  }

  props.forEach((prop) => {
    prop.addEventListener("click", () => interactWith(prop));
    const propImage = prop.querySelector("img");
    if (propImage instanceof HTMLImageElement && !propImage.complete) {
      propImage.addEventListener("load", () => {
        updateDepthSorting();
        updateNearbyProps();
      }, { once: true });
    }
  });

  if (dialoguePanel instanceof HTMLElement) {
    dialoguePanel.addEventListener("click", (event) => {
      if (event.target instanceof HTMLElement && event.target.closest("[data-piano-key]")) return;
      if (isDialogueOpen()) advanceDialogue();
    });
  }

  pianoKeys.forEach((key) => {
    key.addEventListener("click", () => playPianoNote(Number(key.dataset.pianoKey)));
  });

  document.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLElement && event.target.closest("a, input, textarea, select")) return;
    const movementKey = getMovementKey(event);
    if (movementKey && movementKey.startsWith("Arrow")) event.preventDefault();

    if (isPianoOpen()) {
      const pianoIndex = pianoKeyMap[event.key.toLowerCase()];
      if (pianoIndex !== undefined) {
        event.preventDefault();
        if (!event.repeat) playPianoNote(pianoIndex);
      } else if (event.key === "Escape" || event.key === "e" || event.key === "E") {
        event.preventDefault();
        closePanel();
      }
      return;
    }

    if (isDialogueOpen()) {
      if (event.key === "e" || event.key === "E") {
        event.preventDefault();
        advanceDialogue();
      } else if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
      }
      return;
    }

    if (event.key === "e" || event.key === "E") {
      event.preventDefault();
      const nearest = updateNearbyProps();
      if (nearest instanceof HTMLButtonElement) interactWith(nearest);
      return;
    }

    if (movementKey) {
      event.preventDefault();
      if (!heldKeys.has(movementKey)) {
        heldKeys.add(movementKey);
        syncFacingToHeldKeys();
        beginWalking();
      }
    }
  });

  document.addEventListener("keyup", (event) => {
    const movementKey = getMovementKey(event);
    if (movementKey) heldKeys.delete(movementKey);
    if (isMoving()) {
      syncFacingToHeldKeys();
    } else {
      endWalking();
    }
  });

  window.addEventListener("blur", () => {
    heldKeys.clear();
    endWalking();
  });

  window.addEventListener("resize", () => {
    drawRoomDecor();
    if (world instanceof HTMLElement && player instanceof HTMLElement) {
      const bounds = getFloorBounds(x);
      x = Math.max(bounds.minX, Math.min(x, bounds.maxX));
      const updatedBounds = getFloorBounds(x);
      y = Math.max(updatedBounds.minY, Math.min(y, updatedBounds.maxY));
      if (!fitsOpenFloor(x, y)) {
        x = world.clientWidth / 2 - player.offsetWidth / 2;
        y = world.clientHeight * 0.62;
      }
      updatePlayerPosition();
    }
    updateNearbyProps();
  });

  pianoKeys.forEach((key) => {
    key.addEventListener("pointerdown", () => key.classList.add("is-pressed"));
    ["pointerup", "pointerleave", "blur"].forEach((eventName) => {
      key.addEventListener(eventName, () => key.classList.remove("is-pressed"));
    });
  });

  if (playerSprite instanceof HTMLImageElement) {
    playerSprite.addEventListener("load", initializeRoom, { once: true });
  }
  initializeRoom();
}
