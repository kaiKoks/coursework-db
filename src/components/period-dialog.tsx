'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CalendarPlus, Loader2 } from 'lucide-react';
import { createPeriodUchetaAction } from '@/app/actions';

const MONTHS = [
  { value: '01', label: 'Январь' },
  { value: '02', label: 'Февраль' },
  { value: '03', label: 'Март' },
  { value: '04', label: 'Апрель' },
  { value: '05', label: 'Май' },
  { value: '06', label: 'Июнь' },
  { value: '07', label: 'Июль' },
  { value: '08', label: 'Август' },
  { value: '09', label: 'Сентябрь' },
  { value: '10', label: 'Октябрь' },
  { value: '11', label: 'Ноябрь' },
  { value: '12', label: 'Декабрь' },
];

function getMonthBounds(year: number, monthStr: string) {
  const month = Number(monthStr);
  const lastDay = new Date(year, month, 0).getDate();
  const monthLabel = MONTHS.find((m) => m.value === monthStr)?.label || monthStr;
  return {
    label: `${monthLabel} ${year}`,
    start: `${year}-${monthStr}-01`,
    end: `${year}-${monthStr}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function AddPeriodDialog({
  statuses,
}: {
  statuses?: { PK_status_period: number; name_status_period: string }[];
}) {
  const router = useRouter();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  const initialBounds = getMonthBounds(currentYear, currentMonth);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [year, setYear] = useState(String(currentYear));
  const [month, setMonth] = useState(currentMonth);
  const [monthAndYear, setMonthAndYear] = useState(initialBounds.label);
  const [dateStartPeriod, setDateStartPeriod] = useState(initialBounds.start);
  const [dateEndPeriod, setDateEndPeriod] = useState(initialBounds.end);
  const [statusId, setStatusId] = useState(
    statuses?.find((s) => s.name_status_period === 'Открыт')?.PK_status_period
      ? String(statuses.find((s) => s.name_status_period === 'Открыт')!.PK_status_period)
      : ''
  );

  const handleMonthYearChange = (newYear: string, newMonth: string) => {
    setYear(newYear);
    setMonth(newMonth);
    const y = Number(newYear);
    if (y >= 2000 && y <= 2100) {
      const bounds = getMonthBounds(y, newMonth);
      setMonthAndYear(bounds.label);
      setDateStartPeriod(bounds.start);
      setDateEndPeriod(bounds.end);
    }
  };

  const handleCreate = async () => {
    if (!dateStartPeriod || !dateEndPeriod || !monthAndYear.trim()) {
      toast.error('Заполните наименование и границы периода');
      return;
    }

    setLoading(true);
    try {
      const res = await createPeriodUchetaAction({
        monthAndYear,
        dateStartPeriod,
        dateEndPeriod,
        statusId: statusId ? Number(statusId) : undefined,
      });

      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка при создании периода');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Непредвиденная ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white">
          <CalendarPlus className="h-4 w-4" />
          <span>Добавить период учёта</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-110">
        <DialogHeader>
          <DialogTitle>Новый период учёта</DialogTitle>
          <DialogDescription>
            Выберите месяц и год для автоматического заполнения наименования и дат периода.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-2 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Месяц</label>
              <Select
                value={month}
                onValueChange={(val) => handleMonthYearChange(year, val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Год</label>
              <Input
                type="number"
                min={2020}
                max={2035}
                value={year}
                onChange={(e) => handleMonthYearChange(e.target.value, month)}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <label className="font-medium text-slate-700">Наименование периода *</label>
            <Input
              value={monthAndYear}
              onChange={(e) => setMonthAndYear(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Дата начала *</label>
              <Input
                type="date"
                value={dateStartPeriod}
                onChange={(e) => setDateStartPeriod(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Дата окончания *</label>
              <Input
                type="date"
                value={dateEndPeriod}
                onChange={(e) => setDateEndPeriod(e.target.value)}
              />
            </div>
          </div>

          {statuses && statuses.length > 0 && (
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Начальный статус</label>
              <Select value={statusId} onValueChange={setStatusId}>
                <SelectTrigger>
                  <SelectValue placeholder="Открыт" />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s.PK_status_period} value={String(s.PK_status_period)}>
                      {s.name_status_period}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Отмена
          </Button>
          <Button
            onClick={handleCreate}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Создать период
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
