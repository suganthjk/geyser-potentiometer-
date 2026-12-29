# Geyser Potentiometer

A lightweight browser-based game starter with a responsive geothermal basin
scene, a shared potentiometer power bus for two motor stations, and a
request-animation-frame game loop. The steam potentiometer sets the available
voltage, a balance control splits it between the motors, and a central gauge
shows safe, warning, and critical chamber pressure levels. Powered motors
drain the voltage reserve; stopping both motors recharges it. The circulation
pump raises pressure while the vent regulator relieves it.

## Run

Open `index.html` in a modern browser. Set the potentiometer output, adjust the
Motor 01 / Motor 02 voltage split, and toggle each motor independently. Balance
the pump and vent to manage pressure, and stop both motors to recharge the
reserve. Add game state updates in `game.js` and draw the scene in its
`render()` function.