import { universities, changeAffiliation, type Affiliation } from '@/lib/universities';
import { GraduationCap } from 'lucide-react';

export function AcademicSelectors({ value, onChange, required = false }: { value: Affiliation; onChange: (value: Affiliation) => void; required?: boolean }) {
  const faculties = Object.keys(universities[value.university] ?? {});
  const programs = universities[value.university]?.[value.faculty] ?? [];
  return <div className="academic-selectors">
    <label><span><GraduationCap size={15}/> 1. Universidad</span><select aria-label="Universidad" required={required} value={value.university} onChange={e => onChange(changeAffiliation(value, 'university', e.target.value))}><option value="">{required ? 'Selecciona tu universidad' : 'Todas las universidades'}</option>{Object.keys(universities).map(u => <option key={u}>{u}</option>)}</select></label>
    <label><span>2. Facultad</span><select aria-label="Facultad" required={required} disabled={!value.university} value={value.faculty} onChange={e => onChange(changeAffiliation(value, 'faculty', e.target.value))}><option value="">{value.university ? 'Selecciona tu facultad' : 'Elige primero Universidad'}</option>{faculties.map(f => <option key={f}>{f}</option>)}</select></label>
    <label><span>3. Carrera Profesional</span><select aria-label="Carrera Profesional" required={required} disabled={!value.faculty} value={value.program} onChange={e => onChange(changeAffiliation(value, 'program', e.target.value))}><option value="">{value.faculty ? 'Selecciona tu carrera profesional' : 'Elige primero Facultad'}</option>{programs.map(p => <option key={p}>{p}</option>)}</select></label>
  </div>;
}