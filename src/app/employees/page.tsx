import { getEmployeesList, getDictionaries, getPrikazy } from '@/lib/dal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AddEmployeeDialog, FireEmployeeDialog } from '@/components/employee-dialogs';
import { Users, Building, Briefcase } from 'lucide-react';
import { getActiveUserId } from '../actions';
import { client } from '@/db';

export const dynamic = 'force-dynamic';

export default async function EmployeesPage() {
  const [employees, dicts, prikazy] = await Promise.all([
    getEmployeesList(),
    getDictionaries(),
    getPrikazy(),
  ]);

  const activeEmployees = employees.filter((e) => !e.fireDate);
  const firedEmployees = employees.filter((e) => !!e.fireDate);

  const activeUserId = await getActiveUserId();
  const [currentOperator] = await client<{ role: string }[]>`
    SELECT r."name_role" AS "role"
    FROM "user_system" u
    JOIN "user_role" r ON r."PK_user_role" = u."PK_user_role"
    WHERE u."PK_user_system" = ${activeUserId}
  `;
  const isAdmin = currentOperator?.role === 'Администратор';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Штатное расписание и сотрудники
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Справочник персонала организации, привязка к подразделениям, приказам и графикам работы
          </p>
        </div>
        <AddEmployeeDialog
          departments={dicts.departments}
          positions={dicts.positions}
          schedules={dicts.schedules}
          payForms={dicts.payForms}
          prikazy={prikazy}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase text-slate-500">Всего сотрудников</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{employees.length}</div>
            <p className="text-xs text-slate-500 mt-1">
              {activeEmployees.length} работают, {firedEmployees.length} уволены
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase text-slate-500">Подразделений</CardTitle>
            <Building className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{dicts.departments.length}</div>
            <p className="text-xs text-slate-500 mt-1">Организационная структура</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase text-slate-500">Должностей</CardTitle>
            <Briefcase className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{dicts.positions.length}</div>
            <p className="text-xs text-slate-500 mt-1">В классификаторе профессий</p>
          </CardContent>
        </Card>
      </div>

      {/* Employees Table */}
      <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-slate-100">
          <CardTitle className="text-base font-semibold text-slate-800">Список сотрудников</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="w-16 font-semibold">Таб. №</TableHead>
                <TableHead className="font-semibold">ФИО сотрудника</TableHead>
                <TableHead className="font-semibold">Подразделение</TableHead>
                <TableHead className="font-semibold">Должность</TableHead>
                <TableHead className="font-semibold">График</TableHead>
                <TableHead className="font-semibold">Принят</TableHead>
                <TableHead className="font-semibold">Приказы</TableHead>
                <TableHead className="font-semibold">Статус</TableHead>
                {isAdmin && (
                  <TableHead className="text-right font-semibold pr-6">Действие</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((e) => {
                const isFired = !!e.fireDate;
                return (
                  <TableRow key={e.id} className="hover:bg-slate-50/70 transition-colors">
                    <TableCell className="font-mono text-xs font-bold text-slate-600">
                      {e.tabelNomer}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      {e.fio}
                    </TableCell>
                    <TableCell className="text-slate-700">
                      {e.podrazdelenie || '—'}
                    </TableCell>
                    <TableCell className="text-slate-700">
                      {e.dolznost || '—'}
                    </TableCell>
                    <TableCell className="text-slate-600 text-xs">
                      {e.workWeekType ? `${e.workWeekType} (${e.hoursInWorkDay}ч)` : '—'}
                    </TableCell>
                    <TableCell className="text-slate-600 text-xs">
                      {e.hireDate}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 space-y-0.5">
                      {e.prikazPriemaNomer ? (
                        <div>
                          Приём: <span className="font-medium text-slate-800">№ {e.prikazPriemaNomer}</span> от {e.prikazPriemaDate}
                        </div>
                      ) : (
                        <div>—</div>
                      )}
                      {isFired && e.prikazUvolneniaNomer && (
                        <div className="text-rose-700">
                          Увольнение: <span className="font-medium">№ {e.prikazUvolneniaNomer}</span> от {e.prikazUvolneniaDate}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {isFired ? (
                        <Badge variant="destructive" className="text-[11px]">
                          Уволен {e.fireDate}
                        </Badge>
                      ) : (
                        <Badge variant="success" className="text-[11px]">
                          Работает
                        </Badge>
                      )}
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="text-right pr-6">
                        {!isFired ? (
                          <FireEmployeeDialog
                            tabelNomer={e.tabelNomer}
                            fio={e.fio}
                            prikazy={prikazy}
                          />
                        ) : (
                          <span className="text-xs text-slate-400 italic">Архив</span>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}