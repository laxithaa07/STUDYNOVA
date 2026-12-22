import { useState } from 'react';
import Icon from './Icon.jsx';

/** A password input with a show/hide button. Accepts the same props as <input>. */
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="input-wrap">
      <input {...props} type={visible ? 'text' : 'password'} />
      <button type="button" className="input-toggle" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>
        <Icon name={visible ? 'eye-off' : 'eye'} size={18} />
      </button>
    </div>
  );
}
