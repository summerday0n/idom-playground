import { loadPyodide } from "pyodide";
import type { WorkerReply } from "./types";

const PYODIDE_VERSION = "314.0.8";
const WHEEL = "idom-0.2.0-py3-none-any.whl";

function reply(message: WorkerReply) {
    self.postMessage(message);
}

async function loadCompiler(): Promise<(source: string) => string> {
    const pyodide = await loadPyodide({ 
        indexURL: `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`,
    });
    await pyodide.loadPackage("micropip");
    const micropip = pyodide.pyimport("micropip");
    const wheelUrl = new URL(import.meta.env.BASE_URL + WHEEL, self.location.origin);
    await micropip.install(wheelUrl.href);
    return pyodide.pyimport("idom.api").compile_to_json;
}

const compilerReady = loadCompiler();

compilerReady.then(
    () => reply({ type: "ready" }),
    (error) => reply({ type: "failed", message: String(error) }),
);

self.onmessage = async (event: MessageEvent<string>) => {
    const compile = await compilerReady;
    reply({ type: "result", source: event.data, json: compile(event.data) });
};