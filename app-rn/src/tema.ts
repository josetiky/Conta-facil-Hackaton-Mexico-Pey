// Tema de QuickCoti: paletas claro/oscuro (+ alto contraste de cada una) y reglas para elegirlas.
// Puro (sin React Native) para probarlo con tsx: el contraste de cada paleta se verifica en tema.selftest.ts.
export type Tema = 'claro' | 'oscuro';
export const TEMA_PREDETERMINADO: Tema = 'claro';

export type Paleta = {
  bg: string; card: string; navy: string; text: string; sub: string; pri: string; priDark: string; onPri: string;
  soft: string; field: string; ok: string; okBg: string; warn: string; warnBg: string; bad: string; badBg: string; badFill: string;
  line: string; hair: string; track: string; placeholder: string; glassBg: string; glassLine: string; glow1: string; glow2: string;
};

// A · Índigo cálido: el índigo de siempre sobre fondo marfil, con cempasúchil de acento (tintes en ui.tsx).
const claro: Paleta = {
  bg: '#F7F5F0', card: '#FFFFFF', navy: '#17203A', text: '#1E2536', sub: '#5A6275', pri: '#4B4FD6', priDark: '#3A3EB8', onPri: '#FFFFFF',
  soft: '#ECEBFB', field: '#F1EFEA', ok: '#13795B', okBg: '#DDF3EA', warn: '#9A5300', warnBg: '#FDF0D8', bad: '#B91C1C', badBg: '#FEE2E2', badFill: '#B91C1C',
  line: '#E2DED3', hair: 'rgba(23,32,58,0.07)', track: '#E8E4DA', placeholder: '#857F73',
  glassBg: 'rgba(255,255,255,0.66)', glassLine: 'rgba(255,255,255,0.95)', glow1: '#8B8FF5', glow2: '#F2C879',
};
// B · Oscuro premium: azul marino casi negro, marfil y champaña.
const oscuro: Paleta = {
  bg: '#0E1424', card: '#172036', navy: '#F5F3EE', text: '#E8E6E1', sub: '#A3ACBD', pri: '#D8BE8A', priDark: '#E9D5A8', onPri: '#13213F',
  soft: '#262C40', field: '#1C2640', ok: '#4ADE80', okBg: '#0F2E1D', warn: '#FBBF24', warnBg: '#33270A', bad: '#F87171', badBg: '#3A1414', badFill: '#B91C1C',
  line: '#2A3450', hair: 'rgba(255,255,255,0.08)', track: '#2A3450', placeholder: '#7C869A',
  glassBg: 'rgba(255,255,255,0.07)', glassLine: 'rgba(255,255,255,0.16)', glow1: '#4F54E5', glow2: '#C9A96E',
};
// Alto contraste (sin vidrio ni brillo).
const contrasteClaro: Paleta = {
  bg: '#FFFFFF', card: '#FFFFFF', navy: '#000000', text: '#000000', sub: '#1F2937', pri: '#2A2DB0', priDark: '#1B1D85', onPri: '#FFFFFF',
  soft: '#DCDDFF', field: '#FFFFFF', ok: '#0B5D2A', okBg: '#C7F5D6', warn: '#7A3A00', warnBg: '#FFE38A', bad: '#8B0000', badBg: '#FFD0D0', badFill: '#8B0000',
  line: '#111827', hair: '#111827', track: '#D1D5DB', placeholder: '#374151',
  glassBg: '#FFFFFF', glassLine: '#111827', glow1: '#FFFFFF', glow2: '#FFFFFF',
};
const contrasteOscuro: Paleta = {
  bg: '#000000', card: '#000000', navy: '#FFFFFF', text: '#FFFFFF', sub: '#E5E7EB', pri: '#FFD979', priDark: '#FFE7A8', onPri: '#000000',
  soft: '#1A1A1A', field: '#000000', ok: '#5CFF8A', okBg: '#002A10', warn: '#FFD54A', warnBg: '#2A2000', bad: '#FF8080', badBg: '#2A0000', badFill: '#C00000',
  line: '#FFFFFF', hair: '#FFFFFF', track: '#6B7280', placeholder: '#D1D5DB',
  glassBg: '#000000', glassLine: '#FFFFFF', glow1: '#000000', glow2: '#000000',
};
// Modo para daltonismo: cambia TODA la paleta (color principal, botones, avisos y brillos).
// rojoverde: protanopia y deuteranopia (los más comunes) → azul y naranja, sin rojo ni verde.
// azulamarillo: tritanopia → turquesa y rojo frambuesa, sin azul ni amarillo.
export type Daltonismo = 'no' | 'rojoverde' | 'azulamarillo';
type Cambios = Partial<Paleta>;
const RV_CLARO: Cambios = { pri: '#1F56C4', priDark: '#17439A', soft: '#E3EBFA', ok: '#0A5BAD', okBg: '#DCEBFA', bad: '#B33C00', badBg: '#FDE3D3', badFill: '#B33C00', warn: '#6E5600', warnBg: '#FBF0C2', glow1: '#6FA0EE', glow2: '#F2B35E' };
const RV_OSCURO: Cambios = { pri: '#8DB3FF', priDark: '#B5CEFF', onPri: '#0B1E44', soft: '#1D2A45', ok: '#7CBBFF', okBg: '#0E2440', bad: '#FF9A5C', badBg: '#3A1E0A', badFill: '#B33C00', warn: '#F5D547', warnBg: '#2E2800', glow1: '#3A6FD8', glow2: '#C98A3E' };
const RV_CONTRASTE_CLARO: Cambios = { pri: '#0B3FA8', priDark: '#082F80', soft: '#D6E2FF', ok: '#00449E', okBg: '#CFE3FF', bad: '#8A2E00', badBg: '#FFD9C2', badFill: '#8A2E00', warn: '#574500', warnBg: '#FFE38A' };
const RV_CONTRASTE_OSCURO: Cambios = { pri: '#9CC2FF', priDark: '#C4DAFF', ok: '#8CCBFF', okBg: '#001A33', bad: '#FFA066', badBg: '#2A1000', badFill: '#B33C00', warn: '#FFE14A', warnBg: '#2A2000' };
const AA_CLARO: Cambios = { pri: '#00727F', priDark: '#005761', soft: '#DDF1F3', ok: '#2F6B2F', okBg: '#E1F0DE', bad: '#B3261E', badBg: '#FBE2E0', badFill: '#B3261E', warn: '#8F3B12', warnBg: '#FBE6DD', glow1: '#5FB8C2', glow2: '#F29AA8' };
const AA_OSCURO: Cambios = { pri: '#5FD3DE', priDark: '#9BE6EC', onPri: '#002A30', soft: '#16343A', ok: '#8FD48A', okBg: '#13301A', bad: '#FF8A80', badBg: '#3A1414', badFill: '#B3261E', warn: '#FFB38A', warnBg: '#3A200F', glow1: '#1F8F9A', glow2: '#B0506A' };
const AA_CONTRASTE_CLARO: Cambios = { pri: '#005661', priDark: '#003F47', soft: '#CDEDF0', ok: '#1F5A1F', okBg: '#D3EDCE', bad: '#8B0000', badBg: '#FFD0D0', badFill: '#8B0000', warn: '#6A2E00', warnBg: '#FFDCC8' };
const AA_CONTRASTE_OSCURO: Cambios = { pri: '#6FE3EE', priDark: '#A6F0F5', ok: '#8FE08A', okBg: '#002A10', bad: '#FF8080', badBg: '#2A0000', warn: '#FFB38A', warnBg: '#2A1400' };

export const PALETAS = {
  claro, oscuro, contrasteClaro, contrasteOscuro,
  rojoverdeClaro: { ...claro, ...RV_CLARO } as Paleta,
  rojoverdeOscuro: { ...oscuro, ...RV_OSCURO } as Paleta,
  rojoverdeContrasteClaro: { ...contrasteClaro, ...RV_CONTRASTE_CLARO } as Paleta,
  rojoverdeContrasteOscuro: { ...contrasteOscuro, ...RV_CONTRASTE_OSCURO } as Paleta,
  azulamarilloClaro: { ...claro, ...AA_CLARO } as Paleta,
  azulamarilloOscuro: { ...oscuro, ...AA_OSCURO } as Paleta,
  azulamarilloContrasteClaro: { ...contrasteClaro, ...AA_CONTRASTE_CLARO } as Paleta,
  azulamarilloContrasteOscuro: { ...contrasteOscuro, ...AA_CONTRASTE_OSCURO } as Paleta,
};
/** Tipo de daltonismo activo (acepta el valor viejo true = rojo-verde). */
export const tipoDaltonismo = (d: unknown): Daltonismo => (d === true ? 'rojoverde' : d === 'rojoverde' || d === 'azulamarillo' ? d : 'no');

// Contraste WCAG 2.x entre dos colores #RRGGBB.
function luminancia(hex: string): number {
  const h = hex.replace('#', '');
  const canal = (i: number) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * canal(0) + 0.7152 * canal(2) + 0.0722 * canal(4);
}
export function contraste(a: string, b: string): number {
  const la = luminancia(a); const lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function elegirPaleta(a: { theme?: Tema; highContrast: boolean; daltonismo?: Daltonismo | boolean }, reducirTransparencia: boolean): { colores: Paleta; oscuro: boolean; vidrio: boolean } {
  const os = a.theme === 'oscuro';
  const hc = !!a.highContrast;
  const d = tipoDaltonismo(a.daltonismo);
  const P = PALETAS as Record<string, Paleta>;
  const base = hc ? (os ? 'ContrasteOscuro' : 'ContrasteClaro') : os ? 'Oscuro' : 'Claro';
  const colores = d === 'no' ? P[base.charAt(0).toLowerCase() + base.slice(1)] : P[d + base];
  return { colores, oscuro: os, vidrio: !hc && !reducirTransparencia };
}

export function modoVidrio(vidrio: boolean, liquidDisponible: boolean): 'liquid' | 'translucido' | 'solido' {
  if (!vidrio) return 'solido';
  return liquidDisponible ? 'liquid' : 'translucido';
}
