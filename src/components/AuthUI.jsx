const assets = import.meta.glob('../assets/auth/*.svg', { eager: true, query: '?url', import: 'default' })
export function Asset({ file, alt = '', ...props }) {
  return <img src={assets[`../assets/auth/${file}.svg`]} alt={alt} {...props} />
}

// The status bar is decorative, as shown in the supplied design.
export function StatusBar() {
  return <div className="status-bar" aria-hidden="true"><span>21:30</span><div className="status-icons"><Asset file="f889f876a6d16a6a" /><Asset file="8255665679480c14" /><Asset file="40f7cdacf4993d31" /></div></div>
}

export function Field({ label, hint, error, ...props }) {
  const hintId = `${props.id}-hint`
  return <div className="field"><label htmlFor={props.id}>{label}</label><input {...props} aria-describedby={hint || error ? hintId : undefined} aria-invalid={error ? true : undefined} />{(hint || error) && <p id={hintId} className={error ? 'field-hint error' : 'field-hint'}>{error || hint}</p>}</div>
}

export function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={`button button--${variant} ${className}`} {...props}>{children}</button>
}
