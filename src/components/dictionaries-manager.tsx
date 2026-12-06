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
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  Loader2,
  Building,
  Clock,
  FileText,
  Shield,
  Lock,
} from 'lucide-react';
import {
  updatePrikazAction,
  savePodrazdelenieAction,
  deletePodrazdelenieAction,
  saveDolznostAction,
  deleteDolznostAction,
  saveKategoriaAction,
  deleteKategoriaAction,
  saveGrafikAction,
  deleteGrafikAction,
  saveTipNedeliAction,
  deleteTipNedeliAction,
  addFormaOplatiAction,
  deleteFormaOplatiAction,
  saveKodYNAction,
  deleteKodYNAction,
  savePriznakOplatiAction,
  deletePriznakOplatiAction,
  saveDocumentTipAction,
  deleteDocumentTipAction,
  saveStatusTabelAction,
  deleteStatusTabelAction,
  saveStatusPeriodAction,
  deleteStatusPeriodAction,
  saveUserRoleAction,
  deleteUserRoleAction,
  createPrikazAction,
  deletePrikazAction,
  updatePeriodStatusAction,
  saveSystemUserAction,
} from '@/app/actions';
import { AddPeriodDialog } from '@/components/period-dialog';
import { AssignHeadDialog } from '@/components/assign-head-dialog';

type TabKey = 'org' | 'time' | 'docs' | 'system';

const SYSTEM_CODES = new Set(['Я', 'Я/2', 'Н', 'В', 'ОТ', 'ДО', 'УД', 'Б', 'ПР']);
const SYSTEM_TABEL_STATUSES = new Set(['Формируется', 'На утверждении', 'Утверждён', 'Передан в бухгалтерию', 'Закрыт']);
const SYSTEM_PERIOD_STATUSES = new Set(['Открыт', 'Закрыт']);
const SYSTEM_ROLES = new Set(['Администратор', 'Табельщик', 'Руководитель подразделения', 'Бухгалтер']);

export function DictionariesManager({ dicts }: { dicts: any }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('org');
  const [loading, setLoading] = useState(false);

  // Универсальное состояние модального окна
  const [modal, setModal] = useState<{
    type: string;
    mode: 'create' | 'edit';
    data: any;
  } | null>(null);

  const openModal = (type: string, mode: 'create' | 'edit', data: any = {}) => {
    setModal({ type, mode, data: { ...data } });
  };

  const closeModal = () => setModal(null);

  const runAction = async (promise: Promise<{ success: boolean; message?: string; error?: string }>) => {
    setLoading(true);
    try {
      const res = await promise;
      if (res.success) {
        toast.success(res.message || 'Выполнено');
        closeModal();
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка операции');
      }
    } catch (e: any) {
      toast.error(e?.message || 'Непредвиденная ошибка');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveModal = async () => {
    if (!modal) return;
    const { type, mode, data } = modal;
    const id = mode === 'edit' ? data.id : undefined;

    switch (type) {
      case 'podrazdelenie':
        return runAction(
          savePodrazdelenieAction({
            id,
            kod: Number(data.kod),
            name: String(data.name || ''),
            parentId: data.parentId && data.parentId !== 'none' ? Number(data.parentId) : null,
          })
        );
      case 'dolznost':
        return runAction(
          saveDolznostAction({
            id,
            fullName: String(data.fullName || ''),
            shortName: String(data.shortName || ''),
            kategoriaId: data.kategoriaId && data.kategoriaId !== 'none' ? Number(data.kategoriaId) : null,
          })
        );
      case 'kategoria':
        return runAction(saveKategoriaAction({ id, name: String(data.name || '') }));
      case 'grafik':
        return runAction(
          saveGrafikAction({
            id,
            code: Number(data.code),
            hours: Number(data.hours),
            tipNedeliId: data.tipNedeliId && data.tipNedeliId !== 'none' ? Number(data.tipNedeliId) : null,
          })
        );
      case 'user_system':
        return runAction(
          saveSystemUserAction({
            userId: id,
            login: String(data.login || ''),
            password: data.password ? String(data.password) : undefined,
            roleId: Number(data.roleId),
            sotrudnikId: data.sotrudnikId && data.sotrudnikId !== 'none' ? Number(data.sotrudnikId) : null,
          })
        );
      case 'tip_nedeli':
        return runAction(saveTipNedeliAction({ id, name: String(data.name || '') }));
      case 'kod_yn':
        return runAction(
          saveKodYNAction({
            id,
            code: String(data.code || ''),
            fullName: String(data.fullName || ''),
            primechanie: String(data.primechanie || ''),
            priznakId: data.priznakId && data.priznakId !== 'none' ? Number(data.priznakId) : null,
          })
        );
      case 'priznak_oplati':
        return runAction(savePriznakOplatiAction({ id, name: String(data.name || '') }));
      case 'document_tip':
        return runAction(saveDocumentTipAction({ id, name: String(data.name || '') }));
      case 'status_tabel':
        return runAction(saveStatusTabelAction({ id, name: String(data.name || '') }));
      case 'status_period':
        return runAction(saveStatusPeriodAction({ id, name: String(data.name || '') }));
      case 'user_role':
        return runAction(
          saveUserRoleAction({
            id,
            name: String(data.name || ''),
            description: String(data.description || ''),
          })
        );
      case 'prikaz':
        return runAction(
          createPrikazAction({
            namePrikaz: String(data.namePrikaz || 'Приказ о приёме на работу'),
            nomerPrikaza: Number(data.nomerPrikaza),
            datePrikaza: String(data.datePrikaza || ''),
          })
        );
    }
  };

  const tabs: { key: TabKey; label: string; icon: any }[] = [
    { key: 'org', label: 'Структура и должности', icon: Building },
    { key: 'time', label: 'Графики и коды табеля', icon: Clock },
    { key: 'docs', label: 'Приказы и документы', icon: FileText },
    { key: 'system', label: 'Статусы и роли', icon: Shield },
  ];

  return (
    <div className="space-y-6">
      {/* Переключатель вкладок */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${active
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== ВКЛАДКА 1: СТРУКТУРА И ДОЛЖНОСТИ ==================== */}
      {activeTab === 'org' && (
        <div className="space-y-6">
          {/* Подразделения */}
          <Card className="border-slate-200 shadow-sm bg-white">
            <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">Подразделения (podrazdelenie)</CardTitle>
              <Button
                size="sm"
                className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => openModal('podrazdelenie', 'create', { kod: '', name: '', parentId: 'none' })}
              >
                <Plus className="h-4 w-4" />
                <span>Добавить</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="w-20">Код</TableHead>
                    <TableHead>Наименование</TableHead>
                    <TableHead>Вышестоящее</TableHead>
                    <TableHead>Руководитель</TableHead>
                    <TableHead>Аккаунт</TableHead>
                    <TableHead className="w-52 text-right pr-6">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dicts.podrazdelenia.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-slate-400 py-6 text-sm">
                        Подразделения не найдены
                      </TableCell>
                    </TableRow>
                  ) : (
                    dicts.podrazdelenia.map((row: any) => (
                      <TableRow key={row.PK_podrazdelenie}>
                        <TableCell className="font-mono text-xs font-semibold">{row.kod_podrazdelenia}</TableCell>
                        <TableCell className="font-medium text-sm">{row.name_podrazdelenia}</TableCell>
                        <TableCell className="text-xs text-slate-500">{row.parent_name || '—'}</TableCell>

                        {/* Руководитель подразделения */}
                        <TableCell>
                          {row.rukovoditel_fio ? (
                            <div>
                              <div className="font-medium text-sm text-slate-900">{row.rukovoditel_fio}</div>
                              <div className="text-xs text-slate-500">таб. №{row.rukovoditel_tabel_nomer}</div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Не назначен</span>
                          )}
                        </TableCell>

                        {/* Учётная запись руководителя */}
                        <TableCell>
                          {row.rukovoditel_login ? (
                            <div className="flex flex-col gap-0.5">
                              <span className="font-mono text-xs font-medium text-emerald-700">
                                {row.rukovoditel_login}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {row.rukovoditel_role || 'Руководитель подразделения'}
                              </span>
                            </div>
                          ) : row.rukovoditel_fio ? (
                            <span className="text-xs text-amber-600">Нет аккаунта</span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </TableCell>

                        {/* Действия */}
                        <TableCell className="text-right pr-6">
                          <div className="flex items-center justify-end gap-1">
                            <AssignHeadDialog
                              podrazdelenie={row}
                              employees={dicts.sotrudniki || []}
                            />
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-slate-600"
                              onClick={() =>
                                openModal('podrazdelenie', 'edit', {
                                  id: row.PK_podrazdelenie,
                                  kod: row.kod_podrazdelenia,
                                  name: row.name_podrazdelenia,
                                  parentId: row.FK_PK_podrazdelenie ? String(row.FK_PK_podrazdelenie) : 'none',
                                })
                              }
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                              onClick={() => runAction(deletePodrazdelenieAction(row.PK_podrazdelenie))}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Должности и Категории */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Должности (dolznost)</CardTitle>
                <Button
                  size="sm"
                  className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() =>
                    openModal('dolznost', 'create', {
                      fullName: '',
                      shortName: '',
                      kategoriaId: dicts.kategorii[0] ? String(dicts.kategorii[0].PK_kategoria_personala) : 'none',
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead>Полное наименование</TableHead>
                      <TableHead>Краткое</TableHead>
                      <TableHead>Категория</TableHead>
                      <TableHead className="w-28 text-right pr-6">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.dolznosti.map((row: any) => (
                      <TableRow key={row.PK_dolznost}>
                        <TableCell className="font-medium text-sm">{row.full_name_dolznost}</TableCell>
                        <TableCell className="text-xs text-slate-600">{row.kratkoe_name_dolznost}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {row.name_kategoria_personala || '—'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right pr-6 space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600"
                            onClick={() =>
                              openModal('dolznost', 'edit', {
                                id: row.PK_dolznost,
                                fullName: row.full_name_dolznost,
                                shortName: row.kratkoe_name_dolznost,
                                kategoriaId: row.PK_kategoria_personala ? String(row.PK_kategoria_personala) : 'none',
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                            onClick={() => runAction(deleteDolznostAction(row.PK_dolznost))}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Категории персонала */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Категории персонала</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => openModal('kategoria', 'create', { name: '' })}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead>Наименование</TableHead>
                      <TableHead className="w-24 text-right pr-4">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.kategorii.map((row: any) => (
                      <TableRow key={row.PK_kategoria_personala}>
                        <TableCell className="text-sm font-medium">{row.name_kategoria_personala}</TableCell>
                        <TableCell className="text-right pr-4 space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600"
                            onClick={() =>
                              openModal('kategoria', 'edit', {
                                id: row.PK_kategoria_personala,
                                name: row.name_kategoria_personala,
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                            onClick={() => runAction(deleteKategoriaAction(row.PK_kategoria_personala))}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ==================== ВКЛАДКА 2: ГРАФИКИ И КОДЫ ТАБЕЛЯ ==================== */}
      {activeTab === 'time' && (
        <div className="space-y-6">
          {/* Коды явок и неявок */}
          <Card className="border-slate-200 shadow-sm bg-white">
            <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">Классификатор кодов явок и неявок (kod_y_n)</CardTitle>
              <Button
                size="sm"
                className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() =>
                  openModal('kod_yn', 'create', {
                    code: '',
                    fullName: '',
                    primechanie: '',
                    priznakId: dicts.priznakiOplati[0] ? String(dicts.priznakiOplati[0].PK_priznak_oplachivaemosti) : 'none',
                  })
                }
              >
                <Plus className="h-4 w-4" />
                <span>Добавить код</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="w-24">Код</TableHead>
                    <TableHead>Наименование</TableHead>
                    <TableHead>Оплачиваемость</TableHead>
                    <TableHead>Примечание</TableHead>
                    <TableHead className="w-28 text-right pr-6">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dicts.kodyYN.map((row: any) => {
                    const isSystem = SYSTEM_CODES.has(row.code);
                    return (
                      <TableRow key={row.PK_kod_y_n}>
                        <TableCell>
                          <Badge className="font-mono bg-slate-100 text-slate-800 border-slate-300">
                            {row.code}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium text-sm">{row.full_name_code_y_n}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {row.name_priznak_oplachivaemosti || '—'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-slate-500">{row.primechanie}</TableCell>
                        <TableCell className="text-right pr-6 space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600"
                            onClick={() =>
                              openModal('kod_yn', 'edit', {
                                id: row.PK_kod_y_n,
                                code: row.code,
                                fullName: row.full_name_code_y_n,
                                primechanie: row.primechanie,
                                priznakId: row.PK_priznak_oplachivaemosti ? String(row.PK_priznak_oplachivaemosti) : 'none',
                                isSystem,
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          {!isSystem ? (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                              onClick={() => runAction(deleteKodYNAction(row.PK_kod_y_n))}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          ) : (
                            <span title="Системный код защищён триггером" className="inline-flex items-center px-2 text-slate-400">
                              <Lock className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Графики, Типы недели, Признаки и Формы оплаты */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Графики работы */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Графики работы (grafik_raboti)</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() =>
                    openModal('grafik', 'create', {
                      code: '',
                      hours: 8,
                      tipNedeliId: dicts.tipyNedeli[0] ? String(dicts.tipyNedeli[0].PK_tip_rabochey_nedeli) : 'none',
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead className="w-20">Код</TableHead>
                      <TableHead>Тип недели</TableHead>
                      <TableHead className="w-24">Часов</TableHead>
                      <TableHead className="w-24 text-right pr-4">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.grafiki.map((row: any) => (
                      <TableRow key={row.PK_grafik_raboti}>
                        <TableCell className="font-mono text-xs">{row.code_grafik}</TableCell>
                        <TableCell className="text-sm">{row.name_rabochey_nedeli || '—'}</TableCell>
                        <TableCell className="font-mono text-sm">{row.hours_in_work_day} ч</TableCell>
                        <TableCell className="text-right pr-4 space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600"
                            onClick={() =>
                              openModal('grafik', 'edit', {
                                id: row.PK_grafik_raboti,
                                code: row.code_grafik,
                                hours: row.hours_in_work_day,
                                tipNedeliId: row.PK_tip_rabochey_nedeli ? String(row.PK_tip_rabochey_nedeli) : 'none',
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                            onClick={() => runAction(deleteGrafikAction(row.PK_grafik_raboti))}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Типы рабочей недели */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Типы рабочей недели (tip_rabochey_nedeli)</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => openModal('tip_nedeli', 'create', { name: '' })}
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead>Наименование</TableHead>
                      <TableHead className="w-24 text-right pr-4">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.tipyNedeli.map((row: any) => (
                      <TableRow key={row.PK_tip_rabochey_nedeli}>
                        <TableCell className="text-sm font-medium">{row.name_rabochey_nedeli}</TableCell>
                        <TableCell className="text-right pr-4 space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600"
                            onClick={() =>
                              openModal('tip_nedeli', 'edit', {
                                id: row.PK_tip_rabochey_nedeli,
                                name: row.name_rabochey_nedeli,
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                            onClick={() => runAction(deleteTipNedeliAction(row.PK_tip_rabochey_nedeli))}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Признаки оплачиваемости */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Признаки оплачиваемости</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => openModal('priznak_oplati', 'create', { name: '' })}
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead>Наименование</TableHead>
                      <TableHead className="w-24 text-right pr-4">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.priznakiOplati.map((row: any) => (
                      <TableRow key={row.PK_priznak_oplachivaemosti}>
                        <TableCell className="text-sm font-medium">{row.name_priznak_oplachivaemosti}</TableCell>
                        <TableCell className="text-right pr-4 space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600"
                            onClick={() =>
                              openModal('priznak_oplati', 'edit', {
                                id: row.PK_priznak_oplachivaemosti,
                                name: row.name_priznak_oplachivaemosti,
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                            onClick={() => runAction(deletePriznakOplatiAction(row.PK_priznak_oplachivaemosti))}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Формы оплаты труда */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Формы оплаты труда (forma_oplati_truda)</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => runAction(addFormaOplatiAction())}
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить код</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead>Код формы оплаты (PK)</TableHead>
                      <TableHead className="w-24 text-right pr-4">Удалить</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.formyOplati.map((row: any) => (
                      <TableRow key={row.PK_forma_oplati_truda}>
                        <TableCell className="font-mono text-sm font-medium">
                          Форма оплаты № {row.PK_forma_oplati_truda}
                        </TableCell>
                        <TableCell className="text-right pr-4">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                            onClick={() => runAction(deleteFormaOplatiAction(row.PK_forma_oplati_truda))}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ==================== ВКЛАДКА 3: ПРИКАЗЫ И ДОКУМЕНТЫ ==================== */}
      {activeTab === 'docs' && (
        <div className="space-y-6">
          {/* Приказы (только редактирование номера и даты по триггеру trgf_prikaz) */}
          <Card className="border-slate-200 shadow-sm bg-white">
            <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold text-slate-800">
                Приказы о приёме и увольнении (prikaz)
              </CardTitle>
              <Button
                size="sm"
                className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() =>
                  openModal('prikaz', 'create', {
                    namePrikaz: 'Приказ о приёме на работу',
                    nomerPrikaza: '',
                    datePrikaza: new Date().toISOString().split('T')[0],
                  })
                }
              >
                <Plus className="h-4 w-4" />
                <span>Добавить приказ</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead>Вид приказа</TableHead>
                    <TableHead className="w-40">Номер приказа</TableHead>
                    <TableHead className="w-48">Дата приказа</TableHead>
                    <TableHead className="w-44 text-right pr-6">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dicts.prikazy.map((pr: any) => {
                    const isBase = pr.PK_prikaz === 1 || pr.PK_prikaz === 2;
                    return (
                      <TableRow key={pr.PK_prikaz}>
                        <TableCell className="font-mono text-xs text-slate-500">{pr.PK_prikaz}</TableCell>
                        <TableCell className="font-medium text-slate-900">{pr.name_prikaz}</TableCell>
                        <TableCell colSpan={3}>
                          <div className="flex items-center gap-2 justify-between pr-4">
                            <form
                              action={async (fd) => {
                                await runAction(updatePrikazAction(fd));
                              }}
                              className="flex items-center gap-3 flex-1 justify-between"
                            >
                              <input type="hidden" name="pkPrikaz" value={pr.PK_prikaz} />
                              <Input
                                type="number"
                                name="nomerPrikaza"
                                min={1}
                                defaultValue={pr.nomer_prikaza}
                                required
                                className="w-32 h-9"
                              />
                              <Input
                                type="date"
                                name="datePrikaza"
                                defaultValue={pr.date_prikaza}
                                required
                                className="w-40 h-9"
                              />
                              <Button type="submit" size="sm" variant="outline" className="gap-1.5">
                                <Save className="h-3.5 w-3.5" />
                                <span>Сохранить</span>
                              </Button>
                            </form>

                            {!isBase ? (
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                                onClick={() => runAction(deletePrikazAction(pr.PK_prikaz))}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            ) : (
                              <span
                                title="Базовый шаблон защищён от удаления"
                                className="inline-flex items-center px-2 text-slate-400"
                              >
                                <Lock className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Периоды учёта (period_tabel_uchet) */}
          {dicts.periody && (
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold text-slate-800">
                  Периоды учёта рабочего времени (period_tabel_uchet)
                </CardTitle>
                <AddPeriodDialog statuses={dicts.statusyPeriod} />
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead className="w-16">ID</TableHead>
                      <TableHead>Период</TableHead>
                      <TableHead>Дата начала</TableHead>
                      <TableHead>Дата окончания</TableHead>
                      <TableHead className="w-56">Статус периода</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.periody.map((per: any) => (
                      <TableRow key={per.PK_period_tabel_uchet}>
                        <TableCell className="font-mono text-xs text-slate-500">
                          {per.PK_period_tabel_uchet}
                        </TableCell>
                        <TableCell className="font-medium text-sm">
                          {per.month_and_year}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">
                          {per.date_start_formatted}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">
                          {per.date_end_formatted}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={String(per.PK_status_period)}
                            onValueChange={(val) =>
                              runAction(updatePeriodStatusAction(per.PK_period_tabel_uchet, Number(val)))
                            }
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {dicts.statusyPeriod.map((st: any) => (
                                <SelectItem
                                  key={st.PK_status_period}
                                  value={String(st.PK_status_period)}
                                >
                                  {st.name_status_period}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
          {/* Типы документов-оснований */}
          <Card className="border-slate-200 shadow-sm bg-white">
            <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">Типы документов-оснований (document_tip)</CardTitle>
              <Button
                size="sm"
                className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => openModal('document_tip', 'create', { name: '' })}
              >
                <Plus className="h-4 w-4" />
                <span>Добавить тип</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="w-20">ID</TableHead>
                    <TableHead>Наименование типа документа</TableHead>
                    <TableHead className="w-28 text-right pr-6">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dicts.tipyDokumentov.map((row: any) => (
                    <TableRow key={row.PK_document_tip}>
                      <TableCell className="font-mono text-xs text-slate-500">{row.PK_document_tip}</TableCell>
                      <TableCell className="font-medium text-sm">{row.name_tip_document}</TableCell>
                      <TableCell className="text-right pr-6 space-x-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-slate-600"
                          onClick={() =>
                            openModal('document_tip', 'edit', {
                              id: row.PK_document_tip,
                              name: row.name_tip_document,
                            })
                          }
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                          onClick={() => runAction(deleteDocumentTipAction(row.PK_document_tip))}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== ВКЛАДКА 4: СТАТУСЫ И РОЛИ ==================== */}
      {activeTab === 'system' && (
        <div className="space-y-6">
          {/* Роли пользователей */}
          <Card className="border-slate-200 shadow-sm bg-white">
            <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">Роли пользователей (user_role)</CardTitle>
              <Button
                size="sm"
                className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => openModal('user_role', 'create', { name: '', description: '' })}
              >
                <Plus className="h-4 w-4" />
                <span>Добавить роль</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="w-56">Роль</TableHead>
                    <TableHead>Описание полномочий</TableHead>
                    <TableHead className="w-28 text-right pr-6">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dicts.roli.map((row: any) => {
                    const isSystem = SYSTEM_ROLES.has(row.name_role);
                    return (
                      <TableRow key={row.PK_user_role}>
                        <TableCell className="font-medium text-sm">{row.name_role}</TableCell>
                        <TableCell className="text-xs text-slate-600">{row.opisanie_polnomochiy}</TableCell>
                        <TableCell className="text-right pr-6 space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600"
                            onClick={() =>
                              openModal('user_role', 'edit', {
                                id: row.PK_user_role,
                                name: row.name_role,
                                description: row.opisanie_polnomochiy,
                                isSystem,
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          {!isSystem ? (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                              onClick={() => runAction(deleteUserRoleAction(row.PK_user_role))}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          ) : (
                            <span title="Системная роль защищена триггером" className="inline-flex items-center px-2 text-slate-400">
                              <Lock className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Статусы табеля и периодов */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Статусы табеля (status_tabel)</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => openModal('status_tabel', 'create', { name: '' })}
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead>Наименование статуса</TableHead>
                      <TableHead className="w-24 text-right pr-4">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.statusyTabel.map((row: any) => {
                      const isSystem = SYSTEM_TABEL_STATUSES.has(row.name_status_period);
                      return (
                        <TableRow key={row.PK_status_tabel}>
                          <TableCell className="text-sm font-medium">{row.name_status_period}</TableCell>
                          <TableCell className="text-right pr-4 space-x-1">
                            {!isSystem ? (
                              <>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 text-slate-600"
                                  onClick={() =>
                                    openModal('status_tabel', 'edit', {
                                      id: row.PK_status_tabel,
                                      name: row.name_status_period,
                                    })
                                  }
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                                  onClick={() => runAction(deleteStatusTabelAction(row.PK_status_tabel))}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </>
                            ) : (
                              <span title="Системный статус защищён триггером" className="inline-flex items-center px-2 text-slate-400">
                                <Lock className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Статусы периодов (status_period)</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => openModal('status_period', 'create', { name: '' })}
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead>Наименование статуса</TableHead>
                      <TableHead className="w-24 text-right pr-4">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dicts.statusyPeriod.map((row: any) => {
                      const isSystem = SYSTEM_PERIOD_STATUSES.has(row.name_status_period);
                      return (
                        <TableRow key={row.PK_status_period}>
                          <TableCell className="text-sm font-medium">{row.name_status_period}</TableCell>
                          <TableCell className="text-right pr-4 space-x-1">
                            {!isSystem ? (
                              <>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 text-slate-600"
                                  onClick={() =>
                                    openModal('status_period', 'edit', {
                                      id: row.PK_status_period,
                                      name: row.name_status_period,
                                    })
                                  }
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 text-rose-600 hover:bg-rose-50"
                                  onClick={() => runAction(deleteStatusPeriodAction(row.PK_status_period))}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </>
                            ) : (
                              <span title="Системный статус защищён триггером" className="inline-flex items-center px-2 text-slate-400">
                                <Lock className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ==================== МОДАЛЬНОЕ ОКНО ДОБАВЛЕНИЯ / РЕДАКТИРОВАНИЯ ==================== */}
      <Dialog open={!!modal} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="sm:max-w-115">
          <DialogHeader>
            <DialogTitle>
              {modal?.mode === 'create' ? 'Добавление записи в справочник' : 'Редактирование записи'}
            </DialogTitle>
            <DialogDescription>
              Изменения сохраняются в базу данных с проверкой целостности и триггеров.
            </DialogDescription>
          </DialogHeader>

          {modal && (
            <div className="grid gap-3 py-2 text-sm">
              {modal.type === 'podrazdelenie' && (
                <>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Код подразделения *</label>
                    <Input
                      type="number"
                      min={1}
                      value={modal.data.kod}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, kod: e.target.value } })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Наименование *</label>
                    <Input
                      value={modal.data.name}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, name: e.target.value } })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Вышестоящее подразделение</label>
                    <Select
                      value={modal.data.parentId || 'none'}
                      onValueChange={(val) => setModal({ ...modal, data: { ...modal.data, parentId: val } })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Нет" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">— Нет (верхний уровень) —</SelectItem>
                        {dicts.podrazdelenia
                          .filter((p: any) => p.PK_podrazdelenie !== modal.data.id)
                          .map((p: any) => (
                            <SelectItem key={p.PK_podrazdelenie} value={String(p.PK_podrazdelenie)}>
                              {p.kod_podrazdelenia} — {p.name_podrazdelenia}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {modal.type === 'dolznost' && (
                <>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Полное наименование должности *</label>
                    <Input
                      value={modal.data.fullName}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, fullName: e.target.value } })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Краткое наименование *</label>
                    <Input
                      value={modal.data.shortName}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, shortName: e.target.value } })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Категория персонала</label>
                    <Select
                      value={modal.data.kategoriaId || 'none'}
                      onValueChange={(val) => setModal({ ...modal, data: { ...modal.data, kategoriaId: val } })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите категорию..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">— Не указана —</SelectItem>
                        {dicts.kategorii.map((k: any) => (
                          <SelectItem key={k.PK_kategoria_personala} value={String(k.PK_kategoria_personala)}>
                            {k.name_kategoria_personala}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {modal.type === 'grafik' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label className="font-medium text-slate-700">Код графика *</label>
                      <Input
                        type="number"
                        min={1}
                        value={modal.data.code}
                        onChange={(e) => setModal({ ...modal, data: { ...modal.data, code: e.target.value } })}
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label className="font-medium text-slate-700">Часов в день *</label>
                      <Input
                        type="number"
                        min={1}
                        max={24}
                        value={modal.data.hours}
                        onChange={(e) => setModal({ ...modal, data: { ...modal.data, hours: e.target.value } })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Тип рабочей недели</label>
                    <Select
                      value={modal.data.tipNedeliId || 'none'}
                      onValueChange={(val) => setModal({ ...modal, data: { ...modal.data, tipNedeliId: val } })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите тип недели..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">— Не указан —</SelectItem>
                        {dicts.tipyNedeli.map((t: any) => (
                          <SelectItem key={t.PK_tip_rabochey_nedeli} value={String(t.PK_tip_rabochey_nedeli)}>
                            {t.name_rabochey_nedeli}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {modal.type === 'kod_yn' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label className="font-medium text-slate-700">Буквенный код *</label>
                      <Input
                        value={modal.data.code}
                        disabled={modal.data.isSystem}
                        onChange={(e) => setModal({ ...modal, data: { ...modal.data, code: e.target.value } })}
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label className="font-medium text-slate-700">Оплачиваемость</label>
                      <Select
                        value={modal.data.priznakId || 'none'}
                        onValueChange={(val) => setModal({ ...modal, data: { ...modal.data, priznakId: val } })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">— Не указана —</SelectItem>
                          {dicts.priznakiOplati.map((p: any) => (
                            <SelectItem
                              key={p.PK_priznak_oplachivaemosti}
                              value={String(p.PK_priznak_oplachivaemosti)}
                            >
                              {p.name_priznak_oplachivaemosti}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Полное наименование *</label>
                    <Input
                      value={modal.data.fullName}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, fullName: e.target.value } })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Примечание *</label>
                    <Input
                      value={modal.data.primechanie}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, primechanie: e.target.value } })}
                    />
                  </div>
                </>
              )}

              {modal.type === 'user_role' && (
                <>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Название роли *</label>
                    <Input
                      value={modal.data.name}
                      disabled={modal.data.isSystem}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, name: e.target.value } })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Описание полномочий *</label>
                    <Input
                      value={modal.data.description}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, description: e.target.value } })}
                    />
                  </div>
                </>
              )}

              {modal.type === 'prikaz' && (
                <>
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Вид приказа *</label>
                    <Select
                      value={modal.data.namePrikaz}
                      onValueChange={(val) => setModal({ ...modal, data: { ...modal.data, namePrikaz: val } })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите вид приказа..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Приказ о приёме на работу">Приказ о приёме на работу</SelectItem>
                        <SelectItem value="Приказ об увольнении">Приказ об увольнении</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label className="font-medium text-slate-700">Номер приказа *</label>
                      <Input
                        type="number"
                        min={1}
                        placeholder="Например, 15"
                        value={modal.data.nomerPrikaza}
                        onChange={(e) =>
                          setModal({ ...modal, data: { ...modal.data, nomerPrikaza: e.target.value } })
                        }
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label className="font-medium text-slate-700">Дата приказа *</label>
                      <Input
                        type="date"
                        value={modal.data.datePrikaza}
                        onChange={(e) =>
                          setModal({ ...modal, data: { ...modal.data, datePrikaza: e.target.value } })
                        }
                      />
                    </div>
                  </div>
                </>
              )}

              {['kategoria', 'tip_nedeli', 'priznak_oplati', 'document_tip', 'status_tabel', 'status_period'].includes(
                modal.type
              ) && (
                  <div className="grid gap-1.5">
                    <label className="font-medium text-slate-700">Наименование *</label>
                    <Input
                      value={modal.data.name}
                      onChange={(e) => setModal({ ...modal, data: { ...modal.data, name: e.target.value } })}
                    />
                  </div>
                )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeModal} disabled={loading}>
              Отмена
            </Button>
            <Button
              onClick={handleSaveModal}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}