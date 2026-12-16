// Parche para expo-modules-jsi 58.0.23 con Xcode 26.3 (Swift 6.2.4), que falla con
// "sending 'slot' risks causing data races". Pasa el puntero como entero (Sendable) al cierre
// aislado; el comportamiento no cambia. Idempotente: va en "postinstall".
const fs = require('fs');
const path = require('path');

const file = path.join(
  __dirname, '..', 'node_modules', 'expo-modules-jsi', 'apple', 'Sources', 'ExpoModulesJSI',
  'Runtime', 'Values', 'JavaScriptObject.swift'
);
const anchor = '    try runtime._withUnsafeGuaranteedRef { runtime in\n      try JavaScriptActor.assumeIsolated {\n';
const before = anchor + '        try encode(JavaScriptValue.Slot(slot), runtime)\n';
const after = '    let slotBits = Int(bitPattern: slot)\n' + anchor +
  '        try encode(JavaScriptValue.Slot(UnsafeMutablePointer<facebook.jsi.Value>(bitPattern: slotBits)!), runtime)\n';

if (!fs.existsSync(file)) {
  console.log('[patch-expo-modules-jsi] no está instalado; nada que hacer');
  process.exit(0);
}
const src = fs.readFileSync(file, 'utf8');
if (src.includes('let slotBits = Int(bitPattern: slot)')) {
  console.log('[patch-expo-modules-jsi] ya aplicado');
} else if (src.split(before).length === 2) {
  fs.writeFileSync(file, src.replace(before, () => after));
  console.log('[patch-expo-modules-jsi] parche aplicado a JavaScriptObject.swift');
} else {
  // Otra versión de Expo puede traerlo ya corregido: se avisa sin romper la instalación.
  console.warn('[patch-expo-modules-jsi] el archivo cambió; no se aplicó el parche. Si Xcode falla en ' + file + ', revísalo.');
}
