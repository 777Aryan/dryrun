import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const alias = "dryrun-preview.vercel.app";
const link = {
  projectId: "prj_Z21mH07a4eQr0cCSZYVkpxd9eevj",
  orgId: "team_B2j996kQowVBl7n2W4ZpF2vx",
  projectName: "dryrun",
};
const config = ".vercel/project.json";
if (!existsSync(config)) {
  mkdirSync(".vercel", { recursive: true });
  writeFileSync(config, JSON.stringify(link), { flag: "wx" });
}
const project = JSON.parse(readFileSync(config, "utf8"));
if (project.projectId !== link.projectId || project.orgId !== link.orgId)
  throw Error("Unexpected project link. Stopping before deployment.");

function run(...args) {
  const options = {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    env: {...process.env, VERCEL_ORG_ID:link.orgId, VERCEL_PROJECT_ID:link.projectId},
  };
  const scoped = [...args,"--scope","aryan-e786"];
  try {return execFileSync("vercel", scoped, options);}
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    return execFileSync("npx",["--yes","vercel@69.10.0",...scoped],options);
  }
}
const {deployment:d} = JSON.parse(run("deploy","--environment","preview","--yes","--json"));
if (d?.environment !== "preview" || d.readyState !== "READY" || d.productionUrl)
  throw Error("Unexpected deployment state. Keeping the existing preview link.");
console.log("Preview build",d.url);
for (const [path,status] of [["/",200],["/signin",200],["/dashboard",200],["/api/progress",401],["/api/run",403]]) {
  const res = await fetch(new URL(path,d.url),{redirect:"manual",signal:AbortSignal.timeout(30000)});
  await res.body?.cancel();
  if(res.status !== status) throw Error(path+" failed with "+res.status+". Keeping the existing preview link.");
}
console.log(run("alias","set",new URL(d.url).hostname,alias));
console.log("https://"+alias);
