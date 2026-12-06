import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTabelDetails, getCodesList } from '@/lib/dal';
import { TabelActionsBar } from '@/components/tabel-actions-bar';
import { TabelMatrix } from '@/components/tabel-matrix';
import { Button } from '@/components/ui/button';
import { ArrowLeft, History, Building, User, Calendar } from 'lucide-react';
import { getActiveUserId } from '@/app/actions';
import { client } from '@/db';

export const dynamic = 'force-dynamic';

interface TabelPageProps {
  params: Promise<{ id: string }>;
}

export default async function TabelPage({ params }: TabelPageProps) {
  const activeUserId = await getActiveUserId();

  const { id } = await params;
  const tabelId = Number(id);
  if (isNaN(tabelId)) {
    notFound();
  }

  const [currentOperator] = await client<any[]>`
    SELECT
      u."PK_user_system",
      ur."name_role" AS "role",
      u."PK_sotrudnik" AS "sotrudnikId",
      s."PK_podrazdelenie" AS "podrazdelenieId"
    FROM "user_system" u
    JOIN "user_role" ur ON ur."PK_user_role" = u."PK_user_role"
    LEFT JOIN "Sotrudnik" s ON s."PK_sotrudnik" = u."PK_sotrudnik"
    WHERE u."PK_user_system" = ${activeUserId}
  `;

  const [tabelMeta] = await client<any[]>`
    SELECT
      t."PK_podrazdelenie" AS "podrazdelenieId",
      p."PK_rukovoditel" AS "rukovoditelId"
    FROM "tabel" t
    JOIN "podrazdelenie" p ON p."PK_podrazdelenie" = t."PK_podrazdelenie"
    WHERE t."PK_tabel" = ${tabelId}
  `;

  const [{ header, rows }, codes] = await Promise.all([
    getTabelDetails(tabelId),
    getCodesList(),
  ]);

  if (!header) {
    notFound();
  }

  const status = header.status_tabel;
  const isAdmin = currentOperator?.role === 'Администратор';
  const isHeadRole = currentOperator?.role === 'Руководитель подразделения';
  const isTabelshik = currentOperator?.role === 'Табельщик';

  // Является ли текущий пользователь руководителем именно ЭТОГО подразделения
  const isHeadOfThisDept =
    isHeadRole &&
    (tabelMeta?.rukovoditelId
      ? currentOperator?.sotrudnikId === tabelMeta.rukovoditelId
      : currentOperator?.podrazdelenieId === tabelMeta?.podrazdelenieId);

  // 1. Передать на утверждение — администратор, табельщик или руководитель этого подразделения
  const canSubmit = status === 'Формируется' && (isAdmin || isTabelshik || isHeadOfThisDept);

  // 2. Утвердить / Отклонить — администратор или руководитель этого подразделения
  const canApproveOrReject = status === 'На утверждении' && (isAdmin || isHeadOfThisDept);

  // 3. Передать в бухгалтерию — администратор, табельщик, руководитель этого подразделения или бухгалтер
  const canSendToAccounting =
    status === 'Утверждён' &&
    (isAdmin || isTabelshik || isHeadOfThisDept || currentOperator?.role === 'Бухгалтер');

  // 4. Закрыть табель — ТОЛЬКО администратор при статусе «Передан в бухгалтерию»
  const canClose = status === 'Передан в бухгалтерию' && isAdmin;

  return (
    <div className="space-y-6">
      {/* Top back & audit navigation */}
      <div className="flex items-center justify-between print:hidden">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-1.5 text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" />
            <span>Назад ко всем табелям</span>
          </Button>
        </Link>
        <Link href={`/audit?tabel=${tabelId}`}>
          <Button variant="outline" size="sm" className="gap-1.5 text-slate-600 hover:text-slate-900">
            <History className="h-4 w-4" />
            <span>История правок</span>
          </Button>
        </Link>
      </div>

      {/* Official Form Header (Form T-13 style) */}
      <div className="bg-white p-6 print:p-3 rounded-xl print:rounded-none border border-slate-200 print:border-slate-400 shadow-sm print:shadow-none space-y-4 print:space-y-2">
        <div className="flex flex-col sm:flex-row print:flex-row sm:items-start print:items-start sm:justify-between print:justify-between gap-4 print:gap-2 border-b border-slate-100 print:border-slate-300 pb-4 print:pb-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 print:text-black">
                Форма по ОКУД 0301008
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500 print:text-slate-700">
                Унифицированная форма № Т-13
              </span>
            </div>
            <h1 className="text-2xl print:text-base font-bold text-slate-900 mt-1 print:mt-0.5">
              Табель учета рабочего времени № {header.nomer_tabel}
            </h1>
          </div>
          <div className="text-right text-xs print:text-[10px] text-slate-500 print:text-slate-700 space-y-1 print:space-y-0">
            <p>Утверждена Постановлением Госкомстата России</p>
            <p>от 05.01.2004 № 1</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-4 print:gap-2 pt-1 print:pt-0 text-sm print:text-xs">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 print:hidden">
              <Building className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs print:text-[10px] text-slate-500">Структурное подразделение</p>
              <p className="font-semibold text-slate-800">{header.podrazdelenie}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 print:hidden">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs print:text-[10px] text-slate-500">Руководитель подразделения</p>
              <p className="font-semibold text-slate-800">{header.rukovoditel || 'Не назначен'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 print:hidden">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs print:text-[10px] text-slate-500">Отчетный период</p>
              <p className="font-semibold text-slate-800">
                {header.period} ({header.date_start} — {header.date_end})
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action / Lifecycle Toolbar */}
      <TabelActionsBar
        tabelId={tabelId}
        status={header.status_tabel}
        userId={activeUserId}
        canSubmit={canSubmit}
        canApproveOrReject={canApproveOrReject}
        canSendToAccounting={canSendToAccounting}
        canClose={canClose}
      />

      {/* Main Interactive Matrix */}
      <TabelMatrix
        tabelId={tabelId}
        rows={rows}
        startDate={header.date_start}
        endDate={header.date_end}
        status={header.status_tabel}
        codes={codes}
      />
    </div>
  );
}