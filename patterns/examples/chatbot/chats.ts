// The saved chats that the organising patterns search, label and export. Made up, like the rest of Terra One.

export interface SavedChat {
  id: string;
  title: string;
  team: 'payments' | 'checkout' | 'platform';
  date: string;
  labels: string[];
  messages: Array<{ from: string; ai?: boolean; time: string; text: string; sources?: string[] }>;
}

export const CHATS: SavedChat[] = [
  {
    id: 'vol-owner',
    title: 'Who owns vol-0a31f2',
    team: 'payments',
    date: '3 March',
    labels: ['payments', 'ebs'],
    messages: [
      { from: 'Priya Raman', time: '09:14', text: 'Who created vol-0a31f2, and is anyone still using it?' },
      {
        from: 'Assistant',
        ai: true,
        time: '09:14',
        text: 'Dana Okafor created it on 3 March from the payments Terraform module. It has been unattached for 41 days, so nothing reads from it now.',
        sources: ['CloudTrail, 3 March', 'Git blame, main.tf'],
      },
      { from: 'Priya Raman', time: '09:16', text: 'What does it cost?' },
      { from: 'Assistant', ai: true, time: '09:16', text: 'It costs $412 a month, about $560 since it was detached.', sources: ['Cost report, March'] },
    ],
  },
  {
    id: 'replica-cost',
    title: 'db-replica-7 monthly cost',
    team: 'checkout',
    date: '28 February',
    labels: ['checkout', 'cost-review'],
    messages: [
      { from: 'Priya Raman', time: '14:02', text: 'Why did db-replica-7 cost $1,180 last month?' },
      {
        from: 'Assistant',
        ai: true,
        time: '14:02',
        text: 'It is a db.r6g.xlarge replica running all month with 500 GB of provisioned storage. Lee Tanaka created it 12 days ago.',
        sources: ['Cost report, February', 'CloudTrail'],
      },
    ],
  },
  {
    id: 'public-bucket',
    title: 'logs-export-2023 is public',
    team: 'platform',
    date: '21 February',
    labels: ['platform', 's3'],
    messages: [
      { from: 'Priya Raman', time: '11:40', text: 'Is logs-export-2023 meant to be public?' },
      {
        from: 'Assistant',
        ai: true,
        time: '11:40',
        text: 'Its bucket policy allows public reads, and no ticket explains why. The Platform team owns the account.',
        sources: ['Bucket policy', 'Tags'],
      },
    ],
  },
  {
    id: 'archive-lambda',
    title: 'Can fn-resize-thumbs be archived',
    team: 'platform',
    date: '14 February',
    labels: ['platform', 'cost-review'],
    messages: [
      { from: 'Priya Raman', time: '16:20', text: 'fn-resize-thumbs has had no owner for 422 days. Can it be archived?' },
      {
        from: 'Assistant',
        ai: true,
        time: '16:20',
        text: 'It was last invoked 9 months ago and costs $3 a month. Its creator has left, so ask the Platform team before archiving.',
        sources: ['CloudWatch metrics', 'CloudTrail'],
      },
    ],
  },
];
