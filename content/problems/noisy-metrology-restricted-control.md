---
title: Heisenberg-limited noisy quantum metrology without noiseless ancillas or full error correction
question: >-
  For a noisy quantum sensor whose Hamiltonian depends on an unknown parameter $\omega$, what are the exact necessary
  and sufficient conditions for achieving Heisenberg-limited precision ($O(T^{-1})$) under restricted controls — without
  noiseless ancilla qubits or full quantum error correction (for example, using only ancilla-free unitary control,
  dynamical decoupling, or measurement with classical feed-forward)?
status: partial
topics: [quantum-sensing, error-correction, open-system-control, feedback-control]
posed_by:
  - key: zhou2018heisenberg
    where: Main result and Discussion (Nat. Commun. 9, 78). Establishes the Hamiltonian-not-in-Lindblad-span (HNLS)
      condition as necessary and sufficient for Heisenberg scaling *given noiseless ancillas and fast QEC*, and asks
      when ancilla-free or simpler control strategies suffice.
  - key: zhou2024restricted
    where: Discussion (Phys. Rev. Lett. 133, 170801). Proves that Heisenberg scaling is impossible for noisy single-qubit
      channels under unitary, CPTP, or bounded-ancilla controls without QEC, and leaves open the exact metrological
      limits of ancilla-free measurement with classical feed-forward and of general bounded-ancilla multi-level probes.
  - key: liu2025ancillafree
    where: Main results and Discussion (Phys. Rev. Lett. 135, 140801). Derives sufficient conditions for ancilla-free
      Heisenberg-limited sensing in probe dimension $d \ge 3$ using identical interleaved unitaries, while explicitly
      noting that exact necessary and sufficient conditions without ancillas remain open.
added: 2026-12-03
updated: 2026-12-17
review: draft
---

## Statement

Consider a $d$-dimensional [[quantum-sensing|quantum probe]] evolving under a Markovian
[[open-system-control|Lindblad master equation]] that encodes an unknown parameter $\omega$ (such as a magnetic field
or transition frequency) in its Hamiltonian $H(\omega) = \omega G + H_0$:

$$\dot\rho(t) = -i[\omega G + H_0 + H_c(t),\, \rho(t)] + \sum_{k=1}^{r} \left(L_k \rho L_k^\dagger - \frac{1}{2}\{L_k^\dagger L_k, \rho\}\right),$$

where $H_c(t)$ represents coherent control pulses (or, more generally, interleaved quantum operations $\mathcal{C}_j$
applied at steps $j = 1, \dots, N$ over total interrogation time $T$). Estimation precision is bounded by the quantum
Cramér–Rao bound $\Delta \omega \ge 1/\sqrt{F_Q(T)}$, where $F_Q(T)$ is the quantum Fisher information (QFI).
**Heisenberg scaling (HL)** corresponds to $F_Q(T) = \Theta(T^2)$ (or $\Theta(N^2)$ channel queries), whereas
noise-limited **standard quantum limit (SQL)** scaling gives $F_Q(T) = \Theta(T)$ [@demkowicz2012elusive;
@demkowicz2014noise].

When arbitrarily fast [[error-correction|quantum error correction]] (QEC) and **noiseless ancillas** are available,
Zhou et al. proved that Heisenberg scaling is achievable if and only if the **Hamiltonian-not-in-Lindblad-span (HNLS)**
condition holds: $G \notin \mathrm{span}\{I, L_k, L_k^\dagger, L_j^\dagger L_k\}$ (analogously HNKS in the discrete
Kraus setting) [@zhou2018heisenberg]. Real quantum sensors, however, rarely possess noiseless ancillas or full active
error correction.

**Question.** When control is restricted to physically realistic, **ancilla-free** (or bounded-ancilla) operations —
specifically fast unitary pulses, non-unitary CPTP controls, or intermediate measurements with classical
[[feedback-control|feed-forward]] — what are the exact necessary and sufficient algebraic conditions on $(G, \{L_k\})$
(or channel Kraus operators) for achieving Heisenberg scaling $F_Q(T) = \Theta(T^2)$ [@zhou2024restricted;
@liu2025ancillafree]?

## Why it matters

Quantum magnetometry, atomic clocks, and interferometry are among the nearest-term applications of quantum control.
Noise generically degrades Heisenberg scaling back to the SQL asymptotically [@demkowicz2012elusive]. While QEC with
noiseless ancillas restores HL whenever HNLS holds [@zhou2018heisenberg], implementing noiseless ancillas and
high-rate syndrome extraction is prohibitive on most sensing hardware. Identifying the exact boundary of what
ancilla-free unitary pulses, multi-level encoding, dynamical decoupling, or adaptive feedback can achieve directly
determines the practical ultimate sensitivity of noisy quantum sensors [@zhou2024restricted; @liu2025ancillafree].

## Known results

**Unconstrained ancilla-assisted QEC is settled.** For Markovian noise with unlimited noiseless ancillas and fast
operations, HNLS is both necessary and sufficient for HL [@zhou2018heisenberg]; when HNLS fails, the QFI is strictly
upper-bounded by $O(T)$ [@demkowicz2014noise; @zhou2018heisenberg].

**No-go theorems for restricted qubit controls.** Zhou analyzed general noisy quantum channels under restricted
control classes (unitary controls, arbitrary CPTP controls without ancillas, and bounded-dimension ancillas)
[@zhou2024restricted]. Crucially, for **single-qubit ($d = 2$)** noisy channels, Zhou proved that Heisenberg scaling is
*impossible* under ancilla-free unitary or general CPTP controls (and characterized the exact necessary and sufficient
condition for achieving even non-zero SQL scaling) — demonstrating a strict separation between ancilla-free control
and ancilla-assisted QEC. The power of ancilla-free intermediate measurement plus classical feed-forward, however,
remained open [@zhou2024restricted].

**Ancilla-free QEC codes and multi-level probes ($d \ge 3$).** When multiple noisy probe qubits are available, Zhou,
Giannisis Manes, and Jiang constructed explicit ancilla-free QEC codes that restore Heisenberg scaling (or optimal SQL
coefficients) without requiring any noiseless ancilla qubits [@zhou2024ancillafree]. For a *single* noisy qudit probe
of dimension $d \ge 3$, Liu and Yang proved that Heisenberg scaling *can* be restored completely without ancillas or
measurements — using only identical interleaved unitary control pulses — whenever an ancilla-free decoupling/subspace
sufficient condition holds [@liu2025ancillafree]. Yet their condition is only sufficient, leaving exact necessary and
sufficient criteria for ancilla-free unitary HL open [@liu2025ancillafree].

**Quantum Zeno dynamics, dynamical decoupling, and coherent feedback.** Zeng et al. examined noisy metrology using
quantum Zeno dynamics and dynamical decoupling, establishing criteria under which non-Markovian /
finite-correlation-time bath suppression restores Heisenberg scaling even in regimes where the naive Markovian
fixed-Lindblad HNLS criterion would fail [@zeng2026zeno]. Addressing the conflict that standard dynamical decoupling
often averages out the signal Hamiltonian along with the noise, Wei, Chen, and Pang proved that synchronizing a binary
("bang-bang") periodic on/off modulation of the system Hamiltonian with the decoupling pulses is the optimal driving
pattern, suppressing non-Markovian noise while preserving parameter encoding to achieve maximal precision
[@wei2026ddmetrology]. On the feedback side, Santos and Nimmrichter modeled repeated queries to a parameter-dependent
channel as quantum combs and derived upper bounds valid for *all* classical feedback-control strategies; violations
certify genuine advantages of coherent quantum-memory feedback (nearly doubling the information rate in selected
thermometry regimes and yielding phase-sensing gains using ancillary memory ions) [@santos2026coherent].

## Status

**Partial progress.** The ancilla-assisted QEC problem is completely solved by HNLS [@zhou2018heisenberg], single-qubit
ancilla-free unitary/CPTP HL is ruled out [@zhou2024restricted], and sufficient constructions exist for multi-qubit
ancilla-free QEC [@zhou2024ancillafree], single-qudit ($d \ge 3$) ancilla-free unitary control [@liu2025ancillafree],
and Zeno/synchronized-DD noise suppression [@zeng2026zeno; @wei2026ddmetrology], while quantum-comb bounds begin
separating classical feed-forward from coherent quantum-memory feedback [@santos2026coherent]. Exact necessary and
sufficient conditions for Heisenberg-limited noisy metrology without noiseless ancillas — including the role of
ancilla-free measurement with classical feed-forward and tight bounded-ancilla QFI limits — remain open
[@zhou2024restricted; @liu2025ancillafree].
