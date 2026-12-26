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
  let bidAmount = 0; // what the active player has chosen with - / +
  let leader = null;
  let active = 0;
  let openingPlayer = 0;
  let auctionNo = 0;
  let auctionResolved = false;
  let gameFinished = false;
  let toastTimer;
  let resultTimer;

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
      const isActive = !auctionResolved && active === index;
      $("playerPanel" + index).classList.toggle("active", isActive);
      $("playerPanel" + index).classList.toggle(
        "inactive",
        !auctionResolved && !isActive,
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
        isActive,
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
    $("auctionNumber").textContent = "#" + String(auctionNo).padStart(3, "0");
    $("characterName").textContent = current.name;
    $("characterUniverse").textContent = current.universe;
    $("currentBid").textContent = "$" + currentBid;
    $("highestBidder").textContent =
      leader === null ? "NO BIDS YET" : players[leader].name.toUpperCase();
    $("turnBanner").textContent = auctionResolved
      ? "AUCTION RESOLVED"
      : players[active].name.toUpperCase() + " — YOUR TURN";
    $("turnBanner").classList.toggle("gold", !auctionResolved && active === 1);
    // Never below the last bid + $1, never above the active player's cash.
    const min = minimumNextBid();
    const max = players[active].cash;
    bidAmount = Math.max(min, Math.min(bidAmount, max));
    $("nextBid").textContent = auctionResolved ? "—" : "$" + bidAmount;
    $("bidDown").disabled = auctionResolved || bidAmount <= min;
    $("bidUp").disabled = auctionResolved || bidAmount >= max;

    $("bidButton").disabled = auctionResolved || !canPlayerBid(active);
    $("passButton").disabled = auctionResolved;
    $("actionHint").textContent = auctionResolved
      ? "Press NEXT CHARACTER when you are both ready."
      : leader === null
        ? "Bid to take the lead, or pass to drop out of this character."
        : `Outbid with $${minimumNextBid()} or more, or pass and ${players[leader].name} wins for $${currentBid}.`;
    $("auctionStatus").textContent = auctionResolved
      ? "AUCTION RESOLVED"
      : "CHARACTER REVEALED";
    $("nextAuction").disabled = !auctionResolved || gameFinished;
    $("nextAuction").textContent =
      auctionResolved && shouldFinish()
        ? "SEE FINAL RESULTS ↗"
        : "NEXT CHARACTER ↗";
    renderPlayers();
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
    log(`${current.name} was skipped.`);
    renderAuction();
    openResult(
      "NO BIDS PLACED",
      "CHARACTER SKIPPED",
      `Neither player purchased ${current.name}. It will not be added to either team. The next character will be drawn automatically in 2 seconds.`,
    );
    resultTimer = window.setTimeout(advance, 2000);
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
    log(`${winner.name} won ${current.name} for $${price}.`);
    sound.play("win", 0.15);
    renderAuction();
    openResult(
      "CHARACTER ACQUIRED",
      current.name + " CLAIMED",
      `${winner.name} wins ${current.name} for $${price}. The auction will continue automatically in 2 seconds.`,
    );
    resultTimer = window.setTimeout(advance, 2000);
  }

  function finishGame() {
    if (gameFinished) return;
    gameFinished = true;
    renderAuction(); // reveals every power value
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
      ...players.map((player, index) => {
        const box = document.createElement("article");
        box.className = "final-player-card";
        box.dataset.winner =
          scoreOne === scoreTwo
            ? "draw"
            : (index === 0 ? scoreOne > scoreTwo : scoreTwo > scoreOne)
              ? "true"
              : "false";
        const name = document.createElement("small");
        name.textContent = `${player.name} · ${player.team.length}/${teamSize} CHARACTERS`;
        const power = document.createElement("b");
        power.textContent = `${teamPower(player)} POWER`;
        const cash = document.createElement("small");
        const spent = startingBudget - player.cash;
        cash.textContent = `$${spent} SPENT · $${player.cash} REMAINING`;
        const team = document.createElement("div");
        team.className = "final-character-grid";
        team.append(
          ...player.team.map((character) => {
            const card = document.createElement("div");
            card.className = "final-character";
            const image = portrait(character, "final-portrait");
            image.alt = character.name;
            const details = document.createElement("span");
            details.className = "final-character-details";
            const characterName = document.createElement("b");
            characterName.textContent = character.name;
            const characterPower = document.createElement("small");
            characterPower.textContent = `${character.power} POWER`;
            const characterPrice = document.createElement("small");
            characterPrice.textContent = `$${character.price} SPENT`;
            details.append(characterName, characterPower, characterPrice);
            card.append(image, details);
            return card;
          }),
        );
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
    bidAmount = 0;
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
    bidAmount = 0;
    sound.play("turn", 0.3);
    renderAuction();
  }

  function placeBid() {
    if (auctionResolved || !canPlayerBid(active)) return;
    currentBid = Math.max(
      minimumNextBid(),
      Math.min(bidAmount, players[active].cash),
    );
    bidAmount = 0;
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
    window.clearTimeout(resultTimer);
    resultTimer = undefined;
    $("resultOverlay").classList.remove("open");
    if (shouldFinish()) finishGame();
    else revealCharacter();
  }

  // The second click of a double-click must not act for the next player.
  const onClick = (id, handler) =>
    $(id).addEventListener("click", (event) => {
      if (event.detail <= 1) handler();
    });

  // Plain listeners, so quick repeated taps on - / + all count.
  const changeBid = (step) => {
    bidAmount += step;
    renderAuction();
  };
  $("bidDown").addEventListener("click", () => changeBid(-1));
  $("bidUp").addEventListener("click", () => changeBid(1));
  onClick("bidButton", placeBid);
  onClick("passButton", passCurrent);
  onClick("nextAuction", advance);
  onClick("resultContinue", advance);
  onClick("playAgain", resetGame);
  onClick("viewBoard", () => {
    window.clearTimeout(resultTimer);
    resultTimer = undefined;
    $("resultOverlay").classList.remove("open");
  });
  sound.bindToggle($("soundToggle"), toast);

  renderPlayers();
  revealCharacter();
})();
