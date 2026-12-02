import { useEffect, useRef, useState } from 'react'
import EditorPane from "./EditorPane"
import OutputPane from "./OutputPane"
import type { CompileResult, Compiled, CompilerStatus, WorkerReply } from "./types"
import './App.css'
import { SAMPLE } from "./sample"
import GraphPane from "./GraphPane"

function App() {
  const [source, setSource] = useState(SAMPLE);
  const [status, setStatus] = useState<CompilerStatus>("loading");
  const [compiled, setCompiled] = useState<Compiled | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const [graphDot, setGraphDot] = useState<string | null>(null);

  useEffect(() => {
    const worker = new Worker(new URL("./compilerWorker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      const reply = event.data;
      if (reply.type === "ready") {
        setStatus("ready");
      } else if (reply.type === "failed") {
        console.error("Compiler failed to load:", reply.message);
        setStatus("failed");
      } else {
        const result = JSON.parse(reply.json) as CompileResult;
        setCompiled({ source: reply.source, result: JSON.parse(reply.json) as CompileResult });
        if (result.dot !== null) {
          setGraphDot(result.dot);
        }
      }
    };
    workerRef.current = worker;
    return () => worker.terminate();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => workerRef.current?.postMessage(source), 300);
    return () => clearTimeout(timer);
  }, [source]);

  const graphIsStale = compiled !== null && compiled.result.dot === null;

  return (
    <div className="app">
      <header className="header">
        <h1>idom Playground</h1>
      </header>
      <EditorPane compiled={compiled} onChange={setSource} />
      <GraphPane dot={graphDot} stale={graphIsStale} />
      <OutputPane status={status} result={compiled?.result ?? null} />
    </div>
  );
}

export default App;