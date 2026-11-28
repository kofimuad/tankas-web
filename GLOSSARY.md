# Tankas

Tankas is a platform for reporting environmental pollution, organising community cleanups, and rewarding the people who do the work. This glossary mirrors the API's domain language so UI copy, tickets, and code use the same words.

## Language

**User**:
A registered account on Tankas. The UI calls a user a **Warrior**.
_Avoid_: Account, member

**Warrior**:
The public identity of a **User** in leaderboards and profiles.
_Avoid_: Player, member

**Issue**:
A reported environmental problem at a location, with a photo and GPS coordinates, that **Volunteers** can adopt and clean.
_Avoid_: Report, task, ticket

**Reporter**:
The **User** who creates an **Issue**.
_Avoid_: Submitter, author

**Volunteer**:
A **User** who joins an **Issue**'s **Cleanup Group** and takes part in the cleanup.
_Avoid_: Participant, cleaner

**Cleanup Group**:
The set of **Volunteers** attached to one **Issue**. The first volunteer to join becomes the **Group Leader**.
_Avoid_: Team, squad

**Group Leader**:
The **Volunteer** who coordinates a **Cleanup Group** and submits its **Completion**.
_Avoid_: Owner, captain

**Completion**:
A **Group Leader**'s claim that an **Issue** has been cleaned, backed by after photos. It must pass **Verification** before points are shared.
_Avoid_: Resolution, closure

**Verification**:
The check, by AI or an administrator, that a **Completion** or **Collection** is genuine.
_Avoid_: Approval, moderation

**Collector**:
A **User** who hauls garbage from a resolved **Issue** to a **Destination**.
_Avoid_: Garbage man, driver

**Destination**:
A verified disposal or recycling site that receives a **Collection** and confirms delivery.
_Avoid_: Dump, facility

**Collection**:
One **Collector**'s delivery of garbage from an **Issue** to a **Destination**, measured in kilograms.
_Avoid_: Pickup, delivery

**Payment**:
Cash paid to a **Collector** for a verified **Collection**, at a fixed rate per kilogram.
_Avoid_: Payout, salary

**Pledge**:
A non-cash commitment — money, equipment, time, or other support — toward an **Issue**.
_Avoid_: Donation, sponsor

**Reward**:
A catalogue item — merch, airtime, or a voucher — that a **User** can claim with **Points**.
_Avoid_: Prize, gift

**Redemption**:
The act of exchanging **Points** for a **Reward**.
_Avoid_: Claim, purchase

**Points**:
The platform currency earned by reporting, cleaning, and collecting. Points drive tiers, badges, and leaderboards.
_Avoid_: Score, credits

**Activity**:
A ledger entry recording one **Points** award and what caused it.
_Avoid_: Transaction, event

**Badge**:
An achievement or tier marker attached to a **User** (Bronze, Silver, Gold, plus rotating achievement badges).
_Avoid_: Rank, medal

**Leaderboard**:
A ranking of **Warriors** by one metric — points, issues, collections, kilograms, or hours — within a location scope.
_Avoid_: Ranking table, scoreboard

**Community**:
The smallest location scope used to filter **Leaderboards**.
_Avoid_: Area, zone

**Region**:
The wider location scope above a **Community**.
_Avoid_: State, district
