import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import icons from '../icons.json'

export type Tone = 'accent' | 'success' | 'warning' | 'danger' | 'agent' | 'neutral'

const iconMap = new Map(
  Object.entries(icons as Record<string, string>).map(([key, body]) => {
    const [name, size] = key.split(' ')
    return [name.replace('Icon/', ''), { body, size: Number(size) }]
  }),
)

/** Vector paths exported from the Figma file; colour comes from the parent. */
export function Icon({ name, size = 16, className }: { name: string; size?: number; className?: string }) {
  const icon = iconMap.get(name)
  if (!icon) return null
  return (
    <svg className={className} width={size} height={size} viewBox={`0 0 ${icon.size} ${icon.size}`} fill="none" stroke="currentColor"
      strokeWidth={(icon.size / 16) * 1.33} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon.body }} />
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: string }
export function Button({ variant = 'secondary', icon, className = '', children, type = 'button', ...rest }: BtnProps) {
  return <button type={type} className={`btn btn-${variant} ${className}`} {...rest}>{icon && <Icon name={icon} size={14} />}{children}</button>
}
export function IconButton({ icon, label, size = 16, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string; size?: number }) {
  return <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} {...rest}><Icon name={icon} size={size} /></button>
}
export const Tag = ({ tone = 'neutral', small, pill, children }: { tone?: Tone; small?: boolean; pill?: boolean; children: ReactNode }) =>
  <span className={`tag tone-${tone}${small ? ' sm' : ''}${pill ? ' pill' : ''}`}>{children}</span>
export const Avatar = ({ who, size = 24 }: { who: string; size?: number }) =>
  <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{who}</span>
export const IconTile = ({ icon, tone, size = 16, className = '' }: { icon: string; tone: Tone; size?: number; className?: string }) =>
  <span className={`icon-tile tone-${tone} ${className}`}><Icon name={icon} size={size} /></span>

export function Toggle({ on, onChange, label, dark, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; dark?: boolean; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={`toggle${dark ? ' dark' : ''}`} onClick={() => onChange(!on)} />
}
export function Check({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <input type="checkbox" className="check" checked={checked} aria-label={label} onClick={(e) => e.stopPropagation()} onChange={(e) => onChange(e.target.checked)} />
}
export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={(e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!step) return
      const i = (tabs.findIndex((t) => t.id === value) + step + tabs.length) % tabs.length
      onChange(tabs[i].id)
      ;(e.currentTarget.children[i] as HTMLElement).focus()
    }}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" className="tab" aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1} onClick={() => onChange(t.id)}>
          {t.label}{t.count !== undefined && <span className="count">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export type MenuItem = { label: string; icon?: string; checked?: boolean; onSelect: () => void }
/** Button that opens a floating list. Portalled so scroll panels never clip it. */
export function Menu({ items, className, children, label, heading, align = 'start' }: { items: MenuItem[]; className?: string; children: ReactNode; label?: string; heading?: string; align?: 'start' | 'end' }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const el = list.current!
    const r = trigger.current!.getBoundingClientRect()
    const x = align === 'end' ? r.right - el.offsetWidth : r.left
    el.style.left = `${Math.max(8, Math.min(x, innerWidth - el.offsetWidth - 8))}px`
    el.style.top = `${r.bottom + 4 + el.offsetHeight > innerHeight - 8 ? Math.max(8, r.top - el.offsetHeight - 4) : r.bottom + 4}px`
    ;(el.querySelector<HTMLElement>('[aria-checked=true]') ?? el.querySelector('button'))?.focus({ preventScroll: true })
    const outside = (e: Event) => { if (!el.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', outside)
    document.addEventListener('scroll', outside, true)
    return () => { document.removeEventListener('pointerdown', outside); window.removeEventListener('resize', outside); document.removeEventListener('scroll', outside, true) }
  }, [open, align])
  const close = () => { setOpen(false); trigger.current?.focus() }
  return (
    <>
      <button ref={trigger} type="button" className={className} aria-haspopup="menu" aria-expanded={open} aria-label={label} title={label} onClick={(e) => { e.stopPropagation(); setOpen(!open) }}>{children}</button>
      {open && createPortal(
        <div ref={list} className="menu" role="menu" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => {
          e.stopPropagation()
          const all = [...list.current!.querySelectorAll('button')]
          const i = all.indexOf(document.activeElement as HTMLButtonElement)
          if (e.key === 'Escape') { e.preventDefault(); close() }
          if (e.key === 'Tab') setOpen(false)
          if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus() }
          if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus() }
        }}>
          {heading && <div className="small t3 menu-label">{heading}</div>}
          {items.map((it) => (
            <button key={it.label} type="button" role={it.checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={it.checked} onClick={() => { close(); it.onSelect() }}>
              {it.icon && <Icon name={it.icon} size={14} />}<span className="grow">{it.label}</span>{it.checked && <Icon name="check" size={14} />}
            </button>
          ))}
        </div>, document.querySelector('dialog[open]') ?? document.body)}
    </>
  )
}
export function Select({ value, options, onChange, label }: { value: string; options: string[]; onChange: (v: string) => void; label: string }) {
  return <Menu className="chip" label={label} align="end" items={options.map((o) => ({ label: o, checked: o === value, onSelect: () => onChange(o) }))}><span style={{ color: 'var(--text)' }}>{value}</span><Icon name="chevron-down" size={12} /></Menu>
}

export function Dialog({ title, onClose, children, width }: { title: string; onClose: () => void; children: ReactNode; width?: number }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const el = ref.current!
    if (!el.open) el.showModal()
    // showModal focuses the close button; the first field is the useful place to start
    el.querySelector<HTMLElement>('.dialog-body input, .dialog-body textarea')?.focus()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={id} style={width ? { width: `min(${width}px, calc(100vw - 32px))` } : undefined} onClose={onClose} onPointerDown={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="dialog-head"><h2 id={id} className="heading grow">{title}</h2><IconButton icon="x" label="Close" onClick={onClose} /></div>
      <div className="dialog-body">{children}</div>
    </dialog>
  )
}
export function Field({ label, icon, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: string }) {
  const id = useId()
  return <div><label className="label" htmlFor={id}>{label}</label><div className="field">{icon && <Icon name={icon} size={14} />}<input id={id} {...rest} /></div></div>
}
export function SearchField({ value, onChange, placeholder, quiet }: { value: string; onChange: (v: string) => void; placeholder: string; quiet?: boolean }) {
  return <div className={`field${quiet ? ' quiet' : ''}`}><Icon name="search" size={14} /><input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} /></div>
}
export function SettingRow({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return <div className="setting-row"><div className="stack2 grow"><span className="strong">{title}</span><span className="small t3">{hint}</span></div>{children}</div>
}
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="empty"><p className="strong" style={{ color: 'var(--text)' }}>{title}</p>{children && <p className="small">{children}</p>}{action}</div>
}
