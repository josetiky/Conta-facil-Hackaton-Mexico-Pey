import { leerNombre, limpiarPerfil, nombreNegocio, SIN_NOMBRE } from './perfil';
import { detectarExtras, leerRespuestaExtras } from './configurador';
import { plural } from '../types';
let ok = 0, mal = 0;
const caso = (n: string, v: boolean) => { v ? ok++ : mal++; console.log(v ? '✔' : '✘', n); };
const TARJETA = 'Tengo una tienda de abarrotes, me surte Bimbo y Coca-Cola y quiero llevar mi inventario';

for (const m of ['el nombre', { a: 'el nombre' }, null, undefined, 5, ['x', null, 3]]) {
  const p = limpiarPerfil({ missing_info: m }); caso(`missing_info ${JSON.stringify(m)} → lista`, Array.isArray(p.missing_info) && typeof p.missing_info.join(', ') === 'string');
}
caso('payment_methods como texto → lista', limpiarPerfil({ payment_methods: 'efectivo, codi' }).payment_methods.join('|') === 'efectivo|codi');
caso('perfil nulo no truena', limpiarPerfil(null).business_name === SIN_NOMBRE);
caso('terminología rara usa la de siempre', limpiarPerfil({ terminology: { sale: { a: 1 } } }).terminology.sale === 'Venta');
caso('módulos: solo booleanos; ventas y compras siempre', (() => { const m = limpiarPerfil({ modules: { inventory: 'sí', quotes: true, sales: false } }).modules; return m.inventory === false && m.quotes && m.sales && m.rentals === undefined; })());
caso('la frase de la tarjeta no es el nombre', nombreNegocio(TARJETA, [TARJETA]) === SIN_NOMBRE);
caso('el giro de la tarjeta no es el nombre', nombreNegocio('Tienda de abarrotes', [TARJETA]) === SIN_NOMBRE);
caso('nombre real se respeta', nombreNegocio('Fonda Lupita', ['Se llama Fonda Lupita y vendo comida corrida']) === 'Fonda Lupita');
caso('nombre dentro de una frase se respeta', nombreNegocio('La Esquina', ['Tengo una tienda que se llama La Esquina']) === 'La Esquina');
caso('leerNombre quita «se llama»', leerNombre('Se llama Abarrotes Lupita.') === 'Abarrotes Lupita' && leerNombre('El Buen Sabor') === 'El Buen Sabor');
for (const [a, b] of [['Venta', 'Ventas'], ['Venta de platos', 'Ventas de platos'], ['Platos', 'Platos'], ['Trabajo', 'Trabajos'], ['Orden', 'Ordenes'], ['Reparación', 'Reparaciónes'.replace('ónes', 'ones')], ['', '']]) caso(`plural «${a}» → «${b}»`, plural(a) === b);
const ex = (t: string) => { const e = detectarExtras(t); return `${e.rentals}/${e.delivery}`; };
caso('«no rento ni hago entregas» no enciende nada', ex('no rento nada ni hago entregas a domicilio') === 'null/null');
caso('«hago entregas a domicilio» enciende entregas', ex('vendo comida corrida y hago entregas a domicilio') === 'null/true');
caso('un «no» de otra frase no estorba', ex('no manejo inventario. hago entregas a domicilio') === 'null/true');
caso('respuesta «no hago entregas» → nada', (() => { const e = leerRespuestaExtras('no hago entregas'); return !e.rentals && !e.delivery; })());
console.log(`${ok}/${ok + mal}`); if (mal) process.exit(1);
