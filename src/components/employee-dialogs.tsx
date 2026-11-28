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
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserPlus, UserX, Loader2 } from 'lucide-react';
import { addSotrudnikAction, fireSotrudnikAction } from '@/app/actions';
import { toast } from 'sonner';

interface AddEmployeeDialogProps {
  departments: { id: number; name: string }[];
  positions: { id: number; name: string }[];
  schedules: { id: number; name: string; hours: number }[];
  payForms: { id: number }[];
}

export function AddEmployeeDialog({ departments, positions, schedules, payForms }: AddEmployeeDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [fio, setFio] = useState('');
  const [tabelNomer, setTabelNomer] = useState('');
  const [birthDate, setBirthDate] = useState('1990-01-15');
  const [hireDate, setHireDate] = useState(new Date().toISOString().split('T')[0]);
  const [departmentId, setDepartmentId] = useState('');
  const [positionId, setPositionId] = useState('');
  const [scheduleId, setScheduleId] = useState('');
  const [formaId, setFormaId] = useState('1');

  const handleAdd = async () => {
    if (!fio.trim() || !departmentId || !positionId || !scheduleId) {
      toast.error('Заполните обязательные поля: ФИО, подразделение, должность и график');
      return;
    }

    setLoading(true);
    try {
      const res = await addSotrudnikAction({
        fio,
        birthDate,
        hireDate,
        podrazdelenieId: Number(departmentId),
        dolznostId: Number(positionId),
        grafikId: Number(scheduleId),
        formaId: Number(formaId),
        tabelNomer: tabelNomer ? Number(tabelNomer) : undefined,
        userId: 1, // Администратор
      });

      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        setFio('');
        setTabelNomer('');
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка при приеме сотрудника');
      }
    } catch (err: any) {
      toast.error(err.message || 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
          <UserPlus className="h-4 w-4" />
          <span>Принять сотрудника</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Прием на работу</DialogTitle>
          <DialogDescription>
            Заполните данные нового сотрудника. Запись будет добавлена через процедуру add_sotrudnik.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-3 text-sm">
          <div className="grid gap-1.5">
            <label className="font-medium text-slate-700">ФИО *</label>
            <Input
              placeholder="Иванов Иван Иванович"
              value={fio}
              onChange={(e) => setFio(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Табельный номер</label>
              <Input
                placeholder="Автоматически"
                type="number"
                value={tabelNomer}
                onChange={(e) => setTabelNomer(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Дата рождения *</label>
              <Input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Дата приёма *</label>
              <Input
                type="date"
                value={hireDate}
                onChange={(e) => setHireDate(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Форма оплаты</label>
              <Select value={formaId} onValueChange={setFormaId}>
                <SelectTrigger>
                  <SelectValue placeholder="Форма оплаты" />
                </SelectTrigger>
                <SelectContent>
                  {payForms.map((f) => (
                    <SelectItem key={f.id} value={String(f.id)}>
                      Форма № {f.id} (Оклад)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-1.5">
            <label className="font-medium text-slate-700">Подразделение *</label>
            <Select value={departmentId} onValueChange={setDepartmentId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите подразделение..." />
              </SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <label className="font-medium text-slate-700">Должность *</label>
            <Select value={positionId} onValueChange={setPositionId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите должность..." />
              </SelectTrigger>
              <SelectContent>
                {positions.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <label className="font-medium text-slate-700">График работы *</label>
            <Select value={scheduleId} onValueChange={setScheduleId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите график..." />
              </SelectTrigger>
              <SelectContent>
                {schedules.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.name} ({s.hours} ч/день)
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
          <Button onClick={handleAdd} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Зачислить сотрудника
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function FireEmployeeDialog({
  tabelNomer,
  fio,
}: {
  tabelNomer: number;
  fio: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fireDate, setFireDate] = useState(new Date().toISOString().split('T')[0]);

  const handleFire = async () => {
    setLoading(true);
    try {
      const res = await fireSotrudnikAction({
        tabelNomer,
        fireDate,
      });

      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка увольнения');
      }
    } catch (err: any) {
      toast.error(err.message || 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-1 text-xs">
          <UserX className="h-3.5 w-3.5" />
          <span>Уволить</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Увольнение сотрудника</DialogTitle>
          <DialogDescription>
            Вы собираетесь оформить увольнение сотрудника <strong>{fio}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="py-3">
          <label className="text-sm font-medium text-slate-700 block mb-1.5">Дата увольнения</label>
          <Input
            type="date"
            value={fireDate}
            onChange={(e) => setFireDate(e.target.value)}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Отмена
          </Button>
          <Button variant="destructive" onClick={handleFire} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Подтвердить увольнение
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
