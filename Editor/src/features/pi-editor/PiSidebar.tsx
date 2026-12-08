import { useId, useState } from 'react';
import { Button, Input, Segmented } from 'antd';
import { DownOutlined, FileTextOutlined, PlusOutlined, RedoOutlined, RightOutlined, SaveOutlined, SearchOutlined, UndoOutlined } from '@ant-design/icons';
import { reportPiError, savePiTab } from './dialogs';
import { piDirty, usePiEditorStore as store } from './store';
import type { PiIndexItem, PiTab } from './types';
import { PiSortableList } from './PiSortableList';
import { valueAt } from './json';
import styles from './PiSidebar.module.less';

const kindLabels: Record<string, string> = {
  task: 'مهمة', option: 'خيار', controller: 'متحكم', resource: 'مورد', group: 'مجموعة',
  translation: 'نص', preset: 'إعداد مسبق', setting: 'إعداد', pretask: 'مهمة سابقة',
};

export function PiSidebar({ tab, definitions, busy, invalid, onAdd }: {
  tab: PiTab; definitions: PiIndexItem[]; busy: boolean; invalid: boolean; onAdd: (kind: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const id = useId();
  const creatable = tab.kind === 'language' ? ['translation'] : tab.kind === 'entry'
    ? ['task', 'option', 'controller', 'resource', 'group'] : ['task', 'option', 'group'];
  const kinds = [...new Set([...creatable, ...definitions.map(d => d.kind)])];
  const query = search.trim().toLowerCase();
  const matches = definitions.filter(d => d.name.toLowerCase().includes(query) || (kindLabels[d.kind] ?? d.kind).includes(query));
  const dirty = piDirty(tab);
  const select = (pointer: string) => {
    store.getState().select(tab.path, pointer);
    store.getState().mode(tab.path, 'form');
  };
  return <aside className={styles.sidebar} aria-label="التنقل في ملفات PI">
    <div className={styles.header}>
      <div className={styles.fileKind}>{tab.kind === 'entry' ? 'مدخل المشروع' : tab.kind === 'language' ? 'ملف لغة' : 'ملف مهام وخيارات'}</div>
      {!tab.imported && <p className={styles.notice}>غير مضاف إلى المشروع · لا يشارك في التشغيل</p>}
      <Segmented block aria-label="وضع التحرير" disabled={busy} value={invalid ? 'source' : tab.mode}
        onChange={mode => store.getState().mode(tab.path, mode as 'form' | 'source')}
        options={[{ value: 'form', label: 'منظّم', tooltip: 'تحرير منظّم', disabled: invalid }, { value: 'source', label: 'المصدر' }]} />
    </div>
    <div className={styles.directoryTools}>
      {tab.kind !== 'language' && <button className={styles.navItem} data-active={!tab.selected && tab.mode === 'form' && !invalid} aria-current={!tab.selected && tab.mode === 'form' && !invalid ? 'page' : undefined} disabled={busy || invalid} onClick={() => select('')}>
        <FileTextOutlined /><span>{tab.kind === 'entry' ? '项目与导入' : '文件概览'}</span>
      </button>}
      <div className={styles.directoryTitle}>عناصر هذا الملف</div>
      <Input aria-label="البحث في عناصر هذا الملف" placeholder="ابحث عن عنصر…" prefix={<SearchOutlined />} allowClear disabled={busy} value={search} onChange={e => setSearch(e.target.value)} />
    </div>
    <nav className={styles.directory} aria-label="عناصر هذا الملف" inert={busy}>
      {invalid ? <p className={styles.empty}>أصلح المصدر لتتمكن من تصفح قائمة العناصر.</p> : kinds.map(kind => {
        const all = definitions.filter(d => d.kind === kind);
        const items = matches.filter(d => d.kind === kind);
        if (query && !items.length) return null;
        const open = query ? true : expanded[kind] ?? all.length > 0;
        const label = kindLabels[kind] ?? kind;
        return <section className={styles.group} key={kind} aria-label={label}>
          <div className={styles.groupHeading}>
            <button className={styles.groupToggle} aria-expanded={open} aria-controls={`${id}-${kind}`} onClick={() => setExpanded(state => ({ ...state, [kind]: !open }))}>
              {open ? <DownOutlined /> : <RightOutlined />}<span>{label}</span><span className={styles.count}>{query ? `${items.length} / ${all.length}` : all.length}</span>
            </button>
            {creatable.includes(kind) && <Button type="text" size="small" icon={<PlusOutlined />} aria-label={`إنشاء ${label}`} title={`إنشاء ${label}`} onClick={() => { setExpanded(state => ({ ...state, [kind]: true })); onAdd(kind); }} />}
          </div>
          <div id={`${id}-${kind}`} hidden={!open} className={styles.groupItems}>
            <PiSortableList tab={tab} pointer={'/' + kind} items={items} itemKey={d => d.name} itemLabel={d => d.name}
              label={`${label}顺序`} disabled={!!query || !Array.isArray(valueAt(tab.content, '/' + kind))}
              rowClassName={styles.objectRow} renderItem={(d, _index, handle) => <>
                {Array.isArray(valueAt(tab.content, '/' + kind)) && handle}
                <button className={styles.navItem} data-active={tab.selected === d.pointer && tab.mode === 'form'} aria-current={tab.selected === d.pointer && tab.mode === 'form' ? 'page' : undefined} title={d.name} onClick={() => select(d.pointer)}><span>{d.name}</span></button>
              </>} />
            {!items.length && <p className={styles.empty}>暂无{label}，点击 + 创建</p>}
          </div>
        </section>;
      })}
      {!invalid && query && <p className={styles.empty}>امسح البحث لتتمكن من السحب للترتيب</p>}
      {!invalid && query && !matches.length && <p className={styles.empty}>لم يتم العثور على عنصر مطابق</p>}
    </nav>
    <footer className={styles.footer}>
      <div className={styles.saveStatus} role="status"><span className={styles.statusDot} data-dirty={dirty} />{tab.conflict ? '磁盘内容有变更' : dirty ? '有未保存的修改' : '无未保存修改'}</div>
      <div className={styles.fileActions}>
        <Button className={styles.saveButton} type="primary" icon={<SaveOutlined />} loading={busy} onClick={() => void savePiTab(tab.path).catch(reportPiError)}>حفظ</Button>
        <Button type="text" icon={<UndoOutlined />} aria-label="تراجع" title="تراجع" disabled={!tab.undo.length || busy} onClick={() => store.getState().history(tab.path)} />
        <Button type="text" icon={<RedoOutlined />} aria-label="إعادة" title="إعادة" disabled={!tab.redo.length || busy} onClick={() => store.getState().history(tab.path, true)} />
      </div>
    </footer>
  </aside>;
}
