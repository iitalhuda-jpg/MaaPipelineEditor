import { Button } from 'antd';
import { CodeOutlined, FileTextOutlined, PlusOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { piDirty, usePiEditorStore as store } from './store';
import type { PiIndexItem, PiTab } from './types';
import styles from './PiFileOverview.module.less';

export function PiFileOverview({ tab, definitions, onAdd }: {
  tab: PiTab; definitions: PiIndexItem[]; onAdd: (kind: string) => void;
}) {
  const language = tab.kind === 'language';
  const filename = (tab.relativePath || tab.path).split(/[\\/]/).pop();
  return <div className={styles.overview}>
    <section className={styles.fileInfo} aria-label="معلومات الملف">
      <header className={styles.header}>
        <span className={styles.fileIcon} aria-hidden><FileTextOutlined /></span>
        <div className={styles.title}>
          <span className={styles.eyebrow}>معلومات الملف</span>
          <h2>{filename}</h2>
        </div>
      </header>
      <dl className={styles.metadata}>
        <div className={styles.path}><dt>مسار الملف</dt><dd>{tab.path}</dd></div>
        <div><dt>نوع الملف</dt><dd>{language ? 'ملف لغة' : 'ملف مهام وخيارات'}</dd></div>
        <div><dt>ارتباط المشروع</dt><dd>{tab.imported ? 'مضاف إلى المشروع' : 'غير مضاف إلى المشروع · لا يشارك في التشغيل'}</dd></div>
        <div><dt>عناصر هذا الملف</dt><dd>{definitions.length} {language ? 'نص' : 'عنصر'}</dd></div>
        <div><dt>حالة الحفظ</dt><dd>{tab.conflict ? 'تغيّر محتوى القرص' : piDirty(tab) ? 'توجد تعديلات غير محفوظة' : 'لا توجد تعديلات غير محفوظة'}</dd></div>
      </dl>
    </section>
    <section className={styles.guide} aria-label="إرشادات تحرير الملف">
      <h3>{definitions.length ? '继续编辑文件' : '从这里开始编辑'}</h3>
      <p>{definitions.length ? '从左侧目录选择对象查看详情，也可以继续添加内容。' : language ? '这个文件还没有文案，添加第一条文案开始编辑。' : '这个文件还没有对象，添加任务或选项开始组织配置。'}</p>
      <div className={styles.methods}>
        <div className={styles.method}>
          <h4><UnorderedListOutlined aria-hidden />تحرير منظّم</h4>
          <p>{language ? '逐条填写文案内容，便于查找和维护。' : '通过表单填写配置，对象会出现在左侧目录中。'}</p>
          <div className={styles.actions}>
            <Button type="primary" icon={<PlusOutlined aria-hidden />} onClick={() => onAdd(language ? 'translation' : 'task')}>{language ? 'إنشاء نص' : 'إنشاء مهمة'}</Button>
            {!language && <Button onClick={() => onAdd('option')}>إنشاء خيار</Button>}
          </div>
        </div>
        <div className={styles.method}>
          <h4><CodeOutlined aria-hidden />تحرير المصدر</h4>
          <p>عرض الملف كاملًا أو تحريره، مناسب للصق الإعدادات وتعديل المحتوى دفعة واحدة.</p>
          <div className={styles.actions}>
            <Button icon={<CodeOutlined aria-hidden />} onClick={() => store.getState().mode(tab.path, 'source')}>تحرير المصدر</Button>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
