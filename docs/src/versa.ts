// Where each Versa UI component lands in Legend UI. Legend keeps its own names and prop words;
// this table is the bridge for people (and agents) coming from Versa.

export type VersaStatus = 'available' | 'planned' | 'not-planned';

export interface VersaEntry {
  versa: string;
  status: VersaStatus;
  /** The Legend component to open, when there is one. */
  legend?: string;
  note: string;
}

export const PHASES = [
  { phase: 2, title: 'Navigation and feedback' },
  { phase: 3, title: 'Data display' },
  { phase: 4, title: 'Specialised inputs' },
];

const available = (versa: string, legend: string, note: string): VersaEntry => ({ versa, status: 'available', legend, note });
const planned = (versa: string, phase: number): VersaEntry => ({ versa, status: 'planned', note: `Planned for phase ${phase}` });

export const versaMap: VersaEntry[] = [
  available('Accordion', 'Accordion', 'Accordion and AccordionItem'),
  available('Alert', 'Note', 'Note, in caution and critical tones only'),
  available('Avatar', 'Avatar', 'Avatar'),
  available('Badge', 'Badge', 'Badge, only when something needs doing'),
  planned('Bar Chart', 3),
  planned('Bar List', 3),
  available('Bar Tabs', 'Tabs', 'Tabs with TabPanel'),
  available('Breadcrumbs', 'Breadcrumbs', 'Breadcrumbs'),
  available('Button', 'Button', 'Button, with kind in place of variant'),
  available('Button Group', 'ButtonGroup', 'ButtonGroup'),
  planned('Chat Input', 4),
  planned('Chat Message', 4),
  available('Checkbox', 'Checkbox', 'Checkbox'),
  planned('Circular Progress Bar', 2),
  { versa: 'Color Picker', status: 'not-planned', note: 'Deferred. Legend apps pick from tokens, not free colours.' },
  available('Compact Button', 'Button', 'Button with size="sm"'),
  planned('Contained Slider', 4),
  planned('Container Tabs', 2),
  planned('Date Picker', 4),
  available('Divider', 'Divider', 'Divider'),
  planned('Donut Chart', 3),
  available('Dropdown', 'Select', 'Select, built on the native select'),
  planned('File Card', 3),
  planned('File Upload', 4),
  planned('Gauge Chart', 3),
  planned('Image Upload', 4),
  planned('Line Chart', 3),
  available('Link Button', 'LinkButton', 'LinkButton'),
  planned('Metrics', 3),
  available('Modal', 'Sheet', 'Sheet with placement="center", or ConfirmSheet to ask before an action'),
  planned('Notification', 2),
  planned('OTP Input', 4),
  available('Progress Bar', 'Meter', 'Meter, for a measured value'),
  available('Radio', 'RadioGroup', 'RadioGroup and Radio'),
  available('Search Bar', 'SearchBar', 'SearchBar'),
  available('Segmented Control', 'Segments', 'Segments'),
  available('Side Navigation', 'SideNav', 'SideNav'),
  planned('Slider', 4),
  { versa: 'Social Button', status: 'not-planned', note: 'Not planned. Brand colours break the colour rule; use a secondary Button.' },
  planned('Sparkline Chart', 3),
  planned('Status Modal', 2),
  available('Status Tag', 'Badge', 'Badge with a tone'),
  planned('Step Indicator', 2),
  planned('Table', 3),
  available('Tag', 'Tag', 'Tag, always neutral'),
  planned('Tag Input', 4),
  available('Text Area', 'TextArea', 'TextArea'),
  available('Text Input', 'Field', 'Field'),
  available('Toast', 'Toast', 'Toast, with Undo'),
  available('Toggle', 'Toggle', 'Toggle'),
  available('Tooltip', 'Tooltip', 'Tooltip'),
  planned('Top Navigation', 2),
  planned('Tree View', 2),
];
