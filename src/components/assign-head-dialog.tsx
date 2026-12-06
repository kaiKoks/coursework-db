'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { UserCheck, KeyRound, Loader2 } from 'lucide-react';
import { assignDepartmentHeadAction } from '@/app/actions';

export function AssignHeadDialog({
  podrazdelenie,
  employees,
}: {
  podrazdelenie: {
    PK_podrazdelenie: number;
    name_podrazdelenia: string;
    PK_rukovoditel?: number | null;
    rukovoditel_fio?: string | null;
    rukovoditel_login?: string | null;
  };
  employees: {
    PK_sotrudnik: number;
    tabel_nomer: number;
    fio: string;
    PK_podrazdelenie: number;
    name_podrazdelenia?: string;
    PK_user_system?: number | null;
    login?: string | null;
    role_name?: string | null;
  }[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    podrazdelenie.PK_rukovoditel ? String(podrazdelenie.PK_rukovoditel) : 'none'
  );
  const [moveToDept, setMoveToDept] = useState(true);
  const [manageAccount, setManageAccount] = useState(true);
  const [login, setLogin] = useState(podrazdelenie.rukovoditel_login || '');
  const [password, setPassword] = useState('');

  const selectedEmp = employees.find(
    (e) => String(e.PK_sotrudnik) === selectedEmpId
  );

  const handleEmployeeChange = (val: string) => {
    setSelectedEmpId(val);
    if (val === 'none') {
      setLogin('');
      setPassword('');
      return;
    }
    const emp = employees.find((e) => String(e.PK_sotrudnik) === val);
    if (emp?.login) {
      setLogin(emp.login);
    } else if (emp) {
      // Подставляем удобный логин по умолчанию, например head_501
      setLogin(`head_${emp.tabel_nomer}`);
    }
    setPassword('');
  };

  const handleSave = async () => {
    const sotrudnikId = selectedEmpId === 'none' ? null : Number(selectedEmpId);

    if (sotrudnikId && manageAccount) {
      if (!login.trim()) {
        toast.error('Укажите логин руководителя для входа в систему');
        return;
      }
      if (!selectedEmp?.PK_user_system && !password.trim()) {
        toast.error('Задайте пароль для создания нового аккаунта');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await assignDepartmentHeadAction({
        podrazdelenieId: podrazdelenie.PK_podrazdelenie,
        sotrudnikId,
        moveToDepartment: moveToDept,
        createOrUpdateAccount: Boolean(sotrudnikId && manageAccount),
        login,
        password,
      });

      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Не удалось назначить руководителя');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs">
          <UserCheck className="h-3.5 w-3.5 text-blue-600" />
          <span>{podrazdelenie.PK_rukovoditel ? 'Сменить рук.' : 'Назначить рук.'}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Руководитель подразделения</DialogTitle>
          <DialogDescription>
            Подразделение: <strong>{podrazdelenie.name_podrazdelenia}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2 text-sm">
          <div className="grid gap-1.5">
            <label className="font-medium text-slate-700">Сотрудник</label>
            <Select value={selectedEmpId} onValueChange={handleEmployeeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите сотрудника..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Не назначен —</SelectItem>
                {employees.map((emp) => (
                  <SelectItem key={emp.PK_sotrudnik} value={String(emp.PK_sotrudnik)}>
                    {emp.fio} (таб. №{emp.tabel_nomer})
                    {emp.login ? ` • логин: ${emp.login}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedEmp && (
            <>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={moveToDept}
                  onChange={(e) => setMoveToDept(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Перевести сотрудника в штат этого подразделения</span>
              </label>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={manageAccount}
                      onChange={(e) => setManageAccount(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <KeyRound className="h-4 w-4 text-blue-600" />
                    <span>Аккаунт в системе (роль «Руководитель»)</span>
                  </label>

                  {selectedEmp.PK_user_system ? (
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]">
                      Аккаунт есть
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[11px]">
                      Будет создан
                    </Badge>
                  )}
                </div>

                {manageAccount && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="grid gap-1">
                      <label className="text-xs font-medium text-slate-600">Логин *</label>
                      <Input
                        value={login}
                        onChange={(e) => setLogin(e.target.value)}
                        placeholder="Например, head_501"
                        className="h-8 bg-white text-xs"
                      />
                    </div>
                    <div className="grid gap-1">
                      <label className="text-xs font-medium text-slate-600">
                        {selectedEmp.PK_user_system ? 'Новый пароль (необяз.)' : 'Пароль *'}
                      </label>
                      <Input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={selectedEmp.PK_user_system ? 'Оставьте пустым' : 'Введите пароль'}
                        className="h-8 bg-white text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Отмена
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}