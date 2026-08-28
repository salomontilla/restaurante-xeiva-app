/**
 * Busca clases de Tailwind pegadas a una interpolación de plantilla.
 *
 * POR QUÉ EXISTE ESTE SCRIPT. El escáner de Tailwind extrae candidatos del TEXTO del
 * fuente: no evalúa el código. Una clase escrita así:
 *
 *     return `border-occupied/30 bg-occupied-surface${hover}`;
 *
 * no deja `bg-occupied-surface` como palabra suelta, y la utilidad no se genera. El
 * token sigue definido en `:root`, así que no hay error de compilación, ni aviso de
 * ESLint, ni nada en consola — la mesa simplemente sale sin fondo.
 *
 * Pasó de verdad: las mesas ocupadas perdieron su color y costó varias sesiones
 * encontrarlo, porque el síntoma ("no veo los cambios") apunta a caché, no a esto.
 *
 * La regla: cada clase va como literal COMPLETO y suelto. Para componer, un arreglo con
 * `.filter(Boolean).join(" ")` o `cn(...)`.
 *
 *     node scripts/check-tailwind-classes.mjs
 */

import { readFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

const RAICES = ["app", "components", "modules", "lib"];

/** Prefijos de utilidad que de verdad pintan algo. Evita rutas y textos sueltos. */
const PREFIJOS =
  /^(bg|text|border|ring|fill|stroke|from|to|via|outline|shadow|divide|accent|decoration)[-/]/;

const PEGADA = /[A-Za-z0-9][-A-Za-z0-9/[\]().:%]*\$\{/g;

async function* archivos(dir) {
  for (const entrada of await readdir(dir, { withFileTypes: true })) {
    if (entrada.name === "node_modules" || entrada.name.startsWith(".")) continue;
    const ruta = join(dir, entrada.name);
    if (entrada.isDirectory()) yield* archivos(ruta);
    else if (/\.tsx?$/.test(entrada.name)) yield ruta;
  }
}

const hallazgos = [];

for (const raiz of RAICES) {
  for await (const ruta of archivos(raiz)) {
    const lineas = readFileSync(ruta, "utf8").split("\n");

    lineas.forEach((linea, i) => {
      // Los comentarios explican el problema; no son código que Tailwind deba generar.
      const limpia = linea.trim();
      if (limpia.startsWith("*") || limpia.startsWith("//")) return;

      for (const m of linea.matchAll(PEGADA)) {
        const clase = m[0].slice(0, -2);
        if (PREFIJOS.test(clase)) {
          hallazgos.push({ ruta, linea: i + 1, clase, texto: limpia.slice(0, 100) });
        }
      }
    });
  }
}

if (hallazgos.length === 0) {
  console.log("OK · ninguna clase pegada a una interpolación.");
  process.exit(0);
}

console.error(
  `\n${hallazgos.length} clase(s) que Tailwind puede no generar:\n`,
);
for (const h of hallazgos) {
  console.error(`  ${h.ruta}:${h.linea}`);
  console.error(`    en riesgo: ${h.clase}`);
  console.error(`    ${h.texto}\n`);
}
console.error(
  'Arréglalo escribiendo cada clase como literal suelto:\n' +
    '  ["border-occupied/30", "bg-occupied-surface", hover].filter(Boolean).join(" ")\n',
);
process.exit(1);
