import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

/**
 * ColorMaster publishes an independent webpack bundle for each plugin. Resolve
 * the same package's TypeScript sources so Rollup can share their conversion
 * functions and tables. Keep plugin registration and order in ExcalidrawAutomate.
 */
export function colorMasterShared() {
  const name = "@zsviczian/colormaster";
  const root = fileURLToPath(new URL("./src/", import.meta.resolve(name)));
  return {
    name: "excalidraw-shared-colormaster",
    resolveId(specifier, importer) {
      if (specifier === name) return resolve(root, "index.ts");
      if (specifier.startsWith(name + "/plugins/")) {
        return resolve(root, specifier.slice(name.length + 1) + ".ts");
      }
      if (importer?.startsWith(root) && specifier.startsWith(".")) {
        return resolve(importer, "..", specifier + ".ts");
      }
      return null;
    },
    transform(source, id) {
      if (!id.startsWith(root) || !id.endsWith(".ts")) return null;
      // The project's TS plugin excludes node_modules. Only transpile this graph.
      return ts.transpileModule(source, {
        fileName: id,
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
        },
      }).outputText;
    },
  };
}
