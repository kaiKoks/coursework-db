import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth';
import { getDocumentsOsnovania, getDocumentsFormLookups } from '@/lib/dal';
import { DocumentsManager } from '@/components/documents-manager';

export const dynamic = 'force-dynamic';

export default async function DocumentsPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login');
  }

  const [documents, lookups] = await Promise.all([
    getDocumentsOsnovania(),
    getDocumentsFormLookups(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Документы-основания
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Больничные листы, приказы об отпуске, командировки и акты неявок для автоматического заполнения табеля
        </p>
      </div>

      <DocumentsManager
        documents={documents}
        tips={lookups.tips}
        employees={lookups.employees}
      />
    </div>
  );
}