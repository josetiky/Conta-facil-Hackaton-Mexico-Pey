"""Cobro REAL por CoDi con la API de Pey (docs.pey.mx). El vendedor muestra el QR CoDi en su iPhone,
el cliente lo escanea con la app de SU banco y paga. La app consulta el estado periódicamente (sin webhook:
el backend vive en la Mac sin URL pública).
- Pey no tiene sandbox: se prueba en producción con $0.01 MXN.
- La llave PEY_API_KEY vive SOLO en backend/.env de la Mac (o en el entorno), nunca en la app ni en el repo.
- CoDi simulado (/api/v1/payments/codi-qr) queda solo como respaldo por contingencia."""
import os
import re
import secrets
from pathlib import Path
from typing import Any, Dict

import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/v1/payments/pey", tags=["Pey CoDi"])
API = "https://api.pey.mx"
_ENV_FILE = Path(__file__).resolve().parent / ".env"
_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def _load_env_key() -> None:
    """Lee solo PEY_API_KEY de backend/.env si no está ya en el entorno. Nunca la imprime."""
    if os.getenv("PEY_API_KEY") or not _ENV_FILE.exists():
        return
    for line in _ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("export "):
            line = line[7:].lstrip()
        if line.startswith("PEY_API_KEY="):
            os.environ["PEY_API_KEY"] = line.split("=", 1)[1].strip().strip('"').strip("'")
            return


_load_env_key()


def _token() -> str:
    t = os.getenv("PEY_API_KEY", "")
    if not t:
        raise HTTPException(503, "Falta PEY_API_KEY en backend/.env de la Mac. Usa CoDi simulado solo por contingencia.")
    return t


def mode() -> str:
    # Pey no tiene sandbox: con llave = producción real.
    return "produccion" if os.getenv("PEY_API_KEY") else "sin_configurar"


class CreateReq(BaseModel):
    concept: str
    amount: float          # en PESOS (0 = el cliente escribe el monto)
    expiration: int = 0    # segundos; 0 = sin vencimiento, si no mínimo 360


@router.post("/create")
async def create(req: CreateReq) -> Dict[str, Any]:
    if req.amount < 0:
        raise HTTPException(400, "El monto no puede ser negativo.")
    if req.expiration != 0 and req.expiration < 360:
        raise HTTPException(400, "expiration debe ser 0 (sin vencimiento) o al menos 360 segundos.")
    num_ref = str(secrets.randbelow(9_999_999) + 1)  # 1 a 7 dígitos
    body = {
        "amount": round(req.amount, 2),
        "concept": (req.concept.strip() or "Venta")[:40],
        "expiration": req.expiration,
        "numRef": num_ref,
        "generateImage": True,
    }
    try:
        async with httpx.AsyncClient(timeout=20) as c:
            r = await c.post(f"{API}/codi/qr", json=body, headers={"Authorization": f"Bearer {_token()}"})
    except httpx.HTTPError:
        raise HTTPException(503, "No hay conexión con Pey. Usa CoDi simulado o efectivo por contingencia.")
    if r.status_code >= 300:
        if "CoDi enabled" in r.text:
            raise HTTPException(502, "La llave de Pey no tiene una cuenta CoDi vinculada y activa (portal.pey.mx → Developer).")
        if r.status_code in (401, 403):
            raise HTTPException(502, "Pey rechazó la llave (PEY_API_KEY inválida o revocada).")
        raise HTTPException(502, f"Pey rechazó la solicitud ({r.status_code}): {r.text[:200]}")
    d = r.json()
    return {"id": d.get("id"), "qrString": d.get("qrString"), "qrImage": d.get("qrImage"), "numRef": num_ref,
            "mode": mode(), "request": body, "response_status": r.status_code}


@router.get("/status/{qr_id}")
async def status(qr_id: str) -> Dict[str, Any]:
    if not _ID_RE.match(qr_id):
        raise HTTPException(400, "id de cobro inválido.")
    try:
        async with httpx.AsyncClient(timeout=15) as c:
            r = await c.get(f"{API}/transaction/codi/qr/{qr_id}", headers={"Authorization": f"Bearer {_token()}"})
    except httpx.HTTPError:
        raise HTTPException(503, "Sin conexión con Pey para consultar el pago.")
    if r.status_code >= 300:
        raise HTTPException(502, f"Error al consultar Pey ({r.status_code}).")
    items = r.json().get("items") or []
    paid = [i for i in items if str(i.get("status", "")).upper() == "PAID"]
    if paid:
        p = paid[0]
        return {"id": qr_id, "status": "PAID", "detail": "Pago recibido por CoDi.", "amount": p.get("amount"),
                "items": len(items), "mode": mode()}
    return {"id": qr_id, "status": "PENDING", "detail": "Esperando a que el cliente pague…", "items": len(items), "mode": mode()}
