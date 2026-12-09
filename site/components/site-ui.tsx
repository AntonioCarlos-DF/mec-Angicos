import { createContext, useContext, useId, useState, type ReactNode, type HTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";

const TabContext = createContext({ active: "", select: (_value: string) => {}, id: "" });
export function Tabs({ defaultValue, children, className }: { defaultValue: string; children: ReactNode; className?: string }) {
  const [active, select] = useState(defaultValue);
  const id = useId();
  return <TabContext.Provider value={{ active, select, id }}><div className={className} data-slot="tabs">{children}</div></TabContext.Provider>;
}
export function TabsList({ children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} data-slot="tabs-list" role="tablist" onKeyDown={event => {
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault(); tabs[next]?.focus(); tabs[next]?.click();
  }}>{children}</div>;
}
export function TabsTrigger({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  const { active, select, id } = useContext(TabContext);
  return <button type="button" id={`${id}-tab-${value}`} role="tab" aria-selected={active === value} aria-controls={`${id}-panel-${value}`} tabIndex={active === value ? 0 : -1} className={className} data-slot="tabs-trigger" data-state={active === value ? "active" : "inactive"} onClick={() => select(value)}>{children}</button>;
}
export function TabsContent({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  const { active, id } = useContext(TabContext);
  return <div role="tabpanel" id={`${id}-panel-${value}`} aria-labelledby={`${id}-tab-${value}`} hidden={active !== value} tabIndex={0} className={className} data-state={active === value ? "active" : "inactive"}>{children}</div>;
}

const AccordionContext = createContext({ active: "", select: (_value: string) => {} });
const AccordionItemContext = createContext({ open: false, toggle: () => {}, id: "" });
export function Accordion({ children, className }: { children: ReactNode; className?: string; type: "single"; collapsible: boolean }) {
  const [active, select] = useState("");
  return <AccordionContext.Provider value={{ active, select }}><div className={className}>{children}</div></AccordionContext.Provider>;
}
export function AccordionItem({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  const { active, select } = useContext(AccordionContext);
  const id = useId(); const open = active === value;
  return <AccordionItemContext.Provider value={{ open, toggle: () => select(open ? "" : value), id }}><div data-slot="accordion-item" className={className}>{children}</div></AccordionItemContext.Provider>;
}
export function AccordionTrigger({ children, className }: { children: ReactNode; className?: string }) {
  const { open, toggle, id } = useContext(AccordionItemContext);
  return <h3><button type="button" data-slot="accordion-trigger" className={className} aria-expanded={open} aria-controls={`${id}-answer`} id={`${id}-question`} onClick={toggle}>{children}<ChevronDown aria-hidden="true" /></button></h3>;
}
export function AccordionContent({ children, className }: { children: ReactNode; className?: string }) {
  const { open, id } = useContext(AccordionItemContext);
  return <div hidden={!open} id={`${id}-answer`} role="region" aria-labelledby={`${id}-question`} className={className}>{children}</div>;
}
export function Checkbox({ checked, onCheckedChange, ...props }: { checked: boolean; onCheckedChange: (value: boolean) => void; id?: string; disabled?: boolean; required?: boolean }) {
  return <input type="checkbox" checked={checked} onChange={event => onCheckedChange(event.target.checked)} {...props} />;
}
