import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type BookingRow = {
  id: string;
  reference: string;
  passengerName: string;
  trainName: string;
  status: "pending" | "confirmed" | "refund_notice";
};

const statusVariant = {
  pending: "warning",
  confirmed: "success",
  refund_notice: "secondary",
} as const;

// Hint: SCR-016 booking administration. Wire filters/pagination later.
export function BookingTable({ rows = [] }: { rows?: BookingRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Reference</TableHead>
          <TableHead>Passenger</TableHead>
          <TableHead>Train</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-sm text-zinc-500">
              No bookings yet.
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.reference}</TableCell>
              <TableCell>{row.passengerName}</TableCell>
              <TableCell>{row.trainName}</TableCell>
              <TableCell>
                <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
