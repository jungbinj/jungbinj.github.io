---
order: 2
chapter: early
short: Pathfinding
title: Dijkstra and A* search on dynamic maps
summary: A comparison of Dijkstra's algorithm with two A* heuristics on a grid that changes during the search process.
when: August 2025
made: "2025-08"
who: Me
team_size: 1
tools: [Python, Pygame]
skills: [Python, Optimization, Simulation]
number: 52% fewer
finding: cells explored by A* than by Dijkstra
ref: f(n)
formula: "=g(n) + h(n)"
chart: pathfinding
---

Finding the shortest route across a map is an optimization problem with a guaranteed answer. The practical question is how much of the map must be explored to obtain it. I wrote a program that runs three searches on the same map, frame by frame, as the map changes.

## Algorithms

Both algorithms keep a priority queue of cells to visit and always take the most promising one. They differ only in how that priority is defined.

```python
# Dijkstra: cheapest so far
heapq.heappush(pq, (nd, nb))

# A*: cheapest so far, plus a guess at what remains
nf = ng + heuristic(nb, goal)
heapq.heappush(pq, (nf, nb))
```

Dijkstra ranks cells by distance travelled, so it expands evenly in all directions. A* adds an estimate of the distance left, so its search is directed toward the goal.

{% include figure.html chart="pathfinding" caption="One map from the program. Both searches find a path of 89 cells. Dijkstra explores 1,053 cells and A* explores 656." %}

## Heuristic admissibility

A* is only guaranteed to find the shortest path if its heuristic never overestimates the remaining distance. I compared two heuristics that satisfy this condition:

- **Manhattan:** steps across plus steps down. On a grid with no diagonal moves, this is exactly the distance with no walls.
- **Euclidean:** the straight line. It is never longer than Manhattan, so it is also admissible, but it gives a lower estimate.

A lower estimate provides weaker guidance, so the Euclidean version is expected to explore more cells for the same path. The results confirm this.

## Dynamic environment

The grid is 40 by 40, with walls on about 28% of cells. Every three frames, six random 3-by-3 patches flip: walls open and open cells close. All three searches then start again from scratch.

A flipped patch can seal off the goal, which would invalidate the comparison. After each change a breadth-first search checks that a route still exists, and if not, the whole change is undone:

```python
if not bfs_solvable(grid, START, GOAL):
    for x, y, old in toggled_points:
        grid[x][y] = old
```

## Results

Ten trials of 80 frames each:

| Search | Cells explored | Time per search | Path length |
|---|---|---|---|
| Dijkstra | 731 | 0.99 ms | 85.4 |
| A*, Euclidean | 521 | 0.84 ms | 85.4 |
| A*, Manhattan | 350 | 0.59 ms | 85.4 |

Path length is identical in every frame, as the theory promises. Cells explored is the fair measure, because time depends on the computer. A* also gains less in time than in cells, because each step also evaluates the heuristic.

## Effect of obstacle density

{% include figure.html chart="pathdensity" caption="Average cells explored at four points in a trial. The advantage of A* shrinks from 2.2 times to 1.6 times." %}

The advantage of A* fades as each trial goes on. This could be attributed to the changing map, but the changes also have a side effect. Most cells start open, so flipping a patch usually adds walls, and the map drifts from 29% walls to 43%. With more walls there are fewer open cells to explore, and the heuristic is less accurate.

The experiment therefore cannot separate the effect of change from the effect of density. A controlled design would hold the number of walls constant.

## Future work

Each search currently restarts from the beginning, even after a small change. Incremental algorithms such as D* Lite reuse earlier results and would be a useful addition to the comparison.
