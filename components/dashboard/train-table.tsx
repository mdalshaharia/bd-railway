import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type TrainRow = {
  id: string;
  name: string;
  from: string;
  to: string;
  departureTime: string;
  fare: number;
};

// Hint: SCR-014 train list. Pass rows from API later.
export function TrainTable({ rows = [] }: { rows?: TrainRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Route</TableHead>
          <TableHead>Departure</TableHead>
          <TableHead>Fare</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-sm text-zinc-500">
              No trains yet.
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.name}</TableCell>
              <TableCell>
                {row.from} → {row.to}
              </TableCell>
              <TableCell>{row.departureTime}</TableCell>
              <TableCell>BDT {row.fare}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
