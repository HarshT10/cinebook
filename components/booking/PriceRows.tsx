import { FEE_PERCENT, priceBreakdown } from '@/lib/booking';
import { rupees } from '@/lib/client';

export function PriceRows({ subtotal, seatCount }: { subtotal: number; seatCount: number }) {
  const { fee, total } = priceBreakdown(subtotal);
  return (
    <dl className="space-y-1.5 text-sm">
      <div className="flex justify-between text-muted-foreground">
        <dt>Tickets ({seatCount})</dt><dd>{rupees(subtotal)}</dd>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <dt>Convenience fee ({FEE_PERCENT}%)</dt><dd>{rupees(fee)}</dd>
      </div>
      <div className="flex justify-between border-t border-dashed pt-2 text-base font-semibold">
        <dt>Total</dt><dd>{rupees(total)}</dd>
      </div>
    </dl>
  );
}
