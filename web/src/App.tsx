import { useEffect, useRef, useState } from 'react'
import EditorPane from "./EditorPane"
import OutputPane from "./OutputPane"
import type { CompileResult, CompilerStatus, WorkerReply } from "./types"
import './App.css'

const SAMPLE = `main
var a,b;
{
  let a <- call InputNum();
  let b <- a + 1;
  call OutputNum(b)
}.
`;

function App() {
  const [source, setSource] = useState(SAMPLE);
  const [status, setStatus] = useState<CompilerStatus>("loading");
  const [result, setResult] = useState<CompileResult | null>(null);
  const workerRef = useRef<Worker | null>(null);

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
        setResult(JSON.parse(reply.json) as CompileResult);
      }
    };
    workerRef.current = worker;
    return () => worker.terminate();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => workerRef.current?.postMessage(source), 300);
    return () => clearTimeout(timer);
  }, [source]);

  return (
    <div className="app">
      <header className="header">
        <h1>idom Playground</h1>
      </header>
      <EditorPane source={source} onChange={setSource} />
      <OutputPane status={status} result={result} />
    </div>
  );
}

export default App;