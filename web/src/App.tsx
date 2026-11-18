import { useState } from 'react'
import EditorPane from "./EditorPane"
import OutputPane from "./OutputPane"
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

  return (
    <div className="app">
      <header className="header">
        <h1>idom Playground</h1>
      </header>
      <EditorPane source={source} onChange={setSource} />
      <OutputPane source={source} />
    </div>
  );
}

export default App;