import { File, FileCode, FileCsv, FileImage, FilePdf, FileText, FileXls, FileZip } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cx } from './cx';

const ICONS: Record<string, typeof File> = {
  csv: FileCsv,
  pdf: FilePdf,
  zip: FileZip,
  gz: FileZip,
  tar: FileZip,
  xls: FileXls,
  xlsx: FileXls,
  png: FileImage,
  jpg: FileImage,
  jpeg: FileImage,
  gif: FileImage,
  svg: FileImage,
  json: FileCode,
  yaml: FileCode,
  yml: FileCode,
  tf: FileCode,
  js: FileCode,
  ts: FileCode,
  py: FileCode,
  sql: FileCode,
  txt: FileText,
  md: FileText,
  log: FileText,
};

/** "report.pdf" gives "pdf". */
export const extensionOf = (name: string) => (/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? '').toLowerCase();

/**
 * @purpose A file shown as one compact card: its type, name, size and one action.
 * @category Display
 * @use Attachments, exports, uploads and evidence: a CSV export, a Terraform plan, a report.
 * @use `href` to open or download the file; the whole card is then the link.
 * @avoid Long lists of files. Use a Table with name, type, size and date columns.
 * @avoid More than one action. Put the rest where the file is opened.
 * @a11y With `href`, the name is a link whose target covers the card; an `action` stays a separate control.
 * @a11y The type is written out ("PDF"), so the icon is decoration.
 * @example
 * <FileCard name="unowned-resources.csv" size="24 KB" meta="Exported today at 09:14" href="/exports/unowned-resources.csv" />
 * @mistake
 * // The type only shown by the icon, and the name cut short: people can't tell which file it is.
 * <FileCard name="unowned-resour..." />
 */
export interface FileCardProps {
  /** The full file name, with its extension. */
  name: string;
  /** The type, written out. Defaults to the extension in capitals: "PDF". */
  type?: string;
  /** The size as people read it: "24 KB". */
  size?: string;
  /** One more fact: when it was made, or who added it. */
  meta?: string;
  /** Opens or downloads the file. Makes the whole card a link. */
  href?: string;
  /** One small Button, such as Remove. */
  action?: ReactNode;
  className?: string;
}

export function FileCard({ name, type, size, meta, href, action, className }: FileCardProps) {
  const extension = extensionOf(name);
  const Icon = ICONS[extension] ?? File;
  const facts = [type ?? (extension ? extension.toUpperCase() : 'File'), size, meta].filter(Boolean).join(' · ');
  return (
    <div className={cx('lgd-file-card', href && 'lgd-file-card--link', className)}>
      <span className="lgd-file-card__icon" aria-hidden="true">
        <Icon />
      </span>
      <span className="lgd-file-card__text">
        {href ? (
          <a href={href} className="lgd-file-card__name lgd-file-card__link">
            {name}
          </a>
        ) : (
          <span className="lgd-file-card__name">{name}</span>
        )}
        <span className="lgd-file-card__facts lgd-tabular">{facts}</span>
      </span>
      {action ? <span className="lgd-file-card__action">{action}</span> : null}
    </div>
  );
}
