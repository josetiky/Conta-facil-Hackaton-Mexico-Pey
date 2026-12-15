// Hermes × Pey: lógica pura (sin QVAC ni React Native, corre con tsx) para el camino "Negocios que cobran y entregan".
//  1) Si la entrevista deja ver que el negocio entrega pedidos o trabajos, el perfil enciende "Cobrar con CoDi (Pey)"
//     y, al pagarse, el pedido pasa a "listo_para_entregar".
//  2) Frase hablada de confirmación de pago con el vocabulario del negocio. La versión con IA vive en hermes.ts
//     (fraseConfirmacionPago) y usa estas reglas para validar lo que diga el modelo; si no pasa, usa la frase fija.
import type { BusinessProfile } from '../types';

/** Estado del pedido al confirmarse el pago (mismo nombre que DeliveryStatus en types.ts). */
export const ESTADO_AL_PAGAR = 'listo_para_entregar' as const;

/** Lo mínimo de una venta que necesita la frase (compatible con Sale de types.ts). */
export type VentaPagada = { concept: string; amount: number };

/** Concepto que sale hacia Pey, SIN los nombres de clientes que la app conoce (la venta y la bitácora locales sí los conservan).
 *  «2 comidas a domicilio (Juan) + envío $20» → «2 comidas a domicilio + envío $20»; «Anticipo COT-0003 · Juan» → «Anticipo COT-0003».
 *  Se quita antes de recortar a 40 caracteres para que no quede medio nombre. */
export function conceptoParaPey(concepto: string, clientes: (string | null | undefined)[] = []): string {
  let c = concepto;
  const nombres = [...new Set(clientes.map((n) => (n ?? '').trim()).filter((n) => n.length > 1))].sort((a, b) => b.length - a.length);
  for (const n of nombres) {
    c = c.split(`(${n})`).join('').split(`· ${n}`).join('');
    const e = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    c = c.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${e}(?![\\p{L}\\p{N}])`, 'giu'), '$1');
  }
  c = c.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').replace(/^[\s·,]+|[\s·,]+$/g, '');
  return c.slice(0, 40).trim() || 'Venta';
}

const sinAcentos = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// Palabras de "entrego pedidos o trabajos" (además de modules.delivery y modules.quotes que trae el perfil)
const PEDIDOS = ['pedido', 'encargo', 'encargan', 'recoge', 'recogen', 'recoger', 'entrega', 'entrego', 'entregamos', 'domicilio',
  'reparto', 'envio', 'a la medida', 'sobre pedido', 'por encargo', 'apartado'];

/** ¿El negocio entrega pedidos o trabajos? (Hermes lo detecta en el perfil o en lo que dijo el dueño). */
export function entregaPedidos(p: BusinessProfile, textoUsuario = ''): boolean {
  if (p.modules.delivery || p.modules.quotes) return true;
  const t = ' ' + sinAcentos(textoUsuario) + ' ';
  return PEDIDOS.some((w) => t.includes(w));
}

/** Enciende "Cobrar con CoDi (Pey)" si el negocio entrega pedidos. No apaga nada que el dueño ya haya decidido. */
export function activarCobroEntrega(p: BusinessProfile, textoUsuario = ''): BusinessProfile {
  if (typeof p.modules.cobro_pey === 'boolean') return p; // ya lo decidió el dueño o una corrida anterior
  if (!entregaPedidos(p, textoUsuario)) return { ...p, modules: { ...p.modules, cobro_pey: false } };
  const pagos = p.payment_methods.includes('codi') ? p.payment_methods : [...p.payment_methods, 'codi'];
  return { ...p, payment_methods: pagos, modules: { ...p.modules, cobro_pey: true } };
}

/** Bandera que lee SaleScreen: mostrar el botón de cobro con Pey. */
export const usaCobroPey = (p: BusinessProfile | null | undefined) => !!p?.modules?.cobro_pey;

/** Estado al que pasa el pedido cuando Pey dice PAID (null si el perfil no usa el flujo de entrega). */
export const estadoAlPagar = (p: BusinessProfile | null | undefined) => (usaCobroPey(p) ? ESTADO_AL_PAGAR : null);

// ─── Frase de confirmación ───
/** "50 pesos", "1,250 pesos con 50 centavos" (para leer en voz alta). */
export function pesosHablados(n: number): string {
  const v = Math.round((Number(n) || 0) * 100);
  const p = Math.floor(v / 100), c = v % 100;
  const ps = `${p.toLocaleString('es-MX')} ${p === 1 ? 'peso' : 'pesos'}`;
  return c ? (p ? `${ps} con ${c} ${c === 1 ? 'centavo' : 'centavos'}` : `${c} ${c === 1 ? 'centavo' : 'centavos'}`) : ps;
}

/** "Trabajo" → El trabajo … listo; "Venta" → La venta … lista. */
function sujeto(sale: string) {
  const s = (sale || 'Pedido').trim().toLowerCase();
  const fem = /a$/.test(s) && !/(ema|ama)$/.test(s);
  return { art: fem ? 'La' : 'El', s, listo: fem ? 'lista' : 'listo' };
}

/** Frase fija (respaldo MOCK o si la IA dijo algo raro): "Pagado, 50 pesos. El trabajo de la puerta está listo para entregar." */
export function fraseConfirmacionFija(perfil: BusinessProfile | null | undefined, venta: VentaPagada): string {
  const { art, s, listo } = sujeto(perfil?.terminology?.sale ?? 'Pedido');
  const c = (venta.concept || '').trim().replace(/[.\s]+$/, '').slice(0, 60);
  const de = c ? ` de ${c.charAt(0).toLowerCase()}${c.slice(1)}` : '';
  return `Pagado, ${pesosHablados(venta.amount)}. ${art} ${s}${de} está ${listo} para entregar.`;
}

export const CONFIRMACION_SYSTEM = 'Eres Hermes, el asistente de un negocio pequeño en México. Acaba de llegar un pago por CoDi. ' +
  'Escribe UNA sola frase corta en español (máximo 20 palabras) para decirla en voz alta al dueño: empieza con "Pagado", ' +
  'usa las palabras del negocio y di que el pedido está listo para entregar. No inventes montos ni datos. Solo la frase, sin comillas.';

export function promptConfirmacion(perfil: BusinessProfile | null | undefined, venta: VentaPagada) {
  return `NEGOCIO: ${perfil?.business_name ?? 'Mi negocio'} (${perfil?.giro ?? 'otro'})\n` +
    `ASÍ LE DICE A LO QUE COBRA: ${perfil?.terminology?.sale ?? 'Venta'}; A LO QUE VENDE: ${perfil?.terminology?.item ?? 'Producto'}\n` +
    `CONCEPTO: ${venta.concept}\nMONTO: ${pesosHablados(venta.amount)}`;
}

/** Limpia la frase del modelo; devuelve null si no sirve (y entonces se usa la fija). */
export function validarFrase(texto: string, venta: VentaPagada): string | null {
  let t = (texto || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/<\/?think>/g, '').replace(/["“”«»`*]/g, '').trim();
  t = t.split('\n').map((x) => x.trim()).filter(Boolean)[0] ?? '';
  if (!t || t.length > 160) return null;
  const n = sinAcentos(t);
  if (!n.startsWith('pagad') || !n.includes('entreg')) return null;
  // No puede inventar montos: cualquier número tiene que ser el del cobro
  const v = Math.round(venta.amount * 100) / 100;
  const validos = new Set([String(Math.floor(v)), Math.floor(v).toLocaleString('es-MX'), v.toFixed(2), String(Math.round((v % 1) * 100))]);
  for (const x of venta.concept.match(/\d[\d,]*(?:\.\d+)?/g) ?? []) validos.add(x); // números del concepto ("puerta 2x1")
  const nums = t.match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
  if (nums.some((x) => !validos.has(x))) return null;
  return /[.!]$/.test(t) ? t : t + '.';
}
