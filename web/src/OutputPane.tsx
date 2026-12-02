import type { CompileResult, CompilerStatus } from "./types";

interface OutputPaneProps {
    status: CompilerStatus;
    result: CompileResult | null;
}

function OutputPane({ status, result }: OutputPaneProps) {
    let content;
    if (status === "loading") {
        content = <p>Loading compiler...</p>;
    } else if (status === "failed") {
        content = <p>Failed to load compiler. The browser console has details.</p>;
    } else if (result === null) {
        content = <p>Compiling...</p>;
    } else {
        content = (
        <>
            <p>
            {result.tokens.length} tokens, {result.errors.length} errors,{" "}
            {result.warnings.length} warnings
            </p>
            <ul className="warnings">
            {result.warnings.map((warning, index) => (
                <li key={index}>{warning.message}</li>
            ))}
            </ul>
            <details>
            <summary>JSON</summary>
            <pre className="output">{JSON.stringify(result, null, 2)}</pre>
            </details>
        </>
        );
    }

    return (
        <section className="pane output-pane">
            <h2>Compiler</h2>
            {content}
        </section>
    );
}



export default OutputPane;