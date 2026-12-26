/** Load the same browser dependency entries as the production Rollup graph. */
import { nodeResolve } from "@rollup/plugin-node-resolve";
import { rollup } from "rollup";

export async function bundleEntry(source, plugins = []) {
  const bundle = await rollup({
    input: "probe",
    plugins: [
      {
        name: "test-entry",
        resolveId: (id) => (id === "probe" ? id : null),
        load: (id) => (id === "probe" ? source : null),
      },
      ...plugins,
      nodeResolve({ browser: true }),
    ],
    onwarn(warning) {
      throw Error(warning.message);
    },
  });
  try {
    const {
      output: [chunk],
    } = await bundle.generate({ format: "cjs", exports: "named" });
    const exports = {};
    new Function("exports", chunk.code)(exports);
    return { ...exports, modules: Object.keys(chunk.modules) };
  } finally {
    await bundle.close();
  }
}
