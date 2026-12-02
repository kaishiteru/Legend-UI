import { useState } from 'react';
import { Button, Card, ChatMessage, ChatThread, Row, RowList } from '@legend-ui/react';
import { CHATS } from './chats';

const chat = CHATS[0];
const idOf = (index: number) => `pinning-message-${index}`;

export function MessagePinning({ play = false }: { play?: boolean }) {
  // At rest one answer is pinned, so the pinned list has something in it.
  const [pinned, setPinned] = useState<number[]>(play ? [] : [1]);

  const toggle = (index: number) =>
    setPinned((now) => (now.includes(index) ? now.filter((item) => item !== index) : [...now, index].sort((a, b) => a - b)));

  function jumpTo(index: number) {
    // Moving focus also scrolls the message into view.
    document.getElementById(idOf(index))?.focus();
  }

  return (
    <>
      {pinned.length > 0 ? (
        <Card flush>
          <RowList label="Pinned messages">
            {pinned.map((index) => {
              const message = chat.messages[index];
              return (
                <Row
                  key={index}
                  name={message.text}
                  detail={`${message.from}, ${message.time}`}
                  trailing={
                    <Button size="sm" onClick={() => jumpTo(index)}>
                      Jump to
                    </Button>
                  }
                />
              );
            })}
          </RowList>
        </Card>
      ) : (
        <p>Nothing is pinned. Pin a message to keep it at the top of this chat.</p>
      )}
      <Card>
        <ChatThread label={chat.title}>
          {chat.messages.map((message, index) => {
            const isPinned = pinned.includes(index);
            return (
              <ChatMessage
                key={index}
                id={idOf(index)}
                kind={message.ai ? 'ai' : 'person'}
                name={message.from}
                time={message.time}
                status={isPinned ? 'Pinned' : undefined}
                sources={message.sources?.map((label) => ({ label }))}
                actions={
                  <Button size="sm" kind="quiet" onClick={() => toggle(index)}>
                    {isPinned ? 'Unpin' : 'Pin'}
                  </Button>
                }
              >
                {message.text}
              </ChatMessage>
            );
          })}
        </ChatThread>
      </Card>
    </>
  );
}
