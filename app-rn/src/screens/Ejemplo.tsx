// Modo ejemplo (franja EJEMPLO + salir) y "Borrar todo" con confirmación escrita.
// Salir del ejemplo y Borrar todo usan lo mismo que ya existía: borrar datos del titular + resetAll().
import React, { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { useStore } from '../store';
import { borrarTitular } from '../titular/secure';
import { announce, buzz } from '../a11y';
import { Btn, C, fs, Hoja, P, Small, T } from '../ui';

/** ¿La app abierta es un ejemplo (Demo tiendita / herrería)? Lo dice el último perfil confirmado en la bitácora. */
export function useEsEjemplo() {
  return useStore((s) => [...s.ledger].reverse().find((e) => e.type === 'perfil_confirmado')?.payload.modelo_ia === 'manual (demo)');
}

/** Borra el negocio, los registros y los datos del titular de este iPhone (lo mismo que "Borrar todo" en Ajustes). */
export async function borrarTodo() {
  try { await borrarTitular(); useStore.getState().setTitular(null); }
  catch { Alert.alert('No se pudieron borrar tus datos personales', 'Bórralos desde Más → Mis datos.'); }
  useStore.getState().resetAll();
}

/** Franja de arriba en el modo ejemplo, con botón para salir. No aparece en la app de un negocio real. */
export function FranjaEjemplo() {
  const esEjemplo = useEsEjemplo();
  const [preguntar, setPreguntar] = useState(false);
  if (!esEjemplo) return null;
  const oro = T.hc ? C.navy : '#F2A93B';
  return (
    <>
      <View accessible={false} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: T.hc ? C.card : T.dark ? '#33270A' : '#FDF0D6', borderWidth: T.hc ? 2 : 1.5, borderColor: oro,
        borderRadius: 16, paddingVertical: 6, paddingLeft: 12, paddingRight: 6, marginBottom: 14 }}>
        <View style={{ backgroundColor: oro, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
          <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(12), fontWeight: '900', letterSpacing: 0.6, color: T.hc ? C.bg : '#4A2B00' }}>EJEMPLO</Text>
        </View>
        <Text maxFontSizeMultiplier={1.4} style={{ flex: 1, fontSize: fs(14), fontWeight: '600', color: T.hc || T.dark ? C.text : '#4A2B00' }}>Datos inventados</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Salir del ejemplo" accessibilityHint="Borra los datos de muestra y regresa con Hermes para armar tu app"
          onPress={() => { buzz('tap'); setPreguntar(true); }}
          style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.card, justifyContent: 'center', borderWidth: T.hc ? 2 : 0, borderColor: C.navy }}>
          <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(15), fontWeight: '800', color: C.navy }}>Salir del ejemplo</Text>
        </Pressable>
      </View>
      <SalirEjemploHoja visible={preguntar} onCerrar={() => setPreguntar(false)} />
    </>
  );
}

export function SalirEjemploHoja({ visible, onCerrar }: { visible: boolean; onCerrar: () => void }) {
  return (
    <Hoja visible={visible} titulo="¿Salir del ejemplo?" onCerrar={onCerrar}>
      <P color={C.sub} style={{ marginBottom: 14 }}>Se borran los datos de muestra y regresas con Hermes para armar tu propia app.</P>
      <Btn title="Salir y armar la mía" icon="sparkles" onPress={async () => { onCerrar(); await borrarTodo(); announce('Saliste del ejemplo'); }} />
      <Btn title="Seguir viendo el ejemplo" kind="ghost" onPress={onCerrar} />
    </Hoja>
  );
}

/** "Borrar todo": hay que escribir BORRAR para que no pase por accidente. */
export function BorrarTodoHoja({ visible, onCerrar }: { visible: boolean; onCerrar: () => void }) {
  const [texto, setTexto] = useState('');
  const listo = texto.trim().toUpperCase() === 'BORRAR';
  const cerrar = () => { setTexto(''); onCerrar(); };
  return (
    <Hoja visible={visible} titulo="¿Borrar todo?" onCerrar={cerrar}>
      <P style={{ marginBottom: 12 }}>Se borran tu negocio, tus ventas, tu inventario y tus datos personales de este iPhone. <Text style={{ fontWeight: '800' }}>No se puede deshacer.</Text></P>
      <Small style={{ fontSize: fs(14), fontWeight: '700', color: C.text, marginBottom: 6 }}>Para confirmar, escribe BORRAR</Small>
      <TextInput accessibilityLabel="Escribe BORRAR para confirmar" value={texto} onChangeText={setTexto} autoCapitalize="characters" autoCorrect={false} placeholder="BORRAR"
        placeholderTextColor={C.placeholder} keyboardAppearance={T.dark ? 'dark' : 'light'} maxFontSizeMultiplier={1.5}
        style={{ minHeight: 50, borderRadius: 14, borderWidth: T.hc ? 2 : 1.5, borderColor: C.line, backgroundColor: C.card, paddingHorizontal: 14, fontSize: fs(17), color: C.text, marginBottom: 6 }} />
      <Btn title="Borrar todo" kind="bad" disabled={!listo} hint={listo ? undefined : 'Primero escribe BORRAR'}
        onPress={async () => { cerrar(); await borrarTodo(); buzz('ok'); announce('Se borró todo'); }} />
      <Btn title="Cancelar" kind="ghost" onPress={cerrar} />
    </Hoja>
  );
}
