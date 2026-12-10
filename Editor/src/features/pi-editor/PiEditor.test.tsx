import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
vi.mock('@/services/server', () => ({ interfaceProtocol: { requestEditor: vi.fn() }, localServer: { getAddress: () => 'test' } }));
vi.mock('@/components/json/MfwJsonEditor', () => ({ MfwJsonEditor: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <textarea aria-label="PI 源码" value={value} onChange={e => onChange(e.target.value)} /> }));
import { PiEditor } from './PiEditor';
import { usePiEditorStore as store } from './store';
import { useWorkspaceStore } from '@/stores/ui/workspaceStore';
function mockListGeometry() {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const list = this.closest('[role="list"]');
      const index = list ? Array.from(list.children).indexOf(this) : 0;
      return new DOMRect(0, Math.max(index, 0) * 50, 200, 40);
    });
}
async function dragDown(label: string, cancel = false) {
  const handle = screen.getByRole('button', { name: 'سحب للترتيب ' + label });
  handle.focus();
  fireEvent.keyDown(handle, { code: 'Space' });
  await waitFor(() => expect(handle).toHaveAttribute('aria-pressed', 'true'));
  fireEvent.keyDown(document, { code: 'ArrowDown' });
  await waitFor(() => expect(screen.getByText('الموضع المستهدف 2.')).toBeInTheDocument());
  fireEvent.keyDown(document, { code: cancel ? 'Escape' : 'Space' });
  await waitFor(() => expect(handle).not.toHaveAttribute('aria-pressed', 'true'));
}
const path = '/project/tasks/a.json';
beforeEach(() => {
  const content = '{\n// keep\n"task":[{"name":"A","entry":"Start","label":"$label"}],"option":{}}';
  store.setState({ tabs: [{ path, relativePath: 'tasks/a.json', kind: 'fragment', content, base: content, version: 'v1', imported: true, selected: '/task/0', mode: 'form', undo: [], redo: [], group: [path] }], error: undefined, busy: false, revision: 0, project: { entryPath: '/project/interface.json', documents: [], definitions: [], references: [], diagnostics: [] } });
  useWorkspaceStore.getState().showPi(path);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('PI structured editor', () => {
  it('shows ordered welcome announcements without replacing them during other form edits', () => {
    const welcome = ['$notice', 'announcements/update.md', '# 最新公告'];
    const content = JSON.stringify({ interface_version: 2, name: 'demo', welcome });
    store.setState(state => ({ tabs: [{ ...state.tabs[0], kind: 'entry', selected: '', content, base: content }] }));
    render(<PiEditor />);
    const preview = screen.getByLabelText('رسالة الترحيب');
    expect(JSON.parse(preview.textContent ?? '')).toEqual(welcome);
    expect(screen.queryByRole('textbox', { name: 'رسالة الترحيب' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('المعرّف'), { target: { value: 'updated' } });
    expect(JSON.parse(store.getState().tabs[0].content).welcome).toEqual(welcome);
  });
  it('keeps the selected object form mounted when its sidebar position changes', async () => {
    mockListGeometry();
    const content = JSON.stringify({ task: [{ name: 'A', label: 'Task A' }, { name: 'B', label: 'Task B' }] });
    store.setState(state => ({ tabs: [{ ...state.tabs[0], content, base: content }] }));
    render(<PiEditor />);
    const input = screen.getByLabelText('اسم العرض');
    const disclosure = screen.getByText('مصدر العنصر الحالي · حقول أخرى').closest('details')!;
    disclosure.open = true;
    await dragDown('A');
    expect(store.getState().tabs[0].selected).toBe('/task/1');
    expect(screen.getByLabelText('اسم العرض')).toBe(input);
    expect(disclosure).toBeInTheDocument();
    expect(disclosure).toHaveAttribute('open');
    fireEvent.change(input, { target: { value: 'Updated A' } });
    expect(JSON.parse(store.getState().tabs[0].content).task.map((task: { label: string }) => task.label)).toEqual(['Task B', 'Updated A']);
  });
  it.each([['select', 'cases'], ['input', 'inputs'], ['hotkey', 'hotkeys']])('keeps %s fields expanded and focused while editing their identifier', { timeout: 30000 }, (type, field) => {
    const content = JSON.stringify({ option: { X: { type, [field]: [{ name: 'first' }, { name: 'second' }] } } });
    store.setState(state => ({ tabs: [{ ...state.tabs[0], selected: '/option/X', content, base: content }] }));
    render(<PiEditor />);
    const input = screen.getAllByRole('textbox', { name: 'المعرّف', hidden: true })[0];
    const disclosure = input.closest('details')!;
    disclosure.open = true;
    act(() => input.focus());
    for (const value of ['f', '', 'second', 'renamed']) {
      fireEvent.change(input, { target: { value } });
      expect(disclosure).toHaveAttribute('open');
      expect(input).toBeInTheDocument();
      expect(input).toHaveFocus();
      expect(input).toHaveValue(value);
      expect(JSON.parse(store.getState().tabs[0].content).option.X[field][0].name ?? '').toBe(value);
    }
    const remaining = screen.getAllByRole('textbox', { name: 'المعرّف', hidden: true })[1];
    const remainingDisclosure = remaining.closest('details')!;
    remainingDisclosure.open = true;
    fireEvent.click(within(disclosure).getByRole('button', { name: /حذف/, hidden: true }));
    expect(remaining).toBeInTheDocument();
    expect(remainingDisclosure).toHaveAttribute('open');
    fireEvent.change(remaining, { target: { value: 'remaining' } });
    expect(JSON.parse(store.getState().tabs[0].content).option.X[field]).toEqual([{ name: 'remaining' }]);
  });
  it.each(['task', 'controller', 'resource', 'group', 'preset', 'setting', 'pretask'])('keeps %s text fields mounted during edits', kind => {
    const content = JSON.stringify({ [kind]: [{ name: 'A', label: 'Label' }] });
    store.setState(state => ({ tabs: [{ ...state.tabs[0], selected: `/${kind}/0`, content, base: content }] }));
    render(<PiEditor />);
    const disclosure = screen.getByText('مصدر العنصر الحالي · حقول أخرى').closest('details')!;
    disclosure.open = true;
    const input = screen.getByLabelText('اسم العرض');
    act(() => input.focus());
    fireEvent.change(input, { target: { value: 'Edited' } });
    expect(screen.getByLabelText('اسم العرض')).toBe(input);
    expect(input).toHaveFocus();
    expect(disclosure).toHaveAttribute('open');
  });
  it('keeps entry disclosures open while editing project fields', () => {
    const content = '{"name":"demo","interface_version":2}';
    store.setState(state => ({ tabs: [{ ...state.tabs[0], kind: 'entry', selected: '', content, base: content }] }));
    render(<PiEditor />);
    const disclosures = ['إعدادات متقدمة', 'تحرير قائمة مسارات الاستيراد'].map(label => screen.getByText(label).closest('details')!);
    disclosures.forEach(disclosure => { disclosure.open = true; });
    const input = screen.getByLabelText('المعرّف');
    act(() => input.focus());
    fireEvent.change(input, { target: { value: 'changed' } });
    expect(screen.getByLabelText('المعرّف')).toBe(input);
    expect(input).toHaveFocus();
    disclosures.forEach(disclosure => expect(disclosure).toHaveAttribute('open'));
  });
  it('keeps translation input focused while editing and clears it when selecting another key', () => {
    const content = '{"first":"First","second":"Second"}';
    store.setState(state => ({ tabs: [{ ...state.tabs[0], kind: 'language', selected: '/first', content, base: content }] }));
    render(<PiEditor />);
    const input = screen.getByLabelText('محتوى الترجمة');
    act(() => input.focus());
    fireEvent.change(input, { target: { value: 'Updated' } });
    expect(screen.getByLabelText('محتوى الترجمة')).toBe(input);
    expect(input).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'second', exact: true }));
    expect(screen.getByLabelText('محتوى الترجمة')).toHaveValue('Second');
    expect(screen.getByLabelText('محتوى الترجمة')).not.toBe(input);
  });
  it('shows field help on label hover or focus without expanding the form or changing the draft', { timeout: 30000 }, async () => {
    const before = store.getState().tabs[0].content;
    render(<PiEditor />);
    expect(screen.getByRole('combobox', { name: 'مدخل Pipeline' })).toHaveAccessibleDescription(/اسم عقدة بداية Pipeline/);
    expect(screen.getByRole('switch', { name: 'محدد افتراضيًا' })).toHaveAccessibleDescription(/والافتراضي false/);
    expect(screen.getByLabelText('محتوى تجاوز Pipeline')).toHaveAccessibleDescription(/يمكن تجاوز عدة عقد/);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.queryByText('Start', { selector: 'pre' })).not.toBeInTheDocument();
    const label = screen.getByText('مدخل Pipeline', { selector: 'strong' });
    fireEvent.mouseEnter(label);
    const popup = await screen.findByRole('tooltip');
    expect(within(popup).getByText(/اسم عقدة بداية Pipeline/)).toBeInTheDocument();
    expect(within(popup).getByText('Start', { selector: 'pre' })).toBeInTheDocument();
    fireEvent.mouseLeave(label);
    // happy-dom relies on Ant Design's 1s motion deadline after the hover delay.
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument(), { timeout: 2500 });
    fireEvent.focus(label);
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(store.getState().tabs[0].content).toBe(before);
    expect(store.getState().tabs[0].undo).toHaveLength(0);
  });
  it('edits raw labels and retains comments without replacing translation references', () => {
    render(<PiEditor />);
    expect(screen.getByLabelText('اسم العرض')).toHaveValue('$label');
    fireEvent.change(screen.getByLabelText('اسم العرض'), { target: { value: '$new_label' } });
    expect(store.getState().tabs[0].content).toContain('// keep'); expect(store.getState().tabs[0].content).toContain('$new_label');
    fireEvent.click(screen.getByRole('button', { name: /تراجع/ })); expect(screen.getByLabelText('اسم العرض')).toHaveValue('$label');
  });
  it('reorders imports with the keyboard drag handle and restores the original draft with undo', { timeout: 30000 }, async () => {
    mockListGeometry();
    const content = '{\n// import order\n"name":"demo","import":["tasks/a.json","tasks/b.json"]}';
    store.setState(state => ({ tabs: [{ ...state.tabs[0], kind: 'entry', selected: '', content, base: content }] }));
    render(<PiEditor />);
    await dragDown('tasks/a.json');
    await waitFor(() => expect(store.getState().tabs[0].undo).toHaveLength(1));
    const draft = store.getState().tabs[0].content;
    expect(draft).toContain('// import order');
    expect(draft.indexOf('tasks/b.json')).toBeLessThan(draft.indexOf('tasks/a.json'));
    fireEvent.click(screen.getByRole('button', { name: /تراجع/ }));
    expect(store.getState().tabs[0].content).toBe(content);
  });
  it.each([['select', 'cases'], ['input', 'inputs'], ['hotkey', 'hotkeys']])('reorders %s fields without changing their values', { timeout: 30000 }, async (type, field) => {
    mockListGeometry();
    const content = JSON.stringify({ option: { X: { type, [field]: [{ name: 'first', description: 'keep first' }, { name: 'second', description: 'keep second' }] } } });
    store.setState(state => ({ tabs: [{ ...state.tabs[0], selected: '/option/X', content, base: content }] }));
    render(<PiEditor />);
    const disclosure = screen.getByRole('button', { name: 'سحب للترتيب first' }).closest('details')!;
    disclosure.open = true;
    await dragDown('first');
    expect(screen.getByRole('button', { name: 'سحب للترتيب first' }).closest('details')).toBe(disclosure);
    expect(disclosure).toHaveAttribute('open');
    const items = JSON.parse(store.getState().tabs[0].content).option.X[field];
    expect(items.map((item: { name: string }) => item.name)).toEqual(['second', 'first']);
    expect(items[1].description).toBe('keep first');
    expect(store.getState().tabs[0].selected).toBe('/option/X');
  });
  it('cancels a sidebar drag without changing the draft and disables sorting during search', { timeout: 30000 }, async () => {
    mockListGeometry();
    const content = JSON.stringify({ task: [{ name: 'A' }, { name: 'B' }] });
    store.setState(state => ({ tabs: [{ ...state.tabs[0], content, base: content }] }));
    render(<PiEditor />);
    await dragDown('A', true);
    expect(store.getState().tabs[0].content).toBe(content);
    expect(store.getState().tabs[0].undo).toHaveLength(0);
    fireEvent.change(screen.getByLabelText('البحث في عناصر هذا الملف'), { target: { value: 'A' } });
    expect(screen.getByRole('button', { name: 'سحب للترتيب A' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('البحث في عناصر هذا الملف'), { target: { value: '' } });
    await dragDown('A');
    expect(store.getState().tabs[0].selected).toBe('/task/1');
    expect(screen.getByRole('button', { name: 'A', exact: true })).toHaveAttribute('aria-current', 'page');
  });
  it('filters grouped navigation and returns from source to the selected object without losing drafts', () => {
    render(<PiEditor />);
    fireEvent.change(screen.getByLabelText('اسم العرض'), { target: { value: '草稿名称' } });
    fireEvent.click(screen.getByRole('radio', { name: 'المصدر' }));
    fireEvent.change(screen.getByLabelText('البحث في عناصر هذا الملف'), { target: { value: 'missing' } });
    expect(screen.getByText('لم يتم العثور على عنصر مطابق')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'A' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('البحث في عناصر هذا الملف'), { target: { value: 'A' } });
    fireEvent.click(screen.getByRole('button', { name: 'A' }));
    expect(screen.getByRole('radio', { name: 'منظّم' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'A' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('اسم العرض')).toHaveValue('草稿名称');
    expect(screen.getByRole('button', { name: 'إنشاء مهمة' })).toBeInTheDocument();
  });
  it('keeps invalid source, reports location, disables form, and allows repair', () => {
    render(<PiEditor />);
    fireEvent.click(screen.getByRole('radio', { name: 'المصدر' }));
    fireEvent.change(screen.getByLabelText('PI 源码'), { target: { value: '{broken' } });
    expect(store.getState().tabs[0].content).toBe('{broken'); expect(screen.getByRole('radio', { name: 'منظّم' })).toBeDisabled();
    expect(screen.getByText(/السطر 1/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('PI 源码'), { target: { value: '{"task":[]}' } });
    expect(screen.getByRole('radio', { name: 'منظّم' })).not.toBeDisabled();
  });
});
