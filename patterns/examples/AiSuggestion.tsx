import { useState } from 'react';
import { Avatar, Button, Card, LeadList, LeadRow, Row, RowList, Section } from '@legend-ui/react';

const suggestion = {
  owner: 'Dana Okafor',
  team: 'Payments',
  confidence: 'Medium',
  why: 'Two of three clues point to the same person. The tag is a team, not a person.',
  clues: [
    { source: 'CloudTrail', text: 'Created by d.okafor on 3 March' },
    { source: 'Git blame', text: 'Terraform module last edited by Dana Okafor' },
    { source: 'Tags', text: 'cost-centre: payments' },
  ],
};

export function AiSuggestion() {
  const [owner, setOwner] = useState<string | null>(null);

  if (owner) {
    return (
      <Section heading="Owner">
        <Card flush>
          <RowList label="Owner">
            <Row leading={<Avatar name={owner} />} name={owner} detail={suggestion.team} meta="Confirmed by you just now" />
          </RowList>
        </Card>
        <div>
          <Button onClick={() => setOwner(null)}>Change owner</Button>
        </div>
      </Section>
    );
  }

  return (
    <Section heading="Suggested owner" ai>
      <Card flush>
        <RowList label="Suggested owner">
          <Row leading={<Avatar name={suggestion.owner} />} name={suggestion.owner} detail={suggestion.team} />
        </RowList>
        <LeadList>
          <LeadRow lead="Confidence">
            {suggestion.confidence}. {suggestion.why}
          </LeadRow>
          {suggestion.clues.map((clue) => (
            <LeadRow key={clue.source} lead={clue.source}>
              {clue.text}
            </LeadRow>
          ))}
        </LeadList>
      </Card>
      <div className="lgd-actions">
        <Button kind="primary" onClick={() => setOwner(suggestion.owner)}>
          Confirm {suggestion.owner} as owner
        </Button>
        <Button>Pick someone else</Button>
      </div>
    </Section>
  );
}
