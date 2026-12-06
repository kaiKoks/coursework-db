import Link from 'next/link';
import { getTabelsList, getDictionaries } from '@/lib/dal';

export const dynamic = 'force-dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CreateTabelDialog } from '@/components/create-tabel-dialog';
import { Calendar, FileSpreadsheet, Building2, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { AddPeriodDialog } from '@/components/period-dialog';

function getStatusBadge(status: string) {
  switch (status) {
    case 'Формируется':
      return <Badge className="bg-sky-100 text-sky-800 border-sky-300 hover:bg-sky-100">{status}</Badge>;
    case 'На утверждении':
      return <Badge className="bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-100">{status}</Badge>;
    case 'Утверждён':
      return <Badge className="bg-purple-100 text-purple-800 border-purple-300 hover:bg-purple-100">{status}</Badge>;
    case 'Передан в бухгалтерию':
      return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-100">{status}</Badge>;
    case 'Закрыт':
      return <Badge className="bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-100">{status}</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default async function DashboardPage() {
  const [tabels, dicts] = await Promise.all([
    getTabelsList(),
    getDictionaries(),
  ]);

  const inProgressCount = tabels.filter((t) => t.status === 'Формируется' || t.status === 'На утверждении').length;
  const closedCount = tabels.filter((t) => t.status === 'Закрыт').length;

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-start   gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Табельный учёт рабочего времени</h1>
          <p className="text-sm text-slate-500 mt-1">
            Унифицированная форма № Т-13 (ОКУД 0301008)
          </p>
        </div>
        <div className='ml-auto flex gap-4 items-center'>
          <CreateTabelDialog periods={dicts.periods} departments={dicts.departments} />
          <AddPeriodDialog />
        </div>


      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase text-slate-500">Всего табелей</CardTitle>
            <FileSpreadsheet className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{tabels.length}</div>
            <p className="text-xs text-slate-500 mt-1">За все периоды</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase text-slate-500">В обработке</CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{inProgressCount}</div>
            <p className="text-xs text-slate-500 mt-1">Формируется или на согласовании</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase text-slate-500">Закрытых</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{closedCount}</div>
            <p className="text-xs text-slate-500 mt-1">Сданы в архив/бухгалтерию</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase text-slate-500">Подразделений</CardTitle>
            <Building2 className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{dicts.departments.length}</div>
            <p className="text-xs text-slate-500 mt-1">Активные отделы</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabels Table */}
      <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-slate-800">Список табелей Т-13</CardTitle>
            <p className="text-xs text-slate-500">Выберите табель для просмотра или заполнения отметок</p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="w-16 font-semibold">№</TableHead>
                <TableHead className="font-semibold">Период</TableHead>
                <TableHead className="font-semibold">Подразделение</TableHead>
                <TableHead className="font-semibold">Дата составления</TableHead>
                <TableHead className="font-semibold">Сотрудников</TableHead>
                <TableHead className="font-semibold">Статус</TableHead>
                <TableHead className="text-right font-semibold pr-6">Действие</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tabels.length > 0 ? (
                tabels.map((t) => (
                  <TableRow key={t.pkTabel} className="hover:bg-slate-50/70 transition-colors">
                    <TableCell className="font-mono text-xs font-bold text-slate-600">
                      {t.nomerTabel}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{t.monthAndYear}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">{t.dateStart} — {t.dateEnd}</span>
                    </TableCell>
                    <TableCell className="font-medium text-slate-800">
                      {t.podrazdelenie}
                    </TableCell>
                    <TableCell className="text-slate-600 text-sm">
                      {t.dataFormirovania}
                    </TableCell>
                    <TableCell className="text-slate-700">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {t.sotrudnikCount} чел.
                      </span>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(t.status)}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Link href={`/tabel/${t.pkTabel}`}>
                        <Button size="sm" variant="outline" className="gap-1 text-xs border-slate-300 hover:border-blue-500 hover:text-blue-600">
                          <span>Открыть</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                    Табели ещё не сформированы. Нажмите «Создать табель», чтобы добавить первый.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
