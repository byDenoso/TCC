/** Shared reference values, separate from idealized models and dynamic measurements. */
// JPL: https://ssd.jpl.nasa.gov/planets/approx_pos.html (J2000 semieixos, au)
// JPL: https://ssd.jpl.nasa.gov/planets/phys_par.html (períodos siderais, anos julianos).
export const PLANETAS_REFERENCIA = [
  { name: 'Mercúrio', a: 0.3871, years: 0.2408467 },
  { name: 'Vênus', a: 0.72334, years: 0.61519726 },
  { name: 'Terra', a: 1.0, years: 1.0000174 },
  { name: 'Marte', a: 1.52371, years: 1.8808476 },
  { name: 'Júpiter', a: 5.20289, years: 11.862615 },
  { name: 'Saturno', a: 9.53668, years: 29.447498 },
  { name: 'Urano', a: 19.18916, years: 84.016846 },
  { name: 'Netuno', a: 30.06992, years: 164.79132 },
] as const;

// https://science.nasa.gov/moon/by-the-numbers/ (distância orbital média).
export const LUA_DISTANCIA_KM = 384400;
// Fixsen (2009), https://arxiv.org/abs/0911.1955 (2.72548 ± 0.00057 K).
export const T_CMB_K = 2.7255;
// Planck 2018, https://arxiv.org/abs/1807.06209 (ΛCDM, aprox. 13.8 Ganos).
export const IDADE_UNIVERSO_BILHOES_ANOS = 13.8;
// Máximo de B_nu (densidade espectral por frequência), não de B_lambda.
// h e k_B são constantes exatas do SI.
export function picoWienGHz(temperaturaK: number) {
  return 2.8214393721220787 * 1.380649e-23 * temperaturaK / 6.62607015e-34 / 1e9;
}
