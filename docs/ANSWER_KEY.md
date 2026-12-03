# ANSWER KEY — Cyber World: Operation System Override

> ⚠ Spoilers. This file is for teachers and the development team.

## Full walkthrough

1. **Lobby:** take the **PATCH CABLE** from the maintenance crate (you will need it in L4).
2. **L1 Decryption Lab:** fix the terminal (Challenge 1) → open the desk drawer → **BLUE KEYCARD**.
3. **L2 Comms Room:** open the wall locker with the passkey **729415** → **FUSE** → use the fuse on the radio console → Challenge 2 → **GREEN KEYCARD**.
4. **L3 Archive:** open the cabinet with the coordinate **3124** → read the manual (Challenge 3) → **RED KEYCARD**.
5. **L4 Patch Bay:** use the patch cable on the **VIDEO IN** port → Challenge 4 → **CORE ACCESS CHIP**.
6. **Core:** Admin Terminal → enter the four clues → the EXIT door opens.

## Final code

| # | Clue | Answer |
|---|---|---|
| 1 | Passkey | `729415` |
| 2 | Coordinate | `3-1-2-4` |
| 3 | Location | `ZONE C` (also accepts `C`) |
| 4 | Symbols | `▲ ◆ ●` |

---

## Challenge 1: The Decryption Key (Grammar Detective)

> In 2045, Neo-Valley never sleeps. Every night, the hackers return to **their**⁷ secret base under the old subway. The main server recognized **its**² owner instantly and opened the gates. The security drones lost **their**⁹ signal near the tower. Deep inside the building, the server hums **loudly**⁴ all night, and its cooling fans sound **noisy**¹. Even so, the new android at the gate looks **calm**⁵.

| # | Options | Answer | Digit | Category | Explanation |
|---|---|---|---|---|---|
| 1 | there / their / they're | **their** | 7 | Possessive | The base belongs to the hackers. *There* = place; *they're* = they are. |
| 2 | it's / its / their | **its** | 2 | Possessive | *Its* is the possessive of *it*. *It's* = it is. |
| 3 | its / their / his | **their** | 9 | Pronoun reference | The antecedent *drones* is plural, so the pronoun is plural. |
| 4 | loud / loudly / loudness | **loudly** | 4 | Adverb | *Hums* is an action verb, so an adverb describes it. |
| 5 | noisily / noisy / noise | **noisy** | 1 | Linking verb + adjective | *Sound* works as a linking verb here, so it takes an adjective. |
| 6 | calmly / calm / calmness | **calm** | 5 | Linking verb + adjective | *Look* (= seem) is a linking verb, so it takes an adjective. |

**Passkey: 7 2 9 4 1 5**

---

## Challenge 2: The Surveillance Log (Listening Mystery)

**Script (read by the robotic voice):**

> Security log. Officer Vega, Sector Seven. This message explains the night-time lockdown procedure for the server facility. First, every visitor must scan their ID badge at the main gate. After that, the guard on duty seals the cooling tunnel. Then, the biometric doors in the server hall are locked. Finally, the backup power grid is switched on, so the core stays online even if the city loses electricity. Remember: never skip a step. End of log.

**Question 1 (Topic):** What is the main purpose of this audio log?
→ **B) To explain the night-time lockdown procedure.** The purpose is stated at the beginning ("This message explains…"). The cooling tunnel and the power grid are only supporting details, so options C and D are traps.

**Question 2 (Order):** the steps are labeled:

| Label | Step |
|---|---|
| 1 | Seal the cooling tunnel |
| 2 | Lock the biometric doors |
| 3 | Scan the ID badge at the main gate |
| 4 | Switch on the backup power grid |

Order in the audio: *First* (3) → *After that* (1) → *Then* (2) → *Finally* (4).

**Coordinate: 3-1-2-4**

---

## Challenge 3: Data Mining (Reading, *Where* questions)

**Technical manual:**

> FACILITY MANUAL — SECTION 4: LAYOUT. The data center is divided into three zones. Zone A, located directly behind the reception desk, contains the visitor terminals. The primary servers are housed in Zone B, which occupies the entire second floor. The cooling units are located in the basement, next to the water tanks. Although most people expect it to be near the servers, the backup generator is actually installed on the roof, beneath the solar panels. Technicians who need the manual override switch can find it in Zone C, behind the red coolant panel at the end of the east corridor. Zone C is restricted: only staff with a level-5 badge may enter.

| Question | Answer | Why |
|---|---|---|
| Where is the backup generator located? | **On the roof, beneath the solar panels** | Trap sentence: "Although most people expect it to be near the servers…" The real location comes after "actually". |
| Where are the primary servers housed? | **In Zone B, on the second floor** | "The primary servers are housed in Zone B, which occupies the entire second floor." |
| Where can the technicians find the manual override switch? | **In Zone C, behind the red coolant panel** | "…can find it in Zone C, behind the red coolant panel…" |

**Location clue: ZONE C**

---

## Challenge 4: Patching the Code (Edit Written Expression)

| # | Sentence (error in bold) | Correction | Error type | Symbol |
|---|---|---|---|---|
| 1 | The systems **has** been running for three days straight without a single break. | **have** | Subject–verb agreement: *systems* is plural. | ▲ |
| 2 | The virus spread **rapid** through the network because nobody had updated the firewall. | **rapidly** | Word form: a verb is modified by an adverb. | ◆ |
| 3 | The analysts are very interested **on** finding the source of the attack. | **in** | Preposition: *interested in* + noun / -ing. | ● |

**Symbols: ▲ ◆ ●**

---

## Rank at the end

| Rank | Condition |
|---|---|
| ELITE HACKER | 0 hints and under 20 minutes |
| SENIOR ANALYST | ≤ 3 hints and under 35 minutes |
| JUNIOR ANALYST | ≤ 8 hints |
| INTERN (BUT YOU ESCAPED!) | anything else |
