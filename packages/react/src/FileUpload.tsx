import { ImageSquare, UploadSimple } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Button } from './Button';
import { FieldMessage } from './Field';
import { cx } from './cx';

/** 1536 gives "1.5 KB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value < 10 ? Math.round(value * 10) / 10 : Math.round(value)} ${units[unit]}`;
}

/** True when the file matches an `accept` list such as ".csv,image/*". The picker filters too; drops need this. */
function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .some((part) => (part.startsWith('.') ? name.endsWith(part) : part.endsWith('/*') ? file.type.startsWith(part.slice(0, -1)) : file.type === part));
}

/** Splits files into the ones that may be added and a sentence about the first one that may not. */
function sift(files: File[], accept?: string, maxSize?: number): { kept: File[]; refused?: string } {
  const kept: File[] = [];
  let refused: string | undefined;
  for (const file of files) {
    if (!accepts(file, accept)) refused ??= `${file.name} is not a type this field takes. Choose ${accept?.split(',').join(', ')}.`;
    else if (maxSize !== undefined && file.size > maxSize) refused ??= `${file.name} is ${formatBytes(file.size)}. Choose a file under ${formatBytes(maxSize)}.`;
    else kept.push(file);
  }
  return { kept, refused };
}

function useDrop(onDrop: (files: File[]) => void, disabled: boolean) {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragOver: (event: DragEvent) => {
        if (disabled || !event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        setOver(true);
      },
      onDragLeave: (event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (event: DragEvent) => {
        if (disabled) return;
        event.preventDefault();
        setOver(false);
        onDrop([...event.dataTransfer.files]);
      },
    },
  };
}

/**
 * @purpose A drop zone with a button for choosing files to upload.
 * @category Inputs
 * @use Attaching evidence, importing a CSV, adding files to a report.
 * @use Show the chosen files under it as FileCards, passed as `children`, each with a Remove action.
 * @avoid A single picture that needs a preview, such as an avatar. Use ImageUpload.
 * @avoid Starting the upload on drop without showing what was dropped. List the files first.
 * @a11y The button is the way in: dragging is a shortcut, never the only route.
 * @a11y A refused file is named in the error with the reason and what to choose instead.
 * @a11y The zone is a group named by the label, so the button reads in context.
 * @example
 * <FileUpload label="Evidence" accept=".csv,.json,.tf" maxSize={10 * 1024 * 1024} onFiles={add} hint="CSV, JSON or Terraform, up to 10 MB each.">
 *   {files.map((file) => <FileCard key={file.name} name={file.name} size={formatBytes(file.size)} action={<Button size="sm" onClick={() => remove(file)}>Remove</Button>} />)}
 * </FileUpload>
 * @mistake
 * // Drag only, with no button: keyboard and many touch users can't add a file.
 * <div onDrop={add}>Drop files here</div>
 */
export interface FileUploadProps {
  /** Names what the files are for. Always shown. */
  label: string;
  /** Called with the files that pass `accept` and `maxSize`. */
  onFiles: (files: File[]) => void;
  /** The types taken, as for a file input: ".csv,.json" or "image/*". */
  accept?: string;
  /** The largest file taken, in bytes. */
  maxSize?: number;
  /**
   * Takes more than one file at a time.
   * @default true
   */
  multiple?: boolean;
  /**
   * The button's text.
   * @default "Choose files"
   */
  buttonLabel?: string;
  /** Help that stays visible under the zone: the types and size taken. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /**
   * Disables the button and the drop zone.
   * @default false
   */
  disabled?: boolean;
  /** The chosen files, usually FileCards, shown under the zone. */
  children?: ReactNode;
  className?: string;
}

export function FileUpload({
  label,
  onFiles,
  accept,
  maxSize,
  multiple = true,
  buttonLabel = 'Choose files',
  hint,
  error,
  disabled = false,
  children,
  className,
}: FileUploadProps) {
  const labelId = useId();
  const messageId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [refused, setRefused] = useState<string>();
  const shownError = error ?? refused;

  function take(files: File[]) {
    const { kept, refused: reason } = sift(multiple ? files : files.slice(0, 1), accept, maxSize);
    setRefused(reason);
    if (kept.length > 0) onFiles(kept);
  }

  const { over, handlers } = useDrop(take, disabled);

  return (
    <div className={cx('lgd-field lgd-file-upload', className)}>
      <span id={labelId} className="lgd-field__label">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={shownError || hint ? messageId : undefined}
        className={cx(
          'lgd-file-upload__zone',
          over && 'lgd-file-upload__zone--over',
          shownError ? 'lgd-file-upload__zone--invalid' : null,
          disabled && 'lgd-file-upload__zone--disabled',
        )}
        {...handlers}
      >
        <UploadSimple className="lgd-file-upload__icon" aria-hidden="true" />
        <p className="lgd-file-upload__text">{over ? 'Drop to add' : multiple ? 'Drag files here, or' : 'Drag a file here, or'}</p>
        <Button size="sm" disabled={disabled} onClick={() => input.current?.click()}>
          {buttonLabel}
        </Button>
        <input
          ref={input}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          onChange={(event) => {
            take([...(event.target.files ?? [])]);
            // Lets the same file be chosen again after it was removed.
            event.target.value = '';
          }}
        />
      </div>
      <FieldMessage id={messageId} hint={hint} error={shownError} />
      {children ? <div className="lgd-file-upload__files">{children}</div> : null}
    </div>
  );
}

/**
 * @purpose Chooses one picture and shows it as a square preview, with Replace and Remove.
 * @category Inputs
 * @use An avatar, a team logo, a screenshot attached as evidence.
 * @use `value` takes the chosen File, or the URL of the picture already saved.
 * @avoid Several files, or files that aren't pictures. Use FileUpload.
 * @a11y The preview has alt text: `alt` for a saved picture, the file's name for a new one.
 * @a11y The buttons say what they do to the picture ("Replace image", "Remove image"); dropping on the preview is a shortcut.
 * @a11y A refused file is named in the error with the reason.
 * @example
 * <ImageUpload label="Team logo" value={logo} onChange={setLogo} maxSize={2 * 1024 * 1024} hint="PNG or JPEG, square, up to 2 MB." />
 * @mistake
 * // The preview has no alt text, so a screen reader hears only "image".
 * <img src={preview} />
 */
export interface ImageUploadProps {
  /** Names the picture. Always shown. */
  label: string;
  /** The chosen File, the URL of the saved picture, or null for none. */
  value: File | string | null;
  /** Called with the new File, or null when removed. */
  onChange: (file: File | null) => void;
  /** Describes a saved picture given as a URL. */
  alt?: string;
  /**
   * The picture types taken.
   * @default "image/png,image/jpeg,image/webp,image/gif"
   */
  accept?: string;
  /** The largest file taken, in bytes. */
  maxSize?: number;
  /** Help that stays visible under it: the types, shape and size taken. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /**
   * Disables both buttons and dropping.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function ImageUpload({
  label,
  value,
  onChange,
  alt,
  accept = 'image/png,image/jpeg,image/webp,image/gif',
  maxSize,
  hint,
  error,
  disabled = false,
  className,
}: ImageUploadProps) {
  const labelId = useId();
  const messageId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [refused, setRefused] = useState<string>();
  const [url, setUrl] = useState<string | null>(typeof value === 'string' ? value : null);
  const shownError = error ?? refused;

  // A chosen File is shown through an object URL, released when it changes.
  useEffect(() => {
    if (!value || typeof value === 'string') {
      setUrl(value || null);
      return;
    }
    if (typeof URL.createObjectURL !== 'function') return;
    const made = URL.createObjectURL(value);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [value]);

  function take(files: File[]) {
    const { kept, refused: reason } = sift(files.slice(0, 1), accept, maxSize);
    setRefused(reason);
    if (kept[0]) onChange(kept[0]);
  }

  const { over, handlers } = useDrop(take, disabled);
  const description = value instanceof File ? value.name : alt ?? label;

  return (
    <div className={cx('lgd-field lgd-image-upload', className)}>
      <span id={labelId} className="lgd-field__label">
        {label}
      </span>
      <div role="group" aria-labelledby={labelId} aria-describedby={shownError || hint ? messageId : undefined} className="lgd-image-upload__body">
        <div
          className={cx(
            'lgd-image-upload__preview',
            over && 'lgd-image-upload__preview--over',
            shownError ? 'lgd-image-upload__preview--invalid' : null,
          )}
          {...handlers}
        >
          {url ? <img src={url} alt={description} /> : <ImageSquare aria-hidden="true" />}
        </div>
        <div className="lgd-image-upload__actions">
          <Button size="sm" disabled={disabled} onClick={() => input.current?.click()}>
            {value ? 'Replace image' : 'Choose image'}
          </Button>
          {value ? (
            <Button
              size="sm"
              kind="quiet"
              disabled={disabled}
              onClick={() => {
                setRefused(undefined);
                onChange(null);
              }}
            >
              Remove image
            </Button>
          ) : null}
        </div>
        <input
          ref={input}
          type="file"
          hidden
          accept={accept}
          onChange={(event) => {
            take([...(event.target.files ?? [])]);
            event.target.value = '';
          }}
        />
      </div>
      <FieldMessage id={messageId} hint={hint} error={shownError} />
    </div>
  );
}
