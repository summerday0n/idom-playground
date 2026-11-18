interface EditorPaneProps {
    source: string;
    onChange: (source: string) => void;
}

function EditorPane({ source, onChange }: EditorPaneProps) {
    return (
        <section className="pane">
            <h2>Code</h2>
            <textarea
                className="editor"
                value={source}
                onChange={(event) => onChange(event.target.value)}
                spellCheck={false}
            />
        </section>
    );
}

export default EditorPane;