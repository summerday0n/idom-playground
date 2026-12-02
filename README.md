# idom Playground

Write programs in smpl and watch them compile in your browser: syntax highlighting from the compiler's own lexer, errors underlined as you type, and the SSA control-flow graph drawn live.

**Try it:** https://summerday0n.github.io/idom-playground/

![Screenshot of the playground](docs/screenshot.png)

## How it works

- The compiler ([idom-compiler](https://github.com/summerday0n/idom-compiler)) is written in Python, and its [README](https://github.com/summerday0n/idom-compiler#readme) describes the smpl language it compiles. It runs unchanged in the browser through [Pyodide](https://pyodide.org), Python compiled to WebAssembly, inside a Web Worker so typing never freezes.
- The editor is [CodeMirror 6](https://codemirror.net). Its colors come from the compiler's token stream, not a separate grammar.
- The graph is laid out by Graphviz compiled to WebAssembly ([@hpcc-js/wasm-graphviz](https://github.com/hpcc-systems/hpcc-js-wasm)).

## Run it locally

Requires Python 3.10+ and Node.js.

    git clone https://github.com/summerday0n/idom-compiler.git
    git clone https://github.com/summerday0n/idom-playground.git
    cd idom-playground
    python -m pip wheel ../idom-compiler --no-deps -w web/public
    cd web
    npm install
    npm run dev

Then open the address it prints.

