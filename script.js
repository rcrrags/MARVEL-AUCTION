(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const players = [
    {
      input: $("#playerOne"),
      readyBtn: $("#p1Ready"),
      card: $("#playerOneCard"),
      status: $("#p1Status"),
      ready: false,
    },
    {
      input: $("#playerTwo"),
      readyBtn: $("#p2Ready"),
      card: $("#playerTwoCard"),
      status: $("#p2Status"),
      ready: false,
    },
  ];

  const startButton = $("#startGame");
  const readyText = $("#readyText");
  const readyCount = $("#readyCount");
  const readinessBar = $("#readinessBar");
  const launchHint = $("#launchHint");
  const modal = $("#confirmModal");
  const toast = $("#toast");
  const confirmStart = $("#confirmStart");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function updateLobby() {
    const ready = players.filter((player) => player.ready).length;
    const bothNamed = players.every(
      (player) => player.input.value.trim().length > 0,
    );
    const canStart = ready === 2 && bothNamed;

    readyCount.textContent = `${ready} OF 2 PLAYERS READY`;
    readinessBar.style.width = `${ready * 50}%`;
    readyText.textContent =
      ready === 2
        ? "LOBBY READY TO LAUNCH"
        : ready === 1
          ? "ONE PLAYER READY"
          : "WAITING FOR PLAYERS";
    startButton.disabled = !canStart;
    launchHint.textContent = canStart
      ? "Both players are ready. Let the auction begin."
      : "Both players must enter a name and be ready.";
  }

  function setReady(index, value) {
    const player = players[index];
    player.ready = value;
    player.card.classList.toggle("ready", value);
    player.readyBtn.classList.toggle("is-ready", value);
    player.readyBtn.innerHTML = value
      ? '<span class="ready-symbol">✓</span> READY — CLICK TO EDIT'
      : '<span class="ready-symbol">✓</span> MARK AS READY';
    player.status.textContent = value ? "READY" : "NOT READY";
    player.status.classList.toggle("is-ready", value);
    updateLobby();
  }

  players.forEach((player, index) => {
    player.input.addEventListener("input", () => {
      // Editing a name after marking ready requires the player to confirm readiness again.
      if (player.ready) setReady(index, false);
      updateLobby();
    });

    player.readyBtn.addEventListener("click", () => {
      const name = player.input.value.trim();
      if (!name) {
        player.input.focus();
        showToast(`Player ${index + 1}: enter a name first.`);
        return;
      }
      setReady(index, !player.ready);
    });
  });

  startButton.addEventListener("click", () => {
    updateLobby();
    if (startButton.disabled) {
      showToast("Both players must enter their names and be ready.");
      return;
    }
    $("#modalPlayers").textContent =
      `${players[0].input.value.trim()} vs ${players[1].input.value.trim()}. The first character is waiting to be revealed.`;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  $("#backToLobby").addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  confirmStart.addEventListener("click", () => {
    // Re-check readiness in case the player data changed while the confirmation was open.
    updateLobby();
    if (startButton.disabled) {
      closeModal();
      showToast("Please make sure both players are ready.");
      return;
    }

    const gameSetup = {
      playerOne: players[0].input.value.trim(),
      playerTwo: players[1].input.value.trim(),
      startingBudget: 20,
      teamSize: 6,
      mode: "same-device",
      createdAt: Date.now(),
    };

    try {
      localStorage.setItem("marvelAuctionSetup", JSON.stringify(gameSetup));
      confirmStart.disabled = true;
      confirmStart.querySelector("span").textContent = "LOADING AUCTION...";
      window.GameSound.play("start");
      // A short pause lets the start sound finish before the page changes.
      window.setTimeout(() => window.location.assign("auction.html"), 550);
    } catch (error) {
      confirmStart.disabled = false;
      confirmStart.querySelector("span").textContent = "START GAME";
      showToast(
        "Could not save the game setup. Please enable browser storage and try again.",
      );
      console.error("Unable to save Marvel Auction setup:", error);
    }
  });

  window.GameSound.bindToggle($("#soundToggle"), showToast);

  // Coming back with the browser's Back button can restore the "loading" state.
  window.addEventListener("pageshow", () => {
    confirmStart.disabled = false;
    confirmStart.querySelector("span").textContent = "START GAME";
    closeModal();
  });

  updateLobby();
})();
