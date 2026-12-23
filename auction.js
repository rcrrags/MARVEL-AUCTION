(() => {
  "use strict";

  const { characters: roster, portrait, setPortrait } = window.MarvelData;
  const sound = window.GameSound;

  const $ = (id) => document.getElementById(id);
  let setup;
  try {
    setup = JSON.parse(localStorage.getItem("marvelAuctionSetup") || "null");
  } catch (error) {
    setup = null;
  }

  if (
    !setup ||
    !String(setup.playerOne || "").trim() ||
    !String(setup.playerTwo || "").trim()
  ) {
    window.location.replace("index.html");
    return;
  }

  const startingBudget = Number.isFinite(Number(setup.startingBudget))
    ? Number(setup.startingBudget)
    : 20;
  const teamSize = Number.isFinite(Number(setup.teamSize))
    ? Number(setup.teamSize)
    : 6;
  const players = [
    {
      name: String(setup.playerOne).trim(),
      cash: startingBudget,
      team: [],
      passed: false,
    },
    {
      name: String(setup.playerTwo).trim(),
      cash: startingBudget,
      team: [],
      passed: false,
    },
  ];

  let available = [...roster];
  let current = null;
  let currentBid = 0;
  let leader = null;
  let active = 0;
  let openingPlayer = 0;
  let auctionNo = 0;
  let auctionResolved = false;
  let gameFinished = false;
  let toastTimer;
  const outcomes = new Map(); // character id -> { state, winner, price }

  const toast = (message) => {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(
      () => $("toast").classList.remove("show"),
      2200,
    );
  };
  const teamPower = (player) =>
    player.team.reduce((sum, character) => sum + character.power, 0);
  const minimumNextBid = () => (currentBid === 0 ? 1 : currentBid + 1);
  const canPlayerBid = (index) => {
    const player = players[index];
    return (
      !player.passed &&
      player.team.length < teamSize &&
      player.cash >= minimumNextBid()
    );
  };

  function renderPlayers() {
    players.forEach((player, index) => {
      $("playerName" + index).textContent = player.name;
      $("cash" + index).textContent = "$" + player.cash;
      $("teamCount" + index).textContent =
        `${player.team.length} / ${teamSize}`;
      $("power" + index).textContent = teamPower(player);
      $("playerPanel" + index).classList.toggle(
        "active",
        !auctionResolved && active === index,
      );
      $("turnChip" + index).textContent = player.passed
        ? "PASSED"
        : player.team.length >= teamSize
          ? "TEAM FULL"
          : !auctionResolved && active === index
            ? "YOUR TURN"
            : "WAITING";
      $("turnChip" + index).classList.toggle(
        "active",
        !auctionResolved && active === index,
      );
      $("teamSlots" + index).replaceChildren(
        ...Array.from({ length: teamSize }, (_, slot) => {
          const character = player.team[slot];
          const tile = document.createElement("div");
          tile.className = character ? "team-slot filled" : "team-slot";
          if (!character) {
            tile.textContent = String(slot + 1).padStart(2, "0");
            return tile;
          }
          tile.title = `${character.name} · $${character.price}`;
          const price = document.createElement("small");
          price.textContent = "$" + character.price;
          tile.append(portrait(character, "slot-portrait"), price);
          return tile;
        }),
      );
    });
    const count = players[0].team.length + players[1].team.length;
    $("collectionProgress").textContent = `${count} / ${teamSize * 2}`;
    $("collectionBar").style.width = `${(count / (teamSize * 2)) * 100}%`;
  }

  function renderRoster() {
    let remaining = 0;
    roster.forEach((character) => {
      const card = $("roster-" + character.id);
      const outcome = outcomes.get(character.id);
      let state = "available";
      let label = "AVAILABLE";
      if (outcome) {
        state = outcome.state;
        label =
          state === "sold"
            ? `SOLD · ${players[outcome.winner].name.toUpperCase()} · $${outcome.price}`
            : "SKIPPED";
      } else if (current && current.id === character.id) {
        state = "live";
        label = "ON THE BLOCK";
      } else {
        remaining += 1;
      }
      card.dataset.state = state;
      card.dataset.winner = outcome && state === "sold" ? outcome.winner : "";
      card.querySelector(".roster-status").textContent = label;
    });
    $("rosterCount").textContent = `${remaining} STILL TO COME`;
  }

  function buildRoster() {
    $("rosterGrid").replaceChildren(
      ...roster.map((character) => {
        const card = document.createElement("li");
        card.className = "roster-card";
        card.id = "roster-" + character.id;
        const art = document.createElement("div");
        art.className = "roster-art";
        art.append(portrait(character, "roster-portrait"));
        const name = document.createElement("h3");
        name.textContent = character.name;
        const meta = document.createElement("p");
        meta.textContent = character.universe;
        const power = document.createElement("b");
        power.textContent = `POWER ${character.power}`;
        const status = document.createElement("span");
        status.className = "roster-status";
        card.append(art, name, meta, power, status);
        return card;
      }),
    );
  }

  function log(message) {
    const entry = document.createElement("p");
    entry.textContent = message;
    $("activityLog").prepend(entry);
    while ($("activityLog").children.length > 5)
      $("activityLog").lastElementChild.remove();
  }

  function renderAuction() {
    if (!current) return;
    $("roundLabel").textContent =
      `AUCTION ${String(auctionNo).padStart(2, "0")}`;
    $("auctionNumber").textContent = "#" + String(auctionNo).padStart(3, "0");
    $("characterName").textContent = current.name;
    $("characterPower").textContent = current.power;
    $("characterUniverse").textContent = current.universe;
    $("currentBid").textContent = "$" + currentBid;
    $("highestBidder").textContent =
      leader === null ? "NO BIDS YET" : players[leader].name.toUpperCase();
    $("turnBanner").textContent = auctionResolved
      ? "AUCTION RESOLVED"
      : players[active].name.toUpperCase() + " — YOUR TURN";
    $("turnBanner").classList.toggle("gold", !auctionResolved && active === 1);
    $("nextBid").textContent = auctionResolved ? "—" : "$" + minimumNextBid();

    $("bidButton").disabled = auctionResolved || !canPlayerBid(active);
    $("passButton").disabled = auctionResolved;
    $("actionHint").textContent = auctionResolved
      ? "Press NEXT CHARACTER when you are both ready."
      : leader === null
        ? "Bid to take the lead, or pass to drop out of this character."
        : `Outbid with $${minimumNextBid()}, or pass and ${players[leader].name} wins for $${currentBid}.`;
    $("auctionStatus").textContent = auctionResolved
      ? "AUCTION RESOLVED"
      : "CHARACTER REVEALED";
    $("nextAuction").disabled = !auctionResolved || gameFinished;
    $("nextAuction").textContent =
      auctionResolved && shouldFinish() ? "SEE FINAL RESULTS ↗" : "NEXT CHARACTER ↗";
    renderPlayers();
    renderRoster();
  }

  // Restart a CSS animation on an element that is already on screen.
  function animate(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  // Only the other player can be next: nobody may bid against themselves.
  function opponentOf(index) {
    const other = 1 - index;
    return canPlayerBid(other) ? other : null;
  }

  function openResult(kicker, title, message) {
    $("resultKicker").textContent = kicker;
    $("resultTitle").textContent = title;
    $("resultText").textContent = message;
    $("resultContinue").textContent = shouldFinish()
      ? "SEE FINAL RESULTS"
      : "DRAW NEXT CHARACTER";
    setPortrait($("resultPortrait"), current);
    $("resultOverlay").classList.add("open");
    $("resultContinue").focus();
  }

  function skipCharacter() {
    auctionResolved = true;
    outcomes.set(current.id, { state: "skipped" });
    log(`${current.name} was skipped.`);
    renderAuction();
    openResult(
      "NO BIDS PLACED",
      "CHARACTER SKIPPED",
      `Neither player purchased ${current.name}. It will not be added to either team.`,
    );
  }

  function resolveAuction() {
    if (auctionResolved) return;
    if (leader === null) {
      skipCharacter();
      return;
    }
    auctionResolved = true;
    const price = currentBid;
    const winner = players[leader];
    winner.cash -= price;
    winner.team.push({ ...current, price });
    outcomes.set(current.id, { state: "sold", winner: leader, price });
    log(`${winner.name} won ${current.name} for $${price}.`);
    sound.play("win", 0.15);
    renderAuction();
    openResult(
      "CHARACTER ACQUIRED",
      current.name + " CLAIMED",
      `${winner.name} wins ${current.name} for $${price}. ${current.power} power added to their team.`,
    );
  }

  function finishGame() {
    if (gameFinished) return;
    gameFinished = true;
    $("resultOverlay").classList.remove("open");
    $("nextAuction").disabled = true;
    sound.play("complete");
    const scoreOne = teamPower(players[0]);
    const scoreTwo = teamPower(players[1]);
    $("winnerTitle").textContent =
      scoreOne === scoreTwo
        ? "IT'S A DRAW"
        : scoreOne > scoreTwo
          ? players[0].name.toUpperCase() + " WINS"
          : players[1].name.toUpperCase() + " WINS";
    $("winnerText").textContent =
      "The auction is over. Final team power determines the winner; remaining budget does not break a tie.";
    $("finalScores").replaceChildren(
      ...players.map((player) => {
        const box = document.createElement("div");
        const name = document.createElement("small");
        name.textContent = `${player.name} · ${player.team.length}/${teamSize} CHARACTERS`;
        const power = document.createElement("b");
        power.textContent = `${teamPower(player)} POWER`;
        const cash = document.createElement("small");
        cash.textContent = `$${player.cash} REMAINING`;
        const team = document.createElement("span");
        team.className = "final-team";
        team.append(...player.team.map((c) => portrait(c, "final-portrait")));
        box.append(name, power, cash, team);
        return box;
      }),
    );
    $("gameOverOverlay").classList.add("open");
    $("playAgain").focus();
  }

  function shouldFinish() {
    return (
      players.every((player) => player.team.length >= teamSize) ||
      available.length === 0 ||
      !players.some(
        (player) => player.team.length < teamSize && player.cash >= 1,
      )
    );
  }

  function revealCharacter() {
    // Ignore repeat requests while a character is still being auctioned.
    if (gameFinished || (current && !auctionResolved)) return;
    if (shouldFinish()) {
      finishGame();
      return;
    }
    const randomIndex = Math.floor(Math.random() * available.length);
    current = available.splice(randomIndex, 1)[0];
    auctionNo += 1;
    currentBid = 0;
    leader = null;
    auctionResolved = false;
    players.forEach((player) => {
      player.passed = false;
    });
    active = openingPlayer;
    openingPlayer = 1 - openingPlayer;
    if (!canPlayerBid(active)) active = 1 - active;
    log(
      `Auction ${auctionNo}: ${current.name} revealed. ${players[active].name} opens.`,
    );
    setPortrait($("characterPortrait"), current);
    animate($("characterArt"), "reveal");
    sound.play("reveal");
    renderAuction();
  }

  function resetGame() {
    players.forEach((player) => {
      player.cash = startingBudget;
      player.team = [];
      player.passed = false;
    });
    available = [...roster];
    outcomes.clear();
    current = null;
    leader = null;
    openingPlayer = 0;
    auctionNo = 0;
    gameFinished = false;
    $("gameOverOverlay").classList.remove("open");
    $("activityLog").replaceChildren();
    sound.play("start");
    revealCharacter();
  }

  function passCurrent() {
    if (auctionResolved) return;
    const passingIndex = active;
    players[passingIndex].passed = true;
    log(`${players[passingIndex].name} passed on ${current.name}.`);
    sound.play("pass");

    const next = opponentOf(passingIndex);
    // A pass after a bid ends the auction in the leader's favour.
    if (leader !== null || next === null) {
      resolveAuction();
      return;
    }
    active = next;
    sound.play("turn", 0.3);
    renderAuction();
  }

  function placeBid() {
    if (auctionResolved || !canPlayerBid(active)) return;
    currentBid = minimumNextBid();
    leader = active;
    log(`${players[active].name} bid $${currentBid} on ${current.name}.`);
    sound.play("bid");
    animate($("currentBid"), "bump");
    const next = opponentOf(active);
    if (next === null) {
      resolveAuction();
      return;
    }
    active = next;
    sound.play("turn", 0.2);
    renderAuction();
  }

  function advance() {
    if (!auctionResolved) return;
    $("resultOverlay").classList.remove("open");
    if (shouldFinish()) finishGame();
    else revealCharacter();
  }

  // The second click of a double-click must not act for the next player.
  const onClick = (id, handler) =>
    $(id).addEventListener("click", (event) => {
      if (event.detail <= 1) handler();
    });

  onClick("bidButton", placeBid);
  onClick("passButton", passCurrent);
  onClick("nextAuction", advance);
  onClick("resultContinue", advance);
  onClick("playAgain", resetGame);
  onClick("viewBoard", () => $("resultOverlay").classList.remove("open"));
  onClick("exitGame", () => {
    if (
      window.confirm(
        "Exit this game and return to the lobby? Current progress will be lost.",
      )
    )
      window.location.href = "index.html";
  });
  sound.bindToggle($("soundToggle"), toast);

  buildRoster();
  renderPlayers();
  revealCharacter();
})();
