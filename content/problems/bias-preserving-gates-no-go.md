---
title: Can a bias-preserving CNOT gate be implemented in finite-level versus bosonic qubits?
question: >-
  Under strongly biased noise (for instance, phase-flip rate $\kappa_Z \gg \kappa_X$), is it possible to implement a
  continuous-time CNOT gate that preserves the noise bias throughout the gate evolution — without converting dominant
  $Z$ errors into unsuppressed $X$ or $Y$ errors?
status: solved
topics: [error-correction, bosonic-control, gate-synthesis, superconducting, neutral-atoms]
posed_by:
  - key: aliferis2008fault
    where: >-
      Section II–III (Phys. Rev. A 78, 052331). Demonstrates that noise bias dramatically boosts fault-tolerance
      thresholds, while identifying the central hardware obstacle: standard physical CNOT gates fail to commute with
      $Z$ errors on the target qubit and therefore convert phase flips into bit flips during gate execution.
  - key: guillaud2019repetition
    where: Section IV and Appendix (Phys. Rev. X 9, 041053). Explicitly proves a no-go theorem ruling out
      bias-preserving CNOT (and Toffoli) gates for strictly two-level qubits under continuous Hamiltonian evolution,
      and solves the bypass problem using stabilized dissipative cat qubits in bosonic phase space.
  - key: puri2020biaspreserving
    where: Introduction and Results (Sci. Adv. 6, eaay5901). Formulates the physical no-go obstruction for two-level
      systems and constructs a continuous, bias-preserving CNOT gate for Kerr-nonlinear cat qubits.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Many quantum hardware encodings exhibit a strong asymmetry between error channels — most commonly **phase-flip-biased**
noise in which dephasing ($Z$ errors) occurs at a rate $\kappa_Z$ orders of magnitude larger than bit-flip ($X, Y$)
errors ($\eta = \kappa_Z / \kappa_X \gg 1$). Exploiting this bias in [[error-correction|quantum error correction]]
(for example, with a 1D repetition code or tailored surface code) can dramatically raise error thresholds and lower
qubit overhead — *provided* that the physical entangling gates used for syndrome extraction do not destroy the bias
[@aliferis2008fault].

A physical gate implementing a target unitary $U_{\mathrm{targ}}$ via a continuous time-dependent Hamiltonian $H(t)$
for $t \in [0, T]$ is **bias-preserving** if dominant $Z$ errors occurring at *any* intermediate time $t \in [0, T]$
propagate under the remaining evolution $U(T, t)$ only into $Z$-type errors (or errors suppressed exponentially in the
bias parameter) at the end of the gate. While a diagonal controlled-$Z$ ($\mathrm{CZ}$) gate commutes with $Z_1$ and
$Z_2$ at all times, the controlled-NOT ($\mathrm{CNOT} = |0\rangle\langle 0|\otimes I + |1\rangle\langle 1|\otimes X$)
acts non-trivially on the target qubit's $Z$ eigenbasis.

**Question.** Does there exist a continuous physical Hamiltonian evolution $H(t)$ implementing a **bias-preserving
CNOT** (and Toffoli) gate — and how does the answer depend on whether the qubit is encoded in a strict two-level system
versus an enlarged [[bosonic-control|bosonic]] or multilevel Hilbert space [@aliferis2008fault;
@guillaud2019repetition; @puri2020biaspreserving]?

## Why it matters

The [[gate-synthesis|synthesis]] of native bias-preserving entangling gates directly bridges hardware-level quantum
control and fault-tolerant architecture design. Because a standard CNOT conjugates $I \otimes Z$ to $Z \otimes Z$ at
the *end* of the gate ($t = T$), one might naively think CNOT preserves $Z$-bias; the subtlety lies at intermediate
times $0 < t < T$, when the target qubit is partway through an $X$ rotation and a $Z$ error on the target is rotated
into an unsuppressed $Y$ error [@aliferis2008fault; @guillaud2019repetition]. Determining whether pulse shaping alone
can eliminate this conversion in two-level qubits — or whether an enlarged physical Hilbert space is fundamentally
required — shaped the modern roadmap for cat qubits, Rydberg atoms, and biased-noise fault tolerance.

## Known results

**The two-level no-go theorem.** Guillaud and Mirrahimi proved a sharp **no-go theorem** for strictly two-level qubits
(two qubits in $\mathbb{C}^2 \otimes \mathbb{C}^2$) [@guillaud2019repetition]: *no* continuous Hamiltonian path
$U(t) \in \mathrm{U}(4)$ connecting $U(0) = I$ to $U(T) = \mathrm{CNOT}$ (or to $e^{i\pi/4}\mathrm{CNOT} \in \mathrm{SU}(4)$
up to global phase) can commute with the dephasing noise model (preserve $Z$ bias) at all intermediate times
$t \in [0, T]$. The obstruction is topological: the group of bias-preserving (diagonal-up-to-permutation / monomial)
unitaries on two qubits has disconnected components, and the identity $I$ lies in a different connected component from
$\mathrm{CNOT}$ (since $\mathrm{CNOT}$ exchanges the target computational states $|0\rangle \leftrightarrow |1\rangle$
conditioned on the control being $|1\rangle$). Any continuous path in $\mathrm{U}(4)$ from $I$ to $\mathrm{CNOT}$ must
therefore leave the bias-preserving manifold and convert intermediate $Z$ errors into bit-flip ($X/Y$) errors
[@guillaud2019repetition; @puri2020biaspreserving].

**Bosonic bypass: dissipative and Kerr cat qubits.** Remarkably, the no-go theorem is completely bypassed once the
logical qubit is encoded in the infinite-dimensional phase space of a [[bosonic-control|bosonic]] oscillator — where
logical $|0\rangle \approx |{+}\alpha\rangle$ and $|1\rangle \approx |{-}\alpha\rangle$ are coherent states stabilized
by two-photon dissipation [@mirrahimi2014cat; @guillaud2019repetition] or two-photon Kerr driving [@puri2017kerr;
@puri2020biaspreserving]. In phase space, a continuous rotation of the target oscillator conditioned on the control
qubit being in $|1\rangle$ smoothly transports $|{+}\alpha\rangle \leftrightarrow |{-}\alpha\rangle$ along a circle of
radius $|\alpha|$ while keeping the two coherent states separated by distance $2|\alpha|$ throughout the entire gate.
Guillaud and Mirrahimi [@guillaud2019repetition] (for dissipative cat qubits) and Puri et al. [@puri2020biaspreserving]
(for Kerr-cat qubits) proved that this topological phase-space rotation implements a continuous **bias-preserving CNOT**
(and Toffoli) gate in which bit-flip errors remain exponentially suppressed in $|\alpha|^2$, yielding a complete
bias-preserving gate set on [[superconducting|superconducting]] cavity hardware.

**Multilevel atomic bypass and residual-bias two-level QEC.** The enlarged-Hilbert-space escape route also extends to
[[neutral-atoms|neutral-atom]] Rydberg platforms: Cong et al. showed that by exploiting structured hyperfine ground
sublevels and Rydberg blockade (where dominant decay is erasure or dephasing within specific sublevels), one can
implement hardware-efficient bias-preserving CNOT gates in multilevel neutral-atom qubits [@cong2022hardware].
Conversely, even when restricted strictly to two-level qubits where the no-go prevents a fully bias-preserving CNOT,
Etxezarreta Martinez et al. showed that combining native bias-preserving $\mathrm{CZ}$ gates with residual noise bias in
calibrated two-level CNOT circuits still yields significant circuit-level threshold and overhead gains in tailored
surface codes [@martinez2026biased].

## Status

**Solved.** The question is completely resolved with a sharp structural dichotomy: a continuous bias-preserving CNOT
gate is **impossible** in strictly two-level qubits because of a topological obstruction in $\mathrm{U}(4)$
[@guillaud2019repetition], but is **achievable** by embedding the qubit in a larger Hilbert space whose topological
structure connects $|0\rangle$ and $|1\rangle$ continuously without closing their error-protection gap — most notably
in stabilized dissipative and Kerr bosonic cat qubits [@guillaud2019repetition; @puri2020biaspreserving] and structured
multilevel Rydberg atoms [@cong2022hardware].
