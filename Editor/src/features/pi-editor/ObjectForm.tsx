import { Button, Form, Select, Typography } from 'antd';
import { usePiEditorStore as store } from './store';
import { valueAt, readJson } from './json';
import { BoolField, ChoiceField, JsonField, NumberField, ReferenceField, TextField } from './Fields';
import type { PiTab } from './types';
import { PiSortableList } from './PiSortableList';
import { FormSection } from './FormSection';
import { ImportEditor } from './ImportEditor';
import { usePiFieldHelp } from './PiFieldHelp';
import styles from './PiForm.module.less';
import { PlusOutlined } from '@ant-design/icons';
import { useLocalFileStore } from '@/stores/project/localFileStore';

function OverrideField({ tab, pointer }: { tab: PiTab; pointer: string }) {
  return <JsonField key={pointer} tab={tab} pointer={pointer} label="محتوى تجاوز Pipeline" />;
}
function ChildrenEditor({ tab, pointer, kind }: { tab: PiTab; pointer: string; kind: 'cases' | 'inputs' | 'hotkeys' }) {
  const raw = valueAt(tab.content, pointer);
  const items = Array.isArray(raw) ? raw as Record<string, unknown>[] : [];
  return <div className={styles.childrenEditor}><Typography.Title level={5}>{kind === 'cases' ? '分支' : kind === 'inputs' ? '输入字段' : '快捷键字段'}</Typography.Title>
    <PiSortableList tab={tab} pointer={pointer} items={items} itemKey={item => String(item.name ?? '')} itemLabel={item => String(item.label ?? item.name ?? '未命名字段')}
      rowClassName={styles.childRow} label={kind === 'cases' ? '分支顺序' : kind === 'inputs' ? '输入字段顺序' : '快捷键字段顺序'} renderItem={(item, index, handle) => {
      const p = `${pointer}/${index}`;
      return <details className={styles.disclosure}><summary>{handle}<span className={styles.order}>{String(index + 1).padStart(2, '0')}</span>{String(item.label ?? item.name ?? index + 1)}</summary><div className={styles.disclosureBody}>
        <TextField tab={tab} pointer={p + '/name'} label="المعرّف" />
        <TextField tab={tab} pointer={p + '/label'} label="اسم العرض" />
        <TextField tab={tab} pointer={p + '/description'} label="الوصف" multiline />
        {kind === 'cases' ? <><ReferenceField tab={tab} pointer={p + '/option'} kind="option" label="الخيار الفرعي" /><OverrideField tab={tab} pointer={p + '/pipeline_override'} /></> : <>
          {!item.password && <TextField tab={tab} pointer={p + '/default'} label="القيمة الافتراضية" />}
          {kind === 'inputs' && <><ChoiceField tab={tab} pointer={p + '/input_type'} label="عنصر الإدخال" options={['text', 'file', 'directory']} /><ChoiceField tab={tab} pointer={p + '/pipeline_type'} label="نوع البيانات" options={['string', 'int', 'bool']} /><TextField tab={tab} pointer={p + '/verify'} label="تعبير التحقق" regex /><TextField tab={tab} pointer={p + '/pattern_msg'} label="رسالة التحقق" /><BoolField tab={tab} pointer={p + '/password'} label="إدخال كلمة مرور" /></>}
        </>}
        <Button danger onClick={() => store.getState().patch(tab.path, p, undefined)}>حذف</Button>
      </div></details>;
    }} />
    <Button type="dashed" block icon={<PlusOutlined />} onClick={() => store.getState().patch(tab.path, `${pointer}/${items.length}`, { name: `新${kind === 'cases' ? '分支' : '字段'}${items.length + 1}` })}>添加{kind === 'cases' ? '分支' : '字段'}</Button>
  </div>;
}
export function ObjectForm({ tab }: { tab: PiTab }) {
  const pointer = tab.selected;
  const entryHelp = usePiFieldHelp(tab, pointer + '/entry', 'مدخل Pipeline');
  const kind = pointer.split('/')[1] ?? '';
  const raw = valueAt(tab.content, pointer);
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
  const files = useLocalFileStore(s => s.files);
  const nodes = files.flatMap(f => f.nodes.map(n => n.label));
  if (tab.kind === 'language') return <Form className={styles.formLayout} layout="vertical"><FormSection title="نصوص الترجمة"><TextField tab={tab} pointer={pointer} label="محتوى الترجمة" multiline /></FormSection></Form>;
  const text = (name: string, label: string, multiline = false) => <TextField key={name} tab={tab} pointer={pointer + '/' + name} label={label} multiline={multiline} />;
  const reference = (name: string, label: string, refKind = name) => <ReferenceField key={name} tab={tab} pointer={pointer + '/' + name} kind={refKind} label={label} />;
  return <Form className={styles.formLayout} layout="vertical" component="div">
    {!pointer ? <>
      <FormSection title="المعلومات الأساسية" description="معرّف المشروع والإصدار ونصوص العرض في الواجهة.">
        <div className={styles.fieldGrid}>{text('name', 'المعرّف')}{text('version', 'الإصدار')}</div>
        <div className={styles.fieldGrid}>{text('label', 'اسم العرض')}{text('title', 'عنوان النافذة')}</div>
        {text('description', '说明', true)}
        {text('icon', '图标')}
      </FormSection>
      <FormSection title="وصف المشروع" description="المستودع وبيانات التواصل والوصف المعروض للمستخدمين.">
        <div className={styles.fieldGrid}>{text('github', '仓库地址')}{text('contact', '联系方式')}</div>
        {text('license', '许可证')}
        {Array.isArray(value.welcome) ? <JsonField tab={tab} pointer="/welcome" label="رسالة الترحيب" /> : text('welcome', 'رسالة الترحيب', true)}
      </FormSection>
      <FormSection title="الخيارات العامة">{reference('global_option', 'الخيارات المرتبطة', 'option')}</FormSection>
      <ImportEditor tab={tab} />
      <FormSection title="اللغات والتوسعات">
        <JsonField tab={tab} pointer="/languages" label="ملفات اللغة" />
        <details className={styles.disclosure}><summary>إعدادات متقدمة</summary><div className={styles.disclosureBody}>
          <NumberField tab={tab} pointer="/interface_version" label="إصدار البروتوكول" />
          <JsonField tab={tab} pointer="/agent" label="إعدادات Agent" />
        </div></details>
      </FormSection>
    </> : <>
      <FormSection title="المعلومات الأساسية">
      {kind !== 'option' && <TextField tab={tab} pointer={pointer + '/name'} label="المعرّف (استخدم إعادة التسمية بالأعلى لمزامنة المراجع)" disabled />}
        {text('label', 'اسم العرض')}{text('description', 'الوصف', true)}{text('icon', 'الأيقونة')}
      </FormSection>
      {kind === 'task' && <FormSection title="إعدادات المهمة" description="حدد مدخل التشغيل ونطاق الاستخدام والخيارات المرتبطة.">
        <Form.Item className={styles.field} label={entryHelp.label}><Select aria-label="مدخل Pipeline" aria-describedby={entryHelp.descriptionId} mode="tags" showSearch style={{ width: '100%' }} value={typeof value.entry === 'string' ? [value.entry] : []} options={[...new Set(nodes)].map(value => ({ value, label: value }))} onChange={values => store.getState().patch(tab.path, pointer + '/entry', values.at(-1) ?? '')} /></Form.Item>
        <BoolField tab={tab} pointer={pointer + '/default_check'} label="محدد افتراضيًا" />
        {reference('group', '所属分组')}<div className={styles.fieldGrid}>{reference('controller', '适用控制器')}{reference('resource', '适用资源')}</div>{reference('option', '任务选项')}
        <OverrideField tab={tab} pointer={pointer + '/pipeline_override'} />
      </FormSection>}
      {kind === 'option' && <FormSection title="إعدادات الخيار" description="حدد نوع التفاعل والقيمة الافتراضية والفروع المتداخلة.">
        <ChoiceField tab={tab} pointer={pointer + '/type'} label="نوع الخيار" options={['select', 'switch', 'checkbox', 'input', 'hotkey']} />
        <div className={styles.fieldGrid}>{reference('controller', '适用控制器')}{reference('resource', '适用资源')}</div>
        {['select', 'switch', 'checkbox'].includes(String(value.type ?? 'select')) && <><ChoiceField tab={tab} pointer={pointer + '/default_case'} label="الفرع الافتراضي" options={(Array.isArray(value.cases) ? value.cases as Record<string, unknown>[] : []).map(c => String(c.name))} multiple={value.type === 'checkbox'} /><ChildrenEditor tab={tab} pointer={pointer + '/cases'} kind="cases" /></>}
        {value.type === 'checkbox' && <><NumberField tab={tab} pointer={pointer + '/min_count'} label="أقل عدد للاختيار" /><NumberField tab={tab} pointer={pointer + '/max_count'} label="أكثر عدد للاختيار" /></>}
        {(value.type === 'input' || value.type === 'hotkey') && <><ChildrenEditor tab={tab} pointer={pointer + (value.type === 'input' ? '/inputs' : '/hotkeys')} kind={value.type === 'input' ? 'inputs' : 'hotkeys'} /><OverrideField tab={tab} pointer={pointer + '/pipeline_override'} /></>}
      </FormSection>}
      {kind === 'controller' && <FormSection title="إعدادات المتحكم"><ChoiceField tab={tab} pointer={pointer + '/type'} label="نوع المتحكم" options={['Adb', 'IOS', 'Win32', 'MacOS', 'PlayCover', 'Gamepad', 'Linux']} />{reference('option', 'خيارات المتحكم')}<NumberField tab={tab} pointer={pointer + '/display_short_side'} label="دقة الضلع القصير" /><JsonField tab={tab} pointer={pointer + '/attach_resource_path'} label="مسارات الموارد الملحقة" /><JsonField tab={tab} pointer={pointer + '/' + String(value.type ?? 'adb').toLowerCase()} label="معاملات المتحكم" /></FormSection>}
      {kind === 'resource' && <FormSection title="إعدادات المورد"><JsonField tab={tab} pointer={pointer + '/path'} label="مسارات الموارد (حسب ترتيب التحميل)" />{reference('controller', 'المتحكمات المناسبة')}{reference('option', 'خيارات المورد')}</FormSection>}
      {kind === 'group' && <FormSection title="إعدادات المجموعة"><BoolField tab={tab} pointer={pointer + '/default_expand'} label="موسّع افتراضيًا" /></FormSection>}
      {kind === 'preset' && <FormSection title="إعدادات الإعداد المسبق">{reference('controller', 'المتحكمات المناسبة')}<JsonField tab={tab} pointer={pointer + '/task'} label="إعداد المهام" /><JsonField tab={tab} pointer={pointer + '/pretask'} label="إعداد ما قبل المهمة" /></FormSection>}
      <details className={styles.disclosure}><summary>مصدر العنصر الحالي · حقول أخرى</summary><div className={styles.disclosureBody}><JsonField key={pointer} tab={tab} pointer={pointer} label="مصدر العنصر" /></div></details>
    </>}
    {!pointer && tab.kind === 'fragment' && <Typography.Text type="secondary">لم يتم اختيار مهمة أو خيار في هذا الملف. أنشئ عنصرًا من الجهة اليسرى أو اخترْ عنصرًا.</Typography.Text>}
    {readJson(tab.content).error && <Typography.Text type="danger">يرجى إصلاح الصيغة في عرض المصدر.</Typography.Text>}
  </Form>;
}
