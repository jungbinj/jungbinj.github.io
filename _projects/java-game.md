---
order: 1
chapter: early
short: Java game
title: Object-oriented game design in Java
summary: A two-player simulation game built with Java Swing, with an analysis of its class design, collision logic and rules.
when: March to April 2025
made: "2025-03"
who: Me
team_size: 1
tools: [Java, Java Swing]
skills: [Software design]
number: 55 turns
finding: average game length, from simulating the rules
ref: Collision
formula: "=AND(ABS(x1-x2)<40, ABS(y1-y2)<40)"
chart: game
thumb: game-board
---

Two fighters start with 20 health each on a 400-by-400 board. Each second, both move to random positions. Contact with the bomb costs three health points, and contact between the fighters is resolved by comparing weapon strength. The first fighter to reach zero loses.

I built the game in Java to practice object-oriented design, with a focus on encapsulation and control of state.

## Class structure

| Class | Holds | Can change |
|---|---|---|
| `Mario` | Position, health, weapon | Its own health, through methods |
| `AppleBomb` | Position | Nothing after it is created |
| `GamePanel` | Both fighters and the bomb | The rules, the loop and the drawing |

Both fighters are objects of the same class with different names. Health is private, so the panel cannot modify it directly. Changes go through a method that enforces the lower limit:

```java
public void loseHealth(int points) {
    this.health -= points;
    if (this.health < 0) {
        this.health = 0;
    }
}
```

## Game loop

The game runs on its own thread, so the window stays responsive while the loop sleeps. Each second it updates, redraws and waits:

```java
public void update() {
    updateCharacter(mario);
    updateCharacter(luigi);
    checkCollision();
    checkAppleBomb();
    checkWinner();
}
```

The order matters. The winner check comes last, so damage from the same turn always counts before a winner is declared.

## Collision detection

{% include figure.html chart="game" caption="The board to scale. Two fighters touch when their corners are less than 40 pixels apart in both directions." %}

```java
if (Math.abs(mario.getX() - luigi.getX()) < 40
    && Math.abs(mario.getY() - luigi.getY()) < 40)
```

Each fighter is 40 pixels square, so this is exactly the test for two squares overlapping. It requires only two subtractions and no image comparison. The bomb uses the same threshold although it is drawn at 20 pixels, so its effective range is larger than its appearance.

## Analysis of the rules

Positions are drawn from −25 to 425 on a board that ends at 400, and being off the board costs one health. That is a 21% chance each turn: 1 − (401 ÷ 451)². Collisions happen in only about 3% of turns.

Simulating 20,000 games with these rules gives an average of 55 turns, close to a minute. Most damage comes from leaving the board, not from contact between the fighters, so weapon strength has little influence on the outcome.

## Known defect

`loseHealth` stops at zero, but the penalty for leaving the board does not use it. It subtracts directly:

```java
this.health -= 1;
```

The winner check asks whether health is *exactly* zero. After a collision takes someone to zero, the game restarts its loop before checking for a winner. If that fighter then jumps off the board, health becomes −1 and the game carries on. Calling `loseHealth(1)` instead would correct the defect. It demonstrates why all changes to a protected value should pass through a single method.
