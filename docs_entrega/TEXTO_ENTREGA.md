# Texto de entrega — Hackatón México de Pey

**Proyecto:** Conta-facil (QuickCoti OS)
**Camino:** Negocios que cobran y entregan
**Repositorio:** https://github.com/josetiky/Conta-facil-Hackaton-Mexico-Pey (rama `entrega-final`)
**Video (2 min):** [POR COMPLETAR: enlace]
**Equipo:** [POR COMPLETAR: integrantes y roles]

## En una frase
Una app para el pequeño negocio mexicano que **cobra con CoDi real a través de Pey** y, en
cuanto el pago se confirma, **registra la venta, deja el pedido listo para entregar y lo
anuncia en voz alta**, todo desde el iPhone y por voz.

## El problema
Las fondas, tiendas y talleres que entregan pedidos cobran en efectivo o por transferencia
"a ojo": no saben con certeza si ya les pagaron antes de entregar, y anotan en libretas.
Cobrar con terminal cuesta comisión y pedir capturas de pantalla de transferencias se presta
a fraudes.

## La solución
1. **Se arma platicando.** Hermes, una IA que corre en el iPhone con QVAC, entrevista al
   dueño. Si detecta que el negocio entrega pedidos o trabajos, le activa el cobro CoDi con Pey.
2. **Cobro CoDi real con Pey.** Desde una venta o desde un pedido a domicilio, la app muestra
   un QR CoDi generado por Pey ante Banxico. El cliente paga desde la app de su banco.
3. **Confirmación automática.** La app consulta a Pey cada 3 segundos. Cuando el cobro está
   **PAID**:
   - registra la venta en una **bitácora encadenada con SHA-256**;
   - pasa el pedido a **"Listo para entregar"** (y lo registra como `pedido_listo`);
   - **Hermes lo dice en voz alta** con las palabras del negocio ("Pagado… está listo para entregar").
4. **Compras con una foto.** El dueño fotografía el ticket de su proveedor. Un detector YOLO
   propio ubica renglones y total, el OCR de QVAC lee el texto y Hermes arma proveedor, fecha,
   renglones y total. Todo corre en el dispositivo, y **nada se guarda hasta que el dueño confirma**.
5. **Respaldo honesto.** Si falla la red, hay efectivo por contingencia y un CoDi simulado,
   siempre etiquetado como SIMULADO.

## Cómo usamos la API de Pey
- `POST https://api.pey.mx/codi/qr` con `amount`, `concept` (máx. 40), `expiration`,
  `numRef` (1 a 7 dígitos, aleatorio) y `generateImage: true` → mostramos el `qrImage` (o
  dibujamos el QR desde `qrString`).
- `GET https://api.pey.mx/transaction/codi/qr/{id}` → si algún `items[].status` es `PAID`,
  el cobro está pagado.
- Consulta periódica en lugar de webhook, porque el servidor del negocio es una Mac sin URL
  pública.
- La llave `PEY_API_KEY` vive solo en `backend/.env` de esa Mac; la app nunca la ve.
- A Pey no se le manda el nombre del cliente: la app quita del concepto los nombres registrados.
- Prueba en producción con **$0.01 MXN**, como recomienda Pey:
  [POR COMPLETAR: id del cobro de prueba y hora en que salió PAID]

## Visión por computadora con Hermes
- **Detector:** YOLO11n entrenado por nosotros en una Mac M4 Max con los 800 tickets públicos de
  CORD-v2 (561 entrenamiento, 117 validación, 122 prueba), exportado a ONNX (10.9 MB).
- **Resultados en los 122 tickets de prueba (mAP50):**

| Clase | Con 200 tickets | Con 800 tickets |
|---|---|---|
| General | 0.77 | **0.95** |
| Renglones | 0.66 | **0.93** |
| Total | 0.64 | **0.93** |
| Ticket completo | 0.999 | **1.0** |

  Cada modelo se midió con su propio grupo de prueba (30 y 122 tickets).
- **Contra inventos de la IA:** si Hermes propone un total que no está en el texto leído, la app lo
  descarta. Si el total no cuadra con la suma de los renglones, avisa.
- **Límites:** CORD son tickets impresos de Indonesia; falta medir con tickets mexicanos y notas a
  mano. El flujo completo se probó en el simulador de iPhone con un ticket de ejemplo sintético.

## Qué es real y qué no
| Parte | Estado |
|---|---|
| Cobro CoDi con Pey | ✅ real (dinero real; pruebas de $0.01) |
| Bitácora SHA-256 y reglas de la Ley de Economía Digital | ✅ real, en el iPhone |
| Hermes (Qwen3-1.7B con QVAC; LoRA propio entrenado en NVIDIA) | ✅ real, en el dispositivo, sin nube. Sin el archivo LoRA instalado usa el modelo base, y la app lo indica |
| Escáner de tickets (YOLO propio + OCR QVAC + Hermes) | ✅ real, en el dispositivo; probado en simulador con ticket de ejemplo |
| CoDi simulado | ⚠️ solo respaldo, etiquetado SIMULADO |
| Facturas | ⚠️ simuladas, no son CFDI |

## Tecnología
React Native (Expo) · TypeScript · QVAC (IA en el dispositivo) · YOLO11n + ONNX Runtime · FastAPI (servidor de pagos en
la Mac) · API de Pey (CoDi) · SHA-256.

## Cómo probarlo
Ver la sección **"Cobro CoDi real con Pey"** del [README](../README.md).
