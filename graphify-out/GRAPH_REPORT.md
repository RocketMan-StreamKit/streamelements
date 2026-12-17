# Graph Report - streamelements  (2026-09-01)

## Corpus Check
- Corpus is ~6,653 words - fits in a single context window. You may not need a graph.

## Summary
- 65 nodes · 65 edges · 10 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 7 edges
2. `permissions` - 6 edges
3. `connect()` - 4 edges
4. `pushDonation()` - 4 edges
5. `scripts` - 3 edges
6. `handleDonation()` - 3 edges
7. `handleActivityTip()` - 3 edges
8. `exclude` - 3 edges
9. `esbuild` - 2 edges
10. `@rocketman-streamkit/types` - 2 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.18
Nodes (10): app_version, author, description, en, ru, uk, icon, id (+2 more)

### Community 1 - "Community 1"
Cohesion: 0.22
Nodes (9): ES2020, @rocketman-streamkit/types/addon.d.ts, compilerOptions, lib, noEmit, skipLibCheck, strict, target (+1 more)

### Community 2 - "Community 2"
Cohesion: 0.25
Nodes (7): description, name, private, scripts, build, typecheck, version

### Community 3 - "Community 3"
Cohesion: 0.46
Nodes (6): connect(), getUserId(), handleActivityTip(), handleDonation(), pushDonation(), scheduleReconnect()

### Community 4 - "Community 4"
Cohesion: 0.29
Nodes (7): devDependencies, esbuild, @rocketman-streamkit/types, typescript, esbuild, @rocketman-streamkit/types, typescript

### Community 5 - "Community 5"
Cohesion: 0.33
Nodes (6): permissions, DASHBOARD_EVENTS, NETWORK_REQUEST, NETWORK_WEBSOCKET, NOTIFY, STATUS

### Community 6 - "Community 6"
Cohesion: 0.33
Nodes (5): dist, node_modules, ./src/**/*.ts, exclude, include

### Community 7 - "Community 7"
Cohesion: 0.40
Nodes (4): dist, manifest, root, src

### Community 8 - "Community 8"
Cohesion: 0.50
Nodes (4): name, en, ru, uk

## Knowledge Gaps
- **39 isolated node(s):** `id`, `en`, `ru`, `uk`, `en` (+34 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 41 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `permissions` connect `Community 5` to `Community 0`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Why does `compilerOptions` connect `Community 1` to `Community 6`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Community 4` to `Community 2`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `id`, `en`, `ru` to the rest of the system?**
  _39 weakly-connected nodes found - possible documentation gaps or missing edges._