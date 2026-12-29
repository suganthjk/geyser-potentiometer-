# Geyser Potentiometer

A lightweight browser-based game starter with a responsive geothermal basin
scene, a shared potentiometer power bus for two motor stations, and a
request-animation-frame game loop. The steam potentiometer sets the available
voltage, a balance control splits it between the motors, and a central gauge
shows safe, warning, and critical chamber pressure levels.

## Run

Open `index.html` in a modern browser. Set the potentiometer output, adjust the
Motor 01 / Motor 02 voltage split, and toggle each motor independently. Add
game state updates in `game.js` and draw the scene in its `render()` function.