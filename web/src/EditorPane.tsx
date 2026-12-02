import { useEffect, useRef } from "react";
import { basicSetup } from "codemirror";
import {
  EditorState,
  StateEffect,
  StateField,
  type Range,
  type Text,
} from "@codemirror/state";
import { Decoration, EditorView, type DecorationSet } from "@codemirror/view";
import { lintGutter, setDiagnostics, type Diagnostic } from "@codemirror/lint";
import { SAMPLE } from "./sample";
import type { CompileResult, Compiled, Token } from "./types";

const setTokens = StateEffect.define<DecorationSet>();

const tokenField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(tokens, transaction) {
    tokens = tokens.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (effect.is(setTokens)) {
        tokens = effect.value;
      }
    }
    return tokens;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const fillPane = EditorView.theme({
  "&": { height: "100%", fontSize: "14px" },
  ".cm-scroller": { fontFamily: "ui-monospace, Menlo, monospace" },
});

function toOffset(doc: Text, line: number, col: number): number | null {
  if (line < 1 || line > doc.lines) {
    return null;
  }
  const { from, to } = doc.line(line);
  const offset = from + col - 1;
  return offset >= from && offset <= to ? offset : null;
}

function tokenDecorations(doc: Text, tokens: Token[]): DecorationSet {
  const ranges: Range<Decoration>[] = [];
  for (const token of tokens) {
    const from = toOffset(doc, token.line, token.col);
    if (from === null) {
      continue;
    }
    const to = Math.min(from + token.length, doc.length);
    if (to > from) {
      const mark = Decoration.mark({ class: `tok-${token.category}` });
      ranges.push(mark.range(from, to));
    }
  }
  return Decoration.set(ranges, true);
}

function errorDiagnostics(doc: Text, result: CompileResult): Diagnostic[] {
  return result.errors.map((error): Diagnostic => {
    let from = 0;
    if (error.line !== null && error.col !== null) {
      from = toOffset(doc, error.line, error.col) ?? 0;
    }
    const token = result.tokens.find(
      (t) => t.line === error.line && t.col === error.col,
    );
    const to = Math.min(from + (token ? token.length : 0), doc.length);
    return { from, to, severity: "error", message: error.message };
  });
}

interface EditorPaneProps {
  compiled: Compiled | null;
  onChange: (source: string) => void;
}

function EditorPane({ compiled, onChange }: EditorPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    const view = new EditorView({
      parent: containerRef.current!,
      state: EditorState.create({
        doc: SAMPLE,
        extensions: [
          basicSetup,
          fillPane,
          tokenField,
          lintGutter(),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      }),
    });
    viewRef.current = view;
    return () => view.destroy();
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (view === null || compiled === null) {
      return;
    }
    const doc = view.state.doc;
    if (doc.toString() !== compiled.source) {
      return;
    }
    view.dispatch({
      effects: setTokens.of(tokenDecorations(doc, compiled.result.tokens)),
    });
    view.dispatch(setDiagnostics(view.state, errorDiagnostics(doc, compiled.result)));
  }, [compiled]);

  return (
    <section className="pane editor-pane">
      <h2>Code</h2>
      <div className="editor" ref={containerRef} />
    </section>
  );
}

export default EditorPane;