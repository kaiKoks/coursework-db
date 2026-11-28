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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  CheckCheck, 
  XCircle, 
  FileCheck2, 
  Archive, 
  Printer, 
  Loader2 
} from 'lucide-react';
import { 
  submitTabelAction, 
  approveTabelAction, 
  rejectTabelAction, 
  sendToAccountingAction, 
  closeTabelAction 
} from '@/app/actions';
import { toast } from 'sonner';

interface TabelActionsBarProps {
  tabelId: number;
  status: string;
}

export function TabelActionsBar({ tabelId, status }: TabelActionsBarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const handleAction = async (actionFn: () => Promise<any>, successMsg?: string) => {
    setLoading(true);
    try {
      const res = await actionFn();
      if (res.success) {
        toast.success(res.message || successMsg || 'Успешно обновлено');
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка при выполнении действия');
      }
    } catch (err: any) {
      toast.error(err.message || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Укажите причину возврата на доработку');
      return;
    }
    setLoading(true);
    try {
      const res = await rejectTabelAction(tabelId, 3, rejectReason);
      if (res.success) {
        toast.success(res.message);
        setRejectOpen(false);
        setRejectReason('');
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка отклонения табеля');
      }
    } catch (err: any) {
      toast.error(err.message || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm print:hidden">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Текущий статус:</span>
        <Badge className="text-xs px-2.5 py-1 font-semibold">{status}</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {status === 'Формируется' && (
          <Button
            size="sm"
            onClick={() => handleAction(() => submitTabelAction(tabelId))}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Отправить на утверждение
          </Button>
        )}

        {status === 'На утверждении' && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRejectOpen(true)}
              disabled={loading}
              className="text-rose-600 border-rose-300 hover:bg-rose-50 gap-1.5"
            >
              <XCircle className="h-3.5 w-3.5" />
              Вернуть на доработку
            </Button>
            <Button
              size="sm"
              onClick={() => handleAction(() => approveTabelAction(tabelId, 3))}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
              Утвердить табель
            </Button>
          </>
        )}

        {status === 'Утверждён' && (
          <Button
            size="sm"
            onClick={() => handleAction(() => sendToAccountingAction(tabelId, 3))}
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileCheck2 className="h-3.5 w-3.5" />}
            Передать в бухгалтерию
          </Button>
        )}

        {status === 'В бухгалтерии' && (
          <Button
            size="sm"
            onClick={() => handleAction(() => closeTabelAction(tabelId, 5))}
            disabled={loading}
            className="bg-slate-700 hover:bg-slate-800 text-white gap-1.5"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Archive className="h-3.5 w-3.5" />}
            Закрыть период табеля
          </Button>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={() => window.print()}
          className="border-slate-300 text-slate-700 hover:bg-slate-50 gap-1.5"
        >
          <Printer className="h-3.5 w-3.5" />
          Печать Т-13
        </Button>
      </div>

      {/* Reject Modal */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Возврат табеля на доработку</DialogTitle>
            <DialogDescription>
              Укажите причину отклонения. Табель вернется в статус «Формируется», а оператор увидит замечание в журнале.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Input
              placeholder="Например: Не указаны часы явки для сотрудника..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)} disabled={loading}>
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={loading || !rejectReason.trim()}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Отклонить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
