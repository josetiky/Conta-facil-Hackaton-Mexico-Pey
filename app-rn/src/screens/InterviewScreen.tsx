// Onboarding multiagente con el diseño "Tu negocio, a tu manera": una pregunta a la vez, opciones A/B/C, voz o texto.
// Agente 1 = Hermes (entrevista, LoRA entrenado en NVIDIA) → Agente 2 = Configurador (diseño, meta, orden del Inicio).
// El usuario revisa y decide antes de armar la app (los interruptores mandan, no la IA).
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { interview } from '../ai/hermes';
import { activarCobroEntrega } from '../ai/pey';
import { leerNombre, SIN_NOMBRE } from '../ai/perfil';
import { configurar, conExtras, detectarExtras, extraerMonto, leerRespuestaExtras, PREGUNTA_EXTRAS, PREGUNTA_META } from '../ai/configurador';
import { useStore } from '../store';
import { HERRERO, PREDISENOS, TIENDITA, type BusinessProfile, type ChatTurn, type PredisenoId } from '../types';
import { announce, buzz, speak, stripEmoji, useDictation } from '../a11y';
import { Icon, type IconName } from '../icons';
import { Banner, BarraEstado, Btn, C, Card, Field, fs, HermesLogo, Hoja, IconButton, IconoTinte, MicButton, OptionButton, P, Panel, Row, Seccion, Small, T, tinte, ToggleRow, type Tinte } from '../ui';
import { TitularForm } from './TitularScreen';

const SUGERENCIAS = [
  { l: '🛒 Tienda de abarrotes', t: 'Tengo una tienda de abarrotes, me surte Bimbo y Coca-Cola y quiero llevar mi inventario' },
  { l: '✂️ Estética (sin inventario)', t: 'Tengo una estética, no manejo inventario y gano como 12 mil a la semana' },
  { l: '☕ Cafetería de mostrador', t: 'Tengo una cafetería de mostrador, vendo como 18 mil al mes y quiero cobrar rápido con QR' },
  { l: '🔨 Herrería a la medida', t: 'Soy herrero, hago portones y protecciones a la medida y cobro anticipo' },
  { l: '🎪 Renta de sillas y mesas', t: 'Rento sillas, mesas e inflables para fiestas, cobro depósito y los llevo a domicilio' },
  { l: '🛵 Comida con envíos', t: 'Vendo comida corrida y hago entregas a domicilio en moto, como 20 mil al mes' },
];
// La primera pregunta es fija y va con las tarjetas de giro; el nombre lo pregunta Hermes (o la app) después
const PRIMERA: ChatTurn[] = [{ role: 'assistant', content: '¿A qué se dedica tu negocio?' }];
const N = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
type Opc = { multi: boolean; items: { l: string; t: string }[] } | null;

/** Opciones rápidas según lo que pregunta Hermes (siempre se puede contestar con voz o texto libre). */
function opciones(q: string, asking: string | null, turno: number): Opc {
  const t = N(q);
  const s = (xs: string[]) => xs.map((x) => ({ l: x, t: x }));
  if (asking === 'nombre') return null; // el nombre se escribe o se dicta
  if (asking === 'extras') return { multi: false, items: [{ l: 'Sí, rento cosas', t: 'rentas' }, { l: 'Sí, hago entregas a domicilio', t: 'entregas' }, { l: 'Las dos', t: 'las dos' }, { l: 'Ninguna', t: 'no' }] };
  if (asking === 'meta') return { multi: false, items: s(['10 mil a la semana', '30 mil al mes', '60 mil al mes']) };
  if (turno === 0) return { multi: false, items: SUGERENCIAS };
  // CoDi va primero y marcado como recomendado (solo cambia lo que se ve; a Hermes le llega "CoDi")
  if (/pagan|medios de pago|efectivo|tarjeta|transferencia/.test(t)) return { multi: true, items: [{ l: 'CoDi · recomendado', t: 'CoDi' }, ...s(['Efectivo', 'Tarjeta', 'Transferencia'])] };
  if (/^\W*(compras|haces|te pagan|rentas|cobras|das|vendes|tienes|manejas|llevas|aceptas|trabajas|ofreces|entregas)\b/.test(t)) return { multi: false, items: s(['Sí', 'No', 'A veces']) };
  return null;
}
const LETRAS = 'ABCDEFGH';

export default function InterviewScreen({ onDone }: { onDone?: () => void }) {
  const setProfile = useStore((s) => s.setProfile);
  const ins = useSafeAreaInsets();
  const [hist, setHist] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<BusinessProfile | null>(null);
  const [perfilPendiente, setPerfilPendiente] = useState<BusinessProfile | null>(null); // perfil confirmado, esperando los datos del titular
  const [armando, setArmando] = useState(false);
  const [model, setModel] = useState('');
  const [pending, setPending] = useState<BusinessProfile | null>(null); // perfil de Hermes, esperando preguntas del Configurador
  const [asking, setAsking] = useState<'nombre' | 'extras' | 'meta' | null>(null);
  const [sel, setSel] = useState<number[]>([]);
  const [verChat, setVerChat] = useState(false);
  const [verEjemplos, setVerEjemplos] = useState(false);
  const [ejemplo, setEjemplo] = useState(false); // viendo una app de ejemplo (no la suya)
  const nombrePedido = useRef(false);
  const extrasPrevios = useRef(false); // Hermes v2 ya trae rentas/entregas en el perfil
  const dict = useDictation((t) => setInput(t)); // lo dictado queda en el campo para que lo revises antes de enviar
  const userTurns = hist.filter((h) => h.role === 'user').length;
  const pregunta = [...hist].reverse().find((h) => h.role === 'assistant')?.content ?? '';
  const ops = loading ? null : opciones(pregunta, asking, userTurns);
  // Hermes × Pey: si el negocio entrega pedidos o trabajos, se enciende el cobro CoDi con Pey (ai/pey.ts)
  const conUI = (p0: BusinessProfile, h: ChatTurn[] = []) => { const p = activarCobroEntrega(p0, textoUsuario(h)); return { ...p, ui: configurar(p, h) }; };
  const textoUsuario = (h: ChatTurn[]) => h.filter((x) => x.role === 'user').map((x) => x.content).join('. ');

  useEffect(() => { setSel([]); if (pregunta) speak(pregunta); }, [pregunta]);

  function listo(p: BusinessProfile) { // pantalla "Estamos armando tu app" y luego revisión
    setArmando(true); announce('Estamos armando tu app'); buzz('ok');
    setTimeout(() => { setDraft(p); setArmando(false); }, 1300);
  }

  // Agente 2 · Configurador: completa lo que Hermes no preguntó (rentas, entregas a domicilio, meta) y arma la app
  function siguientePaso(p: BusinessProfile, h: ChatTurn[], yaPreguntoExtras: boolean) {
    // Si eligió una tarjeta de giro, Hermes todavía no sabe cómo se llama el negocio: se pregunta (una sola vez)
    if (p.business_name === SIN_NOMBRE && !nombrePedido.current) {
      nombrePedido.current = true;
      setPending(p); setAsking('nombre'); setHist([...h, { role: 'assistant', content: '¿Cómo se llama tu negocio?' }]); return;
    }
    const ex = detectarExtras(textoUsuario(h));
    if (!yaPreguntoExtras && ex.rentals == null && ex.delivery == null) {
      setPending(p); setAsking('extras'); setHist([...h, { role: 'assistant', content: PREGUNTA_EXTRAS }]); return;
    }
    if (extraerMonto(textoUsuario(h)) == null) {
      setPending(p); setAsking('meta'); setHist([...h, { role: 'assistant', content: PREGUNTA_META }]); return;
    }
    setPending(null); setAsking(null); listo(conUI(p, h));
  }

  async function send(text?: string) {
    const h = text ? [...hist, { role: 'user' as const, content: text }] : hist;
    setHist(h); setError(null); setInput('');
    if (pending && text && asking === 'nombre') { siguientePaso({ ...pending, business_name: leerNombre(text) }, h, extrasPrevios.current); return; }
    if (pending && text && asking === 'extras') { siguientePaso(conExtras(pending, leerRespuestaExtras(text)), h, true); return; }
    if (pending && text && asking === 'meta') { setPending(null); setAsking(null); listo(conUI(pending, h)); return; }
    setLoading(true);
    try {
      const r: any = await interview(h);
      setModel(r.model);
      // Hermes v2 ya pregunta rentas/entregas (trae booleanos): el Configurador no repite la pregunta
      if (r.done && r.profile) { extrasPrevios.current = typeof r.profile.modules?.rentals === 'boolean'; siguientePaso(conExtras(r.profile, detectarExtras(textoUsuario(h))), h, extrasPrevios.current); }
      else setHist([...h, { role: 'assistant', content: r.next_question }]);
    } catch (e: any) { setError(e?.message ?? 'Hermes no pudo continuar.'); buzz('error'); }
    finally { setLoading(false); }
  }
  useEffect(() => { if (!hist.length) setHist(PRIMERA); }, []);

  function continuar() {
    if (!ops) return;
    const elegidas = sel.map((i) => ops.items[i].t);
    if (!elegidas.length) return;
    const txt = ops.multi ? (elegidas.length > 1 ? elegidas.slice(0, -1).join(', ') + ' y ' + elegidas[elegidas.length - 1] : elegidas[0]).toLowerCase() : elegidas[0];
    send(txt);
  }

  // Regresa a la pregunta anterior de Hermes (borra la última respuesta). Solo durante la entrevista de Hermes.
  function atras() {
    const i = hist.map((h) => h.role).lastIndexOf('user');
    if (i < 0 || asking || loading) return;
    setHist(hist.slice(0, i)); setError(null); setSel([]); buzz('tap');
  }
  // Ejemplo: ya está armado, así que se abre directo (sin "Estoy armando tu app")
  const demo = (p: BusinessProfile, meta: string) => { setVerEjemplos(false); setModel('manual (demo)'); setEjemplo(true); setDraft(conUI(p, [{ role: 'user', content: meta }])); };

  // Datos del titular (formulario aparte: nunca pasan por Hermes). Solo se piden si aún no están en el llavero.
  if (perfilPendiente) return <TitularForm modo="registro" demo={model === 'manual (demo)'} textoGuardar={model === 'manual (demo)' ? 'Entrar al ejemplo' : 'Guardar y crear mi espacio'}
    onCancelar={() => { setDraft(perfilPendiente); setPerfilPendiente(null); }}
    onListo={async () => { await setProfile(perfilPendiente, model); onDone?.(); }} />;

  if (draft) return <ProfileReview profile={draft} model={model} ejemplo={ejemplo} onSalirEjemplo={() => { setDraft(null); setEjemplo(false); setModel(''); }}
    onRestart={() => { nombrePedido.current = false; setDraft(null); setEjemplo(false); setPending(null); setAsking(null); setHist(PRIMERA); }}
    onConfirm={async (p) => { if (!useStore.getState().titular) { setPerfilPendiente(p); return; } await setProfile(p, model); buzz('ok'); onDone?.(); }} />;

  if (armando) return (
    <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 22 }}>
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
        style={{ width: 168, height: 168, borderRadius: 84, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 124, height: 124, borderRadius: 62, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
          <HermesLogo size={76} />
        </View>
      </View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={{ fontSize: fs(28), fontWeight: '900', color: C.navy, textAlign: 'center', letterSpacing: -0.5 }}>Estoy armando tu app</Text>
        <P color={C.sub} style={{ textAlign: 'center' }}>Tarda unos segundos.</P>
      </View>
      <Panel style={{ alignSelf: 'stretch', paddingHorizontal: 16, paddingVertical: 4 }}>
        <Row style={{ minHeight: 52, gap: 12 }}><IconoTinte name="check" tint="verde" size={28} /><P bold>Entendí tu negocio</P></Row>
        <Row style={{ minHeight: 52, gap: 12, borderTopWidth: T.border, borderColor: C.line }}>
          <View style={{ width: 28, alignItems: 'center' }}><ActivityIndicator color={C.pri} /></View><P bold>Eligiendo tu tipo de app…</P>
        </Row>
        <Row style={{ minHeight: 52, gap: 12, borderTopWidth: T.border, borderColor: C.line }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.line }} /><P color={C.sub}>Preparando tu Inicio</P>
        </Row>
      </Panel>
    </View>
  );

  const total = Math.max(7, userTurns + (asking ? 1 : 2));
  const actual = Math.min(total, userTurns + 1);
  const inicio = userTurns === 0 && !asking;
  const unaSola = ops && !ops.multi; // una sola respuesta: al tocarla se contesta (sin botón Continuar)
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20, paddingTop: ins.top + 10, paddingBottom: ins.bottom + 16 }} keyboardShouldPersistTaps="handled">

        {inicio ? (
          // Bienvenida: Hermes se presenta en una burbuja de plática
          <Row style={{ alignItems: 'flex-start', gap: 10 }}>
            <HermesLogo size={52} />
            <Panel style={{ flex: 1, borderTopLeftRadius: 6, borderRadius: 22, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, marginBottom: 0 }}>
              <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={{ fontSize: fs(17), fontWeight: '800', color: C.navy }}>¡Hola! Soy Hermes</Text>
              <P color={C.sub} size={15} style={{ marginTop: 2 }}>Te hago unas preguntas y armo tu app a tu medida.</P>
              <Pressable accessibilityRole="button" accessibilityLabel="Escuchar a Hermes" disabled={!pregunta} onPress={() => { buzz('tap'); speak(pregunta, true); }}
                style={{ alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name="speaker" size={18} color={C.pri} />
                <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(14), fontWeight: '700', color: C.pri }}>Escúchalo</Text>
              </Pressable>
            </Panel>
          </Row>
        ) : (
          <Row style={{ justifyContent: 'space-between' }}>
            {userTurns > 0 && !asking ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Pregunta anterior" accessibilityHint="Borra tu última respuesta para cambiarla" onPress={atras} disabled={loading}
                style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: loading ? 0.4 : 1 }}>
                <View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="chevron" size={22} color={C.pri} /></View>
                <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(17), fontWeight: '600', color: C.pri }}>Anterior</Text>
              </Pressable>
            ) : <View />}
            {userTurns > 0 && (
              <Pressable accessibilityRole="button" accessibilityLabel={`Ver plática con Hermes, ${userTurns} respuestas`} onPress={() => { buzz('tap'); setVerChat(true); }}
                style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.soft, flexDirection: 'row', alignItems: 'center', gap: 6,
                  borderWidth: T.hc ? 2 : 0, borderColor: C.navy }}>
                <Icon name="chat" size={16} color={T.hc ? C.priDark : C.pri} />
                <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(15), fontWeight: '700', color: T.hc ? C.priDark : C.pri }}>Ver plática</Text>
              </Pressable>
            )}
          </Row>
        )}

        <Row style={{ marginTop: inicio ? 26 : 12, gap: 10 }}>
          {!inicio && <HermesLogo size={30} />}
          <View accessibilityRole="progressbar" accessibilityLabel="Avance de la entrevista" accessibilityValue={{ min: 0, max: total, now: actual, text: asking ? 'Último paso' : `Pregunta ${actual} de unas ${total}` }}
            style={{ flex: 1, flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: total }, (_, i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < actual ? C.pri : C.track }} />)}
          </View>
          <Small style={{ fontWeight: '700' }}>{asking && asking !== 'nombre' ? 'Último paso' : `${actual} de ~${total}`}</Small>
        </Row>

        <View style={{ marginTop: 18, marginBottom: 16 }}>
          {loading ? (
            <Row accessible accessibilityLabel="Hermes está pensando la siguiente pregunta"><ActivityIndicator color={C.pri} /><P color={C.sub}>Hermes está pensando…</P></Row>
          ) : pregunta ? (
            <Row style={{ alignItems: 'flex-start' }}>
              <Text accessibilityRole="header" maxFontSizeMultiplier={1.6} style={{ flex: 1, fontSize: fs(inicio ? 26 : 27), fontWeight: '900', color: C.navy, lineHeight: fs(inicio ? 26 : 27) * 1.2, letterSpacing: -0.5 }}>{pregunta}</Text>
              {!inicio && <IconButton icon="speaker" label="Escuchar la pregunta" onPress={() => speak(pregunta, true)} size={44} />}
            </Row>
          ) : null}
        </View>

        {error && (
          <Card>
            <Banner kind="bad" text={error} />
            <Btn title="Reintentar" onPress={() => send()} kind="sec" />
            <Btn title="Configurar a mano" onPress={() => { setModel('manual'); listo(conUI({ ...TIENDITA, business_name: 'Mi negocio' })); }} kind="sec" />
          </Card>
        )}

        {ops && userTurns === 0 && !asking ? (
          // Primera pregunta: giros en tarjetas de dos columnas con ícono de color; al tocar uno se contesta
          <View accessibilityRole="radiogroup" accessibilityLabel="Elige tu categoría o contesta con tus palabras" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {ops.items.map((o, i) => {
              const v = GIROS_VISTA[i] ?? GIROS_VISTA[0];
              return (
                <Pressable key={o.l} accessibilityRole="button" accessibilityLabel={stripEmoji(o.l)} accessibilityHint={`Responde: ${o.t}`}
                  onPress={() => { buzz('tap'); send(o.t); }}
                  style={({ pressed }) => ({ width: T.simple ? '100%' : '48.5%', minHeight: T.simple ? 72 : 64, marginBottom: 10, padding: 10, borderRadius: 18, backgroundColor: C.card,
                    flexDirection: 'row', alignItems: 'center', gap: 10, opacity: pressed ? 0.85 : 1, borderWidth: T.hc ? T.border : 0, borderColor: C.line,
                    shadowColor: '#17203A', shadowOpacity: T.hc || T.dark ? 0 : 0.07, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } })}>
                  <IconoTinte name={v.icon} tint={v.tint} />
                  <Text maxFontSizeMultiplier={1.5} style={{ flex: 1, fontSize: fs(15), fontWeight: '700', color: C.navy }}>{stripEmoji(o.l).replace(/\s*\(.*\)$/, '')}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : unaSola ? (
          // Una respuesta: filas con letra de color; al tocar se contesta
          <View accessibilityRole="radiogroup" accessibilityLabel="Elige una opción">
            {ops!.items.map((o, i) => {
              const t = tinte(LETRA_TINTE[i % LETRA_TINTE.length]);
              return (
                <Pressable key={o.l} accessibilityRole="button" accessibilityLabel={`Opción ${LETRAS[i]}: ${stripEmoji(o.l)}`} accessibilityHint={o.t !== o.l ? `Responde: ${o.t}` : undefined}
                  disabled={loading} onPress={() => { buzz('tap'); send(o.t); }}
                  style={({ pressed }) => ({ minHeight: T.simple ? 68 : 60, marginBottom: 10, paddingHorizontal: 14, borderRadius: 18, backgroundColor: C.card, flexDirection: 'row', alignItems: 'center', gap: 12,
                    opacity: pressed ? 0.85 : 1, borderWidth: T.hc ? T.border : 0, borderColor: C.line,
                    shadowColor: '#17203A', shadowOpacity: T.hc || T.dark ? 0 : 0.07, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } })}>
                  <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t.fondo, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: fs(17), fontWeight: '900', color: t.color }}>{LETRAS[i]}</Text>
                  </View>
                  <Text maxFontSizeMultiplier={1.6} style={{ flex: 1, fontSize: fs(18), fontWeight: '700', color: C.navy }}>{stripEmoji(o.l)}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : ops ? (
          // Varias respuestas: casillas y botón Continuar
          <View accessibilityLabel="Elige una o varias">
            <Small style={{ marginBottom: 8 }}>Puedes elegir varias</Small>
            {ops.items.map((o, i) => (
              <OptionButton key={o.l} letter={LETRAS[i]} label={stripEmoji(o.l)} multi selected={sel.includes(i)}
                hint={o.t !== o.l ? `Responde: ${o.t}` : undefined}
                onPress={() => setSel(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i])} />
            ))}
            <Btn title={asking === 'meta' ? 'Crear mi espacio' : 'Continuar'} icon="chevron" disabled={!sel.length || loading} onPress={continuar} />
          </View>
        ) : null}

        <View style={{ flex: 1, minHeight: 16 }} />

        {dict.listening ? <Banner kind="info" text={dict.partial ? `Escuchando: ${dict.partial}` : 'Escuchando… habla y toca el botón rojo al terminar'} /> : null}
        {dict.error ? <Banner kind="warn" text={dict.error} /> : null}
        <Row style={{ gap: 10 }}>
          <MicButton size={54} listening={dict.listening} onPress={dict.listening ? dict.stop : dict.start} label={dict.listening ? 'Terminar de dictar' : 'Dictar respuesta con la voz'} />
          <Field placeholder={ops ? 'O dilo con tus palabras' : 'Escribe o dicta tu respuesta'} value={input} onChangeText={setInput} accessibilityLabel="Tu respuesta"
            onSubmitEditing={() => { const t = input.trim(); if (t) send(t); }} returnKeyType="send" containerStyle={{ flex: 1, marginBottom: 0 }}
            style={{ borderRadius: 26, minHeight: 52, backgroundColor: C.card, paddingHorizontal: 18 }} />
          {input.trim() ? <IconButton icon="send" label="Enviar respuesta" filled disabled={loading} onPress={() => { const t = input.trim(); if (t) send(t); }} /> : null}
        </Row>

        {/* El ejemplo se puede abrir en cualquier momento de la entrevista */}
        {(
          <Pressable accessibilityRole="button" accessibilityLabel="Ver una app de ejemplo" onPress={() => { buzz('tap'); setVerEjemplos(true); }}
            style={{ minHeight: 44, marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="eye" size={20} color={T.hc ? C.priDark : C.pri} />
            <Text maxFontSizeMultiplier={1.5} style={{ fontSize: fs(16), fontWeight: '700', color: T.hc ? C.priDark : C.pri }}>{inicio ? 'Primero quiero ver un ejemplo' : 'Mejor quiero ver un ejemplo'}</Text>
          </Pressable>
        )}
      </ScrollView>
      <BarraEstado />

      <Hoja visible={verEjemplos} titulo="Mira una app de ejemplo" onCerrar={() => setVerEjemplos(false)}>
        <P color={C.sub} style={{ marginBottom: 14 }}>Es una muestra con datos inventados. Cuando quieras, regresas y Hermes arma la tuya.</P>
        <EjemploFila icon="cart" tint="indigo" titulo="Tiendita" detalle="Ventas, inventario y fotos de tickets de proveedores."
          onPress={() => demo(TIENDITA, 'vendo 15 mil a la semana')} />
        <EjemploFila icon="hammer" tint="oro" titulo="Herrería" detalle="Cotizaciones de trabajos a la medida y anticipos."
          onPress={() => demo(HERRERO, 'saco como 40 mil al mes')} />
        <Btn title="Mejor armo la mía" kind="sec" onPress={() => setVerEjemplos(false)} />
      </Hoja>

      <Hoja visible={verChat} titulo="Tu plática con Hermes" onCerrar={() => setVerChat(false)}>
        {hist.map((t, i) => (
          <View key={i} accessible accessibilityLabel={`${t.role === 'user' ? 'Tú' : 'Hermes'}: ${t.content}`} style={{ alignSelf: t.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', marginBottom: 10,
            backgroundColor: t.role === 'user' ? C.pri : C.card, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 20,
            borderTopLeftRadius: t.role === 'user' ? 20 : 6, borderTopRightRadius: t.role === 'user' ? 6 : 20, borderWidth: t.role === 'user' ? 0 : T.border, borderColor: C.hair }}>
            <Text maxFontSizeMultiplier={1.6} style={{ color: t.role === 'user' ? C.onPri : C.text, fontSize: fs(16), lineHeight: fs(16) * 1.35 }}>{t.content}</Text>
          </View>
        ))}
        {!asking && userTurns > 0 ? <Small style={{ marginTop: 4 }}>Para cambiar una respuesta, toca "Anterior".</Small> : null}
      </Hoja>
    </KeyboardAvoidingView>
  );
}

// La categoría se guarda como clave («tienda_abarrotes»); aquí se muestra como la lee una persona
const CATEGORIAS: Record<string, string> = { tienda_abarrotes: 'Tienda de abarrotes', herreria: 'Herrería', otro: 'Otro' };
const nombreCategoria = (g: string) => {
  const s = String(g ?? '');
  if (CATEGORIAS[s]) return CATEGORIAS[s];
  const t = s.replace(/_/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
// Ícono y color de cada giro de la primera pregunta (mismo orden que SUGERENCIAS)
const GIROS_VISTA: { icon: IconName; tint: Tinte }[] = [
  { icon: 'cart', tint: 'indigo' }, { icon: 'scissors', tint: 'coral' }, { icon: 'cup', tint: 'oro' },
  { icon: 'hammer', tint: 'indigo' }, { icon: 'chair', tint: 'verde' }, { icon: 'truck', tint: 'oro' },
];
const LETRA_TINTE: Tinte[] = ['verde', 'coral', 'oro', 'indigo'];

function EjemploFila({ icon, tint, titulo, detalle, onPress }: { icon: IconName; tint: Tinte; titulo: string; detalle: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Ver ejemplo: ${titulo}. ${detalle}`} onPress={() => { buzz('tap'); onPress(); }}>
      {({ pressed }) => (
        <Panel style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10, opacity: pressed ? 0.85 : 1 }}>
          <IconoTinte name={icon} tint={tint} size={48} />
          <View style={{ flex: 1 }}>
            <Text maxFontSizeMultiplier={1.5} style={{ fontSize: fs(17), fontWeight: '800', color: C.navy }}>{titulo}</Text>
            <Small style={{ fontSize: fs(14) }}>{detalle}</Small>
          </View>
          <Icon name="chevron" size={18} color={C.sub} />
        </Panel>
      )}
    </Pressable>
  );
}

export function ProfileReview({ profile, model, onConfirm, onRestart, ejemplo, onSalirEjemplo }:
  { profile: BusinessProfile; model: string; onConfirm: (p: BusinessProfile) => void; onRestart: () => void; ejemplo?: boolean; onSalirEjemplo?: () => void }) {
  const ins = useSafeAreaInsets();
  const [p, setP] = useState(profile);
  const ui = p.ui ?? configurar(p);
  const [showJson, setShowJson] = useState(false);
  const setUI = (patch: Partial<typeof ui>) => setP({ ...p, ui: { ...ui, ...patch } });
  // Al confirmar, el Configurador recalcula el orden de tarjetas según los módulos finales; respeta prediseño y meta del usuario
  const confirmar = () => { const base = configurar(p); onConfirm({ ...p, ui: { ...base, predisenoId: ui.predisenoId, ingresoMetaMXN: ui.ingresoMetaMXN, periodicidadMeta: ui.periodicidadMeta, metaDeclarada: ui.metaDeclarada } }); };
  const theme = PREDISENOS[ui.predisenoId] ?? PREDISENOS.comercio_inventario;
  // Al prender/apagar un módulo, el Configurador vuelve a proponer diseño y mensaje (respeta la meta que ya pusiste)
  const mod = (k: keyof BusinessProfile['modules'], v: boolean) => {
    const np = { ...p, modules: { ...p.modules, [k]: v } };
    setP({ ...np, ui: { ...configurar(np), ingresoMetaMXN: ui.ingresoMetaMXN, periodicidadMeta: ui.periodicidadMeta, metaDeclarada: ui.metaDeclarada } });
  };
  const term = (k: keyof BusinessProfile['terminology'], v: string) => setP({ ...p, terminology: { ...p.terminology, [k]: v } });
  useEffect(() => { speak(ejemplo ? `Ejemplo: ${profile.business_name}. Puedes probarlo o salir.` : 'Así quedó tu app. Revisa y cambia lo que no te sirva.'); }, []);
  const [verPalabras, setVerPalabras] = useState(false);
  const sep: any = { borderTopWidth: T.border, borderColor: C.line };
  const campo = (label: string, value: string, onChange: (v: string) => void, extra: any = {}, ancho = 80) => (
    <Row style={{ minHeight: 54, paddingHorizontal: 16, gap: 12, ...extra }}>
      <Small style={{ width: fs(ancho), fontSize: fs(15) }}>{label}</Small>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} maxFontSizeMultiplier={1.6} keyboardAppearance={T.dark ? 'dark' : 'light'}
        placeholderTextColor={C.placeholder} style={{ flex: 1, fontSize: fs(17), fontWeight: '600', color: C.navy, paddingVertical: 12 }} />
    </Row>
  );
  const periodo = (v: 'semanal' | 'mensual', label: string) => {
    const on = ui.periodicidadMeta === v;
    return (
      <Pressable key={v} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={() => { buzz('tap'); setUI({ periodicidadMeta: v }); }}
        style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center', backgroundColor: on ? C.card : 'transparent',
          borderWidth: on && T.hc ? 2 : 0, borderColor: C.navy, shadowColor: '#000', shadowOpacity: on && !T.hc ? 0.12 : 0, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }}>
        <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(15), fontWeight: '700', color: C.navy }}>{label}</Text>
      </Pressable>
    );
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 12, paddingBottom: ins.bottom + 28 }} keyboardShouldPersistTaps="handled">
      {ejemplo ? (
        <View accessible accessibilityLabel="Ejemplo con datos inventados" style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: T.hc ? C.navy : '#F2A93B' }}>
          <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(12), fontWeight: '900', letterSpacing: 0.6, color: T.hc ? C.bg : '#4A2B00' }}>EJEMPLO</Text>
        </View>
      ) : (
        <Row style={{ gap: 8 }}><HermesLogo size={28} /><Small color={T.hc ? C.priDark : C.pri} style={{ fontSize: fs(15), fontWeight: '700' }}>Hermes terminó</Small></Row>
      )}
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={{ fontSize: fs(32), fontWeight: '900', color: C.navy, letterSpacing: -0.8, marginTop: 6 }}>{ejemplo ? 'Así se ve el ejemplo' : 'Así quedó tu app'}</Text>
      <P color={C.sub} style={{ marginTop: 4, marginBottom: 18 }}>{ejemplo
        ? 'Es una muestra con datos inventados. Pruébala o sal para que Hermes arme la tuya.'
        : 'Revisa y cambia lo que no te sirva. Todo se puede cambiar después en Ajustes.'}</P>
      {Array.isArray(p.missing_info) && p.missing_info.length ? <Banner kind="warn" text={'Me faltó saber: ' + p.missing_info.join(', ')} /> : null}

      <Seccion>TU NEGOCIO</Seccion>
      <Panel>
        {campo('Nombre', p.business_name, (v) => setP({ ...p, business_name: v }))}
        {campo('Categoría', nombreCategoria(p.giro), (v) => setP({ ...p, giro: v }), sep)}
      </Panel>

      <Seccion>TIPO DE APP</Seccion>
      <View accessibilityRole="radiogroup" accessibilityLabel="Tipo de app" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {(Object.keys(PREDISENOS) as PredisenoId[]).map((k) => {
          const on = ui.predisenoId === k;
          const v = PREDISENO_VISTA[k];
          return (
            <Pressable key={k} accessibilityRole="radio" accessibilityLabel={PREDISENOS[k].label} accessibilityState={{ checked: on }} onPress={() => { buzz('tap'); setUI({ predisenoId: k }); }}
              style={{ width: T.simple ? '100%' : '48.5%', minHeight: 60, marginBottom: 10, padding: 10, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 10,
                backgroundColor: on ? C.soft : C.card, borderWidth: 2, borderColor: on ? (T.hc ? C.navy : C.pri) : T.hc ? C.line : 'transparent' }}>
              <IconoTinte name={v.icon} tint={v.tint} size={34} />
              <Text maxFontSizeMultiplier={1.5} style={{ flex: 1, fontSize: fs(14), fontWeight: '700', color: C.navy }}>{PREDISENOS[k].label}</Text>
              {on ? <Icon name="check" size={18} color={T.hc ? C.navy : C.pri} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={{ height: 4 }} />

      <Seccion>TU META</Seccion>
      <Panel style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingLeft: 16, paddingRight: 10, borderWidth: !ui.metaDeclarada ? 2 : T.hc ? T.border : 0, borderColor: !ui.metaDeclarada ? C.warn : C.line }}>
        <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(24), fontWeight: '900', color: C.navy }}>$</Text>
        <TextInput accessibilityLabel="Meta de ingresos en pesos" keyboardType="number-pad" value={ui.ingresoMetaMXN ? ui.ingresoMetaMXN.toLocaleString('es-MX') : ''} placeholder="0"
          placeholderTextColor={C.placeholder} maxFontSizeMultiplier={1.4} keyboardAppearance={T.dark ? 'dark' : 'light'}
          onChangeText={(v) => setUI({ ingresoMetaMXN: Number(v.replace(/\D/g, '')) || 0, metaDeclarada: true })}
          style={{ flex: 1, fontSize: fs(24), fontWeight: '900', color: C.navy, paddingVertical: 8 }} />
        <View accessibilityRole="radiogroup" accessibilityLabel="Periodicidad de la meta" style={{ flexDirection: 'row', backgroundColor: C.field, borderRadius: 12, padding: 3 }}>
          {periodo('semanal', 'Semana')}{periodo('mensual', 'Mes')}
        </View>
      </Panel>
      {!ui.metaDeclarada ? <Small color={C.warn} style={{ marginTop: -8, marginBottom: 14, marginHorizontal: 4, fontWeight: '700' }}>⚠︎ No me dijiste tu meta: pon la tuya.</Small> : null}

      <Seccion>COBRA CON CODI</Seccion>
      <Panel style={{ paddingHorizontal: 16, paddingTop: 14, borderWidth: 2, borderColor: p.modules.cobro_pey ? (T.hc ? C.navy : C.pri) : C.line }}>
        <Row style={{ gap: 12, alignItems: 'flex-start' }}>
          <IconoTinte name="qr" tint="indigo" size={44} />
          <View style={{ flex: 1 }}>
            <Row style={{ gap: 8, flexWrap: 'wrap' }}>
              <Text maxFontSizeMultiplier={1.5} style={{ fontSize: fs(18), fontWeight: '900', color: C.navy }}>Cobra con QR (Pey)</Text>
              <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: tinte('verde').fondo }}>
                <Text maxFontSizeMultiplier={1.4} style={{ fontSize: fs(12), fontWeight: '800', color: tinte('verde').color }}>RECOMENDADO</Text>
              </View>
            </Row>
            {['Tu cliente paga desde la app de su banco', 'El dinero llega directo a tu cuenta', 'Al pagarse, el pedido queda «listo para entregar»'].map((b) => (
              <Row key={b} style={{ gap: 6, marginTop: 6, alignItems: 'flex-start' }}><Icon name="check" size={16} color={C.ok} /><P size={14} style={{ flex: 1 }}>{b}</P></Row>
            ))}
          </View>
        </Row>
        <ToggleRow style={sep} label="Cobrar con CoDi" hint={p.modules.cobro_pey ? "Activado: tus pedidos se cobran con QR" : "Actívalo para cobrar con QR"} value={!!p.modules.cobro_pey}
          onChange={(v) => { const np = v && !p.payment_methods.includes('codi') ? { ...p, payment_methods: [...p.payment_methods, 'codi'] } : p;
            setP({ ...np, modules: { ...np.modules, cobro_pey: v }, ui: { ...configurar({ ...np, modules: { ...np.modules, cobro_pey: v } }), ingresoMetaMXN: ui.ingresoMetaMXN, periodicidadMeta: ui.periodicidadMeta, metaDeclarada: ui.metaDeclarada } }); }} />
      </Panel>

      <Seccion>QUÉ INCLUYE</Seccion>
      <Panel style={{ paddingHorizontal: 16 }}>
        <Row style={{ minHeight: 52, gap: 12 }} accessible accessibilityLabel="Ventas y compras siempre van incluidas">
          <IconoTinte name="check" tint="verde" size={34} />
          <P style={{ flex: 1 }}><Text style={{ fontWeight: '700', color: C.navy }}>Ventas y compras</Text> siempre van incluidas</P>
        </Row>
        <ToggleRow style={sep} icon="box" tint="verde" label={`Inventario (${p.terminology.stock})`} hint="Se llena con las notas de tus proveedores" value={p.modules.inventory} onChange={(v) => mod('inventory', v)} />
        <ToggleRow style={sep} icon="doc" tint="coral" label="Cotizaciones" hint="Trabajos a la medida o varios conceptos" value={p.modules.quotes} onChange={(v) => mod('quotes', v)} />
        <ToggleRow style={sep} icon="coin" tint="oro" label="Anticipos" hint="Cobra una parte antes de empezar" value={p.modules.deposits} onChange={(v) => mod('deposits', v)} />
        <ToggleRow style={sep} icon="key" tint="verde" label="Rentas" hint="Con depósito y fecha de devolución" value={!!p.modules.rentals} onChange={(v) => mod('rentals', v)} />
        <ToggleRow style={sep} icon="truck" tint="oro" label="Entregas a domicilio" hint="Pedidos por salir y entregados" value={!!p.modules.delivery} onChange={(v) => mod('delivery', v)} />
        <ToggleRow style={sep} icon="card" tint="indigo" label="Solo pagos digitales" hint="Tu negocio no acepta efectivo" value={p.digital_only_sector} onChange={(v) => setP({ ...p, digital_only_sector: v })} />
      </Panel>

      <Pressable accessibilityRole="button" accessibilityLabel="Cómo le llamas a las cosas" accessibilityState={{ expanded: verPalabras }} onPress={() => { buzz('tap'); setVerPalabras(!verPalabras); }}>
        <Panel style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, minHeight: 60, paddingVertical: 8 }}>
          <View style={{ flex: 1 }}>
            <P bold color={C.navy}>Cómo le llamas a las cosas</P>
            <Small>{[p.terminology.item, p.terminology.purchase, p.terminology.sale, p.terminology.stock].join(' · ')}</Small>
          </View>
          <View style={{ transform: [{ rotate: verPalabras ? '90deg' : '0deg' }] }}><Icon name="chevron" size={18} color={C.sub} /></View>
        </Panel>
      </Pressable>
      {verPalabras && (
        <Panel style={{ marginTop: -6 }}>
          {campo('Lo que vendes', p.terminology.item, (v) => term('item', v), {}, 125)}
          {campo('Lo que compras', p.terminology.purchase, (v) => term('purchase', v), sep, 125)}
          {campo('Cuando cobras', p.terminology.sale, (v) => term('sale', v), sep, 125)}
          {campo('Lo que tienes', p.terminology.stock, (v) => term('stock', v), sep, 125)}
        </Panel>
      )}

      <Pressable accessibilityRole="button" accessibilityState={{ expanded: showJson }} onPress={() => setShowJson(!showJson)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: 4 }}>
        <View style={{ transform: [{ rotate: showJson ? '90deg' : '0deg' }] }}><Icon name="chevron" size={14} color={T.hc ? C.priDark : C.pri} strokeWidth={2.6} /></View>
        <Text maxFontSizeMultiplier={1.5} style={{ fontSize: fs(15), fontWeight: '700', color: T.hc ? C.priDark : C.pri }}>Ver cómo lo armó Hermes</Text>
      </Pressable>
      {showJson && (
        <View style={{ backgroundColor: '#0F172A', borderRadius: 14, padding: 12, marginBottom: 12 }}>
          <Text maxFontSizeMultiplier={1.4} style={{ fontSize: 12, fontWeight: '700', color: '#94A3B8', marginBottom: 6 }}>AGENTE 1 · HERMES ({model}) → AGENTE 2 · CONFIGURADOR (reglas)</Text>
          <Text accessibilityLabel="Configuración en formato JSON" style={{ fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 11, color: '#6EE7B7' }}>{JSON.stringify({ modules: p.modules, ui }, null, 2)}</Text>
        </View>
      )}

      {ejemplo ? (
        <>
          <Btn title="Probar el ejemplo" icon="chevron" onPress={confirmar} style={{ marginTop: 8 }} hint="Abre la app de ejemplo con datos inventados" />
          <Btn title="Salir del ejemplo" kind="ghost" onPress={() => onSalirEjemplo?.()} />
        </>
      ) : (
        <>
          <Btn title="Listo, crear mi app" icon="check" onPress={confirmar} style={{ marginTop: 8 }} />
          <Btn title="Volver a empezar la entrevista" kind="ghost" onPress={onRestart} />
        </>
      )}
    </ScrollView>
    <BarraEstado />
    </View>
  );
}

// Ícono y color de cada tipo de app
const PREDISENO_VISTA: Record<PredisenoId, { icon: IconName; tint: Tinte }> = {
  comercio_inventario: { icon: 'cart', tint: 'indigo' }, servicios_rapidos: { icon: 'hammer', tint: 'coral' },
  alimentos_mostrador: { icon: 'cup', tint: 'oro' }, rentas_eventos: { icon: 'key', tint: 'verde' },
};
