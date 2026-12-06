'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Send,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  Lock,
  Printer,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import {
  submitTabelAction,
  approveTabelAction,
  rejectTabelAction,
  sendToAccountingAction,
  closeTabelAction,
  refillTabelFromDocsAction,
} from '@/app/actions';

interface TabelActionsBarProps {
  tabelId: number;
  status: string;
  userId?: number;
  canSubmit?: boolean;
  canApproveOrReject?: boolean;
  canSendToAccounting?: boolean;
  canClose?: boolean;
}

const STATUS_STYLES: Record<string, string> = {
  'Формируется': 'bg-amber-50 text-amber-700 border-amber-200',
  'На утверждении': 'bg-blue-50 text-blue-700 border-blue-200',
  'Утверждён': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Передан в бухгалтерию': 'bg-purple-50 text-purple-700 border-purple-200',
  'Закрыт': 'bg-slate-100 text-slate-700 border-slate-300',
};

export function TabelActionsBar({
  tabelId,
  status,
  userId,
  canSubmit = false,
  canApproveOrReject = false,
  canSendToAccounting = false,
  canClose = false,
}: TabelActionsBarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const runAction = async (
    action: () => Promise<{ success: boolean; message?: string; error?: string }>
  ) => {
    setLoading(true);
    try {
      const res = await action();
      if (res.success) {
        toast.success(res.message || 'Статус табеля обновлён');
        setRejectOpen(false);
        setRejectReason('');
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка выполнения операции');
      }
    } catch (e: any) {
      toast.error(e?.message || 'Непредвиденная ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-slate-500">Статус табеля:</span>
          <Badge variant="outline" className={`font-medium ${STATUS_STYLES[status] || ''}`}>
            {status}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === 'Формируется' && (
            <Button
              size="sm"
              variant="outline"
              disabled={loading}
              onClick={() => runAction(() => refillTabelFromDocsAction(tabelId))}
              className="gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Обновить по документам</span>
            </Button>
          )}

          {canSubmit && (
            <Button
              size="sm"
              disabled={loading}
              onClick={() => runAction(() => submitTabelAction(tabelId, userId))}
              className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              <span>Передать на утверждение</span>
            </Button>
          )}

          {canApproveOrReject && (
            <>
              <Button
                size="sm"
                disabled={loading}
                onClick={() => runAction(() => approveTabelAction(tabelId, userId))}
                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                <span>Утвердить</span>
              </Button>

              <Button
                size="sm"
                variant="outline"
                disabled={loading}
                onClick={() => setRejectOpen(true)}
                className="gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Отклонить</span>
              </Button>
            </>
          )}

          {canSendToAccounting && (
            <Button
              size="sm"
              disabled={loading}
              onClick={() => runAction(() => sendToAccountingAction(tabelId, userId))}
              className="gap-1.5 bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileSpreadsheet className="h-3.5 w-3.5" />
              )}
              <span>Передать в бухгалтерию</span>
            </Button>
          )}

          {canClose && (
            <Button
              size="sm"
              disabled={loading}
              onClick={() => runAction(() => closeTabelAction(tabelId, userId))}
              className="gap-1.5 bg-slate-900 hover:bg-slate-800 text-white"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
              <span>Закрыть табель</span>
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => window.print()}
            className="gap-1.5 text-slate-600"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Печать Т-13</span>
          </Button>
        </div>
      </div>

      {/* Модальное окно причины отклонения табеля */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Отклонение табеля</DialogTitle>
            <DialogDescription>
              Табель вернётся в статус «Формируется» для исправления ошибок. Укажите причину возврата.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            <Input
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Например: не учтён больничный лист за 15 число"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)} disabled={loading}>
              Отмена
            </Button>
            <Button
              disabled={loading || !rejectReason.trim()}
              onClick={() => runAction(() => rejectTabelAction(tabelId, userId, rejectReason))}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Вернуть на доработку
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}