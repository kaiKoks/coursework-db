'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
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
import { PlusCircle, Loader2 } from 'lucide-react';
import { createTabelAction } from '@/app/actions';
import { toast } from 'sonner';

interface CreateTabelDialogProps {
  periods: { id: number; name: string; status: string }[];
  departments: { id: number; name: string; code: number }[];
}

export function CreateTabelDialog({ periods, departments }: CreateTabelDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [periodId, setPeriodId] = useState<string>('');
  const [podrazdelenieId, setPodrazdelenieId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const openPeriods = periods.filter((p) => p.status === 'Открыт');

  const handleCreate = async () => {
    if (!periodId || !podrazdelenieId) {
      toast.error('Пожалуйста, выберите период и подразделение');
      return;
    }

    setLoading(true);
    try {
      const res = await createTabelAction(Number(periodId), Number(podrazdelenieId));
      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        setPeriodId('');
        setPodrazdelenieId('');
        if (res.data) {
          router.push(`/tabel/${res.data}`);
        }
      } else {
        toast.error(res.error || 'Ошибка при создании табеля');
      }
    } catch (err: any) {
      toast.error(err.message || 'Произошла непредвиденная ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size='sm' className="gap-2 bg-blue-600 hover:bg-blue-700 text-white">
          <PlusCircle className="h-4 w-4" />
          <span>Создать табель</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Создание нового табеля</DialogTitle>
          <DialogDescription>
            Выберите открытый период и подразделение. Выходные дни будут автоматически заполнены согласно графикам работы сотрудников.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Период учета</label>
            <Select value={periodId} onValueChange={setPeriodId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите период..." />
              </SelectTrigger>
              <SelectContent>
                {openPeriods.length > 0 ? (
                  openPeriods.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.name} (Открыт)
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    Нет открытых периодов
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Подразделение</label>
            <Select value={podrazdelenieId} onValueChange={setPodrazdelenieId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите подразделение..." />
              </SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name} (код {d.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Отмена
          </Button>
          <Button onClick={handleCreate} disabled={loading || !periodId || !podrazdelenieId} className="bg-blue-600 hover:bg-blue-700 text-white">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Сформировать табель
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
