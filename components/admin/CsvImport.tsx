import { importStockCsv } from '@/app/admin/actions';
import { ActionForm, Submit } from './forms';

export function CsvImport() {
  return (
    <ActionForm action={importStockCsv} resetOnOk className="space-y-3">
      <p className="text-[0.98rem] text-ink-soft">Вивантаження з BAS/1С або Excel: перший рядок — заголовки <code className="font-semibold text-graphite">sku</code> та <code className="font-semibold text-graphite">stock</code> і/або <code className="font-semibold text-graphite">price</code> (також розуміємо «артикул», «залишок», «ціна»). Роздільник «;» або «,». Залишок — за артикулом варіанта (TS-RAC-1005-L2), ціна — за артикулом товару (TS-RAC-1005).</p>
      <label className="block"><span className="sr-only">CSV-файл</span><input type="file" name="file" accept=".csv,text/csv" required className="block w-full rounded-[0.6rem] border border-dashed border-line bg-milk p-4 file:mr-4 file:rounded-[0.5rem] file:border-0 file:bg-graphite file:px-4 file:py-2 file:font-semibold file:text-milk" /></label>
      <Submit className="btn btn-dark">Імпортувати</Submit>
    </ActionForm>
  );
}
