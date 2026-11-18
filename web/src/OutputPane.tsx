interface OutputPaneProps {
    source: string;
}

function OutputPane({ source }: OutputPaneProps) {
    const lines = source.split("\n").length;
    const characters = source.length;
    
    return (
        <section className="pane">
            <h2>Output</h2>
            <p>
                {lines} lines, {characters} characters
            </p>
        </section>
    );
}

export default OutputPane;