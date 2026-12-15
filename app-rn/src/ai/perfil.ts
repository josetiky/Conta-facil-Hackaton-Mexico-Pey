// Deja el perfil que devuelve Hermes (LLM) con la forma que espera la app. El modelo a veces manda «missing_info» como texto
// u objeto y la pantalla de revisión tronaba; y como la primera pregunta junta nombre y giro, al tocar una tarjeta de giro
// tomaba la frase completa como nombre del negocio. Puro (tsx).
import { defaultProfile, type BusinessProfile } from '../types';

export const SIN_NOMBRE = 'Mi negocio';
const N = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const texto = (v: any) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');

const lista = (v: any): string[] => {
  const xs = Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : typeof v === 'string' ? v.split(',') : [];
  return [...new Set(xs.map(texto).filter(Boolean))];
};

const FRASE = /^(yo |tengo|soy|somos|vendo|vendemos|rento|rentamos|hago|hacemos|doy|me dedico|quiero|es una?|una? )\b/;
/** Nombre del negocio, o «Mi negocio» si lo que llegó es la descripción del giro («Tengo una tienda de abarrotes…»). */
export function nombreNegocio(v: any, respuestas: string[] = []): string {
  const n = texto(v), k = N(n);
  if (!k || k === N(SIN_NOMBRE) || FRASE.test(k) || n.length > 40) return SIN_NOMBRE;
  // «Tienda de abarrotes» sacado de «Tengo una tienda de abarrotes, me surte…» es el giro, no el nombre
  if (respuestas.some((r) => FRASE.test(N(r)) && N(r).split(/[,.;]/)[0].endsWith(' ' + k) && !/(se llama|llamad[oa]|nombre)/.test(N(r)))) return SIN_NOMBRE;
  return n;
}

/** Respuesta a «¿Cómo se llama tu negocio?»: quita «se llama…», «mi negocio es…». */
export function leerNombre(respuesta: string): string {
  const n = respuesta.trim().replace(/^(mi negocio |el negocio |la tienda )?(se llama|es|le puse|nombre:)\s+/i, '').replace(/[.\s]+$/, '').slice(0, 40).trim();
  return n || SIN_NOMBRE;
}

export function limpiarPerfil(crudo: any, respuestas: string[] = []): BusinessProfile {
  const d = defaultProfile();
  const x = crudo && typeof crudo === 'object' && !Array.isArray(crudo) ? crudo : {};
  const obj = (v: any) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const term = { ...d.terminology };
  for (const k of Object.keys(term) as (keyof typeof term)[]) term[k] = texto(obj(x.terminology)[k]) || term[k];
  const mods: any = { ...d.modules };
  for (const [k, v] of Object.entries(obj(x.modules))) if (typeof v === 'boolean') mods[k] = v;
  const pagos = lista(x.payment_methods), entrada = lista(x.intake_modes), unidades = lista(x.units);
  return {
    ...d, ...x, business_name: nombreNegocio(x.business_name, respuestas), giro: texto(x.giro) || d.giro,
    modules: { ...mods, sales: true, purchases: true }, terminology: term,
    payment_methods: pagos.length ? pagos : d.payment_methods, intake_modes: entrada.length ? entrada : d.intake_modes,
    suppliers: lista(x.suppliers), units: unidades.length ? unidades : d.units, missing_info: lista(x.missing_info),
    digital_only_sector: x.digital_only_sector === true,
  };
}
