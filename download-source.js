const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const deploymentId = "dpl_J1uGm6jSdjJc2K9gcvYF6b7Fro4n";
const slug = "lensaferuz";
const outputDir = path.resolve("source-code");

const tree = require("./deployment-files.json");
const files = [];

function collect(items, currentPath = "") {
  for (const item of items) {
    const fullPath = currentPath
      ? `${currentPath}/${item.name}`
      : item.name;

    if (item.type === "directory") {
      collect(item.children || [], fullPath);
    } else if (
      item.type === "file" &&
      fullPath.startsWith("src/") &&
      item.uid
    ) {
      files.push({ path: fullPath, uid: item.uid });
    }
  }
}

collect(tree);

if (!files.length) {
  console.error("Tiada source files dijumpai.");
  process.exit(1);
}

fs.mkdirSync(outputDir, { recursive: true });

console.log(`\nMenjumpai ${files.length} fail source code.\n`);

let success = 0;
let failed = [];

for (const file of files) {
  try {
    const endpoint =
      `/v8/deployments/${deploymentId}/files/${file.uid}?slug=${slug}`;

    const result = execFileSync(
      "vercel",
      ["api", endpoint],
      { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 }
    );

    const jsonStart = result.indexOf("{");
    const json = JSON.parse(result.slice(jsonStart));
    const content = Buffer.from(json.data, "base64");

    const destination = path.join(outputDir, file.path);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, content);

    success++;
    console.log(`[${success}/${files.length}] OK ${file.path}`);
  } catch (error) {
    failed.push(file.path);
    console.log(`[GAGAL] ${file.path}`);
  }
}

console.log("\n========== SELESAI ==========");
console.log(`Berjaya: ${success}`);
console.log(`Gagal: ${failed.length}`);

if (failed.length) {
  console.log("\nFail yang gagal:");
  failed.forEach(f => console.log(f));
}

console.log(`\nLokasi source code: ${outputDir}`);
