import { useRef, useState } from 'react';
import { AiLabel, Card, Menu, type MenuItem } from '@legend-ui/react';

const PARAGRAPHS = [
  {
    id: 'what',
    text: 'At 09:02 a deploy changed the bucket policy on logs-export-2023 so that s3:GetObject was granted to Principal "*". The change was reverted at 12:10.',
    explain: 'In plain words: for about three hours, anyone on the internet who knew the address could download files from this bucket.',
    summary: 'The bucket was public from 09:02 to 12:10 because of a deploy.',
    source: 'CloudTrail, PutBucketPolicy at 09:02 and 12:10',
  },
  {
    id: 'who',
    text: 'Access logs show 14 GET requests from 3 addresses outside the corporate range during that window, all for objects under exports/2023/q4/.',
    explain: 'In plain words: three computers that are not ours fetched files 14 times, and only from one folder, the fourth-quarter exports.',
    summary: 'Three outside addresses read files from one folder, 14 times in all.',
    source: 'S3 server access log, 09:02 to 12:10',
  },
];

const ACTIONS: MenuItem[] = [
  { id: 'explain', label: 'Explain', detail: 'Say it in plain words.' },
  { id: 'summary', label: 'Summarise', detail: 'One sentence.' },
  { id: 'source', label: 'Show the source', detail: 'Where this comes from.' },
];

type Result = { on: string; action: string; quote: string | null };

export function AiContextMenu({ play = false }: { play?: boolean }) {
  // At rest the first paragraph has been explained, so the answer and its label are on show.
  const [result, setResult] = useState<Result | null>(play ? null : { on: 'what', action: 'explain', quote: null });
  // The words selected inside each paragraph, kept from the moment they are selected until an action is picked.
  const quotes = useRef<Record<string, string>>({});
  const [, repaint] = useState(0);

  function remember(id: string) {
    const selection = typeof window === 'undefined' ? null : window.getSelection();
    const text = selection && !selection.isCollapsed ? selection.toString().trim() : '';
    quotes.current[id] = text;
    repaint((count) => count + 1);
  }

  return (
    <>
      {PARAGRAPHS.map((paragraph, index) => {
        const quote = quotes.current[paragraph.id];
        const shown = result?.on === paragraph.id ? result : null;
        return (
          <Card key={paragraph.id}>
            <p onMouseUp={() => remember(paragraph.id)} onKeyUp={() => remember(paragraph.id)}>
              {paragraph.text}
            </p>
            <div>
              <Menu
                label={quote ? 'Ask about the selection' : `Ask about paragraph ${index + 1}`}
                items={ACTIONS}
                onPick={(action) => setResult({ on: paragraph.id, action, quote: quote || null })}
              />
            </div>
            {shown ? (
              <div data-ai="" role="status">
                <p>
                  <AiLabel /> {shown.action === 'source' ? 'Source' : shown.action === 'summary' ? 'Summary' : 'Explanation'}
                  {shown.quote ? ` of "${shown.quote}"` : ' of this paragraph'}
                </p>
                <p className="lgd-strong">{shown.action === 'source' ? paragraph.source : shown.action === 'summary' ? paragraph.summary : paragraph.explain}</p>
                {shown.action === 'source' ? null : <p>From: {paragraph.source}</p>}
              </div>
            ) : null}
          </Card>
        );
      })}
    </>
  );
}
