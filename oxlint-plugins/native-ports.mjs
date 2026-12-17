// Biome built-in rules that oxlint has no equivalent for.
const mk = (create) => ({ meta: { type: "problem" }, create });

export default {
  rules: {
    // Biome performance/noBarrelFile: a module that re-exports from other modules.
    "no-barrel-file": mk((context) => ({
      ExportAllDeclaration(node) {
        if (node.exportKind !== "type")
          context.report({
            node,
            message:
              "Barrel file: import from the source module instead of re-exporting it.",
          });
      },
      ExportNamedDeclaration(node) {
        if (!node.source || node.exportKind === "type") return;
        if (
          node.specifiers.length &&
          node.specifiers.every((s) => s.exportKind === "type")
        )
          return;
        context.report({
          node,
          message:
            "Barrel file: import from the source module instead of re-exporting it.",
        });
      },
    })),
    // Biome performance/noReExportAll.
    "no-re-export-all": mk((context) => ({
      ExportAllDeclaration(node) {
        context.report({
          node,
          message: "Do not use export * ; name what you re-export.",
        });
      },
    })),
  },
};
