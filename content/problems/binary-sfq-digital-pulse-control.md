---
title: Optimal control and leakage suppression with binary single-flux-quantum (SFQ) pulses
question: >-
  When a superconducting qubit (or coupled multi-qubit processor) is controlled strictly by quantized, fixed-area
  single-flux-quantum (SFQ) pulses clocked on a discrete binary grid $u_k \in \{0, 1\}$, what are the minimum gate
  times, clock-rate requirements, and tractable optimization algorithms needed to synthesize high-fidelity single- and
  two-qubit gates while suppressing multilevel leakage below fault-tolerance thresholds and remaining robust to timing
  jitter, pulse loss, and charge noise?
status: partial
topics: [control-hardware, superconducting, gate-synthesis, drag]
posed_by:
  - key: mcdermott2014accurate
    where: >-
      Introduction and Discussion (Phys. Rev. Applied 2, 014007). Proposes resonant digital qubit control using quantized
      SFQ pulse trains and identifies the trade-off between pulse area (kick strength), gate speed, leakage into the
      $|2\rangle$ state, and cryogenic clock frequency.
  - key: liebermann2016sfq
    where: >-
      Sections I and VI (Phys. Rev. Applied 6, 024022). Formulates SFQ pulse design as a discrete combinatorial
      optimal-control problem with binary amplitudes $u_k \in \{0, 1\}$ — departing from continuous gradient-based QOC —
      and highlights the difficulty of certifying globally optimal, low-leakage SFQ gate sequences (and extending them
      beyond single-qubit rotations) at experimentally feasible clock rates.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Standard [[superconducting]] qubit control relies on room-temperature arbitrary waveform generators producing
continuous analog microwave envelopes $\mathcal{E}(t)$ routed down heavily attenuated coaxial cables to the millikelvin
stage — a major wiring, heat-load, and cost bottleneck above a few thousand qubits [@mcdermott2018sfq]. **Single-flux-quantum
(SFQ)** digital logic replaces continuous envelopes with a cryogenic train of picosecond voltage pulses generated next
to the qubit chip, each carrying a fixed quantized area equal to one superconducting magnetic flux quantum
$\Phi_0 = h / (2e)$ [@mcdermott2014accurate; @mcdermott2018sfq].

Capacitively coupling an SFQ pulse driver running at clock frequency $f_{\mathrm{clk}} = 1 / \Delta t$ to a multilevel
transmon yields a discrete, binary-constrained [[control-hardware|digital control]] sequence $u = (u_1, \dots, u_M) \in
\{0, 1\}^M$ (or $\{-1, 0, +1\}^M$ for bipolar SFQ). Each pulse acts like an impulsive "kick" rotating the qubit state by
a small fixed angle $\delta\theta = C_c \Phi_0 \sqrt{2\omega_{01} / (\hbar C)} = 4\pi (C_c / C)\, n_{\mathrm{zpf}}$
(typically $\delta\theta \sim 0.01\text{–}0.1\;\mathrm{rad}$), interspersed with free multilevel drift
$U_0 = \exp(-i H_0 \Delta t)$:

$$U(u) = \prod_{k=1}^{M} \Big(U_{\mathrm{kick}}^{u_k}\, U_0\Big), \qquad u_k \in \{0, 1\}, \qquad T = M \Delta t,$$

where $U_{\mathrm{kick}} = \exp\!\big(-i\,\frac{\delta\theta}{2 n_{\mathrm{zpf}}}\,\hat{n}\big)$ (reducing to
$\exp(-i\frac{\delta\theta}{2}\sigma_y)$ on $\{|0\rangle, |1\rangle\}$) couples not only $|0\rangle \leftrightarrow
|1\rangle$ but also $|1\rangle \leftrightarrow |2\rangle$ and higher levels [@mcdermott2014accurate;
@liebermann2016sfq]. Unlike continuous analog drives, the binary constraint $u_k \in \{0, 1\}$ rules out standard
[[drag|DRAG]] quadrature shaping and direct continuous-gradient ascent (GRAPE).

**Question.** Given fixed hardware parameters $(\omega_{01}, \alpha, \delta\theta, f_{\mathrm{clk}})$:
1. What are the fundamental minimum gate durations $T^*(\epsilon)$ (the binary quantum speed limit) and minimal clock
   frequencies $f_{\mathrm{clk}}$ required to reach coherent gate error and leakage below $\epsilon$ (e.g.,
   $\epsilon \le 10^{-4}$) for both single-qubit and two-qubit entangling [[gate-synthesis|gates]]?
2. Can one design polynomial-time (or certified) discrete/combinatorial optimization algorithms that find globally
   optimal binary bitstreams $u \in \{0, 1\}^M$ without exponential $2^M$ search [@liebermann2016sfq; @vogt2022binary]?
3. What are the achievable fidelity ceilings in the presence of realistic SFQ imperfections — timing jitter, clock
   mismatch, dropped pulses, offset-charge noise, and finite quasiparticle dissipation [@mcdermott2018sfq;
   @leonard2019digital; @rogers2026sfq]?

## Why it matters

Eliminating room-temperature microwave wiring is widely viewed as a prerequisite for scaling superconducting processors
to millions of physical qubits [@mcdermott2018sfq]. Because SFQ pulses have ultra-broadband picosecond spectra, their
naive Fourier content excites the $|1\rangle \to |2\rangle$ leakage transition strongly unless gate times are kept long
or kick angles are tiny. Solving the binary optimal-control problem — and extending it reliably to fast two-qubit gates
and noisy cryogenic clocks — determines whether fully digital, in-cryostat control can match or surpass analog
DRAG-level fidelities at competitive gate speeds [@liebermann2016sfq; @rogers2026sfq].

## Known results

**Resonant pulse trains and experimental demonstration.** McDermott and Vavilov showed that delivering SFQ pulses once
per qubit oscillation period ($f_{\mathrm{clk}} \approx \omega_{01} / 2\pi$) coherently accumulates a qubit rotation
while suppressing leakage as $O(\delta\theta^2)$ for sufficiently long gates, predicting gate fidelities above
$99.9\%$ [@mcdermott2014accurate]. Leonard et al. experimentally demonstrated SFQ-based digital coherent control of a
superconducting transmon qubit, confirming feasibility while measuring coherent errors and quasiparticle-induced
decoherence from the nearby SFQ driver [@leonard2019digital].

**Discrete optimal control and mixed-integer relaxations.** Liebermann and Wilhelm applied genetic algorithms to search
over binary SFQ bitstreams $u \in \{0, 1\}^M$, demonstrating that non-periodic, optimized pulse trains achieve shorter
gates and markedly lower leakage than simple resonant pulse trains — effectively synthesizing a spectral notch at
$\omega_{12}$ using bit timing alone — though at the cost of heuristic search over an exponentially large space
[@liebermann2016sfq]. Vogt and Petersson recast SFQ design as a continuous **binary optimal control** problem using
combinatorial integral approximation, sum-up rounding, and trust-region/penalty methods, proving rigorous convergence
bounds as the clock period $\Delta t \to 0$ (or equivalently showing how continuous optimal pulses can be rounded onto
binary trains while tracking discretization error) [@vogt2022binary].

**Geometric subsequence leakage cancellation.** Rogers, Mukhanov, and Vavilov proposed structured SFQ sequences composed
of integer repetitions of subsequences of two or more pulses applied approximately over the qubit period and spaced by
$T_{12}$ divided by the pulse count (where $T_{12} = 2\pi / \omega_{12}$) [@rogers2026sfq]. This geometric spacing
cancels the lowest-order $|1\rangle \to |2\rangle$ transition amplitude so that single-period leakage scales quartically
in $\delta\theta$ (at zero offset charge) while the computational rotation grows linearly. On a representative transmon,
this reaches coherent error below $10^{-4}$ in $< 15\;\mathrm{ns}$ for $X$ gates and $4.3\text{–}6.3\;\mathrm{ns}$ for
$X/2$ gates (compared with $50\;\mathrm{ns}$ for $10^{-3}$ using naive single-kick trains), and approaches $10^{-7}$
ideally, while analyzing sensitivity to clock mismatch, jitter, offset charge, and pulse loss [@rogers2026sfq].

**What remains open.** While single-qubit SFQ sequences have advanced dramatically [@vogt2022binary; @rogers2026sfq],
key questions stay open: certified global optimality at *fixed, finite* realistic clock rates (far from the
$\Delta t \to 0$ limit), exact binary speed limits for fixed $\delta\theta$, equally clean and ultra-low-leakage
binary protocols for **two-qubit entangling gates** and simultaneous frequency-crowded multi-qubit registers, and
built-in robustness against timing jitter and stochastic pulse loss [@liebermann2016sfq; @mcdermott2018sfq].

## Status

**Partial progress.** Resonant trains [@mcdermott2014accurate], experimental single-qubit control
[@leonard2019digital], heuristic and sum-up-rounding binary optimization [@liebermann2016sfq; @vogt2022binary], and
geometric subsequence cancellation reaching sub-$10^{-4}$ single-qubit errors in $< 15\;\mathrm{ns}$ [@rogers2026sfq]
have established strong baselines. Certified globally optimal binary control at finite clock rates, tight binary speed
limits, noise-robust two-qubit SFQ entangling gates, and simultaneous multi-qubit leakage/crosstalk suppression remain
open.
