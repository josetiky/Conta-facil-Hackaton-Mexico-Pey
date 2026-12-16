# 🧾  Conta-facil — La administración de tu negocio, por voz y sin internet

> App móvil que **se arma sola a partir de una conversación** con el dueño del
> negocio. Registra ventas, compras, cotizaciones, rentas y entregas; lee tickets
> con la cámara; cumple la **Ley de Economía Digital para Pagos Digitales y
> Electrónicos**; y corre su **IA generativa directamente en el celular con QVAC**,
> sin nube y sin conexión.

**Hackathon Oaxaca 2027 · Economía Digital** (19–20 de noviembre de 2026) ·
Entrenamiento en GPU NVIDIA · React Native (Expo) + QVAC

**Hackatón México de Pey · camino "Negocios que cobran y entregan"** (entrega: 15 de
diciembre de 2026): cobro **CoDi real** con la API de Pey → la venta queda en la bitácora
SHA-256 → el pedido pasa a **"Listo para entregar"** → Hermes lo anuncia en voz alta en el
iPhone. Ver [Cobro CoDi real con Pey](#-cobro-codi-real-con-pey).

> 🔑 **¿Quieres probarlo?** [Córrelo con tu propia llave de Pey](#-córrelo-con-tu-propia-llave-de-pey), paso a paso.

---

## 📋 Índice

1. [El problema](#-el-problema)
2. [La solución](#-la-solución)
3. [IA generativa que se adapta a tu negocio](#-ia-generativa-que-se-adapta-a-tu-negocio)
4. [IA sin internet con QVAC (local y P2P)](#-ia-sin-internet-con-qvac-local-y-p2p)
5. [Integridad: hashes, contrato inteligente y Solana](#-integridad-hashes-contrato-inteligente-y-solana)
6. [Uso exclusivo para negocios lícitos](#-uso-exclusivo-para-negocios-lícitos)
7. [Cobro CoDi real con Pey](#-cobro-codi-real-con-pey)
8. [Córrelo con tu propia llave de Pey](#-córrelo-con-tu-propia-llave-de-pey)
9. [Arquitectura: qué corre dónde](#-arquitectura-qué-corre-dónde)
10. [Entrenamiento en NVIDIA y evidencias](#-entrenamiento-en-nvidia-y-evidencias)
11. [Instalación](#-instalación)
12. [Pruebas](#-pruebas)
13. [Estado actual y limitaciones](#-estado-actual-y-limitaciones)
14. [Estructura del repositorio](#-estructura-del-repositorio)
15. [Créditos](#-créditos)

---

## 🔥 El problema

### Una ley que cambia cómo se cobra en México
El **4 de noviembre de 2026** se publicó en el DOF la **Ley de Economía Digital
para Pagos Digitales y Electrónicos**, vigente desde el 5 de noviembre. Su objetivo
es promover la adopción de medios de pago digitales: tarjetas, transferencias
(SPEI), códigos QR (CoDi, DiMo) y pagos sin contacto (NFC). Además:

- **Hacienda (SHCP) puede definir sectores estratégicos** en los que el pago
  digital sea **la única forma de pago**, con una transición gradual del efectivo.
- Si una **contingencia** impide recibir pagos digitales, se permite cobrar en
  **efectivo o cheque**.
- Reconoce la **CURP Digital** y el **Expediente Digital Ciudadano** para
  contratar servicios financieros a distancia.

Para el pequeño comercio esto es una revolución: el cobro digital deja de ser
opcional en algunos giros y se vuelve la puerta de entrada a la formalización, al
historial de ingresos y al crédito.

### El comerciante oaxaqueño quiere digitalizarse, pero la entrada cuesta
En los mercados, tienditas, talleres y puestos de Oaxaca encontramos lo mismo: el
dueño **sí quiere** una app que le ayude a llevar sus ventas, sus compras y sus
cuentas con Hacienda, pero choca con una **barrera de entrada**:

- Las soluciones de bancos y terminales piden **inversión inicial**: compra o
  renta de terminal, comisiones, saldos mínimos o planes mensuales.
- Están pensadas para negocios que ya son "digitales": formularios largos,
  lenguaje técnico y menús iguales para todos los giros.
- Dependen de **internet estable**, que no siempre hay en el mercado, en la
  Sierra o en la Costa.
- No resuelven lo que el comerciante sí hace todos los días: anotar a mano,
  guardar el ticket del repartidor y "sacar cuentas" al final de la semana.

---

## 💡 La solución

**QuickCoti OS** es una app gratuita de administración para **cualquier** negocio
pequeño: el herrero, la tiendita de abarrotes, la fonda, quien renta sillas para
fiestas o quien hace entregas a domicilio.

| Función | Cómo ayuda |
|---|---|
| 🎙️ **Entrevista inicial con IA** | Hermes pregunta cómo es tu negocio y **configura la app a tu medida** |
| 💵 **Ventas y cobros** | Efectivo, tarjeta, transferencia y CoDi, con las reglas de la ley aplicadas en automático |
| 📸 **Compras con foto del ticket** | La cámara lee el ticket o la nota del proveedor; tú confirmas antes de guardar |
| 📝 **Cotizaciones, anticipos y liquidaciones** | Para trabajos a la medida (herrería, carpintería, eventos) |
| 🪑 **Rentas y entregas** | Depósitos, fechas de devolución y pedidos a domicilio |
| 📊 **Estadísticas e impuestos estimados** | Ganancias, metas de venta, IVA e ISR del RESICO estimados |
| 🔒 **Bitácora inalterable** | Cada operación queda encadenada con hash SHA-256 |
| ♿ **Accesibilidad** | Voz primero y toque siempre, letra grande y alto contraste (ver [`docs_entrega/ACCESIBILIDAD_Y_HCI.md`](docs_entrega/ACCESIBILIDAD_Y_HCI.md)) |

**Sin inversión inicial:** no requiere terminal, ni plan mensual, ni servidor en
la nube. Basta un celular.

---

## 🧠 IA generativa que se adapta a tu negocio

QuickCoti **no trae un menú fijo**. La app se genera a partir de **una pregunta
inicial**:

> **Hermes:** ¡Hola! Soy Hermes. ¿Cómo se llama tu negocio y a qué se dedica?
> **Dueño:** Herrería Hermanos Ruiz, hacemos puertas y protecciones a la medida.

A partir de esa respuesta, el modelo de lenguaje **genera** la siguiente pregunta
(una a la vez, en español sencillo y con las palabras del dueño) hasta entender
cómo funciona el negocio. Al final **genera un perfil estructurado** (JSON) que
define la app:

```
Pregunta inicial ─► Hermes (LLM generativo, QVAC en el celular)
                     │  genera preguntas de seguimiento (máx. 7)
                     ▼
               Perfil del negocio (JSON)
               giro · inventario sí/no · cotizaciones · anticipos ·
               rentas · entregas · medios de pago · proveedores ·
               vocabulario propio ("Trabajo" en vez de "Venta")
                     │
                     ▼
               Agente Configurador (reglas auditables)
               prediseño visual · meta de ingresos · orden del Inicio
                     │
                     ▼
               App personalizada  →  el dueño revisa y ajusta
```

- **Un herrero** obtiene cotizaciones y anticipos, sin inventario.
- **Una tiendita** obtiene inventario con foto del ticket del proveedor.
- **Quien renta sillas** obtiene rentas con depósito y fecha de devolución.
- Lo que el negocio no usa **se oculta** para que la pantalla quede limpia, y se
  puede volver a activar en Ajustes.

Si algo no quedó claro, Hermes lo marca como información faltante **en vez de
inventarlo**, y nada se guarda sin que el dueño lo confirme.

Código: [`app-rn/src/ai/hermes.ts`](app-rn/src/ai/hermes.ts),
[`app-rn/src/ai/prompts.ts`](app-rn/src/ai/prompts.ts),
[`app-rn/src/ai/configurador.ts`](app-rn/src/ai/configurador.ts).

---

## 📶 IA sin internet con QVAC (local y P2P)

Toda la IA de QuickCoti corre **dentro del celular** con
[**QVAC**](https://docs.qvac.tether.io/), el SDK de IA local de Tether:

| Modelo | Tarea | Dónde corre |
|---|---|---|
| **Qwen3-1.7B (Q4) + LoRA QuickCoti** | Entrevista, perfil y asistente | iPhone, vía QVAC (GPU Metal) |
| **OCR EasyOCR latino** | Leer texto de tickets y notas | iPhone, vía QVAC |
| **Detector YOLO propio** (`quickcoti_vision.onnx`) | Ubicar proveedor, renglones y total en el ticket | iPhone, vía onnxruntime |

### ¿Por qué QVAC?
- **Funciona sin internet.** Una vez descargados los modelos, la entrevista, la
  lectura de tickets y el asistente funcionan en modo avión. Es clave en mercados y
  comunidades con mala señal.
- **Privacidad por diseño.** Las ventas, compras y datos del negocio **nunca salen
  del celular** para que una IA en la nube los procese.
- **Costo cero por uso.** No se paga una API por cada pregunta, lo que mantiene la
  app gratuita y sin barrera de entrada.
- **Peer-to-peer (P2P).** QVAC es un ecosistema *local-first y P2P*: los
  dispositivos se comunican directamente, sin un servidor central. Los modelos de
  su registro se distribuyen de forma P2P (como BitTorrent, pero para IA) y admite
  **inferencia delegada**: un dispositivo puede dar servicio de IA a otro que se
  conecta como cliente ligero, sin pasar por la nube. Esto permite que, por ejemplo,
  un celular con más capacidad atienda a otros del mismo mercado, y que la app no
  dependa de la infraestructura de una sola empresa.
- **Entrenable.** QVAC permite ajustar modelos (LoRA) y cargarlos en el
  dispositivo; así llevamos al celular el modelo que entrenamos en NVIDIA.

Si QVAC no está disponible (por ejemplo, en el simulador), la app sigue
funcionando con reglas (**modo MOCK**) y **lo indica en pantalla**: nunca finge
que usó IA.

Código: [`app-rn/src/ai/qvac.ts`](app-rn/src/ai/qvac.ts).

---

## 🔐 Integridad: hashes, contrato inteligente y Solana

Para que los **cálculos de impuestos** sean confiables, los datos de los que salen
no deben poder alterarse. QuickCoti lo garantiza en tres capas.

### Capa 1 — Bitácora encadenada SHA-256 ✅ (implementada)
Cada operación (venta, compra, cotización, renta, entrega, venta bloqueada…)
genera un registro **append-only** cuyo hash incluye el hash del registro
anterior:

```
hash_n = SHA256( índice | fecha | tipo | datos canónicos | hash_(n-1) )
```

- Si alguien cambia **un solo dato** de una venta pasada, su hash ya no coincide y
  **toda la cadena posterior se rompe**.
- La función de **auditoría** recalcula la cadena y señala el **primer registro
  alterado** (Menú ☰ → Integridad de la bitácora → **Auditar integridad**).
- Las ventas y compras **no se pueden editar** una vez registradas; la app lo avisa
  antes de confirmar.
- Las **estimaciones de IVA e ISR (RESICO)** se calculan sobre esas operaciones
  inalterables.

Código: [`app-rn/src/ledger.ts`](app-rn/src/ledger.ts).

### Capa 2 — "Contrato inteligente" de reglas legales ✅ (implementado)
Antes de registrar cualquier operación, un **motor de reglas determinista** la
evalúa, igual que un contrato inteligente: mismas entradas, misma decisión,
siempre auditable.

| Regla | Qué verifica | Fundamento |
|---|---|---|
| **R1** Efectivo por contingencia | Solo permite efectivo "por contingencia" si hay una contingencia abierta | Ley de Economía Digital (contingencias) |
| **R2** Sector solo digital | Bloquea efectivo si el giro está marcado como "solo pagos digitales" | Ley de Economía Digital (sectores que define la SHCP) |
| **R3** Trazabilidad mínima | Exige monto, concepto y medio de pago | Bases del hackathon §11 |
| **R4** Revisión humana | Bloquea datos leídos por IA hasta que el dueño los confirme | Bases del hackathon §6-d |

Las operaciones bloqueadas **también quedan en la bitácora**, con la regla que las
detuvo.

Código: [`app-rn/src/rules.ts`](app-rn/src/rules.ts) · pruebas: `npm run test:rules`.

### Capa 3 — Anclaje de hashes en Solana 🧪 (en desarrollo)
La bitácora local demuestra que **nadie alteró la cadena dentro del celular**. Para
probarlo **ante terceros** (un contador, el SAT o un banco que evalúa un crédito),
el siguiente paso es **anclar el hash de la cadena en un contrato inteligente en
Solana**:

```
Bitácora local (SHA-256)          Solana (programa QuickCoti)
  ... ─► hash_41 ─► hash_42  ──►  anclar(índice = 42, hash_42)
                                  cuenta del negocio (PDA):
                                  { último_índice, último_hash, fecha }
```

- **Solo se publica el hash (32 bytes), nunca los datos** del negocio ni datos
  personales. Así se cumple la protección de datos y nadie puede leer las ventas en
  la cadena.
- El programa solo acepta **índices crecientes**: no se puede "regresar" la
  bitácora a una versión anterior.
- **Offline-first:** el celular junta los anclajes y los envía cuando hay conexión
  (por ejemplo, al cierre del día).
- **Verificación pública:** cualquiera puede recalcular la cadena que le comparte
  el dueño y compararla con el hash anclado en Solana.
- Por qué Solana: confirmación en segundos y comisiones de fracciones de centavo,
  compatibles con un negocio que registra decenas de operaciones al día.

> ⚠️ **Estado:** esta capa está diseñada pero **aún no está en el código** de esta
> versión. Hoy la integridad se garantiza con las capas 1 y 2.

---

## ⚖️ Uso exclusivo para negocios lícitos

QuickCoti está hecho para **formalizar y fortalecer** negocios legítimos. Su uso
**solo está permitido para actividades lícitas**. Queda prohibido usarlo para
registrar, cobrar o encubrir operaciones de actividades ilícitas (venta de
sustancias o bienes prohibidos, operaciones con recursos de procedencia ilícita,
evasión fiscal, entre otras).

Hoy esto se sostiene en el diseño de la app:
- **Trazabilidad total:** cada operación queda en una bitácora inalterable y
  auditable (capa 1).
- **Reglas legales antes de cada cobro** (capa 2).
- **Revisión humana obligatoria** de todo lo que interpreta la IA (R4).

> 🧪 **En desarrollo:** una regla **R5 · Giro lícito** que valide el giro declarado
> en la entrevista y los conceptos de venta contra una lista de actividades
> prohibidas, y la aceptación de términos de uso al configurar la app.

---

## 💸 Cobro CoDi real con Pey

Para el camino **"Negocios que cobran y entregan"** del Hackatón México de Pey, el cobro
CoDi dejó de ser simulado: la app cobra **dinero real** con la [API de Pey](https://docs.pey.mx).

```
iPhone (SaleScreen)            Mac (backend FastAPI)                 Pey / Banxico
 "CoDi con tu banco (Pey)" ──▶ POST /api/v1/payments/pey/create ──▶ POST /codi/qr
          ◀── QR CoDi (PNG) ◀──  id, qrString, qrImage          ◀── 201
 el cliente escanea con la app de SU banco y paga
 cada 3 s ───────────────────▶ GET /api/v1/payments/pey/status/{id} ─▶ GET /transaction/codi/qr/{id}
          ◀── PAID ◀──────────  status PENDING | PAID
 PAID → venta en la bitácora SHA-256 → pedido «listo_para_entregar» → Hermes: "Pagado. Pedido listo para entregar."
```

- **La llave `PEY_API_KEY` vive solo en `backend/.env` de la Mac** (ignorado por git). Nunca
  está en la app, en el repositorio ni en la bitácora.
- **Consulta periódica en vez de webhook:** el backend corre en la Mac, sin URL pública.
- **Pey no tiene sandbox:** se prueba en producción con **$0.01 MXN**.
- Al pagarse, si el cobro venía de una entrega, esa entrega pasa a "📦 Listo para
  entregar"; si no, se crea un pedido "Recoge en el negocio" con ese estado. La bitácora
  guarda `venta` y `pedido_listo` (id del cobro de Pey, referencia numérica, concepto y monto).
- **El CoDi simulado se queda solo como respaldo por contingencia** y está etiquetado
  "SIMULADO · NO ES UN QR CoDi VÁLIDO" en la pantalla, el QR y el ticket.

Código: [`backend/payments_pey.py`](backend/payments_pey.py) ·
[`app-rn/src/payments.ts`](app-rn/src/payments.ts) ·
[`app-rn/src/screens/SaleScreen.tsx`](app-rn/src/screens/SaleScreen.tsx) ·
[`app-rn/src/ai/pey.ts`](app-rn/src/ai/pey.ts).

**Cómo probarlo:** sigue [Córrelo con tu propia llave de Pey](#-córrelo-con-tu-propia-llave-de-pey).

---

## 🔑 Córrelo con tu propia llave de Pey

Necesitas una Mac con Xcode, [Node.js](https://nodejs.org), [CocoaPods](https://cocoapods.org) y
Python 3.12 o más nuevo, y una cuenta bancaria mexicana.

> ⚠️ **Pey no tiene sandbox: los cobros son reales.** Prueba siempre con **$0.01 MXN**.

### 1. Consigue tu llave en Pey
1. Crea tu perfil en [portal.pey.mx](https://portal.pey.mx).
2. En [**Finance**](https://portal.pey.mx/finance) crea una cuenta de pago de tipo **CoDi** con tu CLABE.
   El registro ante Banxico tarda hasta **5 días hábiles**.
3. En [**Developer**](https://portal.pey.mx/developers) pulsa **Create API Key**, ponle nombre y
   **vincúlale esa cuenta CoDi**. Sin ella, la llave no puede generar cobros.

¿No quieres esperar? Pey publica una **cuenta de prueba que se activa al momento** en
[su guía para crear la llave](https://docs.pey.mx/en/docs/tutorials/getting-started/create-an-api-key/).
El dinero que se paga a esa cuenta **no se devuelve**: usa solo $0.01.

### 2. Descarga el proyecto y guarda tu llave
```bash
git clone -b entrega-final https://github.com/josetiky/Conta-facil-Hackaton-Mexico-Pey.git
cd Conta-facil-Hackaton-Mexico-Pey/backend
cp .env.example .env
open -e .env        # pega tu llave después de PEY_API_KEY= y guarda
```
`backend/.env` está en `.gitignore`. **Nunca subas la llave** ni la pegues en la app o en un chat.

### 3. Levanta el backend
```bash
./iniciar_pagos.command
```
Crea el entorno de Python, instala lo necesario y muestra la dirección para la app
(`http://IP_DE_TU_MAC:8000`). Si pide el token de Mercado Pago, pulsa Enter para omitirlo.

<details><summary>O hazlo a mano</summary>

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install fastapi uvicorn pydantic python-multipart openai pillow httpx
MOCK_MODE=1 uvicorn main:app --host 0.0.0.0 --port 8000
```
Se usa `uvicorn` sin `[standard]` porque ese extra puede no compilar en versiones nuevas de Python.
</details>

### 4. Comprueba la conexión y haz un cobro de $0.01
En otra terminal:
```bash
curl -s http://localhost:8000/api/v1/health
```
Debe decir `"pey":"produccion"`. Eso confirma que el backend **leyó** una llave; si es válida se sabe al crear el cobro:
```bash
curl -s -X POST http://localhost:8000/api/v1/payments/pey/create -H 'Content-Type: application/json' -d '{"concept":"Prueba","amount":0.01}'
curl -s http://localhost:8000/api/v1/payments/pey/status/ID_DEL_COBRO
```
La primera respuesta trae el `id` y el QR (`qrImage`, un PNG en base64; en la app se ve directo). Págalo
con la app de tu banco y repite la segunda: pasa de `PENDING` a `PAID`.

### 5. Corre la app en el iPhone
Desde la raíz del proyecto:
```bash
cd app-rn
npm ci
npx expo prebuild -p ios --no-install     # genera ios/ con los binarios de QVAC, que no están en el repo
./scripts/preparar-onnxruntime.sh         # ver la nota de abajo
(cd ios && LANG=en_US.UTF-8 pod install)
npx expo run:ios --device                 # sin --device abre el simulador
```
En la app: **Más → Ajustes → Servidor de pagos** → `http://IP_DE_TU_MAC:8000` → **Probar conexión**. El iPhone y la
Mac deben estar en la misma red Wi-Fi. Después cobra con **CoDi con tu banco (Pey)**.

> **Nota sobre `onnxruntime-c`:** al 15 de diciembre de 2026 su servidor de descargas tiene un certificado SSL
> inválido y `pod install` falla. `preparar-onnxruntime.sh` baja la misma versión (1.30.0) del paquete oficial de
> Microsoft en NuGet, comprueba su SHA-512 y la agrega a `ios/Podfile` como pod local. `expo prebuild`
> regenera ese archivo, así que vuelve a correr el script después de cada prebuild.

### Errores comunes
| Qué ves | Qué significa | Qué hacer |
|---|---|---|
| `"pey":"sin_configurar"` | El backend no encontró la llave | Revisa `PEY_API_KEY=` en `backend/.env` y reinicia el backend |
| "Pey rechazó la llave" (Pey responde 401 o 403) | Llave inválida, incompleta o revocada | Cópiala completa otra vez o crea una nueva en Developer |
| "La llave de Pey no tiene una cuenta CoDi vinculada" (Pey responde 400, `API key does not have CoDi enabled`) | Falta la cuenta CoDi o aún no está activa | Vincúlala en el portal y espera a que Banxico la active |
| La app no conecta | Otra red, IP equivocada o firewall | Misma Wi-Fi, revisa la IP y permite conexiones entrantes a Python |
| `pod install` falla con `onnxruntime-c` y SSL | Certificado del servidor de descargas | Corre `./scripts/preparar-onnxruntime.sh` |

**Cuida tu red:** el backend no pide contraseña. Quien esté en tu misma Wi-Fi podría generar cobros con tu
llave, así que úsalo en una red de confianza y apágalo (Ctrl + C) al terminar.

**El CoDi SIMULADO es solo un respaldo** para contingencias: no mueve dinero y su QR no es válido. El cobro real es
siempre **CoDi con tu banco (Pey)**.

---

## 🏗️ Arquitectura: qué corre dónde

| Componente | Dónde corre | Entrenado por el equipo | Estado |
|---|---|---|---|
| Hermes: Qwen3-1.7B + LoRA (QVAC) | iPhone | ✅ LoRA entrenado en NVIDIA | ✅ |
| Agente Configurador | iPhone | — (reglas auditables) | ✅ |
| Detector YOLO de zonas del ticket | iPhone (onnxruntime) | ✅ NVIDIA + TensorRT | ✅ |
| OCR EasyOCR latino (QVAC) | iPhone | ❌ preentrenado, declarado | ✅ |
| Motor de reglas + bitácora SHA-256 | iPhone | — (reglas verificables) | ✅ |
| Impuestos estimados (IVA, ISR RESICO) | iPhone | — | ✅ |
| Mercado Pago (cobro celular a celular) | Mac (guarda el token) → API de Mercado Pago | — | ✅ sandbox |
| CoDi real con Pey | Mac (guarda `PEY_API_KEY`) → API de Pey → Banxico | — | ✅ producción ($0.01 para pruebas) |
| CoDi simulado (respaldo por contingencia) | iPhone | — | ⚠️ simulado, etiquetado |
| Anclaje en Solana | iPhone → Solana | — | 🧪 en desarrollo |

**Stack:** React Native + Expo SDK 58 · TypeScript · QVAC SDK · onnxruntime ·
FastAPI (backend opcional en `backend/`) · PyTorch / Ultralytics / PEFT para
entrenamiento.

---

## 🖥️ Entrenamiento en NVIDIA y evidencias

Durante el hackathon entrenamos en una GPU **NVIDIA Tesla T4** (CUDA 12.3):

**Asistente (LoRA sobre Qwen3-1.7B)**, evaluado con casos reservados que nunca se
usaron para entrenar:

| Tarea | Casos | Modelo base | Modelo ajustado |
|---|---|---|---|
| T1 · Perfil del negocio correcto | 20 | 18/20 | **19/20** |
| T2 · Leer total y renglones del ticket | 11 | 0/11 | **11/11** |
| T3 · Confirmar, reconocer fuera de alcance o citar fuente | 17 | 3/17 | **15/17** |

Detalle: [`training/llm/EVAL_ASISTENTE_V2.md`](training/llm/EVAL_ASISTENTE_V2.md).

**Detector de visión (YOLO)**: exportado a ONNX (para el iPhone) y a TensorRT FP16
(para GPU NVIDIA). Latencia de **26.2 ms en PyTorch y 17.4 ms con TensorRT FP16**.
Detalle: [`training/vision/REGISTRO_VISION.json`](training/vision/REGISTRO_VISION.json).

**Huellas de los modelos:** [`models/SHA256SUMS.txt`](models/SHA256SUMS.txt)
contiene los SHA-256 de los pesos entregados, para verificar que los modelos que
corren en la app son los entrenados en el evento.

Comandos del evento, paso a paso: [`README_EVENTO.md`](README_EVENTO.md).

---

## 🚀 Instalación

Guía completa en [`app-rn/README.md`](app-rn/README.md). Resumen:

```bash
cd app-rn
npm install
npx expo install --fix
npx expo prebuild --clean        # genera ios/ con el plugin de QVAC
npx expo run:ios --device        # iPhone por cable (QVAC no corre en simulador)
```

**Modelos al iPhone:** con los archivos entrenados en `models/` en la Mac:
```bash
cd models && python3 -m http.server 8080
```
En la app: Ajustes → Servidor de modelos `http://IP_DE_TU_MAC:8080` → **Descargar
modelos** → **Cargar IA local (QVAC)**. La primera carga descarga el modelo base
(~1 GB); a partir de ahí funciona sin internet.

> Los pesos (`.gguf`, `.onnx`) no se versionan en GitHub por su tamaño (ver
> `.gitignore`).

---

## ✅ Pruebas

La lógica de negocio es TypeScript puro y se prueba sin celular:

```bash
cd app-rn
npm run test:rules          # motor de reglas legales
npm run test:impuestos      # IVA e ISR RESICO
npm run test:venta          # flujo de venta
# también: test:tema test:estadisticas test:periodo test:cotizacion
#          test:factura test:documentos test:limpiar test:titular test:pey
```

**271 casos en 13 suites**, todos pasan (verificado el 13 de diciembre de 2026).

---

## 🚧 Estado actual y limitaciones

Somos transparentes con lo que es real y lo que no:

- **CoDi real con Pey** cobra dinero real; se prueba con $0.01 MXN porque Pey no tiene
  sandbox. Necesita que la llave tenga vinculada una cuenta de pago CoDi activa (registrar
  una CLABE con Banxico tarda hasta 5 días hábiles) y que la Mac con el backend esté en la
  misma red que el iPhone.
- **El CoDi simulado** se conserva solo como respaldo por contingencia: su QR no es
  válido y no mueve dinero. El QR y el ticket muestran solo los últimos 4 dígitos de la CLABE.
- **Mercado Pago corre en modo de prueba (sandbox)**, con tarjetas de prueba.
- **Los impuestos son estimaciones** para orientar al dueño; no son una
  declaración ni sustituyen al contador. La tabla del RESICO debe actualizarse en
  enero de 2027.
- **Los artículos de la ley** citados por las reglas R1 y R2 están marcados como
  "VERIFICAR" en el código.
- **El anclaje en Solana y la regla R5 de giro lícito** están en desarrollo.
- El **aviso de privacidad** es un borrador
  ([`docs_entrega/AVISO_PRIVACIDAD.md`](docs_entrega/AVISO_PRIVACIDAD.md)) que debe
  revisar un abogado antes de usar la app con usuarios reales.

---

## 📁 Estructura del repositorio

```
QuickCoti-OS-Hackathon2027/
├── app-rn/                   ← App React Native + QVAC (la que se presenta)
│   ├── App.tsx
│   └── src/
│       ├── ai/               ← Hermes, QVAC, configurador, visión, OCR por zonas
│       ├── screens/          ← Entrevista, venta, tickets, cotizaciones, estadísticas…
│       ├── titular/          ← Datos del titular (almacenamiento seguro)
│       ├── rules.ts          ← "Contrato inteligente": reglas legales
│       ├── ledger.ts         ← Bitácora encadenada SHA-256
│       ├── impuestos.ts      ← IVA e ISR RESICO estimados
│       └── *.selftest.ts     ← Pruebas
├── backend/                  ← FastAPI: CoDi real con Pey, Mercado Pago, RAG de la ley
├── training/
│   ├── llm/                  ← Dataset, LoRA (PEFT y QVAC), evaluación, exportación GGUF
│   └── vision/               ← Dataset y entrenamiento del detector YOLO
├── models/SHA256SUMS.txt     ← Huellas de los modelos entregados
├── docs_entrega/             ← Accesibilidad/HCI, aviso de privacidad, guion del video y texto de entrega
├── lab_v2/                   ← Segundo ajuste de Hermes (rentas y entregas)
└── README_EVENTO.md          ← Comandos del evento en orden
```

---

## 👥 Créditos

**Proyecto:** QuickCoti OS · Hackathon Oaxaca 2027 — Economía Digital

**Equipo:**
- José Ángel García Ruiz — [rol]
- [POR COMPLETAR: integrantes y roles]

**Tecnologías de terceros:** [QVAC (Tether)](https://docs.qvac.tether.io/) ·
[Qwen3](https://huggingface.co/Qwen) · EasyOCR · Ultralytics YOLO · ONNX Runtime ·
Expo / React Native · [Pey](https://pey.mx) (CoDi) · Mercado Pago. Datasets de tickets: CORD-v2 y SROIE.

*Hecho en Oaxaca, para los negocios de Oaxaca y de México.*
