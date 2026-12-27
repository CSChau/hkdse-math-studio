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

function renderCodeSpans(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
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
 * Splits top-level **bold** spans cleanly even when they wrap inline KaTeX ($...$),
 * e.g. "**$y$-intercept**" or "**$\\triangle ABV$ 的面積**".
 */
export function splitTopLevelBold(input: string): Array<{ bold: boolean; text: string }> {
  const chunks: Array<{ bold: boolean; text: string }> = [];
  let i = 0;
  let buf = '';
  let inMath = false;

  const flush = (bold: boolean) => {
    if (buf.length > 0) {
      chunks.push({ bold, text: buf });
      buf = '';
    }
  };

  while (i < input.length) {
    // Escaped literal dollar sign
    if (input[i] === '\\' && input[i + 1] === '$') {
      buf += '\\$';
      i += 2;
      continue;
    }

    // Track inline/display $...$ boundaries so we never split inside math
    if (input[i] === '$') {
      if (input[i + 1] === '$') {
        inMath = !inMath;
        buf += '$$';
        i += 2;
        continue;
      }
      inMath = !inMath;
      buf += '$';
      i += 1;
      continue;
    }

    // Detect opening ** outside math, and look ahead for a matching closing ** outside math
    if (!inMath && input[i] === '*' && input[i + 1] === '*') {
      let j = i + 2;
      let innerMath = false;
      let closeIdx = -1;
      while (j < input.length) {
        if (input[j] === '\\' && input[j + 1] === '$') {
          j += 2;
          continue;
        }
        if (input[j] === '$') {
          if (input[j + 1] === '$') {
            innerMath = !innerMath;
            j += 2;
            continue;
          }
          innerMath = !innerMath;
          j += 1;
          continue;
        }
        if (!innerMath && input[j] === '*' && input[j + 1] === '*') {
          closeIdx = j;
          break;
        }
        j += 1;
      }

      if (closeIdx > i + 2) {
        flush(false);
        chunks.push({ bold: true, text: input.slice(i + 2, closeIdx) });
        i = closeIdx + 2;
        continue;
      }
    }

    buf += input[i];
    i += 1;
  }

  flush(false);
  return chunks;
}

function renderSegments(segments: Segment[]): React.ReactNode {
  return segments.map((seg, idx) => {
    if (seg.type === 'text') {
      return <React.Fragment key={idx}>{renderCodeSpans(seg.content)}</React.Fragment>;
    }
    if (seg.type === 'display') {
      return (
        <span key={idx} className="block my-2">
          <MathExpression latex={seg.content} displayMode />
        </span>
      );
    }
    return <MathExpression key={idx} latex={seg.content} displayMode={false} />;
  });
}

/**
 * Renders bilingual prose interleaved with inline ($...$) and display ($$...$$) KaTeX formulas,
 * including **bold** spans wrapping KaTeX expressions.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const blocks = useMemo(
    () =>
      splitTopLevelBold(text).map((chunk) => ({
        bold: chunk.bold,
        segments: parseMathSegments(chunk.text),
      })),
    [text]
  );

  return (
    <span className={className}>
      {blocks.map((block, idx) =>
        block.bold ? (
          <strong key={idx} className="font-bold text-[#16202A]">
            {renderSegments(block.segments)}
          </strong>
        ) : (
          <React.Fragment key={idx}>{renderSegments(block.segments)}</React.Fragment>
        )
      )}
    </span>
  );
};
