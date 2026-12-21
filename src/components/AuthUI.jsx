const assets = import.meta.glob('../assets/{auth,onboarding,works,workspace}/*.svg', { eager: true, query: '?url', import: 'default' })
export function Asset({ file, folder = 'auth', alt = '', ...props }) {
  return <img src={assets[`../assets/${folder}/${file}.svg`]} alt={alt} {...props} />
}

export function Field({ label, hint, error, ...props }) {
  const hintId = `${props.id}-hint`
  return <div className="field"><label htmlFor={props.id}>{label}</label><input {...props} aria-describedby={hint || error ? hintId : undefined} aria-invalid={error ? true : undefined} />{(hint || error) && <p id={hintId} className={error ? 'field-hint error' : 'field-hint'}>{error || hint}</p>}</div>
}

export function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={`button button--${variant} ${className}`} {...props}>{children}</button>
}
