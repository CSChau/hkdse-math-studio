import React, { useMemo } from 'react';
import katex from 'katex';

interface MathExpressionProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

/**
 * Renders a pure LaTeX math expression cleanly via KaTeX.
 */
export const MathExpression: React.FC<MathExpressionProps> = ({
  latex,
  displayMode = false,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: 'ignore',
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex, displayMode]);

  if (!html) {
    return <code className={`font-mono-math text-sm ${className}`}>{latex}</code>;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface Segment {
  type: 'text' | 'inline' | 'display';
  content: string;
}

/**
 * Splits prose containing $$...$$ (display math) and $...$ (inline math) into typed segments.
 * Escaped currency dollars (\$) are rendered as literal $.
 */
export function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  let textBuffer = '';

  const flushText = () => {
    if (textBuffer.length > 0) {
      segments.push({ type: 'text', content: textBuffer });
      textBuffer = '';
    }
  };

  while (i < input.length) {
    // Handle escaped literal dollar sign \$
    if (input[i] === '\\' && input[i + 1] === '$') {
      textBuffer += '$';
      i += 2;
      continue;
    }

    // Handle display math $$...$$
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({
          type: 'display',
          content: input.slice(i + 2, end).trim(),
        });
        i = end + 2;
        continue;
      }
    }

    // Handle inline math $...$
    if (input[i] === '$') {
      let end = i + 1;
      while (end < input.length) {
        if (input[end] === '\\' && input[end + 1] === '$') {
          end += 2;
          continue;
        }
        if (input[end] === '$') {
          break;
        }
        end += 1;
      }

      if (end < input.length && input[end] === '$' && end > i + 1) {
        flushText();
        segments.push({
          type: 'inline',
          content: input.slice(i + 1, end).trim(),
        });
        i = end + 1;
        continue;
      }
    }

    textBuffer += input[i];
    i += 1;
  }

  flushText();
  return segments;
}

interface MathTextProps {
  text: string;
  className?: string;
}

function renderInlineProse(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#16202A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono-math rounded bg-[#F0EFE9] px-1.5 py-0.5 text-[0.9em] text-[#0F766E]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Renders bilingual prose interleaved with inline ($...$) and display ($$...$$) KaTeX formulas.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const segments = useMemo(() => parseMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{renderInlineProse(seg.content)}</React.Fragment>;
        }
        if (seg.type === 'display') {
          return (
            <span key={idx} className="block my-2">
              <MathExpression latex={seg.content} displayMode />
            </span>
          );
        }
        return <MathExpression key={idx} latex={seg.content} displayMode={false} />;
      })}
    </span>
  );
};
