import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth';
import { getAllDictionaries } from '@/lib/dal';
import { DictionariesManager } from '@/components/dictionaries-manager';
import { BookOpen } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DictionariesPage() {
  const session = await verifySession();
  if (!session || session.role !== 'Администратор') {
    redirect('/');
  }

  const dicts = await getAllDictionaries();

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-blue-600" />
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Управление справочниками
          </h1>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Добавление, редактирование и удаление записей нормативно-справочной информации базы данных
        </p>
      </div>

      <DictionariesManager dicts={dicts} />
    </div>
  );
}