# Guion del video — Conta-facil × Pey (2:30 aprox.)

Camino: **Negocios que cobran y entregan** · Hackatón México de Pey

**Lo que el jurado tiene que ver:** un cobro **CoDi real** con la API de Pey → el pago llega (PAID) →
la venta entra a la bitácora SHA-256 → el pedido pasa a **"Listo para entregar"** → el iPhone lo dice en voz alta.
Si la convocatoria exige 2 minutos exactos, quita la escena 8 y deja la frase de visión en el cierre.

## Antes de grabar
- [ ] CoDi activo en portal.pey.mx y `PEY_API_KEY` puesta en `backend/.env` (no abras ese archivo mientras grabas).
- [ ] Servidor de pagos corriendo en la Mac: doble clic en `backend/iniciar_pagos.command`.
- [ ] iPhone en el mismo Wi-Fi, y en la app **Ajustes → Servidor de pagos** con la IP de la Mac.
- [ ] Modelos descargados en el iPhone (**Ajustes → Descargar modelos**).
- [ ] Segundo celular con la app del banco lista para pagar por CoDi.
- [ ] Un cobro de prueba de **$0.01** ya pagado antes de grabar (es dinero real).
- [ ] Volumen arriba, No molestar activado y grabación de pantalla de iOS lista. Otra cámara para el celular que paga.

## Escenas

| # | Tiempo | Qué tocar | Qué se ve | Qué decir |
|---|---|---|---|---|
| 1 | 0:00–0:12 | Nada | Tú a cámara, o el inicio de la app | "Muchos negocios entregan pedidos sin saber si ya les pagaron, y apuntan todo en una libreta. Hicimos Conta-facil para eso." |
| 2 | 0:12–0:25 | Pestaña **Hermes** | Hermes, el asistente | "Hermes vive en el iPhone, sin nube. Entiende que mi negocio cobra y entrega, y activa el cobro CoDi con Pey." |
| 3 | 0:25–0:38 | **Inicio** → baja a **Más herramientas → Entregas** → nuevo pedido → llena cliente, dirección, "2 comidas corridas" y $0.01 → cobrar | El pedido pasa a Cobrar | "Llega un pedido de dos comidas. Lo cobro desde ahí mismo." |
| 4 | 0:38–0:52 | **CoDi con tu banco (Pey)** → confirmar | QR con la etiqueta "CoDi REAL · Pey" | "Este es un cobro CoDi real, hecho con la API de Pey. La llave no sale de mi servidor, y a Pey no le mandamos el nombre del cliente." |
| 5 | 0:52–1:10 | En el segundo celular, escanea y paga | La app del banco | "Mi cliente escanea y paga desde su banco. Sin terminal." |
| 6 | 1:10–1:25 | Nada: espera | "PAGADO" y la voz de Hermes | Guarda silencio para que se oiga a Hermes: "Pagado… listo para entregar". |
| 7 | 1:25–1:42 | **Inicio → Más herramientas → Entregas**; luego pestaña **Más → Seguridad de tus registros → Revisar mis registros** | **Listo para entregar** y "Todo en orden". En **Detalles técnicos (para el jurado)** están los datos de la bitácora | "El pedido cambió solo. Y todo queda en una bitácora encadenada con SHA-256: si alguien cambia algo, se nota." |
| 8 | 1:42–2:18 | Pestaña **Inventario → Registrar compra → Tomar foto a la nota** (o **Probar con ticket de ejemplo**) → revisa → **Confirmar y guardar** → **Sí, guardar** | Recuadros del detector, proveedor, renglones y total | "También registra compras con una foto. Entrenamos nuestro propio detector con 800 tickets: 0.95 de mAP50 en la prueba. Hermes ordena los datos en el teléfono, y nada se guarda hasta que yo confirmo." |
| 9 | 2:18–2:30 | Regresa a **Inicio** | Resumen del mes | "Conta-facil: cobra con Pey, entrega a tiempo y lleva tus cuentas." |

Los nombres cambian según el giro: en una fonda dice "Registrar compra de alimentos" y "Ventas de alimentos".
Todo lo demás (estadísticas, ayuda, ajustes) está en la pestaña **Más**.
En la escena 8 corta la espera de lectura y pon en pantalla "tiempo recortado".

## Qué NO mostrar como real
- **"CoDi QR (SIMULADO · respaldo)"** es solo para contingencias. Si aparece, que se lea SIMULADO y dilo.
- Las facturas de la app son simuladas (no son CFDI).
- Nunca muestres `backend/.env`, la llave de Pey ni el portal con la llave a la vista.

## Plan B si el pago real no llega
1. Revisa el estado en la Mac: `curl -s http://localhost:8000/api/v1/payments/pey/status/<id>`.
2. Si tarda, repite la toma con un QR nuevo de $0.01. No edites el video para fingir el PAID.
3. Como último recurso, usa el CoDi simulado **diciendo en voz alta que es simulado**.
