'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Pencil, Trash2, Loader2, FileCheck2 } from 'lucide-react';
import {
  saveDocumentOsnovanieAction,
  deleteDocumentOsnovanieAction,
} from '@/app/actions';

export function DocumentsManager({
  documents,
  tips,
  employees,
}: {
  documents: any[];
  tips: any[];
  employees: any[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    id: undefined as number | undefined,
    nomerDocument: '',
    dateDocument: today,
    dateStartAction: today,
    dateEndAction: today,
    documentTipId: tips[0] ? String(tips[0].PK_document_tip) : '',
    sotrudnikId: employees[0] ? String(employees[0].PK_sotrudnik) : '',
  });

  const openCreate = () => {
    setForm({
      id: undefined,
      nomerDocument: '',
      dateDocument: today,
      dateStartAction: today,
      dateEndAction: today,
      documentTipId: tips[0] ? String(tips[0].PK_document_tip) : '',
      sotrudnikId: employees[0] ? String(employees[0].PK_sotrudnik) : '',
    });
    setModalOpen(true);
  };

  const openEdit = (doc: any) => {
    setForm({
      id: doc.PK_document_osnovanie,
      nomerDocument: String(doc.nomer_document),
      dateDocument: doc.date_document,
      dateStartAction: doc.date_start_action,
      dateEndAction: doc.date_end_action,
      documentTipId: String(doc.PK_document_tip),
      sotrudnikId: String(doc.PK_sotrudnik),
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.nomerDocument || !form.documentTipId || !form.sotrudnikId) {
      toast.error('Заполните номер документа, тип и сотрудника');
      return;
    }

    setLoading(true);
    try {
      const res = await saveDocumentOsnovanieAction({
        id: form.id,
        nomerDocument: Number(form.nomerDocument),
        dateDocument: form.dateDocument,
        dateStartAction: form.dateStartAction,
        dateEndAction: form.dateEndAction,
        documentTipId: Number(form.documentTipId),
        sotrudnikId: Number(form.sotrudnikId),
      });

      if (res.success) {
        toast.success(res.message);
        setModalOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка сохранения');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setLoading(true);
    try {
      const res = await deleteDocumentOsnovanieAction(id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка удаления');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card className="border-slate-200 shadow-sm bg-white">
        <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-base font-semibold text-slate-800">
              Реестр документов-оснований (document_osnovanie)
            </CardTitle>
          </div>
          <Button
            size="sm"
            className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
            onClick={openCreate}
          >
            <Plus className="h-4 w-4" />
            <span>Добавить документ</span>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="w-24">№ док.</TableHead>
                <TableHead className="w-28">Дата док.</TableHead>
                <TableHead>Сотрудник</TableHead>
                <TableHead>Тип документа</TableHead>
                <TableHead className="w-24">Код табеля</TableHead>
                <TableHead className="w-48">Период действия</TableHead>
                <TableHead className="w-28 text-right pr-6">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-sm text-slate-500">
                    Документы-основания не добавлены. По умолчанию в табеле проставляются явки (Я).
                  </TableCell>
                </TableRow>
              ) : (
                documents.map((doc: any) => (
                  <TableRow key={doc.PK_document_osnovanie}>
                    <TableCell className="font-mono text-xs font-semibold">
                      № {doc.nomer_document}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {doc.date_document_formatted}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-sm text-slate-900">
                        {doc.fio} <span className="text-xs text-slate-500">(таб. №{doc.tabel_nomer})</span>
                      </div>
                      {doc.name_podrazdelenia && (
                        <div className="text-xs text-slate-500">{doc.name_podrazdelenia}</div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">{doc.name_tip_document}</TableCell>
                    <TableCell>
                      <Badge className="font-mono bg-amber-50 text-amber-800 border-amber-200">
                        {doc.tabel_code || 'Авто'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-700">
                      {doc.date_start_action_formatted} — {doc.date_end_action_formatted}
                    </TableCell>
                    <TableCell className="text-right pr-6 space-x-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-slate-600"
                        onClick={() => openEdit(doc)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                        onClick={() => handleDelete(doc.PK_document_osnovanie)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>
              {form.id ? 'Редактирование документа-основания' : 'Новый документ-основание'}
            </DialogTitle>
            <DialogDescription>
              Указанный период автоматически заменит явки в открытых табелях сотрудника.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-2 text-sm">
            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Сотрудник *</label>
              <Select
                value={form.sotrudnikId}
                onValueChange={(val) => setForm({ ...form, sotrudnikId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите сотрудника..." />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp: any) => (
                    <SelectItem key={emp.PK_sotrudnik} value={String(emp.PK_sotrudnik)}>
                      {emp.fio} (таб. №{emp.tabel_nomer})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <label className="font-medium text-slate-700">Тип документа *</label>
              <Select
                value={form.documentTipId}
                onValueChange={(val) => setForm({ ...form, documentTipId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите тип..." />
                </SelectTrigger>
                <SelectContent>
                  {tips.map((t: any) => (
                    <SelectItem key={t.PK_document_tip} value={String(t.PK_document_tip)}>
                      {t.name_tip_document} {t.code ? `[${t.code}]` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <label className="font-medium text-slate-700">Номер документа *</label>
                <Input
                  type="number"
                  min={1}
                  placeholder="Например, 104"
                  value={form.nomerDocument}
                  onChange={(e) => setForm({ ...form, nomerDocument: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <label className="font-medium text-slate-700">Дата документа *</label>
                <Input
                  type="date"
                  value={form.dateDocument}
                  onChange={(e) => setForm({ ...form, dateDocument: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <label className="font-medium text-slate-700">Начало действия *</label>
                <Input
                  type="date"
                  value={form.dateStartAction}
                  onChange={(e) => setForm({ ...form, dateStartAction: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <label className="font-medium text-slate-700">Окончание действия *</label>
                <Input
                  type="date"
                  value={form.dateEndAction}
                  onChange={(e) => setForm({ ...form, dateEndAction: e.target.value })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={loading}>
              Отмена
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Сохранить документ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}