"use client";
import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import PropertyCategoryIcon from './PropertyCategoryIcon';
import styles from './PropertyHero.module.css';

const ALL = '__all__';
export default function PropertyFilterSelect({ label, placeholder, value, onChange, options, Icon, disabled }) {
  const selected = options.find(option => option.value === value);
  return <Select.Root value={selected ? value : ALL} onValueChange={next => onChange(next === ALL ? '' : next)} disabled={disabled}>
    <Select.Trigger className={`${styles.control} ${styles.filterTrigger}`} aria-label={label}>
      {selected?.icon ? <PropertyCategoryIcon kind={selected.icon} size={17}/> : <Icon size={17} aria-hidden="true"/>}
      <span className={styles.filterValue}>{selected?.label || placeholder}</span>
      <Select.Icon asChild><ChevronDown size={17} aria-hidden="true"/></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content className={styles.filterDropdown} position="popper" sideOffset={6} align="start" collisionPadding={12}>
        <Select.ScrollUpButton className={styles.filterScroll}><ChevronUp size={16}/></Select.ScrollUpButton>
        <Select.Viewport className={styles.filterViewport}>
          {[{ value: ALL, label: placeholder }, ...options].map(option => <Select.Item key={option.value} value={option.value} className={styles.filterOption} textValue={option.label}>
            {option.icon ? <PropertyCategoryIcon kind={option.icon}/> : <Icon size={18} aria-hidden="true"/>}
            <Select.ItemText>{option.label}</Select.ItemText>
            <Select.ItemIndicator className={styles.filterCheck}><Check size={16} aria-hidden="true"/></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className={styles.filterScroll}><ChevronDown size={16}/></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>;
}
