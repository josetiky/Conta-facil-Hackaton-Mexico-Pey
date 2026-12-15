// "Cómo usar la app": temas que se abren al tocarlos, en palabras sencillas (Más → Cómo usar la app).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { buzz } from '../a11y';
import { Icon, type IconName } from '../icons';
import { C, fs, HermesLogo, IconoTinte, P, Panel, Row, Screen, Small, T, type Tinte } from '../ui';

type Tema = { id: string; titulo: string; corto: string; icon: IconName; tint: Tinte; puntos: string[] };

function temas(inventario: boolean, compra: string): Tema[] {
  const c = compra.toLowerCase();
  return [
    { id: 'cobrar', titulo: 'Cobrar', corto: 'Cómo registrar una venta', icon: 'cash', tint: 'indigo', puntos: [
      'Toca Ventas en Inicio y luego "Cobrar ahora".',
      'Escribe qué vendes: el artículo, la cantidad con − y +, y el precio por pieza. El total se calcula solo. Si vendes varias cosas, toca "Agregar artículo".',
      'Elige cómo te paga. Te recomendamos CoDi: tu cliente escanea el QR con la app de su banco y el dinero llega a tu cuenta.',
      'El botón "CoDi con tu banco (Pey)" cobra dinero real: cuando el banco confirma el pago, la venta se guarda sola y el pedido queda "listo para entregar". El que dice SIMULADO es solo de respaldo y no mueve dinero.',
      'Antes de guardar te pedimos confirmar, porque una venta registrada ya no se puede cambiar.'] },
    { id: 'ventas', titulo: 'Ventas y cotizaciones', corto: '¿Cuál es la diferencia?', icon: 'doc', tint: 'coral', puntos: [
      'Venta: te pagan en ese momento. Aparece en Ventas → Cobradas y suma a lo que ganaste.',
      'Cotización: le das un presupuesto a tu cliente y te paga después, o te deja un anticipo.',
      'Las cotizaciones esperan en Ventas → Por cobrar. No cuentan como ganancia hasta que te paguen.',
      'Cuando te pagan todo, la cotización queda como Pagada y se suma a tus ventas. Si el cliente ya no la quiere, la cancelas.'] },
    inventario
      ? { id: 'inventario', titulo: 'Inventario y surtido', corto: 'Lo que tienes y lo que compras', icon: 'box', tint: 'oro', puntos: [
        `Lo que le compras a tu proveedor se registra con "Registrar ${c}": tómale foto a la nota, elige la foto de tu galería o escríbela a mano.`,
        'Con la foto, la app lee los productos y los precios; tú los revisas antes de guardar.',
        'Al guardar la nota, los productos se suman a "Lo que tienes" y la nota queda en "Lo que compraste". Cuando vendes, bajan solos. Si algo está por acabarse, te avisamos.'] }
      : { id: 'inventario', titulo: compra, corto: 'Lo que le compras a tu proveedor', icon: 'cart', tint: 'oro', puntos: [
        `En la pestaña ${compra} registras las notas de tu proveedor: tómale foto a la nota o escríbela a mano.`,
        'Con la foto, la app lee los datos; tú los revisas antes de guardar.'] },
    { id: 'ganas', titulo: 'Cuánto ganas', corto: 'La tarjeta de la semana en Inicio', icon: 'target', tint: 'verde', puntos: [
      `Cobraste es todo lo que vendiste. Pagaste en ${c} es lo de tus notas de proveedor. Ganaste es la resta de los dos.`,
      'Impuestos estimados es un cálculo aproximado de IVA e ISR (RESICO). Confírmalo con tu contador. Lo ajustas en Más → Ajustes.',
      'No escribes nada ahí: se llena solo con lo que registras. Para ver más detalle toca "Ver estadísticas".'] },
    { id: 'ultimo', titulo: 'Lo último que registraste', corto: 'La lista de abajo en Inicio', icon: 'clock', tint: 'indigo', puntos: [
      'Cada venta y cada nota de proveedor que guardas aparece ahí, de la más nueva a la más vieja.',
      'Verde con + es dinero que entró. Con − es dinero que salió.'] },
    { id: 'hermes', titulo: 'Hermes, tu asistente', corto: 'Háblale o escríbele', icon: 'sparkles', tint: 'oro', puntos: [
      'Toca Hermes y pregúntale: "¿cuánto vendí hoy?" o pídele "cobra 50 pesos de un refresco".',
      'Funciona con inteligencia artificial dentro de tu iPhone: tus datos no salen del teléfono.',
      'Toca la bocina para que te lea las respuestas en voz alta.'] },
    { id: 'seguridad', titulo: 'Seguridad de tus registros', corto: 'Nadie cambia un monto a escondidas', icon: 'shield', tint: 'verde', puntos: [
      'Cada venta y cada nota se guarda con un sello digital, como una cadena: si alguien cambia un monto después, la cadena se rompe.',
      'En Más → Seguridad de tus registros puedes revisar que todo esté igual que cuando lo guardaste.'] },
    { id: 'mas', titulo: 'Más, ajustes y empezar de nuevo', corto: 'Lo que está en la pestaña Más', icon: 'sliders', tint: 'coral', puntos: [
      'Ahí están Estadísticas, Mis datos y Accesibilidad (letra más grande, alto contraste, voz y vibración).',
      '"Volver a entrevistarme" hace que Hermes vuelva a armar tu app.',
      '"Borrar todo" elimina tu negocio y tus datos de este iPhone. Para que no pase por accidente, te pide escribir BORRAR.',
      'Si estás viendo un ejemplo, toca "Salir del ejemplo" en la franja de arriba para armar tu propia app.'] },
  ];
}

export default function AyudaScreen() {
  const prof = useStore((s) => s.profile);
  const [abierto, setAbierto] = useState<string | null>('cobrar');
  const lista = temas(!!prof?.modules.inventory, prof?.terminology.purchase ?? 'Compras');
  return (
    <Screen padTop={false}>
      <Row style={{ gap: 10, marginBottom: 4 }}>
        <HermesLogo size={40} />
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={{ flex: 1, fontSize: fs(28), fontWeight: '900', color: C.navy, letterSpacing: -0.6 }}>Cómo usar la app</Text>
      </Row>
      <P color={C.sub} style={{ marginBottom: 14 }}>Toca un tema para ver cómo funciona.</P>
      {lista.map((t) => {
        const ab = abierto === t.id;
        return (
          <Panel key={t.id} style={{ borderWidth: 2, borderColor: ab ? (T.hc ? C.navy : C.pri) : T.hc ? C.line : 'transparent', marginBottom: 10 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${t.titulo}. ${t.corto}`} accessibilityState={{ expanded: ab }}
              onPress={() => { buzz('tap'); setAbierto(ab ? null : t.id); }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 14, paddingVertical: 10 }}>
              <IconoTinte name={t.icon} tint={t.tint} size={40} />
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.5} style={{ fontSize: fs(17), fontWeight: '800', color: C.navy }}>{t.titulo}</Text>
                <Small>{t.corto}</Small>
              </View>
              <View style={{ transform: [{ rotate: ab ? '90deg' : '0deg' }] }}><Icon name="chevron" size={18} color={C.sub} /></View>
            </Pressable>
            {ab ? (
              <View style={{ paddingLeft: 66, paddingRight: 16, paddingBottom: 16, gap: 8 }}>
                {t.puntos.map((x, i) => <P key={i} size={15}>{x}</P>)}
              </View>
            ) : null}
          </Panel>
        );
      })}
    </Screen>
  );
}
