// "Cómo usar la app": guía por sección (Más → Cómo usar la app). Cada tema tiene un resumen de una línea,
// pasos numerados cuando es un proceso y datos clave cuando es una explicación. Solo aparecen los módulos que el negocio tiene activos.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { buzz } from '../a11y';
import { Icon, type IconName } from '../icons';
import type { BusinessProfile } from '../types';
import { C, fs, IconoTinte, P, Panel, Screen, Small, T, type Tinte } from '../ui';

type Tema = { id: string; titulo: string; resumen: string; icon: IconName; tint: Tinte; pasos?: string[]; datos?: string[]; nota?: string };

function temas(p: BusinessProfile | null): Tema[] {
  const m = p?.modules;
  const compra = p?.terminology.purchase ?? 'Compras';
  const c = compra.toLowerCase();
  const lista: (Tema | null)[] = [
    { id: 'cobrar', titulo: 'Cobrar', resumen: 'Registra una venta y recibe el pago.', icon: 'cash', tint: 'indigo', pasos: [
      'En Inicio, toca Ventas y después "Cobrar ahora".',
      'Agrega cada artículo con su cantidad y precio. El total se calcula automáticamente.',
      'Elige el método de pago. Con "CoDi con tu banco (Pey)", el cliente escanea el QR desde la app de su banco y el pago se confirma automáticamente.',
      'Confirma la venta. Una vez registrada, no se puede modificar.'],
      nota: '"CoDi QR (simulado)" es una opción de respaldo para pruebas: no mueve dinero.' },
    { id: 'ventas', titulo: 'Ventas y cotizaciones', resumen: 'Una venta se paga al momento; una cotización, después.', icon: 'doc', tint: 'coral', datos: [
      'Cobradas: ventas ya pagadas.',
      'Por cobrar: cotizaciones pendientes de pago. No cuentan como ingreso hasta que se pagan.',
      'Para crear una cotización: Ventas → Por cobrar → "Hacer una cotización". Puedes pedir un anticipo.',
      'Una cotización pagada por completo pasa a Pagada. Si el cliente no continúa, puedes cancelarla.'] },
    m?.inventory
      ? { id: 'inventario', titulo: 'Inventario', resumen: 'Controla tus existencias y lo que compras a tus proveedores.', icon: 'box', tint: 'oro', pasos: [
        `En Inventario, toca "Registrar ${c}".`,
        'Toma una foto de la nota, elige una de tu galería o captúrala a mano.',
        'Revisa los productos y precios detectados y guarda.'],
        nota: 'Los productos se suman a "Lo que tienes" y la nota se guarda en "Lo que compraste". Cada venta descuenta existencias automáticamente.' }
      : { id: 'compras', titulo: compra, resumen: 'Registra lo que compras a tus proveedores.', icon: 'cart', tint: 'oro', pasos: [
        `En la pestaña ${compra}, toca "Registrar ${c}".`,
        'Toma una foto de la nota, elige una de tu galería o captúrala a mano.',
        'Revisa los datos detectados y guarda.'] },
    m?.rentals ? { id: 'rentas', titulo: 'Rentas', resumen: 'Controla lo que rentas, el depósito y la fecha de devolución.', icon: 'key', tint: 'verde', pasos: [
      'En Inicio, toca Rentas y después "+ Nueva renta".',
      'Captura cliente, artículos, depósito y fecha de devolución.',
      'Elige "Guardar y cobrar" o "Solo guardar" si cobrarás después.',
      'Cuando te regresen lo rentado, toca "Marcar como devuelta".'],
      nota: 'Las rentas que ya debían regresar aparecen marcadas en Inicio.' } : null,
    m?.delivery ? { id: 'entregas', titulo: 'Entregas a domicilio', resumen: 'Da seguimiento a los pedidos que llevas al cliente.', icon: 'truck', tint: 'indigo', pasos: [
      'En Inicio, toca Entregas y después "+ Nuevo pedido a domicilio".',
      'Elige "Guardar y cobrar ahora" o "Guardar (cobra al entregar)".',
      'Actualiza el estado del pedido: "Salió a entregar" y "Entregado".'] } : null,
    { id: 'resumen', titulo: 'Resumen en Inicio', resumen: 'Tus ingresos, gastos y ganancia del periodo.', icon: 'target', tint: 'verde', datos: [
      'Cobraste: total de tus ventas.',
      `Pagaste en ${c}: total de tus notas de proveedor.`,
      'Ganaste: la diferencia entre ambos.',
      'Impuestos estimados: cálculo aproximado de IVA e ISR. Configura tu régimen en Más → Ajustes y confirma las cifras con tu contador.',
      'Lo último que registraste: tus movimientos, del más reciente al más antiguo. + es dinero que entra y − es dinero que sale.'],
      nota: 'El resumen se actualiza solo. Para más detalle, toca "Ver estadísticas".' },
    { id: 'hermes', titulo: 'Hermes', resumen: 'Asistente que responde preguntas y realiza acciones por voz o texto.', icon: 'sparkles', tint: 'oro', datos: [
      'Pregúntale, por ejemplo: "¿Cuánto vendí hoy?" o "Cobra 50 pesos de un refresco".',
      'Antes de realizar una acción, te pide confirmarla.',
      'Funciona con inteligencia artificial en tu iPhone: tus datos no salen del teléfono.'] },
    { id: 'seguridad', titulo: 'Seguridad de tus registros', resumen: 'Cada registro queda sellado para detectar cambios.', icon: 'shield', tint: 'verde', datos: [
      'Cada venta y cada nota se enlaza con la anterior mediante una huella digital. Si alguien altera un monto, la cadena deja de coincidir.',
      'Para verificarla: Más → Seguridad de tus registros → "Revisar mis registros".'] },
    { id: 'mas', titulo: 'Más', resumen: 'Configuración, datos y opciones para empezar de nuevo.', icon: 'sliders', tint: 'coral', datos: [
      'Estadísticas, Mis datos, Accesibilidad y Ajustes.',
      'Volver a entrevistarme: Hermes configura la app de nuevo.',
      'Salir del ejemplo: regresa a la entrevista para configurar tu negocio.',
      'Borrar todo: elimina tu negocio y tus datos de este iPhone. Para confirmar, escribe BORRAR.'] },
  ];
  return lista.filter((t): t is Tema => !!t);
}

function Pasos({ items }: { items: string[] }) {
  return (
    <View style={{ gap: 10 }}>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: fs(22), height: fs(22), borderRadius: fs(11), backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
            <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(12), fontWeight: '800', color: T.hc ? C.priDark : C.pri }}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }} accessible accessibilityLabel={`Paso ${i + 1}. ${x}`}><P size={15}>{x}</P></View>
        </View>
      ))}
    </View>
  );
}

function Datos({ items }: { items: string[] }) {
  return (
    <View style={{ gap: 8 }}>
      {items.map((x, i) => {
        const k = x.indexOf(': ');
        const corto = k > 0 && k < 40;
        return (
          <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.sub, marginTop: fs(9) }} />
            <P size={15} style={{ flex: 1 }}>{corto ? <Text style={{ fontWeight: '700', color: C.navy }}>{x.slice(0, k + 1)}</Text> : null}{corto ? x.slice(k + 1) : x}</P>
          </View>
        );
      })}
    </View>
  );
}

export default function AyudaScreen() {
  const prof = useStore((s) => s.profile);
  const [abierto, setAbierto] = useState<string | null>('cobrar');
  const lista = temas(prof);
  return (
    <Screen padTop={false}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={{ fontSize: fs(28), fontWeight: '900', color: C.navy, letterSpacing: -0.6 }}>Cómo usar la app</Text>
      <P color={C.sub} style={{ marginTop: 2, marginBottom: 16 }}>Guía de cada sección.</P>
      {lista.map((t) => {
        const ab = abierto === t.id;
        return (
          <Panel key={t.id} style={{ borderWidth: 2, borderColor: ab ? (T.hc ? C.navy : C.pri) : T.hc ? C.line : 'transparent', marginBottom: 10 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${t.titulo}. ${t.resumen}`} accessibilityState={{ expanded: ab }}
              onPress={() => { buzz('tap'); setAbierto(ab ? null : t.id); }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 14, paddingVertical: 10 }}>
              <IconoTinte name={t.icon} tint={t.tint} size={40} />
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.5} style={{ fontSize: fs(17), fontWeight: '800', color: C.navy }}>{t.titulo}</Text>
                <Small>{t.resumen}</Small>
              </View>
              <View style={{ transform: [{ rotate: ab ? '90deg' : '0deg' }] }}><Icon name="chevron" size={18} color={C.sub} /></View>
            </Pressable>
            {ab ? (
              <View style={{ paddingHorizontal: 16, paddingBottom: 16, paddingTop: 4, gap: 12, borderTopWidth: T.border, borderColor: C.line, marginHorizontal: 0 }}>
                <View style={{ height: 4 }} />
                {t.pasos ? <Pasos items={t.pasos} /> : null}
                {t.datos ? <Datos items={t.datos} /> : null}
                {t.nota ? (
                  <View style={{ backgroundColor: C.field, borderRadius: 12, padding: 12, borderWidth: T.hc ? T.border : 0, borderColor: C.line }}>
                    <Small style={{ fontSize: fs(14), lineHeight: fs(14) * 1.4 }}>{t.nota}</Small>
                  </View>
                ) : null}
              </View>
            ) : null}
          </Panel>
        );
      })}
    </Screen>
  );
}
