import { FormSchema } from "@/db/schema/form";

type Props = {
    data: FormSchema[];
}

const columns: { label: string; render: (e: FormSchema) => string | number | null | undefined }[] = [
    { label: "Created", render: (e) => e.createdAt },
    { label: "Farm", render: (e) => e.farmName },
    { label: "First name", render: (e) => e.firstName },
    { label: "Last name", render: (e) => e.lastName },
    { label: "Email", render: (e) => e.email },
    { label: "Phone", render: (e) => e.phoneNumber },
    { label: "Address 1", render: (e) => e.addressLine1 },
    { label: "Address 2", render: (e) => e.addressLine2 },
    { label: "City", render: (e) => e.city },
    { label: "State", render: (e) => e.state },
    { label: "Postal code", render: (e) => e.postalCode },
    { label: "Egg type", render: (e) => e.eggType },
    { label: "Egg size", render: (e) => e.eggSize },
    { label: "Egg grade", render: (e) => e.eggGrade },
    { label: "Egg pack", render: (e) => e.eggPack },
    { label: "Quantity", render: (e) => e.quantity },
    { label: "Unit", render: (e) => e.quantityUnit },
    { label: "Price / dozen", render: (e) => e.pricePerDozen },
    { label: "Start date", render: (e) => e.startDate },
    { label: "End date", render: (e) => e.endDate },
    { label: "Notes", render: (e) => e.notes },
];

export default function EntryTable({ data }: Props) {
    if (data.length === 0) {
        return <p>No entries yet.</p>;
    }

    return (
        <div style={{ overflowX: "auto" }}>
            <table>
                <thead>
                    <tr>
                        {columns.map((c) => (
                            <th key={c.label}>{c.label}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((entry) => (
                        <tr key={entry.id}>
                            {columns.map((c) => (
                                <td key={c.label}>{c.render(entry) ?? "—"}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
