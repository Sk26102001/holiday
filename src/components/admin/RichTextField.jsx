"use client";

import { useRef } from "react";
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Image as ImageIcon,
  Code2,
} from "lucide-react";

export default function RichTextField({
  value = "",
  onChange,
  placeholder = "Enter content...",
  rows = 5,
}) {
  const ref = useRef(null);

  const wrapSelection = (before, after = "") => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const current = String(value || "");
    const selected = current.slice(start, end) || "text";
    const next =
      current.slice(0, start) + before + selected + after + current.slice(end);
    onChange(next);
  };

  return (
    <div className="adm-rte-wrap">
      <div className="adm-rte-bar">
        <button
          type="button"
          className="adm-rte-btn"
          title="Undo tip"
          onClick={() => wrapSelection("", "")}
        >
          <Undo2 size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Redo tip"
          onClick={() => wrapSelection("", "")}
        >
          <Redo2 size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Bold"
          onClick={() => wrapSelection("<strong>", "</strong>")}
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Italic"
          onClick={() => wrapSelection("<em>", "</em>")}
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Underline"
          onClick={() => wrapSelection("<u>", "</u>")}
        >
          <Underline size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Bullet List"
          onClick={() => wrapSelection("<ul>\n  <li>", "</li>\n</ul>")}
        >
          <List size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Numbered List"
          onClick={() => wrapSelection("<ol>\n  <li>", "</li>\n</ol>")}
        >
          <ListOrdered size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Paragraph"
          onClick={() => wrapSelection("<p>", "</p>")}
        >
          <Code2 size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Insert Link"
          onClick={() => wrapSelection('<a href="https://maximtrip.in">', "</a>")}
        >
          <Link2 size={14} />
        </button>
        <button
          type="button"
          className="adm-rte-btn"
          title="Insert Image Tag"
          onClick={() =>
            wrapSelection('<img src="/images/1img.jpg" alt="Kashmir" />', "")
          }
        >
          <ImageIcon size={14} />
        </button>
      </div>

      <textarea
        ref={ref}
        rows={rows}
        className="adm-rte-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
