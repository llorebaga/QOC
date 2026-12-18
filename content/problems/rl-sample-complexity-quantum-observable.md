---
title: Sample complexity of model-free reinforcement learning in quantum-observable environments
question: >-
  In a quantum-observable Markov decision process (QOMDP), where each experimental shot returns at most a few bits of
  projective measurement data and collapses the quantum state, what is the fundamental sample complexity required for a
  model-free reinforcement learning agent to discover a high-fidelity control policy?
status: open
topics: [machine-learning-control, closed-loop, feedback-control, bosonic-control, superconducting]
posed_by:
  - key: sivak2022modelfree
    where: Section I ("Can classical model-free RL agents efficiently handle such 'quantum-observable' environments?")
      and Section V Discussion ("Exactly quantifying the sample complexity of heuristic learning algorithms remains
      difficult"). Introduces the QOMDP formalism, derives a lower bound for verifying a target bosonic state via
      Wigner tomography, and leaves tight sample-complexity bounds for model-free policy learning open.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Consider a [[closed-loop|closed-loop]] quantum control experiment in which a classical
[[machine-learning-control|reinforcement learning]] (RL) agent interacts directly with a quantum device without an
accurate physical model of its Hamiltonian or noise channels. Unlike a standard Markov decision process (MDP) or even a
classical partially observable MDP (POMDP), the underlying quantum state $\rho_t$ cannot be observed without disturbing
it: each intermediate or terminal measurement yields a stochastic classical outcome $o_t$ (often a single ancilla bit
$o_t \in \{-1, +1\}$) and induces measurement back-action via a Kraus update

$$\rho_{t+1} = \frac{M_{o_t} \mathcal{E}_{a_t}(\rho_t) M_{o_t}^\dagger}{\mathrm{Tr}\!\big[M_{o_t}\mathcal{E}_{a_t}(\rho_t)M_{o_t}^\dagger\big]},$$

where $\mathcal{E}_{a_t}$ is the unknown quantum channel triggered by control action $a_t$. Sivak et al. formalized this
setting as a **quantum-observable Markov decision process (QOMDP)** [@sivak2022modelfree]. Because the agent cannot
read out the fidelity $F(\rho_T, \rho_{\mathrm{targ}})$ in a single shot, every reward signal must be estimated from
repeated state-preparation-and-measurement shots, trading off estimation variance against exploration budget.

**Question.** Given a QOMDP with target infidelity $\epsilon = 1 - \mathcal{F}$, control-parameter dimension $D$,
decision horizon $H$, measurement budget per episode, and finite decoherence/readout noise:

1. What are tight information-theoretic lower bounds and matching algorithmic upper bounds on the total number of
   experimental shots $N_{\mathrm{shots}}(\epsilon, D, H)$ required for a model-free RL agent to learn an
   $\epsilon$-optimal open-loop pulse or [[feedback-control|real-time feedback]] policy?
2. Under what structural conditions (such as reward shaping, compressed tomographic witnesses, or hybrid model-based
   updates) can model-free RL avoid exponential scaling in Hilbert-space dimension or policy complexity
   [@sivak2022modelfree]?

## Why it matters

Model-based optimal control (such as GRAPE or Krotov) suffers whenever calibration drifts, spurious couplings, or
non-Markovian distortions cause the physical device to deviate from its assumed model. Model-free RL directly optimizes
the actual hardware, enabling autonomous calibration of [[superconducting|superconducting]] gates [@baum2021drl] and
real-time quantum error correction of [[bosonic-control|bosonic codes]] [@sivak2023beyond]. Yet experimental wall-clock
time is strictly bounded by shot repetition rates and parameter drift timescales: knowing how many shots an RL agent
fundamentally needs — and where the bottleneck shifts from reward estimation to policy exploration — determines which
multi-qubit and multi-mode control tasks are practically solvable in situ [@sivak2022modelfree].

## Known results

**Quantum-observable formulation and verification lower bound.** Sivak et al. introduced the QOMDP framework for
model-free quantum control and analyzed bosonic state preparation in a circuit-QED cavity–transmon architecture using a
single-bit Wigner-parity reward [@sivak2022modelfree]. Even for *verifying* (rather than learning) a target bosonic
state of fidelity $\mathcal{F}$ via direct Wigner sampling, they proved that the number of shots $M$ needed to resolve
the fidelity to one-standard-deviation precision $1 - \mathcal{F}$ satisfies the lower bound

$$M > \frac{4(1 + \delta_{\mathrm{target}})^2 - \mathcal{F}^2}{(1 - \mathcal{F})^2},$$

where $\delta_{\mathrm{target}} = \int |W_{\mathrm{target}}(\alpha)|\,d^2\alpha - 1$ is the Wigner negativity volume
of the target state [@sivak2022modelfree]. Thus, more
non-classical target states (larger $\delta_{\mathrm{target}}$) inherently amplify reward-estimation variance. In
simulations with proximal policy optimization (PPO), learning high-fidelity Fock, cat, and GKP state-preparation
circuits required $10^6$–$10^8$ measurement shots — feasible at $\sim 100\text{ kHz}$ superconducting repetition rates
but challenging for slower atomic or photonic platforms.

**Empirical milestones in model-free quantum RL.** Bukov et al. mapped glassy and controllable optimization phases of
RL for few- and many-body state preparation, revealing sharp changes in learning difficulty near the quantum speed limit
[@bukov2018phases]. Baum et al. demonstrated experimental deep RL on a superconducting processor to discover
error-robust single-qubit gates directly from hardware measurements [@baum2021drl]. Porotti et al. applied deep RL to
continuous-measurement state preparation under weak nonlinear measurements [@porotti2022deep]. Most strikingly, Sivak
et al. trained a model-free RL agent directly on a superconducting cavity–transmon device to discover a real-time
[[feedback-control|measurement-feedback]] quantum error-correction policy for a GKP qubit that exceeded the break-even
point in coherence lifetime [@sivak2023beyond].

**Gap between empirical practice and sample-complexity theory.** While classical RL theory provides sharp minimax sample
complexity bounds for tabular and linear MDPs, QOMDPs combine continuous high-dimensional action spaces, non-linear
back-action dynamics, and intrinsically noisy single-shot reward proxies. Existing bounds address only passive state
verification or fixed-policy evaluation [@sivak2022modelfree]; rigorous sample-complexity guarantees for *learning*
policies in QOMDPs remain absent.

## Status

**Open.** Model-free RL has achieved landmark experimental demonstrations in closed-loop quantum control and real-time
error correction [@baum2021drl; @sivak2023beyond], and verification lower bounds quantify how Wigner negativity inflates
shot noise [@sivak2022modelfree]. However, general sample-complexity theory for policy learning in quantum-observable
environments — capturing the interplay of exploration, measurement back-action, action dimension, and noise — remains
open [@sivak2022modelfree].
