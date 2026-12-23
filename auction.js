(() => {
  "use strict";

  const roster = [
    {name:"HULK", power:96, universe:"AVENGERS · EARTH-616", mark:"H", tint:"red"},
    {name:"THOR", power:95, universe:"ASGARD · AVENGERS", mark:"T", tint:"gold"},
    {name:"IRON MAN", power:88, universe:"AVENGERS · EARTH-616", mark:"I", tint:"red"},
    {name:"BLACK PANTHER", power:86, universe:"WAKANDA · AVENGERS", mark:"B", tint:"gold"},
    {name:"SPIDER-MAN", power:85, universe:"NEW YORK · EARTH-616", mark:"S", tint:"red"},
    {name:"CAPTAIN AMERICA", power:82, universe:"AVENGERS · EARTH-616", mark:"C", tint:"gold"},
    {name:"DOCTOR STRANGE", power:91, universe:"MYSTIC ARTS", mark:"D", tint:"gold"},
    {name:"SCARLET WITCH", power:93, universe:"AVENGERS · MYSTIC", mark:"W", tint:"red"},
    {name:"BLACK WIDOW", power:78, universe:"AVENGERS · EARTH-616", mark:"N", tint:"gold"},
    {name:"HAWKEYE", power:74, universe:"AVENGERS · EARTH-616", mark:"H", tint:"red"},
    {name:"ANT-MAN", power:72, universe:"AVENGERS · EARTH-616", mark:"A", tint:"gold"},
    {name:"VISION", power:89, universe:"AVENGERS · SYNTHETIC", mark:"V", tint:"red"}
  ];

  const $ = (id) => document.getElementById(id);
  let setup;
  try {
    setup = JSON.parse(localStorage.getItem("marvelAuctionSetup") || "null");
  } catch (error) {
    setup = null;
  }

  if (!setup || !String(setup.playerOne || "").trim() || !String(setup.playerTwo || "").trim()) {
    window.location.replace("index.html");
    return;
  }

  const startingBudget = Number.isFinite(Number(setup.startingBudget)) ? Number(setup.startingBudget) : 20;
  const teamSize = Number.isFinite(Number(setup.teamSize)) ? Number(setup.teamSize) : 6;
  const players = [
    {name:String(setup.playerOne).trim(), cash:startingBudget, team:[], passed:false},
    {name:String(setup.playerTwo).trim(), cash:startingBudget, team:[], passed:false}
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

  const toast = (message) => {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => $("toast").classList.remove("show"), 2200);
  };
  const teamPower = (player) => player.team.reduce((sum, character) => sum + character.power, 0);
  const minimumNextBid = () => currentBid === 0 ? 1 : currentBid + 1;
  const canPlayerBid = (index) => {
    const player = players[index];
    return !player.passed && player.team.length < teamSize && player.cash >= minimumNextBid();
  };

  function renderPlayers() {
    players.forEach((player, index) => {
      $("playerName" + index).textContent = player.name;
      $("cash" + index).textContent = "$" + player.cash;
      $("teamCount" + index).textContent = `${player.team.length} / ${teamSize}`;
      $("power" + index).textContent = teamPower(player);
      $("playerPanel" + index).classList.toggle("active", !auctionResolved && active === index);
      $("turnChip" + index).textContent = player.passed ? "PASSED" : player.team.length >= teamSize ? "TEAM FULL" : (!auctionResolved && active === index) ? "YOUR TURN" : "WAITING";
      $("turnChip" + index).classList.toggle("active", !auctionResolved && active === index);
      $("teamSlots" + index).innerHTML = Array.from({length:teamSize}, (_, slot) => {
        const character = player.team[slot];
        return character
          ? `<div class="team-slot filled" title="${character.name}">${character.name}<small>$${character.price}</small></div>`
          : `<div class="team-slot">${String(slot + 1).padStart(2, "0")}</div>`;
      }).join("");
    });
    const count = players[0].team.length + players[1].team.length;
    $("collectionProgress").textContent = `${count} / ${teamSize * 2}`;
    $("collectionBar").style.width = `${count / (teamSize * 2) * 100}%`;
  }

  function log(message) {
    const entry = document.createElement("p");
    entry.textContent = message;
    $("activityLog").prepend(entry);
    while ($("activityLog").children.length > 5) $("activityLog").lastElementChild.remove();
  }

  function renderAuction() {
    if (!current) return;
    $("roundLabel").textContent = `AUCTION ${String(auctionNo).padStart(2, "0")}`;
    $("auctionNumber").textContent = "#" + String(auctionNo).padStart(3, "0");
    $("characterName").textContent = current.name;
    $("characterPower").textContent = current.power;
    $("characterUniverse").textContent = current.universe;
    $("characterMonogram").textContent = current.mark;
    $("characterArt").classList.toggle("gold-art", current.tint === "gold");
    $("currentBid").textContent = "$" + currentBid;
    $("highestBidder").textContent = leader === null ? "NO BIDS YET" : players[leader].name.toUpperCase();
    $("turnBanner").textContent = players[active].name.toUpperCase() + " — YOUR TURN";
    $("turnBanner").classList.toggle("gold", active === 1);
    $("nextBid").textContent = "$" + minimumNextBid();

    const eligible = !auctionResolved && canPlayerBid(active);
    $("bidButton").disabled = !eligible;
    $("passButton").disabled = auctionResolved || players[active].passed;
    $("letTakeButton").disabled = auctionResolved || players[active].passed;
    $("increaseBid").disabled = true;
    $("decreaseBid").disabled = true;
    $("actionHint").textContent = eligible
      ? "Place the next bid to raise the price, or pass to leave this character auction."
      : players[active].team.length >= teamSize
        ? "Your team is complete. The other player can continue bidding."
        : players[active].cash < minimumNextBid()
          ? "Not enough budget to make the next bid. Pass or let the other player take this character."
          : "You have passed this character auction.";
    $("auctionStatus").textContent = auctionResolved ? "AUCTION RESOLVED" : "CHARACTER REVEALED";
    renderPlayers();
  }

  function nextEligible(fromIndex) {
    for (let offset = 1; offset <= players.length; offset++) {
      const index = (fromIndex + offset) % players.length;
      if (canPlayerBid(index)) return index;
    }
    return null;
  }

  function openResult(kicker, title, message, buttonLabel) {
    $("resultKicker").textContent = kicker;
    $("resultTitle").textContent = title;
    $("resultText").textContent = message;
    $("resultContinue").textContent = buttonLabel;
    $("resultOverlay").classList.add("open");
    $("nextAuction").disabled = true;
  }

  function skipCharacter() {
    auctionResolved = true;
    openResult("NO BIDS PLACED", "CHARACTER SKIPPED", `Neither player purchased ${current.name}. It will not be added to either team.`, "DRAW NEXT CHARACTER");
    renderAuction();
  }

  function resolveAuction(winnerIndex) {
    if (auctionResolved) return;
    if (leader === null) {
      skipCharacter();
      return;
    }
    auctionResolved = true;
    const price = currentBid;
    const winner = players[winnerIndex];
    winner.cash -= price;
    winner.team.push({...current, price});
    openResult("CHARACTER ACQUIRED", current.name + " CLAIMED", `${winner.name} wins ${current.name} for $${price}. ${current.power} power added to their team.`, "CONTINUE AUCTION");
    log(`${winner.name} won ${current.name} for $${price}.`);
    renderAuction();
  }

  function finishGame() {
    gameFinished = true;
    const scoreOne = teamPower(players[0]);
    const scoreTwo = teamPower(players[1]);
    $("winnerTitle").textContent = scoreOne === scoreTwo ? "IT'S A DRAW" : scoreOne > scoreTwo ? players[0].name.toUpperCase() + " WINS" : players[1].name.toUpperCase() + " WINS";
    $("winnerText").textContent = "The auction is over. Final team power determines the winner; remaining budget does not break a tie.";
    $("finalScores").innerHTML = players.map((player) => `<div><small>${player.name} · ${player.team.length}/${teamSize} CHARACTERS</small><b>${teamPower(player)} POWER</b><small>$${player.cash} REMAINING</small></div>`).join("");
    $("gameOverOverlay").classList.add("open");
  }

  function shouldFinish() {
    return players.every((player) => player.team.length >= teamSize) || available.length === 0 || !players.some((player) => player.team.length < teamSize && player.cash >= 1);
  }

  function revealCharacter() {
    if (gameFinished) return;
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
    players.forEach((player) => { player.passed = false; });
    active = openingPlayer;
    openingPlayer = 1 - openingPlayer;
    if (!canPlayerBid(active)) active = 1 - active;
    log(`Auction ${auctionNo}: ${current.name} revealed. ${players[active].name} opens.`);
    renderAuction();
  }

  function passCurrent() {
    if (auctionResolved || players[active].passed) return;
    const passingIndex = active;
    players[passingIndex].passed = true;
    log(`${players[passingIndex].name} passed on ${current.name}.`);

    // A pass after the opponent has placed a bid ends the auction in that bidder's favour.
    if (leader !== null && leader !== passingIndex) {
      resolveAuction(leader);
      return;
    }

    const next = nextEligible(passingIndex);
    if (next === null) {
      if (leader !== null) resolveAuction(leader);
      else skipCharacter();
      return;
    }
    active = next;
    renderAuction();
  }

  $("bidButton").addEventListener("click", () => {
    if (auctionResolved || !canPlayerBid(active)) return;
    const amount = minimumNextBid();
    if (amount > players[active].cash) {
      toast("You cannot bid above your remaining budget.");
      return;
    }
    currentBid = amount;
    leader = active;
    log(`${players[active].name} bid $${amount} on ${current.name}.`);
    const next = nextEligible(active);
    if (next === null) {
      resolveAuction(active);
      return;
    }
    active = next;
    renderAuction();
  });

  $("passButton").addEventListener("click", passCurrent);
  $("letTakeButton").addEventListener("click", passCurrent);
  $("increaseBid").addEventListener("click", () => toast("Bids increase by exactly $1."));
  $("decreaseBid").addEventListener("click", () => {});
  $("nextAuction").addEventListener("click", revealCharacter);
  $("resultContinue").addEventListener("click", () => {
    $("resultOverlay").classList.remove("open");
    if (shouldFinish()) finishGame();
    else revealCharacter();
  });
  $("exitGame").addEventListener("click", () => {
    if (window.confirm("Exit this game and return to the lobby? Current progress will be lost.")) window.location.href = "index.html";
  });
  $("playAgain").addEventListener("click", () => { window.location.href = "index.html"; });

  renderPlayers();
  revealCharacter();
})();
