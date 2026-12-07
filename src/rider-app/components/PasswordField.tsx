import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { field, label as labelClass } from '../ui';

type Props = {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  required?: boolean;
};

export default function PasswordField({
  id = 'password',
  label,
  value,
  onChange,
  autoComplete = 'current-password',
  required = true,
}: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${field} pr-11`}
          required={required}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-veygo-ink/50 transition hover:text-veygo-ocean"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" strokeWidth={2} /> : <Eye className="h-4 w-4" strokeWidth={2} />}
        </button>
      </div>
    </label>
  );
}
