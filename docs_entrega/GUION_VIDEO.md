# Guion del video — Conta-facil × Pey (2 minutos)

Camino: **Negocios que cobran y entregan** · Hackatón México de Pey

**Qué se tiene que ver, sin cortes:** un cobro **CoDi real** con la API de Pey → el pago llega
(PAID) → la venta entra a la bitácora SHA-256 → el pedido pasa a **"Listo para entregar"** →
el iPhone lo dice en voz alta.

## Antes de grabar
- Backend corriendo en la Mac (`backend/iniciar_pagos.command`) y `/api/v1/health` con `"pey": "produccion"`.
- iPhone en la misma red Wi-Fi; en la app, **Ajustes → Servidor de pagos** con la IP de la Mac.
- Volumen del iPhone arriba (se oye la voz de Hermes).
- Un segundo celular con la app del banco lista para pagar por CoDi.
- Un pedido a domicilio ya capturado en **🛵 Entregas** (cliente, dirección, "2 comidas corridas").
- Monto de prueba: **$0.01** (Pey no tiene sandbox; cobra dinero real).
- Graba la pantalla del iPhone (grabación de iOS) y, con otra cámara, el celular que paga.

## Guion

| Tiempo | En pantalla | Lo que se dice (voz en off) |
|---|---|---|
| 0:00–0:12 | Portada: dueña de una fonda con el iPhone | "Doña Lupe vende comida y la lleva a domicilio. Cobra en efectivo, apunta en una libreta y a veces el pedido sale antes de que le paguen." |
| 0:12–0:25 | Entrevista por voz con Hermes | "Conta-facil se arma platicando. Hermes entiende que su negocio **cobra y entrega**, y le activa el cobro CoDi con Pey." |
| 0:25–0:40 | 🛵 Entregas → pedido de Juan → **Cobrar** | "Llega un pedido: dos comidas para Juan. Cobra desde el mismo pedido." |
| 0:40–0:55 | Botón **"CoDi con tu banco (Pey)"** → confirmar → aparece el QR con la etiqueta "CoDi REAL · Pey" | "Es un cobro CoDi real. La Mac le pide el QR a Pey; la llave de Pey nunca sale de la Mac." |
| 0:55–1:15 | Segundo celular: la app del banco escanea el QR y paga | "El cliente paga desde la app de su banco. Sin terminal, sin comisión de tarjeta." |
| 1:15–1:30 | iPhone: "Estado: PAGADO" → mensaje "Pagado por CoDi (Pey)" | "Conta-facil pregunta a Pey cada 3 segundos. En cuanto Banxico confirma, el pago aparece como pagado." |
| 1:30–1:40 | **Se oye a Hermes:** "Pagado… listo para entregar." | (silencio, que se escuche la voz del iPhone) |
| 1:40–1:50 | 🛵 Entregas: el pedido de Juan ahora dice **📦 Listo para entregar** | "El pedido pasa solo a listo para entregar. Nadie lo marcó a mano." |
| 1:50–1:58 | Bitácora: renglones `venta` y `pedido_listo` con su hash SHA-256 | "Cada paso queda en una bitácora encadenada con SHA-256: no se puede borrar ni cambiar sin que se note." |
| 1:58–2:00 | Logo + "Conta-facil × Pey" | "Conta-facil: cobra, entrega y lleva tus cuentas. Por voz." |

## Qué NO mostrar como real
- El botón **"CoDi QR (SIMULADO · respaldo)"** es solo para contingencias. Si se muestra, que se lea la etiqueta SIMULADO.
- Las facturas de la app son simuladas (no son CFDI).

## Plan B si el pago real no llega durante la grabación
1. Revisa el estado en la Mac con `curl -s http://localhost:8000/api/v1/payments/pey/status/<id>`.
2. Si Pey o el banco tardan, graba la toma del pago otra vez con un QR nuevo de $0.01; no edites el video para simular el PAID.
3. Solo como último recurso, muestra el CoDi simulado **diciendo en voz que es simulado**.
