import { useEffect, useState } from 'react';
import { Button, Card, CommandBar, Kbd, type CommandGroup } from '@legend-ui/react';

const GROUPS: CommandGroup[] = [
  {
    heading: 'Go to',
    items: [
      { id: 'go:vol-0a31f2', label: 'vol-0a31f2', detail: 'EBS volume, eu-west-1' },
      { id: 'go:db-replica-7', label: 'db-replica-7', detail: 'RDS instance, eu-west-1' },
      { id: 'go:logs-export-2023', label: 'logs-export-2023', detail: 'S3 bucket, us-east-1' },
      { id: 'go:cost', label: 'Cost report', detail: 'Page' },
    ],
  },
  {
    heading: 'Actions',
    items: [
      { id: 'do:scan', label: 'Start a scan', detail: 'Reads your accounts. Changes nothing', shortcut: 'Ctrl Shift S' },
      { id: 'do:export', label: 'Export unowned resources', detail: 'Downloads a CSV' },
      { id: 'do:archive', label: 'Archive a resource…', detail: 'Asks which one, then asks you to confirm' },
    ],
  },
];

const DONE: Record<string, string> = {
  'do:scan': 'Started a scan. It reads your accounts and changes nothing.',
  'do:export': 'Exported unowned-resources.csv.',
  'do:archive': 'Opened "Archive a resource". Nothing is archived until you choose one and confirm.',
};

export function CommandBarPattern({ initialOpen = false }: { initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [did, setDid] = useState('Nothing run yet.');

  // The shortcut is a second way in. The button below is the first.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Card>
        <div>
          <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
            Search or run a command
          </Button>
        </div>
        <p>
          Or press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> from anywhere on this page.
        </p>
        <p role="status">{did}</p>
      </Card>
      <CommandBar
        open={open}
        onClose={() => setOpen(false)}
        label="Search or run a command"
        groups={GROUPS}
        fallback={{ id: 'ask', label: (query) => `Ask the assistant: "${query}"`, detail: 'Sends what you typed as a question' }}
        onPick={(id, query) =>
          setDid(
            id === 'ask'
              ? `Asked the assistant: "${query}". A real app opens the chat with that question.`
              : id.startsWith('go:')
                ? `Went to ${id.slice(3)}. A real app opens that page.`
                : DONE[id],
          )
        }
        footer={
          <>
            <Kbd>Up</Kbd> <Kbd>Down</Kbd> to move, <Kbd>Enter</Kbd> to choose, <Kbd>Esc</Kbd> to close
          </>
        }
      />
    </>
  );
}
