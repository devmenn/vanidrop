import { useMemo, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import java from 'highlight.js/lib/languages/java';
import cpp from 'highlight.js/lib/languages/cpp';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import plaintext from 'highlight.js/lib/languages/plaintext';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../utils/format';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('java', java);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('plaintext', plaintext);
hljs.registerLanguage('text', plaintext);

export default function CodeBlock({ code, language = 'text' }) {
  const [copied, setCopied] = useState(false);

  const highlightedHtml = useMemo(() => {
    const lang = hljs.getLanguage(language) ? language : 'plaintext';
    try {
      return hljs.highlight(code, { language: lang }).value;
    } catch {
      return hljs.highlight(code, { language: 'plaintext' }).value;
    }
  }, [code, language]);

  async function handleCopy() {
    try {
      await copyToClipboard(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#262626] bg-[#141414]">
      <div className="flex items-center justify-between border-b border-[#262626] px-4 py-2.5">
        <span className="rounded bg-[#1f1f1f] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#2a2a2a] bg-[#0f0f0f] px-2.5 py-1 text-xs font-medium text-[#d4d4d8] transition-colors hover:border-[#404040] hover:text-[#fafafa]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Kopyalandı
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Kopyala
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code
          className="hljs block"
          // highlight.js çıktısı HTML-escape edilmiş güvenli token'lar üretir
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  );
}
