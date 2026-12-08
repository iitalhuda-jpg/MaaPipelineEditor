import { DisconnectOutlined, FileTextOutlined } from '@ant-design/icons';
import { Button, Typography } from 'antd';
import { modal } from '@/utils/ui/antdAppApi';
import { reportPiError } from './dialogs';
import { JsonField } from './Fields';
import { PiSortableList } from './PiSortableList';
import { FormSection } from './FormSection';
import { valueAt } from './json';
import { usePiEditorStore as store } from './store';
import type { PiTab } from './types';
import styles from './PiForm.module.less';

export function ImportEditor({ tab }: { tab: PiTab }) {
  const project = store(s => s.project);
  const imports = valueAt(tab.content, '/import');
  const paths = Array.isArray(imports) ? imports as string[] : [];
  const shadowed = project?.definitions.filter(d => d.kind === 'option' && !d.effective && project.definitions.some(other => other.kind === 'option' && other.name === d.name && other.effective)) ?? [];
  return <FormSection title="ملفات الاستيراد" description="تسري حسب ترتيب القائمة، وتغيير الترتيب يؤثر على ترتيب المهام والخيارات ذات الاسم نفسه." extra={<span className={styles.count}>{paths.length} ملف</span>}>
    <PiSortableList tab={tab} pointer="/import" items={paths} itemKey={path => path} itemLabel={path => path}
      label="ترتيب ملفات الاستيراد" className={styles.importList} rowClassName={styles.importRow} renderItem={(path, i, handle) => {
        const doc = project?.documents.find(d => d.relativePath === path.replace(/^\.\//, ''));
        const segments = path.split('/');
        const name = segments.pop();
        return <>
          {handle}
          <span className={styles.order}>{String(i + 1).padStart(2, '0')}</span>
          <FileTextOutlined className={styles.fileIcon} />
          <button className={styles.importFile} title={path} disabled={!doc} onClick={() => { if (doc) void store.getState().open(doc.path).catch(reportPiError); }}>
            <span>{name}</span><small>{segments.join('/') || './'}</small>
          </button>
          <div className={styles.rowActions}>
            <Button type="text" danger icon={<DisconnectOutlined />} aria-label={`إلغاء استيراد ${path}`} title="إلغاء الاستيراد" onClick={() => {
              const names = project?.definitions.filter(d => d.file === doc?.path).map(d => d.name) ?? [];
              modal.confirm({ title: `解除导入 ${path}？`, content: `该文件的定义将退出项目：${names.join('、') || path}。磁盘文件会保留；未解除的引用会在保存前提示。`, onOk: () => store.getState().patch(tab.path, `/import/${i}`, undefined) });
            }} />
          </div>
        </>;
      }} />
    {!paths.length && <p className={styles.empty}>لا توجد ملفات مستوردة، يمكنك إنشاء ملف من قائمة الملفات وإضافته إلى المشروع.</p>}
    <details className={styles.disclosure}><summary>تحرير قائمة مسارات الاستيراد</summary><div className={styles.disclosureBody}><JsonField tab={tab} pointer="/import" label="قائمة مسارات الاستيراد" /></div></details>
    {!!shadowed.length && <details className={styles.disclosure}><summary>同名覆盖 · {shadowed.length} 处</summary><div className={styles.disclosureBody}>
      {shadowed.map(d => <Typography.Paragraph key={d.file + d.pointer} type="secondary">{d.name}: {d.file} تم تجاوزه بواسطة {project?.definitions.find(other => other.kind === 'option' && other.name === d.name && other.effective)?.file}</Typography.Paragraph>)}
    </div></details>}
  </FormSection>;
}
