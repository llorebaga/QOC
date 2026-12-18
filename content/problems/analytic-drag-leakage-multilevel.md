---
title: Exact analytic leakage elimination via DRAG in fast, frequency-crowded multilevel qubits
question: >-
  For a weakly anharmonic multilevel qubit (such as a transmon) — or a multilevel superconducting qubit coupled to
  spectator qubits with crowded spectral lines — driven at gate durations approaching the inverse anharmonicity
  $T \sim 1/|\alpha|$, when can the exact counterdiabatic DRAG frame equations be solved analytically (or by a
  convergent asymptotic expansion) to eliminate leakage and phase errors simultaneously across multiple unwanted
  transitions?
status: partial
topics: [drag, superconducting, gate-synthesis, pulse-parametrization]
posed_by:
  - key: theis2018drag
    where: >-
      Sections 3–4 and Section 6 (Summary) (EPL 123, 60001). Reviews ten years of DRAG and its exact counterdiabatic
      formulation in a rotating adiabatic frame, noting that the resulting coupled nonlinear differential equations are
      not analytically solvable in general and that convergence, higher-order scaling near $T \sim 1/|\alpha|$, and
      simultaneous suppression of multiple crowded transitions remain open.
  - key: hyyppa2024fast
    where: >-
      Sections I and IV (PRX Quantum 5, 030353). Evaluates analytical pulse-shaping families (including FAST DRAG) for
      suppressing transmon leakage across multiple transitions and finite bandwidth, highlighting remaining limits on
      simultaneous ultra-fast gate duration, higher-level excitation, and hardware constraints.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a weakly anharmonic [[superconducting]] qubit (such as a transmon) modeled as a truncated nonlinear oscillator
with states $\{|0\rangle, |1\rangle, |2\rangle, \dots\}$ and anharmonicity $\alpha = \omega_{12} - \omega_{01}$ (plus,
in a multi-qubit processor, $K$ nearby spectator or crosstalk transitions at detunings $\{\Delta_m^{\mathrm{spec}}\}_{m=1}^K$).
In the frame rotating at the time-dependent drive frequency $\omega_d(t) = \omega_{01} - \delta(t)$ under a
two-quadrature microwave drive with in-phase component $\mathcal{E}_x(t)$, quadrature component $\mathcal{E}_y(t)$, and
detuning $\delta(t)$:

$$H(t) = \delta(t)\,\hat{n} + \alpha\, |2\rangle\langle 2| + \sum_{j \ge 3} \Delta_j\, |j\rangle\langle j|
+ \sum_{j \ge 1} \frac{\lambda_j}{2}\Big[\big(\mathcal{E}_x(t) - i\mathcal{E}_y(t)\big)|j-1\rangle\langle j| + \mathrm{h.c.}\Big], \qquad \hat{n} = \sum_{j \ge 1} j\,|j\rangle\langle j|,$$

where $\Delta_j = \omega_{0j} - j\omega_{01}$ (so $\Delta_3 \approx 3\alpha$ for a Duffing oscillator) and
$\lambda_1 = 1$, $\lambda_2 \approx \sqrt{2}$ for a transmon [@motzoi2009drag; @gambetta2011analytic].

**[[drag|Derivative Removal by Adiabatic Gate]] (DRAG)** transforms into a time-dependent dressed frame via
$V(t) = \exp[-i S(t)]$ designed to decouple the computational subspace $\{|0\rangle, |1\rangle\}$ from leakage states
at all times (with $S(0) = S(T) = 0$) [@motzoi2009drag; @theis2018drag]. At leading order in $|\mathcal{E}_x / \alpha|$,
this yields the famous derivative correction $\mathcal{E}_y(t) = -\dot{\mathcal{E}}_x(t) / \alpha$ (or a half-weight
variant trading leakage against AC Stark phase error) [@gambetta2011analytic; @chen2016leakage]. Eliminating leakage
and phase errors *exactly* across arbitrarily short duration $T$ or $K \ge 2$ unwanted transitions (e.g., $|1\rangle \to
|2\rangle$, $|2\rangle \to |3\rangle$, counter-rotating terms, and spectator qubits) requires solving a coupled
nonlinear hierarchy of ODEs in $S(t)$ [@theis2018drag].

**Question.** Given anharmonicity $\alpha$, $K$ unwanted transition frequencies $\{\Delta_m^{\mathrm{spec}}\}$, and
finite gate duration $T \sim 1/|\alpha|$ (plus finite control bandwidth), can one derive exact or constructively
convergent closed-form [[pulse-parametrization|analytic pulse shapes]] $\big(\mathcal{E}_x(t), \mathcal{E}_y(t),
\delta(t)\big)$ that simultaneously suppress leakage below a target error $\epsilon$ across all $K$ transitions while
preserving arbitrary target single-qubit (or two-qubit) [[gate-synthesis|gates]] and robustness to control-amplitude or
frequency drift [@theis2018drag; @hyyppa2024fast; @harutyunyan2026kam]?

## Why it matters

In superconducting transmons, typical anharmonicities are $|\alpha| / 2\pi \approx 200\text{–}300\;\mathrm{MHz}$,
meaning naive sub-$10\;\mathrm{ns}$ gates have spectral width comparable to $|\alpha|$ and leak heavily into
$|2\rangle$ and higher levels — an error that sits outside the standard Pauli error model of surface-code error
correction. Analytic DRAG-type waveforms are vastly preferred over black-box numerical pulses (like GRAPE) in scaled
processors because they depend on only a handful of experimentally calibratable parameters (amplitude, derivative weight,
and virtual-$Z$ phase) rather than hundreds of AWG pixels [@chen2016leakage; @hyyppa2024fast].

## Known results

**First- and fifth-order DRAG expansions.** Motzoi et al. introduced DRAG and solved the adiabatic-frame transformation
to lowest order, demonstrating orders-of-magnitude suppression of $|2\rangle$-state leakage [@motzoi2009drag]. Gambetta
et al. carried the Magnus/adiabatic expansion to fifth order, clarifying the distinction between eliminating leakage
versus eliminating phase errors — and proving that both cannot be simultaneously zeroed using $\mathcal{E}_y$ alone
without also allowing a time-dependent detuning $\delta(t)$ or virtual-$Z$ correction — and establishing the single-qubit
experimental benchmark verified by Chen et al. [@gambetta2011analytic; @chen2016leakage].

**Multiple crowded transitions and frequency-domain shaping.** To cancel $K$ simultaneous unwanted transitions (such as
higher transmon levels and spectator qubits in a frequency-crowded processor), Motzoi and Wilhelm introduced
higher-derivative and spectral-nulling generalizations — showing that nulling $K$ transitions at leading order requires
combinations of higher derivatives or $K$-tone corrections, at the cost of increased pulse smoothness requirements,
bandwidth, and sensitivity near $T \sim 1/|\alpha|$ [@motzoi2013frequency; @theis2016crowded; @theis2018drag].

**Analytical Fourier envelopes (FAST DRAG) and spectral optimization.** Hyyppä et al. introduced Fourier-ansatz
analytical envelopes (including FAST DRAG) that place explicit spectral suppression windows around target leakage and
multiphoton transitions while retaining a simple closed-form formula with minimal calibration parameters, cutting
single-qubit transmon gate leakage significantly at short durations without resorting to unconstrained numerical
optimization [@hyyppa2024fast].

**Iterative quantum KAM reformulation (superasymptotic convergence).** Harutyunyan and Guérin reformulated DRAG via an
iterative quantum Kolmogorov–Arnold–Moser (KAM) algorithm that embeds *any* two-level robust control pulse (such as
inverse-optimization RIO pulses, yielding "RDK" pulses) into a multilevel qubit [@harutyunyan2026kam]. They showed that
both multilevel leakage suppression and two-level parameter robustness are restored after only a few iterations — with
the error decaying as an asymptotic exponential (**superasymptotic**) series, even at relatively short durations, at
near-optimal pulse energy [@harutyunyan2026kam].

**What remains open.** Because the perturbation parameter $|\mathcal{E}_x / \alpha|$ ceases to be small as
$T \to 1/|\alpha|$ (where a $\pi$ pulse forces $|\mathcal{E}_x| \sim \pi |\alpha|$), asymptotic and KAM-style series
are only *superasymptotic* rather than globally convergent: truncating past the optimal order eventually diverges once
counter-rotating and higher-level effects mix strongly [@theis2018drag; @harutyunyan2026kam]. A general, exact analytic
solution of the full nonlinear counterdiabatic DRAG equations — and sharp analytic convergence/bandwidth limits for
simultaneously suppressing $K \ge 2$ crowded transitions, multiphoton excitations, and breakdown of the rotating-wave
approximation in ultra-fast single- and two-qubit gates — remains open [@theis2018drag; @hyyppa2024fast].

## Status

**Partial progress.** Perturbative expansions to fifth order [@gambetta2011analytic], multi-transition derivative/spectral
rules [@motzoi2013frequency; @theis2016crowded; @hyyppa2024fast], and superasymptotic iterative quantum KAM pulses
restoring two-level multirobustness [@harutyunyan2026kam] achieve sub-$10^{-4}$ leakage in broad practical regimes.
Exact analytic (or rigorously convergent) solutions at the ultra-fast limit $T \sim 1/|\alpha|$ with multiple crowded
transitions, non-RWA effects, and strict bandwidth limits remain open [@theis2018drag].
