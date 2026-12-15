// Pruebas: Hermes × Pey (perfil que enciende el cobro CoDi con Pey y frase de confirmación de pago).
// Ejecuta: npx tsx src/ai/pey.selftest.ts
import { activarCobroEntrega, conceptoParaPey, entregaPedidos, estadoAlPagar, fraseConfirmacionFija, pesosHablados, usaCobroPey, validarFrase } from './pey';
import { configurar } from './configurador';
import { HERRERO, TIENDITA, defaultProfile } from '../types';

const casos: { name: string; pass: boolean }[] = [];
function caso(name: string, fn: () => boolean) { let pass = false; try { pass = fn(); } catch (e) { console.log(e); pass = false; } casos.push({ name, pass }); }

caso('Herrero (trabajos a la medida) → enciende Pey, agrega CoDi y estado listo_para_entregar', () => {
  const p = activarCobroEntrega(HERRERO);
  return usaCobroPey(p) && p.payment_methods.includes('codi') && estadoAlPagar(p) === 'listo_para_entregar';
});
caso('Entregas a domicilio → enciende Pey', () => usaCobroPey(activarCobroEntrega({ ...defaultProfile(), modules: { ...defaultProfile().modules, delivery: true } })));
caso('Lo dijo en la entrevista ("me encargan pasteles y los recogen") → enciende Pey', () =>
  usaCobroPey(activarCobroEntrega(defaultProfile(), 'Me encargan pasteles y los recogen el sábado')));
caso('Tiendita sin entregas → no enciende Pey (y no hay estado al pagar)', () => {
  const p = activarCobroEntrega(TIENDITA, 'Vendo abarrotes, me surte Bimbo');
  return !usaCobroPey(p) && p.modules.cobro_pey === false && estadoAlPagar(p) === null && !entregaPedidos(TIENDITA);
});
caso('Si el dueño ya lo apagó, Hermes no lo vuelve a prender', () => {
  const p = activarCobroEntrega({ ...HERRERO, modules: { ...HERRERO.modules, cobro_pey: false } });
  return !usaCobroPey(p);
});
caso('Perfil nulo → sin Pey, sin tronar', () => !usaCobroPey(null) && estadoAlPagar(undefined) === null);
caso('El Configurador lo anuncia en el mensaje de bienvenida', () => configurar(activarCobroEntrega(HERRERO)).mensajeBienvenida.includes('CoDi (Pey)'));

caso('Pesos hablados', () => pesosHablados(50) === '50 pesos' && pesosHablados(1) === '1 peso' && pesosHablados(0.01) === '1 centavo'
  && pesosHablados(1250.5) === '1,250 pesos con 50 centavos');
caso('Frase fija del herrero: "El trabajo de la puerta está listo para entregar"', () =>
  fraseConfirmacionFija(HERRERO, { concept: 'La puerta', amount: 0.01 }) === 'Pagado, 1 centavo. El trabajo de la puerta está listo para entregar.');
caso('Frase fija con vocabulario femenino ("Venta" → lista)', () =>
  fraseConfirmacionFija(TIENDITA, { concept: 'Dos tortas', amount: 50 }) === 'Pagado, 50 pesos. La venta de dos tortas está lista para entregar.');
caso('Frase fija sin perfil ni concepto', () => fraseConfirmacionFija(null, { concept: '', amount: 10 }) === 'Pagado, 10 pesos. El pedido está listo para entregar.');

const v = { concept: 'Puerta 2x1', amount: 50 };
caso('IA: frase buena pasa (y se le quitan comillas)', () => validarFrase('"Pagado. El trabajo de la puerta 2x1 ya está listo para entregar"', v) === 'Pagado. El trabajo de la puerta 2x1 ya está listo para entregar.');
caso('IA: con <think> y monto correcto pasa', () => validarFrase('<think>ok</think>Pagado, 50 pesos: tu trabajo está listo para entregar.', v) !== null);
caso('IA: monto inventado → se rechaza', () => validarFrase('Pagado, 500 pesos. Listo para entregar.', v) === null);
caso('IA: no empieza con Pagado o no dice entregar → se rechaza', () => validarFrase('Listo, ya pagaron.', v) === null && validarFrase('Pagado. Gracias.', v) === null);
caso('IA: frase larguísima → se rechaza', () => validarFrase('Pagado ' + 'muy '.repeat(60) + 'listo para entregar', v) === null);

caso('A Pey sin nombre: entrega a domicilio', () => conceptoParaPey('1 × 2 comidas a domicilio (Juan) + envío $20.00', ['Juan']) === '1 × 2 comidas a domicilio + envío $20.00');
caso('A Pey sin nombre: cotización', () => conceptoParaPey('Anticipo COT-0003 · Juan Pérez', ['Juan Pérez']) === 'Anticipo COT-0003');
caso('A Pey sin nombre: renta y nombre largo (se quita antes de recortar)', () => conceptoParaPey('Renta: 50 sillas, 5 mesas (María Guadalupe Hernández)', ['María Guadalupe Hernández']) === 'Renta: 50 sillas, 5 mesas');
caso('A Pey: no rompe palabras que contienen el nombre, ni queda vacío', () => conceptoParaPey('Pan Anaranjado', ['Ana']) === 'Pan Anaranjado' && conceptoParaPey('Ana', ['Ana']) === 'Venta');
caso('A Pey: máximo 40 caracteres', () => conceptoParaPey('x'.repeat(60)).length === 40);

const malos = casos.filter((t) => !t.pass);
for (const t of malos) console.log(`✘ ${t.name}`);
console.log(`${casos.length - malos.length}/${casos.length} casos pasan`);
if (!malos.length) console.log('OK pey');
process.exit(malos.length ? 1 : 0);
