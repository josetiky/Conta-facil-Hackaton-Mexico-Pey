"""Reentrenamiento del detector en Mac (Apple Silicon, MPS). Mismo esquema de clases que train_vision.py (NVIDIA).
Uso:  python train_vision_mac.py --data dataset/data.yaml --epochs 40 --imgsz 960 --batch 8
Salida: runs/quickcoti/<nombre>/ + export ONNX (960 px) copiado a ../../models/quickcoti_vision.onnx + REGISTRO_VISION_MAC.json"""
import argparse, datetime as dt, hashlib, json, platform, shutil, time
from pathlib import Path


def sha256(p: Path):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="dataset/data.yaml")
    ap.add_argument("--base", default="yolo11n.pt")
    ap.add_argument("--epochs", type=int, default=40)
    ap.add_argument("--imgsz", type=int, default=960)
    ap.add_argument("--batch", type=int, default=8)
    ap.add_argument("--name", default="mac_m4")
    a = ap.parse_args()
    import torch
    from ultralytics import YOLO
    dev = "mps" if torch.backends.mps.is_available() else "cpu"
    log = {"inicio": dt.datetime.now().isoformat(timespec="seconds"), "host": platform.node(), "equipo": platform.machine(),
           "dispositivo": dev, "torch": torch.__version__, "modelo_base": a.base, "parametros": vars(a)}
    t0 = time.time()
    res = YOLO(a.base).train(data=a.data, epochs=a.epochs, imgsz=a.imgsz, batch=a.batch, device=dev, workers=4,
                             project="runs/quickcoti", name=a.name, exist_ok=True, patience=15, seed=42,
                             degrees=8, perspective=0.0005, hsv_v=0.5, fliplr=0.0, mosaic=0.5)
    best = Path(res.save_dir) / "weights" / "best.pt"
    log["duracion_entrenamiento_min"] = round((time.time() - t0) / 60, 1)
    tuned = YOLO(str(best))
    m = tuned.val(data=a.data, split="test", imgsz=a.imgsz, device=dev, project="runs/quickcoti", name=a.name + "_test", exist_ok=True)
    names = tuned.names
    log["test"] = {"mAP50": round(float(m.box.map50), 4), "mAP50_95": round(float(m.box.map), 4),
                   "precision": round(float(m.box.mp), 4), "recall": round(float(m.box.mr), 4),
                   "mAP50_por_clase": {names[int(c)]: round(float(v), 4) for c, v in zip(m.box.ap_class_index, m.box.ap50)}}
    onnx = Path(tuned.export(format="onnx", imgsz=a.imgsz, simplify=True))
    dst = Path(__file__).resolve().parents[2] / "models" / "quickcoti_vision.onnx"
    dst.parent.mkdir(exist_ok=True)
    shutil.copy(onnx, dst)
    log["exportes"] = {"onnx": str(dst), "onnx_sha256": sha256(dst), "onnx_mb": round(dst.stat().st_size / 1e6, 1), "pesos": str(best)}
    log["fin"] = dt.datetime.now().isoformat(timespec="seconds")
    Path("REGISTRO_VISION_MAC.json").write_text(json.dumps(log, indent=2, ensure_ascii=False))
    print(json.dumps(log, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
