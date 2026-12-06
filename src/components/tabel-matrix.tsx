'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TabelRow } from '@/lib/dal';
import { setOtmetkaAction } from '@/app/actions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TabelMatrixProps {
  tabelId: number;
  rows: TabelRow[];
  startDate: string;
  endDate: string;
  status: string;
  codes: { id: number; code: string; name: string }[];
}


export function TabelMatrix({ tabelId, rows, startDate, endDate, status, codes }: TabelMatrixProps) {
  const router = useRouter();

  // Compute number of days in the month (e.g. 28, 30, 31)
  const startDay = new Date(startDate).getDate() || 1;
  const endDay = new Date(endDate).getDate() || 30;
  const totalDays = endDay - startDay + 1;
  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1);

  // Edit Cell Modal State
  const [editingCell, setEditingCell] = useState<{
    tabelNomer: number;
    fio: string;
    day: number;
    date: string;
    code: string;
    hours: number;
  } | null>(null);

  const [selectedCode, setSelectedCode] = useState<string>('Я');
  const [selectedHours, setSelectedHours] = useState<string>('8');
  const [reason, setReason] = useState<string>('Корректировка табеля');
  const [saving, setSaving] = useState(false);

  const isReadOnly = status !== 'Формируется';

  const handleCellClick = (row: TabelRow, day: number) => {
    if (isReadOnly) {
      toast.info(`Табель в статусе «${status}». Редактирование отметок заблокировано.`);
      return;
    }

    const dayKey = `d${day}` as keyof TabelRow;
    const currentCode = (row[dayKey] as string) || '';
    
    // Construct exact date YYYY-MM-DD
    const baseDate = new Date(startDate);
    baseDate.setDate(day);

    function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
    const dateStr = formatLocalDate(baseDate)

    setSelectedCode(currentCode || 'Я');
    setSelectedHours(currentCode === 'Я' ? '8' : currentCode === 'В' ? '0' : '8');
    setReason('Корректировка отметки');

    setEditingCell({
      tabelNomer: row.tabel_nomer,
      fio: row.fio,
      day,
      date: dateStr,
      code: currentCode,
      hours: currentCode === 'Я' ? 8 : 0,
    });
  };

  const handleSaveOtmetka = async () => {
    if (!editingCell) return;

    setSaving(true);
    try {
      const hoursNum = selectedCode === 'В' ? 0 : Number(selectedHours) || 0;
      const res = await setOtmetkaAction({
        tabelId,
        tabelNomer: editingCell.tabelNomer,
        date: editingCell.date,
        code: selectedCode,
        hours: hoursNum,
        prichina: reason,
      });

      if (res.success) {
        toast.success(res.message);
        setEditingCell(null);
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка при сохранении');
      }
    } catch (err: any) {
      toast.error(err.message || 'Ошибка');
    } finally {
      setSaving(false);
    }
  };

  const getCellColor = (code: string) => {
    switch (code) {
      case 'Я':
        return 'bg-emerald-50 text-emerald-800 font-semibold hover:bg-emerald-100';
      case 'В':
        return 'bg-slate-100 text-slate-400 font-normal';
      case 'Б':
        return 'bg-amber-100 text-amber-900 font-bold border border-amber-300 hover:bg-amber-200';
      case 'ОТ':
        return 'bg-purple-100 text-purple-900 font-bold border border-purple-300 hover:bg-purple-200';
      case 'ПР':
        return 'bg-rose-200 text-rose-900 font-extrabold border border-rose-400 hover:bg-rose-300';
      case 'К':
        return 'bg-sky-100 text-sky-900 font-medium hover:bg-sky-200';
      default:
        return 'bg-white hover:bg-slate-50 text-slate-800';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 text-xs text-slate-600 print:hidden">
        <span className="font-semibold text-slate-700">Обозначения:</span>
        <span className="inline-flex items-center gap-1"><span className="w-3.5 h-3.5 rounded bg-emerald-100 border border-emerald-300 inline-block"></span> Я — Явка</span>
        <span className="inline-flex items-center gap-1"><span className="w-3.5 h-3.5 rounded bg-slate-200 inline-block"></span> В — Выходной</span>
        <span className="inline-flex items-center gap-1"><span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-300 inline-block"></span> Б — Больничный</span>
        <span className="inline-flex items-center gap-1"><span className="w-3.5 h-3.5 rounded bg-purple-100 border border-purple-300 inline-block"></span> ОТ — Отпуск</span>
        <span className="inline-flex items-center gap-1"><span className="w-3.5 h-3.5 rounded bg-sky-100 border border-sky-300 inline-block"></span> К — Командировка</span>
        <span className="inline-flex items-center gap-1"><span className="w-3.5 h-3.5 rounded bg-rose-200 border border-rose-400 inline-block"></span> ПР — Прогул</span>
      </div>

      {/* Grid Container with horizontal scroll */}
      <div className="relative overflow-x-auto max-w-full">
        <table className="w-full text-xs text-center border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-slate-300">
              <th className="sticky left-0 z-20 bg-slate-100 px-3 py-2 text-left font-semibold border-r border-slate-300 w-12 min-w-12">№ таб.</th>
              <th className="sticky left-12 z-20 bg-slate-100 px-3 py-2 text-left font-semibold border-r border-slate-300 w-52 min-w-52.5">ФИО сотрудника</th>
              <th className="px-2 py-2 font-semibold border-r border-slate-300 w-12 min-w-11">Оплата</th>

              {/* Days Columns */}
              {daysArray.map((day) => (
                <th key={day} className="px-1 py-1.5 font-semibold border-r border-slate-200 w-8 min-w-8">
                  {day}
                </th>
              ))}

              <th className="px-2 py-2 font-semibold border-l border-slate-300 bg-slate-100 w-16 min-w-15">Дней</th>
              <th className="px-2 py-2 font-semibold border-l border-slate-300 bg-slate-100 w-16 min-w-15">Часов</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((row) => (
              <tr key={row.tabel_nomer} className="hover:bg-slate-50/50 transition-colors">
                <td className="sticky left-0 z-10 bg-white px-3 py-2 text-left font-mono text-slate-600 border-r border-slate-300">
                  {row.tabel_nomer}
                </td>
                <td className="sticky left-12 z-10 bg-white px-3 py-2 text-left font-medium text-slate-900 border-r border-slate-300 truncate max-w-52.5" title={row.fio}>
                  {row.fio}
                </td>
                <td className="px-1 py-2 text-slate-500 border-r border-slate-200">
                  {row.kod_vida_oplati}
                </td>

                {/* Day cells */}
                {daysArray.map((day) => {
                  const dayKey = `d${day}` as keyof TabelRow;
                  const codeVal = (row[dayKey] as string) || '';
                  return (
                    <td
                      key={day}
                      onClick={() => handleCellClick(row, day)}
                      className={cn(
                        "px-0.5 py-1.5 border-r border-slate-200 transition-colors select-none",
                        !isReadOnly && "cursor-pointer",
                        getCellColor(codeVal)
                      )}
                      title={`День ${day}: ${codeVal || 'Пусто'} (кликните для изменения)`}
                    >
                      {codeVal || '-'}
                    </td>
                  );
                })}

                <td className="px-2 py-2 font-bold text-slate-800 border-l border-slate-300 bg-slate-50/50">
                  {row.worked_days}
                </td>
                <td className="px-2 py-2 font-bold text-blue-700 border-l border-slate-300 bg-slate-50/50">
                  {row.worked_hours}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Otmetka Dialog */}
      <Dialog open={!!editingCell} onOpenChange={(open) => !open && setEditingCell(null)}>
        <DialogContent className="sm:max-w-100">
          <DialogHeader>
            <DialogTitle>Отметка в табеле</DialogTitle>
            <DialogDescription>
              {editingCell?.fio} • {editingCell?.date} (День {editingCell?.day})
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-3">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Код явки / неявки</label>
              <Select value={selectedCode} onValueChange={(val) => {
                setSelectedCode(val);
                if (val === 'В') setSelectedHours('0');
                else if (val === 'Я' && selectedHours === '0') setSelectedHours('8');
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите код..." />
                </SelectTrigger>
                <SelectContent>
                  {codes.map((c) => (
                    <SelectItem key={c.id} value={c.code}>
                      <span className="font-bold mr-2">{c.code}</span> — {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedCode !== 'В' && (
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-700">Отработано часов</label>
                <Input
                  type="number"
                  min="0"
                  max="24"
                  value={selectedHours}
                  onChange={(e) => setSelectedHours(e.target.value)}
                />
              </div>
            )}

            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Основание / Причина правки</label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Например: Больничный лист №123"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCell(null)} disabled={saving}>
              Отмена
            </Button>
            <Button onClick={handleSaveOtmetka} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
