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

export interface PrikazOption {
  PK_prikaz: number;
  name_prikaz: string;
  nomer_prikaza: number;
  date_prikaza: string;
  date_prikaza_formatted?: string;
}

interface AddEmployeeDialogProps {
  departments: { id: number; name: string }[];
  positions: { id: number; name: string }[];
  schedules: { id: number; name: string; hours: number }[];
  payForms: { id: number }[];
  prikazy: PrikazOption[];
}

export function AddEmployeeDialog({
  departments,
  positions,
  schedules,
  payForms,
  prikazy,
}: AddEmployeeDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const hirePrikazy = prikazy.filter((p) => p.name_prikaz === 'Приказ о приёме на работу');

  const [fio, setFio] = useState('');
  const [tabelNomer, setTabelNomer] = useState('');
  const [birthDate, setBirthDate] = useState('1990-01-15');
  const [hireDate, setHireDate] = useState(new Date().toISOString().split('T')[0]);
  const [departmentId, setDepartmentId] = useState('');
  const [positionId, setPositionId] = useState('');
  const [scheduleId, setScheduleId] = useState('');
  const [formaId, setFormaId] = useState('1');
  const [prikazId, setPrikazId] = useState(
    hirePrikazy[0] ? String(hirePrikazy[0].PK_prikaz) : '1'
  );

  const handleAdd = async () => {
    if (!fio.trim() || !departmentId || !positionId || !scheduleId || !prikazId) {
      toast.error('Заполните обязательные поля: ФИО, подразделение, должность, график и приказ');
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
        prikazId: Number(prikazId),
        tabelNomer: tabelNomer ? Number(tabelNomer) : undefined,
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
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>Прием на работу</DialogTitle>
          <DialogDescription>
            Заполните данные нового сотрудника и выберите приказ о приёме. Запись будет добавлена через процедуру add_sotrudnik.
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
            <label className="font-medium text-slate-700">Приказ о приёме на работу *</label>
            <Select value={prikazId} onValueChange={setPrikazId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите приказ о приёме..." />
              </SelectTrigger>
              <SelectContent>
                {hirePrikazy.map((p) => (
                  <SelectItem key={p.PK_prikaz} value={String(p.PK_prikaz)}>
                    {p.name_prikaz} № {p.nomer_prikaza} от {p.date_prikaza_formatted || p.date_prikaza}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
  prikazy,
}: {
  tabelNomer: number;
  fio: string;
  prikazy: PrikazOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const firePrikazy = prikazy.filter((p) => p.name_prikaz === 'Приказ об увольнении');

  const [fireDate, setFireDate] = useState(new Date().toISOString().split('T')[0]);
  const [prikazId, setPrikazId] = useState(
    firePrikazy[0] ? String(firePrikazy[0].PK_prikaz) : '2'
  );

  const handleFire = async () => {
    if (!prikazId) {
      toast.error('Укажите приказ об увольнении');
      return;
    }

    setLoading(true);
    try {
      const res = await fireSotrudnikAction({
        tabelNomer,
        fireDate,
        prikazId: Number(prikazId),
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
      <DialogContent className="sm:max-w-110">
        <DialogHeader>
          <DialogTitle>Увольнение сотрудника</DialogTitle>
          <DialogDescription>
            Вы собираетесь оформить увольнение сотрудника <strong>{fio}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-3 text-sm">
          <div>
            <label className="font-medium text-slate-700 block mb-1.5">Дата увольнения *</label>
            <Input
              type="date"
              value={fireDate}
              onChange={(e) => setFireDate(e.target.value)}
            />
          </div>

          <div>
            <label className="font-medium text-slate-700 block mb-1.5">Приказ об увольнении *</label>
            <Select value={prikazId} onValueChange={setPrikazId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите приказ об увольнении..." />
              </SelectTrigger>
              <SelectContent>
                {firePrikazy.map((p) => (
                  <SelectItem key={p.PK_prikaz} value={String(p.PK_prikaz)}>
                    {p.name_prikaz} № {p.nomer_prikaza} от {p.date_prikaza_formatted || p.date_prikaza}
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
          <Button variant="destructive" onClick={handleFire} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Подтвердить увольнение
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}