import { useState } from 'react';
import { AiLabel, Button, Card, Row, RowList, Select, TagInput } from '@legend-ui/react';
import { CHATS } from './chats';

const LABEL = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// What the assistant would offer for the first chat, from what was said in it.
const SUGGESTED = ['unattached', 'owner-check'];

export function ConversationTags({ play = false }: { play?: boolean }) {
  const first = CHATS[0];
  // At rest one suggestion has been taken, so both kinds of label are on show.
  const [labels, setLabels] = useState(play ? first.labels : [...first.labels, SUGGESTED[0]]);
  const [filter, setFilter] = useState('');
  const offered = SUGGESTED.filter((label) => !labels.includes(label));
  const all = CHATS.map((chat) => ({ ...chat, labels: chat.id === first.id ? labels : chat.labels }));
  const shown = filter ? all.filter((chat) => chat.labels.includes(filter)) : all;
  const everyLabel = [...new Set(all.flatMap((chat) => chat.labels))].sort();

  return (
    <>
      <Card>
        <p className="lgd-strong">{first.title}</p>
        <TagInput
          label="Labels"
          value={labels}
          onChange={setLabels}
          max={6}
          placeholder="Add a label"
          validate={(label) => (LABEL.test(label) ? undefined : `"${label}" has spaces or capitals. Use lower case and hyphens, like cost-review.`)}
          hint="Press Enter after each label. Lower case, with hyphens."
        />
        {offered.length > 0 ? (
          <div data-ai="" className="lgd-actions">
            <p>
              <AiLabel /> Suggested from this chat. Nothing is added until you press it.
            </p>
            {offered.map((label) => (
              <Button key={label} size="sm" onClick={() => setLabels([...labels, label])}>
                Add {label}
              </Button>
            ))}
          </div>
        ) : null}
      </Card>
      <Select label="Show chats labelled" value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="">Any label</option>
        {everyLabel.map((label) => (
          <option key={label}>{label}</option>
        ))}
      </Select>
      <p role="status">{filter ? `${shown.length} of ${all.length} chats are labelled ${filter}.` : `All ${all.length} chats.`}</p>
      <Card flush>
        <RowList label="Chats">
          {shown.map((chat) => (
            <Row key={chat.id} name={chat.title} detail={chat.labels.join(', ')} meta={chat.date} />
          ))}
        </RowList>
      </Card>
    </>
  );
}
