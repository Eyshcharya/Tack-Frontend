import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/lib/types/stylist';

interface ExtractedColor {
  hex: string;
  name: string;
}

type AssistantMessageBlock = { type: 'text'; value: string } | { type: 'list'; items: string[] };

const ASSISTANT_COLOR_PATTERN = /(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\(([^()]+)\)/g;
const NUMBERED_LIST_LINE_PATTERN = /^\s*\d+\.\s+(.*)$/;

function normalizeHex(hex: string): string {
  const trimmed = hex.trim();
  if (/^#[0-9A-Fa-f]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toUpperCase();
  }

  return trimmed.toUpperCase();
}

function extractAssistantColors(content: string): ExtractedColor[] {
  const colors: ExtractedColor[] = [];

  for (const match of content.matchAll(ASSISTANT_COLOR_PATTERN)) {
    const [, hex, name] = match;
    colors.push({
      hex: normalizeHex(hex),
      name: name.trim(),
    });
  }

  return colors;
}

function formatAssistantDisplayContent(content: string): string {
  return content.replace(ASSISTANT_COLOR_PATTERN, (_match, _hex: string, name: string) => name.trim());
}

function parseAssistantMessageBlocks(content: string): AssistantMessageBlock[] {
  const blocks: AssistantMessageBlock[] = [];
  const lines = content.split('\n');
  let textLines: string[] = [];
  let listItems: string[] = [];

  const flushText = () => {
    if (textLines.length === 0) return;
    const value = textLines.join('\n').trim();
    if (value) {
      blocks.push({ type: 'text', value });
    }
    textLines = [];
  };

  const flushList = () => {
    if (listItems.length === 0) return;
    blocks.push({ type: 'list', items: [...listItems] });
    listItems = [];
  };

  for (const line of lines) {
    const numberedItemMatch = line.match(NUMBERED_LIST_LINE_PATTERN);

    if (numberedItemMatch) {
      flushText();
      listItems.push(numberedItemMatch[1].trim());
      continue;
    }

    flushList();
    textLines.push(line);
  }

  flushText();
  flushList();

  if (blocks.length === 0) {
    return [{ type: 'text', value: content }];
  }

  return blocks;
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  const extractedColors = React.useMemo(() => (isUser ? [] : extractAssistantColors(message.content)), [isUser, message.content]);
  const assistantDisplayContent = React.useMemo(() => (isUser ? message.content : formatAssistantDisplayContent(message.content)), [isUser, message.content]);
  const assistantBlocks = React.useMemo(() => (isUser ? [] : parseAssistantMessageBlocks(assistantDisplayContent)), [isUser, assistantDisplayContent]);

  return (
    <div className={cn('flex gap-3', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div className='mt-1 flex size-7 h-8 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground'>
          <Sparkles className='size-3.5' />
        </div>
      )}
      <div
        className={cn(
          'max-w-[75%] rounded-md px-4 py-2.5 text-sm leading-relaxed',
          isUser ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-muted text-muted-foreground',
        )}
      >
        {isUser ? (
          <p className='whitespace-pre-wrap'>{message.content}</p>
        ) : (
          <div className='space-y-2'>
            {assistantBlocks.map((block, index) =>
              block.type === 'text' ? (
                <p key={`text-${index}`} className='whitespace-pre-wrap'>
                  {block.value}
                </p>
              ) : (
                <ol key={`list-${index}`} className='space-y-1'>
                  {block.items.map((item, itemIndex) => (
                    <li key={`list-item-${index}-${itemIndex}`} className='flex items-start gap-2'>
                      <span className='min-w-4 font-medium tabular-nums'>{itemIndex + 1}.</span>
                      <span className='whitespace-pre-wrap'>{item}</span>
                    </li>
                  ))}
                </ol>
              ),
            )}
          </div>
        )}
        {!isUser && extractedColors.length > 0 && (
          <TooltipProvider>
            <div className='mt-3 flex flex-wrap gap-2'>
              {extractedColors.map((color, index) => (
                <Tooltip key={`${color.hex}-${color.name}-${index}`}>
                  <TooltipTrigger asChild>
                    <button
                      type='button'
                      className='size-8 shrink-0 rounded-sm border border-border shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
                      style={{ backgroundColor: color.hex }}
                      aria-label={`Color ${color.name} (${color.hex})`}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      {color.name} ({color.hex})
                    </p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </TooltipProvider>
        )}
        <p className={cn('mt-1 text-[10px]', isUser ? 'text-primary-foreground/60' : 'text-muted-foreground')}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  );
}
