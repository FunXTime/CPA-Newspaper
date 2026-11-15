"use client";

import Editor from "@monaco-editor/react";

export default function MonacoEditor({
  className,
  value,
  onChange,
  language = "html",
  readOnly = false
}) {
  function handleMount(editor, monaco) {
    monaco.editor.defineTheme("pengauthor", {
      base: "vs-dark",
      inherit: true,
      rules: [],
      colors: {
        "editor.background": "#202020",
        "editor.lineHighlightBackground": "#303030",
        "editorCursor.foreground": "#e2e2e2",
        "editor.selectionBackground": "#404040"
      }
    });
    monaco.editor.setTheme("pengauthor");
    editor.updateOptions({
      automaticLayout: true,
      autoIndent: "full",
      bracketPairColorization: {
        enabled: true
      },
      cursorSmoothCaretAnimation: "on",
      folding: true,
      fontFamily: "Consolas, Monaco, monospace",
      fontSize: 14,
      formatOnPaste: false,
      formatOnType: true,
      guides: {
        bracketPairs: true,
        indentation: true
      },
      insertSpaces: true,
      minimap: {
        enabled: true,
        showSlider: "always"
      },
      padding: {
        top: 8
      },
      readOnlyMessage: {
        value: "Editing directly in this JSON Editor is not currently supported! Wait for Fun X Time to step on it.",
        isTrusted: true
      },
      renderLineHighlight: "all",
      renderWhitespace: "boundary",
      roundedSelection: true,
      scrollbar: {
        verticalScrollbarSize: 5
      },
      scrollBeyondLastLine: true,
      smoothScrolling: true,
      tabSize: 2,
      wordWrap: "on"
    });
  }

  return (
    <div className="monacoEditorWrapper">
      <Editor
        className={className}
        language={language}
        value={value}
        onChange={onChange}
        height="100%"
        theme="pengauthor"
        options={{ readOnly }}
        onMount={handleMount}
      />
    </div>
  );
}
