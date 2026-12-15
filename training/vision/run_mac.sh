#!/bin/zsh
# Pipeline completo en la Mac: dependencias → CORD-v2 → YOLO → entrenamiento MPS → ONNX. Log: training/vision/log_mac.txt
set -e
cd "$(dirname "$0")"
export UV_HTTP_TIMEOUT=300 HF_HUB_DOWNLOAD_TIMEOUT=120
[ -x .venv/bin/python ] || uv venv -q --python 3.12 .venv
for i in 1 2 3 4; do VIRTUAL_ENV=.venv uv pip install -q "ultralytics>=8.3" "datasets>=2.20" pyyaml pillow imagehash onnx onnxslim && break; echo "reintento $i"; sleep 20; done
.venv/bin/python -c "import torch;print('torch', torch.__version__, 'mps', torch.backends.mps.is_available())"
[ -d raw/cord/images ] || if [ -n "$PARQUET" ]; then .venv/bin/python cord_to_yolo.py --out raw/cord --max ${MAX:-800} --parquet ${=PARQUET}; else for i in 1 2 3; do .venv/bin/python cord_to_yolo.py --out raw/cord --max ${MAX:-800} && break; sleep 30; done; fi
.venv/bin/python prepare_yolo.py --sources raw/cord --out dataset
.venv/bin/python train_vision_mac.py --data dataset/data.yaml --epochs ${EPOCHS:-40} --imgsz 960 --batch 8 --name ${NAME:-mac_m4}
echo "LISTO"
