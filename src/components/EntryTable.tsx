import { FormSchema } from "@/db/schema/form";
import {
  labelFor,
  EGG_TYPES,
  EGG_SIZES,
  EGG_GRADES,
  PACKS,
} from "@/lib/validation/form";
import "../styles/components/EntryTable.css";

type Props = {
  data: FormSchema[];
};

const dash = "—";

function formatCreated(value?: string | null) {
  if (!value) return dash;
  const d = new Date(
    value.includes("T") ? value : value.replace(" ", "T") + "Z",
  );
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDate(value?: string | null) {
  if (!value) return dash;
  const d = new Date(value + "T00:00:00");
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatLocation(e: FormSchema) {
  const street = [e.addressLine1, e.addressLine2].filter(Boolean).join(" ");
  const stateZip = [e.state, e.postalCode].filter(Boolean).join(" ");
  const cityState = [e.city, stateZip].filter(Boolean).join(", ");
  return [street, cityState].filter(Boolean).join(" ") || dash;
}

function Item({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <span className="entry-item">
      <span className="entry-label">{label}:</span> {value || dash}
    </span>
  );
}

export default function EntryTable({ data }: Props) {
  if (data.length === 0) {
    return <p>No entries yet.</p>;
  }

  return (
    <div className="entry-list">
      {data.map((e) => (
        <article key={e.id} className="entry-card">
          <h2>{e.farmName}</h2>

          <section className="entry-section">
            <h3>Contact</h3>
            <div className="entry-line">
              <Item
                label="Contact name"
                value={`${e.firstName} ${e.lastName}`.trim()}
              />
              <Item label="Email" value={e.email} />
              <Item label="Phone" value={e.phoneNumber} />
            </div>
            <div className="entry-line">
              <Item label="Location" value={formatLocation(e)} />
            </div>
          </section>

          <section className="entry-section">
            <h3>Eggs</h3>
            <div className="entry-line">
              <Item label="Type" value={labelFor(EGG_TYPES, e.eggType)} />
              <Item label="Size" value={labelFor(EGG_SIZES, e.eggSize)} />
              <Item label="Grade" value={labelFor(EGG_GRADES, e.eggGrade)} />
              <Item label="Pack" value={labelFor(PACKS, e.eggPack)} />
            </div>
            <div className="entry-line">
              <Item label="Quantity" value={e.quantity} />
              <Item label="Unit" value={e.quantityUnit} />
              <Item
                label="Price per dozen"
                value={e.pricePerDozen ? `$${e.pricePerDozen}` : null}
              />
            </div>
            <div className="entry-line">
              <Item
                label="Start date"
                value={e.startDate ? formatDate(e.startDate) : null}
              />
              <Item
                label="End date"
                value={e.endDate ? formatDate(e.endDate) : null}
              />
            </div>
          </section>

          <section className="entry-section">
            <div className="entry-line">
              <Item label="Notes" value={e.notes} />
            </div>
            <div className="entry-line">
              <Item label="Created" value={formatCreated(e.createdAt)} />
            </div>
          </section>
        </article>
      ))}
    </div>
  );
}
