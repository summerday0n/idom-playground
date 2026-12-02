export type TokenCategory =
    | "keyword"
    | "builtin"
    | "identifier"
    | "number"
    | "operator"
    | "punctuation"
    | "invalid";

export interface Token {
    category: TokenCategory;
    text: string;
    line: number;
    col: number;
    length: number;
}

export interface CompilerError {
    kind: "compile" | "too_deep" | "internal";
    message: string;
    line: number | null;
    col: number | null;
}

export interface CompileWarning {
    message: string;
}

export interface CompileResult {
    tokens: Token[];
    errors: CompilerError[];
    warnings: CompileWarning[];
    ir: string | null;
    dot: string | null;
}

export type CompilerStatus = "loading" | "ready" | "failed";

export type WorkerReply =
    | { type: "ready" }
    | { type: "result"; source: string; json: string }
    | { type: "failed"; message: string };

export interface Compiled {
    source: string;
    result: CompileResult;
}