import { useId } from 'react';

const controlClass = (invalid) =>
  [
    'w-full h-12 border bg-well px-3.5 text-[15px] text-text',
    'transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-dim',
    // Focus goes to signal yellow with a minimal glow, per the input spec —
    // the "ignition" colour reserved for primary actions and active states.
    invalid
      ? 'border-flag'
      : 'border-line focus:border-signal focus:shadow-[0_0_0_3px_rgba(239,232,27,.15)]',
  ].join(' ');

function Label({ htmlFor, children, required }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block font-mono text-[10px] font-bold tracking-[0.14em] text-muted uppercase"
    >
      {children}
      {required && (
        <span className="ml-1 text-signal" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

function Message({ id, error, hint }) {
  if (error) {
    return (
      <p id={id} role="alert" className="mt-1.5 text-[12.5px] text-flag">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={id} className="mt-1.5 text-[12.5px] text-dim">
      {hint}
    </p>
  ) : null;
}

export function Input({ label, error, hint, required, className = '', ...rest }) {
  const id = useId();
  const msgId = `${id}-msg`;

  return (
    <div className={className}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? msgId : undefined}
        className={controlClass(!!error)}
        {...rest}
      />
      <Message id={msgId} error={error} hint={hint} />
    </div>
  );
}

export function Select({ label, error, hint, required, children, className = '', ...rest }) {
  const id = useId();
  const msgId = `${id}-msg`;

  return (
    <div className={className}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? msgId : undefined}
          className={`${controlClass(!!error)} cursor-pointer appearance-none pr-10`}
          {...rest}
        >
          {children}
        </select>
        <svg
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-dim"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      <Message id={msgId} error={error} hint={hint} />
    </div>
  );
}

/**
 * Pick-card group — radio-style (single selection) by default, used for
 * duration and store mix. Pass `multiple` to switch to checkbox-style
 * (several can be active at once), used for picking cities; `value` is then
 * an array and `onChange` is called with the toggled option's id.
 */
export function OptionGroup({ label, options, value, onChange, name, multiple = false }) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="mb-2 block font-mono text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const selected = multiple ? value.includes(option.id) : option.id === value;
          return (
            <label
              key={option.id}
              className={[
                'flex-1 min-w-[150px] cursor-pointer border p-3.5 transition-colors duration-200',
                selected
                  ? 'border-signal bg-signal/8'
                  : 'border-line bg-well hover:border-line-bright',
              ].join(' ')}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={name}
                value={option.id}
                checked={selected}
                onChange={() => onChange(option.id)}
                className="sr-only"
              />
              <span className="block text-[14px] font-bold">{option.label}</span>
              <span className="mt-0.5 block font-mono text-[11.5px] text-dim">{option.meta}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
