#!/bin/bash
# Prepara onnxruntime-c como pod local cuando `pod install` no puede bajarlo de download.onnxruntime.ai
# (certificado SSL inválido). Lo toma del paquete oficial de Microsoft en NuGet y comprueba su SHA-512.
# Córrelo DESPUÉS de `npx expo prebuild`, porque prebuild regenera ios/Podfile. Se puede repetir sin problema.
set -euo pipefail
V=1.30.0
SHA512="xTgo+P2WWI1BrKQb91+G8YR1s/SFH07xZuc42kdgS2I6GLGOAKnMVhFqCk7nmce6L6ajho8wAcqixYAiwfE79g=="   # publicado por nuget.org
URL="https://api.nuget.org/v3-flatcontainer/microsoft.ml.onnxruntime/$V/microsoft.ml.onnxruntime.$V.nupkg"
BASE="${ORT_POD_DIR:-$HOME/Library/Caches/conta-facil-pods}"
DEST="$BASE/onnxruntime-c-$V"
PODFILE="$(cd "$(dirname "$0")/.." && pwd)/ios/Podfile"
[ -f "$PODFILE" ] || { echo "No existe ios/Podfile. Corre antes: npx expo prebuild -p ios --no-install"; exit 1; }

if [ ! -f "$DEST/onnxruntime-c.podspec.json" ]; then
  TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
  echo "Descargando onnxruntime $V de NuGet (~157 MB)…"
  curl -fL --progress-bar "$URL" -o "$TMP/ort.nupkg"
  [ "$(openssl dgst -sha512 -binary "$TMP/ort.nupkg" | openssl base64 -A)" = "$SHA512" ] \
    || { echo "La huella SHA-512 no coincide. No se usa el archivo."; exit 1; }
  unzip -q "$TMP/ort.nupkg" 'runtimes/ios/*' 'build/native/include/*' LICENSE -d "$TMP/ex"
  mkdir -p "$TMP/pod/Headers"
  unzip -q "$TMP/ex/runtimes/ios/native/onnxruntime.xcframework.zip" -d "$TMP/pod"
  cp "$TMP"/ex/build/native/include/*.h "$TMP"/ex/build/native/include/*.inc "$TMP/pod/Headers/"
  cp "$TMP/pod/onnxruntime.xcframework/ios-arm64/onnxruntime.framework/Headers/coreml_provider_factory.h" "$TMP/pod/Headers/"
  cp "$TMP/ex/LICENSE" "$TMP/pod/"
  cat > "$TMP/pod/onnxruntime-c.podspec.json" <<JSON
{
  "name": "onnxruntime-c",
  "version": "$V",
  "summary": "ONNX Runtime C/C++ Pod (copia local del paquete oficial de NuGet)",
  "homepage": "https://github.com/microsoft/onnxruntime",
  "authors": { "ONNX Runtime": "onnxruntime@microsoft.com" },
  "license": { "type": "MIT", "file": "LICENSE" },
  "source": { "http": "file://localhost/unused" },
  "platforms": { "ios": "15.1" },
  "vendored_frameworks": "onnxruntime.xcframework",
  "static_framework": true,
  "weak_frameworks": ["CoreML"],
  "frameworks": ["CoreFoundation", "Foundation", "Network", "Security", "SystemConfiguration", "UIKit"],
  "source_files": "Headers/*.h",
  "preserve_paths": ["LICENSE"],
  "libraries": "c++",
  "pod_target_xcconfig": { "OTHER_CPLUSPLUSFLAGS": "-fvisibility=hidden -fvisibility-inlines-hidden" }
}
JSON
  mkdir -p "$BASE"; rm -rf "$DEST"; mv "$TMP/pod" "$DEST"
fi
grep -q "pod 'onnxruntime-c'" "$PODFILE" \
  || sed -i '' "s|^target 'QuickCoti' do\$|&\\
  pod 'onnxruntime-c', :path => '$DEST'  # local: scripts/preparar-onnxruntime.sh|" "$PODFILE"
grep -q "pod 'onnxruntime-c'" "$PODFILE" || { echo "No pude agregar el pod a ios/Podfile."; exit 1; }
echo "Listo: onnxruntime-c $V en $DEST"
