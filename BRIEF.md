# BRIEF — NIGHT SIGNAL

## Murder board

Every seed is judged as a product, not as a three-minute performance.

1. **Two-Key Machine — kill the product, keep one mechanic.** Simultaneous input without a recurring reason is a handshake wearing industrial design.
2. **Possession — kill.** It is an agent-permissions screen inside a dollhouse; the spatial metaphor is memorable, the job is not.
3. **Crew — kill.** “Cut the cameras” is a theatrical tool call, and a heist skin cannot hide the absence of a game system.
4. **Self-trial — kill the clone.** A synthetic version of the user is prompt cosplay; only an evidence-bound opposing chair is worth salvaging.
5. **Last Witness — salvage.** Reconstructing a vanished public object can produce a durable museum piece, but “the agent fetched fragments” is not the product.
6. **Living table — kill.** Meeting notes plus signatures plus moral language is still document workflow.
7. **Split body — kill.** It is a visual metaphor with no reason to return, improve, pay, or care.
8. **Portrait that paints you back — kill.** The output is prompt art and the core interaction is a stop button.
9. **Radio hut — salvage and rebuild completely.** A radio is a real instrument; the idea survives only when the human and agent have different senses and neither can operate it alone.
10. **“Something weirder” — kill as a brief.** Weirdness is seasoning, not a user, object, loop, or market.

## Three survivors

### 1. NIGHT SIGNAL

- **The object:** A working browser radio: tuning wheel, relays, signal meter, speaker, log tape, and one red transmit key.
- **The dinner story:** “I heard a voice inside the static, the AI saw a checksum I could not see, and I had to hold the frequency steady while it rerouted the receiver. Neither of us could solve the broadcast alone.”
- **Why it exists without WebMCP:** It is a one-player co-op game for people who want the tension of asymmetric co-op without scheduling another person. WebMCP is its first body, not its reason to live.
- **Why people return and pay:** A free daily signal builds ritual; paid seasons deliver handcrafted transmissions, new receiver modules, and a continuing mystery. The customer is a puzzle-game player, not an enterprise buyer.
- **The 30-second demo:** Static. The player turns a heavy dial and hears three bells under a broken voice. The agent scans the band and finds a drifting carrier. The player holds the carrier in a narrow green arc; a relay physically snaps across the console when the agent bridges it. The voice clears. The player—not the model—hits **TRANSMIT**.
- **Why WebMCP is the spine:** The page gives the agent the other half of the instrument through stateful tools. Tool preconditions depend on what the human is doing on the live console. Remove those tools and there is no second operator, no relay action, and no game.
- **What the model may not do:** Hear the human-only transmission, invent clues, alter the authored state machine, inspect the answer, spend power it does not have, or press **TRANSMIT**.

### 2. REMAINS

- **The object:** A lit conservation table where a person reconstructs one vanished public object from authenticated fragments.
- **The dinner story:** “We rebuilt a demolished pavilion from photographs, permits, shadows, and witness audio. The AI could locate possible joins, but it had to cite every fragment and I decided what belonged.”
- **Why it exists without WebMCP:** It is an interactive digital-museum format: restoration as something visitors do, not a placard they read.
- **Why people return and pay:** Museums and educators sponsor collections; visitors return for a weekly object and publish their reconstruction with an evidence trail.
- **The 30-second demo:** The player rotates a torn facade photograph over a blueprint. The agent queries the fragment catalog, pins two dated records to the same beam, and the table reveals a possible joint. The player rejects the fit because the shadow points the wrong way; the model records the contradiction instead of filling the gap.
- **Why WebMCP is the spine:** The agent owns the catalog instruments while the human owns the visual assembly surface. A valid join requires both a tool-produced evidence link and a human placement.
- **What the model may not do:** Generate a missing fragment, silently restore an image, convert likelihood into fact, or publish a reconstruction without unresolved gaps.

**Why it loses:** Archive rights, source quality, and curatorial labor dominate the first week. A thin collection would make a serious idea look like a demo.

### 3. THE OTHER CHAIR

- **The object:** A two-sided evidence table for rehearsing one consequential decision against the strongest case the user has not answered.
- **The dinner story:** “The AI was not my clone or adviser. It could only attack claims I had placed on the table, and it had to concede when its objection had no admitted evidence.”
- **Why it exists without WebMCP:** People need adversarial rehearsal before negotiations, launches, and irreversible choices; the useful artifact is a map of which claims survived.
- **Why people return and pay:** Individuals buy private sessions; teams pay for reusable decision records and facilitated rooms.
- **The 30-second demo:** The user places “Demand will grow” on the table. The agent challenges it with a pinned assumption, the user supplies a counterexample, and the claim visibly weakens. The final board shows what held, what failed, and what remains unknown.
- **Why WebMCP is the spine:** The agent can act only through opposition-side tools such as `challenge_claim`, `request_evidence`, and `concede_point`; the human alone controls the thesis and verdict.
- **What the model may not do:** Add outside facts, impersonate the user, recommend the decision, or turn uncertainty into consensus.

**Why it loses:** Even with strong constraints, the value still hides inside generated prose. It is one bad landing-page rewrite away from “AI decision coach.”

---

# The pick: NIGHT SIGNAL

> **NIGHT SIGNAL is a one-player co-op radio game: you tune an impossible broadcast by ear while an AI partner operates the circuits you cannot touch, and neither of you can finish a transmission alone.**

## The world

At 00:07, a dead relay station returns to the band for seven minutes.

The player is the night operator at a fictional coastal receiver. Each episode is one complete transmission: a voice inside interference, a machine burst carrying a second meaning, a failing receiver, and one response that must be assembled before the carrier disappears.

This is not a chatbot with scenery. The radio is the product. It emits authored audio, obeys a deterministic electrical state machine, remembers every relay and tuning change, and can fail. The model is the second pair of hands inside that machine.

The tone is intimate, eerie, and precise—not apocalyptic. No real emergency frequencies, real people, private histories, medical peril, or borrowed tragedy. The launch episode, **Signal 001: Three Bells**, is wholly fictional and safe to show in public.

## The user

The first user loves escape rooms, audio fiction, *Keep Talking and Nobody Explodes*-style asymmetry, daily puzzles, and tactile browser experiments. They want co-op tension at midnight without finding another player or joining a lobby.

They do not arrive to learn MCP. They arrive because a beautiful radio is already hissing and the dial is waiting.

The commercial loop is direct:

- The first authored signal is free.
- A short deterministic **Daily Drift** gives players a fresh tuning-and-routing score each day.
- Paid seasons contain six handcrafted transmissions with one larger mystery.
- A completed run prints a shareable signal card showing frequency, elapsed time, power left, evidence found, and ending—never a chat transcript.

## The core loop

1. **Find the carrier.** The human sweeps the tuning wheel by ear. The agent scans ranges through the receiver tools. Audio gives the human cadence, words, direction, and timbre; telemetry gives the agent drift, modulation, checksums, and relay faults.
2. **Exchange partial truths.** The human reports what was heard. The agent pins only machine evidence returned by tools. Each side has necessary information and neither has the solution.
3. **Operate under a power budget.** Scans, decodes, and relay changes consume charge. Waste is visible as the console dims and the signal degrades.
4. **Couple.** At two-key moments, the human must hold the carrier inside a narrow band while the agent bridges the correct circuit before a capacitor drains. The tool succeeds only against the human’s live page state.
5. **Build the response.** The shared log contains evidence IDs, contradictions, and decoded tokens—not model-authored lore. The engine enables response components only when their prerequisites are real.
6. **Transmit.** The model can explain the evidence. Only the human can lift the guard and press the red key. The deterministic episode engine resolves the ending.
7. **Receive the artifact.** A small thermal-printer animation produces the signal card and unlocks the next frequency.

Failure is authored, fast, and replayable. Dead batteries, a missed carrier, or a wrong transmission produce distinct endings rather than a generic error screen.

## The visual and sonic object

One full-screen instrument. No dashboard, cards, sidebar, chat pane, agent avatar, permission modal, or glowing AI orb.

The console is matte black Bakelite, oxidized brass, amber glass, and paper tape. It has one dominant tuning wheel, a horizontal frequency scale, a warm signal eye, six physical relays, a speaker grille, and the guarded transmit key. Every control works. Nothing exists merely to decorate a screenshot.

Agent actions appear as consequences in the object:

- a relay snaps and stays in its new position;
- a lamp browns as charge falls;
- the waveform tightens when a carrier stabilizes;
- decoded machine marks strike onto the paper log;
- the audio moves from broad static to a centered voice.

There are no “tool called successfully” toasts. The clack, light, needle, and changed sound are the acknowledgement.

Audio is authored and central. An accessibility mode translates nonverbal acoustic distinctions into timed light and vibration patterns without printing the answer as text. Reduced-motion mode keeps all state legible.

## The WebMCP instrument

The page registers six narrow, stateful tools. They are controls, not CRUD endpoints.

### `scan_band`

`scan_band({ startKhz, endKhz, resolution })`

Returns signal IDs, peak strength, and coarse drift inside a bounded range. It consumes charge. Repeating an identical scan returns the same state revision rather than charging twice.

### `inspect_carrier`

`inspect_carrier({ signalId })`

Returns machine-readable modulation, drift direction, fault flags, and a checksum fragment. It never returns the audio transcript or narrative answer.

### `route_relay`

`route_relay({ source, destination })`

Moves one physical relay on the shared console. Routes are validated by the episode state machine. Dangerous or impossible routes fail in-world with a fuse response, not a fabricated success.

### `decode_burst`

`decode_burst({ signalId, evidenceIds })`

Produces an authored token only when the submitted evidence IDs satisfy the clue graph and the receiver is tuned correctly. The model cannot ask for “the decoded answer.”

### `pin_evidence`

`pin_evidence({ evidenceIds, claim })`

Adds a claim to the paper log with its supporting IDs. Unsupported claims are visibly stamped **UNFOUNDED** and cannot unlock progression.

### `bridge_circuit`

`bridge_circuit({ relayId })`

Energizes the agent’s half of a circuit for a short, latency-tolerant window. It completes only if the human is simultaneously holding the correct carrier and latches the matching control. This is the signature shot.

Every mutation carries a session revision, explicit preconditions, bounded values, and an idempotency key. The server owns episode truth. The model receives affordances and evidence, never a write-anything escape hatch.

Remove WebMCP from the challenge build and the agent loses its hands: no scans, no relay motion, no decoding, no bridge, no second operator. The page becomes an inert half-radio. That is load-bearing.

If the protocol vanished after launch, the same instrument could accept a native model-tool adapter or a remote human operator. The game, audience, authored episodes, and business remain intact.

## What the model is

The model is a constrained operator with useful judgment between deterministic rails.

It may decide which range to scan, connect machine evidence, propose a relay route, explain a contradiction, and coordinate timing with the human.

It may not:

- generate or rewrite the episode;
- invent a signal, clue, evidence ID, tool result, or success;
- retrieve the human-only audio transcript;
- inspect hidden solution state;
- bypass charge, tuning, relay, or timing preconditions;
- mutate the console except through the six registered tools;
- press **TRANSMIT** or choose the ending.

The engine decides what is true. The human decides what to send.

## Non-goals

- No general-purpose assistant.
- No prompt box inside the product.
- No agent dashboard or MCP inspector.
- No approvals, forms, tasks, shopping, travel, restaurant, admin, or workflow automation.
- No generated infinite story sludge.
- No user-generated campaign editor.
- No marketplace, social network, lobby, guild, inventory, or 3D world.
- No claim that this is a real radio, safety device, or emergency service.
- No architectural exposition in the opening minute.

## Why this beats 2,000 form-fillers

Most entries will let a model operate a website the human could already operate. NIGHT SIGNAL gives the model a different body.

The human has the ear, judgment, and final key. The agent has the spectrum instruments, machine evidence, and internal relays. Their actions meet in one live state. The WebMCP call is not the demo payoff; the payoff is a voice suddenly emerging from static because two operators coordinated.

It has a retellable image: **a person holding a tuning wheel steady while an invisible partner snaps the last relay into place.**

It also reads instantly with every OpenAI mark removed. “A co-op game for nights when nobody else is online” is a product. “A showcase of browser tools” is not.

## The 30-second submission cut

- **0–04 seconds:** Cold open on static and the sentence: “This radio needs two operators. You are one.”
- **04–10 seconds:** The human tunes by ear and catches three bells beneath a voice.
- **10–16 seconds:** The agent scans; the console needle jumps and paper telemetry prints.
- **16–24 seconds:** The human holds the carrier while the agent calls `bridge_circuit`; the relay slams across and the voice becomes clear.
- **24–28 seconds:** Evidence lights the response key. The human presses **TRANSMIT**.
- **28–30 seconds:** Thermal card: **SIGNAL RECEIVED — BOTH OPERATORS PRESENT.**

Only after that shot does the video explain WebMCP.

## The seven-day ship

Ship one small, complete game—not a platform pretending to be a roadmap.

### The complete launch object

- One polished eight-minute episode: **Signal 001: Three Bells**.
- One console, one room, six agent tools, three puzzle phases, and multiple authored failure endings.
- An embedded calibration that teaches the human controls and proves the agent can reach every tool before the timer starts.
- Seven deterministic Daily Drift boards built from a tested puzzle grammar, providing a return loop without generated narrative.
- Local progress, instant reset, a shareable result card, and no account or billing work.
- A clear unsupported-browser gate and a short solo calibration—not a fake degraded version of the game.
- A public hosted build, a clean public repository, and a sub-three-minute video that opens on the coupled action.

### Build order

1. Freeze the episode clue graph, power economy, relay truth table, and all endings.
2. Build the deterministic session engine and test every valid and invalid transition without a model.
3. Build the one instrument and authored audio against that engine.
4. Register the six tools with narrow schemas, revisions, idempotency, and in-world failures.
5. Add the coupling window, calibration, reset, unsupported-browser state, and result card.
6. Run full sessions with a naive human and the actual browser agent; cut any clue that requires author explanation.
7. Spend the remaining polish budget on sound, physical response, readable state, deployment reliability, repository instructions, and the video.

### Definition of finished

A first-time player can open the site, calibrate both operators, complete or fail the whole episode, understand why, replay it, and share the result without the maker speaking. Every visible control works. Every tool has an in-world consequence. Every ending is authored. There are no “coming soon” controls.

## Risks and hard answers

### Model latency could ruin simultaneous play

The capacitor window begins when `bridge_circuit` returns, not when the model starts thinking. It stays open long enough for a human reaction but visibly drains. The tension is real; network delay is not punished.

### Model variance could soft-lock the episode

Tool values are enumerable, actions are reversible until transmission, duplicate calls are idempotent, and calibration exercises every capability. The game engine—not model prose—unlocks phases. A phase reset restores a known revision without restarting the story.

### The agent may see information intended for the human

Human clues live in authored audio, not page text, tool descriptions, or tool results. Solution state stays server-side. Machine tools expose only the fragments needed for the agent’s role.

### It could still look like a tool-call demo

Never lead with ChatGPT, schemas, a tool log, or narration. Lead with the radio changing under two operators. If the console is not compelling with the host chrome cropped out, the build is not done.

### One episode could feel like a prototype

The episode has a beginning, escalation, ending, failure paths, replay, and a daily mode. It is sold as a short game, not as an empty “platform for future stories.” A season is expansion, not completion debt.

### Audio creates an accessibility wall

Calibration offers audio, timed-light, and vibration-pattern modes. The clue graph tests distinctions, not hearing ability. All physical state also has text labels and reduced-motion behavior.

### Handcrafted content is expensive

Good. Scarcity is part of the product. Seasons are short, authored, and paid. Deterministic Daily Drift provides repetition without asking a model to manufacture meaning.

### WebMCP support is early

The challenge build treats capability detection as a front door, not an error. The product’s state engine and tool contract are protocol-independent, so a native partner or remote-human adapter can replace WebMCP without replacing the game.

## God-tier bar

**Pass.**

On Product Hunt with no OpenAI logo, the launch line is:

> **A one-player co-op radio mystery. You hear the signal. Your invisible partner controls the machine.**

The hero media is a hand holding the frequency while a relay moves by itself. The first signal is playable immediately. People come for the object, tension, sound, and story; AI merely explains why the second operator is always available.

Build NIGHT SIGNAL. Nothing else in this brief gets the week.
