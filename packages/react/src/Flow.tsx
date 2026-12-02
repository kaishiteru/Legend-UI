import type { ReactNode } from 'react';
import { cx } from './cx';

export interface FlowNode {
  /** Stays the same for the life of the node. */
  id: string;
  /**
   * What the node is: what starts the flow, something it does, a question that splits it, or where it stops.
   * @default "step"
   */
  kind?: 'trigger' | 'step' | 'condition' | 'end';
  /** What it does, as a short sentence: "Ask the owner in Slack". */
  label: string;
  /** One more line: the setting that matters, or what happens next. */
  detail?: string;
  /** The tool or agent that does it: "Slack". */
  tool?: string;
  /** Marks the node as on the path being shown, with this word: "Goes here". */
  mark?: string;
  /** Small Buttons for this node, such as Move up, Move down and Remove. */
  action?: ReactNode;
  /** For a condition: the paths it splits into, each with the answer that leads there. Always give every answer a path. */
  branches?: ReadonlyArray<{ label: string; nodes: ReadonlyArray<FlowNode> }>;
}

const KINDS = { trigger: 'Starts when', step: 'Then', condition: 'If', end: 'Ends' } as const;

/**
 * @purpose A workflow drawn as a chain of boxes joined by lines, top to bottom, splitting where a condition has more than one answer.
 * @category AI
 * @use Showing or editing what an agent or an automation does, in order: what starts it, each step, each condition and its branches.
 * @use `action` on a node for the Buttons that move or remove it. The chain is edited with Buttons and the keyboard, not by dragging.
 * @use `mark` on the nodes of one path, to show which way a given case would go.
 * @avoid The live progress of a run. Use RunLog, which writes each step's state.
 * @avoid A free canvas with nodes placed anywhere. A flow reads top to bottom, at any width.
 * @a11y Nested ordered lists, so a screen reader hears the order, the number of steps and which branch it is in.
 * @a11y Each node starts with its kind in words ("Starts when", "Then", "If"), and each branch with its answer; the lines are decoration.
 * @a11y Branches sit side by side when there is room and stack on a phone, in the same reading order.
 * @example
 * <Flow
 *   label="Claim an unowned resource"
 *   nodes={[
 *     { id: 'scan', kind: 'trigger', label: 'A scan finds a resource with no owner' },
 *     { id: 'cost', kind: 'condition', label: 'Does it cost more than $100 a month?', branches: [
 *       { label: 'Yes', nodes: [{ id: 'ask', label: 'Ask the suggested owner', tool: 'Slack' }] },
 *       { label: 'No', nodes: [{ id: 'archive', label: 'Archive it' }] },
 *     ] },
 *   ]}
 * />
 * @mistake
 * // A condition with only a "Yes" path: nobody can tell what happens otherwise.
 * { id: 'cost', kind: 'condition', label: 'Costs more than $100?', branches: [{ label: 'Yes', nodes: [ask] }] }
 */
export interface FlowProps {
  /** Names the flow for screen readers. */
  label: string;
  /** The nodes, first to last. */
  nodes: ReadonlyArray<FlowNode>;
  className?: string;
}

function Nodes({ nodes, label, className }: { nodes: ReadonlyArray<FlowNode>; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={cx('lgd-flow__list', className)}>
      {nodes.map((node) => {
        const kind = node.kind ?? 'step';
        return (
          <li key={node.id} className="lgd-flow__item">
            <div className={cx('lgd-flow__node', `lgd-flow__node--${kind}`, node.mark ? 'lgd-flow__node--marked' : null)}>
              <div className="lgd-flow__text">
                <p className="lgd-flow__head">
                  <span className="lgd-flow__kind">{KINDS[kind]}</span>
                  {node.tool ? <span className="lgd-flow__tool">{node.tool}</span> : null}
                  {node.mark ? <span className="lgd-flow__mark">{node.mark}</span> : null}
                </p>
                <p className="lgd-flow__label">{node.label}</p>
                {node.detail ? <p className="lgd-flow__detail">{node.detail}</p> : null}
              </div>
              {node.action ? <div className="lgd-flow__action">{node.action}</div> : null}
            </div>
            {node.branches && node.branches.length > 0 ? (
              <div className="lgd-flow__branches">
                {node.branches.map((branch) => (
                  <div key={branch.label} className="lgd-flow__branch">
                    <p className="lgd-flow__answer">{branch.label}</p>
                    <Nodes nodes={branch.nodes} label={`If ${branch.label.toLowerCase()}`} />
                  </div>
                ))}
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function Flow({ label, nodes, className }: FlowProps) {
  return <Nodes nodes={nodes} label={label} className={cx('lgd-flow', className)} />;
}
