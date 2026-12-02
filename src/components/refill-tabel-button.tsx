'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { refillTabelFromDocsAction } from '@/app/actions';

export function RefillTabelButton({
  tabelId,
  disabled,
}: {
  tabelId: number;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleRefill = async () => {
    setLoading(true);
    try {
      const res = await refillTabelFromDocsAction(tabelId);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.error || 'Ошибка перезаполнения');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={disabled || loading}
      onClick={handleRefill}
      className="gap-1.5"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <RefreshCw className="h-4 w-4" />
      )}
      <span>Заполнить по документам</span>
    </Button>
  );
}