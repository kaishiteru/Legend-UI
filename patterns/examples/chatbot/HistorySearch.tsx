import { useState } from 'react';
import { Button, Card, Row, RowList, SearchBar, Segments } from '@legend-ui/react';
import { CHATS, type SavedChat } from './chats';

type Team = 'all' | SavedChat['team'];

const TEAMS: ReadonlyArray<{ value: Team; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'payments', label: 'Payments' },
  { value: 'checkout', label: 'Checkout' },
  { value: 'platform', label: 'Platform' },
];

/** The sentence that holds the match, so a result shows why it was found. */
function matchIn(chat: SavedChat, wanted: string): { text: string; from: string } | null {
  if (!wanted) return null;
  for (const message of chat.messages) {
    if (message.text.toLowerCase().includes(wanted)) return { text: message.text, from: message.from };
  }
  return null;
}

export function HistorySearch({ play = false }: { play?: boolean }) {
  // At rest a search is already typed, so the results show their matching lines.
  const [query, setQuery] = useState(play ? '' : 'cost');
  const [team, setTeam] = useState<Team>('all');
  const [opened, setOpened] = useState<string | null>(null);
  const wanted = query.trim().toLowerCase();

  const results = CHATS.filter((chat) => team === 'all' || chat.team === team)
    .map((chat) => ({ chat, match: matchIn(chat, wanted) }))
    .filter(({ chat, match }) => !wanted || match || chat.title.toLowerCase().includes(wanted));

  return (
    <>
      <SearchBar
        label="Search chats"
        value={query}
        onChange={(next) => {
          setQuery(next);
          setOpened(null);
        }}
      />
      <div>
        <Segments label="Team" options={TEAMS} value={team} onChange={setTeam} />
      </div>
      <p role="status">
        {results.length === 0
          ? `No chats match "${query.trim()}"${team === 'all' ? '' : ` in ${team}`}. Check the spelling, or search for a resource name.`
          : wanted
            ? `${results.length} of ${CHATS.length} chats mention "${query.trim()}".`
            : `${results.length} chats, newest first.`}
      </p>
      {results.length > 0 ? (
        <Card flush>
          <RowList label="Chats">
            {results.map(({ chat, match }) => (
              <Row
                key={chat.id}
                name={chat.title}
                detail={match ? `${match.from}: ${match.text}` : `${chat.messages.length} messages`}
                meta={chat.date}
                onPress={() => setOpened(chat.title)}
              />
            ))}
          </RowList>
        </Card>
      ) : (
        <div>
          <Button
            onClick={() => {
              setQuery('');
              setTeam('all');
            }}
          >
            Clear the search
          </Button>
        </div>
      )}
      {opened ? <p role="status">Opened "{opened}". A real app goes to the matching message.</p> : null}
    </>
  );
}
