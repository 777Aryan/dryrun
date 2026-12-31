import variant from "@jitl/quickjs-singlefile-browser-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import type { Example } from "./problems";

// No host bindings. Only primitive integers cross the VM boundary.
self.onmessage = async ({
  data,
}: {
  data: { code: string; name: string; cases: Example[] };
}) => {
  try {
    const js = await newQuickJSWASMModuleFromVariant(variant);
    const deadline = performance.now() + 2000;
    const values = data.cases.map(([a, k]) => {
      const vm = js.newContext();
      vm.runtime.setMemoryLimit(16 * 1024 * 1024);
      vm.runtime.setMaxStackSize(512 * 1024);
      vm.runtime.setInterruptHandler(() => performance.now() > deadline);
      const result = vm.evalCode(
        `"use strict";\n${data.code}\n;${data.name}([${a}],${k})`,
      );
      try {
        if (result.error) {
          const msg = vm.getProp(result.error, "message");
          try {
            throw Error(vm.getString(msg).slice(0, 2048) || "Execution failed");
          } finally {
            msg.dispose();
          }
        }
        if (
          vm.typeof(result.value) !== "number" ||
          !Number.isSafeInteger(vm.getNumber(result.value))
        )
          throw Error("Return an integer for every input.");
        return vm.getNumber(result.value);
      } finally {
        result.dispose();
        vm.dispose();
      }
    });
    self.postMessage({ values });
  } catch (e) {
    self.postMessage({ error: String(e).slice(0, 2048) });
  }
};
