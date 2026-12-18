---
title: Fundamental limits of quantum battery charging power under local versus global control
question: >-
  For an $N$-body quantum battery charged by a time-dependent interaction Hamiltonian $H_C(t)$ normalized for fair
  comparison against parallel independent charging, what are the exact necessary and sufficient structural conditions
  — on interaction locality, site-weight uniformity ($g$-extensiveness), battery interactions, and entanglement — for
  achieving superextensive charging power ($P \propto N^\alpha$ with $\alpha > 1$) alongside high locally extractable
  work (ergotropy) and stability against dissipation?
status: partial
topics: [quantum-thermodynamics, many-body-control, quantum-speed-limits]
posed_by:
  - key: campaioli2017charging
    where: >-
      Introduction and Conclusion (Phys. Rev. Lett. 118, 150601). Derives the first scaling upper bounds on collective
      quantum charging advantage in terms of interaction order $k$ and participation number $m$, and asks which
      physically realistic, bounded-order charging Hamiltonians realize a genuine extensive speedup.
  - key: campaioli2024colloquium
    where: >-
      Sections II, III, V, and VII (Rev. Mod. Phys. 96, 031001). Reviews quantum batteries and highlights as central open
      questions the tight physical limits on charging power, energy density, extractable work (ergotropy), and storage
      lifetime under realistic local control, finite interaction strength, and open-system dissipation.
  - key: sarkar2026superextensive
    where: >-
      Abstract and Discussion (Phys. Rev. Lett. 137, 160403). Establishes $g$-extensiveness (nonuniform local
      interaction-energy weight growing with $N$) as a necessary condition for superextensive charging power in
      spin-lattice models and realizes it with fixed interaction order, while leaving open how large $g$ trades off
      against locally extractable work, storage stability, charger-mediated architectures, and Floquet protocols.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a **quantum battery** composed of $N$ identical cells (such as spins or $d$-level atoms) with internal storage
Hamiltonian $H_B$ (typically a sum of local terms $H_B = \sum_{j=1}^N h_j$, or a weakly interacting many-body
Hamiltonian) initialized in a passive state $\rho(0)$ (usually the ground state). During a charging interval
$t \in [0, \tau]$, a controlled charging Hamiltonian $H_C(t)$ is switched on, evolving the state to $\rho(\tau)$ with
stored energy $\Delta E(\tau) = \mathrm{Tr}\big[H_B (\rho(\tau) - \rho(0))\big]$ and average (or instantaneous)
charging power

$$P(\tau) = \frac{\Delta E(\tau)}{\tau}, \qquad P_{\mathrm{inst}}(t) = \frac{d}{dt}\mathrm{Tr}\big[H_B\,\rho(t)\big]
= -i\,\mathrm{Tr}\big([H_B, H_C(t)]\,\rho(t)\big).$$

A **parallel** (non-interacting) charging protocol applies independent single-cell controls $H_C^{\parallel}(t) =
\sum_{j=1}^N v_j(t)$, yielding extensive power $P^{\parallel} = \Theta(N)$. A **collective** charging protocol allows
entangling interactions among cells, achieving a **quantum charging advantage** $\Gamma = P^{\#} / P^{\parallel} > 1$
[@binder2015quantacell; @campaioli2017charging; @campaioli2024colloquium]. To prevent trivial speedups obtained simply
by pouring $O(N^2)$ energy into the charger, $H_C(t)$ must be normalized fairly (for instance, keeping the energy scale
or operator norm $\|H_C\| = O(N)$ extensive, matching the parallel charger) [@campaioli2017charging; @gyhm2022extensive].

**Question.** Under physically sound extensivity normalizations, what are the tight, complete necessary and sufficient
conditions on the pair $(H_B, H_C(t))$ — across direct unitary charging, charger-mediated (e.g., cavity/Dicke or
central-spin) architectures, and dissipative open batteries — that determine:
1. the maximum achievable charging-power scaling exponent $\alpha$ in $P = \Theta(N^\alpha)$ (in particular, whether
   $\alpha = 2$, an extensive advantage $\Gamma = \Theta(N)$, requires genuinely global $O(N)$-body operations or only
   nonuniform fixed-order couplings) [@gyhm2022extensive; @sarkar2026superextensive];
2. the operational role of quantum entanglement and coherence versus noncommuting battery interactions and
   [[quantum-speed-limits]]; and
3. whether superextensive *charging* power can be attained simultaneously with high *extractable work* (ergotropy,
   especially under local extraction), precise state-stopping, and long-lived stability in the presence of noise
   [@campaioli2024colloquium; @sarkar2026superextensive]?

## Why it matters

Quantum batteries serve as a flagship [[quantum-thermodynamics]] benchmark for [[many-body-control]]: they test when
collective coherent control yields a genuine, scalable speedup in energy transfer and work extraction rather than an
artifact of unfair energy-rescaling. Beyond conceptual thermodynamics, the same commutator bounds and
[[quantum-speed-limits]] govern fast collective excitation in superconducting circuits, trapped ions, optical cavities,
and spin ensembles — and clarify the fundamental tension between rapid collective charging (which builds entanglement)
and locally accessible work (which entanglement can lock away) [@campaioli2024colloquium; @sarkar2026superextensive].

## Known results

**Initial speedups and the $k$-body participation bound.** Binder et al. showed that a single global entangling pulse
can charge $N$ qubits up to $N$ times faster than parallel charging ($\Gamma \le N$) by exploiting shorter paths
through entangled subspaces [@binder2015quantacell]. Campaioli et al. normalized collective and parallel chargers by
operator norm or variance and proved that for a non-interacting battery driven by a $k$-body charging Hamiltonian in
which each cell participates in at most $m$ interaction terms, the charging advantage $\Gamma$ is bounded solely in
terms of $k$ and $m$ — implying that strictly local, bounded-$(k, m)$ interactions cannot yield an unbounded advantage
for non-interacting uniform batteries [@campaioli2017charging].

**Quantum speed limits and the entanglement/global-operation barrier.** Julià-Farré et al. decomposed charging power via
geometric [[quantum-speed-limits]] into a product of evolution speed (governed by the energy standard deviation
$\Delta H_C$) and the energy standard deviation $\Delta H_B$ (so that $P^2 \le 4\,\mathrm{Var}(H_C)\,\mathrm{Var}(H_B)$
— or, more tightly for mixed states, $P^2 \le \mathrm{Var}(H_C)\,F_Q(\rho, H_B)$ where the quantum Fisher information
$F_Q(\rho, H_B) \le 4\,\mathrm{Var}(H_B)$ ties $\mathrm{Var}(H_B)$ to multipartite entanglement), distinguishing genuine
quantum speedups from classical enhancements caused solely by increasing the charger's energy spread
[@juliafarre2020bounds]. Gyhm, Šafránek,
and Rosa proved a landmark no-go theorem for non-interacting batteries: under bounded charging interaction order $k$
and uniform local normalization, $\Gamma$ is upper-bounded by a function of $k$ alone (independent of $N$, without even
restricting the participation number $m$), proving that an extensive charging advantage ($\Gamma \propto N$, i.e.
$P \propto N^2$) cannot occur without genuinely **global** $O(N)$-body operations [@gyhm2022extensive].

**Interacting batteries and $g$-extensiveness.** Sarkar, Mathew, and Ghosh showed that the no-go constraints above
depend crucially on assuming uniform single-site weights (and typically a non-interacting $H_B$)
[@sarkar2026superextensive]. For general spin-lattice models, they identified **$g$-extensiveness** — quantifying the
maximal sum of operator norms of interaction terms touching any single site — as a fundamental structural bound: if
both $g_B$ and $g_C$ stay $O(1)$, maximum instantaneous power scales only *extensively* ($O(N)$) regardless of
interaction order. Conversely, superextensive charging power *can* occur whenever the interaction-energy distribution is
increasingly nonuniform so that $g$ grows with $N$ — which they demonstrated explicitly in an interacting
central-spin-like model with **fixed** interaction order while keeping both $\|H_B\|$ and $\|H_C\|$ extensive
[@sarkar2026superextensive].

**What remains open.** A complete unified theory of charging power across interacting, noncommuting $H_B$ and $H_C(t)$ —
especially beyond direct unitary charging (covering charger-mediated, Floquet-engineered, and dissipative open
batteries) — remains unsettled [@campaioli2024colloquium; @sarkar2026superextensive]. Crucially, attaining high
*average* power with *precise* stopping (avoiding rapid power oscillations that immediately discharge the battery),
preserving large *locally* extractable ergotropy despite large-$g$ entanglement generation, and certifying energy
density and physical realizability without hidden unphysical local-field concentration all remain open
[@campaioli2024colloquium; @sarkar2026superextensive].

## Status

**Partial progress.** Exact asymptotic bounds rule out extensive advantage for uniform, non-interacting batteries under
bounded-$k$ local control [@campaioli2017charging; @juliafarre2020bounds; @gyhm2022extensive], while $g$-extensiveness
sharpens the necessary condition and shows superextensive power is possible with fixed-order interactions in nonuniform
interacting batteries [@sarkar2026superextensive]. Tight necessary and sufficient conditions unifying average power,
extractable ergotropy, storage stability, charger-mediated architectures, and open-system dissipation remain open
[@campaioli2024colloquium].
