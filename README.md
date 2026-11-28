# Orbits

A small solar system you can watch and poke. Click to drop a rock onto a circular orbit, speed time up, and watch energy and momentum.

![Orbits](docs/screenshots/system.png)

## Physics
`src/sim.js` integrates with velocity Verlet, which keeps energy steady over long runs. A small softening term avoids blow-ups at close range. Bodies closer than a set radius merge and keep mass and momentum. Circular speed is `sqrt(GM/r)` and the period follows Kepler's third law.

## Tests
Pull direction and symmetry, circular orbit radius, momentum conservation, energy drift, the period scaling by r to the 1.5, center of mass, merges and input purity.

## Run
```
npm test
npm start   # http://localhost:8811
```
