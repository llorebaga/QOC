---
title: Heisenberg-limited Hamiltonian learning without short-time or fast interleaved control
question: >-
  Can unknown many-body Hamiltonians be learned to precision $\varepsilon$ at the Heisenberg limit — total evolution
  time $t_{\mathrm{tot}} = \tilde{O}(\varepsilon^{-1})$ — using only minimal, hardware-feasible quantum control
  (such as bounded static fields or arbitrary constant minimum evolution time $t_{\min} = \Theta(1)$ between
  operations) across general sparse and geometrically local interactions?
status: partial
topics: [model-learning, quantum-sensing, many-body-control, dynamical-decoupling]
posed_by:
  - key: huang2023heisenberg
    where: Discussion (Phys. Rev. Lett. 130, 200403). Having achieved Heisenberg-limited learning of low-intersection
      many-body Hamiltonians via rapid interleaved dynamical-decoupling pulses, asks whether Heisenberg scaling can be
      achieved with simpler, hardware-friendly control primitives.
  - key: bakshi2024structure
    where: Section 1 (Question 3, FOCS 2024). Explicitly asks whether Heisenberg-limited Hamiltonian learning is
      possible with *constant time resolution* (avoiding short-time evolution intervals $t_{\min} \to 0$) beyond
      restricted interaction graphs.
  - key: shin2026shorttime
    where: Section II (Problem 1) and Section VII (Discussion) (PRX Quantum 7, 043011). Resolves constant-$t_{\min}$ Heisenberg-limited
      learning for logarithmically sparse Hamiltonians, and explicitly leaves open whether polynomially sparse
      Hamiltonians can be learned with total time polynomial in the sparsity $M$ and $\varepsilon^{-1}$ at constant
      minimum evolution time $t_{\min} = \Theta(1)$.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Consider an unknown $n$-qubit [[many-body-control|many-body]] Hamiltonian expanded in the Pauli basis as

$$H = \sum_{a=1}^{M} \lambda_a P_a, \qquad |\lambda_a| \le 1,$$

where each $P_a \in \{I, X, Y, Z\}^{\otimes n}$ is a Pauli operator (for example, $k$-local on a low-intersection
interaction graph, or $M$-sparse with unknown support). In [[model-learning|Hamiltonian learning]], one queries real-time
evolution $e^{-i H t}$ interleaved with quantum control operations (unitary gates, [[dynamical-decoupling|dynamical
decoupling]] pulses, or static control fields $H_{\mathrm{ctrl}}$) and projective measurements to estimate every
coefficient $\lambda_a$ to additive error $|\hat{\lambda}_a - \lambda_a| \le \varepsilon$ with high probability.

The fundamental precision benchmark is the **Heisenberg limit** in total evolution time,
$t_{\mathrm{tot}} = \tilde{O}(\varepsilon^{-1})$ (versus the standard quantum limit $O(\varepsilon^{-2})$). Early
Heisenberg-limited protocols reshaped $H$ into commuting blocks via frequent control pulses separated by arbitrarily
short evolution times $t_{\min} \ll 1$ (scaling inversely with precision or system parameters) [@huang2023heisenberg].
Real hardware, however, imposes finite pulse durations, bounded control amplitudes, and a minimum interrogation window
$t_{\min} = \Theta(1)$ [@bakshi2024structure; @shin2026shorttime].

**Question.** What is the minimal control overhead needed to achieve Heisenberg-limited total evolution time
$t_{\mathrm{tot}} = \tilde{O}(\varepsilon^{-1})$? Specifically:

1. For general **polynomially sparse** Hamiltonians ($M = \mathrm{poly}(n)$) or arbitrary $k$-local Hamiltonians, can
   one achieve Heisenberg scaling $t_{\mathrm{tot}} = \mathrm{poly}(M)\,\tilde{O}(\varepsilon^{-1})$ while keeping the
   minimum evolution time between controls bounded below by an arbitrary constant $t_{\min} = \Theta(1)$
   [@shin2026shorttime]?
2. More broadly, what is the sharpest trade-off between control resources (minimum time resolution $t_{\min}$, static
   versus time-dependent field strength, ancilla qubits, and gate depth) and total evolution time $t_{\mathrm{tot}}$
   [@dutkiewicz2024advantage; @brahmachari2026static]?

## Why it matters

Accurate [[model-learning|system identification]] is a prerequisite for high-fidelity pulse design, crosstalk
mitigation, and verification of analog quantum simulators. Achieving Heisenberg scaling cuts characterization time from
$O(\varepsilon^{-2})$ to $O(\varepsilon^{-1})$ — a quadratic speedup in [[quantum-sensing|metrological]] resources.
Yet protocols demanding arbitrarily fast, high-amplitude interleaved pulses ($t_{\min} \to 0$) are physically
unrealizable due to finite control bandwidth and gate errors. Establishing the exact boundary between control-free
limits, static-field control, and constant-$t_{\min}$ interleaved control clarifies what hardware primitives are
genuinely necessary for optimal quantum characterization [@huang2023heisenberg; @dutkiewicz2024advantage;
@shin2026shorttime].

## Known results

**Heisenberg-limited learning with fast control.** Huang et al. gave the first algorithm learning any low-intersection
$n$-qubit Hamiltonian to error $\varepsilon$ at the Heisenberg limit $t_{\mathrm{tot}} = O(\varepsilon^{-1}\log
\varepsilon^{-1})$ with $O(\mathrm{polylog}(\varepsilon^{-1}))$ experiments, using interleaved single-qubit Pauli
[[dynamical-decoupling|dynamical decoupling]] pulses to reshape the Hamiltonian into decoupled effective terms
[@huang2023heisenberg]. Hu et al. removed the requirement of knowing the interaction graph in advance, achieving
ansatz-free Heisenberg-limited learning for arbitrary $M$-sparse Hamiltonians [@hu2025ansatzfree].

**Necessity of control for chaotic Hamiltonians.** Can one dispense with quantum control altogether? Dutkiewicz,
O'Brien, and Schuster proved that for generic non-integrable Hamiltonians obeying the eigenstate thermalization
hypothesis (ETH), *no* protocol without active quantum control during evolution can surpass the standard quantum limit
$t_{\mathrm{tot}} = \Omega(\varepsilon^{-2})$ (and likewise when control is restricted to small perturbations)
[@dutkiewicz2024advantage]. Active quantum control is therefore provably necessary for Heisenberg scaling in generic
many-body systems.

**Static single-qubit control fields.** Rather than fast time-dependent pulses, Brahmachari et al. proved that
Heisenberg-limited learning of $k$-local low-intersection Hamiltonians is achievable using only **static**
single-qubit control fields $H_{\mathrm{ctrl}}$ of constant, $\varepsilon$-independent strength $\nu = \Omega(1)$
(avoiding rapid switching entirely), and established a matching lower bound showing that $\nu$ cannot be made
arbitrarily small without losing Heisenberg scaling [@brahmachari2026static].

**Avoiding short-time control ($t_{\min} = \Theta(1)$).** Bakshi et al. achieved Heisenberg-limited structure learning
with constant time resolution for local Hamiltonians with bounded local interaction norm [@bakshi2024structure].
Extending beyond bounded-norm local graphs, Shin, Lee, and Oh showed that **logarithmically sparse** Hamiltonians
($M = O(\log n)$) can be learned at the Heisenberg limit with *arbitrary* constant minimum evolution time
$t_{\min} = \Theta(1)$ (removing short-time control completely), and proved a quantitative trade-off between $t_{\min}$
and $t_{\mathrm{tot}}$ for general $M$-sparse Hamiltonians [@shin2026shorttime]. However, for **polynomially sparse**
Hamiltonians ($M = \mathrm{poly}(n)$), their constant-$t_{\min}$ protocol incurs superpolynomial overhead in $M$,
leaving polynomial-in-$M$ Heisenberg scaling at $t_{\min} = \Theta(1)$ open [@shin2026shorttime].

## Status

**Partial progress.** Active control is proved necessary for ETH Hamiltonians [@dutkiewicz2024advantage], and
Heisenberg-limited learning without rapid time-dependent switching or short-time intervals is now established for
bounded-norm local Hamiltonians [@bakshi2024structure; @brahmachari2026static] and logarithmically sparse Hamiltonians
[@shin2026shorttime]. Achieving Heisenberg scaling with arbitrary constant $t_{\min} = \Theta(1)$ and polynomial
dependence on $M$ for general polynomially sparse Hamiltonians — as well as unified optimal trade-offs across
hardware-restricted control models — remains open [@shin2026shorttime].
