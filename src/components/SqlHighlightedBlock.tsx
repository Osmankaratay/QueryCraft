import React, { useMemo } from 'react';
import { SQL_TOKEN_CLASSES, tokenizeSqlHighlight } from '../lib/sqlHighlight';

interface SqlHighlightedBlockProps {
  code: string;
  className?: string;
}

export default function SqlHighlightedBlock({
  code,
  className = '',
}: SqlHighlightedBlockProps) {
  const tokens = useMemo(() => tokenizeSqlHighlight(code), [code]);

  return (
    <pre
      className={`font-mono text-xs whitespace-pre-wrap overflow-x-auto leading-relaxed ${className}`}
    >
      {tokens.map((tok, idx) =>
        tok.kind === 'whitespace' ? (
          <React.Fragment key={idx}>{tok.text}</React.Fragment>
        ) : (
          <span key={idx} className={SQL_TOKEN_CLASSES[tok.kind]}>
            {tok.text}
          </span>
        )
      )}
    </pre>
  );
}
