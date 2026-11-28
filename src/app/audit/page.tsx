import Link from 'next/link';
import { getAuditJournal } from '@/lib/dal';

export const dynamic = 'force-dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { History, ArrowLeft, ArrowRight, User } from 'lucide-react';

interface AuditPageProps {
  searchParams: Promise<{ tabel?: string }>;
}

export default async function AuditPage({ searchParams }: AuditPageProps) {
  const { tabel } = await searchParams;
  const tabelId = tabel ? Number(tabel) : undefined;

  const entries = await getAuditJournal(tabelId);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-blue-600" />
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Журнал аудита изменений
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {tabelId
              ? `История корректировок отметок по табелю № ${tabelId}`
              : 'Фиксация всех правок отметок, операторов и причин изменения'}
          </p>
        </div>

        {tabelId && (
          <Link href={`/tabel/${tabelId}`}>
            <Button variant="outline" size="sm" className="gap-1.5">
              <ArrowLeft className="h-4 w-4" />
              <span>Вернуться к табелю № {tabelId}</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Audit Log Table */}
      <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-slate-800">
            Записи журнала ({entries.length})
          </CardTitle>
          {tabelId && (
            <Link href="/audit">
              <Button variant="ghost" size="sm" className="text-xs text-blue-600">
                Показать историю по всем табелям
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="w-40 font-semibold">Дата и время</TableHead>
                <TableHead className="font-semibold">Табель</TableHead>
                <TableHead className="font-semibold">Сотрудник</TableHead>
                <TableHead className="font-semibold">Было</TableHead>
                <TableHead className="w-8"></TableHead>
                <TableHead className="font-semibold">Стало</TableHead>
                <TableHead className="font-semibold">Оператор</TableHead>
                <TableHead className="font-semibold">Причина / Основание</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.length > 0 ? (
                entries.map((entry) => (
                  <TableRow key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                    <TableCell className="font-mono text-xs text-slate-600 whitespace-nowrap">
                      {entry.timestamp ? String(entry.timestamp) : '—'}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/tabel/${entry.tabelId || tabelId}`}
                        className="text-blue-600 hover:underline font-medium text-xs"
                      >
                        Табель № {entry.nomerTabel || entry.tabelId || tabelId}
                      </Link>
                    </TableCell>
                    <TableCell className="font-medium text-slate-900 text-sm">
                      {entry.sotrudnikFio}
                      <span className="block text-xs text-slate-400">Таб. № {entry.tabelNomer}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">
                        {entry.oldCode || '—'} {entry.oldHours ? `(${entry.oldHours}ч)` : ''}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </TableCell>
                    <TableCell>
                      <Badge className="font-mono text-xs bg-blue-100 text-blue-800 border-blue-300">
                        {entry.newCode || '—'} {entry.newHours ? `(${entry.newHours}ч)` : ''}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs text-slate-700">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span>{entry.userLogin || 'Система'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 max-w-xs truncate" title={entry.reason}>
                      {entry.reason || '—'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-500">
                    Записей в журнале аудита пока нет.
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
