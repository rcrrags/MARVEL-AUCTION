MARVEL AUCTION — FIXED PROJECT

START HERE
1. Extract the ZIP into a normal folder.
2. Open the folder in VS Code.
3. Recommended: run index.html with the VS Code Live Server extension.
4. Open the local URL provided by Live Server (usually http://127.0.0.1:5500).
5. Enter both player names, click READY for each player, then click ENTER THE AUCTION.
6. In the confirmation dialog, click START GAME. The game now saves the setup and navigates to auction.html.

IMPORTANT
- Always start from index.html. Do not open auction.html directly, because it requires the player setup saved by the lobby.
- This is a same-device, pass-and-play prototype. Both players use the same screen.
- Add characters in the list at the top of characters.js (name, power, universe, img).
- A skipped character never comes back in that game.
- Portraits go in images/characters/ (see the README.txt there). Until then a silhouette is shown.
- Game setup is stored in the browser's localStorage for the local site origin.

FIXES IN THIS VERSION
- Fixed the main launch bug: START GAME now navigates to auction.html after saving both player names and game settings.
- Added a second readiness validation before launch.
- Reworked turn eligibility and pass resolution so a player who passes cannot bid again in that character's auction.
- Removed turn handoff popups. The active player's panel glow and turn chip identify whose turn it is.
- Added safer handling for missing or invalid saved setup.

CHANGES IN THE LATEST UPDATE
- Players can no longer bid against themselves.
- NEXT CHARACTER works (use VIEW BOARD on the result popup first).
- PLAY AGAIN restarts with the same players without reloading the page.
- START GAME works again after using the browser's Back button.
- A double-click no longer acts for the next player.
- Removed the disabled +/- buttons and LET OPPONENT TAKE (same as PASS).
- Added the character roster, portraits with fallback, sound effects and animations.
